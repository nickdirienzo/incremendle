// Off the Map: the rules. Imported by the game (index.html) and the pacing sim (sim.mjs).
// Bodhi fires sticky pearls at maps; maps pulp into copies of a one-sentence book. Smaller fonts fit more
// copies on a map. Disciples take over the straws; once the book is a bestseller the Lost come for refunds; Life Coaches
// pep-talk them. In the last week Maxine's meter ticks. One currency: copies.

export const GOAL = 5e18;               // five quintillion copies on the January shelves: about one per grain of sand on Earth
export const OFFLINE_RATE = 0.1, OFFLINE_CAP = 3 * 3600, OFFLINE_CAP_THERMOS = 8 * 3600;

// Places, nearest first. size: copies per map at 12pt (bigger, finer maps fit more). Everywhere keeps buying new
// maps (people like maps), so a place never runs out; it just gets farther away.
export const PLACES = [
  { id: 'stop', name: 'the Bus Stop', what: 'YOU ARE HERE boards', size: 1 },
  { id: 'news', name: 'the Newsagent', what: 'folded road maps', size: 2 },
  { id: 'taxi', name: 'the Taxi Rank', what: 'street atlases', size: 3 },
  { id: 'lib', name: 'the Library', what: 'atlases and a globe', size: 6 },
  { id: 'hall', name: 'the Town Hall', what: 'planning maps', size: 10 },
  { id: 'harbour', name: 'the Harbour', what: 'sea charts', size: 19 },
  { id: 'air', name: 'the Airfield', what: 'flight charts', size: 34 },
  { id: 'museum', name: 'the Map Museum', what: 'antique maps', size: 61 },
  { id: 'obs', name: 'the Observatory', what: 'star charts', size: 110 },
  { id: 'weather', name: 'the Weather Station', what: 'weather maps', size: 200 },
  { id: 'sat', name: 'the Satellite', what: 'orbital surveys', size: 360 },
  { id: 'moon', name: 'the Moon', what: 'landing charts', size: 640 },
];
export const NP = PLACES.length;


// Fonts: each one fits about ten times as many one-line copies on a map.
export const FONTS = ['12pt', '9pt', '6pt', 'Footnote', 'Fine Print', 'Terms & Conditions', 'Microprint', 'Nanoprint', 'Molecule Type', 'Atom Type'];

