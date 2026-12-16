// Deemed a Duck: the poster. A monochrome art deco travel poster in the Ink palette, drawn live on a canvas.
// Source shape (recoloured and printed flat, in two inks, with an offset print shadow): art/uix-solid--rubber-duck.svg
// (every duck). Everything else (Left and Right, the footwear, the hotel, the Desk) is drawn by hand here.
import * as Sprites from '/shared/kit/sprites.mjs';

export const PAL = { ink: '#1f1f29', plum: '#413a42', slate: '#596070', mist: '#96a2b3', paper: '#eaf0d8' };
const P = PAL;
let c = null;
export const use = ctx => { c = ctx; };
export const SPR = {};

// ---------- sprites ----------
const PATS = ['plain', 'mallard', 'sailor', 'cap', 'shades', 'lifeguard', 'snorkel', 'pirate', 'flamingo', 'bellhop', 'gilt', 'slipper'];
export async function makeSprites() {
  const get = f => fetch(new URL('./art/' + f, import.meta.url)).then(r => r.text());
  const duckSvg = await get('uix-solid--rubber-duck.svg');
  // The icon faces right, like every duck on the poster; its eye is a hole in the shape.
  const body = await Sprites.svgToCanvas(Sprites.recolor(duckSvg, P.paper), 96);
  const shade = await Sprites.svgToCanvas(Sprites.recolor(duckSvg, P.ink), 96);
  SPR.duckBody = body; SPR.duckShade = shade;
  for (const p of PATS) {
    const k = Sprites.canvas(112, 104), q = k.getContext('2d');
    use(q); duckOn(q, 8, 4, 96, p); use(null);
    SPR['duck_' + p] = Sprites.register('duck: ' + p, k);
  }
  for (const k of ['esp', 'slip', 'brog', 'fins']) {
    const cv = Sprites.canvas(64, 40), q = cv.getContext('2d'); use(q); shoe(k, 32, 22, 60); use(null);
    SPR[k] = Sprites.register(k, cv);
  }
  const lf = Sprites.canvas(120, 160), q = lf.getContext('2d'); use(q); flipflop(60, 80, 140, { left: true, t: 0 }); use(null);
  Sprites.register('Left', lf);
}

// A duck with its pattern's trimmings, drawn at (x, y) in a w-wide box. Flat print: an ink shadow offset down-right.
function duckOn(q, x, y, w, pat) {
  const s = w / 96;
  q.drawImage(SPR.duckShade, x + 4 * s, y + 4 * s, w, w);
  q.drawImage(SPR.duckBody, x, y, w, w);
  const hx = x + w * 0.64, hy = y + w * 0.26, hr = w * 0.15;   // the head, roughly
  const fill = (col, f) => { q.fillStyle = col; q.beginPath(); f(); q.fill(); };
  q.lineWidth = Math.max(1, 3 * s);
  if (pat === 'mallard') { fill(P.slate, () => q.arc(hx + hr * 0.12, hy - hr * 0.1, hr * 1.02, 0, Math.PI * 2)); fill(P.paper, () => q.rect(hx - hr, hy + hr * 0.85, hr * 1.8, hr * 0.22)); }
  if (pat === 'sailor') { fill(P.paper, () => q.ellipse(hx - hr * 0.2, hy - hr * 0.85, hr * 1.1, hr * 0.32, 0, 0, Math.PI * 2)); fill(P.ink, () => q.rect(hx - hr * 1.1, hy - hr * 1.05, hr * 1.8, hr * 0.2)); fill(P.slate, () => q.moveTo(x + w * 0.3, y + w * 0.5) || q.lineTo(x + w * 0.55, y + w * 0.5) || q.lineTo(x + w * 0.42, y + w * 0.66)); }
  if (pat === 'cap') { fill(P.mist, () => q.arc(hx - hr * 0.1, hy - hr * 0.15, hr * 1.05, Math.PI * 0.95, Math.PI * 2.05)); for (let i = 0; i < 4; i++) fill(P.paper, () => q.arc(hx - hr * 0.8 + i * hr * 0.5, hy - hr * 0.7, hr * 0.13, 0, Math.PI * 2)); }
  if (pat === 'shades') { fill(P.ink, () => { q.roundRect(hx - hr * 0.2, hy - hr * 0.35, hr * 0.7, hr * 0.42, hr * 0.15); q.roundRect(hx + hr * 0.6, hy - hr * 0.35, hr * 0.5, hr * 0.42, hr * 0.15); }); }
  if (pat === 'lifeguard') { q.strokeStyle = P.ink; q.lineWidth = hr * 0.45; q.beginPath(); q.ellipse(x + w * 0.42, y + w * 0.6, w * 0.3, w * 0.1, 0, 0, Math.PI * 2); q.stroke(); q.strokeStyle = P.paper; q.setLineDash([hr * 0.4, hr * 0.6]); q.lineWidth = hr * 0.3; q.stroke(); q.setLineDash([]); }
  if (pat === 'snorkel') { q.strokeStyle = P.ink; q.lineWidth = hr * 0.3; q.beginPath(); q.moveTo(hx - hr * 0.6, hy + hr * 0.2); q.lineTo(hx - hr * 0.9, hy - hr * 2); q.stroke(); fill(P.mist, () => q.roundRect(hx - hr * 0.2, hy - hr * 0.5, hr * 1.3, hr * 0.7, hr * 0.25)); }
  if (pat === 'pirate') { fill(P.ink, () => { q.moveTo(hx - hr * 1.4, hy - hr * 0.6); q.quadraticCurveTo(hx - hr * 0.1, hy - hr * 2.2, hx + hr * 1.2, hy - hr * 0.6); q.closePath(); }); fill(P.paper, () => q.arc(hx - hr * 0.1, hy - hr * 1.0, hr * 0.18, 0, Math.PI * 2)); fill(P.ink, () => q.arc(hx + hr * 0.4, hy - hr * 0.1, hr * 0.3, 0, Math.PI * 2)); }
  if (pat === 'flamingo') { q.globalAlpha = 0.55; q.globalCompositeOperation = 'source-atop'; fill(P.mist, () => q.rect(x, y, w, w)); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.strokeStyle = P.ink; q.lineWidth = 3 * s; q.beginPath(); q.moveTo(x + w * 0.45, y + w * 0.75); q.lineTo(x + w * 0.45, y + w * 0.95); q.lineTo(x + w * 0.55, y + w * 0.9); q.stroke(); }
  if (pat === 'bellhop') { fill(P.ink, () => q.rect(hx - hr * 0.7, hy - hr * 1.5, hr * 1.2, hr * 0.75)); fill(P.mist, () => q.rect(hx - hr * 0.7, hy - hr * 0.95, hr * 1.2, hr * 0.18)); fill(P.slate, () => { for (let i = 0; i < 3; i++) q.arc(x + w * 0.5, y + w * (0.52 + i * 0.09), hr * 0.12, 0, Math.PI * 2); }); }
  if (pat === 'gilt') { q.save(); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = P.mist; q.lineWidth = 4 * s; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(x + w * (0.1 + i * 0.12), y + w * 0.75); q.lineTo(x + w * (0.22 + i * 0.12), y + w * 0.5); q.lineTo(x + w * (0.34 + i * 0.12), y + w * 0.75); q.stroke(); } q.restore(); }
  if (pat === 'slipper') { fill(P.ink, () => q.ellipse(x + w * 0.38, y + w * 0.48, w * 0.18, w * 0.07, 0, 0, Math.PI * 2)); }
  // knitting: a few rows of stitches across the body
  if (w >= 40) { q.strokeStyle = 'rgba(31,31,41,.25)'; q.lineWidth = Math.max(1, 1.6 * s); for (let r = 0; r < 4; r++) { const yy = y + w * (0.55 + r * 0.07); q.beginPath(); for (let i = 0; i < 9; i++) { const xx = x + w * (0.14 + i * 0.07); q.moveTo(xx, yy); q.lineTo(xx + w * 0.025, yy + w * 0.03); q.lineTo(xx + w * 0.05, yy); } q.stroke(); } }
}

