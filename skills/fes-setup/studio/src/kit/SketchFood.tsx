// Forever Evolving Skill: a burger place in glowing lines, flat like a drawing. The bar (a cook flips patties while a dog waits below),
// Burger (it builds itself, layer by layer) and Board (chalk strikes out the old price and writes the new one).
// Owned by the skill and replaced by /update-skill.
import React, {useMemo} from 'react';
import {Ln, tween, wobble} from './WireKit';
import {Art, At, Paper, TAU, Word, arc, bez, box, limb, round, spin, type P2, type Part} from './Pen';
import type {SceneFC} from './Scenes';

// ---------- the burger, from the plate up. Every layer lies on y = 0 of its own; `seat` is where it sits in the finished burger
const lumpy = (w: number, h: number, bump: number, seed: number): P2[] => round(-w, 0, 2 * w, h, h * 0.48).map(([x, y], i): P2 => [x + bump * Math.sin(i * 2.4 + seed), y + bump * Math.cos(i * 1.9 + seed * 2)]);
const specks = (n: number, w: number, h: number, seed: number): Part[] => Array.from({length: n}, (_, i) => { const x = -w + 0.18 + ((i * 0.618 + seed * 0.31) % 1) * (2 * w - 0.36), y = h * (0.28 + 0.48 * ((i * 0.37 + seed * 0.17) % 1)); return {p: [[x - 0.05, y], [x + 0.05, y + 0.03]] as P2[], w: 1.6, o: 0.8}; });
const BUN_LOW: Part[] = [{fill: true, p: [[-1.5, 0.5], [1.5, 0.5], ...bez([1.5, 0.5], [1.6, 0.02], [1.15, 0], 8), [-1.15, 0], ...bez([-1.15, 0], [-1.6, 0.02], [-1.5, 0.5], 8)], w: 3}, {p: bez([-1.32, 0.16], [0, 0.04], [1.32, 0.16], 14), w: 1.5, o: 0.6}];
const LETTUCE: Part[] = [{fill: true, p: [[-1.62, 0.26], [1.62, 0.26], ...Array.from({length: 12}, (_, i) => { const x = 1.72 - i * 0.287; return bez([x, 0.05], [x - 0.143, i % 2 ? -0.24 : 0.14], [x - 0.287, 0.05], 6); }).flat(), [-1.62, 0.26]]}, {p: bez([-1.4, 0.16], [0, 0.1], [1.4, 0.16], 12), w: 1.4, o: 0.6}];
const PATTY = (seed: number): Part[] => [{fill: true, p: lumpy(1.6, 0.44, 0.022, seed), w: 3}, ...specks(15, 1.55, 0.44, seed)];
const cheese = (melt: number, m = 1): Part[] => { const drip = (x: number, w: number, l: number): P2[] => [[x + w, 0], ...bez([x + w, 0], [x + w * 0.5, -l * 0.5 * melt], [x + 0.06, -l * melt], 5), ...bez([x + 0.06, -l * melt], [x, -l * melt - 0.07], [x - 0.06, -l * melt], 4), ...bez([x - 0.06, -l * melt], [x - w * 0.5, -l * 0.5 * melt], [x - w, 0], 5)]; const d: [number, number, number][] = [[1.15, 0.36, 0.3], [0.32, 0.4, 0.42], [-0.5, 0.36, 0.26], [-1.2, 0.3, 0.38]]; return [{fill: true, p: [[-1.58, 0.1], [1.58, 0.1], [1.58, 0], ...d.map(([x, w, l]) => drip(x * m, w, l)).sort((a, b) => b[0][0] - a[0][0]).flat(), [-1.58, 0], [-1.58, 0.1]]}]; };
const TOMATO: Part[] = [-1.05, 0, 1.05].flatMap((x): Part[] => [{fill: true, p: round(x - 0.56, 0, 1.12, 0.2, 0.09)}, {p: [[x - 0.4, 0.1], [x + 0.4, 0.1]], w: 1.4, o: 0.6}]);
const BUN_TOP: Part[] = [{fill: true, p: [[-1.5, 0], ...bez([-1.5, 0], [-1.78, 0.18], [-1.6, 0.42], 6), ...bez([-1.6, 0.42], [-1.2, 1.24], [0, 1.24], 14), ...bez([0, 1.24], [1.2, 1.24], [1.6, 0.42], 14), ...bez([1.6, 0.42], [1.78, 0.18], [1.5, 0], 6), [-1.5, 0]], w: 3.2}, {p: bez([-1.42, 0.2], [0, 0.06], [1.42, 0.2], 14), w: 1.5, o: 0.6}, ...([[-0.95, 0.72, 0.6], [-0.5, 0.96, 0.3], [0, 0.8, -0.2], [0.05, 1.08, 0.1], [0.52, 0.98, -0.4], [0.98, 0.7, -0.7], [-0.45, 0.58, 0.5], [0.48, 0.58, -0.3], [-1.2, 0.42, 0.9], [1.24, 0.4, -0.8]] as [number, number, number][]).map(([x, y, r]) => ({fill: true, p: spin(arc(0, 0, 0.085, 0.045, 0, TAU, 12), r, x, y), w: 1.8}))];
const STACK: {k: 'bun' | 'leaf' | 'patty' | 'cheese' | 'patty2' | 'cheese2' | 'tomato' | 'top'; seat: number}[] = [{k: 'bun', seat: 0}, {k: 'leaf', seat: 0.5}, {k: 'patty', seat: 0.7}, {k: 'cheese', seat: 1.13}, {k: 'patty2', seat: 1.2}, {k: 'cheese2', seat: 1.63}, {k: 'tomato', seat: 1.72}, {k: 'top', seat: 1.9}];
const PIECE = {bun: BUN_LOW, leaf: LETTUCE, patty: PATTY(1), patty2: PATTY(4), tomato: TOMATO, top: BUN_TOP, cheese: cheese(1), cheese2: cheese(1, -1)};
/** the finished burger, 3.4 wide and 3.15 high, standing on y = 0 */
export const BurgerStill: React.FC<{lift?: number}> = ({lift = 0}) => <>{STACK.map((l, i) => <At key={l.k} x={0} y={l.seat + (l.k === 'top' ? lift : 0)} z={i * 0.32}><Art parts={PIECE[l.k]} /></At>)}</>;

