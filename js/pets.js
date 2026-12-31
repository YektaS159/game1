'use strict';
/* The animals that come to stay: eight of them, each with a job, a temper and a favourite dinner. One goes out with you, the rest mind the farm.
   Poses: i(dle), w(alk), a(t work), s(itting), z (asleep). Everybody faces right. */
Object.assign(BEASTS, {
  /* several dogs' worth of dog */
  petdog: {
    w: 44, h: 36, ax: 20, ay: 31, draw(p, an, f) {
      const C = R.cream, D = R.brown, w = an === 'w', ph = w ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3.4, b = w ? (f % 2 ? -1 : 0) : an === 'i' ? f * .5 : 0, far = { hi: .5 };
      const head = (x, y, o = {}) => {
        p.part(q => q.poly([[x - 2.6, y - 2.6], [x - 1.4, y - 8], [x + 1.4, y - 3.2]], D, .42)); p.part(q => { q.ell(x, y, 4.7, 4.2, C); q.cap(x + 3, y + 1.2, x + 6, y + 1.6, 2.3, 1.9, C); q.cap(x + 3.6, y + 3, x + 4.4, y + 4.4, 1.3, .8, C); }); p.ell(x + .6, y - 1.4, 2.8, 2.5, D, { d: .3 });
        p.part(q => q.cap(x - 2.6, y - 3.4, x - 4.6, y + (o.up ? -4 : 1.4), 1.9, 1.4, D)); if (o.shut) p.line(x + .4, y - 1, x + 2.4, y - 1, INK); else p.rect(x + 1, y - 2, 1, 2, INK); p.rect(x + 7, y, 2, 2, INK); if (o.tongue) p.rect(x + 4, y + 4, 2, 2, R.pink[3]);
      };
      if (an === 'z') { p.part(q => { q.ell(-1, -4.6, 8.6, 4.8, C); q.ell(-4, -6.6, 4.4, 2.6, D, { d: .4 }); }); p.part(q => q.cap(-8, -3, 2, -1, 1.7, 1.2, C)); head(5, -4 - f * .6, { shut: 1 }); return; }
      if (an === 's') { p.part(q => q.cap(-7, -2, -11 - f * .6, -4 - f * 2.4, 1.7, 1.2, C)); p.part(q => { q.cap(-3, -4.6, 2, -11, 5, 3.8, C, { d: .7 }); q.ell(-4.4, -5, 4, 3.4, D, { d: .4 }); }); p.part(q => q.cap(3.4, -9, 4.4, -1.4, 1.7, 1.5, C)); p.part(q => q.cap(-5, -1.6, 0, -1.4, 1.6, 1.4, C)); p.part(q => q.poly([[-1, -14], [6, -13], [2.4, -8.6]], R.red, .7)); head(5, -17.4 + f * .4, { tongue: f }); return; }
      if (an === 'a') { const k = f ? 1 : -1; p.part(q => q.cap(-7, -13, -10, -19 + k, 1.6, 1.1, C)); p.part(q => { q.cap(-5, -9, -6, -1.4, 1.7, 1.5, C, far); }); p.part(q => { q.cap(-5, -11, 4, -6.6, 4.3, 4, C, { d: .7 }); q.ell(-3, -13, 3.6, 2.2, D, { d: .4 }); }); p.part(q => q.cap(-3.4, -9, -4, -1.4, 1.8, 1.6, C)); head(9, -7 + (f ? 1 : 0), {}); p.part(q => q.cap(5, -5, 8 + k * 2, -1, 1.6, 1.3, C)); p.part(q => q.cap(6.4, -4.6, 8 - k * 2, -1, 1.6, 1.3, C)); return; }
      p.part(q => q.cap(-7, -11 + b, -10 + (f % 2 ? 1.6 : -.6), -17 + b, 1.6, 1.1, C)); p.part(q => { q.cap(-4, -7, -4 - sw, -1.4, 1.7, 1.4, C, far); q.cap(6, -7, 6 + sw, -1.4, 1.7, 1.4, C, far); });
      p.part(q => { q.cap(-5, -9.4 + b, 5, -9.8 + b, 4.3, 4.5, C, { d: .7 }); q.ell(-2.4, -12 + b, 4, 2.4, D, { d: .4 }); }); p.part(q => { q.cap(-5.6, -7, -5.6 + sw, -1.4, 1.8, 1.5, C); q.cap(4.4, -7, 4.4 - sw, -1.4, 1.8, 1.5, C); }); p.part(q => q.poly([[3.4, -14 + b], [10, -12.6 + b], [5.6, -7.6 + b]], R.red, .7)); head(9.4, -16 + b, { up: w && f % 2 });
    }
  },
  /* owes nobody anything */
  petcat: {
    w: 42, h: 36, ax: 20, ay: 31, draw(p, an, f, o) {
      const C = o && o.coat ? R[o.coat] : R.orange, S = R.red[1], w = an === 'w', ph = w ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3.2, b = w ? (f % 2 ? -.8 : 0) : an === 'i' ? f * .5 : 0, far = { hi: .45 };
      const head = (x, y, o = {}) => {
        p.part(q => { q.poly([[x - 4.4, y - 1], [x - 3.6, y - 7.4], [x - .2, y - 3]], C, .5); q.poly([[x + .6, y - 3], [x + 3.4, y - 7], [x + 4.2, y - 1]], C, .7); }); p.part(q => { q.ell(x, y, 4.8, 4, C); q.ell(x + 2, y + 1.8, 2.6, 1.7, R.white, { d: .4 }); }); for (const i of [-1.4, .4]) p.line(x + i, y - 4, x + i, y - 2, R.orange[1]);
        if (o.shut) p.line(x, y, x + 1.6, y, INK).line(x + 3, y, x + 4, y, INK); else p.rect(x + 0, y - 1, 2, 2, R.slime[3]).rect(x + 1, y - 1, 1, 2, INK).rect(x + 4, y - 1, 1, 2, INK); p.rect(x + 3, y + 1, 1, 1, R.pink[2]);
      }, bars = (L, y) => { for (const x of L) p.line(x, y, x - 1, y + 3, R.orange[1]); };
      if (an === 'z') { p.part(q => { q.ell(0, -5, 8, 5.2, C); }); bars([-4, -1, 2], -9); p.part(q => q.cap(-7, -3, 1, -1, 1.7, 1.3, C)); p.rect(1, -2, 2, 2, R.white[3]); head(5, -7 + f * .5, { shut: 1 }); return; }
      if (an === 's') { p.part(q => { q.cap(-2, -5, .6, -12, 5, 3.4, C, { d: .7 }); q.cap(1.8, -11, 2.6, -6, 2, 1.8, R.white, { d: .3 }); }); bars([-5, -4, -3], -8); p.part(q => q.cap(2.6, -7, 3.6, -1.2, 1.5, 1.4, C)); p.rect(2, -1, 4, 1, R.white[3]); p.part(q => q.cap(-6, -2, 2 + f, -1 - f * .8, 1.7, 1.2, C)); head(2.4, -17.4 + f * .3); return; }
      if (an === 'a') { const y = f ? -9 : -5; p.part(q => q.cap(-9, y - 1, -14, y - 7, 1.4, 1, C)); p.part(q => { q.cap(-6, y, 6, y - (f ? 1 : 0), 3.8, 3.8, C, { d: .7 }); }); bars([-4, -1, 2], y - 4); if (f) { p.part(q => q.cap(7, y, 13, y + 1, 1.6, 1.3, C)); p.part(q => q.cap(-7, y + 1, -12, y + 3, 1.7, 1.4, C)); } else { p.part(q => q.cap(6, -3, 9, -1.2, 1.6, 1.4, C)); p.part(q => q.cap(-6, -3, -4, -1.2, 2, 1.6, C)); } head(10, y - 3); return; }
      p.part(q => q.cap(-7, -10 + b, -10, -16 + b, 1.4, 1.2, C).cap(-10, -16 + b, -8 + (f % 2), -20.6 + b, 1.2, 1, C)); p.part(q => { q.cap(-4, -7, -4 - sw, -1.2, 1.5, 1.2, C, far); q.cap(5, -7, 5 + sw, -1.2, 1.5, 1.2, C, far); });
      p.part(q => { q.cap(-5, -9 + b, 5, -9 + b, 3.6, 3.7, C, { d: .7 }); }); bars([-4, -1, 2], -13 + b); p.part(q => { q.cap(-5.6, -7, -5.6 + sw, -1.2, 1.6, 1.3, C); q.cap(3.8, -7, 3.8 - sw, -1.2, 1.6, 1.3, C); }); p.rect(-7 + sw, -1, 3, 1, R.white[3]).rect(3 - sw, -1, 3, 1, R.white[3]); head(8.4, -13.6 + b);
    }
  },
  /* has never been seen to move */
  petsnail: {
    w: 36, h: 30, ax: 17, ay: 26, draw(p, an, f) {
      const B = R.sandstone, S = R.tileR, up = f * .7; if (an === 'a') { p.part(q => q.cap(-6, -1.6, 5, -1.6, 1.8, 1.6, B)); }
      else {
        p.part(q => { q.cap(-10, -1, 8, -1.8, 1.2, 2.4, B, { d: .6 }); q.cap(7, -2.4, 9, -7, 2.6, 2.5, B); }); const eye = (x, y, s) => { p.line(9 + s, -8, x, y + 2, B[3]).line(10 + s, -8, x + 1, y + 2, B[2]); p.rect(x - 1, y - 1, 4, 4, INK); p.rect(x, y, 2, 2, R.white[4]); p.rect(x + 1, y + 1, 1, 1, INK); p.rect(x - 1, y - 1, 4, 1, B[2]); p.rect(x, y, 2, 1, B[3]); };
        if (an === 'z') { p.part(q => q.cap(8, -3, 11, -3, 2.4, 2, B)); p.line(10, -3, 12, -3, INK); } else { eye(7, -15 - up, -1); eye(12, -14 + up, 0); p.line(11, -5, 12, -5, B[0]); }
      }
      p.part(q => q.ell(-2.4, -9, 8, 7.8, S)); const L = [[5.6, 0], [4.4, 1.1], [3.4, 2.2], [2.6, 3.3], [1.9, 4.4], [1.3, 5.6]]; for (let i = 0; i < 64; i++) { const a = -.5 + i * .19, r = 6.6 - i * .094; if (r < .8) break; p.dot(-2.4 + Math.cos(a) * r, -9 + Math.sin(a) * r * .97, i % 9 === 0 ? S[3] : S[0]); } p.dot(-6, -13, S[4]).dot(-5, -14, S[4]).dot(-7, -12, S[4]);
    }
  },
  /* keeps a stone in a pocket under one arm. All otters do. It is the good stone */
  petotter: {
    w: 46, h: 34, ax: 22, ay: 29, draw(p, an, f) {
      const C = R.leather, L = R.cream, w = an === 'w', ph = w ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3, hump = w ? Math.cos(ph) * 1.6 : 0;
      const head = (x, y, o = {}) => { p.part(q => { q.ell(x - 2.6, y - 2.8, 1.4, 1.4, C); q.ell(x + 1.4, y - 3.4, 1.3, 1.3, C); q.ell(x, y, 4.6, 3.8, C); q.ell(x + 2.6, y + 1.4, 3, 2, L, { d: .4 }); }); if (o.shut) p.line(x, y - 1, x + 2, y - 1, INK); else p.rect(x + 1, y - 2, 1, 2, INK); p.rect(x + 4, y - 1, 2, 2, INK); p.line(x + 3, y + 2, x + 5, y + 3, L[1]); };
      if (an === 'z') { p.part(q => q.cap(-8, -3, -15, -2 + f * .5, 2.4, 1.4, C)); p.part(q => { q.cap(-6, -4.4, 5, -4.4, 4.4, 4, C, { d: .7 }); q.cap(-5, -6.4, 4, -6.4 - f * .4, 2.8, 2.6, L, { d: .4 }); }); p.part(q => q.ell(-9, -6, 1.7, 1.5, C)); p.part(q => { q.ell(8, -6 + f * .3, 4.6, 3.8, C); q.ell(9.4, -8, 2.6, 1.8, L, { d: .4 }); }); p.line(7, -7, 9, -7, INK); p.rect(10, -10, 2, 2, INK); p.part(q => q.ell(0, -9.4 - f * .4, 2.4, 1.6, R.stone)); p.part(q => q.cap(3, -7, 1.6, -8.6 - f * .4, 1.3, 1.1, C)); return; }
      if (an === 's' || an === 'a') { const t = an === 'a' ? f * 2 : 0; p.part(q => q.cap(-5, -2, -13, -1.6 - f * .5, 2.6, 1.4, C)); p.part(q => { q.cap(-2, -5, 1.4, -13 - t, 4.8, 3.6, C, { d: .7 }); q.cap(1.6, -6, 3, -12 - t, 2.8, 2.2, L, { d: .3 }); }); p.part(q => q.cap(-2, -1.5, 3.4, -1.4, 1.7, 1.5, C)); head(3.4, -18 - t); if (an === 'a') { p.part(q => q.cap(2, -13 - t, 8, -16 - t * 2, 1.5, 1.2, C)); p.part(q => { q.cap(7, -19 - t * 2, 13, -19 - t * 2, 2.2, 1.4, R.ice, { d: .6 }); q.poly([[13, -19 - t * 2], [16, -22 - t * 2], [16, -16 - t * 2]], R.ice, .5); }); } else { p.part(q => q.ell(7, -10 + f * .6, 2.4, 1.8, R.stone)); p.part(q => q.cap(2, -11, 6, -9 + f * .6, 1.4, 1.2, C)); } return; }
      p.part(q => q.cap(-7, -5 + hump * .4, -15, -3 - (w ? sw * .5 : f * .8), 2.8, 1.4, C)); p.part(q => { q.cap(-4, -4, -4 - sw, -1.2, 1.7, 1.4, C, { hi: .45 }); q.cap(6, -4, 6 + sw, -1.2, 1.7, 1.4, C, { hi: .45 }); });
      p.part(q => { q.cap(-6, -6 - hump * .3, 0, -7.4 - hump, 4, 4.1, C, { d: .7 }); q.cap(0, -7.4 - hump, 7, -7 , 4.1, 3.6, C, { d: .7 }); q.cap(1, -5 - hump * .6, 7, -5, 2, 2, L, { d: .3 }); }); p.part(q => { q.cap(-6, -4, -6 + sw, -1.2, 1.8, 1.5, C); q.cap(4.6, -4, 4.6 - sw, -1.2, 1.8, 1.5, C); }); head(11.4, -10 + (w ? 0 : f * .4));
    }
  },
  /* a bat who is afraid of the dark, and has taken steps */
  petbat: {
    w: 50, h: 42, ax: 25, ay: 35, draw(p, an, f) {
      const C = R.purple, W = R.crimson, fl = f % 2;
      const cand = (x, y, k = 1) => { p.part(q => q.ell(x, y, 4, 1.3, R.gold, { d: .4 })); p.line(x + 4, y, x + 5, y - 2, R.gold[2]).line(x + 5, y - 2, x + 3, y - 2, R.gold[2]); p.part(q => q.rect(x - 1, y - 5, 3, 5, (i) => R.cream[4 - i])); p.part(q => { q.ell(x + .5, y - 8.4, 1.7 * k, 2.2 * k, R.fire, { b: .3 }); q.poly([[x - 1 * k, y - 9.4], [x + .4 + (fl ? .6 : -.4), y - 13 * (k > 1 ? 1.1 : 1)], [x + 2 * k, y - 9.4]], R.fire, .8); }); p.rect(x, y - 9, 1, 2, R.fire[4]); };
      const head = (x, y, m = 1, shut) => { p.part(q => { q.poly([[x - 4.4, y - 1.4 * m], [x - 5.6, y - 9 * m], [x - .8, y - 3 * m]], C, .5); q.poly([[x + .8, y - 3 * m], [x + 5, y - 9 * m], [x + 4.4, y - 1.4 * m]], C, .7); }); p.line(x - 4, y - 5 * m, x - 3, y - 3 * m, R.pink[2]).line(x + 4, y - 5 * m, x + 3, y - 3 * m, R.pink[2]); p.part(q => q.ell(x, y, 5, 4.4, C)); if (shut) p.line(x - 2, y, x, y, INK).line(x + 2, y, x + 4, y, INK); else p.rect(x - 1, y - 2, 2, 3, R.white[4]).rect(x + 3, y - 2, 2, 3, R.white[4]).rect(x, y - 1, 1, 2, INK).rect(x + 4, y - 1, 1, 2, INK); p.rect(x + 1, y + (m > 0 ? 1 : -2), 2, 1, R.pink[3]); p.rect(x + 1, y + (m > 0 ? 3 : -3), 1, 1, R.white[4]); };
      if (an === 'z') { p.line(-2, -30, -2, -25, INK).line(2, -30, 2, -25, INK); p.part(q => { q.ell(0, -20, 4.4, 6.6, C); }); p.part(q => { q.cap(-3.4, -24, -2 - f * .3, -14, 2.6, 2.2, W); q.cap(3.4, -24, 2 + f * .3, -14, 2.6, 2.2, W, { hi: .6 }); }); head(0, -10.6, -1, 1); return; }
      const u = an === 'a' ? (f ? -8 : 5) : [-8, -3, 5, 0][f % 4], y = -21 - [0, 1, 2, 1][f % 4] * .7, wing = (s, o) => p.part(q => { q.poly([[s * 3, y - 1], [s * 11, y + u - 1], [s * 19, y + u * 1.5 + 2], [s * 15.4, y + u * .8 + 4], [s * 11, y + u * .5 + 4], [s * 7, y + 5], [s * 3, y + 4]], W, o); }); wing(-1, .42); wing(1, .62); p.line(-3, y - 1, -11, y + u - 1, W[3]).line(3, y - 1, 11, y + u - 1, W[4]);
      p.part(q => q.ell(0, y + 3, 4, 4.2, C)); p.line(0, y + 7, 3, y + 13, C[1]).line(1, y + 7, 4, y + 13, C[2]); cand(6, y + 15, an === 'a' && f ? 1.5 : 1); head(-1, y - 3, 1);
    }
  },
  /* a very young chest */
  petchest: {
    w: 36, h: 38, ax: 18, ay: 33, draw(p, an, f) {
      const hop = an === 'w' ? [0, 3, 4, 1][f] : 0, sq = an === 'w' ? [1.4, -.6, 0, 0][f] : 0, op = an === 'a' ? (f ? 9 : 4) : an === 'w' ? [0, 2.4, 3.4, 1][f] : an === 'i' ? 1.6 + f * .6 : an === 's' ? (f ? 2.6 : 1.4) : f * .6, y = -hop, W = 8 + sq * .6, H = 7 - sq, w = R.wood, g = R.gold;
      for (const x of [-5, 5]) p.part(q => q.ell(x, -1 + y * .7, 2.2, 1.6, g)); if (op > .8) { p.part(q => q.poly([[-W + 1, y - H - 1], [-W, y - H - op - 1], [W, y - H - op - 1], [W - 1, y - H - 1]], R.black, .1)); if (an !== 'z') { const e = y - H - 1 - Math.min(op, 4.4) * .5; p.rect(-1, e - 1, 2, 2, R.yellow[4]).rect(4, e - 1, 2, 2, R.yellow[4]); } }
      p.part(q => { q.rect(-W, y - H - 1, W * 2, H, (i, j) => w[clamp(3 - (i > 12 ? 1 : 0) - (j > H - 3 ? 1 : 0), 0, 4)]); }); for (const x of [-W, W - 2]) p.rect(x, y - H - 1, 2, H, g[2]); p.rect(-W, y - H - 1, W * 2, 1, g[3]); for (let i = -W + 2; i < W - 2; i += 3) p.rect(i, y - H - 2, 1, 1, R.white[4]).rect(i, y - H - 3, 1, 1, op > 2 ? R.white[3] : 0); if (an === 'a' && f) { p.part(q => q.cap(3, y - H - 2, 8, y - H + 3, 2, 2.2, R.pink)); p.line(4, y - H - 1, 8, y - H + 3, R.pink[1]); }
      const L = y - H - 1 - op; p.part(q => q.poly([[-W - .6, L], [-W - .6, L - 3], [-W + 2, L - 6], [W - 2, L - 6], [W + .6, L - 3], [W + .6, L]], w, .7)); p.rect(-W, L - 1, W * 2, 1, g[3]); for (const x of [-W + 1, W - 3]) p.line(x, L - 5, x, L - 1, g[2]).line(x + 1, L - 5, x + 1, L - 1, g[3]); p.rect(-1, L - 2, 3, 3, g[4]).rect(0, L - 1, 1, 1, INK); for (let i = -W + 3; i < W - 2; i += 3) if (op > 2) p.rect(i, L + 1, 1, 1, R.white[4]);
    }
  },
  /* a hermit crab in reduced circumstances, and a teapot */
  petcrab: {
    w: 48, h: 38, ax: 21, ay: 33, draw(p, an, f) {
      const K = R.crimson, T = R.white, B = R.blue, w = an === 'w', hid = an === 'z' || an === 'a' && !f, b = w ? (f % 2 ? -1 : 0) : an === 'i' ? f * .4 : 0, y = hid ? 2 : b, k = w ? Math.sin(f / 4 * TAU) * 2 : 0;
      if (!hid) for (let i = 0; i < 3; i++) { const x = -5 + i * 4.4, s = (i % 2 ? k : -k); p.line(x, -4, x - 2 + s, -1, K[2]).line(x + 1, -4, x - 1 + s, 0, K[3]); }
      p.part(q => q.poly([[-8, -13 + y], [-13, -14 + y], [-14, -9 + y], [-11, -5 + y], [-7, -5 + y], [-7, -7 + y], [-10.6, -7.6 + y], [-11.4, -10 + y], [-10.4, -11.6 + y], [-8, -11 + y]], T, .5)); p.part(q => q.cap(5, -9.6 + y, 11, -15 + y, 2.4, 1.6, T).cap(11, -15 + y, 13.6, -17.4 + y, 1.6, 1.3, T)); p.part(q => q.ell(0, -9 + y, 8.4, 7, T)); for (const [x, z] of [[-4, -9], [-3, -8], [-2, -9], [-3, -10], [2, -7], [3, -6], [4, -7], [3, -8], [0, -12], [1, -12], [-5, -6], [-1, -5], [5, -10]]) p.dot(x, z + y, B[2]); p.line(-6, -13 + y, 6, -13 + y, B[2]); p.line(-6, -4 + y, 6, -4 + y, B[1]);
      const lid = an === 'a' && f ? 4 : an === 'z' ? f * .8 : 0; p.part(q => { q.ell(0, -15.6 + y - lid, 5, 1.8, T); q.ell(0, -18 + y - lid, 1.5, 1.5, B); });
      if (!hid) { const c = an === 'a' ? -6 : an === 's' ? f * -1.4 : f % 2 ? -.6 : 0; p.part(q => { q.ell(9, -4, 3.6, 2.8, K); }); for (const [x, s] of [[9, 0], [12, 1]]) { p.line(x, -6, x, -8 - s, K[4]); p.rect(x, -10 - s, 2, 2, INK).rect(x, -10 - s, 1, 1, R.white[4]); }
        p.part(q => q.cap(12, -2.4, 14.6, -2.4 + c * .5, 1.2, 1.1, K)); p.part(q => { q.ell(17.4, -3.4 + c, 2.8, 2.4, K); q.poly([[15.4, -4.4 + c], [16.4, -8.6 + c], [18.2, -5.4 + c]], K, .85); q.poly([[17.6, -4.4 + c], [21.6, -7 + c], [20, -2.8 + c]], K, .6); }); p.part(q => { q.cap(5, -2, 6.6, -.8, 1.2, 1.1, K); q.ell(8.2, -.8, 2, 1.7, K); }); } if (an === 'a' && f) for (let i = 0; i < 4; i++) p.part(q => q.ell(16 + i * 1.5, -17 - i * 3.4, 1.4 + i * .5, 1.3 + i * .4, R.white, { hi: 1, lo: .7 }));
    }
  }
});