export function duck(x, y, w, pat = 'plain', alpha = 1) {
  const sp = SPR['duck_' + pat] || SPR.duck_plain; if (!sp) return;
  const a0 = c.globalAlpha; c.globalAlpha = a0 * alpha; c.drawImage(sp, x - w / 2, y - w * 0.52, w * 112 / 96, w * 104 / 96); c.globalAlpha = a0;
}

// Footwear, side on, standing at (x, y) on its sole, w wide.
function shoe(kind, x, y, w) {
  const h = w * 0.35;
  c.lineJoin = 'round';
  if (kind === 'esp') {
    c.fillStyle = P.ink; c.beginPath(); c.ellipse(x + 2, y + h * 0.3 + 2, w * 0.47, h * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.mist; c.beginPath(); c.moveTo(x - w * 0.4, y + h * 0.2); c.quadraticCurveTo(x - w * 0.35, y - h * 0.55, x + w * 0.05, y - h * 0.35); c.quadraticCurveTo(x + w * 0.35, y - h * 0.2, x + w * 0.46, y + h * 0.2); c.closePath(); c.fill();
    c.fillStyle = P.paper; c.fillRect(x - w * 0.47, y + h * 0.15, w * 0.94, h * 0.3);
    c.strokeStyle = P.slate; c.lineWidth = Math.max(1, w * 0.03);
    for (let i = 0; i < 7; i++) { const xx = x - w * 0.42 + i * w * 0.14; c.beginPath(); c.moveTo(xx, y + h * 0.17); c.lineTo(xx + w * 0.07, y + h * 0.43); c.stroke(); }
  } else if (kind === 'slip') {
    c.fillStyle = P.ink; c.beginPath(); c.ellipse(x + 2, y + 2, w * 0.46, h * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.paper; c.beginPath(); c.ellipse(x, y, w * 0.46, h * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.mist; c.beginPath(); c.ellipse(x + w * 0.16, y - h * 0.1, w * 0.24, h * 0.42, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.slate; c.fillRect(x - w * 0.1, y - h * 0.05, w * 0.06, h * 0.25);
  } else if (kind === 'brog') {
    c.fillStyle = P.ink; c.beginPath();
    c.moveTo(x - w * 0.46, y + h * 0.45); c.lineTo(x - w * 0.46, y - h * 0.5); c.quadraticCurveTo(x - w * 0.3, y - h * 0.75, x - w * 0.12, y - h * 0.45);
    c.quadraticCurveTo(x + w * 0.2, y - h * 0.35, x + w * 0.42, y - h * 0.05); c.quadraticCurveTo(x + w * 0.52, y + h * 0.2, x + w * 0.44, y + h * 0.45); c.closePath(); c.fill();
    c.fillStyle = P.slate; c.fillRect(x - w * 0.48, y + h * 0.35, w * 0.94, h * 0.2);
    c.fillStyle = P.mist; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - w * 0.05 + i * w * 0.08, y - h * 0.2 + i * h * 0.06, Math.max(0.6, w * 0.014), 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = P.paper; c.lineWidth = Math.max(1, w * 0.02); c.beginPath(); c.moveTo(x - w * 0.15, y - h * 0.4); c.lineTo(x - w * 0.02, y - h * 0.25); c.stroke();
  } else if (kind === 'fins') {
    c.fillStyle = P.ink; c.beginPath(); c.moveTo(x - w * 0.46 + 2, y + 2); c.lineTo(x + w * 0.5 + 2, y - h * 0.5 + 2); c.lineTo(x + w * 0.5 + 2, y + h * 0.5 + 2); c.closePath(); c.fill();
    c.fillStyle = P.slate; c.beginPath(); c.moveTo(x - w * 0.46, y); c.lineTo(x + w * 0.5, y - h * 0.5); c.lineTo(x + w * 0.5, y + h * 0.5); c.closePath(); c.fill();
    c.strokeStyle = P.mist; c.lineWidth = Math.max(1, w * 0.025); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w * 0.2, y); c.lineTo(x + w * 0.5, y - h * 0.5 + i * h * 0.25); c.stroke(); }
    c.fillStyle = P.mist; c.beginPath(); c.ellipse(x - w * 0.3, y, w * 0.17, h * 0.3, 0, 0, Math.PI * 2); c.fill();
  }
}
export function footwear(kind, x, y, w) {
  shoe(kind, x, y, w);
}

// A flip-flop, from above, standing up on its heel like a little person: sole, Y strap, a deadpan face.
export function flipflop(x, y, h, { left = true, t = 0, hat = false, specs = false, lean = 0 } = {}) {
  const w = h * 0.46;
  c.save(); c.translate(x, y); c.rotate(lean); if (!left) c.scale(-1, 1);
  const sole = () => { c.beginPath(); c.moveTo(0, -h * 0.5); c.bezierCurveTo(w * 0.62, -h * 0.5, w * 0.55, -h * 0.05, w * 0.36, h * 0.1); c.bezierCurveTo(w * 0.28, h * 0.25, w * 0.5, h * 0.48, 0, h * 0.5); c.bezierCurveTo(-w * 0.5, h * 0.48, -w * 0.45, h * 0.2, -w * 0.38, h * 0.05); c.bezierCurveTo(-w * 0.55, -h * 0.15, -w * 0.5, -h * 0.5, 0, -h * 0.5); c.closePath(); };
  c.fillStyle = P.ink; c.save(); c.translate(h * 0.04, h * 0.04); sole(); c.fill(); c.restore();
  c.fillStyle = left ? P.mist : P.slate; sole(); c.fill();
  c.strokeStyle = P.paper; c.lineWidth = h * 0.025; sole(); c.stroke();
  // deco stripes on the sole
  c.save(); sole(); c.clip(); c.strokeStyle = left ? 'rgba(234,240,216,.25)' : 'rgba(150,162,179,.3)'; c.lineWidth = h * 0.02;
  for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(-w, h * 0.3 + i * h * 0.09); c.lineTo(w, h * 0.3 + i * h * 0.09 - h * 0.12); c.stroke(); }
  c.restore();
  // the strap: a Y from the toe post
  const post = [w * 0.04, -h * 0.3];
  c.strokeStyle = P.ink; c.lineWidth = h * 0.06; c.lineCap = 'round';
  c.beginPath(); c.moveTo(...post); c.quadraticCurveTo(-w * 0.2, -h * 0.05, -w * 0.4, h * 0.08); c.moveTo(...post); c.quadraticCurveTo(w * 0.28, -h * 0.05, w * 0.36, h * 0.08); c.stroke();
  c.fillStyle = P.ink; c.beginPath(); c.arc(post[0], post[1], h * 0.04, 0, Math.PI * 2); c.fill();
  // face: two eyes and a level line, nothing else
  const blink = (t % 5.3) < 0.12;
  c.fillStyle = P.ink;
  if (specs) { c.strokeStyle = P.ink; c.lineWidth = h * 0.015; c.beginPath(); c.arc(-w * 0.15, -h * 0.03, h * 0.055, 0, Math.PI * 2); c.arc(w * 0.18, -h * 0.03, h * 0.055, 0, Math.PI * 2); c.stroke(); }
  if (blink) { c.fillRect(-w * 0.2, -h * 0.03, w * 0.12, h * 0.012); c.fillRect(w * 0.12, -h * 0.03, w * 0.12, h * 0.012); }
  else { c.beginPath(); c.arc(-w * 0.15, -h * 0.03, h * 0.022, 0, Math.PI * 2); c.arc(w * 0.18, -h * 0.03, h * 0.022, 0, Math.PI * 2); c.fill(); }
  c.fillRect(-w * 0.06, h * 0.1, w * 0.14, h * 0.012);
  if (hat) {
    c.fillStyle = P.ink; c.beginPath(); c.ellipse(h * 0.03, -h * 0.44, w * 0.85, h * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.paper; c.beginPath(); c.ellipse(0, -h * 0.47, w * 0.85, h * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-w * 0.38, -h * 0.47); c.quadraticCurveTo(0, -h * 0.78, w * 0.38, -h * 0.47); c.fill();
    c.fillStyle = P.slate; c.fillRect(-w * 0.38, -h * 0.53, w * 0.76, h * 0.05);
  }
  c.restore();
}

// ---------- layout ----------
export function layoutOf(W, H, narrow) {
  const L = { W, H, narrow, u: W / 760 };
  L.skyH = Math.round(H * (narrow ? 0.26 : 0.29));
  L.friezeY = L.skyH; L.friezeH = Math.round(H * (narrow ? 0.07 : 0.065));
  L.poolY = L.friezeY + L.friezeH; L.poolH = Math.round(H * (narrow ? 0.3 : 0.31));
  L.deckY = L.poolY + L.poolH; L.deckH = H - L.deckY;
  L.poolX = Math.round(W * 0.04); L.poolW = W - 2 * L.poolX;
  // Left on her deckchair
  L.chairX = W * (narrow ? 0.13 : 0.11); L.chairY = L.deckY + L.deckH * 0.55; L.ffH = L.deckH * (narrow ? 0.62 : 0.6);
  L.knitX = W * (narrow ? 0.31 : 0.255); L.knitY = L.deckY + L.deckH * 0.32; L.knitW = L.deckH * (narrow ? 0.4 : 0.42);
  L.basketX = W * (narrow ? 0.31 : 0.255); L.basketY = L.deckY + L.deckH * 0.83;
  // the footwear rows
  L.rowX = W * (narrow ? 0.42 : 0.35); L.rowW = W * (narrow ? 0.3 : 0.38); L.rowY = L.deckY + L.deckH * 0.1; L.rowH = L.deckH * 0.215;
  // the Duck Desk
  L.deskX = W * (narrow ? 0.81 : 0.83); L.deskW = W * (narrow ? 0.17 : 0.15); L.deskY = L.deckY - L.deckH * 0.05;
  return L;
}

// ---------- the poster ----------
export function paintBack(L, { day, dayName, ended }) {
  const { W, H } = L;
  c.fillStyle = P.plum; c.fillRect(0, 0, W, H);
  // sunburst behind the hotel
  const cx = W / 2, cy = L.skyH * 1.02;
  c.save(); c.beginPath(); c.rect(0, 0, W, L.skyH); c.clip();
  c.fillStyle = P.ink; c.fillRect(0, 0, W, L.skyH);
  const rays = 22;
  for (let i = 0; i < rays; i++) {
    if (i % 2) continue;
    const a0 = Math.PI + (i / rays) * Math.PI, a1 = Math.PI + ((i + 1) / rays) * Math.PI;
    c.fillStyle = P.plum; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a0) * W, cy + Math.sin(a0) * W); c.lineTo(cx + Math.cos(a1) * W, cy + Math.sin(a1) * W); c.fill();
  }
  // a sun, half risen, three rings
  [[0.5, P.slate], [0.38, P.mist], [0.26, P.paper]].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, L.skyH * r * 1.4, Math.PI, 0); c.fill(); });
  // the hotel: a stepped tower with wings
  const tw = W * (L.narrow ? 0.2 : 0.14), base = L.skyH;
  const block = (x, w, top, col) => { c.fillStyle = col; c.fillRect(x, top, w, base - top); };
  block(cx - tw * 2.6, tw * 1.25, base - L.skyH * 0.34, P.slate); block(cx + tw * 1.35, tw * 1.25, base - L.skyH * 0.34, P.slate);
  block(cx - tw * 1.35, tw * 0.75, base - L.skyH * 0.55, P.slate); block(cx + tw * 0.6, tw * 0.75, base - L.skyH * 0.55, P.slate);
  block(cx - tw * 0.6, tw * 1.2, base - L.skyH * 0.78, P.mist);
  block(cx - tw * 0.4, tw * 0.8, base - L.skyH * 0.9, P.mist);
  block(cx - tw * 0.18, tw * 0.36, base - L.skyH * 0.99, P.mist);
  // windows: vertical stripes
  c.fillStyle = P.ink;
  for (const [x0, w0, top] of [[cx - tw * 2.6, tw * 1.25, base - L.skyH * 0.34], [cx + tw * 1.35, tw * 1.25, base - L.skyH * 0.34], [cx - tw * 1.35, tw * 0.75, base - L.skyH * 0.55], [cx + tw * 0.6, tw * 0.75, base - L.skyH * 0.55]]) {
    for (let i = 0; i < 5; i++) c.fillRect(x0 + w0 * (0.12 + i * 0.17), top + L.skyH * 0.06, w0 * 0.06, base - top - L.skyH * 0.1);
  }
  // the name, in the poster's capitals
  const bw = tw * (L.narrow ? 3.9 : 4.4), bh = L.skyH * 0.12, by = base - L.skyH * 0.2;
  c.fillStyle = P.ink; c.fillRect(cx - bw / 2, by, bw, bh);
  c.fillStyle = P.paper; c.font = `${Math.round(bh * 0.72)}px Limelight, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('HOTEL  SPLENDIDE', cx, by + bh * 0.56);
  c.restore();
  // the frieze: the Register of Approved Ducks, twelve tiles
  c.fillStyle = P.ink; c.fillRect(0, L.friezeY, W, L.friezeH);
  c.fillStyle = P.mist; c.fillRect(0, L.friezeY, W, Math.max(1, L.u * 2)); c.fillRect(0, L.friezeY + L.friezeH - Math.max(1, L.u * 2), W, Math.max(1, L.u * 2));
  // the pool
  c.fillStyle = P.slate; c.fillRect(L.poolX, L.poolY, L.poolW, L.poolH);
  c.strokeStyle = P.mist; c.lineWidth = Math.max(1, L.u * 1.4); c.globalAlpha = 0.5;
  for (let r = 0; r < 6; r++) {
    const y = L.poolY + L.poolH * (0.12 + r * 0.16);
    c.beginPath();
    for (let x = L.poolX; x <= L.poolX + L.poolW; x += 6) c.lineTo(x, y + Math.sin(x * 0.05 + r) * L.u * 2.4);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.strokeStyle = P.paper; c.lineWidth = Math.max(2, L.u * 4); c.strokeRect(L.poolX, L.poolY, L.poolW, L.poolH);
  // lane ropes, deco dashes
  c.setLineDash([L.u * 6, L.u * 6]); c.lineWidth = Math.max(1, L.u * 1.5); c.strokeStyle = P.ink;
  for (let r = 1; r < 3; r++) { const y = L.poolY + L.poolH * r / 3; c.beginPath(); c.moveTo(L.poolX, y); c.lineTo(L.poolX + L.poolW, y); c.stroke(); }
  c.setLineDash([]);
  // deck: tiles
  c.fillStyle = P.plum; c.fillRect(0, L.deckY, W, L.deckH);
  c.strokeStyle = 'rgba(31,31,41,.5)'; c.lineWidth = 1;
  const tile = L.deckH / 4;
  for (let x = 0; x < W; x += tile) { c.beginPath(); c.moveTo(x, L.deckY); c.lineTo(x, H); c.stroke(); }
  for (let y = L.deckY; y < H; y += tile) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // a sign: Regulation 4
  c.fillStyle = P.paper; c.font = `${Math.max(9, Math.round(L.u * 12))}px "Josefin Sans", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (!L.narrow) c.fillText('REG. 4 · NO FOOTWEAR BEYOND THIS POINT', L.poolX + 4, L.deckY + L.u * 14);
}

