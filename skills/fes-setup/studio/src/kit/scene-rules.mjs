// Forever Evolving Skill: what each ready scene needs, in one place. The scripts (objects.mjs, fes.mjs) and the studio (Scenes.tsx) both
// read this file, so what is accepted and what is drawn can never drift apart. Plain functions only: no files, no libraries.

/** every ready scene: the words that find it, and the line to copy into reel.json. BigWords has no field of its own: its caption IS the picture. */
export const SCENES = {
  CountUp: {words: 'count number counter statistic stats total percent percentage how-many', example: '{"obj": "CountUp", "show": "38", "cap": "new clients"}'},
  BigWords: {words: 'words word text title headline statement slogan', example: '{"obj": "BigWords", "cap": "Open late", "hi": "late"}'},
  Price: {words: 'price sale discount offer deal cheaper reduced cost', example: '{"obj": "Price", "was": "€40", "show": "€25", "cap": "this week"}'},
  LineChart: {words: 'chart graph trend line sales results progress growth', example: '{"obj": "LineChart", "show": [3, 5, 4, 9], "labels": ["Jan", "Dec"], "cap": "sales this year"}'},
  Shop: {words: 'shop store front florist flower flowers boutique bakery market window open local business place burger restaurant diner furniture showroom', example: '{"obj": "Shop", "show": ["Bouquet"], "sign": "Bloom", "cap": "fresh flowers"}'},
  Bouquet: {words: 'bouquet flower flowers florist roses rose bunch gift wedding valentine', example: '{"obj": "Bouquet", "cap": "bouquets from $20"}'},
  Burger: {words: 'burger burgers cheeseburger hamburger smash restaurant diner grill food takeaway', example: '{"obj": "Burger", "cap": "stacked hot"}'},
  Sofa: {words: 'sofa sofas couch furniture armchair living showroom cushion', example: '{"obj": "Sofa", "board": "20% off", "cap": "everything this week"}'},
  Airport: {words: 'airport taxi cab transfer pickup arrivals flight plane travel chauffeur', example: '{"obj": "Airport", "sign": "City Cabs", "cap": "we wait for you"}'},
  Ride: {words: 'taxi cab ride transfer airport trip chauffeur', example: '{"obj": "Ride", "cap": "to your door"}'},
  Meter: {words: 'taxi cab fare meter fixed ride transfer', example: '{"obj": "Meter", "show": "$45", "cap": "fixed price"}'},
  Board: {lines: true, words: 'price sale discount offer deal menu chalkboard board special restaurant', example: '{"obj": "Board", "was": "$12", "show": "$9", "cap": "this week"}'},
  Delivery: {words: 'delivery deliver delivered sent send courier shipping bike van today', example: '{"obj": "Delivery", "show": ["Bouquet"], "cap": "sent today"}'},
  Order: {lines: true, words: 'order online buy tap click book website app button', example: '{"obj": "Order", "show": ["Bouquet"], "cap": "order online"}'},
};
/** the scenes that are a whole place: the reel then happens there from start to end */
export const PLACE_NAMES = ['Counter', 'Street', 'Room'].filter((p) => p in SCENES);
/** what a business sells, when the studio can draw it itself. The little scenes (Shop, Delivery, Order) take these names next to ready objects */
export const GOODS = {Bouquet: 'flowers', Flower: 'flowers', Burger: 'burger', Sofa: 'sofa', Taxi: 'taxi'};
/** flowers, burger, sofa, taxi, or 'other' for ready objects. Nothing filled in means flowers, unless another kind is given */
export const goodsKind = (show, none = 'flowers') => { const l = (Array.isArray(show) ? show : [show]).map((s) => String(s ?? '').trim()).filter(Boolean); return l.length ? GOODS[l.find((s) => s in GOODS) ?? ''] ?? 'other' : none; };
export const isScene = (obj) => Object.prototype.hasOwnProperty.call(SCENES, String(obj));