/* ================= what they sound like ================= */
Object.assign(SFX, {
  woof(v) { for (const i of [0, .14]) { tone('sawtooth', 500, 190, .09, .1 * v, i); hiss(.06, .13 * v, 'bandpass', 900, 480, 1.6, i); } }, yip(v) { tone('sawtooth', 780, 430, .07, .08 * v); hiss(.04, .06 * v, 'bandpass', 1500, 900, 1.6); },
  mew(v) { glide('sawtooth', [[0, 520], [.08, 770], [.26, 700], [.42, 420]], .06 * v, 0, null, [7, 14], [1500, 2.4]); }, purr(v) { for (let i = 0; i < 10; i++) hiss(.07, .07 * v, 'lowpass', 260, 150, 1, i * .085); },
  chirr(v) { for (let i = 0; i < 4; i++) tone('sine', 1500 + Math.random() * 500, 2150, .05, .05 * v, i * .07); }, clap(v) { hiss(.05, .2 * v, 'lowpass', 1500, 300); tone('square', 210, 120, .05, .07 * v); tone('triangle', 920, 870, .08, .03 * v, .03); },
  clonk(v) { for (const f of [1180, 1770, 2950]) tone('sine', f, f * .99, .5, .06 * v); hiss(.04, .12 * v, 'highpass', 2600, 4000); }, scald(v) { hiss(.7, .14 * v, 'bandpass', 2600, 4300, 3); tone('sine', 1500, 2350, .6, .03 * v); }, blup(v) { tone('sine', 260, 540, .12, .1 * v); }
});

