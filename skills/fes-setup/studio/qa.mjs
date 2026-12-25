// Forever Evolving Skill: the automatic check every reel gets before the user sees it.
//   node qa.mjs <video file>          (`node fes.mjs make` runs this for you on every new reel)
// Checks: length, an empty first frame, blank frames, anything frozen for 2 s or more, whether sound is present and how loud,
// (on a black background) whether the picture stays inside the platform safe box, and whether the end flows back into the start. One line per check, then a verdict.
// It reads the video with the small ffmpeg that Remotion installs, so nothing extra is needed.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ffmpeg, toolProblem} from './ffmpeg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) { console.log('[fix] say which video to check: node qa.mjs <video file>'); process.exit(1); }
const file = path.resolve(here, process.argv[2]);
if (!fs.existsSync(file)) { console.log(`[fix] there is no video at ${process.argv[2]}`); process.exit(1); }
const run = (args) => ffmpeg(here, ['-hide_banner', '-loglevel', 'info', ...args]);
const lines = []; let fixes = 0;
const ok = (m) => lines.push(`[ok]   ${m}`), fix = (m) => { fixes++; lines.push(`[fix]  ${m}`); }, note = (m) => lines.push(`[note] ${m}`);

const info = String(run(['-i', file]).stderr);
const dm = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
const dur = dm ? +dm[1] * 3600 + +dm[2] * 60 + +dm[3] : 0;
const fps = +(info.match(/([\d.]+) fps/) || [])[1] || 30;
const hasAudio = /Stream #.*Audio/.test(info);
if (!dur) { console.log(`[fix] ${toolProblem(here) ?? 'the file is not a readable video'}`); process.exit(1); }
dur < 8 || dur > 30.5 ? note(`length ${dur.toFixed(1)} s (the target is 8 to 30 s)`) : ok(`length ${dur.toFixed(1)} s`);

// every frame, tiny and grey: 108 x 192, one byte a pixel
const W = 108, H = 192, K = 10; //                     K = scale back to a 1080-wide frame
const raw = run(['-i', file, '-an', '-vf', `scale=${W}:${H}`, '-pix_fmt', 'gray', '-f', 'image2pipe', '-vcodec', 'rawvideo', '-']).stdout;
const n = Math.floor(raw.length / (W * H));
if (!n) { console.log('[fix] could not read the picture'); process.exit(1); }
const at = (f, x, y) => raw[f * W * H + y * W + x];
const maxOf = (f) => { let m = 0; for (let i = f * W * H, e = i + W * H; i < e; i++) if (raw[i] > m) m = raw[i]; return m; };
let reel = {}; try { reel = JSON.parse(fs.readFileSync(path.join(here, 'reel.json'), 'utf8')); } catch { /* no reel.json: check the picture alone */ }
const beats = Array.isArray(reel.beats) ? reel.beats : [], place = reel.style === 'solid' && beats.some((b) => ['Counter', 'Street', 'Room', 'Shop', 'Bouquet', 'Delivery', 'Burger', 'Sofa', 'Airport', 'Ride', 'Meter'].includes(b.obj));
const sec = (f) => (f / fps).toFixed(1);

/** in a place the wall is never dark: something must stand out against it, above the floor */
const spread = (f) => { let a = 255, b = 0; for (let y = 0; y < 85; y++) for (let x = 4; x < 104; x++) { const v = at(f, x, y); if (v < a) a = v; if (v > b) b = v; } return b - a; };
(place ? spread(0) < 40 : maxOf(0) < 90) ? fix('the first frame is empty or nearly black: the subject must be on screen from frame 0') : ok('the first frame shows the subject');

const blank = []; for (let f = 0; f < n; f++) if (place ? spread(f) < 25 : maxOf(f) < 45) blank.push(f);
blank.length ? fix(`${blank.length} blank frame(s), first at ${sec(blank[0])} s`) : ok('no blank frames');

