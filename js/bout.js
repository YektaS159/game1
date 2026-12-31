'use strict';
/* The Lists: fifteen waves and three champions in front of a crowd with opinions. This file runs the waves, the crowd, the purse and the daily nonsense.
   The champions are in champs.js, the paint is in lists.js and the panels are in market.js.
   With friends, whoever opens the bout runs it (G.bout.own). Anybody else in the ring keeps a purse and a crowd of their own. */
G.bout = null;
const STAGES = ['intro', 'fight', 'rest', 'choice', 'over'];
const WAVES = [
  { n: 'Rats', s: 'They came with the building', m: [['rat', 6]] },
  { n: 'Slimes', s: 'Somebody left a door open', m: [['slime', 6]] },
  { n: 'Goblins', s: 'They think this is a job interview', m: [['goblin', 4], ['gobarch', 2]] },
  { n: 'Boars', s: 'They were promised turnips', m: [['boar', 6]] },
  { boss: 'nan', n: 'A champion', s: 'She has brought her own knife' },
  { n: 'Legs', s: 'Too many of them', m: [['spider', 4], ['crab', 3]] },
  { n: 'Bandits', s: 'The Watch has lent them to us', m: [['bandit', 5], ['cutthroat', 2]] },
  { n: 'Bones', s: 'Former champions', m: [['skeleton', 5], ['skelarch', 2]] },
  { n: 'Wolves', s: 'And their large friend', m: [['wolf', 5], ['bear', 1]] },
  { boss: 'goose', n: 'A champion', s: 'Nobody invited her' },
  { n: 'A coven', s: 'And its soup', m: [['ooze', 5], ['witch', 2]] },
  { n: 'Visitors from the north', s: 'Do not mention the weather', m: [['frostwolf', 4], ['raider', 3]] },
  { n: 'Something from the cellar', s: 'The landlord swears it was empty', m: [['imp', 3], ['cultist', 3]] },
  { n: 'The big ones', s: 'Please remain seated', m: [['ogre', 2], ['golem', 1]] },
  { boss: 'osbert', n: 'A champion', s: 'He would like you to know his record' }
];
const waveAt = w => WAVES[(w - 1) % WAVES.length];
const DECREES = [
  { n: 'An honest day', s: 'No tricks, no weather, no excuses.' },
  { n: 'Powder day', s: 'The guild left its kegs in the ring again. Hit one, then stand somewhere else.', kegs: 3 },
  { n: 'Double time', s: 'Everything that wants you flat is in a hurry. The purse grows by a third.', spd: 1.18, pay: 1.35 },
  { n: 'Thick skins', s: 'They have all had a good breakfast. A third more health, a third more purse.', hp: 1.35, pay: 1.35 },
  { n: 'Butchers\' day', s: 'Big Nan is paying for the bunting. Everything you fell drops its dinner.', meat: 1 },
  { n: 'Rowdy crowd', s: 'The stand has been drinking since noon. Favour comes twice as fast.', rowdy: 2 }
];
const decreeOf = d => d < 2 ? 0 : Math.floor(hash2(d, 3, 71) * DECREES.length);
const NICKS = ['Gerald', 'Big Sue', 'Nibbles', 'The Accountant', 'Somebody\'s Cousin', 'Kevin the Unready', 'Mother', 'Tiny', 'The Understudy'];
const SHOUTS = {
  start: ['I paid for this!', 'Which one is ours?', 'Wave to the baron!', 'Mind the sand, it is new!', 'Down in front!'],
  kill: ['Get in!', 'It had that coming!', 'Again! Do it again!', 'I felt that!', 'Lovely stuff!', 'Mind the bunting!'],
  hurt: ['Duck!', 'Other way! OTHER way!', 'My gran rolls better!', 'Walk it off!', 'That is what the shield is for!', 'Is that meant to come off?'],
  low: ['Eat something!', 'Has anyone got a bandage?', 'I can see your soup from here!', 'Lie down! No! Get up!'],
  roll: ['Ooh, tidy!', 'Did you see that?', 'Like a cat! A heavy cat!'],
  eat: ['Save me some!', 'Good idea! Pie break!', 'What are you having?'],
  adore: ['MARRY ME!', 'BEST ONE YET!', 'NAME MY BABY!', 'Take my hat!'],
  bored: ['BOO!', 'My goat fights better!', 'Is it nearly over?', 'I have a wall to paint!'],
  nan: ['She did my wedding!', 'She did my divorce!', 'Watch the hams!', 'Duck! No, ham!'],
  goose: ['It is looking at ME!', 'Throw it some bread!', 'I know that goose!', 'Do not make eye contact!'],
  osbert: ['Never! Not ONCE!', 'He is seventy-one!', 'Mind his knees!', 'Go on, Thunder\'s uncle!']
};
const MUTTER = ['GO ON', 'is this legal', 'my money is on the goose', 'i was in the lists once. for about a second', 'who brings a toddler to this', 'the pies here are 40 gold??', 'ROLL', 'oh thats a lot of rats', 'nan did my sisters wedding', 'someone should stop this. not yet though'];

