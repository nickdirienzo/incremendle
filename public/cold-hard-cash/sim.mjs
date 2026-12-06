// Pacing sim: node public/cold-hard-cash/sim.mjs [seed] [sittingMinutes] [awayHours]
// A reasonable player: one stroke every ~1.3 s (a scratch at the window, a drag outdoors) that frees flakes in
// proportion to the brush width and the frost's density, always works the best place it has, takes on each Lease
// clause as soon as it opens (1.4 tries of the clause's length on average), buys the next place as soon as it can,
// and otherwise the cheapest affordable upgrade. Plays in sittings with offline progress between them.
import * as E from './economy.mjs';

const seed = Number(process.argv[2] || 7), SIT = Number(process.argv[3] || 35) * 60, AWAY = Number(process.argv[4] || 3) * 3600;
let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
const S = E.load(null); S.started = true;
const out = [], dt = 0.1, fmt = s => `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let t = 0, sit = 0, sittings = 1, strokeT = 0, robinAcc = 0, acc = 0, left = 0, pause = 0, lastBuy = 0, gaps = [], chBusy = 0;
const mark = w => out.push(`${fmt(t)}  ${w}`);
const bought = w => { gaps.push(t - lastBuy); lastBuy = t; mark(w); };
const surface = () => { left = E.flakesPer(S, S.place); };
surface();
const doFind = () => {
  const ev = E.find(S, E.rollType(S, S.place, rand), S.place);
  for (const e of ev) {
    if (e.type === 'newtype') mark(`   new type: ${E.TBYID[e.id].name} (${E.types(S)})`);
    if (e.type === 'order') mark(`   order filled +${E.money(e.order.pay)}`);
  }
  if (--left <= 0) { surface(); pause = 1.5; }
};
while (t < 12 * 3600 && !S.ended) {
  t += dt; sit += dt; S.time += dt;
  if (sit >= SIT) { // go away
    S.orders.forEach(o => o.t = 1e-9);
    const o = E.offline(S, AWAY, rand); sittings++; sit = 0;
    mark(`--- away ${AWAY / 3600}h: robins found ${o.finds}, +${E.money(o.cash)}  (sitting ${sittings})`);
    continue;
  }
  if (Math.floor(t / 900) !== Math.floor((t - dt) / 900)) mark(`   [jar ${E.money(S.jar)}, mailed ${E.flakesStr(S.mailed)}]`);
  for (const e of E.tick(S, dt, rand)) if (e.type === 'orderson') mark('   orders start');
  if (chBusy > 0) { chBusy -= dt; if (chBusy <= 0) { S.ch.got = 99; const res = E.endClause(S); mark(`CLAUSE won (${E.struck(S)}/5)`); surface(); if (E.ready(S)) { S.ended = true; mark('ENDING'); } } continue; }
  if (pause > 0) { pause -= dt; continue; }
  strokeT += dt;
  if (strokeT >= 1.3) {
    strokeT = 0;
    const base = E.PBYID[S.place].verb === 'scratch' ? 0.42 : 0.75;
    acc += base * E.radius(S) * E.density(S) * (0.85 + rand() * 0.3);
    while (acc >= 1 && pause <= 0) { acc--; doFind(); }
  }
  robinAcc += E.robinRate(S) * dt;
  while (robinAcc >= 1) { robinAcc--; doFind(); }
  // decisions
  const c = E.openClause(S);
  if (c) { E.startClause(S, c.id); chBusy = c.secs * 1.4 + 10; mark(`CLAUSE ${c.no}: ${c.name}`); continue; }
  const np = E.nextPlace(S);
  if (np && S.cash >= np.cost) { E.buyPlace(S); surface(); bought(`PLACE ${np.name}   (mailed ${E.flakesStr(S.mailed)}, jar ${E.money(S.jar)})`); continue; }
  E.reveal(S);
  const vis = E.visible(S).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id));
  // save for the next place if it's close
  const ch = vis[0];
  if (ch && S.cash >= E.cost(S, ch.id) && !(np && E.cost(S, ch.id) > S.cash - np.cost * 0.9 && S.cash > np.cost * 0.6)) {
    E.buy(S, ch.id); bought(`buy ${ch.name} ${E.lv(S, ch.id)}  ${E.money(E.cost(S, ch.id))} next`);
  }
}
console.log(out.join('\n'));
gaps.sort((a, b) => a - b);
console.log(`\nend ${fmt(t)} played (${sittings} sittings), mailed ${E.flakesStr(S.mailed)}, jar ${E.money(S.jar)}/${E.money(E.JAR)}, types ${E.types(S)}/${E.TYPES.length}, orders ${S.done}`);
console.log(`purchases ${gaps.length}: median gap ${gaps[gaps.length >> 1].toFixed(0)}s, 90% ${gaps[Math.floor(gaps.length * 0.9)].toFixed(0)}s, max ${gaps[gaps.length - 1].toFixed(0)}s`);
console.log('levels', JSON.stringify(S.lv));
