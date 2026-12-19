// Return to Sender: everything drawn, in the 1-bit classic Macintosh manner. Inkpink palette (Lospec).
// The lane is two colours (night and white) plus one more for the thing the game is about: firefly light, in pink.
// Shading is ordered dither, never a blend. Nothing here knows the rules; index.html hands it a view.
export const PAL = { white: '#ffffff', pink: '#fe6c90', magenta: '#d03791', plum: '#87286a', purple: '#452459', night: '#260d34' };
export const W = 320, H = 224;
export const CRANK = { x: 104, y: 170, r: 20 };
export const SLOT = { x: 48, y: 143 };
export const HX = [6, 58, 110, 162, 214], PEAK = [66, 70, 64, 70, 67];
export const LAMP_POST = { x: 292, y: 76 };
export const UP = 10;
export const SACK = { x: 172, y: 196 };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex32 = h => { const n = parseInt(h.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
const C32 = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, hex32(v)]));

// ---------- a very small raster kit ----------
export function kit(ctx) {
  const k = {
    px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); },
    rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); },
    frame(x, y, w, h, c, fill) { if (fill) k.rect(x, y, w, h, fill); k.rect(x, y, w, 1, c); k.rect(x, y + h - 1, w, 1, c); k.rect(x, y, 1, h, c); k.rect(x + w - 1, y, 1, h, c); },
    line(x0, y0, x1, y1, c) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      ctx.fillStyle = c;
      for (let e = dx + dy, n = 0; n < 600; n++) { ctx.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    },
    disc(cx, cy, r, c, level = 16) {
      ctx.fillStyle = c;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6 && BAYER[((cx + x) & 3) + ((cy + y) & 3) * 4] < level) ctx.fillRect(cx + x, cy + y, 1, 1);
    },
    ring(cx, cy, r, c) {
      ctx.fillStyle = c;
      for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = x * x + y * y; if (d <= r * r + r * 0.6 && d > (r - 1) * (r - 1) + (r - 1) * 0.6) ctx.fillRect(cx + x, cy + y, 1, 1); }
    },
    dith(x, y, w, h, c, level = 8) { ctx.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (BAYER[((x + i) & 3) + ((y + j) & 3) * 4] < level) ctx.fillRect(x + i, y + j, 1, 1); },
    tri(cx, top, half, h, c, level = 16) { ctx.fillStyle = c; for (let j = 0; j < h; j++) { const w = Math.round(half * (j + 1) / h); for (let i = -w; i <= w; i++) if (BAYER[((cx + i) & 3) + ((top + j) & 3) * 4] < level) ctx.fillRect(cx + i, top + j, 1, 1); } },
    text(x, y, s, c) { ctx.fillStyle = c; for (const ch of String(s)) { const g = FONT[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j][i] === '#') ctx.fillRect(x + i, y + j, 1, 1); x += ch === ':' || ch === ' ' ? 2 : 4; } return x; },
  };
  return k;
}
const G = s => s.split('/');
const FONT = {
  0: G('###/#.#/#.#/#.#/###'), 1: G('.#./##./.#./.#./###'), 2: G('###/..#/###/#../###'), 3: G('###/..#/.##/..#/###'), 4: G('#.#/#.#/###/..#/..#'),
  5: G('###/#../###/..#/###'), 6: G('###/#../###/#.#/###'), 7: G('###/..#/..#/.#./.#.'), 8: G('###/#.#/###/#.#/###'), 9: G('###/#.#/###/..#/###'),
  ':': G('.../#../.../#../...'), ' ': G('.../.../.../.../...'),
  F: G('###/#../##./#../#..'), R: G('##./#.#/##./#.#/#.#'), E: G('###/#../##./#../###'), G: G('###/#../#.#/#.#/###'), N: G('#.#/###/###/###/#.#'),
  O: G('###/#.#/#.#/#.#/###'), X: G('#.#/#.#/.#./#.#/#.#'), T: G('###/.#./.#./.#./.#.'), M: G('#.#/###/###/#.#/#.#'), S: G('###/#../###/..#/###'), A: G('###/#.#/###/#.#/#.#'),
};

