'use strict';
/* Scenes: what people show you once they have come to like you. The valley stands still while a script moves a few of them about in it, lets them talk, and now
   and then gives you something to do. The scripts are in the moments files: SCN[k] = { n, at, end, hail, yes, ask, play: function* (s) {…}, stay }, where s is the
   stage manager below. Whatever a script yields is waited for: seconds, a walk, a line of talk, a choice, a small task, or a list of several at once. */
const SCN = {};
const scnS = () => G.stats.scn || (G.stats.scn = {});
const sawScene = k => !!(P && G.stats && G.stats.scn && G.stats.scn[k]);
/* is somebody waiting to show you something? */
const sceneDue = k => !!(SCN[k] && P && !sawScene(k) && P.met && P.met[k] && hearts(k) >= (SCN[k].at || 5) && !G.scn && !G.show && !G.bout && !G.event && !fairDay() && G.time > (SCN[k].from || 6) * 60 && G.time < (SCN[k].till || 23) * 60 && (!SCN[k].when || SCN[k].when()));
function sceneInvite(k) { const N = NPCS[k], D = SCN[k], end = (D.end || 0) * 60, w = end - G.time > 90 ? `You will be back at about ${hourText(end)}.` : 'It will not take long.'; UI.dialog({ npc: k, who: N.name, role: N.role, look: N.look, tone: N.tone, hearts: hearts(k), mood: D.mood || 0, text: D.ask, extra: `<p class="foot">${w}</p>`, opts: [[D.go || 'Yes', () => openScene(k), 'y love'], ['Another time', null]] }); }
const hourText = m => { const h = Math.floor(m / 60) % 24, q = Math.round(m % 60); if (!q && (h === 12 || !h)) return h ? 'noon' : 'midnight'; return `${h % 12 || 12}${q ? ':' + String(q).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };

/* ---- waiting: everything becomes something with a tick that says when it is over ---- */
function waitOf(w) {
  if (w == null) return { tick: () => true }; if (typeof w === 'number') { let t = w; return { tick: dt => (t -= dt) <= 1e-6 }; } if (typeof w === 'function') return { tick: w };
  if (Array.isArray(w)) { const L = w.map(waitOf), on = f => (...a) => { for (const q of L) if (!q.ok && q[f]) q[f](...a); }; return { get line() { return L.some(q => !q.ok && q.line); }, get result() { return L.map(q => q.result); }, tick(dt) { let all = true; for (const q of L) if (!q.ok && !(q.ok = !!q.tick(dt))) all = false; return all; }, press: on('press'), release: on('release'), draw: on('draw'), over: on('over') }; }
  if (typeof w.next === 'function') { let cur = null; const on = f => (...a) => { if (cur && cur[f]) cur[f](...a); }; return { get line() { return cur && cur.line; }, get cur() { return cur && cur.cur || cur; }, tick(dt) { for (let i = 0; i < 60; i++) { if (cur && !cur.tick(dt)) return false; const r = w.next(cur ? cur.result : undefined); if (r.done) { cur = null; this.result = r.value; return true; } cur = waitOf(r.value); dt = 0; } return false; }, press: on('press'), release: on('release'), draw: on('draw'), over: on('over') }; }
  return w;
}

/* ---- little pictures over people's heads ---- */
const EMOC = { r: '#d9384a', R: '#f7915e', k: '#1a1120', b: '#3a68b5', B: '#9bd8ee', w: '#ffffff', y: '#f4ca4b', g: '#979aa3', p: '#7746a6', o: '#dd7020', d: '#6d4a3c' };
const EMOP = {
  heart: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], '!': ['..rr..', '..rr..', '..rr..', '..rr..', '......', '..rr..'], '?': ['.bbbb.', 'bb..bb', '...bb.', '..bb..', '......', '..bb..'],
  dots: ['.......', '.......', 'dd.dd.dd', 'dd.dd.dd', '.......'], note: ['..kkkkk', '..k...k', '..k...k', '..k...k', 'kkk.kkk', 'kkk.kkk'], z: ['pppp...', '..p....', '.p.ppp.', 'pppp.p.', '....p..', '....ppp'],
  sweat: ['...b...', '...b...', '..bBb..', '.bBbbb.', '.bbbbb.', '..bbb..'], mad: ['r.r.r', '.rrr.', 'rr.rr', '.rrr.', 'r.r.r'], sad: ['.ggggg.', 'ggggggg', 'ggggggg', '.b..b..', '..b..b.', '.b..b..'], idea: ['..yyy..', '.yywyy.', '.yyyyy.', '..yyy..', '..ggg..', '...g...'],
  star: ['...y...', '...y...', 'yyyyyyy', '..yyy..', '.yy.yy.', '.y...y.'], hush: ['kk...kk', '.......', '..rrr..', '.r...r.', '.......'], flame: ['...o...', '..oo...', '.oyoo..', '.oyyo..', '.oyyo..', '..oo...'], coin: ['.yyyy.', 'yywwyy', 'ywyyyy', 'yyyywy', 'yywwyy', '.yyyy.']
};
const emoSpr = k => sprite('emo' + k, 19, 20, 9, 19, p => {
  p.at(0, 0); const C = R.cream[4]; for (let y = 1; y < 15; y++) for (let x = 1; x < 18; x++) { const d = Math.min(x - 1, 17 - x, y - 1, 14 - y); if (d === 0 && (x === 1 || x === 17) && (y === 1 || y === 14)) continue; p.raw(x, y, d === 0 && y === 14 ? R.cream[2] : C); } p.raw(8, 15, C); p.raw(9, 15, C); p.raw(10, 15, C); p.raw(9, 16, C);
  const L = EMOP[k] || EMOP.dots, w = Math.max(...L.map(r => r.length)), x0 = 1 + Math.round((17 - w) / 2), y0 = 1 + Math.round((14 - L.length) / 2); L.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') p.raw(x0 + i, y0 + j, u32(EMOC[r[i]])); });
}, { ot: 1 });

/* ---- people who can act ----
   A pose is { arms: [[x, y], [x, y]] or none, drop: how far the legs are folded, rot, sy, lie, item: where a carried thing goes }. x points the way they face */
const POSES = {
  up: { arms: [[8, -28], [-8, -28]], wave: 1.6 }, hold: { arms: [[4, -9], [-4, -9]], side: [[8, -9], [7, -8]], item: [0, -8], itemS: [10, -9] }, over: { arms: [[5, -30], [-5, -30]], side: [[3, -31], [-3, -31]], item: [0, -33], itemS: [0, -33] }, bear: { arms: [[9, -9], [-6, -8]], side: [[10, -10], [-2, -8]], item: [11, -9], itemS: [13, -10] }, hug: { arms: [[2, -10], [-2, -12]], side: [[6, -11], [6, -9]], item: [0, -9], itemS: [8, -9] },
  face: { arms: [[4, -18], [-4, -18]], side: [[6, -18], [5, -17]] }, pray: { arms: [[1, -13], [-1, -13]], side: [[6, -14], [6, -13]] }, ear: { arms: [[6, -21], [-6, -9]], side: [[1, -21], [-2, -8]] }, point: { arms: [[13, -14], [-6, -8]], side: [[15, -15], [-2, -8]] }, hat: { arms: [[4, -26], [-6, -8]], side: [[5, -25], [-2, -8]] }, wave: { arms: [[9, -27], [-6, -8]], side: [[8, -27], [-2, -8]], wave: 2.4 },
  hips: { arms: [[7, -8], [-7, -8]], side: [[3, -8], [-3, -8]] }, sit: { drop: 4 }, sithold: { drop: 4, arms: [[4, -9], [-4, -9]], side: [[8, -9], [7, -8]], item: [0, -8], itemS: [10, -9] }, kneel: { drop: 6 }, kneelhold: { drop: 6, arms: [[4, -8], [-4, -8]], side: [[9, -7], [8, -6]], item: [0, -6], itemS: [11, -7] }, bow: { rot: .5, sy: .84 }, lie: { lie: 1 }, lean: { rot: .16 }, back: { rot: -.16 },
  slump: { drop: 4, rot: .62, arms: [[8, -8], [-8, -8]], side: [[11, -11], [9, -10]] }, reach: { arms: [[6, -22], [-6, -20]], side: [[12, -18], [10, -16]], item: [0, -24], itemS: [13, -18] }, laugh: { arms: [[3, -9], [-3, -9]], side: [[5, -9], [3, -8]], bob: 9 }, sing: { arms: [[8, -15], [-8, -15]], side: [[9, -16], [-5, -10]], bob: 1.4 }, ham: { arms: [[9, -20], [-9, -14]], side: [[11, -20], [-7, -14]] }
};
const CASTD = {
  paint(g, a) {
    const q = POSES[a.pose]; if (!q && !a.jit) return 0; const L = a.look, k = L.k || 1, c = Math.cos(a.aim), s = Math.sin(a.aim), v = Math.abs(c) > .72 ? 1 : s > 0 ? 0 : 2, fl = v === 1 && c < 0, sg = fl ? -1 : 1, mv = a.moving > 0, f = mv ? 2 + (Math.floor(a.walk) % 6 + 6) % 6 : Math.floor(G.clock * 1.7 + a.seed) % 2, arms = q && q.arms, still = reduceMotion;
    const x = Math.round(a.x - View.cx + (a.jit && !still ? Math.sin(G.clock * 47) * .9 : 0)), y = Math.round(a.y - View.cy - (a.z || 0) - (q && q.bob && !still ? Math.abs(Math.sin(G.clock * q.bob)) * 1.6 : 0)), S = body(L, v, f, arms ? 0 : 2); a.sprite = S; a.flip = fl; if (!q) { blit(g, S, x, y, fl); return 1; }
    if (q.lie) { blit(g, S, x, y - 5, false, { rot: (a.lieR || 1) * Math.PI / 2, py: 0 }); return 1; }
    const d = q.drop || 0, C = armCol(L), by = f === 1 ? 1 : 0, it = a.item, IP = v === 1 ? q.itemS : q.item, H = arms && (v === 1 ? q.side || arms : arms), wob = q.wave && !still ? Math.sin(G.clock * 7 + a.seed) * q.wave : 0;
    const thing = () => { if (it && IP) { const w = it.ax ?? it.width / 2, h = it.ay ?? it.height / 2; g.drawImage(it, Math.round(x + sg * IP[0] * k - w), Math.round(y + (IP[1] + d) * k + by - h)); } }, limbs = () => { if (H) H.forEach(([hx, hy], i) => limb(g, x + (v === 1 ? 0 : (i ? -5 : 5) * k), y + (-13 + d) * k + by, x + sg * (hx + wob * (i ? -1 : 1)) * k, y + (hy + d) * k + by, C[0], C[1], k)); };
    if (v === 2) { thing(); limbs(); } if (d) { const h = S.ay - Math.round(d * k); g.save(); g.translate(x, y); if (fl) g.scale(-1, 1); if (q.rot && v === 1) { g.translate(0, -7 * k); g.rotate(q.rot); g.translate(0, 7 * k); } g.drawImage(S, 0, 0, S.width, h, -S.ax, -S.ay + Math.round(d * k), S.width, h); g.restore(); } else blit(g, S, x, y, fl, q.rot || q.sy ? { rot: v === 1 ? (q.rot || 0) * sg : 0, sy: v === 1 ? 1 : q.sy || 1, sx: 1 } : null); if (v !== 2) { if (arms) limbs(); thing(); } return 1;
  }
};
const castBody = (look, o) => Object.assign({ kind: 'cast', human: 1, look, r: 6, st: {}, aim: Math.PI / 2, walk: 0, moving: 0, seed: rnd() * 9, D: CASTD, path: [], v: 46, vx: 0, vy: 0 }, o);
const castBeast = (type, opt, o) => Object.assign({ kind: 'cast', type, r: 7, st: {}, aim: 0, walk: 0, moving: 0, seed: rnd() * 9, D: { s: [type, opt || null] }, path: [], v: 40, vx: 0, vy: 0 }, o);
const FACING = { e: 0, s: Math.PI / 2, w: Math.PI, n: -Math.PI / 2, se: Math.PI / 4, sw: Math.PI * 3 / 4, ne: -Math.PI / 4, nw: -Math.PI * 3 / 4 };

/* ================= the stage manager =================
   Places are in tiles. In a room they count from the corner of its floor. */
class Stagehand {
  constructor(k, D, again) {
    Object.assign(this, { k, D, again, cast: [], own: [], hid: [], side: [], t: 0, ox: 0, oy: 0, black: 1, blackTo: 1, blackV: 2, cx: 0, cy: 0, lift: 0, liftTo: 0, pan: null, fol: null, tune: 'none', joy: 0, near: null, pick: {}, titleT: 0, mist: 0 });
    this.was = { map: G.map, time: G.time, rain: G.rain, x: G.cam.x, y: G.cam.y, season: G.season }; this.me = castBody(P.look, { me: 1, lamp: [78, 'warm', .55] }); this.main = null;
  }
  /* ---- where and when ---- */
  at(m, x, y, h) { if (m !== G.map) this.strike(); G.map = m; const p = m.room ? ROOMPAD : 0; this.ox = this.oy = p; this.cx = (x + p) * 16; this.cy = (y + p) * 16; this.fol = null; this.pan = null; this.aimCam(0); if (h != null) this.hour(h); View.snap = 1; return this; }
  /* come closer. Best done in the dark */
  zoom(z) { if ((View.zoom || 1) === z) return; View.zoom = z; resizeView(); View.snap = 1; }
  hour(h) { G.time = h * 60; } rain(on) { G.rain = !!on; }
  song(n) { this.tune = n || 'none'; }
  open(sec = .9) { const s = this; return { tick: () => { if (s.titleT > 0) return false; s.blackTo = 0; s.blackV = 1 / sec; return s.black <= .02; } }; }
  fade(to, sec = .7) { const s = this; s.blackTo = to; s.blackV = 1 / sec; return { tick: () => Math.abs(s.black - to) < .02 }; }
  /* ---- who and what ---- */
  X(x) { return (x + this.ox) * 16; } Y(y) { return (y + this.oy) * 16; }
  put(a, x, y, face) { a.x = this.X(x); a.y = this.Y(y); a.path = []; if (face != null) this.face(a, face); if (!this.cast.includes(a)) this.cast.push(a); return a; }
  man(k, x, y, face, o) { const N = NPCS[k], a = castBody(o && o.look || N.look, Object.assign({ npc: k, n: N.name }, o)); this[k] = a; return this.put(a, x, y, face); }
  extra(look, x, y, face, o) { return this.put(castBody(look, o), x, y, face); }
  beast(type, x, y, face, o) { return this.put(castBeast(type, o && o.opt, o), x, y, face); }
  /* a thing that moves about: paint(g, x, y, a) draws it */
  thing(paint, x, y, o) { return this.put(Object.assign(castBody(null, { bare: 1 }), { D: { paint: (g, a) => { paint(g, Math.round(a.x - View.cx), Math.round(a.y - View.cy - (a.z || 0)), a); return 1; } } }, o), x, y); }
  out(...L) { for (const a of L) { const i = this.cast.indexOf(a); if (i >= 0) this.cast.splice(i, 1); } }
  prop(k, x, y, o) { const p = deco(G.map, k, x + this.ox, y + this.oy, Object.assign({ solid: 0 }, o)); this.own.push(p); return p; }
  pull(p) { const i = this.own.indexOf(p); if (i >= 0) this.own.splice(i, 1); if (p.map) p.map.remove(p); }
  /* put something of the valley's out of sight until the end */
  hide(fn) { for (const p of G.map.props) if (!p.hid && fn(p)) { p.hid = 1; this.hid.push(p); } }
  /* change something of the valley's, and have it changed back at the end */
  set(o, k, v) { (this.undo || (this.undo = [])).push([o, k, o[k]]); o[k] = v; return o; }
  strike() { while (this.undo && this.undo.length) { const [o, k, v] = this.undo.pop(); o[k] = v; } for (const p of this.own) if (p.map) p.map.remove(p); this.own.length = 0; for (const p of this.hid) p.hid = 0; this.hid.length = 0; this.cast.length = 0; }
  /* ---- moving ---- */
  face(a, to) { a.aim = typeof to === 'number' ? to : typeof to === 'string' ? FACING[to] : Array.isArray(to) ? Math.atan2(this.Y(to[1]) - a.y, this.X(to[0]) - a.x) : Math.atan2(to.y - a.y, to.x - a.x); return a; }
  look(a, b) { this.face(a, b); this.face(b, a); }
  /* everybody in the list turns to look */
  turn(L, to) { for (const a of L) this.face(a, to); }
  go(a, ...pts) { let o = {}; const l = pts[pts.length - 1]; if (l && !Array.isArray(l) && typeof l === 'object') o = pts.pop(); a.path = pts.map(p => [this.X(p[0]), this.Y(p[1])]); a.v = o.v || 46; a.endF = o.face; a.still = o.still; return { who: a, tick: () => !a.path.length }; }
  jump(a, h = 9, sec = .32) { a.jmp = [0, sec, h]; return { tick: () => !a.jmp }; }
  /* somebody at the door */
  *knock(n = 3, v = .9, gap = .19) { for (let i = 0; i < n; i++) { sfx('knock', null, null, v); yield gap; } }
  emote(a, k, sec = 1.5) { a.emo = [k, sec, 0]; sfx('emo'); return sec > .8 ? .7 : sec; }
  /* a few words over somebody's head, for people who are only passing */
  bark(a, t, sec = 2.4) { a.say = t; a.sayT = sec; }
  cam(x, y, sec = 0) { this.fol = null; const X = this.X(x), Y = this.Y(y); if (!sec) { this.pan = null; this.cx = X; this.cy = Y; return 0; } const q = this.pan = { x0: this.cx, y0: this.cy, x1: X, y1: Y, t: 0, sec }; return { tick: () => this.pan !== q || q.t >= q.sec }; }
  follow(a, dy = -10) { this.fol = a; this.folY = dy; this.pan = null; }
  also(g) { const w = waitOf(g); this.side.push(w); return w; }
  shake(n) { FX.shake = Math.max(FX.shake, n); }
  /* any sound of the game or of the valley, wherever it comes from */
  hear(k, v = 1, pan = 0) { if (!Snd.ctx) return; if (SFX[k]) sfx(k, null, null, v); else if (SONGBIRD[k] && Snd.world) sing(k, pan, v); }
  /* ---- talking ---- */
  who(w) { if (w && w.kind === 'cast') return { n: w.n || '', k: w.npc || w.face_, look: w.look, tone: w.npc ? NPCS[w.npc].tone : w.tone, a: w }; if (typeof w === 'string') { const N = NPCS[w]; return { n: N.name, k: w, look: N.look, tone: N.tone, a: this[w] }; } return Object.assign({ tone: 1 }, w); }
  say(w, text, mood = 0) { return sceneLine(this, this.who(w), text, mood); }
  ask(w, text, opts, mood = 0) { return sceneLine(this, w ? this.who(w) : null, text, mood, opts); }
  tell(text) { return sceneLine(this, null, text, 0); }
  /* a page, a label, a letter: something to look at until you have seen enough */
  card(html, cls = '') { const s = this; let done = 0, t = 0; return { line: 0, page: 1, tick(dt) { if (!t) { $('scc').innerHTML = `<div class="${cls}">${html}</div>`; $('scc').className = 'on'; sfx('page'); } t += dt; if (done) { $('scc').className = ''; $('scc').innerHTML = ''; sfx('ui'); return true; } return false; }, press(c) { if (c === 'go' && t > .35) done = 1; } }; }
  /* ---- things to do ---- */
  task(kb, touch) { const h = kb == null ? '' : Input.touch && touch != null ? touch : kb, e = $('sct'); if (e.h !== h) { e.h = h; e.innerHTML = h; e.className = h ? 'on' : ''; } }
  pads(L) { const b = $('scp'), h = L.map(([c, t]) => `<button class="tb st-${c}" data-c="${c}">${t}</button>`).join(''); if (b.h === h) return; b.h = h; b.innerHTML = h; for (const e of b.querySelectorAll('[data-c]')) { const up = () => { e.classList.remove('on'); scenePress(e.dataset.c, 0); }; e.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); sndInit(); e.classList.add('on'); scenePress(e.dataset.c, 1); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, up); } }
  /* walk about by yourself until something is used. Spots are { at: [x, y] or an actor, r, t: what the button says, do } */
  wander(o) {
    const s = this, me = s.me, v = o.v || 74; let near = null, t = 0; s.follow(me, o.dy ?? -14); const pos = p => Array.isArray(p.at) ? [s.X(p.at[0]), s.Y(p.at[1])] : [p.at.x, p.at.y];
    return {
      free: 1, spots: o.spots, pos, tick(dt) {
        t += dt; s.joy = 1; const [ix, iy] = moveVec(), m = G.map; if (ix || iy) { const x = me.x, y = me.y, k = (o.slow ? o.slow() : 1) * v * dt; m.move(me, ix * k, iy * k); if (o.fence) { me.x = clamp(me.x, s.X(o.fence[0]), s.X(o.fence[2])); me.y = clamp(me.y, s.Y(o.fence[1]), s.Y(o.fence[3])); } me.aim = Math.atan2(iy, ix); walked(me, dist(x, y, me.x, me.y)); }
        near = null; let b = 1e9; for (const p of o.spots()) { const [x, y] = pos(p), d = dist(x, y, me.x, me.y); if (p.auto) { if (d < (p.r || 18)) { this.result = p; s.joy = 0; s.task(); s.pads([]); return true; } continue; } if (d < (p.r || 24) && d < b) { b = d; near = p; } }
        s.near = near ? [...pos(near), near.t] : null; s.pads([...(near ? [['go', (near.t || 'Use').split(' ')[0]]] : []), ...(o.pads || [])]); const w = near ? `<kbd>E</kbd>${near.t}` : o.text || ''; s.task(w, near ? near.t : o.touch || o.text || ''); if (o.tick) o.tick(dt);
        if (this.used) { this.result = this.used; this.used = null; s.near = null; s.task(); s.pads([]); s.joy = 0; return true; } return !!(o.until && o.until());
      }, press(c) { if (c === 'go' && near && t > .2) { this.used = near; sfx('ui'); } },
      /* where you are wanted: over it, or at the edge of the picture on the way to it */
      draw(g, X, Y) { for (const p of o.spots()) if (p.auto && !p.quiet) { const [x, y] = pos(p), hx = Math.round(clamp(x - X, 14, View.vw - 14)), hy = Math.round(clamp(y - Y - (p.up ?? 26), 30, View.vh - 26)) + (reduceMotion ? 0 : Math.round(Math.sin(G.clock * 5) * 1.5)); g.fillStyle = '#1a1120'; for (let i = 0; i < 6; i++) g.fillRect(hx - 6 + i, hy - 1 + i, 12 - i * 2, 1); g.fillRect(hx - 6, hy - 2, 12, 1); g.fillStyle = '#ffd84a'; for (let i = 0; i < 4; i++) g.fillRect(hx - 4 + i, hy + i - 1, 8 - i * 2, 1); } }
    };
  }
  *roam(o) { const L = o.spots; for (; ;) { const p = yield this.wander(Object.assign({}, o, { spots: () => L.filter(q => !q.gone && (!q.when || q.when())) })); this.near = null; if (p) { p.n = (p.n || 0) + 1; if (p.once) p.gone = 1; if (p.do) { const r = p.do(p); if (r != null) yield* (typeof r.next === 'function' ? r : (function* () { yield r; })()); } } if (o.until()) break; } this.joy = 0; this.task(); this.pads([]); }
  /* press as the ring closes: L holds the moments, in seconds. The answer is { n, of } */
  beats(o) {
    const s = this, L = o.L, win = o.win || .17, lead = o.lead || 1.05, J = L.map(() => 0); let t = -(o.pre ?? 1), i = 0, n = 0; s.pads([['go', o.pad || 'Hit']]);
    return {
      beat: L, now: () => t, tick(dt) { if (t < -.9 || !this.up) { this.up = 1; s.task(o.text, o.touch); } t += dt; if (o.tick) o.tick(t, dt); while (i < L.length && t > L[i] + win) { if (!J[i]) { J[i] = -1; if (o.miss) o.miss(i); } i++; } if (t < L[L.length - 1] + (o.tail ?? .5)) return false; this.result = { n, of: L.length }; s.task(); s.pads([]); return true; },
      press(c) { if (c !== 'go') return; let b = -1, d = 9; for (let q = 0; q < L.length; q++) if (!J[q] && Math.abs(t - L[q]) < d) { d = Math.abs(t - L[q]); b = q; } if (b < 0 || d > win * 2) { if (o.idle) o.idle(); return; } if (d <= win) { J[b] = 1; n++; if (o.hit) o.hit(b, t - L[b]); } else { J[b] = -1; if (o.miss) o.miss(b); } },
      draw(g, X, Y) { const [x, y] = o.at(), R0 = o.r || 11; for (let q = 0; q < L.length; q++) { const u = L[q] - t; if (J[q] > 0 && t - L[q] < .22) { g.fillStyle = '#fff3c8'; pxRing(g, x - X, y - Y, R0 + (t - L[q]) * 46, (R0 + (t - L[q]) * 46) * SQ, 2); } if (J[q] || u < -.05 || u > lead) continue; g.fillStyle = '#1a1120'; const r = R0 + u / lead * 30; pxRing(g, x - X, y - Y, r + 1, (r + 1) * SQ, 3); g.fillStyle = u < win ? '#fff3c8' : '#f4ca4b'; pxRing(g, x - X, y - Y, r, r * SQ, 1); } g.fillStyle = '#1a1120'; pxRing(g, x - X, y - Y, R0 + 1, (R0 + 1) * SQ, 3); g.fillStyle = '#ffffff'; pxRing(g, x - X, y - Y, R0, R0 * SQ, 1); }
    };
  }
  /* hold the button until it is done */
  hold(o) {
    const s = this; let u = 0, on = 0; s.pads([['go', o.pad || 'Hold']]);
    return { holds: 1, tick(dt) { s.task(o.text, o.touch); u = clamp(u + (on ? dt : -dt * (o.slip ?? .5)) / o.t, 0, 1); if (o.tick) o.tick(u, on, dt); if (u < 1) return false; s.task(); s.pads([]); return true; }, press(c) { if (c === 'go') on = 1; }, release(c) { if (c === 'go') on = 0; }, over(q, z, W, H) { sceneMeter(q, z, W, o.low ? H * (Input.touch ? .9 : .68) : H, u); } };
  }
  /* press many times */
  mash(o) { const s = this; let n = 0, k = 0; s.pads([['go', o.pad || 'Go']]); return { mashes: 1, tick(dt) { s.task(o.text, o.touch); k = Math.max(0, k - dt * (o.drop ?? .35)); if (o.tick) o.tick(clamp((n + k) / o.n, 0, 1), dt); if (n < o.n) return false; s.task(); s.pads([]); return true; }, press(c) { if (c !== 'go') return; n++; k = 1; if (o.hit) o.hit(n); }, over(q, z, W, H) { sceneMeter(q, z, W, H, n / o.n); } }; }
  /* do nothing at all, which is harder. stir(n) is called when you spoil it; it answers with how many seconds to wind back to */
  still(o) {
    const s = this; let t = 0, n = 0, grace = .7; const bad = () => { if (grace > 0) return; n++; grace = 1.2; const b = o.stir ? o.stir(n, t) : 0; t = b == null ? 0 : b; };
    return { stills: 1, tick(dt) { s.task(o.text, o.touch); if (grace > 0) grace -= dt; else { const [x, y] = moveVec(); if (x || y) bad(); } t += dt; if (o.tick) o.tick(t, dt); if (t < o.t) return false; this.result = n; s.task(); return true; }, press: bad };
  }
}

/* ================= talk ================= */
const PAUSE = { '.': .2, '!': .18, '?': .2, ',': .08, ':': .14, ';': .12 };
function sceneLine(s, w, text, mood, opts) {
  let n = 0, hold = 0, up = 0, done = 0, sel = 0, since = 0, paint = null; const T = text, box = () => $('scd'), typed = () => n >= T.length;
  const pickOne = i => { if (done || since < .16) return; self.result = i; done = 1; sfx('ui'); }, mark = () => { [...box().querySelectorAll('.opts .btn')].forEach((b, i) => b.classList.toggle('sel', i === sel && !Input.touch)); };
  const self = {
    line: 1, opts, text: T, tick(dt) {
      if (!up) { up = 1; paint = sceneTalk(s, w, opts); s.speaker = w && w.a || null; } const L = $('scl'), E = [...T]; if (!typed()) { if (hold > 0) hold -= dt; else { n += dt * 54; const i = Math.min(T.length, Math.floor(n)); if (i !== L.n) { L.n = i; L.innerHTML = esc(T.slice(0, i)) + (i < T.length ? `<s>${esc(T.slice(i))}</s>` : ''); const c = T[i - 1]; if (PAUSE[c] && (T[i] === ' ' || i === T.length)) hold = PAUSE[c]; if (i % 3 === 0 && w && !w.mute) { Snd.tp = w.tone || 1; sfx('talk'); } } } } else if (L.n !== T.length) { L.n = T.length; L.textContent = T; }
      if (paint) paint(mood, !typed() && hold <= 0 && Math.floor(n) % 6 < 4 && /[a-z]/i.test(T[Math.floor(n)] || '') ? 1 : 0); if (typed()) { if (!since) { box().classList.add('done'); if (opts) { const b = box().querySelector('.opts'); b.innerHTML = opts.map((q, i) => btnH(esc(q), '', `data-o="${i}"`)).join(''); for (const e of b.querySelectorAll('[data-o]')) { e.addEventListener('pointerdown', v => v.stopPropagation()); e.onclick = () => pickOne(+e.dataset.o); } mark(); } } since += dt; } return !!done;
    },
    press(c) { if (!typed()) { if (c === 'go') { n = T.length; hold = 0; } return; } if (!opts) { if (c === 'go') { done = 1; sfx('ui'); } return; } if (c === 'up' || c === 'left') { sel = (sel + opts.length - 1) % opts.length; mark(); sfx('ui'); } else if (c === 'down' || c === 'right') { sel = (sel + 1) % opts.length; mark(); sfx('ui'); } else if (c === 'go') pickOne(sel); else if (/^n\d$/.test(c) && opts[c[1] - 1]) pickOne(c[1] - 1); }
  }; return self;
}
/* the box they talk from, kept up from one line to the next */
function sceneTalk(s, w, opts) {
  const b = $('scd'), key = w ? 'w' + w.n + (w.k || '') : 'tell'; b.classList.remove('done'); if (b.key !== key || !b.firstChild) { b.key = key; b.innerHTML = w ? `<div class="dlg"><div class="who"><canvas id="scf" width="72" height="72"></canvas><b>${esc(w.n)}</b></div><div class="say"><p id="scl"></p><div class="opts"></div><i class="nx"></i></div></div>` : '<div class="dlg tell"><div class="say"><p id="scl"></p><div class="opts"></div><i class="nx"></i></div></div>'; b.paint = w ? UI.face($('scf'), w.k, w.look) : null; } else b.querySelector('.opts').innerHTML = '';
  $('scl').n = -1; $('scl').textContent = ''; b.classList.toggle('asks', !!opts); b.classList.add('on'); return b.paint;
}
function sceneMeter(o, u, W, H, v) { const w = Math.min(W * .5, u * 16), h = u * .8, x = (W - w) / 2, y = H * .2, p = Math.max(2, u * .16); o.fillStyle = '#1a1120'; o.fillRect(x - p, y - p, w + p * 2, h + p * 2); o.fillStyle = '#4a3442'; o.fillRect(x, y, w, h); o.fillStyle = '#ffd84a'; o.fillRect(x, y, w * clamp(v, 0, 1), h); o.fillStyle = 'rgba(255,255,255,.32)'; o.fillRect(x, y, w * clamp(v, 0, 1), h * .3); }

/* ================= buttons ================= */
const SCNKEYS = { ' ': 'go', enter: 'go', e: 'go', q: 'alt', shift: 'alt', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', 1: 'n1', 2: 'n2', 3: 'n3', 4: 'n4' };
function scenePress(c, down) { const s = G.scn; if (!down) { if (Held[c]) { Held[c] = 0; if (s && !UI.modal && s.main && s.main.release) s.main.release(c); } return; } if (!s || UI.modal || G.fadeDir > 0 || Held[c] || s.over_ || s.titleT > 0) return; Held[c] = 1; if (s.main && s.main.press) s.main.press(c); }
function sceneKey(k, down) { if (down && k === 'escape') { sceneAsk(); return; } if (SCNKEYS[k]) scenePress(SCNKEYS[k], down); }
function scenePoint(e, down) { const r = View.c.getBoundingClientRect(), s = G.scn; Input.mx = e.clientX - r.left; Input.my = e.clientY - r.top; if (!s || UI.modal) return; if (down && s.tap && s.tap(Input.mx, Input.my)) return; if (e.pointerType === 'touch' && s.joy) { if (down) touchDown(e); return; } scenePress(e.button === 2 ? 'alt' : 'go', down); }
function scenePad(now, hit, was) { for (const [i, c] of [[0, 'go'], [2, 'go'], [7, 'go'], [1, 'alt'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']]) if (hit(i)) scenePress(c, 1); else if (!now[i] && was[i]) scenePress(c, 0); if (hit(9)) sceneAsk(); }
function sceneBox() {
  let b = $('scn'); if (b) return b; b = document.createElement('div'); b.id = 'scn'; b.innerHTML = '<button id="scx">Skip</button><div id="sct" role="status"></div><div id="scc"></div><div id="scp"></div><div id="scd"></div>'; $('modal').before(b); $('scx').onclick = () => { sfx('ui'); sceneAsk(); };
  for (const id of ['scd', 'scc']) $(id).addEventListener('pointerdown', e => { sndInit(); if (e.target.closest('button')) return; e.stopPropagation(); scenePress('go', 1); scenePress('go', 0); }); return b;
}
function sceneAsk() { const s = G.scn; if (!s || s.over_ || UI.modal || G.fadeDir) return; UI.ask('Skip the rest?', s.again ? 'You have seen how it ends.' : 'It still counts, and you can watch it from the start later. It is in your book, under Memories.', [['Keep watching', null], ['Skip', () => sceneEnd(1)]]); }

/* ================= starting and stopping ================= */
function openScene(k, again) {
  const D = SCN[k]; if (!D || G.scn || G.show || G.sail || G.fadeDir || G.bout) return false; UI.modal = 'x'; UI.close(); if (!again) saveGame(1);
  fadeTo(() => {
    G.fish = null; P.horse = 0; P.act = P.atk = null; P.roll = 0; for (const h in Held) delete Held[h]; for (const q of ['p', 'text', 'rings', 'slashes', 'bolts']) FX[q].length = 0; FX.shake = FX.stop = FX.flash = 0; Input.use = false; Input.tap = 0; G.zones.length = 0;
    const s = new Stagehand(k, D, !!again); G.scn = s; sceneBox(); $('scn').prepend($('joy')); document.body.classList.add('scene'); s.titleT = 2.3; s.main = waitOf(D.play(s)); UI.last.boss = null; $('boss').className = ''; $('banner').className = '';
  }); return true;
}
/* step a figure along: how far it has gone moves its legs */
function walked(a, d) { if (d <= .02) return; const w = Math.floor(a.walk / 3); a.walk += d / 5.6; a.moving = .12; if (Math.floor(a.walk / 3) !== w && a.human && a.look && !a.hushed) stepOn(G.map.tile(a.x >> 4, a.y >> 4), a.me ? .9 : .45); }
function alongPath(a, dt, s) { let left = a.v * dt; while (a.path.length && left > 0) { const [x, y] = a.path[0], d = dist(a.x, a.y, x, y); if (d <= left) { a.x = x; a.y = y; left -= d; a.path.shift(); walked(a, d); if (!a.path.length && a.endF != null && s) s.face(a, a.endF); } else { a.x += (x - a.x) / d * left; a.y += (y - a.y) / d * left; if (!a.still) a.aim = Math.atan2(y - a.y, x - a.x); walked(a, left); left = 0; } } }
function stepCast(s, dt) {
  for (const a of s.cast) {
    if (a.moving > 0) a.moving -= dt; if (a.sayT > 0) a.sayT -= dt; if (a.emo) { a.emo[2] += dt; if ((a.emo[1] -= dt) <= 0) a.emo = null; } if (a.jmp) { const j = a.jmp; j[0] += dt; const u = j[0] / j[1]; a.z = u >= 1 ? 0 : Math.sin(u * Math.PI) * j[2]; if (u >= 1) a.jmp = null; }
    if (a.atk) { a.atk.t += dt; if (a.atk.t >= a.atk.dur) a.atk = null; } alongPath(a, dt, s);
    if (a.tick) a.tick(a, dt);
  }
}
Stagehand.prototype.aimCam = function (dt) {
  if (this.pan) { const q = this.pan; q.t = Math.min(q.sec, q.t + dt); const u = smooth(q.t / q.sec); this.cx = lerp(q.x0, q.x1, u); this.cy = lerp(q.y0, q.y1, u); if (q.t >= q.sec) this.pan = null; } else if (this.fol) { const k = dt ? 1 - Math.exp(-5 * dt) : 1; this.cx += (this.fol.x - this.cx) * k; this.cy += (this.fol.y + (this.folY || 0) - this.cy) * k; }
  /* the box they talk from covers the bottom of the picture, so the people move up a little */
  const b = $('scd'), up = b && b.classList.contains('on') ? Math.min(b.offsetHeight * (View.dpr || 1) / View.S * .42, 70) : 0; this.lift += (up - this.lift) * (dt ? 1 - Math.exp(-6 * dt) : 1); G.cam.x = this.cx; G.cam.y = this.cy + this.lift;
};
/* the others are still in the real valley while you are away in a scene */
function sceneNet(dt) { const s = G.scn; if (!s) { Net.tick(dt); return; } const m = G.map; G.map = s.was.map; Net.tick(dt); if (G.scn === s) G.map = m; }
function sceneTick(dt) {
  const s = G.scn; Snd.want = s.tune; if (UI.modal || G.fadeDir > 0 || s.over_) { updateFX(dt); return; } s.t += dt; if (s.titleT > 0) s.titleT -= dt; const d = s.blackTo - s.black; if (d) s.black = Math.abs(d) <= dt * s.blackV ? s.blackTo : s.black + Math.sign(d) * dt * s.blackV;
  stepCast(s, dt); for (const w of s.side) if (!w.ok) w.ok = !!w.tick(dt); s.side = s.side.filter(w => !w.ok); const end = s.main.tick(dt); if (G.scn !== s) return; const b = $('scd'); if (!s.main.line && b.classList.contains('on')) { b.className = ''; b.key = null; b.innerHTML = ''; }
  s.aimCam(dt); updateFX(dt); G.map.near(G.cam.x, G.cam.y, 400, p => { if (p.shake > 0) p.shake -= dt; }); if (end) sceneEnd();
}
function sceneEnd() {
  const s = G.scn; if (!s || s.over_) return; s.over_ = 1; for (const h in Held) delete Held[h]; const go = () => { if (G.fadeDir) { later(.2, go); return; } fadeTo(() => {
    const { k, D, again, was } = s; sceneOver(); if (again) { UI.open('quests', 'memories'); return; }
    scnS()[k] = { d: absDay(), p: s.pick }; G.time = Math.max(G.time, Math.min((D.end || 0) * 60, 25.5 * 60)); P.fr[k] = Math.min(100, (P.fr[k] || 0) + 6); if (D.leave && (was.map === G.world || D.leave[2])) enterWorld(D.leave[0] * 16, D.leave[1] * 16); if (D.gift) takeGift(D.gift(s.pick)); P.iv = Math.max(P.iv || 0, 3); sceneStays(); UI.remember(k); saveGame(1);
  }); }; go();
}
/* put the valley back exactly as it was */
function sceneOver() {
  const s = G.scn; if (!s) return; if (joy) { joy = null; Input.jx = Input.jy = 0; $('joy').classList.remove('on'); } $('pads').prepend($('joy')); s.zoom(1); s.strike(); roomsClear(); G.scn = null; G.map = s.was.map; G.time = s.was.time; G.rain = s.was.rain; G.cam.x = s.was.x; G.cam.y = s.was.y; for (const q of ['p', 'text', 'rings', 'slashes', 'bolts']) FX[q].length = 0; FX.shake = FX.stop = FX.flash = 0;
  for (const id of ['scd', 'scc', 'sct', 'scp']) { const e = $(id); e.innerHTML = ''; e.className = ''; e.h = e.key = null; } document.body.classList.remove('scene'); View.snap = 1; G.region = null; Snd.want = 'none';
}

/* ================= the picture ================= */
/* over the ground and the people, before the words */
function sceneBars(g, X, Y, L) {
  const s = G.scn; for (const a of s.cast) { if (a.hid > 0) continue; const h = (a.tall || (a.human ? 34 * (a.look && a.look.k || 1) : a.sprite ? a.sprite.ay : 24)) + (a.z || 0) - (POSES[a.pose] && POSES[a.pose].drop || 0); if (a.emo) { const e = emoSpr(a.emo[0]), u = Math.min(1, a.emo[2] * 7), y = Math.round(a.y - Y - h - 1 - (reduceMotion ? 0 : Math.sin(u * Math.PI) * 4)); g.drawImage(e, Math.round(a.x - X) - 9, y - 18); } if (a.sayT > 0) L.push([a.x, a.y - h - 6, a.say, null, 1, 'say']); }
  /* who is talking, when there are several who might be */
  const k = s.speaker; if (s.main.line && k && s.cast.includes(k) && !(k.hid > 0) && !k.emo) { const h = (k.tall || (k.human ? 34 * (k.look && k.look.k || 1) : k.sprite ? k.sprite.ay : 24)) + (k.z || 0) - (POSES[k.pose] && POSES[k.pose].drop || 0), x = Math.round(k.x - X), y = Math.round(k.y - Y - h - 7 + (reduceMotion ? 0 : Math.sin(G.clock * 4) * 1.2)); g.fillStyle = '#1a1120'; for (const [i, w] of [[0, 11], [1, 11], [2, 11], [3, 9], [4, 7], [5, 5], [6, 3]]) g.fillRect(x - (w >> 1), y - 1 + i, w, 1); g.fillStyle = '#f6ecd4'; for (const [i, w] of [[0, 9], [1, 9], [2, 7], [3, 5], [4, 3], [5, 1]]) g.fillRect(x - (w >> 1), y + i, w, 1); }
  if (s.main.draw) s.main.draw(g, X, Y); if (s.draw) s.draw(g, X, Y); if (s.near) { const q = reduceMotion ? 0 : Math.round(Math.sin(G.clock * 5)), x = Math.round(s.near[0] - X), y = Math.round(s.near[1] - Y) - 30 + q; g.fillStyle = '#1a1120'; g.fillRect(x - 5, y - 1, 10, 3); g.fillRect(x - 4, y + 2, 8, 1); g.fillRect(x - 3, y + 3, 6, 1); g.fillRect(x - 2, y + 4, 4, 1); g.fillStyle = '#ffd84a'; g.fillRect(x - 4, y, 8, 1); g.fillRect(x - 3, y + 1, 6, 1); g.fillRect(x - 2, y + 2, 4, 1); g.fillRect(x - 1, y + 3, 2, 1); }
}
/* the crisp part: tasks, darkness and the title */
function sceneWords(o) {
  const s = G.scn, d = View.dpr, u = Math.max(13 * d, View.S * 4.7), W = View.c.width, H = View.c.height; if (s.main.over) s.main.over(o, u, W, H); if (s.over) s.over(o, u, W, H);
  if (s.black > 0) { o.globalAlpha = clamp(s.black, 0, 1); o.fillStyle = '#0d0813'; o.fillRect(0, 0, W, H); o.globalAlpha = 1; }
  if (s.titleT > 0) { const al = clamp((2.3 - s.titleT) * 2.4, 0, 1) * clamp(s.titleT * 2.4, 0, 1), px = Math.min(W * .11, 78 * d, W * 1.5 / s.D.n.length); o.globalAlpha = al; big(o, s.D.n, W / 2, H * .46, px, '#fff3d0'); label(o, NPCS[s.k].name, W / 2, H * .46 + px * .95, '#f4ca4b', Math.max(15 * d, px * .3)); o.globalAlpha = 1; }
}
/* a scene can paint the whole picture by itself: pic(g, w, h). Whoever is in the cast then has x and y in that picture */
function drawScenePic() { const s = G.scn, g = View.b, k = View.S, o = View.g; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; View.labels.length = View.lights.length = 0; View.cx = View.cy = 0; View.snap = 1; s.pic(g, View.vw, View.vh); sceneBars(g, 0, 0, View.labels); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.drawImage(View.buf, View.ox, View.oy, View.vw * k, View.vh * k); overlay(o); }
Object.assign(SFX, { gallop(v) { for (let i = 0; i < 4; i++) for (const [d, k] of [[0, .8], [.09, 1], [.17, .7]]) { hiss(.05, .2 * v * k * (1 - i * .18), 'lowpass', 520, 130, 1, i * .34 + d); tone('sine', 120, 62, .06, .16 * v * k * (1 - i * .18), i * .34 + d); } }, emo(v) { tone('triangle', 620, 930, .07, .07 * v); } });

/* ================= what stays, and the book of memories ================= */
/* a scene can leave something behind: SCN[k].dress(W, saved) puts it in the valley (and bare() takes away what is not a thing), SCN[k].stir(dt, saved) keeps it going, SCN[k].night(saved) runs each morning */
function sceneStays() { if (!G.world) return; guestsGo(); for (const k in SCN) if (SCN[k].bare) SCN[k].bare(); for (const p of G.world.props.filter(p => p.stayed)) G.world.remove(p); for (const k in G.stats && G.stats.scn || {}) if (SCN[k] && SCN[k].dress) SCN[k].dress(G.world, G.stats.scn[k]); }
const stayProp = (k, x, y, o) => deco(G.world, k, x, y, Object.assign({ solid: 0, stayed: 1 }, o));
function stayTick(dt) { winkTick(dt); if ((G.callT = (G.callT || 0) + dt) > 2.5) { G.callT = 0; sceneCalls(); } const S = G.stats.scn; if (S) for (const k in S) if (SCN[k] && SCN[k].stir) SCN[k].stir(dt, S[k]); }
/* what the remembered scenes do overnight */
function sceneNights() { const S = G.stats.scn; if (S) for (const k in S) if (SCN[k] && SCN[k].night) SCN[k].night(S[k]); }
UI.remember = k => { toast(SCN[k].n, ['heart'], 'You will remember this'); if (SCN[k].stay) later(1.2, () => hint(SCN[k].stay)); };
