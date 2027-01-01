'use strict';
/* The lay of the land. The world holds two lands, one above the other: the valley in the upper rows, and far below it a home of your own, where nothing bites.
   A portal joins them. This file knows the borders of both, builds the home land, works the portal, keeps the camera inside, and draws the minimap and the map page. */
const HOME_DY = 128; /* everything on the farm lies this many rows below the place it had when it was still part of the valley */
const FARM = { x0: 38, y0: 97 + HOME_DY, x1: 76, y1: 127 + HOME_DY, house: [64, 103 + HOME_DY], bin: [69.6, 103.2 + HOME_DY] };
const DOORSTEP = [64 * 16, (106 + HOME_DY) * 16];
/* what can ever be in the picture, in tiles. The ground goes on for two more behind every border, so that no edge shows */
const LANDS = { valley: { name: 'The valley', x0: 1, y0: 1, x1: 207, y1: 207 }, home: { name: 'Home', x0: 16, y0: 212, x1: 98, y1: 270 } };
const landOf = (x, y) => y > 209 * 16 ? 'home' : 'valley';
const PORTALS = { home: { x: 1188, y: 1732 + HOME_DY * 16 }, valley: { x: 1760, y: 2336 } };

/* the road from the portal to the south gate. Nothing that bites is put within twelve paces of it, and nothing at all at home */
const GATEROAD = [[110, 147.5], [105.2, 147.5], [105, 131]];
function calm(x, y, r = 12) {
  if (landOf(x, y) === 'home') return true; x /= 16; y /= 16;
  for (let i = 1; i < GATEROAD.length; i++) { const [a, b] = GATEROAD[i - 1], [c, d] = GATEROAD[i], t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); if (dist(x, y, lerp(a, c, t), lerp(b, d, t)) < r) return true; } return false;
}

/* the camera stays inside the land the player is in, on every screen: neither the other land nor the void behind is ever in the picture */
function camAt(m, vw, vh, jx = 0, jy = 0) {
  const B = LANDS[landOf(P.x, P.y)], b = m === G.world ? [B.x0 * 16, B.y0 * 16, B.x1 * 16, B.y1 * 16] : [-8, -8, m.w * 16 + 8, m.h * 16 + 8], fit = (c, v, a, z) => z - a < v ? (a + z - v) / 2 : clamp(c - v / 2, a, z - v);
  return [fit(G.cam.x + jx, vw, b[0], b[2]), fit(G.cam.y + jy, vh, b[1], b[3])];
}

