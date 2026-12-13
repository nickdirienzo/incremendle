// Pacing sim: node public/please-remain-seated/sim.mjs [-v]
// A reasonable player: one stop every 1.6 s (the moon has to come round), mostly clean, buys the cheapest thing
// on offer, redraws the map a few seconds after a ward clears. Sittings of SIT minutes with AWAY hours between.
import * as E from './economy.mjs';
const V = process.argv.includes('-v');
const SIT = +(process.env.SIT || 30) * 60, AWAY = +(process.env.AWAY || 3) * 3600, ACTIVE = +(process.env.ACTIVE ?? 1);
const S = E.fresh();
let seed = 7; const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
let played = 0, sitT = 0, sits = 1, lastBuy = 0, gaps = [], log = [], handT = 0, readyT = 0, wardStart = 0;
const fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bought = (what, mark) => { gaps.push([played - lastBuy, played]); lastBuy = played; if (V || mark) log.push(`${fmt(played)}  ${what}   [${Math.round(S.hands)} hands, ${S.left} left]`); };
const DT = 0.1;
while (!S.lastMoon && played < 3600 * 30) {
  E.tick(S, DT); played += DT; sitT += DT; handT += DT; S.time = played;
  if (handT >= 1.6 && rand() < ACTIVE) {
    handT = 0;
    const r = rand(), pP = 0.3 + 0.05 * S.lv.window, q = r < pP ? 'perfect' : r < 0.9 ? 'good' : r < 0.97 ? 'graze' : 'miss';
    E.stop(S, q);
  }
  for (let again = true; again;) {
    again = false; const opts = [];
    for (const id of E.BUILD_IDS) if (E.buildOpen(S, id)) opts.push([E.buildCost(S, id), () => E.buyBuild(S, id), `${E.BUILD[id].name} ${S.b[id] + 1}`]);
    for (const id of E.UP_IDS) if (E.upOpen(S, id) && S.lv[id] < E.UP[id].max) opts.push([E.upCost(S, id), () => E.buyUp(S, id), `${E.UP[id].name} ${S.lv[id] + 1}`]);
    for (const id of E.ONE_IDS) if (E.oneOpen(S, id)) opts.push([E.ONE[id].cost, () => E.buyOne(S, id), `one-off: ${E.ONE[id].name}`, true]);
    opts.sort((a, b) => a[0] - b[0]);
    if (opts.length && opts[0][0] <= S.hands && opts[0][1]()) { bought(`${opts[0][2]} (${opts[0][0]})`, opts[0][3]); again = true; }
  }
  if (S.mapReady) { readyT += DT; if (readyT > 4) { readyT = 0; const w = E.ward(S).name; E.redraw(S); log.push(`${fmt(played)}  ===== ${w} cleared in ${fmt(played - wardStart)} · map redrawn -> ${S.lastMoon ? 'ONE SMALL MOON' : E.ward(S).name + ' (' + S.left + ' moons, ' + E.ward(S).strings + ' strings)'} · moths ${E.count(S, 'moth')} lanterns ${E.count(S, 'lantern')} lighters ${S.b.lighter} stalls ${S.b.stall} shade ${S.lv.shade} · by moth ${Math.round(100 * S.byMoth / S.taken)}%`); wardStart = played; } }
  if (sitT >= SIT) { const g = E.offline(S, AWAY); log.push(`${fmt(played)}  --- sitting ${sits} ends; away ${AWAY / 3600}h${g ? `: ${g.moons} moons, +${Math.round(g.hands)} hands, +${g.moths} moths${g.cleared ? ' (ward cleared, waiting for the map)' : ''}` : ''}`); sits++; sitT = 0; }
}
console.log(log.join('\n'));
const g = gaps.map(x => x[0]).sort((a, b) => a - b);
const worst = gaps.slice().sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => `${Math.round(x[0])}s@${fmt(x[1])}`);
console.log(`\nplayed ${fmt(played)} over ${sits} sittings · ${gaps.length} purchases · median gap ${g[g.length >> 1].toFixed(0)}s · p90 ${g[Math.floor(g.length * 0.9)].toFixed(0)}s · worst ${worst.join(', ')}`);
console.log(`stops ${S.stops} · earned ${Math.round(S.earned)} hands · max hands now ${Math.round(S.hands)} · b ${JSON.stringify(S.b)} moths ${E.count(S, 'moth')} lanterns ${E.count(S, 'lantern')} lv ${JSON.stringify(S.lv)}`);
