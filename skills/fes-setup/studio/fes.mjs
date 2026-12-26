// Forever Evolving Skill: the one command for every stage. Each stage does all of its own work and prints one short block.
//   node fes.mjs setup [--color <name or #hex>] [--look lines|solid|flat]    install the studio and make the first preview
//   node fes.mjs plan [word ...]        start a reel: your settings, your last reels, and ready objects for every word
//   node fes.mjs sheet                  check reel.json and draw the sketchboard
//   node fes.mjs make                   render, level the sound, check, and save the video under its own name
//   node fes.mjs voice <audio file>     put a recording under the reel and fit the scenes to its length
//   node fes.mjs status                 version, what is set up, where the last video is
// The bar shows the stage, and the clock counts only the time the computer worked, not the time you spent deciding.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {engineDir, ffmpeg, system, toolProblem} from './ffmpeg.mjs';
import {patient, STUCK} from './patient.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(here, ...p);
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n'); };
const VERSION = readJson(at('package.json'))?.version ?? '0.0.0';
const PREMIUM = fs.existsSync(at('signal.mjs')); //         the free edition ships without the brand kit, the AI voice and the record
const [cmd, ...rest] = process.argv.slice(2);
const flag = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };
const words = () => { const out = []; for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) i++; else out.push(rest[i]); } return out; };
const say = (line) => console.log(line);
const stop = (msg) => { say(`[fix] ${msg}`); process.exit(1); };

// ---------- the progress line: FES, a bar, the stage, this stage's time and the total working time
const progFile = at('.fes', 'progress.json');
const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const t0 = Date.now();
const GOLD = '\x1b[38;2;240;185;58m', DIM = '\x1b[38;2;60;80;110m', OFF = '\x1b[0m';
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
/** print the bar for stage n of total; `since` is when this stage began. Returns the working time so far. */
const bar = (job, n, total, label, since = t0) => {
  let st = readJson(progFile);
  if (!st || st.job !== job || n === 1 || st.finished) st = {job, total, work: 0, stages: {}};
  const took = Date.now() - since;
  st.work += took; st.stages[label] = (st.stages[label] ?? 0) + took; st.finished = n >= total;
  writeJson(progFile, st);
  const W = 12, fill = Math.round((Math.min(n, total) / total) * W);
  const full = '█'.repeat(fill), empty = '░'.repeat(W - fill);
  const tail = `${n}/${total} ${label} · ${clock(took)}${st.work - took > 500 ? ` · total ${clock(st.work)}` : ''}`;
  say(tty ? `${GOLD}FES ${full}${DIM}${empty}${OFF} ${tail}` : `FES ${full}${empty} ${tail}`);
  return st.work;
};

