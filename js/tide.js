'use strict';
/* The Isle of Knell: its shape, and a sea that really comes in and goes out. The tide keeps to the real clock, so everyone who
   plays together shares it. Every pixel of the island has a height, and water is drawn wherever the sea stands higher. */
T.FLAT = 20; EL[T.FLAT] = 2;
const TIDE = { out: 135, inn: 30, high: 105, ebb: 30, all: 300, lo: .05, hi: .8, ankle: .06, wade: .2, swim: .46 };
const Tide = {
  off: 0, L: TIDE.lo, wet: TIDE.lo, k: 0, left: 99, n: 0, ask: null,
  /* k: 0 out, 1 coming in, 2 in, 3 going out. left: seconds until it changes. n: which tide this is, counted since 1970 */
  at(now = Date.now() / 1000 + Tide.off) {
    const n = Math.floor(now / TIDE.all), t = now - n * TIDE.all, a = TIDE.out, b = a + TIDE.inn, c = b + TIDE.high, k = t < a ? 0 : t < b ? 1 : t < c ? 2 : 3, e = Tide.ask;
    /* somebody asked for it a little early, in the right hat. It stays the longer for it, and by the next one the clock is right again */
    if (e && now >= e.at && now < e.till) { const u = now - e.at, m = e.n * TIDE.all; return e.k === 1 ? u < TIDE.inn ? { n: e.n, k: 1, left: TIDE.inn - u, L: lerp(TIDE.lo, TIDE.hi, smooth(u / TIDE.inn)) } : { n: e.n, k: 2, left: m + c - now, L: TIDE.hi } : u < TIDE.ebb ? { n: e.n, k: 3, left: TIDE.ebb - u, L: lerp(TIDE.hi, TIDE.lo, smooth(u / TIDE.ebb)) } : { n: e.n + 1, k: 0, left: m + TIDE.all + a - now, L: TIDE.lo }; }
    return { n, k, left: [a, b, c, TIDE.all][k] - t, L: k === 0 ? TIDE.lo : k === 2 ? TIDE.hi : k === 1 ? lerp(TIDE.lo, TIDE.hi, smooth((t - a) / TIDE.inn)) : lerp(TIDE.hi, TIDE.lo, smooth((t - c) / TIDE.ebb)) };
  },
  /* can it be told now, and if not, why not? all: any time will do, and not only the last minute */
  hears(all) { const now = Date.now() / 1000 + Tide.off, q = Tide.at(now), e = Tide.ask; return q.k & 1 ? 'moving' : e && now >= e.at && now < e.till ? 'told' : q.left > 60 && !all ? 'early' : null; },
  tell(all) { const why = Tide.hears(all); if (why) return why; const now = Date.now() / 1000 + Tide.off, q = Tide.at(now), k = q.k ? 3 : 1; Tide.ask = { at: now, n: q.n, k, till: q.n * TIDE.all + (k === 1 ? TIDE.out + TIDE.inn : TIDE.all) }; return null; },
  set(dt) { const q = Tide.at(), was = Tide.k; Tide.n = q.n; Tide.k = q.k; Tide.left = q.left; Tide.L = q.L; Tide.wet = q.L > Tide.wet ? q.L : Math.max(q.L, Tide.wet - dt * .012); return was !== q.k; },
  /* how deep the water is on a spot: 0 is dry land */
  depth(px, py, m = G.map) { if (!m || !m.hc) return 0; const t = m.tile(px >> 4, py >> 4); return t === T.PLANK || HIGH[t] ? 0 : Math.max(0, Tide.L - landH(m, px, py)); }
};

