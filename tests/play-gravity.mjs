// The Gravity of the Situation: a short real playthrough in Chromium. node tests/play-gravity.mjs
// Holds the mouse on cells to pour (fresh start), buys a memo; loads a save at the start of each phase (the hive,
// bolted, swinging and leaning) and pours there; drags a worker; loads a save at the Last Fold and pours it on a
// pearl (the fall) and, with the hinge, on the H cell (the fold); a phone-width pass that pours by touch.
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const OUT = 'tests/screenshots';
const errors = [];
const browser = await chromium.launch();
const E = await import('../public/the-gravity-of-the-situation/economy.mjs');
async function page(save, viewport = { width: 1280, height: 860 }, opts = {}) {
  const ctx = await browser.newContext({ viewport, ...opts });
  if (save) await ctx.addInitScript(s => { if (!sessionStorage.__set) { localStorage.setItem('di:47:save', s); sessionStorage.__set = 1; } }, JSON.stringify(save));
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(`${BASE}/the-gravity-of-the-situation/?debug`);
  await p.waitForTimeout(1500);
  return p;
}
const st = p => p.evaluate(() => { const S = window.__game.S, E = window.__game.E; return JSON.stringify({ layers: E.fmt(S.layers), record: E.fmt(S.record), pearls: S.pearls, route: S.route, final: S.final, ended: S.ended, endKind: S.endKind, tilt: E.tilt(S).toFixed(1), bees: E.bees(S), lv: S.lv }); });
async function pourOn(p, k, ms) { const [x, y] = await p.evaluate(k => window.__game.cellPos(k), k); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); }
function mk(lv, extra = {}) {
  const S = E.fresh(); S.started = true; S.time = 1800; S.lv = { ...lv };
  for (const u of E.UPS) if (!u.lvl && lv[u.id]) S.seen.push(u.id);
  for (const id of ['wax', 'spout', 'bees', 'dance']) if (lv[id] != null) S.seen.push(id);
  Object.assign(S, extra);
  let n = lv.bees || 0; const R = E.rating(S);
  for (const k of E.cellKeys(S)) { const c = E.cell(S, k); c.f = Math.floor(Math.random() * R); if (n > 0) { const b = E.bestFree(S); E.cell(S, b).bee = 1; n--; } }
  E.reveal(S); S.last = Date.now();
  return S;
}

// 1. The opening: pour by holding the mouse on a cell.
let p = await page(null);
await p.screenshot({ path: `${OUT}/gravity-start.png` });
for (const k of ['1,0', '-1,0', '0,1', '1,0', '-1,0']) await pourOn(p, k, 3200);
console.log('opening', await st(p));
const first = p.locator('#shop .up').first();
if (await first.count()) { await first.hover(); await p.screenshot({ path: `${OUT}/gravity-tooltip.png` }); await first.click({ force: true }); }
console.log('after buy', await st(p));
await p.screenshot({ path: `${OUT}/gravity-opening.png` });

// 2. The hive (annexes and workers): pour, drag a worker.
const hive = mk({ storey1: 1, annex1: 1, poster: 1, crane: 1, letter: 1, wax: 6, spout: 3, bees: 6, dance: 1, storey2: 1 }, { layers: 2e5, earned: 1e6, record: 3 ** 9, pearls: 300 });
p = await page(hive);
await pourOn(p, '-2,1', 3000);
const from = Object.entries(hive.cells).find(([, c]) => c.bee)[0];
const [fx, fy] = await p.evaluate(k => window.__game.cellPos(k), from);
const sz = await p.evaluate(() => 0);
await p.mouse.move(fx + 12, fy - 18); await p.mouse.down();
const free = E.cellKeys(hive).find(k => !hive.cells[k].bee && k !== from);
const [tx, ty] = await p.evaluate(k => window.__game.cellPos(k), free);
await p.mouse.move(tx, ty, { steps: 8 }); await p.mouse.up();
console.log('hive', await st(p));
await p.screenshot({ path: `${OUT}/gravity-hive.png` });

// 3. Before the choice, with the choice memo up: buy Let It Swing, then lean it and see it spill.
const pre = mk({ storey1: 1, annex1: 1, poster: 1, crane: 1, letter: 1, wax: 14, spout: 7, bees: 20, dance: 3, storey2: 1, stamp: 1, annex2: 1, kalimba: 1, propolis: 1 }, { layers: 1.2e12, earned: 4e12, record: 3 ** 20, pearls: 1500 });
p = await page(pre);
await p.screenshot({ path: `${OUT}/gravity-choice.png` });
const sw = p.locator('#shop .up[data-id="choice:swing"]');
if (await sw.count()) { await sw.hover(); await p.screenshot({ path: `${OUT}/gravity-choice-tip.png` }); await sw.click({ force: true }); }
await p.waitForTimeout(500);
for (let i = 0; i < 3; i++) await pourOn(p, '3,2', 1500);
console.log('swing', await st(p));
await p.screenshot({ path: `${OUT}/gravity-swing.png` });

// 4. Bolted, late.
const bolt = mk({ storey1: 1, annex1: 1, poster: 1, crane: 1, letter: 1, wax: 25, spout: 12, bees: 34, dance: 7, storey2: 1, stamp: 1, annex2: 1, kalimba: 1, propolis: 1, choice: 1, book: 1, sign: 1, grow1: 1, hinge: 1 }, { route: 'bolt', layers: 1e19, earned: 1e20, record: 4 ** 31, pearls: 4000 });
p = await page(bolt);
await pourOn(p, '1,3', 3000);
console.log('bolt', await st(p));
await p.screenshot({ path: `${OUT}/gravity-bolt.png` });

// 5. The Last Fold: the fall.
const fin = mk({ storey1: 1, annex1: 1, poster: 1, crane: 1, letter: 1, wax: 40, spout: 14, bees: 41, dance: 9, storey2: 1, stamp: 1, annex2: 1, kalimba: 1, propolis: 1, choice: 1, book: 1, sign: 1, grow1: 1, hinge: 1, grow2: 1, waggle: 1 }, { route: 'bolt', layers: 1e30, earned: 1e31, record: 1.1e30, pearls: 7000, final: true });
p = await page(fin);
await p.screenshot({ path: `${OUT}/gravity-final.png` });
await pourOn(p, '1,0', 2500);
await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/gravity-falling.png` });
await p.waitForTimeout(6000);
console.log('fall', await st(p));
await p.screenshot({ path: `${OUT}/gravity-end-fall.png`, fullPage: true });

// 6. The secret: the hinge and the H cell.
p = await page({ ...fin });
await pourOn(p, '0,0', 600);
await p.waitForTimeout(2000); await p.screenshot({ path: `${OUT}/gravity-folding.png` });
await p.waitForTimeout(11000);
console.log('fold', await st(p));
await p.screenshot({ path: `${OUT}/gravity-end-fold.png`, fullPage: true });

// 7. A phone: pour by touch.
p = await page(hive, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
const [px, py] = await p.evaluate(k => window.__game.cellPos(k), '1,0');
for (let i = 0; i < 4; i++) await p.touchscreen.tap(px, py);
await p.screenshot({ path: `${OUT}/gravity-phone.png`, fullPage: true });
console.log('phone', await st(p));

console.log(errors.length ? 'ERRORS:\n' + [...new Set(errors)].join('\n') : 'no console errors');
await browser.close();
