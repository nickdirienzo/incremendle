// Phase arrangements of One Foot Free (slopwave r-ff07b7e53c2b), a rolling 12/8 hauling shanty in D lydian
// (D E F# G# A B C#), the same scale as the game's sound effects (scale('lydian', 62)). No G natural anywhere:
// the harmony leans on the raised fourth (the D-E major vamp, with Bm, F#m and A for contrast).
// The 48-bar composition (A: the squeezebox call and its own answer; B: a chorus where the fiddle answers each
// call; A2: the call with fiddle fills; B2: the chorus with running answers; C: a half-time bridge in B minor
// with the fiddle carrying the tune under a held descant; A': a final chorus that ends on A so bar 48 leans back
// into bar 1's D) keeps its notes in every phase. The beat is the dotted quarter (4 to the bar, 3 eighths each).
// Phases follow the window: the strand is a hummed tune over a drone with a stomp on 1; on the steps the
// squeezebox takes the tune, the bass comes in and a clap joins on the backbeat; the skerries bring the fiddle's
// answers and the tambourine; the far coast is the fullest and brightest; the handover is slower, the tune alone
// over the drone for 16 bars before everyone joins softly.
// Pass-level cycles of 2, 3 and 5 complete 48-bar passes (filters, rests, an octave doubling) run against each
// other, so a phase's texture repeats exactly only after 30 passes (6 of the handover); one pass is 2-2.5 minutes.
//
// Synth voices only (Strudel built-ins): a low-passed square squeezebox (a hummed triangle on the strand), a
// sawtooth squeezebox drone of open fifths, a bowed sawtooth fiddle, a triangle bass, a sine stomp, a white-noise
// clap and tambourine. No samples, no soundfonts. The drone and the square/triangle lead voices are added here;
// they were not part of the session render (which used a low-passed sawtooth lead and no drone). The game calls
// createMusic(A, { song }) with song = () => (soundtrack ??= createSoundtrack(music.strudel))(phaseKey),
// and music.update() on a phase change. Unknown keys fall back to 'strand'. This module never starts playback,
// hushes, or changes global tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  strand: { name: 'The strand', bpm: 84 },        // panes 1-5: a hummed tune over a drone, stomp on 1
  steps: { name: 'The steps', bpm: 88 },          // panes 6-13: squeezebox tune and bass, the clap joins
  skerries: { name: 'The skerries', bpm: 92 },    // panes 14-23: full stomp-and-clap, the fiddle answers
  far: { name: 'The far coast', bpm: 96 },        // panes 24-32: fullest and brightest
  handover: { name: 'The handover', bpm: 78 },    // the ending: the tune alone, then everyone softly
};

const BARS = 48;
// The score's harmony per bar (.slopwave/work/no-stone-unturned/plan.json) as open-fifth drone shapes.
const SHAPE = { D: '[d3,a3]', E: '[e3,b3]', 'F#m': '[fs3,cs4]', A: '[a2,e3]', Bm: '[b2,fs3]' };
const PROG = ('D D E D D D E A ' +             // A verse
  'D E D E Bm E A D ' +                         // B chorus
  'D D E D F#m Bm E A ' +                       // A2 verse
  'D E D E Bm E A D ' +                         // B2 chorus
  'Bm Bm F#m F#m Bm Bm E E ' +                  // C bridge
  'D E D E Bm E D A').split(' ');               // A' final chorus
// Bars (0-based) where the fiddle alone carries the tune: the chorus answers, the verse fills and the bridge.
// Phases without the fiddle sing these on the lead voice so every call is still answered.
const TUNE_BARS = [9, 11, 17, 19, 21, 25, 27, 32, 33, 34, 35, 36, 37, 38, 39];

