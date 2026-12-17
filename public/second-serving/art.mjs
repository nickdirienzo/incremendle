// Second Serving: the window. Everything is drawn here by hand as grisaille stained glass: flat pieces of glass in
// the four colours of 2bit demichrome, held by dark lead lines. No source art.
import * as Sprites from '/shared/kit/sprites.mjs';

export const PAL = { k: '#211e20', d: '#555568', m: '#a0a08b', l: '#e9efec' };
const HEAD = '"Grenze Gotisch", serif';
let q = null, lead = 2;
export const use = (ctx, lw) => { q = ctx; if (lw) lead = lw; };

export function layoutOf(W, H) {
  const pad = W * 0.03, band = H * 0.25, hatchH = H * 0.115;
  const gx = pad, gy = band, gw = W - pad * 2, gh = H - band - hatchH - pad * 0.6;
  const r = band * 0.36;
  return {
    W, H, pad, band, gx, gy, gw, gh, pw: gw / 5, ph: gh / 4, lead: Math.max(1.6, W / 230),
    lob: { x: pad + band * 0.5, y: band * 0.54, r }, pinch: { x: W - pad - band * 0.5, y: band * 0.54, r },
    fault: { x: W * 0.5, y: band * 0.52, w: W * 0.25, h: band * 0.84 },
    hatch: { x: gx, y: gy + gh + pad * 0.35, w: gw, h: hatchH - pad * 0.35 },
  };
}
export const paneRect = (L, i) => ({ x: L.gx + (i % 5) * L.pw, y: L.gy + Math.floor(i / 5) * L.ph, w: L.pw, h: L.ph });
export const paneAt = (L, x, y) => {
  if (x < L.gx || y < L.gy || x >= L.gx + L.gw || y >= L.gy + L.gh) return -1;
  return Math.floor((y - L.gy) / L.ph) * 5 + Math.floor((x - L.gx) / L.pw);
};

