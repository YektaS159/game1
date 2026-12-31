'use strict';
/* Fighting: swings, special moves, projectiles, telegraphed zones, status effects, damage and death. */
const SQ = .8; /* ground circles are drawn and tested slightly squashed */
const hostile = (a, b) => a !== b && !b.dead && a.team !== b.team && a.team < 2 && b.team < 2;
function eachFoe(src, x, y, r, fn) { const L = G.map.actors; for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (b && hostile(src, b) && Math.hypot(b.x - x, (b.y - y) / SQ) < r + b.r * .8) fn(b); } }
const nearestFoe = (a, r, x = a.x, y = a.y, skip) => { let best = null, bd = r; for (const b of G.map.actors) if (hostile(a, b) && !(skip && skip.has(b))) { const d = dist(b.x, b.y, x, y) - b.r; if (d < bd) { bd = d; best = b; } } return best; };

/* ---- weapon numbers for whoever is swinging ---- */
const famOf = a => a === P ? (P.wep ? ITEMS[P.wep.id].fam : null) : a.fam;
/* out of your depth, with the wrong thing in your hands. A trident is the right thing */
const adrift = a => swims(a) && !(FAM[famOf(a)] || {}).wet;
const wItem = a => a === P ? IT(P.wep) : a.wItem;
function power(a) {
  if (a.kind === 'mob') return a.dmg * (a.enr || 1); if (a !== P) return a.dmg;
  const s = P.wep, F = FAM[ITEMS[s.id].fam]; return wepDmg(s) * (1 + .03 * (P.sk[F.skill].l - 1)) * (1 + buffSum('atk')) * (P.lowLvl ? .6 : 1);
}
const hasteOf = a => 1 + (a.rage > 0 ? .45 : 0) + (a === P ? affSum('haste') : 0);
function weaponEffects(a, o) {
  if (a !== P) return o; const I = IT(P.wep) || {}; if (I.eff) o.eff = o.eff || I.eff; if (I.stun) o.stun = Math.max(o.stun || 0, I.stun); let l = (I.leech || 0) + affSum('leech') + buffSum('leech') + (P.rage > 0 ? 3 : 0); if (l) o.leech = l;
  if (affSum('burn') || buffSum('burn')) o.eff2 = 'burn'; else if (affSum('poison')) o.eff2 = 'poison'; else if (affSum('chill') || buffSum('chill')) o.eff2 = 'chill'; return o;
}
function hit(a, b, mult, o = {}) {
  if (a.kind === 'peer' || (a.puppet && (a.kind === 'bot' || (b !== P && !b.party)))) return false; /* other people's blows are counted on their own screen */
  let d = power(a) * mult * (.9 + rnd() * .2), c = false; const F = FAM[famOf(a)]; const cc = a.kind === 'mob' ? 0 : (a.crit || .05) + (F && F.crit || 0) + (o.cc || 0) + (b.st && (b.st.freeze > 0 || b.st.stun > 0) ? .15 : 0);
  if (a === P) { if (b.D && b.D.undead) d *= 1 + buffSum('undead') + (P.trick === 'lantern' ? .2 : 0); if (styled('kills')) d *= 1.05; if (b.boss && styled('beasts')) d *= 1.08; } if (o.crit || rnd() < cc) { d *= 1.85; c = true; } const ok = hurt(b, d, a, weaponEffects(a, Object.assign({}, o, { crit: c }))); if (ok && a.D && a.D.bite) a.D.bite(a, b); return ok;
}
const bloodOf = b => b === P || b.kind === 'bot' ? 'blood' : b.bl || b.D && b.D.blood || ({ slime: 'goo', ooze: 'goo', skeleton: 'bone', skelarch: 'bone', skelguard: 'bone', ghost: 'soul', hollow: 'soul', sirhollow: 'soul', golem: 'stone', icegolem: 'ice', imp: 'fire', cinderking: 'fire', oldroot: 'leaf', silkmother: 'goo', ashwyrm: 'fire', strawking: 'straw', strawman: 'straw', strawdoll: 'straw' }[b.type] || 'blood');
function hurt(b, d, a, o = {}) {
  if (b === P && P.roll > 0 && G.bout && a && a.team === 1 && !o.dot) rolled();
  if (b.dead || b.iv > 0 || b.busy || b.team === 2 || b.kind === 'peer' || (b.puppet && (b.kind === 'bot' || (a !== P && !(a && a.party))))) return false; if (b === P && a && !o.dot) { if (petBlock(a)) return false; if (a.kind === 'mob') { Pet.by = a; Pet.byT = 0; } } const raw = d; if (b === P && G.fish) G.fish = null;
  const ar = b === P ? P.def : (b.armor || 0); d *= 30 / (30 + ar * 1.2); if (b.D && b.D.straw) { if (o.eff === 'burn' || o.eff2 === 'burn' || (o.dot && b.st.burn > 0)) d *= 1.6; if (b.guise && !o.dot) b.found = 1; } if (b.weakT > G.clock) d *= 1.5; if (b.D && b.D.guard) { const k = b.D.guard(b, a, o); if (!k) { b.sq = .06; if (a === P && !(b.nopeT > G.clock)) { b.nopeT = G.clock + 1; floatText(b.x, b.y - 60, b.D.nope || 'No effect', '#dfe6ee', 1); sfx('clang', b.x, b.y, .4); } return false; } d *= k; } if (b === P && G.map.region(P.x, P.y) === 'town') d *= .5; d = Math.max(1, Math.round(d)); b.hp -= d; if (a && a.thief && b === P) b.hp = Math.max(6, b.hp); b.flash = .11; b.barT = 4; if (b.D && b.D.struck) b.D.struck(b, d); if (b === P && G.bout && a && !o.dot) boutHurt(a);
  const ang = o.ang ?? (a ? Math.atan2(b.y - a.y, b.x - a.x) : 0), kb = (o.kb ?? 90) / (b.mass || 1); if (kb) { b.kx += Math.cos(ang) * kb; b.ky += Math.sin(ang) * kb; } b.sq = .16;
  const mine = a === P || b === P; if (!o.dot) {
    if (dist(b.x, b.y, G.cam.x, G.cam.y) < 330) { spray(b.x, b.y, 9, ang, 1.5, bloodOf(b), mine ? 7 : 4, 110, { up: 90 }); if (mine) part(b.x - Math.cos(ang) * 3, b.y, 11, 0, 0, 0, .09, '#ffffff', 6, 0, { star: 1 }); }
    if (a === P) { hitstop(o.crit ? .07 : b.boss ? .035 : .028); sfx(o.crit ? 'crit' : b.armor > 3 ? 'clang' : 'hit', b.x, b.y); if (o.crit) shake(2.4); } else if (b === P) { sfx('hurt'); if (P.hp > 0) VOXP('hurt'); shake(3.4); FX.flash = .3; FX.flashC = '#c02034'; P.combat = 5; } else sfx('hit', b.x, b.y, .35); if (b.kind === 'mob' && b.hp > 0 && rnd() < (o.crit ? .6 : .3)) beastSay(b, 'hurt');
  }
  if (a === P) { P.combat = 5; G.lastFoe = b; } if ((mine || o.dot && b.kind === 'mob') && !(b.D && b.D.mum)) floatText(b.x, b.y - (b.tall || 22), (o.crit ? '' : '') + d, b === P ? '#ff7a6a' : o.dot ? (o.col || '#a5e86a') : o.crit ? '#ffe27a' : '#ffffff', o.crit ? 2 : 1);
  if (o.leech && a && !a.dead) { a.hp = Math.min(a.maxHp, a.hp + o.leech); if (rnd() < .5) part(a.x, a.y, 16, 0, 0, 24, .4, '#a5e86a', 2, 0); }
  if (b.puppet) { b.hp = Math.max(1, b.hp); b.mine = (b.mine || 0) + d; Net.strike(b, raw, ang, kb * (b.mass || 1), o); return true; }
  if (b === P && P.trick === 'snow' && a && a.kind === 'mob' && !o.dot && dist(a.x, a.y, P.x, P.y) < 60 + a.r) { addStatus(a, 'chill', P, 3); burst(a.x, a.y, 12, 'snow', 8, 60); } for (const e of [o.eff, o.eff2]) if (e) addStatus(b, e, a); if (o.stun) addStatus(b, 'stun', a, o.stun);
  if (b.kind === 'mob') { if (a && a.team === 0) { b.by = b.by || new Map(); b.by.set(a, (b.by.get(a) || 0) + d); if (!b.tgt || (a === P && rnd() < .4)) b.tgt = a; if (b.state === 'idle' || b.state === 'home') { b.state = 'chase'; packAlert(b, a); } } if (!b.boss && b.state === 'wind' && (o.stagger || d > b.maxHp * .22)) { b.state = 'chase'; b.cd = .5; b.atk = null; } }
  if (b.hp <= 0) die(b, a, ang); return true;
}
function packAlert(b, a) { for (const m of G.map.actors) if (m.kind === 'mob' && m !== b && !m.boss && m.state === 'idle' && dist(m.x, m.y, b.x, b.y) < 62 && (m.type === b.type || m.D.look && b.D.look)) { m.tgt = a; m.state = 'chase'; m.emo = ['!', .7]; } }
const STDUR = { burn: 3, poison: 5, chill: 2.6, freeze: 1.8, stun: .8, slow: 1.6 };
function addStatus(b, k, a, t) { if (!b.st || b.dead || b.puppet || b.kind === 'peer') return; if (b === P && P.trick === 'snow' && (k === 'chill' || k === 'freeze')) return; t = t || STDUR[k]; if (b.boss && (k === 'stun' || k === 'freeze')) { if (b.resist > G.clock) return; t *= .4; b.resist = G.clock + 6; } if (b === P && k === 'freeze') t *= .5; if ((k === 'burn' || k === 'poison') && a) b.dotD = Math.max(1, a === P ? power(a) * .13 : a.kind === 'mob' ? a.dmg * .11 : power(a) * .1); b.dotS = a; b.st[k] = Math.max(b.st[k] || 0, t); if (k === 'stun' && b.kind === 'mob' && !b.boss) { b.state = 'chase'; b.atk = null; b.act = null; } }
function tickStatus(b, dt) {
  const s = b.st; b.flash = Math.max(0, (b.flash || 0) - dt); b.barT = Math.max(0, (b.barT || 0) - dt); b.sq = Math.max(0, (b.sq || 0) - dt); if (b.iv > 0) b.iv -= dt; if (b.emo && (b.emo[1] -= dt) <= 0) b.emo = null; if (b.rage > 0) { b.rage -= dt; if (rnd() < .3) part(b.x + rnd.range(-6, 6), b.y, 6, 0, 0, 40, .4, '#e5543e', 1, -30); }
  for (const k in s) if (s[k] > 0) s[k] -= dt; if (s.burn > 0 || s.poison > 0) { b.dotT = (b.dotT || 0) - dt; if (b.dotT <= 0) { b.dotT = .5; const bu = s.burn > 0; hurt(b, (b.dotD || 1) * (30 + (b === P ? P.def : b.armor || 0) * 1.2) / 30, b.dotS, { dot: 1, kb: 0, col: bu ? '#fb9a2c' : '#a5e86a' }); } if (rnd() < .35) s.burn > 0 ? part(b.x + rnd.range(-6, 6), b.y, 4 + rnd() * 12, 0, 0, 30, .35, rnd.pick(PAL.fire), 2, -40) : part(b.x + rnd.range(-6, 6), b.y, 6 + rnd() * 10, 0, 0, 14, .4, '#74b24a', 1, 0); } if (s.freeze > 0 && rnd() < .1) part(b.x + rnd.range(-6, 6), b.y, 4 + rnd() * 14, 0, 0, 0, .4, '#f2ffff', 1, 0);
}
const slowK = b => (b.st.chill > 0 ? .55 : 1) * (b.st.slow > 0 ? .55 : 1) * wetK(b);
const helpless = b => b.st.stun > 0 || b.st.freeze > 0;

