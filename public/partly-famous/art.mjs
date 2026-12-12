// Partly Famous: everything drawn. Embroidery on dark cloth in the Fading 16 palette.
// Sprites are "patches": a shape filled with satin-stitch thread lines and edged with a dark outline.
// Fetched SVGs (art/) are used as shapes only and restitched here; the characters are drawn by hand.
import * as Sp from '/shared/kit/sprites.mjs';
import { KINDS, KIND_IDS, UP, MAX_CHANNELS } from './economy.mjs';

export const PAL = {
  cream: '#ddcf99', tan: '#cca87b', terra: '#b97a60', brick: '#9c524e', plum: '#774251', dark: '#4b3d44',
  slate: '#4e5463', teal: '#5b7d73', sage: '#8e9f7d', taupe: '#645355', mauve: '#8c7c79', greige: '#a99c8d',
  olive: '#7d7b62', mustard: '#aaa25d', brown: '#846d59', ochre: '#a88a5e',
};
export const KIND_COLOR = { fang: PAL.cream, molar: PAL.tan, tusk: PAL.greige, gold: PAL.mustard, denture: PAL.terra, wisdom: PAL.sage, form: PAL.cream };
const K = 2;   // sprites are made at twice their drawn size

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

// A canvas the size of `mask`, covered in thread: the base colour with alternating darker and lighter lines.
function thread(mask, fill, angle, gap) {
  const c = Sp.canvas(mask.width, mask.height), x = c.getContext('2d');
  x.fillStyle = fill; x.fillRect(0, 0, c.width, c.height);
  x.translate(c.width / 2, c.height / 2); x.rotate(angle);
  const R = Math.hypot(c.width, c.height);
  x.lineWidth = K * 0.8;
  for (let y = -R, i = 0; y < R; y += gap * K, i++) {
    x.strokeStyle = i % 2 ? mix(fill, PAL.dark, 0.26) : mix(fill, '#ffffff', 0.2);
    x.beginPath(); x.moveTo(-R, y); x.lineTo(R, y); x.stroke();
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0);
  return c;
}
function finish(mask, { fill, angle = 0.7, gap = 2, line = PAL.dark, lw = 1 }) {
  const t = thread(mask, fill, angle, gap);
  if (!line) return t;
  const o = Sp.canvas(mask.width, mask.height), ox = o.getContext('2d');
  const sil = Sp.silhouette(mask, line), r = lw * K;
  for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (dx * dx + dy * dy <= r * r + 1) ox.drawImage(sil, dx, dy);
  ox.drawImage(t, 0, 0);
  return o;
}
// patch(w, h, ctx => draw the shape in black, opts): one stitched shape.
export function patch(w, h, draw, opts) {
  const m = Sp.canvas(w * K, h * K), mx = m.getContext('2d');
  mx.scale(K, K); mx.fillStyle = '#000'; mx.strokeStyle = '#000'; mx.lineCap = 'round'; mx.lineJoin = 'round';
  draw(mx);
  return finish(m, opts);
}
// A fetched SVG as a stitched patch, `size` wide inside a w x h box.
async function svgPatch(name, w, h, size, opts, { dx = 0, dy = 0, flip = false } = {}) {
  const svg = Sp.recolor(await Sp.loadSvg(`art/${name}.svg`), '#000');
  const shape = await Sp.svgToCanvas(svg, size * K);
  const m = Sp.canvas(w * K, h * K), mx = m.getContext('2d');
  if (flip) { mx.translate(m.width, 0); mx.scale(-1, 1); }
  mx.drawImage(shape, (m.width - shape.width) / 2 + dx * K, (m.height - shape.height) / 2 + dy * K);
  return finish(m, opts);
}
const stack = (...layers) => Sp.layer(...layers);

const S = {};   // name -> canvas
export const sprite = name => S[name];
const reg = (name, c) => (S[name] = Sp.register(name, c));
const circle = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };

