'use strict';
/* What the tide brings up with it: squatters in barrels, eels in the creeks, gulls with light fingers, lights that walk about, a crew that never went ashore, and forty people who are late for church. */

/* ================= paint ================= */
R.weed = mixr(R.leaf, R.bog, .5); R.navy = mixr(R.blue, R.black, .34);
Object.assign(PAL, { spume: ['#f2fbfb', '#cfeaee', '#93c8d4'], candle: ['#eafcff', '#9fe6e0', '#4fb0c0'] });
const coil = (q, pts, r0, r1, C, o) => { const n = pts.length - 1; for (let i = 0; i < n; i++) q.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), C, o); };
/* what a hermit crab can find to live in: a barrel, a bucket, a strongbox, or, if it has taste, a teapot */
const SQUAT = [
  (p, b) => { p.part(q => q.ell(-6, -15 + b, 14, 10.4, R.wood, { d: .8, tex: (x, y) => ((y + 60) % 4 < 1 ? -.2 : 0) })); for (const [x, h] of [[-15, 7.4], [-3, 9.6]]) for (let y = -h; y <= h; y++) p.rect(x, Math.round(-15 + b + y), 2, 1, R.iron[y < -h * .35 ? 4 : y > h * .45 ? 1 : 2]); p.part(q => q.ell(-18.6, -15 + b, 2.6, 7, R.darkwood, { b: .12 })); p.ell(6, -12 + b, 3, 6.6, [R.black[0]]); },
  (p, b) => { p.part(q => q.poly([[-19, -5 + b], [5, -5 + b], [1, -26 + b], [-14, -26 + b]], R.wood, x => .76 - (x + 7) * .022 - ((x + 60) % 5 < 1 ? .2 : 0))); for (const [x, y, w] of [[-18, -10, 22], [-15, -22, 16]]) p.rect(x, y + b, w, 2, (i, j) => R.iron[j ? 1 : i < w * .3 ? 4 : 2]); p.part(q => q.ell(-6.5, -26 + b, 7.6, 2, R.wood, { b: .2 })); p.line(-19, -6 + b, -23, -1, R.iron[3]).line(-23, -1, -18, 1, R.iron[2]); },
  (p, b) => { p.part(q => q.ell(-7, -19 + b, 12.6, 8, R.darkwood, { d: .9, clip: (x, y) => y < 1, tex: x => ((x + 60) % 6 < 1 ? -.2 : 0) })); p.part(q => q.rect(-19, -19 + b, 25, 14, (i, j) => j < 2 ? R.gold[i < 8 ? 4 : 2] : i < 2 || i > 22 ? R.gold[i < 2 ? 3 : 1] : R.darkwood[i % 6 === 0 ? 1 : i > 17 ? 2 : 3])); p.part(q => q.rect(-9, -21 + b, 5, 7, (i, j) => R.gold[j < 2 ? 4 : i > 3 ? 1 : 3])); p.rect(-7, -18 + b, 1, 3, INK); },
  (p, b) => { p.part(q => q.cap(-16, -13 + b, -24, -21 + b, 2.8, 1.5, R.tileB)); p.part(q => q.ell(-6, -14 + b, 13, 10.6, R.tileB)); p.part(q => q.ell(-6, -23.6 + b, 6.6, 2.4, R.tileB, { b: .16 })); p.part(q => q.ell(-6, -27 + b, 1.9, 1.7, R.gold)); for (const [x, y] of [[-9, -15], [-1, -12], [-13, -11]]) { for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.dot(x + i, y + j + b, R.white[4]); p.dot(x, y + b, R.yellow[3]); } }
];
Object.assign(BEASTS, {
  hermit: {
    w: 66, h: 50, ax: 29, ay: 43, draw(p, an, f, o) {
      const C = R.orange, ph = an === 'w' ? f / 4 * TAU : 0, b = o.hide ? 4 : an === 'w' ? (f % 2 ? -1 : 0) : an === 'i' && f ? .6 : 0, wind = an === 'a' && !f, st = an === 'a' ? (f ? 6 : -4) : 0;
      if (!o.hide) for (let i = 0; i < 4; i++) { const x = -10 + i * 5.6, s = Math.sin(ph + i * 1.9) * 2.2; p.cap(x, -6 + b, x + (i - 1.5) * 1.8 + s, -1 - Math.max(0, s) * .5, 1.6, .9, C, { hi: .62 }); }
      SQUAT[o.v || 0](p, b); if (o.hide) { p.part(q => { q.ell(8, -3.6, 4.4, 3, C); q.ell(12.6, -3, 2.8, 2, C, { b: .1 }); }); for (const x of [5, 9]) { p.rect(x, -10, 3, 3, R.white[4]); p.rect(x + 1, -9 + f, 1, 1, INK); } return; }
      p.part(q => q.cap(2, -9 + b, 10, -8 + b, 4.8, 4.4, C)); for (const [x, h] of [[8, -18], [13, -17]]) { p.line(x, -11 + b, x, h + b, C[2]); p.ell(x + .4, h - 1 + b, 2, 2, R.white); p.dot(x + 1, h - 1 + b, INK); }
      p.part(q => { q.cap(8, -6 + b, 14 + st * .4, -3.6 + b, 1.7, 1.5, C); q.ell(16.6 + st * .4, -3.4 + b, 3, 2.3, C); }); p.line(17 + st * .4, -4 + b, 20 + st * .4, -4 + b, INK);
      const X = 19 + st, Y = -13 + b - (wind ? 7 : 0); p.part(q => { q.cap(11, -9 + b, X - 3, Y + 1, 2.1, 2, C); q.ell(X, Y, 6, 5, C, { b: .1 }); }); p.poly([[X, Y - .4], [X + 7, Y - (wind ? 5 : 2.6)], [X + 7, Y + (wind ? 2.6 : 1)]], INK); p.dot(X - 2, Y - 3, C[4]).dot(X - 3, Y - 2, C[4]);
    }
  },
  eel: {
    w: 84, h: 48, ax: 38, ay: 38, draw(p, an, f, o) {
      const C = mixr(R.teal, R.night, .35), B = R.cream, head = (x, y, open, a = 0) => { p.part(q => { q.ell(x, y, 6, 4.4, C, { rot: a }); q.cap(x + 3, y - (open ? 2 : .6), x + 10, y - (open ? 4.4 : .4), 2.4, 1.4, C); q.cap(x + 2, y + (open ? 3 : 1.8), x + 8, y + (open ? 5.4 : 2), 1.8, 1, B); }); if (open) { p.poly([[x + 3, y - .6], [x + 10, y - 2.6], [x + 8, y + 4], [x + 3, y + 2]], R.crimson, .34); for (const [i, j] of [[5, -1], [7, -2], [9, -2], [5, 2], [7, 3]]) p.dot(x + i, y + j, R.white[4]); } p.rect(Math.round(x + 1), Math.round(y - 3), 2, 2, R.yellow[4]).dot(Math.round(x + 2), Math.round(y - 2), INK); };
      if (o.flop) { const s = f % 2 ? 1 : -1, P0 = []; for (let i = 0; i < 9; i++) P0.push([-27 + i * 5.4, -4 - Math.max(0, Math.sin(i * .8 + (s > 0 ? .4 : 2.6))) * 9]); p.part(q => coil(q, P0, 1.2, 4.4, C)); p.part(q => coil(q, P0.slice(3).map(([x, y]) => [x, y + 2.4]), .6, 2, B, { hi: .8 })); head(19, P0[8][1] - 1, 1); return; }
      if (an === 'a' && f) { const P1 = [[-34, -5], [-24, -11], [-12, -15], [0, -15.6], [10, -13], [17, -10]]; p.part(q => coil(q, P1, 1.2, 4.8, C)); p.part(q => coil(q, P1.slice(2).map(([x, y]) => [x, y + 3]), .6, 2.2, B, { hi: .8 })); p.poly([[-14, -19], [-8, -24], [2, -20]], C, .8); head(21, -9, 1); return; }
      if (an === 'a') { p.part(q => coil(q, [[-9, 0], [-10, -8], [-5, -16], [3, -20], [9, -18]], 5, 4.4, C)); p.part(q => coil(q, [[-5, 0], [-5.6, -8], [-1.6, -14]], 2.2, 2, B, { hi: .8 })); p.poly([[-12, -9], [-17, -14], [-9, -17]], C, .8); head(12, -18, 1); p.rect(-18, -1, 14, 1, R.white[3]).rect(-15, 1, 16, 1, R.white[2]); return; }
      const k = f % 4, u = [0, 1, 2, 1][k]; p.part(q => { q.ell(-13, -.4, 8 + u, 2.6, C, { clip: (x, y) => y < 1.4 }); q.ell(6, -.2, 5.4, 2.4, C, { clip: (x, y) => y < 1.4 }); }); p.poly([[-20, -2], [-13 - u, -8.6], [-7, -2.4]], C, .85); p.rect(8, -3, 2, 1, R.yellow[4]); p.rect(-24 - u, 1, 13, 1, R.white[3]).rect(-4 + u, 1, 14, 1, R.white[3]).rect(-19 + u, 3, 22, 1, R.white[2]);
    }
  },
  gull: {
    w: 62, h: 50, ax: 28, ay: 36, draw(p, an, f, o) {
      const W = R.white, S = R.grey, up = an === 'a' ? (f ? -4 : -17) : [-16, -6, 7, -4][f % 4], b = an === 'a' ? 0 : [1, 0, -1.4, 0][f % 4], dive = an === 'a' && f ? 2 : 0, wing = (x, C, d) => { p.part(q => q.poly([[x + 6, -11 + b], [x - 3, -9 + b], [x - 13, -9 + up * .72 + b], [x - 22, -8 + up * 1.06 + b], [x - 12, -13 + up * .96 + b], [x, -14 + up * .4 + b]], C, (i, j) => d - (i > x - 3 ? .1 : 0))); p.poly([[x - 14, -9.6 + up * .8 + b], [x - 22, -8 + up * 1.06 + b], [x - 14, -12 + up * .98 + b]], R.black, .7); };
      wing(7, W, .5); p.part(q => { q.poly([[-7, -10 + b], [-17, -9 + b], [-16, -6 + b], [-6, -6 + b]], W, .62); q.ell(0, -9 + b, 8.6, 4.8, W); q.cap(5, -11 + b, 9, -14 + b + dive, 3.4, 3.2, W); }); p.part(q => q.ell(9.4, -14.4 + b + dive, 4.2, 3.8, W)); wing(-1, S, .72);
      const open = an === 'a' ? 2 : 0; p.poly([[12.4, -15.6 + b + dive], [19.4, -13.6 + b + dive - open], [12.6, -12.6 + b + dive]], R.yellow, .8); if (open) p.poly([[12.4, -12.4 + b + dive], [18, -10.4 + b + dive], [12, -11 + b + dive]], R.yellow, .5); p.dot(16, -13 + b + dive, R.red[3]); p.rect(10, Math.round(-16 + b + dive), 2, 2, INK).dot(11, Math.round(-16 + b + dive), R.yellow[4]); p.line(-3, -4 + b, -6, -2 + b, R.orange[3]).line(0, -4 + b, -3, -2 + b, R.orange[2]);
      if (o.spoon && !open) { p.line(17, -13 + b, 21, -11 + b, R.steel[3]); p.ell(23, -10 + b, 2.4, 1.7, R.steel, { hi: .95 }); }
    }
  },
  /* a stub of tallow that lit itself */
  wisp: {
    w: 34, h: 54, ax: 17, ay: 46, draw(p, an, f, o) {
      const s = [0, 1, 0, -1][f % 4], big = an === 'a' ? (f ? 3 : -2) : [0, 1, 0, .6][f % 4]; p.part(q => q.rect(-5, -17, 10, 13, (i, j) => R.cream[j < 1 ? 4 : i < 3 ? 4 : i > 7 ? 1 : 3])); for (const [x, h] of [[-5, 5], [-1, 3], [4, 7]]) p.part(q => q.cap(x, -16, x, -16 + h, 1.5, 1.7, R.cream, { b: .1 })); p.poly([[-4, -4], [4, -4], [1, 1], [-1, -1]], R.cream, .4); p.ell(0, -17, 4.4, 1.5, R.cream, { b: .3 });
      const T = R.teal, Y = -26 - big; p.part(q => { q.poly([[-6.4 - big * .3, Y + 1], [s * 2.6, Y - 14 - big], [6.4 + big * .3, Y + 1]], T, .7); q.ell(0, Y + 2, 6.8 + big * .4, 6.6 + big * .4, T, { b: .1 }); }, false); p.poly([[-3.6, Y + 2], [s * 1.6, Y - 7 - big], [3.6, Y + 2]], R.ice, .85); p.ell(0, Y + 3, 4.4, 4.4, R.ice, { hi: 1, b: .3 }); p.rect(-3, Math.round(Y + 1), 2, 3, INK).rect(2, Math.round(Y + 1), 2, 3, INK); if (an === 'a') p.rect(-1, Math.round(Y + 6), 2, 2, INK);
    }
  }
});
/* a brass pot of holy smoke on a chain, half an oar, and an anchor */
HELD.censer = (p, o) => { p.cap(-3, 0, 7, 0, 1, 1, R.gold); p.ell(-4, 0, 1.6, 1.6, R.gold); };
HELD.oar = (p, o) => { p.cap(-13, 0, 17, 0, 1.15, 1.15, R.wood); p.part(q => q.poly([[15, -1.4], [18.4, -3.4], [28, -3], [29.4, 0], [28, 3], [18.4, 3.4], [15, 1.4]], R.wood, (x, y) => .74 - y * .07)); p.poly([[21.6, -3], [24.2, -3], [24.2, 3], [21.6, 3]], R.red, .6); };
HELD.anchor = (p, o) => { p.cap(-9, 0, 19, 0, 1.6, 1.6, o.m); p.part(q => q.cap(-5, -5.4, -5, 5.4, 1.3, 1.3, R.wood)); p.part(q => { for (const s of [-1, 1]) { q.cap(20, 0, 17.4, s * 6, 1.9, 1.7, o.m); q.cap(17.4, s * 6, 12.4, s * 9.4, 1.7, 1.2, o.m); q.poly([[14, s * 6], [10, s * 11.6], [16, s * 10.6]], o.m, .8); } }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.dot(-11.4 + Math.cos(a) * 2.2, Math.sin(a) * 2.2, o.m[3]); } };
Object.assign(PROJN, { anchorp: 50, curl: 38 });
Object.assign(PROJ, {
  anchorp(p) { p.part(q => q.cap(-14, 0, 12, 0, 1.9, 1.9, R.iron)); p.part(q => q.cap(-10, -7, -10, 7, 1.6, 1.6, R.wood)); p.part(q => { for (const s of [-1, 1]) { q.cap(13, 0, 10, s * 8, 2.3, 2.1, R.iron); q.cap(10, s * 8, 3.6, s * 12, 2.1, 1.4, R.iron); q.poly([[6, s * 8], [1, s * 14.6], [9, s * 13.4]], R.iron, .8); } }); },
  curl(p) { p.part(q => { q.poly([[-12, 9], [-6, -7], [4, -11], [11, -6], [7, -4], [2, -3], [2, 9]], R.blue, (x, y) => .55 - y * .03); q.ell(-2, 6, 11, 5, R.blue, { b: .06 }); }); p.poly([[4, -11], [11, -6], [9, -3], [5, -5], [-1, -6]], R.white, .9); for (const [x, y] of [[-9, 4], [-4, 0], [3, 5], [9, 8]]) p.ell(x, y, 1.6, 1.2, R.white, { hi: .95 }); }
});
HELMS.tricorn = (p, v, b, r) => { r = r || R.navy; p.ell(0, -24.4 + b, 6.6, 4.6, r, { clip: (x, y) => y < 1.6 }); p.poly(v === 1 ? [[-9, -23 + b], [-4, -28 + b], [4, -28 + b], [11, -22 + b], [1, -21 + b]] : [[-11, -25 + b], [-5, -22 + b], [5, -22 + b], [11, -25 + b], [6, -28 + b], [-6, -28 + b]], r, (x, y) => .74 - (x + 10) * .02); p.line(-9, -23 + b, v === 1 ? 10 : 9, -23 + b, R.gold[3]); if (v !== 2) p.rect(v ? 3 : -1, -27 + b, 2, 2, R.gold[4]); };
Object.assign(LOOKS, {
  monk: L_({ skinR: R.dead, top: 'robe', topR: mixr(R.brown, R.bog, .55), beltR: R.cream, helm: 'hood', helmR: mixr(R.brown, R.bog, .55), eyeGlow: R.ice[4] }),
  sailor: L_({ skinR: R.dead, hair: 'long', hairR: R.weed, beard: 'short', beardR: R.weed, top: 'tunic', topR: R.tileB, legR: R.cream, helm: 'band', helmR: R.red, eyeGlow: R.ice[4] }),
  bosun: L_({ skinR: R.dead, hair: 'long', hairR: R.weed, beard: 'big', beardR: R.weed, top: 'leather', topR: R.navy, legR: R.grey, helm: 'tricorn', helmR: R.navy, eyeGlow: R.ice[4], capeR: R.navy, k: 1.6 })
});

