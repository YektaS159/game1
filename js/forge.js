'use strict';
/* The sprite forge: a small software rasteriser that shades simple shapes into pixel art.
   Shapes take a colour ramp (dark to light); lighting always comes from the upper left. */
const u32 = c => { const n = parseInt(c.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const ramp = (...c) => c.map(u32);
const css = v => `rgb(${v & 255},${(v >> 8) & 255},${(v >> 16) & 255})`;
const mixc = (a, b, t) => {
  const r = lerp(a & 255, b & 255, t) | 0, g = lerp((a >> 8) & 255, (b >> 8) & 255, t) | 0, bl = lerp((a >> 16) & 255, (b >> 16) & 255, t) | 0;
  return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
};
const mixr = (a, b, t) => a.map((c, i) => mixc(c, b[Math.min(i, b.length - 1)], t));

/* every colour family runs from dark to light: [0] the deepest shade, [2] the plain colour, [4] the glint. Warm, and a little dusty */
const R = {
  skinA: ramp('#8a4a3c', '#c98058', '#f0b488', '#fdd3a8', '#ffe9cb'),
  skinB: ramp('#472a26', '#6f4130', '#96603f', '#b97d53', '#d9a274'),
  skinC: ramp('#6b3d30', '#a0694a', '#cb9163', '#e5b381', '#f8d5a6'),
  skinD: ramp('#8f5450', '#cf8a78', '#f2baa0', '#ffd7c2', '#ffece0'),
  goblin: ramp('#2b5138', '#437a47', '#68a854', '#93c964', '#cbeb8e'), gobnose: ramp('#7a3a34', '#b5604a', '#e08a62', '#f7b184', '#ffd6b0'),
  orc: ramp('#39492f', '#566a3c', '#7b8f4e', '#a0b063', '#c9d48c'),
  dead: ramp('#3c5148', '#5b766a', '#82a088', '#aac3a2', '#d4e3c4'),
  steel: ramp('#464a60', '#6c7389', '#98a2b6', '#c6ced8', '#f6f8f8'),
  iron: ramp('#3a3846', '#55535f', '#7b7a84', '#a6a5ab', '#d8d6d4'),
  copper: ramp('#6d3422', '#a3532f', '#d37f45', '#f0ab68', '#ffdca4'),
  gold: ramp('#7d4a18', '#b87423', '#e5aa38', '#fad65e', '#fff3b0'),
  moon: ramp('#3d5280', '#5f86b2', '#93c0d8', '#c8ebee', '#ffffff'),
  ember: ramp('#5a2024', '#9c3526', '#dd5f2a', '#f99b3c', '#ffe084'),
  night: ramp('#2b2036', '#46385a', '#6c5b86', '#9583b2', '#c9b9dc'),
  wood: ramp('#5a3424', '#7f4d2e', '#aa7040', '#cf9655', '#f0c17c'),
  darkwood: ramp('#3f2724', '#5d3a30', '#7d523f', '#a07253', '#c39a72'),
  bark: ramp('#4f3129', '#714b36', '#966a47', '#b98b5d', '#dab07e'),
  birch: ramp('#77696c', '#a89c98', '#d3c9bd', '#f0e8d9', '#fffdf2'),
  leather: ramp('#55332a', '#7d5038', '#a8754a', '#cb9a64', '#ebc692'),
  red: ramp('#6d2230', '#a53234', '#d34a3c', '#f07c52', '#fdb582'),
  blue: ramp('#2b4075', '#3e62a2', '#5b8acb', '#85b3e4', '#bfe0f5'),
  green: ramp('#2f5433', '#477c3b', '#6da544', '#98c956', '#c8e57a'),
  teal: ramp('#28545a', '#3b7f79', '#5bab94', '#8dcfac', '#c5edc9'),
  purple: ramp('#432a62', '#65408c', '#8c60b6', '#b389d8', '#dcbcf0'),
  pink: ramp('#843c60', '#bf5a80', '#e5829a', '#f8adb4', '#ffdcd6'),
  orange: ramp('#8a3f1f', '#c8642a', '#ee9138', '#fbba56', '#ffe194'),
  yellow: ramp('#8f621f', '#cb962e', '#f0c445', '#fce172', '#fff6bc'),
  cream: ramp('#8f7664', '#bfa687', '#e3cfab', '#f8ebcd', '#fffdf2'),
  white: ramp('#8b8795', '#b6b6bf', '#dadcdf', '#f2f2ef', '#ffffff'),
  black: ramp('#231b28', '#3a303f', '#544858', '#756878', '#a295a2'),
  brown: ramp('#50312a', '#764a36', '#9c6a48', '#c08c5e', '#e0b584'),
  grey: ramp('#4d4650', '#726a72', '#9a9294', '#c0b9b6', '#e3ddd5'),
  bone: ramp('#7c6559', '#ae9679', '#d9c69c', '#f2e7c2', '#fffce8'),
  fire: ramp('#a02c26', '#dd5228', '#f88f34', '#fdcb54', '#fff6b8'),
  ice: ramp('#4274a0', '#63a3cb', '#98d0e6', '#cceff4', '#ffffff'),
  stone: ramp('#5c5561', '#827a81', '#aaa29f', '#cbc3bb', '#e8e1d6'),
  sandstone: ramp('#7d5f43', '#ad875c', '#d6b17d', '#efd3a0', '#fdeec8'),
  thatch: ramp('#7d5224', '#b37c30', '#dfab44', '#f4cd6a', '#fdeaa8'),
  tileR: ramp('#74302c', '#aa4634', '#d66641', '#ee8f5a', '#fbbb85'),
  tileB: ramp('#33497a', '#4b6ca2', '#6c95c8', '#98bde0', '#c9e1f2'),
  tileG: ramp('#36553f', '#537a50', '#7aa062', '#a3c27c', '#cfe0a4'),
  plaster: ramp('#a8917a', '#cfb896', '#ecdab6', '#faefd4', '#fffcf0'),
  leaf: ramp('#2c5730', '#437c36', '#64a03c', '#8dc14a', '#c0df68'),
  leafD: ramp('#274c33', '#3a6a3c', '#548a44', '#7aaa52', '#a8cb70'),
  leafA: ramp('#843c22', '#bc5a28', '#e58535', '#f8b04b', '#fdda80'),
  leafP: ramp('#98506e', '#cc7592', '#f0a0b2', '#fdcbd0', '#fff0ea'),
  pine: ramp('#244838', '#33643f', '#4b8447', '#6fa653', '#a0c86a'),
  snow: ramp('#8ba0c4', '#b2c6dd', '#d6e5ef', '#eff6f9', '#ffffff'),
  slime: ramp('#357038', '#4f9a40', '#7cc84c', '#aee566', '#e8ffb8'),
  bog: ramp('#424f2e', '#62723a', '#87964a', '#aeb762', '#d8da90'),
  soil: ramp('#543226', '#744935', '#966342', '#b58152', '#d3a370'),
  crimson: ramp('#50182c', '#84263c', '#b83a46', '#dd625a', '#f79c84')
};
const INK = u32('#2a1726');
/* the line round a shape is not black but a deep, warm shade of the shape itself */
const inkOf = (r, g, b, k) => { const q = (1 - k) * .74; return (0xff000000 | (Math.min(255, b * q + 38 * k) << 16) | (Math.min(255, g * q * .93 + 38 * k) << 8) | Math.min(255, r * q + 72 * k)) >>> 0; };
const LX = -.5, LY = -.66, LZ = .56;
/* flat light: how much falls on a spot, cut into a shadow, the plain colour, a lit side and a glint */
const cel = l => l < .1 ? .1 : l < .4 ? .3 : l < .8 ? .5 : l < .962 ? .7 : .9;

class Px {
  constructor(w, h, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.c = new Uint32Array(w * h);
    this.ox = ox; this.oy = oy; this.ca = 1; this.sa = 0; this.k = 1; this.m = 1;
  }
  /* local frame: origin, rotation, scale, mirror across the local x axis */
  at(ox, oy, ang = 0, k = 1, m = 1) { this.ox = ox; this.oy = oy; this.ca = Math.cos(ang); this.sa = Math.sin(ang); this.k = k; this.m = m; return this; }
  tx(x, y) { return this.ox + (x * this.ca - y * this.m * this.sa) * this.k; }
  ty(x, y) { return this.oy + (x * this.sa + y * this.m * this.ca) * this.k; }
  raw(x, y, col) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = col; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : 0; }
  dot(x, y, col) { this.raw(Math.floor(this.tx(x, y)), Math.floor(this.ty(x, y)), col); return this; }
  put(x, y, v, r) { const n = r.length; this.c[y * this.w + x] = r[clamp(Math.floor(v * n), 0, n - 1)]; }
  /* shaded ellipse */
  ell(cx, cy, rx, ry, r, o = {}) {
    const X = this.tx(cx, cy), Y = this.ty(cx, cy), rot = (o.rot || 0) * this.m + Math.atan2(this.sa, this.ca), c = Math.cos(rot), s = Math.sin(rot);
    rx *= this.k; ry *= this.k;
    const m = Math.max(rx, ry) + 1, x0 = Math.max(0, Math.floor(X - m)), x1 = Math.min(this.w - 1, Math.ceil(X + m)), y0 = Math.max(0, Math.floor(Y - m)), y1 = Math.min(this.h - 1, Math.ceil(Y + m));
    const lo = o.lo ?? 0, hi = o.hi ?? 1, b = o.b ?? 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + .5 - X, dy = y + .5 - Y;
      const u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, q = u * u + v * v;
      if (q > 1) continue;
      if (o.clip && !o.clip(dx, dy)) continue;
      const nx = u * c - v * s, ny = u * s + v * c, nz = Math.sqrt(1 - q);
      let l = (nx * LX + ny * LY + nz * LZ) * .5 + .5;
      if (o.tex) l += o.tex(x, y);
      this.put(x, y, lo + (hi - lo) * cel(l + b), r);
    }
    return this;
  }
  /* shaded capsule with two radii */
  cap(ax, ay, bx, by, ra, rb, r, o = {}) {
    const x1 = this.tx(ax, ay), y1 = this.ty(ax, ay), x2 = this.tx(bx, by), y2 = this.ty(bx, by);
    ra *= this.k; rb *= this.k;
    const m = Math.max(ra, rb) + 1, X0 = Math.max(0, Math.floor(Math.min(x1, x2) - m)), X1 = Math.min(this.w - 1, Math.ceil(Math.max(x1, x2) + m));
    const Y0 = Math.max(0, Math.floor(Math.min(y1, y2) - m)), Y1 = Math.min(this.h - 1, Math.ceil(Math.max(y1, y2) + m));
    const vx = x2 - x1, vy = y2 - y1, L = vx * vx + vy * vy || 1, lo = o.lo ?? 0, hi = o.hi ?? 1, b = o.b ?? 0;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const px = x + .5 - x1, py = y + .5 - y1, t = clamp((px * vx + py * vy) / L, 0, 1), rr = ra + (rb - ra) * t;
      const dx = (px - vx * t) / rr, dy = (py - vy * t) / rr, q = dx * dx + dy * dy;
      if (q > 1) continue;
      if (o.clip && !o.clip(x + .5 - this.ox, y + .5 - this.oy)) continue;
      let l = (dx * LX + dy * LY + Math.sqrt(1 - q) * LZ) * .5 + .5; if (o.tex) l += o.tex(x, y);
      this.put(x, y, lo + (hi - lo) * cel(l + b), r);
    }
    return this;
  }
  /* polygon; shade is a 0..1 number or fn(localX, localY) */
  poly(pts, r, shade = .5) {
    const P = pts.map(p => [this.tx(p[0], p[1]), this.ty(p[0], p[1])]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.w - 1, Math.ceil(x1)); y1 = Math.min(this.h - 1, Math.ceil(y1));
    const fn = typeof shade === 'function';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + .5, Y = y + .5; let ins = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > Y) !== (b[1] > Y) && X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
      }
      if (!ins) continue;
      let v = shade;
      if (fn) { const dx = X - this.ox, dy = Y - this.oy; v = shade((dx * this.ca + dy * this.sa) / this.k, this.m * (-dx * this.sa + dy * this.ca) / this.k, x, y); }
      if (v == null) continue;
      this.put(x, y, v, r);
    }
    return this;
  }
  /* axis-aligned rectangle in local space (no rotation) */
  rect(x, y, w, h, col) {
    const k = this.k, X = Math.round(this.ox + x * k), Y = Math.round(this.oy + y * k), W = Math.round(w * k), H = Math.round(h * k), fn = typeof col === 'function';
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) this.raw(X + i, Y + j, fn ? col(Math.floor(i / k), Math.floor(j / k)) : col);
    return this;
  }
  /* rows of letters, one letter for one pixel. key: letter to colour; a dot is empty. Always in whole pixels, never turned */
  grid(x, y, rows, key, flip) { x = Math.round(this.ox + x); y = Math.round(this.oy + y); const w = Math.max(...rows.map(r => r.length)); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const q = r[i]; if (q === '.' || q === ' ') continue; const c = key[q]; if (c == null) throw new Error('no colour for "' + q + '"'); this.raw(x + (flip ? w - 1 - i : i), y + j, typeof c === 'string' ? u32(c) : c); } }); return this; }
  /* a flat ellipse of whole pixels */
  disc(cx, cy, rx, ry, col) { cx += this.ox; cy += this.oy; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = (y + .5 - cy) / ry; if (Math.abs(t) >= 1) continue; const q = Math.round(rx * Math.sqrt(1 - t * t)), a = Math.round(cx - q); for (let i = 0; i < q * 2; i++) this.raw(a + i, y, col); } return this; }
  line(ax, ay, bx, by, col) {
    let x0 = Math.floor(this.tx(ax, ay)), y0 = Math.floor(this.ty(ax, ay)); const x1 = Math.floor(this.tx(bx, by)), y1 = Math.floor(this.ty(bx, by));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 400; n++) { this.raw(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }
  /* draw fn on its own layer, then stamp it with a dark inner seam where it overlaps */
  part(fn, seam = true) {
    const base = this.c; this.c = new Uint32Array(this.w * this.h); fn(this);
    const top = this.c, w = this.w, h = this.h; this.c = base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (top[i]) { base[i] = top[i]; continue; }
      if (!seam || !base[i]) continue;
      if ((x > 0 && top[i - 1]) || (x < w - 1 && top[i + 1]) || (y > 0 && top[i - w]) || (y < h - 1 && top[i + w])) { const v = base[i]; base[i] = inkOf(v & 255, (v >> 8) & 255, (v >> 16) & 255, .34); }
    }
    return this;
  }
  /* one pixel of line round everything drawn so far, in a deep shade of what it goes round */
  outline(k = .46) {
    const { w, h, c } = this, n = new Uint32Array(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (c[i]) continue; let r = 0, g = 0, b = 0, q = 0;
      const add = v => { if (v) { r += v & 255; g += (v >> 8) & 255; b += (v >> 16) & 255; q++; } };
      if (x > 0) add(c[i - 1]); if (x < w - 1) add(c[i + 1]); if (y > 0) add(c[i - w]); if (y < h - 1) add(c[i + w]);
      if (q) n[i] = inkOf(r / q, g / q, b / q, k);
    }
    this.c = n; return this;
  }
  tint(col, t) { for (let i = 0; i < this.c.length; i++) if (this.c[i]) this.c[i] = mixc(this.c[i], col, t); return this; }
  stamp(src, dx, dy, flip) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const v = src.c[y * src.w + (flip ? src.w - 1 - x : x)]; if (v) this.raw(dx + x, dy + y, v); }
    return this;
  }
  canvas() {
    const c = mkCanvas(this.w, this.h), g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    new Uint32Array(im.data.buffer).set(this.c); g.putImageData(im, 0, 0); return c;
  }
}

/* A sprite is a canvas plus the pixel that sits on the entity's feet */
const spr = (p, ax, ay) => { const c = p.canvas(); c.ax = ax; c.ay = ay; return c; };

/* pictures are made once, when first asked for, and kept by key */
const propCache = new Map();
function sprite(key, w, h, ax, ay, draw, o = {}) {
  let c = propCache.get(key);
  if (!c) { const p = new Px(w, h, ax, ay); draw(p); if (o.outline !== false) p.outline(); propCache.set(key, c = spr(p, ax, ay)); }
  return c;
}

/* lazily cached silhouettes for hit flashes and tints */
const flashCache = new WeakMap();
function silhouette(c, color) {
  let m = flashCache.get(c); if (!m) flashCache.set(c, m = {});
  if (m[color]) return m[color];
  const o = mkCanvas(c.width, c.height), g = o.getContext('2d');
  g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, o.width, o.height);
  o.ax = c.ax; o.ay = c.ay; return m[color] = o;
}
