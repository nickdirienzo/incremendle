// Pacing sim: node public/key-to-the-city/sim.mjs [sittingMinutes] [awayHours]
// A reasonable player: reads and types a word in 1.3 s + 0.22 s a letter (no faster than umbrellas arrive),
// buys the cheapest affordable upgrade, plays squalls (short words come thick and fast), and plays in sittings.
import * as E from './economy.mjs';

const SIT = +(process.argv[2] || 35) * 60, AWAY = +(process.argv[3] || 3) * 3600;
const m = s => `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const S = E.fresh(); S.started = true;
let t = 0, played = 0, sittings = 1, nextAct = 0, wi = 0;
const buys = [], marks = [];
const word = S2 => { const l = E.inRush(S2) ? E.WORDS.rush : E.WORDS[E.placeOf(S2).id]; wi = (wi + 7) % l.length; return l[wi]; };
let sitT = 0;
while (!S.door && played < 20 * 3600) {
  const dt = 0.1;
  t += dt; played += dt; sitT += dt; S.time += dt;
  for (const e of E.tick(S, dt)) if (e.type === 'place' || e.type === 'shut') marks.push([played, e.type + ':' + (e.id || '')]);
  if (played >= nextAct) {
    const w = word(S);
    for (const e of E.gain(S, E.catchValue(S, w.length))) if (e.type === 'place' || e.type === 'shut') marks.push([played, e.type + ':' + (e.id || '')]);
    S.caught++;
    const gap = E.inRush(S) ? 0.7 : E.spawnGap(S);
    nextAct = played + Math.max(1.3 + 0.22 * w.length, gap);
  }
  E.reveal(S);
  if (Math.floor(played / 300) !== Math.floor((played - dt) / 300)) console.log(`  t=${m(played)} umb=${E.fmt(S.umb)} place=${E.placeOf(S).id} helpers=${E.helperRate(S).toFixed(1)}/s catch6=${E.catchValue(S, 6, false)} cur=${E.fmt(S[E.placeOf(S).cur])} lv=${JSON.stringify(S.lv)}`);
  for (;;) {
    const aff = E.visible(S).filter(u => S[E.curOf(u.id, S)] >= E.cost(S, u.id));
    const c = aff.find(u => u.max === 1) || aff.sort((a, b) => E.cost(S, a.id) / (S.earned[E.curOf(a.id, S)] + 1) - E.cost(S, b.id) / (S.earned[E.curOf(b.id, S)] + 1))[0];
    if (!c) break;
    E.buy(S, c.id); buys.push([played, c.id, E.lv(S, c.id)]);
  }
  if (sitT >= SIT && !S.door) {
    const o = E.offline(S, AWAY); sitT = 0; sittings++;
    marks.push([played, `away ${AWAY / 3600}h: +${E.fmt(o.umb)}`]);
  }
}
console.log(`finished: ${!!S.door} in ${m(played)} played over ${sittings} sittings; umbrellas ${E.fmt(S.umb)}; caught ${S.caught}`);
for (const [tt, k] of marks) console.log('  ==', m(tt), k);
const gaps = buys.map((b, i) => b[0] - (i ? buys[i - 1][0] : 0));
console.log('final levels', JSON.stringify(S.lv));
console.log(`purchases ${buys.length}; median gap ${gaps.sort((a, b) => a - b)[gaps.length >> 1].toFixed(1)}s; longest gap ${Math.max(...gaps).toFixed(0)}s`);
if (process.argv[4] === 'v') { let line = ''; for (const [tt, id, l] of buys) { line += `${m(tt)} ${id}${l > 1 ? l : ''}  `; if (line.length > 150) { console.log(line); line = ''; } } console.log(line); }
// gaps per 10 minutes
const bins = {}; for (let i = 1; i < buys.length; i++) { const k = Math.floor(buys[i][0] / 600); bins[k] = Math.max(bins[k] || 0, buys[i][0] - buys[i - 1][0]); }
console.log('longest gap per 10 min:', Object.entries(bins).map(([k, v]) => `${k * 10}:${v.toFixed(0)}`).join(' '));
