// Pacing sim: node public/out-on-a-limb/sim.mjs [seed]
// A reasonable player: one tap every ~1.3 s on the lowest feather in sight, carves the next decoy part as soon as
// it can, sells plumes when the price is decent (dawn, or day once there's a stockpile) to afford the cheapest
// upgrade, and buys the cheapest affordable upgrade. A real player misses taps; the sim misses 15%.
import * as E from './economy.mjs';

const seed = Number(process.argv[2] || 7);
let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
const S = E.load(null); S.rngS = seed * 99991 % 2147483648;
const log = [], dt = 0.1;
let tapT = 0, t = 0, lastBuy = 0, gaps = [];
const mark = (what) => { log.push(`${fmtT(t)}  ${what}`); };
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const buyEv = (what) => { gaps.push(t - lastBuy); lastBuy = t; mark(what); };
S.started = true;
while (t < 3 * 3600 && !S.ended) {
  t += dt;
  const ev = E.tick(S, dt);
  if (S.showdown && S.showdown.done) { mark(`SHOWDOWN over: held ${S.held}s, birders ${S.peak}`); break; }
  tapT += dt;
  if (tapT >= 1.3) {
    tapT = 0;
    const low = [...S.falling].sort((a, b) => b.y - a.y).find(f => f.y > 60);
    if (low && rand() > 0.15) E.catchAt(S, low.x, low.y);
  }
  if (S.showdown) continue;
  if (E.canCarve(S)) { const st = E.carve(S); buyEv(`CARVE ${st.name} → ${S.birders} birders   [stage ${S.stage}]`); if (S.stage === E.STAGES.length) { mark('RECORDER called; waiting for dawn'); } continue; }
  if (S.stage === E.STAGES.length && E.todOf(S).key === 'dawn' && !S.showdown) { E.startShowdown(S); mark('SHOWDOWN starts'); continue; }
  // spend
  const vis = (E.reveal(S), E.visible(S)).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id));
  const cheap = vis[0];
  if (cheap && E.canBuy(S, cheap.id)) { E.buy(S, cheap.id); buyEv(`buy ${cheap.name} (${E.lvl(S, cheap.id)})  coins left ${E.money(S.coins)}`); continue; }
  // sell: keep enough feathers for the next stage only once the plumes can't buy anything soon
  const st = E.nextStage(S);
  if (E.marketOpen(S)) {
    const tod = E.todOf(S).key;
    const good = tod === 'dawn' || (tod === 'day' && E.flood(S) > 0.8) || (tod === 'dusk' && E.lvl(S, 'urn'));
    const reserve = st ? Math.min(st.cost, Math.floor(S.feathers * 0.5)) : 0;
    const spare = Math.floor(S.feathers - reserve);
    if (good && cheap && spare >= 1 && E.flood(S) > 0.6) {
      const need = E.cost(S, cheap.id) - S.coins;
      if (E.quote(S, spare) >= need * 0.3 || spare > 15) E.sell(S, Math.min(spare, 3));
    }
  }
}
console.log(log.join('\n'));
console.log(`\nfinished ${fmtT(t)}  caught ${S.caught} missed ${S.missed} sold ${S.sold} earned ${E.money(S.earned)}  bought ${Object.values(S.lv).reduce((a, b) => a + b, 0)} levels`);
gaps.sort((a, b) => a - b);
console.log(`purchase gaps: median ${gaps[gaps.length >> 1].toFixed(0)}s, max ${gaps[gaps.length - 1].toFixed(0)}s, n=${gaps.length}`);
