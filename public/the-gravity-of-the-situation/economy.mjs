// The Gravity of the Situation: the economy. Pure rules, no DOM, so sim.mjs can import them.
// A pearl is a bead of honey laminated like pastry: every cup poured into a wax cell folds it once (layers × the fold).
// A cell holds RATING cups; at the next one gravity wins and the pearl drops into the jar: its layers go on file.
// The comb hangs from one hook over the H cell, so weight off-centre tips it; past the mark, the low side spills.
// Halfway, one memo you can't take back: bolt it level (no more tipping; the comb grows taller) or let it swing
// (it comes off the frame and grows wider; you keep balancing).

export const GOAL = 1e30;                        // Hester's "structurally impossible" nonillion
export const OFFLINE_CAP = 2 * 3600, OFFLINE_RATE = 0.15;
export const TILT_MAX = 4;                       // degrees: past this the low side spills

// Memos. kind: one-offs in a straight line (LINE order); levelled ones unlock after a line memo.
// silly: drawn, changes no numbers. route: only after that choice.
export const UPS = [
  { id: 'wax', name: 'Thicker Wax', max: 60, base: 6, grow: 1.9, lvl: true, policy: 'CI-6.1', does: 'Thicker cell walls: every cell carries one more cup before gravity takes its pearl. One more cup is one more fold.' },
  { id: 'spout', name: 'Wider Dipper', max: 20, base: 20, grow: 30, lvl: true, after: 'storey1', policy: 'EQ-2', does: 'A wider dipper: your own pours fill a cup 35% faster.' },
  { id: 'bees', name: 'Hire a Worker', max: 60, base: 2500, grow: 2.3, lvl: true, after: 'annex1', policy: 'HR-12', does: 'A worker bee takes a free cell and pours it on her own, even while you\'re away. Drag her to move her.' },
  { id: 'dance', name: 'Waggle Dance Drills', max: 12, base: 3000, grow: 300, lvl: true, after: 'storey2', policy: 'HR-14', does: 'Morning drills: every worker pours 35% faster.' },

  { id: 'storey1', name: 'Lower Storey', base: 40, grows: 'rows', policy: 'CI-2.1', does: 'The comb grows a row further down: more cells, all near the middle.' },
  { id: 'annex1', name: 'East & West Annex', base: 400, grows: 'cols', policy: 'CI-2.4', does: 'A new column of comb on each side. More cells, but further from the hook: weight out there tips the comb twice as hard.' },
  { id: 'poster', name: 'FOLD RESPONSIBLY Poster', silly: true, base: 1500, policy: 'HS-1', does: 'A safety poster for the wall. Changes no numbers.', joke: 'Hester had it printed. Waggle folded it into a hat. It now says FOLD RESP, which Waggle says is the important part.' },
  { id: 'crane', name: 'Paper Crane', silly: true, base: 6000, policy: 'RD-0', does: 'An origami crane for the shelf. Changes no numbers.', joke: 'Waggle folded it in a meeting from a memo about folding. It is the best thing in the hive. Hester filed it under Hazards.' },
  { id: 'letter', name: 'Letter Fold', base: 40000, fold: 3, policy: 'RD-3', does: 'Fold in three, like a letter: every cup now triples a pearl\'s layers instead of doubling them. Pearls already on the comb refold.' },
  { id: 'storey2', name: 'Second Lower Storey', base: 300000, grows: 'rows', policy: 'CI-2.2', does: 'Another row of comb underneath. More cells near the middle.' },
  { id: 'stamp', name: 'NOTED Stamp', silly: true, base: 3000000, policy: 'AD-9', does: 'A rubber stamp for Waggle\'s desk. Changes no numbers.', joke: 'Every memo from Comb Integrity now gets stamped NOTED the moment it arrives. This saves Waggle hours of reading.' },
  { id: 'annex2', name: 'Far Annexes', base: 40000000, grows: 'cols', policy: 'CI-2.5', does: 'Another column on each side, right out by the frame. Lots of leverage.' },
  { id: 'kalimba', name: 'Break-Room Kalimba', silly: true, base: 1500000000, policy: 'WB-4', does: 'A thumb piano for the break room, under the comb. Changes no numbers.', joke: 'Somebody keeps playing the same three notes in the break room. It is Hester. She says it is "for her nerves".' },
  { id: 'propolis', name: 'Propolis Glaze', base: 30000000000, rating: 3, policy: 'CI-7', does: 'Bee glue brushed over every wall: every cell carries three more cups.' },
  { id: 'choice', name: 'RE: How This Comb Hangs', choice: true, base: 1000000000000, policy: 'CI-1 (FINAL)', does: 'Hester needs a decision about how the comb hangs, for good. Pick one; the other is shredded.' },
  { id: 'book', name: 'Book Fold', base: 300000000000000, fold: 4, policy: 'RD-4', does: 'Fold both ends to the middle, then shut it like a book: every cup quadruples a pearl\'s layers. Pearls on the comb refold.' },
  { id: 'sign', name: 'DAYS SINCE LAST COLLAPSE', silly: true, base: 5e+16, policy: 'HS-2', does: 'A safety sign for the wall. Changes no numbers.', joke: 'Hester\'s sign. It counts up by itself. Waggle bought the big one so the number has room to grow.' },
  { id: 'grow1', name: 'Extension', base: 2e+18, grows: 'route', policy: 'CI-2.6', does: '' },
  { id: 'hinge', name: 'Brass Hinge', silly: true, base: 1e+20, policy: 'MISC', does: 'A brass hinge, for folding things that shouldn\'t fold. Waggle screws it to the H cell. Changes no numbers.', joke: 'It was in the clearance bin. Hester says her cell does not need a hinge, has never needed a hinge, and is not a door.' },
  { id: 'grow2', name: 'Extension II', base: 3e+21, grows: 'route', policy: 'CI-2.7', does: '' },
  { id: 'waggle', name: 'Waggle Fold', base: 1e+23, fold: 5, policy: 'RD-5', does: 'A book fold with a waggle in it, which Waggle invented: every cup multiplies a pearl\'s layers by five. Pearls on the comb refold.' },
];
export const UBYID = Object.fromEntries(UPS.map(u => [u.id, u]));
for (const u of UPS) { u.max ??= 1; u.grow ??= 1; }
export const LINE = UPS.filter(u => !u.lvl).map(u => u.id);
export const ROUTE = {
  bolt: { name: 'Bolt It Level', does: 'Two brass bolts through the frame: the comb never tips again. It can only grow taller now: the extensions add rows.', joke: 'Hester\'s way. She has the bolts in her desk already. She has had them for years.' },
  swing: { name: 'Let It Swing', does: 'Take the comb off the frame and let it hang free: it can grow wider than the frame ever allowed, but you keep balancing.', joke: 'Waggle\'s way. "Gravity," Waggle explains to Hester, "is mostly a suggestion."' },
};
export const GROW_NAMES = { bolt: ['Third Lower Storey', 'Fourth Lower Storey'], swing: ['Free Annexes', 'Further Free Annexes'] };
export const growDoes = route => route === 'bolt' ? 'Another row of comb underneath (bolted combs grow down).' : 'Another column on each side, out past where the frame used to be.';

