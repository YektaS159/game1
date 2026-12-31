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

const R = {
  skinA: ramp('#6b3a34', '#a8614a', '#d9936b', '#f2bf94', '#ffdfbb'),
  skinB: ramp('#3b2023', '#5f3529', '#87503a', '#ad7350', '#cf9a73'),
  skinC: ramp('#54302a', '#865037', '#b97a50', '#dba674', '#f3cd9d'),
  skinD: ramp('#5a3a3c', '#a5686a', '#dba08f', '#f7cdb8', '#ffeadb'),
  goblin: ramp('#122e33', '#1d5552', '#2f8571', '#5cb78d', '#a9e6b6'), gobnose: ramp('#5a2338', '#96404f', '#c96a62', '#ec9a83', '#ffc9b0'),
  orc: ramp('#24352c', '#3f5a3e', '#637f4d', '#8ba362', '#b7c988'),
  dead: ramp('#2a3a3f', '#4a6463', '#708f82', '#9bb8a0', '#cbdcc0'),
  steel: ramp('#2b2f45', '#4a5672', '#7688a3', '#aebdcb', '#eef5f7'),
  iron: ramp('#26252f', '#43454f', '#686d7a', '#949ba6', '#cad0d3'),
  copper: ramp('#4a2018', '#84402a', '#bb6a3a', '#e39c57', '#f9d592'),
  gold: ramp('#5a2f16', '#9a5a1e', '#d4932c', '#f4ca4b', '#fff3a8'), patch: ramp('#a8434a', '#3f7f8c', '#dca63e', '#ecdfc0', '#5f8f4c'),
  moon: ramp('#26355e', '#466a9c', '#7fb2cf', '#bfe6e6', '#ffffff'),
  ember: ramp('#3a1420', '#7a2024', '#c8431f', '#f58a2a', '#ffd86a'),
  night: ramp('#15111f', '#2a2140', '#4a3568', '#775398', '#b48ad0'),
  wood: ramp('#2f1c17', '#54331f', '#7d4f2b', '#a87440', '#cf9f62'),
  darkwood: ramp('#1f1417', '#38231f', '#553626', '#755033', '#987046'),
  bark: ramp('#2a1c1c', '#4a3129', '#6b4a35', '#8f6a47', '#b08c60'),
  birch: ramp('#4d4650', '#8a8486', '#bdb8b0', '#e4e0d3', '#fbf9ee'),
  leather: ramp('#33201a', '#5b3826', '#865637', '#b07f52', '#d3a878'),
  red: ramp('#4a1126', '#84182c', '#be2c35', '#e5543e', '#f7915e'),
  blue: ramp('#1c2150', '#2a3f86', '#3a68b5', '#56a0d8', '#9bd8ee'),
  green: ramp('#16332c', '#21583a', '#3a8543', '#74b24a', '#bfd968'),
  teal: ramp('#112f3b', '#1b5a5e', '#2f8a7c', '#5dbb95', '#a8e2b4'),
  purple: ramp('#2b1742', '#4c2a72', '#7746a6', '#ab70cf', '#dfacf0'),
  pink: ramp('#5a1f45', '#96386a', '#d25f8d', '#f194ac', '#ffd0d0'),
  orange: ramp('#5a2314', '#a0421a', '#dd7020', '#f8a63a', '#ffdc7c'),
  yellow: ramp('#6b4a15', '#a87a1c', '#dfb12e', '#f8dd5a', '#fff8b0'),
  cream: ramp('#6b5a52', '#9b8877', '#c9b79c', '#e8dcc0', '#fbf5e2'),
  white: ramp('#6a6f8c', '#9fa7bd', '#cdd6e0', '#eaf0f3', '#ffffff'),
  black: ramp('#120f1a', '#201c2b', '#343044', '#4e4a62', '#77748c'),
  brown: ramp('#2e1a18', '#4f2f23', '#744a30', '#9b6b42', '#c39461'),
  grey: ramp('#2d2b38', '#4b4a5a', '#6e6f7e', '#979aa3', '#c3c6c6'),
  bone: ramp('#5a4a44', '#8f7d6a', '#c2b190', '#e4d9b5', '#faf5dc'),
  fire: ramp('#7a1620', '#c9371f', '#f07a24', '#fbc13c', '#fff6b0'),
  ice: ramp('#24456e', '#3f7fae', '#74bddb', '#b5e6ee', '#f2ffff'),
  stone: ramp('#34323f', '#545361', '#787986', '#a2a5aa', '#cdd0cb'),
  sandstone: ramp('#54402f', '#86684a', '#b39168', '#d8bc8b', '#f2e0b4'),
  thatch: ramp('#4e3420', '#7d5729', '#ad8236', '#d6ad50', '#f0d582'),
  tileR: ramp('#3f1626', '#73252d', '#a63f36', '#cc6644', '#e8956a'),
  tileB: ramp('#1f2742', '#33456a', '#4c6a92', '#6f95b4', '#a3c4d0'),
  tileG: ramp('#1d302f', '#2f4f46', '#4a7259', '#719670', '#a3bd8d'),
  plaster: ramp('#8a7868', '#b7a58b', '#d9caa9', '#eee3c6', '#fbf6e2'),
  leaf: ramp('#143029', '#1f5437', '#358040', '#6cad45', '#b7d75e'),
  leafD: ramp('#0f2630', '#183f3b', '#256046', '#418449', '#79ad56'),
  leafA: ramp('#4a1a1e', '#8c3220', '#c95f24', '#ec9a34', '#fbd462'),
  leafP: ramp('#6b2f55', '#b05581', '#e288a4', '#f8bcc4', '#ffe6df'),
  pine: ramp('#0e2230', '#15393c', '#205644', '#3b7a4a', '#6fa35a'),
  snow: ramp('#6f83ad', '#9db4d1', '#c9dcea', '#e9f4f8', '#ffffff'),
  slime: ramp('#1b4a3a', '#2f8a4e', '#5cc45a', '#a5e86a', '#e8ffb0'),
  bog: ramp('#25301f', '#43522c', '#677a38', '#93a24b', '#c6cd74'),
  soil: ramp('#2e1a1c', '#4c2d25', '#6d4530', '#8d623f', '#b08656'),
  crimson: ramp('#2c0b1e', '#5c1230', '#97203b', '#cf3f45', '#f2806a')
};
const INK = u32('#1a1120');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
const LX = -.5, LY = -.66, LZ = .56;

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
  put(x, y, v, r, dith) {
    const n = r.length, i = clamp(Math.floor(v * n + dith * BAYER[(y & 3) * 4 + (x & 3)]), 0, n - 1);
    this.c[y * this.w + x] = r[i];
  }
  /* shaded ellipse */
  ell(cx, cy, rx, ry, r, o = {}) {
    const X = this.tx(cx, cy), Y = this.ty(cx, cy), rot = (o.rot || 0) * this.m + Math.atan2(this.sa, this.ca), c = Math.cos(rot), s = Math.sin(rot);
    rx *= this.k; ry *= this.k;
    const m = Math.max(rx, ry) + 1, x0 = Math.max(0, Math.floor(X - m)), x1 = Math.min(this.w - 1, Math.ceil(X + m)), y0 = Math.max(0, Math.floor(Y - m)), y1 = Math.min(this.h - 1, Math.ceil(Y + m));
    const d = o.d ?? .55, lo = o.lo ?? 0, hi = o.hi ?? 1, b = o.b ?? 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + .5 - X, dy = y + .5 - Y;
      const u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, q = u * u + v * v;
      if (q > 1) continue;
      if (o.clip && !o.clip(dx, dy)) continue;
      const nx = u * c - v * s, ny = u * s + v * c, nz = Math.sqrt(1 - q);
      let l = (nx * LX + ny * LY + nz * LZ) * .5 + .5;
      if (o.tex) l += o.tex(x, y);
      this.put(x, y, lo + (hi - lo) * clamp(l + b, 0, .999), r, d);
    }
    return this;
  }
  /* shaded capsule with two radii */
  cap(ax, ay, bx, by, ra, rb, r, o = {}) {
    const x1 = this.tx(ax, ay), y1 = this.ty(ax, ay), x2 = this.tx(bx, by), y2 = this.ty(bx, by);
    ra *= this.k; rb *= this.k;
    const m = Math.max(ra, rb) + 1, X0 = Math.max(0, Math.floor(Math.min(x1, x2) - m)), X1 = Math.min(this.w - 1, Math.ceil(Math.max(x1, x2) + m));
    const Y0 = Math.max(0, Math.floor(Math.min(y1, y2) - m)), Y1 = Math.min(this.h - 1, Math.ceil(Math.max(y1, y2) + m));
    const vx = x2 - x1, vy = y2 - y1, L = vx * vx + vy * vy || 1, d = o.d ?? .5, lo = o.lo ?? 0, hi = o.hi ?? 1, b = o.b ?? 0;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const px = x + .5 - x1, py = y + .5 - y1, t = clamp((px * vx + py * vy) / L, 0, 1), rr = ra + (rb - ra) * t;
      const dx = (px - vx * t) / rr, dy = (py - vy * t) / rr, q = dx * dx + dy * dy;
      if (q > 1) continue;
      if (o.clip && !o.clip(x + .5 - this.ox, y + .5 - this.oy)) continue;
      const l = (dx * LX + dy * LY + Math.sqrt(1 - q) * LZ) * .5 + .5;
      this.put(x, y, lo + (hi - lo) * clamp(l + b, 0, .999), r, d);
    }
    return this;
  }
  /* polygon; shade is a 0..1 number or fn(localX, localY) */
  poly(pts, r, shade = .5, o = {}) {
    const P = pts.map(p => [this.tx(p[0], p[1]), this.ty(p[0], p[1])]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.w - 1, Math.ceil(x1)); y1 = Math.min(this.h - 1, Math.ceil(y1));
    const fn = typeof shade === 'function', d = o.d ?? .4;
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
      this.put(x, y, clamp(v, 0, .999), r, d);
    }
    return this;
  }
  /* axis-aligned rectangle in local space (no rotation) */
  rect(x, y, w, h, col) {
    const k = this.k, X = Math.round(this.ox + x * k), Y = Math.round(this.oy + y * k), W = Math.round(w * k), H = Math.round(h * k), fn = typeof col === 'function';
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) this.raw(X + i, Y + j, fn ? col(Math.floor(i / k), Math.floor(j / k)) : col);
    return this;
  }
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
      if ((x > 0 && top[i - 1]) || (x < w - 1 && top[i + 1]) || (y > 0 && top[i - w]) || (y < h - 1 && top[i + w])) base[i] = mixc(base[i], INK, .55);
    }
    return this;
  }
  /* one-pixel outline, tinted by the neighbour it hugs */
  outline(t = .78, ink = INK) {
    const { w, h, c } = this, n = new Uint32Array(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (c[i]) continue;
      const a = (x > 0 && c[i - 1]) || (x < w - 1 && c[i + 1]) || (y < h - 1 && c[i + w]) || (y > 0 && c[i - w]);
      if (a) n[i] = mixc(a, ink, t);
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

/* lazily cached silhouettes for hit flashes and tints */
const flashCache = new WeakMap();
function silhouette(c, color) {
  let m = flashCache.get(c); if (!m) flashCache.set(c, m = {});
  if (m[color]) return m[color];
  const o = mkCanvas(c.width, c.height), g = o.getContext('2d');
  g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, o.width, o.height);
  o.ax = c.ax; o.ay = c.ay; return m[color] = o;
}
