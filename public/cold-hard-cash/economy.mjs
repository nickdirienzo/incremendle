// Cold Hard Cash: the rules, shared by the game and the pacing sim (sim.mjs).
// Kedge scratches (later drags through) frost to free snowflakes. Each find is a clump of flakes; they fill orders
// first, the rest go in bulk. One penny in ten goes in the POSTAGE jar. Lease clauses are challenges.

export const PLACES = [
  { id: 'window', name: 'The Attic Window', short: 'Window', verb: 'scratch', clump: 1, cost: 0, n: 9 },
  { id: 'yard', name: 'The Back Yard', short: 'Yard', verb: 'drag', clump: 20, cost: 5, n: 12 },
  { id: 'common', name: 'Nettleby Common', short: 'Common', verb: 'drag', clump: 250, cost: 1000, n: 13 },
  { id: 'fell', name: 'Hob Fell', short: 'Fell', verb: 'drag', clump: 4000, cost: 5e4, n: 14 },
  { id: 'summit', name: 'The Summit Snowfield', short: 'Summit', verb: 'drag', clump: 60000, cost: 2.5e6, n: 15 },
];
export const PBYID = Object.fromEntries(PLACES.map(p => [p.id, p]));
export const placeIx = id => PLACES.findIndex(p => p.id === id);

// Real snowflake types (after Libbrecht / Magono-Lee). w: how common. ch: only found in that challenge.
export const TYPES = [
  { id: 'prism', name: 'Simple Prism', place: 'window', w: 5, d: 'A tiny hexagonal column, the plainest flake there is. Customers love it anyway.' },
  { id: 'plate', name: 'Hexagonal Plate', place: 'window', w: 4, d: 'A flat six-sided plate, like a very small window.' },
  { id: 'stellarplate', name: 'Stellar Plate', place: 'window', w: 3, d: 'Six broad arms, each a little paddle.' },
  { id: 'sectored', name: 'Sectored Plate', place: 'window', w: 2, d: 'A plate with ridges down each arm, like a folded fan.' },
  { id: 'simplestar', name: 'Simple Star', place: 'window', w: 2, d: 'Six thin arms and nothing else. Elegant, says Kedge.' },
  { id: 'dendrite', name: 'Stellar Dendrite', place: 'window', w: 0.5, d: 'The famous one: six arms, every arm a little tree. Rare on an attic window.' },
  { id: 'needle', name: 'Needle', place: 'yard', w: 5, d: 'A long thin column. Falls when it is just below freezing, which in Nettleby is always.' },
  { id: 'column', name: 'Column', place: 'yard', w: 4, d: 'A six-sided pencil of ice, sharpened at neither end.' },
  { id: 'capped', name: 'Capped Column', place: 'yard', w: 2.5, d: 'A column with a plate on each end, like a cotton reel.' },
  { id: 'rosette', name: 'Bullet Rosette', place: 'yard', w: 2, d: 'Columns stuck together at one point, like a bouquet.' },
  { id: 'hollow', name: 'Hollow Column', place: 'yard', w: 0.5, d: 'A column with a hole down the middle. You can look through it. You see Nettleby.' },
  { id: 'fern', name: 'Fernlike Dendrite', place: 'common', w: 4, d: 'Branches on its branches. The showiest flake in the catalogue.' },
  { id: 'split', name: 'Split Plate', place: 'common', w: 3, d: 'A plate that grew in two halves and met in the middle, nearly.' },
  { id: 'double', name: 'Double Plate', place: 'common', w: 2.5, d: 'Two plates joined by a tiny axle. Twice the flake for the same postage.' },
  { id: 'radiating', name: 'Radiating Plates', place: 'common', w: 2, d: 'Plates sticking out every which way, like a dropped deck of cards.' },
  { id: 'spatial', name: 'Spatial Dendrite', place: 'common', w: 0.5, d: 'A dendrite in three dimensions. It does not lie flat in the envelope.' },
  { id: 'rimed', name: 'Rimed Star', place: 'fell', w: 4, d: 'A star frosted with droplets of cloud, like sugar on a biscuit.' },
  { id: 'graupel', name: 'Graupel', place: 'fell', w: 4, d: 'A soft little pellet of rime. Hard to sell as a snowflake; it sells as a treat.' },
  { id: 'splitstar', name: 'Split Star', place: 'fell', w: 2, d: 'A star whose arms forked in a gust and never agreed again.' },
  { id: 'arrowhead', name: 'Arrowhead Twin', place: 'fell', w: 0.5, d: 'Two crystals grown back to back into an arrowhead. Points the way, says Kedge. Which way?' },
  { id: 'diamond', name: 'Diamond Dust', place: 'summit', w: 4, d: 'Glittering specks that fall from a clear sky on the coldest days.' },
  { id: 'crossed', name: 'Crossed Plates', place: 'summit', w: 3, d: 'Plates grown through each other at right angles.' },
  { id: 'skeletal', name: 'Skeletal Plate', place: 'summit', w: 2, d: 'A plate grown so fast it is mostly outline.' },
  { id: 'triangular', name: 'Triangular Crystal', place: 'summit', w: 0.5, d: 'Three sides, not six. Nobody is quite sure how. Kedge has a theory.' },
  { id: 'twelve', name: 'Twelve-Branched Star', place: 'window', w: 0, ch: 'lights', d: 'Two stars stuck together at an angle. Only turns up in the dark.' },
  { id: 'sheath', name: 'Sheath', place: 'window', w: 0, ch: 'heating', d: 'A hollow needle that forms on the edge of melting. Thanks, Mrs. Bellows.' },
  { id: 'scroll', name: 'Scroll Plate', place: 'yard', w: 0, ch: 'quiet', d: 'A plate with its edges curled like a rolled-up letter.' },
  { id: 'cups', name: 'Cups', place: 'fell', w: 0, ch: 'short', d: 'Tiny hollow cones nested inside each other, like a stack of egg cups.' },
  { id: 'irregular', name: 'Irregular Crystal', place: 'summit', w: 0, ch: 'stayput', d: 'Lumpy, lopsided and unlike any other. Kedge keeps this one.' },
];
export const TBYID = Object.fromEntries(TYPES.map(t => [t.id, t]));

