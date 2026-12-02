// Buttoned Down: every rule of the game, shared by index.html and sim.mjs.
// Two rooms run in parallel. In the Hall, buttons are replaced quickly at random spots. In the Lobby,
// scorched felt gets a heavy button sewn on slowly; it grows a size every sewSecs() until maxStage().

export const W = 760, H = 540;
export const FLOOR = { x0: 30, y0: 128, x1: 730, y1: 512 };
export const TARGET = 9000, LOBBY_AT = 1200;
export const CAP = 24;                        // buttons on the Hall floor
export const GRADE_VAL = [1, 2, 3, 4, 6, 8];  // Hall button sizes
export const LOBBY_VAL = [0, 5, 12, 22, 36, 55]; // Lobby button stages (0 = still being sewn)
export const SITE_GAP = 70, SITE_MAX = 32;
export const IDLE = 4;                        // seconds without a new route before the right skate repeats it

let rnd = Math.random;
export const setRng = f => { rnd = f; };

// kind: up (leveled), one (single real), odd (silly one-off). at: glossy tiles before it shows.
export const UPS = [
  { id: 'permit', kind: 'up', max: 5, base: 8, grow: 1.9, at: 0, form: 'Form T-1', name: 'Extended Permit',
    desc: 'One more second of rolling per permit. A longer route, every time.',
    joke: 'Deputy Dial has approved one (1) additional second. He would like it noted that it came out of his own.' },
  { id: 'complaint', kind: 'up', max: 5, base: 20, grow: 2.5, at: 12, form: 'Form C-4', name: 'Complaint: Floor Loose',
    desc: 'Report the Hall floor as insufficiently fastened. Fastenings responds with heavier replacement buttons, and a heavier button is a bigger pour.',
    joke: 'Fastenings thanks you for your vigilance and has upgraded all replacement buttons, effective immediately.' },
  { id: 'bearings', kind: 'up', max: 5, base: 14, grow: 2, at: 30, form: 'Form B-2', name: 'Bearings, Greased',
    desc: 'Trundle rolls faster, so the same permit covers more floor.',
    joke: 'One (1) sachet of grease issued. Returning the empty sachet is mandatory.' },
  { id: 'brake', kind: 'odd', max: 1, base: 25, grow: 1, at: 60, form: 'Form 9', name: 'Request for a Brake',
    desc: 'Apply for a brake, toe-stop type, on safety grounds.',
    joke: 'DENIED. "The floor is felt. Felt is the brake." The refusal has been pinned up where the applicant can see it.' },
  { id: 'heat', kind: 'up', max: 4, base: 22, grow: 2.2, at: 90, form: 'Form H-7', name: 'Wheel Temperature Variance',
    desc: 'Permission to run the wheels hotter. They melt a wider strip either side of the route.',
    joke: 'Variance granted. The Hall accepts no liability for warm ankles.' },
  { id: 'pair', kind: 'one', max: 1, base: 60, grow: 1, at: 120, form: 'Form P-2', name: 'Pair Reunion',
    desc: 'Skates are issued in pairs. The right skate rolls your last approved Hall route again whenever you haven\'t drawn a new one for a few seconds.',
    joke: 'Your right skate has been located in a drawer. It does not rhyme. Regulations are satisfied.' },
  { id: 'stamp', kind: 'up', max: 3, base: 40, grow: 2.4, at: 220, form: 'Form S-3', name: 'Pre-Inked Stamp',
    desc: 'The Deputy stamps the next permit sooner.',
    joke: 'An ink pad has been placed on the Deputy\'s desk. He has asked who authorised it. You did.' },
  { id: 'cosy', kind: 'odd', max: 1, base: 70, grow: 1, at: 320, form: 'Form K-1', name: 'Tea Cosy for the Deputy',
    desc: 'A knitted cosy, issued to Deputy Dial against draughts. His ticking is muffled from now on.',
    joke: 'The Deputy has put it on and says he cannot hear himself tick. He was not complaining.' },
  { id: 'expedite', kind: 'up', max: 3, base: 60, grow: 2.3, at: 450, form: 'Form X-1', name: 'Expedite Sticker',
    desc: 'Fastenings replaces missing Hall buttons sooner.',
    joke: 'A sticker reading URGENT has been applied to the button requisition. It is working, which is unusual.' },
  { id: 'dict', kind: 'odd', max: 1, base: 120, grow: 1, at: 800, form: 'Form R-0', name: 'Rhyming Dictionary',
    desc: 'Register the skate\'s rhyming dictionary as departmental property.',
    joke: 'Registered, and therefore confiscated: departmental property stays on the shelf. The skate\'s statements are expected to get worse.' },
  { id: 'needle', kind: 'up', max: 3, base: 300, grow: 2, at: LOBBY_AT, lobby: 1, form: 'Form N-2', name: 'Second Needle',
    desc: 'More needles for the Lobby. Each button there grows a size sooner.',
    joke: 'Fastenings has assigned another needle to the Lobby. It is the keen one.' },
  { id: 'polish', kind: 'odd', max: 1, base: 260, grow: 1, at: 4000, form: 'Form G-1', name: 'Tin of Polish',
    desc: 'One tin of floor polish, for use on glossy surfaces only.',
    joke: 'Issued. The Hall has no glossy surfaces on record, so the tin stays on the shelf. Noted: the record may be out of date.' },
  { id: 'ceremonial', kind: 'up', max: 2, base: 500, grow: 2.6, at: 3200, lobby: 1, form: 'Form Z-9', name: 'Ceremonial Grade',
    desc: 'Lobby buttons may grow one size larger before Fastenings considers them finished.',
    joke: 'Approved. The Lobby is now a ceremonial area. No ceremony is planned.' },
];
export const BY_ID = Object.fromEntries(UPS.map(u => [u.id, u]));

