'use strict';
/* Scenery: trees, rocks, crops, buildings, furniture and item icons. Sprites are cached by key. */
const propCache = new Map();
function sprite(key, w, h, ax, ay, draw, o = {}) {
  let c = propCache.get(key);
  if (!c) { const p = new Px(w, h, ax, ay); draw(p); if (o.outline !== false) p.outline(o.ot ?? .78); propCache.set(key, c = spr(p, ax, ay)); }
  return c;
}
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const LEAF = { spring: R.leaf, summer: ramp('#0f2f2a', '#17502f', '#2c7a38', '#5aa03c', '#a3cc52'), autumn: R.leafA, winter: R.snow };

/* ---- trees ---- */
function treeOak(season, v) {
  return sprite('oak' + season + v, 72, 82, 36, 76, p => {
    const r = RNG(v * 77 + 5), bare = season === 'winter', L = season === 'autumn' ? (v % 3 === 0 ? R.leafA : v % 3 === 1 ? mixr(R.leafA, R.red, .45) : mixr(R.leafA, R.yellow, .5)) : v % 4 === 3 && season === 'spring' ? R.leafP : LEAF[season];
    p.part(q => { q.cap(0, -2, 0, -26, 4.6, 3.6, R.bark, { d: 1, tex: (x, y) => ((x * 2 + (y >> 2)) % 4 === 0 ? -.16 : 0) }); q.cap(-2, -2, -7, 0, 2.4, 1, R.bark).cap(2, -2, 7, 0, 2.4, 1, R.bark); });
    if (bare) {
      const br = (x, y, a, l, w) => { if (l < 4) return; const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; p.cap(x, y, nx, ny, w, w * .7, R.bark); p.cap(x, y - w * .7, nx, ny - w * .6, .8, .5, R.snow, { lo: .5 }); br(nx, ny, a - .5 - r() * .3, l * .68, w * .66); br(nx, ny, a + .45 + r() * .3, l * .7, w * .66); };
      br(0, -22, -1.57, 13, 3); br(0, -20, -2.4, 11, 2.2); br(0, -21, -.7, 11, 2.2); return;
    }
    const bl = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .4; bl.push([Math.cos(a) * 15, -42 + Math.sin(a) * 9, 9.6 + r() * 2]); }
    bl.sort((a, b) => b[1] - a[1]); bl.push([-6, -48, 11], [7, -50, 10.5], [0, -57, 9.5], [-1, -43, 10]);
    for (const [x, y, s] of bl) p.part(q => q.ell(x, y, s, s * .86, L, { d: 1.5 }));
    if (v % 4 === 1 && season !== 'spring') for (let i = 0; i < 7; i++) { const x = r.range(-18, 18), y = r.range(-56, -36); p.ell(x, y, 1.7, 1.7, season === 'summer' ? R.red : R.yellow); }
  });
}
function treePine(v, snow) {
  return sprite('pine' + v + snow, 60, 92, 30, 86, p => {
    p.part(q => q.cap(0, -1, 0, -18, 3.4, 3, R.bark, { d: .9 })); const n = 5, H = 66 + (v % 3) * 6, C = snow === 'char' ? R.black : R.pine;
    for (let i = 0; i < n; i++) {
      const t = i / n, y0 = -11 - t * H * .82, w = 21 * (1 - t) + 4, h = 21 - i * 1.4;
      p.part(q => {
        const pts = [[0, y0 - h]], z = 6; for (let j = 0; j <= z; j++) { const u = 1 - j / z * 2; pts.push([u * w, y0 + (j % 2 ? -3 : 1) + (1 - Math.abs(u)) * 2.4]); }
        q.poly(pts, C, (x, y) => .74 - (x + w) / (w * 2) * .5 + (y0 - y) / h * .2, { d: 1.3 });
        if (snow === true) q.poly([[0, y0 - h], [w * .5, y0 - h * .36], [w * .24, y0 - h * .42], [0, y0 - h * .3], [-w * .28, y0 - h * .44], [-w * .52, y0 - h * .34]], R.snow, (x) => .85 - x * .02);
      });
    }
  });
}
function treeDead(v, kind) {
  return sprite('dead' + v + (kind || ''), 64, 72, 32, 66, p => {
    const r = RNG(v * 31 + 9), C = kind === 'char' ? R.black : kind === 'bog' ? R.darkwood : R.bark;
    const br = (x, y, a, l, w) => { if (l < 3.6) return; const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; p.cap(x, y, nx, ny, w, w * .7, C); if (kind === 'bog' && l < 9) p.cap(nx, ny, nx, ny + 5 + r() * 5, .7, .4, R.bog); br(nx, ny, a - .55 - r() * .4, l * .66, w * .66); br(nx, ny, a + .5 + r() * .4, l * .7, w * .66); };
    p.cap(-2, -1, -7, 1, 2.4, 1, C).cap(2, -1, 7, 1, 2.4, 1, C); br(0, -1, -1.6 + (r() - .5) * .3, 20, 4.2);
    if (kind === 'char') for (let i = 0; i < 5; i++) p.dot(r.range(-3, 3), r.range(-24, -3), R.fire[2 + (i % 2)]);
  });
}
const treeWillow = v => sprite('willow' + v, 84, 84, 42, 78, p => {
  p.part(q => { q.cap(0, -1, -2, -30, 5.4, 4, R.darkwood, { d: 1 }); q.cap(-3, -1, -9, 1, 2.6, 1, R.darkwood).cap(3, -1, 9, 1, 2.6, 1, R.darkwood); });
  const C = R.bog; for (const [x, y, s] of [[-14, -42, 11], [14, -42, 11], [0, -50, 13], [-8, -54, 9], [9, -54, 9]]) p.part(q => q.ell(x, y, s, s * .7, C, { d: 1.3 }));
  for (let i = 0; i < 17; i++) { const x = -26 + i * 3.2, l = 18 + hash2(i, v) * 16; p.cap(x, -42 + Math.abs(x) * .18, x + (hash2(i, v, 3) - .5) * 3, -42 + l, 1.6, .7, C, { b: -.12 + (i % 3) * .1, d: 1 }); }
});
const bush = (season, v) => sprite('bush' + season + v, 34, 26, 17, 22, p => {
  const L = season === 'autumn' ? R.leafA : LEAF[season]; for (const [x, y, s] of [[-7, -6, 6], [7, -6, 6], [0, -8, 7.4], [-2, -4.6, 6]]) p.part(q => q.ell(x, y, s, s * .82, L, { d: 1.4 }));
  if (v % 3 === 0 && season !== 'winter') for (const [x, y] of [[-6, -8], [2, -10], [6, -6], [-1, -5], [9, -7]]) p.ell(x, y, 1.3, 1.3, season === 'spring' ? R.pink : R.red);
});
const stump = () => sprite('stump', 24, 18, 12, 14, p => { p.cap(0, -2, 0, -6, 5.6, 5.2, R.bark, { d: 1 }); p.ell(0, -7.6, 5.2, 2.8, R.wood, { lo: .4 }); p.ell(0, -7.6, 2.6, 1.3, R.wood, { hi: .6 }); });
const logSpr = () => sprite('log', 44, 22, 22, 17, p => { p.cap(-13, -5, 13, -5, 5, 5, R.bark, { d: 1, tex: (x, y) => (y + (x >> 3)) % 4 === 0 ? -.15 : 0 }); p.part(q => q.ell(14, -5, 3.4, 5, R.wood)); p.ell(14, -5, 1.6, 2.6, R.wood, { hi: .5 }); p.ell(-6, -9.4, 4.4, 1.6, R.leaf); });
const mushroom = (v, c) => sprite('mush' + v + c, 18, 18, 9, 15, p => { const C = R[c || 'red']; p.cap(0, -1, 0, -5, 1.7, 1.5, R.cream); p.part(q => q.ell(0, -7, 5, 3.6, C, { clip: (x, y) => y < 1.6 })); p.dot(-2, -8, R.white[4]).dot(1, -9, R.white[4]).dot(2, -7, R.white[4]); });

/* ---- rocks and ore ---- */
const ORE = { copper: R.copper, iron: R.sandstone, moon: R.moon, ember: R.fire, coal: R.black, gem: R.purple, gold: R.gold };
function rock(size, pal, v, ore) {
  const s = [5.4, 8.4, 13][size];
  return sprite('rock' + size + pal + v + (ore || ''), Math.ceil(s * 2 + 8), Math.ceil(s * 1.9 + 8), Math.ceil(s + 4), Math.ceil(s * 1.9 + 3), p => {
    const r = RNG(v * 13 + size), C = R[pal], pts = [], n = 8, cy = -s * .72;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, q = s * (.86 + r() * .2); pts.push([Math.cos(a) * q, cy + Math.sin(a) * q * (Math.sin(a) > 0 ? .62 : .9)]); }
    p.poly(pts, C, (x, y) => .74 - (x + s) / (s * 2) * .34 - (y - cy + s) / (s * 2) * .34 + (hash2(x >> 1, y >> 1, v) - .5) * .08, { d: .6 });
    p.poly([[-s * .5, cy - s * .55], [s * .1, cy - s * .72], [s * .3, cy - s * .1], [-s * .3, cy + s * .05]], C, .86, { d: .5 });
    p.line(s * .3, cy - s * .1, s * .5, cy + s * .4, C[1]).line(-s * .3, cy, -s * .42, cy + s * .4, C[1]);
    if (ore) { const O = ORE[ore]; for (let i = 0; i < 5 + size * 2; i++) { const a = r() * TAU, q = r() * s * .66; p.part(z => z.ell(Math.cos(a) * q, cy + Math.sin(a) * q * .7, 1.5 + r() * 1.1, 1.3 + r(), O, { b: .1 })); } }
  });
}

