// Deemed a Duck: the rules. No DOM in here, so sim.mjs plays the real game.
//
// Two things to hold: ducks (knitted, in the basket) and vouchers (Leisure Vouchers, paid by the Duck Desk for a
// filled order). Orders arrive at the Desk and lapse at their guest's checkout. A filled order's ducks go in the
// pool; at 500, Regulation 9(c) applies. Gold tickets ask for a pattern never issued; filling one files it in the
// Register of Approved Ducks, which grants a small standing provision. Footwear knits too: every 25 of a kind is a
// quorum, and a quorum knits twice as fast.

export const TARGET = 500;            // Regulation 9(c)
export const STITCHES = 24;           // stitches to a duck
export const AWAY_RATE = 0.25, AWAY_CAP = 2 * 3600;

// The week, by ducks in the pool.
export const DAYS = [
  { id: 'mon', name: 'Monday', at: 0, size: [2, 3] },
  { id: 'tue', name: 'Tuesday', at: 20, size: [2, 5] },
  { id: 'wed', name: 'Wednesday', at: 55, size: [3, 6] },
  { id: 'thu', name: 'Thursday', at: 105, size: [4, 8] },
  { id: 'fri', name: 'Friday', at: 170, size: [5, 10] },
  { id: 'sat', name: 'Saturday', at: 250, size: [6, 12] },
  { id: 'sun', name: 'Sunday', at: 350, size: [8, 14] },
];
export const day = S => { let d = 0; DAYS.forEach((x, i) => { if (S.pool >= x.at) d = i; }); return d; };

// The Register of Approved Ducks. at: ducks in the pool before its gold ticket turns up. val: vouchers a duck.
export const PATTERNS = [
  { id: 'plain', name: 'Plain', val: 4, at: -1 },
  { id: 'mallard', name: 'Mallard', val: 4, at: 6, perk: { knit: 0.1 } },
  { id: 'sailor', name: 'Sailor', val: 5, at: 18, perk: { time: 0.15 } },
  { id: 'cap', name: 'Bathing Cap', val: 5, at: 35, perk: { tap: 0.25 } },
  { id: 'shades', name: 'Sunglasses', val: 6, at: 60, perk: { pay: 0.15 } },
  { id: 'lifeguard', name: 'Lifeguard', val: 7, at: 90, perk: { time: 0.15 } },
  { id: 'snorkel', name: 'Snorkel', val: 8, at: 125, perk: { knit: 0.1 } },
  { id: 'pirate', name: 'Pirate', val: 8, at: 165, perk: { pay: 0.15 } },
  { id: 'flamingo', name: 'Flamingo', val: 9, at: 210, perk: { tap: 0.25 } },
  { id: 'bellhop', name: 'Bellhop', val: 9, at: 255, perk: { soon: 0.15 } },
  { id: 'gilt', name: 'Gilt', val: 12, at: 305, perk: { knit: 0.15, pay: 0.2 } },
  { id: 'slipper', name: 'Slippers, Room 312', val: 0, at: 400 },
];
export const PAT = Object.fromEntries(PATTERNS.map(p => [p.id, p]));
export const filedCount = S => PATTERNS.filter(p => S.reg[p.id]).length;
const perkSum = (S, k) => PATTERNS.reduce((a, p) => a + (S.reg[p.id] && p.perk && p.perk[k] || 0), 0);

// Footwear that knits. rate: ducks a minute each, before quorums.
export const KNIT = {
  esp: { name: 'Espadrilles', rate: 0.015, base: 3, grow: 1.055, open: S => S.filled >= 2 },
  slip: { name: 'Towelling Slippers', rate: 0.036, base: 12, grow: 1.055, open: S => S.knit.esp >= 4 },
  brog: { name: 'Brogues', rate: 0.09, base: 36, grow: 1.06, open: S => S.pool >= 55 || S.knit.slip >= 6 },
  fins: { name: 'Swim Fins', rate: 0.24, base: 100, grow: 1.065, open: S => S.pool >= 170 },
};
export const KNIT_IDS = Object.keys(KNIT);
export const QUORUM = 25;
export const quorums = n => Math.floor(n / QUORUM);
export const knitCost = (S, id) => Math.ceil(KNIT[id].base * Math.pow(KNIT[id].grow, S.knit[id]));

