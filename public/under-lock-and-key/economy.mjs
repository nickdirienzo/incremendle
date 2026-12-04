// Under Lock and Key: the rules. Pure functions over the save object S, shared by index.html and sim.mjs.
// Bartholomew (a chocolate bar who never sleeps) freezes ice keys in the dents of his squares and opens the
// Ashby Museum's locks, room by room, before dawn melts them. Ticks from checked rooms buy Lessons.

export const HOUR = 20;            // real seconds per museum hour
export const DAWN = 6;             // 06:00
export const BASE_HOURS = 8;       // lights out at 22:00

// Rooms: locks on the round, the two rooms whose wards make its door (recipe), and a hint for the Book.
export const ROOMS = [
  { id: 'hall', name: 'Entrance Hall', locks: 8 },
  { id: 'stair', name: 'Grand Stair', locks: 11 },
  { id: 'cellar', name: 'Cellar', locks: 14 },
  { id: 'portrait', name: 'Portrait Gallery', locks: 20, of: ['hall', 'stair'], hint: 'Between the Hall and the Stair, a great many people have been painted looking disappointed.' },
  { id: 'cloak', name: 'Cloakroom', locks: 17, of: ['hall', 'cellar'], hint: 'Off the Hall, just above the Cellar steps, something smells of wet umbrellas.' },
  { id: 'boiler', name: 'Boiler Room', locks: 20, of: ['stair', 'cellar'], hint: 'Under the Stair and beside the Cellar, a warm room. The Warden will visit briskly.' },
  { id: 'long', name: 'Long Gallery', locks: 28, of: ['portrait', 'stair'], hint: 'From the portraits back towards the landing runs a room of some length.' },
  { id: 'court', name: 'Sculpture Court', locks: 25, of: ['portrait', 'hall'], hint: 'Back from the portraits towards the Hall, a courtyard of people who were too heavy to frame.' },
  { id: 'lost', name: 'Lost Property', locks: 25, of: ['cloak', 'cellar'], hint: 'Whatever the Cloakroom loses goes downstairs, to a room of single gloves.' },
  { id: 'clock', name: 'Clock Room', locks: 28, of: ['boiler', 'portrait'], hint: 'Something ticks between the warm pipes and the painted faces.' },
  { id: 'tea', name: 'Tea Room', locks: 25, of: ['portrait', 'cloak'], hint: 'Where visitors go after the portraits, still wearing their coats.' },
  { id: 'costume', name: 'Costume Room', locks: 34, of: ['tea', 'cloak'], hint: 'Past the teacups and the coat pegs, the coats get older and the hats get much bigger.' },
  { id: 'map', name: 'Map Room', locks: 36, of: ['long', 'clock'], hint: 'Far down the long room, past the ticking, the whole county is drawn on a table.' },
  { id: 'toy', name: 'Toy Room', locks: 36, of: ['lost', 'tea'], hint: 'Lost things and teatime crumbs: a room the children never want to leave.' },
  { id: 'polar', name: 'Polar Hall', locks: 39, of: ['boiler', 'long'], hint: 'Through the warmest door and down the longest room, the coldest room. Bartholomew\'s favourite.' },
  { id: 'archive', name: 'Archive', locks: 39, of: ['lost', 'clock'], hint: 'Lost things that were never claimed, kept in time order, behind a door that ticks.' },
  { id: 'obs', name: 'Observatory', locks: 45, of: ['map', 'polar'], hint: 'Charts of the ground below, ice from the ends of the earth: and above them both, a telescope.' },
  { id: 'music', name: 'Music Room', locks: 45, of: ['toy', 'clock'], hint: 'Toys and clocks both keep time; so does a harpsichord, in the room between.' },
  { id: 'fossil', name: 'Fossil Hall', locks: 48, of: ['polar', 'archive'], hint: 'Colder than the files and older than the ice: the bones of the building\'s oldest visitors.' },
  { id: 'library', name: 'Library', locks: 50, of: ['obs', 'music'], hint: 'Above the stars and the songs, someone has written everything down.' },
  { id: 'attic', name: 'Attic', locks: 56, of: ['library', 'toy'], hint: 'Up from the books, and full of toys too good to throw away.' },
  { id: 'roof', name: 'The Roof', locks: 62, of: ['attic', 'obs'], hint: 'Above the attic and the telescope there is only one place left, and somebody lives there.' },
];
export const BYID = Object.fromEntries(ROOMS.map(r => [r.id, r]));
export const TOTAL_ROOMS = ROOMS.length; // the Star Room is not on the round: no key opens it
export function tier(id) { const r = BYID[id]; return r.of ? Math.max(tier(r.of[0]), tier(r.of[1])) + 1 : 1; }
export function recipeFor(a, b) {
  return ROOMS.find(r => r.of && ((r.of[0] === a && r.of[1] === b) || (r.of[0] === b && r.of[1] === a))) || null;
}
export const pairKey = (a, b) => [a, b].sort().join('+');

