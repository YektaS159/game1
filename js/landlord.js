'use strict';
/* The Landlord of Chapel Bank: a hermit crab who moved into the only chapel for miles and has been charging rent ever since. And what he keeps under the altar: the trident. */

/* ================= his house, his spare house, and him ================= */
const CRAB = mixr(R.crimson, R.orange, .3), CRABD = mixr(CRAB, R.night, .42), SOFT = mixr(R.pink, R.cream, .35);
/* a small stone chapel that can lean over. Origin: the middle of its doorstep */
function kirk(p, ox, oy, ang, o = {}) {
  const S = R.sandstone, wall = (x, y) => { const row = Math.floor((y + 200) / 5), u = (x + 200 + (row % 2) * 4) % 8, m = (y + 200) % 5 < 1 || u < 1; return (m ? .3 : .62 + (hash2(Math.floor((x + 200 + (row % 2) * 4) / 8), row, 3) - .5) * .26) - (x + 30) * .0035; }, tile = (x, y) => { const row = Math.floor((y + 200) / 4); return ((y + 200) % 4 < 1 ? .2 : .66 - (x + 30) * .004) + (hash2(Math.floor((x + (row % 2) * 3 + 200) / 6), row) - .5) * .2; };
  p.at(ox, oy, ang); p.part(q => { q.poly([[-31, 0], [12, 0], [12, -28], [-31, -28]], S, wall); }); for (const x of [-31, -17, -3]) p.part(q => q.poly([[x, 0], [x + 5, 0], [x + 4, -22], [x + 1, -22]], S, (u) => .86 - (u - x) * .1));
  const glass = (x, y, h) => { p.part(q => { q.ell(x, y - h, 3.4, 3.6, R.darkwood); q.poly([[x - 3.4, y], [x + 3.4, y], [x + 3.4, y - h], [x - 3.4, y - h]], R.darkwood, .3); }); p.ell(x, y - h, 2.2, 2.6, o.lit ? R.yellow : R.teal, { b: .1 }); p.poly([[x - 2.2, y - 1], [x + 2.2, y - 1], [x + 2.2, y - h], [x - 2.2, y - h]], o.lit ? R.yellow : R.purple, (u, v) => .55 + ((Math.floor(u) + Math.floor(v / 2)) % 2) * .24); p.line(x, y - 1, x, y - h - 2, R.darkwood[1]); }; glass(-9.6, -8, 8); glass(-23.6, -8, 8);
  p.part(q => q.poly([[-35, -26], [13, -26], [13, -46], [-29, -46]], R.tileB, tile)); p.line(-29, -47, 13, -47, R.tileB[4]); if (o.crk) for (const [a, b, c, d] of [[-20, -26, -14, -34], [-14, -34, -18, -40], [-6, -2, -11, -12], [-11, -12, -5, -22]]) p.line(a, b, c, d, INK).line(a + 1, b, c + 1, d, INK);
  p.part(q => q.poly([[9, 0], [33, 0], [33, -62], [9, -62]], S, (x, y) => wall(x, y) + .06)); for (const x of [8, 30]) p.part(q => q.poly([[x, 0], [x + 4, 0], [x + 4, -63], [x, -63]], S, u => .9 - (u - x) * .16)); p.part(q => q.poly([[6, -60], [36, -60], [36, -64], [6, -64]], S, .8));
  p.part(q => { q.ell(21, -50, 6, 6, R.darkwood, { b: -.3 }); q.poly([[15, -42], [27, -42], [27, -50], [15, -50]], R.darkwood, .1); }); p.part(q => { q.poly([[18, -45], [24, -45], [23, -51], [19, -51]], R.gold, .72); q.cap(17.4, -44.4, 24.6, -44.4, 1, 1, R.gold); }); p.line(21, -52, 21, -55, R.darkwood[3]);
  p.part(q => q.poly([[4, -63], [38, -63], [21, -100]], R.tileB, (x, y) => tile(x, y) + (x < 21 ? .1 : -.12))); p.cap(21, -99, 21, -112, .9, .9, R.gold); p.cap(17, -107, 25, -107, .9, .9, R.gold);
  p.part(q => { q.ell(21, -15, 6.4, 6.6, R.darkwood); q.poly([[14.6, 0], [27.4, 0], [27.4, -15], [14.6, -15]], R.darkwood, (x) => .52 - ((x + 40) % 4 < 1 ? .24 : 0)); }); if (o.open) { p.ell(21, -14, 4.6, 5, R.black, { lo: 0, hi: .1 }); p.poly([[16.4, 0], [25.6, 0], [25.6, -14], [16.4, -14]], R.black, .02); } else { p.dot(25, -7, R.gold[4]); p.line(21, -1, 21, -20, R.darkwood[1]); }
  for (let i = 0; i < 17; i++) { const x = -32 + i * 4, l = 4 + hash2(i, 5, 2) * 9; p.poly([[x, -1], [x + 3, -1], [x + 1.6 + (hash2(i, 1) - .5) * 3, -1 - l]], R.weed, .35 + hash2(i, 8) * .4); } for (let i = 0; i < 12; i++) p.ell(-29 + hash2(i, 4) * 60, -3 - hash2(i, 6) * 22, 1.4, 1.1, R.cream, { b: .2 }); p.at(p.OX, p.OY);
}
/* a rowing boat, the wrong way up. Origin: under the middle */
function overboat(p, ox, oy, ang) {
  p.at(ox, oy, ang); const top = x => -33 * Math.sqrt(Math.max(0, 1 - (x / 47) ** 2)) - 3, P1 = []; for (let x = -46; x <= 46; x += 4) P1.push([x, top(x)]); p.part(q => q.poly([[46, 3], [-46, 3], ...P1], R.tileB, (x, y) => { const v = (y - 3) / (top(x) - 3), k = Math.floor(v * 5); return (v * 5 - k < .16 ? .24 : .4 + v * .44) - x * .0034 + (hash2(k, Math.floor((x + 90) / 13)) - .5) * .12; }));
  p.part(q => q.cap(-45, 1, 45, 1, 2.4, 2.4, R.wood)); p.part(q => { for (let x = -40; x < 40; x += 8) q.cap(x, top(x) - 1, x + 8, top(x + 8) - 1, 1.6, 1.6, R.wood); }); for (const [x, y] of [[-20, -10], [-18, -10], [-16, -10], [-20, -8], [-16, -8], [-20, -6], [-18, -6], [-16, -6]]) p.poly([[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]], R.cream, .7); p.poly([[14, -20], [22, -21], [23, -14], [15, -13]], R.wood, .55); for (const [x, y] of [[15, -19], [21, -19.6], [16, -14.4], [22, -15]]) p.dot(x, y, R.iron[4]); p.at(p.OX, p.OY);
}
Object.assign(PROP, { upboat: [112, 54, 56, 46, p => { p.OX = 56; p.OY = 46; overboat(p, 56, 43, .03); for (let i = 0; i < 8; i++) p.poly([[-46 + i * 12, 1], [-42 + i * 12, 1], [-44 + i * 12, -4 - hash2(i, 3) * 4]], R.weed, .5); }] });
Object.assign(BEASTS, {
  /* o.h: what is on his back. 0 sitting down in it, 1 the chapel, 2 nothing, which is awkward for everybody, 3 the boat */
  landlord: {
    w: 214, h: 190, ax: 104, ay: 164, draw(p, an, f, o) {
      p.OX = p.ox; p.OY = p.oy; const X0 = p.ox, Y0 = p.oy, h = o.h, C = CRAB, D = CRABD; if (h === 0) { kirk(p, X0 - 2, Y0, 0, { open: 1, lit: o.lit }); if (o.peep) for (const x of [16.6, 21]) { p.rect(x, -11, 3, 3, R.white[4]); p.rect(x + 1, -10, 1, 2, INK); } return; }
      const ph = an === 'w' ? f / 4 * TAU : 0, wind = an === 'a' && !f, st = an === 'a' && f, b = an === 'w' ? [0, -2, 0, -2][f] : an === 'i' ? (f ? 1 : 0) : wind ? -4 : 3, lean = an === 'w' ? [.03, 0, -.03, 0][f] : wind ? -.1 : st ? .08 : 0, bare = h === 2;
      const leg = (x, i, far) => { const s = Math.sin(ph + i * 2.1) * 6, up = Math.max(0, Math.cos(ph + i * 2.1)) * 5 * (an === 'w' ? 1 : 0), fx = x + (x - 4) * .62 + s, K = far ? D : C; p.part(q => { q.cap(x, -17 + b, x + (x - 4) * .5, -29 + b - up * .5, 4.4, 3.8, K); q.cap(x + (x - 4) * .5, -29 + b - up * .5, fx, -2 - up - (far ? 4 : 0), 3.8, 1.3, K, { hi: .9 }); }); };
      const claw = (bx, by, ex, ey, x, y, s, a, open, K) => { p.part(q => { q.cap(bx, by, ex, ey, 5.4 * s, 5 * s, K); q.cap(ex, ey, x, y, 5 * s, 4.6 * s, K); }); p.at(X0 + x, Y0 + y, a, s); p.part(q => { q.ell(9, 0, 15, 11.6, K, { b: .06 }); q.poly([[14, -10], [25, -9], [35, 1], [27, -1], [20, -3]], K, .74); }); p.part(q => { q.cap(12, 6 + open * .3, 23, 8 + open, 4.2, 3.2, K, { b: -.06 }); q.cap(23, 8 + open, 33, 2 + open, 3.2, .9, K, { b: -.06 }); }); p.poly([[17, .6], [33, 1.6], [24, 3.4 + open * .7]], INK, 0); for (const [i, j] of [[21, -1.4], [25, -.6], [29, .4]]) p.dot(i, j, R.cream[4]); for (const [i, j] of [[3, -5], [8, -7], [1, 0]]) p.ell(i, j, 1.6, 1.3, K, { b: .3 }); p.at(X0, Y0); };
      for (const [x, i] of [[-26, 3], [-8, 4], [24, 5]]) leg(x, i, 1);
      /* the far claw, for holding the ledger */
      if (wind) claw(30, -24 + b, 54, -36 + b, 62, -46 + b, .78, -.7, 5, D); else if (st) claw(30, -24 + b, 54, -30 + b, 66, -27 + b, .78, .1, 2, D); else claw(30, -24 + b, 52, -38 + b, 60, -38 + b, .78, -.34 + (f % 2) * .05, 3, D);
      if (h === 1) { const cy = Y0 - 21 + b; p.part(q => q.ell(-6, -20 + b, 35, 11, D)); kirk(p, X0 - 14, cy, lean - .02, { open: 0, lit: o.lit, crk: o.crk }); } else if (h === 3) { p.part(q => q.ell(-6, -20 + b, 33, 11, D)); overboat(p, X0 - 12, Y0 - 22 + b, lean); } else { p.part(q => { for (let i = 0; i < 9; i++) { const u = i / 8, a = u * 2.5; q.ell(-10 - Math.sin(a) * 30, -24 + b - Math.cos(a) * 12 + 10 - u * 6, 15 - u * 9.4, 12.6 - u * 8, SOFT, { b: i % 2 ? .06 : -.05 }); } }); for (const [x, y] of [[-34, -28], [-24, -37], [-12, -40]]) p.ell(x, y + b, 2, 1.4, R.pink, { b: .1 }); }
      p.part(q => q.ell(6, -17 + b, 30, 11.6, C)); p.part(q => q.ell(34, -26 + b, 15.4, 13, C, { b: .04 })); p.part(q => q.ell(38, -18 + b, 9.6, 5.4, C, { b: .2 })); p.line(33, -17 + b, 44, -17 + b, INK).line(44, -17 + b, 46, -19 + b, INK);
      for (const [x, i] of [[-30, 0], [-12, 1], [16, 2]]) leg(x, i, 0);
      /* eyes on stalks: one is unimpressed and the other has a monocle */
      const wide = bare || o.shock; for (const [x, e] of [[32, 0], [43, 1]]) { const ty = -52 + b + e * 2 + (wide ? -3 : 0), tx = x + (st ? 5 : 1); p.part(q => q.cap(x, -33 + b, tx, ty + 4, 2.3, 1.9, C)); p.part(q => q.ell(tx + .6, ty, 5, 5, R.white)); p.rect(Math.round(tx + 1), Math.round(ty - 1), 3, 3, INK); if (!wide) p.part(q => q.ell(tx + .6, ty - .6, 5.3, 5.2, C, { clip: (u, v) => v < -.6, b: .1 })); p.part(q => q.cap(tx - 5, ty - (wide ? 8 : 5) + e, tx + 5, ty - (wide ? 9 : 4) - e, 1.7, 1.3, R.white)); if (e) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; p.dot(tx + .6 + Math.cos(a) * 6, ty + .3 + Math.sin(a) * 6, R.gold[a > 3.4 && a < 5.4 ? 4 : 2]); } }
      p.line(49, -47 + b, 46, -37 + b, R.gold[3]).line(46, -37 + b, 48, -31 + b, R.gold[3]);
      if (o.bag) { p.part(q => { q.poly([[60, 0], [84, 1], [83, -15], [61, -15]], R.leather, (x, y) => (Math.floor((x + 40) / 4) + Math.floor((y + 40) / 4)) % 2 ? .62 : .44); q.cap(62, -15, 82, -15, 1.4, 1.4, R.gold); }); p.dot(72, -13, R.gold[4]); p.part(q => q.poly([[78, -44], [88, -40], [84, -30], [76, -27], [74, -36]], R.white, (x, y) => .7 + Math.sin(x * .9) * .16)); }
      /* his moustache, which is antennae */
      p.part(q => { for (const s of [-1, 1]) { q.cap(41, -25 + b, 41 + s * 7, -21.6 + b, 2.7, 2.5, R.white); q.cap(41 + s * 7, -21.6 + b, 41 + s * 12.6, -26 + b, 2.3, .8, R.white); } });
      if (wind) claw(24, -12 + b, 54, -22 + b, 66, -48 + b, 1.2, -1.05, 9, C); else if (st) claw(24, -9 + b, 48, -9 + b, 64, -12 + b, 1.2, .1, 1, C); else claw(24, -9 + b, 46, -8 + b, 56, -12 + b, 1.12, -.12 - (f % 2) * .05, 4, C);
    }
  }
});
HELD.trident = (p, o) => {
  p.cap(-17, 0, 17, 0, 1.15, 1.15, o.wood || R.wood); p.ell(-17, 0, 1.6, 1.6, o.g); p.part(q => { q.cap(16, 0, 31, 0, 1.6, 1.1, o.m); for (const s of [-1, 1]) { q.cap(17, 0, 19, s * 5.4, 1.5, 1.4, o.m); q.cap(19, s * 5.4, 28.4, s * 5.8, 1.4, .9, o.m); } for (const [x, y] of [[31, 0], [28.4, 5.8], [28.4, -5.8]]) { q.poly([[x + 4, y], [x - 2, y - 2.4], [x - 1, y], [x - 2, y + 2.4]], o.m, .85); } }); p.part(q => q.cap(14, 0, 17.6, 0, 2.2, 2.2, o.g)); if (o.writ) { p.part(q => q.poly([[5, 1], [13, 1], [12, 9], [4, 8]], R.cream, .8)); p.line(6, 3.6, 11, 4, R.cream[1]).line(6, 5.6, 10, 6, R.cream[1]); p.dot(10, 7, R.red[2]); }
};
/* what is left of the chapel once he has finished being hit with it */
Object.assign(PROP, {
  kirkbits: [118, 52, 60, 42, p => {
    p.OX = 60; p.OY = 42; const S = R.sandstone; p.part(q => q.poly([[-22, -2], [-20, -28], [30, -14], [28, 0]], R.tileB, (x, y) => ((x + 90) % 5 < 1 ? .22 : .62) + (hash2(Math.floor((x + 90) / 5), Math.floor((y + 90) / 6)) - .5) * .2)); p.cap(30, -7, 42, -6, .9, .9, R.gold); p.cap(37, -11, 37, -2, .9, .9, R.gold);
    for (let i = 0; i < 15; i++) { const x = -48 + hash2(i, 3) * 92, y = -1 - hash2(i, 7) * 11, w = 4 + hash2(i, 5) * 6; p.part(q => q.poly([[x, y], [x + w, y + 1], [x + w - 1, y - 5], [x + 1, y - 6]], S, .45 + hash2(i, 9) * .4)); } p.part(q => { q.poly([[-44, -3], [-30, -3], [-33, -14], [-41, -14]], R.gold, .66); q.cap(-46, -2.4, -28, -2.4, 1.4, 1.4, R.gold); q.ell(-37, -14, 3, 2, R.gold); }); p.dot(-37, -1, R.gold[1]); p.part(q => q.poly([[-12, 3], [0, 4], [-1, -9], [-10, -10]], R.darkwood, (x) => (x + 60) % 4 < 1 ? .2 : .5));
  }]
});
const NOTHING = () => sprite('nothing', 2, 2, 1, 1, () => { });
Object.assign(PROJN, { pew: 44, writ: 24, tridentp: 52, tridentg: 52 });
Object.assign(PROJ, {
  pew(p) { p.part(q => { q.poly([[-16, 5], [16, 5], [16, 1], [-16, 1]], R.wood, .5); q.poly([[-15, 1], [15, 1], [15, -8], [-15, -8]], R.wood, (x, y) => ((x + 60) % 5 < 1 ? .3 : .66)); }); for (const x of [-16, 13]) p.part(q => q.poly([[x, 9], [x + 3, 9], [x + 3, -10], [x, -10]], R.darkwood, .6)); p.dot(-9, -4, R.gold[4]).dot(9, -4, R.gold[4]); },
  writ(p) { p.part(q => q.poly([[-7, -5], [6, -6], [7, 5], [-6, 6]], R.cream, .82)); for (let i = 0; i < 3; i++) p.line(-4, -3 + i * 2, 3, -3.4 + i * 2, R.cream[1]); p.ell(4, 3, 1.8, 1.8, R.red); p.poly([[3, 4], [5, 4], [6, 9], [2, 8]], R.red, .5); },
  tridentp(p) { HELD.trident(p, { m: METAL.steel || R.steel, g: R.gold, wood: R.wood }); }, tridentg(p) { HELD.trident(p, { m: R.gold, g: R.red, wood: R.wood }); }
});
PAL.slate = ['#5b83a4', '#35567a', '#86afc4']; PAL.pinch = ['#f39664', '#e5543e', '#ffd0a0'];
Object.assign(SFX, {
  snip(v) { hiss(.05, .2 * v, 'highpass', 2600, 4200, 1.4); hiss(.06, .24 * v, 'bandpass', 1500, 700, 2, .05); tone('square', 210, 90, .06, .07 * v, .05); }, knock(v) { tone('triangle', 168, 92, .09, .34 * v); hiss(.05, .16 * v, 'lowpass', 900, 260, 1.4); },
  toll(v) { for (const [m, a, d] of [[1, 1, 1.7], [2.02, .5, 1.1], [2.99, .28, .7], [.5, .5, 2], [1.19, .34, 1.2]]) tone('sine', 311 * m, 309 * m, d, .13 * v * a); hiss(.05, .12 * v, 'bandpass', 2400, 900, 1); }
});
Object.assign(CRY, { landlord: ['man', 70] });
/* a wheezing waltz, because he considers himself respectable */
SONGS.landlord = { bpm: 156, bar: 6, key: 50, mode: 'dor', ch: [0, 0, 3, 0, 5, 3, 4, 4], mel: [[4, 2], [4, 1], [7, 2], [6, 1], [5, 2], [4, 1], [2, 3], [3, 2], [3, 1], [6, 2], [5, 1], [4, 2], [3, 1], [4, 2], [4, 1], [9, 3], [8, 2], [7, 1], [8, 1], [7, 1], [5, 1], [3, 3], [6, 1], [5, 1], [3, 1], [1, 3], [4, 3], [null, 1], [4, 1], [4, 1]], lead: 'saw', drums: 3, arp: 2 };