export function fresh() {
  return { layers: 0, earned: 0, record: 0, pearls: 0, cells: {}, lv: {}, seen: [], route: null, time: 0, started: false,
    ended: false, endKind: null, final: false, last: 0, boughtOpen: false, spills: 0, cups: 0 };
}
export function load(raw) {
  const S = Object.assign(fresh(), raw || {});
  S.lv = Object.assign({}, S.lv); S.cells = Object.assign({}, S.cells); S.seen = Array.isArray(S.seen) ? S.seen : [];
  if (S.record >= GOAL) S.final = true;
  return S;
}

export const lv = (S, id) => S.lv[id] || 0;
export const has = (S, id) => lv(S, id) > 0;
/** Thicker wax is priced in pearls: a level costs WAX_K × 1.07^level pearls at today's size (a cup more makes every
 *  pearl `fold` times bigger, so a fixed price would collapse). Everything else grows by a fixed factor. */
export const WAX_K = 9.5, WAX_G = 1.11;
export const waxPearls = S => WAX_K * Math.pow(WAX_G, Math.min(28, lv(S, 'wax')));
export const pearlValue = S => layersOf(S, rating(S));
export const cost = (S, id) => { const u = UBYID[id]; return id === 'wax' ? Math.ceil(waxPearls(S) * pearlValue(S)) : Math.ceil(u.base * Math.pow(u.grow, lv(S, id))); };
export const maxed = (S, id) => lv(S, id) >= maxOf(S, id);
export const maxOf = (S, id) => id === 'bees' ? cellKeys(S).length : UBYID[id].max;
export const nameOf = (S, id) => UBYID[id].grows === 'route' ? (S.route ? GROW_NAMES[S.route][id === 'grow1' ? 0 : 1] : 'Extension') : UBYID[id].name;
export const doesOf = (S, id) => UBYID[id].grows === 'route' ? growDoes(S.route) : UBYID[id].does;

