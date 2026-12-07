// Key to the City: the economy. Pure rules, no DOM, so sim.mjs can import them.
// The siege tower eats every umbrella (S.umb, never spent). Each place runs its own small economy:
// the Moat pays in notes, the Wall in biscuits, the City in hats: one of each per umbrella caught there.
// Halfway up the Wall the Gatekeeper shuts the battlements (the rule change): nothing comes over any more,
// the ducks and pigeons are out of work, and Clavis fishes umbrellas out of the city instead.

export const GOAL = 20_000_000;          // the gatehouse door, at the very top
export const T_WALL = 40_000;             // the tower rises out of the moat and up the wall face
export const T_CITY = 1_100_000;           // the tower tops the battlements: the shutters come down
export const OFFLINE_CAP = 3 * 3600, OFFLINE_RATE = 0.15;

export const PLACES = [
  { id: 'moat', name: 'The Moat', cur: 'notes', one: 'note', from: 0, to: T_WALL, base: 1 },
  { id: 'wall', name: 'The Wall', cur: 'biscuits', one: 'biscuit', from: T_WALL, to: T_CITY, base: 1 },
  { id: 'city', name: 'The City', cur: 'hats', one: 'hat', from: T_CITY, to: GOAL, base: 1 },
];
export const PBYID = Object.fromEntries(PLACES.map(p => [p.id, p]));
export const CUR = { notes: { name: 'Notes', one: 'note', icon: '✉' }, biscuits: { name: 'Biscuits', one: 'biscuit', icon: '◍' }, hats: { name: 'Hats', one: 'hat', icon: '⌂' } };

// Upgrades. kind: 'lv' (levels), 'one' (one-off), silly: drawn, does (almost) nothing.
export const UPS = [
  // ---- the Moat (notes)
  { id: 'hook', place: 'moat', name: 'Treble Hook', max: 25, base: 10, grow: 1.22, does: 'One more prong. Each prong drags one more umbrella out of the tangle on every catch, all game.' },
  { id: 'boats', place: 'moat', name: 'Paper Boats', max: 10, base: 25, grow: 1.6, does: 'Clavis folds a note into a paper boat that herds umbrellas toward its hook: more afloat at once, arriving sooner.' },
  { id: 'glasses', place: 'moat', name: 'Reading Glasses', silly: true, base: 150, does: 'Spectacles, for looking learned.', joke: 'Clavis does not read the notes. It already knows what they say: "We are sorry, please stop being right." It wears the glasses for the look.' },
  { id: 'cosy', place: 'moat', name: 'Woolly Key-Cosy', silly: true, base: 600, does: 'A knitted cosy for Clavis\'s bow. Changes no numbers.', joke: 'It is the first week of December and brass gets cold in a moat. Clavis knitted it from a tassel off a golf umbrella, purl one, vengeance two.' },
  { id: 'ducks', place: 'moat', name: 'Duck of the Moat', max: 300, base: 60, grow: 1.075, reveal: 10000, does: 'A duck swears fealty and fishes umbrellas for Clavis, even while you\'re away.' },
  { id: 'barometer', place: 'moat', name: 'Barometer', base: 1500, does: 'Squalls last 45 seconds instead of 30.' },
  { id: 'banner', place: 'moat', name: 'Banner of Vengeance', silly: true, base: 6000, does: 'A war banner for the tower, painted on sixty notes glued together. Changes no numbers.', joke: 'It reads VENGEANCE in capitals. Clavis painted it on the back of the notes, so the other side says PLEASE about sixty times. Nobody has looked at the other side.' },
  { id: 'duckhats', place: 'moat', name: 'Paper Hats for Ducks', base: 9000, does: 'Each duck is knighted with a folded hat and fishes twice as hard.' },
  // ---- the Wall (biscuits)
  { id: 'crook', place: 'wall', name: 'Grappling Crook', max: 12, base: 300, grow: 1.45, does: 'An umbrella crook lashed to the line, the hooked kind. Every catch drags in 25% more, all game.' },
  { id: 'pigeons', place: 'wall', name: 'Pigeon Squadron', max: 400, base: 400, grow: 1.06, does: 'A pigeon, paid in biscuit, plucks umbrellas out of the air for Clavis, even while you\'re away.' },
  { id: 'helmet', place: 'wall', name: 'Thimble Helmet', silly: true, base: 900, does: 'A helm for the siege. Changes no numbers.', joke: 'A brass thimble, slightly dented. Clavis says it is the dent of a famous battle. It is the dent of a famous sock.' },
  { id: 'weathercock', place: 'wall', name: 'Weathercock', base: 2500, does: 'A cockerel on the tower top that smells weather coming: a squall every 3 minutes instead of every 4.' },
  { id: 'tin', place: 'wall', name: 'Biscuit Tin', base: 20000, does: 'A whole tin to share: pigeons fish twice as hard.' },
  { id: 'demand', place: 'wall', name: 'Demand for Surrender', silly: true, base: 14000, does: 'Clavis sends a note of its own over the wall. Changes no numbers.', joke: 'SURRENDER, UMBERWICK, it says, and it sails over the battlements on a borrowed umbrella. Faint cheering comes back from inside the walls. Clavis takes it as terror.' },
  // ---- the City (hats)
  { id: 'gargoyles', place: 'city', name: 'Gargoyle', max: 400, base: 5000, grow: 1.07, does: 'A gargoyle shakes off its moss and reaches over the battlements for umbrellas, even while you\'re away.' },
  { id: 'reach', place: 'city', name: 'Telescopic Rod', max: 8, base: 30000, grow: 1.7, does: 'Another section on the rod. Every catch drags in 35% more, deeper in the city.' },
  { id: 'crown', place: 'city', name: 'A Thrown Crown', silly: true, base: 60000, does: 'One of the thrown hats is a crown. Clavis wears it. Changes no numbers.', joke: 'The citizens throw their hats in the air whenever Clavis takes an umbrella. Clavis knows rage when it sees it. This one is the Mayor\'s.' },
  { id: 'spouts', place: 'city', name: 'Gargoyle Spouts', base: 400000, does: 'The gargoyles open their spouts and wash umbrellas loose: gargoyles fish twice as hard.' },
  { id: 'lantern', place: 'city', name: 'Storm Lantern', base: 900000, does: 'Cloudbursts pay four times instead of three.' },
  { id: 'terms', place: 'city', name: 'Terms of Surrender', silly: true, base: 1200000, does: 'A scroll of terms, unrolled down the tower for the city to sign. Changes no numbers.', joke: 'Term the first: the Key shall be returned to its keyhole. The city signs it so fast the ink runs. Clavis is puzzled by how keen they are.' },
];
export const UBYID = Object.fromEntries(UPS.map(u => [u.id, u]));
for (const u of UPS) { u.max ??= 1; u.grow ??= 1; }

