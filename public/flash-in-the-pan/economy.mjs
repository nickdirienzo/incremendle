// Flash in the Pan: the rules. No DOM in here, so sim.mjs plays the real game.
//
// The Table: pancakes come off the griddle onto the board; lighting one (dropping it on the plate)
// earns Gasps. Gasps and what they buy last one breakfast. When the breakfast ends (the Clearing)
// the gasps become Tales, which are kept and buy traditions: longer breakfasts, spoons, and so on.
// Cordelia points at the kind she wants next; lighting her pick pays extra and earns review stars.
// The Back Room (opens midway, never cleared): lighting every candle on a birthday stack earns Wishes.
// Spoons are assigned between jobs: flip (griddle speed), carry (light pancakes), candle (light candles).
// Legacy = every Tale and Wish ever earned, against the population of the town.

export const KINDS = [
  { id: 'plain', name: 'Plain', v: 1 },
  { id: 'lemon', name: 'Lemon', v: 2 },
  { id: 'lime', name: 'Lime', v: 3 },
  { id: 'blueberry', name: 'Blueberry', v: 5 },
  { id: 'cream', name: 'Cream', v: 8 },
  { id: 'pistachio', name: 'Pistachio', v: 12 },
  { id: 'currant', name: 'Blackcurrant', v: 18 },
  { id: 'mint', name: 'Mint Chip', v: 27 },
  { id: 'works', name: 'The Works', v: 40 },
];

export const TUNE = {
  goal: 8000,            // townsfolk of Crumble
  roomAt: 800,           // legacy at which Cordelia's rave is printed and the Back Room opens
  svcBase: 150, svcStep: 30,   // seconds in a breakfast, and per Longer Breakfast
  pause: 5,              // seconds the Clearing takes
  boardCap: 6,
  griddle: 1.6,          // seconds per pancake, nobody helping
  griddleLv: 0.2, flipSpoon: 0.2,
  carry: 5,            // seconds per pancake, one carrying spoon
  flameLv: 0.25,
  match: 3, notesLv: 0.5,
  stars: [10, 40, 100, 200, 350], starMult: 0.2,
  wordLv: 0.2,
  taleK: 0.3,
  candle: 3.2,           // seconds per candle, one spoon
  guest: 4.5,            // seconds before the next guest sits down
  wishK: 0.075, wishTall: 0.3, matchLv: 0.2,
  offCap: 3 * 3600, offRate: 0.04, offTale: 0.05,
};

// cur: what it costs. Run upgrades (gasps) are cleared with the table. max 1 = a one-off.
export const UP = {
  flame: { name: 'Bigger Flame', cur: 'gasps', base: 8, grow: 1.45, max: 30 },
  griddle: { name: 'Hotter Griddle', cur: 'gasps', base: 14, grow: 1.9, max: 12, open: S => S.lit >= 8 },
  menu: { name: 'Fancier Menu', cur: 'gasps', base: 40, grow: 2.7, max: KINDS.length - 1, open: S => S.lit >= 15 },
  notes: { name: 'Tasting Notes', cur: 'gasps', base: 100, grow: 3, max: 8, open: S => S.svc >= 1 },

  long: { name: 'Longer Breakfast', cur: 'tales', base: 3, grow: 1.4, max: 16, open: S => S.svc >= 1 },
  spoon: { name: 'Hire a Spoon', cur: 'tales', base: 8, grow: 1.6, max: 10, open: S => S.svc >= 1 },
  word: { name: 'Word of Mouth', cur: 'tales', base: 15, grow: 1.55, max: 10, open: S => S.svc >= 2 },
  hand: { name: 'Heirlooms', cur: 'tales', base: 20, grow: 2.3, max: 6, open: S => S.svc >= 3 },
  trained: { name: 'Trained Spoons', cur: 'tales', base: 180, grow: 1, max: 1, real: true, open: S => S.lv.spoon >= 3 },
  curtains: { name: 'Tiny Curtains', cur: 'tales', base: 6, grow: 1, max: 1, silly: true, open: S => S.svc >= 1 },
  birthday: { name: 'A Birthday', cur: 'tales', base: 30, grow: 1, max: 1, silly: true, open: S => S.svc >= 2 },
  alarm: { name: 'Smoke Alarm', cur: 'tales', base: 70, grow: 1, max: 1, silly: true, open: S => S.svc >= 4 },
  brigade: { name: 'Brigade Card', cur: 'tales', base: 160, grow: 1, max: 1, silly: true, open: S => S.lv.alarm >= 1 },
  plaque: { name: 'Early Plaque', cur: 'tales', base: 380, grow: 1, max: 1, silly: true, open: S => S.room },
  stand: { name: 'Display Stand', cur: 'tales', base: 520, grow: 1, max: 1, silly: true, open: S => legacy(S) >= TUNE.goal * 0.55 },

  match: { name: 'Longer Matches', cur: 'wishes', base: 8, grow: 1.55, max: 14, open: S => S.room },
  tall: { name: 'Taller Stacks', cur: 'wishes', base: 20, grow: 1.9, max: 8, open: S => S.room },
  chairs: { name: 'More Chairs', cur: 'wishes', base: 45, grow: 3.2, max: 3, open: S => S.room },
  banner: { name: 'A Banner', cur: 'wishes', base: 12, grow: 1, max: 1, silly: true, open: S => S.room },
  balloons: { name: 'Balloons', cur: 'wishes', base: 60, grow: 1, max: 1, silly: true, open: S => S.room },
  alarmhat: { name: 'Alarm Hat', cur: 'wishes', base: 180, grow: 1, max: 1, silly: true, open: S => S.room && S.lv.alarm >= 1 },
  pell: { name: 'Mr. Pell’s Third', cur: 'wishes', base: 320, grow: 1, max: 1, silly: true, open: S => S.room && S.wishesEver >= 200 },
};
export const UP_IDS = Object.keys(UP);
export const RUN_IDS = UP_IDS.filter(id => UP[id].cur === 'gasps');
export const JOBS = ['flip', 'carry', 'candle'];

