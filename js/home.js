'use strict';
/* ================= the inside of your own house =================
   What stands where is a list for each room: [piece, x, y, turn, extra]. Places count in steps of eight pixels from the corner of the floor.
   For a thing on the wall, y is how far up it hangs. extra is whatever the piece holds: the slots of a trunk, the sword on a rack, the tune in a music box. */
const HX = ROOMPAD * 16, HY = HX, HOMECAP = 90;
const HOMEROOM = {
  main: { n: 'Downstairs', paper: 'timber', floor: 'boards', dim: () => G.builds.house2 ? { w: 16, h: 10, gate: [7, 9] } : { w: 11, h: 8, gate: [4, 6] } },
  loft: { n: 'The Loft', paper: 'boards', floor: 'pale', dim: () => ({ w: 13, h: 7 }) },
  cellar: { n: 'The Cellar', paper: 'stone', floor: 'flags', dim: () => ({ w: 10, h: 7 }) }
};
const homeHas = k => k === 'main' || !!(G.builds.house2 && G.builds[k]), Home = { t: 1, on: 0, glow: null, maps: {} };
const STARTER = () => [['hearth', 11, 1, 0], ['window', 5, 0, 0], ['window', 17, 0, 0], ['mat', 10, 15, 0], ['straw', 3, 6, 0], ['trunk', 19, 2, 0], ['round', 15, 10, 0], ['stool', 12, 10, 0], ['stool', 18, 10, 0], ['candle', 15, 8, 0]];
function homeS() {
  const S = G.stats, H = S.home || (S.home = { put: { main: STARTER() }, shed: [], paper: {}, floor: {}, got: { paper: ['timber'], floor: ['boards'] }, won: {}, rest: null, spent: 0 });
  for (const k in HOMEROOM) if (!Array.isArray(H.put[k])) H.put[k] = []; if (G.builds.house2 && !H.big) { H.big = 1; for (const q of H.put.main) { q[1] += 6; if (PIECE[q[0]].at !== 'wall' && q[2] >= 12) q[2] += 4; } } return H;
}

/* ---- how a piece looks and stands, turned r times ---- */
const PVIEW = {}, flipSpr = s => { if (s.flip) return s.flip; const c = mkCanvas(s.width, s.height), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); c.ax = s.width - s.ax; c.ay = s.ay; s.flip = c; return c; };
function viewOf(C, r) {
  const n = C.art.length, F = C.flip || [], N = n + F.length, k = ((r % N) + N) % N, id = C.id + ':' + k; if (PVIEW[id]) return PVIEW[id]; const i = k < n ? k : F[k - n], m = k >= n, of = q => q && Array.isArray(q[0]) ? q[i] || q[0] : q, mir = b => b && (m ? [-b[0] - b[2], b[1], b[2], b[3]] : b), S = C.sits ? C.sits[i] : C.sit;
  return PVIEW[id] = { key: C.art[i], i, m, n: N, box: mir(of(C.box)), top: mir(of(C.top)), rect: mir(C.rect), light: C.light && (m ? [-C.light[0], ...C.light.slice(1)] : C.light), sit: S && S.map(s => m ? [-s[0], s[1], s[2]] : s) };
}
const viewSpr = v => v.m ? flipSpr(propSprite(v.key)) : propSprite(v.key);
/* which way somebody on it would look */
const seatWay = p => { const n = p.C.art.length; if (n === 4) return [Math.PI / 2, 0, -Math.PI / 2, Math.PI][p.v.i]; if (p.C.rocks) return p.v.i ? p.v.m ? Math.PI : 0 : Math.PI / 2; if (p.C.id === 'throne' || p.C.id === 'barrel') return Math.PI / 2; let b = null, bd = 46; for (const t of p.map.props) if (t.C && t.C.cat === 'table' && t.solid) { const d = Math.hypot(Math.max(t.bb[0] - p.x, 0, p.x - t.bb[2]), Math.max(t.bb[1] - p.y, 0, p.y - t.bb[3])); if (d < bd) { bd = d; b = t; } } if (!b) return Math.PI / 2; const dx = clamp(p.x, b.bb[0], b.bb[2]) - p.x, dy = clamp(p.y, b.bb[1], b.bb[3]) - p.y; return Math.abs(dx) >= Math.abs(dy) ? dx < 0 ? Math.PI : 0 : dy < 0 ? -Math.PI / 2 : Math.PI / 2; };