export function fresh() {
  return { umb: 0, notes: 0, biscuits: 0, hats: 0, earned: { notes: 0, biscuits: 0, hats: 0 }, lv: {}, seen: [], caught: 0,
    sq: { next: 150, left: 0 }, sqN: 0, time: 0, started: false, ended: false, shut: false, door: false, last: 0, tab: null, boughtOpen: false, best: '' };
}
export function load(raw) {
  const S = Object.assign(fresh(), raw || {});
  S.earned = Object.assign({ notes: 0, biscuits: 0, hats: 0 }, S.earned); S.lv = Object.assign({}, S.lv);
  S.sq = Object.assign({ next: 150, left: 0 }, S.sq); S.seen = Array.isArray(S.seen) ? S.seen : [];
  if (S.umb >= T_CITY) S.shut = true;
  if (S.umb >= GOAL) S.door = true;
  return S;
}

export const lv = (S, id) => S.lv[id] || 0;
export const placeOf = S => S.umb >= T_CITY ? PLACES[2] : S.umb >= T_WALL ? PLACES[1] : PLACES[0];
export const cost = (S, id) => { const u = UBYID[id]; return Math.ceil(u.base * Math.pow(u.grow, lv(S, id))); };
export const maxed = (S, id) => lv(S, id) >= UBYID[id].max;
/** After the shutters, whatever is left from outside is paid for in hats. */
export const curOf = (id, S) => S && S.shut && UBYID[id].place !== 'city' ? 'hats' : PBYID[UBYID[id].place].cur;
export const placeIdx = id => PLACES.findIndex(p => p.id === id);
export const reached = (S, place) => placeIdx(placeOf(S).id) >= placeIdx(place);

