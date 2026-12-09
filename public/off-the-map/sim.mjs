// Pacing sim: node public/off-the-map/sim.mjs [sitting minutes] [away hours]
// A reasonable player: fires a pearl every ~1.3s plus flight (a shot every 1.6s, 80% land), aims at the best
// place in reach, buys the cheapest affordable thing (silly ones too), hires a coach when refunds start biting,
// plays sittings with hours away in between (offline progress).
import * as E from './economy.mjs';

const SIT = +(process.argv[2] || 35) * 60, AWAY = +(process.argv[3] || 3) * 3600;
if (process.env.K) E.setK(+process.env.K); if (process.env.DG) E.setDG(+process.env.DG);
const S = E.load(null); S.started = true; if (process.argv.includes('-nw')) E.setWaveStart(Infinity);
const dt = 0.1;
let t = 0, sitT = 0, shotT = 0, sittings = 1, lastBuy = 0, maxGap = 0, gaps = [];
const log = [], marks = [];
const fmtT = s => `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
let rng = 7; const rand = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
let recentRefunds = 0, inc = 0, lastTot = 0;
const MULT = new Set(['press', 'font', 'sticky', 'slurp', 'affirm', 'syrup', 'bendy', 'paper', 'foreword']);
while (!S.ended && t < 12 * 3600) {
  t += dt; sitT += dt; S.time += dt; shotT += dt;
  if (shotT >= 0.9 + E.reel(S)) { shotT = 0; S.shots++; if (rand() < 0.8) E.hit(S, E.reach(S)); }
  const ev = E.tick(S, dt);
  for (const e of ev) {
    if (e.type === 'refund') recentRefunds++;
    if (e.type === 'wavesOn') marks.push(`${fmtT(t)}  -- WAVES of the Lost begin`);
    if (e.type === 'race') marks.push(`${fmtT(t)}  -- RACE: Maxine announces (her log ${S.maxine.toFixed(1)}, yours ${E.logT(S).toFixed(1)})`);
    if (e.type === 'maxineReprint') marks.push(`${fmtT(t)}  !! Maxine finished first (reprint)`);
    if (e.type === 'goal') { S.ended = true; }
  }
  E.reveal(S);
  // buy
  if (Math.round(t * 10) % 300 === 0) { inc = (S.total - lastTot) / 30; lastTot = S.total; }
  for (let k = 0; k < 3; k++) {
    const ok = u => !(u.id === 'coach' && recentRefunds <= 0 && E.coaches(S) >= 3) && !(u.id === 'pep' && recentRefunds <= 0 && E.lv(S, 'pep') >= 1);
    const vis = E.visible(S).filter(ok);
    const mults = vis.filter(u => MULT.has(u.id)).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id));
    const goal = mults[0], gc = goal ? E.cost(S, goal.id) : Infinity;
    let pick = null;
    if (goal && gc <= S.copies) pick = goal;
    else {
      const coach = vis.find(u => u.id === 'coach'), pep = vis.find(u => u.id === 'pep');
      const def = pep && E.cost(S, 'pep') < E.coaches(S) * E.cost(S, 'coach') ? pep : coach;
      if (recentRefunds > 0 && def && E.cost(S, def.id) <= S.copies) pick = def;
      else {
        const saving = gc <= inc * 240;   // worth waiting for
        const list = vis.filter(u => E.cost(S, u.id) <= S.copies && (!saving || E.cost(S, u.id) <= gc * 0.08)).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id));
        pick = list[0] || null;
      }
    }
    if (!pick) break;
    if (pick.id === 'coach' || pick.id === 'pep') recentRefunds = Math.max(0, recentRefunds - 1);
    const c = E.cost(S, pick.id);
    E.buy(S, pick.id);
    const gap = t - lastBuy; gaps.push(gap); maxGap = Math.max(maxGap, gap); lastBuy = t;
    log.push(`${fmtT(t)}  ${pick.id}${pick.kind === 'lvl' ? ' ' + E.lv(S, pick.id) : ''}  (${E.fmtS(c)})`);
  }
  if (process.argv.includes('-i') && Math.round(t * 10) % 1200 === 0) console.log(`${fmtT(t)} L=${E.logT(S).toFixed(1)} inc=${E.fmtS(E.discIncome(S))}/s disc=${E.disciples(S)} rate=${E.discRate(S).toFixed(2)} reach=${E.reach(S)} font=${E.lv(S,'font')} mult=${E.fmtS(E.mult(S))} copies=${E.fmtS(S.copies)} refunds=${S.refunds}`);
  if (sitT >= SIT && !S.ended) {
    const o = E.offline(S, AWAY); sittings++; sitT = 0; recentRefunds = 0;
    marks.push(`${fmtT(t)}  == away ${AWAY / 3600}h: +${E.fmtS(o.copies)} copies (sitting ${sittings} begins)`);
    log.push(`${fmtT(t)}  ---- away ${AWAY / 3600}h ----`);
  }
}
const verbose = process.argv.includes('-v');
if (verbose) console.log(log.join('\n'));
console.log(marks.join('\n'));
const sorted = gaps.slice().sort((a, b) => a - b);
console.log(`\nended: ${S.ended} at ${fmtT(t)} played, ${sittings} sittings, ${log.length} purchases, median gap ${sorted[Math.floor(sorted.length / 2)].toFixed(0)}s, max gap ${maxGap.toFixed(0)}s`);
console.log(`disciples ${E.disciples(S)} coaches ${E.coaches(S)} font ${E.fontName(S)} reach ${E.reach(S)} refunds ${S.refunds} calmed ${S.calmed} maxine resets ${S.maxReset} total ${E.fmt(S.total)}`);
// purchase gaps per 10-minute window
const win = {};
let prev = 0; for (const l of log) { const m = l.match(/^(\d+)m(\d+)/); if (!m) continue; const s = +m[1] * 60 + +m[2]; const w = Math.floor(s / 600); win[w] = (win[w] || 0) + 1; }
console.log('buys per 10 min:', Object.entries(win).map(([w, n]) => `${w * 10}:${n}`).join(' '));
