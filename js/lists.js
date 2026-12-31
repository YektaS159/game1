'use strict';
/* The Lists: the tourney ground outside the south gate. Timber, cloth, sand, the crowd and everyone who fights there, painted here. The fighting itself is in bout.js. */

/* the sand, in tiles: from x0,y0 up to but not including x1,y1 */
const RING = { x0: 110, y0: 138, x1: 130, y1: 150, gy0: 143, gy1: 146 };
RING.l = RING.x0 * 16; RING.t = RING.y0 * 16; RING.r = RING.x1 * 16; RING.b = RING.y1 * 16; RING.cx = (RING.l + RING.r) / 2; RING.cy = (RING.t + RING.b) / 2; RING.gy = (RING.gy0 + RING.gy1) / 2 * 16;
const inRing = (x, y, pad = 0) => x > RING.l - pad && x < RING.r + pad && y > RING.t - pad && y < RING.b + pad;

/* ================= who fights here ================= */
const webFoot = (p, x, y, op) => p.poly([[x - 3, y - 1], [x + 1, y - 5], [x + 5, y - 3], [x + 12, y + 1], [x + 6, y + .6], [x + 7, y + 3], [x + 1, y + 1.6], [x - 1, y + 3]], R.orange, (u, v) => (op ? .3 : .62) - (v - y) * .06);
const rosette = (q, x, y, k = 1) => { q.poly([[x - 4 * k, y + 3 * k], [x - 7 * k, y + 15 * k], [x - 3.4 * k, y + 12 * k], [x - .5 * k, y + 14 * k], [x, y + 3 * k]], R.red, .5).poly([[x + 4 * k, y + 3 * k], [x + 7 * k, y + 14 * k], [x + 3.4 * k, y + 11.4 * k], [x + 1 * k, y + 14.6 * k], [x, y + 3 * k]], R.red, .74); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.ell(x + Math.cos(a) * 5 * k, y + Math.sin(a) * 5 * k, 2.2 * k, 2.2 * k, i % 2 ? R.gold : R.red); } q.ell(x, y, 4.6 * k, 4.6 * k, R.cream); if (k > .7) { q.rect(x - 1, y - 3, 2, 6, R.red[1]); q.rect(x - 2, y - 2, 1, 1, R.red[1]); q.rect(x - 2, y + 2, 4, 1, R.red[1]); } };
Object.assign(BEASTS, {
  goose: {
    w: 138, h: 112, ax: 52, ay: 104, draw(p, an, f, o) {
      const W = o.R || R.white, G2 = R.grey, ph = an === 'w' ? f / 4 * TAU : 0, wd = an === 'w' ? Math.sin(ph) : 0, b = an === 'w' ? -Math.abs(Math.cos(ph)) * 2.4 : an === 'i' ? (f ? 1.4 : 0) : an === 'a' && !f ? 2 : 0, st = an === 'a' && f, rear = an === 'a' && !f, lx = st ? 9 : rear ? -6 : 0;
      const leg = (x, s, far) => { const fx = x + s * 7, fy = -2 - Math.max(0, s) * 4; p.cap(x + lx * .5, -20 + b, x + lx * .3 + s * 3, -12, 2.6, 2, R.orange, far ? { hi: .6 } : {}).cap(x + lx * .3 + s * 3, -12, fx, fy - 1, 1.9, 1.7, R.orange, far ? { hi: .6 } : {}); webFoot(p, fx, fy, far); };
      leg(4, -wd, 1);
      /* far wing, only when she spreads them */
      const wing = (sx, sy, a0, a1, L, C, op) => p.part(q => { for (let i = 6; i >= 0; i--) { const a = lerp(a0, a1, i / 6), l = L * (1 - Math.abs(i - 2.4) * .075); q.cap(sx, sy, sx + Math.cos(a) * l, sy + Math.sin(a) * l, 5.4, 2.4, i % 2 ? C : G2, op); } q.ell(sx, sy, 9, 7.4, C, op); });
      if (rear) wing(-2, -42, -1.2, -2.3, 46, W, { hi: .74 }); if (st) wing(-4, -44, -1.9, -2.75, 40, W, { hi: .74 });
      /* tail and body */
      p.part(q => { q.poly([[-24, -44 + b], [-46, -58 + b], [-41, -49 + b], [-50, -48 + b], [-42, -42 + b], [-47, -37 + b], [-24, -28 + b]], W, (x, y) => .72 - (y + 44) * .016); q.ell(-6 + lx * .5, -35 + b, 27, 18, W, { rot: rear ? -.24 : st ? .14 : -.06 }); q.ell(13 + lx, -38 + b + (st ? 3 : rear ? -3 : 0), 15, 15.4, W); });
      for (let i = 0; i < 4; i++) p.line(-6 + i * 6 + lx, -20 + b, -3 + i * 6 + lx, -18 + b, W[1]);
      leg(-5, wd, 0);
      /* neck, one long curve of bad temper */
      const N = st ? [[17, -42], [30, -49], [45, -47], [58, -40]] : rear ? [[11, -45], [13, -62], [4, -77], [8, -90]] : [[14, -44], [23, -57], [18 + b * .6, -70], [22 + b * .6, -84]], nk = N.map(([x, y]) => [x + lx * .6, y + b * (an === 'w' ? .6 : 1)]), H = nk[3];
      p.part(q => { for (let i = 0; i < 12; i++) { const t = i / 12, u = (i + 1) / 12, B = s => { const a = (1 - s) ** 3, c = 3 * s * (1 - s) ** 2, d = 3 * s * s * (1 - s), e = s ** 3; return [0, 1].map(j => nk[0][j] * a + nk[1][j] * c + nk[2][j] * d + nk[3][j] * e); }, A = B(t), C = B(u); q.cap(A[0], A[1], C[0], C[1], lerp(9.6, 5.4, t), lerp(9.6, 5.4, u), W); } });
      /* near wing */
      if (rear) wing(-6, -40, -1.5, -2.9, 52, W); else if (st) wing(-9, -42, -2.2, -3.2, 44, W);
      else p.part(q => { for (let i = 0; i < 5; i++) q.cap(2 - i * 4, -44 + i * 1.6 + b, -25 - i * 2.4, -36 + i * 3.6 + b, 4.4, 1.6, i % 2 ? G2 : W, { b: -.05 }); q.ell(-4, -41 + b, 14, 8.4, W, { rot: .14 }); for (let i = 0; i < 3; i++) q.line(-12 + i * 7, -38 + i + b, -5 + i * 7, -36 + i + b, W[1]); });
      p.part(q => rosette(q, 20 + lx, -35 + b + (st ? 3 : 0), .92), true);
      /* the face of it */
      const open = an === 'a' ? 5.4 : f && an === 'i' ? 1.2 : 0, dn = st ? .12 : rear ? -.42 : .06, c = Math.cos(dn), s = Math.sin(dn), pt = (x, y) => [H[0] + x * c - y * s, H[1] + x * s + y * c];
      if (open > 3) p.part(q => { q.poly([pt(6, -1), pt(19, -3), pt(18, open + 2), pt(6, 3)], R.crimson, .3); q.cap(...pt(8, 2), ...pt(17, 1.6), 1.4, .8, R.pink); });
      p.part(q => { q.poly([pt(5, -4.4), pt(13, -5 - open * .5), pt(23, -2.4 - open), pt(22, .4 - open * .8), pt(6, 1.4)], R.orange, (x, y) => .82 - (y - H[1]) * .04); q.poly([pt(5, 1), pt(20, 1.6 + open), pt(18, 4 + open), pt(5, 5)], R.orange, .42); });
      if (open > 3) for (let i = 0; i < 5; i++) { p.dot(...pt(10 + i * 2.4, -open * .55 + 1.4 - i * .5), R.white[4]); p.dot(...pt(10 + i * 2.2, 1.6 + open * (.35 + i * .13)), R.white[4]); }
      p.part(q => q.ell(H[0], H[1], 9, 7.6, W, { rot: dn }));
      { const [ex, ey] = pt(3, -1.6); p.rect(ex - 1, ey - 1, 4, 3, INK).rect(ex, ey - 1, 2, 2, R.red[3]).rect(ex + 1, ey - 1, 1, 1, R.white[4]); const [ax, ay] = pt(-1.6, -5.6), [bx, by] = pt(7.4, -2.4); p.line(ax, ay, bx, by, INK).line(ax, ay - 1, bx, by - 1, INK); }
      for (let i = 0; i < 3; i++) { const [a, d] = pt(-6 + i * 2, -7 - (an === 'a' ? 2 : 0)); p.line(a, d + 2, a - 3, d - 2 - i, W[3]); }
    }
  },
  gosling: {
    w: 26, h: 26, ax: 11, ay: 22, draw(p, an, f) {
      const b = an === 'w' ? -(f % 2) : an === 'i' ? f * .5 : 0, s = an === 'w' ? (f < 2 ? 1.6 : -1.6) : 0, Y = R.yellow;
      p.line(-1, -4, -1 + s, 0, R.orange[2]).line(2, -4, 2 - s, 0, R.orange[2]).rect(-1 + s, 0, 3, 1, R.orange[2]).rect(2 - s, 0, 3, 1, R.orange[2]);
      p.part(q => { q.ell(0, -7 + b, 6, 4.8, Y); q.poly([[-4, -9 + b], [-9, -11 + b], [-5, -5 + b]], Y, .6); }); p.part(q => q.ell(-1, -7 + b, 3.4, 2.4, R.orange, { hi: .9, lo: .3 }));
      p.part(q => { q.cap(3, -9 + b, 4, -13 + b, 2.6, 2.4, Y); q.ell(4.4 + (an === 'a' ? f * 2 : 0), -15 + b, 3.7, 3.4, Y); }); const x = 7 + (an === 'a' ? f * 2 : 0); p.poly([[x, -16 + b], [x + 4, -14.6 + b], [x, -13 + b]], R.orange, .6); p.rect(x - 2, -16 + b, 1, 2, INK);
    }
  },
  /* the little one that follows you home */
  petgoose: {
    w: 42, h: 42, ax: 17, ay: 37, draw(p, an, f) {
      const W = R.white; if (an === 's' || an === 'z') { const z = an === 'z', b = 7 + (z ? f * .4 : 0); p.part(q => { q.poly([[-8, -14 + b], [-16, -17 + b], [-14, -12 + b], [-16, -10 + b], [-8, -8 + b]], W, .66); q.ell(-1, -13 + b, 9.6, 6.2, W, { rot: -.06 }); }); if (z) { p.part(q => { q.cap(6, -14 + b, 5, -20 + b, 3.4, 2.4, W); q.ell(1, -19.4 + b, 3.8, 3, W); }); p.part(q => { q.cap(1, -15 + b, -9, -12 + b, 3.4, 1.4, R.grey, { lo: .3 }); q.ell(-1, -15 + b, 5, 3, W); }); p.line(1, -20 + b, 3, -20 + b, INK); p.rect(5, -13 + b, 3, 2, R.red[2]); return; } const hx = 9, hy = -26 + b + f; p.part(q => { q.cap(5, -14 + b, 9, -20 + b, 3.6, 2.6, W).cap(9, -20 + b, hx, hy, 2.6, 2.3, W); }); p.part(q => { q.cap(1, -14 + b, -9, -11 + b, 3.4, 1.4, R.grey, { lo: .3 }); q.ell(-1, -14 + b, 5, 3, W); }); p.part(q => q.poly([[hx + 2, hy - 2], [hx + 8.6, hy], [hx + 2, hy + 1.8]], R.orange, .66)); p.part(q => q.ell(hx, hy, 3.7, 3.2, W)); p.rect(hx + 1, hy - 1, 1, 2, INK); p.rect(3, -13 + b, 3, 3, R.red[2]).rect(4, -12 + b, 1, 1, R.gold[4]); return; }
      const ph = an === 'w' ? f / 4 * TAU : 0, wd = Math.sin(ph), b = an === 'w' ? -Math.abs(Math.cos(ph)) : an === 'i' ? f * .7 : 0, st = an === 'a' && f, re = an === 'a' && !f;
      p.line(2, -7, 2 - wd * 3, -1, R.orange[2]).rect(1 - wd * 3, -1, 5, 1, R.orange[2]); p.part(q => { q.poly([[-8, -14 + b], [-16, -18 + b], [-14, -13 + b], [-16, -11 + b], [-8, -9 + b]], W, .66); q.ell(-1, -12 + b, 9.6, 6.4, W, { rot: -.06 }); }); p.line(-1, -6, -1 + wd * 3, 0, R.orange[3]).rect(-2 + wd * 3, 0, 5, 1, R.orange[3]);
      const hx = st ? 15 : re ? 3 : 8, hy = (st ? -15 : re ? -29 : -26) + b; p.part(q => { q.cap(5, -14 + b, (5 + hx) / 2 + (st ? 0 : 2.4), (-14 + hy) / 2, 3.6, 2.6, W).cap((5 + hx) / 2 + (st ? 0 : 2.4), (-14 + hy) / 2, hx, hy, 2.6, 2.3, W); }); p.part(q => { if (re || st) { for (let i = 0; i < 4; i++) q.cap(-2, -15 + b, -12 - i * 1.4, -28 + i * 4 + b, 2.6, 1.2, i % 2 ? R.grey : W); } else { q.cap(1, -14 + b, -9, -11 + b, 3.4, 1.4, R.grey, { lo: .3 }); q.ell(-1, -14 + b, 5, 3, W); } });
      p.part(q => q.poly([[hx + 2, hy - 2], [hx + 8.6, hy + (st ? -1.4 : 0)], [hx + 2, hy + 1.8]], R.orange, .66)); p.part(q => q.ell(hx, hy, 3.7, 3.2, W)); p.rect(hx + 1, hy - 1, 1, 2, INK); p.rect(2, -13 + b, 3, 3, R.red[2]).rect(3, -12 + b, 1, 1, R.gold[4]);
    }
  },
  /* a sack that has been hit every day for thirty years and holds no grudge */
  dummy: {
    w: 48, h: 56, ax: 24, ay: 51, draw(p, an, f) {
      const s = an === 'a' ? (f ? 5 : -3) : 0; p.part(q => { q.cap(0, 0, s * .4, -20, 2, 1.8, R.wood); q.cap(-7, 0, 7, 0, 1.6, 1.6, R.wood); }); p.part(q => q.cap(-15 + s, -30 - s * .5, 15 + s, -30 + s * .5, 1.6, 1.6, R.wood)); for (const k of [-1, 1]) p.part(q => q.ell(k * 15 + s, -30 + k * s * .5, 3.2, 3, R.leather));
      p.part(q => { q.cap(s * .9, -30, s * .5, -19, 8.4, 7.4, R.sandstone, { tex: (x, y) => (x + y) % 6 === 0 ? -.07 : 0 }); for (let i = 0; i < 4; i++) q.line(s * .8 - 8, -28 + i * 3, s * .8 - 11, -26 + i * 3, R.thatch[3]); }); const cx = s * .7, cy = -25; p.ell(cx, cy, 5.6, 5.4, R.red, { d: .3 }).ell(cx, cy, 3.8, 3.6, R.cream, { d: .3 }).ell(cx, cy, 1.8, 1.8, R.red, { d: .3 });
      p.part(q => q.ell(s * 1.3, -39, 6.6, 6, R.sandstone)); const hx = s * 1.3; p.line(hx - 4, -41, hx - 2, -39, INK).line(hx - 2, -41, hx - 4, -39, INK).line(hx + 1, -41, hx + 3, -39, INK).line(hx + 3, -41, hx + 1, -39, INK); p.line(hx - 3, -36, hx + 3, -36, INK); p.part(q => { q.ell(hx, -43, 9, 2.8, R.iron); q.ell(hx, -45, 5.6, 4, R.iron, { clip: (x, y) => y < 1.6 }); });
    }
  },
  /* powder keg: hit it, then be somewhere else */
  powder: {
    w: 34, h: 40, ax: 17, ay: 35, draw(p, an, f, o) {
      p.part(q => { q.cap(0, -5, 0, -17, 9, 8.4, R.wood, { tex: (x) => x % 4 === 0 ? -.12 : 0 }); q.ell(0, -20, 8, 3, R.wood, { hi: 1, lo: .5 }); }); for (const y of [-7, -17]) p.rect(-9, y, 18, 2, (i) => R.iron[clamp(3 - (i >> 2), 0, 4)]); p.part(q => { q.rect(-5, -14, 10, 6, R.red[2]); }); p.rect(-1, -13, 2, 3, R.cream[4]).rect(-1, -9, 2, 1, R.cream[4]); p.cap(0, -21, 3, -26, .8, .7, R.cream); if (o.lit) { p.ell(4, -28, 2.6 + f, 2.6 + f, R.fire, { b: .3 }); p.line(4, -33 - f, 4, -24, R.fire[4]).line(0 - f, -28, 8 + f, -28, R.fire[4]); }
    }
  }
});
/* the full drape a horse wears to be looked at in; ct is where the neck starts */
function caparison(p, A, B, an, f, k = 1) {
  const ph = an === 'w' ? f / 4 * TAU : 0, b = an === 'w' ? (f % 2 ? -1 : 0) : 0, chk = (x, y) => (Math.floor((x + 60) / 5) + Math.floor((y + 60) / 5)) % 2, hem = x => -9.4 + Math.sin(x * .55 + ph) * 1.5;
  const pts = [[-15, -25 + b], [12, -26 + b], [17, -22 + b], [16, hem(16)]]; for (let x = 13; x > -17; x -= 3) pts.push([x, hem(x) + (Math.round(x / 3) % 2 ? 2 : 0)]); pts.push([-17, -20 + b]);
  p.part(q => { q.poly(pts, A, (x, y) => chk(x, y) ? .7 - x * .012 : null, { d: .2 }); q.poly(pts, B, (x, y) => chk(x, y) ? null : .7 - x * .012, { d: .2 }); }); for (let x = -15; x < 16; x += 1) p.dot(x, hem(x) - 1, R.gold[3]);
}
{
  const H = BEASTS.horse, bare = H.draw; H.draw = (p, an, f, o) => { bare(p, an, f, o.drape ? Object.assign({ cloth: o.drape[0] }, o) : o); if (!o.drape) return; caparison(p, o.drape[0], o.drape[1], an, f); const b = an === 'w' ? (f % 2 ? -1 : 0) : an === 'i' ? (f ? .6 : 0) : 0; p.part(q => q.ell(-1, -26 + b, 5, 2.2, R.leather)); p.part(q => { q.poly([[13, -31 + b], [20, -36 + b], [23, -31 + b], [18, -24 + b]], o.drape[1], (x, y) => (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? .7 : .45); if (o.barded) { q.poly([[15, -36 + b], [22, -36 + b], [27, -30 + b], [24, -28 + b], [16, -31 + b]], R.steel, (x, y) => .8 - (y + 36) * .06); } }); if (o.barded) { p.cap(17, -37 + b, 13, -45 + b, 1.6, 1, o.drape[1]).cap(17, -37 + b, 17, -46 + b, 1.6, 1, o.drape[0]); p.rect(20, -34 + b, 2, 1, INK); } };
}
/* everyday clothes for a very large butcher, and what she holds */
HELMS.cook = (p, v, b, r) => { p.part(q => { q.ell(-3, -27 + b, 4.4, 4, R.white).ell(3, -27.6 + b, 4.6, 4.2, R.white).ell(0, -29 + b, 4.4, 4, R.white); }); p.rect(-6, -25 + b, 13, 3, (i, j) => (r || R.white)[j ? 2 : 3]); };
HELMS.laurel = (p, v, b) => { const G = R.gold, at = v === 0 ? [[-6.4, -21, -1.9], [-6, -23.6, -1.4], [-4.4, -25.6, -.9], [6.4, -21, -1.2], [6, -23.6, -1.7], [4.4, -25.6, -2.2]] : v === 2 ? [[-6.4, -21, -1.9], [-5.6, -22.6, -.2], [-2.6, -22, .2], [6.4, -21, -1.2], [5.6, -22.6, 3.3], [2.6, -22, 3]] : [[-5.6, -21.4, -2.4], [-3.4, -23.8, -2.2], [-.6, -25, -1.9], [2.4, -25.4, -1.4], [4.8, -24.4, -.9]]; for (const [x, y, a] of at) { p.cap(x, y + b, x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6 + b, 1.5, .6, G, { b: .12 }); p.cap(x, y + b, x + Math.cos(a + .9) * 2.6, y + Math.sin(a + .9) * 2.6 + b, 1.1, .5, G); } if (v !== 2) p.rect(v ? 4 : -1, -26 + b, 2, 2, R.red[3]); };
HELMS.joust = (p, v, b, r) => { r = r || R.steel; const pl = v === 1 ? -3 : 0; p.part(q => { q.cap(pl, -26 + b, pl - 3, -34 + b, 2, 2.6, R.blue).cap(pl - 3, -34 + b, pl - 9, -31 + b, 2.6, 1.4, R.blue); q.cap(pl + 1, -26 + b, pl + 1, -35 + b, 1.8, 2.4, R.yellow).cap(pl + 1, -35 + b, pl - 4, -36 + b, 2.2, 1.2, R.yellow); }); p.part(q => q.poly([[-6.8, -25 + b], [-3, -27.6 + b], [4, -27.4 + b], [v === 1 ? 9 : 6.8, -22.6 + b], [v === 1 ? 8.6 : 7.2, -15 + b], [3, -12.6 + b], [-3, -12.6 + b], [-7.2, -15 + b]], r, (x, y) => .8 - (x + 3) * .045 - (y + 26 - b) * .012, { d: .5 })); if (v === 0) p.rect(-6, -23 + b, 12, 1, INK).line(0, -21 + b, 0, -14 + b, r[1]); if (v === 1) p.rect(0, -23 + b, 9, 1, INK); };
HELD.cleaver = (p, o) => { p.cap(-5, 0, 3, 0, 1.4, 1.3, R.darkwood); p.part(q => q.poly([[2.6, -2], [5, -7.4], [20, -8], [21.4, -5], [20.6, 4], [4, 4.6]], o.m, (x, y) => y > 1.6 ? .95 : .42 - y * .03)); p.ell(17, -4.6, 1.3, 1.3, [INK, INK]); if (o.g) p.rect(6, 1, 3, 2, 0); };
/* a lance long enough to be a nuisance, drawn at its own angle */
const lanceSpr = (a, A = 'blue', B = 'yellow') => { let i = Math.round(a / TAU * 48) % 48; if (i < 0) i += 48; const S = 148; return sprite('lance' + A + i, S, S, S / 2, S / 2, p => { p.at(S / 2, S / 2, i / 48 * TAU); p.cap(-18, 0, 58, 0, 1.9, 1.1, R[B]); for (let x = 6; x < 56; x += 8) p.poly([[x, -2], [x + 4, -2], [x + 7, 2], [x + 3, 2]], R[A], .62); p.part(q => q.poly([[-3, -5.4], [2, -4.6], [7, -1.6], [7, 1.6], [2, 4.6], [-3, 5.4]], R.steel, (x, y) => .74 - y * .06)); p.part(q => q.poly([[57, -1.8], [66, 0], [57, 1.8]], R.steel, .8)); }, { ot: .8 }); };
Object.assign(PROJN, { ham: 34, loaf: 28, cabbage: 24, rose: 20, links: 26, hanky: 22, steed: 24 });
Object.assign(PROJ, {
  ham(p) { p.part(q => { q.cap(-3, 0, 3, 0, 7.4, 5.6, R.pink, { b: -.1 }); q.cap(6, 0, 12, 0, 1.6, 1.4, R.bone); }); p.ell(12.6, -1.4, 1.8, 1.6, R.bone).ell(12.6, 1.6, 1.8, 1.6, R.bone); p.part(q => q.ell(-7, 0, 2.8, 5.6, R.crimson, { b: .16 })); p.ell(-7, 0, 1.2, 1.6, R.bone); },
  loaf(p) { p.part(q => q.cap(-6, 0, 6, 0, 4.6, 4.4, R.copper, { b: .08 })); for (let i = -5; i < 7; i += 4) p.line(i - 1, -3, i + 1, 2, R.cream[3]); },
  cabbage(p) { p.part(q => q.ell(0, 0, 6.6, 6.2, R.green, { b: .1 })); p.line(0, 5, 0, -5, R.green[4]).line(0, 0, -4, -3, R.green[4]).line(0, 1, 4, -3, R.green[4]).line(0, 3, -4, 1, R.green[4]).line(0, 3, 4, 1, R.green[4]); },
  rose(p) { p.cap(-7, 0, 2, 0, .9, .8, R.leaf); p.ell(-3, -2, 2, 1.1, R.leaf); p.part(q => q.ell(4, 0, 3.6, 3.4, R.red)); p.ell(4.4, -.4, 1.6, 1.5, R.red, { b: -.25 }).dot(3, -2, R.red[4]); },
  links(p) { p.part(q => q.cap(-6, 0, 6, 0, 4, 4, R.crimson, { b: .16 })); p.rect(-11, -1, 2, 2, R.cream[2]).rect(9, -1, 2, 2, R.cream[2]); p.line(-4, -2, 3, -2, R.pink[4]); }
});

/* ================= the timber ================= */
const BUNT = ['red', 'cream', 'blue', 'gold', 'green', 'cream'], STANDW = 352, CAN = 44; /* half the width of the royal box */
const plankC = (x, y, C, s = 0) => { const n = Math.floor(y / 5), h = hash2(Math.floor((x + n * 23) / 34), n, 5 + s); return y % 5 === 4 ? C[0] : (x + n * 23) % 34 === 0 ? C[1] : C[h < .3 ? 2 : h < .85 ? 3 : 2]; };
/* the tiers seen from the front, before anyone sits down */
const standBack = () => sprite('standBack', STANDW + 16, 136, STANDW / 2 + 8, 130, p => {
  const h = STANDW / 2; p.rect(-h, -94, STANDW, 94, (i, j) => plankC(i, j, j < 34 ? R.black : R.darkwood)); /* shade under the awning */
  for (let x = -h + 22; x < h; x += 44) if (Math.abs(x) > CAN + 6) p.rect(x, -92, 3, 92, (i) => R.wood[2 - i + (i === 0)]);
  for (const [y, s] of [[-52, 1], [-35, 2]]) p.rect(-h, y, STANDW, 6, (i, j) => j === 5 ? R.darkwood[0] : plankC(i, j, R.wood, s));
}, { outline: false });
/* what hides everyone's knees: two plank risers, cut from this strip */
const standRise = () => sprite('standRise', STANDW, 7, 0, 0, p => p.at(0, 0).rect(0, 0, STANDW, 7, (i, j) => j === 0 ? R.wood[4] : j === 6 ? INK : j === 5 ? R.wood[1] : plankC(i, j, R.wood, 3)), { outline: false });
const crestAt = (p, x, y, k = 1) => { p.part(q => q.poly([[x - 9 * k, y - 10 * k], [x + 9 * k, y - 10 * k], [x + 9 * k, y + 1 * k], [x, y + 11 * k], [x - 9 * k, y + 1 * k]], R.cream, (u) => .82 - (u - x) * .02)); p.part(q => q.poly([[x, y - 10 * k], [x + 9 * k, y - 10 * k], [x + 9 * k, y + 1 * k], [x, y + 11 * k]], R.red, (u) => .72 - (u - x) * .03), false); p.part(q => { q.cap(x - 5 * k, y + 5 * k, x + 5 * k, y - 7 * k, .9 * k, .9 * k, R.darkwood); q.poly([[x + 3 * k, y - 8 * k], [x + 8 * k, y - 8 * k], [x + 7 * k, y - 2 * k]], R.steel, .8); }, false); p.part(q => { q.cap(x + 5 * k, y + 5 * k, x - 5 * k, y - 6 * k, .8 * k, .8 * k, R.gold); for (let i = 0; i < 3; i++) q.ell(x - (2.4 + i * 1.6) * k, y - (3 + i * 2) * k, 1.5 * k, 1.5 * k, R.gold); }, false); };
const standFront = () => sprite('standFront', STANDW + 16, 70, STANDW / 2 + 8, 64, p => {
  const h = STANDW / 2;
  /* the front wall, with the town's colours hung along it */
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -h : CAN, w = h - CAN; p.part(q => { q.rect(x0, -17, w, 17, (i, j) => j < 2 ? R.wood[4 - j] : plankC(i, j, R.wood, 7)); });
    for (let i = 0; i * 22 < w - 10; i++) { const x = x0 + 5 + i * 22, C = R[BUNT[(i * (s < 0 ? 1 : 5) + 6) % 6]]; p.part(q => q.poly([[x - 1, -15], [x + 19, -15], [x + 17, -9], [x + 13, -6], [x + 9, -5], [x + 5, -6], [x + 1, -9]], C, (u, v) => .74 - (v + 15) * .03 - Math.abs(u - x - 9) * .02)); if (i % 2) p.part(q => q.ell(x + 9, -9, 5.4, 5.4, R[BUNT[(i + 3) % 6]])).ell(x + 9, -9, 1.9, 1.9, R.steel); }
  }
  for (const s of [-1, 1]) for (const x of [h - 3, h - 91]) p.part(q => q.rect(s * x - 3, -20, 6, 20, (i) => R.wood[4 - Math.min(3, i)]));
  /* the arch the unfortunate come out of */
  p.part(q => q.rect(-CAN, -38, CAN * 2, 38, (i, j) => brick(R.stone, i, j, 3))); p.rect(-21, -31, 42, 31, (i, j) => j < 2 && (i < 3 || i > 38) ? R.stone[1] : j < 4 ? R.black[0] : R.black[i < 3 || i > 38 ? 1 : 0]);
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.part(q => q.ell(Math.cos(a) * 23, -26 + Math.sin(a) * 8, 3.6, 3.2, R.stone, { b: i === 4 ? .2 : .04 })); }
  /* the royal box, dressed */
  p.part(q => q.poly([[-CAN - 2, -57], [CAN + 2, -57], [CAN + 2, -41], [CAN - 7, -36], [CAN - 18, -41], [CAN - 31, -36], [0, -41], [-CAN + 31, -36], [-CAN + 18, -41], [-CAN + 7, -36], [-CAN - 2, -41]], R.purple, (x, y) => .66 - (y + 57) * .012 + Math.sin(x * .42) * .13)); p.rect(-CAN - 2, -58, CAN * 2 + 4, 3, (i, j) => R.gold[4 - j]); for (let x = -CAN; x < CAN; x += 3) p.rect(x, -43 + (Math.abs((x + 60) % 24 - 12) < 7 ? 3 : 0), 1, 2, R.gold[3]);
  crestAt(p, 0, -47, .92); for (const x of [-26, 26]) p.part(q => q.ell(x, -49, 3, 3, R.gold)).ell(x, -49, 1.2, 1.2, R.gold, { b: -.3 });
});
const portcullis = () => sprite('portcullis', 42, 31, 0, 0, p => { p.at(0, 0); for (let x = 2; x < 42; x += 7) p.rect(x, 0, 2, 28, (i) => R.iron[3 - i]).rect(x, 28, 2, 2, R.iron[4]); for (let y = 3; y < 28; y += 7) p.rect(0, y, 42, 2, (i, j) => R.iron[j ? 1 : 3]); for (let x = 2; x < 42; x += 7) for (let y = 3; y < 28; y += 7) p.rect(x, y, 2, 2, R.iron[4]); }, { outline: false });
/* the awning, over everybody's hands */
const standRoof = () => sprite('standRoof', STANDW + 28, 62, STANDW / 2 + 14, 134, p => {
  const h = STANDW / 2 + 5, sc = x => -79 + (Math.abs((x + 600) % 12 - 6) < 4 ? 2 : 0) + (Math.abs((x + 600) % 12 - 6) < 2 ? 1 : 0);
  p.part(q => { for (let x = -h; x < h; x++) { const c = Math.floor((x + 600) / 12) % 2 ? R.red : R.cream, t = -99 + Math.round(Math.abs(Math.sin((x + 600) / 44 * Math.PI)) * 2); for (let y = t; y < sc(x); y++) { const v = y < t + 2 ? 4 : y > -84 ? 2 : 3; q.rect(x, y, 1, 1, c[y === -85 ? 1 : v]); } } });
  for (let x = -h + 1; x < h; x += 44) if (Math.abs(x) > CAN) { p.part(q => q.rect(x - 1, -106, 2, 8, (i) => R.wood[4 - i])); p.ell(x, -107, 2, 2, R.gold); }
  /* the canopy over the box */
  p.part(q => q.poly([[0, -128], [CAN + 6, -100], [CAN + 8, -84], [-CAN - 8, -84], [-CAN - 6, -100]], R.purple, (x, y) => { const k = Math.floor((x / (1 + (y + 128) * .032) + 60) / 4.2) % 2; return k ? null : .74 - (x + 10) * .008; })); p.part(q => q.poly([[0, -128], [CAN + 6, -100], [CAN + 8, -84], [-CAN - 8, -84], [-CAN - 6, -100]], R.gold, (x, y) => { const k = Math.floor((x / (1 + (y + 128) * .032) + 60) / 4.2) % 2; return k ? .7 - (x + 10) * .008 : null; }), false);
  for (let x = -CAN - 8; x < CAN + 8; x += 8) p.part(q => q.poly([[x, -86], [x + 8, -86], [x + 7, -80], [x + 4, -77], [x + 1, -80]], (x >> 3) % 2 ? R.gold : R.purple, .7)); p.rect(-CAN - 8, -87, CAN * 2 + 16, 2, R.gold[4]); p.part(q => { q.cap(0, -128, 0, -131, 1.4, 1.4, R.gold); q.ell(0, -131, 2.6, 2.4, R.gold); });
});
/* rails and gates: the side runs are seen from above, the south one from outside */
const railH = v => sprite('railH' + v, 20, 26, 10, 22, p => { p.rect(-8, -15, 16, 15, (i, j) => plankC(i + v * 16, j, R.wood, 11)); const C = v % 2 ? R.red : R.cream; p.part(q => q.poly([[-8, -14], [8, -14], [7, -8], [4, -5.4], [0, -4.6], [-4, -5.4], [-7, -8]], C, (x, y) => .74 - (y + 14) * .03 - Math.abs(x) * .015)); p.rect(-8, -17, 16, 3, (i, j) => R.wood[4 - j]); if (v % 4 === 0) p.part(q => q.rect(-2, -20, 4, 20, (i) => R.wood[4 - Math.min(3, i)])); });
const railV = v => sprite('railV' + v, 14, 38, 7, 34, p => { p.rect(-3, -31, 6, 17, (i, j) => i === 0 ? R.wood[4] : i === 5 ? R.wood[2] : (j + v * 3) % 8 === 7 ? R.wood[2] : R.wood[3]); p.rect(-3, -14, 6, 14, (i, j) => plankC(i + 9, j, R.wood, 13)); if (v % 4 === 0) p.part(q => { q.rect(-4, -36, 8, 6, (i, j) => R.wood[j < 2 ? 4 : 3]); q.rect(-4, -30, 8, 30, (i) => R.wood[3 - (i > 4)]); }); });
const gateV = v => sprite('gateV' + v, 16, 40, 8, 35, p => { p.rect(-3, -32, 6, 18, (i, j) => (j + v * 5) % 8 < 2 ? R.iron[3 - (i > 3)] : R.darkwood[i === 0 ? 4 : i === 5 ? 2 : 3]); p.rect(-3, -14, 6, 14, (i, j) => j % 7 < 2 ? R.iron[2] : R.darkwood[2 + (i < 2)]); for (const y of [-34, -26, -18]) p.poly([[-1.6, y + 3], [0, y - 2], [1.6, y + 3]], R.iron, .8); });
const gatePost = (c) => sprite('gatePost' + c, 32, 78, 14, 73, p => { p.part(q => q.rect(-4, -60, 8, 60, (i, j) => (j + i) % 13 === 0 ? R.wood[1] : R.wood[4 - Math.min(3, i >> 1)])); p.part(q => { q.rect(-5, -63, 10, 4, (i, j) => R.gold[4 - j]); q.ell(0, -66, 3.4, 3.4, R.gold); }); p.rect(-5, -3, 10, 3, R.stone[2]); p.part(q => q.poly([[3, -57], [14, -55], [14, -27], [8.6, -22], [3, -27]], R[c], (x, y) => .74 - x * .02 + Math.sin(y * .5) * .06)); crestAt(p, 8.6, -43, .5); });
const pennant = (f, c) => sprite('pennant' + c + f, 30, 56, 7, 52, p => { p.rect(-1, -48, 2, 48, (i) => R.wood[4 - i * 2]); p.ell(0, -49, 1.8, 1.8, R.gold); const w = x => Math.sin(x * .42 - f * 1.57) * (1 + x * .1); p.part(q => { for (let x = 1; x < 19; x++) { const h = 6 * (1 - x / 20), y = -42 + w(x); for (let j = -h; j < h; j++) q.rect(x, Math.round(y + j), 1, 1, R[c][clamp(3 - (Math.cos(x * .42 - f * 1.57) > .3 ? 1 : 0), 0, 4)]); } }); });
const brazierSpr = f => sprite('listfire' + f, 26, 44, 13, 40, p => { p.part(q => { q.cap(-5, 0, 2, -14, 1.1, 1.1, R.iron).cap(5, 0, -2, -14, 1.1, 1.1, R.iron); }); p.part(q => { q.ell(0, -16, 8, 4, R.iron); q.rect(-8, -19, 16, 3, (i) => R.iron[4 - (i >> 2)]); }); const t = f * 1.57; for (const [x, h, w] of [[-4, 9, 3], [3.6, 10, 3], [0, 16, 4.4]]) { p.poly([[x - w, -18], [x - w * .5 + Math.sin(t + x) * 1.2, -18 - h * .6], [x + Math.sin(t * 1.7 + x) * 2, -18 - h], [x + w * .6 + Math.sin(t + 2 + x), -18 - h * .5], [x + w, -18]], R.fire, (u, v) => .34 + (v + 18 + h) / h * .5); } p.poly([[-2.4, -18], [Math.sin(t), -26], [2.4, -18]], R.fire, .95); });
/* a pavilion: one word of heraldry over the door */
const pavilion = (key, A, B, mark) => sprite('pav' + key, 92, 88, 46, 82, p => {
  const sb = (x, y) => Math.floor((x / (.34 + (y + 66) / 50) + 200) / 9) % 2; p.part(q => { q.poly([[-30, -36], [30, -36], [33, 0], [-33, 0]], A, (x, y) => Math.floor((x + 200) / 9) % 2 ? .66 - x * .008 : null); q.poly([[-30, -36], [30, -36], [33, 0], [-33, 0]], B, (x, y) => Math.floor((x + 200) / 9) % 2 ? null : .66 - x * .008); });
  p.part(q => q.poly([[-8, 0], [-10, -20], [0, -29], [10, -20], [8, 0]], [R.black[0], R.black[1], R.darkwood[1]], (x, y) => .3 + (y + 30) * .01)); p.part(q => q.poly([[-8, 0], [-10, -20], [-1, -29], [-6, -14], [-13, -1]], A, .8)); p.part(q => q.poly([[8, 0], [10, -20], [1, -29], [6, -14], [13, -1]], B, .56));
  p.part(q => { q.poly([[0, -68], [36, -36], [-36, -36]], A, (x, y) => sb(x, y) ? .74 - x * .01 : null); q.poly([[0, -68], [36, -36], [-36, -36]], B, (x, y) => sb(x, y) ? null : .74 - x * .01); }); for (let x = -36; x < 36; x += 9) p.part(q => q.poly([[x, -37], [x + 9, -37], [x + 8, -31], [x + 4.5, -28.6], [x + 1, -31]], (x + 36) / 9 % 2 ? B : A, .7)); p.rect(-36, -38, 72, 2, R.gold[3]);
  p.rect(-1, -80, 2, 14, R.wood[3]); p.part(q => q.poly([[1, -80], [12, -77], [1, -73]], A, .7)); if (mark) mark(p);
});
const wreath = (p, x, y, r, C = R.leaf) => { for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const a = Math.PI / 2 + s * (.3 + i * .3), u = x + Math.cos(a) * r, v = y + Math.sin(a) * r, d = a + s * 1.2; p.cap(u, v, u + Math.cos(d) * r * .42, v + Math.sin(d) * r * .42, r * .16, r * .06, C, { b: s < 0 ? .1 : 0 }); } p.ell(x, y + r, r * .24, r * .2, R.red); };
const PAVS = {
  prize: () => pavilion('prize', R.blue, R.cream, p => { p.part(q => q.ell(0, -46, 9, 9, R.cream)); wreath(p, 0, -46, 6); for (const s of [-1, 1]) { p.part(q => q.rect(s * 22 - 8, -12, 16, 12, (i, j) => j < 2 ? R.wood[4] : plankC(i, j, R.wood, 5))); } p.part(q => { q.cap(-24, -13, -24, -16, 2.6, 1, R.gold); q.ell(-24, -19, 3.4, 3, R.gold); }); p.part(q => q.ell(-17, -15, 2.4, 2.4, R.red)); p.part(q => { q.cap(19, -13, 19, -22, 1, 1, R.gold); q.ell(19, -23, 2.2, 2, R.gold); }); p.part(q => q.ell(26, -15, 3.4, 2.4, R.purple)); }),
  leech: () => pavilion('leech', R.white, R.green, p => { p.part(q => q.ell(0, -46, 9, 9, R.cream)); p.part(q => { q.rect(-4, -50, 8, 9, (i, j) => R.teal[3 - (i > 5) + (i === 1)]); q.rect(-3, -53, 6, 3, R.wood[3]); }); p.line(-2, -46, 0, -44, INK).line(0, -44, 2, -47, INK); p.part(q => { q.cap(-29, -7, -15, -7, 2.4, 2.4, R.cream); q.cap(-29, -9, -26, -9, 2.6, 2.4, R.white); }); p.rect(-31, -5, 2, 5, R.wood[2]).rect(-15, -5, 2, 5, R.wood[2]); p.part(q => q.rect(18, -9, 9, 9, (i, j) => j < 2 ? R.wood[4] : plankC(i, j, R.wood, 2))); p.ell(22, -11, 2, 2, R.red); })
};
Object.assign(PROP, {
  listsign: [54, 56, 27, 51, p => { p.part(q => q.rect(-20, -40, 4, 40, (i) => R.wood[4 - i])); p.part(q => q.rect(16, -40, 4, 40, (i) => R.wood[4 - i])); p.part(q => q.rect(-23, -44, 46, 24, (i, j) => j < 2 ? R.wood[4] : j > 21 ? R.wood[1] : plankC(i, j, R.wood, 9))); p.rect(-21, -42, 42, 20, (i, j) => i === 0 || j === 0 || i === 41 || j === 19 ? R.gold[3] : 0); for (const s of [-1, 1]) p.part(q => { q.cap(s * -13, -25, s * 9, -38, 1.3, 1, R.steel); q.cap(s * -11, -29, s * -7.6, -24.6, 1.2, 1.2, R.gold); }); p.part(q => q.ell(0, -32, 5, 5, R.red)).ell(0, -32, 2, 2, R.gold); p.ell(-18, -41, 2.4, 2.4, R.gold).ell(18, -41, 2.4, 2.4, R.gold); }],
  goldgoose: [40, 52, 20, 47, p => { p.part(q => q.rect(-13, -10, 26, 10, (i, j) => j < 2 ? R.stone[4] : brick(R.stone, i, j, 2))); p.part(q => q.rect(-10, -14, 20, 4, (i, j) => R.stone[4 - (j > 1)])); const G = R.gold; p.part(q => { q.poly([[-7, -24], [-16, -30], [-13, -23], [-15, -20], [-7, -19]], G, .5); q.ell(-1, -22, 10, 7, G); }); p.part(q => { q.cap(5, -25, 8, -33, 3.8, 2.7, G).cap(8, -33, 6, -40, 2.7, 2.6, G); }); p.part(q => q.ell(7, -41, 4, 3.4, G)); p.part(q => q.poly([[10, -43], [17, -41], [10, -39]], G, .4)); p.rect(8, -43, 1, 2, G[0]); p.part(q => { q.cap(2, -24, -9, -20, 3.4, 1.4, G, { b: -.08 }); }); p.rect(-3, -8, 7, 4, G[3]).rect(0, -8, 1, 4, G[1]); }],
  champflag: [34, 62, 10, 57, p => { p.part(q => q.rect(-2, -54, 3, 54, (i) => R.wood[4 - i])); p.ell(0, -55, 2.6, 2.6, R.gold); p.part(q => q.poly([[1, -50], [21, -50], [21, -20], [11, -26], [1, -20]], R.red, (x, y) => .74 - x * .012 + Math.sin(y * .4) * .06)); p.rect(1, -50, 20, 2, R.gold[3]); wreath(p, 11, -38, 6, R.gold); }]
});
Object.assign(ICON_ART, {
  laurel(p) { wreath(p, 0, -1, 7.6, R.gold); p.part(q => { q.poly([[-2, 7], [-5, 11], [-1, 9]], R.red, .6).poly([[2, 7], [5, 11], [1, 9]], R.red, .8); }); },
  caparison(p) { p.at(12, 12); const pts = [[-9, -7], [8, -7], [10, -3], [9, 7], [6, 5], [3, 8], [0, 5], [-3, 8], [-6, 5], [-9, 8], [-10, -2]]; p.part(q => { q.poly(pts, R.red, (x, y) => (Math.floor((x + 40) / 5) + Math.floor((y + 40) / 5)) % 2 ? .7 : null); q.poly(pts, R.gold, (x, y) => (Math.floor((x + 40) / 5) + Math.floor((y + 40) / 5)) % 2 ? null : .7); }); p.part(q => q.ell(-1, -8, 5, 2.2, R.leather)); },
  gooseegg(p) { p.at(12, 13); p.part(q => q.ell(0, 0, 6.6, 8.6, R.white)); p.rect(-3, -2, 2, 2, R.gold[3]).rect(2, 2, 2, 1, R.gold[3]).rect(0, -5, 1, 1, R.gold[3]); p.part(q => rosette(q, 5, 4, .5)); },
  rose(p) { p.at(12, 13, -.9, 1.1); PROJ.rose(p); p.at(12, 12); }, ham(p) { p.at(11, 13, -.6, .82); PROJ.ham(p); p.at(12, 12); }, links(p) { p.at(12, 12); for (const [x, y, a] of [[-5, -4, .6], [4, -3, -.4], [5, 5, 1.2], [-3, 5, -.2]]) p.part(q => q.cap(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.4, 2.4, R.crimson, { b: .16 })); },
  ticket(p) { p.at(12, 12, -.3); p.part(q => q.poly([[-9, -5], [9, -5], [9, 5], [-9, 5]], R.cream, .72)); p.line(-9, -3, 9, -3, R.red[2]).line(-9, 3, 9, 3, R.red[2]); p.ell(0, 0, 2.4, 2.4, R.red); p.at(12, 12); },
  petgoose(p) { p.at(11, 26, 0, .82); BEASTS.petgoose.draw(p, 'i', 0); p.at(12, 12); }
});

