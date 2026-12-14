// Headless pacing sim: node public/tall-order/sim.mjs [seed] [quiet]
// A reasonable player: a drop every 1.3 s with a slightly unsteady hand, leaning the pile back against the tilt,
// packing up at the top of the ladder or when the lean looks bad, buying the cheapest thing going.
// Sittings: 30 minutes of play, three hours away (the kettles hum at half speed), repeat.
import * as E from './economy.mjs';

let seed = Number(process.argv[2]) || 7;
const quiet = process.argv.includes('quiet');
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
const SIGMA = 0.36, DROP = 1.3, PACK = 1.0, SIT = 30 * 60, AWAY = 3 * 3600;

const S = E.fresh();
const log = [], clock = t => `${String(Math.floor(t / 60)).padStart(3)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let lastBuy = 0, worstGap = 0, sittings = 1, sat = 0, buys = 0;
const note = (what, mark = '') => {
  const gap = S.time - lastBuy; if (gap > worstGap) worstGap = gap; lastBuy = S.time; buys++;
  log.push(`${clock(S.time)}  ${what}${gap > 75 ? `   (gap ${Math.round(gap)}s)` : ''}${mark ? '   ' + mark : ''}`);
};
const pass = dt => { E.tick(S, dt); S.time += dt; sat += dt; };

function shop() {
  for (let again = true; again;) {
    again = false;
    // pennies: cheapest affordable upgrade or one-off
    const opts = [];
    for (const id of E.UP_IDS) if (E.UP[id].open(S) && S.lv[id] < E.UP[id].max) opts.push([E.upCost(S, id), id, 'up']);
    for (const id of E.ONE_IDS) if (E.ONE[id].open(S) && !S.one[id]) opts.push([E.ONE[id].cost, id, 'one']);
    // keep the next toll in hand once a bridge is in reach
    const bridge = E.frontier(S).find(([x, y]) => E.tollOf(x, y));
    const hold = bridge ? E.tollOf(...bridge) : 0;
    if (bridge && S.pennies >= hold) { const r0 = E.region(S); E.reveal(S, ...bridge); note(`toll bridge (${hold}p)`, `=== over the bridge: region ${r0} -> ${E.region(S)} ===`); again = true; continue; }
    opts.sort((a, b) => a[0] - b[0]);
    const o = opts.find(o => S.pennies - o[0] >= 0 && (!bridge || o[0] <= 3 || S.pennies - o[0] >= 0 && rnd() < 0.5));
    if (o) {
      if (o[2] === 'up') { E.buyUp(S, o[1]); note(`${E.UP[o[1]].name} ${S.lv[o[1]]} (${o[0]}p)`); } else { E.buyOne(S, o[1]); note(`${E.ONE[o[1]].name} (${o[0]}p)${E.ONE[o[1]].real ? '' : ' silly'}`); }
      again = true; continue;
    }
    // noodles: the Entry first, then the cheapest square
    if (E.tierOpen(S) && !E.tierNeedsKind(S) && S.noodles >= E.TIERS[S.tier]) { const c = E.TIERS[S.tier]; E.buildTier(S); note(`ENTRY tier ${S.tier} (${c})`, '###'); again = true; continue; }
    const fr = E.frontier(S).filter(([x, y]) => !E.tollOf(x, y)).map(([x, y]) => [E.tileCost(S, x, y), x, y]).sort((a, b) => a[0] - b[0]);
    // saving for a tier: only walk when there's plenty over
    const saving = E.tierOpen(S) && !E.tierNeedsKind(S);
    if (fr.length && S.noodles >= fr[0][0] && (!saving || fr[0][0] < 200 || E.done(S))) {
      const [c, x, y] = fr[0], r = E.reveal(S, x, y);
      const what = r.kind > 0 ? `SPRING: ${E.KINDS[r.kind].name}` : { K: 'the tinker', C: 'the cobbler', I: 'an inn', T: 'Osbert', F: 'THE FAIR' }[r.type] || '';
      note(`square ${x},${y} d${E.depthOf(x, y)} (${c}) +${r.pennies}p ${what}`, r.type === 'F' ? '=== the fair ===' : '');
      again = true;
    }
  }
}

import fs from 'node:fs';
const dumps = (process.env.DUMP || '').split(',').filter(Boolean).map(Number);   // DUMP=600,2400 writes /tmp/tall/save-<secs>.json
let kind = 0, guard = 0;
while (!E.done(S) && guard++ < 2e6) {
  if (dumps.length && S.time >= dumps[0]) { const t = dumps.shift(); fs.writeFileSync(`/tmp/tall/save-${t}.json`, JSON.stringify({ ...S, at: Object.keys(S.rev).at(-1).split(',').map(Number) })); }
  if (sat >= SIT) {
    const g = E.offline(S, AWAY); sittings++; sat = 0;
    log.push(`------ away 3h: kettles made ${g ? g.made : 0}, kept ${g ? g.got : 0}; sitting ${sittings} ------`);
    shop();
  }
  const n = S.stack.length, L = E.lean(S), lim = E.limit(S);
  if (n >= E.maxHeight(S) || (n >= 3 && Math.abs(L) > lim * 0.72)) {
    E.pack(S); pass(PACK); shop(); continue;
  }
  kind = E.pickKind(S, rnd());
  const K = E.KINDS[kind], top = S.stack.at(-1);
  let want = E.tilt(S) - L / K.m * 0.8;                    // push back against the lean
  const c = top ? top.x : 0, reach = top ? 0.5 * (E.KINDS[top.k].w + K.w) / 2 : E.bowlHalf(S) * 0.5;
  want = Math.max(c - reach, Math.min(c + reach, want));
  want = Math.max(-E.SWING, Math.min(E.SWING, want));
  const r = E.drop(S, want + gauss() * SIGMA, kind);
  pass(DROP);
  if (r.what === 'topple') { log.push(`${clock(S.time)}    (toppled at ${r.n}, kept ${r.got})`); shop(); }
}
if (!quiet) console.log(log.join('\n'));
const pTotal = E.TILES.reduce((a, [x, y]) => a + (E.key(x, y) === E.key(...E.HOME) ? 0 : E.tilePennies(E.fresh(), x, y)), 3);
console.log(`\nfinished ${E.done(S)} in ${clock(S.time)} played, ${sittings} sittings, ${buys} purchases (avg gap ${(S.time / buys).toFixed(0)}s, worst ${Math.round(worstGap)}s)`);
console.log(`drops ${S.drops} packs ${S.packs} topples ${S.topples} best ${S.best} squares ${E.found(S)}/${E.LAND - 1} pennies left ${S.pennies} tips ${S.tips}; kingdom pennies (no lens) ${pTotal}, everything costs ${E.UP_TOTAL}; overate ${S.eaten}; kettles made ${S.kettled} of ${S.earned}`);
