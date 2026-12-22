// Forever Evolving Skill (free): one data-driven composition. A reel is a list of beats in reel.json; no code needed for library beats.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Cap, WireStage, slideY} from './WireKit';
import {BEATS} from './Beats';
import {MY_BEATS} from '../my';
import {END_CARD_FRAMES, EndCard} from './Brand';
import {fontFamily} from './Fonts';
import {IconObj, hasIcon} from './Icons';

/** hi: one word of the caption to show in the accent colour */
export type Sfx = 'whoosh' | 'impact' | 'riser' | 'pop' | 'tap';
/** sfx: one of the five kit sounds, played at frame sfxAt of the beat (default 0). Run `node sound.mjs` once to create them. */
export type ReelBeat = {obj: string; cap: string; sub?: string; hi?: string; frames?: number; yaw?: number; sfx?: Sfx; sfxAt?: number};
/** color: any CSS colour for the glowing lines (default ice white). look: '3d' (camera above, depth) or '2d' (flat, straight-on). */
export type ReelProps = {beats: ReelBeat[]; audio?: string; audioVolume?: number; endCard?: boolean; color?: string; look?: '3d' | '2d'; font?: string; style?: 'wire' | 'solid'; sound?: boolean; sfxVolume?: number};
export const DEFAULT_BEAT = 66;
// endCard is off by default: reels carry no watermark. The first beat starts in place so frame 0 is never black.

export const reelFrames = (p: ReelProps) =>
  p.beats.reduce((n, b) => n + (b.frames ?? DEFAULT_BEAT), 0) + (p.endCard ? END_CARD_FRAMES : 0);

export const Reel: React.FC<ReelProps> = ({beats, audio, audioVolume = 1, endCard = false, color, look = '3d', font, style = 'wire', sound = false, sfxVolume = 0.5}) => {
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
  let at = 0;
  const cues: {from: number; name: string; vol: number}[] = [];
  beats.forEach((bt, i) => {
    if (sound && i > 0) cues.push({from: Math.max(0, at - 6), name: 'whoosh', vol: sfxVolume * 0.6});
    if (bt.sfx) cues.push({from: at + (bt.sfxAt ?? 0), name: bt.sfx, vol: sfxVolume});
    at += bt.frames ?? DEFAULT_BEAT;
  });
  const sound_ = (
    <>
      {audio ? <Audio src={staticFile(audio)} volume={audioVolume} /> : null}
      {cues.map((c, i) => <Sequence key={i} from={c.from} layout="none"><Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.vol} /></Sequence>)}
    </>
  );
  if (idx < 0) return <>{sound_}{endCard ? <EndCard lf={f - start} /> : <AbsoluteFill style={{background: '#000'}} />}</>;
  const b = beats[idx];
  const iconName = b.obj.startsWith('icon:') ? b.obj.slice(5) : null;
  if (iconName && !hasIcon(iconName)) throw new Error(`No icon called "${iconName}". Find one with: node objects.mjs find <word>`);
  const entry = iconName ? {Obj: ((p: {f: number}) => <IconObj name={iconName} f={p.f} />) as React.FC<{f: number}>, principle: 'Staging', yaw: -0.22} : all[b.obj];
  if (!entry) throw new Error(`Unknown beat "${b.obj}". Known beats: ${Object.keys(all).join(', ')}. Or use an icon: node objects.mjs find <word>`);
  const lf = f - start;
  const {Obj} = entry;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound_}
      {look === '2d' ? (
        <WireStage cam={[0, 1.7, 52]} look={[0, 1.7, 0]} fov={11} solid={solid} color={color}>
          <group position={[0, idx === 0 && lf < len / 2 ? 0 : slideY(lf, len), 0]}>
            <Obj f={lf} />
          </group>
        </WireStage>
      ) : (
        <WireStage solid={solid} color={color}>
          <group position={[0, idx === 0 && lf < len / 2 ? 0 : slideY(lf, len), 0]} rotation={[0, (b.yaw ?? entry.yaw) + lf * 0.0025, 0]}>
            <Obj f={lf} />
          </group>
        </WireStage>
      )}
      {color && !solid ? <AbsoluteFill style={{background: color, mixBlendMode: 'multiply'}} /> : null}
      <Cap lf={lf} len={len} text={b.cap} sub={b.sub} font={ff} hi={b.hi} accent={color} />
    </AbsoluteFill>
  );
};
