// Spill the Beans: the rules. The page and the pacing sim (sim.mjs) both import this.
export const CAP = 9999;
export const PITCH = 46;            // px of roll per printed dot
export const OFFLINE = { rate: 0.5, hours: 2, nightRate: 1, nightHours: 4 };

// Shop units of the Arcadia Mall. need: audience (listeners ever) to move in at the next sign-off.
export const VENUES = [
  { id: 'kwik', name: 'Kwik Print', need: 0, mult: 1, reach: 1, jar: 1 },
  { id: 'shades', name: 'Sunglass Shack', need: 40, mult: 1.2, reach: 2, jar: 1.3 },
  { id: 'pretzel', name: 'Twist & Shout Pretzels', need: 160, mult: 1.4, reach: 3, jar: 1.7 },
  { id: 'waterbed', name: 'Waterbed World', need: 400, mult: 1.6, reach: 4, jar: 2.2 },
  { id: 'radio', name: 'Radio Hut', need: 850, mult: 1.85, reach: 6, jar: 2.9 },
  { id: 'court', name: 'The Food Court', need: 1600, mult: 2.1, reach: 8, jar: 3.8 },
  { id: 'plaza', name: 'Fountain Plaza', need: 2700, mult: 2.4, reach: 11, jar: 5 },
  { id: 'atrium', name: 'The Atrium', need: 4200, mult: 2.8, reach: 16, jar: 6.5 },
];
export const LAST = VENUES.length - 1;

// Printer kit: bought with beans, struck at every sign-off.
export const KIT = {
  sugar: { name: 'Sugar Feed', base: 10, growth: 1.42, max: 18 },
  spines: { name: 'Sharper Spines', base: 25, growth: 1.5, max: 14, needs: 'prue' },
  lids: { name: 'Bulk Lids', base: 45, growth: 1.7, max: 8 },
};
// The rig: bought with listeners, kept for good. Pairs are either/or; `prue` is the side she wants.
export const PAIRS = {
  A: { cost: 18, need: 0, prue: 'drip', opts: { drip: 'Drip Tray', gloss: 'Gloss Stock' } },
  B: { cost: 110, need: 40, prue: 'head', opts: { rerun: 'Rerun', head: 'Head Start' } },
  C: { cost: 400, need: 400, prue: 'aerial', opts: { aerial: 'Tall Aerial', thin: 'Thin Jars' } },
  D: { cost: 1100, need: 1600, prue: 'night', opts: { night: 'Night Show', double: 'Double Needle' } },
};
export const RIG = {
  prue: { name: 'Hire Prue', cost: () => 3, max: 1, need: 0 },
  boost: { name: 'Signal Boost', cost: l => Math.round(12 * Math.pow(2.5, l)), max: 6, need: 0 },
  accident: { name: 'Happy Accident', cost: () => 1000, max: 1, need: 4200 },
  onair: { name: 'ON AIR Sign', cost: () => 2, max: 1, need: 0, silly: true },
  bust: { name: 'Station Manager', cost: () => 50, max: 1, need: 40, silly: true },
  palm: { name: 'Plastic Palm', cost: () => 160, max: 1, need: 160, silly: true },
  misprint: { name: 'Misprint of the Month', cost: () => 600, max: 1, need: 850, silly: true },
  dent: { name: 'Framed Dent', cost: () => 1400, max: 1, need: 2700, silly: true },
};

export const fresh = () => ({
  beans: 0, runBeans: 0, jars: 0, listeners: 0, audience: 0, venue: 0, runs: 0,
  lv: { sugar: 0, spines: 0, lids: 0 }, rig: {}, pick: {},
  time: 0, rolls: 0, bumps: 0, total: 0, ended: false,
});

const rig = (S, id) => (S.rig && S.rig[id]) || 0;
export const picked = (S, k) => (S.pick && S.pick[k]) || null;
export const has = (S, opt) => Object.values(S.pick || {}).includes(opt);
export const agree = S => Object.keys(PAIRS).filter(k => picked(S, k) === PAIRS[k].prue).length;

