// Flash in the Pan: everything drawn. Soft clay in the Citrink palette: every shape is a rounded lump
// with a soft shadow under it, light pressed on from the top left and a thumb-shine. Fetched SVGs (art/)
// are source shapes only, re-modelled here; the place setting, the spoons, Cordelia, the guests, the
// pancakes and the cabinet are made by hand.
import * as Sp from '/shared/kit/sprites.mjs';
import { KINDS } from './economy.mjs';

export const PAL = { white: '#ffffff', yellow: '#fcf660', lime: '#b2d942', green: '#52c33f', teal: '#166e7a', blue: '#254d70', navy: '#252446', dark: '#201533' };
const K = 2, TAU = Math.PI * 2;
const S = {};
export const W = 720, H = 600;

// ---------- clay ----------
const E = (cx, cy, rx, ry = rx) => ({ p: x => { x.moveTo(cx + rx, cy); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); }, b: [cx - rx, cy - ry, cx + rx, cy + ry] });
const R = (x0, y0, w, h, r = Math.min(w, h) / 2) => ({ p: x => x.roundRect(x0, y0, w, h, r), b: [x0, y0, x0 + w, y0 + h] });
const P = (pts, b) => ({ p: x => { x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); }, b });
function clay(x, color, shape, { shadow = 1, hi = 1, depth = 1 } = {}) {
  const b = shape.b, w = b[2] - b[0], h = b[3] - b[1];
  x.save();
  if (shadow) { x.shadowColor = 'rgba(20,10,35,.42)'; x.shadowBlur = 5 * shadow; x.shadowOffsetY = 3 * shadow; x.shadowOffsetX = 1 * shadow; }
  x.fillStyle = color; x.beginPath(); shape.p(x); x.fill();
  x.restore();
  x.save(); x.beginPath(); shape.p(x); x.clip();
  const g = x.createLinearGradient(b[0] + w * 0.15, b[1], b[2] - w * 0.15, b[3]);
  g.addColorStop(0, `rgba(255,255,255,${0.4 * depth})`); g.addColorStop(0.42, 'rgba(255,255,255,0)');
  g.addColorStop(0.58, 'rgba(32,21,51,0)'); g.addColorStop(1, `rgba(32,21,51,${0.36 * depth})`);
  x.fillStyle = g; x.fillRect(b[0] - 4, b[1] - 4, w + 8, h + 8);
  if (hi) {
    x.globalAlpha = 0.5 * hi; x.fillStyle = '#fff'; x.beginPath();
    x.ellipse(b[0] + w * 0.3, b[1] + h * 0.24, Math.max(1.5, w * 0.13), Math.max(1, h * 0.06), -0.5, 0, TAU); x.fill();
  }
  x.restore();
}
function eyes(x, cx, cy, gap, r = 3, look = 0) {
  for (const s of [-1, 1]) {
    x.fillStyle = PAL.dark; x.beginPath(); x.arc(cx + s * gap + look, cy, r, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + s * gap + look - r * 0.3, cy - r * 0.35, r * 0.35, 0, TAU); x.fill();
  }
}
function smile(x, cx, cy, w, open = 0) {
  x.strokeStyle = PAL.dark; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath();
  if (open > 0.05) { x.fillStyle = PAL.dark; x.ellipse(cx, cy + 1, w * 0.45, w * 0.55 * open, 0, 0, TAU); x.fill(); }
  else { x.arc(cx, cy - w * 0.4, w, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); }
}
function make(name, w, h, draw) {
  const c = Sp.canvas(w * K, h * K), x = c.getContext('2d');
  x.scale(K, K); x.lineCap = 'round'; x.lineJoin = 'round';
  draw(x, w, h);
  S[name] = Sp.register(name, c);
  return c;
}
// A fetched shape, pressed out of clay: flat colour, the same top-left light, a soft shadow.
async function svgClay(name, file, size, color) {
  const shape = await Sp.svgToCanvas(Sp.recolor(await Sp.loadSvg(`art/${file}.svg`), color), size * K);
  const pad = 6, c = Sp.canvas((size + pad * 2) * K, (size + pad * 2) * K), x = c.getContext('2d');
  const lit = Sp.canvas(size * K, size * K), l = lit.getContext('2d');
  l.drawImage(shape, 0, 0);
  l.globalCompositeOperation = 'source-atop';
  const g = l.createLinearGradient(size * K * 0.2, 0, size * K * 0.8, size * K);
  g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(32,21,51,0)'); g.addColorStop(1, 'rgba(32,21,51,.4)');
  l.fillStyle = g; l.fillRect(0, 0, size * K, size * K);
  x.shadowColor = 'rgba(20,10,35,.45)'; x.shadowBlur = 5 * K; x.shadowOffsetY = 3 * K;
  x.drawImage(lit, pad * K, pad * K);
  S[name] = Sp.register(name, c);
}

