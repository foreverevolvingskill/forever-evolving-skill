// Forever Evolving Skill: a furniture shop in glowing lines, flat like a drawing. The showroom (somebody drops into the best chair of the day),
// Sofa (a living room puts itself together, and the cat claims it) and the movers (who carry the sofa, cat included).
// Owned by the skill and replaced by /update-skill.
import React from 'react';
import {tween, wobble} from './WireKit';
import {Art, At, Paper, TAU, Word, arc, bez, box, ease, flip, round, spin, type P2, type Part} from './Pen';
import {person, steps} from './SketchRide';
import type {SceneFC} from './Scenes';

// ---------- the sofa from the front: 4.2 wide, 1.75 high, standing on y = 0. Its cushions are a drawing of their own, because they give way
const LEGS: Part[] = [[-1.72, -0.06], [-0.6, 0], [0.6, 0], [1.72, 0.06]].map(([x, d]) => ({fill: true, p: [[x - 0.09, 0.3], [x + 0.09, 0.3], [x + 0.05 + d, 0], [x - 0.05 + d, 0], [x - 0.09, 0.3]], w: 2.4}));
const BACK: Part[] = [{fill: true, p: round(-1.85, 0.4, 3.7, 1.35, 0.3), w: 3.2}, ...[-0.92, 0.92].map((x): Part => ({fill: true, p: round(x - 0.86, 0.62, 1.72, 1.02, 0.22), w: 2})), ...[-0.92, 0.92].flatMap((x) => [-0.42, 0, 0.42].map((d): Part => ({fill: true, p: arc(x + d, 1.3, 0.035, 0.035, 0, TAU, 8), w: 1.4}))), ...[-0.92, 0.92].flatMap((x) => [-0.42, 0, 0.42].map((d): Part => ({p: bez([x + d, 1.26], [x + d + 0.03, 1.12], [x + d - 0.02, 1.0], 5), w: 1.3, o: 0.6})))];
const BASE: Part[] = [{fill: true, p: round(-1.9, 0.27, 3.8, 0.36, 0.08), w: 3}], SEAT: Part[] = [-0.88, 0.88].map((x): Part => ({fill: true, p: round(x - 0.87, 0, 1.74, 0.32, 0.14), w: 2.8}));
const ARMS: Part[] = [-1, 1].flatMap((m): Part[] => [{fill: true, p: [[m * 1.72, 0.27], [m * 2.1, 0.27], ...bez([m * 2.1, 0.27], [m * 2.16, 0.8], [m * 2.08, 1.02], 6), ...bez([m * 2.08, 1.02], [m * 1.92, 1.26], [m * 1.74, 1.02], 8), [m * 1.72, 0.27]], w: 3.2}, {p: bez([m * 2.0, 0.36], [m * 2.04, 0.8], [m * 1.98, 0.98], 6), w: 1.5, o: 0.6}]);
const PILLOW: Part[] = [{fill: true, p: [...bez([-0.36, -0.32], [0, -0.26], [0.36, -0.32], 6), ...bez([0.36, -0.32], [0.29, 0], [0.36, 0.34], 6), ...bez([0.36, 0.34], [0, 0.27], [-0.36, 0.34], 6), ...bez([-0.36, 0.34], [-0.29, 0], [-0.36, -0.32], 6)], w: 2.6}, {p: [[-0.2, -0.2], [0.2, 0.2]], w: 1.4, o: 0.7}, {p: [[0.02, -0.2], [0.2, -0.02]], w: 1.4, o: 0.7}, {p: [[-0.2, 0.02], [-0.02, 0.2]], w: 1.4, o: 0.7}];
/** give: how far the seat is pressed in. pillows: 0 to 1 each */
export const SofaDrawing: React.FC<{give?: number; pillows?: [number, number]; lie?: number}> = ({give = 0, pillows = [1, 1], lie = 0}) => (
  <><Art parts={LEGS} /><Art parts={BACK} z={0.1} /><Art parts={BASE} z={0.3} /><At x={0} y={0.6} z={0.4}><group scale={[1 + give * 0.12, 1 - give, 1]}><Art parts={SEAT} /></group></At>
    {pillows.map((k, i) => (k <= 0.03 ? null : <At key={i} x={i ? 1.34 : -1.34} y={1.2 - give * 0.12} z={0.5 + i * 0.06} s={k} r={(i ? -0.2 : 0.24) + lie}><Art parts={PILLOW} /></At>))}<Art parts={ARMS} z={0.66} /></>
);
// ---------- the cat: asleep in a ring, and in the air
const EAR = (x: number, y: number, r: number): Part => ({fill: true, p: spin([[-0.075, 0], [0, 0.17], [0.075, 0], [-0.075, 0]], r, x, y), w: 2.2});
export const CatAsleep: React.FC<{f: number; perk?: number}> = ({f, perk = 0}) => {
  const b = 0.02 * Math.sin(f * 0.11);
  return <Art parts={[{fill: true, p: [...bez([-0.62, 0], [-0.74, 0.5 + b], [-0.1, 0.52 + b], 10), ...bez([-0.1, 0.52 + b], [0.58, 0.5 + b], [0.6, 0], 10), [-0.62, 0]], w: 2.8}, {p: bez([-0.34, 0.06], [-0.4, 0.3], [-0.16, 0.38], 6), w: 1.8}, EAR(0.26, 0.34 + perk * 0.05, 0.25), EAR(0.5, 0.33 + perk * 0.05, -0.2), {fill: true, p: arc(0.38, 0.2, 0.23, 0.18, 0, TAU, 22), w: 2.6}, {p: arc(0.3, 0.21, 0.045, 0.035, Math.PI, TAU, 6), w: 1.8}, {p: arc(0.48, 0.21, 0.045, 0.035, Math.PI, TAU, 6), w: 1.8}, {ink: true, p: [[0.365, 0.16], [0.415, 0.16], [0.39, 0.13], [0.365, 0.16]], w: 1}, {fill: true, p: [...bez([-0.6, 0.04], [-0.2, 0.2], [0.3, 0.06], 10), ...arc(0.3, 0.02, 0.05, 0.05, 1.4, -1.5, 6), ...bez([0.3, -0.04], [-0.2, 0.06], [-0.62, -0.02], 10), [-0.6, 0.04]], w: 2.4}]} />;
};
const CAT_LEAP: Part[] = [{fill: true, p: [...bez([-0.5, 0.06], [-0.9, 0.2], [-1.06, 0.56], 8), ...bez([-0.98, 0.58], [-0.8, 0.28], [-0.46, 0.2], 8), [-0.5, 0.06]], w: 2.4}, {fill: true, p: [...bez([-0.46, -0.06], [-0.7, -0.2], [-0.86, -0.36], 6), [-0.76, -0.4], ...bez([-0.76, -0.4], [-0.5, -0.26], [-0.2, -0.14], 6), [-0.46, -0.06]], w: 2.4}, {fill: true, p: [...bez([0.3, -0.04], [0.6, -0.08], [0.84, -0.22], 6), [0.78, -0.3], ...bez([0.78, -0.3], [0.5, -0.24], [0.16, -0.16], 6), [0.3, -0.04]], w: 2.4}, {fill: true, p: [...bez([-0.54, 0.02], [-0.4, 0.28], [0.1, 0.2], 8), ...bez([0.1, 0.2], [0.44, 0.16], [0.44, 0.0], 6), ...bez([0.44, 0.0], [0.2, -0.2], [-0.24, -0.18], 8), ...bez([-0.24, -0.18], [-0.52, -0.18], [-0.54, 0.02], 5)], w: 2.8}, EAR(0.44, 0.28, 0.3), EAR(0.6, 0.27, -0.2), {fill: true, p: arc(0.52, 0.15, 0.2, 0.17, 0, TAU, 20), w: 2.6}, {ink: true, p: arc(0.58, 0.18, 0.024, 0.034, 0, TAU, 8), w: 1.2}];
const LAMP_STAND: Part[] = [{fill: true, p: round(-0.3, 0, 0.6, 0.09, 0.04), w: 2.6}, {p: [[0, 0.09], [0, 2.45]], w: 3.4}], SHADE: Part[] = [{fill: true, p: [[-0.46, 0], [0.46, 0], [0.28, 0.58], [-0.28, 0.58], [-0.46, 0]], w: 3}, {p: [[-0.42, 0.1], [0.42, 0.1]], w: 1.4, o: 0.7}];
const POT: Part[] = [{fill: true, p: [[-0.26, 0.52], [0.26, 0.52], [0.18, 0], [-0.18, 0], [-0.26, 0.52]], w: 2.8}, {fill: true, p: box(-0.3, 0.46, 0.6, 0.12), w: 2.4}];
const BLADE: Part[] = [{fill: true, p: [...bez([0, 0], [-0.2, 0.6], [0, 1.15], 8), ...bez([0, 1.15], [0.2, 0.6], [0, 0], 8)], w: 2.4}, {p: [[0, 0.08], [0, 0.95]], w: 1.4, o: 0.7}];
const Plant: React.FC<{f: number; shake?: number}> = ({f, shake = 0}) => <>{[[-0.62, 0.8], [0.6, 0.82], [-0.3, 1], [0.32, 1.02], [0, 1.15]].map(([r, s], i) => <At key={i} x={r * -0.12} y={0.5} z={i * 0.05} s={s} r={-r + 0.04 * Math.sin(f * 0.1 + i) + shake * (i % 2 ? 1 : -1)}><Art parts={BLADE} /></At>)}<Art parts={POT} z={0.3} /></>;

