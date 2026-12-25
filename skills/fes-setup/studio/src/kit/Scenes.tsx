// Forever Evolving Skill: ready scenes. A scene is a beat that shows something of the user's own: a number, words, two prices, a line of
// results, a picture. In reel.json: {"obj": "CountUp", "show": "38", "cap": "new clients"}. What each one needs is in scene-rules.mjs.
// Each scene proves one animation principle, like every beat. Owned by the skill and replaced by /update-skill.
import React, {useContext, useMemo} from 'react';
import * as THREE from 'three';
import {E, FloorDisc, Ln, LookCtx, TAU, Tube, circlePts, tween, wobble, type V3} from './WireKit';
import {GoldenBurst} from './Depth';
import {Letters, capH, emW, reach, shade, useFamily, useLettersReady} from './Letters';
import {chartLabels, chartPoints, formatCount, goodsKind, parseCount, type GoodsKind, type SceneFields} from './scene-rules.mjs';
import {SketchBouquet, SketchDelivery, SketchOrder, SketchShop} from './Sketch';
import {SketchBoard, SketchBurger, SketchBurgerBar} from './SketchFood';
import {SketchAirport, SketchMeter, SketchRide} from './SketchRide';
import {SketchMovers, SketchShowroom, SketchSofa} from './SketchHome';

/** b: the beat as written in reel.json. first: it opens the reel, so frame 0 already shows it. len: the beat's length in frames */
export type SceneFC = React.FC<{f: number; b: SceneFields & {hi?: string; sub?: string}; first: boolean; len: number}>;
/** frame n of a normal 66-frame beat, moved so a short or long beat keeps the same shape. The action is over before the sketchboard's
 *  picture is taken (55% of the beat), so the preview always shows the finished number, price or line. */
const at = (n: number, len: number) => Math.round(n * Math.min(1.5, Math.max(0.6, len / 66)));
const WIDE = 4.8; //                                     nothing is wider: the safe box is about 5 units
const pop = (f: number, t0: number, a = 0.12) => (f < t0 ? 0 : a * Math.exp(-0.26 * (f - t0)) * Math.cos(0.5 * (f - t0))); // squash on landing, then settle
const breathe = (f: number) => 1 + 0.012 * Math.sin((f / 66) * TAU);

/** a filled round dot that reads the same in every look */
const Dot: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => {
  const {solid, color, ink} = useContext(LookCtx);
  return <mesh position={[x, y, 0.16]} renderOrder={3}><circleGeometry args={[r, 40]} /><meshBasicMaterial color={solid ? color : ink} toneMapped={false} transparent opacity={o} /></mesh>;
};

// ---- slow in, slow out: the number starts gently, races, and eases into its final value, then lands
export const COUNT_LANDS = 32;
const CountUp: SceneFC = ({f, b, first, len}) => {
  const family = useFamily(), ready = useLettersReady();
  const p = parseCount(b.show)!, from = parseCount(b.from ?? 0)?.value ?? 0;
  const a = first ? 0 : at(8, len), z = at(COUNT_LANDS, len);
  const text = f >= z ? p.text : formatCount(p, from + (p.value - from) * tween(f, a, z, 0, 1));
  const size = useMemo(() => (ready ? Math.min(4.3, WIDE / Math.max(...[p.text, formatCount(p, from), formatCount(p, p.value)].map((t) => emW(t, family, 800, true)))) : 1), [ready, p.text, from, family]);
  const foot = ready ? Math.max(0.36, 1.75 - (size * capH(family)) / 2) : 0.36; // a big number stands on the floor, a long one floats above it
  const s = pop(f, z) + (first ? pop(f, 0, 0.1) : 0), grow = f < z ? tween(f, a, z, 0.9, 1, 'slowIn') : 1;
  const k = grow * breathe(f) * (1 + 0.03 * tween(f, z, len + 12, 0, 1, 'linear'));
  return (
    <>
      <FloorDisc pulse={f < z ? 0 : 3 * Math.exp(-0.16 * (f - z)) * Math.sin(0.45 * (f - z))} />
      <group position={[0, foot, 0]} scale={[k * (1 + s * 0.35), k * (1 - s), k]}>
        <Letters text={text} size={size} even full={0.1 + 0.9 * tween(f, z - 2, z + 4, 0, 1)} />
      </group>
      <GoldenBurst f={f - z} y={foot + size * 0.36} />
    </>
  );
};

