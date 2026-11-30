// Clean Getaway: the rules. index.html and sim.mjs both import this, so the pacing sim plays the real economy.
// Sunny owes Jarvis Tallow 1,000,000,000 scrip (the tab). Every pressing pays; Tallow garnishes nine bits in ten
// straight onto the tab and Sunny keeps the tenth (the pocket) for the company store. The tab counts down past ten
// markers, one per level of the shaft; each marker paid takes the lift up to a finer seam.

export const TAB = 1e9;
export const COLS = 5;

// Bottom (level 10) first. price: what a grade-1 chunk of this seam is worth; top: the highest grade the press can
// make here (two of the top grade ship a crate up the lift instead). mark: the tab left when the lift leaves.
const SEAMS = [['Lye', 5], ['Olive', 6], ['Oatmeal', 6], ['Pine Tar', 7], ['Mint', 7], ['Lavender', 8], ['Rose', 8],
  ['Sandalwood', 9], ['Honey', 9], ['Buttermilk', 10]];
// What each level's lift fare costs, bottom first; the top level's fare is whatever's left of the tab.
// price: what a grade-1 chunk of the seam is worth (finer soap up top, and Buttermilk is the finest there is).
export const FARES = [1000, 5600, 27000, 112000, 490000, 2.1e6, 9e6, 39e6, 168e6];
export const PRICES = [1, 2, 4, 8, 16, 32, 64, 128, 256, 1024];
let left = TAB;
export const LEVELS = SEAMS.map(([seam, top], i) => {
  const fare = i < FARES.length ? FARES[i] : left;
  left -= fare;
  return { n: 10 - i, seam, top, fare, mark: left, price: PRICES[i] };
});
export const GRADES = ['Shaving', 'Flake', 'Sliver', 'Chip', 'Cake', 'Bar', 'Brick', 'Block', 'Slab', 'Wheel', 'Boulder'];

// Upgrades. lvl: bought many times up to max. one: once. silly: a one-off for the story. at: the level index
// (0 = level 10) where it turns up. Costs are pocket scrip.
export const UPGRADES = [
  { id: 'polish', stock: [5, 3.2], name: 'Horn Polish', kind: 'lvl', max: 32, at: 0, cost: [6, 1.42],
    what: 'The horn drills faster.', joke: 'Tallow sells it by the thimble. "Shine costs, kid."' },
  { id: 'moles', stock: [1, 1.6], name: 'Mole Miner', kind: 'lvl', max: 15, at: 1, cost: [40, 1.8],
    what: 'A mole presses a pair on its own, even while you are away.', joke: 'Another miner on Tallow\'s tab. They don\'t talk about the tab.' },
  { id: 'table', stock: [1, 0.3], name: 'Wider Table', kind: 'lvl', max: 2, at: 1, cost: [70, 9],
    what: 'One more row on the sorting table.', joke: 'Planks from a crate marked FRAGILE. Nothing about it was fragile.' },
  { id: 'stamp', stock: [3, 3.5], name: 'Embossing Stamp', kind: 'lvl', max: 36, at: 2, cost: [100, 1.5],
    what: 'Every pressing pays more.', joke: '"TALLOW & SONS, FINE GRADE." There are no sons. There never were.' },
  { id: 'press', stock: [1, 1.6], name: 'Wet Press', kind: 'lvl', max: 15, at: 2, cost: [160, 1.9],
    what: 'A bigger bonus for every link in a chain.', joke: 'Keeps the soap wet. Keeps everything wet, frankly.' },
  { id: 'horn', stock: [1, 0.7], name: 'Sharper Horn', kind: 'lvl', max: 5, at: 3, cost: [900, 4],
    what: 'Sometimes the horn drills a chunk one grade up.', joke: 'A whetstone, a quiet night, a long think about the meadow.' },
  { id: 'corners', name: 'Sticky Corners', kind: 'one', at: 4, cost: [4200],
    what: 'Fresh pressings fuse with twins on the diagonals too.', joke: 'Somebody spilled lather on the table in 1931. Nobody mopped it.' },
  { id: 'wrap', name: 'Wrapping Paper', kind: 'one', at: 5, cost: [24000],
    what: 'Crates shipped up the lift pay double.', joke: 'Brown paper and string. Up top, they think it\'s fancy.' },
  { id: 'union', name: 'Union Card', kind: 'one', at: 6, cost: [150000],
    what: 'Sunny keeps 15% of each pressing instead of 10%.', joke: 'The union is the moles. The card is a cracker with a name on it.' },
  { id: 'night', name: 'Night Shift', kind: 'one', at: 3, cost: [2500],
    what: 'The moles keep pressing at half speed while you are away, not a quarter.', joke: 'There is no night down here. The moles just agreed to call it that.' },
  // Silly one-offs: they do almost nothing, but they hang in the scene for good.
  { id: 'postcard', name: 'Postcard from Home', kind: 'one', silly: true, at: 0, cost: [20],
    what: 'A postcard of the meadow, pinned above the table.', joke: 'Grass. Sky. A rainbow, slightly crooked. "Wish you were here," it says, and it means it.' },
  { id: 'window', name: 'Painted Window', kind: 'one', silly: true, at: 2, cost: [400],
    what: 'A window on the rock wall, with rain painted on it.', joke: 'A mine has no weather. A story like this needs rain. The paint is still wet.' },
  { id: 'duck', name: 'Rubber Duck Informant', kind: 'one', silly: true, at: 4, cost: [9000],
    what: 'A duck sits on the table and tells you things.', joke: 'It tails Tallow from the bath. It squeaks once for yes, twice for "he\'s broke".' },
  { id: 'bowler', name: 'A Bowler Hat', kind: 'one', silly: true, at: 6, cost: [90000],
    what: 'A bowler, like Tallow\'s, with a hole cut for the horn.', joke: 'Dress for the job you want. Sunny wants Tallow\'s.' },
  { id: 'book', name: 'Little Black Book', kind: 'one', silly: true, at: 7, cost: [800000],
    what: 'Sunny starts a ledger of its own. It is empty.', joke: '"For when somebody owes me," Sunny says. Tallow laughs so hard his bowler falls off.' },
];
export const byId = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