const FRIES: [number, number, number][] = [[-0.42, 1.55, 0.16], [-0.25, 1.95, 0.08], [-0.06, 1.7, 0.02], [0.12, 2.05, -0.03], [0.3, 1.75, -0.1], [0.46, 1.5, -0.18], [-0.34, 1.3, 0.12], [0.02, 1.4, 0], [0.38, 1.28, -0.12]];
const FRY_BOX: Part[] = [{fill: true, p: [[-0.42, 0], [0.42, 0], [0.62, 1.05], ...bez([0.62, 1.05], [0, 0.72], [-0.62, 1.05], 12), [-0.42, 0]], w: 3}, {p: [[-0.49, 0.36], [0.49, 0.36]], w: 1.6}, {p: [[-0.27, 0], [-0.36, 0.86]], w: 1.4, o: 0.7}, {p: [[0.27, 0], [0.36, 0.86]], w: 1.4, o: 0.7}, {p: [[0, 0], [0, 0.88]], w: 1.4, o: 0.7}];
const CUP: Part[] = [{fill: true, p: [[-0.4, 0], [0.4, 0], [0.54, 1.75], [-0.54, 1.75], [-0.4, 0]], w: 3}, {p: [[-0.45, 0.6], [0.45, 0.6]], w: 1.6}, {p: [[-0.49, 1.15], [0.49, 1.15]], w: 1.6}], CUP_LID: Part[] = [{fill: true, p: round(-0.62, 0, 1.24, 0.18, 0.08)}, {fill: true, p: [[-0.4, 0.18], [0.4, 0.18], [0.34, 0.36], [-0.34, 0.36], [-0.4, 0.18]]}], STRAW: Part[] = [{fill: true, p: [[-0.05, 0], [0.05, 0], [0.05, 0.75], [0.42, 0.98], [0.37, 1.06], [-0.05, 0.8], [-0.05, 0]]}];
const steam = (x: number, y: number, f: number, h = 0.9, s = 1): Part => ({p: Array.from({length: 12}, (_, i) => { const u = i / 11; return [x + 0.1 * s * Math.sin(u * 5 - f * 0.13 + x * 3) * (0.3 + u), y + u * h] as P2; }), w: 2, o: 0.35 + 0.25 * Math.sin(f * 0.1 + x * 5)});