// ---------- glass ----------
function glass(fill, { sheen = 0.1, lw = lead, stroke = PAL.k } = {}) {
  q.fillStyle = fill; q.fill();
  if (sheen) {
    q.save(); q.clip(); q.globalAlpha = sheen; q.fillStyle = fill === PAL.l ? PAL.m : PAL.l;
    q.transform(1, 0, -0.6, 1, 0, 0); const b = 9999;
    q.fillRect(-b, -b, b * 2, b); q.restore();
  }
  if (lw) { q.strokeStyle = stroke; q.lineWidth = lw; q.lineJoin = 'round'; q.stroke(); }
}
function rr(x, y, w, h, r) { q.beginPath(); q.roundRect(x, y, w, h, r); }
function circle(x, y, r) { q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); }
function text(s, x, y, size, color = PAL.k, { font = HEAD, weight = 700, align = 'center', base = 'middle', alpha = 1 } = {}) {
  q.save(); q.globalAlpha = alpha; q.font = `${weight} ${size}px ${font}`; q.textAlign = align; q.textBaseline = base; q.fillStyle = color; q.fillText(s, x, y); q.restore();
}
export function label(s, x, y, { size = 14, color = PAL.l, back = false, alpha = 1 } = {}) {
  q.save(); q.globalAlpha = alpha; q.font = `700 ${size}px ${HEAD}`; q.textAlign = 'center'; q.textBaseline = 'middle';
  if (back) { const w = q.measureText(s).width + size * 0.9; q.fillStyle = PAL.k; rr(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.3); q.fill(); q.strokeStyle = PAL.l; q.lineWidth = 1.5; q.stroke(); }
  q.fillStyle = color; q.fillText(s, x, y + size * 0.05); q.restore();
}
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- the pieces ----------
// A dumpling: a pleated crescent, its size as a numeral and as its pleat count.
export function dumpling(x, y, s, size, { rot = 0, alpha = 1 } = {}) {
  const w = s * (0.31 + 0.02 * size), h = w * 0.72;
  q.save(); q.translate(x, y + h * 0.18); q.rotate(rot); q.globalAlpha = alpha;
  q.beginPath(); q.moveTo(-w, h * 0.25); q.quadraticCurveTo(0, h * 0.62, w, h * 0.25);
  q.bezierCurveTo(w * 0.92, -h * 1.12, -w * 0.92, -h * 1.12, -w, h * 0.25); q.closePath();
  glass(size === 8 ? PAL.l : size % 2 ? PAL.l : PAL.m, { sheen: 0.14, lw: Math.max(1.4, lead * 0.85) });
  // the pleated rim: a band under the top edge, with one pleat per size
  q.beginPath(); q.moveTo(-w * 0.86, h * 0.02); q.bezierCurveTo(-w * 0.7, -h * 0.72, w * 0.7, -h * 0.72, w * 0.86, h * 0.02);
  q.strokeStyle = PAL.k; q.lineWidth = Math.max(1, lead * 0.5); q.stroke();
  const B = t => { const a = 1 - t; return [a * a * a * -w + 3 * a * a * t * -w * 0.92 + 3 * a * t * t * w * 0.92 + t * t * t * w, a * a * a * h * 0.25 + 3 * a * a * t * -h * 1.12 + 3 * a * t * t * -h * 1.12 + t * t * t * h * 0.25]; };
  const C = t => { const a = 1 - t; return [a * a * a * -w * 0.86 + 3 * a * a * t * -w * 0.7 + 3 * a * t * t * w * 0.7 + t * t * t * w * 0.86, a * a * a * h * 0.02 + 3 * a * a * t * -h * 0.72 + 3 * a * t * t * -h * 0.72 + t * t * t * h * 0.02]; };
  for (let i = 1; i <= size; i++) { const t = i / (size + 1), a = B(t), b = C(t); q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.stroke(); }
  text(String(size), 0, h * 0.02, w * 0.62, PAL.k);
  q.restore();
}
export function steamer(x, y, s, { lucky = false, wob = 0 } = {}) {
  const w = s * 0.34, h = s * 0.2;
  q.save(); q.translate(x, y); q.rotate(wob);
  rr(-w, -h * 0.2, w * 2, h * 1.5, h * 0.25); glass(PAL.m, { sheen: 0.12, lw: Math.max(1.4, lead * 0.85) });
  q.beginPath(); q.moveTo(-w, h * 0.55); q.lineTo(w, h * 0.55); q.strokeStyle = PAL.k; q.lineWidth = Math.max(1, lead * 0.5); q.stroke();
  q.beginPath(); q.moveTo(-w * 1.06, -h * 0.2); q.quadraticCurveTo(0, -h * 1.7, w * 1.06, -h * 0.2); q.closePath(); glass(PAL.l, { sheen: 0.12, lw: Math.max(1.4, lead * 0.85) });
  circle(0, -h * 1.05, h * 0.2); glass(PAL.k, { sheen: 0, lw: 0 });
  text(lucky ? '♣' : '?', 0, h * 0.55, h * 1.0, PAL.k, { font: lucky ? 'serif' : HEAD });
  q.restore();
}
export function lob(x, y, r, { t = 0, squash = 0, band = false, halo = false, spin = 0, calm = false } = {}) {
  q.save(); q.translate(x, y);
  // topspin: arcs round him, one per level
  for (let i = 0; i < spin; i++) {
    const rr2 = r * (1.2 + i * 0.16), a0 = (calm ? 0 : t * (2.2 + i)) + i * 2;
    q.beginPath(); q.arc(0, 0, rr2, a0, a0 + 1.7); q.strokeStyle = i ? PAL.m : PAL.l; q.lineWidth = lead * 1.1; q.lineCap = 'round'; q.stroke();
    const ex = Math.cos(a0 + 1.7) * rr2, ey = Math.sin(a0 + 1.7) * rr2;
    circle(ex, ey, lead * 1.3); q.fillStyle = i ? PAL.m : PAL.l; q.fill();
  }
  q.scale(1 + squash * 0.12, 1 - squash * 0.12);
  circle(0, 0, r); glass(PAL.l, { sheen: 0.16 });
  q.save(); circle(0, 0, r); q.clip();
  q.strokeStyle = PAL.m; q.lineWidth = lead * 1.5;
  q.beginPath(); q.arc(-r * 1.25, 0, r * 0.95, -1.1, 1.1); q.stroke();
  q.beginPath(); q.arc(r * 1.25, 0, r * 0.95, Math.PI - 1.1, Math.PI + 1.1); q.stroke();
  if (band) { q.beginPath(); q.rect(-r, -r * 0.78, r * 2, r * 0.36); glass(PAL.d, { sheen: 0.1, lw: lead * 0.7 }); for (let i = -3; i <= 3; i++) { q.beginPath(); q.moveTo(i * r * 0.25, -r * 0.78); q.lineTo(i * r * 0.25, -r * 0.42); q.strokeStyle = PAL.k; q.lineWidth = 1; q.stroke(); } }
  q.restore();
  const blink = !calm && (t % 4.3) < 0.12;
  q.fillStyle = PAL.k;
  if (blink) { q.fillRect(-r * 0.4, -r * 0.02, r * 0.24, lead * 0.7); q.fillRect(r * 0.16, -r * 0.02, r * 0.24, lead * 0.7); }
  else { circle(-r * 0.28, 0, r * 0.1); q.fill(); circle(r * 0.28, 0, r * 0.1); q.fill(); }
  q.strokeStyle = PAL.k; q.lineWidth = lead * 0.8; q.lineCap = 'round';
  q.beginPath(); q.moveTo(-r * 0.44, -r * 0.24); q.lineTo(-r * 0.14, -r * 0.2); q.moveTo(r * 0.44, -r * 0.24); q.lineTo(r * 0.14, -r * 0.2); q.stroke();
  q.beginPath(); q.arc(0, r * 0.22, r * 0.26, 0.25, Math.PI - 0.25); q.stroke();
  q.restore();
  if (halo) haloRing(x, y - r * 1.22, r * 0.62);
}
export function haloRing(x, y, w) {
  q.save(); q.beginPath(); q.ellipse(x, y, w, w * 0.3, 0, 0, Math.PI * 2);
  q.strokeStyle = PAL.k; q.lineWidth = lead * 2.6; q.stroke(); q.strokeStyle = PAL.l; q.lineWidth = lead * 1.3; q.stroke(); q.restore();
}
// Pinch, a clothes-peg: two prongs, a spring, a small steady face. pinch 0..1 closes the prongs.
export function pinch(x, y, r, { pinch: p = 0, chair = false, halo = false, t = 0, calm = false } = {}) {
  q.save();
  let s = r;
  if (chair) {
    // an umpire's chair: tall legs, rungs, a seat
    const cw = r * 0.62, top = y + r * 0.12, bot = y + r * 0.94;
    q.strokeStyle = PAL.k; q.lineWidth = lead * 2.4; q.lineCap = 'round';
    q.beginPath(); q.moveTo(x - cw * 0.7, top); q.lineTo(x - cw, bot); q.moveTo(x + cw * 0.7, top); q.lineTo(x + cw, bot); q.stroke();
    q.strokeStyle = PAL.l; q.lineWidth = lead * 1.1;
    q.beginPath(); q.moveTo(x - cw * 0.7, top); q.lineTo(x - cw, bot); q.moveTo(x + cw * 0.7, top); q.lineTo(x + cw, bot);
    for (let i = 1; i <= 3; i++) { const k = i / 3.6, yy = top + (bot - top) * k, ww = cw * (0.7 + 0.3 * k); q.moveTo(x - ww, yy); q.lineTo(x + ww, yy); }
    q.stroke();
    rr(x - cw * 0.9, top - r * 0.1, cw * 1.8, r * 0.16, r * 0.04); glass(PAL.l, { sheen: 0, lw: lead * 0.7 });
    s = r * 0.62; y -= r * 0.42;
  }
  q.translate(x, y + (calm ? 0 : Math.sin(t * 1.7) * s * 0.02));
  const open = (1 - p) * 0.2;
  for (const sgn of [-1, 1]) {
    q.save(); q.translate(sgn * s * 0.02, -s * 0.2); q.rotate(sgn * -open);
    rr(sgn > 0 ? 0 : -s * 0.24, -s * 0.5, s * 0.24, s * 1.36, s * 0.1); glass(sgn > 0 ? PAL.m : PAL.l, { sheen: 0.12, lw: lead * 0.85 });
    q.restore();
  }
  // the head and the spring
  rr(-s * 0.3, -s * 0.84, s * 0.6, s * 0.5, s * 0.2); glass(PAL.l, { sheen: 0.12, lw: lead * 0.85 });
  q.strokeStyle = PAL.k; q.lineWidth = lead * 0.7;
  for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(-s * 0.32, -s * 0.2 + i * s * 0.09); q.lineTo(s * 0.32, -s * 0.26 + i * s * 0.09); q.stroke(); }
  q.fillStyle = PAL.k; circle(-s * 0.11, -s * 0.62, s * 0.05); q.fill(); circle(s * 0.11, -s * 0.62, s * 0.05); q.fill();
  q.beginPath(); q.arc(0, -s * 0.52, s * 0.08, 0.2, Math.PI - 0.2); q.stroke();
  q.restore();
  if (halo) haloRing(x, y - s * 1.02, s * 0.5);
}
// Verity Fault in her lancet, holding up a paddle with the verdict.
export function fault(F, { call = null, fresh = 0, stars = false, t = 0 } = {}) {
  const { x, y, w, h } = F, l = x - w / 2, top = y - h / 2, bot = y + h / 2;
  q.beginPath(); q.moveTo(l, bot); q.lineTo(l, top + h * 0.34); q.quadraticCurveTo(l, top + h * 0.02, x, top); q.quadraticCurveTo(l + w, top + h * 0.02, l + w, top + h * 0.34); q.lineTo(l + w, bot); q.closePath();
  glass(PAL.m, { sheen: 0.1 });
  q.save(); q.clip();
  const bx = x - w * 0.2, by = bot;
  // blazer, lapels, head, hair, glasses
  q.beginPath(); q.moveTo(bx - w * 0.26, by); q.quadraticCurveTo(bx - w * 0.24, by - h * 0.36, bx, by - h * 0.38); q.quadraticCurveTo(bx + w * 0.24, by - h * 0.36, bx + w * 0.26, by); q.closePath(); glass(PAL.d, { sheen: 0.08, lw: lead * 0.8 });
  q.beginPath(); q.moveTo(bx - w * 0.07, by - h * 0.37); q.lineTo(bx, by - h * 0.14); q.lineTo(bx + w * 0.07, by - h * 0.37); q.closePath(); glass(PAL.l, { sheen: 0, lw: lead * 0.6 });
  circle(bx, by - h * 0.52, h * 0.15); glass(PAL.l, { sheen: 0, lw: lead * 0.8 });
  q.beginPath(); q.arc(bx, by - h * 0.55, h * 0.16, Math.PI * 0.95, Math.PI * 2.05); q.closePath(); q.fillStyle = PAL.k; q.fill();
  q.strokeStyle = PAL.k; q.lineWidth = lead * 0.6; circle(bx - h * 0.06, by - h * 0.5, h * 0.04); q.stroke(); circle(bx + h * 0.06, by - h * 0.5, h * 0.04); q.stroke();
  // the arm and the paddle
  const up = call ? 1 : 0.35, px = x + w * 0.22, py = by - h * (0.3 + 0.28 * up) - (fresh > 0 ? Math.sin(fresh * 18) * h * 0.03 * fresh : 0);
  q.strokeStyle = PAL.k; q.lineWidth = lead * 2.2; q.lineCap = 'round'; q.beginPath(); q.moveTo(bx + w * 0.16, by - h * 0.26); q.lineTo(px, py + h * 0.12); q.stroke();
  q.strokeStyle = PAL.d; q.lineWidth = lead * 1.1; q.stroke();
  q.restore();
  const pr = Math.min(w * 0.23, h * 0.24);
  circle(px, py, pr); glass(call && call.dir < 0 ? PAL.k : PAL.l, { sheen: 0, lw: lead * 0.9, stroke: call && call.dir < 0 ? PAL.l : PAL.k });
  if (stars) text('★★★★★', px, py, pr * 0.42, PAL.k, { font: 'serif' });
  else if (call) { text(call.dir > 0 ? 'IN' : 'OUT', px, py - pr * 0.22, pr * (call.dir > 0 ? 0.8 : 0.62), call.dir > 0 ? PAL.k : PAL.l); text(String(call.size), px, py + pr * 0.42, pr * 0.7, call.dir > 0 ? PAL.k : PAL.l); }
  else text('…', px, py - pr * 0.1, pr, PAL.k);
}

