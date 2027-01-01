'use strict';
/* Minds: monsters, scripted bosses and farm animals. */
G.dt = .016;
function spawnMob(type, x, y, map = G.map, o = {}) {
  const D = MOBS[type], m = Object.assign({ kind: 'mob', team: 1, type, D, name: D.name, x, y, r: D.r, spd: D.spd * (D.boss ? 1 : .92 + rnd() * .16), home: [x, y], st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: rnd() * TAU, walk: rnd() * 4, z: 0, fly: D.fly, mass: D.mass || 1, armor: D.armor || 0, boss: D.boss, state: 'idle', t: rnd() * 2, cd: rnd(), seed: rnd() * 9, tall: D.boss ? 46 : D.r > 11 ? 34 : 22 }, o);
  if (D.look) { m.look = LOOKS[D.looks ? rnd.pick(D.looks) : D.look]; m.human = 1; m.held = D.wep; } setMobLevel(m, Math.max(1, D.lvl + (D.boss ? 0 : rnd.int(-1, 1))));
  if (!D.boss && !o.plain && rnd() < .035) { m.elite = 1; m.name = rnd.pick(['Grim', 'Savage', 'Ancient', 'Rabid', 'Cursed']) + ' ' + D.name; m.maxHp = m.hp = Math.round(m.hp * 2.4); m.dmg *= 1.35; m.xp *= 3; m.mass *= 1.4; m.tall += 4; }
  map.actors.push(m); return m;
}
function setMobLevel(m, l) { const D = m.D; m.lvl = l; m.maxHp = m.hp = Math.round(mobHP(l) * (D.hpM || 1)); m.dmg = mobDmg(l) * (D.dM || 1); m.xp = mobXP(l) * (D.boss ? 11 : (D.hpM || 1) > 2 ? 2 : (D.hpM || 1) > 1.4 ? 1.4 : 1); }

/* ---- keep the wilds populated near the camera ---- */
function updateSpawns(dt) {
  const W = G.map; if (W !== G.world) return; const cx = G.cam.x, cy = G.cam.y, now = G.clock;
  for (const s of W.spawns) {
    const d = landOf(cx, cy) === 'home' ? 1e9 : dist(s.x, s.y, cx, cy) - s.rad; s.back = s.back || [];
    if (d > 760) { if (s.live.length) { for (const m of s.live) { const i = W.actors.indexOf(m); if (i >= 0) W.actors.splice(i, 1); } s.live.length = 0; } s.seen = 0; continue; }
    if (d > 560) continue; s.back = s.back.filter(t => t > now); const want = s.n - s.back.length; if (s.live.length >= want) { s.seen = 1; continue; }
    for (let k = s.live.length; k < want; k++) for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = s.boss ? 0 : Math.sqrt(rnd()) * s.rad, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r * .8; if (s.seen && dist(x, y, cx, cy) < 300) continue; if (!s.boss && (W.hits(x, y, 7) || calm(x, y) || W.region(x, y) === 'town')) continue; const m = spawnMob(s.t, x, y, W); m.sp = s; s.live.push(m); if (s.boss && s.seen) chat('sys', `${m.name} stirs again.`); break; } s.seen = 1;
  }
  /* the dead walk the meadows after dark */
  if (G.time > 20.5 * 60 && (G.nightT = (G.nightT || 0) - dt) <= 0) { G.nightT = 9 + rnd() * 8; const r = W.region(P.x, P.y); if (['meadow', 'coast', 'hills', 'forest'].includes(r) && !calm(P.x, P.y) && W.actors.filter(a => a.night).length < 5) for (let i = 0; i < 10; i++) { const a = rnd() * TAU, x = P.x + Math.cos(a) * 230, y = P.y + Math.sin(a) * 170; if (W.hits(x, y, 7) || W.region(x, y) === 'town' || calm(x, y)) continue; const m = spawnMob(rnd() < .7 ? 'skeleton' : 'bat', x, y, W, { night: 1 }); setMobLevel(m, clamp(P.lvl + rnd.int(-1, 2), 2, 30)); burst(x, y, 2, 'dust', 14, 70, { up: 120 }); break; } }
  if (G.time < 20 * 60) for (const a of W.actors.slice()) if (a.night) { burst(a.x, a.y, 8, 'soul', 14, 40, { grav: -30 }); W.actors.splice(W.actors.indexOf(a), 1); }
}

