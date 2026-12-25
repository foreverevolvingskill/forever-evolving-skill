// Forever Evolving Skill: which of the twelve tracks goes under a reel. It fits what the reel is about, and the last reels never share one.
// Solid 3D gets the full orchestra first, the line drawings get the smaller groups. All tracks are in the public domain: public/music/CREDITS.txt.
import {goodsKind} from './src/kit/scene-rules.mjs';

/** every track in public/music and how it sounds, in the words a person would use */
export const TRACKS = {
  morning: 'orchestra, a sunrise that opens up wide', waltz: 'orchestra, elegant and warm', overture: 'orchestra, fast and festive', river: 'orchestra, a long journey', sunny: 'orchestra, bright and on the move',
  quick: 'string quartet, quick and light', evening: 'string quartet, tender and homely', singing: 'piano, a friendly song',
  calm: 'piano, still and thoughtful', bright: 'piano, lively', playful: 'piano, bouncy', tender: 'piano, soft and slow',
};
export const MUSIC = Object.keys(TRACKS);
// what fits, best first: [full orchestra, smaller groups]
const FITS = {
  flowers: [['morning', 'waltz'], ['singing', 'evening', 'tender']],
  burger: [['overture', 'sunny'], ['quick', 'playful', 'bright']],
  taxi: [['river', 'sunny'], ['sunny', 'bright', 'quick']],
  sofa: [['waltz', 'morning'], ['evening', 'calm', 'singing']],
  business: [['sunny', 'overture', 'waltz'], ['bright', 'singing', 'quick', 'playful']],
  story: [['river', 'morning', 'waltz'], ['tender', 'evening', 'calm', 'singing']],
  facts: [['overture', 'river', 'sunny'], ['quick', 'bright', 'playful', 'calm']],
};
const TRADE = {Burger: 'burger', Sofa: 'sofa', Airport: 'taxi', Ride: 'taxi', Meter: 'taxi', Bouquet: 'flowers'};
/** what the reel is about: one of the trades with scenes of its own, or else its kind */
export const about = (reel) => {
  for (const b of reel.beats ?? []) { const k = TRADE[b.obj] ?? (['Shop', 'Delivery', 'Order'].includes(b.obj) ? goodsKind(b.show) : 'other'); if (k !== 'other') return k; }
  return FITS[reel.kind] ? reel.kind : 'business';
};
/** recent: the tracks of the last reels, newest last. The best fit that none of them had; if they had them all, the one heard longest ago */
export const pickMusic = (reel, recent = []) => {
  const [big, small] = FITS[about(reel)], fits = [...new Set(reel.style === 'solid' ? [...big, ...small] : [...small, ...big])], last = recent.slice(-3);
  return fits.find((m) => !last.includes(m)) ?? [...fits].sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b))[0];
};