export function fresh() {
  return {
    tab: TAB, pocket: 0, earned: 0, level: 0, time: 0, ended: false,
    grid: Array(COLS * 5).fill(0).map((_, i) => ([1, 3, 7, 11].includes(i) ? 1 : 0)), // 0 = empty, else the grade; four chunks to start
    up: {}, seen: {}, bought: [], drillT: 0, moleT: 0,
    presses: 0, crates: 0, bestChain: 0, owed: 0, idleRate: 0, last: 0, finished: false,
  };
}

export const lv = (S, id) => S.up[id] || 0;
export const rows = S => 3 + lv(S, 'table');
export const cells = S => COLS * rows(S);
export const L = S => LEVELS[Math.min(S.level, LEVELS.length - 1)];
export const top = S => L(S).top;
export const share = S => (lv(S, 'union') ? 0.15 : 0.1);
export const drillEvery = (S, n = lv(S, 'polish')) => 2.2 * Math.pow(0.925, n);
export const upChance = (S, n = lv(S, 'horn')) => 0.08 * n;
export const moleEvery = (S, n = lv(S, 'moles')) => (n ? 7.5 / n : Infinity);
export const stampMult = (S, n = lv(S, 'stamp')) => 1 + 0.14 * n;
export const chainBonus = (S, n = lv(S, 'press')) => 0.25 + 0.06 * n; // extra per link after the first
export const crateMult = (S, w = lv(S, 'wrap')) => 3 * (w ? 2 : 1);
export const offlineRate = S => (lv(S, 'night') ? 0.5 : 0.25);

export const value = (S, grade) => L(S).price * Math.pow(2, grade - 1) * stampMult(S);
export const chainMult = (S, link) => 1 + chainBonus(S) * link;
export const crateValue = (S) => value(S, top(S) + 1) * crateMult(S);

export function cost(S, u) {
  if (u.kind === 'lvl') return Math.round(u.cost[0] * Math.pow(u.cost[1], lv(S, u.id)));
  return u.cost[0];
}
// The company store on each level only stocks so many of a thing; higher up, it stocks more.
export const stocked = (S, u) => (u.stock ? Math.min(u.max, u.stock[0] + Math.floor(u.stock[1] * S.level)) : u.max);
export const maxed = (S, u) => (u.kind === 'lvl' ? lv(S, u.id) >= stocked(S, u) : !!S.up[u.id]);
export const soldOut = (S, u) => u.kind === 'lvl' && lv(S, u.id) < u.max && lv(S, u.id) >= stocked(S, u);
// The store shows its shelves once Sunny has pressed a few; higher up, new stock as each level opens.
export const revealed = (S, u) => !!S.seen[u.id] || (u.at <= S.level && (S.presses >= 4 || S.level > 0));