/* ---- the home land ---- */
function genHome(m) {
  const B = LANDS.home, O = HOME_DY, r = RNG(9127), W = m.w, reg = REGK.indexOf('farm');
  /* a clearing: rock and old wood all round it, and a lake in the south */
  for (let y = B.y0 - 2; y < B.y1 + 2; y++) for (let x = B.x0 - 2; x < B.x1 + 2; x++) {
    const n = (fbm(x * .13 + 7, y * .13 + 3, 3) - .5) * 7, w = Math.min(x - B.x0, B.x1 - 1 - x), up = y - B.y0, dn = B.y1 - 1 - y, h = Math.min(up, dn), e = Math.min(w, h, (w + h) * .66 - 1), s = dn - 8.6 * (1 - ((x - 49) / 25) ** 2) - n * .4;
    m.reg[y * W + x] = reg; m.set(x, y, s < -3 ? T.DEEP : s < 0 ? T.WATER : e < 3 || e + n < 4.6 ? T.ROCK : s < 1.5 && n > -.6 ? T.SAND : e + n < 8 ? T.FOREST : T.GRASS);
  }
  /* the farm: grass, a pond, a yard of trodden earth, and the path from the door to the portal and the gate */
  for (let y = FARM.y0; y <= FARM.y1; y++) for (let x = FARM.x0; x <= FARM.x1; x++) { const v = y - O; m.set(x, y, dist(x, v, 46, 119) < 4.6 + vnoise(x * .4, v * .4) ? T.WATER : Math.hypot((x - 57) / 11, (v - 112) / 7) < 1 && vnoise(x * .3, v * .3) > .3 ? T.DIRT : T.GRASS); }
  for (let x = 60; x <= 76; x++) for (let y = 109; y <= 110; y++) m.set(x, y + O, T.DIRT); for (let y = 103; y < 110; y++) for (let x = 63; x < 65; x++) m.set(x, y + O, T.DIRT);
  m.farmhouse = addHouse(m, 'farm', FARM.house[0], FARM.house[1], { act: 'sleep' }); deco(m, 'bin', FARM.bin[0], FARM.bin[1], { box: [-14, -10, 28, 10], act: 'bin' });
  deco(m, 'well', 71.5, 106.4 + O, { r: 13, act: 'water' }); deco(m, 'cookpot', 67.8, 105.2 + O, { r: 8, act: 'cook', light: [0, -6, 40, 'fire'] }); deco(m, 'furnace', 60.4, 104.4 + O, { r: 10, act: 'forge', light: [0, -8, 46, 'fire'] });
  for (const [x, y] of [[72, 108], [66.4, 111.2]]) deco(m, 'lamp', x, y + O, { r: 3, light: [0, -31, 62, 'warm'], lampy: 1 }); deco(m, 'hay', 58, 101.4 + O, { box: [-12, -9, 24, 9] });
  addPortal(m, 'home');
  /* the fence, with a gate on either side */
  for (let x = FARM.x0; x <= FARM.x1; x++) for (const y of [FARM.y0, FARM.y1]) m.add({ id: propId++, k: 'fence', x: x * 16 + 8, y: y * 16 + 12, spr: () => fence('h'), r: 6, box: [-8, -5, 16, 5], solid: 1 });
  for (let y = FARM.y0 + 1; y < FARM.y1; y++) for (const x of [FARM.x0, FARM.x1]) if (y - O < 108 || y - O > 112) m.add({ id: propId++, k: 'fence', x: x * 16 + 8, y: y * 16 + 14, spr: () => fence('v'), r: 4, box: [-2, -15, 4, 16], solid: 1 });
  /* the wood on the rocks is only there to be looked at, the rest can be felled, broken and pulled up */
  const free = (x, y, q = 9) => !m.hits(x, y, q) && !m.near(x, y, 26, p => p.k !== 'weed' && dist(p.x, p.y, x, y) < 17);
  for (let ty = B.y0 + 2; ty < B.y1 + 2; ty++) for (let tx = B.x0 - 2; tx < B.x1 + 2; tx++) {
    const t = m.tile(tx, ty), q = r(), x = tx * 16 + r.range(3, 13), y = ty * 16 + r.range(4, 14), v = r.int(0, 11), kind = r() < .55 ? 'pine' : 'oak', oy = ty - O;
    if (t === T.ROCK) { if (q < .62 && !m.near(x, y, 16, p => p.k === 'tree' && dist(p.x, p.y, x, y) < 12)) addTree(m, kind, x, y, v); continue; }
    if (SOLID[t] || t === T.DIRT || m.tile(tx, ty + 1) === T.DIRT || m.tile(tx + 1, ty) === T.DIRT || Math.hypot((tx - 62) / 9, (oy - 106) / 7) < 1 || dist(tx, oy, 74, 108) < 4.6) continue;
    if (t === T.SAND) { if (q < .08) deco(m, 'reeds', x / 16, y / 16, { r: 0, solid: 0, sway: 1 }); continue; }
    const out = tx < FARM.x0 || tx > FARM.x1 || ty < FARM.y0 || ty > FARM.y1, tr = t === T.FOREST ? .3 : out ? .075 : .05;
    if (q < tr) { if (free(x, y)) addTree(m, out ? kind : r() < .8 ? 'oak' : 'pine', x, y, v); } else if (q < tr + .05) { if (free(x, y, 6)) addRock(m, x, y, r.int(0, 1)); } else if (q < tr + .19) addWeed(m, tx * 16 + 8, ty * 16 + 12, v); else if (q < tr + .2) { if (free(x, y)) m.add({ id: propId++, k: 'log', x, y, spr: logSpr, r: 9, solid: 1, hp: 60 }); } else if (out && q < tr + .225 && free(x, y, 7)) addBush(m, x, y, v);
  }
}

