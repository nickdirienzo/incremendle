// Nothing to Write Home About: the rules, with no drawing or sound, so the pacing sim plays the real game.
// One currency (postcards). Five things to plant, each making the one below it: sprouts grow postcards,
// racks seed sprouts, kiosks put up racks, gift shops open kiosks, visitor centres build gift shops.
// Rubbing a postcard pays a little of everything; rubbing without a pause builds a streak.

export const TIERS = [
  { id: 'sprout', name: 'Card sprout', plural: 'card sprouts', base: 10, grow: 1.15, rate: 0.1, at: 0,
    desc: 'A postcard on a stem. Passing drivers pick the ripe ones.', joke: 'Plant one, get more. That is how it has always worked for bulbs.' },
  { id: 'rack', name: 'Spinner rack', plural: 'spinner racks', base: 300, grow: 1.2, rate: 1 / 110, at: 1,
    desc: 'It spins. Cards fall off the bottom and take root.', joke: 'Squeaks on the turn. The pigeons call it "the crowd".' },
  { id: 'kiosk', name: 'Kiosk', plural: 'kiosks', base: 8000, grow: 1.22, rate: 1 / 190, at: 2,
    desc: 'A small shed that keeps putting spinner racks outside.', joke: 'Open nine till five. Staffed by nobody. Smells faintly of garlic.' },
  { id: 'shop', name: 'Gift shop', plural: 'gift shops', base: 200000, grow: 1.25, rate: 1 / 300, at: 3,
    desc: 'Opens kiosks the way a bulb splits cloves.', joke: 'Exit through the gift shop. Mind the traffic.' },
  { id: 'centre', name: 'Visitor centre', plural: 'visitor centres', base: 6000000, grow: 1.3, rate: 1 / 450, at: 4,
    desc: 'Builds gift shops. Has a leaflet about itself.', joke: 'There is a scale model of the roundabout inside. It is to scale.' },
];
export const TIER = Object.fromEntries(TIERS.map((t, i) => [t.id, i]));

// The judge's standards. Each rosette doubles every postcard and lets the next thing be planted.
export const ROSETTES = [
  { name: 'Commended', at: 1500, streak: 8, verdict: 'Little to write home about.' },
  { name: 'Bronze', at: 50000, streak: 12, verdict: 'Something to write home about.' },
  { name: 'Silver', at: 1500000, streak: 16, verdict: 'Plenty to write home about.' },
  { name: 'Silver-Gilt', at: 45000000, streak: 20, verdict: 'A great deal to write home about.' },
  { name: 'Gold', at: 900000000, streak: 25, verdict: 'Write home at once.' },
];
export const VERDICT0 = 'Nothing to write home about.';
export const BASE_WINDOW = 2.5;

