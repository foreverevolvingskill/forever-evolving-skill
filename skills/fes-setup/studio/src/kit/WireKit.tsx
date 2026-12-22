// Forever Evolving Skill (free): the glowing wireframe kit. Black screen, white glowing lines, one object per beat.
// Owned by the skill and replaced by /update-skill. Do not edit; put your own code in src/my/.
import React, {createContext, useContext, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Line} from '@react-three/drei';
import * as THREE from 'three';
import {CAPTION_FONT, loadCaptionFont} from './LocalFont';

loadCaptionFont();

export const TAU = Math.PI * 2;
export const WIRE = '#F4F7FF';
export type V3 = [number, number, number];

/** which style the primitives draw in. 'wire' = glowing lines, 'solid' = filled, lit, low-poly objects in the brand colour.
 *  Provided INSIDE the stage, so every beat (yours too) works in both styles without changes. */
export const LookCtx = createContext<{solid: boolean; color: string}>({solid: false, color: '#F0B93A'});
const Mat: React.FC<{color: string; o?: number}> = ({color, o = 1}) => (
  <meshStandardMaterial color={color} flatShading roughness={0.55} metalness={0.05} transparent={o < 1} opacity={o} />
);

// ---------- easing presets (t in 0..1 -> 0..1; anticipate dips below 0, overshoot rises above 1)
export const E = {
  linear: (t: number) => t,
  slowIn: Easing.in(Easing.cubic), //            starts slow, ends fast (falling, winding up)
  slowOut: Easing.out(Easing.cubic), //          starts fast, ends slow (landing, stopping)
  slowInOut: Easing.inOut(Easing.cubic), //      the default for anything that travels
  anticipate: Easing.in(Easing.back(2.4)), //    pulls back first, then goes
  overshoot: Easing.out(Easing.back(2.2)), //    goes past, settles back
  bounce: Easing.bounce,
};
export type EaseName = keyof typeof E;

/** value that goes `from`->`to` between frames a..b with an easing (clamped outside) */
export const tween = (f: number, a: number, b: number, from: number, to: number, ease: EaseName | ((t: number) => number) = 'slowInOut') =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: typeof ease === 'string' ? E[ease] : ease,
  });

/** damped wobble after an impact at frame t0: amplitude a, decay k per frame, speed w rad per frame */
export const wobble = (f: number, t0: number, a: number, k = 0.12, w = 0.5) => (f < t0 ? 0 : a * Math.exp(-k * (f - t0)) * Math.sin(w * (f - t0)));

// ---------- line primitives
export const circlePts = (r: number, n = 40, plane: 'xz' | 'xy' | 'yz' = 'xz'): V3[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = (i / n) * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r;
    return plane === 'xz' ? [c, 0, s] : plane === 'xy' ? [c, s, 0] : [0, c, s];
  });

export const Ln: React.FC<{pts: V3[]; w?: number; o?: number; seg?: boolean}> = ({pts, w = 3.2, o = 1, seg}) => {
  const {solid} = useContext(LookCtx);
  return <Line points={pts} segments={seg} lineWidth={solid ? w * 2.4 : w} color={solid ? '#FFF7E3' : WIRE} transparent opacity={o} />;
};

/** box drawn as 12 clean edges */
export const BoxW: React.FC<{size: V3; pos?: V3; rot?: V3; w?: number; o?: number}> = ({size, pos = [0, 0, 0], rot = [0, 0, 0], w, o}) => {
  const pts = useMemo(() => {
    const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(size[0], size[1], size[2]));
    const a = e.attributes.position.array as Float32Array;
    const out: V3[] = [];
    for (let i = 0; i < a.length; i += 3) out.push([a[i], a[i + 1], a[i + 2]]);
    return out;
  }, [size[0], size[1], size[2]]);
  const {solid, color} = useContext(LookCtx);
  if (solid) return <mesh position={pos} rotation={rot}><boxGeometry args={size} /><Mat color={color} o={o} /></mesh>;
  return <group position={pos} rotation={rot}><Ln pts={pts} seg w={w} o={o} /></group>;
};

/** sphere drawn as latitude rings + meridians (no triangle diagonals) */
export const BallW: React.FC<{r?: number; pos?: V3; scale?: V3; w?: number; o?: number}> = ({r = 0.5, pos = [0, 0, 0], scale = [1, 1, 1], w = 2.6, o}) => {
  const {solid, color} = useContext(LookCtx);
  if (solid) return <mesh position={pos} scale={scale}><icosahedronGeometry args={[r, 1]} /><Mat color={color} o={o} /></mesh>;
  return (
    <group position={pos} scale={scale}>
      {[-0.55, 0, 0.55].map((k) => <group key={k} position={[0, k * r, 0]}><Ln pts={circlePts(r * Math.sqrt(1 - k * k), 36, 'xz')} w={w} o={o} /></group>)}
      <Ln pts={circlePts(r, 36, 'xy')} w={w} o={o} />
      <Ln pts={circlePts(r, 36, 'yz')} w={w} o={o} />
      <group rotation={[0, Math.PI / 4, 0]}><Ln pts={circlePts(r, 36, 'xy')} w={w} o={0.55 * (o ?? 1)} /></group>
    </group>
  );
};

