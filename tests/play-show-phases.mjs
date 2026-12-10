// Just for Show, phase by phase: loads a save at each stage, steers and builds for real, and screenshots it; then
// loads a save one vote short of a majority and watches the storm play itself out to the real ending.
//   node tests/play-show-phases.mjs <mid.json> <late.json> [out-prefix]
import { chromium } from 'playwright';
import { serve } from '../tools/serve.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [midF, lateF, out = path.join(ROOT, 'tests', 'screenshots', 'show-phase')] = process.argv.slice(2);
const clean = f => { const s = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k of ['_t', '_f', '_p']) delete s[k]; s.last = 0; return s; };
const server = await serve(path.join(ROOT, 'public'));
const browser = await chromium.launch();
const errors = [];
async function open(save, ctxOpts = { viewport: { width: 1280, height: 900 } }) {
  const ctx = await browser.newContext(ctxOpts);
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.setItem('di:49:save', s); } }, JSON.stringify(save));
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/just-for-show/?debug`);
  await page.waitForTimeout(1000);
  const box = await page.locator('canvas#stage').boundingBox(), k = box.width / 760;
  return { page, ctx, at: (c, r) => [box.x + (22 + c * 66 + 33) * k, box.y + (118 + r * 66 + 33) * k] };
}
const st = page => page.evaluate(() => { const s = window.__game.S, E = window.__game.E; return { pk: Math.floor(s.pk), fans: Math.floor(s.fans), votes: +s.votes.toFixed(1), delivered: s.delivered, washed: s.washed, flair: +E.rates(s).flair.toFixed(1), lines: E.rates(s).lines, storm: s.storm, ended: s.ended, g: s.g, ev: s.wx.ev && s.wx.ev.k }; });

// mid-game (plot B): pick up a station and put it back, steer onto a station, sit through a shower
{
  const mid = clean(midF); mid.wx = { t: 3, ev: null, n: 9 };
  const { page, ctx, at } = await open(mid);
  console.log('mid start', await st(page));
  const stn = Object.entries(mid.grid).find(([, v]) => v.t === 'eyes')[0].split(',').map(Number);
  await page.locator('#tray .tool[data-t="pick"]').click(); await page.mouse.click(...at(...stn));
  console.log('eyes picked up', await st(page));
  await page.locator('#tray .tool[data-t="eyes"]').click(); await page.mouse.click(...at(...stn));
  console.log('eyes back', await st(page));
  await page.locator('#tray .tool[data-t="steer"]').click(); await page.mouse.click(...at(...stn)); await page.waitForTimeout(12000);
  await page.screenshot({ path: out + '-mid.png' });
  console.log('mid after 12s (weather due)', await st(page));
  // save and reload: resumes with the same layout
  await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.reload(); await page.waitForTimeout(1200);
  console.log('mid after reload', await st(page));
  await ctx.close();
}
// phone: the late save at 390px, touch-steer
{
  const { page, ctx } = await open(clean(lateF), { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const b = await page.locator('canvas#stage').boundingBox();
  await page.touchscreen.tap(b.x + b.width * .3, b.y + b.height * .5); await page.waitForTimeout(1200);
  console.log('phone after a tap-steer', await st(page), 'sideways', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await page.screenshot({ path: out + '-phone.png', fullPage: true });
  await page.locator('#shop button').first().tap(); await page.waitForTimeout(300);
  await page.screenshot({ path: out + '-phone-tip.png', fullPage: true });
  await ctx.close();
}
// the ending, live: one vote short, plenty of fans
{
  const late = clean(lateF); late.votes = 300.2; late.fans = 900; late.lv.sparehat = 1;
  const { page, ctx } = await open(late);
  await page.mouse.click(400, 500);
  await page.waitForFunction(() => window.__game.S.storm != null, null, { timeout: 60000 });
  console.log('storm started', await st(page));
  await page.waitForTimeout(9000); await page.screenshot({ path: out + '-storm-1.png' });
  await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.reload(); await page.waitForTimeout(1500);
  console.log('storm after reload', await st(page));
  await page.waitForTimeout(24000); await page.screenshot({ path: out + '-storm-2.png' });
  await page.waitForFunction(() => window.__game.S.ended, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  console.log('ended', await st(page), 'ending visible', await page.locator('#ending').isVisible(), 'done', await page.evaluate(() => localStorage.getItem('di:done')));
  await page.screenshot({ path: out + '-ending.png', fullPage: true });
  await page.reload(); await page.waitForTimeout(1500);
  console.log('after reload: ending visible', await page.locator('#ending').isVisible(), 'runs', await page.evaluate(() => (JSON.parse(localStorage.getItem('di:done'))[49].runs || []).length));
  await ctx.close();
}
console.log('errors', errors);
await browser.close(); server.close();