export function drawSprite(ctx, name, x, y, scale = 1, rot = 0, alpha = 1, flip = false) {
  const c = S[name]; if (!c) return;
  const w = c.width / K * scale, h = c.height / K * scale;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1); ctx.globalAlpha *= alpha;
  ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore();
}
export function label(ctx, s, x, y, { size = 15, color = PAL.white, align = 'center', alpha = 1, shadow = PAL.dark } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px "Lilita One", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(s, x + 1, y + 1.5); }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
export function flame(ctx, x, y, size, T, seed = 0) {
  const f = 1 + Math.sin(T * 13 + seed) * 0.08 + Math.sin(T * 7.3 + seed * 2) * 0.06, lean = Math.sin(T * 5 + seed) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  ctx.shadowColor = 'rgba(252,246,96,.7)'; ctx.shadowBlur = size * 0.5;
  for (const [c, k] of [[PAL.lime, 1], [PAL.yellow, 0.74], [PAL.white, 0.42]]) {
    const w = size * 0.42 * k, h = size * k * f;
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -h);
    ctx.bezierCurveTo(w * 1.1, -h * 0.45, w * 1.25, 0, 0, w * 0.55); ctx.bezierCurveTo(-w * 1.25, 0, -w * 1.1, -h * 0.45, 0, -h); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function pancake(x, cx, cy, rx, ry, kind) {
  clay(x, PAL.lime, E(cx, cy + ry * 0.42, rx, ry), { hi: 0 });
  clay(x, PAL.yellow, E(cx, cy, rx, ry), { shadow: 0, depth: 0.7 });
  x.strokeStyle = 'rgba(178,217,66,.9)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, rx * 0.82, ry * 0.78, 0, 0.2, 2.6); x.stroke();
  const dot = (dx, dy, r, c) => clay(x, c, E(cx + dx * rx, cy + dy * ry, r, r * 0.8), { shadow: 0.4 });
  const drizzle = c => { x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 8; i++) { const px = cx - rx * 0.65 + i * rx * 0.16, py = cy + (i % 2 ? 0.38 : -0.38) * ry; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
  const leaf = (dx, dy) => { x.save(); x.translate(cx + dx * rx, cy + dy * ry); x.rotate(-0.6); clay(x, PAL.green, E(0, 0, 7, 3.6), { shadow: 0.4 }); x.restore(); };
  const cream = () => { clay(x, PAL.white, E(cx, cy - 1, 12, 7), { shadow: 0.5 }); clay(x, PAL.white, E(cx, cy - 6, 8, 5), { shadow: 0.3 }); clay(x, PAL.white, E(cx, cy - 10, 4, 3), { shadow: 0.2 }); };
  switch (KINDS[kind].id) {
    case 'plain': clay(x, PAL.white, R(cx - 8, cy - 7, 16, 11, 3), { shadow: 0.5 }); break;
    case 'lemon': clay(x, PAL.white, E(cx, cy - 1, 15, 9), { shadow: 0.5 }); clay(x, PAL.yellow, E(cx, cy - 1, 11, 6), { shadow: 0 }); x.strokeStyle = PAL.white; x.lineWidth = 1.5; x.beginPath(); for (let a = 0; a < 3; a++) { x.moveTo(cx - 10 * Math.cos(a * 1.05), cy - 1 - 5.5 * Math.sin(a * 1.05)); x.lineTo(cx + 10 * Math.cos(a * 1.05), cy - 1 + 5.5 * Math.sin(a * 1.05)); } x.stroke(); break;
    case 'lime': clay(x, PAL.green, E(cx, cy - 1, 15, 9), { shadow: 0.5 }); clay(x, PAL.lime, E(cx, cy - 1, 11, 6), { shadow: 0, hi: 0 }); x.strokeStyle = PAL.green; x.lineWidth = 1.5; x.beginPath(); for (let a = 0; a < 3; a++) { x.moveTo(cx - 10 * Math.cos(a * 1.05), cy - 1 - 5.5 * Math.sin(a * 1.05)); x.lineTo(cx + 10 * Math.cos(a * 1.05), cy - 1 + 5.5 * Math.sin(a * 1.05)); } x.stroke(); break;
    case 'blueberry': for (const [a, b] of [[-0.45, -0.25], [0.1, -0.5], [0.5, -0.05], [-0.15, 0.3], [0.3, 0.45], [-0.6, 0.3]]) dot(a, b, 5.5, PAL.teal); break;
    case 'cream': cream(); break;
    case 'pistachio': cream(); for (const [a, b] of [[-0.6, -0.2], [0.55, -0.3], [-0.4, 0.5], [0.5, 0.4], [0.05, 0.62], [-0.05, -0.62]]) dot(a, b, 3.4, PAL.green); break;
    case 'currant': drizzle(PAL.navy); for (const [a, b] of [[-0.3, -0.1], [0.25, 0.1], [0, -0.05]]) dot(a, b, 4.5, PAL.navy); break;
    case 'mint': for (const [a, b] of [[-0.5, -0.2], [0.05, -0.45], [0.5, 0], [-0.2, 0.35], [0.3, 0.45]]) { x.save(); x.translate(cx + a * rx, cy + b * ry); x.rotate(a * 3); clay(x, PAL.navy, R(-4.5, -3, 9, 6, 2), { shadow: 0.4 }); x.restore(); } leaf(0.05, 0); break;
    case 'works': drizzle(PAL.navy); cream(); for (const [a, b] of [[-0.6, 0.1], [0.6, -0.15], [0.35, 0.5]]) dot(a, b, 4.5, PAL.teal); leaf(-0.35, -0.45); leaf(0.5, 0.25); break;
  }
}
function hat(x, cx, base, w, h, a = PAL.teal, b = PAL.white) {
  clay(x, a, P([cx - w / 2, base, cx + w / 2, base, cx, base - h], [cx - w / 2, base - h, cx + w / 2, base]), { shadow: 0.6, hi: 0 });
  x.save(); x.beginPath(); x.moveTo(cx - w / 2, base); x.lineTo(cx + w / 2, base); x.lineTo(cx, base - h); x.closePath(); x.clip();
  x.strokeStyle = b; x.lineWidth = h * 0.11; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(cx - w, base - h * i * 0.27 + 4); x.lineTo(cx + w, base - h * i * 0.27 - 4); x.stroke(); }
  x.restore();
  clay(x, PAL.yellow, E(cx, base - h, w * 0.16), { shadow: 0.4 });
}
function guest(x, cx, cy, color, hats = 1) {
  clay(x, color, E(cx, cy + 12, 26, 24));
  clay(x, color, E(cx, cy - 12, 19, 18), { shadow: 0.5 });
  eyes(x, cx, cy - 13, 7, 2.6); smile(x, cx, cy - 6, 6);
  for (let i = 0; i < hats; i++) hat(x, cx + (i % 2 ? 3 : -2) * (i ? 1 : 0), cy - 26 - i * 15, 22 - i * 3, 24 - i * 3, [PAL.teal, PAL.green, PAL.blue][i % 3], i % 2 ? PAL.yellow : PAL.white);
}
function spoonShape(x, cx, top, s = 1, face = true) {
  clay(x, PAL.white, R(cx - 3.2 * s, top + 22 * s, 6.4 * s, 34 * s, 3 * s), { hi: 0 });
  clay(x, PAL.green, R(cx - 4.2 * s, top + 44 * s, 8.4 * s, 14 * s, 4 * s), { shadow: 0.4 });
  clay(x, PAL.white, E(cx, top + 15 * s, 12 * s, 15 * s));
  if (face) { eyes(x, cx, top + 13 * s, 4.6 * s, 2 * s); smile(x, cx, top + 19 * s, 3.6 * s); }
}
function cabinet(x, w, h, withPlate) {
  clay(x, PAL.teal, R(8, 30, w - 16, h - 40, 14));
  clay(x, PAL.teal, R(2, 16, w - 4, 26, 12), { shadow: 0.6 });
  clay(x, PAL.blue, R(22, 54, w - 44, h - 110, 10), { shadow: 0, hi: 0, depth: 0.6 });
  for (const y of [h * 0.44, h * 0.66]) clay(x, PAL.teal, R(22, y, w - 44, 7, 3), { shadow: 0.4, hi: 0 });
  if (withPlate) {
    const cx = w / 2, cy = h * 0.3;
    clay(x, PAL.white, E(cx, cy, 34, 32), { shadow: 0.6 }); clay(x, PAL.white, E(cx, cy, 23, 21.5), { shadow: 0, depth: 0.5, hi: 0 });
    eyes(x, cx, cy - 4, 7, 2.6); smile(x, cx, cy + 6, 5);
    clay(x, PAL.white, R(cx - 50, cy - 26, 6, 56, 3), { shadow: 0.4 }); clay(x, PAL.white, R(cx + 44, cy - 26, 6, 56, 3), { shadow: 0.4 });
    for (const [a, b] of [[cx - 22, h * 0.56], [cx + 14, h * 0.56], [cx - 4, h * 0.78]]) clay(x, PAL.lime, E(a + 4, b, 12, 5), { shadow: 0.3 });
  }
  x.save(); x.globalAlpha = 0.22; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(30, 60); x.lineTo(64, 60); x.lineTo(34, h - 64); x.lineTo(26, h - 64); x.closePath(); x.fill(); x.restore();
  clay(x, PAL.yellow, E(w - 30, h * 0.5, 4.5), { shadow: 0.4 });
  clay(x, PAL.navy, R(14, h - 52, w - 28, 34, 8), { shadow: 0, hi: 0, depth: 0.5 });
  clay(x, PAL.yellow, R(w / 2 - 34, h - 44, 68, 18, 5), { shadow: 0.4 });
  x.font = '9px "Lilita One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAL.navy; x.fillText('GOOD CHINA', w / 2, h - 34.5);
}

export async function makeSprites() {
  KINDS.forEach((k, i) => make('pancake-' + k.id, 88, 70, x => pancake(x, 44, 30, 36, 20, i)));
  make('plate', 200, 190, x => {
    clay(x, PAL.white, E(100, 96, 90, 80), { shadow: 1.6 });
    clay(x, PAL.white, E(100, 98, 62, 54), { shadow: 0, hi: 0, depth: 0.55 });
    x.strokeStyle = 'rgba(22,110,122,.28)'; x.lineWidth = 2; x.beginPath(); x.ellipse(100, 98, 63, 55, 0, 0, TAU); x.stroke();
  });
  make('fork', 44, 176, x => {
    clay(x, PAL.white, R(17, 50, 10, 70, 5));
    for (const dx of [6, 17, 28]) clay(x, PAL.white, R(dx, 8, 7, 46, 3.5), { shadow: 0.5 });
    clay(x, PAL.white, R(6, 44, 29, 16, 8), { shadow: 0.4 });
    clay(x, PAL.green, R(14, 106, 16, 62, 8));
  });
  make('knife', 44, 176, x => {
    clay(x, PAL.white, { p: c => { c.moveTo(14, 104); c.lineTo(14, 26); c.quadraticCurveTo(15, 8, 30, 8); c.lineTo(30, 104); c.closePath(); }, b: [14, 8, 30, 104] });
    clay(x, PAL.green, R(14, 104, 16, 64, 8));
  });
  make('spoon', 34, 68, x => spoonShape(x, 17, 4));
  make('cordelia', 150, 170, x => {
    clay(x, PAL.green, R(22, 96, 106, 90, 34));
    clay(x, PAL.white, P([58, 100, 92, 100, 75, 126], [58, 100, 92, 126]), { shadow: 0.4, hi: 0 });
    clay(x, PAL.navy, E(75, 26, 20, 17));
    clay(x, PAL.white, E(75, 62, 34, 36));
    clay(x, PAL.navy, { p: c => { c.moveTo(41, 58); c.quadraticCurveTo(44, 24, 75, 26); c.quadraticCurveTo(106, 24, 109, 58); c.quadraticCurveTo(92, 40, 75, 42); c.quadraticCurveTo(58, 40, 41, 58); }, b: [41, 24, 109, 58] }, { shadow: 0.4 });
    eyes(x, 75, 64, 12, 2.6, -2);
    x.strokeStyle = PAL.navy; x.lineWidth = 2.4;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(75 + s * 12, 64, 8.5, 0, TAU); x.stroke(); }
    x.beginPath(); x.moveTo(71.5, 64); x.lineTo(78.5, 64); x.stroke();
    x.beginPath(); x.moveTo(55, 50); x.lineTo(68, 53); x.moveTo(82, 49); x.lineTo(96, 46); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.moveTo(69, 84); x.lineTo(81, 83); x.stroke();
    clay(x, PAL.white, R(96, 108, 38, 46, 5), { shadow: 0.6 });
    x.strokeStyle = PAL.teal; x.lineWidth = 1.5; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(102, 118 + i * 8); x.lineTo(128 - (i % 2) * 8, 118 + i * 8); x.stroke(); }
    clay(x, PAL.white, E(98, 132, 9, 8), { shadow: 0.5 });
    clay(x, PAL.yellow, R(86, 104, 5, 30, 2.5), { shadow: 0.4 });
  });
  [PAL.lime, PAL.yellow, PAL.white].forEach((c, i) => make('guest-' + i, 70, 100, x => guest(x, 35, 60, c)));
  make('pell', 70, 130, x => guest(x, 35, 90, PAL.yellow, 3));
  make('hat', 36, 44, x => hat(x, 18, 40, 26, 30));
  make('candle', 14, 30, x => { clay(x, PAL.white, R(3.5, 8, 7, 20, 3), { shadow: 0.5 }); x.strokeStyle = PAL.teal; x.lineWidth = 1.6; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(3.5, 14 + i * 5); x.lineTo(10.5, 11.5 + i * 5); x.stroke(); } x.strokeStyle = PAL.dark; x.lineWidth = 1.2; x.beginPath(); x.moveTo(7, 8); x.lineTo(7, 4); x.stroke(); });
  make('taper', 70, 90, x => {
    clay(x, PAL.teal, E(35, 76, 28, 10)); clay(x, PAL.teal, R(27, 56, 16, 22, 6), { shadow: 0.4 });
    clay(x, PAL.white, R(30, 18, 10, 44, 4), { shadow: 0.5 });
    clay(x, PAL.yellow, E(60, 72, 7, 7), { shadow: 0.4 });
  });
  make('hand', 56, 66, x => {
    clay(x, PAL.white, R(14, 26, 34, 34, 12));
    clay(x, PAL.white, R(19, 4, 12, 34, 6), { shadow: 0.5 });
    for (const dx of [31, 40]) clay(x, PAL.white, R(dx, 22, 9, 16, 4.5), { shadow: 0.3, hi: 0 });
    clay(x, PAL.white, R(6, 30, 14, 12, 6), { shadow: 0.3, hi: 0 });
  });
  make('bighand', 300, 200, x => {
    clay(x, PAL.teal, R(200, 40, 130, 110, 30), { shadow: 2 });
    clay(x, PAL.white, R(190, 46, 30, 98, 14), { shadow: 0.6 });
    clay(x, PAL.white, R(70, 36, 140, 118, 46), { shadow: 2 });
    for (let i = 0; i < 4; i++) clay(x, PAL.white, R(8 + (i % 2) * 8, 40 + i * 28, 96, 25, 12.5), { shadow: 1 });
    clay(x, PAL.white, R(96, 8, 30, 62, 15), { shadow: 1 });
  });
  make('curtain', 56, 150, x => {
    clay(x, PAL.green, { p: c => { c.moveTo(4, 6); c.lineTo(52, 6); c.quadraticCurveTo(50, 70, 16, 96); c.quadraticCurveTo(30, 120, 22, 144); c.lineTo(4, 144); c.closePath(); }, b: [4, 6, 52, 144] });
    x.strokeStyle = 'rgba(32,21,51,.25)'; x.lineWidth = 2; for (const a of [14, 26, 38]) { x.beginPath(); x.moveTo(a, 8); x.quadraticCurveTo(a - 2, 60, 12, 94); x.stroke(); }
    clay(x, PAL.yellow, R(6, 90, 16, 8, 4), { shadow: 0.4 });
  });
  make('neighbor', 130, 120, x => {
    guest(x, 44, 50, PAL.lime);
    clay(x, PAL.blue, E(74, 96, 50, 16));
    clay(x, PAL.lime, E(92, 88, 17, 8), { shadow: 0.4 }); clay(x, PAL.yellow, E(92, 84, 17, 8), { shadow: 0 });
    clay(x, PAL.white, R(90, 68, 4.5, 14, 2), { shadow: 0.3 });
    x.fillStyle = PAL.yellow; x.beginPath(); x.ellipse(92.2, 63, 3, 5, 0, 0, TAU); x.fill(); x.fillStyle = PAL.white; x.beginPath(); x.ellipse(92.2, 64.5, 1.4, 2.6, 0, 0, TAU); x.fill();
  });
  make('plaque', 132, 44, x => {
    clay(x, PAL.yellow, R(6, 6, 120, 30, 6));
    for (const [a, b] of [[13, 13], [119, 13], [13, 29], [119, 29]]) clay(x, PAL.lime, E(a, b, 2.4), { shadow: 0.2, hi: 0 });
    x.font = '10px "Lilita One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAL.navy;
    x.fillText('ON THIS SPOT', 66, 16); x.font = '7.5px "Lilita One", sans-serif'; x.fillText('(details to follow)', 66, 27);
  });
  make('stand', 84, 92, x => {
    x.strokeStyle = PAL.yellow; x.lineWidth = 5; x.lineCap = 'round';
    x.save(); x.shadowColor = 'rgba(20,10,35,.42)'; x.shadowBlur = 4; x.shadowOffsetY = 3;
    x.beginPath(); x.moveTo(16, 84); x.lineTo(42, 12); x.lineTo(68, 84); x.moveTo(26, 62); x.lineTo(58, 62); x.moveTo(20, 76); x.lineTo(12, 70); x.moveTo(64, 76); x.lineTo(72, 70); x.stroke(); x.restore();
    clay(x, PAL.white, R(24, 70, 36, 12, 4), { shadow: 0.4 });
    x.font = '7px "Lilita One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAL.teal; x.fillText('for later', 42, 76.5);
  });
  make('card', 50, 34, x => {
    clay(x, PAL.white, R(4, 4, 42, 26, 4));
    x.font = '6.5px "Lilita One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAL.teal; x.fillText('10th CALL-OUT', 25, 11); x.fillText('FREE', 25, 18);
    for (let i = 0; i < 5; i++) clay(x, i < 4 ? PAL.green : PAL.lime, E(11 + i * 7, 25, 2.4), { shadow: 0, hi: 0 });
  });
  make('cup', 80, 60, x => {
    clay(x, PAL.lime, E(40, 42, 34, 13));
    clay(x, PAL.white, R(54, 22, 18, 16, 8), { shadow: 0.4 });
    clay(x, PAL.white, { p: c => { c.moveTo(18, 18); c.lineTo(62, 18); c.quadraticCurveTo(60, 46, 40, 46); c.quadraticCurveTo(20, 46, 18, 18); }, b: [18, 18, 62, 46] });
    clay(x, PAL.teal, E(40, 19, 21, 6), { shadow: 0, hi: 0, depth: 0.6 });
  });
  make('cabinet', 190, 300, x => cabinet(x, 190, 300, true));
  make('drawer', 70, 50, x => { clay(x, PAL.blue, R(5, 8, 60, 36, 8)); clay(x, PAL.yellow, R(26, 22, 18, 7, 3.5), { shadow: 0.4 }); });
  make('house', 120, 150, x => {
    clay(x, PAL.blue, R(10, 50, 100, 96, 8), { hi: 0 });
    clay(x, PAL.teal, P([2, 56, 60, 8, 118, 56], [2, 8, 118, 56]), { hi: 0 });
    for (const [a, b] of [[26, 70], [70, 70]]) clay(x, PAL.yellow, R(a, b, 24, 26, 5), { shadow: 0.3 });
    clay(x, PAL.navy, R(48, 108, 24, 38, 6), { shadow: 0.3, hi: 0 });
  });
  await svgClay('balloon', 'mdi--balloon', 56, PAL.lime);
  await svgClay('balloon-2', 'mdi--balloon', 56, PAL.yellow);
  await svgClay('balloon-3', 'mdi--balloon', 56, PAL.white);
  await svgClay('trumpet', 'mdi--trumpet', 50, PAL.yellow);
  await svgClay('spatula', 'mingcute--spatula-fill', 40, PAL.white);
  await svgClay('truck', 'mdi--fire-truck', 74, PAL.green);
  await svgClay('alarm', 'mdi--smoke-detector', 50, PAL.white);
}