/* ================= who they are ================= */
const isFood = I => I.type === 'food' && !I.drink;
/* job: at first, at three hearts, at five. fav and ok: what goes down well */
const PETS = {
  dog: {
    n: 'Button', sp: 'Dog', t: 'petdog', snd: 'woof', soft: 'yip', fav: I => ['meat', 'bone', 'ham', 'roast'].includes(I.id), ok: isFood, favs: 'meat, and whatever it was attached to', he: 'he', amble: 40, lazy: .15, den: [[62.5, 105.6], [65, 108.4], [59.4, 106.6], [68.6, 107.6]], z: 2,
    job: ['Fetches whatever falls out of your reach', 'Digs up something buried once a day, out in the wild', 'Once a day, when you should have fallen, he stands over you until you get up'],
    come: '@ is already there. He was listening at the door.', go_: '@ goes home. He looks back four times.',
    lines: [['@ has brought you a stick. It is most of a tree.', '@ sits when you say sit. He also sits when you say anything else.'], ['@ has learned which boots are yours. He learned it by taking them.', '@ would like you to know that somebody walked past the farm. It was yesterday, but still.'], ['@ looks at you as though you had hung the moon, and might yet throw it.', '@ has decided that nothing is going to happen to you. He decided it out loud, several times, at night.']]
  },
  cat: {
    n: 'Tuppence', sp: 'Cat', t: 'petcat', snd: 'mew', soft: 'purr', fav: I => I.type === 'fish' || I.id.startsWith('smoked_'), ok: I => ['milk', 'cheese', 'egg', 'meat', 'crabmeat'].includes(I.id), favs: 'fish', he: 'she', amble: 26, lazy: .7, den: [[65.4, 103.9], [62.6, 104.2], [57.5, 105.4], [70.8, 104.8]], z: 2,
    job: ['Monsters drop a fifth more, and some mornings there is a present on the step', 'A present every morning, and she pins down whatever you are fighting', 'Better presents, and at night her luck is doubled'],
    come: '@ comes along. It happens to be the way that she was going.', go_: '@ has gone home. It was her idea.',
    lines: [['@ is looking at a spot just behind you. There is nothing behind you. She is still looking.', '@ accepts that you live here.'], ['@ has sat down on the exact thing that you needed.', '@ blinks at you, slowly. From a cat that is practically a letter.'], ['@ is asleep on your foot. You will have to live on this spot now.', 'If anybody asks, @ does not know you. But she has saved you a mouse.']]
  },
  snail: {
    n: 'Gerald', sp: 'Snail', t: 'petsnail', snd: 'blup', soft: 'blup', fav: I => ['cabbage', 'leek', 'seakale'].includes(I.id), ok: I => I.type === 'crop' && !['egg', 'milk'].includes(I.id), favs: 'cabbage', he: 'he', den: [[59.5, 106.6]], z: 2,
    job: ['Waters 10 dry plants before you are up. Nothing hurries when he is near', 'Waters 20 plants', 'Waters 40 plants, and whatever he has crossed grows faster'],
    come: '@ is coming with you. He is already there.', go_: '@ has gone home. He is already there.',
    lines: [['@ is here. You did not see him arrive. Nobody does.', 'You look at @. @ looks at you. It is hard to say how long this has been going on.'], ['@ has come a long way. You can tell by the line.', 'You turned round for a second, and @ is facing the other way. He looks pleased about it.'], ['@ was here before the farm. @ was here before the valley. You are almost sure of it.', 'You asked @ what the hurry was. It was a good minute before either of you laughed.']]
  },
  otter: {
    n: 'Pocket', sp: 'Otter', t: 'petotter', snd: 'chirr', soft: 'chirr', fav: I => ['crabmeat', 'lobster', 'oyster', 'trout'].includes(I.id), ok: I => I.type === 'fish' || I.id.startsWith('smoked_'), favs: 'shellfish, and trout', he: 'she', amble: 34, lazy: .5, den: [[50.6, 115.6], [49.4, 113.2], [51.8, 117.6]], z: 2,
    job: ['One catch in five, she brings you a second fish', 'One in three, and she dives for shells and pearls', 'The one that got away does not get away'],
    come: '@ comes along, and brings the stone.', go_: '@ goes home the wet way.',
    lines: [['@ shows you her stone. She does not let go of it.', '@ is wet. Now so are you.'], ['@ lets you hold the stone. She watches you the entire time.', '@ has eaten lunch off her own stomach, and would like to know what the plates are for.'], ['@ holds your hand, so that neither of you drifts off. It is what otters do.', '@ has given you the stone to look after. This is not a small thing. The stone is, but this is not.']]
  },
  bat: {
    n: 'Wick', sp: 'Bat', t: 'petbat', snd: 'squeak', soft: 'squeak', fav: I => ['strawberry', 'grape', 'berry', 'melon', 'honey', 'honey_strawberry'].includes(I.id), ok: I => I.type === 'crop' && !['egg', 'milk'].includes(I.id) || I.id.startsWith('honey'), favs: 'fruit', he: 'she', den: [[62.3, 103.5]], z: 2,
    job: ['Lights the way underground, and hovers over ore', 'Knows which rock the ladder is under', 'Shrieks when you are surrounded, and they all stop to hold their ears'],
    come: '@ lights up and comes along.', go_: '@ goes home, keeping to the lit side.',
    lines: [['@ holds her candle a little closer. It is broad daylight. You never know.', '@ would like it noted that caves are dark, and that nobody told her.'], ['@ asked whether there was anything under your bed. You looked, and there was not. Then she looked too.', '@ hangs upside down so that she can keep an eye on the floor.'], ['@ goes first now. She looks back, but she goes first.', '@ is still afraid of the dark. The dark is now a little afraid of @.']]
  },
  chest: {
    n: 'Clasp', sp: 'Very Young Chest', t: 'petchest', snd: 'clap', soft: 'clap', fav: I => ['amethyst', 'ruby', 'sapphire', 'pearl', 'amber', 'goldegg'].includes(I.id), ok: I => I.id.startsWith('bar_') || I.id === 'seaglass' || I.id === 'spoon', favs: 'anything that shines', he: 'it', amble: 30, lazy: .3, den: [[71, 104.4], [68.4, 104.2], [70, 106.2]], z: 3,
    job: ['Carries 6 things for you. Open it anywhere', 'Carries 12, and runs home to the shipping crate with them when you ask', 'Carries 18, and bites whoever hits you'],
    come: '@ hops after you with its lid clapping.', go_: '@ goes home. It tries to look like furniture.',
    lines: [['@ clatters. You think that it is saying something. It might only be the hinges.', '@ has been pretending to be a chest all morning. It is a chest. It is doing very well.'], ['@ hops up and down until you look inside. It is your own turnip, but it was very proud.', '@ has seen the shipping crate, and has been practising being large.'], ['@ has put your things in order. It did not know which order, so it has used all of them.', '@ bit a goblin on your behalf, and has kept you the sandal.']]
  },
  crab: {
    n: 'Earl', sp: 'Hermit Crab', t: 'petcrab', snd: 'clonk', soft: 'clonk', fav: I => ['bread', 'rusk', 'cheese', 'moontea', 'laverbread'].includes(I.id), ok: isFood, favs: 'whatever goes with tea', he: 'he', amble: 18, lazy: .4, den: [[66.6, 105.9], [69.2, 106], [67.6, 107]], z: 2,
    job: ['Takes one blow for you every 20 seconds', 'Every 14 seconds, and whoever struck it is scalded', 'Every 10 seconds, and he pours you tea when you are badly hurt'],
    come: '@ picks up his pot and comes along.', go_: '@ goes home for tea.',
    lines: [['@ puts out one eye, sees who it is, and puts out the other.', '@ would ask you in, but it is a teapot.'], ['@ raises his lid to you. You raise your hat to him. There is no telling who started it.', '@ has a new crack, and has hung a small picture over it.'], ['@ pours. He does not do that for everybody. He has done it for you, and once by accident.', '@ has said that the spare room is yours. There is no spare room. It is the thought.']]
  },
  goose: {
    n: 'Beatrice', sp: 'Goose', t: 'petgoose', snd: 'honk', soft: 'honk', fav: I => ['bread', 'oldcabbage', 'victoryroll'].includes(I.id), ok: I => I.type === 'crop' && !['egg', 'milk'].includes(I.id) || isFood(I), favs: 'bread', he: 'she', amble: 34, lazy: .15, den: [[56.4, 106.8], [60.4, 112], [54, 110], [64.4, 111]], z: 2,
    job: ['Fights beside you', 'Hits half as hard again', 'Honks at anybody about to strike, and they lose their place'],
    come: '@ comes running. It is not a graceful sight.', go_: '@ goes home. She takes her time about it.',
    lines: [['@ looks at your knees as if she were choosing one.', '@ hisses. It is friendly. It is as friendly as it gets.'], ['@ has seen off a cart. It was only delivering, but it knows now.', '@ walks one step behind you, like a bodyguard, or a bill.'], ['@ has put her head under your arm. You dare not move, and she knows it.', 'Somebody asked who is in charge at your farm. @ turned round.']]
  }
};
for (const k in PETS) PETS[k].k = k;
const PETKEYS = Object.keys(PETS), PETSLOTS = [0, 6, 12, 18];

