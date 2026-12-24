// Forever Evolving Skill: the object library. Over 7,000 icons that draw themselves on: as glowing lines in the line looks,
// and as thick lit 3D tubes in your colour in the solid look. Lucide (ISC licence) as "icon:scissors" and Tabler outline
// (MIT licence) as "icon:tabler/razor".
// Find names with: node objects.mjs find <word>
// Owned by the skill and replaced by /update-skill.
import React, {useContext, useMemo} from 'react';
import nodes from 'lucide-static/icon-nodes.json';
import tabler from '@iconify-json/tabler/icons.json';
import {svgPathProperties} from 'svg-path-properties';
import {FloorDisc, Ln, LookCtx, ShadowRing, Tube, tween, type V3} from './WireKit';
import {SlabFaces, SlabStroke, useSlabs} from './Depth';

type Node = [string, Record<string, string>];
const LUCIDE = nodes as unknown as Record<string, Node[]>;
const TABLER = (tabler as unknown as {icons: Record<string, {body: string}>}).icons;
/** an icon body such as <g fill="none"><path d="..."/></g> into [tag, attributes] pairs; shapes with stroke="none" are skipped */
const parseBody = (body: string): Node[] => {
  const out: Node[] = [];
  const re = /<(path|circle|ellipse|line|rect|polyline|polygon)\b([^>]*?)\/?>/g;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    const attrs: Record<string, string> = {};
    const ar = /([a-zA-Z:-]+)="([^"]*)"/g;
    for (let a = ar.exec(m[2]); a; a = ar.exec(m[2])) attrs[a[1]] = a[2];
    if (attrs.stroke !== 'none') out.push([m[1], attrs]);
  }
  return out;
};
/** brand logos (trademarks) and filled variants are never offered */
const tablerOk = (n: string) => Boolean(TABLER[n]) && !n.startsWith('brand-') && !n.includes('filled');
const lookup = (name: string): Node[] | null => {
  if (name.startsWith('tabler/')) { const n = name.slice(7); return tablerOk(n) ? parseBody(TABLER[n].body) : null; }
  return LUCIDE[name] ?? null;
};
const SIZE = 4.1; //                      world units for the 24 x 24 icon box
const STEP = 0.35; //                     sampling step along a path, in icon units
const num = (v: string | undefined, d = 0) => (v === undefined ? d : parseFloat(v));
const world = (x: number, y: number): V3 => [((x - 12) / 24) * SIZE, ((24 - y) / 24) * SIZE + 0.25, 0];

const sample = (d: string): V3[][] => {
  // Walk the whole outline at small steps. Where the pen lifts and lands somewhere else, two neighbouring samples are
  // far apart: start a new line there, so lifts stay lifts and no stray stroke joins separate shapes.
  const out: V3[][] = [];
  try {
    const p = new svgPathProperties(d);
    const len = p.getTotalLength();
    if (len < 0.01) return out;
    const n = Math.max(2, Math.ceil(len / STEP));
    const gap = (len / n) * 1.6 + 0.02;
    let cur: V3[] = [], last: {x: number; y: number} | null = null;
    for (let k = 0; k <= n; k++) {
      const q = p.getPointAtLength((len * k) / n);
      if (last && Math.hypot(q.x - last.x, q.y - last.y) > gap) { if (cur.length > 1) out.push(cur); cur = []; }
      cur.push(world(q.x, q.y)); last = q;
    }
    if (cur.length > 1) out.push(cur);
  } catch { /* skip an outline the sampler cannot read */ }
  return out;
};
const ellipse = (cx: number, cy: number, rx: number, ry: number): V3[] =>
  Array.from({length: 41}, (_, i) => { const a = (i / 40) * Math.PI * 2; return world(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); });

/** every stroke of an icon as polylines in world space */
export const iconStrokes = (name: string): V3[][] => {
  const list = lookup(name);
  if (!list) throw new Error(`No icon called "${name}". Find one with: node objects.mjs find <word>`);
  const out: V3[][] = [];
  for (const [tag, a] of list) {
    if (tag === 'path') out.push(...sample(a.d));
    else if (tag === 'circle') out.push(ellipse(num(a.cx), num(a.cy), num(a.r), num(a.r)));
    else if (tag === 'ellipse') out.push(ellipse(num(a.cx), num(a.cy), num(a.rx), num(a.ry)));
    else if (tag === 'line') out.push([world(num(a.x1), num(a.y1)), world(num(a.x2), num(a.y2))]);
    else if (tag === 'rect') {
      const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height), r = Math.min(num(a.rx ?? a.ry), w / 2, h / 2);
      out.push(...sample(r > 0
        ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
        : `M${x} ${y}h${w}v${h}h${-w}z`));
    } else if (tag === 'polyline' || tag === 'polygon') {
      const n = (a.points || '').trim().split(/[\s,]+/).map(parseFloat);
      const pts: V3[] = [];
      for (let i = 0; i + 1 < n.length; i += 2) pts.push(world(n[i], n[i + 1]));
      if (tag === 'polygon' && pts.length) pts.push(pts[0]);
      if (pts.length > 1) out.push(pts);
    }
  }
  return out;
};

