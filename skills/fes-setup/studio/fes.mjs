// Forever Evolving Skill: branded progress bar with a real clock.
//   node fes.mjs start <totalSteps> [title]     start the timer
//   node fes.mjs step <n> <label>               print the bar for step n
//   node fes.mjs done [label]                   print the finished bar and total time
// The timer is measured from the start call (saved in .fes/progress.json), so the time shown is real, not a guess.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, '.fes', 'progress.json');
const [cmd, a, ...rest] = process.argv.slice(2);
const now = Date.now();
const GOLD = '\x1b[38;2;240;185;58m', FOAM = '\x1b[38;2;255;247;227m', DIM = '\x1b[38;2;22;37;61m', OFF = '\x1b[0m';
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const load = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const save = (st) => { fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, JSON.stringify(st)); };
const bar = (n, total, label, st) => {
  const W = 20, fill = Math.round((Math.min(n, total) / total) * W);
  const full = '█'.repeat(fill), empty = '░'.repeat(W - fill);
  const pct = Math.round((Math.min(n, total) / total) * 100);
  const time = clock(now - st.start);
  const at = new Date(now).toTimeString().slice(0, 8);
  const plain = `FOREVER EVOLVING SKILL  ${full}${empty}  ${pct}%  step ${Math.min(n, total)}/${total}  ${label}  |  timer ${time}  |  ${at}`;
  console.log(color ? `${GOLD}FOREVER EVOLVING SKILL${OFF}  ${GOLD}${full}${DIM}${empty}${OFF}  ${FOAM}${pct}%  step ${Math.min(n, total)}/${total}  ${label}  |  timer ${time}  |  ${at}${OFF}` : plain);
};

if (cmd === 'start') {
  const st = {start: now, total: Math.max(1, parseInt(a, 10) || 5), title: rest.join(' ')};
  save(st); bar(0, st.total, st.title || 'starting', st);
} else if (cmd === 'step') {
  const st = load() ?? {start: now, total: 5};
  if (!load()) save(st);
  bar(parseInt(a, 10) || 0, st.total, rest.join(' '), st);
} else if (cmd === 'done') {
  const st = load() ?? {start: now, total: 1};
  bar(st.total, st.total, [a, ...rest].filter(Boolean).join(' ') || 'done', st);
} else {
  console.error('usage: node fes.mjs start <totalSteps> [title] | step <n> <label> | done [label]'); process.exit(2);
}