// ---- the comb
/** Half-width in columns (the H cell's column is 0) and the number of rows. */
export function shape(S) {
  let k = 1 + lv(S, 'annex1') + lv(S, 'annex2'), r = 2 + lv(S, 'storey1') + lv(S, 'storey2');
  const g = lv(S, 'grow1') + lv(S, 'grow2');
  if (S.route === 'swing') k += g; else if (S.route === 'bolt') r += g;
  return { k, r };
}
export const key = (x, y) => `${x},${y}`;
export const parse = k => k.split(',').map(Number);
export const isH = (x, y) => x === 0 && y === 0;
export function cellKeys(S) {
  const { k, r } = shape(S), out = [];
  for (let y = 0; y < r; y++) for (let x = -k; x <= k; x++) if (!isH(x, y)) out.push(key(x, y));
  return out;
}
export const cell = (S, k) => (S.cells[k] ??= { f: 0, p: 0, bee: 0 });
export const rating = S => 3 + lv(S, 'wax') + (has(S, 'propolis') ? 3 : 0);
export const foldOf = S => has(S, 'waggle') ? 5 : has(S, 'book') ? 4 : has(S, 'letter') ? 3 : 2;
export const layersOf = (S, f) => Math.pow(foldOf(S), f);
export const pourTime = S => 1.0 / (1 + 0.35 * lv(S, 'spout'));
export const beeTime = S => 3.2 / (1 + 0.35 * lv(S, 'dance')) / (S.route === 'swing' ? 1.2 : 1);
export const bees = S => Object.values(S.cells).filter(c => c.bee).length;

/** Tilt in degrees (positive: the right side is low). Weight is cups of honey; columns further out lever harder. */
export function tilt(S) {
  if (S.route === 'bolt') return 0;
  let t = 0, w = 0;
  for (const k of cellKeys(S)) { const c = S.cells[k]; if (!c) continue; const [x] = parse(k); const m = c.f + c.p; t += m * x; w += m; }
  // The comb itself hangs true under the hook, and thicker wax weighs more.
  const wax = (8 + cellKeys(S).length * 1.5) * rating(S) / 3;
  return Math.atan(t / (w + wax) / (2.5 * Math.max(1, shape(S).k / 2.5))) * 180 / Math.PI;
}
/** Past the mark, honey poured on the low side runs straight back out. */
export function spills(S, k, th = tilt(S)) {
  if (Math.abs(th) <= TILT_MAX) return false;
  const [x] = parse(k); return x !== 0 && Math.sign(x) === Math.sign(th);
}

// ---- state changes
/** Pour `cups` of honey into cell k. Returns events (fold, drop, spill). */
export function pour(S, k, cups, who = 'you') {
  const ev = [];
  if (S.ended || !cellKeys(S).includes(k)) return ev;
  if (spills(S, k)) { if (who === 'you') { S.spills++; ev.push({ type: 'spill', k }); } return ev; }
  const c = cell(S, k);
  c.p += cups;
  while (c.p >= 1) {
    c.p -= 1; c.f++; S.cups++;
    if (S.final && who === 'you') { ev.push({ type: 'last', k }); c.p = 0; return ev; }
    if (c.f >= rating(S)) {
      const n = layersOf(S, c.f);
      S.layers += n; S.earned += n; S.pearls++;
      const rec = n > S.record; if (rec) S.record = n;
      ev.push({ type: 'drop', k, n, f: c.f, rec, who });
      c.f = 0; c.p = 0;
      if (S.record >= GOAL && !S.final) { S.final = true; ev.push({ type: 'final' }); }
      break;
    } else ev.push({ type: 'fold', k, f: c.f, who });
  }
  return ev;
}
/** Workers pour their own cells. A worker on the low side waits until the comb rights itself. */
export function tick(S, dt) {
  const ev = [];
  if (S.ended || S.final) return ev;
  const rate = dt / beeTime(S), th = tilt(S);
  for (const k of cellKeys(S)) {
    const c = S.cells[k];
    if (!c || !c.bee || spills(S, k, th)) continue;
    ev.push(...pour(S, k, rate, 'bee'));
  }
  return ev;
}
/** A new worker takes the free cell nearest the hook, on whichever side the other workers leave lighter. */
export function bestFree(S) {
  let lean = 0;
  for (const k of cellKeys(S)) if (S.cells[k] && S.cells[k].bee) lean += parse(k)[0];
  const free = cellKeys(S).filter(k => !(S.cells[k] && S.cells[k].bee));
  free.sort((a, b) => {
    const [ax, ay] = parse(a), [bx, by] = parse(b);
    const sa = Math.abs(ax) * 10 + (Math.sign(ax) === Math.sign(lean) && lean ? 5 : 0) + ay;
    const sb = Math.abs(bx) * 10 + (Math.sign(bx) === Math.sign(lean) && lean ? 5 : 0) + by;
    return sa - sb;
  });
  return free[0];
}
export function moveBee(S, from, to) {
  const a = S.cells[from];
  if (!a || !a.bee || from === to || !cellKeys(S).includes(to)) return false;
  const b = cell(S, to); if (b.bee) return false;
  a.bee = 0; b.bee = 1; return true;
}
export function buy(S, id, route) {
  const u = UBYID[id], c = cost(S, id);
  if (maxed(S, id) || S.layers < c || S.ended) return false;
  if (u.choice && !ROUTE[route]) return false;
  S.layers -= c; S.lv[id] = lv(S, id) + 1;
  if (u.choice) S.route = route;
  if (id === 'bees') { const k = bestFree(S); if (k) cell(S, k).bee = 1; }
  return true;
}
/** One-off memos arrive in a straight line: the next one lands when the one before it is dealt with (or nearly
 *  affordable). Levelled memos turn up once the memo they follow is bought. Revealed memos stay until bought. */