export const lvl = (S, id) => S.up[id] || 0;
export const permit = S => 5 + lvl(S, 'permit');
export const speed = S => Math.round(100 * (1 + 0.18 * lvl(S, 'bearings')));
export const reach = S => permit(S) * speed(S);
export const radius = S => 20 + 5 * lvl(S, 'heat');
export const stampSecs = S => [2.5, 1.9, 1.4, 0.9][lvl(S, 'stamp')];
export const respawnSecs = S => [12, 10, 8, 6.5][lvl(S, 'expedite')];
export const sewSecs = S => [45, 37, 30, 24][lvl(S, 'needle')];
export const maxStage = S => 3 + lvl(S, 'ceremonial');
export const hallGrades = S => { const L = lvl(S, 'complaint'); return L ? [L - 1, L] : [0, 0]; };
export const hallAvg = S => { const [a, b] = hallGrades(S); return (GRADE_VAL[a] + GRADE_VAL[b]) / 2; };
export const stageOf = (S, site) => Math.min(maxStage(S), Math.floor(site.age / sewSecs(S)));
export const cost = (S, id) => { const u = BY_ID[id]; return Math.round(u.base * Math.pow(u.grow, lvl(S, id))); };
export const maxed = (S, id) => lvl(S, id) >= BY_ID[id].max;
export const shows = (S, u) => S.gloss >= u.at && (!u.lobby || S.lobbyOpen) && (u.at > 0 || S.gloss >= 5);
export const canBuy = (S, id) => !S.ended && !maxed(S, id) && S.seen[id] && S.drib >= cost(S, id);
export const visible = S => UPS.filter(u => S.seen[u.id] && !maxed(S, u.id));
export const bought = S => UPS.filter(u => u.max === 1 && lvl(S, u.id) >= 1);
export function reveal(S) {
  const fresh = [];
  for (const u of UPS) if (!S.seen[u.id] && shows(S, u)) { S.seen[u.id] = 1; fresh.push(u.id); }
  return fresh;
}
export function buy(S, id) {
  if (!canBuy(S, id)) return false;
  S.drib -= cost(S, id); S.up[id] = lvl(S, id) + 1;
  return true;
}
export const phaseOf = S => S.ended ? 'end' : S.gloss >= TARGET * 0.75 ? 'late' : S.lobbyOpen ? 'lobby' : 'hall';

