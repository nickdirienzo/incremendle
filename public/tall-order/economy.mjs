// Tall Order: the rules. No DOM in here, so sim.mjs plays the real game.
//
// Two things to hold: noodles (stacked in the bowl, packed up, eaten on the road) and pennies (found on the map,
// never earned any other way: that is the tiny budget). Noodles un-smudge the map; pennies buy upgrades.

export const CAP = 999;            // as many noodles as Tilda can carry; any more and she eats them on the spot
export const COLS = 7, ROWS = 10;
// H home · . meadow · ^ hill · ~ river (never crossed) · = toll bridge (costs pennies) · S noodle spring
// K tinker · C cobbler · I inn · T Osbert the turnip · F the fair
export const GRID = [
  '^^S.~.F',
  '.I..~^.',
  '..^.=..',
  'S..T~^.',
  '~~=~~~~',
  '.^..I.S',
  '..K^...',
  '.....^.',
  '..S.C..',
  'H..^..S',
];
export const HOME = [0, 9], FAIR = [6, 0];
export const key = (x, y) => x + ',' + y;
export const at = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : GRID[y][x]);
export const NEIGH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Noodle kinds, in the order the springs give them up. v: noodles in a nest. w: how wide the nest is (a string
// nest is 1). m: how heavy (it leans the pile that much harder).
export const KINDS = [
  { id: 'string', name: 'plain string', v: 1, w: 1, m: 1 },
  { id: 'ribbon', name: 'ribbons', v: 2, w: 1.3, m: 1, spring: [2, 8] },
  { id: 'curly', name: 'curly ones', v: 3, w: 1, m: 1, spring: [6, 9] },
  { id: 'glass', name: 'glass noodles', v: 4, w: 0.9, m: 1, spring: [6, 5] },
  { id: 'udon', name: 'fat udon', v: 5, w: 1.15, m: 1.5, spring: [0, 3] },
  { id: 'angel', name: 'angel hair', v: 6, w: 0.75, m: 0.8, spring: [2, 0] },
];
const SPRING_AT = {}; KINDS.forEach((k, i) => { if (k.spring) SPRING_AT[key(...k.spring)] = i; });
export const springKind = (x, y) => SPRING_AT[key(x, y)] ?? -1;
export const INNS = { '4,5': 0, '1,1': 1 };
export const TOLL = { '2,4': 6, '4,2': 14 };

// How many squares from home, walking (rivers are in the way).
export const DEPTH = (() => {
  const d = {}, q = [HOME]; d[key(...HOME)] = 0;
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of NEIGH) {
      const c = at(x + dx, y + dy);
      if (!c || c === '~' || d[key(x + dx, y + dy)] !== undefined) continue;
      d[key(x + dx, y + dy)] = d[key(x, y)] + 1; q.push([x + dx, y + dy]);
    }
  }
  return d;
})();
export const TILES = [];
for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (at(x, y) !== '~') TILES.push([x, y]);
export const LAND = TILES.length;      // squares you can stand on, home included

// ---------- upgrades (all priced in pennies) ----------
export const UP = {
  bowl: { name: 'Wider Bowl', cost: [2, 4, 7, 11, 16], open: S => S.packs >= 1 },
  ladder: { name: 'Stepladder', cost: [2, 4, 6, 9, 13, 18], open: S => S.best >= 4 || S.packs >= 3 },
  hum: { name: 'Longer Hum', cost: [3, 5, 8, 11, 15, 19, 24, 30], open: S => found(S) >= 4 },
  kettle: { name: 'Humming Kettle', cost: [4, 6, 9, 12, 16, 20, 25, 31], open: S => has(S, 2, 6) },
  manners: { name: 'Table Manners', cost: [4, 7, 10, 14, 19, 25], open: S => has(S, 4, 5) },
  boot: { name: 'One Good Boot', cost: [5, 8, 12, 17], open: S => has(S, 4, 8) },
  wedge: { name: 'Folded Beermat', cost: [5, 10], open: S => S.topples >= 1 || found(S) >= 14 },
  nose: { name: 'Penny Lens', cost: [7, 13], open: S => found(S) >= 10 },
};
export const UP_IDS = Object.keys(UP);
for (const id of UP_IDS) UP[id].max = UP[id].cost.length;
export const ONE = {
  floor: { name: 'Five-Second Rule', cost: 5, real: true, open: S => S.topples >= 1 || found(S) >= 8 },
  squint: { name: 'Squint', cost: 4, real: true, open: S => found(S) >= 6 },
  napkin: { name: 'Tucked Napkin', cost: 1, open: S => S.packs >= 6 },
  muffs: { name: 'Earmuffs for Mab', cost: 1, open: S => found(S) >= 9 },
  fork: { name: 'A Fork', cost: 1, open: S => has(S, 4, 5) },
  cap: { name: 'Lens Cap', cost: 2, open: S => found(S) >= 22 },
  card: { name: 'Card for Osbert', cost: 2, open: S => has(S, 3, 3) },
  form: { name: 'Entry Form', cost: 2, open: S => has(S, 1, 1) || has(S, ...FAIR) },
  sign: { name: 'A Stern Sign', cost: 3, open: S => has(S, ...FAIR) },
};
export const ONE_IDS = Object.keys(ONE);

