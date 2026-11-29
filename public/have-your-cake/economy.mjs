// Have Your Cake: the rules. Pure functions over the save object, imported by the game and by sim.mjs.
// Crumbs: knocked loose by every catch. Cupcakes: baked from crumbs, kept in the air. Layers: many cupcakes stacked
// into one layer of the Last Layer Cake. Each layer deals a tarot card, laid upright or reversed (never both).

export const LAYERS = 7;
export const STACK = [12, 18, 24, 30, 35, 40, 45];        // cupcakes per layer
export const LAYER_MULT = 1.6;                              // every layer multiplies crumbs
export const BAKE_BASE = 10, BAKE_GROWTH = 1.1, CUP_WORTH = 0.2;
export const LAYER_PRICE = [1, 9, 75, 500, 2800, 13000, 55000];   // the first cupcake of each layer, ×10 crumbs
export const POUNCE_TAPS = 10;                            // a pounce returns this many taps' worth of crumbs
export const POUNCE_EVERY = 40;                           // seconds between Lorna's pounces (on average)
export const OFFLINE_RATE = 0.25, OFFLINE_CAP = 2 * 3600;

// One card per layer: [upright, reversed]. Each reading names exactly what it does: Clink hates surprises.
export const CARDS = [
  { id: 'magician', num: 'I', name: 'The Magician', sub: 'the Juggler',
    u: { name: 'Quick Hands', desc: 'Your catches knock loose ×2 crumbs.', joke: 'Upright, the Juggler is skill. Clink reads it as "tap faster" and is not wrong.' },
    r: { name: 'Many Hands', desc: 'Every cupcake in the air counts twice.', joke: 'Reversed, the Juggler is trickery. Clink does not do tricks. It does arithmetic.' } },
  { id: 'wheel', num: 'X', name: 'Wheel of Fortune', sub: 'turning',
    u: { name: 'Steady Wheel', desc: 'Each cupcake in the air raises the next one\'s price 6%, not 10%.', joke: 'Fortune, but predictable. The only kind Clink accepts.' },
    r: { name: 'Double Batch', desc: 'Every bake makes two cupcakes.', joke: 'The wheel turns twice. The oven, startled, follows.' } },
  { id: 'star', num: 'XVII', name: 'The Star', sub: 'hope',
    u: { name: 'Night Watch', desc: 'Time away earns at half rate, not a quarter, and creatures catch ×1.3.', joke: 'The wood keeps juggling after dark. Clink keeps an eye on it from the card.' },
    r: { name: 'Wishing', desc: 'Your catches knock loose ×2 crumbs.', joke: 'Clink wishes on a star for exactly twice the crumbs. The star, relieved by the precision, obliges.' } },
  { id: 'strength', num: 'VIII', name: 'Strength', sub: 'the lion',
    u: { name: 'Gentle Paws', desc: 'Lorna pounces three times as often.', joke: 'On the card a woman closes a lion\'s jaws. Lorna, a lynx, has opinions about the casting.' },
    r: { name: 'Strong Arms', desc: 'Creatures catch ×2.', joke: 'The whole wood, it seems, has been doing push-ups.' } },
  { id: 'hermit', num: 'IX', name: 'The Hermit', sub: 'the lantern',
    u: { name: 'Lantern', desc: 'Layers need a quarter fewer cupcakes.', joke: 'By lantern light the cake looks bigger. It is not. But it needs less.' },
    r: { name: 'Solitude', desc: 'All crumbs ×1.5.', joke: 'The Hermit, reversed, stands on his head. Crumbs fall out of his pockets.' } },
  { id: 'sun', num: 'XIX', name: 'The Sun', sub: 'joy',
    u: { name: 'High Noon', desc: 'Your catches knock loose ×3 crumbs.', joke: 'A child on a white horse. Clink checks the horse for cupcakes. None.' },
    r: { name: 'Long Shadows', desc: 'Creatures catch ×3.', joke: 'The sun, upside down, sets over the wood. Everybody juggles by the last light.' } },
];

// The wood, one card each: catches per second once they join the circle.
export const CREATURES = [
  { id: 'beetle', name: 'The Beetle', rate: 0.3, cost: 150, at: 1, desc: 'Another one joins the juggling circle: 0.3 catches a second.', joke: 'The Beetle eats leaves and is eaten by the Shrew. Tonight it catches a cupcake instead. It looks around for the catch.' },
  { id: 'shrew', name: 'The Shrew', rate: 0.6, cost: 2000, at: 1, desc: 'Another one joins the juggling circle: 0.6 catches a second.', joke: 'A shrew must eat its own weight every day. It has decided juggling counts.' },
  { id: 'owl', name: 'The Owl', rate: 1, cost: 1.5e4, at: 2, desc: 'Another one joins the juggling circle: 1 catch a second.', joke: 'Silent flight, perfect night vision, terrible at catching anything round.' },
  { id: 'fox', name: 'The Fox', rate: 1.6, cost: 1.2e5, at: 3, desc: 'Another one joins the juggling circle: 1.6 catches a second.', joke: 'The Fox has been pretending to be in the circle for an hour. Now it officially is.' },
  { id: 'lynx', name: 'Lorna the Lynx', rate: 2.5, cost: 8e5, at: 4, desc: 'Lorna stops pouncing from the bushes and joins the circle: 2.5 catches a second.', joke: 'All this time, every pounce was a "yes please". In the wild, a tossed snack is an invitation.' },
  { id: 'bear', name: 'The Bear', rate: 4, cost: 5e6, at: 5, desc: 'Another one joins the juggling circle: 4 catches a second.', joke: 'Top of the food chain. Holds a cupcake like a teacup, little claw out.' },
];