// ---------- Burger: squash and stretch. Every layer falls, the ones below give way; the cheese only starts to run once the top is on
export const SketchBurger: SceneFC = ({f, first}) => {
  const go = first ? -80 : 7, land = (i: number) => go + 9 + i * 5, last = land(7), up = (i: number) => (f >= land(i) ? 0 : 5.6 * (1 - tween(f, land(i) - 9, land(i), 0, 1, 'slowIn')));
  const give = STACK.reduce((n, _, i) => n + wobble(f, land(i), i === 7 ? 0.15 : 0.055, i === 7 ? 0.1 : 0.22, i === 7 ? 0.5 : 0.75), 0), breathe = 0.012 * Math.sin(f * 0.14), sy = 1 - give + breathe, sx = 1 + 0.45 * give - breathe * 0.5;
  const melt = tween(f, last - 4, last + 34, 0.25, 1.15, 'slowOut'), melted = [cheese(melt), cheese(melt * 0.9, -1)], hit = Math.max(0, wobble(f, last, 0.5, 0.09, 0.32)), jog = wobble(f, last, 0.08, 0.1, 0.6);
  const flag = tween(f, last + 6, last + 13, 0, 1, 'slowIn'), wave = 0.1 * Math.sin(f * 0.3);
  return (
    <Paper k={0.92}>
      <Art parts={[steam(-0.9, 3.75, f), steam(0.95, 3.7, f + 20), steam(1.5, 3.3, f + 44, 0.7)].map((q) => ({...q, o: (q.o ?? 1) * tween(f, last, last + 16, 0, 1)}))} z={-1} />
      <At x={-2.02} y={0.3} z={-0.6} r={0.06 + jog * 0.4}>{FRIES.map(([x, h, r], i) => { const j = hit * (0.7 + 0.5 * ((i * 3) % 4) / 3); return <At key={i} x={x} y={j} z={i * 0.03} r={r + jog * (i % 2 ? 1 : -1)}><Art parts={[{fill: true, p: box(-0.075, 0.4, 0.15, h - 0.2), w: 2.2}]} /></At>; })}<Art parts={FRY_BOX} z={0.3} /></At>
      <At x={2.05} y={0.3} z={-0.6} r={-0.04 - jog * 0.5}><At x={0.02} y={1.9 + hit * 0.3} r={jog}><Art parts={STRAW} /></At><Art parts={CUP} z={0.05} /><At x={0} y={1.72 + hit * 0.16} z={0.12} r={jog * 0.8}><Art parts={CUP_LID} /></At></At>
      <Art parts={[{fill: true, p: round(-2.6, 0.06, 5.2, 0.24, 0.1), w: 3}, {p: [[-2.3, -0.08], [2.3, -0.08]], w: 1.6, o: 0.4}]} z={-0.1} />
      <group position={[0, 0.3, 0]} scale={[sx, sy, 1]}>
        {STACK.map((l, i) => (f < land(i) - 9 ? null : <At key={l.k} x={0.03 * Math.sin(i * 2.7) } y={l.seat + up(i) / sy} z={0.2 + i * 0.34} s={1} r={up(i) * 0.03 * (i % 2 ? 1 : -1)}><Art parts={l.k === 'cheese' ? melted[0] : l.k === 'cheese2' ? melted[1] : PIECE[l.k]} /></At>))}
      </group>
      {flag > 0 ? <group position={[0.1, 3.42 * sy + 0.12 + 2.4 * (1 - flag), 0]}><Art parts={[{p: [[0, 0], [0, 1.18]], w: 3.4}, {fill: true, p: [[0, 1.18], ...bez([0, 1.18], [0.4, 1.24 + wave], [0.86, 1.0 - wave], 8), ...bez([0.8, 0.98 - wave], [0.4, 0.86 + wave], [0, 0.72], 8), [0, 1.18]]}]} z={-0.3} /></group> : null}
      {f > last && f < last + 22 ? <Art parts={[-1, 1].flatMap((m) => [0, 1, 2].map((i): Part => { const t = (f - last) / 22, r0 = 1.8 + t * 0.55, a = 0.25 + i * 0.32; return {p: [[m * r0 * Math.cos(a), 2.05 + r0 * Math.sin(a) * 0.8], [m * (r0 + 0.3 * (1 - t)) * Math.cos(a), 2.05 + (r0 + 0.3 * (1 - t)) * Math.sin(a) * 0.8]], w: 3, o: 1 - t}; }))} z={4} /> : null}
    </Paper>
  );
};

