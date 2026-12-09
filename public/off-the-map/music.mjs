// Phase arrangements of Here's a Map (slopwave r-6e177e8a5afe), a music-box lullaby in A minor pentatonic
// (A C D E G), the same notes as the game's sound effects (scale('minor pentatonic', 69)). The 48-bar form
// (A, A' with a higher answer, B the higher bridge, A'' thinning to a clean seam; 12/8 rock written as four
// triplet-split beats per cycle) keeps its notes in every phase; phases change layers, tempo and tone, never key.
// Pass-level cycles of 3, 4, 5 and 7 passes (melody rests, bass and harp masks, celesta echoes, filters, gains)
// run against each other, so a phase's texture repeats exactly only after 420 passes (about 17 hours at 76 BPM).
//
// Sampled voices: gm_music_box (the session's lead), gm_orchestral_harp (the triplet arpeggio), gm_celesta
// (echoes of the arpeggio's top notes, from lost on), gm_acoustic_bass (doubled softly by the session's triangle),
// gm_pad_warm (held chords, race and end). The session's tick (a filtered noise click exactly on each beat) is used
// only in race. No drums, no VCSL. The game calls
//   createMusic(A, { soundfonts: true, song })
// with @strudel/soundfonts in the import map. This module never starts playback, hushes or changes global tempo;
// each result is [key, pattern, cps], cached per key.
import { createParts } from './song.mjs';

export const phases = {
  town: { name: 'A quiet town square', bpm: 76 },  // music box and a soft rocking bass, a few harp notes; sparse
  lost: { name: 'The Lost march', bpm: 84 },       // + harp arpeggios, celesta echoes some passes
  race: { name: "Maxine's meter", bpm: 92 },       // all layers, a soft pad, the tick on the beats
  end: { name: 'Here’s a Map', bpm: 66 },      // slow and warm: the melody over a pad, the box winding down
};

const BARS = 48;
const A_CH = ['Am', 'Am', 'C', 'C', 'Dm', 'Dm', 'Am', 'Am', 'C', 'G', 'Em', 'Am'];
const B_CH = ['C', 'C', 'G', 'G', 'Dm', 'Dm', 'Em', 'Em', 'C', 'G', 'Dm', 'Em'];
const PROG = [...A_CH, ...A_CH, ...B_CH, ...A_CH];
// Warm-pad voicings, kept low (nothing above G4) so the 1-3 kHz band stays free for the effects.
const PAD = { Am: 'a2,e3,c4,g4', C: 'c3,g3,e4', Dm: 'd3,a3,c4,g4', Em: 'e3,g3,d4', G: 'g2,d3,e4' };

const perBar = list => '<' + list.join(' ') + '>';
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';   // per-bar masks, one list per pass
const ALL = [];
// Twelve triplet-eighth steps per bar; one mask per pass.
const twelve = masks => '<' + masks.map(m => `[${m}]!${BARS}`).join(' ') + '>';
const ROCK = '1 0 0 0 0 0 1 0 0 0 0 1', ROOTS = '1 0 0 0 0 0 0 0 0 0 0 0', HALVES = '1 0 0 0 0 0 1 0 0 0 0 0';
const TOPS = '0 0 0 1 0 0 0 0 0 1 0 0';