/* ---- what is kept in the save: who lives with you, how much they like you, and who is out ---- */
const petS = () => { const S = G.stats.pets || (G.stats.pets = { own: {}, out: null, seen: {} }); if (G.stats.pet && !S.own.goose) { S.own.goose = { n: 'Beatrice', h: 40 }; if (G.stats.pet === 1 && !S.out) S.out = 'goose'; } return S; };
const petOwn = k => petS().own[k], petHearts = k => { const o = petOwn(k); return o ? clamp(Math.floor(o.h / 20), 0, 5) : 0; }, petLv = k => { const n = petHearts(k); return n > 4 ? 3 : n > 2 ? 2 : 1; };
const petOut = (k, lv = 1) => !!P && !P.dead && petS().out === k && !!petOwn(k) && petLv(k) >= lv, petSay = (k, s) => s.replace(/@/g, () => petOwn(k) ? petOwn(k).n : PETS[k].n);
const petWater = (x, y, r) => { for (let i = 0; i < 40; i++) { const g = i * 2.4, d = r * Math.sqrt((i + 1) / 40), X = x + Math.cos(g) * d, Y = y + Math.sin(g) * d, t = G.map.tile(X >> 4, Y >> 4); if (LIQ[t] && t !== T.LAVA) return [X, Y]; } return null; };
const petNight = () => G.time > 20.5 * 60 || G.time < 6.4 * 60;
function petLove(k, n, a) {
  const o = petOwn(k); if (!o) return; const was = petLv(k), h = petHearts(k); o.h = Math.min(100, o.h + n); if (a) { a.emo = ['heart', 1.8]; burst(a.x, a.y, 14, 'heal', 6, 30, { grav: -30 }); }
  if (petHearts(k) > h && petLv(k) === was) { if (a) floatText(a.x, a.y - 30, '+1 heart', '#ff9aa8', 1); } if (petLv(k) > was) { sfx('level'); toast(PETS[k].job[petLv(k) - 1], ['petpic', k], `${o.n} has got better at this`); chat('sys', `${o.n}: ${PETS[k].job[petLv(k) - 1].toLowerCase()}.`); fameSoon(); }
}

/* ================= getting about ================= */
const Pet = { a: null, home: {}, t: 0, by: null, st: {} };
const petActor = (k, x, y, o = {}) => Object.assign({ kind: 'pet', pk: k, type: PETS[k].t, team: 2, name: petOwn(k) ? petOwn(k).n : PETS[k].sp, x, y, r: 5, st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: 0, walk: 0, mass: 1, fly: 0, seed: PETKEYS.indexOf(k) * 1.7, cd: 1, z: 0, t: 1 + rnd() * 3 }, o);
function dropActor(a) { if (a) for (const m of [G.map, G.world]) if (m) { const i = m.actors.indexOf(a); if (i >= 0) m.actors.splice(i, 1); } }
function dropPet() { const a = Pet.a; Pet.a = null; dropActor(a); }
function petCall(k, quiet) {
  const S = petS(), was = S.out; if (!petOwn(k)) return; S.out = was === k ? null : k; if (G.stats.pet) G.stats.pet = S.out === 'goose' ? 1 : 2; if (Pet.a) { burst(Pet.a.x, Pet.a.y, 8, 'dust', 10, 50); dropPet(); } const h = Pet.home[k]; if (S.out && h) { dropActor(h); delete Pet.home[k]; }
  if (!quiet) { sfx(PETS[k].snd, P.x, P.y, .5); hint(petSay(k, S.out ? PETS[k].come : PETS[k].go_)); } UI.dirty = 1;
}
const callPet = () => petCall('goose');
/* the nearest place to (x, y) where somebody could stand */
function petSpot(m, x, y, r = 6) { for (let i = 0; i < 60; i++) { const a = i * 2.4, d = i * 1.7, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (!m.hits(X, Y, r)) return [X, Y]; } return [x, y]; }
const petStep = (a, dt) => { a.moving = Math.max(0, (a.moving || 0) - dt); if (a.emo && (a.emo[1] -= dt) <= 0) a.emo = null; if (a.sayT > 0) a.sayT -= dt; if (a.work > 0) a.work -= dt; if (a.hid > 0) a.hid -= dt; if (a.hitT > 0 && a.hitT - dt <= 0) a.an = null; };
/* a hit that counts as yours, so that what falls out of the loser is yours as well */
function petHit(a, T, d, o) { if (T.kind === 'mob' && !T.puppet) { T.by = T.by || new Map(); T.by.set(P, (T.by.get(P) || 0) + d); if (!T.tgt) T.tgt = P; } hurt(T, d, a, o); }
const petFoe = (a, r) => { let T = G.lastFoe; if (!T || T.dead || T.D && T.D.toy || P.combat <= 0 || dist(T.x, T.y, P.x, P.y) > r || !G.map.actors.includes(T)) T = null; return T; };
const flyTo = (a, x, y, sp, dt) => { const d = dist(a.x, a.y, x, y); if (d < 2) return true; const v = Math.min(d, sp * dt); a.vx = (x - a.x) / d; a.vy = (y - a.y) / d; a.x += a.vx * v; a.y += a.vy * v; if (Math.abs(a.vx) > .2) a.aim = a.vx < 0 ? Math.PI : 0; return false; };
/* the common way of coming along: keep up, stop when you stop, sit down when you dawdle */
function petFollow(a, dt, W = P, far = 30) {
  const d = dist(a.x, a.y, W.x, W.y), sp = W === P ? P.spd * (P.horse ? 2 : 1) : W.horse ? 230 : 125; if (d > 270 || W.horse && d > 130) { [a.x, a.y] = petSpot(G.map, W.x - Math.cos(W.aim) * 16, W.y - Math.sin(W.aim) * 12); a.pose = null; return; }
  if (PETS[a.pk].k === 'bat') { const s = Math.sin(G.clock * .9 + a.seed), X = W.x - Math.cos(W.aim) * 20 + s * 12, Y = W.y - 6 + Math.cos(G.clock * 1.3) * 7; flyTo(a, X, Y, clamp(d * 3.2, 30, 260), dt); return; }
  if (d > (a.run ? 26 : far)) { a.run = 1; a.pose = null; a.idle = 0; steer(a, W.x, W.y, Math.min(250, sp * (d > 70 ? 1.45 : .97)), dt); a.aim = Math.atan2(a.vy, a.vx); return; }
  a.run = 0; a.idle = (a.idle || 0) + dt; if (a.idle > 3 && !a.pose) { a.pose = 's'; a.aim = W.x < a.x ? Math.PI : 0; } if (a.idle > 45 && a.pose === 's') a.pose = 'z';
  if ((a.mut = (a.mut ?? 5) - dt) <= 0) { a.mut = 7 + rnd() * 16; if (!a.pose) a.aim = rnd() * TAU; if (rnd() < .35) { sfx(PETS[a.pk].soft, a.x, a.y, .3); a.emo = [rnd.pick(['note', '...', '!']), 1.4]; } }
}

