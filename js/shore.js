'use strict';
/* The Isle of Knell in play: the crossing by boat, what the tide does to people, and everything the sea grows, hides and leaves behind. */

/* ================= the crossing ================= */
const PIERHEAD = [101.4 * 16, 187.4 * 16], JETTY = [58.8 * 16, 88.8 * 16], LANDING = [56.5 * 16, 86 * 16], FARE = 40;
/* sky from the top down to the horizon; then the sea: at the horizon, close by, and where the light catches it */
const SEASKY = {
  day: ['#2c6fb6', '#387dc2', '#468bcc', '#5699d4', '#69a8dc', '#7eb8e3', '#96c8ea', '#afd7ef', '#c8e5f3', '#dff1f6'],
  dawn: ['#4a5f9e', '#5f70ac', '#7a82b8', '#9893c0', '#b8a3c2', '#d4b2be', '#eac2b6', '#f6d2b2', '#fce0b8', '#fff0cc'],
  dusk: ['#1d1840', '#2b2153', '#432a66', '#643574', '#8c4378', '#b65674', '#dc726a', '#f39664', '#fbbb6c', '#ffdc8c'],
  night: ['#0b0f2c', '#0e1335', '#12183f', '#171f4a', '#1d2756', '#243162', '#2c3c6e', '#36497a', '#425786', '#506692'],
  rain: ['#4e5a6c', '#566375', '#5f6c7e', '#687687', '#728090', '#7c8a98', '#8794a1', '#929faa', '#9dabb3', '#a9b6bc']
};
const SEAHUE = { day: [[136, 192, 216], [20, 62, 118], [240, 252, 252]], dawn: [[212, 184, 188], [48, 64, 118], [255, 238, 210]], dusk: [[206, 118, 110], [36, 28, 76], [255, 218, 152]], night: [[60, 82, 126], [9, 15, 42], [204, 218, 244]], rain: [[146, 158, 168], [42, 58, 78], [218, 228, 232]] };
const CLOUDC = { day: ['#b4cfe2', '#d6e7f1', '#f6fbfc'], dawn: ['#b08fa8', '#e3b7b0', '#ffe6c8'], dusk: ['#643574', '#b65674', '#f7a468'], night: ['#1a2350', '#283264', '#3b4a7c'], rain: ['#66727f', '#77838f', '#8e9aa4'] };
/* far-off land: in shade, in light, its bright edge, and whitewash */
const FARC = { day: ['#4a7796', '#6594b0', '#8bb4c9', '#eef6f5'], dawn: ['#6a5f8c', '#8a7ba2', '#b59db4', '#f6e2d4'], dusk: ['#472a62', '#643571', '#8c4f7e', '#d98a7a'], night: ['#0d1332', '#151c44', '#222c5a', '#48557e'], rain: ['#535f6d', '#64717e', '#7a8792', '#b4bfc4'] };
const SAILTINT = { day: null, dawn: ['#ffb890', .14], dusk: ['#7a2f6a', .32], night: ['#101a4a', .56], rain: ['#4a5c78', .28] };
const skyNow = () => { const h = G.time / 60; return h > 20 || h < 5.4 ? 'night' : G.rain ? 'rain' : h < 7.8 ? 'dawn' : h > 17.2 ? 'dusk' : 'day'; };
const SAILTALK = {
  isle: ['She pulls to the left a bit. So does the sea, so it evens out.', 'If your feet get wet, say something. If mine do, it is too late.', 'My nan rowed this in a barrel. Nobody knows why. She would not say.', 'That gull has been following us since the pier. I owe it money.', 'The bailing bucket is under your seat. No reason.', 'You can hear a bell out here, some nights. I whistle over it.', 'The patches are decorative. Well, they are now.', 'Nobody has sunk on this route in years. Nobody has sailed it either.'],
  home: ['Home! Or somewhere very like it. We shall see.', 'You smell of low tide. That is a compliment where I am from.', 'Did Perran tell you we were late? He tells me every time.', 'Same number of us as went out. I call that a good trip.', 'Loveday sold me my own anchor once. Fair price, too.', 'You missed a fish. It was this big. Ask anyone. Well, ask me.']
};
const Sail = { id: '', sky: null, sea: null, im: null, px: null, lut: null, lay: null };

const seaCloud = (i, key) => sprite('seacloud' + i + key, 132, 46, 66, 42, p => {
  const C = CLOUDC[key].map(u32), r = RNG(i * 31 + 5), L = []; for (let n = 0; n < 7; n++) L.push([r.range(-40, 40), r.range(-13, -5), r.range(11, 23), r.range(6, 12)]); L.push([0, -3, 56, 5]);
  const on = (x, y) => y < 0 && L.some(([a, b, u, v]) => ((x - a) / u) ** 2 + ((y - b) / v) ** 2 < 1); for (let y = -40; y < 0; y++) for (let x = -65; x < 65; x++) if (on(x, y)) p.dot(x, y, C[!on(x - 1, y - 3) ? 2 : y < -5 - ((x * 7 + y * 3) & 1) * 2 ? 1 : 0]);
}, { outline: false });
/* what is waiting on the horizon: the island one way, home the other */
const farLand = (to, key) => sprite('farland' + to + key, 270, 86, 135, 80, p => {
  const [D, M, L, W] = FARC[key].map(u32), lit = key !== 'day', glow = u32('#ffdc8c'), bump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2), isle = to === 'isle', H = isle ? x => 13 * bump(x, -58, 44) + 9 * bump(x, 6, 66) + 12 * bump(x, 78, 32) + (fbm(x * .06 + 9, 2, 3) - .5) * 9 : x => 12 * bump(x, 0, 112) + 22 * bump(x, -92, 40) + 26 * bump(x, 96, 44) + (fbm(x * .05 + 3, 7, 3) - .5) * 10;
  for (let x = -130; x < 130; x++) { const h = H(x) * Math.min(1, (130 - Math.abs(x)) / 18); if (h > .8) for (let y = 0; y < h; y++) p.dot(x, -1 - y, y > h - 2 ? L : y < 2.5 ? D : ((x >> 2) + (y >> 1)) % 5 === 0 ? D : M); }
  const col = (x, y, w, h, c) => p.rect(x, y, w, h, c), win = (x, y) => col(x, y, 1, 2, lit ? glow : D);
  if (isle) {
    const b = -Math.round(H(-60)) + 2; for (let j = 0; j < 40; j++) { const w = j < 14 ? 7 : 5; col(-60 - (w >> 1), b - j, w, 1, j > 9 && j < 17 || j > 24 && j < 31 ? M : W); col(-60 + (w >> 1), b - j, 1, 1, D); } col(-64, b - 41, 9, 1, D); col(-62, b - 47, 5, 6, lit ? glow : L); col(-63, b - 49, 7, 2, D); col(-61, b - 51, 3, 2, D); col(-54, b - 7, 16, 7, W); p.poly([[-56, b - 7], [-37, b - 7], [-42, b - 12], [-51, b - 12]], [D], .5);
    const c = -Math.round(H(-10)) + 2; p.ell(-10, c, 15, 9, [D], { clip: (x, y) => y < 0 }); col(-24, c - 2, 28, 3, M); win(-16, c - 3); win(-4, c - 3);
    const a = -Math.round(H(80)) + 3; col(66, a - 24, 26, 24, M); p.poly([[65, a - 23], [93, a - 23], [79, a - 36]], [M], .5); col(66, a - 24, 1, 24, L); p.poly([[65, a - 23], [79, a - 36], [79, a - 34], [67, a - 23]], [L], .5); p.ell(79, a - 20, 6, 6, [key === 'night' || key === 'dusk' ? u32('#9fe6e0') : L]); p.line(79, a - 26, 79, a - 14, M).line(73, a - 20, 85, a - 20, M); col(98, a - 17, 4, 17, M); col(106, a - 11, 4, 11, M); col(56, a - 14, 5, 14, M); p.line(56, a - 14, 66, a - 21, M);
    for (const [x, h, k] of [[34, 22, 8], [42, 17, 6]]) p.line(x, -4, x + k, -h, D).line(x + 2, -h * .7, x + k + 5, -h * .62, D);
  } else {
    const g = -Math.round(H(0)) + 2; col(-52, g - 11, 104, 12, M); for (let x = -52; x < 52; x += 4) col(x, g - 13, 2, 2, M); col(-52, g - 11, 104, 1, L); for (const [x, w, h] of [[-20, 9, 34], [4, 11, 44], [20, 8, 30]]) { col(x, g - h, w, h, M); col(x, g - h, 1, h, L); for (let k = 0; k < w; k += 3) col(x + k, g - h - 2, 2, 2, M); p.line(x + (w >> 1), g - h - 2, x + (w >> 1), g - h - 11, D); col(x + (w >> 1) + 1, g - h - 11, 6, 3, u32(key === 'night' ? '#5a2438' : '#b8434a')); win(x + 3, g - h + 8); win(x + 6, g - h + 15); } col(-16, g - 26, 24, 26, M);
    p.poly([[36, g - 9], [44, g - 9], [40, g - 30]], [D], .5); for (const [x, w] of [[-44, 12], [-31, 10], [30, 11], [52, 12], [66, 10]]) { p.poly([[x, g - 7], [x + w, g - 7], [x + w / 2, g - 14]], [D], .5); col(x + 1, g - 7, w - 2, 8, M); win(x + 4, g - 5); }
    const m = -Math.round(H(-88)) + 2; p.poly([[-93, m], [-83, m], [-85, m - 18], [-91, m - 18]], [W], .5); p.poly([[-92, m - 18], [-84, m - 18], [-88, m - 23]], [D], .5); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.line(-88, m - 18, -88 + i * 10, m - 18 + j * 9, D);
  }
}, { outline: false });

