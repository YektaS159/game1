'use strict';
/* Particles, floating text, telegraph zones, lights, slashes and projectiles' sprites. */
const FX = { p: [], text: [], rings: [], slashes: [], bolts: [], shake: 0, stop: 0, flash: 0, flashC: '#fff' };
function part(x, y, z, vx, vy, vz, life, col, size = 1, grav = 260, o) { if (FX.p.length > 900) FX.p.splice(0, 60); const p = { x, y, z, vx, vy, vz, life, max: life, col, size, grav, fade: 0, glow: 0 }; if (o) Object.assign(p, o); FX.p.push(p); return p; }
const PAL = { blood: ['#be2c35', '#84182c', '#e5543e'], goo: ['#5cc45a', '#a5e86a', '#2f8a4e'], bone: ['#e4d9b5', '#c2b190', '#faf5dc'], wood: ['#a87440', '#7d4f2b', '#cf9f62'], leaf: ['#6cad45', '#358040', '#b7d75e'], stone: ['#a2a5aa', '#787986', '#cdd0cb'], fire: ['#f07a24', '#fbc13c', '#fff6b0', '#c9371f'], ice: ['#b5e6ee', '#74bddb', '#f2ffff'], gold: ['#f4ca4b', '#fff3a8', '#d4932c'], dust: ['#d7c4a0', '#bfa983', '#e8dcc0'], water: ['#86c4e6', '#5193cf', '#e6f6ff'], purple: ['#ab70cf', '#7746a6', '#dfacf0'], ink: ['#343044', '#4e4a62'], soul: ['#b5e6ee', '#ffffff', '#74bddb'], heal: ['#a5e86a', '#e8ffb0'], ash: ['#524850', '#665a60'], snow: ['#ffffff', '#d6e5f1'], spark: ['#ffffff', '#fff6b0', '#fbc13c'], straw: ['#d6ad50', '#ad8236', '#f0d582', '#7d5729'], feather: ['#343044', '#201c2b', '#4e4a62'] };
function burst(x, y, z, pal, n, sp = 70, o = {}) { const P0 = PAL[pal] || PAL.dust; for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = sp * (.35 + rnd() * .75); part(x, y, z, Math.cos(a) * s, Math.sin(a) * s * .7, (o.up ?? 60) * (.4 + rnd()), (o.life || .5) * (.6 + rnd() * .7), rnd.pick(P0), rnd() < (o.big || .3) ? 2 : 1, o.grav ?? 260, o); } }
function spray(x, y, z, ang, spread, pal, n, sp, o = {}) { const P0 = PAL[pal]; for (let i = 0; i < n; i++) { const a = ang + (rnd() - .5) * spread, s = sp * (.4 + rnd() * .8); part(x, y, z, Math.cos(a) * s, Math.sin(a) * s, (o.up ?? 50) * rnd(), (o.life || .4) * (.6 + rnd() * .7), rnd.pick(P0), rnd() < .3 ? 2 : 1, o.grav ?? 200, o); } }
function ring(x, y, r0, r1, dur, col, w = 2) { FX.rings.push({ x, y, r0, r1, t: 0, dur, col, w }); }
function floatText(x, y, s, col = '#fff', size = 1, o = {}) { if (FX.text.length > 60) FX.text.shift(); FX.text.push(Object.assign({ x: x + (rnd() - .5) * 8, y, s: String(s), col, size, t: 0, dur: .9, vy: -34 }, o)); }
const shake = (v, x, y) => { if (x != null) { const d = dist(x, y, G.cam.x, G.cam.y); v *= clamp(1.4 - d / 260, 0, 1); } FX.shake = Math.min(9, Math.max(FX.shake, v)); };
const hitstop = v => { FX.stop = Math.max(FX.stop, v); };
function slash(a, ang, R0, arc, dir, col, dur = .2) { FX.slashes.push({ a, ang, R: Math.round(R0), arc: Math.round(arc * 10) / 10, dir, col, t: 0, dur, x: a.x, y: a.y - 9 }); }
function lightning(x1, y1, x2, y2, col = '#fff6b0') { const pts = [[x1, y1]], n = Math.max(3, dist(x1, y1, x2, y2) / 9 | 0); for (let i = 1; i < n; i++) pts.push([lerp(x1, x2, i / n) + (rnd() - .5) * 10, lerp(y1, y2, i / n) + (rnd() - .5) * 10]); pts.push([x2, y2]); FX.bolts.push({ pts, t: 0, dur: .22, col }); }

