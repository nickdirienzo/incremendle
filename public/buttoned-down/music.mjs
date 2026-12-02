// Phase arrangements of Permit, Four Seconds (slopwave r-bf58851e0993), chiptune in A hirajoshi (A B C E F), the
// same scale as the game's sound effects (scale('hirajoshi', 57)). The 48-bar composition (A: the ticking theme
// over Am F Esus; B: a longer-note answer with sixteenth arps; C: a sparse bridge of ticks; A': the return on E)
// keeps its notes in every phase. The session renderer has no square wave, so the revision's arp and lead are
// low-passed sawtooth; here they are the chip voices the brief asked for: a 25% pulse lead and a square arp.
// Phases: 'hall' is bass, arp, lead and hat, the lead resting through B every third pass; 'lobby' (the second room
// opens) adds kick and snare; 'late' (three quarters glossy) brightens and doubles the lead an octave up on some
// passes; 'end' is slow with no kick or snare. Pass-level cycles of 2, 3 and 4 passes run against each other, so
// the texture takes 12 passes (about 19 minutes) to repeat exactly.
//
// The game calls createMusic(A, { song }) with song = () => (soundtrack ??= createSoundtrack(music.strudel))(key)
// and music.update() on a phase change. Unknown keys fall back to 'hall'. This module never starts playback,
// hushes, or changes global tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  hall: { name: 'The Hall', bpm: 116 },
  lobby: { name: 'Hall and Lobby', bpm: 122 },
  late: { name: 'Nearly glossy', bpm: 128 },
  end: { name: 'Frictionless', bpm: 100 },
};

const BARS = 48;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [];
const bars = fn => Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0));
const passes = (...lists) => '<' + lists.flat().join(' ') + '>';
const NONE = bars(() => false);

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // Per-phase trims, measured on the music bus (npm run mix -- buttoned-down --music-only).
  const G = { hall: 1, lobby: 0.92, late: 0.85, end: 1.05 };

  const lead = (lpf, g = 1) => high.s('pulse').pw(0.25).lpf(lpf).mul(S.gain(0.6 * g));
  const arp = (lpf, g = 1) => mid.s('square').lpf(lpf).mul(S.gain(0.6 * g));
  const shimmer = mask => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('square').mask(mask).lpf(3800).pan(0.25).room(0.5).mul(S.gain(0.14));

  const build = key => {
    if (key === 'lobby') return [
      lead(cyc([3000, 2600, 3300])),                                      // 3
      low, arp(cyc([2600, 3000])),                                        // 2
      kick, snare.mask(rests(ALL, ALL, ALL, [[17, 24]])),                 // 4
      hat,
    ];
    if (key === 'late') return [
      lead(cyc([3400, 3000, 3600, 3200]), 1.05),                          // 4
      low, arp(3200), kick, snare, hat,
      shimmer(passes(bars(i => i >= 16 && i < 32), NONE, bars(i => i >= 40))),  // 3
    ];
    if (key === 'end') return [
      lead(2400, 0.9).room(0.6), low, arp(2000, 0.8).room(0.5), hat.mul(S.gain(0.7)),
      shimmer(bars(i => i < 16 || i >= 40)),
    ];
    return [
      lead(cyc([2800, 2400]), 0.95).mask(rests(ALL, ALL, [[17, 32]])),    // 2, 3
      low, arp(cyc([2400, 2800, 2200, 3000]), 0.9),                       // 4
      hat.mul(S.gain(0.8)),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'hall';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'hall');
  return soundtrack;
}
