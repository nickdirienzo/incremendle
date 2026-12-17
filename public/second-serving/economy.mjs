// Second Serving: the rules. No DOM in here, so sim.mjs plays the real game.
//
// One thing to spend: coins. The board is a window of panes; each holds nothing, a dumpling (size 1-8) or a covered
// Lucky Steamer. Tap Lob to serve a dumpling, spin two alike into the next size, sell at the hatch for that size's
// price. Prices move on their own and jump when Verity Fault calls a size IN or OUT. The promise is a Set: six
// Grand Slams (size 8) on the board at once, unsold, held through Set Point.

export const GRAND = 8;               // a Grand Slam
export const SET = 6;                 // six of them, unsold, is the promise
export const COLS = 5, MAX_PANES = 20;
export const STEAMER = 9;             // board code for a covered steamer
export const SET_POINT = 20;          // seconds to hold at Set Point
export const OFFER_GAP = 4;           // Fault makes an offer this often during it
export const PRICE_CAP = 99;          // the price board has two digits
export const BASE = [0, 1, 2, 4, 8, 16, 30, 50, 80];
export const SERVE_COOLDOWN = 0.45;
export const CALL_GAP = 20;           // seconds between Fault's calls
export const IN_MULT = 1.9, OUT_MULT = 0.45;

// Leveled upgrades. cost[level] is the price of the next level.
export const UP = {
  machine: { name: 'Ball Machine', cost: [8, 30, 60, 95], open: (S, l) => [S.sales >= 2, S.maxSize >= 5, S.maxSize >= 7, S.grands >= 3][l] },
  topspin: { name: 'Heavier Topspin', cost: [28, 90], open: (S, l) => (l === 0 ? S.maxSize >= 4 : S.grands >= 2) },
  glazier: { name: 'Glazier', cost: [16, 60], open: (S, l) => (l === 0 ? S.maxSize >= 4 : S.maxSize >= 7) },
  sauce: { name: 'Dipping Sauce', cost: [24, 55, 90], open: (S, l) => [S.sales >= 10, S.grands >= 1, S.grands >= 4][l] },
};
export const UP_IDS = Object.keys(UP);
export const upMax = id => UP[id].cost.length;
export const upCost = (S, id) => UP[id].cost[S.lv[id]];

// One-time purchases. real ones change a rule; the rest are silly and only change the window.
export const ONE = {
  sweatband: { name: 'Sweatband', cost: 5, open: S => S.sales >= 1 },
  plan: { name: 'Laminated Plan', cost: 12, open: S => S.maxSize >= 3 },
  flyer: { name: 'Twelve Seconds Aloft', cost: 17, open: S => S.maxSize >= 5 },
  form: { name: 'Form Guide', cost: 38, real: true, open: S => S.calls >= 3 && S.maxSize >= 5 },
  bunting: { name: 'Towel-Line Bunting', cost: 28, open: S => S.maxSize >= 7 },
  lid: { name: 'Lucky Lid', cost: 44, real: true, open: S => S.opened >= 3 },
  chair: { name: 'Umpire’s Chair', cost: 36, open: S => S.grands >= 1 },
  trophy: { name: 'Trophy, Best Spin', cost: 48, open: S => S.grands >= 2 },
  halo: { name: 'Halo, Self-Awarded', cost: 60, open: S => S.grands >= 3 },
};
export const ONE_IDS = Object.keys(ONE);
export const steamerOpen = S => S.maxSize >= 4;

export function fresh() {
  const board = new Array(MAX_PANES).fill(0);
  board[1] = 1; board[3] = 1;          // two alike, so the first move is the merge
  return {
    coins: 0, board, lv: Object.fromEntries(UP_IDS.map(id => [id, 0])), one: {},
    m: new Array(GRAND + 1).fill(1), sm: 1, mt: 0, callT: CALL_GAP * 0.6, next: null, last: null,
    cool: 0, mach: 0, sp: 0,
    merges: 0, serves: 0, sales: 0, calls: 0, opened: 0, bought: 0, maxSize: 1, grands: 0, soldGrand: 0, earned: 0,
    jackpots: 0, duds: 0, refused: 0, time: 0, ended: false,
  };
}