let still = 0, worst = 0, worstAt = 0;
for (let f = 1; f < n; f++) {
  let d = 0; for (let i = 0; i < W * H; i++) d += Math.abs(raw[f * W * H + i] - raw[(f - 1) * W * H + i]);
  if (d / (W * H) < 0.02) { still++; if (still > worst) { worst = still; worstAt = f - still; } } else still = 0;
}
worst >= fps * 2 ? fix(`nothing moves for ${(worst / fps).toFixed(1)} s from ${sec(worstAt)} s`) : ok('nothing sits still for 2 s');

// safe box: measured against a dark background (black in the line looks, deep navy in the solid look)
let cornersDark = true; for (const f of [0, Math.floor(n / 2), n - 1]) for (const [x, y] of [[1, 1], [W - 2, 1], [1, H - 2], [W - 2, H - 2]]) if (at(f, x, y) > 60) cornersDark = false;
if (place) { /* a place fills the whole picture on purpose; its sign, objects and words have fixed spots inside the box */ }
else if (!cornersDark) note('safe box not checked (the background is not dark); look at the sketchboard instead');
else {
  // skip the first frames of each beat: objects cross the edges on purpose while they scroll in and out
  const moving = new Set();
  let t = 0; for (const b of [...beats, {}]) { for (let k = 0; k < 14; k++) moving.add(t + k); t += b.frames ?? 66; } // the empty one is the scroll that closes the loop
  let x1 = W, x2 = 0, y1 = H, y2 = 0;
  for (let f = 0; f < n; f += 2) if (!moving.has(f) && !moving.has(f + 1)) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(f, x, y) > 110) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  const b = [x1 * K, (x2 + 1) * K, y1 * K, (y2 + 1) * K];
  b[2] < 250 || b[3] > 1290 || b[0] < 40 || b[1] > 1000
    ? note(`the picture reaches x ${b[0]}-${b[1]}, y ${b[2]}-${b[3]}; the safe box is x 65-960, y 290-1248`)
    : ok('subject and captions stay inside the safe box');
}

if (beats.length > 1 && reel.loop !== false && !reel.endCard) {
  let d = 0; for (let i = 0; i < W * H; i++) d += Math.abs(raw[(n - 1) * W * H + i] - raw[i]);
  d / (W * H) < 3 ? ok('the end flows back into the start') : note('the last picture is not the first one, so the loop shows a jump');
}

if (!hasAudio) note('no sound track (fine for a captions-only reel; "sound": true adds effects)');
else {
  const wavb = run(['-i', file, '-vn', '-ac', '1', '-ar', '22050', '-acodec', 'pcm_s16le', '-f', 'wav', '-']).stdout;
  const dataAt = wavb.indexOf('data');
  const pcm = Buffer.from(wavb.subarray(dataAt < 0 ? 44 : dataAt + 8)); //  a fresh buffer, so the 16-bit view is aligned
  const s = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  let peak = 0, sum = 0; for (let i = 0; i < s.length; i++) { const v = Math.abs(s[i]) / 32768; if (v > peak) peak = v; sum += v * v; }
  const db = (v) => (v > 0 ? 20 * Math.log10(v) : -99);
  const p = db(peak), r = db(Math.sqrt(sum / Math.max(1, s.length)));
  if (p < -50) note('the sound track is silent');
  else if (p > -0.2) fix(`the sound clips (peak ${p.toFixed(1)} dB); lower the volume`);
  else if (p < -20) note(`the sound is very quiet (peak ${p.toFixed(1)} dB); raise "sfxVolume" or the voice volume`);
  else ok(`sound present: peak ${p.toFixed(1)} dB, average ${r.toFixed(1)} dB`);
}

for (const l of lines) console.log(l);
console.log(fixes ? `${fixes} thing(s) to fix before showing it` : 'PASS: ready to show');
process.exit(fixes ? 1 : 0);
