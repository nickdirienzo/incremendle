// Partly Famous: the rules. The page and the pacing sim (sim.mjs) both run on this module.
// Two numbers: dollars (spent on upgrades) and viewers (the goal, and what brings the mail in).

export const GOAL = 5000, TILL = 9999;         // every night-thing in the Wexley Valley
export const TUNE = {
  mail0: 0.5, mailOps: 0.08, mailPerViewers: 800,   // items a second = (mail0 + mailOps*ops) * (1 + viewers / mailPerViewers)
  forms: 0.22, fineCut: 0.85,                        // share of the mail that is paperwork
  fame: 0.0115,                                       // viewers per tooth = fame * sqrt(pay / 2) * antenna * channels
  clerk0: 4.5, clerkCut: 0.93,                       // seconds per clerk action
  miss: 0.25,                                        // a wrong tray costs this share of the tooth's freshness
  waiverAt: 25, offRate: 0.1, offCap: 2 * 3600,                    // time away: clerks at a quarter speed for up to three hours
};

// Product lines, in the order they unlock. pay: dollars per tooth. fresh: seconds before it rots into a refund claim.
export const KINDS = {
  fang:    { name: 'Fang', plural: 'fangs', who: 'vampires', pay: 2, fresh: 14, w: 5 },
  molar:   { name: 'Molar', plural: 'molars', who: 'werewolves', pay: 4, fresh: 10, w: 4, need: 10, cost: 60 },
  tusk:    { name: 'Tusk', plural: 'tusks', who: 'trolls', pay: 7, fresh: 18, w: 3, need: 60, cost: 260 },
  gold:    { name: 'Gold tooth', plural: 'gold teeth', who: 'goblins', pay: 11, fresh: 22, w: 3, need: 250, cost: 750 },
  denture: { name: 'Dentures', plural: 'dentures', who: 'mummies', pay: 16, fresh: 9, w: 2, need: 800, cost: 1900 },
  wisdom:  { name: 'Wisdom tooth', plural: 'wisdom teeth', who: 'owls', pay: 24, fresh: 7, w: 2, need: 1800, cost: 3600 },
};
export const KIND_IDS = Object.keys(KINDS);

// Leveled upgrades. The Waiver halves every one of these.
export const UP = {
  heat:    { name: 'Extra Ray', base: 12, g: 1.31, max: 25, need: 0 },
  thimble: { name: 'Golden Thimble', base: 18, g: 1.55, max: 15, need: 0 },
  air:     { name: 'Taller Antenna', base: 22, g: 1.28, max: 25, need: 2 },
  tray:    { name: 'Longer Tray', base: 30, g: 2.1, max: 8, need: 4 },
  ops:     { name: 'Operator', base: 36, g: 1.47, max: 10, need: 20 },
  clerk:   { name: 'Drip', base: 40, g: 2.1, max: 8, need: 8 },
  mint:    { name: 'Sprig of Mint', base: 45, g: 2.0, max: 8, need: 8 },
  speed:   { name: 'Galoshes', base: 70, g: 1.55, max: 12, need: 25, needs: 'clerk' },
  fine:    { name: 'Fine Print', base: 90, g: 1.9, max: 8, need: 30 },
};
export const UP_IDS = Object.keys(UP);

// One-time purchases, all for show.
export const ONE = {
  letter:    { name: 'Framed Fan Letter', cost: 30, need: 6, silly: true },
  chatter:   { name: 'Wind-Up Chattering Teeth', cost: 110, need: 40, silly: true },
  shades:    { name: 'Tiny Sunglasses for Wendell', cost: 320, need: 200, silly: true },
  sticker:   { name: 'Viewer Discretion Sticker', cost: 900, need: 700, silly: true },
  accordion: { name: 'House Accordion', cost: 2200, need: 1800, silly: true },
};
export const ONE_IDS = Object.keys(ONE);

// The Syndication Waiver. Channel n (the show starts on 1) asks you to surrender WAIVER[n-2] levels:
// every leveled upgrade loses half its levels (rounded down), and half your dollars go with them.
export const WAIVER = [10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52];
export const CHANNEL_MULT = WAIVER.map((_, i) => 1 + 0.15 * i).concat(1 + 0.15 * WAIVER.length).map(x => +x.toFixed(2));
export const MAX_CHANNELS = WAIVER.length + 1;

