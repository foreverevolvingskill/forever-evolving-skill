// Forever Evolving Skill: render the preview sheet (up to 4 frames in one image).
//   node frames.mjs [reel.json] [scale=0.5]
// Writes out/frames/sheet.png: one numbered image with a frame from every beat (up to six). The number on a frame is the beat number.
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const [propsArg = 'reel.json', scaleArg = '0.5'] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(path.resolve(here, propsArg), 'utf8'));
const beats = inputProps.beats ?? [];
if (!beats.length) { console.error('reel.json has no beats'); process.exit(2); }
if (beats.length > 6) console.error(`note: the sheet shows the first 6 of ${beats.length} beats; 4 to 6 beats is the target`);
const starts = []; let s = 0;
for (const b of beats) { starts.push(s); s += b.frames ?? 66; }
const picks = beats.slice(0, 6).map((_, i) => i);
const outDir = path.join(here, 'out', 'frames');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.ts'), publicDir: path.join(here, 'public')});
const chromiumOptions = {gl: process.env.REMOTION_GL || 'angle'};
const browser = await openBrowser('chrome', {chromiumOptions});
const list = [...new Set(picks)];
const reel = await selectComposition({serveUrl, id: 'Reel', inputProps, puppeteerInstance: browser, logLevel: 'error', onBrowserLog: () => undefined});
const imgs = [];
for (const i of list) {
  const frame = starts[i] + Math.round((beats[i].frames ?? 66) * 0.55);
  const tmp = path.join(outDir, `_f${i}.png`);
  await renderStill({serveUrl, composition: reel, frame, output: tmp, inputProps, scale: 0.5, puppeteerInstance: browser, chromiumOptions, logLevel: 'error', onBrowserLog: () => undefined});
  imgs.push('data:image/png;base64,' + fs.readFileSync(tmp).toString('base64'));
  fs.rmSync(tmp);
}
const sheetProps = {imgs};
const sheet = await selectComposition({serveUrl, id: 'Sheet', inputProps: sheetProps, puppeteerInstance: browser, logLevel: 'error', onBrowserLog: () => undefined});
const output = path.join(outDir, 'sheet.png');
await renderStill({serveUrl, composition: sheet, frame: 0, output, inputProps: sheetProps, scale: parseFloat(scaleArg), puppeteerInstance: browser, chromiumOptions, logLevel: 'error', onBrowserLog: () => undefined});
console.log(output);
list.forEach((i) => console.log(`  ${i + 1}: ${beats[i].cap}`));
await browser.close({silent: true});
