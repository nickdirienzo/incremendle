// Heads Will Turn: the panel. Everything is drawn here by hand as a comic-book frame in Zughy 32: heavy ink
// outlines, flat colour, halftone dots in the lamplight, lettering in Bangers. No source art.
import * as Sprites from '/shared/kit/sprites.mjs';

export const PAL = {
  ink: '#302c2e', night: '#39314b', dusk: '#394778', plum: '#472d3c', brick: '#5e3643', brick2: '#7a444a', clay: '#a05b53',
  copper: '#bf7958', tan: '#eea160', paper: '#f4cca1', lime: '#b6d53c', green: '#71aa34', pine: '#397b44', slate: '#3c5956',
  stone: '#5a5353', grey: '#7d7071', ash: '#a0938e', bone: '#cfc6b8', white: '#dff6f5', ice: '#8aebf1', cyan: '#28ccdf',
  blue: '#3978a8', violet: '#564064', mauve: '#8e478c', rose: '#cd6093', pink: '#ffaeb6', gold: '#f4b41b', orange: '#f47e1b',
  red: '#e6482e', blood: '#a93b3b', lilac: '#827094', steel: '#4f546b',
};
const P = PAL, HEAD = 'Bangers, Impact, sans-serif';
let q = null, u = 5, W = 760, H = 520;
export const use = (ctx, L) => { q = ctx; if (L) { u = L.u; W = L.W; H = L.H; } };

export function layoutOf(w, h) {
  const uu = h / 100, sx = w * 0.42;
  return { W: w, H: h, u: uu, sx, foot: { x: sx + 13 * uu, y: 62 * uu }, ground: 82 * uu, curb: 93 * uu, lamp: w * 0.13,
    sign: { x: w * 0.735, y: 13 * uu, w: w * 0.235, h: 13 * uu }, narrow: w < 500 };
}
// Where the coin peaks for a height level, as y.
export const peakY = (L, lv) => (47 - Math.min(8, lv) * 5.1) * L.u;

const ink = (lw = 0.7) => { q.strokeStyle = P.ink; q.lineWidth = Math.max(1.2, lw * u); q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke(); };
const fill = (c, lw = 0.7) => { q.fillStyle = c; q.fill(); if (lw) ink(lw); };
const circ = (x, y, r) => { q.beginPath(); q.arc(x, y, Math.max(0.1, r), 0, 7); };
const ell = (x, y, rx, ry, rot = 0) => { q.beginPath(); q.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 7); };
const rect = (x, y, w, h) => { q.beginPath(); q.rect(x, y, w, h); };
const poly = pts => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); };
const line = (x0, y0, x1, y1, c = P.ink, lw = 0.6) => { q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.strokeStyle = c; q.lineWidth = Math.max(1, lw * u); q.lineCap = 'round'; q.stroke(); };
export function text(s, x, y, size, color = P.paper, { align = 'center', stroke = P.ink, sw = 0.22, rot = 0, alpha = 1 } = {}) {
  q.save(); q.globalAlpha = alpha; q.translate(x, y); if (rot) q.rotate(rot);
  q.font = `${size}px ${HEAD}`; q.textAlign = align; q.textBaseline = 'middle'; q.lineJoin = 'round';
  if (stroke) { q.strokeStyle = stroke; q.lineWidth = Math.max(2, size * sw); q.strokeText(s, 0, 0); }
  q.fillStyle = color; q.fillText(s, 0, 0); q.restore();
}
function dots(x, y, w, h, step, r, color, alpha = 1) {
  q.save(); q.globalAlpha = alpha; q.fillStyle = color; q.beginPath();
  for (let j = 0, yy = y; yy < y + h; yy += step, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w; xx += step) { q.moveTo(xx + r, yy); q.arc(xx, yy, r, 0, 7); }
  q.fill(); q.restore();
}