// The clock on the tower: the day, and a hand that goes round with the nearest checkout.
export function clock(L, dayName, frac, ended) {
  const cx = L.W / 2, r = L.skyH * 0.15, cy = L.skyH * 0.36;
  c.fillStyle = P.ink; c.beginPath(); c.arc(cx + 2, cy + 2, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = P.paper; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = P.ink; c.lineWidth = Math.max(1, r * 0.08);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); c.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); c.stroke(); }
  const a = -Math.PI / 2 + (ended ? 11 / 12 : frac) * Math.PI * 2;
  c.lineWidth = Math.max(1.5, r * 0.12); c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); c.stroke();
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(-Math.PI / 2 + 11 / 12 * Math.PI * 2) * r * 0.5, cy + Math.sin(-Math.PI / 2 + 11 / 12 * Math.PI * 2) * r * 0.5); c.stroke();
  c.fillStyle = P.paper; c.font = `${Math.max(9, Math.round(L.skyH * 0.075))}px Limelight, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = P.ink; c.fillRect(cx - r * 1.6, cy + r * 1.15, r * 3.2, L.skyH * 0.1);
  c.fillStyle = P.paper; c.fillText(ended ? 'CHECKOUT' : dayName.toUpperCase(), cx, cy + r * 1.15 + L.skyH * 0.055);
}

// The Register, along the frieze: filed patterns show their duck, the rest a numbered blank.
export function frieze(L, reg, pats) {
  const n = pats.length, cell = L.W / n, s = Math.min(cell * 0.75, L.friezeH * 0.85);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  pats.forEach((p, i) => {
    const x = cell * (i + 0.5), y = L.friezeY + L.friezeH / 2;
    if (reg[p]) duck(x - s * 0.06, y + s * 0.06, s * 0.92, p);
    else { c.strokeStyle = P.slate; c.lineWidth = 1; c.beginPath(); c.arc(x, y, s * 0.3, 0, Math.PI * 2); c.stroke(); c.fillStyle = P.slate; c.font = `${Math.round(s * 0.3)}px Limelight, serif`; c.fillText(String(i + 1), x, y + 1); }
  });
}

// Every duck in the pool, in rows, each in the pattern it was ordered in.
export function poolDucks(L, list, t, calm) {
  const n = list.length; if (!n) return;
  const cols = L.narrow ? 25 : 40, rows = Math.ceil(500 / cols);
  const cw = (L.poolW - 10 * L.u) / cols, rh = (L.poolH - 8 * L.u) / rows, s = Math.min(cw * 1.05, rh * 1.25);
  for (let i = 0; i < n; i++) {
    // fill from the middle rows outward so the first ducks are easy to see
    const r = ROW_ORDER(rows)[Math.floor(i / cols)], col = (i * 7) % cols;
    const bob = calm ? 0 : Math.sin(t * 1.6 + i * 0.9) * s * 0.06;
    duck(L.poolX + 5 * L.u + (col + 0.5) * cw + (r % 2 ? cw * 0.3 : 0), L.poolY + 4 * L.u + (r + 0.6) * rh + bob, s, list[i]);
  }
}
const ROW_CACHE = {};
function ROW_ORDER(rows) {
  if (ROW_CACHE[rows]) return ROW_CACHE[rows];
  const mid = Math.floor(rows / 2), out = [mid];
  for (let k = 1; out.length < rows; k++) { if (mid - k >= 0) out.push(mid - k); if (mid + k < rows) out.push(mid + k); }
  return (ROW_CACHE[rows] = out);
}

// The Guest, Room 312, doing lengths: a bathing cap and an arm.
export function swimmer(L, t, calm, out) {
  if (out) return;
  const span = L.poolW - 40 * L.u, k = calm ? 0.3 : ((t / 22) % 2), f = k < 1 ? k : 2 - k;
  const x = L.poolX + 20 * L.u + f * span, y = L.poolY + L.poolH * 0.52, s = L.u * (L.narrow ? 22 : 16), dir = k < 1 ? 1 : -1;
  c.fillStyle = P.mist; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(x - dir * s * 1.2, y + s * 0.4, s * 1.6, s * 0.25, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  c.fillStyle = P.paper; c.beginPath(); c.arc(x, y, s * 0.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = P.ink; c.beginPath(); c.arc(x, y - s * 0.06, s * 0.5, Math.PI, 0); c.fill();
  c.fillStyle = P.paper; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - s * 0.3 + i * s * 0.3, y - s * 0.3, s * 0.08, 0, Math.PI * 2); c.fill(); }
  const a = calm ? 0.6 : t * 4.2;
  c.strokeStyle = P.paper; c.lineWidth = s * 0.22; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + s * 0.2); c.lineTo(x + dir * Math.cos(a) * s * 1.1, y + s * 0.2 - Math.abs(Math.sin(a)) * s * 1.1); c.stroke();
}

// Left on her deckchair, knitting; Right beside her; the props they have bought.
export function deck(L, o) {
  const { W } = L, u = L.u;
  const s = L.ffH;
  // the deckchair: striped canvas on a frame
  const cx = L.chairX, cy = L.chairY;
  c.save(); c.translate(cx, cy);
  c.strokeStyle = P.ink; c.lineWidth = Math.max(2, s * 0.04); c.lineCap = 'round';
  c.beginPath(); c.moveTo(-s * 0.45, s * 0.45); c.lineTo(s * 0.2, -s * 0.45); c.moveTo(s * 0.45, s * 0.45); c.lineTo(-s * 0.05, -s * 0.1); c.moveTo(-s * 0.45, s * 0.45); c.lineTo(s * 0.45, s * 0.45); c.stroke();
  c.rotate(-0.32);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? P.paper : P.slate; c.fillRect(-s * 0.32 + i * s * 0.13, -s * 0.55, s * 0.13, s * 0.95); }
  if (o.towel) { c.fillStyle = P.ink; c.fillRect(-s * 0.36, -s * 0.62, s * 0.72, s * 0.2); c.fillStyle = P.mist; for (let i = 0; i < 6; i++) c.fillRect(-s * 0.34 + i * s * 0.12, -s * 0.6, s * 0.05, s * 0.16); c.fillStyle = P.paper; c.font = `${Math.max(7, Math.round(s * 0.09))}px Limelight, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RESERVED', 0, -s * 0.36); }
  c.restore();
  // Right, lying on the deck beside the chair, with the Regulations if bought
  const rx = cx - s * 0.52, ry = cy + s * 0.25;
  if (!o.out) {
    flipflop(rx, ry, s * 0.55, { left: false, t: o.t + 1.7, specs: o.regs, lean: -0.15 });
    if (o.regs) { c.fillStyle = P.ink; c.fillRect(rx - s * 0.2 + 2, ry + s * 0.08 + 2, s * 0.3, s * 0.2); c.fillStyle = P.paper; c.fillRect(rx - s * 0.2, ry + s * 0.08, s * 0.3, s * 0.2); c.fillStyle = P.ink; c.font = `${Math.max(6, Math.round(s * 0.06))}px Limelight, serif`; c.textAlign = 'center'; c.fillText('REGS', rx - s * 0.05, ry + s * 0.2); c.fillText('9(c)', rx - s * 0.05, ry + s * 0.26); }
    // Left, in the chair, knitting
    flipflop(cx + s * 0.05, cy - s * 0.12, s * 0.78, { left: true, t: o.t, hat: o.hat, lean: -0.32 + (o.calm ? 0 : Math.sin(o.t * 2) * 0.01) });
  }
  // the needles, from her toe post to the duck on the go
  const kx = L.knitX, ky = L.knitY, kw = L.knitW;
  if (!o.ended) {
    const nl = kw * (0.55 + o.needles * 0.12), wig = o.calm ? 0 : Math.sin(o.knitT * 30) * 0.12 * Math.max(0, o.knitPulse);
    c.strokeStyle = P.paper; c.lineWidth = Math.max(1.5, u * 2.4); c.lineCap = 'round';
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(kx, ky + kw * 0.1); c.lineTo(kx + Math.cos(-Math.PI / 2 + d * 0.5 + wig * d) * nl, ky + kw * 0.1 + Math.sin(-Math.PI / 2 + d * 0.5 + wig * d) * nl); c.stroke(); c.fillStyle = P.mist; c.beginPath(); c.arc(kx + Math.cos(-Math.PI / 2 + d * 0.5 + wig * d) * nl, ky + kw * 0.1 + Math.sin(-Math.PI / 2 + d * 0.5 + wig * d) * nl, u * 3.2, 0, Math.PI * 2); c.fill(); }
    // yarn to Left
    c.strokeStyle = P.mist; c.lineWidth = Math.max(1, u * 1.2); c.beginPath(); c.moveTo(kx, ky + kw * 0.2); c.quadraticCurveTo((kx + cx) / 2, ky + kw * 0.7, cx + s * 0.1, cy - s * 0.35); c.stroke();
    // the duck on the needles, knitted up from the bottom row by row
    const frac = o.stitchFrac;
    duck(kx, ky + kw * 0.45, kw, 'plain', 0.2);
    c.save(); c.beginPath(); c.rect(kx - kw, ky + kw * 0.45 + kw * 0.5 - kw * frac, kw * 2, kw * frac + 2); c.clip(); duck(kx, ky + kw * 0.45, kw, 'plain'); c.restore();
  }
  // the basket of ducks waiting to go
  const bx = L.basketX, by = L.basketY, bw = s * 0.62;
  const show = Math.min(o.ducks, 9), ds = bw * 0.3;
  for (let i = 0; i < show; i++) duck(bx - bw * 0.3 + (i % 3) * bw * 0.3, by - bw * 0.12 - Math.floor(i / 3) * ds * 0.42, ds, 'plain');
  c.fillStyle = P.ink; c.beginPath(); c.moveTo(bx - bw * 0.52, by - bw * 0.12); c.lineTo(bx + bw * 0.52, by - bw * 0.12); c.lineTo(bx + bw * 0.42, by + bw * 0.22); c.lineTo(bx - bw * 0.42, by + bw * 0.22); c.fill();
  c.fillStyle = P.mist; for (let i = 0; i < 5; i++) c.fillRect(bx - bw * 0.44 + i * bw * 0.2, by - bw * 0.08, bw * 0.08, bw * 0.26);
  // the cocktail, on a little table
  if (o.cocktail) {
    const tx = cx + s * 0.55, ty = cy + s * 0.2;
    c.fillStyle = P.ink; c.fillRect(tx - s * 0.02, ty, s * 0.04, s * 0.25); c.fillRect(tx - s * 0.14, ty - s * 0.02, s * 0.28, s * 0.04);
    c.fillStyle = P.mist; c.beginPath(); c.moveTo(tx - s * 0.08, ty - s * 0.2); c.lineTo(tx + s * 0.08, ty - s * 0.2); c.lineTo(tx, ty - s * 0.1); c.fill();
    c.fillStyle = P.paper; c.fillRect(tx - s * 0.005, ty - s * 0.1, s * 0.01, s * 0.08);
    c.fillStyle = P.paper; c.beginPath(); c.moveTo(tx + s * 0.02, ty - s * 0.2); c.lineTo(tx + s * 0.06, ty - s * 0.32); c.lineTo(tx + s * 0.08, ty - s * 0.2); c.fill();
    c.fillStyle = P.slate; c.beginPath(); c.arc(tx + s * 0.06, ty - s * 0.33, s * 0.08, Math.PI, 0); c.fill();
  }
}