/* ================= who lives here ================= */
const LORD = [36, 41], SPARE = [40.4, 46.4], LPIC = {};
const lordPic = a => { const h = a.mood || 0, dk = isDark() ? 1 : 0, c = h === 1 && a.hp < a.maxHp * .74 ? 1 : 0, pk = !h && Math.sin(G.clock * .8 + 1) > (dist(P.x, P.y, a.x, a.y) < 120 ? -.2 : .6) ? 1 : 0, k = 'k' + h + dk + c + pk; a.bl = ['stone', 'stone', 'pinch', 'wood'][h]; return LPIC[k] || (LPIC[k] = ['landlord', { key: k, h, lit: dk, crk: c, peep: pk, boss: 1 }]); };
const BAGGED = ['landlord', { key: 'kbag', h: 2, bag: 1, boss: 1 }];
/* it happens to everybody who stands too close to him */
function rent(m, b) {
  if (b !== P || m.dead) return; const due = Math.min(P.gold, 8 + m.lvl * 2); if (due < 6) { if (rnd() < .4) mutter(m, ['"NOTHING?"', '"I shall add it to the bill."'], '#ffd0a0'); return; } const keep = Math.ceil(due / 2), n = 3; gold(-due); m.till = (m.till || 0) + keep; sfx('coin'); floatText(P.x, P.y - 36, `Rent: ${due}`, '#ffe27a', 1, { vy: -14 });
  for (let i = 0; i < n; i++) { const a = rnd() * TAU; G.map.drops.push({ x: P.x, y: P.y, z: 10, vx: Math.cos(a) * 118, vy: Math.sin(a) * 92, vz: 160, gold: Math.max(1, Math.round((due - keep) / n)), t: -.6 }); } if (!Isle.rent) { Isle.rent = 1; hint('Every hit costs you rent. Half of it lands on the sand, so pick it up.'); }
}
function wakeLord(m) { if (m.mood || m.puppet) return; m.mood = 1; m.co = null; m.phase = 0; m.met = 0; m.wait = 1.7; m.look4 = 0; m.sc = 0; m.state = 'chase'; cast(m, 'upsy'); later(.5, () => { if (!m.dead) cry(m, rnd.pick(['"You are LATE with the rent."', '"It is the FIRST of the month!"', '"No pets. No candles. No KNOCKING."'])); }); }
function lordMind(m) {
  if (!m.mood) { m.kx = m.ky = 0; [m.x, m.y] = m.home; m.aim = 0; m.an = null; m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .12 * G.dt); m.tgt = null; return true; }
  if (!m.tgt && !(m.wait > 0) && dist(m.x, m.y, ...m.home) < 26) { m.mood = 0; m.co = null; m.phase = 0; m.fast = m.enr = 1; m.an = null; burst(m.x, m.y, 2, 'dust', 26, 90, { up: 70 }); sfx('slam', m.x, m.y, .6); return true; } return false;
}
const leaveWord = b => { const q = spawnMob('evictee', b.x, b.y, G.map, { plain: 1, local: 1, team: 2 }); q.aim = Math.cos(b.aim) < 0 ? Math.PI : 0; q.flip = b.flip; q.go = Math.atan2(b.y - P.y, b.x - P.x); };
Object.assign(MOBS, {
  landlord: {
    name: 'The Landlord', title: 'Proprietor of Chapel Bank', lvl: 18, pic: lordPic, spd: 50, r: 26, tall: 92, hpM: 7.2, dM: 1.35, boss: 1, shy: 1, wide: 56, leash: 640, whole: 1, armor: 7, aggro: 0, mass: 60, sea: 10, script: 'landlord', song: 'landlord', hail: 'toll', mind: lordMind, bite: rent, drops: [['amber', 1, 1, 3], ['seaglass', 1, 2, 4], ['steel_any', 1], ['steel_any', .5], ['crabmeat', 1, 3, 5]], gold: [420, 640],
    guard: (b, a, o) => b.mood === 1 ? o.crush || a && a.kind === 'bomb' ? 1.35 : .8 : b.mood === 2 ? 1.5 : 1, struck(b) { if (!b.mood) wakeLord(b); },
    glow(a) { if (a.mood === 1 && isDark()) for (const x of [-24, -37]) View.lights.push([a.x + (a.flip ? -x : x), a.y - 34, 26, 'warm', .8]); else if (!a.mood && isDark()) for (const x of [-12, -26]) View.lights.push([a.x + x, a.y - 14, 30, 'warm', .8]); },
    fell(b) { burst(b.x, b.y, 24, 'wood', 40, 170, { up: 190, life: .9 }); burst(b.x, b.y, 14, 'slate', 20, 140, { up: 150 }); shake(6, b.x, b.y); sfx('crumble', b.x, b.y); sfx('boom', b.x, b.y, .6); leaveWord(b); },
    spoils(b) { const id = 'notice' + clamp(TIERS.filter(t => t.lvl <= P.lvl + 1).length - 1, 0, 4), first = !knows('landlord'); if (b.till) { dropGold(b.x, b.y, b.till); const n = b.till; later(3.4, () => hint(`You have your ${n} gold back. He never paid interest either.`)); b.till = 0; } if (first) { G.stats.evicted = absDay(); dropItem(b.x, b.y, { id: 'tinychapel', n: 1 }); } if (!first && rnd() > .4) return; dropItem(b.x, b.y, gearSlot(id, first ? 2 : rnd.int(1, 3)), { shine: 1 }); chat('loot', `${P.name} found the Final Notice!`); later(1.8, () => { sfx('chest'); bannerText('Final Notice', first ? 'A trident. It is the one weapon you can use while swimming' : 'A unique weapon'); }); }
  },
  /* the last anybody sees of him, until the next tenancy */
  evictee: { name: 'The Landlord', lvl: 1, pic: () => BAGGED, spd: 74, r: 20, tall: 62, hpM: 1, mass: 9, toy: 1, hush: 1, sea: 10, aggro: 0, mind: movingOut, atk: { t: 'lunge', rng: 1, wind: 1, cd: 99 } }
});
function movingOut(m, dt) {
  const o = m.age || 0, n = m.age = o + dt, at = t => o < t && n >= t, say = s => floatText(m.x, m.y - 74, s, '#ffd0a0', 1, { vy: -7, life: 2.4 }); m.aim = Math.cos(m.go) < 0 ? Math.PI : 0; if (n > 1) steer(m, m.x + Math.cos(m.go) * 40, m.y + Math.sin(m.go) * 40, m.spd, dt); m.flip = m.aim > 1;
  if (at(.25)) say('"You will hear from my SOLICITOR."'); if (at(3)) say('"He is ALSO a crab."'); if (n > 5.4 || at(4) && Tide.depth(m.x, m.y) > .3) { const wet = Tide.depth(m.x, m.y) > .04; burst(m.x, m.y, 2, wet ? 'foam' : 'dust', 30, 110, { up: 120 }); sfx(wet ? 'splash' : 'crumble', m.x, m.y, .7); const i = G.map.actors.indexOf(m); if (i >= 0) G.map.actors.splice(i, 1); m.dead = 1; } return true;
}
/* four times a second: whoever has the rowing boat on, the rowing boat is not lying on the sand */
function lordTick(m) { const L = m.lord = m.actors.find(a => a.type === 'landlord' && !a.dead) || null, B = m.spare; if (B) { B.worn = !!(L && L.mood === 3); B.solid = B.worn ? 0 : 1; } }
function tenancy(m, put) {
  m.spare = put('upboat', SPARE[0], SPARE[1], { r: 24, box: [-42, -11, 84, 13] }); m.spare.spr = () => m.spare.worn ? NOTHING() : propSprite('upboat'); put('sign', 33.2, 42.2, { r: 3, text: 'CHAPEL TO LET. Enquire within. No choirs, no herons, no salt.' });
  m.add({ id: propId++, k: 'lorddoor', x: LORD[0] * 16 + 19, y: LORD[1] * 16 + 5, spr: NOTHING, r: 0, solid: 0, act: 'knock', dry: 1, reach: 26 });
}
ACTS.knock = {
  when: () => { const L = G.map.lord; return !!L && !L.mood && !L.dead; }, label: () => 'Knock',
  fn() {
    const L = G.map.lord; if (!L || L.mood || Isle.knocking) return; Isle.knocking = 1; for (let i = 0; i < 3; i++) later(i * .19, () => { sfx('knock', L.x, L.y); L.sq = .05; }); later(1, () => {
      Isle.knocking = 0; if (UI.modal || L.mood || L.dead || P.dead || G.map.lord !== L) return; const S = isleS(), n = S.rent || 0;
      UI.ask('"Who is it?"', `${['"If it is about the damp, the damp is INCLUDED."', '"You again? Your cheque was a leaf."', '"My best tenant! Wipe your feet."'][Math.min(n, 2)]} Something very large is leaning on the other side of the door. He is level ${L.lvl} and you are level ${P.lvl}.`, [['You are being evicted', () => { if (!L.mood && !L.dead) hurt(L, 1, P, { kb: 0 }); }], ['Pay the rent, 60 gold', () => {
        if (P.gold < 60) { hint('A claw comes out, feels about, finds nothing, and goes back in.'); sfx('no'); return; } gold(-60); sfx('coin'); S.rent = n + 1; hint(['A claw takes it, politely, and shuts the door.', 'The claw gives you a receipt. The receipt is also sixty gold.', 'You are now the longest-paying tenant on the island. Perran stopped at one.'][Math.min(n, 2)]);
      }], ['Wrong chapel. Sorry', null]]);
    });
  }
};

