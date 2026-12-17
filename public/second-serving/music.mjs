// Phase arrangements of Second Serving (Calypso for a Peg) (slopwave r-3e1708817ffd), a steel-pan calypso in
// A natural minor (A B C D E F G), the same scale as the game's sound effects (scale('minor', 57)).
// The 48-bar composition (A1 A2 A1 A2' | B1 B2 A1 A2' | C1 C2 A1 A2) keeps its notes in every phase; phases change
// layers, tempo and filters, never key. The session renderer has synth voices only, so the revision's lead is a
// short triangle; here it is the local gm_steel_drums soundfont (the pan the brief asked for), checked in the game
// rather than by the session render.
// Phases: 'warm' (serving by hand) is bass, shaker and chops, the pan resting through B on alternate passes and
// through C every third; 'rally' (the ball machine and the market) adds kick and rim; 'slam' (Grand Slams held)
// brightens and adds a second pan an octave up on some passes; 'setpoint' is faster with the octave pan throughout;
// 'end' is slow with no kick or rim. Pass-level cycles of 2, 3, 4 and 5 passes run against each other, so a phase
// repeats exactly only after many passes (a pass is about two minutes).
//
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(phaseKey) and
// music.update() on a phase change. This module never starts playback, hushes, or changes global tempo; each result
// is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  warm: { name: 'Serving by hand', bpm: 96 },
  rally: { name: 'The rally', bpm: 100 },
  slam: { name: 'Grand Slams', bpm: 104 },
  setpoint: { name: 'Set Point', bpm: 112 },
  end: { name: 'The promise kept', bpm: 84 },
};

const BARS = 48;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// rests([[17, 32]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]];
const B = [[17, 24]], C = [[33, 40]];
const ONLY_B = [[1, 16], [25, 48]], ONLY_LAST = [[1, 40]];

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // ===== TRIMS: per-phase gains, measured on the music bus (npm run mix -- second-serving --music-only). =====
  const G = { warm: 1, rally: 1, slam: 1, setpoint: 1, end: 1 };

  const pan = (lpf, g = 1) => high.s('gm_steel_drums').attack(0.001).decay(0.01).sustain(1).release(0.35).lpf(lpf).mul(S.gain(1.5 * g));
  const second = (mask, g = 1) => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('gm_steel_drums').attack(0.001).decay(0.01).sustain(1).release(0.3).mask(mask).lpf(5200).pan(0.3).room(0.5).mul(S.gain(0.4 * g));
  const chops = (lpf, g = 1) => mid.lpf(lpf).mul(S.gain(1.6 * g));

  const build = key => {
    if (key === 'rally') return [
      pan(cyc([3600, 3200, 4000])),                                            // 3
      low, chops(cyc([1500, 1800])),                                           // 2
      kick, snare.mask(rests(ALL, ALL, ALL, C)),                               // 4
      hat,
    ];
    if (key === 'slam') return [
      pan(cyc([4200, 3800, 4600, 4000]), 1.05),                                // 4
      low, chops(cyc([1900, 1600, 2100])), kick, snare, hat,                   // 3
      second(rests(ONLY_B, NONE, ONLY_LAST, NONE, ALL)),                       // 5
    ];
    if (key === 'setpoint') return [
      pan(4600, 1.05), low, chops(2200, 1.1), kick, snare, hat.mul(S.gain(1.15)),
      second(rests(ALL), 1.1),
    ];
    if (key === 'end') return [
      pan(3000, 0.9).room(0.6), low, chops(1300, 0.6), hat.mul(S.gain(0.7)),
      second(rests(ONLY_B, ONLY_LAST)),                                        // 2
    ];
    return [
      pan(cyc([3400, 3000]), 0.95).mask(rests(ALL, B, C, B, ALL, [[17, 40]])), // 2, 6
      low, hat.mul(S.gain(0.8)),
      chops(cyc([1300, 1500, 1200, 1600, 1400]), 0.8),                         // 5
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'warm';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
