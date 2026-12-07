// Key to the City: a short real playthrough in Chromium. node tests/play-key.mjs
// Types umbrella names on the keyboard (and a fumble), buys a hook; loads a save at the start of each place
// (moat, wall, city after the shutters, a squall) and types there; loads a save one umbrella short of the door,
// types the last name and LOCK, and watches the ending; a phone-width pass that types through the input.
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const OUT = 'tests/screenshots';
const errors = [];
const browser = await chromium.launch();
const E = await import('../public/key-to-the-city/economy.mjs');
async function page(save, viewport = { width: 1280, height: 860 }, opts = {}) {
  const ctx = await browser.newContext({ viewport, ...opts });
  if (save) await ctx.addInitScript(s => { if (!sessionStorage.__set) { localStorage.setItem('di:46:save', s); sessionStorage.__set = 1; } }, JSON.stringify(save));
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(`${BASE}/key-to-the-city/?debug`);
  await p.waitForTimeout(1200);
  return p;
}
const words = p => p.evaluate(() => window.__game.words());
async function typeWords(p, n, delay = 30) {
  for (let i = 0; i < n; i++) {
    let w = (await words(p))[0];
    for (let k = 0; !w && k < 20; k++) { await p.waitForTimeout(250); w = (await words(p))[0]; }
    if (!w) break;
    await p.keyboard.type(w, { delay }); await p.waitForTimeout(120);
  }
}
const st = p => p.evaluate(() => JSON.stringify((() => { const S = window.__game.S; return { umb: S.umb, notes: S.notes, biscuits: S.biscuits, hats: S.hats, caught: S.caught, place: window.__game.E.placeOf(S).id, shut: S.shut, door: S.door, ended: S.ended, lv: S.lv }; })()));

// 1. The opening.
let p = await page(null);
await p.screenshot({ path: `${OUT}/key-start.png` });
await typeWords(p, 3);
await p.keyboard.type('qq');
await typeWords(p, 5);
console.log('opening', await st(p));
const first = p.locator('#shop .up').first();
if (await first.count()) { await first.hover(); await p.screenshot({ path: `${OUT}/key-tooltip.png` }); await first.click({ force: true }); }
await typeWords(p, 3);
await p.screenshot({ path: `${OUT}/key-opening.png` });
console.log('after buying', await st(p));

const LV1 = { hook: 25, boats: 10, glasses: 1, cosy: 1, ducks: 60, barometer: 1, banner: 1, duckhats: 1 };
const LV2 = { ...LV1, crook: 12, pigeons: 80, helmet: 1, weathercock: 1, tin: 1, demand: 1 };
const LV3 = { ...LV2, gargoyles: 70, reach: 7, crown: 1, spouts: 1, lantern: 1, terms: 1 };
const all = ids => ids;
const saves = [
  ['moat', { started: true, umb: 15000, notes: 300, earned: { notes: 15000, biscuits: 0, hats: 0 }, lv: { hook: 18, boats: 8, glasses: 1, cosy: 1, ducks: 6 }, seen: ['hook', 'boats', 'glasses', 'cosy', 'ducks', 'barometer'], time: 1500, last: Date.now() }],
  ['wall', { started: true, umb: 300000, notes: 4000, biscuits: 9000, earned: { notes: 40000, biscuits: 260000, hats: 0 }, lv: { ...LV1, crook: 6, pigeons: 30, helmet: 1 }, seen: ['hook', 'boats', 'glasses', 'cosy', 'ducks', 'barometer', 'banner', 'duckhats', 'crook', 'pigeons', 'helmet', 'weathercock', 'tin'], time: 4000, last: Date.now() }],
  ['city', { started: true, umb: 4e6, hats: 90000, shut: true, earned: { notes: 40000, biscuits: 1e6, hats: 3e6 }, lv: { ...LV2, gargoyles: 30, reach: 3, crown: 1 }, seen: [...Object.keys(LV2), 'gargoyles', 'reach', 'crown', 'spouts'], time: 8000, last: Date.now() }],
  ['squall', { started: true, umb: 600000, biscuits: 20000, earned: { notes: 40000, biscuits: 560000, hats: 0 }, lv: { ...LV1, crook: 8, pigeons: 40 }, seen: ['hook', 'crook', 'pigeons'], time: 5000, sq: { next: 0, left: 30 }, last: Date.now() }],
];
for (const [name, s] of saves) {
  p = await page(s);
  await typeWords(p, 4);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${OUT}/key-${name}.png` });
  console.log(name, await st(p));
}
// Everything bought: every purchase should be visible.
p = await page({ started: true, umb: 1.5e7, hats: 1e5, shut: true, earned: { notes: 4e4, biscuits: 1e6, hats: 1.4e7 }, lv: LV3, seen: Object.keys(LV3), time: 12000, last: Date.now() });
await p.screenshot({ path: `${OUT}/key-everything.png` });
await p.evaluate(() => { document.querySelector('#bought').open = true; });
await p.screenshot({ path: `${OUT}/key-bought.png` });
// The door, then LOCK.
p = await page({ started: true, umb: E.GOAL - 50, hats: 1e5, shut: true, earned: { notes: 4e4, biscuits: 1e6, hats: 1.8e7 }, lv: LV3, seen: Object.keys(LV3), time: 14000, last: Date.now() });
await typeWords(p, 2);
await p.waitForTimeout(1800);
await p.screenshot({ path: `${OUT}/key-door.png` });
console.log('door', await st(p));
await p.keyboard.type('lock', { delay: 80 });
await p.waitForTimeout(1500);
await p.screenshot({ path: `${OUT}/key-turn.png` });
await p.waitForTimeout(6000);
await p.screenshot({ path: `${OUT}/key-ending.png`, fullPage: true });
console.log('ending', await st(p));
// Phone: tap the canvas, type through the input.
p = await page(null, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
await p.locator('#stage').tap();
await typeWords(p, 3);
await p.screenshot({ path: `${OUT}/key-phone.png`, fullPage: true });
console.log('phone', await st(p));
console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no errors');
await browser.close();
