// Return to Sender: the rules, with no DOM in them, so the pacing sim (sim.mjs) plays the real game.
//
// One resource, light. A turn of the crank smelts (1 + ingots) × lure × dark of it.
//   lure: the glow you hold is the bait. lure = 1 + sqrt(light) / LURE_D(lanterns). Pouring spends light, so it dims the bait.
//   dark: every lamp out on Marrow Lane multiplies the swarm by DARK_STEP.
// The Recipe Book: pour two things you have together to discover a third. Three discoveries can be cast again.

export const BASES = ['glow', 'letter', 'iron'];
export const LAMPS = 6;
export const DARK_STEP = 1.15;
export const BOOK_AT = 5;          // the book opens once you've smelted this much
export const MAX_SPIN = 1.6;       // turns a second, flat out

// kind: tool (cast again, up to max) | real (one-off with an effect) | lamp (puts out lamp n) | silly | moon
// cost grows by `grow` each casting.
export const RECIPES = [
  { id: 'ingot', a: 'glow', b: 'glow', kind: 'tool', cost: 8, grow: 1.5, max: 14 },
  { id: 'chain', a: 'letter', b: 'letter', kind: 'silly', cost: 14 },
  { id: 'glowletter', a: 'glow', b: 'letter', kind: 'lamp', lamp: 1, cost: 22 },
  { id: 'gear', a: 'glow', b: 'iron', kind: 'real', cost: 45 },
  { id: 'notice', a: 'iron', b: 'letter', kind: 'lamp', lamp: 2, cost: 80 },
  { id: 'lantern', a: 'ingot', b: 'iron', kind: 'tool', cost: 70, grow: 1.9, max: 6 },
  { id: 'gnome', a: 'ingot', b: 'ingot', kind: 'silly', cost: 130 },
  { id: 'knocker', a: 'iron', b: 'iron', kind: 'lamp', lamp: 3, cost: 200 },
  { id: 'moth', a: 'gear', b: 'letter', kind: 'tool', cost: 110, grow: 1.6, max: 8 },
  { id: 'guesswho', a: 'glowletter', b: 'chain', kind: 'silly', cost: 300 },
  { id: 'skylantern', a: 'ingot', b: 'letter', kind: 'lamp', lamp: 4, cost: 520 },
  { id: 'arrow', a: 'notice', b: 'glow', kind: 'silly', cost: 700 },
  { id: 'walker', a: 'gnome', b: 'gear', kind: 'lamp', lamp: 5, cost: 1100 },
  { id: 'cuckoo', a: 'knocker', b: 'gear', kind: 'silly', cost: 1600 },
  { id: 'cosy', a: 'lantern', b: 'iron', kind: 'lamp', lamp: 6, cost: 2400 },
  { id: 'airmail', a: 'moth', b: 'glowletter', kind: 'silly', cost: 3200 },
  { id: 'moon', a: 'skylantern', b: 'lantern', kind: 'moon', cost: 9000 },
];
export const BY_ID = Object.fromEntries(RECIPES.map(r => [r.id, r]));
export const TOOLS = RECIPES.filter(r => r.kind === 'tool').map(r => r.id);
export const DISCOVERIES = RECIPES.length;

export const fresh = () => ({ light: 0, total: 0, turns: 0, time: 0, lv: {}, pours: 0, book: false, handed: false, ended: false });

export const lv = (S, id) => (S.lv && S.lv[id]) || 0;
export const has = (S, id) => BASES.includes(id) || lv(S, id) > 0;
export const found = S => RECIPES.filter(r => lv(S, r.id) > 0).length;
export const lampsOut = S => RECIPES.filter(r => r.kind === 'lamp' && lv(S, r.id) > 0).length;
export const lampOut = (S, n) => RECIPES.some(r => r.lamp === n && lv(S, r.id) > 0);

export const pairKey = (a, b) => [a, b].sort().join('+');
const PAIRS = Object.fromEntries(RECIPES.map(r => [pairKey(r.a, r.b), r]));
export const recipeFor = (a, b) => PAIRS[pairKey(a, b)] || null;

export const cost = (S, id, at = lv(S, id)) => { const r = BY_ID[id]; return Math.round(r.cost * Math.pow(r.grow || 1, at)); };
export const maxed = (S, id) => lv(S, id) >= (BY_ID[id].max || 1);
// Things a recipe could still be poured from: both parts in hand and not yet discovered.
export const leads = S => RECIPES.filter(r => !lv(S, r.id) && has(S, r.a) && has(S, r.b));
// A thing is still useful on the shelf while some undiscovered recipe needs it.
export const useful = (S, id) => RECIPES.some(r => !lv(S, r.id) && (r.a === id || r.b === id));
export const blocked = (S, id) => id === 'moon' && lampsOut(S) < LAMPS;

// ---------- rates ----------
export const lureD = (S, o = {}) => 40 / (1 + 0.3 * (o.lantern ?? lv(S, 'lantern')));
export const lure = (S, o = {}) => 1 + Math.sqrt(Math.max(0, o.light ?? S.light)) / lureD(S, o);
export const dark = (S, o = {}) => Math.pow(DARK_STEP, o.lamps ?? lampsOut(S));
export const INGOT = 0.25;
export const base = (S, o = {}) => 1 + INGOT * (o.ingot ?? lv(S, 'ingot'));
export const perTurn = (S, o = {}) => base(S, o) * lure(S, o) * dark(S, o);
export const mothRate = (S, o = {}) => 0.14 * (o.moth ?? lv(S, 'moth'));          // turns a second, on their own
export const coast = (S, o = {}) => ((o.gear ?? lv(S, 'gear')) ? 5 : 2);           // seconds a flick keeps it spinning

export function turn(S, n = 1) {
  let got = 0;
  // In small steps, so a long coast doesn't use a stale lure.
  for (let left = n; left > 1e-9;) { const d = Math.min(left, 0.25), g = perTurn(S) * d; S.light += g; got += g; left -= d; }
  S.total += got; S.turns += n;
  if (!S.book && S.total >= BOOK_AT) S.book = true;
  return got;
}
export const canPour = (S, id) => !maxed(S, id) && !blocked(S, id) && has(S, BY_ID[id].a) && has(S, BY_ID[id].b) && S.light >= cost(S, id);
export function pour(S, id) {
  if (!canPour(S, id)) return false;
  S.light -= cost(S, id); S.lv[id] = lv(S, id) + 1; S.pours++;
  return true;
}
// 10 p.m. to 6 a.m. across the seventeen discoveries.
export const clockMin = S => Math.round(22 * 60 + 480 * found(S) / DISCOVERIES);
