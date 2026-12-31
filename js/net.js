'use strict';
/* Live multiplayer. There is no game server: every player shares one small "presence" object with everyone who has the page open.
   Whoever reaches a group of monsters first runs it for everybody. The others see a copy, dodge its attacks on their own screen,
   and send their hits across. Loot and experience are personal. With nobody else here, none of this does anything. */
const Net = (() => {
  const VER = 3, LAG = .15, RATE = 1 / 14, CAP = 3900, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const LOOK = ['race', 'skinR', 'hair', 'hairR', 'beard', 'beardR', 'top', 'topR', 'tabR', 'tab2R', 'legR', 'bootR', 'gloveR', 'helm', 'helmR', 'capeR', 'eye', 'apron', 'quiver', 'mask', 'maskR', 'scar', 'noBelt'];
  const N = { room: null, live: false, crowd: false, host: true, mute: 0, peers: new Map(), id: null, t0: Date.now(), online: 0 };
  const tag = Math.random().toString(36).slice(2, 5), copies = new Map(), Q = { a: [], h: [], e: [], c: [], x: [] }, KEEP = { a: .8, h: 1.4, e: .9, c: 9, x: 6 };
  let seq = 1, ids = 1, now = 0, sendT = 0, last = {}, slowT = 0, away = false, inPlay = false, lost = false, MK = null, todo = [], gifts = [], gotGifts = new Set();
  const i36 = v => Math.round(v).toString(36), n36 = s => { const v = parseInt(s, 36); return Number.isFinite(v) ? v : 0; }, num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d;
  const tidy = v => typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x != null && typeof x !== 'function').map(([k, x]) => [k, tidy(x)])) : v;
  const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, n), push = (k, v) => { if (N.live && N.online) Q[k].push([seq++, now, v]); };
  const mapKey = () => G.map && G.map.floor ? G.map.floor * 1e7 + G.map.seed % 1e7 : G.map && G.map.isle ? 7 : G.map && G.map.home ? homeKey() : 0, wilds = () => G.map && G.map.isle ? G.map : G.world, older = r => r.j < N.t0 || (r.j === N.t0 && r.id < N.id), here = r => inPlay && !lost && r.map === mapKey() && !r.away;
  const mobKeys = () => MK || (MK = Object.keys(MOBS));

  /* ---- what I look like and carry ---- */
  const packLk = l => LOOK.map(k => { const v = l[k]; return v == null || v === false ? '' : /R$/.test(k) ? Object.keys(R).find(n => R[n] === v) || '' : v === true ? '1' : String(v); }).join('.').replace(/\.+$/, '');
  const readLk = s => { const L = {}; clean(s, 260).split('.').forEach((v, i) => { const k = LOOK[i]; if (!k || !v || !/^[A-Za-z0-9]{1,14}$/.test(v)) return; if (/R$/.test(k)) { if (own(R, v)) L[k] = R[v]; } else L[k] = v === '1' ? 1 : v; }); if (!L.skinR) L.skinR = R.skinA; if (!L.legR) L.legR = R.brown; if (!L.bootR) L.bootR = R.leather; if (!L.topR) L.topR = R.blue; return L; };

  /* ---- the outgoing object ---- */
  const ring = k => { const L = Q[k]; while (L.length && now - L[0][1] > KEEP[k]) L.shift(); return L.map(r => [r[0], ...r[2]]); };
  function mobList() {
    if (![...N.peers.values()].some(here)) return []; const L = []; for (const m of G.map.actors) if (m.kind === 'mob' && !m.puppet && !m.dead && !m.local) { const d = N.gap(m.x, m.y); if (d < 640) L.push([d - (m.boss ? 400 : 0), m]); } L.sort((a, b) => a[0] - b[0]);
    return L.slice(0, 44).map(([, m]) => { const s = m.st, f = (m.elite ? 1 : 0) | (m.tgt ? 2 : 0) | (m.an === 'wind' ? 4 : m.an === 'hit' ? 8 : m.an === 'run' ? 16 : 0) | (s.chill > 0 ? 32 : 0) | (s.freeze > 0 ? 64 : 0) | (s.burn > 0 ? 128 : 0) | (s.poison > 0 ? 256 : 0) | (s.stun > 0 ? 512 : 0) | (m.ev ? 1024 : 0) | (m.night ? 2048 : 0) | (m.add ? 4096 : 0) | (m.lit ? 8192 : 0) | (m.guise ? 16384 : 0) | (m.bout ? 32768 : 0) | ((m.mood || 0) << 16); return [m.nid, i36(mobKeys().indexOf(m.type)), i36(m.lvl), i36(f), i36((m.gi ?? -1) + 1), i36(m.x), i36(m.y), i36(Math.max(1, m.hp)), i36(m.maxHp), i36((angDiff(0, m.aim) + Math.PI) / TAU * 63)].join(','); });
  }
  const botList = () => { if (![...N.peers.values()].some(r => !r.away && r.map === 0)) return []; const L = []; for (const b of G.bots) if (!b.puppet && (b.party ? G.map === G.world : true) && (N.gap(b.x, b.y) < 520 || b.party)) L.push([i36(b.idx), i36(b.x), i36(b.y), i36((angDiff(0, b.aim) + Math.PI) / TAU * 63), i36(clamp(b.hp / b.maxHp, 0, 1) * 100), i36((b.dead ? 1 : 0) | (b.party ? 2 : 0) | (b.tgt ? 4 : 0))].join(',')); return L; };
  function flush(force) {
    if (!N.room || !P || !inPlay) return; const m = G.map, h = held(), alone = !N.online; if (alone && !force && now - (N.lastOut || 0) < 1.2) return; N.lastOut = now;
    const farm = m === G.world && inFarm(P.x >> 4, P.y >> 4), out = {
      v: VER, j: N.t0, i: [clean(P.name, 16), packLk(P.look), P.lvl, h ? h.id : '', Object.values(P.sk).reduce((a, s) => a + s.l, 0), G.stats.roll && G.stats.roll.ti || '', petCard()],
      s: [mapKey(), Math.round(P.x), Math.round(P.y), Math.round(P.aim * 100) / 100, (P.horse ? 1 : 0) | (P.dead ? 2 : 0) | (UI.modal ? 4 : 0) | (farm ? 8 : 0) | (m.floor && m.own ? 16 : 0) | (G.fish ? 32 : 0) | (away ? 64 : 0) | (G.stats.drape ? 128 : 0), Math.max(0, Math.round(P.hp)), P.maxHp],
      a: ring('a'), h: ring('h'), e: ring('e'), c: ring('c'), x: ring('x'), g: away || alone ? '' : wilds().spawns.map((s, i) => s.own ? i.toString(36) : '').filter(Boolean).join('.'), o: away || alone ? '' : mobList(), b: away || alone ? '' : botList(),
      t: boutWire(), r: G.event && !G.event.far ? [G.event.i, G.event.on ? 1 : 0, G.event.left, Math.round(G.event.t)] : 0, f: m.floor ? [m.floor, m.seed, m.rocks.map((p, i) => p.gone ? i.toString(36) : '').filter(Boolean).join('.'), m.ladder ? [Math.round(m.ladder.x), Math.round(m.ladder.y)] : 0] : 0
    };
    /* the platform takes at most 4 KB: when a fight is huge, drop the farthest monsters and the oldest effects first */
    const size = () => new TextEncoder().encode(JSON.stringify(out)).length; let z = size(); while (z > CAP) { if (out.e.length > 8) out.e.splice(0, 4); else if (out.o.length > 10) out.o.splice(-4); else if (out.b.length > 2) out.b.splice(-3); else if (out.e.length) out.e.shift(); else if (out.h.length > 4) out.h.shift(); else if (out.o.length) out.o.pop(); else break; z = size(); }
    N.bytes = z; if (out.o) out.o = out.o.join(';'); if (out.b) out.b = out.b.join(';'); const patch = {}; let any = 0; for (const k in out) { const s = JSON.stringify(out[k]); if (s !== last[k]) { last[k] = s; patch[k] = out[k]; any = 1; } } if (any) { N.sent = (N.sent || 0) + 1; const p = N.room.presence(patch); if (p && p.catch) p.catch(() => { last = {}; }); }
  }

  /* ---- what others send ---- */
  function take(p) {
    const d = p.presence; if (!d || d.v !== VER || !Array.isArray(d.s) || !Array.isArray(d.i)) { if (N.peers.has(p.peer)) drop(p.peer); return; } let r = N.peers.get(p.peer);
    if (!r) { r = { id: p.peer, buf: [], claims: new Set(), bots: new Map(), done: {}, map: -1, raw: null, fresh: 1, me: !!p.isMe }; N.peers.set(p.peer, r); } if (r.raw === d) return; const first = r.fresh; r.raw = d; r.at = now; r.fresh = 0; r.j = num(d.j, 0, 1e14, 1e14);
    const idk = JSON.stringify(d.i); if (idk !== r.idk) { r.idk = idk; r.name = clean(d.i[0], 16) || 'Someone'; r.lvl = num(d.i[2], 1, 99, 1) | 0; r.item = own(ITEMS, d.i[3]) ? ITEMS[d.i[3]] : null; r.total = num(d.i[4], 1, 999, 10) | 0; r.ti = typeof d.i[5] === 'string' && own(ROLL, d.i[5]) ? ROLL[d.i[5]].ti : ''; r.pet = petRead(d.i[6]); dress(r, d.i[1]); }
    const s = d.s, was = r.dead, map = num(s[0], 0, 1e12), fl = num(s[4], 0, 255) | 0; if (map !== r.map) { r.map = map; r.buf.length = 0; if (r.actor) remove(r); } r.away = !!(fl & 64); r.home = !!(fl & 8); r.floorOwn = !!(fl & 16); r.dead = !!(fl & 2); r.horse = !!(fl & 1); r.busy = !!(fl & 4); r.fishing = !!(fl & 32); r.drape = !!(fl & 128); r.hp = num(s[5], 0, 9999); r.maxHp = num(s[6], 1, 9999, 60); if (r.dead && !was && !first && inPlay) { chat('kill', `${r.name} has fallen.`); if (r.actor) burst(r.actor.x, r.actor.y, 8, 'soul', 24, 70, { grav: -30 }); }
    const x = num(s[1], 0, 9e3), y = num(s[2], 0, 9e3), b = r.buf[r.buf.length - 1]; if (b && dist(b.x, b.y, x, y) > 190) r.buf.length = 0; r.buf.push({ t: now, x, y, a: num(s[3], -99, 99) }); if (r.buf.length > 12) r.buf.shift();
    if (d.g !== r.gk) { r.gk = d.g; r.claims = new Set(typeof d.g === 'string' && d.g ? d.g.split('.', 200).map(n36) : []); } r.floor = Array.isArray(d.f) ? d.f : null; r.raid = Array.isArray(d.r) ? d.r : null; r.bout = Array.isArray(d.t) ? [num(d.t[0], 0, 999) | 0, d.t[1] == null ? null : num(d.t[1], 0, 4) | 0, num(d.t[2], 0, 99) | 0, num(d.t[3], 0, 20) | 0, num(d.t[4], 0, 999) | 0, num(d.t[5], 0, 999) | 0] : null;
    const news = (k, fn) => { const L = Array.isArray(d[k]) ? d[k] : []; let top = r.done[k] || 0; for (const q of L) if (Array.isArray(q) && q[0] > top) { if (!first) fn(q.slice(1)); } for (const q of L) if (Array.isArray(q) && typeof q[0] === 'number') top = Math.max(top, q[0]); r.done[k] = top; };
    news('h', q => struck(r, q)); if (here(r)) { if (typeof d.o === 'string') mobsIn(r, d.o); news('a', q => todo.push([now + LAG, 'a', r, q])); news('e', q => todo.push([q[0] === 'x' ? now : now + LAG, 'e', r, q])); } else { news('a', () => { }); news('e', () => { }); } if (typeof d.b === 'string') botsIn(r, d.b);
    news('c', q => { const t = clean(q[0], 120); if (!t || !inPlay) return; const w = { name: r.name, kind: 'peer' }; chat('say', t, w); if (r.actor) say(r.actor, t, 4.5); }); news('x', q => { if (inPlay) misc(r, q); }); if (first && inPlay) greet(r);
  }
  function greet(r) { if (r.me) { chat('sys', 'You have the game open in another tab too. Play in one tab only, or one of them will overwrite the other.'); return; } chat('sys', `${r.name} is in the valley.`); toast(`${r.name}, level ${r.lvl}`, ['friends'], 'A player is here'); sfx('quest'); }
  function dress(r, lk) { r.look = readLk(lk); if (r.actor) { r.actor.look = r.look; r.actor.name = r.name; r.actor.lvl = r.lvl; r.actor.ti = r.ti; arm(r); } }
  function arm(r) { const a = r.actor, I = r.item; a.fam = I && I.type === 'weapon' ? I.fam : null; a.wItem = a.fam ? I : null; a.held = I ? I.held || (I.type === 'tool' ? I.ic[1] : I.place === 'torch' ? { type: 'torch' } : null) : null; }
  function drop(id) { const r = N.peers.get(id); if (!r) return; remove(r); N.peers.delete(id); if (inPlay && r.name) chat('sys', `${r.name} has left the valley.`); count(); }
  function remove(r) { const a = r.actor; r.actor = null; if (!a) return; a.gone = 1; for (const m of [G.map, G.world]) if (m) { const i = m.actors.indexOf(a); if (i >= 0) m.actors.splice(i, 1); } }
  const count = () => { N.online = lost ? 0 : [...N.peers.values()].filter(r => !r.fresh).length; };

  /* ---- positions, drawn a moment late so they glide ---- */
  function sample(B, t) { const n = B.length; if (!n) return null; let i = n - 1; while (i > 0 && B[i].t > t) i--; const a = B[i], b = B[i + 1]; if (!b) { const z = B[i - 1]; if (z && t - a.t < .12 && a.t > z.t) { const k = (t - a.t) / Math.max(.03, a.t - z.t) * .8; return { x: a.x + (a.x - z.x) * k, y: a.y + (a.y - z.y) * k, a: a.a }; } return a; } if (t <= a.t) return a; const k = (t - a.t) / (b.t - a.t); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), a: b.a != null && a.a != null ? angLerp(a.a, b.a, k) : b.a }; }
  function glide(a, B, dt, step) { const p = sample(B, now - LAG); if (!p) return; const ox = a.px ?? p.x, oy = a.py ?? p.y, d = dist(ox, oy, p.x, p.y); a.px = p.x; a.py = p.y; a.ox = (a.ox || 0) * Math.exp(-11 * dt); a.oy = (a.oy || 0) * Math.exp(-11 * dt); a.x = p.x + a.ox; a.y = p.y + a.oy; if (d > .12) { a.walk += d / step; a.moving = .14; a.vx = (p.x - ox) / d; a.vy = (p.y - oy) / d; } else { a.moving = Math.max(0, (a.moving || 0) - dt); a.vx = a.vy = 0; } if (p.a != null) a.aim = angLerp(a.aim, p.a, Math.min(1, dt * 16)); }
  const calm = (a, dt) => { a.flash = Math.max(0, (a.flash || 0) - dt); a.barT = Math.max(0, (a.barT || 0) - dt); a.sq = Math.max(0, (a.sq || 0) - dt); a.hitT = Math.max(0, (a.hitT || 0) - dt); if (a.emo && (a.emo[1] -= dt) <= 0) a.emo = null; if (a.sayT > 0) a.sayT -= dt; if (a.rage > 0) a.rage -= dt; if (a.hide > 0) a.hide -= dt; };

  /* ---- friends on screen ---- */
  N.peer = (a, dt) => { const r = a.r_; calm(a, dt); if (a.act) updateAct(a, dt); if (a.atk) updateAttack(a, dt); if (a.roll > 0) a.roll -= dt; if (a.rollCd > 0) a.rollCd -= dt; glide(a, r.buf, dt, 5.6); a.hp = r.hp; a.maxHp = r.maxHp; a.horse = r.horse; a.drape = r.drape; a.busy = r.busy; if (r.busy && !a.emo && G.clock % 4 < .05) a.emo = ['...', 1.4]; };
  /* homesteads are private, except while the Straw King walks: then friends stand in the same field */
  function stage() { const walk = kingHere(); for (const r of N.peers.values()) { const show = here(r) && !r.fresh && !r.dead && !(r.home && r.map === 0 && !walk) && r.buf.length; if (show && !r.actor) { const b = r.buf[r.buf.length - 1], a = r.actor = { kind: 'peer', team: 0, human: 1, name: r.name, lvl: r.lvl, look: r.look, x: b.x, y: b.y, r: 6, st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: b.a || 0, walk: 0, mass: 1.5, dmg: 0, hp: r.hp, maxHp: r.maxHp, armor: 0, r_: r, seed: rnd() * 9 }; arm(r); G.map.actors.push(a); burst(a.x, a.y, 10, 'soul', 14, 50, { grav: -30 }); } else if (!show && r.actor) remove(r); else if (r.actor && !G.map.actors.includes(r.actor)) G.map.actors.push(r.actor); } }
  N.gap = (x, y) => { let d = 1e9; for (const r of N.peers.values()) if (here(r) && r.buf.length) { const b = r.buf[r.buf.length - 1]; d = Math.min(d, dist(b.x, b.y, x, y)); } return d; };
  N.count = (x, y, R0) => { let n = 0; for (const r of N.peers.values()) if (here(r) && r.buf.length) { const b = r.buf[r.buf.length - 1]; if (dist(b.x, b.y, x, y) < R0) n++; } return n; };

  /* the bout somebody here is running, and how many of us stand in a place */
  N.bout = () => { let best = null; for (const r of N.peers.values()) if (r.bout && r.bout[1] != null && r.bout[1] < 4 && !r.fresh && here(r) && (!best || r.j < best.j)) best = r; return best; };
  N.elders = fn => { let n = 0; for (const r of N.peers.values()) if (here(r) && older(r) && !r.dead && r.buf.length) { const b = r.buf[r.buf.length - 1]; if (fn(b.x, b.y)) n++; } return n; }; N.older = r => older(r);
  N.within = fn => { let n = 0; for (const r of N.peers.values()) if (here(r) && !r.dead && r.buf.length) { const b = r.buf[r.buf.length - 1]; if (fn(b.x, b.y)) n++; } return n; };
  N.bell = () => { push('x', [0, 'knell']); };
  N.loaf = (m, x, y) => { push('x', [m.boss_, 'loaf', m.nid, Math.round(P.x), Math.round(P.y), Math.round(x), Math.round(y)]); };

  /* ---- monsters somebody else is running ---- */
  function mobsIn(r, str) {
    if (r.ok === str) return; r.ok = str; r.list = new Set(); const K = mobKeys(); if (str) for (const e of str.split(';', 60)) {
      const f = e.split(','); if (f.length < 10 || !/^[a-z0-9]{3,10}$/.test(f[0])) continue; const type = K[n36(f[1])], lvl = clamp(n36(f[2]), 1, 60), fl = n36(f[3]), x = clamp(n36(f[5]), 0, 9e3), y = clamp(n36(f[6]), 0, 9e3), hp = n36(f[7]), mx = clamp(n36(f[8]), 1, 9e5), aim = n36(f[9]) / 63 * TAU - Math.PI; if (!type) continue; r.list.add(f[0]); let m = copies.get(f[0]);
      if (!m) { if (N.gone && N.gone.has(f[0])) continue; const dup = G.map.actors.find(a => a.nid === f[0]); if (dup) { if (!older(r)) continue; if (dup.sp) { const i = dup.sp.live.indexOf(dup); if (i >= 0) dup.sp.live.splice(i, 1); dup.sp = null; } dup.puppet = 1; dup.buf = []; dup.px = null; dup.act = dup.atk = dup.co = null; copies.set(f[0], m = dup); } else { m = spawnMob(type, x, y, G.map, { puppet: 1, plain: 1, nid: f[0], buf: [] }); setMobLevel(m, lvl); if (fl & 1) { m.elite = 1; m.name = fl & 1024 ? 'Raid Leader' : 'Savage ' + m.D.name; m.dmg *= 1.35; m.xp *= 3; } m.hp = hp; copies.set(f[0], m); } }
      m.boss_ = r.id; m.heard = now; m.gi = n36(f[4]) - 1; if (hp < m.hp - .5 && m.hp - hp > 0) m.barT = 4; if (now - (m.hitAt || -9) > .4 || hp < m.hp || m.maxHp !== mx) m.hp = hp; m.maxHp = mx; m.ev = fl & 1024 ? 1 : 0; m.night = fl & 2048 ? 1 : 0; m.add = fl & 4096 ? 1 : 0; m.lit = fl & 8192 ? 1 : 0; m.guise = fl & 16384 ? 1 : 0; m.bout = fl & 32768 ? 1 : 0; m.mood = fl >> 16 & 3; m.an = fl & 4 ? 'wind' : fl & 8 ? 'hit' : fl & 16 ? 'run' : null; m.eng = !!(fl & 2); for (const [k, b] of [['chill', 32], ['freeze', 64], ['burn', 128], ['poison', 256], ['stun', 512]]) m.st[k] = fl & b ? .4 : 0;
      m.buf.push({ t: now, x, y, a: aim }); if (m.buf.length > 12) m.buf.shift();
    }
  }
  N.mob = (m, dt) => {
    calm(m, dt); const by = N.peers.get(m.boss_); if (by && here(by) && by.list && by.list.has(m.nid)) m.heard = now; if (now - m.heard > 1.1) { copies.delete(m.nid); const i = G.map.actors.indexOf(m); if (i >= 0) G.map.actors.splice(i, 1); m.gone = 1; return; } const D = m.D; if (m.fly && !D.hop) m.z = D.boss ? 8 + Math.sin(G.clock * 3 + m.seed) * 4 : 9 + Math.sin(G.clock * 4 + m.seed) * 3; else if (!m.act) m.z = 0; m.tgt = m.eng ? P : null; if (m.act) updateAct(m, dt); if (m.atk) updateAttack(m, dt); glide(m, m.buf, dt, m.human ? 5.4 : 6);
    if (m.eng && D.boss && !m.met && dist(m.x, m.y, P.x, P.y) < 200) { m.met = 1; bannerText(m.name, D.title, m); sfx(D.hail || 'roar', m.x, m.y); shake(5); } if (!m.eng) m.met = 0; if (m.st.burn > 0 && rnd() < .3) part(m.x + rnd.range(-6, 6), m.y, 4 + rnd() * 12, 0, 0, 30, .35, rnd.pick(PAL.fire), 2, -40); if (m.st.poison > 0 && rnd() < .2) part(m.x + rnd.range(-6, 6), m.y, 6 + rnd() * 10, 0, 0, 14, .4, '#74b24a', 1, 0);
  };
  const claimant = gi => { let best = null; for (const r of N.peers.values()) if (!r.away && r.map === (G.map.isle ? 7 : 0) && r.claims.has(gi) && (!best || r.j < best.j)) best = r; return best; };
  N.taken = (s, gi) => { const r = claimant(gi); if (!r) return false; if (s.own) { if (!older(r)) return false; s.own = 0; for (const m of s.live) { const i = G.map.actors.indexOf(m); if (i >= 0) G.map.actors.splice(i, 1); } s.live.length = 0; } return true; };
  /* somebody else's monsters become mine to run (a bout goes on when whoever opened it is out) */
  N.seize = fn => { for (const [id, m] of copies) if (!m.dead && fn(m)) { mineNow(m); copies.delete(id); } };
  N.adopt = (s, gi) => { let n = 0; for (const [id, m] of copies) if (m.gi === gi) { mineNow(m); copies.delete(id); m.sp = s; m.home = [s.x + rnd.range(-30, 30), s.y + rnd.range(-24, 24)]; s.live.push(m); n++; } if (n || s.felled > G.clock - 40) { s.back = s.back || []; for (let k = s.live.length; k < s.n; k++) s.back.push(G.clock + s.resp * (.5 + rnd() * .7)); s.seen = 1; } };
  const mineNow = m => { m.puppet = 0; m.tgt = null; m.state = 'idle'; m.act = m.atk = m.co = null; m.an = null; m.z = 0; m.t = rnd(); m.cd = 1; m.sc = m.boss ? 1 : 0; m.by = null; if (m.mine) m.by = new Map([[P, m.mine]]); m.home = m.home || [m.x, m.y]; };

  /* ---- monster attacks: recorded where they are decided, replayed everywhere else ---- */
  N.newId = () => tag + (ids++).toString(36);
  N.rec = (m, k, a) => { if (N.mute || !N.crowd || m.puppet || !m.nid) return; push('e', [k, m.nid, ...tidy(a)]); };
  const ZK = ['shape', 'x', 'y', 'r', 'dur', 'mult', 'eff', 'fx', 'kb', 'stun', 'ang', 'len', 'w', 'arc', 'free', 'fall', 'inner'];
  N.recZone = o => { if (!N.crowd || o.src.puppet) return; const L = ZK.map(k => o[k] == null ? 0 : k === 'mult' ? o[k] * (o.src.enr || 1) : o[k]); while (L.length && !L[L.length - 1]) L.pop(); push('e', ['zone', o.src.nid, ...tidy(L)]); };
  function replay(r, q) {
    const [k, id, ...a] = q; if (k === 'x') { felled(r, id, a); return; } const m = copies.get(id); if (!m || m.dead || !own(MOVE, k) || m.boss_ !== r.id) return; for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) return; N.mute++; try {
      if (k === 'zone') { const o = {}; ZK.forEach((z, i) => { if (a[i]) o[z] = a[i]; }); if (!['c', 'l', 's'].includes(o.shape)) return; o.r = num(o.r, 1, 140, 20); o.inner = num(o.inner, 0, 139, 0); o.dur = num(o.dur, .05, 6, .5); o.mult = num(o.mult, 0, 4); if (o.fx && !own(FXZ, o.fx)) o.fx = 0; if (o.shape === 'l') { o.len = num(o.len, 1, 400, 60); o.w = num(o.w, 1, 120, 20); } zone(Object.assign(o, { src: m })); }
      else if (k === 'ring' || k === 'fan') { a[k === 'ring' ? 0 : 1] = clamp(a[k === 'ring' ? 0 : 1] | 0, 1, 40); MOVE[k](m, ...a); } else if (k === 'line') { a[1] = clamp(a[1] | 0, 1, 20); MOVE.line(m, ...a); } else if (k === 'breath') { a[1] = clamp(a[1] | 0, 1, 40); MOVE.breath(m, ...a); } else MOVE[k](m, ...a);
    } catch (e) { /* a move this version does not know */ } finally { N.mute--; }
  }

  /* ---- hits and deaths ---- */
  N.strike = (b, raw, ang, kb, o) => { b.hitAt = now; b.ox = (b.ox || 0) + Math.cos(ang) * Math.min(9, kb * .05 / (b.mass || 1)); b.oy = (b.oy || 0) + Math.sin(ang) * Math.min(9, kb * .05 / (b.mass || 1)); const f = (o.crit ? 1 : 0) | (o.stagger ? 2 : 0) | (b.hookd ? 4 : 0); b.hookd = 0; push('h', tidy([b.nid, raw, ang, kb, o.eff || 0, o.eff2 || 0, o.stun || 0, f])); };
  function struck(r, q) { const [id, d, ang, kb, e1, e2, st, f] = q, m = G.map.actors.find(a => a.nid === id && !a.puppet && !a.dead); if (!m || !r.actor) return; const a = r.actor; a.dmg = num(d, 0, 4000); if (f & 4 && (m.mass || 1) < 6) { const an = Math.atan2(a.y - m.y, a.x - m.x), w = Math.max(0, dist(a.x, a.y, m.x, m.y) - 20); m.pull = { t: .22, vx: Math.cos(an) * w / .22, vy: Math.sin(an) * w / .22 }; } hurt(m, a.dmg, a, { ang: num(ang, -99, 99), kb: num(kb, 0, 600), eff: own(STDUR, e1) ? e1 : 0, eff2: own(STDUR, e2) ? e2 : 0, stun: num(st, 0, 4), crit: !!(f & 1), stagger: !!(f & 2) }); }
  N.fell = (b, a, ang) => { if (b.puppet) return; if (b.gi >= 0 && G.map.spawns[b.gi]) G.map.spawns[b.gi].felled = G.clock; if (N.crowd) push('e', ['x', b.nid, Math.round(ang * 100) / 100, a && a.kind === 'peer' ? a.r_.id : a === P ? 1 : 0, Math.round(b.x), Math.round(b.y)]); };
  function felled(r, id, a) { N.gone = N.gone || new Set(); N.gone.add(id); if (N.gone.size > 300) N.gone.clear(); const m = copies.get(id); if (!m || m.dead) return; copies.delete(id); if (m.gi >= 0 && G.map.spawns[m.gi]) G.map.spawns[m.gi].felled = G.clock; const k = a[1] === N.id ? P : a[1] === 1 ? r.actor : null; m.x = num(a[2], 0, 9e3, m.x); m.y = num(a[3], 0, 9e3, m.y); die(m, k, num(a[0], -99, 99)); }

  /* ---- adventurers: the longest-present player runs them, except those in somebody's party ---- */
  function botsIn(r, str) { if (r.bk === str) { r.bt = now; return; } r.bk = str; r.bt = now; const S = new Map(); if (str) for (const e of str.split(';', 20)) { const f = e.split(',').map(n36), b = G.bots[f[0]]; if (!b || f.length < 6) continue; S.set(f[0], f); if (b.puppet && b.from === r.id) feed(b, f); } r.bots = S; }
  function feed(b, f) { b.buf = b.buf || []; const L = b.buf[b.buf.length - 1]; if (L && dist(L.x, L.y, f[1], f[2]) > 190) b.buf.length = 0; b.buf.push({ t: now, x: f[1], y: f[2], a: f[3] / 63 * TAU - Math.PI }); if (b.buf.length > 12) b.buf.shift(); b.hp = b.maxHp * f[4] / 100; b.heard = now; const d = f[5] & 1; if (d && !b.dead) { b.dead = 1; if (dist(b.x, b.y, P.x, P.y) < 300) burst(b.x, b.y, 8, 'soul', 14, 40, { grav: -30 }); } else if (!d) b.dead = 0; }
  function shareBots() { let top = null; for (const r of N.peers.values()) if (!r.away && !r.fresh && older(r) && (!top || r.j < top.j)) top = r; N.host = !top; for (const b of G.bots) { let from = null; if (!b.party) { for (const r of N.peers.values()) { const f = r.bots.get(b.idx); if (f && f[5] & 2) from = r; } if (!from) from = top; } if (from) { if (!b.puppet || b.from !== from.id) { b.puppet = 1; b.from = from.id; b.buf = []; b.path = b.act = b.atk = b.tgt = null; const f = from.bots.get(b.idx); if (f) feed(b, f); } } else if (b.puppet) { b.puppet = 0; b.path = null; b.state = 'town'; b.t = 2 + rnd() * 6; b.px = null; if (!b.party && G.world.hits(b.x, b.y, 4)) { const q = townSpot(); b.x = q[0]; b.y = q[1]; } } const W = b.party ? G.map : G.world, on = !b.dead && (!b.puppet || (b.buf && b.buf.length > 0 && (from.bots.has(b.idx) || now - (b.heard || 0) < 1.2))), i = W.actors.indexOf(b); if (on && i < 0 && !G.bench.includes(b)) W.actors.push(b); else if (!on && i >= 0 && b.puppet) W.actors.splice(i, 1); } }
  N.bot = (b, dt) => { calm(b, dt); if ((b.chatT -= dt) <= 0) { b.chatT = 70 + rnd() * 160; const l = botLine('town', b); chat('all', l, b); } if (!b.buf || !b.buf.length) return; if (b.act) updateAct(b, dt); if (b.atk) updateAttack(b, dt); if (b.roll > 0) b.roll -= dt; glide(b, b.buf, dt, 5.4); };

  /* ---- moves people make ---- */
  N.did = (a, k, ang, x, y) => { if (!N.crowd || a.puppet || a.kind === 'peer') return; push('a', tidy([a === P ? 'p' : a.idx, k, ang, ...(x == null ? [] : [Math.round(x), Math.round(y)])])); };
  function mimic(r, q) { const [w, k, ang, x, y] = q, a = w === 'p' ? r.actor : typeof w === 'number' && G.bots[w] && G.bots[w].puppet && G.bots[w].from === r.id ? G.bots[w] : null; if (!a || a.dead || dist(a.x, a.y, P.x, P.y) > 620) return; const an = num(ang, -99, 99); if (k !== 'd') a.aim = an; if (k === 'a') { a.atk = null; if (a.act && !a.act.spin) a.act = null; startAttack(a); } else if (k === 'l') { if (a.atk && a.atk.draw) a.atk.let = 1; } else if (k === 'd') { a.rollCd = 0; dodge(a, an); } else if (k === 't' && r.item && r.item.type === 'tool') { const I = r.item, dur = .4 - (I.tier || 0) * .025; a.atk = { fam: I.tool, t: 0, dur, hitU: .45, ang: an, dir: Math.cos(an) < 0 ? -1 : 1, arc: I.tool === 'can' ? .6 : 2.3, kind: 'swing', fn: () => { } }; } else if ((k === 'q' || k === 'r') && a.fam) { a.act = null; const s = FAM[a.fam][k]; if (own(SPEC, s)) SPEC[s](a, num(x, 0, 9e3, a.x), num(y, 0, 9e3, a.y)); } }

  /* ---- shared mine floors ---- */
  N.floorSeed = f => { let best = null; for (const r of N.peers.values()) if (!r.away && !r.fresh && r.floor && r.floor[0] === f && (r.floorOwn || !best) && (!best || !best.floorOwn || r.j < best.j)) best = r; return best ? num(best.floor[1], 0, 1e12) : null; };
  N.broke = () => { };
  function floors() {
    const m = G.map; if (!m.floor) return; let lead = null, anyOld = null; for (const r of N.peers.values()) if (!r.away && r.floor && r.floor[0] === m.floor) { if (r.map === mapKey()) { if (r.floorOwn && (!lead || r.j < lead.j)) lead = r; if (older(r)) anyOld = r; } else if (m.own && r.floorOwn && older(r) && !G.fadeDir && now - (N.reT || -9) > 4) { N.reT = now; const f = m.floor; fadeTo(() => enterMine(f)); return; } }
    if (m.own && lead && older(lead)) { m.own = false; for (const a of m.actors.slice()) if (a.kind === 'mob' && !a.puppet) m.actors.splice(m.actors.indexOf(a), 1); } else if (!m.own && !lead) { m.lone = (m.lone || 0) + .25; if (m.lone > .7 && !anyOld) { m.own = true; m.lone = 0; for (const [id, q] of copies) { mineNow(q); copies.delete(id); } } } else m.lone = 0;
    for (const r of N.peers.values()) if (here(r) && r.floor) { if (r.floor[2] !== r.rk) { r.rk = r.floor[2]; for (const s of String(r.rk || '').split('.', 60)) { const p = s && m.rocks[n36(s)]; if (p && !p.gone) { m.remove(p); if (dist(p.x, p.y, P.x, P.y) < 260) { burst(p.x, p.y, 6, 'stone', 12, 80); sfx('crumble', p.x, p.y, .5); } } } } if (Array.isArray(r.floor[3]) && !m.ladder) revealLadder(num(r.floor[3][0], 0, 1e4), num(r.floor[3][1], 0, 1e4)); }
  }

  /* ---- raids, announcements, gifts ---- */
  N.raid = dt => { const e = G.event, r = N.peers.get(e.far), d = r && r.raid; if (!d || d[0] !== e.i) { G.event = null; G.eventT = 120 + rnd() * 200; return; } e.left = num(d[2], 0, 99); e.t = num(d[3], -9999, 999); e.on = !!d[1]; if (!e.on && G.map === G.world && dist(P.x, P.y, e.x, e.y) < 480 && N.gap(e.x, e.y) > 480) { e.far = null; } };
  function raids() { for (const r of N.peers.values()) { const d = r.raid; if (!d || !Array.isArray(RAIDS[d[0]])) continue; const e = G.event; if (e && e.far) continue; if (e && (e.i !== d[0] || (e.on && !d[1]) || (e.on && !!d[1] === !!e.on && !older(r)))) continue; if (e && !e.on && !d[1] && !older(r)) continue; const L = RAIDS[d[0]]; G.event = { far: r.id, i: d[0], name: L[0], x: L[1] * 16, y: L[2] * 16, left: num(d[2], 0, 99), t: num(d[3], -9999, 999), on: !!d[1] }; if (!e) { chat('sys', L[0] + ' Marked on your map.'); bannerText(L[0], 'World event'); sfx('roar', null, null, .4); } } }
  N.raidWon = e => { push('x', [0, 'raid', e.i, Math.round(e.x), Math.round(e.y)]); };
  N.brag = b => { push('x', [0, 'boss', b.type]); };
  N.say = t => { push('c', [clean(t, 120)]); };
  N.wave = k => push('x', [0, 'wave', k]);
  N.give = (r, s) => { const g = { id: tag + (ids++).toString(36), to: r.id, name: r.name, s, t: now, n: 0 }; gifts.push(g); post(g); };
  const post = g => { const s = g.s; g.t = now; g.n++; push('x', [g.to, 'gift', g.id, s.id, s.n, s.q || 0, s.up || 0, s.aff || 0]); };
  function parcels() { for (let i = gifts.length - 1; i >= 0; i--) { const g = gifts[i]; if (N.peers.has(g.to) && g.n < 6) { if (now - g.t > 4) post(g); continue; } gifts.splice(i, 1); const l = giveItem(g.s.id, g.s.n, Object.assign({ quiet: 1 }, g.s)); if (l > 0) dropItem(P.x, P.y + 6, Object.assign({}, g.s, { n: l })); chat('sys', `${g.name} left before taking the ${itemName(g.s)}, so you have it back.`); Bus.emit('inv'); } }
  function misc(r, q) {
    const [to, k, ...a] = q; if (to && to !== N.id) return; const w = { name: r.name, kind: 'peer' };
    if (k === 'boss' && own(MOBS, a[0]) && MOBS[a[0]].boss) chat('loot', `${r.name} has slain ${MOBS[a[0]].name}!`); else if (k === 'wave') { if (r.actor) r.actor.emo = [a[0] === 'heart' ? 'heart' : 'note', 2.2]; }
    else if (k === 'raid') { if (Array.isArray(RAIDS[a[0]]) && G.map === G.world && dist(P.x, P.y, num(a[1], 0, 9e3), num(a[2], 0, 9e3)) < 620 && !P.dead) { const g = 40 + P.lvl * 24; bannerText('Raid broken', `Hearthmoor thanks you: ${g} gold`); gold(g, P.x, P.y); addXP('vitality', 30 + P.lvl * 14); sfx('level'); } }
    else if (k === 'loaf') { const m = G.map.actors.find(z => z.nid === a[0] && !z.puppet && !z.dead && z.type === 'goose'); if (m) cast(m, 'loaf', num(a[1], 0, 9e3), num(a[2], 0, 9e3), num(a[3], 0, 9e3), num(a[4], 0, 9e3)); }
    else if (k === 'knell') { if (G.map.isle && G.map.bell) { sfx('knell', null, null, knellFrom()); bellRung(G.map.bell); } }
    else if (k === 'got') { const i = gifts.findIndex(g => g.id === a[0] && g.to === r.id); if (i >= 0) gifts.splice(i, 1); }
    else if (k === 'gift' && own(ITEMS, a[1])) { const gid = clean(a.shift(), 16); push('x', [r.id, 'got', gid]); if (gotGifts.has(gid)) return; gotGifts.add(gid); const I = ITEMS[a[0]], n = clamp(num(a[1], 1, 999, 1) | 0, 1, I.stack === 1 || I.type === 'weapon' || I.type === 'armor' || I.type === 'tool' ? 1 : 999), s = { id: a[0], n }; if (a[2]) s.q = clamp(a[2] | 0, 0, 4); if (a[3]) s.up = clamp(a[3] | 0, 0, 10); if (Array.isArray(a[4])) s.aff = a[4].filter(z => Array.isArray(z) && typeof z[0] === 'string' && Number.isFinite(z[1])).slice(0, 4).map(z => [z[0].slice(0, 8), clamp(z[1], -50, 50)]); const l = giveItem(s.id, n, Object.assign({ quiet: 1 }, s)); if (l > 0) dropItem(P.x, P.y + 6, Object.assign({}, s, { n: l })); toast(`${n > 1 ? n + ' x ' : ''}${itemName(s)}`, I, `A gift from ${r.name}`); chat('sys', `${r.name} gave you ${n > 1 ? n + ' x ' : ''}${itemName(s)}.`); sfx('chest'); }
  }

  /* ---- the clock ---- */
  N.tick = dt => {
    if (!N.live) return; now += dt; for (let i = 0; i < todo.length; i++) if (todo[i][0] <= now) { const [, k, r, q] = todo[i]; todo.splice(i--, 1); if (N.peers.get(r.id) !== r || !here(r)) continue; if (k === 'a') mimic(r, q); else replay(r, q); }
    if (N.down && !lost && Date.now() - N.down > 3000) { lost = true; for (const r of N.peers.values()) remove(r); } if ((slowT -= dt) <= 0) { slowT = .25; count(); if (gifts.length) parcels(); UI.friendsTick(); const c = [...N.peers.values()].some(r => here(r) && !r.fresh); if (c !== N.crowd) { N.crowd = c; Bus.emit('party'); } stage(); if (!N.online && G.map.floor) G.map.own = true; if (N.online) { shareBots(); floors(); raids(); } else if (G.bots.some(b => b.puppet)) shareBots(); if (G.map.actors.some(a => a.puppet && a.kind === 'mob' && !copies.has(a.nid))) G.map.actors = G.map.actors.filter(a => !(a.puppet && a.kind === 'mob' && !copies.has(a.nid)));
      if (copies.size && !N.crowd) for (const [id, m] of copies) if (now - m.heard > .6 && m.gi < 0) { copies.delete(id); if (dist(m.x, m.y, P.x, P.y) < 420 && G.map.actors.includes(m) && !m.bout) mineNow(m); else { const i = G.map.actors.indexOf(m); if (i >= 0) G.map.actors.splice(i, 1); } } }
    if ((sendT -= dt) <= 0) { sendT = RATE; flush(); }
  };
  N.moved = () => { copies.clear(); todo = []; for (const r of N.peers.values()) { remove(r); r.ok = null; r.rk = null; r.list = null; } if (N.live && inPlay) flush(true); };
  N.awake = on => { if (!N.live || !inPlay) return; if (on) { away = false; last = {}; for (const r of N.peers.values()) r.ok = null; return; } away = true; flush(true); };
  N.start = () => { inPlay = true; last = {}; if (!N.live) return; flush(true); const L = N.list(); if (L.length) later(2.4, () => { for (const r of L.slice(0, 5)) if (N.peers.get(r.id) === r) greet(r); }); };
  N.here = r => here(r);
  N.stop = () => { inPlay = false; copies.clear(); todo = []; gifts = []; for (const k in Q) Q[k].length = 0; N.crowd = false; for (const r of N.peers.values()) { remove(r); r.ok = null; } if (N.room) { const p = N.room.presence(Object.fromEntries('v j i s a h e c x g o b r f t'.split(' ').map(k => [k, null]))); if (p && p.catch) p.catch(() => { }); } last = {}; };
  N.list = () => [...N.peers.values()].filter(r => !r.fresh).sort((a, b) => a.j - b.j);
  N.where = r => { if (r.map === 7) return 'The Isle of Knell'; if (r.map >= 9e11) return 'At home, with the door shut'; if (r.map) return 'Delve, floor ' + Math.floor(r.map / 1e7); if (r.home) return 'At their homestead'; const b = r.buf[r.buf.length - 1], k = b && G.world ? onLists(b.x >> 4, b.y >> 4) ? 'lists' : G.world.region(b.x, b.y) : null; return k && REG[k] ? REG[k].name : 'Somewhere'; };
  N.connect = async () => {
    try {
      const c = window.claude; if (!c || !c.use) return; const room = await c.use('room'); if (!room) return; N.room = room; const over = () => { N.live = false; N.crowd = false; N.room = null; for (const r of [...N.peers.values()]) remove(r); N.peers.clear(); N.online = 0; N.host = true; Bus.emit('party'); };
      room.onPeers(ch => { for (const p of ch.peers) if (p.sameTab) N.id = p.peer; for (const p of ch.left) drop(p.peer); for (const p of ch.peers) if (!p.sameTab && p.kind === 'viewer') { try { take(p); } catch (e) { console.warn('presence', e.message); } } N.watching = ch.peers.filter(p => p.kind === 'viewer').length; count(); Bus.emit('friends'); }, over); if (room.onConnection) room.onConnection(on => { N.down = on ? 0 : Date.now(); if (on && lost) { lost = false; last = {}; for (const r of N.peers.values()) r.ok = null; } }, () => { }); N.live = true; if (inPlay) flush(true); Bus.emit('friends');
    } catch (e) { N.live = false; }
  };
  Bus.on('map', () => N.moved());
  return N;
})();
