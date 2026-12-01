// Pacing sim: node public/no-stone-unturned/sim.mjs [sitting minutes] [away hours] [-v]
// A reasonable player: traces a rune every 1.3 s or so (fetching where there are pebbles, parting the nearest fret
// when the coves are stripped), buys the cheapest affordable thing (upgrade or cairn), keeps the Rota ranked by how
// much each cove holds with the fret on the last line, and plays in sittings with offline progress in between.
import * as E from './economy.mjs';
const args = process.argv.slice(2).filter(a => a !== '-v'), V = process.argv.includes('-v');
const SIT = (+args[0] || 30) * 60, AWAY = (+args[1] || 3) * 3600;
const S = E.fresh();
const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const dt = 0.1;
let played = 0, sitT = 0, sittings = 1, traceT = 0, lastBuy = 0, buyT = 0;
const buys = [], gaps = [], reveals = [];
function rota() {
  const coves = E.PANES.filter(p => S.rev[p.i]).sort((a, b) => E.rich(b.i) - E.rich(a.i) || E.cap(S, b.i) - E.cap(S, a.i)).map(p => p.i);
  const fr = E.frontiers(S).sort((a, b) => (E.fretOf(a) - S.fret[a]) - (E.fretOf(b) - S.fret[b]));
  const L = E.lines(S); if (!L) return;
  const want = fr.length ? [...coves.slice(0, L - 1), fr[0]] : coves.slice(0, L);
  if (want.join() !== S.rota.join()) { S.rota = want; for (const b of S.birds) { b.line = -1; if (b.act !== 'walk') b.act = 'idle'; else b.act = 'idle'; } }
}
function beryl() {
  const pb = E.berylPull(S);
  let best = -1;
  for (let i = 0; i < E.N; i++) if (S.rev[i] && S.stock[i] >= Math.min(pb, 2) && (best < 0 || S.stock[i] > S.stock[best])) best = i;
  const fr = E.frontiers(S).sort((a, b) => (E.fretOf(a) - S.fret[a]) - (E.fretOf(b) - S.fret[b]));
  let target = best;
  if (best < 0 || (fr.length && S.stock[best] < pb && played % 60 < 40)) target = fr.length ? fr[0] : (best < 0 ? S.sel : best);
  if (target < 0) target = E.START;
  if (target !== S.sel) { S.sel = target; traceT += 0.6; }
  const r = E.berylCast(S);
  if (r.revealed) { reveals.push([played, E.PANES[r.i].name, E.revealed(S)]); rota(); }
}
function shop() {
  let best = null, bc = Infinity;
  for (const u of E.UPGRADES) if (E.shown(S, u) && !E.maxed(S, u)) { const c = E.cost(S, u); if (c < bc) { bc = c; best = () => E.buy(S, u) && u.name + (u.kind === 'lvl' ? ' ' + S.up[u.id] : ''); } }
  if (E.revealed(S) >= 2) for (let i = 0; i < E.N; i++) if (S.rev[i] && S.cairn[i] < E.CAIRN_MAX) { const c = E.cairnCost(S, i); if (c < bc) { bc = c; best = () => E.buyCairn(S, i) && `cairn ${S.cairn[i]} @ ${E.PANES[i].name}`; } }
  if (best && S.peb >= bc) { const name = best(); buys.push([played, name, bc, E.revealed(S)]); gaps.push(played - lastBuy); lastBuy = played; rota(); return true; }
  return false;
}
let guard = 0, marks = {};
while (!S.tally && played < 20 * 3600) {
  const ev = [];
  E.step(S, dt, ev); played += dt; sitT += dt;
  for (const e of ev) if (e.revealed) { reveals.push([played, E.PANES[e.i].name, E.revealed(S)]); rota(); }
  traceT -= dt;
  if (traceT <= 0) { traceT += 0.75 + 0.18 * E.rune(S).nodes.length; beryl(); }
  buyT -= dt; if (buyT <= 0) { buyT = 1; shop(); }
  const ph = E.phaseOf(S); if (!marks[ph]) marks[ph] = played;
  if (sitT >= SIT && !S.tally) { const o = E.offline(S, AWAY); sitT = 0; sittings++; if (V) console.log(`--- sitting ${sittings} at ${mm(played)}: away ${AWAY / 3600}h, +${o.fetched} fetched, tide took ${o.lost}, net ${o.net}, panes ${o.panes.length}`); for (const i of o.panes) reveals.push([played, E.PANES[i].name + ' (away)', E.revealed(S)]); rota(); }
}
if (V) { let li = 0; for (const b of buys) { while (li < reveals.length && reveals[li][0] <= b[0]) { console.log(`        ${mm(reveals[li][0])}  ~ pane ${reveals[li][2]}: ${reveals[li][1]}`); li++; } console.log(`${mm(b[0])}  ${b[1]} (${b[2]})  [peb ${Math.floor(S.peb)}]`); } }
gaps.sort((a, b) => a - b);
console.log(`finished ${S.tally} at ${mm(played)} played, ${sittings} sittings; buys ${buys.length}; median gap ${gaps[gaps.length >> 1]?.toFixed(0)}s, p90 ${gaps[Math.floor(gaps.length * 0.9)]?.toFixed(0)}s, max ${gaps.at(-1)?.toFixed(0)}s`);
console.log('phases', Object.entries(marks).map(([k, v]) => `${k} ${mm(v)}`).join(', '));
console.log(`at end: strand ${Math.floor(S.peb)}, Portia ${Math.floor(S.portia)}, tide takes ${E.tideTake(S)}, lost ${S.lost}, fetched ${S.fetched}, casts ${S.casts}, birds ${S.birds.length}`);
console.log('unbought:', E.UPGRADES.filter(u => !E.maxed(S, u)).map(u => u.id + ':' + E.lv(S, u.id)).join(' '), 'cairns', S.cairn.reduce((a, b) => a + b, 0), '/', E.N * E.CAIRN_MAX);
const per = {}; for (const b of buys) { const k = Math.floor(b[0] / 600); per[k] = (per[k] || 0) + 1; }
console.log('buys per 10 min:', Object.values(per).join(' '));
const rv = {}; for (const r of reveals) rv[Math.floor(r[0] / 600)] = r[2]; console.log('panes by 10 min:', Object.values(rv).join(' '));