/* ---- death ---- */
const pixCache = new WeakMap();
function shatter(c, x, y, flip, ang) {
  let L = pixCache.get(c); if (!L) { L = []; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, st = Math.max(2, Math.round(Math.sqrt(c.width * c.height / 700))); for (let j = 0; j < c.height; j += st) for (let i = 0; i < c.width; i += st) { const k = (j * c.width + i) * 4; if (d[k + 3] > 200) L.push([i - c.ax, c.ay - j, `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`]); } pixCache.set(c, L); }
  for (const [i, h, col] of L) { const s = 30 + rnd() * 70, a = ang + (rnd() - .5) * 1.7; part(x + (flip ? -i : i), y, Math.max(0, h), Math.cos(a) * s, Math.sin(a) * s * .7, 20 + rnd() * 90, .45 + rnd() * .45, col, 2, 300); }
}
function die(b, a, ang = 0) {
  if (b.dead) return; b.dead = 1; b.hp = 0; if (b.kind === 'mob') Net.fell(b, a, ang);
  if (b === P) return playerDies(a); const m = G.map; const i = m.actors.indexOf(b); if (i >= 0) m.actors.splice(i, 1);
  if (dist(b.x, b.y, G.cam.x, G.cam.y) < 340) { const s = b.sprite, w = b.D && b.D.whole; if (s && !w) shatter(s, b.x, b.y - (b.z || 0), b.flip, ang); if (!w) part(b.x, b.y, 8, 0, 0, 14, .7, '#ffffff', 3, 0, { ghost: 1 }); if (!w) sfx(b.boss ? 'boom' : 'slam', b.x, b.y, b.boss ? 1 : .3); if (b.kind === 'mob' && !w) beastSay(b, 'die'); }
  if (b.kind === 'bot') { chat('kill', `${b.name} was felled by ${a && a.name ? (a.boss ? '' : 'a ') + a.name : 'something'}.`); b.respawn = 14; G.bench.push(b); if (b.party) { hint(`${b.name} is down. They will walk back from the chapel.`); } return; }
  if (b.kind !== 'mob') return; if (b.D.fell) b.D.fell(b, a); if (b.D.toy) return; if (b.bout) boutFell(b, a); if (b.thief) thiefDown(b); const s = b.sp; if (s) { const j = s.live.indexOf(b); if (j >= 0) s.live.splice(j, 1); s.back = s.back || []; s.back.push(G.clock + s.resp * (.8 + rnd() * .5)); }
  let tot = 0, me = 0; if (b.by) for (const [k, v] of b.by) { tot += v; if (k === P || k.party) me += v; } let share = tot ? me / tot : 0; if (b.puppet) share = Math.min(1, (b.mine || 0) / b.maxHp); if (Net.crowd && !P.dead && dist(P.x, P.y, b.x, b.y) < 280) share = Math.max(share, .4);
  if (share > .1) {
    const F = P.wep && FAM[ITEMS[P.wep.id].fam], xp = b.xp * Math.min(1, share + (Net.crowd ? .45 : .25)), sk = F ? F.skill : 'melee'; addXP(sk, xp); addXP('vitality', xp * .45); G.stats.kills++; onKill(b); P.kills = P.kills || {}; P.kills[b.type] = (P.kills[b.type] || 0) + 1; if (b.bout && !b.boss) boutLoot(b); else dropLoot(b); const W = a === P && IT(P.wep); if (W && W.butcher && rnd() < W.butcher) dropItem(b.x, b.y, { id: 'meat', n: 1 }); if (W && W.rent) dropGold(b.x, b.y, 4 + b.lvl * 1.4); if (b.ev && G.event && !G.event.far) G.event.left--;
    if (b.boss) { G.stats.bosses[b.type] = (G.stats.bosses[b.type] || 0) + 1; if (!b.D.gentle) { bannerText(b.name, 'has fallen'); sfx('level'); shake(9); FX.flash = .7; FX.flashC = '#fff6d0'; } for (let i = 0; i < (b.D.gentle ? 0 : 5); i++) later(i * .12, () => { ring(b.x, b.y, 6, 60 + i * 16, .6, '#fff3a8', 3); burst(b.x + rnd.range(-20, 20), b.y + rnd.range(-12, 12), 10, bloodOf(b), 22, 130, { up: 160, life: .9 }); }); chat('loot', b.D.gentle ? `${P.name} has laid ${b.name} to rest.` : `${P.name} has slain ${b.name}!`); for (const q of G.bots.filter(z => rnd() < .3).slice(0, 3)) later(1 + rnd() * 3, () => chat('all', rnd.pick(['GG', 'gz on ' + b.name, 'no way, ' + b.name + ' is down?', 'legend', 'did it drop?', 'save me a seat next time']), q)); Net.brag(b); saveGame(1); }
  } else if (b.ev && G.event && !G.event.far) G.event.left--;
  if (m.floor) { if (m.ladderKills && b.type === m.bossK) { revealLadder(b.x, b.y); const c = deco(m, 'chest', b.x / 16 + 2, b.y / 16, { r: 8, act: 'loot', tier: Math.min(4, Math.floor(m.floor / 7) + 1) }); } else if (!m.ladder && !m.actors.some(z => z.kind === 'mob')) revealLadder(b.x, b.y); }
}
function dropLoot(b) {
  const D = b.D, lv = b.lvl; if (D.spoils) D.spoils(b); if (D.gold) { const n = rnd.int(D.gold[0], D.gold[1]); if (n) dropGold(b.x, b.y, n * (1 + (lv - D.lvl) * .06)); }
  const luck = petLuck(); for (const [id, c, lo = 1, hi = lo] of D.drops || []) {
    if (rnd() > c * (b.elite ? 2 : 1) * luck) continue; if (id.endsWith('_any')) { const t = ['copper', 'iron', 'steel', 'moon', 'ember'].indexOf(id.split('_')[0]); dropItem(b.x, b.y, rollGear(Math.max(0, t), b.boss ? .9 : b.elite ? .5 : 0), { shine: 1 }); continue; }
    const I = ITEMS[id]; if (!I) continue; let n = rnd.int(lo, hi); if (I.stack === 1 || n <= 3) for (let i = 0; i < n; i++) dropItem(b.x, b.y, I.type === 'weapon' ? gearSlot(id, rnd.int(1, 3)) : { id, n: 1 }, { shine: I.uniq || I.slot === 'ring' }); else { const k = Math.ceil(n / 4); while (n > 0) { dropItem(b.x, b.y, { id, n: Math.min(k, n) }); n -= k; } }
    if (I.uniq) { chat('loot', `${P.name} found ${I.name}!`); later(.4, () => { sfx('chest'); bannerText(I.name, 'A unique weapon'); }); }
  }
  if (b.elite) { dropGold(b.x, b.y, 12 + lv * 4); dropItem(b.x, b.y, rollGear(clamp(Math.floor(lv / 7), 0, 4), .5), { shine: 1 }); }
}
function playerDies(a) {
  if (boutDown(a) || petSave(a) || bedSave()) return;
  P.st = {}; P.act = P.atk = null; P.roll = 0; G.stats.deaths++; sfx('die'); shake(6); FX.flash = 1; FX.flashC = '#4a0c18'; burst(P.x, P.y, 10, 'blood', 30, 120, { life: .9 }); P.buffs.length = 0; const lost = knack('anselm') ? 0 : Math.min(P.gold, Math.round(P.gold * .08)); P.gold -= lost; const kept = G.stats.scn && G.stats.scn.loveday; if (kept && lost) kept.k = (kept.k || 0) + lost; post('death');
  UI.death(a && a.name ? (a.boss ? '' : a.kind === 'mob' ? 'a ' : '') + a.name : 'the valley', lost);
}
function revive() { fadeTo(() => { if (G.map.isle) enterIsle(); else enterWorld(113.2 * 16, 123.6 * 16); P.dead = 0; P.hp = Math.round(P.maxHp * .7); P.en = Math.max(P.en, P.maxEn * .4); P.iv = 2; P.aim = Math.PI / 2; Bus.emit('gold'); }); }

