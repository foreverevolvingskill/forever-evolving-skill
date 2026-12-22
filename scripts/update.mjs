// Forever Evolving Skill: update to the newest release of your channel.
//   node scripts/update.mjs [--home <folder that holds channel.json>]
// channel.json: {"channel": "public" | "premium", "base": "<folder or https address of the channel>", "token": "<premium only>"}
// With no channel.json you are on the public channel and nothing changes until one is set.
// Prints at most four lines: the version line and, after an update, three lines on what got better.
// The check of a premium token here is a LOCAL TEST stand-in. The real gate is the shop or site that
// serves the premium release only to subscribers; nothing in these plain-text files is a lock.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const home = args.includes('--home') ? path.resolve(args[args.indexOf('--home') + 1]) : path.dirname(skillRoot);
const ver = (s) => s.trim().split('.').map(Number);
const newer = (a, b) => { const [x, y] = [ver(a), ver(b)]; for (let i = 0; i < 3; i++) { if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); } return false; };
const read = (p) => fs.readFileSync(p, 'utf8');
const current = read(path.join(skillRoot, 'VERSION')).trim();

let cfg = {channel: 'public'};
try { cfg = JSON.parse(read(path.join(home, 'channel.json'))); } catch { /* public by default */ }
const label = `Forever Evolving Skill ${current} (${cfg.channel})`;

if (!cfg.base) { console.log(`${label}. You are up to date.`); process.exit(0); }
if (/^https?:/.test(cfg.base)) { console.log(`${label}. Online channels are not switched on yet.`); process.exit(0); }

const base = path.resolve(cfg.base);
if (cfg.channel === 'premium') {
  let ok = false;
  try { ok = JSON.parse(read(path.join(base, 'access.json'))).tokens.includes(cfg.token); } catch { /* no access file */ }
  if (!ok) { console.log(`${label}. Premium is not active for you, so you stay on this version.`); process.exit(0); }
}
let latest;
try { latest = JSON.parse(read(path.join(base, 'latest.json'))); } catch { console.log(`${label}. Could not reach the ${cfg.channel} channel.`); process.exit(0); }

if (!newer(latest.version, current) && latest.version === current) { console.log(`${label}. You are up to date.`); process.exit(0); }

const from = path.join(base, latest.path);
const backup = path.join(home, '.fes-backup', current);
fs.rmSync(backup, {recursive: true, force: true});
fs.cpSync(skillRoot, backup, {recursive: true});
for (const name of fs.readdirSync(skillRoot)) fs.rmSync(path.join(skillRoot, name), {recursive: true, force: true});
fs.cpSync(from, skillRoot, {recursive: true});

const went = newer(latest.version, current) ? 'Updated' : 'Moved back';
console.log(`Forever Evolving Skill ${current} -> ${latest.version} (${cfg.channel}). ${went}.`);
try { for (const line of read(path.join(skillRoot, 'WHATS_NEW.md')).split('\n').filter(Boolean).slice(0, 3)) console.log(line); } catch { /* no notes in this release */ }
