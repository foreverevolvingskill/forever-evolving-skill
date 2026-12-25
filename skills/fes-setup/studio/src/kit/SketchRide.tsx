// Forever Evolving Skill: a taxi story in glowing lines, flat like a drawing. Airport (the driver holds up the name while the plane comes in),
// Ride (through the town at night, suitcase on the roof) and Meter (the price runs up, and a padlock keeps it there).
// Owned by the skill and replaced by /update-skill.
import React from 'react';
import {tween, wobble} from './WireKit';
import {Letters, useLettersReady} from './Letters';
import {Art, At, Paper, TAU, Word, arc, bent, bez, box, ease, flip, joint, limb, round, spin, type P2, type Part} from './Pen';
import {formatCount, parseCount} from './scene-rules.mjs';
import type {SceneFC} from './Scenes';

// ---------- people, drawn from a few points. They look to the right; `flip` turns them round
type Person = {hip: P2; neck: P2; feet: [P2, P2]; hands: [P2, P2]; head?: number; cap?: boolean; bun?: boolean; smile?: number};
const shoe = (p: P2): Part => ({fill: true, p: [[p[0] - 0.1, p[1]], [p[0] + 0.22, p[1]], ...bez([p[0] + 0.22, p[1]], [p[0] + 0.2, p[1] + 0.12], [p[0] + 0.06, p[1] + 0.15], 5), [p[0] - 0.1, p[1] + 0.15], [p[0] - 0.1, p[1]]]});
/** two layers: what is behind the body (the far arm and leg) and the rest */
export const person = ({hip, neck, feet, hands, head = 0, cap, bun, smile = 0.08}: Person): {back: Part[]; front: Part[]} => {
  const leg = (t: P2): Part[] => { const a: P2 = [t[0], t[1] + 0.12], k = joint(hip, a, 0.5, 0.5, 1); return [bent(hip, k, a, [0.15, 0.11, 0.075]), shoe(t)]; };
  const sh: P2 = [neck[0], neck[1] - 0.1], arm = (h: P2): Part[] => { const e = joint(sh, h, 0.4, 0.4, -1); return [{fill: true, p: arc(h[0], h[1], 0.078)}, bent(sh, e, [h[0] + (e[0] - h[0]) * 0.16, h[1] + (e[1] - h[1]) * 0.16], [0.1, 0.085, 0.066])]; };
  const h: P2 = [neck[0] + 0.05 + head * -0.1, neck[1] + 0.3], at = (p: P2[]) => spin(p, head, h[0], h[1]);
  return {back: [...arm(hands[0]), ...leg(feet[0])], front: [...leg(feet[1]), limb(hip, sh, 0.2, 0.2), limb(neck, [h[0], h[1] - 0.1], 0.07, 0.07), ...(bun ? [{ink: true, p: at(arc(-0.24, 0.12, 0.1, 0.11)), w: 1.6}] : []), {fill: true, p: at(arc(0, 0, 0.21, 0.23))}, ...(cap ? [{fill: true, p: at([...arc(-0.01, 0.05, 0.23, 0.2, 0, Math.PI, 12), [-0.24, 0.02], [0.38, 0.02], [0.36, 0.09], [0.22, 0.09]])}] : [{ink: true, p: at([...bez([0.15, 0.16], [0.0, 0.17], [-0.05, 0.03], 7), ...bez([-0.05, 0.03], [-0.08, -0.1], [-0.17, -0.14], 5), ...arc(0, 0, 0.225, 0.245, 3.75, 0.85, 12)]), w: 1.4}]), {ink: true, p: at(arc(0.11, -0.01, 0.018, 0.026, 0, TAU, 8)), w: 1.3}, {p: at(arc(0.09, -0.08, smile, 0.06, -1.9, -0.4, 7)), w: 1.8}, ...arm(hands[1])]};
};
/** where the two feet are at moment t (one full round = two steps), and how high the hips ride */
export const steps = (t: number, long = 0.32): {feet: [P2, P2]; up: number} => { const foot = (u: number): P2 => { const k = ((u % 1) + 1) % 1; return k < 0.55 ? [long * (1 - (2 * k) / 0.55), 0] : [-long * Math.cos(((k - 0.55) / 0.45) * Math.PI), 0.2 * Math.sin(((k - 0.55) / 0.45) * Math.PI)]; }; return {feet: [foot(t + 0.5), foot(t)], up: 0.035 * Math.cos(t * 2 * TAU + 0.6)}; };
const CASE = (w: number, h: number): Part[] => [{fill: true, p: round(-w / 2, 0.08, w, h, 0.08), w: 2.8}, ...[-0.22, 0, 0.22].map((x) => ({p: [[x * w * 1.3, 0.16], [x * w * 1.3, h]] as P2[], w: 1.4, o: 0.7})), {fill: true, p: arc(-w * 0.32, 0.05, 0.055, 0.055, 0, TAU, 10), w: 2}, {fill: true, p: arc(w * 0.32, 0.05, 0.055, 0.055, 0, TAU, 10), w: 2}];

