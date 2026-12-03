// Phase arrangements of Ring Road Calypso (slopwave r-3349f9931b97), a steel-pan calypso in D dorian (D E F G A B C),
// the same scale as the game's sound effects (scale('dorian', 62)). The 48-bar composition (A: the pan theme over the
// Dm-G vamp; B: an answer with rolled notes; C: a sparse bridge; A': the return) keeps its notes in every phase.
// The session renderer has synth voices only, so the revision's lead is a short triangle; here it is the local
// gm_steel_drums soundfont (the pan the brief asked for), checked in the game rather than by the session render.
// Phases: 'kerb' is pan, bass and shaker, the pan resting through B every third pass; 'bloom' (first rosette) adds the
// offbeat chops, kick and rim; 'attraction' (Silver on) brightens and adds a second pan an octave up on some passes;
// 'end' is slow, with no kick or rim. Pass-level cycles of 2, 3 and 4 passes run against each other, so the texture
// takes 12 passes (over 20 minutes) to repeat exactly.
//
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(phaseKey) and music.update()
// on a phase change. Unknown keys fall back to 'kerb'. This module never starts playback, hushes, or changes global
// tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  kerb: { name: 'The kerb', bpm: 100 },
  bloom: { name: 'In bloom', bpm: 106 },
  attraction: { name: 'An attraction', bpm: 112 },
  end: { name: 'Home', bpm: 88 },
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
  // Per-phase trims, measured on the music bus (npm run mix -- nothing-to-write-home-about --music-only).
  const G = { kerb: 1, bloom: 0.9, attraction: 0.82, end: 1.05 };

  const pan = (lpf, g = 1) => high.s('gm_steel_drums').attack(0.001).decay(0.01).sustain(1).release(0.35).lpf(lpf).mul(S.gain(1.5 * g));
  const second = mask => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('gm_steel_drums').attack(0.001).decay(0.01).sustain(1).release(0.3).mask(mask).lpf(5000).pan(0.3).room(0.5).mul(S.gain(0.4));
  const chops = (lpf, g = 1) => mid.lpf(lpf).mul(S.gain(g));

  const build = key => {
    if (key === 'bloom') return [
      pan(cyc([3600, 3200, 4000])),                                        // 3
      low, chops(cyc([1500, 1800])),                                       // 2
      kick, snare.mask(rests(ALL, ALL, ALL, [[17, 24]])),                  // 4
      hat,
    ];
    if (key === 'attraction') return [
      pan(cyc([4200, 3800, 4600, 4000]), 1.05),                            // 4
      low, chops(1900), kick, snare, hat,
      second(passes(bars(i => i >= 16 && i < 32), NONE, bars(i => i >= 40))),  // 3
    ];
    if (key === 'end') return [
      pan(3000, 0.9).room(0.6), low, chops(1300, 0.6), hat.mul(S.gain(0.7)),
      second(bars(i => i < 16 || i >= 40)),
    ];
    return [
      pan(cyc([3400, 3000]), 0.95).mask(rests(ALL, ALL, [[17, 32]])),      // 2, 3
      low, hat.mul(S.gain(0.8)),
      chops(cyc([1300, 1500, 1200, 1600]), 0.7).mask(rests([[1, 16]], ALL, [[33, 40]], ALL)),  // 4
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'kerb';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'kerb');
  return soundtrack;
}