const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
/** the one number inside "€1,200", "38%", "4.9" or "-20", with everything needed to write other values the same way. null = not exactly one number */
export const parseCount = (v) => {
  const text = String(v ?? '').trim();
  const m = text.match(/^(\D*)(\d(?:[\d.,'\s]*\d)?)(\D*)$/);
  if (!m) return null;
  const digits = m[2], seps = digits.match(/\D/g) ?? [], last = seps[seps.length - 1];
  const tail = last ? digits.length - digits.lastIndexOf(last) - 1 : 0, kinds = new Set(seps).size;
  // the last mark is a decimal point unless exactly three digits follow it ("1,200"); "0.125" and "1,234.567" are decimals too
  const decimal = Boolean(last) && /[.,]/.test(last) && seps.filter((s) => s === last).length === 1 && (tail !== 3 || kinds > 1 || digits.startsWith('0'));
  const whole = decimal ? digits.slice(0, digits.lastIndexOf(last)) : digits;
  const groups = whole.split(/\D/);
  if (groups.length > 1 && (groups[groups.length - 1].length !== 3 || groups.slice(1).some((g) => g.length < 2 || g.length > 3))) return null; // "5 10" is two numbers
  const value = parseFloat(groups.join('') + (decimal ? `.${digits.slice(-tail)}` : ''));
  const minus = /[-−]\s*\D?\s*$/.test(m[1]);
  return {text, pre: minus ? m[1].replace(/[-−]/, '') : m[1], post: m[3], value: minus ? -value : value, decimals: decimal ? tail : 0, point: decimal ? last : '.', group: groups.length > 1 ? whole.match(/\D/)[0] : ''};
};
/** another value, written the way the user wrote theirs: 412 in the style of "€1,200" is "€412" */
export const formatCount = (p, value) => {
  const [int, frac] = Math.abs(value).toFixed(p.decimals).split('.');
  const body = (p.group ? int.replace(/\B(?=(\d{3})+$)/g, p.group) : int) + (frac ? p.point + frac : '');
  return `${value < 0 && /[1-9]/.test(body) ? '-' : ''}${p.pre}${body}${p.post}`;
};
/** the numbers of a line chart: [3, 5, 9], ["€3", "€5"] or "3, 5, 9". Anything that is not a number comes back as null in its place */
export const chartPoints = (show) => (Array.isArray(show) ? show : has(show) ? String(show).split(/\s*[,;]\s+|\s+|,/).filter(Boolean) : []).map(parseCount);
/** the two labels: ["Jan", "Dec"] or "Jan, Dec"; left out, the first and last number themselves */
export const chartLabels = (labels, points) => {
  const l = Array.isArray(labels) ? labels : has(labels) ? String(labels).split(/\s*,\s*/) : null;
  return l ? l.map((x) => String(x).trim()) : [points[0]?.text ?? '', points[points.length - 1]?.text ?? ''];
};

/** what is wrong with a scene, in words that say what to type instead, or null when it is fine */
export const sceneProblem = (b) => {
  const obj = String(b?.obj);
  if (!isScene(obj)) {
    if (/^(icon|model):/.test(obj) && has(b.show)) return `"${obj}" cannot show "${Array.isArray(b.show) ? b.show.join(', ') : b.show}". Remove "show", or use a scene that can: ${Object.keys(SCENES).filter((s) => s !== 'BigWords').join(', ')}`;
    return null;
  }
  const show = Array.isArray(b.show) ? b.show.join(', ') : has(b.show) ? String(b.show).trim() : '';
  if (obj === 'CountUp') {
    if (!show) return 'CountUp needs the number it counts to. Type for example "show": "38"';
    if (!/\d/.test(show)) return `CountUp counts to a number, and "${show}" has none. Type for example "show": "38"`;
    if (!parseCount(show)) return `CountUp counts to one number, and "${show}" has more than one. Type for example "show": "38", or use "obj": "BigWords" for "${show}"`;
    if (show.length > 10) return `"${show}" is too long to be big. Shorten the number, for example "show": "1.2M", and put the rest in "cap"`;
    if (has(b.from) && (!parseCount(b.from) || !/^[-−]?[\d.,]+$/.test(String(b.from).trim()))) return `"from" is the number it starts at, and "${b.from}" is not one. Type "from": 0, or leave it out`;
  }
  if (obj === 'BigWords') {
    if (has(show)) return `BigWords shows its caption. Type "cap": "${show}" and remove "show"`;
    const w = String(b.cap ?? '').trim().split(/\s+/).filter(Boolean);
    if (w.length > 3) return `BigWords takes 1 to 3 words, and "${w.join(' ')}" has ${w.length}. Type for example "cap": "${w.slice(0, 3).join(' ')}"`;
    if (w.some((x) => x.length > 16)) return `"${w.find((x) => x.length > 16)}" is too long to be huge. Use a shorter word`;
  }
  if (obj === 'Price' || obj === 'Board') {
    if (!has(b.was) || !show) return `${obj} needs the old and the new price. Type for example "was": "${has(b.was) ? b.was : '€40'}", "show": "${show || '€25'}"`;
    if (!/\d/.test(String(b.was))) return `"was" is the old price, and "${b.was}" has no number. Type for example "was": "€40"`;
    if (String(b.was).trim() === show) return `the old and the new price are both "${show}". Change "was" to the old price`;
    for (const [k, v] of [['was', String(b.was).trim()], ['show', show]]) if (v.length > 10) return `"${v}" is too long for a price. Type only the price, for example "${k}": "€25", and put the rest in "cap"`;
  }
  if (obj === 'LineChart') {
    const pts = chartPoints(b.show);
    if (pts.length < 2 || pts.length > 12) return `LineChart needs 2 to 12 numbers, and this has ${pts.length}. Type for example "show": [3, 5, 4, 9]`;
    const bad = pts.findIndex((p) => !p);
    if (bad >= 0) return `LineChart draws numbers, and "${Array.isArray(b.show) ? b.show[bad] : String(b.show).split(/\s*[,;]\s+|\s+|,/).filter(Boolean)[bad]}" is not one. Type for example "show": [3, 5, 4, 9]`;
    const l = chartLabels(b.labels, pts);
    if (has(b.labels) && l.length !== 2) return `LineChart takes two labels, one for the start and one for the end. Type for example "labels": ["Jan", "Dec"]`;
    if (l.some((x) => x.length > 12)) return `the label "${l.find((x) => x.length > 12)}" is too long. Use 12 letters or fewer, for example "labels": ["Jan", "Dec"]`;
  }
  if (obj === 'Meter') {
    if (!show) return 'Meter shows the price of the ride. Type for example "show": "$45"';
    if (!parseCount(show)) return `Meter shows one price, and "${show}" is not one. Type for example "show": "$45"`;
    if (show.length > 8) return `"${show}" is too long for the meter. Type only the price, for example "show": "$45", and put the rest in "cap"`;
  }
  if (obj === 'Sofa' && has(b.board) && String(b.board).trim().length > 12) return `"${b.board}" is too long for the tag on the sofa. Type for example "board": "20% off"`;
  if (['Airport', 'Ride'].includes(obj) && has(b.sign) && String(b.sign).trim().length > 18) return `"${b.sign}" is too long for a sign. Use 18 letters or fewer`;
  if (['Shop', 'Delivery', 'Order'].includes(obj)) {
    const things = (Array.isArray(b.show) ? b.show : [b.show]).filter(has).map(String);
    const odd = things.find((t) => !/^(icon|model):\S+$/.test(t) && !(t in GOODS));
    if (obj !== 'Order' && things.includes('Taxi')) return obj === 'Shop' ? 'a taxi has no shop front. Use "obj": "Airport", with the name in "sign"' : 'a taxi brings people, not parcels. Use "obj": "Ride"';
    if (odd) return `${obj} shows "Bouquet", "Burger", "Sofa"${obj === 'Order' ? ', "Taxi"' : ''} or ready objects, and "${odd}" is not one. Type for example "show": ["Bouquet"] or "show": ["icon:coffee"]`;
    if (things.length > 4) return `${obj} shows 1 to 4 objects, and this has ${things.length}. Keep the most important ones`;
    if (has(b.sign) && String(b.sign).trim().length > 18) return `"${b.sign}" is too long for a sign. Use 18 letters or fewer`;
    if (has(b.board) && String(b.board).trim().length > 24) return `"${b.board}" is too long for the price board. Type for example "board": "$20 a bouquet"`;
  } else if (PLACE_NAMES.includes(obj)) {
    const things = (Array.isArray(b.show) ? b.show : [b.show]).filter(has).map(String);
    if (!things.length || things.length > 4) return `${obj} shows 1 to 4 objects, the most important one first, and this has ${things.length}. Type for example "show": ["model:burger", "model:ketchup"]`;
    const odd = things.find((t) => !/^(icon|model):\S+$/.test(t) && t !== 'Flower');
    if (odd) return `${obj} shows ready objects, and "${odd}" is not one. Type its full name, for example "model:burger" or "icon:scissors"`;
    if (has(b.sign) && String(b.sign).trim().length > 18) return `"${b.sign}" is too long for a sign. Use 18 letters or fewer`;
  }
  return null;
};