// ---- numbers
export const hookMul = S => 1 + lv(S, 'hook');
export const crookMul = S => Math.pow(1.25, lv(S, 'crook'));
export const reachMul = S => Math.pow(1.35, lv(S, 'reach'));
export const catchMul = S => hookMul(S) * crookMul(S) * reachMul(S);
export const rushMul = S => (lv(S, 'lantern') ? 4 : 3);
export const rushLen = S => (lv(S, 'barometer') ? 45 : 30);
export const rushGap = S => (lv(S, 'weathercock') ? 180 : 240);
export const inRush = S => S.sq.left > 0;
/** Umbrellas for one caught umbrella with a word of length n: bigger umbrellas have longer names. */
export function catchValue(S, n, rush = inRush(S)) {
  const p = placeOf(S);
  return Math.max(1, Math.round(p.base * catchMul(S) * (n / 5) * (rush ? rushMul(S) : 1)));
}
/** Seconds between umbrellas arriving, and how many may be in view. */
export const spawnGap = S => 3.6 / (1 + 0.3 * lv(S, 'boats'));
export const afloatMax = S => 3 + Math.min(4, Math.ceil(lv(S, 'boats') / 2));
export const DUCK = 0.2, PIGEON = 1.2, GARGOYLE = 25;
export const duckRate = S => S.shut ? 0 : lv(S, 'ducks') * DUCK * (lv(S, 'duckhats') ? 2 : 1);
export const pigeonRate = S => S.shut ? 0 : lv(S, 'pigeons') * PIGEON * (lv(S, 'tin') ? 2 : 1);
export const gargRate = S => lv(S, 'gargoyles') * GARGOYLE * (lv(S, 'spouts') ? 2 : 1);
export const helperRate = S => duckRate(S) + pigeonRate(S) + gargRate(S);
// Ducks fish the moat (notes), pigeons the air (biscuits), gargoyles the city (hats).
export const HELPERS = [['ducks', 'notes', duckRate], ['pigeons', 'biscuits', pigeonRate], ['gargoyles', 'hats', gargRate]];
export const RETIRED = ['ducks', 'pigeons', 'duckhats', 'tin'];

// ---- state changes
/** Add umbrellas to the tower and this place's currency. Returns events. */
export function gain(S, n, cur) {
  const ev = [];
  const before = placeOf(S).id;
  let cap = S.door ? 0 : GOAL - S.umb;
  n = Math.min(n, cap);
  if (n <= 0) return ev;
  const p = placeOf(S);
  // Split at a place boundary so each place's currency gets its own share.
  const room = p.to - S.umb;
  const here = Math.min(n, room);
  S.umb += here; S[cur || p.cur] += here; S.earned[cur || p.cur] += here;
  if (n > here) { const q = placeOf(S); S.umb += n - here; S[cur || q.cur] += n - here; S.earned[cur || q.cur] += n - here; }
  const after = placeOf(S).id;
  if (after !== before) ev.push({ type: 'place', id: after });
  if (after === 'city' && !S.shut) { S.shut = true; ev.push({ type: 'shut' }); }
  if (S.umb >= GOAL && !S.door) { S.door = true; ev.push({ type: 'door' }); }
  return ev;
}
export function buy(S, id) {
  const u = UBYID[id], c = cost(S, id), cur = curOf(id, S);
  if (maxed(S, id) || S[cur] < c || !reached(S, u.place)) return false;
  S[cur] -= c; S.lv[id] = lv(S, id) + 1;
  return true;
}
/** Upgrades revealed so far stay revealed until bought (seen list). Returns ids newly revealed. */
export function reveal(S) {
  const out = [];
  for (const u of UPS) {
    if (S.seen.includes(u.id) || !reached(S, u.place)) continue;
    const cur = curOf(u.id, S);
    const ok = u.reveal != null ? S.umb >= u.reveal : (S[cur] >= cost(S, u.id) * 0.4 || S.earned[cur] >= u.base * 0.6);
    if (ok) { S.seen.push(u.id); out.push(u.id); }
  }
  return out;
}
export const visible = S => UPS.filter(u => S.seen.includes(u.id) && !maxed(S, u.id) && !(u.max === 1 && lv(S, u.id)) && !(S.shut && RETIRED.includes(u.id)));
export const boughtList = S => UPS.filter(u => (u.max === 1 || (S.shut && RETIRED.includes(u.id))) && lv(S, u.id));
/** Time passes: helpers fish, squalls come and go. */
export function tick(S, dt) {
  const ev = [];
  if (S.ended || S.door) return ev;
  if (S.sq.left > 0) { S.sq.left -= dt; if (S.sq.left <= 0) { S.sq.left = 0; S.sq.next = rushGap(S); ev.push({ type: 'calm' }); } }
  else { S.sq.next -= dt; if (S.sq.next <= 0) { S.sq.left = rushLen(S); S.sqN++; ev.push({ type: 'squall' }); } }
  S.acc = S.acc || {};
  for (const [k, cur, rate] of HELPERS) {
    const r = rate(S) * dt;
    if (r <= 0) continue;
    S.acc[k] = (S.acc[k] || 0) + r;
    const w = Math.floor(S.acc[k]);
    if (w > 0) { S.acc[k] -= w; S.helped = (S.helped || 0) + w; ev.push(...gain(S, w, cur)); }
  }
  return ev;
}
/** Offline: helpers only, at half rate, capped; the shutters stop the outside helpers at the battlements. */
export function offline(S, secs) {
  const t = Math.min(secs, OFFLINE_CAP) * OFFLINE_RATE;
  const b = S.umb;
  let left = t, steps = 0;
  while (left > 0 && steps < 2000 && !S.door) {
    const dt = Math.min(left, 30); left -= dt; steps++;
    if (helperRate(S) <= 0) break;
    for (const [, cur, rate] of HELPERS) {
      let n = Math.floor(rate(S) * dt);
      if (S.umb + n >= GOAL) n = GOAL - 1 - S.umb;   // the last climb is Clavis's own
      if (n > 0) gain(S, n, cur);
    }
    if (S.umb >= GOAL - 1) break;
  }
  return { umb: S.umb - b, place: placeOf(S).id };
}
export const phaseKey = S => S.ended ? 'end' : inRush(S) ? 'squall' : placeOf(S).id;

