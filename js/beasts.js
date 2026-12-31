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

const SOOT = ramp('#120e16', '#241c28', '#3b2f3e', '#584757', '#7d6876');
/* what a slime can have inside it */
const GULP = {
  bone: p => { p.cap(-4, 0, 4, 0, 1, 1, R.bone); for (const s of [-1, 1]) p.ell(s * 4.6, -1.2, 1.4, 1.4, R.bone).ell(s * 4.6, 1.2, 1.4, 1.4, R.bone); },
  boot: p => { p.cap(-1.6, -4, -1.6, 2, 2.2, 2.2, R.leather).cap(-1.6, 2.4, 3.6, 2.8, 2, 1.7, R.leather); p.rect(-4, -6, 5, 1, R.leather[4]).rect(-4, 4, 9, 1, R.leather[0]); },
  turnip: p => { p.ell(0, 1, 3.6, 3.4, R.cream).ell(0, -.8, 3.4, 1.8, R.purple); p.line(0, 4, 1, 7, R.cream[3]).cap(0, -3, -2, -7, .9, .6, R.leaf).cap(0, -3, 2, -6.6, .9, .6, R.leaf); },
  sword: p => { p.poly([[-1, -8], [1, -8], [1.2, 2], [-1.2, 2]], R.steel, .85); p.rect(-3, 2, 6, 1, R.gold[3]).rect(-1, 3, 2, 3, R.leather[2]); },
  coin: p => { p.ell(-2, 1, 2.6, 2.6, R.gold).ell(2.4, -1.4, 2.6, 2.6, R.gold, { b: .1 }); p.dot(-2, 1, R.gold[1]).dot(2, -1, R.gold[1]); },
  shoe: p => { for (let i = 0; i < 8; i++) { const a = -3.9 + i * .665, c = a + .665; p.cap(Math.cos(a) * 4, Math.sin(a) * 4.4, Math.cos(c) * 4, Math.sin(c) * 4.4, 1.3, 1.3, R.steel); } },
  duck: p => { p.ell(0, 1.4, 3.8, 2.8, R.yellow).ell(2, -2.4, 2.2, 2.2, R.yellow); p.poly([[4, -2.6], [6.6, -1.8], [4, -1.2]], R.orange, .8).dot(2.6, -3, INK); }
};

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
  /* slimes keep what they swallow */
  slime: {
    w: 40, h: 36, ax: 20, ay: 32, draw(p, an, f, o) {
      const s = an === 'w' ? [0, 2.4, 0, -2][f] : an === 'a' ? (f ? 4 : -3) : f ? -.8 : .4, w = 11 - s * .8, h = 8.6 + s, C = o.R || R.slime, jig = an === 'w' ? Math.sin(f * 1.57) : 0;
      p.poly([[-w * .9, -3.4], [w * .9, -3.4], [w + 1, -.2], [w * .5, -1], [w * .2, 0], [-w * .3, -.8], [-w * .6, 0], [-w - 1, -.4]], C, .42); p.ell(0, -h, w, h, C, { clip: (x, y) => y < h * .82, d: .8, hi: .8 });
      if (o.in) { const q = new Px(p.w, p.h).at(p.ox + (-3.4 + jig * .6) * p.k, p.oy - h * .74 * p.k, o.tilt ?? .4, p.k * (o.big || 1)); GULP[o.in](q); for (let i = 0; i < q.c.length; i++) if (q.c[i] && p.c[i]) p.c[i] = mixc(q.c[i], C[2], .2); }
      for (const [x, y, r] of [[-.62, 1.3, .8], [.5, 1.52, .7], [.1, .42, .6], [-.2, 1.62, .5]]) p.dot(x * w * .8, -h * y, C[4]);
      p.ell(-w * .36, -h * 1.5, 2.8, 1.5, [C[4]], { rot: -.35 }).dot(-w * .7, -h * 1.12, C[4]).dot(-w * .72, -h * 1.02, C[4]);
      const y = Math.round(-h * 1.02), x0 = Math.round(w * .56) - 5; p.rect(x0, y, 2, 3, INK).rect(x0 + 5, y, 2, 3, INK); p.rect(x0, y, 1, 1, R.white[4]).rect(x0 + 5, y, 1, 1, R.white[4]); if (an === 'a') p.rect(x0 + 2, y + 4, 3, f ? 3 : 1, INK); else p.rect(x0 + 2, y + 4, 3, 1, C[0]);
      if (o.crown) HELMS.crown(p, 0, 32 - h * 2 - 4);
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
  /* an old forest with a grievance: somebody left an axe in it, and somebody else nailed up a notice */
  treant: {
    w: 124, h: 128, ax: 62, ay: 114, draw(p, an, f, o) {
      const B = R.bark, L = o.leaf || R.leafD, ph = an === 'w' ? f / 4 * TAU : 0, sw = Math.sin(ph) * 3, b = an === 'w' ? (f % 2 ? -1 : 0) : f && an === 'i' ? .8 : 0, up = an === 'a' ? (f ? -1 : 1) : 0, lean = an === 'a' ? (f ? 3 : -3) : 0, far = { hi: .62 };
      const groove = (x, y) => (((x * 5 + (y >> 2) * 3 + ((x * y) >> 5)) % 7) === 0 ? -.2 : ((x + (y >> 3)) % 5 === 0 ? .08 : 0)), X = (x, y) => x + lean * clamp((-y - 10) / 60, 0, 1.4);
      const leaf = (x, y, r, C = L, k = 0) => p.part(q => { q.ell(X(x, y), y + b, r, r * .82, C, { d: 1.4, b: k }); for (let i = 0; i < r * .9; i++) { const a = i * 2.4, d = r * (.35 + (i % 3) * .24); q.dot(X(x, y) + Math.cos(a) * d, y + b + Math.sin(a) * d * .7, C[i % 2 ? 4 : 1]); } });
      const bough = (pts, r0, r1, op = {}) => p.part(q => { for (let i = 0; i < pts.length - 1; i++) { const n = pts.length - 1, A = pts[i], Z = pts[i + 1]; q.cap(X(A[0], A[1]), A[1] + b, X(Z[0], Z[1]), Z[1] + b, lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), B, Object.assign({ tex: 0 }, op)); } });
      /* the crown, far side first */
      leaf(-14, -84, 10, L, -.2); leaf(10, -88, 11, L, -.2); leaf(26, -74, 8, L, -.2); leaf(-28, -72, 8, L, -.2);
      bough([[-5, -58], [-14, -70], [-26, -76], [-34, -88]], 5, 1.2); bough([[-14, -70], [-13, -82], [-19, -94]], 3, 1); bough([[6, -58], [16, -70], [30, -78], [36, -92]], 5, 1.2); bough([[2, -60], [4, -78], [-1, -94], [3, -102]], 4.4, 1); bough([[16, -70], [17, -84], [23, -93]], 3, 1);
      /* roots for feet */
      for (const [x, s, h, r] of [[-15, -sw, .62, 4], [15, sw * .8, .62, 4], [-7, sw, .8, 4.4], [8, -sw, 1, 4.6], [0, sw * .4, .9, 4]]) p.part(q => { const e = x * 1.55 + s; q.cap(x * .55, -15, e * .8, -5, r, r * .72, B, { hi: h }).cap(e * .8, -5, e + Math.sign(x || 1) * 3, -1.6, r * .72, 1.3, B, { hi: h }); if (Math.abs(x) > 6) q.cap(e * .7, -4, e * .7 + Math.sign(x) * 1.5, -.6, r * .5, .8, B, { hi: h }); });
      /* arms: long, jointed, and wound about with bramble */
      const arm = (s, op) => {
        const S = [X(s * (s > 0 ? 15 : 12), -45), -45 + b], E = up > 0 ? [s * 27, -68] : up < 0 ? [s * 24 + 5, -30] : [s * 27 + sw * .5 * s, -38 - (s > 0 ? 3 : 0)], H = up > 0 ? [s * 34, -92] : up < 0 ? [s * 28 + 14, -8] : [s * 35 + sw * s, -20], a = Math.atan2(H[1] - E[1], H[0] - E[0]);
        p.part(q => { q.cap(S[0], S[1], E[0], E[1] + b, 5, 3.8, B, op).cap(E[0], E[1] + b, H[0], H[1] + b, 3.8, 3, B, op); q.cap(E[0], E[1] + b, E[0] + s * 5, E[1] - 6 + b, 2, .7, B, op); for (const d of [-.75, -.25, .25, .75]) { const u = a + d, l = d * d < .1 ? 10 : 8; q.cap(H[0], H[1] + b, H[0] + Math.cos(u) * l * .6, H[1] + Math.sin(u) * l * .6 + b, 2, 1.4, B, op).cap(H[0] + Math.cos(u) * l * .6, H[1] + Math.sin(u) * l * .6 + b, H[0] + Math.cos(u + .3) * l * 1.25, H[1] + Math.sin(u + .3) * l * 1.25 + b, 1.3, .5, B, op); } });
        const V = op.hi ? R.crimson[1] : R.crimson[2]; for (let i = 0; i < 15; i++) { const t = i / 14, A = t < .5 ? S : [E[0], E[1] + b], Z = t < .5 ? [E[0], E[1] + b] : [H[0], H[1] + b], u = (t % .5) * 2, x = lerp(A[0], Z[0], u), y = lerp(A[1], Z[1], u), w = Math.sin(t * 15) * 3.4; p.dot(x + w, y + w * .3, V).dot(x + w + 1, y + w * .3, V); if (i % 3 === 1) p.dot(x + w * 1.4, y - 2, R.bone[3]); if (i % 5 === 2) p.ell(x + w, y + 1, 1.5, 1.5, R.purple, { b: .1 }); }
      };
      arm(-1, far);
      /* the trunk */
      p.part(q => q.poly([[-15, -8], [-12, -22], [-14, -38], [-17, -50], [-11, -60], [-6, -63], [0, -58], [6, -64], [13, -59], [17, -48], [13, -34], [12, -20], [16, -8], [6, -5], [-5, -5]].map(([x, y]) => [X(x, y), y + b * (y < -20 ? 1 : .3)]), B, (x, y, i, j) => .66 - (x - lean) * .021 + groove(i, j) - (y > -14 ? .1 : 0), { d: .5 }));
      p.part(q => { q.cap(X(-14, -55), -56 + b, X(-2, -51), -51 + b, 3.4, 2.6, B, { b: .06 }); q.cap(X(15, -57), -58 + b, X(5, -51), -51 + b, 3.4, 2.6, B); });
      const eye = o.eye || R.yellow[4], ex = X(0, -48); for (const [x, w] of [[-10, 7], [3, 7]]) { p.poly([[ex + x, -50 + b], [ex + x + w, -48.6 + b], [ex + x + w - 1, -44 + b], [ex + x + 1, -45 + b]], [INK], .5); p.rect(Math.round(ex + x + (x < 0 ? 3 : 1.4)), Math.round(-48 + b), 2, 2, eye); p.dot(ex + x + (x < 0 ? 4 : 2.4), -48.4 + b, R.white[4]); }
      /* a snapped branch for a nose, still trying to grow */
      p.part(q => { q.cap(X(-2, -43), -43 + b, X(6, -39), -39 + b, 2.6, 2, B, { b: .08 }); q.ell(X(7, -39), -39 + b, 1.4, 1.9, R.wood, { lo: .5 }); }); p.line(X(3, -41), -42 + b, X(2, -46), -45 + b, R.leaf[2]).ell(X(1, -46), -46 + b, 1.8, 1.1, R.leaf, { b: .15 });
      const m = an === 'a' ? 3 : 0; p.poly([[-9, -36], [-5, -34.6], [-2, -36.6], [2, -34.6], [5, -36.8], [10, -35], [9, -29 + m], [5, -27 + m * 1.4], [3, -30 + m], [0, -26 + m * 1.5], [-3, -30 + m], [-6, -27 + m]].map(([x, y]) => [X(x, y), y + b]), [INK], .5); p.poly([[-5, -31], [6, -31.6], [4, -28.6 + m], [0, -27.4 + m], [-4, -29 + m]].map(([x, y]) => [X(x, y), y + b]), R.ember, (x, y) => .35 + (y + 31) * .13 + m * .06);
      for (let i = 0; i < 9; i++) { const x = -9 + i * 2.3, l = 5 + (i * 5) % 7; p.line(X(x, -28), -27 + b + (i % 3), X(x + Math.sin(ph + i) * .8, -24), -27 + l + b + (i % 3), R.leaf[1 + i % 3]).line(X(x + 1, -28), -27 + b + (i % 3), X(x + 1, -24), -28 + l * .7 + b + (i % 3), R.leaf[2]); }
      /* the axe nobody came back for */
      p.part(q => { q.cap(-13 + lean * .3, -20 + b, -29 + lean * .3, -13 + b, 1.5, 1.4, R.wood); q.poly([[-15 + lean * .3, -25 + b], [-8 + lean * .3, -24 + b], [-7 + lean * .3, -15 + b], [-14 + lean * .3, -15 + b], [-17 + lean * .3, -19 + b]], R.steel, (x) => .4 + (x + 17) * .04); });
      /* and the notice */
      p.part(q => q.poly([[4, -21], [16, -22.4], [16.4, -13.4], [4.4, -12]].map(([x, y]) => [x + lean * .2, y + b * .5]), R.cream, .74)); { const x = Math.round(6 + lean * .2), y = Math.round(-20 + b * .5), I = R.red[1]; for (const [i, j] of [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [5, 0], [6, 0], [7, 0], [5, 1], [7, 1], [5, 2], [7, 2], [5, 3], [7, 3], [5, 4], [6, 4], [7, 4]]) p.raw(p.tx(x, 0) + i, p.ty(0, y) + j, I); }
      for (const [x, y, r] of [[-13, -40, 4], [-15, -36, 3]]) p.part(q => q.ell(X(x, y), y + b, r, r * .55, R.red, { clip: (u, v) => v < r * .3 }).rect(X(x, y) - r * .6, y + b, r * 1.2, 1, R.cream[3]));
      /* the near side of the crown, a nest, and the only one who is not upset */
      leaf(-31, -90, 8); leaf(-20, -98, 9); leaf(-6, -72, 7, L, .05); leaf(-2, -104, 9); leaf(24, -98, 9, R.leaf, -.12); leaf(36, -92, 8); leaf(12, -76, 6, R.leaf, -.15); leaf(-36, -80, 6, R.leaf, -.15);
      p.part(q => { q.ell(X(26, -80), -80 + b, 6, 3, R.thatch, { lo: .1 }); for (let i = 0; i < 6; i++) q.line(X(21 + i * 2, -80), -79 + b, X(19 + i * 2.6, -80), -82 + b, R.thatch[i % 2 ? 4 : 1]); }); p.part(q => { q.ell(X(26, -85), -85 + b, 3, 2.6, R.blue).ell(X(28.4, -88), -88 + b, 2, 1.9, R.blue); q.poly([[X(30, -88), -88.6 + b], [X(33, -88), -87.6 + b], [X(30, -88), -87 + b]], R.orange, .8); q.ell(X(27, -84), -83.6 + b, 1.6, 1.2, R.orange); }); p.dot(X(29, -88), -88.6 + b, INK);
      arm(1, {});
    }
  },
  /* soot with opinions, and one lit match between them */
  imp: {
    w: 60, h: 62, ax: 28, ay: 54, draw(p, an, f, o) {
      const C = o.R || SOOT, t = an === 'w' ? f * 1.57 : f * 2, y = Math.sin(t) * 1.1, wd = an === 'a' && !f, st = an === 'a' && f, fl = an === 'w' ? Math.sin(t) : f ? .7 : -.5, lean = st ? 3 : wd ? -2 : 0;
      const wing = (s, op) => p.part(q => { const bx = -3 + lean * .5 + (s < 0 ? 3 : 0), by = -17 + y, X = s < 0 ? .7 : 1; q.poly([[bx, by], [bx - 9 * X, by - 11 - fl * 5], [bx - 19 * X, by - 9 - fl * 7], [bx - 16 * X, by - 2 - fl * 3], [bx - 12 * X, by - 3 - fl * 2], [bx - 9 * X, by + 3 - fl], [bx - 5 * X, by + 1], [bx - 2, by + 5]], R.crimson, (u, v) => op + (by - v) * .012); q.cap(bx, by, bx - 9 * X, by - 11 - fl * 5, 1.2, 1, C).cap(bx - 9 * X, by - 11 - fl * 5, bx - 19 * X, by - 9 - fl * 7, 1, .5, C); });
      wing(-1, .3);
      const tw = Math.sin(t + 1) * 2; p.cap(-3, -9 + y, -9, -5 + y, 1.6, 1.3, C).cap(-9, -5 + y, -15, -6 + y + tw, 1.3, 1, C).cap(-15, -6 + y + tw, -18, -11 + y + tw, 1, .8, C); p.poly([[-21, -11 + y + tw], [-18.6, -17 + y + tw], [-14.6, -11.6 + y + tw]], R.fire, (u, v) => .35 + (v + 17 - y - tw) * .1);
      for (const [x, k] of [[3.4, .6], [-1.6, 1]]) p.part(q => { q.cap(x + lean * .3, -8 + y, x + 1 - lean * .3, -3.4 + y + (an === 'w' ? Math.sin(t + x) : 0), 2.2, 1.6, C, { hi: k }).ell(x + 2 - lean * .3, -2 + y + (an === 'w' ? Math.sin(t + x) : 0), 2.4, 1.4, C, { hi: k }); });
      const hand = wd ? [-2, -35 + y] : st ? [17, -15 + y] : [11, -14 + y], tip = wd ? [-13, -45 + y] : st ? [30, -17 + y] : [15, -33 + y], tail = wd ? [5, -29 + y] : st ? [7, -13 + y] : [9.6, -4 + y];
      p.part(q => q.cap(4 + lean, -15 + y, hand[0] * .8 - 1, hand[1] - 1, 1.7, 1.5, C, { hi: .6 }));
      p.part(q => { q.ell(1 + lean * .5, -11.4 + y, 6.2, 6.4, C, { d: .8 }); q.ell(2.4 + lean * .5, -9.8 + y, 3.7, 4, R.ember, { lo: .15, hi: .8, d: 1 }); }); p.line(1 + lean * .5, -13 + y, 3 + lean * .5, -10 + y, R.fire[3]).line(3 + lean * .5, -10 + y, 2 + lean * .5, -8 + y, R.fire[4]).line(4 + lean * .5, -12 + y, 3 + lean * .5, -10 + y, R.fire[2]);
      const hx = 2 + lean, hy = -22 + y; p.part(q => { q.poly([[hx - 7, hy - 1], [hx - 14, hy - 5], [hx - 7, hy + 3.4]], C, .45).poly([[hx + 7, hy - 1.6], [hx + 12.6, hy - 6], [hx + 7.6, hy + 2.4]], C, .6); q.ell(hx, hy, 8.4, 7.2, C, { d: .7 }); q.ell(hx + 1.4, hy + 3, 6.4, 3.8, C, { d: .6 }); });
      for (const [x, s] of [[-4.4, -1], [5, 1]]) p.part(q => q.cap(hx + x, hy - 5.4, hx + x + s * 2.6, hy - 9.6, 1.7, 1.3, R.ember).cap(hx + x + s * 2.6, hy - 9.6, hx + x + s * 1.2, hy - 13, 1.3, .4, R.fire, { b: .1 }));
      for (let i = 0; i < 3; i++) { const a = i - 1; p.poly([[hx + a * 2.6 - 1.8, hy - 6], [hx + a * 2.8 + Math.sin(t * 2 + i * 2) * 1.2, hy - 10.6 - (i === 1 ? 2.6 : 0) + Math.cos(t + i) * 1.2], [hx + a * 2.6 + 1.8, hy - 6]], R.fire, (u, v) => .95 + (v - hy + 6) * .1); }
      p.poly([[hx - 2.4, hy - 3.4], [hx + 2.2, hy - 1.4], [hx + 1.6, hy + 1.4], [hx - 2, hy + 1]], R.fire, .9).poly([[hx + 4, hy - 1.4], [hx + 8, hy - 3.2], [hx + 7.4, hy + 1], [hx + 4.2, hy + 1.4]], R.fire, .9); p.rect(Math.round(hx + .4), Math.round(hy - .8), 1, 2, INK).rect(Math.round(hx + 5.4), Math.round(hy - .8), 1, 2, INK);
      p.poly([[hx - 3.4, hy + 3], [hx + 8, hy + 2.4], [hx + 5.4, hy + (an === 'a' ? 6.6 : 5.2)], [hx - .4, hy + (an === 'a' ? 6.8 : 5.4)]], [R.crimson[0]], .5); for (let i = 0; i < 4; i++) p.dot(hx - 1.6 + i * 2.6, hy + 3, R.bone[4]);
      wing(1, .5);
      /* the match */
      p.part(q => { q.cap(tail[0], tail[1], tip[0], tip[1], 1, 1, R.cream, { lo: .3 }); q.ell(tip[0], tip[1], 2.2, 2.2, R.red); }); const big = wd ? 1.6 : st ? .55 : 1, fk = Math.sin(t * 2) * 1.4; p.poly([[tip[0] - 3 * big, tip[1]], [tip[0] - 2.6 * big + fk * .4, tip[1] - 4 * big], [tip[0] + fk, tip[1] - 9.6 * big], [tip[0] + 2.8 * big + fk * .3, tip[1] - 3.6 * big], [tip[0] + 2.8 * big, tip[1]], [tip[0], tip[1] + 2 * big]], R.fire, (u, v) => .5 + (v - tip[1] + 9 * big) / (12 * big) * .5); p.ell(tip[0] + fk * .2, tip[1] - 1.4 * big, 1.4 * big, 2.2 * big, [R.fire[4]]);
      p.part(q => { q.cap(-2.6 + lean, -14.6 + y, hand[0] - (wd ? -1 : 4), hand[1] + (wd ? 6 : 2.4), 2, 1.7, C).cap(hand[0] - (wd ? -1 : 4), hand[1] + (wd ? 6 : 2.4), hand[0], hand[1], 1.7, 1.5, C); q.ell(hand[0], hand[1], 2.3, 2.1, C, { b: .1 }); });
    }
  },
  /* the hearth at the bottom of the Delve, which got up. Flames behind the grate, fire irons for a crown */
  cinder: {
    w: 156, h: 150, ax: 70, ay: 136, draw(p, an, f, o) {
      const C = SOOT, F = R.fire, I = R.black, t = an === 'w' ? f * 1.57 : f * 2.1, y = Math.sin(t) * 1.6, wd = an === 'a' && !f, st = an === 'a' && f, lean = st ? 6 : wd ? -4 : 0, hot = wd ? .22 : st ? .1 : 0;
      const flame = (x, yb, w, h, k = 0, r = F) => p.poly([[x - w, yb], [x - w * .8 + Math.sin(t + k) * w * .3, yb - h * .45], [x + Math.sin(t * 2 + k) * w * .6, yb - h], [x + w * .85 + Math.cos(t + k) * w * .25, yb - h * .4], [x + w, yb]], r, (u, v) => .98 + (v - yb) / h * .72);
      /* smoke instead of legs */
      for (const [x, Y, w, h, k] of [[-30, -6, 8, 5, .34], [24, -5, 9, 5, .34], [-20, -11, 13, 8, .42], [16, -12, 13, 8, .42], [-3, -9, 15, 8, .55], [-9, -21, 15, 11, .6], [9, -22, 14, 11, .62]]) p.part(q => q.ell(x + Math.sin(t + Y) * 1.6, Y + y * .5, w, h, R.night, { hi: k, d: 1.4 })); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 6 + i * 1.7; p.dot(Math.cos(a + t * .3) * r - 2, -13 + Math.sin(a + t * .3) * r * .42 + y, F[1 + i % 3]); }
      /* a mantle with a burning hem */
      p.part(q => { q.poly([[-16 + lean, -84 + y], [12 + lean, -86 + y], [2, -40], [-16, -20 + y], [-24, -13], [-30, -19 + y], [-37, -12], [-40, -24], [-34, -46], [-26 + lean * .6, -70 + y]], R.crimson, (u, v) => .52 - ((Math.floor((u + v * .3) / 5)) % 2 ? .16 : 0) + (u + 20) * .006, { d: .6 }); }); for (const [x, Y, w, h] of [[-38, -13, 4, 13], [-30, -17, 4, 11], [-23, -13, 4, 12], [-15, -20, 4, 10], [-41, -24, 3, 9]]) flame(x, Y + 2, w, h, x);
      /* far arm: a palmful of fire */
      const fh = wd ? [30, -72] : st ? [34, -44] : [31, -52 + y]; p.part(q => { q.cap(16 + lean, -78 + y, 25 + lean * .6, -62 + y, 7, 5, C, { hi: .7 }).cap(25 + lean * .6, -62 + y, fh[0], fh[1], 5, 4, C, { hi: .7 }); q.ell(fh[0] + 2, fh[1], 4.6, 3.8, C, { hi: .8 }); for (let i = 0; i < 4; i++) q.cap(fh[0] + 1 + i * 2, fh[1] - 1, fh[0] + 3 + i * 2.4, fh[1] - 5 + (i > 2 ? 1 : 0), 1.4, .8, C, { hi: .8 }); }); flame(fh[0] + 5, fh[1] - 2, wd ? 7 : 4.6, wd ? 21 : 13, 3); p.ell(fh[0] + 5, fh[1] - 5, wd ? 3 : 2, wd ? 5 : 3, [F[4]]);
      /* the body is a chimney breast */
      p.part(q => q.poly([[-19 + lean, -84 + y], [-8 + lean, -90 + y], [10 + lean, -90 + y], [21 + lean, -83 + y], [23 + lean * .8, -68 + y], [17 + lean * .4, -44 + y], [13, -27 + y], [-12, -27 + y], [-17 + lean * .4, -46 + y], [-23 + lean * .8, -68 + y]], C, (u, v, i, j) => .72 - (u - lean) * .014 + (v + 60) * -.003 + ((i * 7 + j * 3) % 11 === 0 ? -.16 : 0), { d: .7 }));
      for (const L of [[[-18, -74], [-13, -68], [-16, -60], [-12, -52]], [[16, -40], [11, -36], [13, -30]], [[-14, -42], [-9, -36], [-11, -31]], [[19, -74], [15, -70], [18, -63]], [[-4, -88], [-6, -82], [-2, -79]]]) for (let i = 0; i < L.length - 1; i++) { const s = lean * clamp((-L[i][1] - 27) / 55, 0, 1); p.line(L[i][0] + s, L[i][1] + y, L[i + 1][0] + s, L[i + 1][1] + y, F[3]); p.line(L[i][0] + s + 1, L[i][1] + y, L[i + 1][0] + s + 1, L[i + 1][1] + y, F[1]); }
      /* the grate */
      const gx = -10 + lean * .7, gy = -72 + y; p.part(q => q.poly([[gx - 3, gy + 31], [gx - 3, gy + 8], [gx + 2, gy], [gx + 11, gy - 4], [gx + 20, gy], [gx + 25, gy + 8], [gx + 25, gy + 31]], I, (u, v) => .8 - (v - gy) * .012)); p.poly([[gx, gy + 28], [gx, gy + 9], [gx + 4, gy + 3], [gx + 11, gy], [gx + 18, gy + 3], [gx + 22, gy + 9], [gx + 22, gy + 28]], R.ember, (u, v) => .02 + (v - gy) * .02 + hot); for (let i = 0; i < 5; i++) flame(gx + 3 + i * 4, gy + 28, 3.4, 13 + (i * 7) % 9 + hot * 30 + Math.sin(t + i * 2) * 2, i); p.ell(gx + 11, gy + 27, 10, 2.6, [F[4], F[3]], { d: 1 });
      if (!st) for (let i = 0; i < 5; i++) p.rect(Math.round(gx + 1 + i * 5), Math.round(gy + 2 + (i === 0 || i === 4 ? 5 : i === 2 ? -1 : 0)), 1, 28 - (i === 0 || i === 4 ? 5 : i === 2 ? -1 : 0), I[1]); p.rect(Math.round(gx - 1), Math.round(gy + 14), 24, 1, I[1]); p.rect(Math.round(gx - 4), Math.round(gy + 29), 30, 3, (i, j) => I[j ? 2 : 4]);
      if (st) p.part(q => { q.poly([[gx + 24, gy + 4], [gx + 34, gy + 9], [gx + 34, gy + 33], [gx + 24, gy + 29]], I, .55); for (let i = 0; i < 3; i++) q.line(gx + 26 + i * 3, gy + 8 + i, gx + 26 + i * 3, gy + 29 + i, F[2]); });
      /* shoulders: a fire dog each */
      for (const [x, k] of [[21, .75], [-21, 1]]) p.part(q => { q.ell(x + lean, -84 + y, 9.4, 7, I, { hi: k, b: .14 }); q.ell(x + lean, -84 + y, 6, 3.6, I, { hi: k, b: -.1 }); q.cap(x + lean, -90 + y, x + lean + Math.sign(x) * 2, -98 + y, 2, 1.2, I, { b: .1 }); q.ell(x + lean + Math.sign(x) * 2, -100 + y, 2.8, 2.8, R.gold, { hi: k }); });
      /* the head */
      const hx = 3 + lean * 1.3, hy = -101 + y; for (const [x, w, h, k] of [[-11, 5, 17, 1], [-6, 5, 26, 2], [1, 6, 33, 3], [8, 5, 25, 4], [13, 4, 15, 5]]) flame(hx + x, hy - 1, w, h, k);
      p.part(q => { q.ell(hx, hy, 11.4, 11, C, { d: .8 }); q.poly([[hx - 8, hy + 3], [hx + 10.6, hy + 3], [hx + 8, hy + 13], [hx + 2, hy + 15], [hx - 5, hy + 13]], C, (u) => .66 - (u - hx) * .02); }); p.line(hx - 8, hy - 1, hx - 5, hy + 4, F[2]).line(hx - 5, hy + 4, hx - 7, hy + 9, F[1]);
      for (const [x, w, h, k] of [[-9, 2.6, 9, 1], [11, 2.6, 9, 2]]) flame(hx + x, hy + 11, w, h, k);
      p.poly([[hx - 6, hy - 4], [hx + 1, hy - .6], [hx, hy + 3], [hx - 5, hy + 1.6]], F, (u, v) => .7 + (v - hy + 4) * .05).poly([[hx + 4, hy - .6], [hx + 10.4, hy - 4], [hx + 9.6, hy + 1.4], [hx + 5, hy + 3]], F, (u, v) => .7 + (v - hy + 4) * .05); p.rect(Math.round(hx - 2), Math.round(hy - 1), 2, 3, INK).rect(Math.round(hx + 6), Math.round(hy - 1), 2, 3, INK);
      p.poly([[hx - 5, hy + 6.4], [hx - 2, hy + 7.6], [hx + 1, hy + 6.4], [hx + 4, hy + 7.6], [hx + 9, hy + 5.8], [hx + 7, hy + (an === 'a' ? 13 : 10.6)], [hx + 1, hy + (an === 'a' ? 14 : 11.4)], [hx - 3.4, hy + (an === 'a' ? 13 : 10.6)]], F, (u, v) => .45 + (v - hy - 6) * .09);
      /* the crown is a set of fire irons on a hoop */
      p.part(q => { for (const [x, h, k] of [[-10, 12, 0], [-5, 16, 1], [1, 20, 2], [7, 16, 3], [12, 12, 4]]) { q.cap(hx + x * .92, hy - 8, hx + x * 1.12, hy - 8 - h, 1.4, 1.1, I, { b: .2 }); if (k === 2) q.poly([[hx + x * 1.12 - 4, hy - 9 - h], [hx + x * 1.12 + 4, hy - 9 - h], [hx + x * 1.12 + 3, hy - 14 - h], [hx + x * 1.12, hy - 16 - h], [hx + x * 1.12 - 3, hy - 14 - h]], I, .8); else if (k % 4 === 0) q.cap(hx + x * 1.12, hy - 8 - h, hx + x * 1.12 + Math.sign(x) * 4, hy - 10 - h, 1.2, .7, I, { b: .2 }).cap(hx + x * 1.12, hy - 8 - h, hx + x * 1.12 - Math.sign(x) * .6, hy - 14 - h, 1.2, .5, I, { b: .2 }); else q.ell(hx + x * 1.12, hy - 9 - h, 2, 2, R.gold); } q.poly([[hx - 12, hy - 5], [hx + 13, hy - 5], [hx + 13.6, hy - 11], [hx - 12.6, hy - 11]], I, (u, v) => .9 - Math.abs(v - hy + 9) * .09); for (let i = 0; i < 4; i++) q.ell(hx - 8 + i * 5.6, hy - 8, 1.3, 1.6, i % 2 ? F : R.gold, { b: .2 }); });
      /* near arm and the poker */
      const H = wd ? [-26, -116] : st ? [30, -48] : [-31, -56 + y], T = wd ? [-52, -132] : st ? [76, -34] : [-41, -112 + y], Q = wd ? [-8, -104] : st ? [12, -53] : [-26, -26 + y], E = wd ? [-34, -96] : st ? [4, -58] : [-34 + lean, -70 + y];
      p.part(q => { q.cap(Q[0], Q[1], T[0], T[1], 2, 1.8, I, { b: .16 }); const a = Math.atan2(T[1] - Q[1], T[0] - Q[0]), c = Math.cos(a), s = Math.sin(a), g = wd || st ? 1 : -1; q.cap(T[0], T[1], T[0] + c * 10, T[1] + s * 10, 1.8, .6, F, { b: .1 }).cap(T[0] - c * 2, T[1] - s * 2, T[0] + c * 3 - s * 8 * g, T[1] + s * 3 + c * 8 * g, 1.8, 1.4, F).cap(T[0] + c * 3 - s * 8 * g, T[1] + s * 3 + c * 8 * g, T[0] + c * 9 - s * 8 * g, T[1] + s * 9 + c * 8 * g, 1.4, .5, F, { b: .1 }); q.ell(Q[0], Q[1], 3.2, 3.2, R.gold); for (let i = 0; i < 9; i++) q.dot(lerp(Q[0], T[0], .9 + i * .012), lerp(Q[1], T[1], .9 + i * .012), F[2]); });
      p.part(q => { q.cap(-19 + lean, -80 + y, E[0], E[1], 7.4, 5.6, C).cap(E[0], E[1], H[0], H[1], 5.6, 4.6, C); q.ell(H[0], H[1], 5.4, 5, C, { b: .08 }); }); p.line(E[0] - 2, E[1] - 3, E[0] + 1, E[1] + 1, F[3]).line(E[0] + 1, E[1] + 1, E[0] - 1, E[1] + 5, F[2]);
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
