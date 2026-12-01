// No Stone Unturned: the rules. index.html and sim.mjs both import this, so the pacing sim plays the real game.
//
// Beryl, a flamingo, stands on one leg at Pebblewick, which leaves a foot free. She traces the rune off the old
// breakwater post into the wet sand and pebbles walk out of the surf onto the strand. The coast is a chapel window
// of 32 leaded panes, dark with sea fret until a cast parts it. Turnstones copy the rune and work down the Rota, a
// ranked list of panes: each bird takes the highest line that still has work. A cove only holds so many pebbles
// until the tide turns and refills it, and at every turn the sea takes pebbles back off the strand, more for every
// pane of coast you have lit. Portia the pelican waits in the shallows and scoops some of them into her pouch.
// Numbers stay in the hundreds: the strand never holds more than 999.

export const COLS = 8, ROWS = 4, N = COLS * ROWS;
export const START = (ROWS - 1) * COLS;          // bottom-left: Beryl's Post
export const TIDE = 30;                           // seconds between turns of the tide
export const MAXPEB = 999;
export const PORTIA_SHARE = 0.02;                 // of what the tide takes off the strand, about this much ends up in Portia's pouch
export const colOf = i => i % COLS, rowOf = i => Math.floor(i / COLS);
export const ring = i => colOf(i) + (ROWS - 1 - rowOf(i));       // steps along the coast from Beryl's Post
export const dist = (a, b) => Math.abs(colOf(a) - colOf(b)) + Math.abs(rowOf(a) - rowOf(b));
export const neighbours = i => {
  const c = colOf(i), r = rowOf(i), out = [];
  if (c > 0) out.push(i - 1); if (c < COLS - 1) out.push(i + 1);
  if (r > 0) out.push(i - COLS); if (r < ROWS - 1) out.push(i + COLS);
  return out;
};

// The 32 panes, top row (farthest out to sea) first. find: something in the fret that unlocks an upgrade.
const NAMES = [
  'Foghorn Rock', 'the Skerries', 'Tern Table', 'Seal Sofa', 'Razor Bank', 'the Wreck of the Mavis', 'Far Sands', 'World’s End',
  'Gull Rock', 'Limpet Ledge', 'Crab Parliament', 'Old Anchor', 'the Turnstone Loft', 'Eel Stairs', 'the Spit', 'Samphire Edge',
  'Kelp Stairs', 'the Reading Room', 'Whelk Corner', 'the Lost Deckchair', 'Sprat Hole', 'the Long Post', 'Urchin Nook', 'Dab Flats',
  'Beryl’s Post', 'Mussel Steps', 'Cockle Row', 'the Short Post', 'Lobster Pots', 'Bladderwrack Bay', 'Barnacle Pew', 'the Roost at Winkle Wynd',
];
const FINDS = { 17: 'roost', 27: 'post2', 19: 'deckchair', 12: 'roost', 21: 'post3', 31: 'roost', 5: 'wreck' };
export const PANES = NAMES.map((name, i) => ({ i, name, ring: ring(i), find: FINDS[i] || null }));

// Runes, by tier: the dots to trace on a 3×3 patch of sand (0 top-left … 8 bottom-right) and what a cast pulls.
export const RUNES = [
  { name: 'Fetch', nodes: [2, 3, 8], pull: 1 },
  { name: 'Long Fetch', nodes: [6, 0, 4, 2], pull: 2 },
  { name: 'Deep Fetch', nodes: [0, 6, 2, 8], pull: 3 },
];
export const KEEPER_RUNE = { name: 'the Keeper’s rune', nodes: [2, 1, 0, 3, 6, 7, 8] };

