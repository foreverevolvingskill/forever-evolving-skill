// Forever Evolving Skill: whole little scenes in glowing lines, flat like a drawing. Shop (a shop front), Bouquet, Delivery (someone on a bike)
// and Order (a hand taps the button on a phone). Every shape hides what is behind it, so a full scene stays easy to read.
// Owned by the skill and replaced by /update-skill.
import React, {useContext, useMemo} from 'react';
import * as THREE from 'three';
import {Ln, LookCtx, tween, wobble} from './WireKit';
import {Letters, emW, useFamily, useLettersReady} from './Letters';
import {IconObj} from './Icons';
import type {SceneFC} from './Scenes';

type P2 = [number, number]; type Part = {p: P2[]; fill?: boolean; w?: number; o?: number; ink?: boolean};
const ease = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2, GA = Math.PI * (3 - Math.sqrt(5));
const arc = (cx: number, cy: number, rx: number, ry = rx, a = 0, b = TAU, n = 28): P2[] => Array.from({length: n + 1}, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const round = (x: number, y: number, w: number, h: number, r: number): P2[] => [...arc(x + w - r, y + r, r, r, -Math.PI / 2, 0, 6), ...arc(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 6), ...arc(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 6), ...arc(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 6), [x + w - r, y]];
const bez = (a: P2, b: P2, c: P2, n = 12): P2[] => Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
const spin = (p: P2[], r: number, x = 0, y = 0): P2[] => p.map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]);
/** a rounded bar from p to q, thick w0 at its start and w1 at its end: an arm, a leg */
const limb = (p: P2, q: P2, w0: number, w1: number): Part => { const t = Math.atan2(q[1] - p[1], q[0] - p[0]), a = arc(p[0], p[1], w0, w0, t + Math.PI / 2, t + Math.PI * 1.5, 10); return {fill: true, p: [...a, ...arc(q[0], q[1], w1, w1, t - Math.PI / 2, t + Math.PI / 2, 10), a[0]]}; };
const tube = (p: P2, q: P2, w = 0.05): Part => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / L) * w, ny = ((q[0] - p[0]) / L) * w; return {fill: true, p: [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny]]}; };
/** the knee or elbow between two points */
const joint = (p: P2, q: P2, l0: number, l1: number, side: number): P2 => { const d = Math.min(l0 + l1 - 0.001, Math.hypot(q[0] - p[0], q[1] - p[1])), k = (l0 * l0 - l1 * l1 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l0 * l0 - k * k)), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d; return [p[0] + ux * k - uy * h * side, p[1] + uy * k + ux * h * side]; };

/** one line; a filled one covers what is behind it. d: how much of it is drawn, 0 to 1. ink: filled with light instead of dark */
const Draw: React.FC<{q: Part; z: number; d: number}> = ({q, z, d}) => {
  const {solid, ink} = useContext(LookCtx), args = useMemo<[THREE.Shape] | null>(() => (q.fill || q.ink ? [new THREE.Shape(q.p.map((a) => new THREE.Vector2(...a)))] : null), [q]);
  if (d <= 0) return null;
  const n = d >= 1 ? q.p.length : Math.max(2, Math.ceil(q.p.length * d));
  return <>{args && d > 0.2 ? <mesh position={[0, 0, z - 0.006]}><shapeGeometry args={args} /><meshBasicMaterial color={q.ink ? ink ?? '#F4F7FF' : solid ? '#101a2b' : '#000'} side={THREE.DoubleSide} toneMapped={false} /></mesh> : null}<Ln pts={q.p.slice(0, n).map(([a, b]) => [a, b, z])} w={q.w ?? 2.6} o={q.o ?? 1} /></>;
};
/** a drawing. Its parts stack in order; with `take` they draw themselves one after the other from frame `from` */
const Art: React.FC<{parts: Part[]; z?: number; f?: number; from?: number; take?: number}> = ({parts, z = 0, f = 999, from = 0, take = 0}) => <>{parts.map((q, i) => <Draw key={i} q={q} z={z + i * 0.012} d={take ? tween(f, from + (i / parts.length) * take, from + (i / parts.length) * take + 7, 0, 1, 'slowOut') : 1} />)}</>;
/** the same drawing somewhere else, turned or smaller. Nothing is drawn while it has no size */
const At: React.FC<{x: number; y: number; z?: number; s?: number; sx?: number; r?: number; children: React.ReactNode}> = ({x, y, z = 0, s = 1, sx = 1, r = 0, children}) => (s < 0.02 ? null : <group position={[x, y, z]} rotation={[0, 0, r]} scale={[s * sx, s, 1]}>{children}</group>);