/* ---- zones that warn before they hurt ---- */
function zone(o) { o.t = 0; o.map = G.map; G.zones.push(o); if (o.src && o.src.boss && !Net.mute) Net.recZone(o); return o; }
function inZone(z, a, pad = 0) {
  const dx = a.x - z.x, dy = a.y - z.y, q = a.r * .6 + pad; if (z.shape === 'l') { const c = Math.cos(z.ang), s = Math.sin(z.ang), u = dx * c + dy * s, v = -dx * s + dy * c; return u > -q && u < z.len + q && Math.abs(v) < z.w / 2 + q; }
  const d = Math.hypot(dx, dy / SQ); if (d > z.r + q) return false; if (z.inner && d < z.inner - q) return false; return !z.arc || Math.abs(angDiff(z.ang, Math.atan2(dy, dx))) < z.arc / 2 + .12 || d < 8;
}
function updateZones(dt) {
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; z.t += dt; if (z.src && (z.src.dead || helpless(z.src)) && !z.free) { G.zones.splice(i, 1); continue; } if (z.follow && z.t < z.dur * .7) { z.x = z.follow.x; z.y = z.follow.y; } if (z.t < z.dur) continue; G.zones.splice(i, 1);
    if (z.mult) for (const b of G.map.actors.slice()) if (hostile(z.src, b) && inZone(z, b)) hit(z.src, b, z.mult, { eff: z.eff, kb: z.kb ?? 150, stun: z.stun, ang: z.shape === 'l' ? z.ang : Math.atan2(b.y - z.y, b.x - z.x) }); if (z.fx) FXZ[z.fx](z);
  }
}
const FXZ = {
  slam: z => { ring(z.x, z.y, 6, z.r, .28, '#fff3d0', 3); burst(z.x, z.y, 2, 'dust', 16, 110, { up: 90 }); shake(4, z.x, z.y); sfx('slam', z.x, z.y); }, ice: z => { ring(z.x, z.y, 4, z.r, .3, '#b5e6ee', 3); burst(z.x, z.y, 4, 'ice', 18, 90, { up: 130 }); sfx('ice', z.x, z.y); shake(2, z.x, z.y); },
  fire: z => { ring(z.x, z.y, 4, z.r, .3, '#fbc13c', 3); burst(z.x, z.y, 4, 'fire', 20, 90, { up: 130, grav: 40 }); sfx('fire', z.x, z.y); shake(3, z.x, z.y); }, root: z => { burst(z.x, z.y, 4, 'leaf', 12, 70, { up: 140 }); burst(z.x, z.y, 2, 'wood', 8, 60, { up: 150 }); part(z.x, z.y, 0, 0, 0, 0, .5, '#fff', 1, 0, { spike: 'wood' }); sfx('crumble', z.x, z.y, .6); }, spike: z => { part(z.x, z.y, 0, 0, 0, 0, .55, '#fff', 1, 0, { spike: 'ice' }); burst(z.x, z.y, 6, 'ice', 8, 60, { up: 110 }); sfx('ice', z.x, z.y, .5); }, meteor: z => { FXZ.fire(z); sfx('boom', z.x, z.y, .7); shake(4, z.x, z.y); }, none: () => { },
  cutA: z => slash(z.src, z.ang, z.r + 2, z.arc + .2, 1, 'ice', .22), cutB: z => slash(z.src, z.ang, z.r + 2, z.arc + .2, -1, 'ice', .22)
};
function blast(src, x, y, r, mult, o = {}) { eachFoe(src, x, y, r, b => hit(src, b, mult, Object.assign({ kb: 190, ang: Math.atan2(b.y - y, b.x - x) }, o))); if (src.team === 0) G.map.near(x, y, r, p => { if (dist(p.x, p.y, x, y) < r + 4 && ['rock', 'crate', 'weed', 'bush'].includes(p.k) && o.dig) { p.k === 'rock' ? mine(p, 60) : chop(p, 60); } }); }
function explode(src, x, y, r, mult, o) { blast(src, x, y, r, mult, o); ring(x, y, 5, r + 4, .3, '#fff6b0', 4); burst(x, y, 6, 'fire', 34, 150, { up: 150, grav: 60, life: .6 }); burst(x, y, 4, 'ash', 14, 80, { up: 60, grav: -20, life: 1.1, big: 1 }); shake(6, x, y); sfx('boom', x, y); }
function updateBombs(dt) { const B = G.map.bombs; if (!B) return; for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; b.t -= dt; if (rnd() < .6) part(b.x + 2, b.y, 12, rnd.range(-20, 20), 0, 40, .25, '#fff6b0', 1); if (b.t <= 0) { B.splice(i, 1); if (b.go) { b.go(); continue; } const s = { team: 0, kind: 'bomb', dmg: 30 + P.sk.mining.l * 6, x: b.x, y: b.y }; explode(s, b.x, b.y, 50, 1, { dig: 1 }); } } }

