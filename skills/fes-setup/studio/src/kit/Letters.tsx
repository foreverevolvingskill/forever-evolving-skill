// Forever Evolving Skill: words and numbers as objects on the stage. Glowing outlines in the line looks, thick letters with real sides in the
// solid look. Any language and any caption font works, because the letters are painted with the same fonts the captions use.
// Owned by the skill and replaced by /update-skill.
import React, {useContext, useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {CAPTION_FONT, fontLoads} from './LocalFont';
import {LookCtx, WIRE, type V3} from './WireKit';
import {DEPTH, glassColour} from './Depth';

/** hold the render until `done`, then draw once more by hand: the canvas only draws by itself when the frame number changes */
export const useHold = (done: boolean, label: string) => {
  const [handle] = useState(() => (done ? null : delayRender(label)));
  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (!done || handle === null) return undefined;
    const t = setTimeout(() => { advance(performance.now()); continueRender(handle); }, 0);
    return () => clearTimeout(t);
  }, [done, handle, advance]);
};
let fontsIn = false;
/** true once the caption fonts are on this computer's canvas, so letters are never painted in a stand-in font */
export const useLettersReady = () => {
  const [ready, setReady] = useState(fontsIn);
  useEffect(() => { let on = true; if (!ready) Promise.all(fontLoads).then(() => { fontsIn = true; if (on) setReady(true); }); return () => { on = false; }; }, [ready]);
  useHold(ready, 'letters');
  return ready;
};
export const useFamily = () => { const {font} = useContext(LookCtx); return `${font ? `${font}, ` : ''}"${CAPTION_FONT}", "Helvetica Neue", Arial, sans-serif`; };

let pen: CanvasRenderingContext2D | null = null;
const penFor = (family: string, weight: number) => { pen = pen ?? document.createElement('canvas').getContext('2d')!; pen.font = `${weight} 100px ${family}`; return pen; };
const DIGIT = /\d/;
/** where each piece starts and how wide it is, in em. `even`: every digit gets the same room, so a counting number does not shake */
const layout = (text: string, family: string, weight: number, even: boolean) => {
  const p = penFor(family, weight);
  if (!even) return {parts: [{t: text, x: 0}], w: p.measureText(text).width / 100};
  const cell = Math.max(...Array.from('0123456789', (d) => p.measureText(d).width)) / 100;
  let x = 0;
  const parts = Array.from(text, (t) => { const own = p.measureText(t).width / 100, room = DIGIT.test(t) ? cell : own; const part = {t, x: x + (room - own) / 2}; x += room; return part; });
  return {parts, w: x};
};
/** width in em */
export const emW = (text: string, family: string, weight = 800, even = false) => layout(text, family, weight, even).w;
/** height of the capitals in em */
export const capH = (family: string, weight = 800) => penFor(family, weight).measureText('H').actualBoundingBoxAscent / 100;
/** how far these very letters reach above and below their line, in em: a "$" or a "g" needs more room than a "0" */
export const reach = (text: string, family: string, weight = 800) => { const m = penFor(family, weight).measureText(text); return {up: m.actualBoundingBoxAscent / 100, down: Math.max(0, m.actualBoundingBoxDescent / 100)}; };

const PPU = 230; //                                      painted pixels per world unit (about 1.4 x what the video shows)
const UP = 1.15, DOWN = 0.38, SIDE = 0.12; //            room around the letters, in em
type Ink = 'fill' | 'line';
const paint = (text: string, size: number, family: string, weight: number, even: boolean, ink: Ink) => {
  const {parts, w} = layout(text, family, weight, even);
  const px = Math.min(size * PPU, 4000 / (w + SIDE * 2)), c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil((w + SIDE * 2) * px)); c.height = Math.ceil((UP + DOWN) * px);
  const g = c.getContext('2d')!;
  g.font = `${weight} ${px}px ${family}`; g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
  const each = (fn: (t: string, x: number, y: number) => void) => { for (const q of parts) fn(q.t, (SIDE + q.x) * px, UP * px); };
  if (ink === 'fill') each((t, x, y) => g.fillText(t, x, y));
  else { // the outer half of a stroke, so lines inside a letter never show
    g.lineWidth = Math.min(0.06 * px, 0.036 * PPU) * 2;
    each((t, x, y) => g.strokeText(t, x, y));
    g.globalCompositeOperation = 'destination-out';
    each((t, x, y) => g.fillText(t, x, y));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return {tex, w, k: px / size};
};
const usePaint = (text: string, size: number, weight: number, even: boolean, ink: Ink, on: boolean) => {
  const family = useFamily();
  const p = useMemo(() => (on && text ? paint(text, size, family, weight, even, ink) : null), [on, text, size, family, weight, even, ink]);
  useEffect(() => () => { p?.tex.dispose(); }, [p]);
  return p;
};