/* ---- the room ---- */
/* a small thing stands on whatever is under it on the screen, or else on the floor */
function hostOf(m, x, y, not) { let b = null; for (const p of m.props) { const t = p.C && p !== not && !p.held && p.v.top; if (!t) continue; const u = x - p.x, v = y - p.y; if (u >= t[0] - 1 && u <= t[0] + t[2] + 1 && v >= t[1] - 1 && v <= t[1] + t[3] + 1 && (!b || p.y > b.y)) b = p; } return b; }
function pieceAt(p) {
  const q = p.q, C = p.C, x = HX + q[1] * 8, y = HY + q[2] * 8; p.x = x; p.y = y; p.lift = 0; p.host = null;
  if (C.at === 'wall') { p.y = HY + 4; p.lift = q[2]; } else if (C.at === 'back') p.y = HY + 8; else if (C.at === 'top') { const h = p.map && hostOf(p.map, x, y, p); if (h) { const t = h.v.top; p.host = h; p.y = h.y + .3 + clamp((y - h.y - t[1]) / Math.max(1, t[3]), 0, 1) * .3; p.lift = p.y - y; } }
}
function pieceProp(m, q) {
  const C = PIECE[q[0]], v = viewOf(C, q[3] || 0), at = C.at, p = { id: propId++, k: 'piece', q, C, v, map: m, solid: at === 'floor' || at === 'back' ? 1 : 0, r: 7, reach: at === 'wall' ? 27 : at === 'top' ? 30 : 22 }; pieceAt(p);
  if (at === 'rug') p.flat = 1; if (v.box && at !== 'top') p.box = v.box; else if (at === 'wall') p.box = [v.rect[0] + 2, -2, v.rect[2] - 4, 3]; if (C.win) p.win = 1; if (C.swing) p.swing = 1; if (v.light) p.light = v.light; if (C.act) p.act = 'piece'; const s = viewSpr(v); if (at === 'floor' && s.ay > 44) p.tall = 1;
  p.spr = () => { const W = PLOOK[C.id]; return W && W(p) || (C.win && !roomDay() ? propSprite(C.win) : viewSpr(v)); }; const o = POVER[C.act] || POVER[C.id]; p.over = C.over || o || C.pot || C.spit ? (g, p, x, y) => { if (C.over) C.over(g, p, x, y); if (C.pot) { const s = potOver(); g.drawImage(s, Math.round(x) - s.ax, Math.round(y) - s.ay); } if (C.spit) { const s = spitOver(); g.drawImage(s, Math.round(x) - s.ax, Math.round(y) - s.ay); } if (o) o(g, p, x, y); } : null; return p;
}
/* pieces that change their looks, and things drawn on top of a piece: js/uses.js fills these in */
const PLOOK = {}, POVER = {};