// Mrs. Bellows' Lease. Each clause is a challenge: replay a place under her rule. Win to strike it out.
export const CLAUSES = [
  { id: 'lights', no: 3, place: 'window', name: 'Lights out at nine', rule: 'Scratch in the dark: you only see what the lamp in your hand shows.', goal: 9, secs: 60,
    reward: 'Mrs. Bellows lends you her bedside lamp: rare flakes turn up 1.6× as often.', lessee: 'A lamp in the attic, on the sill.' },
  { id: 'heating', no: 5, place: 'window', name: 'The heating stays on', rule: 'The radiator is on full: the frost melts in from the edges, and any flake it reaches is gone.', goal: 10, secs: 50,
    reward: 'She agrees to turn the attic radiator off for good: 30% more flakes in every frost and every field.', lessee: 'The attic radiator, switched off, with a tea towel on it.' },
  { id: 'quiet', no: 7, place: 'yard', name: 'Quiet after ten', rule: 'No clanking: drag fast and the chain rattles, and nothing is found until you slow down.', goal: 16, secs: 60,
    reward: 'Felt on the chain: the robins stop being startled and peck 1.6× as fast.', lessee: 'Felt wrapped round Kedge\'s chain.' },
  { id: 'short', no: 9, place: 'fell', name: 'No more than six feet of chain', rule: 'A short chain: Kedge drags a narrow furrow.', goal: 22, secs: 60,
    reward: 'She returns the confiscated chain: drags are 1.3× as wide.', lessee: 'A spare coil of chain by the door.' },
  { id: 'stayput', no: 12, place: 'summit', name: 'Anchors stay put', rule: 'The tenant shall not leave Nettleby. Kedge is chained to the gatepost and can only sweep a circle.', goal: 50, secs: 60,
    reward: 'The last clause. After this, nothing in the Lease says Kedge can\'t leave.', lessee: '' },
];
export const CBYID = Object.fromEntries(CLAUSES.map(c => [c.id, c]));

