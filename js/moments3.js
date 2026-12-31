'use strict';
/* The last scenes: the wood, the hut, the sea and the isle. */

/* ================= WREN: in two heads ================= */
BEASTS.hart = {
  w: 88, h: 92, ax: 36, ay: 86, draw(p, an, f, o) {
    const C = o.R || R.white, ph = an === 'w' ? f / 4 * TAU : 0, b = an === 'w' ? (f % 2 ? -1 : 0) : f ? .4 : 0, sw = an === 'w' ? Math.sin(ph) : 0, cw = an === 'w' ? Math.cos(ph) : 0, far = { hi: .5 }, low = an === 'b' ? 1 : 0;
    const leg = (x, s, up, front, op) => { const fx = x + s * 5.6, kx = x + s * 2.6 + (front ? .9 : -1.6) + (up ? (front ? 1.8 : -.8) : 0), l = up * 2.8; p.part(q => { q.cap(x, -17 + b, kx, -9.6 + b * .5 - l * .6, front ? 2 : 2.7, 1.2, C, op); q.cap(kx, -9.6 + b * .5 - l * .6, fx, -1.8 - l, 1.15, .95, C, op); q.poly([[fx - 1.4, -1.9 - l], [fx + 1.3, -1.9 - l], [fx + 2, .2 - l], [fx - 1.2, .2 - l]], R.grey, op ? .3 : .55); }); };
    leg(-7.6, -sw, an === 'w' && cw < -.3 ? 1 : 0, 0, far); leg(7.6, sw, an === 'w' && cw > .3 ? 1 : 0, 1, far);
    p.part(q => { q.poly([[-13.4, -23 + b], [-17.4, -21.4 + b], [-15.6, -16.6 + b], [-12.4, -18 + b]], C, .9); }); p.part(q => { q.cap(-8.6, -20 + b, 7, -19.6 + b, 5, 4.8, C, { d: .6 }); q.ell(-9.2, -20.4 + b, 5.2, 5, C, { d: .6 }); q.ell(7.8, -19.8 + b, 4.6, 5.4, C, { d: .6 }); });
    leg(-10.8, sw, an === 'w' && cw > .3 ? 1 : 0, 0); leg(6, -sw, an === 'w' && cw < -.3 ? 1 : 0, 1);
    const nod = an === 'w' ? sw * .7 : an === 'i' && f ? .5 : 0, hx = low ? 21.6 : 14.6 + nod * .3, hy = low ? -20.4 : -38 + b + nod, ant = (dx, op) => { const X = hx - 1.6 + dx, Y = hy - 3.4, S = low ? .55 : 0, r = (x, y) => [X + x * Math.cos(S) - y * Math.sin(S), Y + x * Math.sin(S) + y * Math.cos(S)], cap = (a, c, u, v) => { const [x0, y0] = r(...a), [x1, y1] = r(...c); p.cap(x0, y0, x1, y1, u, v, R.bone, op); }; cap([0, 0], [-6.4, -6.6], 1.1, 1); cap([-6.4, -6.6], [-10, -15], 1, .9); cap([-10, -15], [-7.4, -26], .9, .5); cap([-4, -4.4], [.4, -11], .8, .45); cap([-8.6, -11.6], [-3, -18.4], .8, .45); cap([-9.6, -18.6], [-14.6, -24.4], .7, .45); };
    p.part(() => ant(8.4, { lo: 0, hi: .45 }));
    p.part(q => { if (low) q.poly([[4, -23.6 + b], [15.6, -25], [21, -21.6], [18, -17.4], [9.6, -15 + b]], C, (x, y) => .76 - (y + 24) * .03, { d: .5 }); else q.poly([[4, -24 + b], [10.4, -38 + b + nod], [16.6, -36 + b + nod], [12.8, -19 + b], [8, -16.4 + b]], C, (x, y) => .78 - (x - 9) * .03 + (y + 26) * -.005, { d: .5 }); if (!low) q.ell(10.8, -23 + b, 3.4, 4.2, C, { b: .2 }); });
    p.part(q => { q.poly([[hx - 3, hy - 2], [hx - 8, hy - 4.6], [hx - 3.4, hy + .6]], C, .5); q.ell(hx, hy, 3.4, 3.2, C); if (low) q.cap(hx + 1, hy + 1, hx + 5, hy + 6.4, 2.6, 1.6, C); else q.cap(hx + 1.2, hy + .6, hx + 7, hy + 3.6, 2.5, 1.6, C); });
    const nx = Math.round(low ? hx + 5.6 : hx + 7.8), ny = Math.round(low ? hy + 7.4 : hy + 3.2); p.rect(nx - 1, ny, 2, 2, R.black[2]); if (!(an === 'i' && o.shut)) p.rect(Math.round(hx + 1), Math.round(hy - (low ? 0 : 1)), 1, 2, INK);
    p.part(() => ant(0));
    /* four feet too long, and hung over two of the points */
    if (o.scarf) { const A = low ? [hx + 4, hy - 14] : [hx - 10.8, hy - 15.4], B = low ? [hx + 9.6, hy - 11] : [hx - 4.4, hy - 16], s = an === 'w' ? sw * 2.4 : f ? 1.2 : 0, G9 = R.green, len = low ? 11 : 20, end = (P0, l, d, sh) => { q0.poly([[P0[0] - 1.5, P0[1]], [P0[0] + 1.5, P0[1]], [P0[0] + 1.9 - d, P0[1] + l], [P0[0] - 1.7 - d, P0[1] + l]], G9, sh); }; let q0; p.part(q => { q0 = q; q.cap(A[0], A[1], (A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 3, 1.2, 1.3, G9).cap((A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 3, B[0], B[1], 1.3, 1.2, G9); end(A, len, s, .7); end(B, len * .5, s * .5, .55); }); for (let i = 0; i < 4; i++) if (3 + i * 5 < len) p.rect(Math.round(A[0] - 1.4 - s * (3 + i * 5) / len), Math.round(A[1] + 3 + i * 5), 3, 1, R.cream[3]); }
  }
};
