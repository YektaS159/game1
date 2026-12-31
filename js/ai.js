'use strict';
/* Minds: monsters, scripted bosses, the computer-controlled adventurers, animals and world events. */
G.bots = []; G.bench = []; G.dt = .016;
function spawnMob(type, x, y, map = G.map, o = {}) {
  const D = MOBS[type], m = Object.assign({ kind: 'mob', team: 1, type, D, name: D.name, x, y, r: D.r, spd: D.spd * (D.boss ? 1 : .92 + rnd() * .16), home: [x, y], st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: rnd() * TAU, walk: rnd() * 4, z: 0, fly: D.fly, mass: D.mass || 1, armor: D.armor || 0, boss: D.boss, state: 'idle', t: rnd() * 2, cd: rnd(), seed: rnd() * 9, tall: D.boss ? 46 : D.r > 11 ? 34 : 22 }, o);
  if (D.look) { m.look = LOOKS[D.look]; m.human = 1; m.held = D.wep; } setMobLevel(m, Math.max(1, D.lvl + (D.boss ? 0 : rnd.int(-1, 1))));
  if (!D.boss && !o.plain && rnd() < .035) { m.elite = 1; m.name = rnd.pick(['Grim', 'Savage', 'Ancient', 'Rabid', 'Cursed']) + ' ' + D.name; m.maxHp = m.hp = Math.round(m.hp * 2.4); m.dmg *= 1.35; m.xp *= 3; m.mass *= 1.4; m.tall += 4; }
  map.actors.push(m); return m;
}
function setMobLevel(m, l) { const D = m.D; m.lvl = l; m.maxHp = m.hp = Math.round(mobHP(l) * (D.hpM || 1)); m.dmg = mobDmg(l) * (D.dM || 1); m.xp = mobXP(l) * (D.boss ? 11 : (D.hpM || 1) > 2 ? 2 : (D.hpM || 1) > 1.4 ? 1.4 : 1); }

/* ---- keep the wilds populated near the camera ---- */
function updateSpawns(dt) {
  const W = G.map; if (W !== G.world) return; const cx = G.cam.x, cy = G.cam.y, now = G.clock;
  for (const s of W.spawns) {
    const d = dist(s.x, s.y, cx, cy) - s.rad; s.back = s.back || [];
    if (d > 760) { if (s.live.length) { for (const m of s.live) { const i = W.actors.indexOf(m); if (i >= 0 && !(m.tgt && m.tgt.party)) W.actors.splice(i, 1); } s.live.length = 0; } s.seen = 0; continue; }
    if (d > 560) continue; s.back = s.back.filter(t => t > now); const want = s.n - s.back.length; if (s.live.length >= want) { s.seen = 1; continue; }
    for (let k = s.live.length; k < want; k++) for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = s.boss ? 0 : Math.sqrt(rnd()) * s.rad, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r * .8; if (s.seen && dist(x, y, cx, cy) < 300) continue; if (!s.boss && (W.hits(x, y, 7) || inFarm(x >> 4, y >> 4) || W.region(x, y) === 'town')) continue; const m = spawnMob(s.t, x, y, W); m.sp = s; s.live.push(m); if (s.boss && s.seen) chat('sys', `${m.name} stirs again.`); break; } s.seen = 1;
  }
  /* the dead walk the meadows after dark */
  if (G.time > 20.5 * 60 && (G.nightT = (G.nightT || 0) - dt) <= 0) { G.nightT = 9 + rnd() * 8; const r = W.region(P.x, P.y); if (['meadow', 'coast', 'hills', 'forest'].includes(r) && W.actors.filter(a => a.night).length < 5) for (let i = 0; i < 10; i++) { const a = rnd() * TAU, x = P.x + Math.cos(a) * 230, y = P.y + Math.sin(a) * 170; if (W.hits(x, y, 7) || W.region(x, y) === 'town' || inFarm(x >> 4, y >> 4)) continue; const m = spawnMob(rnd() < .7 ? 'skeleton' : 'bat', x, y, W, { night: 1 }); setMobLevel(m, clamp(P.lvl + rnd.int(-1, 2), 2, 30)); burst(x, y, 2, 'dust', 14, 70, { up: 120 }); break; } }
  if (G.time < 20 * 60) for (const a of W.actors.slice()) if (a.night) { burst(a.x, a.y, 8, 'soul', 14, 40, { grav: -30 }); W.actors.splice(W.actors.indexOf(a), 1); }
}

/* ---- movement ---- */
function steer(m, x, y, sp, dt) {
  const d = dist(m.x, m.y, x, y); if (d < 1.5) { m.vx = m.vy = 0; return true; } let a = Math.atan2(y - m.y, x - m.x); if (m.side > 0) { m.side -= dt; a += m.sideA; } const v = sp * slowK(m) * dt, ox = m.x, oy = m.y; m.vx = Math.cos(a); m.vy = Math.sin(a); G.map.move(m, m.vx * v, m.vy * v);
  if (dist(ox, oy, m.x, m.y) < v * .35) { m.stuck = (m.stuck || 0) + dt; if (m.stuck > .18) { m.side = .4 + rnd() * .4; m.sideA = (rnd() < .5 ? -1 : 1) * (1 + rnd() * .7); m.stuck = 0; } } else m.stuck = 0; m.walk += v / (m.human ? 5.4 : 6) * (m.D && m.D.boss ? .7 : 1); m.moving = .12; return false;
}
function separate(L, dt) { for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.team === 2 || a.act && a.act.dash) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.team === 2 || Math.abs(a.x - b.x) > 40 || Math.abs(a.y - b.y) > 40) continue; const q = (a.r + b.r) * .78, dx = b.x - a.x, dy = (b.y - a.y) * 1.2, d = Math.hypot(dx, dy); if (d >= q || (a === P && P.roll > 0) || (b === P && P.roll > 0) || (a.team === 0 && b.team === 0)) continue; const ux = d ? dx / d : 1, uy = d ? dy / d : 0, p = (q - d) * Math.min(1, dt * 12), ma = a.mass || 1.5, mb = b.mass || 1.5; G.map.move(a, -ux * p * mb / (ma + mb), -uy * p * mb / (ma + mb)); G.map.move(b, ux * p * ma / (ma + mb), uy * p * ma / (ma + mb)); } } }