// Upgrades. lvl: bought many times. one: once. silly: changes no numbers, stays in the window. Costs are pebbles.
export const UPGRADES = [
  { id: 'bird', name: 'Turnstone', kind: 'lvl', max: 8, costs: [10, 26, 55, 100, 170, 280, 440, 660],
    what: 'A turnstone copies the rune with its own foot and works down the Rota. Comes with a line on the Rota.',
    joke: 'They turn stones over for a living, dear. It is IN the name. Nobody had thought to ask them.' },
  { id: 'shoes', name: 'Sand Shoes', kind: 'lvl', max: 6, cost: [24, 1.75],
    what: 'Every turnstone casts and walks faster.',
    joke: 'Red ones. From the catalogue. In a size I did not know they made.' },
  { id: 'anklet', name: 'Ankle Bangle', kind: 'lvl', max: 5, cost: [14, 1.9],
    what: 'Beryl’s own casts pull one more pebble (or part one more wisp of fret).',
    joke: 'On the casting foot. She says it is for balance. It is not for balance.' },
  { id: 'groyne', name: 'Groyne', kind: 'lvl', max: 8, cost: [22, 1.6],
    what: 'A wooden sea fence. The tide takes less off the strand at every turn.',
    joke: 'It is pronounced the way you think and I will thank you not to laugh in church.' },
  { id: 'rune2', name: 'The Long Fetch', kind: 'one', cost: [70],
    what: 'The longer rune off the Short Post. Every cast, Beryl’s and the birds’, pulls one more.',
    joke: 'Carved on the SHORT Post. The long one is further on. Do not ask me who names things here.' },
  { id: 'rune3', name: 'The Deep Fetch', kind: 'one', cost: [260],
    what: 'The deepest rune, off the Long Post. Every cast pulls one more again.',
    joke: 'Beryl nearly went over doing it. A turnstone got it first try and was unbearable about it all week.' },
  { id: 'table', name: 'Tide Table', kind: 'one', cost: [90],
    what: 'While you are away the turnstones work at half pace instead of a quarter.',
    joke: 'Borrowed from the harbourmaster, who has not noticed, and you will not be the one to tell him.' },
  { id: 'lantern', name: 'Storm Lantern', kind: 'one', cost: [320],
    what: 'The turnstones keep the Rota for eight hours while you are away, not three.',
    joke: 'They are not afraid of the dark. They just could not SEE the Rota.' },
  // Silly: for the window.
  { id: 'warmer', name: 'One Leg Warmer', kind: 'one', silly: true, cost: [18],
    what: 'A striped leg warmer for the leg Beryl stands on.',
    joke: 'She only bought the one. “The other leg’s indoors,” she said. Indoors! It is tucked up, I suppose.' },
  { id: 'bucket', name: 'A Bucket for Pip', kind: 'one', silly: true, cost: [30],
    what: 'A seaside bucket for the smallest turnstone, who has started following Beryl about.',
    joke: 'Pip copies her foot all day. Has the rune BACKWARDS, bless it. Nothing comes out of the sea. Pip is thrilled anyway.' },
  { id: 'hat', name: 'A Hat for Portia', kind: 'one', silly: true, cost: [60],
    what: 'A Sunday hat, left on Portia’s post with no note.',
    joke: 'Everybody knows who sent it. Portia says it is from an admirer and has not taken it off since.' },
  { id: 'deckchair', name: 'A Deckchair for the Tide', kind: 'one', silly: true, cost: [85],
    what: 'The lost deckchair, mended and set out on the strand, facing the sea.',
    joke: 'Beryl says if the tide is going to keep coming round it may as well sit down. It has not sat down.' },
  { id: 'hymns', name: 'Hymn Board for the Rota', kind: 'one', silly: true, cost: [110],
    what: 'A hymn board from the vestry, to post the Rota on.',
    joke: 'Portia thinks the numbers are the score and has been telling people she is on 374.' },
  { id: 'plaque', name: 'The Plaque, in Advance', kind: 'one', silly: true, cost: [160],
    what: 'A brass plaque for under the round pane, ordered early.',
    joke: 'The engraver charges by the letter and Beryl is careful. KEEPER OF THE STRAND, then one initial. “P., for Pending.”' },
  { id: 'bell', name: 'The Mavis’s Bell', kind: 'one', silly: true, cost: [240],
    what: 'The bell off the wreck, hung by the sand. It rings when the tide turns.',
    joke: 'It rang the night the Mavis went down, they say. She went down in four feet of water and everyone walked home.' },
  { id: 'pink', name: 'The Glazier’s Only Pink', kind: 'one', silly: true, cost: [380],
    what: 'One piece of pink glass, put by at the glazier’s for the round pane.',
    joke: 'For her likeness, when she wins. “Just the leg would do,” she told him. JUST THE LEG. I was right behind her.' },
];
export const byId = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
export const lv = (S, id) => S.up[id] || 0;