/* ================= how he collects ================= */
Object.assign(FXZ, {
  snip: z => { slash(z.src, z.ang, z.r, Math.min(z.arc + .3, 3), 1, 'white', .2); slash(z.src, z.ang, z.r * .84, z.arc, -1, 'fire', .2); sfx('snip', z.x, z.y); shake(2, z.x, z.y); },
  tollA: z => { ring(z.x, z.y, Math.max(8, z.inner || 0), z.r, .4, '#ecce86', 4); ring(z.x, z.y, Math.max(4, (z.inner || 0) - 8), z.r - 10, .5, '#fff3a8', 2); sfx('toll', z.x, z.y); shake(3, z.x, z.y); }, tollB: z => ring(z.x, z.y, Math.max(8, z.inner || 0), z.r, .4, '#ecce86', 4)
});
Object.assign(MOVE, {
  upsy(m) { burst(m.x, m.y, 2, 'dust', 46, 150, { up: 150, life: .8 }); burst(m.x, m.y, 40, 'stone', 14, 80, { up: 60 }); ring(m.x, m.y, 14, 96, .5, '#fff3d0', 4); shake(8, m.x, m.y); sfx('boom', m.x, m.y, .8); sfx('toll', m.x, m.y); },
  ruin(m) { const M = G.map; burst(m.x, m.y, 50, 'stone', 60, 190, { up: 200, life: 1 }); burst(m.x, m.y, 80, 'slate', 40, 170, { up: 160, life: 1 }); burst(m.x, m.y, 100, 'gold', 10, 90, { up: 90 }); ring(m.x, m.y, 12, 110, .5, '#fff3d0', 5); shake(10, m.x, m.y); FX.flash = .4; FX.flashC = '#fff6d0'; sfx('boom', m.x, m.y); sfx('crumble', m.x, m.y); later(.25, () => sfx('knell', null, null, .35)); const d = deco(M, 'kirkbits', m.x / 16, m.y / 16 + .3, { r: 0, solid: 0 }); d.hh = landH(M, m.x, m.y); later(48, () => M.remove(d)); },
  launch(m) { burst(m.x, m.y, 2, 'dust', 26, 130, { up: 130 }); burst(m.x, m.y, 20, 'wood', 18, 110, { up: 120 }); ring(m.x, m.y, 10, 80, .4, '#fff3d0', 4); shake(6, m.x, m.y); sfx('slam', m.x, m.y); sfx('chop', m.x, m.y); },
  pews(m, a, n, arc) { n = clamp(n | 0, 1, 9); for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * arc : 0), { spr: 'pew', spd: 205, rng: 320, mult: .85, r: 11, kb: 220, spin: Math.cos(a) < 0 ? -7 : 7, off: 34, z: 14, trail: 'wood', end: p => { burst(p.x, p.y, 8, 'wood', 12, 100, { up: 90 }); sfx('crumble', p.x, p.y, .4); } }); sfx('heavy', m.x, m.y); floatText(m.x + Math.cos(a) * 40, m.y - 66, '"Pew!"', '#ffe9b0', 1, { vy: -20, life: .9 }); },
  writs(m, a, n) { n = clamp(n | 0, 1, 14); for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * 1.7 : 0), { spr: 'writ', spd: 150 + (i % 2) * 26, life: 2.3, home: .42, mult: .55, r: 8, eff: 'slow', kb: 40, off: 32, z: 14 }); sfx('swing', m.x, m.y); sfx('page', m.x, m.y); }
});
if (!SFX.page) SFX.page = v => { for (let i = 0; i < 3; i++) hiss(.06, .09 * v, 'highpass', 2600 + i * 500, 4200, 1, i * .05); };
function* snips(m, n) {
  for (let i = 0; i < n && m.tgt; i++) { const end = i === n - 1; yield* hunt(m, .6, 62, 1.75); if (!m.tgt) return; const a = m.aim = toT(m), w = end ? .64 : .46; m.an = 'wind'; zone({ shape: 's', x: m.x, y: m.y, ang: a, r: end ? 94 : 82, arc: end ? 2 : 1.35, dur: w, src: m, mult: end ? 1.25 : .85, fx: 'snip', kb: 200 }); yield beat(m, w); m.an = 'hit'; m.kx += Math.cos(a) * 70; m.ky += Math.sin(a) * 70; yield beat(m, end ? .55 : .2); m.an = null; }
}
/* the way crabs do everything: sideways, at speed, without looking */
function* scuttles(m, n) { for (let i = 0; i < n && m.tgt; i++) { yield* chargeAt(m, 196, i ? .46 : .8, 1.15, { spd: 390, col: '#f39664' }); if (m.mood === 3) cast(m, 'swell', m.tgt ? toT(m) : m.aim, 5, 1.1, 165); yield .16; } m.an = null; yield 1; }
/* the steeple rings, and the sound comes out in rings. Stand where it has just been */
function* tolls(m, n) { const X = m.x, Y = m.y; m.an = 'wind'; for (let k = 0; k < n && m.tgt; k++) { const dur = k ? .82 : 1.05, B = [[0, 44], [44, 88], [88, 132]].filter((_, i) => i % 2 === k % 2); B.forEach(([i, r], j) => zone({ shape: 'c', x: X, y: Y, r, inner: i, dur, src: m, mult: .9, kb: 120, fx: j ? 'tollB' : 'tollA' })); yield beat(m, dur); } m.an = null; yield .8; }
function* seated(m, n) { m.an = 'wind'; for (let i = 0; i < n && m.tgt; i++) { yield .5; if (!m.tgt) break; m.aim = toT(m); cast(m, 'pews', m.aim + (i % 2 ? .16 : 0), m.phase ? 5 : 3, m.phase ? 1.3 : .8); m.an = 'hit'; yield .26; m.an = 'wind'; } m.an = null; yield .7; }
function* served(m) { m.an = 'wind'; yield .55; for (let i = 0; i < (m.phase > 2 ? 2 : 1) && m.tgt; i++) { m.aim = toT(m); cast(m, 'writs', m.aim, 7); m.an = 'hit'; yield .4; m.an = 'wind'; yield .3; } m.an = null; yield .6; }
/* evicted from his own house, with nothing on */
function* homeless(m) {
  m.an = null; m.enr = 1; cry(m, '"Not the CHAPEL!"'); m.mood = 2; cast(m, 'ruin'); m.kx = m.ky = 0; m.an = 'hit'; yield 1; m.an = null; let t = 0, a = rnd() * TAU, w = .4; const C = [ISLE.bank[0] * 16, ISLE.bank[1] * 16], B = [SPARE[0] * 16, SPARE[1] * 16 - 2];
  const L = ['"Do not LOOK at me!"', '"I am not DRESSED!"', '"This is a private beach!"', '"Avert your EYES!"']; while (t < 5.4 && m.tgt) { a += G.dt * 1.5; const T = m.tgt, fx = C[0] + Math.cos(a) * 62 + (m.x - T.x) * .3, fy = C[1] + Math.sin(a) * 40 + (m.y - T.y) * .3; steer(m, fx, fy, m.spd * 1.5, G.dt); m.aim = Math.atan2(m.vy, m.vx); if ((w -= G.dt) < 0) { w = 1.7; floatText(m.x, m.y - 74, L[(t / 1.7 | 0) % 4], '#ffd0a0', 1, { vy: -8, life: 1.5 }); } t += G.dt; yield; }
  t = 0; while (t < 5 && dist(m.x, m.y, ...B) > 14) { steer(m, B[0], B[1], m.spd * 1.9, G.dt); m.aim = Math.atan2(B[1] - m.y, B[0] - m.x); t += G.dt; if (G.map.spare && dist(m.x, m.y, ...B) < 60) m.x += (B[0] - m.x) * G.dt * 3, m.y += (B[1] - m.y) * G.dt * 3; yield; }
  m.mood = 3; cast(m, 'launch'); cry(m, '"It has a SEA VIEW!"'); m.an = 'hit'; yield 1.1; m.an = null;
}
SCRIPT.landlord = function* (m) {
  let was = ''; while (m.tgt) {
    if (m.mood === 1 && below(m, .5, 2)) { yield* homeless(m); was = ''; continue; }
    if (m.mood === 1 && below(m, .78, 1)) { m.an = 'wind'; cry(m, '"Lodgers! There is a DISTURBANCE!"'); yield .7; summon(m, 'hermit', 3, Math.max(8, m.lvl - 5)); m.an = null; yield .5; }
    if (m.mood === 3 && below(m, .2, 3)) { m.an = 'wind'; cry(m, '"FINAL notice!"'); yield .9; m.fast = .8; m.enr = 1.12; cast(m, 'writs', toT(m), 12); m.an = null; yield .7; }
    const d = dT(m), boat = m.mood === 3, W = boat ? { snip: d < 120 ? 2.6 : 1, dash: 2.4, cap: 2, writ: 1.6 } : { snip: d < 120 ? 2.8 : 1, dash: 2, toll: m.hp < m.maxHp * .92 ? 1.9 : .6, pew: d > 70 ? 2.4 : 1.2 }; if (was) W[was] *= .2;
    let k = 'snip', s = Object.values(W).reduce((a, b) => a + b, 0) * rnd(); for (const q in W) if ((s -= W[q]) <= 0) { k = q; break; } was = k;
    if (k === 'snip') { yield* snips(m, m.phase ? 3 : 2); yield .85; } else if (k === 'dash') yield* scuttles(m, boat ? 3 : m.phase ? 2 : 1); else if (k === 'toll') yield* tolls(m, m.phase ? 5 : 3); else if (k === 'pew') yield* seated(m, m.phase ? 3 : 2); else if (k === 'writ') yield* served(m);
    else { yield* leapAt(m, 72, .82, 1.4, { h: 96 }); cast(m, 'swell', rnd() * TAU, 11, TAU * 10 / 11, 135); m.an = 'hit'; yield .5; m.an = null; yield .8; }
    if (m.mood === 1 && m.hp < m.maxHp * .5) continue; yield* hunt(m, .9, 66);
  }
};

