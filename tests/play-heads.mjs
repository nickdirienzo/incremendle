// Plays Heads Will Turn for real: taps by timing (not the debug auto-player) through the opening, then each dare
// from a save at its threshold, then the Eagle choice and both endings. Screenshots go to tests/screenshots/.
//   node tests/play-heads.mjs
import { chromium } from 'playwright';
import { serve } from '../tools/serve.mjs';
const server = await serve(new URL('../public', import.meta.url).pathname);
const base = `http://127.0.0.1:${server.address().port}/heads-will-turn/?debug`;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const ok = (name, cond, detail = '') => { if (!cond) bad++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${detail ? ` (${detail})` : ''}`); };
async function open(save, vp = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport: vp });
  if (save) await ctx.addInitScript(s => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.setItem('di:57:save', s); } }, JSON.stringify(save));
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(String(e)));
  await page.goto(base); await page.waitForTimeout(900);
  return page;
}
const st = page => page.evaluate(() => { const S = __game.S(); return { catches: S.catches, perfects: S.perfects, drops: S.drops, coin: S.coin, dare: S.dare, heads: S.heads, total: S.total, eagle: S.eagle, ended: S.ended, ending: S.ending, clips: Object.keys(S.clips).length }; });
// Tap the canvas when the coin is due, by polling the game's own beat clock.
async function playFlips(page, n, { late = 0 } = {}) {
  const box = await page.locator('#stage').boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  for (let i = 0; i < n; i++) {
    await page.waitForFunction(l => { const a = __game.air(); return !a || __game.beat() >= a.land + l; }, late, { polling: 'raf', timeout: 15000 });
    await page.mouse.click(x, y);
    await page.waitForTimeout(60);
  }
}
const shot = (page, name) => page.screenshot({ path: `tests/screenshots/heads-will-turn-play-${name}.png` });

// 1. the opening, by hand
{
  const page = await open(null);
  ok('no sound before the first gesture', await page.evaluate(() => !__game.A.unlocked && !(__game.music && __game.music.playing)));
  await playFlips(page, 14);
  const s = await st(page);
  ok('taps on the landing catch the coin', s.catches >= 11, `${s.catches} catches, ${s.perfects} perfect, ${s.drops} drops`);
  ok('audio runs after the first gesture', await page.evaluate(() => __game.A.ready));
  ok('music is playing', await page.evaluate(() => !!(__game.music && __game.music.playing)));
  ok('first clipping pinned', s.clips >= 1);
  await shot(page, 'opening');
  // let one go: nobody taps
  const d0 = s.drops; await page.waitForTimeout(3200);
  ok('an untapped coin drops', (await st(page)).drops === d0 + 1);
  // buy the first thing in the shop
  await playFlips(page, 12);
  const before = await st(page);
  const btn = page.locator('#shop button[aria-disabled="false"]').first();
  if (await btn.count()) { await btn.click(); ok('a purchase spends heads', (await st(page)).heads < before.heads); } else ok('something affordable after 25 catches', false);
  ok('no console errors (opening)', page.errors.length === 0, page.errors.join(' | '));
  await page.context().close();
}
// 2. every dare, from a save at its threshold
const DARES = [['newsie', 0, 300], ['cabbie', 1, 1600], ['girl', 2, 5000], ['bookie', 3, 11000], ['widow', 4, 20000]];
for (const [id, coin, total] of DARES) {
  const page = await open({ heads: 50, total, coin, catches: 100, perfects: 40, lv: { pigeon: 3, height: 3, spats: 2 }, one: { fedora: 1 }, clips: { first: 1 }, seen: { pigeon: 1, height: 1, spats: 1 }, told: {} });
  await page.mouse.click(5, 5);
  await page.locator('#dareBtn').click();
  let s = await st(page);
  ok(`${id}: the dare starts`, s.dare && s.dare.id === id);
  ok(`${id}: dare music`, await page.evaluate(() => new Promise(r => setTimeout(() => r(!!(__game.music && __game.music.playing)), 600))));
  await playFlips(page, 6);
  await page.waitForTimeout(250); await shot(page, 'dare-' + id);
  // the Widow only counts perfect catches; the player here is tapping within a frame or two of the landing
  for (let k = 0; k < 6 && (await st(page)).dare; k++) await playFlips(page, 6);
  s = await st(page);
  ok(`${id}: sixteen flips win the next coin`, s.coin === coin + 1 && !s.dare, `coin ${s.coin}, dare ${JSON.stringify(s.dare)}, drops ${s.drops}`);
  await page.waitForTimeout(1500);
  ok(`${id}: no console errors`, page.errors.length === 0, page.errors.join(' | '));
  await page.context().close();
}
// 3. losing a dare: three pennies, nobody tapping
{
  const page = await open({ heads: 50, total: 300, coin: 0, catches: 100, told: {} });
  await page.mouse.click(5, 5); await page.locator('#dareBtn').click();
  const box = await page.locator('#stage').boundingBox();
  for (let i = 0; i < 3; i++) { await page.waitForFunction(() => !__game.air(), null, { timeout: 8000 }); await page.waitForTimeout(1300); await page.mouse.click(box.x + 200, box.y + 200); await page.waitForTimeout(300); }
  await page.waitForFunction(() => !__game.S().dare, null, { timeout: 8000 }).catch(() => {});
  const s = await st(page);
  ok('three dropped pennies end the dare, and the coin stays a penny', !s.dare && s.coin === 0 && s.drops === 3, JSON.stringify(s));
  await page.context().close();
}
// 4. the hat goes round, and both endings
for (const which of ['eagle', 'penny']) {
  const page = await open({ heads: 900, total: 30990, coin: 5, catches: 700, perfects: 300, drops: 30, time: 1100, lv: { pigeon: 10, height: 8, spats: 4 }, one: { fedora: 1, toothpick: 1, band: 1, rain: 1, sax: 1, bulbs: 1, moon: 1, chalk: 1 }, clips: { first: 1, c50: 1, k1: 1 }, seen: {}, told: { dare_newsie: 1 } });
  await page.mouse.click(5, 5);
  await playFlips(page, 2);
  await page.waitForFunction(() => __game.S().eagle, null, { timeout: 20000 });
  await page.waitForTimeout(600); await shot(page, 'choice');
  ok(`${which}: two endings offered`, await page.locator('#eagleBtn').isVisible() && await page.locator('#pennyBtn').isVisible() && !(await page.locator('#dareBtn').isVisible()));
  await page.locator(which === 'eagle' ? '#eagleBtn' : '#pennyBtn').click();
  await page.waitForTimeout(9500); await shot(page, 'finale-' + which);
  await page.waitForSelector('#ending:not([hidden])', { timeout: 9000 });
  await page.waitForTimeout(800); await shot(page, 'ending-' + which);
  const s = await st(page);
  ok(`${which}: ending reached`, s.ended && s.ending === which);
  ok(`${which}: finish recorded once`, await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('di:done') || '{}')[57]; return JSON.stringify(c || null); }) !== 'null');
  await page.reload(); await page.waitForTimeout(900);
  ok(`${which}: a reload opens on the same ending`, await page.locator('#ending').isVisible() && (await st(page)).ending === which);
  ok(`${which}: no console errors`, page.errors.length === 0, page.errors.join(' | '));
  await page.context().close();
}
await browser.close(); server.close();
console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
