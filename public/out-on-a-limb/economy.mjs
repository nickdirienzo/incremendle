// Out on a Limb: the rules. Imported by index.html and by sim.mjs (the pacing sim), so both play the same game.
// Hollis (a bare horse chestnut) snags falling feathers. Dobbs the squirrel gnaws them into either the decoy
// Velvet Vireo on the top limb (stages, each drawing birders) or counterfeit "Vireo plumes" he sells over the
// fence for coins, at a price that moves with the time of day, the size of the crowd and how many he just sold.

export const W = 760, H = 520;          // stage, logical pixels
export const CW = 10, CH = 20;          // one character cell
export const GROUND = 440;              // feathers that reach this y are lost (or rescued)
export const CROWN = { x0: 70, x1: 470, y0: 40, y1: 120 }; // where feathers start falling
export const DAY = 96;                 // seconds in one in-game day
// The day: dawn (birders arrive, best prices), day, dusk (they drift home), night (market shut, owls moult).
export const TOD = [
  { key: 'dawn', name: 'Dawn', from: 0, to: 16, price: 1.5, fall: 1 },
  { key: 'day', name: 'Day', from: 16, to: 58, price: 1, fall: 1 },
  { key: 'dusk', name: 'Dusk', from: 58, to: 72, price: 0.6, fall: 1.15 },
  { key: 'night', name: 'Night', from: 72, to: 96, price: 0, fall: 1.6 },
];

// The decoy, carved stage by stage. Each answers what Maureen Pelling (forty years a birder) said last.
export const STAGES = [
  { id: 'body', name: 'Body', cost: 25, birders: 12, part: 'a body and a beak',
    after: '"That\'s a pigeon, Derek."' },
  { id: 'crest', name: 'Crest', cost: 55, birders: 35, part: 'a rust-red crest',
    after: '"That\'s a pigeon in a hat."' },
  { id: 'marks', name: 'Field marks', cost: 95, birders: 70, part: 'pale wing bars and a white eye-ring',
    after: '"Vireos have a notched tail. Everyone knows that."' },
  { id: 'tail', name: 'Notched tail', cost: 140, birders: 120, part: 'a long tail with a proper notch',
    after: '"Hm. It hasn\'t moved in two days."' },
  { id: 'wing', name: 'Flapping wing', cost: 200, birders: 190, part: 'a wing hinged to flap whenever Hollis sways',
    after: '"It doesn\'t sing, though. Vireos sing."' },
  { id: 'song', name: 'Quill whistle', cost: 260, birders: 280, part: 'a quill whistle that sings in the wind',
    after: '"Right. I\'m calling the County Recorder."' },
];
export const PLUMES_AT = 1;       // the plume market opens once the body is up
export const SIGN_AT = 3;         // Maureen's IT IS A PIGEON sign goes up after the field marks
export const SIGN_HIT = 0.7;