class HomeMap extends RoomMap {
  constructor(k) {
    const D = HOMEROOM[k].dim(); super('home', Object.assign(D, homePaint(k))); this.home = k; if (D.gate) for (let y = D.h; y < D.h + 2; y++) for (let x = D.gate[0]; x < D.gate[1]; x++) this.set(x + ROOMPAD, y + ROOMPAD, D.step); this.lay();
  }
  region() { return 'home'; }
  get W() { return this.D.w * 16; } get H() { return this.D.h * 16; }
  /* everything in the room, from the list */
  lay() {
    for (const p of this.props.slice()) this.remove(p); if (this.D.gate) this.add({ id: propId++, k: 'daylight', x: HX + (this.D.gate[0] + this.D.gate[1]) * 8, y: HY + this.H, r: 4, solid: 0, flat: 1, spr: () => NOSPR, get light() { return roomDay() ? [0, 2, G.rain ? 52 : 74, 'white'] : [0, 6, 30, 'ice']; } });
    for (const s of stairsOf(this.home)) this.add(Object.assign({ id: propId++, k: 'stairs', to: s.to, spr: () => propSprite(s.key), solid: 1, r: 8, act: 'stairs', reach: 20, off: s.off }, { x: HX + s.x, y: HY + s.y, box: s.box, light: s.light }));
    const L = homeS().put[this.home]; for (let i = L.length - 1; i >= 0; i--) if (!PIECE[L[i][0]]) L.splice(i, 1); for (const q of L) if (PIECE[q[0]].at !== 'top') this.put(q); for (const q of L) if (PIECE[q[0]].at === 'top') this.put(q);
  }
  put(q) { return this.add(pieceProp(this, q)); }
  repaint() { Object.assign(this.D, homePaint(this.home)); for (let y = 0; y < this.D.h; y++) for (let x = 0; x < this.D.w; x++) this.set(x + ROOMPAD, y + ROOMPAD, this.D.step); if (this.D.gate) for (let y = this.D.h; y < this.D.h + 2; y++) for (let x = this.D.gate[0]; x < this.D.gate[1]; x++) this.set(x + ROOMPAD, y + ROOMPAD, this.D.step); this.pic = null; this.chunks.clear(); }
}
const homePaint = k => { const H = homeS(), R0 = HOMEROOM[k], w = PAPER[H.paper[k]] || PAPER[R0.paper], f = FLOORING[H.floor[k]] || FLOORING[R0.floor]; return { wall: w.f, floor: f.f, step: T[f.step] || T.PLANK, cap: w.set === 'castle' || w === PAPER.stone ? R.stone : R.darkwood }; };
/* the ways up and down: what is drawn, where, and where you come out */
function stairsOf(k) {
  const D = HOMEROOM[k].dim(), W = D.w * 16, H = D.h * 16, L = []; if (k === 'main') { if (homeHas('cellar')) L.push({ to: 'cellar', key: 'h_hatch', x: 24, y: H - 9, box: [-16, -15, 32, 16], off: [26, -6] }); if (homeHas('loft')) L.push({ to: 'loft', key: 'h_ladder', x: W - 15, y: 8, box: [-9, -5, 18, 6], off: [0, 13] }); }
  else if (k === 'cellar') L.push({ to: 'main', key: 'h_ladder', x: 17, y: 8, box: [-9, -5, 18, 6], off: [0, 13], light: [0, -46, 58, 'white'] }); else L.push({ to: 'main', key: 'h_landing', x: 26, y: H - 9, box: [-19, -16, 38, 17], off: [30, -6], light: [0, -4, 48, 'warm'] }); return L;
}
PROP.h_ladder = [36, 76, 18, 70, p => {
  p.part(q => q.rect(-15, -66, 30, 12, (x, y) => y < 2 || x < 2 || x > 27 ? R.darkwood[y < 1 ? 4 : 2] : R.black[y > 8 ? 1 : 0])); for (const s of [-1, 1]) p.part(q => q.cap(s * 7.5, -1, s * 6.5, -60, 1.5, 1.3, R.wood)); for (let y = -7; y > -58; y -= 7) p.part(q => q.rect(-6, y, 12, 2, (i, j) => R.wood[j ? 1 : 4]));
}];
PROP.h_hatch = [44, 46, 22, 40, p => {
  p.part(q => q.rect(-15, -35, 30, 20, (x, y) => x % 10 === 0 || x === 29 ? R.wood[0] : y === 0 ? R.wood[4] : y > 17 ? R.wood[1] : R.wood[hash2(x / 10 | 0, y >> 2, 4) > .6 ? 3 : 2])); for (const y of [-31, -21]) p.rect(-14, y, 28, 2, (i, j) => R.iron[j ? 1 : 3]); p.part(q => q.rect(-2, -27, 4, 4, (i, j) => (i === 0 || i === 3 || j === 0 || j === 3) ? R.gold[3] : 0));
  p.part(q => q.rect(-17, -16, 34, 17, (x, y) => { if (x < 2 || x > 31 || y < 2 || y > 14) return R.darkwood[y > 14 ? 1 : y < 1 ? 4 : 3]; const k = Math.floor((14 - y) / 3), C = [R.wood[3], R.wood[2], R.wood[1], R.darkwood[1], R.black[0]][k] || R.black[0]; return (14 - y) % 3 === 2 && k < 4 ? mixc(C, INK, .55) : C; }));
}];
PROP.h_landing = [52, 44, 26, 38, p => {
  p.part(q => q.rect(-17, -17, 34, 18, (x, y) => x < 2 || x > 31 || y < 2 || y > 15 ? R.darkwood[y > 15 ? 1 : 3] : R.black[y > 11 ? 1 : 0])); for (const s of [-1, 1]) p.part(q => q.cap(s * 6 , -3, s * 6, -24, 1.4, 1.4, R.wood)); for (const y of [-8, -14, -20]) p.part(q => q.rect(-5, y, 10, 2, (i, j) => R.wood[j ? 1 : 4]));
  for (const x of [-21, -7, 7, 21]) p.part(q => q.rect(x - 1, -34, 3, 17, (i, j) => R.wood[j < 1 ? 4 : i ? 1 : 3])); p.part(q => q.rect(-22, -35, 45, 3, (i, j) => R.wood[[4, 3, 1][j]])); p.part(q => q.rect(-22, -34, 3, 34, (i, j) => R.wood[j < 1 ? 4 : i ? 1 : 3]));
}];