/* ---- the lie of the land, in tiles ---- */
const ISLE = {
  w: 112, h: 96, pier: [56.5, 88.6], boat: [61.4, 89.4], bank: [35, 43], light: [31.5, 62.6], hull: [47, 71.4], hut: [61.6, 66.6], nave: { x0: 52, y0: 9, x1: 72, y1: 21 }, wreck: [88.5, 45], stacks: [17, 40], whale: [74, 40],
  way: [[57, 62], [58.5, 57], [55, 51], [57, 45], [62, 40], [64.5, 34], [62, 29]],
  creeks: [[[20, 55], [31, 53.5], [42, 50], [50, 47.5], [58, 48.5], [67, 45], [77, 50], [88, 54], [100, 52]], [[41, 25], [45, 32], [47, 40], [50, 47.5]], [[96, 34], [84, 36], [74, 45], [67, 45]]],
  beds: [[74, 57.6], [77.4, 57.6], [80.8, 57.6], [84.2, 57.6], [74, 60.8], [77.4, 60.8], [80.8, 60.8], [84.2, 60.8]]
};
const ellD = (x, y, cx, cy, a, b) => { const dx = x - cx, dy = y - cy, k = Math.hypot(dx / a, dy / b) || 1e-6, g = Math.hypot(dx / (a * a), dy / (b * b)) || 1e-6; return k * (1 - k) / g; };
const pathD = (L, x, y) => { let b = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], vx = bx - ax, vy = by - ay, t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); b = Math.min(b, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return b; };
/* nothing the sea made is round or straight, so bend the whole island before measuring it */
const bend = (x, y) => [x + (fbm(x * .085 + 31, y * .085 + 5, 3) - .5) * 11 + (fbm(x * .3, y * .3 + 90, 2) - .5) * 2.4, y + (fbm(x * .085 + 77, y * .085 + 61, 3) - .5) * 9 + (fbm(x * .3 + 40, y * .3, 2) - .5) * 2];
const mainLand = (x, y) => Math.max(ellD(x, y, 54, 71.5, 33, 10.6), ellD(x, y, 31, 64.6, 9.5, 8.6), ellD(x, y, 82, 68.6, 11, 7.4), ellD(x, y, 49, 74.6, 12, 8));
const abbeyLand = (x, y) => ellD(x, y, 62, 17, 19, 11);
const inNave = (x, y, p = 0) => x >= ISLE.nave.x0 - p && x < ISLE.nave.x1 + p && y >= ISLE.nave.y0 - p && y < ISLE.nave.y1 + p, onStair = (x, y) => Math.abs(x - 62) < 3 && y >= 21 && y < 30;
/* height of the ground: 0.05 is the low tide line, 0.8 the high one */
function knellH(X, Y) {
  if (inNave(X, Y)) return .74; if (onStair(X, Y)) return clamp(1 - (Y - 22) * .085, .3, .9);
  const [x, y] = bend(X, Y), da = abbeyLand(x, y); if (da > 0) return 1.2; let h = .52 + mainLand(x, y) * .15;
  const df = ellD(x, y, 58, 43, 38, 20.5), n = fbm(x * .07 + 20, y * .07 + 4, 3) - .5; let f = .17 + n * .66 + Math.sin(y * .8 + fbm(x * .05, y * .05, 2) * 7 + x * .04) * .06;
  for (const c of ISLE.creeks) { const d = pathD(c, x, y) / (1 + .5 * Math.sin(x * .31 + y * .17)); if (d < 5) f = Math.min(f, -.14 + d * d * .07); }
  f = lerp(-1.1, Math.min(f, .42), smooth(clamp((df + 1) / 5, 0, 1))); h = Math.max(h, f, -1.5); if (da > -4) h = Math.max(h, .2 + da * .17);
  const u = pathD(ISLE.way, X, Y) + (vnoise(X * .5, Y * .5) - .5) * .8; if (u < 4) h = Math.max(h, .335 - Math.max(0, u - .8) ** 2 * .1);
  const [bx, by] = ISLE.bank, b = ellD(x, y, bx, by, 8.4, 6.4), [kx, ky] = ISLE.wreck, k = ellD(x, y, kx, ky, 8, 5.2), [sx, sy] = ISLE.stacks, s = ellD(x, y, sx, sy, 6, 7.4); h = Math.max(h, .735 + Math.min(0, b) * .14, .6 + Math.min(0, k) * .12, .64 + Math.min(0, s) * .2);
  if (dist(X, Y, bx, by) < 6.4) h = Math.max(h, .72);
  let e = 0; for (const [gx, gy] of ISLE.beds) e = Math.max(e, 1 - Math.max(0, Math.max(Math.abs(X - gx) - 1.6, Math.abs(Y - gy) - 1.3)) / 1.6); return e > 0 ? lerp(h, .4, smooth(clamp(e, 0, 1))) : h;
}
/* the ground height at any pixel, from a grid of samples four pixels apart */
function landH(m, px, py) { const W = m.w * 4 + 1, x = clamp(px / 4, 0, W - 1.001), y = clamp(py / 4, 0, m.h * 4 - .001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, H = m.hc, a = j * W + i; return (H[a] * (1 - u) + H[a + 1] * u) * (1 - v) + (H[a + W] * (1 - u) + H[a + W + 1] * u) * v; }

const RIPPLE = (() => { const N = 128, f = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x / N * TAU, b = y / N * TAU; f[y * N + x] = Math.sin(b * 13 + Math.sin(a * 2 + b) * 1.7 + Math.sin(a * 5 - b * 2) * .7) * .7 + (hash2(x, y, 31) - .5) * .5; } return f; })();
Object.assign(GROUND, {
  flat: ramp('#665f52', '#7f7461', '#988b72', '#b0a286', '#c6ba9b'), weedy: ramp('#454c39', '#596043', '#707552', '#8a8c64', '#a5a47c'), damp: ramp('#9a8968', '#ae9c79', '#c1b08c', '#d2c3a0', '#e1d5b6'), bed: ramp('#3a4548', '#4a5653', '#5b685f', '#6f7b6c', '#858e79'), shell: ramp('#bda985', '#cfbd98', '#dfd0ad', '#ece1c4', '#f7f0dc'), slate: ramp('#383d4c', '#484e5f', '#5d6475', '#777e8c', '#989ea6'), scree: ramp('#4b4f58', '#5c606a', '#70747c', '#888b90', '#a4a6a6'),
  marram: { spring: ramp('#41694a', '#517d50', '#659158', '#7fa766', '#9fbe7b'), summer: ramp('#46683f', '#597d47', '#6f9250', '#8ba760', '#abbd77'), autumn: ramp('#776c3e', '#8f8347', '#a79a54', '#beb267', '#d3c982'), winter: ramp('#a5b6cd', '#bccbdd', '#d2dfeb', '#e5eef5', '#f8fcff') }
});
/* called by the ground painter: which colours to use here, and the height of every pixel for the sea to run over */
function shorePals(map, pals) { const G = GROUND; pals[T.GRASS] = G.marram[map.season]; pals[T.SAND] = G.shell; pals[T.FLAT] = G.flat; pals[T.DGRASS] = G.dgrass[map.season]; }
const seaByte = h => h > -.25 ? 40 + (h + .25) * 135 : 40 + (h + .25) * 32;
function shoreHeights(map, cx, cy, tt, W, M) {
  const S = CPX, MW = map.w * 16; if (!map.hp) map.hp = new Uint8Array(MW * map.h * 16).fill(255);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const px = cx * S + x, py = cy * S + y; if (px >= MW || py >= map.h * 16) continue; const i = (y + M) * W + x + M, t = tt[i]; let v;
    if (HIGH[t] || t === T.PLANK || tt[i - W] === T.PLANK || tt[i - 2 * W] === T.PLANK || tt[i - 3 * W] === T.PLANK || tt[i - 4 * W] === T.PLANK) v = 255;
    else { let h = landH(map, px, py); if (t === T.SLAB) { const a = px & 15, b = py & 15; h += a === 15 || b === 15 ? -.03 : (hash2(px >> 4, py >> 4, 9) - .5) * .034; } else h += RIPPLE[(py & 127) * 128 + (px & 127)] * (t === T.FLAT ? .02 : t === T.SAND ? .011 : .008); v = clamp(Math.round(seaByte(h)), 0, 254); }
    map.hp[py * MW + px] = v;
  }
  Sea.t = -9;
}
function shoreColour(map, t, px, py, n, hs) {
  const h = landH(map, px, py), rp = RIPPLE[(py & 127) * 128 + (px & 127)], by = BAYER[(py & 3) * 4 + (px & 3)];
  /* clean sand above the tide line, then the line itself, then sand that never quite dries */
  if (t === T.SAND) { const e = h + rp * .02 + (n - .5) * .06; if (Math.abs(e - .815) < .011 && vnoise(px * .4, py * .4) > .42) return GROUND.weedy[hs > .6 ? 0 : hs > .3 ? 1 : 2]; const dry = clamp((e - .56) / .3 + by * .3, 0, 1), v = .28 + n * .5 + Math.sin((px * .25 + py * .9) * .32 + vnoise(px * .05, py * .05) * 9) * .07; return dry > .72 ? GROUND.shell[clamp(Math.floor(v * 5 + by * .5), 0, 4)] : dry > .3 ? GROUND.damp[clamp(Math.floor((v + rp * .04) * 5 + by * .5), 0, 4)] : GROUND.flat[clamp(Math.floor((v + .16 + rp * .06) * 5 + by * .5), 0, 4)]; }
  const g = fbm(px * .02 + 7, py * .02 + 3, 3); let P = h < -.3 ? GROUND.bed : GROUND.flat, v = .16 + clamp(h, -.3, .7) * .5 + n * .3 + rp * .075;
  if (g > .56 && h < .5 && vnoise(px * .13, py * .13 + 60) > .42) { P = GROUND.weedy; v += .05; } if (hs > .992) v += .3; return P[clamp(Math.floor(v * 5 + by * .5), 0, 4)];
}
/* things the sea leaves lying about */
const SHORE_STAMPS = {
  worm(p, v) { for (let i = 0; i < 3; i++) p.ell(-1 + i * 1.2, -1 - (i % 2), 1.4, 1.1, GROUND.flat, { hi: .9 }); p.dot(4, -1, GROUND.flat[0]).dot(5, -1, GROUND.flat[0]); if (v % 2) p.dot(-5, -3, GROUND.flat[0]); },
  kelp(p, v) { const C = v % 3 ? ramp('#2b2c1c', '#474326', '#665c30', '#857740', '#a59858') : R.bog; for (let i = 0; i < 3 + v % 2; i++) { const a = -2.6 + i * .7 + v * .3; p.cap(0, -3, Math.cos(a) * 6, -3 + Math.sin(a) * 3.4, 1.4, .7, C); } if (v % 2) p.dot(3, -5, C[4]).dot(-3, -3, C[4]); },
  star(p, v) { const C = v % 2 ? R.orange : R.pink; for (let i = 0; i < 5; i++) { const a = -1.57 + i * 1.2566 + v; p.cap(0, -3, Math.cos(a) * 4, -3 + Math.sin(a) * 3, 1.3, .6, C, { b: .05 }); } },
  cockle(p, v) { for (let i = 0; i < 2 + v % 3; i++) { const x = -4 + i * 3 + v % 2, y = -2 - (i * 5 + v) % 5; p.ell(x, y, 1.5, 1.2, [R.cream, R.pink, R.white][(i + v) % 3], { b: .1 }); p.dot(x, y + 1, GROUND.flat[0]); } },
  stones(p, v) { for (let i = 0; i < 2 + v % 2; i++) { const x = -3 + i * 3.6, y = -2 - (i * 5 + v) % 3; p.ell(x, y, 2.3, 1.7, GROUND.slate); } }
};
const flatStamp = (h, h2) => h < .05 ? 'worm' : h < .08 ? 'kelp' : h < .1 ? 'cockle' : h < .113 ? 'star' : h < .14 ? 'stones' : null;