/* ---- what carries over from one bout to the next ---- */
function listsDay() { const S = G.stats.lists || (G.stats.lists = { best: 0 }); if (S.day !== absDay()) { S.day = absDay(); S.n = 0; S.fed = 0; } return S; }
const boutBest = () => (G.stats.lists && G.stats.lists.best) || 0;
const boutFee = () => listsDay().ever ? r5(40 + 14 * P.lvl) : 0;
/* the second time in a day the same face is worth less */
const seenIt = n => [1, .6, .4, .25][Math.min(n, 3)];
const boutLvl = w => clamp(Math.round(P.lvl - 2 + w * .35), 1, 60);
const CHAMPS = ['nan', 'goose', 'osbert'], champOf = w => w % 5 ? null : CHAMPS[(w / 5 - 1) % 3];
/* the stand is hungry: once a day it wants something you can grow */
function craving() { const r = RNG(G.seed + absDay() * 53 + 7); for (let i = 0; i < 4; i++) r(); const L = seasonSeeds().filter(c => CROPS[c].lvl <= P.sk.farming.l + 1); if (!L.length || r() < .2) return ['bread', 4]; const c = r.pick(L); return [c, clamp(Math.round(150 / CROPS[c].val), 2, 9)]; }
function feedStand() { const S = listsDay(), [id, n] = craving(); if (S.fed || countItem(id) < n) return false; takeItem(id, n); S.fed = 1; sfx('eat'); later(.2, () => sfx('cheer', null, null, .5)); return true; }
/* everybody who has a number on the board, best first */
function boutBoard() {
  const L = G.bots.map(b => ({ n: b.name, w: clamp(Math.round(b.lvl * .62 + hash2(b.idx, 5, 9) * 5), 1, 24) })); L.push({ n: P.name, w: boutBest(), me: 1 }); for (const r of Net.peers.values()) if (r.bout && r.bout[5] > 0) L.push({ n: r.name, w: r.bout[5], fr: 1 });
  return L.sort((a, b) => b.w - a.w || (b.me || 0) - (a.me || 0));
}

/* ---- getting in ---- */
const newBout = o => { const S = listsDay(); return Object.assign({ own: 1, w: 0, done: 0, stage: 'intro', t: 0, left: 0, Q: [], gap: 0, idle: 0, fav: (S.fed ? 60 : 30) + (knack('aldith') ? 15 : 0), kick: (S.fed ? 1.5 : 1) * seenIt(S.n - 1), dull: seenIt(S.n - 1), gold: 0, laurel: 0, d: decreeOf(absDay()), why: '', whyT: 0, hold: 0, kills: 0, first: S.n === 1, x0: P.x, y0: P.y, hudT: 0 }, o); };
function startBout() {
  const S = listsDay(), fee = boutFee(), E = G.event; if (G.bout || P.dead) return false; if (P.lvl < 5) { hint('Dame Aldith only signs up fighters of level 5 or better.'); sfx('no'); return false; }
  if (E && E.on && dist(E.x, E.y, RING.cx, RING.cy) < 640) { hint('Not during a raid. Even the crowd is busy.'); sfx('no'); return false; } if (P.gold < fee) { hint(`The entry fee is ${fee} gold.`); sfx('no'); return false; }
  if (fee) gold(-fee); S.ever = 1; S.n = (S.n || 0) + 1; G.bout = newBout({ fee }); walkIn(1);
  for (const a of G.world.actors.slice()) if (a.kind === 'mob' && !a.bout && !a.puppet && inRing(a.x, a.y, 10)) G.world.actors.splice(G.world.actors.indexOf(a), 1);
  const spots = [[108.6, 139.6], [108.5, 148.4], [112.4, 152.9], [116.2, 153], [120.4, 152.8]]; for (const b of G.bots) if (!b.party && !b.dead && !b.puppet) { if (inRing(b.x, b.y, 4)) { b.x = RING.l - 40; b.y = RING.gy + 10; } if (spots.length && b.state === 'town' && !b.path) { const q = spots.shift(); if (goTo(b, q[0] * 16, q[1] * 16)) { b.state = 'travel'; b.next = 'town'; later(6 + rnd() * 20, () => { if (G.bout) { const l = rnd.pick(MUTTER); chat('all', l, b); say(b, l); } }); } } }
  const D = DECREES[G.bout.d]; G.region = 'lists'; $('regn').textContent = REG.lists.name; $('region').className = ''; bannerText('The Lists', D.n + (D.kegs || D.pay || D.meat || D.rowdy ? '. ' + D.s.split('. ')[0].replace(/\.$/, '') : '')); announce(rnd.pick(['LORDS! LADIES! THE REST OF YOU!', `FROM THE HALE FARM! IT IS ${P.name.toUpperCase()}!`, 'PLEASE KEEP YOUR HANDS OFF THE GOOSE!'])); sfx('trumpet', null, null, .9); return true;
}
function joinBout(r) { const S = listsDay(), t = r.bout; if (G.bout || !t) return; S.n = (S.n || 0) + 1; G.bout = newBout({ own: 0, from: r.id, w: t[0], done: t[4], d: clamp(t[3] | 0, 0, DECREES.length - 1) }); walkIn(0); sfx('trumpet', null, null, .6); bannerText('Into the ring', `Beside ${r.name}`); }
function walkIn(far) { P.horse = 0; P.act = P.atk = null; P.roll = 0; P.x = far ? RING.l - 30 : RING.l + 12; P.y = RING.gy; P.iv = far ? 3.4 : 1.6; P.kx = P.ky = 0; P.party.forEach((b, i) => { b.x = P.x - 14 - i * 12; b.y = RING.gy + (i % 2 ? 8 : -8); b.path = null; }); View.snap = 1; }
const announce = t => { const a = G.world.actors.find(a => a.npc === 'aldith'); if (a) say(a, t, 3.4); };