const lengthOf = (pts: V3[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/** draw: the calm one, it draws itself on and breathes. fly: it also lifts off the floor, banks and turns.
 *  beat: it also nods in time, twice a second, and the floor pulses with it. */
export const ICON_MOVES = ['draw', 'fly', 'beat'] as const;
export type IconMove = (typeof ICON_MOVES)[number];
const FLIES = ['plane', 'rocket', 'send', 'bird', 'helicopter', 'drone', 'balloon', 'kite'];
const BEATS_TIME = ['headphones', 'headset', 'music', 'drum', 'speaker', 'guitar', 'piano', 'radio', 'disc', 'metronome', 'heart'];
/** the move an icon makes when the beat names none: things that fly, fly; things you hear, keep time; everything else draws */
export const iconMove = (name: string, asked?: string): IconMove => {
  const first = name.replace('tabler/', '').split('-')[0];
  const m = asked ?? (FLIES.includes(first) ? 'fly' : BEATS_TIME.includes(first) ? 'beat' : 'draw');
  if (m === 'none') return 'draw';
  if (!(ICON_MOVES as readonly string[]).includes(m)) throw new Error(`No move called "${m}" for an icon. Use one of: ${ICON_MOVES.join(', ')}.`);
  return m as IconMove;
};

/** an icon as a beat: it draws itself on (staging: one stroke at a time), arrives with a small overshoot, then breathes */
/** first = the opening beat of a reel: the icon is whole at frame 0 and lands with a pop, so the first frame is never empty */
export const IconObj: React.FC<{name: string; f: number; first?: boolean; move?: IconMove}> = ({name, f, first, move = 'draw'}) => {
  const strokes = useMemo(() => iconStrokes(name), [name]);
  const lens = useMemo(() => strokes.map(lengthOf), [strokes]);
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const drawn = first ? total : tween(f, 0, 24, 0.2, 1, 'slowOut') * total;
  const t0 = first ? 0 : 24; //                                    when the landing overshoot starts
  const settle = f < t0 ? 1 : 1 + (first ? 0.14 : 0.06) * Math.exp(-0.28 * (f - t0)) * Math.cos(0.55 * (f - t0)); // overshoot, then settle
  const breathe = 1 + 0.015 * Math.sin((f / 66) * Math.PI * 2); //  secondary action during the hold
  const sway = (3 * Math.PI) / 180 * Math.sin((f / 80) * Math.PI * 2);
  const {solid, flat} = useContext(LookCtx);
  const deep = useSlabs(strokes, !solid && !flat);
  const shell = first ? 1 : tween(f, 14, 26, 0, 1); //               the glass fills in once the outline stands
  // the moves sit around the drawing, so they work in every look
  const hit = move === 'beat' ? Math.exp(-0.28 * (f % 15)) * Math.cos(0.5 * (f % 15)) : 0; //   a nod on every half second
  const lift = move === 'fly' ? tween(f, 30, 48, 0, 0.26) + 0.05 * Math.sin(f * 0.16) : 0;
  const room = move === 'fly' ? 0.94 : 1; //                         a little smaller, so it has air to rise into
  const yaw = move === 'fly' ? 0.58 * Math.sin((f - 20) * 0.048) : move === 'beat' ? 0.5 * Math.cos(f * 0.034) : deep ? -0.36 - 0.2 * Math.cos(f * 0.045) : 0; // swings, never edge-on; a drawn block turns slowly, so its thickness shows
  const bank = move === 'fly' ? 0.14 * Math.sin(f * 0.11) : move === 'beat' ? 0.09 * Math.sin((f / 30) * Math.PI * 2) : 0;
  const pulse = move === 'fly' ? 0.6 * Math.sin(f * 0.15) : hit * 2;
  let used = 0;
  return (
    <>
      <FloorDisc pulse={pulse} />
      <ShadowRing height={0.2 + lift * 2} r={0.9} />
      <group position={[0, lift, 0]} rotation={[0, yaw, bank]} scale={[(1 + 0.07 * hit) * room, (1 - 0.09 * hit) * room, room]}>
      <group scale={[settle * breathe, (1 / settle) * breathe, 1]} rotation={[0, 0, sway * 0.4]}>
        {strokes.map((pts, i) => {
          const start = used; used += lens[i];
          const left = drawn - start;
          if (left <= 0) return null;
          // the solid look: every stroke is a thick tube in the brand colour, lit like the 3D props
          if (solid) return <Tube key={i} pts={pts} r={0.15} drawn={Math.min(1, left / (lens[i] || 1))} />;
          const keep = left >= lens[i] ? pts.length : Math.max(2, Math.ceil((left / lens[i]) * pts.length));
          if (!deep) return <Ln key={i} pts={keep === pts.length ? pts : pts.slice(0, keep)} w={4.2} />;
          return <SlabStroke key={i} deep={deep} i={i} left={left} keep={keep} />;
        })}
        {deep ? <SlabFaces deep={deep} shell={shell} /> : null}
      </group>
      </group>
    </>
  );
};
export const hasIcon = (name: string) => Boolean(lookup(name));
