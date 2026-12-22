// Forever Evolving Skill (free): one data-driven composition. A reel is a list of beats in reel.json; no code needed for library beats.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Cap, WireStage, slideY} from './WireKit';
import {BEATS} from './Beats';
import {MY_BEATS} from '../my';
import {END_CARD_FRAMES, EndCard} from './Brand';

export type ReelBeat = {obj: string; cap: string; sub?: string; frames?: number; yaw?: number};
export type ReelProps = {beats: ReelBeat[]; audio?: string; audioVolume?: number; endCard?: boolean};
export const DEFAULT_BEAT = 66;
// endCard is off by default: reels carry no watermark. The first beat starts in place so frame 0 is never black.

export const reelFrames = (p: ReelProps) =>
  p.beats.reduce((n, b) => n + (b.frames ?? DEFAULT_BEAT), 0) + (p.endCard ? END_CARD_FRAMES : 0);

export const Reel: React.FC<ReelProps> = ({beats, audio, audioVolume = 1, endCard = false}) => {
  const f = useCurrentFrame();
  const all = {...BEATS, ...MY_BEATS};
  let start = 0, idx = -1, len = DEFAULT_BEAT;
  for (let i = 0; i < beats.length; i++) {
    const n = beats[i].frames ?? DEFAULT_BEAT;
    if (f < start + n) { idx = i; len = n; break; }
    start += n;
  }
  const sound = audio ? <Audio src={staticFile(audio)} volume={audioVolume} /> : null;
  if (idx < 0) return <>{sound}{endCard ? <EndCard lf={f - start} /> : <AbsoluteFill style={{background: '#000'}} />}</>;
  const b = beats[idx];
  const entry = all[b.obj];
  if (!entry) throw new Error(`Unknown beat "${b.obj}". Known beats: ${Object.keys(all).join(', ')}`);
  const lf = f - start;
  const {Obj} = entry;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound}
      <WireStage>
        <group position={[0, idx === 0 && lf < len / 2 ? 0 : slideY(lf, len), 0]} rotation={[0, (b.yaw ?? entry.yaw) + lf * 0.0025, 0]}>
          <Obj f={lf} />
        </group>
      </WireStage>
      <Cap lf={lf} len={len} text={b.cap} sub={b.sub} />
    </AbsoluteFill>
  );
};