/* ---- crops ---- */
const CROP_ART = {
  leafy(p, s, C, h, spread) { const n = [2, 3, 5, 7, 7][s]; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * spread; p.cap(Math.cos(a) * 1.5, -2, Math.cos(a) * h * .8, -2 + Math.sin(a) * h, .9 + s * .22, 1 + s * .12, C, { b: (i % 2) * .12 - .06 }); } },
  turnip(p, s) { this.leafy(p, s, R.leaf, 3 + s * 2, 2.2); if (s === 4) { p.part(q => q.ell(0, -2.4, 4, 3.4, R.white)); p.ell(-.4, -4, 3.4, 1.9, R.purple, { lo: .4 }); } },
  leek(p, s) { for (let i = -1; i <= 1; i++) p.cap(i, -1, i * (2 + s), -4 - s * 2.8, .9 + s * .12, .7, R.teal, { b: i * .1 }); if (s === 4) { p.cap(0, -1, 0, -6, 1.9, 1.6, R.white); p.cap(-1.6, -12, -6, -14, 1, .6, R.teal).cap(1.6, -13, 6, -13, 1, .6, R.teal); } },
  pea(p, s) { p.cap(0, 0, 0, -5 - s * 3.2, .8, .7, R.wood); for (let i = 0; i < s * 2 + 1; i++) p.ell((i % 2 ? 2.6 : -2.6), -2 - i * 1.8, 2, 1.5, R.leaf); if (s === 4) for (const [x, y] of [[-4, -6], [3.6, -9], [-3, -13], [3.4, -4]]) p.part(q => q.cap(x, y, x + 1, y + 3, 1.1, .9, R.green, { b: .24 })); },
  cabbage(p, s) { if (s < 2) return this.leafy(p, s, R.leaf, 4 + s, 2.6); for (const [x, y] of [[-4, -3], [4, -3], [0, -1.6]]) p.part(q => q.ell(x * (s / 4), y, 2 + s * .8, 1.6 + s * .5, R.leafD, { b: .1 })); p.part(q => q.ell(0, -3 - s * .5, 1.6 + s * .8, 1.4 + s * .75, R.leaf, { d: 1, b: .08 })); },
  strawberry(p, s) { for (const [x, y] of [[-3, -3], [3, -3], [0, -5]].slice(0, s < 1 ? 1 : 3)) p.part(q => q.ell(x * (.4 + s * .17), y, 1.4 + s * .55, 1.2 + s * .45, R.leaf)); if (s === 3) p.dot(-2, -5, R.white[4]).dot(3, -4, R.white[4]); if (s === 4) for (const [x, y] of [[-4, -1.6], [3.4, -2], [0, -4]]) { p.part(q => q.ell(x, y, 1.8, 2, R.red)); p.dot(x - .5, y, R.yellow[4]); } },
  onion(p, s) { for (let i = -2; i <= 2; i++) if (Math.abs(i) <= s) p.cap(i * .6, -2, i * 1.4, -5 - s * 2, .7, .5, R.green, { b: .1 }); if (s === 4) p.part(q => q.ell(0, -2.4, 3.8, 3.2, R.orange, { d: .4 })); },
  /* heavy heads that nod, with whiskers */
  barley(p, s) {
    if (s < 2) { for (let i = 0; i < 3 + s; i++) { const x = (i - 1 - s * .5) * 2.6; p.line(x, 0, x * 1.4, -3 - s * 3, R.green[3 + (i % 2)]); } return; }
    const n = s === 2 ? 5 : 6, l = [0, 0, 9, 12, 13][s], W = s >= 4 ? R.thatch : R.green, H = s >= 4 ? R.yellow : s === 3 ? R.leaf : R.green;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, x = u * 9, t = u * 15, y = -l + Math.abs(u) * 4 + (i % 2) * 1.6; p.line(x, 0, t, y, W[i % 2 ? 2 : 3]); if (i % 2 && s < 4) p.line(x, -3, x + (u < 0 ? -3 : 3), -6, W[3]); if (s < 3) continue; const d = u < 0 ? -1 : 1, hx = t + d * 2.2; p.part(q => { q.cap(t, y - .6, hx, y - 4.6, 1.5, 1.7, H).cap(hx, y - 4.6, hx + d * 1.6, y - 2.6, 1.6, 1, H); }); p.line(hx, y - 6, hx + d * 2, y - 9, H[4]).line(hx + d, y - 5, hx + d * 4, y - 7, H[3]); if (s >= 4) p.dot(hx, y - 5, H[4]).dot(t + d, y - 2, H[1]); }
  },
  beet(p, s) { this.leafy(p, s, R.leaf, 3 + s * 2, 2); if (s > 1) for (let i = -1; i <= 1; i++) p.line(0, -2, i * 2.4, -3 - s * 1.6, R.crimson[3]); if (s === 4) p.part(q => q.ell(0, -2.2, 3.8, 3.2, R.crimson)); },
  hops(p, s) { p.cap(-4, 0, -4, -6 - s * 3, .7, .7, R.wood).cap(4, 0, 4, -6 - s * 3, .7, .7, R.wood); for (let i = 0; i < 2 + s * 2; i++) p.ell(Math.sin(i * 2.1) * 4, -2 - i * 1.7, 2, 1.6, R.leaf); if (s === 4) for (const [x, y] of [[-4, -7], [0, -10], [4, -8], [-2, -14], [3, -15]]) p.part(q => q.cap(x, y, x, y + 2.4, 1.6, .8, R.slime)); },
  melon(p, s) { for (let i = 0; i < 2 + s; i++) p.ell(Math.cos(i * 2.4) * (2 + s), -1.6 - (i % 2), 2, 1.4, R.leaf); if (s >= 3) p.part(q => q.ell(0, s === 4 ? -5 : -3, s === 4 ? 6 : 3, s === 4 ? 5 : 2.6, R.green, { tex: (x) => (x % 4 < 2 ? -.18 : .05) })); },
  poppy(p, s) { p.cap(0, 0, 0, -3 - s * 2.4, .7, .6, R.green); this.leafy(p, Math.min(s, 2), R.leaf, 3 + s * .7, 2.6); if (s === 3) p.ell(0, -11, 1.6, 2, R.red); if (s === 4) { p.part(q => q.ell(0, -13, 4.4, 3.4, R.red)); p.ell(0, -13, 1.4, 1.2, R.black); } },
  carrot(p, s) { for (let i = -2; i <= 2; i++) { p.cap(0, -2, i * (1 + s * .5), -4 - s * 2, .6, .5, R.green, { b: .14 }); if (s > 1) p.ell(i * (1 + s * .5), -4 - s * 2, 1.5, 1.2, R.green); } if (s === 4) p.part(q => q.ell(0, -1.8, 2.8, 2.4, R.orange)); },
  gourd(p, s) { for (let i = 0; i < 2 + s; i++) p.ell(Math.cos(i * 2.2) * (2 + s * 1.2), -1.6 - (i % 2), 2.2, 1.5, R.leafD, { b: .1 }); if (s >= 3) p.part(q => { const k = s === 4 ? 1 : .55; q.ell(-3 * k, -5 * k, 4 * k, 4.6 * k, R.orange).ell(3 * k, -5 * k, 4 * k, 4.6 * k, R.orange, { b: -.1 }).ell(0, -5 * k, 3.4 * k, 5 * k, R.orange); q.cap(0, -9 * k, 1, -12 * k, .9, .8, R.green); }); },
  grape(p, s) { p.cap(-5, 0, -5, -14, .8, .8, R.wood).cap(5, 0, 5, -14, .8, .8, R.wood).cap(-6, -13, 6, -13, .8, .8, R.wood); for (let i = 0; i < 1 + s * 2; i++) p.ell(-5 + (i * 3.7) % 11, -13 + (i % 3) * 2, 2.2, 1.7, R.leaf); if (s === 4) for (const x of [-3, 2]) for (const [a, b] of [[0, 0], [2, 0], [1, 2], [0, 1.4], [1, 3.6]]) p.ell(x + a, -9 + b, 1.2, 1.2, R.purple); },
  garlic(p, s) { for (let i = -1; i <= 1; i++) p.cap(i * .5, -1, i * 2, -4 - s * 2.2, .7, .5, R.green, { b: .1 }); if (s === 4) p.part(q => { q.ell(-1.4, -2, 2.4, 2.6, R.white).ell(1.6, -2, 2.4, 2.6, R.white, { b: -.08 }); q.cap(0, -4, 0, -6, .8, .6, R.white); }); },
  frostcap(p, s) { const k = .4 + s * .17; for (const [x, h, r] of [[-3, 5, 2.6], [3, 6, 3], [0, 9, 3.6]].slice(0, Math.max(1, s))) p.part(q => { q.cap(x * k, 0, x * k, -h * k, 1.2 * k + .3, 1 * k + .2, R.white); q.ell(x * k, -h * k - 1, r * k + .8, r * k * .7 + .5, R.ice); }); },
  emberroot(p, s) { for (let i = -2; i <= 2; i++) if (Math.abs(i) <= s) p.poly([[i * 1.2 - 1.2, -1], [i * (1 + s * .5), -4 - s * 2.4 - (i % 2 ? 0 : 2)], [i * 1.2 + 1.2, -1]], R.fire, (x, y) => .3 - y * .05); if (s === 4) p.part(q => q.ell(0, -2, 3.4, 2.8, R.ember, { b: .15 })); },
  moonpetal(p, s) { p.cap(0, 0, 0, -3 - s * 2.2, .7, .6, R.teal); p.ell(-2, -2, 2, 1.1, R.teal).ell(2, -3, 2, 1.1, R.teal); if (s === 3) p.ell(0, -10, 1.8, 2.4, R.moon); if (s === 4) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; p.part(q => q.ell(Math.cos(a) * 3, -12 + Math.sin(a) * 2.6, 2.2, 1.9, R.moon)); } p.ell(0, -12, 1.4, 1.3, R.yellow, { lo: .6 }); } },
  bloodthistle(p, s) { p.cap(0, 0, 0, -3 - s * 2.4, .8, .7, R.leafD); for (let i = 0; i < s + 1; i++) p.cap(0, -2 - i * 2, i % 2 ? 3 : -3, -4 - i * 2, .8, .4, R.leafD, { b: .1 }); if (s >= 3) { p.part(q => q.ell(0, -4 - s * 2.4, 2.4, 2, R.leafD)); p.poly([[-3, -5 - s * 2.4], [-3.6, -9 - s * 2.4], [-1, -7 - s * 2.4], [0, -10 - s * 2.4], [1.4, -7 - s * 2.4], [3.8, -9 - s * 2.4], [3, -5 - s * 2.4]], R.crimson, .75); } }
};
const cropSprite = (id, stage) => sprite('crop' + id + stage, 26, 28, 13, 24, p => (CROP_ART[id] ? CROP_ART[id](p, stage) : CROP_ART.turnip(p, stage)), { ot: .72 });

