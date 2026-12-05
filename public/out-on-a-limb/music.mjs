// Phase arrangements of Limb One (slopwave r-22c566f20542): ambient pads in D natural minor, the same scale as the
// game's sound effects (scale('minor', 62)). The 48-bar composition (A: the falling-feather motif over Dm Bb Gm Am;
// B: a lift through Bb F C with a slow arpeggio; C: a sparse night of single high notes; A': the return, ending on
// Am) keeps its notes in every phase. Phases follow the decoy:
//   'early'    (stages 0-2) pad, drone and melody; the melody rests through B every other pass, the pad filter
//              breathes over a three-pass cycle.
//   'crowd'    (stages 3-6) adds a soft sine pulse squarely on every beat, on the chord root, and opens the filter.
//   'showdown' (the leaf blower) is faster, with the pulse on eighths and a low root an octave down.
//   'end'      (the blizzard) is slow and open, no pulse, more room.
// Pass-level cycles of 2 and 3 passes run against each other, so the texture takes 6 passes (16 minutes at 72 BPM)
// to repeat exactly. Unknown keys fall back to 'early'. This module never starts playback, hushes, or sets tempo;
// each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  early: { name: 'A quiet close', bpm: 70 },
  crowd: { name: 'A crowd with telescopes', bpm: 76 },
  showdown: { name: 'The leaf blower', bpm: 92 },
  end: { name: 'It snowed', bpm: 62 },
};

const BARS = 48;
// Chord root per bar (MIDI), from the score's progression.
const PROG = ('Dm Dm Bb Bb Gm Gm Am Am Dm Dm Bb Bb Gm Gm Am Am ' +
  'Bb Bb F F C C Dm Dm Gm Gm Bb Bb C C Am Am ' +
  'Dm C Dm C Bb Bb Am Am ' +
  'Dm Dm Bb Bb Gm Gm Am Am').split(' ');
const ROOT = { Dm: 62, Bb: 58, Gm: 55, Am: 57, F: 53, C: 60 };
const bars = fn => Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0));
const passes = (...lists) => '<' + lists.flat().join(' ') + '>';
const ALL = bars(() => true);

export function createSoundtrack(S) {
  const [low, mid, high] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // Per-phase trims, measured on the music bus (npm run mix -- out-on-a-limb --music-only).
  const G = { early: 1, crowd: 0.92, showdown: 0.85, end: 1.05 };

  // A pulse on the chord root, `per` notes to the bar, squarely on the grid.
  const pulse = (per, shift = 0, g = 0.1) => S.note('<' + PROG.map(c => `[${Array(per).fill(ROOT[c] + shift).join(' ')}]`).join(' ') + '>')
    .s('sine').attack(0.008).decay(per > 4 ? 0.16 : 0.28).sustain(0).release(0.1).lpf(1400).pan(0.4).mul(S.gain(g));

  const build = key => {
    if (key === 'crowd') return [
      low, mid.lpf(cyc([1700, 1500, 1900])),
      high.mask(passes(ALL, bars(i => i < 32 || i >= 40))),
      pulse(4, 0, 0.09),
    ];
    if (key === 'showdown') return [
      low, mid.lpf(2000), high.mul(S.gain(0.85)),
      pulse(8, 0, 0.075), pulse(2, -12, 0.12),
    ];
    if (key === 'end') return [
      low.mul(S.gain(0.9)), mid.lpf(1300).room(0.9), high.room(0.95),
    ];
    return [
      low, mid.lpf(cyc([1200, 1500, 1000])),
      high.mask(passes(ALL, bars(i => i < 16 || i >= 32))),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'early';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'early');
  return soundtrack;
}
