'use strict';
/* The Straw King: a harvest-night visitor, the crown that calls him, and the scythe he leaves behind. */

/* ---- art ---- */
const reaperBlade = (q, x, y, dir, turn, L, C = R.steel, w = 3.8) => { let a = dir; const n = 11; for (let i = 0; i < n; i++) { const nx = x + Math.cos(a) * L / n, ny = y + Math.sin(a) * L / n; q.cap(x, y, nx, ny, lerp(w, .8, i / n), lerp(w, .6, (i + 1) / n), C); x = nx; y = ny; a += turn / n; } };
const wheatEar = (q, x, y, a, L, C = R.thatch) => { const c = Math.cos(a), s = Math.sin(a); q.cap(x, y, x + c * L, y + s * L, .7, .5, C); for (let i = 0; i < 4; i++) { const u = L * (.46 + i * .18); for (const k of [-1, 1]) q.ell(x + c * u - s * k * 1.5, y + s * u + c * k * 1.5, 1.3, 1.3, R.gold, { b: .06 }); } };
const lick = (p, x, y, h, w, t) => { p.poly([[x - w, y], [x - w * .5 + Math.sin(t) * 1.4, y - h * .55], [x + Math.sin(t * 1.7 + 1) * 2, y - h], [x + w * .5 + Math.sin(t + 2), y - h * .45], [x + w, y]], R.fire, (u, v) => .34 + (v - y + h) / h * .5); p.poly([[x - w * .5, y], [x + Math.sin(t) * .8, y - h * .5], [x + w * .5, y]], R.fire, .95); };
Object.assign(BEASTS, {
  strawking: {
    w: 176, h: 146, ax: 80, ay: 132, draw(p, an, f, o) {
      const lit = o.lit, hop = an === 'w' ? [0, -6, -9, -3][f] : an === 'i' ? (f ? -1 : 0) : f ? 1 : -3, ln = an === 'a' ? (f ? 9 : -7) : an === 'w' ? 3 : 0, C = lit ? R.darkwood : R.leather, K = lit ? R.black : R.night, ph = f * 1.57;
      const X = (x, y) => x + ln * clamp(-y / 80, 0, 1.3), pt = (x, y) => [X(x, y), y + hop], path = L => L.map(([x, y]) => pt(x, y));
      /* the cloak, all crow feathers */
      p.part(q => { q.poly(path([[-14, -70], [12, -70], [21, -30], [19, -13], [14, -21], [9, -9], [2, -19], [-5, -7], [-11, -18], [-18, -6], [-23, -17], [-30, -9], [-28, -30]]), K, (x, y) => .3 - x * .008 + Math.sin(x * .8 + y * .22) * .14); });
      /* one peg leg */
      p.part(q => { q.cap(ln * .1, Math.min(0, hop * .8), X(0, -24), -24 + hop, 2.4, 3, R.wood); q.cap(ln * .1 - 3, Math.min(0, hop * .8) - 4, ln * .1 + 3, Math.min(0, hop * .8) - 4, 1, 1, R.iron); });
      for (let i = 0; i < 11; i++) { const x = -15 + i * 3, l = 5 + hash2(i, 3, 5) * 6; p.line(X(x, -14), -15 + hop, X(x, -14) + (hash2(i, 9, 2) - .5) * 5, -15 + hop + l, R.thatch[2 + (i % 3)]); }
      /* the far arm */
      const P0 = an === 'a' ? (f ? { a: [-8, -52], b: [58, -20], h1: [14, -42], h2: [34, -31], d: .35, t: 2.1 } : { a: [16, -26], b: [-42, -88], h1: [4, -39], h2: [-18, -62], d: -1.7, t: 1.9 }) : { a: [27, 2 - hop], b: [23, -104], h1: [26, -42], h2: [24, -64], d: -.42, t: 1.75 };
      const arm = (s, h, op) => p.part(q => { const [sx, sy] = pt(s * 12, -64), hx = h[0], hy = h[1] + hop, ex = (sx + hx) / 2 + (an === 'a' && !f ? 4 : -3) * (s < 0 ? -1.6 : 1), ey = (sy + hy) / 2 + 7; q.cap(sx, sy, ex, ey, 5.2, 5.6, C, op).cap(ex, ey, lerp(ex, hx, .72), lerp(ey, hy, .72), 5.6, 4.6, C, op); const a = Math.atan2(hy - ey, hx - ex); for (let i = -2; i < 3; i++) q.line(lerp(ex, hx, .7), lerp(ey, hy, .7), hx + Math.cos(a + i * .5) * 5, hy + Math.sin(a + i * .5) * 5, R.thatch[4 - Math.abs(i)]); });
      arm(-1, P0.h2, { hi: .72 });
      /* the robe */
      p.part(q => {
        q.poly(path([[-13, -70], [11, -70], [15, -46], [20, -23], [16, -12], [12, -20], [6, -9], [0, -18], [-6, -8], [-11, -18], [-17, -11], [-22, -24], [-16, -46]]), C, (x, y) => .68 - (x + 6) * .016 + Math.sin(x * .55 + y * .06) * .11 - (y > -30 + hop ? .08 : 0));
        for (const [x, y, w, h, c] of [[-12, -34, 7, 7, R.red], [4, -28, 8, 6, R.blue], [-6, -56, 6, 6, R.green]]) { const [a, b] = pt(x, y); q.rect(a, b, w, h, (i, j) => c[lit ? 1 : 2 + ((i + j) % 4 === 0)]); for (let i = 0; i < w; i += 2) { q.rect(a + i, b - 1, 1, 1, R.cream[3]); q.rect(a + i, b + h, 1, 1, R.cream[2]); } }
      });
      { const [a, b] = pt(-16, -44); p.part(q => { q.cap(a, b, X(16, -43), -43 + hop, 1.6, 1.6, R.thatch); q.cap(X(6, -43), -42 + hop, X(8, -30), -32 + hop, 1, .8, R.thatch); }); for (const [x, y, s] of [[-9, -36, 1], [-3, -34, .9]]) p.part(q => { const [u, v] = pt(x, y); q.ell(u, v, 3.4 * s, 3.2 * s, R.cream); q.ell(u, v - .6, 3.3 * s, 2.2 * s, R.purple, { clip: (_, j) => j < 0 }); q.rect(u - 1, v + 1, 1, 1, INK).rect(u + 1, v + 1, 1, 1, INK); q.cap(u, v - 3, u, v - 6, .7, .6, R.leaf); }); }
      /* a ruff of straw */
      p.part(q => { for (let i = 0; i < 15; i++) { const a = -Math.PI * .96 + i / 14 * Math.PI * .92, l = 11 + hash2(i, 2, 7) * 5, [u, v] = pt(0, -69); q.cap(u + Math.cos(a) * 3, v - Math.sin(a) * 1.5, u + Math.cos(a) * l * 1.25, v - Math.sin(a) * l * .42 + 1, 1.7, .6, R.thatch, { hi: .55 + (i % 3) * .2 }); } });
      /* the head: a turnip lantern */
      const [hx, hy] = pt(3, -86), g = lit ? R.fire[4] : R.fire[3], G2 = lit ? R.fire[3] : R.fire[2];
      p.part(q => {
        q.cap(hx + 1, hy + 11, hx + 3, hy + 23, 3, .6, R.cream);
        q.ell(hx, hy, 17, 14.6, R.cream, { b: -.04, tex: (x) => Math.abs(((x + 40) % 8) - 3) < .7 ? -.1 : 0 });
        q.ell(hx, hy - 1, 17, 14, R.purple, { clip: (x, y) => y < -2.6 + Math.sin(x * .8) * 1.8 });
      });
      for (const [L, c] of [[[[-7, -5], [0, -1], [2, 3], [-3, 3.6], [-7, 0]], INK], [[[16, -5.4], [9, -1], [7.6, 3], [12, 3.6], [16, 0]], INK], [[[-5.6, -2.8], [-.6, .2], [.6, 2.4], [-3, 2.8], [-5.6, 0]], g], [[[14.6, -3], [9.8, .2], [9, 2.4], [12, 2.8], [14.6, 0]], g]]) p.poly(L.map(([x, y]) => [hx + x, hy + y]), [c], .5);
      p.rect(hx - 3, hy, 2, 2, INK).rect(hx + 11, hy, 2, 2, INK);
      const grin = [[-8, 5], [-4, 7.6], [-1, 5.8], [3, 8.2], [7, 6], [10, 7.6], [15, 3.6], [12, 11], [8.6, 9.4], [5, 13.4], [1.4, 10.4], [-2.4, 12.4], [-5, 9.6]]; p.poly(grin.map(([x, y]) => [hx + (x - 3) * 1.12 + 3, hy + (y - 8.4) * 1.3 + 8.4]), [INK], .5); p.poly(grin.map(([x, y]) => [hx + x, hy + y]), [G2, g], (x, y) => y > hy + 9 ? .2 : .9);
      /* the crown */
      p.part(q => { for (const [i, a] of [[-10, -2.2], [-5, -1.86], [0, -1.6], [5, -1.34], [10, -1.02]]) wheatEar(q, hx + i * 1.15, hy - 11 + Math.abs(i) * .26, a, 16 - Math.abs(i) * .28); });
      p.part(q => { q.ell(hx, hy - 11, 14.6, 3.6, R.thatch); for (let i = -13; i < 14; i += 3) q.line(hx + i, hy - 14, hx + i + 2, hy - 8, R.thatch[1]); }); for (const i of [-9, 0, 9]) p.ell(hx + i, hy - 11.2 + (i ? -.4 : .8), 2.1, 2, R.red);
      /* a friend on his shoulder */
      { const [u, v] = pt(-15, -75), n = f && an === 'i' ? 1 : 0; p.part(q => { q.poly([[u - 3, v], [u - 11, v + 4 - n], [u - 9, v + 5]], R.black, .5); q.ell(u, v - 1, 5, 3.8, R.black); q.ell(u + 4, v - 5 + n, 2.9, 2.7, R.black); if (an !== 'i') q.poly([[u, v - 2], [u - 4, v - 12 - (f % 2) * 3], [u - 9, v - 7], [u - 5, v]], R.black, .7); }); p.poly([[u + 6, v - 6 + n], [u + 11, v - 4 + n], [u + 6, v - 3 + n]], R.orange, .6); p.rect(u + 5, v - 6 + n, 1, 1, R.yellow[4]); }
      /* the scythe, then the near hand over it */
      p.part(q => { q.cap(P0.a[0], P0.a[1] + hop, P0.b[0], P0.b[1] + hop, 1.7, 1.5, R.wood); const c = P0.h1, d = Math.atan2(P0.b[1] - P0.a[1], P0.b[0] - P0.a[0]); q.cap(c[0], c[1] + hop, c[0] - Math.sin(d) * 6, c[1] + hop + Math.cos(d) * 6, 1.1, 1, R.darkwood); });
      p.part(q => reaperBlade(q, P0.b[0], P0.b[1] + hop, P0.d, P0.t, 50, lit ? R.ember : R.steel, 4.6)); p.part(q => q.ell(P0.b[0], P0.b[1] + hop, 3.4, 3.4, R.iron));
      arm(1, P0.h1, {});
      if (lit) { for (const [x, y, h, w] of [[-17, -66, 24, 6.6], [-26, -22, 26, 7], [-20, -42, 18, 5], [-14, -12, 20, 6], [2, -10, 22, 6.4], [16, -16, 21, 6], [14, -66, 19, 5.4], [17, -40, 15, 4.4]]) { const [u, v] = pt(x, y); lick(p, u, v, h, w, ph * 2 + x); } for (let i = -12; i < 13; i += 6) lick(p, hx + i, hy - 11, 20 + (i ? 0 : 9) - Math.abs(i) * .5, 5, ph * 2 + i); }
    }
  },
  strawman: {
    w: 72, h: 66, ax: 30, ay: 60, draw(p, an, f, o) {
      const hop = an === 'w' ? [0, -4, -5, -1][f] : an === 'i' && f ? -.6 : 0, s = an === 'a' ? (f ? 4 : -4) : 0, C = o.R || R.blue, e = o.eye || R.fire[3];
      p.cap(0, Math.min(0, hop), s * .3, -20 + hop, 1.5, 1.6, R.wood);
      for (let i = 0; i < 6; i++) p.line(-6 + i * 2.4, -13 + hop, -7 + i * 2.8, -7 + hop + (i % 2) * 2, R.thatch[2 + i % 3]);
      p.part(q => { q.cap(-7 + s, -28 + hop, -11 + s, -21 + hop, 2.4, 2, C, { hi: .7 }); q.line(-11 + s, -20 + hop, -14 + s, -17 + hop, R.thatch[3]).line(-11 + s, -20 + hop, -11 + s, -16 + hop, R.thatch[4]); });
      p.part(q => q.poly([[-8 + s, -31 + hop], [7 + s, -31 + hop], [9 + s * .5, -13 + hop], [5 + s * .4, -16 + hop], [1 + s * .3, -11 + hop], [-4 + s * .3, -16 + hop], [-9 + s * .3, -12 + hop]], C, (x) => .66 - x * .03)); p.rect(-4 + s * .8, -24 + hop, 4, 4, R.red[2]).rect(2 + s * .7, -19 + hop, 3, 3, R.yellow[2]);
      p.part(q => { for (let i = -3; i < 4; i++) q.cap(s + i, -31 + hop, s + i * 2.6, -28.5 + hop, 1, .5, R.thatch); });
      p.part(q => q.ell(1 + s * 1.3, -37 + hop, 7, 6.6, R.sandstone)); const hx = 1 + s * 1.3; p.rect(hx - 1, -39 + hop, 2, 2, e).rect(hx + 4, -39 + hop, 2, 2, e); p.line(hx - 2, -34 + hop, hx + 5, -34 + hop, INK); for (let i = -1; i < 5; i += 2) p.rect(hx + i, -35 + hop, 1, 3, INK);
      p.part(q => { q.ell(hx, -41 + hop, 10, 2.8, R.thatch).ell(hx, -44 + hop, 5.6, 4.4, R.thatch); q.rect(hx - 5, -43 + hop, 10, 2, R.red[1]); });
      const A = an === 'a' ? (f ? [[2, -24], [40, -20]] : [[-16, -26], [20, -30]]) : [[13, -2 - hop], [15, -48]], d = Math.atan2(A[1][1] - A[0][1], A[1][0] - A[0][0]), c = Math.cos(d), n = Math.sin(d), [bx, by] = [A[1][0], A[1][1] + hop];
      p.cap(A[0][0], A[0][1] + hop, bx, by, 1.1, 1.1, R.wood); p.part(q => { q.cap(bx - n * 4, by + c * 4, bx + n * 4, by - c * 4, .9, .9, R.iron); for (const k of [-4, 0, 4]) q.cap(bx - n * k, by + c * k, bx - n * k + c * 9, by + c * k + n * 9, .9, .5, R.iron); });
      const h = an === 'a' ? (f ? [16, -23] : [2, -27]) : [13.6, -24]; p.part(q => { q.cap(6 + s, -28 + hop, h[0] - 2, h[1] + hop, 2.5, 2.1, C); q.line(h[0] - 2, h[1] + hop, h[0] + 2, h[1] - 2 + hop, R.thatch[4]).line(h[0] - 2, h[1] + hop, h[0] + 2, h[1] + 2 + hop, R.thatch[3]); });
    }
  }
});
HELD.scythe = (p, o) => {
  p.cap(-13, 1.4, 17, 0, 1.15, 1.15, o.wood || R.wood); p.cap(-4, 1, -4.6, 5.2, .9, .8, R.darkwood).cap(5, .6, 4.4, 4.8, .9, .8, R.darkwood);
  p.part(q => { let x = 17, y = -1, a = .95; for (let i = 0; i < 9; i++) { const nx = x + Math.cos(a) * 2.5, ny = y + Math.sin(a) * 2.5; q.cap(x, y, nx, ny, lerp(2.5, .8, i / 9), lerp(2.5, .6, (i + 1) / 9), o.m); x = nx; y = ny; a += .17; } }); p.ell(17, -.6, 2, 2, o.g);
};
HELMS.strawcrown = (p, v, b) => { p.part(q => { for (const [i, a] of [[-5, -2.1], [-1.6, -1.72], [1.6, -1.42], [5, -1.04]]) wheatEar(q, i, -25 + b, a, 7.4); }); p.part(q => { q.ell(0, -24 + b, 7.6, 2.4, R.thatch); for (let i = -6; i < 7; i += 3) q.line(i, -26 + b, i + 1, -22 + b, R.thatch[1]); }); if (v !== 2) p.rect(v ? 3 : -1, -25 + b, 2, 2, R.red[3]); };
Object.assign(PROJ, {
  bale(p) { p.ell(0, 0, 13, 13, R.thatch, { d: 1.2 }); p.ell(0, 0, 9.4, 9.4, R.thatch, { b: .14, d: 1.2 }); p.ell(0, 0, 5.4, 5.4, R.thatch, { b: -.12, d: 1.2 }); p.ell(1, 0, 2, 2, R.thatch, { b: .2 }); p.line(-13, 0, -5, 0, R.red[2]).line(5, 0, 13, 0, R.red[2]); for (const [x, y] of [[9, 10], [-10, 8], [6, -12], [-7, -11]]) p.line(x, y, x * 1.25, y * 1.25, R.thatch[4]); },
  crow(p) { p.part(q => { q.poly([[1, -1], [-3, -11], [-8, -13], [-6, -5], [-4, 0]], R.black, .72).poly([[1, 1], [-3, 11], [-8, 13], [-6, 5], [-4, 0]], R.black, .5); q.cap(-5, 0, 4, 0, 3, 2.6, R.black); q.poly([[-6, -2], [-13, -3.4], [-12, 0], [-13, 3.4], [-6, 2]], R.black, .5); }); p.poly([[6, -1.6], [11, 0], [6, 1.6]], R.orange, .6); p.rect(5, -2, 1, 1, R.red[4]); },
  crow2(p) { p.part(q => { q.poly([[2, -1], [-1, -6], [-7, -8], [-6, -2]], R.black, .8).poly([[2, 1], [-1, 6], [-7, 8], [-6, 2]], R.black, .55); q.cap(-5, 0, 4, 0, 3.2, 2.8, R.black); q.poly([[-6, -1.6], [-13, -2], [-12, 0], [-13, 2], [-6, 1.6]], R.black, .5); }); p.poly([[6, -1.6], [11, 0], [6, 1.6]], R.orange, .6); p.rect(5, -2, 1, 1, R.red[4]); }
});
Object.assign(ICON_ART, {
  sheaf(p) { p.part(q => { for (const [x, a] of [[-5, -2.05], [-2.6, -1.8], [0, -1.57], [2.6, -1.34], [5, -1.1]]) wheatEar(q, x * .5, 2, a, 13); for (let i = -4; i < 5; i += 2) q.cap(i * .4, 2, i * 1.1, 10, 1.1, .9, R.thatch); }); p.rect(-4, 2, 8, 2, (i) => R.red[3 - (i > 4)]); },
  strawcrown(p) { p.part(q => { for (const [i, a] of [[-8, -2.1], [-4, -1.8], [0, -1.57], [4, -1.34], [8, -1.04]]) wheatEar(q, i, 2, a, 11); }); p.part(q => { q.ell(0, 5, 10.4, 4, R.thatch); for (let i = -9; i < 10; i += 3) q.line(i, 2, i + 2, 8, R.thatch[1]); }); for (const i of [-6, 0, 6]) p.ell(i, 5, 1.7, 1.6, R.red); },
  crow(p) { p.at(12, 12, -.5, .95); PROJ.crow(p); p.at(12, 12); }
});