// kind: 'real' | 'odd' (silly). at: decoy stage needed to show. Costs in coins; arrays are per level.
export const UPGRADES = [
  { id: 'twigs', name: 'Bushier Twigs', kind: 'real', at: 0, cost: [5, 18, 50, 120, 260],
    desc: 'Hollis puts out more twigs, so a tap snags feathers from further away.',
    joke: 'December is not twig season. Hollis is making an exception.' },
  { id: 'feeder', name: 'Bird Feeder', kind: 'real', at: 1, cost: [12, 30, 70, 150, 280, 420],
    desc: 'Dobbs hangs a feeder from a branch. More birds overhead, more feathers coming down.',
    joke: 'Paid for with counterfeit plumes. The birds are, in a sense, funding their own fan club.' },
  { id: 'cousins', name: 'Dobbs\'s Cousins', kind: 'real', at: 1, cost: [25, 60, 130, 250, 400],
    desc: 'A cousin sits in the crown and grabs feathers you\'d miss before they reach the ground.',
    joke: 'Dobbs has 31 cousins. All of them are called Dobbs. Ground crew assignment by surname is simple.' },
  { id: 'whetstone', name: 'Whetstone', kind: 'real', at: 2, cost: [40, 120, 300],
    desc: 'Dobbs sharpens his front teeth. Crisper plumes, better money over the fence.',
    joke: 'Dobbs reports teeth sharp. Dobbs has been asked to stop reporting teeth.' },
  { id: 'owlbox', name: 'Owl Box', kind: 'real', at: 2, cost: [60],
    desc: 'A tenant for the night shift. Owls moult on the job.',
    joke: 'Tenant: one tawny owl. Rent: feathers. References: hoo.' },
  { id: 'urn', name: 'Tea Urn', kind: 'real', at: 3, cost: [110],
    desc: 'Free tea by the fence. The birders stay through dusk, at full price.',
    joke: 'A birder with a hot cup will stay anywhere. This is the whole hobby.' },
  { id: 'alarm', name: 'Early Alarm', kind: 'real', at: 3, cost: [160],
    desc: 'A tiny alarm clock on a low branch. Dobbs is up before Derek\'s dawn rake and saves some of the feathers lying on the grass.',
    joke: 'Derek rakes the close at 6:00 sharp, as he has since 1994. The alarm is set for 5:55. That is the whole plan.' },
  { id: 'twig', name: 'Strategic Twig', kind: 'real', at: 3, needSign: true, cost: [80],
    desc: 'One twig, grown with intent, right across Maureen\'s sign.',
    joke: 'IT IS A PIG. The sign has never been more wrong.' },
  { id: 'scarecrow', name: 'Fake Birder', kind: 'odd', at: 1, cost: [15],
    desc: 'An old coat on a stick, with a toilet-roll telescope pointed at the top limb.',
    joke: 'Crowds attract crowds. Nobody has asked the coat what it\'s looking at. It has not said.' },
  { id: 'carving', name: 'HOLLIS WAS HERE', kind: 'odd', at: 2, cost: [35],
    desc: 'Dobbs carves it into the bark at eye level, for the photographs.',
    joke: 'Lionel the lime across the road has a brass plaque for the waxwing of 2009. Hollis has this.' },
  { id: 'binos', name: 'Tiny Binoculars', kind: 'odd', at: 2, cost: [70],
    desc: 'Two acorn cups and a twist of wire, hung round the decoy\'s neck.',
    joke: 'Now the Vireo is watching the birders. Several of them have written this down.' },
  { id: 'conker', name: 'The Reserve Conker', kind: 'odd', at: 3, cost: [140],
    desc: 'One conker, held back since October, hanging over Derek\'s car. For emergencies.',
    joke: 'Every October Hollis drops 400 conkers on that car. Derek parks there anyway. It is a relationship.' },
  { id: 'leaves', name: 'Last Month\'s Leaves', kind: 'odd', at: 4, cost: [200],
    desc: 'The pile Derek raked up in November, kept in a heap by the roots like a scrapbook.',
    joke: 'Hollis dropped every one of them, as it has every November for 80 years. It has never once minded. It grows them back.' },
];
export const BY_ID = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

export function fresh() {
  return {
    v: 1, time: 0, clock: 6, day: 1, started: false,
    feathers: 0, coins: 0, stage: 0, birders: 0,
    caught: 0, missed: 0, sold: 0, earned: 0, plumeFlood: 0,
    lv: {}, seen: [], bought: [], tab: 'shop', boughtOpen: false,
    showdown: null, held: 0, peak: 0, ended: false, last: 0,
    falling: [], ground: [], fid: 0, rngS: 12345,
  };
}
export function load(raw) {
  const S = fresh();
  if (raw && typeof raw === 'object') Object.assign(S, raw);
  S.lv = { ...(S.lv || {}) }; S.seen = [...(S.seen || [])];
  S.falling = Array.isArray(S.falling) ? S.falling : []; S.ground = Array.isArray(S.ground) ? S.ground : [];
  return S;
}

export const lvl = (S, id) => S.lv[id] || 0;
export const max = id => BY_ID[id].cost.length;
export const cost = (S, id) => BY_ID[id].cost[Math.min(lvl(S, id), max(id) - 1)];
export const done = (S, id) => lvl(S, id) >= max(id);

// ---------- Rates ----------
export const todOf = S => { const c = S.clock % DAY; return TOD.find(t => c >= t.from && c < t.to) || TOD[0]; };
export const signUp = S => S.stage >= SIGN_AT && !lvl(S, 'twig');
export const catchR = S => 30 + 11 * lvl(S, 'twigs');
export function fallRate(S, tod = todOf(S)) { // feathers per second coming down
  let r = 0.5 * (1 + 0.45 * lvl(S, 'feeder'));
  if (tod.key === 'night') r *= lvl(S, 'owlbox') ? 2.6 : 1.6; else r *= tod.fall;
  return r;
}
export const cousinRate = S => 0.22 * lvl(S, 'cousins'); // grabs per second, from feathers about to land
export const rescueShare = S => lvl(S, 'alarm') ? 0.45 : 0; // of grounded feathers, saved before the dawn rake
export function todPrice(S, tod = todOf(S)) {
  if (tod.key === 'dusk' && lvl(S, 'urn')) return 1;
  return tod.price;
}
export const crowdOf = S => S.birders + (lvl(S, 'scarecrow') ? 1 : 0);
export function basePrice(S) { // coins per plume before time of day and flooding
  return (1.1 + crowdOf(S) / 40) * (1 + 0.3 * lvl(S, 'whetstone')) * (signUp(S) ? SIGN_HIT : 1);
}
export const flood = S => Math.max(0.35, 1 / (1 + 0.035 * S.plumeFlood));
export function price(S) {
  if (S.stage < PLUMES_AT) return 0;
  return basePrice(S) * todPrice(S) * flood(S);
}
export const marketOpen = S => S.stage >= PLUMES_AT && price(S) > 0 && !S.showdown;