// ---------- the bar: a hatch with a cook in it. The patty goes up, turns over, and comes down; the dog's nose follows it all the way
const BAR: Part[] = [{fill: true, p: box(-2.4, 0, 4.8, 3.95), w: 3}, ...[0.33, 0.66, 0.99].map((y) => ({p: [[-2.4, y], [2.4, y]] as P2[], w: 1.4, o: 0.6})), ...[0, 1, 2, 3].flatMap((r) => Array.from({length: 7}, (_, i) => -2.4 + 0.34 + i * 0.68 + (r % 2 ? 0.34 : 0)).filter((x) => x < 2.35).map((x) => ({p: [[x, r * 0.33], [x, r * 0.33 + (r === 3 ? 0.33 : 0.33)]] as P2[], w: 1.4, o: 0.6}))), {fill: true, p: box(-2.0, 1.5, 4.0, 1.75), w: 3}];
const SHELF: Part[] = [{p: [[-1.85, 2.4], [-0.62, 2.4]], w: 2.4}, ...[-1.68, -1.34, -1.0].flatMap((x, i): Part[] => [{fill: true, p: [[x - 0.09, 2.4], [x + 0.09, 2.4], [x + 0.09, 2.62], [x + 0.03, 2.72], [x + 0.03, 2.8], [x - 0.03, 2.8], [x - 0.03, 2.72], [x - 0.09, 2.62], [x - 0.09, 2.4]], w: 1.8}, {p: [[x - 0.09, 2.5 + 0.03 * i], [x + 0.09, 2.5 + 0.03 * i]], w: 1.4}])];
const LEDGE: Part[] = [{fill: true, p: box(-2.2, 1.32, 4.4, 0.2), w: 3}], GRILL: Part[] = [{fill: true, p: box(0.72, 1.52, 1.2, 0.13), w: 2.4}, ...[0.95, 1.2, 1.45, 1.7].map((x) => ({p: [[x, 1.52], [x, 1.65]] as P2[], w: 1.4}))];
const COOK: Part[] = [{fill: true, p: [[-0.44, 0], ...bez([-0.44, 0], [-0.5, 0.62], [-0.2, 0.74], 8), [0.2, 0.74], ...bez([0.2, 0.74], [0.5, 0.62], [0.44, 0], 8), [-0.44, 0]]}, {p: [[-0.2, 0.74], [-0.16, 0.42], [0.16, 0.42], [0.2, 0.74]], w: 1.8}];
const COOK_HEAD: Part[] = [{fill: true, p: arc(0, 0, 0.25, 0.27)}, {fill: true, p: [[-0.27, 0.12], [0.27, 0.12], [0.25, 0.27], ...arc(0.18, 0.4, 0.17, 0.16, -0.7, 1.7, 8), ...arc(-0.02, 0.48, 0.17, 0.15, 0.7, 2.4, 8), ...arc(-0.18, 0.4, 0.17, 0.16, 1.4, 3.9, 8), [-0.25, 0.27], [-0.27, 0.12]]}, {p: arc(0.05, -0.08, 0.1, 0.08, -2.7, -0.5, 8), w: 2}];
const DOG: Part[] = [{fill: true, p: [...bez([-0.5, 0], [-0.62, 0.5], [-0.2, 0.86], 10), ...bez([-0.2, 0.86], [0.0, 1.0], [0.16, 0.86], 6), ...bez([0.16, 0.86], [0.3, 0.5], [0.26, 0.08], 8), [0.4, 0.08], [0.4, 0], [-0.5, 0]]}, {p: bez([-0.28, 0], [-0.02, 0.12], [-0.12, 0.42], 8), w: 2}, {p: [[0.1, 0], [0.08, 0.36]], w: 2}, {p: bez([-0.17, 0.82], [0.02, 0.7], [0.2, 0.78], 6), w: 3.4}];
const DOG_HEAD: Part[] = [{fill: true, p: [...bez([-0.24, -0.1], [-0.3, 0.26], [0.02, 0.28], 8), ...bez([0.02, 0.28], [0.18, 0.26], [0.22, 0.12], 6), ...bez([0.22, 0.12], [0.5, 0.1], [0.5, -0.03], 6), ...bez([0.5, -0.03], [0.44, -0.18], [0.16, -0.17], 6), ...bez([0.16, -0.17], [-0.1, -0.24], [-0.24, -0.1], 6)]}, {ink: true, p: arc(0.47, 0.05, 0.05, 0.04, 0, TAU, 10), w: 1.6}, {ink: true, p: arc(0.12, 0.11, 0.028, 0.034, 0, TAU, 8), w: 1.4}, {p: bez([0.44, -0.06], [0.32, -0.12], [0.2, -0.05], 6), w: 2}, {fill: true, p: [...bez([-0.1, 0.24], [-0.36, 0.2], [-0.34, -0.14], 8), ...bez([-0.34, -0.14], [-0.14, -0.16], [-0.04, 0.16], 8), [-0.1, 0.24]]}];
const TONGUE: Part[] = [{fill: true, p: [[0.24, -0.06], ...bez([0.24, -0.06], [0.24, -0.3], [0.31, -0.3], 5), ...bez([0.31, -0.3], [0.38, -0.28], [0.36, -0.08], 5), [0.24, -0.06]], w: 2}];
const SW = 0.44;
const awning = (f: number): Part[] => Array.from({length: 11}, (_, i) => { const t = -2.42 + i * SW, a = -2.2 + i * 0.4; return {fill: true, p: [[a, 3.72], [a + 0.4, 3.72], [t + SW, 3.16], ...arc(t + SW / 2, 3.16, SW / 2, 0.15 + 0.04 * Math.sin(f * 0.16 - i * 0.7), 0, -Math.PI, 10), [a, 3.72]] as P2[]}; });
const STRIPES: Part[] = Array.from({length: 6}, (_, j) => j * 2).flatMap((i) => [0.25, 0.5, 0.75].map((k) => ({p: [[-2.2 + (i + k) * 0.4, 3.69], [-2.42 + (i + k) * SW, 3.21]] as P2[], w: 1.4, o: 0.75})));
const A_BOARD: Part[] = [{p: [[-0.3, 0], [-0.36, -0.02]]}, {fill: true, p: [[-0.42, 0], [0.42, 0], [0.34, 1.12], [-0.34, 1.12], [-0.42, 0]], w: 3}, {p: [[-0.32, 0.12], [0.32, 0.12], [0.26, 1.02], [-0.26, 1.02], [-0.32, 0.12]], w: 1.6}];
const STOOL: Part[] = [{p: [[-0.2, 0], [-0.08, 0.72]], w: 2.6}, {p: [[0.2, 0], [0.08, 0.72]], w: 2.6}, {p: [[-0.14, 0.32], [0.14, 0.32]], w: 2}, {fill: true, p: round(-0.27, 0.7, 0.54, 0.14, 0.06), w: 2.6}];
const FLIP = 46; //                                       one flip takes this many frames
export const SketchBurgerBar: SceneFC = ({f, b}) => {
  const t = (f + 12) % FLIP, fly = Math.max(0, Math.min(1, (t - 9) / 25)), airborne = fly > 0 && fly < 1, py = 1.79 + 1.05 * 4 * fly * (1 - fly), px = 1.32, dip = tween(t, 0, 7, 0, 1) - tween(t, 7, 11, 0, 1.7, 'slowOut') + tween(t, 12, 24, 0, 0.7), splat = wobble(t, 34, 0.35, 0.22, 0.6);
  const wrist: P2 = [0.72, 1.93 - 0.12 * dip], tip: P2 = [1.06, 1.7 - 0.1 * dip], elbow: P2 = [0.5, 1.66 - 0.06 * dip], look = Math.atan2(py - 2.42, 1.35), nose = 0.18 + 0.34 * ((py - 1.79) / 1.05), wag = 0.45 * Math.sin(f * 0.62), hop = airborne && fly > 0.35 && fly < 0.65 ? 0.05 * Math.sin(((fly - 0.35) / 0.3) * Math.PI) : 0;
  const big = String(b.board ?? '').trim().split(/\s+/)[0], still = useMemo(() => <BurgerStill />, []);
  return (
    <Paper k={0.92}>
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}]} z={-0.5} /><Art parts={BAR} /><Art parts={SHELF} z={0.9} />
      <Art parts={[steam(1.05, 1.95, f, 0.95, 0.8), steam(1.62, 1.95, f + 25, 1.05, 0.8), steam(1.84, 1.8, f + 50, 0.8, 0.7)]} z={1.1} />
      <At x={-0.02} y={1.46} z={1.2}><Art parts={COOK} /></At>
      <At x={0.03} y={2.44 + 0.02 * Math.sin(f * 0.2)} z={1.3} r={0.16 * look}><Art parts={COOK_HEAD} /><Art parts={[-0.07, 0.11].map((x) => ({ink: true, p: arc(x + 0.02, 0.0 + 0.035 * look, 0.026, 0.034, 0, TAU, 10), w: 1.4}))} z={0.06} /></At>
      <Art parts={[limb([-0.36, 2.06], [-0.52, 1.6], 0.1, 0.08), limb([0.33, 2.06], elbow, 0.11, 0.09), limb(elbow, wrist, 0.09, 0.07), {p: [wrist, tip], w: 4}, {p: [tip, [tip[0] + 0.34, tip[1] + 0.02]], w: 5}]} z={1.5} />
      <Art parts={GRILL} z={1.6} />
      {[0, 1].map((k) => <At key={k} x={k ? px : 1.72} y={k ? py - 0.06 : 1.65} z={1.8} r={k ? fly * TAU * 1.5 : 0} s={1}><group scale={[1 + (k ? splat * 0.5 : 0), 1 - (k ? splat : 0), 1]}><Art parts={[{fill: true, p: round(-0.24, k ? -0.07 : 0, 0.48, 0.14, 0.06), w: 2.6}]} /></group></At>)}
      <Art parts={LEDGE} z={2.1} /><At x={-1.42} y={1.52} z={2.2} s={0.25}>{still}</At><At x={-0.86} y={1.52} z={2.2} s={0.3}><Art parts={CUP} /><At x={0} y={1.72} z={0.05}><Art parts={CUP_LID} /></At></At>
      <Art parts={awning(f)} z={2.9} /><Art parts={STRIPES} z={3.1} />
      {b.sign ? <><Art parts={[{fill: true, p: box(-1.72, 3.78, 3.44, 0.66), w: 3.2}, {p: box(-1.64, 3.86, 3.28, 0.5), w: 1.6, o: 0.5 + 0.4 * (Math.sin(f * 0.35) > -0.6 ? 1 : 0)}]} z={3.4} /><Word t={b.sign} size={0.54} wide={3.0} at={[0, 4.11, 3.45]} /></> : null}
      <group position={[0, b.sign ? 4.46 : 3.97, 0.35 / 0.08 * 0.9]} scale={[0.27 * (1 + 0.02 * Math.sin(f * 0.19)), 0.27 * (1 - 0.03 * Math.sin(f * 0.19)), 1]}>{still}</group>
      {[0.42, 1.12].map((x) => <At key={x} x={x} y={0} z={4.6}><Art parts={STOOL} /></At>)}
      <At x={2.12} y={0} z={5}><Art parts={A_BOARD} />{big ? <Word t={big} size={0.3} wide={0.46} at={[0, 0.58, 0.06]} /> : <At x={0} y={0.38} z={0.05} s={0.13}>{still}</At>}</At>
      <At x={-1.6} y={hop} z={5.6} s={1.06}>
        <At x={-0.46} y={0.12} r={1.0 + wag}><Art parts={[{fill: true, p: [...bez([-0.04, 0], [-0.1, 0.36], [0.05, 0.6], 8), ...bez([0.05, 0.6], [0.12, 0.3], [0.08, 0], 8), [-0.04, 0]]}]} /></At>
        <Art parts={DOG} z={0.05} /><At x={0.05} y={1.05} z={0.25} r={nose}><Art parts={TONGUE} /><Art parts={DOG_HEAD} z={0.04} /></At>
      </At>
    </Paper>
  );
};

