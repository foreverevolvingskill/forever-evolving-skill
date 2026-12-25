// Forever Evolving Skill: the kit every beat is built from. One object per beat, drawn as glowing lines or as solid lit shapes.
// Owned by the skill and replaced by /update-skill. Do not edit; put your own code in src/my/.
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Line} from '@react-three/drei';
import * as THREE from 'three';
import {CAPTION_FONT, fontLoads, loadCaptionFont} from './LocalFont';
import {DEPTH, Glass} from './Depth';

loadCaptionFont();

export const TAU = Math.PI * 2;
export const WIRE = '#F4F7FF';
export type V3 = [number, number, number];

/** which style the primitives draw in. 'wire' = glowing lines, 'solid' = filled, lit, low-poly objects in the brand colour.
 *  Provided INSIDE the stage, so every beat (yours too) works in both styles without changes.
 *  set: the colours of the place the reel happens in, when it has one (Place.tsx, solid look only).
 *  flat: seen straight on. ink: the colour lines are drawn in. font: the caption font from the brand kit. */
export type SetColours = {place: 'Counter' | 'Street' | 'Room' | 'Shop'; wall: string; floor: string; ink: string; plain: string; hi: string};
export const LookCtx = createContext<{set?: SetColours; solid: boolean; color: string; color2?: string; accent?: string; flat?: boolean; ink?: string; font?: string}>({solid: false, color: '#F0B93A'});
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
  const {solid, ink} = useContext(LookCtx);
  return <Line points={pts} segments={seg} lineWidth={solid ? w * 2.4 : w} color={solid ? '#FFF7E3' : ink ?? WIRE} transparent opacity={o} />;
};

/** a polyline walked at constant speed, so a tube along it can be drawn on bit by bit */
class Poly extends THREE.Curve<THREE.Vector3> {
  private p: THREE.Vector3[]; private cum: number[]; private total: number;
  constructor(pts: V3[]) {
    super();
    this.p = pts.map((q) => new THREE.Vector3(q[0], q[1], q[2]));
    this.cum = [0];
    for (let i = 1; i < this.p.length; i++) this.cum.push(this.cum[i - 1] + this.p[i].distanceTo(this.p[i - 1]));
    this.total = this.cum[this.cum.length - 1] || 1;
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const d = Math.min(1, Math.max(0, t)) * this.total;
    let i = 1; while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const span = this.cum[i] - this.cum[i - 1] || 1;
    return target.copy(this.p[i - 1]).lerp(this.p[i], (d - this.cum[i - 1]) / span);
  }
  getPointAt(u: number, target?: THREE.Vector3) { return this.getPoint(u, target); }
}

/** a line as a thick, lit 3D tube (the solid look). `drawn` 0..1 shows only the first part, so a tube can draw itself on. */
export const Tube: React.FC<{pts: V3[]; r?: number; color?: string; drawn?: number}> = ({pts, r = 0.15, color, drawn = 1}) => {
  const look = useContext(LookCtx);
  const RADIAL = 10;
  const {geo, curve, segs} = useMemo(() => {
    const c = new Poly(pts), n = Math.min(240, Math.max(8, pts.length * 2));
    return {geo: new THREE.TubeGeometry(c, n, r, RADIAL, false), curve: c, segs: n};
  }, [pts, r]);
  const part = Math.min(1, Math.max(0, drawn));
  const shown = Math.max(1, Math.round(part * segs));
  geo.setDrawRange(0, shown * RADIAL * 6);
  const a = curve.getPoint(0), b = curve.getPoint(shown / segs);
  const mat = <meshStandardMaterial color={color ?? look.color} roughness={0.42} metalness={0.08} />;
  return (
    <>
      <mesh geometry={geo}>{mat}</mesh>
      <mesh position={[a.x, a.y, a.z]}><sphereGeometry args={[r, 12, 10]} />{mat}</mesh>
      <mesh position={[b.x, b.y, b.z]}><sphereGeometry args={[r, 12, 10]} />{mat}</mesh>
    </>
  );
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
  return <group position={pos} rotation={rot}>{DEPTH && (o ?? 1) >= 0.99 ? <mesh><boxGeometry args={size} /><Glass /></mesh> : null}<Ln pts={pts} seg w={w} o={o} /></group>;
};

