// Phase arrangements of Haunted Earlier Dub (slopwave r-cd9b878ee0ee), a steppers dub riddim in G blues
// (G Bb C Db D F), the same notes as the game's sound effects (scale('blues', 55)). The 48-bar form
// (A1 riddim | A2 + the reed call | B roots Bb F C D | A3 | C the dub breakdown | A4 outro) keeps its notes in every
// phase; phases change layers, tempo, filters and echo, never key. A '+band' key adds the brass band the player hires.
// Pass-level cycles of 3, 4 and 5 passes (lead rests, skank filter, echo throws) run against each other, so a
// phase's texture repeats exactly only after 60 passes (over two hours).
//
// Voices: the session's triangle bass doubled by a sine sub, gm_percussive_organ skank, gm_accordion as the
// melodica, gm_trombone / gm_trumpet / gm_tuba band, the session's sine kick, noise rim (exactly on beat 3) and hats,
// plus a pink-noise shaker. Dub echo is Strudel's delay on orbit 2 (a dotted eighth at each phase's tempo).
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(key).
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  solo: { name: 'Dilly alone', bpm: 76 },               // bass, kick and rim, a sparse skank
  crowd: { name: 'The crowd gathers', bpm: 80 },        // + hats, full skank with echo throws, the lead some passes
  full: { name: 'The whole pitch', bpm: 84 },           // + shaker, the lead most passes
  storm: { name: 'The storm: everyone joins in', bpm: 92 }, // everything, the band whether or not it was hired
  end: { name: 'Best in Show', bpm: 68 },               // slow and warm: held organ, the lead with long echoes
};

const BARS = 48;
const A_R = ['G', 'G', 'G', 'G', 'C', 'C', 'G', 'G'], B_R = ['Bb', 'Bb', 'F', 'F', 'C', 'C', 'D', 'D'], C_R = ['G', 'G', 'C', 'C', 'Bb', 'Bb', 'F', 'D'];
const ROOTS = [...A_R, ...A_R, ...B_R, ...A_R, ...C_R, ...A_R];
const SEC = [1, 2, 3, 4, 5, 6].flatMap(s => Array(8).fill(s));   // 3 = B, 5 = C
// Brass voicings, held organ chords and tuba roots, all in G blues.
const STAB = { G: 'g3,as3,d4', C: 'g3,c4,f4', Bb: 'f3,as3,d4', F: 'f3,g3,c4', D: 'd3,g3,c4' };
const TOP = { G: 'd5', C: 'f5', Bb: 'd5', F: 'c5', D: 'd5' };
const HELD = { G: 'g3,as3,d4,f4', C: 'g3,as3,c4,f4', Bb: 'as3,d4,f4,g4', F: 'f3,g3,c4', D: 'd3,g3,c4' };
const TUBA = { G: 'g1', C: 'c2', Bb: 'as1', F: 'f1', D: 'd2' };