// ---------- the window ----------
// Everything that only changes on a purchase: lead, quarries, roundels, panes, props. v is the view state.
export function paintBack(L, v, P) {
  const { W, H, band, pad } = L;
  q.fillStyle = PAL.k; q.fillRect(0, 0, W, H);
  // the band: diamond quarries
  q.save(); q.beginPath(); q.rect(pad, pad * 0.6, W - pad * 2, band - pad * 0.9); q.clip();
  q.fillStyle = PAL.d; q.fillRect(0, 0, W, band);
  const st = band / 3.2;
  for (let i = -2; i < W / st + 2; i++) for (let j = -1; j < 5; j++) {
    const cx = i * st + (j % 2 ? st / 2 : 0), cy = j * st * 0.5 + pad, hv = hash(i * 31 + j * 7);
    if (hv > 0.72) { q.beginPath(); q.moveTo(cx, cy - st / 2); q.lineTo(cx + st / 2, cy); q.lineTo(cx, cy + st / 2); q.lineTo(cx - st / 2, cy); q.closePath(); q.globalAlpha = 0.1 + hv * 0.16; q.fillStyle = hv > 0.9 ? PAL.l : PAL.m; q.fill(); q.globalAlpha = 1; }
  }
  q.strokeStyle = PAL.k; q.lineWidth = Math.max(1, L.lead * 0.55);
  q.beginPath();
  for (let i = -6; i < W / st + 6; i++) { q.moveTo(i * st, pad * 0.6 - st); q.lineTo(i * st + band + st, band + st); q.moveTo(i * st, pad * 0.6 - st); q.lineTo(i * st - band - st, band + st); }
  q.stroke(); q.restore();
  // bunting: towels on the line, from Lob's roundel to Pinch's
  if (P.bunting) {
    const y0 = pad * 0.6 + band * 0.07, x0 = L.lob.x + L.lob.r * 0.9, x1 = L.pinch.x - L.pinch.r * 0.9, n = 9, tw = (x1 - x0) / n;
    q.strokeStyle = PAL.l; q.lineWidth = Math.max(1, L.lead * 0.5); q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo(W / 2, y0 + band * 0.07, x1, y0); q.stroke();
    for (let i = 0; i < n; i++) {
      const tx = x0 + tw * (i + 0.2), sag = Math.sin((i + 0.5) / n * Math.PI) * band * 0.035;
      rr(tx, y0 + sag, tw * 0.6, band * (i % 3 === 1 ? 0.16 : 0.12), 1); glass(i % 2 ? PAL.m : PAL.l, { sheen: 0, lw: Math.max(1, L.lead * 0.5) });
    }
  }
  for (const c of [L.lob, L.pinch]) {
    circle(c.x, c.y, c.r * 1.28); glass(PAL.m, { sheen: 0.1 });
    circle(c.x, c.y, c.r * 1.08); glass(PAL.d, { sheen: 0.1 });
  }
  // props in the band
  const r = L.lob.r;
  if (P.plan) {
    const x = L.lob.x + r * 1.55, y = L.band * 0.42, w = r * 0.86, h = r * 1.16;
    rr(x, y, w, h, 2); glass(PAL.l, { sheen: 0.2 });
    text('PLAN', x + w / 2, y + h * 0.17, h * 0.2, PAL.k);
    q.strokeStyle = PAL.k; q.lineWidth = 1;
    if (P.ended) { text('1. PINCH', x + w / 2, y + h * 0.5, h * 0.17, PAL.k); text('2. spin', x + w / 2, y + h * 0.75, h * 0.14, PAL.d); }
    else { text('1. SPIN', x + w / 2, y + h * 0.44, h * 0.18, PAL.k); text('2. ???', x + w / 2, y + h * 0.64, h * 0.16, PAL.k); text('(a peg)', x + w / 2, y + h * 0.85, h * 0.12, PAL.d, { weight: 500 }); }
  }
  if (P.trophy) {
    const x = L.pinch.x - r * 1.72, y = L.band * 0.74, s = r * 0.42;
    q.beginPath(); q.moveTo(x - s, y - s * 1.3); q.lineTo(x + s, y - s * 1.3); q.quadraticCurveTo(x + s * 0.9, y, x, y + s * 0.1); q.quadraticCurveTo(x - s * 0.9, y, x - s, y - s * 1.3); q.closePath(); glass(PAL.l, { sheen: 0.2 });
    q.strokeStyle = PAL.l; q.lineWidth = L.lead; q.beginPath(); q.arc(x - s, y - s * 0.8, s * 0.4, Math.PI * 0.5, Math.PI * 1.5); q.stroke(); q.beginPath(); q.arc(x + s, y - s * 0.8, s * 0.4, -Math.PI * 0.5, Math.PI * 0.5); q.stroke();
    rr(x - s * 0.7, y + s * 0.1, s * 1.4, s * 0.5, 1); glass(PAL.m, { sheen: 0, lw: L.lead * 0.7 });
    text('SPIN', x, y - s * 0.62, s * 0.5, PAL.k);
  }
  if (P.form) {
    const x = L.fault.x + L.fault.w * 0.62, y = L.band * 0.2, w = r * 0.8, h = r * 0.9;
    rr(x, y, w, h, 2); glass(PAL.l, { sheen: 0.15, lw: L.lead * 0.8 });
    text('FORM', x + w / 2, y + h * 0.22, h * 0.24, PAL.k);
    q.strokeStyle = PAL.k; q.lineWidth = Math.max(1, L.lead * 0.6); q.beginPath(); q.moveTo(x + w * 0.15, y + h * 0.8); q.lineTo(x + w * 0.4, y + h * 0.5); q.lineTo(x + w * 0.6, y + h * 0.68); q.lineTo(x + w * 0.86, y + h * 0.4); q.stroke();
  }
  // the panes
  for (let i = 0; i < 20; i++) {
    const p = paneRect(L, i), g = L.lead * 0.5;
    q.beginPath(); q.rect(p.x + g, p.y + g, p.w - g * 2, p.h - g * 2);
    if (i < P.panes) glass(PAL.d, { sheen: 0.05 + hash(i + 3) * 0.1, lw: L.lead });
    else {
      // not glazed yet: boarded up
      q.fillStyle = PAL.k; q.fill(); q.strokeStyle = PAL.d; q.lineWidth = L.lead * 0.7; q.stroke();
      q.beginPath(); q.moveTo(p.x + p.w * 0.12, p.y + p.h * 0.2); q.lineTo(p.x + p.w * 0.88, p.y + p.h * 0.8); q.moveTo(p.x + p.w * 0.88, p.y + p.h * 0.2); q.lineTo(p.x + p.w * 0.12, p.y + p.h * 0.8); q.stroke();
    }
  }
  // the hatch: a sill, the machine, the sauce, the steamer stand
  const h = L.hatch;
  rr(h.x, h.y, h.w, h.h, 3); glass(PAL.d, { sheen: 0.08 });
  q.beginPath(); q.rect(h.x, h.y, h.w, h.h * 0.2); glass(PAL.m, { sheen: 0, lw: L.lead * 0.7 });
  if (P.machine) {
    const mw = h.h * 1.25, mx = h.x + h.h * 0.3, my = h.y + h.h * 0.3;
    rr(mx, my, mw, h.h * 0.62, 2); glass(PAL.m, { sheen: 0.15, lw: L.lead * 0.8 });
    for (let i = 0; i < P.machine; i++) { rr(mx + mw + i * h.h * 0.3 - 1, my + h.h * 0.05 + (i % 2) * h.h * 0.26, h.h * 0.34, h.h * 0.2, 1); glass(PAL.l, { sheen: 0, lw: L.lead * 0.7 }); }
    circle(mx + mw * 0.3, my + h.h * 0.62, h.h * 0.14); glass(PAL.k, { sheen: 0, lw: L.lead * 0.6, stroke: PAL.l }); circle(mx + mw * 0.75, my + h.h * 0.62, h.h * 0.14); glass(PAL.k, { sheen: 0, lw: L.lead * 0.6, stroke: PAL.l });
  }
  for (let i = 0; i < P.sauce; i++) {
    const bx = h.x + h.w - h.h * (P.steam ? 2.1 : 0.7) - i * h.h * 0.5, by = h.y + h.h * 0.3;
    rr(bx, by + h.h * 0.12, h.h * 0.32, h.h * 0.5, 2); glass(i % 2 ? PAL.m : PAL.l, { sheen: 0.1, lw: L.lead * 0.7 });
    rr(bx + h.h * 0.1, by - h.h * 0.04, h.h * 0.12, h.h * 0.18, 1); glass(PAL.k, { sheen: 0, lw: L.lead * 0.5, stroke: PAL.l });
  }
  if (P.steam) steamer(h.x + h.w - h.h * 0.85, h.y + h.h * 0.56, h.h * 1.9, { lucky: P.lid });
}

