// Please Remain Seated: the rules. No DOM in here, so sim.mjs plays the real game.
// The number that matters goes DOWN: moons left on the map of the current ward. A moon hangs on
// `strings` strings; snips (the shade) and chews (moths) cut strings; a moon with none left falls and
// is handed to whoever it was promised to, who raises hands (the currency).
// Chain: lamplighters light lanterns, lanterns lure moths, moths chew string.

export const WARDS = [
  { name: 'The Green', where: 'over the Green', moons: 60, strings: 1, price: 1 },
  { name: 'Church End', where: 'behind the church', moons: 180, strings: 3, price: 1.5 },
  { name: 'Market Row', where: 'above Market Row', moons: 420, strings: 9, price: 2 },
  { name: 'The Allotments', where: 'over the allotments', moons: 800, strings: 30, price: 3 },
  { name: 'Upper Fallow', where: 'up the hill', moons: 1400, strings: 90, price: 4 },
  { name: 'The Heights', where: 'on the Heights', moons: 2400, strings: 220, price: 5 },
  { name: 'Past the Sign', where: 'past the LEAVING FALLOW sign', moons: 4738, strings: 480, price: 6 },
];
export const TOTAL = WARDS.reduce((a, w) => a + w.moons, 0) + 1;   // 9,999 with the small one

export const TUNE = {
  mothEvery: 20,        // seconds per string, one moth
  lanternEvery: 480,     // seconds per moth, one lantern
  lighterEvery: 1500,    // seconds per lantern, one lamplighter
  stallAdd: 0.05,       // + price per stall
  litPer: 0.005,        // synergy "lit": + price per lantern
  hookPer: 0.03,        // synergy "lit": + lure speed per stall
  followPer: 1 / 25,    // synergy "follow": + snips per stop, per moth
  biteper: 0.02,        // synergy "follow": + moth speed per Sharper Shade level
  offCap: 2 * 3600, offRate: 0.25,
};

// Repeatable buildings. cost = base * grow^bought (free ones from the chain don't raise the price).
export const BUILD = {
  moth: { name: 'Moth', plural: 'Moths', base: 5, grow: 1.04, ward: 0, need: 3 },
  stall: { name: 'Market Stall', plural: 'Stalls', base: 18, grow: 1.085, ward: 0, need: 12 },
  lantern: { name: 'Lantern', plural: 'Lanterns', base: 40, grow: 1.055, ward: 1, need: 0 },
  lighter: { name: 'Lamplighter', plural: 'Lamplighters', base: 500, grow: 1.09, ward: 3, need: 0 },
};
export const BUILD_IDS = Object.keys(BUILD);
// Leveled upgrades.
export const UP = {
  shade: { name: 'Sharper Shade', base: 10, grow: 1.33, max: 24, ward: 0, need: 6 },
  window: { name: 'Wider Window', base: 80, grow: 4, max: 3, ward: 1, need: 0 },
};
export const UP_IDS = Object.keys(UP);
// One-offs. real: the two synergies. The rest are silly and only draw something.
export const ONE = {
  rosette: { name: 'Rosette', cost: 15, ward: 0, need: 10 },
  soapbox: { name: 'Soapbox', cost: 60, ward: 0, need: 40 },
  lit: { name: 'Lit Stalls', cost: 250, ward: 1, need: 0, real: true },
  signs: { name: 'Yard Signs', cost: 140, ward: 1, need: 0 },
  tray: { name: 'Tray Table HQ', cost: 320, ward: 2, need: 0 },
  follow: { name: 'Shade Followers', cost: 700, ward: 2, need: 0, real: true },
  card: { name: 'Safety Card', cost: 600, ward: 3, need: 0 },
  light: { name: 'Reading Light', cost: 1100, ward: 3, need: 0 },
  meteors: { name: 'Meteor Permit', cost: 1600, ward: 4, need: 0 },
  call: { name: 'Call Button', cost: 2400, ward: 4, need: 0 },
  scope: { name: 'Small Telescope', cost: 3600, ward: 5, need: 0 },
  vest: { name: 'Life Vest', cost: 5200, ward: 6, need: 0 },
};
export const ONE_IDS = Object.keys(ONE);