// Leveled upgrades and one-offs, all in vouchers.
export const UP = {
  needles: { name: 'Longer Needles', costs: [12, 45, 120, 300], open: S => S.made >= 3 },
  bell: { name: 'A Desk Bell', costs: [18, 80, 240], open: S => S.filled >= 3 },
  checkout: { name: 'Form 22b', costs: [25, 95, 260], open: S => S.missed >= 1 || S.filled >= 6 },
  window: { name: 'Another Window', costs: [40, 210], open: S => S.pool >= 30 },
};
export const UP_IDS = Object.keys(UP);
export const upMax = id => UP[id].costs.length;
export const upCost = (S, id) => UP[id].costs[S.lv[id]];
export const ONE = {
  hat: { name: 'A Sun Hat', cost: 15, open: S => S.filled >= 4 },
  cocktail: { name: 'A Cocktail', cost: 40, open: S => S.pool >= 30 },
  pageboy: { name: 'Page-Boy Shoes', cost: 130, real: true, open: S => S.pool >= 60 },
  regs: { name: 'The Regulations', cost: 70, open: S => S.pool >= 100 },
  towel: { name: 'A Reserved Towel', cost: 110, open: S => S.pool >= 185 },
  postcard: { name: 'A Postcard', cost: 160, open: S => S.pool >= 265 },
};
export const ONE_IDS = Object.keys(ONE);

export function fresh() {
  return {
    stitch: 0, ducks: 0, vouchers: 0, pool: 0, made: 0, knitted: 0, taps: 0, filled: 0, missed: 0, earned: 0,
    knit: Object.fromEntries(KNIT_IDS.map(k => [k, 0])), lv: Object.fromEntries(UP_IDS.map(k => [k, 0])),
    one: {}, reg: { plain: 1 }, orders: [], gap: 4, seq: 0, frac: 0, time: 0, ended: false,
  };
}

// ---------- rates ----------
export const tapStitches = (S, d = {}) => 1 + 0.25 * (d.needles ?? S.lv.needles) + perkSum(S, 'tap');
export const knitMult = S => 1 + perkSum(S, 'knit');
export const kindRate = (S, id, n = S.knit[id]) => n * KNIT[id].rate * Math.pow(2, quorums(n)) * knitMult(S);   // ducks/min
export const knitRate = (S, d = {}) => KNIT_IDS.reduce((a, id) => a + kindRate(S, id, d[id] ?? S.knit[id]), 0);
export const timeMult = (S, d = {}) => Math.pow(1.25, d.checkout ?? S.lv.checkout) * (1 + perkSum(S, 'time'));
export const payMult = S => 1 + perkSum(S, 'pay');
export const orderGap = (S, d = {}) => 30 * Math.pow(0.85, d.bell ?? S.lv.bell) * (1 - perkSum(S, 'soon'));
export const windows = (S, d = {}) => 2 + (d.window ?? S.lv.window);

// ---------- knitting ----------
// One tap of the needles. Returns ducks finished.
export function tap(S) {
  if (S.ended) return 0;
  S.taps++;
  return addStitches(S, tapStitches(S));
}
function addStitches(S, n) {
  S.stitch += n; let got = 0;
  while (S.stitch >= STITCHES) { S.stitch -= STITCHES; got++; }
  if (got) { S.ducks += got; S.made += got; }
  return got;
}