// ---------- Board: written in chalk. Every sign is a few strokes, so any price can be written by hand
const cur = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 14): P2[] => arc(cx, cy, rx, ry, (a * Math.PI) / 180, (b * Math.PI) / 180, n);
const GLYPH: Record<string, [number, P2[][]]> = {
  '0': [0.62, [cur(0.31, 0.5, 0.25, 0.5, 90, 450, 26)]], '1': [0.4, [[[0.06, 0.78], [0.26, 1], [0.26, 0]]]], '2': [0.62, [[...cur(0.31, 0.72, 0.25, 0.28, 165, -35), [0.06, 0], [0.58, 0]]]], '3': [0.6, [[...cur(0.27, 0.75, 0.24, 0.25, 150, -90), ...cur(0.27, 0.26, 0.28, 0.26, 90, -150)]]],
  '4': [0.64, [[[0.4, 1], [0.05, 0.32], [0.6, 0.32]], [[0.44, 0.62], [0.44, 0]]]], '5': [0.6, [[[0.52, 1], [0.14, 1], [0.1, 0.56], ...cur(0.27, 0.32, 0.28, 0.32, 120, -145)]]], '6': [0.62, [[...bez([0.5, 0.98], [0.1, 0.8], [0.06, 0.32], 8), ...cur(0.31, 0.3, 0.25, 0.3, 180, 540, 20)]]], '7': [0.58, [[[0.05, 1], [0.54, 1], [0.2, 0]]]],
  '8': [0.62, [[...cur(0.31, 0.75, 0.21, 0.24, 270, -90, 18), ...cur(0.31, 0.26, 0.26, 0.26, 90, 450, 20)]]], '9': [0.62, [[...cur(0.31, 0.7, 0.25, 0.3, 0, 360, 20), ...bez([0.56, 0.7], [0.54, 0.2], [0.2, 0.02], 8)]]],
  $: [0.62, [[...cur(0.31, 0.72, 0.23, 0.22, 25, 270), ...cur(0.31, 0.27, 0.23, 0.23, 90, -155)], [[0.31, 1.12], [0.31, -0.12]]]], '€': [0.66, [cur(0.4, 0.5, 0.28, 0.5, 50, 310, 18), [[0.02, 0.6], [0.46, 0.6]], [[0.02, 0.42], [0.42, 0.42]]]], '£': [0.62, [[...cur(0.36, 0.76, 0.2, 0.24, 20, 180), [0.18, 0.1], [0.06, 0], [0.58, 0]], [[0.04, 0.48], [0.42, 0.48]]]],
  '%': [0.8, [cur(0.18, 0.78, 0.15, 0.2, 0, 360, 14), [[0.68, 1], [0.12, 0]], cur(0.62, 0.22, 0.15, 0.2, 0, 360, 14)]], '.': [0.22, [cur(0.1, 0.03, 0.03, 0.03, 0, 360, 6)]], ',': [0.22, [[[0.12, 0.06], [0.06, -0.14]]]], '-': [0.46, [[[0.06, 0.45], [0.4, 0.45]]]], '+': [0.56, [[[0.06, 0.45], [0.5, 0.45]], [[0.28, 0.68], [0.28, 0.22]]]]};
