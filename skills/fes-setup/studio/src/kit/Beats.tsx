// Forever Evolving Skill: the beat library. One object per beat, each proving one animation principle.
// A beat is a React component that gets the local frame `f` (30 fps) and returns parts from the kit. Designed for about 66 frames (2.2 s).
// This file is owned by the skill and is replaced by /update-skill. Put your own beats in src/my/.
import React, {useContext, useMemo} from 'react';
import * as THREE from 'three';
import {BallW, BoxW, Cap, E, FloorDisc, Ln, LookCtx, ShadowRing, TAU, WireStage, circlePts, slideY, tween, wobble, type V3} from './WireKit';
import {DEPTH, GoldenFlower} from './Depth';


// ---- 1 squash and stretch
const Bounce: React.FC<{f: number}> = ({f}) => {
  const P = 30, H = 2.6;
  const p = (f % P) / P;
  const y = 4 * p * (1 - p) * H;
  const dp = Math.min(p, 1 - p);
  const s = Math.max(0, 1 - dp / 0.09); //                   contact squash window
  const air = Math.pow(Math.abs(1 - 2 * p), 2);
  const sy = 1 + 0.28 * air * (1 - s) - 0.4 * s;
  const sx = 1 / Math.sqrt(sy);
  return (
    <>
      <FloorDisc />
      <ShadowRing height={y} />
      <group position={[0, y, 0]}><BallW r={0.5} pos={[0, 0.5 * sy, 0]} scale={[sx, sy, sx]} /></group>
    </>
  );
};

// ---- 2 anticipation: wind up (back), hold, strike, rebound
const Hammer: React.FC<{f: number}> = ({f}) => {
  const L = 1.7, pivot: V3 = [-1.0, 0.5, 0];
  const deg = (d: number) => (d * Math.PI) / 180;
  let th = 22;
  th = f < 8 ? 22 : f < 24 ? tween(f, 8, 24, 22, 78, 'slowOut') : f < 32 ? 78 + Math.sin((f - 24) * 1.3) * 2 : f < 36 ? tween(f, 32, 36, 78, -2, 'slowIn') : f < 56 ? -2 + (tween(f, 36, 44, 0, 14, 'slowOut') - tween(f, 44, 56, 0, 14, 'slowInOut')) : 0;
  const hit = tween(f, 36, 38, 0, 1, 'linear');
  const nailSink = 0.11 * hit;
  const jolt = wobble(f, 36, 0.05, 0.16, 1.1);
  return (
    <>
      <FloorDisc />
      <group position={[0, 0.56, 0]}>{/* lifted so the board rests on the floor instead of sinking into it */}
        <group position={[0, jolt, 0]}>
          <BoxW size={[2.7, 0.36, 1.2]} pos={[0.2, -0.38, 0]} />
          <BoxW size={[0.09, 0.3, 0.09]} pos={[0.7, -0.2 - nailSink, 0]} />
          <BoxW size={[0.3, 0.05, 0.3]} pos={[0.7, -0.03 - nailSink, 0]} />
        </group>
        <group position={[pivot[0], pivot[1] + jolt * 0.4, 0]} rotation={[0, 0, deg(th)]}>
          <BoxW size={[L, 0.14, 0.14]} pos={[L / 2, 0, 0]} />
          <BoxW size={[0.42, 0.8, 0.5]} pos={[L, 0, 0]} />
          <BallW r={0.11} pos={[0, 0, 0]} />
        </group>
      </group>
    </>
  );
};

// ---- 3 slow in, slow out: linear (robot) vs eased (alive), with the spacing chart under each
const Track: React.FC<{f: number}> = ({f}) => {
  const T = 30, hold = 4;
  const c = f % (T + hold + T + hold);
  const fwd = c < T + hold;
  const t = Math.min(1, (fwd ? c : c - (T + hold)) / T);
  const u = fwd ? t : 1 - t;
  const xs = (k: number) => -1.7 + 3.4 * k;
  const dots = (ease: (x: number) => number, y: number) => Array.from({length: 9}, (_, i) => <BallW key={i} r={0.07} pos={[xs(ease(i / 8)), y, 0]} w={1.8} />);
  return (
    <>
      <FloorDisc />
      <group position={[0, 1.3, 0]}>
        <BoxW size={[4.0, 0.06, 0.5]} pos={[0, -0.03, 0]} w={1.8} />
        <BallW r={0.3} pos={[xs(u), 0.3, 0]} />
        {dots(E.linear, -0.3)}
      </group>
      <group position={[0, 0.0, 0]}>
        <BoxW size={[4.0, 0.06, 0.5]} pos={[0, -0.03, 0]} w={1.8} />
        <BallW r={0.3} pos={[xs(E.slowInOut(u)), 0.3, 0]} />
        {dots(E.slowInOut, -0.3)}
      </group>
    </>
  );
};