// ---------- readouts ----------
const lvOf = (S, o, id) => (o && o[id] != null ? o[id] : S.lv[id]);
export const panes = (S, o) => 10 + 5 * lvOf(S, o, 'glazier');
export const serveSize = (S, o) => 1 + lvOf(S, o, 'topspin');
export const machineGap = (S, o) => [0, 5, 3.6, 2.6, 1.9][lvOf(S, o, 'machine')];        // seconds between serves, 0 = none
export const sauce = (S, o) => 1 + 0.15 * lvOf(S, o, 'sauce');
export const dudChance = (S, hasLid = !!S.one.lid) => (hasLid ? 0.1 : 0.24);
export const held = S => { let n = 0; for (let i = 0; i < panes(S); i++) if (S.board[i] === GRAND) n++; return n; };
export const freePane = S => { for (let i = 0; i < panes(S); i++) if (!S.board[i]) return i; return -1; };
export const priceAt = (size, m, sc) => Math.max(1, Math.min(PRICE_CAP, Math.round(BASE[size] * m * sc)));
export const price = (S, size) => (S.sp > 0 && size === GRAND ? PRICE_CAP : priceAt(size, S.m[size], sauce(S)));
export const steamerPrice = S => Math.max(2, Math.min(PRICE_CAP, Math.round(3 * BASE[serveSize(S)] * S.sm)));
// What a steamer holds: [chance, sizes above the serve size]. 0 is a puff of steam.
export const loot = (S, hasLid = !!S.one.lid) => {
  const d = dudChance(S, hasLid);
  return [[d, 0], [0.30, 1], [0.42 - d + 0.1, 2], [0.14, 3], [0.04, 4]];
};
export const lootSize = (S, k) => Math.min(GRAND, serveSize(S) + k);
// 0 flat, 1 rising (above its usual price), -1 falling
export const trend = (S, size) => (S.m[size] > 1.2 ? 1 : S.m[size] < 0.8 ? -1 : 0);

// ---------- actions ----------
function made(S, size) { if (size > S.maxSize) S.maxSize = size; }
export function serve(S, byMachine = false) {
  if (S.ended) return -1;
  if (!byMachine && S.cool > 0) return -1;
  const i = freePane(S); if (i < 0) return -1;
  S.board[i] = serveSize(S); S.serves++; made(S, S.board[i]);
  if (!byMachine) S.cool = SERVE_COOLDOWN;
  return i;
}
export const canMerge = (S, a, b) => a !== b && a >= 0 && b >= 0 && a < panes(S) && b < panes(S) &&
  S.board[a] >= 1 && S.board[a] < GRAND && S.board[a] === S.board[b];
// Spins a into b. Returns { size } or null.
export function merge(S, a, b) {
  if (S.ended || !canMerge(S, a, b)) return null;
  const size = S.board[a] + 1;
  S.board[a] = 0; S.board[b] = size; S.merges++; made(S, size);
  if (size === GRAND) S.grands++;
  return { size };
}
export function sell(S, i) {
  if (S.ended || i < 0 || i >= panes(S)) return 0;
  const size = S.board[i]; if (size < 1 || size > GRAND) return 0;
  const got = price(S, size);
  S.board[i] = 0; S.coins += got; S.earned += got; S.sales++;
  if (size === GRAND) { S.soldGrand++; S.sp = 0; }
  return got;
}
export function buySteamer(S) {
  if (S.ended || !steamerOpen(S)) return -1;
  const c = steamerPrice(S), i = freePane(S);
  if (S.coins < c || i < 0) return -1;
  S.coins -= c; S.board[i] = STEAMER; S.bought++;
  return i;
}
// Lifts the lid. Returns the size inside (0 = steam), and whether it was the top prize.
export function openSteamer(S, i, rnd = Math.random) {
  if (S.ended || S.board[i] !== STEAMER) return null;
  let r = rnd(), k = 0;
  for (const [p, up] of loot(S)) { if (r < p) { k = up; break; } r -= p; }
  S.opened++;
  if (!k) { S.board[i] = 0; S.duds++; return { size: 0, jackpot: false }; }
  const size = lootSize(S, k);
  S.board[i] = size; made(S, size);
  if (size === GRAND) S.grands++;
  if (k === 4) S.jackpots++;
  return { size, jackpot: k === 4 };
}
export function buyUp(S, id) {
  const l = S.lv[id];
  if (S.ended || l >= upMax(id) || !UP[id].open(S, l) || S.coins < upCost(S, id)) return false;
  S.coins -= upCost(S, id); S.lv[id]++;
  return true;
}
export function buyOne(S, id) {
  const o = ONE[id];
  if (S.ended || S.one[id] || !o.open(S) || S.coins < o.cost) return false;
  S.coins -= o.cost; S.one[id] = 1;
  return true;
}