// ---- flowers, each about 1 wide with its middle at 0,0. Drawn once, then only moved
const DAISY: Part[] = [...Array.from({length: 11}, (_, k) => ({fill: true, p: spin([...bez([0.1, 0], [0.34, 0.17], [0.5, 0], 8), ...bez([0.5, 0], [0.34, -0.17], [0.1, 0], 8)], (k / 11) * TAU)})), {fill: true, p: arc(0, 0, 0.14)}, ...Array.from({length: 7}, (_, k) => ({p: arc(0.032 * Math.sqrt(k * 2) * Math.cos(k * GA), 0.032 * Math.sqrt(k * 2) * Math.sin(k * GA), 0.012, 0.012, 0, TAU, 6), w: 1.6}))];
const ROSE: Part[] = [...[[0.5, 5, 0.3], [0.38, 5, 0.9], [0.27, 4, 0.2]].flatMap(([R, n, o]) => Array.from({length: n}, (_, k) => { const a = (k / n) * TAU + o; return {fill: true, p: arc(R * 0.52 * Math.cos(a), R * 0.52 * Math.sin(a), R * 0.56, R * 0.56, 0, TAU, 22)}; })), {fill: true, p: arc(0, 0, 0.15)}, {p: Array.from({length: 26}, (_, i) => { const t = i / 25, a = t * 9; return [0.12 * (1 - t) * Math.cos(a), 0.12 * (1 - t) * Math.sin(a)] as P2; }), w: 2}];
const TULIP: Part[] = [{fill: true, p: [...bez([0, -0.42], [-0.44, -0.3], [-0.34, 0.42]), ...bez([-0.34, 0.42], [-0.2, 0.3], [-0.14, 0.16], 5), ...bez([0.14, 0.16], [0.2, 0.3], [0.34, 0.42], 5), ...bez([0.34, 0.42], [0.44, -0.3], [0, -0.42])]}, {fill: true, p: [...bez([0, -0.42], [-0.36, 0], [0, 0.52]), ...bez([0, 0.52], [0.36, 0], [0, -0.42])]}];
const LAVENDER: Part[] = [{p: [[0, -0.9], [0, 0.6]]}, ...Array.from({length: 13}, (_, k) => { const s = 1.1 - k * 0.035; return {fill: true, p: spin(arc(0.1, 0, 0.085, 0.05, 0, TAU, 14).map(([a, b]) => [a * s, b * s] as P2), k % 2 ? 0.7 : Math.PI - 0.7, 0, -0.35 + k * 0.078), w: 2}; })];
const LEAF: Part[] = [{fill: true, p: [...bez([0, 0], [-0.3, 0.5], [0, 1]), ...bez([0, 1], [0.3, 0.5], [0, 0])]}, {p: [[0, 0.08], [0, 0.86]], w: 1.5}];
const PUFF: Part[] = Array.from({length: 11}, (_, k) => ({fill: true, p: arc(0.13 * Math.sqrt(k) * Math.cos(k * GA), 0.13 * Math.sqrt(k) * Math.sin(k * GA), 0.05, 0.05, 0, TAU, 12), w: 2}));
const PETAL: Part[] = [{fill: true, p: [...bez([-0.5, 0], [0, 0.42], [0.5, 0], 8), ...bez([0.5, 0], [0, -0.26], [-0.5, 0], 8)], w: 2}];
const HEART: Part[] = [{fill: true, p: [...bez([0, -0.42], [-0.62, 0], [-0.44, 0.3], 10), ...bez([-0.44, 0.3], [-0.2, 0.56], [0, 0.2], 8), ...bez([0, 0.2], [0.2, 0.56], [0.44, 0.3], 8), ...bez([0.44, 0.3], [0.62, 0], [0, -0.42], 10)]}];
const HEADS = [DAISY, ROSE, TULIP, LAVENDER, PUFF];
const Head: React.FC<{k: number; x: number; y: number; z: number; s: number; r?: number}> = ({k, x, y, z, s, r}) => <At x={x} y={y} z={z} s={s} r={r}><Art parts={HEADS[k]} /></At>;
const WING: [Part[], Part[]] = [[{fill: true, p: spin(arc(0.42, 0, 0.42, 0.34), 0.75)}, {fill: true, p: spin(arc(0.28, 0, 0.28, 0.24), -0.5)}], [{fill: true, p: arc(0, 0, 0.05, 0.3)}, {p: bez([0, 0.28], [-0.05, 0.5], [-0.2, 0.55], 8), w: 1.8}, {p: bez([0, 0.28], [0.05, 0.5], [0.2, 0.55], 8), w: 1.8}]];
const Butterfly: React.FC<{x: number; y: number; z: number; s: number; r: number; open: number}> = ({x, y, z, s, r, open}) => <At x={x} y={y} z={z} s={s} r={r}><At x={0} y={0} sx={open}><Art parts={WING[0]} /></At><At x={0} y={0} z={0.03} sx={-open}><Art parts={WING[0]} /></At><Art parts={WING[1]} z={0.08} /></At>;
const BEE: Part[] = [{fill: true, p: arc(0, 0, 0.4, 0.25)}, {p: bez([-0.14, 0.23], [-0.06, 0], [-0.14, -0.23], 8)}, {p: bez([0.06, 0.25], [0.14, 0], [0.06, -0.25], 8)}, {p: arc(0.28, 0.05, 0.02, 0.02, 0, TAU, 8)}], BEE_WING: Part[] = [{fill: true, p: arc(0, 0.24, 0.13, 0.25)}];
const isFlowers = (b: {show?: unknown}) => { const l = (Array.isArray(b.show) ? b.show : [b.show]).map(String).filter((s) => s && s !== 'undefined'); return !l.length || l.some((s) => s === 'Bouquet' || s === 'Flower'); };
const iconsOf = (b: {show?: unknown}) => (Array.isArray(b.show) ? b.show : [b.show]).map(String).filter((s) => s.startsWith('icon:')).map((s) => s.slice(5));

/** a word that fits its place */
const Word: React.FC<{t: string; size: number; wide: number; at: [number, number, number]}> = ({t, size, wide, at}) => { const fam = useFamily(), ok = useLettersReady(); if (!ok || !t) return null; const s = Math.min(size, wide / emW(t, fam)); return <Letters text={t} size={s} pos={[at[0], at[1] - 0.355 * s, at[2]]} full={1} deep={0} />; };
/** everything lies flat, in thin layers; k: the size of the whole drawing */
const Paper: React.FC<{k?: number; y?: number; children: React.ReactNode}> = ({k = 1, y = -0.42, children}) => <group position={[0, y, 0]} scale={[k, k, 0.08]}>{children}</group>;