export const UPGRADES = [
  { id: 'fluke', name: 'File the Fluke', max: 10, base: 0.4, g: 5.5, does: 'A sharper fluke scratches a wider line, and drags a wider furrow.', joke: 'Fifty years of seabed left it blunt. A file and an evening put that right.' },
  { id: 'iron', name: 'Colder Iron', max: 999, base: 0.8, g: 1.75, does: 'More flakes stick in every frost and every field: Kedge leans on the cold.', joke: 'Kedge thinks cold thoughts. The North Sea, mostly. January in the North Sea.' },
  { id: 'stamps', name: 'Better Stamps', max: 999, base: 0.25, g: 1.3, does: 'Bulk post pays more per flake.', joke: '',
    levels: ['Second Class', 'First Class', 'Airmail', 'Express', 'Recorded', 'Signed For', 'Franking Machine', 'A Pillar Box', 'A Post Van', 'Two Post Vans', 'A Sorting Office', 'Air Freight', 'A Mail Train', 'A Mail Balloon', 'A Mail Zeppelin', 'Snow Mail International'] },
  { id: 'robin', name: 'Robin', max: 999, base: 1.5, g: 1.25, does: 'A robin pecks flakes free on its own, wherever Kedge is.', joke: 'Paid in crumbs. Robins are cheap but bossy.', need: S => placeIx(S.best) >= 1 },
  { id: 'letterbox', name: 'Bigger Letterbox', max: 2, base: 4, g: 30, does: 'Room for one more order at a time.', joke: 'The postman had been folding the letters into quarters.', need: S => S.ordersOn },
  { id: 'envelopes', name: 'Insulated Envelopes', max: 3, base: 15, g: 30, does: 'Flakes last longer in the post: order deadlines are 35% longer.', joke: 'Lined with wool. The wool is cold too. Kedge sat on it.', need: S => S.ordersOn },
  { id: 'lens', name: 'Hand Lens', max: 5, base: 25, g: 12, does: 'Kedge spots rare flakes: rare types turn up 1.6× as often.', joke: 'A magnifying glass. It makes Kedge\'s eye look enormous, which it already was.', need: S => types(S) >= 6 },
  // silly one-offs: packing, as it turns out
  { id: 'paper', name: 'Brown Paper', max: 1, base: 3, g: 1, silly: true, does: 'A whole roll. For parcels.', joke: 'A roll of brown paper, nine feet wide. For the larger parcels, says Kedge.' },
  { id: 'string', name: 'Ball of String', max: 1, base: 90, g: 1, silly: true, does: 'Quite a lot of string.', joke: 'Kedge has also bought string. Four hundred yards of it. Parcels again, apparently.', need: S => placeIx(S.best) >= 1 },
  { id: 'fragile', name: 'FRAGILE Sticker', max: 1, base: 4000, g: 1, silly: true, does: 'A red sticker that says FRAGILE.', joke: 'For the flakes, obviously. Nobody has ever called an anchor fragile.', need: S => placeIx(S.best) >= 2 },
  { id: 'arrows', name: 'THIS WAY UP', max: 1, base: 2.5e5, g: 1, silly: true, does: 'Two arrows, pointing up.', joke: 'Kedge has stuck them on itself, flukes down. For practice, it says.', need: S => placeIx(S.best) >= 3 },
  { id: 'shades', name: 'Sunglasses', max: 1, base: 6e6, g: 1, silly: true, does: 'Very dark sunglasses.', joke: 'For the glare off the snow. The snow at night. The snow on the summit, at night.', need: S => placeIx(S.best) >= 4 },
  { id: 'postcard', name: 'Postcard of Somewhere Warm', max: 1, base: 2.5e7, g: 1, silly: true, does: 'A postcard: palm trees, a deckchair, a lot of sun.', joke: 'From a customer. Kedge has pinned it up and looks at it a great deal.', need: S => placeIx(S.best) >= 4 },
];
export const UBYID = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