// ---------- the market, and time ----------
function rollCall(S, rnd) {
  const top = Math.min(GRAND, Math.max(3, S.maxSize));
  // Fault calls what is on the board more often than not: she can see through the hatch.
  const onBoard = []; for (let i = 0; i < panes(S); i++) { const v = S.board[i]; if (v >= 1 && v <= GRAND && v !== (S.last && S.last.size)) onBoard.push(v); }
  let size;
  if (onBoard.length && rnd() < 0.6) size = onBoard[Math.floor(rnd() * onBoard.length)];
  else { do { size = 1 + Math.floor(rnd() * top); } while (S.last && size === S.last.size && top > 1); }
  return { size, dir: rnd() < 0.58 ? 1 : -1 };
}
// Advances time. Returns what happened: { served: [pane...], call, setPoint: 'start'|'lost', won }
export function tick(S, dt, rnd = Math.random) {
  const ev = { served: [], call: null, setPoint: null, offer: 0, won: false };
  if (S.ended) return ev;
  S.time += dt;
  if (S.cool > 0) S.cool = Math.max(0, S.cool - dt);
  const gap = machineGap(S);
  if (gap) {
    S.mach += dt;
    while (S.mach >= gap) { S.mach -= gap; const i = serve(S, true); if (i < 0) { S.mach = Math.min(S.mach, gap * 0.5); break; } ev.served.push(i); }
  }
  // prices drift once a second, back toward their usual level
  S.mt += dt;
  while (S.mt >= 1) {
    S.mt -= 1;
    for (let s = 1; s <= GRAND; s++) S.m[s] = Math.max(0.4, Math.min(2.1, S.m[s] + (1 - S.m[s]) * 0.045 + (rnd() - 0.5) * 0.09));
    S.sm = Math.max(0.45, Math.min(1.8, S.sm + (1 - S.sm) * 0.03 + (rnd() - 0.5) * 0.16));
  }
  if (S.sales > 0 || S.maxSize >= 3) {
    if (!S.next) S.next = rollCall(S, rnd);
    S.callT -= dt;
    if (S.callT <= 0) {
      const c = S.next;
      S.m[c.size] = c.dir > 0 ? IN_MULT : OUT_MULT;
      S.last = c; S.calls++; S.callT = CALL_GAP * (0.8 + rnd() * 0.4); S.next = rollCall(S, rnd);
      ev.call = c;
    }
  }
  // Set Point: six Grand Slams in the window, unsold
  const h = held(S);
  if (h >= SET) {
    if (S.sp <= 0) { S.sp = 0.0001; ev.setPoint = 'start'; }
    const before = Math.floor(S.sp / OFFER_GAP);
    S.sp += dt;
    if (Math.floor(S.sp / OFFER_GAP) > before && S.sp < SET_POINT) { S.refused++; ev.offer = S.refused; }
    if (S.sp >= SET_POINT) { S.ended = true; ev.won = true; }
  } else if (S.sp > 0) { S.sp = 0; ev.setPoint = 'lost'; }
  return ev;
}