export const HANDS = 9999;   // every hand in Fallow; you can't be owed more than that
export const PLEAS = 4;   // how many times the town talks before the shade jams

export function fresh() {
  return {
    ward: 0, left: WARDS[0].moons, cut: 0, mapReady: false, lastMoon: false, plea: 0,
    hands: 0, earned: 0, taken: 0, stops: 0, perfects: 0, byMoth: 0,
    b: { moth: 0, stall: 0, lantern: 0, lighter: 0 }, made: { moth: 0, lantern: 0 },
    lv: { shade: 0, window: 0 }, one: {}, time: 0, ended: false,
  };
}
export const ward = S => WARDS[Math.min(S.ward, WARDS.length - 1)];
export const count = (S, id) => S.b[id] + Math.floor(S.made[id] || 0);
export const takenBefore = S => WARDS.slice(0, S.ward).reduce((a, w) => a + w.moons, 0);

export const price = (S, d = {}) => {
  const stalls = d.stall ?? count(S, 'stall'), lanterns = d.lantern ?? count(S, 'lantern'), lit = d.lit ?? S.one.lit;
  return ward(S).price * (1 + TUNE.stallAdd * stalls) * (lit ? 1 + TUNE.litPer * lanterns : 1);
};
export const biteMult = (S, d = {}) => ((d.follow ?? S.one.follow) ? 1 + TUNE.biteper * (d.shade ?? S.lv.shade) : 1);
export const mothRate = (S, d = {}) => (d.moth ?? count(S, 'moth')) / TUNE.mothEvery * biteMult(S, d);   // strings / s
export const lureMult = (S, d = {}) => ((d.lit ?? S.one.lit) ? 1 + TUNE.hookPer * (d.stall ?? count(S, 'stall')) : 1);
export const lanternRate = (S, d = {}) => (d.lantern ?? count(S, 'lantern')) / TUNE.lanternEvery * lureMult(S, d);   // moths / s
export const lighterRate = (S, d = {}) => (d.lighter ?? count(S, 'lighter')) / TUNE.lighterEvery;  // lanterns / s
export const followAdd = (S, d = {}) => ((d.follow ?? S.one.follow) ? TUNE.followPer * (d.moth ?? count(S, 'moth')) : 0);
export const snips = (S, d = {}) => 1 + (d.shade ?? S.lv.shade) + followAdd(S, d);              // strings per clean stop
export const moonsPerMin = S => mothRate(S) / ward(S).strings * 60;
// The window: half its width in scene pixels. The moon (radius MOON_R) can be judged out to REACH pixels from the
// middle; zones are shares of that reach, so a wider window makes every zone wider.
export const MOON_R = 22;
export const winHalf = (S, lv = S.lv.window) => 27 + 7 * lv;
export const reach = (S, lv = S.lv.window) => winHalf(S, lv) + MOON_R;
export const ZONE = { perfect: 0.3, good: 0.7, graze: 1.05 };
export const QUALITY = { perfect: 2, good: 1, graze: 0.5, miss: 0 };
export function judge(px, S) {   // px: distance of the moon from the middle of the window, in scene pixels
  const z = ZONE, a = Math.abs(px) / reach(S);
  return a <= z.perfect ? 'perfect' : a <= z.good ? 'good' : a <= z.graze ? 'graze' : 'miss';
}

