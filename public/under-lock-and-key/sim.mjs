// Headless pacing sim for Under Lock and Key: node public/under-lock-and-key/sim.mjs [--quiet]
// A reasonable player: holds until the last square freezes (with a little human slop), ~0.6 s between holds,
// buys the cheapest affordable lesson, opens the cheapest door the Book allows, keeps a third of the mice
// on lookout once Pica turns up, plays 30-minute sittings with 3 hours away between them.
import * as E from './economy.mjs';

const quiet = process.argv.includes('--quiet');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const S = E.defaults();
const DT = 0.1;
let played = 0, sitting = 1, sitT = 0, lastBuy = 0;
const buys = [], gaps = [], marks = [];
const fmt = s => `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SITTING = 30 * 60, AWAY = 3 * 3600;

function shop() {
  for (;;) {
    const opts = E.LESSONS.filter(l => E.lessonVisible(S, l) && !E.lessonMaxed(S, l)).map(l => [l, E.lessonCost(S, l)]);
    for (const [l] of opts) S.seen[l.id] = 1;
    // a sensible player saves for the next square when a door is waiting on it
    const blocked = E.ROOMS.some(r => r.of && !S.rooms.includes(r.id) && S.rooms.includes(r.of[0]) && S.rooms.includes(r.of[1]) && E.tier(r.id) > E.dents(S));
    const anyOpen = E.ROOMS.some(r => r.of && !S.rooms.includes(r.id) && S.rooms.includes(r.of[0]) && S.rooms.includes(r.of[1]) && E.tier(r.id) <= E.dents(S));
    let pool = opts;
    if (blocked && !anyOpen) { const sq = opts.find(([l]) => l.id === 'squares'); if (sq) pool = [sq, ...opts.filter(([l, c]) => l.silly ? false : c <= sq[1] * 0.25)]; }
    const ok = pool.filter(([, c]) => c <= S.ticks).sort((a, b) => a[1] - b[1]);
    if (!ok.length) return;
    const [l] = ok[0]; E.buy(S, l.id);
    buys.push([played, l.id, E.lv(S, l.id)]); gaps.push(played - lastBuy); lastBuy = played;
  }
}
function arrange() {
  const want = E.picaOn(S) ? Math.round(S.mice / 3) : 0;
  S.jobs.watch = Math.min(want, S.mice); S.jobs.pour = S.mice - S.jobs.watch;
}
function pickDoor() {
  if (S.armed || !E.canPress(S)) return;
  const doors = E.ROOMS.filter(r => r.of && !S.rooms.includes(r.id) && S.tonight.includes(r.of[0]) && S.tonight.includes(r.of[1]) && E.tier(r.id) <= E.dents(S));
  doors.sort((a, b) => E.tier(a.id) - E.tier(b.id));
  if (doors[0]) S.armed = [...doors[0].of];
}

let holdLeft = 0, target = 0, wait = 0, dawnWait = 0, finaleT = -1;
while (!S.ended && played < 20 * 3600) {
  // sittings
  if (sitT >= SITTING && S.nightOn === false) {
    const n = E.offline(S, AWAY); sitting++; sitT = 0;
    marks.push([played, `--- sitting ${sitting} (away 3h: +${n} ticks offline) ---`]);
  }
  played += DT; sitT += DT;
  if (!S.nightOn) {
    dawnWait += DT; shop();
    if (dawnWait > 6) { dawnWait = 0; E.startNight(S); arrange(); }
    continue;
  }
  if (finaleT >= 0) { finaleT += DT; if (finaleT >= E.STILL) { S.ended = true; marks.push([played, '=== ENDING: Nib checks the Star Room ===']); } continue; }
  if (E.starReady(S)) { finaleT = 0; marks.push([played, '=== the Star Room: hold back ===']); continue; }
  const ev = E.tick(S, DT);
  if (ev.some(e => e.type === 'dawn')) {
    const d = ev.find(e => e.type === 'dawn');
    marks.push([played, `dawn night ${S.night}: +${d.ticks} ticks, ${d.rounds ? 'ROUND' : 'part'} ${d.rooms}/${S.rooms.length}, at ${E.clock(S)}, ${S.rooms.length} rooms, ${E.nightHours(S)}h, sq ${E.dents(S)}, mice ${S.mice}, pinched ${d.pinched}`]);
    holdLeft = 0; continue;
  }
  if (holdLeft > 0) {
    holdLeft -= DT;
    if (holdLeft <= 0) {
      const r = E.release(S, target);
      for (const e of r.ev) if (e.type === 'found') marks.push([played, `found ${e.room}`]);
      wait = 0.6;
    }
  } else if ((wait -= DT) <= 0) {
    pickDoor(); shop(); arrange();
    if (S.done && !S.armed) { const ev2 = E.dawn(S); const d = ev2[0]; marks.push([played, `dawn night ${S.night} (stood by early at ${E.clock(S)}): +${d.ticks} ticks, ${S.rooms.length} rooms, ${E.nightHours(S)}h, sq ${E.dents(S)}, mice ${S.mice}, pinched ${d.pinched}`]); continue; }
    const d = E.dents(S), slop = (rnd() - 0.35) * 0.9;
    target = d + slop; holdLeft = Math.max(0.3, target / E.freezeRate(S));
  }
}
if (!quiet) {
  let lastLine = 0;
  for (const [t, m] of marks) console.log(fmt(t), m);
}
const g = gaps.slice(1).sort((a, b) => a - b);
console.log(`\nplayed ${fmt(played)} (${(played / 3600).toFixed(2)} h) over ${sitting} sittings, night ${S.night}, ${buys.length} purchases`);
console.log(`median gap ${g[g.length >> 1]?.toFixed(0)}s, p90 ${g[Math.floor(g.length * 0.9)]?.toFixed(0)}s, max ${g[g.length - 1]?.toFixed(0)}s`);
console.log('purchases:', buys.map(([t, id, l]) => `${fmt(t)} ${id}${l > 1 ? l : ''}`).join(' · '));