export function fresh() {
  const S = {
    peb: 0, time: 0, tide: 0, tides: 0, casts: 0, fetched: 0, lost: 0, portia: 0,
    rev: Array(N).fill(0), fret: Array(N).fill(0), cairn: Array(N).fill(0), stock: Array(N).fill(0),
    sel: START, rota: [], birds: [], up: {}, seen: {}, found: {}, idle: 0,
    tally: false, handing: false, ended: false,
  };
  S.rev[START] = 1; S.stock[START] = cap(S, START);
  return S;
}

// ---------- Numbers the upgrades move ----------
export const revealed = S => S.rev.reduce((a, b) => a + (b ? 1 : 0), 0);
export const tier = S => (lv(S, 'rune3') ? 2 : lv(S, 'rune2') ? 1 : 0);
export const rune = S => RUNES[tier(S)];
export const pull = (S, t = tier(S)) => RUNES[t].pull;                       // a turnstone's cast
export const berylPull = (S) => pull(S) + lv(S, 'anklet');                    // Beryl's cast
export const cap = (S, i, c = S.cairn[i]) => Math.round((2 + 0.4 * ring(i)) * (1 + 0.25 * c)); // pebbles a tide leaves in a cove
export const castTime = (S, n = lv(S, 'shoes')) => 3 * Math.pow(0.88, n);    // seconds per turnstone cast
export const walkTime = (S, n = lv(S, 'shoes')) => 0.4 * Math.pow(0.88, n);  // seconds per pane walked
export const rich = i => 1 + Math.floor(ring(i) / 4);                        // pebbles are bigger further out: a cast pulls this many times more
export const fretOf = i => Math.round(7.5 * Math.pow(ring(i), 2.6));           // casts' worth of fret on a pane
export const tideTake = (S, n = revealed(S), g = lv(S, 'groyne')) => Math.floor(0.14 * Math.pow(n, 2.2) * Math.pow(0.92, g));
export const roosts = S => PANES.filter(p => p.find === 'roost' && S.rev[p.i]).length;
export const maxBirds = S => Math.min(8, 2 + 2 * roosts(S));
export const lines = S => (lv(S, 'bird') ? lv(S, 'bird') + 2 : 0);
export const offlineRate = S => (lv(S, 'table') ? 0.5 : 0.25);
export const offlineCap = S => (lv(S, 'lantern') ? 8 : 3) * 3600;
export const frontier = (S, i) => !S.rev[i] && neighbours(i).some(j => S.rev[j]);
export const frontiers = S => PANES.filter(p => frontier(S, p.i)).map(p => p.i);
export const CAIRN_MAX = 5;
export const cairnCost = (S, i, c = S.cairn[i]) => Math.round((8 + 5 * ring(i)) * Math.pow(1.8, c));

