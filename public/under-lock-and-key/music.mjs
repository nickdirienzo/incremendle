// Phase arrangements of The Night Warden's Invention (slopwave r-8f8f7502e6f0), a two-part harpsichord invention
// in G mixolydian (G A B C D E F), the same scale as the game's sound effects (scale('mixolydian', 67)). No F#:
// the cadences go F (bVII) to G. The 48-bar composition (A: the subject alone, then with alberti; B: the subject
// in the left hand; A2: the subject in sequence; C: sarabande sighs over F; C2: runs in D minor; A': the canonic
// return ending on F so bar 48 leans into bar 1's G) keeps its notes in every phase.
// Phases follow the Warden's nights: 'alone' is the right hand with a sparse continuo, the left hand joining for
// its subject entries on alternate passes; 'mice' is the whole invention; 'pica' is brighter and quicker, with a
// thin octave doubling of the right hand on some passes (Pica copying); 'star' is slow and tender for the
// hold-still night and the ending, one bass note a bar.
// Pass-level cycles of 2, 3 and 5 complete 48-bar passes (filters, rests, the doubling) run against each other,
// so a phase's texture repeats exactly only after 30 passes; one pass is 2-3 minutes.
//
// The session renderer has synth voices only, so the revision's hands are plucked sawtooths; here they are the local
// gm_harpsichord soundfont (checked in the game, not by the session render). The continuo stays the revision's
// triangle. The game calls createMusic(A, { soundfonts: true, song }) with
// song = () => (soundtrack ??= createSoundtrack(music.strudel))(phaseKey), and music.update() on a phase change.
// Unknown keys fall back to 'alone'. This module never starts playback, hushes, or changes global tempo; each
// result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  alone: { name: 'Alone', bpm: 84 },
  mice: { name: 'The mice', bpm: 90 },
  pica: { name: 'Pica', bpm: 96 },
  star: { name: 'The Star Room', bpm: 66 },
};

const BARS = 48;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// Which bars of a pass play: one 48-bar list per pass, given as the 1-based bar ranges that rest.
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [];
const WHOLE = [[1, BARS]];
const bars = fn => '<' + Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0)).join(' ') + '>';
// the left hand's subject entries: B (9-16) and C2 (33-40)
const ENTRIES = i => (i >= 8 && i < 16) || (i >= 32 && i < 40);

export function createSoundtrack(S) {
  const [low, mid, high] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  const midiOf = n => (typeof n === 'number' ? n : S.noteToMidi(n));
  const shift = (p, by) => p.fmap(v => ({ ...v, note: midiOf(v.note) + by }));
  // Per-phase trims, measured on the music bus (npm run mix -- under-lock-and-key --music-only).
  const G = { alone: 1, mice: 0.86, pica: 0.76, star: 1.45 }; // measured with npm run mix -- under-lock-and-key --music-only (musicTrim 30.7)

  const harp = (p, lpf, g = 1) => p.s('gm_harpsichord').attack(0.001).decay(0.01).sustain(1).release(0.3)
    .lpf(lpf).mul(S.gain(1.6 * g));
  const continuo = (g = 1) => low.mul(S.gain(g));

  const build = key => {
    if (key === 'mice') return [
      harp(high, cyc([5200, 4600, 5600, 4800, 5000])),                     // 5
      harp(mid, cyc([3800, 4200]), 0.85).pan(0.38),                         // 2
      continuo().mask(rests(ALL, ALL, [[25, 32]])),                         // 3
    ];
    if (key === 'pica') return [
      harp(high, cyc([6000, 5400, 6400]), 1.05),                            // 3
      harp(mid, 4600, 0.9).pan(0.36),
      continuo(1.05),
      // Pica copying: the right hand an octave up, thin and far back, on two passes in five
      harp(shift(high, 12), 7000, 0.28).pan(0.8).room(0.5)
        .mask(rests([[1, 16]], WHOLE, [[17, 40]], WHOLE, WHOLE)),           // 5
    ];
    if (key === 'star') return [
      harp(high, cyc([3600, 3200]), 0.8).room(0.55).mask(rests(ALL, [[17, 24]])),   // 2
      harp(mid, 3000, 0.55).room(0.55).mask(rests([[1, 8]], ALL, [[33, 40]])),    // 3
      continuo(0.8).mask('1 0 0 0'),
    ];
    // alone: the right hand and a continuo on beats 1 and 3; the left hand only for its subject entries,
    // on alternate passes; the right hand rests through the F episode one pass in three
    return [
      harp(high, cyc([4400, 4000, 4800])).mask(rests(ALL, ALL, [[25, 32]])),   // 3
      harp(mid, 3600, 0.8).pan(0.38).mask(bars(ENTRIES)).mask(cyc([1, 0])),   // 2
      continuo(0.9).mask('1 0 1 0').mask(rests(ALL, ALL, ALL, ALL, [[1, 8]])), // 5
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'alone';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'alone');
  return soundtrack;
}