export const JAR = 1140 * 60000;           // postage for one anchor, in pounds (the money kind), by the pound (the weight kind)
export const WEIGHT = 1140;       // lb, as weighed by Mrs. Bellows on move-in day
export const OFFLINE_RATE = 0.05, OFFLINE_CAP = 4 * 3600;

export function fresh() {
  return { v: 1, started: false, time: 0, last: 0, ended: false, cash: 0, jar: 0, earned: 0, mailed: 0, finds: 0,
    place: 'window', best: 'window', lv: {}, seen: {}, found: {}, orders: [], orderT: 20, orderN: 0, ordersOn: false,
    clauses: {}, ch: null, done: 0, boughtOpen: false, surf: null };
}
export function load(raw) {
  const S = Object.assign(fresh(), raw || {});
  for (const k of ['lv', 'seen', 'found', 'clauses']) S[k] = Object.assign({}, S[k] || {});
  S.orders = Array.isArray(S.orders) ? S.orders : [];
  if (S.ended) { S.best = 'summit'; S.ch = null; }
  return S;
}

export const lv = (S, id) => S.lv[id] || 0;
export const won = (S, id) => !!S.clauses[id];
export const types = S => Object.keys(S.found).length;
export const has = (S, id) => placeIx(S.best) >= placeIx(id);

// ---------- numbers ----------
export const radius = S => 1.12 ** lv(S, 'fluke') * (won(S, 'short') ? 1.3 : 1);   // brush factor
export const density = S => (1 + 0.15 * lv(S, 'iron')) * (won(S, 'heating') ? 1.3 : 1); // flakes per surface factor
export const flakesPer = (S, place) => Math.max(3, Math.round(PBYID[place].n * density(S)));
export const rareMul = S => 1.6 ** lv(S, 'lens') * (won(S, 'lights') ? 1.6 : 1);
export const catalogueMul = S => 1 + 0.04 * types(S);
export const price = S => 0.01 * (1 + 0.15 * lv(S, 'stamps')) * catalogueMul(S); // £ per flake
export const robinRate = S => lv(S, 'robin') * 0.07 * (won(S, 'quiet') ? 1.6 : 1); // finds a second
export const robinEvery = S => robinRate(S) ? 1 / robinRate(S) : Infinity;
export const slots = S => 2 + lv(S, 'letterbox');
export const deadlineMul = S => 1.35 ** lv(S, 'envelopes');
export const clump = place => PBYID[place].clump;
export const findValue = (S, place) => clump(place) * price(S);

export function cost(S, id) {
  const u = UBYID[id];
  return u.base * u.g ** lv(S, id);
}
export const maxed = (S, id) => lv(S, id) >= UBYID[id].max;
export const nextPlace = S => PLACES[placeIx(S.best) + 1] || null;

// What the shop shows: once shown, it stays until bought (S.seen).
export function visible(S) {
  return UPGRADES.filter(u => {
    if (maxed(S, u.id)) return false;
    if (S.seen[u.id]) return true;
    if (u.need && !u.need(S)) return false;
    return S.cash >= cost(S, u.id) * 0.35 || S.earned >= cost(S, u.id) * 0.5;
  });
}
export function reveal(S) { const n = []; for (const u of visible(S)) if (!S.seen[u.id]) { S.seen[u.id] = 1; n.push(u.id); } return n; }
export function buy(S, id) {
  const c = cost(S, id);
  if (maxed(S, id) || S.cash < c) return false;
  S.cash -= c; S.lv[id] = lv(S, id) + 1; S.seen[id] = 1;
  return true;
}
export function boughtList(S) { return UPGRADES.filter(u => u.max === 1 && lv(S, u.id)); }
export function buyPlace(S) {
  const p = nextPlace(S);
  if (!p || S.cash < p.cost) return null;
  S.cash -= p.cost; S.best = p.id; S.place = p.id; S.surf = null;
  return p;
}