/* ---- buildings ---- */
const brick = (r, u, v, s = 0) => { const row = Math.floor(v / 5), off = row % 2 * 5, c = Math.floor((u + off + 1000) / 10), h = hash2(c, row, s); return (v % 5 === 4 || (u + off + 1000) % 10 === 9) ? r[1] : r[v % 5 === 0 ? 4 : h > .72 ? 3 : h < .18 ? 1 + 1 : h > .5 ? 3 : 2]; };
function roof(p, x0, x1, yb, yt, r, style, inset = 5) {
  p.part(q => {
    const w = x1 - x0;
    q.poly([[x0, yb], [x1, yb], [x1 - inset, yt], [x0 + inset, yt]], r, (x, y) => {
      const v = y - yt, u = x - x0, t = v / (yb - yt);
      if (style === 'thatch') return .78 - t * .34 - (hash2(Math.floor(u / 1), Math.floor(v / 9), 7) - .5) * .34 - (u / w) * .16;
      const row = Math.floor(v / 5), o = row % 2 * 4, c = Math.floor((u + o) / 8), f = v - row * 5;
      return (f > 3.6 ? .16 : (u + o) % 8 < 1 ? .28 : .74 - t * .16 - (u / w) * .2) + (hash2(c, row, 3) - .5) * .2;
    }, { d: .35 });
    if (style === 'thatch') for (let x = Math.ceil(x0); x < x1; x++) { const h = 1 + Math.floor(hash2(x, 5) * 3); for (let i = 0; i < h; i++) q.raw(q.ox + x, q.oy + yb + i, r[i === h - 1 ? 0 : 1]); }
    q.poly([[x0 + inset - 2, yt - 2], [x1 - inset + 2, yt - 2], [x1 - inset + 2, yt + 2], [x0 + inset - 2, yt + 2]], r, (x, y) => y < yt ? .95 : .55);
    q.rect(x0, yb - 1, w, 1, r[0]);
  });
}
function windowAt(p, x, y, w, h, lit, frame = R.darkwood) {
  p.rect(x - 1, y - 1, w + 2, h + 2, frame[1]); p.rect(x, y, w, h, (i, j) => lit ? (j < 2 ? R.fire[3] : R.yellow[4 - ((i + j) % 5 === 0)]) : (i + j < 5 ? R.ice[3] : (i + j) % 6 === 0 ? R.blue[4] : R.blue[2]));
  p.rect(x + (w >> 1), y, 1, h, frame[2]); p.rect(x, y + (h >> 1), w, 1, frame[2]); p.rect(x - 2, y + h + 1, w + 4, 1, frame[3]);
}
function doorAt(p, x, y, w, h, r = R.wood, open) {
  p.rect(x - 2, y - h - 1, w + 4, h + 1, R.stone[2]); p.rect(x - 2, y - h - 1, w + 4, 1, R.stone[4]);
  p.rect(x, y - h, w, h, (i, j) => open ? R.black[j < 3 ? 0 : 1] : j === 0 && (i === 0 || i === w - 1) ? R.stone[1] : i % 4 === 3 ? r[0] : r[i % 4 === 0 ? 3 : 2]);
  if (!open) { p.rect(x, y - h + 4, w, 1, R.iron[1]).rect(x, y - 5, w, 1, R.iron[1]); p.rect(x + w - 3, y - (h >> 1), 1, 2, R.gold[4]); } p.rect(x - 3, y, w + 6, 2, R.stone[3]);
}
/* A timber-framed house. o: w, wh (wall height), rh (roof height), roof ramp, style, wall, door x, win [[x,y,w,h]], chim x, sign, dormer, stone */
function house(key, o, lit) {
  const w = o.w, wh = o.wh || 26, rh = o.rh || 30, H = wh + rh + 30, ax = (w >> 1) + 12;
  return sprite('house' + key + (lit ? 'L' : ''), w + 24, H, ax, H - 6, p => {
    const L = -(w >> 1), W = o.wall || R.plaster, T = o.timber || R.darkwood;
    if (o.chim != null) p.part(q => { q.rect(o.chim - 5, -wh - rh - 12, 11, 26, (i, j) => brick(R.stone, i, j, 2)); q.rect(o.chim - 6, -wh - rh - 14, 13, 3, (i, j) => R.stone[j === 0 ? 4 : 2]); q.rect(o.chim - 3, -wh - rh - 14, 7, 1, R.black[1]); });
    p.part(q => {
      q.rect(L, -wh, w, wh, (i, j) => { const sh = j < 6 ? 1.1 : 0, n = hash2(i >> 1, j >> 1, 1) * .5; if (o.stone) { const c = brick(R.stone, i, j, 4); return j < 5 ? mixc(c, INK, .3) : c; } return W[clamp(Math.floor(3.5 + n - sh - (i / w) * .7), 1, 4)]; });
      if (!o.stone) {
        const beam = (x, y, bw, bh) => q.rect(x, y, bw, bh, (i, j) => bw < bh ? T[i === 0 ? 3 : i === bw - 1 ? 1 : 2] : T[j === 0 ? 3 : j === bh - 1 ? 1 : 2]);
        const n = Math.max(2, Math.round(w / 20)), st = (w - 3) / n;
        for (let i = 0; i < n; i++) if (!(o.win || []).some(z => z[0] + z[2] > L + i * st + 3 && z[0] < L + (i + 1) * st) && !(o.door != null && o.door + 8 > L + i * st && o.door - 8 < L + (i + 1) * st)) { const a = L + i * st + 3, b = L + (i + 1) * st; for (let k = 0; k < 2; k++) (i % 2 ? q.line(a, -4 - k, b, -wh + 5 - k, T[2 - k]) : q.line(a, -wh + 5 - k, b, -4 - k, T[2 - k])); }
        for (let i = 0; i <= n; i++) beam(Math.round(L + i * st), -wh, 3, wh); beam(L, -wh, w, 3); if (o.floors) beam(L, -Math.round(wh / 2) - 1, w, 3);
      }
      q.rect(L - 1, -5, w + 2, 5, (i, j) => brick(R.stone, i, j + 5, 9));
    });
    for (const z of o.win || []) windowAt(p, z[0], z[1], z[2] || 9, z[3] || 9, lit);
    if (o.door != null) doorAt(p, o.door - 5, 0, 11, 17, o.doorR || R.wood, o.open);
    if (o.awning) p.part(q => q.poly([[o.awning[0], -18], [o.awning[1], -18], [o.awning[1] + 3, -9], [o.awning[0] - 3, -9]], R.red, (x) => ((x + 200) % 8 < 4 ? .8 : .45)));
    p.rect(L, -wh, w, 3, (i, j) => mixc(T[1], INK, .4));
    roof(p, L - 6, L + w + 6, -wh + 4, -wh - rh, o.roof || R.tileR, o.style, o.inset ?? 6);
    if (o.dormer != null) p.part(q => { const x = o.dormer, y = -wh - rh * .3; q.poly([[x - 10, y + 4], [x + 10, y + 4], [x + 10, y - 6], [x, y - 17], [x - 10, y - 6]], W, .72); q.line(x - 10, y + 3, x + 9, y + 3, T[1]); windowAt(q, x - 4, y - 7, 8, 8, lit); for (let k = 0; k < 4; k++) q.line(x - 13, y - 3 + k - 2, x, y - 18 + k - 2, (o.roof || R.tileR)[3 - (k > 1)]).line(x, y - 18 + k - 2, x + 13, y - 3 + k - 2, (o.roof || R.tileR)[2 - (k > 1)]); });
    if (o.sign) p.part(q => { const x = L - 2; q.rect(x - 8, -wh + 6, 12, 1, R.iron[2]); q.rect(x - 9, -wh + 8, 11, 10, (i, j) => R.wood[i === 0 || j === 0 ? 4 : i === 10 || j === 9 ? 1 : 3]); SIGNS[o.sign](q, x - 4, -wh + 13); });
    if (o.ivy) for (let i = 0; i < 26; i++) { const x = L + w - 4 - hash2(i, 3) * 12, y = -hash2(i, 4) * wh; p.ell(x, y, 2, 1.6, R.leafD, { b: .1 }); }
    if (o.extra) o.extra(p, lit);
  });
}
const SIGNS = {
  mug(p, x, y) { p.rect(x - 2, y - 2, 4, 5, R.gold[3]).rect(x - 2, y - 3, 4, 1, R.white[4]).rect(x + 2, y - 1, 1, 3, R.gold[2]); },
  anvil(p, x, y) { p.rect(x - 3, y - 2, 7, 2, R.iron[1]).rect(x - 1, y, 3, 2, R.iron[1]).rect(x - 2, y + 2, 5, 1, R.iron[1]); },
  leaf(p, x, y) { p.ell(x, y, 3, 2.4, R.leaf); p.line(x - 3, y + 2, x + 2, y - 2, R.leaf[0]); },
  axe(p, x, y) { p.line(x - 3, y + 3, x + 2, y - 3, R.wood[1]); p.rect(x, y - 3, 3, 3, R.steel[3]); },
  sword(p, x, y) { p.line(x - 3, y + 3, x + 3, y - 3, R.steel[4]); p.line(x - 3, y, x, y + 3, R.gold[2]); }
};
const HOUSES = {
  farm: { w: 74, wh: 27, rh: 30, roof: R.thatch, style: 'thatch', door: 0, win: [[-28, -19, 10, 9], [18, -19, 10, 9]], chim: 24, dormer: -18 },
  farm2: { w: 104, wh: 30, rh: 34, roof: R.tileR, door: 0, win: [[-44, -20, 11, 10], [-26, -20, 11, 10], [16, -20, 11, 10], [34, -20, 11, 10]], chim: 36, dormer: -26, ivy: 1 },
  tavern: { w: 112, wh: 46, rh: 34, roof: R.tileR, floors: 1, door: -4, win: [[-46, -38, 10, 9], [-24, -38, 10, 9], [-2, -38, 10, 9], [22, -38, 10, 9], [40, -38, 10, 9], [-46, -17, 12, 10], [22, -17, 12, 10], [40, -17, 10, 10]], chim: 38, dormer: 16, sign: 'mug' },
  smithy: { w: 84, wh: 28, rh: 28, roof: R.tileB, stone: 1, door: -24, win: [[-6, -20, 9, 9]], chim: 26, sign: 'anvil', extra(p, lit) { p.part(q => { q.rect(12, -20, 26, 20, (i, j) => j < 2 ? R.darkwood[2] : R.black[1]); q.rect(18, -11, 14, 11, (i, j) => brick(R.stone, i, j, 6)); q.rect(20, -9, 10, 6, (i, j) => R.fire[clamp(4 - Math.floor(Math.hypot(i - 5, j - 5) / 1.8), 1, 4)]); }); } },
  shop: { w: 84, wh: 28, rh: 30, roof: R.tileG, door: -22, win: [[8, -19, 20, 11]], chim: -26, sign: 'leaf', awning: [4, 32], dormer: 14 },
  cottage: { w: 64, wh: 25, rh: 27, roof: R.thatch, style: 'thatch', door: -12, win: [[8, -18, 10, 9]], chim: 18 },
  cottageB: { w: 66, wh: 26, rh: 28, roof: R.tileB, door: 14, win: [[-22, -19, 10, 9]], chim: -18, dormer: -4 },
  carpenter: { w: 86, wh: 28, rh: 30, roof: R.tileR, door: 20, win: [[-32, -19, 10, 9], [-12, -19, 10, 9]], chim: 32, sign: 'axe' },
  barn: { w: 92, wh: 32, rh: 34, roof: R.tileR, wall: R.red, timber: R.cream, door: null, win: [], extra(p) { p.part(q => { q.rect(-14, -26, 28, 26, (i, j) => i % 7 === 0 ? R.red[0] : R.red[2]); q.rect(-14, -26, 28, 2, R.cream[4]).rect(-14, -2, 28, 2, R.cream[4]).rect(-15, -26, 2, 26, R.cream[4]).rect(13, -26, 2, 26, R.cream[4]); q.line(-12, -24, 0, -3, R.cream[4]).line(12, -24, 0, -3, R.cream[4]); q.rect(-1, -26, 2, 26, R.red[0]); }); } },
  coop: { w: 54, wh: 22, rh: 22, roof: R.thatch, style: 'thatch', wall: R.wood, timber: R.darkwood, door: null, win: [[12, -16, 8, 7]], extra(p) { p.rect(-14, -11, 10, 11, (i, j) => R.black[1]); p.line(-12, 0, -4, 5, R.wood[3]).line(-11, 1, -3, 6, R.wood[1]); } },
  hut: { w: 52, wh: 23, rh: 34, roof: mixr(R.thatch, R.bog, .6), style: 'thatch', wall: R.bog, door: -4, win: [[10, -17, 8, 8]], chim: 14, inset: 14 },
  mill: { w: 46, wh: 52, rh: 26, roof: R.tileR, stone: 1, door: 0, win: [[-5, -42, 9, 9]], inset: 16 }
};
const houseSprite = (k, lit) => house(k, HOUSES[k], lit);