// ---- 4 follow-through: base moves, each joint lags, then keeps swinging after the stop
const Pole: React.FC<{f: number}> = ({f}) => {
  const segs = 4, len = 0.62;
  const bx = (t: number) => tween(t, 6, 30, -1.2, 1.2, 'slowInOut');
  const x = bx(f);
  const lean = (i: number) => {
    const lag = bx(f - 3 * (i + 1)) - x; //                           the joint is late to the party
    const settle = wobble(f, 30, 0.12 * (i + 1), 0.08, 0.42); //       and rings after the base stops
    return lag * 0.24 + settle;
  };
  let ang = 0, px = 0, py = 0.15;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < segs; i++) {
    ang += lean(i);
    const nx = px + Math.sin(ang) * len, ny = py + Math.cos(ang) * len;
    parts.push(<Ln key={i} pts={[[px, py, 0], [nx, ny, 0]]} w={4} />, <BallW key={'j' + i} r={0.07} pos={[nx, ny, 0]} w={1.8} />);
    px = nx; py = ny;
  }
  return (
    <>
      <FloorDisc />
      <group position={[x, 0, 0]}>
        <BoxW size={[0.9, 0.3, 0.9]} pos={[0, 0.0, 0]} />
        {parts}
        <BallW r={0.26} pos={[px, py + 0.26, 0]} />
      </group>
    </>
  );
};

// ---- 5 arcs: thrown ball, fading trail dots, target ring
const Arc: React.FC<{f: number}> = ({f}) => {
  const a = 8, b = 52;
  const pos = (t: number): V3 => {
    const k = tween(t, a, b, 0, 1, 'linear');
    return [-1.8 + 3.6 * k, 0.45 + 4 * k * (1 - k) * 2.6, 0];
  };
  const p = pos(f);
  const trail = Array.from({length: 12}, (_, i) => ({t: f - (i + 1) * 3, i})).filter((d) => d.t >= a);
  const landed = f > b;
  return (
    <>
      <FloorDisc />
      <BoxW size={[0.7, 0.5, 0.7]} pos={[-1.8, -0.02, 0]} />
      <group position={[1.8, 0.02, 0]}><Ln pts={circlePts(0.55, 36)} w={3} /><Ln pts={circlePts(0.3, 36)} w={2} o={0.7} /></group>
      {trail.map((d) => <BallW key={d.i} r={0.06} pos={pos(d.t)} w={1.6} o={Math.max(0, 0.9 - d.i * 0.08)} />)}
      <BallW r={0.28} pos={[p[0], p[1], 0]} scale={landed ? [1 + wobble(f, b, 0.15, 0.2, 0.9), 1 - wobble(f, b, 0.15, 0.2, 0.9), 1] : [1, 1, 1]} />
    </>
  );
};

// ---- 6 timing: heavy box drops fast and thuds, light balloon floats down slowly with sway
const Timing: React.FC<{f: number}> = ({f}) => {
  const top = 3.2;
  const hitF = 22; //                                       heavy: 14 frames of gravity (slow in), then a thud
  const hy = f < 8 ? top : Math.max(0, top * (1 - Math.pow((f - 8) / (hitF - 8), 2)));
  const heavy = f >= hitF;
  const sq = heavy ? wobble(f, hitF, 0.22, 0.25, 1.4) : 0;
  const ring = heavy ? tween(f, hitF, hitF + 12, 0, 1.1, 'slowOut') : 0;
  const ly = f < 8 ? top : tween(f, 8, 62, top, 0.45, 'slowInOut');
  const sway = Math.sin((f - 8) * 0.22) * 0.35 * (f < 8 ? 0 : 1);
  return (
    <>
      <FloorDisc />
      <group position={[-1.0, Math.max(0, hy), 0]} scale={[1 + sq, 1 - sq, 1 + sq]}><BoxW size={[0.9, 0.9, 0.9]} pos={[0, 0.45, 0]} /></group>
      {heavy && <group position={[-1.0, 0.01, 0]}><Ln pts={circlePts(0.6 + ring, 40)} w={2} o={Math.max(0, 1 - ring / 1.1)} /></group>}
      <group position={[1.0 + sway, ly, 0]}>
        <BallW r={0.45} pos={[0, 0.45, 0]} scale={[1, 1.12, 1]} />
        <Ln pts={[[0, 0, 0], [sway * 0.3, -0.5, 0], [0, -1.0, 0]]} w={1.6} o={0.8} />
      </group>
    </>
  );
};

