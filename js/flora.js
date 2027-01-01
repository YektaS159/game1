'use strict';
/* All that grows, and the rocks between it: trees, bushes, weeds, wild food and the nineteen plants of the field in five stages.
   Plants are built leaf by leaf: a leaf is a pointed shape with a rib, and the half that faces the light is a tone brighter. */
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const LEAF = { spring: R.leaf, summer: ramp('#245030', '#387536', '#55963c', '#7cb848', '#b2d863'), autumn: R.leafA, winter: R.snow };

/* ---- leaves ---- */
/* from (x, y) along angle a, l long, w half wide. droop bends the tip down, rib: a light or a dark line */
function leaf(p, x, y, a, l, w, C, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), n = 8, D = o.droop || 0, A = [], B = [], mid = t => [x + c * l * t, y + s * l * t + D * t * t]; for (let i = 0; i <= n; i++) { const t = i / n, b = w * Math.sin(Math.PI * Math.min(1, t ** (o.fat ? .6 : .85))) + (i && i < n ? .15 : 0), [X, Y] = mid(t); A.push([X + s * b, Y - c * b]); B.unshift([X - s * b, Y + c * b]); }
  const lit = s * .6 - c * .8 > 0 ? 1 : -1, hi = o.hi || 0; return p.part(q => { q.poly(A.concat(B), C, (X, Y) => { const t = clamp(((X - x) * c + (Y - y) * s) / l, 0, 1), m = mid(t), d = (-(X - m[0]) * s + (Y - m[1]) * c) * lit; return (d > -.2 ? .7 : .5) + hi * .2; }); if (o.rib !== 0 && w > 1.2) { const [X, Y] = mid(.82), [X0, Y0] = mid(.1); q.line(X0, Y0, X, Y, C[o.rib === 2 ? 4 : 1]); } }, o.seam ?? true);
}
/* a handful of leaves fanned out round straight up */
const fan = (p, x, y, n, spread, l, w, C, o = {}) => { const L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; L.push([u, -Math.PI / 2 + u * spread]); } L.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])); for (const [u, a] of L) leaf(p, x + u * (o.base || 0), y, a, l * (1 - Math.abs(u) * (o.taper ?? .22)), w, C, Object.assign({ droop: Math.abs(u) * (o.fall || 0) }, o)); };
/* round fruit: plain, lit, a glint, and a dark side */
const fruit = (p, x, y, r, C, ry = r) => p.part(q => q.ell(x, y, r, ry, C));
/* the first two leaves of anything */
const SPROUT = [['g...g', 'GG.GG', '.gdg.', '..d..'], ['g.....g', 'GGg.gGG', '.GGdGG.', '..gdg..', '...d...', '...d...']];
const sprout = (p, s, C = R.leaf) => p.grid(s ? -3 : -2, s ? -6 : -4, SPROUT[s], { G: C[3], g: C[2], d: C[1] });
const stem = (p, pts, C = R.leaf, w) => { for (let i = 1; i < pts.length; i++) { p.line(...pts[i - 1], ...pts[i], C[2]); if (w) p.line(pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], C[1]); } };
const stake = (p, x, h, C = R.wood) => p.part(q => q.rect(x, -h, 2, h, i => C[i ? 1 : 3]).rect(x, -h - 1, 2, 1, C[4]));

