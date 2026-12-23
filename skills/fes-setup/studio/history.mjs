// Forever Evolving Skill: the variation guard's memory. Reels that look alike get treated as template content, so each one must differ.
//   node history.mjs add [file]   record the reel in reel.json (objects in order, first caption, sounds, music, and the video file)
//   node history.mjs last         print the last five reels, to check a new plan against
// `node fes.mjs plan` and `node fes.mjs make` run these for you.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, '.fes', 'history.jsonl');
const [cmd, video] = process.argv.slice(2);
if (cmd === 'add') {
  const r = JSON.parse(fs.readFileSync(path.join(here, 'reel.json'), 'utf8'));
  const row = {at: new Date().toISOString().slice(0, 10), objects: r.beats.map((b) => b.obj), opens: r.beats[0]?.cap ?? '', sounds: r.beats.map((b) => b.sfx).filter(Boolean), music: r.music || 'none', style: r.style ?? 'wire', look: r.look ?? '3d', ...(video ? {file: video} : {})};
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.appendFileSync(file, JSON.stringify(row) + '\n');
  console.log('recorded');
} else if (cmd === 'last') {
  let rows = []; try { rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).slice(-5); } catch { /* none yet */ }
  if (!rows.length) console.log('No earlier reels. Anything goes.');
  for (const r of rows) { const j = JSON.parse(r); console.log(`${j.at}  opens with ${j.objects[0]} "${j.opens}"  |  ${j.objects.join(' > ')}  |  music ${j.music ?? 'none'}`); }
} else { console.error('usage: node history.mjs add [file] | last'); process.exit(2); }
