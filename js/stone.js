'use strict';
/* Stonework in the flat look: the portal, the south gate with its towers, and the drawbridge. Painted once in whole pixels from the palette in pix.js, then kept.
   Every picture carries the point it stands on (ax, ay), like all other sprites. */
const STONE = (() => {
  const A = C4, hs = (x, y, s = 0) => hash2(x, y, s), made = {};
  class Slab {
    constructor(w, h) { this.w = w; this.h = h; this.c = mkCanvas(w, h); this.g = this.c.getContext('2d'); }
    r(x, y, w, h, col) { this.g.fillStyle = col; this.g.fillRect(x, y, w, h); return this; }
    p(x, y, col) { return this.r(x, y, 1, 1, col); }
    disc(cx, cy, rx, ry, col) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = (y + .5 - cy) / ry; if (Math.abs(t) >= 1) continue; const q = Math.round(rx * Math.sqrt(1 - t * t)); this.r(Math.round(cx - q), y, q * 2, 1, col); } return this; }
    /* one pixel of ink round everything drawn so far */
    ink() { const { w, h, g } = this, a = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) this.p(x, y, INKS); return this; }
    out(ax, ay) { this.c.ax = ax; this.c.ay = ay; return this.c; }
  }
  const once = (k, f) => made[k] || (made[k] = f());
  function blocks(d, x, y, w, h, seed, bw = 12, bh = 7) {
    const S = A.stone; d.r(x, y, w, h, S[1]);
    for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w + bw; i++) {
      const X = x + i * bw + (j % 2 ? bw >> 1 : 0) + Math.floor(hs(i, j, seed) * 3) - 1, a = Math.max(x, X), b = Math.min(x + w, X + bw - 1), H = Math.min(bh - 1, h - j * bh); if (b <= a || H <= 0) continue;
      const q = hs(i, j, seed + 5), c = q > .84 ? S[3] : q < .16 ? S[1] : S[2]; d.r(a, y + j * bh, b - a, H, c); if (c === S[1]) continue; d.r(a, y + j * bh, b - a, 1, S[3]); if (H > 4) d.r(a, y + j * bh + H - 1, b - a, 1, q > .84 ? S[2] : S[1]);
    }
  }
  function merlons(d, x, y, w) { const S = A.stone; for (let i = x; i < x + w; i += 12) { const W = Math.min(8, x + w - i); d.r(i, y, W, 8, S[2]).r(i, y, W, 2, S[3]).r(i + W - 1, y + 2, 1, 6, S[1]); } d.r(x, y + 8, w, 2, S[3]).r(x, y + 10, w, 2, S[0]); }

  /* a glow round the outline of a picture, strongest at the edge */
  const GLOW = [[1.3, .78], [2.3, .58], [3.7, .42], [5.6, .28], [7.8, .17], [10.2, .08]], halo = d => once('halo', () => {
    const { w, h } = d, f = mkCanvas(w, h).getContext('2d', { willReadFrequently: true }); f.drawImage(d.c, 0, 0); const m = f.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[(y * w + x) * 4 + 3] > 0, E = [], o = new Slab(w + 24, h + 20); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) E.push([x + 12, y + 12]);
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { if (on(x - 12, y - 12)) continue; let q = 999; for (const [a, b] of E) q = Math.min(q, (a - x) ** 2 + (b - y) ** 2); const z = GLOW.find(z => q < z[0] ** 2); if (z) o.p(x, y, `rgba(62,126,250,${z[1]})`); } return o.c;
  });
  /* the portal: an arch on a round step, and inside it a slow swirl in one blue. f turns it, 0 to 7 */
  const BLUE = ['#1b3f8f', '#2b62c9', '#4a8df0', '#9cc8ff'];
  const portal = f => once('portal' + f, () => {
    const d = new Slab(52, 60); d.disc(26, 52, 24, 6, A.stone[0]).disc(26, 51, 24, 6, A.stone[2]).disc(26, 50, 22, 5, A.stone[3]).disc(26, 50, 18, 3.6, A.stone[2]);
    for (let y = 8; y < 50; y++) for (let x = 10; x < 42; x++) { const dx = (x + .5 - 26) / 14, dy = (y + .5 - 27) / 20; if ((y > 27 ? Math.abs(dx) : Math.hypot(dx, dy)) >= 1) continue; const r = Math.hypot(dx, dy * .9), v = Math.sin(Math.atan2(dy * 1.2, dx) * 2 + r * 6.4 - f * Math.PI / 4); d.p(x, y, BLUE[r < .13 || v > .94 && r < .8 ? 3 : v > .1 ? 2 : v < -.9 && r > .5 ? 0 : 1]); }
    [[4, 44, 9, 8], [5, 36, 8, 8], [4, 28, 9, 8], [5, 20, 8, 8], [7, 13, 8, 8], [12, 6, 9, 8], [21, 3, 10, 8], [31, 6, 9, 8], [37, 13, 8, 8], [39, 20, 8, 8], [39, 28, 9, 8], [39, 36, 8, 8], [39, 44, 9, 8]].forEach(([x, y, w, h], i) => { d.r(x, y, w, h, A.stone[0]).r(x, y, w - 1, h - 1, A.stone[hs(i, 6, 6) > .5 ? 2 : 1]).r(x, y, w - 1, 1, A.stone[3]).r(x, y, 1, h - 1, A.stone[3]); if (i % 2) d.r(x + 3, y + 3, 2, 3, BLUE[2]).p(x + 3, y + 3, BLUE[3]); });
    d.r(24, 0, 4, 5, BLUE[1]).r(24, 0, 2, 3, BLUE[3]).p(27, 4, BLUE[0]); for (const x of [8, 42]) for (let i = 0; i < 3; i++) d.r(x - 3 + i * 3, 50 - (i % 2), 3, 3, A.leaf[1]).r(x - 3 + i * 3, 49 - (i % 2), 2, 1, A.leaf[2]); d.ink();
    const o = new Slab(76, 80); o.g.drawImage(halo(d), 0, 0); o.g.drawImage(d.c, 12, 12); return o.out(38, 66);
  });

  const tower = () => once('tower', () => {
    const d = new Slab(50, 122), S = A.stone, P = A.slate; blocks(d, 7, 54, 36, 64, 11, 11, 7); d.r(7, 54, 3, 64, S[3]).r(38, 54, 5, 64, S[1]); for (let j = 0; j < 9; j++) d.r(38, 60 + j * 7, 5, 1, S[0]); merlons(d, 4, 42, 42); d.r(4, 52, 42, 4, S[2]).r(4, 52, 42, 1, S[3]).r(4, 55, 42, 1, S[0]);
    for (const y of [66, 90]) d.r(23, y, 4, 11, A.night[0]).r(22, y + 4, 6, 3, A.night[0]).r(22, y - 1, 6, 1, S[3]);
    for (let j = 0; j < 34; j++) { const q = Math.round(1 + 21 * (j / 33) ** .9), row = Math.floor(j / 5), k = j % 5; for (let i = -q; i < q; i++) { const t = (i + q) / (2 * q), z = t < .28 ? 3 : t < .66 ? 2 : 1; d.p(25 + i, 11 + j, k === 4 ? P[t < .66 ? 1 : 0] : (i + 40 + (row % 2) * 3) % 6 === 5 && k > 1 ? P[z - 1] : P[z]); } }
    d.r(24, 2, 2, 10, A.gold[1]).p(24, 2, A.gold[3]).r(26, 3, 11, 6, A.red[1]).r(26, 3, 11, 1, A.red[2]); d.g.clearRect(35, 5, 2, 2); return d.ink().out(25, 118);
  });

  /* the gatehouse in two parts, so that whoever walks through is seen in the archway: the shade of the passage (its foot is drawn 58 pixels south of the line it is sorted by), then the front with the raised portcullis and the chains */
  const GW = 96, M = GW / 2, HALF = 27, arch = (y, r = HALF) => y < 52 ? Math.round(r * Math.sqrt(Math.max(0, 1 - ((52 - y) / 18.5) ** 2))) : r;
  const shade = () => once('shade', () => { const d = new Slab(GW, 88); for (let y = 34; y < 84; y++) { const q = arch(y); if (q > 0) d.r(M - q, y, q * 2, 1, `rgba(27,21,48,${y > 78 ? .3 : y > 71 ? .46 : y > 63 ? .62 : y > 54 ? .8 : .95})`); } return d.out(M, 26); });
  const gate = () => once('gate', () => {
    const d = new Slab(GW, 124), S = A.stone; merlons(d, 0, 6, GW); blocks(d, 0, 18, GW, 66, 21); d.r(0, 18, GW, 2, S[0]);
    for (let i = 0; i < 15; i++) { const a = Math.PI * i / 14, x = Math.round(M - Math.cos(a) * (HALF + 3)), y = Math.round(52 - Math.sin(a) * 21); d.r(x - 3, y - 3, 6, 6, S[0]).r(x - 3, y - 3, 5, 5, S[i % 2 ? 3 : 2]); } for (const x of [M - HALF - 6, M + HALF]) for (let j = 0; j < 5; j++) { const h = Math.min(7, 31 - j * 7); d.r(x, 53 + j * 7, 6, h, S[0]).r(x, 53 + j * 7, 5, h - 1, S[j % 2 ? 3 : 2]); }
    for (let y = 34; y < 84; y++) { const q = arch(y); if (q > 0) d.g.clearRect(M - q, y, q * 2, 1); }
    for (let i = 0; i < 9; i++) { const x = M - 25 + i * 6, t = 36 + Math.round(((x + 1 - M) / HALF) ** 2 * 11); d.r(x, t, 2, 54 - t, A.iron[1]).p(x, 54, A.iron[2]).r(x, t, 1, 54 - t, A.iron[2]); } d.r(M - 25, 45, 50, 2, A.iron[1]).r(M - 25, 45, 50, 1, A.iron[2]);
    d.r(M - 9, 13, 18, 17, A.red[1]).r(M - 9, 13, 18, 2, A.gold[2]).r(M - 9, 15, 2, 15, A.red[2]).r(M + 7, 15, 2, 15, A.red[0]); for (let i = 0; i < 3; i++) d.r(M - 9 + i * 6, 30, 6, 2, A.red[1]).r(M - 7 + i * 6, 32, 2, 1, A.red[1]);
    d.g.drawImage(pix(['....l.....', '...ll.....', '..llm.l...', '..lmmlm...', '.lmwwmm...', '.lmwwwm...', '..mwwm....', '...mm.....'], { l: A.gold[2], m: A.gold[1], w: A.gold[3] }), M - 5, 17);
    for (const s of [-1, 1]) for (let i = 0; i <= 70; i++) { const x = M + s * Math.round(32 - i / 70 * 2.5) - (s > 0 ? 1 : 0), y = 48 + i; d.r(x - 1, y, 3, 1, INKS).p(x, y, A.steel[i % 4 < 2 ? 2 : 0]); } return d.out(M, 84);
  });

  /* the bridge leaf, 64 wide: oak planks between two rails, with a little shade on the water beside it */
  const bridge = h => once('bridge' + h, () => {
    const d = new Slab(68, h + 4), W = A.wood; d.r(0, 0, 68, h, 'rgba(20,16,40,.34)');
    for (let k = 0; k * 5 < h + 2; k++) { const q = hs(k, 3, 6), H = Math.min(5, h + 2 - k * 5); d.r(2, k * 5, 64, H, W[q > .55 ? 2 : 1]).r(2, k * 5, 64, 1, W[q > .55 ? 3 : 2]).r(2, k * 5 + H - 1, 64, 1, W[0]).p(8, k * 5 + 2, A.iron[0]).p(59, k * 5 + 2, A.iron[0]); if (q > .3) d.r(14 + Math.floor(q * 32), k * 5 + 2, 5, 1, W[0]); }
    for (const x of [2, 61]) { d.r(x, 0, 5, h + 2, W[1]).r(x, 0, 2, h + 2, W[3]).r(x + 4, 0, 1, h + 2, W[0]); for (let y = 4; y < h; y += 12) d.r(x + 1, y, 3, 2, A.iron[2]).p(x + 1, y, A.iron[3]); } d.r(2, h + 2, 64, 2, A.dark[0]); return d.out(34, 0);
  });
  return { BLUE, portal, tower, shade, gate, bridge };
})();
