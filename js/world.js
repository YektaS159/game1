'use strict';
/* Maps: terrain grid, scenery, collision, and the painter that turns tiles into organic pixel ground. */
const T = { VOID: 0, DEEP: 1, WATER: 2, SAND: 3, GRASS: 4, DIRT: 5, FOREST: 6, MUD: 7, SNOW: 8, ASH: 9, COBBLE: 10, PLANK: 11, ROCK: 12, LAVA: 13, CAVE: 14, CWALL: 15, ICE: 16, DGRASS: 17, SLAB: 18, WALL: 19 };
const SOLID = new Uint8Array(32); for (const t of [T.VOID, T.DEEP, T.WATER, T.ROCK, T.LAVA, T.CWALL, T.WALL]) SOLID[t] = 1;
const HIGH = new Uint8Array(32); for (const t of [T.ROCK, T.CWALL, T.WALL]) HIGH[t] = 1;
const HARDEDGE = new Uint8Array(32); for (const t of [T.PLANK, T.SLAB, T.WALL]) HARDEDGE[t] = 1;
const LIQ = new Uint8Array(32); for (const t of [T.DEEP, T.WATER, T.LAVA]) LIQ[t] = 1;
const EL = new Float32Array(32); EL[T.SAND] = 2; EL[T.MUD] = 2; EL[T.ICE] = 1; EL[T.DIRT] = 3; EL[T.COBBLE] = 3; EL[T.PLANK] = 3; EL[T.CAVE] = 3; EL[T.SLAB] = 3; EL[T.ASH] = 4; EL[T.GRASS] = 5; EL[T.DGRASS] = 5; EL[T.FOREST] = 5; EL[T.SNOW] = 6; EL[T.ROCK] = 10; EL[T.CWALL] = 10; EL[T.WALL] = 10;
const CH = 16, CPX = CH * TILE;

const GROUND = {
  spring: ramp('#3f7f3f', '#4e9345', '#5fa64c', '#74b854', '#8fc95f'), summer: ramp('#2f6f3a', '#3d8440', '#4d9843', '#62aa4a', '#7dbd55'), autumn: ramp('#7c6a30', '#957d35', '#ad913d', '#c3a748', '#d8be5e'), winter: ramp('#a9bdd8', '#c0d2e6', '#d6e5f1', '#e8f3f9', '#fafeff'),
  forest: { spring: ramp('#28563a', '#316743', '#3b7649', '#49864f', '#5d985a'), summer: ramp('#214b36', '#295b3d', '#336a43', '#407a49', '#538b52'), autumn: ramp('#5c4526', '#735529', '#8a662e', '#a17a36', '#b88f45'), winter: ramp('#93a9c6', '#acc0d8', '#c3d5e6', '#d9e7f1', '#eff8fc') },
  dgrass: { spring: ramp('#37493f', '#425746', '#4f664e', '#5e7659', '#728a69'), summer: ramp('#334539', '#3e5240', '#4a6148', '#597152', '#6d8562'), autumn: ramp('#4a4136', '#5a4e3c', '#6b5d44', '#7e6e50', '#94835f'), winter: ramp('#8c9ab4', '#a3b2c9', '#bac8da', '#d0dce8', '#e6eff5') },
  dirt: ramp('#7f5a36', '#95693f', '#aa7c4a', '#bd9058', '#cfa66c'), dirtW: ramp('#8f8a95', '#a5a3ab', '#bbbcc0', '#d0d5d8', '#e6edf0'), sand: ramp('#c79f64', '#d8b476', '#e6c88b', '#f0d9a3', '#f9eac3'), mud: ramp('#363c2e', '#434a35', '#51593d', '#616b47', '#758155'),
  snow: ramp('#9fb4d2', '#b8cce2', '#d0e1ee', '#e5f1f7', '#fafeff'), ash: ramp('#2b2630', '#36303a', '#433b44', '#524850', '#665a60'), rock: ramp('#55535f', '#65646f', '#777780', '#8b8c93', '#a4a6aa'), rockA: ramp('#2a2430', '#3a313c', '#4a3f48', '#5c4f56', '#726268'), rockS: ramp('#66738f', '#7b8aa5', '#94a5bc', '#b2c3d3', '#dbe8ef'),
  cave: ramp('#38313f', '#443c4a', '#524857', '#625766', '#756978'), caveI: ramp('#31405c', '#3e5170', '#4f6786', '#65809e', '#829fb8'), caveF: ramp('#3a2228', '#4a2b2e', '#5c3735', '#70463f', '#88594d'), cwall: ramp('#15121c', '#1c1824', '#241f2e', '#2f2939', '#443c50'), slab: ramp('#3b3947', '#4a4856', '#5b5a67', '#6e6e7a', '#868792'),
  ice: ramp('#7fb4d2', '#98cadf', '#b2dde9', '#cdedf2', '#effcfd'), plank: ramp('#4a2e20', '#6b452b', '#8b5e38', '#a87a49', '#c49a62')
};

class GameMap {
  constructor(id, w, h) {
    this.id = id; this.w = w; this.h = h; this.t = new Uint8Array(w * h); this.reg = new Uint8Array(w * h); this.block = new Uint8Array(w * h);
    this.props = []; this.cells = new Map(); this.actors = []; this.chunks = new Map(); this.soil = new Map(); this.spawns = []; this.projs = []; this.drops = []; this.lights = []; this.dark = false; this.season = 'spring'; this.pal = null;
  }
  tile(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? T.VOID : this.t[y * this.w + x]; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y * this.w + x] = v; }
  region(px, py) { const x = clamp(px >> 4, 0, this.w - 1), y = clamp(py >> 4, 0, this.h - 1); return REGK[this.reg[y * this.w + x]]; }
  solidT(x, y) { return SOLID[this.tile(x, y)] || this.block[y * this.w + x]; }
  cellKey(x, y) { return Math.floor(x / 64) * 4096 + Math.floor(y / 64); }
  add(p) {
    this.props.push(p); const r = p.box ? null : p.r || 0; p.map = this;
    const b = p.box ? [p.x + p.box[0], p.y + p.box[1], p.x + p.box[0] + p.box[2], p.y + p.box[1] + p.box[3]] : [p.x - r, p.y - r, p.x + r, p.y + r]; p.bb = b; p.keys = [];
    for (let x = Math.floor(b[0] / 64); x <= Math.floor(b[2] / 64); x++) for (let y = Math.floor(b[1] / 64); y <= Math.floor(b[3] / 64); y++) { const k = x * 4096 + y; let c = this.cells.get(k); if (!c) this.cells.set(k, c = []); c.push(p); p.keys.push(k); }
    return p;
  }
  remove(p) { p.gone = true; const i = this.props.indexOf(p); if (i >= 0) this.props.splice(i, 1); for (const k of p.keys || []) { const c = this.cells.get(k); if (c) { const j = c.indexOf(p); if (j >= 0) c.splice(j, 1); } } }
  near(x, y, r, fn) {
    const x0 = Math.floor((x - r) / 64), x1 = Math.floor((x + r) / 64), y0 = Math.floor((y - r) / 64), y1 = Math.floor((y + r) / 64);
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const c = this.cells.get(i * 4096 + j); if (c) for (let n = c.length - 1; n >= 0; n--) if (c[n] && fn(c[n]) === true) return c[n]; }
    return null;
  }
  hits(x, y, r, fly) {
    const rx = r, ry = r * .7;
    for (const [a, b] of [[x - rx, y - ry], [x + rx, y - ry], [x - rx, y + ry], [x + rx, y + ry]]) { const tx = a >> 4, ty = b >> 4; const t = this.tile(tx, ty); if (fly ? HIGH[t] || t === T.VOID : this.solidT(tx, ty)) return true; }
    if (fly) return false;
    return !!this.near(x, y, r + 16, p => {
      if (!p.solid) return false;
      if (p.box) return x + rx > p.bb[0] && x - rx < p.bb[2] && y + ry > p.bb[1] && y - ry < p.bb[3];
      const dx = x - p.x, dy = (y - p.y + 2) * 1.3, q = r + p.r; return dx * dx + dy * dy < q * q;
    });
  }
  move(a, dx, dy) {
    const r = a.r * .8, fly = a.fly; let mv = false;
    if (dx) { if (!this.hits(a.x + dx, a.y, r, fly)) { a.x += dx; mv = true; } else if (!dy) { for (const s of [-1, 1]) if (!this.hits(a.x + dx, a.y + s * 3, r, fly)) { a.y += s * Math.min(1, Math.abs(dx)); mv = true; break; } } }
    if (dy) { if (!this.hits(a.x, a.y + dy, r, fly)) { a.y += dy; mv = true; } else if (!dx) { for (const s of [-1, 1]) if (!this.hits(a.x + s * 3, a.y + dy, r, fly)) { a.x += s * Math.min(1, Math.abs(dy)); mv = true; break; } } }
    return mv;
  }
  clearLine(x1, y1, x2, y2) { const n = Math.ceil(dist(x1, y1, x2, y2) / 8); for (let i = 1; i < n; i++) { const t = i / n; if (HIGH[this.tile(lerp(x1, x2, t) >> 4, lerp(y1, y2, t) >> 4)]) return false; } return true; }
  terrainPx(px, py) {
    const t = this.tile(px >> 4, py >> 4); if (HARDEDGE[t]) return t;
    const wx = px + (vnoise(px * .085, py * .085) - .5) * 15 + (vnoise(px * .31 + 9, py * .31) - .5) * 4, wy = py + (vnoise(px * .085 + 53, py * .085 + 81) - .5) * 15 + (vnoise(px * .31, py * .31 + 40) - .5) * 4;
    const u = this.tile(wx >> 4, wy >> 4); return HARDEDGE[u] || u === T.VOID ? t : u;
  }
  chunk(cx, cy, make = true) { const k = cx * 1000 + cy; let c = this.chunks.get(k); if (!c && make) { c = paintChunk(this, cx, cy); this.chunks.set(k, c); if (this.chunks.size > 90) { const f = this.chunks.keys().next().value; this.chunks.delete(f); } } return c; }
  dirty(tx, ty) { this.chunks.delete((tx >> 4) * 1000 + (ty >> 4)); }
}

