'use strict';
/* The way in: a poster of dusk over Hearthmoor, and on it the menu: class, looks and name of a new hero, and the heroes there are. */
const Title = { t: 0, sky: null, key: '', hero: null, mates: [], view: 'main', opt: null, note: '', busy: 0, by: 0, hold: 0, dir: '' };
const DUSK = ['#1d1840', '#2b2153', '#432a66', '#643574', '#8c4378', '#b65674', '#dc726a', '#f39664', '#fbbb6c', '#ffdc8c'].map(u32);
const HAIRS = ['short', 'long', 'braid', 'bun', 'pony', 'curly', 'mohawk', 'bald'], HAIRC = ['brown', 'black', 'orange', 'yellow', 'white', 'red', 'purple', 'teal'], SKINS = ['skinA', 'skinC', 'skinB', 'skinD'], CLOTH = ['blue', 'red', 'green', 'teal', 'purple', 'orange', 'yellow', 'pink', 'cream', 'black'], BEARDS = [null, 'short', 'big'], TOPS = ['tunic', 'leather', 'robe', 'dress'], HATS = ['none', 'straw', 'cap', 'hood', 'band', 'veil'];
function heroLook(o) { const c = R[CLOTH[o.cloth]]; return { skinR: R[SKINS[o.skin]], hair: HAIRS[o.hair], hairR: R[HAIRC[o.hairc]], beard: BEARDS[o.beard], beardR: R[HAIRC[o.hairc]], top: TOPS[o.top], topR: c, legR: R.brown, bootR: R.leather, helm: HATS[o.hat], helmR: HATS[o.hat] === 'straw' ? null : HATS[o.hat] === 'veil' ? R.cream : R[CLOTH[(o.cloth + 3) % CLOTH.length]] }; }
function titleSky(w, h, hz) {
  const p = new Px(w, h), sx = w * .5, sy = hz + 4;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = clamp(y / hz, 0, 1), d = Math.hypot(x - sx, (y - sy) * 1.1), glow = Math.max(0, 1 - d / (w * .42)) * .2, n = fbm(x * .012 + 4, y * .06 + 9, 4), cl = v > .12 && v < .95 ? (n - .5) * .5 : 0;
    let i = (v ** 1.15 + glow) * 9.4 + BAYER[(y & 3) * 4 + (x & 3)] * .9; if (cl > .055) i = Math.min(9.4, i + 1.2 + (cl > .1 ? 1 : 0)); else if (cl < -.09) i -= .7; p.c[y * w + x] = DUSK[clamp(Math.floor(i), 0, 9)];
    if (d < 25) p.c[y * w + x] = d < 21 ? u32('#fff6cf') : (d < 23 || (x + y) % 2) ? u32('#ffe8a4') : p.c[y * w + x];
  } return p.canvas();
}
function ridge(w, h, base, amp, fr, seed, C, tree) { const p = new Px(w, h); for (let x = 0; x < w; x++) { const y0 = Math.round(base - (fbm(x * fr + seed, seed, 4) - .3) * amp); for (let y = Math.max(0, y0); y < h; y++) { const d = y - y0; p.c[y * w + x] = C[d < 2 ? 2 : (d + BAYER[(y & 3) * 4 + (x & 3)] * 12) < 16 ? 1 : 0]; } if (tree && hash2(x, seed) < tree) { const th = 5 + hash2(x, seed + 1) * 9; for (let j = 0; j < th; j++) { const ww = Math.floor((j % 4 + j * .35) * .55); for (let i = -ww; i <= ww; i++) { const X = x + i, Y = y0 - Math.round(th) + j; if (X >= 0 && X < w && Y >= 0) p.c[Y * w + X] = C[0]; } } } } return p.canvas(); }
function tintSprite(s, col, a) { const c = mkCanvas(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalAlpha = a; g.drawImage(silhouette(s, col), 0, 0); c.ax = s.ax; c.ay = s.ay; return c; }
UI.drawTitle = dt => {
  Title.pad(dt); if (reduceMotion) dt *= .25; Title.t += dt; const T0 = Title.t, g = View.b, w = View.vw, h = View.vh, hz = Math.round(h * .6), k = w + 'x' + h, tall = h > w; if (Title.key !== k) { Title.key = k; Title.sky = titleSky(w, h, hz); const W = w + 60; Title.r1 = ridge(W, h, hz - 2, 74, .012, 3, ramp('#7d3f78', '#93497a', '#b05b7a')); Title.r2 = ridge(W, h, hz + 12, 46, .02, 11, ramp('#54306a', '#63376e', '#7f4474'), .05); Title.r3 = ridge(W, h, hz + 34, 34, .018, 27, ramp('#33244f', '#3e2a56', '#57365f'), .16); Title.r4 = ridge(W, h, hz + 56, 14, .02, 40, ramp('#1d2433', '#26323a', '#3c4a42')); Title.keep = tintSprite(keep(true), '#54306a', .52); Title.mill = tintSprite(houseSprite('mill', true), '#33244f', .5); Title.cot = ['cottage', 'tavern', 'cottageB', 'chapel'].map(q => tintSprite(q === 'chapel' ? chapel(true) : houseSprite(q, true), '#3e2a56', .5)); Title.crops = null; }
  const mx = reduceMotion ? 0 : (Input.mx / Math.max(1, innerWidth) - .5), dr = q => Math.round(-30 - mx * q * 26 + Math.sin(T0 * .11) * q * 7); g.globalAlpha = 1; g.drawImage(Title.sky, 0, 0);
  for (let i = 0; i < 46; i++) { const x = hash2(i, 1) * w, y = hash2(i, 2) * hz * .42, b = Math.sin(T0 * (1 + hash2(i, 3) * 2) + i); if (b > -.4) { g.fillStyle = b > .7 ? '#ffffff' : '#c9b8ee'; g.fillRect(x | 0, y | 0, 1, 1); } }
  const dx = ((T0 * 15) % (w + 420)) - 140, dy = hz * .34 + Math.sin(T0 * .6) * 7, D = silhouette(beast('dragon', { boss: 1 }, 'w', Math.floor(T0 * 5) % 4), '#4a2a58'), ds = .42; g.imageSmoothingEnabled = false; g.drawImage(D, Math.round(dx), Math.round(dy), Math.round(D.width * ds), Math.round(D.height * ds));
  g.drawImage(Title.r1, dr(.2), 0); const kx = Math.round(w * (tall ? .5 : .66) + dr(.45) + 30), ky = hz + 8; g.drawImage(Title.keep, kx - 106, ky - 160); g.drawImage(Title.r2, dr(.45), 0);
  const v = dr(.8) + 30; for (const [i, x, y] of tall ? [[0, .12, 30], [2, .84, 32]] : [[0, .5, 26], [1, .82, 34], [2, .93, 30], [3, .57, 32], [0, .73, 36]]) { const s = Title.cot[i]; g.drawImage(s, Math.round(w * x + v - s.ax), hz + y - s.ay); } const mxx = Math.round(w * (tall ? .2 : .29) + v), myy = hz + 30; g.drawImage(Title.mill, mxx - Title.mill.ax, myy - Title.mill.ay); const sl = tintCache('sail' + Math.floor(T0 * 6) % 12, () => tintSprite(windmillSail(Math.floor(T0 * 6) % 12), '#33244f', .5)); g.drawImage(sl, mxx - 54, myy - 62 - 54); g.drawImage(Title.r3, dr(.8), 0); g.drawImage(Title.r4, dr(1.1), 0);
  /* crops in rows, close to the eye */
  const F = dr(1.6) + 30, y0 = hz + 62, rows = [['gourd', 'cabbage', 'turnip', 'poppy', 'barley'], ['barley', 'melon', 'beet', 'hops', 'carrot'], ['turnip', 'strawberry', 'moonpetal', 'cabbage', 'emberroot']]; g.fillStyle = '#26323a'; g.fillRect(0, y0 - 8, w, h);
  for (let r = 0; r < Math.ceil((h - y0) / 22) + 1; r++) { const y = y0 + r * 22; g.fillStyle = ['#3a2630', '#44292f', '#4d2e2f'][Math.min(2, r)]; g.fillRect(0, y - 3, w, 9); g.fillStyle = '#241a28'; g.fillRect(0, y + 6, w, 3); for (let i = -2; i < w / 18 + 2; i++) { const x = i * 18 + (r % 2) * 9 + Math.round(F * (1 + r * .25)) % 18, id = rows[r % 3][Math.floor(hash2(i - Math.floor(F * (1 + r * .25) / 18), r, 4) * 5)], s = tintCache('c' + id + Math.min(2, r), () => tintSprite(cropSprite(id, 4), '#2b2153', [.5, .36, .24][Math.min(2, r)])), q = Math.round(Math.sin(T0 * 1.5 + i * .7 + r) * .8); g.drawImage(s, 0, 0, s.width, 14, x + q - s.ax, y - s.ay + 2, s.width, 14); g.drawImage(s, 0, 14, s.width, s.height - 14, x - s.ax, y - s.ay + 16, s.width, s.height - 14); } }
  /* travellers by a fire */
  if (Title.tk !== k) { Title.tk = k; const r = $('tmenu').getBoundingClientRect(); Title.lift = tall && Title.view === 'main' && r.height ? r.top / innerHeight * h - 9 : h; } const px = Math.round(w * (tall ? .5 : innerHeight < 520 ? .15 : .24)), py = Math.min(h - 16, y0 + (tall ? 40 : 46), Title.lift); if (!Title.mates.length) Title.cast(); const fx = px + 4; g.fillStyle = 'rgba(20,14,30,.45)'; pxEll(g, fx, py + 3, 62, 12); g.fillStyle = 'rgba(255,170,80,.16)'; pxEll(g, fx, py + 2, 54 + Math.sin(T0 * 9) * 2, 11); pxEll(g, fx, py + 2, 34, 7); View.cx = View.cy = 0; const ck = G.clock; G.clock = T0; const cast = Title.mates.concat(Title.hero).sort((a, b) => a.oy - b.oy); let fired = 0; for (const a of cast) { if (!fired && a.oy > 0) { fired = 1; fire(); } a.x = fx + a.ox; a.y = py + a.oy; g.drawImage(shadowSprite(9, 4), a.x - 10, a.y - 4); drawFig(g, a); } if (!fired) fire(); G.clock = ck;
  function fire() { const s = campfire(Math.floor(T0 * 9) % 4); g.drawImage(s, fx - s.ax, py - s.ay + 2); } for (let i = 0; i < 26; i++) { const q = (T0 * (.16 + hash2(i, 7) * .2) + hash2(i, 8)) % 1, x = fx + Math.sin(T0 * 1.3 + i * 2) * 10 * q + (hash2(i, 9) - .5) * 16 + mx * 6, y = py - 12 - q * 96; g.globalAlpha = (1 - q) * .9; g.fillStyle = i % 3 ? '#fbc13c' : '#f07a24'; g.fillRect(x | 0, y | 0, q < .4 ? 2 : 1, q < .4 ? 2 : 1); } for (let i = 0; i < 18; i++) { const b = Math.sin(T0 * 1.7 + i * 1.9); if (b < .2) continue; g.globalAlpha = b; g.fillStyle = '#f4ffb0'; g.fillRect((hash2(i, 11) * w + Math.sin(T0 * .5 + i) * 14) | 0, (hz + 40 + hash2(i, 12) * (h - hz - 50) + Math.cos(T0 * .6 + i) * 8) | 0, 1, 1); } g.globalAlpha = 1;
  const o = View.g; o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.drawImage(View.buf, 0, 0, w * View.S, h * View.S); if (Snd.ctx) Snd.want = 'title';
};
const tCache = new Map(), tintCache = (k, f) => { let c = tCache.get(k); if (!c) tCache.set(k, c = f()); return c; };
/* the hero stands left of the fire, across from a knight, a mage and somebody with a hoe */
Title.cast = f => { if (f) Title.hero = Object.assign(f, { aim: .55, ox: -34, oy: 5 }); if (Title.mates.length) return; const m = (look, held, aim, ox, oy, seed) => ({ kind: 'figure', human: 1, look, held, aim, ox, oy, x: 0, y: 0, st: {}, seed }); Title.mates = [m(LOOKS.sirhollow && { skinR: R.skinB, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, tabR: R.red, tab2R: R.gold, helm: 'plume', helmR: R.steel, capeR: R.red }, { type: 'halberd', m: 'steel', g: 'gold' }, 2.6, 36, 4, 1), m({ skinR: R.skinC, hair: 'long', hairR: R.black, top: 'robe', topR: R.purple, helm: 'wizard', helmR: R.purple }, { type: 'staff', m: 'moon', gem: 'ice' }, 1.9, 14, -9, 2), m({ skinR: R.skinD, beard: 'big', beardR: R.orange, hair: 'short', hairR: R.orange, top: 'leather', topR: R.leather, helm: 'straw' }, { type: 'hoe', m: 'iron' }, 1.2, -13, -8, 3)]; };

/* ---- figures on the menu ---- */
/* a look with the gear over it, the way recalc() dresses the player */
const dressed = (look, gear) => { const L = Object.assign({}, look, { id: 0 }); for (const I of gear.map(id => ITEMS[id])) if (I && I.look && I.slot !== 'shield') { for (const k in I.look) if (I.look[k]) L[k] = /R$/.test(k) ? METAL[I.look[k]] || R[I.look[k]] : I.look[k]; if (I.slot === 'chest') { L.tabR = look.topR; L.apron = 0; } } return L; };
/* somebody of class c with weapon w and that gear. m, below, is what Vault tells of a hero */
const figOf = (look, c, w, gear, o) => { const W = ITEMS[w], S = gear.map(id => ITEMS[id]).find(I => I && I.slot === 'shield'); return Object.assign({ kind: 'figure', human: 1, look: dressed(look, gear), c, held: W && W.held, shield: S && !(W && W.fam && FAM[W.fam].two) ? S.look.shieldR : 0, aim: Math.PI / 2 - .5, x: 0, y: 0, st: {}, seed: .4 }, o); };
const heroFig = m => figOf(unpackLook(m.k), m.c, m.w, m.e), freshFig = o => { const W = CLASSES[o.cls || 'melee'].wear; return figOf(heroLook(o), o.cls || 'melee', W.weapon, [W.shield]); };
const shieldS = m => tintCache('shield' + m, () => { const p = new Px(15, 18, 7, 8), C = METAL[m] || R.iron; p.part(q => q.poly([[-5, -6], [5, -6], [5, 1], [0, 7], [-5, 1]], C, (x, y) => .82 - x * .06 - (y + 6) * .02)); p.rect(-1, -5, 2, 10, R.red[2]).rect(-4, -3, 8, 2, R.red[2]); p.outline(.85); return spr(p, 7, 8); });
/* drawHuman() knows weapons only, so the shield is laid on here: beyond the body when seen from the side, before it otherwise */
function drawFig(g, a) { const S = a.shield && shieldS(a.shield), side = Math.abs(Math.cos(a.aim)) > .72, by = Math.floor(G.clock * 1.7 + (a.seed || 0)) % 2, put = (x, y) => S && g.drawImage(S, Math.round(a.x + x - S.ax), Math.round(a.y + y + by - S.ay)); if (side) put(6, -9); drawHuman(g, a); if (!side) put(-7, -8); }
/* a small painted stage in the colours of a class: a town wall, a wood, a night full of stars */
const SCENE = { melee: { sky: ['#8c4378', '#b65674', '#dc726a', '#f39664', '#fbbb6c'], far: ['#4d2d50', '#5f3a60', '#7d5076'], near: ['#4a3a34', '#5c4a3c', '#7a6348'] }, ranged: { sky: ['#4c9ab0', '#74b7ae', '#a2cfa6', '#cfe3a0', '#eef0b0'], far: ['#4f8f78', '#5fa282', '#7fb98c'], near: ['#2c5c44', '#37704a', '#549052'] }, magic: { sky: ['#1b1f4e', '#28306a', '#36468a', '#4b63a8', '#6f8ac4'], far: ['#232a5a', '#2d3668', '#3c4880'], near: ['#1c2a44', '#243a52', '#345468'] } };
const STAGE = [200, 96], backdrop = c => tintCache('stage' + c, () => {
  const [w, h] = STAGE, D = SCENE[c] || SCENE.melee, S = ramp(...D.sky), p = new Px(w, h), G0 = h - 11; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.c[y * w + x] = S[clamp(Math.floor((y - G0 + 49) / 46 * S.length + BAYER[(y & 3) * 4 + (x & 3)] * .8), 0, S.length - 1)];
  if (c === 'magic') { for (let i = 0; i < 120; i++) p.rect(hash2(i, 5) * w | 0, hash2(i, 6) * (G0 - 15) | 0, 1, 1, u32(i % 4 ? '#9fb4e8' : '#ffffff')); p.ell(w / 2 - 36, G0 - 29, 5.4, 5.4, R.cream, { lo: .7 }); }
  const o = p.canvas(), g = o.getContext('2d'); if (c !== 'melee') g.drawImage(ridge(w, h, G0 - 7, c === 'magic' ? 30 : 18, .03, 5, ramp(...D.far), c === 'ranged' ? .3 : 0), 0, 0);
  else { const W = G0 - 18, box = (i, x, y, ww, hh) => { g.fillStyle = D.far[i]; g.fillRect(x, y, ww, hh); }; for (let x = 0; x < w; x += 8) box(1, x, W, 5, 4); box(1, 0, W + 3, w, 30); for (const x of [40, 142]) { for (let i = 0; i < 4; i++) box(1, x + i * 5, W - 14, 3, 4); box(1, x, W - 11, 18, 44); box(2, x, W - 11, 1, 30); box(0, x + 8, W - 5, 2, 6); } for (let i = 0; i < 90; i++) box(i % 3 ? 0 : 2, (hash2(i, 8) * w / 4 | 0) * 4, W + 6 + (hash2(i, 9) * 5 | 0) * 3, 3, 1); }
  g.drawImage(ridge(w, h, G0, 4, .05, 11, ramp(...D.near), 0), 0, 0); return o;
});
const stageH = i => `<div class="stage"><canvas width="${STAGE[0]}" height="${STAGE[1]}" data-fig="${i}" aria-hidden="true"></canvas></div>`;
Title.stages = (root, figs) => {
  const L = [...root.querySelectorAll('[data-fig]')].map(c => [c, c.getContext('2d'), figs[+c.dataset.fig]]);
  UI.figs = [() => { const q = [View.cx, View.cy, G.clock]; View.cx = View.cy = 0; G.clock = performance.now() / (reduceMotion ? 4000 : 1000); for (const [c, g, a] of L) if (c.isConnected) { a.x = STAGE[0] / 2 - (a.held && !TWOH[a.held.type] ? 6 : 2); a.y = STAGE[1] - 6; g.imageSmoothingEnabled = false; g.drawImage(backdrop(a.c), 0, 0); g.drawImage(shadowSprite(9, 4), a.x - 10, a.y - 4); drawFig(g, a); }[View.cx, View.cy, G.clock] = q; }];
};

/* ---- the menu ---- */
UI.title = () => {
  const e = Vault.list()[0]; Title.opt = { name: '', cls: '', skin: rnd.int(0, 3), hair: rnd.int(0, 6), hairc: rnd.int(0, 5), beard: 0, cloth: rnd.int(0, 6), top: 0, hat: 0 }; Title.busy = 0; $('title').hidden = false; $('hud').hidden = true;
  if (e && e.s) { Object.assign(G.set, e.s.G.set); setVol(); } /* as loud as the last hero liked it */ Title.show('main');
};
/* one page of it. Whoever got here with keys or a gamepad finds the next step under their thumb */
Title.show = (v, note = '') => {
  const T = $('title'), M = $('tmenu'), L = Vault.list(); if (v === 'heroes' && !L.length) v = 'main'; Title.view = v; Title.note = note; Title.tk = ''; Title.sig = Title.sign(L); UI.figs = null; T.className = v; T.scrollTop = 0;
  if (v === 'main' || v === 'heroes') Title.cast(L[0] ? heroFig(L[0].m) : freshFig(Title.opt)); VIEWS[v](M, L, note); if (Title.by) Title.focus(Title.first());
};
/* the account answered, or another window saved: the pages that list heroes are drawn anew */
Title.sign = L => L.map(e => e.f + e.t + e.src).join() + Vault.state + Vault.before();
Bus.on('vault', () => { if (G.mode !== 'title' || Title.busy || !['main', 'heroes'].includes(Title.view) || Title.sign(Vault.list()) === Title.sig || document.querySelector('.sure')) return; const i = Title.spots().indexOf(document.activeElement); Title.show(Title.view, Title.note); if (i >= 0) Title.focus(Title.spots()[i]); });
/* what the browser cannot promise is said before anybody puts an evening into it */
Title.warn = () => { const r = Vault.state === 'ok' ? 'ok' : Vault.room(); return r === 'ok' ? '' : r === 'full' ? 'This browser has no room left for another hero. You can play, but a new one is gone once you close this page.' : 'This browser does not let the game save. You can play, but your hero is gone once you close this page.'; };
Title.fresh = () => Vault.full() ? Title.show('heroes', 'All four places are taken. One hero has to go before a new one can begin.') : Title.show('class');
/* begin. A save that will not open leaves everything as it was */
Title.start = (save, opt) => { Title.busy = 1; sfx('quest'); G.fadeDir = 0; fadeTo(() => { Title.busy = 0; UI.figs = null; try { startGame(save, opt); } catch (x) { console.warn('could not open', x); leaveGame(); UI.title(); Title.show('heroes', 'That hero would not open. Nothing was changed.'); } }); };
/* carry on with the newest hero, or the one that was picked. If the account is still answering it gets a moment to, in case it knows a newer version */
Title.go = async (e, b) => {
  if (Title.busy) return; Title.busy = 1; const say = b && b.querySelector('small'), was = say && say.textContent; try {
    if (!e) { if (say && Vault.state === 'wait') say.textContent = 'Fetching your hero'; await Vault.wait(); e = Vault.list()[0]; if (!e || e.twin) { Title.busy = 0; Title.show(e ? 'heroes' : 'main'); return; } }
    Title.start(await Vault.take(e));
  } catch (x) { Title.busy = 0; sfx('no'); if (say) say.textContent = was; const n = $('tln'); if (n) n.textContent = 'That hero did not answer. Try again in a moment.'; }
};
const HATN = ['No hat', 'Straw hat', 'Cap', 'Hood', 'Headband', 'Veil'], SUIT = { melee: [0, 0], ranged: [1, 2], magic: [2, 0] };
const MODEL = {
  melee: [{ skinR: R.skinA, hair: 'short', hairR: R.brown, top: 'mail', topR: R.iron, tabR: R.red, tab2R: R.crimson, legR: R.brown, bootR: R.leather, helm: 'nasal', helmR: R.steel, capeR: R.red }, 'sword2', 'shield2'],
  ranged: [{ skinR: R.skinC, hair: 'short', hairR: R.brown, top: 'leather', topR: R.leather, legR: R.brown, bootR: R.leather, helm: 'hood', helmR: R.green, capeR: R.green, quiver: 1 }, 'bow1'],
  magic: [{ skinR: R.skinD, hair: 'long', hairR: R.white, top: 'robe', topR: R.purple, bootR: R.leather, helm: 'wizard', helmR: R.purple }, 'staff3']
};
const VIEWS = {
  main(M, L) {
    const e = L[0], on = (id, f) => { const b = $(id); if (b) b.onclick = () => { sndInit(); f(b); }; }, page = v => () => { sfx('open'); v === 'new' ? Title.fresh() : Title.show(v); }, notes = [Vault.before() ? 'Your farm from the first version is kept safe, but this version cannot open it.' : '', Title.warn()].filter(t => t);
    M.innerHTML = `<div class="tbtns">${e ? `<button class="btn g big" id="tc">Continue<small>${esc(e.m.n)}, ${heroRank(e.m).toLowerCase()}</small><small>${heroDay(e.m)}</small></button>` : ''}<button class="btn ${e ? '' : 'g '}big" id="tn">New hero</button>${e ? `<button class="btn" id="tl">Your heroes <small>${L.length} of ${Math.max(PLACES, L.length)}</small></button>` : ''}<button class="btn" id="th">How to play</button></div>${notes.map(t => `<p class="tnote">${t}</p>`).join('')}`;
    on('tc', b => Title.go(null, b)); on('tn', page('new')); on('tl', page('heroes')); on('th', page('help'));
  },
  /* first the class, because that is the choice that counts */
  class(M) {
    const o = Title.opt; M.innerHTML = `<div class="panel tp wide"><h2>Choose your class</h2><div class="mid"><div class="cards">${Object.keys(CLASSES).map((c, i) => {
      const C = CLASSES[c]; return `<article class="card${o.cls === c ? ' on' : ''}">${stageH(i)}<div class="cb"><h3>${C.name}</h3><p>${C.d}</p><ul class="kinds">${C.fams.map(f => `<li>${ic(ITEMS[f + 2])}${FAM[f].name}</li>`).join('')}</ul><ul class="pips">${statKeys(c).map(k => `<li title="${c === 'melee' && STATS[k].dm || STATS[k].d}"><span>${STATS[k].name}</span><i style="--n:${C.start[k]}" role="img" aria-label="${C.start[k]}"></i></li>`).join('')}</ul><button class="btn g" data-c="${c}" aria-label="Choose ${C.name}">Choose</button></div></article>`;
    }).join('')}</div><p>Your class decides which weapons you can use. To try another, start a new hero: each one begins at level 1. Farming tools work for everybody.</p></div><div class="row">${btnH('Back', '', 'id="bk"')}</div></div>`;
    Title.stages(M, Object.keys(CLASSES).map(c => figOf(MODEL[c][0], c, MODEL[c][1], [MODEL[c][2]]))); $('bk').onclick = () => { sfx('ui'); Title.show('main'); };
    for (const b of M.querySelectorAll('[data-c]')) b.onclick = () => { sndInit(); sfx('draw'); o.cls = b.dataset.c; if (!o.own) [o.top, o.hat] = SUIT[o.cls] || SUIT.melee; Title.cast(freshFig(o)); Title.show('make'); };
  },
  /* then the looks and the name */
  make(M) {
    const o = Title.opt, C = CLASSES[o.cls], fig = freshFig(o), warn = Title.warn();
    const spin = (l, k, L) => `<div class="spin" data-k="${k}"><button data-d="${L.length - 1}" aria-label="Previous ${l}">‹</button><b aria-live="polite"></b><button data-d="1" aria-label="Next ${l}">›</button></div>`, sw = (k, L) => `<div class="sw" data-k="${k}">${L.map((c, i) => `<button data-i="${i}" style="background:${css(R[c][3])}" aria-label="${c.replace('skin', 'Skin ')}"></button>`).join('')}</div>`;
    const WORDS = { hair: HAIRS.map(cap1), top: TOPS.map(cap1), beard: ['No beard', 'Short beard', 'Big beard'], hat: HATN };
    M.innerHTML = `<div class="panel tp maker"><h2>Who are you? <small>${C.name}, level 1</small></h2><div class="mid"><div class="mk2"><div class="me">${stageH(0)}<input id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" value="${esc(o.name)}" autocomplete="off" spellcheck="false"></div><div class="opts2"><label>Skin</label>${sw('skin', SKINS)}<label>Hair</label><div>${spin('hair', 'hair', HAIRS)}${sw('hairc', HAIRC)}</div><label>Clothes</label><div>${spin('clothes', 'top', TOPS)}${sw('cloth', CLOTH)}</div><label>Extras</label><div class="duo">${spin('beard', 'beard', BEARDS)}${spin('hat', 'hat', HATS)}</div></div></div>${warn ? `<p class="warn">${warn}</p>` : ''}</div><div class="row">${btnH('Back', '', 'id="bk"')}${btnH('Begin', 'g big', 'id="go"')}</div></div>`;
    const paint = () => { for (const b of M.querySelectorAll('.spin')) b.querySelector('b').textContent = WORDS[b.dataset.k][o[b.dataset.k]]; for (const b of M.querySelectorAll('.sw button')) b.classList.toggle('on', o[b.parentNode.dataset.k] === +b.dataset.i); fig.look = Title.hero.look = heroLook(o); }, nm = $('nm');
    paint(); Title.stages(M, [fig]); for (const b of M.querySelectorAll('[data-d], [data-i]')) b.onclick = () => { const k = b.parentNode.dataset.k; o[k] = b.dataset.d ? (o[k] + +b.dataset.d) % WORDS[k].length : +b.dataset.i; if (k === 'top' || k === 'hat') o.own = 1; sfx('ui'); paint(); };
    const go = () => { if (Title.busy) return; sndInit(); if (Vault.full()) { sfx('no'); Title.fresh(); return; } Title.start(null, { name: o.name.trim().slice(0, 14) || rnd.pick(NAMES), look: heroLook(o), cls: o.cls }); };
    $('bk').onclick = () => { sfx('ui'); Title.show('class'); }; $('go').onclick = go; nm.oninput = () => { o.name = nm.value; }; nm.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.repeat && !e.isComposing) go(); else if (['Escape', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); if (e.key === 'Escape') Title.focus($('go')); else Title.step(0, e.key === 'ArrowUp' ? -1 : 1); } };
  },
  heroes(M, L, note) {
    const free = PLACES - L.length, say = note || (L.some(e => e.twin) ? 'One hero has two versions, because it was played on two devices. Pick the one to carry on with. The other is kept as a hero of its own.' : Title.warn() || (Vault.state === 'ok' ? 'Kept on your account. Open the same link on another device to carry on there.' : 'Kept in this browser.'));
    M.innerHTML = `<div class="panel tp heroes"><h2>Your heroes <small>${L.length} of ${Math.max(PLACES, L.length)} places taken</small></h2><p id="tln" role="status">${say}</p><div class="mid"><div class="hs">${L.map((e, i) => heroH(e, i, btnH('Play', 'g', `data-p="${i}"`) + (e.twin ? '' : btnH('Delete', '', `data-r="${i}"`)), e.twin ? e.src === 'here' ? 'This device' : 'Another device' : e.m.cp ? 'Kept copy' : e.src === 'account' ? 'From your account' : Vault.state === 'ok' && !e.both ? 'Only on this device so far' : '', e.twin)).join('')}${Array.from({ length: Math.max(0, free) }, () => `<article class="hero free"><b>Empty place</b>${btnH('New hero', '', 'data-n="1"')}</article>`).join('')}</div></div><div class="row">${btnH('Back', '', 'id="bk"')}</div></div>`;
    Title.stages(M, L.map(e => heroFig(e.m))); $('bk').onclick = () => { sfx('ui'); Title.show('main'); }; for (const b of M.querySelectorAll('[data-n]')) b.onclick = () => { sndInit(); sfx('open'); Title.fresh(); }; for (const b of M.querySelectorAll('[data-p]')) b.onclick = () => { sndInit(); Title.go(L[+b.dataset.p], b); };
    for (const b of M.querySelectorAll('[data-r]')) b.onclick = async () => {
      if (Title.busy) return; if (!b.classList.contains('sure')) { b.textContent = 'Delete for good?'; b.classList.add('r', 'sure'); sfx('no'); setTimeout(() => { if (b.isConnected && !b.disabled) { b.textContent = 'Delete'; b.classList.remove('r', 'sure'); } }, 4000); return; }
      b.disabled = true; let say = ''; try { await Vault.remove(L[+b.dataset.r]); sfx('ui'); } catch (x) { say = 'Your account did not answer. Try again in a moment.'; } b.classList.remove('sure'); if (G.mode === 'title' && Title.view === 'heroes') Title.show('heroes', say);
    };
  },
  help(M) {
    const T = Input.touch || matchMedia('(pointer: coarse)').matches, li = (a, t) => `<li>${ic(a)}<span>${t}</span></li>`;
    M.innerHTML = `<div class="panel tp"><h2>How to play</h2><ul class="mid how">${li(['held', { type: 'hoe', m: 'iron' }], 'Till, plant and water your land. Crops grow overnight, and the crate by your house sells what you drop in it.')}${li(['shard', 'ice'], 'Your home lies behind the portal, and nothing bites there. Step through for the town, and for everything that does.')}${li(['held', { type: 'sword', m: 'steel' }], T ? 'The round weapon button draws your weapon. That takes half a second, so do it before you are bitten.' : 'X draws your weapon. That takes half a second, so do it before you are bitten.')}${li(['shield', { m: 'steel' }], T ? 'Use strikes, the two small buttons are special moves, Roll gets you clear. With a shield, hold its button to block.' : 'Left click strikes, Q and R are special moves, Space rolls clear. With a shield, hold the right mouse button to block.')}${li(['scroll'], `Each level gives you ${PTS_LEVEL} points for your stats. Whatever you do a lot gets better by itself.`)}${li(['stew', 'orange'], 'Cook what you grow. A good meal makes you hit harder.')}</ul><div class="row">${btnH('Back', 'g', 'id="bk"')}</div></div>`; $('bk').onclick = () => { sfx('ui'); Title.show('main'); };
  }
};

