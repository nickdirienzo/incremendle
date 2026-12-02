// Pacing sim: node public/buttoned-down/sim.mjs [seed] [-v]
// A reasonable player: draws a greedy route through the nearest buttons about every 1.6s (routes queue behind
// the stamp), buys the cheapest affordable form, and once the Lobby is open visits it when most of its buttons
// are full size (scorching new ground first), leaving the Hall to the right skate.
import * as E from './economy.mjs';

let seed = Number(process.argv[2]) || 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
E.setRng(rnd);
const verbose = process.argv.includes('-v');
const S = E.load(null);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function hallRoute() {
  const live = S.btn.filter(b => b.w <= 0);
  if (!live.length) return null;
  let best = null;
  for (let k = 0; k < 5; k++) {
    let cur = live[Math.floor(rnd() * live.length)], left = E.reach(S), val = 0;
    const pts = [[cur.x, cur.y]], used = new Set([cur]); val += E.GRADE_VAL[cur.g];
    for (;;) {
      let nx = null, nd = 1e9;
      for (const b of live) { if (used.has(b)) continue; const d = dist([cur.x, cur.y], [b.x, b.y]) / Math.sqrt(E.GRADE_VAL[b.g]); if (d < nd) { nd = d; nx = b; } }
      if (!nx) break;
      const d = dist([cur.x, cur.y], [nx.x, nx.y]);
      if (d > left) break;
      left -= d; used.add(nx); pts.push([nx.x, nx.y]); val += E.GRADE_VAL[nx.g]; cur = nx;
    }
    if (pts.length < 2) pts.push([pts[0][0] + 20, pts[0][1]]);
    if (!best || val > best.val) best = { pts, val };
  }
  return best.pts;
}
let row = 0;
function lobbyRoute() {
  const want = S.sites.filter(s => E.stageOf(S, s) >= E.maxStage(S));
  if (want.length >= 3) {
    let cur = want[0]; const pts = [[cur.x, cur.y]], used = new Set([cur]); let left = E.reach(S);
    for (;;) {
      let nx = null, nd = 1e9;
      for (const b of want) { if (used.has(b)) continue; const d = dist([cur.x, cur.y], [b.x, b.y]); if (d < nd) { nd = d; nx = b; } }
      if (!nx || nd > left) break;
      left -= nd; used.add(nx); pts.push([nx.x, nx.y]); cur = nx;
    }
    if (pts.length < 2) pts.push([pts[0][0] + 20, pts[0][1]]);
    return pts;
  }
  if (S.sites.length < E.SITE_MAX - 4 && row < 5) { // scorch a new row
    const y = E.FLOOR.y0 + 40 + (row % 5) * 76; row++;
    return row % 2 ? [[E.FLOOR.x0 + 30, y], [E.FLOOR.x1 - 30, y]] : [[E.FLOOR.x1 - 30, y], [E.FLOOR.x0 + 30, y]];
  }
  return null;
}

const log = []; let busy = 0, lastBuy = 0, gaps = [], t = 0, lobbyAt = null, visits = 0, inLobby = false, lastVisit = 0;
const DT = 0.1;
while (!S.ended && t < 3 * 3600) {
  t += DT; busy -= DT;
  const ev = E.tick(S, DT);
  for (const e of ev) {
    if (e.t === 'lobby') { lobbyAt = t; log.push(`${mm(t)}  ---- the Lobby opens ----`); }
    if (e.t === 'win') { S.ended = true; }
  }
  for (const id of E.reveal(S)) if (verbose) log.push(`${mm(t)}    (shows: ${E.BY_ID[id].name})`);
  // attention
  if (S.lobbyOpen && !inLobby) {
    const r = E.ripe(S);
    if ((S.sites.length < 20 && t - lastVisit > 20) || (S.sites.length && r >= S.sites.length * 0.6)) { inLobby = true; visits++; busy = 1.5; }
  }
  if (busy <= 0) {
    const room = inLobby ? 'lobby' : 'hall';
    if (!S.queue[room]) {
      const pts = inLobby ? lobbyRoute() : hallRoute();
      if (pts) { E.submit(S, room, pts); busy = 1.6; }
      else if (inLobby && !S.run.lobby) { inLobby = false; lastVisit = t; busy = 1.5; }
    }
  }
  // shopping: cheapest affordable, one decision a second
  if (Math.round(t * 10) % 10 === 0) {
    const can = E.visible(S).filter(u => E.canBuy(S, u.id)).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id))[0];
    if (can) {
      const c = E.cost(S, can.id); E.buy(S, can.id);
      gaps.push(t - lastBuy);
      log.push(`${mm(t)}  ${can.name}${can.max > 1 ? ' ' + E.lvl(S, can.id) : ''} (${c})  gloss ${Math.floor(S.gloss)}  gap ${Math.round(t - lastBuy)}s`);
      lastBuy = t;
    }
  }
}
function mm(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
console.log(log.join('\n'));
const left = E.UPS.filter(u => !E.maxed(S, u.id)).map(u => `${u.name} ${E.lvl(S, u.id)}/${u.max}`);
console.log(`\nFinished at ${mm(t)} · Lobby opened at ${lobbyAt ? mm(lobbyAt) : 'never'} · ${visits} Lobby visits · ${S.passes} routes drawn · ${S.melted} buttons melted`);
console.log(`Purchases ${gaps.length} · median gap ${gaps.slice().sort((a, b) => a - b)[gaps.length >> 1] | 0}s · longest ${Math.max(...gaps) | 0}s · last purchase at ${mm(lastBuy)} · dribble left ${Math.floor(S.drib)}`);
console.log(`Not maxed: ${left.join(', ') || 'nothing'}`);