/* ---- ground painter ---- */
const FACE = 22;
function paintChunk(map, cx, cy) {
  const S = CPX, M = 7, B = FACE + 3, W = S + M * 2, H = S + M + B, x0 = cx * S - M, y0 = cy * S - M, tt = new Uint8Array(W * H), out = new Px(S, S), sea = map.season, inv = map.id !== 'world';
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tt[j * W + i] = map.terrainPx(x0 + i, y0 + j);
  const G = GROUND, win = sea === 'winter';
  const pals = []; pals[T.GRASS] = G[sea]; pals[T.FOREST] = G.forest[sea]; pals[T.DGRASS] = G.dgrass[sea]; pals[T.DIRT] = win && !inv ? G.dirtW : G.dirt; pals[T.SAND] = G.sand; pals[T.MUD] = G.mud; pals[T.SNOW] = G.snow; pals[T.ASH] = G.ash; pals[T.CAVE] = map.pal === 'ice' ? G.caveI : map.pal === 'fire' ? G.caveF : G.cave; pals[T.ICE] = G.ice; pals[T.SLAB] = G.slab; if (map.hc) { shorePals(map, pals); shoreHeights(map, cx, cy, tt, W, M); }
  const c = out.c;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const px = cx * S + x, py = cy * S + y, i = (y + M) * W + x + M, t = tt[i]; let col = 0;
    const hs = hash2(px, py);
    if (t === T.VOID) { c[y * S + x] = inv ? G.cwall[0] : R.black[0]; continue; }
    if (LIQ[t] && !(map.hc && tt[i - W] !== T.PLANK && tt[i - 2 * W] !== T.PLANK && tt[i - 3 * W] !== T.PLANK && tt[i - 4 * W] !== T.PLANK)) {
      let shore = 9; for (let d = 1; d <= 6 && shore === 9; d++) { if (!LIQ[tt[i - d]] || !LIQ[tt[i + d]] || !LIQ[tt[i - d * W]] || !LIQ[tt[i + d * W]]) shore = d; }
      const up = !LIQ[tt[i - W]] ? 1 : !LIQ[tt[i - 2 * W]] ? 2 : !LIQ[tt[i - 3 * W]] ? 3 : !LIQ[tt[i - 4 * W]] ? 4 : 0;
      if (t === T.LAVA) { if (up && up <= 3) col = G.rockA[3 - up]; else if (shore <= 2) col = R.fire[4]; else if (shore <= 4 && (px + py) % 2) col = R.fire[3]; }
      else if (up && up <= 4 && tt[i - up * W] !== T.SAND) col = up <= 1 ? mixc(R.soil[1], INK, .2) : up <= 3 ? R.soil[1 + (hs > .6 ? 1 : 0)] : R.blue[1];
      else if (shore === 1 || (shore === 2 && hs > .55)) col = R.ice[4]; else if (shore <= 4) col = (R.ice[3] & 0xffffff | 0x70000000) >>> 0;
      else if (t === T.DEEP) col = (u32('#132a5e') & 0xffffff | 0x78000000) >>> 0;
      c[y * S + x] = col; continue;
    }
    if (HIGH[t]) {
      let d = 0; while (d < FACE && HIGH[tt[i + (d + 1) * W]]) d++;
      const reg = REGK[map.reg[clamp(py >> 4, 0, map.h - 1) * map.w + clamp(px >> 4, 0, map.w - 1)]], RK = t === T.WALL ? R.stone : t === T.CWALL ? (map.pal === 'ice' ? G.caveI : map.pal === 'fire' ? G.caveF : G.cave) : reg === 'cinder' ? G.rockA : reg === 'frost' ? G.rockS : map.hc ? G.slate : G.rock;
      if (d < FACE) {
        if (t === T.WALL || map.pal === 'crypt') { col = brick(RK, px, FACE - d + (cy * S + y - (FACE - d)) * 0, 3); if (d < 3) col = mixc(col, INK, .35); if (d > FACE - 3) col = RK[4]; }
        else { const st = vnoise(px * .16, d * .09 + 3 + (py >> 6)), cr = vnoise(px * .35 + 7, d * .22), v = d / FACE * .34 + st * .62 + (cr < .24 ? -.3 : 0) + (d > FACE - 3 ? .3 : 0); col = RK[clamp(Math.floor(v * 5 + BAYER[(py & 3) * 4 + (px & 3)] * .6), 0, 4)]; if (d < 3) col = mixc(col, INK, .4); }
      } else if (t === T.CWALL) { const v = vnoise(px * .1, py * .1); col = G.cwall[v > .62 ? 2 : 1]; if (!HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]] || !HIGH[tt[i - 2 * W]]) col = G.cwall[4]; }
      else if (t === T.WALL) { const e = !HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]]; const e3 = !HIGH[tt[i - 5 * W]] || !HIGH[tt[i - 5]] || !HIGH[tt[i + 5]] || !HIGH[tt[i + (FACE + 1) * W]]; col = e ? R.stone[4] : e3 ? ((px + py) % 12 < 7 ? R.stone[3] : R.stone[1]) : R.stone[2]; }
      else {
        const v = fbm(px * .03, py * .03, 3) * .7 + vnoise(px * .2, py * .2) * .3, e = !HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]] || !HIGH[tt[i - 2 * W]];
        const green = reg !== 'cinder' && reg !== 'frost' && reg !== 'barrow' && v > .46; const P = green ? pals[T.GRASS] : RK; col = P[clamp(Math.floor(v * 5.4 + BAYER[(py & 3) * 4 + (px & 3)] * .8), 0, 4)]; if (e) col = RK[4]; if (reg === 'frost' && v > .4) col = G.snow[clamp(Math.floor(v * 5.5), 1, 4)];
      }
      c[y * S + x] = col; continue;
    }
    if (t === T.COBBLE) {
      const row = Math.floor(py / 6), ox = (row % 2) * 4, cxs = Math.floor((px + ox) / 8); let best = 99, b2 = 99, bh = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = row + a, cc = Math.floor((px + (((rr % 2) + 2) % 2) * 4) / 8) + b, hx = cc * 8 + 4 - (((rr % 2) + 2) % 2) * 4 + (hash2(cc, rr, 1) - .5) * 3, hy = rr * 6 + 3 + (hash2(cc, rr, 2) - .5) * 2, q = (px - hx) * (px - hx) * .8 + (py - hy) * (py - hy) * 1.35; if (q < best) { b2 = best; best = q; bh = hash2(cc, rr, 5); } else if (q < b2) b2 = q; }
      const P = win ? G.dirtW : R.stone, gap = Math.sqrt(b2) - Math.sqrt(best); col = gap < 1.05 ? (hs > .8 && !win ? pals[T.GRASS][1] : mixc(P[0], P[1], .55)) : P[best < 3 ? (bh > .5 ? 4 : 3) : bh > .66 ? 3 : bh < .2 ? 1 : 2]; col = mixc(col, R.sandstone[3], .16);
    } else if (t === T.PLANK) {
      const vert = map.tile((px >> 4), (py >> 4) - 1) === T.PLANK && map.tile((px >> 4) - 1, py >> 4) !== T.PLANK || map.tile((px >> 4), (py >> 4) + 1) === T.PLANK && map.tile((px >> 4) + 1, py >> 4) !== T.PLANK, a = vert ? py : px, b = vert ? px : py, k = Math.floor(a / 5);
      col = ((a % 5) + 5) % 5 === 4 ? G.plank[0] : G.plank[clamp(2 + (hash2(k, 3) > .6 ? 1 : 0) + (((a % 5) + 5) % 5 === 0 ? 1 : 0) - (hash2(k, b >> 3) > .85 ? 1 : 0), 1, 4)]; if (win && hs > .7) col = G.snow[3];
    } else if (t === T.SLAB) {
      const u = ((px % 16) + 16) % 16, v = ((py % 16) + 16) % 16, h = hash2(px >> 4, py >> 4, 6); col = u === 15 || v === 15 ? G.slab[0] : u === 0 || v === 0 ? G.slab[4] : G.slab[h > .7 ? 3 : h < .2 ? 1 : 2]; if (vnoise(px * .24, py * .24) > .78) col = G.slab[1];
    } else {
      const P = pals[t] || G.dirt; const n = vnoise(px * .017 + 3, py * .017) * .5 + vnoise(px * .07, py * .07 + 9) * .32 + vnoise(px * .26, py * .26) * .18; let v = .12 + n * .74;
      if (t === T.FLAT || LIQ[t] || map.hc && t === T.SAND) { c[y * S + x] = shoreColour(map, t, px, py, n, hs); continue; }
      if (t === T.SAND) v = .3 + n * .5 + Math.sin((px * .25 + py * .9) * .32 + vnoise(px * .05, py * .05) * 9) * .07;
      if (t === T.ICE) v = .35 + n * .4 + (((px + py * 2 + Math.floor(vnoise(px * .04, py * .04) * 60)) % 41) < 2 ? .35 : 0);
      if (t === T.ASH && vnoise(px * .11 + 70, py * .11) > .8 && Math.abs(vnoise(px * .2, py * .2 + 30) - .5) < .06) { c[y * S + x] = R.fire[hs > .5 ? 2 : 1]; continue; }
      col = P[clamp(Math.floor(v * 5 + BAYER[(py & 3) * 4 + (px & 3)] * .5), 0, 4)];
      if ((t === T.DIRT || t === T.CAVE) && hs > .985) col = P[hs > .993 ? 4 : 0];
      const e = EL[t];
      const s1 = tt[i + W], n1 = tt[i - W];
      if (e >= 4 && (EL[s1] < e && !HIGH[s1])) col = mixc(P[0], INK, .3); else if (e >= 4 && EL[tt[i + 2 * W]] < e && !HIGH[tt[i + 2 * W]]) col = P[1];
      else if (e >= 4 && EL[n1] < e && !HIGH[n1]) col = P[4];
      if (e >= 4 && ((EL[tt[i - 1]] < e && !HIGH[tt[i - 1]]) || (EL[tt[i + 1]] < e && !HIGH[tt[i + 1]]))) col = mixc(P[1], INK, .15);
    }
    /* shade under anything taller to the north */
    const e = EL[t]; let sh = 0; for (let d = 1; d <= 6; d++) { const u = tt[i - d * W]; if (HIGH[u]) { sh = d < 4 ? .42 : .24; break; } if (d <= 2 && EL[u] > e && EL[u] - e > .5 && !LIQ[u]) { sh = d === 1 ? .34 : .18; break; } }
    if (!sh && (HIGH[tt[i - 1]] || HIGH[tt[i + 1]] || HIGH[tt[i - 2]])) sh = .2;
    if (sh) col = mixc(col, INK, sh);
    c[y * S + x] = col;
  }
  const cv = out.canvas(), g = cv.getContext('2d'); decorate(map, g, cx, cy); return cv;
}

