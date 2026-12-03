// Pacing sim: a reasonable player on the real rules. node public/nothing-to-write-home-about/sim.mjs [--quiet]
// One rub every 1.3 s, the streak dropped now and then, the cheapest affordable thing bought, the judge called
// as soon as she'll come. Sittings of 30 minutes with 3 hours away between them.
import * as E from './economy.mjs';

const quiet = process.argv.includes('--quiet'), oneSitting = process.argv.includes('--one');
const S = E.load(null);
const DT = 0.1, RUB = 1.3, SIT = 30 * 60, AWAY = 3 * 3600;
let rubT = 0, pause = 0, sittings = 1, sitT = 0, lastBuy = 0, maxGap = 0, buys = 0, lapse = 45;
const log = [], gaps = [];
const stamp = () => `${String(Math.floor(S.time / 60)).padStart(3)}:${String(Math.floor(S.time % 60)).padStart(2, '0')}`;
const note = (s, mark) => { log.push(`${stamp()}  ${mark ? '== ' : ''}${s}${mark ? ' ==' : ''}`); };
function bought(name) { const g = S.time - lastBuy; gaps.push(g); if (g > maxGap) maxGap = g; lastBuy = S.time; buys++; note(`${name}  (cards ${E.fmt(S.cards)}, ${E.fmtRate(E.pps(S))}/s)`); }

while (!S.choosing && S.time < 6 * 3600) {
  E.tick(S, DT); sitT += DT;
  E.reveal(S);
  if (pause > 0) pause -= DT;
  else { rubT += DT; if (rubT >= RUB) { rubT = 0; const ev = E.rub(S); if (ev.rosette) note(`ROSETTE ${ev.rosette}: ${E.ROSETTES[ev.rosette - 1].name} (out ${E.fmt(S.out)})`, true); } }
  // a person looks away now and then (never mid-inspection)
  lapse -= DT; if (lapse <= 0 && !S.insp) { lapse = 40 + (S.rubs * 7) % 50; pause = 5; }
  if (E.inspectReady(S)) { E.inspect(S); note(`judge called at ${E.fmt(S.out)} out`); }
  // cheapest affordable, upgrades and plants alike; one purchase a second at most
  if (S.time - lastBuy >= 1 || !buys) {
    let best = null;
    for (const u of E.visible(S)) if (E.canBuy(S, u.id)) { const c = E.cost(S, u.id); if (!best || c < best.c) best = { c, go: () => E.buy(S, u.id), name: `${u.name} ${E.lvl(S, u.id) + 1}` }; }
    for (let i = 0; i < 5; i++) if (E.tierOpen(S, i) && S.cards >= E.tierCost(S, i)) { const c = E.tierCost(S, i); if (!best || c < best.c) best = { c, go: () => E.plant(S, i), name: `${E.TIERS[i].name} #${S.bought[i] + 1}` }; }
    if (best) { best.go(); bought(best.name); }
  }
  if (!oneSitting && sitT >= SIT) { const r = E.away(S, AWAY); sittings++; sitT = 0; note(`away 3 h: +${E.fmt(r.cards)} cards`, true); S.lastRub = -99; S.streak = 0; }
}
gaps.sort((a, b) => a - b);
if (!quiet) console.log(log.filter((l, i) => l.includes('==') || !/sprout|rack #|Kiosk #|shop #|centre #/.test(l) || i % 12 === 0).join('\n'));
console.log(`\n${S.choosing ? 'Gold' : 'NOT FINISHED'} at ${stamp()} played, ${sittings} sitting(s); ${buys} purchases, median gap ${gaps[gaps.length >> 1].toFixed(1)} s, p95 ${gaps[Math.floor(gaps.length * 0.95)].toFixed(0)} s, longest ${maxGap.toFixed(0)} s; rubs ${S.rubs}, best streak ${S.best}`);
console.log(`have ${S.have.map(n => E.fmt(n)).join(' / ')} · bought ${S.bought.join(' / ')} · upgrades ${Object.entries(S.up).map(([k, v]) => k + v).join(' ')}`);
