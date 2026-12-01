// Plays No Stone Unturned for real: traces the rune by dragging through its dots, parts the fret, hires a
// turnstone, writes the Rota, then loads a full window and hands it all over to watch the real ending.
import { chromium } from 'playwright';
import path from 'node:path';
import { serve } from '../tools/serve.mjs';
const E = await import('../public/no-stone-unturned/economy.mjs');
const server = await serve(path.resolve('public'));
const url = `http://127.0.0.1:${server.address().port}/no-stone-unturned/?debug`;
const b = await chromium.launch();
const errs = [];
async function open(save, phone) {
  const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 900 } });
  if (save) await ctx.addInitScript(s => { if (!sessionStorage.__set) { localStorage.setItem('di:40:save', s); sessionStorage.__set = 1; } }, JSON.stringify(save));
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e.stack).slice(0, 400))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForTimeout(1500);
  return p;
}
const G = p => p.evaluate(() => { const S = window.__game.S(); return { peb: S.peb, casts: S.casts, rev: S.rev.reduce((a, b) => a + b, 0), sel: S.sel, birds: S.birds.length, rota: S.rota, handing: S.handing, ended: S.ended, tides: S.tides, portia: S.portia }; });
// canvas-space → page-space
async function pt(p, x, y, W = 1000, H = 650) { const r = await p.locator('#stage').boundingBox(); return [r.x + x / W * r.width, r.y + y / H * r.height]; }
const PAD = { cx: 396, cy: 536, d: 0.43 * 212 * 0.56 };
const node = n => [PAD.cx + ((n % 3) - 1) * PAD.d, PAD.cy + 4 + (Math.floor(n / 3) - 1) * PAD.d];
async function trace(p, nodes) {
  let first = true;
  for (const n of nodes) { const [x, y] = await pt(p, ...node(n)); if (first) { await p.mouse.move(x, y); await p.mouse.down(); first = false; } else await p.mouse.move(x, y, { steps: 6 }); }
  await p.mouse.up();
}
const VERTC = i => p => p.evaluate(i => { const S = window.__game.S(); return i; }, i);
async function tapPane(p, i) { // tap the middle of pane i (grid is jittered, the middle of the cell is always inside)
  const c = E.colOf(i), r = E.rowOf(i); const [x, y] = await pt(p, 12 + (c + 0.5) / 8 * 976, 12 + (r + 0.5) / 4 * 404); await p.mouse.click(x, y);
}
{
  const p = await open(null);
  for (let k = 0; k < 6; k++) { await trace(p, [2, 3, 8]); await p.waitForTimeout(120); }
  console.log('after 6 traces', await G(p));
  await tapPane(p, 25); await p.waitForTimeout(100);
  for (let k = 0; k < 9; k++) { await trace(p, [2, 3, 8]); await p.waitForTimeout(100); }
  console.log('after parting Mussel Steps', await G(p));
  for (let k = 0; k < 12; k++) { await trace(p, [2, 3, 8]); await p.waitForTimeout(80); }
  await p.evaluate(() => window.__game.set({ peb: 60 })); await p.waitForTimeout(400);
  await p.locator('#shop button[data-id="bird"]').click(); await p.waitForTimeout(300);
  await tapPane(p, 24); await p.locator('#rotaBtn').click(); await p.waitForTimeout(200);
  await tapPane(p, 16); await p.locator('#rotaBtn').click(); await p.waitForTimeout(200);
  await p.locator('#rota .mv').nth(1).click();
  await tapPane(p, 24); await p.locator('#cairnBtn').hover(); await p.waitForTimeout(200);
  await p.screenshot({ path: 'tests/screenshots/no-stone-unturned-play-early.png' });
  await p.waitForTimeout(9000);
  console.log('with a bird on the Rota', await G(p));
  // keyboard: space traces, arrows move
  await p.locator('#stage').focus(); for (let k = 0; k < 6; k++) await p.keyboard.press('Space');
  await p.keyboard.press('ArrowRight'); console.log('keyboard', await G(p));
  await p.reload(); await p.waitForTimeout(1200); console.log('after reload', await G(p));
  await p.context().close();
}
{ // phone: trace by touch-sized taps on each dot
  const p = await open(null, true);
  const W = 600, H = 960, P = { x: 152, y: 458, w: 296, h: 300 }, r = 0.43 * 296, d = r * 0.56, cx = P.x + P.w / 2, cy = P.y + P.h / 2 + 4;
  for (let k = 0; k < 4; k++) for (const n of [2, 3, 8]) { const [x, y] = await pt(p, cx + ((n % 3) - 1) * d, cy + (Math.floor(n / 3) - 1) * d, W, H); await p.touchscreen.tap(x, y); await p.waitForTimeout(60); }
  console.log('phone taps', await G(p));
  await p.screenshot({ path: 'tests/screenshots/no-stone-unturned-play-phone.png' });
  await p.context().close();
}
{ // the real ending
  const S = E.fresh(); S.rev.fill(1); for (let i = 0; i < E.N; i++) { S.fret[i] = E.fretOf(i); S.cairn[i] = 4; S.stock[i] = 5; }
  S.rev[7] = 0; S.fret[7] = E.fretOf(7) - 2; S.sel = 7; S.peb = 431; S.portia = 588; S.casts = 4000; S.time = 9000;
  S.up = { bird: 8, shoes: 6, anklet: 5, groyne: 8, rune2: 1, rune3: 1, table: 1, lantern: 1, warmer: 1, bucket: 1, hat: 1, plaque: 1, pink: 1, hymns: 1, bell: 1, deckchair: 1 };
  for (const u of E.UPGRADES) S.seen[u.id] = 1;
  S.birds = Array.from({ length: 8 }, () => ({ p: 24, to: -1, t: 0, line: -1, act: 'idle' })); S.rota = [6, 15, 14, 5];
  const p = await open(S);
  await trace(p, [0, 6, 2, 8]); await p.waitForTimeout(600);
  console.log('last pane', await G(p), 'hand button visible', await p.locator('#handBtn').isVisible());
  await p.locator('#handBtn').hover(); await p.waitForTimeout(300);
  await p.screenshot({ path: 'tests/screenshots/no-stone-unturned-play-tally.png' });
  await p.locator('#handBtn').click(); await p.waitForTimeout(600);
  console.log('handing', await G(p));
  await p.reload(); await p.waitForTimeout(1200); console.log('reload mid-handover', await G(p));
  await trace(p, [2, 1, 0, 3, 6, 7, 8]); await p.waitForTimeout(3000);
  await p.screenshot({ path: 'tests/screenshots/no-stone-unturned-play-pip.png' });
  await p.waitForTimeout(15500);
  console.log('ended', await G(p), 'ending visible', await p.locator('#ending').isVisible(), 'finishes', await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('di:40')).join(',')));
  await p.screenshot({ path: 'tests/screenshots/no-stone-unturned-play-ending.png', fullPage: true });
  await p.context().close();
}
console.log('errors', errs);
await b.close(); server.close();
