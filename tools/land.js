/* The lay of the land: can you get everywhere on foot, is home closed and quiet, does the portal work both ways, does the camera stay inside?
   node tools/land.js [part,part]   parts: foot, home, nights, road, portal, camera, bridge, water, places, guide */
const { chromium } = require('playwright'), path = require('path');
/* helpers inside the page */
const inject = () => {
  const L = window.L = {
    bad: [], no(t) { this.bad.push(t); },
    start(cls = 'melee') { startGame(null, { name: 'Tester', look: heroLook({ skin: 0, hair: 0, hairc: 0, beard: 0, cloth: 1, top: 0, hat: 0 }), cls }); timers.length = 0; UI.close(); P.guide.s = -1; this.still(); },
    /* the page that greets you in the morning has a button of its own */
    up() { const b = $('modal').querySelector('.go'); if (UI.modal && b) b.click(); UI.close(); },
    still() { Input.k = {}; Input.jx = Input.jy = 0; Input.use = false; Input.tap = 0; },
    put(x, y) { P.x = x; P.y = y; G.cam.x = x; G.cam.y = y; P.kx = P.ky = P.roll = 0; },
    fade() { if (G.fadeDir > 0) { const f = G.fadeFn; G.fadeFn = null; if (f) f(); View.snap = 1; } G.fade = G.fadeDir = 0; },
    /* so many seconds of play. Stops when stop() says so */
    run(sec, dt = 1 / 60, stop) { for (let t = 0; t < sec; t += dt) { tick(dt); if (G.fadeDir) this.fade(); if (stop && stop()) return t; } return sec; },
    /* every place somebody on foot gets to from here, on a grid of half tiles, with the game's own steps */
    flood(x, y) {
      const W = G.world, N = W.w * 2, seen = new Set(), Q = [[x, y]], key = (a, b) => Math.round(b / 8) * N + Math.round(a / 8), out = []; seen.add(key(x, y)); const a = { x, y, r: P.r, kind: 'player' };
      while (Q.length) { const [cx, cy] = Q.pop(); out.push([cx, cy]); for (const [dx, dy] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) { const nx = cx + dx, ny = cy + dy, k = key(nx, ny); if (seen.has(k)) continue; a.x = cx; a.y = cy; for (let i = 0; i < 4; i++) W.move(a, dx / 4, dy / 4); if (Math.abs(a.x - nx) + Math.abs(a.y - ny) > .6) continue; seen.add(k); Q.push([nx, ny]); } } return out;
    },
    gets(C, x, y, r, what) { let d = 1e9; for (const c of C) d = Math.min(d, dist(c[0], c[1], x, y)); if (d > r) this.no(`BAD ${what} is out of reach, ${Math.round(d / 16)} tiles away`); return d <= r; },
    /* everything in this land that can be used, from a place where the game offers it */
    uses(C, land) { let n = 0; for (const p of G.world.props) { if (!p.act || p.act === 'pick' || landOf(p.x, p.y) !== land) continue; n++; const near = C.some(([x, y]) => { const d = p.box ? Math.hypot(Math.max(p.bb[0] - x, 0, x - p.bb[2]), Math.max(p.bb[1] - y, 0, y - p.bb[3])) + 4 : dist(p.x, p.y, x, y) - p.r; return d < 20; }); if (!near) this.no(`BAD ${p.act} at ${p.x >> 4},${p.y >> 4} cannot be used`); } return n; }
  };
};
const T = {
  /* from the portal by the south gate on foot to everything in the valley */
  foot: () => {
    L.start(); const p = PORTALS.valley, C = L.flood(p.x, p.y + 22), out = { cells: C.length }; for (const k in NPCS) L.gets(C, NPCS[k].x * 16, NPCS[k].y * 16, 30, NPCS[k].name); for (const w of WAYSTONES) L.gets(C, w[2] * 16, w[3] * 16, 26, 'waystone ' + w[1]); L.gets(C, POI.mine[0] * 16, POI.mine[1] * 16, 26, 'the mine'); L.gets(C, POI.pier[0] * 16, POI.pier[1] * 16, 20, 'the pier');
    for (const k in POI.boss) L.gets(C, POI.boss[k][0] * 16, POI.boss[k][1] * 16, 24, 'the lair of ' + MOBS[k].name); for (const s of G.world.spawns) L.gets(C, s.x, s.y, s.rad + 16, 'the ' + s.t + ' camp'); out.uses = L.uses(C, 'valley'); const s = new Set(C.map(c => landOf(c[0], c[1]))); if (s.size !== 1) L.no('BAD there is a way out of the valley on foot'); out.npcs = Object.keys(NPCS).length; return out;
  },
  /* home is closed, and everything in it can be reached */
  home: () => {
    L.start(); const C = L.flood(DOORSTEP[0], DOORSTEP[1]), B = LANDS.home, out = { cells: C.length, edge: 99 }; for (const [x, y] of C) { if (landOf(x, y) !== 'home') { L.no('BAD there is a way out of home on foot'); break; } out.edge = Math.min(out.edge, x / 16 - B.x0, B.x1 - x / 16, y / 16 - B.y0, B.y1 - y / 16); } out.edge = +out.edge.toFixed(1); if (out.edge < 1) L.no('BAD the edge of home can be walked on');
    out.uses = L.uses(C, 'home'); const p = PORTALS.home; L.gets(C, p.x, p.y - 2, 8, 'the portal at home'); for (const [x, y] of [...PLOT, ...OLDCROPS]) L.gets(C, x * 16 + 8, y * 16 + 8, 12, 'the field'); for (let x = FARM.x0 + 1; x < FARM.x1; x++) for (let y = FARM.y0 + 1; y < FARM.y1; y++) if (inFarm(x, y) && landOf(x * 16, y * 16) !== 'home') L.no('BAD the farm is not at home'); out.door = +(dist(DOORSTEP[0], DOORSTEP[1], p.x, p.y) / 16).toFixed(1); return out;
  },
  /* ten days and nights at home, walking about, and not one monster */
  nights: () => {
    L.start(); let n = 0, walked = 0, mornings = 0; const was = spawnMob, at = []; window.spawnMob = function (...a) { at.push([a[0], a[1] >> 4, a[2] >> 4]); return was.apply(this, a); };
    for (let d = 0; d < 10; d++) { G.time = 6.5 * 60; let a = 0; L.run(620, 1 / 20, () => { if (UI.modal) { mornings++; L.up(); return true; } if (rnd() < .02) { a = rnd() * TAU; Input.jx = Math.cos(a); Input.jy = Math.sin(a); } P.hp = P.maxHp; walked = Math.max(walked, dist(P.x, P.y, DOORSTEP[0], DOORSTEP[1])); for (const m of G.world.actors) if (m.kind === 'mob' && (m.night || landOf(m.x, m.y) === 'home')) n++; if (dist(P.x, P.y, PORTALS.home.x, PORTALS.home.y) < 26) { Input.jx = 0; Input.jy = 1; } if (landOf(P.x, P.y) !== 'home') L.no('BAD left home on foot'); if (d % 2 && G.time > 23 * 60 && !G.fadeDir) sleep(); return false; }); }
    L.still(); window.spawnMob = was; if (n || at.length) L.no('BAD monsters at home: ' + JSON.stringify(at.slice(0, 5))); if (mornings !== 10) L.no(`BAD only ${mornings} mornings`); return { mornings, far: Math.round(walked / 16), spawned: at.length };
  },
  /* nothing that bites is put near the portal, the road and the bridge, by day or by night */
  road: () => {
    L.start(); const W = G.world, was = spawnMob; let near = 0, all = 0; for (const s of W.spawns) if (calm(s.x, s.y)) L.no(`BAD ${s.t} camp on the safe road`); window.spawnMob = function (k, x, y, ...a) { all++; if (calm(x, y)) near++; return was.call(this, k, x, y, ...a); };
    const spots = [[110, 147.5], [105, 143], [105, 135], [105, 130]]; for (const [x, y] of spots) { G.time = 6.5 * 60; L.run(600, 1 / 10, () => { L.put(x * 16, y * 16); P.hp = P.maxHp; if (P.dead) { P.dead = 0; } return G.time > 25.8 * 60; }); } window.spawnMob = was; if (near) L.no(`BAD ${near} monsters came up on the safe road`);
    const walk = (GATEROAD[0][1] - 147.5) + Math.hypot(GATEROAD[0][0] - GATEROAD[1][0], GATEROAD[0][1] - GATEROAD[1][1]) + 147.5 - 139; return { spawned: all, near, paces: +walk.toFixed(1) };
  },
  /* there and back ten times on foot, then once each with E and on a horse */
  portal: () => {
    L.start(); const go = (k, how) => { const p = PORTALS[k], to = k === 'home' ? 'valley' : 'home', q = PORTALS[to]; if (how !== 'on') L.put(p.x + (rnd() - .5) * 14, p.y + 40); L.still(); L.run(.1); if (how === 'e') { L.put(p.x, p.y + 12); interact(); L.run(.1); } else { Input.k.w = 1; const t = L.run(4, 1 / 60, () => landOf(P.x, P.y) === to); if (t >= 4) { L.no(`BAD the portal at ${k} did not take us (${how})`); return; } }
      if (landOf(P.x, P.y) !== to) { L.no(`BAD the portal at ${k} did not take us (${how})`); return; } const a = Math.abs(P.x - q.x), b = P.y - q.y; if (a > 2 || b < 16 || b > 30) L.no(`BAD came out at ${a.toFixed(0)},${b.toFixed(0)} from the portal`); if (Math.abs(P.aim - Math.PI / 2) > .2) L.no('BAD not facing away from the portal'); L.run(1.5); if (landOf(P.x, P.y) !== to) L.no('BAD thrown back with the key still down'); if (P.y - q.y < 16) L.no('BAD back in the light with the key still down'); L.still(); L.run(.2); if (landOf(P.x, P.y) !== to) L.no('BAD thrown back after letting go'); };
    for (let i = 0; i < 10; i++) { go('home', 'foot'); go('valley', i % 2 ? 'on' : 'foot'); } for (const how of ['e', 'ride']) { if (how === 'ride') P.horse = 1; go('home', how); go('valley', how); } if (!P.horse) L.no('BAD lost the horse'); P.horse = 0;
    for (const k in PORTALS) { const p = PORTALS[k]; for (const [dx, dy, key] of [[0, -40, 's'], [-44, -8, 'd'], [44, -8, 'a']]) { L.put(p.x + dx, p.y + dy); L.still(); Input.k[key] = 1; L.run(1.2); L.still(); if (landOf(P.x, P.y) !== k) L.no(`BAD the portal at ${k} takes you from behind`); } } return { trips: 24 };
  },
  /* no edge of the world, no other land in the picture, at the size this page has now */
  camera: () => {
    L.start(); const vw = View.vw, vh = View.vh, W = G.world, out = { view: [vw, vh], n: 0 }; for (const k in LANDS) { const B = LANDS[k]; for (let y = B.y0; y < B.y1; y++) for (let x = B.x0; x < B.x1; x++) if (W.tile(x, y) === T.VOID || landOf(x * 16 + 8, y * 16 + 8) !== k) { L.no(`BAD nothing there at ${x},${y}`); y = 1e9; break; } }
    for (const k in LANDS) { const B = LANDS[k], C = k === 'home' ? L.flood(DOORSTEP[0], DOORSTEP[1]) : L.flood(PORTALS.valley.x, PORTALS.valley.y + 22); let worst = 0; for (const [x, y] of C) for (const [a, b] of [[72, 66], [-72, -66], [72, -66], [-72, 66]]) { P.x = x; P.y = y; G.cam.x = x + a; G.cam.y = y + b; const [cx, cy] = camAt(W, vw, vh, 3, 3); worst = Math.max(worst, B.x0 * 16 - cx, cx + vw - B.x1 * 16, B.y0 * 16 - cy, cy + vh - B.y1 * 16); out.n++; } if (worst > 0) L.no(`BAD ${k} shows ${worst} pixels too much at ${vw}x${vh}`);
      const E = [0, 1].flatMap(i => [C.reduce((a, b) => a[i] < b[i] ? a : b), C.reduce((a, b) => a[i] > b[i] ? a : b)]); for (const [x, y] of E) { L.put(x, y); View.snap = 1; render(); if (View.cx < B.x0 * 16 || View.cy < B.y0 * 16 || View.cx + vw > B.x1 * 16 || View.cy + vh > B.y1 * 16) L.no(`BAD the picture leaves ${k} at ${x >> 4},${y >> 4}`); } } return out;
  },
  /* over the drawbridge both ways, in the middle and along both rails */
  bridge: () => {
    L.start(); const W = G.world, out = {}; for (const [side, xs, y0, y1] of [['', [103 * 16 + 5, 105 * 16, 107 * 16 - 5], 141, 141], ['a', [105 * 16], 137, 133], ['d', [105 * 16], 137, 133]]) for (const x of xs) for (const key of ['w', 's']) {
      L.put(x, (key === 'w' ? y0 : side ? y1 : 129) * 16); L.still(); L.run(.05); Input.k[key] = 1; if (side) Input.k[side] = 1; let wet = 0; const t = L.run(8, 1 / 60, () => { if (LIQ[W.tile(P.x >> 4, P.y >> 4)]) wet = 1; return key === 'w' ? P.y < 130 * 16 : P.y > (side ? 138.6 : 140) * 16; }); if (t >= 8) L.no(`BAD stuck on the bridge at ${(P.x / 16).toFixed(1)},${(P.y / 16).toFixed(1)} with ${key}${side}`); if (wet) L.no('BAD walked off the bridge'); out[`${key}${side} ${(x / 16).toFixed(1)}`] = +t.toFixed(1); } L.still(); return out;
  },
  /* a line in the town river, in the pond and in the lake at home */
  water: () => {
    L.start(); const out = {}; for (const [n, x, y, a, want] of [['river', 99, 139.4, -Math.PI / 2, 'river'], ['pond', 52.4, 120 + HOME_DY, Math.PI, 'river'], ['lake', 49, 130 + HOME_DY, Math.PI / 2, 'river'], ['sea', 100.5, 190, 0, 'sea']]) { let q = [x * 16, y * 16]; if (G.world.hits(q[0], q[1], 5)) q = openSpot(q[0], q[1], 20); L.put(...q); P.aim = a; G.fish = null; startFish(ITEMS.rod0); out[n] = G.fish ? G.fish.water : 'none'; if (out[n] !== want && n !== 'sea') L.no(`BAD no fishing in the ${n}: ${out[n]}`); G.fish = null; } return out;
  },
  /* every way of being put somewhere */
  places: () => {
    L.start(); const out = {}, at = () => `${(P.x / 16).toFixed(1)},${(P.y / 16).toFixed(1)}`, want = (n, land, x, y, r) => { out[n] = at(); if (G.map !== G.world || landOf(P.x, P.y) !== land || dist(P.x, P.y, x * 16, y * 16) > r * 16) L.no(`BAD ${n} ends at ${at()}`); if (G.map.hits(P.x, P.y, 4)) L.no(`BAD ${n} ends inside something`); const [cx, cy] = camAt(G.world, View.vw, View.vh); if (P.x < cx || P.y < cy || P.x > cx + View.vw || P.y > cy + View.vh) L.no(`BAD ${n}: you are not in the picture`); };
    const H = [DOORSTEP[0] / 16, DOORSTEP[1] / 16]; want('new game', 'home', ...H, 2); L.put(105 * 16, 115 * 16); sleep(); L.fade(); if (!UI.modal) L.no('BAD no morning page'); L.up(); want('sleep', 'home', ...H, 3); L.put(105 * 16, 145 * 16); G.time = 25.99 * 60; L.run(3, 1 / 60, () => !!UI.modal); if (G.day !== 3) L.no('BAD two in the morning did not end the day'); L.up(); want('passing out', 'home', ...H, 3);
    enterMine(3); G.time = 25.99 * 60; L.run(3, 1 / 60, () => !!UI.modal); L.up(); want('passing out in the mine', 'home', ...H, 3); L.put(70 * 16, 112 * 16); hurt(P, 99999, null, {}); if (!P.dead) L.no('BAD cannot die'); L.run(2); revive(); L.fade(); UI.modal = 'x'; UI.close(); want('death', 'valley', 113.2, 123.6, 3);
    for (const w of WAYSTONES) { P.ways = P.ways || {}; P.ways[w[0]] = 1; } for (let i = 0; i < WAYSTONES.length; i++) { const w = WAYSTONES[i]; L.run(.1); UI.ways(WAYSTONES[(i + 1) % WAYSTONES.length][0]); $('modal').querySelector(`[data-w="${i}"]`).click(); L.fade(); want('waystone ' + w[0], 'valley', w[2], w[3], 2); }
    enterMine(1); const up = G.map.props.find(p => p.act === 'mineup'); L.put(up.x, up.y + 12); P.aim = -Math.PI / 2; interact(); L.fade(); want('out of the mine', 'valley', POI.mine[0], POI.mine[1], 3); enterMine(2); const s = JSON.parse(JSON.stringify(snapshot())); startGame(s); UI.close(); want('a save from the mine', 'valley', POI.mine[0], POI.mine[1], 3); L.put(PORTALS.home.x, PORTALS.home.y + 40); startGame(JSON.parse(JSON.stringify(snapshot()))); UI.close(); want('a save from home', 'home', PORTALS.home.x / 16, PORTALS.home.y / 16 + 2.5, 1); return out;
  },
  /* the first morning: loading in the middle of any step, skipping in the middle of any step, and the way the arrow points */
  guide: () => {
    const out = { steps: [] }; for (const [i, s] of STEPS.entries()) for (const land of ['home', 'valley']) { L.start(); startQuest('soil'); const q = P.quests.soil; if (q) q.p = ['walk', 'old', 'till'].includes(s.id) ? [0, 0, 0] : s.id === 'plant' ? [6, 0, 0] : s.id === 'water' ? [6, 6, 0] : [6, 6, 6]; if (s.id === 'work') { P.done.soil = 1; delete P.quests.soil; } P.guide.s = i; if (s.start) s.start(); if (land === 'valley') L.put(PORTALS.valley.x, PORTALS.valley.y + 30); L.run(.6); const was = P.guide.s < 0 ? 'end' : STEPS[P.guide.s].id; startGame(JSON.parse(JSON.stringify(snapshot()))); UI.close(); L.run(1.2); const now = P.guide.s < 0 ? 'end' : STEPS[P.guide.s].id, say = $('coach').innerText; if (now !== 'end' && !say.trim()) L.no(`BAD nothing said at ${now}`); if (now === 'loot') L.no('BAD waiting for loot that is gone'); if (s.id === 'fight' && now !== 'fight') L.no('BAD the rats are forgotten after loading');
      const g = Guide.goal; if (g && landOf(g.x, g.y) !== landOf(P.x, P.y)) L.no(`BAD the arrow points out of ${land}`); if (Guide.at && landOf(Guide.at[0], Guide.at[1]) !== landOf(P.x, P.y)) L.no(`BAD the mark of ${now} is out of ${land}`); if (g && Guide.end && landOf(Guide.end.x, Guide.end.y) !== landOf(P.x, P.y) && wayTo(g) !== 'through the portal') L.no('BAD the list does not say "through the portal"'); if (land === 'home') out.steps.push(was === now ? now : was + '>' + now); Guide.skip(); L.run(.3); if ($('coach').classList.contains('on') && !Guide.tip) L.no('BAD the guide talks on after it was closed'); }
    /* the three rats: never at home, once on the road, and everything they drop can be taken */
    L.start(); startQuest('soil'); P.quests.soil.p = [6, 6, 6]; P.guide.s = STEPS.findIndex(s => s.id === 'fight'); Guide.foes = 9; L.run(6); if (G.world.actors.some(a => a.thief)) L.no('BAD the rats came home'); L.put(PORTALS.valley.x, PORTALS.valley.y + 22); L.run(4); if (G.world.actors.some(a => a.thief)) L.no('BAD the rats sit at the portal'); L.put(105 * 16, 146 * 16); L.run(3, 1 / 60, () => G.world.actors.some(a => a.thief)); const R = G.world.actors.filter(a => a.thief); out.rats = R.length; if (R.length !== 3) L.no('BAD no ambush on the road'); for (const r of R) { if (G.world.hits(r.x, r.y, 4)) L.no('BAD a rat sits in a wall'); hurt(r, 9999, P, {}); } L.run(1.5); out.after = STEPS[P.guide.s].id; if (!['loot', 'castle'].includes(out.after)) L.no('BAD the guide stands still after the rats'); return out;
  }
};
(async () => {
  const ask = process.argv[2] ? process.argv[2].split(',') : Object.keys(T), b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); let errs = 0, bad = 0; const seen = {}, note = t => { errs++; if (!seen[t]) { seen[t] = 1; console.log(t); } };
  pg.on('pageerror', e => note('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 5).join(' | '))); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') note(m.type() + ' ' + m.text().slice(0, 500)); });
  await pg.goto('file://' + path.join(__dirname, '../index.html')); await pg.waitForTimeout(1200); await pg.evaluate(inject);
  for (const k of ask) for (const [w, h] of k === 'camera' ? [[360, 640], [390, 844], [1280, 720], [1920, 1200], [2560, 1080]] : [[1280, 720]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150); const t = Date.now(); try { const r = await pg.evaluate(T[k]); console.log(`== ${k}${k === 'camera' ? ` ${w}x${h}` : ''} ${Date.now() - t}ms ${JSON.stringify(r)}`); } catch (e) { bad++; console.log(k, 'FAILED', e.message.slice(0, 700)); }
    const L = await pg.evaluate(() => { const l = [...new Set(window.L.bad)]; window.L.bad = []; return l; }); bad += L.length; for (const l of L.slice(0, 12)) console.log('   ' + l);
  }
  console.log('errors:', errs + bad); await b.close(); process.exit(errs + bad ? 1 : 0);
})();
