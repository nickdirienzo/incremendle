// Phase arrangements of Lift Fare Sunset (slopwave r-48bc76577beb), synthwave in D major (D E F# G A B C#), the
// same scale as the game's sound effects (scale('major', 62)). The 48-bar composition (A: the lead theme over
// D A Bm G; B: a counter-melody with a sixteenth arp; C: a half-time bridge on Em G Bm A; A': the return on V)
// keeps its notes in every phase. Phases follow the lift up the shaft: the deep levels are bass, arp, lead and hat
// with the lead resting some passes; the middle levels add the kick and snare; near the top everything brightens
// and the lead is doubled an octave up on alternate passes; the parade is slower, brighter and complete.
// Pass-level cycles of 2, 3 and 4 complete passes (filters, rests, the doubling) run against each other, so the
// texture takes 12 passes (about 23 minutes) to repeat exactly.
//
// Synth voices only, exactly the session render's: no samples to fetch. The game calls
// createMusic(A, { song }) with song = () => (soundtrack ??= createSoundtrack(music.strudel))(E.phaseOf(S)),
// and music.update() on a phase change. Unknown keys fall back to 'deep'. This module never starts playback,
// hushes, or changes global tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  deep: { name: 'The deep levels', bpm: 96 },   // levels 10-7: bass, arp, lead, hat
  middle: { name: 'Halfway up', bpm: 100 },    // levels 6-4: kick and snare join
  high: { name: 'Near the top', bpm: 104 },    // levels 3-1: brighter, lead doubled an octave up
  parade: { name: 'The parade', bpm: 92 },     // the ending
};

const BARS = 48;
const span = ranges => Array.from({ length: BARS }, (_, i) =>
  ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// Which bars of a pass play: one 48-bar list per pass, given as the bar ranges that rest.
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [];
const bars = fn => Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0));
const passes = (...lists) => '<' + lists.flat().join(' ') + '>';
const NONE = bars(() => false);

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  // One step per complete 48-bar pass.
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // Per-phase trims, measured on the music bus (npm run mix -- clean-getaway --music-only).
  const G = { deep: 1.1, middle: 0.95, high: 0.9, parade: 1 };

  const lead = (lpf, g = 1) => high.lpf(lpf).mul(S.gain(g));
  const arp = (lpf, g = 1) => mid.lpf(lpf).mul(S.gain(g));
  // Near the top: the lead an octave up, thin and far back, on alternate passes.
  const shimmer = mask => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .mask(mask).lpf(3400).pan(0.25).room(0.8).mul(S.gain(0.28));

  const build = key => {
    if (key === 'middle') return [
      lead(cyc([2600, 2200, 2900])),                                      // 3
      low, arp(cyc([2600, 3000])),                                        // 2
      kick, snare.mask(rests(ALL, ALL, ALL, [[17, 24]])),                 // 4
      hat,
    ];
    if (key === 'high') return [
      lead(cyc([3000, 2700, 3200, 2800]), 1.05),                          // 4
      low, arp(3200), kick, snare, hat,
      shimmer(passes(bars(i => i >= 16 && i < 32), NONE, bars(i => i >= 40))),  // 3
    ];
    if (key === 'parade') return [
      lead(3200, 1.05), low, arp(3200), kick, snare, hat.mul(S.gain(0.9)),
      shimmer(bars(i => i >= 40)),
    ];
    // The deep levels: bass, arp and lead with the hat; the lead rests through B every third pass.
    return [
      lead(cyc([2300, 2000]), 0.95).mask(rests(ALL, ALL, [[17, 32]])),   // 2, 3
      low, arp(cyc([2200, 2600, 2000, 2800]), 0.9),                       // 4
      hat.mul(S.gain(0.8)),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'deep';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'deep');
  return soundtrack;
}