/* ================= the crowd ================= */
const Crowd = { full: .22, cheer: 0, boo: 0, wave: null, gates: [0, 0], shut: 0, on: 0, t: 0 }; /* gates: how far the arch and the east gate stand open; shut: how far the entrance is barred */
const CROWDLOOKS = (() => {
  const r = RNG(8081), L = [], sk = [R.skinA, R.skinB, R.skinC, R.skinD], hr = [R.brown, R.black, R.orange, R.yellow, R.white, R.grey, R.brown], cl = [R.red, R.blue, R.green, R.yellow, R.purple, R.teal, R.orange, R.pink, R.brown, R.cream, R.leather];
  for (let i = 0; i < 26; i++) { const h = r.pick(['none', 'none', 'none', 'none', 'straw', 'cap', 'hood', 'band', 'veil', 'kettle']), top = r.pick(['tunic', 'tunic', 'dress', 'leather', 'robe']); L.push({ skinR: r.pick(sk), hair: r.pick(['short', 'long', 'bald', 'pony', 'curly', 'bun', 'braid']), hairR: r.pick(hr), beard: top !== 'dress' && r() < .34 ? r.pick(['big', 'short']) : 0, top, topR: r.pick(cl), legR: r.pick([R.brown, R.leather, R.grey]), helm: h, helmR: h === 'kettle' ? R.iron : r.pick(cl), flag: r() < .3 ? r.pick(['red', 'blue', 'gold', 'green']) : 0 }); }
  L.push({ race: 'goblin', skinR: R.goblin, top: 'tunic', topR: R.cream, helm: 'none', flag: 'green' }, { race: 'skeleton', top: 'rags', topR: R.red, helm: 'straw' }, { race: 'goblin', skinR: R.goblin, top: 'dress', topR: R.pink, helm: 'band' }); return L;
})();
const fanCache = new Map(), FANW = 48, FANH = 58, FANX = 24, FANY = 50;
/* one spectator: v is which side we see, pose is 0 sitting, 1 one arm up, 2 both arms up, 3 shouting something rude */
function fan(look, v, pose, flip) {
  const b = body(look, v, pose === 2 ? 1 : 0, pose ? 0 : 2), key = look.id * 64 + v * 16 + pose * 2 + (flip ? 1 : 0); let c = fanCache.get(key); if (c) return c;
  const bony = look.race === 'skeleton', S = bony ? R.bone : look.topR, H = bony ? R.bone : look.skinR, w = bony ? .9 : 1.7, p = new Px(FANW, FANH).at(FANX, FANY), arm = (x0, y0, x1, y1, x2, y2) => p.part(q => { q.cap(x0, y0, x1, y1, w, w * .92, S).cap(x1, y1, x2, y2, w * .92, w * .78, S); q.ell(x2, y2 - 1, w * .9, w * .9, H); });
  if (pose === 1) { if (look.flag) { p.rect(8, -46, 1, 20, R.wood[3]); p.part(q => q.poly([[9, -46], [19, -42.6], [9, -39]], R[look.flag], .7)); } arm(5, -13, 9, -20, 8.6, -27); arm(-5, -13, -6, -9.4, -5.6, -8); }
  if (pose === 2) { arm(5, -13, 9, -20, 8, -28); arm(-5, -13, -9, -20, -8, -28); } if (pose === 3 && v !== 2) { arm(5, -13, 7.4, -10.6, 4, -15.4); arm(-5, -13, -7.4, -10.6, -4, -15.4); } else if (pose === 3) { arm(5, -13, 9, -17, 7, -23); arm(-5, -13, -7, -9, -6, -8); }
  if (pose) p.outline(.78); const a = p.canvas(); c = mkCanvas(FANW, FANH); const g = c.getContext('2d'); if (flip) { g.translate(FANW, 0); g.scale(-1, 1); } if (pose && v === 2) g.drawImage(a, 0, 0); g.drawImage(b, FANX - b.ax, FANY - b.ay); if (pose && v !== 2) g.drawImage(a, 0, 0);
  c.ax = FANX; c.ay = FANY; fanCache.set(key, c); return c;
}
/* what one of them is doing this instant: [pose, height off the bench] */
function mood(s, x, y) {
  const t = G.clock, c = Crowd.cheer, W = Crowd.wave; if (Crowd.hop > 0) return [Crowd.clap ? 2 : 0, reduceMotion ? 0 : Math.round(Math.sin(Crowd.hop * Math.PI) * 4)]; if (W && Math.abs(x - W.x) < 24 + Math.abs(y) * .1) return [2, reduceMotion ? 0 : 5];
  if (Crowd.boo > .12 && s < .3 + Crowd.boo * .6) return [3, 0]; const q = Math.sin(t * (4.4 + s * 3.4) + s * 57); if (c > .06 && q > 1 - c * 1.9) return [s * 13 % 1 < .5 ? 1 : 2, reduceMotion ? 0 : Math.round(Math.abs(q) * (1 + c * 4))]; return [0, !reduceMotion && Math.sin(t * (.8 + s) + s * 31) > .86 ? 1 : 0];
}
/* three rows of seats, filled once: x from the middle of the stand, who sits there, how early they turn up */
const SEATS = (() => { const r = RNG(515), rows = [[], [], []], cameo = { 0: ['marta', -150], 1: ['pip', -120], 2: ['garrick', 138], 3: ['odo', 152], 4: ['bram', -62] }, h = STANDW / 2 - 10; for (let k = 0; k < 3; k++) for (let x = -h + [2, 9, 5][k]; x < h; x += 14.6) { if (Math.abs(x) < CAN + 9) continue; rows[k].push({ x: Math.round(x + r.range(-1.6, 1.6)), l: r.int(0, CROWDLOOKS.length - 1), s: r(), h: r() }); } for (const [who, x] of Object.values(cameo)) { let b = rows[0][0]; for (const f of rows[0]) if (Math.abs(f.x - x) < Math.abs(b.x - x)) b = f; b.who = who; b.h = .3; } return rows; })();
const BOXSEATS = [['anselm', -25], ['rosamund', 0], ['isolde', 25]];
/* between bouts a few people sit about: fewer in the rain, and nobody at night */
const standFill = () => { if (Crowd.on || Crowd.keep) return Crowd.full; const h = G.time / 60; return Crowd.full * clamp(Math.min((h - 6.5) / 1.5, (22 - h) / 2), 0, 1) * (G.rain ? .3 : 1); };
function drawStand(g, p, x, y) {
  const F = standFill(); x = Math.round(x); y = Math.round(y); /* cast: people whom a scene has put in particular seats */
  const K = Crowd.cast, put = (c, X, feet, dy) => g.drawImage(c, 0, 0, FANW, FANY - 4, x + X - FANX, y + feet - dy - FANY, FANW, FANY - 4), row = (L, feet, r) => { for (const f of L) { if (f.h > F || K && K.some(q => q.r === r && Math.abs(q.x - f.x) < 10)) continue; const [m, dy] = mood(f.s, f.x + p.x, feet); put(fan(f.who && !K ? NPCS[f.who].look : CROWDLOOKS[f.l], 0, m), f.x, feet, dy); } if (K) for (const q of K) if (q.r === r) { const [m, dy] = mood(q.s || .5, q.x + p.x, feet); put(fan(q.look, 0, q.m ?? m), q.x, feet, q.dy ?? dy); } }, W2 = STANDW / 2;
  row(SEATS[2], -46, 2); g.drawImage(standRise(), x - W2, y - 52); row(SEATS[1], -28, 1); g.drawImage(standRise(), x - W2, y - 35); row(SEATS[0], -10, 0);
  if (Crowd.on) for (const [who, u] of BOXSEATS) { const [m, dy] = mood(u / 60 + .5, 1e4 + u, 0), c = fan(NPCS[who].look, 0, Crowd.cheer > .5 ? m : m === 3 ? 3 : 0); g.drawImage(c, 0, 0, FANW, FANY - 3, x + u - FANX, y - 48 - (dy >> 1) - FANY, FANW, FANY - 3); }
  const f = standFront(); g.drawImage(f, x - f.ax, y - f.ay); const lift = Math.round(clamp(Crowd.gates[0], 0, 1) * 27); g.drawImage(portcullis(), 0, lift, 42, 31 - lift, x - 21, y - 31, 42, 31 - lift); const r = standRoof(); g.drawImage(r, x - r.ax, y - r.ay);
}
/* people along the rails: they only come out when there is something to see */
const BLANK = (() => { let c; return () => c || (c = Object.assign(mkCanvas(1, 1), { ax: 0, ay: 0 })); })();
function standing(m, tx, ty, v, flip, i) { const s = hash2(i, tx | 0, 77), l = CROWDLOOKS[Math.floor(hash2(tx | 0, ty | 0, i + 9) * CROWDLOOKS.length)]; return m.add({ id: propId++, k: 'fan', x: tx * 16, y: ty * 16, r: 0, box: [-8, -8, 16, 8], solid: 0, spr: BLANK, over(g, p, x, y) { if (!Crowd.on || s > Crowd.full * 1.15) return; const [q, dy] = mood(s, p.x, p.y - RING.cy), c = fan(l, v, q, flip); g.drawImage(c, Math.round(x) - c.ax, Math.round(y) - c.ay - dy); } }); }