// ---- a bucket: its flowers spring up one after another, then sway
const BUCKET: Part[] = [{fill: true, p: [[-0.32, 0], [0.32, 0], [0.42, 0.62], [-0.42, 0.62], [-0.32, 0]]}, {fill: true, p: box(-0.46, 0.56, 0.92, 0.1)}, {p: [[-0.355, 0.22], [0.355, 0.22]], w: 1.8}];
const SPOTS: P2[] = [[-0.36, 1.12], [0.36, 1.14], [0, 1.4], [-0.62, 0.86], [0.62, 0.86], [0, 0.98]];
const Bucket: React.FC<{k: number; x: number; y: number; z: number; s: number; f: number; from: number; start: number}> = ({k, x, y, z, s, f, from, start}) => {
  const sway = 0.045 * Math.sin(f * 0.085 + x * 2), up = (i: number) => tween(f, from + i * 2.5, from + i * 2.5 + 13, start, 1, 'overshoot');
  return (
    <At x={x} y={y} z={z} s={s}>
      {SPOTS.map(([a, b], i) => { const g = up(i), hx = a * g + sway * b, hy = 0.5 + (b - 0.5) * g; return g < 0.03 ? null : <Ln key={i} pts={bez([a * 0.25, 0.4], [a * 0.5, 0.4 + (hy - 0.4) * 0.6], [hx, hy], 8).map(([u, v]) => [u, v, 0])} w={2} />; })}
      {[-1, 1].map((m) => <At key={m} x={0.2 * m} y={0.45} z={0.02} s={0.62 * Math.max(0, up(1))} r={-0.95 * m + sway}><Art parts={LEAF} /></At>)}
      {SPOTS.map(([a, b], i) => { const g = Math.max(0, up(i)); return <Head key={i} k={k} x={a * g + sway * b} y={0.5 + (b - 0.5) * g} z={0.06 + i * 0.32} s={(k === 3 ? 0.62 : 0.52) * g} r={(k === 2 || k === 3 ? -a * 0.7 : i) + sway + (1 - g) * 1.5} />; })}
      <Art parts={BUCKET} z={2.1} />
    </At>
  );
};