/* ---- coming and going ---- */
const homeOf = k => { const m = Home.maps[k], D = HOMEROOM[k].dim(); return m && m.D.w === D.w && m.farm === G.fid ? m : Object.assign(Home.maps[k] = new HomeMap(k), { farm: G.fid }); };
const homeKey = () => { let h = 7; for (const c of String(G.fid)) h = (h * 31 + c.charCodeAt(0)) % 999983; return 9e11 + h; };
const inHome = () => !!(G.map && G.map.home), HOMEDOOR = () => [FARM.house[0] * 16, FARM.house[1] * 16 + 10];
/* somewhere to stand, as close as can be */
function clearSpot(m, x, y, r = 5) { if (!m.hits(x, y, r)) return [x, y]; for (let d = 3; d < 90; d += 3) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + d, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .8; if (X > HX + 5 && Y > HY + 4 && X < HX + m.W - 5 && Y < HY + m.H - 2 && !m.hits(X, Y, r)) return [X, Y]; } return [x, y]; }
function goHome(k = 'main', x, y) {
  if (!homeHas(k)) k = 'main'; homeS(); const m = homeOf(k); leaveMap(); P.horse = 0; P.fly = 0; G.map = m; m.actors = [P]; m.season = SEASONS[G.season]; if (x == null) { const g = m.D.gate; [x, y] = g ? [HX + (g[0] + g[1]) * 8, HY + m.H - 6] : [HX + m.W / 2, HY + m.H / 2]; P.aim = -Math.PI / 2; } [x, y] = clearSpot(m, x, y); P.x = x; P.y = y; P.vx = P.vy = P.kx = P.ky = 0;
  Home.glow = null; homeCam(1); G.region = 'home'; $('regn').textContent = homeName(); $('region').className = ''; Bus.emit('map');
}
const homeName = () => { const H = homeS(); return G.map.home === 'main' ? H.name || 'Home' : HOMEROOM[G.map.home].n; };
function leaveHome() { const [x, y] = HOMEDOOR(); enterWorld(x, y); P.aim = Math.PI / 2; G.region = 'farm'; $('regn').textContent = REG.farm.name; }
/* the whole room if it fits, and otherwise as much as fits around you. The bar along the bottom counts as wall */
function homeCam(k, foot = 24, head = 4) {
  const m = G.map, vw = View.vw, vh = View.vh, f = (lo, hi, at) => lo >= hi ? (lo + hi) / 2 : clamp(at, lo, hi), x = f(HX - 14 + vw / 2, HX + m.W + 14 - vw / 2, P.x), y = f(HY - ROOMWALL - ROOMCAP - head + vh / 2, HY + m.H + 9 + foot - vh / 2, P.y - 10); G.cam.x += (x - G.cam.x) * k; G.cam.y += (y - G.cam.y) * k;
}
/* how light it is in here. Lamps show more as this goes down */
function homeGlow(m, lit) { const h = G.time / 60, d = lit ? 1 : Math.min(clamp((h - 5) / 2, 0, 1), clamp((20.6 - h) / 3, 0, 1)) * (G.rain ? .72 : 1), a = m.home === 'cellar' ? [88, 82, 112] : [104, 92, 118], b = lit ? [232, 226, 230] : m.home === 'cellar' ? [98, 92, 116] : m.home === 'loft' ? [188, 178, 178] : [178, 170, 174]; m.glow = a.map((v, i) => lerp(v, b[i], d)); }