/* small ground stamps: tufts, flowers, pebbles */
const stamps = {};
function stamp(k, v, sea) {
  const key = k + v + sea; if (stamps[key]) return stamps[key];
  const p = new Px(14, 12, 7, 10), G = GROUND, gr = k === 'ftuft' ? G.forest[sea] : k === 'dtuft' ? G.dgrass[sea] : G[sea];
  if (k === 'tuft' || k === 'ftuft' || k === 'dtuft') { const n = 3 + v % 3; for (let i = 0; i < n; i++) { const x = (i - n / 2) * 1.6 + .6, h = 2 + (i * 7 + v * 3) % 4; p.line(x, 0, x + (i - n / 2) * .5, -h, i % 2 ? gr[4] : gr[0]); } }
  if (k === 'flower') { const C = { spring: [R.pink, R.yellow, R.white], summer: [R.red, R.yellow, R.blue], autumn: [R.orange, R.purple, R.red], winter: [R.ice, R.white, R.ice] }[sea][v % 3]; for (const [x, y] of [[-3, -2], [2, -4], [4, -1]].slice(0, 1 + v % 3)) { p.dot(x, y + 1, gr[0]); p.dot(x, y + 2, gr[0]); p.dot(x - 1, y, C[2]).dot(x + 1, y, C[2]).dot(x, y - 1, C[3]).dot(x, y + 1, C[1]).dot(x, y, R.yellow[4]); } }
  if (k === 'pebble') { for (let i = 0; i < 2 + v % 2; i++) { const x = -3 + i * 3.4, y = -1 - (i * 5 + v) % 4; p.ell(x, y, 1.6, 1.2, v % 2 ? R.stone : R.grey); } }
  if (k === 'leaf') { for (let i = 0; i < 4; i++) p.rect(-5 + (i * 5 + v * 3) % 10, -1 - (i * 3 + v) % 7, 2, 1, R.leafA[1 + (i + v) % 3]); }
  if (k === 'fern') { for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * .5; p.cap(0, 0, Math.cos(a) * 6, Math.sin(a) * 6, .9, .5, sea === 'winter' ? R.snow : R.leafD, { b: .1 }); } }
  if (k === 'crack') { p.line(-5, -2, -1, -4, G.cave[0]).line(-1, -4, 3, -1, G.cave[0]).line(-1, -4, 0, -8, G.cave[0]); }
  if (k === 'bone') { p.cap(-3, -2, 2, -3, .8, .8, R.bone); p.dot(-4, -3, R.bone[3]).dot(3, -4, R.bone[3]); }
  if (k === 'puddle') { p.ell(0, -3, 5, 2, R.bog, { lo: .5 }); p.dot(-2, -4, R.slime[4]); }
  if (k === 'drift') { p.ell(0, -2, 6, 2, R.snow, { lo: .3 }); }
  if (k === 'lily') { p.ell(0, -3, 4, 2.6, R.leaf, { clip: (x, y) => !(x > 0 && Math.abs(y) < x * .4) }); if (v % 2) { p.ell(-1, -4, 1.6, 1.3, R.pink); } }
  if (k === 'shell') { p.ell(0, -2, 1.8, 1.4, v % 2 ? R.pink : R.cream); }
  if (SHORE_STAMPS[k]) SHORE_STAMPS[k](p, v);
  return stamps[key] = p.canvas();
}
function decorate(map, g, cx, cy) {
  const sea = map.season;
  for (let ty = cy * CH - 1; ty <= cy * CH + CH; ty++) for (let tx = cx * CH - 1; tx <= cx * CH + CH; tx++) {
    const t = map.tile(tx, ty), h = hash2(tx, ty, 21), h2 = hash2(tx, ty, 22), v = Math.floor(h2 * 9); let k = null;
    if (t === T.GRASS) k = h < .3 ? 'tuft' : h > .94 ? 'flower' : null; else if (t === T.FOREST) k = h < .24 ? 'ftuft' : h < .34 ? 'fern' : h > .9 ? 'leaf' : null; else if (t === T.DGRASS) k = h < .25 ? 'dtuft' : h > .97 ? 'bone' : null;
    else if (t === T.DIRT) k = h < .07 ? 'pebble' : null; else if (t === T.MUD) k = h < .12 ? 'puddle' : h < .2 ? 'dtuft' : null; else if (t === T.SNOW) k = h < .1 ? 'drift' : h < .14 ? 'pebble' : null; else if (t === T.CAVE) k = h < .1 ? 'pebble' : h < .16 ? 'crack' : h > .985 ? 'bone' : null; else if (t === T.SAND) k = h < .05 ? 'shell' : h < .1 ? 'pebble' : null; else if (t === T.WATER && map.region(tx * 16, ty * 16) === 'swamp') k = h < .22 ? 'lily' : null; else if (t === T.ASH) k = h < .08 ? 'pebble' : h > .98 ? 'bone' : null; else if (t === T.FLAT) k = flatStamp(h, h2); else if (t === T.SLAB) k = h < .05 ? 'pebble' : h > .98 ? 'bone' : null;
    if (map.soil.has(ty * map.w + tx) || map.id === 'world' && t === T.SAND && tx >= RING.x0 && tx < RING.x1 && ty >= RING.y0 && ty < RING.y1) k = null;
    if (k) g.drawImage(stamp(k, v, sea), (tx - cx * CH) * 16 + Math.floor(h2 * 10) - 4, (ty - cy * CH) * 16 + Math.floor(hash2(tx, ty, 23) * 8) - 2);
  }
  if (map.id === 'world') listsGround(g, cx, cy);
}
/* animated liquid tiles */
const liquid = { water: [], lava: [], swamp: [] };
function makeLiquids() {
  const N = 64, pal = { water: ramp('#24559a', '#2d66ac', '#3a79bd', '#5193cf', '#86c4e6'), lava: ramp('#8e1c1a', '#c23318', '#e8601c', '#fb9a2c', '#ffe27a'), swamp: ramp('#26382f', '#2f4636', '#3a563d', '#4b6b47', '#6d8f58') };
  for (const k of Object.keys(pal)) for (let f = 0; f < 8; f++) {
    const p = new Px(N, N), q = f / 8 * TAU;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const a = x / N * TAU, b = y / N * TAU, v = Math.sin(a * 2 + Math.sin(b * 3 + q) * 1.4 + q) + Math.sin(b * 4 + Math.sin(a * 2 - q) * 1.7) * .8 + Math.sin(a * 5 + b * 3 - q) * .4;
      const l = k === 'lava' ? (Math.abs(v) < .3 ? 4 : Math.abs(v) < .7 ? 3 : v > 1.3 ? 1 : 2) : v > 1.72 ? 4 : v > 1.2 ? 3 : v < -1.1 ? 0 : v < .1 ? 1 : 2; p.c[y * N + x] = pal[k][l];
    }
    liquid[k].push(p.canvas());
  }
}

