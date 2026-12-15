// Phase arrangements of The Teaspoons' Heave (slopwave r-8edb0ab4b0c2), a quiet call-and-response sea shanty in
// A hirajoshi (A B C E F), the same five notes as the game's sound effects (hirajoshi rooted on A, midi 57).
// The 72-bar form (Intro | A | A' | B chorus | A3 | C break | B' | A | Out) keeps its notes in every phase; phases
// change tempo, who sings which lines, layers and filters, never key. The tune is one line that two groups share:
// ROLES marks each bar as a solo call (c), the crew's refrain (r), everyone (t, the chorus), the break (b) or no tune (-).
//   table  100 BPM: one concertina sings calls and refrains alike over the drone, a soft stomp and spoons. No claps.
//   party  104 BPM: a fiddle takes the refrain, claps join under it, the left hand plays, held chords in the chorus.
//   allday 108 BPM: everything; the refrain doubled, a whistle an octave up on some passes, off-beat spoons.
//   end     80 BPM: a slow procession: held chords, the tune broad, the fiddle on the refrains, a slow stomp, no claps.
// Pass-level cycles of 2, 3, 4, 5 and 7 passes (who plays what, filters, doublings) run against each other, so a
// phase's exact texture returns only after many passes; one pass is 160 s (allday) to 216 s (end).
//
// Voices: the local General MIDI soundfonts gm_accordion (tune, left hand, held chords, the drone) and gm_fiddle
// (refrain, break); the session's triangle bass, sine stomp, noise clap (exactly on beats 2 and 4) and noise spoons;
// a sine whistle. The session render is synth only; the sampled voices are checked in the phase check, not by it.
// The game calls createMusic(A, { soundfonts: true, song }) with song = () => soundtrack(key), and needs
// "@strudel/soundfonts" in its import map.
// This module never starts playback, hushes or changes global tempo; each result is [key, pattern, cps], cached.
import { createParts } from './song.mjs';

export const phases = {
  table: { name: 'One table', bpm: 100 },
  party: { name: 'The Back Room', bpm: 104 },
  allday: { name: 'Breakfast all day', bpm: 108 },
  end: { name: 'The send-off', bpm: 80 },
};

export const BARS = 72;
// One character per bar (harmony.json): - no tune, c call, r refrain, t everyone, b break.
export const ROLES = '------rrccrrccrrccrrccrrttttttttccrrccrrbbbbbbbbttttttttccrrccrrccrrrrtt';
// One or two chords per bar (harmony.json), all inside A B C E F.
export const CHORDS = ('Am Am Am Am Am Am F E>Am Am Am F E Am E F E>Am Am Am F E Am E F E>Am F F Am Am F F E E ' +
  'F E F E Am Am F E>Am Am F Am E Am F E Am F F Am Am F C E Am Am Am F E Am E F E>Am Am E F E>Am F E>Am Am Am').split(' ');
const PAD = { Am: 'a3,c4,e4', F: 'a3,c4,f4', E: 'b3,e4,a4', C: 'b3,c4,e4' };

// Bar predicates (0-based bar within a pass) and pass masks: pick(f, g, ...) is one 72-bar list per pass.
const role = chars => i => chars.includes(ROLES[i]);
const sec = (...n) => i => n.includes(i >> 3);       // 0 Intro, 1 A, 2 A', 3 B, 4 A3, 5 C, 6 B', 7 A, 8 Out
const both = (f, g) => i => f(i) && g(i);
const but = (f, g) => i => f(i) && !g(i);
const all = () => true, none = () => false;
const pick = (...list) => '<' + list.flatMap(f => Array.from({ length: BARS }, (_, i) => (f(i) ? 1 : 0))).join(' ') + '>';

