// Forever Evolving Skill: your setup checklist. It lists only the tools YOU need, from what you said you want to do.
//   node check.mjs [goal,goal,...]     goals: voice, schedule, numbers, 3d, recordings   (no goals = read profile.json, else basics only)
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const has = (cmd, args = ['--version']) => { try { return spawnSync([cmd, ...args].join(' '), {encoding: 'utf8', shell: true, timeout: 15000}).status === 0; } catch { return false; } };
const envKey = () => { if (process.env.ELEVENLABS_API_KEY) return true; try { return /^ELEVENLABS_API_KEY=\S+/m.test(fs.readFileSync(path.join(here, '.env'), 'utf8')); } catch { return false; } };
let goals = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!goals.length) { try { goals = JSON.parse(fs.readFileSync(path.join(here, 'profile.json'), 'utf8')).goals || []; } catch { /* no profile yet */ } }

// ok: true = found here, false = missing, null = only you can check
const tools = [
  {goal: 'basics', name: 'Node.js', why: 'runs the studio', ok: true, get: 'nodejs.org (LTS)'},
  {goal: 'basics', name: 'Remotion', why: 'the video engine, installed for you by setup', ok: fs.existsSync(path.join(here, 'node_modules', 'remotion')), get: 'say "set up the forever evolving skill"'},
  {goal: 'basics', name: 'Earphones + mic', why: 'tell your frames as a story', ok: null, get: 'any pair works'},
  {goal: 'numbers', name: 'Instagram pro', why: 'trial reels and your view, send and watch numbers', ok: null, get: 'Instagram app > Settings > Account type'},
  {goal: 'recordings', name: 'ffmpeg', why: 'trim and convert your own recordings', ok: has('ffmpeg', ['-version']), get: 'ffmpeg.org'},
];
const mine = tools.filter((t) => t.goal === 'basics' || goals.includes(t.goal));
console.log(`FOREVER EVOLVING SKILL  your setup${goals.length ? ` for: ${goals.join(', ')}` : ''}`);
for (const t of mine) console.log(`${t.ok === true ? '[x]' : t.ok === null ? '[?]' : '[ ]'} ${t.name.padEnd(16)} ${t.why}${t.ok === true ? '' : `  ->  ${t.get}`}`);
const todo = mine.filter((t) => t.ok === false).length, ask = mine.filter((t) => t.ok === null).length;
console.log(`${mine.length - todo - ask} ready, ${todo} to set up, ${ask} for you to check`);