/* ================= at work ================= */
const petWild = () => P.combat <= 0 && G.map === G.world && !inFarm(P.x >> 4, P.y >> 4) && G.map.region(P.x, P.y) !== 'town' && !G.bout;
const FINDS = [['gold', 6], ['bone', 3], ['oldboot', 1.4], ['amethyst', 3], ['sapphire', 1.3], ['ruby', 1.1], ['tonic', 3, 2], ['spoon', 2], ['bead', 2, 2], ['gobtoken', 2, 4], ['seed_moonpetal', 2, 3], ['seed_melon', 2, 3], ['bomb', 2, 2], ['pearl', .3], ['goldegg', .3]];
const DIVES = [['shell', 4], ['seaglass', 3], ['minnow', 2, 2], ['bead', 2], ['spoon', 1.2], ['oldboot', 1.2], ['pearl', .5], ['amber', .4]];
const GIFTS = [[['fiber', 3, 4], ['bone', 3], ['minnow', 3], ['gobtoken', 2, 2], ['bead', 2], ['oldboot', 1], ['egg', 2]], [['pelt', 3], ['perch', 3], ['trout', 3], ['amethyst', 2], ['spoon', 2], ['silk', 2, 2], ['fang', 2, 2], ['tonic', 2]], [['sapphire', 3], ['ruby', 3], ['ecto', 3, 2], ['embers', 2, 2], ['goldegg', 1], ['pearl', 1], ['amber', 1], ['amethyst', 3, 2]]];
const petPick = L => rnd.weighted(L, q => q[1]);
const GO = {
  dog(a, dt, lv, o) {
    const D = G.map.drops, M = a.mouth || (a.mouth = []); for (let i = M.length - 1; i >= 0; i--) if (!D.includes(M[i])) M.splice(i, 1); const s = a.flip ? -1 : 1; M.forEach((d, i) => { d.x = a.x + s * (10 + i % 3 * 3); d.y = a.y + .6 + i * .1; d.z = 7 + (i >> 1) * 3; d.vx = d.vy = d.vz = 0; d.t = clamp(d.t, .5, 90); });
    if (a.dig) { const g = a.dig; if (P.combat > 0 || G.map !== G.world || dist(P.x, P.y, g.x, g.y) > 270) { a.dig = null; a.sn = 20; } else { if (dist(a.x, a.y, g.x, g.y) > 9) { a.pose = null; steer(a, g.x, g.y, 165, dt); a.aim = Math.atan2(a.vy, a.vx); if ((g.w = (g.w || 0) + dt) > 6) a.dig = null; return; } g.t += dt; a.work = .2; if (rnd() < dt * 22) part(a.x + (a.flip ? -8 : 8), a.y, 2, (a.flip ? 1 : -1) * rnd.range(20, 70), rnd.range(-12, 12), rnd.range(50, 110), .5, rnd.pick(PAL.dust), 2, 300); if (g.t > 1.9) { const [id, , n = 1] = petPick(FINDS), x = a.x + (a.flip ? -10 : 10); if (id === 'gold') dropGold(x, a.y, 24 + P.lvl * 7); else dropItem(x, a.y, { id, n: rnd.int(1, n) }); for (const d of D.slice(-6)) d.dog = 9; burst(x, a.y, 2, 'dust', 16, 80); sfx('woof', a.x, a.y, .5); sfx('chest', a.x, a.y, .5); hint(`${o.n} has dug something up.`); o.dn = (o.dn || 0) + 1; a.dig = null; a.sn = 0; a.emo = ['heart', 1.4]; } return; } }
    if (lv > 1 && petWild()) { if (o.dd !== absDay()) { o.dd = absDay(); o.dn = 0; } if (o.dn < lv - 1 && (a.sn = (a.sn || 0) + dt) > 35) { const q = openSpot(P.x, P.y, 95); if (dist(q[0], q[1], P.x, P.y) > 36 && G.map.clearLine(P.x, P.y, q[0], q[1])) { a.dig = { x: q[0], y: q[1], t: 0 }; a.emo = ['!', 1.4]; sfx('woof', a.x, a.y, .6); return; } a.sn = 30; } }
    if (!D.includes(a.to)) a.to = null; if (!a.to && M.length < 2 + lv * 2) { let bd = 1e9; for (const d of D) { if (d.t < .7 || d.full > 0 || (d.dog || 0) > 1 || M.includes(d)) continue; const q = dist(d.x, d.y, P.x, P.y); if (q < (d.gold ? 74 : 54) || q > 215) continue; const e = dist(d.x, d.y, a.x, a.y); if (M.length && e > 46) continue; if (e < bd) { bd = e; a.to = d; } } }
    if (a.to) { a.pose = null; const d = a.to; if (dist(a.x, a.y, d.x, d.y) < 10) { d.dog = (d.dog || 0) + 1; M.push(d); a.to = null; if (M.length === 1) sfx('yip', a.x, a.y, .35); } else { steer(a, d.x, d.y, 205, dt); a.aim = Math.atan2(a.vy, a.vx); if ((a.lost = (a.lost || 0) + dt) > 5) { d.dog = 9; a.to = null; a.lost = 0; } } return; } a.lost = 0;
    if (M.length) { if (dist(a.x, a.y, P.x, P.y) > 26) { a.pose = null; steer(a, P.x, P.y, 215, dt); a.aim = Math.atan2(a.vy, a.vx); } else { M.forEach(d => { d.vz = 50; }); a.mouth = []; } return; } petFollow(a, dt);
  },
  cat(a, dt, lv) {
    if (a.leap > 0) { a.leap -= dt; const T = a.on; a.z = Math.sin(clamp(1 - a.leap / .32, 0, 1) * Math.PI) * 15; a.work = .1; if (T && !T.dead) { flyTo(a, T.x, T.y + 2, 230, dt); } if (a.leap <= 0) { a.z = 0; a.cd = 7.5; a.back = 1.1; if (T && !T.dead && dist(a.x, a.y, T.x, T.y) < T.r + 26) { petHit(a, T, 4 + P.lvl * 1.7, { kb: 10, stun: lv > 2 ? 1.5 : 1 }); burst(T.x, T.y, 14, 'dust', 8, 60); sfx('hit', a.x, a.y, .5); } } return; }
    if (lv > 1 && !(a.back > 0)) { const T = petFoe(a, 140); if (T && a.cd <= 0) { a.pose = null; const q = dist(T.x, T.y, a.x, a.y) - T.r; if (q > 48) { steer(a, T.x, T.y, 160, dt); a.aim = Math.atan2(a.vy, a.vx); } else { a.leap = .32; a.on = T; a.aim = T.x < a.x ? Math.PI : 0; sfx('mew', a.x, a.y, .5); } return; } } a.back = Math.max(0, (a.back || 0) - dt); petFollow(a, dt, P, 38);
  },
  /* nobody has ever seen him move. When you are looking elsewhere he is somewhere else */
  snail(a, dt, lv) {
    const cx = G.cam.x, cy = G.cam.y, w = View.vw / 2, h = View.vh / 2, seen = Math.abs(a.x - cx) < w + 24 && Math.abs(a.y - 8 - cy) < h + 24; a.away = seen ? 0 : (a.away || 0) + dt; a.moving = 0; a.aim = P.x < a.x ? Math.PI : 0;
    if ((P.combat > 0 || dist(a.x, a.y, P.x, P.y) > 620) && dist(a.x, a.y, P.x, P.y) > 120 && !P.horse) { [a.x, a.y] = petSpot(G.map, P.x + (rnd() < .5 ? -1 : 1) * rnd.range(46, 70), P.y + rnd.range(-20, 30)); a.away = 0; } else if (a.away > .5) { const mv = P.vx || P.vy, g = mv ? Math.atan2(P.vy, P.vx) + rnd.range(-.35, .35) : rnd() * TAU, c = Math.cos(g), s = Math.sin(g), k = Math.min(Math.abs(c) > .01 ? (w + 30) / Math.abs(c) : 1e9, Math.abs(s) > .01 ? (h + 34) / Math.abs(s) : 1e9), q = petSpot(G.map, cx + c * k, cy + s * k); a.x = q[0]; a.y = q[1]; a.away = -2.5; }
    if ((a.slo = (a.slo || 0) - dt) <= 0) { a.slo = .4; const r = [0, 62, 78, 96][lv]; for (const m of G.map.actors) if (m.kind === 'mob' && !m.dead && !(m.D && m.D.toy) && dist(m.x, m.y, a.x, a.y) < r + m.r) { if (!m.boss || lv > 2 && rnd() < .3) addStatus(m, 'slow', a, .7); if (rnd() < .4) part(m.x + rnd.range(-6, 6), m.y, 1, 0, 0, 6, .7, '#c9dcae', 2, 0); } }
  },
  otter(a, dt, lv, o) {
    if (G.fish) { const f = G.fish, g = Math.atan2(f.y - P.y, f.x - P.x), q = [P.x + Math.cos(g + 1.5) * 18 + Math.cos(g) * 4, P.y + Math.sin(g + 1.5) * 13 + 2]; if (dist(a.x, a.y, q[0], q[1]) > 8 && !(a.pose && dist(a.x, a.y, q[0], q[1]) < 20)) { a.pose = null; steer(a, q[0], q[1], 120, dt); a.aim = Math.atan2(a.vy, a.vx); } else { a.pose = 's'; a.aim = Math.cos(g) < 0 ? Math.PI : 0; } return; }
    if (a.dive) { const d = a.dive; if (d.s === 0) { a.pose = null; d.t += dt; const was = [a.x, a.y]; steer(a, d.x, d.y, 150, dt); a.aim = Math.atan2(a.vy, a.vx); if (dist(a.x, a.y, d.x, d.y) < 14 || d.t > .5 && dist(a.x, a.y, ...was) < .3) { d.s = 1; d.t = 0; a.hid = 3; d.b = [a.x, a.y]; burst(d.x, d.y, 2, 'water', 14, 80); sfx('splash', d.x, d.y, .6); } if (d.t > 5) a.dive = null; } else { d.t += dt; a.hid = Math.max(a.hid, .1); if (rnd() < dt * 5) part(d.x + rnd.range(-6, 6), d.y + rnd.range(-3, 3), 0, 0, 0, 16, .5, '#e6f6ff', 1, 0); if (d.t > 2.8) { a.hid = 0; burst(d.x, d.y, 2, 'water', 16, 90); sfx('splash', d.x, d.y, .6); const [id, , n = 1] = petPick(DIVES); dropItem(a.x, a.y, { id, n: rnd.int(1, n) }); a.work = .9; sfx('chirr', a.x, a.y, .6); hint(`${o.n} came up with something.`); o.vn = (o.vn || 0) + 1; a.dive = null; a.sn = 0; } } return; }
    if (lv > 1 && P.combat <= 0 && !G.bout && !G.map.floor) { if (o.vd !== absDay()) { o.vd = absDay(); o.vn = 0; } if (o.vn < 3 && (a.sn = (a.sn || 0) + dt) > 40) { a.sn = 34; const w = petWater(P.x, P.y, 110); if (w) { a.dive = { x: w[0], y: w[1], s: 0, t: 0 }; a.emo = ['!', 1]; } } } petFollow(a, dt);
  },
  bat(a, dt, lv) {
    a.z = 10 + Math.sin(G.clock * 3.4 + a.seed) * 2.6; a.pose = null; const m = G.map; let W = null; if (lv > 2 && a.cd <= 0 && P.combat > 0) { const L = m.actors.filter(b => b.kind === 'mob' && !b.dead && !b.boss && b.tgt && !(b.D && b.D.toy) && dist(b.x, b.y, P.x, P.y) < 92); if (L.length > 2) { a.cd = 16; a.work = .6; sfx('squeak', a.x, a.y); sfx('zap', a.x, a.y, .4); for (let i = 0; i < 3; i++) later(i * .1, () => ring(a.x, a.y - 18, 8, 60 + i * 20, .4, '#dfacf0', 2)); for (const b of L) addStatus(b, 'stun', a, 1.3); } }
    if (m.floor && P.combat <= 0) { if (m.ladder) { if (dist(m.ladder.x, m.ladder.y, P.x, P.y) > 44) W = m.ladder; } else if (lv > 1 && m.ladderRock && !m.ladderRock.gone && m.props.includes(m.ladderRock)) W = m.ladderRock; else { let bd = 250; for (const p of m.rocks || []) if (p.k === 'ore' && !p.gone) { const d = dist(p.x, p.y, P.x, P.y); if (d < bd) { bd = d; W = p; } } } }
    if (W) { const d = dist(W.x, W.y, P.x, P.y), k = Math.min(1, 92 / d); flyTo(a, P.x + (W.x - P.x) * k + Math.sin(G.clock * 2) * 5, P.y + (W.y - P.y) * k + 3, 170, dt); if (d < 92 && a.told !== W) { a.told = W; sfx('squeak', a.x, a.y, .5); a.emo = ['!', 1.2]; } return; } petFollow(a, dt);
  },
  chest(a, dt, lv, o) {
    if (a.hid > 0) { a.x = P.x - 14; a.y = P.y + 8; if (a.hid - dt <= .05) { [a.x, a.y] = petSpot(G.map, P.x - 16, P.y + 8); a.hid = 0; burst(a.x, a.y, 8, 'dust', 10, 60); sfx('clap', a.x, a.y, .7); a.emo = ['note', 1.6]; hint(`${o.n} is back, and ready for more.`); } return; }
    const B = Pet.by; if (lv > 2 && B && !B.dead && a.cd <= 0 && G.map.actors.includes(B) && dist(B.x, B.y, P.x, P.y) < 120) { a.pose = null; if (dist(a.x, a.y, B.x, B.y) - B.r > 15) { steer(a, B.x, B.y, 185, dt); a.aim = Math.atan2(a.vy, a.vx); } else { a.cd = 4.5; Pet.by = null; a.work = .3; petHit(a, B, 10 + P.lvl * 3.2, { kb: 80 }); sfx('clap', a.x, a.y); floatText(a.x, a.y - 26, 'Snap', '#ffe27a', 1); } return; } petFollow(a, dt);
  },
  crab(a, dt, lv) { if (lv > 2 && P.hp < P.maxHp * .42 && P.combat > 0 && !(a.tea > 0)) { a.tea = 45; a.work = .9; const h = Math.round(P.maxHp * .22); P.hp = Math.min(P.maxHp, P.hp + h); floatText(P.x, P.y - 28, '+' + h, '#a5e86a', 1); burst(P.x, P.y, 14, 'heal', 8, 40, { grav: -30 }); sfx('scald', a.x, a.y, .6); hint('Tea.'); } a.tea = Math.max(0, (a.tea || 0) - dt); a.blk = Math.max(0, (a.blk || 0) - dt); if (a.work > 0 && a.work < .6 && a.blk > 0) return; petFollow(a, dt); },
  goose(a, dt, lv) {
    if (lv > 2 && P.combat > 0 && (a.hk = (a.hk || 0) - dt) <= 0) { const L = G.map.actors.filter(b => b.kind === 'mob' && !b.boss && !b.dead && !b.puppet && b.state === 'wind' && dist(b.x, b.y, a.x, a.y) < 84); if (L.length) { a.hk = 5; a.hitT = .3; sfx('honk', a.x, a.y, .6); ring(a.x, a.y - 14, 8, 70, .35, '#ffe27a', 3); for (const b of L) { b.state = 'chase'; b.cd = .9; b.atk = null; b.emo = ['?', 1]; } } }
    const T = petFoe(a, 130); if (T) { a.pose = null; const q = dist(T.x, T.y, a.x, a.y) - T.r; a.aim = angLerp(a.aim, Math.atan2(T.y - a.y, T.x - a.x), .2); if (q > 12) steer(a, T.x, T.y, 118, dt); else if (a.cd <= 0) { a.cd = 1.15; a.hitT = .22; petHit(a, T, (2 + P.lvl * 1.1) * [1, 1, 1.5, 1.8][lv], { kb: 24 }); if (rnd() < .25) sfx('honk', a.x, a.y, .35); } return; } petFollow(a, dt);
  }
};
/* ---- where their work touches the rules of the game ---- */
const petLuck = () => petOut('cat') ? 1.2 * (petLv('cat') > 2 && petNight() ? 1.35 : 1) : 1;
function petBlock(by) {
  const a = Pet.a; if (!petOut('crab') || !a || a.pk !== 'crab' || a.blk > 0 || dist(a.x, a.y, P.x, P.y) > 90) return false; const lv = petLv('crab'); a.blk = [0, 20, 14, 10][lv]; a.x = lerp(a.x, P.x, .7); a.y = lerp(a.y, P.y, .7) + 1; a.pose = null; a.hidden = .45; a.work = 1; P.iv = Math.max(P.iv, .35); sfx('clonk', P.x, P.y); floatText(P.x, P.y - 30, 'Clonk', '#dfe6ee', 1); burst(a.x, a.y, 10, 'bone', 8, 70); shake(1.4);
  if (lv > 1) later(.35, () => { sfx('scald', a.x, a.y, .7); for (let i = 0; i < 12; i++) part(a.x + rnd.range(-8, 8), a.y, 16 + rnd() * 10, rnd.range(-40, 40), rnd.range(-16, 16), 40, .7, '#ffffff', 3, -30, { ghost: 1 }); for (const b of G.map.actors.slice()) if (b.kind === 'mob' && !b.dead && dist(b.x, b.y, a.x, a.y) < 58 + b.r) petHit(a, b, 6 + P.lvl * 1.9, { kb: 130, eff: 'burn' }); }); return true;
}
function petSave() {
  const a = Pet.a, o = petOwn('dog'); if (!petOut('dog', 3) && !(petS().out === 'dog' && o && petLv('dog') > 2)) return false; if (o.sv === absDay()) return false; o.sv = absDay(); P.dead = 0; P.hp = Math.round(P.maxHp * .5); P.iv = 3; P.st = {}; P.atk = P.act = null; if (a) { a.x = P.x + 12; a.y = P.y + 2; a.pose = null; a.emo = ['!', 2]; }
  for (const i of [0, .3, .62]) later(i, () => { sfx('woof', P.x, P.y, 1); ring(P.x, P.y - 6, 10, 90, .4, '#ffe9a8', 3); }); for (const b of G.map.actors) if (b.kind === 'mob' && !b.dead && dist(b.x, b.y, P.x, P.y) < 110) { const g = Math.atan2(b.y - P.y, b.x - P.x); b.kx = (b.kx || 0) + Math.cos(g) * 220 / (b.mass || 1); b.ky = (b.ky || 0) + Math.sin(g) * 220 / (b.mass || 1); addStatus(b, 'stun', null, 1.4); }
  shake(5); FX.flash = .6; FX.flashC = '#fff0c0'; bannerText('Get up', `${o.n} will not have it`); chat('sys', `${o.n} stood over you until you got up. He will do that once a day.`); return true;
}
/* two halves of a day by the water */
const petTwin = I => { const a = Pet.a; if (!petOut('otter') || !a || rnd() > [0, .2, .33, .45][petLv('otter')]) return; later(.7, () => { if (Pet.a !== a) return; a.pose = null; a.work = 1.1; sfx('chirr', a.x, a.y, .7); burst(a.x, a.y, 4, 'water', 10, 60); dropItem(a.x, a.y, { id: I.id, n: 1 }); floatText(a.x, a.y - 30, 'And one more', '#b5e6ee', 1); }); };
const petCaught = f => { const a = Pet.a; if (!petOut('otter', 3) || !a || rnd() > .6) return false; a.work = 1.2; a.pose = null; sfx('chirr', a.x, a.y, .8); floatText(a.x, a.y - 30, 'Got it', '#b5e6ee', 1); hint(`It got away, but not from ${petOwn('otter').n}.`); return true; };
function petDay(rep) {
  const W = G.world, S = petS(), say = s => { rep.note = `${rep.note ? rep.note + ' ' : ''}${s}`; }; if (S.own.snail) { let n = [0, 10, 20, 40][petLv('snail')]; const L = [...W.soil.values()].filter(s => s.c && !s.w && !cropReady(s.c)), done = Math.min(n, L.length); for (let i = L.length - 1; i > 0; i--) { const j = rnd.int(0, i); [L[i], L[j]] = [L[j], L[i]]; } for (const s of L.slice(0, n)) { s.w = 1; if (petLv('snail') > 2) s.c.a += .15; } if (done) say(`${S.own.snail.n} has watered ${done > 1 ? done + ' plants' : 'a plant'}. Nobody saw him do it.`); }
  if (S.own.cat && !S.own.cat.g) { const lv = petLv('cat'); if (lv > 1 || rnd() < .55) { const [id, , n = 1] = petPick(GIFTS[rnd() < .25 ? Math.max(0, lv - 2) : lv - 1]); S.own.cat.g = [id, rnd.int(1, n)]; } }
}