// ---------- finding flakes ----------
// Pick a type for a find at a place (rand: () => [0,1)). In a challenge, the clause's own type can turn up.
export function rollType(S, place, rand = Math.random) {
  const list = TYPES.filter(t => t.place === place && t.w > 0);
  const rm = rareMul(S), w = list.map(t => t.w < 1 ? t.w * rm : t.w);
  let r = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i].id; }
  return list[0].id;
}
export const chType = id => TYPES.find(t => t.ch === id).id;

// A flake (clump) found. Fills the oldest matching order first, the rest is bulk-posted. Returns events.
export function find(S, typeId, place, ev = []) {
  const n = clump(place);
  S.finds++; S.mailed += n;
  if (!S.found[typeId]) { S.found[typeId] = 1; ev.push({ type: 'newtype', id: typeId }); }
  else S.found[typeId]++;
  if (S.ch) S.ch.got++;
  const o = S.orders.find(o => o.type === typeId && o.got < o.need);
  if (o) {
    o.got++;
    ev.push({ type: 'fill', order: o });
    if (o.got >= o.need) { pay(S, o.pay); S.done++; ev.push({ type: 'order', order: o }); S.orders = S.orders.filter(x => x !== o); }
    return ev;
  }
  const cash = n * price(S);
  pay(S, cash);
  ev.push({ type: 'bulk', cash, n });
  return ev;
}
function pay(S, cash) { S.cash += cash * 0.9; S.jar = Math.min(JAR, S.jar + cash * 0.1); S.earned += cash; if (S.jar >= JAR && S.cash) {} }

// ---------- orders ----------
export const PLACES_ABROAD = ['Accra', 'Darwin', 'Lima', 'Lagos', 'Mombasa', 'Manila', 'Cairns', 'Recife', 'Muscat', 'Chennai', 'Panama City', 'Dakar', 'Suva', 'Belém', 'Kingston', 'Goa', 'Alice Springs', 'Marrakesh', 'Honolulu', 'Phuket'];
export const NAMES = ['Ama', 'Mrs. Okafor', 'Uncle Ray', 'Pita', 'the Santos twins', 'Grandad Vu', 'Miss Odette', 'Kofi (aged 7)', 'Dr. Mbeki', 'Nana Esi', 'the Reyes family', 'Mr. Tan', 'Lupe', 'a primary school', 'Aunt Priya', 'Captain Moana', 'the Hassans', 'Jojo', 'a care home', 'Señora Ruiz'];
export function orderPay(S, typeId, k) {
  const tp = TBYID[typeId].place;
  return k * Math.max(clump(tp), clump(S.best) / 5) * price(S) * 7;
}
export function newOrder(S, rand = Math.random) {
  const cat = Object.keys(S.found).filter(id => TBYID[id].w > 0 && has(S, TBYID[id].place));
  if (!cat.length) return null;
  const here = cat.filter(id => TBYID[id].place === S.place);
  const pool = here.length && rand() < 0.65 ? here : cat;
  const type = pool[Math.floor(rand() * pool.length)];
  const k = 3 + Math.floor(rand() * 4) + (TBYID[type].w < 1 ? -2 : 0);
  const dl = Math.round((110 + 30 * k) * deadlineMul(S));
  S.orderN++;
  const o = { id: S.orderN, type, need: k, got: 0, t: dl, dl, who: NAMES[Math.floor(rand() * NAMES.length)], where: PLACES_ABROAD[Math.floor(rand() * PLACES_ABROAD.length)], pay: orderPay(S, type, k) };
  S.orders.push(o);
  return o;
}

// Time passing: orders tick down and arrive. Robins are handled by the caller (game: animated; sim: rate).
export function tick(S, dt, rand = Math.random, ev = []) {
  if (S.ended) return ev;
  if (!S.ordersOn && types(S) >= 3) { S.ordersOn = true; S.orderT = 8; ev.push({ type: 'orderson' }); }
  if (!S.ordersOn || S.ch) return ev;
  for (const o of S.orders) { o.t -= dt; if (o.t <= 0) ev.push({ type: 'expired', order: o }); }
  S.orders = S.orders.filter(o => o.t > 0);
  if (S.orders.length < slots(S)) {
    S.orderT -= dt;
    if (S.orderT <= 0) { const o = newOrder(S, rand); S.orderT = 35 + rand() * 30; if (o) ev.push({ type: 'letter', order: o }); }
  }
  return ev;
}