// ---------- coins ----------
const COIN_LOOK = {
  penny: [P.copper, P.clay, 2.5, '1'], nickel: [P.ash, P.grey, 2.9, '5'], dime: [P.bone, P.ash, 2.4, '10'], quarter: [P.white, P.bone, 3.2, '25'],
  half: [P.bone, P.lilac, 3.7, '50'], dollar: [P.white, P.ice, 4.3, '$'], eagle: [P.gold, P.orange, 4.8, 'E'], cap: [P.ash, P.steel, 1.2, ''],
};
export const coinR = id => COIN_LOOK[id][2];
export function coin(x, y, id, { spin = 0, k = 1, alpha = 1 } = {}) {
  const [a, b, r0, mark] = COIN_LOOK[id], r = r0 * u * k, sx = Math.max(0.16, Math.abs(Math.cos(spin)));
  q.save(); q.globalAlpha = alpha;
  ell(x, y, r * sx, r); fill(Math.cos(spin) >= 0 ? a : b, 0.55);
  if (sx > 0.45 && r > 3) {
    ell(x, y, r * sx * 0.72, r * 0.72); q.strokeStyle = b; q.lineWidth = Math.max(1, 0.25 * u); q.stroke();
    if (mark && r > 6) { q.save(); q.translate(x, y); q.scale(sx, 1); text(mark, 0, r * 0.06, r * 1.05, P.ink, { stroke: null }); q.restore(); }
  }
  q.restore();
}

// ---------- pigeon ----------
export function pigeon(x, y, { bob = 0, cap = -1, k = 1 } = {}) {
  const s = u * k;
  q.save(); q.translate(x, y - bob * s * 0.6);
  ell(0, -2.4 * s, 2.7 * s, 2 * s); fill(P.lilac, 0.45);
  poly([[-2.4 * s, -2.6 * s], [-4.6 * s, -1.2 * s], [-2 * s, -1 * s]]); fill(P.steel, 0.4);
  circ(2 * s, -4.6 * s, 1.35 * s); fill(P.lilac, 0.45);
  poly([[3.1 * s, -4.8 * s], [4.4 * s, -4.3 * s], [3.1 * s, -4 * s]]); fill(P.tan, 0.3);
  circ(2.3 * s, -4.9 * s, 0.32 * s); q.fillStyle = P.ink; q.fill();
  line(-0.4 * s, -0.5 * s, -0.4 * s, 0.2 * s, P.orange, 0.3); line(0.9 * s, -0.5 * s, 0.9 * s, 0.2 * s, P.orange, 0.3);
  q.restore();
  if (cap >= 0) { const h = Math.sin(Math.min(1, cap) * Math.PI); coin(x + 3.6 * s, y - 3 * s - h * 5.5 * s, 'cap', { spin: cap * 9, k }); }
}

