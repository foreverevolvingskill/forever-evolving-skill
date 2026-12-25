// Forever Evolving Skill: find a ready object instead of drawing one.
//   node objects.mjs find <word> [word...] [--look solid|lines]   list matching objects (built-in beats, 3D props, icons by name and tag)
//   node objects.mjs count                                        how many objects are available
// `node fes.mjs plan <word> <word> ...` runs this for every word at once; that is the command the skill uses.
// Icons come from Lucide (ISC licence) and Tabler outline (MIT licence). Use one in reel.json as {"obj": "icon:<name>"} exactly as listed.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {SCENES, isScene} from './src/kit/scene-rules.mjs';

export {SCENES, sceneProblem} from './src/kit/scene-rules.mjs'; // the ready scenes and what each one needs

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };

export const BUILT_IN = {Bounce: 'ball bounce weight impact pressure', Hammer: 'hammer hit strike build anticipation', Track: 'slow fast ease speed effort', Pole: 'spring late consequence follow', Arc: 'throw journey growth trajectory', Timing: 'heavy light box balloon compare', Flower: 'flower florist bloom petal bouquet garden spring blossom'};
// what a ready object can do: {"obj": "model:tomato", "move": "hop"}. Left out, the object picks its own (a car drives, a plane flies).
export const MOVES = {model: ['turn', 'hop', 'double', 'stack', 'drive'], icon: ['draw', 'fly', 'beat']};
/** what is wrong with a beat's move, in words, or null when it is fine */
export const moveProblem = (obj, move) => {
  if (move === undefined || move === null || move === 'none') return null;
  const kind = String(obj).startsWith('model:') ? 'model' : String(obj).startsWith('icon:') ? 'icon' : null;
  if (!kind) return `"${obj}" is a ready ${isScene(obj) ? 'scene' : 'animated beat'} and takes no move. Remove "move".`;
  if (MOVES[kind].includes(move)) return null;
  return `there is no move called "${move}" for ${kind === 'model' ? 'a 3D prop' : 'an icon'}. Use one of: ${MOVES[kind].join(', ')}`;
};
// whole words only: "bread" must not match "breadth". A longer form of the word (shop / shopping) counts for less.
const ENDINGS = ['s', 'es', 'ing', 'ed', 'er', 'ers', 'y'];
// everyday words the icon sets do not use, pointed at the nearest honest objects
export const RELATED = {
  bread: ['croissant', 'wheat', 'sandwich'], bakery: ['croissant', 'wheat', 'cake'], baker: ['croissant', 'wheat'], loaf: ['croissant', 'wheat'], oven: ['flame', 'microwave', 'cooking-pot'],
  barber: ['scissors', 'armchair'], barbershop: ['scissors', 'armchair', 'store'], haircut: ['scissors'], salon: ['scissors', 'sparkles'], hairdresser: ['scissors'],
  gym: ['dumbbell', 'barbell'], workout: ['dumbbell', 'activity'], lifting: ['dumbbell', 'barbell', 'weight'], fitness: ['dumbbell', 'activity'], kettlebell: ['dumbbell', 'weight'], trainer: ['dumbbell', 'whistle'],
  restaurant: ['utensils', 'chef-hat'], cafe: ['coffee', 'cup-soda'], espresso: ['coffee'], barista: ['coffee'], latte: ['coffee'], takeaway: ['coffee', 'package'],
  money: ['coins', 'wallet', 'banknote'], price: ['tag', 'coins'], sale: ['tag', 'percent'], discount: ['tag', 'percent'], accountant: ['calculator', 'coins'],
  customer: ['user', 'users'], people: ['users'], person: ['user'], queue: ['users'], team: ['users'],
  idea: ['lightbulb'], time: ['clock', 'hourglass'], morning: ['sunrise'], night: ['moon'], sleep: ['bed', 'moon'], fast: ['zap', 'rocket'],
  grow: ['sprout', 'trending-up'], growth: ['sprout', 'trending-up'], win: ['trophy'], goal: ['target'], review: ['star'],
  house: ['house'], home: ['house'], realtor: ['house', 'key'], estate: ['house', 'key'], hotel: ['bed', 'hotel'],
  car: ['car'], taxi: ['car'], mechanic: ['wrench', 'car'], garage: ['wrench', 'car'], delivery: ['truck', 'package'], van: ['truck'],
  phone: ['smartphone'], call: ['phone'], email: ['mail'], location: ['map-pin'],
  doctor: ['stethoscope'], dentist: ['dental', 'toothbrush'], teeth: ['dental', 'toothbrush'], vet: ['paw-print', 'stethoscope'], pet: ['dog', 'cat', 'paw-print'], dog: ['dog'],
  skincare: ['droplet', 'sparkles', 'bottle'], sunscreen: ['sun', 'droplet', 'umbrella'], cream: ['droplet', 'sparkles'], lotion: ['droplet', 'bottle'], spa: ['flower', 'droplet'], beauty: ['sparkles', 'flower'],
  pizza: ['pizza'], beer: ['beer'], wine: ['wine'], flower: ['flower'], florist: ['flower'], butcher: ['beef', 'meat'],
  plumber: ['wrench', 'droplet'], electrician: ['zap', 'plug'], cleaning: ['spray-can', 'brush'], cleaner: ['spray-can', 'brush'], lawyer: ['scale', 'gavel'],
  photo: ['camera'], photographer: ['camera'], music: ['music'], book: ['book'], school: ['school', 'graduation-cap'], teacher: ['book', 'graduation-cap'], tutor: ['book', 'graduation-cap'], yoga: ['yoga', 'flower'],
  shop: ['store'], water: ['droplet'], hot: ['flame'], cold: ['snowflake'], love: ['heart'],
};

