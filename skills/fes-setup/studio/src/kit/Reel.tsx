// Forever Evolving Skill: one data-driven composition. A reel is a list of beats in reel.json; no code needed for library beats.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Cap, WireStage, tween, type SetColours} from './WireKit';
import {DEPTH} from './Depth';
import {BEATS} from './Beats';
import {MY_BEATS} from '../my';
import {END_CARD_FRAMES, EndCard} from './Brand';
import {fontFamily} from './Fonts';
import {IconObj, hasIcon, iconMove} from './Icons';
import {ModelObj, ShiftCtx, hasModel, modelMove} from './Models';
import {SCENE_BEATS} from './Scenes';
import {PLACE_NAMES, type SceneFields} from './scene-rules.mjs';

/** hi: one word of the caption to show in the accent colour */
export type Sfx = 'whoosh' | 'impact' | 'riser' | 'pop' | 'tap';
/** sfx: one of the five kit sounds, played at frame sfxAt of the beat (default 0). say: the sentence an AI voice reads for this beat.
 *  show, from, was, labels, sign: what a ready scene shows (scene-rules.mjs says which scene takes which).
 *  move: what a ready object does. A 3D prop: turn, hop, double, stack, drive. An icon: draw, fly, beat. Left out, the object picks its own. */
export type ReelBeat = {obj: string; cap: string; sub?: string; hi?: string; frames?: number; yaw?: number; move?: string; sfx?: Sfx; sfxAt?: number; say?: string} & Pick<SceneFields, 'show' | 'from' | 'was' | 'labels' | 'sign' | 'board'>;
/** color: any CSS colour for the lines or solid shapes (default ice white). color2: an optional second brand colour (the floor in the solid
 *  look, the small line under the caption). look: '3d' (camera above, depth) or '2d' (flat, straight-on). title and kind are notes for the
 *  studio scripts (the file name, the kind of reel) and are not drawn. */
export type ReelProps = {beats: ReelBeat[]; audio?: string; audioVolume?: number; endCard?: boolean; loop?: boolean; color?: string; color2?: string; look?: '3d' | '2d'; font?: string; style?: 'wire' | 'solid'; sound?: boolean; sfxVolume?: number; music?: 'calm' | 'bright' | 'playful' | 'tender' | 'none' | false; musicVolume?: number; title?: string; kind?: string};
export const DEFAULT_BEAT = 66;
/** Every reel loops: after the last beat the picture scrolls on into the opening one, so the replay starts without a jump. "loop": false turns it off. */
export const LOOP_FRAMES = 12;
const loops = (p: Pick<ReelProps, 'beats' | 'endCard' | 'loop'>) => p.loop !== false && !p.endCard && p.beats.length > 1;
/** one component per ready object and move, made once: the same object stays mounted from frame to frame instead of being rebuilt */
const READY = new Map<string, React.FC<{f: number}>>();
const ready = (key: string, make: React.FC<{f: number}>) => { if (!READY.has(key)) READY.set(key, make); return READY.get(key)!; };
/** every move proves one animation principle */
const MOVE_PRINCIPLE: Record<string, string> = {turn: 'Solid drawing', hop: 'Squash and stretch', double: 'Timing', stack: 'Timing', drive: 'Secondary action', draw: 'Staging', fly: 'Arcs', beat: 'Timing'};
// endCard is off by default: reels carry no watermark. The first beat starts in place so frame 0 is never black.

export const reelFrames = (p: ReelProps) =>
  p.beats.reduce((n, b) => n + (b.frames ?? DEFAULT_BEAT), 0) + (p.endCard ? END_CARD_FRAMES : loops(p) ? LOOP_FRAMES : 0);