export async function makeSprites() {
  // ---- things in the mail tray (40 x 44 each) ----
  // Fang: one long canine with a chipped tip.
  reg('fang', stack(
    patch(40, 44, x => { x.beginPath(); x.moveTo(10, 5); x.quadraticCurveTo(20, 1, 30, 5); x.quadraticCurveTo(31, 22, 22, 40); x.lineTo(19, 33); x.lineTo(16, 38); x.quadraticCurveTo(9, 22, 10, 5); x.fill(); }, { fill: PAL.cream, angle: 1.4 }),
    patch(40, 44, x => { x.lineWidth = 1.6; x.beginPath(); x.moveTo(15, 30); x.lineTo(19, 26); x.lineTo(21, 31); x.lineTo(25, 27); x.stroke(); }, { fill: PAL.brick, line: null }),
  ));
  // Molar: the fetched tooth shape with a cavity.
  reg('molar', stack(
    await svgPatch('mdi--tooth', 40, 44, 36, { fill: PAL.tan, angle: 0.3 }),
    patch(40, 44, x => circle(x, 21, 15, 4.2), { fill: PAL.plum, line: null }),
  ));
  // Tusk: the fetched ivory tusks, cracked.
  reg('tusk', stack(
    await svgPatch('game-icons--ivory-tusks', 40, 44, 38, { fill: PAL.greige, angle: 2.2 }),
    patch(40, 44, x => { x.lineWidth = 1.5; x.beginPath(); x.moveTo(8, 20); x.lineTo(13, 23); x.lineTo(10, 27); x.stroke(); x.beginPath(); x.moveTo(31, 20); x.lineTo(27, 24); x.lineTo(30, 28); x.stroke(); }, { fill: PAL.plum, line: null }),
  ));
  // Gold tooth: the tooth shape in gold thread, with a dent.
  reg('gold', stack(
    await svgPatch('mdi--tooth', 40, 44, 34, { fill: PAL.mustard, angle: 1.1 }),
    patch(40, 44, x => { x.lineWidth = 1.6; x.beginPath(); x.moveTo(14, 13); x.lineTo(20, 17); x.lineTo(26, 12); x.stroke(); }, { fill: PAL.brown, line: null }),
    patch(40, 44, x => { x.lineWidth = 1.4; x.beginPath(); x.moveTo(29, 6); x.lineTo(29, 12); x.moveTo(26, 9); x.lineTo(32, 9); x.stroke(); }, { fill: PAL.cream, line: null }),
  ));
  // Dentures: a gum arc with a gap in the teeth.
  reg('denture', stack(
    patch(40, 44, x => { x.lineWidth = 11; x.beginPath(); x.arc(20, 30, 13, Math.PI, 0); x.stroke(); }, { fill: PAL.terra, angle: 0 }),
    patch(40, 44, x => { for (const [a, b] of [[4, 28], [10, 30], [24, 30], [30, 28]]) rr(x, a, b, 5.5, 9, 2); }, { fill: PAL.cream, angle: 1.57, lw: 0.5 }),
  ));
  // Wisdom tooth: the tooth shape in sage, wearing reading glasses.
  reg('wisdom', stack(
    await svgPatch('mdi--tooth', 40, 44, 36, { fill: PAL.sage, angle: 2.6 }),
    patch(40, 44, x => { x.lineWidth = 1.5; x.beginPath(); x.arc(15, 14, 4, 0, 7); x.stroke(); x.beginPath(); x.arc(26, 14, 4, 0, 7); x.stroke(); x.beginPath(); x.moveTo(19, 14); x.lineTo(22, 14); x.stroke(); }, { fill: PAL.dark, line: null }),
    patch(40, 44, x => { x.lineWidth = 1.4; x.beginPath(); x.moveTo(17, 25); x.lineTo(21, 22); x.lineTo(24, 26); x.stroke(); }, { fill: PAL.plum, line: null }),
  ));
  const paper = (mark, color) => stack(
    patch(40, 44, x => { x.beginPath(); x.moveTo(8, 5); x.lineTo(27, 5); x.lineTo(33, 11); x.lineTo(33, 40); x.lineTo(8, 40); x.closePath(); x.fill(); }, { fill: PAL.cream, angle: 0 , gap: 3 }),
    patch(40, 44, x => { x.lineWidth = 1.3; for (let y = 14; y < 26; y += 4) { x.beginPath(); x.moveTo(12, y); x.lineTo(29, y); x.stroke(); } }, { fill: PAL.slate, line: null }),
    patch(40, 44, mark, { fill: color, line: null }),
  );
  // Warranty card: paper with a seal. Refund claim: paper with a cross.
  reg('form', paper(x => circle(x, 26, 32, 4), PAL.teal));
  reg('claim', paper(x => { x.lineWidth = 2.6; x.beginPath(); x.moveTo(14, 27); x.lineTo(27, 37); x.moveTo(27, 27); x.lineTo(14, 37); x.stroke(); }, PAL.brick));
  // A mended tooth, for the pop out of a kiln tray.
  reg('fixed', stack(
    await svgPatch('mdi--tooth', 40, 44, 30, { fill: '#f1e8c4', angle: 0.9, line: PAL.mustard }),
  ));

  // ---- the cast ----
  // Wendell, a cloud who feels terrible about all this.
  reg('wendell', patch(210, 112, x => { circle(x, 52, 66, 32); circle(x, 92, 44, 38); circle(x, 140, 48, 34); circle(x, 168, 70, 28); rr(x, 40, 62, 132, 38, 18); }, { fill: PAL.greige, angle: 0.15, gap: 2.6 }));
  // Ray, a sun. Only seen whole at the very end.
  reg('ray', patch(120, 120, x => circle(x, 60, 60, 54), { fill: PAL.mustard, angle: 0.8, gap: 2.4, line: PAL.ochre }));
  // A Drip: one of Wendell's raindrop clerks.
  const dripBody = patch(26, 34, x => { x.beginPath(); x.moveTo(13, 2); x.quadraticCurveTo(24, 16, 22, 23); x.arc(13, 22, 9, 0, Math.PI); x.quadraticCurveTo(2, 16, 13, 2); x.fill(); }, { fill: PAL.sage, angle: 1.2 });
  const dripFace = patch(26, 34, x => { circle(x, 9.5, 21, 1.6); circle(x, 16.5, 21, 1.6); }, { fill: PAL.dark, line: null });
  reg('drip', stack(dripBody, dripFace));
  const boots = await svgPatch('ph--boot-fill', 26, 34, 11, { fill: PAL.brick, lw: 0.5 }, { dx: -4, dy: 12.5 });
  const boots2 = await svgPatch('ph--boot-fill', 26, 34, 11, { fill: PAL.brick, lw: 0.5 }, { dx: -4, dy: 12.5, flip: true });
  reg('drip-galoshes', stack(dripBody, dripFace, boots, boots2));

  // ---- props ----
  reg('shades', await svgPatch('mdi--sunglasses', 70, 34, 66, { fill: PAL.dark, angle: 0.4, line: PAL.cream, lw: 0.5 }));
  reg('headset', await svgPatch('mdi--headset', 22, 22, 20, { fill: PAL.tan, angle: 1 }));
  reg('mint', await svgPatch('mdi--leaf', 20, 20, 18, { fill: PAL.teal, angle: 2.3, line: PAL.dark, lw: 0.5 }));
  reg('rocket', await svgPatch('game-icons--firework-rocket', 44, 44, 40, { fill: PAL.brick, angle: 0.8 }));
  reg('fangs', await svgPatch('game-icons--fangs', 30, 30, 28, { fill: PAL.cream, angle: 1.3 }));
  // Framed fan letter.
  reg('letter', stack(
    patch(46, 54, x => rr(x, 3, 3, 40, 48, 3), { fill: PAL.brown, angle: 0.78 }),
    patch(46, 54, x => rr(x, 8, 8, 30, 38, 1), { fill: PAL.cream, angle: 0, gap: 3, lw: 0.5 }),
    patch(46, 54, x => { x.lineWidth = 1.2; for (let y = 15; y < 32; y += 4) { x.beginPath(); x.moveTo(12, y); x.lineTo(34, y); x.stroke(); } }, { fill: PAL.slate, line: null }),
    patch(46, 54, x => { circle(x, 26.5, 37.5, 2.6); circle(x, 31, 37.5, 2.6); x.beginPath(); x.moveTo(24, 38.5); x.lineTo(28.8, 44); x.lineTo(33.5, 38.5); x.fill(); }, { fill: PAL.brick, line: null }),
  ));
  // Wind-up chattering teeth: two jaws and a key.
  const jaw = (y, flip) => stack(
    patch(44, 22, x => rr(x, 4, flip ? 3 : 9, 30, 10, 5), { fill: PAL.brick, angle: 0 }),
    patch(44, 22, x => { for (let i = 0; i < 5; i++) rr(x, 6 + i * 5.4, flip ? 11 : 3, 4.6, 7, 1.5); }, { fill: PAL.cream, angle: 1.57, lw: 0.5 }),
  );
  reg('chatter-top', jaw(0, true));
  reg('chatter-bottom', jaw(0, false));
  reg('chatter-key', patch(18, 18, x => { x.lineWidth = 2.4; x.beginPath(); x.moveTo(1, 9); x.lineTo(8, 9); x.stroke(); x.beginPath(); x.arc(12, 9, 4, 0, 7); x.stroke(); }, { fill: PAL.mustard, lw: 0.5 }));
  // House accordion: two ends and the bellows.
  reg('accordion', stack(
    patch(64, 50, x => { for (let i = 0; i < 6; i++) rr(x, 19 + i * 4.6, 8, 3.6, 34, 1); }, { fill: PAL.cream, angle: 1.57, lw: 0.5 }),
    patch(64, 50, x => { rr(x, 4, 5, 15, 40, 3); rr(x, 46, 5, 15, 40, 3); }, { fill: PAL.brick, angle: 0.5 }),
    patch(64, 50, x => { for (let i = 0; i < 5; i++) circle(x, 53.5, 12 + i * 6.5, 1.8); for (let i = 0; i < 4; i++) rr(x, 8, 11 + i * 7.5, 7, 4.5, 1); }, { fill: PAL.cream, line: null }),
  ));
  // Golden thimble.
  reg('thimble', stack(
    patch(26, 30, x => { x.beginPath(); x.moveTo(6, 26); x.lineTo(8, 9); x.quadraticCurveTo(13, 1, 18, 9); x.lineTo(20, 26); x.closePath(); x.fill(); rr(x, 3, 23, 20, 5, 2); }, { fill: PAL.mustard, angle: 0 }),
    patch(26, 30, x => { for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) circle(x, 10 + i * 3 + (r % 2), 10 + r * 4, 0.9); }, { fill: PAL.brown, line: null }),
  ));
  // A television set, off and on: one per channel.
  const tv = on => stack(
    patch(24, 24, x => { x.lineWidth = 1.4; x.beginPath(); x.moveTo(8, 2); x.lineTo(12, 8); x.lineTo(17, 1); x.stroke(); rr(x, 2, 8, 20, 14, 3); }, { fill: PAL.brown, angle: 0.5 }),
    patch(24, 24, x => rr(x, 5, 10.5, 11, 9, 2), { fill: on ? PAL.mustard : PAL.taupe, angle: 0, line: null }),
    patch(24, 24, x => { circle(x, 19, 12.5, 1); circle(x, 19, 16.5, 1); }, { fill: PAL.cream, line: null }),
  );
  reg('tv-off', tv(false)); reg('tv-on', tv(true));
  // The discretion sticker.
  reg('sticker', stack(
    patch(34, 34, x => circle(x, 17, 17, 14), { fill: PAL.brick, angle: 0.4, line: PAL.cream, lw: 0.5 }),
    patch(34, 34, x => { x.lineWidth = 2.6; x.beginPath(); x.moveTo(17, 8); x.lineTo(17, 19); x.stroke(); circle(x, 17, 24.5, 1.8); }, { fill: PAL.cream, line: null }),
  ));
  // Fine print: a contract scroll.
  reg('scroll', stack(
    patch(34, 60, x => { rr(x, 5, 6, 24, 50, 2); rr(x, 2, 2, 30, 7, 3.5); rr(x, 2, 52, 30, 7, 3.5); }, { fill: PAL.cream, angle: 0, gap: 3 }),
    patch(34, 60, x => { x.lineWidth = 0.8; for (let y = 13; y < 36; y += 2.4) { x.beginPath(); x.moveTo(8, y); x.lineTo(26, y); x.stroke(); } }, { fill: PAL.slate, line: null }),
  ));
  reg('seal', patch(10, 10, x => circle(x, 5, 5, 3.4), { fill: PAL.brick, lw: 0.5 }));
  // Kiln trays: one per line, and the filing box.
  for (const k of [...KIND_IDS, 'form']) {
    reg('tray-' + k, stack(
      patch(96, 60, x => rr(x, 3, 3, 90, 54, 9), { fill: mix(KIND_COLOR[k], PAL.dark, 0.55), angle: 0.78, gap: 2.6 }),
      patch(96, 60, x => rr(x, 10, 10, 76, 40, 5), { fill: k === 'form' ? PAL.taupe : PAL.dark, angle: 0, gap: 3, line: null }),
    ));
  }
}