/* ================= one step of everybody ================= */
function petTick(dt) {
  if ((Pet.t -= dt) <= 0) { Pet.t = .5; petSettle(); petStrays(); petGhosts(); } if (Pet.by && (Pet.byT = (Pet.byT || 0) + dt) > 4) { Pet.by = null; Pet.byT = 0; }
  if (G.map === G.world) for (const k in Pet.home) { const a = Pet.home[k]; if (dist(a.x, a.y, G.cam.x, G.cam.y) < 460) { petStep(a, dt); petHome(a, dt); } } for (const k in Pet.st) { const a = Pet.st[k]; if (a) { petStep(a, dt); if (STRAYS[k].tick) STRAYS[k].tick(a, dt); } } if (Pet.gh) for (const a of Pet.gh) { petStep(a, dt); a.cd -= dt; if (a.pk === 'bat') a.z = 10 + Math.sin(G.clock * 3.4) * 2.6; petFollow(a, dt, a.of, 28); }
  P.still = P.vx || P.vy ? 0 : (P.still || 0) + dt; const S = petS(), k = S.out; if (!k || !PETS[k] || !S.own[k] || P.dead) { if (Pet.a) dropPet(); return; } let a = Pet.a; const o = S.own[k]; if (!a || a.pk !== k || !G.map.actors.includes(a)) { dropPet(); const q = petSpot(G.map, P.x - 14, P.y + 8); a = Pet.a = petActor(k, q[0], q[1], { party: 1 }); G.map.actors.push(a); }
  petStep(a, dt); a.cd -= dt; if (a.hidden > 0) a.hidden -= dt; if (a.leap === undefined && a.z && k !== 'bat') a.z = 0; if (o.wd !== absDay()) { o.wd = absDay(); o.w = 0; } if (o.w < 8 && !UI.modal && (a.walkT = (a.walkT || 0) + dt) > 40) { a.walkT = 0; o.w++; petLove(k, 1); }
  GO[k](a, dt, petLv(k), o);
}
/* everybody who is not out is on the farm, unless they are not */
function petSettle() {
  const W = G.world, S = petS(); if (!W) return; for (const k in S.own) { if (!PETS[k] || S.out === k) continue; let a = Pet.home[k]; if (!a || !W.actors.includes(a)) { const D = PETS[k].den[0], q = petSpot(W, D[0] * 16, D[1] * 16); a = Pet.home[k] = petActor(k, q[0], q[1], { home: 1 }); W.actors.push(a); } } for (const k in Pet.home) if (S.out === k || !S.own[k]) { dropActor(Pet.home[k]); delete Pet.home[k]; }
  const g = S.own.cat && S.own.cat.g, p = Pet.pr; if (g && ITEMS[g[0]] && (!p || !W.props.includes(p))) Pet.pr = deco(W, 'present', 64.1, 104.3, { r: 4, solid: 0, act: 'present', reach: 24, spr: () => petGift(g[0]) }); else if (!g && p) { if (W.props.includes(p)) W.remove(p); Pet.pr = null; }
}
/* left on the step, on a leaf, which is a cat's idea of a plate */
const petGift = id => sprite('gift' + id, 22, 20, 11, 15, p => { p.part(q => q.ell(0, 0, 9, 3.4, R.leaf, { d: .4 })); p.line(-7, 0, 7, 0, R.leaf[1]); const art = ITEMS[id].ic, ox = p.ox, oy = p.oy; p.at(ox, oy - 6, 0, .62); (ICON_ART[art[0]] || ICON_ART.stone)(p, art[1]); p.at(ox, oy); });
ACTS.present = { label: () => `See what ${petOwn('cat') ? petOwn('cat').n : 'the cat'} brought`, fn: p => { const o = petOwn('cat'), g = o && o.g; if (!g) return; if (giveItem(g[0], g[1]) === g[1]) { hint('Your bag is full.'); return; } o.g = null; G.world.remove(p); Pet.pr = null; sfx('pick'); hint(petSay('cat', rnd.pick(['@ is watching, to see that you are grateful.', 'It is still warm. @ looks modest.', '@ would like you to know that there was a struggle.', 'It has been arranged. @ takes these things seriously.']))); petLove('cat', 2, Pet.home.cat || Pet.a); } };
function petHome(a, dt) {
  const D = PETS[a.pk], k = a.pk, night = petNight(), near = dist(a.x, a.y, P.x, P.y); a.name = petOwn(k) ? petOwn(k).n : D.n;
  if (k === 'snail') { const vis = near < Math.max(View.vw, View.vh) * .5 + 40; a.away = vis ? 0 : (a.away || 0) + dt; a.moving = 0; if (!vis && a.away > 4) { a.away = 0; const L = [[59.5, 106.6, 0], [64, 103.2, 47], [69.6, 103.9, 17], [60.4, 104.7, 0], [65.9, 107, 27], [49.6, 113.6, 0], [57.6, 101.9, 12], [66.4, 111.5, 0], [54.4, 113, 0], [62, 109.2, 0]], q = rnd.pick(L); a.x = q[0] * 16; a.y = q[1] * 16; a.z = q[2]; a.aim = rnd() < .5 ? 0 : Math.PI; } return; }
  if (k === 'bat') { if (!night) { if (a.pose !== 'z') { const [x, y] = [D.den[0][0] * 16, D.den[0][1] * 16]; if (flyTo(a, x, y, 90, dt)) { a.pose = 'z'; } a.z = lerp(a.z, 1, dt * 2); } else a.z = 1; return; } a.pose = null; a.z = 14 + Math.sin(G.clock * 3 + 1) * 4; const g = G.clock * .5; flyTo(a, 62 * 16 + Math.cos(g) * 74, 107 * 16 + Math.sin(g * 1.7) * 38, 70, dt); return; }
  /* he has been waiting all day for exactly this */
  if (k === 'dog' && near < 190 && near > 30 && a.hi !== absDay() * 10 + (Pet.trip || 0)) { a.pose = null; a.go = null; steer(a, P.x, P.y, 190, dt); a.aim = Math.atan2(a.vy, a.vx); if (near < 40) { a.hi = absDay() * 10 + (Pet.trip || 0); a.emo = ['heart', 1.8]; sfx('woof', a.x, a.y, .5); a.t = 4; } return; }
  if (a.go) { const was = a.stuck; if (steer(a, a.go[0], a.go[1], D.amble || 30, dt) || (a.goT -= dt) <= 0) { a.go = null; a.t = 4 + rnd() * 10; a.pose = rnd() < (night ? .92 : D.lazy || .3) ? 'z' : rnd() < .7 ? 's' : null; if (a.pose === 'z') a.t *= 3; } else if (Math.abs(a.vx) > .1) a.aim = Math.atan2(a.vy, a.vx); return; }
  if (near < 46 && !a.moving && !night && a.pose === 'z' && k !== 'cat') { a.pose = 's'; } if (near < 60 && a.pose !== 'z') a.aim = P.x < a.x ? Math.PI : 0;
  if ((a.t -= dt) <= 0) { const q = rnd.pick(D.den); a.go = petSpot(G.world, q[0] * 16 + rnd.range(-22, 22), q[1] * 16 + rnd.range(-10, 14)); a.goT = 9; a.pose = null; if (rnd() < .3 && near < 200) sfx(D.soft, a.x, a.y, .3); }
}
Bus.on('region', () => { if (P && G.map === G.world && !inFarm(P.x >> 4, P.y >> 4)) Pet.trip = (Pet.trip || 0) + 1; });
/* the animals of the people you play with */
function petGhosts() {
  const L = Pet.gh || (Pet.gh = []); for (let i = L.length - 1; i >= 0; i--) { const a = L[i], r = a.of.r_; if (a.of.gone || !G.map.actors.includes(a.of) || !r || !r.pet || r.pet[0] !== a.pk) { dropActor(a); L.splice(i, 1); } else { a.name = r.pet[1]; if (!G.map.actors.includes(a)) G.map.actors.push(a); } }
  for (const b of G.map.actors) if (b.kind === 'peer' && b.r_ && b.r_.pet && !L.some(a => a.of === b)) { const a = petActor(b.r_.pet[0], b.x - 12, b.y + 6, { ghost: 1, of: b, name: b.r_.pet[1] }); L.push(a); G.map.actors.push(a); }
}
/* what everybody else is told, and how much of it is believed */
const petCard = () => { const S = petS(); return S.out && S.own[S.out] ? [S.out, S.own[S.out].n] : 0; }, petRead = q => Array.isArray(q) && PETKEYS.includes(q[0]) ? [q[0], (typeof q[1] === 'string' && okText(q[1], 12)) || PETS[q[0]].n] : null;
/* which picture, for anything on the map that is one of these */
const petPose = (a, an, f) => {
  const c = G.clock + (a.seed || 0); if (a.pk === 'bat') { if (a.pose === 'z') return ['z', Math.floor(c * 1.1) & 1]; View.lights.push([a.x + (a.flip ? -6 : 6), a.y - (a.z || 0) - 10, G.map.floor ? 74 : 46, 'fire', .95]); return a.work > 0 ? ['a', Math.floor(c * 12) & 1] : ['w', Math.floor(c * 9) & 3]; }
  if (a.pk === 'crab' && a.hidden > 0) return ['a', 0]; if (a.pk === 'crab' && a.work > 0) return ['a', 1]; if (a.work > 0) return ['a', a.pk === 'cat' || a.pk === 'chest' ? 1 : Math.floor(c * 9) & 1]; if (an !== 'i') return [an, f]; if (a.pose) return [a.pose, Math.floor(c * (a.pose === 'z' ? .8 : 1.4)) & 1]; return [an, f];
};