/** the darker side of a solid colour */
export const shade = (c: string, k = 0.32) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;

/** one word or number, standing on y = 0 of its place.
 *  size: letter size in world units. full: 0 shows only the glowing outline, 1 fills the letters (line looks; the solid look is always full).
 *  color: solid look only. deep: how thick the letters are. o: opacity */
export const Letters: React.FC<{text: string; size: number; pos?: V3; at?: 'left' | 'center' | 'right'; weight?: number; even?: boolean; full?: number; color?: string; deep?: number; o?: number}> = ({text, size, pos = [0, 0, 0], at = 'center', weight = 800, even = false, full = 0.12, color, deep = 0.3, o = 1}) => {
  const {solid, color: brand, ink} = useContext(LookCtx);
  const ready = useLettersReady();
  const fill = usePaint(text, size, weight, even, 'fill', ready), line = usePaint(text, size, weight, even, 'line', ready && !solid && full < 1);
  if (!fill) return null;
  const w = (fill.w + SIDE * 2) * size, h = (UP + DOWN) * size, half = (fill.w * size) / 2;
  const x = at === 'left' ? half : at === 'right' ? -half : 0, y = ((UP - DOWN) / 2) * size;
  const face = color ?? brand, n = Math.max(1, Math.round(deep / 0.024));
  const sheet = (tex: THREE.Texture, c: string, z: number, op: number, key: string, side = false) => (
    <mesh key={key} position={[0, 0, z]} renderOrder={side ? 0 : 1}>
      <planeGeometry args={[w, h]} />
      {/* the sides are cut out sharp and hide what is behind them; the face keeps its soft edge */}
      {side ? <meshBasicMaterial map={tex} color={c} toneMapped={false} alphaTest={0.5} alphaToCoverage side={THREE.DoubleSide} />
        : <meshBasicMaterial map={tex} color={c} toneMapped={false} transparent opacity={op} depthWrite={false} side={THREE.DoubleSide} />}
    </mesh>
  );
  return (
    <group position={pos}><group position={[x, y, 0]}>
      {solid ? (
        <>
          {deep > 0 && o > 0.98 ? Array.from({length: n}, (_, i) => sheet(fill.tex, shade(face, 0.2 + 0.16 * (1 - i / n)), -deep + (i * deep) / n - 0.004, 1, `s${i}`, true)) : null}
          {sheet(fill.tex, face, 0, o, 'face')}
        </>
      ) : (
        <>
          {/* the line looks: the same block of letters in dark glass, lighter towards the front */}
          {DEPTH && deep > 0 && o > 0.98 ? Array.from({length: n}, (_, i) => sheet(fill.tex, `#${glassColour(ink).multiplyScalar(0.45 + 1.1 * (i / n)).getHexString()}`, -deep + (i * deep) / n - 0.004, 1, `s${i}`, true)) : null}
          {line && deep > 0 ? sheet(line.tex, ink ?? WIRE, DEPTH ? -deep - 0.01 : -deep * 0.8, (DEPTH ? 0.5 : 0.28) * o, 'back') : null}
          {sheet(fill.tex, ink ?? WIRE, 0, Math.min(1, full) * o, 'fill')}
          {line ? sheet(line.tex, ink ?? WIRE, 0.002, o, 'line') : null}
        </>
      )}
    </group></group>
  );
};