// The footwear knitting circle: a row per kind. Up to 25 a row are drawn; every quorum puts a star by the row.
export function footRows(L, knit, t, calm, kinds) {
  const u = L.u;
  kinds.forEach((k, r) => {
    const n = knit[k]; if (!n) return;
    const y = L.rowY + r * L.rowH, per = 25, rank = 13, w = L.rowW / rank, sz = Math.min(w * 1.05, L.rowH * 1.1);
    const shown = Math.min(n, per);
    // back rank (14-25) first, a little higher and half a step along, then the front rank
    for (const back of [true, false]) for (let i = 0; i < shown; i++) {
      if ((i >= rank) !== back) continue;
      const j = back ? i - rank : i, bob = calm ? 0 : Math.sin(t * 5 + i * 1.3 + r) * sz * 0.04;
      footwear(k, L.rowX + (j + 0.5 + (back ? 0.5 : 0)) * w, y + L.rowH * (back ? 0.32 : 0.72) + bob, sz);
    }
    // more than 25: a second rank, shown as a count
    const q = Math.floor(n / 25);
    c.fillStyle = P.paper; c.font = `${Math.max(9, Math.round(u * 12))}px Limelight, serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
    let x = L.rowX + L.rowW + 3 * u;
    if (n > per) { c.fillText(`×${n}`, x, y + L.rowH * 0.5); x += c.measureText(`×${n}`).width + 3 * u; }
    for (let i = 0; i < q; i++) star(x + 5 * u + i * 11 * u, y + L.rowH * 0.5, 5 * u);
  });
}
function star(x, y, r) {
  c.fillStyle = P.paper; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.fill();
}

// The Duck Desk: a kiosk with windows, a bell, Form 22b pinned up, the page-boy shoes and the complaints pile.
export function desk(L, o) {
  const x = L.deskX, y = L.deskY, w = L.deskW, h = L.deckH * 0.95, u = L.u;
  c.fillStyle = P.ink; c.fillRect(x + 3, y + 3, w, h);
  c.fillStyle = P.mist; c.fillRect(x, y, w, h);
  // stepped deco top
  c.fillStyle = P.mist; c.fillRect(x + w * 0.15, y - h * 0.1, w * 0.7, h * 0.1); c.fillRect(x + w * 0.35, y - h * 0.18, w * 0.3, h * 0.08);
  c.fillStyle = P.ink; c.font = `${Math.max(8, Math.round(w * 0.13))}px Limelight, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('DUCK DESK', x + w / 2, y + h * 0.08);
  // windows, one per ticket slot
  const nw = o.windows;
  for (let i = 0; i < nw; i++) {
    const wx = x + w * 0.1 + i * (w * 0.8 / nw), ww = w * 0.8 / nw - w * 0.04;
    c.fillStyle = P.ink; c.beginPath(); c.moveTo(wx, y + h * 0.45); c.lineTo(wx, y + h * 0.25); c.arc(wx + ww / 2, y + h * 0.25, ww / 2, Math.PI, 0); c.lineTo(wx + ww, y + h * 0.45); c.fill();
    if (o.busy > i) { c.fillStyle = P.paper; c.fillRect(wx + ww * 0.2, y + h * 0.32, ww * 0.6, h * 0.1); }
  }
  // the counter
  c.fillStyle = P.slate; c.fillRect(x - w * 0.05, y + h * 0.46, w * 1.1, h * 0.06);
  // the bell
  if (o.bell) { const bx = x + w * 0.2, by = y + h * 0.46; c.fillStyle = P.paper; c.beginPath(); c.arc(bx, by, w * (0.06 + o.bell * 0.015), Math.PI, 0); c.fill(); c.fillRect(bx - w * 0.01, by - w * (0.1 + o.bell * 0.015), w * 0.02, w * 0.04); }
  // Form 22b, pinned up, one per level
  for (let i = 0; i < o.checkout; i++) { const fx = x + w * (0.55 + i * 0.12), fy = y + h * 0.56 + i * h * 0.03; c.fillStyle = P.paper; c.fillRect(fx, fy, w * 0.22, h * 0.18); c.fillStyle = P.ink; c.font = `${Math.max(6, Math.round(w * 0.07))}px "Josefin Sans", sans-serif`; c.fillText('22b', fx + w * 0.11, fy + h * 0.06); c.fillRect(fx + w * 0.04, fy + h * 0.11, w * 0.14, 1); }
  // the complaints, in a pile on the deck beside the desk
  const pile = Math.min(o.missed, 24);
  for (let i = 0; i < pile; i++) { c.fillStyle = i % 2 ? P.paper : P.mist; c.save(); c.translate(x - w * 0.18, y + h * 0.97 - i * h * 0.022); c.rotate(((i * 37) % 11 - 5) * 0.03); c.fillRect(-w * 0.13, -h * 0.015, w * 0.26, h * 0.03); c.restore(); }
  // the page-boy shoes, waiting by the desk
  if (o.pageboy) { const px = x + w * 0.3, py = y + h * 0.88; for (const d of [0, 1]) { c.fillStyle = P.ink; c.beginPath(); c.ellipse(px + d * w * 0.3, py, w * 0.13, w * 0.06, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = P.paper; c.fillRect(px + d * w * 0.3 - w * 0.06, py - w * 0.04, w * 0.05, w * 0.02); } }
  // the postcard, propped on the counter
  if (o.postcard) { const px = x + w * 0.72, py = y + h * 0.36; c.save(); c.translate(px, py); c.rotate(0.12); c.fillStyle = P.ink; c.fillRect(-w * 0.13 + 2, -h * 0.08 + 2, w * 0.26, h * 0.12); c.fillStyle = P.paper; c.fillRect(-w * 0.13, -h * 0.08, w * 0.26, h * 0.12); c.fillStyle = P.slate; c.fillRect(-w * 0.1, -h * 0.06, w * 0.08, h * 0.08); c.fillRect(w * 0.02, -h * 0.05, w * 0.08, 1); c.fillRect(w * 0.02, -h * 0.02, w * 0.08, 1); c.restore(); }
}

// Text on the poster: Limelight on an ink tab.
export function label(text, x, y, { size = 14, color = P.paper, back = false, alpha = 1, font = 'Limelight' } = {}) {
  c.globalAlpha = alpha; c.font = `${size}px ${font}, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (back) { const w = c.measureText(text).width + size; c.fillStyle = P.ink; c.fillRect(x - w / 2, y - size * 0.75, w, size * 1.5); }
  c.fillStyle = color; c.fillText(text, x, y); c.globalAlpha = 1;
}

// The ending: the Guest at checkout, in the duck slippers Left knitted, standing where the deckchair was.
export function guestFeet(L, t, calm) {
  const s = L.deckH * 0.42, x = L.chairX + s * 0.1, y = L.H - L.deckH * 0.16;
  for (const d of [0, 1]) {
    const fx = x + d * s * 0.95, lift = calm ? 0 : Math.max(0, Math.sin(t * 2 + d * Math.PI)) * s * 0.04;
    c.fillStyle = P.ink; c.fillRect(fx - s * 0.06 + 3, L.deckY - 2, s * 0.2, y - L.deckY - s * 0.1);
    c.fillStyle = P.paper; c.fillRect(fx - s * 0.06, L.deckY - 2, s * 0.2, y - L.deckY - s * 0.1 - lift);
    c.fillStyle = P.slate; c.fillRect(fx - s * 0.06, L.deckY - 2, s * 0.2, (y - L.deckY) * 0.35);   // turn-ups
    duck(fx + s * 0.1, y - lift, s, 'slipper');
  }
}