// ---------- Shop: the front of a little shop, open for the day
const FRONT: Part[] = [{fill: true, p: box(-2.35, 0, 4.7, 4.95)}, {fill: true, p: box(-2.55, 4.95, 5.1, 0.2)}, {fill: true, p: box(-2.05, 0.95, 2.35, 2.25)}, {p: box(-1.95, 1.05, 2.15, 2.05), w: 1.8}, {fill: true, p: box(-2.15, 0.8, 2.55, 0.15)}, {fill: true, p: box(0.75, 0, 1.25, 3.2)}, {fill: true, p: box(0.95, 1.15, 0.85, 1.85)}, {p: box(0.95, 0.2, 0.85, 0.72), w: 2}, {fill: true, p: arc(0.88, 1.35, 0.045)}, {p: [[-1.95, 2.12], [0.2, 2.12]]}];
const VASE: Part[] = [{fill: true, p: [[-0.09, 0], [0.09, 0], ...bez([0.09, 0], [0.24, 0.2], [0.07, 0.36], 8), [-0.07, 0.36], ...bez([-0.07, 0.36], [-0.24, 0.2], [-0.09, 0], 8)]}];
const CAT_BODY: Part[] = [{fill: true, p: [...bez([-0.28, 0], [-0.34, 0.5], [0, 0.56]), ...bez([0, 0.56], [0.36, 0.5], [0.32, 0]), [-0.28, 0]]}];
const CAT_HEAD: Part[] = [{fill: true, p: [...arc(0, 0, 0.24, 0.2, -0.3, 1.0, 8), [0.19, 0.34], [0.05, 0.2], [-0.07, 0.2], [-0.2, 0.34], ...arc(0, 0, 0.24, 0.2, 2.2, 5.98, 16)]}, {p: [[-0.035, -0.05], [0, -0.08], [0.035, -0.05]], w: 2}];
const EYES: Part[] = [-0.09, 0.09].map((x) => ({ink: true, p: arc(x, 0.02, 0.028, 0.04, 0, TAU, 12), w: 1.5})), SHUT: Part[] = [-0.09, 0.09].map((x) => ({p: arc(x, 0.03, 0.035, 0.035, Math.PI, TAU, 8), w: 2}));
const SW = 0.47, RIBS: Part[] = Array.from({length: 6}, (_, j) => j * 2).flatMap((i) => [0.25, 0.5, 0.75].map((k) => ({p: [[-2.2 + (i + k) * 0.4, 4.02], [-2.585 + (i + k) * SW, 3.4]] as P2[], w: 1.4, o: 0.75})));
export const SketchShop: SceneFC = ({f, b, first}) => {
  const t0 = first ? 1 : 12, flowers = isFlowers(b), icons = iconsOf(b);
  const awning: Part[] = Array.from({length: 11}, (_, i) => { const t = -2.585 + i * SW, a = -2.2 + i * 0.4; return {fill: true, p: [[a, 4.05], [a + 0.4, 4.05], [t + SW, 3.35], ...arc(t + SW / 2, 3.35, SW / 2, 0.2 + 0.05 * Math.sin(f * 0.16 - i * 0.7), 0, -Math.PI, 10), [a, 4.05]] as P2[]}; });
  const bee = (t: number): P2 => { const k = tween(t, t0 + 8, t0 + 40, 0, 1, 'slowOut'); return [2.9 - 1.75 * k + 0.5 * k * Math.sin(t * 0.07), 2.35 - 0.6 * k + 0.2 * Math.sin(t * 0.17)]; }, [bx, by] = bee(f), blink = (f > 46 && f < 52) || (f > 86 && f < 91), look = 0.1 * Math.sin((bx - 0.6) * 1.2) + 0.06;
  const swing = wobble(f, t0 + 4, 0.2, 0.045, 0.24), tail = 0.16 * Math.sin(f * 0.13), paw = tween(f, 50, 57, 0, 1, 'slowOut') - tween(f, 76, 84, 0, 1, 'slowInOut'), pat = 0.09 * Math.max(0, Math.sin((f - 57) * 0.55)) * (f > 57 && f < 76 ? 1 : 0);
  return (
    <Paper k={0.92}>
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}]} z={-0.5} /><Art parts={FRONT} />
      {flowers ? [[-1.5, 0], [-0.88, 2], [-0.26, 1]].map(([x, k], i) => { const g = Math.max(0, tween(f, t0 + 2 + i * 4, t0 + 15 + i * 4, first ? 0.45 : 0, 1, 'overshoot')); return <React.Fragment key={i}><Head k={k} x={x - 0.17 * g} y={2.42 + 0.2 * g} z={0.4} s={0.3 * g} r={0.3} /><Head k={k} x={x + 0.17 * g} y={2.42 + 0.2 * g} z={0.7} s={0.3 * g} r={-0.3} /><Head k={k} x={x} y={2.42 + 0.34 * g} z={1} s={0.32 * g} /><At x={x} y={2.13} z={1.3}><Art parts={VASE} /></At></React.Fragment>; })
        : [0, 1, 2].map((i) => <group key={i} position={[-1.5 + i * 0.64, 2.2, 0.4]} scale={[0.15, 0.15, 1]}><IconObj name={icons[i % icons.length]} f={f} first={first} move="draw" /></group>)}
      <At x={-0.28} y={1.06} z={1.4} s={0.9}><Ln pts={bez([0.24, 0.06], [0.74, 0.0 + tail], [0.56, 0.46 + tail]).map(([u, v]) => [u, v, 0])} /><Art parts={CAT_BODY} z={0.02} /><At x={-0.02 + look * 0.4} y={0.68} z={0.06} r={-look * 0.9}><Art parts={CAT_HEAD} /><Art parts={blink ? SHUT : EYES} z={0.05} /></At>{paw > 0.03 ? <Art parts={[limb([0.16, 0.3], [0.16 + 0.24 * paw, 0.3 + 0.42 * paw - pat], 0.09, 0.09)]} z={0.13} /> : null}</At>
      <Art parts={awning} z={1.6} /><Art parts={RIBS} z={1.8} />
      {b.sign ? <><Art parts={[{fill: true, p: box(-1.6, 4.12, 3.2, 0.74)}]} z={2.2} /><Word t={b.sign} size={0.62} wide={2.8} at={[0, 4.49, 2.25]} /></> : null}
      <At x={1.375} y={2.95} z={2.2} r={swing}><Art parts={[{p: [[-0.275, -0.22], [0, 0], [0.275, -0.22]], w: 1.6}, {fill: true, p: box(-0.325, -0.54, 0.65, 0.32), w: 2}]} /><Word t="open" size={0.24} wide={0.5} at={[0, -0.38, 0.05]} /></At>
      {(flowers ? [[3, 2.05, -0.05, 0.86, 9], [1, -1.98, 0, 0.9, 0], [2, -1.12, -0.12, 0.82, 5], [0, 0.42, -0.08, 0.74, 13]] : [[0, 2.05, -0.05, 0.86, 4], [2, -1.98, 0, 0.9, 0]]).map(([k, x, y, s, d], i) => <Bucket key={i} k={k} x={x} y={y} z={2.4 + i * 2.3} s={s} f={f} from={t0 + d} start={first ? 0.42 : 0} />)}
      <Art parts={Array.from({length: 7}, (_, i) => ({p: [0, 1, 2, 3].map((j) => bee(f - 9 - i * 6 - j)), w: 2, o: 0.75 - i * 0.09}))} z={11.8} />
      <At x={bx} y={by} z={12} s={0.52} r={0.12 + 0.1 * Math.sin(f * 0.17)}><At x={-0.06} y={0.06} r={0.35 + 0.35 * Math.sin(f * 1.9)}><Art parts={BEE_WING} /></At><At x={0.1} y={0.04} z={0.02} r={-0.25 - 0.35 * Math.sin(f * 1.9)}><Art parts={BEE_WING} /></At><Art parts={BEE} z={0.06} /></At>
    </Paper>
  );
};

