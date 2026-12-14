// Tall Order: everything drawn, in four sticks of chalk (Lava-GB) on a blackboard.
import * as Sprites from '/shared/kit/sprites.mjs';
import * as E from './economy.mjs';

export const PAL = { board: '#051f39', dim: '#4a2480', pink: '#c53a9d', chalk: '#ff8e80' };

// ---------- chalk ----------
let g = null;
export const use = ctx => { g = ctx; };
const PATS = new WeakMap();
let noiseSeed = 1;
const nrand = () => ((noiseSeed = (noiseSeed * 16807) % 2147483647) / 2147483647);
function chalk(col) {
  let m = PATS.get(g); if (!m) PATS.set(g, m = {});
  if (m[col]) return m[col];
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, 96, 96);
  const img = q.getImageData(0, 0, 96, 96), d = img.data;
  noiseSeed = 7;
  for (let i = 0; i < d.length; i += 4) { const r = nrand(); d[i + 3] = r < 0.16 ? 0 : r < 0.36 ? 120 : 240; }
  q.putImageData(img, 0, 0);
  return (m[col] = g.createPattern(c, 'repeat'));
}
let seedN = 0;
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const seed = k => { seedN = Math.floor(k * 101) + 1; };
const J = (a = 0.8) => (hash(seedN++, 3) - 0.5) * 2 * a;
const R = () => hash(seedN++, 5);
function stroke(col, w) { g.strokeStyle = chalk(col); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; }
function path(p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
export function line(pts, col = PAL.chalk, w = 2.4, j = 0.7) {
  const p = pts.map(([x, y]) => [x + J(j), y + J(j)]);
  stroke(col, w); path(p); g.stroke();
  const a = g.globalAlpha; g.globalAlpha = a * 0.28; stroke(col, w * 1.9); path(p.map(([x, y]) => [x + 0.6, y + 0.5])); g.stroke(); g.globalAlpha = a;
}
export function curve(pts, col = PAL.chalk, w = 2.4, j = 0.6) {
  const p = pts.map(([x, y]) => [x + J(j), y + J(j)]);
  stroke(col, w); g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  g.lineTo(p.at(-1)[0], p.at(-1)[1]); g.stroke();
}
export function oval(x, y, rx, ry, col = PAL.chalk, w = 2.2, { fill = null, fa = 0.45, a0 = 0, a1 = Math.PI * 2, j = 0.5 } = {}) {
  const n = Math.max(10, Math.round((rx + ry) / 2.5)), pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([x + Math.cos(a) * (rx + J(j)), y + Math.sin(a) * (ry + J(j))]); }
  if (fill) fillPoly(pts, fill, fa);
  if (col) line(pts, col, w, 0.15);
}
export function fillPoly(pts, col, a = 0.5) {
  const a0 = g.globalAlpha; g.globalAlpha = a0 * a; g.fillStyle = chalk(col); path(pts); g.closePath(); g.fill(); g.globalAlpha = a0;
}
function rect(x, y, w, h, col, lw = 2, opt = {}) {
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  if (opt.fill) fillPoly(p, opt.fill, opt.fa ?? 0.4);
  if (col) line(p, col, lw, opt.j ?? 0.6);
}
export function label(text, x, y, { size = 14, color = PAL.chalk, align = 'center', alpha = 1, font = 'Patrick Hand', back = false, weight = 400 } = {}) {
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px '${font}', sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (back) { const w = g.measureText(text).width + 8; g.fillStyle = PAL.board; g.globalAlpha *= 0.82; g.fillRect(align === 'center' ? x - w / 2 : align === 'right' ? x - w + 4 : x - 4, y - size * 0.6, w, size * 1.2); g.globalAlpha = alpha; }
  g.fillStyle = color; g.fillText(text, x, y); g.restore();
}