/* ---- scenery factories ---- */
let propId = 1;
const deco = (m, k, tx, ty, o = {}) => m.add(Object.assign({ id: propId++, k, x: tx * 16, y: ty * 16, spr: () => propSprite(k), r: 5, solid: 1 }, o));
function addTree(m, kind, x, y, v) {
  const S = () => m.season, spr = { oak: () => treeOak(S(), v), pine: () => treePine(v % 3, S() === 'winter' || m.region(x, y) === 'frost'), snow: () => treePine(v % 3, true), char: () => v % 2 ? treeDead(v % 4, 'char') : treePine(v % 3, 'char'), dead: () => treeDead(v % 4), bog: () => v % 2 ? treeDead(v % 4, 'bog') : treeWillow(v % 3) }[kind];
  return m.add({ id: propId++, k: 'tree', kind, v, x, y, spr, r: 5, solid: 1, hp: kind === 'dead' || kind === 'char' ? 24 : 36, max: 36, sway: kind === 'oak' || kind === 'pine' || kind === 'snow' || kind === 'bog', tall: 1 });
}
function addRock(m, x, y, size, ore, pal) { return m.add({ id: propId++, k: 'rock', x, y, size, ore, v: Math.floor(hash2(x, y) * 5), pal: pal || 'stone', spr() { return rock(this.size, this.pal, this.v, this.ore); }, r: [4, 6.5, 11][size], solid: 1, hp: [10, 24, 60][size] * (ore ? { copper: 1.2, iron: 1.9, moon: 3.2, ember: 5, coal: 1.2, gem: 2.2, gold: 2 }[ore] : 1) }); }
const addWeed = (m, x, y, v) => m.add({ id: propId++, k: 'weed', x, y, v, spr: () => weed(v % 4, m.season), r: 4, solid: 0, hp: 1, sway: 1 });
const addBush = (m, x, y, v) => m.add({ id: propId++, k: 'bush', x, y, v, spr: () => bush(m.season, v % 4), r: 7, solid: 1, hp: 14, sway: 1 });
const addForage = (m, x, y, k, it) => m.add({ id: propId++, k: 'forage', x, y, it, spr: () => forage(k), r: 3, solid: 0, act: 'pick' });
function addHouse(m, key, tx, ty, o = {}) {
  const H = HOUSES[key], w = H.w; return m.add(Object.assign({ id: propId++, k: 'house', key, x: tx * 16, y: ty * 16, spr: lit => houseSprite(key, lit), box: [-w / 2, -20, w, 20], solid: 1, tall: 1, smoke: H.chim != null ? [H.chim, -(H.wh + H.rh + 14)] : null, win: 1 }, o));
}

/* ---- the overworld ---- */
const FARM = { x0: 38, y0: 97, x1: 76, y1: 127, house: [64, 103], bin: [69.6, 103.2] };
const TOWNR = { x0: 84, y0: 87, x1: 127, y1: 131 };
const POI = { town: [105, 112], mine: [109, 63.5], pier: [100, 178], crypt: [178, 90], frost: [70, 24], cinder: [176, 30], hut: [150, 145], gob: [143, 78], bandit: [150, 122], corsair: [56, 172], boss: { mossback: [70, 143], silkmother: [22, 66], oldroot: [16, 128], sirhollow: [178, 97], jarl: [66, 20], ashwyrm: [184, 26] } };
const WAYSTONES = [['town', 'Hearthmoor', 110, 113], ['delve', 'Old Delve', 113, 67], ['wood', 'Whisperwood', 34, 98], ['coast', 'Saltmere Pier', 104, 174], ['barrow', 'The Barrows', 162, 104], ['fen', 'Mirefen', 153, 150], ['frost', 'Frostfell', 82, 40], ['cinder', 'Cinderwaste', 160, 50]];