// ---------- Bouquet: the flowers spring out of the paper, the bow ties itself, a butterfly comes to look
const SEATS: [number, number, number, number, number][] = [[-1.75, 3.7, 3, 0.95, 0.5], [1.8, 3.75, 3, 0.95, -0.5], [-0.95, 4.65, 3, 0.95, 0.25], [1.0, 4.7, 3, 0.95, -0.25], [0.1, 4.95, 2, 0.95, 0], [-1.55, 4.3, 2, 0.85, 0.45], [1.6, 4.35, 2, 0.85, -0.45], [-2.05, 3.0, 4, 0.8, 0], [2.1, 3.05, 4, 0.8, 0], [-0.6, 4.2, 0, 1.0, 0.1], [0.62, 4.15, 1, 1.0, 0.5], [-1.4, 3.35, 1, 1.12, 0.2], [1.42, 3.3, 0, 1.12, 0.3], [0, 3.4, 1, 1.4, 0], [-0.78, 2.72, 0, 1.08, 0.2], [0.82, 2.68, 1, 1.08, 0.8], [0.03, 2.5, 0, 1.0, 0.25]];
const WRAP: Part[] = [{fill: true, p: [[-0.26, 0.95], ...bez([-0.26, 0.95], [-1.1, 1.8], [-2.0, 2.75]), ...bez([-2.0, 2.75], [-1.3, 2.35], [-0.75, 2.2], 8), ...bez([-0.75, 2.2], [0, 1.95], [0.75, 2.2], 8), ...bez([0.75, 2.2], [1.3, 2.35], [2.0, 2.75], 8), ...bez([2.0, 2.75], [1.1, 1.8], [0.26, 0.95]), [-0.26, 0.95]]}, {fill: true, p: [[-0.2, 0.95], ...bez([-0.2, 0.95], [-0.9, 1.7], [-1.35, 2.42]), ...bez([-1.35, 2.42], [0.1, 1.9], [0.9, 1.5]), [0.24, 0.95], [-0.2, 0.95]]}, {p: bez([0.1, 1.05], [0.75, 1.65], [1.35, 2.3]), w: 1.6}, {p: bez([0.02, 1.05], [0.4, 1.6], [0.6, 1.65]), w: 1.6}, {p: bez([-0.12, 1.05], [-0.5, 1.6], [-0.85, 2.15]), w: 1.6}, {p: bez([-0.04, 1.05], [-0.15, 1.6], [-0.25, 2.0]), w: 1.6}];
const STALKS: Part[] = Array.from({length: 7}, (_, i) => ({p: [[-0.18 + i * 0.06, 0.9], [-0.42 + i * 0.14, 0.05]] as P2[], w: 2.2}));
const BOW: Part[] = [...[-1, 1].flatMap((m): Part[] => [{fill: true, p: [...bez([0, 0], [m * 0.55, 0.53], [m * 0.92, 0.18]), ...bez([m * 0.92, 0.18], [m * 0.95, -0.2], [0, 0])]}, {p: bez([m * 0.12, 0.03], [m * 0.4, 0.13], [m * 0.7, 0.08], 8), w: 1.6}, {fill: true, p: [...bez([0, -0.02], [m * 0.3, -0.37], [m * 0.62, -0.7]), [m * 0.5, -0.62], [m * 0.42, -0.8], ...bez([m * 0.42, -0.8], [m * 0.2, -0.42], [0, -0.02])]}]), {fill: true, p: arc(0, 0, 0.15, 0.13)}];
export const SketchBouquet: SceneFC = ({f, first}) => {
  const go = first ? -90 : 8, sw = 0.028 * Math.sin(f * 0.08), tie = tween(f, go + 34, go + 50, 0, 1, 'overshoot'), tug = wobble(f, go + 38, 0.06, 0.12, 0.6), g = (i: number) => Math.max(0, tween(f, go + i * 1.7, go + i * 1.7 + 14, 0, 1, 'overshoot'));
  const fly = tween(f, first ? 6 : 34, first ? 40 : 70, 0, 1, 'slowOut'), sit = fly > 0.97, flap = sit ? 0.55 + 0.4 * Math.cos(f * 0.16) : 0.2 + 0.8 * Math.abs(Math.cos(f * 0.45));
  return (
    <Paper k={0.84}>
      <group rotation={[0, 0, sw * 0.4 + tug * 0.3]}>
        {Array.from({length: 15}, (_, i) => <At key={i} x={0} y={2.2} z={i * 0.03} s={(2.75 - (i % 2) * 0.35) * g(4 + Math.abs(i - 7) * 0.8)} r={-1.5 + (i / 14) * 3 + sw}><Art parts={LEAF} /></At>)}
        <Art parts={STALKS} z={0.9} />
        {SEATS.map(([x, y, k, s, r], i) => { const q = g(i), hx = x * q + sw * (y - 1) * 2, hy = 1.9 + (y - 1.9) * q; return <React.Fragment key={i}>{k === 3 ? null : <At x={hx} y={hy} z={1.2 + i * 0.42} s={s * 0.78 * q} r={(x < 0 ? 1 : -1) * 1.1 + sw}><Art parts={LEAF} /></At>}<Head k={k} x={hx} y={hy} z={1.24 + i * 0.42} s={s * q} r={r + sw + (1 - q) * (x < 0 ? 1.2 : -1.2)} /></React.Fragment>; })}
        <Art parts={WRAP} z={8.6} />{tie > 0.02 ? <At x={0} y={0.92} z={8.8} s={tie} sx={1 + tug}><Art parts={BOW} /></At> : null}
      </group>
      {Array.from({length: 9}, (_, i) => { const t = (f * 0.006 + i * 0.137) % 1, x = -2.5 + ((i * 1.93) % 5) + 0.25 * Math.sin(f * 0.05 + i); return <At key={i} x={Math.abs(x) < 0.95 ? x + Math.sign(x || 1) * 1.3 : x} y={5.4 - t * 5.4} z={9} s={(0.17 + (i % 3) * 0.03) * Math.min(1, t * 8, (1 - t) * 8)} r={i + f * 0.03}><Art parts={PETAL} /></At>; })}
      <Butterfly x={2.9 - 1.18 * fly + 0.4 * Math.sin(fly * 9) * (1 - fly)} y={4.1 + 0.95 * fly + 0.5 * Math.sin(fly * 7) * (1 - fly)} z={9.6} s={0.55} r={0.5 - 0.62 * fly} open={flap} />
      <Butterfly x={-2.25 + 0.2 * Math.sin(f * 0.05)} y={1.65 + 0.25 * Math.sin(f * 0.09)} z={9.9} s={0.42} r={0.35} open={0.2 + 0.8 * Math.abs(Math.cos(f * 0.45 + 1))} />
    </Paper>
  );
};