/* ---- the crowd ---- */
function favour(n, why) {
  const B = G.bout; if (!B || B.stage === 'over' || P.dead) return; if (n > 0 && DECREES[B.d].rowdy) n *= DECREES[B.d].rowdy; B.fav = clamp(B.fav + n, 0, 100);
  if (why) { B.why = why; B.whyT = 1.9; B.good = n > 0; } if (n > 0) Crowd.cheer = Math.max(Crowd.cheer, clamp(.16 + n * .04, 0, 1)); else if (n < -4) Crowd.boo = Math.max(Crowd.boo, clamp(-n * .035, 0, .5)); if (B.fav >= 100) adore(B);
}
const rolled = () => { const B = G.bout; if (!B || G.clock - (B.rollT || -9) < .6) return; B.rollT = G.clock; favour(6, 'Lovely footwork!'); heckle('roll', .35); sfx('gasp', null, null, .4); };
function heckle(k, p = 1) { const B = G.bout; if (!B || B.sh && B.sh.t > 0 || rnd() > p || !SHOUTS[k]) return; B.sh = { t: 2.4, s: rnd.pick(SHOUTS[k]), x: clamp(P.x + rnd.range(-80, 80), RING.cx - 150, RING.cx + 150), y: RING.t - 34 - View.cy > (G.boss ? 56 : 24) ? RING.t - 34 : RING.b + 26 }; }
/* from the stand to the sand */
function throwIn(spr, x, y, land, o = {}) { lob(clamp(x + rnd.range(-50, 50), RING.cx - 150, RING.cx + 150), RING.t + 6, x, y, .85 + rnd() * .35, spr, Object.assign({ h: 40, z0: 58, land }, o)); }
const nearMe = (r, pad = 18) => ringAt(P.x + rnd.range(-r, r), P.y + rnd.range(-r, r) * .8, pad);
function adore(B) {
  B.fav = 45; B.laurel++; B.adored = (B.adored || 0) + 1; Crowd.cheer = 1; Crowd.wave = { x: RING.cx - STANDW / 2 - 30 }; sfx('cheer'); bannerText('', 'The crowd adores you'); B.sh = null; heckle('adore'); floatText(P.x, P.y - 40, '+1 laurel', '#a5e86a', 2);
  P.buffs = P.buffs.filter(b => b.id !== 'adored'); P.buffs.push({ id: 'adored', d: ITEMS.adored.buff, t: 14, max: 14 }); recalc(); ring(P.x, P.y, 4, 54, .6, '#ffb0c0', 3);
  for (let i = 0; i < 6; i++) later(.15 + i * .16, () => { if (!G.bout) return; const [x, y] = nearMe(64), k = i < 2 ? 'rose' : i < 4 ? 'ham' : 'coin'; throwIn(k === 'coin' ? 'loaf' : k, x, y, (X, Y) => { if (k === 'coin') treat(X, Y, 'bread', .12); else if (k === 'ham') treat(X, Y, 'ham', .2); else dropItem(X, Y, { id: 'rose', n: 1 }); }); });
}
function cabbage() { const [x, y] = ringAt(P.x + (P.vx || 0) * 30, P.y + (P.vy || 0) * 24, 12); heckle('bored'); sfx('boo', null, null, .7); throwIn('cabbage', x, y, (X, Y) => { burst(X, Y, 4, 'leaf', 12, 70, { up: 70 }); sfx('step', X, Y, 2); if (!P.dead && dist(P.x, P.y, X, Y) < 15) { if (P.roll > 0) favour(4, 'Missed!'); else { hurt(P, 1, null, { kb: 0 }); P.st.slow = Math.max(P.st.slow || 0, .5); floatText(P.x, P.y - 34, 'Bonk', '#a5e86a', 1); } } dropItem(X, Y, { id: 'oldcabbage', n: 1 }); }); }
/* everything the crowd does on its own, whether you are in the ring or only watching somebody else in it */
function crowdTick(dt) {
  const C = Crowd, B = G.bout, far = B && B.own ? null : Net.bout(), on = B || far, st = B ? B.stage : far ? STAGES[far.bout[1]] : null; C.on = on ? 1 : (C.stay = Math.max(0, (C.stay || 0) - dt)) > 0 ? 1 : 0; if (on) C.stay = 22;
  const want = on ? clamp(.42 + Math.max(boutBest(), on.w || 0) * .036, .42, 1) : G.time > 8 * 60 && G.time < 20 * 60 ? .22 : .05; C.full += clamp(want - C.full, -dt * .1, dt * (on ? .22 : .05)); const base = B && st !== 'over' ? B.fav / 100 * .26 : 0; C.cheer = Math.max(base, C.cheer - dt * .5); C.boo = Math.max(0, C.boo - dt * .4); if (C.wave && (C.wave.x += dt * 330) > RING.cx + STANDW / 2 + 40) C.wave = null;
  C.open = C.open || [0, 0]; for (let i = 0; i < 2; i++) { C.open[i] = Math.max(0, C.open[i] - dt); C.gates[i] = clamp(C.gates[i] + (C.open[i] > 0 ? 4 : -2.4) * dt, 0, 1); } const bar = st === 'fight' || st === 'rest' || st === 'intro' && (!B || !B.own || B.t > 1.7); C.shut = clamp(C.shut + (bar ? 3 : -2) * dt, 0, 1); for (const p of RAILS.west) p.solid = bar ? 1 : 0;
  if (!B && far && bar && inRing(P.x, P.y, -6) && !P.dead) joinBout(far);
}