/** can this be written by hand? A letter without strokes is printed instead */
export const inChalk = (t: string) => t.length > 0 && Array.from(t).every((c) => c === ' ' || c in GLYPH);
const strokesOf = (t: string, h: number) => { let x = 0; const out: P2[][] = []; for (const c of t) { if (c === ' ') { x += 0.3; continue; } const [w, s] = GLYPH[c]; s.forEach((q) => out.push(q.map(([a, b]): P2 => [(a + x) * h, b * h]))); x += w + 0.1; } const wide = (x - 0.1) * h; return {out: out.map((s) => s.map(([a, b]): P2 => [a - wide / 2, b])), wide}; };
const lengthOf = (s: P2[]) => s.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
/** the first k (0 to 1) of some strokes, and where the chalk is now */
export const written = (strokes: P2[][], k: number): {lines: P2[][]; tip: P2} => {
  let left = strokes.reduce((n, s) => n + lengthOf(s), 0) * Math.max(0, Math.min(1, k)), tip = strokes[0][0]; const lines: P2[][] = [];
  for (const s of strokes) { if (left <= 0) break; const L = lengthOf(s); if (L <= left + 1e-6) { lines.push(s); tip = s[s.length - 1]; left -= L; continue; } const cut: P2[] = [s[0]]; for (let i = 1; i < s.length; i++) { const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (d < left) { cut.push(s[i]); left -= d; } else { const u = left / (d || 1); cut.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * u, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * u]); break; } } lines.push(cut); tip = cut[cut.length - 1]; left = 0; }
  return {lines, tip};
};
export const chalkSize = (t: string, h: number, wide: number) => { const w = strokesOf(t, 1).wide; return Math.min(h, wide / w); };
export const chalkOf = (t: string, h: number) => strokesOf(t, h).out;
const Chalk: React.FC<{lines: P2[][]; w: number; z: number; o?: number}> = ({lines, w, z, o = 1}) => <>{lines.map((s, i) => (s.length > 1 ? <Ln key={i} pts={s.map(([a, b]) => [a, b, z])} w={w} o={o} /> : null))}</>;
/** a hand that holds a piece of chalk; the end of the chalk is at 0,0 and the arm goes off to the right */
const HAND: Part[] = [{fill: true, p: [[0.0, 0.04], [0.05, -0.03], [0.4, -0.36], [0.33, -0.42], [0.0, 0.04]], w: 2.4}, {fill: true, p: [...bez([0.16, -0.3], [0.2, -0.1], [0.42, -0.16], 6), ...bez([0.42, -0.16], [0.86, -0.2], [0.98, -0.56], 8), [1.5, -1.3], [1.1, -1.62], [0.66, -1.02], ...bez([0.66, -1.02], [0.28, -0.9], [0.28, -0.66], 6), ...bez([0.28, -0.66], [0.08, -0.5], [0.16, -0.3], 6)], w: 3}, {p: bez([0.28, -0.66], [0.42, -0.52], [0.56, -0.56], 6), w: 2}, {p: bez([0.24, -0.46], [0.4, -0.36], [0.54, -0.4], 6), w: 2}, {fill: true, p: [[0.98, -0.86], [1.28, -1.2], [5.3, -5.3], [4.8, -5.65], [0.88, -1.42], [0.74, -1.16], [0.98, -0.86]], w: 3}];
const FRAME: Part[] = [{p: [[-1.35, 0.55], [-1.62, 0]], w: 4}, {p: [[1.35, 0.55], [1.62, 0]], w: 4}, {fill: true, p: round(-1.95, 0.5, 3.9, 4.55, 0.12), w: 3.6}, {fill: true, p: round(-1.76, 0.7, 3.52, 4.15, 0.06), w: 1.8}];
export const SketchBoard: SceneFC = ({f, b, first}) => {
  const was = String(b.was ?? '').trim(), now = String(b.show ?? '').trim(), t0 = first ? -4 : 12, hand = inChalk(now), old = inChalk(was);
  const hs = hand ? chalkSize(now, 1.32, 2.9) : 1.2, os = old ? chalkSize(was, 0.86, 1.7) : 0.8;
  const A = useMemo(() => (old ? chalkOf(was, os).map((s) => s.map(([x, y]): P2 => [x, y + 2.86])) : []), [was, os, old]), B = useMemo(() => (hand ? chalkOf(now, hs).map((s) => s.map(([x, y]): P2 => [x, y + 1.18])) : []), [now, hs, hand]);
  const half = (old ? strokesOf(was, os).wide : 1.4) / 2 + 0.22, mid = 2.86 + os * 0.48, cut = tween(f, t0 + 9, t0 + 15, 0, 1, 'slowInOut'), line: P2[] = [[-half, mid - 0.12], [half, mid + 0.14]], start = t0 + 21, end = start + 26, k = tween(f, start, end, 0, 1, (x) => x), nowOn = written(B.length ? B : [[[0, 1.6], [0.01, 1.6]]], k);
  const under: P2[] = bez([-1.0, 0.98], [0, 0.88], [1.05, 1.02], 12), u = tween(f, end + 3, end + 9, 0, 1), away = tween(f, end + 11, end + 30, 0, 1, 'slowInOut'), pull = tween(f, t0 + 3, t0 + 9, 0, 1) - tween(f, t0 + 9, t0 + 10, 0, 1);
  const cutLine: P2[] = [line[0], [line[0][0] + (line[1][0] - line[0][0]) * cut, line[0][1] + (line[1][1] - line[0][1]) * cut]], underLine = written([under], u);
  const go = (a: P2, c: P2, s: number): P2 => [a[0] + (c[0] - a[0]) * s, a[1] + (c[1] - a[1]) * s];
  let tip: P2 = go([3.3, 1.2], [line[0][0] - 0.16 * pull, line[0][1] - 0.04 * pull], tween(f, t0 - 6, t0 + 4, 0, 1, 'slowOut'));
  if (f >= t0 + 9) tip = cutLine[1]; if (f >= t0 + 15) tip = go(line[1], nowOn.tip, tween(f, t0 + 15, start, 0, 1)); if (f >= start) tip = nowOn.tip; if (f >= end) tip = go(nowOn.tip, under[0], tween(f, end, end + 3, 0, 1)); if (f >= end + 3) tip = underLine.tip; if (f >= end + 9) tip = go(under[under.length - 1], [3.5, -0.4], away);
  const pop = 1 + wobble(f, end, 0.05, 0.12, 0.5), knock = wobble(f, t0 + 13, 0.02, 0.16, 0.9), dust = Array.from({length: 10}, (_, i) => { const s = start + i * 2.4, q = (f - s) / 20; if (q <= 0 || q >= 1) return null; const p = written(B.length ? B : [under], Math.min(1, (s - start) / 26)).tip; return {ink: true, p: arc(p[0] + 0.12 * Math.sin(i * 3) * q, p[1] - 0.7 * q * q - 0.05, 0.018, 0.018, 0, TAU, 6), w: 1, o: 1 - q} as Part; }).filter((q): q is Part => q !== null);
  return (
    <Paper k={0.92}>
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}]} z={-0.5} />
      <group position={[0, 0, 0]} rotation={[0, 0, knock]}>
        <Art parts={FRAME} />
        <At x={0} y={3.93} z={0.4} s={0.22 * pop}><BurgerStill lift={0.35 * Math.max(0, Math.sin(f * 0.16))} /></At>
        {[-1, 1].map((m) => <Art key={m} parts={[{p: bez([m * 0.62, 4.2], [m * 0.95, 4.34], [m * 1.3, 4.18], 8), w: 2.4, o: 0.8}, {p: bez([m * 0.7, 4.04], [m * 0.95, 4.14], [m * 1.2, 4.04], 8), w: 2, o: 0.6}]} z={0.5} />)}
        {old ? <Chalk lines={A} w={5} z={0.5} o={1 - 0.45 * cut} /> : was ? <Word t={was} size={0.8} wide={2} at={[0, mid, 0.5]} /> : null}
        {cut > 0.02 && was ? <Chalk lines={[cutLine]} w={8} z={0.56} /> : null}
        {k > 0 ? (hand ? <group position={[0, 1.18, 0]} scale={[pop, pop, 1]}><group position={[0, -1.18, 0]}><Chalk lines={nowOn.lines} w={13} z={0.6} /></group></group> : <Word t={now} size={1.2 * Math.max(0.05, k)} wide={3} at={[0, 1.7, 0.6]} />) : null}
        {u > 0 ? <Chalk lines={underLine.lines} w={6} z={0.6} /> : null}
        <Art parts={dust} z={0.7} />
      </group>
      {away < 1 ? <At x={tip[0]} y={tip[1]} z={3} r={0.62}><Art parts={HAND} /></At> : null}
    </Paper>
  );
};
