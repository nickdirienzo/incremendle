// Headless pacing sim: node public/second-serving/sim.mjs [seed] [quiet]
// A reasonable player: one action every 1.3 s (open a steamer, spin a pair, sell, or tap Lob), buying the cheapest
// thing going. Sells what Fault has called IN (or anything fairly priced when the board is jammed), never a Grand
// Slam, and buys a Lucky Steamer when it is cheap. A mini game: one sitting.
import * as E from './economy.mjs';

let seed = Number(process.argv[2]) || 7;
const quiet = process.argv.includes('quiet');
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ACT = 1.3;
const S = E.fresh();
const log = [], clock = t => `${String(Math.floor(t / 60)).padStart(3)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let lastBuy = 0, worstGap = 0, buys = 0, lastGrand = 0, spSaid = false;
const note = what => {
  const gap = S.time - lastBuy; if (gap > worstGap) worstGap = gap; lastBuy = S.time; buys++;
  log.push(`${clock(S.time)}  ${what}${gap > 60 ? `   (gap ${Math.round(gap)}s)` : ''}`);
};
const wants = () => {
  const o = [];
  for (const id of E.UP_IDS) if (S.lv[id] < E.upMax(id) && E.UP[id].open(S, S.lv[id])) o.push([E.upCost(S, id), id, 'u']);
  for (const id of E.ONE_IDS) if (!S.one[id] && E.ONE[id].open(S)) o.push([E.ONE[id].cost, id, 'o']);
  return o.sort((a, b) => a[0] - b[0]);
};
function shop() {
  for (;;) {
    const o = wants()[0];
    if (!o || S.coins < o[0]) return;
    if (o[2] === 'u') { E.buyUp(S, o[1]); note(`${E.UP[o[1]].name} ${S.lv[o[1]]} (${o[0]})`); }
    else { E.buyOne(S, o[1]); note(`${E.ONE[o[1]].name} (${o[0]})`); }
  }
}
function act() {
  const n = E.panes(S), b = S.board;
  for (let i = 0; i < n; i++) if (b[i] === E.STEAMER) { E.openSteamer(S, i, rnd); return; }
  const saving = wants().length > 0;
  // sell what is dear, when there is something to save for (never a Grand Slam, and not the big ones)
  if (saving) {
    let best = -1, bm = 1.15;
    for (let i = 0; i < n; i++) if (b[i] >= 1 && b[i] <= 6 && S.m[b[i]] > bm) { bm = S.m[b[i]]; best = i; }
    if (best >= 0) { E.sell(S, best); return; }
  }
  // spin the biggest pair
  let pa = -1, pb = -1;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (E.canMerge(S, i, j) && (pa < 0 || b[i] > b[pa])) { pa = i; pb = j; }
  if (pa >= 0) { E.merge(S, pa, pb); return; }
  // a cheap steamer
  if (E.steamerOpen(S) && E.freePane(S) >= 0 && S.sm < (saving ? 0.75 : 1.05) && S.coins >= E.steamerPrice(S) && (!saving || S.sm < 0.6)) { E.buySteamer(S); return; }
  if (E.freePane(S) >= 0) { if (E.serve(S) >= 0) return; }
  // jammed: sell the best-priced thing that is not a Grand Slam
  if (E.freePane(S) < 0) {
    let best = -1, bm = 0;
    for (let i = 0; i < n; i++) if (b[i] >= 1 && b[i] < E.GRAND && S.m[b[i]] / b[i] > bm) { bm = S.m[b[i]] / b[i]; best = i; }
    if (best >= 0) E.sell(S, best);
  }
}
let guard = 0, nextAct = 0;
while (!S.ended && guard++ < 2e6) {
  const ev = E.tick(S, 0.1, rnd);
  if (S.grands > lastGrand) { lastGrand = S.grands; log.push(`${clock(S.time)}    Grand Slam ${S.grands} made (${E.held(S)} held)`); }
  if (ev.setPoint === 'start' && !spSaid) { spSaid = true; log.push(`${clock(S.time)}  == SET POINT ==`); }
  if (S.time >= nextAct) { nextAct = S.time + ACT; act(); shop(); }
}
if (!quiet) console.log(log.join('\n'));
console.log(`seed ${process.argv[2] || 7}: ended ${clock(S.time)} · ${buys} purchases · worst gap ${Math.round(worstGap)}s · merges ${S.merges} · serves ${S.serves} · sales ${S.sales} · earned ${S.earned} · steamers ${S.opened} (${S.duds} duds, ${S.jackpots} jackpots) · coins left ${S.coins}`);