function sailScene(w, h, hz, key) {
  const C = SEASKY[key].map(u32), p = new Px(w, hz + 2), low = key === 'dusk' || key === 'dawn', sx = Math.round(w * .24), sy = low ? hz - 9 : Math.round(hz * .26), sun = key === 'night' ? u32('#f4f0dc') : u32('#fff6cf'), halo = key === 'night' ? u32('#c9cfe4') : u32('#ffe8a4');
  for (let y = 0; y < hz + 2; y++) for (let x = 0; x < w; x++) { const v = clamp(y / hz, 0, 1), d = Math.hypot(x - sx, y - sy), g = key === 'rain' ? 0 : Math.max(0, 1 - d / (w * .4)) * (low ? .22 : .1), i = (v ** 1.2 + g) * 9.4 + BAYER[(y & 3) * 4 + (x & 3)] * .9; let c = C[clamp(Math.floor(i), 0, 9)]; const r = key === 'night' ? 9 : low ? 15 : 10; if (key !== 'rain' && d < r + 3) c = d < r ? sun : (d < r + 1.4 || (x + y) % 2) ? halo : c; if (key === 'night' && d < r && Math.hypot(x - sx - 4, y - sy + 3) < r - 1) c = C[clamp(Math.floor(i), 0, 9)]; p.c[y * w + x] = c; }
  Sail.sky = p.canvas(); const H = h - hz, [far, near, hi] = SEAHUE[key]; Sail.sea = mkCanvas(w, H); Sail.g = Sail.sea.getContext('2d'); Sail.im = Sail.g.createImageData(w, H); Sail.px = new Uint32Array(Sail.im.data.buffer); Sail.lut = new Uint32Array(H * 6); Sail.row = new Float32Array(H * 3); Sail.gx = sx; if (!Sea.tex) seaTables();
  let V = 0; for (let j = 0; j < H; j++) { const t = Math.pow(j / (H - 1), .55), s = lerp(2.1, .5, Math.min(1, t * 1.15)); V += s * lerp(2.1, 1.25, t); Sail.row[j * 3] = s; Sail.row[j * 3 + 1] = V; Sail.row[j * 3 + 2] = 5 + t * t * w * .16; for (let k = 0; k < 6; k++) { const q = [.82, .92, 1, 1.1, 1.24, 1][k], m = k === 5 ? .82 : k === 4 ? .34 : k === 3 ? .1 : 0, c = [0, 1, 2].map(n => Math.min(255, lerp(lerp(far[n], near[n], t) * q, hi[n], m * (1 - t * .3)))); Sail.lut[j * 6 + k] = rgba32(c[0] | 0, c[1] | 0, c[2] | 0, 1); } }
  if (!Sail.lay) Sail.lay = mkCanvas(190, 164); Sail.id = w + 'x' + h + key;
}
function paintSail(w, H, t, dir, key) {
  const tex = Sea.tex[Math.floor(t * 4.5) & 7], out = Sail.px, lut = Sail.lut, R0 = Sail.row, glit = key !== 'rain', gx = Sail.gx;
  for (let j = 0; j < H; j++) { const s = R0[j * 3], v = (R0[j * 3 + 1] + t * 1.6) & 63, off = dir * t * (5 + (1 / s) * 13) * s + 4096, sw = Math.sin(R0[j * 3 + 1] * .1 - t * 1.1) * .5, hw = R0[j * 3 + 2], a = v * 64, b = j * 6, fd = .1 + Math.min(.88, j / H * 1.5); for (let x = 0; x < w; x++) { const u = x * s + off; let k = tex[a + (u & 63)]; const q = sw + Math.sin(u * .045 + j * .05) * .6; if (q > .62 && k < 4) k++; else if (q < -.62 && k > 0) k--; if (glit) { const d = Math.abs(x - gx); if (d < hw && k > 1 && hash2(u >> 1, v + (Math.floor(t * 5) << 1)) > d / hw * (1 - fd) + fd) k = 5; } out[j * w + x] = lut[b + k]; } }
  Sail.g.putImageData(Sail.im, 0, 0);
}
/* a gull far enough off to be four strokes of white */
function farGull(g, x, y, f, key) { const w = [[-2, -1, 0], [-1, 0, 0], [0, 1, 1], [0, 0, 0]][f]; g.fillStyle = key === 'dusk' ? '#ffd9b0' : '#ffffff'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.fillRect(x + s * i, y + (i < 2 ? w[2] : i < 4 ? w[1] : w[0] + (f === 0 ? -1 : 0)), 1, 1); g.fillRect(x - 1, y + 1, 3, 1); }

