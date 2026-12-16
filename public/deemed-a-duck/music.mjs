// Phase arrangements of Regulation 9(c) (slopwave r-271d1e0fd353), gamelan on synth voices in D Dorian
// (D E F G A B C), the same notes as the game's sound effects (scale('dorian', 62)).
// The 64-bar form (16 gongan: A A A A | B B B B' | A A A' A with sixteenth kotekan | B B A A) keeps its notes in every
// phase; phases change layers, tempo and filters, never key. Pass-level cycles of 2, 3, 5 and 7 passes (who plays,
// filters, kethuk level, where the octave shimmer falls) run against each other, so a phase repeats exactly only
// after many passes (a pass is about three minutes).
// The shimmer (game arrangement only): the balungan an octave up on a soft FM bell, like a gender, on some passes.
// The game calls createMusic(A, { song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  early: { name: 'Monday and Tuesday', bpm: 72 },     // gongs, balungan, kethuk; elaboration on some passes
  mid: { name: 'Wednesday and Thursday', bpm: 76 },   // + elaboration always, soft kendang
  late: { name: 'Friday and Saturday', bpm: 80 },     // fuller, brighter; shimmer on some passes
  sun: { name: 'Sunday', bpm: 84 },                   // everything, shimmer more often
  end: { name: 'Deemed a duck', bpm: 64 },            // slow: gongs, balungan, shimmer; no kendang
};

const BARS = 64;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// passes([[1, 64]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]];
const B_ONLY = [[1, 16], [33, 64]];        // silent except the B section (bars 17-32)
const DENSE_ONLY = [[1, 32], [49, 64]];    // silent except the kotekan section (bars 33-48)

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;

  // ===== TRIMS: per-layer and per-phase gains; rebalance after npm run mix -- deemed-a-duck. =====
  const G = { gong: 1, bal: 1, elab: 1, drum: 1, shim: 1, early: 1, mid: 1, late: 1, sun: 1, end: 0.95 };

  const gong = (g = 1) => low.mul(S.gain(g * G.gong));
  const bal = (f = 1, g = 1) => middle.lpf(cyc([2200, 1900, 2500, 2100, 2300], f)).mul(S.gain(g * G.bal));                 // 5
  const elab = (rests = passes(ALL), f = 1, g = 1) => high.lpf(cyc([5200, 4400, 5800, 4800, 5000, 4200, 5400], f))           // 7
    .mask(rests).mul(S.gain(g * G.elab));
  const kendang = (g = 1, rests = passes(ALL)) => S.stack(kick.lpf(260), snare.lpf(4200).pan(0.56)).mask(rests).mul(S.gain(g * G.drum));
  const kethuk = (g = 1) => hat.pan(0.66).mul(S.gain(cyc([1, 0.75, 0.9], g * G.drum)));                                       // 3
  const shimmer = (rests, g = 1) => middle.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 24 }))
    .s('sine').fm(1.4).fmh(3.5).decay(0.6).sustain(0).release(0.5).mask(rests).lpf(4200).pan(0.3).room(0.7).roomsize(4)
    .mul(S.gain(0.5 * g * G.shim));

  const build = key => {
    if (key === 'early') return [
      gong(1), bal(0.9), kethuk(0.8),
      elab(passes(NONE, ALL, [[1, 32]]), 0.85, 0.85),                                                                          // 3
    ];
    if (key === 'mid') return [
      gong(1), bal(1), kethuk(0.9), elab(passes(ALL), 0.95),
      kendang(0.75, passes([[1, 16]], ALL)),                                                                                   // 2
    ];
    if (key === 'late') return [
      gong(1.05), bal(1.05), kethuk(1), elab(passes(ALL), 1.05, 1.05), kendang(0.95),
      shimmer(passes(NONE, B_ONLY, NONE, DENSE_ONLY, NONE), 0.9),                                                              // 5
    ];
    if (key === 'sun') return [
      gong(1.05), bal(1.1, 1.05), kethuk(1.05), elab(passes(ALL), 1.1, 1.1), kendang(1),
      shimmer(passes(B_ONLY, ALL, DENSE_ONLY), 1),                                                                             // 3
    ];
    // end: slow and still; the Desk is closed.
    return [
      gong(1.1), bal(0.8, 0.85),
      shimmer(passes(ALL, [[1, 16], [49, 64]]), 1.1),                                                                          // 2
      elab(passes(NONE, [[1, 32], [49, 64]], NONE), 0.7, 0.5),                                                                // 3
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'early';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
