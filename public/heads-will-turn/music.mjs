// Phase arrangements of Heads Will Turn (One Leg, All Night) (slopwave r-8ebcd1ec6cfe), a noir chiptune in
// D in-sen (D Eb G A C), the same scale as the game's sound effects (scale('in-sen', 62)).
// The 48-bar composition (A1 A2 A1 A2 | B1 B2 A1 A2 | C1 C2 A1 A2) keeps its notes in every phase; phases change
// layers, tempo and filters, never key. The session renderer has no square wave, so the revision's arp and lead
// are low-passed sawtooth; here they are the chip voices the brief asked for: a 25% pulse lead and a square arp.
// One phase per coin (the tempo is the game's beat: the player taps on beats 1 and 3, where the kick is):
// 'penny' is bass, kick and hat with the lead resting on some passes; 'nickel' adds the arp; 'dime' the snare;
// 'quarter' brightens; 'half' adds an octave lead on some passes; 'dollar' is full. 'dare-<coin>' strips the
// lead and arp out at the coin's own tempo, so the beat doesn't jump when a dare starts. 'choice' is bass and hat;
// 'eagle' is everything; 'quiet' is slow with no drums. Pass-level cycles of 2 to 5 passes run against each other.
//
// The game calls createMusic(A, { song }) with song = () => soundtrack(phaseKey) and music.update() on a phase
// change. This module never starts playback, hushes, or changes global tempo; each result is [key, pattern, cps]
// and is cached per key.
import { createParts } from './song.mjs';

const COIN_BPM = { penny: 96, nickel: 99, dime: 102, quarter: 105, half: 108, dollar: 112 };
export const phases = {
  ...Object.fromEntries(Object.entries(COIN_BPM).map(([k, bpm]) => [k, { bpm }])),
  ...Object.fromEntries(Object.entries(COIN_BPM).map(([k, bpm]) => ['dare-' + k, { bpm }])),
  choice: { bpm: 92 }, eagle: { bpm: 120 }, quiet: { bpm: 80 },
};

const BARS = 48;
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// rests([[17, 32]], [], ...): one entry per pass, listing the 1-based bar ranges that are SILENT in that pass.
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [], NONE = [[1, BARS]], B = [[17, 24]], C = [[33, 40]], ONLY_B = [[1, 16], [25, 48]], ONLY_LAST = [[1, 40]];

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // ===== TRIMS: per-phase gains, measured on the music bus (npm run mix -- heads-will-turn --music-only). =====
  const G = { penny: 1.05, nickel: 1, dime: 1, quarter: 1, half: 1, dollar: 1, dare: 1, choice: 1.3, eagle: 1, quiet: 1.15 };

  const lead = (lpf, g = 1) => high.s('pulse').pw(0.25).lpf(lpf).mul(S.gain(0.6 * g));
  const arp = (lpf, g = 1) => mid.s('square').lpf(lpf).mul(S.gain(0.55 * g));
  const octave = (mask, g = 1) => high.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + 12 }))
    .s('square').mask(mask).lpf(3800).pan(0.25).room(0.5).mul(S.gain(0.14 * g));

  const build = key => {
    if (key.startsWith('dare-')) return [low.mul(S.gain(1.15)), kick, snare, hat.mul(S.gain(1.2))];
    if (key === 'nickel') return [
      lead(cyc([2500, 2200, 2700])).mask(rests(ALL, ALL, C, ALL)),          // 3, 4
      low, arp(cyc([2000, 2400]), 0.85), kick, hat,                        // 2
    ];
    if (key === 'dime') return [
      lead(cyc([2700, 2400])), low, arp(cyc([2400, 2800, 2200])),          // 2, 3
      kick, snare.mask(rests(ALL, ALL, ALL, C)), hat,                      // 4
    ];
    if (key === 'quarter') return [
      lead(cyc([3100, 2700, 3300])), low, arp(cyc([2800, 2500])),          // 3, 2
      kick, snare, hat,
      octave(rests(NONE, ONLY_LAST, NONE, NONE)),                          // 4
    ];
    if (key === 'half') return [
      lead(cyc([3300, 3000, 3500, 2900]), 1.05), low, arp(cyc([3000, 2600, 3200])), kick, snare, hat,   // 4, 3
      octave(rests(ONLY_B, NONE, ONLY_LAST, NONE, ALL)),                   // 5
    ];
    if (key === 'dollar') return [
      lead(cyc([3600, 3200, 3800]), 1.05), low, arp(cyc([3200, 2800])), kick, snare, hat.mul(S.gain(1.1)),   // 3, 2
      octave(rests(ALL, ONLY_B, ALL, ONLY_LAST, NONE)),                    // 5
    ];
    if (key === 'choice') return [low, hat.mul(S.gain(0.8))];
    if (key === 'eagle') return [lead(3800, 1.05), low, arp(3200), kick, snare, hat.mul(S.gain(1.15)), octave(rests(ALL), 1.1)];
    if (key === 'quiet') return [lead(2200, 0.9).room(0.6), low, arp(1800, 0.6).room(0.5)];
    return [
      lead(cyc([2300, 2000]), 0.95).mask(rests(ALL, B, ALL, C, ALL, [[17, 40]])),   // 2, 6
      low, kick, hat.mul(S.gain(0.9)),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'penny';
    if (cache.has(key)) return cache.get(key);
    const g = G[key.startsWith('dare-') ? 'dare' : key] ?? 1;
    const result = [key, S.stack(...build(key)).mul(S.gain(g)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  return soundtrack;
}