/* ================= what he leaves behind ================= */
TIERS.forEach((t, i) => unique('sheaf' + i, 'scythe', i, 'The Last Sheaf', { desc: 'He never missed a stalk. Every foe it cuts heals you a little.', leech: 2 + i, ic: ['held', { type: 'scythe', m: 'gold', g: 'red' }], held: { type: 'scythe', m: 'gold', g: 'red' }, glow: 'gold' }));
item('strawcrown', { name: 'Straw Crown', type: 'key', val: 60, ic: ['strawcrown'], desc: 'Put it on a scarecrow after eight in the evening. Then stand back.', use: () => hint('Stand by a scarecrow on your land, after eight in the evening, and offer it to him.') });
item('helm_king', { name: 'Crown of the Field', type: 'armor', slot: 'helm', tier: 1, def: 6, lvl: 8, stack: 1, val: 900, hp: 20, gather: .16, ic: ['helm', { type: 'strawcrown' }], look: { helm: 'strawcrown' }, desc: '+20 health. One crop in six comes up double.' });
RECIPES.push({ out: 'strawcrown', at: 'hand', need: { fiber: 24, bone: 4 }, sk: 'farming', lvl: 5, when: 'strawking' });

/* ================= the king, his men and his decoys ================= */
BEASTS.guise = Object.assign({}, BEASTS.scarecrow, { draw(p, an, f) { BEASTS.scarecrow.draw(p, 'i', 0, f ? { eye: R.fire[4] } : {}); } });
const GUISE = ['guise', null];
const kingHere = () => G.world && G.world.actors.find(a => a.type === 'strawking' && !a.dead);
const strawPuff = (x, y, n = 16, u = 120) => { burst(x, y, 10, 'straw', n, 110, { up: u, life: .7 }); burst(x, y, 3, 'dust', n >> 1, 70, { up: 50 }); };
Object.assign(MOBS, {
  strawking: {
    name: 'The Straw King', title: 'His Majesty of the Unreaped Field', lvl: 12, s: ['strawking', { key: 'n', boss: 1 }], s2: ['strawking', { key: 'lit', lit: 1, boss: 1 }], spd: 64, r: 17, tall: 100, hpM: 8, dM: 1.55, boss: 1, fly: 1, hop: 1, straw: 1, armor: 3, aggro: 175, mass: 9, script: 'strawking', song: 'reel',
    atk: { t: 'melee', rng: 70, wind: .5, cd: 1.5 }, drops: [['barley', 1, 6, 10], ['fiber', 1, 5, 9], ['seed_gourd', 1, 2, 4], ['seed_moonpetal', .7, 1, 2], ['helm_king', .12]], gold: [220, 380],
    glow(a) { const x = a.x + (a.flip ? -4 : 4), y = a.y - 86; if (!a.lit) { View.lights.push([x, y, 46 + Math.sin(G.clock * 9) * 4, 'fire', .8]); return; } View.lights.push([a.x, a.y - 50, 128 + Math.sin(G.clock * 13) * 8, 'fire', 1]); if (rnd() < .6) part(a.x + rnd.range(-26, 26), a.y, 20 + rnd() * 80, rnd.range(-10, 10), 0, 50, .6, rnd.pick(PAL.fire), 2, -50); },
    fell(b) { for (let i = 0; i < 4; i++) later(i * .1, () => strawPuff(b.x + rnd.range(-24, 24), b.y + rnd.range(-12, 12), 26, 190)); sfx('caw', b.x, b.y); if (!b.puppet) for (const q of G.map.actors.slice()) if (q.D && q.D.straw && q.add && !q.puppet && !q.dead) crumble(q); },
    spoils(b) { const id = 'sheaf' + clamp(TIERS.filter(t => t.lvl <= P.lvl + 1).length - 1, 0, 4), first = !knows('strawking'); dropItem(b.x, b.y, { id: 'scarecrow', n: 1 }); if (first) G.stats.fellDay = absDay(); if (!first && rnd() > .4) return; dropItem(b.x, b.y, gearSlot(id, first ? 2 : rnd.int(1, 3)), { shine: 1 }); chat('loot', `${P.name} found The Last Sheaf!`); later(1.8, () => { sfx('chest'); bannerText('The Last Sheaf', first ? 'A war scythe. It fights, and it brings in the harvest' : 'A unique weapon'); }); }
  },
  strawman: { name: 'Strawman', lvl: 11, s: ['strawman'], spd: 58, r: 7, tall: 50, hpM: .85, dM: .9, fly: 1, hop: 1, straw: 1, aggro: 100, atk: { t: 'lunge', rng: 46, wind: .5, cd: 1.8 }, drops: [['fiber', .9, 1, 3], ['barley', .3, 1, 2], ['seed_gourd', .08], ['bone', .15]], gold: [3, 12] },
  strawdoll: { name: 'Scarecrow', lvl: 10, s: ['scarecrow', null], spd: 0, r: 7, tall: 50, hpM: .05, dM: .5, fly: 1, hop: 1, still: 1, toy: 1, straw: 1, aggro: 0, mass: 99, glow(a) { View.lights.push([a.x, a.y - 36, 42, 'fire', .35]); }, atk: { t: 'lunge', rng: 10, wind: .5, cd: 9 }, fell(b, a) { strawPuff(b.x, b.y, 22, 140); sfx('crumble', b.x, b.y, .7); const K = kingHere(); if (!b.quiet && !b.puppet && K && a) { const w = Math.atan2(a.y - b.y, a.x - b.x); for (let i = -1; i < 2; i++) cast(K, 'peck', b.x, b.y, w + i * .7); } } }
});
const crumble = d => { d.quiet = 1; die(d, null); };
/* which soil tiles in reach are ready to come up */
function ripeIn(x, y, r, ang, arc) {
  const L = []; if (G.map !== G.world) return L; for (let j = (y - r) >> 4; j <= (y + r) >> 4; j++) for (let i = (x - r) >> 4; i <= (x + r) >> 4; i++) { const s = G.map.soil.get(tIdx(i, j)); if (!s || !s.c || !cropReady(s.c)) continue; const u = i * 16 + 8 - x, v = j * 16 + 10 - y, d = Math.hypot(u, v / SQ); if (d < r + 5 && (arc >= 6 || d < 14 || Math.abs(angDiff(ang, Math.atan2(v, u))) < arc / 2 + .12)) L.push([i, j, s]); } return L;
}
/* his blade takes in whatever is ripe and leaves it lying for you */
function mow(x, y, r, ang, arc) { const L = ripeIn(x, y, r, ang, arc); for (const [i, j, s] of L) { const id = s.c.id, C = CROPS[id], u = i * 16 + 8, v = j * 16 + 8; if (C.re) s.c.a = C.days - C.re; else { s.c = null; s.f = null; } dropItem(u, v, { id, n: 1 }); burst(u, v, 6, 'leaf', 7, 60); } if (L.length) sfx('harvest', x, y); return L.length; }
/* yours goes in the bag */
function reapArc(ang, r, arc) { let n = 0; for (const [i, j] of ripeIn(P.x, P.y, r, ang, arc)) if (harvestAt(i, j)) n++; return n; }