/* ================= the ground itself ================= */
REG.lists = { name: 'The Lists', lvl: '5+', music: 'meadow' };
const LISTBOX = [107, 132.8, 132.6, 157.4], onLists = (tx, ty) => tx >= LISTBOX[0] && tx < LISTBOX[2] && ty >= LISTBOX[1] && ty < LISTBOX[3];
const RAILS = { west: [], east: [] };
function buildLists(m) {
  for (const p of m.props.slice()) if ((onLists(p.x / 16, p.y / 16) || p.k === 'tree' && p.y / 16 < 160.4 && p.y / 16 > 150 && p.x / 16 > 106 && p.x / 16 < 123) && ['tree', 'bush', 'rock', 'weed', 'log', 'mush', 'flower', 'forage'].includes(p.k)) m.remove(p);
  for (let y = 132; y < 157; y++) for (let x = 108; x < 132; x++) { const t = m.tile(x, y); if (t === T.WALL || t === T.COBBLE) continue; if (LIQ[t] || t === T.SAND) { if (y < 153 || x < 122) m.set(x, y, T.GRASS); } }
  const lay = (x0, y0, x1, y1, t) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m.set(x, y, t); };
  lay(RING.x0 - 1, 135, RING.x1 + 1, RING.y0, T.DIRT); lay(RING.x0 - 1, RING.y0, RING.x1 + 1, RING.y1 + 1, T.SAND); lay(106, RING.gy0, RING.x0, RING.gy1, T.DIRT); lay(RING.x0 + 1, 151, RING.x1 - 1, 152, T.DIRT); lay(130, 140, 131, 149, T.DIRT); lay(107, 152, 121, 154, T.DIRT); lay(111, 154, 113, 157, T.DIRT); lay(117, 154, 119, 157, T.DIRT);
  const rail = (k, x, y, spr, box, o) => m.add(Object.assign({ id: propId++, k, x, y, spr, r: 4, box, solid: 1 }, o));
  rail('stand', RING.cx, RING.t + 5, standBack, [-STANDW / 2 - 4, -84, STANDW + 8, 84], { over: drawStand, lampy: 1, light: [0, -60, 150, 'warm'] });
  for (const s of [-1, 1]) m.add({ id: propId++, k: 'glow', x: RING.cx + s * 128, y: RING.t + 4, r: 0, solid: 0, spr: BLANK, lampy: 1, light: [0, -52, 96, 'warm'] });
  RAILS.west.length = RAILS.east.length = 0;
  for (let y = RING.y0; y < RING.y1; y++) for (const [k, x] of [['west', RING.l - 5], ['east', RING.r + 5]]) { const gate = y >= RING.gy0 && y < RING.gy1, n = y - RING.y0, p = rail('rail', x, y * 16 + 16, gate ? () => gateV(n) : () => railV(n % 4 && y !== RING.gy1 && y !== RING.gy0 - 1 ? n % 4 : 0), [-4, -16, 8, 16]); if (gate) { p.side = k; RAILS[k].push(p); const up = p.spr; p.spr = BLANK; p.over = (g, p, x, y) => { const d = Math.round((k === 'west' ? 1 - Crowd.shut : Crowd.gates[1]) * 34), c = up(); if (d < 33) g.drawImage(c, 0, 0, c.width, c.height - d - 4, Math.round(x) - c.ax, Math.round(y) - c.ay + d, c.width, c.height - d - 4); }; if (k === 'west') p.solid = 0; } }
  for (let x = RING.x0; x < RING.x1; x++) rail('rail', x * 16 + 8, RING.b + 8, () => railH(x - RING.x0), [-8, -10, 16, 10]);
  for (const [x, y, c] of [[RING.l - 5, RING.gy0 * 16 + 1, 'red'], [RING.l - 5, RING.gy1 * 16 + 5, 'blue'], [RING.r + 5, RING.gy0 * 16 + 1, 'black'], [RING.r + 5, RING.gy1 * 16 + 5, 'black']]) rail('post', x, y, () => gatePost(c), [-5, -7, 10, 8]);
  for (const [x, y, c] of [[RING.l - 5, RING.y0 * 16 + 18, 'gold'], [RING.r + 5, RING.y0 * 16 + 18, 'gold'], [RING.l - 5, RING.b + 9, 'blue'], [RING.r + 5, RING.b + 9, 'red'], [RING.l + 80, RING.b + 9, 'red'], [RING.cx, RING.b + 9, 'gold'], [RING.r - 80, RING.b + 9, 'blue']]) m.add({ id: propId++, k: 'flag', x, y, r: 0, solid: 0, spr: () => pennant(0, c), anim: f => pennant(reduceMotion ? 0 : f, c) });
  for (const [x, y] of [[RING.l + 12, RING.t + 20], [RING.r - 12, RING.t + 20], [RING.l + 12, RING.b - 8], [RING.r - 12, RING.b - 8]]) m.add({ id: propId++, k: 'brazier', x, y, r: 5, solid: 0, spr: () => brazierSpr(0), anim: brazierSpr, lampy: 1, light: [0, -24, 104, 'fire'] });
  /* the camp behind it */
  deco(m, 'listsign', 107.6, 141.3, { r: 8, act: 'sign', text: 'THE LISTS. Bouts daily, wet or dry. Winners by the blue tent. Everybody else by the white one.' });
  m.add({ id: propId++, k: 'pav', x: 111.8 * 16, y: 156 * 16, spr: PAVS.prize, box: [-34, -24, 68, 24], solid: 1, tall: 1, act: 'prizes', lampy: 1, light: [0, -20, 70, 'warm'] }); m.add({ id: propId++, k: 'pav', x: 118.2 * 16, y: 156 * 16, spr: PAVS.leech, box: [-34, -24, 68, 24], solid: 1, tall: 1, act: 'patch', lampy: 1, light: [0, -20, 64, 'warm'] });
  deco(m, 'barrel', 114.7, 155.5, { r: 6 }); deco(m, 'crate', 108.4, 155.8, { r: 6 }); deco(m, 'hay', 121.4, 155, { r: 7 });
  let i = 0; for (let y = 139.9; y < 150; y += .92) if (y < RING.gy0 - .4 || y > RING.gy1 + .7) standing(m, 131.05 + (i % 2) * .75, y, 1, 1, i++); for (let x = 110.6; x < 130; x += .94) standing(m, x, 151.65 + (i % 2) * .42, 2, 0, i++); for (const y of [139.8, 146.9, 147.9, 148.9]) standing(m, 108.5 - (i % 2) * .5, y, 1, 0, i++);
}
/* rake marks, a painted ring and the town's arms, worked into the sand */
const sandArt = () => sprite('sandArt', (RING.x1 - RING.x0) * 16, (RING.y1 - RING.y0) * 16, 0, 0, p => {
  p.at(0, 0); const W = p.w, H = p.h, cx = W / 2, cy = H / 2 + 4, D = u32('#cfa86a'), L = u32('#f3e0b0'), C = u32('#fbf2d8');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - cx) / 1.42, dy = y - cy, r = Math.hypot(dx, dy) + (vnoise(x * .05, y * .05) - .5) * 7, k = ((r % 9) + 9) % 9, n = vnoise(x * .09 + 40, y * .09); if (k < 1 && n > .36) p.raw(x, y, D); else if (k > 1 && k < 2 && n > .5) p.raw(x, y, L); if (Math.abs(Math.hypot(dx, dy) - 44) < 1.1 && hash2(x >> 1, y >> 1, 4) > .16) p.raw(x, y, C); if (Math.min(x, W - 1 - x, y, H - 1 - y) === 9 && hash2(x >> 2, y >> 2, 6) > .24) p.raw(x, y, C); }
  const put = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hash2(x + i, y + j, 8) > .14) p.raw(cx + x + i, cy + y + j, col); }, red = u32('#cf7a5c'), gold = u32('#d9a441');
  for (let i = -26; i < 27; i++) { put(i, Math.round(-i * .62), 3, 2, red); put(i, Math.round(i * .62), 3, 2, gold); } for (let i = 0; i < 7; i++) for (let j = 0; j < 9 - i; j++) put(17 + i, -25 + i + j, 1, 1, red); for (let i = 0; i < 5; i++) { put(-27 + i * 4, -20 + Math.round(i * 2.5), 3, 3, gold); put(-23 + i * 4, -21 + Math.round(i * 2.5), 3, 2, gold); }
}, { outline: false });
function listsGround(g, cx, cy) { const x = RING.l - cx * CPX, y = RING.t - cy * CPX; if (x > CPX || y > CPX || x + RING.r - RING.l < 0 || y + RING.b - RING.t < 0) return; g.globalAlpha = .62; g.drawImage(sandArt(), x, y); g.globalAlpha = 1; }
