// Forever Evolving Skill: the caption font that ships with the skill. Inter (SIL Open Font License, see public/fonts/Inter-OFL.txt)
// covers Latin, Greek and Cyrillic, so captions in Greek or Russian look the same as English ones. Loaded from the project
// folder, so nothing is fetched from the internet.
import {continueRender, delayRender, staticFile} from 'remotion';

export const CAPTION_FONT = 'FES Inter';
let started = false;
export const loadCaptionFont = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('caption font');
  const face = new FontFace(CAPTION_FONT, `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'});
  face.load().then((f) => { (document.fonts as unknown as {add: (x: FontFace) => void}).add(f); continueRender(handle); }).catch(() => continueRender(handle)); // a missing file falls back to the system font
};