const chapel = lit => sprite('chapel' + (lit ? 'L' : ''), 150, 172, 74, 164, p => {
  p.part(q => { q.rect(-24, -46, 80, 46, (i, j) => { const c = brick(R.sandstone, i, j, 3); return j < 8 ? mixc(c, INK, .3) : c; }); for (const x of [-24, 4, 28, 50]) q.rect(x, -44, 6, 44, (i, j) => R.sandstone[i < 2 ? 4 : i > 4 ? 1 : 3]); });
  for (const x of [-10, 16, 40]) { p.part(q => { q.ell(x, -26, 5.4, 6, R.darkwood); q.rect(x - 5, -26, 11, 14, R.darkwood[1]); }); p.rect(x - 4, -28, 9, 15, (i, j) => lit ? R.yellow[3 + ((i + j) % 3 === 0)] : [R.red[3], R.blue[3], R.yellow[3], R.teal[3], R.purple[3]][(Math.floor(i / 3) * 2 + Math.floor(j / 4)) % 5]); p.rect(x, -31, 1, 18, R.darkwood[1]); }
  roof(p, -28, 62, -42, -76, R.tileB, '', 6);
  p.part(q => q.rect(-58, -84, 36, 84, (i, j) => brick(R.sandstone, i, j, 8))); for (const x of [-60, -24]) p.part(q => q.rect(x, -86, 5, 86, (i) => R.sandstone[i < 2 ? 4 : i > 3 ? 1 : 3]));
  p.part(q => { q.ell(-40, -66, 8, 8, R.darkwood); }); p.rect(-46, -72, 13, 13, (i, j) => { const d = Math.hypot(i - 6, j - 6), a = Math.floor((Math.atan2(j - 6, i - 6) + 4) * 2); return d > 6.4 ? R.darkwood[1] : d < 2 ? R.yellow[4] : lit ? R.yellow[3 + a % 2] : [R.red[3], R.blue[3], R.purple[3], R.teal[3]][a % 4]; });
  doorAt(p, -47, 0, 15, 24, R.darkwood);
  p.part(q => q.poly([[-64, -82], [-16, -82], [-40, -134]], R.tileB, (x, y) => { const row = Math.floor((y + 200) / 5); return ((y + 200) % 5 > 3.8 ? .18 : .74 - (x + 64) * .011) + (hash2(Math.floor((x + row % 2 * 4 + 100) / 8), row) - .5) * .16; })); p.rect(-41, -148, 3, 16, R.gold[3]).rect(-45, -143, 11, 3, R.gold[3]).rect(-41, -148, 1, 16, R.gold[4]);
});
const keep = lit => sprite('keep' + (lit ? 'L' : ''), 212, 176, 106, 168, p => {
  const S = R.stone, crn = (x, y, w) => { for (let i = 0; i < w; i += 10) p.part(q => q.rect(x + i, y - 7, 6, 8, (a, b) => S[a === 0 || b === 0 ? 4 : a === 5 ? 1 : 3])); };
  p.part(q => q.rect(-60, -74, 120, 74, (i, j) => { const c = brick(S, i, j, 5); return j < 4 ? mixc(c, INK, .2) : c; })); crn(-60, -74, 120);
  p.part(q => q.rect(-30, -106, 60, 40, (i, j) => brick(S, i, j, 6))); crn(-31, -106, 60);
  for (const s of [-1, 1]) { const x = s * 76; p.part(q => { q.rect(x - 20, -100, 40, 100, (i, j) => { const c = brick(S, i, j, 7 + s); return i > 28 ? mixc(c, INK, .32) : i < 5 ? mixc(c, S[4], .3) : c; }); q.rect(x - 23, -104, 46, 8, (i, j) => S[j < 2 ? 4 : i > 32 ? 1 : 2]); }); crn(x - 23, -104, 44); roof(p, x - 20, x + 20, -110, -146, R.tileB, '', 17); p.rect(x - 1, -164, 2, 18, R.wood[1]); p.part(q => q.poly([[x + 1, -163], [x + 17, -159], [x + 1, -153]], R.red, .7)); windowAt(p, x - 4, -82, 8, 14, lit, S); windowAt(p, x - 4, -48, 8, 14, lit, S); }
  for (const x of [-44, 36]) windowAt(p, x, -56, 9, 14, lit, S); windowAt(p, -18, -94, 9, 13, lit, S); windowAt(p, 10, -94, 9, 13, lit, S);
  p.part(q => { q.ell(0, -30, 17, 16, S, { b: .1 }); q.rect(-17, -30, 34, 30, S[3]); }); p.ell(0, -29, 13, 13, [R.black[1]]); p.rect(-13, -29, 26, 29, (i, j) => i % 6 === 0 || j % 7 === 0 ? R.iron[1] : R.black[1]);
  for (const x of [-34, 26]) p.part(q => { q.poly([[x, -48], [x + 10, -48], [x + 10, -18], [x + 5, -13], [x, -18]], R.red, (u) => .72 - (u - x) * .03); q.rect(x + 3, -38, 4, 8, R.gold[3]).rect(x + 1, -36, 8, 2, R.gold[3]); });
});
const windmillSail = f => sprite('sail' + f, 108, 108, 54, 54, p => {
  for (let i = 0; i < 4; i++) { p.at(54, 54, i * Math.PI / 2 + f / 12 * Math.PI / 2); p.cap(0, 0, 47, 0, 1.6, 1, R.darkwood); p.poly([[8, 1], [46, 1], [46, 11], [8, 9]], R.cream, (x, y) => ((x + 100) % 9 < 1.4 || (y > 4 && y < 5.4)) ? .1 : .74); } p.at(54, 54); p.ell(0, 0, 4, 4, R.iron);
});

