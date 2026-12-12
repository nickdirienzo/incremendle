// Phase arrangements of Operators Are Standing By (slopwave r-988598259d04), a quiet 3 a.m. house-band polka in
// C major (C D E F G A B), the same notes as the game's sound effects (scale('major', 60)).
// The 64-bar form (Intro | A | A' | B | A'' | C | B' | Out) keeps its notes in every phase; phases change layers,
// tempo and filters, never key. Pass-level cycles of 2, 3, 4, 5 and 7 passes (who takes the tune, chord tone,
// hat level, pad voicing) run against each other, so a phase's texture repeats exactly only after many passes.
//
// Voices: gm_tuba (doubled by a quiet sine) on the beats, gm_accordion off-beat chords, gm_accordion and
// gm_clarinet sharing the session's tune, held accordion chords in the ending, the session's sine kick,
// noise snare (exactly on beats 2 and 4) and off-beat noise hat.
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  late: { name: 'Channels 1-3', bpm: 98 },         // tuba, chords, hat; the tune every other pass
  syndicated: { name: 'Channels 4-8', bpm: 102 },  // + kick and backbeat, the accordion tune most passes
  prime: { name: 'Channels 9-13', bpm: 106 },      // + clarinet sharing the tune, fuller drums
  valley: { name: 'Channels 14-16', bpm: 112 },    // everything, brighter
  end: { name: 'The Big Reveal', bpm: 84 },        // slow and warm: held chords, tuba, clarinet tune
};

const BARS = 64;
const A_C = ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C'];
const A2_C = ['C', 'C', 'F', 'F', 'G7', 'G7', 'C', 'C'];
const B_C = ['F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'G7'];
const C_C = ['Am', 'Dm', 'G7', 'C', 'Am', 'Dm', 'G7', 'G7'];
const CHORDS = [...A_C, ...A_C, ...A2_C, ...B_C, ...A_C, ...C_C, ...B_C, ...A2_C];
// Held voicings, all in C major.
const HELD = { C: 'e3,g3,c4,e4', G7: 'f3,g3,b3,d4', F: 'f3,a3,c4,f4', Am: 'e3,a3,c4,e4', Dm: 'f3,a3,d4,f4' };
const HELD_HI = { C: 'g3,c4,e4,g4', G7: 'g3,b3,d4,f4', F: 'a3,c4,f4,a4', Am: 'a3,c4,e4,a4', Dm: 'a3,d4,f4,a4' };

const perBar = list => '<' + list.join(' ') + '>';
const bars = f => Array.from({ length: BARS }, (_, i) => f(i));
// passes([[1, 64]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]];

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;

  // ===== TRIMS: per-layer and per-phase gains; rebalance here after npm run mix -- partly-famous. =====
  const G = {
    tuba: 1, chords: 1, tune: 1, clar: 1, pad: 1, perc: 1,              // layers
    late: 2.55, syndicated: 2.4, prime: 2.4, valley: 2.45, end: 1.9,       // phases
  };

  const smp = (p, name, release) => p.s(name).attack(0.005).decay(0.05).sustain(1).release(release);
  const tuba = (f = 1) => S.stack(
    smp(low, 'gm_tuba', 0.1).lpf(900 * f).mul(S.gain(1.6 * G.tuba)),
    low.s('sine').attack(0.01).decay(0.2).sustain(0.5).release(0.1).lpf(260).mul(S.gain(0.4 * G.tuba)),
  );
  const chords = (f = 1) => smp(middle, 'gm_accordion', 0.06).legato(0.9)
    .lpf(cyc([2600, 2200, 3000, 2400], f)).pan(0.4).room(0.25).mul(S.gain(1.5 * G.chords));                     // 4
  const tune = (rests = passes(ALL), f = 1) => smp(high, 'gm_accordion', 0.12).legato(1.05).lpf(3000 * f).pan(0.6).room(0.35)
    .mask(rests).mul(S.gain(1.3 * G.tune));
  const clar = (rests = passes(ALL), f = 1) => high.s('gm_clarinet').attack(0.02).decay(0.1).sustain(0.9).release(0.15)
    .lpf(2400 * f).pan(0.52).room(0.4).mask(rests).mul(S.gain(1.1 * G.clar));
  // held accordion chords; the voicing alternates low, high, low over three passes                              // 3
  const pad = (g = 1, hold = 0.2) => S.note(perBar([HELD, HELD_HI, HELD].flatMap(v => bars(i => `[${v[CHORDS[i]]}]`))))
    .s('gm_accordion').attack(hold).decay(0.3).sustain(0.7).release(0.4).legato(0.92).gain(0.12).lpf(1400).pan(0.48).room(0.45)
    .mul(S.gain(g * G.pad));
  const kickV = (g = 1) => kick.lpf(240).mul(S.gain(0.8 * g * G.perc));
  const snareV = (g = 1) => snare.hpf(900).lpf(3600).pan(0.56).room(0.2).mul(S.gain(0.7 * g * G.perc));
  const hatV = (g = 1) => hat.hpf(6000).pan(0.66).mul(S.gain(cyc([1, 0.8, 0.92, 0.72, 0.86], g * G.perc)));      // 5

  const build = key => {
    if (key === 'late') return [
      tuba(0.9), chords(0.85), hatV(0.7),
      tune(passes(NONE, [[25, 32], [49, 56]]), 0.85),                                                            // 2
    ];
    if (key === 'syndicated') return [
      tuba(1), chords(1), kickV(0.8), snareV(0.8), hatV(0.9),
      tune(passes(ALL, [[25, 32], [49, 56]], NONE, [[1, 24]], ALL), 0.95),                                       // 5
    ];
    if (key === 'prime') return [
      tuba(1), chords(1.05), kickV(1), snareV(1), hatV(1.1),
      tune(passes(ALL, [[25, 56]], NONE, [[9, 24]], ALL, [[41, 64]], ALL)),                                      // 7
      clar(passes(NONE, [[1, 24], [57, 64]], ALL)),                                                              // 3
    ];
    if (key === 'valley') return [
      tuba(1.05), chords(1.15), kickV(1.1), snareV(1.1), hatV(1.25),
      tune(passes(ALL, ALL, [[41, 48]]), 1.1),                                                                   // 3
      clar(passes([[1, 24]], ALL, [[25, 32]], ALL), 1.1),                                                        // 4
    ];
    // end: slow and warm
    return [
      tuba(0.85), hatV(0.4), pad(1.5, 0.3),
      clar(passes(ALL), 0.9), tune(passes([[1, 32]], NONE), 0.8),
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'late';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