// ---------- Upgrades ----------
// kind: 'lvl' (levelled, max) or 'once'. silly: changes no numbers. top: lives in the top row of the column.
export const UPS = [
  { id: 'disciple', top: true, kind: 'lvl', max: 800, name: 'Recruit a Disciple', show: S => S.total >= 1e8,
    does: 'A little cup who has read the book sets up its own straw beside you and pulps maps on its own, even while you are away. Disciples go for the best maps in reach first, and move nearer when a place runs dry.',
    joke: '"I used to have a map," says the disciple. "Now I have a straw." Bodhi weeps with pride.' },
  { id: 'coach', top: true, kind: 'lvl', max: 300, name: 'Hire a Life Coach', show: S => S.wavesOn,
    does: 'A Life Coach stands on the path with a megaphone and fires pep talks at the Lost. A Lost who hears enough of them feels wonderful, buys another copy and wanders off.',
    joke: 'Certified by Bodhi, in a ceremony held by Bodhi, at Bodhi.' },
  { id: 'press', top: true, kind: 'lvl', max: NP - 1, name: 'More Pressure', show: S => S.time > 8 || S.total > 0,
    does: 'Pump up the straw. A pearl is heavy and falls short: more pressure throws it far enough to reach the next place, and its maps.',
    joke: 'You cannot argue with physics. Bodhi tried. Physics did not attend.' },
  { id: 'font', kind: 'lvl', max: FONTS.length - 1, name: 'Smaller Font', show: S => S.total >= 40,
    does: 'The book is one sentence long ("Lose the map."), so a smaller font fits more copies on every map.',
    joke: 'Reading glasses sold separately. Bodhi recommends inner vision.' },
  { id: 'sticky', kind: 'lvl', max: 16, name: 'Stickier Pearls', show: S => S.total >= 12,
    does: 'More brown sugar in the pearls: each pearl you fire picks up about a quarter as many maps again from where it lands.',
    joke: 'Sticky is just another word for committed.' },
  { id: 'slurp', kind: 'lvl', max: 8, name: 'Quicker Slurp', show: S => S.total >= 300,
    does: 'Bodhi can\'t fire again until the last pearl is slurped home. A stronger slurp reels it back faster, so you can fire more often.',
    joke: 'Bodhi calls it "drawing in abundance". It is sucking through a straw.' },
  { id: 'affirm', kind: 'lvl', max: 8, name: 'Morning Affirmations', show: S => lv(S, 'disciple') >= 3,
    does: 'The disciples chant before work and slurp 40% faster. Each level is another sweatband.',
    joke: '"I am a straw. I am a good straw. Maps flow to me."' },
  { id: 'pep', kind: 'lvl', max: 12, name: 'Louder Pep Talks', show: S => lv(S, 'coach') >= 2,
    does: 'Bigger megaphones. Every Life Coach\'s pep talk lands twice as hard.',
    joke: 'Volume is just confidence you can hear from the next street.' },
  { id: 'syrup', kind: 'once', name: 'Brown Sugar Syrup', show: S => S.total >= 150,
    does: 'Tiger stripes of syrup down the inside of the cup. The pulp holds together better: twice the copies from every map.',
    joke: 'Bodhi calls them "growth lines".' },
  { id: 'bendy', kind: 'once', name: 'Bendy Straws', show: S => lv(S, 'disciple') >= 8,
    does: 'Every disciple gets a bendy straw and can aim round corners: disciples slurp twice as fast.',
    joke: 'Flexibility is the first step to letting go.' },
  { id: 'paper', kind: 'once', name: 'Paperback Edition', show: S => S.total >= 1e7,
    does: 'Thinner pages, no dust jacket: three times the copies from every map.',
    joke: 'The hardback was mostly hardback.' },
  { id: 'headset', kind: 'once', name: 'Headset Microphone', show: S => lv(S, 'coach') >= 4,
    does: 'Bodhi wears a headset mic and talks the Lost down from the far end of the path: the Lost walk half as fast again as slowly, so the coaches get more time.',
    joke: 'Hands-free, so Bodhi can gesture at the horizon.' },
  { id: 'audio', kind: 'once', name: 'Audiobook', show: S => S.refunds >= 3,
    does: 'You can listen while lost. A Lost who reaches the cup only asks for half a refund.',
    joke: 'Read by the author, slowly, with long meaningful pauses.' },
  { id: 'foreword', kind: 'once', name: 'Foreword by Bodhi', show: S => S.total >= 1e11,
    does: 'A foreword makes it a proper book: twice the copies from every map.',
    joke: 'Also the afterword, the blurbs and both reviews on the back. "Life-changing." — Bodhi.' },
  { id: 'thermos', kind: 'once', name: 'Thermos', show: S => S.offlineSeen,
    does: 'Keeps the tea warm overnight: while you are away the disciples work at a fifth of their speed (not a tenth) for up to 8 hours (not 3).',
    joke: 'A cup inside a cup. Bodhi finds this very deep.' },
  { id: 'cushion', kind: 'once', silly: true, name: 'Meditation Cushion', show: S => S.total >= 25,
    does: 'A very large cushion, for a very large cup. Changes no numbers.',
    joke: 'Bodhi says the answers come when you stop shooting. Hold your aim. Don\'t let go. Wait.' },
  { id: 'badge', kind: 'once', silly: true, name: 'Name Badge', show: S => S.total >= 1000,
    does: 'HELLO my name is BODHI. Changes no numbers.',
    joke: 'Underneath, in smaller letters: "and I am not lost". Nobody asked.' },
  { id: 'poster', kind: 'once', silly: true, name: 'Motivational Poster', show: S => S.total >= 1e6,
    does: 'A poster on the newsagent\'s wall: a pearl on a straw over the words LET GO. Changes no numbers.',
    joke: 'Bodhi had it printed on the back of the newsagent\'s last map.' },
  { id: 'present', kind: 'once', silly: true, name: 'A Present for Maxine', show: S => S.total >= 1e9,
    does: 'It\'s December: Bodhi wraps a present for Maxine across the square, in an old road map it couldn\'t quite bring itself to pulp. Changes no numbers.',
    joke: 'Recycling the wrapping is very on-brand. Keeping one map is less so. Bodhi says it\'s just paper.' },
  { id: 'vision', kind: 'once', silly: true, name: 'Vision Board', show: S => S.total >= 1e13,
    does: 'A board of everywhere Bodhi wants to be on shelves by January, with pins and red string between them. Changes no numbers.',
    joke: 'It is, a disciple points out, a map. Bodhi says it is a vision board. The disciple is reassigned.' },
];
export const UBYID = Object.fromEntries(UPS.map(u => [u.id, u]));

