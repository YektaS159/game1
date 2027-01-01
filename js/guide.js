'use strict';
/* The guide: walks a newcomer through their first morning, speaks up once when something is new, and points the way to whatever the chosen quest wants. */
const Guide = { marks: [], goal: null, far: 0, tip: null, line: [], t: 0, gt: 0, sig: '', want: new Set(), soil: null, foes: 0, wait: 0 };
const KB = k => `<kbd>${k}</kbd>`, gE = w => `<span class="nb">${Input.touch ? `tap <b>${w}</b>` : `press ${KB('E')}`}.</span>`, gUse = () => Input.touch ? 'Tap <b>Use</b>' : 'Click';
const barSlot = f => { for (let i = 0; i < 10; i++) { const s = P.inv[i]; if (s && f(ITEMS[s.id], s)) return i; } return -1; };
const slotKey = i => Input.touch ? 'Tap it on your bar' : `Press ${KB((i + 1) % 10)}`;
const homely = L => L.map(([x, y]) => [x, y + HOME_DY]), PLOT = homely([[59, 111], [60, 111], [61, 111], [59, 112], [60, 112], [61, 112]]), OLDCROPS = homely([[59, 109], [60, 109], [61, 109]]);
const inLand = k => G.map === G.world && landOf(P.x, P.y) === k, overPortal = k => [PORTALS[k].x, PORTALS[k].y - 52];

/* what the last owner left in the ground */
function oldCrops() { for (const [x, y] of OLDCROPS) G.world.soil.set(y * G.world.w + x, { w: 0, f: null, c: { id: 'turnip', a: 3 } }); }

/* on the road to the drawbridge three thieves smell the turnips, and one of them has something good. It is the only fight on that road, and there is never one at home */
function ambush() {
  if (!inLand('valley')) return; Guide.foes = 3; const W = G.world, fam = myArm();
  for (let i = 0; i < 3; i++) { const p = openSpot(P.x + [-170, -120, 150][i], P.y + [40, 96, 84][i], 34), m = spawnMob('rat', p[0], p[1], W, { plain: 1, thief: 1 }); setMobLevel(m, 1); m.dmg *= .6; m.tgt = P; m.state = 'chase'; m.emo = ['!', 1.4]; if (!i) { m.elite = 1; m.name = 'Whiskers the Grain Thief'; m.maxHp = m.hp = Math.round(m.hp * 2.6); m.loot = fam; } burst(p[0], p[1], 6, 'leaf', 12, 60, { up: 90 }); }
  bannerText('Rats!', 'They have smelled the turnips'); sfx('squeak'); later(.25, () => sfx('squeak')); shake(2);
}
function thiefDown(m) { Guide.foes = Math.max(0, Guide.foes - 1); if (m.loot) { dropItem(m.x, m.y, { id: m.loot + '0', n: 1, q: 2, aff: [['leech', 1]] }, { shine: 1 }); dropItem(m.x, m.y, { id: 'fert', n: 5 }); } else dropItem(m.x, m.y, { id: 'meat', n: 1 }); }