/* ---- the field ---- */
const CROP_ART = {
  turnip(p, s) {
    if (s < 2) return sprout(p, s); fan(p, 0, s > 3 ? -6 : -1, s > 2 ? 5 : 3, 1.02, [0, 0, 8, 10, 12][s], [0, 0, 1.9, 2.1, 2.5][s], R.leaf, { base: 1.6, fall: 3, rib: 2 });
    if (s === 3) p.part(q => q.ell(0, -1, 3.4, 2.6, R.cream, { clip: (x, y) => y < 1 })); if (s === 4) p.part(q => { q.ell(0, -3.6, 5.6, 4.8, R.white, { clip: (x, y) => y < 3.6 }); q.ell(0, -5.6, 5, 2.9, R.pink, { hi: .8 }); q.rect(-3, -6, 2, 1, R.pink[4]); q.rect(2, -1, 2, 1, R.white[1]); });
  },
  leek(p, s) {
    const C = R.teal; if (s < 2) return sprout(p, s, C); const h = [0, 0, 10, 14, 16][s], Y = s > 3 ? -8 : -3; for (const [a, l, f] of [[-2.5, .74, 3], [-.64, .74, 3], [-2.05, .95, 4], [-1.09, .95, 4], [-1.62, 1, 0]]) leaf(p, 0, Y, a, h * l, 1.5 + s * .18, C, { droop: f, rib: s > 2 ? 1 : 0 }); const w = s > 2 ? 4 : 3; p.part(q => q.rect(-(w >> 1), Y - 2, w, 2 - Y, (i, j) => j < 2 ? C[i < 2 ? 4 : 3] : j < 3 ? R.slime[4] : R.white[i < 1 ? 4 : i > 2 ? 1 : 3]));
  },
  pea(p, s) {
    const C = R.green; if (s < 1) return sprout(p, s, C); const h = [0, 11, 17, 22, 23][s]; stake(p, -6, h - 1); stake(p, 5, h - 1); p.part(q => q.rect(-7, -h + 2, 15, 1, R.wood[3])); if (s > 1) p.part(q => q.rect(-7, -Math.round(h * .5), 15, 1, R.wood[3]));
    const V = [[-3, -3], [3, -7], [-3, -11], [3, -15], [-3, -19], [2, -22]].filter(v => -v[1] < h); stem(p, [[0, 0], ...V], C); V.forEach(([x, y], i) => { const d = x < 0 ? -1 : 1; leaf(p, x, y, d < 0 ? -2.7 : -.45, 6, 2.5, C, { fat: 1, hi: i % 2 ? .6 : 0 }); leaf(p, x, y - 1, d < 0 ? -1.2 : -1.9, 4, 1.8, C, { fat: 1, rib: 0, hi: .6 }); });
    if (s === 3) for (const [x, y] of [[-3, -7], [4, -12], [-4, -17], [3, -4]]) p.part(q => q.grid(x - 1, y - 1, ['ww.', 'wpw', '.w.'], { w: R.white[4], p: R.pink[3] })); if (s === 4) for (const [x, y, d] of [[-8, -7, 1], [4, -12, 0], [-8, -17, 1], [5, -4, 0], [1, -20, 0]]) p.part(q => q.grid(x, y, ['.g...', 'LLg..', 'LYLg.', '.LYLg', '..LLg', '...gg'], { g: R.slime[1], L: R.slime[3], Y: R.slime[4] }, d));
  },
  cabbage(p, s) {
    const C = R.leaf, D = ramp('#2e6350', '#468760', '#68ab74', '#94cc8a', '#c6e9ae'); if (s < 1) return sprout(p, s, D); if (s < 3) return fan(p, 0, -1, s + 3, 1.25, 6 + s * 2, 2.2 + s * .5, D, { fat: 1, rib: 2, fall: 3 });
    const k = s === 4 ? 1 : .74; for (const [x, a] of [[-4, -2.75], [4, -.4], [-3, -2.1], [3, -1.05]]) leaf(p, x * k, -2, a, 8.4 * k, 4 * k, D, { fat: 1, rib: 2 });
    p.part(q => { q.ell(0, -6 * k, 6.8 * k, 6.2 * k, C, { b: .04 }); q.line(-1, -11 * k, -2, -3, C[4]).line(-1, -8 * k, -5 * k, -7 * k, C[4]).line(-1, -6 * k, 3 * k, -9 * k, C[4]).line(0, -4 * k, 4 * k, -5 * k, C[4]); }); for (const [x, a] of [[-5, -2.5], [5, -.7]]) leaf(p, x * k, 0, a, 7 * k, 3 * k, D, { fat: 1, rib: 2 });
  },
  strawberry(p, s) {
    const C = R.leaf; if (s < 1) return sprout(p, s); const k = [0, .62, .84, 1, 1][s], L = s < 2 ? [[-2, -2, -2.2], [2, -2, -.95]] : [[-4, -3, -2.75], [4, -3, -.4], [-3, -5, -2.1], [3, -5, -1.05], [0, -4, -1.57]]; for (const [x, y, a] of L) { p.line(0, 0, x * k, y * k, C[1]); for (const d of [-.9, .9, 0]) leaf(p, x * k, y * k, a + d, 5.4 * k, 2.3 * k, C, { fat: 1, rib: 0, hi: d === 0 ? .6 : 0, seam: d === 0 }); }
    if (s === 3) for (const [x, y] of [[-6, -3], [2, -2], [6, -8], [-2, -9]]) p.part(q => q.grid(x - 1, y - 1, ['.w.', 'wyw', '.w.'], { w: R.white[4], y: R.yellow[2] })); if (s === 4) for (const [x, y] of [[-6, -2], [5, -2], [0, -1], [6, -8], [-4, -9]]) p.part(q => q.grid(x - 2, y - 4, ['.gGg.', 'rRRrr', 'RyRrd', 'rRryd', '.rrd.', '..d..'], { g: C[1], G: C[3], r: R.red[2], R: R.red[3], d: R.red[1], y: R.yellow[4] }));
  },
  onion(p, s) {
    const C = R.green; if (s < 1) return sprout(p, s, C); const h = [0, 7, 11, 14, 13][s]; for (const [u, f] of [[-1, 1], [1, 1], [-.5, .5], [.55, .4], [0, 0]].slice(s < 2 ? 2 : 0)) p.part(q => { const x = u * (2 + h * .26), y = -h * (1 - f * .2); q.cap(u * 1.2, s > 3 ? -6 : -1, x, y, 1.1, 1, C); if (s > 2 && f) q.cap(x, y, x + Math.sign(u) * 3.4, y + (s > 3 ? 4.6 : 2.4), 1, .6, C); });
    if (s === 4) p.part(q => { q.ell(0, -3.6, 5.2, 4.6, R.orange, { clip: (x, y) => y < 3.4 }); q.poly([[-1.6, -7], [0, -10], [1.6, -7]], R.orange, .7); q.line(-3, -6, -3, -1, R.orange[4]).line(1, -7, 2, -1, R.orange[1]); });
  },
  /* heavy heads that nod, with whiskers */
  barley(p, s) {
    const ripe = s > 3, W = ripe ? R.thatch : R.green, H = ripe ? R.thatch : R.leaf; if (s < 1) return sprout(p, s, R.green); const h = [0, 7, 11, 16, 18][s], n = [0, 4, 5, 6, 6][s];
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = u * 4.6, X = u * 8, Y = -h + Math.abs(u) * 3.4 + (i % 2) * 2; p.line(x, 0, X, Y, W[i % 2 ? 2 : 1]); if (i % 2 === 0 && !ripe) leaf(p, x, -2, u < 0 ? -2.2 : -.95, 7, 1.2, W, { rib: 0 }); if (s < 3) continue; const d = u < 0 ? -1 : 1; p.part(q => { for (let j = 0; j < 4; j++) { const a = X + d * [0, .9, 2.2, 3.4][j], b = Y - [1, 3, 4.2, 4][j]; q.rect(Math.round(a) - 1, Math.round(b) - 1, 2, 2, H[j % 2 ? 3 : 4]); q.rect(Math.round(a) + (d > 0 ? 1 : -2), Math.round(b), 1, 1, H[2]); } }); p.line(X + d * 3.4, Y - 5, X + d * 6, Y - 6, H[3]).line(X + d * 2, Y - 6, X + d * 4, Y - 9, H[4]); }
  },
  beet(p, s) {
    const C = ramp('#3d4a2c', '#4e7434', '#6c9a3e', '#95bd50', '#d0636a'); if (s < 2) { sprout(p, s, R.leaf); p.rect(0, s ? -3 : -1, 1, s ? 3 : 1, R.crimson[2]); return; }
    fan(p, 0, s > 3 ? -5 : -1, s > 2 ? 5 : 3, .95, [0, 0, 8, 11, 13][s], [0, 0, 1.8, 2.2, 2.5][s], C, { base: 1.4, fall: 2.4, rib: 2 }); if (s === 4) p.part(q => { q.ell(0, -3.2, 5.2, 4.6, R.crimson, { clip: (x, y) => y < 3 }); q.rect(-3, -6, 2, 1, R.crimson[4]).line(-3, -1, 3, -1, R.crimson[1]); });
  },
  hops(p, s) {
    const C = R.leafD; if (s < 1) return sprout(p, s, C); const h = [0, 12, 19, 25, 26][s], n = [0, 4, 7, 9, 9][s]; stake(p, 0, h, R.darkwood); for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, y = -2 - i * 2.5; p.line(d * 1.6, y + 1, -d * 1.6, y - 1, C[1]); leaf(p, d, y, d < 0 ? -2.8 : -.34, 7.2 - i * .25, 2.8, C, { fat: 1, droop: 1.6, hi: i % 3 === 0 ? .7 : 0 }); }
    if (s === 3) for (const [x, y] of [[-5, -7], [4, -12], [-4, -18]]) p.part(q => q.rect(x, y, 2, 3, R.slime[3])); if (s === 4) for (const [x, y] of [[-8, -6], [4, -9], [-7, -15], [3, -18], [-5, -23], [5, -2]]) p.part(q => q.grid(x, y, ['.gg.', 'LLLl', 'gLlg', 'LLLl', 'gllg', '.LL.', '.gg.'], { g: R.slime[2], l: R.slime[3], L: R.slime[4] }));
  },
  melon(p, s) {
    const C = R.leaf; if (s < 1) return sprout(p, s); const k = [0, .6, .85, 1, 1][s]; p.line(-7 * k, -1, 6 * k, -2, C[1]); for (const [x, a] of [[-5, -2.5], [5, -.7], [-2, -1.9], [3, -1.1]]) leaf(p, x * k, -1, a, 6.4 * k, 2.9 * k, C, { fat: 1 }); if (s === 2) p.grid(2, -7, ['.y.', 'yoy', '.y.'], { y: R.yellow[3], o: R.orange[2] });
    if (s > 2) { const r = s === 4 ? 1 : .55; p.part(q => { q.ell(0, -5.4 * r, 7.6 * r, 5.8 * r, R.slime, { b: -.06, clip: (x, y) => y < 5.4 * r }); if (s === 4) for (const [x, c] of [[-5.4, -.5], [-2, -.2], [2, .2], [5.4, .5]]) for (let y = -10; y < 0; y++) { const t = (y + 5.4) / 5.8, w = Math.sqrt(Math.max(0, 1 - t * t)); if (w > .3) q.rect(Math.round(x * w - .5 + ((y & 1) ? .5 : 0)), y, 2, 1, R.green[1]); } }); p.part(q => q.cap(1, -10.6 * r, 3, -12.6 * r, .9, .7, R.darkwood)); leaf(p, -6, 0, -2.3, 6, 2.4, C, { fat: 1 }); }
  },
  poppy(p, s) {
    const C = R.green; if (s < 1) return sprout(p, s, C); const H = [0, 5, 9, 14, 17][s]; for (const [x, h, d] of s < 3 ? [[0, 1, 0]] : [[-4, .74, -3], [4, .62, 3], [0, 1, 0]]) { stem(p, [[x * .4, 0], [x, -H * h * .5], [x + d * .4, -H * h]], C); const X = Math.round(x + d * .4), Y = Math.round(-H * h); if (s === 3) p.part(q => q.grid(X - 1, Y - 3, ['.r.', 'grg', 'gGg', '.g.'], { r: R.red[2], g: C[1], G: C[3] })); if (s === 4) p.part(q => q.grid(X - 4, Y - 6, ['..rRRr...', '.rRRRRrr.', 'rRRrrrRrd', 'rRrkkkrrd', 'rrrkykrdd', '.rrrrrdd.', '..dddd...'], { r: R.red[2], R: R.red[3], d: R.red[1], k: INK, y: R.yellow[3] })); } fan(p, 0, 0, s > 1 ? 4 : 2, 1.2, 4 + s * 1.1, 1.3, C, { rib: 0, fall: 2 });
  },
  carrot(p, s) {
    const C = R.green; if (s < 1) return sprout(p, s, C); const h = [0, 6, 10, 13, 14][s], Y = s > 3 ? -4 : 0; for (const u of s < 2 ? [-.5, .5] : [-1, 1, -.5, .5, 0]) { const x = u * h * .62, y = Y - h * (1 - Math.abs(u) * .26); p.part(q => { q.line(u, Y, x * .5, (y + Y) * .52, C[1]).line(x * .5, (y + Y) * .52, x, y, C[2]); for (let t = .4; t < 1.02; t += .3) { const X = lerp(u, x, t), Z = lerp(Y, y, t), w = 1.4 + (1 - t) * 2.4; q.line(X - w, Z - 2, X, Z, C[t > .6 ? 4 : 3]).line(X + w, Z - 2, X, Z, C[3]); } }); }
    if (s === 4) p.part(q => { q.ell(0, -2, 4, 3.6, R.orange, { clip: (x, y) => y < 2 }); q.rect(-1, -6, 3, 1, R.orange[1]); q.line(-3, -1, -1, -1, R.orange[1]).line(1, -2, 3, -2, R.orange[1]); });
  },
  gourd(p, s) {
    const C = R.leafD; if (s < 1) return sprout(p, s, C); const k = [0, .6, .85, 1, 1][s]; p.line(-8 * k, 0, 7 * k, -2, C[1]); for (const [x, a] of [[-6, -2.3], [6, -.8], [-3, -1.8], [4, -1.3]]) leaf(p, x * k, -1, a, 7.4 * k, 3.3 * k, C, { fat: 1 }); if (s === 2) p.grid(-3, -8, ['y.y', 'yoy', '.y.'], { y: R.yellow[3], o: R.orange[2] });
    if (s > 2) { const r = s === 4 ? 1 : .56, O = s === 4 ? R.orange : mixr(R.orange, R.green, .5), rib = (x, w, b) => p.part(q => q.ell(x * r, -5.6 * r, w * r, 6 * r, O, { b, clip: (a, y) => y < 5.6 * r })); rib(-5.4, 4, 0); rib(5.4, 4, -.14); rib(-2.6, 4, 0); rib(3, 4, -.06); rib(0, 3.6, .03); p.part(q => { q.cap(0, -11 * r, 2, -14 * r, 1.3, 1, R.green); }); if (s === 4) { p.grid(5, -14, ['.gg.', 'g..g', '..g.'], { g: R.green[2] }); leaf(p, -7, -1, -2.6, 6, 2.6, C, { fat: 1 }); } }
  },
  grape(p, s) {
    const C = R.leaf; if (s < 1) return sprout(p, s); const h = [0, 13, 19, 22, 22][s]; stake(p, -8, h); stake(p, 6, h); p.part(q => q.rect(-9, -h + 2, 18, 2, (i, j) => R.wood[j ? 1 : 3])); stem(p, [[0, 0], [1, -6], [-1, -12], [0, -h + 3]], R.bark, 1); const L = [[-5, -h + 3, -2.3], [5, -h + 4, -.8], [-2, -h + 2, -1.9], [3, -h + 2, -1.2], [-7, -h + 9, 2.4], [7, -h + 9, .7], [0, -h + 4, -1.57]].slice(0, [0, 3, 5, 7, 7][s]);
    if (s > 2) { const G = s === 4 ? R.purple : R.slime; for (const [x, y] of [[-5, -h + 5], [1, -h + 6]]) p.part(q => q.grid(x, y, ['LgLgLd', 'ggLggd', 'gLgggd', '.gggd.', '.Lggd.', '..gd..', '..d...'], { L: G[4], g: G[s === 4 ? 2 : 3], d: G[1] })); } for (const [x, y, a] of L) leaf(p, x, y, a, 6.4, 3, C, { fat: 1 });
  },
  garlic(p, s) {
    const C = R.green; if (s < 1) return sprout(p, s, C); fan(p, 0, s > 3 ? -7 : -1, s > 1 ? 4 : 2, .62, [0, 7, 11, 14, 13][s], 1.15, C, { rib: 0, fall: 5, taper: .3 }); if (s === 4) p.part(q => { q.ell(0, -3.2, 5.4, 4.2, R.cream, { clip: (x, y) => y < 3 }); q.poly([[-2, -6], [0, -10], [2, -6]], R.cream, .7); q.line(-1, -7, -3, -1, R.pink[2]).line(1, -7, 2, -1, R.pink[2]).line(0, -6, 0, -1, R.cream[2]); });
  },
  frostcap(p, s) {
    const C = R.ice, cap = (x, h, r) => p.part(q => { q.rect(x - 1, -h, 3, h, i => R.white[i < 1 ? 4 : i > 1 ? 1 : 3]); q.part(z => z.ell(x + .5, -h - .6, r, r * .82, C, { clip: (a, b) => b < 1.6 })); q.rect(Math.round(x - r + 1), -h + 1, Math.round(r * 2 - 1), 1, C[1]); q.dot(x - 1, -h - r * .5, C[4]).dot(x + 2, -h - 1, C[4]).dot(x - 2, -h - 1, C[4]); });
    if (s < 1) return p.part(q => q.grid(-2, -3, ['.cc.', 'cCCd', '.ww.'], { c: C[2], C: C[4], d: C[1], w: R.white[3] })); const k = [0, .45, .65, .84, 1][s]; if (s > 1) cap(-5, Math.round(5 * k), 3.6 * k); if (s > 2) cap(5, Math.round(7 * k), 4 * k); cap(0, Math.round(11 * k), 5.6 * k); if (s === 4) for (const [x, y] of [[-8, -12], [8, -15], [1, -20]]) p.grid(x - 1, y - 1, ['.c.', 'cwc', '.c.'], { c: C[3], w: C[4] });
  },
  emberroot(p, s) {
    const C = R.fire, D = R.ember; if (s < 1) return p.grid(-2, -4, ['f...f', 'FF.FF', '.fdf.', '..d..'], { F: C[3], f: C[2], d: D[1] }); fan(p, 0, s > 3 ? -5 : 0, [0, 3, 4, 5, 5][s], .84, [0, 7, 10, 13, 15][s], [0, 1.3, 1.6, 1.9, 2.1][s], C, { taper: .36, fall: -1.6, rib: 2 }); if (s > 3) p.part(q => { q.ell(0, -3.2, 5.2, 4.6, D, { clip: (x, y) => y < 3 }); q.line(-3, -5, -1, -3, C[4]).line(-1, -3, -2, -1, C[4]).line(2, -6, 3, -3, C[3]); }); if (s > 2) for (const [x, y] of [[-7, -15], [7, -13], [2, -21]]) p.rect(x, y, 1, 1, C[4]);
  },
  moonpetal(p, s) {
    const C = R.teal, M = R.moon; if (s < 1) return sprout(p, s, C); const H = [0, 6, 10, 15, 17][s]; fan(p, 0, 0, s > 1 ? 4 : 2, 1.15, 5 + s * 1.2, 1.7, C, { fall: 2 }); stem(p, [[0, 0], [-1, -H * .5], [0, -H]], C); if (s === 3) p.part(q => q.grid(-2, -H - 4, ['..m..', '.mMm.', '.mMd.', 'gmMdg', '.gGg.'], { m: M[2], M: M[4], d: M[1], g: C[1], G: C[3] }));
    if (s === 4) { for (const a of [-2.9, -.24, -2.2, -.94, -1.57]) leaf(p, 0, -H + 1, a, 8.4, 2.5, M, { fat: 1, rib: 0, droop: Math.abs(a + 1.57) * 1.4 }); p.grid(-1, -H - 2, ['.y.', 'yYy', '.y.'], { y: R.yellow[2], Y: R.yellow[4] }); for (const [x, y] of [[-9, -18], [8, -21]]) p.grid(x - 1, y - 1, ['.c.', 'cwc', '.c.'], { c: M[3], w: M[4] }); }
  },
  bloodthistle(p, s) {
    const C = ramp('#2c4a3e', '#3d6852', '#578a64', '#86b27a', '#bcd89c'), B = R.crimson; if (s < 1) return sprout(p, s, C); const H = [0, 5, 9, 14, 16][s]; stem(p, [[0, 0], [0, -H]], C, 1);
    for (const [y, a, l] of [[-1, -2.85, 9], [-1, -.3, 9], [-3, -2.45, 8], [-3, -.7, 8], [-8, -2.3, 6], [-9, -.85, 6]].slice(0, [0, 2, 4, 6, 6][s])) { const d = Math.cos(a) < 0 ? -1 : 1, k = s < 2 ? .7 : 1; leaf(p, 0, y, a, l * k, 1.7, C, { rib: 0, droop: 2 }); for (const t of [.45, .75]) p.dot(Math.cos(a) * l * k * t, y + Math.sin(a) * l * k * t + 2 * t * t - 2, C[4]); }
    if (s === 4) p.part(q => q.grid(-5, -H - 9, ['.R..R...R.', '.RR.RR.RR.', 'RrR.RrRRrR', 'RrRRrrRrrR', '.rrRrrRrd.', '.drrrrrrd.', '..ddrrdd..'], { R: B[4], r: B[3], d: B[2] })); if (s > 2) { const r = s === 4 ? 1 : .7; p.part(q => { q.ell(0, -H, 4 * r, 3.4 * r, C); for (const [x, y] of [[-2, 0], [0, 1], [2, -1], [0, -1], [-1, -2]]) q.dot(x * r, -H + y * r, C[y > 0 ? 1 : 4]); }); if (s === 3) p.part(q => q.grid(-1, -H - 5, ['.R.', 'RrR', 'rrr'], { R: B[4], r: B[3] })); }
  }
};
const cropSprite = (id, stage) => sprite('crop' + id + stage, 30, 36, 15, 32, p => (CROP_ART[id] || CROP_ART.turnip).call(CROP_ART, p, stage));

