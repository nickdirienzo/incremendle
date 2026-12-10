// Just for Show: the rules, with no drawing or sound, so the pacing sim plays the real game.
//
// A small grid in Dilly's tent. Barrels tap out pickles, belts carry them to the show plate, and a station
// decorates every pickle that enters a belt square next to it. Stations work in order (mayo, eyes, hat, brolly):
// each needs the one before it already on the pickle. A dressed pickle is +1 pickle and pulls flair/20 fans.
// Fans standing at the tent talk villagers round into votes. 301 of Kettleby's 600 votes is a majority.
// Weather: showers wash pickles on squares Dilly isn't hovering over; a sunbeam is worth floating into.

export const COLS = 7, ROWS = 5, GOAL = 301, VOTERS = 600, CAP = 999;
export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const MILES = [30, 90, 160, 230, GOAL];
export const STORM_LEN = 50;
export const OFFLINE_CAP = 3600, OFFLINE_RATE = 0.08;
export const BELT_SPEED = 4;           // squares a second
export const FAN_PER_FLAIR = 0.022;
// Fan-seconds it takes to win one vote, by how many milestones are behind you: the easy voters go first.
export const VOTE_D = (globalThis.process?.env?.VD || '95,280,1550,8200,10000').split(',').map(Number);
export const WHO = ['the undecided', 'Kenneth\'s regulars', 'Kenneth\'s neighbours', 'Kenneth\'s cousins', 'Kenneth\'s own mother'];
export const stage = v => MILES.filter(m => v >= m).length;
export const WARN = 7;                   // seconds of forecast before weather lands

export const STN = {
  mayo: { tier: 1, val: 1, name: 'Mayo Piper', wears: 'a mayonnaise ruff' },
  eyes: { tier: 2, val: 2, name: 'Eye Gluer', wears: 'googly eyes' },
  hat: { tier: 3, val: 3, name: 'Hatter', wears: 'a tiny hat' },
  brolly: { tier: 4, val: 4, name: 'Brolly Poker', wears: 'a cocktail umbrella' },
};
export const STN_IDS = ['mayo', 'eyes', 'hat', 'brolly'];
export const PARTS = ['belt', 'mayo', 'eyes', 'hat', 'brolly', 'barrel', 'plate'];