// ---- 7 follow-through: a flower opens petal by petal, leaves first, and sways after it has opened.
// Flat on purpose: filled shapes in the solid look (best with "look": "2d"), outlines in the line look.
const Flat: React.FC<{x?: number; y?: number; z?: number; r: number; c: string; sx?: number; sy?: number; rot?: number; o?: number}> = ({x = 0, y = 0, z = 0, r, c, sx = 1, sy = 1, rot = 0, o = 1}) => {
  const {solid} = useContext(LookCtx);
  const ring = useMemo(() => Array.from({length: 41}, (_, i): V3 => [Math.cos((i / 40) * TAU) * r, Math.sin((i / 40) * TAU) * r, 0]), [r]);
  return (
    <group position={[x, y, z]} rotation={[0, 0, rot]} scale={[sx, sy, 1]}>
      {solid ? <mesh><circleGeometry args={[r, 64]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh> : <Ln pts={ring} w={3} o={o} />}
    </group>
  );
};
const Flower: React.FC<{f: number}> = (p) => { const {flat} = useContext(LookCtx); return DEPTH && !flat ? <GoldenFlower {...p} /> : <FlatFlower {...p} />; };
const FlatFlower: React.FC<{f: number}> = ({f}) => {
  const {solid, color, color2, set} = useContext(LookCtx);
  const pot: [number, number][] = [[-0.62, 1.12], [0.62, 1.12], [0.46, 0.2], [-0.46, 0.2]];
  const potShape = useMemo(() => { const s = new THREE.Shape(); pot.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; }, []);
  const sway = 0.07 * Math.sin(f * 0.13) + wobble(f, 44, 0.08, 0.08, 0.4);
  const leaf = tween(f, 22, 34, 0.35, 1, 'overshoot');
  return (
    <>
      {set ? null : <Flat y={2.5} z={-1} r={2.35 + 0.05 * Math.sin(f * 0.1)} c={color} o={0.35} />}
      <group position={[0, 1.1, 0]} rotation={[0, 0, sway]}>
        {solid ? <mesh position={[0, 0.85, 0]}><planeGeometry args={[0.13, 1.7]} /><meshBasicMaterial color="#1E7F5C" toneMapped={false} /></mesh> : <Ln pts={[[0, 0.06, 0], [0, 1.2, 0]]} w={4} />}
        <group position={[0, 0.5, 0.01]} scale={leaf}><Flat x={0.42} y={0.16} r={0.42} sy={0.42} rot={0.5} c="#2FA777" /><Flat x={-0.42} y={0.16} r={0.42} sy={0.42} rot={-0.5} c="#2FA777" /></group>
        <group position={[0, 1.75, 0.02]} rotation={[0, 0, f * 0.012]}>
          {Array.from({length: 8}, (_, i) => { const o = tween(f, 24 + i * 2, 36 + i * 2, 0.42, 1, 'overshoot'), a = (i / 8) * TAU; return <Flat key={i} x={Math.cos(a) * 0.74 * o} y={Math.sin(a) * 0.74 * o} z={0.001 * i} r={0.6} sx={o} sy={o * 0.62} rot={a} c={i % 2 ? '#FFF4E6' : '#FFFFFF'} />; })}
          <Flat z={0.03} r={0.44} c={color2 ?? '#FFC94D'} />
        </group>
      </group>
      {solid ? (
        <>
          <mesh position={[0, 0, 0.1]}><shapeGeometry args={[potShape]} /><meshBasicMaterial color="#7A2E4D" toneMapped={false} /></mesh>
          <mesh position={[0, 1.16, 0.12]}><planeGeometry args={[1.5, 0.3]} /><meshBasicMaterial color="#94395F" toneMapped={false} /></mesh>
        </>
      ) : (
        <>
          <Ln pts={[...pot, pot[0]].map(([x, y]): V3 => [x, y, 0.1])} w={3.4} />
          <Ln pts={[[-0.75, 1.01, 0.12], [0.75, 1.01, 0.12], [0.75, 1.31, 0.12], [-0.75, 1.31, 0.12], [-0.75, 1.01, 0.12]]} w={3.4} />
        </>
      )}
    </>
  );
};

export type BeatFC = React.FC<{f: number}>;
/** name -> beat. `principle` is shown in the beat table so every beat names the principle it proves. */
export const BEATS: Record<string, {Obj: BeatFC; principle: string; yaw: number}> = {
  Bounce: {Obj: Bounce, principle: 'Squash and stretch', yaw: -0.5},
  Hammer: {Obj: Hammer, principle: 'Anticipation', yaw: -0.35},
  Track: {Obj: Track, principle: 'Slow in, slow out', yaw: -0.5},
  Pole: {Obj: Pole, principle: 'Follow-through', yaw: -0.4},
  Arc: {Obj: Arc, principle: 'Arcs', yaw: -0.4},
  Timing: {Obj: Timing, principle: 'Timing', yaw: -0.45},
  Flower: {Obj: Flower, principle: 'Follow-through', yaw: 0},
};