export function fresh() {
  const lv = {}; for (const id of UP_IDS) lv[id] = 0;
  return {
    time: 0, ended: false, last: 0,
    gasps: 0, runGasps: 0, t: 0, stars: 0, picks: 0, pause: 0, board: [], want: -1, gAcc: 0, cAcc: 0,
    tales: 0, talesEver: 0, svc: 0, lastTales: 0, bestTales: 0, lit: 0, drops: 0,
    lv, job: { flip: 0, carry: 0, candle: 0 },
    room: false, wishes: 0, wishesEver: 0, stacks: [], kAcc: 0, cakes: 0, sendoff: false,
  };
}

// ---------- read-outs (d: levels to pretend, for "now -> after" in tooltips) ----------
const L = (S, id, d) => (d && d[id] != null ? d[id] : S.lv[id]);
export const legacy = S => Math.floor(S.talesEver + S.wishesEver + 1e-6);
export const cost = (S, id) => Math.round(UP[id].base * Math.pow(UP[id].grow, S.lv[id]));
export const isOpen = (S, id) => !UP[id].open || !!UP[id].open(S);
export const svcLen = (S, d) => TUNE.svcBase + TUNE.svcStep * L(S, 'long', d);
export const flameMult = (S, d) => 1 + TUNE.flameLv * L(S, 'flame', d);
export const matchMult = (S, d) => TUNE.match + TUNE.notesLv * L(S, 'notes', d);
export const griddleEvery = (S, d, flip = S.job.flip) => TUNE.griddle / (1 + TUNE.griddleLv * L(S, 'griddle', d) + TUNE.flipSpoon * flip);
export const carryRate = (S, carry = S.job.carry) => carry / TUNE.carry;          // pancakes / s
export const candleRate = (S, n = S.job.candle) => n / TUNE.candle;               // candles / s
export const pool = (S, d) => { const m = L(S, 'menu', d); const out = []; for (let k = Math.max(0, m - 2); k <= m; k++) out.push(k); return out; };
export const gaspsFor = (S, kind, match, d) => KINDS[kind].v * flameMult(S, d) * (match ? matchMult(S, d) : 1);
export const starMult = (S, stars = S.stars) => 1 + TUNE.starMult * stars;
export const wordMult = (S, d) => 1 + TUNE.wordLv * L(S, 'word', d);
export const talesFor = (S, gasps = S.runGasps, stars = S.stars, d) => Math.floor(TUNE.taleK * Math.sqrt(Math.max(0, gasps)) * starMult(S, stars) * wordMult(S, d));
export const nextStar = S => (S.stars < TUNE.stars.length ? TUNE.stars[S.stars] : null);
export const startLv = (S, id, d) => { const h = L(S, 'hand', d); return id === 'flame' ? 2 * h : id === 'griddle' ? h : id === 'menu' ? Math.ceil(h / 2) : 0; };
export const spoons = S => S.lv.spoon;
export const idle = S => spoons(S) - S.job.flip - S.job.carry - S.job.candle;
export const seats = (S, d) => 3 + L(S, 'chairs', d);
export const maxCandles = (S, d) => 2 + L(S, 'tall', d);
export const wishMult = (S, d) => 1 + TUNE.matchLv * L(S, 'match', d);
export const wishFor = (S, need, d) => TUNE.wishK * need * (1 + TUNE.wishTall * (need - 1)) * wishMult(S, d);
export const avgWish = (S, d) => { const m = maxCandles(S, d); let a = 0, c = 0; for (let n = 1; n <= m; n++) { a += wishFor(S, n, d); c += n; } return a / c; };   // wishes per candle
export const hasCritic = S => S.svc >= 1;
export const canSendOff = S => !S.ended && legacy(S) >= TUNE.goal;

