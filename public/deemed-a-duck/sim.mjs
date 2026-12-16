// Headless pacing sim: node public/deemed-a-duck/sim.mjs [seed] [quiet]
// A reasonable player: a tap every 1.3 s, filling a ticket as soon as the basket can (gold first, then the one
// checking out soonest), buying the cheapest thing going. Sittings: 30 minutes of play, three hours away.
import * as E from './economy.mjs';
import fs from 'node:fs';

let seed = Number(process.argv[2]) || 7;
const quiet = process.argv.includes('quiet');
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const TAP = 1.3, SIT = 30 * 60, AWAY = 3 * 3600;
const dumps = (process.env.DUMP || '').split(',').filter(Boolean).map(Number);

const S = E.fresh();
const log = [], clock = t => `${String(Math.floor(t / 60)).padStart(3)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let lastBuy = 0, worstGap = 0, sittings = 1, sat = 0, buys = 0, lastDay = 0;
const note = what => {
  const gap = S.time - lastBuy; if (gap > worstGap) worstGap = gap; lastBuy = S.time; buys++;
  log.push(`${clock(S.time)}  ${what}${gap > 60 ? `   (gap ${Math.round(gap)}s)` : ''}`);
};
function shop() {
  for (;;) {
    const opts = [];
    // footwear: the best ducks-a-minute for the money (a quorum counts)
    const ks = E.KNIT_IDS.filter(id => E.KNIT[id].open(S)).map(id => [E.knitCost(S, id), id, 'k', (E.kindRate(S, id, S.knit[id] + 1) - E.kindRate(S, id)) / E.knitCost(S, id)]);
    ks.sort((a, b) => b[3] - a[3]); if (ks[0]) opts.push(ks[0]);
    for (const id of E.UP_IDS) if (E.UP[id].open(S) && S.lv[id] < E.upMax(id)) opts.push([E.upCost(S, id), id, 'u']);
    for (const id of E.ONE_IDS) if (E.ONE[id].open(S) && !S.one[id]) opts.push([E.ONE[id].cost, id, 'o']);
    opts.sort((a, b) => a[0] - b[0]);
    const o = opts[0];
    if (!o || S.vouchers < o[0]) return;
    if (o[2] === 'k') { E.buyKnit(S, o[1]); note(`${E.KNIT[o[1]].name} ${S.knit[o[1]]} (${o[0]})${S.knit[o[1]] % 25 === 0 ? '  QUORUM' : ''}`); }
    else if (o[2] === 'u') { E.buyUp(S, o[1]); note(`${E.UP[o[1]].name} ${S.lv[o[1]]} (${o[0]})`); }
    else { E.buyOne(S, o[1]); note(`${E.ONE[o[1]].name} (${o[0]})`); }
  }
}
function desk() {
  const ready = S.orders.filter(o => E.canFill(S, o)).sort((a, b) => (b.gold - a.gold) || a.t - b.t);
  for (const o of ready) if (E.canFill(S, o)) { const f = E.fill(S, o.id); if (f?.filed) log.push(`${clock(S.time)}    filed ${E.PAT[f.filed].name} (${E.filedCount(S)}/12)`); }
}
let guard = 0;
while (!S.ended && guard++ < 1e6) {
  if (dumps.length && S.time >= dumps[0]) { fs.mkdirSync('/tmp/duck', { recursive: true }); fs.writeFileSync(`/tmp/duck/save-${dumps.shift()}.json`, JSON.stringify(S)); }
  if (sat >= SIT) {
    const g = E.offline(S, AWAY); sittings++; sat = 0;
    log.push(`------ away 3h: footwear knitted ${g ? g.n : 0}; sitting ${sittings} ------`);
  }
  E.tap(S);
  const ev = E.tick(S, TAP, rnd); S.time += TAP; sat += TAP;
  desk(); shop();
  const d = E.day(S); if (d !== lastDay) { lastDay = d; log.push(`=========== ${E.DAYS[d].name} (pool ${S.pool}) at ${clock(S.time)} ===========`); }
}
if (!quiet) console.log(log.join('\n'));
console.log(`\nfinished ${S.ended} in ${clock(S.time)} played, ${sittings} sittings, ${buys} purchases (avg gap ${(S.time / buys).toFixed(0)}s, worst ${Math.round(worstGap)}s)`);
console.log(`made ${S.made} (footwear ${S.knitted}), filled ${S.filled}, missed ${S.missed}, earned ${S.earned}v, left ${S.vouchers}v, basket ${S.ducks}, rate ${E.knitRate(S).toFixed(1)}/min tap ${E.tapStitches(S)}; knit ${JSON.stringify(S.knit)}; register ${E.filedCount(S)}/12`);