// ---------- sprites: borrowed shapes, redrawn in chalk ----------
export const SPR = {};
function chalkify(c) {
  const q = c.getContext('2d'), img = q.getImageData(0, 0, c.width, c.height), d = img.data;
  noiseSeed = 99;
  for (let i = 3; i < d.length; i += 4) if (d[i]) { const r = nrand(); d[i] = r < 0.16 ? 0 : r < 0.36 ? d[i] * 0.5 : d[i]; }
  q.putImageData(img, 0, 0);
  return c;
}
async function chalkSprite(rough, name, file, col, opts = {}) {
  try {
    const svg = await Sprites.loadSvg(`./art/${file}`);
    SPR[name] = chalkify(Sprites.roughen(rough, Sprites.recolor(svg, col), 96, { roughness: 0.45, bowing: 0.5, disableMultiStroke: true, stroke: col, strokeWidth: 4.6, fill: 'none', ...opts }));
    Sprites.register(`${name} (chalk redraw)`, SPR[name]);
  } catch (e) { console.warn('sprite', name, e); }
}
export async function makeSprites(rough) {
  await Promise.all([
    chalkSprite(rough, 'kettle', 'mdi--kettle-outline.svg', PAL.chalk, { strokeWidth: 3.4 }),
    chalkSprite(rough, 'boot', 'ph--boot.svg', PAL.pink, { strokeWidth: 3.4 }),
    chalkSprite(rough, 'snail', 'tabler--snail.svg', PAL.chalk),
    chalkSprite(rough, 'inn', 'game-icons--tavern-sign.svg', PAL.chalk, { strokeWidth: 2.6 }),
    chalkSprite(rough, 'tent', 'iconoven--circus-tent.svg', PAL.chalk, { strokeWidth: 5 }),
  ]);
  // hand-drawn ones, for the sheet
  const keep = g;
  const hand = (name, w, h, fn) => { const c = Sprites.canvas(w, h); use(c.getContext('2d')); seed(3); fn(); Sprites.register(name, c); };
  hand('Tilda (hand-drawn)', 120, 150, () => tilda(52, 50, 34, { t: 0, hum: 2 }));
  hand('Tilda, full', 120, 150, () => tilda(52, 50, 34, { t: 0, full: true, cap: true, napkin: true, boot: 2, nose: 1 }));
  hand('Osbert the turnip', 96, 96, () => turnip(40, 54, 26, true));
  E.KINDS.forEach((k, i) => hand(`nest: ${k.name}`, 110, 44, () => nest(55, 22, i, 34, 26, i)));
  hand('Mab, in earmuffs', 96, 72, () => mab(48, 40, 56));
  use(keep);
}
function sprite(name, x, y, size, alpha = 1) {
  const s = SPR[name]; if (!s) return;
  const a = g.globalAlpha; g.globalAlpha = a * alpha; g.drawImage(s, x - size / 2, y - size / 2, size, size); g.globalAlpha = a;
}