function genWorld() {
  const W = 208, H = 208, m = new GameMap('world', W, H), r = RNG(7071), idx = k => REGK.indexOf(k);
  const cen = [['meadow', 104, 116, 1.15], ['meadow', 112, 150, 1], ['farm', 57, 112, .62], ['forest', 20, 96, 1], ['forest', 22, 140, .9], ['forest', 24, 62, .8], ['barrow', 176, 104, 1.02], ['swamp', 172, 160, 1.02], ['frost', 74, 24, 1.05], ['frost', 40, 28, .9], ['cinder', 178, 34, 1.06], ['coast', 96, 184, .9], ['coast', 50, 182, .8], ['hills', 116, 66, .82], ['meadow', 146, 78, .7]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x + (fbm(x * .05, y * .05, 3) - .5) * 26, wy = y + (fbm(x * .05 + 40, y * .05 + 40, 3) - .5) * 26; let b = 1e9, k = 'meadow';
    for (const c of cen) { const d = Math.hypot(wx - c[1], wy - c[2]) / c[3]; if (d < b) { b = d; k = c[0]; } }
    if (x >= FARM.x0 - 2 && x <= FARM.x1 + 2 && y >= FARM.y0 - 2 && y <= FARM.y1 + 2) k = 'farm'; else if (k === 'farm') k = 'meadow';
    if (x >= TOWNR.x0 - 1 && x <= TOWNR.x1 + 1 && y >= TOWNR.y0 - 1 && y <= TOWNR.y1 + 1) k = 'town';
    const i = y * W + x; m.reg[i] = idx(k);
    let t = { meadow: T.GRASS, farm: T.GRASS, town: T.GRASS, forest: T.FOREST, barrow: T.DGRASS, swamp: T.MUD, frost: T.SNOW, cinder: T.ASH, coast: T.GRASS, hills: T.GRASS }[k];
    const n = fbm(x * .08 + 11, y * .08 + 5, 4), n2 = fbm(x * .11 + 90, y * .11 + 33, 3);
    if (k === 'swamp' && n > .56) t = T.WATER; else if (k === 'swamp' && n2 > .56) t = T.DGRASS;
    if (k === 'frost' && n > .62) t = T.ICE; if (k === 'cinder' && n > .61) t = T.LAVA;
    if (k === 'hills' && n2 > .57) t = T.ROCK; if ((k === 'frost' || k === 'cinder') && n2 > .59) t = T.ROCK; if (k === 'forest' && n2 > .66) t = T.ROCK; if (k === 'barrow' && n2 > .66) t = T.ROCK; if (k === 'meadow' && n > .69) t = T.WATER;
    const sea = 180 + (fbm(x * .06, 3, 3) - .5) * 14; if (k === 'coast' || y > sea - 8) { if (y > sea + 5) t = T.DEEP; else if (y > sea) t = T.WATER; else if (y > sea - 7 - n * 5) t = T.SAND; }
    const edge = Math.min(x, W - 1 - x, y) + (fbm(x * .13, y * .13, 2) - .5) * 6; if (edge < 4 && y < sea) t = T.ROCK;
    m.t[i] = t;
  }
  /* river from the snows to the sea */
  const carve = (pts, w, tile, brush) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(dist(ax, ay, bx, by) * 2); for (let s = 0; s <= n; s++) { const t = s / n, wob = (fbm(ax + s * .11, ay + 7, 2) - .5) * 5 * Math.sin(t * Math.PI), dx = by - ay, dy = ax - bx, l = Math.hypot(dx, dy) || 1; const x = lerp(ax, bx, t) + dx / l * wob, y = lerp(ay, by, t) + dy / l * wob; const ww = w + (vnoise(s * .2, i * 9) - .5) * .8; for (let j = Math.floor(y - ww); j <= y + ww; j++) for (let k = Math.floor(x - ww); k <= x + ww; k++) if (dist(k + .5, j + .5, x, y) <= ww) brush(k, j, tile); } } };
  carve([[100, 34], [118, 52], [126, 70], [133, 92], [132, 112], [138, 134], [130, 156], [124, 184]], 2.5, T.WATER, (x, y, t) => { if (m.tile(x, y) !== T.DEEP) m.set(x, y, t); });
  const road = (x, y) => { const t = m.tile(x, y); if (t === T.WATER || t === T.DEEP) m.set(x, y, T.PLANK); else if (t === T.LAVA) m.set(x, y, T.ASH); else if (t !== T.PLANK) m.set(x, y, T.DIRT); };
  const roads = [[[84, 110], [77, 110]], [[127, 110], [134, 110], [148, 106], [162, 103], [177, 101]], [[105, 131], [106, 146], [100, 160], [100, 178]], [[93, 88], [96, 78], [108, 70], [109, 65]], [[96, 78], [86, 60], [82, 42], [72, 30]], [[37, 110], [28, 104], [24, 90], [23, 72]], [[28, 104], [22, 116], [17, 126]], [[134, 110], [140, 98], [142, 82], [150, 62], [160, 50], [174, 34]], [[148, 106], [152, 124], [152, 146]], [[80, 110], [78, 130], [71, 141]], [[100, 160], [80, 168], [60, 172]]];
  for (const p of roads) carve(p, 1.35, T.DIRT, road);
  /* pier */
  for (let y = 172; y < 194; y++) for (let x = 99; x < 102; x++) { const t = m.tile(x, y); if (t === T.WATER || t === T.DEEP || y > 180) m.set(x, y, T.PLANK); } for (let x = 95; x < 106; x++) for (let y = 191; y < 194; y++) m.set(x, y, T.PLANK);

  /* the town */
  const X0 = TOWNR.x0, Y0 = TOWNR.y0, X1 = TOWNR.x1, Y1 = TOWNR.y1;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const cx = Math.min(x - X0, X1 - x), cy = Math.min(y - Y0, Y1 - y), cor = cx + cy < 5;
    if (cor && cx + cy < 3) { m.set(x, y, T.GRASS); continue; }
    const wall = cx < 1 || cy < 2 || cor; m.set(x, y, wall ? T.WALL : T.GRASS);
  }
  const gate = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.set(i, j, T.COBBLE); };
  gate(X0 - 1, 108, 4, 4); gate(X1 - 2, 108, 4, 4); gate(103, Y1 - 3, 4, 5); gate(91, Y0 - 1, 4, 5);
  const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.tile(x, y) !== T.WALL) m.set(x, y, T.COBBLE); };
  pave(X0 + 1, 109, X1 - 1, 110); pave(104, 97, 106, Y1 - 2); pave(92, Y0 + 2, 93, 110);
  for (let y = 101; y <= 120; y++) for (let x = 94; x <= 116; x++) if (Math.hypot((x - 105) / 10.5, (y - 110.5) / 8.4) < 1) m.set(x, y, T.COBBLE);
  pave(96, 119, 114, 120); pave(100, 97, 110, 98); pave(88, 118, 97, 118); pave(113, 122, 115, 122);

  /* the homestead */
  for (let y = FARM.y0; y <= FARM.y1; y++) for (let x = FARM.x0; x <= FARM.x1; x++) { m.set(x, y, T.GRASS); if (dist(x, y, 46, 119) < 4.6 + vnoise(x * .4, y * .4)) m.set(x, y, T.WATER); if (Math.hypot((x - 57) / 11, (y - 112) / 7) < 1 && vnoise(x * .3, y * .3) > .3) m.set(x, y, T.DIRT); }
  for (let x = 60; x <= 76; x++) for (let y = 109; y <= 110; y++) m.set(x, y, T.DIRT); for (let y = 103; y < 110; y++) for (let x = 63; x < 65; x++) m.set(x, y, T.DIRT);

  /* clearings round the landmarks */
  const clear = (x, y, rad, t) => { for (let j = Math.floor(y - rad); j <= y + rad; j++) for (let i = Math.floor(x - rad); i <= x + rad; i++) if (dist(i, j, x, y) < rad) m.set(i, j, t); };
  clear(109, 66.5, 5, T.DIRT); clear(178, 98, 9, T.SLAB); clear(66, 21, 8, T.SNOW); clear(184, 27, 11, T.ASH); clear(22, 66, 7, T.FOREST); clear(16, 128, 7, T.FOREST); clear(70, 143, 6, T.GRASS); clear(143, 78, 6, T.DIRT); clear(150, 122, 5, T.DIRT); clear(56, 172, 6, T.SAND); clear(150, 145, 5, T.MUD);
  for (let i = 98; i <= 120; i++) for (let j = 56; j <= 62; j++) if (dist(i, j, 109, 56) < 11 - Math.abs(j - 58) * .5) m.set(i, j, T.ROCK);
  for (const w of WAYSTONES) clear(w[2], w[3], 2.2, m.reg[w[3] * W + w[2]] === idx('town') ? T.COBBLE : T.DIRT);

  /* buildings */
  m.add({ id: propId++, k: 'keep', x: 105.5 * 16, y: 95 * 16, spr: lit => keep(lit), box: [-100, -26, 200, 26], solid: 1, tall: 1, win: 1 });
  m.add({ id: propId++, k: 'chapel', x: 117.6 * 16, y: 120.4 * 16, spr: lit => chapel(lit), box: [-60, -22, 118, 22], solid: 1, tall: 1, win: 1 });
  addHouse(m, 'tavern', 91.5, 105.6); addHouse(m, 'smithy', 119.6, 105.2, { forge: 1 }); addHouse(m, 'shop', 90.6, 115.6); addHouse(m, 'carpenter', 95.4, 124.8); addHouse(m, 'cottage', 111.6, 127.6); addHouse(m, 'cottageB', 121.4, 127.4); addHouse(m, 'cottage', 122, 114); addHouse(m, 'cottageB', 88, 97.4); addHouse(m, 'hut', 151.4, 145);
  m.farmhouse = addHouse(m, 'farm', FARM.house[0], FARM.house[1], { act: 'sleep' }); deco(m, 'bin', FARM.bin[0], FARM.bin[1], { box: [-14, -10, 28, 10], act: 'bin' });
  m.add({ id: propId++, k: 'mill', x: 84 * 16, y: 141 * 16, spr: () => houseSprite('mill'), box: [-23, -18, 46, 18], solid: 1, tall: 1, sail: 1 }); clear(84, 142.6, 2, T.DIRT);
  deco(m, 'minemouth', POI.mine[0], POI.mine[1], { box: [-40, -30, 80, 26], act: 'mine', tall: 1, glow: 1 }); deco(m, 'crypt', POI.crypt[0], POI.crypt[1], { box: [-32, -30, 64, 30], tall: 1 });
  deco(m, 'fountain', 105.5, 111.6, { box: [-29, -16, 58, 18], act: 'water' }); deco(m, 'board', 100.4, 105.6, { box: [-15, -5, 30, 5], act: 'board' }); deco(m, 'well', 71.5, 106.4, { r: 13, act: 'water' });
  deco(m, 'stall', 98.4, 113.4, { box: [-25, -12, 50, 12] }); deco(m, 'stallR', 112.6, 108, { box: [-25, -12, 50, 12] }); deco(m, 'cart', 98, 117, { box: [-18, -8, 34, 8] }); deco(m, 'statue', 105.5, 102.4, { box: [-13, -12, 26, 12] });
  m.add({ id: propId++, k: 'jwagon', x: 97.4 * 16, y: 102.2 * 16, spr: () => jwagon(Math.floor(G.clock * 2.4) % 4), box: [-32, -13, 64, 13], solid: 1, tall: 1, light: [-8, -32, 44, 'warm'], lampy: 1 });
  deco(m, 'anvil', 117.4, 106.8, { r: 8, act: 'forge' }); deco(m, 'furnace', 122.8, 106.4, { r: 10, act: 'forge', light: [0, -8, 46, 'fire'] }); deco(m, 'cookpot', 94.8, 107.2, { r: 8, act: 'cook', light: [0, -6, 40, 'fire'] }); deco(m, 'cookpot', 67.8, 105.2, { r: 8, act: 'cook', light: [0, -6, 40, 'fire'] }); deco(m, 'furnace', 60.4, 104.4, { r: 10, act: 'forge', light: [0, -8, 46, 'fire'] });
  for (const [x, y] of [[96, 108], [96, 112], [115, 108], [115, 112], [103, 118], [108, 118], [103, 99], [108, 99], [88, 108], [122, 108], [101, 126], [109, 122.4], [72, 108], [66.4, 111.2], [98.6, 175], [102.4, 175], [98.6, 190], [102.4, 186]]) deco(m, 'lamp', x, y, { r: 3, light: [0, -31, 62, 'warm'], lampy: 1 });
  for (const [x, y] of [[88.6, 107.4], [89.3, 107.8], [114.6, 105.4], [99.6, 125.6], [106, 175.6], [96.6, 176], [146.2, 121], [58.4, 170.6]]) deco(m, 'barrel', x, y, { r: 6, hp: 12, k: 'crate', loot: 1 }); for (const [x, y] of [[100.6, 126.2], [87.6, 117.8], [94, 175.4], [140.6, 76], [54, 171], [152.6, 120.2]]) deco(m, 'crate', x, y, { r: 7, hp: 14, k: 'crate', loot: 1 });
  for (const [x, y] of [[94.6, 116], [107.6, 120.8], [103, 120.8], [97, 104.6]]) deco(m, 'flowerbed', x, y, { box: [-15, -7, 30, 7] }); for (const [x, y] of [[100.5, 97.8], [110.5, 97.8]]) deco(m, 'banner', x, y, { r: 3 }); for (const [x, y] of [[88.6, 98.4], [87.2, 143], [80.6, 142.4], [58, 101.4]]) deco(m, 'hay', x, y, { box: [-12, -9, 24, 9] });
  for (let i = 0; i < 10; i++) deco(m, 'gravestone' + (i % 3), 113 + (i % 5) * 2.1, 124 + Math.floor(i / 5) * 2.2, { r: 5 });
  deco(m, 'sign', 78.4, 108.6, { r: 3, text: 'West: Your homestead. East: Hearthmoor.' }); deco(m, 'sign', 99.4, 80, { r: 3, text: 'North-east: Old Delve. North-west: Frostfell. Mind the raiders.' }); deco(m, 'sign', 136.6, 108, { r: 3, text: 'East: The Barrowfields. North: goblins, then worse. South: Mirefen.' }); deco(m, 'sign', 33.6, 107.6, { r: 3, text: 'WHISPERWOOD. Do not whisper back.' });
  for (const w of WAYSTONES) deco(m, 'waystone', w[2], w[3], { r: 8, act: 'way', way: w[0], light: [0, -20, 44, 'ice'] });
  deco(m, 'boat', 95.6, 184, { r: 0, solid: 0 }); deco(m, 'boat', 105.6, 188.4, { r: 0, solid: 0 });
  /* camps */
  const camp = (x, y, tent, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + .5; deco(m, tent, x + Math.cos(a) * 4, y + Math.sin(a) * 3.2, { box: [-20, -10, 40, 10], tall: 1 }); } m.add({ id: propId++, k: 'campfire', x: x * 16, y: y * 16, anim: campfire, r: 7, solid: 1, light: [0, -8, 80, 'fire'], act: 'cook' }); };
  camp(143, 78, 'tentG', 4); camp(150, 122, 'tent', 3); camp(56, 172, 'tent', 3); camp(66, 20.5, 'tentG', 4);
  for (const [x, y] of [[171.6, 95], [184.4, 95], [171.6, 101], [184.4, 101]]) { deco(m, 'column', x, y, { r: 6, tall: 1 }); } for (const [x, y] of [[173.4, 92], [182.6, 92], [174, 104], [182, 104]]) m.add({ id: propId++, k: 'torch', x: x * 16, y: y * 16, anim: torchSpr, r: 2, solid: 1, light: [0, -20, 60, 'ice'] });
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 11 + r() * 22, x = 177 + Math.cos(a) * d, y = 100 + Math.sin(a) * d * .8; if (m.tile(x | 0, y | 0) === T.DGRASS) deco(m, 'gravestone' + r.int(0, 2), x, y, { r: 5 }); }
  for (let i = 0; i < 16; i++) { const x = 184 + r.range(-13, 13), y = 27 + r.range(-10, 11); if (dist(x, y, 184, 27) > 8 && m.tile(x | 0, y | 0) === T.ASH) deco(m, 'bones', x, y, { r: 0, solid: 0 }); }

  /* fence the farm, leaving gates */
  for (let x = FARM.x0; x <= FARM.x1; x++) for (const y of [FARM.y0, FARM.y1]) if (x % 1 === 0) m.add({ id: propId++, k: 'fence', x: x * 16 + 8, y: y * 16 + 12, spr: () => fence('h'), r: 6, box: [-8, -5, 16, 5], solid: 1 });
  for (let y = FARM.y0 + 1; y < FARM.y1; y++) for (const x of [FARM.x0, FARM.x1]) if (!(y >= 108 && y <= 112)) m.add({ id: propId++, k: 'fence', x: x * 16 + 8, y: y * 16 + 14, spr: () => fence('v'), r: 4, box: [-2, -15, 4, 16], solid: 1 });

  /* scatter the wild */
  const free = (x, y, q) => !m.hits(x, y, q || 9) && !m.near(x, y, 26, p => p.k !== 'weed' && dist(p.x, p.y, x, y) < 17);
  const near = (tx, ty) => dist(tx, ty, 109, 66) < 5 || dist(tx, ty, 178, 97) < 11 || dist(tx, ty, 184, 27) < 10 || dist(tx, ty, 66, 21) < 8 || dist(tx, ty, 143, 78) < 6 || dist(tx, ty, 150, 122) < 6 || dist(tx, ty, 56, 172) < 6 || dist(tx, ty, 22, 66) < 7 || dist(tx, ty, 16, 128) < 7 || dist(tx, ty, 70, 143) < 6 || dist(tx, ty, 150, 146) < 5;
  for (let ty = 3; ty < H - 3; ty++) for (let tx = 3; tx < W - 3; tx++) {
    const t = m.tile(tx, ty), k = REGK[m.reg[ty * W + tx]]; if (SOLID[t] || t === T.DIRT || t === T.COBBLE || t === T.PLANK || t === T.WALL || t === T.SLAB || t === T.ICE) continue; if (near(tx, ty)) continue;
    if (m.tile(tx, ty + 1) === T.DIRT || m.tile(tx + 1, ty) === T.DIRT) continue;
    const q = r(), x = tx * 16 + r.range(3, 13), y = ty * 16 + r.range(4, 14), v = r.int(0, 11), dens = fbm(tx * .09, ty * .09, 3);
    if (k === 'town') { if (q < .05 && free(x, y, 8) && ty > 88 && !m.near(x, y, 90, p => (p.k === 'house' || p.k === 'chapel' || p.k === 'keep' || p.k === 'jwagon') && x > p.bb[0] - 30 && x < p.bb[2] + 30 && y > p.bb[1] - 10 && y < p.bb[3] + 74) && !Object.values(NPCS).some(n => dist(n.x * 16, n.y * 16, x, y) < 44)) (q < .025 ? addTree(m, 'oak', x, y, v) : addBush(m, x, y, v)); continue; }
    if (k === 'farm') {
      const f = Math.hypot((tx - 62) / 9, (ty - 106) / 7) < 1; if (f) continue;
      if (q < .05) { if (free(x, y)) addTree(m, r() < .8 ? 'oak' : 'pine', x, y, v); } else if (q < .1) { if (free(x, y, 6)) addRock(m, x, y, r.int(0, 1)); } else if (q < .24) addWeed(m, tx * 16 + 8, ty * 16 + 12, v); else if (q < .25 && free(x, y)) m.add({ id: propId++, k: 'log', x, y, spr: logSpr, r: 9, solid: 1, hp: 60 }); continue;
    }
    const tr = { meadow: .018 + (dens > .56 ? .1 : 0), forest: .13 + (dens > .5 ? .09 : 0), barrow: .035, swamp: .07, frost: .06 + (dens > .55 ? .09 : 0), cinder: .035, coast: .02, hills: .04 }[k] || 0;
    if (q < tr) { if (free(x, y)) addTree(m, k === 'forest' ? (r() < .55 ? 'pine' : 'oak') : k === 'barrow' ? 'dead' : k === 'swamp' ? 'bog' : k === 'frost' ? 'snow' : k === 'cinder' ? 'char' : k === 'hills' ? (r() < .6 ? 'pine' : 'oak') : 'oak', x, y, v); }
    else if (q < tr + .012 + (k === 'hills' || k === 'cinder' ? .03 : 0)) { if (free(x, y, 6)) addRock(m, x, y, r.int(0, k === 'hills' ? 2 : 1), k === 'hills' && r() < .2 ? (r() < .7 ? 'copper' : 'coal') : k === 'cinder' && r() < .1 ? 'ember' : k === 'frost' && r() < .2 ? 'moon' : null, k === 'cinder' ? 'black' : 'stone'); }
    else if (q < tr + .03) { if (k !== 'cinder' && k !== 'frost' && free(x, y, 7)) addBush(m, x, y, v); }
    else if (q < tr + .05 && (k === 'meadow' || k === 'forest' || k === 'hills' || k === 'coast')) addWeed(m, x, y, v);
    else if (q < tr + .054 && k === 'forest') { if (free(x, y, 8)) m.add({ id: propId++, k: 'log', x, y, spr: logSpr, r: 9, solid: 1, hp: 60 }); }
    else if (q < tr + .058 && k === 'swamp') deco(m, 'reeds', x / 16, y / 16, { r: 0, solid: 0, sway: 1 });
    else if (q < tr + .062 && (k === 'forest' || k === 'swamp')) m.add({ id: propId++, k: 'mush', x, y, spr: () => mushroom(v % 3, v % 2 ? 'red' : 'purple'), r: 0, solid: 0 });
    else if (q < tr + .06 && k === 'frost') deco(m, 'crystal', x / 16, y / 16, { r: 6, light: [0, -12, 30, 'ice'] });
  }
  buildLists(m); for (const [x, y] of [[143.2, 84.2], [150.4, 65.4], [137.6, 74.4]]) { for (const p of m.props.slice()) if (Math.abs(p.x - x * 16) < 46 && Math.abs(p.y - y * 16) < 18 && ['tree', 'rock', 'weed', 'bush', 'log', 'mush'].includes(p.k)) m.remove(p); deco(m, 'swagline', x, y, { r: 0, solid: 0, tall: 1 }); }
  buildPost(m);
  /* mobs */
  const sp = (t, x, y, rad, n, o) => m.spawns.push(Object.assign({ t, x: x * 16, y: y * 16, rad: rad * 16, n, live: [], timer: 0, resp: 26 }, o));
  sp('rat', 92, 142, 8, 6); sp('rat', 90, 163, 6, 5); sp('rat', 78, 96, 6, 4); sp('slime', 111, 163, 6, 5); sp('slime', 78, 156, 8, 5); sp('slime', 120, 80, 6, 4); sp('boar', 86, 154, 8, 3); sp('boar', 146, 92, 6, 3); sp('boar', 62, 134, 6, 2);
  sp('goblin', 143, 79, 5, 5); sp('gobarch', 143, 76, 6, 3); sp('goblin', 150, 68, 5, 3); sp('bat', 104, 72, 6, 4); sp('bat', 118, 68, 6, 3); sp('wolf', 26, 96, 8, 4); sp('wolf', 18, 112, 8, 4); sp('wolf', 30, 120, 7, 3); sp('spider', 24, 78, 7, 5); sp('spider', 32, 62, 7, 4); sp('bear', 12, 104, 6, 2); sp('bear', 26, 146, 7, 2);
  sp('bandit', 150, 122, 5, 4); sp('cutthroat', 152, 118, 5, 2); sp('bandit', 144, 134, 5, 3); sp('crab', 84, 176, 7, 5); sp('crab', 116, 176, 6, 4); sp('corsair', 56, 172, 6, 5); sp('corsair', 46, 176, 5, 3);
  sp('skeleton', 166, 108, 7, 5); sp('skeleton', 186, 112, 7, 5); sp('skelarch', 176, 116, 7, 3); sp('ghost', 190, 96, 7, 4); sp('ghost', 166, 90, 7, 3); sp('hollow', 178, 100, 6, 3); sp('ooze', 164, 154, 8, 5); sp('ooze', 182, 164, 8, 4); sp('witch', 176, 150, 7, 3); sp('witch', 170, 172, 6, 2); sp('ogre', 188, 150, 7, 2); sp('ogre', 160, 168, 6, 2);
  sp('frostwolf', 82, 32, 7, 5); sp('frostwolf', 50, 34, 8, 4); sp('raider', 66, 22, 6, 5); sp('raider', 52, 20, 6, 3); sp('yeti', 38, 26, 7, 2); sp('yeti', 92, 18, 6, 2); sp('imp', 164, 46, 7, 5); sp('imp', 180, 44, 7, 4); sp('cultist', 170, 30, 6, 4); sp('golem', 192, 44, 6, 2); sp('golem', 166, 20, 6, 2);
  for (const k of Object.keys(POI.boss)) if (!MOBS[k].lists) sp(k, POI.boss[k][0], POI.boss[k][1], 1, 1, { resp: k === 'ashwyrm' ? 420 : 150, boss: 1 });
  for (const k of Object.keys(NPCS)) { const n = NPCS[k]; if (!n.map && m.hits(n.x * 16, n.y * 16, 5)) console.warn('npc blocked', k); }
  return m;
}

