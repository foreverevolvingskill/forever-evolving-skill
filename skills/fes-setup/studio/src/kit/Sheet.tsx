// Forever Evolving Skill: the preview sheet. Up to four frames of the reel in one numbered image, so the story can be told frame by frame.
// frames.mjs renders the frames first and passes them in as data URLs.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {FES} from './Brand';

export type SheetProps = {imgs: string[]; caps?: string[]};

export const Sheet: React.FC<SheetProps> = ({imgs, caps = []}) => (
  <AbsoluteFill style={{background: FES.ink}}>
    {imgs.slice(0, 4).map((src, i) => (
      <div key={i} style={{position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 930, width: 540, height: 930, overflow: 'hidden', outline: `3px solid ${FES.navy}`}}>
        <Img src={src} style={{position: 'absolute', left: 0, top: -15, width: 540, height: 960}} />
        <div style={{position: 'absolute', left: 18, top: 18, width: 64, height: 64, borderRadius: 32, background: FES.gold, color: FES.ink,
          fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
      </div>
    ))}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 60, background: FES.gold, color: FES.ink, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 6}}>FOREVER EVOLVING SKILL</div>
  </AbsoluteFill>
);