// Sell up to n plumes one at a time: each one floods the market a little.
export function sell(S, n) {
  if (!marketOpen(S)) return 0;
  let got = 0, k = 0;
  while (k < n && S.feathers >= 1) {
    const p = price(S);
    got += p; S.feathers -= 1; S.plumeFlood += 1; k++;
  }
  S.coins += got; S.sold += k; S.earned += got;
  return { n: k, coins: got };
}
// What selling n would fetch, without doing it.
export function quote(S, n) {
  const T = { ...S, lv: S.lv }; let got = 0, k = 0;
  while (k < n && T.feathers >= 1) { got += price(T); T.feathers -= 1; T.plumeFlood += 1; k++; }
  return got;
}

export const nextStage = S => STAGES[S.stage] || null;
export const canCarve = S => !!nextStage(S) && S.feathers >= nextStage(S).cost && !S.showdown;
export function carve(S) {
  const st = nextStage(S);
  if (!st || S.feathers < st.cost || S.showdown) return null;
  S.feathers -= st.cost; S.stage += 1; S.birders = Math.max(S.birders, st.birders);
  return st;
}

export const visible = S => UPGRADES.filter(u => !done(S, u.id) && (S.seen.includes(u.id)));
export function reveal(S) { // ids newly revealed this call
  const out = [];
  for (const u of UPGRADES) {
    if (S.seen.includes(u.id) || done(S, u.id)) continue;
    if (S.stage < u.at) continue;
    if (u.needSign && !signUp(S)) continue;
    if (u.at === 0 && !S.started) continue;
    S.seen.push(u.id); out.push(u.id);
  }
  return out;
}
export const canBuy = (S, id) => !done(S, id) && S.coins >= cost(S, id) && !S.showdown && !S.ended;
export function buy(S, id) {
  if (!canBuy(S, id)) return false;
  S.coins -= cost(S, id); S.lv[id] = lvl(S, id) + 1;
  if (BY_ID[id].cost.length === 1 || done(S, id)) { if (!S.bought.includes(id)) S.bought.push(id); }
  return true;
}
export const bought = S => S.bought.map(id => BY_ID[id]).filter(Boolean);