/* ---- monsters ---- */
function findTarget(m, r) { let best = null, bd = r; for (const a of G.map.actors) if (a.team === 0 && !a.dead) { const d = dist(a.x, a.y, m.x, m.y) + (a.kind === 'bot' ? 20 : 0); if (d < bd && (m.fly || G.map.clearLine(m.x, m.y, a.x, a.y))) { bd = d; best = a; } } return best; }
function updateMob(m, dt) {
  tickStatus(m, dt); if (m.dead) return; knock(m, dt); m.moving = Math.max(0, (m.moving || 0) - dt); if (helpless(m)) return; m.cd -= dt * (m.st.chill > 0 ? .6 : 1); const D = m.D, A = D.atk; if (m.act) { updateAct(m, dt); return; } if (m.atk) { updateAttack(m, dt); if (m.atk && m.human) return; }
  if (m.fly) m.z = D.boss ? 8 + Math.sin(G.clock * 3 + m.seed) * 4 : 9 + Math.sin(G.clock * 4 + m.seed) * 3; let T = m.tgt; const hd = dist(m.x, m.y, m.home[0], m.home[1]); if (T && (T.dead || T.gone || !G.map.actors.includes(T))) T = m.tgt = null;
  if (D.boss) return bossMind(m, dt);
  const leash = m.night || m.ev ? 1e9 : G.map.floor ? 520 : 330;
  switch (m.state) {
    case 'idle': m.t -= dt; m.look4 = (m.look4 || 0) - dt; if (m.look4 <= 0) { m.look4 = .25; const n = findTarget(m, (D.aggro || 90) * (G.time > 20 * 60 ? 1.2 : 1) * (m.night || m.ev ? 3 : 1)); if (n) { m.tgt = n; m.state = 'chase'; m.emo = ['!', .6]; packAlert(m, n); if (m.type === 'wolf' && rnd() < .3) sfx('howl', m.x, m.y, .5); break; } } if (m.march) { if (steer(m, m.march[0], m.march[1], m.spd * .55, dt)) m.march = null; m.aim = Math.atan2(m.vy, m.vx); break; } if (m.t <= 0) { m.t = 1 + rnd() * 3; m.go = rnd() < .6 ? [m.home[0] + rnd.range(-46, 46), m.home[1] + rnd.range(-34, 34)] : null; } if (m.go) { if (steer(m, m.go[0], m.go[1], m.spd * .38, dt)) m.go = null; m.aim = Math.atan2(m.vy, m.vx) || m.aim; } break;
    case 'home': if (steer(m, m.home[0], m.home[1], m.spd * 1.2, dt) || hd < 20) { m.state = 'idle'; } m.aim = Math.atan2(m.vy, m.vx); m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .3 * dt); break;
    case 'chase': {
      if (!T) { m.state = 'home'; break; } const d = dist(T.x, T.y, m.x, m.y) - T.r; if (hd > leash || d > (D.aggro || 90) * 3 + 60) { m.tgt = null; m.state = 'home'; break; } m.aim = angLerp(m.aim, Math.atan2(T.y - m.y, T.x - m.x), Math.min(1, dt * 9)); const rg = A.rng * (m.elite ? 1.1 : 1), ranged = A.t === 'shoot' || A.t === 'rain';
      if (d < rg && m.cd <= 0 && (A.t === 'slam' || m.fly || G.map.clearLine(m.x, m.y, T.x, T.y))) { m.state = 'wind'; m.t = A.wind * (m.elite ? .85 : 1); m.lock = null; windUp(m, A, T); break; }
      if (ranged) { if (d < rg * .45) { steer(m, m.x * 2 - T.x, m.y * 2 - T.y, m.spd * .8, dt); } else if (d > rg * .85) steer(m, T.x, T.y, m.spd, dt); else { m.str = m.str || (rnd() < .5 ? 1 : -1); if (rnd() < .01) m.str *= -1; const a = Math.atan2(m.y - T.y, m.x - T.x) + m.str * .5; steer(m, T.x + Math.cos(a) * d, T.y + Math.sin(a) * d, m.spd * .5, dt); } }
      else if (m.cd > 0 && d < rg * 1.1) { m.str = m.str || (rnd() < .5 ? 1 : -1); const a = Math.atan2(m.y - T.y, m.x - T.x) + m.str * .7; steer(m, T.x + Math.cos(a) * (rg + 10), T.y + Math.sin(a) * (rg + 6), m.spd * .5, dt); } else steer(m, T.x, T.y, m.spd * (d > 100 ? 1.12 : 1), dt); break;
    }
    case 'wind': m.t -= dt; if (T && m.t > A.wind * .3 && A.t !== 'charge') m.aim = angLerp(m.aim, Math.atan2(T.y - m.y, T.x - m.x), Math.min(1, dt * 7)); if (m.t <= 0) { m.state = 'chase'; m.cd = A.cd * (.85 + rnd() * .4); unleash(m, A, T); } break;
  }
}
function windUp(m, A, T) {
  m.windT = A.wind; const a = Math.atan2(T.y - m.y, T.x - m.x); if (A.t === 'slam') { m.aim = a; const x = m.x + Math.cos(a) * m.r * 1.1, y = m.y + Math.sin(a) * m.r; m.lock = [x, y]; zone({ shape: 'c', x, y, r: A.rad, dur: A.wind, src: m, mult: 1, eff: A.eff, fx: A.eff === 'chill' ? FXZ.ice : A.eff === 'burn' ? FXZ.fire : FXZ.slam, kb: 200 }); }
  if (A.t === 'charge') { m.aim = a; zone({ shape: 'l', x: m.x, y: m.y, ang: a, len: 118, w: m.r * 2, dur: A.wind, src: m }); } if (A.t === 'rain') { for (let i = 0; i < 3; i++) zone({ shape: 'c', x: T.x + (i ? rnd.range(-40, 40) : 0), y: T.y + (i ? rnd.range(-32, 32) : 0), r: A.rad, dur: A.wind + .25 + i * .22, src: m, mult: 1, eff: A.eff, fx: FXZ.meteor, free: 1, fall: 'fire', kb: 80 }); }
  if (m.human && A.t !== 'rain') { const F = m.held.type; m.atk = { fam: F, t: 0, dur: A.wind + .3, hitU: A.wind / (A.wind + .3), ang: a, dir: rnd() < .5 ? 1 : -1, arc: 2, kind: A.t === 'thrust' ? 'thrust' : A.t === 'shoot' ? (F === 'staff' ? 'cast' : 'shoot') : 'swing', fn: () => { } }; } else m.an = 'wind';
}
function unleash(m, A, T) {
  const a = m.aim, D = m.D; m.an = null; m.hitT = .22; switch (A.t) {
    case 'lunge': { const L = A.rng + 14; dashMove(m, a, L, .22, { mult: 1, r: m.r + 3, eff: A.eff, kb: 110, col: '#e8dcc0' }); sfx('swing', m.x, m.y, .7); break; } case 'charge': dashMove(m, a, 124, .42, { mult: 1.15, r: m.r + 4, kb: 260, col: '#d7c4a0' }); sfx('heavy', m.x, m.y); break;
    case 'melee': case 'thrust': { const R0 = A.rng + 8, arc = A.t === 'thrust' ? .8 : 2; if (A.t === 'thrust') spearFX(m, a, R0, 'white'); else if (m.human) slash(m, a, R0, arc, m.atk ? m.atk.dir : 1, 'white', .16); sfx('swing', m.x, m.y, .7); eachFoe(m, m.x, m.y, R0, b => { if (Math.abs(angDiff(a, Math.atan2(b.y - m.y, b.x - m.x))) < arc / 2 + .3) hit(m, b, 1, { eff: A.eff }); }); m.kx += Math.cos(a) * 60; m.ky += Math.sin(a) * 60; break; }
    case 'shoot': { const n = A.n || 1; for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * A.fan : 0), { spr: A.spr, spd: A.spd, rng: A.rng * 1.9, home: A.home ? A.home * .5 : 0, eff: A.eff, trail: { fire: 'fire', hex: 'goo', soul: 'ice' }[A.spr], life: A.home ? 2.6 : A.rng * 1.9 / A.spd, off: m.r + 6 }); sfx(A.spr === 'arrow' ? 'bow' : A.spr === 'bolt' ? 'bolt' : 'magic', m.x, m.y, .7); break; }
    case 'slam': m.kx = m.ky = 0; break;
  }
}

