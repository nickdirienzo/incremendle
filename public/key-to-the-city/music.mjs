// Phase arrangements of The Siege of Umberwick (slopwave r-c69fd0a041df): a jazzy walking bass in C whole tone
// (C D E F# G# A#), the same scale as the game's sound effects (scale('whole tone', 60)). The 64-bar composition
// (A: the sneaking motif over walking roots C Bb G# F# E D; A2: the motif and a climbing charge; B: roots by major
// thirds under augmented pads and long lead tones; A': the return, thinning so bar 1 comes back cleanly) keeps its
// notes in every phase. Phases follow Clavis up the wall:
//   'moat'   (the moat) bass, brushes and ride; the keys only every other bar pair on alternate passes, the lead
//            sits out every other pass, the kick barely there.
//   'wall'   (the wall) the full groove; the lead skips A2 every other pass.
//   'city'   (over the battlements) brighter keys, the lead a little forward every pass.
//   'squall' (a timed rush) faster, keys filtered down, an extra swung ride note.
//   'end'    (the gate opens; the epilogue) slow and roomy, no kick.
// Pass-level cycles of 2 and 3 passes run against each other, so the texture takes 6 passes (about 13 minutes at
// 116 BPM) to repeat exactly. Unknown keys fall back to 'moat'. This module never starts playback, hushes, or sets
// tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  moat: { name: 'The Moat', bpm: 108 },
  wall: { name: 'The Wall', bpm: 116 },
  city: { name: 'Over the battlements', bpm: 124 },
  squall: { name: 'A squall', bpm: 138 },
  end: { name: 'The gate opens', bpm: 92 },
};

const BARS = 64;
const bars = fn => Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0));
const passes = (...lists) => '<' + lists.flat().join(' ') + '>';
const ALL = bars(() => true);

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // Per-phase trims; check in game with npm run mix -- key-to-the-city.
  const G = { moat: 1.1, wall: 1, city: 0.95, squall: 1.0, end: 1.35 };

  const build = key => {
    if (key === 'wall') return [
      low, mid.lpf(cyc([1600, 1800, 1400])),
      high.mask(passes(ALL, bars(i => i < 16 || i >= 32))),
      kick, snare, hat,
    ];
    if (key === 'city') return [
      low, mid.lpf(cyc([2000, 1800, 2300])), high.mul(S.gain(1.12)),
      kick, snare, hat.mul(S.gain(1.1)),
    ];
    if (key === 'squall') return [
      low, mid.lpf(cyc([900, 1100, 800])),
      high.mul(S.gain(0.8)).mask(passes(ALL, bars(i => i >= 32))),
      kick, snare, hat.mul(S.gain(1.15)),
    ];
    if (key === 'end') return [
      low.mul(S.gain(0.85)), mid.lpf(1300).room(0.8), high.room(0.8), snare.mul(S.gain(0.6)), hat.mul(S.gain(0.7)),
    ];
    return [
      low, mid.lpf(cyc([1300, 1500, 1200])).mask(passes(bars(i => i % 4 < 2), ALL)),
      high.mask(passes(ALL, bars(() => false))),
      kick.mul(S.gain(0.5)), snare.mul(S.gain(0.8)), hat,
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'moat';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'moat');
  return soundtrack;
}