const perBar = list => '<' + list.join(' ') + '>';
const bars = f => Array.from({ length: BARS }, (_, i) => f(i));
const span = ranges => Array.from({ length: BARS }, (_, i) => ranges.some(([a, b]) => i + 1 >= a && i + 1 <= b) ? 0 : 1);
const passes = (...list) => '<' + list.map(span).flat().join(' ') + '>';
const ALL = [];

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;
  // Layer and phase trims, balanced in game with npm run mix -- just-for-show.
  const G = { bass: 1, sub: 1, skank: 1, lead: 1, brass: 1, perc: 1, solo: 1, crowd: 1, full: 1, storm: 0.92, end: 1 };
  const smp = (p, name, release) => p.s(name).attack(0.005).decay(0.05).sustain(1).release(release);

  const bass = (f = 1) => S.stack(
    low.lpf(900 * f).mul(S.gain(G.bass)),
    low.s('sine').attack(0.01).decay(0.3).sustain(0.8).release(0.15).lpf(300).mul(S.gain(0.7 * G.sub)),
  );
  // echo: the dotted-eighth delay on orbit 2, sent harder on the throw bars (4-pass and 5-pass cycles)
  const skank = (bpm, f = 1, thin = '1') => smp(middle, 'gm_percussive_organ', 0.08).legato(0.6)
    .lpf(cyc([2400, 1900, 2800, 2100], f)).pan(0.38).room(0.3)                                                // 4
    .delay(`<${[0.12, 0.3, 0.12, 0.42, 0.2].map(v => `${v}!${BARS}`).join(' ')}>`).delaytime(0.75 * 60 / bpm).delayfeedback(0.42).orbit(2)  // 5
    .mask(thin).mul(S.gain(1.6 * G.skank));
  const lead = (bpm, f = 1, rests = passes(ALL)) => smp(high, 'gm_accordion', 0.3).lpf(2600 * f).pan(0.62).room(0.45)
    .delay(0.3).delaytime(0.75 * 60 / bpm).delayfeedback(0.5).orbit(2)
    .mask(rests).mul(S.gain(1.1 * G.lead));
  const kickV = (g = 1, m = '1') => kick.lpf(260).mask(m).mul(S.gain(0.9 * g * G.perc));
  const rim = (g = 1) => snare.hpf(900).lpf(4200).room(0.3).mul(S.gain(0.9 * g * G.perc));
  const hats = (g = 1) => hat.hpf(6000).pan(0.7).mul(S.gain(cyc([1, 0.8, 0.92, 0.74, 0.88], g * G.perc)));       // 5
  const shaker = (g = 1) => S.s('pink*8').decay(0.04).sustain(0).hpf(4500).gain('[.05 .12 .07 .12]*2').pan(0.3)
    .mask(perBar(bars(i => SEC[i] === 5 && (i % 8 === 3 || i % 8 === 7) ? 0 : 1))).mul(S.gain(g * G.perc));
  // The band: stabs on the off-beats in bars 4 and 8 of each section, long tones through B and C, tuba on 1 and 3.
  const brass = (g = 1, every = false) => S.stack(
    S.note(perBar(bars(i => (every ? i % 2 === 1 : i % 4 === 3) && SEC[i] !== 5 ? `[~ [${STAB[ROOTS[i]]}] ~ [${STAB[ROOTS[i]]}] ~ ~ ~ [${STAB[ROOTS[i]]}]]` : '~')))
      .s('gm_trombone').attack(0.01).decay(0.1).sustain(0.7).release(0.08).legato(0.7).gain(0.3).lpf(2400).pan(0.44).room(0.3),
    S.note(perBar(bars(i => (every ? i % 2 === 1 : i % 4 === 3) && SEC[i] !== 5 ? `[~ ${TOP[ROOTS[i]]} ~ ${TOP[ROOTS[i]]} ~ ~ ~ ${TOP[ROOTS[i]]}]` : '~')))
      .s('gm_trumpet').attack(0.01).decay(0.1).sustain(0.7).release(0.08).legato(0.7).gain(0.22).lpf(3000).pan(0.58).room(0.3),
    S.note(perBar(bars(i => (SEC[i] === 3 || SEC[i] === 5) && i % 2 === 0 ? `[${STAB[ROOTS[i]]}]` : '~')))
      .s('gm_trombone').attack(0.08).decay(0.2).sustain(0.8).release(0.3).legato(0.9).gain(0.2).lpf(1800).pan(0.5).room(0.4),
    S.note(perBar(bars(i => SEC[i] === 5 && (i % 8 === 3 || i % 8 === 7) ? '~' : `[${TUBA[ROOTS[i]]} ~ ${TUBA[ROOTS[i]]} ~]`)))
      .s('gm_tuba').attack(0.01).decay(0.15).sustain(0.6).release(0.1).legato(0.6).gain(0.3).lpf(700),
  ).mul(S.gain(g * G.brass));
  const held = () => S.note(perBar(bars(i => `[${HELD[ROOTS[i]]}]`))).s('gm_percussive_organ').attack(0.3).decay(0.3).sustain(0.8).release(0.6)
    .legato(0.95).gain(0.14).lpf(1500).room(0.5).mul(S.gain(G.skank));

  const build = (key, band) => {
    const bpm = phases[key].bpm;
    if (key === 'solo') return [
      bass(0.85),
      skank(bpm, 0.8, '[0 0 0 1 0 0 0 1]'),                       // only the chops on the and-of-2 and and-of-4
      kickV(0.8, '[1 0 1 0]'), rim(0.8),
      lead(bpm, 0.8, passes([[1, 48]], [[1, 24]], [[1, 48]])),    // the call turns up one pass in three, late
    ];
    if (key === 'crowd') return [
      bass(1), skank(bpm, 1), kickV(1), rim(1), hats(1),
      lead(bpm, 0.9, passes(ALL, [[1, 48]], [[17, 32]])),                                                        // 3
      ...(band ? [brass(1)] : []),
    ];
    if (key === 'full') return [
      bass(1.05), skank(bpm, 1.1), kickV(1.05), rim(1), hats(1.1), shaker(1),
      lead(bpm, 1, passes(ALL, ALL, [[33, 40]])),                                                                // 3
      ...(band ? [brass(1.1)] : []),
    ];
    if (key === 'storm') return [
      bass(1.1), skank(bpm, 1.2), kickV(1.1), rim(1.1), hats(1.2), shaker(1.2), lead(bpm, 1.1), brass(1.2, true),
    ];
    // end: slow and warm
    return [
      bass(0.8), held(), kickV(0.6, '[1 0 1 0]'), rim(0.6),
      skank(bpm, 0.7, '[0 0 0 1 0 0 0 1]'),
      lead(bpm, 0.95), brass(0.7),
    ];
  };

  const soundtrack = fullKey => {
    const [k, extra] = String(fullKey).split('+');
    const key = Object.hasOwn(phases, k) ? k : 'solo', band = extra === 'band';
    const id = key + (band && (key === 'crowd' || key === 'full') ? '+band' : '');
    if (cache.has(id)) return cache.get(id);
    const result = [id, S.stack(...build(key, band)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(id, result);
    return result;
  };
  return soundtrack;
}