/** the plain form of a word someone said: dumbbells -> dumbbell, glasses -> glass, bakeries -> bakery, lifting -> lift.
 *  Only the QUESTION is shortened, and matching stays whole-word, so "bread" still cannot find "breadth". */
export const plainForms = (w) => {
  const out = new Set();
  if (w.length < 4) return [];
  if (w.endsWith('ies')) out.add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) out.add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) out.add(w.slice(0, -1));
  if (w.endsWith('ing') && w.length > 5) { const b = w.slice(0, -3); out.add(b); out.add(b + 'e'); if (b.length > 2 && b.at(-1) === b.at(-2)) out.add(b.slice(0, -1)); }
  out.delete(w);
  return [...out].filter((v) => v.length >= 3);
};

let lib = null;
/** the three libraries, read once: icon names with tags, the second icon set, and the 3D props */
export const library = () => {
  if (lib) return lib;
  const tags = readJson(path.join(here, 'node_modules', 'lucide-static', 'tags.json'));
  if (!tags) return null;
  const t = readJson(path.join(here, 'node_modules', '@iconify-json', 'tabler', 'icons.json'));
  const tabler = t ? Object.keys(t.icons).filter((n) => !n.startsWith('brand-') && !n.includes('filled')) : [];
  const models = readJson(path.join(here, 'public', 'models', 'manifest.json')) ?? [];
  lib = {tags, tabler, tablerSet: new Set(tabler), models};
  return lib;
};