/* ---- projectiles ---- */
function shoot(a, ang, o = {}) {
  const sp = o.spd || 220; const p = Object.assign({ x: a.x + Math.cos(ang) * (o.off ?? 12), y: a.y + Math.sin(ang) * (o.off ?? 12) * .8, z: 10, ang, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, spd: sp, src: a, team: a.team, spr: 'arrow', mult: 1, r: 4, life: (o.rng || 220) / sp, t: 0, hits: null, kb: 70 }, o); G.map.projs.push(p); return p;
}
function updateProjs(dt) {
  const L = G.map.projs;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i]; p.t += dt; let gone = false;
    if (p.peck && p.hits && p.hits.size && (p.peckT = (p.peckT || 0) + dt) > .45) { p.hits.clear(); p.peckT = 0; } if (p.home) { let T = p.tgt; if (!T || T.dead) T = p.tgt = nearestFoe(p.src.team === p.team ? p.src : p, 150, p.x, p.y); if (T) { const a = angLerp(p.ang, Math.atan2(T.y - p.y, T.x - p.x), Math.min(1, p.home * 2.6 * dt)); p.ang = a; p.vx = Math.cos(a) * p.spd; p.vy = Math.sin(a) * p.spd; } }
    if (p.back && p.t > p.life * .5) { const a = Math.atan2(p.src.y - p.y, p.src.x - p.x); p.vx = Math.cos(a) * p.spd * 1.15; p.vy = Math.sin(a) * p.spd * 1.15; if (!p.ret) { p.ret = 1; p.hits = new Set(); } if (dist(p.x, p.y, p.src.x, p.src.y) < 12 || p.src.dead) { L.splice(i, 1); continue; } } if (p.spin) p.ang += p.spin * dt;
    if (p.orb) { if (p.src.dead || !p.src.act && p.t > .2) { L.splice(i, 1); continue; } const u = Math.min(1, p.t * 3, (p.life - p.t) * 4 + .1); p.ang += p.orb.w * dt; p.x = p.src.x + Math.cos(p.ang) * p.orb.r * u; p.y = p.src.y + Math.sin(p.ang) * p.orb.r * u * SQ; } else if (p.fly) p.fly(p, dt); else { p.x += p.vx * dt; p.y += p.vy * dt; } if (p.trail && rnd() < .7) part(p.x, p.y, p.z, rnd.range(-8, 8), rnd.range(-8, 8), 4, .3, rnd.pick(PAL[p.trail]), 1 + (rnd() < .3 ? 1 : 0), 0);
    if (!p.back && p.t >= p.life) gone = true; const tx = p.x >> 4, ty = (p.y + 2) >> 4; if (!p.ghost && HIGH[G.map.tile(tx, ty)]) { gone = true; burst(p.x, p.y, p.z, p.trail || 'stone', 4, 40); sfx('step', p.x, p.y, 2); }
    if (!gone && !p.ghost) { const q = G.map.near(p.x, p.y, 10, q => q.solid && (q.box ? p.x > q.bb[0] && p.x < q.bb[2] && p.y > q.bb[1] - 2 && p.y < q.bb[3] : (q.k === 'tree' || q.k === 'rock' && q.size > 1 || q.k === 'column') && Math.hypot(p.x - q.x, p.y - q.y + 2) < q.r)); if (q && q.k !== 'fence' && !p.back) { gone = true; q.shake = .15; burst(p.x, p.y, p.z, q.k === 'tree' ? 'wood' : 'stone', 4, 40); sfx('step', p.x, p.y, 2); } }
    if (!gone && !p.show) for (const b of G.map.actors) { if (b.dead || b.team === p.team || b.team > 1 || b.iv > 0 && b !== P) continue; if (Math.hypot(b.x - p.x, (b.y - p.y) / SQ) < p.r + b.r * .9 + 1) { if (b.iv > 0) { if (P.roll > 0) rolled(); continue; } if (p.hits && p.hits.has(b)) continue; if (p.splash) { gone = true; break; } if (p.on && p.src.kind !== 'peer') p.on(b, p); hit(p.src, b, p.mult * (1 + (p.far || 0) * clamp((p.t * p.spd - 30) / 130, 0, 1)), { eff: p.eff, stun: p.stun, kb: p.kb, ang: p.back ? undefined : p.ang, crit: p.crit }); if (p.peck) b.flash = Math.min(b.flash, .035); if (p.pierce || p.back) { (p.hits = p.hits || new Set()).add(b); if (p.pierce > 0 && --p.pierce <= 0 && !p.back) { gone = true; break; } } else { gone = true; break; } } }
    if (gone) { if (p.splash) { blast(p.src, p.x, p.y, p.splash, p.mult, { eff: p.eff, kb: p.kb, stun: p.stun }); if (p.boom) explode(p.src, p.x, p.y, p.splash, 0); else { ring(p.x, p.y - 8, 3, p.splash, .22, p.trail === 'fire' ? '#fbc13c' : p.trail === 'goo' ? '#a5e86a' : '#b5e6ee', 2); burst(p.x, p.y, p.z, p.trail || 'ice', 12, 80); sfx(p.trail === 'fire' ? 'fire' : 'ice', p.x, p.y, .6); } } if (p.end) p.end(p); L.splice(i, 1); }
  }
}