export function createSoundtrack(S) {
  const [low, middle, high, , , hat] = createParts(S);
  const cache = new Map();
  // One step per complete 48-bar pass.
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;
  // Layer and phase trims, measured on the music bus (.slopwave/work/off-the-map/integration/phase-check.mjs).
  // Before these phase gains (all 1): town -44.0, lost -43.8, race -42.2, end -44.7 dBFS RMS on the test page.
  const G = { box: 1.6, harp: 1.7, celesta: 1.1, bass: 0.8, pad: 0.9, tick: 0.5, all: 1.6, town: 1.12, lost: 1.1, race: 1, end: 1.15 };

  // Soundfonts ring on their own; the envelope only sets the attack and release.
  const sf = (p, name, release, attack = 0.001) => p.s(name).attack(attack).decay(0.01).sustain(1).release(release);
  const box = (f = 1, rests = passes(ALL), room = 0.4) => sf(high, 'gm_music_box', 1.1)
    .lpf(cyc([2600, 2400, 2800, 2500], f)).pan(0.58).room(room)                                // 4
    .mask(rests).mul(S.gain(cyc([1, 0.92, 0.97, 0.88, 0.95, 0.9, 0.98], G.box)));               // 7
  const harp = (f = 1, steps = twelve(['1 1 1 1 1 1 1 1 1 1 1 1'])) => sf(middle, 'gm_orchestral_harp', 0.7)
    .lpf(cyc([1800, 1600, 2000], f)).pan(0.42).room(0.3)                                      // 3
    .mask(steps).mul(S.gain(cyc([0.9, 0.8, 0.86, 0.76, 0.84], G.harp)));                      // 5
  const celesta = (g = 1, steps = twelve([TOPS])) => sf(middle, 'gm_celesta', 0.8)
    .lpf(2200).pan(0.32).room(0.45).mask(steps).mul(S.gain(g * G.celesta));
  const bass = (f = 1, steps = twelve([ROCK])) => S.stack(
    sf(low, 'gm_acoustic_bass', 0.5).lpf(700 * f).mul(S.gain(1.1 * G.bass)),
    low.lpf(cyc([400, 360, 440], f)).mul(S.gain(0.45 * G.bass)),                               // 3
  ).mask(steps);
  const pad = (gains, f = 1) => S.note(perBar(PROG.map(c => `[${PAD[c]}]`))).s('gm_pad_warm')
    .attack(0.6).decay(0.01).sustain(1).release(1.6).gain(0.11)
    .lpf(cyc([1100, 1000, 1250, 1050], f)).pan(0.5).room(0.45)                                 // 4
    .mul(S.gain(cyc(gains, G.pad)));
  const tick = (g = 1) => hat.lpf(9000).mul(S.gain(g * G.tick));

  const build = key => {
    if (key === 'town') return [
      // Bodhi alone with its straw: the box rests through the bridge one pass in three, the bass rocks or
      // just touches the roots, and the harp only marks the half-bars.
      box(0.92, passes(ALL, [[25, 36]], ALL)),                                                  // 3
      bass(0.9, twelve([ROCK, ROOTS, ROCK, HALVES])),                                           // 4
      harp(0.85, twelve([HALVES, ROOTS, '0 0 0 0 0 0 0 0 0 0 0 0', '1 0 0 1 0 0 1 0 0 0 0 0', HALVES])).mul(S.gain(0.8)), // 5
    ];
    if (key === 'lost') return [
      box(1, passes(ALL, ALL, [[37, 44]])),                                                     // 3
      bass(1, twelve([ROCK, ROCK, ROCK, HALVES])),                                              // 4
      harp(1, twelve(['1 1 1 1 1 1 1 1 1 1 1 1', '1 0 1 1 0 1 1 0 1 1 0 1', '1 1 1 1 1 1 1 1 1 1 1 1',
        '1 1 1 1 1 1 1 0 0 0 0 0', '1 1 1 1 1 1 1 1 1 1 1 1'])),                                 // 5
      celesta(1, twelve([TOPS, '0 0 0 0 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 0 0 0 1 0 0'])),          // 3
    ];
    if (key === 'race') return [
      box(1.05, passes(ALL, ALL, ALL, [[25, 30]])),                                             // 4
      bass(1.05),
      harp(1.08, twelve(['1 1 1 1 1 1 1 1 1 1 1 1', '1 1 1 1 1 1 1 1 1 1 1 1', '1 0 1 1 0 1 1 0 1 1 0 1',
        '1 1 1 1 1 1 1 1 1 1 1 1', '1 1 1 1 1 1 1 1 1 1 1 0'])),                                 // 5
      celesta(1, twelve([TOPS, TOPS, '0 0 0 1 0 0 0 0 0 0 0 0'])),                               // 3
      pad([0.7, 0.85, 0.6, 0.8, 0.75, 0.9, 0.65]).mul(S.gain(0.7)),                            // 7
      tick(),
    ];
    // end: slow and warm, the box winding down over the pad; the harp rolls only the first half of each bar.
    return [
      box(0.8, passes(ALL), 0.6),
      pad([1, 0.9, 0.95, 0.85, 1]),                                                             // 5
      harp(0.75, twelve(['1 1 1 1 1 1 0 0 0 0 0 0', HALVES, '1 1 1 1 1 1 0 0 0 0 0 0', ROOTS])).mul(S.gain(0.85)), // 4
      bass(0.85, twelve([ROOTS, HALVES, ROOTS])),                                               // 3
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'town';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G.all * (G[key] ?? 1))), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'town');
  return soundtrack;
}