// cur: 'pk' (pickles) or 'fans'. req: votes needed before it can turn up. max 1 = one-off.
export const UPS = [
  { id: 'mayo', cur: 'pk', name: 'Mayo Piper', base: 3, costs: [3, 30, 90, 200], max: 4, part: true,
    does: 'A station. Pipes a mayonnaise ruff on every pickle that enters a belt square next to it: +1 flair per square. Place it from the parts tray.' },
  { id: 'belt', cur: 'pk', name: 'Belt', base: 2, max: 24, part: true,
    does: 'One square of conveyor belt. Run belts from a barrel to the show plate, past as many station sides as you can.' },
  { id: 'tap', cur: 'pk', name: 'Bigger Tap', base: 6, grow: 1.19, max: 24,
    does: 'The barrel taps out pickles faster.' },
  { id: 'earlier', cur: 'pk', name: 'One I Haunted Earlier', base: 14, max: 1, silly: true,
    does: 'A finished pickle under a glass dome, for holding up at the end of the segment.',
    joke: '"And here\'s one I haunted earlier." It\'s the same one every time. It has been under that dome since 1988.' },
  { id: 'sheet', cur: 'pk', name: 'King-Size Sheet', base: 70, max: 1, req: 30,
    does: 'Dilly lets her hem down. She covers, and possesses, the eight squares around her as well as her own.' },
  { id: 'eyes', cur: 'pk', name: 'Eye Gluer', base: 40, costs: [40, 100, 200, 340], max: 4, part: true, req: 30,
    does: 'A station. Sticks googly eyes on every passing pickle that already has mayonnaise (eyes need something to stick to): +2 flair per belt square next to it.' },
  { id: 'spoon', cur: 'pk', name: 'Tasting Spoon', base: 48, max: 1, silly: true, req: 30,
    does: 'A tasting spoon on the counter, for the look of the thing.',
    joke: '"And we taste as we go!" Dilly passes the spoon through her face. "Mmm. Nothing! Lovely."' },
  { id: 'barrel2', cur: 'pk', name: 'Second Barrel', base: 90, max: 1, req: 30, part: true,
    does: 'A second barrel of pickles for the parts tray. It needs its own belt to the plate (or a belt that joins the first).' },
  { id: 'hat', cur: 'pk', name: 'Hatter', base: 110, costs: [110, 240, 420], max: 3, part: true, req: 90,
    does: 'A station. Puts a tiny hat on every passing pickle that already has eyes (a hat on a pickle with no face is a lid): +3 flair per belt square next to it.' },
  { id: 'sparehat', cur: 'pk', name: 'A Hat for Kenneth', base: 240, max: 1, silly: true, req: 230,
    does: 'One tiny hat, set aside on Kenneth\'s counter in case he changes his mind.',
    joke: '"We\'ve popped one aside for Kenneth!" Kenneth has moved it to the far end of his counter with a pencil.' },
  { id: 'brolly', cur: 'pk', name: 'Brolly Poker', base: 280, costs: [240, 420, 700], max: 3, part: true, req: 160,
    does: 'A station. Pokes a cocktail umbrella into every passing pickle that already has a hat: +4 flair per belt square next to it. A pickle with an umbrella can\'t be rained on.' },

  { id: 'bunting', cur: 'fans', name: 'Bunting', base: 8, max: 1, silly: true,
    does: 'Your first fans string bunting along the front of the tent.',
    joke: '"Now, you can make your own bunting at home, but I find it\'s nicer if somebody else does it."' },
  { id: 'hands', cur: 'fans', name: 'Station Hand', base: 10, grow: 1.19, max: 25,
    does: 'A fan joins in: they stand at the stations and straighten every decoration as it goes on. All station flair +4%.' },
  { id: 'stand', cur: 'fans', name: 'Cake Stand', base: 13, grow: 1.19, max: 25,
    does: 'Another tier on the cake stand by the show plate, so more of the showground can see the pickles. Each pickle pulls 4% more fans.' },
  { id: 'crier', cur: 'fans', name: 'Town Crier', base: 15, grow: 1.19, max: 25,
    does: 'A fan with a loud voice takes the news round the showground. Fans win votes 8% faster.' },
  { id: 'awning', cur: 'fans', name: 'Awning Crew', base: 36, grow: 2.1, max: 4,
    does: 'Fans with poles hold a tarpaulin up where the rain comes in. Showers end sooner.' },
  { id: 'sign', cur: 'fans', name: 'Sign Painter', base: 60, max: 1, silly: true, req: 30,
    does: 'A fan paints a sign for the front of the tent.',
    joke: 'It says JUST FOR SHOW. Kenneth has read it out loud twice, slowly, as if it were a confession.' },
  { id: 'band', cur: 'fans', name: 'Brass Band', base: 130, max: 1, silly: true, req: 90,
    does: 'Three fans fetch their instruments from the car and play along with the music from now on.',
    joke: '"If you don\'t have a brass band, a radio is fine." The tuba player is eleven and extremely serious.' },
];
export const UBYID = Object.fromEntries(UPS.map(u => [u.id, u]));

export const fmt = n => String(Math.floor(n + 1e-9));
export const cell = (c, r) => c + ',' + r;
export const lv = (S, id) => S.lv[id] || 0;
export const plotOf = v => v >= 160 ? { w: 7, h: 5, i: 2 } : v >= 30 ? { w: 6, h: 4, i: 1 } : { w: 5, h: 3, i: 0 };
export const plot = S => plotOf(S.storm != null || S.ended ? GOAL : S.votes);
export const inPlot = (S, c, r) => { const p = plot(S); return c >= 0 && r >= 0 && c < p.w && r < p.h; };