function homeTick(dt) {
  if ((Home.t -= dt) <= 0) { Home.t = 2; wonCheck(); } const m = G.map; if (!m.home) { if (Home.on) { Home.on = 0; document.body.classList.remove('home'); } return; } if (!Home.on) { Home.on = 1; document.body.classList.add('home'); }
  homeGlow(m); usesTick(dt, m); if (m.D.gate && P.y > HY + m.H + 5 && !G.fadeDir && !P.sit) { sfx('dooropen'); fadeTo(leaveHome); }
}
function homeHello() {
  const H = homeS(); if (H.seen) return; H.seen = 1; later(.7, () => { bannerText('Home', 'Such as it is'); hint(Input.touch ? 'This is all yours. Press Furnish, up on the right, to move things and buy more.' : 'This is all yours. Press B to move things and buy more.'); }); post('bramhouse');
}
Object.assign(ACTS, {
  home: { label: () => 'Go in', fn() { sfx('dooropen'); fadeTo(() => { goHome(); homeHello(); }); } },
  stairs: { label: p => p.to === 'cellar' ? 'Down to the cellar' : p.to === 'loft' ? 'Up to the loft' : G.map.home === 'cellar' ? 'Back up' : 'Back down', fn(p) { const from = G.map.home; sfx('stairs'); fadeTo(() => { goHome(p.to); const s = G.map.props.find(q => q.k === 'stairs' && q.to === from); if (s) { [P.x, P.y] = clearSpot(G.map, s.x + s.off[0], s.y + s.off[1]); homeCam(1); } }); } },
  piece: { label: p => USE[p.C.act].label(p), fn: p => USE[p.C.act].fn(p), when: p => { const U = USE[p.C.act]; return !!U && !(U.when && !U.when(p)); } }
});
REG.home = { name: 'Home', lvl: '', music: 'home' };
SONGS.home = { bpm: 76, bar: 6, key: 60, mode: 'ion', ch: [0, 5, 3, 4, 0, 3, 4, 0], mel: [[4, 2], [5, 1], [4, 3], [2, 2], [4, 1], [2, 3], [3, 2], [4, 1], [5, 2], [3, 1], [4, 6], [7, 2], [6, 1], [4, 3], [5, 2], [4, 1], [3, 3], [1, 2], [2, 1], [3, 2], [1, 1], [0, 6]], lead: 'pluck', drums: 0, arp: 1, soft: 1 };
Object.assign(SFX, {
  dooropen(v) { hiss(.12, .12 * v, 'bandpass', 500, 900, 3); tone('sawtooth', 96, 142, .2, .018 * v, .03); hiss(.07, .2 * v, 'lowpass', 900, 200, 1, .2); tone('sine', 130, 80, .09, .1 * v, .2); }, stairs(v) { for (let i = 0; i < 5; i++) { hiss(.05, .16 * v, 'lowpass', 900 - i * 60, 240, 1, i * .11); tone('sine', 170 - i * 9, 90, .06, .08 * v, i * .11); } },
  putdown(v) { hiss(.06, .24 * v, 'lowpass', 1000, 220); tone('sine', 150, 78, .1, .16 * v); tone('triangle', 320, 200, .05, .05 * v); }, pickup(v) { hiss(.05, .1 * v, 'bandpass', 900, 1900, 1); tone('triangle', 240, 380, .08, .09 * v); }, turnit(v) { hiss(.09, .13 * v, 'bandpass', 600, 1100, 2); tone('triangle', 300, 260, .05, .06 * v); }, clank(v) { for (const f of [620, 1130, 1790]) tone('triangle', f, f * .96, .2, .06 * v); hiss(.05, .16 * v, 'highpass', 2500, 4200); },
  ember(v) { hiss(.22, .1 * v, 'bandpass', 2400, 900, 1.4); for (let i = 0; i < 3; i++) hiss(.012, .2 * v, 'highpass', 3600, 5000, 1, .05 + i * .06); }, mug(v) { tone('triangle', 520, 470, .09, .1 * v); tone('sine', 210, 150, .1, .12 * v); hiss(.05, .12 * v, 'lowpass', 1500, 400); }
});