/* ================= how they think ================= */
const vary = (m, n) => (m.vr ?? (m.vr = [...String(m.nid)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7))) % n;
const home = m => vary(m, 13) ? vary(m, 13) % 3 : 3;
const HPIC = SQUAT.map((_, v) => [0, 1].map(hide => ['hermit', { key: 'h' + v + hide, v, hide }])), EPIC = [['eel', null], ['eel', null], ['eel', { key: 'flop', flop: 1 }]], GPIC = [['gull', null], ['gull', { key: 'sp', spoon: 1 }]];
const mutter = (m, L, col = '#b5e6ee') => floatText(m.x, m.y - m.tall - 8, rnd.pick(L), col, 1, { vy: -9, life: 1.9 });
/* inside, it hardly feels a blade. A hammer or a powder keg is another matter */
function hermitMind(m, dt) { if (!m.mood) return false; m.vx = m.vy = 0; m.cower -= dt; if (rnd() < dt * 2) m.sq = .08; if (m.cower <= 0) { m.mood = 0; m.cd = .5; m.sq = .16; sfx('squelch', m.x, m.y, .6); } return true; }
/* only as far as the water goes; and if it misses you and lands on dry sand, that is your moment */
function eelMind(m, dt) {
  const wet = (x, y) => Tide.depth(x, y) > .035; if (m.mood === 2) { m.weakT = G.clock + .2; m.flop -= dt; m.moving = .1; m.walk += dt * 13; if (rnd() < dt * 5) { G.map.move(m, rnd.range(-3, 3), rnd.range(-3, 3)); sfx('squelch', m.x, m.y, .35); burst(m.x, m.y, 2, 'spume', 3, 40, { up: 50 }); } if (m.flop < 0) { steer(m, m.home[0], m.home[1], 74, dt); if (wet(m.x, m.y) || m.flop < -5) { m.mood = 1; m.cd = 1.4; if (m.flop < -5) { m.x = m.home[0]; m.y = m.home[1]; } burst(m.x, m.y, 2, 'spume', 12, 70, { up: 90 }); sfx('splash', m.x, m.y, .5); } } return true; }
  if (m.dove && !m.act) { m.dove = 0; m.an = null; if (wet(m.x, m.y)) { m.mood = 1; burst(m.x, m.y, 2, 'spume', 14, 80, { up: 110 }); sfx('splash', m.x, m.y, .6); } else { m.mood = 2; m.flop = 2.1; m.emo = ['!', .8]; sfx('squelch', m.x, m.y); if (dist(m.x, m.y, P.x, P.y) < 180) Isle.eel = 1; return true; } }
  const T = m.tgt; if (m.state === 'wind') { m.t -= dt; if (m.t <= 0) { m.state = 'chase'; m.cd = m.D.atk.cd * (.85 + rnd() * .4); m.dove = 1; m.mood = 0; const q = T || { x: m.x + 40, y: m.y }; cast(m, 'loose', m.aim, q.x, q.y); } return true; } m.mood = 1;
  const swim = (x, y, v) => { const a = Math.atan2(y - m.y, x - m.x), s = v * dt; for (const w of [0, .7, -.7, 1.4, -1.4, 2.2, -2.2]) { const X = m.x + Math.cos(a + w) * 9, Y = m.y + Math.sin(a + w) * 9; if (!wet(X, Y)) continue; m.x += Math.cos(a + w) * s; m.y += Math.sin(a + w) * s; m.aim = angLerp(m.aim, a + w, .2); m.moving = .12; m.walk += dt * 6; return; } };
  if (!T || dist(T.x, T.y, m.home[0], m.home[1]) > 300) { m.tgt = null; m.state = 'idle'; m.look4 = (m.look4 || 0) - dt; if (m.look4 <= 0) { m.look4 = .3; const n = findTarget(m, m.D.aggro); if (n) { m.tgt = n; m.state = 'chase'; beastSay(m, 'see'); } } if ((m.t -= dt) <= 0) { m.t = 2 + rnd() * 3; m.go = [m.home[0] + rnd.range(-70, 70), m.home[1] + rnd.range(-50, 50)]; } if (m.go && dist(m.x, m.y, ...m.go) > 8) swim(m.go[0], m.go[1], 24); return true; }
  const d = dist(T.x, T.y, m.x, m.y); if (d < m.D.atk.rng && m.cd <= 0) { m.state = 'wind'; m.t = m.D.atk.wind; m.mood = 0; m.aim = Math.atan2(T.y - m.y, T.x - m.x); cast(m, 'wind', T.x, T.y); sfx('splash', m.x, m.y, .5); return true; } if (d > 46) swim(T.x, T.y, m.spd); else m.aim = Math.atan2(T.y - m.y, T.x - m.x); return true;
}
/* a gull with something of yours leaves the conversation */
function gullMind(m, dt) { if (!(m.flee > 0)) return false; m.flee -= dt; const T = m.tgt || P, a = Math.atan2(m.y - T.y, m.x - T.x) + Math.sin(G.clock * 1.3 + m.seed) * .8; steer(m, m.x + Math.cos(a) * 60, m.y + Math.sin(a) * 60, m.spd * 1.12, dt); m.aim = Math.atan2(m.vy, m.vx); m.z = 13 + Math.sin(G.clock * 5) * 3; if (m.flee <= 0) { m.state = 'home'; m.tgt = null; } return true; }
function gullBite(m, b) {
  if (b !== P || m.swag || m.puppet || rnd() > .5) return; const L = P.inv.map((s, i) => [s, i]).filter(([s, i]) => s && i !== P.hot && ['food', 'crop', 'fish'].includes(ITEMS[s.id].type) && !ITEMS[s.id].uniq); if (!L.length) return; const [s, i] = rnd.pick(L); m.swag = { id: s.id, n: 1, q: s.q || 0 }; s.n--; if (s.n <= 0) P.inv[i] = null; recalc(); Bus.emit('inv');
  m.flee = 7; m.state = 'chase'; m.name = 'Thief'; hint(`That gull has your ${ITEMS[s.id].name.toLowerCase()}!`); if (Snd.ctx) sing('gull', 0, .8); floatText(m.x, m.y - 40, 'Mine!', '#ffe27a', 1, { vy: -14 });
}
/* they are on their way somewhere, and have been for forty-one years */
function monkMind(m, dt) { if (m.state === 'idle' && !m.march && m.sp && m.sp.to && dist(m.x, m.y, ...m.sp.to) > 70) m.march = [m.sp.to[0] + rnd.range(-40, 40), m.sp.to[1] + rnd.range(-20, 20)]; return false; }
const holySmoke = (g, a) => { View.lights.push([a.x + Math.cos(a.aim) * 12, a.y - 10, 26, 'green', .55]); if (!reduceMotion && rnd() < .12) part(a.x + Math.cos(a.aim) * 13 + rnd.range(-3, 3), a.y, 5, rnd.range(-3, 3), 0, 15, 1.3, rnd() < .5 ? '#8fb3a6' : '#b9dcb6', 2, -5); return false; };
Object.assign(MOBS, {
  hermit: { name: 'Hermit Crab', lvl: 12, pic: a => HPIC[home(a)][a.mood ? 1 : 0], spd: 42, r: 11, tall: 30, hpM: 1.5, armor: 5, aggro: 74, mass: 2.4, sea: 9, mind: hermitMind, atk: { t: 'slam', rng: 30, wind: .55, cd: 1.7, rad: 24 }, drops: [['crabmeat', .7], ['shell', .3], ['seaglass', .15]], gold: [3, 10],
    guard: (b, a, o) => !b.mood ? 1 : o.crush || a && (a.kind === 'bomb' || FAM[famOf(a)] && famOf(a) === 'hammer') ? 1.4 : .16,
    struck(b) { if (b.mood) { floatText(b.x, b.y - 36, rnd.pick(['Clonk', 'Tonk', 'Clunk']), '#dfe6ee', 1); return; } if (b.puppet || b.dead || b.hp <= 0) return; const n = b.hid || 0; if (b.hp < b.maxHp * (n ? .32 : .7) && n < 2) { b.hid = n + 1; b.mood = 1; b.cower = 2.3; b.an = null; b.atk = null; b.state = 'chase'; b.cd = 1; sfx('clang', b.x, b.y, .7); if (b.tgt === P) Isle.crab = 1; } },
    fell(b, a) { const v = home(b); if (v === 2) dropGold(b.x, b.y, rnd.int(20, 60)); else if (a === P && rnd() < .5) dropItem(b.x, b.y, { id: v === 3 ? 'moontea' : v ? 'herring' : 'ale', n: 1 }); burst(b.x, b.y, 10, 'wood', 14, 90, { up: 120 }); } },
  eel: { name: 'Creek Eel', lvl: 13, pic: a => EPIC[a.mood || 0], spd: 62, r: 9, tall: 22, hpM: 1, aggro: 118, mass: 1.2, blood: 'goo', sea: .01, hush: 1, sneak: 1, mind: eelMind, atk: { t: 'charge', rng: 88, wind: .6, cd: 2.2 }, drops: [['eel', .75], ['shell', .2], ['seaglass', .12]], gold: [0, 6] },
  gull: { name: 'Stall Gull', lvl: 12, pic: a => GPIC[vary(a, 2) && !a.swag ? 1 : 0], spd: 82, r: 7, tall: 28, hpM: .7, dM: .75, fly: 1, aggro: 112, mass: .7, blood: 'down', mind: gullMind, bite: gullBite, atk: { t: 'lunge', rng: 46, wind: .36, cd: 1.5 }, drops: [['spoon', .6], ['egg', .1]], gold: [0, 8], fell(b) { if (b.swag) { dropItem(b.x, b.y, b.swag, { shine: 1 }); b.swag = null; } burst(b.x, b.y, 14, 'down', 12, 70, { up: 100, life: 1, grav: 90 }); } },
  wisp: { name: 'Corpse Candle', lvl: 13, s: ['wisp', null], spd: 46, r: 7, tall: 44, hpM: .75, fly: 1, aggro: 135, undead: 1, mass: .8, blood: 'candle', atk: { t: 'shoot', rng: 116, wind: .7, cd: 2.3, spr: 'soul', spd: 105, home: 1, eff: 'chill' }, drops: [['tallow', .8], ['ecto', .25]], gold: [4, 12], glow: a => View.lights.push([a.x, a.y - 26 - (a.z || 0), 58 + Math.sin(G.clock * 9 + a.seed) * 5, 'ice', .95]), fell(b) { ring(b.x, b.y - 20, 3, 26, .4, '#9fe6e0', 2); } },
  sailor: { name: 'Drowned Sailor', lvl: 16, look: 'sailor', wep: { type: 'oar' }, spd: 56, r: 7, hpM: 1.25, dM: 1.1, armor: 2, aggro: 105, undead: 1, mass: 1.7, blood: 'goo', sea: 14, atk: { t: 'melee', rng: 36, wind: .5, cd: 1.6 }, drops: [['ale', .25], ['seaglass', .25], ['steel_any', .05], ['amber', .06], ['rusk', .2]], gold: [12, 36], fell(b) { if (rnd() < .5) mutter(b, ['"Is it dry up there?"', '"Tell the cook."', '"We were nearly in."']); } },
  monk: { name: 'Drowned Brother', lvl: 18, look: 'monk', wep: { type: 'censer', m: 'gold' }, spd: 38, r: 7, hpM: 1.4, dM: 1.1, aggro: 100, undead: 1, mass: 1.8, blood: 'candle', sea: 14, mind: monkMind, paint: holySmoke, atk: { t: 'melee', rng: 40, wind: .62, cd: 1.7, eff: 'chill' }, drops: [['bead', .7], ['ecto', .3], ['tallow', .3], ['steel_any', .05], ['seed_moonpetal', .06]], gold: [6, 20], fell(b) { if (rnd() < .6) mutter(b, ['"...thirty-nine..."', '"Is it morning?"', '"Who is missing?"', '"I did not hear the bell."']); } },
  bosun: { name: 'The Bosun', title: 'Boatswain of the Good Intent', lvl: 18, look: 'bosun', wep: { type: 'anchor', m: 'iron', k: 1.45 }, spd: 54, r: 13, tall: 58, hpM: 6.4, dM: 1.6, boss: 1, armor: 6, aggro: 150, undead: 1, mass: 8, blood: 'goo', sea: 10, script: 'bosun', song: 'bosun', hail: 'knell', atk: { t: 'melee', rng: 48, wind: .55, cd: 1.6 }, drops: [['bower', .4], ['amber', 1, 1, 2], ['steel_any', .85], ['seaglass', 1, 2, 4], ['rusk', 1, 2, 4]], gold: [260, 420] }
});
item('rusk', { name: 'Ship\'s Biscuit', type: 'food', keep: 1, val: 16, eat: [40, 40], ic: ['bread'], desc: 'Thirty years old. It has not changed. It will not change you.' });
unique('bower', 'hammer', 2, 'Best Bower', { desc: 'The heaviest anchor on the ship. Staggers whatever it lands on, for longer.', stun: .8, ic: ['held', { type: 'anchor', m: 'iron' }], held: { type: 'anchor', m: 'iron' }, glow: 'ice' });
SFX.squelch = v => VOX.squelch('hurt', v);
Object.assign(CRY, { hermit: ['click'], eel: ['hissy'], gull: ['squeak', 1500], wisp: ['wail', 760], sailor: ['man', 104], monk: ['wail', 210], bosun: ['man', 74] });
SONGS.bosun = { bpm: 132, bar: 6, key: 50, mode: 'dor', ch: [0, 0, 6, 0, 3, 3, 4, 4], mel: [[4, 2], [4, 1], [7, 3], [6, 1], [5, 1], [4, 1], [2, 3], [3, 2], [3, 1], [6, 3], [5, 1], [4, 1], [3, 1], [4, 3], [5, 2], [5, 1], [8, 3], [7, 1], [6, 1], [5, 1], [7, 3], [6, 2], [4, 1], [3, 1], [2, 1], [1, 1], [0, 3], [1, 3]], lead: 'saw', drums: 3, arp: 2, drone: 1 };