// ---------- the cab, seen from its side, driving to the right; 4.5 long, standing on y = 0
const WR = 0.44, AX = [-1.36, 1.36], arch = (x: number): P2[] => arc(x, WR, WR + 0.1, WR + 0.1, Math.PI - 0.1, 0.1, 14);
const CAB: Part[] = [{fill: true, p: [[-2.28, 0.5], ...bez([-2.28, 0.5], [-2.36, 1.0], [-2.16, 1.1], 6), ...bez([-2.16, 1.1], [-1.8, 1.16], [-1.52, 1.18], 5), ...bez([-1.52, 1.18], [-1.18, 1.86], [-0.72, 1.92], 9), ...bez([-0.72, 1.92], [0.0, 1.98], [0.5, 1.9], 9), ...bez([0.5, 1.9], [0.84, 1.8], [1.18, 1.22], 9), ...bez([1.18, 1.22], [1.9, 1.16], [2.16, 0.94], 9), ...bez([2.16, 0.94], [2.32, 0.76], [2.28, 0.44], 6), ...arch(AX[1]).slice().reverse().map((q) => [q[0], Math.max(0.44, q[1])] as P2), ...arch(AX[0]).slice().reverse().map((q) => [q[0], Math.max(0.44, q[1])] as P2), [-2.28, 0.5]], w: 3.4}];
const GLASS: Part[] = [{fill: true, p: [[-1.3, 1.22], ...bez([-1.3, 1.22], [-1.06, 1.7], [-0.68, 1.78], 8), [-0.2, 1.8], [-0.2, 1.22], [-1.3, 1.22]]}, {fill: true, p: [[-0.06, 1.22], [-0.06, 1.8], ...bez([-0.06, 1.8], [0.3, 1.82], [0.46, 1.76], 6), ...bez([0.46, 1.76], [0.7, 1.66], [0.94, 1.22], 8), [-0.06, 1.22]]}];
const DOORS: Part[] = [{fill: true, p: [[-1.42, 0.52], [-1.42, 1.17], [1.08, 1.17], [1.02, 0.52], [-1.42, 0.52]], w: 0.1, o: 0}, {p: [[-1.3, 1.22], [0.94, 1.22]], w: 2.6}, {p: [[-0.13, 1.8], [-0.13, 0.5]], w: 2}, {p: bez([-1.3, 1.22], [-1.16, 0.9], [-0.86, 0.72], 6), w: 1.6}, {p: bez([0.94, 1.22], [1.02, 0.9], [0.94, 0.52], 6), w: 1.8}, {p: [[-0.42, 1.06], [-0.24, 1.06]], w: 3}, {p: [[0.62, 1.06], [0.8, 1.06]], w: 3}, {p: [[-0.8, 0.5], [0.8, 0.5]], w: 2}, {fill: true, p: arc(2.14, 0.8, 0.1, 0.13), w: 2.2}, {fill: true, p: box(-2.3, 0.78, 0.13, 0.24), w: 2}, {fill: true, p: round(0.92, 1.24, 0.17, 0.16, 0.05), w: 2}];
const CHECKS: Part[] = Array.from({length: 18}, (_, i) => ({ink: true, p: box(-0.92 + i * 0.1, i % 2 ? 0.86 : 0.76, 0.1, 0.1), w: 0.5}));
const RIM: Part[] = [{fill: true, p: arc(0, 0, WR, WR, 0, TAU, 34), w: 3.6}, {fill: true, p: arc(0, 0, 0.25, 0.25, 0, TAU, 24), w: 2}, ...Array.from({length: 5}, (_, k) => { const a = (k / 5) * TAU; return {p: [[0.07 * Math.cos(a), 0.07 * Math.sin(a)], [0.25 * Math.cos(a), 0.25 * Math.sin(a)]] as P2[], w: 2}; }), {fill: true, p: arc(0, 0, 0.07, 0.07, 0, TAU, 10), w: 1.6}];
const head = (x: number, y: number, cap: boolean, nod = 0): Part[] => { const at = (p: P2[]) => spin(p, nod, x, y); return [{fill: true, p: [[x - 0.3, 1.0], ...bez([x - 0.3, 1.0], [x - 0.26, 1.28], [x, 1.3], 6), ...bez([x, 1.3], [x + 0.24, 1.26], [x + 0.28, 1.0], 6)], w: 2.2}, {fill: true, p: at(arc(0, 0, 0.16, 0.18, 0, TAU, 20)), w: 2.4}, cap ? {fill: true, p: at([...arc(-0.01, 0.04, 0.175, 0.14, 0, Math.PI, 10), [-0.185, 0.02], [0.29, 0.02], [0.28, 0.07], [0.17, 0.07]]), w: 2.2} : {ink: true, p: at([...bez([0.11, 0.13], [0.0, 0.13], [-0.04, 0.02], 6), ...bez([-0.04, 0.02], [-0.06, -0.08], [-0.13, -0.11], 4), ...arc(0, 0, 0.175, 0.195, 3.85, 0.85, 12)]), w: 1.2}, {ink: true, p: at(arc(0.085, -0.02, 0.014, 0.02, 0, TAU, 8)), w: 1.2}]; };
/** x: how far it has driven (turns the wheels). lit: the lamp on the roof and the beam. rider: somebody in the back */
export const Cab: React.FC<{x: number; f: number; lit?: boolean; rider?: boolean; nod?: number; body?: number; lean?: number; name?: string; top?: React.ReactNode}> = ({x, f, lit, rider, nod = 0, body = 0, lean = 0, name, top}) => (
  <>
    {lit ? <Art parts={[{p: [[2.3, 0.86], [3.3, 1.02]], w: 1.8, o: 0.5}, {p: [[2.32, 0.76], [3.45, 0.62]], w: 1.8, o: 0.5}, {p: [[2.32, 0.68], [3.3, 0.28]], w: 1.8, o: 0.5}]} /> : null}
    <group position={[0, body, 0]} rotation={[0, 0, lean]}>
      {top}
      <At x={-0.12} y={1.93}><Art parts={[{fill: true, ink: lit && Math.sin(f * 0.28) > -0.75, p: [[-0.36, 0], [0.36, 0], [0.28, 0.27], [-0.28, 0.27], [-0.36, 0]], w: 2.6}]} z={0.5} /></At>
      <Art parts={CAB} z={0.6} /><Art parts={GLASS} z={0.7} />{rider ? <Art parts={head(-0.72, 1.46, false, nod)} z={0.8} /> : null}<Art parts={head(0.3, 1.46, true, nod * 0.4)} z={0.9} />
      <Art parts={[{p: spin(arc(0, 0, 0.05, 0.17, 0, TAU, 14), -0.35, 0.67, 1.24), w: 2}]} z={1.0} />
      <Art parts={DOORS} z={1.06} /><Art parts={CHECKS} z={1.24} />{name ? <Word t={name} size={0.2} wide={1.1} at={[0.42, 0.62, 1.5]} /> : null}
    </group>
    {AX.map((a) => <Art key={a} parts={[{fill: true, p: arc(a, WR + 0.02, WR + 0.1, WR + 0.08), w: 0.1, o: 0}]} z={0.55} />)}
    {AX.map((a, i) => <At key={i} x={a} y={WR} z={1.5 + i * 0.12} r={-x / WR}><Art parts={RIM} /></At>)}
  </>
);
/** the finished cab for small pictures */
export const CabStill: React.FC = () => <Cab x={0} f={0} />;