const up = (id, name, kind, max, cost, mult, show, desc, joke) => ({ id, name, kind, max, cost, mult, show, desc, joke });
export const UPGRADES = [
  up('tache', 'False moustache', 'odd', 1, 25, 1, S => S.out >= 8, 'Part of the cover. His papers say "Allium, ornamental".', 'A disguise, there. Bold choice. You can still tell he is a garlic. You can tell from the next postcode.'),
  up('grease', 'Elbow grease', 'real', 5, 40, 7, S => S.out >= 20, 'A tin of it. Every rub scents more postcards.', 'He has no elbows, but he has got the tin, and at this level that is what counts.'),
  up('bottle', 'Water bottle', 'real', 1, 150, 1, S => S.out >= 70, 'Longer to catch your breath before a streak is lost.', 'Hydration. The sports scientists insist. He is ninety percent water and ten percent smell.'),
  up('wiper', 'Windscreen wiper', 'real', 3, 250, 30, S => S.out >= 120, 'Found on the verge. It rubs on its own, back and forth, forever.', 'A substitute warming up on the touchline. Tireless. No personality whatsoever.'),
  up('drum', 'Oil drum', 'odd', 1, 400, 1, S => S.out >= 200, 'The road crew left it. They said island, so he has learned the steel pan.', 'And the home fans have brought a band. It is one garlic and a drum.'),
  up('compost', 'Bag of compost', 'real', 4, 900, 30, S => S.rosettes >= 1, 'Card sprouts grow twice the postcards.', 'Peat-free, and I am told that matters a great deal to the judge.'),
  up('cones', 'Training cones', 'real', 3, 600, 25, S => S.rosettes >= 1, 'Follow-through: each rub also shakes loose more of what the bed is growing.', 'Cones out. You love to see the basics done properly.'),
  up('squash', 'Orange squash', 'real', 3, 2000, 22, S => S.rosettes >= 1, 'A longer streak keeps paying: the streak bonus tops out higher.', 'Half-time oranges, in drink form. Weak, as is traditional.'),
  up('palm', 'Inflatable palm', 'odd', 1, 3000, 1, S => S.out >= 1500, 'They said island. An island has a palm tree.', 'It has a slow puncture, and frankly so has the season, but it is UP.'),
  up('flag', 'Chequered flag', 'real', 2, 5000, 40, S => S.rosettes >= 2, 'A longer lap of honour on every tenth rub of a streak.', 'Wrong sport, but nobody at the ring road is going to tell him.'),
  up('sign', 'Brown tourist sign', 'real', 3, 20000, 40, S => S.rosettes >= 2, 'Racks, kiosks, shops and centres all work half as fast again.', 'The handler has asked that it be taken down. It has been made bigger.'),
  up('chair', 'Deckchair', 'odd', 1, 30000, 1, S => S.out >= 15000, 'For the beach. The beach is a strip of gravel by the second exit.', 'He cannot sit. He is a sphere. He has bought it for the look of the thing.'),
  up('shades', 'Sunglasses', 'odd', 1, 200000, 1, S => S.out >= 100000, 'Completes the disguise.', 'Unrecognisable now. A garlic in a moustache AND sunglasses. Could be anyone.'),
  up('bunting', 'Bunting', 'odd', 1, 2000000, 1, S => S.out >= 1000000, 'The Program sent a memo: please be less noticeable.', 'And that is the reply to the memo, going up now between the lamp posts.'),
  up('buoy', 'Lifebuoy', 'odd', 1, 20000000, 1, S => S.out >= 10000000, 'Every island should have one. Health and safety.', 'The nearest open water is a puddle by the exit for the bypass. Safety first.'),
];
export const BY_ID = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

export const defaults = () => ({
  cards: 0, out: 0, time: 0, started: false, ended: false, endKind: '', rosettes: 0, choosing: false,
  bought: [0, 0, 0, 0, 0], have: [0, 0, 0, 0, 0], up: {}, seen: {}, tseen: 0,
  streak: 0, best: 0, rubs: 0, lastRub: -99, wipe: 0, insp: null, fails: 0, marks: 0, last: 0, boughtOpen: false,
});
export function load(raw) {
  const S = Object.assign(defaults(), raw && typeof raw === 'object' ? raw : {});
  for (const k of ['bought', 'have']) { if (!Array.isArray(S[k])) S[k] = [0, 0, 0, 0, 0]; S[k] = [0, 1, 2, 3, 4].map(i => +S[k][i] || 0); }
  if (!S.up || typeof S.up !== 'object') S.up = {};
  if (!S.seen || typeof S.seen !== 'object') S.seen = {};
  S.insp = null; S.streak = 0; S.lastRub = -99;
  return S;
}

export const lvl = (S, id) => S.up[id] || 0;
export const mult = S => 2 ** S.rosettes;
export const sproutEach = S => TIERS[0].rate * 2 ** lvl(S, 'compost') * mult(S);
export const signMult = S => 1.5 ** lvl(S, 'sign');
// How many of the tier below one of these makes per second.
export const makes = (S, i) => i === 0 ? sproutEach(S) : TIERS[i].rate * signMult(S);
export const pps = S => S.have[0] * sproutEach(S);
export const power = S => 3 ** lvl(S, 'grease');
export const share = S => [0.15, 0.3, 0.5, 0.8][lvl(S, 'cones')];
export const cap = S => [1.5, 2, 2.5, 3][lvl(S, 'squash')];
export const window_ = S => lvl(S, 'bottle') ? 4 : BASE_WINDOW;
export const streakMult = (S, n = S.streak) => Math.min(cap(S), 1 + 0.05 * n);
export const capAt = S => Math.round((cap(S) - 1) / 0.05);
export const lapSecs = S => [5, 10, 15][lvl(S, 'flag')];
export const wiperEvery = S => [0, 4, 2.5, 1.5][lvl(S, 'wiper')];
// One rub, at a given streak.
export const rubYield = (S, n = S.streak) => (power(S) * mult(S) + share(S) * pps(S)) * streakMult(S, n);