export function createSoundtrack(S) {
  const [low, middle, high, kick, snare, hat] = createParts(S);
  const cache = new Map();
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(4)).join(' ')}>/${BARS}`;
  const up = (p, by) => p.fmap(v => ({ ...v, note: (typeof v.note === 'number' ? v.note : S.noteToMidi(v.note)) + by }));

  // ===== TRIMS: per-layer and per-phase gains; rebalance here after npm run mix -- flash-in-the-pan. =====
  const G = {
    drone: 1, bass: 1.25, hand: 1, pad: 1, reed: 1, fiddle: 1, whistle: 1, perc: 1,   // layers
    table: 1, party: 1, allday: 1, end: 1,                                          // phases (phase-levels.json)
  };

  // The stems keep their own notes, levels and note lengths; only the voice changes. (No .legato() here: the stems
  // carry per-note lengths, including notes held across a bar line.)
  const reed = (p, release = 0.12) => p.s('gm_accordion').attack(0.02).decay(0.05).sustain(1).release(release);
  const bow = p => p.s('gm_fiddle').attack(0.04).decay(0.05).sustain(1).release(0.18);

  // The drone: an open fifth on the accordion, the bellows turning every bar (the sample fades about 12 dB over five
  // seconds when held, measured in the phase check, so it is not held longer). It sounds through the seam on purpose.
  const drone = (g = 1) => S.note('[a2,e3]').s('gm_accordion').attack(0.4).decay(0.1).sustain(1).release(0.9)
    .legato(0.97).lpf(cyc([700, 620, 780, 660, 740])).pan(0.5).room(0.3).gain(0.045 * g * G.drone);                 // 5
  const bass = (f = 1, g = 1) => low.lpf(680 * f).mul(S.gain(g * G.bass));
  // Left hand: the stem's dyads (chops on 2 and 4, held in the chorus, every off-beat in the break).
  const hand = (bars = pick(all), f = 1, g = 1) => reed(middle, 0.06).lpf(cyc([1500, 1250, 1700, 1350], f))       // 4
    .pan(0.4).room(0.25).mask(bars).mul(S.gain(1.2 * g * G.hand));
  // Held accordion chords, one or two per bar; bar 72 is left empty so the seam stays thin.
  const padPattern = '<' + CHORDS.map((c, i) => i === BARS - 1 ? '~'
    : c.includes('>') ? '[' + c.split('>').map(x => `[${PAD[x]}]`).join(' ') + ']' : `[${PAD[c]}]`).join(' ') + '>';
  const pad = (bars = pick(all), g = 1, f = 1) => S.note(padPattern).s('gm_accordion')
    .attack(0.25).decay(0.2).sustain(0.8).release(0.5).legato(0.94).lpf(cyc([1300, 1100, 1450], f))                // 3
    .pan(0.44).room(0.45).mask(bars).gain(0.04 * g * G.pad);
  // The tune on the concertina / on the fiddle / a whistle an octave up, each for the bars it is given.
  const squeeze = (bars, f = 1, g = 1, room = 0.35) => reed(high).lpf(cyc([1900, 1650, 2100], f))                  // 3
    .pan(0.6).room(room).roomsize(3).mask(bars).mul(S.gain(1.3 * g * G.reed));
  const fiddle = (bars, f = 1, g = 1, room = 0.4) => bow(high).lpf(cyc([2000, 1750, 2200, 1850, 2100], f))         // 5
    .pan(0.36).room(room).roomsize(3).mask(bars).mul(S.gain(1.2 * g * G.fiddle));
  const whistle = (bars, g = 1) => up(high, 12).s('sine').attack(0.03).decay(0.1).sustain(0.8).release(0.12)
    .pan(0.7).room(0.6).roomsize(4).mask(bars).mul(S.gain(0.3 * g * G.whistle));
  // The session's percussion stems are very quiet alone (phase-layers.json: claps and spoons peaked 30-40 dB under
  // the tune), so each gets a fixed lift here: STOMP, CLAP, SPOONS.
  const STOMP = 2.2, CLAP = 10, SPOONS = 6;
  const stomp = (g = 1, bars = pick(all)) => kick.lpf(220).mask(bars).mul(S.gain(STOMP * g * G.perc));
  const clap = (g = 1, bars = pick(all)) => snare.hpf(1100).lpf(3400).pan(0.56).room(0.3).mask(bars).mul(S.gain(CLAP * g * G.perc));
  const spoons = (g = 1) => hat.hpf(5200).pan(0.66).mul(S.gain(cyc([1, 0.8, 0.92, 0.72, 0.86], SPOONS * g * G.perc)));   // 5
  // The same spoons an eighth later (the off-beats), never in the last bar.
  const offSpoons = (g, bars) => hat.late(1 / 8).hpf(6000).pan(0.3).mask(bars).mask(pick(i => i < BARS - 1)).mul(S.gain(SPOONS * g * G.perc));

  const tune = role('crtb'), lines = role('cr'), call = role('c'), refrain = role('r'), chorus = role('t'), brk = role('b');
  const build = key => {
    if (key === 'table') return [
      ['drone', drone(1)], ['bass', bass(0.9, 0.9)], ['stomp', stomp(0.7)], ['spoons', spoons(0.55)],
      // one concertina: calls plain, refrains a little softer and darker; the break only every other pass
      ['call', squeeze(pick(role('ct'), but(role('ctb'), sec(8)), role('ct')), 0.9)],                             // 3
      ['refrain', squeeze(pick(refrain), 0.75, 0.8)],
      ['hand', hand(pick(none, role('tb'), both(all, sec(3, 5, 6, 7, 8))), 0.85, 0.8)],                           // 3
      ['pad', pad(pick(none, chorus), 0.7, 0.85)],                                                                // 2
    ];
    if (key === 'party') return [
      ['drone', drone(0.9)], ['bass', bass(1)], ['stomp', stomp(0.9)], ['clap', clap(0.8)], ['spoons', spoons(0.85)],
      ['hand', hand(pick(all, but(all, sec(0)), all), 1)],                                                        // 3
      ['call', squeeze(pick(role('ct'), role('c'), role('ctb'), role('ct'), role('c')), 1)],                      // 5
      // the response voice: the fiddle has the refrain every pass, and the break or the chorus on others
      ['refrain', fiddle(pick(role('rb'), role('rtb'), role('r'), role('rb')), 1)],                               // 4
      ['pad', pad(pick(chorus, role('tb')), 1)],                                                                  // 2
    ];
    if (key === 'allday') return [
      ['drone', drone(0.9)], ['bass', bass(1.08, 1.05)], ['stomp', stomp(1)], ['clap', clap(1)], ['spoons', spoons(1.1)],
      ['offspoons', offSpoons(1, pick(role('tb'), role('rtb'), none))],                                         // 3
      ['hand', hand(pick(all), 1.12, 1.05)],
      ['call', squeeze(pick(role('ct'), role('ctb'), role('ct'), role('c')), 1.1)],                               // 4
      ['refrain', fiddle(pick(role('rtb'), role('rb'), role('rt'), role('rtb'), role('rb')), 1.1)],               // 5
      // the crew is bigger: the concertina doubles the refrain on two passes in three
      ['crew', squeeze(pick(refrain, none, both(refrain, sec(4, 7, 8))), 0.8, 0.6)],                              // 3
      ['whistle', whistle(pick(none, brk, role('t'), none, both(tune, sec(7, 8)), role('tb'), none))],            // 7
      ['pad', pad(pick(role('tb'), chorus, role('trb')), 1.1, 1.1)],                                              // 3
    ];
    // end: the procession. Slow, held chords throughout, the tune broad, no claps, no spoons.
    return [
      ['drone', drone(1)], ['bass', bass(0.85, 0.85)], ['stomp', stomp(0.6, pick(but(all, sec(0))))],
      ['pad', pad(pick(all), 1.5, 0.9)],
      ['call', squeeze(pick(role('ctb'), role('ct'), role('c')), 0.85, 0.95, 0.6)],                               // 3
      ['refrain', fiddle(pick(role('r'), role('rb')), 0.9, 0.95, 0.6)],                                           // 2
      ['crew', squeeze(pick(none, both(refrain, sec(8)), refrain, none, role('rt')), 0.75, 0.55, 0.6)],           // 5
      ['fiddle chorus', fiddle(pick(none, none, chorus), 0.85, 0.7, 0.6)],                                        // 3
    ];
  };

  const soundtrack = fullKey => {
    const k = String(fullKey).split('+')[0];
    const key = Object.hasOwn(phases, k) ? k : 'table';
    if (cache.has(key)) return cache.get(key);
    const result = [key, S.stack(...build(key).map(([, p]) => p)).mul(S.gain(G[key] ?? 1)), phases[key].bpm / 240];
    cache.set(key, result);
    return result;
  };
  // For the phase check only: the named layers of a phase, each with the phase gain applied.
  soundtrack.layers = key => build(key).map(([name, p]) => [name, p.mul(S.gain(G[key] ?? 1))]);
  return soundtrack;
}