// ---------- Sofa: a living room that puts itself together. Overlapping action: the sofa lands, and everything else feels it a little later
export const SketchSofa: SceneFC = ({f, b, first}) => {
  const t0 = first ? -70 : 6, land = t0 + 10, high = f >= land ? 0 : 4.6 * (1 - tween(f, t0, land, 0, 1, 'slowIn')), hit = wobble(f, land, 0.16, 0.1, 0.5), after = wobble(f, land + 2, 0.12, 0.08, 0.36), rug = tween(f, t0 - 4, land, 0.05, 1, 'slowOut'), pil = [land + 6, land + 10].map((s) => tween(f, s, s + 9, 0, 1, 'overshoot')) as [number, number];
  const go = first ? 14 : land + 24, fly = tween(f, go, go + 14, 0, 1, (x) => x), down = go + 14, there = f >= down + 4, press = 0.34 * tween(f, down, down + 3, 0, 1) * (1 - 0.62 * tween(f, down + 3, down + 14, 0, 1)) + wobble(f, down + 6, 0.05, 0.1, 0.5), seat = 0.6 + 0.32 * (1 - press - Math.max(0, hit));
  const cx = -3.1 + 3.35 * fly, cy = 0.35 + (seat - 0.3) * fly + 1.7 * 4 * fly * (1 - fly) * 0.62, tag = String(b.board ?? '').trim(), swing = 0.05 * Math.sin(f * 0.13) + wobble(f, land + 3, 0.26, 0.06, 0.2) + wobble(f, down + 2, 0.12, 0.06, 0.25), inT = tween(f, t0, t0 + 10, 0, 1, 'slowOut'), on = f > land + 14;
  return (
    <Paper k={0.92}>
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}, {p: [[-2.7, 0.16], [2.7, 0.16]], w: 1.4, o: 0.5}, {p: [[-2.7, 0.24], [2.7, 0.24]], w: 1.4, o: 0.5}]} z={-1.4} />
      <group position={[0, 0, -1]} scale={[rug, 1, 1]}><Art parts={[{fill: true, p: [[-2.2, -0.26], [2.2, -0.26], [1.95, 0.08], [-1.95, 0.08], [-2.2, -0.26]], w: 2.8}, {p: [[-2.02, -0.19], [2.02, -0.19]], w: 1.6, o: 0.7}, {p: [[-1.86, 0.01], [1.86, 0.01]], w: 1.6, o: 0.7}, ...Array.from({length: 9}, (_, i): Part => ({p: [[-1.6 + i * 0.4 - 0.12, -0.09], [-1.6 + i * 0.4, -0.02], [-1.6 + i * 0.4 + 0.12, -0.09], [-1.6 + i * 0.4, -0.16], [-1.6 + i * 0.4 - 0.12, -0.09]], w: 1.6, o: 0.8}))]} /></group>
      <At x={-2.28} y={0.1} z={-0.9} s={Math.max(0.03, inT)}><Plant f={f} shake={after} /></At>
      <At x={2.28} y={0.1} z={-0.8} s={Math.max(0.03, inT)} r={-0.3 * after}><Art parts={LAMP_STAND} /><At x={0} y={2.4} z={0.1} r={after * 0.8}>{on ? <Art parts={[-0.44, -0.22, 0, 0.22, 0.44].map((x): Part => ({p: [[x * 0.9, -0.12], [x * 1.45, -0.5]], w: 2, o: 0.55 + 0.1 * Math.sin(f * 0.2 + x * 9)}))} /> : null}<Art parts={SHADE} z={0.1} /></At></At>
      {tag ? <At x={-0.1} y={5.5} z={-0.4} r={swing}><group position={[0, 2.4 * (1 - inT), 0]}><Art parts={[{p: [[0, 0], [0, -0.98]], w: 2.4}, {fill: true, p: [[0, -0.86], [0.42, -1.16], [1.5, -1.16], [1.5, -2.42], [-1.5, -2.42], [-1.5, -1.16], [-0.42, -1.16], [0, -0.86]], w: 3.6}, {fill: true, p: arc(0, -1.06, 0.075, 0.075, 0, TAU, 12), w: 2}, {p: round(-1.37, -2.3, 2.74, 1.02, 0.08), w: 1.5, o: 0.6}]} /><Word t={tag} size={0.86} wide={2.45} at={[0, -1.79, 0.1]} /></group></At> : null}
      <group position={[-0.02, high, 0]} scale={[1 + 0.4 * hit, 1 - hit, 1]}><SofaDrawing give={Math.max(0, press)} pillows={pil} lie={after} /></group>
      {f > land && f < land + 18 ? <Art parts={[-1, 1].flatMap((m) => [0, 1, 2].map((i): Part => { const t = (f - land) / 18; return {p: arc(m * (2.15 + 0.4 * t + i * 0.08), 0.12 + i * 0.16 * t, 0.05 + 0.11 * t, 0.05 + 0.1 * t, 0, TAU, 10), w: 2, o: 0.9 * (1 - t)}; }))} z={1.2} /> : null}
      {f >= go && !there ? <At x={cx} y={cy + (f >= down ? 0.12 : 0.2)} z={1.4} s={1.25} r={0.6 * (0.5 - fly)}><group scale={[1 + 0.1 * tween(f, down, down + 4, 0, 1), 1 - 0.45 * tween(f, down, down + 4, 0, 1), 1]}><Art parts={CAT_LEAP} /></group></At> : null}
      {there ? <At x={0.25} y={seat - 0.03} z={1.4} s={1.28}><group scale={[1, tween(f, down + 4, down + 12, 0.6, 1, 'overshoot'), 1]}><CatAsleep f={f} /></group></At> : null}
      {f > down + 14 ? [0, 1].map((i) => { const t = (((f - down - 14) * 0.022) + i * 0.5) % 1; return t < 0.1 || t > 0.92 ? null : <Word key={i} t="z" size={0.14 + 0.18 * t} wide={1} at={[0.95 + 0.35 * t, seat + 0.62 + 0.9 * t, 2.2]} />; }) : null}
    </Paper>
  );
};