// ---------- small helpers
const run = (file, args = [], opts = {}) => spawnSync(process.execPath, [at(file), ...args], {cwd: here, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts});
const ready = () => Boolean(readJson(at('.fes', 'ready.json')));
/** is the installed engine the one for this kind of computer? A studio folder copied from a PC to a Mac holds the wrong one. */
const engineFits = () => { const was = readJson(at('.fes', 'ready.json'))?.system ?? readJson(at('.fes', 'setup.json'))?.system; return Boolean(engineDir(here)) && (!was || was === system()); };
const needReady = () => {
  if (!ready()) stop('the studio is not set up yet (or setup was cut off). Run: node fes.mjs setup');
  if (!engineFits()) stop('this studio was set up on another kind of computer, so its video engine does not run here. Your reels and settings are fine. Run: node fes.mjs setup');
};
/** draw or render with the graphics path that worked in setup */
const graphics = (gl = readJson(at('.fes', 'ready.json'))?.gl) => (gl && !process.env.REMOTION_GL ? {env: {...process.env, REMOTION_GL: gl}} : {});
// draw the numbered frames. It says nothing while it works, so it only counts as stuck when nothing comes for 3 minutes after the computer slept.
const draw = async (opts) => { const f = await patient(process.execPath, [at('frames.mjs')], {cwd: here, afterSleep: 180, quiet: Infinity, ...opts}); if (f.stuck) stop(STUCK); return f; };
const COLOURS = {white: '#F4F7FF', 'ice white': '#F4F7FF', gold: '#F0B93A', blue: '#39A0FF', 'neon blue': '#39A0FF', pink: '#FF4FA3', 'hot pink': '#FF4FA3', orange: '#FF8A1F', green: '#3DDC84', red: '#FF4D4D', purple: '#A78BFA'};
const colour = (v) => (v ? COLOURS[String(v).toLowerCase().trim()] ?? String(v).trim() : undefined);
const LOOKS = {lines: {style: 'wire', look: '3d'}, solid: {style: 'solid', look: '3d'}, flat: {style: 'wire', look: '2d'}};
const lookName = (p) => (p?.style === 'solid' ? 'solid 3D' : p?.look === '2d' ? 'flat 2D' : 'glowing lines');
const lastRows = (n = 5) => { try { return fs.readFileSync(at('.fes', 'history.jsonl'), 'utf8').split('\n').filter(Boolean).slice(-n).map((l) => JSON.parse(l)); } catch { return []; } };
const seconds = (file) => { const m = String(ffmpeg(here, ['-hide_banner', '-i', file]).stderr).match(/Duration: (\d+):(\d+):([\d.]+)/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; };

/** write the user's choices. Only what was asked for changes; nothing they set earlier is lost. */
const saveChoices = () => {
  const c = colour(flag('color') ?? flag('colour')), l = LOOKS[String(flag('look') ?? '').toLowerCase()];
  if (flag('look') && !l) stop('the look is one of: lines, solid, flat');
  const profile = readJson(at('profile.json')) ?? {level: 'beginner'};
  if (PREMIUM) {
    Object.assign(profile, l ?? (profile.style ? {} : LOOKS.lines));
    const brand = readJson(at('brand.json')) ?? {accent: '#F0B93A', font: 'poppins', tone: 'friendly', highlight: true};
    if (c) brand.accent = c;
    writeJson(at('brand.json'), brand);
  } else profile.color = c ?? profile.color ?? COLOURS.white;
  writeJson(at('profile.json'), profile);
};

/** read reel.json, fill in what the user already chose (colour, look, font, sound, music) and report anything that would not draw */
const loadReel = async () => {
  const reel = readJson(at('reel.json'));
  if (!reel) stop('reel.json is missing or is not valid JSON');
  if (!Array.isArray(reel.beats) || !reel.beats.length) stop('reel.json has no beats');
  const profile = readJson(at('profile.json')) ?? {}, brand = PREMIUM ? readJson(at('brand.json')) ?? {} : {};
  const before = JSON.stringify(reel);
  if (PREMIUM) {
    reel.style ??= profile.style ?? 'wire'; reel.look ??= profile.look ?? '3d';
    if (brand.accent) reel.color ??= brand.accent;
    if (brand.accent2) reel.color2 ??= brand.accent2;
    if (brand.font) reel.font ??= brand.font;
  } else if (profile.color) reel.color ??= profile.color;
  reel.sound ??= true;
  const {MUSIC, pickMusic} = await import(pathToFileURL(at('music.mjs')).href);
  if (reel.music === undefined) reel.music = pickMusic(reel, lastRows(12).map((r) => r.music)); // it fits what the reel is about and differs from the last reels
  if (JSON.stringify(reel) !== before) writeJson(at('reel.json'), reel);
  const {exists, moveProblem, sceneProblem} = await import(pathToFileURL(at('objects.mjs')).href);
  const {GOODS} = await import(pathToFileURL(at('src', 'kit', 'scene-rules.mjs')).href);
  const fixes = [], notes = [];
  if (reel.beats.length > 6) notes.push(`${reel.beats.length} beats: 4 to 6 is the target, and the sketchboard shows the first 6`);
  reel.beats.forEach((b, i) => {
    if (!exists(b.obj)) fixes.push(`beat ${i + 1}: there is no object called "${b.obj}". Find one with: node fes.mjs plan <word>`);
    else if (moveProblem(b.obj, b.move)) fixes.push(`beat ${i + 1}: ${moveProblem(b.obj, b.move)}`);
    else if (sceneProblem(b)) fixes.push(`beat ${i + 1}: ${sceneProblem(b)}`);
    if (['Shop', 'Delivery', 'Order'].includes(b.obj)) for (const t of [b.show ?? []].flat().map(String)) { //  the little scenes: flowers, a burger, a sofa, a taxi, or ready objects
      if (!(t in GOODS) && !exists(t)) fixes.push(`beat ${i + 1}: there is no object called "${t}". Find one with: node fes.mjs plan <word>`);
      else if (reel.style !== 'solid' && t.startsWith('model:')) fixes.push(`beat ${i + 1}: in the glowing-line look ${b.obj} draws icons, and "${t}" is a 3D prop. Pick an icon with: node fes.mjs plan ${t.slice(6)}`);
    }
    const cap = String(b.cap ?? '');
    if (!cap.trim()) fixes.push(`beat ${i + 1}: the caption is empty`);
    else if (cap.length > 40) fixes.push(`beat ${i + 1}: the caption "${cap}" is too long to read in two seconds. Use 1 to 3 words.`);
    else if (cap.trim().split(/\s+/).length > 4 || cap.length > 26) notes.push(`beat ${i + 1}: "${cap}" is long for a caption; 1 to 3 words reads best`);
    if (b.sub && String(b.sub).length > 34) notes.push(`beat ${i + 1}: the small line is long and will be shown smaller`);
    if (b.hi && !cap.toLowerCase().includes(String(b.hi).toLowerCase())) notes.push(`beat ${i + 1}: the highlighted word "${b.hi}" is not in the caption`);
  });
  if (reel.audio && !fs.existsSync(at('public', reel.audio))) fixes.push(`the sound file public/${reel.audio} is not there`);
  if (reel.music && reel.music !== 'none' && !MUSIC.includes(reel.music)) fixes.push(`the music is one of: ${MUSIC.join(', ')}, or "none"`);
  for (const n of notes) say(`[note] ${n}`);
  if (fixes.length) { for (const f of fixes) say(`[fix] ${f}`); process.exit(1); }
  return reel;
};

/** spread `total` frames over the beats in the shape they already have (each beat at least 1.5 s) */
const fitBeats = (reel, total) => {
  const now = reel.beats.map((b) => b.frames ?? 66), sum = now.reduce((a, b) => a + b, 0);
  let left = total;
  reel.beats.forEach((b, i) => { const f = i === reel.beats.length - 1 ? left : Math.max(45, Math.round((now[i] / sum) * total)); b.frames = Math.max(45, f); left -= b.frames; });
};
const useAudio = (file, label) => {
  const reel = readJson(at('reel.json'));
  if (!reel?.beats?.length) stop('write the beats in reel.json first');
  const secs = seconds(at('public', file));
  if (!secs) stop(toolProblem(here) ?? 'that file is not a sound the studio can read. Use an mp3, m4a or wav.');
  if (secs > 60) stop(`the recording is ${Math.round(secs)} seconds long. A reel is 8 to 30 seconds: use a shorter one.`);
  reel.audio = file;
  fitBeats(reel, Math.ceil(secs * 30) + (reel.loop === false || reel.beats.length < 2 ? 12 : 0)); // the 12 frames that close the loop come after the voice
  writeJson(at('reel.json'), reel);
  say(`${label}: ${secs.toFixed(1)} s, now under the reel. The scenes were stretched to end with it.`);
  if (secs > 30) say('[note] over 30 seconds is long for a reel');
};

// ================================================================================================= stages
if (cmd === 'setup') {
  // Run from inside the skill: copy the studio into the user's folder first, then carry on there.
  if (path.basename(here) !== 'fes-studio') {
    const dest = path.resolve(process.cwd(), 'fes-studio');
    if (dest.startsWith(here + path.sep)) stop('run this from your own project folder, not from inside the skill');
    // An existing studio is left as it is (bringing it up to date is /update-skill's job). A copy that was cut off is done again.
    const copied = path.join(dest, '.fes', 'copied.json');
    if (!fs.existsSync(copied)) {
      const keep = new Set(['node_modules', 'package-lock.json', 'out', '.fes', '.env', 'elevenlabs-key.txt', 'profile.json', 'brand.json', 'consent.json']);
      const mine = (p) => { const r = path.relative(here, p).split(path.sep).join('/'); return r === 'reel.json' || r.startsWith('src/my') || r.startsWith('learned'); };
      fs.cpSync(here, dest, {recursive: true, force: true, filter: (src) => !keep.has(path.basename(src)) && !(mine(src) && fs.existsSync(path.join(dest, path.relative(here, src))) && fs.statSync(src).isFile())});
      writeJson(copied, {version: VERSION});
    }
    const r = spawnSync(process.execPath, [path.join(dest, 'fes.mjs'), 'setup', ...rest], {stdio: 'inherit'});
    process.exit(r.status ?? 1);
  }
  if (parseInt(process.versions.node, 10) < 18) stop(`Node.js ${process.versions.node} is too old. Install the LTS version from nodejs.org, then run this again.`);
  if (process.platform === 'win32' && process.arch !== 'x64') stop('the video engine does not run on this computer: on Windows it needs an Intel or AMD chip and the Node.js file that ends in x64.msi. Laptops with an ARM chip (Snapdragon) are not supported.');
  if (ready() && engineFits() && readJson(at('.fes', 'ready.json')).version === VERSION) {
    if (flag('color') || flag('colour') || flag('look')) { saveChoices(); say('Saved. Your next reel uses it.'); } else say(`The studio is already set up (version ${VERSION}).`);
    process.exit(0);
  }
  let done = readJson(at('.fes', 'setup.json')) ?? {}; //     so a run that was cut off carries on where it stopped
  if ((ready() || done.installed) && !engineFits()) { //       the folder came from another computer: only the engine is replaced
    say('Installing the video engine for this computer. Your reels and settings stay as they are.');
    const old = at('node_modules');
    if (fs.lstatSync(old, {throwIfNoEntry: false})?.isSymbolicLink()) fs.unlinkSync(old); else fs.rmSync(old, {recursive: true, force: true, maxRetries: 3, retryDelay: 200});
    for (const f of [at('package-lock.json'), at('.fes', 'ready.json'), at('.fes', 'setup.json')]) fs.rmSync(f, {force: true});
    done = {};
  }
  const mark = (k) => { done[k] = true; done.system = system(); writeJson(at('.fes', 'setup.json'), done); };
  const TOTAL = 4;
  let since = Date.now();
  // 1 install
  if (!done.installed || !fs.existsSync(at('node_modules', 'remotion'))) {
    const npm = () => spawnSync('npm install --no-audit --no-fund --loglevel=error', {cwd: here, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
    let r = npm(); if (r.status !== 0) r = npm(); //            one quiet second try
    if (r.status !== 0 || !fs.existsSync(at('node_modules', 'remotion')) || !engineDir(here)) stop(`the install did not finish. Check the internet connection, then run the same command again.\n${String(r.stderr || r.stdout || '').trim().split(/\r?\n/).slice(-4).join('\n')}`);
    mark('installed');
  }
  bar('setup', 1, TOTAL, 'installed', since); since = Date.now();
  // 2 sounds and choices
  if (!fs.existsSync(at('public', 'sfx', 'whoosh.wav'))) { const r = run('sound.mjs'); if (r.status !== 0) stop(`the sound effects could not be made.\n${r.stderr}`); }
  saveChoices();
  bar('setup', 2, TOTAL, 'sounds made', since); since = Date.now();
  // 3 check
  const c = run('check.mjs');
  if (c.status !== 0) { process.stdout.write(c.stdout); process.exit(1); }
  bar('setup', 3, TOTAL, 'checked', since); since = Date.now();
  // 4 the first preview, in their look and colour (the first run downloads a small browser, once)
  const sample = readJson(at('reel.json'));
  if (sample && !fs.existsSync(at('.fes', 'history.jsonl'))) {
    const profile = readJson(at('profile.json')) ?? {}, brand = readJson(at('brand.json')) ?? {};
    for (const k of ['style', 'look', 'color', 'color2', 'font']) delete sample[k];
    Object.assign(sample, PREMIUM ? {style: profile.style, look: profile.look, color: brand.accent, font: brand.font} : {color: profile.color});
    writeJson(at('reel.json'), sample);
  }
  let gl = readJson(at('.fes', 'ready.json'))?.gl;
  let f = await draw(graphics(gl)); if (f.status !== 0) f = await draw(graphics(gl));
  if (f.status !== 0 && gl !== 'swangle') { gl = 'swangle'; f = await draw({env: {...process.env, REMOTION_GL: gl}}); } // some graphics cards need the software path; it is kept for every later reel
  if (f.status !== 0 || !fs.existsSync(at('out', 'frames', 'sheet.png'))) stop(`the first preview could not be drawn. Run the same command again.\n${String(f.stderr || '').trim().split(/\r?\n/).slice(-4).join('\n')}`);
  writeJson(at('.fes', 'ready.json'), {version: VERSION, at: new Date().toISOString().slice(0, 10), system: system(), ...(gl ? {gl} : {})});
  bar('setup', 4, TOTAL, 'studio ready', since);
  say('preview: fes-studio/out/frames/sheet.png');
} else if (cmd === 'plan') {
  needReady();
  const {find} = await import(pathToFileURL(at('objects.mjs')).href);
  const profile = readJson(at('profile.json')) ?? {}, brand = readJson(at('brand.json')) ?? {};
  say(PREMIUM
    ? `your look: ${lookName(profile)} · colour ${brand.accent ?? '#F0B93A'}${brand.accent2 ? ` · second colour ${brand.accent2}` : ''} · font ${brand.font ?? 'poppins'} · tone ${brand.tone ?? 'friendly'}`
    : `your colour: ${profile.color ?? COLOURS.white}`);
  const rows = lastRows();
  say(rows.length ? 'your last reels (make this one different):' : 'no earlier reels: anything goes');
  for (const j of rows) say(`  ${j.at}  opens with ${j.objects[0]} "${j.opens}"  |  ${j.objects.join(' > ')}  |  music ${j.music ?? 'none'}`);
  for (const w of words()) { say(`== ${w}`); for (const l of find(w.split(/\s+/), {max: 6})) say(`  ${l}`); }
  say('scenes that show something of their own: CountUp (a number), BigWords (1 to 3 huge words), Price (old and new), LineChart (numbers).');
  say(`  the little scenes of a business: Shop (the place, with "sign"), then what it sells (Bouquet, Burger, Sofa)${profile.style === 'solid' ? '' : ', Board (old and new price in chalk)'}, Delivery (on its way)${profile.style === 'solid' ? '' : ', Order (a hand taps the button)'}. "show": ["Bouquet"], ["Burger"], ["Sofa"] or icons of what they sell.`);
  say('  a taxi has its own: Airport (the pick-up, with "sign"), Ride (through the city), Meter (the price).');
  say('moves: add "move" to a beat so its object does something. 3D prop: hop, double, stack, drive. Icon: fly, beat.');
  bar('reel', 1, 3, 'planned');
} else if (cmd === 'sheet') {
  needReady();
  const reel = await loadReel();
  let f = await draw(graphics()); if (f.status !== 0) f = await draw(graphics()); //   one quiet second try
  if (f.status !== 0 || !fs.existsSync(at('out', 'frames', 'sheet.png'))) stop(`the sketchboard could not be drawn.\n${String(f.stderr || f.stdout || '').trim().split(/\r?\n/).filter((l) => l.trim()).slice(-5).join('\n')}`);
  reel.beats.slice(0, 6).forEach((b, i) => say(`  ${i + 1}: ${b.cap}  (${b.obj})`));
  bar('reel', 2, 3, 'frames ready');
  say('sketchboard: fes-studio/out/frames/sheet.png');
} else if (cmd === 'make') {
  needReady();
  const reel = await loadReel();
  const r = run('finish.mjs', [], graphics());
  const lines = String(r.stdout || '').split(/\r?\n/).filter(Boolean);
  fs.mkdirSync(at('.fes'), {recursive: true});
  fs.writeFileSync(at('.fes', 'last-check.txt'), lines.join('\n') + '\n');
  const video = (lines.find((l) => l.startsWith('finished video: ')) || '').slice(16);
  if (lines.some((l) => l.includes(STUCK))) stop(STUCK);
  if (r.status !== 0 || !video || !fs.existsSync(at(video))) {
    for (const l of lines.filter((x) => !x.startsWith('[ok]'))) say(l);
    if (r.stderr?.trim()) say(r.stderr.trim().split(/\r?\n/).slice(-4).join('\n'));
    stop('no video was made this time. Fix the lines above and run the same command again.');
  }
  run('history.mjs', ['add', video]);
  if (PREMIUM) { // a few numbers, only if they said yes to sharing; signal.mjs writes nothing otherwise
    const profile = readJson(at('profile.json')) ?? {};
    const kind = ['business', 'story', 'facts', 'other'].includes(reel.kind) ? reel.kind : undefined;
    const total = reel.beats.reduce((n, b) => n + (b.frames ?? 66), reel.loop === false ? 0 : 12);
    run('signal.mjs', ['add', JSON.stringify({style: reel.style ?? profile.style ?? 'wire', look: reel.look ?? '3d', font: reel.font ?? 'inter', recipe_version: VERSION, beats: reel.beats.length, length_s: Math.round(total / 30), topic_kind: kind})]);
  }
  for (const l of lines.filter((x) => x.startsWith('[note]'))) say(l);
  say(`check: passed (${lines.filter((x) => x.startsWith('[ok]')).length} of ${lines.filter((x) => /^\[(ok|note|fix)\]/.test(x)).length} checks ok)`);
  bar('reel', 3, 3, 'video ready');
  say(`video: fes-studio/${video}`);
} else if (cmd === 'voice') {
  needReady();
  const src = words()[0] && path.resolve(process.cwd(), words()[0]);
  if (!src || !fs.existsSync(src)) stop('say which recording: node fes.mjs voice "<path to the audio file>"');
  const name = `voice${path.extname(src).toLowerCase() || '.mp3'}`;
  fs.mkdirSync(at('public'), {recursive: true});
  if (path.resolve(src) !== at('public', name)) fs.copyFileSync(src, at('public', name));
  useAudio(name, 'your recording');
} else if (cmd === 'aivoice') {
  needReady();
  if (!fs.existsSync(at('voice.mjs'))) stop('the AI voice is part of premium');
  const r = run('voice.mjs');
  if (r.status !== 0) { process.stdout.write(r.stdout || ''); process.exit(1); }
  useAudio('voice.mp3', 'AI voice');
} else if (cmd === 'key') {
  if (!fs.existsSync(at('voice.mjs'))) stop('the AI voice is part of premium');
  const file = at('elevenlabs-key.txt');
  if (!fs.existsSync(file)) fs.writeFileSync(file, '');
  const open = process.platform === 'win32' ? ['notepad', [file]] : process.platform === 'darwin' ? ['open', ['-t', file]] : ['xdg-open', [file]];
  try { spawn(open[0], open[1], {detached: true, stdio: 'ignore'}).unref(); } catch { /* no editor: they can open the file themselves */ }
  say('A file called elevenlabs-key.txt is open (it is in the fes-studio folder). Paste your ElevenLabs key into it, save, and close it.');
} else if (cmd === 'status') {
  say(`Forever Evolving Skill ${VERSION} (${PREMIUM ? 'premium' : 'free'})`);
  process.stdout.write(run('check.mjs').stdout || '');
  if (!ready()) say('Setup is not finished. Run: node fes.mjs setup');
  const last = lastRows(1)[0];
  if (last?.file) say(`last video: fes-studio/${last.file}`);
} else {
  console.error('usage: node fes.mjs setup | plan [word ...] | sheet | make | voice <file> | status');
  process.exit(2);
}