// ---------- the Desk ----------
const ROOMS = [104, 118, 121, 207, 209, 214, 220, 301, 305, 316, 402, 411, 419, 503, 512, 9, 14, 27];
export function nextGold(S) {
  return PATTERNS.find(p => !S.reg[p.id] && p.at >= 0 && S.pool >= p.at);
}
export function newOrder(S, r = Math.random) {
  const d = DAYS[day(S)];
  const gold = nextGold(S);
  const hasGold = S.orders.some(o => o.gold);
  S.seq++;
  if (gold && !hasGold) {
    if (gold.id === 'slipper') return { id: S.seq, pat: 'slipper', room: 312, n: 2, gold: true, pay: 0, t: Infinity, T: Infinity };
    const n = Math.round((d.size[0] + d.size[1]) / 2);
    const T = (70 + 10 * n) * timeMult(S) * 1.4;
    return { id: S.seq, pat: gold.id, room: ROOMS[S.seq % ROOMS.length], n, gold: true, pay: Math.round(n * gold.val * 2 * payMult(S)), t: T, T };
  }
  const filed = PATTERNS.filter(p => S.reg[p.id] && p.id !== 'slipper');
  // newer patterns turn up more often
  const w = filed.map((p, i) => 1 + i), tot = w.reduce((a, b) => a + b, 0);
  let x = r() * tot, k = 0; while (x > w[k]) { x -= w[k]; k++; }
  const pat = filed[Math.min(k, filed.length - 1)];
  const n = d.size[0] + Math.floor(r() * (d.size[1] - d.size[0] + 1));
  const T = (50 + 9 * n) * timeMult(S);
  return { id: S.seq, pat: pat.id, room: ROOMS[Math.floor(r() * ROOMS.length)], n, gold: false, pay: Math.max(1, Math.round(n * pat.val * payMult(S))), t: T, T };
}
export const canFill = (S, o) => S.ducks >= o.n;
export function fill(S, id) {
  const i = S.orders.findIndex(o => o.id === id);
  if (i < 0) return null;
  const o = S.orders[i];
  if (S.ducks < o.n || S.ended) return null;
  S.ducks -= o.n; S.orders.splice(i, 1);
  S.vouchers += o.pay; S.earned += o.pay; S.filled++;
  let filed = null;
  if (o.gold && !S.reg[o.pat]) { S.reg[o.pat] = 1; filed = o.pat; }
  if (o.pat !== 'slipper') S.pool = Math.min(TARGET, S.pool + o.n);
  if (S.pool >= TARGET) S.ended = true;
  return { o, filed };
}

// Advance the clock: knitting footwear, order timers, new orders, the page boy. Returns events.
export function tick(S, dt, r = Math.random) {
  const ev = { knitted: 0, lapsed: [], arrived: [], filledBy: [] };
  if (S.ended) return ev;
  const rate = knitRate(S);
  if (rate) {
    const before = S.ducks;
    S.frac += rate / 60 * dt * STITCHES;
    const whole = Math.floor(S.frac); S.frac -= whole;
    if (whole) addStitches(S, whole);
    ev.knitted = S.ducks - before; S.knitted += ev.knitted;
  }
  for (let i = S.orders.length - 1; i >= 0; i--) {
    const o = S.orders[i];
    o.t -= dt;
    if (o.t <= 0) { S.orders.splice(i, 1); S.missed++; ev.lapsed.push(o); }
  }
  if (S.made > 0) S.gap -= dt;   // the Desk opens once there is a duck to sell
  if (S.made > 0 && S.orders.length < windows(S) && S.gap <= 0) {
    const o = newOrder(S, r); S.orders.push(o); ev.arrived.push(o);
    S.gap = orderGap(S) * (0.8 + 0.4 * r());
  } else if (S.orders.length >= windows(S)) S.gap = Math.max(S.gap, 3);
  if (S.one.pageboy) {
    const ready = S.orders.filter(o => canFill(S, o)).sort((a, b) => a.t - b.t);
    for (const o of ready) { if (!canFill(S, o)) continue; const f = fill(S, o.id); if (f) ev.filledBy.push(f); if (S.ended) break; }
  }
  return ev;
}

export function offline(S, seconds) {
  const rate = knitRate(S); if (!rate || S.ended) return null;
  const t = Math.min(seconds, AWAY_CAP), n = Math.floor(rate / 60 * t * AWAY_RATE);
  if (!n) return null;
  S.ducks += n; S.made += n; S.knitted += n;
  return { n, capped: seconds > AWAY_CAP };
}

// ---------- shop ----------
export function buyKnit(S, id) {
  const c = knitCost(S, id);
  if (S.vouchers < c || !KNIT[id].open(S)) return false;
  S.vouchers -= c; S.knit[id]++; return true;
}
export function buyUp(S, id) {
  if (S.lv[id] >= upMax(id)) return false;
  const c = upCost(S, id);
  if (S.vouchers < c) return false;
  S.vouchers -= c; S.lv[id]++; return true;
}
export function buyOne(S, id) {
  if (S.one[id] || S.vouchers < ONE[id].cost) return false;
  S.vouchers -= ONE[id].cost; S.one[id] = 1; return true;
}
