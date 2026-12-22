// Forever Evolving Skill: the preview sheet. One frame of EVERY beat (up to six) in one numbered image. Frame number = beat number.
// frames.mjs renders the frames first and passes them in as data URLs.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {FES} from './Brand';

export type SheetProps = {imgs: string[]; caps?: string[]};

export const Sheet: React.FC<SheetProps> = ({imgs}) => {
  const n = Math.min(imgs.length, 6);
  const rows = n > 4 ? 3 : 2, th = Math.floor(1860 / rows); //   tile height: 930 for up to four beats, 620 for five or six
  return (
    <AbsoluteFill style={{background: FES.ink}}>
      {imgs.slice(0, n).map((src, i) => (
        <div key={i} style={{position: 'absolute', left: n % 2 === 1 && i === n - 1 ? 270 : (i % 2) * 540, top: Math.floor(i / 2) * th, width: 540, height: th, overflow: 'hidden', outline: `3px solid ${FES.navy}`}}>
          <Img src={src} style={{position: 'absolute', left: 0, top: rows === 3 ? -105 : -15, width: 540, height: 960}} />
          <div style={{position: 'absolute', left: 18, top: 18, width: 64, height: 64, borderRadius: 32, background: FES.gold, color: FES.ink,
            fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 60, background: FES.gold, color: FES.ink, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 6}}>FOREVER EVOLVING SKILL</div>
    </AbsoluteFill>
  );
};