export function fresh() {
  return {
    cash: 0, viewers: 0, channels: 1,
    lv: Object.fromEntries(UP_IDS.map(id => [id, 0])),
    lines: { fang: 1 }, one: {},
    order: ['fang', 'form'], off: {},
    items: [], nextId: 1, mailT: 0.6, clerkT: 0,
    time: 0, sorted: 0, hand: 0, filed: 0, rotted: 0, earned: 0,
    ended: false, last: 0,
  };
}

// ---- readouts ----
export const cap = S => 6 + 2 * S.lv.tray;
export const heatMult = (S, lv = S.lv.heat) => 1 + 0.06 * lv;
export const airMult = (S, lv = S.lv.air) => 1 + 0.06 * lv;
export const handMult = (S, lv = S.lv.thimble) => 2 + 0.2 * lv;
export const chanMult = (S, ch = S.channels) => CHANNEL_MULT[Math.min(ch, CHANNEL_MULT.length) - 1];
export const mailRate = (S, ops = S.lv.ops, viewers = S.viewers) => (TUNE.mail0 + TUNE.mailOps * ops) * (1 + viewers / TUNE.mailPerViewers);
export const formShare = (S, lv = S.lv.fine) => TUNE.forms * Math.pow(TUNE.fineCut, lv);
export const clerkEvery = (S, lv = S.lv.speed) => TUNE.clerk0 * Math.pow(TUNE.clerkCut, lv);
export const clerkRate = S => S.lv.clerk / clerkEvery(S);
export const life = (S, k, lv = S.lv.mint) => KINDS[k].fresh * (1 + 0.12 * lv);
export const payOf = (S, k, hand = false) => KINDS[k].pay * heatMult(S) * (hand ? handMult(S) : 1);
export const fameOf = (S, k, hand = false) => TUNE.fame * Math.sqrt(KINDS[k].pay / 2) * airMult(S) * chanMult(S) * (hand ? handMult(S) : 1);
export const lineIds = S => KIND_IDS.filter(k => S.lines[k]);

// ---- shop ----
export const upCost = (S, id, lv = S.lv[id]) => Math.round(UP[id].base * Math.pow(UP[id].g, lv));
export const upOpen = (S, id) => S.viewers >= UP[id].need && (!UP[id].needs || S.lv[UP[id].needs] > 0);
export function buyUp(S, id) {
  const c = upCost(S, id);
  if (S.lv[id] >= UP[id].max || S.cash < c) return false;
  S.cash -= c; S.lv[id]++;
  if (id === 'clerk') syncOrder(S);
  return true;
}
export const lineOpen = (S, k) => !S.lines[k] && S.viewers >= KINDS[k].need && S.lines[KIND_IDS[KIND_IDS.indexOf(k) - 1]];
export function buyLine(S, k) {
  if (S.lines[k] || S.cash < KINDS[k].cost) return false;
  S.cash -= KINDS[k].cost; S.lines[k] = 1; syncOrder(S);
  return true;
}
export const oneOpen = (S, id) => !S.one[id] && S.viewers >= ONE[id].need && (!ONE[id].needs || S.lv[ONE[id].needs] > 0);
export function buyOne(S, id) {
  if (S.one[id] || S.cash < ONE[id].cost) return false;
  S.cash -= ONE[id].cost; S.one[id] = 1; syncOrder(S);
  return true;
}
// Form W lists one standing order per tray. New ones join at the bottom.
export function syncOrder(S) {
  const want = [...lineIds(S), 'form'];
  S.order = S.order.filter(r => want.includes(r));
  for (const r of want) if (!S.order.includes(r)) S.order.push(r);
}

// ---- the Waiver ----
export const waiverLoss = S => Object.fromEntries(UP_IDS.map(id => [id, Math.floor(S.lv[id] / 2)]));
export const waiverGives = S => UP_IDS.reduce((a, id) => a + Math.floor(S.lv[id] / 2), 0);
export const waiverNeeds = S => WAIVER[S.channels - 1] ?? Infinity;
export const waiverOpen = S => S.channels < MAX_CHANNELS && (S.channels > 1 || S.viewers >= TUNE.waiverAt);
export const canSign = S => waiverOpen(S) && waiverGives(S) >= waiverNeeds(S);
export function sign(S) {
  if (!canSign(S)) return false;
  const loss = waiverLoss(S);
  for (const id of UP_IDS) S.lv[id] -= loss[id];
  S.cash = Math.ceil(S.cash / 2);
  S.channels++;
  return true;
}