// ---------- the night: one pass of ordered dither over every pixel ----------
// lights: { x, y, r, pink (their lamps are white, yours is pink), k (strength) }
export function paintSky(u32, lights, day) {
  const bg = day ? C32.white : C32.night, tex = day ? C32.pink : C32.purple;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    let best = 0, col = bg;
    if (!day) for (let n = 0; n < lights.length; n++) {
      const l = lights[n], dx = x - l.x, dy = (y - l.y) * (l.squash || 1), d2 = dx * dx + dy * dy;
      if (d2 >= l.r * l.r) continue;
      const v = (1 - Math.sqrt(d2) / l.r) * (l.k || 1);
      if (v > best) { best = v; col = l.pink ? C32.pink : C32.white; }
    }
    if (best * best * 16 > BAYER[(x & 3) + (y & 3) * 4] + 0.5) u32[i] = col;
    else u32[i] = y > 123 && (x + y * 3) % 11 === 0 && y % 3 === 0 ? tex : bg;
  }
}

const STARS = [[14, 9], [40, 30], [61, 6], [88, 44], [120, 14], [143, 38], [160, 8], [196, 20], [222, 46], [240, 10], [300, 34], [309, 8], [26, 48], [74, 22], [108, 34], [134, 52], [178, 50], [208, 6], [252, 40], [284, 52], [4, 28], [52, 50], [166, 28], [232, 26], [274, 4], [98, 4], [188, 40], [128, 28], [314, 50], [34, 16]];
const GNOME_SPOTS = [[250, 118], [206, 120], [190, 176], [262, 184], [136, 214]];