/* ---- the portal ---- */
const Portal = { hold: 1 }, BLANK = Object.assign(mkCanvas(1, 1), { ax: 0, ay: 0 });
function addPortal(m, k) {
  const { x, y } = PORTALS[k], post = (a, b, w, h) => m.add({ id: propId++, k: 'post', x: x + a, y: y + b, box: [0, 0, w, h], solid: 1, spr: () => BLANK });
  m.add({ id: propId++, k: 'portal', land: k, x, y, anim: () => STONE.portal(reduceMotion ? 0 : Math.floor(G.clock * 4) % 8), box: [-22, -16, 44, 18], solid: 0, tall: 1, act: 'portal', light: [0, -26, 76, 'blue'] });
  post(-22, -9, 5, 8); post(17, -9, 5, 8); post(-22, -16, 44, 7); /* the two sides and the back. The front is open */
}
ICON_ART.portal = p => { const B = STONE.BLUE.map(u32); p.part(q => q.ell(0, -2, 8.5, 9, R.stone).rect(-8, -2, 17, 10, R.stone[3])); for (let y = -8; y < 8; y++) for (let x = -5; x < 6; x++) { const r = Math.hypot(x / 5.4, (y + 1) / 6.4); if ((y > 0 ? Math.abs(x) / 5.4 : r) < 1) p.dot(x, y, B[r < .26 ? 3 : Math.sin(Math.atan2(y + 1, x) * 2 + r * 6) > .1 ? 2 : 1]); } p.rect(-10, 8, 21, 2, R.stone[4]).rect(-9, 10, 19, 1, R.stone[1]); };
ACTS.portal = { label: () => 'Step through', fn: p => stepThrough(p.land) };
/* out of the other one, with your back to it */
function stepThrough(k) {
  if (G.fadeDir || P.dead) return; const to = PORTALS[k === 'home' ? 'valley' : 'home']; P.iv = Math.max(P.iv || 0, 1.2); sfx('warp');
  fadeTo(() => { P.x = to.x; P.y = to.y + 22; if (G.world.hits(P.x, P.y, 5)) [P.x, P.y] = openSpot(P.x, P.y + 12, 40); /* somebody put a chest there */ Portal.hold = 1; P.kx = P.ky = P.roll = 0; P.act = P.atk = P.toolAct = G.fish = null; P.aim = Math.PI / 2; P.lockAim = .7; G.cam.x = P.x; G.cam.y = P.y - 10; Guide.gt = 0; });
}
/* walking into the light does it too. Whoever comes out still holds the key that took them in: until they let go of it they stay in front of the stones */
function portalTick() {
  if (G.map !== G.world || G.fadeDir > 0) return; if (moveVec()[1] > -.2) Portal.hold = 0;
  for (const k in PORTALS) { const p = PORTALS[k]; if (Math.abs(P.x - p.x) > 16 || P.y > p.y + 20 || P.y < p.y - 14) continue; if (Portal.hold) P.y = p.y + 20; else if (P.y < p.y + 1) stepThrough(k); }
}

/* ---- the minimap: only the land you are in ---- */
function drawMini() {
  UI.mt = (UI.mt || 0) + 1; if (UI.mt % 6) return; const c = $('mm'), g = c.getContext('2d'), m = G.map, N = c.width, z = m.floor ? 3 : 2, w = N / z, px = P.x / 16, py = P.y / 16, B = m === G.world && LANDS[landOf(P.x, P.y)]; let X = Math.floor(px - w / 2), Y = Math.floor(py - w / 2); if (B) { X = clamp(X, B.x0, B.x1 - w); Y = clamp(Y, B.y0, B.y1 - w); }
  g.imageSmoothingEnabled = false; g.fillStyle = '#16131d'; g.fillRect(0, 0, N, N); g.drawImage(mapImage(m), X, Y, w, w, 0, 0, N, N); const at = (x, y) => [Math.round((x / 16 - X) * z), Math.round((y / 16 - Y) * z)], dot = (x, y, col, s = 2) => { const [a, b] = at(x, y); if (a < 1 || b < 1 || a > N - 2 || b > N - 2) return; g.fillStyle = '#1a1120'; g.fillRect(a - (s >> 1) - 1, b - (s >> 1) - 1, s + 2, s + 2); g.fillStyle = col; g.fillRect(a - (s >> 1), b - (s >> 1), s, s); };
  for (const p of m.props) if (p.act === 'way') dot(p.x, p.y, '#8fe6ff', 2); else if (p.act === 'portal') dot(p.x, p.y - 8, '#4a8df0', 3); else if (p.act === 'minedown' || p.act === 'mineup') dot(p.x, p.y, '#ffe27a', 3); for (const a of m.actors) { if (a.kind === 'npc') dot(a.x, a.y, a.mark ? '#ffd84a' : '#f0dfb6', a.mark ? 3 : 1); else if (a.kind === 'mob' && (a.tgt || a.boss)) dot(a.x, a.y, a.boss ? '#ff5ad0' : '#ff5a4a', a.boss ? 4 : 1); }
  if (B) dot(FARM.house[0] * 16, FARM.house[1] * 16 - 10, '#ffe9a8', 3); if (Guide.goal && B) dot(clamp(Guide.goal.x, (X + 2) * 16, (X + w - 2) * 16), clamp(Guide.goal.y, (Y + 2) * 16, (Y + w - 2) * 16), '#ffd84a', Math.floor(G.clock * 2.5) % 2 ? 5 : 3);
  dot(P.x, P.y, '#ffffff', 3); const [a, b] = at(P.x, P.y); g.fillStyle = '#ffffff'; g.fillRect(Math.round(a + Math.cos(P.aim) * 5), Math.round(b + Math.sin(P.aim) * 5), 1, 1);
}