// The Entry: one tier of each noodle in the kingdom (Rule 2), built at the fair.
export const TIERS = [400, 500, 620, 750, 880, 999];

export function fresh() {
  return {
    noodles: 0, pennies: 3, earned: 0, time: 0, ended: false,
    rev: { [key(...HOME)]: 1 }, lv: Object.fromEntries(UP_IDS.map(id => [id, 0])), one: {},
    tier: 0, stack: [], drops: 0, packs: 0, topples: 0, best: 0, found: 0, eaten: 0, kettled: 0, frac: 0, tips: 0,
  };
}
export const has = (S, x, y) => !!S.rev[key(x, y)];
export const found = S => Object.keys(S.rev).length - 1;       // squares un-smudged, not counting home
export const lv = (S, id, d) => (d && d[id] !== undefined ? d[id] : S.lv[id] || 0);

// ---------- the bowl ----------
export const maxHeight = (S, d) => 5 + lv(S, 'ladder', d);
export const bowlHalf = (S, d) => 1.1 + 0.2 * lv(S, 'bowl', d);          // how far off-centre the first nest may land
export const limit = (S, d) => 1.6 + 0.2 * lv(S, 'bowl', d);            // lean the bowl can take before it goes over
export const tilt = (S, d) => [0.13, 0.08, 0.03][lv(S, 'wedge', d)];     // the board leans left; so does everything on it
export const humMult = (S, d) => 1 + 0.1 * lv(S, 'hum', d);
export const bonus = (S, d) => 0.05 + 0.02 * lv(S, 'manners', d);       // extra per nest above the first, when packed
export const floorShare = (S, d) => ((d && d.floor) || S.one.floor ? 0.5 : 0.25);
export const SWING = 1.9;                                                // how far the nest swings either side of the bowl
export const kindsOpen = S => KINDS.map((k, i) => i).filter(i => i === 0 || has(S, ...KINDS[i].spring));
// Which noodle answers the hum: mostly the newest two kinds she has found.
export function kindWeights(S) {
  const open = kindsOpen(S), n = open.length;
  if (n === 1) return [[0, 1]];
  if (n === 2) return [[open[0], 0.45], [open[1], 0.55]];
  const rest = 0.25 / (n - 2);
  return open.map((k, i) => [k, i === n - 1 ? 0.42 : i === n - 2 ? 0.33 : rest]);
}
export function pickKind(S, r) {
  for (const [k, w] of kindWeights(S)) { if ((r -= w) <= 0) return k; }
  return kindsOpen(S).at(-1);
}
export const avgNest = (S, d) => kindWeights(S).reduce((a, [k, w]) => a + KINDS[k].v * w, 0) * humMult(S, d);
export const lean = S => S.stack.reduce((a, n) => a + KINDS[n.k].m * (n.x - tilt(S)), 0);
export const plain = (S, d) => S.stack.reduce((a, n) => a + KINDS[n.k].v, 0) * humMult(S, d);
export const packValue = (S, d) => (S.stack.length ? Math.max(1, Math.round(plain(S, d) * (1 + bonus(S, d) * (S.stack.length - 1)))) : 0);
// Would a nest of kind k dropped at x land on the pile?
export function lands(S, x, k) {
  const top = S.stack.at(-1);
  if (!top) return Math.abs(x) <= bowlHalf(S);
  return Math.abs(x - top.x) <= 0.85 * (KINDS[top.k].w + KINDS[k].w) / 2;
}
function gain(S, n) {
  const got = Math.min(n, CAP - S.noodles);
  S.noodles += got; S.earned += n; S.eaten += n - got;
  return got;
}
// Drop a nest. Returns { what: 'land' | 'miss' | 'topple' | 'full', ... }.
export function drop(S, x, k) {
  if (S.stack.length >= maxHeight(S)) return { what: 'full' };
  S.drops++;
  if (!lands(S, x, k)) return { what: 'miss' };
  S.stack.push({ k, x: Math.round(x * 1000) / 1000 });
  const L = lean(S);
  if (Math.abs(L) > limit(S)) {
    const n = S.stack.length, worth = Math.max(1, Math.floor(plain(S) * floorShare(S)));
    S.stack = []; S.topples++;
    return { what: 'topple', side: L < 0 ? -1 : 1, n, worth, got: gain(S, worth) };
  }
  if (S.stack.length > S.best) S.best = S.stack.length;
  return { what: 'land', lean: L, n: S.stack.length };
}
export function pack(S) {
  const n = S.stack.length; if (!n) return null;
  const worth = packValue(S), show = n >= maxHeight(S) ? 1 : 0;      // a full-height stack draws a crowd of one, who tips
  S.stack = []; S.packs++; S.pennies += show; S.tips += show;
  return { n, worth, got: gain(S, worth), penny: show };
}