// Prices: log10 of each level's price, from the planner (plan.mjs walks a planned timeline with these rules).
const nice = x => { if (x < 100) return Math.round(x); const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
const dec = L => nice(Math.pow(10, L));
export const PRESS_L = [1.0, 2.9, 4.9, 6.5, 8.0, 9.6, 11.6, 12.9, 14.2, 15.9, 16.2];
export const FONT_L = [1.5, 3.4, 5.0, 7.2, 8.4, 9.2, 11.6, 13.4, 15.2];
export const STICKY_L = [1.15, 1.6, 2.05, 2.5, 2.95, 3.4, 3.85, 4.3, 4.75, 5.2, 5.65, 6.1, 6.55, 7.0, 7.45, 7.9];
export const SLURP_L = [2.2, 3.0, 3.8, 4.6, 5.4, 6.1, 6.8, 7.5];
export const AFFIRM_L = [8.3, 10.0, 11.7, 13.1, 14.1, 14.8, 15.6, 17.0];
const ONCE_L = { syrup: 3.3, bendy: 8.9, paper: 10.1, headset: 12.3, foreword: 14.8, cushion: 1.5, badge: 5.5, poster: 7.6, present: 11.9, vision: 14.0 };
export let K = 20; export let DG = 1.04; export const setDG = d => { DG = d; }; export const setK = k => { K = k; };   // price knobs: the long game K times, disciples DG apiece
export let EARLY = 2.5;
/** Price knob by size of price: early prices as planned, the manual stretch EARLY times, the long game K times. */
export function knob(c) {
  const L = Math.log10(Math.max(1, c));
  if (L <= 2) return 1;
  if (L <= 4) return 1 + (EARLY - 1) * (L - 2) / 2;
  if (L <= 8) return EARLY;
  if (L <= 10) return EARLY + (K - EARLY) * (L - 8) / 2;
  return K;
}
export function cost(S, id) { const c = rawCost(S, id); return c === Infinity ? c : nice(c * knob(c)); }
function rawCost(S, id) {
  const l = lv(S, id);
  switch (id) {
    case 'disciple': return Math.pow(10, 8.3) * Math.pow(DG, l);
    case 'coach': return coachBase(S) * Math.pow(1.22, l);
    case 'press': return l >= NP - 1 ? Infinity : dec(PRESS_L[l]);
    case 'font': return l >= FONTS.length - 1 ? Infinity : dec(FONT_L[l]);
    case 'sticky': return dec(STICKY_L[l] ?? 99);
    case 'affirm': return dec(AFFIRM_L[l] ?? 99);
    case 'slurp': return dec(SLURP_L[l] ?? 99);
    case 'pep': return coachBase(S) * 4 * Math.pow(3.6, l);
    case 'audio': return Math.max(1e9, (S.rate || 0) * 120);
    case 'thermos': return Math.max(1e6, (S.rate || 0) * 200);
  }
  return ONCE_L[id] != null ? dec(ONCE_L[id]) : Infinity;
}
const coachBase = S => S.coachBase0 || 1e10;

export const lv = (S, id) => S.lv[id] || 0;
export const maxed = (S, id) => { const u = UBYID[id]; return u.kind === 'lvl' ? lv(S, id) >= u.max : lv(S, id) >= 1; };

// ---------- State ----------
export function fresh() {
  return {
    copies: 0, total: 0, time: 0, started: false, ended: false, last: 0,
    lv: {}, seen: [],
    wavesOn: false, waveT: 20, lost: [], refunds: 0, refunded: 0, calmed: 0, waves: 0,
    pieces: [], still: false, // the hidden mechanic: map pieces found in the still tea, and whether it was ever found
    race: false, maxine: 0, maxReset: 0, offlineSeen: false, shots: 0, hits: 0, maps: 0,
    coachBase0: 0, boughtOpen: false, endedAt: 0, carded: false,
  };
}
export function load(raw) {
  const S = Object.assign(fresh(), raw || {});
  S.lv = Object.assign({}, S.lv);
  for (const k of ['seen', 'lost', 'pieces']) if (!Array.isArray(S[k])) S[k] = [];
  return S;
}

// ---------- Numbers ----------
export const reach = S => lv(S, 'press');                  // the farthest place index a pearl can reach
export const fontName = S => FONTS[lv(S, 'font')];
export const piecesFound = S => S.pieces.length;
export function mult(S) {
  let m = Math.pow(10, lv(S, 'font'));
  if (lv(S, 'syrup')) m *= 2;
  if (lv(S, 'paper')) m *= 3;
  if (lv(S, 'foreword')) m *= 2;
  m *= 1 + 0.1 * piecesFound(S);                          // each piece of the still-tea map: +10%
  return m;
}
export const perMapAt = (S, i) => PLACES[i].size * mult(S);
export const perMap = S => perMapAt(S, reach(S));
/** Seconds to slurp a pearl home after it lands (you can't fire again until it's back). */
export const reel = S => 1.1 * Math.pow(0.84, lv(S, 'slurp'));
export const grab = S => Math.pow(1.27, lv(S, 'sticky'));     // maps per pearl you fire
export const discRate = S => 0.12 * Math.pow(1.35, lv(S, 'affirm')) * (lv(S, 'bendy') ? 2 : 1); // maps/s per disciple
export const talk = S => 1 * Math.pow(2, lv(S, 'pep'));    // doubt removed per second per coach
export const walkTime = S => lv(S, 'headset') ? 45 : 30;
export const disciples = S => lv(S, 'disciple');
export const coaches = S => lv(S, 'coach');
/** Pieces of the still-tea map you could find now: one for every place whose maps have gone into the cup. */
export const piecesAvail = S => reach(S) + 1;
/** Disciples' income right now, in copies per second. They go for the best maps in reach. */
export const discIncome = S => disciples(S) * discRate(S) * perMap(S);

// ---------- The Lost ----------
// Waves start once the book has readers (it's on the bestseller list). The Lost come from wherever maps ran lowest.
export let WAVE_AT = 3e10; export const setWaveStart = w => { WAVE_AT = w; };   // thirty billion copies: the book hits the bestseller list
export const WAVE_GAP = 45;
export function waveHp(S, i) { return HP0 * Math.pow(HPG, i); }  // doubt per Lost from place i
export let HP0 = 3, HPG = 2.4;
export function waveSize(S) { return Math.min(10, 3 + Math.floor(reach(S) / 2)); }
/** Where the Lost come from: the three farthest places in reach (their maps went most recently). */
export function lostFrom(S) { const r = reach(S); return [r, Math.max(0, r - 1), Math.max(0, r - 2)]; }
/** A Lost who reaches the cup takes back about three seconds' worth of what you're making. */
export function refundOf(S, i) { return Math.max(perMapAt(S, i) * 2, (S.rate || 0) * 3) * (lv(S, 'audio') ? 0.5 : 1); }
/** A Lost who's been pep-talked feels great and buys another copy (or half a second of income's worth). */
export function calmReward(S, i) { return Math.max(perMapAt(S, i), (S.rate || 0) * 0.5); }
/** Coaches' pep-talk power per second (shared out, front of the queue first). */
export const coachDps = S => coaches(S) * talk(S);

// ---------- Maxine ----------
export const RACE_AT = 1e17;                        // she announces when you pass a hundred quadrillion
export const RACE_MIN = 42;                         // from her announcement, she'd fill the shelves in this many minutes
export const logT = S => Math.log10(Math.max(1, S.total));

// ---------- Earning ----------
function earn(S, n) { if (n <= 0) return; S.copies += n; S.total += n; }
/** A pearl you fired landed on place i: grab maps. Returns copies made. */
export function hit(S, i) {
  if (i < 0 || i > reach(S)) return 0;
  const g = grab(S); S.maps += g; S.hits++;
  const c = g * perMapAt(S, i); earn(S, c);
  return c;
}

/** One step of time. dt seconds. offline: reduced rate, no waves, no Maxine. Returns events. */
export function tick(S, dt, offline = false) {
  const ev = [];
  if (S.ended) return ev;
  S.prevTotal = S.total;
  // Disciples
  const m = disciples(S) * discRate(S) * dt * (offline ? offRate(S) : 1);
  if (m > 0) { S.maps += m; earn(S, m * perMap(S)); }
  if (offline) return ev;
  // Smoothed income (copies a second from maps), for the readouts and the refunds.
  S.rate = (S.rate || 0) + ((S.total - (S.prevTotal ?? S.total)) / Math.max(dt, 1e-6) - (S.rate || 0)) * Math.min(1, dt / 20);
  // The Lost
  if (!S.wavesOn && S.total >= WAVE_AT) { S.wavesOn = true; S.waveT = 25; S.coachBase0 = Math.max(1e10, (S.rate || discIncome(S)) * 40); ev.push({ type: 'wavesOn' }); }
  if (S.wavesOn) {
    S.waveT -= dt;
    if (S.waveT <= 0) {
      S.waveT = WAVE_GAP; S.waves++;
      const n = waveSize(S), src = lostFrom(S);
      for (let k = 0; k < n; k++) {
        const i = src[k % src.length], hp = waveHp(S, i);
        S.lost.push({ i, hp, max: hp, p: -k * 0.05, lane: (k * 7 + S.waves * 3) % 5 });
      }
      ev.push({ type: 'wave', n });
    }
    // walk
    const v = dt / walkTime(S);
    for (const L of S.lost) L.p += v;
    // pep talks: front of the queue first
    let dmg = coachDps(S) * dt;
    const order = S.lost.filter(L => L.p >= 0).sort((a, b) => b.p - a.p);
    for (const L of order) { if (dmg <= 0) break; const d = Math.min(dmg, L.hp); L.hp -= d; dmg -= d; }
    const keep = [];
    for (const L of S.lost) {
      if (L.hp <= 1e-9) { const r = calmReward(S, L.i); earn(S, r); S.calmed++; ev.push({ type: 'calm', i: L.i, r, L }); }
      else if (L.p >= 1) { const r = Math.min(S.copies, refundOf(S, L.i)); S.copies -= r; S.refunds++; S.refunded += r; ev.push({ type: 'refund', i: L.i, r, L }); }
      else keep.push(L);
    }
    S.lost = keep;
  }
  // Maxine
  if (!S.race && S.total >= RACE_AT) { S.race = true; S.maxine = logT(S) + 0.5; S.maxRate = (Math.log10(GOAL) - S.maxine) / RACE_MIN; ev.push({ type: 'race' }); }
  if (S.race) {
    S.maxine += (S.maxRate || 0.1) * dt / 60;
    if (S.maxine >= Math.log10(GOAL)) { S.maxine -= 1.2; S.maxReset++; ev.push({ type: 'maxineReprint' }); }
  }
  if (S.total >= GOAL && S.race) ev.push({ type: 'goal' });
  return ev;
}
export const offRate = S => lv(S, 'thermos') ? 0.2 : OFFLINE_RATE;
export const offCap = S => lv(S, 'thermos') ? OFFLINE_CAP_THERMOS : OFFLINE_CAP;

/** Credit time away. Returns { copies, maps, secs }. */
export function offline(S, secs) {
  const t = Math.min(secs, offCap(S)), c0 = S.total, m0 = S.maps;
  const steps = 200, dt = t / steps;
  for (let k = 0; k < steps; k++) tick(S, dt, true);
  S.offlineSeen = true;
  return { copies: S.total - c0, maps: S.maps - m0, secs: t };
}

// ---------- Shop ----------
export function reveal(S) {
  const out = [];
  for (const u of UPS) if (!S.seen.includes(u.id) && u.show(S)) { S.seen.push(u.id); out.push(u.id); }
  return out;
}
export const visible = S => UPS.filter(u => S.seen.includes(u.id) && !(u.kind === 'once' && lv(S, u.id)) && !(u.kind === 'lvl' && maxed(S, u.id)));
export const boughtList = S => UPS.filter(u => u.kind === 'once' && lv(S, u.id));
export function buy(S, id) {
  const u = UBYID[id]; if (!u || maxed(S, id) || !S.seen.includes(id)) return false;
  const c = cost(S, id); if (S.copies < c) return false;
  S.copies -= c; S.lv[id] = lv(S, id) + 1;
  return true;
}

export function phaseKey(S) {
  if (S.ended) return 'end';
  if (S.race) return 'race';
  if (S.wavesOn) return 'lost';
  return 'town';
}

// ---------- Formatting ----------
const NAMES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion'];
const SHORT = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
export function fmt(n) {
  if (!Number.isFinite(n)) return '∞';
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : Math.floor(n).toLocaleString('en-GB');
  if (n < 1e6) return Math.floor(n).toLocaleString('en-GB');
  const k = Math.min(NAMES.length - 1, Math.floor(Math.log10(n) / 3));
  return `${(n / Math.pow(10, k * 3)).toFixed(2)} ${NAMES[k]}`;
}
export function fmtS(n) {
  if (!Number.isFinite(n)) return '—';
  if (n < 1e4) return Math.floor(n).toLocaleString('en-GB');
  const k = Math.min(SHORT.length - 1, Math.floor(Math.log10(n) / 3));
  const v = n / Math.pow(10, k * 3);
  return `${v < 10 ? v.toFixed(1) : Math.floor(v)}${SHORT[k]}`;
}