// The winged dumpling of the Twelve Seconds Aloft: a biplane's wings, a small propeller.
export function flyer(L, t, calm) {
  const r = L.lob.r, x = L.lob.x + r * 2.9 + (calm ? 0 : Math.sin(t * 0.7) * r * 0.2), y = L.band * 0.25 + (calm ? 0 : Math.sin(t * 1.9) * r * 0.08), s = r * 1.1;
  q.save(); q.translate(x, y); q.rotate(-0.12);
  for (const dy of [-0.3, 0.16]) { rr(-s * 0.62, s * dy, s * 1.24, s * 0.12, 2); glass(PAL.l, { sheen: 0, lw: lead * 0.7 }); }
  q.strokeStyle = PAL.l; q.lineWidth = Math.max(1, lead * 0.5); q.beginPath(); q.moveTo(-s * 0.45, -s * 0.2); q.lineTo(-s * 0.45, s * 0.2); q.moveTo(s * 0.45, -s * 0.2); q.lineTo(s * 0.45, s * 0.2); q.stroke();
  q.restore();
  dumpling(x, y - s * 0.12, s * 1.2, 1, { rot: -0.12 });
  q.save(); q.translate(x + s * 0.5, y - s * 0.05); q.rotate(calm ? 0.5 : t * 14); q.strokeStyle = PAL.l; q.lineWidth = lead; q.beginPath(); q.moveTo(0, -s * 0.22); q.lineTo(0, s * 0.22); q.stroke(); q.restore();
}
// A Grand Slam's pane: rays behind it.
export function rays(p, t, calm) {
  q.save(); q.beginPath(); q.rect(p.x + lead, p.y + lead, p.w - lead * 2, p.h - lead * 2); q.clip();
  const cx = p.x + p.w / 2, cy = p.y + p.h * 0.56, R = p.w, a0 = calm ? 0 : t * 0.15;
  for (let i = 0; i < 12; i += 2) { q.beginPath(); q.moveTo(cx, cy); q.arc(cx, cy, R, a0 + i * Math.PI / 6, a0 + (i + 1) * Math.PI / 6); q.closePath(); q.fillStyle = PAL.m; q.globalAlpha = 0.55; q.fill(); }
  q.restore();
}
export function ring(p, color, lw, alpha = 1, inset = 0) {
  q.save(); q.globalAlpha = alpha; q.strokeStyle = color; q.lineWidth = lw; q.strokeRect(p.x + lw / 2 + inset, p.y + lw / 2 + inset, p.w - lw - inset * 2, p.h - lw - inset * 2); q.restore();
}
export function hatchText(L, s, hot, narrow = false) {
  const h = L.hatch, cx = h.x + h.w * (narrow ? 0.43 : 0.5), bw = h.w * (narrow ? 0.46 : 0.56);
  if (hot) { q.save(); q.globalAlpha = 0.9; rr(cx - bw / 2, h.y + h.h * 0.26, bw, h.h * 0.66, 3); q.fillStyle = PAL.l; q.fill(); q.restore(); }
  text(s, cx, h.y + h.h * 0.62, Math.min(h.h * 0.46, h.w * (narrow ? 0.04 : 0.05)), hot ? PAL.k : PAL.l);
}
export function banner(L, s, sub, t) {
  const w = L.gw * 0.7, h = L.ph * 0.8, x = L.W / 2 - w / 2, y = L.gy + L.gh - h - L.ph * 0.1;
  rr(x, y, w, h, 4); q.fillStyle = PAL.k; q.globalAlpha = 0.92; q.fill(); q.globalAlpha = 1; q.strokeStyle = PAL.l; q.lineWidth = lead * 1.2; q.stroke();
  text(s, L.W / 2, y + h * 0.36, h * 0.4, PAL.l); text(sub, L.W / 2, y + h * 0.75, h * 0.26, PAL.m, { weight: 500 });
}
export function arrow(x0, y0, x1, y1, k) {
  const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, a = Math.atan2(y1 - y0, x1 - x0), s = lead * 5;
  q.save(); q.strokeStyle = PAL.l; q.lineWidth = lead * 1.4; q.setLineDash([lead * 3, lead * 3]); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); q.setLineDash([]);
  q.translate(x, y); q.rotate(a); q.beginPath(); q.moveTo(s, 0); q.lineTo(-s * 0.6, -s * 0.7); q.lineTo(-s * 0.6, s * 0.7); q.closePath(); q.fillStyle = PAL.l; q.fill(); q.strokeStyle = PAL.k; q.lineWidth = lead * 0.6; q.stroke(); q.restore();
}