export const buildCost = (S, id) => Math.ceil(BUILD[id].base * Math.pow(BUILD[id].grow, S.b[id]));
export const upCost = (S, id) => Math.ceil(UP[id].base * Math.pow(UP[id].grow, S.lv[id]));
const open = (S, d) => !S.lastMoon && !S.ended && (S.ward > d.ward || (S.ward === d.ward && S.taken >= d.need));
export const buildOpen = (S, id) => open(S, BUILD[id]);
export const upOpen = (S, id) => open(S, UP[id]);
export const oneOpen = (S, id) => !S.one[id] && open(S, ONE[id]);
const pay = (S, c) => (S.hands >= c ? (S.hands -= c, true) : false);
export function buyBuild(S, id) { if (!buildOpen(S, id) || !pay(S, buildCost(S, id))) return false; S.b[id]++; return true; }
export function buyUp(S, id) { if (!upOpen(S, id) || S.lv[id] >= UP[id].max || !pay(S, upCost(S, id))) return false; S.lv[id]++; return true; }
export function buyOne(S, id) { if (!oneOpen(S, id) || !pay(S, ONE[id].cost)) return false; S.one[id] = 1; return true; }

// Cut `n` strings. Returns { moons, hands } for what fell.
function cutStrings(S, n, auto) {
  if (S.mapReady || S.lastMoon || S.left <= 0) return { moons: 0, hands: 0 };
  const w = ward(S);
  S.cut += n;
  let moons = Math.min(S.left, Math.floor(S.cut / w.strings + 1e-9));
  if (!moons) return { moons: 0, hands: 0 };
  S.cut -= moons * w.strings;
  const hands = moons * price(S);
  S.left -= moons; S.taken += moons; S.earned += hands; S.hands = Math.min(HANDS, S.hands + hands);
  if (auto) S.byMoth += moons;
  if (S.left <= 0) { S.left = 0; S.cut = 0; S.mapReady = true; }
  return { moons, hands };
}
// The shade comes down. q: 'perfect' | 'good' | 'graze' | 'miss'.
export function stop(S, q) {
  S.stops++; if (q === 'perfect') S.perfects++;
  const n = snips(S) * QUALITY[q];
  return { q, snips: n, ...cutStrings(S, n, false) };
}
export function tick(S, dt, onEvent) {
  if (S.ended) return;
  S.made.lantern += lighterRate(S) * dt;
  S.made.moth += lanternRate(S) * dt;
  const r = cutStrings(S, mothRate(S) * dt, true);
  if (r.moons && onEvent) onEvent('fall', r);
}
// The map is redrawn: the next ward turns out to exist. After the last ward, one small moon.
export function redraw(S) {
  if (!S.mapReady) return false;
  S.mapReady = false; S.cut = 0;
  if (S.ward >= WARDS.length - 1) { S.lastMoon = true; S.left = 1; S.ward = WARDS.length; return true; }
  S.ward++; S.left = ward(S).moons;
  return true;
}
// Time away: moths, lanterns and lamplighters at quarter speed, two hours at most, and only as far as the map goes.
export function offline(S, seconds) {
  if (S.ended || S.lastMoon) return null;
  const t = Math.min(seconds, TUNE.offCap) * TUNE.offRate;
  const before = { taken: S.taken, hands: S.hands, moth: count(S, 'moth'), lantern: count(S, 'lantern') };
  if (mothRate(S) <= 0 && lanternRate(S) <= 0) return null;
  for (let left = t; left > 0; left -= 5) tick(S, Math.min(5, left));
  return { moons: S.taken - before.taken, hands: S.hands - before.hands, moths: count(S, 'moth') - before.moth, lanterns: count(S, 'lantern') - before.lantern, capped: seconds > TUNE.offCap, cleared: S.mapReady };
}

// The last one. Each press of "take it down" gets another plea; after PLEAS of them the shade jams.
export function takeLast(S) {
  if (!S.lastMoon || S.ended) return 0;
  if (S.plea <= PLEAS) S.plea++;
  return S.plea;
}
export const canLeave = S => S.lastMoon && !S.ended && S.plea >= 1;
export function leave(S) { if (!canLeave(S)) return false; S.ended = true; return true; }