/** sphere drawn as latitude rings + meridians (no triangle diagonals) */
export const BallW: React.FC<{r?: number; pos?: V3; scale?: V3; w?: number; o?: number}> = ({r = 0.5, pos = [0, 0, 0], scale = [1, 1, 1], w = 2.6, o}) => {
  const {solid, color} = useContext(LookCtx);
  if (solid) return <mesh position={pos} scale={scale}><icosahedronGeometry args={[r, 1]} /><Mat color={color} o={o} /></mesh>;
  return (
    <group position={pos} scale={scale}>
      {DEPTH && (o ?? 1) >= 0.99 ? <mesh><sphereGeometry args={[r * 0.985, 28, 20]} /><Glass /></mesh> : null}
      {[-0.55, 0, 0.55].map((k) => <group key={k} position={[0, k * r, 0]}><Ln pts={circlePts(r * Math.sqrt(1 - k * k), 36, 'xz')} w={w} o={o} /></group>)}
      <Ln pts={circlePts(r, 36, 'xy')} w={w} o={o} />
      <Ln pts={circlePts(r, 36, 'yz')} w={w} o={o} />
      <group rotation={[0, Math.PI / 4, 0]}><Ln pts={circlePts(r, 36, 'xy')} w={w} o={0.55 * (o ?? 1)} /></group>
    </group>
  );
};

