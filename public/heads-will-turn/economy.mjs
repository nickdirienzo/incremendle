// Heads Will Turn: the rules, with no DOM in them, so the pacing sim plays the real game.
//
// Stilts flips a coin on the beat. A catch turns heads; heads buy things. A dare is sixteen flips on the plain
// penny under a handicap, with three pennies to lose (Rule One: a dropped coin stays dropped), and winning one
// is a bigger coin. Feats make the paper: every clipping multiplies heads from then on.

export const COINS = [
  { id: 'penny', name: 'Penny', v: 1, bpm: 96 },
  { id: 'nickel', name: 'Nickel', v: 2, bpm: 99 },
  { id: 'dime', name: 'Dime', v: 3, bpm: 102 },
  { id: 'quarter', name: 'Quarter', v: 4, bpm: 105 },
  { id: 'half', name: 'Half Dollar', v: 6, bpm: 108 },
  { id: 'dollar', name: 'Silver Dollar', v: 8, bpm: 112 },
];
export const TOP = COINS.length - 1;
export const DARE_FLIPS = 16, DARE_PENNIES = 3;
// A dare opens when this many heads have turned in all. `beats` is the flip pattern; `hidden` kills the lamp;
// `decoy` has the Bookie flip his own coin beside yours; `strict` counts only perfect catches.
export const DARES = [
  { id: 'newsie', who: 'The Newsie', name: 'Quick Ones', at: 300, beats: [1] },
  { id: 'cabbie', who: 'The Cabbie', name: 'Lights Out', at: 1600, beats: [2], hidden: true },
  { id: 'girl', who: 'The Hat-Check Girl', name: 'Short, Long', at: 5000, beats: [1, 3] },
  { id: 'bookie', who: 'The Bookie', name: 'Company', at: 11000, beats: [2], decoy: true },
  { id: 'widow', who: 'The Widow', name: 'Perfect or Nothing', at: 20000, beats: [2], strict: true },
];
export const EAGLE_AT = 31000;   // heads turned in all, on the silver dollar, before the street passes the hat
export const PERFECT = 2;        // a perfect catch turns twice the heads of a clean one
export const CLIP = 1.07;        // every clipping multiplies heads by this

export const UP = {
  pigeon: { name: 'Pigeon', max: 10, base: 12, grow: 1.75, open: S => S.catches >= 8 },
  height: { name: 'Higher', max: 8, base: 30, grow: 1.9, open: S => S.total >= 20 },
  spats: { name: 'Spats', max: 4, base: 80, grow: 3.5, open: S => S.total >= 60 },
};
export const UP_IDS = Object.keys(UP);
export const HEIGHTS = ['the lamp', 'the awning', 'the fire escape', 'the sign', 'the wire', 'the rooftop', 'the water tower', 'the clouds', 'the moon'];
export const ONE = {
  toothpick: { name: 'Toothpick', cost: 25, open: S => S.total >= 12 },
  fedora: { name: 'Fedora', cost: 70, open: S => S.total >= 45 },
  chalk: { name: 'Chalk Outline', cost: 160, open: S => S.drops >= 1 && S.total >= 100 },
  rain: { name: 'Rain', cost: 400, open: S => S.total >= 400 },
  band: { name: 'Ankle Band', cost: 800, open: S => S.coin >= 1 && S.total >= 1000 },
  sax: { name: 'Saxophone', cost: 1600, open: S => S.total >= 2500 },
  bulbs: { name: 'Spare Bulbs', cost: 3000, open: S => S.total >= 6000 },
  moon: { name: 'A Better Moon', cost: 5000, open: S => S.total >= 12000 },
};
export const ONE_IDS = Object.keys(ONE);

