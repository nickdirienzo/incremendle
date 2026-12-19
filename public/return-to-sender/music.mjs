// Phase arrangements of The Wink on Marrow Lane (slopwave r-b398fc1cf152): summer-night ambient pads in Eb major
// pentatonic (Eb F G Bb C only), the same scale as the game's sound effects (scale('major pentatonic', 63)).
// The 48-bar form (A1 the wink, left open | B1 the scurry | A2 closing on Eb | C the hush, single blinks |
// B2 the scurry, higher | A3 the return on a stack of fifths) keeps its notes in every phase; phases change
// layers, tempo and tone, never key. Pass-level cycles of 3, 5 and 7 passes (pad filter, blink rests, the octave
// shimmer) run against each other, and the swarm's stray blinks sit on an 11-bar cycle against the 48-bar form,
// so the dusk texture repeats exactly only after 105 passes (about 5.6 hours).
//
// Synth voices only (sine, sawtooth, triangle): no samples, no soundfonts. The game calls
//   createMusic(A, { song }) with song = () => (soundtrack ??= createSoundtrack(music.strudel))(phaseKey()).
// This module never starts playback or changes global tempo.
import { createParts } from './song.mjs';

export const phases = {
  dusk: { name: 'Lamps on, a few fireflies', bpm: 60 },      // pad, sub, the wink on some passes
  dark: { name: 'Lamps out, the swarm is thick', bpm: 64 },  // + stray blinks, a slow soft arpeggio, brighter pad
  moon: { name: 'The Other Moon is up', bpm: 62 },           // widest: a crown pad an octave up, the motif in full
  end: { name: 'Everything put back', bpm: 56 },             // a calm, thinned-out reprise
};

const BARS = 48;
// Pad voicing and sub root per chord, and the chord per bar (v1/harmony.json).
const VOICE = {
  Eb69: 'g3,bb3,c4,f4', Cm7: 'bb3,c4,eb4,g4', Bbsus: 'f3,bb3,eb4,f4', F9sus: 'f3,c4,eb4,g4',
  Gm7sus: 'g3,c4,f4,bb4', Eb59: 'eb3,bb3,f4,c5',
};
const PROG = ('Eb69 Eb69 Cm7 Cm7 Bbsus Bbsus F9sus F9sus ' +    // A1
  'Gm7sus Gm7sus Cm7 Cm7 F9sus F9sus Bbsus Bbsus ' +           // B1
  'Eb69 Eb69 Cm7 Cm7 Bbsus F9sus Bbsus Eb69 ' +                // A2
  'Cm7 Cm7 Gm7sus Gm7sus Cm7 Cm7 F9sus Bbsus ' +               // C
  'Gm7sus Gm7sus Cm7 Cm7 F9sus F9sus Bbsus Bbsus ' +           // B2
  'Eb69 Eb69 Cm7 Cm7 Bbsus F9sus Bbsus Eb59').split(' ');      // A3
const VOICING = PROG.map(c => VOICE[c]);
// Sections (1-based bars).
const A1 = [[1, 8]], B1 = [[9, 16]], A2 = [[17, 24]], C = [[25, 32]], B2 = [[33, 40]], A3 = [[41, 48]];

