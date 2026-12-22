// Forever Evolving Skill: find a ready object instead of drawing one.
//   node objects.mjs find <word> [word...]     list matching objects (built-in beats, 3D props, then icons by name and tag)
//   node objects.mjs count                     how many objects are available
// Icons come from Lucide (ISC licence) and Tabler outline (MIT licence). Use one in reel.json as {"obj": "icon:<name>"} exactly as listed.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = path.join(here, 'node_modules', 'lucide-static');
let tags = {};
try { tags = JSON.parse(fs.readFileSync(path.join(lib, 'tags.json'), 'utf8')); } catch { console.log('The object library is not installed yet. Run setup first.'); process.exit(1); }
let tabler = [];
try { tabler = Object.keys(JSON.parse(fs.readFileSync(path.join(here, 'node_modules', '@iconify-json', 'tabler', 'icons.json'), 'utf8')).icons).filter((n) => !n.startsWith('brand-') && !n.includes('filled')); } catch { /* second icon set not installed: search the first only */ }
// which look is in use: in the line look only props that read as outlines are offered, and icons are listed first
let solid = false;
try { solid = (JSON.parse(fs.readFileSync(path.join(here, 'reel.json'), 'utf8')).style ?? JSON.parse(fs.readFileSync(path.join(here, 'profile.json'), 'utf8')).style) === 'solid'; } catch { try { solid = JSON.parse(fs.readFileSync(path.join(here, 'profile.json'), 'utf8')).style === 'solid'; } catch { /* line look */ } }
let models = [];
try { models = JSON.parse(fs.readFileSync(path.join(here, 'public', 'models', 'manifest.json'), 'utf8')); } catch { /* no 3D props in this copy */ }
const BUILT_IN = {Bounce: 'ball bounce weight impact pressure', Hammer: 'hammer hit strike build anticipation', Track: 'slow fast ease speed effort', Pole: 'spring late consequence follow', Arc: 'throw journey growth trajectory', Timing: 'heavy light box balloon compare'};
const [cmd, ...words] = process.argv.slice(2);
if (cmd === 'count') { console.log(`${Object.keys(tags).length + tabler.length} icons + ${models.length} 3D props + ${Object.keys(BUILT_IN).length} built-in beats`); process.exit(0); }
if (cmd !== 'find' || !words.length) { console.error('usage: node objects.mjs find <word> [word...] | count'); process.exit(2); }
let q = words.map((w) => w.toLowerCase());
// whole words only: "bread" must not match "breadth". A plural or a longer form (shop / shopping) counts for less.
const ENDINGS = ['s', 'es', 'ing', 'ed', 'er', 'ers', 'y'];
// everyday words the icon set does not use, pointed at the nearest honest objects
const RELATED = {bread: ['croissant', 'wheat', 'sandwich'], bakery: ['croissant', 'wheat', 'cake'], loaf: ['croissant', 'wheat'], oven: ['flame', 'microwave', 'cooking'], barber: ['scissors', 'armchair'], barbershop: ['scissors', 'armchair', 'store'], haircut: ['scissors'], gym: ['dumbbell'], workout: ['dumbbell', 'activity'], restaurant: ['utensils', 'chef'], cafe: ['coffee', 'cup'], money: ['coins', 'wallet', 'banknote'], price: ['tag', 'coins'], customer: ['user', 'users'], people: ['users'], person: ['user'], idea: ['lightbulb'], time: ['clock', 'hourglass'], morning: ['sunrise'], night: ['moon'], fast: ['zap', 'rocket'], grow: ['sprout', 'trending'], growth: ['sprout', 'trending'], house: ['house'], home: ['house'], car: ['car'], phone: ['smartphone'], doctor: ['stethoscope'], teeth: ['smile'], dog: ['dog'], pizza: ['pizza'], beer: ['beer'], wine: ['wine'], flower: ['flower'], plumber: ['wrench', 'droplet'], electrician: ['zap', 'plug'], lawyer: ['scale', 'gavel'], photo: ['camera'], music: ['music'], book: ['book'], school: ['school', 'graduation']};
const wordsOf = (name, list) => [...name.split('-'), ...list.flatMap((t) => t.toLowerCase().split(/[^a-z0-9]+/))].filter(Boolean);
const score = (name, list) => {
  const ws = wordsOf(name, list), parts = name.split('-');
  return q.reduce((s, w) => s + (name === w ? 6 : parts.includes(w) ? 4 : ws.includes(w) ? 2 : ws.some((x) => ENDINGS.some((e) => x === w + e)) ? 1 : 0), 0);
};
// the first set has tags, the second only names; the same picture in both sets is listed once, from the first
const rank = () => [...Object.entries(tags).map(([name, list]) => [name, score(name, list)]), ...tabler.filter((n) => !tags[n]).map((n) => [`tabler/${n}`, score(n, [])])]
  .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, 12);
let hits = rank();
if (!hits.length) { const more = q.flatMap((w) => RELATED[w] ?? []); if (more.length) { console.log(`Nothing is called "${q.join(' ')}". Nearest:`); q.splice(0, q.length, ...more); hits = rank(); } }
for (const [name, words2] of Object.entries(BUILT_IN)) if (q.some((w) => words2.includes(w) || name.toLowerCase() === w)) console.log(`${name}  (built-in animated beat)`);
if (solid) { for (const m of models.filter((m) => solid || m.lines !== false).map((m) => [m, score(m.name, m.tags)]).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 4)) console.log(`model:${m[0].name}  (3D prop: ${m[0].tags.slice(0, 3).join(', ')})`); }
for (const [name] of hits) console.log(`icon:${name}${tags[name] ? `  (${tags[name].slice(0, 4).join(', ')})` : ''}`);
if (!solid) { for (const m of models.filter((m) => solid || m.lines !== false).map((m) => [m, score(m.name, m.tags)]).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 4)) console.log(`model:${m[0].name}  (3D prop: ${m[0].tags.slice(0, 3).join(', ')})`); }
if (!hits.length) console.log('No ready object for that word. Try a related one: what it is made of (bread -> wheat), where it is found (bread -> store), or its shape (loaf -> croissant, cake). If nothing honest fits, draw a simple one in src/my/.');