// ---------- the showroom: weight. A tired visitor turns round, lets go, and the big chair takes all of it
const FRONT: Part[] = [{fill: true, p: box(-2.55, 0, 5.1, 4.55), w: 3.2}, {p: [[-2.55, 3.42], [2.55, 3.42]], w: 1.6, o: 0.6}, {p: [[-2.55, 4.38], [2.55, 4.38]], w: 1.6, o: 0.6}, {fill: true, p: box(-2.3, 0.34, 3.5, 2.92), w: 3.2}, {fill: true, p: box(1.42, 0, 0.94, 3.26), w: 3}, {fill: true, p: box(1.54, 0.5, 0.7, 1.72), w: 2}, {p: box(1.54, 2.4, 0.7, 0.68), w: 1.8, o: 0.8}, {p: [[1.6, 0.98], [1.6, 1.42]], w: 3.6}, ...Array.from({length: 7}, (_, i): Part => ({p: [[-2.3 + i * 0.58, 0], [-2.3 + i * 0.58, 0.34]], w: 1.4, o: 0.5}))];
const CHAIR_BACK: Part[] = [{fill: true, p: [[-0.98, 0.42], ...bez([-0.98, 0.42], [-1.3, 1.4], [-1.02, 1.72], 10), ...bez([-1.02, 1.72], [-0.8, 1.86], [-0.62, 1.6], 6), ...bez([-0.62, 1.6], [-0.66, 1.1], [-0.42, 0.62], 8), [-0.98, 0.42]], w: 3}, {p: bez([-0.96, 0.9], [-0.86, 0.94], [-0.62, 0.92], 4), w: 1.6}, {p: bez([-1.06, 1.36], [-0.86, 1.42], [-0.66, 1.34], 4), w: 1.6}];
const CHAIR_SEAT: Part[] = [{fill: true, p: round(-0.95, 0.3, 1.5, 0.36, 0.14), w: 3}, {p: [[-0.6, 0.3], [-0.5, 0.06]], w: 3.4}, {p: [[0.2, 0.3], [0.1, 0.06]], w: 3.4}, {fill: true, p: round(-0.72, 0, 1.04, 0.09, 0.04), w: 2.4}], CHAIR_ARM: Part[] = [{fill: true, p: round(-0.62, 0.82, 1.06, 0.2, 0.09), w: 2.8}, {fill: true, p: [[-0.26, 0.82], [0.02, 0.82], [0.02, 0.62], [-0.26, 0.62], [-0.26, 0.82]], w: 2}];
export const SketchShowroom: SceneFC = ({f, b, first}) => {
  const t0 = first ? 4 : 14, back = tween(f, t0, t0 + 7, 0, 1, 'slowInOut'), fall = tween(f, t0 + 7, t0 + 15, 0, 1, 'slowIn'), sat = t0 + 15, hit = wobble(f, sat, 0.2, 0.09, 0.36), kick = tween(f, sat - 3, sat + 9, 0, 1, 'overshoot'), lean = tween(f, sat, sat + 12, 0, 1, 'slowOut'), sigh = 0.02 * Math.sin(f * 0.12);
  const mix = (a: P2, c: P2, k: number): P2 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k], tap = lean > 0.95 ? 0.05 * Math.sin((f - sat) * 0.5) : 0;
  const hip = mix(mix([0.55, 0.98], [0.42, 0.98], back), [-0.42, 0.74 - 0.3 * Math.max(0, hit)], fall), neck = mix(mix([0.6, 1.62], [0.6, 1.58], back), [-0.72 - 0.1 * lean, 1.34 + sigh], fall);
  const feet: [P2, P2] = [mix([0.42, 0], [0.92, 0.56 + tap * 0.4], kick), mix([0.62, 0], [1.02, 0.62 + tap], kick)], up = back * (1 - fall) + 0.85 * fall * (1 - lean), hands: [P2, P2] = [mix(mix([0.4, 0.95], [1.05, 1.9], up), [-1.02, 1.62], lean), mix(mix([0.72, 0.95], [1.12, 1.6], up), [0.0, 1.03], lean)];
  const w = person({hip, neck, feet, hands, head: 0.28 * lean, smile: 0.1, bun: false}), rest = kick, name = b.sign ?? '', board = String(b.board ?? '').trim();
  return (
    <Paper k={0.92}>
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}]} z={-0.5} /><Art parts={FRONT} />
      {name ? <Word t={name} size={0.92} wide={4.5} at={[0, 3.9, 0.3]} /> : <At x={0} y={3.55} z={0.3} s={0.4}><SofaDrawing /></At>}
      {/* what stands in the window */}
      <Art parts={[{p: [[-2.3, 0.52], [1.2, 0.52]], w: 1.8, o: 0.7}, {fill: true, p: box(-1.98, 2.16, 0.62, 0.78), w: 2.2}, {p: bez([-1.9, 2.3], [-1.72, 2.72], [-1.44, 2.34], 8), w: 1.6}, {fill: true, p: box(-1.2, 2.36, 0.44, 0.52), w: 2.2}, {p: arc(-0.98, 2.62, 0.12, 0.12, 0, TAU, 14), w: 1.6}]} z={0.4} />
      <At x={0.8} y={3.26} z={0.5} r={0.05 * Math.sin(f * 0.1) + 0.6 * wobble(f, sat, 0.2, 0.07, 0.3)}><Art parts={[{p: [[0, 0], [0, -0.42]], w: 2}, {fill: true, p: [[-0.1, -0.42], [0.1, -0.42], ...bez([0.1, -0.42], [0.36, -0.5], [0.4, -0.76], 6), [-0.4, -0.76], ...bez([-0.4, -0.76], [-0.36, -0.5], [-0.1, -0.42], 6)], w: 2.6}, {ink: true, p: arc(0, -0.78, 0.1, 0.09, Math.PI, TAU, 10), w: 1.4}, ...[-0.36, 0, 0.36].map((x): Part => ({p: [[x, -0.94], [x * 1.4, -1.16]], w: 1.8, o: 0.6}))]} /></At>
      <At x={-1.98} y={0.52} z={0.6} s={0.72}><Plant f={f} shake={0.6 * wobble(f, sat + 1, 0.2, 0.08, 0.3)} /></At>
      <At x={-0.55} y={0.52} z={1.2} s={1.1}>
        <At x={-0.3} y={0.4} r={0.16 * lean + 0.3 * Math.max(0, hit)}><At x={0.3} y={-0.4}><Art parts={CHAIR_BACK} /></At></At>
        <Art parts={w.back} z={0.4} />
        <group scale={[1 + 0.2 * Math.max(0, hit), 1 - Math.max(0, hit) * 0.6, 1]} position={[0, 0, 0.7]}><Art parts={CHAIR_SEAT} /><Art parts={[{fill: true, p: spin(round(0, -0.16, 0.62, 0.17, 0.07), 0.12 * rest, 0.4 + 0.12 * rest, 0.5 * rest + 0.34 * (1 - rest)), w: 2.6}]} z={-0.1} /></group>
        <Art parts={w.front} z={0.9} /><Art parts={CHAIR_ARM} z={1.4} />{lean > 0.4 ? <Art parts={w.front.slice(-3)} z={1.5} /> : null}
      </At>
      {f > sat && f < sat + 16 ? <Art parts={[-1, 1].flatMap((m) => [0, 1].map((i): Part => { const t = (f - sat) / 16; return {p: arc(-0.75 + m * (0.95 + 0.3 * t + i * 0.1), 0.62 + 0.16 * i * t, 0.04 + 0.08 * t, 0.04 + 0.08 * t, 0, TAU, 10), w: 1.8, o: 1 - t}; }))} z={3} /> : null}
      <Art parts={[{p: [[-2.1, 3.0], [-1.7, 3.2]], w: 1.4, o: 0.45}, {p: [[0.75, 0.5], [1.1, 0.9]], w: 1.4, o: 0.45}, {p: [[0.9, 0.44], [1.14, 0.7]], w: 1.4, o: 0.45}]} z={3.1} />
      {/* the cat has already picked its place, on the step */}
      <At x={1.9} y={1.98} z={1} r={0.05 * Math.sin(f * 0.14)}><Art parts={[{p: [[-0.2, 0.2], [0, 0.4], [0.2, 0.2]], w: 1.8}, {fill: true, p: round(-0.33, -0.16, 0.66, 0.36, 0.05), w: 2.4}]} /><Word t={board.split(/\s+/)[0] || 'Open'} size={0.2} wide={0.52} at={[0, 0.02, 0.06]} /></At>
      <At x={1.72} y={0.02} z={3.2} s={0.9}><CatAsleep f={f} perk={Math.max(0, wobble(f, sat, 1, 0.05, 0.12))} /></At>
    </Paper>
  );
};