/* ---- the sea itself: painted over the ground nine times a second ---- */
const Sea = { t: -9, x: 0, y: 0, w: 0, h: 0, c: null, tex: null, lut: null };
function seaTables() {
  /* water texture: the same swell as the valley's rivers, kept as five brightness steps */
  Sea.tex = []; for (let f = 0; f < 8; f++) { const a = new Uint8Array(4096), q = f / 8 * TAU; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const s = x / 64 * TAU, b = y / 64 * TAU, v = Math.sin(s * 2 + Math.sin(b * 3 + q) * 1.4 + q) + Math.sin(b * 4 + Math.sin(s * 2 - q) * 1.7) * .8 + Math.sin(s * 5 + b * 3 - q) * .4; a[y * 64 + x] = v > 1.76 ? 4 : v > 1.2 ? 3 : v < -1.1 ? 0 : v < .1 ? 1 : 2; } Sea.tex.push(a); }
  const stop = [[1, [186, 222, 220], .2], [5, [142, 200, 206], .34], [13, [98, 172, 194], .5], [27, [66, 140, 178], .66], [45, [48, 110, 160], .8], [62, [38, 88, 142], .9], [84, [30, 70, 124], .96], [120, [24, 56, 106], 1], [260, [19, 45, 90], 1]], edge = [1, 3, 6, 10, 15, 21, 28, 37, 48, 61, 76, 96, 130, 256];
  Sea.lut = new Uint32Array(256 * 5); for (let d = 0; d < 256; d++) { let b = 0; while (b < edge.length - 2 && d >= edge[b + 1]) b++; const m = (edge[b] + Math.min(edge[b + 1], 200)) / 2; let i = 0; while (i < stop.length - 2 && m > stop[i + 1][0]) i++; const A = stop[i], B = stop[i + 1], t = clamp((m - A[0]) / (B[0] - A[0]), 0, 1); for (let k = 0; k < 5; k++) { let c = A[1].map((q, j) => lerp(q, B[1][j], t)), al = lerp(A[2], B[2], t); const s = [.86, .95, 1, 1.13, 1.3][k]; c = c.map(q => Math.min(255, q * s)); if (k > 2) { al = Math.min(1, al + (k - 2) * .1); if (k === 4) c = c.map(q => lerp(q, 232, .28)); } Sea.lut[d * 5 + k] = (Math.round(al * 255) << 24 | (c[2] | 0) << 16 | (c[1] | 0) << 8 | c[0] | 0) >>> 0; } }
}
const rgba32 = (r, g, b, a) => (Math.round(a * 255) << 24 | b << 16 | g << 8 | r) >>> 0;
const GSH = Array.from({ length: 64 }, (_, i) => Math.round(Math.sin(i / 64 * TAU) * 15 + Math.sin(i / 32 * TAU + 1) * 7 + Math.sin(i / 12.8 * TAU + 2) * 3));
const FOAM = [rgba32(222, 242, 240, .5), rgba32(236, 248, 246, .72), rgba32(246, 252, 250, .86), rgba32(255, 255, 255, .95), rgba32(255, 255, 255, 1)], FOAM2 = [rgba32(206, 234, 236, .22), rgba32(214, 238, 240, .34), rgba32(222, 242, 242, .46), rgba32(236, 248, 248, .6), rgba32(250, 254, 254, .8)];
const GLINT = (() => { const a = new Uint8Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const s = x / 64 * TAU, b = y / 64 * TAU, v = Math.sin(s * 2 + Math.sin(b * 3) * 1.6) + Math.sin(b * 3 + Math.sin(s * 2 + 1) * 1.9) + Math.sin(s * 5 - b * 4 + 2) * .7; a[y * 64 + x] = v > .5 ? 2 : v > -.5 ? 1 : 0; } return a; })();
function paintSea(m) {
  const w = Sea.w, h = Sea.h, hp = m.hp, MW = m.w * 16, MH = m.h * 16, D = Sea.D, out = Sea.px, lut = Sea.lut, C = G.clock, tex = Sea.tex[Math.floor(C * 4.5) & 7], LB = seaByte(Tide.L), WB = seaByte(Tide.wet) + 5, sw = Sea.sw || (Sea.sw = new Float32Array(128)); for (let i = 0; i < 128; i++) sw[i] = Math.sin(i / 128 * TAU - C * 1.25) * 1.9 + Math.sin(i / 64 * TAU + C * .7) * .8;
  for (let y = 0; y < h; y++) { const wy = Sea.y + y; let i = y * w; if (wy < 0 || wy >= MH) { D.fill(220, i, i + w); continue; } const row = wy * MW, sy = (wy >> 1) + (vnoise(wy * .02, 4) * 60 | 0); for (let x = 0; x < w; x++, i++) { const wx = Sea.x + x; if (wx < 0 || wx >= MW) { D[i] = 220; continue; } const v = hp[row + wx]; D[i] = v === 255 ? -999 : LB - v + sw[(sy + (wx >> 2)) & 127]; } }
  for (let y = 0; y < h; y++) {
    const wy = Sea.y + y, by = (wy & 3) * 4, gy = ((wy + C * 9 >> 3) & 63) * 64, sx = Math.round(vnoise(wy * .013, 9) * 70 + C * 2.2); let i = y * w; for (let x = 0; x < w; x++, i++) {
      const d = D[i]; if (d < 1) { out[i] = d < -900 || LB + d > 999 ? 0 : (d > LB - WB ? 0x4a302a22 : 0); if (d < -900) continue; const wetd = d - LB + WB; out[i] = wetd > 0 ? (wetd > 5 || (x + wy) & 1 ? 0x46302a24 : 0x22302a24) : 0; continue; }
      const wx = Sea.x + x; let k = tex[((wy + (GSH[(wx >> 4) & 63])) & 63) * 64 + ((wx + sx) & 63)]; if (k > 2) { const q = GLINT[gy + ((wx + sx >> 3) & 63)]; if (q < 2 && k === 4) k = q ? 3 : 2; else if (!q) k = 2; }
      if (d < 26 || D[i - w] < -900 || D[i + w] < -900 || D[i - 1] < -900 || D[i + 1] < -900) {
        if (D[i - 1] < 1 || D[i + 1] < 1 || D[i - w] < 1 || D[i + w] < 1) { out[i] = FOAM[k]; continue; } if ((D[i - 2] < 1 || D[i + 2] < 1 || D[i - 2 * w] < 1 || D[i + 2 * w] < 1) && ((x + wy) & 1 || k > 1)) { out[i] = FOAM2[k]; continue; }
      }
      let q = d + BAYER[by + (wx & 3)] * (d < 20 ? 5 : 14) | 0; q = q < 1 ? 1 : q > 255 ? 255 : q; out[i] = lut[q * 5 + k];
    }
  }
  Sea.g.putImageData(Sea.im, 0, 0);
}
function drawSea(g, m, X, Y, vw, vh) {
  const PAD = 24, W = vw + PAD * 2, H = vh + PAD * 2; if (!Sea.lut) seaTables(); if (Sea.w !== W || Sea.h !== H) { Sea.w = W; Sea.h = H; Sea.c = mkCanvas(W, H); Sea.g = Sea.c.getContext('2d'); Sea.im = Sea.g.createImageData(W, H); Sea.px = new Uint32Array(Sea.im.data.buffer); Sea.D = new Float32Array(W * H); Sea.t = -9; }
  if (Sea.m !== m || G.clock - Sea.t > .11 || G.clock < Sea.t || X < Sea.x || Y < Sea.y || X + vw > Sea.x + W || Y + vh > Sea.y + H) { Sea.m = m; Sea.t = G.clock; Sea.x = X - PAD; Sea.y = Y - PAD; paintSea(m); }
  g.drawImage(Sea.c, Sea.x - X, Sea.y - Y);
}
/* how much of something standing in the water is out of sight below it, in pixels */
const sunkPx = (d, cap = 18) => d < .03 ? 0 : Math.min(cap, Math.round(2 + d * 34));
/* deep enough to swim; and how much slower water makes you. Creatures of the sea do not mind it */
const swims = a => (a.dp || 0) > TIDE.swim && !(a.D && a.D.sea);
const wetK = a => { const d = a.dp || 0; if (d < TIDE.ankle || a.fly || a.D && a.D.sea) return 1; const w = a === P && P.wader; return d < TIDE.wade ? w ? 1 : .9 : d < TIDE.swim ? w ? .94 : .64 : w ? .6 : .48; };
/* someone standing in the sea: whatever is under the surface is hidden, and the surface closes round them */
function inWater(g, a, draw) {
  const cut = a.z > 3 ? 0 : a.z < -2 ? Math.max(3, sunkPx(a.dp || 0, 6)) : sunkPx(a.dp || 0, a.D && a.D.sea ? a.D.sea : 18); if (!cut) return draw(g, a); const x = a.x - View.cx, y = Math.round(a.y - View.cy) - cut, z = a.z, s = swims(a);
  if (s && !reduceMotion) a.z = (z || 0) + Math.round(Math.sin(G.clock * 2.8 + (a.seed || 0)) * .9); g.save(); g.beginPath(); g.rect(-10, y - 400, View.vw + 20, 400); g.clip(); draw(g, a); g.restore(); a.z = z; if (!(a.D && a.D.hush)) ripple(g, x, y, (a.r || 6) * (a.boss ? 1.2 : 1) + 2, a.seed || 0, a.moving > 0);
}
/* the same for things: hide what is under, and draw a line of foam where the water meets them */
const WLINE = new WeakMap();
function foamRuns(s, row) {
  let M = WLINE.get(s); if (M) return M[row] || []; const W = s.width, d = s.getContext('2d').getImageData(0, 0, W, s.height).data; M = [];
  for (let y = 0; y < s.height; y++) { const L = []; for (let x = 0, a = -1; x <= W; x++) { const on = x < W && d[(y * W + x) * 4 + 3] > 120; if (on && a < 0) a = x; else if (!on && a >= 0) { if (L.length && a - L[L.length - 1][1] < 5) L[L.length - 1][1] = x; else L.push([a, x]); a = -1; } } M.push(L); } WLINE.set(s, M); return M[row] || [];
}
function wetProp(g, p, s, x, y) {
  const d = Tide.L - p.hh, X = Math.round(x) - s.ax, Y = Math.round(y) - s.ay; if (p.float) { if (d < .05) return false; g.drawImage(s, X, Y + (reduceMotion ? 0 : Math.round(Math.sin(G.clock * 1.6 + p.x * .3) * 1.3))); g.globalAlpha = 1; return true; }
  if (p.dry || !(d > .03)) return false; const row = s.ay - sunkPx(d, 999); if (row < 2) { g.globalAlpha = 1; return true; } g.drawImage(s, 0, 0, s.width, row, X, Y, s.width, row); const w = reduceMotion ? 0 : Math.round(Math.sin(G.clock * 2.6 + p.x) * .5 + .5); g.fillStyle = '#e8f7fa';
  for (const [a, b] of foamRuns(s, row - 1)) { g.globalAlpha = .8; g.fillRect(X + a - 1 - w, Y + row, b - a + 2 + w * 2, 1); g.globalAlpha = .32; g.fillRect(X + a - 4 + w, Y + row + 2, b - a + 8 - w * 2, 1); } g.globalAlpha = 1; return true;
}
function ripple(g, x, y, r, seed = 0, wake) { const u = reduceMotion ? .5 : (G.clock * .8 + seed * .37) % 1; g.globalAlpha = .55; g.fillStyle = '#e6f6fa'; pxRing(g, x, y, r, r * .42, 1); g.globalAlpha = (1 - u) * (wake ? .5 : .26); pxRing(g, x, y, r + 2 + u * (wake ? 11 : 6), (r + 2 + u * (wake ? 11 : 6)) * .44, 1); g.globalAlpha = 1; }