export function fresh() {
  return {
    started: false, time: 0, pk: 0, fans: 0, votes: 0, tot: { pk: 0, fans: 0 }, delivered: 0, washed: 0, suns: 0, best: 0,
    lv: {}, seen: [], grid: { '0,1': { t: 'barrel', d: 0 }, '4,1': { t: 'plate' } }, items: [],
    taps: { '0,1': 99 }, rr: {}, g: { c: 2, r: 1 }, carry: null,
    wx: { t: 40, ev: null, n: 0 }, storm: null, ended: false, tab: 'pk', boughtOpen: false, last: 0,
    fr: 0, pr: 0,
  };
}
export function load(raw) {
  const S = fresh();
  if (raw && typeof raw === 'object') {
    for (const k of Object.keys(raw)) if (raw[k] != null || k === 'storm' || k === 'carry') S[k] = raw[k];
    S.tot = Object.assign({ pk: 0, fans: 0 }, raw.tot); S.wx = Object.assign({ t: 40, ev: null, n: 0 }, raw.wx);
    S.g = Object.assign({ c: 2, r: 1 }, raw.g);
    if (!S.grid || typeof S.grid !== 'object') S.grid = fresh().grid;
    if (!Array.isArray(S.items)) S.items = []; if (!Array.isArray(S.seen)) S.seen = [];
  }
  if (S.ended) finishedWorld(S);
  return S;
}

// ---------- shop ----------
export function cost(S, id) {
  const u = UBYID[id], n = lv(S, id);
  if (u.costs) return u.costs[Math.min(n, u.costs.length - 1)];
  if (id === 'belt') return 2 + Math.floor(n * 0.8);
  return Math.round(u.base * Math.pow(u.grow || 1, n));
}
export const maxed = (S, id) => lv(S, id) >= UBYID[id].max;
export const canBuy = (S, id) => !maxed(S, id) && S[UBYID[id].cur] >= cost(S, id);
export function buy(S, id) {
  if (!canBuy(S, id)) return false;
  S[UBYID[id].cur] -= cost(S, id); S.lv[id] = lv(S, id) + 1;
  return true;
}
// Things turn up when their milestone is passed and you've earned half the first price; then they stay.
export function reveal(S) {
  const out = [];
  if (S.storm != null || S.ended) return out;
  for (const u of UPS) {
    if (S.seen.includes(u.id)) continue;
    if (S.votes < (u.req || 0)) continue;
    if (u.id === 'belt' && !lv(S, 'mayo')) continue;
    if (S.tot[u.cur] >= u.base * 0.5 || (u.id === 'mayo' && S.tot.pk >= 1)) { S.seen.push(u.id); out.push(u.id); }
  }
  return out;
}
export const visible = S => S.storm != null || S.ended ? [] : UPS.filter(u => S.seen.includes(u.id) && !maxed(S, u.id));
export const boughtList = S => UPS.filter(u => maxed(S, u.id));

// ---------- numbers the upgrades move ----------
export const tapGap = S => 3 * Math.pow(0.94, lv(S, 'tap'));
export const handMul = S => 1 + 0.04 * lv(S, 'hands');
export const crierMul = S => 1 + 0.08 * lv(S, 'crier');
export const standMul = S => 1 + 0.04 * lv(S, 'stand');
export const fanPer = S => FAN_PER_FLAIR * standMul(S);
export const rainLen = S => [14, 12, 10, 8, 6][lv(S, 'awning')];
export const reach = S => lv(S, 'sheet') ? 1 : 0;
// The easy votes go first; Kenneth's cousins go last.
export const votesPerSec = (S, fans = S.fans) => fans * crierMul(S) / VOTE_D[Math.min(4, stage(S.votes))];

