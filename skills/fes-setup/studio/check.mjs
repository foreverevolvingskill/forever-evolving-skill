// Forever Evolving Skill: is everything this studio needs in place? Says one line when all is well, and only names what is missing.
//   node check.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const has = (...p) => fs.existsSync(path.join(here, ...p));
const missing = [];
if (parseInt(process.versions.node, 10) < 18) missing.push('A newer Node.js (version 18 or later). Get the LTS version from nodejs.org.');
if (!has('node_modules', 'remotion') || !has('node_modules', 'lucide-static')) missing.push('The video maker is not installed yet. Say: set up the forever evolving skill.');
if (!has('public', 'sfx', 'whoosh.wav')) missing.push('The sound effects are not made yet. Say: set up the forever evolving skill.');
const optional = [];
if (missing.length) { console.log('Something is missing:'); for (const m of missing) console.log(`- ${m}`); }
else console.log('Everything is ready.');
for (const o of optional) console.log(o);
process.exit(missing.length ? 1 : 0);