// ---------- the lane ----------
// v: { n(id) count, lampOut(1..6), t, angle, jx (the jitter), cue, day, odile (x or null), sack (0..1 glow), clock ('6:00'), flies, gnomeAt, motes }
export function drawLane(ctx, v) {
  const k = kit(ctx), ink = v.day ? PAL.night : PAL.white, bg = v.day ? PAL.white : PAL.night, glow = PAL.pink;
  const on = id => v.n(id) > 0, t = v.t;

  // sky
  if (v.day) {
    k.ring(268, 22, 8, ink); k.disc(268, 22, 6, ink, 6);
    for (let a = 0; a < 8; a++) { const c = Math.cos(a * Math.PI / 4), s = Math.sin(a * Math.PI / 4); k.line(268 + c * 11, 22 + s * 11, 268 + c * 14, 22 + s * 14, ink); }
  } else {
    const stars = Math.min(STARS.length, 6 + 4 * v.out);
    for (let i = 0; i < stars; i++) { const [x, y] = STARS[i], tw = Math.sin(t * 1.3 + i * 2.1) > 0.82; k.px(x, y, ink); if (tw) { k.px(x - 1, y, ink); k.px(x + 1, y, ink); k.px(x, y - 1, ink); k.px(x, y + 1, ink); } }
    k.disc(268, 20, 8, ink); k.disc(272, 17, 7, bg);
  }
  if (on('moon')) {
    k.disc(96, 28, 16, glow, 13); k.ring(96, 28, 16, ink);
    k.ring(101, 24, 5, ink); k.rect(99, 24, 5, 1, ink);                                  // the postmark
    for (let i = 0; i < 3; i++) for (let x = 0; x < 12; x++) k.px(84 + x, 31 + i * 3 + (x % 4 < 2 ? 0 : 1), ink);
  }
  if (on('skylantern')) {
    const y = 30 + Math.round(Math.sin(t * 0.7) * 3), x = 186 + Math.round(Math.sin(t * 0.23) * 6);
    k.frame(x - 4, y - 6, 9, 10, ink, bg); k.dith(x - 3, y - 5, 7, 8, glow, 11); k.rect(x - 2, y + 4, 5, 2, ink); k.px(x, y + 7, glow);
    k.rect(x + 2, y - 5, 2, 2, ink);                                                      // a second-class stamp
  }
  if (on('airmail')) for (let i = 0; i < 2; i++) {
    const x = Math.round(((t * (9 + i * 4) + i * 170) % (W + 40)) - 20), y = 36 + i * 8 + Math.round(Math.sin(t * 3 + i) * 2), f = Math.sin(t * 14 + i) > 0;
    moth(k, x, y, f, ink); k.px(x, y + 2, ink); k.frame(x - 3, y + 3, 7, 5, ink, glow); k.px(x, y + 5, ink);
  }

  // houses, the lamp post and the pavement sit ten pixels up the picture (UP), clear of Rattles' hat
  ctx.save(); ctx.translate(0, -UP);
  for (let i = 0; i < 5; i++) {
    const x = HX[i], out = v.lampOut(i + 1) || v.day;
    k.tri(x + 24, PEAK[i], 27, 86 - PEAK[i], ink, 7); k.line(x - 3, 86, x + 24, PEAK[i], ink); k.line(x + 51, 86, x + 24, PEAK[i], ink);
    k.frame(x, 86, 48, 43, ink, bg);
    k.frame(x + 36, PEAK[i] + 2, 6, 86 - PEAK[i] - 10, ink, bg);                             // chimney
    for (const wx of [x + 5, x + 33]) { k.frame(wx, 92, 10, 10, ink, out ? bg : ink); k.rect(wx + 4, 92, 1, 10, out ? ink : bg); k.rect(wx, 96, 10, 1, out ? ink : bg); }
    k.frame(x + 20, 111, 9, 18, ink, bg); k.px(x + 26, 120, ink);
    k.text(x + 32, 121, i + 1, ink);
    k.rect(x + 23, 105, 3, 1, ink); k.frame(x + 22, 106, 5, 4, ink, out ? bg : ink);     // the porch lamp
    if (on('chain')) { k.frame(x + 12, 124, 7, 5, ink, bg); k.px(x + 15, 126, ink); }
    if (on('guesswho')) heart(k, x + 10, 96 + (Math.sin(t * 2 + i) > 0.6 ? -1 : 0), glow, bg);
  }
  if (on('glowletter')) { const x = HX[0] + 21; k.frame(x, 123, 9, 6, ink, glow); k.px(x + 4, 125, ink); if (Math.sin(t * 3) > 0) { k.px(x - 2, 121, glow); k.px(x + 10, 121, glow); k.px(x + 4, 119, glow); } }
  if (on('notice')) { const x = HX[1] + 3; k.rect(x + 5, 124, 1, 7, ink); k.frame(x, 111, 12, 14, ink, bg); k.rect(x + 2, 114, 8, 1, ink); k.rect(x + 2, 117, 8, 1, ink); k.rect(x + 2, 120, 5, 1, ink); k.rect(x + 8, 120, 2, 2, glow); }
  if (on('knocker')) { const x = HX[2] + 24, b = Math.sin(t * 9) > 0.3 ? 1 : 0; k.ring(x, 116 + b, 2, ink); k.px(x, 113, ink); if (b) { k.px(x - 5, 114, ink); k.px(x + 5, 114, ink); k.px(x - 6, 117, ink); k.px(x + 6, 117, ink); } }
  if (on('cuckoo')) {
    const x = HX[2] + 34, pop = (t % 5) < 0.9;
    k.tri(x + 4, 103, 5, 4, ink); k.frame(x, 107, 9, 8, ink, bg); k.rect(x + 3, 109, 3, 3, ink);
    if (pop) { k.rect(x + 9, 109, 3, 2, glow); k.px(x + 12, 110, ink); k.px(x + 14, 106, ink); k.px(x + 15, 104, ink); }
  }

  // the street lamp
  {
    const { x } = LAMP_POST, out = v.lampOut(6) || v.day;
    k.rect(x, 80, 1, 49, ink); k.rect(x - 2, 127, 5, 2, ink); k.frame(x - 4, 70, 9, 10, ink, out ? bg : ink); k.rect(x - 5, 69, 11, 1, ink); k.rect(x - 1, 67, 3, 2, ink);
    if (on('cosy')) { for (let j = 0; j < 12; j++) { const w = j < 3 ? 3 + j * 2 : 7; k.rect(x - w, 66 + j, w * 2 + 1, 1, j % 3 === 0 ? ink : bg); k.px(x - w, 66 + j, ink); k.px(x + w, 66 + j, ink); } k.rect(x - 7, 78, 15, 1, ink); k.disc(x, 64, 2, glow); k.ring(x, 64, 2, ink); }
  }
  k.rect(0, 129, W, 1, ink); for (let x = 0; x < W; x += 6) k.rect(x, 133, 3, 1, ink);
  ctx.restore();

  // FREE GNOMES
  if (on('arrow')) {
    k.rect(176, 152, 2, 14, ink); k.rect(172, 166, 10, 1, ink);
    k.frame(148, 139, 58, 13, ink, bg); k.text(151, 143, 'FREE GNOMES', glow);
    k.rect(196, 145, 6, 1, ink); k.px(200, 143, ink); k.px(201, 144, ink); k.px(201, 146, ink); k.px(200, 147, ink);
  }

  // lanterns on a crook
  if (on('lantern')) {
    k.rect(8, 98, 1, 120, ink); k.rect(8, 97, 9, 1, ink); k.px(16, 98, ink); k.rect(6, 217, 5, 1, ink);
    for (let i = 0; i < v.n('lantern'); i++) { const y = 100 + i * 13; k.px(16, y - 1, ink); k.px(16, y, ink); k.frame(13, y + 1, 7, 9, ink, bg); k.dith(14, y + 3, 5, 5, glow, 13); k.rect(14, y + 1, 5, 2, ink); }
  }

  // ingots, stacked by the kerb
  for (let i = 0, n = v.n('ingot'); i < n; i++) {
    const rows = [5, 4, 3, 2]; let r = 0, c = i; while (c >= rows[r]) { c -= rows[r]; r++; }
    const x = 226 + r * 8 + c * 16, y = 209 - r * 7;
    k.frame(x, y, 15, 7, ink, bg); k.dith(x + 1, y + 1, 13, 5, glow, 9); k.rect(x + 2, y + 2, 4, 1, ink);
  }

  // the gnome
  if (on('gnome') || v.gnomeStays) { const [gx, gy] = v.gnomeStays ? [132, 216] : GNOME_SPOTS[v.gnomeAt % GNOME_SPOTS.length]; gnome(k, gx, gy, ink, bg, glow, on('walker') && !v.day); }

  // Rattles
  postbox(k, v.jx, ink, bg, glow, v);

  // Odile
  if (v.odile != null) odile(k, Math.round(v.odile), 216, ink, bg, glow, v.sack, t, v.day);

  // fireflies
  for (const f of v.flies) {
    const x = Math.round(f.x), y = Math.round(f.y);
    if (f.lit && Math.sin(t * f.rate + f.ph) > -0.35) { k.px(x, y, v.day ? PAL.magenta : PAL.white); k.px(x - 1, y, glow); k.px(x + 1, y, glow); k.px(x, y - 1, glow); k.px(x, y + 1, glow); }
    else k.px(x, y, v.day ? PAL.plum : PAL.plum);
  }
  for (const m of v.motes) k.rect(Math.round(m.x), Math.round(m.y), m.s || 1, m.s || 1, m.c || glow);
}