/* ---- bosses: each is a small coroutine; yield n waits n seconds, yield waits a frame ---- */
function bossMind(m, dt) {
  m.look4 = (m.look4 || 0) - dt; if (m.look4 <= 0) { m.look4 = .3; const n = findTarget(m, m.tgt ? 420 : m.D.aggro); if (!m.tgt || dist(m.tgt.x, m.tgt.y, m.x, m.y) > 260) m.tgt = n; if (n === P && !m.met) { m.met = 1; bannerText(m.name, m.D.title, m); sfx('roar', m.x, m.y); shake(5); m.wait = 1; } }
  const hd = dist(m.x, m.y, m.home[0], m.home[1]); if (!m.tgt || (hd > 420 && !G.map.floor)) { m.co = null; m.met = 0; m.phase = 0; m.enr = 1; m.an = null; if (hd > 24) { steer(m, m.home[0], m.home[1], m.spd * 1.6, dt); m.aim = Math.atan2(m.vy, m.vx); } m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .15 * dt); return; }
  if (!m.co) m.co = SCRIPT[m.D.script](m); if ((m.wait = (m.wait || 0) - dt) > 0) { if (m.track) m.aim = angLerp(m.aim, Math.atan2(m.tgt.y - m.y, m.tgt.x - m.x), Math.min(1, dt * 5)); return; } const r = m.co.next(); m.wait = typeof r.value === 'number' ? r.value * (m.fast || 1) : 0; if (r.done) m.co = null;
}
const toT = m => Math.atan2(m.tgt.y - m.y, m.tgt.x - m.x), dT = m => dist(m.x, m.y, m.tgt.x, m.tgt.y);
function* hunt(m, time, range, k = 1) { let t = 0; while (t < time && m.tgt) { m.aim = angLerp(m.aim, toT(m), .16); if (dT(m) < range) return; steer(m, m.tgt.x, m.tgt.y, m.spd * k, G.dt); t += G.dt; yield; } }
function* windC(m, r, dur, mult, o = {}) { m.an = 'wind'; m.aim = toT(m); const f = o.at ? 0 : m.r * .9; zone({ shape: 'c', x: (o.at ? o.at[0] : m.x) + Math.cos(m.aim) * f, y: (o.at ? o.at[1] : m.y) + Math.sin(m.aim) * f, r, dur, src: m, mult, eff: o.eff, fx: o.fx || FXZ.slam, kb: o.kb || 260, stun: o.stun }); poseHuman(m, 'swing', dur); yield dur; m.an = 'hit'; yield .22; m.an = null; }
const poseHuman = (m, kind, wind) => { if (m.human) m.atk = { fam: m.held.type, t: 0, dur: wind + .3, hitU: wind / (wind + .3), ang: m.aim, dir: (m.sw = -(m.sw || 1)), arc: 2.4, kind, fn: () => { } }; };
function* chargeAt(m, len, wind, mult, o = {}) { m.an = 'wind'; const a = m.aim = toT(m) + (o.off || 0); zone({ shape: 'l', x: m.x, y: m.y, ang: a, len, w: m.r * 2 + 6, dur: wind, src: m }); poseHuman(m, 'thrust', wind); yield wind; m.an = 'run'; sfx('heavy', m.x, m.y); dashMove(m, a, len, len / (o.spd || 330), { mult, r: m.r + 6, kb: 330, eff: o.eff, col: o.col || '#d7c4a0' }); while (m.act) yield; shake(3, m.x, m.y); m.an = null; }
function* leapAt(m, r, dur, mult, o = {}) { const x = m.tgt.x, y = m.tgt.y; m.aim = toT(m); m.an = 'wind'; yield .35; zone({ shape: 'c', x, y, r, dur, src: m, free: 1 }); let tx = x, ty = y; if (G.map.hits(tx, ty, m.r * .6, m.fly)) { tx = m.x; ty = m.y; } leapMove(m, tx, ty, dur, r, mult, Object.assign({ h: 60, kb: 280 }, o)); while (m.act) yield; m.an = null; }
const ringShot = (m, n, spr, spd, o = {}) => { for (let i = 0; i < n; i++) shoot(m, (o.off0 || 0) + i / n * TAU, Object.assign({ spr, spd, rng: 260, mult: .75, off: m.r }, o)); sfx(spr === 'fire' ? 'fire' : 'magic', m.x, m.y); };
const fanShot = (m, n, arc, spr, spd, o = {}) => { const a = toT(m); for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * arc : 0), Object.assign({ spr, spd, rng: 280, mult: .8, off: m.r }, o)); sfx(spr === 'fire' ? 'fire' : spr === 'rockp' ? 'heavy' : 'magic', m.x, m.y); };
const rainOn = (m, n, r, o = {}) => { for (let i = 0; i < n; i++) later(i * (o.gap || .18), () => { if (m.dead || !m.tgt) return; const T = m.tgt, s = o.spread ?? 60; zone({ shape: 'c', x: T.x + (i % 3 ? rnd.range(-s, s) : (T.vx || 0) * 24), y: T.y + (i % 3 ? rnd.range(-s, s) * .8 : (T.vy || 0) * 24), r, dur: o.dur || .85, src: m, mult: o.mult || .9, eff: o.eff, fx: o.fx || FXZ.meteor, free: 1, fall: o.fall, kb: 90 }); }); };
const lineOf = (m, a, n, r, o = {}) => { for (let i = 0; i < n; i++) { const d = m.r + 12 + i * r * 1.5; zone({ shape: 'c', x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d * .95, r, dur: (o.dur || .5) + i * .09, src: m, mult: o.mult || 1, eff: o.eff, fx: o.fx || FXZ.slam, free: 1, kb: 120 }); } };
const summon = (m, type, n, lv) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(), x = m.x + Math.cos(a) * (m.r + 26), y = m.y + Math.sin(a) * (m.r + 20); if (G.map.hits(x, y, 6)) continue; const q = spawnMob(type, x, y, G.map, { plain: 1 }); setMobLevel(q, lv || Math.max(1, m.lvl - 4)); q.tgt = m.tgt; q.state = 'chase'; q.home = m.home; q.add = 1; q.cd = 1; burst(x, y, 4, 'dust', 16, 80, { up: 130 }); } sfx('roar', m.x, m.y, .7); };
const below = (m, f, k) => { if (m.hp < m.maxHp * f && (m.phase || 0) < k) { m.phase = k; return true; } return false; };
const adds = m => G.map.actors.filter(a => a.add && !a.dead).length;
const SCRIPT = {
  *mossback(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { m.an = 'wind'; bannerText('', 'The ground shakes', m); yield .5; summon(m, 'boar', 3, 4); m.enr = 1.2; m.an = null; yield .4; }
      const d = dT(m), n = m.phase ? 3 : 1; if (d > 60 || rnd() < .4) { for (let i = 0; i < n; i++) { yield* chargeAt(m, 190, i ? .45 : .8, 1.3); yield .15; } m.an = null; yield 1.3; } else { yield* windC(m, 54, .75, 1.2); if (m.phase) { for (let i = 0; i < 3; i++) lineOf(m, toT(m) + (i - 1) * .6, 5, 14, { mult: .8, dur: .3 }); } yield .7; } yield* hunt(m, 1.2, 40);
    }
  },
  *silkmother(m) {
    while (m.tgt) {
      if (below(m, .66, 1) || below(m, .33, 2)) { m.an = 'wind'; bannerText('', 'The brood wakes', m); yield .4; summon(m, 'spider', 3 + m.phase, 6); m.an = null; m.fast = .85; }
      const q = rnd(); if (q < .35) { m.an = 'wind'; yield .4; fanShot(m, m.phase ? 7 : 5, 1.3, 'web', 150, { eff: 'slow', mult: .5, r: 6 }); m.an = null; yield .5; } else if (q < .65) { yield* leapAt(m, 46, .6, 1.4, { eff: 'poison' }); if (m.phase) ringShot(m, 10, 'hex', 90, { eff: 'poison', trail: 'goo', mult: .5 }); yield .7; } else { for (let i = 0; i < 2 + (m.phase || 0); i++) { yield* hunt(m, .7, 50, 1.4); yield* chargeAt(m, 74, .38, 1, { eff: 'poison', spd: 300 }); } yield .7; } yield* hunt(m, 1.1, 66);
    }
  },
  *grummok(m) {
    while (m.tgt) {
      if (below(m, .55, 1)) { bannerText('', '"OVERTIME!"', m); summon(m, 'goblin', 3, 8); m.enr = 1.15; yield .8; } if (below(m, .25, 2)) { bannerText('', '"DOUBLE OVERTIME!"', m); m.fast = .75; m.spd *= 1.2; yield .4; }
      const q = rnd(); if (dT(m) > 90 && q < .55) { m.an = 'wind'; m.track = 1; yield .5; m.track = 0; fanShot(m, m.phase ? 5 : 3, .7, 'rockp', 200, { mult: .9, r: 7, spin: 6, kb: 160 }); m.an = 'hit'; yield .3; m.an = null; } else if (q < .75) { yield* windC(m, 50, .7, 1.3); lineOf(m, m.aim, 6, 18, { dur: .1 }); if (m.phase) { lineOf(m, m.aim + .5, 6, 18, { dur: .1 }); lineOf(m, m.aim - .5, 6, 18, { dur: .1 }); } yield .8; } else { for (let i = 0; i < 3; i++) { yield* windC(m, 40, .42, .9); yield* hunt(m, .3, 30, 1.5); } yield 1; } yield* hunt(m, 1.3, 46);
    }
  },
  *sirhollow(m) {
    while (m.tgt) {
      if (below(m, .6, 1)) { bannerText('', '"I am not too late."', m); summon(m, 'skeleton', 3, 11); yield .6; } if (below(m, .3, 2)) { bannerText('', '"I AM NOT TOO LATE!"', m); m.fast = .7; m.enr = 1.2; ringShot(m, 18, 'soul', 110, { trail: 'ice' }); yield .5; }
      const q = rnd(); if (q < .38) { for (let i = 0; i < 3; i++) { yield* hunt(m, .5, 44, 1.6); m.aim = toT(m); const a = m.aim, w = i === 2 ? .5 : .34; zone({ shape: 's', x: m.x, y: m.y, ang: a, r: 62, arc: 2.2, dur: w, src: m, mult: i === 2 ? 1.4 : .9, fx: () => slash(m, a, 64, 2.4, i % 2 ? 1 : -1, 'ice', .22), kb: 160 }); poseHuman(m, 'swing', w); yield w + .1; sfx('heavy', m.x, m.y); } yield .8; }
      else if (q < .62) { yield* chargeAt(m, 180, .6, 1.4, { spd: 420, col: '#b5e6ee' }); if (m.phase) { yield* chargeAt(m, 180, .35, 1.2, { spd: 420, col: '#b5e6ee' }); } yield .7; } else if (q < .85) { m.an = 'wind'; poseHuman(m, 'cast', .6); yield .6; const o = rnd() * TAU; for (let k = 0; k < (m.phase ? 3 : 2); k++) { ringShot(m, 12, 'soul', 100, { trail: 'ice', off0: o + k * .26 }); yield .45; } yield .5; } else { burst(m.x, m.y, 14, 'ink', 30, 90); sfx('warp', m.x, m.y); const T = m.tgt, a = rnd() * TAU, x = T.x + Math.cos(a) * 52, y = T.y + Math.sin(a) * 42; if (!G.map.hits(x, y, 8)) { m.x = x; m.y = y; } burst(m.x, m.y, 14, 'soul', 30, 90); yield* windC(m, 52, .5, 1.3); yield .5; } yield* hunt(m, 1, 50);
    }
  },
  *oldroot(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { bannerText('', 'The forest leans in', m); summon(m, 'spider', 4, 9); m.enr = 1.15; yield .6; }
      const q = rnd(); if (q < .45) { m.an = 'wind'; yield .35; rainOn(m, m.phase ? 9 : 6, 20, { fx: FXZ.root, dur: .75, gap: .2, mult: 1 }); m.an = 'hit'; yield 1.3; m.an = null; yield .4; } else if (q < .7) { yield* windC(m, 60, .85, 1.4, { stun: .5 }); for (let i = 0; i < (m.phase ? 5 : 3); i++) lineOf(m, m.aim + i / (m.phase ? 5 : 3) * TAU, 5, 16, { fx: FXZ.root, dur: .15 }); yield 1; } else { m.an = 'wind'; yield .5; ringShot(m, m.phase ? 20 : 14, 'knife', 130, { mult: .7 }); m.an = null; if (m.hp < m.maxHp * .7) { m.hp += m.maxHp * .02; burst(m.x, m.y, 30, 'heal', 16, 60, { grav: -40 }); } yield .8; } yield* hunt(m, 1.6, 56);
    }
  },
  *jarl(m) {
    while (m.tgt) {
      if (below(m, .65, 1)) { bannerText('', '"A tenth of everything!"', m); summon(m, 'raider', 2, 18); yield .7; } if (below(m, .3, 2)) { bannerText('', '"ALL of everything!"', m); m.fast = .72; m.enr = 1.25; yield .4; }
      const q = rnd(); if (q < .3) { m.aim = toT(m); poseHuman(m, 'swing', .4); yield .4; for (let i = 0; i < (m.phase ? 3 : 1); i++) shoot(m, m.aim + (i - (m.phase ? 1 : 0)) * .35, { spr: 'hammer', spd: 230, life: 1.5, back: 1, mult: 1.1, r: 12, spin: 18, eff: 'chill', kb: 180 }); sfx('heavy', m.x, m.y); yield 1.2; } else if (q < .55) { m.an = 'wind'; poseHuman(m, 'swing', .5); yield .5; const a = toT(m); for (let i = -1; i <= 1; i++) lineOf(m, a + i * .4, 7, 16, { fx: FXZ.spike, eff: 'chill', dur: .2 }); yield 1; } else if (q < .78) { yield* leapAt(m, 56, .65, 1.6, { eff: 'freeze' }); ringShot(m, 12, 'orb', 120, { trail: 'ice', eff: 'chill' }); yield .9; } else { for (let i = 0; i < 3; i++) { yield* hunt(m, .5, 46, 1.6); const a = m.aim = toT(m); zone({ shape: 's', x: m.x, y: m.y, ang: a, r: 66, arc: 2.5, dur: .4, src: m, mult: 1.1, eff: 'chill', fx: () => slash(m, a, 68, 2.6, i % 2 ? 1 : -1, 'ice', .22) }); poseHuman(m, 'swing', .4); yield .5; } yield .7; } yield* hunt(m, 1, 52);
    }
  },
  *icegolem(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { bannerText('', 'The cold remembers', m); rainOn(m, 12, 20, { fx: FXZ.spike, eff: 'chill', spread: 120, gap: .1 }); m.fast = .8; yield 1.2; }
      const q = rnd(); if (q < .4) { yield* windC(m, 64, .85, 1.4, { eff: 'chill', fx: FXZ.ice }); ringShot(m, 12, 'orb', 110, { trail: 'ice', eff: 'chill' }); yield .9; } else if (q < .75) { m.an = 'wind'; yield .5; const a = toT(m); for (let i = -1; i <= 1; i++) lineOf(m, a + i * .45, 7, 17, { fx: FXZ.spike, eff: 'chill', dur: .15 }); m.an = 'hit'; yield .4; m.an = null; yield .8; } else { rainOn(m, m.phase ? 9 : 6, 22, { fx: FXZ.spike, eff: 'chill' }); yield 1.6; } yield* hunt(m, 1.5, 54);
    }
  },
  *cinderking(m) {
    while (m.tgt) {
      if (below(m, .6, 1)) { bannerText('', '"Kneel, and burn."', m); summon(m, 'imp', 4, 20); yield .5; } if (below(m, .3, 2)) { m.fast = .7; m.enr = 1.2; bannerText('', 'The dark catches fire', m); rainOn(m, 14, 24, { eff: 'burn', fall: 'fire', spread: 140, gap: .1 }); yield 1; }
      const q = rnd(); if (q < .4) { for (let i = 0; i < (m.phase ? 4 : 3); i++) { m.an = 'wind'; yield .22; m.aim = toT(m); fanShot(m, 5, .9, 'fire', 185, { eff: 'burn', trail: 'fire', mult: .7 }); m.an = 'hit'; yield .3; } m.an = null; yield .6; } else if (q < .62) { burst(m.x, m.y, 14, 'fire', 34, 120, { grav: -30 }); sfx('warp', m.x, m.y); const a = rnd() * TAU, x = m.tgt.x + Math.cos(a) * 90, y = m.tgt.y + Math.sin(a) * 70; if (!G.map.hits(x, y, 10, true)) { m.x = x; m.y = y; } burst(m.x, m.y, 14, 'fire', 34, 120, { grav: -30 }); yield .25; ringShot(m, 16, 'fire', 120, { eff: 'burn', trail: 'fire' }); yield .7; } else if (q < .85) { rainOn(m, 8, 24, { eff: 'burn', fall: 'fire' }); yield 1.4; } else { yield* chargeAt(m, 200, .5, 1.3, { eff: 'burn', col: '#fbc13c', spd: 400 }); yield .5; } yield* hunt(m, .9, 100);
    }
  },
  *ashwyrm(m) {
    while (m.tgt) {
      if (below(m, .7, 1)) { bannerText('', 'Vharoth takes a breath', m); summon(m, 'imp', 4, 22); yield .8; } if (below(m, .35, 2)) { bannerText('', 'The sky is falling', m); m.fast = .72; m.enr = 1.2; rainOn(m, 22, 28, { eff: 'burn', fall: 'fire', spread: 170, gap: .1 }); yield 1.4; }
      const q = rnd(), d = dT(m); if (q < .4) { m.an = 'wind'; m.track = 1; yield .7; m.track = 0; const a = toT(m), n = m.phase ? 22 : 16, s = rnd() < .5 ? 1 : -1; m.an = 'hit'; for (let i = 0; i < n; i++) { const w = a + s * (i / n - .5) * 1.5; shoot(m, w, { spr: 'fire', spd: 215, rng: 240, eff: 'burn', trail: 'fire', mult: .5, off: m.r + 16, r: 6 }); shoot(m, w + .1, { spr: 'fire', spd: 180, rng: 200, eff: 'burn', trail: 'fire', mult: .5, off: m.r + 12, r: 6 }); if (i % 3 === 0) sfx('fire', m.x, m.y); yield .055; } m.an = null; yield .8; } else if (q < .6 && d < 110) { m.an = 'wind'; zone({ shape: 'c', x: m.x, y: m.y, r: 92, dur: .9, src: m, mult: 1.3, kb: 420, fx: FXZ.slam }); yield 1; m.an = null; yield .6; } else if (q < .82) { m.an = 'wind'; yield .3; rainOn(m, m.phase ? 13 : 9, 27, { eff: 'burn', fall: 'fire', spread: 90 }); yield 1.7; m.an = null; } else { ringShot(m, 20, 'fire', 120, { eff: 'burn', trail: 'fire', mult: .6 }); yield .5; if (m.phase) ringShot(m, 20, 'fire', 120, { eff: 'burn', trail: 'fire', mult: .6, off0: .16 }); yield .8; } yield* hunt(m, 1.4, 90);
    }
  }
};

