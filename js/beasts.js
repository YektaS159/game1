'use strict';
/* Creatures. Each entry draws itself facing right; anim is i(dle), w(alk) or a(ttack: 0 wind-up, 1 strike). */
function quad(p, o, an, f) {
  const ph = an === 'w' ? f / 4 * TAU : 0, b = an === 'w' ? (f % 2 ? -1 : 0) : an === 'i' ? (f ? .6 : 0) : 0, lx = an === 'a' ? (f ? 3 : -2) : 0, crouch = an === 'a' && !f ? 1.6 : 0;
  const L = o.len / 2, H = o.ht - crouch, r = o.r, R1 = o.R, far = { hi: .55 }, sw = Math.sin(ph) * (o.step || 3);
  const leg = (x, s, op, k = 1) => { p.cap(x + lx * .4, -H + r * .3, x + s + lx * .2, -1.6 - Math.max(0, s * k) * .3, o.lr, o.lr * .78, o.legR || R1, op); if (o.hoof) p.ell(x + s + lx * .2 + .4, -1, o.lr * 1.05, 1.1, o.hoof, op); };
  p.part(q => { leg(-L * .72 + 1.5, -sw, far); leg(L * .72 + 1.5, sw, far); });
  if (o.tail === 'thin') { p.cap(-L - r + 1 + lx, -H + b, -L - r - 5 + lx, -H + 2 + b + Math.sin(ph) * 1.5, .9, .6, o.tailR || R.pink).cap(-L - r - 5 + lx, -H + 2 + b + Math.sin(ph) * 1.5, -L - r - 9 + lx, -H - 1 + b, .6, .5, o.tailR || R.pink); }
  if (o.tail === 'bush') p.part(q => q.cap(-L - r + 2 + lx, -H - 1 + b, -L - r - 6 + lx, -H + 2 + b + Math.sin(ph) * 1.6 - (an === 'a' ? 3 : 0), 1.8, 1.5, R1).ell(-L - r - 3.4 + lx, -H + .6 + b, 2.6, 2, R1));
  if (o.tail === 'curl') p.cap(-L - r + 1, -H - 2 + b, -L - r - 2, -H - 4 + b, .8, .6, R1);
  if (o.tail === 'hair') p.part(q => q.cap(-L - r + 1.4, -H - 2 + b, -L - r - 2.4, -H + 7 + b + Math.sin(ph), 1.7, 1.1, o.maneR || R.black));
  p.part(q => {
    q.cap(-L + lx, -H + b, L + lx, -H + b - (o.rise || 0), r, o.r2 || r, R1, { d: .7 });
    if (o.belly) q.cap(-L * .8 + lx, -H + r * .55 + b, L * .8 + lx, -H + r * .55 + b, r * .55, r * .5, o.belly, { lo: .2, hi: .8 });
    if (o.wool) for (let i = 0; i < 7; i++) q.ell(-L + i * L * .34 + lx, -H - r * .5 + b + (i % 2) * 1.6, 3.2, 3, R1);
    if (o.spots) for (const [x, y, s] of [[-L * .6, -2, 3], [L * .3, 1, 2.6], [0, -3.4, 2]]) q.ell(x + lx, -H + y + b, s, s * .8, o.spots);
    if (o.stripe) for (let i = 0; i < 4; i++) q.line(-L + 2 + i * L * .5 + lx, -H - r + 1 + b, -L + 1 + i * L * .5 + lx, -H + 1 + b, o.stripe[1]);
  });
  p.part(q => { leg(-L * .72 - .5, sw, {}); leg(L * .72 - .5, -sw, {}); });
  const hx = L + (o.hx || 4) + lx * 1.3, hy = -H - (o.hy || 4) + b + (an === 'a' && f ? 2 : 0), h = o.hr;
  p.part(q => {
    q.cap(L - 1 + lx, -H - 1 + b, hx - 1, hy + 1, r * .8, h * .85, R1);
    if (o.mane) { for (let i = 0; i < 4; i++) q.ell(L - 3 + i * 1.6 + lx, -H - r * .7 - i * .9 + b, 2.3, 2.3, o.maneR || R1); }
  });
  p.part(q => {
    if (o.ear === 'point') q.poly([[hx - h * .9, hy - h * .5], [hx - h * .7, hy - h - 3], [hx + h * .2, hy - h * .6]], R1, .5).poly([[hx - h * .1, hy - h * .6], [hx + h * .3, hy - h - 2.6], [hx + h * .7, hy - h * .5]], R1, .7);
    if (o.ear === 'round') q.ell(hx - h * .6, hy - h * .9, 1.9, 1.9, o.earR || R1).ell(hx + h * .3, hy - h * .95, 1.7, 1.8, o.earR || R1);
    if (o.ear === 'flop') q.cap(hx - h * .7, hy - h * .5, hx - h * 1.4, hy + 1, 1.5, 1.1, o.earR || R1);
    q.ell(hx, hy, h, h * .92, o.headR || R1);
    q.cap(hx + h * .3, hy + h * .25, hx + h * .3 + o.snout, hy + h * .45, h * .55, o.snr || h * .42, o.snoutR || o.headR || R1);
    q.raw(q.tx(hx + h * .3 + o.snout + 1.2, 0), q.ty(0, hy + h * .3), o.nose || INK);
    if (an === 'a' && f) { q.line(hx + h * .5, hy + h * .9, hx + h * .2 + o.snout, hy + h * .95, R.red[1]); q.dot(hx + o.snout, hy + h * .75, R.bone[4]); }
  });
  if (o.tusk) p.cap(hx + h * .3 + o.snout - .4, hy + h * .8, hx + h * .3 + o.snout + 1.8, hy - .2, .8, .5, R.bone);
  if (o.horn) { p.cap(hx - 1, hy - h * .8, hx - 2, hy - h - 3, 1.1, .5, R.bone).cap(hx + 2, hy - h * .8, hx + 3, hy - h - 3, 1.1, .5, R.bone); }
  const e = o.eye || INK; p.rect(Math.round(hx + h * .2), Math.round(hy - h * .25), 1, o.eye2 ? 2 : 1, e);
}

