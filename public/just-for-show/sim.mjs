// Pacing sim: node public/just-for-show/sim.mjs [--quiet] [--one]
// A reasonable player: one decision every 1.3 s (where to float: carry a pickle by hand, possess the best cluster of
// stations, cover a shower, bask in a sunbeam), buys the cheapest affordable thing, and re-lays the tent as a row
// snake (belt rows with station rows between, lowest tier first along the belt) whenever a part or plot arrives.
// Sittings: 30 minutes of play, three hours away with offline progress, repeat (--one plays straight through).
import * as E from './economy.mjs';

const quiet = process.argv.includes('--quiet'), one = process.argv.includes('--one');
let dumpAt = +(process.argv.find(a => a.startsWith('--dump=')) || '').slice(7) || 0;   // --dump=33 prints the save at 33 minutes to stderr
let seed = 11; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const S = E.fresh(); S.started = true;

// ---- layout planner ----
function configs(p) {
  const out = [];
  for (let w = 3; w <= p.w; w++) {
    // one row: barrel, belts, plate along row 0; stations beneath
    { const belts = [], slots = []; for (let c = 1; c <= w - 2; c++) { belts.push([c, 0, 0]); slots.push([c, 1, 1]); }
      out.push({ belts, slots, barrel: [[0, 0, 0]], plate: [w - 1, 0], lvl: 1 }); }
    if (p.h < 3) continue;
    // two belt rows
    { const belts = [], slots = [];
      for (let c = 1; c <= w - 2; c++) belts.push([c, 0, 0]);
      belts.push([w - 1, 0, 1], [w - 1, 1, 1]);
      for (let c = w - 1; c >= 1; c--) belts.push([c, 2, 2]);
      for (let c = 2; c <= w - 2; c++) slots.push([c, 1, c === w - 2 ? 3 : 2]);
      if (p.h >= 4) for (let c = w - 1; c >= 1; c--) slots.push([c, 3, 1]);
      out.push({ belts, slots, barrel: [[0, 0, 0], [1, 1, 3]], plate: [0, 2], lvl: 2, alt: [1, 1, 2] }); }
    if (p.h < 5) continue;
    { const belts = [], slots = [];
      for (let c = 1; c <= w - 2; c++) belts.push([c, 0, 0]);
      belts.push([w - 1, 0, 1], [w - 1, 1, 1]);
      for (let c = w - 1; c >= 1; c--) belts.push([c, 2, 2]);
      belts.push([0, 2, 1], [0, 3, 1]);
      for (let c = 0; c <= w - 2; c++) belts.push([c, 4, 0]);
      for (let c = 2; c <= w - 2; c++) slots.push([c, 1, c === w - 2 ? 3 : 2]);
      for (let c = w - 1; c >= 1; c--) slots.push([c, 3, c === w - 1 ? 1 : c === 1 ? 3 : 2]);
      slots.push([0, 1, 1]);
      out.push({ belts, slots, barrel: [[0, 0, 0], [1, 1, 3]], plate: [w - 1, 4], lvl: 3, alt: [1, 1, 2] }); }
  }
  return out.sort((a, b) => a.belts.length - b.belts.length);
}
const maxBelts = () => Math.max(...configs(E.plot(S)).map(c => c.belts.length));
function layout() {
  const p = E.plot(S), have = E.owned(S, 'belt');
  const fits = configs(p).filter(c => c.belts.length <= have);
  if (!fits.length) return;   // by hand for now
  const cfg = fits[fits.length - 1];
  S.grid = {}; S.items = []; S.taps = {}; S.carry = null;
  const two = E.owned(S, 'barrel') > 1 && cfg.barrel.length > 1;
  cfg.barrel.slice(0, two ? 2 : 1).forEach(([c, r, d]) => E.place(S, 'barrel', c, r, d));
  E.place(S, 'plate', ...cfg.plate);
  for (const [c, r, d] of cfg.belts) E.place(S, 'belt', c, r, d);
  let slots = cfg.slots.slice(); if (!two && cfg.alt) slots.unshift(cfg.alt);
  const stations = []; for (const t of E.STN_IDS) for (let i = 0; i < E.owned(S, t); i++) stations.push(t);
  while (slots.length > stations.length) { const m = Math.min(...slots.map(s => s[2])); slots.splice(slots.findIndex(s => s[2] === m), 1); }
  slots.forEach(([c, r], i) => { if (stations[i]) E.place(S, stations[i], c, r); });
}
function bestHaunt() {
  const p = E.plot(S); let best = [S.g.c, S.g.r], bv = -1;
  for (let c = 0; c < p.w; c++) for (let r = 0; r < p.h; r++) {
    let v = 0;
    for (const k of Object.keys(S.grid)) { const x = S.grid[k]; if (!E.STN[x.t]) continue; const [sc, sr] = k.split(',').map(Number);
      if (Math.max(Math.abs(sc - c), Math.abs(sr - r)) > E.reach(S)) continue;
      v += E.STN[x.t].val * E.DIRS.filter(([dx, dy]) => (S.grid[E.cell(sc + dx, sr + dy)] || {}).t === 'belt').length; }
    if (v > bv) { bv = v; best = [c, r]; }
  }
  return best;
}
let hand = 0;
function decide() {
  const e = S.wx.ev, r = E.rates(S);
  if (e && e.k === 'sun' && e.warn <= 0) return E.ghostTo(S, e.c, e.r);
  if (!r.lines) {   // carry by hand: barrel, past the station, plate
    const find = t => { const k = Object.keys(S.grid).find(k => S.grid[k].t === t); return k ? k.split(',').map(Number) : null; };
    const stops = [find('barrel'), find('mayo'), find('plate')].filter(Boolean);
    if (!S.carry) hand = 0;
    const [c, rr] = stops[Math.min(hand, stops.length - 1)]; E.ghostTo(S, c, rr); if (S.carry) hand = Math.min(hand + 1, stops.length - 1);
    return;
  }
  if (e && e.k === 'rain') return E.ghostTo(S, e.c + Math.floor(e.w / 2), e.r + Math.floor(e.h / 2));
  E.ghostTo(S, ...bestHaunt());
}
const want = id => id !== 'belt' || E.owned(S, 'belt') < maxBelts();

