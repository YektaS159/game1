'use strict';
/* Things that stand about: chests and barrels, wells, lamps, stalls, tents, graves, fences, and the machines of the farm.
   They are seen a little from above, so most show a lid or a rim as well as a front. Foot of everything: 0, 0.
   PROP: key → [width, height, foot x, foot y, draw(p, variant), how many variants]. Variants are picked by where a thing stands. */
const PROP = (() => {
  const W = R.wood, D = R.darkwood, S = R.stone, I = R.iron, G = R.gold, L = R.leaf, hs = (x, y, s = 0) => hash2(x + 400, y + 400, s), lim = (r, b) => r[b < 0 ? 0 : b > 4 ? 4 : b];

  /* ---- what everything is made of ---- */
  /* paint a field pixel by pixel; nothing where f gives nothing */
  const each = (p, x, y, w, h, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = f(i, j); if (c) p.dot(x + i, y + j, c); } return p; };
  /* a block, lit along the top and the left, dark at the foot and on the right. o.cut knocks its corners off */
  const slab = (p, x, y, w, h, r, b = 2, cut = 0) => each(p, x, y, w, h, (i, j) => cut && (i === 0 || i === w - 1) && (j === 0 || j === h - 1) ? 0 : lim(r, j === 0 ? b + 2 : i === 0 ? b + 1 : j === h - 1 || i === w - 1 ? b - 1 : b));
  /* boards standing side by side, and lying one above the other */
  const boards = (p, x, y, w, h, r, n = 5, s = 0, b0 = 2) => each(p, x, y, w, h, (i, j) => { const c = Math.floor(i / n), u = i % n, b = b0 + (hs(c, s, 1) > .62 ? 1 : 0); return lim(r, j === 0 ? b0 + 2 : u === n - 1 && i < w - 1 ? b0 - 2 : i === w - 1 || j === h - 1 ? b - 1 : u === 0 ? b + 1 : hs(c, (j + c) >> 2, s + 2) > .8 && u > 1 && u < n - 1 ? b - 1 : b); });
  const planks = (p, x, y, w, h, r, n = 4, s = 0, b0 = 2) => each(p, x, y, w, h, (i, j) => { const c = Math.floor(j / n), v = j % n, b = b0 + (hs(c, s, 1) > .62 ? 1 : 0); return lim(r, v === 0 ? b + 1 : v === n - 1 ? b0 - 2 : i === w - 1 ? b - 1 : hs((i + c * 3) >> 2, c, s + 2) > .84 ? b - 1 : b); });
  /* rough blocks in courses. f shifts a column down, for walls that bend */
  const stone = (u, v, o = {}) => { const r = o.r || S, bw = o.bw || 8, bh = o.bh || 5, s = o.s || 0, row = Math.floor(v / bh), q = u + 800 + (row % 2) * (bw >> 1) + Math.floor(hs(row, 3, s) * 3), c = Math.floor(q / bw), a = q % bw, e = v - row * bh; if (e === bh - 1 || a === bw - 1) return r[1]; const t = hs(c, row, s + 1), b = (t > .76 ? 3 : 2) - (o.d || 0), edge = (a === 0 || a === bw - 2) && (e === 0 || e === bh - 2); return lim(r, edge ? b - 1 : e === 0 ? b + 1 : e === bh - 2 && bh > 4 || t < .14 ? b - 1 : b); };
  const wall = (p, x, y, w, h, o = {}) => each(p, x, y, w, h, (i, j) => stone(i, j, i > w * .84 ? Object.assign({}, o, { d: 1 + (o.d || 0) }) : o));
  /* a round wall: its rim is an ellipse, its courses bend with it */
  const drum = (p, cx, cy, rx, ry, h, f) => { for (let x = -rx; x < rx; x++) { const q = Math.sqrt(Math.max(0, 1 - ((x + .5) / rx) ** 2)), y = cy + Math.round(ry * q); for (let v = 0; v < h; v++) p.dot(cx + x, y + v, f(x, v, q)); } return p; };
  const shady = (x, rx) => x > rx * .62 ? 1 : 0;
  /* grass at the foot of a thing, moss on it, a flower in it */
  const tuft = (p, x, y, f) => { p.grid(x - 3, y - 3, f ? ['..b..c.', 'c.bc.b.', 'bcabab.', '.aaaa..'] : ['.c..b..', '.bc.b.c', '.abcacb', '..aaaa.'], { a: L[1], b: L[2], c: L[3] }); return p; };
  const bloom = (p, x, y, c) => p.grid(x - 1, y - 1, ['.c.', 'cyc', '.d.'], { c: R[c][3], d: R[c][2], y: c === 'yellow' ? R.orange[2] : R.yellow[3] });
  const moss = (p, x, y, w, s = 1) => { for (let i = 0; i < w; i++) { const h = 1 + Math.floor(hs(i >> 1, s, 7) * 3); for (let j = 0; j < h; j++) p.dot(x + i, y + j, R.leafD[j === 0 ? 3 : j === h - 1 && h > 1 ? 1 : 2]); } return p; };
  /* a flame, t moves it */
  const flame = (p, x, y, w, h, t = 0) => { for (let j = 0; j < h; j++) { const u = j / h, q = w * (1 - u) ** .8 * (u < .2 ? .7 + u * 1.5 : 1), dx = Math.sin(t + u * 3.2) * u * w * .55; for (let i = -Math.ceil(q); i <= Math.ceil(q); i++) { const d = Math.abs(i) / (q + .01); if (d <= 1) { const e = d * .8 + u * .8; p.dot(Math.round(x + i + dx), Math.round(y - 1 - j), R.fire[e < .36 ? 4 : e < .74 ? 3 : e < 1.06 ? 2 : 1]); } } } return p; };
  /* a pitched roof in rows of tiles, rounded at the ends, no two quite the same colour */
  const tiles = (p, x0, x1, yb, yt, r, o = {}) => {
    const ins = o.inset ?? 4, n = o.n || 5, tw = o.tw || 7, s = o.s || 0, H = yb - yt, rows = Math.ceil(H / n);
    each(p, x0, yt, x1 - x0, H, (i, j) => {
      const e = Math.round(ins * (1 - (j + 1) / H)); if (i < e || i >= x1 - x0 - e) return 0; const k = rows - 1 - Math.floor((H - 1 - j) / n), v = n - 1 - (H - 1 - j) % n, q = i + 700 + (k % 2) * (tw >> 1), c = Math.floor(q / tw), a = q % tw, t = hs(c, k, s), b = t > .7 ? 3 : t < .24 ? 1 : 2, u = i / (x1 - x0);
      if (a === tw - 1) return r[v > n - 3 ? 0 : 1]; if (v === n - 1) return a === 0 || a === tw - 2 ? r[0] : lim(r, b - 1); return lim(r, (v === 0 ? b + 1 : b) - (u > .86 ? 1 : 0));
    });
    slab(p, x0 + ins - 1, yt - 2, x1 - x0 - ins * 2 + 2, 3, r, 2); return p;
  };
  const nail = (p, x, y) => p.dot(x, y, I[4]).dot(x, y + 1, I[1]);
  const band = (p, x, y, w, h = 2) => each(p, x, y, w, h, (i, j) => I[j === 0 ? (i < w * .3 ? 4 : i < w * .7 ? 3 : 2) : i > w * .7 ? 0 : 1]);

  /* ---- boxes and barrels ---- */
  const chest = (p, open) => {
    if (open) {
      each(p, -10, -24, 20, 9, (i, j) => j === 0 && (i < 2 || i > 17) ? 0 : j < 2 ? W[j ? 2 : 4] : i < 2 ? W[2] : i > 17 ? W[1] : D[i % 5 === 4 ? 0 : 1]); slab(p, -11, -15, 22, 5, D, 1); for (const x of [-8, 5]) p.rect(x, -24, 3, 9, (i) => G[2 - (i >> 1)]);
      for (let i = 0; i < 17; i++) { const y = -12 - Math.round(Math.sin((i + 1) / 18 * Math.PI) * 4 + hs(i, 2) * 1.4); for (let j = y; j < -9; j++) p.dot(-9 + i, j, G[hs(i, j, 5) > .6 ? 4 : hs(i, j, 5) < .25 ? 2 : 3]); } p.rect(-4, -17, 2, 2, R.red[3]).dot(-4, -17, R.red[4]).rect(3, -16, 2, 2, R.ice[2]).dot(3, -16, R.ice[4]);
    } else each(p, -11, -20, 22, 10, (i, j) => { const e = [4, 2, 1, 1, 0, 0, 0, 0, 0, 0][j]; if (i < e || i >= 22 - e) return 0; const b = j < 1 ? 4 : j < 4 ? 3 : 2; return lim(W, i % 5 === 4 ? b - 2 : i === 21 - e ? b - 1 : b); });
    boards(p, -11, -10, 22, 10, W, 5, 3); for (const x of [-8, 5]) { const y = open ? -10 : x < 0 ? -19 : -19; each(p, x, y, 3, -y, (i, j) => G[j === 0 && !open ? 4 : i === 0 ? 3 : i === 1 ? 2 : 1]); p.dot(x + 1, -3, G[4]).dot(x + 1, -7, G[4]); }
    each(p, -11, -11, 22, 2, (i, j) => G[j ? 1 : i < 12 ? 4 : 3]); each(p, -3, -14, 6, 7, (i, j) => (i === 0 || i === 5) && (j === 0 || j === 6) ? 0 : G[j === 0 || i === 0 ? 4 : j === 6 || i === 5 ? 1 : 3]); p.rect(-1, -12, 2, 2, INK).rect(0, -10, 1, 1, INK).rect(-1, -10, 1, 1, INK);
    slab(p, -11, -1, 4, 2, D, 1); slab(p, 7, -1, 4, 2, D, 1);
  };
  /* what an open box can hold */
  const heap = (p, x0, x1, y, kind) => { const K = { apple: [R.red, 2.9], cabbage: [L, 3.8], gourd: [R.orange, 3.6], turnip: [R.pink, 3], onion: [R.yellow, 2.8], plum: [R.purple, 2.6] }[kind], [C, r] = K; let i = 0; for (const dy of [-1.6, 1]) for (let x = x0 + r + (dy > 0 ? r * .5 : 0); x <= x1 - r + .6; x += r * 1.8, i++) p.part(q => { q.ell(x, y + dy - hs(i, 4) * 1.2, r, r * .94, C); if (kind === 'apple' || kind === 'plum') q.dot(x, y + dy - r - 1, L[2]); else if (kind === 'gourd') q.dot(x, y + dy - r - 1, L[1]).line(x - 1, y + dy - 2, x - 1, y + dy + 1, C[1]); else if (kind === 'cabbage') q.line(x - 2, y + dy - 1, x + 1, y + dy - 2, L[4]).line(x, y + dy, x + 2, y + dy + 1, L[1]); else q.rect(x - 1, y + dy - r - 2, 2, 2, L[2]); }); };
  const crate = (p, v) => {
    if (v) { each(p, -9, -19, 18, 6, (i, j) => j === 0 || i === 0 || i === 17 ? W[3] : D[0]); heap(p, -9, 9, -15, ['apple', 'cabbage', 'gourd'][v - 1]); } else { boards(p, -9, -20, 18, 7, W, 6, 2, 3); nail(p, -8, -18); nail(p, 7, -18); }
    p.part(q => { planks(q, -9, -13, 18, 13, W, 5, v, 1); each(q, -9, -13, 18, 13, (i, j) => { const e = Math.min(i, 17 - i), f = Math.min(j, 12 - j); if (e > 2 && f > 2) { const t = (i - 2) * 9 / 14 - (v % 2 ? 11 - j : j - 1); return Math.abs(t) < 1.5 ? W[t > .6 ? 1 : t < -.5 ? 4 : 3] : 0; } return lim(W, j === 0 || (i === 0 && f > 0) ? 4 : j === 12 || i === 17 ? 1 : e === 2 && f > 1 || f === 2 && e > 1 ? 1 : 3); }); for (const x of [-8, 7]) for (const y of [-12, -3]) nail(q, x, y); });
  };
  /* a barrel standing up. full: what is in it, or a lid */
  const tub = (p, x, y, w, h, full) => {
    for (let j = 0; j < h; j++) { const u = j / (h - 1), q = w + Math.round(Math.sin(u * Math.PI) * 1.7 - .2), up = Math.round(1.6 * (1 - u)); for (let i = -q; i < q; i++) { const c = Math.round(1.8 * Math.sqrt(Math.max(0, 1 - ((i + .5) / q) ** 2))), yy = y - h + j + c - 1, t = (i + q) / (2 * q), hoop = j === 3 || j === 4 || j === h - 5 || j === h - 4; p.dot(x + i, yy, hoop ? I[(j === 3 || j === h - 5 ? 3 : 1) - (t > .72 ? 1 : 0) + (t < .22 && (j === 3 || j === h - 5) ? 1 : 0)] : lim(W, (i + 40) % 4 === 3 ? 1 : t < .3 ? 3 : t < .7 ? 2 : 1)); } }
    p.disc(x, y - h, w, 2.6, W[4]).disc(x, y - h, w - 1, 1.9, full === 'water' ? R.blue[2] : W[2]); if (full === 'water') p.rect(x - 3, y - h - 1, 4, 1, R.ice[3]).rect(x + 1, y - h, 2, 1, R.blue[3]); else p.rect(x - w + 2, y - h - 1, w * 2 - 4, 1, W[3]).rect(x - 1, y - h - 2, 1, 4, W[1]).rect(x - 4, y - h - 1, 1, 2, W[1]).rect(x + 3, y - h - 1, 1, 2, W[1]);
  };
  const sack = (p, v) => {
    const C = R.sandstone; p.part(q => q.ell(0, -6, 7.6, 6.6, C).ell(-5, -2, 3, 2.4, C).ell(5, -2, 3, 2.4, C)); p.line(3, -9, 5, -5, C[1]).line(-4, -10, -5, -6, C[3]); each(p, -3, -7, 5, 4, (i, j) => i === 0 || i === 4 || j === 0 || j === 3 ? ((i + j) % 2 ? C[0] : C[3]) : R.leather[3]);
    if (v) { p.disc(0, -12, 5.4, 2.6, C[4]).disc(0, -12, 4.2, 1.8, R.thatch[2]); for (let i = 0; i < 6; i++) p.dot(-3 + i, -13 + (i * 2) % 3, R.thatch[i % 2 ? 4 : 3]); } else { p.part(q => q.poly([[-2, -11], [-5, -17], [-1, -15], [1, -18], [3, -15], [5, -16], [2, -11]], C, (x) => .74 - x * .04)); p.rect(-3, -13, 6, 2, (i, j) => R.red[j ? 1 : 3]); }
  };
  const straw = (i, j, b) => { const t = hs(i >> 1, j, 3), u = hs(i, j >> 1, 9); return lim(R.thatch, b + (t > .72 ? 1 : t < .2 ? -1 : 0) + (u > .9 ? 1 : u < .08 ? -1 : 0)); };
  const hay = p => {
    for (let i = 0; i < 12; i++) { const x = -15 + i * 2.7; p.line(x, -hs(i, 1) * 2, x + (hs(i, 2) - .5) * 5, 1, R.thatch[1 + i % 3]); } each(p, -13, -19, 26, 19, (i, j) => (j === 0 && (i < 2 || i > 23)) || (j < 2 && (i < 1 || i > 24)) ? 0 : j === 7 ? R.thatch[1] : straw(i, j, j < 7 ? 3 : i > 22 ? 1 : 2));
    for (const x of [-7, 5]) { p.rect(x, -19, 2, 7, (i) => R.leather[i ? 1 : 3]).rect(x, -12, 2, 12, (i) => R.leather[i ? 0 : 2]); } for (const [x, y, a, b] of [[-13, -15, -16, -17], [-13, -6, -16, -5], [12, -13, 15, -15], [12, -4, 15, -3], [-3, -19, -4, -22], [2, -19, 4, -21]]) p.line(x, y, a, b, R.thatch[3]);
  };
  const bin = p => {
    boards(p, -14, -12, 28, 12, W, 6, 5); slab(p, -15, -13, 4, 14, D, 2, 1); slab(p, 11, -13, 4, 14, D, 2, 1); band(p, -11, -4, 22);
    p.part(q => { planks(q, -15, -22, 30, 10, W, 5, 2, 2); each(q, -15, -22, 30, 10, (i, j) => i < 2 || i > 27 ? lim(D, i === 0 ? 3 : i === 29 ? 1 : 2) : j === 9 ? W[4] : 0); for (const x of [-10, 7]) { each(q, x, -22, 3, 10, (i, j) => I[i === 0 ? 3 : i === 1 ? 2 : 1]); nail(q, x + 1, -20); nail(q, x + 1, -15); } });
    p.part(q => { q.disc(0, -8, 5, 5, G[1]).disc(0, -8.4, 4, 4, G[3]); q.rect(-1, -11, 2, 5, G[1]).rect(-2, -10, 4, 1, G[1]).rect(-2, -8, 4, 1, G[1]).rect(-3, -11, 1, 2, G[4]); });
  };

  /* ---- water ---- */
  const well = p => {
    slab(p, -13, -36, 3, 26, W, 2); slab(p, 10, -36, 3, 26, W, 1); p.disc(0, -11, 14, 5, S[3]).disc(0, -11.4, 14, 4.6, S[4]).disc(0, -10.6, 11, 3.6, S[0]).disc(0, -9.8, 10.4, 2.8, R.blue[1]).disc(-1, -9.4, 8, 1.8, R.blue[2]); p.rect(-5, -10, 5, 1, R.ice[3]).rect(2, -9, 3, 1, R.ice[2]);
    /* the rope, the winch with its handle, and the bucket */
    each(p, -13, -26, 28, 4, (i, j) => W[j === 0 ? 4 : j === 3 ? 1 : 2]); each(p, -4, -27, 8, 6, (i, j) => R.sandstone[(i + (j >> 1)) % 2 ? 3 : 1]); p.rect(15, -25, 2, 6, I[2]).rect(15, -25, 1, 6, I[4]).rect(16, -20, 3, 2, W[3]); p.rect(-1, -21, 1, 5, R.sandstone[2]); p.part(q => { each(q, -4, -17, 8, 7, (i, j) => j > 4 && (i === 0 || i === 7) ? 0 : j === 0 ? W[4] : j === 2 ? I[3] : lim(W, i < 2 ? 3 : i > 5 ? 1 : 2)); });
    p.part(q => { drum(q, 0, -11, 14, 4, 12, (x, v, s) => v === 0 ? S[4] : v === 1 ? S[2] : stone(x, v - 2, { s: 4, d: shady(x, 14) })); }); moss(p, -12, -5, 7, 3); moss(p, 5, 0, 5, 6);
    tiles(p, -19, 19, -32, -46, R.tileR, { inset: 6, s: 2 }); slab(p, -19, -32, 38, 2, D, 1); tuft(p, -14, 2); tuft(p, 13, 3, 1); bloom(p, -9, 5, 'pink'); bloom(p, 16, 1, 'yellow');
  };
  const GOOSE = ['....bb....', '...bcca...', 'oobckca...', '...bcc....', '....cb....', '....cb..a.', '...bccbbca', '..bccddcca', '..bcddcca.', '...accca..', '....o.o...'];
  const fountain = p => {
    const B = R.blue, rip = (rx, ry, cx, cy, c) => { for (let a = 0; a < 40; a++) if (a % 5 < 3) p.dot(Math.round(cx + Math.cos(a / 40 * TAU) * rx), Math.round(cy + Math.sin(a / 40 * TAU) * ry), c); };
    drum(p, 0, -11, 31, 11, 8, (x, v) => v === 0 ? S[4] : stone(x, v - 1, { s: 9, bw: 9, bh: 7, d: shady(x, 31) })); p.disc(0, -11, 31, 11.4, S[3]).disc(0, -11.4, 30, 10.6, S[4]).disc(0, -10.4, 27.4, 9.2, S[1]).disc(0, -9.4, 27, 8.4, B[2]); p.disc(-4, -8.4, 19, 5, B[3]).disc(-2, -7.6, 17, 4.4, B[2]); rip(23, 6.6, 0, -9, B[3]); rip(13, 4, 0, -10, R.ice[3]);
    p.part(q => { each(q, -6, -14, 12, 5, (i, j) => lim(S, (j === 0 ? 4 : 3) - (i > 8 ? 2 : i > 3 ? 1 : 0))); each(q, -4, -27, 8, 14, (i, j) => lim(S, (i < 2 ? 4 : i < 5 ? 3 : 1) - (j < 2 ? 1 : 0))); });
    p.part(q => { drum(q, 0, -32, 13, 4, 4, (x, v, s) => v > 1 + s * 3 ? 0 : v === 0 ? S[4] : lim(S, (v > 2 ? 1 : 2) + (x < -6 ? 1 : 0) - shady(x, 13))); q.disc(0, -32, 13, 4.2, S[4]).disc(0, -31.6, 11, 3, B[2]); q.rect(-7, -32, 5, 1, R.ice[3]).rect(3, -31, 4, 1, B[3]); });
    for (const [x, a] of [[-10, 0], [-5, 1], [4, 1], [9, 0]]) { const e = x * 1.45; for (let j = 0; j < 17; j++) { const t = j / 16, X = Math.round(lerp(x, e, t ** .6)); p.dot(X, -28 + j + a * 2, R.ice[j % 4 === 3 ? 2 : 4]).dot(X + 1, -28 + j + a * 2, R.ice[2]); } p.rect(Math.round(e) - 2, -11 + a * 2, 5, 1, R.ice[4]).rect(Math.round(e) - 1, -12 + a * 2, 3, 1, R.ice[3]); }
    /* nobody in town remembers who ordered a goose */
    p.part(q => { slab(q, -4, -37, 8, 4, S, 3); q.grid(-6, -47, GOOSE, { a: G[1], b: G[2], c: G[3], d: G[4], o: R.orange[1], k: INK }); });
  };

  /* ---- signs and lights ---- */
  const sheet = (p, x, y, w, h, c, s) => { each(p, x, y, w, h, (i, j) => j === h - 1 && i === w - 1 ? 0 : i === w - 1 || j === h - 1 ? c[2] : j === 0 ? c[4] : c[3]); for (let j = 2; j < h - 1; j += 2) p.rect(x + 1, y + j, w - 2 - Math.floor(hs(j, x, s) * 3), 1, c[1]); p.rect(x + (w >> 1), y, 1, 1, R.red[2]).rect(x + (w >> 1), y - 1, 1, 1, R.red[4]); };
  const board = p => {
    slab(p, -15, -30, 3, 31, W, 2); slab(p, 12, -30, 3, 31, W, 1); p.part(q => { slab(q, -17, -30, 34, 21, W, 2, 1); each(q, -15, -28, 30, 17, (i, j) => j === 0 || i === 0 ? D[0] : hs(i >> 2, j >> 1, 3) > .8 ? D[1] : D[2]); });
    sheet(p, -13, -26, 9, 9, R.cream, 1); sheet(p, -2, -25, 8, 11, R.cream, 2); sheet(p, 8, -26, 6, 7, R.yellow, 3); sheet(p, -11, -15, 7, 4, R.cream, 4); each(p, 8, -17, 5, 5, (i, j) => [[0, 1, 0, 1, 0], [1, 2, 1, 2, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]][j][i] ? R.red[3] : 0);
    tiles(p, -21, 21, -29, -40, R.tileR, { inset: 4, s: 6 }); tuft(p, -14, 2); tuft(p, 14, 2, 1); bloom(p, -18, 1, 'red');
  };
  const sign = (p, v) => {
    slab(p, -2, -21, 4, 22, W, 2); p.part(q => { each(q, -11, -20, 23, 9, (i, j) => { const e = Math.abs(j - 4), r = 22 - Math.round(e * 1.1); if (i > r || (i === 0 && (j === 0 || j === 8))) return 0; return lim(W, j === 0 ? 4 : j === 8 ? 1 : i === 0 ? 4 : i >= r - 1 ? 2 : hs(i >> 2, j, 2) > .86 ? 2 : 3); }); q.rect(-8, -17, 12, 1, W[0]).rect(-8, -14, 8, 1, W[0]).rect(2, -14, 3, 1, W[0]); nail(q, -1, -19); }); tuft(p, -4, 2); tuft(p, 4, 1, 1);
    if (v === 1) p.grid(-9, -25, ['..bb..', '.bkb..', 'yrrbb.', '.rrbbb', '..bb..'], { b: R.brown[2], k: INK, y: R.yellow[2], r: R.red[3] }); else if (v === 2) bloom(p, 7, 1, 'white');
  };
  const lamp = (p, v) => {
    slab(p, -4, -3, 8, 4, S, 2, 1); slab(p, -2, -25, 3, 23, I, 1); p.rect(-2, -25, 1, 22, I[3]); slab(p, -3, -8, 5, 2, I, 2); slab(p, -3, -25, 5, 2, I, 2);
    p.part(q => { each(q, -5, -36, 9, 11, (i, j) => { const e = j > 7 ? j - 7 : 0; if (i < e || i > 8 - e) return 0; return i === e || i === 8 - e || j === 10 ? I[i === e ? 2 : 1] : i === 4 && j < 3 ? I[2] : R.fire[j > 2 && j < 8 && i > 1 && i < 7 ? 4 : 3]; }); q.rect(-1, -32, 2, 3, R.white[4]); }); p.part(q => { each(q, -7, -39, 13, 3, (i, j) => { const e = [3, 1, 0][j]; return i < e || i > 12 - e ? 0 : I[j === 0 ? 4 : i < 5 ? 3 : i > 9 ? 1 : 2]; }); q.rect(-1, -41, 1, 2, I[3]); });
    if (v === 1) { p.line(1, -21, 5, -21, I[2]); p.part(q => { q.ell(5, -15, 3.4, 2.6, R.leather); for (const [x, y, c] of [[2, -18, 'pink'], [5, -19, 'yellow'], [8, -18, 'red']]) { q.dot(x - 1, y + 1, L[2]).dot(x + 1, y + 1, L[2]).rect(x - 1, y - 1, 2, 2, R[c][3]); } q.dot(2, -14, L[2]).dot(2, -13, L[3]).dot(8, -14, L[2]); }); }
  };
  const banner = p => {
    slab(p, -1, -44, 3, 44, W, 2); slab(p, -4, -2, 8, 3, S, 2, 1); p.ell(.5, -45, 2, 2, G); p.part(q => { each(q, -8, -41, 17, 30, (i, j) => { const e = j > 24 ? [0, 1, 1, 2, 3, 4][j - 24] : 0, m = (i + 8) % 16, t = Math.abs(i - 8); if (j > 24 && t < 8 - (j - 24) * 1.5 === false) return 0; const b = 2 + (Math.sin(i * .6 + j * .12) > .5 ? 1 : 0) - (i > 13 ? 1 : 0); return i < 2 || i > 14 ? G[i < 2 ? 3 : 2] : lim(R.red, b); }); q.rect(-10, -42, 21, 2, (i, j) => W[j ? 1 : 4]); });
    p.grid(-3, -35, ['...b...', '..bb.b.', '..bcbb.', '.bcccb.', '.bcwcb.', '.bcwwcb', '..bwwb.', '...bb..', '.......', '.bbbbb.', '.bccccb'.slice(0, 7)], { b: G[2], c: G[3], w: G[4] });
  };

  /* ---- graves and old stones ---- */
  const grave = (p, k, v) => {
    if (k === 0) { each(p, -7, -19, 14, 19, (i, j) => { const e = [4, 2, 1, 1][j] || 0; if (i < e || i > 13 - e) return 0; return lim(S, j < 2 || i === e ? 4 : i > 11 - e ? 1 : hs(i >> 1, j >> 1, 5 + v) > .86 ? 1 : 3 - (j > 14 ? 1 : 0)); }); p.rect(-1, -16, 2, 8, S[1]).rect(-3, -14, 6, 2, S[1]).rect(-4, -6, 8, 1, S[1]); }
    if (k === 1) { p.part(q => { slab(q, -5, -4, 11, 5, S, 2, 1); slab(q, -2, -22, 4, 19, S, 3); slab(q, -7, -18, 14, 4, S, 3); }); p.rect(-1, -17, 2, 2, S[1]); }
    if (k === 2) { p.part(q => { q.poly([[-7, 0], [-7, -11], [-4, -14], [1, -13], [3, -9], [6, -8], [7, 0]], S, (x, y) => y < -11 ? .9 : x < -5 ? .8 : x > 4 ? .3 : .66); q.line(-3, -12, -1, -7, S[1]).line(-1, -7, -3, -3, S[1]); }); slab(p, 5, -3, 6, 4, S, 2, 1); }
    moss(p, k === 1 ? -4 : -6, k === 1 ? -4 : -3, 5, v + k); tuft(p, 5, 1, v % 2); tuft(p, -6, 2); if (v === 1) { bloom(p, -2, 1, 'white'); bloom(p, 2, 2, 'pink'); } else if (v === 2) { p.rect(3, -4, 2, 4, R.cream[3]); flame(p, 4, -4, 1.4, 4); }
  };
  const column = (p, v) => {
    const C = R.sandstone; slab(p, -8, -4, 16, 5, C, 2, 1); slab(p, -7, -7, 14, 3, C, 2); each(p, -5, v ? -24 : -33, 11, v ? 17 : 26, (i, j) => { const t = v ? [3, 2, 0, 0, 1, 2, 2, 4, 5, 3, 2][i] : [3, 1, 0, 2, 3, 1, 0, 0, 2, 4, 3][i]; return j < t ? 0 : j === t ? C[4] : lim(C, [3, 4, 2, 3, 3, 1, 3, 2, 1, 2, 1][i] - ((j + 3) % 9 === 8 ? 1 : 0)); });
    for (let j = 0; j < 20; j++) { const x = Math.round(Math.sin(j * .5) * 3 + 1); p.dot(x, -7 - j, R.leafD[1]); if (j % 3 === 0) p.grid(x - 1, -8 - j, ['cb.', 'bba'], { a: R.leafD[1], b: R.leafD[2], c: R.leafD[3] }); } if (v) slab(p, 9, -3, 7, 5, C, 2, 1); tuft(p, -9, 2);
  };
  const statue = p => {
    slab(p, -15, -4, 30, 5, S, 2, 1); wall(p, -13, -15, 26, 11, { s: 3, bw: 9, bh: 6 }); slab(p, -14, -18, 28, 3, S, 2); each(p, -7, -12, 14, 6, (i, j) => G[j === 0 || i === 0 ? 3 : j === 5 || i === 13 ? 0 : 2]); p.rect(-5, -10, 10, 1, G[0]).rect(-4, -8, 7, 1, G[0]);
    const s = bodyFrame({ skinR: S, hair: 'short', hairR: S, top: 'mail', topR: S, legR: S, bootR: S, tabR: S, beltR: S, capeR: S, helm: 'nasal', helmR: S, gloveR: S, id: -1 }, 0, 0, 2), d = new Uint32Array(s.getContext('2d').getImageData(0, 0, s.width, s.height).data.buffer);
    p.part(q => { for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) { const v = d[y * s.width + x]; if (v) { const l = ((v & 255) * .3 + ((v >> 8) & 255) * .59 + ((v >> 16) & 255) * .11) / 256; q.raw(q.ox - s.ax + x, q.oy - 17 - s.ay + y, S[clamp(Math.floor(l * 5.4), 0, 4)]); } } slab(q, 8, -52, 3, 32, S, 3); slab(q, 5, -30, 9, 3, S, 3); }); moss(p, -14, -18, 8, 4); moss(p, 6, -4, 6, 2); tuft(p, -15, 2); tuft(p, 15, 2, 1);
  };
  const waystone = p => {
    const B = ['#1b3f8f', '#2b62c9', '#4a8df0', '#9cc8ff'].map(u32); for (const [x, y, w] of [[-13, -2, 5], [-9, 1, 6], [8, 0, 6], [11, -3, 4]]) slab(p, x, y, w, 3, S, 2, 1);
    p.part(q => { q.poly([[-9, 0], [-9, -24], [-5, -34], [3, -36], [8, -27], [9, 0]], S, (x, y) => x < -6 + (y < -24 ? 3 : 0) ? .85 : y < -32 ? .9 : x > 4 + (y < -26 ? -2 : 0) ? .3 : .55); q.line(5, -22, 8, -16, S[1]).line(-8, -8, -5, -5, S[1]); });
    p.grid(-5, -29, ['...bbb...', '..b...b..', '.b.ccc.b.', '.b.c.c.b.', '.b.c...b.', '.b..ccb..', '..b......', '...bbbb..', '.........', '..b..b...', '...bb....', '..b..b...', '.........', '....b....', '..bbbbb..', '....b....'], { b: B[2], c: B[3] }); moss(p, -8, -5, 8, 1); moss(p, 2, -2, 6, 5); tuft(p, -11, 2); tuft(p, 9, 3, 1); bloom(p, 13, 2, 'blue');
  };

  /* ---- tents and trades ---- */
  const tent = (p, gob) => {
    const C = gob ? R.leather : R.red, N = R.cream; p.part(q => { for (let y = -35; y < 0; y++) { const u = (y + 35) / 35, h = Math.round(3 + 23 * u ** (gob ? 1 : 1.18)); for (let x = -h; x < h; x++) { const t = (x + h) / (2 * h), k = Math.floor(t * 9), e = t * 9 - k; if (gob) { const pt = Math.floor((x + 40) / 9) * 3 + Math.floor((y + 40) / 8), edge = (x + 40) % 9 === 8 || (y + 40) % 8 === 7; q.dot(x, y, lim(C, edge ? ((x + y) % 2 ? 1 : 3) : (hs(pt, 2) > .6 ? 3 : 2) - (t > .7 ? 1 : 0))); } else q.dot(x, y, lim(k % 2 ? N : C, (k % 2 ? 3 : 2) - (t > .66 ? 1 : 0) + (t < .2 ? 1 : 0))); } } });
    if (!gob) for (let i = 0; i < 9; i++) { const x = -25 + i * 5.7; p.part(q => q.disc(x + 2.4, 0, 2.8, 2.4, (i % 2 ? N : C)[i > 5 ? 1 : 2])); }
    p.part(q => { for (let y = -22; y < 1; y++) { const h = Math.round((y + 23) * .38); for (let x = -h; x <= h; x++) q.dot(x, y, R.black[y > -5 ? 1 : 0]); } for (const s of [-1, 1]) for (let y = -22; y < 1; y++) { const h = Math.round((y + 23) * .38), w = 2 + Math.round((y + 22) * .12); for (let i = 0; i < w; i++) q.dot(s * (h + i) - (s < 0 ? 0 : 0), y, lim(gob ? C : N, i === 0 ? 4 : s > 0 ? 2 : 3)); } }); p.rect(-4, -3, 9, 3, (i, j) => R.blue[j === 0 ? 3 : 1]).rect(3, -4, 3, 3, R.cream[3]);
    if (gob) { p.cap(-4, -32, 4, -43, 1, .9, W).cap(4, -32, -4, -43, 1, .9, W); p.part(q => { q.ell(0, -38, 3.6, 3.2, R.bone); q.rect(-2, -36, 4, 3, R.bone[2]); }); p.rect(-2, -39, 1, 2, INK).rect(1, -39, 1, 2, INK).rect(-1, -35, 1, 2, INK); } else { slab(p, -1, -43, 2, 10, W, 2); p.part(q => q.poly([[1, -43], [11, -40], [1, -36]], R.yellow, .6)); p.ell(0, -35, 2.4, 1.8, G); }
    for (const s of [-1, 1]) { p.line(s * 24, -6, s * 28, 0, R.sandstone[1]); p.rect(s * 28 - 1, -1, 2, 3, W[3]); } tuft(p, -22, 2); tuft(p, 20, 2, 1);
  };
  const anvil = p => {
    p.part(q => { each(q, -8, -7, 16, 8, (i, j) => (j === 7 && (i < 1 || i > 14)) ? 0 : lim(R.bark, (i % 4 === 3 ? 1 : i < 4 ? 3 : i > 12 ? 1 : 2))); q.disc(0, -7, 8, 2.4, W[3]).disc(0, -7, 5, 1.4, W[2]).disc(0, -7, 2, .9, W[1]); });
    p.part(q => { q.poly([[-5, -8], [-3, -11], [-5, -13], [5, -13], [3, -11], [6, -8]], I, .42); q.poly([[-14, -17], [-8, -18], [10, -18], [10, -13], [-4, -13], [-9, -15]], I, (x, y) => y < -17 ? .98 : y < -16 ? .75 : x > 6 ? .25 : .5); }); p.rect(-3, -18, 4, 1, R.white[4]); p.part(q => { slab(q, 3, -21, 7, 3, I, 2); slab(q, -4, -20, 7, 2, W, 3); });
  };
  const furnace = p => {
    p.part(q => { slab(q, -6, -44, 12, 4, S, 2); wall(q, -5, -40, 10, 8, { s: 2, bw: 6, bh: 4 }); }); p.rect(-3, -44, 6, 1, R.black[0]);
    p.part(q => { for (let y = -34; y < 1; y++) { const u = (y + 34) / 34, h = Math.round(7 + 9 * Math.sqrt(Math.min(1, u * 1.5))); for (let x = -h; x < h; x++) { const e = y < -32 && Math.abs(x) > h - 2 ? 0 : 1; if (e) q.dot(x, y, stone(x, y + 40, { s: 7, d: x > h * .6 ? 1 : 0 })); } } });
    /* the mouth, framed in wedge stones, with the fire inside */
    for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; slab(p, Math.round(-Math.cos(a) * 9) - 2, Math.round(-9 - Math.sin(a) * 9) - 2, 4, 4, S, i % 2 ? 3 : 2); } slab(p, -11, -8, 4, 9, S, 3); slab(p, 7, -8, 4, 9, S, 2); p.part(q => { q.disc(0, -9, 7.4, 7.6, R.black[0]); each(q, -7, -9, 14, 10, () => R.black[0]); }); p.disc(0, -2, 6.4, 3, R.fire[1]).disc(0, -2, 4.6, 2, R.fire[2]); flame(p, -3, 0, 2.6, 8, 1); flame(p, 3, 0, 2.6, 9, 3); flame(p, 0, 0, 3.4, 12, 0); p.rect(-6, 0, 12, 1, D[2]).rect(-4, -1, 5, 1, D[3]); moss(p, -14, -5, 5, 2);
  };
  const logs = (p, y = 0) => { p.cap(-9, y - 1, 5, y - 4, 1.9, 1.7, R.bark).cap(9, y - 1, -5, y - 4, 1.9, 1.7, R.bark); p.ell(-9, y - 1, 1.5, 1.8, W, { b: .1 }).ell(9, y - 1, 1.5, 1.8, W, { b: .1 }); };
  const ring = (p, y = 0) => { for (const [x, v, w] of [[-12, -3, 5], [7, -3, 5], [-11, 0, 5], [-6, 1, 5], [0, 1, 6], [6, 0, 5]]) slab(p, x, y + v - 1, w, 3, S, 2, 1); };
  const cookpot = p => {
    p.cap(-12, 1, 0, -29, 1.3, 1.2, W).cap(12, 1, 0, -29, 1.3, 1.2, D).cap(-2, -29, 2, -31, 1.2, 1.1, W); logs(p, 0); flame(p, -4, -1, 2.8, 8, 2); flame(p, 4, -1, 2.8, 8, 0); flame(p, 0, -1, 3.4, 9, 1); p.rect(0, -27, 1, 9, I[1]); ring(p, 0);
    p.part(q => { q.ell(0, -12, 8.4, 6.6, I, { b: -.05 }); q.disc(0, -17, 7.6, 2.6, I[3]).disc(0, -16.6, 6.4, 1.9, R.orange[2]); q.rect(-4, -18, 3, 1, R.orange[4]).rect(2, -17, 2, 1, L[3]).rect(-1, -17, 2, 1, R.red[3]); q.rect(-9, -15, 2, 3, I[3]).rect(8, -15, 2, 3, I[1]); }); p.line(-7, -16, -1, -24, I[1]).line(7, -16, 1, -24, I[1]); p.cap(4, -18, 8, -25, .8, .8, W);
    p.dot(-2, -21, R.white[3]).dot(-3, -24, R.white[3]).dot(1, -23, R.white[2]);
  };
  const campfire = (p, f) => { const t = f * Math.PI / 2; logs(p, 0); flame(p, -4, -1, 3, 10 + (f % 2) * 2, t); flame(p, 4, -1, 3, 11 - (f % 2) * 2, t + 2); flame(p, 0, -1, 4.4, 17 + (f % 3), t + 1); ring(p, 0); for (let i = 0; i < 3; i++) p.dot(Math.round(Math.sin(t + i * 2) * 5), -16 - (f * 3 + i * 4) % 10, R.fire[3]); };
  const torch = (p, f) => { const t = f * Math.PI / 2; slab(p, -2, -16, 3, 17, D, 2); each(p, -3, -19, 5, 4, (i, j) => I[j === 0 ? 3 : i === 0 ? 3 : i === 4 ? 1 : 2]); flame(p, -1, -18, 3.2, 10 + f % 2, t); };

  /* ---- the big ones ---- */
  const minemouth = p => {
    /* a heap of boulders */
    const lump = (x, y, a, h, c = R.stone) => p.part(q => { const P0 = [[x - a, y], [x - a * .94, y - h * .5], [x - a * .5, y - h * .93], [x + a * .2, y - h], [x + a * .74, y - h * .7], [x + a, y - h * .24], [x + a * .9, y]]; q.poly(P0, c, .5); q.poly([P0[1], P0[2], P0[3], [x + a * .3, y - h * .62], [x - a * .34, y - h * .52]], c, .7); q.poly([P0[3], P0[4], P0[5], P0[6], [x + a * .42, y], [x + a * .3, y - h * .62]], c, .3); q.line(x - a * .34, y - h * .52, x - a * .5, y - h * .22, c[1]); q.line(P0[2][0] + 1, P0[2][1], P0[3][0] - 1, P0[3][1], c[4]); });
    for (const [x, y, a, h] of [[-4, -30, 20, 30], [16, -28, 18, 26], [-24, -22, 17, 26], [32, -18, 13, 22], [-34, -6, 12, 22], [37, -2, 9, 18], [-36, 0, 9, 13], [30, 0, 9, 15], [-27, 0, 8, 12]]) lump(x, y, a, h); moss(p, -18, -53, 16, 2); moss(p, 14, -50, 10, 5); moss(p, -38, -23, 9, 3);
    p.part(q => { each(q, -18, -36, 36, 36, (i, j) => { const d = Math.min(i, 35 - i); return j < 3 && d < 3 - j ? 0 : R.black[d > 7 && j > 8 ? 0 : 1]; }); }); each(p, -17, -6, 34, 6, (i, j) => (i + j * 2) % 9 < 2 ? R.soil[1] : R.soil[0]);
    for (const [y, c] of [[-4, 3], [-1, 3]]) each(p, -12 - (y + 4), y, 24 + (y + 4) * 2, 2, (i, j) => W[j ? 0 : c - 1]); p.line(-6, -10, -9, 1, I[3]).line(-5, -10, -8, 1, I[1]).line(5, -10, 8, 1, I[3]).line(6, -10, 9, 1, I[1]);
    /* props and a beam, a lamp, and a word of advice */
    p.part(q => { slab(q, -22, -36, 6, 37, W, 2); slab(q, 16, -36, 6, 37, W, 2); for (const x of [-21, 17]) for (const y of [-28, -19, -9]) q.rect(x + 1, y, 2, 4, W[1]); }); p.part(q => { slab(q, -26, -42, 52, 7, W, 2, 1); q.rect(-22, -39, 12, 1, W[1]).rect(-4, -38, 9, 1, W[1]).rect(12, -39, 9, 1, W[1]); for (const x of [-20, 19]) nail(q, x, -40); });
    p.rect(-1, -35, 1, 3, I[2]); p.part(q => { each(q, -4, -32, 7, 8, (i, j) => j === 0 || j === 7 ? I[2] : i === 0 || i === 6 ? I[1] : R.fire[j > 2 && i > 1 && i < 5 ? 4 : 3]); }); p.part(q => { slab(q, -12, -52, 24, 9, W, 3, 1); each(q, -9, -50, 17, 5, (i, j) => '# # ## # ##  ## \n### #  # # # #  \n# # ## # # # ## '.split('\n')[j >> 1 > 2 ? 2 : j >> 1]?.[i] === '#' && j % 2 === 0 ? W[0] : 0); });
    /* a tub of ore that somebody meant to come back for */
    p.part(q => { q.ell(31, -14, 4, 3, S).ell(35, -15, 3.4, 3, R.copper).ell(27, -14, 3, 2.6, R.copper); each(q, 23, -13, 17, 10, (i, j) => { const e = j >> 2; return i < e || i > 16 - e ? 0 : lim(I, j === 0 ? 4 : j === 4 ? 1 : i < 4 ? 3 : i > 12 ? 1 : 2); }); for (const x of [27, 36]) { q.disc(x, -1, 3, 3, I[0]).disc(x, -1, 1.4, 1.4, I[3]); } }); tuft(p, -40, 2); tuft(p, -28, 2, 1); tuft(p, 42, 2);
  };
  const crypt = p => {
    p.part(q => wall(q, -32, -42, 64, 42, { s: 11, bw: 10, bh: 6, d: 1 })); for (const x of [-34, -17, 10, 27]) p.part(q => { each(q, x, -40, 7, 36, (i) => S[[4, 3, 3, 2, 3, 2, 1][i]]); slab(q, x - 1, -44, 9, 4, S, 2); slab(q, x - 1, -4, 9, 5, S, 2); });
    p.part(q => { q.poly([[-40, -43], [40, -43], [0, -68]], S, (x, y) => .68 - (x > 20 ? .2 : 0)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.line(s * 40, -43 - k, 0, -68 - k, S[k === 2 ? 4 : s < 0 ? 3 : 2]); slab(q, -41, -45, 82, 4, S, 2); q.disc(0, -53, 8, 7, S[1]); }); p.part(q => { q.ell(0, -54, 5.4, 5, R.bone); q.rect(-3, -50, 6, 3, R.bone[2]); }); p.rect(-3, -55, 2, 3, INK).rect(1, -55, 2, 3, INK).rect(-1, -51, 1, 1, INK).rect(-2, -49, 1, 2, R.bone[0]).rect(0, -49, 1, 2, R.bone[0]).rect(2, -49, 1, 2, R.bone[0]);
    p.part(q => { q.disc(0, -28, 10, 9, R.black[0]); each(q, -10, -28, 20, 28, (i, j) => R.black[j > 20 ? 1 : 0]); }); for (let i = 0; i < 3; i++) slab(p, -12 - i * 2, -3 + i * 2, 24 + i * 4, 3, S, 2); for (const s of [-1, 1]) { const x = s * 14 - 2; p.rect(x + 1, -26, 2, 5, D[2]); flame(p, x + 1.5, -25, 2, 6, s); }
    moss(p, -36, -45, 18, 2); moss(p, 16, -45, 14, 6); moss(p, -30, -4, 10, 4); for (let j = 0; j < 30; j++) { const x = 29 + Math.round(Math.sin(j * .4) * 3); p.dot(x, -43 + j, R.leafD[1]); if (j % 3 === 0) p.grid(x - 1, -43 + j, ['cb.', 'bba', '.a.'], { a: R.leafD[1], b: R.leafD[2], c: R.leafD[3] }); } tuft(p, -34, 2); tuft(p, 35, 2, 1);
  };

  /* ---- market ---- */
  const wheel = (p, x, y, r) => p.part(q => { q.disc(x, y, r, r, D[1]).disc(x, y, r - 1.2, r - 1.2, W[3]).disc(x, y, r - 2.4, r - 2.4, D[0]); q.line(x - r + 2, y, x + r - 3, y, W[2]).line(x, y - r + 2, x, y + r - 3, W[2]).line(x - r * .6, y - r * .6, x + r * .5, y + r * .5, W[2]).line(x - r * .6, y + r * .5, x + r * .5, y - r * .6, W[2]); q.disc(x, y, 1.9, 1.9, I[3]); });
  const cart = p => {
    wheel(p, 13, -6, 6.5); p.cap(18, -13, 27, -7, 1.3, 1.1, W).cap(26, -7, 26, 0, 1, 1, D); p.part(q => { q.ell(-12, -21, 6, 5, R.sandstone); q.rect(-13, -27, 3, 2, R.sandstone[3]); }); heap(p, -6, 18, -20, 'gourd'); heap(p, -3, 12, -24, 'cabbage'); p.part(q => { planks(q, -19, -18, 38, 9, W, 5, 3); for (const x of [-19, -6, 6, 16]) slab(q, x, -19, 3, 11, W, 3); }); wheel(p, -9, -6, 7);
  };
  const awning = (p, C, N) => p.part(q => {
    for (let y = -46; y < -30; y++) { const h = Math.round(23 + (y + 46) * .42); for (let x = -h; x < h; x++) { const k = Math.floor((x + h) / (2 * h) * 9), t = (x + h) / (2 * h); q.dot(x, y, lim(k % 2 ? N : C, (k % 2 ? 3 : 2) + (y < -44 ? 1 : 0) - (t > .8 ? 1 : 0))); } } for (let k = 0; k < 9; k++) { const x0 = -30 + k * 60 / 9, M = k % 2 ? N : C; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if (!(j > 2 && (i < j - 2 || i > 8 - j))) q.dot(Math.round(x0 + i), -30 + j, lim(M, (k % 2 ? 2 : 1) + (j === 0 ? 1 : 0))); } slab(q, -23, -48, 46, 3, W, 2);
  });
  const stall = (p, red) => {
    slab(p, -26, -44, 3, 45, W, 2); slab(p, 23, -44, 3, 45, W, 1); each(p, -23, -32, 46, 16, () => D[0]);
    if (red) { /* ironmongery */
      for (const [x, m] of [[-17, R.steel], [13, R.copper]]) { p.part(q => q.ell(x, -23, 4.6, 5, m)); p.rect(x - 3, -22, 7, 2, INK).rect(x, -24, 1, 6, m[3]); } p.part(q => { q.poly([[-8, -28], [0, -28], [0, -21], [-4, -17], [-8, -21]], R.blue, .6); q.rect(-5, -27, 2, 8, R.cream[3]).rect(-8, -25, 8, 2, R.cream[3]); }); for (const x of [4, 8]) { p.rect(x, -29, 2, 9, (i) => R.steel[i ? 2 : 4]).rect(x - 1, -20, 4, 1, G[3]).rect(x, -19, 2, 3, R.leather[1]); }
    } else { for (const [x, c] of [[-19, 'garlic'], [-14, 'red'], [18, 'garlic']]) { p.rect(x, -31, 1, 3, R.sandstone[2]); for (let j = 0; j < 3; j++) p.ell(x + .5, -27 + j * 3, 2, 1.8, c === 'red' ? R.red : R.bone); } p.part(q => { slab(q, -6, -31, 14, 8, W, 3, 1); q.rect(-4, -29, 4, 1, W[0]).rect(2, -29, 4, 1, W[0]).rect(-4, -26, 9, 1, W[0]); }); }
    planks(p, -28, -17, 56, 4, W, 4, 1, 3); p.part(q => { boards(q, -27, -13, 54, 14, W, 7, 2); slab(q, -27, -2, 54, 3, D, 1); });
    if (red) { p.part(q => q.ell(-20, -19, 4, 2.6, R.steel)); p.part(q => { slab(q, -12, -20, 9, 4, R.leather, 2, 1); q.rect(-8, -20, 1, 4, G[3]); }); for (const [x, c] of [[2, 'red'], [7, 'blue'], [12, 'green']]) p.part(q => { q.ell(x, -19, 2.6, 2.8, R[c]); q.rect(x - 1, -23, 2, 2, R.ice[3]).rect(x - 1, -24, 2, 1, W[2]); }); p.part(q => slab(q, 17, -20, 7, 4, R.purple, 2, 1)); }
    else for (const [x, k] of [[-27, 'apple'], [-13, 'cabbage'], [1, 'onion'], [14, 'plum']]) { heap(p, x, x + 13, -18, k); p.part(q => slab(q, x, -17, 13, 5, W, 3, 1)); }
    awning(p, red ? R.red : R.blue, red ? R.cream : R.white); tuft(p, -28, 2); tuft(p, 27, 2, 1);
  };

  /* ---- by the water, in the caves and the beds ---- */
  const boat = p => {
    p.part(q => { for (let x = -33; x < 34; x++) { const u = Math.abs(x) / 34, t = -13 - Math.round(u ** 3 * 5), b = -Math.round(u ** 4 * 11), m = -13 + Math.round((1 - u * u) * 4); for (let y = t; y < b; y++) q.dot(x, y, y < m ? (y === t ? W[4] : D[y - t < 3 ? 0 : 1]) : lim(W, y === m ? 4 : (y - m) % 4 === 3 ? 0 : (x > 16 ? 1 : 2) + ((y - m) % 4 === 0 ? 1 : 0))); } });
    for (const x of [-16, 8]) { slab(p, x, -13, 8, 3, W, 3); } p.line(-24, -17, 6, -8, W[4]).line(-24, -16, 6, -7, W[2]); p.part(q => q.poly([[4, -9], [13, -7], [14, -4], [5, -6]], W, .8)); p.part(q => { q.disc(24, -14, 4, 2.4, R.sandstone[2]).disc(24, -14, 2, 1, R.sandstone[0]); });
  };
  const bones = (p, v) => { if (v) { p.cap(-9, -1, 7, -3, 1.1, 1.1, R.bone).ell(-9.6, -2.6, 1.7, 1.6, R.bone).ell(-9.4, .2, 1.7, 1.6, R.bone).ell(8, -4.4, 1.7, 1.6, R.bone).ell(8, -1.6, 1.7, 1.6, R.bone); p.cap(-3, 1, 5, 2, .9, .9, R.bone); return; } p.cap(-10, -2, 2, -4, 1, 1, R.bone); for (let i = 0; i < 4; i++) p.line(-8 + i * 3, -7 + (i === 0 ? 2 : 0), -7 + i * 3, -1, R.bone[i % 2 ? 2 : 3]); p.part(q => { q.ell(7, -5, 5, 4.6, R.bone); q.rect(5, -2, 6, 3, R.bone[3]); }); p.rect(5, -6, 2, 3, INK).rect(9, -6, 2, 3, INK).rect(7, -2, 1, 2, R.bone[0]).rect(9, -2, 1, 2, R.bone[0]); };
  const reeds = (p, v) => { for (let i = 0; i < 9; i++) { const x = -8 + i * 2, h = 9 + hs(i, 2, v) * 12, b = (hs(i, 5, v) - .5) * 5; p.line(x * .7, 0, x + b * .4, -h * .6, R.bog[1 + i % 3]).line(x + b * .4, -h * .6, x + b, -h, R.bog[2 + i % 2]); if ((i + v) % 3 === 0) { p.part(q => slab(q, Math.round(x + b) - 1, -h - 6, 3, 6, R.brown, 2, 1)); p.dot(Math.round(x + b), -h - 7, R.bog[3]); } } for (const x of [-7, -2, 4]) p.line(x, 0, x - 3, -5, L[2]).line(x + 1, 0, x + 4, -6, L[3]); };
  const crystal = (p, C) => { for (const [x, h, w, t] of [[-8, 11, 2.8, -3], [8, 13, 3, 3], [-4, 19, 3.4, -2], [4, 21, 3.6, 2], [0, 28, 4.4, 0], [-10, 5, 2, -1], [10, 6, 2, 1]]) p.part(q => { q.poly([[x - w, 0], [x + t - w, -h + w], [x + t, -h], [x + t + w, -h + w], [x + w, 0]], C, (a, b) => { const m = x + t * (-b / h); return a < m - w * .3 ? .9 : a < m + w * .35 ? .66 : .32; }); q.dot(x + t, -h + 2, C[4]); }); slab(p, -9, -2, 7, 4, S, 2, 1); slab(p, 2, -1, 8, 3, S, 2, 1); };
  const ladder = p => { p.disc(0, -5, 12, 8, S[1]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; slab(p, Math.round(Math.cos(a) * 10.4) - 3, Math.round(-5 + Math.sin(a) * 6.8) - 2, 6, 4, S, i % 3 === 1 ? 3 : 2, 1); } p.part(q => q.disc(0, -5, 8.4, 5.4, R.black[0])); for (const x of [-5, 4]) slab(p, x, -19, 2, 15, W, x < 0 ? 3 : 2); for (let i = 0; i < 4; i++) p.rect(-3, -17 + i * 4, 7, 2, (a, b) => W[b ? 1 : 4]); };
  const ladderUp = p => { for (const x of [-7, 5]) slab(p, x, -38, 3, 39, W, x < 0 ? 3 : 2); for (let i = 0; i < 8; i++) p.rect(-4, -36 + i * 5, 9, 2, (a, b) => W[b ? 1 : 4]); for (const y of [-34, -19, -4]) { nail(p, -6, y); nail(p, 6, y); } };
  const flowerbed = (p, v) => { const C = [['red', 'yellow', 'white', 'purple'], ['pink', 'white', 'blue', 'yellow'], ['orange', 'purple', 'cream', 'red']][v]; slab(p, -16, -11, 32, 6, S, 2, 1); p.rect(-14, -10, 28, 5, R.soil[0]); for (let i = 0; i < 10; i++) { const x = -12 + i * 2.7, y = -8 + (i % 2) * 2; p.line(x, y, x, y - 4, L[1]); p.dot(x - 1, y - 2, L[2]).dot(x + 1, y - 1, L[3]).dot(x - 1, y, L[2]).dot(x + 1, y, L[2]); } for (let i = 0; i < 10; i++) { const x = Math.round(-12 + i * 2.7), y = -8 + (i % 2) * 2; bloom(p, x, y - 5 - (i % 3 === 0 ? 2 : 0), C[i % 4]); } p.part(q => { each(q, -16, -5, 32, 6, (i, j) => (i === 0 || i === 31) && j === 5 ? 0 : stone(i, j, { s: 13, bw: 8, bh: 6, d: i > 28 ? 1 : 0 })); }); };
  /* what the goblins took from Hearthmoor this week */
  const swagline = p => {
    for (const x of [-39, 37]) { slab(p, x, -44, 3, 45, W, 2); slab(p, x - 3, -42, 9, 2, W, 3); tuft(p, x + 1, 2); } p.line(-38, -41, 0, -37, R.cream[2]).line(0, -37, 38, -41, R.cream[2]); const peg = (x, y) => p.rect(x, y - 2, 2, 4, (i) => W[i ? 2 : 4]);
    p.part(q => { q.poly([[-34, -39], [-16, -38], [-15, -30], [-13, -21], [-22, -21], [-25, -28], [-28, -21], [-37, -21], [-35, -30]], R.white, (x) => x > -19 ? .5 : .7); q.rect(-34, -39, 18, 2, R.pink[3]); for (const [x, y] of [[-31, -33], [-26, -35], [-20, -33], [-33, -27], [-18, -27], [-24, -31]]) q.grid(x - 1, y - 1, ['r.r', 'rrr', '.r.'], { r: R.red[3] }); q.rect(-37, -22, 9, 2, R.pink[3]).rect(-22, -22, 9, 2, R.pink[3]); });
    p.part(q => { for (let j = 0; j < 9; j++) q.rect(-9, -38 + j * 2, 5, 2, (j % 2 ? R.cream : R.blue)[3 - (j % 2 ? 0 : 1)]); q.rect(-9, -20, 9, 4, R.blue[2]).rect(-1, -20, 2, 4, R.cream[3]); }); p.part(q => { q.poly([[4, -37], [16, -38], [18, -12], [2, -12]], R.cream, (x) => x > 13 ? .5 : .7); q.poly([[4, -37], [-1, -29], [2, -26], [5, -30]], R.cream, .9).poly([[16, -38], [21, -30], [18, -26], [15, -30]], R.cream, .5); q.rect(9, -36, 1, 9, R.cream[1]); q.rect(3, -15, 15, 2, R.red[3]); }); p.part(q => q.rect(24, -40, 12, 12, (i, j) => ((i >> 2) + (j >> 2)) % 2 ? R.red[2] : R.cream[4])); for (const [x, y] of [[-33, -39], [-18, -38], [-8, -38], [5, -37], [14, -38], [25, -39], [33, -40]]) peg(x, y);
  };
  /* fences join up with the next post: k is h (along) or v (away) */
  const fencePost = (p, x, y) => { slab(p, x - 2, y - 16, 5, 17, W, 2, 1); p.rect(x - 1, y - 16, 3, 2, W[4]).rect(x, y - 11, 1, 4, W[1]).rect(x - 1, y - 3, 1, 2, W[1]); };
  const fence = (p, k) => { if (k === 'h') { for (const y of [-12, -6]) each(p, -8, y, 16, 3, (i, j) => W[j === 0 ? 4 : j === 2 ? 1 : 2]); fencePost(p, 0, 0); } else { each(p, -1, -15, 3, 17, (i, j) => W[i === 0 ? 3 : i === 2 ? 1 : 2]); fencePost(p, 0, 0); } };

  /* ---- machines: st 0 empty, 1 at work, 2 ready ---- */
  const steam = (p, x, y, f) => { for (let i = 0; i < 3; i++) { const t = (f + i * 1.4) % 4; p.disc(x + Math.sin(f + i * 2) * 2, y - t * 2.4 - i, 1.6 + (i % 2) * .6, 1.6, R.white[i % 2 ? 3 : 4]); } };
  const MACHINES = {
    cask: [32, 34, 16, 29, (p, st, f) => {
      if (st === 1) steam(p, 1, -24, f); p.part(q => { for (const x of [-9, 9]) q.poly([[x - 4, 0], [x - 3, -5], [x + 3, -5], [x + 4, 0]], D, .5); slab(q, -11, -3, 22, 3, D, 2); });
      p.part(q => { q.disc(0, -15, 10.4, 9.4, W[1]).disc(0, -13, 10.6, 10, W[2]); }); p.part(q => { q.disc(0, -12.4, 10, 9.6, W[3]); q.disc(0, -12.4, 9, 8.6, W[2]); for (let i = -8; i < 9; i++) for (let j = -8; j < 9; j++) { const r2 = Math.hypot(i / 9, j / 8.6); if (r2 > .96) continue; const u = (i + 40) % 5; if (u === 0) q.dot(i, -12 + j, W[1]); else if (u === 1) q.dot(i, -12 + j, W[3]); } for (let a = 0; a < 48; a++) { const t = a / 48 * TAU; q.dot(Math.round(Math.cos(t) * 9), Math.round(-12.6 + Math.sin(t) * 8.6), I[t > 2.4 && t < 5.2 ? 4 : 2]); q.dot(Math.round(Math.cos(t) * 8), Math.round(-12.6 + Math.sin(t) * 7.6), I[1]); } q.rect(-6, -14, 12, 2, W[3]).rect(-6, -12, 12, 1, W[1]); });
      slab(p, -1, -25, 4, 3, D, 3); p.part(q => { slab(q, -2, -9, 4, 4, G, 2); q.rect(-1, -5, 2, 2, G[1]); }); if (st === 2) p.rect(0, -3, 1, 2, R.red[3]).dot(0, 0, R.red[3]);
    }],
    crock: [28, 32, 14, 28, (p, st, f) => {
      const u = st === 1 ? f % 2 : 0; if (st === 1) { p.dot(-7, -19 - f, R.white[3]).dot(7, -21 + f % 2, R.white[4]).dot(5, -24 - f % 3, R.white[3]); }
      p.part(q => { q.ell(0, -8.6, 9.6, 8.6, R.tileR); q.ell(0, -3, 7.4, 3.4, R.tileR, { b: -.1 }); }); each(p, -9, -10, 18, 4, (i, j) => (i === 0 || i === 17) ? 0 : j === 0 || j === 3 ? R.cream[i > 12 ? 1 : 2] : (i + (j > 1 ? 2 : 0)) % 4 < 2 ? R.cream[i > 12 ? 2 : 4] : R.blue[i > 12 ? 1 : 2]); slab(p, -7, -18, 14, 3, R.tileR, 2, 1);
      p.part(q => { q.poly([[-8, -15 - u], [-7, -19 - u], [7, -19 - u], [8, -15 - u], [5, -16 - u], [2, -14 - u], [-1, -16 - u], [-4, -14 - u]], R.cream, (x) => x > 4 ? .5 : .74); }); p.rect(-7, -19 - u, 14, 1, R.cream[4]); p.part(q => q.ell(0, -21.4 - u, 4.6, 3, S)); p.rect(-7, -17, 14, 1, R.red[2]).dot(7, -16, R.red[3]).dot(8, -15, R.red[2]);
    }],
    hive: [30, 40, 15, 35, (p, st) => {
      slab(p, -10, -9, 20, 3, W, 2); for (const x of [-9, 6]) slab(p, x, -6, 3, 7, W, x < 0 ? 2 : 1); p.line(-6, -6, 5, 0, W[1]).line(5, -6, -6, 0, W[2]);
      p.part(q => { for (const [y, w] of [[-9, 9], [-12, 9.6], [-15, 9.2], [-18, 8], [-21, 6.4], [-24, 4.2]]) for (let j = 0; j < 4; j++) for (let i = -Math.round(w); i < Math.round(w); i++) { if ((j === 0 || j === 3) && (i === -Math.round(w) || i === Math.round(w) - 1)) continue; const t = (i + w) / (2 * w); q.dot(i, y - 3 + j, lim(R.thatch, (j === 0 ? 4 : j === 3 ? 1 : 3) - (t > .76 ? 1 : 0) - ((i + y + 60) % 4 === 0 && j < 3 ? 1 : 0))); } }); slab(p, -2, -29, 4, 3, R.thatch, 2, 1); p.part(q => { q.disc(0, -11, 3.4, 3, R.thatch[1]); q.disc(0, -11, 2.4, 2.2, R.black[0]); });
      const bee = (x, y, l) => p.grid(x, y, l ? ['.ww.', 'ykyk', '.kyk'] : ['.ww.', 'kyky', 'kyk.'], { w: R.ice[3], y: R.yellow[3], k: INK }); if (st) { bee(-13, -24, 0); bee(8, -19, 1); } if (st === 2) { p.part(q => { q.cap(2, -11, 3, -5, 1.6, 1.2, R.yellow); q.ell(3, -5, 1.8, 1.8, R.yellow); }); bee(-12, -14, 1); }
    }],
    smoker: [42, 62, 21, 56, (p, st, f) => {
      p.part(q => { wall(q, 5, -52, 7, 16, { s: 4, bw: 5, bh: 4 }); slab(q, 4, -54, 9, 3, S, 2); }); p.part(q => wall(q, -14, -13, 28, 14, { s: 5 })); p.part(q => boards(q, -13, -33, 26, 20, W, 5, 7));
      p.part(q => { for (let y = -33; y < -24; y++) q.rect(-7, y + 4, 14, 1, R.black[0]); each(q, -7, -30, 14, 16, () => R.black[0]); for (const [a, b, c, d] of [[-8, -31, 16, 2], [-8, -31, 2, 18], [6, -31, 2, 18]]) slab(q, a, b, c, d, W, 3); }); for (const [x, y] of [[-4, 0], [0, 1], [4, 0]]) { p.rect(x, -29, 1, 4, R.thatch[2]); p.part(q => { q.ell(x + .5, -21.6 + y, 2, 3.6, st ? R.brown : R.blue); q.poly([[x - 1, -17 + y], [x + 2, -17 + y], [x + 3, -15 + y], [x - 2, -15 + y]], st ? R.brown : R.blue, .6); }); p.dot(x + 1, -24 + y, INK); }
      p.part(q => { q.poly([[-19, -30], [0, -47], [19, -30], [15, -28], [0, -41], [-15, -28]], R.tileR, (x, y) => (Math.floor((x + 60) / 4) % 2 ? .5 : .68) - (x > 0 ? .14 : 0)); q.line(-19, -30, 0, -47, R.tileR[4]); }); p.poly([[-14, -30], [0, -41], [14, -30]], W, (x) => x > 0 ? .3 : .5); slab(p, -2, -37, 4, 4, D, 1);
      p.part(q => { q.disc(0, -4, 6, 5.4, R.black[0]); each(q, -6, -4, 12, 5, () => R.black[0]); }); if (st === 1) { p.disc(0, -1, 5, 2, R.fire[1]); flame(p, -2, 0, 2.4, 6, f * 1.6); flame(p, 2, 0, 2.4, 6, f * 1.6 + 2); } else p.cap(-4, -1, 3, -2, 1.3, 1.2, R.bark).cap(-2, -2, 4, -1, 1.2, 1.2, R.bark); moss(p, -14, -4, 5, 3);
    }],
    loom: [44, 48, 22, 43, (p, st, f) => {
      slab(p, -17, -38, 4, 39, W, 2); slab(p, 13, -38, 4, 39, W, 1); slab(p, -20, -2, 9, 3, D, 2, 1); slab(p, 11, -2, 9, 3, D, 2, 1); each(p, -12, -33, 24, 24, (i, j) => i % 2 ? R.cream[2] : D[0]); if (st) { const h = st === 2 ? 21 : 13; p.part(q => each(q, -12, -9 - h, 24, h, (i, j) => { const k = (h - j) % 8; return k === 2 || k === 3 ? R.red[(i >> 1) % 2 ? 3 : 2] : k === 6 ? R.blue[(i >> 1) % 2 ? 3 : 2] : R.cream[(i + j) % 3 ? 4 : 3]; })); if (st === 1) p.part(q => { const x = -9 + f * 5; q.poly([[x - 4, -24], [x - 1, -26], [x + 3, -26], [x + 6, -24], [x + 3, -22], [x - 1, -22]], W, .8); q.rect(x, -25, 2, 2, R.red[2]); }); }
      p.part(q => { slab(q, -19, -42, 38, 5, W, 2, 1); q.ell(-19, -40, 2, 2.6, W).ell(19, -40, 2, 2.6, W); }); p.part(q => slab(q, -19, -10, 38, 5, W, 2, 1)); p.part(q => slab(q, -14, -29, 28, 2, W, 3)); p.part(q => { q.ell(19, -4, 4, 3.6, R.red); q.line(16, -5, 21, -2, R.red[4]).line(17, -6, 22, -4, R.red[1]); });
    }],
    press: [36, 46, 18, 41, (p, st) => {
      const y = st === 1 ? -19 : -24; slab(p, -14, -34, 5, 35, W, 2); slab(p, 9, -34, 5, 35, W, 1); each(p, -2, -40, 5, 40 + y, (i, j) => I[((j + i) % 3 === 0 ? 1 : 3) - (i > 3 ? 1 : 0)]); p.part(q => { slab(q, -16, -38, 32, 6, W, 2, 1); nail(q, -13, -36); nail(q, 11, -36); }); p.part(q => { q.cap(-10, -43, 10, -43, 1.6, 1.6, D); q.ell(-11, -43, 2, 2.2, R.red).ell(11, -43, 2, 2.2, R.red); q.rect(-2, -43, 5, 3, I[2]); });
      p.part(q => { slab(q, -17, -5, 34, 6, W, 2, 1); q.rect(-12, -2, 9, 1, W[1]).rect(2, -2, 10, 1, W[1]); }); if (st) p.part(q => { drum(q, 0, -14, 8, 2.6, 7, (x, v) => lim(R.yellow, v === 0 ? 4 : (x < -4 ? 3 : x > 4 ? 1 : 2) + (v === 6 ? -1 : 0))); q.disc(0, -14, 8, 2.8, R.yellow[4]); q.rect(-4, -14, 2, 1, R.yellow[2]).rect(2, -15, 2, 1, R.yellow[2]).rect(-2, -8, 2, 2, R.yellow[1]).rect(3, -9, 2, 1, R.yellow[1]); }); else p.disc(0, -6, 7, 1.8, D[0]); p.part(q => slab(q, -9, y, 18, 4, W, 3, 1));
    }]
  };
  const art = {
    swagline: [92, 62, 46, 55, swagline], well: [44, 58, 22, 50, well], fountain: [70, 70, 35, 58, fountain], crate: [24, 30, 12, 26, crate, 4], barrel: [22, 28, 11, 24, (p, v) => tub(p, 0, 0, 7, 18, v ? 'water' : 0), 2], sack: [22, 24, 11, 20, sack, 2], hay: [36, 28, 18, 24, hay], bin: [34, 30, 17, 25, bin], board: [46, 48, 23, 43, board], sign: [28, 32, 13, 27, sign, 3], lamp: [22, 48, 10, 42, lamp, 2],
    gravestone0: [24, 26, 11, 22, (p, v) => grave(p, 0, v), 3], gravestone1: [22, 30, 10, 25, (p, v) => grave(p, 1, v), 3], gravestone2: [26, 22, 11, 18, (p, v) => grave(p, 2, v), 3], column: [30, 42, 13, 37, column, 2], statue: [38, 76, 19, 70, statue], waystone: [34, 46, 16, 41, waystone], tent: [62, 50, 31, 45, p => tent(p, 0)], tentG: [62, 52, 31, 47, p => tent(p, 1)], anvil: [32, 28, 16, 24, anvil], furnace: [38, 52, 19, 47, furnace], cookpot: [32, 40, 16, 35, cookpot],
    chest: [28, 28, 14, 24, p => chest(p, 0)], chestOpen: [28, 32, 14, 28, p => chest(p, 1)], minemouth: [96, 72, 48, 65, minemouth], crypt: [88, 84, 44, 76, crypt], banner: [26, 52, 12, 48, banner], cart: [56, 40, 25, 36, cart], stall: [66, 58, 33, 52, p => stall(p, 0)], stallR: [66, 58, 33, 52, p => stall(p, 1)], boat: [72, 30, 36, 24, boat], bones: [28, 18, 13, 13, bones, 2], reeds: [26, 34, 13, 30, reeds, 3],
    crystal: [32, 36, 16, 32, p => crystal(p, R.ice)], crystalP: [32, 36, 16, 32, p => crystal(p, R.purple)], ladder: [32, 32, 16, 25, ladder], ladderUp: [24, 46, 11, 42, ladderUp], flowerbed: [40, 30, 20, 25, flowerbed, 3],
    sprinkler2: [36, 40, 18, 35, p => { drum(p, 0, -8, 13, 4.4, 6, (x, v) => v === 0 ? S[4] : stone(x, v - 1, { s: 5, bw: 7, bh: 5, d: shady(x, 13) })); p.disc(0, -8, 13, 4.6, S[4]).disc(0, -7.6, 10.6, 3.4, R.blue[2]); p.rect(-6, -8, 5, 1, R.ice[3]).rect(2, -7, 4, 1, R.blue[3]); p.part(q => { slab(q, -2, -24, 4, 16, R.copper, 2); q.ell(0, -23, 8, 3.4, R.copper); q.ell(0, -26.6, 3, 3, G); }); for (const s of [-1, 1]) for (const [a, b] of [[7, 12], [4, 6]]) for (let j = 0; j < 12; j++) p.dot(Math.round(s * lerp(a, b, (j / 11) ** .5)), -22 + j + (a < 5 ? 3 : 0), R.ice[j % 3 === 2 ? 2 : 4]); }],
    goldturnip: [32, 50, 16, 45, p => { slab(p, -11, -5, 22, 6, S, 2, 1); wall(p, -8, -14, 16, 9, { s: 8, bw: 8, bh: 5 }); slab(p, -9, -16, 18, 3, S, 2, 1); each(p, -5, -12, 10, 5, (i, j) => G[j === 0 || i === 0 ? 4 : j === 4 || i === 9 ? 1 : 2]); for (const [x, y] of [[-7, -38], [0, -42], [7, -37]]) p.part(q => { q.cap(0, -28, x * .8, y + 4, 1.4, 1.2, G); q.ell(x, y, 3, 3.4, G, { b: .05 }); }); p.part(q => q.ell(0, -24, 9.6, 8, G)); p.cap(0, -17, 0, -15, 1.6, 1, G); p.rect(-6, -28, 2, 4, G[4]).rect(-4, -29, 2, 1, R.white[4]); }]
  };
  for (const k in MACHINES) art['m_' + k] = [...MACHINES[k].slice(0, 4), p => MACHINES[k][4](p, k === 'hive' || k === 'loom' || k === 'press' ? 2 : 0, 0)];
  return Object.assign(art, { MACHINES, campfire, torch, fence, tiles, slab, wall, boards, planks, stone, each, tuft, bloom, moss, flame, nail });
})();