const BEASTS = {
  rat: { w: 40, h: 26, ax: 20, ay: 22, draw(p, an, f, o) { quad(p, { len: 9, ht: 5, r: 3.6, r2: 3, hr: 2.7, hx: 3.4, hy: 1, snout: 2.4, snr: .9, lr: 1, step: 2, ear: 'round', earR: R.pink, tail: 'thin', R: o.R || R.brown, nose: R.pink[3], eye: R.red[4] }, an, f); } },
  wolf: { w: 56, h: 40, ax: 27, ay: 35, draw(p, an, f, o) { quad(p, { len: 15, ht: 11, r: 4.4, r2: 5, rise: 1, hr: 4, hx: 5, hy: 4, snout: 4, snr: 1.5, lr: 1.6, step: 4, ear: 'point', tail: 'bush', mane: 1, R: o.R || R.grey, belly: o.belly || R.white, eye: o.eye || R.yellow[4] }, an, f); } },
  boar: { w: 56, h: 40, ax: 27, ay: 35, draw(p, an, f, o) { quad(p, { len: 13, ht: 9, r: 6, r2: 6.6, hr: 4.6, hx: 5, hy: .5, snout: 4, snr: 2.1, snoutR: R.skinC, lr: 1.7, step: 3, ear: 'point', tail: 'curl', mane: 1, maneR: o.mane || R.darkwood, tusk: 1, R: o.R || R.brown, nose: R.skinC[1], eye: o.eye }, an, f); } },
  bear: { w: 68, h: 52, ax: 32, ay: 46, draw(p, an, f, o) { quad(p, { len: 19, ht: 13, r: 8.4, r2: 8, rise: 1, hr: 5.6, hx: 7, hy: 3, snout: 4, snr: 2.4, snoutR: o.sn || R.leather, lr: 3, step: 4, ear: 'round', R: o.R || R.brown, eye: o.eye }, an, f); } },
  cow: { w: 64, h: 48, ax: 30, ay: 42, draw(p, an, f) { quad(p, { len: 18, ht: 13, r: 7, r2: 6.6, hr: 4.4, hx: 6.4, hy: 4, snout: 3.6, snr: 2.6, snoutR: R.pink, lr: 1.9, step: 3, ear: 'flop', horn: 1, tail: 'hair', maneR: R.brown, R: R.white, spots: R.brown, hoof: R.black, eye2: 1 }, an, f); } },
  sheep: { w: 52, h: 40, ax: 25, ay: 35, draw(p, an, f) { quad(p, { len: 11, ht: 10, r: 6, r2: 6, hr: 3.5, hx: 5, hy: 2, snout: 2, snr: 1.7, headR: R.black, legR: R.black, lr: 1.3, step: 2.4, ear: 'flop', earR: R.black, wool: 1, R: R.cream, eye: R.white[4] }, an, f); } },
  pig: { w: 52, h: 36, ax: 25, ay: 31, draw(p, an, f) { quad(p, { len: 13, ht: 8, r: 5.8, r2: 5.6, hr: 4, hx: 4.6, hy: 1, snout: 2.4, snr: 2, lr: 1.6, step: 2.4, ear: 'point', tail: 'curl', R: R.skinD, nose: R.pink[1] }, an, f); } },
  horse: {
    w: 80, h: 64, ax: 36, ay: 58, draw(p, an, f, o) {
      const C = o.R || R.brown, M = o.mane || R.black, ph = an === 'w' ? f / 4 * TAU : 0, b = an === 'w' ? (f % 2 ? -1 : 0) : f ? .5 : 0, sw = an === 'w' ? Math.sin(ph) : 0, cw = an === 'w' ? Math.cos(ph) : 0, far = { hi: .55 }, sock = o.sock || R.cream;
      /* a leg with a knee, a white sock and a hoof */
      const leg = (x, s, up, front, op) => { const fx = x + s * 6.4, kx = x + s * 3 + (front ? 1.2 : -1.2) + (up ? (front ? 1.6 : -.6) : 0), l = up * 2.6; p.part(q => { q.cap(x, -15 + b, kx, -8.4 + b * .5 - l * .6, 2.9, 1.9, C, op); q.cap(kx, -8.4 + b * .5 - l * .6, fx, -3.4 - l, 1.6, 1.4, C, op); q.cap(fx, -4.6 - l, fx + .2, -3 - l, 1.6, 1.8, sock, op); q.poly([[fx - 1.8, -2.4 - l], [fx + 1.8, -2.4 - l], [fx + 2.6, .2 - l], [fx - 1.6, .2 - l]], R.black, op && op.hi ? .4 : .7); }); };
      leg(-8.6, -sw, an === 'w' && cw < -.3 ? 1 : 0, 0, far); leg(9.4, sw, an === 'w' && cw > .3 ? 1 : 0, 1, far);
      p.part(q => { q.cap(-14.6, -21 + b, -19.4, -17 + b + sw, 2.2, 2.9, M).cap(-19.4, -17 + b + sw, -19.8 - sw, -8.6 + b, 2.9, 1.5, M).cap(-19.8 - sw, -8.6 + b, -21 - sw, -6 + b, 1.4, .5, M); });
      p.part(q => { q.cap(-9.4, -17.8 + b, 8.4, -17.6 + b, 6.6, 6.2, C, { d: .6 }); q.ell(-10, -18.6 + b, 6.8, 6.5, C, { d: .6 }); q.ell(9.6, -17.4 + b, 5.9, 6.6, C, { d: .6 }); });
      leg(-12.4, sw, an === 'w' && cw > .3 ? 1 : 0, 0); leg(7.6, -sw, an === 'w' && cw < -.3 ? 1 : 0, 1);
      const nod = an === 'w' ? sw * .8 : an === 'i' && f ? .8 : 0, hx = 18.6 + nod * .4, hy = -32 + b + nod;
      p.part(q => { q.poly([[5, -23 + b], [13.6, -34.6 + b + nod], [20.4, -31.4 + b + nod], [15, -15.4 + b], [9, -13 + b]], C, (x, y) => .74 - (x - 9) * .035 + (y + 24) * -.006, { d: .5 }); });
      for (let i = 0; i < 6; i++) { const t = i / 5; p.ell(lerp(14.4, 4.6, t), lerp(-36 + nod, -22.4, t) + b, 2.7 - t * .5, 3, M, { b: i % 2 ? .1 : -.05 }); }
      p.part(q => { q.poly([[hx - 4, hy - 3], [hx - 3.2, hy - 8], [hx - .8, hy - 3.6]], C, .55).poly([[hx - 1.4, hy - 3.4], [hx + .2, hy - 7.8], [hx + 1.6, hy - 2.8]], C, .8); q.ell(hx, hy, 4.1, 3.9, C); q.cap(hx + 1.6, hy + .8, hx + 8, hy + 5.6, 3.2, 2.2, C); q.ell(hx + 8.6, hy + 6, 2.4, 2.1, o.muz || R.darkwood); });
      if (!o.noblaze) p.line(Math.round(hx + 3), Math.round(hy - 1), Math.round(hx + 8), Math.round(hy + 3), R.cream[4]); p.cap(hx - 1.6, hy - 4, hx + 2.6, hy - 1.6, 1.5, .8, M); p.rect(Math.round(hx + 1), Math.round(hy), 1, 2, INK).dot(Math.round(hx + 9), Math.round(hy + 5), INK);
      if (!o.bare) { p.line(Math.round(hx + 1), Math.round(hy + 4), Math.round(hx + 6), Math.round(hy), R.leather[2]).line(Math.round(hx + 3), Math.round(hy + 5), Math.round(3), Math.round(-23 + b), R.leather[2]); p.part(q => q.poly([[-6, -25 + b], [5, -25 + b], [6, -13.6 + b], [-7, -13.6 + b]], o.cloth || R.red, (x) => .66 - x * .03)); p.rect(-7, Math.round(-15 + b), 13, 1, R.gold[3]); p.part(q => { q.ell(-1, -25 + b, 5, 2.2, R.leather); q.cap(-5.4, -26 + b, -5.8, -28 + b, 1.4, 1.2, R.leather); }); }
    }
  },
  chicken: {
    w: 26, h: 26, ax: 12, ay: 22, draw(p, an, f, o) {
      const b = an === 'w' ? (f % 2 ? -1 : 0) : 0, peck = an === 'i' && f, C = o.R || R.white, s = an === 'w' ? Math.sin(f / 4 * TAU) * 2 : 0;
      p.line(-1, -4, -1 + s, -1, R.orange[3]).line(1, -4, 1 - s, -1, R.orange[2]);
      p.poly([[-4, -8 + b], [-9, -12 + b], [-6, -5 + b]], C, .5);
      p.ell(-.5, -7 + b, 5, 4.2, C); p.part(q => q.ell(-1.4, -7 + b, 3, 2.2, C, { hi: .8 }));
      const hx = peck ? 6 : 4, hy = peck ? -5 : -12 + b;
      p.cap(2, -9 + b, hx, hy, 2.4, 2.2, C); p.ell(hx, hy - 2.4, 1.6, 1.2, R.red); p.rect(hx + 2, hy - 1, 2, 1, R.orange[3]); p.rect(hx + 1, hy - 1, 1, 1, INK); p.rect(hx + 1, hy + 1, 1, 2, R.red[2]);
    }
  },
  slime: {
    w: 36, h: 32, ax: 18, ay: 28, draw(p, an, f, o) {
      const s = an === 'w' ? [0, 2.4, 0, -2][f] : an === 'a' ? (f ? 4 : -3) : f ? -.8 : .4, w = 10 - s * .8, h = 8 + s, C = o.R || R.slime;
      p.ell(0, -h, w, h, C, { clip: (x, y) => y < h * .82, d: .8 }); p.poly([[-w * .92, -3], [w * .92, -3], [w, -1], [-w, -1]], C, .32);
      p.ell(-w * .35, -h * 1.45, 2.4, 1.6, [C[4]]);
      const y = Math.round(-h * .95); p.rect(1, y, 2, 3, INK).rect(5, y, 2, 3, INK); p.rect(1, y, 1, 1, R.white[4]).rect(5, y, 1, 1, R.white[4]);
      if (o.crown) HELMS.crown(p, 0, 28 - h * 2 - 4);
      if (o.junk) { p.line(-4, -h, -1, -h + 3, R.bone[3]); p.dot(-5, -h + 1, R.bone[4]); }
    }
  },
  spider: {
    w: 52, h: 36, ax: 26, ay: 30, draw(p, an, f, o) {
      const C = o.R || R.night, ph = an === 'w' ? f / 4 * TAU : 0, up = an === 'a' ? (f ? 2 : -3) : 0, b = an === 'i' && f ? .6 : 0;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const x = -3 + i * 3, sw = Math.sin(ph + i * 1.7 + (s > 0 ? Math.PI : 0)) * 2.2, fx = (i - 1.4) * 6.6 + sw + 2, ky = -13 + Math.abs(i - 1.5) * 1.6, o2 = s < 0 ? { hi: .5 } : {};
        p.cap(x, -7 + b, (x + fx) / 2 + (s < 0 ? 1.5 : 0), ky + (s < 0 ? -1.5 : 0) + b, 1, .8, C, o2).cap((x + fx) / 2 + (s < 0 ? 1.5 : 0), ky + (s < 0 ? -1.5 : 0) + b, fx + (s < 0 ? 2 : 0), s < 0 ? -3 : -.6 - Math.max(0, sw) * .6, .8, .5, C, o2);
      }
      p.part(q => { q.ell(-6, -9 + b, 7, 5.6, C, { d: .8 }); q.ell(-7, -11 + b, 2, 1.4, o.mark || R.red); q.ell(-4, -10 + b, 1.2, 1, o.mark || R.red); });
      p.part(q => q.ell(4 + up * .6, -7 + b + up * .3, 4, 3.4, C)); const e = o.eye || R.red[4];
      p.rect(5, -9 + b, 1, 1, e).rect(7, -8 + b, 1, 1, e).rect(4, -7 + b, 1, 1, e); p.line(7, -5 + b, 8 + up, -3 + b, R.bone[3]);
    }
  },
  bat: {
    w: 44, h: 36, ax: 22, ay: 34, draw(p, an, f, o) {
      const C = o.R || R.night, w = an === 'a' ? (f ? 1 : -1) : [-1, -.2, 1, .2][f % 4], y = -18;
      for (const s of [-1, 1]) p.part(q => q.poly([[s * 2, y - 1], [s * 8, y - 6 * -w - 3], [s * 17, y + 7 * w - 2], [s * 13, y + 5 * w + 3], [s * 9, y + 3 * w + 2], [s * 5, y + 5]], C, (a, c) => .75 - Math.abs(a) * .03));
      p.part(q => { q.poly([[-3, y - 3], [-4, y - 8], [-.6, y - 4]], C, .5).poly([[3, y - 3], [4, y - 8], [.6, y - 4]], C, .6); q.ell(0, y, 4, 4.4, C); }); const e = o.eye || R.red[4];
      p.rect(-2, y - 1, 1, 2, e).rect(1, y - 1, 1, 2, e); p.rect(-1, y + 2, 1, 2, R.bone[4]).rect(1, y + 2, 1, 2, R.bone[4]);
    }
  },
  ghost: {
    w: 40, h: 46, ax: 20, ay: 42, draw(p, an, f, o) {
      const C = o.R || R.white, t = f * 1.4, lift = an === 'a' && f ? -2 : 0, y = -8 + lift;
      p.poly([[-7, y - 18], [7, y - 18], [9, y + 1], [6, y + 5 + Math.sin(t) * 2], [3, y + 1], [0, y + 6 + Math.cos(t) * 2], [-3, y + 1], [-6, y + 5 + Math.sin(t + 2) * 2], [-9, y + 1]], C, (a, c) => .7 - a * .035 - (c - y + 18) * .012);
      p.part(q => { const r = an === 'a' ? (f ? 7 : -2) : 0; q.cap(5, y - 13, 11 + r * .5, y - 9 - r, 2.4, 1.6, C).cap(-5, y - 13, -9 + r * 1.4, y - 7 - r, 2.4, 1.6, C, { hi: .8 }); });
      p.part(q => { q.ell(1, y - 20, 7.4, 7, C, { clip: (a, c) => (a - 2) * (a - 2) / 20 + (c - 1.4) * (c - 1.4) / 22 > 1 }); q.ell(3, y - 18.6, 4.6, 4.8, R.black, { hi: .4 }); });
      const e = o.eye || R.ice[3]; p.rect(1, y - 20, 2, 2, e).rect(5, y - 20, 2, 2, e);
      for (let i = 0; i < p.c.length; i++) if (p.c[i]) p.c[i] = (p.c[i] & 0xffffff | 0xd8000000) >>> 0;
    }
  },
  ogre: {
    w: 84, h: 78, ax: 38, ay: 70, draw(p, an, f, o) {
      const C = o.R || R.orc, ph = an === 'w' ? f / 4 * TAU : 0, sw = Math.sin(ph) * 4, b = an === 'w' ? (f % 2 ? -1.4 : 0) : an === 'i' && f ? 1 : 0, cl = o.cloth || R.leather;
      p.part(q => q.cap(-5, -17, -6 - sw * .7, -4, 5, 4.4, C, { hi: .75 }).ell(-5 - sw * .7, -2.4, 5.4, 3, C, { hi: .75 }));
      p.part(q => q.cap(6, -17, 7 + sw * .7, -4, 5.2, 4.6, C).ell(8 + sw * .7, -2.4, 5.8, 3, C));
      const arm = (s, hx, hy, op) => p.part(q => { q.cap(s * 12, -36 + b, (s * 12 + hx) / 2 + s * 3, (-36 + hy) / 2 + b, 5, 4.4, C, op).cap((s * 12 + hx) / 2 + s * 3, (-36 + hy) / 2 + b, hx, hy + b, 4.2, 3.6, C, op); q.ell(hx, hy + b, 4, 3.8, C, op); });
      arm(-1, -16 + sw * .4, -17, { hi: .72 });
      p.part(q => { q.ell(0, -28 + b, 15, 14, C, { d: .8 }); q.ell(3, -24 + b, 9, 8, o.belly || C, { lo: .3 }); if (o.fur) for (let i = 0; i < 9; i++) q.cap(-13 + i * 3.2, -36 + b + (i % 3) * 3, -14 + i * 3.2, -31 + b + (i % 3) * 3, 1.8, .8, C); q.poly([[-13, -20 + b], [13, -20 + b], [11, -9 + b], [4, -7 + b], [0, -11 + b], [-6, -7 + b], [-11, -10 + b]], cl, (x) => .6 - x * .02); q.rect(-14, -21 + b, 28, 2, cl[1]); });
      const hx = 4, hy = -43 + b;
      p.part(q => {
        if (o.horn) q.cap(hx - 5, hy - 4, hx - 11, hy - 10, 2.2, .7, R.bone).cap(hx + 5, hy - 4, hx + 11, hy - 10, 2.2, .7, R.bone);
        q.ell(hx, hy, 8.4, 7.6, C); q.ell(hx + 3, hy + 3.4, 5.6, 4, C, { b: .1 }); q.rect(hx - 1, hy - 3, 9, 1, C[0]);
        q.rect(hx + 1, hy - 2, 2, 2, o.eye || R.yellow[4]).rect(hx + 6, hy - 2, 2, 2, o.eye || R.yellow[4]); q.rect(hx - 1, hy + 4, 8, 1, INK); q.rect(hx, hy + 2, 1, 2, R.bone[4]).rect(hx + 6, hy + 2, 1, 2, R.bone[4]);
      });
      const A = an === 'a' ? (f ? [22, -14, .9] : [10, -56, -1.9]) : [18, -20 - sw * .3, -1.2 + sw * .02];
      if (!o.bare) p.part(q => { const c = Math.cos(A[2]), s = Math.sin(A[2]); q.cap(A[0] - c * 5, A[1] + b - s * 5, A[0] + c * 20, A[1] + b + s * 20, 2, 4.6, o.clubR || R.wood); for (let i = 0; i < 3; i++) q.ell(A[0] + c * (12 + i * 3.4) - s * (i % 2 ? 3 : -3), A[1] + b + s * (12 + i * 3.4) + c * (i % 2 ? 3 : -3), 1.4, 1.4, R.iron); });
      arm(1, A[0], A[1], {});
    }
  },
  golem: {
    w: 72, h: 66, ax: 34, ay: 60, draw(p, an, f, o) {
      const C = o.R || R.stone, ph = an === 'w' ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3, b = an === 'w' ? (f % 2 ? -1 : 0) : an === 'i' && f ? 1 : 0, g = o.glow || R.fire;
      const rock = (x, y, a, c, op) => p.part(q => q.poly([[x - a, y - c * .5], [x - a * .5, y - c], [x + a * .6, y - c * .9], [x + a, y - c * .2], [x + a * .8, y + c * .7], [x + a * .1, y + c], [x - a * .8, y + c * .8]], C, (u, v) => (op || .72) - (u - x) / a * .16 - (v - y) / c * .22, { d: .7 }));
      rock(-7, -6 - Math.max(0, sw) * .4, 6, 6, .5); rock(8, -6 - Math.max(0, -sw) * .4, 6.6, 6);
      const up = an === 'a' ? (f ? 6 : -16) : sw;
      rock(-17, -22 + b - (an === 'a' ? up * .6 : -sw), 5.6, 6.4, .5); rock(-18, -12 + b - (an === 'a' ? up : -sw), 5.4, 5.6, .5);
      rock(0, -25 + b, 14, 13); p.rect(-4, -26 + b, 7, 2, g[3]).rect(-1, -29 + b, 2, 8, g[2]); p.line(-8, -20 + b, -3, -23 + b, g[2]).line(4, -22 + b, 9, -17 + b, g[2]);
      rock(3, -42 + b, 7.6, 6.6); p.rect(3, -43 + b, 2, 2, g[4]).rect(8, -43 + b, 2, 2, g[4]);
      rock(17, -24 + b + up * .6, 6, 6.8); rock(19, -13 + b + up, 6.6, 6.4);
      if (o.moss) for (const [x, y, s] of [[-6, -37, 4], [5, -35, 3], [-17, -28, 3], [1, -48, 4]]) p.ell(x, y + b, s, s * .5, R.leaf);
    }
  },
  treant: {
    w: 84, h: 92, ax: 42, ay: 84, draw(p, an, f, o) {
      const B = R.bark, L = o.leaf || R.leafD, ph = an === 'w' ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3, b = an === 'w' ? (f % 2 ? -1 : 0) : f && an === 'i' ? .8 : 0;
      for (const [x, s, h] of [[-8, -sw, .6], [0, sw * .4, .7], [8, sw, 1]]) p.part(q => q.cap(x * .5, -16, x + s, -3, 4, 2.6, B, { hi: h }).cap(x + s, -3, x + s + 4, -1.4, 2.2, 1.2, B, { hi: h }));
      const up = an === 'a' ? (f ? 14 : -12) : sw;
      const arm = (s, op) => p.part(q => { q.cap(s * 7, -36 + b, s * 19, -34 + up * .6 + b, 3.6, 2.8, B, op).cap(s * 19, -34 + up * .6 + b, s * 25, -24 + up * 1.2 + b, 2.8, 2, B, op); for (const d of [-3, 0, 3]) q.cap(s * 25, -24 + up * 1.2 + b, s * 25 + d, -18 + up * 1.3 + b, 1.1, .6, B, op); });
      arm(-1, { hi: .7 });
      p.part(q => q.cap(0, -14 + b, 0, -42 + b, 10, 8, B, { d: 1, tex: (x, y) => ((x * 3 + (y >> 2)) % 5 === 0 ? -.18 : 0) }));
      p.rect(-4, -36 + b, 4, 4, INK).rect(3, -36 + b, 4, 4, INK).rect(-2, -35 + b, 2, 2, o.eye || R.yellow[4]).rect(5, -35 + b, 2, 2, o.eye || R.yellow[4]);
      p.poly([[-4, -27 + b], [7, -28 + b], [5, -23 + b], [2, -25 + b], [-1, -22 + b]], [INK], .5); p.cap(1, -33 + b, 3, -29 + b, 1.4, 1.8, B);
      for (const [x, y, s] of [[-13, -52, 9], [12, -53, 9], [0, -50, 9], [-7, -62, 9], [7, -63, 9], [0, -70, 7]]) p.part(q => q.ell(x, y + b, s, s * .85, L, { d: 1.3 }));
      arm(1, {});
    }
  },
  imp: {
    w: 40, h: 44, ax: 20, ay: 40, draw(p, an, f, o) {
      const C = o.R || R.fire, t = f * 1.57, y = -4 + Math.sin(t) * 1.2;
      for (let i = 0; i < 5; i++) { const a = i - 2; p.poly([[a * 4 - 3, y - 12], [a * 4 + Math.sin(t + i) * 2, y - 24 - (i === 2 ? 7 : i % 2 ? 4 : 0) + Math.cos(t * 2 + i) * 2], [a * 4 + 3, y - 12]], C, (u, v) => .5 - (v - y + 18) * -.02); }
      p.ell(0, y - 10, 9, 9, C, { b: .12 }); p.ell(1, y - 8, 5.6, 5.6, [C[3], C[4]]);
      p.rect(0, y - 13, 2, 4, INK).rect(5, y - 13, 2, 4, INK); p.line(1, y - 6, 5, y - 6, C[0]);
      const r = an === 'a' ? (f ? 5 : -4) : 0; p.ell(12 + r, y - 9 - r * .4, 2.6, 2.6, C).ell(-11 + r * .4, y - 8, 2.4, 2.4, C);
    }
  },
  crab: {
    w: 52, h: 34, ax: 26, ay: 28, draw(p, an, f, o) {
      const C = o.R || R.red, ph = an === 'w' ? f / 4 * TAU : 0, b = f % 2 ? .6 : 0, op = an === 'a' ? (f ? 5 : -2) : 0;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const sw = Math.sin(ph + i * 2) * 1.6; p.cap(s * 7, -6, s * (11 + i * 1.4), -8 + i * 1.6, 1.2, 1, C, { hi: .7 }).cap(s * (11 + i * 1.4), -8 + i * 1.6, s * (13 + i) + sw, -.8, 1, .6, C, { hi: .7 }); }
      p.part(q => { q.ell(0, -8 + b, 10.4, 6, C, { d: .8 }); q.ell(0, -4.6 + b, 8, 2.8, R.cream, { hi: .8 }); });
      for (const s of [-1, 1]) { p.cap(s * 3, -13 + b, s * 3.4, -16 + b, .8, .8, C); p.rect(s * 3 - (s < 0 ? 1 : 0), -18 + b, 2, 2, INK); p.part(q => { const X = s * 14, Y = -12 + b - op; q.cap(s * 8, -9 + b, X, Y + 1, 1.6, 1.8, C); q.ell(X + s * 2, Y - 2, 4.2, 3.6, C); q.poly([[X + s * 2, Y - 2], [X + s * 6, Y - 7], [X + s * 3, Y - 7]], [INK], .5); }); }
    }
  },
  dragon: {
    w: 176, h: 136, ax: 80, ay: 122, draw(p, an, f, o) {
      const C = o.R || R.crimson, W = o.wing || R.ember, Bl = o.belly || R.orange, t = an === 'w' ? f / 4 * TAU : f * .9, b = Math.sin(t) * 1.6, at = an === 'a' ? (f ? 1 : -1) : 0, flap = an === 'w' ? Math.sin(t) : an === 'a' ? (f ? .8 : -.9) : f ? .1 : -.1;
      const wing = (s, op) => p.part(q => {
        const bx = -4, by = -52 + b, tipY = -92 - flap * 22, ex = s > 0 ? -28 : 16, X = s > 0 ? -1 : .55;
        const pts = [[bx, by], [bx + X * 14, by - 24 - flap * 12], [bx + X * 58, tipY + 8], [bx + X * 50, by - 14 - flap * 10], [bx + X * 38, by + 2 - flap * 8], [bx + X * 26, by + 2 - flap * 3], [bx + X * 12, by + 12]];
        q.poly(pts, W, (x, y) => (op || .62) - ((x + 200) % 13) * .02 + (by - y) * .003, { d: .8 });
        q.cap(bx, by, bx + X * 14, by - 24 - flap * 12, 2.6, 2.2, C, { hi: op ? .6 : 1 }).cap(bx + X * 14, by - 24 - flap * 12, bx + X * 58, tipY + 8, 2.2, .8, C, { hi: op ? .6 : 1 });
        q.cap(bx + X * 14, by - 24 - flap * 12, bx + X * 50, by - 14 - flap * 10, 1.2, .6, C, { hi: .6 }).cap(bx + X * 14, by - 24 - flap * 12, bx + X * 38, by + 2 - flap * 8, 1.2, .6, C, { hi: .6 }).cap(bx + X * 14, by - 24 - flap * 12, bx + X * 26, by + 2 - flap * 3, 1.2, .6, C, { hi: .6 });
      });
      wing(-1, .42);
      let x = -22, y = -26, r = 9; p.part(q => { for (let i = 0; i < 9; i++) { const nx = x - 6.4, ny = y + 2.6 + Math.sin(t + i * .7) * 1.6, nr = r * .84; q.cap(x, y, nx, ny, r, nr, C, { d: .8 }); if (i % 2 === 0) q.poly([[x - 2, y - r + 1], [x - 5, y - r - 5], [x - 7, y - r + 1]], R.bone, .5); x = nx; y = ny; r = nr; } q.poly([[x + 2, y - 3], [x - 9, y - 6], [x - 11, y + 1], [x - 5, y + 4]], W, .5); });
      const leg = (lx, s, op) => p.part(q => { q.ell(lx, -20, 8, 10, C, op).cap(lx + 1, -16, lx + 4 + s, -5, 5, 3.6, C, op).ell(lx + 7 + s, -2.6, 7, 2.8, C, op); for (const c of [3, 6, 9]) q.cap(lx + 7 + s + c - 2, -2, lx + 9 + s + c - 1, -.8, 1.1, .5, R.bone); });
      const sw = an === 'w' ? Math.sin(t) * 5 : 0; leg(-10, -sw, { hi: .6 }); leg(22, sw, { hi: .6 });
      p.part(q => { q.cap(-14, -30 + b, 16, -36 + b, 16, 15, C, { d: 1 }); q.cap(-8, -21 + b, 20, -26 + b, 8, 9, Bl, { lo: .2, hi: .85, d: .7 }); for (let i = 0; i < 6; i++) q.poly([[-22 + i * 7, -44 + b - i * 1.2], [-20 + i * 7, -53 + b - i * 1.4], [-15 + i * 7, -44 + b - i * 1.2]], R.bone, .6); });
      leg(-16, sw, {}); leg(17, -sw, {});
      const hx = 52 + at * 8, hy = -66 + b - (at < 0 ? 10 : 0) + (at > 0 ? 14 : 0);
      p.part(q => { const nk = [[18, -42 + b], [30, -54 + b], [40, -66 + b - at * -2], [hx - 4, hy]]; for (let i = 0; i < 3; i++) { q.cap(nk[i][0], nk[i][1], nk[i + 1][0], nk[i + 1][1], 10 - i * 1.8, 8.4 - i * 1.4, C, { d: .8 }); q.poly([[nk[i][0] - 6, nk[i][1] - 6], [nk[i][0] - 9, nk[i][1] - 14], [nk[i][0], nk[i][1] - 9]], R.bone, .6); } q.cap(24, -36 + b, 38, -54 + b, 5, 4.4, Bl, { lo: .2, hi: .8 }); });
      p.part(q => {
        q.cap(hx - 6, hy - 6, hx - 17, hy - 15, 2.6, .8, R.bone).cap(hx - 2, hy - 7, hx - 10, hy - 19, 2.4, .8, R.bone);
        const j = at > 0 ? 7 : 2; q.cap(hx, hy + 4, hx + 15, hy + 5 + j, 4.6, 2.4, C, { hi: .7 }); if (at > 0) q.cap(hx + 4, hy + 3, hx + 14, hy + 6, 2.6, 2, R.fire);
        q.ell(hx, hy, 9, 8, C); q.cap(hx + 4, hy, hx + 17, hy + 2, 5.4, 3.6, C); for (const c of [8, 12, 16]) q.dot(hx + c, hy + 6, R.bone[4]);
        q.rect(hx + 1, hy - 4, 4, 2, R.yellow[4]).rect(hx + 3, hy - 4, 1, 2, INK); q.rect(hx + 18, hy - 1, 1, 1, INK); q.line(hx, hy - 6, hx + 7, hy - 4, C[0]);
      });
      wing(1);
    }
  },
  scarecrow: {
    w: 48, h: 56, ax: 24, ay: 52, draw(p, an, f, o) {
      const s = an === 'a' ? (f ? .5 : -.4) : Math.sin(f * 1.57) * .06;
      p.cap(0, 0, s * 6, -24, 1.3, 1.3, R.wood); p.part(q => q.cap(-15, -25 + s * 14, 15, -25 - s * 14, 1.6, 1.6, R.wood));
      for (const [x, d] of [[-15, 14], [15, -14]]) for (let i = -1; i < 2; i++) p.line(x, -25 + s * d, x + sign(x) * 4, -23 + s * d + i * 2, R.thatch[3]);
      p.part(q => q.poly([[-8, -31], [8, -31], [9, -12], [4, -14], [0, -11], [-5, -14], [-9, -12]], o.R || R.brown, (x) => .6 - x * .03)); p.rect(-3, -22, 3, 3, R.red[2]);
      p.part(q => q.ell(s * 8, -36, 6.6, 6.4, R.thatch)); p.rect(s * 8 - 3, -38, 2, 2, o.eye || INK).rect(s * 8 + 2, -38, 2, 2, o.eye || INK); p.line(s * 8 - 3, -33, s * 8 + 3, -33, INK);
      p.part(q => { q.ell(s * 8, -40, 9.4, 2.8, R.darkwood).ell(s * 8, -43, 5.4, 4.4, R.darkwood); });
    }
  }
};
const beastCache = new Map();
function beast(kind, opt, an, f) {
  const o = opt || {}, key = kind + '|' + (o.key || '') + an + f; let c = beastCache.get(key);
  if (!c) {
    const B = BEASTS[kind], k = o.k || 1, p = new Px(Math.ceil(B.w * k), Math.ceil(B.h * k)).at(B.ax * k, B.ay * k, 0, k);
    B.draw(p, an, f, o); p.outline(o.boss ? .7 : .8); beastCache.set(key, c = spr(p, Math.round(B.ax * k), Math.round(B.ay * k)));
  }
  return c;
}