/* ---- the bout, moment by moment ---- */
const boutFoes = () => G.world.actors.filter(a => a.bout && a.kind === 'mob' && !a.dead && !a.D.toy);
const ringMates = () => Net.within((x, y) => inRing(x, y, -2));
function boutTick(dt) {
  crowdTick(dt); if (Loaf.list.length) for (let i = Loaf.list.length - 1; i >= 0; i--) if ((Loaf.list[i].t -= dt) <= 0) Loaf.list.splice(i, 1); const B = G.bout; if (!B) { boutStrip(''); return; }
  if (G.map !== G.world || !['intro', 'over'].includes(B.stage) && !inRing(P.x, P.y, 70)) { endBout('stop'); return; } B.t += dt; if (B.whyT > 0) B.whyT -= dt; if (B.sh && (B.sh.t -= dt) <= 0) B.sh = null; if ((B.hudT -= dt) <= 0) { B.hudT = .1; boutHud(B); }
  if (B.stage === 'over') { if (B.t > 1.7 && !G.fadeDir) fadeTo(() => endBout('fall')); return; } if (!B.own && !guestSync(B)) return;
  /* two people opened a bout in the same breath: the younger one becomes a guest */
  if (B.own && Net.crowd && (B.twoT = (B.twoT || 0) - dt) <= 0) { B.twoT = .4; const r = Net.bout(); if (r && Net.older(r)) { dropFoes(); B.own = 0; B.from = r.id; } }
  if (B.stage === 'intro') { if (B.t < (B.own ? 1.75 : .6)) { P.roll = 0; P.rollCd = Math.max(P.rollCd || 0, .05); P.aim = angLerp(P.aim, 0, .2); steer(P, RING.l + 86, RING.gy, 88, dt); } if (B.own && B.t > 3.3) nextWave(B); else if (!B.own && B.t > .8) B.stage = 'fight'; if (B.t < 1.75) return; }
  if (B.stage === 'fight' || B.stage === 'rest' || B.stage === 'intro') { P.x = clamp(P.x, RING.l + 7, RING.r - 7); P.y = clamp(P.y, RING.t + 12, RING.b - 3); if (P.horse) P.horse = 0; }
  if (B.stage === 'fight') { B.fav = Math.max(0, B.fav - dt * .8); if (B.fav <= 0 && (B.booT = (B.booT ?? 2) - dt) <= 0) { B.booT = 5; cabbage(); } if (P.hp < P.maxHp * .3) heckle('low', dt * .4); else if (rnd() < dt * .05) heckle(champOf(B.w) || 'kill'); }
  if (B.stage === 'fight' && champOf(B.w)) { const c = boutFoes().find(m => m.boss), f = c ? c.hp / c.maxHp : 1; if (!c || f > (B.bf ?? 1)) B.bf = f; else if (B.bf - f > .06) { B.bf = f; favour(3); } }
  if (B.stage === 'choice' && P.x < RING.l - 9) { endBout('walk'); return; } if (B.own) masterTick(B, dt);
}
function masterTick(B, dt) {
  if (B.stage === 'fight') {
    const L = boutFoes(), n = ringMates(); B.left = L.length + B.Q.length; B.idle += dt; if (B.Q.length && (B.gap -= dt) <= 0 && L.length < 4 + Math.floor(B.w / 4) + n * 2) { B.gap = .38; sendIn(B, B.Q.shift()); }
    if ((B.look = (B.look || 0) - dt) <= 0) { B.look = .4; for (const m of L) { if (m.D.boss) continue; const ok = m.tgt && !m.tgt.dead && G.world.actors.includes(m.tgt) && inRing(m.tgt.x, m.tgt.y, 2); if (!ok) { let b = null, bd = 1e9; for (const a of G.world.actors) if (a.team === 0 && !a.dead && inRing(a.x, a.y, 2)) { const d = dist(a.x, a.y, m.x, m.y) + (a === P ? 0 : 30); if (d < bd) { bd = d; b = a; } } m.tgt = b; } if (m.tgt && (m.state === 'idle' || m.state === 'home')) m.state = 'chase'; } }
    for (const m of L) if (!(m.act && m.act.leap)) { m.x = clamp(m.x, RING.l + 8, RING.r - 8); m.y = clamp(m.y, RING.t + 12, RING.b - 4); } if (B.idle > 22) { B.idle = 12; for (const m of L) if (!m.boss && dist(m.x, m.y, P.x, P.y) > 70) { burst(m.x, m.y, 8, 'dust', 14, 60); m.x = RING.cx + rnd.range(-40, 40); m.y = RING.cy + rnd.range(-30, 30); m.state = 'chase'; } }
    const boss = L.find(m => m.boss); if (boss && boss.type === 'goose' && (B.loafT = (B.loafT ?? 12) - dt) <= 0) { B.loafT = 17 + rnd() * 6; const [x, y] = ringAt(RING.cx + rnd.range(-110, 110), RING.cy + rnd.range(-60, 60), 24); cast(boss, 'loaf', clamp(x, RING.cx - 150, RING.cx + 150), RING.t + 6, x, y); }
    if (!B.left && (B.clear = (B.clear || 0) + dt) > .5) waveDone(B);
  } else if (B.stage === 'rest') { if (B.t > 4.6) nextWave(B); }
  else if (B.stage === 'choice') { const on = Math.hypot(P.x - RING.cx, (P.y - RING.cy) / SQ) < 27; if (!B.arm && (B.t > 3.5 || !on && B.t > 1)) B.arm = 1; if (B.arm && on) { B.hold += dt; if (rnd() < .3) part(P.x + rnd.range(-20, 20), P.y + rnd.range(-14, 14), 0, 0, 0, 40, .5, '#ffe27a', 1, 0); if (B.hold > 1.1) nextWave(B); } else B.hold = Math.max(0, B.hold - dt * 2); }
}
function nextWave(B) {
  B.w++; B.stage = 'fight'; B.t = B.clear = B.hurt = B.hold = B.arm = B.idle = 0; B.booT = B.loafT = undefined; const W = waveAt(B.w), D = DECREES[B.d], cyc = Math.floor((B.w - 1) / WAVES.length), n = ringMates(); B.Q = [];
  if (W.boss) { B.Q.push(W.boss); B.gap = 1.6; sfx('trumpet', null, null, .9); announce({ nan: 'BIG NAN TROTTER! ALSO DOES WEDDINGS!', goose: 'OH NO! WHO LET HER IN?', osbert: 'SIR OSBERT PELL! NEVER ONCE UNHORSED! HE SAYS!' }[W.boss]); }
  else { for (const [t, k] of W.m) { const big = MOBS[t].hpM > 1.6; for (let i = Math.round((k + (big ? 0 : Math.floor(B.w / 6))) * (1 + cyc * .25) * (1 + n * .4)); i > 0; i--) B.Q.push(t); } if (B.w > 2) B.Q.sort(() => rnd() - .5); B.gap = 1; if (B.w > 5 && rnd() < .55) B.nick = B.Q[B.Q.length - 1]; else B.nick = null; if (B.w === 1) heckle('start'); }
  bannerText(`Wave ${B.w}`, W.boss ? W.n + '. ' + W.s : `${W.n}. ${W.s}`); const kegs = D.kegs || (B.w > 2 && !W.boss && rnd() < .38 ? rnd.int(1, 2) : 0), have = G.world.actors.filter(a => a.type === 'powder' && a.bout && !a.dead).length;
  for (let i = have; i < kegs; i++) for (let k = 0; k < 12; k++) { const x = RING.cx + rnd.range(-125, 125), y = RING.cy + rnd.range(-62, 62); if (dist(x, y, P.x, P.y) < 70 || dist(x, y, RING.cx, RING.cy) < 34 || G.world.actors.some(a => a.type === 'powder' && dist(a.x, a.y, x, y) < 50)) continue; spawnMob('powder', x, y, G.world, { plain: 1, bout: 1 }); burst(x, y, 2, 'dust', 10, 50); break; }
}
function sendIn(B, type) {
  const D = MOBS[type], beast = !D.look && !D.boss, east = !D.boss && rnd() < (beast ? .6 : .25), x = east ? RING.r - 16 : RING.cx + rnd.range(-14, 14), y = east ? RING.gy + rnd.range(-11, 11) : RING.t + 17, d = DECREES[B.d], m = spawnMob(type, x, y, G.world, { plain: 1, bout: 1 }); setMobLevel(m, boutLvl(B.w) + (D.boss ? 1 : 0)); m.home = [RING.cx, RING.cy]; m.tgt = P; if (!D.boss) m.dmg *= B.w < 5 ? .68 : .78; m.xp *= D.boss ? .7 : .6; m.cd = .7 + rnd(); Crowd.open[east ? 1 : 0] = D.boss ? 2.4 : 1;
  if (d.hp || !D.boss && D.hpM > 1.6) m.maxHp = m.hp = Math.round(m.hp * (d.hp || 1) * (!D.boss && D.hpM > 1.6 ? .66 : 1)); if (d.spd) m.spd *= d.spd; if (B.nick === type && !B.Q.includes(type)) { B.nick = null; m.elite = 1; m.name = rnd.pick(NICKS); m.maxHp = m.hp = Math.round(m.hp * 2.2); m.dmg *= 1.25; m.xp *= 3; m.mass *= 1.4; m.tall += 4; chat('sys', `${m.name} has entered the ring.`); }
  if (D.boss) { m.wait = 1; heckle(type); } else { m.state = 'chase'; m.kx = east ? -120 : 0; m.ky = east ? 0 : 110; m.emo = ['!', .6]; } burst(x, y, 3, 'dust', 8, 50, { up: 40 }); sfx('crumble', x, y, .3); return m;
}
/* a wave is over: what it was worth, and what the crowd made of it */
const LAURELS = [3, 5, 8];
function payWave(B, w) {
  const champ = w % 5 === 0, D = DECREES[B.d], g = Math.round((10 + P.lvl * 3.2) * (1 + w * .12) * (.6 + B.fav / 100 * .9) * B.kick * (D.pay || 1) * (champ ? 4 : 1)); B.gold += g; if (champ) B.laurel += Math.max(1, Math.round((LAURELS[w / 5 - 1] || 8) * B.dull)) + (B.first && w === 5 ? 2 : 0); B.done = w; floatText(P.x, P.y - 34, `+${g} to the purse`, '#ffe27a', 1); sfx('coin');
  const S = listsDay(); if (w > (S.best || 0)) { if (S.best > 0 || w > 4) B.record = 1; S.best = w; } S.due = [Math.round(B.gold / 2), Math.ceil(B.laurel / 2)]; if (!B.hurt) favour(12, 'Not a scratch!'); B.hurt = 0; Crowd.cheer = Math.max(Crowd.cheer, .7); sfx('cheer', null, null, champ ? 1 : .55);
  if (P.hp < P.maxHp * .75) for (let i = 0; i < (P.hp < P.maxHp * .45 ? 3 : 2); i++) later(.7 + i * .35, () => { if (!G.bout || P.dead) return; const [x, y] = nearMe(44); throwIn(i % 2 ? 'loaf' : 'ham', x, y, (X, Y) => treat(X, Y, i % 2 ? 'bread' : 'ham', .17)); });
}
function waveDone(B) {
  payWave(B, B.w); B.t = 0; B.stage = B.w % 5 ? 'rest' : 'choice'; for (const z of G.zones.slice()) if (z.src && z.src.team === 1) G.zones.splice(G.zones.indexOf(z), 1);
  if (B.stage === 'choice') { Crowd.wave = { x: RING.cx - STANDW / 2 - 30 }; announce(rnd.pick(['THE GATE IS OPEN! TAKE THE MONEY! OR DO NOT!', 'STAY OR GO? THE STAND SAYS STAY! THE STAND WOULD!'])); }
}
/* friends: the wave, the stage and the pay come from whoever opened the bout */
function guestSync(B) {
  const r = Net.peers.get(B.from), t = r && r.bout, q = Net.bout(); if (r) B.host = r.name;
  /* whoever ran it is down, or gone: the next in line runs it from here, and everybody else follows them */
  if (!r || q !== r) { if (q) { B.from = q.id; B.lone = 0; } else if ((B.lone = (B.lone || 0) + G.dt) > .15 + Net.elders((x, y) => inRing(x, y)) * 1.3) seize(B); return true; } B.lone = 0;
  B.w = t[0]; B.left = t[2]; if (B.stage !== 'intro') { const s = STAGES[t[1]]; if (s && s !== 'over' && s !== 'intro' && s !== B.stage) { B.stage = s; B.t = 0; if (s === 'fight') { B.hurt = 0; const W = waveAt(B.w); bannerText(`Wave ${B.w}`, `${W.n}. ${W.s}`); } } } while (B.done < t[4]) payWave(B, B.done + 1); return true;
}
function seize(B) {
  B.own = 1; B.from = null; B.Q = []; B.gap = 1; B.idle = B.clear = B.hold = B.arm = B.lone = 0; Net.seize(m => m.bout); if (B.stage === 'fight' && !boutFoes().length) { B.w = Math.max(0, B.w - 1); B.stage = 'rest'; B.t = 2.4; }
  const n = B.host || 'Your friend'; bannerText('', `${n} is out. The ring is yours`); chat('sys', `${n} is out of the ring. You fight on.`);
}
const dropFoes = () => { const W = G.world; for (const a of W.actors.slice()) if (a.bout && !a.puppet) { burst(a.x, a.y, 8, 'dust', 12, 60); W.actors.splice(W.actors.indexOf(a), 1); } };
/* one of theirs is down */
function boutFell(b, a) {
  const B = G.bout; if (!B || b.D.toy) return; B.idle = 0; B.kills++; const mine = a && (a === P || a.party); if (!mine) return; B.k = G.clock - (B.kT || -9) < 2.6 ? B.k + 1 : 1; B.kT = G.clock; const k = B.k;
  favour(b.boss ? 20 : 4 + Math.min(3, k - 1) * 2, b.boss ? 'What a finish!' : b.elite ? `Goodbye, ${b.name}!` : k > 3 ? 'A massacre!' : k > 2 ? 'Three in a row!' : k > 1 ? 'And another!' : ''); if (k > 2) sfx('cheer', null, null, .3); heckle('kill', .22);
  if (DECREES[B.d].meat && !b.boss && !b.puppet) treat(b.x, b.y, 'ham', .1);
}
function boutLoot(b) { if (b.elite) { dropGold(b.x, b.y, 14 + b.lvl * 5); dropItem(b.x, b.y, rollGear(clamp(Math.floor(b.lvl / 7), 0, 4), .5), { shine: 1 }); } if (rnd() < .1) treat(b.x, b.y, 'ham', .1); }
function boutHurt(a) { const B = G.bout; if (!B || !a) return; B.hurt = 1; favour(-5, 'Ooh, that looked sore'); heckle('hurt', .3); if (rnd() < .4) sfx('gasp', null, null, .5); }
/* you went down in the ring. Nobody dies here. It is a matter of paperwork */
function boutDown(a) {
  const B = G.bout; if (!B) return false; if (B.stage === 'over') return true; P.st = {}; P.act = P.atk = null; P.roll = 0; sfx('die'); sfx('gasp'); shake(6); FX.flash = 1; FX.flashC = '#4a0c18'; burst(P.x, P.y, 10, 'blood', 24, 110, { life: .9 }); P.buffs = P.buffs.filter(b => b.id !== 'adored'); B.stage = 'over'; B.t = 0; B.by = a && a.name || 'the ring'; if (B.own && ringMates()) { dropFoes(); B.own = 0; } Crowd.cheer = .5; bannerText('Down!', 'Somebody fetch the white tent'); return true;
}
function endBout(how) {
  const B = G.bout, W = G.world, S = listsDay(); if (!B) return; G.bout = null; boutStrip(''); const full = how === 'walk', g = Math.round(B.gold * (full ? 1 : .5)), l = full ? B.laurel : Math.ceil(B.laurel / 2);
  if (B.own) dropFoes(); for (const z of G.zones.slice()) if (z.src && z.src.team === 1) G.zones.splice(G.zones.indexOf(z), 1); if (W.bombs) W.bombs = W.bombs.filter(b => !b.go); W.projs = W.projs.filter(p => p.team !== 1); G.lobs.length = Loaf.list.length = 0; for (const d of W.drops) if (d.bite && d.t < 160) d.t = 160;
  P.buffs = P.buffs.filter(b => b.id !== 'adored'); S.due = 0; if (how === 'fall') { P.dead = 0; P.hp = Math.round(P.maxHp * .6); P.x = 118.2 * 16; P.y = 157.3 * 16; P.aim = Math.PI / 2; P.iv = 2; P.party.forEach((b, i) => { b.x = P.x - 16 + i * 14; b.y = P.y + 10; b.path = null; }); G.cam.x = P.x; G.cam.y = P.y; } else if (how === 'yield') { P.x = RING.l - 26; P.y = RING.gy; P.iv = 1; } recalc();
  if (g) gold(g); if (l) { const k = giveItem('laurel', l, { quiet: 1 }); if (k > 0) dropItem(P.x, P.y, { id: 'laurel', n: k }); } let bet = null; if (S.bet) { const [w, n, o] = S.bet; S.bet = null; const won = B.done >= w; bet = { w, n, won, get: Math.round(n * o) }; if (won) gold(bet.get); }
  if (how !== 'stop') G.time = Math.max(G.time, Math.min(25 * 60, G.time + 30 + B.done * 8)); B.adored && bump('adored', B.adored); saveGame(); Bus.emit('inv'); const R0 = { how, waves: B.done, best: S.best || 0, record: B.record, gold: g, laurel: l, lost: B.gold - g, bet, kills: B.kills, by: B.by, adored: B.adored || 0 }; G.lastBout = R0; if (how === 'stop') { if (g || l) chat('sys', `You left the Lists in a hurry. They sent half your purse after you: ${g} gold.`); return; } UI.boutOver(R0); if (full) { sfx('cheer'); Crowd.cheer = 1; }
}
/* the page was closed in the middle of a bout: half the purse was kept for you */
function boutDue() { const S = G.stats.lists; if (!S || !S.due) return; const [g, l] = S.due; S.due = 0; if (g > 0) gold(g); if (l > 0) giveItem('laurel', l, { quiet: 1 }); if (g > 0) later(3, () => { chat('sys', `The Lists kept half your purse for you: ${g} gold.`); toast(`${g} gold`, ['coin'], 'Your purse from the Lists'); }); }
function boutReset() { G.bout = null; G.lobs.length = Loaf.list.length = 0; petReset(); Object.assign(Crowd, { full: .22, cheer: 0, boo: 0, wave: null, shut: 0, on: 0, stay: 0, open: [0, 0] }); Crowd.gates[0] = Crowd.gates[1] = 0; for (const p of RAILS.west) p.solid = 0; boutStrip(''); }
/* what friends need to know: wave, stage, foes left, decree, waves done, best */
const boutWire = () => { const B = G.bout, b = boutBest(); return B && B.own ? [B.w, STAGES.indexOf(B.stage), B.left, B.d, B.done, b] : b ? [0, null, 0, 0, 0, b] : 0; };