// ---------- parts ----------
export function owned(S, t) {
  if (t === 'barrel') return 1 + lv(S, 'barrel2');
  if (t === 'plate') return 1;
  return lv(S, t);
}
export const placed = (S, t) => Object.values(S.grid).filter(x => x.t === t).length;
export const spare = (S, t) => owned(S, t) - placed(S, t);
export function place(S, t, c, r, d = 0) {
  if (!inPlot(S, c, r) || S.grid[cell(c, r)] || spare(S, t) <= 0) return false;
  S.grid[cell(c, r)] = t === 'belt' || t === 'barrel' ? { t, d } : { t };
  // a barrel whose spout faces nothing turns to a new belt beside it
  if (t === 'belt') DIRS.forEach(([dx, dy], k) => { const b = S.grid[cell(c - dx, r - dy)]; if (b && b.t === 'barrel' && !outlets(S, c - dx, r - dy).length && d !== (k + 2) % 4) b.d = k; });
  return true;
}
export function pickUp(S, c, r) {
  const k = cell(c, r);
  if (!S.grid[k]) return null;
  const t = S.grid[k].t; delete S.grid[k];
  S.items = S.items.filter(i => !(i.c === c && i.r === r));
  delete S.taps[k]; delete S.rr[k];
  return t;
}
export function aim(S, c, r, d) { const x = S.grid[cell(c, r)]; if (x && (x.t === 'belt' || x.t === 'barrel')) { x.d = ((d % 4) + 4) % 4; return true; } return false; }

const near = (S, c, r) => Math.max(Math.abs(S.g.c - c), Math.abs(S.g.r - r)) <= reach(S);
export const covered = (S, c, r) => S.storm != null || near(S, c, r);
export const possessed = (S, c, r) => near(S, c, r);
export function wet(S, c, r) {
  const e = S.wx.ev;
  return !!e && e.k === 'rain' && e.warn <= 0 && c >= e.c && c < e.c + e.w && r >= e.r && r < e.r + e.h;
}
// The stations beside a square, lowest tier first, so mayo and eyes on the same square work in order.
export function stationsBy(S, c, r) {
  const out = [];
  for (const [dx, dy] of DIRS) { const x = S.grid[cell(c + dx, r + dy)]; if (x && STN[x.t]) out.push({ t: x.t, c: c + dx, r: r + dy }); }
  return out.sort((a, b) => STN[a.t].tier - STN[b.t].tier);
}
// A pickle arrives on a square: every station beside it has a go. ghost: count possession (double).
export function touch(S, it, c, r, ghost = true, once = null) {
  const hits = [];
  for (const s of stationsBy(S, c, r)) {
    const st = STN[s.t];
    if (st.tier > it.has + 1) continue;
    const k = cell(s.c, s.r);
    if (once) { if (once[k]) continue; once[k] = 1; }
    const dbl = ghost && possessed(S, s.c, s.r) && S.storm == null;
    it.fl += st.val * handMul(S) * (dbl ? 2 : 1);
    it.has = Math.max(it.has, st.tier);
    hits.push({ t: s.t, c: s.c, r: s.r, dbl });
  }
  return hits;
}