// ---------- Falling feathers ----------
function rnd(S) { S.rngS = (S.rngS * 1103515245 + 12345) % 2147483648; return S.rngS / 2147483648; }
function spawn(S, x, y, vy, kind) {
  S.falling.push({ id: ++S.fid, x, y, x0: x, vy, ph: rnd(S) * 6.28, kind, age: 0 });
}
// Advance the world. Returns events for the page to draw and play: {t:'miss'|'rescue'|'cousin'|'dawn'|'night'|...}.
export function tick(S, dt) {
  const ev = [];
  if (S.ended) return ev;
  S.time += dt;
  const before = todOf(S);
  if (S.started) S.clock += dt; // the day waits for the first snag; the feathers don't
  if (S.clock >= DAY) { S.clock -= DAY; S.day += 1; }
  const tod = todOf(S);
  if (tod !== before) {
    ev.push({ t: 'tod', key: tod.key });
    if (tod.key === 'dawn' && S.ground.length) { // Derek's rake, with Dobbs out first if the alarm went off
      const n = S.ground.length, saved = Math.round(n * rescueShare(S));
      S.feathers += saved; S.caught += saved; S.missed += n - saved; S.ground = [];
      ev.push({ t: 'rake', n, saved });
    }
  }
  S.plumeFlood *= Math.exp(-dt / 22);

  if (S.showdown) return ev.concat(tickShowdown(S, dt));

  // spawn
  S.spawnAcc = (S.spawnAcc || 0) + fallRate(S, tod) * dt;
  while (S.spawnAcc >= 1) {
    S.spawnAcc -= 1;
    const night = tod.key === 'night';
    spawn(S, CROWN.x0 + rnd(S) * (CROWN.x1 - CROWN.x0), CROWN.y0 - 30 + rnd(S) * 40, 52 + rnd(S) * 22, night ? 'owl' : rnd(S) < 0.3 ? 'jay' : 'pigeon');
  }
  // cousins grab the lowest feathers
  S.cousinAcc = Math.min(2, (S.cousinAcc || 0) + cousinRate(S) * dt);
  move(S, dt, ev);
  while (S.cousinAcc >= 1) {
    const low = S.falling.filter(f => f.y > 300 && !f.sd).sort((a, b) => b.y - a.y)[0];
    if (!low) break;
    S.cousinAcc -= 1; take(S, low); ev.push({ t: 'cousin', x: low.x, y: low.y });
  }
  return ev;
}
function move(S, dt, ev) {
  const keep = [];
  for (const f of S.falling) {
    f.age += dt; f.y += f.vy * dt; f.x = f.x0 + Math.sin(f.age * 1.6 + f.ph) * 22;
    if (f.y >= GROUND) {
      if (f.sd) { ev.push({ t: 'sdmiss', x: f.x }); continue; }
      S.ground.push(Math.round(f.x)); if (S.ground.length > 60) { S.ground.shift(); S.missed += 1; }
      ev.push({ t: 'land', x: f.x });
      continue;
    }
    keep.push(f);
  }
  S.falling = keep;
}
function take(S, f) {
  S.falling = S.falling.filter(o => o !== f);
  if (f.sd) { S.showdown.integrity = Math.min(100, S.showdown.integrity + 3); S.showdown.saved += 1; }
  else { S.feathers += 1; S.caught += 1; }
}
// A tap at (x, y): snag the nearest feather within reach. Returns it, or null.
export function catchAt(S, x, y, k = 1) {
  if (S.ended) return null;
  S.started = true;
  const r = catchR(S) * (S.showdown ? 1.25 : 1) * k;
  let best = null, bd = r * r;
  for (const f of S.falling) { const d = (f.x - x) ** 2 + (f.y - y) ** 2; if (d <= bd) { bd = d; best = f; } }
  if (best) take(S, best);
  return best;
}

// ---------- The showdown ----------
// Derek's leaf blower against the decoy. It strips feathers that tumble down; catching one sticks it back on.
// Every second the Vireo holds, more people come running. The blower spins up until the decoy gives.
export const SD_SECONDS = 60;
export function startShowdown(S) {
  S.showdown = { t: 0, integrity: 100, saved: 0, stripped: 0, acc: 0, done: false };
  S.falling = []; S.clock = 2; // the Recorder comes at dawn
  return S.showdown;
}
export const blowerPower = t => 1.3 + t * 0.09; // feathers stripped per second
function tickShowdown(S, dt) {
  const ev = [], sd = S.showdown;
  if (sd.done) return ev;
  sd.t += dt;
  sd.acc += blowerPower(sd.t) * dt;
  while (sd.acc >= 1) {
    sd.acc -= 1; sd.integrity -= 3; sd.stripped += 1;
    spawn(S, 600 - rnd(S) * 30, 70 + rnd(S) * 20, 90 + rnd(S) * 50, 'decoy');
    const f = S.falling[S.falling.length - 1]; f.sd = true; f.x0 = 120 + rnd(S) * 400; f.y = 40 + rnd(S) * 40;
  }
  S.birders += dt * (sd.integrity > 0 ? 3 + sd.t * 0.12 : 0);
  S.peak = Math.max(S.peak, Math.round(S.birders));
  move(S, dt, ev);
  if (sd.integrity <= 0 || sd.t >= SD_SECONDS) {
    sd.done = true; sd.integrity = 0; S.held = Math.round(sd.t); S.peak = Math.round(S.birders);
    ev.push({ t: 'burst' });
  }
  return ev;
}

// ---------- Music phase ----------
export function phaseOf(S) {
  if (S.ended) return 'end';
  if (S.showdown) return S.showdown.done ? 'end' : 'showdown';
  return S.stage >= 3 ? 'crowd' : 'early';
}

export const fmt = n => n >= 1000 ? Math.round(n).toLocaleString('en-US') : n >= 100 ? String(Math.round(n)) : n >= 10 ? n.toFixed(0) : (Math.round(n * 10) / 10).toString();
export const money = n => (Math.floor(n * 10) / 10).toFixed(n < 100 ? 1 : 0);