// ---------- Airport: secondary action. The plane comes down behind the hall, the traveller rolls in, and the driver's sign goes up
const HALL: Part[] = [{fill: true, p: [[-2.5, 0.35], [-2.5, 2.0], ...bez([-2.5, 2.0], [-0.6, 3.5], [2.6, 2.42], 26), [2.6, 0.35], [-2.5, 0.35]], w: 3}, {p: bez([-2.42, 1.86], [-0.56, 3.32], [2.54, 2.28], 26), w: 1.6}, ...Array.from({length: 11}, (_, i) => { const u = (i + 0.6) / 11.6, x = -2.5 + 5.1 * u, a = 1 - u, y = a * a * 1.86 + 2 * u * a * 3.32 + u * u * 2.28; return {p: [[x, 0.35], [x, y - 0.02]] as P2[], w: 1.4, o: 0.6}; }), {p: [[-2.5, 1.35], [2.6, 1.35]], w: 1.6, o: 0.7}];
const TOWER: Part[] = [{fill: true, p: [[-2.32, 1.9], [-2.2, 3.7], [-1.86, 3.7], [-1.74, 1.9]], w: 2.4}, {fill: true, p: [[-2.42, 3.7], [-1.64, 3.7], [-1.52, 4.12], [-2.54, 4.12], [-2.42, 3.7]], w: 2.6}, {p: [[-2.2, 3.72], [-2.26, 4.1]], w: 1.4}, {p: [[-1.86, 3.72], [-1.8, 4.1]], w: 1.4}, {p: [[-2.03, 3.72], [-2.03, 4.1]], w: 1.4}, {fill: true, p: [[-2.42, 4.12], [-1.64, 4.12], [-1.8, 4.28], [-2.26, 4.28], [-2.42, 4.12]], w: 2.2}, {p: [[-2.03, 4.28], [-2.03, 4.6]], w: 2}];
const PLANE: Part[] = [{fill: true, p: [...bez([-1.2, 0.1], [-1.1, -0.18], [-0.4, -0.2], 8), [0.7, -0.2], ...bez([0.7, -0.2], [1.16, -0.18], [1.26, -0.02], 8), ...bez([1.26, -0.02], [1.1, 0.2], [0.7, 0.2], 8), [-0.8, 0.2], [-1.12, 0.66], [-1.34, 0.66], [-1.2, 0.1]], w: 2.8}, {fill: true, p: [[0.16, -0.06], [-0.44, -0.62], [-0.66, -0.62], [-0.32, -0.06], [0.16, -0.06]], w: 2.6}, {fill: true, p: [[-0.86, 0.1], [-1.24, -0.04], [-1.38, -0.02], [-1.12, 0.14], [-0.86, 0.1]], w: 2}, ...Array.from({length: 7}, (_, i) => ({fill: true, p: arc(-0.52 + i * 0.19, 0.06, 0.035, 0.045, 0, TAU, 8), w: 1.4})), {p: [[0.94, 0.08], [1.12, 0.06]], w: 2}];
export const SketchAirport: SceneFC = ({f, b, first}) => {
  const t0 = first ? 0 : 10, fly = (f + (first ? 14 : 0)) / 96, px = -2.9 + 5.9 * fly, py = 4.95 - 1.25 * fly * fly, land = tween(f, 30, 90, -0.06, 0.06);
  const walk = tween(f, t0 - 4, t0 + 46, 0, 1, (x) => 1 - (1 - x) ** 1.6), x = -2.75 + 1.3 * walk, st = steps(walk * 2.4, 0.29), arrived = walk >= 0.999, wave = tween(f, t0 + 46, t0 + 53, 0, 1, 'slowOut') * (1 - tween(f, t0 + 74, t0 + 82, 0, 1)), wv = 0.13 * Math.sin((f - t0) * 0.6) * wave;
  const lift = tween(f, t0 + 4, t0 + 15, first ? 0.55 : 0, 1, 'overshoot'), sway = 0.05 * Math.sin(f * 0.16) + wobble(f, t0 + 14, 0.08, 0.08, 0.5), hop = 0.09 * Math.max(0, Math.sin((f - t0 - 44) * 0.42)) * (f > t0 + 44 && f < t0 + 74 ? 1 : 0);
  const w = person({hip: [0, 0.98 + st.up], neck: [arrived ? 0.02 : 0.09, 1.62 + st.up], feet: arrived ? [[-0.1, 0], [0.12, 0]] : st.feet, hands: [[-0.36, 0.86], [0.26 + 0.18 * wave + wv, 1.0 + 1.0 * wave]], bun: true, head: 0.08 * wave});
  const signY = 1.92 + 0.55 * lift + hop, d = person({hip: [0, 0.98 + hop * 0.8], neck: [0, 1.62 + hop], feet: [[-0.14, hop * 0.6], [0.12, hop * 0.6]], hands: [[-0.34, signY - 0.12], [0.34, signY - 0.12]], cap: true, head: 0.05 + 0.04 * Math.sin(f * 0.2)});
  const rattle = arrived ? 0 : 0.03 * Math.abs(Math.sin(f * 1.1)), name = b.sign ?? '', blink = Math.sin(f * 0.22) > 0;
  return (
    <Paper k={0.92}>
      <Art parts={[{p: bez([-0.6, 4.62], [0.3, 4.62], [0.9, 4.62], 4), w: 1.6, o: 0.4}, {p: [[1.4, 4.9], [2.3, 4.9]], w: 1.6, o: 0.35}, {p: [[-1.3, 4.98], [-0.8, 4.98]], w: 1.6, o: 0.35}]} z={-2} />
      <Art parts={TOWER} z={-1.6} /><Art parts={[{ink: blink, fill: !blink, p: arc(-2.03, 4.66, 0.055, 0.055, 0, TAU, 10), w: 2}]} z={-1.4} />
      {px > -3.6 && px < 3.4 ? <><At x={px} y={py} z={-1.2} s={0.62 * Math.max(0.03, Math.min(1, ease((px + 3.1) / 0.7), ease((3.1 - px) / 0.7)))} r={land}><Art parts={[{p: [[-1.6, 0.3], [-2.5, 0.42]], w: 2, o: 0.5}, {p: [[-1.6, 0.0], [-2.8, 0.1]], w: 2, o: 0.5}]} /><Art parts={PLANE} z={0.05} /></At></> : null}
      <Art parts={HALL} z={-0.6} />
      <Art parts={[{fill: true, p: round(1.1, 1.72, 1.15, 0.5, 0.08), w: 2.6}]} z={-0.2} /><At x={1.68} y={1.98} z={-0.1} s={0.26} r={-0.3}><Art parts={PLANE} /></At>
      <Art parts={[{fill: true, p: [[-2.7, 0], [2.7, 0], [2.7, 0.35], [-2.7, 0.35], [-2.7, 0]], w: 0.1, o: 0}, {p: [[-2.7, 0.35], [2.7, 0.35]], w: 1.8, o: 0.7}, {p: [[-2.7, 0], [2.7, 0]]}, ...[-2.2, -1.1, 0, 1.1, 2.2].map((q) => ({p: [[q - 0.3, -0.2], [q + 0.3, -0.2]] as P2[], w: 1.8, o: 0.5}))]} z={0.1} />
      <At x={1.42} y={0} z={0.6} s={0.58}><Cab x={0} f={f} lit body={0.012 * Math.sin(f * 0.9)} /></At>
      <At x={-0.14} y={0.02} z={3.0} s={1.02}>
        <Art parts={flip(d.back)} /><Art parts={flip(d.front)} z={0.2} />
        <At x={0} y={signY + 0.12} z={0.7} r={sway}>{name ? <><Art parts={[{fill: true, p: round(-0.92, -0.3, 1.84, 0.62, 0.06), w: 3.4}]} /><Word t={name} size={0.42} wide={1.62} at={[0, 0.01, 0.06]} /></> : <Art parts={[{fill: true, p: round(-0.6, -0.3, 1.2, 0.62, 0.06), w: 3.4}, {fill: true, p: [...bez([0, -0.18], [-0.34, 0.04], [-0.2, 0.18], 8), ...bez([-0.2, 0.18], [-0.06, 0.26], [0, 0.1], 6), ...bez([0, 0.1], [0.06, 0.26], [0.2, 0.18], 6), ...bez([0.2, 0.18], [0.34, 0.04], [0, -0.18], 8)], ink: true, w: 1}]} />}</At>
        {[-1, 1].map((m) => <Art key={m} parts={[{fill: true, p: arc(m * 0.34, signY - 0.13, 0.085), w: 2.4}]} z={0.9} />)}
      </At>
      <At x={x} y={0.02} z={4.4} s={1.02}><At x={-0.62} y={rattle} r={arrived ? 0 : -0.2}><Art parts={[{p: [[0.16, 0.6], [0.2, 0.94]], w: 2.4}, ...CASE(0.5, 0.58)]} /></At><Art parts={w.back} z={0.3} /><Art parts={w.front} z={0.5} /></At>
    </Paper>
  );
};