/* ---- a seat, and a bed ---- */
function sitDown(p, i = 0) {
  if (P.sit) standUp(); const s = p.v.sit[i], a = seatWay(p), back = p.C.art.length === 4 && p.v.i === 2; P.sit = { p, x: P.x, y: P.y, t: 0, aim: a, x0: p.x + s[0] }; P.x = p.x + s[0]; P.y = p.y + s[1] + (back ? -1.2 : .6); P.z = s[2]; P.pose = 'sit'; P.D = CASTD; P.bare = 1; P.aim = a; P.vx = P.vy = 0; P.atk = P.act = P.toolAct = null; sfx('sigh');
}
function standUp(quiet) { const s = P.sit; if (!s) return; P.sit = null; P.pose = null; P.D = null; P.bare = 0; P.hid = 0; P.z = 0; if (s.p) s.p.ox = 0; if (!quiet) { [P.x, P.y] = clearSpot(G.map, s.x, s.y); sfx('step', null, null, 2); } }
/* true while you stay where you are */
function sitTick(dt) {
  const s = P.sit, [x, y] = moveVec(); s.t += dt; P.moving = 0; P.vx = P.vy = 0; Input.tap = 0; if (s.bed) { if (s.t > 1.5 && !G.fadeDir) { const f = s.done; s.done = null; if (f) f(); } return true; }
  if (s.t > .22 && (x || y) || s.p.gone) { standUp(); return false; } P.aim = s.aim; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * .03 * dt); P.en = Math.min(P.maxEn, P.en + 2.4 * dt); if (s.p.C.rocks && !reduceMotion) { s.p.ox = Math.round(Math.sin(s.t * 2.1) * 1.4); P.x = s.x0 + s.p.ox; } return true;
}
/* tucked in, with your head on the pillow */
function bedDown(p, done) { if (P.sit) standUp(1); P.sit = { p, bed: 1, x: P.x, y: P.y, t: 0, done }; P.hid = 1; P.vx = P.vy = 0; P.atk = P.act = P.toolAct = null; sfx('sigh'); homeS().bed = [G.map.home, p.q[1], p.q[2]]; }
const inBed = p => P && P.sit && P.sit.bed && P.sit.p === p;
/* which bed is yours: the one you used last, or the best there is */
function myBed() {
  const H = homeS(), L = []; for (const k in HOMEROOM) if (homeHas(k)) for (const q of H.put[k]) if (PIECE[q[0]] && PIECE[q[0]].act === 'bed') L.push([k, q]); const b = H.bed; return L.find(([k, q]) => b && k === b[0] && q[1] === b[1] && q[2] === b[2]) || L.sort((a, b) => PIECE[b[1][0]].c - PIECE[a[1][0]].c)[0] || null;
}
/* morning, on the edge of your own bed. With no bed at all it is the floor */
function wakeHome() {
  const B = myBed(); if (P.sit) standUp(1); if (G.map.home !== (B ? B[0] : 'main')) goHome(B ? B[0] : 'main'); const m = G.map, p = B && m.props.find(p => p.q === B[1]); P.aim = Math.PI / 2; if (!p) { [P.x, P.y] = clearSpot(m, HX + m.W / 2, HY + m.H / 2); homeCam(1); return; }
  const b = p.bb, T0 = [[b[2] + 8, p.y - 8], [b[0] - 8, p.y - 8], [p.x, b[3] + 8], [b[2] + 8, b[3] - 3], [b[0] - 8, b[3] - 3], [p.x, b[1] - 6]].filter(([x, y]) => x > HX + 5 && x < HX + m.W - 5 && y > HY + 5 && y < HY + m.H - 2); const s = T0.find(([x, y]) => !m.hits(x, y, 6)) || clearSpot(m, p.x, b[3] + 8); [P.x, P.y] = s; homeCam(1);
}
function askBed(p) {
  const nap = G.time < 21 * 60, L = [['Sleep until morning', () => bedDown(p, () => sleep())]]; if (nap) L.push(['Nap for two hours', () => bedDown(p, () => fadeTo(napped))]); L.push(['Not yet', null]);
  UI.ask('Turn in for the night?', G.time < 18 * 60 ? `It is only ${clockText()}. Sleeping skips to tomorrow morning.` : 'Your crops grow overnight if they were watered.', L);
}
function napped() { G.time += 120; P.hp = P.maxHp; P.en = Math.min(P.maxEn, P.en + P.maxEn * .5); standUp(); G.warn = 0; sfx('page'); later(.5, () => hint(rnd.pick(['Two hours, and a crease down one cheek.', 'You wake up not knowing what year it is. It is this one.', 'A nap. Kings have done it with less reason.', 'You dreamed that you were watering. You were not.']))); }