/** fine marks around the edge of the floor, like a dial: they show how far back the floor goes */
const FLOOR_MARKS: V3[] = Array.from({length: 72}, (_, i) => { const a = (i / 72) * TAU, r = i % 6 ? 2.08 : 1.9; return [[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * 2.24, 0, Math.sin(a) * 2.24]] as V3[]; }).flat();
/** the glowing floor disc every object stands on */
export const FloorDisc: React.FC<{y?: number; pulse?: number}> = ({y = 0, pulse = 0}) => {
  const {solid, color2, set} = useContext(LookCtx);
  if (set) return null; //                                    the place has its own floor
  if (solid) return (
    <group position={[0, y - 0.06, 0]}>
      {/* the second brand colour, when there is one, is the floor */}
      <mesh><cylinderGeometry args={[2.5 + pulse * 0.1, 2.5 + pulse * 0.1, 0.12, 48]} /><meshStandardMaterial color={color2 ?? '#3A5A8C'} roughness={0.9} transparent opacity={color2 ? 0.78 : 0.42} depthWrite={false} /></mesh>
    </group>
  );
  return (
    <group position={[0, y, 0]}>
      {[0.9, 1.4, 1.9, 2.4].map((r, i) => <Ln key={r} pts={circlePts(r + pulse * 0.08 * (i + 1), 64)} w={i === 3 ? 1.6 : 2.2} o={0.9 - i * 0.2} />)}
      {DEPTH ? <Ln pts={FLOOR_MARKS} seg w={1.4} o={0.42} /> : null}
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
const rgb = (hex: string) => { const c = new THREE.Color(hex); const n = c.getHex(); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** two colours multiplied, which is what laying one over the other with "multiply" gives */
const times = (a: number[], b: number[]) => a.map((v, i) => Math.round((v * b[i]) / 255));
const glowOf = (tint: string) => { const t = rgb(tint), g = (c: number[]) => times(c, t).join(','); return `drop-shadow(0 0 3px rgba(${g([255, 255, 255])},0.95)) drop-shadow(0 0 12px rgba(${g([190, 215, 255])},0.7)) drop-shadow(0 0 30px rgba(${g([120, 160, 255])},0.35))`; };
export const GLOW = glowOf('#FFFFFF');

// tint: draw the lines and their glow in this colour directly. The reel normally colours a finished line picture as a whole; a beat that
// holds the user's own picture cannot be coloured that way, so its lines are tinted here and the picture keeps its real colours.
// the drawing area ends above the bottom of the frame; fade its lower edge so an object scrolling in appears softly instead of being cut by a straight line
const STAGE_FADE = 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 95%)';
// a place fills the whole picture, so its drawing area is the full frame: this lens and the shift in onCreated put every object on exactly the
// same pixels as the smaller, lifted drawing area of the other looks
export const FULL_FOV = (Math.atan(Math.tan((34 * Math.PI) / 360) / 0.86) * 360) / Math.PI;
export const WireStage: React.FC<{children: React.ReactNode; cam?: V3; look?: V3; fov?: number; solid?: boolean; color?: string; color2?: string; flat?: boolean; tint?: string; font?: string; set?: SetColours; ground?: React.ReactNode}> = ({children, cam = [0, 3.9, 16.5], look = [0, 1.15, 0], fov = 34, solid = false, color = '#F0B93A', color2, flat, tint, font, set, ground}) => (
  <AbsoluteFill style={{background: set ? `radial-gradient(circle at 50% 30%, ${set.wall} 0%, ${set.wall} 35%, color-mix(in srgb, ${set.wall} 90%, black) 100%)` : solid ? 'linear-gradient(180deg, #16253D 0%, #0B111C 70%)' : '#000'}}>
    <div style={{position: 'absolute', inset: 0, filter: solid ? undefined : tint ? glowOf(tint) : GLOW, ...(set ? {} : {transform: 'translateY(-165px) scale(0.86)', transformOrigin: '50% 45%', maskImage: `${STAGE_FADE}, linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%)`, maskComposite: 'intersect'})}}>{/* lifted so the subject sits in the upper part of the platform safe box and leaves room for a big caption */}
      <ThreeCanvas width={1080} height={1920} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
        camera={{position: cam, fov: set ? FULL_FOV : fov, near: 0.1, far: 120}}
        onCreated={({camera, gl}) => { camera.lookAt(...look); if (set) (camera as THREE.PerspectiveCamera).setViewOffset(1080, 1920, 0, 178.4, 1080, 1920); gl.setClearColor(0x000000, 0); }}
        style={{position: 'absolute', inset: 0}}>
        <LookCtx.Provider value={{set, solid, color, color2, flat, font, ink: tint ? `rgb(${times(rgb(WIRE), rgb(tint)).join(',')})` : WIRE}}>
          {solid ? (<><ambientLight intensity={0.85} /><directionalLight position={[5, 9, 7]} intensity={2.1} /><directionalLight position={[-6, 3, -4]} intensity={0.5} color="#9FC3FF" /></>) : (<><ambientLight intensity={0.16} /><directionalLight position={[6, 7, 5]} intensity={2.1} /><directionalLight position={[-7, 2, 3]} intensity={0.3} /></>)}
          {ground}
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

// ---------- caption: big enough to read on a phone, always inside the safe box, never cut
const CAP_LEFT = 80, CAP_RIGHT = 130, CAP_W = 1080 - CAP_LEFT - CAP_RIGHT; // the safe box is x 65-960
const CAP_TOP = 1098, CAP_H = 150; //                                         from just under the floor to the safe box bottom (y 1248)
const CAP_MAX = 88, CAP_MIN = 30, LINE = 1.1, SUB = 40, SUB_BLOCK = 54;

/** true once every caption font has loaded, so text can be measured with the real letters */
const useFontsSettled = () => {
  const [ready, setReady] = useState(typeof document === 'undefined');
  const [hold] = useState(() => (typeof document === 'undefined' ? null : delayRender('caption fit')));
  useEffect(() => { let on = true; Promise.all(fontLoads).then(() => { if (on) setReady(true); }); return () => { on = false; }; }, []);
  useEffect(() => { if (ready && hold !== null) continueRender(hold); }, [ready, hold]);
  return ready;
};
let ruler: CanvasRenderingContext2D | null = null;
/** width of `text` in em (font size 1), measured with the real font when the browser has it, estimated otherwise */
const emWidth = (text: string, family: string, weight: number, spacing: number) => {
  if (typeof document !== 'undefined') {
    ruler = ruler ?? document.createElement('canvas').getContext('2d');
    if (ruler) { ruler.font = `${weight} 100px ${family}`; return ruler.measureText(text).width / 100 + text.length * spacing; }
  }
  return text.length * (0.62 + spacing);
};
/** Greek capitals carry no accent marks */
const upper = (t: string) => (/[Ͱ-Ͽἀ-῿]/.test(t) ? t.toLocaleUpperCase('el') : t.toUpperCase());

/** caption. font: CSS family from the brand kit. hi: one word of `text` shown in the accent colour. last: the closing caption stays to the final frame.
 *  One line when it fits, two when that is bigger; a long word shrinks until it fits. It never leaves the safe box and is never cut. */
export const Cap: React.FC<{lf: number; len: number; text: string; sub?: string; font?: string; hi?: string; accent?: string; accent2?: string; first?: boolean; last?: boolean}> = ({lf, len, text, sub, font, hi, accent, accent2, first, last}) => {
  useFontsSettled();
  // first = the opening caption: readable on frame 0, because the first second decides whether people stay
  // a later caption waits until its object has almost arrived (the scroll takes 12 frames), so the two never cross; it then stays
  // until the very end of its beat, so there is as much time to read it as possible
  const o = Math.min(first ? 1 : tween(lf, 10, 16, 0, 1, 'slowOut'), last ? 1 : tween(lf, len - 7, len - 1, 1, 0, 'slowIn'));
  const y = first ? 0 : tween(lf, 10, 16, 18, 0, 'slowOut');
  const family = `${font ? `${font}, ` : ''}"${CAPTION_FONT}", "Helvetica Neue", Arial, sans-serif`;
  const words = text.trim().split(/\s+/).filter(Boolean);
  const SP = 1 / CAP_MAX; //                                                   letter spacing, in em
  const wide = (t: string) => { //                                            the highlighted word is bolder, so it is measured on its own
    const at = hi ? t.toLowerCase().indexOf(hi.toLowerCase()) : -1;
    const w = at < 0 ? emWidth(t, family, 300, SP) : emWidth(t.slice(0, at), family, 300, SP) + emWidth(t.slice(at, at + hi!.length), family, 600, SP) + emWidth(t.slice(at + hi!.length), family, 300, SP);
    return w * 1.03; //                                                        a little air
  };
  const room = CAP_H - (sub ? SUB_BLOCK : 0);
  // one line
  let lines = [words.join(' ')];
  let size = Math.min(CAP_MAX, room / LINE, CAP_W / Math.max(0.01, wide(lines[0])));
  // two lines, split where the longer line is shortest
  if (words.length > 1) {
    let best = 1, bestW = Infinity;
    for (let k = 1; k < words.length; k++) { const w = Math.max(wide(words.slice(0, k).join(' ')), wide(words.slice(k).join(' '))); if (w < bestW) { bestW = w; best = k; } }
    const two = Math.min(CAP_MAX, room / (2 * LINE), CAP_W / Math.max(0.01, bestW));
    if (two > size * 1.08) { size = two; lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; }
  }
  size = Math.max(CAP_MIN, Math.floor(size));
  // paint the highlighted word wherever it falls
  let seen = 0;
  const joined = lines.join(' ');
  const hiFrom = hi ? joined.toLowerCase().indexOf(hi.toLowerCase()) : -1, hiTo = hiFrom < 0 ? -1 : hiFrom + hi!.length;
  const row = (line: string, i: number) => {
    const from = seen; seen += line.length + 1;
    const a = Math.max(hiFrom, from) - from, b = Math.min(hiTo, from + line.length) - from;
    return (
      <div key={i} style={{whiteSpace: 'nowrap'}}>
        {hiFrom < 0 || b <= a ? line : <>{line.slice(0, a)}<span style={{color: accent ?? '#FFFFFF', fontWeight: 600}}>{line.slice(a, b)}</span>{line.slice(b)}</>}
      </div>
    );
  };
  const subText = sub ? upper(sub) : '';
  const subSize = sub ? Math.max(22, Math.floor(Math.min(SUB, CAP_W / Math.max(0.01, emWidth(subText, family, 400, 3 / SUB) * 1.03)))) : SUB;
  return (
    <div style={{position: 'absolute', left: CAP_LEFT, width: CAP_W, top: CAP_TOP, textAlign: 'center', opacity: o, transform: `translateY(${y}px)`, overflow: 'visible',
      color: '#F4F7FF', fontFamily: family, fontWeight: 300, fontSize: size, lineHeight: LINE, letterSpacing: 1}}>
      {lines.map(row)}
      {sub && <div style={{marginTop: 8, fontSize: subSize, lineHeight: 1.15, fontWeight: 400, opacity: 0.85, letterSpacing: 3, whiteSpace: 'nowrap', color: accent2 ?? undefined}}>{subText}</div>}
    </div>
  );
};