// ---------- Ride: follow-through. The cab takes the bump first, the suitcase on the roof and the sleeper in the back take it after
const BLOCKS: [number, number][] = [[1.15, 3.3], [0.95, 2.5], [1.25, 3.9], [1.0, 2.9], [1.1, 3.55]];
const TOWN: Part[][] = BLOCKS.map(([w, h], k) => [{fill: true, p: box(0, 0, w, h), w: 1.8, o: 0.55}, ...(k === 2 ? [{p: [[w / 2, h], [w / 2, h + 0.4]] as P2[], w: 1.6, o: 0.55}] : k === 4 ? [{p: [[0, h], [w / 2, h + 0.35], [w, h]] as P2[], w: 1.6, o: 0.55}] : []), ...Array.from({length: Math.floor((h - 2.0) / 0.4) * 3}, (_, i) => { const on = (i * 7 + k * 3) % 5 < 2, x = 0.14 + (i % 3) * ((w - 0.1) / 3), y = h - 0.42 - Math.floor(i / 3) * 0.4; return {ink: on, fill: !on, p: box(x, y, 0.18, 0.22), w: 1.3, o: on ? 0.8 : 0.45}; })]);
const LAMP: Part[] = [{p: [[0, 0], [0, 2.7], ...bez([0, 2.7], [0.02, 3.05], [0.42, 3.05], 6)], w: 2.4, o: 0.8}, {ink: true, p: [...arc(0.52, 3.02, 0.15, 0.1, Math.PI, TAU, 10), [0.37, 3.02]], w: 1.4, o: 0.9}];
const VEL = 0.13, HIT = 40;
export const SketchRide: SceneFC = ({f, b}) => {
  const bumpAt = 1.5 - (f - HIT) * VEL, bump = (d: number) => 0.15 * Math.exp(-((d / 0.4) ** 2)), s = 1.08, hF = bump(bumpAt - AX[1] * s), hR = bump(bumpAt - AX[0] * s), tilt = Math.atan2(hF - hR, 2.72 * s);
  const l1 = HIT + 3, l2 = HIT + 25, toss = Math.max(0, wobble(f, l1, 0.24, 0.09, 0.36)) + Math.max(0, wobble(f, l2, 0.2, 0.09, 0.36)), nod = 0.24 + 0.05 * Math.sin(f * 0.12) + wobble(f, l1, 0.3, 0.08, 0.34) + wobble(f, l2, 0.22, 0.08, 0.34), body = 0.018 * Math.sin(f * 0.5) + (hF + hR) / 2 + wobble(f, l1 + 2, 0.05, 0.1, 0.5);
  const edge = 2.66, slow = f * 0.03, STEP = 1.32, fast = f * VEL;
  return (
    <Paper k={0.92}>
      <Art parts={[{fill: true, p: spin([...arc(0, 0, 0.44, 0.44, 1.2, TAU - 1.2, 24), ...arc(0.319, 0, 0.44, 0.44, Math.PI + 1.2, Math.PI - 1.2, 18)], 0.5, 1.8, 4.6), w: 2.4, o: 0.8}, ...([[-2.2, 4.8], [-1.4, 4.4], [-0.5, 4.95], [0.5, 4.5], [1.0, 5.0], [2.45, 4.1]] as P2[]).map(([x, y], i): Part => ({ink: true, p: arc(x, y, 0.022, 0.022, 0, TAU, 6), w: 1, o: 0.45 + 0.4 * Math.sin(f * 0.15 + i * 2)}))]} z={-3} />
      {Array.from({length: 7}, (_, i) => { const n = i + Math.floor(slow / STEP), x = -4 + i * STEP - (slow % STEP), k = n % 5, w = BLOCKS[k][0], up = ease(Math.min(x + edge, edge - x - w + 0.1) / 0.5); return up <= 0.02 ? null : <group key={n} position={[x, 0.1, -2.4 + i * 0.04]} scale={[1, up, 1]}><Art parts={TOWN[k]} /></group>; })}
      {[0, 1, 2].map((i) => { const span = 3.6, x = ((i * span - fast * 0.72) % (span * 3) + span * 3) % (span * 3) - 4, g = ease(Math.min(x + edge, edge - x - 0.5) / 0.4); return g <= 0.02 ? null : <group key={i} position={[x, 0.1, -1.2]} scale={[1, g, 1]}><Art parts={LAMP} /></group>; })}
      <Art parts={[{p: [[-2.7, 0], [2.7, 0]]}, ...Array.from({length: 8}, (_, i) => -3 + i * 0.95 - (fast % 0.95) + 0.4).filter((x) => x > -edge && x + 0.45 < edge).map((x) => ({p: [[x, -0.2], [x + 0.45, -0.2]] as P2[], w: 2, o: 0.6}))]} z={-0.4} />
      {Math.abs(bumpAt) < edge ? <At x={bumpAt} y={0} z={-0.3} s={ease((edge - Math.abs(bumpAt)) / 0.3)}><Art parts={[{fill: true, p: [...bez([-0.34, 0], [0, 0.26], [0.34, 0], 10), [-0.34, 0]]}]} /></At> : null}
      <At x={-0.12} y={0} z={0.2} s={s}>
        <Cab x={fast / s} f={f} lit rider nod={-nod} body={body / s} lean={tilt} name={b.sign} top={<At x={-0.86} y={1.9 + toss * 0.9} r={-0.03 + toss * 0.4}><Art parts={[{fill: true, p: round(-0.52, 0, 1.04, 0.56, 0.1), w: 2.8}, {p: arc(0, 0.56, 0.14, 0.12, 0, Math.PI, 8), w: 2.8}, {p: [[-0.26, 0], [-0.26, 0.56]], w: 1.8}, {p: [[0.26, 0], [0.26, 0.56]], w: 1.8}]} /></At>} />
      </At>
      {[0, 1, 2].map((i) => { const t = (f * 0.02 + i / 3) % 1; return <Word key={i} t="z" size={0.16 + 0.2 * t} wide={1} at={[-1.05 - t * 0.75, 2.05 + t * 1.25 + (t < 0.35 ? 0.4 : 0.45), 3]} />; }).filter((_, i) => ((f * 0.02 + i / 3) % 1) > 0.12 && ((f * 0.02 + i / 3) % 1) < 0.9)}
      <Art parts={[0, 1, 2].map((i): Part => { const t = (f * 0.045 + i / 3) % 1; return {p: arc(-2.52 - t * 0.14, 0.36 + 0.3 * t, 0.05 + 0.1 * t, 0.05 + 0.09 * t, 0, TAU, 12), w: 1.8, o: 0.8 * (1 - t)}; })} z={3} />
    </Paper>
  );
};

