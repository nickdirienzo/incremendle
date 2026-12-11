// Pacing sim: node public/spill-the-beans/sim.mjs [-v]
// WAIT=<seconds> sets the player's patience: they sign off once the next jar is that far away (default 20).
// The game's length should hold up across patient and impatient players: try WAIT=6, 12, 25, 45.
import * as E from './economy.mjs';
const V = process.argv.includes('-v');
const WAIT = +(process.env.WAIT || 20);
if (process.env.JAR0) E.TUNE.jar0 = +process.env.JAR0;
if (process.env.G) { E.TUNE.g = +process.env.G; E.TUNE.gThin = 1 + (+process.env.G - 1) * 0.8; }
const S = E.fresh();
let t = 0, played = 0, sit = 1, sitT = 0, lastBuy = 0, maxGap = 0, gaps = [], runStart = 0;
const log = [], fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bought = what => { const g = played - lastBuy; gaps.push(g); if (g > maxGap) maxGap = g; lastBuy = played; if (V) log.push(`${fmt(played)}  ${what}`); };
let rnd = 12345; const rand = () => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const SIDE = { A: 'gloss', B: 'rerun', C: 'aerial', D: 'night' };
let prueT = 0;
const income = () => { // beans a second for this player
  const acc = S.rig.accident;
  const dots = acc ? 15 : 9, y = acc ? E.rollYield(S, dots, 2) : 0.86 * E.rollYield(S, dots, 0) + 0.14 * E.rollYield(S, dots, 1);
  return y / 1.3 + E.prueRate(S);
};
function shopRig() {
  for (let again = true; again;) {
    again = false;
    const opts = [];
    for (const id in E.RIG) if ((S.rig[id] || 0) < E.RIG[id].max && S.audience >= E.RIG[id].need) opts.push([E.rigCost(S, id), () => E.buyRig(S, id), E.RIG[id].name]);
    for (const k in E.PAIRS) if (!E.picked(S, k) && S.audience >= E.PAIRS[k].need) opts.push([E.PAIRS[k].cost, () => E.pickSide(S, k, SIDE[k]), E.PAIRS[k].opts[SIDE[k]]]);
    opts.sort((a, b) => a[0] - b[0]);
    if (opts.length && opts[0][0] <= S.listeners && opts[0][1]()) { bought(`  rig: ${opts[0][2]} (${opts[0][0]} listeners)`); again = true; }
  }
}
const STEP = 1.3;
while (!S.ended && played < 3600 * 12) {
  // one flick
  const acc = S.rig.accident, dots = acc ? 13 + Math.floor(rand() * 5) : 6 + Math.floor(rand() * 7);
  const bumps = acc ? 1 + Math.floor(rand() * 3) : (rand() < 0.14 ? 1 : 0);
  E.addBeans(S, E.rollYield(S, dots, bumps));
  E.addBeans(S, E.prueRate(S) * STEP);
  played += STEP; sitT += STEP; S.time = played;
  if (E.canEnd(S)) { S.ended = true; bought('*** 9,999: the counter sticks. THE END'); break; }
  // spend: kit that pays back, else a jar
  const inc = income(), saving = false;
  let did = true;
  while (did && !saving) {
    did = false;
    const jp = E.jarPrice(S);
    let best = null;
    for (const id in E.KIT) {
      if (S.lv[id] >= E.KIT[id].max || (E.KIT[id].needs && !S.rig[E.KIT[id].needs])) continue;
      const c = E.kitCost(S, id);
      if (c <= jp * 2.2 && (!best || c < best[0])) best = [c, id];
    }
    if (best && S.beans >= best[0]) { E.buyKit(S, best[1]); bought(`kit: ${E.KIT[best[1]].name} ${S.lv[best[1]]} (${best[0]})`); did = true; }
    else if (!best || jp < best[0]) { if (S.beans >= jp && E.packJar(S)) { bought(`jar ${S.jars} (${jp})`); did = true; } }
  }
  // sign off when the next jar is slow or can't fit on the counter
  const jp = E.jarPrice(S), wait = (jp - S.beans) / inc;
  if (!saving && S.jars >= 3 && (jp > E.CAP || wait > WAIT)) {
    const v0 = S.venue, j = S.jars, g = E.signOff(S);
    if (V || true) log.push(`${fmt(played)} === SIGN OFF ${S.runs}: ${j} jars -> +${g} listeners (audience ${S.audience}), run ${fmt(played - runStart)}${S.venue !== v0 ? ` >>> MOVE to ${E.VENUES[S.venue].name}` : ''}`);
    runStart = played; bought('sign off'); shopRig();
  }
  // sittings: 30 minutes on, 3 hours away
  if (sitT > 1800) { const g = E.addBeans(S, E.offlineGain(S, 3 * 3600)); log.push(`${fmt(played)} --- sitting ${sit} ends; away 3h, Prue made ${Math.floor(g)} beans`); sit++; sitT = 0; }
}
console.log(log.join('\n'));
gaps.sort((a, b) => a - b);
console.log(`\nplayed ${fmt(played)} over ${sit} sittings, ${S.runs} sign-offs, audience ${S.audience}, purchases ${gaps.length}, median gap ${gaps[gaps.length >> 1].toFixed(1)}s, p95 ${gaps[Math.floor(gaps.length * 0.95)].toFixed(1)}s, max ${maxGap.toFixed(0)}s`);
