// Please Remain Seated: everything drawn. Paper cutout in the FunkyFuture 8 palette: flat sheets of coloured
// paper, each with a hard shadow, stacked. Fetched SVGs (art/) are source shapes only, recut here; 13F, Fitch,
// the moths, the lamplighters and the town are cut by hand.
import * as Sp from '/shared/kit/sprites.mjs';

export const PAL = { night: '#2b0f54', plum: '#ab1f65', coral: '#ff4f69', white: '#fff7f8', orange: '#ff8142', yellow: '#ffda45', blue: '#3368dc', cyan: '#49e7ec' };
const SH = 'rgba(22, 6, 48, 0.5)';
const K = 2;
const S = {};   // name -> canvas
const TAU = Math.PI * 2;

// One sheet of paper: its shadow, then the sheet.
function sheet(x, color, path, sh = 1.6) {
  x.save(); x.translate(sh * 0.6, sh); x.fillStyle = SH; x.beginPath(); path(x); x.fill('evenodd'); x.restore();
  x.fillStyle = color; x.beginPath(); path(x); x.fill('evenodd');
}
const rr = (x0, y0, w, h, r) => x => x.roundRect(x0, y0, w, h, r);
const circ = (cx, cy, r) => x => { x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, TAU); };
const poly = (...p) => x => { x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); };
function make(name, w, h, draw) {
  const c = Sp.canvas(w * K, h * K), x = c.getContext('2d');
  x.scale(K, K); x.lineCap = 'round'; x.lineJoin = 'round';
  draw(x);
  S[name] = Sp.register(name, c);
  return c;
}
async function svgCut(name, file, size, color, { pad = 4 } = {}) {
  const svg = Sp.recolor(await Sp.loadSvg(`art/${file}.svg`), color);
  const shape = await Sp.svgToCanvas(svg, size * K);
  const c = Sp.canvas((size + pad * 2) * K, (size + pad * 2) * K), x = c.getContext('2d');
  x.drawImage(Sp.silhouette(shape, SH), pad * K + 1.2 * K, pad * K + 2 * K);
  x.drawImage(shape, pad * K, pad * K);
  S[name] = Sp.register(name, c);
}
const text = (x, s, cx, cy, size, color, font = 'Londrina Solid') => { x.font = `${size}px "${font}", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, cx, cy); };

export function drawSprite(ctx, name, x, y, scale = 1, rot = 0, alpha = 1) {
  const c = S[name]; if (!c) return;
  const w = c.width / K * scale, h = c.height / K * scale;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.globalAlpha *= alpha;
  ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore();
}
// Bottom-centre anchored.
const stand = (ctx, name, x, y, scale = 1) => { const c = S[name]; if (c) drawSprite(ctx, name, x, y - c.height / K * scale / 2, scale); };
export function label(ctx, s, x, y, { size = 15, color = PAL.white, align = 'center', alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${size}px "Londrina Solid", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = SH; ctx.fillText(s, x + 1, y + 1.5); ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}

export async function makeSprites() {
  // ---- moons
  make('moon', 52, 52, x => {
    sheet(x, PAL.white, circ(26, 25, 22), 2.4);
    x.save(); x.beginPath(); x.arc(26, 25, 22, 0, TAU); x.clip(); x.fillStyle = PAL.yellow; x.beginPath(); x.arc(31, 23, 20, 0, TAU); x.fill(); x.restore();
    x.fillStyle = PAL.orange; for (const [a, b, r] of [[19, 31, 2.6], [30, 36, 1.8], [33, 16, 2.2]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
    x.fillStyle = PAL.night; x.beginPath(); x.arc(26, 6.5, 1.3, 0, TAU); x.fill();
  });
  make('moon-bg', 30, 30, x => {
    sheet(x, PAL.white, circ(15, 14, 11), 1.6);
    x.save(); x.beginPath(); x.arc(15, 14, 11, 0, TAU); x.clip(); x.fillStyle = PAL.yellow; x.beginPath(); x.arc(18, 13, 10, 0, TAU); x.fill(); x.restore();
  });
  make('moon-small', 20, 20, x => { x.fillStyle = 'rgba(255,247,248,0.25)'; x.beginPath(); x.arc(10, 10, 9, 0, TAU); x.fill(); x.fillStyle = PAL.white; x.beginPath(); x.arc(10, 10, 5, 0, TAU); x.fill(); });
  // ---- 13F
  make('seat', 76, 100, x => {
    sheet(x, PAL.night, rr(17, 86, 6, 12, 2)); sheet(x, PAL.night, rr(53, 86, 6, 12, 2));            // legs
    sheet(x, PAL.blue, rr(14, 8, 48, 66, 12), 2.4);                                                    // back
    sheet(x, PAL.white, rr(20, 5, 36, 20, 7));                                                         // headrest cover
    sheet(x, PAL.blue, rr(10, 66, 56, 22, 8), 2.4);                                                    // cushion
    sheet(x, PAL.cyan, rr(3, 52, 11, 30, 5)); sheet(x, PAL.cyan, rr(62, 52, 11, 30, 5));               // armrests
    x.fillStyle = 'rgba(43,15,84,0.28)'; x.fillRect(14, 62, 48, 4);                                    // fold
    x.strokeStyle = PAL.night; x.lineWidth = 2.6; x.beginPath(); x.moveTo(12, 76); x.lineTo(64, 76); x.stroke();   // belt
    sheet(x, PAL.yellow, rr(32, 71, 12, 10, 2), 1);
    x.fillStyle = PAL.white; x.beginPath(); x.arc(29, 40, 5.5, 0, TAU); x.arc(47, 40, 5.5, 0, TAU); x.fill();     // eyes
    x.fillStyle = PAL.night; x.beginPath(); x.arc(30, 39, 2.4, 0, TAU); x.arc(48, 39, 2.4, 0, TAU); x.fill();
    text(x, '13F', 38, 15, 11, PAL.plum);
  });
  make('soapbox', 84, 30, x => {
    sheet(x, PAL.orange, rr(4, 4, 76, 22, 2), 2.4);
    x.strokeStyle = PAL.plum; x.lineWidth = 1.2; for (const y of [11, 19]) { x.beginPath(); x.moveTo(5, y); x.lineTo(79, y); x.stroke(); }
    text(x, 'SOAP', 42, 15.5, 12, PAL.night);
  });
  make('tray', 44, 34, x => {
    sheet(x, PAL.white, rr(2, 18, 40, 6, 2)); sheet(x, PAL.night, rr(4, 24, 3, 9, 1), 0.8);
    sheet(x, PAL.coral, poly(27, 8, 37, 8, 35, 18, 29, 18));                                           // cup
    sheet(x, PAL.night, rr(9, 2, 1.6, 16, 0.5), 0.6); sheet(x, PAL.yellow, poly(10.6, 2, 21, 5, 10.6, 9), 0.8);   // flag
  });
  make('card', 26, 34, x => {
    sheet(x, PAL.white, rr(3, 3, 20, 28, 2));
    x.fillStyle = PAL.cyan; x.fillRect(6, 6, 14, 7); x.fillStyle = PAL.coral; x.beginPath(); x.arc(13, 20, 3.4, 0, TAU); x.fill();
    x.fillStyle = PAL.night; x.fillRect(6, 26, 14, 1.4); x.fillRect(6, 15, 9, 1.2);
  });
  make('lightcone', 60, 80, x => {
    x.fillStyle = 'rgba(255,218,69,0.4)'; x.beginPath(); x.moveTo(27, 6); x.lineTo(33, 6); x.lineTo(54, 78); x.lineTo(6, 78); x.closePath(); x.fill();
    sheet(x, PAL.yellow, rr(24, 1, 12, 7, 3), 1);
  });
  make('call', 18, 18, x => { sheet(x, PAL.white, rr(2, 2, 14, 14, 4)); x.fillStyle = PAL.orange; x.beginPath(); x.arc(9, 7, 2.4, 0, TAU); x.fill(); x.fillRect(5.6, 10, 6.8, 4); });
  make('someone', 30, 120, x => {
    sheet(x, PAL.night, poly(8, 118, 11, 30, 15, 18, 19, 30, 22, 118), 1);
    sheet(x, PAL.night, circ(15, 12, 8), 1);
    x.fillStyle = PAL.white; x.beginPath(); x.arc(12, 11, 1.7, 0, TAU); x.arc(18, 11, 1.7, 0, TAU); x.fill();
  });
  S.someone = Sp.outline(S.someone, PAL.cyan, 2);
  // ---- helpers
  make('moth', 22, 16, x => {
    sheet(x, PAL.cyan, poly(11, 8, 1, 2, 3, 13), 1); sheet(x, PAL.cyan, poly(11, 8, 21, 2, 19, 13), 1);
    sheet(x, PAL.white, poly(11, 8, 5, 11, 8, 15), 0.6); sheet(x, PAL.white, poly(11, 8, 17, 11, 14, 15), 0.6);
    x.fillStyle = PAL.night; x.beginPath(); x.ellipse(11, 8, 1.6, 4.5, 0, 0, TAU); x.fill();
  });
  make('moth-up', 22, 16, x => {
    sheet(x, PAL.cyan, poly(11, 8, 6, 0, 7, 13), 1); sheet(x, PAL.cyan, poly(11, 8, 16, 0, 15, 13), 1);
    x.fillStyle = PAL.night; x.beginPath(); x.ellipse(11, 8, 1.6, 4.5, 0, 0, TAU); x.fill();
  });
  make('lantern', 22, 54, x => {
    sheet(x, PAL.night, rr(9.6, 16, 2.8, 36, 1), 1); sheet(x, PAL.night, rr(5, 50, 12, 3, 1), 0.8);
    sheet(x, PAL.yellow, poly(6, 4, 16, 4, 14.5, 16, 7.5, 16), 1); sheet(x, PAL.night, poly(4.5, 4, 17.5, 4, 11, 0.5), 0.6);
  });
  make('lighter', 30, 50, x => {
    sheet(x, PAL.night, rr(22, 3, 1.8, 44, 0.6), 0.8); x.fillStyle = PAL.yellow; x.beginPath(); x.arc(22.9, 3.5, 2.6, 0, TAU); x.fill();
    sheet(x, PAL.coral, poly(5, 48, 8, 20, 18, 20, 21, 48), 1.4);                                      // coat
    sheet(x, PAL.white, circ(13, 14, 6), 1); sheet(x, PAL.plum, poly(5.5, 11, 20.5, 11, 17, 5, 9, 5), 1);         // head, cap
    x.strokeStyle = PAL.coral; x.lineWidth = 3; x.beginPath(); x.moveTo(17, 26); x.lineTo(23, 22); x.stroke();
    x.fillStyle = PAL.night; x.beginPath(); x.arc(11, 14.5, 1, 0, TAU); x.arc(15.4, 14.5, 1, 0, TAU); x.fill();
  });
  make('stall', 58, 54, x => {
    sheet(x, PAL.night, rr(7, 18, 2.6, 34, 1), 0.8); sheet(x, PAL.night, rr(48.4, 18, 2.6, 34, 1), 0.8);
    sheet(x, PAL.plum, rr(5, 34, 48, 18, 2), 2);                                                       // counter
    sheet(x, PAL.white, poly(2, 20, 8, 6, 50, 6, 56, 20), 2);                                          // awning
    x.fillStyle = PAL.coral; for (let i = 0; i < 4; i++) { const a = 8 + i * 12, b = 2 + i * 15.4; x.beginPath(); x.moveTo(a, 6); x.lineTo(a + 6, 6); x.lineTo(b + 7.7, 20); x.lineTo(b, 20); x.closePath(); x.fill(); }
    x.fillStyle = PAL.white; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(6.5 + i * 9, 20, 4.5, 0, Math.PI); x.fill(); }
    for (const [a, b] of [[17, 30], [29, 29], [41, 30]]) { x.fillStyle = PAL.white; x.beginPath(); x.arc(a, b, 5, 0, TAU); x.fill(); x.fillStyle = PAL.yellow; x.beginPath(); x.arc(a + 1, b - 0.5, 3.9, 0, TAU); x.fill(); }
  });
  make('hand', 18, 30, x => {
    sheet(x, PAL.white, rr(5.5, 16, 7, 14, 2), 1);
    sheet(x, PAL.white, x => { x.roundRect(3, 7, 12, 12, 4); for (let i = 0; i < 4; i++) x.roundRect(3 + i * 3.1, 1 + (i % 3 ? 0 : 2), 2.7, 9, 1.3); x.roundRect(0.5, 10, 3.4, 7, 1.5); }, 1);
  });
  make('sign', 46, 40, x => {
    sheet(x, PAL.night, rr(21.8, 18, 2.4, 22, 0.6), 0.8); sheet(x, PAL.white, rr(2, 3, 42, 22, 2), 1.6);
    text(x, 'PLEASE REMAIN', 23, 10, 7, PAL.night); text(x, 'SEATED', 23, 18.5, 8.5, PAL.coral);
  });
  // ---- the town
  const house = (name, w, h, wall, roof, kind) => make(name, w + 8, h + 8, x => {
    const rh = kind === 'flat' ? 6 : h * 0.36;
    sheet(x, wall, rr(4, 4 + rh, w, h - rh + 4, 1), 2);
    if (kind === 'flat') sheet(x, roof, rr(1, 4, w + 6, 8, 2), 1.4); else sheet(x, roof, poly(0, 6 + rh, 4 + w / 2, 3, w + 8, 6 + rh), 1.6);
    x.fillStyle = PAL.yellow;
    const cols = Math.max(1, Math.floor(w / 15));
    for (let i = 0; i < cols; i++) for (let j = 0; j < Math.floor((h - rh - 8) / 16); j++) x.fillRect(4 + (i + 0.5) * w / cols - 3.5, 12 + rh + j * 16, 7, 9);
    x.fillStyle = PAL.night; x.fillRect(4 + w / 2 - 3.5, h - 6, 7, 14);
  });
  house('house-a', 38, 52, PAL.plum, PAL.coral); house('house-b', 30, 64, PAL.blue, PAL.night); house('house-c', 46, 44, PAL.coral, PAL.plum);
  house('house-d', 34, 58, PAL.orange, PAL.plum, 'flat'); house('house-e', 28, 46, PAL.plum, PAL.night);
  make('church', 60, 116, x => {
    sheet(x, PAL.blue, rr(6, 62, 48, 54, 1), 2); sheet(x, PAL.blue, rr(20, 34, 20, 40, 1), 2);
    sheet(x, PAL.night, poly(17, 36, 30, 2, 43, 36), 1.6); sheet(x, PAL.night, poly(3, 64, 30, 50, 57, 64), 1.6);
    x.fillStyle = PAL.yellow; x.beginPath(); x.arc(30, 48, 4.5, 0, TAU); x.fill(); x.beginPath(); x.roundRect(14, 76, 8, 16, [4, 4, 0, 0]); x.roundRect(38, 76, 8, 16, [4, 4, 0, 0]); x.fill();
    x.fillStyle = PAL.night; x.beginPath(); x.roundRect(25, 96, 10, 20, [5, 5, 0, 0]); x.fill();
  });
  make('hall', 96, 100, x => {
    sheet(x, PAL.white, rr(8, 38, 80, 62, 1), 2.4);
    sheet(x, PAL.plum, poly(2, 40, 48, 14, 94, 40), 2);
    sheet(x, PAL.white, rr(40, 4, 16, 16, 1), 1.4); x.fillStyle = PAL.night; x.beginPath(); x.arc(48, 12, 5, 0, TAU); x.fill();
    x.strokeStyle = PAL.yellow; x.lineWidth = 1.2; x.beginPath(); x.moveTo(48, 12); x.lineTo(48, 8.5); x.moveTo(48, 12); x.lineTo(50.5, 13); x.stroke();
    x.fillStyle = PAL.blue; for (const a of [16, 34, 56, 74]) x.fillRect(a, 72, 7, 28);
    x.fillStyle = PAL.yellow; x.fillRect(38, 46, 20, 16);                                              // balcony door
    sheet(x, PAL.plum, rr(26, 62, 44, 6, 1), 1.6);                                                     // balcony
    x.fillStyle = PAL.night; x.fillRect(42, 82, 12, 18);
    text(x, 'FALLOW', 48, 31, 9, PAL.white);
  });
  make('fitch', 30, 44, x => {
    sheet(x, PAL.night, poly(5, 44, 7, 22, 23, 22, 25, 44), 1.4);                                      // coat
    sheet(x, PAL.orange, poly(8, 23, 12, 23, 23, 40, 19, 40), 0.6);                                    // sash
    sheet(x, PAL.white, circ(15, 16, 6.4), 1);
    sheet(x, PAL.night, rr(9, 1, 12, 10, 1), 1); sheet(x, PAL.night, rr(5.5, 9.5, 19, 2.6, 1), 0.8);   // top hat
    x.fillStyle = PAL.coral; x.fillRect(9, 7, 12, 2);
    x.fillStyle = PAL.night; x.beginPath(); x.arc(12.6, 15.5, 1, 0, TAU); x.arc(17.4, 15.5, 1, 0, TAU); x.fill();
    x.strokeStyle = PAL.night; x.lineWidth = 1.6; x.beginPath(); x.moveTo(10.5, 19.5); x.quadraticCurveTo(15, 17.4, 19.5, 19.5); x.stroke();   // moustache
    sheet(x, PAL.yellow, circ(20, 29, 2.2), 0.5);                                                      // chain of office
  });
  await Promise.all([
    svgCut('rosette', 'tabler--rosette-filled', 24, PAL.coral), svgCut('scope', 'mdi--telescope', 34, PAL.white),
    svgCut('vest', 'uix-solid--life-vest', 34, PAL.yellow), svgCut('stall-src', 'pinhead--market-stall', 26, PAL.white),
    svgCut('lamp-src', 'iconaut--street-lamp-solid', 26, PAL.yellow),
  ]);
  // the rosette gets its paper centre; the shop tiles for stalls and lanterns reuse the fetched shapes
  { const x = S.rosette.getContext('2d'); x.save(); x.scale(K, K); x.fillStyle = PAL.yellow; x.beginPath(); x.arc(16, 14.6, 5, 0, TAU); x.fill(); text(x, '13F', 16, 15, 5.5, PAL.night); x.restore(); }
}

// ---------- the scene ----------
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let cache = null;
function plan(W, H) {
  if (cache && cache.W === W && cache.H === H) return cache;
  seed = 13;
  const wide = W > 600, cx = W / 2, trackY = Math.round(H * 0.275), ground = H - (wide ? 62 : 50);
  const moons = [];
  for (let i = 0; i < 150 && moons.length < (wide ? 74 : 46); i++) {
    const x = 10 + rnd() * (W - 20), y = 14 + rnd() * (ground - 90), r = 0.55 + rnd() * 0.6;
    if (Math.abs(x - cx) < 86 && y < trackY + 120) continue;
    if (Math.abs(x - cx) < 215 && Math.abs(y - trackY) < 36) continue;
    if (moons.some(m => Math.hypot(m.x - x, m.y - y) < 21)) continue;
    moons.push({ x, y, r, ph: rnd() * TAU, tilt: (rnd() - 0.5) * 0.5 });
  }
  moons.sort((a, b) => a.ph - b.ph);   // the order they disappear in
  const stars = Array.from({ length: wide ? 70 : 40 }, () => ({ x: rnd() * W, y: rnd() * ground * 0.9, r: 0.5 + rnd() * 0.9 }));
  // houses: [sprite, x], left and right of the middle
  const kinds = ['house-a', 'house-b', 'house-c', 'house-d', 'house-e'];
  const houses = [];
  const sidew = cx - 62;
  const nSide = wide ? 4 : 2;
  for (let s = 0; s < 2; s++) for (let i = 0; i < nSide; i++) {
    const t = (i + 0.5) / nSide, x = s ? cx + 62 + t * sidew : t * sidew;
    houses.push({ k: kinds[(i * 2 + s * 3) % 5], x: x + (rnd() - 0.5) * 8, sc: wide ? 1 : 0.86 });
  }
  const slots = (n, y, gap0 = 48) => Array.from({ length: n }, (_, i) => { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2); return { x: cx + side * (gap0 + 6 + (j + 0.5) * (cx - gap0 - 10) / Math.ceil(n / 2)), y }; });
  cache = {
    W, H, wide, cx, trackY, ground, moons, stars, houses,
    seatY: ground + (wide ? 26 : 22),
    stalls: slots(wide ? 8 : 6, ground + (wide ? 50 : 42), 50), lanterns: slots(wide ? 14 : 10, ground + (wide ? 20 : 16), 44),
    lighters: slots(wide ? 6 : 4, ground + (wide ? 34 : 28), 70), signs: slots(wide ? 6 : 4, ground + (wide ? 58 : 48), 96),
    moths: Array.from({ length: 48 }, () => ({ a: rnd() * TAU, r: 0.3 + rnd() * 0.7, sp: 0.4 + rnd() * 0.8, x: rnd(), y: rnd(), ph: rnd() * TAU })),
  };
  return cache;
}
export const layoutOf = plan;
const drawn = n => (n <= 0 ? 0 : Math.max(Math.min(n, 6), Math.ceil(Math.pow(n, 0.45))));
export const mothsDrawn = n => Math.min(48, drawn(n));

// Everything bought, for the finished world.
export const fullWorld = () => ({ moth: 7000, lantern: 170, lighter: 23, stall: 65, shade: 21, window: 3, skyShare: 0, small: true,
  one: { rosette: 1, soapbox: 1, lit: 1, signs: 1, tray: 1, follow: 1, card: 1, light: 1, meteors: 1, call: 1, scope: 1, vest: 1 } });

// view: { moth, lantern, lighter, stall, shade, window, one, skyShare (0..1 of the sky still hung), small }
// st: { mx (moon x or null), shade (0..1 down), winHalf, glow, calm, hands (raised 0..1) }
export function paintScene(ctx, W, H, view, T, st) {
  const L = plan(W, H), { cx, trackY, ground, wide } = L, one = view.one || {};
  // sky
  ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.white; for (const s of L.stars) { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(T * 0.7 + s.x); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  // meteors (the permit): thin paper streaks through the gaps
  if (one.meteors) {
    for (let i = 0; i < 2; i++) {
      const p = st.calm ? 0.5 : ((T * 0.16 + i * 0.53) % 1), id = Math.floor(T * 0.16 + i * 0.53) * 7 + i * 3;
      if (p > 0.34 && !st.calm) continue;
      const q = st.calm ? 0.5 : p / 0.34, x0 = ((id * 97) % 100) / 100 * W * 0.8 + W * 0.2, y0 = 8 + ((id * 41) % 50);
      const x = x0 - q * 120, y = y0 + q * 54;
      ctx.strokeStyle = PAL.cyan; ctx.globalAlpha = 0.9 * (1 - q); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y - 15); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  // far hills
  sheet(ctx, PAL.blue, x => { x.moveTo(0, H); x.lineTo(0, ground - 34); x.quadraticCurveTo(W * 0.22, ground - 78, W * 0.46, ground - 30); x.quadraticCurveTo(W * 0.74, ground - 84, W, ground - 40); x.lineTo(W, H); x.closePath(); }, 0);
  ctx.fillStyle = 'rgba(43,15,84,0.45)'; ctx.fillRect(0, ground - 90, W, H);
  // the promised moons still hanging
  const hung = Math.ceil(L.moons.length * view.skyShare);
  for (let i = 0; i < hung; i++) {
    const m = L.moons[i], sway = st.calm ? 0 : Math.sin(T * 0.6 + m.ph) * 2.2;
    ctx.strokeStyle = 'rgba(255,247,248,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(m.x, 0); ctx.lineTo(m.x + sway, m.y - 9 * m.r); ctx.stroke();
    drawSprite(ctx, 'moon-bg', m.x + sway, m.y, m.r, m.tilt);
  }
  // the small one
  if (view.small) drawSprite(ctx, 'moon-small', cx, trackY, 1.25);
  else if (one.scope) drawSprite(ctx, 'moon-small', cx + (wide ? 150 : 104), trackY - 34, 0.55, 0, 0.8);
  // the moon on the wire
  if (st.mx != null) {
    ctx.strokeStyle = 'rgba(255,247,248,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(st.mx, 0); ctx.lineTo(st.mx, trackY - 20); ctx.stroke();
    drawSprite(ctx, 'moon', st.mx, trackY, 1, Math.sin(st.mx * 0.03) * 0.12);
  }
  // 13F's window: a shard of fuselage with the shade in it
  const wh = st.winHalf, pw = wh * 2 + 44, ph = 118, px = cx - pw / 2, py = trackY - ph / 2, wy = trackY - 36, whh = 72;
  if (st.glow > 0) { ctx.fillStyle = PAL.yellow; ctx.globalAlpha = 0.25 * st.glow; ctx.beginPath(); ctx.roundRect(px - 7, py - 7, pw + 14, ph + 14, 30); ctx.fill(); ctx.globalAlpha = 1; }
  sheet(ctx, PAL.white, x => { x.roundRect(px, py, pw, ph, 24); x.roundRect(cx - wh, wy, wh * 2, whh, 22); }, 3.4);
  ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - wh - 3, wy - 3, wh * 2 + 6, whh + 6, 24); ctx.stroke();
  ctx.fillStyle = PAL.night; for (const [a, b] of [[px + 9, py + 9], [px + pw - 9, py + 9], [px + 9, py + ph - 9], [px + pw - 9, py + ph - 9]]) { ctx.beginPath(); ctx.arc(a, b, 1.7, 0, TAU); ctx.fill(); }
  // the shade: its lip always shows; its teeth are the Sharper Shade
  { const lip = 9 + st.shade * (whh - 9), teeth = Math.min(12, 1 + Math.ceil((view.shade || 0) / 2));
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - wh, wy, wh * 2, whh, 22); ctx.clip();
    ctx.fillStyle = SH; ctx.fillRect(cx - wh, wy, wh * 2, lip + 5);
    ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.moveTo(cx - wh, wy); ctx.lineTo(cx - wh, wy + lip);
    const tw = wh * 2 / teeth; for (let i = 0; i < teeth; i++) { ctx.lineTo(cx - wh + (i + 0.5) * tw, wy + lip + (view.shade ? 5 : 0)); ctx.lineTo(cx - wh + (i + 1) * tw, wy + lip); }
    ctx.lineTo(cx + wh, wy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAL.white; ctx.fillRect(cx - 7, wy + lip - 6, 14, 3);
    ctx.restore(); }
  // the town
  drawSprite(ctx, 'church', wide ? 64 : 34, ground - (wide ? 44 : 34), wide ? 1 : 0.8);
  for (const h of L.houses) stand(ctx, h.k, h.x, ground + 6, h.sc);
  { const hx = W - (wide ? 76 : 44), sc = wide ? 1 : 0.78; stand(ctx, 'hall', hx, ground + 8, sc); drawSprite(ctx, 'fitch', hx, ground + 8 - 51 * sc, sc * 0.62); }
  // the street
  sheet(ctx, PAL.plum, x => { x.moveTo(0, H); x.lineTo(0, ground + 4); x.quadraticCurveTo(cx, ground - 12, W, ground + 4); x.lineTo(W, H); x.closePath(); }, -2.4);
  ctx.fillStyle = 'rgba(43,15,84,0.3)'; ctx.beginPath(); ctx.ellipse(cx, H + 6, W * 0.7, 30, 0, 0, TAU); ctx.fill();
  if (one.call) stand(ctx, 'someone', wide ? 22 : 13, H + 4, wide ? 1 : 0.82);
  // lanterns, lamplighters, stalls, signs
  const nl = Math.min(L.lanterns.length, drawn(view.lantern));
  const glowAt = (x, y, r) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,218,69,0.2)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  for (let i = 0; i < nl; i++) { const p = L.lanterns[i], sc = wide ? 1 : 0.85; glowAt(p.x, p.y - 44 * sc, 12 * sc); stand(ctx, 'lantern', p.x, p.y, sc); }
  const ng = Math.min(L.lighters.length, drawn(view.lighter));
  for (let i = 0; i < ng; i++) { const p = L.lighters[i], bob = st.calm ? 0 : Math.sin(T * 1.3 + i) * 1.2; stand(ctx, 'lighter', p.x, p.y + bob, wide ? 0.9 : 0.78); }
  const ns = Math.min(L.stalls.length, drawn(view.stall));
  for (let i = 0; i < ns; i++) {
    const p = L.stalls[i], sc = wide ? 0.95 : 0.8;
    if (one.lit) glowAt(p.x, p.y - 26 * sc, 33 * sc);
    stand(ctx, 'stall', p.x, p.y, sc);
    if (one.lit) { ctx.fillStyle = PAL.yellow; for (const d of [-20, 20]) { ctx.beginPath(); ctx.arc(p.x + d * sc, p.y - 30 * sc, 2.6, 0, TAU); ctx.fill(); } }
  }
  if (one.signs) for (let i = 0; i < L.signs.length; i++) stand(ctx, 'sign', L.signs[i].x, L.signs[i].y + 4, wide ? 0.9 : 0.74);
  // hands raised (the last plea, and after)
  if (st.hands > 0) { const n = wide ? 22 : 13; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * W, up = Math.min(1, st.hands * 1.6 - (i % 5) * 0.12); if (up > 0 && Math.abs(x - cx) > 46) drawSprite(ctx, 'hand', x, H + 16 - up * (34 + (i % 3) * 7), 1.1, ((i % 4) - 1.5) * 0.08); } }
  // 13F and what it has been given
  const sy = L.seatY, sc = wide ? 0.92 : 0.8, lift = one.soapbox ? 18 * sc : 0;
  if (one.light) { ctx.save(); ctx.globalCompositeOperation = 'screen'; drawSprite(ctx, 'lightcone', cx, sy - lift - 70 * sc, sc * 1.25); ctx.restore(); }
  if (one.soapbox) stand(ctx, 'soapbox', cx, sy + 3, sc);
  if (one.scope) stand(ctx, 'scope', cx + 58 * sc, sy + 2, sc);
  stand(ctx, 'seat', cx, sy - lift, sc);
  if (one.vest) drawSprite(ctx, 'vest', cx, sy - lift - 46 * sc, sc * 0.92);
  if (one.rosette) drawSprite(ctx, 'rosette', cx + 17 * sc, sy - lift - 74 * sc, sc);
  if (one.tray) drawSprite(ctx, 'tray', cx - 52 * sc, sy - lift - 26 * sc, sc);
  if (one.card) drawSprite(ctx, 'card', cx - 30 * sc, sy - lift - 14 * sc, sc * 0.6, -0.2);
  if (one.call) drawSprite(ctx, 'call', cx - 16 * sc, sy - lift - 104 * sc, sc * 0.9);
  // moths
  const nm = mothsDrawn(view.moth);
  for (let i = 0; i < nm; i++) {
    const m = L.moths[i], follow = one.follow && i % 3 === 0 && !view.small, t = st.calm ? m.ph : T * m.sp + m.ph;
    let x, y;
    // with only the small one left they won't go up: they sit along the street in a row
    if (view.small) { drawSprite(ctx, 'moth', (i + 0.5) / nm * W, ground - 6 + (i % 2) * 5, 0.8); continue; }
    if (follow) { x = cx + Math.cos(t * 1.4) * (wh + 30 + m.r * 10); y = trackY + Math.sin(t * 1.9) * 54; }
    else { x = m.x * W + Math.cos(t) * 16; y = 16 + m.y * (ground - 96) + Math.sin(t * 1.7) * 9; }
    drawSprite(ctx, !st.calm && Math.sin(T * 14 + m.ph) > 0 ? 'moth-up' : 'moth', x, y, 0.8, Math.sin(t) * 0.3);
  }
}