// Lessons, bought with Ticks. kind: real or silly. max = levels (1 for one-offs).
export const geo = (base, g) => l => Math.round(base * Math.pow(g, l));
export const LESSONS = [
  { id: 'squares', name: 'Another Square', max: 7, cost: l => [6, 20, 45, 80, 130, 190, 260][l], real: true,
    does: 'Press one more square into a keyhole: one more key per hold, and room for a bigger door.',
    joke: 'A chocolate bar has eight squares. The Warden has decided they are all on duty.' },
  { id: 'colder', name: 'Colder Water', max: 12, cost: geo(4, 1.3), real: true,
    does: 'Fill the dents from somewhere colder: each square freezes faster.',
    levels: ['the fountain', 'the fountain, after midnight', 'the Polar Hall\'s drip tray', 'the gutter on the north side', 'yesterday\'s puddles', 'the Keeper\'s flask (iced tea)', 'the skylight, scraped', 'the vase in the Long Gallery (don\'t)', 'a glacier sample, item 410', 'the coldest tap, run for a long time', 'the inside of the snow globe', 'a cloud, through the skylight (slow)'],
    joke: 'Water from the fountain freezes. Water from the north gutter freezes faster, and has opinions.' },
  { id: 'know', name: 'Know the Building', max: 6, cost: geo(8, 1.45), real: true,
    does: 'Start the round an hour earlier: one more hour of night.',
    levels: ['The cleaners leave at nine, not ten.', 'The last tour never goes upstairs.', 'The Keeper\'s bus is always late.', 'Nobody checks the blinds till seven.', 'The night guard next door waves at nine. He is a lamp post.', 'The clock in the Hall is an hour slow and always has been.'],
    joke: 'Every night the Warden learns a little more about the building. The building learns nothing.' },
  { id: 'crumbs', name: 'Crumb Tin', max: 24, cost: geo(6, 1.12), real: true, needNight: 3,
    does: 'Leave the tin open: one more museum mouse to give a job to.',
    joke: 'Mice do not need keys; they go under doors. They do need crumbs. The Warden pays in shavings.' },
  { id: 'bucket', name: 'Thimble Bucket', max: 8, cost: geo(10, 1.33), real: true, needMice: 2,
    does: 'Pourers fill dents faster: each pourer freezes a key sooner.',
    joke: 'A thimble, technically. To a mouse it is a bucket, and to the Ashby it is item 1,104.' },
  { id: 'towel', name: 'Tea Towel', max: 5, cost: geo(12, 1.4), real: true, needPica: true,
    does: 'A bigger tea towel across the skylight: each lookout blocks 25% more of Pica\'s view.',
    joke: 'It reads "A Present from the Seaside". Pica has never been to the seaside and resents the suggestion.' },
  { id: 'nerve', name: 'Hold Your Nerve', max: 2, cost: l => [10, 45][l], real: true,
    does: 'More time between the last key freezing and the chocolate blooming.',
    joke: 'The Warden now stands in a saucer of snow, which is calming, and also very cold.' },
  { id: 'stamp', name: 'Warden\'s Stamp', max: 3, cost: geo(20, 1.9), real: true, needRooms: 6,
    does: 'A complete round earns a bigger round bonus.',
    joke: 'It says CHECKED in a font from 1890. The Warden stamps the Book the way some people sneeze.' },
  { id: 'twig', name: 'St Barbara\'s Twig', max: 1, cost: () => 2, silly: true,
    does: 'Nothing, yet.',
    joke: 'A cherry twig, cut on the fourth of December and stood in water. They say it blooms by midwinter. The Warden will be watching. He is always watching.' },
  { id: 'cap', name: 'Peaked Cap', max: 1, cost: () => 6, silly: true,
    does: 'Nothing. It is a hat.',
    joke: 'From the Uniform cabinet, size Extra Small. It makes the Warden look official, which is the main thing a warden does.' },
  { id: 'sign', name: '"Please Do Not Touch"', max: 1, cost: () => 12, silly: true,
    does: 'A sign by the Warden\'s plinth.',
    joke: 'Every exhibit has one. The Warden felt left out. Please take a moment to not touch it.' },
  { id: 'mop', name: 'The Mop', max: 1, cost: () => 18, silly: true,
    does: 'Mops up the dawn puddles.',
    joke: 'Each morning the Keeper finds puddles in every room and blames the roof. The roof has had three surveys.' },
  { id: 'polish', name: 'Wrapper Polish', max: 1, cost: () => 24, silly: true,
    does: 'A gleaming wrapper.',
    joke: 'A Warden should shine. Something on the skylight agrees, a little too much.' },
  { id: 'globe', name: 'Snow Globe', max: 1, cost: () => 40, silly: true, needRooms: 14,
    does: 'A snow globe on the plinth.',
    joke: 'From the gift shop: the Ashby, in a globe, in the Ashby. The Warden shakes it on his breaks. He does not take breaks.' },
  { id: 'thermo', name: 'Thermometer', max: 1, cost: () => 32, silly: true, needRooms: 12,
    does: 'Reads the Polar Hall. Says "chilly (approved)".',
    joke: 'From the Polar Hall: it only reads cold, and it is very pleased about it. So is the Warden.' },
];
export const LBYID = Object.fromEntries(LESSONS.map(l => [l.id, l]));