// ---------- buying ----------
export function buy(S, id) {
  const u = UP[id];
  if (!u || S.lv[id] >= u.max || !isOpen(S, id)) return false;
  const c = cost(S, id);
  if (S[u.cur] + 1e-6 < c) return false;
  S[u.cur] -= c; S.lv[id]++;
  if (id === 'chairs') fillSeats(S);
  return true;
}

// ---------- spoons ----------
// from / to: 'idle' or a job. Moves one spoon.
export function assign(S, from, to) {
  if (from === to) return false;
  if (to === 'candle' && !S.room) return false;
  if (from === 'idle' ? idle(S) <= 0 : !(S.job[from] > 0)) return false;
  if (from !== 'idle') S.job[from]--;
  if (to !== 'idle') S.job[to]++;
  return true;
}

// ---------- the table ----------
function newWant(S) {
  if (!hasCritic(S)) { S.want = -1; return; }
  const p = pool(S).filter(k => k !== S.want || pool(S).length === 1);
  S.want = p[Math.floor(Math.random() * p.length)];
}
function spawn(S, on) {
  if (S.board.length >= TUNE.boardCap) return false;
  const p = pool(S);
  let k = p[Math.floor(Math.random() * p.length)];
  S.board.push(k); S.cakes++;
  on && on('cake', { kind: k, idx: S.board.length - 1 });
  return true;
}
// Light the pancake at board index i. auto: a spoon carried it.
export function light(S, i, auto = false, on) {
  if (S.ended || S.pause > 0 || i < 0 || i >= S.board.length) return null;
  const kind = S.board[i];
  S.board.splice(i, 1);
  const match = kind === S.want;
  const g = gaspsFor(S, kind, match);
  S.gasps += g; S.runGasps += g; S.lit++;
  if (!auto) S.drops++;
  let star = false;
  if (match) {
    S.picks++;
    const need = nextStar(S);
    if (need != null && S.picks >= need) { S.stars++; star = true; }
    newWant(S);
  }
  const r = { kind, gasps: g, match, auto, idx: i, star };
  on && on('lit', r);
  if (star) on && on('star', { stars: S.stars });
  return r;
}
function clearTable(S, on) {
  const tales = talesFor(S);
  const info = { tales, gasps: S.runGasps, stars: S.stars, svc: S.svc + 1, opened: false, lv: RUN_IDS.map(id => S.lv[id]) };
  S.tales += tales; S.talesEver += tales; S.lastTales = tales; S.bestTales = Math.max(S.bestTales, tales);
  S.svc++;
  S.gasps = 0; S.runGasps = 0; S.t = 0; S.stars = 0; S.picks = 0; S.board = []; S.gAcc = 0; S.cAcc = 0;
  for (const id of RUN_IDS) S.lv[id] = 0;
  for (const id of RUN_IDS) S.lv[id] = Math.min(UP[id].max, startLv(S, id));
  S.pause = TUNE.pause;
  newWant(S);
  info.opened = openRoom(S);
  on && on('clear', info);
}
function openRoom(S) {
  if (S.room || legacy(S) < TUNE.roomAt) return false;
  S.room = true; fillSeats(S);
  return true;
}