/* ================= how he fights ================= */
SFX.caw = v => { const f = 500 + Math.random() * 90, n = 1 + (Math.random() < .5); for (let i = 0; i < n; i++) { glide('sawtooth', [[0, f * .9], [.05, f * 1.08], [.3, f * .74]], .12 * v, i * .34, null, [58, 60], [1250, 2.2]); hiss(.2, .04 * v, 'bandpass', 1500, 1000, 1.4, i * .34); } };
const crowOf = (o = {}) => Object.assign({ off: 0, z: 16, spr: 'crow', r: 8, ghost: 1, trail: 'feather' }, o);
Object.assign(FXZ, {
  reapA: z => { slash(z.src, z.ang, z.r + 4, Math.min(6.1, z.arc + .2), 1, z.eff ? 'fire' : 'gold', .28); mow(z.x, z.y, z.r, z.ang, z.arc); sfx('heavy', z.x, z.y); shake(2, z.x, z.y); if (z.eff) for (let i = -2; i < 3; i++) burst(z.x + Math.cos(z.ang + i * .5) * z.r * .8, z.y + Math.sin(z.ang + i * .5) * z.r * .65, 4, 'fire', 5, 50, { up: 70, grav: -20 }); },
  reapB: z => { FXZ.reapA(Object.assign({}, z, { arc: z.arc })); },
  crows: z => { shoot(z.src, z.ang, crowOf({ x: z.x, y: z.y, spd: 350, life: z.len / 350, mult: .8, kb: 110, eff: z.eff || null, trail: z.eff ? 'fire' : 'feather' })); if (rnd() < .5) sfx('caw', z.x + Math.cos(z.ang) * 120, z.y + Math.sin(z.ang) * 120, .6); },
  bale: z => { shoot(z.src, z.ang, { x: z.x + Math.cos(z.ang) * 14, y: z.y + Math.sin(z.ang) * 11, off: 0, z: 11, spr: 'bale', spd: 185, life: 1.5, mult: 1, r: 13, kb: 280, spin: Math.cos(z.ang) < 0 ? -10 : 10, ghost: 1, eff: z.eff || null, trail: z.eff ? 'fire' : 'straw', end: p => strawPuff(p.x, p.y, 14, 100) }); sfx('roll', z.x, z.y); },
  swish: z => { slash({ x: z.x, y: z.y, z: 0 }, z.ang || 0, z.r, 6.1, 1, z.eff ? 'fire' : 'gold', .26); sfx('heavy', z.x, z.y); burst(z.x, z.y, 6, 'straw', 8, 90, { up: 90 }); }
});
Object.assign(MOVE, {
  puff: (m, x, y, n) => { strawPuff(x, y, clamp(n | 0, 1, 60), 150); sfx('crumble', x, y, .6); },
  peck: (m, x, y, a) => { shoot(m, a, crowOf({ x, y, spd: 165, life: 2, home: .55, mult: .55, r: 6, kb: 50 })); sfx('caw', x, y, .6); }
});
/* seconds that do not shrink when he speeds up, so a blow lands exactly when its warning ends */
const beat = (m, s) => s / (m.fast || 1);
function* reapings(m, n) {
  for (let i = 0; i < n && m.tgt; i++) {
    const end = i === n - 1; yield* hunt(m, .5, 64, 1.8); if (!m.tgt) return; const a = m.aim = toT(m), w = (end ? .68 : .48) - (m.lit ? .07 : 0);
    m.an = 'wind'; zone({ shape: 's', x: m.x, y: m.y, ang: a, r: end ? 94 : 80, arc: end ? 3.5 : 2.6, dur: w, src: m, mult: end ? 1.3 : .8, fx: i % 2 ? 'reapA' : 'reapB', kb: 170, eff: m.lit ? 'burn' : 0 }); yield beat(m, w); m.an = 'hit'; m.kx += Math.cos(a) * 60; m.ky += Math.sin(a) * 60; yield beat(m, end ? .45 : .2); m.an = null;
  }
}
function* crowLanes(m, waves) {
  m.an = 'wind'; sfx('caw', m.x, m.y); for (let w = 0; w < waves && m.tgt; w++) {
    const T = m.tgt, a = toT(m) + (w % 2 ? (rnd() < .5 ? 1 : -1) * Math.PI / 2 : 0), c = Math.cos(a), s = Math.sin(a), n = w % 2 ? 4 : 5;
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 48; zone({ shape: 'l', x: T.x - c * 150 - s * o, y: T.y - s * 150 + c * o, ang: a, len: 300, w: 20, dur: .85, src: m, fx: 'crows', eff: m.lit ? 'burn' : 0 }); } yield beat(m, .98);
  } m.an = 'hit'; yield .5; m.an = null; yield .5;
}
function* baleRun(m) {
  for (let k = 0; k < 2 && m.tgt; k++) { const n = (m.lit ? 5 : 3) - k, a = m.aim = toT(m); m.an = 'wind'; for (let i = 0; i < n; i++) zone({ shape: 'l', x: m.x, y: m.y, ang: a + (i - (n - 1) / 2) * .44, len: 250, w: 22, dur: .72, src: m, fx: 'bale', eff: m.lit ? 'burn' : 0 }); yield beat(m, .72); m.an = 'hit'; yield .28; m.an = null; } yield .6;
}
/* He hides among his own scarecrows. The one whose eyes light up is him. Hit the wrong one and it is full of crows. */
function* shellGame(m) {
  const T = m.tgt, n = m.phase > 1 ? 6 : 5, o = rnd() * TAU, L = []; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = o + i / n * TAU + rnd.range(-.12, .12), r = 76 + rnd() * 20 - k * 3, x = T.x + Math.cos(a) * r, y = T.y + Math.sin(a) * r * .82; if (G.map.hits(x, y, 8)) continue; L.push([x, y]); break; }
  if (L.length < 3) return; cry(m, '"Which of us is wearing the crown?"'); m.an = 'wind'; yield .5; cast(m, 'puff', m.x, m.y, 50); const me = rnd.int(0, L.length - 1), D = [];
  m.guise = 1; m.found = 0; m.an = null; L.forEach(([x, y], i) => { cast(m, 'puff', x, y, 14); if (i === me) { m.x = x; m.y = y; return; } const q = spawnMob('strawdoll', x, y, G.map, { plain: 1, add: 1, night: 1 }); setMobLevel(q, m.lvl); q.home = m.home; D.push(q); });
  let t = 0; const lim = m.phase > 1 ? 4.6 : 5.6; while (t < lim && !m.found && m.tgt) { m.kx = m.ky = 0; t += G.dt; yield; }
  const left = D.filter(d => !d.dead);
  if (m.found) { m.guise = 0; cast(m, 'puff', m.x, m.y, 40); left.forEach(crumble); cry(m, '"Rude."'); m.an = 'hit'; m.weakT = G.clock + 2.8; ring(m.x, m.y, 8, 60, .4, '#fff3a8', 4); burst(m.x, m.y, 90, 'gold', 14, 60, { up: 60 }); shake(4, m.x, m.y); sfx('crit', m.x, m.y); yield beat(m, 2.8); m.an = null; return; }
  for (const d of [...left, m]) zone({ shape: 'c', x: d.x, y: d.y, r: 56, dur: .8, src: m, mult: 1.2, fx: 'swish', free: 1, kb: 200, eff: m.lit ? 'burn' : 0 }); sfx('squeak', m.x, m.y); yield beat(m, .8); m.guise = 0; cast(m, 'puff', m.x, m.y, 30); left.forEach(d => { if (!d.dead) crumble(d); }); yield .7;
}
SCRIPT.strawking = function* (m) {
  let was = ''; m.hideT = G.clock + 1e9; while (m.tgt) {
    if (below(m, .66, 1)) { m.an = 'wind'; cry(m, '"Up, my lords."'); yield .7; summon(m, 'strawman', 3, Math.max(4, m.lvl - 3)); for (const q of G.map.actors) if (q.type === 'strawman' && q.add) q.night = 1; m.an = null; m.hideT = G.clock + 5; yield .5; }
    if (below(m, .33, 2)) { m.an = 'wind'; cry(m, '"Then let it all BURN."'); yield .9; m.lit = 1; m.fast = .82; m.enr = 1.12; cast(m, 'puff', m.x, m.y, 40); ringShot(m, 18, 'fire', 115, { eff: 'burn', trail: 'fire', mult: .6 }); shake(5, m.x, m.y); m.an = null; m.hideT = Math.min(m.hideT, G.clock + 7); yield .9; }
    const d = dT(m), W = { reap: d < 140 ? 3.4 : 1.4, crows: 2, bales: m.phase ? 1.8 : .7, leap: d > 80 ? 1.8 : .5 }; if (was) W[was] *= .25; let k = 'reap', s = Object.values(W).reduce((a, b) => a + b, 0) * rnd(); for (const q in W) if ((s -= W[q]) <= 0) { k = q; break; } if (G.clock > m.hideT) { k = 'hide'; m.hideT = G.clock + 19; } was = k in W ? k : '';
    if (k === 'reap') { yield* reapings(m, m.phase ? 4 : 3); yield .95; } else if (k === 'crows') yield* crowLanes(m, m.phase ? 3 : 2); else if (k === 'bales') yield* baleRun(m); else if (k === 'leap') { yield* leapAt(m, 60, .72, 1.45, { h: 90, eff: m.lit ? 'burn' : null }); if (m.lit) ringShot(m, 12, 'fire', 110, { eff: 'burn', trail: 'fire', mult: .5 }); m.an = 'hit'; yield .4; m.an = null; yield .7; } else yield* shellGame(m);
    if (m.lit) m.hp = Math.max(1, m.hp - m.maxHp * .012); yield* hunt(m, .9, 66);
  }
};