function moth(k, x, y, flap, c) { k.px(x, y, c); k.px(x, y + 1, c); if (flap) { k.rect(x - 3, y - 1, 3, 2, c); k.rect(x + 1, y - 1, 3, 2, c); } else { k.rect(x - 2, y, 2, 2, c); k.rect(x + 1, y, 2, 2, c); } }
function heart(k, x, y, c, edge) { k.rect(x - 2, y - 1, 2, 2, c); k.rect(x + 1, y - 1, 2, 2, c); k.rect(x - 2, y, 5, 2, c); k.rect(x - 1, y + 2, 3, 1, c); k.px(x, y + 3, c); }
function gnome(k, x, y, ink, bg, glow, walking) {   // (x, y) is the ground under it
  k.tri(x, y - 14, 3, 6, glow); k.px(x, y - 15, glow);
  k.rect(x - 2, y - 8, 5, 3, ink); k.px(x - 1, y - 7, bg); k.px(x + 1, y - 7, bg);
  k.rect(x - 3, y - 5, 7, 4, glow); k.rect(x - 1, y - 5, 3, 2, ink);
  k.rect(x - 3, y - 1, 3, 1, ink); k.rect(x + 1, y - 1, 3, 1, ink);
  if (walking) { k.px(x - 7, y - 1, glow); k.px(x - 10, y, glow); k.px(x - 13, y - 1, glow); }
}