export const Reel: React.FC<ReelProps> = ({beats, audio, audioVolume = 1, endCard = false, loop, color, color2, look = '3d', font, style = 'wire', sound = false, sfxVolume = 0.85, music, musicVolume}) => {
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
  // the tail that closes the loop: the last beat is still there, scrolling out while the opening one comes in
  const tail = idx < 0 && loops({beats, endCard, loop}) ? f - start : -1;
  if (tail >= 0) { idx = beats.length - 1; len = beats[idx].frames ?? DEFAULT_BEAT; start -= len; }
  // sound = true adds a soft whoosh on every change of beat; a beat's own sfx plays at its sfxAt frame. Effects stay under the voice.
  const total = reelFrames({beats, endCard, loop});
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
    const scene = Object.prototype.hasOwnProperty.call(SCENE_BEATS, bt.obj) ? SCENE_BEATS[bt.obj] : null;
    if (scene) {
      const n = bt.frames ?? DEFAULT_BEAT, what = JSON.stringify([bt.show, bt.from, bt.was, bt.labels, bt.sign, bt.board, bt.cap, bt.hi, bt.sub, n]);
      return {Obj: ready(`scene:${bt.obj}|${what}|${first}`, (p) => <scene.Obj f={p.f} b={bt} first={first} len={n} />), principle: scene.principle, yaw: scene.yaw - (DEPTH && !solid && look !== '2d' && ['CountUp', 'Price', 'BigWords'].includes(bt.obj) ? 0.2 : 0)}; // lines: turned a little more, so the sides of the letters show
    }
    const icon = bt.obj.startsWith('icon:') ? bt.obj.slice(5) : null;
    if (icon && !hasIcon(icon)) throw new Error(`No icon called "${icon}". Find one with: node objects.mjs find <word>`);
    const model = bt.obj.startsWith('model:') ? bt.obj.slice(6) : null;
    if (model && !hasModel(model)) throw new Error(`No 3D prop called "${model}". Find one with: node objects.mjs find <word>`);
    if (model) {
      const mv = modelMove(model, bt.move); //   a moving prop turns by itself, so the stage does not turn it as well
      return {Obj: ready(`model:${model}|${mv}|${first}`, (p) => <ModelObj name={model} f={p.f} first={first} move={mv} />), principle: MOVE_PRINCIPLE[mv], yaw: mv === 'turn' ? -0.3 : 0};
    }
    const iv = icon ? iconMove(icon, bt.move) : 'draw';
    const e = icon ? {Obj: ready(`icon:${icon}|${iv}|${first}`, (p) => <IconObj name={icon} f={p.f} first={first} move={iv} />), principle: MOVE_PRINCIPLE[iv], yaw: iv === 'draw' ? -0.22 : 0} : all[bt.obj];
    if (!e) throw new Error(`Unknown beat "${bt.obj}". Known beats: ${Object.keys({...all, ...SCENE_BEATS}).join(', ')}. Or use an icon: node objects.mjs find <word>`);
    return e;
  };
  const entry = resolve(b, idx === 0);
  // The change of beat is one scroll, like a strip of film: the old object and the new one move up together, the same distance
  // at the same speed, always the same distance apart. So they never touch or cross, and no frame is ever empty (never a hard cut).
  // In a place the floor is solid, so nothing may come up through it: there the strip runs sideways along the floor. A car always
  // leaves and arrives driving forwards (to the right); a street is wider than the picture, so it needs a longer way out.
  let place = solid && look !== '2d' ? beats.find((x) => PLACE_NAMES.includes(x.obj))?.obj : undefined;
  const isCar = (bt: ReelBeat) => bt.obj.startsWith('model:') && modelMove(bt.obj.slice(6), bt.move) === 'drive';
  const change = (a: ReelBeat, z: ReelBeat, at: number, n: number): {out: [number, number]; inn: [number, number]} => {
    const far = !place ? 8 : [a.obj, z.obj].includes('Street') ? 12 : 7, s = tween(at, 0, n, 0, far, 'slowInOut');
    if (!place) return {out: [0, s], inn: [0, s - far]};
    const way = isCar(a) || isCar(z) ? 1 : -1;
    return {out: [way * s, 0], inn: [way * (s - far), 0]};
  };
  const drift = (o: string, f: number) => (['Street', 'Shop', 'Bouquet', 'Delivery', 'Order'].includes(o) ? 0 : f * 0.0025); // everything turns very slowly, except a street, whose road stays level, and the drawn scenes, which are flat
  const layers: {key: string; Obj: React.FC<{f: number}>; at: [number, number]; local: number; yaw: number}[] = [];
  if (idx > 0 && lf < TRANS) {
    const pb = beats[idx - 1], pe = resolve(pb, idx - 1 === 0), plen = pb.frames ?? DEFAULT_BEAT;
    layers.push({key: `out${idx - 1}`, Obj: pe.Obj, at: change(pb, b, lf, TRANS).out, local: plen + lf, yaw: (pb.yaw ?? pe.yaw) + drift(pb.obj, plen + lf)});
  }
  layers.push({key: `in${idx}`, Obj: entry.Obj, at: idx === 0 ? [0, 0] : change(beats[idx - 1], b, lf, TRANS).inn, local: lf, yaw: (b.yaw ?? entry.yaw) + drift(b.obj, lf)});
  if (tail >= 0) {
    const go = change(b, beats[0], tail, LOOP_FRAMES), oe = resolve(beats[0], true);
    layers[layers.length - 1].at = go.out;
    layers.push({key: 'loop', Obj: oe.Obj, at: go.inn, local: 0, yaw: beats[0].yaw ?? oe.yaw}); // held on its first frame, which is the next one to play
  }
  const flat = look === '2d';
  const words = (bt: ReelBeat) => (SCENE_BEATS[bt.obj]?.ownWords ? '' : bt.cap);
  let set: SetColours | undefined, ground: React.ReactNode;
  // a beat with the user's own picture keeps the picture's real colours: while it is on screen the lines are drawn in the colour directly
  const ownColours = layers.some((l) => SCENE_BEATS[beats[Number(l.key.replace(/\D/g, ''))].obj]?.ownColours);
  const tint = color && !solid && ownColours ? color : undefined;
  let stage: React.ReactNode = null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sound_}
      {stage ?? <WireStage solid={solid} set={set} ground={ground} color={set?.ink ?? color} color2={color2} flat={flat} font={ff} tint={tint} {...(flat ? {cam: [0, 1.7, 52] as [number, number, number], look: [0, 1.7, 0] as [number, number, number], fov: 11} : {})}>
        {layers.map((l) => (
          <group key={l.key} position={[l.at[0], l.at[1], 0]} rotation={[0, flat ? 0 : l.yaw, 0]}>
            <ShiftCtx.Provider value={l.at[0]}><l.Obj f={l.local} /></ShiftCtx.Provider>
          </group>
        ))}
      </WireStage>}
      {color && !solid && !tint ? <AbsoluteFill style={{background: color, mixBlendMode: 'multiply'}} /> : null}
      <div style={{opacity: tail < 0 ? 1 : tween(tail, 0, 5, 1, 0)}}>
        <Cap lf={lf} len={len} text={words(b)} sub={b.sub} font={ff} hi={b.hi} accent={set?.hi ?? color} accent2={set ? undefined : color2} first={idx === 0} last={idx === beats.length - 1 && !endCard} />
      </div>
      {tail >= 0 ? <div style={{opacity: tween(tail, 6, LOOP_FRAMES, 0, 1)}}><Cap lf={0} len={DEFAULT_BEAT} text={words(beats[0])} sub={beats[0].sub} font={ff} hi={beats[0].hi} accent={set?.hi ?? color} accent2={set ? undefined : color2} first /></div> : null}
    </AbsoluteFill>
  );
};