/* ================= strays: how each of them turns up ================= */
const talkBox = (k, who, role, text, opts) => UI.dialog({ who, role, pet: k, text, opts, tone: 1 });
const STRAYS = {
  dog: { when: () => G.map === G.world && postS().sent.dog, at: () => [G.world, 63.9 * 16, 107.6 * 16], pose: 's', label: 'Look at the dog', talk: () => talkBox('dog', 'A Dog', 'Several sorts, in one coat', 'The dog looks at you. It looks at your house. It looks at you. It is clear that the matter has been discussed already, and that it went well.', [['Come in, then', () => petAdopt('dog'), 'g'], ['Not today', () => { petLines('The dog stays exactly where it is. It has all day.'); }]]) },
  cat: { when: () => G.map === G.world && absDay() >= 4 && P.met && P.met.garrick, at: () => [G.world, 93 * 16, 108 * 16], pose: 's', label: 'Look at the cat', talk: () => {
    const S = petS().seen, s = held(), I = IT(s), day = absDay(); if (S.catd === day) return talkBox('cat', 'A Cat', 'Of no fixed address', 'She has eaten today. She would like you to stop looking as if you had something to do with it.', [['Leave her to it', null]]); if (!I || I.type !== 'fish') return talkBox('cat', 'A Cat', 'Of no fixed address', 'A ginger cat is sitting here as though the inn belonged to her. She looks at your hands. There is no fish in them. She finds a wall to look at instead.', [['Come back with a fish', null]]);
    return talkBox('cat', 'A Cat', 'Of no fixed address', 'The cat looks at the fish. She looks at you. She is prepared to overlook you.', [[`Give her the ${I.name.toLowerCase()}`, () => { if (!held() || held().id !== I.id) return; takeItem(I.id, 1); S.catd = day; S.cat = (S.cat || 0) + 1; sfx('eat'); const a = Pet.st.cat; if (a) a.emo = ['heart', 1.8]; if (S.cat > 2) { sfx('mew'); petAdopt('cat', 'She eats it, washes, gets up, and walks off in the direction of your farm. She does not look round to see whether you are coming. It is her farm now.'); } else petLines(['', 'She eats it with her back to you. It is a start.', 'She eats it facing you. This is a great honour, and she will deny it tomorrow.'][S.cat]); }, 'g'], ['Keep the fish', null]]);
  } },
  snail: { when: () => { const S = petS().seen; if (G.map === G.world && G.rain && absDay() >= 5) S.snail = 1; return G.map === G.world && S.snail; }, at: () => [G.world, 62 * 16, 106.9 * 16], pose: 's', label: 'Look at the snail', talk: () => talkBox('snail', 'A Snail', 'In sunglasses, possibly', 'There is a snail in front of your house. He was not there a moment ago. He looks at you calmly, and you get the feeling that you are the one who has just arrived.', [['Good morning', () => petAdopt('snail'), 'g'], ['Carry on', () => petLines('He does. It is hard to tell, but he does.')]]) },
  bat: { when: () => G.map.floor > 5 && !G.map.ladderKills, at: () => { const m = G.map, s = m.start; for (let i = 0; i < 80; i++) { const g = rnd() * TAU, r = rnd.range(60, 170), x = s[0] + Math.cos(g) * r, y = s[1] + Math.sin(g) * r; if (!m.hits(x, y, 9) && m.clearLine(s[0], s[1], x, y)) return [m, x, y]; } return null; }, tick: (a) => { a.z = 0; a.pose = null; }, label: 'Look at the bat', talk: () => {
    const n = countItem('torch'); return talkBox('bat', 'A Bat', 'Close to a candle', 'A bat is sitting very close to the end of a candle. When the flame jumps, so does she. You did not know that bats could be afraid of the dark. She did not know that there was going to be so much of it.', n ? [['Give her a torch', () => { if (takeItem('torch', 1)) petAdopt('bat', 'She tries the torch, which is bigger than she is, and gives it back. But she has seen that you carry spares. From now on she goes where you go.'); }, 'g'], ['Leave her', null]] : [['You need a torch to give her', null]]); } },
  chest: { when: () => G.map.floor > 10 && !G.map.ladderKills, at: () => STRAYS.bat.at(), label: 'Look at the small chest', talk: () => talkBox('chest', 'A Very Small Chest', 'It is shaking', 'This chest is a good deal smaller than the others, and it is trying to look like a rock. When you reach for the lid it growls. Then it sneezes, and four gold coins come out.', [['Feed it 400 gold', () => { if (P.gold < 400) { hint('You have not got 400 gold on you. It can hear that.'); sfx('no'); return; } gold(-400); sfx('coin'); sfx('clap'); petAdopt('chest', 'It eats the lot, purse and all, and burps, which sounds like a hinge. You are its mother now.'); }, 'y'], ['Leave it alone', null]]) },
  otter: { when: () => petS().seen.otter > 2 && !Pet.oa && !G.map.floor && petWater(P.x, P.y, 120), at: () => { const q = petSpot(G.map, P.x + 20, P.y + 4); return [G.map, q[0], q[1]]; }, label: 'Look at the otter', talk: () => { const own = back => () => { petAdopt('otter', back ? 'She takes the stone back, and looks at you in a new way. It seems that this was the right answer.' : 'You put the stone in your pocket. She looks at the pocket, nods, and gets in next to it as far as she can.'); if (back) petLove('otter', 15); }; return talkBox('otter', 'An Otter', 'With a clear conscience', 'The otter is back. She has had three fish from you, and it looks as though she has been thinking about that. She takes a stone out from under her arm, turns it over, and puts it in your hand. It is plainly the good stone.', [['Keep the stone', own(0), 'g'], ['Give the stone back', own(1), 'g']]); } }
};
const petLines = t => { hint(t); };
/* somebody helps herself to your catch. It takes three before she thinks about it */
function petThief(I) {
  const S = petS(); if (S.own.otter || S.seen.otter > 2 || Pet.oa || G.map.floor || P.sk.fishing.l < 3) return false; S.seen.ot = (S.seen.ot || 0) + 1; const n = S.seen.otter || 0; if (S.seen.ot < 3 || rnd() > .3 + (S.seen.ot - 3) * .1) return false; S.seen.ot = 0; S.seen.otter = n + 1; const q = petSpot(G.map, P.x + (rnd() < .5 ? -16 : 16), P.y + 3), a = petActor('otter', q[0], q[1], { work: 1.4, aim: q[0] < P.x ? 0 : Math.PI }); G.map.actors.push(a); sfx('chirr', a.x, a.y); burst(a.x, a.y, 4, 'water', 14, 70);
  hint([`An otter has had your ${I.name.toLowerCase()}.`, `It is the same otter. That was your ${I.name.toLowerCase()}.`, `Gone again. She looked sorry, but only on the way in.`][n]); Pet.oa = a; later(1.5, () => { burst(a.x, a.y, 4, 'water', 14, 80); sfx('splash', a.x, a.y, .7); dropActor(a); later(2.4, () => { Pet.oa = null; if (n === 2) { Pet.t = 0; hint('The otter is back. She has brought something.'); sfx('chirr'); } }); }); return true;
}
function petStrays() {
  const S = petS(); for (const k in STRAYS) { const D = STRAYS[k]; let a = Pet.st[k]; if (a && (S.own[k] || !G.map.actors.includes(a))) { dropActor(a); a = Pet.st[k] = null; } if (a || S.own[k] || G.bout || !D.when()) continue; if (G.map.floor && Pet.fl === G.map && Pet.fk === k) continue; const q = D.at(); if (!q) continue; if (G.map.floor) { if (k === 'chest' && Pet.st.bat) continue; Pet.fl = G.map; Pet.fk = k; } const p = petSpot(q[0], q[1], q[2]); a = Pet.st[k] = petActor(k, p[0], p[1], { stray: 1, pose: D.pose || null, aim: P.x < p[0] ? Math.PI : 0, name: PETS[k].sp }); G.map.actors.push(a); }
  for (const k in Pet.st) { const a = Pet.st[k]; if (!a) continue; a.aim = P.x < a.x ? Math.PI : 0; if (!a.emo && dist(a.x, a.y, P.x, P.y) < 150 && rnd() < .22) a.emo = ['...', 1.6]; }
}
function petAdopt(k, text) {
  const S = petS(); if (S.own[k]) return; S.own[k] = { n: PETS[k].n, h: 12, d: absDay() }; dropActor(Pet.st[k]); Pet.st[k] = null; if (k === 'chest') S.own[k].inv = Array(18).fill(null); if (!S.out) petCall(k, 1); else petSettle(); sfx('quest'); burst(P.x, P.y, 14, 'heal', 10, 40, { grav: -30 }); chat('loot', `${PETS[k].sp === 'Very Young Chest' ? 'A very young chest' : `A ${PETS[k].sp.toLowerCase()}`} has come to live with you.`); saveGame(1); UI.nameIt(k, text || petFirst[k]);
}
const petFirst = { dog: 'The dog goes in ahead of you, looks into every room, and comes back to report. There is only the one room, but it takes him some time.', snail: 'You go in to put the kettle on. When you come out he is on the roof.', crab: 'Something inside takes the lid out of your hand and puts it back on. Then two eyes come out under the spout, have a look at you, and decide in your favour. It says EARL on the bottom of the pot. The rest has worn off.' };

/* the teapot in Loveday's window */
item('earlpot', { name: 'Teapot, Occupied', type: 'key', stack: 1, val: 0, buy: 1600, ic: ['petpic', 'crab:z'], desc: 'Willow pattern, one careful owner, still inside. Click it to lift the lid.', gone: () => !!P && (countItem('earlpot') > 0 || !!petOwn('crab')), use: () => { if (!takeItem('earlpot', 1)) return; UI.close(); petAdopt('crab'); } });
SHOPS.curio.list.splice(6, 0, 'earlpot'); ITEMS.horsewhistle.gone = () => !!P && countItem('horsewhistle') > 0;

