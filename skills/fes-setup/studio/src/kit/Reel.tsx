// Forever Evolving Skill: one data-driven composition. A reel is a list of beats in reel.json; no code needed for library beats.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Cap, WireStage, tween} from './WireKit';
import {BEATS} from './Beats';
import {MY_BEATS} from '../my';
import {END_CARD_FRAMES, EndCard} from './Brand';
import {fontFamily} from './Fonts';
import {IconObj, hasIcon} from './Icons';
import {ModelObj, hasModel} from './Models';

/** hi: one word of the caption to show in the accent colour */
export type Sfx = 'whoosh' | 'impact' | 'riser' | 'pop' | 'tap';
/** sfx: one of the five kit sounds, played at frame sfxAt of the beat (default 0). say: the sentence an AI voice reads for this beat. */
export type ReelBeat = {obj: string; cap: string; sub?: string; hi?: string; frames?: number; yaw?: number; sfx?: Sfx; sfxAt?: number; say?: string};
/** color: any CSS colour for the lines or solid shapes (default ice white). color2: an optional second brand colour (the floor in the solid
 *  look, the small line under the caption). look: '3d' (camera above, depth) or '2d' (flat, straight-on). title and kind are notes for the
 *  studio scripts (the file name, the kind of reel) and are not drawn. */
export type ReelProps = {beats: ReelBeat[]; audio?: string; audioVolume?: number; endCard?: boolean; color?: string; color2?: string; look?: '3d' | '2d'; font?: string; style?: 'wire' | 'solid'; sound?: boolean; sfxVolume?: number; music?: 'calm' | 'bright' | 'playful' | 'tender' | 'none' | false; musicVolume?: number; title?: string; kind?: string};
export const DEFAULT_BEAT = 66;
// endCard is off by default: reels carry no watermark. The first beat starts in place so frame 0 is never black.

export const reelFrames = (p: ReelProps) =>
  p.beats.reduce((n, b) => n + (b.frames ?? DEFAULT_BEAT), 0) + (p.endCard ? END_CARD_FRAMES : 0);

export const Reel: React.FC<ReelProps> = ({beats, audio, audioVolume = 1, endCard = false, color, color2, look = '3d', font, style = 'wire', sound = false, sfxVolume = 0.85, music, musicVolume}) => {
  const f = useCurrentFrame();
  const ff = fontFamily(font);
  const solid = style === 'solid';
  const all = {...BEATS, ...MY_BEATS};
  let start = 0, idx = -1, len = DEFAULT_BEAT;
  for (let i = 0; i < beats.length; i++) {
    const n = beats[i].frames ?? DEFAULT_BEAT;
    if (f < start + n) { idx = i; len = n; break; }
    start += n;
  }
  // sound = true adds a soft whoosh on every change of beat; a beat's own sfx plays at its sfxAt frame. Effects stay under the voice.
  const total = reelFrames({beats, endCard});
  // the piano bed sits under the voice (quieter when there is one) and fades out over the last 24 frames
  let at = 0;
  const cues: {from: number; name: string; vol: number}[] = [];
  beats.forEach((bt, i) => {
    if (sound && i > 0) cues.push({from: Math.max(0, at - 6), name: 'whoosh', vol: sfxVolume * 0.55});
    if (bt.sfx) cues.push({from: at + (bt.sfxAt ?? 0), name: bt.sfx, vol: sfxVolume});
    at += bt.frames ?? DEFAULT_BEAT;
  });
  const sound_ = (
    <>
      {audio ? <Audio src={staticFile(audio)} volume={audioVolume} /> : null}
      {music && music !== 'none' ? <Audio src={staticFile(`music/${music}.mp3`)} loop volume={(fr) => (musicVolume ?? (audio ? 0.16 : 0.32)) * Math.min(1, Math.max(0, (total - fr) / 24))} /> : null}
      {cues.map((c, i) => <Sequence key={i} from={c.from} layout="none"><Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.vol} /></Sequence>)}
    </>
  );
  if (idx < 0) return <>{sound_}{endCard ? <EndCard lf={f - start} /> : <AbsoluteFill style={{background: '#000'}} />}</>;
  const b = beats[idx];
  const lf = f - start;
  const TRANS = 12;
  /** a beat's object, wherever it comes from: the built-in library, your own beats, or an icon */
  const resolve = (bt: ReelBeat, first = false) => {
    const icon = bt.obj.startsWith('icon:') ? bt.obj.slice(5) : null;
    if (icon && !hasIcon(icon)) throw new Error(`No icon called "${icon}". Find one with: node objects.mjs find <word>`);
    const model = bt.obj.startsWith('model:') ? bt.obj.slice(6) : null;
    if (model && !hasModel(model)) throw new Error(`No 3D prop called "${model}". Find one with: node objects.mjs find <word>`);
    if (model) return {Obj: ((p: {f: number}) => <ModelObj name={model} f={p.f} first={first} />) as React.FC<{f: number}>, principle: 'Solid drawing', yaw: -0.3};
    const e = icon ? {Obj: ((p: {f: number}) => <IconObj name={icon} f={p.f} first={first} />) as React.FC<{f: number}>, principle: 'Staging', yaw: -0.22} : all[bt.obj];
    if (!e) throw new Error(`Unknown beat "${bt.obj}". Known beats: ${Object.keys(all).join(', ')}. Or use an icon: node objects.mjs find <word>`);
    return e;
  };
  const entry = resolve(b, idx === 0);
  // The change of beat is one scroll, like a strip of film: the old object and the new one move up together, the same distance
  // at the same speed, always SCROLL units apart. So they never touch or cross, and no frame is ever empty (never a hard cut).
  const SCROLL = 8;
  const slide = tween(lf, 0, TRANS, 0, SCROLL, 'slowInOut');
  const layers: {key: string; Obj: React.FC<{f: number}>; y: number; local: number; yaw: number}[] = [];
  if (idx > 0 && lf < TRANS) {
    const pb = beats[idx - 1], pe = resolve(pb, idx - 1 === 0), plen = pb.frames ?? DEFAULT_BEAT;
    layers.push({key: `out${idx - 1}`, Obj: pe.Obj, y: slide, local: plen + lf, yaw: (pb.yaw ?? pe.yaw) + (plen + lf) * 0.0025});
  }
  layers.push({key: `in${idx}`, Obj: entry.Obj, y: idx === 0 ? 0 : slide - SCROLL, local: lf, yaw: (b.yaw ?? entry.yaw) + lf * 0.0025});
  const flat = look === '2d';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound_}
      <WireStage solid={solid} color={color} color2={color2} {...(flat ? {cam: [0, 1.7, 52] as [number, number, number], look: [0, 1.7, 0] as [number, number, number], fov: 11} : {})}>
        {layers.map((l) => (
          <group key={l.key} position={[0, l.y, 0]} rotation={[0, flat ? 0 : l.yaw, 0]}>
            <l.Obj f={l.local} />
          </group>
        ))}
      </WireStage>
      {color && !solid ? <AbsoluteFill style={{background: color, mixBlendMode: 'multiply'}} /> : null}
      <Cap lf={lf} len={len} text={b.cap} sub={b.sub} font={ff} hi={b.hi} accent={color} accent2={color2} first={idx === 0} last={idx === beats.length - 1 && !endCard} />
    </AbsoluteFill>
  );
};
