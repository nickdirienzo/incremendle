// Phase arrangements of Comb Integrity Blues (slopwave r-fafd33c2c70b), kalimba folk in D major blues
// (D E F F# A B), the same notes as the game's sound effects (scale('major blues', 62)). The 48-bar form
// (A, A2, B the higher strain, A3 thinning to a clean seam; 12-bar strains on D6 Bm7 Esus Asus) keeps its notes in
// every phase; phases change layers, tempo, feel and tone, never key.
// Pass-level cycles of 3, 4 and 5 passes (melody rests, harmonica fills, strumstick masks, kalimba brightness) run
// against each other, so a phase's texture repeats exactly only after 60 passes (about two hours).
//
// Sampled voices: VCSL kalimba for the session's ostinato and lead, gm_acoustic_bass (doubled softly by the session's
// triangle), VCSL strumstick strumming per-bar chords, VCSL harmonica fills, VCSL shaker_small on the session's
// shaker eighths. The session's soft kick and rim (exactly on 2 and 4) are kept. The game calls
//   createMusic(A, { soundfonts: true, packs: ['vcsl'], song })
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  comb: { name: 'The first comb', bpm: 92 },             // kalimba ostinato, soft bass, the lead some passes
  hive: { name: 'The hive gets busy', bpm: 96 },          // + strumstick, shaker, harmonica fills some passes
  bolt: { name: 'Bolted level', bpm: 100 },              // full and square
  swing: { name: 'Let it swing', bpm: 100 },             // full, swung eighths, harmonica forward
  final: { name: 'The Last Fold, approved', bpm: 88 },   // held breath: ostinato and bass, filtered
  end: { name: 'It all comes down', bpm: 80 },           // slow and roomy, the lead over held strums
};

const BARS = 48;
const A_CH = ['D', 'D', 'D', 'D', 'Bm', 'Bm', 'D', 'D', 'Es', 'As', 'D', 'As'];
const B_CH = ['Bm', 'Bm', 'D', 'D', 'Es', 'Es', 'Bm', 'Bm', 'Es', 'As', 'D', 'As'];
const PROG = [...A_CH, ...A_CH, ...B_CH, ...A_CH];
// Strumstick voicings and harmonica fills, all in D major blues.
const STRUM = { D: 'd3,a3,d4,fs4', Bm: 'b2,fs3,b3,d4', Es: 'e3,b3,e4,a4', As: 'a2,e3,a3,d4' };
const HARP = { D: ['a4', 'fs4'], Bm: ['fs4', 'd4'], Es: ['b4', 'a4'], As: ['e4', 'd4'] };