// Clippings: [id, headline, how to earn it (shown before it's earned), test]
export const CLIPS = [
  ['first', 'FLAMINGO SEEN ON CORNER; “STANDING,” SAY WITNESSES', 'Catch a coin', S => S.catches >= 1],
  ['c50', 'BIRD STILL THERE', 'Catch 50 coins', S => S.catches >= 50],
  ['c300', 'COIN GOES UP 300 TIMES, COMES DOWN 300 TIMES; PHYSICISTS “RELIEVED”', 'Catch 300 coins', S => S.catches >= 300],
  ['p5', 'FIVE IN A ROW “NOT LUCK,” SAYS BIRD, UNASKED', '5 perfect catches in a row', S => S.bestP >= 5],
  ['p12', 'METRONOME FILES COMPLAINT', '12 perfect catches in a row', S => S.bestP >= 12],
  ['s30', 'THIRTY STRAIGHT; PAVEMENT GOES HUNGRY', '30 catches without a drop', S => S.bestS >= 30],
  ['s80', 'EIGHTY WITHOUT A DROP; GRAVITY “LOOKING INTO IT”', '80 catches without a drop', S => S.bestS >= 80],
  ['d1', 'COIN HITS PAVEMENT; BIRD DOES NOT WISH TO DISCUSS IT', 'Drop one', S => S.drops >= 1],
  ['d15', 'STORM DRAIN NOW RICHEST RESIDENT OF EASY STREET', 'Drop 15', S => S.drops >= 15],
  ['dare', 'FLAMINGO TAKES DARE, KEEPS NICKEL', 'Win a dare', S => S.coin >= 1],
  ['flock', 'PIGEONS SEEN FLIPPING BOTTLE CAPS; “WE’VE ALWAYS DONE THIS”', 'Four pigeons on the wire', S => S.lv.pigeon >= 4],
  ['k1', 'A THOUSAND HEADS TURNED; CHIROPRACTORS DELIGHTED', '1,000 heads turned in all', S => S.total >= 1000],
  ['dressed', 'BEST-DRESSED BIRD ON EASY STREET (FIELD OF ONE)', 'Wear the toothpick, the fedora and the ankle band', S => S.one.toothpick && S.one.fedora && S.one.band],
  ['clean', 'THREE PENNIES OUT, THREE PENNIES BACK', 'Win a dare without dropping a penny', S => S.cleanDare >= 1],
];

export function fresh() {
  return {
    heads: 0, total: 0, coin: 0, lv: { pigeon: 0, height: 0, spats: 0 }, one: {}, clips: {},
    catches: 0, perfects: 0, drops: 0, streak: 0, pstreak: 0, bestS: 0, bestP: 0,
    dare: null, tries: 0, cleanDare: 0, barAcc: 0, pigeonHeads: 0,
    eagle: false, ended: false, ending: null, time: 0,
  };
}

const lvOf = (S, o, id) => (o && o[id] != null ? o[id] : S.lv[id]);
export const upMax = id => UP[id].max;
export const upCost = (S, id) => Math.round(UP[id].base * Math.pow(UP[id].grow, S.lv[id]));
export const clipCount = S => CLIPS.reduce((n, c) => n + (S.clips[c[0]] ? 1 : 0), 0);
export const clipMult = (S, extra = 0) => Math.pow(CLIP, clipCount(S) + extra);
export const heightMult = (S, o) => 1 + 0.2 * lvOf(S, o, 'height');
export const coinOf = S => COINS[Math.min(TOP, S.coin)];
export const bpm = S => coinOf(S).bpm;
// Heads for one clean catch of the coin in hand (a dare is flipped on the penny, and pays like one).
export const catchHeads = (S, o) => (S.dare ? 1 : coinOf(S).v) * heightMult(S, o) * clipMult(S);
// Each pigeon flips a bottle cap once a bar; a cap turns three tenths of the heads of a clean catch of the coin Stilts carries.
export const pigeonBar = (S, o) => lvOf(S, o, 'pigeon') * 0.3 * coinOf(S).v * clipMult(S);
export const perMin = (S, o) => pigeonBar(S, o) * bpm(S) / 4;
// Timing windows, in seconds either side of the landing.
export const windows = (S, o) => { const l = lvOf(S, o, 'spats'); return { perfect: 0.06 + 0.012 * l, clean: 0.17 + 0.015 * l }; };

