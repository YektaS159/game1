'use strict';
/* The ground. Each kind of earth is one flat colour with a few small marks in it; grass hangs over the edge of a path in little leaves,
   water has a stone bank and a dashed line of light, and rock stands up in rough blocks. world.js says what lies where, this file paints it, 256 pixels square at a time. */
const FACE = 22, liquid = { water: [], lava: [], swamp: [] };
const GROUND = (() => {
  /* rim, shade, plain, light, the richer patch, the lower edge of that patch */
  const q = s => ramp(...s.split(' ').map(c => '#' + c)), P = {
    grass: { spring: q('4f8a35 72ad3e 8fc64a b4dc63 81ba44 76ae40'), summer: q('3f7a35 5f9c3c 7bb644 a2cf59 6eaa3f 639d3a'), autumn: q('946b2c bb8f39 dab34e f0d476 cea646 c19a40'), winter: q('8ea6c8 bccee2 eaf2f8 ffffff dce8f2 cddceb') },
    forest: { spring: q('3c6b34 568d3d 6fa547 93c25b 64993f 598c3a'), summer: q('33602f 4a7f38 619642 84b355 568a3b 4c7d36'), autumn: q('7c4c24 a66c2e c68c3c e0ae58 b87e36 aa7232'), winter: q('8199bd adc2da dbe7f1 f6fafc cddcea bfd1e3') },
    dgrass: { spring: q('5d6a40 7d8b50 99a663 b8c481 8c9a5a 808e52'), summer: q('566339 738149 8e9b5b afbb79 828f52 76844b'), autumn: q('71583a 94774a b3945e cfb27d a68853 997b4b'), winter: q('8796b0 afbdd0 d3dfea f0f5f8 c5d3e1 b7c6d7') },
    dirt: q('a46f43 cf9a5f e6bd80 f4d8a2 deb275 d3a568'), dirtW: q('93a2ba b9c6d6 dbe4ec f5f8fa d0dbe6 c3d0de'), sand: q('bd8d55 e3bf7f f7dfa8 fff2cb f1d497 e8c888'), mud: q('4d5233 6a6d40 868550 a4a068 7a7a48 6f7043'),
    snow: q('8ea6c8 bccee2 eaf2f8 ffffff dde9f3 cfdeec'), ash: q('332c36 484049 5f555d 7a6e74 554b54 4b424b'), ice: q('6fa9cd 94c8e2 bbe2f0 eafaff acd9eb 9ccee5'),
    cave: q('3d3340 594d59 74666f 91828a 695c66 5f525d'), caveI: q('3c5274 5a7799 7c9cba a9c6da 6f8fae 6382a2'), caveF: q('43262a 633b39 845349 a7715d 774840 6b403b'), slab: q('4e4754 6d6570 8b838b aba39f 7f777f 736b75'),
    rock: q('5d4d4b 80695f a68c7a c8b09a 967d6d 8a7266'), rockA: q('352b35 4d414a 685961 86757a 5b4d55 50434c'), rockS: q('5f7292 8096b2 a8bdd0 d4e3ec 98aec4 8ba2ba'), wallC: q('2a222d 3a303c 4b3f4b 6a5b66 42374a 3a303c'),
    cobble: q('8d8288 a99f9f c3b9b2 dbd2c6 b7ada8 a99f9f'), plank: q('7a4c2e 9c6237 bd8248 dba463 ad7440 9c6237')
  };
  const soilEdge = ramp('#6b4530', '#8f5e3c');
  /* small marks, letter by letter: a shade, b rim, c light, and flowers */
  const M = {
    blade: ['a..a|.a.a|.aa.', '.c..|c.c.|.a..', 'a.a|.a.', 'c..c.|.c.c.|..a..', '..a.a|a.a.a|.aba.', 'c.|a.', '.a|a.', 'a.c|.a.'], flower: ['.w.|wyw|.w.', '.p.|pyp|.p.', '.v.|vyv|.v.', '.o.|oro|.o.', 'w.|.a', 'p..|.a.'], clover: ['aa.|aba|.a.', '.aa|aba'],
    speck: ['aa', 'aa|.a', 'cc', 'a', '.cc|aa.'], stone: ['.cc.|cssa|.aa.', 'cs|sa', '.cs|csa|.a.'], leaf: ['ll|.l', 'l.|ll', 'mm', 'm.|.m'], twig: ['..t|.t.|tt.', 'ttt|..t'], spark: ['c', '.c.|ccc|.c.', 'cc'], drift: ['.cccc.|cccccc|.aaaa.', 'cccc|.aa.'],
    crack: ['aa..|..a.|..aa', '.a.|a..|aa.', '...a|.aa.|a...'], ripple: ['cccc..|....cc', 'aaa.|...a', 'cccccc'], puddle: ['.bbbb.|bdddcb|.bbbb.', '.bb.|bdcb|.bb.'], glint: ['...c|..c.|.c..|c...', '.c|c.'], ember: ['.f|fe', 'f.|ef|.f', 'ff'], bone: ['n..n|.nn.|n..n', 'nn.|n.n|nnn'], shell: ['.p.|ppp|pqp', 'nn|an']
  };
  const INKY = { w: '#ffffff', y: '#f5c64c', p: '#f6a4ae', q: '#d9708d', v: '#c9a2e8', o: '#f99b6a', r: '#fff3b0', l: '#e58535', m: '#bc5a28', s: '#b3a9a4', t: '#8a5c3a', d: '#7f9a8a', f: '#f88f34', e: '#dd5228', n: '#efe3bd' };
  /* what may lie on each kind of ground: how many marks a tile gets, then the sorts */
  const SOW = { [T.GRASS]: [3, 'blade blade blade blade clover blade blade flower'], [T.FOREST]: [3, 'blade blade leaf clover twig blade'], [T.DGRASS]: [2, 'blade blade blade speck crack blade bone'], [T.DIRT]: [1.4, 'speck speck speck stone'], [T.SAND]: [1.3, 'speck speck ripple speck shell'], [T.MUD]: [2, 'speck puddle blade speck'], [T.SNOW]: [1.2, 'spark drift spark speck'], [T.ASH]: [2, 'speck stone crack speck ember'], [T.ICE]: [1, 'glint ripple glint'], [T.CAVE]: [1.5, 'speck crack stone speck speck'], [T.SLAB]: [.5, 'crack speck'] }, NV = 24, sown = {};
  function marks(t, P) {
    const k = t + ':' + P[2]; if (sown[k]) return sown[k]; const [n, kinds] = SOW[t], L = kinds.split(' '), out = [];
    for (let v = 0; v < NV; v++) {
      const a = new Uint32Array(256), num = Math.floor(n + hash2(v, 7, t)); for (let i = 0; i < num; i++) {
        let sort = L[Math.floor(hash2(v, i, t + 40) * L.length)]; if (sort === 'flower' && P[2] === GP.grass.winter[2]) sort = 'spark'; const set = M[sort], rows = set[Math.floor(hash2(v, i, t + 41) * set.length)].split('|'), x0 = Math.floor(hash2(v, i, t + 42) * (16 - rows[0].length)), y0 = Math.floor(hash2(v, i, t + 43) * (16 - rows.length));
        rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if (c !== '.') a[(y0 + y) * 16 + x0 + x] = c === 'a' ? P[1] : c === 'b' ? P[0] : c === 'c' ? P[3] : u32(INKY[c]); } });
      } out.push(a);
    } return sown[k] = out;
  }
  const GP = P;
  /* how far the grass hangs over what lies beside it, pixel by pixel */
  const HANG = [2, 3, 3, 2, 1, 2, 3, 4, 3, 2, 2, 1, 2, 3, 2, 1], LEAFY = new Uint8Array(32); LEAFY[T.GRASS] = 6; LEAFY[T.FOREST] = 5; LEAFY[T.DGRASS] = 4; LEAFY[T.SNOW] = 7; LEAFY[T.ASH] = 3;
  const lush = (x, y) => vnoise((x >> 2) * .11 + 5, (y >> 2) * .13 + 2) > .6;
  /* rough blocks in rows, for cliffs and walls. u across, v down; gives 0 joint, 1 shade, 2 plain, 3 light */
  function block(u, v, bw, bh, s, rough) {
    const r = Math.floor(v / bh), q = u + (r & 1 ? bw >> 1 : 0) + (rough ? Math.floor(hash2(r, 3, s) * bw) : 0), c = Math.floor(q / bw), x = q - c * bw - Math.floor(hash2(c, r, s) * (rough ? 4 : 2)), y = v - r * bh, h = hash2(c, r, s + 5); if (y === bh - 1 || x < 0 || x === bw - 1 && !rough) return 0;
    if (rough && (y === 0 && (x < 1 || x > bw - 3) || y === bh - 2 && x < 1)) return 0; const k = h > .84 ? 3 : h < .2 ? 1 : 2; return y === 0 && k < 3 ? k + 1 : y === bh - 2 && k > 1 && !rough ? k - 1 : rough && y >= bh - 3 && k > 1 && x > bw * .45 ? k - 1 : k;
  }
  function paint(map, cx, cy) {
    const S = CPX, E = 7, B = FACE + 3, W = S + E * 2, H = S + E + B, x0 = cx * S - E, y0 = cy * S - E, tt = new Uint8Array(W * H), out = new Px(S, S), sea = map.season, win = sea === 'winter', inv = map.id !== 'world', c = out.c;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tt[j * W + i] = map.terrainPx(x0 + i, y0 + j);
    const cave = map.pal === 'ice' ? P.caveI : map.pal === 'fire' ? P.caveF : P.cave, pals = []; pals[T.GRASS] = P.grass[sea]; pals[T.FOREST] = P.forest[sea]; pals[T.DGRASS] = P.dgrass[sea]; pals[T.DIRT] = win && !inv ? P.dirtW : P.dirt; pals[T.SAND] = P.sand; pals[T.MUD] = P.mud; pals[T.SNOW] = P.snow; pals[T.ASH] = P.ash; pals[T.CAVE] = cave; pals[T.ICE] = P.ice; pals[T.SLAB] = P.slab; pals[T.COBBLE] = win && !inv ? P.dirtW : P.cobble; pals[T.PLANK] = P.plank;
    /* grass, snow and ash reach over lower ground */
    const top = new Uint8Array(tt); for (let y = 1; y < H - 1; y++) for (let x = 5; x < W - 5; x++) {
      const i = y * W + x, t = tt[i]; if (t === T.VOID || LIQ[t] || HIGH[t] || HARDEDGE[t] && t !== T.SLAB) continue; const px = x0 + x & 15, py = y0 + y & 15, me = LEAFY[t]; let best = 0; const see = u => { if (LEAFY[u] > me && LEAFY[u] > LEAFY[best]) best = u; };
      for (let d = 1; d <= HANG[px] + 1 && y - d >= 0; d++) see(tt[i - d * W]); for (let d = 1; d <= HANG[px + 7 & 15] - 1 && y + d < H; d++) see(tt[i + d * W]); for (let d = 1; d <= HANG[py + 5 & 15]; d++) { see(tt[i - d]); } for (let d = 1; d <= HANG[py + 11 & 15]; d++) see(tt[i + d]); if (best) top[i] = best;
    }
    const wv = [], tile = (px, py) => { const a = (px >> 4) - cx * CH, b = (py >> 4) - cy * CH, k = b * CH + a; return wv[k] ?? (wv[k] = Math.floor(hash2(px >> 4, py >> 4, 21) * NV)); };
    /* one pixel of plain ground */
    const plain = (t, px, py) => {
      const Q = pals[t] || P.dirt;
      if (t === T.COBBLE) {
        const row = Math.floor(py / 7); let best = 99, b2 = 99, bh = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = row + a, o = (rr & 1) * 5, cc = Math.floor((px + o) / 10) + b, hx = cc * 10 + 5 - o + (hash2(cc, rr, 1) - .5) * 3.4, hy = rr * 7 + 3.5 + (hash2(cc, rr, 2) - .5) * 2, d = Math.hypot((px - hx) * .8, (py - hy) * 1.15); if (d < best) { b2 = best; best = d; bh = hash2(cc, rr, 5); } else if (d < b2) b2 = d; }
        return b2 - best < .95 ? Q[1] : bh > .86 ? Q[3] : bh < .2 ? Q[4] : Q[2];
      }
      if (t === T.PLANK) { const tx = px >> 4, ty = py >> 4, pl = (a, b) => map.tile(a, b) === T.PLANK, vert = pl(tx, ty - 1) && !pl(tx - 1, ty) || pl(tx, ty + 1) && !pl(tx + 1, ty), a = vert ? py : px, b = vert ? px : py, k = Math.floor(a / 5), u = a - k * 5, h = hash2(k, 3); if (u === 4) return Q[0]; if (Math.floor((b + h * 40) / 26) !== Math.floor((b + 1 + h * 40) / 26)) return Q[1]; const g = hash2(k, b >> 2, 9) > .9; return u === 0 ? Q[3] : g ? Q[1] : h > .5 ? Q[2] : Q[4]; }
      if (t === T.SLAB) { const u = px & 15, v = py & 15, h = hash2(px >> 4, py >> 4, 6); if (u === 15 || v === 15) return Q[0]; const m = marks(t, Q)[tile(px, py)][v * 16 + u]; return m || (u === 0 || v === 0 ? Q[3] : h > .72 ? Q[4] : Q[2]); }
      if (SOW[t]) { const m = marks(t, Q)[tile(px, py)][(py & 15) * 16 + (px & 15)]; if (m) return m; }
      if (LEAFY[t] || t === T.MUD || t === T.CAVE || t === T.SAND || t === T.DIRT) { const big = LEAFY[t] ? 0 : 400 + t * 31, X = px + big + (hash2(px >> 1, py >> 1, 5) * 4 | 0); if (lush(X, py)) return !lush(X, py + 4) ? Q[5] : Q[4]; }
      if (t === T.ICE && (px + py * 2 + Math.floor(vnoise(px * .04, py * .04) * 60)) % 61 < 2) return Q[3]; return Q[2];
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const px = cx * S + x, py = cy * S + y, i = (y + E) * W + x + E, t = tt[i]; let col = 0;
      if (t === T.VOID) { c[y * S + x] = inv ? P.wallC[0] : R.black[0]; continue; }
      if (LIQ[t]) {
        /* the bank to the north, then a line of light all round */
        let up = 0; for (let d = 1; d <= 6 && !up; d++) if (!LIQ[tt[i - d * W]]) up = d; const land = up ? tt[i - up * W] : 0, soft = land === T.SAND || land === T.ICE || land === T.SNOW || land === T.MUD, side = !LIQ[tt[i - 1]] || !LIQ[tt[i + 1]] ? 1 : !LIQ[tt[i - 2]] || !LIQ[tt[i + 2]] ? 2 : 0, dn = !LIQ[tt[i + W]] ? 1 : !LIQ[tt[i + 2 * W]] ? 2 : 0, L = t === T.LAVA, wob = (px + (py >> 3) * 3) % 7;
        if (up && !soft && land !== T.PLANK) { const s = Math.floor((px + 2) / 5), h = hash2(s, py - up >> 4, 2), u = (px + 2) % 5; if (L) col = up <= 3 ? P.rockA[up === 1 ? 3 : up === 2 ? 2 : 0] : up === 4 ? R.fire[4] : 0; else if (up <= 4) col = u === 4 || up === 4 ? (up === 4 ? P.rock[0] : P.rock[1]) : up === 1 ? (h > .5 ? R.grey[4] : R.grey[3]) : h > .5 ? R.grey[3] : R.grey[2]; else if (up === 5) col = R.tileB[1]; else if (up === 6 && wob < 4) col = R.ice[4]; }
        else if (up && up <= 2) col = L ? R.fire[4] : up === 1 && wob < 5 ? R.ice[4] : up === 2 && wob > 2 && wob < 5 ? R.ice[3] : 0;
        if (!col && !(up && up < 5 && !soft)) { if (side === 1) col = L ? R.fire[4] : R.ice[3]; else if (dn === 1) col = L ? R.fire[3] : wob < 4 ? R.ice[4] : 0; else if (dn === 2 && !L && wob === 5) col = R.ice[3]; }
        if (!col && t === T.DEEP) col = (u32('#1f4f96') & 0xffffff | 0x80000000) >>> 0; c[y * S + x] = col; continue;
      }
      if (HIGH[t]) {
        let d = 0; while (d < FACE && HIGH[tt[i + (d + 1) * W]]) d++;
        const reg = REGK[map.reg[clamp(py >> 4, 0, map.h - 1) * map.w + clamp(px >> 4, 0, map.w - 1)]], wall = t === T.WALL, crypt = map.pal === 'crypt', K = wall ? P.cobble : t === T.CWALL ? cave : reg === 'cinder' ? P.rockA : reg === 'frost' ? P.rockS : P.rock, lip = HANG[px & 15];
        const lid = t === T.CWALL ? P.wallC : reg === 'cinder' ? P.ash : reg === 'frost' ? P.snow : reg === 'barrow' ? pals[T.DGRASS] : reg === 'forest' || reg === 'swamp' ? pals[T.FOREST] : pals[T.GRASS];
        if (d < FACE) {
          const v = FACE - 1 - d; /* 0 at the top of the face */
          if (wall) { const b = block(px, v, 11, 7, 11, 0); col = v < 2 ? K[3] : v === 2 ? K[0] : b ? K[b] : K[0]; if (d < 2) col = K[1]; }
          else { const b = block(px, v + 2, 13, 8, 31, 1), low = d < 2; col = b ? K[low ? Math.max(0, b - 1) : b] : K[0]; if (t !== T.CWALL && v < lip) col = v === lip - 1 ? lid[0] : v === lip - 2 ? lid[1] : lid[2]; else if (t !== T.CWALL && v === lip) col = K[0]; else if (t === T.CWALL && v < 2) col = v ? K[0] : K[3]; if (crypt && b) { const e = block(px, v, 16, 8, 17, 0); col = e ? K[e] : K[0]; } }
        } else if (t === T.CWALL) { const e = !HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]], n = vnoise((px >> 1) * .2, (py >> 1) * .2); col = e ? P.wallC[3] : n > .7 ? P.wallC[2] : P.wallC[1]; }
        else if (wall) { const a = !HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]], e = !HIGH[tt[i - 5 * W]] || !HIGH[tt[i - 5]] || !HIGH[tt[i + 5]] || !HIGH[tt[i + (FACE + 1) * W]] || d < FACE + 1; col = a ? K[3] : e ? (((px + py) % 12 + 12) % 12 < 7 ? K[3] : K[0]) : (px & 15) === 15 || (py & 7) === 7 ? K[1] : K[2]; }
        else { const e = !HIGH[tt[i - W]] || !HIGH[tt[i - 1]] || !HIGH[tt[i + 1]], e2 = !HIGH[tt[i - 2 * W]] || !HIGH[tt[i - 2]] || !HIGH[tt[i + 2]]; col = e ? K[0] : e2 ? lid[3] : lush(px + 90, py) ? (!lush(px + 90, py + 4) ? lid[5] : lid[4]) : lid[2]; if (!e && !e2) { const m = marks(reg === 'cinder' ? T.ASH : reg === 'frost' ? T.SNOW : reg === 'barrow' ? T.DGRASS : reg === 'forest' ? T.FOREST : T.GRASS, lid)[tile(px, py)][(py & 15) * 16 + (px & 15)]; if (m) col = m; } }
        c[y * S + x] = col; continue;
      }
      const u = top[i]; col = plain(u, px, py);
      const s1 = top[i + W], s2 = top[i + 2 * W], n1 = top[i - W], lo = a => !HIGH[a] && LEAFY[a] < LEAFY[u];
      if (LEAFY[u]) { const Q = pals[u], green = LEAFY[s1] && LEAFY[u]; if (lo(s1) && !LIQ[s1]) col = green && u !== T.SNOW ? Q[1] : Q[0]; else if (lo(s2) && !LIQ[s2] && !LEAFY[s2]) col = Q[1]; else if (LIQ[tt[i + W]]) col = Q[0]; else if (LIQ[tt[i - 1]] || LIQ[tt[i + 1]] || LIQ[tt[i - W]]) col = Q[1]; }
      else if (LEAFY[n1] && !HIGH[n1]) col = (pals[u] || P.dirt)[u === T.COBBLE ? 0 : 1]; else if (LIQ[tt[i + W]] && u !== T.PLANK && u !== T.SAND) col = (pals[u] || P.dirt)[0]; else if (u === T.SAND && (LIQ[tt[i + W]] || LIQ[tt[i + 2 * W]] || LIQ[tt[i - W]] || LIQ[tt[i - 1]] || LIQ[tt[i + 1]])) col = P.sand[1];
      /* the shade of whatever stands to the north */
      let sh = 0; for (let d = 1; d <= 6 && !sh; d++) if (HIGH[tt[i - d * W]]) sh = d < 5 ? .3 : .16; if (!sh && (HIGH[tt[i - 1]] || HIGH[tt[i + 1]])) sh = .2; if (sh) col = mixc(col, soilEdge[0], sh);
      c[y * S + x] = col;
    }
    const cv = out.canvas(), g = cv.getContext('2d'); strew(map, g, cx, cy); return cv;
  }

  /* bigger things lying about: lily pads, ferns, tall tufts */
  const made = {}, KEYS = { lily: ['..gggg..', '.gGGGgg.', 'gGGGg..d', 'gGGg.ddd', '.ggggdd.', '..dddd..'], fern: ['...g...', 'g..G..g', '.g.G.g.', 'GGgGgGG', '..dGd..', '.d.g.d.'], tall: ['..g..', 'g.G..', 'G.G.g', 'dGGgG', '.dGG.'] };
  function stamp(k, v, sea) {
    const key = k + v + sea; if (made[key]) return made[key]; const Q = k === 'lily' ? [0, R.leaf[1], R.leaf[3], R.leaf[4]] : k === 'fern' ? P.forest[sea] : P.grass[sea], K = { g: Q[2] === P.grass[sea][2] || Q[2] === P.forest[sea][2] ? Q[1] : Q[2], G: Q[3], d: k === 'lily' ? Q[1] : Q[0] }, p = new Px(10, 9); p.grid(1, 1, KEYS[k], K); if (k === 'lily' && v % 2) p.grid(2, 1, ['.p.', 'pwp', '.p.'], { p: R.pink[3], w: R.white[4] }); return made[key] = p.canvas();
  }
  function strew(map, g, cx, cy) {
    const sea = map.season; for (let ty = cy * CH - 1; ty <= cy * CH + CH; ty++) for (let tx = cx * CH - 1; tx <= cx * CH + CH; tx++) {
      const t = map.tile(tx, ty), h = hash2(tx, ty, 31); let k = null; if (t === T.WATER && map.region(tx * 16, ty * 16) === 'swamp') k = h < .22 ? 'lily' : null; else if (t === T.FOREST && sea !== 'winter') k = h < .1 ? 'fern' : null; else if (t === T.GRASS && sea !== 'winter') k = h < .05 ? 'tall' : null;
      if (!k || map.soil.has(ty * map.w + tx)) continue; if (map.tile(tx - 1, ty) !== t || map.tile(tx + 1, ty) !== t || map.tile(tx, ty + 1) !== t || map.tile(tx, ty - 1) !== t) continue; const v = Math.floor(hash2(tx, ty, 32) * 9); g.drawImage(stamp(k, v, sea), (tx - cx * CH) * 16 + 2 + v % 5, (ty - cy * CH) * 16 + 2 + v % 4);
    }
  }

  /* water, mire and lava: one flat colour, with small waves that come and go */
  function liquids() {
    const N = 64, pal = { water: ramp('#3f8ac0', '#4f9fd0', '#62afdb', '#8fd0ee', '#d2f1f8'), lava: ramp('#b8381f', '#e2601f', '#f68a2c', '#fdbd48', '#fff0a0'), swamp: ramp('#4b6a50', '#5b7c5a', '#698b63', '#86a676', '#b3c995') };
    for (const k of Object.keys(pal)) for (let f = 0; f < 8; f++) {
      const p = new Px(N, N), Q = pal[k]; p.c.fill(Q[1]); const dash = (x, y, n, c) => { for (let i = 0; i < n; i++) p.c[((y + N) % N) * N + (x + i + N) % N] = c; };
      for (let i = 0; i < 13; i++) { const ph = (f + Math.floor(hash2(i, 4, 8) * 8)) % 8, x = Math.floor(hash2(i, 1, 8) * N) + (ph >> 1), y = Math.floor((i + .5) * N / 13 + hash2(i, 2, 8) * 3), n = [0, 2, 4, 5, 6, 5, 3, 0][ph]; if (!n) continue; if (k === 'lava') { dash(x, y, n + 1, Q[2]); dash(x + 1, y + 1, n, Q[3]); if (n > 4) dash(x + 2, y + 1, 2, Q[4]); dash(x + 1, y + 2, n, Q[2]); dash(x - 8, y + 3, n, Q[0]); } else { dash(x, y, n, Q[3]); if (n > 3) dash(x + 1, y + 1, n - 2, Q[2]); if (k === 'water' && ph === 4 && i % 3 === 0) dash(x + 2, y, 2, Q[4]); dash(x + 22, y + 2, n, Q[2]); } }
      liquid[k].push(p.canvas());
    }
  }
  return { P, paint, liquids };
})();
const paintChunk = GROUND.paint, makeLiquids = GROUND.liquids;