// ---- exaggeration: each word comes in far too big and slams into place; the words already there feel the hit
export const WORDS_LAND = [8, 15, 22];
const BigWords: SceneFC = ({f, b, first, len}) => {
  const {solid, color, flat, set} = useContext(LookCtx);
  const family = useFamily(), ready = useLettersReady();
  const words = String(b.cap ?? '').trim().split(/\s+/).filter(Boolean);
  const plain = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const his = String(b.hi ?? '').split(/\s+/).map(plain).filter(Boolean);
  const top = flat ? 4.4 : 3.85, bottom = set ? 0.12 : b.sub ? (flat ? 0 : -0.45) : flat ? -0.95 : -1.45; //   the whole safe box, down to the small line if there is one
  const key = words.join(' ');
  /** the split into lines that gives the biggest letters; a short line may grow a little so the block fills the frame */
  const rows = useMemo(() => {
    if (!ready || !words.length) return [];
    const cap = capH(family), space = 0.24, gap = 0.2;
    const splits = words.length === 1 ? [[words]] : words.length === 2 ? [[words], [[words[0]], [words[1]]]] : [[words], [[words[0]], [words[1], words[2]]], [[words[0], words[1]], [words[2]]], words.map((w) => [w])];
    const wide = (line: string[]) => line.reduce((n, w) => n + emW(w, family), 0) + space * (line.length - 1);
    const low = (line: string[]) => (/[gjpqyçğşруфцщβγζημξρφχψ,]/.test(line.join('')) ? 0.22 : 0);
    let best: {line: string[]; size: number}[] = [], score = 0;
    for (const lines of splits) {
      const base = Math.min(...lines.map((l) => WIDE / wide(l)));
      const sized = lines.map((line) => ({line, size: Math.min(WIDE / wide(line), base * 1.45)}));
      const tall = sized.reduce((n, l, i) => n + l.size * (cap + low(l.line) + (i ? gap : 0)), 0), fit = Math.min(1, (top - bottom) / tall);
      const area = sized.reduce((n, l) => n + l.size * l.size * fit * fit * wide(l.line), 0);
      if (area > score) { score = area; best = sized.map((l) => ({...l, size: l.size * fit})); }
    }
    const tall = best.reduce((n, l, i) => n + l.size * (cap + low(l.line) + (i ? gap : 0)), 0);
    let y = (top + bottom) / 2 + tall / 2, n = 0;
    return best.map((l, i) => {
      y -= l.size * (cap + (i ? gap : 0));
      const line = y; y -= l.size * low(l.line);
      let x = (-wide(l.line) * l.size) / 2;
      return {y: line, size: l.size, words: l.line.map((w) => { const own = emW(w, family) * l.size, mid = x + own / 2; x += own + space * l.size; return {w, x: mid, i: n++, big: Math.min(1.35, Math.max(1, (2.7 - Math.abs(mid)) / (own / 2)))}; })};
    });
  }, [ready, key, family, top, bottom]);
  const lands = words.map((_, i) => at(WORDS_LAND[i] ?? 22, len));
  const push = 1 + 0.035 * tween(f, 0, len + 12, 0, 1, 'linear'), mid = (top + bottom) / 2;
  return (
    <group position={[0, mid, 0]} scale={push}>
      <group position={[0, -mid, 0]}>
        {rows.flatMap((r) => r.words.map((q) => {
          const t = lands[q.i], ago = first ? f - q.i * 7 : f - t;
          if (!first && q.i > 0 && ago < -6) return null;
          const huge = first || q.i === 0 ? 1 : tween(ago, -6, 0, q.big, 1, 'slowIn');
          const s = pop(ago, 0, 0.16), jolt = lands.reduce((n, l, j) => n + (j > q.i ? wobble(f, first ? j * 7 : l, 0.09, 0.22, 1.1) : 0), 0);
          const hi = his.includes(plain(q.w));
          return (
            <group key={q.i} position={[q.x, r.y - jolt, 0]} scale={[huge * (1 + s * 0.3), huge * (1 - s), 1]}>
              <Letters text={q.w} size={r.size} full={hi || !his.length ? 1 : 0.08} color={solid && his.length && !hi ? set?.plain ?? '#FFF7E3' : color} deep={0.34} o={first || q.i === 0 ? 1 : tween(ago, -6, -2, 0, 1)} />
            </group>
          );
        }))}
      </group>
    </group>
  );
};

