// Phase arrangements of Hold Music for Houseplants (slopwave r-d60c2e7cff2b), a quiet mall-muzak bossa nova in
// A harmonic minor (A B C D E F G#), the same notes as the game's sound effects (scale('harmonic minor', 57)).
// The 64-bar form (Intro | A | A' | B | A'' | C | B' | Out) keeps its notes in every phase; phases change layers,
// tempo and filters, never key. Pass-level cycles of 3, 4, 5 and 7 passes (which voice takes the tune, guitar tone,
// shaker level, pad voicing) run against each other, so a phase's texture repeats exactly only after hundreds of passes.
//
// Voices: gm_acoustic_guitar_nylon comping the session's two-bar bossa pattern, gm_acoustic_bass doubled by a quiet
// sine, gm_vibraphone and gm_flute sharing the session's lead, gm_epiano1 held chords, the session's sine kick,
// noise cross-stick (exactly on beats 2 and 4) and noise shaker.
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  shop: { name: 'Small units', bpm: 116 },      // guitar, bass, soft shaker; vibes one pass in three
  mall: { name: 'Mid units', bpm: 120 },        // + cross-stick, kick, e-piano pad, vibes most passes
  court: { name: 'Late units', bpm: 124 },      // + flute sharing the tune, fuller shaker
  atrium: { name: 'The Atrium', bpm: 132 },     // everything, flute and vibes together, brighter
  end: { name: 'Sign-off', bpm: 96 },           // slow and warm: held e-piano, guitar, the tune every pass
};

const BARS = 64;
const A_C = ['Am', 'Am', 'Dm7', 'Dm7', 'Bm7b5', 'E7', 'Am', 'E7'];
const B_C = ['Fmaj7', 'Fmaj7', 'Bm7b5', 'E7', 'Am', 'Dm7', 'Bm7b5', 'E7'];
const C_C = ['Dm7', 'G#dim', 'Am', 'Fmaj7', 'Dm7', 'Bm7b5', 'E7', 'E7'];
const O_C = ['Am', 'Am', 'Dm7', 'Dm7', 'Bm7b5', 'E7', 'Am', 'Am'];
const CHORDS = [...A_C, ...A_C, ...A_C, ...B_C, ...A_C, ...C_C, ...B_C, ...O_C];
// Held e-piano voicings, all in A harmonic minor.
const HELD = { Am: 'e3,a3,c4,e4', Dm7: 'f3,a3,c4,d4', Bm7b5: 'f3,a3,b3,d4', E7: 'e3,gs3,b3,d4', Fmaj7: 'f3,a3,c4,e4', 'G#dim': 'f3,gs3,b3,d4' };
const HELD_HI = { Am: 'a3,c4,e4,b4', Dm7: 'a3,c4,f4,a4', Bm7b5: 'a3,d4,f4,b4', E7: 'gs3,d4,e4,b4', Fmaj7: 'a3,c4,e4,a4', 'G#dim': 'b3,d4,f4,gs4' };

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

  // ===== TRIMS: per-layer and per-phase gains. Phases measured within about 1 dB of each other on the music bus
  // (.slopwave/work/spill-the-beans/phase-levels.json); rebalance here after npm run mix -- spill-the-beans. =====
  const G = {
    guitar: 1, bass: 1, vibes: 1, flute: 1, pad: 1, perc: 1,          // layers
    shop: 4.8, mall: 2.9, court: 2.85, atrium: 2.6, end: 2.8,         // phases
  };

  const smp = (p, name, release) => p.s(name).attack(0.005).decay(0.05).sustain(1).release(release);
  const guitar = (f = 1) => smp(middle, 'gm_acoustic_guitar_nylon', 0.25).legato(1.1)
    .lpf(cyc([3000, 2500, 3400, 2700], f)).pan(0.4).room(0.3).mul(S.gain(2.2 * G.guitar));          // 4
  const bass = (f = 1) => S.stack(
    smp(low, 'gm_acoustic_bass', 0.15).lpf(1200 * f).mul(S.gain(1.5 * G.bass)),
    low.s('sine').attack(0.01).decay(0.25).sustain(0.6).release(0.12).lpf(300).mul(S.gain(0.45 * G.bass)),
  );
  const vibes = (rests = passes(ALL), f = 1) => smp(high, 'gm_vibraphone', 0.6).legato(1.4).lpf(2600 * f).pan(0.62).room(0.5)
    .mask(rests).mul(S.gain(1.5 * G.vibes));
  const flute = (rests = passes(ALL), f = 1) => high.s('gm_flute').attack(0.04).decay(0.1).sustain(0.9).release(0.25)
    .lpf(2400 * f).pan(0.55).room(0.45).mask(rests).mul(S.gain(0.9 * G.flute));
  // the pad's voicing alternates low, high, low over three passes                                                // 3
  const pad = (g = 1, hold = 0.3) => S.note(perBar([HELD, HELD_HI, HELD].flatMap(v => bars(i => `[${v[CHORDS[i]]}]`))))
    .s('gm_epiano1').attack(hold).decay(0.4).sustain(0.7).release(0.6).legato(0.92).gain(0.16).lpf(1500).pan(0.48).room(0.5)
    .mul(S.gain(g * G.pad));
  const kickV = (g = 1) => kick.lpf(240).mul(S.gain(0.8 * g * G.perc));
  const stick = (g = 1) => snare.hpf(1200).lpf(3800).pan(0.56).room(0.25).mul(S.gain(0.8 * g * G.perc));
  const shaker = (g = 1) => hat.hpf(6000).pan(0.68).mul(S.gain(cyc([1, 0.8, 0.92, 0.72, 0.86], g * G.perc)));   // 5

  const build = key => {
    if (key === 'shop') return [
      guitar(0.85), bass(0.9), shaker(0.7),
      vibes(passes(NONE, [[1, 32]], NONE), 0.85),                       // 3: the tune turns up one pass in three, late
    ];
    if (key === 'mall') return [
      guitar(1), bass(1), kickV(0.8), stick(0.8), shaker(0.9), pad(1),
      vibes(passes(ALL, [[25, 32], [49, 56]], NONE, [[1, 24]], ALL), 0.95),                                      // 5
    ];
    if (key === 'court') return [
      guitar(1.05), bass(1), kickV(1), stick(1), shaker(1.1), pad(1),
      vibes(passes(ALL, [[25, 56]], NONE, [[9, 24]], ALL, [[41, 64]], ALL)),                                     // 7
      flute(passes(NONE, [[1, 24], [57, 64]], ALL)),                                                             // 3
    ];
    if (key === 'atrium') return [
      guitar(1.15), bass(1.05), kickV(1.1), stick(1.1), shaker(1.25), pad(1.1, 0.15),
      vibes(passes(ALL, ALL, [[41, 48]]), 1.1),                                                                  // 3
      flute(passes([[1, 24]], ALL, [[25, 32]], ALL), 1.1),                                                       // 4
    ];
    // end: slow and warm
    return [
      guitar(0.8), bass(0.85), shaker(0.5), pad(1.5, 0.4),
      vibes(passes(ALL), 0.9), flute(passes([[1, 32]], NONE), 0.85),
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'shop';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
