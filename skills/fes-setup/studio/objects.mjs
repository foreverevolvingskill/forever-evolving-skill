// Forever Evolving Skill: find a ready object instead of drawing one.
//   node objects.mjs find <word> [word...]     list matching objects (built-in beats, your own beats, then icons by name and tag)
//   node objects.mjs count                     how many objects are available
// Icons come from Lucide (ISC licence). Use one in reel.json as {"obj": "icon:<name>"}.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = path.join(here, 'node_modules', 'lucide-static');
let tags = {};
try { tags = JSON.parse(fs.readFileSync(path.join(lib, 'tags.json'), 'utf8')); } catch { console.log('The object library is not installed yet. Run setup first.'); process.exit(1); }
const BUILT_IN = {Bounce: 'ball bounce weight impact pressure', Hammer: 'hammer hit strike build anticipation', Track: 'slow fast ease speed effort', Pole: 'spring late consequence follow', Arc: 'throw journey growth trajectory', Timing: 'heavy light box balloon compare'};
const [cmd, ...words] = process.argv.slice(2);
if (cmd === 'count') { console.log(`${Object.keys(tags).length} icons + ${Object.keys(BUILT_IN).length} built-in beats`); process.exit(0); }
if (cmd !== 'find' || !words.length) { console.error('usage: node objects.mjs find <word> [word...] | count'); process.exit(2); }
const q = words.map((w) => w.toLowerCase());
const score = (name, list) => q.reduce((s, w) => s + (name === w ? 5 : name.split('-').includes(w) ? 3 : name.includes(w) ? 2 : list.some((t) => t === w) ? 2 : list.some((t) => t.includes(w)) ? 1 : 0), 0);
const hits = Object.entries(tags).map(([name, list]) => [name, score(name, list)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, 16);
for (const [name, words2] of Object.entries(BUILT_IN)) if (q.some((w) => words2.includes(w) || name.toLowerCase() === w)) console.log(`${name}  (built-in animated beat)`);
for (const [name] of hits) console.log(`icon:${name}  (${(tags[name] || []).slice(0, 4).join(', ')})`);
if (!hits.length) console.log('No ready object matches. Try a simpler word, or draw a new beat in src/my/.');
