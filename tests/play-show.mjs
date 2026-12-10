// Plays Just for Show's opening for real: steer to the barrel and plate, buy and place a Mayo Piper, lay belts.
//   node tests/play-show.mjs [out-prefix]
import { chromium } from 'playwright';
import { serve } from '../tools/serve.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(ROOT, 'tests', 'screenshots', 'show');
const server = await serve(path.join(ROOT, 'public'));
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/just-for-show/?debug`);
await page.waitForTimeout(800);
const box = await page.locator('canvas').boundingBox();
const k = box.width / 760;
const at = (c, r) => [box.x + (22 + c * 66 + 33) * k, box.y + (118 + r * 66 + 33) * k];
const S = () => page.evaluate(() => { const s = window.__game.S; return { pk: s.pk, fans: s.fans, votes: s.votes, delivered: s.delivered, grid: s.grid, lv: s.lv, carry: !!s.carry }; });
const go = async (c, r, ms = 900) => { await page.mouse.click(...at(c, r)); await page.waitForTimeout(ms); };
// carry by hand
await page.mouse.click(...at(2, 1));
for (let i = 0; i < 4; i++) { await go(0, 1, 3100); await go(4, 1, 1200); }
console.log('after hand carrying', await S());
await page.screenshot({ path: out + '-1-hand.png' });
// buy the piper, place it under the middle of the row
await page.locator('#shop button[data-id="mayo"]').click();
await page.locator('#tray .tool[data-t="mayo"]').click();
await page.mouse.click(...at(2, 2));
for (let i = 0; i < 4; i++) { await go(0, 1, 3100); await go(2, 1, 500); await go(4, 1, 1000); }
console.log('with a piper', await S());
// belts: buy three, drag from the barrel to the plate
for (let i = 0; i < 3; i++) { for (let n = 0; n < 6; n++) { await go(0, 1, 3100); await go(2, 1, 400); await go(4, 1, 900); if (await page.locator('#shop button[data-id="belt"].can').count()) break; } await page.locator('#shop button[data-id="belt"]').click(); }
await page.locator('#tray .tool[data-t="belt"]').click();
await page.mouse.move(...at(1, 1)); await page.mouse.down(); await page.mouse.move(...at(2, 1), { steps: 5 }); await page.mouse.move(...at(3, 1), { steps: 5 }); await page.mouse.up();
await page.screenshot({ path: out + '-2-build.png' });
await page.locator('#tray .tool[data-t="steer"]').click();
await go(2, 2, 12000);
console.log('with a belt, possessing the piper', await S());
await page.screenshot({ path: out + '-3-belt.png' });
console.log('errors', errors);
await browser.close(); server.close();
