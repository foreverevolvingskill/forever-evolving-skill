// Forever Evolving Skill: the pen the flat drawings are made with. Every shape is a list of points; a filled one hides what is behind it.
// Owned by the skill and replaced by /update-skill.
import React, {useContext, useMemo} from 'react';
import * as THREE from 'three';
import {Ln, LookCtx, tween} from './WireKit';
import {Letters, emW, useFamily, useLettersReady} from './Letters';

export type P2 = [number, number]; export type Part = {p: P2[]; fill?: boolean; w?: number; o?: number; ink?: boolean};
export const ease = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
export const TAU = Math.PI * 2, GA = Math.PI * (3 - Math.sqrt(5));
export const arc = (cx: number, cy: number, rx: number, ry = rx, a = 0, b = TAU, n = 28): P2[] => Array.from({length: n + 1}, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
export const box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
export const round = (x: number, y: number, w: number, h: number, r: number): P2[] => [...arc(x + w - r, y + r, r, r, -Math.PI / 2, 0, 6), ...arc(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 6), ...arc(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 6), ...arc(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 6), [x + w - r, y]];
export const bez = (a: P2, b: P2, c: P2, n = 12): P2[] => Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
export const spin = (p: P2[], r: number, x = 0, y = 0): P2[] => p.map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]);
/** a rounded bar from p to q, thick w0 at its start and w1 at its end: an arm, a leg */
export const limb = (p: P2, q: P2, w0: number, w1: number): Part => { const t = Math.atan2(q[1] - p[1], q[0] - p[0]), a = arc(p[0], p[1], w0, w0, t + Math.PI / 2, t + Math.PI * 1.5, 10); return {fill: true, p: [...a, ...arc(q[0], q[1], w1, w1, t - Math.PI / 2, t + Math.PI / 2, 10), a[0]]}; };
export const tube = (p: P2, q: P2, w = 0.05): Part => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / L) * w, ny = ((q[0] - p[0]) / L) * w; return {fill: true, p: [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny]]}; };
/** a whole arm or leg in one line, from p over the elbow or knee k to q; w: how thick it is at the three points */
export const bent = (p: P2, k: P2, q: P2, w: [number, number, number]): Part => {
  const a = Math.atan2(k[1] - p[1], k[0] - p[0]), c = Math.atan2(q[1] - k[1], q[0] - k[0]), turn = Math.atan2(Math.sin(c - a), Math.cos(c - a)), m = a + turn / 2, out = (s: number): P2[] => (s * turn < 0 ? Array.from({length: 7}, (_, i): P2 => { const t = a + (turn * i) / 6 + (s * Math.PI) / 2; return [k[0] + w[1] * Math.cos(t), k[1] + w[1] * Math.sin(t)]; }) : [[k[0] + (w[1] / Math.max(0.55, Math.cos(turn / 2))) * Math.cos(m + (s * Math.PI) / 2), k[1] + (w[1] / Math.max(0.55, Math.cos(turn / 2))) * Math.sin(m + (s * Math.PI) / 2)]]);
  const end = [...arc(p[0], p[1], w[0], w[0], a + Math.PI / 2, a + 1.5 * Math.PI, 10), ...out(-1), ...arc(q[0], q[1], w[2], w[2], c - Math.PI / 2, c + Math.PI / 2, 8), ...out(1).reverse()];
  return {fill: true, p: [...end, end[0]]};
};
/** the same drawing, looking the other way */
export const flip = (parts: Part[]): Part[] => parts.map((q) => ({...q, p: q.p.map(([x, y]): P2 => [-x, y])}));
/** the knee or elbow between two points */
export const joint = (p: P2, q: P2, l0: number, l1: number, side: number): P2 => { const d = Math.min(l0 + l1 - 0.001, Math.hypot(q[0] - p[0], q[1] - p[1])), k = (l0 * l0 - l1 * l1 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l0 * l0 - k * k)), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d; return [p[0] + ux * k - uy * h * side, p[1] + uy * k + ux * h * side]; };

/** one line; a filled one covers what is behind it. d: how much of it is drawn, 0 to 1. ink: filled with light instead of dark */
export const Draw: React.FC<{q: Part; z: number; d: number}> = ({q, z, d}) => {
  const {solid, ink} = useContext(LookCtx), args = useMemo<[THREE.Shape] | null>(() => (q.fill || q.ink ? [new THREE.Shape(q.p.map((a) => new THREE.Vector2(...a)))] : null), [q]);
  if (d <= 0) return null;
  const n = d >= 1 ? q.p.length : Math.max(2, Math.ceil(q.p.length * d));
  return <>{args && d > 0.2 ? <mesh position={[0, 0, z - 0.006]}><shapeGeometry args={args} /><meshBasicMaterial color={q.ink ? ink ?? '#F4F7FF' : solid ? '#101a2b' : '#000'} side={THREE.DoubleSide} toneMapped={false} /></mesh> : null}<Ln pts={q.p.slice(0, n).map(([a, b]) => [a, b, z])} w={q.w ?? 2.6} o={q.o ?? 1} /></>;
};
/** a drawing. Its parts stack in order; with `take` they draw themselves one after the other from frame `from` */
export const Art: React.FC<{parts: Part[]; z?: number; f?: number; from?: number; take?: number}> = ({parts, z = 0, f = 999, from = 0, take = 0}) => <>{parts.map((q, i) => <Draw key={i} q={q} z={z + i * 0.012} d={take ? tween(f, from + (i / parts.length) * take, from + (i / parts.length) * take + 7, 0, 1, 'slowOut') : 1} />)}</>;
/** the same drawing somewhere else, turned or smaller. Nothing is drawn while it has no size */
export const At: React.FC<{x: number; y: number; z?: number; s?: number; sx?: number; r?: number; children: React.ReactNode}> = ({x, y, z = 0, s = 1, sx = 1, r = 0, children}) => (s < 0.02 ? null : <group position={[x, y, z]} rotation={[0, 0, r]} scale={[s * sx, s, 1]}>{children}</group>);

/** a word that fits its place */
export const Word: React.FC<{t: string; size: number; wide: number; at: [number, number, number]}> = ({t, size, wide, at}) => { const fam = useFamily(), ok = useLettersReady(); if (!ok || !t) return null; const s = Math.min(size, wide / emW(t, fam)); return <Letters text={t} size={s} pos={[at[0], at[1] - 0.355 * s, at[2]]} full={1} deep={0} />; };
/** everything lies flat, in thin layers; k: the size of the whole drawing */
export const Paper: React.FC<{k?: number; y?: number; children: React.ReactNode}> = ({k = 1, y = -0.42, children}) => <group position={[0, y, 0]} scale={[k, k, 0.08]}>{children}</group>;