/* ---- trees ---- */
/* leaves by the handful: three cuts of a clump, with its edge d, lit c, plain b and shaded a */
const CLUMP = [['..ddd...', '.dccccd.', 'dccbbbcd', 'dcbbbbbd', '.dbbbad.', '..daad..'], ['...ddd..', '..dcccd.', '.dccbbcd', 'dccbbbbd', 'dbbbbad.', '.daad...'], ['..dd.dd.', '.dcccccd', 'dccbbbbd', '.dbbbbad', '..dbaad.', '...dd...']];
/* a crown made of round masses, each with its own light from the upper left. L: [x, y, half width, half height] */
function crown(p, L, P, seed) {
  for (const [cx, cy, rx, ry] of L) {
    p.disc(cx, cy, rx - 1.5, ry - 1.5, P[0]); const C = []; for (let j = 0, y = cy - ry + 2; y < cy + ry - 1; y += 4.6, j++) { const t = (y - cy + .6) / ry, q = rx * Math.sqrt(Math.max(0, 1 - t * t)); for (let x = cx - q + 2.5 + (j % 2) * 2; x < cx + q - 1; x += 5.4) { const X = x + (hash2(x | 0, j, seed) - .5) * 2, Y = y + (hash2(x | 0, j, seed + 1) - .5) * 2, l = (X - cx) / rx * .55 + (Y - cy) / ry * .8; C.push([X, Y, l < -.3 ? 0 : l < .36 ? 1 : 2]); } }
    for (const [x, y, k] of C.sort((a, b) => b[2] - a[2] || a[1] - b[1])) p.grid(x - 4, y - 3, CLUMP[Math.floor(hash2(x | 0, y | 0, seed) * 3)], k === 0 ? { d: P[2], c: P[4], b: P[3], a: P[2] } : k === 1 ? { d: P[1], c: P[3], b: P[2], a: P[1] } : { d: P[0], c: P[2], b: P[1], a: P[0] });
  }
}
function trunk(p, h, w, C, o = {}) {
  p.part(q => { for (let y = -h; y < 0; y++) { const f = y > -5 ? (5 + y) * (w > 8 ? .9 : .6) : 0, x0 = Math.round(-w / 2 - f), x1 = Math.round(w / 2 + f); for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); q.rect(x, y, 1, 1, C[u < .28 ? 3 : u < .7 ? 2 : 1]); } } if (o.birch) for (const [x, y, l] of [[-3, -h + 6, 3], [0, -h + 11, 3], [-3, -h + 15, 2], [1, -6, 2], [-2, -3, 2]]) q.rect(x, y, l, 1, R.black[2]); else for (const [x, y, l] of [[-1, -h + 7, 5], [1, -h + 14, 4], [-3, -9, 4], [2, -7, 3]]) if (-y < h) q.rect(x, y, 1, l, C[1]); });
  p.rect(Math.round(-w / 2), -h, w, 4, C[0]); if (!o.birch) { p.rect(Math.round(-w / 2) - 6, -2, 4, 2, C[2]).rect(Math.round(w / 2) + 3, -2, 4, 2, C[1]); }
}
const boughs = (p, C, snow, r) => { const br = (x, y, a, l, w) => { if (l < 4) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; p.cap(x, y, X, Y, w, w * .7, C); if (snow) p.line(x, y - w, X, Y - w * .7, R.snow[4]); br(X, Y, a - .5 - r() * .3, l * .68, w * .66); br(X, Y, a + .45 + r() * .3, l * .7, w * .66); }; br(0, -22, -1.57, 13, 3); br(0, -20, -2.4, 11, 2.2); br(0, -21, -.7, 11, 2.2); };
function treeOak(season, v) {
  return sprite('oak' + season + v, 72, 82, 36, 76, p => {
    const r = RNG(v * 77 + 5), birch = v % 4 === 2, C = birch ? R.birch : R.bark, tall = birch ? 3 : 0, aut = [R.leafA, mixr(R.leafA, R.red, .5), mixr(R.leafA, R.yellow, .6), mixr(R.leafA, R.red, .2)][v % 4];
    if (season === 'winter') { trunk(p, 24, birch ? 6 : 9, C, { birch }); boughs(p, C, 1, r); return p.part(q => { q.disc(-5, 0, 5, 1.6, R.snow[3]); q.disc(5, 0, 4, 1.4, R.snow[2]); }); }
    const P = season === 'autumn' ? aut : v % 4 === 3 && season === 'spring' ? R.leafP : birch ? mixr(LEAF[season], R.slime, .34) : LEAF[season], j = k => (hash2(v, k, 3) - .5) * 4;
    trunk(p, 30, birch ? 6 : 10, C, { birch }); crown(p, birch ? [[j(1), -36, 17, 11], [-7 + j(2), -45, 13, 11], [8 + j(3), -47, 12, 11], [j(4), -57 - tall, 11, 10]] : [[-15 + j(1), -37, 12, 10], [15 + j(2), -36, 12, 10], [j(3), -35, 14, 10], [-10, -48 + j(4) * .5, 14, 12], [11, -48 + j(5) * .5, 13, 12], [j(6) * .6, -57, 14, 11]], P, v + 1);
    if (v % 4 === 1 && season !== 'spring') for (const [x, y] of [[-15, -42], [-4, -34], [8, -42], [16, -34], [-8, -54], [6, -56], [17, -48]]) p.part(q => q.grid(x, y, ['.gr.', 'rRrr', 'rrrd', '.dd.'], { g: P[0], r: (season === 'summer' ? R.red : R.yellow)[2], R: (season === 'summer' ? R.red : R.yellow)[4], d: (season === 'summer' ? R.red : R.yellow)[1] }));
  });
}
function treePine(v, snow) {
  return sprite('pine' + v + snow, 60, 92, 30, 86, p => {
    const C = snow === 'char' ? R.black : R.pine, H = 62 + (v % 3) * 6; trunk(p, 16, 7, R.bark);
    const tier = (y, w, h, s) => p.part(q => { for (let j = 0; j < h; j++) { const t = 1 + (w - 1) * (j / (h - 1)) ** .85; for (let i = Math.floor(-t); i < t; i++) { const e = (i + t) / (2 * t), saw = (i + 60 + s * 2) % 6, drop = j >= h - 4 ? [0, 0, 1, 2, 3, 1][saw] : 0; if (j + drop > h - 1) continue; let c = e < .3 ? 3 : e < .64 ? 2 : 1; if (j > h - 5 + drop) c = Math.max(0, c - 1); if ((i * 3 + j * 5 + s) % 11 === 0 && j > 2) c = Math.max(0, c - 1); else if ((i * 5 + j * 3 + s) % 17 === 0 && e < .5 && j > 3) c = 4; if (snow === true && (j < h * .42 && e < .8 && j + Math.abs(i % 3) < h * .46 || j < 3)) c = -1; q.rect(i, y + j, 1, 1, c < 0 ? R.snow[e < .6 ? 4 : 3] : C[c]); } } });
    tier(-30, 21, 20, 1); tier(-30 - H * .2, 17, 19, 2); tier(-30 - H * .4, 14, 18, 3); tier(-30 - H * .59, 10, 16, 4); tier(-30 - H * .76, 7, 14, 5);
    if (snow === 'char') for (const [x, y] of [[-8, -20], [6, -32], [-4, -46], [3, -60]]) p.rect(x, y, 2, 1, R.fire[2]).rect(x, y, 1, 1, R.fire[3]); if (snow === true) p.part(q => { q.disc(-4, 0, 7, 1.8, R.snow[3]); q.disc(6, 0, 5, 1.4, R.snow[2]); });
  });
}
function treeDead(v, kind) {
  return sprite('dead' + v + (kind || ''), 64, 72, 32, 66, p => {
    const r = RNG(v * 31 + 9), C = kind === 'char' ? R.black : kind === 'bog' ? R.darkwood : R.bark;
    const br = (x, y, a, l, w) => { if (l < 3.6) return; const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; p.cap(x, y, nx, ny, w, w * .7, C); if (kind === 'bog' && l < 9) p.cap(nx, ny, nx, ny + 5 + r() * 5, .9, .5, R.bog); br(nx, ny, a - .55 - r() * .4, l * .66, w * .66); br(nx, ny, a + .5 + r() * .4, l * .7, w * .66); };
    p.cap(-2, -1, -7, 1, 2.4, 1, C).cap(2, -1, 7, 1, 2.4, 1, C); br(0, -1, -1.6 + (r() - .5) * .3, 20, 4.2); p.part(q => { q.ell(-1, -13, 1.8, 2.6, [C[0]]); });
    if (kind === 'char') for (let i = 0; i < 5; i++) p.dot(r.range(-3, 3), r.range(-24, -3), R.fire[2 + (i % 2)]);
  });
}
const treeWillow = v => sprite('willow' + v, 84, 84, 42, 78, p => {
  trunk(p, 34, 11, R.darkwood); const C = R.bog, strand = (x, y, l, c) => p.part(q => { for (let i = 0; i < l; i++) q.rect(x + Math.round(Math.sin(i * .34 + x) * .8), y + i, 2, 1, C[i > l - 3 ? 4 : (i + x & 3) < 1 ? c - 1 : c]); });
  for (let i = 0; i < 15; i++) { const x = -27 + i * 3.8, l = 15 + hash2(i, v) * 15 - Math.abs(x) * .12; strand(Math.round(x), -44 + Math.round(Math.abs(x) * .2), Math.round(l), 2); } crown(p, [[-17, -44, 12, 8], [17, -44, 12, 8], [0, -44, 15, 9], [-9, -52, 14, 9], [10, -53, 13, 9], [0, -59, 12, 7]], C, v + 9); for (let i = 0; i < 9; i++) { const x = -24 + i * 6, l = 9 + hash2(i, v, 4) * 12; strand(x, -40 + (Math.abs(x) >> 3), Math.round(l), 3); }
});