/** the glowing floor disc every object stands on */
export const FloorDisc: React.FC<{y?: number; pulse?: number}> = ({y = 0, pulse = 0}) => {
  const {solid} = useContext(LookCtx);
  if (solid) return (
    <group position={[0, y - 0.06, 0]}>
      <mesh><cylinderGeometry args={[2.5 + pulse * 0.1, 2.5 + pulse * 0.1, 0.12, 48]} /><meshStandardMaterial color="#3A5A8C" roughness={0.9} transparent opacity={0.42} depthWrite={false} /></mesh>
    </group>
  );
  return (
    <group position={[0, y, 0]}>
      {[0.9, 1.4, 1.9, 2.4].map((r, i) => <Ln key={r} pts={circlePts(r + pulse * 0.08 * (i + 1), 64)} w={i === 3 ? 1.6 : 2.2} o={0.9 - i * 0.2} />)}
    </group>
  );
};

/** contact shadow: a ring that shrinks with height */
export const ShadowRing: React.FC<{x?: number; z?: number; height: number; r?: number}> = ({x = 0, z = 0, height, r = 0.6}) => {
  const {solid} = useContext(LookCtx);
  const s = Math.max(0.35, 1 - height * 0.18);
  if (solid) return (
    <mesh position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s, 1]}>
      <circleGeometry args={[r, 28]} /><meshBasicMaterial color="#0B111C" transparent opacity={Math.max(0.18, 0.55 - height * 0.12)} />
    </mesh>
  );
  return <group position={[x, 0.002, z]} scale={[s, 1, s]}><Ln pts={circlePts(r, 28)} w={1.8} o={Math.max(0.25, 0.8 - height * 0.15)} /></group>;
};

// ---------- scene shell: black bg, glow, camera, beat slide transition
export const GLOW = 'drop-shadow(0 0 3px rgba(255,255,255,0.95)) drop-shadow(0 0 12px rgba(190,215,255,0.7)) drop-shadow(0 0 30px rgba(120,160,255,0.35))';

export const WireStage: React.FC<{children: React.ReactNode; cam?: V3; look?: V3; fov?: number; solid?: boolean; color?: string}> = ({children, cam = [0, 3.9, 16.5], look = [0, 1.15, 0], fov = 34, solid = false, color = '#F0B93A'}) => (
  <AbsoluteFill style={{background: solid ? 'linear-gradient(180deg, #16253D 0%, #0B111C 70%)' : '#000'}}>
    <div style={{position: 'absolute', inset: 0, filter: solid ? undefined : GLOW, transform: 'translateY(-140px) scale(0.9)', transformOrigin: '50% 45%'}}>{/* lifted so the subject sits about 40% down the frame, inside the platform safe box */}
      <ThreeCanvas width={1080} height={1920} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
        camera={{position: cam, fov, near: 0.1, far: 120}}
        onCreated={({camera, gl}) => { camera.lookAt(...look); gl.setClearColor(0x000000, 0); }}
        style={{position: 'absolute', inset: 0}}>
        <LookCtx.Provider value={{solid, color}}>
          {solid ? (<><ambientLight intensity={0.85} /><directionalLight position={[5, 9, 7]} intensity={2.1} /><directionalLight position={[-6, 3, -4]} intensity={0.5} color="#9FC3FF" /></>) : null}
          {children}
        </LookCtx.Provider>
      </ThreeCanvas>
    </div>
  </AbsoluteFill>
);

/** slide a beat in from below and out through the top (scroll transition, never a hard cut) */
export const slideY = (lf: number, len: number, trans = 12) => {
  const inn = tween(lf, 0, trans, -7, 0, 'slowOut');
  const out = tween(lf, len - trans, len, 0, 7, 'slowIn');
  return lf < len / 2 ? inn : out;
};

/** caption. font: CSS family from the brand kit. hi: one word of `text` shown in the accent colour. */
export const Cap: React.FC<{lf: number; len: number; text: string; sub?: string; font?: string; hi?: string; accent?: string; first?: boolean}> = ({lf, len, text, sub, font, hi, accent, first}) => {
  // first = the opening caption: readable on frame 0, because the first second decides whether people stay
  const o = Math.min(first ? 1 : tween(lf, 6, 16, 0, 1, 'slowOut'), tween(lf, len - 12, len - 2, 1, 0, 'slowIn'));
  const y = first ? 0 : tween(lf, 6, 16, 18, 0, 'slowOut');
  const at = hi ? text.toLowerCase().indexOf(hi.toLowerCase()) : -1;
  const body = at < 0 ? text : (
    <>{text.slice(0, at)}<span style={{color: accent ?? '#FFFFFF', fontWeight: 600}}>{text.slice(at, at + hi!.length)}</span>{text.slice(at + hi!.length)}</>
  );
  return (
    <div style={{position: 'absolute', left: 80, right: 130, bottom: 690, textAlign: 'center', opacity: o, transform: `translateY(${y}px)`,
      color: '#F4F7FF', fontFamily: `${font ? `${font}, ` : ''}"${CAPTION_FONT}", "Helvetica Neue", Arial, sans-serif`, fontWeight: 300, fontSize: 58, letterSpacing: 1}}>
      {body}
      {sub && <div style={{marginTop: 16, fontSize: 34, opacity: 0.6, letterSpacing: 3, textTransform: 'uppercase'}}>{sub}</div>}
    </div>
  );
};
