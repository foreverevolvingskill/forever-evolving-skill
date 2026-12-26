// Forever Evolving Skill: make the finished video. Renders reel.json, levels the sound, checks the result, and saves it under
// its own name in out/, so an earlier reel is never overwritten.
//   node finish.mjs            (`node fes.mjs make` runs this for you)
// It works on a fresh temporary file every time and only gives the video its name once the render AND the check have passed.
// If the render fails it tries once more, quietly; if that fails too it says so and stops. It can never report on an old video.
// If the render stands still, for example because the laptop slept, it is begun again by itself (patient.mjs).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ffmpeg, toolProblem} from './ffmpeg.mjs';
import {patient, STUCK} from './patient.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const rel = (p) => path.relative(here, p).split(path.sep).join('/');
const fail = (msg, detail = '') => { console.log(`[fix] ${msg}`); if (detail) console.log(detail); process.exit(1); };
const started = Date.now();

const reelPath = path.join(here, 'reel.json');
let reel;
try { reel = JSON.parse(fs.readFileSync(reelPath, 'utf8')); } catch (e) { fail('reel.json is missing or is not valid JSON', String(e.message || e)); }
if (!Array.isArray(reel.beats) || !reel.beats.length) fail('reel.json has no beats');

const out = path.join(here, 'out'), work = path.join(out, '.work');
fs.rmSync(work, {recursive: true, force: true}); //          nothing left over from an earlier try can be picked up
fs.mkdirSync(work, {recursive: true});
const raw = path.join(work, 'render.mp4'), levelled = path.join(work, 'levelled.mp4');

// The video engine keeps its working files in the system temp folder. On Windows a render once failed because that working
// folder vanished half way through, so there the first try gets a private temp folder inside the studio that nothing else on the
// computer touches. A second try, on any system, uses the normal temp folder.
const tmpRoot = path.join(here, '.fes', 'tmp');
const sweep = (p) => { try { fs.rmSync(p, {recursive: true, force: true, maxRetries: 3, retryDelay: 200}); } catch { /* the browser may still hold a file for a moment; the next run clears it */ } };
sweep(tmpRoot);
const cli = path.join(here, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
if (!fs.existsSync(cli)) fail('the video maker is not installed yet: run setup first');
const broken = toolProblem(here); //                           known before the render, not two minutes after it
if (broken) { fs.rmSync(work, {recursive: true, force: true}); fail(broken); }
let restarts = 0;
const render = async (privateTemp) => {
  let env = process.env;
  if (privateTemp) { const tmp = path.join(tmpRoot, String(Date.now())); fs.mkdirSync(tmp, {recursive: true}); env = {...process.env, TEMP: tmp, TMP: tmp}; }
  fs.rmSync(raw, {force: true});
  const args = [cli, 'render', 'src/index.ts', 'Reel', raw, '--props=reel.json', '--log=error'];
  if (process.env.REMOTION_GL) args.push(`--gl=${process.env.REMOTION_GL}`);
  const r = await patient(process.execPath, args, {cwd: here, env});
  restarts += r.restarts;
  const ok = r.status === 0 && fs.existsSync(raw) && fs.statSync(raw).size > 1000;
  return {ok, stuck: r.stuck, log: `${r.stdout || ''}\n${r.stderr || ''}`};
};
let r = await render(process.platform === 'win32');
let tries = 1;
if (!r.ok && !r.stuck) { tries = 2; r = await render(false); } //              one quiet second try
sweep(tmpRoot);
if (r.stuck) { fs.rmSync(work, {recursive: true, force: true}); fail(STUCK); }
if (!r.ok) {
  const tail = r.log.split(/\r?\n/).filter((l) => l.trim() && !/^Rendered \d+\/\d+/.test(l.trim())).slice(0, 8).join('\n');
  fs.rmSync(work, {recursive: true, force: true});
  fail('the video could not be made (tried twice). No video was saved.', tail);
}
// the file we go on with must be the one just made from this reel.json
const made = fs.statSync(raw).mtimeMs;
if (made < fs.statSync(reelPath).mtimeMs - 1000 || made < started - 1000) { fs.rmSync(work, {recursive: true, force: true}); fail('the rendered video is older than reel.json, so it is not this reel. No video was saved.'); }

const hasAudio = /Stream #.*Audio/.test(String(ffmpeg(here, ['-hide_banner', '-i', raw]).stderr));
const lev = hasAudio
  ? ffmpeg(here, ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', levelled])
  : {status: 1};
if (lev.status !== 0 || !fs.existsSync(levelled)) fs.copyFileSync(raw, levelled); //   no sound track, or levelling failed: go on with the render itself

// the check prints its verdict last. On some computers a finished check is slow to close, so go on as soon as the verdict is there.
const qa = await new Promise((done) => {
  const c = spawn(process.execPath, [path.join(here, 'qa.mjs'), levelled], {stdio: ['ignore', 'pipe', 'inherit']});
  let stdout = '', wait = null;
  const verdict = () => (/^PASS: ready to show/m.test(stdout) ? 0 : /^\d+ thing\(s\) to fix/m.test(stdout) ? 1 : null);
  c.stdout.setEncoding('utf8');
  c.stdout.on('data', (d) => { stdout += d; if (verdict() !== null && !wait) wait = setTimeout(() => { c.kill(); done({status: verdict(), stdout}); }, 2000); });
  c.on('close', (code) => { clearTimeout(wait); done({status: verdict() ?? (code || 1), stdout}); });
});
process.stdout.write(qa.stdout || '');
if (qa.status !== 0) { console.log(`[fix] the check did not pass, so no video was saved. The try is at ${rel(levelled)} if you want to look.`); process.exit(1); }

// its own name: a short slug from the idea, the date and a counter. Nothing in out/ is ever replaced.
const slug = (String(reel.title || reel.beats[0]?.cap || 'reel').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/, '')) || 'reel';
const day = new Date(); const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
let n = 1; while (fs.existsSync(path.join(out, `${slug}-${date}-${n}.mp4`)) || fs.existsSync(path.join(out, `${slug}-${date}-${n}.json`))) n++;
const video = path.join(out, `${slug}-${date}-${n}.mp4`);
fs.renameSync(levelled, video);
fs.copyFileSync(reelPath, path.join(out, `${slug}-${date}-${n}.json`)); //   the recipe of this reel, next to it
fs.rmSync(work, {recursive: true, force: true});
if (tries > 1) console.log('[note] the first render try failed and the second worked');
if (restarts) console.log('[note] the render stood still, probably because the computer slept, so it was started again');
console.log(`finished video: ${rel(video)}`);