// ---- the tray ----
function newItem(S, rand) {
  let k = 'form';
  if (rand() >= formShare(S)) {
    const ids = lineIds(S), total = ids.reduce((a, id) => a + KINDS[id].w, 0);
    let r = rand() * total;
    for (const id of ids) { r -= KINDS[id].w; k = id; if (r < 0) break; }
  }
  const it = { id: S.nextId++, k, age: 0 };
  S.items.push(it);
  return it;
}
// Puts item `id` in tray `bin`. Returns { ok, pay, fame } or { ok: false } for the wrong tray.
export function sortItem(S, id, bin, hand = false) {
  const i = S.items.findIndex(it => it.id === id);
  if (i < 0) return null;
  const it = S.items[i];
  if (it.k !== bin) { if (it.k !== 'form') it.age += TUNE.miss * life(S, it.k); return { ok: false, item: it }; }
  if (it.k === 'form') {   // paperwork goes in by the stack: one trip files every form in the tray
    const n = S.items.filter(x => x.k === 'form').length;
    S.items = S.items.filter(x => x.k !== 'form'); S.filed += n;
    return { ok: true, item: it, pay: 0, fame: 0, forms: n };
  }
  S.items.splice(i, 1);
  const pay = payOf(S, it.k, hand), fame = fameOf(S, it.k, hand);
  S.cash = Math.min(TILL, S.cash + pay); S.earned += pay; S.viewers = Math.min(GOAL, S.viewers + fame); S.sorted++; if (hand) S.hand++;
  return { ok: true, item: it, pay, fame };
}
// What a clerk does next: the first standing order, top to bottom, that has something to do.
export function clerkPick(S, skip = null) {
  for (const r of S.order) {
    if (S.off[r]) continue;
    let best = null;
    for (const it of S.items) {
      if (it.id === skip) continue;
      if (it.k === r && (!best || it.age > best.it.age)) best = { it };
    }
    if (best) return best.it;
  }
  return null;
}
// Advances the tray by dt seconds. ev(type, data) hears 'mail', 'rot' and 'clerk'. `held` is the id in the player's hand.
export function tick(S, dt, rand = Math.random, ev = null, held = null) {
  S.mailT += dt * mailRate(S);
  while (S.mailT >= 1) {
    if (S.items.length >= cap(S)) { S.mailT = 1; break; }
    S.mailT -= 1;
    const it = newItem(S, rand); if (ev) ev('mail', it);
  }
  for (const it of S.items) {
    if (it.k === 'form' || it.id === held) continue;
    it.age += dt;
    if (it.age >= life(S, it.k)) { const was = it.k; it.k = 'form'; it.claim = was; it.age = 0; S.rotted++; if (ev) ev('rot', it); }
  }
  if (S.lv.clerk > 0) {
    S.clerkT += dt * clerkRate(S);
    while (S.clerkT >= 1) {
      const it = clerkPick(S, held);
      if (!it) { S.clerkT = Math.min(S.clerkT, 1); break; }
      S.clerkT -= 1;
      const r = sortItem(S, it.id, it.k, false); if (ev) ev('clerk', r);
    }
  }
}

// ---- time away ----
// Runs the clerks alone for a sample minute and credits the time away at a reduced rate.
export function offlineGain(S, away) {
  if (S.lv.clerk < 1 || away < 90) return null;
  const T = JSON.parse(JSON.stringify(S));
  let seed = 7; const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const c0 = T.earned, v0 = T.viewers, n0 = T.sorted;
  T.items = []; T.cash = 0;
  let dv = 0;
  for (let t = 0; t < 120; t += 0.25) { const b = T.viewers; tick(T, 0.25, rand); dv += T.viewers - b; if (T.viewers >= GOAL) T.viewers = v0; }
  const secs = Math.min(away, TUNE.offCap), k = secs / 120 * TUNE.offRate;
  return { secs, cash: (T.earned - c0) * k, viewers: dv * k, teeth: Math.round((T.sorted - n0) * k) };
}
export function applyOffline(S, g) {
  S.cash = Math.min(TILL, S.cash + g.cash); S.earned += g.cash; S.sorted += g.teeth;
  S.viewers = Math.min(GOAL, S.viewers + g.viewers);
}

// ---- the ending ----
export const canReveal = S => S.viewers >= GOAL && !S.ended;
// The Big Reveal costs everything: every dollar and every level.
export function reveal(S) {
  if (!canReveal(S)) return false;
  S.paid = { cash: Math.floor(S.cash), levels: UP_IDS.reduce((a, id) => a + S.lv[id], 0) };
  S.cash = 0; for (const id of UP_IDS) S.lv[id] = 0;
  S.items = []; S.ended = true;
  return true;
}