export function buy(S, u) {
  const c = cost(S, u);
  if (maxed(S, u) || S.pocket < c) return false;
  S.pocket -= c;
  S.up[u.id] = (S.up[u.id] || 0) + 1;
  if (u.kind === 'one') S.bought.push(u.id);
  return true;
}

// Money in: Tallow garnishes, Sunny keeps the rest. Returns the level index after paying (the lift may move).
export function pay(S, amount) {
  S.earned += amount;
  const k = share(S);
  S.pocket += amount * k;
  S.tab -= amount * (1 - k);
  let rose = 0;
  while (S.level < LEVELS.length - 1 && S.tab <= LEVELS[S.level].mark) { S.level++; rose++; }
  if (S.tab <= 0) { S.finished = true; S.owed = -S.tab; }
  return rose;
}

// Neighbours of a cell: orthogonal, plus diagonals with Sticky Corners.
export function neighbours(S, i) {
  const c = i % COLS, r = Math.floor(i / COLS), out = [];
  const dirs = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  if (lv(S, 'corners')) dirs.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
  for (const [dx, dy] of dirs) {
    const x = c + dx, y = r + dy;
    if (x >= 0 && x < COLS && y >= 0 && y < rows(S)) out.push(y * COLS + x);
  }
  return out;
}

// Press the piece at `from` onto the identical piece at `to`. link 0 is the player's (or a mole's) press; each
// fusing twin after it is one more link. Returns { pay, shipped, grade } or null if they don't match.
export function press(S, from, to, link = 0) {
  const g = S.grid[to];
  if (from === to || !g || S.grid[from] !== g) return null;
  S.grid[from] = 0;
  S.presses++;
  S.bestChain = Math.max(S.bestChain, link);
  let amount, shipped = false;
  if (g >= top(S)) {
    S.grid[to] = 0; shipped = true; S.crates++;
    amount = crateValue(S) * chainMult(S, link);
  } else {
    S.grid[to] = g + 1;
    amount = value(S, g + 1) * chainMult(S, link);
  }
  return { pay: amount, shipped, grade: shipped ? 0 : g + 1 };
}

// The next twin a fresh (wet) pressing at i fuses with, or -1.
export function twin(S, i) {
  const g = S.grid[i];
  if (!g) return -1;
  for (const j of neighbours(S, i)) if (S.grid[j] === g) return j;
  return -1;
}

// The pair a mole presses: the lowest grade with two on the table, moved onto the one with a twin beside it if
// there is one (moles like a chain as much as anybody).
export function molePair(S) {
  const n = cells(S), at = {};
  for (let i = 0; i < n; i++) { const g = S.grid[i]; if (g) (at[g] ||= []).push(i); }
  for (const g of Object.keys(at).map(Number).sort((a, b) => a - b)) {
    if (at[g].length < 2) continue;
    return [at[g][0], at[g][1]];
  }
  return null;
}

// Where the horn drops the next chunk, and what grade: -1 when the table is full (the drill waits).
export function drillCell(S, rnd) {
  const n = cells(S), empty = [];
  for (let i = 0; i < n; i++) if (!S.grid[i]) empty.push(i);
  if (!empty.length) return [-1, 0];
  const i = empty[Math.floor(rnd() * empty.length)];
  let g = 1;
  if (rnd() < upChance(S)) g = 2;
  if (lv(S, 'horn') >= 4 && rnd() < upChance(S) / 3) g = 3;
  return [i, Math.min(g, top(S))];
}

// Offline: the moles kept pressing at a reduced rate (S.idleRate is the measured passive income per second).
export const OFFLINE_CAP = 4 * 3600;
export function offline(S, seconds) {
  const t = Math.min(Math.max(0, seconds), OFFLINE_CAP);
  // The lift won't go up without Sunny in it: at most what's left of this level's fare, less a little.
  const left = Math.max(0, (S.tab - L(S).mark) / (1 - share(S)) * 0.95);
  return { t, amount: Math.min(left, t * S.idleRate * offlineRate(S)) };
}

export const fmt = n => {
  n = Math.max(0, n);
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
  return Math.floor(n).toLocaleString('en-US');
};
export const short = n => {
  if (n < 10000) return fmt(n);
  const u = [[1e9, 'B'], [1e6, 'M'], [1e3, 'k']];
  for (const [v, s] of u) if (n >= v) { const x = n / v; return (x < 10 ? x.toFixed(2) : x < 100 ? x.toFixed(1) : Math.floor(x)) + s; }
  return fmt(n);
};
export const phaseOf = S => (S.ended || S.parade ? 'parade' : S.level >= 7 ? 'high' : S.level >= 4 ? 'middle' : 'deep');
