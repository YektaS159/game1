/* a small painting kit for the bigger pieces: whole pixels, flat colours */
class Dab {
  constructor(w, h) { this.w = w; this.h = h; this.c = mkCanvas(w, h); this.g = this.c.getContext('2d'); }
  r(x, y, w, h, col) { this.g.fillStyle = col; this.g.fillRect(x, y, w, h); return this; }
  p(x, y, col) { return this.r(x, y, 1, 1, col); }
  rows(x, y, rows, key, flip) { this.g.drawImage(pix(rows, key, { flip }), x, y); return this; }
  put(c, x, y) { this.g.drawImage(c, x, y); return this; }
  /* a filled disc of whole pixels */
  disc(cx, cy, rx, ry, col) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = (y + .5 - cy) / ry; if (Math.abs(t) >= 1) continue; const q = Math.round(rx * Math.sqrt(1 - t * t)); this.r(Math.round(cx - q), y, q * 2, 1, col); } return this; }
  /* one pixel of ink round everything drawn so far */
  ink(col = INKS, diag = 0) {
    const { w, h, g } = this, im = g.getImageData(0, 0, w, h), a = im.data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0, L = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) || diag && (on(x - 1, y - 1) || on(x + 1, y - 1) || on(x - 1, y + 1) || on(x + 1, y + 1)))) L.push([x, y]);
    for (const [x, y] of L) this.p(x, y, col); return this;
  }
  out(ax, ay) { this.c.ax = ax ?? this.w >> 1; this.c.ay = ay ?? this.h; return this.c; }
}
const A = C4, hs = (x, y, s = 0) => hash2(x, y, s);
/* ---- ground tiles ---- */
const TUFT = [['.d..d', 'd.dd.', '.dbd.'], ['d..', '.d.', 'bd.'], ['.d.d.', 'd.d.d', '..l..'], ['l.l', 'dld', '.d.']];
function grassTile(v) { const d = new Dab(16, 16), k = { d: A.grass[1], b: A.grass[0], l: A.grass[3] }; d.r(0, 0, 16, 16, A.grass[2]); const n = [0, 1, 1, 2, 1, 2][v]; for (let i = 0; i < n; i++) { const t = TUFT[Math.floor(hs(v, i, 3) * 4)]; d.rows(1 + Math.floor(hs(v, i, 1) * 9), 2 + Math.floor(hs(v, i, 2) * 10), t, k); } if (v === 5) { d.p(11, 4, '#fffbec').p(10, 5, '#fffbec').p(12, 5, '#fffbec').p(11, 6, '#fffbec').p(11, 5, A.gold[2]); } return d.c; }
function dirtTile(v) { const d = new Dab(16, 16); d.r(0, 0, 16, 16, A.dirt[2]); for (let i = 0; i < [1, 2, 3, 2][v]; i++) { const x = Math.floor(hs(v, i, 5) * 13), y = Math.floor(hs(v, i, 6) * 14); d.r(x, y, 2, 1, A.dirt[1]); if (hs(v, i, 7) > .5) d.r(x + 1, y + 1, 2, 1, A.dirt[3]); } return d.c; }
/* how far the grass hangs over the edge of what lies beside it, pixel by pixel */
const FR = [2, 3, 3, 2, 1, 2, 3, 4, 3, 2, 2, 1, 2, 3, 2, 1];
/* paints ground from a map of letters: g grass, d dirt, w water, s soil, S wet soil, c cobble, b bridge, W wall */
function ground(g, M, X0 = 0, Y0 = 0) {
  const at = (x, y) => { y = Math.max(0, Math.min(M.length - 1, y)); const r = M[y]; return r[Math.max(0, Math.min(r.length - 1, x))]; }, soil = q => q === 's' || q === 'S';
  for (let y = 0; y < M.length; y++) for (let x = 0; x < M[0].length; x++) {
    const t = at(x, y), X = x * 16 + X0, Y = y * 16 + Y0, h = hs(x, y, 1), R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, hh); };
    if (t === 'g') { g.drawImage(grassTile(h < .42 ? 0 : h < .6 ? 1 : h < .74 ? 2 : h < .86 ? 3 : h < .955 ? 4 : 5), X, Y); continue; }
    if (t === 'w') { R(0, 0, 16, 16, A.water[1]); if (h > .45) { const a = Math.floor(h * 97) % 9, b = 3 + Math.floor(h * 53) % 9; R(a, b, 5, 1, A.water[2]); R(a + 1, b + 1, 3, 1, A.water[2]); } if (at(x, y - 1) !== 'w' && at(x, y - 1) !== 'b') { R(0, 0, 16, 4, A.rock[0]); for (let i = 0; i < 4; i++) { const u = i * 4 + (x % 2); R(u, 0, 3, 3, hs(x * 4 + i, y, 2) > .5 ? A.rock[1] : A.rock[2]); R(u, 0, 2, 1, A.rock[3]); } R(0, 4, 16, 1, A.water[0]); for (let i = 0; i < 16; i += 5) R(i + (x * 3) % 4, 5, 3, 1, A.water[3]); } if (at(x, y + 1) !== 'w' && at(x, y + 1) !== 'b') for (let i = 0; i < 16; i += 6) R(i + (x * 5) % 4, 14 + (i / 6) % 2, 4, 1, A.water[3]); if (at(x - 1, y) !== 'w' && at(x - 1, y) !== 'b') R(0, 0, 1, 16, A.water[3]); if (at(x + 1, y) !== 'w' && at(x + 1, y) !== 'b') R(15, 0, 1, 16, A.water[3]); continue; }
    if (soil(t)) {
      R(0, 0, 16, 16, A.dirt[2]); const P = t === 'S' ? [A.dark[0], A.soil[0], A.soil[1]] : [A.soil[0], A.soil[1], A.soil[2]], l = !soil(at(x - 1, y)), r = !soil(at(x + 1, y)), u = !soil(at(x, y - 1)), b = !soil(at(x, y + 1)), x0 = l ? 1 : 0, x1 = r ? 15 : 16, y0 = u ? 1 : 0, y1 = b ? 15 : 16; R(x0, y0, x1 - x0, y1 - y0, P[0]); const i0 = l ? 2 : 0, i1 = r ? 14 : 16; for (let k = 0; k < 3; k++) { const yy = 2 + k * 5; R(i0, yy, i1 - i0, 3, P[1]); R(i0 + (k * 5 + x * 3) % 4, yy, Math.min(7, i1 - i0 - 5), 1, P[2]); R(i0 + 8 - (k * 3) % 4, yy, 3, 1, P[2]); }
      if (l && u) R(x0, y0, 1, 1, A.dirt[2]); if (r && u) R(x1 - 1, y0, 1, 1, A.dirt[2]); if (l && b) R(x0, y1 - 1, 1, 1, A.dirt[2]); if (r && b) R(x1 - 1, y1 - 1, 1, 1, A.dirt[2]); continue;
    }
    if (t === 'c') { R(0, 0, 16, 16, A.stone[1]); const L = [[0, 0, 7, 5], [8, 0, 7, 5], [0, 6, 3, 4], [4, 6, 7, 4], [12, 6, 4, 4], [0, 11, 8, 4], [9, 11, 6, 4]]; L.forEach(([a, b, w, hh], i) => { const q = hs(x * 7 + i, y, 4); R(a, b, w, hh, q > .75 ? A.stone[3] : A.stone[2]); R(a, b, w - 1, 1, A.stone[3]); R(a, b + hh - 1, w, 1, q < .3 ? A.stone[1] : A.stone[2]); }); continue; }
    if (t === 'b') { for (let k = 0; k < 4; k++) { const q = hs(x >> 2, y * 4 + k, 6); R(0, k * 4, 16, 4, q > .6 ? A.wood[2] : A.wood[1]); R(0, k * 4, 16, 1, q > .6 ? A.wood[3] : A.wood[2]); R(0, k * 4 + 3, 16, 1, A.wood[0]); } continue; }
    g.drawImage(dirtTile(Math.floor(h * 4)), X, Y);
  }
  /* the grass hangs over its neighbours */
  for (let y = 0; y < M.length; y++) for (let x = 0; x < M[0].length; x++) {
    const t = at(x, y); if (t === 'g' || t === 'w' || t === 'b' || t === 'W') continue; const X = x * 16 + X0, Y = y * 16 + Y0, isG = (a, b) => at(x + a, y + b) === 'g', dep = new Array(256).fill(0);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const a = FR[(x * 16 + i) % 16], b = FR[(y * 16 + j + 5) % 16], e = FR[(x * 16 + i + 7) % 16], f = FR[(y * 16 + j + 11) % 16]; if (isG(0, -1) && j < a + 1 || isG(0, 1) && 15 - j < e - 1 || isG(-1, 0) && i < b || isG(1, 0) && 15 - i < f) dep[j * 16 + i] = 1; const cor = (a, b, dx, dy) => { if (isG(a, 0) && isG(0, b) && (dx + 1) * (dy + 1) < 26 && dx + dy < 9) dep[j * 16 + i] = 1; else if (!isG(a, 0) && !isG(0, b) && isG(a, b) && dx + dy < 4) dep[j * 16 + i] = 1; }; cor(-1, -1, i, j); cor(1, -1, 15 - i, j); cor(-1, 1, i, 15 - j); cor(1, 1, 15 - i, 15 - j); }
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const q = dep[j * 16 + i], dn = j < 15 ? dep[j * 16 + 16 + i] : isG(0, 1) ? 1 : 0, dn2 = j < 14 ? dep[j * 16 + 32 + i] : 1; if (q) { g.fillStyle = !dn ? A.grass[0] : !dn2 ? A.grass[1] : A.grass[2]; g.fillRect(X + i, Y + j, 1, 1); } else { const up = j > 0 ? dep[j * 16 - 16 + i] : isG(0, -1) ? 1 : 0; if (up) { g.fillStyle = t === 'd' ? A.dirt[1] : t === 'c' ? A.stone[0] : A.soil[0]; g.fillRect(X + i, Y + j, 1, 1); } } }
  }
}
/* ---- trees ---- */
function crown(d, L, P, seed = 1) {
  for (const [x, y, r, q = .86] of L) d.disc(x, y, r, r * q, P[1]);
  for (const [x, y, r, q = .86] of L) { d.disc(x, y + 1, r, r * q, P[0]); d.disc(x, y, r, r * q, P[1]); d.disc(x - 1, y - 1, r - 1.6, r * q - 1.6, P[2]); d.disc(x - r * .28, y - r * .34, r * .46, r * .34, P[3]); }
  /* little leaves */ const im = d.g.getImageData(0, 0, d.w, d.h).data; for (let i = 0; i < d.w * d.h / 26; i++) { const x = Math.floor(hs(i, seed, 1) * (d.w - 3)), y = Math.floor(hs(i, seed, 2) * (d.h - 3)), o = (y * d.w + x) * 4, a = im[o + 3], a2 = im[o + 7 + 4], a3 = im[o + d.w * 4 + 7]; if (!a || !a2 || !a3) continue; const c = '#' + [im[o], im[o + 1], im[o + 2]].map(v => v.toString(16).padStart(2, '0')).join(''), k = P.indexOf(c); if (k < 1) continue; const col = P[k === 3 ? 2 : k === 1 ? 0 : hs(i, seed, 3) > .5 ? 1 : 3]; d.p(x, y, col).p(x + 1, y + 1, col).p(x + 2, y, col); }
}
function oak(P = A.leaf, seed = 1) { const d = new Dab(40, 52); d.r(16, 32, 8, 17, A.wood[1]).r(16, 32, 3, 17, A.wood[2]).r(22, 32, 2, 17, A.wood[0]).r(13, 46, 14, 4, A.wood[1]).r(13, 46, 4, 2, A.wood[2]).r(23, 47, 4, 3, A.wood[0]).r(16, 34, 8, 4, A.wood[0]); d.g.clearRect(17, 49, 5, 1); const t = new Dab(40, 52); crown(t, [[20, 13, 11], [10, 20, 8], [30, 20, 8], [14, 28, 8], [26, 28, 8], [20, 22, 10], [15, 11, 7], [26, 13, 7]], P, seed); d.put(t.c, 0, 0); return d.ink().out(20, 50); }
function pineT(P = A.pine) { const d = new Dab(32, 52); d.r(13, 40, 6, 10, A.wood[1]).r(13, 40, 2, 10, A.wood[2]).r(17, 40, 2, 10, A.wood[0]); const tier = (y, w, h) => { for (let j = 0; j < h; j++) { const q = Math.round(2 + (w - 2) * (j / h) ** .8); for (let i = -q; i < q; i++) { const e = i + q, last = j >= h - 2 && (i + 40) % 4 === (j === h - 1 ? 1 : 3) ? 1 : 0; if (last) continue; d.p(16 + i, y + j, j > h - 4 ? P[0] : e < q * .55 ? P[3] : e < q * 1.25 ? P[2] : P[1]); } } }; tier(28, 14, 15); tier(17, 11, 14); tier(8, 8, 12); tier(2, 5, 9); return d.ink().out(16, 50); }
function bush() { const d = new Dab(22, 18); crown(d, [[6, 10, 5], [15, 10, 5], [10.5, 7, 6]], A.leaf, 5); for (const [x, y] of [[6, 7], [13, 6], [16, 11], [9, 12]]) d.r(x, y, 2, 2, A.red[2]).p(x, y, A.red[3]).p(x + 1, y + 1, A.red[1]); return d.ink().out(11, 16); }
const ROCKR = ['....kkkkkk....', '..kkDDccbakk..', '.kDDDccccbbak.', '.kDDcccccbbak.', 'kDccccccbbbaak', 'kccccccbbbbaak', 'kbccccbbbbaaak', 'kbbbbbbbbaaaak', '.kabbbbaaaaak.', '..kkkkkkkkkk..'];
const rockS = () => pix(ROCKR, { D: A.rock[3], c: A.rock[2], b: A.rock[1], a: A.rock[0] }, { ay: 9 });