const perBar = list => '<' + list.join(' ') + '>';
// Which bars of a pass play (1) or rest (0): one 48-bar list per pass, given as the bar ranges that rest.
const span = ranges => Array.from({ length: BARS }, (_, i) =>
  ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [];
const WHOLE = [[1, BARS]];

export function createSoundtrack(S) {
  const [sub, padStem, blinks] = createParts(S);
  const cache = new Map();
  const midi = n => (typeof n === 'number' ? n : S.noteToMidi(n));
  const shift = (p, by) => p.fmap(v => ({ ...v, note: midi(v.note) + by }));
  // One step per complete 48-bar pass ('/48').
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;

  // Gain trims. Measured on the music bus at unity (.slopwave/work/return-to-sender/integration/phase-check.mjs)
  // the four phases already sit within 0.5 dB of each other, so the phase trims stay at 1.
  const G = { pad: 1, sub: 1, blink: 1, arp: 1, dusk: 1, dark: 1, moon: 1, end: 1 };

  // The pad: two sawtooths detuned +-7 cents, spread left and right, over a triangle; long attack, low-passed.
  const pad = (g = 1, lpf = 950) => S.stack(
    shift(padStem, 0.07).lpf(lpf).pan(0.3),
    shift(padStem, -0.07).lpf(lpf).pan(0.7),
    padStem.s('triangle').lpf(lpf * 1.6).pan(0.5).mul(S.gain(0.9)),
  ).room(0.6).roomsize(6).mul(S.gain(0.75 * g * G.pad));
  const subVoice = (g = 1) => sub.lpf(250).mul(S.gain(g * G.sub));
  // Firefly blinks: the short sine motif with a faint glassy FM edge and a wide room.
  const blink = (g = 1) => blinks.fm(0.5).fmh(3).room(0.7).roomsize(7).mul(S.gain(g * G.blink));
  // The blinks an octave up, much softer, a little late: another firefly answering from further off.
  const shimmer = (g = 1) => shift(blinks, 12).late(0.11).pan(0.3).room(0.8).roomsize(8)
    .mul(S.gain(0.2 * g * G.blink));
  // The swarm: stray single blinks on an 11-bar cycle, so they never land in the same place in the 48-bar form
  // twice running (they line up again after 11 passes). Pentatonic, so every one fits every chord.
  const swarm = (g = 1) => S.note(perBar([
    '[~ ~ ~ g6 ~ ~ ~ ~]', '~', '[~ ~ ~ ~ ~ ~ c6 ~]', '[~ bb5 ~ ~ ~ ~ ~ f6]', '~', '[~ ~ ~ ~ eb6 ~ ~ ~]',
    '[~ ~ g5 ~ ~ ~ ~ ~]', '[~ ~ ~ ~ ~ c6 ~ bb5]', '~', '[~ f6 ~ ~ ~ ~ ~ ~]', '[~ ~ ~ ~ ~ ~ ~ g6]',
  ])).s('sine').attack(0.003).decay(0.35).sustain(0).release(0.6).fm(0.4).fmh(3)
    .pan(perBar([0.25, 0.75, 0.4, 0.8, 0.2, 0.65, 0.35])).room(0.8).roomsize(8).mul(S.gain(0.085 * g * G.blink));
  // A slow soft arpeggio: each bar's pad voicing in quarter notes, round and low-passed, under the effects.
  const ARP_CELLS = [['0', '2', '1', '3'], ['~', '1', '2', '3'], ['0', '~', '3', '2'], ['~', '2', '~', '1']];
  const arpBar = (c, i) => {
    const ns = c.split(',').map(midi);
    return '[' + ARP_CELLS[(i + (i >> 3)) % 4].map(k => (k === '~' ? '~' : ns[+k])).join(' ') + ']';
  };
  const arp = (g = 1, lpf = 1500) => S.note(perBar(VOICING.map(arpBar))).s('triangle')
    .attack(0.03).decay(0.7).sustain(0.1).release(0.9).lpf(lpf).pan('<0.38 0.62 0.45 0.58>').room(0.6).roomsize(6)
    .mul(S.gain(0.1 * g * G.arp));
  // The crown: the voicing again an octave up, quiet and bright, for the widest spread.
  const crown = (g = 1, lpf = 1900) => S.note(perBar(VOICING.map(c => `[${c.split(',').map(n => midi(n) + 12).join(',')}]`)))
    .s('triangle').attack(2).decay(0.5).sustain(0.8).release(3).legato(1).lpf(lpf).pan(0.5).room(0.7).roomsize(8)
    .mul(S.gain(0.035 * g * G.pad));

  const build = key => {
    if (key === 'dark') {
      // The swarm is thick: the wink every pass (the hush stays hushed one pass in three), stray blinks all
      // round it, the shimmer two passes in three, the slow arpeggio (out for the hush or a strain on a 5-pass
      // cycle), the pad a little brighter.
      return [
        pad(0.95, cyc([1150, 1050, 1250, 1100, 1200, 1000, 1180])),                                // 7
        subVoice(0.9),
        blink(1).mask(rests(ALL, C, ALL)),                                                         // 3
        shimmer(1).mask(rests(ALL, WHOLE, ALL)),                                                   // 3
        swarm(1),                                                                                  // 11 bars
        arp(1, cyc([1500, 1300, 1700, 1400, 1600])).mask(rests(C, ALL, A1, ALL, [...C, ...B2])),   // 5
      ];
    }
    if (key === 'moon') {
      // The Other Moon: the motif in full every pass with its shimmer (out in the hush one pass in seven), the
      // pad brightest with the crown voicing an octave above, a few stray blinks left over from the swarm.
      return [
        pad(1, cyc([1350, 1250, 1450])),                                                           // 3
        crown(1, cyc([1900, 1700, 2100, 1800, 2000])),                                             // 5
        subVoice(0.9),
        blink(1.1),
        shimmer(1.1).mask(rests(ALL, ALL, ALL, ALL, ALL, ALL, C)),                                 // 7
        swarm(0.7),
      ];
    }
    if (key === 'end') {
      // Everything put back: the pad warm and darker, the sub, the wink quiet and only in the A strains and the
      // hush on most passes (the scurry comes back one pass in three). No shimmer, no swarm.
      return [
        pad(1, cyc([820, 760, 880, 790, 850])),                                                    // 5
        subVoice(1),
        blink(0.7).mask(rests([...B1, ...B2], [...B1, ...B2], ALL)),                               // 3
      ];
    }
    // dusk: the pad on a slow filter drift by pass (7), the sub, the wink by pass (5): A strains and the hush;
    // resting in A1 and the hush; full; only the hush and A3; resting in B1 and A2. The shimmer one pass in three.
    return [
      pad(1, cyc([950, 850, 1080, 900, 1020, 800, 980])),                                          // 7
      subVoice(1),
      blink(1).mask(rests([...B1, ...B2], [...A1, ...C], ALL, [[1, 24], ...B2], [...B1, ...A2])),  // 5
      shimmer(1).mask(rests(WHOLE, WHOLE, ALL)),                                                   // 3
    ];
  };

  const soundtrack = (phaseKey) => {
    const key = phases[phaseKey] ? phaseKey : 'dusk';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(phases[key] ? key : 'dusk');
  return soundtrack;
}