export function fresh() {
  return { gloss: 0, drib: 0, time: 0, up: {}, seen: {}, btn: [], sites: [], route: null, room: 'hall', lobbyOpen: false,
    melted: 0, passes: 0, ended: false, started: false, boughtOpen: false, last: 0,
    run: { hall: null, lobby: null }, queue: { hall: null, lobby: null }, cool: { hall: 0, lobby: 0 }, idle: 0 };
}
function place(S) {
  for (let k = 0; k < 40; k++) {
    const x = FLOOR.x0 + 14 + rnd() * (FLOOR.x1 - FLOOR.x0 - 28), y = FLOOR.y0 + 14 + rnd() * (FLOOR.y1 - FLOOR.y0 - 28);
    if (k === 39 || S.btn.every(b => b.w > 0 || (b.x - x) ** 2 + (b.y - y) ** 2 > 46 * 46)) return [x, y];
  }
}
function newButton(S, b) {
  const [x, y] = place(S), [lo, hi] = hallGrades(S);
  b.x = Math.round(x); b.y = Math.round(y); b.g = rnd() < 0.5 ? lo : hi; b.w = 0; b.rot = Math.round(rnd() * 6);
  return b;
}
// Merge a save over the defaults and repair what's missing, so { ended: true } alone still loads.
export function load(raw) {
  const S = Object.assign(fresh(), raw || {});
  S.up = S.up || {}; S.seen = S.seen || {};
  S.run = { hall: null, lobby: null }; S.queue = { hall: null, lobby: null }; S.cool = { hall: 0, lobby: 0 };
  if (!Array.isArray(S.btn)) S.btn = [];
  if (!Array.isArray(S.sites)) S.sites = [];
  while (S.btn.length < CAP) { const b = { x: -99, y: -99, g: 0, w: 1 }; S.btn.push(b); newButton(S, b); }
  if (S.gloss >= LOBBY_AT) S.lobbyOpen = true;
  if (!S.lobbyOpen) S.room = 'hall';
  for (const id of Object.keys(S.up)) S.seen[id] = 1;
  return S;
}