/* ---- comfort, and what a good night does ---- */
const SNUG = [[0, 'Draughty'], [25, 'Dry'], [50, 'Homely'], [90, 'Snug'], [145, 'Handsome'], [215, 'The Talk of the Valley'], [300, 'Fit for a King']];
const RESTED = [{}, { hp: 10 }, { hp: 20, en: 10 }, { hp: 30, en: 20, atk: .03 }, { hp: 45, en: 25, atk: .05, def: 2 }, { hp: 60, en: 30, atk: .08, def: 3, spd: .04 }, { hp: 80, en: 40, atk: .1, def: 4, spd: .05, up: 1 }];
/* the second of a thing counts half, the third a quarter, and after that nobody is impressed */
function comfort() {
  const H = homeS(), n = {}, sets = {}; let v = 0; for (const k in HOMEROOM) if (homeHas(k)) { for (const q of H.put[k]) { const C = PIECE[q[0]]; if (!C) continue; const i = n[C.id] = (n[C.id] || 0) + 1; v += C.c * (i < 4 ? [1, .5, .25][i - 1] : 0); if (C.set && i === 1) sets[C.set] = (sets[C.set] || 0) + 1; if (C.show && q[4]) v += shownWorth(q[4]); } const w = PAPER[H.paper[k]], f = FLOORING[H.floor[k]]; v += (w ? w.c : 0) + (f ? f.c : 0); for (const S of [w, f]) if (S && S.set && !n['*' + S.name]) { n['*' + S.name] = 1; sets[S.set] = (sets[S.set] || 0) + 1; } }
  const on = Object.keys(sets).filter(k => sets[k] >= SETNEED); v = Math.floor(v + on.length * 10); let t = 0; while (t < SNUG.length - 1 && v >= SNUG[t + 1][0]) t++; return { v, t, n: SNUG[t][1], sets, on, next: SNUG[t + 1] || null };
}
/* something worth looking at makes a room better */
const shownWorth = s => { const I = ITEMS[s.id]; return I ? clamp(Math.round(1 + Math.log10(Math.max(1, itemVal(s))) + (I.uniq ? 2 : 0)), 1, 7) : 0; };
const restNow = () => { const H = P && G.stats && G.stats.home, r = H && H.rest; return r && r.d === absDay() ? r : null; };
function restSum(k) { const r = restNow(); if (!r) return 0; let v = RESTED[r.t] && RESTED[r.t][k] || 0; for (const s of r.s) if (SETS[s] && SETS[s].d[k]) v += SETS[s].d[k]; return v; }
const REST_SAY = { hp: v => `+${v} health`, en: v => `+${v} energy`, atk: v => `+${Math.round(v * 100)}% damage`, def: v => `+${v} armour`, spd: v => `+${Math.round(v * 100)}% speed`, up: () => 'once today, you get up again when you fall' };
const restText = t => Object.keys(RESTED[t]).map(k => REST_SAY[k](RESTED[t][k])).join(', ');
/* called on the stroke of morning, before you are counted whole again */
function homeNight(rep) {
  const H = homeS(); H.rest = null; if (!inHome() || rep.pass) return; const C = comfort(); if (!C.t && !C.on.length) { rep.rest = 'You slept in a draught. A better furnished house would do you good.'; return; } H.rest = { d: absDay(), t: C.t, s: C.on }; const L = [C.t ? restText(C.t) : '', ...C.on.map(k => SETS[k].say)].filter(x => x); rep.rest = `${['', 'You slept in the dry.', 'You slept well.', 'You slept very well.', 'You slept like a stone in a good bed.', 'You slept so well that people have heard about it.', 'You slept like a king, only better.'][C.t] || ''} Today: ${L.join(', ')}.`.trim();
}
/* fit for a king: once a day you get up again */
function bedSave() { const r = restNow(); if (!r || r.up || !(RESTED[r.t] || {}).up) return false; r.up = 1; P.hp = Math.round(P.maxHp * .5); P.iv = 2.4; FX.flash = .4; FX.flashC = '#fff3a8'; ring(P.x, P.y, 6, 70, .6, '#fff3a8', 4); burst(P.x, P.y, 14, 'gold', 34, 130, { up: 140 }); sfx('level'); hint('You fall, and find that you slept too well for that. Up you get.'); return true; }

/* ---- things that you have earned ---- */
const hasWon = k => k === 'abbot' ? !!(P.done && P.done.mass) || !!G.stats.bosses.abbot : !!G.stats.bosses[k];
function wonCheck() {
  if (!P || !G.stats || G.bout || P.combat > 0) return; const H = homeS(), L = Object.keys(WONART).filter(k => !H.won[k] && hasWon(k)); if (!L.length) return; for (const k of L) { H.won[k] = 1; H.shed.push(['won_' + k]); }
  if (L.length > 1) { chat('sys', `${L.length} trophies are waiting in your shed. Hang them on your wall at home.`); toast(`${L.length} trophies`, { iconProp: 'f_won_' + L[0] }, 'For your wall at home'); } else { chat('sys', `A trophy for your wall: ${PIECE['won_' + L[0]].name}. It is in your shed.`); toast(PIECE['won_' + L[0]].name, { iconProp: 'f_won_' + L[0] }, 'For your wall at home'); }
}
Bus.on('season', () => { for (const k in Home.maps) Home.maps[k].season = SEASONS[G.season]; });