function updateFX(dt) {
  const A = FX.p; let j = 0;
  for (let i = 0; i < A.length; i++) {
    const p = A[i]; p.life -= dt; if (p.life <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.grav * dt;
    if (p.z < 0 && p.grav > 0) { p.z = 0; p.vz *= -.35; p.vx *= .6; p.vy *= .6; } if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } A[j++] = p;
  } A.length = j;
  for (const L of [FX.text, FX.rings, FX.slashes, FX.bolts]) { let k = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; o.t += dt; if (o.t < o.dur) L[k++] = o; } L.length = k; }
  for (const t of FX.text) { t.y += t.vy * dt; t.vy *= 1 - 2.4 * dt; }
  FX.shake = Math.max(0, FX.shake - dt * 22); FX.flash = Math.max(0, FX.flash - dt * 2.4);
}

/* crescent sweep, prerendered pointing along +x */
const slashCache = new Map();
const SLASHC = { white: ['#ffffff', '#dfe9f5', '#9fb0d8'], fire: ['#fff6b0', '#fbc13c', '#e8601c'], ice: ['#ffffff', '#b5e6ee', '#5fa6d8'], leaf: ['#f4ffc8', '#a5e86a', '#3a8543'], purple: ['#ffffff', '#dfacf0', '#7746a6'], red: ['#ffe0d0', '#f7915e', '#be2c35'], orange: ['#fff3a8', '#f8a63a', '#a0421a'], teal: ['#e0fff0', '#5dbb95', '#1b5a5e'], gold: ['#ffffff', '#fff3a8', '#d4932c'] };
function slashFrame(R0, arc, f, col) {
  const k = R0 + '|' + arc + '|' + f + '|' + col; let c = slashCache.get(k); if (c) return c;
  const S = R0 * 2 + 4, p = new Px(S, S), C = (SLASHC[col] || SLASHC.white).map(u32), h0 = -arc / 2, head = lerp(-arc / 2, arc / 2, Math.min(1, (f + 1) / 3)), tail = lerp(-arc / 2, arc / 2, Math.max(0, (f - 1.4) / 3.4));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x + .5 - S / 2, dy = y + .5 - S / 2, d = Math.hypot(dx, dy); if (d > R0 || d < R0 * .35) continue; let a = Math.atan2(dy, dx); if (a < h0 - .01 && arc > 3) a += a < -Math.PI + (arc - Math.PI) / 2 ? TAU : 0; if (a > head || a < tail) continue;
    const u = (a - tail) / Math.max(.05, head - tail), th = R0 * (.12 + .4 * u), inn = R0 - th * Math.sin(Math.min(1, u * 1.15) * Math.PI * .62 + .25); if (d < inn) continue;
    const e = (d - inn) / (R0 - inn + .01); if (f >= 3 && ((x + y) & 1) && e < .7) continue; p.c[y * S + x] = e > .72 ? C[0] : e > .35 ? C[1] : C[2];
  }
  c = p.canvas(); slashCache.set(k, c); return c;
}