export const UPGRADES = [
  { id: 'toss', kind: 'lvl', max: 20, name: 'Higher Toss', base: 15, growth: 1.9, at: 0,
    desc: 'Toss higher: each of your catches knocks loose ×1.15 crumbs.', joke: 'Higher tosses, longer falls, harder landings. Crumbs everywhere.' },
  { id: 'sprinkle', kind: 'lvl', max: 12, name: 'Sprinkles', base: 300, growth: 2.3, at: 1,
    desc: 'All crumbs ×1.12, yours and the creatures\'.', joke: 'Sprinkles come off at the slightest bump. Which is the point.' },
  { id: 'oven1', kind: 'up', name: 'Toadstool Oven', cost: 1500, at: 1,
    desc: 'Cupcakes bake for 30% fewer crumbs.', joke: 'A hollow toadstool, warm all the way through. Nobody asks why.' },
  { id: 'oven2', kind: 'up', name: 'Ember Oven', cost: 4e5, at: 3,
    desc: 'Cupcakes bake for 30% fewer crumbs again.', joke: 'Built round a fallen star. Or a coal. The narrator was not told which.' },
  { id: 'bib', kind: 'odd', name: 'A Bib', cost: 250, at: 1,
    desc: 'A bib, for the first proper meal.', joke: 'Clink puts on the bib. The bib falls straight through Clink and lands on the moss. The narrator lowers his voice.' },
  { id: 'fork', kind: 'odd', name: 'A Fork', cost: 6000, at: 2,
    desc: 'A fork, to eat a cupcake properly.', joke: 'Clink lifts the fork. The fork goes through the hole in the middle and sticks in the ground, upright, like a little flag.' },
  { id: 'bell', kind: 'odd', name: 'A Bell for Lorna', cost: 3e4, at: 2,
    desc: 'A little bell on Lorna\'s collar, so every pounce jingles first.', joke: 'No more surprises. Clink sleeps better. Lorna rather likes the jingle.' },
  { id: 'hide', kind: 'odd', name: 'The Crew\'s Hide', cost: 3e5, at: 3,
    desc: 'A camouflaged hide in the bushes, where the film crew sits.', joke: 'Every documentary has one. A lens peeks out. Somebody in there is eating a sandwich, very quietly.' },
  { id: 'square', kind: 'odd', name: 'A Square Cupcake', cost: 3e6, at: 4,
    desc: 'One square cupcake, volleyed between two little paddles.', joke: 'On 29 November 1972, a square ball first bounced between two paddles in an arcade game. The crew have it on a monitor in the hide. Lorna wants a go.' },
];

export const CREATURE_GROWTH = 1.5;
export const BY_ID = Object.fromEntries([...UPGRADES, ...CREATURES.map(c => ({ ...c, kind: 'creature', max: c.id === 'lynx' ? 1 : 8 }))].map(u => [u.id, u]));
export const SHOP = Object.values(BY_ID);

export function fresh() {
  return { crumbs: 0, total: 0, cup: 1, baked: 0, layer: 0, cards: {}, up: {}, seen: {}, time: 0, taps: 0,
    pounces: 0, ended: false, given: false, last: 0 };
}
export function load(o) {
  const S = Object.assign(fresh(), o || {});
  S.cards = { ...(o && o.cards) }; S.up = { ...(o && o.up) }; S.seen = { ...(o && o.seen) };
  return S;
}

const card = (S, id) => S.cards[id];
const lvl = (S, id) => S.up[id] || 0;
export const has = (S, id) => lvl(S, id) > 0;

export function globalMult(S) {
  let m = LAYER_MULT ** S.layer * 1.12 ** lvl(S, 'sprinkle');
  if (card(S, 'hermit') === 'r') m *= 1.5;
  return m;
}
export function cupFactor(S) { return 1 + S.cup * CUP_WORTH * (card(S, 'magician') === 'r' ? 2 : 1); }
export function tapMult(S) {
  let m = 1.15 ** lvl(S, 'toss');
  if (card(S, 'magician') === 'u') m *= 2;
  if (card(S, 'star') === 'r') m *= 2;
  if (card(S, 'sun') === 'u') m *= 3;
  return m;
}
export function tapGain(S) { return tapMult(S) * cupFactor(S) * globalMult(S); }
export function catchRate(S) {
  let r = 0; for (const c of CREATURES) r += c.rate * lvl(S, c.id);
  if (card(S, 'star') === 'u') r *= 1.3;
  if (card(S, 'strength') === 'r') r *= 2;
  if (card(S, 'sun') === 'r') r *= 3;
  return r;
}
export function idleRate(S) { return catchRate(S) * cupFactor(S) * globalMult(S); }
export function pounceEvery(S) { return has(S, 'lynx') ? Infinity : POUNCE_EVERY / (card(S, 'strength') === 'u' ? 3 : 1); }
export function pounceGain(S) { return POUNCE_TAPS * tapGain(S); }
export function offlineRate(S) { return card(S, 'star') === 'u' ? 0.5 : OFFLINE_RATE; }