// ---------- the Lease ----------
export function clauseOpen(S, id) {
  if (won(S, id)) return false;
  switch (id) {
    case 'lights': return types(S) >= 5 && S.mailed >= 60;
    case 'heating': return won(S, 'lights') && S.mailed >= 220;
    case 'quiet': return has(S, 'yard') && S.mailed >= 2e4;
    case 'short': return has(S, 'fell') && S.mailed >= 4e7;
    case 'stayput': return has(S, 'summit') && S.jar >= JAR && CLAUSES.every(c => c.id === 'stayput' || won(S, c.id));
  }
  return false;
}
export const openClause = S => CLAUSES.find(c => clauseOpen(S, c.id)) || null;
export function startClause(S, id) {
  if (!clauseOpen(S, id) || S.ch) return false;
  S.ch = { id, t: CBYID[id].secs, got: 0, from: S.place };
  S.place = CBYID[id].place; S.surf = null;
  return true;
}
// Ends a challenge; returns 'won' | 'lost'.
export function endClause(S) {
  const ch = S.ch; if (!ch) return null;
  const c = CBYID[ch.id], ok = ch.got >= c.goal;
  if (ok) { S.clauses[ch.id] = 1; const t = chType(ch.id); S.found[t] = (S.found[t] || 0) + 1; }
  S.ch = null; S.place = ch.id === 'stayput' ? S.place : ch.from; S.surf = null;
  return ok ? 'won' : 'lost';
}
export const struck = S => CLAUSES.filter(c => won(S, c.id)).length;
export const ready = S => won(S, 'stayput');

// ---------- offline ----------
export function offline(S, secs, rand = Math.random) {
  const t = Math.min(OFFLINE_CAP, secs);
  const n = Math.floor(robinRate(S) * t * OFFLINE_RATE);
  const before = S.earned, beforeM = S.mailed, ev = [];
  const place = S.place;
  for (let i = 0; i < Math.min(n, 4000); i++) find(S, rollType(S, place, rand), place, ev);
  if (n > 4000) { // the rest in bulk, without rolling every one
    const extra = n - 4000, c = extra * clump(place) * price(S);
    S.mailed += extra * clump(place); S.finds += extra; pay(S, c);
  }
  // orders that ran out while away
  for (const o of S.orders) o.t -= t;
  S.orders = S.orders.filter(o => o.t > 0);
  return { finds: n, cash: S.earned - before, mailed: S.mailed - beforeM, secs: t, newTypes: ev.filter(e => e.type === 'newtype').map(e => e.id) };
}

// ---------- music phase ----------
export function phaseOf(S) {
  if (S.ended) return 'end';
  if (S.ch) return 'challenge';
  const i = placeIx(S.place);
  return i === 0 ? 'window' : i <= 2 ? 'out' : 'high';
}

// ---------- formatting ----------
export function money(x) {
  if (x < 1) return `${Math.floor(x * 100)}p`;
  if (x < 1000) return `£${x < 10 ? x.toFixed(2) : Math.floor(x)}`;
  return '£' + big(x);
}
export function big(x) {
  x = Math.floor(x);
  if (x < 1e4) return x.toLocaleString('en-GB');
  if (x < 1e6) return `${(x / 1e3).toFixed(x < 1e5 ? 1 : 0)}k`;
  if (x < 1e9) return `${(x / 1e6).toFixed(x < 1e8 ? 2 : 1)} million`;
  if (x < 1e12) return `${(x / 1e9).toFixed(x < 1e11 ? 2 : 1)} billion`;
  return `${(x / 1e12).toFixed(2)} trillion`;
}
export const flakesStr = x => x < 1e6 ? Math.floor(x).toLocaleString('en-GB') : big(x);