/* ---- low growth ---- */
const bush = (season, v) => sprite('bush' + season + v, 34, 28, 17, 24, p => {
  const L = LEAF[season]; crown(p, [[-7, -7, 8, 7], [7, -7, 8, 7], [0, -11, 10, 8]], L, v + 3); if (v % 3 === 0 && season !== 'winter') for (const [x, y] of [[-9, -9], [-2, -14], [5, -12], [9, -6], [-4, -5], [3, -6]]) { const B = season === 'spring' ? R.pink : season === 'summer' ? R.red : R.purple; p.grid(x, y, ['Bb', 'bd'], { B: B[4], b: B[2], d: B[1] }); }
});
const stump = () => sprite('stump', 28, 22, 14, 18, p => { p.part(q => { q.rect(-7, -9, 14, 8, i => R.bark[i < 4 ? 3 : i < 10 ? 2 : 1]); q.rect(-10, -3, 20, 3, i => R.bark[i < 7 ? 3 : i < 14 ? 2 : 1]); q.rect(-4, -7, 1, 5, R.bark[1]).rect(1, -6, 1, 4, R.bark[1]); }); p.part(q => q.ell(0, -10, 7, 3.4, R.wood, { lo: .55, hi: .9 })); p.part(q => q.ell(0, -10, 4, 1.8, [R.wood[2]]), false); p.rect(-1, -10, 2, 1, R.wood[1]); p.grid(5, -12, ['.g.', 'gGg', '.g.'], { g: R.leaf[2], G: R.leaf[4] }); });
const logSpr = () => sprite('log', 46, 24, 23, 19, p => { p.part(q => { q.rect(-17, -11, 32, 11, (i, j) => R.bark[j < 3 ? 3 : j < 8 ? 2 : 1]); for (const [x, y, l] of [[-13, -8, 7], [-3, -6, 9], [-9, -3, 6], [5, -9, 5]]) q.rect(x, y, l, 1, R.bark[1]); q.rect(-18, -9, 1, 7, R.bark[2]); }); p.part(q => q.ell(15, -5.5, 4.4, 5.6, R.wood, { lo: .55, hi: .9 })); p.ell(15, -5.5, 2.4, 3.2, [R.wood[2]]); p.rect(14, -6, 1, 2, R.wood[1]); p.part(q => { q.disc(-7, -11, 7, 2, R.leaf[2]); q.disc(-8, -12, 5, 1.4, R.leaf[3]); }); p.part(q => q.grid(3, -16, ['.rr.', 'rwrr', '.cc.', '.cc.'], { r: R.red[2], w: R.white[4], c: R.cream[3] })); });
const mushroom = (v, c) => sprite('mush' + v + c, 20, 20, 10, 17, p => { const C = R[c || 'red'], cap = (x, y, r, h) => { p.part(q => q.rect(x - 1, y - h, 3, h, i => R.cream[i < 1 ? 4 : i > 1 ? 2 : 3])); p.part(q => q.ell(x + .5, y - h, r, r * .8, C, { clip: (a, b) => b < 1.4 })); p.dot(x - 2, y - h - 1, R.white[4]).dot(x + 1, y - h - 2, R.white[4]).dot(x + 2, y - h, R.white[4]); }; cap(-2, 0, 5, 6); cap(4, 0, 3, 3); });
const weed = (v, season) => sprite('weed' + v + season, 22, 22, 11, 18, p => {
  const C = season === 'winter' ? R.snow : season === 'autumn' ? R.leafA : v % 2 ? R.leafD : R.leaf; if (v % 4 < 2) { fan(p, 0, 0, 5, 1.15, 10 + v % 3, 1.4, C, { rib: 0, fall: 3 }); } else for (const [x, a] of [[-2, -2.5], [2, -.6], [-1, -1.9], [1, -1.2]]) leaf(p, x, 0, a, 8, 2.6, C, { fat: 1 });
  if (season !== 'winter' && v % 4 !== 1) { const F = [R.yellow, 0, R.white, R.purple][v % 4]; for (const [x, y] of v % 4 ? [[-5, -9], [3, -11], [6, -7]] : [[0, -12]]) p.part(q => q.grid(x - 1, y - 1, ['.f.', 'fof', '.f.'], { f: F[3], o: v % 4 ? R.yellow[2] : R.orange[2] })); }
});
const FORAGE_ART = {
  berry(p) { crown(p, [[-4, -5, 5, 5], [4, -5, 5, 5], [0, -8, 6, 5]], R.leafD, 2); for (const [x, y] of [[-6, -6], [-1, -10], [3, -7], [-3, -3], [5, -3]]) p.grid(x, y, ['.Bb', 'bbd', '.d.'], { B: R.blue[4], b: R.blue[2], d: R.blue[1] }); },
  mush(p) { const cap = (x, r, h) => { p.part(q => q.rect(x - 1, -h, 3, h, i => R.cream[i < 1 ? 4 : i > 1 ? 2 : 3])); p.part(q => q.ell(x + .5, -h, r, r * .74, R.leather, { clip: (a, b) => b < 1.4 })); }; cap(-3, 5, 6); cap(4, 3.4, 3); },
  herb(p) { fan(p, 0, 0, 5, 1, 9, 1.7, R.teal, { fall: 2 }); for (const [x, y] of [[0, -12], [-4, -10], [4, -9]]) p.part(q => q.grid(x - 1, y - 2, ['.v.', 'vVv', '.v.', '.v.'], { v: R.purple[2], V: R.purple[4] })); },
  shell(p) { p.part(q => q.grid(-5, -8, ['...pp.pp...', '..pPrpPrp..', '.pPrpPrpPr.', 'pPrpPrpPrpr', 'pPrpPrpPrpr', '.prpPrpPrr.', '..rppprpr..', '....rrr....'], { p: R.pink[3], P: R.pink[4], r: R.pink[2] })); },
  frost(p) { CROP_ART.frostcap(p, 3); }, moon(p) { CROP_ART.moonpetal(p, 4); }, ember(p) { CROP_ART.emberroot(p, 4); }
};
const forage = k => sprite('forage' + k, 24, 30, 12, 26, p => FORAGE_ART[k](p));