// ---------- the movers: a load has weight. The two step together, the sofa follows a moment later, and the cat sleeps on
const HOUSES: [number, number, number][] = [[1.3, 1.5, 0.7], [1.0, 2.1, 0.5], [1.5, 1.3, 0.85], [1.1, 1.8, 0.6]];
const HOUSE: Part[][] = HOUSES.map(([w, h, r], k) => [...(k % 2 ? [{fill: true, p: box(w * 0.68, h + r * 0.2, 0.2, r * 0.8), w: 1.8, o: 0.6}] : []), {fill: true, p: box(0, 0, w, h), w: 2, o: 0.6}, {fill: true, p: [[-0.12, h], [w / 2, h + r], [w + 0.12, h], [-0.12, h]], w: 2, o: 0.6}, {fill: true, p: box(w * 0.14, 0, w * 0.26, 0.72), w: 1.6, o: 0.55}, ...(h > 1.7 ? [0.95, h - 0.5] : [0.95]).flatMap((y) => [0.14, 0.56].map((x): Part => ({fill: true, p: box(w * x, y, w * 0.28, 0.32), w: 1.6, o: 0.55}))), {fill: true, p: box(w * 0.56, 0.3, w * 0.28, 0.38), w: 1.6, o: 0.55}]);
export const SketchMovers: SceneFC = ({f}) => {
  const t = f * 0.034, A = steps(t, 0.26), B = steps(-t + 0.25, 0.26), lift = 0.05 * Math.cos(t * 2 * TAU - 0.5), tilt = 0.028 * Math.sin(t * 2 * TAU), sy = 0.78 + lift, S = 0.72, slow = f * 0.028, STEP = 1.75, edge = 2.66, cat = 0.05 * Math.max(0, Math.sin(t * 2 * TAU - 1.6)), sweat = (f * 0.03) % 1;
  const hands = (m: number): P2 => [m * 1.52, sy + 0.24 + m * tilt * 1.5], man = (x: number, s: {feet: [P2, P2]; up: number}, m: number, cap: boolean) => person({hip: [0.02, 0.96 + s.up], neck: [-0.08, 1.58 + s.up], feet: s.feet, hands: [[Math.abs(hands(m)[0] - x) - 0.04, hands(m)[1] + 0.03], [Math.abs(hands(m)[0] - x), hands(m)[1]]], cap, head: 0.06 * Math.sin(t * TAU)}), L = man(-2.12, A, -1, true), R = man(2.12, B, 1, false);
  return (
    <Paper k={0.92}>
      <Art parts={[{ink: false, p: arc(1.6, 4.55, 0.4, 0.4, 0, TAU, 30), w: 2.4, o: 0.8}, ...Array.from({length: 10}, (_, i): Part => { const a = (i / 10) * TAU + f * 0.01; return {p: [[1.6 + 0.54 * Math.cos(a), 4.55 + 0.54 * Math.sin(a)], [1.6 + 0.7 * Math.cos(a), 4.55 + 0.7 * Math.sin(a)]], w: 2, o: 0.6}; }), {fill: true, p: [...arc(-1.6 + 0.1 * Math.sin(f * 0.02), 4.3, 0.2, 0.18, 1.6, 4.7, 8), ...arc(-0.92, 4.3, 0.2, 0.18, -1.57, 1.57, 8), ...arc(-1.25, 4.46, 0.3, 0.26, 0.4, 2.8, 10)], w: 2, o: 0.6}]} z={-3} />
      {Array.from({length: 5}, (_, i) => { const n = i + Math.floor(slow / STEP), x = -3.9 + i * STEP - (slow % STEP), k = n % 4, w = HOUSES[k][0], up = ease(Math.min(x + edge - 0.1, edge - x - w) / 0.5); return up <= 0.02 ? null : <group key={n} position={[x, 0.1, -2.2 + i * 0.05]} scale={[1, up, 1]}><Art parts={HOUSE[k]} /></group>; })}
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}, ...Array.from({length: 7}, (_, i) => -3 + i * 1.0 - ((f * 0.045) % 1) + 0.5).filter((x) => x > -edge && x + 0.3 < edge).map((x): Part => ({p: [[x, -0.02], [x - 0.14, -0.22]], w: 1.8, o: 0.6}))]} z={-0.4} />
      <At x={-2.12} y={0} z={0}><Art parts={L.back} /></At><At x={2.12} y={0} z={0.3}><Art parts={flip(R.back)} /></At>
      <At x={0} y={sy} z={0.7} r={tilt}><At x={0} y={0} s={S}><SofaDrawing give={0.16 + 0.05 * Math.sin(t * 2 * TAU)} lie={tilt * 2} /><At x={0.1} y={0.84 + cat} z={1.2} s={1.3} r={-tilt}><CatAsleep f={f} /></At></At></At>
      <At x={-2.12} y={0} z={3}><Art parts={L.front} /></At><At x={2.12} y={0} z={3.6}><Art parts={flip(R.front)} /></At>
      {[0, 1].map((i) => { const q = (f * 0.022 + i * 0.5) % 1; return q < 0.1 || q > 0.92 ? null : <Word key={i} t="z" size={0.13 + 0.17 * q} wide={1} at={[0.62 + 0.4 * q, 2.35 + 1.0 * q, 4]} />; })}
      {sweat < 0.9 ? <Art parts={[{fill: true, p: spin([[0, 0.09], ...arc(0, 0, 0.05, 0.05, 0.6, -3.7, 8), [0, 0.09]], 0.4, -2.36 - 0.24 * sweat, 2.2 + 0.3 * sweat - 0.7 * sweat * sweat), w: 1.8, o: 1 - sweat}]} z={4} /> : null}
    </Paper>
  );
};