function postbox(k, jx, ink, bg, glow, v) {
  const x = 26 + jx, lit = !v.day && v.light > 0.5;
  for (let j = 0; j < 12; j++) { const w = Math.round(22 * Math.sqrt(1 - Math.pow((11 - j) / 12.5, 2))); k.rect(x + 22 - w, 122 + j, w * 2, 1, bg); k.px(x + 22 - w, 122 + j, ink); k.px(x + 21 + w, 122 + j, ink); if (j === 0) k.rect(x + 22 - w, 122, w * 2, 1, ink); }
  k.frame(x - 3, 133, 50, 4, ink, bg);
  k.frame(x, 136, 44, 75, ink, bg); k.dith(x + 36, 138, 7, 72, ink, 4);
  k.frame(x + 7, 141, 30, 5, ink, lit ? glow : bg);                                       // the slot
  k.frame(x + 9, 151, 26, 17, ink, v.day ? bg : ink); k.text(x + 12, 153, 'NEXT', v.day ? ink : bg); k.text(x + 14, 160, v.clock || '6:00', v.day ? ink : bg);
  k.frame(x + 8, 174, 28, 31, ink, bg); k.ring(x + 22, 188, 2, ink); k.px(x + 22, 192, ink);
  if (lit) k.dith(x + 10, 176, 24, 27, glow, Math.min(10, 2 + Math.round(v.lure * 1.5)));
  k.frame(x - 4, 210, 52, 8, ink, bg); k.dith(x - 3, 211, 50, 6, ink, 5);
  // the crank: axle, cogs once geared, the flywheel
  const { x: cx, y: cy, r } = CRANK, a = v.angle;
  k.rect(x + 44, cy - 1, cx - x - 44, 3, ink);
  if (v.n('gear')) { cog(k, 80 + jx, cy - 11, 5, -a * 2, ink, bg); cog(k, 82 + jx, cy + 11, 4, a * 2.5 + 0.4, ink, bg); }
  const rim = v.cue && Math.floor(v.t * 2.2) % 2 ? glow : ink;
  k.ring(cx, cy, r, rim); k.ring(cx, cy, r - 2, rim);
  for (let i = 0; i < 3; i++) { const b = a + i * Math.PI * 2 / 3; k.line(cx, cy, cx + Math.cos(b) * (r - 2), cy + Math.sin(b) * (r - 2), ink); }
  k.disc(cx, cy, 3, ink);
  const hx = Math.round(cx + Math.cos(a) * r), hy = Math.round(cy + Math.sin(a) * r);
  k.disc(hx, hy, 4, bg); k.ring(hx, hy, 4, ink); k.disc(hx, hy, 2, v.day ? ink : glow);
  if (v.cue) { const p = Math.floor(v.t * 2.2) % 3; k.ring(hx, hy, 6 + p * 3, glow); k.ring(hx, hy, 7 + p * 3, glow); for (let i = 0; i < 12; i++) { const b = a + 0.5 + i * 0.13; k.px(cx + Math.cos(b) * (r + 9), cy + Math.sin(b) * (r + 9), ink); } const e = a + 2.1, ex = Math.round(cx + Math.cos(e) * (r + 9)), ey = Math.round(cy + Math.sin(e) * (r + 9)); k.rect(ex - 2, ey - 2, 5, 5, ink); k.rect(ex - 1, ey - 1, 3, 3, glow); }
  for (let i = 0, n = v.n('moth'); i < n; i++) { const b = a - 0.5 - i * 0.42, rr = r + 6 + (i % 2) * 4; moth(k, Math.round(cx + Math.cos(b) * rr), Math.round(cy + Math.sin(b) * rr), Math.sin(v.t * 16 + i * 2) > 0, ink); }
}
function cog(k, cx, cy, r, a, ink, bg) { for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3; k.rect(Math.round(cx + Math.cos(b) * (r + 1)) - 1, Math.round(cy + Math.sin(b) * (r + 1)) - 1, 2, 2, ink); } k.disc(cx, cy, r, ink); k.disc(cx, cy, 1, bg); }

