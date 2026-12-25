// Forever Evolving Skill: what /update-skill runs.
//   node scripts/update.mjs [--studio <path to a fes-studio folder>] [--force]
// It prints your version and how new versions reach you today, in one or two lines. There is no download server yet, so this
// script downloads nothing. With --studio it brings that studio's kit (code AND its props, music and fonts) up to the version
// of this skill, after you have installed a newer one. It never touches your own files, and it never moves anything to an
// older version unless you pass --force.
// A channel.json next to the skill folder that points at a folder on this computer is used by the project's own release tests.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const EDITION = 'free';
const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const force = args.includes('--force');
const home = opt('--home') ? path.resolve(opt('--home')) : path.dirname(skillRoot);
const read = (p) => fs.readFileSync(p, 'utf8');
const readJson = (p) => { try { return JSON.parse(read(p)); } catch { return null; } };
const ver = (s) => String(s).trim().split('.').map(Number);
const cmp = (a, b) => { const [x, y] = [ver(a), ver(b)]; for (let i = 0; i < 3; i++) { if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0) ? 1 : -1; } return 0; };
const say = (l) => console.log(l);
const walk = (dir, skip = () => false, base = dir, out = []) => {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name), rel = path.relative(base, p).split(path.sep).join('/');
    if (skip(rel)) continue;
    if (e.isDirectory()) walk(p, skip, base, out); else out.push(rel);
  }
  return out;
};

let current = read(path.join(skillRoot, 'VERSION')).trim();
const label = () => `Forever Evolving Skill ${current} (${EDITION})`;

// ---------- 1. is there a newer version to fetch?
const cfg = readJson(path.join(home, 'channel.json'));
if (!cfg?.base) {
  say(`${label()}.`);
  say(EDITION === 'premium'
    ? 'New versions arrive by email as a new zip for now. Install it the same way you installed this one.'
    : 'To update: if you installed from GitHub, type /plugin, open the Installed tab, pick this skill and choose Update now. Otherwise download the new zip and install it the same way again.');
} else if (/^https?:/.test(cfg.base)) {
  say(`${label()}. Online updates are not switched on yet, so nothing was downloaded.`);
} else {
  // a folder on this computer (release tests). Nothing is changed until the new version is proven present and complete.
  const base = path.resolve(cfg.base);
  const latest = readJson(path.join(base, 'latest.json'));
  const from = latest?.path ? path.join(base, latest.path) : null;
  const MUST = ['VERSION', '.claude-plugin/plugin.json', 'skills/fes-setup/SKILL.md', 'skills/fes-reel/SKILL.md', 'skills/fes-setup/studio/fes.mjs', 'skills/fes-setup/studio/package.json'];
  const missing = from && fs.existsSync(from) ? MUST.filter((f) => !fs.existsSync(path.join(from, f))) : MUST;
  if (!latest || !from) say(`${label()}. Could not read the update folder. Nothing was changed.`);
  else if (missing.length) say(`${label()}. The new version is not complete (missing ${missing[0]}). Nothing was changed.`);
  else if (read(path.join(from, 'VERSION')).trim() !== String(latest.version).trim()) say(`${label()}. The new version does not match its label. Nothing was changed.`);
  else if (cmp(latest.version, current) === 0) say(`${label()}. You are up to date.`);
  else if (cmp(latest.version, current) < 0 && !force) say(`${label()}. The update folder holds an OLDER version (${latest.version}). Nothing was changed.`);
  else {
    const backup = path.join(home, '.fes-backup', current);
    const skip = (rel) => /(^|\/)(node_modules|\.git)(\/|$)/.test(rel);
    let okSoFar = false;
    try {
      fs.rmSync(backup, {recursive: true, force: true});
      fs.cpSync(skillRoot, backup, {recursive: true, filter: (s) => !skip(path.relative(skillRoot, s).split(path.sep).join('/'))});
      if (read(path.join(backup, 'VERSION')).trim() !== current) throw new Error('the safety copy is not complete');
      okSoFar = true; //                                               from here on a failure is undone from the safety copy
      fs.cpSync(from, skillRoot, {recursive: true, force: true}); //   new files go in first; nothing is deleted before they are there
      const fresh = new Set(walk(from));
      for (const rel of walk(skillRoot, skip)) if (!fresh.has(rel)) fs.rmSync(path.join(skillRoot, rel), {force: true}); // then files the new version no longer has
      if (read(path.join(skillRoot, 'VERSION')).trim() !== String(latest.version).trim()) throw new Error('the copy did not finish');
      say(`Forever Evolving Skill ${current} -> ${latest.version} (${EDITION}). ${cmp(latest.version, current) > 0 ? 'Updated' : 'Moved back, as asked'}.`);
      current = String(latest.version).trim();
      try { for (const line of read(path.join(skillRoot, 'WHATS_NEW.md')).split('\n').filter((l) => l.trim()).slice(0, 3)) say(line); } catch { /* no notes in this release */ }
    } catch (e) {
      if (okSoFar) { try { fs.cpSync(backup, skillRoot, {recursive: true, force: true}); } catch { /* the safety copy stays where it is */ } }
      say(`${label()}. The update could not be finished (${e.message}). Your version was kept${okSoFar ? '' : ' untouched'}.`);
    }
  }
}