// ---------- Routes ----------
export const inFloor = (x, y) => x >= FLOOR.x0 && x <= FLOOR.x1 && y >= FLOOR.y0 && y <= FLOOR.y1;
export const clampFloor = ([x, y]) => [Math.max(FLOOR.x0, Math.min(FLOOR.x1, x)), Math.max(FLOOR.y0, Math.min(FLOOR.y1, y))];
// Trim a polyline to maxLen; returns { pts, len }.
export function clip(pts, maxLen) {
  const out = [pts[0]]; let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = out[out.length - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
    if (d < 0.01) continue;
    if (len + d >= maxLen) { const k = (maxLen - len) / d; out.push([ax + (bx - ax) * k, ay + (by - ay) * k]); len = maxLen; break; }
    out.push([bx, by]); len += d;
  }
  return { pts: out, len };
}
const mkRun = (pts, auto) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1], d: 0, i: 0, auto, combo: 0, x: pts[0][0], y: pts[0][1], a: 0 };
};
export function at(run, d) {
  let i = run.i;
  while (i < run.cum.length - 2 && run.cum[i + 1] < d) i++;
  run.i = i;
  const a = run.pts[i], b = run.pts[i + 1] || a, seg = (run.cum[i + 1] ?? run.cum[i]) - run.cum[i];
  const k = seg > 0 ? Math.min(1, (d - run.cum[i]) / seg) : 0;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
// The player's route for a room. Clipped to the permit; replaces anything queued.
export function submit(S, room, pts) {
  const c = clip(pts.map(clampFloor), reach(S));
  if (c.len < 16) return false;
  S.queue[room] = c.pts.map(p => [Math.round(p[0]), Math.round(p[1])]);
  if (room === 'hall') { S.idle = 0; if (S.run.hall && S.run.hall.auto) { S.run.hall = null; } }
  S.started = true;
  return true;
}

// ---------- One step of the world ----------
// ev collects what happened, for sounds and pictures: melt {room,x,y,v,g,combo,auto}, done {room,auto,got},
// start {room,auto}, sew {x,y}, grow {x,y,stage}, back (a Hall button replaced), lobby, win.
export function tick(S, dt, ev = []) {
  if (S.ended) return ev;
  S.time += dt; S.idle += dt;
  for (const room of ['hall', 'lobby']) {
    if (S.cool[room] > 0) S.cool[room] -= dt;
    let run = S.run[room];
    if (!run && S.cool[room] <= 0) {
      if (S.queue[room]) { run = S.run[room] = mkRun(S.queue[room], false); run.got = 0; S.queue[room] = null; S.passes++; ev.push({ t: 'start', room, auto: false }); }
      else if (room === 'hall' && lvl(S, 'pair') && S.route && S.idle >= IDLE) { run = S.run.hall = mkRun(S.route, true); run.got = 0; ev.push({ t: 'start', room, auto: true }); }
    }
    if (!run) continue;
    const d1 = Math.min(run.len, run.d + speed(S) * dt), R = radius(S);
    for (let d = run.d; d <= d1; d += 5) step(S, room, run, d, R, ev);
    step(S, room, run, d1, R, ev);
    run.d = d1;
    if (d1 >= run.len) {
      if (!run.auto && room === 'hall') S.route = run.pts;
      S.cool[room] = stampSecs(S);
      ev.push({ t: 'done', room, auto: run.auto, got: run.got });
      S.run[room] = null;
    }
  }
  for (const b of S.btn) if (b.w > 0) { b.w -= dt; if (b.w <= 0) { newButton(S, b); ev.push({ t: 'back', x: b.x, y: b.y }); } }
  const T = sewSecs(S), M = maxStage(S);
  for (const s of S.sites) {
    const before = Math.min(M, Math.floor(s.age / T)); s.age += dt;
    const after = Math.min(M, Math.floor(s.age / T));
    if (after > before) ev.push({ t: 'grow', x: s.x, y: s.y, stage: after });
  }
  if (!S.lobbyOpen && S.gloss >= LOBBY_AT) { S.lobbyOpen = true; ev.push({ t: 'lobby' }); }
  if (S.gloss >= TARGET) { S.gloss = TARGET; ev.push({ t: 'win' }); }
  return ev;
}
function gain(S, run, room, x, y, v, g, ev) {
  S.gloss = Math.min(TARGET, S.gloss + v); S.drib += v; S.melted++; run.got += v; run.combo++;
  ev.push({ t: 'melt', room, x, y, v, g, combo: run.combo, auto: run.auto });
}
function step(S, room, run, d, R, ev) {
  const [x, y, a] = at(run, d); run.x = x; run.y = y; run.a = a;
  if (room === 'hall') {
    for (const b of S.btn) {
      if (b.w > 0 || (b.x - x) ** 2 + (b.y - y) ** 2 > (R + 5) ** 2) continue;
      b.w = respawnSecs(S) * (0.6 + rnd() * 0.8);
      gain(S, run, room, b.x, b.y, GRADE_VAL[b.g], b.g, ev);
    }
    return;
  }
  let near = false;
  for (const s of S.sites) {
    const dd = (s.x - x) ** 2 + (s.y - y) ** 2;
    if (dd < SITE_GAP * SITE_GAP) near = true;
    if (dd > (R + 5) ** 2) continue;
    const st = stageOf(S, s);
    if (st < 1) continue;
    s.age = 0;
    gain(S, run, room, s.x, s.y, LOBBY_VAL[st], st, ev);
  }
  if (!near && S.sites.length < SITE_MAX && x > FLOOR.x0 + 24 && x < FLOOR.x1 - 24 && y > FLOOR.y0 + 24 && y < FLOOR.y1 - 24) {
    S.sites.push({ x: Math.round(x), y: Math.round(y), age: 0 }); ev.push({ t: 'sew', x, y });
  }
}
// Time away: Lobby buttons keep being sewn (they stop at their largest size anyway).
export function away(S, secs) { for (const s of S.sites) s.age += Math.max(0, secs); }
export const ripe = S => S.sites.filter(s => stageOf(S, s) >= maxStage(S)).length;
export const fmt = n => Math.floor(n).toLocaleString('en-US');