/* ================= the scythe in your hands ================= */
Object.assign(SPEC, {
  reap(a) { act(a, .56, { spin: 1, free: .55, n: 0, tick(a, dt, k) { if (k.n < 2 && k.t > .08 + k.n * .2) { k.n++; slash(a, a.aim + k.n * 2.4, 62, 6.1, 1, 'gold', .3); ring(a.x, a.y, 10, 62, .3, '#fff3a8', 2); sfx('heavy', a.x, a.y); let c = 0; eachFoe(a, a.x, a.y, 60, b => { if (hit(a, b, 1.2, { kb: 130, stagger: 1 })) c++; }); if (a !== P) return; if (c) { const h = Math.max(1, Math.round(P.maxHp * .035 * Math.min(5, c))), was = P.hp; P.hp = Math.min(P.maxHp, P.hp + h); if (P.hp > was) { floatText(P.x, P.y - 26, '+' + Math.round(P.hp - was), '#a5e86a', 1); burst(P.x, P.y, 14, 'heal', 8, 40, { grav: -40 }); } } reapArc(0, 60, 6.3); cutPlants(P, 0, 58, 6.3, 20); } } }); },
  flock(a) { act(a, .4, { pose: 'cast' }); sfx('caw', a.x, a.y); burst(a.x, a.y, 14, 'feather', 18, 80, { up: 90 }); for (let i = 0; i < 6; i++) later(i * .05, () => { if (!a.dead) shoot(a, a.aim + (i - 2.5) * .5, crowOf({ spd: 185, life: 3.4, home: 2.6, pierce: 99, peck: 1, mult: .19, r: 8, kb: 20, off: 10 })); }); }
});