/* ---- bread, thrown on purpose ---- */
const gooseHere = () => G.bout && G.world.actors.find(a => a.type === 'goose' && !a.dead && inRing(a.x, a.y, 20)); let loafCd = 0;
const loafReady = () => G.clock > loafCd && countItem('bread') > 0 && !!gooseHere();
function throwLoaf() { const g = gooseHere(); if (!g || !takeItem('bread', 1)) return false; loafCd = G.clock + 1; const d = clamp(dist(G.mouse.wx, G.mouse.wy, P.x, P.y), 40, 110), [x, y] = ringAt(P.x + Math.cos(P.aim) * d, P.y + Math.sin(P.aim) * d, 16); sfx('swing', P.x, P.y); if (g.puppet) Net.loaf(g, x, y); else cast(g, 'loaf', P.x, P.y, x, y); return true; }
Object.assign(MOVE, {
  loaf(m, x0, y0, x, y) { lob(x0, y0, x, y, .7, 'loaf', { h: 50, z0: y0 < RING.t + 10 ? 58 : 14, spin: 10, land: dropLoaf }); },
  nibble(m, x, y) { let i = -1, bd = 20; Loaf.list.forEach((l, k) => { const d = dist(l.x, l.y, x, y); if (d < bd) { bd = d; i = k; } }); if (i >= 0) Loaf.list.splice(i, 1); m.weakT = G.clock + 3.6; floatText(m.x, m.y - 96, 'Distracted', '#ffe27a', 2); }
});