function odile(k, x, y, ink, bg, glow, sack, t, day) {   // (x, y): the ground between her feet
  const step = day ? (Math.floor(t * 3) % 2) : 0;
  k.rect(x - 4, y - 14, 3, 13, ink); k.rect(x + 1, y - 14 + step, 3, 13 - step, ink); k.rect(x - 6, y - 1, 5, 2, ink); k.rect(x + 1, y - 1, 5, 2, ink);
  k.rect(x - 6, y - 36, 12, 23, ink); k.dith(x - 5, y - 35, 10, 21, bg, 3);              // the coat
  k.line(x - 6, y - 35, x + 5, y - 20, bg);                                              // the strap
  k.disc(x, y - 41, 4, bg); k.ring(x, y - 41, 4, ink); k.px(x + 2, y - 42, ink);
  k.rect(x - 5, y - 47, 10, 3, ink); k.rect(x + 2, y - 44, 6, 1, ink); k.px(x - 1, y - 46, glow);   // the cap, with a badge
  k.rect(x + 6, y - 32, 2, 12, ink);                                                     // an arm, to the sack
  const sx = x + 14, sy = y - 10, r = 8 + Math.round(sack * 3);
  k.disc(sx, sy, r, bg); if (sack > 0.02) k.disc(sx, sy, r - 1, glow, Math.round(3 + sack * 11)); k.ring(sx, sy, r, ink); k.rect(sx - 2, sy - r - 3, 5, 3, ink);
}

