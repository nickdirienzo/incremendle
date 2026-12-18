// Headless pacing sim: node public/heads-will-turn/sim.mjs [seed] [quiet]
// A reasonable player: catches most flips (42% perfect, 50% clean, 8% dropped; worse under a dare's handicap),
// buys the cheapest thing going, and takes each dare as soon as it opens, again if it goes badly.
// A mini game: one sitting.
import * as E from './economy.mjs';

let seed = Number(process.argv[2]) || 7;
const quiet = process.argv.includes('quiet');
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const S = E.fresh();
const log = [], clock = t => `${String(Math.floor(t / 60)).padStart(3)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let lastBuy = 0, worstGap = 0, buys = 0;
const note = what => {
  const gap = S.time - lastBuy; if (gap > worstGap) worstGap = gap; lastBuy = S.time; buys++;
  log.push(`${clock(S.time)}  ${what}${gap > 60 ? `   (gap ${Math.round(gap)}s)` : ''}`);
};
const mark = what => log.push(`${clock(S.time)}    ${what}`);
function shop() {
  for (;;) {
    const o = [];
    for (const id of E.UP_IDS) if (S.lv[id] < E.upMax(id) && E.UP[id].open(S)) o.push([E.upCost(S, id), id, 'u']);
    for (const id of E.ONE_IDS) if (!S.one[id] && E.ONE[id].open(S)) o.push([E.ONE[id].cost, id, 'o']);
    o.sort((a, b) => a[0] - b[0]);
    if (!o.length || S.heads < o[0][0]) return;
    if (o[0][2] === 'u') { E.buyUp(S, o[0][1]); note(`${E.UP[o[0][1]].name} ${S.lv[o[0][1]]} (${o[0][0]})`); }
    else { E.buyOne(S, o[0][1]); note(`${E.ONE[o[0][1]].name} (${o[0][0]})`); }
  }
}
const ODDS = { newsie: [0.3, 0.14], cabbie: [0.3, 0.17], girl: [0.3, 0.15], bookie: [0.3, 0.16], widow: [0.5, 0.07] };   // [perfect, drop]
const pass = (dt, r) => { const ev = E.tick(S, dt); for (const c of ev.clips) mark(`clipping: ${c}`); };
let n = 0, guard = 0;
while (!S.eagle && guard++ < 1e6) {
  if (!S.dare && E.dareOpen(S)) { pass(4, 0); E.startDare(S); n = 0; mark(`-- dare: ${E.nextDare(S).who} (try ${S.tries}) --`); }
  const spb = 60 / E.bpm(S), beats = E.flipBeats(S, n++);
  pass(beats * spb);
  const sp = S.lv.spats * 0.02;
  const [pp, pd] = S.dare ? ODDS[S.dare.id] : [0.42, 0.08];
  const x = rnd(), grade = x < Math.max(0.02, pd - sp) ? 'drop' : x < pd + pp + sp ? 'perfect' : 'clean';
  const before = S.coin;
  const r = E.land(S, grade);
  if (grade === 'drop' && !r.dare) pass(2 * spb);
  for (const c of r.clips) mark(`clipping: ${c}`);
  if (r.dare === 'won') mark(`== DARE WON: now flipping the ${E.coinOf(S).name} ==`);
  if (r.dare === 'lost') { mark('dare lost'); pass(5); }
  shop();
}
mark('== the Eagle is offered: choose ==');
if (!quiet) console.log(log.join('\n'));
console.log(`seed ${process.argv[2] || 7}: Eagle at ${clock(S.time)} · ${buys} purchases · worst gap ${Math.round(worstGap)}s · catches ${S.catches} (${S.perfects} perfect) · drops ${S.drops} · dare tries ${S.tries} · clippings ${E.clipCount(S)}/${E.CLIPS.length} · heads ${Math.round(S.total)} (pigeons ${Math.round(S.pigeonHeads)}) · left ${Math.round(S.heads)}`);