/* projectile sprites at 32 angles */
const PROJ = {
  arrow(p) { p.cap(-9, 0, 5, 0, .8, .8, R.wood); p.poly([[4, -2], [9, 0], [4, 2]], R.steel, .85); p.poly([[-10, -2.4], [-6, 0], [-10, 2.4], [-8.4, 0]], R.cream, .9); },
  bolt(p) { p.cap(-6, 0, 4, 0, 1.2, 1.1, R.darkwood); p.poly([[3, -2.4], [9, 0], [3, 2.4]], R.steel, .85); p.poly([[-7, -2.4], [-3, 0], [-7, 2.4]], R.red, .7); },
  knife(p) { p.poly([[-1, -1.6], [7, 0], [-1, 1.6]], R.steel, edge); p.cap(-5, 0, -1, 0, 1, 1, R.leather); },
  hammer(p) { HELD.hammer(p, { m: R.steel, g: R.gold }); }, keg(p) { p.cap(-7, 0, 2, 0, .9, .9, R.wood); p.cap(3, -1, 3, 1, 3.4, 3.4, R.wood); p.rect(0, -1, 6, 1, R.iron[1]); },
  orb(p) { p.ell(0, 0, 4.6, 4.4, R.ice, { b: .2 }); p.ell(-6, 0, 2.6, 2, R.ice); p.ell(-10, 0, 1.4, 1.2, R.blue); }, fire(p) { p.ell(-6, 0, 3.4, 2.6, R.ember); p.ell(0, 0, 4.8, 4.4, R.fire, { b: .1 }); p.ell(1, 0, 2.4, 2.2, [R.fire[4]]); },
  soul(p) { p.ell(-6, 0, 3, 2.4, R.blue); p.ell(0, 0, 4.4, 4.2, R.ice); p.rect(0, -2, 1, 2, INK).rect(3, -2, 1, 2, INK); }, hex(p) { p.ell(-5, 0, 3, 2.4, R.green); p.ell(0, 0, 4.4, 4.2, R.slime, { b: .1 }); }, web(p) { p.ell(0, 0, 5, 5, R.white, { d: 1.6 }); }, rockp(p) { p.poly([[-6, 2], [-4, -5], [3, -6], [6, 0], [2, 6]], R.stone, (x, y) => .7 - y * .04); }, note(p) { p.ell(0, 2, 2.6, 2, R.yellow); p.line(2, 2, 2, -5, R.yellow[2]); }
};
const PROJG = { orb: ['ice', 40], fire: ['fire', 50], soul: ['ice', 34], hex: ['green', 34], keg: ['fire', 26] };
const PROJN = { hammer: 44, bale: 42, crow: 34, crow2: 34 }, projCache = new Map();
function projSprite(k, ang) { let i = Math.round(ang / TAU * 32) % 32; if (i < 0) i += 32; const key = k + i; let c = projCache.get(key); if (!c) { const n = PROJN[k] || 28, p = new Px(n, n).at(n / 2, n / 2, i / 32 * TAU); PROJ[k](p); p.outline(.8); projCache.set(key, c = spr(p, n / 2, n / 2)); } return c; }

/* soft banded light sprites */
const LIGHTC = { warm: [255, 206, 130], fire: [255, 164, 78], ice: [130, 200, 255], green: [140, 255, 140], purple: [210, 140, 255], red: [255, 90, 70], white: [255, 255, 240] };
const lightCache = {};
function lightSprite(r, col) {
  r = Math.round(r / 4) * 4; const k = r + col; if (lightCache[k]) return lightCache[k];
  const c = mkCanvas(r * 2, r * 2), g = c.getContext('2d'), im = g.createImageData(r * 2, r * 2), C = LIGHTC[col] || LIGHTC.warm;
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue; let v = (1 - d) * (1 - d * .55); v = Math.floor(v * 9 + BAYER[(y & 3) * 4 + (x & 3)] * .9 + .5) / 9; const i = (y * r * 2 + x) * 4; im.data[i] = C[0]; im.data[i + 1] = C[1]; im.data[i + 2] = C[2]; im.data[i + 3] = clamp(v, 0, 1) * 255; }
  g.putImageData(im, 0, 0); return lightCache[k] = c;
}
const shadowCache = {};
function shadowSprite(rx, ry) { rx = Math.round(rx); ry = Math.round(ry); const k = rx + 'x' + ry; if (shadowCache[k]) return shadowCache[k]; const p = new Px(rx * 2 + 2, ry * 2 + 2); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const u = (x + .5 - p.w / 2) / rx, v = (y + .5 - p.h / 2) / ry; if (u * u + v * v < 1) p.c[y * p.w + x] = 0x48201018; } return shadowCache[k] = p.canvas(); }