// ---------- Stilts ----------
// x: where the standing foot is, on the ground at gy. kick 0..1 lifts the flipping foot.
export function stilts(x, gy, o = {}) {
  const { kick = 0, lv = {}, one = {}, t = 0, calm = false, wince = 0, look = 0 } = o;
  const sw = calm ? 0 : Math.sin(t * 1.3) * 0.25 * u, by = gy - 34 * u + sw, hip = by + 7 * u;
  const foot = { x: x + 13 * u, y: gy - 20 * u - kick * 2.6 * u };
  const leg = P.rose;
  // standing leg
  line(x, hip, x, gy - 0.6 * u, P.ink, 1.5); line(x, hip, x, gy - 0.6 * u, leg, 0.8);
  circ(x, gy - 13 * u, 0.9 * u); fill(leg, 0.4);
  poly([[x - 1 * u, gy], [x + 4.6 * u, gy], [x + 0.4 * u, gy - 1.7 * u]]); fill(leg, 0.5);
  if (lv.spats >= 1) spat(x, gy, lv.spats >= 3, lv.spats >= 4, t);
  if (one.band) { rect(x - 1.2 * u, gy - 9.4 * u, 2.4 * u, 1.7 * u); fill(P.ink, 0.3); coin(x + 0.2 * u, gy - 8.5 * u, 'penny', { k: 0.62 }); }
  // flipping leg: hip, knee, foot held flat
  const kx = x + 7.5 * u, ky = gy - 13.5 * u - kick * 1.2 * u;
  for (const [c, w] of [[P.ink, 1.5], [leg, 0.8]]) { q.beginPath(); q.moveTo(x + 2 * u, hip); q.lineTo(kx, ky); q.lineTo(foot.x - 1 * u, foot.y + 1.2 * u); q.strokeStyle = c; q.lineWidth = w * u; q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke(); }
  circ(kx, ky, 0.9 * u); fill(leg, 0.4);
  poly([[foot.x - 3.6 * u, foot.y + 1.5 * u], [foot.x + 4 * u, foot.y + 0.9 * u], [foot.x + 4.4 * u, foot.y + 2.4 * u], [foot.x - 3 * u, foot.y + 3.1 * u]]); fill(leg, 0.5);
  if (lv.spats >= 2) { poly([[foot.x - 3.9 * u, foot.y + 1.2 * u], [foot.x - 1 * u, foot.y + 1 * u], [foot.x - 0.7 * u, foot.y + 3.2 * u], [foot.x - 3.4 * u, foot.y + 3.5 * u]]); fill(P.white, 0.4); }
  // tail, body, wing
  poly([[x - 9 * u, by - 3 * u], [x - 15.5 * u, by - 5.5 * u], [x - 13.5 * u, by - 0.5 * u], [x - 16 * u, by + 2.5 * u], [x - 8 * u, by + 4 * u]]); fill(P.rose, 0.6);
  ell(x - 1 * u, by, 10.5 * u, 7.6 * u, -0.08); fill(P.pink, 0.75);
  q.save(); ell(x - 1 * u, by, 10.5 * u, 7.6 * u, -0.08); q.clip(); dots(x - 12 * u, by + 1.5 * u, 22 * u, 8 * u, 1.5 * u, 0.42 * u, P.rose, 0.75); q.restore();
  q.beginPath(); q.moveTo(x - 7 * u, by - 3.2 * u); q.quadraticCurveTo(x + 2 * u, by - 5 * u, x + 5.5 * u, by + 0.5 * u); q.quadraticCurveTo(x - 1 * u, by + 5 * u, x - 9.5 * u, by + 1.5 * u); q.closePath(); fill(P.rose, 0.55);
  // neck and head
  const hx = x + 2.5 * u + look * u, hy = by - 25 * u + wince * u;
  for (const [c, w] of [[P.ink, 4.4], [P.pink, 3.1]]) { q.beginPath(); q.moveTo(x + 6.2 * u, by - 3.5 * u); q.bezierCurveTo(x + 13 * u, by - 12 * u, x - 4.5 * u, by - 13 * u, hx - 0.6 * u, hy + 2 * u); q.strokeStyle = c; q.lineWidth = w * u; q.lineCap = 'round'; q.stroke(); }
  circ(hx, hy, 3.5 * u); fill(P.pink, 0.7);
  // beak: pale, bent, black at the tip
  q.beginPath(); q.moveTo(hx + 2.4 * u, hy - 1.9 * u); q.quadraticCurveTo(hx + 7.6 * u, hy - 1.6 * u, hx + 7.8 * u, hy + 2.3 * u); q.quadraticCurveTo(hx + 7.2 * u, hy + 4.8 * u, hx + 5.2 * u, hy + 4.4 * u); q.quadraticCurveTo(hx + 5.6 * u, hy + 1.8 * u, hx + 2.2 * u, hy + 1.9 * u); q.closePath(); fill(P.paper, 0.6);
  q.beginPath(); q.moveTo(hx + 7.1 * u, hy + 0.2 * u); q.quadraticCurveTo(hx + 8.2 * u, hy + 3 * u, hx + 7.2 * u, hy + 4.6 * u); q.quadraticCurveTo(hx + 5.9 * u, hy + 5 * u, hx + 5.2 * u, hy + 4.4 * u); q.quadraticCurveTo(hx + 5.7 * u, hy + 2.6 * u, hx + 5.4 * u, hy + 1.6 * u); q.closePath(); fill(P.ink, 0.3);
  // the eye: half-lidded
  circ(hx + 1.1 * u, hy - 0.5 * u, 1.05 * u); fill(P.white, 0.35);
  circ(hx + 1.4 * u, hy - 0.25 * u, 0.48 * u); q.fillStyle = P.ink; q.fill();
  q.beginPath(); q.arc(hx + 1.1 * u, hy - 0.5 * u, 1.05 * u, Math.PI * 1.05, Math.PI * 1.95); q.closePath(); fill(P.rose, 0.35);
  if (one.toothpick) line(hx + 5.6 * u, hy + 2.8 * u, hx + 10.4 * u, hy + 4.6 * u, P.tan, 0.42);
  if (one.fedora) {
    q.save(); q.translate(hx - 0.2 * u, hy - 2.7 * u); q.rotate(-0.16);
    ell(0, 0.3 * u, 6.3 * u, 1.35 * u); fill(P.steel, 0.6);
    q.beginPath(); q.moveTo(-3.6 * u, 0); q.quadraticCurveTo(-3.6 * u, -4.9 * u, -0.6 * u, -4.2 * u); q.quadraticCurveTo(1 * u, -3.5 * u, 2.2 * u, -4.4 * u); q.quadraticCurveTo(3.9 * u, -4.2 * u, 3.6 * u, 0); q.closePath(); fill(P.steel, 0.6);
    rect(-3.6 * u, -1.5 * u, 7.2 * u, 1.3 * u); fill(P.ink, 0.25);
    q.restore();
  }
  return foot;
}
function spat(x, gy, buttons, shine, t) {
  poly([[x - 1.3 * u, gy - 5 * u], [x + 1.3 * u, gy - 5 * u], [x + 3.4 * u, gy - 0.2 * u], [x - 1.2 * u, gy - 0.2 * u]]); fill(P.white, 0.45);
  if (buttons) for (let i = 0; i < 3; i++) { circ(x + 0.9 * u, gy - (1.3 + i * 1.3) * u, 0.38 * u); q.fillStyle = P.gold; q.fill(); }
  if (shine) spark(x + 3.6 * u, gy - 4.6 * u, 1.3 * u * (0.8 + 0.2 * Math.sin(t * 4)), P.white);
}
export function spark(x, y, r, c = P.gold) {
  poly([[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]]);
  q.fillStyle = c; q.fill();
}
export function burst(x, y, r, c, n = 10, rot = 0) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * 0.58 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  poly(pts); fill(c, 0.5);
}