// ---- anticipation: the pen draws back before it strikes; then the new price shoots up from the floor and pushes the old one out of its way
export const PRICE_LANDS = 29;
const Price: SceneFC = ({f, b, first, len}) => {
  const {set, solid, color, ink} = useContext(LookCtx);
  const family = useFamily(), ready = useLettersReady();
  const old = String(b.was ?? '').trim(), now = String(b.show ?? '').trim();
  // sizes and places from the letters themselves, so the two prices never touch and never leave the safe box
  const {so, sn, wo, cap, low, high} = useMemo(() => {
    if (!ready) return {so: 1, sn: 1, wo: 1, cap: 0.7, low: 0.46, high: 2.9};
    const eo = emW(old, family), en = emW(now, family), a = reach(old, family), n = reach(now, family), GAP = 0.3;
    let s = Math.min(1.5, 2.8 / eo), b = Math.min(2.9, WIDE / en);
    const k = Math.min(1, (3.3 - GAP) / (s * (a.up + a.down) + b * (n.up + n.down))); s *= k; b *= k;
    const tall = s * (a.up + a.down) + b * (n.up + n.down) + GAP, foot = Math.max(0.36, 2.1 - tall / 2) + b * n.down;
    return {so: s, sn: b, wo: eo * s, cap: capH(family), low: foot, high: foot + b * n.up + GAP + s * a.down};
  }, [ready, old, now, family]);
  const t = (n: number) => at(n, len);
  const lean = tween(f, t(6), t(11), 0, 1) - tween(f, t(11), t(14), 0, 1); //                    the wind-up
  const cut = tween(f, t(12), t(17), 0, 1, 'slowIn'), landed = t(PRICE_LANDS);
  const grow = tween(f, t(19), landed, 0, 1, 'overshoot'), away = Math.min(1, grow); //         the strike, then the new price grows and lifts the old one
  const y = 1.15 + (high - 1.15) * grow, k = (1 + (first ? pop(f, 0, 0.12) : 0)) * (1.5 - 0.5 * away) - 0.05 * lean, hit = wobble(f, t(17), 0.09, 0.2, 1);
  const half = wo / 2 + 0.22, tilt = 0.1, x1 = -half + 2 * half * cut;
  return (
    <>
      <FloorDisc pulse={f < landed ? 0 : 3 * Math.exp(-0.16 * (f - landed)) * Math.sin(0.45 * (f - landed))} />
      <group position={[-0.12 * lean, y - hit, 0]} rotation={[0, 0, 0.05 * lean]} scale={k}>
        <Letters text={old} size={so} full={0.06} deep={solid ? 0.16 : 0} color={set ? set.floor : away > 0 ? shade('#C9D3E6', 1 - 0.45 * away) : '#C9D3E6'} o={solid ? 1 : 1 - 0.35 * away} />
        {cut > 0.03 ? (
          <group position={[0, (so * cap) / 2, 0.1]} rotation={[0, 0, tilt]}>
            <mesh position={[(x1 - half) / 2, 0, 0]} renderOrder={4}><planeGeometry args={[Math.max(0.001, x1 + half), solid ? 0.13 : 0.07]} /><meshBasicMaterial color={solid ? color : ink} toneMapped={false} /></mesh>
          </group>
        ) : null}
      </group>
      {f > t(19) ? (
        <group position={[0, low, 0.05]} scale={[breathe(f) * (0.55 + 0.45 * grow), breathe(f) * Math.max(0.02, grow), 1]}>
          <Letters text={now} size={sn} full={1} />
        </group>
      ) : null}
      <GoldenBurst f={f - landed} y={low + sn * 0.36} />
    </>
  );
};