export function reveal(S) {
  const out = [];
  const add = id => { if (!S.seen.includes(id)) { S.seen.push(id); out.push(id); } };
  if (S.started || S.earned > 0) add('wax');
  for (const u of UPS) if (u.lvl && u.after && has(S, u.after)) add(u.id);
  let pending = 0;
  for (const id of LINE) {
    if (has(S, id)) continue;
    if (!S.seen.includes(id)) {
      if (pending >= 2) break;
      if (S.earned >= UBYID[id].base * 0.3 || S.layers >= UBYID[id].base * 0.5) add(id); else break;
    }
    pending++;
  }
  return out;
}
export const visible = S => UPS.filter(u => S.seen.includes(u.id) && !maxed(S, u.id) && !(u.max === 1 && has(S, u.id)));
export const boughtList = S => UPS.filter(u => u.max === 1 && has(S, u.id));

/** Offline: workers only, at a quarter pace, capped at two hours; the comb rights itself while nobody's pouring. */
export function offline(S, secs) {
  const t = Math.min(secs, OFFLINE_CAP) * OFFLINE_RATE;
  const b0 = S.layers, p0 = S.pearls, n = bees(S);
  if (!n || S.final || S.ended) return { layers: 0, pearls: 0 };
  // Each worker completes t / beeTime cups: whole pearls at full rating, no tilt (the comb settles level).
  const per = rating(S), cups = t / beeTime(S);
  const pearls = Math.floor(cups / per) * n;
  let worth = pearls * layersOf(S, per);
  // Don't let the away time cross Hester's line: the Last Fold is yours.
  if (S.record < GOAL && layersOf(S, per) >= GOAL) return { layers: 0, pearls: 0, capped: true };
  S.layers += worth; S.earned += worth; S.pearls += pearls;
  if (pearls) S.record = Math.max(S.record, layersOf(S, per));
  return { layers: S.layers - b0, pearls: S.pearls - p0 };
}
export const phaseKey = S => S.ended ? 'end' : S.final ? 'final' : S.route === 'swing' ? 'swing' : S.route === 'bolt' ? 'bolt' : has(S, 'annex1') ? 'hive' : 'comb';

// ---- numbers: names up to decillions, then powers of ten
const NAMES = ['thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion'];
export function fmt(n) {
  if (!Number.isFinite(n)) return '∞';
  n = Math.floor(n);
  if (n < 1e6) return n.toLocaleString('en-GB');
  const e = Math.floor(Math.log10(n) / 3);
  if (e - 1 < NAMES.length) { const v = n / Math.pow(10, e * 3); return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)} ${NAMES[e - 1]}`; }
  return `10^${Math.floor(Math.log10(n))}`;
}
/** Short form for the upgrade cells. */
export function fmtS(n) {
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString('en-GB');
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'k';
  const SH = ['k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const e = Math.floor(Math.log10(n) / 3), v = n / Math.pow(10, e * 3);
  return e - 1 < SH.length ? `${v >= 100 ? v.toFixed(0) : v.toFixed(1)}${SH[e - 1]}` : `1e${Math.floor(Math.log10(n))}`;
}