// ---- drawing ----
const draw = (ctx, name, x, y, s = 1, rot = 0, alpha = 1) => {
  const c = S[name]; if (!c) return;
  const w = c.width / K * s, h = c.height / K * s;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore();
};
export { draw as drawSprite };
// Stitched text: a dark under-stitch, then the thread colour.
export function label(ctx, text, x, y, { size = 15, color = PAL.cream, align = 'center', shadow = PAL.dark } = {}) {
  ctx.font = `${size}px "Jersey 15", ui-monospace, monospace`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(text, x + 1, y + 1); }
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
const dash = (ctx, color, w = 1.6, pat = [5, 3]) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(pat); ctx.lineCap = 'round'; };

let cloth = null;
// The cloth: slate linen with a faint weave, a few french-knot stars and a cross-stitch border.
export function paintCloth(ctx, W, H) {
  if (!cloth || cloth.w !== W || cloth.h !== H) {
    const c = Sp.canvas(W * K, H * K), x = c.getContext('2d'); x.scale(K, K);
    x.fillStyle = PAL.slate; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.1; x.lineWidth = 1;
    for (let i = 0; i < W; i += 3) { x.strokeStyle = i % 6 ? PAL.dark : PAL.greige; x.beginPath(); x.moveTo(i + 0.5, 0); x.lineTo(i + 0.5, H); x.stroke(); }
    for (let j = 0; j < H; j += 3) { x.strokeStyle = j % 6 ? PAL.greige : PAL.dark; x.beginPath(); x.moveTo(0, j + 0.5); x.lineTo(W, j + 0.5); x.stroke(); }
    x.globalAlpha = 1;
    // border of little crosses
    x.lineWidth = 1.5; x.lineCap = 'round';
    const cross = (cx, cy, col) => { x.strokeStyle = col; x.beginPath(); x.moveTo(cx - 3, cy - 3); x.lineTo(cx + 3, cy + 3); x.moveTo(cx + 3, cy - 3); x.lineTo(cx - 3, cy + 3); x.stroke(); };
    const nx = Math.floor((W - 16) / 12), ny = Math.floor((H - 16) / 12);
    for (let i = 0; i <= nx; i++) { const px = 8 + i * (W - 16) / nx, col = i % 3 ? PAL.mustard : PAL.brick; cross(px, 8, col); cross(px, H - 8, col); }
    for (let j = 1; j < ny; j++) { const py = 8 + j * (H - 16) / ny, col = j % 3 ? PAL.mustard : PAL.brick; cross(8, py, col); cross(W - 8, py, col); }
    cloth = { w: W, h: H, c };
  }
  ctx.drawImage(cloth.c, 0, 0, W, H);
}

