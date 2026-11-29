// Pacing sim: node public/have-your-cake/sim.mjs [sitting minutes] [away hours]
// A reasonable player: a catch every 1.3 s, buys the cheapest affordable thing (bakes count), stacks a layer as
// soon as it can, lays each card the way that earns more right now, and plays in sittings with offline time between.
import * as E from './economy.mjs';

const SIT = +(process.argv[2] || 30) * 60, AWAY = +(process.argv[3] || 3) * 3600;
const S = E.fresh();
const DT = 0.1, TAP = 1.3;
let t = 0, played = 0, nextTap = 0, nextPounce = E.POUNCE_EVERY, sittings = 1, sitT = 0;
const buys = [], gaps = [];
let lastBuy = 0;
const rate = X => E.tapGain(X) / TAP + E.idleRate(X) + (isFinite(E.pounceEvery(X)) ? E.pounceGain(X) / E.pounceEvery(X) : 0);
const log = (what) => { buys.push([played, what]); gaps.push(played - lastBuy); lastBuy = played; };

while (!E.cakeDone(S) && played < 6 * 3600) {
  played += DT; sitT += DT;
  E.tick(S, DT);
  if (played >= nextTap) { E.tap(S); nextTap += TAP; }
  if (played >= nextPounce && S.cup > 0) { if (isFinite(E.pounceEvery(S))) E.pounce(S); nextPounce += E.pounceEvery(S); }
  const pc = E.pendingCard(S);
  if (pc) {
    const opts = ['u', 'r'].map(w => { const X = E.load(JSON.parse(JSON.stringify(S))); X.cards[pc.id] = w;
      let v = rate(X);
      if (pc.id === 'wheel') v = w === 'r' ? 2 : 1.6; else if (pc.id === 'hermit') v = w === 'u' ? 1.4 : 2;
      else if (pc.id === 'strength' && w === 'u') v = rate(S) * 1.1;
      return [v, w]; }).sort((a, b) => b[0] - a[0]);
    E.lay(S, pc.id, opts[0][1]); log(`  card ${pc.name} ${opts[0][1] === 'u' ? 'upright' : 'reversed'}`);
  }
  if (E.canStack(S)) { E.stack(S); log(`=== LAYER ${S.layer} ===`); continue; }
  E.reveal(S);
  const opts = E.visible(S).filter(u => E.canBuy(S, u.id)).map(u => [E.cost(S, u.id), u.id]);
  if (E.canBake(S)) opts.push([E.bakeCost(S), 'bake']);
  opts.sort((a, b) => a[0] - b[0]);
  if (opts.length) {
    const [, id] = opts[0];
    if (id === 'bake') { E.bake(S); log(`bake → ${S.cup} up`); } else { E.buy(S, id); log(`${E.BY_ID[id].name}${E.BY_ID[id].kind === 'lvl' ? ' ' + S.up[id] : ''}`); }
  }
  if (sitT >= SIT && !E.cakeDone(S)) {
    const o = E.offline(S, AWAY); sittings++; sitT = 0;
    buys.push([played, `--- away ${AWAY / 3600}h: +${E.fmt(o.gain)} crumbs ---`]);
  }
}
const m = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let lastShown = -999;
for (const [tt, w] of buys) {
  if (w.startsWith('bake') && tt - lastShown < 60) continue;
  console.log(m(tt).padStart(6), w); lastShown = tt;
}
gaps.sort((a, b) => a - b);
console.log(`\ndone ${E.cakeDone(S)} played ${m(played)} sittings ${sittings} purchases ${buys.length} median gap ${gaps[gaps.length >> 1].toFixed(1)}s max gap ${gaps.at(-1).toFixed(0)}s crumbs total ${E.fmt(S.total)} taps ${S.taps}`);