function setSail(to) {
  if (G.sail || G.fadeDir) return; const S = isleS(); sfx('open'); const first = to === 'isle' && !S.trips; if (to === 'isle') { if (S.trips) gold(-FARE); S.trips = (S.trips || 0) + 1; }
  fadeTo(() => {
    G.fish = null; P.horse = 0; P.act = P.atk = null; if (to === 'isle') isleOf(); const aboard = [[NPCS.tobin.look, -37], [P.look, 27], ...P.party.slice(0, 3).map((b, i) => [b.look, [12, -16, 41][i]])];
    G.sail = { t: 0, dur: 7, to, key: skyNow(), crew: aboard, spray: [], line: first ? 'First trip is on me. The second is forty gold. That is how the sea works.' : rnd.pick(SAILTALK[to]) }; document.body.classList.add('sailing'); Snd.want = to === 'isle' ? 'isle' : 'coast'; sfx('splash');
  });
}
const sailSkip = () => { const S = G.sail; if (S && S.t > .5) S.t = Math.max(S.t, S.dur); };
function sailTick(dt) { const S = G.sail; S.t += dt; Snd.want = S.to === 'isle' ? 'isle' : 'coast'; if (!S.cr && S.t > 1.2) { S.cr = 1; if (Snd.ctx) sing('gull', -.3, .7); } if (S.t >= S.dur && !G.fadeDir) fadeTo(() => { const to = S.to; sailOver(); if (to === 'isle') enterIsle(...JETTY); else enterWorld(...PIERHEAD); P.aim = to === 'isle' ? Math.PI : -Math.PI / 2; G.region = null; saveGame(); }); }
function sailOver() { G.sail = null; document.body.classList.remove('sailing'); }