/* ---- drawing up the island ---- */
function genIsle(season) {
  const W = ISLE.w, H = ISLE.h, m = new GameMap('isle', W, H), idx = k => REGK.indexOf(k), r = RNG(1441); m.isle = 1; m.season = season || SEASONS[G.season] || 'spring';
  const HC = m.hc = new Float32Array((W * 4 + 1) * (H * 4 + 1)); for (let j = 0; j <= H * 4; j++) for (let i = 0; i <= W * 4; i++) HC[j * (W * 4 + 1) + i] = knellH(i / 4, j / 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = x + .5, b = y + .5, [u, v] = bend(a, b), h = knellH(a, b), dl = mainLand(u, v), da = abbeyLand(u, v), ck = Math.min(...ISLE.creeks.map(c => pathD(c, u, v))); let t, k = 'isle';
    if (inNave(a, b) || onStair(a, b)) { t = T.SLAB; k = 'abbey'; }
    else if (da > 0) { k = 'abbey'; t = da < 1.5 ? T.ROCK : T.DGRASS; }
    else if (h < -.3) t = T.DEEP; else if (h < -.045 && (ck > 3.4 || ellD(u, v, 58, 43, 38, 20.5) < 1.4)) t = T.WATER; else if (dl > -3.4 && b > 57 || dl > -.4) t = h < .9 ? T.SAND : T.GRASS; else { t = h > .56 ? T.SAND : T.FLAT; if (dl < -.4) k = 'flats'; }
    if (dist(a, b, ...ISLE.bank) < 9) k = 'bank'; if (dist(a, b, ...ISLE.wreck) < 8) k = 'wreck'; if (dist(a, b, ...ISLE.stacks) < 8) k = 'stacks'; if (b < 60 && t === T.WATER) k = 'flats';
    m.t[y * W + x] = t; m.reg[y * W + x] = idx(k);
  }
  /* cliffs where the headland meets the open sea */
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = bend(x + .5, y + .5), d = mainLand(u, v); if ((x < 27 && y < 74 || x > 88) && d > .4 && d < 2.6) m.set(x, y, T.ROCK); }
  for (const [x, y, q] of [[13, 37, 1.7], [18, 34.6, 1.3], [21, 41.4, 1.5], [15.4, 44, 1.9], [11, 41, 1.1], [23, 37.4, 1], [30, 49.6, 1.1], [92, 58, 1.2], [96, 47, 1.4], [44, 29, 1.2], [81, 27.6, 1.5], [78, 33, 1]]) for (let j = Math.floor(y - q); j <= y + q; j++) for (let i = Math.floor(x - q); i <= x + q; i++) if (dist(i + .5, j + .5, x, y) < q) m.set(i, j, T.ROCK);
  /* the abbey's walls, as much of them as is left */
  const N = ISLE.nave, wall = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.set(x, y, T.WALL); }; wall(N.x0 - 1, N.y0 - 2, N.x1, N.y0 - 1); wall(N.x0 - 1, N.y0, N.x0 - 1, N.y0 + 3); wall(N.x1, N.y0, N.x1, N.y0 + 2); wall(N.x0 - 1, N.y0 + 8, N.x0 - 1, N.y1); wall(N.x1, N.y0 + 7, N.x1, N.y1); wall(N.x0, N.y1, N.x0 + 5, N.y1); wall(N.x1 - 6, N.y1, N.x1 - 1, N.y1);
  /* tracks and the jetty */
  const track = (L, q) => { for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], n = Math.ceil(dist(ax, ay, bx, by) * 3); for (let s = 0; s <= n; s++) { const x = lerp(ax, bx, s / n) + (vnoise(s * .13 + i * 9, 2) - .5) * 1.6, y = lerp(ay, by, s / n) + (vnoise(s * .13, 7 + i * 5) - .5) * 1.4; for (let j = Math.floor(y - q); j <= y + q; j++) for (let k = Math.floor(x - q); k <= x + q; k++) if (dist(k + .5, j + .5, x, y) <= q && m.tile(k, j) === T.GRASS) m.set(k, j, T.DIRT); } } };
  track([[56.5, 82], [56.5, 73], [57, 62]], 1.1); track([[56, 72.6], [46, 73], [38, 69], [32, 65.4]], .95); track([[57, 71], [66, 68], [76, 65], [80, 62]], .95); for (let y = 78; y < 90; y++) for (let x = 55; x < 58; x++) if (m.tile(x, y) !== T.GRASS && m.tile(x, y) !== T.DIRT || y > 81) m.set(x, y, T.PLANK); for (let y = 88; y < 91; y++) for (let x = 52; x < 61; x++) m.set(x, y, T.PLANK);
  return m;
}