// Where a barrel puts its pickles: the belt its spout faces (unless that belt points back at it).
export function outlets(S, c, r) {
  const b = S.grid[cell(c, r)], d = (b && b.d) || 0, [dx, dy] = DIRS[d];
  const x = S.grid[cell(c + dx, r + dy)];
  return x && x.t === 'belt' && x.d !== (d + 2) % 4 ? [[c + dx, r + dy]] : [];
}
// Follow the belts from a barrel without weather or ghost: does it reach the plate, and with how much flair?
export function trace(S, c, r) {
  const outs = outlets(S, c, r);
  let flair = 0, ok = 0, len = 0;
  for (const [oc, or] of outs) {
    const it = { fl: 0, has: 0 }; let x = oc, y = or, n = 0;
    for (; n < 60; n++) {
      touch(S, it, x, y, false);
      const b = S.grid[cell(x, y)], [dx, dy] = DIRS[b.d], nx = S.grid[cell(x + dx, y + dy)];
      if (nx && nx.t === 'plate') { ok++; flair += it.fl; len += n + 1; break; }
      if (!nx || nx.t !== 'belt') break;
      x += dx; y += dy;
    }
  }
  return { belted: outs.length > 0, ok: ok > 0 && ok === outs.length, flair: ok ? flair / ok : 0, len: ok ? len / ok : 0 };
}
// Steady rates with nobody steering and no weather (tooltips, offline progress).
export function rates(S) {
  let pps = 0, fps = 0, flair = 0, lines = 0;
  for (const k of Object.keys(S.grid)) {
    if (S.grid[k].t !== 'barrel') continue;
    const [c, r] = k.split(',').map(Number), t = trace(S, c, r);
    if (!t.ok) continue;
    const p = Math.min(1 / tapGap(S), BELT_SPEED * 0.8);
    pps += p; fps += p * t.flair * fanPer(S); flair += t.flair; lines++;
  }
  return { pps, fps, flair: lines ? flair / lines : 0, lines, vps: votesPerSec(S) };
}

function deliver(S, it, evs) {
  if (S.ended) { evs.push({ type: 'deliver', fl: it.fl, has: it.has, fans: 0, show: true }); return; }
  S.pk = Math.min(CAP, S.pk + 1); S.tot.pk++; S.delivered++;
  const f = it.fl * fanPer(S);
  S.fans = Math.min(CAP, S.fans + f); S.tot.fans += f;
  S.best = Math.max(S.best, it.fl);
  S._f = (S._f || 0) + f; S._p = (S._p || 0) + 1;
  evs.push({ type: 'deliver', fl: it.fl, has: it.has, fans: f });
}

// The ghost moves to a square (the page steers her; the sim teleports her with a delay of its own).
export function ghostTo(S, c, r, evs = []) {
  S.g.c = c; S.g.r = r;
  const x = S.grid[cell(c, r)];
  if (S.carry) {
    for (const h of touch(S, S.carry, c, r, false, S.carry.once)) evs.push({ type: 'touch', ...h, carried: true });
    // floating through a station counts as passing it
    if (x && STN[x.t] && STN[x.t].tier <= S.carry.has + 1 && !S.carry.once[cell(c, r)]) {
      S.carry.once[cell(c, r)] = 1; S.carry.fl += STN[x.t].val * handMul(S); S.carry.has = Math.max(S.carry.has, STN[x.t].tier);
      evs.push({ type: 'touch', t: x.t, c, r, carried: true });
    }
    if (x && x.t === 'plate') { deliver(S, S.carry, evs); S.carry = null; }
  } else if (x && x.t === 'barrel' && (S.taps[cell(c, r)] || 0) >= tapGap(S)) {   // also with a belt, if the belt is backed up
    S.taps[cell(c, r)] = 0; S.carry = { fl: 0, has: 0, once: {} }; evs.push({ type: 'grab' });
  }
  const e = S.wx.ev;
  if (e && e.k === 'sun' && e.warn <= 0 && e.c === c && e.r === r) {
    const n = Math.max(4, Math.min(150, Math.round(25 * S.fr)));
    S.fans = Math.min(CAP, S.fans + n); S.tot.fans += n; S.suns++;
    S.wx.ev = null; evs.push({ type: 'sun', n });
  }
  return evs;
}