// ---------- the map ----------
export const depthOf = (x, y) => DEPTH[key(x, y)] ?? 99;
export const bootMult = (S, d) => 1 - 0.09 * lv(S, 'boot', d);
export function tileCost(S, x, y, d) {
  const dep = depthOf(x, y), c = at(x, y);
  const base = (COST_A * Math.pow(dep, COST_P) + 5) * (c === '^' ? 1.25 : 1);
  return Math.min(940, Math.max(2, Math.round(base * bootMult(S, d))));
}
export const COST_A = 3, COST_P = 2.35;
export const tollOf = (x, y) => TOLL[key(x, y)] || 0;
export function tilePennies(S, x, y, d) {
  const dep = depthOf(x, y), c = at(x, y);
  if (c === '=') return 0;
  return 1 + Math.floor(dep / 3) + (c === '^' ? 2 : 0) + lv(S, 'nose', d);
}
export function canReach(S, x, y) {
  const c = at(x, y);
  if (!c || c === '~' || has(S, x, y)) return false;
  return NEIGH.some(([dx, dy]) => has(S, x + dx, y + dy));
}
export const frontier = S => TILES.filter(([x, y]) => canReach(S, x, y));
export function canAfford(S, x, y) {
  const t = tollOf(x, y);
  return t ? S.pennies >= t : S.noodles >= tileCost(S, x, y);
}
export function reveal(S, x, y) {
  if (!canReach(S, x, y) || !canAfford(S, x, y)) return null;
  const t = tollOf(x, y), cost = t ? 0 : tileCost(S, x, y), pennies = tilePennies(S, x, y);
  if (t) S.pennies -= t; else S.noodles -= cost;
  S.pennies += pennies; S.rev[key(x, y)] = 1; S.found = found(S);
  return { type: at(x, y), cost, toll: t, pennies, kind: springKind(x, y) };
}
// 0 south of the river, 1 north of it, 2 over the second bridge, 3 at the fair.
export const region = S => (has(S, ...FAIR) ? 3 : has(S, 4, 2) ? 2 : has(S, 2, 4) ? 1 : 0);

// ---------- upgrades ----------
export const upCost = (S, id) => UP[id].cost[S.lv[id]] ?? Infinity;
export function buyUp(S, id) {
  const c = upCost(S, id); if (!(S.pennies >= c)) return false;
  S.pennies -= c; S.lv[id]++; return true;
}
export function buyOne(S, id) {
  if (S.one[id] || S.pennies < ONE[id].cost) return false;
  S.pennies -= ONE[id].cost; S.one[id] = 1; return true;
}

// ---------- kettles ----------
export const kettleRate = (S, d) => lv(S, 'kettle', d) * avgNest(S, d) * 4.5 / 60;      // noodles a second
export function tick(S, dt) {
  const r = kettleRate(S); if (!r) return 0;
  S.frac += r * dt;
  const n = Math.floor(S.frac); if (!n) return 0;
  S.frac -= n; S.kettled += n;
  return gain(S, n);
}
export const AWAY_RATE = 0.5, AWAY_CAP = 3 * 3600;
export function offline(S, seconds) {
  const r = kettleRate(S); if (!r || S.ended) return null;
  const t = Math.min(seconds, AWAY_CAP), n = Math.floor(r * AWAY_RATE * t);
  if (!n) return null;
  S.kettled += n;
  return { made: n, got: gain(S, n), capped: seconds > AWAY_CAP, full: S.noodles >= CAP };
}

// ---------- the Entry ----------
export const tierOpen = S => has(S, ...FAIR) && S.tier < TIERS.length;
export const tierNeedsKind = S => S.tier < TIERS.length && !kindsOpen(S).includes(S.tier);
export function buildTier(S) {
  if (!tierOpen(S) || tierNeedsKind(S) || S.noodles < TIERS[S.tier]) return false;
  S.noodles -= TIERS[S.tier]; S.tier++;
  return true;
}
export const done = S => S.tier >= TIERS.length;
export const UP_TOTAL = UP_IDS.reduce((a, id) => a + UP[id].cost.reduce((p, c) => p + c, 0), 0) + ONE_IDS.reduce((a, id) => a + ONE[id].cost, 0)
  + Object.values(TOLL).reduce((a, b) => a + b, 0);