/* ---- the mine: endless floors ---- */
function genMine(floor, seed) {
  const W = 46, H = 40, r = RNG((seed + floor * 7919) >>> 0), m = new GameMap('mine', W, H), boss = floor % 10 === 0; m.floor = floor; m.dark = true; m.pal = floor > 20 ? 'fire' : floor > 10 ? 'ice' : 'earth';
  let g = new Uint8Array(W * H); const at = (a, x, y) => x < 2 || y < 3 || x >= W - 2 || y >= H - 2 ? 1 : a[y * W + x];
  if (boss) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = Math.hypot((x - W / 2) / 15, (y - H / 2) / 12) + (vnoise(x * .4, y * .4) - .5) * .2 < 1 ? 0 : 1; }
  else { for (let i = 0; i < W * H; i++) g[i] = r() < .44 ? 1 : 0; for (let n = 0; n < 5; n++) { const o = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let c = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) c += at(g, x + i, y + j); o[y * W + x] = c >= 5 ? 1 : 0; } g = o; } }
  /* keep the biggest cavern */
  const seen = new Int32Array(W * H).fill(-1); let best = [], id = 0;
  for (let s = 0; s < W * H; s++) { if (at(g, s % W, (s / W) | 0) || seen[s] >= 0) continue; const q = [s], cells = []; seen[s] = id; while (q.length) { const c = q.pop(); cells.push(c); const x = c % W, y = (c / W) | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + j) * W + x + i; if (!at(g, x + i, y + j) && seen[k] < 0) { seen[k] = id; q.push(k); } } } id++; if (cells.length > best.length) best = cells; }
  if (best.length < 260) return genMine(floor, seed + 101);
  m.t.fill(T.CWALL); m.reg.fill(REGK.indexOf('mine')); const open = new Set(best); for (const c of best) m.t[c] = T.CAVE;
  /* widen one-tile pinches */
  for (const c of best) { const x = c % W, y = (c / W) | 0; if (y > 3 && m.tile(x, y - 1) === T.CWALL && m.tile(x, y + 1) === T.CWALL) { m.set(x, y - 1, T.CAVE); open.add(c - W); } }
  const cells = [...open], ok = c => { const x = c % W, y = (c / W) | 0; return !SOLID[m.tile(x, y - 1)] && !SOLID[m.tile(x, y + 1)] && !SOLID[m.tile(x - 1, y)] && !SOLID[m.tile(x + 1, y)]; }, good = cells.filter(ok);
  let up = boss ? Math.floor(H / 2 + 8) * W + W / 2 : good.reduce((a, c) => (c / W | 0) > (a / W | 0) ? c : a, good[0]); m.up = [(up % W) * 16 + 8, (up / W | 0) * 16 + 12];
  deco(m, 'ladderUp', m.up[0] / 16, m.up[1] / 16 - .4, { r: 5, act: 'mineup', solid: 0, light: [0, -16, 56, 'warm'] }); m.start = [m.up[0], m.up[1] + 6];
  if (m.pal !== 'earth') for (const c of cells) { const x = c % W, y = (c / W) | 0; if (!boss && vnoise(x * .24 + floor * 3, y * .24) > .74 && dist(x, y, up % W, up / W | 0) > 5) m.set(x, y, m.pal === 'fire' ? T.LAVA : T.ICE); }
  const far = good.filter(c => dist((c % W), (c / W) | 0, up % W, (up / W) | 0) > 6 && m.t[c] === T.CAVE), take = () => far.splice(Math.floor(r() * far.length), 1)[0];
  const D = floor, oreFor = () => { const q = r(); if (D > 20) return q < .32 ? 'ember' : q < .5 ? 'moon' : q < .66 ? 'coal' : q < .75 ? 'gem' : null; if (D > 10) return q < .3 ? 'moon' : q < .46 ? 'iron' : q < .62 ? 'coal' : q < .7 ? 'gem' : null; if (D > 4) return q < .34 ? 'iron' : q < .5 ? 'copper' : q < .64 ? 'coal' : q < .67 ? 'gem' : null; return q < .36 ? 'copper' : q < .5 ? 'coal' : q < .53 ? 'gem' : null; };
  const rocks = []; if (!boss) for (let i = 0; i < 34 && far.length; i++) { const c = take(); rocks.push(addRock(m, (c % W) * 16 + 8, (c / W | 0) * 16 + 12, r() < .25 ? 2 : 1, oreFor(), m.pal === 'fire' ? 'black' : 'stone')); }
  m.ladderRock = rocks.length ? rocks[Math.floor(r() * rocks.length)] : null; m.ladderKills = boss ? 1 : 0;
  for (let i = 0; i < (boss ? 6 : 5); i++) if (far.length) { const c = take(); m.add({ id: propId++, k: 'torch', x: (c % W) * 16 + 8, y: (c / W | 0) * 16 + 10, anim: torchSpr, r: 2, solid: 0, light: [0, -20, 66, m.pal === 'ice' ? 'ice' : 'fire'] }); }
  for (let i = 0; i < 3; i++) if (far.length && !boss) { const c = take(); deco(m, r() < .5 ? 'crate' : 'barrel', (c % W) + .5, (c / W | 0) + .8, { r: 6, hp: 12, k: 'crate', loot: 1 }); }
  if (m.pal === 'ice') for (let i = 0; i < 5; i++) if (far.length) { const c = take(); deco(m, i % 2 ? 'crystal' : 'crystalP', (c % W) + .5, (c / W | 0) + .8, { r: 6, light: [0, -12, 40, i % 2 ? 'ice' : 'purple'] }); }
  if (!boss && r() < .3 && far.length) { const c = take(); deco(m, 'chest', (c % W) + .5, (c / W | 0) + .8, { r: 8, act: 'loot', tier: Math.min(4, Math.floor(D / 7)) }); }
  const pool = D > 24 ? ['imp', 'golem', 'cultist'] : D > 20 ? ['imp', 'imp', 'golem', 'skeleton'] : D > 14 ? ['frostwolf', 'ghost', 'skelguard', 'hollow'] : D > 10 ? ['skeleton', 'skelarch', 'ghost', 'bat'] : D > 5 ? ['goblin', 'gobarch', 'spider', 'bat'] : ['bat', 'slime', 'rat', 'goblin'];
  if (boss) { m.bossK = D % 30 === 10 ? 'grummok' : D % 30 === 20 ? 'icegolem' : 'cinderking'; m.mobs = [[m.bossK, W / 2 * 16, (H / 2 - 4) * 16]]; m.start = [m.up[0], m.up[1] - 4]; }
  else { m.mobs = []; for (let i = 0; i < 7 + Math.min(7, D / 3); i++) if (far.length) { const c = take(); m.mobs.push([r.pick(pool), (c % W) * 16 + 8, (c / W | 0) * 16 + 8]); } }
  return m;
}