/* ---- the Bosun: an anchor, a chain, and thirty years of not letting go of either ---- */
const haulIn = (b, a, d0 = 34) => { if (b.puppet || b.kind === 'peer') return; const an = Math.atan2(a.y - b.y, a.x - b.x), d = Math.max(0, dist(a.x, a.y, b.x, b.y) - d0); b.pull = { t: .3, vx: Math.cos(an) * d / .3, vy: Math.sin(an) * d / .3 }; };
Object.assign(MOVE, {
  anchor(m, a) { shoot(m, a, { spr: 'anchorp', spd: 400, life: 1.16, back: 1, chain: 1, mult: 1.2, r: 13, kb: 0, off: 18, on(b) { haulIn(b, m); } }); sfx('heavy', m.x, m.y); sfx('clang', m.x, m.y, .6); },
  swell(m, a, n, arc, spd) { n = clamp(n | 0, 1, 12); for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * arc : 0), { spr: 'curl', spd, rng: 270, mult: .75, r: 10, off: 20, kb: 210, trail: 'spume', pierce: 9 }); sfx('splash', m.x, m.y); sfx('stroke', m.x, m.y); }
});
SCRIPT.bosun = function* (m) {
  while (m.tgt) {
    if (below(m, .62, 1)) { cry(m, '"ALL HANDS!"'); summon(m, 'sailor', 2, 14); yield .8; } if (below(m, .3, 2)) { cry(m, '"We are NOT sinking!"'); m.fast = .74; m.enr = 1.2; cast(m, 'swell', toT(m), 9, TAU * .9, 120); yield .6; }
    const q = rnd(), d = dT(m); if (d > 74 ? q < .7 : q < .28) { for (let i = 0; i < (m.phase > 1 ? 2 : 1); i++) { m.an = 'wind'; const a = m.aim = toT(m); zone({ shape: 'l', x: m.x, y: m.y, ang: a, len: 235, w: 26, dur: .72, src: m }); poseHuman(m, 'thrust', .72); yield .72; cast(m, 'anchor', a); m.an = null; yield 1.25; } if (d > 90) yield* windC(m, 46, .4, 1.1); yield .6; }
    else if (q < .66) { for (let i = 0; i < (m.phase ? 3 : 2); i++) { yield* hunt(m, .5, 40, 1.55); m.aim = toT(m); zone({ shape: 'c', x: m.x, y: m.y, r: 58, dur: .58, src: m, mult: 1, kb: 260, fx: 'slam' }); poseHuman(m, 'swing', .58); yield .7; } yield .9; }
    else { m.an = 'wind'; poseHuman(m, 'swing', .55); yield .55; cast(m, 'swell', toT(m), m.phase ? 5 : 3, m.phase ? 1.3 : .8, 175); m.an = null; yield .5; if (m.phase) { cast(m, 'swell', toT(m), 4, 1, 175); yield .4; } yield .6; } yield* hunt(m, 1.1, 50);
  }
};