/* ---- on the stage and over it ---- */
function drawBout(g, X, Y) {
  for (const l of Loaf.list) { const s = projSprite('loaf', 0); g.drawImage(s, Math.round(l.x - X) - s.ax, Math.round(l.y - Y) - s.ay - 2); } const B = G.bout; if (!B || G.map !== G.world) return; const L = View.labels; if (B.sh) L.push([B.sh.x, B.sh.y, B.sh.s, null, 1, 'say']); if (B.stage !== 'choice') return;
  const x = RING.cx - X, y = RING.cy - Y, u = clamp(B.hold / 1.1, 0, 1), k = reduceMotion ? 0 : Math.round(Math.sin(G.clock * 4) * 1.4); g.fillStyle = 'rgba(255,216,74,.2)'; pxEll(g, x, y, 26, 26 * SQ); if (u > 0) { g.fillStyle = 'rgba(255,216,74,.5)'; pxEll(g, x, y, 26 * u, 26 * SQ * u); } g.fillStyle = '#ffd84a'; pxRing(g, x, y, 27 + k, (27 + k) * SQ, 2);
  const r = !B.own && Net.peers.get(B.from); L.push([RING.cx, RING.cy - 30, B.own ? `Stand here for wave ${B.w + 1}` : `${r ? r.name : B.host || 'Your friend'} decides if there is a wave ${B.w + 1}`, '#ffe27a', 1]); L.push([RING.l + 34, RING.gy - 12, `Walk out with ${fmt(B.gold)} gold`, '#9fe88a', 1]);
}
function boutHud(B) {
  let h = $('bout'); if (!h) { h = document.createElement('div'); h.id = 'bout'; h.innerHTML = '<div class="bt"><b></b><span></span><em></em></div><div class="fv"><i></i><s></s></div><u></u><button class="btn">Yield</button>'; $('vit').insertBefore(h, $('party')); h.querySelector('button').onclick = () => UI.yield(); }
  const [b, s, e] = h.querySelectorAll('.bt > *'), put = (q, t) => { if (q.h !== t) { q.h = t; q.innerHTML = t; } }; put(b, B.w ? `Wave ${B.w}` : 'The Lists'); put(s, B.stage === 'fight' ? champOf(B.w) ? 'Champion' : B.left ? `${B.left} left` : 'Clear' : B.stage === 'rest' ? 'Breathe' : B.stage === 'choice' ? 'Your call' : ''); put(e, `${ic(['coin'], 's')}${fmt(B.gold)}${B.laurel ? ic(ITEMS.laurel, 's') + B.laurel : ''}`);
  const f = h.querySelector('.fv i'); f.style.width = Math.round(B.fav) + '%'; const m = B.fav > 74 ? 'hot' : B.fav < 16 ? 'cold' : ''; if (f.className !== m) f.className = m; const w = h.querySelector('u'); put(w, B.stage === 'choice' ? 'Middle: fight on. Gate: walk out.' : B.whyT > 0 && B.why ? esc(B.why) : B.fav < 16 ? 'The crowd is bored' : 'Crowd favour'); w.className = B.whyT > 0 ? B.good ? 'up' : 'dn' : ''; const c = 'on' + (G.boss ? ' low' : '') + (B.stage === 'choice' ? ' wide' : '') + (B.stage === 'over' || B.stage === 'intro' ? ' quiet' : ''); boutStrip(c);
}
const boutStrip = c => { const h = $('bout'); if (!h || h.className === c) return; h.className = c; document.body.classList.toggle('inbout', !!c); };