// ---------- 2. bring a studio up to this skill's version (kit code and its assets together)
const studio = opt('--studio') ? path.resolve(opt('--studio')) : null;
if (studio && fs.existsSync(path.join(studio, 'package.json'))) {
  const src = path.join(skillRoot, 'skills', 'fes-setup', 'studio');
  const now = readJson(path.join(studio, 'package.json'))?.version ?? '0.0.0', next = readJson(path.join(src, 'package.json'))?.version ?? current;
  const c = cmp(next, now);
  if (c === 0 && !force) say('Your studio is up to date.');
  else if (c < 0 && !force) say(`Your studio (${now}) is newer than this skill (${next}). Nothing was changed.`);
  else {
    // never touched: your own beats, your reel, your settings, your videos, your key, your recording
    const yours = (rel) => /^(node_modules|out|\.fes|learned|src\/my)(\/|$)/.test(rel) || ['reel.json', 'profile.json', 'brand.json', 'consent.json', '.env', 'elevenlabs-key.txt'].includes(rel) || /^public\/(voice\.|sfx\/)/.test(rel);
    const files = walk(src, yours);
    const depsBefore = JSON.stringify(readJson(path.join(studio, 'package.json'))?.dependencies ?? {});
    const keep = path.join(studio, '.fes', `before-${next}`);
    fs.rmSync(keep, {recursive: true, force: true});
    for (const rel of files) { // a safety copy of every code file that is about to be replaced (props and music are not copied: they only get added to)
      const old = path.join(studio, rel);
      if (fs.existsSync(old) && !rel.startsWith('public/')) { fs.mkdirSync(path.dirname(path.join(keep, rel)), {recursive: true}); fs.copyFileSync(old, path.join(keep, rel)); }
    }
    for (const rel of files) { fs.mkdirSync(path.dirname(path.join(studio, rel)), {recursive: true}); fs.copyFileSync(path.join(src, rel), path.join(studio, rel)); }
    const fresh = new Set(files);
    if (fs.existsSync(path.join(studio, 'src', 'kit'))) for (const rel of walk(path.join(studio, 'src', 'kit'))) if (!fresh.has(`src/kit/${rel}`)) fs.rmSync(path.join(studio, 'src', 'kit', rel), {force: true});
    let note = '';
    if (JSON.stringify(readJson(path.join(studio, 'package.json'))?.dependencies ?? {}) !== depsBefore) {
      const r = spawnSync('npm install --no-audit --no-fund --loglevel=error', {cwd: studio, shell: true, encoding: 'utf8'});
      if (r.status !== 0) note = ' One more step is needed: say "set up the forever evolving skill" to finish the install.';
    }
    const readyFile = path.join(studio, '.fes', 'ready.json');
    if (!note && fs.existsSync(readyFile)) fs.writeFileSync(readyFile, JSON.stringify({...readJson(readyFile), version: next, at: new Date().toISOString().slice(0, 10)}) + '\n');
    say(`Your studio: ${now} -> ${next}. Your own beats, reels and settings were not touched.${note}`);
  }
}