export function cost(S, u) {
  const n = lv(S, u.id);
  if (u.costs) return u.costs[Math.min(n, u.costs.length - 1)];
  if (u.kind === 'lvl') return Math.round(u.cost[0] * Math.pow(u.cost[1], n));
  return u.cost[0];
}
export const limit = (S, u) => (u.id === 'bird' ? maxBirds(S) : u.kind === 'lvl' ? u.max : 1);
export const maxed = (S, u) => lv(S, u.id) >= limit(S, u);
// When an upgrade turns up in the column.
export function shown(S, u) {
  const n = revealed(S), b = lv(S, 'bird');
  switch (u.id) {
    case 'bird': return n >= 2;
    case 'shoes': return b >= 1;
    case 'anklet': return S.casts >= 12;
    case 'groyne': return n >= 4;
    case 'rune2': return !!S.rev[27];
    case 'rune3': return !!S.rev[21];
    case 'table': return b >= 2;
    case 'lantern': return b >= 4;
    case 'warmer': return S.casts >= 25;
    case 'bucket': return b >= 1;
    case 'hat': return S.portia >= 5;
    case 'deckchair': return !!S.rev[19];
    case 'hymns': return b >= 3;
    case 'plaque': return n >= 14;
    case 'bell': return !!S.rev[5];
    case 'pink': return n >= 24;
  }
  return true;
}
export function buy(S, u) {
  if (maxed(S, u)) return false;
  const c = cost(S, u);
  if (S.peb < c) return false;
  S.peb -= c; S.up[u.id] = lv(S, u.id) + 1;
  if (u.id === 'bird') {
    S.birds.push({ p: START, to: -1, t: 0, line: -1, act: 'idle' });
    // A new bird with nothing on the Rota starts on Beryl's cove, so it is never idle on arrival.
    if (!S.rota.length) S.rota.push(S.rev[S.sel] ? S.sel : START);
  }
  return true;
}
export function buyCairn(S, i) {
  if (!S.rev[i] || S.cairn[i] >= CAIRN_MAX) return false;
  const c = cairnCost(S, i);
  if (S.peb < c) return false;
  S.peb -= c; S.cairn[i]++;
  return true;
}

// ---------- Casting ----------
// What one cast does at pane i with a given pull. Returns { kind: 'fetch'|'fret'|'none', n, revealed }.
function castAt(S, i, power, straggler) {
  if (S.rev[i]) {
    let n = Math.min(S.stock[i], power * rich(i));
    S.stock[i] -= n;
    if (!n && straggler) n = 1;                    // Beryl always coaxes out one straggler
    n = Math.min(n, MAXPEB - S.peb);
    S.peb += n; S.fetched += n;
    return { kind: 'fetch', n, i };
  }
  if (frontier(S, i)) {
    S.fret[i] += power;
    if (S.fret[i] >= fretOf(i)) { reveal(S, i); return { kind: 'fret', n: power, i, revealed: true }; }
    return { kind: 'fret', n: power, i };
  }
  return { kind: 'none', n: 0, i };
}
function reveal(S, i) {
  S.rev[i] = 1; S.fret[i] = fretOf(i); S.stock[i] = cap(S, i);
  if (PANES[i].find) S.found[PANES[i].find + i] = 1;
  if (revealed(S) >= N) S.tally = true;
}
// Beryl's cast, at the pane she is standing by.
export function berylCast(S) {
  S.casts++;
  return castAt(S, S.sel, berylPull(S), true);
}

// ---------- The Rota ----------
// A line has work if it is a cove with pebbles in the surf, or fret that can be parted.
export const lineOpen = (S, i) => (S.rev[i] ? S.stock[i] > 0 : frontier(S, i));
function nextLine(S, bird, k) {
  const n = Math.min(S.rota.length, lines(S));
  for (let l = 0; l < n; l++) {
    if (!lineOpen(S, S.rota[l])) continue;
    if (S.birds.some((b, j) => j !== k && b.line === l)) continue;   // one bird to a line
    return l;
  }
  return -1;
}
// Off the Rota, a turnstone picks over the nearest cove that has anything in it (never the fret).
function forage(S, b) {
  let best = -1, bd = 1e9;
  for (let i = 0; i < N; i++) if (S.rev[i] && S.stock[i] > 0) { const d = dist(b.p, i); if (d < bd) { bd = d; best = i; } }
  return best;
}
export function rotaAdd(S, i) {
  if (S.rota.length >= lines(S)) return false;
  if (!S.rev[i] && !frontier(S, i)) return false;
  S.rota.push(i); return true;
}
export function rotaMove(S, l, d) {
  const m = l + d;
  if (l < 0 || m < 0 || l >= S.rota.length || m >= S.rota.length) return false;
  [S.rota[l], S.rota[m]] = [S.rota[m], S.rota[l]];
  for (const b of S.birds) b.line = b.line === l ? m : b.line === m ? l : b.line;
  return true;
}
export function rotaRemove(S, l) {
  if (l < 0 || l >= S.rota.length) return false;
  S.rota.splice(l, 1);
  for (const b of S.birds) { if (b.line === l) { b.line = -1; b.act = 'idle'; b.t = 0; } else if (b.line > l) b.line--; }
  return true;
}