export const nextDare = S => (S.coin < DARES.length ? DARES[S.coin] : null);
export const dareOpen = S => { const d = nextDare(S); return !!d && S.total >= d.at && !S.eagle && !S.ended; };
export const goal = S => { const d = nextDare(S); return d ? d.at : EAGLE_AT; };
// The beats the nth flip of the current pattern stays up (2 outside a dare).
export const flipBeats = (S, n) => { const d = S.dare && DARES.find(x => x.id === S.dare.id); return d ? d.beats[n % d.beats.length] : 2; };
export const dareDef = S => (S.dare ? DARES.find(x => x.id === S.dare.id) : null);

function earn(S, n) { S.heads += n; S.total += n; return n; }
function clipCheck(S, out) {
  for (const c of CLIPS) if (!S.clips[c[0]] && c[3](S)) { S.clips[c[0]] = 1; out.push(c[0]); }
  if (S.coin >= TOP && S.total >= EAGLE_AT && !S.eagle && !S.dare) { S.eagle = true; }
  return out;
}

export function startDare(S) {
  if (!dareOpen(S) || S.dare) return false;
  S.dare = { id: nextDare(S).id, got: 0, pennies: DARE_PENNIES, dropped: 0 };
  S.tries++;
  return true;
}
export function quitDare(S) { if (!S.dare) return false; S.dare = null; return true; }

// One coin comes down. grade: 'perfect' | 'clean' | 'drop'. Returns what happened.
export function land(S, grade) {
  const r = { grade, heads: 0, clips: [], dare: null, counted: true };
  const d = dareDef(S);
  if (grade === 'drop') {
    S.drops++; S.streak = 0; S.pstreak = 0;
    if (d) { S.dare.pennies--; S.dare.dropped++; if (S.dare.pennies <= 0) { S.dare = null; r.dare = 'lost'; } }
  } else {
    S.catches++; S.streak++; if (S.streak > S.bestS) S.bestS = S.streak;
    if (grade === 'perfect') { S.perfects++; S.pstreak++; if (S.pstreak > S.bestP) S.bestP = S.pstreak; } else S.pstreak = 0;
    r.heads = earn(S, catchHeads(S) * (grade === 'perfect' ? PERFECT : 1));
    if (d) {
      if (d.strict && grade !== 'perfect') r.counted = false; else S.dare.got++;
      if (S.dare.got >= DARE_FLIPS) {
        if (!S.dare.dropped) S.cleanDare++;
        S.dare = null; S.coin = Math.min(TOP, S.coin + 1); r.dare = 'won';
      }
    }
  }
  clipCheck(S, r.clips);
  return r;
}

export function buyUp(S, id) {
  const c = upCost(S, id);
  if (S.lv[id] >= UP[id].max || S.heads < c) return false;
  S.heads -= c; S.lv[id]++; return true;
}
export function buyOne(S, id) {
  if (S.one[id] || S.heads < ONE[id].cost) return false;
  S.heads -= ONE[id].cost; S.one[id] = 1; return true;
}

// Time passes: the pigeons flip once a bar. Returns { bars, heads, clips }.
export function tick(S, dt) {
  const ev = { bars: 0, heads: 0, clips: [] };
  if (S.ended) return ev;
  S.time += dt;
  if (S.eagle) return ev;
  S.barAcc += dt * bpm(S) / 240;
  while (S.barAcc >= 1) {
    S.barAcc -= 1; ev.bars++;
    const h = pigeonBar(S);
    if (h > 0) { ev.heads += earn(S, h); S.pigeonHeads += h; }
  }
  if (ev.heads) clipCheck(S, ev.clips);
  return ev;
}
export function choose(S, which) {
  if (!S.eagle || S.ended) return false;
  S.ending = which === 'eagle' ? 'eagle' : 'penny'; S.ended = true; return true;
}