// ---------- a head in the crowd ----------
export function onlooker(x, y, k, i, turned = 0, flash = false) {
  const s = u * k, hat = i % 3;
  q.save(); q.translate(x, y);
  ell(0, 5.4 * s, 5.6 * s, 4 * s); fill([P.steel, P.violet, P.slate, P.plum][i % 4], 0.6);
  circ(0, 0, 3.1 * s); fill([P.tan, P.copper, P.paper, P.clay][i % 4], 0.6);
  if (hat === 0) { ell(0, -1.9 * s, 4.4 * s, 1 * s); fill(P.ink, 0); rect(-2.5 * s, -4.9 * s, 5 * s, 3 * s); fill(P.ink, 0); }
  else if (hat === 1) { q.beginPath(); q.arc(0, -0.9 * s, 3.2 * s, Math.PI, 0); q.closePath(); fill(P.blood, 0.4); rect(0, -1.3 * s, 4.2 * s, 0.8 * s); fill(P.blood, 0.3); }
  else { q.beginPath(); q.arc(0, -0.4 * s, 3.3 * s, Math.PI * 0.95, Math.PI * 0.05); q.closePath(); fill(P.gold, 0.4); }
  // eyes, glancing up at the coin when a head turns
  const ex = 0.9 * s + turned * 0.5 * s, ey = 0.3 * s - turned * 0.6 * s;
  for (const d of [-1.3, 1.1]) { circ(d * s + 0.3 * s, 0.3 * s, 0.85 * s); q.fillStyle = P.white; q.fill(); circ(d * s + ex * 0.4, ey, 0.4 * s); q.fillStyle = P.ink; q.fill(); }
  if (flash) { rect(2.6 * s, 2.2 * s, 3.4 * s, 2.6 * s); fill(P.ink, 0.3); circ(4.3 * s, 3.5 * s, 0.9 * s); fill(P.ash, 0.2); }
  q.restore();
}