function drawSail() {
  const S = G.sail, g = View.b, w = View.vw, h = View.vh, t = S.t, q = reduceMotion ? .4 : t, dir = S.to === 'isle' ? 1 : -1, hz = Math.round(h * .45), key = S.key, prog = clamp(t / S.dur, 0, 1); if (Sail.id !== w + 'x' + h + key) sailScene(w, h, hz, key); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(Sail.sky, 0, 0);
  if (key === 'night') for (let i = 0; i < 80; i++) { const b = Math.sin(q * (1 + hash2(i, 3) * 2) + i); if (b > -.5) { g.fillStyle = b > .6 ? '#ffffff' : '#9fb0dc'; g.fillRect(hash2(i, 1) * w | 0, hash2(i, 2) * hz * .82 | 0, 1, 1); } }
  for (let i = 0; i < 6; i++) { const W = w + 150, x = (((hash2(i, 3) * W - dir * q * (2.5 + i * 1.1)) % W) + W) % W - 75, s = seaCloud(i, key); g.drawImage(s, Math.round(x) - s.ax, Math.round(hz * (.2 + i * .13)) - 24); }
  /* land comes up over the edge of the world, roofs first */
  const e = smooth(prog), L = farLand(S.to, key), far = w < 350 ? [.66, .55] : [.86, .74], lx = Math.round(w * (dir > 0 ? lerp(far[0], far[1], e) : 1 - lerp(far[0], far[1], e))), ly = hz + 1 + Math.round((1 - e) * 60); g.save(); g.beginPath(); g.rect(0, 0, w, hz + 1); g.clip(); g.drawImage(L, lx - L.ax, ly - L.ay); g.restore();
  paintSail(w, h - hz, q, dir, key); g.drawImage(Sail.sea, 0, hz); if (dir > 0 && key !== 'day' && ly - 60 < hz) { const k = Math.max(0, Math.cos(q * 1.5)) ** 6, s = lightSprite(16 + k * 34, 'warm'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + k * .65; g.drawImage(s, Math.round(lx - 60 - s.width / 2), Math.round(ly - 58 - s.height / 2)); g.globalAlpha = k * .35; g.fillStyle = '#ffe9a8'; const y = ly - 58; pxPoly(g, [[lx - 60, y], [lx - 230, y - 9], [lx - 230, y + 5]]); pxPoly(g, [[lx - 60, y], [lx + 120, y - 5], [lx + 120, y + 9]]); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (key === 'day' || key === 'dawn' || key === 'dusk') for (let i = 0; i < 4; i++) farGull(g, Math.round(w * .5 + dir * (-70 + i * 44) + Math.sin(q * .5 + i * 2) * 30), Math.round(hz * .5 + i * 7 + Math.sin(q * 1.1 + i * 2) * 9), Math.sin(q * .6 + i * 1.7) > .1 ? 3 : Math.floor(q * 7 + i) & 3 % 3, key);
  /* the Unsinkable II, with everyone in her */
  const bob = Math.sin(q * 1.7) * 2.3 + Math.sin(q * .83 + 1) * 1.7, tilt = Math.round(Math.sin(q * 1.7 - .8) * 2) / 2, bx = Math.round(w * (dir > 0 ? lerp(.3, .4, prog) : lerp(.7, .6, prog))), by = Math.round(hz + clamp((h - hz) * .5, 56, 126) + bob), lay = Sail.lay, l = lay.getContext('2d'), B = sailboat(2, Math.floor(q * 4) & 3, tilt), sn = Math.sin(tilt * .055), gun = x => (x < -30 ? lerp(-22, -17, (x + 50) / 20) : lerp(-17, -20, (x + 30) / 76)) + x * sn;
  l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.imageSmoothingEnabled = false; l.clearRect(0, 0, 190, 164); l.drawImage(B, 90 - B.ax, 132 - B.ay); l.save(); l.beginPath(); l.moveTo(0, 0); l.lineTo(190, 0); for (let x = 70; x >= -70; x -= 5) l.lineTo(90 + x, 132 + Math.round(gun(x))); l.closePath(); l.clip(); for (const [look, x] of S.crew) blit(l, body(look, 1, Math.floor(q * 1.6 + x) & 1, 2), 90 + x, 132 - 7 + x * sn - (look.k > 1.2 ? 0 : 1), false); l.restore();
  l.fillStyle = '#7d4f2b'; for (let i = 0; i < 9; i++) l.fillRect(90 - 50 + i, 132 - 21 - 50 * sn - (i >> 2), 1, 1);
  const T = SAILTINT[key]; if (T) { l.globalCompositeOperation = 'source-atop'; l.globalAlpha = T[1]; l.fillStyle = T[0]; l.fillRect(0, 0, 190, 164); l.globalAlpha = 1; } if (key !== 'day') { l.globalCompositeOperation = 'source-over'; l.fillStyle = '#1a1120'; l.fillRect(35, 98, 6, 8); l.fillStyle = '#f39664'; l.fillRect(36, 99, 4, 6); l.fillStyle = '#ffdc8c'; l.fillRect(37, 100, 2, 4); }
  l.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 190; x += 2) l.fillRect(x, 131 + Math.round(Math.sin(x * .13 + q * 2.6) * 1.2), 2, 40); l.globalCompositeOperation = 'source-over';
  g.save(); g.translate(bx, by); g.scale(dir, 1); for (let j = 0; j < 38; j++) { g.globalAlpha = .34 * (1 - j / 40); g.drawImage(lay, 0, 130 - Math.round(j * 1.9), 190, 1, -90 + Math.round(Math.sin(j * .8 + q * 3.4) * (1 + j * .07)), 1 + j, 190, 1); }
  /* the water she is pushing out of the way, and the water closing up behind */
  g.fillStyle = '#f2fbfb'; for (let i = 0; i < 30; i++) { const u = (i / 30 + q * .3) % 1, x = -44 - u * w * .55, y = 2 + u * 15; g.globalAlpha = (1 - u) * .8; g.fillRect(Math.round(x), Math.round(y), 7 - u * 3 | 0, 1); g.globalAlpha = (1 - u) * .5; g.fillRect(Math.round(x + 3), Math.round(-u * 5), 5, 1); if (i % 3 === 0) { g.globalAlpha = (1 - u) * .35; g.fillRect(Math.round(x), Math.round(y * .4), 9, 1); } }
  g.globalAlpha = 1; g.drawImage(lay, -90, -132); g.fillStyle = '#f2fbfb'; for (let x = -52; x < 56; x += 2) { const n = hash2(x, Math.floor(q * 7)); if (n > .2) { g.globalAlpha = .5 + n * .5; g.fillRect(x, -1 + Math.round(Math.sin((90 + x) * .13 + q * 2.6) * 1.2), 2, n > .75 ? 2 : 1); } } for (let i = 0; i < 7; i++) { g.globalAlpha = .9 - i * .1; g.fillRect(48 + i * 2, -3 + Math.round(i * .9 + Math.sin(q * 5 + i)), 3, 1); g.fillRect(44 + i * 3, 1 + (i >> 1), 4, 1); } g.restore(); g.globalAlpha = 1;
  if (!reduceMotion && Math.cos(q * 1.7 - .8) < -.45) for (let i = 0; i < 2; i++) S.spray.push([54, -4, rnd.range(6, 46), rnd.range(-74, -24), 0]); for (let i = S.spray.length - 1; i >= 0; i--) { const s = S.spray[i]; s[4] += 1 / 60; s[0] += s[2] / 60; s[1] += s[3] / 60; s[3] += 190 / 60; if (s[1] > 6 || s[4] > 1.4) S.spray.splice(i, 1); else g.fillRect(Math.round(bx + dir * s[0]), Math.round(by + s[1]), s[4] < .3 ? 2 : 1, 1); }
  if (key !== 'day') { const s = lightSprite(46 + Math.sin(q * 9) * 2, 'warm'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = key === 'night' ? .6 : .3; g.drawImage(s, Math.round(bx - dir * 52 - s.width / 2), Math.round(by - 30 - s.height / 2)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (G.rain && G.season < 3) { g.fillStyle = 'rgba(190,212,236,.5)'; for (let i = 0; i < 110; i++) { const f = flakes[i % 90], x = ((f[0] * 1200 + i * 37 - q * 110) % w + w) % w, y = (f[1] * 900 + i * 53 + q * (300 + f[2] * 120)) % h; g.fillRect(x | 0, y | 0, 1, 5); g.fillRect((x | 0) - 1, (y | 0) + 5, 1, 4); } } else if (G.rain) { g.fillStyle = '#ffffff'; for (let i = 0; i < 80; i++) { const f = flakes[i], x = ((f[0] * 1200 + Math.sin(q + i) * 14 - q * 20) % w + w) % w, y = (f[1] * 900 + q * (24 + f[2] * 26)) % h; g.fillRect(x | 0, y | 0, 1 + (f[2] > .6), 1 + (f[2] > .6)); } }
  const o = View.g, k = View.S, W = View.c.width, d = View.dpr; o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.drawImage(View.buf, 0, 0, w * k, h * k); const u = Math.max(13 * d, k * 4.7), al = clamp(t * 1.8 - .2, 0, 1) * clamp((S.dur - t) * 1.6, 0, 1);
  if (al > 0) { o.globalAlpha = al; const big = clamp(W * .058, 34 * d, 74 * d), tx = (s, y, px, c, f) => { o.font = `400 ${px}px ${f}`; o.textAlign = 'center'; o.lineJoin = 'round'; o.lineWidth = px * .16; o.strokeStyle = 'rgba(20,12,34,.86)'; o.strokeText(s, W / 2, y); o.fillStyle = c; o.fillText(s, W / 2, y); }, y0 = Math.max(big * 1.25, View.c.height * .11); tx(dir > 0 ? 'Nine miles out' : 'Homeward', y0, big, '#fff3d6', '"Jacquard 24", "Jersey 20", serif'); tx(dir > 0 ? 'The Isle of Knell' : 'Hearthmoor', y0 + big * .62, big * .44, '#ffd98a', FONT); if (t > .8) bubble(o, S.line, Math.round((bx - dir * 37) * k), Math.round((by - 49) * k), u); if (t > 1.4 && prog < .9) { o.globalAlpha = al * .8; label(o, Input.touch ? 'Tap to arrive' : 'Any key to arrive', W / 2, View.c.height - u * 1.2, '#e8f2f6', u * .92); } o.globalAlpha = 1; }
}

/* ================= coming and going ================= */
/* the boat at the end of Tobin's pier */
function mooring() {
  G.world.boat = G.world.add({ id: propId++, k: 'mooring', x: boatSpot[0] * 16, y: boatSpot[1] * 16, spr: () => sailboat(isleS().boat ? 1 : 0, 0), anim: f => sailboat(isleS().boat ? 1 : 0, isleS().boat && !reduceMotion ? Math.floor(G.clock * 4) & 3 : 0), r: 46, solid: 0, act: 'sail', reach: 46, box: [-52, -22, 108, 24] });
}
const tideWords = () => { const q = Tide.at(), s = clockOf(q.left); return [`The sands are dry for another ${s}.`, 'The sea is coming in over the sands now.', `The sea covers the sands for another ${s}.`, 'The sea is going out now, and the sands will soon be dry.'][q.k]; };
const clockOf = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function isleOf() {
  const s = SEASONS[G.season]; let m = G.isle; if (!m) { m = G.isle = dressIsle(genIsle(s)); m.folk = Object.keys(NPCS).filter(k => NPCS[k].map === 'isle').map(npcBody); isleWilds(m); const t = m.props.find(p => p.k === 'seagarden'); if (t) t.text = 'Sea garden. Plant when the sea is out. The tide does the watering.'; } if (m.season !== s) { m.season = s; m.chunks.clear(); Sea.t = -9; } return m;
}
const DOORSTEP = [(ISLE.light[0] + 2.9) * 16, (ISLE.light[1] + 1.1) * 16], onDry = (m, x, y) => m.tile(x >> 4, y >> 4) === T.PLANK || landH(m, x, y) > .82;
function enterIsle(x, y) {
  const m = isleOf(), pt = P.party; leaveMap(); P.horse = 0; P.fly = 0; G.map = m; m.actors = m.folk.concat(P); m.drops.length = 0; for (const s of m.spawns) { s.live.length = 0; s.own = s.seen = 0; }
  if (x == null) [x, y] = DOORSTEP; else if (!(x > 0 && y > 0 && x < m.w * 16 && y < m.h * 16) || !onDry(m, x, y) || m.hits(x, y, 5)) [x, y] = LANDING;
  P.x = x; P.y = y; for (const b of pt) { b.x = x + rnd.range(-12, 4); b.y = y + rnd.range(-6, 4); b.path = null; m.actors.push(b); } Tide.set(0); Tide.wet = Tide.L; G.cam.x = x; G.cam.y = y; G.region = null; Isle.said = Tide.k === 0 && Tide.left < 21 ? Tide.n : -1; Bus.emit('map');
}
/* a bed that is not your own, so nothing is lost by using it */
function sleepOver() { if (G.sleeping) return; G.sleeping = 1; fadeTo(() => { P.x = DOORSTEP[0]; P.y = DOORSTEP[1]; P.aim = Math.PI / 2; const r = newDay(false); G.sleeping = 0; UI.summary(r); }); }
const isleSave = () => [Math.round(P.x), Math.round(P.y)];
Bus.on('season', () => { if (G.isle) { G.isle.season = SEASONS[G.season]; G.isle.chunks.clear(); Sea.t = -9; } });
Bus.on('quest', () => { if (P && P.done && P.done.boat) isleS().boat = 1; });
Object.assign(ACTS, {
  sail: { label: () => isleS().boat ? 'Sail to Knell' : 'Look at the boat', fn() {
    const S = isleS(); if (!S.boat) { UI.talk('tobin', P.quests.boat ? 'Still got the hole, I see. So have I got the list: thirty wood, three iron bars, eight slime. Slime is for the hole.' : 'That is the Unsinkable the Second. We do not talk about the first one. Once somebody mends the hole, she will take you to the Isle of Knell.'); return; } if (P.combat > 0) { hint('Not while something is chasing you.'); return; }
    if (S.trips && P.gold < FARE) { hint(`Tobin wants ${FARE} gold, and he has seen your purse.`); sfx('no'); return; } UI.ask('Sail to the Isle of Knell?', `${tideWords()} ${S.trips ? `The crossing costs ${FARE} gold.` : 'The first crossing is free.'} Coming home always is.`, [[S.trips ? `Cast off, ${FARE} gold` : 'Cast off', () => setSail('isle')], ['Not today', null]]);
  } },
  sailhome: { label: () => 'Sail home', fn() { if (P.combat > 0) { hint('Not while something is chasing you.'); return; } UI.ask('Sail home to Hearthmoor?', 'Tobin never charges for going home.', [['Cast off', () => setSail('home')], ['Stay a while', null]]); } },
  cot: { label: () => 'Sleep at the light', fn() { UI.ask('Borrow the spare bed?', G.time < 18 * 60 ? `Merewen keeps it made up. It is only ${clockText()}, and sleeping skips to tomorrow morning.` : 'Merewen keeps it made up. The lamp turns all night, and it is very hard to have a bad dream here.', [['Sleep until morning', sleepOver], ['Not yet', null]]); } }
});

/* ================= what the tide does to you ================= */
const Isle = { t: 0, said: -1, tired: 0, on: 0, text: '' };
const OUTSIDE = new Set(['flats', 'bank', 'wreck', 'stacks', 'abbey']);
PAL.foam = ['#f2fbfb', '#cfeaee', '#93c8d4'];
Object.assign(SFX, {
  wade(v) { hiss(.17, .11 * v, 'bandpass', 600 + Math.random() * 300, 1500, .8); tone('sine', 300 + Math.random() * 180, 190, .06, .03 * v); }, stroke(v) { hiss(.34, .15 * v, 'lowpass', 1300, 380, .7); hiss(.2, .06 * v, 'bandpass', 900, 2000, .9, .1); }, sinkin(v) { hiss(.5, .13 * v, 'lowpass', 900, 160, 1); for (let i = 0; i < 5; i++) tone('sine', 190 + Math.random() * 240, 520, .07, .035 * v, .1 + i * .07); },
  /* the great bell of Knell: cracked, so its two halves never quite agree */
  knell(v) { for (const [m, a, d] of [[.5, .7, 7], [1, 1, 5.4], [1.013, .6, 5], [1.2, .5, 3.8], [1.51, .36, 3], [2.02, .5, 2.4], [2.55, .22, 1.6], [3.1, .16, 1]]) tone('sine', 92 * m, 91.4 * m, d, .2 * v * a); tone('triangle', 184, 182, 1.1, .05 * v); hiss(.09, .16 * v, 'bandpass', 900, 500, 1); if (Snd.rev) for (const m of [1, 1.2, 2.02]) tone('sine', 92 * m, 91 * m, 4, .08 * v, .06, Snd.revIn[1]); }
});
const knellFrom = () => { const b = G.map.bell; return b ? clamp(1.15 - dist(P.x, P.y, b.x, b.y) / 1500, .3, 1) : .5; };
function splashStep(a) { const deep = swims(a); sfx(deep ? 'stroke' : 'wade', a.x, a.y, deep ? .8 : .45 + a.dp * 1.3); if (!reduceMotion) for (let i = 0; i < 4; i++) part(a.x + rnd.range(-5, 5), a.y + 1, 2, rnd.range(-28, 28), rnd.range(-8, 8), 34 + rnd() * 44, .36, i % 2 ? '#e8f7fa' : '#9fd0da', 1, 270); }
/* worn out in deep water: the sea is in no hurry, and puts you back where you started */
function washUp() { if (G.fadeDir || P.dead) return; sfx('sinkin'); fadeTo(() => { P.x = LANDING[0]; P.y = LANDING[1]; P.dp = 0; P.vx = P.vy = P.kx = P.ky = 0; P.hp = Math.max(1, Math.round(P.hp - P.maxHp * .1)); P.en = P.maxEn * .35; for (const b of P.party) { b.x = P.x + rnd.range(-12, 12); b.y = P.y + 6; b.dp = 0; } G.cam.x = P.x; G.cam.y = P.y; Tide.wet = Tide.L; hint('You come round on the jetty, with a crab in your boot.'); }); }
/* creatures that belong to one state of the tide come up out of it, and go back down */
function riseUp(m) { m.cd = 1.1; if (m.D.sneak) { m.mood = 1; return; } if (Tide.depth(m.x, m.y) > .04) { m.rise = .9; ring(m.x, m.y, 3, 24, .55, '#e8f7fa', 2); burst(m.x, m.y, 2, 'foam', 14, 70, { up: 130 }); sfx('splash', m.x, m.y, .6); } else burst(m.x, m.y, 2, 'dust', 8, 50, { up: 60 }); }
function sinkAway(s, W) { for (let i = s.live.length - 1; i >= 0; i--) { const m = s.live[i]; if (m.dead || m.puppet || m.boss || m.state !== 'idle' && m.tgt && dist(m.x, m.y, P.x, P.y) < 260) continue; burst(m.x, m.y, 2, 'foam', 10, 46, { up: 60 }); sfx('sinkin', m.x, m.y, .5); const k = W.actors.indexOf(m); if (k >= 0) W.actors.splice(k, 1); s.live.splice(i, 1); } s.seen = 1; }
function tideSay(k) {
  const out = OUTSIDE.has(G.region), S = (t, s) => out && !UI.modal ? bannerText(t, s) : chat('sys', `${t}. ${s}.`);
  if (k === 'bell') { sfx('knell', null, null, knellFrom()); later(1.5, () => G.map && G.map.isle && sfx('knell', null, null, knellFrom() * .8)); reeveBlows(); S('The bell under the sea is ringing', out ? 'Twenty seconds until the tide turns. Get to high ground' : 'The tide is about to turn'); }
  else if (k === 1) S('The tide is coming in', G.region === 'abbey' ? 'You will be cut off here for two minutes' : 'The sands are going under'); else if (k === 3) chat('sys', 'The tide is going out again.'); else if (k === 0) chat('sys', 'Low tide. The sands are open, and there will be things lying about on them.');
}
function isleTick(dt) {
  const m = G.map; if (!m.isle) { if (Isle.on) { Isle.on = 0; document.body.classList.remove('knell'); } return; } if (!Isle.on) { Isle.on = 1; Isle.t = 0; Isle.text = ''; document.body.classList.add('knell'); }
  const turned = Tide.set(dt), k = Math.min(1, dt * 7); for (const a of m.actors) { const d = a.fly ? 0 : Tide.depth(a.x, a.y, m), o = a.dp || 0; a.dp = Math.abs(o - d) < .004 ? d : o + (d - o) * k; if (a.rise > 0) { a.rise -= dt; a.z = a.rise > 0 ? -(a.D.deep || 28) * (a.rise / (a.riseT || .9)) ** 1.6 : 0; } else if (a.under > 0) { a.under = Math.max(.001, a.under - dt); a.z = -(a.D.deep || 28) * (1 - a.under / .7) ** 1.4; } }
  if (Tide.k === 0 && Tide.left < 21 && Isle.said !== Tide.n) { Isle.said = Tide.n; tideSay('bell'); } if (turned) { tideSay(Tide.k); Bus.emit('tide', Tide.k); }
  if (!P.dead && swims(P)) { P.horse = 0; if (adrift(P)) P.atk = null; P.en = Math.max(0, P.en - 3.5 * (buffSum('swim') ? .45 : 1) * (P.diver ? .35 : 1) * (knack('merewen') ? .75 : 1) * dt); if (P.en < 16 && !Isle.tired) { Isle.tired = 1; hint('Your arms are getting heavy. Make for the shore.'); } if (P.en <= 0) washUp(); } else if (P.en > 30) Isle.tired = 0;
  if ((Isle.t -= dt) > 0) return; Isle.t = .25; lordTick(m); massTick(m); const h = Tide.k & 1 ? '' : clockOf(Tide.left), s = `<i style="height:${Math.round((Tide.L - TIDE.lo) / (TIDE.hi - TIDE.lo) * 100)}%"></i>`, w = ['Sea is out', 'Coming in', 'Sea is in', 'Going out'][Tide.k]; if (Isle.text !== w + h) { Isle.text = w + h; const e = $('tide'); e.className = 'k' + Tide.k + (Tide.k === 0 && Tide.left < 21 ? ' soon' : ''); e.innerHTML = `<u>${s}</u>${w}${h ? ` <b>${h}</b>` : ''}`; } wrackTick(m);
}

/* ================= what the sea leaves behind ================= */
const WRACK = [['shell', 25], ['wood', 17], ['seaglass', 14], ['dulse', 11], ['bottle', 10], ['crate', 7], ['oldboot', 4], ['amber', 3]];
Object.assign(PROP, {
  dulsebit: [24, 18, 12, 14, p => { SEAART.dulse(p, 1); p.ell(0, 0, 7, 1.8, GROUND.damp, { lo: .4 }); }], bootbit: [20, 20, 10, 15, p => { p.part(q => { q.cap(-2, -9, -2, -3, 3, 3, R.leather); q.cap(-2, -2, 5, -1, 2.6, 2.2, R.leather); }); p.rect(-4, -12, 5, 1, R.leather[4]); p.dot(6, -3, R.cream[3]).dot(3, -4, R.black[0]); p.line(4, -4, 7, -7, R.green[2]); }], amberbit: [18, 14, 9, 11, p => { p.part(q => q.poly([[-4, 0], [-3, -5], [2, -6], [5, -2], [3, 1]], R.fire, .78)); p.dot(-1, -4, R.white[4]).dot(1, -2, INK); }]
});
const WRACKART = { shell: () => forage('shell'), wood: () => propSprite('driftbit'), seaglass: () => propSprite('seaglass'), dulse: () => propSprite('dulsebit'), bottle: () => propSprite('bottleb'), crate: () => propSprite('crate'), oldboot: () => propSprite('bootbit'), amber: () => propSprite('amberbit') };
const WRACKSAY = { shell: 'Pick up the shell', wood: 'Gather driftwood', seaglass: 'Pick up sea glass', dulse: 'Gather dulse', bottle: 'Open the bottle', crate: 'Prise it open', oldboot: 'Pick up... a boot', amber: 'Pick up something golden' };
/* the same tide washes the same things up for you every time you look, until you take them or the sea does */
function wrackList(m, n) { const r = RNG((n * 7919 + (G.seed || 1) * 31) >>> 0), L = []; for (let i = 0, t = 0; i < 30 && t < 900; t++) { const x = r.range(18, 100) * 16, y = r.range(26, 85) * 16, k = r.weighted(WRACK, q => q[1])[0], h = landH(m, x, y), tl = m.tile(x >> 4, y >> 4); if (tl !== T.FLAT && tl !== T.SAND || h < .07 || h > .72 || m.hits(x, y, 9) || L.some(w => dist(w.x, w.y, x, y) < 60)) continue; L.push({ i, x, y, k, h }); i++; } return L; }
function wrackTick(m) {
  const S = isleS(), n = Tide.n + (Tide.k === 3 ? 1 : 0); if (S.wr !== n) { S.wr = n; S.got = []; } if (m.wrN !== n) { for (const w of m.wrack || []) if (w.p) m.remove(w.p); m.wrack = wrackList(m, n); m.wrN = n; }
  for (const w of m.wrack) { const dry = Tide.k !== 2 && Tide.L < w.h - .015; if (w.p && !dry) { m.remove(w.p); w.p = null; } else if (!w.p && dry && !S.got.includes(w.i)) w.p = m.add({ id: propId++, k: 'wrack', x: w.x, y: w.y, spr: WRACKART[w.k], r: 6, solid: 0, act: 'comb', w, hh: w.h, dry: 1 }); else if (w.p && rnd() < .1 && dist(w.x, w.y, G.cam.x, G.cam.y) < 260) part(w.x + rnd.range(-5, 5), w.y, 5 + rnd() * 7, 0, 0, 7, .6, '#fff6b0', 1, 0); }
  const d = S.dig; if (!d !== !m.digp) { if (d) m.digp = Object.assign(deco(m, 'digmark', d[0] / 16, d[1] / 16, { r: 9, solid: 0, act: 'dig' }), { hh: landH(m, d[0], d[1]) }); else { m.remove(m.digp); m.digp = null; } }
}
function takeWrack(p) {
  const w = p.w, m = G.map, S = isleS(), done = () => { S.got.push(w.i); m.remove(p); w.p = null; P.bob = .25; addXP('farming', 5); bump('comb'); }, give = (id, n) => { if (giveItem(id, n) > 0) { hint('Your bag is full.'); sfx('no'); return false; } sfx('pick'); burst(p.x, p.y, 4, 'foam', 7, 44); done(); return true; };
  if (w.k === 'bottle') { done(); sfx('pick'); openBottle(); return; } if (w.k === 'crate') { done(); sfx('chop'); burst(p.x, p.y, 8, 'wood', 16, 90, { up: 90 }); dropGold(p.x, p.y, rnd.int(18, 44) + P.lvl * 2); const id = rnd.pick(['tonic', 'draught', 'ale', 'bomb', 'coal', 'cloth', 'wine_onion', 'spore_samphire', 'spore_dulse', 'seaglass']); dropItem(p.x, p.y, { id, n: ITEMS[id].val > 200 ? 1 : rnd.int(1, 3) }); return; }
  if (w.k === 'wood') { give('wood', rnd.int(2, 5)); return; } if (give(w.k, w.k === 'dulse' ? rnd.int(1, 2) : 1) && w.k === 'oldboot' && !S.boot) { S.boot = 1; hint('Not yours. Loveday might know whose.'); }
}
function dig(p) {
  if (P.digging) return; P.digging = 1; const S = isleS(), a = [p.x, p.y]; for (let i = 0; i < 3; i++) later(i * .36, () => { sfx('till'); burst(a[0], a[1], 4, 'dust', 14, 90, { up: 110 }); P.bob = .2; }); later(1.15, () => { P.digging = 0; if (!P || G.map !== p.map || !S.dig) return; S.dig = null; S.dug = (S.dug || 0) + 1; G.map.remove(p); G.map.digp = null; const c = deco(G.map, 'chestOpen', a[0] / 16, a[1] / 16, { r: 8 }); c.hh = landH(G.map, a[0], a[1]); later(40, () => c.map.remove(c)); sfx('chest'); burst(a[0], a[1], 12, 'gold', 26, 90, { up: 130 }); dropGold(a[0], a[1] + 8, rnd.int(140, 260) + P.lvl * 12); dropItem(a[0], a[1] + 8, rollGear(clamp(Math.floor((P.lvl - 2) / 6), 0, 3), 1.4)); dropItem(a[0], a[1] + 8, { id: rnd() < .5 ? 'amber' : 'seaglass', n: rnd.int(1, 3) }); bump('dig'); });
}
/* somewhere out on the sands that dries at every low tide, with a cross on it */
function hideChest(m) { for (let i = 0; i < 400; i++) { const x = rnd.range(26, 92) * 16, y = rnd.range(30, 56) * 16, h = landH(m, x, y); if (m.tile(x >> 4, y >> 4) === T.FLAT && h > .16 && h < .5 && !m.hits(x, y, 14)) return [Math.round(x), Math.round(y)]; } return [40 * 16, 48 * 16]; }

/* ================= the sea garden, the crab pots, the tide posts and the bell ================= */
const tidesLeft = b => Math.max(1, SEACROP[b.id].n - (Tide.at().n - b.n)), tides = n => `${n} tide${n > 1 ? 's' : ''}`;
const plantBed = (i, id) => { const C = SEACROP[id]; if (P.sk.farming.l < C.lvl) { hint(`${C.name} needs Farming ${C.lvl}.`); sfx('no'); return; } takeItem('spore_' + id); isleS().beds[i] = { id, n: Tide.at().n }; sfx('plant'); P.bob = .25; addXP('farming', 8); burst(ISLE.beds[i][0] * 16, ISLE.beds[i][1] * 16 + 8, 3, 'dust', 8, 40); bump('seaplant'); hint(`${C.name}: ready in ${tides(C.n)}. Tides pass wherever you are.`); };
Object.assign(ACTS, {
  comb: { label: p => WRACKSAY[p.w.k], fn: takeWrack }, dig: { label: () => 'Dig here', when: p => Tide.L < p.hh, fn: dig },
  seabed: {
    label(p) { const b = bedOf(p.bi); return !b ? 'Plant the sea bed' : bedStage(b) > 2 ? `Gather ${SEACROP[b.id].name.toLowerCase()}` : `${SEACROP[b.id].name}: ${tides(tidesLeft(b))} to go`; },
    fn(p) {
      const i = p.bi, S = isleS(), b = bedOf(i); if (Tide.depth(p.x, p.y - 8) > .14) { hint('It is under water. Come back when the sea is out.'); return; }
      if (b) { const C = SEACROP[b.id]; if (bedStage(b) < 3) { hint(`${C.name}: ${tides(tidesLeft(b))} to go. The sea is doing the work.`); return; } const n = rnd.int(...C.give); if (giveItem(b.id, n) > 0) { hint('Your bag is full.'); sfx('no'); return; } S.beds[i] = null; sfx('harvest'); P.bob = .25; burst(p.x, p.y - 8, 6, 'leaf', 12, 60, { up: 80 }); addXP('farming', 12 + C.val * .16 * n); G.stats.harvest += n; bump('harvest', n); bump('sea_' + b.id, n); if (b.id === 'oyster' && rnd() < .12) { giveItem('pearl', 1); sfx('chest'); burst(p.x, p.y - 8, 10, 'gold', 16, 70, { up: 110 }); } return; }
      const L = Object.keys(SEACROP).filter(k => countItem('spore_' + k)), h = held(); if (!L.length) { hint('Loveday sells cuttings for the sea beds.'); sfx('no'); return; } const own = h && L.find(k => h.id === 'spore_' + k); if (own || L.length === 1) { plantBed(i, own || L[0]); return; } UI.ask('What shall the sea grow?', 'It waters everything twice a day and asks for nothing.', [...L.map(k => [`${SEACROP[k].name}, ${tides(SEACROP[k].n)}`, () => plantBed(i, k)]), ['Nothing yet', null]]);
    }
  },
  crabpot: {
    label: p => ['Bait the crab pot', 'Crab pot: up after the next tide', 'Haul up the crab pot'][potState(p.pi)],
    fn(p) {
      const i = p.pi, S = isleS(), st = potState(i); if (st === 1) { hint('Something is thinking about it. Give it a tide.'); return; }
      if (!st) { const f = P.inv.filter(s => s && (ITEMS[s.id].type === 'fish' || s.id === 'meat')).sort((a, b) => ITEMS[a.id].val - ITEMS[b.id].val)[0]; if (!f) { hint('It wants bait: any fish, or a piece of raw meat.'); sfx('no'); return; } const n = ITEMS[f.id].name.toLowerCase(); takeItem(f.id); S.pots[i] = { b: f.id, n: Tide.at().n }; sfx('splash'); burst(p.x, p.y, 4, 'foam', 10, 60, { up: 90 }); hint(`Baited with ${n}.`); return; }
      const r = rnd(), [id, n0] = r < .58 ? ['crabmeat', rnd.int(1, 3)] : r < .72 ? ['lobster', 1] : r < .82 ? ['shell', 3] : r < .9 ? ['seaglass', 2] : ['oldboot', 1], n = n0 * (knack('perran') && rnd() < .25 ? 2 : 1); if (giveItem(id, n) > 0) { hint('Your bag is full.'); sfx('no'); return; } S.pots[i] = null; sfx('splash'); sfx('harvest'); burst(p.x, p.y, 8, 'foam', 14, 80, { up: 120 }); addXP('fishing', 26); bump('pot'); if (id === 'oldboot') hint('It has eaten the bait and left a boot. Fair is fair.');
    }
  },
  gauge: {
    label: p => reeveHat() && !Tide.hears(reeveOff()) && !unread(p) ? Tide.at().k ? 'Tell the sea to go out' : 'Tell the sea to come in' : 'Read the tide post', fn(p) {
      const S = isleS(), n = Tide.at().n, q = P.quests.stakes; if (reeveHat() && !unread(p)) { tellSea(p); return; } sfx('ui'); hint(`${p.name}. ${tideWords()}`); if (!q || p.gi < 0) return; if (!S.stk || S.stk.n !== n) { const had = S.stk && S.stk.got.length; S.stk = { n, got: [] }; if (had && q.p[0] < 5) later(1.4, () => hint('The sea has wiped the chalk off the others. Start again from here.')); }
      if (!S.stk.got.includes(p.gi)) { S.stk.got.push(p.gi); burst(p.x, p.y, 20, 'bone', 6, 40); sfx('tick'); } if (q.p[0] < 5) { q.p[0] = S.stk.got.length; questTick('stakes'); }
    }
  },
  knell: {
    label: () => 'Ring the great bell', fn(p) {
      if (G.clock < (Isle.rang || 0)) return; Isle.rang = G.clock + 2.6; sfx('knell', null, null, 1); shake(5); ring(p.x, p.y - 20, 12, 90, .9, '#ecce86', 3); later(.18, () => ring(p.x, p.y - 20, 10, 150, 1.2, '#b9dcb6', 2)); burst(p.x, p.y, 20, 'dust', 14, 60); bump('knell'); Net.bell(); if (callMass(p) || bellRung(p)) return; if (!isleS().rung) { isleS().rung = 1; later(1.1, () => hint('Cast into the bronze: I CALL THEM ALL.')); }
    }
  }
});

/* ================= drawing the place ================= */
/* the light itself, sweeping over sea and sand */
function beam(l, X, Y, k) {
  if (beamOut()) return;
  const x = ISLE.light[0] * 16 - X, y = ISLE.light[1] * 16 - 144 - Y, q = G.map.gloom || 0, a = reduceMotion && !q ? .5 : beamA(), far = q ? 1.62 : 1; if (!Isle.glow) { const c = Isle.glow = mkCanvas(2, 2); c.g = l.createRadialGradient(0, 0, 8, 0, 0, 980); c.g.addColorStop(0, 'rgba(255,238,190,.95)'); c.g.addColorStop(.25, 'rgba(255,226,160,.5)'); c.g.addColorStop(1, 'rgba(255,214,140,0)'); }
  l.save(); l.translate(x, y); l.scale(far, .78 * far); l.fillStyle = Isle.glow.g; for (const s of Isle.hold ? [0] : [0, Math.PI]) for (const [w, v] of [[.15, .3], [.085, .45]]) { l.globalAlpha = v * k; l.beginPath(); l.moveTo(0, 0); l.arc(0, 0, 980, a + s - w, a + s + w); l.closePath(); l.fill(); } l.restore(); const s = lightSprite(52, 'warm'); l.globalAlpha = k; l.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2));
}
/* the island as a chart, once with the sands dry and once without them */
function isleImage(m) {
  const high = Tide.L > .45, key = m.season + (high ? 'h' : 'l'), I = m.imgs || (m.imgs = {}); if (I[key]) return I[key]; const c = I[key] = mkCanvas(m.w, m.h), g = c.getContext('2d'), L = high ? TIDE.hi : TIDE.lo, C = { [T.GRASS]: { spring: '#7fa766', summer: '#8ba760', autumn: '#b5a758', winter: '#dce8f1' }[m.season], [T.SAND]: '#e8d3a0', [T.FLAT]: '#b8a27e', [T.ROCK]: '#5d6475', [T.WALL]: '#474d5e', [T.PLANK]: '#96683c', [T.SLAB]: '#a3a8b2', [T.DIRT]: '#b98d5a', [T.DGRASS]: '#6d7a4c' };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const t = m.tile(x, y), d = L - landH(m, x * 16 + 8, y * 16 + 8); g.fillStyle = !HIGH[t] && t !== T.PLANK && d > .02 ? d > .75 ? '#1d3f7d' : d > .4 ? '#2f66a6' : d > .15 ? '#4c91c4' : '#8cc3d4' : C[t] || '#3a79bd'; g.fillRect(x, y, 1, 1); }
  for (const p of m.props) if (p.k === 'house') { g.fillStyle = p.act === 'cot' ? '#ffffff' : '#8c2f34'; g.fillRect(Math.round(p.x / 16) - 1, Math.round(p.y / 16) - 3, 4, 3); } return c;
}
function isleMap(p, dot, tx, lab, fs) {
  const m = G.map, S = isleS(), leg = p.querySelector('.leg'), key = (c, t) => `<i style="background:${c}"></i>${t} `; if (leg) leg.innerHTML = key('#fff', 'You') + key('#ffd84a', 'Quest') + key('#8fe6ff', 'Boat home') + key('#ff5ad0', 'Boss lair') + key('#e5543e', 'Dig here') + key('#7fe06a', 'Party') + key('#5ab8ff', 'Player');
  for (const [n, l, x, y] of [['Knell', 'Safe', 55, 76], ['The Drowned Mile', '12-16', 66, 51], ['Chapel Bank', '16-18', 35, 38], ['The Choir Stalls', '12', 17, 33], ['The Good Intent', '16-18', 88, 38], ['Knell Abbey', '18-24', 62, 7], ['Sea garden', '', 80, 66]]) lab(n, l && l !== 'Safe' ? 'Lv ' + l : l, x, y, 25);
  dot(m.boat.x, m.boat.y, '#8fe6ff', 9); if (S.dig) dot(S.dig[0], S.dig[1], '#e5543e', 9); for (const s of m.spawns) if (s.boss) dot(s.x, s.y, G.stats.bosses[s.t] ? '#8a4a78' : '#ff5ad0', 9); for (const a of m.actors) if (a.kind === 'npc' && a.mark) dot(a.x, a.y, a.mark === 'heart' ? '#ff8fa6' : '#ffd84a', 9); else if (a.kind === 'peer') dot(a.x, a.y, '#5ab8ff', 8); for (const b of P.party) dot(b.x, b.y, '#7fe06a', 7); if (Guide.goal) { dot(Guide.goal.x, Guide.goal.y, '#ffd84a', 13); tx(Guide.goal.n, Guide.goal.x, Guide.goal.y - 40, fs(23), '#ffd84a'); }
}