// ---------- the back room ----------
function newStack(S) { return { need: 1 + Math.floor(Math.random() * maxCandles(S)), lit: 0, wait: 0 }; }
function fillSeats(S) { while (S.stacks.length < seats(S)) S.stacks.push(S.stacks.length < 3 ? newStack(S) : { need: 0, lit: 0, wait: TUNE.guest * 0.5 }); }
// Light one candle on the stack at seat i.
export function candle(S, i, auto = false, on) {
  const s = S.stacks[i];
  if (S.ended || !S.room || !s || s.wait > 0 || s.lit >= s.need) return null;
  s.lit++;
  if (!auto) S.drops++;
  const r = { seat: i, auto, done: false, wishes: 0, need: s.need };
  if (s.lit >= s.need) {
    const w = wishFor(S, s.need);
    S.wishes += w; S.wishesEver += w; r.done = true; r.wishes = w;
    s.wait = TUNE.guest;
  }
  on && on('candle', r);
  return r;
}
const openSeat = S => { let best = -1, left = 1e9; S.stacks.forEach((s, i) => { if (s.wait <= 0 && s.need - s.lit > 0 && s.need - s.lit < left) { left = s.need - s.lit; best = i; } }); return best; };

// ---------- time ----------
export function tick(S, dt, on) {
  if (S.ended) return;
  if (S.room) {
    for (let i = 0; i < S.stacks.length; i++) {
      const s = S.stacks[i];
      if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { S.stacks[i] = newStack(S); on && on('guest', { seat: i }); } }
    }
    if (S.job.candle > 0) {
      S.kAcc += dt * candleRate(S);
      while (S.kAcc >= 1) { const i = openSeat(S); if (i < 0) { S.kAcc = Math.min(S.kAcc, 1); break; } S.kAcc -= 1; candle(S, i, true, on); }
    }
  }
  if (S.pause > 0) { S.pause -= dt; if (S.pause <= 0) { S.pause = 0; on && on('begin', { svc: S.svc }); } return; }
  S.t += dt;
  if (S.t >= svcLen(S)) { clearTable(S, on); return; }
  S.gAcc += dt / griddleEvery(S);
  while (S.gAcc >= 1) { if (!spawn(S, on)) { S.gAcc = Math.min(S.gAcc, 1); break; } S.gAcc -= 1; }
  if (S.job.carry > 0) {
    S.cAcc += dt * carryRate(S);
    while (S.cAcc >= 1) {
      if (!S.board.length) { S.cAcc = Math.min(S.cAcc, 1); break; }
      S.cAcc -= 1;
      let i = 0;
      if (S.lv.trained && S.want >= 0) { const j = S.board.indexOf(S.want); if (j >= 0) i = j; }
      light(S, i, true, on);
    }
  }
}

// Time away: the spoons keep going at a quarter pace, up to three hours. Carriers keep the breakfasts
// coming (worth a share of the last one), candle spoons keep the back room lit.
export function offline(S, seconds) {
  if (S.ended || seconds < 60) return null;
  const t = Math.min(seconds, TUNE.offCap), capped = seconds > TUNE.offCap;
  const out = { tales: 0, wishes: 0, services: 0, capped, seconds: t };
  if (S.job.carry > 0 && S.svc >= 1) {
    const len = svcLen(S) + TUNE.pause;
    out.services = Math.floor(t / len);
    const share = Math.min(1, S.job.carry / 4);
    out.tales = Math.floor(S.lastTales * share * TUNE.offTale * out.services);
    S.tales += out.tales; S.talesEver += out.tales; S.awaySvc = (S.awaySvc || 0) + out.services;
  }
  if (S.room && S.job.candle > 0) {
    out.wishes = Math.floor(candleRate(S) * avgWish(S) * TUNE.offRate * t);
    S.wishes += out.wishes; S.wishesEver += out.wishes;
  }
  // A new breakfast is laid for the return.
  if (out.services > 0) {
    S.gasps = 0; S.runGasps = 0; S.t = 0; S.stars = 0; S.picks = 0; S.board = []; S.pause = 0;
    for (const id of RUN_IDS) S.lv[id] = Math.min(UP[id].max, startLv(S, id));
    newWant(S);
  }
  out.opened = openRoom(S);
  return (out.tales || out.wishes || out.services) ? out : null;
}

export function sendOff(S) {
  if (!canSendOff(S)) return false;
  S.sendoff = true; S.ended = true;
  return true;
}

// Everything built, for a save that is only { ended: true }.
export function fullWorld() {
  const S = fresh();
  for (const id of UP_IDS) S.lv[id] = UP[id].max;
  S.room = true; S.svc = 40; S.ended = true; S.talesEver = 3400; S.wishesEver = 5112; S.job = { flip: 3, carry: 3, candle: 4 };
  return S;
}