// ---------- characters and things ----------
// A nest of noodles, kind k, centred at x,y. u: half-width of a plain-string nest. h: how tall a nest is.
export function nest(x, y, k, u, h, sd = 0, alpha = 1) {
  const K = E.KINDS[k], hw = K.w * u, s = u / 30;
  const a0 = g.globalAlpha; g.globalAlpha = a0 * alpha; seed(40 + sd * 7 + k);
  const wave = (yy, amp, n, col, w, ph = 0) => {
    const pts = [];
    for (let i = 0; i <= n * 2; i++) pts.push([x - hw + (2 * hw) * i / (n * 2), yy + (i % 2 ? -amp : amp) * (i === 0 || i === n * 2 ? 0.3 : 1) + ph]);
    curve(pts, col, w, 0.5 * s);
  };
  if (K.id === 'string') { wave(y - h * 0.22, h * 0.2, 4, PAL.chalk, 2.2 * s + 0.6); wave(y + h * 0.12, h * 0.2, 5, PAL.chalk, 2.2 * s + 0.6); wave(y + h * 0.3, h * 0.1, 3, PAL.chalk, 1.6 * s + 0.5); }
  else if (K.id === 'ribbon') { wave(y - h * 0.15, h * 0.16, 3, PAL.pink, 5 * s + 1); wave(y + h * 0.2, h * 0.14, 3, PAL.pink, 5 * s + 1); wave(y + h * 0.02, h * 0.05, 2, PAL.chalk, 1.2 * s + 0.4); }
  else if (K.id === 'curly') { const n = 5; for (let i = 0; i < n; i++) oval(x - hw + hw * 2 * (i + 0.5) / n, y + (i % 2 ? h * 0.08 : -h * 0.08), hw / n * 1.15, h * 0.34, PAL.chalk, 2 * s + 0.6, { j: 0.4 * s }); }
  else if (K.id === 'glass') { wave(y - h * 0.2, h * 0.18, 4, PAL.dim, 3.4 * s + 0.8); wave(y + h * 0.16, h * 0.18, 4, PAL.dim, 3.4 * s + 0.8); g.globalAlpha *= 0.75; wave(y - h * 0.24, h * 0.16, 4, PAL.chalk, 0.9 * s + 0.4, -1); wave(y + h * 0.12, h * 0.16, 4, PAL.pink, 0.9 * s + 0.4, -1); }
  else if (K.id === 'udon') { wave(y - h * 0.18, h * 0.14, 2, PAL.chalk, 6.5 * s + 1.2); wave(y + h * 0.2, h * 0.12, 3, PAL.chalk, 6.5 * s + 1.2); }
  else { for (let i = 0; i < 5; i++) wave(y - h * 0.32 + i * h * 0.16, h * 0.1, 3 + (i % 2), i % 2 ? PAL.chalk : PAL.pink, 1.1 * s + 0.4); }
  g.globalAlpha = a0;
}
// Tilda: a magnifying glass, leaning to the left. x,y is the middle of the lens.
export function tilda(x, y, r, o = {}) {
  seed(11);
  const s = r / 34, hx = 0.44, hy = 0.9;          // which way the handle goes: down, and off to the right
  const x0 = x + hx * r * 1.02, y0 = y + hy * r * 1.02, x1 = x + hx * r * 3.1, y1 = y + hy * r * 3.1;
  line([[x0, y0], [x1, y1]], PAL.pink, 8 * s + 1.5, 0.4);
  line([[x0 + 1.5 * s, y0 - 1 * s], [x1 + 1.5 * s, y1 - 1 * s]], PAL.chalk, 1.4 * s + 0.4, 0.4);
  oval(x, y, r, r, PAL.chalk, 4.2 * s + 1, { fill: PAL.dim, fa: 0.5, j: 0.5 * s });
  oval(x, y, r * 0.86, r * 0.86, PAL.pink, 1.2 * s + 0.4, { j: 0.4 * s });
  curve([[x - r * 0.62, y - r * 0.2], [x - r * 0.5, y - r * 0.55], [x - r * 0.15, y - r * 0.68]], PAL.chalk, 1.6 * s + 0.4, 0.2);   // glint
  // the face: one eye bigger than the other, because of the glass
  if (o.full) {
    curve([[x - r * 0.42, y - r * 0.05], [x - r * 0.27, y + r * 0.08], [x - r * 0.1, y - r * 0.05]], PAL.chalk, 2 * s + 0.6, 0.2);
    curve([[x + r * 0.18, y - r * 0.08], [x + r * 0.3, y + r * 0.03], [x + r * 0.44, y - r * 0.08]], PAL.chalk, 2 * s + 0.6, 0.2);
    curve([[x - r * 0.2, y + r * 0.34], [x + r * 0.04, y + r * 0.52], [x + r * 0.3, y + r * 0.32]], PAL.chalk, 2 * s + 0.6, 0.2);
  } else {
    oval(x - r * 0.26, y - r * 0.05, r * 0.15, r * (o.squint ? 0.1 : 0.19), PAL.chalk, 1.8 * s + 0.5, { fill: PAL.chalk, fa: 0.9, j: 0.2 });
    oval(x + r * 0.32, y - r * 0.08, r * 0.09, r * (o.squint ? 0.06 : 0.11), PAL.chalk, 1.6 * s + 0.5, { fill: PAL.chalk, fa: 0.9, j: 0.2 });
    if (o.squint) { line([[x - r * 0.46, y - r * 0.3], [x - r * 0.08, y - r * 0.22]], PAL.chalk, 1.6 * s + 0.4, 0.2); line([[x + r * 0.2, y - r * 0.24], [x + r * 0.46, y - r * 0.3]], PAL.chalk, 1.6 * s + 0.4, 0.2); }
    const m = 0.07 + 0.025 * Math.sin((o.t || 0) * 9);
    oval(x + r * 0.04, y + r * 0.4, r * m, r * (m + 0.02), PAL.chalk, 1.6 * s + 0.5, { j: 0.15 });      // humming
  }
  for (let i = 0; i < (o.nose || 0); i++) { const px = x + r * (0.5 - i * 0.26), py = y + r * 0.56 - i * r * 0.1; oval(px, py, r * 0.13, r * 0.13, PAL.chalk, 1.3 * s + 0.4, { fill: PAL.pink, fa: 0.8, j: 0.2 }); }
  if (o.cap) { const p = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 + 0.62 * i / 8); p.push([x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08]); } fillPoly([...p, [x + r * 0.1, y - r * 0.62], [x - r * 0.75, y - r * 0.42]], PAL.pink, 0.85); line(p, PAL.chalk, 2 * s + 0.6, 0.3); oval(x - r * 0.42, y - r * 1.12, r * 0.09, r * 0.09, PAL.chalk, 1.5 * s + 0.4, { fill: PAL.chalk, fa: 0.9, j: 0.1 }); }
  if (o.napkin) { const nx = x + hx * r * 1.25, ny = y + hy * r * 1.25; const p = [[nx - r * 0.42, ny - r * 0.1], [nx + r * 0.36, ny - r * 0.3], [nx + r * 0.2, ny + r * 0.62], [nx - r * 0.42, ny - r * 0.1]]; fillPoly(p, PAL.chalk, 0.75); line(p, PAL.chalk, 1.4 * s + 0.4, 0.3); }
  if (o.boot) { const bs = r * (1.0 + 0.08 * o.boot); sprite('boot', x1 + r * 0.16, y1 - bs * 0.2, bs); }
}
// Little tildes drifting off her: the hum.
export function humMarks(x, y, r, t, n, calm) {
  for (let i = 0; i < n; i++) {
    const p = calm ? (i + 0.5) / n : ((t * 0.32 + i / n) % 1), px = x + r * 0.9 + p * r * 1.7 + Math.sin(i * 2.1) * r * 0.2, py = y - r * 0.7 - p * r * 1.5;
    const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.sin(p * Math.PI) * 0.95; seed(60 + i);
    const w = r * (0.2 + 0.14 * p);
    curve([[px - w, py], [px - w * 0.5, py - w * 0.6], [px, py], [px + w * 0.5, py + w * 0.6], [px + w, py]], i % 2 ? PAL.pink : PAL.chalk, 1.4 + r * 0.03, 0.1);
    g.globalAlpha = a0;
  }
}
export function turnip(x, y, r, stack, rosette) {
  seed(21);
  curve([[x - r * 0.3, y - r * 0.8], [x - r * 0.75, y - r * 1.45], [x - r * 0.1, y - r * 0.95]], PAL.chalk, 2, 0.3);
  curve([[x, y - r * 0.85], [x + r * 0.1, y - r * 1.7], [x + r * 0.25, y - r * 0.9]], PAL.chalk, 2, 0.3);
  curve([[x + r * 0.2, y - r * 0.8], [x + r * 0.9, y - r * 1.3], [x + r * 0.4, y - r * 0.75]], PAL.chalk, 2, 0.3);
  const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * 2 * i / 14, k = Math.sin(a) > 0 ? 1 + 0.35 * Math.pow(Math.sin(a), 3) : 1; p.push([x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.78 * k]); }
  fillPoly(p, PAL.pink, 0.7); line(p, PAL.chalk, 2, 0.4);
  oval(x - r * 0.28, y - r * 0.1, r * 0.08, r * 0.1, PAL.chalk, 1.4, { fill: PAL.chalk, fa: 1, j: 0.1 }); oval(x + r * 0.22, y - r * 0.1, r * 0.08, r * 0.1, PAL.chalk, 1.4, { fill: PAL.chalk, fa: 1, j: 0.1 });
  curve([[x - r * 0.2, y + r * 0.22], [x, y + r * 0.4], [x + r * 0.2, y + r * 0.22]], PAL.chalk, 1.6, 0.2);
  if (stack) { nest(x + r * 1.55, y + r * 0.62, 0, r * 0.62, r * 0.42, 1); nest(x + r * 1.5, y + r * 0.2, 0, r * 0.62, r * 0.42, 2); }
  if (rosette) { oval(x + r * 0.62, y + r * 0.5, r * 0.3, r * 0.3, PAL.chalk, 1.6, { fill: PAL.chalk, fa: 0.9, j: 0.3 }); line([[x + r * 0.5, y + r * 0.75], [x + r * 0.42, y + r * 1.2]], PAL.chalk, 2, 0.2); line([[x + r * 0.72, y + r * 0.75], [x + r * 0.84, y + r * 1.2]], PAL.chalk, 2, 0.2); label('1', x + r * 0.62, y + r * 0.52, { size: r * 0.42, color: PAL.board }); }
}
export function mab(x, y, size) {
  sprite('snail', x, y, size);
  seed(31);
  curve([[x - size * 0.42, y - size * 0.02], [x - size * 0.3, y - size * 0.5], [x - size * 0.02, y - size * 0.12]], PAL.pink, size * 0.05 + 0.6, 0.2);   // the band
  oval(x - size * 0.42, y + size * 0.02, size * 0.11, size * 0.13, PAL.chalk, 1.2, { fill: PAL.pink, fa: 0.95, j: 0.2 });
  oval(x - size * 0.03, y - size * 0.1, size * 0.1, size * 0.12, PAL.chalk, 1.2, { fill: PAL.pink, fa: 0.95, j: 0.2 });
}