const STARS = Array.from({ length: 34 }, (_, i) => [(i * 137.5) % 740 + 10, 20 + (i * 71.3) % 120, i % 5 === 0]);

// The studio: a 760 x 200 picture drawn at scale `sc`. V is what the player owns (levels, one-offs, channels).
// `full` draws the finished world (the ending); `rev` (0..1) is how far Wendell has been hauled aside.
export function paintStudio(ctx, sc, V, t, { rev = 0, chatter = 0, bob = -1, calm = false } = {}) {
  ctx.save(); ctx.scale(sc, sc);
  const cx = 380, cy = 92;
  // stars: french knots, and the odd cross
  for (const [sx, sy, big] of STARS) {
    if (Math.abs(sx - cx) < 150 && sy > 30) continue;
    const tw = calm ? 1 : 0.6 + 0.4 * Math.sin(t * 1.3 + sx);
    ctx.globalAlpha = 0.5 * tw; ctx.fillStyle = PAL.cream;
    ctx.beginPath(); ctx.arc(sx, sy, big ? 1.8 : 1.1, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the antenna: taller with every level
  if (V.air > 0) {
    const h = 30 + V.air * 4.6, bx = 62, by = 188;
    dash(ctx, PAL.tan, 2, [4, 2.5]);
    ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.lineTo(bx, by - h); ctx.lineTo(bx + 12, by); ctx.stroke();
    ctx.lineWidth = 1.2;
    for (let i = 1; i <= V.air; i++) { const y = by - i * (h / (V.air + 1)), w = 12 * (by - y) / h; ctx.beginPath(); ctx.moveTo(bx - 12 + w, y); ctx.lineTo(bx + 12 - w, y); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.fillStyle = PAL.brick; ctx.beginPath(); ctx.arc(bx, by - h - 3, 3, 0, 7); ctx.fill();
    if (!calm) { ctx.strokeStyle = PAL.mustard; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 3); for (const r of [8, 13]) { ctx.beginPath(); ctx.arc(bx, by - h - 3, r, -2.3, -0.84); ctx.stroke(); } ctx.globalAlpha = 1; }
  }
  // the fan letter and the fine print hang on the left
  if (V.one.letter) draw(ctx, 'letter', 128, 62);
  if (V.fine > 0) {
    draw(ctx, 'scroll', 182, 70);
    for (let i = 0; i < V.fine; i++) draw(ctx, 'seal', 176 + (i % 2) * 12, 80 + Math.floor(i / 2) * 6.5);
  }
  // operators standing by
  for (let i = 0; i < V.ops; i++) draw(ctx, 'headset', 104 + i * 21, 182 - (i % 2) * 3, 0.9, calm ? 0 : Math.sin(t * 2 + i) * 0.08);
  // television sets: one lit per channel
  const cols = 4;
  for (let i = 0; i < MAX_CHANNELS; i++) {
    if (i >= V.channels && !V.showSets) continue;
    draw(ctx, i < V.channels ? 'tv-on' : 'tv-off', 668 + (i % cols) * 23, 22 + Math.floor(i / cols) * 22, 0.9);
  }
  // Ray: rays first, then the disc; Wendell on top
  const wx = cx + rev * 172, wy = cy + 4 - rev * 22;
  const rays = 6 + V.heat;
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = -Math.PI / 2 + (i / rays) * Math.PI * 2, base = i < 6 && V.heat < 25 ? 0 : 1;
    const len = 62 + (i % 2 ? 46 : 60) + (calm ? 0 : Math.sin(t * 1.5 + i) * 3);
    dash(ctx, i % 2 ? PAL.ochre : PAL.mustard, 2.6, [6, 3.5]);
    ctx.globalAlpha = base || i >= 0 ? 0.95 : 0.6;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56); ctx.lineTo(cx + Math.cos(a) * len * (i < 6 ? 0.92 : 1), cy + Math.sin(a) * len * (i < 6 ? 0.92 : 1) * 0.86); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  const rs = 0.74 + 0.4 * rev;
  draw(ctx, 'ray', cx, cy, rs);
  if (rev > 0.5) {   // his face, at last
    ctx.save(); ctx.translate(cx, cy); ctx.scale(rs, rs); ctx.translate(-cx, -cy);
    const a = Math.min(1, (rev - 0.5) * 2); ctx.globalAlpha = a;
    ctx.fillStyle = PAL.dark; ctx.beginPath(); ctx.arc(cx - 16, cy - 8, 4, 0, 7); ctx.arc(cx + 16, cy - 8, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = PAL.dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy + 2, 24, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = PAL.cream; for (let i = -2; i <= 2; i++) ctx.fillRect(cx + i * 7 - 3, cy + 19 - Math.abs(i) * 2.2, 6, 6);
    ctx.fillStyle = PAL.terra; ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.arc(cx - 30, cy + 8, 6, 0, 7); ctx.arc(cx + 30, cy + 8, 6, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.restore();
  }
  // the crane that hauls Wendell aside
  if (rev > 0) {
    dash(ctx, PAL.tan, 2, [5, 3]);
    ctx.beginPath(); ctx.moveTo(754, 196); ctx.lineTo(754, 6); ctx.lineTo(wx, 6); ctx.lineTo(wx, wy - 46); ctx.stroke(); ctx.setLineDash([]);
  }
  // Wendell
  const float = calm ? 0 : Math.sin(t * 0.8) * 2;
  draw(ctx, 'wendell', wx, wy + float);
  const fy = wy + float + 6;
  if (V.one.shades) draw(ctx, 'shades', wx, fy - 4, 0.95);
  else {
    ctx.fillStyle = PAL.dark; ctx.beginPath(); ctx.arc(wx - 20, fy - 2, 3.4, 0, 7); ctx.arc(wx + 20, fy - 2, 3.4, 0, 7); ctx.fill();
    ctx.strokeStyle = PAL.dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx - 29, fy - 8); ctx.lineTo(wx - 15, fy - 12); ctx.moveTo(wx + 29, fy - 8); ctx.lineTo(wx + 15, fy - 12); ctx.stroke();
  }
  ctx.strokeStyle = PAL.dark; ctx.lineWidth = 2; ctx.beginPath();
  if (rev > 0.5) ctx.arc(wx, fy + 10, 9, 0.2, Math.PI - 0.2); else ctx.arc(wx, fy + 22, 9, Math.PI + 0.5, -0.5);
  ctx.stroke();
  if (V.one.sticker) draw(ctx, 'sticker', wx - 62, fy + 14, 0.8, -0.2);
  // the Drips hang under him on threads
  const n = V.clerk;
  for (let i = 0; i < n; i++) {
    const dx = (rev > 0 ? cx + 44 : wx) + (i - (n - 1) / 2) * 27, hop = i === bob ? -5 : 0, dy = 168 + (i % 2) * 6 + hop + (calm ? 0 : Math.sin(t * 2.2 + i * 1.7) * 1.5);
    if (rev <= 0) { dash(ctx, PAL.greige, 1, [2.5, 2.5]); ctx.beginPath(); ctx.moveTo(dx, wy + 36); ctx.lineTo(dx, dy - 12); ctx.stroke(); ctx.setLineDash([]); }
    draw(ctx, V.speed > 0 ? 'drip-galoshes' : 'drip', dx, dy, 0.82);
  }
  // the golden thimble, shinier with every level
  if (V.thimble > 0) {
    draw(ctx, 'thimble', 690, 176, 0.9 + V.thimble * 0.02);
    ctx.fillStyle = PAL.cream;
    for (let i = 0; i < V.thimble; i++) { const a2 = -2.6 + i * 0.36; ctx.beginPath(); ctx.arc(690 + Math.cos(a2) * 22, 172 + Math.sin(a2) * 20, 1.3, 0, 7); ctx.fill(); }
  }
  // the chattering teeth and the accordion, stage right
  if (V.one.chatter) {
    const open = chatter > 0 ? Math.abs(Math.sin(chatter * 40)) * 5 : 0;
    draw(ctx, 'chatter-key', 546, 180); draw(ctx, 'chatter-bottom', 520, 186); draw(ctx, 'chatter-top', 520, 172 - open);
  }
  if (V.one.accordion) {
    const sq = calm ? 1 : 1 + Math.sin(t * 2.6) * 0.06;
    ctx.save(); ctx.translate(620, 166); ctx.scale(sq, 1); draw(ctx, 'accordion', 0, 0, 0.95); ctx.restore();
  }
  ctx.restore();
}

// Fireworks for the Big Reveal: stitched bursts.
export function paintFireworks(ctx, W, H, t) {
  const cols = [PAL.mustard, PAL.brick, PAL.sage, PAL.cream, PAL.terra];
  for (let i = 0; i < 7; i++) {
    const life = ((t * 0.45 + i * 0.37) % 1), x = W * (0.08 + ((i * 0.618) % 1) * 0.84), y = H * (0.06 + ((i * 0.37) % 1) * 0.2);
    const r = 8 + life * 34; ctx.globalAlpha = 1 - life; dash(ctx, cols[i % cols.length], 2, [3, 4]);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
  }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
}

// What the finished world looks like: everything bought, every channel lit.
export function fullWorld() {
  const V = { one: { letter: 1, chatter: 1, shades: 1, sticker: 1, accordion: 1 }, channels: MAX_CHANNELS, showSets: true };
  for (const id in UP) V[id] = UP[id].max;
  return V;
}
export const kindName = k => (k === 'form' ? 'Paperwork' : KINDS[k].name);