/* ---- getting about with keys and a gamepad ---- */
Title.spots = () => [...$('tmenu').querySelectorAll('button, input')].filter(b => !b.disabled && b.offsetParent);
Title.first = () => $('tmenu').querySelector('.card.on .btn') || $('tmenu').querySelector('.btn.g') || Title.spots()[0];
Title.focus = b => { if (!b) return; b.focus({ preventScroll: true }); (b.closest('.card, .hero') || b).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
/* the nearest thing that way, straight ahead before off to the side */
Title.step = (dx, dy) => {
  const L = Title.spots(), a = document.activeElement; if (!L.includes(a)) { Title.focus(Title.first()); return; } const A = a.getBoundingClientRect(); let to = null, bd = 1e9;
  for (const b of L) { const B = b.getBoundingClientRect(), gx = Math.max(B.left - A.right, A.left - B.right), gy = Math.max(B.top - A.bottom, A.top - B.bottom), cx = B.left + B.right - A.left - A.right, cy = B.top + B.bottom - A.top - A.bottom; if (b === a || (dx ? cx * dx <= 0 || gx < -4 : cy * dy <= 0 || gy < -4)) continue; const d = dx ? gx + Math.max(0, gy) * 4 + Math.abs(cy) * .2 : gy + Math.max(0, gx) * 2 + Math.abs(cx) * .1; if (d < bd) { bd = d; to = b; } } if (to) Title.focus(to);
};
Title.back = () => { const b = $('bk'); if (b) b.click(); };
Title.press = (k, e) => {
  if (Title.busy) return; const d = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k]; if (d) { Title.by = 1; e.preventDefault(); Title.step(...d); return; } if (k === 'escape') { Title.by = 1; Title.back(); return; } if (k !== 'enter' && k !== ' ') return;
  Title.by = 1; if (e.repeat) { e.preventDefault(); return; } /* a key held down must not run through the whole menu */ if (!Title.spots().includes(document.activeElement)) { e.preventDefault(); const b = Title.first(); if (b) b.click(); }
};
{ const inGame = UI.key; UI.key = (k, e) => G.mode === 'title' ? Title.press(k, e) : inGame(k, e); }
/* d-pad or left stick to move, A to press, B to go back */
Title.pad = dt => {
  const g = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).find(q => q); if (!g) return; const was = Input.pb || {}, now = Input.pb = {}, ax = i => Math.abs(g.axes[i] || 0) > .5 ? Math.sign(g.axes[i]) : 0; for (let i = 0; i < 16; i++) now[i] = !!(g.buttons[i] && g.buttons[i].pressed);
  const x = now[15] - now[14] || ax(0), y = now[13] - now[12] || (x ? 0 : ax(1)), dir = x || y ? `${x},${y}` : ''; if (dir) $('title').dataset.pad = Title.by = 1; if (Title.busy) return;
  if (dir && dir !== Title.dir) { Title.hold = .4; Title.step(x, x ? 0 : y); } else if (dir && (Title.hold -= dt) <= 0) { Title.hold = .13; Title.step(x, x ? 0 : y); } Title.dir = dir;
  if (now[1] && !was[1]) { Title.by = 1; Title.back(); } else if (now[0] && !was[0]) { $('title').dataset.pad = Title.by = 1; const b = document.activeElement; if (Title.spots().includes(b)) { if (b.tagName === 'BUTTON') b.click(); } else Title.focus(Title.first()); }
};
/* a finger on the menu: the game begins with its touch buttons in place */
$('title').addEventListener('pointerdown', e => { Title.by = 0; delete $('title').dataset.pad; if (e.pointerType === 'touch') { Input.touch = true; document.body.classList.add('touch'); } }, true);
