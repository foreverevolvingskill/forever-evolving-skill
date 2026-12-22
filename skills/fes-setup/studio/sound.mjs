// Forever Evolving Skill: the sound kit. Five sounds made by code on this computer, so no sound file is bundled or downloaded.
//   node sound.mjs            writes public/sfx/{whoosh,impact,riser,pop,tap}.wav
// All five are noise and low thumps on purpose: no chimes, dings, beeps or musical tones.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'public', 'sfx');
const SR = 44100;
let seed = 1234567;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; }; // repeatable noise, so files are identical on every machine

const wav = (name, samples) => {
  let peak = 0; for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const g = peak ? 0.89 / peak : 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(out, `${name}.wav`), buf);
};
// noise through a moving band-pass filter (state variable filter)
const sweptNoise = (secs, freqAt, ampAt, q = 1.2) => {
  const n = Math.floor(secs * SR), o = new Array(n); let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = 2 * Math.sin(Math.PI * Math.min(freqAt(t), SR / 6) / SR);
    const high = rnd() - low - band / q; band += f * high; low += f * band;
    o[i] = band * ampAt(t);
  }
  return o;
};
const thump = (secs, f0, f1, decay) => {
  const n = Math.floor(secs * SR), o = new Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / n; ph += (2 * Math.PI * (f0 + (f1 - f0) * t)) / SR; o[i] = Math.sin(ph) * Math.exp(-decay * t) * Math.min(1, i / 80); }
  return o;
};
const mix = (a, b, gb = 1) => a.map((s, i) => s + (b[i] ?? 0) * gb);
const bell = (t, c, w) => Math.exp(-((t - c) ** 2) / (2 * w * w));

fs.mkdirSync(out, {recursive: true});
wav('whoosh', sweptNoise(0.45, (t) => 500 + 3200 * bell(t, 0.5, 0.22), (t) => bell(t, 0.5, 0.2)));
wav('impact', mix(thump(0.5, 95, 38, 7), sweptNoise(0.5, () => 900, (t) => Math.exp(-38 * t), 0.8), 0.55));
wav('riser', sweptNoise(1.2, (t) => 300 + 4200 * t * t, (t) => t * t * (t > 0.97 ? (1 - t) / 0.03 : 1), 1.6));
wav('pop', thump(0.12, 150, 70, 9));
wav('tap', sweptNoise(0.05, () => 2400, (t) => Math.exp(-60 * t), 0.7));
console.log('public/sfx: whoosh, impact, riser, pop, tap');