// ---------- the sprite sheet (?sprites) ----------
export function makeSprites() {
  const mk = (name, w, h, draw) => { const c = Sprites.canvas(w, h), x = c.getContext('2d'); const was = q, lw = lead; use(x, 2.4); draw(); use(was, lw); return Sprites.register(name, c); };
  for (let s = 1; s <= 8; s++) mk(`dumpling_${s}`, 96, 80, () => dumpling(48, 40, 96, s));
  mk('steamer', 96, 80, () => steamer(48, 46, 110));
  mk('steamer_lucky', 96, 80, () => steamer(48, 46, 110, { lucky: true }));
  mk('lob', 120, 130, () => lob(60, 74, 36));
  mk('lob_all', 120, 130, () => lob(60, 74, 36, { band: true, halo: true, spin: 2, calm: true }));
  mk('pinch', 120, 130, () => pinch(60, 70, 44));
  mk('pinch_chair_halo', 120, 130, () => pinch(60, 70, 44, { chair: true, halo: true, pinch: 1 }));
  mk('fault_in', 150, 130, () => fault({ x: 75, y: 65, w: 130, h: 116 }, { call: { size: 4, dir: 1 } }));
  mk('fault_out', 150, 130, () => fault({ x: 75, y: 65, w: 130, h: 116 }, { call: { size: 6, dir: -1 } }));
  mk('fault_stars', 150, 130, () => fault({ x: 75, y: 65, w: 130, h: 116 }, { stars: true }));
}