/* ---- movement ---- */
function steer(m, x, y, sp, dt) {
  const d = dist(m.x, m.y, x, y); if (d < 1.5) { m.vx = m.vy = 0; return true; } let a = Math.atan2(y - m.y, x - m.x); if (m.side > 0) { m.side -= dt; a += m.sideA; } const v = sp * slowK(m) * dt, ox = m.x, oy = m.y; m.vx = Math.cos(a); m.vy = Math.sin(a); G.map.move(m, m.vx * v, m.vy * v);
  if (dist(ox, oy, m.x, m.y) < v * .35) { m.stuck = (m.stuck || 0) + dt; if (m.stuck > .18) { m.side = .4 + rnd() * .4; m.sideA = (rnd() < .5 ? -1 : 1) * (1 + rnd() * .7); m.stuck = 0; } } else m.stuck = 0; m.walk += v / (m.human ? 5.4 : 6) * (m.D && m.D.boss ? .7 : 1); m.moving = .12; return false;
}
function separate(L, dt) { for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.team === 2 || a.act && a.act.dash) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.team === 2 || Math.abs(a.x - b.x) > 40 || Math.abs(a.y - b.y) > 40) continue; const q = (a.r + b.r) * .78, dx = b.x - a.x, dy = (b.y - a.y) * 1.2, d = Math.hypot(dx, dy); if (d >= q || (a === P && P.roll > 0) || (b === P && P.roll > 0) || (a.team === 0 && b.team === 0)) continue; const ux = d ? dx / d : 1, uy = d ? dy / d : 0, p = (q - d) * Math.min(1, dt * 12), ma = a.mass || 1.5, mb = b.mass || 1.5; G.map.move(a, -ux * p * mb / (ma + mb), -uy * p * mb / (ma + mb)); G.map.move(b, ux * p * ma / (ma + mb), uy * p * ma / (ma + mb)); } } }

