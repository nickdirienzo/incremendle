// Pacing sim: node public/return-to-sender/sim.mjs
// A reasonable player: a flick of the crank every ~1.3 s (which the flywheel turns into about a turn a second, a bit
// more once it's geared), pouring the cheapest thing they can afford, whether a new recipe or another casting.
import * as E from './economy.mjs';

const S = E.fresh(), dt = 0.1, log = [];
let last = 0, worst = 0;
const mm = t => `${String(Math.floor(t / 60)).padStart(2)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
while (!S.lv.moon && S.time < 7200) {
  S.time += dt;
  const manual = lvGear() ? 1.35 : 1.0;
  E.turn(S, (manual + E.mothRate(S)) * dt);
  if (!S.book) continue;
  const opts = E.RECIPES.filter(r => !E.maxed(S, r.id) && !E.blocked(S, r.id) && E.has(S, r.a) && E.has(S, r.b)).sort((x, y) => E.cost(S, x.id) - E.cost(S, y.id));
  const pick = opts[0];
  if (pick && S.light >= E.cost(S, pick.id) && S.time - last > 2) {
    const c = E.cost(S, pick.id), before = E.lure(S);
    E.pour(S, pick.id);
    const gap = S.time - last; worst = Math.max(worst, gap); last = S.time;
    log.push(`${mm(S.time)}  +${String(Math.round(gap)).padStart(3)}s  ${(pick.id + (pick.kind === 'tool' ? ' ' + S.lv[pick.id] : '')).padEnd(13)} ${String(c).padStart(5)}  lure ×${before.toFixed(1)}→×${E.lure(S).toFixed(1)}  ${E.perTurn(S).toFixed(1)}/turn  lamps ${E.lampsOut(S)}${pick.kind === 'lamp' ? '  ← lamp out' : ''}`);
  }
}
function lvGear() { return E.lv(S, 'gear'); }
console.log(log.join('\n'));
console.log(`\nMoon at ${mm(S.time)} · ${S.pours} pours · average gap ${(S.time / S.pours).toFixed(0)}s · longest ${Math.round(worst)}s · ${Math.round(S.total)} light smelted · ${Math.round(S.turns)} turns`);
