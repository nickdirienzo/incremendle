// Phase arrangements of One Note All Day (slopwave r-05f41bb74ad9), gentle synthwave in E Phrygian (E F G A B C D),
// the same notes as the game's sound effects (scale('phrygian', 52)).
// The 64-bar form (Intro | A | A' | B long notes | A'' | C calls and answers | B' | Out) keeps its notes in every
// phase; phases change layers, tempo and filters, never key. Pass-level cycles of 2, 3, 4, 5 and 7 passes (who plays,
// filters, hat level, where the octave doubling falls) run against each other, so a phase repeats exactly only after
// many passes (a pass is about three minutes).
//
// The hum: a soft drone on E3 (Tilda's one note, the sound effects' root) with a faint E2 under it sits beneath every
// phase except `end`, where it has stopped. It is the one layer that deliberately holds across the loop seam.
// Voices are synths only (no samples, no soundfonts): triangle bass and arpeggio, sawtooth lead, sine/triangle
// drone, low-passed sawtooth pad, sine kick, noise snare (exactly on beats 2 and 4) and eighth-note noise hat.
// The game calls createMusic(A, { song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  south: { name: 'The south meadows', bpm: 88 },   // drone, bass, arp, light hat; the lead on some passes
  north: { name: 'Past the first bridge', bpm: 92 }, // + kick, backbeat, pad; the lead more often
  east: { name: 'The road to the fair', bpm: 96 },  // fullest, brighter
  entry: { name: 'The Stacking', bpm: 98 },         // everything; long notes doubled an octave up on some passes
  end: { name: 'Full', bpm: 84 },                   // slow and warm; no drone
};

const BARS = 64;
// One chord per bar (harmony.json), as pad triads.
const PAD = { Em: '[g3,b3,e4]', F: '[a3,c4,f4]', G: '[g3,b3,d4]', Am: '[a3,c4,e4]', C: '[g3,c4,e4]', Dm: '[a3,d4,f4]' };
const CHORDS = ('Em Em F F Em Em F Em Em Em F F Em Em Dm Em Em Em F F Am G F Em C C G G Am Am F F ' +
  'Em Em F F Em Em Dm Em Dm Dm Em Em F G F Em C C G G Am G F F Em Em F F Am G F Em').split(' ');
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// passes([[1, 64]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]];
const LONG_ONLY = [[1, 24], [33, 48], [57, 64]];   // everything but the two long-note sections (25-32, 49-56)

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;

  // ===== TRIMS: per-layer and per-phase gains; rebalance here after npm run mix -- tall-order. =====
  const G = {
    drone: 1, pad: 1, bass: 1, arp: 1, lead: 1, perc: 1,
    south: 1, north: 1.08, east: 0.9, entry: 0.95, end: 1.3,   // from phase-levels.json; final balance with npm run mix
  };

  // The hum. Four-bar notes with slow attack and release so they breathe into each other; never retuned.
  const hum = (n, s) => S.note(n).s(s).slow(4).attack(1.2).release(2.2).pan(0.5).room(0.4);
  const drone = (g = 1) => S.stack(
    hum('e3', 'triangle').lpf(cyc([520, 600, 480, 560, 500])).gain(0.028 * g * G.drone),                           // 5
    hum('e3', 'sine').gain(0.02 * g * G.drone),
    hum('e2', 'sine').gain(0.009 * g * G.drone),
  );
  // Pad: one triad per bar; bar 64 is left empty so the seam stays thin.
  const pad = (g = 1, f = 1) => S.note('<' + CHORDS.map((c, i) => i === BARS - 1 ? '~' : PAD[c]).join(' ') + '>')
    .s('sawtooth').lpf(cyc([760, 900, 680, 840], f)).attack(0.5).decay(0.6).sustain(0.8).release(0.9)             // 4
    .pan(0.44).room(0.6).roomsize(4).gain(0.03 * g * G.pad);
  const bass = (f = 1, g = 1) => low.lpf(620 * f).mul(S.gain(g * G.bass));
  const arp = (f = 1, g = 1) => middle.lpf(cyc([2600, 2100, 2900, 2300, 2500, 2000, 2700], f))                    // 7
    .mul(S.gain(g * G.arp));
  const lead = (rests = passes(ALL), f = 1, room = 0.7) => high.lpf(cyc([2700, 2300, 3000], f))                   // 3
    .room(room).roomsize(4).mask(rests).mul(S.gain(G.lead));
  // The long-note sections (bars 25-32 and 49-56) an octave up, thin and far back.
  const shimmer = rests => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('triangle').mask(rests).lpf(3600).pan(0.72).room(0.8).roomsize(4).mul(S.gain(0.4 * G.lead));
  const kickV = (g = 1) => kick.lpf(240).mul(S.gain(g * G.perc));
  const snareV = (g = 1) => snare.lpf(4200).pan(0.56).room(0.35).mul(S.gain(g * G.perc));
  const hatV = (g = 1) => hat.pan(0.66).mul(S.gain(cyc([1, 0.8, 0.92, 0.72, 0.86], g * G.perc)));                 // 5

  const build = key => {
    if (key === 'south') return [
      drone(1), bass(0.9), arp(0.85), hatV(0.6),
      lead(passes(NONE, [[25, 32], [41, 56]], [[1, 32]]), 0.85),                                                  // 3
      pad(0.7, 0.85).mask(passes(NONE, [[1, 24], [33, 64]])),                                                     // 2
    ];
    if (key === 'north') return [
      drone(1), bass(1), arp(0.95), pad(1), kickV(0.8), snareV(0.75).mask(passes(ALL, [[1, 8]])), hatV(0.85),     // 2
      lead(passes(ALL, [[41, 48]], NONE, [[1, 24]], ALL), 0.95),                                                  // 5
    ];
    if (key === 'east') return [
      drone(0.9), bass(1.05), arp(1.1, 1.05), pad(1.05, 1.15), kickV(1), snareV(0.95), hatV(1.05),
      lead(passes(ALL, [[25, 32]], ALL, [[9, 24]]), 1.08),                                                        // 4
      shimmer(passes(NONE, LONG_ONLY, NONE)),                                                                     // 3
    ];
    if (key === 'entry') return [
      drone(1), bass(1.05), arp(1.15, 1.1), pad(1.15, 1.2), kickV(1.05), snareV(1), hatV(1.15),
      lead(passes(ALL, ALL, [[41, 48]]), 1.1),                                                                    // 3
      shimmer(passes(LONG_ONLY, NONE)),                                                                           // 2
    ];
    // end: slow and warm. No drone: the hum has stopped.
    return [
      bass(0.8, 0.8), pad(1.5, 0.9),
      lead(passes(ALL, [[41, 48]], ALL), 0.8, 0.85),                                                              // 3
      arp(0.7, 0.45).mask(passes(NONE, ALL)),                                                                     // 2
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'south';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