/* ================= the trident ================= */
const reelIn = (a, b, gap = 20) => { if (b.puppet) { b.hookd = 1; return; } if ((b.mass || 1) >= 6 || b.kind === 'peer') return; const an = Math.atan2(a.y - b.y, a.x - b.x), d = Math.max(0, dist(a.x, a.y, b.x, b.y) - gap); b.pull = { t: .22, vx: Math.cos(an) * d / .22, vy: Math.sin(an) * d / .22 }; };
Object.assign(SPEC, {
  /* a wave with you on the front of it */
  riptide(a) {
    sfx('splash', a.x, a.y); sfx('heavy', a.x, a.y); a.iv = .32; const an = a.aim; for (const s of [-1, 0, 1]) shoot(a, an, { x: a.x - Math.sin(an) * 17 * s + Math.cos(an) * (s ? 4 : 18), y: a.y + Math.cos(an) * 14 * s + Math.sin(an) * (s ? 3 : 15), off: 0, spr: 'curl', spd: 350, rng: 158, show: 1, ghost: 1, trail: 'foam' });
    dashMove(a, an, 158, .44, { mult: 1.25, r: 27, pose: 'thrust', carry: 1, kb: 0, col: '#cfeaee', done(a) { const x = a.x + Math.cos(an) * 18, y = a.y + Math.sin(an) * 15; eachFoe(a, x, y, 48, b => hit(a, b, 1.35, { kb: 230, stagger: 1, eff: 'slow' })); ring(x, y, 6, 52, .35, '#e8f7fa', 4); burst(x, y, 2, 'foam', 34, 140, { up: 170 }); shake(3, x, y); sfx('splash', x, y); } });
  },
  /* on a line, so that you get it back, and whoever was on the end of it */
  gig(a) { sfx('heavy', a.x, a.y); a.hide = .85; act(a, .24, { pose: 'thrust', free: .4 }); shoot(a, a.aim, { spr: (wItem(a) || {}).uniq ? 'tridentg' : 'tridentp', chain: 1, spd: 400, life: .82, back: 1, mult: 1.25, r: 11, kb: 0, off: 16, trail: 'foam', on(b) { reelIn(a, b, 24); addStatus(b, 'stun', a, .7); } }); }
});
TIERS.forEach((t, i) => unique('notice' + i, 'trident', i, 'Final Notice', { desc: 'He served a great many of these. Whatever it fells pays what it owes, and a little more.', rent: 1, ic: ['held', { type: 'trident', m: 'gold', g: 'red', writ: 1 }], held: { type: 'trident', m: 'gold', g: 'red', writ: 1 }, glow: 'gold' }));