/* ---- finding the way ---- */
function buildNav(m) { const n = m.nav = new Uint8Array(m.w * m.h); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) n[y * m.w + x] = SOLID[m.t[y * m.w + x]] || m.hits(x * 16 + 8, y * 16 + 9, 5.5) ? 0 : m.t[y * m.w + x] === T.DIRT || m.t[y * m.w + x] === T.COBBLE || m.t[y * m.w + x] === T.PLANK ? 2 : 1; }
let navG = null, navF = null, navS = null, navId = 0;
function findPath(m, sx, sy, tx, ty, lim = 26000) {
  if (!m.nav) buildNav(m); const w = m.w, N = w * m.h; if (!navG || navG.length < N) { navG = new Float32Array(N); navF = new Int32Array(N); navS = new Int32Array(N); navId = 0; } const near = (x, y) => { x = clamp(x | 0, 1, w - 2); y = clamp(y | 0, 1, m.h - 2); for (let r = 0; r < 7; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && m.nav[(y + j) * w + x + i]) return (y + j) * w + x + i; return -1; };
  const s = near(sx / 16, sy / 16), e = near(tx / 16, ty / 16); if (s < 0 || e < 0) return null; navId += 2; const id = navId, H = [[0, s]], ex = e % w, ey = (e / w) | 0, h = c => { const dx = Math.abs(c % w - ex), dy = Math.abs((c / w | 0) - ey); return (dx + dy - .59 * Math.min(dx, dy)) * .72; }; navG[s] = 0; navS[s] = id; navF[s] = -1; let n = 0;
  const push = it => { H.push(it); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= it[0]) break; H[i] = H[p]; i = p; } H[i] = it; }, pop = () => { const top = H[0], it = H.pop(); if (H.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= it[0]) break; H[i] = H[c]; i = c; } H[i] = it; } return top; };
  while (H.length && n++ < lim) { const c = pop()[1]; if (navS[c] === id + 1) continue; navS[c] = id + 1; if (c === e) { const out = []; let q = e; while (q >= 0) { out.push([(q % w) * 16 + 8, (q / w | 0) * 16 + 9]); q = navF[q]; } return out.reverse(); } const cx = c % w, cy = (c / w) | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= w || y >= m.h) continue; const k = y * w + x; if (!m.nav[k] || navS[k] === id + 1) continue; if (i && j && (!m.nav[cy * w + x] || !m.nav[y * w + cx])) continue; const g = navG[c] + (i && j ? 1.414 : 1) * (m.nav[k] === 2 ? .72 : 1); if (navS[k] === id && navG[k] <= g) continue; navG[k] = g; navS[k] = id; navF[k] = c; push([g + h(k), k]); } } return null;
}
function follow(a, dt, sp) { const p = a.path; if (!p || a.pi >= p.length) { a.path = null; return true; } const [x, y] = p[a.pi], d = dist(a.x, a.y, x, y); if (d < 7) { a.pi++; return false; } const v = Math.min(d, sp * slowK(a) * dt); a.vx = (x - a.x) / d; a.vy = (y - a.y) / d; a.x += a.vx * v; a.y += a.vy * v; a.walk += v / 5.4; a.moving = .12; a.aim = angLerp(a.aim, Math.atan2(a.vy, a.vx), Math.min(1, dt * 10)); return false; }
const goTo = (a, x, y) => { a.path = findPath(a.map2 || G.world, a.x, a.y, x, y); a.pi = 0; return !!a.path; };

