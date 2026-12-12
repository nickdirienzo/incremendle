// Pacing sim: node public/partly-famous/sim.mjs [-v]
// A reasonable player: one hand sort every 1.3 s (the best tooth in the tray), buys the cheapest thing on offer,
// keeps Form W in a sensible order, signs the Waiver when it can. Plays in sittings with time away.
// ORDER=default leaves Form W as it comes (new lines at the bottom) to show what programming it is worth.
// HAND=0 plays without hand sorting once there are clerks.
import * as E from './economy.mjs';
const V = process.argv.includes('-v');
const SIT = +(process.env.SIT || 30) * 60, AWAY = +(process.env.AWAY || 3) * 3600;
const S = E.fresh();
let seed = 99; const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
let fill = 0, played = 0, sitT = 0, sits = 1, lastBuy = 0, gaps = [], log = [], handT = 0;
const fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bought = (what, mark = false) => { gaps.push([played - lastBuy, played]); lastBuy = played; if (V || mark) log.push(`${fmt(played)}  ${what}   [$${Math.round(S.cash)}, ${Math.round(S.viewers)} viewers]`); };
const FORMPOS = +(process.env.FORMPOS ?? 1);
const sensible = () => {
  if (process.env.ORDER === 'default') return;
  const kinds = E.lineIds(S).sort((a, b) => E.KINDS[b].pay - E.KINDS[a].pay);
  S.order = [...kinds.slice(0, FORMPOS), 'form', ...kinds.slice(FORMPOS)];
};
const DT = 0.1;
while (!S.ended && played < 3600 * 20) {
  E.tick(S, DT, rand); fill += (S.items.length / E.cap(S) - fill) * DT / 60; played += DT; sitT += DT; handT += DT; S.time = played;
  if (handT >= 1.3 && !(process.env.HAND === '0' && S.lv.clerk > 0)) {
    let best = null;
    for (const it of S.items) { const v = it.k === 'form' ? (S.items.filter(x => x.k === 'form').length > E.cap(S) / 3 ? 99 : 0.5) : E.KINDS[it.k].pay; if (!best || v > best.v) best = { it, v }; }
    if (best) { E.sortItem(S, best.it.id, best.it.k, true); handT = 0; }
  }
  // shop: cheapest thing on offer
  for (let again = true; again;) {
    again = false;
    const opts = [];
    for (const id of E.UP_IDS) if (E.upOpen(S, id) && S.lv[id] < E.UP[id].max && !(id === 'ops' && fill > 0.6) && !((id === 'clerk' || id === 'speed') && fill < 0.08 && S.lv.clerk > 0)) opts.push([E.upCost(S, id), () => E.buyUp(S, id), `${E.UP[id].name} ${S.lv[id] + 1}`]);
    for (const k of E.KIND_IDS) if (E.lineOpen(S, k)) opts.push([E.KINDS[k].cost, () => E.buyLine(S, k), `>>> LINE: ${E.KINDS[k].name}`, true]);
    for (const id of E.ONE_IDS) if (E.oneOpen(S, id)) opts.push([E.ONE[id].cost, () => E.buyOne(S, id), `one-off: ${E.ONE[id].name}`]);
    opts.sort((a, b) => a[0] - b[0]);
    if (opts.length && opts[0][0] <= S.cash && opts[0][1]()) { bought(`${opts[0][2]} ($${opts[0][0]})`, opts[0][3]); sensible(); again = true; }
  }
  if (E.canSign(S)) { const g = E.waiverGives(S); E.sign(S); bought(`=== WAIVER: gave up ${g} levels -> channel ${S.channels}, viewers x${E.chanMult(S)}`, true); }
  if (E.canReveal(S)) { S.ended = true; bought('*** THE BIG REVEAL. THE END', true); break; }
  if (Math.floor(played / 900) > Math.floor((played - DT) / 900)) log.push(`${fmt(played)}  . $${Math.round(S.cash)} · ${Math.round(S.viewers)} viewers · mail ${E.mailRate(S).toFixed(2)}/s · clerks ${E.clerkRate(S).toFixed(2)}/s · tray ${S.items.length}/${E.cap(S)} · rotted ${S.rotted}`);
  if (sitT >= SIT) {
    const g = E.offlineGain(S, AWAY);
    if (g) E.applyOffline(S, g);
    log.push(`${fmt(played)}  --- sitting ${sits} ends; away ${AWAY / 3600}h${g ? `: +$${Math.round(g.cash)}, +${Math.round(g.viewers)} viewers` : ''}`);
    sits++; sitT = 0;
  }
}
console.log(log.join('\n'));
const g = gaps.map(x => x[0]).sort((a, b) => a - b);
const worst = gaps.slice().sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => `${Math.round(x[0])}s@${fmt(x[1])}`);
console.log(`\nplayed ${fmt(played)} over ${sits} sittings · ${gaps.length} purchases · median gap ${g[g.length >> 1].toFixed(0)}s · p90 ${g[Math.floor(g.length * 0.9)].toFixed(0)}s · worst ${worst.join(', ')}`);
console.log(`teeth ${S.sorted} (hand ${S.hand}) · filed ${S.filed} · rotted ${S.rotted} · earned $${Math.round(S.earned)} · levels ${JSON.stringify(S.lv)} · ended ${S.ended}`);
