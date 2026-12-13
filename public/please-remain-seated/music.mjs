// Phase arrangements of Every Last One (slopwave r-458e73d3b01f), a slow, reverby surf instrumental in A Lydian
// (A B C# D# E F# G#), the same notes as the game's sound effects (scale('lydian', 57)).
// The 64-bar form (Intro | A | A' | B tremolo | A'' | C low riff | B' | Out) keeps its notes in every phase; phases
// change layers, tempo and filters, never key. Pass-level cycles of 2, 3, 4 and 5 passes (who plays, lead filter,
// hat level, where the octave doubling falls) run against each other, so a phase repeats exactly only after many passes.
//
// Voices: gm_electric_guitar_clean (lead with a long room, and the chops), gm_electric_bass_pick doubled by a quiet
// sine, the session's sine kick, noise snare (exactly on beats 2 and 4) and eighth-note noise hat.
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  green: { name: 'The Green, Church End', bpm: 124 },       // bass, hat, the lead every other pass
  market: { name: 'Market Row, The Allotments', bpm: 130 }, // + kick, backbeat, chops
  heights: { name: 'Upper Fallow, The Heights', bpm: 136 }, // brighter, tremolo doubled an octave up some passes
  sign: { name: 'Past the Sign', bpm: 142 },                // everything
  last: { name: 'One small moon', bpm: 96 },                // slow bass, the lead far back
  end: { name: 'Left where it was', bpm: 108 },             // slow and warm
};

const BARS = 64;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// passes([[1, 64]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]];

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;

  // ===== TRIMS: per-layer and per-phase gains; rebalance here after npm run mix -- please-remain-seated. =====
  const G = {
    bass: 1, chops: 1, lead: 1, perc: 1,
    green: 1.08, market: 0.94, heights: 0.89, sign: 0.86, last: 1.0, end: 1.1,   // measured; 'last' sits about 2 dB under on purpose
  };

  const bass = (f = 1) => S.stack(
    low.s('gm_electric_bass_pick').attack(0.004).decay(0.2).sustain(0.8).release(0.08).lpf(700 * f).mul(S.gain(1.5 * G.bass)),
    low.s('sine').attack(0.01).decay(0.2).sustain(0.4).release(0.08).lpf(240).mul(S.gain(0.35 * G.bass)),
  );
  const chops = (f = 1) => middle.s('gm_electric_guitar_clean').attack(0.003).decay(0.1).sustain(0.5).release(0.05)
    .lpf(cyc([1500, 1300, 1700, 1400], f)).pan(0.36).room(0.3).mul(S.gain(1.2 * G.chops));                        // 4
  const lead = (rests = passes(ALL), f = 1, room = 0.6) => high.s('gm_electric_guitar_clean').attack(0.003).decay(0.3).sustain(0.8).release(0.2)
    .lpf(cyc([2600, 2200, 2900], f)).pan(0.6).room(room).roomsize(4).mask(rests).mul(S.gain(1.5 * G.lead));        // 3
  // The tremolo sections (bars 25-32 and 49-56) an octave up, thin and far back.
  const shimmer = rests => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('gm_electric_guitar_clean').attack(0.003).decay(0.2).sustain(0.6).release(0.15)
    .mask(rests).lpf(3400).pan(0.74).room(0.7).roomsize(4).mul(S.gain(0.5 * G.lead));
  const kickV = (g = 1) => kick.lpf(240).mul(S.gain(0.8 * g * G.perc));
  const snareV = (g = 1) => snare.hpf(900).lpf(3600).pan(0.56).room(0.3).mul(S.gain(0.8 * g * G.perc));
  const hatV = (g = 1) => hat.hpf(6500).pan(0.66).mul(S.gain(cyc([1, 0.8, 0.92, 0.72, 0.86], g * G.perc)));       // 5
  const TREM_ONLY = [[1, 24], [33, 48], [57, 64]];

  const build = key => {
    if (key === 'green') return [
      bass(0.9), hatV(0.7),
      lead(passes(NONE, [[25, 32], [49, 56]]), 0.85),                                                              // 2
      chops(0.85).mask(passes(NONE, NONE, [[1, 40]])),                                                             // 3
    ];
    if (key === 'market') return [
      bass(1), chops(1), kickV(0.8), snareV(0.8).mask(passes(ALL, [[1, 8]])), hatV(0.9),                           // 2
      lead(passes(ALL, [[41, 48]], NONE, [[1, 24]], ALL), 0.95),                                                   // 5
    ];
    if (key === 'heights') return [
      bass(1), chops(1.05), kickV(1), snareV(1), hatV(1.05),
      lead(passes(ALL, [[25, 32]], ALL, [[9, 24]]), 1.05),                                                         // 4
      shimmer(passes(TREM_ONLY, NONE, TREM_ONLY)),                                                                 // 3
    ];
    if (key === 'sign') return [
      bass(1.05), chops(1.15), kickV(1.1), snareV(1.1), hatV(1.2),
      lead(passes(ALL, ALL, [[41, 48]]), 1.12),                                                                    // 3
      shimmer(passes(TREM_ONLY, NONE)),                                                                            // 2
    ];
    if (key === 'last') return [
      bass(0.7).mask(passes([[25, 32]], ALL, ALL)),                                                                // 3
      lead(passes([[1, 8], [25, 32], [49, 56]], [[33, 64]]), 0.7, 0.85),                                           // 2
    ];
    // end: slow and warm
    return [
      bass(0.85), chops(0.8).mul(S.gain(0.7)), hatV(0.4),
      lead(passes(ALL, [[25, 32]]), 0.85, 0.7),
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'green';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