/* ---- town furniture and landmarks ---- */
const PROP = {
  /* what the goblins took from Hearthmoor this week */
  swagline: [88, 58, 44, 52, p => {
    for (const x of [-38, 38]) p.cap(x, 0, x, -42, 1.8, 1.5, R.wood, { d: .8 }).cap(x - 4, -40, x + 4, -40, 1.1, 1.1, R.wood); p.line(-38, -40, 0, -36, R.cream[2]).line(0, -36, 38, -40, R.cream[2]);
    const peg = (x, y) => p.rect(x, y - 2, 1, 4, R.wood[4]); p.part(q => { q.poly([[-34, -38], [-16, -37], [-15, -30], [-14, -21], [-22, -21], [-25, -28], [-28, -21], [-36, -21], [-35, -30]], R.white, (x) => .8 - (x + 34) * .012); q.rect(-34, -38, 18, 2, R.pink[3]); for (const [x, y] of [[-31, -32], [-26, -34], [-20, -32], [-32, -26], [-18, -26], [-24, -30]]) q.dot(x, y, R.red[3]).dot(x + 1, y, R.red[3]); q.rect(-36, -22, 8, 1, R.pink[4]).rect(-22, -22, 8, 1, R.pink[4]); });
    p.part(q => { for (let j = 0; j < 9; j++) q.rect(-9, -37 + j * 2, 5, 2, (j % 2 ? R.cream : R.blue)[3]); q.rect(-9, -20, 9, 4, R.blue[2]).rect(-1, -20, 2, 4, R.cream[3]); });
    p.part(q => { q.poly([[4, -36], [16, -37], [18, -12], [2, -12]], R.cream, (x) => .84 - (x - 4) * .03); q.poly([[4, -36], [-1, -28], [2, -26], [5, -30]], R.cream, .8).poly([[16, -37], [21, -29], [18, -26], [15, -30]], R.cream, .5); q.rect(9, -35, 1, 9, R.cream[1]); q.rect(3, -15, 14, 1, R.red[3]); });
    p.part(q => q.rect(24, -39, 11, 12, (i, j) => ((i >> 2) + (j >> 2)) % 2 ? R.red[3] : R.cream[4])); for (const [x, y] of [[-33, -38], [-18, -37], [-8, -37], [5, -36], [15, -37], [25, -38], [33, -39]]) peg(x, y);
  }],
  well: [34, 44, 17, 39, p => { p.part(q => { q.ell(0, -5, 13, 6, R.stone); q.rect(-13, -10, 26, 6, (i, j) => brick(R.stone, i, j, 1)); }); p.ell(0, -11, 12.6, 4.6, R.stone, { b: .1 }); p.ell(0, -11, 9.4, 3, R.blue, { hi: .5 }); p.rect(-12, -30, 2, 20, R.wood[2]).rect(10, -30, 2, 20, R.wood[1]); p.cap(0, -24, 0, -18, 1.8, 1.8, R.wood); roof(p, -16, 16, -27, -37, R.tileR, '', 5); }],
  fountain: [68, 62, 34, 54, p => { p.part(q => { q.ell(0, -7, 30, 13, R.stone); q.ell(0, -11, 30, 12, R.stone, { b: .12 }); }); p.ell(0, -11, 26, 9.4, R.blue, { lo: .4, d: 1 }); p.part(q => { q.cap(0, -12, 0, -26, 4, 3, R.stone); q.ell(0, -28, 11, 4.6, R.stone); }); p.ell(0, -29.4, 9, 3, R.blue, { lo: .5 }); p.part(q => { q.cap(0, -30, 0, -38, 2.4, 2, R.stone); q.ell(0, -41, 3.4, 3.4, R.gold); }); for (const x of [-7, 7]) p.line(x, -28, x * 1.6, -13, R.ice[4]).line(x + 1, -28, x * 1.6 + 1, -13, R.ice[2]); }],
  crate: [22, 24, 11, 20, p => { p.rect(-8, -14, 16, 14, (i, j) => i < 2 || i > 13 || j < 2 || j > 11 ? R.wood[i === 0 || j === 0 ? 4 : 3] : R.wood[j % 4 === 3 ? 1 : 2]); p.line(-6, -12, 5, -3, R.wood[4]); }],
  barrel: [20, 24, 10, 20, p => { p.cap(0, -4, 0, -11, 6.4, 6, R.wood, { d: .6, tex: x => (x % 4 === 0 ? -.2 : 0) }); p.ell(0, -13.4, 5.4, 2.4, R.wood, { hi: .5 }); p.rect(-6, -11, 12, 1, R.iron[2]).rect(-6, -4, 12, 1, R.iron[1]); }],
  sack: [22, 22, 11, 18, p => { p.ell(0, -6, 7, 6, R.sandstone); p.cap(0, -11, 0, -14, 2, 2.8, R.sandstone); p.rect(-2, -12, 4, 1, R.red[2]); }],
  hay: [32, 26, 16, 22, p => { p.rect(-12, -15, 24, 15, (i, j) => R.thatch[clamp(3 - Math.floor(j / 7) + (hash2(i, j >> 1) > .6 ? 1 : hash2(i, j >> 1) < .25 ? -1 : 0), 0, 4)]); p.rect(-6, -15, 1, 15, R.red[1]).rect(5, -15, 1, 15, R.red[1]); }],
  bin: [34, 30, 17, 25, p => { p.part(q => q.rect(-14, -14, 28, 14, (i, j) => i % 7 === 6 ? R.wood[0] : R.wood[j < 1 ? 4 : i % 7 === 0 ? 3 : 2])); p.part(q => q.poly([[-15, -14], [15, -14], [12, -21], [-12, -21]], R.wood, (x, y) => y < -20 ? .95 : .72 - ((x + 60) % 7 < 1 ? .4 : 0))); p.rect(-14, -10, 28, 1, R.iron[2]).rect(-2, -15, 4, 5, R.gold[3]).rect(-1, -13, 2, 2, R.gold[0]); }],
  board: [38, 40, 19, 36, p => { p.rect(-14, -28, 2, 28, R.wood[2]).rect(12, -28, 2, 28, R.wood[1]); p.part(q => q.rect(-16, -29, 32, 18, (i, j) => i < 2 || j < 2 || i > 29 || j > 15 ? R.wood[i === 0 || j === 0 ? 4 : 2] : R.darkwood[2])); for (const [x, y, w, h] of [[-12, -26, 9, 8], [-1, -25, 7, 10], [7, -26, 6, 6], [-10, -16, 6, 3]]) { p.rect(x, y, w, h, R.cream[4]); for (let i = 2; i < h - 1; i += 2) p.rect(x + 1, y + i, w - 3, 1, R.cream[1]); p.rect(x + (w >> 1), y, 1, 1, R.red[3]); } roof(p, -19, 19, -27, -34, R.tileR, '', 4); }],
  sign: [26, 28, 13, 24, p => { p.rect(-1, -18, 2, 18, R.wood[1]); p.part(q => q.poly([[-10, -19], [8, -19], [11, -15], [8, -11], [-10, -11]], R.wood, (x, y) => y < -18 ? .9 : .62)); p.rect(-7, -16, 11, 1, R.wood[0]).rect(-7, -14, 8, 1, R.wood[0]); }],
  lamp: [18, 42, 9, 38, p => { p.rect(-1, -28, 2, 28, R.iron[1]); p.rect(-1, -28, 1, 28, R.iron[3]); p.rect(-3, -2, 6, 2, R.iron[2]); p.part(q => { q.rect(-3, -35, 6, 7, (i, j) => i === 0 || i === 5 ? R.iron[1] : R.fire[3 + (j > 1 && j < 5)]); q.poly([[-5, -34], [5, -34], [0, -39]], R.iron, .5); }); }],
  gravestone0: [20, 24, 10, 20, p => { p.ell(0, -9, 6, 6, R.stone); p.rect(-6, -9, 12, 9, (i) => R.stone[i < 2 ? 4 : i > 9 ? 1 : 2]); p.rect(-1, -12, 2, 7, R.stone[1]).rect(-3, -10, 6, 2, R.stone[1]); p.ell(-4, -1, 3, 1.4, R.leafD); }],
  gravestone1: [20, 26, 10, 22, p => { p.rect(-1, -18, 4, 18, (i) => R.stone[i < 1 ? 4 : i > 2 ? 1 : 2]); p.rect(-6, -14, 14, 4, (i, j) => R.stone[j < 1 ? 4 : j > 2 ? 1 : 2]); }],
  gravestone2: [22, 20, 11, 16, p => { p.poly([[-7, 0], [-6, -10], [1, -12], [6, -8], [7, 0]], R.stone, (x) => .66 - x * .04); p.line(-2, -11, 1, -4, R.stone[1]).line(1, -4, -1, 0, R.stone[1]); }],
  column: [22, 46, 11, 41, p => { p.rect(-7, -4, 14, 4, (i, j) => R.sandstone[j === 0 ? 4 : 2]); p.rect(-5, -32, 10, 28, (i) => R.sandstone[[4, 3, 4, 3, 2, 3, 2, 1, 2, 1][i]]); p.poly([[-5, -32], [-4, -37], [0, -34], [3, -38], [5, -32]], R.sandstone, .6); }],
  statue: [36, 64, 18, 58, p => { p.part(q => q.rect(-13, -12, 26, 12, (i, j) => R.stone[j < 2 ? 4 : i > 20 ? 1 : 2])); const s = bodyFrame({ skinR: R.stone, hair: 'short', hairR: R.stone, top: 'mail', topR: R.stone, legR: R.stone, bootR: R.stone, tabR: R.stone, beltR: R.stone, capeR: R.stone, helm: 'nasal', helmR: R.stone, gloveR: R.stone, id: -1 }, 0, 0, 2), c = s.getContext('2d').getImageData(0, 0, s.width, s.height), d = new Uint32Array(c.data.buffer); for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) { const v = d[y * s.width + x]; if (v) { const l = ((v & 255) * .3 + ((v >> 8) & 255) * .59 + ((v >> 16) & 255) * .11) / 256; p.raw(p.ox - s.ax + x, p.oy - 11 - s.ay + y, R.stone[clamp(Math.floor(l * 5.6), 0, 4)]); } } p.rect(8, -44, 2, 30, R.stone[3]).rect(5, -24, 8, 2, R.stone[4]); }],
  waystone: [30, 46, 15, 41, p => { p.poly([[-9, 0], [-8, -26], [-3, -35], [5, -33], [9, -22], [9, 0]], R.stone, (x, y) => .74 - (x + 9) * .03 - (y + 35) * .006, { d: .7 }); p.ell(0, 0, 12, 3, R.stone, { hi: .7 }); for (const [a, b, c, d] of [[-3, -26, 3, -26], [0, -28, 0, -18], [-4, -14, 4, -20], [-3, -10, 3, -10], [0, -14, 0, -7]]) p.line(a, b, c, d, R.ice[4]); }],
  tent: [58, 46, 29, 40, p => { p.poly([[-25, 0], [0, -34], [25, 0]], R.red, (x) => ((x + 100) % 12 < 6 ? .78 : .48) - x * .005); p.poly([[-7, 0], [0, -26], [7, 0]], [R.black[0], R.black[1]], .6); p.cap(0, -33, 0, -38, 1, 1, R.wood); }],
  tentG: [58, 46, 29, 40, p => { p.poly([[-25, 0], [0, -32], [25, 0]], R.leather, (x) => .68 - x * .012); p.poly([[-7, 0], [0, -24], [7, 0]], [R.black[0], R.black[1]], .6); p.cap(-3, -30, 3, -37, 1, 1, R.wood).cap(3, -30, -3, -37, 1, 1, R.wood); }],
  anvil: [28, 22, 14, 18, p => { p.rect(-6, -5, 12, 5, (i, j) => R.wood[j === 0 ? 4 : 2]); p.part(q => { q.poly([[-11, -13], [8, -13], [8, -9], [3, -8], [4, -5], [-5, -5], [-4, -8], [-7, -9]], R.iron, (x, y) => y < -12 ? .95 : .5); }); }],
  furnace: [36, 46, 18, 41, p => { p.part(q => q.poly([[-14, 0], [-12, -22], [-6, -34], [6, -34], [12, -22], [14, 0]], R.stone, (x, y, a, b) => { const c = Math.floor((y + 60) / 5); return ((y + 60) % 5 < 1 ? .3 : (x + 100 + c % 2 * 4) % 8 < 1 ? .32 : .7) - x * .016; })); p.ell(0, -8, 7, 7, [R.black[0]]); p.ell(0, -6.4, 5.4, 5, R.fire, { b: .1 }); }],
  cookpot: [30, 34, 15, 30, p => { p.line(-11, 0, 0, -24, R.wood[1]).line(11, 0, 0, -24, R.wood[2]).line(-10, 0, 1, -24, R.wood[3]); p.ell(0, -10, 7, 6, R.iron); p.ell(0, -14, 6, 2, R.orange); p.line(0, -23, 0, -16, R.iron[1]); for (const x of [-4, 0, 4]) p.ell(x, -2, 2.4, 2.6, R.fire); }],
  chest: [26, 24, 13, 19, p => { p.part(q => q.rect(-10, -9, 20, 9, (i, j) => i % 6 === 5 ? R.wood[0] : R.wood[2])); p.part(q => q.poly([[-10, -9], [-9, -14], [-5, -16], [5, -16], [9, -14], [10, -9]], R.wood, (x, y) => .82 + (y + 16) * -.05)); p.rect(-10, -9, 20, 1, R.gold[2]).rect(-7, -16, 2, 16, R.gold[3]).rect(5, -16, 2, 16, R.gold[2]).rect(-2, -11, 4, 5, R.gold[4]).rect(-1, -9, 2, 2, INK); }],
  chestOpen: [26, 30, 13, 25, p => { p.part(q => q.poly([[-10, -9], [-9, -19], [9, -19], [10, -9]], R.wood, .3)); p.rect(-8, -12, 16, 4, (i, j) => hash2(i, j) > .4 ? R.gold[4] : R.gold[2]); p.part(q => q.rect(-10, -9, 20, 9, (i, j) => i % 6 === 5 ? R.wood[0] : R.wood[2])); p.rect(-10, -9, 20, 1, R.gold[3]).rect(-7, -9, 2, 9, R.gold[3]).rect(5, -9, 2, 9, R.gold[2]); }],
  minemouth: [92, 70, 46, 62, p => { p.part(q => q.poly([[-42, 0], [-40, -26], [-30, -44], [-12, -56], [14, -55], [32, -42], [41, -24], [42, 0]], R.stone, (x, y) => .7 - (x + 42) * .005 - (y + 56) * .003 + (hash2(Math.floor(x / 6), Math.floor(y / 5), 4) - .5) * .3, { d: .8 })); p.ell(0, -22, 19, 20, [R.black[0]]); p.rect(-19, -22, 38, 22, R.black[0]); const beam = (a, b, c, d) => p.part(q => q.cap(a, b, c, d, 2.6, 2.6, R.wood, { d: .8 })); beam(-20, 0, -19, -34); beam(20, 0, 19, -34); beam(-24, -36, 24, -36); p.part(q => { q.rect(-3, -33, 6, 6, (i, j) => R.fire[3 + ((i + j) % 2)]); }); p.rect(-10, -3, 20, 1, R.iron[2]).rect(-12, 0, 24, 1, R.iron[3]); }],
  crypt: [84, 82, 42, 74, p => { p.part(q => q.rect(-32, -40, 64, 40, (i, j) => brick(R.stone, i, j, 11))); for (const x of [-32, -16, 10, 26]) p.part(q => q.rect(x, -40, 6, 40, (i) => R.stone[i < 2 ? 4 : i > 4 ? 1 : 3])); p.part(q => q.poly([[-38, -38], [38, -38], [0, -64]], R.stone, (x, y) => .74 - x * .005)); p.part(q => q.ell(0, -48, 5, 5, R.bone)); p.rect(-3, -49, 2, 2, INK).rect(1, -49, 2, 2, INK); p.rect(-10, -30, 20, 30, R.black[0]); p.ell(0, -30, 10, 5, [R.black[0]]); for (let i = 0; i < 4; i++) p.rect(-9 + i, -6 + i * 2, 18 - i * 2, 1, R.stone[1]); }],
  banner: [20, 48, 10, 43, p => { p.rect(-1, -40, 2, 40, R.wood[2]); p.part(q => q.poly([[-7, -38], [7, -38], [7, -16], [0, -11], [-7, -16]], R.red, (x, y) => .7 - x * .03 + Math.sin(y * .5) * .08)); p.rect(-1, -33, 2, 12, R.gold[3]).rect(-4, -29, 8, 2, R.gold[3]); p.rect(-9, -40, 18, 2, R.wood[3]); }],
  cart: [54, 36, 27, 31, p => { p.part(q => q.rect(-18, -18, 34, 9, (i, j) => i % 8 === 7 ? R.wood[0] : R.wood[j === 0 ? 4 : 2])); for (let i = 0; i < 6; i++) p.ell(-13 + i * 5, -19, 3.4, 3, [R.orange, R.leaf, R.red][i % 3]); p.cap(16, -12, 25, -6, 1, 1, R.wood); p.part(q => { q.ell(-6, -6, 6.6, 6.6, R.darkwood); q.ell(-6, -6, 4.4, 4.4, R.wood); q.line(-11, -6, -1, -6, R.darkwood[1]).line(-6, -11, -6, -1, R.darkwood[1]); }); }],
  stall: [60, 58, 30, 52, p => { p.rect(-24, -34, 2, 34, R.wood[2]).rect(22, -34, 2, 34, R.wood[1]); p.part(q => q.rect(-25, -14, 50, 14, (i, j) => i % 8 === 7 ? R.wood[0] : R.wood[j < 2 ? 4 : 2])); for (let i = 0; i < 9; i++) p.part(q => q.ell(-20 + i * 5, -16, 2.8, 2.6, [R.red, R.orange, R.leaf, R.purple, R.yellow][i % 5])); p.part(q => { q.poly([[-28, -28], [28, -28], [23, -44], [-23, -44]], R.blue, (x) => ((x + 200) % 10 < 5 ? .98 : .5)); for (let i = 0; i < 6; i++) q.ell(-23 + i * 9.4, -28, 4.6, 3.4, i % 2 ? R.white : R.blue); }); }],
  stallR: [60, 58, 30, 52, p => { p.rect(-24, -34, 2, 34, R.wood[2]).rect(22, -34, 2, 34, R.wood[1]); p.part(q => q.rect(-25, -14, 50, 14, (i, j) => i % 8 === 7 ? R.wood[0] : R.wood[j < 2 ? 4 : 2])); p.rect(-20, -18, 12, 4, R.steel[3]).rect(-4, -20, 3, 6, R.gold[3]).rect(4, -18, 6, 4, R.leather[2]).rect(13, -19, 7, 5, R.red[2]); p.part(q => { q.poly([[-28, -28], [28, -28], [23, -44], [-23, -44]], R.red, (x) => ((x + 200) % 10 < 5 ? .98 : .4)); for (let i = 0; i < 6; i++) q.ell(-23 + i * 9.4, -28, 4.6, 3.4, i % 2 ? R.cream : R.red); }); }],
  boat: [72, 30, 36, 22, p => { p.poly([[-32, -12], [32, -12], [24, 0], [-24, 0]], R.wood, (x, y) => ((y + 40) % 4 < 1 ? .2 : .6) - x * .004); p.ell(0, -12, 31, 3.6, R.darkwood, { hi: .6 }); p.rect(-12, -13, 3, 3, R.wood[3]).rect(8, -13, 3, 3, R.wood[3]); }],
  bones: [26, 16, 13, 12, p => { p.cap(-8, -2, 2, -4, 1, 1, R.bone); p.ell(6, -4, 4, 3.6, R.bone); p.rect(5, -5, 1, 2, INK).rect(8, -5, 1, 2, INK); for (let i = 0; i < 3; i++) p.line(-6 + i * 3, -7, -5 + i * 3, -1, R.bone[3]); }],
  reeds: [22, 28, 11, 24, p => { for (let i = 0; i < 6; i++) { const x = -7 + i * 2.8, h = 12 + hash2(i, 2) * 8; p.line(x * .6, 0, x, -h, R.bog[2 + i % 2]); if (i % 2) p.cap(x, -h, x, -h - 4, 1.2, 1.1, R.darkwood); } }],
  crystal: [28, 34, 14, 30, p => { for (const [x, h, w, t] of [[-6, 14, 3, -3], [6, 16, 3.4, 3], [0, 25, 4.4, 0]]) p.part(q => q.poly([[x - w, 0], [x + t - w, -h + 4], [x + t, -h], [x + t + w, -h + 4], [x + w, 0]], R.ice, (a) => a < x + t * .5 ? .86 : .45)); }],
  crystalP: [28, 34, 14, 30, p => { for (const [x, h, w, t] of [[-6, 14, 3, -3], [6, 16, 3.4, 3], [0, 25, 4.4, 0]]) p.part(q => q.poly([[x - w, 0], [x + t - w, -h + 4], [x + t, -h], [x + t + w, -h + 4], [x + w, 0]], R.purple, (a) => a < x + t * .5 ? .86 : .45)); }],
  ladder: [26, 26, 13, 20, p => { p.ell(0, -5, 10, 7, [R.black[0]]); p.ell(0, -5, 11, 8, R.stone, { clip: (x, y) => x * x / 90 + y * y / 42 > 1 }); p.rect(-5, -16, 2, 15, R.wood[3]).rect(3, -16, 2, 15, R.wood[1]); for (let i = 0; i < 4; i++) p.rect(-4, -14 + i * 4, 8, 1, R.wood[4]); }],
  ladderUp: [26, 44, 13, 40, p => { p.rect(-6, -36, 2, 36, R.wood[3]).rect(4, -36, 2, 36, R.wood[1]); for (let i = 0; i < 8; i++) p.rect(-5, -34 + i * 4, 10, 1, R.wood[4]); }],
  forgeTable: [40, 30, 20, 25, p => { p.part(q => q.rect(-16, -13, 32, 5, (i, j) => R.wood[j === 0 ? 4 : 2])); p.rect(-14, -8, 3, 8, R.wood[1]).rect(11, -8, 3, 8, R.wood[1]); p.rect(-9, -16, 8, 3, R.steel[3]).rect(3, -17, 3, 4, R.red[3]).rect(8, -15, 5, 2, R.gold[3]); }],
  nest: [26, 18, 13, 14, p => { p.ell(0, -4, 10, 4.6, R.thatch, { d: 1.4 }); p.ell(0, -5.4, 7, 2.8, R.darkwood); p.ell(-2, -6, 2, 2.4, R.white).ell(2, -6, 2, 2.4, R.cream); }],
  throne: [40, 56, 20, 50, p => { p.part(q => q.rect(-13, -46, 26, 46, (i, j) => R.stone[i < 2 ? 4 : i > 22 ? 1 : 2])); p.part(q => q.rect(-9, -40, 18, 24, R.crimson[2])); p.part(q => q.rect(-15, -18, 30, 8, R.stone[3])); p.rect(-15, -10, 30, 10, R.stone[1]); p.ell(0, -48, 4, 4, R.gold); }],
  pew: [44, 22, 22, 17, p => { p.rect(-18, -14, 36, 4, (i, j) => R.wood[j ? 2 : 4]); p.rect(-18, -8, 36, 4, (i, j) => R.wood[j ? 1 : 3]); p.rect(-16, -4, 3, 4, R.wood[1]).rect(13, -4, 3, 4, R.wood[1]); }],
  flowerbed: [36, 18, 18, 14, p => { p.rect(-15, -7, 30, 7, (i, j) => R.stone[j === 0 ? 4 : 2]); p.rect(-13, -7, 26, 3, R.soil[1]); for (let i = 0; i < 8; i++) { p.line(-12 + i * 3.4, -6, -12 + i * 3.4, -9, R.leaf[2]); p.ell(-12 + i * 3.4, -10 - i % 2, 1.7, 1.6, [R.red, R.yellow, R.white, R.purple][i % 4]); } }],
  altar: [40, 30, 20, 25, p => { p.part(q => q.rect(-16, -14, 32, 14, (i, j) => R.sandstone[j < 2 ? 4 : i > 26 ? 1 : 2])); p.rect(-10, -14, 20, 10, R.red[2]); p.rect(-10, -5, 20, 1, R.gold[3]); p.cap(-12, -14, -12, -18, 1, 1, R.white).ell(-12, -20, 1.4, 1.8, R.fire); p.cap(12, -14, 12, -18, 1, 1, R.white).ell(12, -20, 1.4, 1.8, R.fire); }]
};
const propSprite = k => { const d = PROP[k]; return sprite('prop' + k, d[0], d[1], d[2], d[3], d[4]); };
const campfire = f => sprite('fire' + f, 30, 34, 15, 28, p => { p.cap(-8, -1, 6, -4, 1.7, 1.5, R.darkwood).cap(8, -1, -6, -4, 1.7, 1.5, R.darkwood); for (const x of [-9, -4, 3, 9]) p.ell(x, -.5, 2.6, 1.8, R.stone); const t = f * 1.57; for (const [x, h, w] of [[-3, 11, 3], [3, 12, 3], [0, 17, 4]]) p.poly([[x - w, -3], [x - w * .8, -7], [x + Math.sin(t + x) * 2.4, -h - Math.cos(t * 2 + x) * 2], [x + w * .8, -7], [x + w, -3]], R.fire, (a, b) => .9 + (b + 3) * .045); });
const torchSpr = f => sprite('torch' + f, 16, 34, 8, 30, p => { p.cap(0, 0, 0, -16, 1.4, 1.6, R.darkwood); p.rect(-2, -18, 4, 3, R.iron[2]); const t = f * 1.57; p.poly([[-3, -18], [-2.4, -22], [Math.sin(t) * 1.6, -28 - Math.cos(t * 2)], [2.4, -22], [3, -18]], R.fire, (a, b) => 1 + (b + 18) * .06); });
const fence = k => sprite('fence' + k, 20, 22, 10, 18, p => { if (k === 'v') { p.rect(-1, -14, 3, 16, (i) => R.wood[3 - i]); p.rect(-2, -15, 5, 2, R.wood[4]); } else { p.rect(-8, -10, 16, 2, (i, j) => R.wood[3 - j]).rect(-8, -5, 16, 2, (i, j) => R.wood[3 - j]); p.rect(-2, -14, 4, 14, (i) => R.wood[i === 0 ? 4 : i === 3 ? 1 : 3]); } });
const weed = (v, season) => sprite('weed' + v + season, 18, 18, 9, 15, p => { const C = season === 'winter' ? R.snow : season === 'autumn' ? R.leafA : R.leaf; for (let i = 0; i < 6; i++) { const a = -1.57 + (i - 2.5) * .36; p.cap(0, -1, Math.cos(a) * 7, Math.sin(a) * (7 + hash2(i, v) * 4), 1, .5, C, { b: (i % 2) * .14 - .05 }); } if (v % 3 === 0 && season !== 'winter') p.ell(0, -9, 1.6, 1.6, R.yellow); });
const forage = k => sprite('forage' + k, 20, 20, 10, 17, p => FORAGE_ART[k](p));
const FORAGE_ART = {
  berry(p) { for (const [x, y] of [[-3, -4], [3, -4], [0, -7]]) p.part(q => q.ell(x, y, 3.4, 2.8, R.leafD, { b: .1 })); for (const [x, y] of [[-3, -4], [2, -6], [4, -3], [-1, -8]]) p.ell(x, y, 1.4, 1.4, R.blue); },
  mush(p) { p.cap(-1, -1, -1, -5, 1.5, 1.3, R.cream); p.part(q => q.ell(-1, -7, 4.6, 3, R.leather)); p.cap(4, -1, 4, -3, 1, 1, R.cream); p.part(q => q.ell(4, -4, 2.6, 1.8, R.leather)); },
  herb(p) { for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * .42; p.cap(0, -1, Math.cos(a) * 6, Math.sin(a) * 8, 1.2, .6, R.teal); } p.ell(0, -10, 1.6, 1.6, R.purple).ell(-3, -8, 1.3, 1.3, R.purple).ell(3, -8, 1.3, 1.3, R.purple); },
  shell(p) { p.ell(0, -3.4, 4.6, 3.8, R.pink, { tex: x => (x % 2 ? -.2 : 0) }); p.rect(-1, -1, 3, 1, R.pink[1]); },
  frost(p) { CROP_ART.frostcap(p, 4); }, moon(p) { CROP_ART.moonpetal(p, 4); }, ember(p) { CROP_ART.emberroot(p, 4); }
};