const span = ranges => Array.from({ length: BARS }, (_, i) =>
  ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
// Which bars of a pass play: one 48-bar list per pass, given as the 1-based bar ranges that rest.
const rests = (...passes) => '<' + passes.map(span).flat().join(' ') + '>';
const ALL = [];
const WHOLE = [[1, BARS]];
const bars = fn => '<' + Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0)).join(' ') + '>';

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  // One step per complete 48-bar pass.
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;
  const midiOf = n => (typeof n === 'number' ? n : S.noteToMidi(n));
  const shift = (p, by) => p.fmap(v => ({ ...v, note: midiOf(v.note) + by }));
  // Per-phase trims, to be measured on the music bus (npm run mix -- no-stone-unturned --music-only).
  const G = { strand: 1, steps: 1.41, skerries: 1.51, far: 1.43, handover: 1.62 };

  // The squeezebox: a low-passed square with a bellows-slow attack (the session render's lead was a sawtooth).
  const box = (p, lpf, g = 1) => p.s('square').lpf(lpf).mul(S.gain(0.62 * g));
  // The hummed tune of the strand: a soft triangle.
  const hum = (p, lpf, g = 1) => p.s('triangle').lpf(lpf).attack(0.06).release(0.28).room(0.4).mul(S.gain(1.5 * g));
  // The fiddle's solo bars on the lead's stem, for phases without the fiddle.
  const answers = mid.mask(bars(i => TUNE_BARS.includes(i)));
  const fiddle = (lpf, g = 1) => mid.lpf(lpf).mul(S.gain(g));
  // The squeezebox drone: one open fifth per bar, the bellows swelling at each bar line.
  const drone = (g = 1, lpf = 460) => S.note('<' + PROG.map(c => SHAPE[c]).join(' ') + '>').s('sawtooth')
    .lpf(lpf).attack(0.3).decay(0.4).sustain(0.85).release(0.45).legato(1).pan(0.45).room(0.3)
    .mul(S.gain(0.03 * g));
  const onOne = kick.mask('1 0 0 0');

  const build = key => {
    if (key === 'steps') return [
      drone(1),
      box(high, cyc([1300, 1150, 1400, 1200, 1350])),                        // 5
      box(answers, 1200, 0.85),
      low.mask(rests(ALL, ALL, [[1, 8]])),                                    // 3: the bass waits out verse 1
      kick.mul(S.gain(0.9)),
      snare.mul(S.gain(0.7)).mask(rests(ALL, [[1, 8]])),                      // 2
    ];
    if (key === 'skerries') return [
      drone(0.8),
      box(high, cyc([1400, 1250, 1500])),                                     // 3
      fiddle(2300).mask(rests(ALL, ALL, ALL, ALL, [[17, 24]])),               // 5: verse 2 without its fills
      low, kick, snare,
      hat.mask(rests(ALL, [[1, 8]])),                                         // 2
    ];
    if (key === 'far') return [
      drone(0.8, cyc([520, 460, 560, 480, 540])),                             // 5
      box(high, 1600, 1.05),
      fiddle(cyc([2600, 2300]), 1.05),                                        // 2
      low, kick, snare, hat.mul(S.gain(1.15)),
      // the tune an octave up, thin and far back, through the choruses of two passes in three
      box(shift(high, 12), 2200, 0.3).pan(0.3).room(0.7)
        .mask(rests([[1, 8], [17, 24], [33, 40]], WHOLE, [[1, 40]])),         // 3
    ];
    if (key === 'handover') {
      const joined = bars(i => i >= 16);
      return [
        drone(1.2, 430),
        box(high, cyc([1150, 1050]), 0.9).room(0.45),                         // 2
        box(answers, 1050, 0.8).room(0.45).mask(bars(i => i < 16)),
        fiddle(1900, cyc([0.6, 0.5, 0.65])).mask(joined),                     // 3
        low.mul(S.gain(0.8)).mask(joined),
        onOne.mul(S.gain(0.7)).mask(joined),
        snare.mul(S.gain(0.45)).mask(bars(i => i >= 24)),
      ];
    }
    // The strand: the drone and a hummed tune (the hummer sings the answers too), a soft stomp on 1.
    return [
      drone(1.1, cyc([440, 400, 480])),                                       // 3
      hum(high, cyc([1100, 950])),                                            // 2
      hum(answers, 1000, 0.85).mask(rests(ALL, ALL, ALL, ALL, [[17, 24]])),   // 5
      onOne.mul(S.gain(0.8)).mask(rests(ALL, ALL, [[33, 40]])),               // 3: no stomp in the bridge
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'strand';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'strand');
  return soundtrack;
}