export function defaults() {
  return {
    v: 1, ticks: 0, earned: 0, night: 1, nightOn: true, t: 0, time: 0, ended: false, started: false,
    lv: {}, seen: {}, mice: 0, jobs: { pour: 0, watch: 0 },
    rooms: ['hall', 'stair', 'cellar'], tried: [],
    // tonight (reset at dawn)
    keys: 0, ri: 0, li: 0, tonight: [], rounds: 0, done: false, foundTonight: false, recheck: 0, pinched: 0, nTicks: 0, made: 0,
    copyAcc: 0, pourAcc: 0, armed: null,
    nest: 0, bestRound: 0, finale: 0, stillT: 0, picaMet: false, last: Date.now(),
  };
}

export const lv = (S, id) => S.lv[id] || 0;
export const dents = S => 1 + lv(S, 'squares');
export const nightHours = S => BASE_HOURS + lv(S, 'know');
export const nightLen = S => nightHours(S) * HOUR;
export const lightsOut = S => 22 - lv(S, 'know');
export function clock(S) {
  const h = (lightsOut(S) + S.t / HOUR) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
export const picaOn = S => S.rooms.length >= 8;
// Freezing: charge counts in squares; each square freezes as the charge passes it.
export function freezeRate(S) { return (0.6 + 0.06 * (dents(S) - 1)) * (1 + 0.08 * lv(S, 'colder')); } // squares per second
export function margin(S) { return 0.45 + 0.3 * lv(S, 'nerve'); } // squares of charge between full and blooming
export function pourEvery(S) { return 30 * Math.pow(0.88, lv(S, 'bucket')); }
export function pourRate(S) { return S.jobs.pour / pourEvery(S); } // keys per second
export function copyShare(S) {
  if (!picaOn(S)) return 0;
  return 0.3 * Math.pow(0.7, S.jobs.watch * (1 + 0.25 * lv(S, 'towel')));
}
export const roundLocks = S => S.rooms.reduce((a, id) => a + BYID[id].locks, 0);
export const roomTicks = id => Math.ceil(BYID[id].locks / 7);
export const roundBonus = S => Math.ceil(S.rooms.length / 3) * (1 + lv(S, 'stamp'));

export function lessonVisible(S, l) {
  if (S.seen[l.id]) return true;
  if (S.earned < l.cost(0) * 0.6) return false; // lessons turn up as the ticks come in
  if (l.needNight && S.night < l.needNight) return false;
  if (l.needMice && S.mice < l.needMice) return false;
  if (l.needPica && !S.picaMet) return false;
  if (l.needRooms && S.rooms.length < l.needRooms) return false;
  return true;
}
export const lessonCost = (S, l) => l.cost(lv(S, l.id));
export const lessonMaxed = (S, l) => lv(S, l.id) >= l.max;

export function buy(S, id) {
  const l = LBYID[id]; if (!l || lessonMaxed(S, l)) return false;
  const c = lessonCost(S, l); if (S.ticks < c) return false;
  S.ticks -= c; S.lv[id] = lv(S, id) + 1;
  if (id === 'crumbs') { S.mice += 1; S.jobs.pour += 1; }
  return true;
}

// Spend keys on the round: one round a night, every room in the order it was found. Spare keys wait in the tray.
export function spendKeys(S, ev = []) {
  while (S.keys > 0 && !S.done) {
    if (S.recheck > 0) { S.recheck--; S.keys--; ev.push({ type: 'recheck' }); continue; }
    const room = BYID[S.rooms[S.ri]];
    S.keys--; S.li++; ev.push({ type: 'lock', room: room.id });
    if (S.li >= room.locks) {
      S.li = 0; const n = roomTicks(room.id);
      S.ticks += n; S.earned += n; S.nTicks += n;
      if (!S.tonight.includes(room.id)) S.tonight.push(room.id);
      ev.push({ type: 'room', room: room.id, ticks: n });
      S.ri++;
      if (S.ri >= S.rooms.length) {
        S.done = true; S.rounds++; const b = roundBonus(S);
        S.ticks += b; S.earned += b; S.nTicks += b;
        ev.push({ type: 'round', ticks: b });
      }
    }
  }
  return ev;
}

// Pica copies a share of every key frozen; each whole copy pinches a shiny and costs a re-check.
function copy(S, n, ev) {
  const share = copyShare(S); if (!share || S.done) return;
  S.copyAcc += n * share;
  while (S.copyAcc >= 1) { S.copyAcc -= 1; S.recheck++; S.pinched++; S.nest++; ev.push({ type: 'pinch' }); }
}

// Duty first: the Book only opens to new doors after a complete round, and one new door a night.
export const canPress = S => S.done && !S.foundTonight;
// Release a hold with charge c (in squares). Held too long, the chocolate blooms (goes grey) and the batch is lost.
export function release(S, c, ev = []) {
  const d = dents(S);
  if (c > d + margin(S)) { S.armed = null; ev.push({ type: 'bloom' }); return { bloomed: true, keys: 0, ev }; }
  let frozen = Math.min(d, Math.floor(c + 1e-9));
  let pair = null;
  if (S.armed && canPress(S)) {
    const [a, b] = S.armed, t = Math.max(tier(a), tier(b)) + 1;
    if (frozen >= t) {
      frozen -= t; const r = recipeFor(a, b);
      if (r && !S.rooms.includes(r.id)) { S.rooms.push(r.id); S.foundTonight = true; pair = { found: r.id }; ev.push({ type: 'found', room: r.id }); }
      else { if (!S.tried.includes(pairKey(a, b))) S.tried.push(pairKey(a, b)); pair = { found: null }; ev.push({ type: 'nodoor' }); }
      S.armed = null;
    }
  }
  S.keys += frozen; S.made += frozen;
  if (frozen) ev.push({ type: 'keys', n: frozen });
  copy(S, frozen, ev);
  spendKeys(S, ev);
  return { bloomed: false, keys: frozen, pair, ev };
}

// Advance the night by dt seconds (pourers, the clock). Returns events; 'dawn' when the night ends.
export function tick(S, dt, ev = []) {
  if (!S.nightOn || S.ended) return ev;
  if (S.finale) return ev; // the clock stops at the last room
  S.t += dt;
  if (S.jobs.pour) {
    S.pourAcc += dt * pourRate(S);
    const n = Math.floor(S.pourAcc);
    if (n) { S.pourAcc -= n; S.keys += n; S.made += n; ev.push({ type: 'pour', n }); copy(S, n, ev); spendKeys(S, ev); }
  }
  if (S.t >= nightLen(S)) { S.t = nightLen(S); dawn(S, ev); }
  return ev;
}

export function dawn(S, ev = []) {
  S.nightOn = false;
  S.bestRound = Math.max(S.bestRound, S.rounds);
  ev.push({ type: 'dawn', ticks: S.nTicks, rounds: S.rounds, rooms: S.tonight.length, pinched: S.pinched });
  if (S.pinched) S.picaMet = true;
  return ev;
}

export function startNight(S) {
  S.night++; S.nightOn = true; S.t = 0;
  Object.assign(S, { keys: 0, ri: 0, li: 0, tonight: [], rounds: 0, done: false, foundTonight: false, recheck: 0, pinched: 0, nTicks: 0, made: 0, copyAcc: 0, pourAcc: 0, armed: null });
}

// The Star Room appears once every room is on the round and one full round was made tonight.
export const starReady = S => S.rooms.length === TOTAL_ROOMS && S.done && S.nightOn;
export const STILL = 40; // seconds of not touching anything

// Mice: move one mouse from one job to another.
export function assign(S, from, to) {
  if (from && S.jobs[from] <= 0) return false;
  if (from) S.jobs[from]--; else if (S.jobs.pour + S.jobs.watch >= S.mice) return false;
  S.jobs[to]++; return true;
}

// Offline: while away, the mice (no keys, but under the doors) keep a smaller round going.
// Capped at 6 hours, credited at about a fifth of a real night's ticks per night-length away.
export function offline(S, seconds) {
  const s = Math.min(seconds, 6 * 3600);
  if (s < 120 || !S.mice) return 0;
  const perNight = Math.min(1, (pourRate(S) * nightLen(S) * 0.5) / roundLocks(S)) * S.rooms.reduce((a, id) => a + roomTicks(id), 0);
  const n = Math.floor(s / (nightLen(S) + 30) * perNight * 0.2);
  S.ticks += n; S.earned += n;
  return n;
}

// Nib, the smallest mouse, turns up on the third night and watches the Warden tick the Book.
export const nibHere = S => S.ended || S.night >= 3;
export const phaseOf = S => (S.ended || S.finale) ? 'star' : picaOn(S) ? 'pica' : S.mice ? 'mice' : 'alone';
export function load(raw) {
  const S = Object.assign(defaults(), raw || {});
  S.lv = Object.assign({}, raw && raw.lv); S.seen = Object.assign({}, raw && raw.seen);
  S.jobs = Object.assign({ pour: 0, watch: 0 }, raw && raw.jobs);
  if (!Array.isArray(S.rooms) || !S.rooms.length) S.rooms = ['hall', 'stair', 'cellar'];
  S.rooms = S.rooms.filter(id => BYID[id]);
  S.ri = Math.min(S.ri, S.rooms.length - 1); 
  const used = S.jobs.pour + S.jobs.watch;
  if (used > S.mice) { S.jobs.watch = Math.min(S.jobs.watch, S.mice); S.jobs.pour = S.mice - S.jobs.watch; }
  if (used < S.mice) S.jobs.pour += S.mice - used;
  return S;
}
// Everything bought, for the Bought shelf: one-offs and maxed lessons.
export const boughtList = S => LESSONS.filter(l => lv(S, l.id) >= l.max);