/* ---- adventurers: computer-controlled, and they say so ---- */
const GROUNDS = [[1, 4, 92, 142, 'rats'], [1, 4, 110, 156, 'slimes'], [2, 6, 120, 80, 'slimes'], [3, 7, 86, 152, 'boars'], [4, 8, 140, 82, 'goblins'], [5, 9, 104, 72, 'bats'], [6, 10, 27, 98, 'wolves'], [8, 13, 26, 80, 'spiders'], [7, 11, 146, 122, 'highwaymen'], [5, 10, 84, 174, 'crabs'], [10, 15, 168, 107, 'bones'], [12, 18, 164, 154, 'oozes'], [17, 24, 80, 34, 'frost wolves'], [21, 30, 164, 46, 'imps']];
const CHAT = {
  town: ['anyone seen my horse', 'selling 40 turnips. no lowballs', 'why is the castle roof wet', 'WTB copper bars', 'who keeps smashing the barrels', 'Garrick\'s stew is unreal', 'need 1 more for {b}', 'afk, feeding chickens', 'how do i get off the pier', 'LF healer. or bread', 'does the statue move or is it me', 'just hit {l} vitality', 'my peas came in!!', 'is {b} up?', '{g} is recruiting. bring your own bucket', 'Odo said "Mm" to me today. progress', 'farm first, dragon later', 'i fell in the well again', 'potatoes when?', 'who owns the goose. there is a goose'],
  hunt: ['one more and i go home', 'heavy drops today', 'these {m} hit different at night', 'bags full again', 'roll THEN swing. roll THEN swing', 'on my way back to town', 'found a chest full of gravel', 'so many {m} here', 'who needs {m} for quest?', 'got a nice {i}'], win: ['ez', 'got it', 'next', 'phew', 'gg', 'that one had a family', 'loot goblin moment'], hurtl: ['ow', 'help', 'nope nope nope', 'BREAD. BREAD NOW', 'backing off'], join: ['lead the way', 'finally, a plan', 'ready. brought bread', 'ok but i get the shiny ones', 'sure. what are we hitting?'], wave: ['o/', 'hey', 'hi!', 'well met', 'yo', 'oh hello'], party: ['behind you', 'nice hit', 'i got this one', 'watch the red circles', 'food check?', 'this place gives me the creeps', 'after you', 'are we lost']
};
const botLine = (k, b) => rnd.pick(CHAT[k]).replace('{b}', rnd.pick(['Mossback', 'the Silkmother', 'Sir Hollow', 'the Jarl', 'the Ashwyrm'])).replace('{l}', b.lvl).replace('{g}', b.guild).replace('{m}', b.gr ? b.gr[4] : 'things').replace('{i}', rnd.pick(['sword', 'helm', 'bow', 'pair of boots', 'ring']));
function makeBots(n = 15) {
  G.bots = []; G.bench = []; const names = BOTNAMES.slice(), fams = Object.keys(FAM); for (let i = 0; i < n; i++) {
    const lvl = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 17, 20, 24, 28][i % 15], t = lvl < 6 ? 0 : lvl < 13 ? 1 : lvl < 21 ? 2 : lvl < 27 ? 3 : 4, fam = fams[(i * 4 + 1) % 9], name = names.splice(rnd.int(0, names.length - 1), 1)[0], I = ITEMS[fam + t], h = rnd() < .45 ? null : rnd.pick([ITEMS['helm' + t].look, { helm: 'hood', helmR: rnd.pick(['green', 'brown', 'blue', 'purple']) }, { helm: 'cap', helmR: rnd.pick(['green', 'red', 'blue']) }, { helm: 'band' }]);
    const col = () => R[rnd.pick(['red', 'blue', 'green', 'teal', 'purple', 'orange', 'yellow', 'pink', 'cream', 'black'])], ch = ITEMS['chest' + t].look, look = { skinR: R[rnd.pick(['skinA', 'skinB', 'skinC', 'skinD'])], hair: rnd.pick(['short', 'long', 'braid', 'bun', 'pony', 'curly', 'mohawk', 'bald']), hairR: R[rnd.pick(['black', 'brown', 'orange', 'yellow', 'white', 'red'])], beard: rnd() < .3 ? rnd.pick(['short', 'big']) : null, top: rnd() < .55 ? ch.top : rnd.pick(['tunic', 'leather', fam === 'staff' ? 'robe' : 'tunic']), topR: null, legR: R[rnd.pick(['brown', 'darkwood', 'grey', 'black'])], bootR: R.leather, helm: h ? h.helm : 'none', helmR: h && h.helmR ? METAL[h.helmR] || R[h.helmR] : null, capeR: rnd() < .4 ? col() : null }; look.topR = look.top === 'mail' || look.top === 'plate' ? METAL[ch.topR] : col(); if (look.top === 'mail' || look.top === 'plate') { look.tabR = col(); if (rnd() < .5) look.tab2R = col(); }
    const F = FAM[fam], b = { kind: 'bot', team: 0, name, guild: rnd.pick(GUILDS), lvl, fam, tier: t, wItem: I, held: I.held, look, human: 1, x: 0, y: 0, r: 6, spd: 78 + rnd() * 16, st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: rnd() * TAU, walk: 0, mass: 1.5, cd: {}, state: 'think', t: rnd() * 4, chatT: 10 + rnd() * 90, armor: 3 + t * 5, map2: G.world };
    b.maxHp = b.hp = 70 + lvl * 13; b.dmg = I.dmg * (1 + .02 * lvl) * .55; b.crit = .05; const inTown = rnd() < .5; const q = inTown ? townSpot() : grounds(b); b.x = q[0]; b.y = q[1]; b.gr = q[2]; b.state = inTown ? 'town' : 'hunt'; b.t = 8 + rnd() * 40; G.bots.push(b); G.world.actors.push(b);
  }
}
function openSpot(x, y, r) { if (!G.world.nav) buildNav(G.world); for (let i = 0; i < 30; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .8; if (G.world.nav[(Y >> 4) * G.world.w + (X >> 4)]) return [X, Y]; } return [x, y]; }
const townSpot = () => { const q = rnd.pick([[105, 114, 60], [96, 110, 40], [114, 110, 40], [92, 107.6, 24], [101, 107, 26], [105, 121, 40], [93, 117.6, 20]]); return openSpot(q[0] * 16, q[1] * 16, q[2]); };
const grounds = b => { const L = GROUNDS.filter(g => b.lvl >= g[0] && b.lvl <= g[1] + 1), g = rnd.pick(L.length ? L : [GROUNDS[13]]), p = openSpot(g[2] * 16, g[3] * 16, 70); return [p[0], p[1], g]; };
function say(b, t, d = 3.4) { b.say = t; b.sayT = d; }
function updateBot(b, dt) {
  const near = dist(b.x, b.y, G.cam.x, G.cam.y) < 460, here = G.map === (b.map2 || G.world) || b.party; tickStatus(b, dt); if (b.dead) return; b.moving = Math.max(0, (b.moving || 0) - dt); if (b.sayT > 0) b.sayT -= dt; b.rollCd = (b.rollCd || 0) - dt; for (const k in b.cd) b.cd[k] -= dt; if ((b.chatT -= dt) <= 0) { b.chatT = 60 + rnd() * 160; const l = botLine(b.party ? 'party' : b.state === 'hunt' ? 'hunt' : 'town', b); if (near) say(b, l); chat(b.party ? 'party' : 'all', l, b); }
  if (!b.party && !b.act) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * .02 * dt); if (near && here) { knock(b, dt); if (helpless(b)) return; if (b.roll > 0) { b.roll -= dt; G.map.move(b, Math.cos(b.rollA) * 190 * dt, Math.sin(b.rollA) * 190 * dt); return; } updateAct(b, dt); updateAttack(b, dt); if (b.act && b.act.dash) return; if (botFight(b, dt)) return; }
  if (b.party) { const d = dist(b.x, b.y, P.x, P.y); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * (P.combat > 0 ? .008 : .06) * dt); if (d > 380) { b.x = P.x - Math.cos(P.aim) * 16; b.y = P.y - Math.sin(P.aim) * 12; b.path = null; return; } const i = P.party.indexOf(b), a = P.aim + Math.PI + (i - 1) * .8, fx = P.x + Math.cos(a) * 30, fy = P.y + Math.sin(a) * 24; if (d > 44) { steer(b, fx, fy, Math.max(b.spd, P.spd) * (d > 90 ? 1.35 : 1.02) * (P.horse ? 1.6 : 1), dt); b.aim = angLerp(b.aim, Math.atan2(b.vy, b.vx), .2); b.str8 = d > 130 ? (b.str8 || 0) + dt : 0; if (b.str8 > 4) { b.x = P.x; b.y = P.y + 6; b.str8 = 0; } } else b.vx = b.vy = 0; return; }
  b.t -= dt; switch (b.state) {
    case 'travel': if (follow(b, dt, b.spd * (near ? 1 : 1.4))) { b.state = b.next; b.t = 20 + rnd() * 60; } break;
    case 'town': if (b.t <= 0) { if (rnd() < .5) { const q = grounds(b); b.gr = q[2]; if (goTo(b, q[0], q[1])) { b.state = 'travel'; b.next = 'hunt'; } else b.t = 10; } else { const q = townSpot(); if (goTo(b, q[0], q[1])) { b.state = 'travel'; b.next = 'town'; } else b.t = 8; } } else { b.vx = b.vy = 0; if (rnd() < .004) b.aim = rnd() * TAU; if (near && rnd() < .0014) { b.emo = [rnd.pick(['note', 'heart', '...', '!']), 1.6]; } } break;
    case 'hunt': if (b.t <= 0) { if (rnd() < .6) { const q = townSpot(); if (goTo(b, q[0], q[1])) { b.state = 'travel'; b.next = 'town'; } } else { const q = grounds(b); b.gr = q[2]; if (goTo(b, q[0], q[1])) { b.state = 'travel'; b.next = 'hunt'; } } b.t = 12; } else if (!near) { if (rnd() < dt / 260) { const t = clamp(b.tier + (rnd() < .3 ? 1 : 0), 0, 4); chat('loot', `${b.name} found ${ITEMS[rnd.pick(Object.keys(FAM)) + t].name}.`); } } else if (!b.go || dist(b.x, b.y, b.go[0], b.go[1]) < 10 || rnd() < .003) b.go = openSpot(b.x + rnd.range(-70, 70), b.y + rnd.range(-60, 60), 30); else { steer(b, b.go[0], b.go[1], b.spd * .6, dt); b.aim = angLerp(b.aim, Math.atan2(b.vy, b.vx), .12); } break; default: b.state = 'town'; b.t = 3;
  }
}
function botFight(b, dt) {
  for (const z of G.zones) if (z.src && z.src.team === 1 && z.mult && z.dur - z.t < .42 && inZone(z, b, 6)) { const a = z.shape === 'l' ? z.ang + Math.PI / 2 : Math.atan2(b.y - z.y, b.x - z.x) + (rnd() - .5); if (b.rollCd <= 0 && rnd() < .3) { b.rollA = a; b.roll = .28; b.rollCd = 2.4; b.iv = .28; } else steer(b, b.x + Math.cos(a) * 40, b.y + Math.sin(a) * 40, b.spd * 1.2, dt); return true; }
  let T = b.tgt; if (!T || T.dead || !G.map.actors.includes(T) || dist(T.x, T.y, b.x, b.y) > 230) T = b.tgt = null; b.look4 = (b.look4 || 0) - dt; if (b.look4 <= 0) { b.look4 = .3; if (b.party) { T = b.tgt = G.lastFoe && !G.lastFoe.dead && dist(G.lastFoe.x, G.lastFoe.y, P.x, P.y) < 200 ? G.lastFoe : G.map.actors.find(m => m.kind === 'mob' && !m.dead && m.tgt && m.tgt.team === 0 && dist(m.x, m.y, P.x, P.y) < 170) || null; } else if (!T && b.state !== 'town') { const m = nearestFoe(b, 118); if (m && m.lvl < b.lvl + 6 && !(m.boss && b.lvl < m.lvl)) T = b.tgt = m; } }
  if (!T) return false; const F = FAM[b.fam], d = dist(T.x, T.y, b.x, b.y) - T.r, want = F.ranged ? 96 : F.reach * .72; if (b.hp < b.maxHp * .25 && !b.party) { if (rnd() < .01) say(b, botLine('hurtl', b)); steer(b, b.x * 2 - T.x, b.y * 2 - T.y, b.spd * 1.1, dt); return true; }
  if (!(b.atk && b.atk.done)) b.aim = angLerp(b.aim, Math.atan2(T.y - b.y, T.x - b.x), Math.min(1, dt * 12)); if (F.ranged && d < 48) steer(b, b.x * 2 - T.x, b.y * 2 - T.y, b.spd * .9, dt); else if (d > want) steer(b, T.x, T.y, b.spd * 1.1, dt); else { b.str = b.str || (rnd() < .5 ? 1 : -1); if (rnd() < .01) b.str *= -1; const a = Math.atan2(b.y - T.y, b.x - T.x) + b.str * .4; steer(b, T.x + Math.cos(a) * (want + T.r), T.y + Math.sin(a) * (want + T.r) * .9, b.spd * .45, dt); }
  if (d < want + 14) { b.think = (b.think || 0) - dt; if (b.think <= 0 && !b.atk) { if (rnd() < .08 && !special(b, rnd() < .5 ? 'q' : 'r')) startAttack(b); else startAttack(b); b.think = F.dur * 1.2 + rnd() * .35; } } if (T.dead && rnd() < .2) say(b, botLine('win', b)); return true;
}
function updateBench(dt) { for (let i = G.bench.length - 1; i >= 0; i--) { const b = G.bench[i]; if ((b.respawn -= dt) > 0) continue; G.bench.splice(i, 1); b.dead = 0; b.hp = b.maxHp; b.st = {}; b.atk = b.act = b.tgt = b.path = null; b.kx = b.ky = 0; if (b.party) { b.x = P.x + 10; b.y = P.y + 8; G.map.actors.push(b); burst(b.x, b.y, 10, 'soul', 16, 60); } else { const q = openSpot(113 * 16, 123.4 * 16, 24); b.x = q[0]; b.y = q[1]; b.state = 'town'; b.t = 20; G.world.actors.push(b); } } }
const nearBot = r => { let best = null, bd = r; for (const b of G.map.actors) if (b.kind === 'bot') { const d = dist(b.x, b.y, P.x, P.y); if (d < bd) { bd = d; best = b; } } return best; };
function invite(b) { if (b.party) { b.party = 0; P.party = P.party.filter(q => q !== b); b.state = 'town'; b.t = 2; say(b, 'good hunting!'); chat('party', 'good hunting!', b); } else { if (P.party.length >= 3) { hint('Your party is full.'); return; } b.party = 1; b.path = null; P.party.push(b); say(b, botLine('join', b)); chat('party', b.say, b); sfx('quest'); } Bus.emit('party'); }