/** is this `obj` value something the studio can draw? own beats start with a capital and live in src/my/ */
export const exists = (obj) => {
  const L = library();
  if (typeof obj !== 'string' || !obj) return false;
  if (!L) return true;
  if (obj.startsWith('icon:tabler/')) return L.tablerSet.has(obj.slice(12));
  if (obj.startsWith('icon:')) return Boolean(L.tags[obj.slice(5)]);
  if (obj.startsWith('model:')) return L.models.some((m) => m.name === obj.slice(6));
  if (!/^[A-Z]/.test(obj)) return false;
  if (BUILT_IN[obj] || isScene(obj)) return true;
  try { // named anywhere in the user's own files, comments aside
    const my = path.join(here, 'src', 'my'), code = fs.readdirSync(my).filter((f) => /\.(ts|tsx|js|jsx)$/.test(f)).map((f) => fs.readFileSync(path.join(my, f), 'utf8').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    return new RegExp(`\\b${obj.replace(/\W/g, '')}\\b`).test(code);
  } catch { return true; }
};

/** which look the user has. The sketch look shows icons first, and only props that read as outlines */
export const lookInUse = () => (readJson(path.join(here, 'profile.json'))?.style === 'solid' ? 'solid' : 'lines');

/** the lines to print for one search */
export const find = (words, {look = lookInUse(), max = 12} = {}) => {
  const L = library();
  if (!L) return ['The object library is not installed yet. Run setup first.'];
  const solid = look === 'solid';
  const out = [];
  let q = words.map((w) => w.toLowerCase()).filter(Boolean);
  const wordsOf = (name, list) => [...name.split('-'), ...list.flatMap((t) => t.toLowerCase().split(/[^a-z0-9]+/))].filter(Boolean);
  const one = (w, name, parts, ws) => (name === w ? 6 : parts.includes(w) ? 4 : ws.includes(w) ? 2 : ws.some((x) => ENDINGS.some((e) => x === w + e)) ? 1 : 0);
  const score = (name, list, related = false) => {
    const ws = wordsOf(name, list), parts = name.split('-');
    // two words that are both in the name ("map pin" -> map-pin) beat a name that holds only one of them
    const whole = q.length > 1 && q.every((w) => parts.includes(w) || plainForms(w).some((p) => parts.includes(p))) ? 3 : 0;
    return whole + q.reduce((s, w) => {
      // the word as said; if that finds nothing here, its plain form (a little lower)
      let v = one(w, name, parts, ws);
      if (!v) v = Math.max(0, ...plainForms(w).map((p) => one(p, name, parts, ws) * 0.6));
      // an everyday word pointed at its nearest objects
      const ri = related ? (RELATED[w] ?? []).indexOf(name) : -1; //   the first one listed is the closest
      if (ri >= 0) v = Math.max(v, 5 - ri * 0.1);
      return s + v;
    }, 0);
  };
  // the first set has tags, the second only names; the same picture in both sets is listed once, from the first
  const rank = (related) => [...Object.entries(L.tags).map(([name, list]) => [name, score(name, list, related)]), ...L.tabler.filter((n) => !L.tags[n]).map((n) => [`tabler/${n}`, score(n, [], related)])]
    .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).slice(0, max);
  const direct = rank(false);
  const hits = rank(true);
  if (!direct.length && hits.length) out.push(`Nothing is called "${q.join(' ')}". Nearest:`);
  // the scenes come with the line to copy; a word with a number in it is most likely something to count to
  for (const [name, s] of Object.entries(SCENES)) if ((solid ? !s.lines : !s.solid) && q.some((w) => [w, ...plainForms(w)].some((v) => s.words.split(' ').includes(v)) || name.toLowerCase() === w || (name === 'CountUp' && /\d/.test(w)))) out.push(`${name}  (ready scene: ${s.example})`);
  for (const [name, words2] of Object.entries(BUILT_IN)) if (q.some((w) => words2.split(' ').includes(w) || name.toLowerCase() === w)) out.push(`${name}  (built-in animated beat)`);
  const props = L.models.filter((m) => solid || m.lines !== false).map((m) => [m, score(m.name, m.tags)]).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([m]) => `model:${m.name}  (3D prop: ${m.tags.slice(0, 3).join(', ')}${m.move ? `; moves by itself: ${m.move}` : ''})`);
  const icons = hits.map(([name]) => `icon:${name}${L.tags[name] ? `  (${L.tags[name].slice(0, 4).join(', ')})` : ''}`);
  out.push(...(solid ? [...props, ...icons] : [...icons, ...props]));
  if (!hits.length && !props.length) out.push('No ready object for that word. Try a related one: what it is made of (bread -> wheat), where it is found (bread -> store), or its shape (loaf -> croissant, cake).');
  return out;
};

/** how many objects can be used in the look in use */
export const count = (look = lookInUse()) => {
  const L = library();
  if (!L) return 'The object library is not installed yet. Run setup first.';
  const props = L.models.filter((m) => look === 'solid' || m.lines !== false).length;
  return `${Object.keys(L.tags).length + L.tabler.length} icons + ${props} 3D props + ${Object.keys(BUILT_IN).length} built-in beats + ${Object.keys(SCENES).length} ready scenes`;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--look');
  const look = at >= 0 ? args.splice(at, 2)[1] : undefined;
  const [cmd, ...words] = args;
  if (cmd === 'count') console.log(count(look));
  else if (cmd === 'find' && words.length) for (const l of find(words, look ? {look} : {})) console.log(l);
  else { console.error('usage: node objects.mjs find <word> [word...] [--look solid|lines] | count'); process.exit(2); }
}