const dt = 0.1; let t = 0, act = 0, lastBuy = 0, maxGap = 0, sit = 1, sitT = 0, away = 0;
const log = [], gaps = [];
layout();
while (!E.done(S) && t < 4 * 3600) {
  const evs = E.step(S, dt, rng); t += dt; act += dt; sitT += dt; S.time += dt;
  for (const ev of evs) {
    if (ev.type === 'mile') { log.push(`${(t / 60).toFixed(1)}m  ── ${Math.floor(S.votes)} votes: milestone ${ev.i + 1} (plot ${E.plot(S).w}×${E.plot(S).h})`); layout(); }
    if (ev.type === 'storm') log.push(`${(t / 60).toFixed(1)}m  ══ majority: the storm breaks, the game plays itself out`);
  }
  E.reveal(S);
  if (act >= 1.3) { act = 0; decide(); }
  if (dumpAt && t >= dumpAt * 60) { dumpAt = 0; console.error(JSON.stringify(S)); }
  if (S.storm == null) {
    const opts = E.visible(S).filter(u => E.canBuy(S, u.id) && want(u.id)).sort((a, b) => E.cost(S, a.id) - E.cost(S, b.id));
    if (opts.length) {
      const u = opts[0], c = E.cost(S, u.id); E.buy(S, u.id);
      if (u.part) layout();
      const g = t - lastBuy; gaps.push(g); maxGap = Math.max(maxGap, g);
      const r = E.rates(S);
      log.push(`${(t / 60).toFixed(1)}m  +${g.toFixed(0)}s  ${u.name} #${E.lv(S, u.id)} (${c} ${u.cur})  pk ${Math.floor(S.pk)} fans ${Math.floor(S.fans)} votes ${Math.floor(S.votes)} · ${r.pps.toFixed(2)} pk/s flair ${r.flair.toFixed(1)} fans ${S.fr.toFixed(2)}/s votes ${(E.votesPerSec(S) * 60).toFixed(1)}/min`);
      lastBuy = t;
    }
  }
  if (!one && sitT >= 1800 && S.storm == null) {
    const o = E.offline(S, 3 * 3600); sit++; sitT = 0; away += 3;
    log.push(`${(t / 60).toFixed(1)}m  ~~ sitting ${sit} after 3 h away: +${o.pk} pickles, +${Math.floor(o.fans)} fans, +${o.votes.toFixed(1)} votes`);
  }
}
if (!quiet) console.log(log.join('\n'));
gaps.sort((a, b) => a - b);
console.log(`\nDONE at ${(t / 60).toFixed(1)} min played · ${sit} sitting(s), ${away} h away · purchases ${gaps.length} · median gap ${(gaps[gaps.length >> 1] || 0).toFixed(0)}s · longest ${maxGap.toFixed(0)}s · over 60s: ${gaps.filter(g => g > 60).length}`);
console.log(`pr ${S.pr.toFixed(2)} vs ${E.rates(S).pps.toFixed(2)} · delivered ${S.delivered} washed ${S.washed} suns ${S.suns} best flair ${S.best.toFixed(1)} unbought: ${E.visible(S).map(u => u.id + ':' + E.lv(S, u.id)).join(' ') || 'none'}`);