// ---------- layout ----------
export const LAY = {
  slots: [[98, 262], [192, 262], [286, 262], [98, 358], [192, 358], [286, 358]],
  plate: { x: 520, y: 322, r: 118 },
  cordelia: { x: 610, y: 92 }, bubble: { x: 478, y: 74 },
  seats: [[130, 232], [360, 214], [590, 232], [130, 412], [590, 412], [360, 430]],
  taper: { x: 360, y: 318 },
  strip: 492,
  stations: { idle: 90, flip: 270, carry: 450, candle: 630 },
};
export const stationAt = (x, y) => (y < LAY.strip - 6 ? null : x < 180 ? 'idle' : x < 360 ? 'flip' : x < 540 ? 'carry' : 'candle');

function wall(ctx, T, v) {
  const g = ctx.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, PAL.dark); g.addColorStop(1, PAL.navy);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 170);
  ctx.fillStyle = 'rgba(37,77,112,.35)'; for (let i = 0; i < 9; i++) ctx.fillRect(i * 84 + 20, 0, 3, 170);
  if (v.window) {
    clay(ctx, PAL.teal, R(214, 22, 176, 112, 16), { shadow: 0.8, hi: 0 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(224, 32, 156, 92, 10); ctx.clip();
    const sky = ctx.createLinearGradient(0, 32, 0, 124); sky.addColorStop(0, PAL.blue); sky.addColorStop(1, PAL.teal); ctx.fillStyle = sky; ctx.fillRect(224, 32, 156, 92);
    const day = v.day || 0;
    ctx.fillStyle = PAL.yellow; ctx.shadowColor = 'rgba(252,246,96,.8)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(250 + day * 104, 104 - Math.sin(day * Math.PI) * 52, 13, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = PAL.green; ctx.beginPath(); ctx.ellipse(262, 132, 70, 26, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = PAL.lime; ctx.beginPath(); ctx.ellipse(356, 136, 66, 24, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = PAL.teal; ctx.fillRect(299, 30, 6, 96);
  }
  if (v.svc >= 1 || v.lv.long) {
    const mins = 7 * 60 + 30 + v.lv.long * 30, hh = Math.floor(mins / 60), h12 = ((hh + 11) % 12) + 1;
    ctx.strokeStyle = PAL.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(100, 10); ctx.moveTo(172, 0); ctx.lineTo(172, 10); ctx.stroke();
    clay(ctx, PAL.lime, R(76, 8, 120, 30, 9), { shadow: 0.6, hi: 0 });
    label(ctx, `BREAKFAST TILL ${h12}:${mins % 60 ? '30' : '00'}`, 136, 23.5, { size: 11.5, color: PAL.navy, shadow: null });
  }
  if (v.lv.alarm) {
    drawSprite(ctx, 'alarm', 40, 28, 1);
    if (v.lv.alarmhat) drawSprite(ctx, 'hat', 40, 64, 0.7, Math.PI);
    if (!v.calm && Math.sin(T * 6) > 0.6) { ctx.fillStyle = PAL.yellow; ctx.beginPath(); ctx.arc(40, 29, 3, 0, TAU); ctx.fill(); }
  }
}
function strip(ctx, T, v) {
  if (!v.spoons) return;
  const y0 = LAY.strip;
  ctx.fillStyle = PAL.dark; ctx.fillRect(0, y0 - 4, W, H - y0 + 4);
  const names = { idle: 'DRAWER', flip: 'FLIP', carry: 'CARRY', candle: 'CANDLES' };
  const ts = v.narrow ? 1.5 : 1;
  for (const [id, cx] of Object.entries(LAY.stations)) {
    if (id === 'candle' && !v.room) continue;
    const n = id === 'idle' ? v.idle : v.job[id], hot = v.dropAt === id;
    ctx.save(); ctx.globalAlpha = hot ? 1 : 0.9;
    ctx.fillStyle = hot ? PAL.teal : PAL.navy; ctx.beginPath(); ctx.roundRect(cx - 84, y0 + 4, 168, H - y0 - 10, 14); ctx.fill();
    if (hot) { ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
    label(ctx, names[id], cx - 74, y0 + 18 + (ts - 1) * 4, { size: 13 * ts, color: PAL.lime, align: 'left', shadow: null });
    label(ctx, String(n), cx + 74, y0 + 18 + (ts - 1) * 4, { size: 15 * ts, color: PAL.yellow, align: 'right', shadow: null });
    if (id === 'flip') drawSprite(ctx, 'spatula', cx + 58, y0 + 70, 0.9, 0.5, 0.8);
    if (id === 'idle') drawSprite(ctx, 'drawer', cx + 50, y0 + 72, 0.8, 0, 0.9);
    const shown = Math.min(n - (v.dragFrom === id ? 1 : 0), 6);
    for (let i = 0; i < shown; i++) {
      const bob = v.calm || id === 'idle' ? 0 : Math.abs(Math.sin(T * (id === 'flip' ? 7 : 5) + i * 1.3)) * 4;
      const sx = cx - (shown - 1) * 11 + i * 22, sy = y0 + 66 - bob;
      drawSprite(ctx, 'spoon', sx, sy, 0.92, id === 'idle' ? 0.5 : Math.sin(i * 2.1) * 0.08);
      if (id === 'carry' && v.lv.trained) { ctx.strokeStyle = PAL.navy; ctx.lineWidth = 1.6; for (const d of [-4.2, 4.2]) { ctx.beginPath(); ctx.arc(sx + d, sy - 15.6, 3.4, 0, TAU); ctx.stroke(); } }
    }
  }
  if (v.spoonCue) {
    const p = v.calm ? 0.5 : (T * 1.2) % 1;
    ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3; ctx.globalAlpha = 1 - p * 0.7; ctx.beginPath(); ctx.roundRect(LAY.stations.idle - 84 - p * 5, y0 + 4 - p * 5, 168 + p * 10, H - y0 - 10 + p * 10, 14); ctx.stroke(); ctx.globalAlpha = 1;
    label(ctx, 'drag a spoon to a job  ➜', 190, y0 - 18, { size: 16 * ts, color: PAL.yellow, align: 'left' });
  }
}

// The place setting: the plate with a face, the fork and the knife as its arms.
function setting(ctx, T, v, px, py, s = 1) {
  const strike = v.strike || 0, calm = v.calm;
  const sway = calm ? 0 : Math.sin(T * 1.6) * 0.05;
  const a = strike > 0 ? Math.sin(Math.min(1, strike) * Math.PI) * 0.75 : 0;
  drawSprite(ctx, 'plate', px, py, s);
  drawSprite(ctx, 'fork', px - 128 * s + a * 40 * s, py - 6 * s - a * 30 * s, s, -0.12 + sway + a * 0.9);
  drawSprite(ctx, 'knife', px + 128 * s - a * 40 * s, py - 6 * s - a * 30 * s, s, 0.12 - sway - a * 0.9);
  if (!v.onPlate) {
    const fx = px, fy = py + 2 * s, gasp = v.mood === 'gasp';
    ctx.save(); ctx.translate(fx, fy); ctx.scale(s, s);
    eyes(ctx, 0, -12, 20, 5.5, calm ? 0 : Math.sin(T * 0.7) * 2);
    ctx.strokeStyle = PAL.dark; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-13, v.mood === 'woe' ? -22 : -27); ctx.moveTo(30, -34); ctx.lineTo(13, v.mood === 'woe' ? -22 : -25); ctx.stroke();
    if (v.mood === 'woe') { ctx.beginPath(); ctx.arc(0, 26, 12, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
    else smile(ctx, 0, 12, gasp ? 14 : 12, gasp ? 1 : 0);
    ctx.restore();
  }
}

export function paintTable(ctx, T, v) {
  wall(ctx, T, Object.assign({ window: true }, v));
  // the far tables
  if (v.lv.birthday) drawSprite(ctx, 'neighbor', 120, 104, 1);
  if (v.critic) {
    const c = LAY.cordelia;
    drawSprite(ctx, 'cordelia', c.x, c.y + (v.calm ? 0 : Math.sin(T * 1.1) * 1.5), 1);
    const b = LAY.bubble;
    ctx.save(); ctx.shadowColor = 'rgba(20,10,35,.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    ctx.fillStyle = PAL.white; ctx.beginPath(); ctx.roundRect(b.x - 66, b.y - 46, 132, 92, 26); ctx.fill();
    ctx.beginPath(); ctx.moveTo(b.x + 60, b.y - 6); ctx.lineTo(b.x + 86, b.y + 6); ctx.lineTo(b.x + 60, b.y + 18); ctx.fill(); ctx.restore();
    if (v.want >= 0) {
      drawSprite(ctx, 'pancake-' + KINDS[v.want].id, b.x, b.y - 8, 0.8 + (v.wantPop || 0) * 0.25);
      clay(ctx, PAL.yellow, R(b.x + 22, b.y - 56, 50, 22, 11), { shadow: 0.5, hi: 0 });
      label(ctx, '×' + (Math.round(v.pickMult * 10) / 10), b.x + 47, b.y - 44.5, { size: 13, color: PAL.navy, shadow: null });
      for (let i = 0; i < 5; i++) label(ctx, '★', b.x - 40 + i * 20, b.y + 32, { size: 17, color: i < v.stars ? PAL.green : 'rgba(37,36,70,.2)', shadow: null });
    }
  }
  // the table
  clay(ctx, PAL.blue, R(-20, 150, W + 40, H, 26), { shadow: 0, hi: 0, depth: 0.5 });
  clay(ctx, PAL.teal, R(14, 172, W - 28, H, 30), { shadow: 0.5, hi: 0, depth: 0.5 });
  // the board
  clay(ctx, PAL.navy, R(36, 198, 312, 228, 26), { shadow: 1, hi: 0, depth: 0.6 });
  label(ctx, v.narrow ? 'OFF THE GRIDDLE' : 'OFF THE GRIDDLE', 192, 216, { size: v.narrow ? 17 : 13, color: PAL.lime, shadow: null });
  for (let i = 0; i < v.lv.griddle; i++) flame(ctx, 58 + i * 11 + (i > 5 ? 130 : 0), 222, 9, T, i);
  for (const [sx, sy] of LAY.slots) { ctx.fillStyle = 'rgba(32,21,51,.5)'; ctx.beginPath(); ctx.ellipse(sx, sy + 8, 38, 20, 0, 0, TAU); ctx.fill(); }
  // the griddle's next pancake, rising
  if (v.board.length < LAY.slots.length && !v.paused) {
    const [sx, sy] = LAY.slots[v.board.length];
    ctx.strokeStyle = PAL.lime; ctx.lineWidth = 4; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(sx, sy + 8, 38, 20, 0, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, v.gAcc)); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // props that live on the table
  drawSprite(ctx, 'cup', 404, 462, 1);
  if (!v.calm) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { const u = (T * 0.4 + i * 0.5) % 1; ctx.globalAlpha = (1 - u) * 0.8; ctx.beginPath(); ctx.moveTo(398 + i * 12, 446 - u * 26); ctx.quadraticCurveTo(404 + i * 12 + Math.sin(T * 2 + i) * 5, 438 - u * 26, 398 + i * 12, 430 - u * 26); ctx.stroke(); } ctx.globalAlpha = 1; }
  for (let i = 0; i < v.lv.word; i++) clay(ctx, [PAL.yellow, PAL.lime, PAL.white][i % 3], R(232 + (i % 2) * 5, 472 - i * 6, 62, 9, 3), { shadow: i ? 0.3 : 0.8, hi: 0 });
  if (v.lv.word) label(ctx, 'TALES', 265, 476.5 - (v.lv.word - 1) * 6, { size: 7.5, color: PAL.navy, shadow: null });
  if (v.lv.hand) {
    clay(ctx, PAL.white, P([318, 446, 372, 440, 378, 478, 324, 484], [318, 440, 378, 484]), { shadow: 0.8, hi: 0 });
    ctx.strokeStyle = PAL.green; ctx.lineWidth = 2.5; for (let i = 0; i < v.lv.hand; i++) { ctx.beginPath(); ctx.moveTo(324 + i * 8, 447); ctx.lineTo(329 + i * 8, 481); ctx.stroke(); }
  }
  if (v.lv.brigade) { drawSprite(ctx, 'truck', 76, 458, 1); drawSprite(ctx, 'card', 150, 462, 1, -0.2); }
  if (v.lv.plaque) drawSprite(ctx, 'plaque', 520, 456, 1);
  if (v.lv.stand) drawSprite(ctx, 'stand', 668, 440, 1);
  const p = LAY.plate;
  // flame size grows with Bigger Flame
  if (v.lv.curtains) {
    ctx.save(); ctx.shadowColor = 'rgba(20,10,35,.4)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
    ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(404, 196); ctx.lineTo(636, 196); ctx.stroke(); ctx.restore();
    drawSprite(ctx, 'curtain', 424, 246, 0.72); drawSprite(ctx, 'curtain', 616, 246, 0.72, 0, 1, true);
  }
  setting(ctx, T, v, p.x, p.y, 1);
  if (v.onPlate) {
    const o = v.onPlate, k = Math.min(1, o.t / 0.12), out = Math.max(0, (o.t - 0.55) / 0.2);
    drawSprite(ctx, 'pancake-' + KINDS[o.kind].id, p.x, p.y + 6, 1.25 * (1 - out * 0.5) * (0.8 + 0.2 * k), 0, 1 - out);
    const size = (34 + Math.min(30, v.lv.flame) * 2.6) * (o.match ? 1.35 : 1) * (1 - out);
    flame(ctx, p.x, p.y - 6, size * k, T, 1);
    if (o.match) { flame(ctx, p.x - 26, p.y, size * 0.6 * k, T, 2); flame(ctx, p.x + 26, p.y, size * 0.6 * k, T, 3); }
  } else if (v.lv.flame > 0 || v.pilot) flame(ctx, p.x, p.y - 62, 12 + Math.min(30, v.lv.flame) * 0.7, T, 1);
  // pancakes on the board
  v.board.forEach((k, i) => {
    if (v.dragIdx === i) return;
    const [sx, sy] = LAY.slots[i], want = k === v.want;
    if (want && !v.calm) { ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(T * 5); ctx.beginPath(); ctx.ellipse(sx, sy + 4, 44, 27, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (want) { ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx, sy + 4, 44, 27, 0, 0, TAU); ctx.stroke(); }
    drawSprite(ctx, 'pancake-' + KINDS[k].id, sx, sy + 2, 1);
  });
}

function stack(ctx, T, x, y, s, i) {
  const layers = Math.min(4, 1 + Math.ceil(s.need / 2));
  for (let l = 0; l < layers; l++) drawSprite(ctx, 'pancake-plain', x, y + 16 - l * 11, 0.86);
  const top = y + 16 - (layers - 1) * 11 - 12;
  for (let c = 0; c < s.need; c++) {
    const cx = x + (c - (s.need - 1) / 2) * Math.min(13, 62 / s.need), cy = top - 8 + Math.abs(c - (s.need - 1) / 2) * 1.5;
    drawSprite(ctx, 'candle', cx, cy, 0.9);
    if (c < s.lit) flame(ctx, cx, cy - 12, 10, T, c + i * 3);
  }
}
export function paintRoom(ctx, T, v) {
  wall(ctx, T, v);
  if (v.lv.banner) {
    ctx.strokeStyle = PAL.white; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(70, 62); ctx.quadraticCurveTo(360, 96, 650, 62); ctx.stroke();
    const text = 'HAPPY BIRTHDAY ______';
    [...text].forEach((ch, i) => {
      const u = (i + 0.5) / text.length, bx = 82 + u * 556, by = 66 + Math.sin(u * Math.PI) * 15;
      if (ch === ' ') return;
      clay(ctx, [PAL.lime, PAL.yellow, PAL.green][i % 3], P([bx - 12, by, bx + 12, by, bx, by + 32], [bx - 12, by, bx + 12, by + 32]), { shadow: 0.5, hi: 0 });
      label(ctx, ch, bx, by + 11, { size: 14, color: PAL.navy, shadow: null });
    });
  }
  if (v.lv.balloons) [['balloon', 44, 110], ['balloon-2', 86, 132], ['balloon-3', 676, 112], ['balloon', 640, 138]].forEach(([n, bx, by], i) => drawSprite(ctx, n, bx, by + (v.calm ? 0 : Math.sin(T * 1.3 + i) * 4), 1.1, Math.sin(i) * 0.15));
  clay(ctx, PAL.blue, R(-20, 150, W + 40, H, 26), { shadow: 0, hi: 0, depth: 0.5 });
  clay(ctx, PAL.green, R(14, 168, W - 28, H, 40), { shadow: 0.5, hi: 0, depth: 0.5 });
  ctx.fillStyle = 'rgba(178,217,66,.35)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(60 + i * 86 + (j % 2) * 43, 200 + j * 78, 5, 0, TAU); ctx.fill(); }
  const order = v.stacks.map((s, i) => i).sort((a, b) => LAY.seats[a][1] - LAY.seats[b][1]);
  for (const i of order) {
    const s = v.stacks[i], [x, y] = LAY.seats[i];
    ctx.fillStyle = 'rgba(32,21,51,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 26, 50, 16, 0, 0, TAU); ctx.fill();
    if (s.wait > 0 || !s.need) { label(ctx, '···', x, y + 6, { size: 20, color: PAL.lime, shadow: null }); continue; }
    const pell = v.lv.pell && i === 1;
    drawSprite(ctx, pell ? 'pell' : 'guest-' + (i % 3), x - 34, y - (pell ? 50 : 34) + (v.calm ? 0 : Math.sin(T * 2 + i) * 1.5), 1);
    stack(ctx, T, x + 14, y, s, i);
    if (v.dropAt === i) { ctx.strokeStyle = PAL.yellow; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 6, 54, 40, 0, 0, TAU); ctx.stroke(); }
  }
  const t = LAY.taper;
  drawSprite(ctx, 'taper', t.x, t.y, 1);
  if (!v.dragFlame) flame(ctx, t.x, t.y - 34, 20 + Math.min(14, v.lv.match) * 1.2, T, 4);
  label(ctx, 'THE FLAME', t.x, t.y + 50, { size: v.narrow ? 17 : 12, color: PAL.yellow });
}

// The send-off: everything that was bought, walking the place setting to the China Cabinet.
export function paintParade(ctx, T, v) {
  const g = ctx.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, PAL.dark); g.addColorStop(1, PAL.blue);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.white; for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(i * 7.1 + (v.calm ? 0 : T * 0.6))); ctx.beginPath(); ctx.arc((i * 137) % W, (i * 61) % 170, 1.4, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) drawSprite(ctx, 'house', 40 + i * 122, 226 + (i % 2) * 10, 1, 0, 0.85);
  clay(ctx, PAL.teal, R(-20, 300, W + 40, H, 20), { shadow: 0.6, hi: 0, depth: 0.6 });
  ctx.fillStyle = 'rgba(178,217,66,.4)'; for (let i = 0; i < 9; i++) ctx.fillRect(20 + i * 84, 470, 44, 7);
  // bunting
  ctx.strokeStyle = PAL.white; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, 70); ctx.quadraticCurveTo(250, 130, 520, 76); ctx.stroke();
  const text = 'HAPPY BIRTHDAY, EVERYONE';
  [...text].forEach((ch, i) => {
    const u = (i + 0.5) / text.length, bx = 12 + u * 496, by = 76 + Math.sin(u * Math.PI) * 26;
    if (ch === ' ') return;
    clay(ctx, [PAL.lime, PAL.yellow, PAL.green][i % 3], P([bx - 10, by, bx + 10, by, bx, by + 28], [bx - 10, by, bx + 10, by + 28]), { shadow: 0.5, hi: 0 });
    label(ctx, ch, bx, by + 10, { size: 12, color: PAL.navy, shadow: null });
  });
  const bob = i => (v.calm ? 0 : Math.abs(Math.sin(T * 4 + i * 0.9)) * 7);
  // the cabinet, door open, waiting
  drawSprite(ctx, 'cabinet', 612, 300, 1.12);
  // back row
  [['guest-0', 60], ['guest-2', 150], ['pell', 236], ['guest-1', 330], ['guest-0', 420]].forEach(([n, gx], i) => {
    drawSprite(ctx, n, gx, 336 - bob(i + 3) - (n === 'pell' ? 14 : 0), 1);
    drawSprite(ctx, ['balloon', 'balloon-2', 'balloon-3'][i % 3], gx + 28, 262 - bob(i + 3) + (v.calm ? 0 : Math.sin(T * 1.4 + i) * 3), 0.9, 0.2);
  });
  drawSprite(ctx, 'trumpet', 372, 338 - bob(6), 0.9, -0.3);
  // the fire brigade, regulars by now
  drawSprite(ctx, 'truck', 100, 520 - bob(0) * 0.3, 1.6);
  // spoons carrying torches (lit pancakes on sticks)
  for (let i = 0; i < 6; i++) {
    const sx = 196 + i * 50, sy = 478 - bob(i);
    drawSprite(ctx, 'spoon', sx, sy, 1.15);
    drawSprite(ctx, 'pancake-' + KINDS[(i * 2) % KINDS.length].id, sx + 14, sy - 50, 0.5);
    flame(ctx, sx + 14, sy - 58, 20, T, i);
  }
  // Cordelia leads, baton up
  drawSprite(ctx, 'cordelia', 486, 496 - bob(8) * 0.5, 0.85);
  // confetti
  if (!v.calm) for (let i = 0; i < 46; i++) {
    const cx = (i * 97 + T * (14 + (i % 5) * 5)) % W, cy = (i * 53 + T * (30 + (i % 7) * 9)) % 480;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(T * 2 + i); ctx.fillStyle = [PAL.white, PAL.yellow, PAL.lime, PAL.green][i % 4]; ctx.fillRect(-3.5, -2, 7, 4); ctx.restore();
  }
}

// The Clearing: the Hand sweeps the table, right to left. k: 0..1.
export function paintClearing(ctx, T, k, v) {
  const x = W + 160 - k * (W + 420);
  ctx.fillStyle = `rgba(32,21,51,${0.35 * Math.sin(Math.min(1, k) * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  drawSprite(ctx, 'bighand', x, 318, 1.5);
  const ts = v.narrow ? 1.5 : 1;
  ctx.fillStyle = 'rgba(32,21,51,.8)'; ctx.beginPath(); ctx.roundRect(W / 2 - 190 * ts, 60, 380 * ts, 76 + 36 * ts, 30); ctx.fill();
  label(ctx, 'THE CLEARING', W / 2, 96, { size: 44 * ts, color: PAL.yellow });
  if (v.clearText) label(ctx, v.clearText, W / 2, 96 + 42 * ts, { size: 20 * ts, color: PAL.white });
}
export { strip as paintStrip, setting as paintSetting };