// ---------- Delivery: on the bike, over a bump, with the order in the basket
const wheel = (): Part[] => [{fill: true, p: arc(0, 0, 0.82, 0.82, 0, TAU, 44), w: 3.4}, {p: arc(0, 0, 0.73, 0.73, 0, TAU, 40), w: 1.6}, ...Array.from({length: 12}, (_, k) => { const a = (k / 12) * TAU; return {p: [[0.08 * Math.cos(a), 0.08 * Math.sin(a)], [0.73 * Math.cos(a), 0.73 * Math.sin(a)]] as P2[], w: 1.3, o: 0.8}; }), {fill: true, p: arc(0, 0, 0.09)}];
const WHEEL = wheel(), R: P2 = [-1.45, 0.82], F: P2 = [1.45, 0.82], B: P2 = [-0.25, 0.75], S: P2 = [-0.62, 2.05], H: P2 = [0.98, 2.1];
const FRAME: Part[] = [tube(R, B), tube(R, S, 0.04), tube(B, S), tube(B, H), tube(S, H), tube(H, F), tube(S, [-0.72, 2.42], 0.04), {fill: true, p: [...bez([-1.12, 2.5], [-0.8, 2.66], [-0.32, 2.5], 10), ...bez([-0.32, 2.5], [-0.75, 2.34], [-1.12, 2.5], 10)]}, tube(H, [0.9, 2.55], 0.04), {p: bez([0.9, 2.55], [0.62, 2.72], [0.42, 2.5], 10), w: 4}, {p: arc(-1.45, 0.82, 1.0, 1.0, 0.7, 2.5, 20), w: 2.6}, {fill: true, p: arc(B[0], B[1], 0.24)}];
const CRATE: Part[] = [{fill: true, p: [[0.92, 2.2], [2.32, 2.2], [2.48, 3.02], [0.76, 3.02], [0.92, 2.2]]}, {p: [[0.87, 2.45], [2.37, 2.45]], w: 2}, {p: [[0.81, 2.73], [2.43, 2.73]], w: 2}, ...[1.25, 1.62, 1.99].map((x) => ({p: [[x, 2.2], [x + (x - 1.62) * 0.13, 3.02]] as P2[], w: 1.6}))];
const LOAD: [number, number, number, number][] = [[0.93, 3.7, 3, 0.25], [2.28, 3.75, 3, -0.3], [1.6, 4.35, 3, 0], [1.2, 4.15, 2, 0.2], [2.0, 4.2, 2, -0.2], [0.84, 3.3, 0, 0], [2.32, 3.3, 1, 0], [1.6, 3.85, 0, 0.3], [1.2, 3.45, 1, 0], [1.98, 3.5, 0, 0.5], [1.58, 3.22, 1, 0.8]];
const PARCELS: Part[][] = [[0.98, 0.62, 0.62], [1.72, 0.5, 0.56], [1.3, 0.5, 0.42]].map(([x, w, h], i) => { const y = i === 2 ? 3.52 : 2.95; return [{fill: true, p: box(x, y, w, h)}, {p: [[x + w / 2, y], [x + w / 2, y + h]], w: 1.8}, {p: [[x, y + h * 0.55], [x + w, y + h * 0.55]], w: 1.8}]; });
const HILLS = [1.9, 2.6, 1.6, 2.3, 1.9], HOUSE = (h: number): Part[] => [{fill: true, p: [[0, 0], [0, h], [0.65, h + 0.55], [1.3, h], [1.3, 0]], w: 1.6, o: 0.45}, {p: box(0.25, h - 0.6, 0.28, 0.36), w: 1.4, o: 0.45}, {p: box(0.78, h - 0.6, 0.28, 0.36), w: 1.4, o: 0.45}], HOUSES = HILLS.map(HOUSE);
const SHIRT: Part[] = [{fill: true, p: [...bez([-0.9, 2.55], [-0.86, 3.4], [-0.3, 3.82]), ...bez([-0.3, 3.82], [0.02, 3.95], [0.08, 3.66], 8), ...bez([0.08, 3.66], [-0.2, 3.1], [-0.42, 2.55]), [-0.9, 2.55]]}, limb([-0.06, 3.8], [0.03, 3.95], 0.1, 0.1)];
const FACE: Part[] = [{fill: true, p: arc(0, 0, 0.3, 0.32)}, {fill: true, p: [...arc(-0.02, 0.06, 0.33, 0.32, 0, Math.PI, 16), [-0.35, 0.02], [0.52, 0.02], [0.5, 0.1], [0.31, 0.1]]}, {ink: true, p: arc(0.17, -0.08, 0.022, 0.032, 0, TAU, 8), w: 1.4}, {p: arc(0.12, -0.12, 0.09, 0.08, -1.9, -0.5, 8), w: 2}];
const VEL = 0.1, HIT = 40; //                       the road goes by at this speed; the front wheel meets the stone at this frame
export const SketchDelivery: SceneFC = ({f, b}) => {
  const flowers = isFlowers(b), stone = 1.45 - (f - HIT) * VEL, bump = (d: number) => 0.2 * Math.exp(-((d / 0.34) ** 2)), hF = bump(stone - 1.45), hR = bump(stone + 1.45), tilt = Math.atan2(hF - hR, 2.9), y = (hF + hR) / 2 + 0.018 * Math.sin(f * 0.3);
  const land = HIT + 5, land2 = HIT + 34, lag = -0.05 + 0.04 * Math.sin(f * 0.15) + wobble(f, land, 0.2, 0.09, 0.4) + wobble(f, land2, 0.12, 0.1, 0.4), bounce = Math.max(0, wobble(f, land - 3, 0.42, 0.1, 0.34)), nod = wobble(f, land, 0.14, 0.1, 0.35) + wobble(f, land2, 0.1, 0.1, 0.35);
  const turn = -(f * VEL) / 0.82, a = turn * 0.62, hip: P2 = [-0.66, 2.66 + 0.4 * bounce * 0.3], neck: P2 = [-0.12, 3.72], hand: P2 = [0.47, 2.56], el = joint(neck, hand, 0.68, 0.72, -1), flap = 0.08 * Math.sin(f * 0.45);
  const leg = (m: number): Part[] => { const ft: P2 = [B[0] + m * 0.36 * Math.cos(a), B[1] + m * 0.36 * Math.sin(a) + 0.1], kn = joint(hip, ft, 1.06, 1.08, 1); return [limb(kn, ft, 0.13, 0.09), limb(hip, kn, 0.2, 0.14), {fill: true, p: [[ft[0] - 0.12, ft[1] - 0.08], [ft[0] + 0.24, ft[1] - 0.08], ...bez([ft[0] + 0.24, ft[1] - 0.08], [ft[0] + 0.22, ft[1] + 0.06], [ft[0] + 0.06, ft[1] + 0.1], 6), [ft[0] - 0.12, ft[1] + 0.1], [ft[0] - 0.12, ft[1] - 0.08]]}]; };
  const crank: Part[] = [{p: [[B[0] - 0.36 * Math.cos(a), B[1] - 0.36 * Math.sin(a)], [B[0] + 0.36 * Math.cos(a), B[1] + 0.36 * Math.sin(a)]], w: 3.6}];
  const scarf: Part[] = [{fill: true, p: [...bez([-0.22, 3.84], [-0.62, 3.75 + flap], [-0.98, 3.6 - flap]), ...bez([-0.92, 3.42 - flap], [-0.6, 3.55 + flap], [-0.18, 3.67]), [-0.22, 3.84]]}];
  const edge = 2.62, along = f * 0.022, dash = (f * VEL) % 0.9;
  return (
    <Paper k={0.9}>
      <Art parts={[{fill: true, p: arc(-1.75, 4.6, 0.45), w: 1.8, o: 0.5}]} z={-2.4} />
      {Array.from({length: 7}, (_, i) => i).map((i) => { const x = -5 + i * 1.7 - (along % 1.7) + 0.4, k = (i + Math.floor(along / 1.7)) % 5; const up = ease(Math.min(x + edge, edge - x - 1.3) / 0.6); return <At key={i + Math.floor(along / 1.7)} x={x + 0.65} y={0} z={-2 + i * 0.05} s={up}><At x={-0.65} y={0}><Art parts={HOUSES[k]} /></At></At>; })}
      <Art parts={[{p: [[-edge, 0], [edge, 0]]}, ...Array.from({length: 8}, (_, i) => -2.8 + i * 0.9 - dash + 0.4).filter((x) => x > -edge && x + 0.4 < edge).map((x) => ({p: [[x, -0.16], [x + 0.4, -0.16]] as P2[], w: 1.8, o: 0.6}))]} z={-0.4} />
      {Math.abs(stone) < edge ? <At x={stone} y={0} z={-0.3} s={ease((edge - Math.abs(stone)) / 0.3)}><Art parts={[{fill: true, p: [...bez([-0.2, 0], [-0.16, 0.22], [0.02, 0.2], 6), ...bez([0.02, 0.2], [0.2, 0.18], [0.2, 0], 6), [-0.2, 0]]}]} /></At> : null}
      <group position={[-0.2, y, 0]} rotation={[0, 0, tilt]}>
        {[R, F].map((w, i) => <At key={i} x={w[0]} y={w[1]} z={i * 0.25} r={turn}><Art parts={WHEEL} /></At>)}
        <Art parts={leg(-1)} z={0.75} /><Art parts={FRAME} z={1} /><Art parts={crank} z={1.3} /><Art parts={leg(1)} z={1.35} /><Art parts={scarf} z={1.42} /><Art parts={SHIRT} z={1.46} />
        <At x={0.1} y={4.2} z={1.55} r={-nod}><Art parts={FACE} /></At>
        {flowers ? LOAD.map(([x, h, k, r], i) => { const up = bounce * (0.5 + 0.1 * (i % 4)); return <React.Fragment key={i}>{k < 2 ? <At x={x + lag * (h - 3)} y={h + up} z={1.6 + i * 0.42} s={0.62} r={(x < 1.6 ? 1 : -1) * 1.2 + lag}><Art parts={LEAF} /></At> : null}<Head k={k} x={x + lag * (h - 3)} y={h + up} z={1.64 + i * 0.42} s={k === 3 ? 0.85 : 0.74} r={r + lag} /></React.Fragment>; }) : PARCELS.map((p, i) => <At key={i} x={0} y={bounce * (0.5 + 0.2 * i)} z={1.6 + i * 0.3} r={lag * 0.1}><Art parts={p} /></At>)}
        <Art parts={CRATE} z={6.6} /><Art parts={[limb(el, hand, 0.1, 0.08), limb([neck[0] - 0.04, neck[1] - 0.1], el, 0.14, 0.11), {fill: true, p: arc(hand[0], hand[1], 0.1)}]} z={6.9} />
      </group>
      {flowers ? Array.from({length: 8}, (_, i) => { const t = (f * 0.014 + i / 8) % 1; return <At key={i} x={-0.95 - t * 1.6} y={3.1 + 0.55 * Math.sin(t * 7 + i) + t * 0.5} z={7.2} s={0.2 * Math.min(1, t * 8, (1 - t) * 6)} r={i + f * 0.06}><Art parts={PETAL} /></At>; }) : null}
      <Art parts={[[3.95, 0.9, 0], [2.75, 0.8, 0.4], [1.95, 0.55, 0.7]].map(([h, l, o]) => { const t = (f * 0.03 + o) % 1; return {p: [[-1.55 - t * 1.0, h], [-1.55 - t * 1.0 - l * Math.sin(t * Math.PI) * 0.5, h]] as P2[], w: 2, o: 0.65 * Math.sin(t * Math.PI)}; })} z={7} />
    </Paper>
  );
};

