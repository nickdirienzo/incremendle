// Pacing sim: node public/clean-getaway/sim.mjs [sitting minutes] [away hours]
// A reasonable player: one press every 1.3 s (starting a chain when one is set up, else the lowest pair), buys the
// cheapest affordable upgrade, plays in sittings with offline progress in between.
import * as E from './economy.mjs';

const SIT = (+process.argv[2] || 30) * 60, AWAY = (+process.argv[3] || 3) * 3600;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const S = E.fresh();
const dt = 0.1;
let tPress = 0, played = 0, sittings = 1, sitT = 0, lastBuy = 0;
const buys = [], gaps = [], levels = [], bigGaps = [];
const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let idleAcc = 0, idleWin = 0;

function chain(i, link, mole) {
  let j;
  while ((j = E.twin(S, i)) >= 0) {
    link++;
    const r = E.press(S, j, i, link);
    if (!r) break;
    if (mole) idleAcc += r.pay;
    rise(E.pay(S, r.pay));
    if (r.shipped) break;
  }
}
function rise(n) { if (n) levels.push([played, S.level, E.short(S.earned)]); }

function playerPress() {
  const n = E.cells(S), at = {};
  for (let i = 0; i < n; i++) { const g = S.grid[i]; if (g) (at[g] ||= []).push(i); }
  // a set-up chain: press onto a piece whose next grade has a twin beside it
  for (const g of Object.keys(at).map(Number).sort((a, b) => b - a)) {
    const list = at[g];
    if (list.length < 2) continue;
    for (const to of list) {
      if (g >= E.top(S)) continue;
      if (E.neighbours(S, to).some(k => S.grid[k] === g + 1)) {
        const from = list.find(x => x !== to);
        return doPress(from, to);
      }
    }
  }
  const p = E.molePair(S);
  if (p) doPress(p[0], p[1]);
}
function doPress(from, to, mole) {
  const r = E.press(S, from, to, 0);
  if (!r) return;
  if (mole) idleAcc += r.pay;
  rise(E.pay(S, r.pay));
  if (!r.shipped) chain(to, 0, mole);
}

while (!S.finished && played < 6 * 3600) {
  played += dt; sitT += dt; S.time = played;
  S.drillT += dt;
  while (S.drillT >= E.drillEvery(S)) {
    S.drillT -= E.drillEvery(S);
    const [i, g] = E.drillCell(S, rnd);
    if (i >= 0) S.grid[i] = g;
  }
  S.moleT += dt;
  while (S.moleT >= E.moleEvery(S)) {
    S.moleT -= E.moleEvery(S);
    const p = E.molePair(S); if (p) doPress(p[0], p[1], true);
  }
  idleWin += dt;
  if (idleWin >= 30) { S.idleRate = S.idleRate * 0.5 + 0.5 * idleAcc / idleWin; idleAcc = 0; idleWin = 0; }
  tPress += dt;
  if (tPress >= 1.3) { tPress = 0; playerPress(); }
  // buy cheapest affordable
  const cands = E.UPGRADES.filter(u => E.revealed(S, u) && !E.maxed(S, u)).sort((a, b) => E.cost(S, a) - E.cost(S, b));
  if (cands[0] && E.buy(S, cands[0])) {
    buys.push([played, cands[0].id + (cands[0].kind === 'lvl' ? E.lv(S, cands[0].id) : ''), S.level]);
    gaps.push(played - lastBuy); if (played - lastBuy > 100) bigGaps.push(`${mm(lastBuy)}+${Math.round(played - lastBuy)}s(L${E.LEVELS[S.level].n})`); lastBuy = played;
  }
  if (sitT >= SIT && !S.finished) {
    const o = E.offline(S, AWAY);
    rise(E.pay(S, o.amount));
    sittings++; sitT = 0;
    levels.push([played, `away: +${E.short(o.amount)}`]);
  }
}
console.log(`finished=${S.finished} played=${mm(played)} sittings=${sittings} presses=${S.presses} crates=${S.crates} bestChain=${S.bestChain}`);
console.log('levels:', levels.map(([t, l, e]) => `${mm(t)}→${typeof l === 'number' ? 'L' + E.LEVELS[l].n + '(' + e + ')' : l}`).join('  '));
const g = gaps.slice(1);
console.log(`buys=${buys.length} median gap=${g.sort((a, b) => a - b)[g.length >> 1]?.toFixed(0)}s max gap=${Math.max(...g).toFixed(0)}s`);
console.log('gaps>100s:', bigGaps.join(' '));
if (process.argv.includes('-v')) {
  let lastL = -1;
  for (const [t, id, l] of buys) { if (l !== lastL) { console.log(`--- level ${E.LEVELS[l].n} (${E.LEVELS[l].seam})`); lastL = l; } process.stdout.write(`${mm(t)} ${id}  `); }
  console.log();
}