/* ---- item icons, 24x24 ---- */
const icon = (key, draw) => sprite('icon' + key, 24, 24, 12, 12, draw);
const ICON_ART = {
  held(p, d) { const L = { halberd: .58, spear: .58, staff: .62, rod: .66, sword: .82, axe: .86, hammer: .86, scythe: .82, hoe: .84, pick: .86, hatchet: .86, flail: .9, crossbow: .82, bow: .92, dagger: 1.05, can: 1, torch: 1, lute: .9 }[d.type] || .8, off = { halberd: [-5, 5], spear: [-5, 5], staff: [-3, 3], rod: [-5, 4], sword: [-5, 5], dagger: [-3, 3], axe: [-4, 4], hammer: [-4, 4], hoe: [-4, 4], pick: [-4, 4], hatchet: [-3, 3], scythe: [-3, 4], flail: [-4, 5], crossbow: [-2, 2], bow: [-1, 1], can: [-3, 1], torch: [-2, 3], lute: [-2, 3] }[d.type] || [0, 0]; p.at(12 + off[0], 12 + off[1], d.type === 'can' ? 0 : -Math.PI / 4, L, d.type === 'hatchet' || d.type === 'hoe' ? 1 : 1); HELD[d.type](p, { m: METAL[d.m] || R[d.m] || R.iron, g: R[d.g] || R.gold, gem: R[d.gem], len: d.len }); if (d.type === 'flail') { p.at(12, 12); p.line(2, -3, 7, 1, R.iron[3]); p.ell(7, 4, 4, 4, METAL[d.m] || R.iron); for (const [x, y] of [[7, -1], [2, 4], [7, 9], [11, 4]]) p.dot(x, y, R.iron[4]); } },
  seed(p, c) { p.part(q => q.poly([[-7, 9], [-8, -4], [-5, -8], [5, -8], [8, -4], [7, 9]], R.sandstone, (x) => .74 - x * .03)); p.rect(-5, -8, 10, 2, R.red[2]); p.at(12, 19, 0, .72); CROP_ART[c] && CROP_ART[c](p, 4); },
  crop(p, c) { p.at(12, 21, 0, 1.3); CROP_ART[c] && CROP_ART[c](p, 4); },
  ore(p, m) { const O = ORE[m]; p.part(q => q.poly([[-8, 6], [-9, -1], [-4, -7], [4, -6], [9, 0], [7, 7]], R.stone, (x, y) => .7 - x * .02 - y * .02)); for (const [x, y] of [[-3, -2], [3, 0], [-1, 4], [5, 4], [-5, 3], [1, -4]]) p.part(q => q.ell(x, y, 2.2, 1.9, O, { b: .1 })); },
  bar(p, m) { const M = METAL[m]; p.part(q => q.poly([[-9, 5], [-6, -2], [6, -5], [9, 1], [6, 6], [-6, 9]], M, .4)); p.part(q => q.poly([[-6, -2], [6, -5], [9, 1], [-4, 4]], M, (x) => .85 - x * .02)); },
  coal(p) { p.part(q => q.poly([[-7, 5], [-8, -2], [-2, -7], [5, -5], [8, 2], [4, 7]], R.black, (x, y) => .7 - x * .03 - y * .03)); p.dot(-3, -3, R.white[2]).dot(2, 1, R.black[4]); },
  gem(p, c) { p.poly([[-7, -2], [-4, -7], [4, -7], [7, -2], [0, 8]], R[c || 'purple'], (x, y) => (y < -2 ? .9 : x < -2 ? .72 : x < 2 ? .55 : .3)); p.line(-7, -2, 7, -2, R[c || 'purple'][4]); },
  logs(p) { for (const [x, y] of [[-3, 4], [4, 4], [0, -2]]) p.part(q => { q.cap(x - 4, y + 1, x + 3, y - 1, 3.4, 3.4, R.bark); q.ell(x + 4, y - 1, 2.6, 3.4, R.wood); }); },
  stone(p) { p.part(q => q.poly([[-8, 5], [-8, -2], [-3, -7], [4, -6], [8, 0], [7, 6]], R.stone, (x, y) => .74 - x * .02 - y * .03)); },
  meat(p) { p.part(q => q.cap(3, 3, 8, 8, 1.6, 1.3, R.bone).ell(8.4, 8.4, 2.2, 2, R.bone)); p.part(q => q.ell(-2, -2, 7.4, 6, R.red, { rot: .7 })); p.ell(-4, -4, 2.6, 1.8, R.pink, { rot: .7 }); },
  hide(p, c) { p.poly([[-9, -7], [-4, -5], [0, -8], [4, -5], [9, -7], [7, 0], [9, 7], [3, 5], [0, 9], [-3, 5], [-9, 7], [-7, 0]], R[c || 'leather'], (x, y) => .7 - x * .02 - y * .02); },
  bone(p) { p.cap(-5, 5, 5, -5, 1.7, 1.7, R.bone).ell(-7, 4, 2.4, 2.4, R.bone).ell(-4, 7, 2.4, 2.4, R.bone).ell(4, -7, 2.4, 2.4, R.bone).ell(7, -4, 2.4, 2.4, R.bone); },
  goo(p, c) { p.ell(0, 2, 7.4, 6, R[c || 'slime']); p.cap(0, -3, 1, -7, 2, 1, R[c || 'slime']); p.dot(-3, 0, R.white[4]); },
  web(p) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; p.line(Math.cos(a) * 9, Math.sin(a) * 9, -Math.cos(a) * 9, -Math.sin(a) * 9, R.white[3]); } for (const r of [4, 7]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4; p.line(Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r, Math.sin(b) * r, R.white[4]); } },
  fang(p) { p.poly([[-5, -7], [3, -8], [4, -2], [-2, 9], [-5, 2]], R.bone, (x) => .8 - (x + 5) * .06); p.rect(-5, -8, 8, 2, R.red[2]); },
  essence(p, c) { p.ell(0, 0, 7, 7, R[c || 'purple'], { b: .1 }); p.ell(-1, -1, 3, 3, R.white, { lo: .5 }); },
  scale(p) { p.poly([[-7, -6], [0, -9], [7, -6], [6, 3], [0, 9], [-6, 3]], R.crimson, (x, y) => .8 - x * .04 - y * .02); p.line(0, -8, 0, 7, R.crimson[1]); },
  fish(p, c) { p.part(q => q.poly([[-5, 0], [-11, -5], [-10, 0], [-11, 5]], R[c || 'blue'], .4)); p.ell(1, 0, 8, 4.8, R[c || 'blue']); p.ell(2, 2, 5.6, 2.2, R.white, { lo: .3, hi: .8 }); p.rect(5, -2, 2, 2, INK).rect(5, -2, 1, 1, R.white[4]); p.poly([[-2, -4], [2, -8], [4, -4]], R[c || 'blue'], .5); },
  bread(p) { p.ell(0, 1, 9, 6, R.thatch); for (const x of [-4, 0, 4]) p.line(x - 1, -3, x + 1, 1, R.thatch[4]); },
  pie(p, c) { p.ell(0, 3, 9.4, 4.4, R.iron); p.part(q => q.ell(0, 0, 9, 5, R.thatch)); p.ell(0, -1, 6, 2.8, R[c || 'red']); p.line(-5, -1, 5, -1, R.thatch[3]).line(0, -4, 0, 2, R.thatch[3]); },
  stew(p, c) { p.ell(0, 3, 9, 6, R.wood, { clip: (x, y) => y > -3 }); p.ell(0, 0, 9, 3.4, R.wood, { b: .2 }); p.ell(0, 0, 7.4, 2.4, R[c || 'orange']); p.ell(-3, 0, 1.6, 1, R.leaf).ell(2, -.4, 1.8, 1, R.red); for (const x of [-3, 2]) p.line(x, -5, x + 1, -9, R.white[2]); },
  drink(p, c) { p.part(q => q.rect(-5, -6, 9, 14, (i) => R.wood[i === 0 ? 4 : i > 6 ? 1 : 2 + (i % 3 === 0)])); p.rect(-5, -3, 9, 1, R.iron[2]).rect(-5, 4, 9, 1, R.iron[2]); p.cap(5, -2, 7, 1, 1, 1, R.wood).cap(7, 1, 5, 4, 1, 1, R.wood); p.ell(-.6, -7, 5, 2.4, R[c || 'cream']); },
  potion(p, c) { p.part(q => q.rect(-2, -9, 4, 6, R.ice[3])); p.rect(-3, -10, 6, 2, R.wood[2]); p.ell(0, 2, 6.6, 6.4, R.ice, { hi: .8 }); p.ell(0, 3.4, 5.4, 4.6, R[c || 'red'], { b: .06 }); p.dot(-3, 0, R.white[4]).dot(-3, 1, R.white[4]); },
  egg(p) { p.ell(0, 1, 5.6, 7, R.cream); }, milk(p) { p.part(q => q.poly([[-5, 9], [-6, -1], [-3, -5], [3, -5], [6, -1], [5, 9]], R.white, (x) => .8 - x * .05)); p.rect(-4, -8, 8, 3, R.iron[3]); p.rect(-6, 2, 12, 2, R.blue[3]); },
  cheese(p) { p.poly([[-9, 4], [8, -5], [9, 5], [-9, 8]], R.yellow, (x, y) => .6); p.poly([[-9, 4], [2, -6], [8, -5]], R.yellow, .92); p.ell(2, 3, 1.6, 1.4, R.yellow, { hi: .3 }).ell(-3, 5, 1.2, 1, R.yellow, { hi: .3 }).ell(6, 1, 1.2, 1.2, R.yellow, { hi: .3 }); },
  wool(p) { for (const [x, y] of [[-4, 2], [4, 2], [0, -3], [0, 4], [-5, -2], [5, -2]]) p.part(q => q.ell(x, y, 4.2, 3.8, R.white, { d: 1.2 })); },
  helm(p, d) { p.at(12, 34, 0, 1); const m = R[d.m] || R.steel; (HELMS[d.type] || HELMS.nasal)(p, 0, 0, m); },
  chest(p, d) { const m = R[d.m] || R.steel; p.part(q => { q.cap(-6, -4, -9, 2, 2.6, 2.2, m).cap(6, -4, 9, 2, 2.6, 2.2, m); }); p.part(q => q.poly([[-7, -8], [-3, -7], [3, -7], [7, -8], [6, 8], [-6, 8]], m, (x, y) => .8 - x * .05 - (y + 8) * .015)); p.rect(-6, 5, 12, 1, R.leather[1]).rect(-1, 5, 2, 1, R.gold[4]); if (d.tab) p.rect(-2, -5, 4, 10, R[d.tab][2]); },
  shield(p, d) { const m = R[d.m] || R.steel; p.part(q => q.poly([[-8, -10], [8, -10], [8, 1], [0, 11], [-8, 1]], m, (x, y) => .8 - x * .04 - (y + 9) * .015)); p.rect(-1, -9, 2, 17, R.red[2]).rect(-7, -4, 14, 2, R.red[2]).rect(-2, -5, 4, 4, m[4]); },
  boots(p, d) { const m = R[d.m] || R.leather; for (const x of [-6, 2]) p.part(q => { q.cap(x, -5, x, 4, 2.6, 2.6, m); q.ell(x + 1.6, 6, 4, 2.4, m); }); p.rect(-9, -7, 6, 1, m[4]).rect(-1, -7, 6, 1, m[4]); },
  ring(p, c) { p.ell(0, 2, 6.4, 6.4, R.gold, { clip: (x, y) => x * x + y * y > 15 }); p.part(q => q.ell(0, -5, 3.2, 2.8, R[c || 'red'])); },
  amulet(p, c) { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i / 8 * .8) ; p.dot(Math.cos(a) * 8, -1 + Math.sin(a) * 8, R.gold[3]); } p.line(-7, -2, 0, 4, R.gold[2]).line(7, -2, 0, 4, R.gold[2]); p.part(q => q.ell(0, 5, 3.8, 4, R[c || 'blue'])); },
  coin(p) { for (const [x, y] of [[-3, 5], [4, 5], [0, 0], [1, -5]]) p.part(q => q.ell(x, y, 5, 3, R.gold)); },
  scroll(p) { p.part(q => q.rect(-6, -7, 12, 14, (i, j) => R.cream[4 - (i > 9)])); p.part(q => { q.cap(-6, -8, 6, -8, 1.8, 1.8, R.cream).cap(-6, 8, 6, 8, 1.8, 1.8, R.cream); }); for (let i = 0; i < 4; i++) p.rect(-4, -4 + i * 3, 8 - (i % 2) * 2, 1, R.cream[0]); p.ell(3, 5, 2, 2, R.red); },
  hat(p, d) { p.at(12, 35, 0, 1); (HELMS[d.type] || HELMS.straw)(p, 0, 0, d.m && R[d.m]); },
  sprinkler(p) { p.cap(0, 8, 0, 0, 2, 1.6, R.copper); p.part(q => q.ell(0, -2, 5, 3, R.copper)); for (const x of [-7, 7, -4, 4]) p.dot(x, -7 + Math.abs(x) * .4, R.ice[3]); },
  bait(p) { p.cap(-4, 3, 0, -3, 1.6, 1.6, R.pink).cap(0, -3, 5, 2, 1.6, 1.2, R.pink); },
  shard(p, c) { p.poly([[-2, 9], [-5, 1], [0, -9], [5, -1], [3, 8]], R[c || 'ice'], (x) => x < 0 ? .85 : .45); },
  sapling(p) { p.cap(0, 8, 0, -2, 1.2, .8, R.bark); p.part(q => q.ell(-3, -4, 4, 3, R.leaf).ell(3, -5, 4, 3, R.leaf).ell(0, -7, 4, 3, R.leaf)); },
  chicken(p) { p.at(11, 21, 0, 1); BEASTS.chicken.draw(p, 'i', 0, {}); }, cow(p) { p.at(11, 20, 0, .42); BEASTS.cow.draw(p, 'i', 0, {}); }, sheep(p) { p.at(11, 20, 0, .55); BEASTS.sheep.draw(p, 'i', 0, {}); },
  horse(p) { p.at(10, 21, 0, .4); BEASTS.horse.draw(p, 'i', 0, {}); },
  heart(p, c) { const C = R[c || 'red']; p.ell(-3.4, -2, 4.4, 4.4, C).ell(3.4, -2, 4.4, 4.4, C).poly([[-7.4, 0], [7.4, 0], [0, 9]], C, (x, y) => .6 - x * .04 - y * .03); },
  fert(p, c) { p.part(q => q.ell(0, 2, 8, 6.4, R.leather)); p.rect(-4, -6, 8, 2, R.leather[4]); p.ell(0, 2, 3.4, 3, R[c || 'leaf']); },
  bubble(p) { p.part(q => { q.rect(-9, -8, 18, 11, (i, j) => R.cream[j < 2 ? 4 : j > 8 ? 2 : 3]); q.poly([[-5, 3], [0, 3], [-5, 8]], R.cream, .5); }); for (const x of [-5, -1, 3]) p.rect(x, -4, 3, 3, R.leather[1]); },
  gear(p, c) { const M = R[c || 'iron']; p.part(q => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; q.cap(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 8, Math.sin(a) * 8, 1.8, 1.6, M); } q.ell(0, 0, 6.4, 6.4, M); }); p.ell(0, 0, 2.4, 2.4, R.black); },
  bomb(p) { p.ell(0, 2, 7, 7, R.black); p.line(2, -5, 5, -9, R.thatch[3]); p.ell(6, -9, 1.6, 1.6, R.fire); }
};
/* art: [fn, arg]; returns a cached icon canvas */
function iconSprite(art) {
  const k = art[0] + JSON.stringify(art[1] || 0);
  return icon(k, p => (ICON_ART[art[0]] || ICON_ART.stone)(p, art[1]));
}