/* ================= when he walks ================= */
const Straw = { t: 0, m: null };
function wakeKing(x, y, crown) {
  const m = spawnMob('strawking', x, y, G.world, { night: 1, crown }); setMobLevel(m, clamp(P.lvl + 1, 10, 34)); m.aim = Math.atan2(P.y - y, P.x - x); Straw.m = m; for (let i = 0; i < 5; i++) burst(x, y, 4 + i * 20, 'straw', 16, 130, { up: 150, life: .9 }); ring(x, y, 8, 80, .5, '#fff3a8', 4); shake(7, x, y); sfx('boom', x, y, .6); sfx('caw', x, y); return m;
}
const harvestNight = () => G.day === SEASON_LEN && P.lvl >= 9;
/* what people say on the day, and for a few days after you have dealt with him */
const HARVEST_SAYS = {
  rosamund: 'Harvest night. I have signed a great many treaties and not one of them is with him. Close your shutters.', marta: 'You did leave one row standing for him, I hope? For manners.', odo: 'Hm. Straw burns.', isolde: 'The Watch does not patrol farms tonight. That is policy. The policy is that we are frightened.',
  garrick: 'Quiet tonight. Everyone has gone home to sit under a table. I have tables here, but nobody listens.', anselm: 'I shall ring the bell at eight. Not for prayers. It is more of a head count.', bram: 'He is nine feet of straw and one bad temper. If he hides among the scarecrows, find the one that is looking at you.', wren: 'Not one crow in the wood today. They have all gone to yours.',
  tobin: 'I will be out on the water tonight. He never wades. He has only the one leg to get wet.', hesper: 'Oh, him. We courted, briefly. Terrible dancer. Lovely posture.', pip: 'Thunder will not come out of her stable. She says hit him in the turnip.'
}, KING_FELL = {
  rosamund: 'So you have cut down a king. A vegetable one, but I should still like you where I can see you.', marta: 'Nine years of arrears, and you paid it all in one night.', odo: 'Good scythe. If it nicks, bring it back. It will not nick.', isolde: 'I heard. The lads would like you to sign something. It is for the dog.', garrick: 'First drink is free for anyone who has felled a king. The second is full price. I have a roof to mend.', anselm: 'I said a few words for him. I was not certain where to send them.',
  bram: 'I have taken the boards off my windows. They were my own boards, so that is a saving.', wren: 'The crows came back this morning. They look at me as if I did it.', tobin: 'They say you put him down in his own field. I would have paid to see it. From the boat.', hesper: 'You kept the scythe? He will want it back. They always want it back.', pip: 'Did his head roll? Pip bets it rolled. Pip has two carrots on it rolling.'
};
const gossip = k => fairTalk(k) || (harvestNight() && rnd() < .75 ? HARVEST_SAYS[k] : knows('strawking') && absDay() - (G.stats.fellDay || -9) < 4 && rnd() < .5 ? KING_FELL[k] : null);
function strawTick(dt) {
  if ((Straw.t -= dt) > 0) return; Straw.t = .5; const W = G.world, S = G.stats, K = kingHere();
  if (Straw.m && !W.actors.includes(Straw.m)) { const m = Straw.m; Straw.m = null; if (!m.dead) { for (const q of W.actors.slice()) if (q.D && q.D.straw && q.add && !q.puppet) crumble(q); if (m.crown) { giveItem('strawcrown', 1, { quiet: 1 }); chat('sys', 'Morning. The king is straw again, and his crown is lying in the furrow. You pick it up.'); toast('Straw Crown', ['strawcrown'], 'Left in the furrow'); } } }
  if (!K || !K.guise) for (const q of W.actors.slice()) if (q.type === 'strawdoll' && !q.puppet && !q.dead) crumble(q);
  if (G.map !== W || P.dead || !harvestNight()) return; const today = absDay();
  if (G.time > 17 * 60 && S.crows !== today) { S.crows = today; sfx('caw', P.x, P.y); toast('Harvest night', ['crow'], 'Something will walk your field after dark'); chat('sys', 'Every crow in the valley has gone quiet at once. It is harvest night.'); }
  if (G.time > 20.5 * 60 && S.walked !== today && !K && inFarm(P.x >> 4, P.y >> 4) && !G.sleeping && !UI.modal) for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = 120 + rnd() * 70, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * .8; if (!inFarm(x >> 4, y >> 4) || W.hits(x, y, 12)) continue; S.walked = today; wakeKing(x, y); break; }
}
Object.assign(ACTS, {
  crow: {
    when: () => countItem('strawcrown') > 0 && !kingHere(), label: () => 'Crown the scarecrow',
    fn(p) {
      if (G.time < 20 * 60) { hint('Nothing happens in daylight. Try after eight in the evening.'); sfx('no'); return; }
      UI.ask('Crown the scarecrow?', `It will fit. He will get up. You are level ${P.lvl} and he will be level ${clamp(P.lvl + 1, 10, 34)}, so eat something first. Fire helps.`, [['Crown him', () => {
        if (!countItem('strawcrown') || kingHere() || !G.world.props.includes(p)) return; takeItem('strawcrown', 1); p.act = null; sfx('quest'); for (let i = 0; i < 9; i++) later(i * .16, () => { p.shake = .3; burst(p.x + rnd.range(-30, 30), p.y + rnd.range(-20, 20), 2, 'straw', 5, 40, { up: 120 }); if (i % 3 === 0) sfx('caw', p.x + rnd.range(-90, 90), p.y); }); later(1.55, () => { G.world.remove(p); wakeKing(p.x, p.y, 1); });
      }], ['Not yet', null]]);
    }
  }
});
