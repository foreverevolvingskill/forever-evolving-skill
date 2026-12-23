// Forever Evolving Skill: the one place that finds and starts ffmpeg, the small sound and video tool that the video engine installs.
// It is started the way the engine starts it: from inside its own folder, which holds its libraries. A Mac and Linux also need that
// folder named in an environment variable (see call-ffmpeg.js in @remotion/renderer). So every file given to it must be a FULL path.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** the kind of computer this is, for example "win32-x64" or "darwin-arm64" */
export const system = (sys = process) => `${sys.platform}-${sys.arch}`;

/** the folder with the engine parts for THIS kind of computer, or null (a studio copied from another computer holds the wrong ones) */
export const engineDir = (studio, sys = process) => {
  const base = path.join(studio, 'node_modules', '@remotion');
  let all = [];
  try { all = fs.readdirSync(base).filter((d) => d === `compositor-${system(sys)}` || d.startsWith(`compositor-${system(sys)}-`)).sort(); } catch { /* nothing installed */ }
  return all.length ? path.join(base, all[0]) : null; //  "gnu" sorts before "musl" on Linux; npm normally installs only the right one
};

/** the program and the options to start it with */
export const ffmpegFor = (studio, sys = process) => {
  const dir = engineDir(studio, sys), file = dir && path.join(dir, sys.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  if (!file || !fs.existsSync(file)) return {file: 'ffmpeg', options: {}}; // not installed here: one from the computer itself, if there is one
  const lib = {darwin: 'DYLD_LIBRARY_PATH', linux: 'LD_LIBRARY_PATH'}[sys.platform];
  return {file, options: {cwd: dir, ...(lib ? {env: {...process.env, [lib]: dir}} : {})}};
};

/** start ffmpeg and wait for it */
export const ffmpeg = (studio, args, options = {}) => {
  const t = ffmpegFor(studio);
  if (process.platform !== 'win32' && path.isAbsolute(t.file)) { // the engine does this too: a copied folder can lose the "may run" mark
    try { fs.accessSync(t.file, fs.constants.X_OK); } catch { try { fs.chmodSync(t.file, 0o755); } catch { /* starting it reports the problem */ } }
  }
  return spawnSync(t.file, args, {maxBuffer: 256 * 1024 * 1024, ...t.options, ...options});
};

/** null when the tool starts; otherwise one plain line about the TOOL, so nobody goes looking for a fault in their own file */
export const toolProblem = (studio) => {
  const r = ffmpeg(studio, ['-version']);
  if (!r.error && r.status === 0 && /ffmpeg version/.test(String(r.stdout))) return null;
  const why = String(r.error?.message || r.stderr || '').trim().split(/\r?\n/)[0].slice(0, 200) || `it stopped with code ${r.status ?? r.signal}`;
  return `the studio's sound tool (ffmpeg) could not start on this computer. Your own files are fine. Delete the node_modules folder inside fes-studio, then run: node fes.mjs setup\n${why}`;
};