export const tierCost = (S, i) => Math.ceil(TIERS[i].base * TIERS[i].grow ** S.bought[i]);
export const tierOpen = (S, i) => S.rosettes >= TIERS[i].at;
export const cost = (S, id) => { const u = BY_ID[id]; return Math.ceil(u.cost * u.mult ** lvl(S, id)); };
export const canBuy = (S, id) => lvl(S, id) < BY_ID[id].max && S.cards >= cost(S, id);
export const visible = S => UPGRADES.filter(u => S.seen[u.id] && lvl(S, u.id) < u.max);
export const bought = S => UPGRADES.filter(u => u.max === 1 && lvl(S, u.id) >= 1);
export function reveal(S) {
  const fresh = [];
  for (const u of UPGRADES) if (!S.seen[u.id] && u.show(S)) { S.seen[u.id] = 1; fresh.push(u.id); }
  return fresh;
}
export function buy(S, id) {
  if (!canBuy(S, id)) return false;
  S.cards -= cost(S, id); S.up[id] = lvl(S, id) + 1; return true;
}
export function plant(S, i) {
  const c = tierCost(S, i);
  if (!tierOpen(S, i) || S.cards < c) return false;
  S.cards -= c; S.bought[i]++; S.have[i]++; return true;
}

export const nextRosette = S => ROSETTES[S.rosettes] || null;
export const inspectReady = S => !S.insp && !S.choosing && !S.ended && !!nextRosette(S) && S.out >= nextRosette(S).at;
export function inspect(S) {
  if (!inspectReady(S)) return false;
  S.insp = { need: nextRosette(S).streak, got: 0 }; S.streak = 0; return true;
}
const gain = (S, n) => { S.cards += n; S.out += n; return n; };

// The player (or the wiper) finishes rubbing one postcard.
export function rub(S, auto = false) {
  const ev = { auto, gain: 0 };
  S.started = true;
  if (auto) { ev.gain = gain(S, rubYield(S, 0)); return ev; }
  S.streak++; S.rubs++; S.lastRub = S.time; if (S.streak > S.best) S.best = S.streak;
  ev.streak = S.streak;
  ev.gain = gain(S, rubYield(S));
  if (S.streak % 10 === 0) { ev.lap = gain(S, lapSecs(S) * pps(S)); }
  if (S.insp) {
    S.insp.got++;
    if (S.insp.got >= S.insp.need) {
      S.insp = null; S.rosettes++; ev.rosette = S.rosettes;
      if (S.rosettes >= ROSETTES.length) { S.choosing = true; ev.gold = true; }
    }
  }
  return ev;
}

// Time passes. Returns what happened: { grown, streakLost, inspFail, autos: [...] }.
export function tick(S, dt, awayRate = 0) {
  const ev = {};
  if (S.ended) return ev;
  S.time += awayRate ? 0 : dt;
  const k = awayRate || 1;
  for (let i = 4; i >= 1; i--) S.have[i - 1] += S.have[i] * makes(S, i) * dt * k;
  ev.grown = gain(S, pps(S) * dt * k);
  if (awayRate) return ev;
  if (S.streak > 0 && S.time - S.lastRub > window_(S)) {
    ev.streakLost = S.streak; S.streak = 0;
    if (S.insp) { S.insp = null; S.fails++; ev.inspFail = true; }
  }
  const w = wiperEvery(S);
  if (w && S.started && !S.choosing) { S.wipe += dt; while (S.wipe >= w) { S.wipe -= w; (ev.autos ||= []).push(rub(S, true)); } }
  return ev;
}

// Time away: the bed keeps growing at a sliver of the speed, for up to two hours. Nobody rubs.
export const AWAY_RATE = 0.06, AWAY_CAP = 2 * 3600;
export function away(S, secs) {
  const t = Math.min(secs, AWAY_CAP), before = S.out, had = S.have.slice();
  for (let left = t; left > 0; left -= 5) tick(S, Math.min(5, left), AWAY_RATE);
  return { secs: t, cards: S.out - before, grew: S.have.map((n, i) => Math.floor(n) - Math.floor(had[i])) };
}

export const phaseOf = S => S.ended ? 'end' : S.rosettes >= 3 ? 'attraction' : S.rosettes >= 1 ? 'bloom' : 'kerb';

export function fmt(n) {
  n = Math.floor(n + 1e-6);
  if (n < 10000) return n.toLocaleString('en-US');
  const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']];
  for (const [v, s] of units) if (n >= v) { const x = n / v; return (x >= 100 ? Math.floor(x) : x >= 10 ? Math.floor(x * 10) / 10 : Math.floor(x * 100) / 100) + s; }
  return String(n);
}
export const fmtRate = n => n < 10 ? (Math.round(n * 10) / 10).toString() : fmt(n);