// ---------- layout ----------
export function layoutOf(W, H, narrow) {
  if (narrow) {
    const tile = 30, mx = W - tile * E.COLS - 5, my = Math.round((H - tile * E.ROWS) / 2);
    return { W, H, narrow, tile, mx, my, sw: mx - 4, u: 14, nestH: 12.5, bowlX: 80, bowlY: H - 44, tx: 30, ty: 46, tr: 19, half: 50, lad: 41, mab: [123, 84, 22], tower: { x: 17, y: H - 22, w: 11, h: 28 }, kettle: { x: 42, y: H - 8, dx: 12.5, size: 14, row: 8 }, lab: 12 };
  }
  const tile = 54, mx = W - tile * E.COLS - 10, my = Math.round((H - tile * E.ROWS) / 2);
  return { W, H, narrow, tile, mx, my, sw: mx - 10, u: 27, nestH: 23, bowlX: 190, bowlY: H - 92, tx: 66, ty: 150, tr: 38, half: 104, lad: 88, mab: [48, H - 47, 44], tower: { x: 335, y: H - 46, w: 20, h: 58 }, kettle: { x: 32, y: H - 20, dx: 34, size: 32, row: 8 }, lab: 15 };
}
export const tileAt = (L, px, py) => { const x = Math.floor((px - L.mx) / L.tile), y = Math.floor((py - L.my) / L.tile); return E.at(x, y) ? [x, y] : null; };
const hoverY = (L, n) => Math.min(L.bowlY - (n + 1) * L.nestH - L.nestH * 1.9, L.bowlY - L.nestH * 3.4);
export const swingY = hoverY;