export function bakeCost(S) {
  const g = card(S, 'wheel') === 'u' ? 1.06 : BAKE_GROWTH;
  let c = BAKE_BASE * LAYER_PRICE[Math.min(S.layer, LAYERS - 1)] * g ** S.cup;
  if (has(S, 'oven1')) c *= 0.7;
  if (has(S, 'oven2')) c *= 0.7;
  return Math.ceil(c);
}
export function bakeMakes(S) { return card(S, 'wheel') === 'r' ? 2 : 1; }
export function canBake(S) { return !S.ended && S.layer < LAYERS && S.crumbs >= bakeCost(S); }
export function bake(S) {
  if (!canBake(S)) return false;
  S.crumbs -= bakeCost(S); const n = bakeMakes(S); S.cup += n; S.baked += n; return true;
}
export function stackCost(S) {
  if (S.layer >= LAYERS) return Infinity;
  return Math.ceil(STACK[S.layer] * (card(S, 'hermit') === 'u' ? 0.75 : 1));
}
export function canStack(S) { return !S.ended && S.cup >= stackCost(S) && !pendingCard(S); }
export function stack(S) {
  if (!canStack(S)) return false;
  S.cup -= stackCost(S); S.layer++; return true;
}
// The card a new layer dealt that hasn't been laid yet.
export function pendingCard(S) {
  for (let i = 0; i < Math.min(S.layer, CARDS.length); i++) if (!S.cards[CARDS[i].id]) return CARDS[i];
  return null;
}
export function lay(S, id, way) {
  const c = pendingCard(S);
  if (!c || c.id !== id || (way !== 'u' && way !== 'r')) return false;
  S.cards[id] = way; return true;
}
export const cakeDone = S => S.layer >= LAYERS;

export function cost(S, id) {
  const u = BY_ID[id];
  if (u.kind === 'lvl') return Math.ceil(u.base * u.growth ** lvl(S, id));
  if (u.kind === 'creature') return Math.ceil(u.cost * CREATURE_GROWTH ** lvl(S, id));
  return u.cost;
}
export function maxed(S, id) { const u = BY_ID[id]; return u.max ? lvl(S, id) >= u.max : has(S, id); }
export function unlocked(S, id) {
  const u = BY_ID[id];
  if (S.layer < u.at) return false;
  if (id === 'bell') return S.pounces > 0;
  return true;
}
export function canBuy(S, id) { return !S.ended && !maxed(S, id) && unlocked(S, id) && S.crumbs >= cost(S, id); }
export function buy(S, id) {
  if (!canBuy(S, id)) return false;
  S.crumbs -= cost(S, id); S.up[id] = lvl(S, id) + 1; return true;
}
// Revealed once their layer arrives and stay until bought (never hidden again for lack of crumbs).
export function reveal(S) {
  const fresh = [];
  for (const u of SHOP) if (!S.seen[u.id] && unlocked(S, u.id) && (S.total >= cost(S, u.id) * 0.4 || u.at > 0)) { S.seen[u.id] = 1; fresh.push(u.id); }
  return fresh;
}
export const visible = S => SHOP.filter(u => S.seen[u.id] && !maxed(S, u.id));
export const bought = S => SHOP.filter(u => !u.max && has(S, u.id) || u.id === 'lynx' && has(S, u.id));

export function earn(S, n) { S.crumbs += n; S.total += n; }
export function tick(S, dt) { if (S.ended) return 0; S.time += dt; const g = idleRate(S) * dt; earn(S, g); return g; }
export function tap(S) { if (S.ended) return 0; const g = tapGain(S); S.taps++; earn(S, g); return g; }
export function pounce(S) { S.pounces++; const g = pounceGain(S); earn(S, g); return g; }
export function offline(S, secs) {
  const t = Math.min(OFFLINE_CAP, Math.max(0, secs));
  const g = idleRate(S) * t * offlineRate(S); earn(S, g); return { secs: t, gain: g };
}

// Progress toward the drive: layers of the Last Layer Cake, with the current layer's cupcakes as the fraction.
export function progress(S) {
  if (cakeDone(S)) return 1;
  return (S.layer + Math.min(1, S.cup / stackCost(S))) / LAYERS;
}
export function phaseOf(S) {
  if (S.ended || S.given || cakeDone(S)) return 'end';
  return S.layer >= 6 ? 'crest' : S.layer >= 3 ? 'circle' : 'dusk';
}

export function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
  const u = ['', 'k', 'M', 'B', 'T'];
  let i = 0; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
}