/* ---- the map page: a tab for each land ---- */
const MAPS = {
  home: { box: [16, 212, 82, 58], names: [['House', '', 64, 98.4], ['Field', '', 58, 114.6], ['Pond', '', 46, 119.4], ['Portal', '', 74.4, 103.6]].map(q => [q[0], q[1], q[2], q[3] + HOME_DY]) },
  valley: { box: [0, 0, 208, 200], names: [['Greenmarch Meadows', '1-4', 53, 125], ['Hearthmoor', '', 105.5, 84.5], ['Portal', '', 110, 157], ['Whisperwood', '6-15', 22, 104], ['The Barrowfields', '10-18', 176, 112], ['Mirefen', '12-16', 172, 160], ['Frostfell', '17-25', 62, 32], ['The Cinderwaste', '21-32', 178, 42], ['Saltmere Coast', '5-9', 76, 176], ['Delvemoor Hills', '3-7', 127, 58]] }
};
function mapPage(p) {
  const m = G.map, world = m === G.world, here = world ? landOf(P.x, P.y) : '', tab = world ? UI.arg || here : '', M = MAPS[tab], [X, Y, w, h] = M ? M.box : [0, 0, m.w, m.h], key = (col, t) => `<span><i style="background:${col}"></i>${t}</span>`;
  p.innerHTML = `${world ? `<div class="subs lands">${Object.keys(MAPS).map(k => `<button data-l="${k}" class="${k === tab ? 'on' : ''}">${LANDS[k].name}</button>`).join('')}</div>` : ''}<canvas id="big" width="${w * 16}" height="${h * 16}"></canvas><p class="foot leg">${tab && tab !== here ? '' : key('#fff', 'You')}${world ? key('#ffd84a', 'Quest') + key('#4a8df0', 'Portal') : ''}${tab === 'valley' ? key('#8fe6ff', 'Waystone') + key('#ff5ad0', 'Boss lair') : ''}</p>`;
  /* one pixel of the picture is one pixel of the screen, so that the names stay sharp */
  const c = $('big'), g = c.getContext('2d'), d = window.devicePixelRatio || 1, cw = c.clientWidth || 640, k = d * clamp(cw / 832, .55, .8); c.style.width = cw + 'px'; c.width = Math.round(cw * d); const q = c.width / w; c.height = Math.round(h * q); g.imageSmoothingEnabled = false; g.drawImage(mapImage(m), X, Y, w, h, 0, 0, c.width, c.height);
  const fs = px => Math.max(px * k, 13 * d), at = (x, y) => [(x - X) * q, (y - Y) * q], box = (x, y, s, col) => { g.fillStyle = col; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }, dot = (x, y, col, s) => { [x, y] = at(x / 16, y / 16); box(x, y, s * k + 4 * d, '#1a1120'); box(x, y, s * k, col); };
  const tx = (t, x, y, px, col) => { [x, y] = at(x, y); g.font = `400 ${px}px ${FONT}`; const half = g.measureText(t).width / 2 + 3 * d; x = clamp(x, half, c.width - half); g.textAlign = 'center'; g.lineWidth = px / 3.4; g.lineJoin = 'round'; g.strokeStyle = '#1a1120'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  if (M) {
    dot(PORTALS[tab].x, PORTALS[tab].y - 16, '#4a8df0', 11);
    if (tab === 'valley') { for (const w of WAYSTONES) dot(w[2] * 16, w[3] * 16, P.ways && P.ways[w[0]] || w[0] === 'town' ? '#8fe6ff' : '#5a7a88', 8); for (const k in POI.boss) dot(POI.boss[k][0] * 16, POI.boss[k][1] * 16, G.stats.bosses[k] ? '#8a4a78' : '#ff5ad0', 9); dot(POI.mine[0] * 16, POI.mine[1] * 16, '#1a1120', 8); for (const a of m.actors) if (a.kind === 'npc' && a.mark) dot(a.x, a.y, '#ffd84a', 9); }
    for (const [n, l, x, y] of M.names) { const f = fs(24); tx(n, x, y, f, '#fff3d0'); if (l) tx('Lv ' + l, x, y + f * .9 / q, fs(19), '#f4ca4b'); }
    const e = Guide.end; if (e && landOf(e.x, e.y) === tab) { dot(e.x, e.y, '#ffd84a', 14); tx(e.n, e.x / 16, e.y / 16 - 12 * k / q, fs(22), '#ffd84a'); } else if (e && tab === here) dot(PORTALS[tab].x, PORTALS[tab].y - 16, '#ffd84a', 14);
  }
  if (tab === here) dot(P.x, P.y, '#ffffff', 10); for (const b of p.querySelectorAll('[data-l]')) b.onclick = () => { UI.arg = b.dataset.l; sfx('ui'); UI.redraw(); };
}