/* ---- the people and the props of the place ---- */
Object.assign(NPCS, {
  aldith: { tone: .92, name: 'Dame Aldith Crane', role: 'Mistress of the Lists', x: 108.4, y: 142.6, look: L_({ skinR: R.skinB, hair: 'bun', hairR: R.white, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, tabR: R.red, tab2R: R.yellow, capeR: R.yellow }), loves: ['rose', 'victoryroll'], likes: ['roast', 'ale', 'stew', 'ham'], talk: ['NINETEEN YEARS I STOOD NEXT TO THE TRUMPET! Sorry. Nineteen years I stood next to the trumpet.', 'The trick is to look as if you meant it. The crowd forgives anything you meant.', 'EAT FIRST! Then fight! Then eat! I have it on a cushion!', 'Roll THROUGH the blow, not away from it. They stand up for that. I have seen grown men stand up for that.'] },
  crake: { tone: .74, name: 'Nathaniel Crake', role: 'Takes bets, and offence', x: 114.7, y: 157.1, look: L_({ skinR: R.skinA, hair: 'short', hairR: R.black, beard: 'short', top: 'tunic', topR: R.purple, helm: 'cap', helmR: R.purple }), loves: ['goldegg', 'goldcarp'], likes: ['ale', 'ruby', 'sapphire'], talk: ['I take bets. I also take offence.', 'I once gave eleven to one against the goose. I live in a smaller house now.', 'It is not gambling. It is having an opinion with a number on it.', 'Everybody says they will stop at wave five. I have a boat because of those people.'] }
});
Object.assign(HELLO, { aldith: 'WELCOME TO THE LISTS! Oh. You are close by. Aldith Crane. I jousted until my knees retired, and then I stood next to a trumpet. Waves of whatever the Watch has caught, a champion every fifth, and a crowd that pays by how much it likes you. The first bout is free. PEOPLE GENERALLY REGRET IT ANYWAY!', crake: 'Crake. I take bets. I also take offence, so mind how you look at the hat. You tell me how far you will get, I tell you what it is worth, and then we both find out.' });
Object.assign(QUESTS, {
  lists: { name: 'Where People Can See', by: 'aldith', after: 'boar', lvl: 5, goal: [['boss', 'nan', 1, 'Beat Big Nan Trotter, on wave 5 of the Lists']], text: 'YOU HIT THINGS! I have heard! Come and hit them where people can see. Four waves, then Big Nan. She does weddings, funerals and fifth rounds. After her the gate opens, and you walk out with your purse or you stay and risk half of it. The first go is FREE. Try not to bleed on the sign.', done: 'YOU BEAT NAN! Nobody beats Nan! She catered both my weddings! Here. And there is worse behind her, if you are staying. There is SO much worse.', rew: { gold: 260, items: [['laurel', 4], ['victoryroll', 2]], xp: { vitality: 220, arms: 180 } } },
  goose: { name: 'Nobody Invited Her', by: 'rosamund', after: 'lists', lvl: 8, goal: [['boss', 'goose', 1, 'Beat the Goose, on wave 10 of the Lists']], text: 'There is a goose. It has been in the stores, the chapel and my chair. Nobody will admit to inviting it. Dame Aldith has lured it as far as the tenth wave of the Lists, where I am told it is winning. I should like it to stop. Take bread. It cannot walk past bread.', done: 'It has gone? Truly? The cook is singing. ...What is that in your bag, and why is it humming? No. Do not tell me. I was never here.', rew: { gold: 900, items: [['laurel', 6], ['seal', 4]], xp: { vitality: 420, arms: 300 } } },
  joust: { name: 'Never Once Unhorsed', by: 'aldith', after: 'goose', lvl: 11, goal: [['boss', 'osbert', 1, 'Beat Sir Osbert Pell, on wave 15 of the Lists']], text: 'WAVE FIFTEEN! Sir Osbert Pell! Fifty years in the saddle, NEVER ONCE UNHORSED, and he tells everybody! He told me at my own funeral! Long story! Get him off that horse. There is a cape in my drawer for whoever manages it. It has been in there since I was forty.', done: 'UNHORSED! Did you hear it land? Like a kitchen falling down a well! Here. The cape. It is red, so it will not show. Wear it in good health, CHAMPION.', rew: { gold: 1800, items: [['cape_champ', 1], ['laurel', 8]], xp: { vitality: 800, arms: 600 } } }
});
for (const k of CHAMPS) POI.boss[k] = [RING.l / 16 - 1, RING.gy / 16];
item('rose', { name: 'Thrown Rose', type: 'mat', val: 30, ic: ['rose'], desc: 'Somebody meant it. Makes a good present.' });
NPCS.marta.likes.push('rose'); NPCS.rosamund.likes.push('rose'); NPCS.tobin.likes.push('oldcabbage');
NPCS.aldith.extra = () => { if (fairDay()) return []; const r = Net.bout(); return r ? [[`Join ${r.name}`, () => joinBout(r), 'g']] : [['Into the ring', () => UI.lists(), 'g']]; };
NPCS.crake.extra = () => fairDay() ? [] : [['Place a wager', () => UI.bets(), 'g']];
const patchCost = () => r5(6 + P.lvl * 3);
Object.assign(ACTS, {
  lists: { label: () => { const r = Net.bout(); return r ? `Join ${r.name}` : 'Enter the Lists'; }, when: () => !G.bout, fn: () => { const r = Net.bout(); if (r) joinBout(r); else UI.lists(); } },
  prizes: { label: () => 'Prize tent', when: () => !G.bout, fn: () => UI.prizes() },
  patch: { label: () => P.hp < P.maxHp ? `Be patched up (${patchCost()} gold)` : 'The white tent', when: () => !G.bout, fn: () => { if (P.hp >= P.maxHp) { hint('You look fine. Suspiciously fine.'); return; } const c = patchCost(); if (P.gold < c) { hint('No gold, no bandage.'); sfx('no'); return; } gold(-c); P.hp = P.maxHp; P.st = {}; sfx('eat'); burst(P.x, P.y, 14, 'heal', 18, 50, { grav: -30 }); floatText(P.x, P.y - 28, 'Good as new, nearly', '#a5e86a', 1); } }
});
/* two dummies by the white tent that like being hit */
function listsFolk() { for (const [x, y] of [[122.2, 154.2], [124, 154.8]]) spawnMob('dummy', x * 16, y * 16, G.world, { plain: 1, local: 1 }); }
/* the horse and the goose egg: things from the Lists that follow you home */
function listsMorning(rep) { const W = G.world; for (const p of W.props) if (p.pk === 'goldgoose' && G.map === W) dropItem(p.x, p.y + 6, { id: 'goldegg', n: 1 }, { t: -9999, shine: 1 }); if (countItem('gooseegg') && !G.stats.pet) { takeItem('gooseegg', 1); G.stats.pet = 1; giveItem('beatrice', 1, { quiet: 1 }); rep.note = 'The egg in your bag has hatched. She has already bitten the bedpost. You will call her Beatrice.'; } }