// ---------- the map ----------
// v: { rev, noodles, pennies, cost(x,y), reach(x,y), squint, at, tier, one, ended, cursor }
export function paintMap(L, v) {
  const T = L.tile, has = (x, y) => !!v.rev[E.key(x, y)];
  for (let y = 0; y < E.ROWS; y++) for (let x = 0; x < E.COLS; x++) {
    const c = E.at(x, y), px = L.mx + x * T, py = L.my + y * T, cx = px + T / 2, cy = py + T / 2;
    seed(200 + y * 13 + x);
    if (c === '~') { g.globalAlpha = 0.9; waves(px, py, T, y !== 4, true); g.globalAlpha = 1; continue; }
    const open = has(x, y), reach = !open && v.reach(x, y), toll = E.tollOf(x, y);
    if (!open) {
      // the smudge: somebody's sleeve went through here
      const a0 = g.globalAlpha;
      g.globalAlpha = reach ? 0.3 : 0.5; fillPoly([[px + 1, py + 1], [px + T - 1, py + 1], [px + T - 1, py + T - 1], [px + 1, py + T - 1]], PAL.dim, 1);
      g.globalAlpha = reach ? 0.25 : 0.42;
      for (let i = 0; i < 3; i++) { const yy = py + T * (0.2 + R() * 0.6); curve([[px + 2, yy + J(T * 0.1)], [cx, yy + J(T * 0.18)], [px + T - 2, yy + J(T * 0.1)]], PAL.dim, T * 0.3, 0.5); }
      g.globalAlpha = a0;
      if (c === 'F') { sprite('tent', cx, cy, T * 0.78, reach ? 0.9 : 0.6); if (!reach) continue; }
      if (c === '=' && !reach) { bridge(px, py, T, 0.55, y !== 4); continue; }
      if (!reach) continue;
      const can = toll ? v.pennies >= toll : v.noodles >= v.cost(x, y);
      if (c === '=') bridge(px, py, T, 0.8, y !== 4);
      else if (v.squint && c !== 'F') icon(c, x, y, cx, cy - T * 0.1, T * 0.8, 0.5, v);
      g.setLineDash([T * 0.12, T * 0.1]); rect(px + 2.5, py + 2.5, T - 5, T - 5, can ? PAL.chalk : PAL.pink, can ? 2 : 1.3, { j: 0.3 }); g.setLineDash([]);
      label(toll ? `${toll}p` : String(v.cost(x, y)), cx, c === 'F' || c === '=' || (v.squint && c !== '.') ? py + T * 0.78 : cy, { size: L.lab, color: can ? PAL.chalk : PAL.pink, back: true, weight: can ? 700 : 400 });
      continue;
    }
    g.globalAlpha = 0.5; rect(px + 1.5, py + 1.5, T - 3, T - 3, PAL.dim, 1.1, { j: 0.5 }); g.globalAlpha = 1;
    if (c === '=') bridge(px, py, T, 1, y !== 4);
    else icon(c, x, y, cx, cy, T, 1, v);
  }
  // where Tilda has got to
  if (v.at && !v.ended) { const px = L.mx + v.at[0] * T + T * 0.76, py = L.my + v.at[1] * T + T * 0.24; seed(5); oval(px, py, T * 0.13, T * 0.13, PAL.chalk, 1.6, { fill: PAL.board, fa: 1, j: 0.2 }); line([[px + T * 0.07, py + T * 0.11], [px + T * 0.17, py + T * 0.27]], PAL.pink, 2.4, 0.2); }
  if (v.cursor) { const px = L.mx + v.cursor[0] * T, py = L.my + v.cursor[1] * T; g.strokeStyle = PAL.chalk; g.lineWidth = 2.5; g.strokeRect(px + 1, py + 1, T - 2, T - 2); }
}
// The river runs across the board in row 4 and down it in column 4; `down` turns everything a quarter.
function waves(px, py, T, down, pink) {
  for (let i = 0; i < 3; i++) { const o = T * (0.25 + i * 0.25), pts = []; for (let k = 0; k <= 4; k++) { const a = T * k / 4, b = o + (k % 2 ? -T * 0.07 : T * 0.07); pts.push(down ? [px + b, py + a] : [px + a, py + b]); } curve(pts, pink && i === 1 ? PAL.pink : PAL.dim, T * 0.06 + 1, 0.4); }
}
function bridge(px, py, T, alpha, down) {
  const a0 = g.globalAlpha; g.globalAlpha = a0 * alpha;
  waves(px, py, T, down, false);
  const P = (a, b) => (down ? [px + b * T, py + a * T] : [px + a * T, py + b * T]);
  line([P(0.3, 0.04), P(0.3, 0.96)], PAL.chalk, 2, 0.4); line([P(0.7, 0.04), P(0.7, 0.96)], PAL.chalk, 2, 0.4);
  for (let i = 0; i < 4; i++) line([P(0.3, 0.14 + i * 0.24), P(0.7, 0.14 + i * 0.24)], PAL.chalk, 1.6, 0.4);
  g.globalAlpha = a0;
}
function icon(c, x, y, cx, cy, T, alpha, v) {
  const a0 = g.globalAlpha; g.globalAlpha = a0 * alpha;
  const sk = E.springKind(x, y);
  if (sk > 0) { nest(cx, cy + T * 0.08, sk, T * 0.3 / E.KINDS[sk].w, T * 0.34, sk); curve([[cx - T * 0.12, cy - T * 0.2], [cx - T * 0.06, cy - T * 0.34], [cx - T * 0.14, cy - T * 0.42]], PAL.dim, 1.6, 0.2); curve([[cx + T * 0.1, cy - T * 0.2], [cx + T * 0.16, cy - T * 0.32], [cx + T * 0.08, cy - T * 0.42]], PAL.dim, 1.6, 0.2); }
  else if (c === '.') { g.globalAlpha *= 0.7; for (let i = 0; i < 2; i++) { const gx = cx + J(T * 0.26), gy = cy + J(T * 0.22); line([[gx - T * 0.07, gy - T * 0.1], [gx, gy + T * 0.04], [gx + T * 0.07, gy - T * 0.1]], PAL.dim, 1.6, 0.3); } }
  else if (c === '^') { curve([[cx - T * 0.36, cy + T * 0.2], [cx - T * 0.14, cy - T * 0.34], [cx + T * 0.06, cy + T * 0.2]], PAL.chalk, 1.8, 0.4); curve([[cx - T * 0.04, cy + T * 0.2], [cx + T * 0.18, cy - T * 0.16], [cx + T * 0.38, cy + T * 0.2]], PAL.pink, 1.8, 0.4); }
  else if (c === 'H') { oval(cx, cy - T * 0.02, T * 0.28, T * 0.24, PAL.chalk, 2, { a0: 0, a1: Math.PI, j: 0.3 }); line([[cx - T * 0.3, cy - T * 0.02], [cx + T * 0.3, cy - T * 0.02]], PAL.chalk, 2, 0.3); }
  else if (c === 'K') sprite('kettle', cx, cy, T * 0.74);
  else if (c === 'C') sprite('boot', cx, cy, T * 0.74);
  else if (c === 'I') sprite('inn', cx, cy, T * 0.8);
  else if (c === 'T') { turnip(cx - T * 0.14, cy + T * 0.08, T * 0.24, true, v.ended); if (v.one.card) { rect(cx + T * 0.1, cy - T * 0.42, T * 0.26, T * 0.2, PAL.chalk, 1.3, { fill: PAL.chalk, fa: 0.8, j: 0.2 }); label('♥', cx + T * 0.23, cy - T * 0.31, { size: T * 0.2, color: PAL.pink }); } }
  else if (c === 'F') { sprite('tent', cx, cy, T * 0.8); }
  g.globalAlpha = a0;
}