export const dotValue = S => (1 + 0.2 * S.lv.sugar) * VENUES[S.venue].mult * (1 + 0.15 * rig(S, 'boost'));
export const manualMult = S => (has(S, 'gloss') ? 1.5 : 1);
export const smudgeLoss = S => (has(S, 'drip') ? 0.2 : 0.5);
// What a roll pays: dots printed, rail bumps on the way.
export function rollYield(S, dots, bumps) {
  const base = dots * dotValue(S) * manualMult(S);
  if (rig(S, 'accident')) return base * (1 + 0.5 * Math.min(bumps, 3));
  return bumps ? base * (1 - smudgeLoss(S)) : base;
}
export const prueHired = S => !!rig(S, 'prue');
export const prueInterval = S => 6 * Math.pow(0.87, S.lv.spines) / (1 + 0.15 * agree(S));
export const prueDots = S => (has(S, 'double') ? 8 : 4);
export const prueYield = S => prueDots(S) * dotValue(S);
export const prueRate = S => (prueHired(S) ? prueYield(S) / prueInterval(S) : 0);   // beans a second

export const TUNE = { jar0: 200, g: 1.03, gThin: 1.02 };
export const jarGrowth = S => (has(S, 'thin') ? TUNE.gThin : TUNE.g);
export const jarPrice = S => Math.ceil(TUNE.jar0 * VENUES[S.venue].jar * Math.pow(jarGrowth(S), S.jars) * Math.pow(0.93, S.lv.lids));
export const reach = S => VENUES[S.venue].reach * (has(S, 'aerial') ? 1.25 : 1);
export const signOffGain = S => Math.floor(S.jars * reach(S));
export const nextVenue = S => { let v = S.venue; while (v < LAST && S.audience >= VENUES[v + 1].need) v++; return v; };

export const kitCost = (S, id) => Math.ceil(KIT[id].base * Math.pow(KIT[id].growth, S.lv[id]) * VENUES[S.venue].jar);
export const rigCost = (S, id) => RIG[id].cost(rig(S, id));
export const startLevels = S => ({ sugar: has(S, 'rerun') ? 4 : 0, spines: has(S, 'head') && prueHired(S) ? 4 : 0, lids: 0 });

export function addBeans(S, n) {
  const before = S.beans;
  S.beans = Math.min(CAP, S.beans + n);
  const got = S.beans - before;
  S.runBeans += got; S.total += got;
  return got;
}
export function buyKit(S, id) {
  const c = kitCost(S, id);
  if (S.lv[id] >= KIT[id].max || S.beans < c || (KIT[id].needs && !rig(S, KIT[id].needs))) return false;
  S.beans -= c; S.lv[id]++; return true;
}
export function packJar(S) {
  const c = jarPrice(S);
  if (S.beans < c) return false;
  S.beans -= c; S.jars++; return true;
}
export function buyRig(S, id) {
  const c = rigCost(S, id);
  if (rig(S, id) >= RIG[id].max || S.listeners < c || S.audience < RIG[id].need) return false;
  S.listeners -= c; S.rig[id] = rig(S, id) + 1; return true;
}
// Pick a side of a pair. Either/or: the other side closes for good.
export function pickSide(S, k, opt) {
  const p = PAIRS[k];
  if (picked(S, k) || S.listeners < p.cost || S.audience < p.need) return false;
  S.listeners -= p.cost; S.pick[k] = opt; return true;
}
// Sign off: jars go to callers, the rig is struck, kit and beans are gone, listeners stay.
export function signOff(S) {
  const gain = signOffGain(S);
  if (gain <= 0) return 0;
  S.listeners += gain; S.audience = Math.min(CAP, S.audience + gain); S.runs++;
  S.venue = nextVenue(S);
  S.beans = 0; S.runBeans = 0; S.jars = 0; S.lv = startLevels(S);
  return gain;
}
export function offlineGain(S, seconds) {
  const night = has(S, 'night');
  const t = Math.min(seconds, (night ? OFFLINE.nightHours : OFFLINE.hours) * 3600);
  return prueRate(S) * t * (night ? OFFLINE.nightRate : OFFLINE.rate);
}
export const musicKey = S => (S.ended ? 'end' : S.venue >= LAST ? 'atrium' : S.venue >= 5 ? 'court' : S.venue >= 2 ? 'mall' : 'shop');
// The bet: ten thousand listeners. The tally board has four digits, and Pips has to have learned to bump.
export const canEnd = S => S.audience >= CAP && !!rig(S, 'accident');