/* ================= where they are, and when ================= */
const sandsOut = () => Tide.L < .5, lateHours = () => G.time > 19.4 * 60 || G.time < 5 * 60;
function isleWilds(m) {
  const S = m.spawns = [], h = (x, y) => landH(m, x, y), dry = (x, y) => h(x, y) > TIDE.lo + .02, creek = (x, y) => m.tile(x >> 4, y >> 4) === T.FLAT && h(x, y) < TIDE.lo - .02, C = [(ISLE.nave.x0 + ISLE.nave.x1) / 2 * 16, (ISLE.nave.y1 + 3) * 16], sp = (t, x, y, rad, n, o) => S.push(Object.assign({ t, x: x * 16, y: y * 16, rad: rad * 16, n, live: [], timer: 0, resp: 30 }, o));
  for (const [x, y, n] of [[45, 54, 2], [66, 52, 2], [75, 46, 2], [47, 39, 2], [70, 36, 2], [84, 53, 1], [29, 48, 2]]) sp('hermit', x, y, 5, n, { when: sandsOut, rise: 1, ok: dry });
  for (const [x, y, n] of [[50, 48, 2], [67, 45, 1], [45, 32, 2], [84, 36, 1], [31, 53, 1]]) sp('eel', x, y, 6, n, { when: sandsOut, rise: 1, ok: creek });
  for (const [x, y, n] of [[60, 41, 2], [39, 48, 2], [72, 32, 2], [56, 54, 1]]) sp('wisp', x, y, 6, n, { when: () => sandsOut() && lateHours(), rise: 1 });
  sp('gull', ISLE.stacks[0], ISLE.stacks[1], 9, 6, { resp: 22 }); sp('gull', 85, 40, 5, 2, { resp: 22 });
  for (const [x, y, n] of [[57, 53, 2], [60, 39, 3], [49, 44, 2]]) sp('monk', x, y, 5, n, { when: () => !sandsOut() && !m.mass, rise: 1, to: C });
  for (const [x, y, n] of [[50, 25, 3], [76, 17, 2], [62, 25, 3]]) sp('monk', x, y, 5, n, { when: () => !m.mass, rise: 1, ok: (x, y) => h(x, y) > .5 });
  sp('sailor', 84, 49, 5, 2, { rise: 1, ok: (x, y) => h(x, y) > .3 }); sp('sailor', 94, 47, 5, 2, { rise: 1, ok: (x, y) => h(x, y) > .3 }); sp('bosun', 89.5, 49.4, 1, 1, { boss: 1, resp: 200 }); sp('landlord', LORD[0], LORD[1], 1, 1, { boss: 1, resp: 240 });
}
/* the great bell: it is the one thing the Brethren can still hear */
function bellRung(p) { let n = 0; for (const m of G.map.actors) if (m.type === 'monk' && !m.dead && !m.puppet && dist(m.x, m.y, p.x, p.y) < 700) { addStatus(m, 'stun', P, 6); m.emo = ['...', 3]; m.tgt = null; m.state = 'idle'; n++; } if (n && !isleS().hush) { isleS().hush = 1; later(2.2, () => hint('The Brethren have stopped to listen.')); } return 0; }