// ---------- the bowl side ----------
// Everything that doesn't move. v: { lv, one, tier, ended, kinds }
export function paintProps(L, v) {
  const s = L.u / 27, bx = L.bowlX, by = L.bowlY, lvl = id => v.lv[id] || 0;
  const tiltPx = [7, 4.4, 1.8][lvl('wedge')] * s, half = L.half, floorY = by + (L.narrow ? 30 : 62);
  seed(300);
  line([[4, floorY], [L.sw, floorY]], PAL.dim, 2, 0.8);
  // five-second rule: a rug with the rule on it
  if (v.one.floor) { oval(bx, floorY + 2 * s, half * 0.92, 5 * s + 2, PAL.pink, 1.6, { fill: PAL.dim, fa: 0.6, j: 0.4 }); label('5 s', bx + half * 0.62, floorY + 3 * s, { size: 9 + 4 * s, color: PAL.pink }); }
  // the table, built to match her: it leans left
  const ty = by + 10 * s, lx = bx - half, rx = bx + half;
  line([[lx, ty + tiltPx], [rx, ty - tiltPx]], PAL.chalk, 3 * s + 1, 0.5);
  line([[lx + 8 * s, ty + tiltPx], [lx + 8 * s, floorY - lvl('wedge') * 3 * s]], PAL.chalk, 2.4 * s + 0.8, 0.5); line([[rx - 8 * s, ty - tiltPx], [rx - 8 * s, floorY]], PAL.chalk, 2.4 * s + 0.8, 0.5);
  for (let i = 0; i < lvl('wedge'); i++) rect(lx - 2 * s, floorY - (i + 1) * 3 * s, 20 * s, 3 * s, PAL.pink, 1.3, { fill: PAL.pink, fa: 0.8, j: 0.2 });
  // table manners: a cloth, one scallop a lesson
  const m = lvl('manners');
  for (let i = 0; i < m; i++) { const w = half * 2 / 6, x0 = lx + (6 - m) * w / 2 + i * w, yy = ty + tiltPx - (2 * tiltPx) * ((x0 - lx) / (half * 2)); oval(x0 + w / 2, yy + 2, w / 2, 9 * s + 1, PAL.pink, 1.6, { a0: 0, a1: Math.PI, fill: PAL.pink, fa: 0.55, j: 0.3 }); }
  // the bowl
  const bw = E.bowlHalf({ lv: v.lv }) * L.u * 1.25;
  oval(bx, by - 8 * s, bw, 17 * s, PAL.chalk, 3 * s + 1, { a0: 0, a1: Math.PI, fill: PAL.dim, fa: 0.75, j: 0.4 });
  line([[bx - bw - 3 * s, by - 8 * s], [bx + bw + 3 * s, by - 8 * s]], PAL.chalk, 3 * s + 1, 0.4);
  if (v.one.fork) { const fx = bx - bw - 10 * s, fy = by - 4 * s; line([[fx + 6 * s, floorY > 0 ? ty : ty], [fx - 2 * s, fy - 34 * s]], PAL.chalk, 2 * s + 0.6, 0.3); for (let i = -1; i <= 1; i++) line([[fx - 2 * s + i * 3.4 * s, fy - 34 * s], [fx - 4 * s + i * 3.4 * s, fy - 48 * s]], PAL.chalk, 1.3 * s + 0.5, 0.2); }
  // the stepladder, and as high as it goes
  const top = by - E.maxHeight({ lv: v.lv }) * L.nestH - 6 * s, ladX = bx + L.lad;
  line([[ladX - 6 * s, ty - tiltPx], [ladX - 3 * s, top]], PAL.pink, 2 * s + 0.6, 0.4); line([[ladX + 8 * s, ty - tiltPx], [ladX + 5 * s, top]], PAL.pink, 2 * s + 0.6, 0.4);
  for (let yy = ty - 10 * s; yy > top + 2; yy -= L.nestH) line([[ladX - 5.5 * s, yy], [ladX + 7.5 * s, yy]], PAL.pink, 1.6 * s + 0.5, 0.3);
  g.setLineDash([3, 6]); g.globalAlpha = 0.7; line([[bx - half * 0.8, top], [ladX + 8 * s, top]], PAL.dim, 1.4, 0.2); g.setLineDash([]); g.globalAlpha = 1;
  // kettles, humming along
  for (let i = 0; i < lvl('kettle'); i++) sprite('kettle', L.kettle.x + i * L.kettle.dx, L.kettle.y, L.kettle.size);
  // Mab, next door
  if (v.one.muffs) { if (L.narrow) line([[L.mab[0] - 15, L.mab[1] + 11], [L.mab[0] + 15, L.mab[1] + 11]], PAL.dim, 2, 0.3); mab(...L.mab); }
  // the entry form, pinned up
  if (v.one.form) { const fx = L.narrow ? L.sw - 36 : L.sw - 74, fy = L.narrow ? 8 : 16, fw = L.narrow ? 32 : 58, fh = L.narrow ? 40 : 70; seed(310); rect(fx, fy, fw, fh, PAL.chalk, 1.6, { fill: PAL.chalk, fa: 0.16, j: 0.4 }); label('RULES', fx + fw / 2, fy + fh * 0.16, { size: L.narrow ? 8 : 13, color: PAL.chalk, font: 'Fredericka the Great' }); for (let i = 0; i < 3; i++) { line([[fx + fw * 0.14, fy + fh * (0.38 + i * 0.2)], [fx + fw * 0.86, fy + fh * (0.38 + i * 0.2)]], i === 2 ? PAL.pink : PAL.dim, i === 2 ? 2 : 1.4, 0.4); } oval(fx + fw / 2, fy + 1, 2.2, 2.2, PAL.pink, 1.4, { fill: PAL.pink, fa: 1, j: 0.1 }); }
  // the Entry: a tier of every noodle in the kingdom (and, after, what is left of it)
  const tw = L.tower;
  if (v.tier > 0 || v.one.sign || v.ended) {
    seed(320); line([[tw.x - tw.w * 1.3, tw.y], [tw.x + tw.w * 1.3, tw.y]], PAL.chalk, 2.2, 0.3);
    if (v.ended && !v.eating) { for (let i = 0; i < 5; i++) line([[tw.x + J(tw.w), tw.y - 3 - R() * 4], [tw.x + J(tw.w), tw.y - 2 - R() * 5]], i % 2 ? PAL.pink : PAL.chalk, 1.6, 0.3); }
    else for (let i = 0; i < (v.eating ? v.eatLeft : v.tier); i++) for (let j = 0; j < 2; j++) nest(tw.x + (j ? 1.5 : -1.5), tw.y - (i + 0.25 + j * 0.5) * tw.h, i, tw.w * (1.25 - i * 0.06) / E.KINDS[i].w, tw.h * 0.52, 50 + i * 2 + j);
    if (v.one.sign) {
      seed(330);
      if (L.narrow) { rect(tw.x - 14, tw.y + 4, 36, 11, PAL.chalk, 1.3, { fill: PAL.board, fa: 1, j: 0.3 }); label('DO NOT EAT', tw.x + 4, tw.y + 9.5, { size: 6.5, color: PAL.chalk }); }
      else { const sx = tw.x - 24, sy = tw.y + 5; rect(sx, sy, 48, 30, PAL.chalk, 1.6, { fill: PAL.board, fa: 1, j: 0.4 }); label('DO NOT', sx + 24, sy + 9, { size: 11, color: PAL.chalk }); label('EAT', sx + 24, sy + 21, { size: 12, color: PAL.pink, weight: 700 }); }
    }
  }
  if (v.ended && !v.eating) turnip(bx - (L.narrow ? 24 : 46), floorY - (L.narrow ? 11 : 21), L.narrow ? 11 : 21, true, true);
}
// The lean of the pile, on a little rule under the table.
export function paintLean(L, lean, limit, tiltNow) {
  const y = L.bowlY + (L.narrow ? 21 : 40), half = L.half * 0.8, x = L.bowlX;
  seed(340); line([[x - half, y], [x + half, y]], PAL.dim, 2, 0.2);
  line([[x - half, y - 4], [x - half, y + 4]], PAL.pink, 2.4, 0.2); line([[x + half, y - 4], [x + half, y + 4]], PAL.pink, 2.4, 0.2);
  line([[x, y - 3], [x, y + 3]], PAL.dim, 1.6, 0.1);
  const k = Math.max(-1.08, Math.min(1.08, lean / limit)), hot = Math.abs(k) > 0.7;
  oval(x + k * half, y, hot ? 5 : 4, hot ? 5 : 4, hot ? PAL.pink : PAL.chalk, 2, { fill: hot ? PAL.pink : PAL.chalk, fa: 1, j: 0.2 });
  if (!L.narrow) label(hot ? 'leaning!' : 'lean', x - half - 8, y, { size: 12, color: hot ? PAL.pink : PAL.dim, align: 'right' });
}
export function paintPile(L, stack, angle, alpha = 1) {
  g.save(); g.translate(L.bowlX, L.bowlY - 6); g.rotate(angle); g.translate(-L.bowlX, -(L.bowlY - 6));
  stack.forEach((n, i) => nest(L.bowlX + n.x * L.u, L.bowlY - 8 * (L.u / 27) - (i + 0.5) * L.nestH, n.k, L.u, L.nestH * 1.05, i, alpha));
  g.restore();
}
