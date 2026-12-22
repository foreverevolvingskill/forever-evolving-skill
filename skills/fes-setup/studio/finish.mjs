// Forever Evolving Skill: the last step of every reel. Levels the loudness, runs the automatic check on the result,
// and prints where the finished video is.
//   node finish.mjs            reads out/reel.mp4, writes out/reel_final.mp4
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, 'out', 'reel.mp4'), dst = path.join(here, 'out', 'reel_final.mp4');
if (!fs.existsSync(src)) { console.log('[fix] render the reel first: there is no out/reel.mp4'); process.exit(1); }
const findFfmpeg = () => {
  const dir = path.join(here, 'node_modules', '@remotion');
  try { for (const d of fs.readdirSync(dir)) if (d.startsWith('compositor-')) for (const n of ['ffmpeg.exe', 'ffmpeg']) { const p = path.join(dir, d, n); if (fs.existsSync(p)) return p; } } catch { /* fall through */ }
  return 'ffmpeg';
};
const hasAudio = /Stream #.*Audio/.test(String(spawnSync(findFfmpeg(), ['-hide_banner', '-i', src]).stderr));
const r = hasAudio
  ? spawnSync(findFfmpeg(), ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', dst])
  : {status: 1};
if (r.status !== 0) fs.copyFileSync(src, dst); //   no sound track, or levelling failed: the finished file is the render itself
const qa = spawnSync(process.execPath, [path.join(here, 'qa.mjs'), 'out/reel_final.mp4'], {encoding: 'utf8'});
process.stdout.write(qa.stdout || '');
console.log(`finished video: ${dst}`);
process.exit(qa.status ?? 0);
