// Forever Evolving Skill: the "what to install" checklist. One line per tool: what it is for and whether it is on this computer.
//   node check.mjs
import {spawnSync} from 'node:child_process';

const has = (cmd, args = ['--version']) => { try { const r = spawnSync([cmd, ...args].join(' '), {encoding: 'utf8', shell: true, timeout: 15000}); return r.status === 0 ? (r.stdout || r.stderr).split('\n')[0].trim() : null; } catch { return null; } };
const tools = [
  {name: 'Node.js', need: 'needed', why: 'runs the studio that makes your reels', found: `v${process.versions.node}`, get: 'nodejs.org (LTS)'},
  {name: 'Earphones + mic', need: 'nice', why: 'tell your frames as a story in your own voice', found: 'you check', get: 'any pair works'},
  {name: 'Blender', need: 'optional', why: '3D characters and scenes (full edition)', found: has('blender'), get: 'blender.org'},
  {name: 'ffmpeg', need: 'optional', why: 'trimming and converting your own recordings', found: has('ffmpeg', ['-version']), get: 'ffmpeg.org'},
];
console.log('FOREVER EVOLVING SKILL  what to install');
for (const t of tools) console.log(`${t.found ? '[x]' : '[ ]'} ${t.name.padEnd(16)} ${t.need.padEnd(9)} ${t.why}${t.found ? '' : `  ->  ${t.get}`}`);