/* each step: what to say, which tiles or places to mark, which slot to light up, and when it is done */
/* the weapon has a button of its own */
const draw1 = () => armed() || !P.eq.weapon ? null : { slot: 'weapon', say: `${Input.touch ? 'Tap the weapon button' : 'Press ' + KB('X')} to draw your weapon.`, ic: IT(P.eq.weapon).ic };
const need = (f, icon, name) => { const i = barSlot(f); return i < 0 || P.hot === i && !armed() ? null : { slot: i, say: `${slotKey(i)} to take out your ${name}.`, ic: icon }; };
const STEPS = [
  { id: 'walk', land: 'home', ic: ['boots', { m: 'leather' }], say: () => Input.touch ? 'Slide your left thumb anywhere to walk.' : `${KB('W')}${KB('A')}${KB('S')}${KB('D')} or the arrow keys to walk.`, done: () => Guide.far > 46 },
  { id: 'old', land: 'home', ic: ['crop', 'turnip'], say: () => `Old Hale left something growing. Stand by it and ${gE('Harvest')}`, marks: s => s.ripe, done: s => !s.ripe.length },
  { id: 'till', land: 'home', ic: ['held', { type: 'hoe', m: 'copper' }], first: () => need(I => I.tool === 'hoe', ['held', { type: 'hoe', m: 'copper' }], 'hoe'), say: () => `${gUse()} on bare earth to till it.`, n: () => gCount(0), marks: s => PLOT.filter(([x, y]) => !G.world.soil.has(y * G.world.w + x)).slice(0, 6 - gCount(0)[0]), done: () => gDone(0) },
  { id: 'plant', land: 'home', ic: ['seed', 'turnip'], first: () => need(I => I.type === 'seed', ['seed', 'turnip'], 'turnip seeds'), say: () => `${gUse()} on the tilled soil to plant.`, n: () => gCount(1), marks: s => s.empty, done: () => gDone(1) || barSlot(I => I.type === 'seed') < 0 },
  { id: 'water', land: 'home', ic: ['held', { type: 'can', m: 'copper' }], first: () => need(I => I.tool === 'can', ['held', { type: 'can', m: 'copper' }], 'watering can'), say: () => P.water > 0 ? 'Water every seedling. Do it each morning and they grow overnight.' : `The can is empty. Fill it at the well: ${gE('Water')}`, n: () => gCount(2), marks: s => s.dry, at: () => P.water > 0 ? null : [71.5 * 16, (104.4 + HOME_DY) * 16], done: () => gDone(2) },
  { id: 'portal', ic: ['portal'], say: () => `They grow while you are out. Step through the portal: walk into the light, or ${gE('Step')}`, at: () => inLand('home') ? overPortal('home') : null, done: () => !inLand('home') },
  { id: 'fight', land: 'valley', ic: ['held', { type: 'sword', m: 'steel' }], start: () => { Guide.foes = 9; }, first: () => Guide.foes < 9 && draw1(), say: () => Guide.foes === 9 ? Guide.wait > 0 ? 'Listen. Something is rustling in the weeds.' : 'Take the road to the drawbridge.' : Guide.foes > 1 ? `${Input.touch ? 'Hold <b>Use</b>' : 'Click'} to swing at them. ${Input.touch ? '<b>Roll</b>' : KB('Space')} rolls out of the way.` : `They flash before they bite. ${Input.touch ? '<b>Roll</b>' : KB('Space')} rolls you clear.`, at: () => { if (Guide.foes === 9) return Guide.wait > 0 ? null : [105 * 16, 138 * 16]; const m = nearestOf(G.map.actors.filter(a => a.thief && !a.dead)); return m && dist(m.x, m.y, P.x, P.y) > 130 ? [m.x, m.y - 10] : null; }, done: () => Guide.foes === 0 || Guide.foes === 9 && G.region === 'town' },
  { id: 'loot', land: 'valley', ic: ['held', { type: 'sword', m: 'gold' }], first: () => { const s = P.inv.find(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon'); if (!s) return null; if (!UI.better || UI.better.s !== s) UI.offer(s); return { slot: -1, say: `Whiskers was hoarding a better weapon. ${Input.touch ? 'Tap <b>Equip</b>' : 'Press ' + KB('G')} to take it up.`, ic: ITEMS[s.id].ic }; }, say: () => 'Walk over the loot to pick it up.', at: () => { const d = lying()[0]; return d && !P.inv.some(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon') ? [d.x, d.y] : null; }, done: () => (P.wep && P.wep.q === 2) || P.eq.weapon && P.eq.weapon.q === 2 || (!lying().length && !P.inv.some(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon')) },
  { id: 'castle', ic: ['scroll'], say: () => 'Lady Rosamund is at the castle, over the drawbridge. Follow the yellow arrow.', done: () => P.done.soil },
  { id: 'work', ic: ['scroll'], say: () => `Anyone with a yellow mark has work for you. <span class="nb">${Input.touch ? 'The scroll button' : KB('J')} shows</span> your list.`, done: () => Object.keys(P.quests).length > 0 }
];
/* what lies about within a short walk */
const lying = () => G.map.drops.filter(d => dist(d.x, d.y, P.x, P.y) < 500);
const gCount = i => { const q = P.quests.soil; return [q ? Math.min(6, q.p[i]) : 6, 6]; }, gDone = i => P.done.soil || gCount(i)[0] >= 6;

/* things worth saying once, the first time they matter */
const TIPS = {
  cook: { ic: ['stew', 'orange'], fits: 1, when: () => inLand('home') && countItem('turnip') > 1 && countItem('meat') > 0, say: () => `Meat and two turnips make a proper stew. Go to the pot by your house and ${gE('Cook')}`, at: () => [67.8 * 16, (103.4 + HOME_DY) * 16] },
  stew: { ic: ['stew', 'orange'], fits: 1, when: () => !P.guide.ate && P.inv.some(s => s && ITEMS[s.id].type === 'food' && ITEMS[s.id].buff), say: () => `${Input.touch ? 'Tap the green food button' : 'Press ' + KB('F')} to eat a cooked meal. It makes you hit harder for a while.` },
  eat: { ic: ['bread'], when: () => P.en < P.maxEn * .22 && bestFood() >= 0, say: () => `Tired? ${Input.touch ? 'Tap the food button' : 'Press ' + KB('F')} to eat. Food gives back energy.` },
  hurt: { ic: ['heart'], now: 1, when: () => P.hp < P.maxHp * .42 && P.hp > 0 && bestFood() >= 0, say: () => `You are hurt. ${Input.touch ? 'Tap the food button' : 'Press ' + KB('F')} to eat something.` },
  special: { ic: ['held', { type: 'halberd', m: 'steel' }], when: () => G.stats.kills >= 4 && P.wep && P.combat > 0, say: () => `${Input.touch ? 'The two small round buttons are' : KB('Q') + ' and ' + KB('R') + ' are'} your weapon's special moves. They cost ${hasMana() ? 'mana' : 'energy'}.` },
  point: { ic: ['heart'], now: 1, when: () => P.pts > 0 && P.combat <= 0, say: () => `You have points to spend on your stats. ${Input.touch ? 'Tap the gold badge' : 'Press ' + KB('K')} to choose what grows.` },
  shield: { ic: ['shield', { m: 'steel' }], when: () => P.cls === 'melee' && P.eq.shield && P.wep && !FAM[IT(P.wep).fam].two && P.combat > 0 && G.stats.kills >= 2, say: () => `${Input.touch ? 'Hold the shield button' : 'Hold the right mouse button or ' + KB('Shift')} to block from the front. Raise it just before the blow and nothing gets through.` },
  mana: { ic: ['gem', 'blue'], when: () => hasMana() && P.mana < P.maxMana * .45, say: () => 'Spells use up the blue bar. It fills by itself. Without it your shots are weak.' },
  meal: { ic: ['fert', 'bone'], when: () => countItem('fert') > 0 && P.done.soil && inFarm(P.x >> 4, P.y >> 4), say: () => 'Bone meal goes on tilled soil. Better soil, better crops.', slot: () => barSlot(I => I.type === 'fert') },
  ripe: { ic: ['crop', 'turnip'], when: s => G.day + G.season > 1 && s && s.ripe.length && inFarm(P.x >> 4, P.y >> 4), say: () => `Your crops are ready. Stand by one and ${gE('Harvest')}` },
  sell: { ic: ['coin'], when: () => G.stats.harvest >= 5 && inFarm(P.x >> 4, P.y >> 4) && P.inv.some(s => s && ITEMS[s.id].type === 'crop'), say: () => 'The crate by your house sells whatever you put in it overnight.', at: () => [FARM.bin[0] * 16, FARM.bin[1] * 16 - 22] },
  dusk: { ic: ['hat', { type: 'straw' }], when: () => G.time > 20 * 60, say: () => 'Night is falling and the dead walk the meadows. Your bed is safe, and crops grow while you sleep.' },
  gear: { ic: ['chest', { m: 'iron' }], when: () => P.inv.some(s => s && ITEMS[s.id].type === 'armor'), say: () => `Armour does nothing in a bag. ${Input.touch ? 'Tap the bag, then tap the armour' : 'Press ' + KB('I') + ' and click it'} to put it on.` },
  skill: { ic: ['scroll'], when: () => Object.values(P.sk).some(s => s.l >= 3), say: () => `A trade grows by doing it: farming, mining, fishing and the rest. ${Input.touch ? 'The heart page of your book' : KB('K')} shows them, under your stats.` },
  way: { ic: ['shard', 'ice'], when: () => G.map === G.world && !!G.map.near(P.x, P.y, 70, p => p.act === 'way'), say: () => 'Touch a waystone once and you can travel to it from any other.' },
  mine: { ic: ['held', { type: 'pick', m: 'iron' }], when: () => G.map.floor > 0, say: () => 'Break rocks to find the ladder down, or clear the floor. Deeper means richer.' },
  boss: { ic: ['heart', 'crimson'], when: () => G.map.actors.some(a => a.boss && !a.dead && dist(a.x, a.y, P.x, P.y) < 250), say: () => 'That is a boss. Eat first, watch for the red ground, and roll through it.' },
  mach: { ic: ['prop', ['m_cask', .84]], when: () => !P.guide.mach && P.inv.some(s => s && MACH[s.id]), say: () => { const M = MACH[P.inv.find(s => s && MACH[s.id]).id]; return `Set the ${M.name.toLowerCase()} down on your land. ${M.d}`; }, slot: () => barSlot(I => MACH[I.id]) },
  orders: { ic: ['seal'], when: () => P.quests.kitchen && G.map === G.world && dist(P.x, P.y, 100.4 * 16, 105.6 * 16) < 150, say: () => 'The castle posts orders on this notice board every morning. They pay in gold and in seals.' },
  pair: { ic: ['bottle', 'crimson'], when: () => P.inv.some(s => s && ITEMS[s.id].drink && ITEMS[s.id].buff) && P.buffs.some(b => !ITEMS[b.id].drink), say: () => 'One meal and one drink work at a time. Pick the pair that suits the fight.' },
  glass: { ic: ['cloche'], when: () => countItem('cloche') > 0 && inFarm(P.x >> 4, P.y >> 4), say: () => 'Set a glass cloche on tilled soil and anything will grow under it, even in winter. Marta stocks every seed now.', slot: () => barSlot(I => I.id === 'cloche') },
  rain: { ic: ['held', { type: 'can', m: 'copper' }], when: () => G.rain && G.map === G.world && G.time < 12 * 60, say: () => 'Rain waters your crops for you today.' }
};

/* ---- where the chosen quest leads ---- */
const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const wayTo = g => { if (g.via) return 'through the portal'; const d = dist(P.x, P.y, g.x, g.y) / 16; return d < 6 ? 'right here' : `${Math.round(d)} paces ${DIRS[Math.round(Math.atan2(g.y - P.y, g.x - P.x) / (TAU / 8) + 8) % 8]}`; };
/* how far it is on foot: whatever lies in the other land is reached through the portal */
const onFoot = (x, y) => { const a = landOf(P.x, P.y), b = landOf(x, y), p = PORTALS[a], q = PORTALS[b]; return a === b ? dist(x, y, P.x, P.y) : dist(P.x, P.y, p.x, p.y) + dist(q.x, q.y, x, y); };
const nearestOf = L => { let b = null, bd = 1e9; for (const a of L) { const d = onFoot(a.x, a.y); if (d < bd) { bd = d; b = a; } } return b; };
Guide.find = id => {
  const q = QUESTS[id], W = G.world; if (!q || !P.quests[id]) return null; const mine = { x: POI.mine[0] * 16, y: POI.mine[1] * 16, n: 'The Old Delve' }, field = { x: 62 * 16, y: (112 + HOME_DY) * 16, n: 'Your field', wide: 1 };
  if (questReady(id)) return q.by === 'board' ? { x: 100.4 * 16, y: 105.6 * 16, n: 'Notice board' } : { x: NPCS[q.by].x * 16, y: NPCS[q.by].y * 16, n: NPCS[q.by].name, npc: 1 };
  const g = q.goal.find((g, i) => goalNow(id, i) < g[2]); if (!g) return null; const k = g[1], who = n => ({ x: NPCS[n].x * 16, y: NPCS[n].y * 16, n: NPCS[n].name, npc: 1 }), prop = (act, n) => { const p = nearestOf(W.props.filter(p => p.act === act)); return p && { x: p.x, y: p.y, n }; };
  if (g[0] === 'depth') return mine; if (g[0] === 'built') return who('bram'); if (k === 'order') return { x: 100.4 * 16, y: 105.6 * 16, n: 'Notice board' }; if (k === 'cook') return prop('cook', 'A cooking pot') || field;
  const camp = t => { const m = nearestOf(W.actors.filter(a => a.kind === 'mob' && a.type === t && !a.dead && dist(a.x, a.y, P.x, P.y) < 420)); if (m) return { x: m.x, y: m.y, n: MOBS[t].name, mob: 1 }; const s = nearestOf(W.spawns.filter(s => s.t === t)); return s ? { x: s.x, y: s.y, n: MOBS[t].name, wide: 1 } : mine; };
  if (g[0] === 'kill') return camp(k); if (g[0] === 'boss') return POI.boss[k] ? { x: POI.boss[k][0] * 16, y: POI.boss[k][1] * 16, n: MOBS[k].name, wide: 1 } : mine;
  if (g[0] === 'do') { if (k === 'fish') return { x: POI.pier[0] * 16, y: POI.pier[1] * 16, n: 'The pier', wide: 1 }; return field; }
  if (g[0] === 'have') { if (k === 'wood') { const t = W.near(P.x, P.y, 320, p => p.k === 'tree' && !SOLID[W.tile(p.x >> 4, p.y >> 4)]); return t ? { x: t.x, y: t.y, n: 'Trees', wide: 1 } : field; } if (/^ore|coal|stone/.test(k)) return mine; if (k === 'goldcarp') return { x: 131 * 16, y: 118 * 16, n: 'The mill river', wide: 1 }; if (k === 'carrot' && !countItem('seed_carrot') && ![...W.soil.values()].some(s => s.c && s.c.id === 'carrot')) return who('marta'); const f = nearestOf(W.props.filter(p => p.k === 'forage' && p.it === k)); if (f) return { x: f.x, y: f.y, n: ITEMS[k].name }; const m = Object.keys(MOBS).find(t => !MOBS[t].boss && (MOBS[t].drops || []).some(d => d[0] === k && d[1] >= .4)); if (m) return camp(m); return field; }
  return null;
};
Guide.pinned = () => { const L = Object.keys(P.quests); if (P.pin && P.quests[P.pin]) return P.pin; return L.find(questReady) || L[0] || null; };
Guide.pin = id => { P.pin = id; Guide.gt = 0; sfx('ui'); UI.dirty = 1; };
/* Guide.end is the place itself. Guide.goal is where to walk now: the portal, if the place lies in the other land */
const lead = e => { Guide.end = e; const k = landOf(P.x, P.y); return e && landOf(e.x, e.y) !== k ? Object.assign({}, e, { x: PORTALS[k].x, y: PORTALS[k].y, mob: 0, wide: 0, via: 1 }) : e; };
function findGoal() {
  Guide.want.clear(); for (const id of Object.keys(P.quests)) QUESTS[id].goal.forEach((g, i) => { if ((g[0] === 'kill' || g[0] === 'boss') && P.quests[id].p[i] < g[2]) Guide.want.add(g[1]); });
  Guide.goal = Guide.end = null; if (G.map !== G.world || G.set.arrow === 0) return; const id = Guide.pinned(); if (id) { Guide.goal = lead(Guide.find(id)); return; }
  const s = STEPS[P.guide.s]; if (s && s.id !== 'work') return; const n = nearestOf(Object.keys(NPCS).filter(k => questAvail(k).length).map(k => ({ x: NPCS[k].x * 16, y: NPCS[k].y * 16, n: NPCS[k].name, npc: 1 }))); if (n && (s || onFoot(n.x, n.y) < 700)) Guide.goal = lead(n);
}

/* ---- each moment ---- */
Guide.begin = fresh => { if (!P.guide) { P.guide = { s: fresh ? 0 : -1, seen: {} }; if (!fresh && Object.keys(P.done).length) for (const k of ['eat', 'hurt', 'special', 'ripe', 'sell', 'gear', 'skill', 'dusk', 'rain']) P.guide.seen[k] = 1; } Guide.sig = ''; Guide.tip = null; Guide.line.length = 0; Guide.far = 0; Guide.foes = 0; Guide.wait = 0; Guide.soil = null; Guide.goal = Guide.end = null; if (Guide.on('fight')) Guide.foes = 9; if (Guide.on('loot')) P.guide.s++; /* what lay on the ground is not in a save */ };
Guide.skip = () => { P.guide.s = -1; Guide.marks = []; Guide.sig = ''; sfx('ui'); hint('Guide closed. Your quest list still points the way.'); };
Guide.on = id => !!(P.guide && STEPS[P.guide.s] && STEPS[P.guide.s].id === id) || !!Guide.tip && Guide.tip.k === id;
Guide.tick = dt => {
  if (!P.guide || P.dead) return; if (Guide.wait > 0 && (Guide.wait -= dt) <= 0) ambush(); Guide.gt -= dt; if (Guide.gt <= 0) { Guide.gt = .5; findGoal(); if (inFarm(P.x >> 4, P.y >> 4)) { const o = Guide.soil = { empty: [], dry: [], ripe: [] }, w = G.world.w; for (const [i, s] of G.world.soil) { const q = [i % w, i / w | 0]; if (!s.c) o.empty.push(q); else if (cropReady(s.c)) o.ripe.push(q); else if (!s.w) o.dry.push(q); } } checkTips(); }
  if ((Guide.t -= dt) > 0) return; Guide.t = .1; let S = STEPS[P.guide.s]; const soil = Guide.soil || { empty: [], dry: [], ripe: OLDCROPS };
  if (S && S.id === 'fight' && Guide.foes === 9 && Guide.wait <= 0 && inLand('valley') && calm(P.x, P.y, 5) && P.y > 140 * 16 && dist(P.x, P.y, PORTALS.valley.x, PORTALS.valley.y) > 60) Guide.wait = 1;
  if (S && S.id === 'fight') for (const a of G.map.actors) if (a.thief && !a.tgt) { a.tgt = P; a.state = 'chase'; }
  if (S && (S.id === 'fight' && Guide.foes < 9 && Guide.foes > 0 && !G.map.actors.some(a => a.thief && !a.dead))) Guide.foes = 0;
  while (S && !UI.modal && (P.quests.soil || P.done.soil || S.id === 'work') && S.done(soil)) { P.guide.s++; Guide.gt = 0; S = STEPS[P.guide.s]; if (S && S.start) S.start(); if (S && S.id !== 'walk') sfx('tick'); if (!S) { P.guide.s = -1; chat('sys', 'You know the basics now. The rest you will hear about as you meet it.'); } if (S && ['old', 'till', 'plant', 'water'].includes(S.id)) break; }
  if (Guide.tip && ((Guide.tip.t -= .1) <= 0 || TIPS[Guide.tip.k].fits && !TIPS[Guide.tip.k].when(soil))) Guide.tip = null; if (!Guide.tip && Guide.line.length && (!S || TIPS[Guide.line[0]].now)) { const k = Guide.line.shift(); if (TIPS[k].fits && !TIPS[k].when(soil)) P.guide.seen[k] = 0; else Guide.tip = { k, t: 9 }; }
  let h = '', slot = -1, at = null; Guide.marks = []; const T = Guide.tip && TIPS[Guide.tip.k];
  if (T) { h = ic(T.ic) + `<p>${T.say()}</p>`; slot = T.slot ? T.slot() : -1; at = T.at ? T.at() : null; }
  else if (S && S.land && G.map === G.world && !inLand(S.land)) { h = ic(['portal']) + `<p>${S.land === 'home' ? 'Your field is waiting at home. Step back through the portal.' : 'The road to the castle starts at the portal. Step through.'}</p>`; at = overPortal(landOf(P.x, P.y)); }
  else if (S && (P.quests.soil || P.done.soil)) { const f = S.first && S.first(); if (f) { h = ic(f.ic) + `<p>${f.say}</p>`; slot = f.slot; } else { const n = S.n && S.n(); h = ic(S.ic) + `<p>${S.say()}</p>${n ? `<strong>${n[0]}/${n[1]}</strong>` : ''}`; } if (S.marks) Guide.marks = S.marks(soil).slice(0, 12); if (S.at) at = S.at(); }
  Guide.at = at; if (h) h += `<button aria-label="${T ? 'Close' : 'Skip the guide'}">×</button>`; const sig = h + slot; if (sig !== Guide.sig) { Guide.sig = sig; const c = $('coach'), home = $(Input.touch ? 'hud' : 'bar'); if (c.parentNode !== home) home.prepend(c); document.body.classList.toggle('coached', !!h); c.className = h ? 'on' : ''; if (h) { c.innerHTML = h; c.querySelector('button').onclick = () => { if (Guide.tip) { Guide.tip = null; Guide.sig = ''; } else Guide.skip(); }; } [...$('slots').children].forEach((e, i) => e.classList.toggle('call', i === slot)); Guide.slot = slot; }
};
function checkTips() { const seen = P.guide.seen; for (const k in TIPS) if (!seen[k] && !Guide.line.includes(k) && TIPS[k].when(Guide.soil)) { seen[k] = 1; if (TIPS[k].now) Guide.line.unshift(k); else Guide.line.push(k); } }
Bus.on('quest', () => { Guide.gt = 0; });

/* ---- marks on the ground and over places ---- */
Guide.draw = g => {
  if (!Guide.marks.length || G.map !== G.world) return; const k = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(G.clock * 4)) * 2); for (const [x, y] of Guide.marks) { const a = x * 16 - View.cx - k, b = y * 16 - View.cy - k, z = 16 + k * 2; g.fillStyle = 'rgba(255,216,74,.2)'; g.fillRect(a + k, b + k, 16, 16); for (const [c, o] of [['#1a1120', 1], ['#ffd84a', 0]]) { g.fillStyle = c; for (const [i, j, w, h] of [[0, 0, 5, 2], [0, 0, 2, 5], [z - 5, 0, 5, 2], [z - 2, 0, 2, 5], [0, z - 2, 5, 2], [0, z - 5, 2, 5], [z - 5, z - 2, 5, 2], [z - 2, z - 5, 2, 5]]) g.fillRect(a + i + o, b + j + o, w, h); } }
};
Guide.over = (o, u) => {
  const m = Guide.at ? { x: Guide.at[0], y: Guide.at[1] } : Guide.goal; if (!m) return; const [sx, sy] = toScreen(m.x, m.y), W = View.c.width, H = View.c.height, d = dist(m.x, m.y, P.x, P.y);
  if (sx < 0 || sy < 0 || sx > W || sy > H) { arrowTo(o, m.x, m.y, '#ffd84a', u, String(Math.round(d / 16))); return; } if (!Guide.at && !m.via && (m.mob || m.npc || (m.wide && d < 60))) return; /* those carry their own marks */
  pointDown(o, sx, sy - (Guide.at ? 4 : m.via ? 56 : m.wide ? 10 : 26) * View.S, u);
};
function pointDown(o, x, y, u) { const b = (reduceMotion ? 0 : Math.sin(G.clock * 6)) * u * .28, r = u * .8; y += b; o.beginPath(); o.moveTo(x - r * .42, y - r * 1.9); o.lineTo(x + r * .42, y - r * 1.9); o.lineTo(x + r * .42, y - r); o.lineTo(x + r, y - r); o.lineTo(x, y); o.lineTo(x - r, y - r); o.lineTo(x - r * .42, y - r); o.closePath(); o.lineJoin = 'round'; o.lineWidth = u * .34; o.strokeStyle = '#1a1120'; o.stroke(); o.fillStyle = '#ffd84a'; o.fill(); }
