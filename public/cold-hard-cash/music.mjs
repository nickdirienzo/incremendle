// Phase arrangements of Snow by Post (slopwave r-bae9e8bb69df): lo-fi hip hop in F major pentatonic (F G A C D), the
// same scale as the game's sound effects (scale('major pentatonic', 65)). The 64-bar composition (A: the motif over
// F6/9 Dm11 G9sus C6/9sus; A2: the motif with a higher answer; B: Dm11 Am11 with arpeggiated keys and long lead tones;
// A': the return, thinning out so bar 1 comes back cleanly) keeps its notes in every phase. Phases follow Kedge:
//   'window'    (the attic window) keys, bass and soft hats; the kick only in the first half of each bar, a soft
//               snare on 2 and 4; the lead sits out every other pass, the keys filter breathes over three passes.
//   'out'       (the yard and the common) the full beat; the lead skips A2 every other pass.
//   'high'      (the fell and the summit) brighter keys, the lead a little forward every pass.
//   'challenge' (the landlady's challenge) faster, keys filtered down, off-beat sixteenth hats join the eighths.
//   'end'       (posted somewhere warm) slow and roomy, no drums.
// Pass-level cycles of 2 and 3 passes run against each other, so the texture takes 6 passes (about 19 minutes at
// 80 BPM) to repeat exactly. Unknown keys fall back to 'window'. This module never starts playback, hushes, or sets
// tempo; each result is [key, pattern, cps] and is cached per key.
import { createParts } from './song.mjs';

export const phases = {
  window: { name: 'The attic window', bpm: 76 },
  out: { name: 'The yard and the common', bpm: 80 },
  high: { name: 'The fell and the summit', bpm: 84 },
  challenge: { name: "The landlady's challenge", bpm: 88 },
  end: { name: 'Somewhere warm', bpm: 64 },
};

const BARS = 64;
const bars = fn => Array.from({ length: BARS }, (_, i) => (fn(i) ? 1 : 0));
const passes = (...lists) => '<' + lists.flat().join(' ') + '>';
const ALL = bars(() => true);

export function createSoundtrack(S) {
  const [low, mid, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = values => `<${values.join(' ')}>/${BARS}`;
  // Per-phase trims, levelled on the music bus by .slopwave/work/cold-hard-cash/integration/phase-check.mjs (about
  // -43.5 dBFS RMS each at musicTrim 1); re-check in game with npm run mix -- cold-hard-cash.
  const G = { window: 1.05, out: 1, high: 0.95, challenge: 1.15, end: 1.35 };

  // Off-beat sixteenths between the eighth hats, squarely on the grid (same voice as the score's hat).
  const sixteenths = () => S.s('[~ white]*8').hpf(6500).decay(0.02).sustain(0)
    .gain('[0.05 0.035 0.045 0.035]*2').mul(S.gain(0.34 * 0.34));

  const build = key => {
    if (key === 'out') return [
      low, mid.lpf(cyc([1300, 1500, 1200])),
      high.mask(passes(ALL, bars(i => i < 16 || i >= 32))),
      kick, snare, hat,
    ];
    if (key === 'high') return [
      low, mid.lpf(cyc([1700, 1500, 1900])), high.mul(S.gain(1.12)),
      kick, snare, hat,
    ];
    if (key === 'challenge') return [
      low, mid.lpf(cyc([850, 1000, 750])),
      high.mul(S.gain(0.85)).mask(passes(ALL, bars(i => i >= 32))),
      kick, snare, hat, sixteenths(),
    ];
    if (key === 'end') return [
      low.mul(S.gain(0.85)), mid.lpf(1100).room(0.8), high.room(0.8),
    ];
    return [
      low, mid.lpf(cyc([1100, 1300, 950])),
      high.mask(passes(ALL, bars(() => false))),
      kick.mask('1 0').mul(S.gain(0.8)), snare.mul(S.gain(0.55)),
      hat.mask(passes(ALL, bars(i => i >= 8))).mul(S.gain(0.85)),
    ];
  };

  const soundtrack = phaseKey => {
    const key = Object.hasOwn(phases, phaseKey) ? phaseKey : 'window';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  soundtrack.layers = key => build(Object.hasOwn(phases, key) ? key : 'window');
  return soundtrack;
}
