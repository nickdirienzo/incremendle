// Pacing sim: node public/the-gravity-of-the-situation/sim.mjs [bolt|swing] [sittingMinutes] [awayHours] [v]
// A reasonable player: holds the dipper on a cell most of the time (re-aiming ~0.35 s between pearls), pours on the
// light side when the comb leans, otherwise on the fullest unworked pearl; buys the cheapest affordable memo; plays in
// sittings with offline progress between them.
import * as E from './economy.mjs';

const ROUTE = process.argv[2] || 'bolt', SIT = +(process.argv[3] || 30) * 60, AWAY = +(process.argv[4] || 3) * 3600;
const m = s => `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const S = E.fresh(); S.started = true;
let played = 0, sittings = 1, sitT = 0, target = null, aimT = 0, maxTilt = 0, spillT = 0;
const buys = [], marks = [];
function pickTarget() {
  const th = E.tilt(S), keys = E.cellKeys(S).filter(k => !E.spills(S, k, th));
  const score = k => { const c = S.cells[k] || { f: 0, p: 0, bee: 0 }; const [x] = E.parse(k);
    let s = c.f + c.p - (c.bee ? 3 : 0); if (Math.abs(th) > 1.5) s -= Math.sign(x) === Math.sign(th) ? 50 : -Math.abs(x) * 2; return s; };
  keys.sort((a, b) => score(b) - score(a));
  return keys[0];
}
while (!S.final && played < 12 * 3600) {
  const dt = 0.05;
  played += dt; sitT += dt; S.time += dt;
  for (const e of E.tick(S, dt)) if (e.type === 'final') marks.push([played, 'final']);
  const th = Math.abs(E.tilt(S)); maxTilt = Math.max(maxTilt, th); if (th > E.TILT_MAX) spillT += dt;
  if (aimT > 0) aimT -= dt;
  else {
    if (!target || E.spills(S, target)) target = pickTarget();
    for (const e of E.pour(S, target, dt / E.pourTime(S))) if (e.type === 'drop' || e.type === 'spill') { target = null; aimT = 0.35; }
  }
  E.reveal(S);
  for (;;) {
    const aff = E.visible(S).filter(u => S.layers >= E.cost(S, u.id));
    const c = aff.find(u => u.max === 1) || aff.sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id))[0];
    if (!c) break;
    E.buy(S, c.id, ROUTE); buys.push([played, c.id, E.lv(S, c.id)]);
    if (!c.lvl) marks.push([played, c.id]);
  }
  if (Math.floor(played / 300) !== Math.floor((played - dt) / 300)) console.log(`  t=${m(played)} layers=${E.fmt(S.layers)} rec=${E.fmt(S.record)} rating=${E.rating(S)} fold=${E.foldOf(S)} bees=${E.bees(S)}/${E.cellKeys(S).length} lv=${JSON.stringify(S.lv)}`);
  if (sitT >= SIT && !S.final) { const o = E.offline(S, AWAY); sitT = 0; sittings++; marks.push([played, `away ${AWAY / 3600}h: +${E.fmt(o.layers)} (${o.pearls} pearls)`]); }
}
console.log(`route ${ROUTE}: final in ${m(played)} played over ${sittings} sittings; pearls ${S.pearls}; spills ${S.spills}; max tilt ${maxTilt.toFixed(1)}°, ${(100 * spillT / played).toFixed(1)}% of the time past the mark`);
for (const [tt, k] of marks) console.log('  ==', m(tt), k);
const gaps = buys.map((b, i) => b[0] - (i ? buys[i - 1][0] : 0));
console.log(`purchases ${buys.length}; median gap ${[...gaps].sort((a, b) => a - b)[gaps.length >> 1].toFixed(1)}s; longest ${Math.max(...gaps).toFixed(0)}s`);
const bins = {}; for (let i = 1; i < buys.length; i++) { const k = Math.floor(buys[i][0] / 600); bins[k] = Math.max(bins[k] || 0, buys[i][0] - buys[i - 1][0]); }
console.log('longest gap per 10 min:', Object.entries(bins).map(([k, v]) => `${k * 10}:${v.toFixed(0)}`).join(' '));
if (process.argv[5] === 'v') { let line = ''; for (const [tt, id, l] of buys) { line += `${m(tt)} ${id}${l > 1 ? l : ''}  `; if (line.length > 150) { console.log(line); line = ''; } } console.log(line); }