// ---------- the street (everything that doesn't move; cached by the caller) ----------
// B: { lv, one, drops, clips, ended, ending, hidden }
export function paintBack(L, B) {
  const g = L.ground, quiet = B.ended && B.ending !== 'eagle';
  // sky
  rect(0, 0, W, 16 * u); q.fillStyle = P.night; q.fill();
  dots(0, 2 * u, W, 13 * u, 2.6 * u, 0.5 * u, P.dusk, 0.8);
  const mr = (B.one.moon ? 7.5 : 3.6) * u, mx = W * 0.065 + (B.one.moon ? 1.5 * u : 0), my = (B.one.moon ? 9 : 6.5) * u;
  circ(mx, my, mr); fill(B.one.moon ? P.paper : P.bone, 0.6);
  if (B.one.moon) { q.save(); circ(mx, my, mr); q.clip(); dots(mx - mr, my, mr * 2, mr, 1.5 * u, 0.5 * u, P.tan, 0.9); q.restore(); circ(mx - 2.2 * u, my - 2 * u, 1.3 * u); q.fillStyle = P.tan; q.fill(); circ(mx + 2.6 * u, my - 3.2 * u, 0.8 * u); q.fill(); }
  // wall
  rect(0, 14 * u, W, g - 14 * u); q.fillStyle = P.brick; q.fill();
  q.strokeStyle = P.plum; q.lineWidth = Math.max(1, 0.22 * u); q.beginPath();
  for (let j = 0, y = 14 * u; y < g; y += 3.4 * u, j++) { q.moveTo(0, y); q.lineTo(W, y); for (let x = (j % 2 ? 4 : 0) * u; x < W; x += 8 * u) { q.moveTo(x, y); q.lineTo(x, y + 3.4 * u); } }
  q.stroke();
  line(0, 14 * u, W, 14 * u, P.ink, 0.7);
  // upstairs window
  const wx = W * 0.215, wy = 20 * u, ww = W * 0.115, wh = 23 * u;
  rect(wx, wy, ww, wh); fill(B.one.sax ? P.gold : P.night, 0.7);
  if (B.one.sax) {
    q.save(); rect(wx, wy, ww, wh); q.clip(); dots(wx, wy + wh * 0.5, ww, wh * 0.5, 1.5 * u, 0.45 * u, P.orange, 0.8);
    const cx = wx + ww * 0.45, cy = wy + wh;
    q.fillStyle = P.ink; ell(cx, cy, ww * 0.34, wh * 0.42); q.fill(); circ(cx + ww * 0.04, cy - wh * 0.55, wh * 0.14); q.fill();
    ell(cx + ww * 0.03, cy - wh * 0.68, wh * 0.2, wh * 0.04, -0.1); q.fill(); rect(cx - wh * 0.08, cy - wh * 0.78, wh * 0.24, wh * 0.11); q.fill();
    q.beginPath(); q.moveTo(cx + ww * 0.14, cy - wh * 0.5); q.lineTo(cx + ww * 0.3, cy - wh * 0.2); q.quadraticCurveTo(cx + ww * 0.34, cy - wh * 0.02, cx + ww * 0.52, cy - wh * 0.2);
    q.strokeStyle = P.ink; q.lineWidth = 1.5 * u; q.lineCap = 'round'; q.stroke(); circ(cx + ww * 0.52, cy - wh * 0.24, 1.5 * u); q.fill();
    q.restore(); rect(wx, wy, ww, wh); ink(0.7);
  }
  line(wx + ww / 2, wy, wx + ww / 2, wy + wh, P.ink, 0.45); line(wx, wy + wh * 0.45, wx + ww, wy + wh * 0.45, P.ink, 0.45);
  rect(wx - 0.8 * u, wy + wh, ww + 1.6 * u, 1.6 * u); fill(P.stone, 0.5);
  // the door of the Elbow Room
  const s = L.sign, dx = s.x + s.w * 0.22, dw = s.w * 0.56;
  rect(dx, 38 * u, dw, g - 38 * u); fill(P.plum, 0.7);
  rect(dx + dw * 0.16, 43 * u, dw * 0.68, 9 * u); fill(quiet ? P.night : P.tan, 0.5);
  circ(dx + dw * 0.84, 63 * u, 0.9 * u); fill(P.gold, 0.35);
  poly([[dx - 2 * u, 38 * u], [dx + dw + 2 * u, 38 * u], [dx + dw + 4.5 * u, 33 * u], [dx - 4.5 * u, 33 * u]]); fill(P.blood, 0.6);
  // pavement, curb, gutter, drain
  rect(0, g, W, L.curb - g); q.fillStyle = P.grey; q.fill();
  dots(0, g + 1.4 * u, W, L.curb - g - 1.5 * u, 2.2 * u, 0.36 * u, P.stone, 0.8);
  for (let x = W * 0.05; x < W; x += W * 0.19) line(x, g, x - 3 * u, L.curb, P.stone, 0.35);
  line(0, g, W, g, P.ink, 0.7);
  rect(0, L.curb, W, H - L.curb); q.fillStyle = P.ink; q.fill();
  rect(0, L.curb, W, 1.7 * u); fill(P.ash, 0.5);
  const gxr = W * 0.9; rect(gxr, L.curb + 2.6 * u, W * 0.075, 3.2 * u); fill(P.stone, 0.4);
  for (let i = 1; i < 5; i++) line(gxr + i * W * 0.015, L.curb + 2.8 * u, gxr + i * W * 0.015, L.curb + 5.6 * u, P.ink, 0.4);
  // the gutter keeps what he drops
  const n = Math.min(60, B.drops);
  for (let i = 0; i < n; i++) {
    const rx = ((i * 0.618034) % 1), x = W * (0.3 + rx * 0.56), y = L.curb + 3.2 * u + ((i * 7) % 5) * 0.55 * u;
    ell(x, y, 1.5 * u, 0.62 * u, ((i * 13) % 7) * 0.1 - 0.3); fill(i % 4 === 3 ? P.clay : P.copper, 0.3);
  }
  // chalk outline, around the first one that got away
  if (B.one.chalk) {
    const cx = L.foot.x + 9 * u, cy = g + 5.6 * u;
    q.save(); q.setLineDash([1.2 * u, 0.8 * u]); ell(cx, cy, 3.4 * u, 1.5 * u); q.strokeStyle = P.white; q.lineWidth = 0.5 * u; q.stroke(); q.restore();
    rect(cx + 4.2 * u, cy - 1.6 * u, 2.3 * u, 2.6 * u); fill(P.gold, 0.35); text('1', cx + 5.35 * u, cy - 0.2 * u, 2.2 * u, P.ink, { stroke: null });
  }
  // lamp post
  const lx = L.lamp;
  rect(lx - 0.9 * u, 24 * u, 1.8 * u, g - 24 * u); fill(P.slate, 0.6);
  rect(lx - 1.8 * u, g - 4 * u, 3.6 * u, 4 * u); fill(P.slate, 0.6);
  q.beginPath(); q.moveTo(lx, 24 * u); q.quadraticCurveTo(lx, 17 * u, lx + 6 * u, 17.5 * u); q.strokeStyle = P.ink; q.lineWidth = 1.7 * u; q.stroke(); q.strokeStyle = P.slate; q.lineWidth = 0.8 * u; q.stroke();
  poly([[lx + 3.2 * u, 20.5 * u], [lx + 10.4 * u, 20.5 * u], [lx + 8.6 * u, 16.8 * u], [lx + 5 * u, 16.8 * u]]); fill(P.slate, 0.6);
  // clippings pinned to the brick
  const cols = 2, cw = Math.min(8.5 * u, W * 0.075), ch = 5.6 * u, x0 = W * 0.565, y0 = 24 * u;
  for (let i = 0; i < B.clips; i++) {
    const cxp = x0 + (i % cols) * (cw + 1.2 * u), cyp = y0 + Math.floor(i / cols) * (ch + 1.5 * u), rot = (((i * 37) % 11) - 5) * 0.018;
    q.save(); q.translate(cxp + cw / 2, cyp + ch / 2); q.rotate(rot);
    rect(-cw / 2, -ch / 2, cw, ch); fill(i % 3 ? P.paper : P.bone, 0.4);
    rect(-cw * 0.4, -ch * 0.34, cw * 0.8, ch * 0.2); q.fillStyle = P.ink; q.fill();
    for (let k = 0; k < 2; k++) line(-cw * 0.4, ch * (0.08 + k * 0.22), cw * (0.4 - k * 0.2), ch * (0.08 + k * 0.22), P.grey, 0.22);
    circ(0, -ch / 2 + 0.5 * u, 0.45 * u); q.fillStyle = P.red; q.fill();
    q.restore();
  }
}