/* ---- farm animals ---- */
function updateAnimal(a, dt) { a.moving = Math.max(0, (a.moving || 0) - dt); if (a.emo && (a.emo[1] -= dt) <= 0) a.emo = null; if ((a.t -= dt) <= 0) { a.t = 1.5 + rnd() * 4; a.go = rnd() < .5 ? [a.home[0] + rnd.range(-40, 40), a.home[1] + rnd.range(-14, 26)] : null; if (rnd() < .05) sfx({ chicken: 'cluck', cow: 'moo', sheep: 'baa' }[a.type], a.x, a.y, .6); } if (a.go) { if (steer(a, a.go[0], a.go[1], a.type === 'chicken' ? 24 : 14, dt)) a.go = null; if (Math.abs(a.vx) > .1) a.aim = Math.atan2(a.vy, a.vx); } }

/* ---- events that pull people together ---- */
const RAIDS = [['A goblin raid at the east gate!', 134, 110, 'goblin', 'gobarch'], ['Wolves on the west road!', 80, 110, 'wolf', 'wolf'], ['Bandits at the south gate!', 105, 136, 'bandit', 'cutthroat'], ['Slimes are flooding the mill!', 88, 146, 'slime', 'slime'], ['The dead are at the east gate!', 136, 108, 'skeleton', 'skelarch']];
function updateEvents(dt) {
  if (G.map !== G.world) return; const e = G.event; if (!e) { if ((G.eventT -= dt) > 0 || absDay() < 1 || P.sk.vitality.l < 3) return; const L = RAIDS.filter(r => MOBS[r[3]].lvl <= P.lvl + 5), r = rnd.pick(L), ev = G.event = { name: r[0], x: r[1] * 16, y: r[2] * 16, left: 0, t: 170, n: 9, kinds: [r[3], r[4]] }; chat('sys', ev.name + ' Marked on your map.'); bannerText(ev.name, 'World event'); sfx('roar', null, null, .4); for (const b of G.bots.filter(b => !b.party && b.state === 'town').slice(0, 4)) { const q = openSpot(ev.x, ev.y, 50); if (goTo(b, q[0], q[1])) { b.state = 'travel'; b.next = 'hunt'; } later(1 + rnd() * 5, () => chat('all', rnd.pick(['omw', 'on it', 'raid!!', 'grab your pitchforks', 'who left the gate open']), b)); } return; }
  e.t -= dt; const d = dist(P.x, P.y, e.x, e.y); if (!e.on && d < 480) { e.on = 1; for (let i = 0; i < e.n; i++) { const p = openSpot(e.x, e.y, 70), m = spawnMob(e.kinds[i % 3 === 2 ? 1 : 0], p[0], p[1], G.world, { ev: 1, plain: i > 0 }); setMobLevel(m, clamp(P.lvl + rnd.int(-1, 1), 1, 30)); e.left++; if (!i) { m.elite = 1; m.name = 'Raid Leader'; m.maxHp = m.hp = m.hp * 2.6; m.xp *= 3; } } }
  if (e.on && e.left <= 0) { const g = 40 + P.lvl * 24; bannerText('Raid broken', `Hearthmoor thanks you: ${g} gold`); gold(g, P.x, P.y); addXP('vitality', 30 + P.lvl * 14); sfx('level'); G.event = null; G.eventT = 260 + rnd() * 200; } else if (e.t <= 0 && d > 500) { for (const a of G.world.actors.slice()) if (a.ev) G.world.actors.splice(G.world.actors.indexOf(a), 1); chat('sys', 'The raid has moved on.'); G.event = null; G.eventT = 200 + rnd() * 200; }
}