// ---------- Meter: anticipation. It runs up, everybody knows what comes next, and then the padlock drops on it
const DASH: Part[] = [{fill: true, p: [[-2.6, 0], [2.6, 0], [2.6, 1.0], ...bez([2.6, 1.0], [0, 1.42], [-2.6, 1.0], 20), [-2.6, 0]], w: 3.2}, {p: bez([-2.6, 0.84], [0, 1.26], [2.6, 0.84], 20), w: 1.6, o: 0.6}];
const SCREEN: Part[] = [{fill: true, p: [[-2.6, 0.9], [-2.1, 4.35], ...bez([-2.1, 4.35], [-2.0, 4.75], [-1.6, 4.78], 6), ...bez([-1.6, 4.78], [0, 4.95], [1.6, 4.78], 14), ...bez([1.6, 4.78], [2.0, 4.75], [2.1, 4.35], 6), [2.6, 0.9], [-2.6, 0.9]], w: 3.4}];
const MIRROR: Part[] = [{p: [[0.9, 4.84], [0.9, 4.5]], w: 3}, {fill: true, p: round(0.3, 4.12, 1.24, 0.42, 0.16), w: 3}], LOCK: Part[] = [{fill: true, p: round(-0.44, -0.74, 0.88, 0.74, 0.12), w: 3.4}, {ink: true, p: [...arc(0, -0.3, 0.09, 0.09, -0.9, 4.04, 14), [-0.1, -0.56], [0.1, -0.56]], w: 1}];
const PINE: Part[] = [{p: [[0, 0], [0, -0.42]], w: 1.6}, {fill: true, p: [[0, -0.42], [0.2, -0.72], [0.1, -0.7], [0.26, -0.98], [0.05, -0.96], [0.05, -1.1], [-0.05, -1.1], [-0.05, -0.96], [-0.26, -0.98], [-0.1, -0.7], [-0.2, -0.72], [0, -0.42]], w: 2.2}];
export const SketchMeter: SceneFC = ({f, b, first}) => {
  const ok = useLettersReady(), text = String(b.show ?? '').trim(), p = parseCount(text), t0 = first ? 0 : 8, stop = t0 + 26, drop = stop + 5, shut = drop + 8;
  const count = p ? (f >= stop ? p.text : formatCount(p, Math.min(p.value, p.value * tween(f, t0, stop, 0.08, 1, (x) => 1 - (1 - x) ** 1.8)))) : text, tick = p && f < stop ? 0.02 * Math.sin(f * 2.4) : 0;
  const fall = tween(f, drop - 6, drop, 0, 1, 'slowIn'), click = tween(f, drop + 5, shut, 0, 1, 'slowIn'), hit = wobble(f, drop, 0.05, 0.15, 0.8) + wobble(f, shut, 0.05, 0.13, 0.7), jig = wobble(f, drop, 0.1, 0.1, 0.5), tug = f > shut + 12 && f < shut + 26 ? 0.035 * Math.sin((f - shut) * 1.5) : 0; // the figures try to go on, and cannot
  const steer = 0.12 * Math.sin(f * 0.07), sway = 0.24 * Math.sin(f * 0.13), road = (f * 0.045) % 1, size = Math.min(1.12, 2.5 / Math.max(2.2, text.length * 0.62));
  const far = (u: number, x: number): P2 => { const k = u * u; return [x * (0.05 + 1.0 * k) + 0.25 * Math.sin(f * 0.035) * (1 - k), 3.05 - 2.0 * k]; };
  return (
    <Paper k={0.92}>
      <Art parts={SCREEN} z={-1} />
      <Art parts={[{p: [[-2.25, 3.05], [2.25, 3.05]], w: 1.6, o: 0.6}, ...([[-2.0, 0.5, 0.5], [-1.45, 0.42, 0.95], [-0.95, 0.36, 0.6], [0.7, 0.4, 0.75], [1.16, 0.5, 1.2], [1.72, 0.42, 0.62]] as [number, number, number][]).map(([x, w, h]) => ({p: [[x, 3.05], [x, 3.05 + h], [x + w, 3.05 + h], [x + w, 3.05]] as P2[], w: 1.6, o: 0.5})), {p: [far(0, -1.9), far(1, -1.9)], w: 2, o: 0.8}, {p: [far(0, 1.9), far(1, 1.9)], w: 2, o: 0.8}, ...[0, 1, 2, 3].map((i): Part => { const u = (i + road) / 4; return {p: [far(u, 0), far(Math.min(1, u + 0.12), 0)], w: 2 + 5 * u, o: Math.min(1, u * 3)}; })]} z={-0.8} />
      <Art parts={MIRROR} z={0} /><At x={0.62} y={4.14} z={0.2} r={sway}><Art parts={PINE} /></At>
      <Art parts={DASH} z={0.6} />
      <At x={-1.6} y={1.06} z={3} r={steer}><Art parts={[{p: arc(0, 0, 1.02, 0.98, 0, TAU, 50), w: 3}, {p: arc(0, 0, 0.88, 0.84, 0, TAU, 46), w: 2.2}, {fill: true, p: [[-0.88, 0.08], [-0.24, 0.16], [0.24, 0.16], [0.88, 0.08], [0.88, -0.1], [0.22, -0.2], [0.1, -0.84], [-0.1, -0.84], [-0.22, -0.2], [-0.88, -0.1], [-0.88, 0.08]], w: 2.4}, {fill: true, p: arc(0, 0, 0.22, 0.2), w: 2.4}]} />
      </At>
      {([[2.5, [-2.5, 0.16], [-2.62, 1.0]], [-0.35, [-1.35, 0.14], [-0.9, 0.42]]] as [number, P2, P2][]).map(([a, from, over]) => { const t = a + steer, h: P2 = [-1.6 + 0.95 * Math.cos(t), 1.06 + 0.91 * Math.sin(t)]; return <Art key={a} parts={[bent(from, over, [h[0] + (over[0] - h[0]) * 0.3, h[1] + (over[1] - h[1]) * 0.3], [0.2, 0.17, 0.13]), {fill: true, p: spin(round(-0.13, -0.19, 0.26, 0.38, 0.12), t, h[0], h[1]), w: 2.6}, ...[-0.07, 0.03].map((y): Part => ({p: spin([[-0.02, y], [0.13, y]], t, h[0], h[1]), w: 1.8}))]} z={3.3} />; })}
      <group position={[0.55, 1.1 - hit, 0]} rotation={[0, 0, tick * 0.4]}>
        <Art parts={[{fill: true, p: box(-0.36, -0.2, 0.72, 0.3), w: 2.6}, {fill: true, p: round(-1.55, 0.06, 3.1, 1.72, 0.18), w: 3.8}, {fill: true, p: round(-1.36, 0.36, 2.72, 1.22, 0.1), w: 2}, ...[-1.1, -0.86, -0.62].map((x): Part => ({fill: true, p: arc(x, 0.21, 0.055, 0.055, 0, TAU, 10), w: 1.8}))]} z={3.6} />
        {ok ? <group position={[tug, 0.97 - 0.36 * size, 4.1]}><Letters text={count} size={size} even full={1} deep={0} /></group> : null}
        {f > drop - 6 ? <At x={1.2} y={0.1 + 3.6 * (1 - fall)} z={5} r={0.1 + jig}><At x={0} y={-0.02 + 0.16 * (1 - click)}><Art parts={[{p: [[-0.26, 0], [-0.26, 0.2], ...arc(0, 0.2, 0.26, 0.28, Math.PI, 0, 12), [0.26, 0]], w: 7}]} /></At><Art parts={LOCK} z={0.05} /></At> : null}
        {f > shut && f < shut + 16 ? <Art parts={[0.5, 1.1, 1.8, 2.5].map((a): Part => { const t = (f - shut) / 16, r = 0.62 + 0.4 * t; return {p: [[1.2 + r * Math.cos(a), -0.12 + r * Math.sin(a)], [1.2 + (r + 0.22 * (1 - t)) * Math.cos(a), -0.12 + (r + 0.22 * (1 - t)) * Math.sin(a)]], w: 3, o: 1 - t}; })} z={5.6} /> : null}
      </group>
    </Paper>
  );
};
export const PIN: Part[] = [{fill: true, p: [...bez([0, -0.5], [-0.42, 0.02], [-0.34, 0.24], 8), ...arc(0, 0.2, 0.35, 0.33, Math.PI, 0, 16), ...bez([0.34, 0.24], [0.42, 0.02], [0, -0.5], 8)], w: 3}, {fill: true, p: arc(0, 0.2, 0.13), w: 2.4}];
const ROUTE: P2[] = [[-0.72, 0.3], [-0.72, 0.86], [-0.05, 0.86], [-0.05, 1.42], [0.55, 1.42], [0.55, 1.78]];
/** a little map: the cab goes from the door to the pin. k: how far it is */
export const MapPicture: React.FC<{k: number; f: number}> = ({k, f}) => {
  const L = ROUTE.map((q, i) => (i ? Math.hypot(q[0] - ROUTE[i - 1][0], q[1] - ROUTE[i - 1][1]) : 0)), all = L.reduce((a, c) => a + c, 0); let left = all * Math.min(0.9999, Math.max(0, k)), i = 1; while (left > L[i]) { left -= L[i]; i++; }
  const u = left / L[i], x = ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * u, y = ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * u;
  return <><Art parts={[...[0.58, 1.14, 1.66].map((q) => ({p: [[-0.95, q], [0.95, q]] as P2[], w: 1.4, o: 0.35})), ...[-0.38, 0.26, 0.78].map((q) => ({p: [[q, 0.02], [q, 2.24]] as P2[], w: 1.4, o: 0.35})), {p: ROUTE, w: 5}, {fill: true, p: arc(ROUTE[0][0], ROUTE[0][1], 0.09), w: 2.6}]} /><At x={0.55} y={1.98 + 0.05 * Math.abs(Math.sin(f * 0.14))} z={0.2} s={0.42}><Art parts={PIN} /></At><At x={x} y={y - 0.13} z={0.4} s={0.15}><CabStill /></At>{null}</>;
};