/* ---- rocks and ore ---- */
const ORE = { copper: R.copper, iron: R.sandstone, moon: R.moon, ember: R.fire, coal: R.black, gem: R.purple, gold: R.gold };
const CHIP = [['.Oo.', 'Oooo', 'ooqq', '.qq.'], ['.Oo', 'Ooq', 'oqq'], ['OO.', 'ooq', '.qq']];
function rock(size, pal, v, ore) {
  const s = [5.6, 9, 14][size], w = Math.ceil(s * 2.3 + 8);
  return sprite('rock' + size + pal + v + (ore || ''), w, Math.ceil(s * 1.9 + 9), w >> 1, Math.ceil(s * 1.9 + 4), p => {
    /* a few boulders, each with a lit top, a plain front and a dark side */
    const C = R[pal], r = RNG(v * 13 + size), lump = (x, y, a, h) => p.part(q => { const e = () => (r() - .5) * a * .18, P0 = [[x - a, y], [x - a * .92 + e(), y - h * .5], [x - a * .5 + e(), y - h * .94], [x + a * .2 + e(), y - h], [x + a * .74 + e(), y - h * .66], [x + a, y - h * .2], [x + a * .86, y]]; q.poly(P0, C, .5); q.poly([P0[1], P0[2], P0[3], [x + a * .3, y - h * .58], [x - a * .34, y - h * .5]], C, .7); q.poly([P0[3], P0[4], P0[5], P0[6], [x + a * .4, y], [x + a * .3, y - h * .58]], C, .3); q.line(x - a * .34, y - h * .5, x - a * .5, y - h * .2, C[1]); if (h > 9) q.line(x - a * .1, y - h * .3, x + a * .12, y - h * .16, C[1]); q.line(P0[2][0] + 1, P0[2][1], P0[3][0] - 1, P0[3][1], C[4]); });
    if (size > 1) lump(-s * .38, -1, s * .6, s * .98); if (size > 0 && v % 2) lump(s * .5, -s * .12, s * .46, s * .76); lump(size > 1 ? s * .24 : 0, 0, size > 1 ? s * .7 : s * .92, size > 1 ? s * 1.34 : s * 1.3); if (size > 0) lump(-s * .74, 0, s * .28, s * .36);
    if (ore) { const O = ORE[ore], K = { O: O[4], o: O[ore === 'coal' ? 1 : 3], q: O[ore === 'coal' ? 0 : 1] }; const at = [[-.34, -.52], [.16, -.84], [.34, -.34], [-.08, -.2], [-.52, -.16], [.5, -.62], [-.14, -1.02]].slice(0, [2, 4, 7][size]); at.forEach(([x, y], i) => p.part(q => q.grid(x * s - 1, y * s - 1, CHIP[(i + v) % 3], K))); }
    else if (pal === 'stone' && v % 3 === 0 && size) p.grid(-s * .5, -s * 1.06, ['.gGg.', 'gggGg', '.g.g.'], { g: R.leaf[2], G: R.leaf[3] });
  });
}