// The neon sign and the wire: drawn every frame because they move with the beat.
export function sign(L, pulse, { bulbs = false, name = false, t = 0, dark = false } = {}) {
  const s = L.sign, on = dark ? 0.16 : 0.55 + 0.45 * pulse;
  rect(s.x, s.y, s.w, s.h); fill(P.ink, 0.7);
  q.save(); q.globalAlpha = on; q.shadowColor = P.cyan; q.shadowBlur = dark ? 0 : (2 + pulse * 5) * u;
  rect(s.x + 1.2 * u, s.y + 1.2 * u, s.w - 2.4 * u, s.h - 2.4 * u); q.strokeStyle = name ? P.gold : P.rose; q.lineWidth = 0.6 * u; q.stroke();
  const fs = Math.min(s.h * 0.42, s.w * 0.2);
  if (name) text('STILTS', s.x + s.w / 2, s.y + s.h * 0.52, fs * 1.5, P.gold, { stroke: null });
  else { text('ELBOW', s.x + s.w / 2, s.y + s.h * 0.31, fs, P.ice, { stroke: null }); text('ROOM', s.x + s.w / 2, s.y + s.h * 0.7, fs, P.cyan, { stroke: null }); }
  q.restore();
  if (bulbs) {
    const n = 9;
    for (let i = 0; i < n; i++) for (const yy of [s.y - 1.1 * u, s.y + s.h + 1.1 * u]) {
      const lit = !dark && (Math.floor(t * 3) + i) % 3 !== 0; circ(s.x + (i + 0.5) * s.w / n, yy, 0.9 * u); fill(lit ? P.gold : P.clay, 0.3);
    }
  }
}
export function wire(L, n, bob, cap) {
  const y = 9.5 * u;
  q.beginPath(); q.moveTo(L.lamp + 8 * u, 17 * u); q.quadraticCurveTo(W * 0.5, y + 3 * u, W, y - 2 * u); q.strokeStyle = P.ink; q.lineWidth = Math.max(1.2, 0.4 * u); q.stroke();
  for (let i = 0; i < n; i++) {
    const f = 0.26 + i * 0.07, x = W * f, t = (x - (L.lamp + 8 * u)) / (W - L.lamp - 8 * u);
    const yy = (1 - t) * (1 - t) * 17 * u + 2 * (1 - t) * t * (y + 3 * u) + t * t * (y - 2 * u);
    pigeon(x, yy, { bob: i % 2 ? bob : 1 - bob, cap, k: L.narrow ? 0.85 : 0.95 });
  }
}
// The cone of lamplight, with its dots.
export function lamplight(L, on = 1) {
  if (on <= 0) return;
  const lx = L.lamp + 6.8 * u, g = L.ground;
  q.save(); q.globalAlpha = 0.2 * on; poly([[lx - 1.5 * u, 20.5 * u], [lx + 1.5 * u, 20.5 * u], [W * 0.66, L.curb], [-W * 0.02, L.curb]]); q.fillStyle = P.gold; q.fill();
  q.clip(); q.globalAlpha = 1; dots(0, 22 * u, W * 0.7, L.curb - 22 * u, 3 * u, 0.55 * u, P.paper, 0.2 * on); q.restore();
  ell(lx, 20.9 * u, 3 * u, 1 * u); q.fillStyle = P.paper; q.globalAlpha = on; q.fill(); q.globalAlpha = 1;
}
export function rain(L, t, calm) {
  q.strokeStyle = P.ice; q.globalAlpha = 0.45; q.lineWidth = Math.max(1, 0.2 * u); q.beginPath();
  for (let i = 0; i < 46; i++) {
    const x = ((i * 0.618034) % 1) * W * 1.1, sp = 60 + (i % 5) * 9, y = (((calm ? 0 : t) * sp + i * 37) % 110) * u - 5 * u;
    q.moveTo(x - y * 0.12, y); q.lineTo(x - y * 0.12 - 0.6 * u, y + 4.5 * u);
  }
  q.stroke(); q.globalAlpha = 1;
}
export function caption(s, x, y, size, { bg = P.gold, color = P.ink, align = 'left', pad = 0.45 } = {}) {
  q.save(); q.font = `${size}px ${HEAD}`; const w = q.measureText(s).width + size * pad * 2, h = size * 1.45;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  rect(x0, y, w, h); fill(bg, 0.5);
  q.restore(); text(s, x0 + w / 2, y + h * 0.54, size, color, { stroke: null });
  return w;
}

export function makeSprites() {
  const mk = (name, w, h, draw) => { const c = Sprites.canvas(w, h), x = c.getContext('2d'); const was = q, wu = u; q = x; u = 4; draw(); q = was; u = wu; return Sprites.register(name, c); };
  for (const id of ['penny', 'nickel', 'dime', 'quarter', 'half', 'dollar', 'eagle']) mk('coin_' + id, 48, 48, () => coin(24, 24, id));
  mk('coin_spin', 48, 48, () => coin(24, 24, 'quarter', { spin: 1.1 }));
  mk('pigeon', 48, 40, () => pigeon(20, 34, { cap: 0.5 }));
  mk('stilts', 160, 250, () => stilts(74, 240));
  mk('stilts_dressed', 160, 250, () => stilts(74, 240, { lv: { spats: 4 }, one: { fedora: 1, toothpick: 1, band: 1 }, kick: 1 }));
  for (let i = 0; i < 3; i++) mk('onlooker_' + i, 56, 60, () => onlooker(28, 26, 1, i, i ? 1 : 0, i === 2));
  mk('burst', 80, 80, () => { burst(40, 40, 34, P.gold, 11); text('TINK!', 40, 41, 17, P.ink, { stroke: null, rot: -0.1 }); });
}