// ---- words: each umbrella's true name
export const WORDS = {
  moat: ['gamp', 'brolly', 'crook', 'ferrule', 'canopy', 'runner', 'toggle', 'tassel', 'spoke', 'shaft', 'handle', 'golf', 'pagoda', 'dome', 'bubble', 'parasol', 'bamboo', 'duckhead', 'stick', 'notch', 'pouch', 'strap', 'button', 'frame', 'sleeve', 'nylon', 'silk', 'compact', 'folding', 'stubby', 'vented', 'clasp', 'collar', 'spring', 'catch', 'cover', 'tip', 'rib', 'hook', 'stretcher', 'malacca', 'whangee', 'sunshade', 'bumbershoot'],
  wall: ['drizzle', 'sleet', 'squall', 'gust', 'mizzle', 'downpour', 'deluge', 'puddle', 'torrent', 'shower', 'spatter', 'sprinkle', 'tempest', 'gale', 'hail', 'sodden', 'soggy', 'damp', 'drench', 'dreary', 'overcast', 'nimbus', 'thunder', 'raindrop', 'splash', 'rivulet', 'gutter', 'drainpipe', 'murky', 'blustery', 'windswept', 'dripping', 'soaked', 'brume', 'haar', 'smirr', 'flurry', 'eddy', 'zephyr', 'scud'],
  city: ['polka', 'paisley', 'plaid', 'gingham', 'floral', 'striped', 'checked', 'chevron', 'argyle', 'houndstooth', 'herringbone', 'tartan', 'mauve', 'plum', 'teal', 'maroon', 'crimson', 'saffron', 'olive', 'navy', 'lilac', 'scarlet', 'magenta', 'turquoise', 'ochre', 'indigo', 'cerise', 'damask', 'brocade', 'tweed', 'calico', 'chintz', 'velvet', 'spotted', 'zigzag', 'harlequin', 'mustard', 'paprika', 'heather'],
  rush: ['wet', 'drip', 'gust', 'damp', 'rain', 'mist', 'spit', 'pour', 'drop', 'drench', 'soak', 'blow', 'cold', 'grey', 'murk', 'fog', 'dank', 'puddle', 'splash', 'swirl'],
};
export const fmt = n => {
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString('en-GB');
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, '') + 'k';
  return (n / 1e6).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + 'M';
};