/* ---- monsters ---- */
function findTarget(m, r) { let best = null, bd = r; for (const a of G.map.actors) if (a.team === 0 && !a.dead) { const d = dist(a.x, a.y, m.x, m.y); if (d < bd && (m.fly || G.map.clearLine(m.x, m.y, a.x, a.y))) { bd = d; best = a; } } return best; }
function updateMob(m, dt) {
  tickStatus(m, dt); if (m.dead) return; knock(m, dt); m.moving = Math.max(0, (m.moving || 0) - dt); if (helpless(m)) return; m.cd -= dt * (m.st.chill > 0 ? .6 : 1); const D = m.D, A = D.atk; if (m.act) { updateAct(m, dt); return; } if (m.atk) { updateAttack(m, dt); if (m.atk && m.human) return; }
  if (m.fly) m.z = D.boss ? 8 + Math.sin(G.clock * 3 + m.seed) * 4 : 9 + Math.sin(G.clock * 4 + m.seed) * 3; let T = m.tgt; const hd = dist(m.x, m.y, m.home[0], m.home[1]); if (T && (T.dead || !G.map.actors.includes(T))) T = m.tgt = null;
  if (D.boss) return bossMind(m, dt);
  const leash = m.night || m.thief ? 1e9 : G.map.floor ? 520 : 330;
  switch (m.state) {
    case 'idle': m.t -= dt; m.look4 = (m.look4 || 0) - dt; if (m.look4 <= 0) { m.look4 = .25; const n = findTarget(m, (D.aggro || 90) * (G.time > 20 * 60 ? 1.2 : 1) * (m.night ? 3 : 1)); if (n) { m.tgt = n; m.state = 'chase'; m.emo = ['!', .6]; packAlert(m, n); if (m.type === 'wolf' && rnd() < .3) sfx('howl', m.x, m.y, .5); else beastSay(m, 'see'); break; } } if (m.t <= 0) { m.t = 1 + rnd() * 3; m.go = rnd() < .6 ? [m.home[0] + rnd.range(-46, 46), m.home[1] + rnd.range(-34, 34)] : null; } if (m.go) { if (steer(m, m.go[0], m.go[1], m.spd * .38, dt)) m.go = null; m.aim = Math.atan2(m.vy, m.vx) || m.aim; } break;
    case 'home': if (steer(m, m.home[0], m.home[1], m.spd * 1.2, dt) || hd < 20) { m.state = 'idle'; } m.aim = Math.atan2(m.vy, m.vx); m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .3 * dt); break;
    case 'chase': {
      if (!T) { m.state = 'home'; break; } const d = dist(T.x, T.y, m.x, m.y) - T.r; if (hd > leash || d > (D.aggro || 90) * 3 + 60) { m.tgt = null; m.state = 'home'; break; } m.aim = angLerp(m.aim, Math.atan2(T.y - m.y, T.x - m.x), Math.min(1, dt * 9)); const rg = A.rng * (m.elite ? 1.1 : 1), ranged = A.t === 'shoot' || A.t === 'rain';
      if (d < rg && m.cd <= 0 && (A.t === 'slam' || m.fly || G.map.clearLine(m.x, m.y, T.x, T.y))) { m.state = 'wind'; m.t = A.wind * (m.elite ? .85 : 1); m.lock = null; cast(m, 'wind', T.x, T.y); break; }
      if (ranged) { if (d < rg * .45) { steer(m, m.x * 2 - T.x, m.y * 2 - T.y, m.spd * .8, dt); } else if (d > rg * .85) steer(m, T.x, T.y, m.spd, dt); else { m.str = m.str || (rnd() < .5 ? 1 : -1); if (rnd() < .01) m.str *= -1; const a = Math.atan2(m.y - T.y, m.x - T.x) + m.str * .5; steer(m, T.x + Math.cos(a) * d, T.y + Math.sin(a) * d, m.spd * .5, dt); } }
      else if (m.cd > 0 && d < rg * 1.1) { m.str = m.str || (rnd() < .5 ? 1 : -1); const a = Math.atan2(m.y - T.y, m.x - T.x) + m.str * .7; steer(m, T.x + Math.cos(a) * (rg + 10), T.y + Math.sin(a) * (rg + 6), m.spd * .5, dt); } else steer(m, T.x, T.y, m.spd * (d > 100 ? 1.12 : 1), dt); break;
    }
    case 'wind': m.t -= dt; if (T && m.t > A.wind * .3 && A.t !== 'charge') m.aim = angLerp(m.aim, Math.atan2(T.y - m.y, T.x - m.x), Math.min(1, dt * 7)); if (m.t <= 0) { m.state = 'chase'; m.cd = A.cd * (.85 + rnd() * .4); const q = T || { x: m.x + Math.cos(m.aim) * 60, y: m.y + Math.sin(m.aim) * 60 }; cast(m, 'loose', m.aim, q.x, q.y); } break;
  }
}
function windUp(m, A, T) {
  m.windT = A.wind; const a = Math.atan2(T.y - m.y, T.x - m.x); if (A.t === 'slam') { m.aim = a; const x = m.x + Math.cos(a) * m.r * 1.1, y = m.y + Math.sin(a) * m.r; m.lock = [x, y]; zone({ shape: 'c', x, y, r: A.rad, dur: A.wind, src: m, mult: 1, eff: A.eff, fx: A.eff === 'chill' ? 'ice' : A.eff === 'burn' ? 'fire' : 'slam', kb: 200 }); }
  if (A.t === 'charge') { m.aim = a; zone({ shape: 'l', x: m.x, y: m.y, ang: a, len: 118, w: m.r * 2, dur: A.wind, src: m }); } if (A.t === 'rain') { for (let i = 0; i < 3; i++) zone({ shape: 'c', x: T.x + (i ? rnd.range(-40, 40) : 0), y: T.y + (i ? rnd.range(-32, 32) : 0), r: A.rad, dur: A.wind + .25 + i * .22, src: m, mult: 1, eff: A.eff, fx: 'meteor', free: 1, fall: 'fire', kb: 80 }); }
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
  const hd = dist(m.x, m.y, m.home[0], m.home[1]); if (!m.tgt || (hd > 420 && !G.map.floor)) { m.co = null; m.met = 0; m.phase = 0; m.enr = m.fast = 1; m.an = null; if (hd > 24) { steer(m, m.home[0], m.home[1], m.spd * 1.6, dt); m.aim = Math.atan2(m.vy, m.vx); } m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .15 * dt); return; }
  if (!m.co) m.co = SCRIPT[m.D.script](m); if ((m.wait = (m.wait || 0) - dt) > 0) { if (m.track) m.aim = angLerp(m.aim, Math.atan2(m.tgt.y - m.y, m.tgt.x - m.x), Math.min(1, dt * 5)); return; } const r = m.co.next(); m.wait = typeof r.value === 'number' ? r.value * (m.fast || 1) : 0; if (r.done) m.co = null;
}
const toT = m => Math.atan2(m.tgt.y - m.y, m.tgt.x - m.x), dT = m => dist(m.x, m.y, m.tgt.x, m.tgt.y);
function* hunt(m, time, range, k = 1) { let t = 0; while (t < time && m.tgt) { m.aim = angLerp(m.aim, toT(m), .16); if (dT(m) < range) return; steer(m, m.tgt.x, m.tgt.y, m.spd * k, G.dt); t += G.dt; yield; } }
function* windC(m, r, dur, mult, o = {}) { m.an = 'wind'; m.aim = toT(m); const f = o.at ? 0 : m.r * .9; zone({ shape: 'c', x: (o.at ? o.at[0] : m.x) + Math.cos(m.aim) * f, y: (o.at ? o.at[1] : m.y) + Math.sin(m.aim) * f, r, dur, src: m, mult, eff: o.eff, fx: o.fx || 'slam', kb: o.kb || 260, stun: o.stun }); poseHuman(m, 'swing', dur); yield dur; m.an = 'hit'; yield .22; m.an = null; }
const poseHuman = (m, kind, wind) => { if (m.human) cast(m, 'pose', kind, wind, m.aim); };
const poseNow = (m, kind, wind, aim) => { m.aim = aim; m.atk = { fam: m.held.type, t: 0, dur: wind + .3, hitU: wind / (wind + .3), ang: m.aim, dir: (m.sw = -(m.sw || 1)), arc: 2.4, kind, fn: () => { } }; };
function* chargeAt(m, len, wind, mult, o = {}) { m.an = 'wind'; const a = m.aim = toT(m) + (o.off || 0); zone({ shape: 'l', x: m.x, y: m.y, ang: a, len, w: m.r * 2 + 6, dur: wind, src: m }); poseHuman(m, 'thrust', wind); yield wind; m.an = 'run'; sfx('heavy', m.x, m.y); cast(m, 'dash', a, len, len / (o.spd || 330), { mult, r: m.r + 6, kb: 330, eff: o.eff, col: o.col || '#d7c4a0' }); while (m.act) yield; shake(3, m.x, m.y); m.an = null; }
function* leapAt(m, r, dur, mult, o = {}) { const x = m.tgt.x, y = m.tgt.y; m.aim = toT(m); m.an = 'wind'; yield .35; zone({ shape: 'c', x, y, r, dur, src: m, free: 1 }); let tx = x, ty = y; if (G.map.hits(tx, ty, m.r * .6, m.fly)) { tx = m.x; ty = m.y; } cast(m, 'leap', tx, ty, dur, r, mult, Object.assign({ h: 60, kb: 280 }, o)); while (m.act) yield; m.an = null; }
const ringNow = (m, n, spr, spd, o = {}) => { for (let i = 0; i < n; i++) shoot(m, (o.off0 || 0) + i / n * TAU, Object.assign({ spr, spd, rng: 260, mult: .75, off: m.r }, o)); sfx(spr === 'fire' ? 'fire' : 'magic', m.x, m.y); };
const fanNow = (m, a, n, arc, spr, spd, o = {}) => { for (let i = 0; i < n; i++) shoot(m, a + (n > 1 ? (i / (n - 1) - .5) * arc : 0), Object.assign({ spr, spd, rng: 280, mult: .8, off: m.r }, o)); sfx(spr === 'fire' ? 'fire' : spr === 'rockp' ? 'heavy' : 'magic', m.x, m.y); };
const rainOn = (m, n, r, o = {}) => { for (let i = 0; i < n; i++) later(i * (o.gap || .18), () => { if (m.dead || !m.tgt) return; const T = m.tgt, s = o.spread ?? 60; zone({ shape: 'c', x: T.x + (i % 3 ? rnd.range(-s, s) : (T.vx || 0) * 24), y: T.y + (i % 3 ? rnd.range(-s, s) * .8 : (T.vy || 0) * 24), r, dur: o.dur || .85, src: m, mult: o.mult || .9, eff: o.eff, fx: o.fx || 'meteor', free: 1, fall: o.fall, kb: 90 }); }); };
const lineNow = (m, a, n, r, o = {}) => { for (let i = 0; i < n; i++) { const d = m.r + 12 + i * r * 1.5; zone({ shape: 'c', x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d * .95, r, dur: (o.dur || .5) + i * .09, src: m, mult: o.mult || 1, eff: o.eff, fx: o.fx || 'slam', free: 1, kb: 120 }); } };
const breathNow = (m, a, n, s) => { for (let i = 0; i < n; i++) later(i * .055, () => { if (m.dead) return; const w = a + s * (i / n - .5) * 1.5; shoot(m, w, { spr: 'fire', spd: 215, rng: 240, eff: 'burn', trail: 'fire', mult: .5, off: m.r + 16, r: 6 }); shoot(m, w + .1, { spr: 'fire', spd: 180, rng: 200, eff: 'burn', trail: 'fire', mult: .5, off: m.r + 12, r: 6 }); if (i % 3 === 0) sfx('fire', m.x, m.y); }); };
/* Every attack goes through cast, by name. */
const MOVE = { wind: (m, x, y) => windUp(m, m.D.atk, { x, y }), loose: (m, a, x, y) => { m.aim = a; unleash(m, m.D.atk, { x, y }); }, pose: poseNow, ring: ringNow, fan: fanNow, line: lineNow, breath: breathNow, dash: (m, a, l, d, o) => dashMove(m, a, l, d, o), leap: (m, x, y, d, r, k, o) => leapMove(m, x, y, d, r, k, o), hurl: (m, a, o) => { shoot(m, a, o); sfx('heavy', m.x, m.y); }, cry: (m, t) => { if (dist(m.x, m.y, P.x, P.y) < 420) bannerText('', t, m); } };
const cast = (m, k, ...a) => MOVE[k](m, ...a);
const ringShot = (m, ...a) => cast(m, 'ring', ...a), fanShot = (m, ...a) => cast(m, 'fan', toT(m), ...a), lineOf = (m, ...a) => cast(m, 'line', ...a), cry = (m, t) => cast(m, 'cry', t);
const summon = (m, type, n, lv) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(), x = m.x + Math.cos(a) * (m.r + 26), y = m.y + Math.sin(a) * (m.r + 20); if (G.map.hits(x, y, 6)) continue; const q = spawnMob(type, x, y, G.map, { plain: 1 }); setMobLevel(q, lv || Math.max(1, m.lvl - 4)); q.tgt = m.tgt; q.state = 'chase'; q.home = m.home; q.add = 1; q.cd = 1; burst(x, y, 4, 'dust', 16, 80, { up: 130 }); } sfx('roar', m.x, m.y, .7); };
const below = (m, f, k) => { if (m.hp < m.maxHp * f && (m.phase || 0) < k) { m.phase = k; return true; } return false; };
const adds = m => G.map.actors.filter(a => a.add && !a.dead).length;
const SCRIPT = {
  *mossback(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { m.an = 'wind'; cry(m, 'The ground shakes'); yield .5; summon(m, 'boar', 3, 4); m.enr = 1.2; m.an = null; yield .4; }
      const d = dT(m), n = m.phase ? 3 : 1; if (d > 60 || rnd() < .4) { for (let i = 0; i < n; i++) { yield* chargeAt(m, 190, i ? .45 : .8, 1.3); yield .15; } m.an = null; yield 1.3; } else { yield* windC(m, 54, .75, 1.2); if (m.phase) { for (let i = 0; i < 3; i++) lineOf(m, toT(m) + (i - 1) * .6, 5, 14, { mult: .8, dur: .3 }); } yield .7; } yield* hunt(m, 1.2, 40);
    }
  },
  *silkmother(m) {
    while (m.tgt) {
      if (below(m, .66, 1) || below(m, .33, 2)) { m.an = 'wind'; cry(m, 'The brood wakes'); yield .4; summon(m, 'spider', 3 + m.phase, 6); m.an = null; m.fast = .85; }
      const q = rnd(); if (q < .35) { m.an = 'wind'; yield .4; fanShot(m, m.phase ? 7 : 5, 1.3, 'web', 150, { eff: 'slow', mult: .5, r: 6 }); m.an = null; yield .5; } else if (q < .65) { yield* leapAt(m, 46, .6, 1.4, { eff: 'poison' }); if (m.phase) ringShot(m, 10, 'hex', 90, { eff: 'poison', trail: 'goo', mult: .5 }); yield .7; } else { for (let i = 0; i < 2 + (m.phase || 0); i++) { yield* hunt(m, .7, 50, 1.4); yield* chargeAt(m, 74, .38, 1, { eff: 'poison', spd: 300 }); } yield .7; } yield* hunt(m, 1.1, 66);
    }
  },
  *grummok(m) {
    while (m.tgt) {
      if (below(m, .55, 1)) { cry(m, '"OVERTIME!"'); summon(m, 'goblin', 3, 8); m.enr = 1.15; yield .8; } if (below(m, .25, 2)) { cry(m, '"DOUBLE OVERTIME!"'); m.fast = .75; m.spd *= 1.2; yield .4; }
      const q = rnd(); if (dT(m) > 90 && q < .55) { m.an = 'wind'; m.track = 1; yield .5; m.track = 0; fanShot(m, m.phase ? 5 : 3, .7, 'rockp', 200, { mult: .9, r: 7, spin: 6, kb: 160 }); m.an = 'hit'; yield .3; m.an = null; } else if (q < .75) { yield* windC(m, 50, .7, 1.3); lineOf(m, m.aim, 6, 18, { dur: .1 }); if (m.phase) { lineOf(m, m.aim + .5, 6, 18, { dur: .1 }); lineOf(m, m.aim - .5, 6, 18, { dur: .1 }); } yield .8; } else { for (let i = 0; i < 3; i++) { yield* windC(m, 40, .42, .9); yield* hunt(m, .3, 30, 1.5); } yield 1; } yield* hunt(m, 1.3, 46);
    }
  },
  *sirhollow(m) {
    while (m.tgt) {
      if (below(m, .6, 1)) { cry(m, '"I am not too late."'); summon(m, 'skeleton', 3, 11); yield .6; } if (below(m, .3, 2)) { cry(m, '"I AM NOT TOO LATE!"'); m.fast = .7; m.enr = 1.2; ringShot(m, 18, 'soul', 110, { trail: 'ice' }); yield .5; }
      const q = rnd(); if (q < .38) { for (let i = 0; i < 3; i++) { yield* hunt(m, .5, 44, 1.6); m.aim = toT(m); const a = m.aim, w = i === 2 ? .5 : .34; zone({ shape: 's', x: m.x, y: m.y, ang: a, r: 62, arc: 2.2, dur: w, src: m, mult: i === 2 ? 1.4 : .9, fx: i % 2 ? 'cutA' : 'cutB', kb: 160 }); poseHuman(m, 'swing', w); yield w + .1; sfx('heavy', m.x, m.y); } yield .8; }
      else if (q < .62) { yield* chargeAt(m, 180, .6, 1.4, { spd: 420, col: '#b5e6ee' }); if (m.phase) { yield* chargeAt(m, 180, .35, 1.2, { spd: 420, col: '#b5e6ee' }); } yield .7; } else if (q < .85) { m.an = 'wind'; poseHuman(m, 'cast', .6); yield .6; const o = rnd() * TAU; for (let k = 0; k < (m.phase ? 3 : 2); k++) { ringShot(m, 12, 'soul', 100, { trail: 'ice', off0: o + k * .26 }); yield .45; } yield .5; } else { burst(m.x, m.y, 14, 'ink', 30, 90); sfx('warp', m.x, m.y); const T = m.tgt, a = rnd() * TAU, x = T.x + Math.cos(a) * 52, y = T.y + Math.sin(a) * 42; if (!G.map.hits(x, y, 8)) { m.x = x; m.y = y; } burst(m.x, m.y, 14, 'soul', 30, 90); yield* windC(m, 52, .5, 1.3); yield .5; } yield* hunt(m, 1, 50);
    }
  },
  *oldroot(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { cry(m, 'The forest leans in'); summon(m, 'spider', 4, 9); m.enr = 1.15; yield .6; }
      const q = rnd(); if (q < .45) { m.an = 'wind'; yield .35; rainOn(m, m.phase ? 9 : 6, 20, { fx: 'root', dur: .75, gap: .2, mult: 1 }); m.an = 'hit'; yield 1.3; m.an = null; yield .4; } else if (q < .7) { yield* windC(m, 60, .85, 1.4, { stun: .5 }); for (let i = 0; i < (m.phase ? 5 : 3); i++) lineOf(m, m.aim + i / (m.phase ? 5 : 3) * TAU, 5, 16, { fx: 'root', dur: .15 }); yield 1; } else { m.an = 'wind'; yield .5; ringShot(m, m.phase ? 20 : 14, 'knife', 130, { mult: .7 }); m.an = null; if (m.hp < m.maxHp * .7) { m.hp += m.maxHp * .02; burst(m.x, m.y, 30, 'heal', 16, 60, { grav: -40 }); } yield .8; } yield* hunt(m, 1.6, 56);
    }
  },
  *jarl(m) {
    while (m.tgt) {
      if (below(m, .65, 1)) { cry(m, '"A tenth of everything!"'); summon(m, 'raider', 2, 18); yield .7; } if (below(m, .3, 2)) { cry(m, '"ALL of everything!"'); m.fast = .72; m.enr = 1.25; yield .4; }
      const q = rnd(); if (q < .3) { m.aim = toT(m); poseHuman(m, 'swing', .4); yield .4; for (let i = 0; i < (m.phase ? 3 : 1); i++) cast(m, 'hurl', m.aim + (i - (m.phase ? 1 : 0)) * .35, { spr: 'hammer', spd: 230, life: 1.5, back: 1, mult: 1.1, r: 12, spin: 18, eff: 'chill', kb: 180 }); sfx('heavy', m.x, m.y); yield 1.2; } else if (q < .55) { m.an = 'wind'; poseHuman(m, 'swing', .5); yield .5; const a = toT(m); for (let i = -1; i <= 1; i++) lineOf(m, a + i * .4, 7, 16, { fx: 'spike', eff: 'chill', dur: .2 }); yield 1; } else if (q < .78) { yield* leapAt(m, 56, .65, 1.6, { eff: 'freeze' }); ringShot(m, 12, 'orb', 120, { trail: 'ice', eff: 'chill' }); yield .9; } else { for (let i = 0; i < 3; i++) { yield* hunt(m, .5, 46, 1.6); const a = m.aim = toT(m); zone({ shape: 's', x: m.x, y: m.y, ang: a, r: 66, arc: 2.5, dur: .4, src: m, mult: 1.1, eff: 'chill', fx: i % 2 ? 'cutA' : 'cutB' }); poseHuman(m, 'swing', .4); yield .5; } yield .7; } yield* hunt(m, 1, 52);
    }
  },
  *icegolem(m) {
    while (m.tgt) {
      if (below(m, .5, 1)) { cry(m, 'The cold remembers'); rainOn(m, 12, 20, { fx: 'spike', eff: 'chill', spread: 120, gap: .1 }); m.fast = .8; yield 1.2; }
      const q = rnd(); if (q < .4) { yield* windC(m, 64, .85, 1.4, { eff: 'chill', fx: 'ice' }); ringShot(m, 12, 'orb', 110, { trail: 'ice', eff: 'chill' }); yield .9; } else if (q < .75) { m.an = 'wind'; yield .5; const a = toT(m); for (let i = -1; i <= 1; i++) lineOf(m, a + i * .45, 7, 17, { fx: 'spike', eff: 'chill', dur: .15 }); m.an = 'hit'; yield .4; m.an = null; yield .8; } else { rainOn(m, m.phase ? 9 : 6, 22, { fx: 'spike', eff: 'chill' }); yield 1.6; } yield* hunt(m, 1.5, 54);
    }
  },
  *cinderking(m) {
    while (m.tgt) {
      if (below(m, .6, 1)) { cry(m, '"Kneel, and burn."'); summon(m, 'imp', 4, 20); yield .5; } if (below(m, .3, 2)) { m.fast = .7; m.enr = 1.2; cry(m, 'The dark catches fire'); rainOn(m, 14, 24, { eff: 'burn', fall: 'fire', spread: 140, gap: .1 }); yield 1; }
      const q = rnd(); if (q < .4) { for (let i = 0; i < (m.phase ? 4 : 3); i++) { m.an = 'wind'; yield .22; m.aim = toT(m); fanShot(m, 5, .9, 'fire', 185, { eff: 'burn', trail: 'fire', mult: .7 }); m.an = 'hit'; yield .3; } m.an = null; yield .6; } else if (q < .62) { burst(m.x, m.y, 14, 'fire', 34, 120, { grav: -30 }); sfx('warp', m.x, m.y); const a = rnd() * TAU, x = m.tgt.x + Math.cos(a) * 90, y = m.tgt.y + Math.sin(a) * 70; if (!G.map.hits(x, y, 10, true)) { m.x = x; m.y = y; } burst(m.x, m.y, 14, 'fire', 34, 120, { grav: -30 }); yield .25; ringShot(m, 16, 'fire', 120, { eff: 'burn', trail: 'fire' }); yield .7; } else if (q < .85) { rainOn(m, 8, 24, { eff: 'burn', fall: 'fire' }); yield 1.4; } else { yield* chargeAt(m, 200, .5, 1.3, { eff: 'burn', col: '#fbc13c', spd: 400 }); yield .5; } yield* hunt(m, .9, 100);
    }
  },
  *ashwyrm(m) {
    while (m.tgt) {
      if (below(m, .7, 1)) { cry(m, 'Vharoth takes a breath'); summon(m, 'imp', 4, 22); yield .8; } if (below(m, .35, 2)) { cry(m, 'The sky is falling'); m.fast = .72; m.enr = 1.2; rainOn(m, 22, 28, { eff: 'burn', fall: 'fire', spread: 170, gap: .1 }); yield 1.4; }
      const q = rnd(), d = dT(m); if (q < .4) { m.an = 'wind'; m.track = 1; yield .7; m.track = 0; const a = toT(m), n = m.phase ? 22 : 16, s = rnd() < .5 ? 1 : -1; m.an = 'hit'; cast(m, 'breath', a, n, s); yield n * .055; m.an = null; yield .8; } else if (q < .6 && d < 110) { m.an = 'wind'; zone({ shape: 'c', x: m.x, y: m.y, r: 92, dur: .9, src: m, mult: 1.3, kb: 420, fx: 'slam' }); yield 1; m.an = null; yield .6; } else if (q < .82) { m.an = 'wind'; yield .3; rainOn(m, m.phase ? 13 : 9, 27, { eff: 'burn', fall: 'fire', spread: 90 }); yield 1.7; m.an = null; } else { ringShot(m, 20, 'fire', 120, { eff: 'burn', trail: 'fire', mult: .6 }); yield .5; if (m.phase) ringShot(m, 20, 'fire', 120, { eff: 'burn', trail: 'fire', mult: .6, off0: .16 }); yield .8; } yield* hunt(m, 1.4, 90);
    }
  }
};

/* an empty spot near a point in the valley */
function openSpot(x, y, r) { const W = G.world; for (let i = 0; i < 30; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .8; if (!W.hits(X, Y, 6)) return [X, Y]; } return [x, y]; }

/* ---- farm animals ---- */
function updateAnimal(a, dt) { a.moving = Math.max(0, (a.moving || 0) - dt); if (a.emo && (a.emo[1] -= dt) <= 0) a.emo = null; if ((a.t -= dt) <= 0) { a.t = 1.5 + rnd() * 4; a.go = rnd() < .5 ? [a.home[0] + rnd.range(-40, 40), a.home[1] + rnd.range(-14, 26)] : null; if (rnd() < .05) sfx({ chicken: 'cluck', cow: 'moo', sheep: 'baa' }[a.type], a.x, a.y, .6); } if (a.go) { if (steer(a, a.go[0], a.go[1], a.type === 'chicken' ? 24 : 14, dt)) a.go = null; if (Math.abs(a.vx) > .1) a.aim = Math.atan2(a.vy, a.vx); } }
