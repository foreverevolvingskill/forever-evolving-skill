// Forever Evolving Skill: the caption font that ships with the skill. Inter (SIL Open Font License, see public/fonts/Inter-OFL.txt)
// covers Latin, Greek and Cyrillic, so captions in Greek or Russian look the same as English ones. Every font is read from this
// computer, so no render needs the internet.
import {continueRender, delayRender, staticFile} from 'remotion';

export const CAPTION_FONT = 'FES Inter';
/** every font file being loaded; captions wait for all of them before they measure text */
export const fontLoads: Promise<unknown>[] = [];
/** load one font file from this computer and hold the render until it is ready (a missing file falls back to the next font) */
export const loadFace = (family: string, url: string, descriptors: FontFaceDescriptors) => {
  if (typeof document === 'undefined') return;
  const handle = delayRender(`font ${family}`);
  const face = new FontFace(family, `url(${url})`, descriptors);
  fontLoads.push(face.load().then((f) => { (document.fonts as unknown as {add: (x: FontFace) => void}).add(f); }).catch(() => undefined).then(() => continueRender(handle)));
};
let started = false;
export const loadCaptionFont = () => {
  if (started) return;
  started = true;
  loadFace(CAPTION_FONT, staticFile('fonts/Inter.ttf'), {weight: '100 900'});
};
