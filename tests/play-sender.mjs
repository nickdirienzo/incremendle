// Plays Return to Sender for real: node tests/play-sender.mjs
// Cranks by dragging circles, discovers recipes through the crucible, recasts from the shop, checks the twist's
// readouts move, then (with light topped up through ?debug) pours everything, hands over and watches the ending.
import { chromium } from 'playwright';
import { serve } from '../tools/serve.mjs';
import path from 'node:path';
import fs from 'node:fs';
const server = await serve(path.resolve('public'));
const url = `http://127.0.0.1:${server.address().port}/return-to-sender/?debug`;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const ok = (name, v, d = '') => console.log(`${v ? '  ok  ' : '  FAIL'} ${name}${d ? ` (${d})` : ''}`);
fs.mkdirSync('tests/screenshots', { recursive: true });
await page.goto(url); await page.waitForTimeout(1000);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__game.S)));
const box = await page.locator('#stage').boundingBox();
const crank = [box.x + box.width * 104 / 320, box.y + box.height * 170 / 224];
async function circles(n, r = 60) {
  await page.mouse.move(crank[0] + r, crank[1]); await page.mouse.down();
  for (let i = 0; i <= n * 24; i++) { const a = i / 24 * Math.PI * 2; await page.mouse.move(crank[0] + Math.cos(a) * r, crank[1] + Math.sin(a) * r); await page.waitForTimeout(26); }
  await page.mouse.up();
}
ok('book hidden at start', !(await page.locator('#book').isVisible()));
await circles(8);
let s = await S();
ok('dragging circles turns the crank and smelts light', s.turns > 4 && s.total > 4, `${s.turns.toFixed(1)} turns, ${s.total.toFixed(1)} light`);
ok('the Recipe Book opens', await page.locator('#book').isVisible());
ok('opening line replaced after the first turn', !(await page.locator('#log').innerText()).includes('you’re Rattles'));
// a tap flicks it
const before = (await S()).turns; await page.waitForTimeout(2500); await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.7); await page.waitForTimeout(1500);
ok('a tap flicks the flywheel', (await S()).turns > before + 0.3);
await page.locator('#stage').focus(); const b2 = (await S()).turns; await page.keyboard.press('Space'); await page.waitForTimeout(1200);
ok('Space flicks it too', (await S()).turns > b2 + 0.3);
await circles(6);
// glow + glow = ingot
const thing = id => page.locator(`#things [data-key="thing:${id}"]`);
await thing('glow').click(); await page.waitForTimeout(100);
ok('a pink corner marks partners', await page.locator('#things .spark').count() >= 2);
await thing('glow').click(); await page.waitForTimeout(100);
ok('pour button prices the unknown recipe', /Pour · 8/.test(await page.locator('#pourBtn').innerText()), await page.locator('#pourBtn').innerText());
await page.locator('#pourBtn').hover(); await page.waitForTimeout(150);
ok('pour tooltip shows the lure dropping', /lure ×[\d.]+ → ×[\d.]+/.test(await page.locator('#tip').innerText()), (await page.locator('#tip').innerText()).replace(/\n/g, ' | '));
await page.screenshot({ path: 'tests/screenshots/return-to-sender-play-pour.png' });
const l0 = (await S()).light; await page.locator('#pourBtn').click(); await page.waitForTimeout(300);
s = await S();
ok('pouring discovers the Ingot and spends light', s.lv.ingot === 1 && s.light < l0);
ok('the new thing is on the shelf with a new tag', await page.locator('#things .thing.new').count() === 1);
ok('a Cast another cell appears', await page.locator('#shop .up').count() === 1);
await thing('iron').click(); await thing('glow').click(); await page.waitForTimeout(100);
await thing('letter').hover();
// an invalid pair
await page.locator('#slotA').click(); await page.locator('#slotA').click(); await thing('ingot').click(); await thing('glow').click(); await page.waitForTimeout(100);
ok('a pair that makes nothing says so', /Nothing/.test(await page.locator('#pourBtn').innerText()));
// top up and pour the lot in price order through the crucible
await page.evaluate(() => { window.__game.S.light = 60; });
await page.locator('#shop .up').first().hover(); await page.waitForTimeout(200);
ok('recast tooltip shows now → after', /→/.test(await page.locator('#tip').innerText()), (await page.locator('#tip').innerText()).replace(/\n/g, ' | '));
await page.locator('#shop .up').first().click(); await page.waitForTimeout(200);
ok('recasting from the shop works', (await S()).lv.ingot === 2);
const order = [['letter', 'letter'], ['glow', 'letter'], ['glow', 'iron'], ['iron', 'letter'], ['ingot', 'iron'], ['ingot', 'ingot'], ['iron', 'iron'], ['gear', 'letter'], ['glowletter', 'chain'], ['ingot', 'letter'], ['notice', 'glow'], ['gnome', 'gear'], ['knocker', 'gear'], ['lantern', 'iron'], ['moth', 'glowletter']];
for (const [a, b] of order) {
  await page.evaluate(() => { window.__game.S.light = 4000; });
  for (const s of ['#slotB', '#slotA']) if (await page.locator(s + '.full').count()) await page.locator(s).click();
  await thing(a).click(); await thing(b).click(); await page.waitForTimeout(60);
  await page.locator('#pourBtn').click(); await page.waitForTimeout(150);
}
s = await S();
ok('fifteen more recipes poured through the crucible', Object.keys(s.lv).length === 16, Object.keys(s.lv).join(' '));
ok('six lamps out', await page.locator('#chips').innerText().then(t => t.includes('6/6')));
await page.waitForTimeout(900);
await page.screenshot({ path: 'tests/screenshots/return-to-sender-play-all.png' });
// mid-game reload resumes
await page.reload(); await page.waitForTimeout(1200);
s = await S(); ok('a reload resumes mid-game', Object.keys(s.lv).length === 16 && s.book);
// the moon
await page.evaluate(() => { window.__game.S.light = 9100; }); await page.waitForTimeout(300);
await thing('skylantern').click(); await thing('lantern').click(); await page.waitForTimeout(100);
ok('the last recipe is priced', /9,000/.test(await page.locator('#pourBtn').innerText()));
await page.locator('#pourBtn').click(); await page.waitForTimeout(6500);
ok('Odile arrives and the handover button shows', await page.locator('#handBtn').isVisible());
await page.screenshot({ path: 'tests/screenshots/return-to-sender-play-moon.png' });
ok('ending still hidden', !(await page.locator('#ending').isVisible()));
await page.locator('#handBtn').click(); await page.waitForTimeout(2500);
await page.screenshot({ path: 'tests/screenshots/return-to-sender-play-handing.png' });
await page.waitForTimeout(7000);
ok('the ending shows after the handover', await page.locator('#ending').isVisible());
const done = await page.evaluate(() => JSON.parse(localStorage.getItem('di:done') || '{}')[58]);
ok('finish recorded once with share lines', !!done && done.lines.length === 3, done && done.lines.join(' · '));
await page.screenshot({ path: 'tests/screenshots/return-to-sender-play-ending.png', fullPage: true });
await page.reload(); await page.waitForTimeout(1500);
const done2 = await page.evaluate(() => JSON.parse(localStorage.getItem('di:done') || '{}')[58]);
ok('reloading a finished save does not finish again', (done2.runs || []).length <= 1 && await page.locator('#ending').isVisible());
ok('no console errors', errors.length === 0, errors.join(' | '));
await browser.close(); server.close();