/* ================= you and them ================= */
const petEats = (k, s) => { const I = s && IT(s); return !I || I.uniq || k === 'chest' && I.type === 'weapon' ? 0 : PETS[k].fav(I) ? 2 : PETS[k].ok(I) ? 1 : 0; };
const petLabel = a => {
  if (a.stray) return STRAYS[a.pk].label; if (a.ghost) return 'Pat ' + a.name; const k = a.pk, o = petOwn(k), s = held(); if (!o) return 'Pat'; if (o.p !== absDay()) return `Pat ${o.n}${k === 'goose' && petLv(k) < 2 ? ', carefully' : ''}`; if (o.f !== absDay() && petEats(k, s)) return `Give ${o.n} the ${ITEMS[s.id].name.toLowerCase()}`; return k === 'chest' ? `Open ${o.n}` : `Talk to ${o.n}`;
};
function petPat(a) { const k = a.pk, o = petOwn(k); o.p = absDay(); a.pose = k === 'bat' && a.home ? a.pose : 's'; a.idle = 1; a.t = Math.max(a.t || 0, 3); P.aim = Math.atan2(a.y - P.y, a.x - P.x); sfx(PETS[k].soft, a.x, a.y, .7); petLove(k, 6, a); }
function petFeed(a, k) {
  const o = petOwn(k), s = held(), g = petEats(k, s); if (!g || o.f === absDay()) return false; const n = ITEMS[s.id].name.toLowerCase(); s.n--; if (s.n <= 0) P.inv[P.hot] = null; recalc(); Bus.emit('inv'); o.f = absDay(); sfx('eat', a.x, a.y); petLove(k, g > 1 ? 14 : 7, a); a.pose = 's'; a.t = Math.max(a.t || 0, 3);
  hint(petSay(k, g > 1 ? rnd.pick([`The ${n} is gone. @ is looking for the rest of it.`, `That was the right ${n}. @ will remember this.`, `@ has eaten the ${n} and is looking at your hand.`]) : rnd.pick([`@ eats the ${n}, out of politeness.`, `@ will eat ${n}. It is not ${PETS[k].favs}, but nobody is perfect.`]))); return true;
}
/* E: pat first, feed if there is something in your hand for them, then talk */
function petMeet(a) {
  if (a.stray) return STRAYS[a.pk].talk(a); if (a.ghost) { a.emo = ['heart', 1.8]; sfx(PETS[a.pk].soft, a.x, a.y, .7); burst(a.x, a.y, 14, 'heal', 6, 30, { grav: -30 }); return true; } const k = a.pk, o = petOwn(k); if (!o) return true; if (o.p !== absDay()) { petPat(a); return true; } if (petFeed(a, k)) return true; if (k === 'chest') UI.petBag(); else UI.pet(k); return true;
}
/* the one you would reach first, when nothing more useful is in reach. Somebody at your heels only counts once you stand still */
const petNear = () => { let b = null, bd = 27; const still = !P.vx && !P.vy && P.combat <= 0; for (const a of G.map.actors) if (a.kind === 'pet' && !(a.hid > 0) && (!a.party && !a.ghost || still && P.still > .35)) { const d = dist(a.x, a.y, P.x, P.y); if (d < 27 && d - (a.stray ? 40 : a.home ? 8 : 0) < bd) { bd = d - (a.stray ? 40 : a.home ? 8 : 0); b = a; } } return b; };
UI.petBag = () => { const o = petOwn('chest'); if (!o) return; if (!o.inv) o.inv = Array(18).fill(null); const S = o.inv, n = PETSLOTS[petLv('chest')], V = new Proxy(S, { get: (t, k) => k === 'length' ? n : k === 'findIndex' ? f => { for (let i = 0; i < n; i++) if (f(t[i], i)) return i; return -1; } : k === Symbol.iterator ? function* () { for (let i = 0; i < n; i++) yield t[i]; } : k === 'map' ? f => Array.from({ length: n }, (_, i) => f(t[i], i)) : t[k] }); sfx('clap'); if (Pet.a && Pet.a.pk === 'chest') Pet.a.work = .6; UI.storeUI({ store: V, name: o.n }); };
/* everything it carries goes into the shipping crate, and it is back before you miss it */
function petErrand() {
  const o = petOwn('chest'), a = Pet.a; if (!o || !o.inv || !a || a.pk !== 'chest') return; const L = o.inv.filter(s => s && ITEMS[s.id].val && !['key', 'tool'].includes(ITEMS[s.id].type)); if (!L.length) { hint(`${o.n} has nothing in it that anybody would buy.`); sfx('no'); return; } let v = 0; for (const s of L) { G.ship.push(s); v += itemVal(s) * s.n; o.inv[o.inv.indexOf(s)] = null; } burst(a.x, a.y, 8, 'dust', 14, 80); sfx('clap', a.x, a.y); a.hid = 45; hint(`${o.n} runs for home with ${v} gold worth of goods. It will be back in a minute.`); saveGame();
}
/* a portrait, sitting for it as well as can be expected */
const petFace = (cv, k) => { const g = cv.getContext('2d'), D = PETS[k], z = k === 'chest' ? 3 : 2; g.imageSmoothingEnabled = false; return () => { const c = performance.now() / 1000, f = reduceMotion ? 0 : Math.floor(c * (k === 'bat' ? 7 : 1.6)); g.fillStyle = '#56738c'; g.fillRect(0, 0, 72, 72); g.fillStyle = '#6f93a6'; g.fillRect(0, 0, 72, 34); g.fillStyle = '#4c7a4a'; g.fillRect(0, 58, 72, 14); g.fillStyle = '#5f9150'; for (let i = 0; i < 9; i++) g.fillRect(i * 8 + (i % 2) * 3, 58, 4, 2); const s = beast(D.t, null, k === 'bat' ? 'w' : ['dog', 'cat', 'otter'].includes(k) ? 's' : 'i', k === 'bat' ? f & 3 : f & 1), b = petBox(s); g.drawImage(s, Math.round(36 - (b[0] + b[2]) / 2 * z), Math.round((k === 'bat' ? 62 : 64) - b[3] * z), s.width * z, s.height * z); }; };
/* the part of a picture that has something in it: x0, y0, x1, y1 */
const petBoxes = new WeakMap(), petBox = s => { let b = petBoxes.get(s); if (!b) { const w = s.width, h = s.height, d = s.getContext('2d').getImageData(0, 0, w, h).data; b = [w, h, 0, 0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1); } petBoxes.set(s, b); } return b; };
const petURL = k => urlOf('pet' + k, () => { const c = mkCanvas(30, 30), g = c.getContext('2d'), s = beast(PETS[k].t, null, ['dog', 'cat', 'otter'].includes(k) ? 's' : 'i', 0), b = petBox(s); g.fillStyle = '#6f93a6'; g.fillRect(0, 0, 30, 30); g.fillStyle = '#4c7a4a'; g.fillRect(0, 25, 30, 5); g.drawImage(s, Math.round(15 - (b[0] + b[2]) / 2), Math.round(Math.max(28 - b[3], 2 - b[1]))); return c; });
ICON_ART.petpic = (p, a) => { const [k, pose] = a.split(':'), D = PETS[k], an = pose || (['dog', 'cat', 'otter'].includes(k) ? 's' : 'i'), s = beast(D.t, null, an, 0), b = petBox(s), z = Math.min(1, 22 / Math.max(b[2] - b[0], b[3] - b[1])); p.at(12 - ((b[0] + b[2]) / 2 - s.ax) * z, 22 - (b[3] - s.ay) * z, 0, z); BEASTS[D.t].draw(p, an, 0, {}); p.at(12, 12); };
const petJobs = k => `<ul class="jobs">${PETS[k].job.map((j, i) => { const on = petLv(k) > i; return `<li class="${on ? 'on' : ''}">${on ? '' : `<b>${[0, 3, 5][i]} hearts</b> `}${esc(j)}</li>`; }).join('')}</ul>`;
UI.pet = k => {
  const o = petOwn(k), S = petS(); if (!o) return; const out = S.out === k, D = PETS[k], L = D.lines[petLv(k) - 1], opts = [], a = out ? Pet.a : Pet.home[k]; sfx(D.soft, null, null, .5);
  opts.push([out ? 'Go home' : 'Come with me', () => petCall(k), 'g']); if (k === 'chest') { opts.push(['Open it', () => UI.petBag()]); if (out && petLv(k) > 1) opts.push(['Run home with it all', petErrand]); if (o.f !== absDay()) opts.push(['Feed it 100 gold', () => { if (P.gold < 100) { hint('You have not got 100 gold on you.'); sfx('no'); return; } gold(-100); o.f = absDay(); sfx('coin'); sfx('clap'); petLove(k, 14, a); hint(petSay(k, '@ chews every single one.')); }, 'y']); }
  opts.push(['Another name', () => UI.nameIt(k)], ['Goodbye', null]); UI.dialog({ who: o.n, role: `${D.sp}, ${out ? 'out with you' : 'at home'}`, pet: k, hearts: petHearts(k), of: 5, text: petSay(k, L[(absDay() + k.length) % L.length]), extra: `${petJobs(k)}<p class="foot">Pat ${D.he === 'it' ? 'it' : D.he === 'he' ? 'him' : 'her'} once a day. Likes ${D.favs}${o.f === absDay() ? ', and has been fed today' : ''}.</p>`, opts, tone: k === 'dog' ? .7 : k === 'crab' || k === 'chest' ? .55 : 1.5 });
};
/* a name, either now or whenever a better one turns up */
UI.nameIt = (k, first) => {
  const o = petOwn(k); if (!o) return; UI.redo = null; UI.show('shop', ''); const M = bookPage(`<h2>${first ? 'You have company' : 'Another name'}</h2><div class="newpet"><img src="${petURL(k)}" alt="" width="90" height="90"><div>${first ? `<p>${esc(petSay(k, first))}</p>` : ''}<h3>What do you call ${PETS[k].he === 'it' ? 'it' : PETS[k].he === 'he' ? 'him' : 'her'}?</h3><input id="pnote" maxlength="12" value="${esc(o.n)}" autocomplete="off" spellcheck="false"></div></div>${first ? petJobs(k) : ''}<div class="row">${btnH('That is the one', 'g go', 'data-k="1"')}</div>`);
  const done = () => { o.n = okText($('pnote').value, 12) || PETS[k].n; for (const a of [Pet.a, Pet.home[k]]) if (a && a.pk === k) a.name = o.n; sfx(PETS[k].snd); UI.close(); if (first) { hint(petS().out === k ? `${o.n} is coming with you. Everybody who lives with you is on the Friends page.` : `${o.n} is settling in at the farm. Go and say hello.`); } UI.dirty = 1; saveGame(); }; M.querySelector('[data-k]').onclick = done; $('pnote').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(); } };
};
/* the Friends page, for friends with fewer or more legs */
const petRows = () => { const S = petS(), L = PETKEYS.filter(k => S.own[k]); return `<h3>Animals <small>${L.length ? `${L.length} of ${PETKEYS.length}` : 'None yet. They find you, more often than not'}</small></h3>${L.length ? `<div class="wares">${L.map(k => { const o = S.own[k], n = petHearts(k); return `<div class="ware friend pal"><img src="${petURL(k)}" alt="" width="52" height="52"><div><b>${esc(o.n)}</b><i>${esc(PETS[k].sp)}${S.out === k ? ', out with you' : ''}<span class="hearts">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></i></div>${btnH('Look', '', `data-pl="${k}"`)}${btnH(S.out === k ? 'Send home' : 'Call', S.out === k ? '' : 'g', `data-pc="${k}"`)}</div>`; }).join('')}</div>` : ''}`; };
const petRowsOn = p => { for (const b of p.querySelectorAll('[data-pl]')) b.onclick = () => { UI.close(); UI.pet(b.dataset.pl); }; for (const b of p.querySelectorAll('[data-pc]')) b.onclick = () => { petCall(b.dataset.pc); UI.refresh = 1; }; };
/* a new game, or another farm: nobody from the last one is still standing about */
const petReset = () => { Object.assign(Pet, { a: null, home: {}, t: 0, by: null, st: {}, gh: [], pr: null, fl: null, oa: null }); };
