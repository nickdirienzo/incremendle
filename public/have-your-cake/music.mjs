// Phase arrangements of Lantern Wood Surf (slopwave r-5c3ce6da7e16), surf rock in E in-sen (E F A B D), the same
// scale as the game's sound effects (scale('in-sen', 64)). The 48-bar composition (A: the clean lead theme;
// B: the same phrases tremolo-picked; C: a bridge on D and F; A': the return) keeps its notes in every phase.
// Phases change tempo, layers and tone as the Last Layer Cake grows: dusk is bass, lead and hat; the circle adds
// the backbeat and the rhythm chops; the crest brightens everything and doubles the tremolo an octave up; the end
// slows down to the lead over the bass. Pass-level cycles of 2, 3 and 4 complete passes (filters, rests, where
// the doubling falls) run against each other, so the texture takes 12 passes (13-17 minutes) to repeat exactly.
//
// Synth voices only, exactly the session render's: no samples to fetch. The game calls
// createMusic(A, { song }) with song = () => (soundtrack ??= createSoundtrack(music.strudel))(E.phaseOf(S)),
// and music.update() on a phase change. Unknown keys fall back to 'dusk'. This module never starts playback,
// hushes, or changes global tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  dusk: { name: 'Dusk', bpm: 132 },          // layers 0-2: bass, clean lead, hat
  circle: { name: 'The circle', bpm: 140 },  // layers 3-5: backbeat, rhythm chops
  crest: { name: 'The crest', bpm: 148 },    // layer 6: brighter, tremolo doubled an octave up
  end: { name: 'Given away', bpm: 112 },     // the ending: the lead over the bass, soft chops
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
  // Per-phase trims, measured on the music bus (npm run mix -- have-your-cake --music-only).
  const G = { dusk: 1, circle: 0.9, crest: 0.85, end: 1.1 };

  const lead = (lpf, g = 1) => high.lpf(lpf).mul(S.gain(g));
  // The crest's doubling: the tremolo section an octave up, thin and far back, on alternate passes.
  const shimmer = mask => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .mask(mask).lpf(3200).pan(0.75).room(0.7).mul(S.gain(0.32));

  const build = key => {
    if (key === 'circle') return [
      lead(cyc([2400, 2000, 2700])),                                      // 3
      low, mid.mask(rests(ALL, ALL, [[33, 40]], ALL)),                    // 4
      kick, snare.mask(rests(ALL, [[1, 8]])),                             // 2
      hat,
    ];
    if (key === 'crest') return [
      lead(cyc([2900, 2500, 3100, 2700]), 1.05),                          // 4
      low, mid, kick, snare, hat,
      shimmer(passes(bars(i => i >= 16 && i < 32), NONE)),                // 2
    ];
    if (key === 'end') return [
      lead(1700, 0.9), low.mul(S.gain(0.85)),
      mid.mask(rests([[1, 8]], ALL)).mul(S.gain(0.7)),                    // 2
      hat.mask(rests([[1, 48]], ALL, ALL)).mul(S.gain(0.6)),              // 3
    ];
    // Dusk: the bass and the clean lead, the hat; the tremolo section rests every third pass.
    return [
      lead(cyc([2000, 1700]), 0.95).mask(rests(ALL, ALL, [[17, 32]])),    // 2, 3
      low, hat.mul(S.gain(0.8)),
      mid.mask(passes(NONE, bars(i => i >= 32))).mul(S.gain(0.7)),        // 2
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'dusk';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'dusk');
  return soundtrack;
}