// ---------- icons for the Recipe Book: 16 × 16, drawn the same way ----------
export const ICONS = {
  glow(k, K, P) { k.disc(8, 8, 4, P); k.ring(8, 8, 5, K); for (const [x, y] of [[8, 0], [8, 1], [8, 14], [8, 15], [0, 8], [1, 8], [14, 8], [15, 8], [3, 3], [12, 3], [3, 12], [12, 12]]) k.px(x, y, K); },
  letter(k, K) { k.frame(1, 3, 14, 10, K, '#fff'); k.line(1, 3, 7, 8, K); k.line(14, 3, 8, 8, K); },
  iron(k, K) { k.rect(1, 3, 14, 4, K); k.rect(0, 4, 2, 2, K); k.rect(5, 7, 6, 3, K); k.rect(3, 10, 10, 3, K); k.rect(2, 13, 12, 1, K); },
  ingot(k, K, P) { k.frame(1, 6, 14, 7, K, '#fff'); k.dith(2, 7, 12, 5, P, 11); k.rect(3, 8, 5, 1, K); k.line(1, 6, 3, 3, K); k.line(14, 6, 12, 3, K); k.rect(3, 3, 10, 1, K); },
  chain(k, K) { k.frame(0, 2, 10, 7, K, '#fff'); k.line(0, 2, 4, 5, K); k.line(9, 2, 5, 5, K); k.frame(6, 8, 10, 7, K, '#fff'); k.line(6, 8, 10, 11, K); k.line(15, 8, 11, 11, K); k.ring(8, 8, 2, K); },
  glowletter(k, K, P) { k.frame(2, 5, 12, 8, K, P); k.line(2, 5, 7, 9, K); k.line(13, 5, 8, 9, K); for (const [x, y] of [[1, 2], [4, 1], [8, 0], [11, 1], [14, 2], [0, 14], [15, 14]]) k.px(x, y, K); },
  gear(k, K, P) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.rect(Math.round(7.5 + Math.cos(a) * 6) - 1, Math.round(7.5 + Math.sin(a) * 6) - 1, 3, 3, K); } k.disc(8, 8, 5, K); k.disc(8, 8, 2, P); k.rect(7, 7, 2, 2, P); },
  notice(k, K, P) { k.frame(2, 1, 12, 14, K, '#fff'); k.rect(4, 4, 8, 1, K); k.rect(4, 6, 8, 1, K); k.rect(4, 8, 6, 1, K); k.disc(10, 11, 2, P); k.ring(10, 11, 2, K); k.px(8, 2, K); },
  lantern(k, K, P) { k.ring(8, 2, 2, K); k.rect(5, 4, 7, 2, K); k.frame(4, 5, 9, 9, K, '#fff'); k.dith(5, 7, 7, 6, P, 13); k.rect(8, 6, 1, 8, K); k.rect(5, 14, 7, 1, K); },
  gnome(k, K, P) { k.tri(8, 0, 4, 6, P); k.line(8, 0, 4, 5, K); k.line(8, 0, 12, 5, K); k.rect(4, 6, 9, 1, K); k.frame(5, 6, 7, 4, K, '#fff'); k.px(7, 8, K); k.px(9, 8, K); k.rect(6, 9, 5, 3, '#fff'); k.frame(4, 10, 9, 5, K, P); k.rect(7, 10, 3, 3, '#fff'); k.rect(3, 15, 4, 1, K); k.rect(9, 15, 4, 1, K); },
  knocker(k, K) { k.frame(3, 0, 10, 16, K, '#fff'); k.disc(8, 4, 2, K); k.ring(8, 9, 4, K); k.ring(8, 9, 3, K); k.px(8, 14, K); },
  moth(k, K, P) { k.rect(7, 4, 2, 9, K); k.tri(3, 3, 3, 5, K); k.tri(12, 3, 3, 5, K); k.rect(1, 8, 5, 3, K); k.rect(10, 8, 5, 3, K); k.px(3, 9, P); k.px(12, 9, P); k.line(7, 3, 5, 0, K); k.line(8, 3, 10, 0, K); k.ring(8, 14, 1, K); },
  guesswho(k, K, P) { k.disc(5, 5, 3, P); k.disc(10, 5, 3, P); k.tri(8, 7, 0, 1, P); for (let j = 0; j < 7; j++) k.rect(2 + j, 7 + j, 13 - j * 2, 1, P); k.rect(7, 4, 2, 1, K); k.rect(9, 5, 1, 2, K); k.rect(8, 7, 1, 2, K); k.px(8, 10, K); },
  skylantern(k, K, P) { k.frame(3, 1, 10, 10, K, '#fff'); k.dith(4, 2, 8, 8, P, 11); k.rect(5, 11, 6, 2, K); k.px(8, 14, P); k.px(7, 15, P); k.rect(10, 2, 2, 3, K); k.px(1, 13, K); k.px(14, 13, K); k.px(0, 10, K); k.px(15, 10, K); },
  arrow(k, K, P) { k.rect(7, 9, 2, 7, K); k.frame(0, 2, 12, 8, K, '#fff'); k.tri(13, 2, 0, 1, K); for (let j = 0; j < 4; j++) { k.rect(12, 2 + j, j + 1, 1, K); k.rect(12, 9 - j, j + 1, 1, K); } k.rect(2, 5, 8, 2, P); },
  walker(k, K, P) { k.tri(9, 0, 3, 5, P); k.rect(7, 5, 5, 3, K); k.px(8, 6, '#fff'); k.px(10, 6, '#fff'); k.frame(6, 8, 7, 5, K, P); k.rect(5, 13, 3, 2, K); k.rect(11, 12, 3, 2, K); k.rect(0, 14, 2, 1, K); k.rect(2, 11, 2, 1, K); k.rect(0, 8, 2, 1, K); },
  cuckoo(k, K, P) { k.tri(6, 0, 6, 6, K); k.frame(1, 6, 11, 9, K, '#fff'); k.rect(4, 8, 5, 4, K); k.rect(9, 9, 5, 3, P); k.px(14, 10, K); k.px(15, 10, K); k.px(11, 9, K); },
  cosy(k, K, P) { k.disc(8, 2, 2, P); k.ring(8, 2, 2, K); for (let j = 0; j < 10; j++) { const w = j < 4 ? 3 + j : 7; k.rect(8 - w, 5 + j, w * 2, 1, j % 3 === 1 ? K : '#fff'); k.px(8 - w, 5 + j, K); k.px(7 + w, 5 + j, K); } k.rect(1, 15, 14, 1, K); k.rect(4, 4, 8, 1, K); },
  airmail(k, K, P) { k.px(8, 1, K); k.px(8, 2, K); k.rect(4, 0, 3, 3, K); k.rect(10, 0, 3, 3, K); k.px(8, 4, K); k.px(8, 5, K); k.frame(2, 6, 12, 9, K, P); k.line(2, 6, 7, 10, K); k.line(13, 6, 8, 10, K); },
  moon(k, K, P) { k.disc(8, 8, 7, P, 12); k.ring(8, 8, 7, K); k.ring(10, 6, 3, K); for (let x = 0; x < 7; x++) { k.px(2 + x, 10 + (x % 4 < 2 ? 0 : 1), K); k.px(3 + x, 12 + (x % 4 < 2 ? 0 : 1), K); } },
};
export function icon(make, id, scale = 2) {
  const c = make(16, 16), ctx = c.getContext('2d');
  ICONS[id](kit(ctx), PAL.night, PAL.pink);
  return c;
}
// A few pieces of the lane on their own, for the ?sprites sheet.
export function specimens(make) {
  const out = {};
  const view = { n: () => 0, lampOut: () => false, t: 0, angle: 0.6, jx: 0, cue: false, day: false, light: 30, lure: 2, clock: '6:00' };
  let c = make(120, 104), ctx = c.getContext('2d'); ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, 120, 104); ctx.translate(-12, -118);
  postbox(kit(ctx), 0, PAL.white, PAL.night, PAL.pink, { ...view, n: id => (id === 'gear' ? 1 : id === 'moth' ? 3 : 0) }); out['rattles'] = c;
  c = make(40, 54); ctx = c.getContext('2d'); ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, 40, 54); odile(kit(ctx), 12, 52, PAL.white, PAL.night, PAL.pink, 0.8, 0, false); out['odile'] = c;
  c = make(24, 20); ctx = c.getContext('2d'); ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, 24, 20); gnome(kit(ctx), 16, 18, PAL.white, PAL.night, PAL.pink, true); out['gnome on the lane'] = c;
  return out;
}
