// Forever Evolving Skill: run one long job and never wait for ever.
// When a laptop goes to sleep in the middle of a render, the hidden browser that draws the frames sometimes never answers again.
// The job then sits there silently, for hours. This watches the job: silent for too long after the computer woke up, or silent for
// five minutes at any time, means it is stuck. A stuck job is stopped, with everything it started, and begun again from the start.
import {spawn, spawnSync} from 'node:child_process';

const TICK = 5000, SLEPT = 20000; //  we look every 5 seconds; if 20 or more went by between two looks, the computer was asleep

// stop a job and every program it started
const stopTree = (child) => {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {stdio: 'ignore', windowsHide: true});
  else { try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* already gone */ } } }
};

// one go. stuck is true when we stopped it. afterSleep and quiet are seconds without a word from the job, counted only while awake.
const once = (file, args, {cwd, env, afterSleep, quiet}) => new Promise((done) => {
  const child = spawn(file, args, {cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, detached: process.platform !== 'win32'});
  let stdout = '', stderr = '', silent = 0, slept = false, stuck = false, over = false, last = Date.now();
  const heard = () => { silent = 0; };
  child.stdout.setEncoding('utf8').on('data', (d) => { stdout += d; heard(); });
  child.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; heard(); });
  const leave = () => { if (!over) stopTree(child); };
  const quit = () => { leave(); process.exit(130); };
  const end = (status) => {
    if (over) return;
    over = true; clearInterval(timer);
    process.off('exit', leave); process.off('SIGINT', quit); process.off('SIGTERM', quit);
    done({status, stdout, stderr, stuck});
  };
  const timer = setInterval(() => {
    const gap = Date.now() - last; last = Date.now();
    if (gap >= SLEPT) { slept = true; silent = 0; } //   just woke up: give the job a fair chance to go on by itself
    else silent += gap;
    if (stuck || silent < (slept ? afterSleep : quiet) * 1000) return;
    stuck = true;
    stopTree(child);
    setTimeout(() => end(1), 5000); //                   do not wait for a program that will not close
  }, TICK);
  process.on('exit', leave); process.on('SIGINT', quit); process.on('SIGTERM', quit);
  child.on('error', (e) => { stderr += String(e.message || e); end(1); });
  child.on('close', (code) => end(stuck ? 1 : code ?? 1));
});

// what we tell the user when it stood still twice
export const STUCK = 'the work stood still twice, probably because the computer went to sleep: keep it awake and run the same command again.';

// run the job; a stuck one is begun again once. If that one gets stuck too, `stuck` is true and the caller stops with STUCK.
export const patient = async (file, args, {cwd, env = process.env, afterSleep = 60, quiet = 300, again = 1} = {}) => {
  let r, restarts = 0;
  for (;;) {
    r = await once(file, args, {cwd, env, afterSleep, quiet});
    if (!r.stuck || restarts >= again) return {...r, restarts};
    restarts++;
  }
};