/* ---- basic attacks ---- */
const colOf = I => I && I.glow ? (SLASHC[I.glow] ? I.glow : 'white') : I && I.tier === 4 ? 'fire' : I && I.tier === 3 ? 'ice' : 'white';
function startAttack(a) {
  const f = famOf(a), F = FAM[f]; if (!F || a.atk || a.act || a.roll > 0 || helpless(a) || adrift(a)) return false; const dur = F.dur / hasteOf(a) * (a === P ? 1 : 1.15); a.swing = -(a.swing || 1);
  if (a === P || a.kind === 'bot') Net.did(a, 'a', a.aim);
  a.atk = { fam: f, t: 0, dur, hitU: F.ranged ? .52 : F.thrust ? .4 : f === 'hammer' || f === 'axe' ? .46 : .34, ang: a.aim, dir: a.swing, arc: F.arc, kind: F.ranged ? (f === 'staff' ? 'cast' : 'shoot') : F.thrust ? 'thrust' : 'swing', done: 0 }; if (F.draw) { a.atk.draw = F.draw * dur / F.dur; a.atk.hitU = F.draw / F.dur; if (a === P || a.kind === 'peer') sfx('draw', a.x, a.y, a === P ? 1 : .4); } if (!F.ranged) later(dur * a.atk.hitU * .55, () => { if (!a.dead) sfx(F.two ? 'heavy' : 'swing', a.x, a.y, a === P ? 1 : .4); }); return true;
}
function strike(a) {
  const k = a.atk, f = k.fam, F = FAM[f], I = wItem(a), ang = k.ang = a.aim, len = I && I.len ? I.len - 17 : 0;
  if (F.ranged) {
    if (f === 'staff') { const h = I && I.homing, big = I && I.toll && (a.tolls = (a.tolls || 0) + 1) % I.toll === 0; shoot(a, ang, Object.assign({ spr: h ? 'hex' : I && I.tier === 4 ? 'fire' : 'orb', trail: h ? 'goo' : I && I.tier === 4 ? 'fire' : 'ice', spd: F.spd, rng: F.reach, splash: F.splash, home: h ? 1.4 : 0, kb: F.kb, off: 18, eff: I && I.tier === 4 ? 'burn' : null }, big ? { splash: F.splash * 1.9, mult: 1.4, stun: .9, end: p => { ring(p.x, p.y, 6, F.splash * 2, .45, '#ecce86', 3); sfx('gong', p.x, p.y, a === P ? .8 : .3); } } : null)); sfx('magic', a.x, a.y, a === P ? 1 : .4); }
    else { a.shots = (a.shots || 0) + 1; const n = I && I.multi && a.shots % 3 === 0 ? 3 : 1, w = k.pow ?? 1, o = F.draw ? { spd: F.spd * lerp(.8, 1, w), mult: lerp(.5, 1.6, w), kb: F.kb * lerp(.6, 2, w), pierce: w > .95 ? 2 : 0, far: .4, trail: w > .95 ? 'spark' : null } : { spd: F.spd, kb: F.kb, pierce: F.pierce ? 4 : 0 }; for (let i = 0; i < n; i++) shoot(a, ang + (i - (n - 1) / 2) * .16, Object.assign({ spr: F.ranged, rng: F.reach, on: I && I.bounce ? ricochet : null }, o)); if (F.draw && w > .95) part(a.x + Math.cos(ang) * 14, a.y + Math.sin(ang) * 11, 10, 0, 0, 0, .1, '#ffffff', 5, 0, { star: 1 }); sfx(f === 'bow' ? 'bow' : 'bolt', a.x, a.y, a === P ? 1 : .4); if (a === P) { a.kx -= Math.cos(ang) * (f === 'bow' ? 14 : 46); a.ky -= Math.sin(ang) * (f === 'bow' ? 14 : 46); } } return;
  }
  const R0 = F.reach + len, arc = F.arc; const tug = F.prongs && (a.tugs = (a.tugs || 0) + 1) % 3 === 0; if (F.prongs) { for (const s of [-.24, 0, .24]) spearFX(a, ang + s, R0 * (s ? .88 : 1), tug ? 'ice' : colOf(I)); if (tug) burst(a.x + Math.cos(ang) * 34, a.y + Math.sin(ang) * 28, 9, 'foam', 10, 70, { up: 50 }); } else if (F.thrust) spearFX(a, ang, R0, colOf(I)); else slash(a, ang, R0 + 4, Math.min(arc, 6.1), k.dir, colOf(I), f === 'dagger' ? .13 : .2); let any = 0; const sure = I && I.fifth && (a.blows = (a.blows || 0) + 1) % 5 === 0; if (sure) { ring(a.x + Math.cos(ang) * 22, a.y + Math.sin(ang) * 18, 4, 34, .3, '#ffe27a', 3); sfx('clang', a.x, a.y); }
  eachFoe(a, a.x, a.y, R0, b => { const d = dist(b.x, b.y, a.x, a.y), t = Math.atan2(b.y - a.y, b.x - a.x); if (Math.abs(angDiff(ang, t)) > arc / 2 + Math.atan2(b.r + 3, Math.max(8, d)) && d > b.r + 5) return; if (tug) reelIn(a, b, 26); const stab = F.back && behind(b, t); if (stab && a === P) part(b.x, b.y, 14, 0, 0, 0, .14, '#d9b0f2', 8, 0, { star: 1 }); if (hit(a, b, tug ? 1.15 : 1, { kb: F.kb, ang: angLerp(ang, t, .5), crit: sure || stab ? 1 : 0, stun: sure ? 1.2 : F.stun && rnd() < .6 ? F.stun : 0, stagger: F.two })) any++; if (tug && !b.puppet) b.kx = b.ky = 0; });
  if (a === P) { if (F.reaps) reapArc(ang, R0, arc); if (!any || F.reaps) cutPlants(a, ang, R0, arc, F.reaps ? 14 : 4); if (f === 'hammer') { burst(a.x + Math.cos(ang) * 22, a.y + Math.sin(ang) * 18, 1, 'dust', 8, 60); shake(1.6); } a.kx += Math.cos(ang) * 40; a.ky += Math.sin(ang) * 40; }
}
/* is a blow travelling this way about to land between the shoulder blades? */
const behind = (b, way) => b.kind === 'mob' && !b.D.still && b.aim != null && Math.abs(angDiff(b.aim, way)) < 1;
function spearFX(a, ang, R0, col) { FX.slashes.push({ a, ang, thrust: 1, R: R0, col, t: 0, dur: .14, x: a.x, y: a.y - 9 }); }
function cutPlants(a, ang, r, arc, most = 4) { let n = 0; G.map.near(a.x + Math.cos(ang) * r * .5, a.y + Math.sin(ang) * r * .5, r * (most > 4 ? 1.1 : .7), p => { if (n < most && (p.k === 'weed' || p.k === 'crate' || p.k === 'bush') && dist(p.x, p.y, a.x, a.y) < r + 6 && Math.abs(angDiff(ang, Math.atan2(p.y - a.y, p.x - a.x))) < arc / 2 + .3) { n++; chop(p, p.k === 'bush' ? 8 : 20); } }); }
function lightShots() { const F = P.guide; if (!F || F.drawn) return; if ((F.taps = (F.taps || 0) + 1) >= 5) { F.drawn = 1; hint(`Hold ${Input.touch ? 'Use' : 'the button'} down to draw the bow all the way.`); } }
function updateAttack(a, dt) {
  const k = a.atk; if (!k) return; k.t += dt; /* a bow let go early sends a lighter arrow */ if (k.draw && !k.done && !k.let && a === P && !(Input.use || Input.padUse)) { k.let = 1; Net.did(P, 'l', P.aim); lightShots(); } if (k.let && !k.done && k.t < k.dur * k.hitU && k.t >= k.draw * .36) { k.pow = clamp((k.t / k.draw - .36) / .64, 0, 1); k.dur = k.t + .14; k.hitU = k.t / k.dur; }
  if (!k.done && k.t >= k.dur * k.hitU) { k.done = 1; if (k.fn) k.fn(a); else strike(a); } if (k.t >= k.dur) a.atk = null;
}