function weather(S, dt, rng, evs) {
  const w = S.wx, p = plot(S);
  if (w.ev) {
    const e = w.ev;
    if (e.warn > 0) { e.warn -= dt; if (e.warn <= 0) evs.push({ type: e.k === 'rain' ? 'rain' : 'beam', ev: e }); }
    else { e.left -= dt; if (e.left <= 0) { evs.push({ type: e.k === 'rain' ? 'dry' : 'gone' }); w.ev = null; } }
    return;
  }
  if (S.delivered < 6) return;
  w.t -= dt;
  if (w.t > 0) return;
  w.t = 34 + rng() * 30; w.n++;
  const rain = w.n === 1 ? false : rng() < 0.62;
  if (rain) {
    const [rw, rh] = [[1, 1], [2, 2], [3, 3]][p.i];
    const belts = Object.keys(S.grid).filter(k => S.grid[k].t === 'belt').map(k => k.split(',').map(Number));
    const [bc, br] = belts.length ? belts[Math.floor(rng() * belts.length)] : [Math.floor(rng() * p.w), Math.floor(rng() * p.h)];
    const c = Math.max(0, Math.min(p.w - rw, bc - Math.floor(rng() * rw))), r = Math.max(0, Math.min(p.h - rh, br - Math.floor(rng() * rh)));
    w.ev = { k: 'rain', c, r, w: rw, h: rh, warn: WARN, left: rainLen(S) };
  } else {
    let c, r, n = 0;
    do { c = Math.floor(rng() * p.w); r = Math.floor(rng() * p.h); } while (n++ < 20 && (Math.abs(c - S.g.c) + Math.abs(r - S.g.r) < 2));
    w.ev = { k: 'sun', c, r, w: 1, h: 1, warn: 3, left: 14 };
  }
  evs.push({ type: 'forecast', ev: w.ev });
}

export function step(S, dt, rng = Math.random) {
  const evs = [];
  const storm = S.storm != null || S.ended;   // after the ending the belts keep running, for show
  // barrels
  for (const k of Object.keys(S.grid)) {
    if (S.grid[k].t !== 'barrel') continue;
    const gap = storm ? 0.5 : tapGap(S);
    S.taps[k] = Math.min(gap, (S.taps[k] || 0) + dt);
    if (S.taps[k] < gap) continue;
    const [c, r] = k.split(',').map(Number), outs = outlets(S, c, r);
    if (!outs.length) continue;
    for (let i = 0; i < outs.length; i++) {
      const j = ((S.rr[k] || 0) + i) % outs.length, [oc, or] = outs[j];
      if (S.items.some(it => it.c === oc && it.r === or)) continue;
      const it = { c: oc, r: or, p: 0, fl: 0, has: 0 };
      for (const h of touch(S, it, oc, or)) evs.push({ type: 'touch', ...h });
      S.items.push(it); S.taps[k] = 0; S.rr[k] = j + 1;
      break;
    }
  }
  // belts
  const occ = new Set(S.items.map(it => cell(it.c, it.r)));
  for (let i = 0; i < S.items.length; i++) {
    const it = S.items[i], b = S.grid[cell(it.c, it.r)];
    if (!b || b.t !== 'belt') { S.items.splice(i--, 1); continue; }
    if (!storm && it.has < 4 && it.fl > 0 && wet(S, it.c, it.r) && !covered(S, it.c, it.r)) {
      it.fl = 0; it.has = 0; it.wet = 1; S.washed++; evs.push({ type: 'wash', c: it.c, r: it.r });
    }
    it.p = Math.min(1, it.p + dt * BELT_SPEED * (storm ? 1.5 : 1));
    if (it.p < 1) continue;
    const [dx, dy] = DIRS[b.d], nc = it.c + dx, nr = it.r + dy, nx = S.grid[cell(nc, nr)];
    if (nx && nx.t === 'plate') { deliver(S, it, evs); occ.delete(cell(it.c, it.r)); S.items.splice(i--, 1); continue; }
    if (!nx || nx.t !== 'belt' || occ.has(cell(nc, nr))) continue;
    occ.delete(cell(it.c, it.r)); it.c = nc; it.r = nr; it.p = 0; occ.add(cell(nc, nr));
    for (const h of touch(S, it, nc, nr)) evs.push({ type: 'touch', ...h });
  }
  // smoothed rates for the readouts
  S._t = (S._t || 0) + dt;
  if (S._t >= 1) {
    const a = 0.12;
    S.fr += ((S._f || 0) / S._t - S.fr) * a; S.pr += ((S._p || 0) / S._t - S.pr) * a;
    S._t = 0; S._f = 0; S._p = 0;
  }
  if (S.ended) return evs;
  if (storm) {
    S.storm += dt;
    const u = Math.min(1, S.storm / (STORM_LEN - 6));
    S.votes = Math.max(S.votes, Math.min(VOTERS, GOAL + (VOTERS - GOAL) * u * u * (3 - 2 * u)));
    return evs;
  }
  // fans talk villagers round
  const before = S.votes;
  S.votes = Math.min(GOAL, S.votes + votesPerSec(S) * dt);
  if (Math.floor(S.votes) > Math.floor(before)) evs.push({ type: 'vote', n: Math.floor(S.votes) });
  for (let i = 0; i < MILES.length; i++) if (before < MILES[i] && S.votes >= MILES[i]) evs.push({ type: 'mile', i });
  if (S.votes >= GOAL) { S.storm = 0; S.wx.ev = null; evs.push({ type: 'storm' }); return evs; }
  weather(S, dt, rng, evs);
  return evs;
}
export const done = S => S.storm != null && S.storm >= STORM_LEN;
export const phaseKey = S => S.ended ? 'end' : S.storm != null ? 'storm' : S.votes >= 160 ? 'full' : S.votes >= 30 ? 'crowd' : 'solo';