const perBar = list => '<' + list.join(' ') + '>';
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [];

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;
  const eighths = masks => '<' + masks.map(m => `[${m}]!${BARS}`).join(' ') + '>';
  // Layer and phase trims, balanced in game with npm run mix -- the-gravity-of-the-situation.
  const G = { kal: 2.2, mel: 2, bass: 0.9, strum: 0.55, harp: 0.5, perc: 1, comb: 1.45, hive: 1.07, bolt: 1, swing: 1, final: 1.65, end: 1.6 };

  const smp = (p, name, release) => p.s(name).attack(0.001).decay(0.01).sustain(1).release(release);
  const kalimba = (f = 1) => smp(middle, 'kalimba', 0.5).lpf(cyc([3600, 3100, 4000, 3300, 3800], f))       // 5
    .pan(0.42).room(0.3).mul(S.gain(G.kal));
  const melody = (f = 1, rests = passes(ALL)) => smp(high, 'kalimba', 0.8).lpf(5200 * f).pan(0.6).room(0.4)
    .mask(rests).mul(S.gain(G.mel));
  const bass = (f = 1) => S.stack(
    smp(low, 'gm_acoustic_bass', 0.25).lpf(1200 * f).mul(S.gain(1.2 * G.bass)),
    low.lpf(500 * f).mul(S.gain(0.5 * G.bass)),
  );
  const strum = (f = 1, mask = '1') => S.note(perBar(PROG.map(c => `[[${STRUM[c]}] ~ [${STRUM[c]}] [${STRUM[c]}] ~ [${STRUM[c]}] ~ ~]`)))
    .s('strumstick').attack(0.001).decay(0.01).sustain(1).release(0.25)
    .gain(0.14).lpf(cyc([2600, 2200, 2900, 2400], f)).pan(0.3).room(0.25)                                   // 4
    .mask(mask).mul(S.gain(G.strum));
  const harp = (g = 1, rests = passes(ALL)) => S.note(perBar(PROG.map((c, i) => i % 4 === 3 ? `[~ ~ ${HARP[c][0]} ${HARP[c][1]}@2 ~]` : '~')))
    .s('harmonica').attack(0.04).decay(0.1).sustain(0.8).release(0.4).gain(0.12).lpf(2800).pan(0.68).room(0.35)
    .mask(rests).mul(S.gain(g * G.harp));
  const shaker = (g = 1) => hat.fmap(({ gain }) => ({ s: 'shaker_small', gain: gain * 80 })).n('[0 1 2 1]')
    .hpf(1600).lpf(5200).pan(0.72).mul(S.gain(cyc([1, 0.82, 0.94, 0.76, 0.9], g * G.perc)));              // 5
  const rim = (g = 1) => snare.hpf(700).lpf(3000).mul(S.gain(0.7 * g * G.perc));
  const kickVoice = (g = 1) => kick.lpf(240).mul(S.gain(0.6 * g * G.perc));

  const build = key => {
    if (key === 'comb') return [
      kalimba(0.85),
      melody(0.9, passes(ALL, [[1, 24]], ALL)),                                                             // 3
      bass(0.9).mask(eighths(['1 0 0 0 1 0 0 0', '1 0 0 0 1 0 0 1', '1 0 0 0 1 0 0 0', '1 0 0 0 0 0 0 0'])),  // 4
      kickVoice(0.6),
    ];
    if (key === 'hive') return [
      kalimba(1),
      melody(1, passes(ALL, ALL, [[25, 36]])),                                                             // 3
      bass(1),
      strum(1, eighths(['1 1 1 1 1 1 1 1', '1 0 1 1 1 0 1 1', '1 1 1 1 1 1 1 1', '0 0 1 1 1 1 1 1', '1 1 1 0 1 1 1 1'])), // 5
      harp(1, passes([[1, 48]], ALL, [[1, 24]], [[25, 48]])),                                               // 4
      kickVoice(), shaker(), rim(0.8),
    ];
    if (key === 'bolt') return [
      kalimba(1.05), melody(1.05, passes(ALL, ALL, [[37, 44]])), bass(1.05),
      strum(1.1, eighths(['1 1 1 1 1 1 1 1', '1 1 1 0 1 1 1 1', '1 0 1 1 1 1 1 1', '1 1 1 1 1 0 1 1', '1 1 1 1 1 1 1 1'])),
      harp(0.9, passes(ALL, [[1, 48]], [[1, 24]], ALL)),
      kickVoice(1.05), shaker(1.05), rim(1),
    ];
    if (key === 'swing') return [
      kalimba(1.05), melody(1.05, passes(ALL, ALL, [[37, 44]])), bass(1.05),
      strum(1.1, eighths(['1 1 1 1 1 1 1 1', '1 0 1 1 1 1 1 0', '1 1 1 1 1 1 1 1', '1 1 1 0 1 1 1 1', '0 1 1 1 1 1 1 1'])),
      harp(1.25, passes(ALL, ALL, [[13, 24]], ALL)),
      kickVoice(1), shaker(1.1), rim(1),
    ].map(p => p.swingBy(1 / 3, 8));
    if (key === 'final') return [
      kalimba(0.45).room(0.5).mul(S.gain(0.9)),
      bass(0.7).mask(eighths(['1 0 0 0 1 0 0 0'])),
    ];
    // end: slow, roomy: the lead every pass over strums on the downbeats.
    return [
      kalimba(0.75).mul(S.gain(0.7)),
      melody(0.95).room(0.55),
      bass(0.85).mask(eighths(['1 0 0 0 1 0 0 0', '1 0 0 0 0 0 0 0', '1 0 0 0 1 0 0 1'])),
      strum(0.85, eighths(['1 0 0 0 1 0 0 0', '1 0 0 0 0 0 1 0', '1 0 1 0 1 0 0 0', '1 0 0 0 1 0 0 0'])).room(0.4),
      harp(0.8, passes([[1, 36]], ALL, [[1, 48]])),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'comb';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'comb');
  return soundtrack;
}