/* ---- special moves ---- */
const act = (a, dur, o) => { a.atk = null; a.act = Object.assign({ t: 0, dur }, o); return a.act; };
function dashMove(a, ang, len, dur, o = {}) { const hitS = new Set(); return act(a, dur, Object.assign({ ang, dash: 1, tick(a, dt, k) { const v = len / dur; for (let i = 0; i < 3; i++) G.map.move(a, Math.cos(ang) * v * dt / 3, Math.sin(ang) * v * dt / 3); if (rnd() < .8) part(a.x, a.y, 2 + rnd() * 14, 0, 0, 0, .25, o.col || '#ffffff', 2, 0); if (o.mult) eachFoe(a, a.x + Math.cos(ang) * 10, a.y + Math.sin(ang) * 8, o.r || 18, b => { if (o.carry && !b.boss && (b.mass || 1) < 5) { b.x += Math.cos(ang) * v * dt * .9; b.y += Math.sin(ang) * v * dt * .9; if (G.map.hits(b.x, b.y, b.r * .7, b.fly)) { b.x -= Math.cos(ang) * v * dt * .9; b.y -= Math.sin(ang) * v * dt * .9; } } if (hitS.has(b)) return; hitS.add(b); hit(a, b, o.mult, { kb: o.kb ?? 60, eff: o.eff }); }); } }, o)); }
function leapMove(a, x, y, dur, r, mult, o = {}) { const sx = a.x, sy = a.y; return act(a, dur, { leap: 1, ang: Math.atan2(y - sy, x - sx), tick(a, dt, k) { const u = Math.min(1, k.t / k.dur); const nx = lerp(sx, x, u), ny = lerp(sy, y, u); if (!G.map.hits(nx, ny, a.r * .7, a.fly) || u < 1) { a.x = nx; a.y = ny; } a.z = Math.sin(u * Math.PI) * (o.h || 34); }, done(a) { a.z = 0; if (G.map.hits(a.x, a.y, a.r * .7, a.fly)) { a.x = sx; a.y = sy; } blast(a, a.x, a.y, r, mult, o); ring(a.x, a.y, 6, r + 4, .3, '#fff3d0', 4); burst(a.x, a.y, 2, 'dust', 22, 130, { up: 100 }); shake(5, a.x, a.y); sfx('slam', a.x, a.y); if (o.done) o.done(a); } }); }
const SPEC = {
  whirl(a) { act(a, .5, { spin: 1, free: .7, n: 0, tick(a, dt, k) { while (k.n < 3 && k.t > .04 + k.n * .15) { k.n++; slash(a, a.aim + k.n * 2, 40, 6.2, 1, colOf(wItem(a)), .2); sfx('swing', a.x, a.y); eachFoe(a, a.x, a.y, 40, b => hit(a, b, .95, { kb: 80 })); } } }); },
  lunge(a) { sfx('heavy', a.x, a.y); a.iv = .26; dashMove(a, a.aim, 104, .2, { mult: 1.9, r: 17, pose: 'thrust', col: '#cfe6ff' }); },
  leap(a, x, y) { const d = Math.min(118, dist(a.x, a.y, x, y)), an = Math.atan2(y - a.y, x - a.x); let tx = a.x + Math.cos(an) * d, ty = a.y + Math.sin(an) * d; for (let i = 0; i < 12 && G.map.hits(tx, ty, 5, false); i++) { tx = lerp(tx, a.x, .12); ty = lerp(ty, a.y, .12); } a.iv = .5; sfx('heavy', a.x, a.y); leapMove(a, tx, ty, .46, 42, 2.3, { stun: .5, h: 40 }); },
  rage(a) { a.rage = 7; sfx('roar', a.x, a.y, .6); ring(a.x, a.y, 4, 36, .5, '#e5543e', 4); burst(a.x, a.y, 10, 'blood', 24, 90, { up: 120 }); shake(2); },
  sweep(a) { sfx('heavy', a.x, a.y); act(a, .42, { spin: 1, n: 0, tick(a, dt, k) { if (!k.n && k.t > .1) { k.n = 1; slash(a, a.aim, 56, 6.2, 1, colOf(wItem(a)), .28); eachFoe(a, a.x, a.y, 54, b => hit(a, b, 1.7, { kb: 330 })); shake(2); } } }); },
  charge(a) { sfx('heavy', a.x, a.y); a.iv = .15; dashMove(a, a.aim, 172, .42, { mult: 1.5, r: 20, pose: 'thrust', carry: 1, kb: 0, col: '#fff3a8', done(a) { eachFoe(a, a.x + Math.cos(a.aim) * 14, a.y + Math.sin(a.aim) * 12, 30, b => hit(a, b, 1.1, { kb: 260, stun: .7 })); shake(3); sfx('slam', a.x, a.y); } }); },
  quake(a) { act(a, .5, { pose: 'over', n: 0, tick(a, dt, k) { if (!k.n && k.t > .26) { k.n = 1; const x = a.x + Math.cos(a.aim) * 12, y = a.y + Math.sin(a.aim) * 10; blast(a, x, y, 62, 1.9, { stun: 1.3, kb: 140 }); for (let i = 0; i < 3; i++) ring(x, y, 6 + i * 8, 40 + i * 12, .3 + i * .08, ['#fff3d0', '#d7c4a0', '#9b8877'][i], 4 - i); burst(x, y, 2, 'dust', 34, 150, { up: 140 }); burst(x, y, 2, 'stone', 16, 120, { up: 190 }); shake(7); hitstop(.05); sfx('slam', x, y); } } }); },
  hurl(a) { sfx('heavy', a.x, a.y); a.hide = .9; const p = shoot(a, a.aim, { spr: 'hammer', spd: 270, life: .95, back: 1, mult: 1.6, r: 11, kb: 150, spin: 22, stun: .5 }); p.end = () => { a.hide = 0; }; act(a, .22, { pose: 'swing', free: .4 }); },
  step(a, x, y) { const T = nearestFoe(a, 46, x, y) || nearestFoe(a, 130); if (!T) { dashMove(a, a.aim, 90, .14, { col: '#ab70cf' }); a.iv = .2; sfx('roll'); return; } const an = Math.atan2(T.y - a.y, T.x - a.x); burst(a.x, a.y, 8, 'purple', 18, 60); let nx = T.x + Math.cos(an) * (T.r + 13), ny = T.y + Math.sin(an) * (T.r + 11); if (G.map.hits(nx, ny, 5, false)) { nx = T.x - Math.cos(an) * (T.r + 13); ny = T.y - Math.sin(an) * (T.r + 11); } if (!G.map.hits(nx, ny, 5, false)) { a.x = nx; a.y = ny; } a.aim = Math.atan2(T.y - a.y, T.x - a.x); if (a === P) P.lockAim = .3; a.iv = .3; burst(a.x, a.y, 8, 'purple', 18, 60); sfx('warp', a.x, a.y, .5); act(a, .16, { pose: 'thrust' }); hit(a, T, 3.2, { crit: 1, kb: 40 }); slash(a, a.aim, 28, 2.4, 1, 'purple', .2); },
  fan(a) { sfx('swing', a.x, a.y); for (let i = 0; i < 12; i++) shoot(a, a.aim + i / 12 * TAU, { spr: 'knife', spd: 260, rng: 120, mult: 1.1, kb: 40 }); act(a, .25, { spin: 1, free: .6 }); },
  storm(a) { act(a, 2, { spin: 1, free: .9, n: 0, tick(a, dt, k) { if (k.t > k.n * .24) { k.n++; slash(a, k.n * 1.9, 48, 6.1, 1, colOf(wItem(a)), .24); eachFoe(a, a.x, a.y, 46, b => hit(a, b, .75, { kb: 60 })); if (k.n % 2) sfx('heavy', a.x, a.y); } } }); },
  hook(a) { sfx('heavy', a.x, a.y); const p = shoot(a, a.aim, { spr: 'knife', chain: 1, spd: 420, rng: 150, mult: .9, r: 7, kb: 0, on(b) { if (b.puppet) b.hookd = 1; else if ((b.mass || 1) < 6) { const an = Math.atan2(a.y - b.y, a.x - b.x), d = Math.max(0, dist(a.x, a.y, b.x, b.y) - 20); b.pull = { t: .22, vx: Math.cos(an) * d / .22, vy: Math.sin(an) * d / .22 }; } addStatus(b, 'stun', a, .9); } }); act(a, .25, { pose: 'thrust' }); },
  volley(a, x, y) { const d = Math.min(190, dist(a.x, a.y, x, y)), an = Math.atan2(y - a.y, x - a.x), X = a.x + Math.cos(an) * d, Y = a.y + Math.sin(an) * d; act(a, .3, { pose: 'shoot', up: 1 }); sfx('bow', a.x, a.y); zone({ shape: 'c', x: X, y: Y, r: 44, dur: 1.5, src: a, free: 1, friendly: 1 }); for (let i = 0; i < 16; i++) later(.35 + i * .07, () => { const q = Math.sqrt(rnd()) * 40, w = rnd() * TAU, px = X + Math.cos(w) * q, py = Y + Math.sin(w) * q * SQ; part(px, py, 90, 0, 0, -460, .2, '#fff', 1, 0, { arrow: 1 }); later(.19, () => { blast(a, px, py, 15, .62, { kb: 20 }); burst(px, py, 1, 'dust', 4, 40); sfx('hit', px, py, .3); }); }); },
  split(a) { sfx('bow', a.x, a.y); for (let i = -2; i <= 2; i++) shoot(a, a.aim + i * .15, { spr: 'arrow', spd: 340, rng: 200, mult: .95, kb: 60 }); act(a, .24, { pose: 'shoot' }); a.kx -= Math.cos(a.aim) * 60; a.ky -= Math.sin(a.aim) * 60; },
  powder(a) { sfx('bolt', a.x, a.y); shoot(a, a.aim, { spr: 'keg', spd: 260, rng: 200, mult: 2.5, splash: 44, boom: 1, trail: 'fire', kb: 240, eff: 'burn' }); act(a, .28, { pose: 'shoot' }); a.kx -= Math.cos(a.aim) * 90; a.ky -= Math.sin(a.aim) * 90; },
  repeat(a) { act(a, .85, { pose: 'shoot', free: .55, n: 0, tick(a, dt, k) { if (k.n < 6 && k.t > k.n * .13) { k.n++; shoot(a, a.aim + rnd.range(-.05, .05), { spr: 'bolt', spd: 440, rng: 220, mult: .62, kb: 50, pierce: 2 }); sfx('bolt', a.x, a.y); a.kx -= Math.cos(a.aim) * 14; a.ky -= Math.sin(a.aim) * 14; } } }); },
  nova(a) { act(a, .35, { pose: 'cast' }); ring(a.x, a.y, 6, 74, .42, '#f2ffff', 5); ring(a.x, a.y, 2, 60, .5, '#74bddb', 3); burst(a.x, a.y, 6, 'ice', 40, 170, { up: 60, life: .7 }); sfx('ice'); shake(3); eachFoe(a, a.x, a.y, 72, b => hit(a, b, 1.3, { eff: 'freeze', kb: 60 })); },
  chain(a) { act(a, .3, { pose: 'cast' }); sfx('zap', a.x, a.y); const S = new Set(); let x = a.x + Math.cos(a.aim) * 18, y = a.y + Math.sin(a.aim) * 14, T = nearestFoe(a, 90, a.x + Math.cos(a.aim) * 80, a.y + Math.sin(a.aim) * 80), m = 1.7; if (!T) { lightning(x, y - 12, x + Math.cos(a.aim) * 90, y + Math.sin(a.aim) * 90 - 8); return; } for (let i = 0; i < 6 && T; i++) { lightning(x, y - 10, T.x, T.y - 10); S.add(T); hit(a, T, m, { stun: .35, kb: 20 }); burst(T.x, T.y, 10, 'spark', 8, 90); x = T.x; y = T.y; m *= .86; T = nearestFoe(a, 76, x, y, S); } }
};
function special(a, slot) {
  const F = FAM[famOf(a)]; if (!F || a.act || helpless(a) || a.roll > 0 || a.dead || adrift(a)) return false; const k = F[slot], S = SPECIALS[k]; a.cd = a.cd || {}; if ((a.cd[k] || 0) > 0) return false;
  if (a === P) { const en = P.trick === 'dance' ? S.en * .75 : S.en; if (P.en < en) { hint('Not enough energy. Eat something.'); sfx('no'); return false; } P.en -= en; P.combat = 4; P.used = 1; } a.cd[k] = S.cd; if (a === P) P.cdm[k] = S.cd; const t = a === P ? [G.mouse.wx, G.mouse.wy] : a.tgt ? [a.tgt.x, a.tgt.y] : [a.x + Math.cos(a.aim) * 60, a.y + Math.sin(a.aim) * 60]; Net.did(a, slot, a.aim, t[0], t[1]); SPEC[k](a, t[0], t[1]); return true;
}
function updateAct(a, dt) { const k = a.act; if (!k) return; k.t += dt; if (k.tick) k.tick(a, dt, k); if (k.t >= k.dur && a.act === k) { a.act = null; if (k.done) k.done(a, k); } }
function dodge(a, ang) { if (swims(a) || a.roll > 0 || a.rollCd > 0 || a.dead || helpless(a) || (a.act && a.act.leap)) return; a.atk = null; if (a.act && !a.act.spin) a.act = null; if (a === P) Net.did(a, 'd', ang); a.roll = .3; a.rollA = ang; a.rollCd = (FAM[famOf(a)] || {}).light ? .48 : .75; a.iv = Math.max(a.iv || 0, .28); sfx('roll', a.x, a.y); burst(a.x, a.y, 1, 'dust', 6, 40); }
function knock(b, dt) { if (b.pull) { G.map.move(b, b.pull.vx * dt, b.pull.vy * dt); if ((b.pull.t -= dt) <= 0) b.pull = null; } if (Math.abs(b.kx) + Math.abs(b.ky) > 4) { G.map.move(b, b.kx * dt, b.ky * dt); const f = Math.exp(-9 * dt); b.kx *= f; b.ky *= f; } else b.kx = b.ky = 0; }