// Away from the tent: the belts tick over (8% pace) for up to an hour, with no weather.
export function offline(S, secs) {
  if (S.storm != null || S.ended) return { pk: 0, fans: 0, votes: 0 };
  const t = Math.min(secs, OFFLINE_CAP) * OFFLINE_RATE, r = rates(S);
  const pk = Math.min(CAP - S.pk, Math.floor(r.pps * t)), fans = Math.min(CAP - S.fans, r.fps * t);
  // votes from the fans who were already there, never past the next milestone (that one you should see)
  const stop = Math.min(GOAL - 1, (MILES.find(m => m > S.votes) || GOAL) - 1), v0 = S.votes;
  S.votes = Math.max(v0, Math.min(stop, S.votes + votesPerSec(S) * t));
  S.pk += pk; S.tot.pk += pk; S.delivered += pk; S.fans += fans; S.tot.fans += fans;
  return { pk, fans, votes: S.votes - v0 };
}

// A full tent for the finished world (a save of just { ended: true }): three belt rows with stations between.
export const FULL = {
  barrel: [[0, 0, 0], [1, 1, 3]], plate: [[6, 4]],
  mayo: [[2, 1], [3, 1]], eyes: [[4, 1], [5, 1], [0, 1]], hat: [[6, 3], [5, 3], [4, 3]], brolly: [[3, 3], [2, 3], [1, 3]],
};
export const FULL_PATH = [[1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [5, 0, 0], [6, 0, 1], [6, 1, 1], [6, 2, 2], [5, 2, 2], [4, 2, 2], [3, 2, 2], [2, 2, 2], [1, 2, 2],
  [0, 2, 1], [0, 3, 1], [0, 4, 0], [1, 4, 0], [2, 4, 0], [3, 4, 0], [4, 4, 0], [5, 4, 0]];
export function finishedWorld(S) {
  const bare = !S.started;
  if (bare) for (const u of UPS) S.lv[u.id] = Math.max(lv(S, u.id), u.max);
  S.votes = VOTERS; S.storm = STORM_LEN; S.ended = true; S.wx.ev = null; S.carry = null; S.items = [];
  if (bare) {
    S.grid = {};
    for (const t of Object.keys(FULL)) for (const [c, r, d] of FULL[t]) S.grid[cell(c, r)] = t === 'barrel' ? { t, d } : { t };
    for (const [c, r, d] of FULL_PATH) S.grid[cell(c, r)] = { t: 'belt', d };
  }
  S.g = { c: 3, r: 2 }; S.started = true;
  return S;
}
