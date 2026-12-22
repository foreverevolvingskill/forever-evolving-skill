// Forever Evolving Skill brand tokens. The end card below is off by default: reels carry no watermark.
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';

export const FES = {ink: '#0B111C', navy: '#16253D', gold: '#F0B93A', amber: '#F2A51E', foam: '#FFF7E3'};
export const END_CARD_FRAMES = 45;

export const EndCard: React.FC<{lf: number}> = ({lf}) => {
  const o = interpolate(lf, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = interpolate(lf, [6, 30], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <div style={{color: FES.foam, fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 300, fontSize: 40, letterSpacing: 6, opacity: 0.7}}>MADE WITH</div>
      <div style={{color: FES.gold, fontFamily: '"Helvetica Neue", Arial, sans-serif', fontWeight: 800, fontSize: 66, letterSpacing: 2, marginTop: 18}}>FOREVER EVOLVING SKILL</div>
      <div style={{width: 620, height: 8, borderRadius: 4, background: FES.navy, marginTop: 34, overflow: 'hidden'}}>
        <div style={{width: `${w}%`, height: '100%', background: FES.gold}} />
      </div>
    </AbsoluteFill>
  );
};