// ---- staging: one line, nothing else moves. The eye rides on the dot from the start label to the end label.
export const LINE_ENDS = 33;
/** the first `k` (0..1) of a polyline, by length */
const cutLine = (pts: V3[], k: number): V3[] => {
  const d = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)), goal = d.reduce((a, b) => a + b, 0) * k;
  const out: V3[] = [pts[0]];
  for (let i = 1, run = 0; i < pts.length; run += d[i], i++) {
    if (run + d[i] <= goal + 1e-6) { out.push(pts[i]); continue; }
    const u = (goal - run) / (d[i] || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, 0]); break;
  }
  return out;
};
const LineChart: SceneFC = ({f, b, first, len}) => {
  const {solid, flat} = useContext(LookCtx);
  const family = useFamily(), ready = useLettersReady();
  const L = -2.1, R = 2.1, LOW = 0.8, HIGH = 3.75;
  const raw = JSON.stringify([b.show, b.labels]);
  const {pts, labels, zero} = useMemo(() => {
    const ps = chartPoints(b.show), v = ps.map((p) => p?.value ?? 0), hi = Math.max(...v), lo = Math.min(...v);
    // the bottom line is zero whenever the numbers allow it, so twice as much looks twice as high; a small change far from zero is shown close up
    const fromZero = lo >= 0 && lo <= hi * 0.6, bottom = fromZero ? 0 : lo - (hi - lo) * 0.18, span = hi - bottom || 1;
    return {zero: fromZero, labels: chartLabels(b.labels, ps), pts: v.map((x, i): V3 => [L + ((R - L) * i) / (v.length - 1), hi === lo ? (LOW + HIGH) / 2 : LOW + ((x - bottom) / span) * (HIGH - LOW), 0])};
  }, [raw]);
  const a = first ? 0 : at(8, len), z = at(LINE_ENDS, len), k = tween(f, a, z, first ? 0.06 : 0.02, 1);
  const part = cutLine(pts, k), head = part[part.length - 1], end = f >= z;
  const ls = ready ? Math.min(0.62, ...labels.map((t) => 2.15 / emW(t, family, 700))) : 0.5;
  const ring = end ? ((f - z) % 24) / 24 : 0, s = pop(f, z, 0.35);
  const grid = [1, 2, 3].map((i) => LOW + ((HIGH - LOW) * i) / 3);
  return (
    <group position={[0, flat ? 0.25 : 0, 0]}>
      {grid.map((y) => <Ln key={y} pts={[[L, y, -0.05], [R, y, -0.05]]} w={1.2} o={0.16} />)}
      <Ln pts={[[L - 0.1, LOW, -0.02], [R + 0.1, LOW, -0.02]]} w={solid ? 1.6 : 2.6} o={zero ? 0.75 : 0.4} />
      {solid ? <Tube pts={part} r={0.12} /> : <Ln pts={part} w={10} />}
      <Dot x={pts[0][0]} y={pts[0][1]} r={0.13} />
      <group position={[head[0], head[1], 0]} scale={1 + s}><Dot x={0} y={0} r={end ? 0.23 : 0.18} /></group>
      {end ? <group position={[head[0], head[1], 0.1]} scale={1 + ring * 1.1}><Ln pts={circlePts(0.26, 36, 'xy')} w={2} o={0.8 * (1 - ring)} /></group> : null}
      <Letters text={labels[0]} size={ls} pos={[L - 0.1, 0.1, 0]} at="left" weight={700} full={1} deep={0} color="#C9D3E6" o={0.85} />
      {k > 0.9 ? <group position={[R + 0.1, 0.1, 0]} scale={(1 + s * 0.4) * tween(k, 0.9, 1, 0.7, 1)}><Letters text={labels[1]} size={ls} at="right" weight={700} full={1} deep={0} color="#FFFFFF" o={tween(k, 0.9, 1, 0, 1)} /></group> : null}
    </group>
  );
};

/** the same scene, drawn for what this business sells */
const byGoods = (kinds: Partial<Record<GoodsKind, SceneFC>>, rest: SceneFC): SceneFC => (p) => { const S = kinds[goodsKind(p.b.show)] ?? rest; return <S {...p} />; };
const AnyShop = byGoods({burger: SketchBurgerBar, sofa: SketchShowroom}, SketchShop), AnyDelivery = byGoods({sofa: SketchMovers}, SketchDelivery);

/** name -> scene. Same shape as the beat table; ownWords: the scene shows the caption itself, so it is not written a second time below. drawn: a whole little drawing, which lies flat and is never turned. */
export const SCENE_BEATS: Record<string, {Obj: SceneFC; principle: string; yaw: number; ownWords?: boolean; ownColours?: boolean; drawn?: boolean}> = {
  CountUp: {Obj: CountUp, principle: 'Slow in, slow out', yaw: -0.16},
  BigWords: {Obj: BigWords, principle: 'Exaggeration', yaw: -0.1, ownWords: true},
  Price: {Obj: Price, principle: 'Anticipation', yaw: -0.14},
  LineChart: {Obj: LineChart, principle: 'Staging', yaw: -0.08},
  Shop: {Obj: AnyShop, principle: 'Secondary action', yaw: 0, drawn: true},
  Bouquet: {Obj: SketchBouquet, principle: 'Slow in, slow out', yaw: 0, drawn: true},
  Burger: {Obj: SketchBurger, principle: 'Squash and stretch', yaw: 0, drawn: true},
  Sofa: {Obj: SketchSofa, principle: 'Follow-through', yaw: 0, drawn: true},
  Airport: {Obj: SketchAirport, principle: 'Secondary action', yaw: 0, drawn: true},
  Ride: {Obj: SketchRide, principle: 'Follow-through', yaw: 0, drawn: true},
  Meter: {Obj: SketchMeter, principle: 'Anticipation', yaw: 0, drawn: true},
  Board: {Obj: SketchBoard, principle: 'Anticipation', yaw: 0, drawn: true},
  Delivery: {Obj: AnyDelivery, principle: 'Follow-through', yaw: 0, drawn: true},
  Order: {Obj: SketchOrder, principle: 'Anticipation', yaw: 0, drawn: true},
};
