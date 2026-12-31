'use strict';
/* Shared constants, maths, seeded randomness and noise. Every other script builds on this one. */
const TILE = 16;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);
const easeInOut = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const angLerp = (a, b, t) => a + angDiff(a, b) * t;
const sign = v => v < 0 ? -1 : 1;
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(Math.round(n));
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

function RNG(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.range = (a, b) => a + f() * (b - a);
  f.pick = a => a[Math.floor(f() * a.length)];
  f.chance = p => f() < p;
  f.weighted = (list, w) => {
    let sum = 0; for (const it of list) sum += w(it);
    let r = f() * sum;
    for (const it of list) { r -= w(it); if (r <= 0) return it; }
    return list[list.length - 1];
  };
  return f;
}
const rnd = RNG((Date.now() ^ 0x5bd1e995) >>> 0);

const hash2 = (x, y, s = 0) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/* Value noise on a 256 lattice */
const NOISE = (() => { const r = RNG(90210), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
  const a = NOISE[y0 + x0], b = NOISE[y0 + x1], c = NOISE[y1 + x0], d = NOISE[y1 + x1];
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
function fbm(x, y, o = 4) {
  let v = 0, a = .5, n = 0;
  for (let i = 0; i < o; i++) { v += a * vnoise(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; }
  return v / n;
}

/* Tiny event bus */
const Bus = {
  m: {},
  on(k, f) { (this.m[k] || (this.m[k] = [])).push(f); },
  emit(k, d) { const l = this.m[k]; if (l) for (const f of l) f(d); }
};

const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