// ---------- Time ----------
// Advances the world by dt seconds. ev (optional) collects what happened for the page to draw and sound:
// { type: 'cast', bird, kind, n, i, revealed } | { type: 'tide', take, owed }.
export function step(S, dt, ev) {
  if (S.ended || S.handing) return;
  S.time += dt;
  const ct = castTime(S), wt = walkTime(S);
  let idle = 0;
  for (let k = 0; k < S.birds.length; k++) {
    const b = S.birds[k];
    let left = dt, guard = 0;
    while (left > 0 && guard++ < 8) {
      if (b.act === 'idle') {
        const l = nextLine(S, b, k);
        b.line = l; b.to = l >= 0 ? S.rota[l] : forage(S, b);
        if (b.to < 0) { idle++; break; }
        const d = dist(b.p, b.to);
        if (d > 0) { b.act = 'walk'; b.t = d * wt; b.from = b.p; b.T = b.t; } else { b.act = 'cast'; b.t = ct; }
      }
      const use = Math.min(left, b.t);
      b.t -= use; left -= use;
      if (b.t > 1e-9) break;
      if (b.act === 'walk') { b.p = b.to; b.act = 'cast'; b.t = ct; }
      else if (b.act === 'cast') {
        const i = b.p;
        if (i === b.to && lineOpen(S, i) && (S.rev[i] || b.line >= 0)) {
          const r = castAt(S, i, pull(S), false);
          if (ev) ev.push({ type: 'cast', bird: k, ...r });
        }
        b.act = 'idle';
      }
    }
  }
  S.idle = idle;
  S.tide += dt;
  while (S.tide >= TIDE) { S.tide -= TIDE; turn(S, ev); }
}
function turn(S, ev) {
  S.tides++;
  const owed = tideTake(S), take = Math.min(S.peb, owed);
  S.peb -= take; S.lost += take;
  for (let i = 0; i < N; i++) if (S.rev[i]) S.stock[i] = cap(S, i);
  // Portia scoops her share out of the shallows (kept as a fraction so small tides still add up).
  S.portia += take * PORTIA_SHARE * (1 - S.portia / MAXPEB);   // the fuller the pouch, the less fits
  if (ev) ev.push({ type: 'tide', take, owed });
}

// Offline: the turnstones kept the Rota at a reduced pace (capped). Returns what happened.
export function offline(S, seconds) {
  const away = Math.min(Math.max(0, seconds), offlineCap(S));
  const t = away * offlineRate(S);
  const before = { peb: S.peb, lost: S.lost, n: revealed(S), portia: S.portia, fetched: S.fetched };
  const ev = [];
  for (let x = 0; x < t; x += 0.5) step(S, 0.5, ev);
  S.time -= t;                                    // time away is not time played
  return { away, t, fetched: S.fetched - before.fetched, lost: S.lost - before.lost, net: S.peb - before.peb,
    panes: ev.filter(e => e.revealed).map(e => e.i), portia: S.portia - before.portia };
}

// The last act: Beryl hands everything over to Pip. Tally Day finds her with nothing to count.
export function handOver(S) {
  if (!S.tally || S.handing || S.ended) return false;
  S.handing = true; S.given = S.peb; S.peb = 0;
  return true;
}

export const fmt = n => String(Math.floor(Math.max(0, n)));
export const phaseOf = S => {
  if (S.ended || S.handing) return 'handover';
  const n = revealed(S);
  return n >= 24 ? 'far' : n >= 14 ? 'skerries' : n >= 6 ? 'steps' : 'strand';
};