// ---------- Order: a hand comes in and taps the button; the answer jumps out of the phone
const PHONE: Part[] = [{fill: true, p: round(-1.3, 0, 2.6, 5.1, 0.34), w: 3.4}, {fill: true, p: round(-1.16, 0.14, 2.32, 4.82, 0.24), w: 1.8}, {p: [[-0.24, 4.78], [0.24, 4.78]], w: 3.4}, {p: round(-0.96, 2.1, 1.92, 2.36, 0.14), w: 2}, {p: [[-0.94, 1.78], [0.3, 1.78]], w: 3}, {p: [[-0.94, 1.52], [-0.1, 1.52]], w: 2, o: 0.6}];
const FINGER: Part[] = [{fill: true, p: [...arc(0, -0.14, 0.14, 0.14, Math.PI, 0, 8), [0.14, -0.76], ...arc(0.27, -0.76, 0.13, 0.13, Math.PI, 0.2, 6), ...arc(0.5, -0.84, 0.12, 0.13, 2.6, 0.2, 6), ...arc(0.7, -0.96, 0.11, 0.13, 2.4, -0.2, 6), [0.82, -1.5], ...bez([0.82, -1.5], [0.8, -1.8], [0.6, -2.0], 6), [-0.06, -2.0], ...bez([-0.06, -2.0], [-0.36, -1.7], [-0.5, -1.28], 6), ...arc(-0.42, -1.2, 0.1, 0.1, 3.6, 0.9, 6), [-0.14, -1.36], [-0.14, -0.14]], w: 3}, {p: [[0.14, -0.76], [0.14, -1.05]], w: 2}, {p: [[0.39, -0.85], [0.39, -1.1]], w: 2}, {p: [[0.61, -0.95], [0.61, -1.16]], w: 2}, {fill: true, p: round(-0.14, -2.5, 0.82, 0.5, 0.08), w: 3}];
const TICK: Part[] = [{fill: true, p: [[-0.3, 0.02], [-0.21, 0.11], [-0.08, -0.03], [0.21, 0.26], [0.3, 0.17], [-0.08, -0.21], [-0.3, 0.02]], w: 0.5}];
const TAP = 36;
export const SketchOrder: SceneFC = ({f, b}) => {
  const flowers = isFlowers(b), icons = iconsOf(b), inn = tween(f, 9, TAP - 13, 0, 1, 'slowOut'), push = tween(f, TAP - 5, TAP, 0, 1, 'slowIn') - tween(f, TAP + 2, TAP + 12, 0, 1, 'slowOut'), away = tween(f, TAP + 12, TAP + 34, 0, 1, 'slowInOut'), done = f >= TAP;
  const back = tween(f, TAP - 13, TAP - 5, 0, 1, 'slowInOut') - tween(f, TAP - 5, TAP, 0, 1, 'slowIn'), hx = 3.1 - 2.62 * inn + 2.7 * away + 0.34 * back, hy = 0.5 + 0.44 * inn - 0.3 * away + 0.12 * back, press = 1 - 0.1 * push + wobble(f, TAP + 2, 0.1, 0.13, 0.55), shake = wobble(f, TAP, 0.035, 0.13, 0.7), sw = 0.035 * Math.sin(f * 0.09), pop = done ? 1 + wobble(f, TAP, 0.16, 0.1, 0.45) : 1;
  return (
    <Paper k={0.9}>
      <group rotation={[0, 0, shake]}>
        <Art parts={PHONE} />
        {flowers ? <At x={0} y={2.18} z={0.3} s={0.4 * pop}>{SEATS.map(([x, y, k, s, r], i) => <Head key={i} k={k} x={x + sw * y} y={y} z={i * 0.42} s={s} r={r + sw} />)}<Art parts={WRAP} z={7.4} /><Art parts={STALKS} z={7.3} /><At x={0} y={0.92} z={7.6}><Art parts={BOW} /></At></At>
          : icons.length ? <group position={[0, 2.3, 0.4]} scale={[0.42 * pop, 0.42 * pop, 1]}><IconObj name={icons[0]} f={f} first move="draw" /></group> : null}
        <At x={0} y={0.86} z={8.6} s={press}><Art parts={[{fill: !done, ink: done, p: round(-0.96, -0.27, 1.92, 0.54, 0.26), w: 3}]} />{done ? <At x={0} y={0} z={0.06} s={Math.max(0.03, tween(f, TAP + 1, TAP + 11, 0, 1, 'overshoot'))}><Art parts={TICK} z={0.012} /></At> : <Word t="Order" size={0.32} wide={1.4} at={[0, 0, 0.05]} />}</At>
      </group>
      {done ? Array.from({length: 9}, (_, i) => { const t = (f - TAP - i * 1.2) / 38; if (t <= 0 || t >= 1) return null; const a = Math.PI * (0.12 + (0.76 * i) / 8), v = 3.3 + 0.7 * ((i * 3) % 4) / 3, x = Math.cos(a) * v * t * 0.85, y = 1 + Math.sin(a) * v * t * 1.75 - 3.4 * t * t; return <At key={i} x={x} y={y} z={9.4 + i * 0.3} s={0.44 * Math.min(1, t * 6, (1 - t) * 4)} r={(i - 4) * 0.5 * t}><Art parts={i % 3 === 1 || !flowers ? HEART : HEADS[i % 3 === 0 ? 0 : 1]} /></At>; }) : null}
      {f >= 9 && away < 1 ? <At x={hx} y={hy} z={12.6} r={1.12 + 0.1 * push} s={0.84 - 0.04 * push}><Art parts={FINGER} /></At> : null}
    </Paper>
  );
};
