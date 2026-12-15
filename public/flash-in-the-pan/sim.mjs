// Pacing sim: node public/flash-in-the-pan/sim.mjs [-v]
// A reasonable player: one drag every 1.3 s, Cordelia's pick when it is on the board (else the best
// pancake), the cheapest affordable upgrade, spoons split between the griddle and whichever room the
// player is not in, swapping rooms every couple of minutes once the Back Room is open, and the
// Send-off a few seconds after the meter fills. Sittings of SIT minutes with AWAY hours between.
import * as E from './economy.mjs';
const V = process.argv.includes('-v');
const SIT = +(process.env.SIT || 30) * 60, AWAY = +(process.env.AWAY || 3) * 3600;
let seed = +(process.env.SEED || 7);
Math.random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const S = E.fresh();
let played = 0, sitT = 0, sits = 1, lastBuy = 0, handT = 0, inRoom = false, swapT = 0, roomAt = null, firstSpoon = null;
const gaps = [], log = [];
const fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
let runBuys = 0;
const on = (type, d) => {
  if (type === 'clear') {
    log.push(`${fmt(played)}  ===== Clearing ${d.svc}: ${Math.round(d.gasps)} gasps, ${d.stars}★ -> ${d.tales} tales · ${runBuys} buys lv ${d.lv} · legacy ${E.legacy(S)} (tales ${Math.round(S.talesEver)} wishes ${Math.round(S.wishesEver)}) · next ${E.svcLen(S)}s · spoons ${E.spoons(S)}${d.opened ? ' · BACK ROOM OPENS' : ''}`);
    runBuys = 0;
    if (d.opened) roomAt = played;
  }
};
function staff() {
  const n = E.spoons(S); if (!n) return;
  const flip = Math.max(n >= 2 ? 1 : 0, Math.round(n * 0.35)), rest = n - flip;
  let carry = rest, cand = 0;
  if (S.room) { if (inRoom) { cand = Math.floor(rest * 0.3); carry = rest - cand; } else { carry = Math.floor(rest * 0.3); cand = rest - carry; } }
  S.job = { flip, carry, candle: cand };
}
const DT = 0.1;
while (!S.ended && played < 3600 * 40) {
  E.tick(S, DT, on); played += DT; sitT += DT; handT += DT; swapT += DT; S.time = played;
  if (S.room && swapT > 120) { swapT = 0; inRoom = !inRoom; }
  staff();
  if (handT >= 1.3) {
    if (inRoom && S.room) {
      let best = -1, left = 1e9; S.stacks.forEach((s, i) => { if (s.wait <= 0 && s.need > s.lit && s.need - s.lit < left) { left = s.need - s.lit; best = i; } });
      if (best >= 0) { E.candle(S, best, false, on); handT = 0; }
    } else if (S.board.length && S.pause <= 0) {
      let i = S.board.indexOf(S.want);
      if (i < 0) { i = 0; S.board.forEach((k, j) => { if (k > S.board[i]) i = j; }); }
      E.light(S, i, false, on); handT = 0;
    }
  }
  for (let again = true; again;) {
    again = false; const opts = [];
    for (const id of E.UP_IDS) if (E.isOpen(S, id) && S.lv[id] < E.UP[id].max) opts.push([E.cost(S, id) / Math.max(1e-9, S[E.UP[id].cur]), id]);
    opts.sort((a, b) => a[0] - b[0]);
    if (opts.length && opts[0][0] <= 1) {
      const id = opts[0][1], c = E.cost(S, id);
      if (E.buy(S, id)) {
        again = true; gaps.push([played - lastBuy, played]); lastBuy = played;
        if (E.UP[id].cur === 'gasps') runBuys++;
        if (id === 'spoon' && firstSpoon == null) firstSpoon = played;
        if (V) log.push(`${fmt(played)}  ${E.UP[id].name}${E.UP[id].max > 1 ? ' ' + S.lv[id] : ''} (${c} ${E.UP[id].cur})`);
      }
    }
  }
  if (E.canSendOff(S)) { log.push(`${fmt(played)}  ***** THE SEND-OFF · legacy ${E.legacy(S)}`); E.sendOff(S); }
  if (sitT >= SIT && !S.ended) {
    const g = E.offline(S, AWAY);
    log.push(`${fmt(played)}  --- sitting ${sits} ends; away ${AWAY / 3600}h${g ? `: ${g.services} breakfasts, +${g.tales} tales, +${g.wishes} wishes` : ''}`);
    sits++; sitT = 0;
  }
}
console.log(log.join('\n'));
const g = gaps.map(x => x[0]).sort((a, b) => a - b);
const worst = gaps.slice().sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => `${Math.round(x[0])}s@${fmt(x[1])}`);
console.log(`\nplayed ${fmt(played)} over ${sits} sittings · ${S.svc} breakfasts · ${gaps.length} purchases · median gap ${g[g.length >> 1].toFixed(0)}s · p90 ${g[Math.floor(g.length * 0.9)].toFixed(0)}s · worst ${worst.join(', ')}`);
console.log(`first spoon ${firstSpoon == null ? '-' : fmt(firstSpoon)} · back room ${roomAt == null ? '-' : fmt(roomAt)} · tales ${Math.round(S.talesEver)} wishes ${Math.round(S.wishesEver)} · lv ${JSON.stringify(S.lv)}`);
