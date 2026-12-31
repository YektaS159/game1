'use strict';
/* The guide: walks a newcomer through their first morning, speaks up once when something is new, and points the way to whatever the chosen quest wants. */
const Guide = { marks: [], goal: null, far: 0, tip: null, line: [], t: 0, gt: 0, sig: '', want: new Set(), soil: null, foes: 0, wait: 0 };
const KB = k => `<kbd>${k}</kbd>`, gE = w => `<span class="nb">${Input.touch ? `tap <b>${w}</b>` : `press ${KB('E')}`}.</span>`, gUse = () => Input.touch ? 'Tap <b>Use</b>' : 'Click';
const barSlot = f => { for (let i = 0; i < 10; i++) { const s = P.inv[i]; if (s && f(ITEMS[s.id], s)) return i; } return -1; };
const slotKey = i => Input.touch ? 'Tap it on your bar' : `Press ${KB((i + 1) % 10)}`;
const PLOT = [[59, 111], [60, 111], [61, 111], [59, 112], [60, 112], [61, 112]], OLDCROPS = [[59, 109], [60, 109], [61, 109]];

/* what the last owner left in the ground */
function oldCrops() { for (const [x, y] of OLDCROPS) G.world.soil.set(y * G.world.w + x, { w: 0, f: null, c: { id: 'turnip', a: 3 } }); }

/* three thieves come for the seedlings, and one of them has something good */
function ambush() {
  Guide.foes = 3; const W = G.world, fam = ITEMS[(P.inv.find(s => s && ITEMS[s.id].type === 'weapon') || { id: 'sword0' }).id].fam || 'sword';
  for (let i = 0; i < 3; i++) { const p = openSpot(P.x + [-170, -120, 150][i], P.y + [40, 96, 84][i], 34), m = spawnMob('rat', p[0], p[1], W, { plain: 1, thief: 1 }); setMobLevel(m, 1); m.dmg *= .6; m.tgt = P; m.state = 'chase'; m.emo = ['!', 1.4]; if (!i) { m.elite = 1; m.name = 'Whiskers the Grain Thief'; m.maxHp = m.hp = Math.round(m.hp * 2.6); m.loot = fam; } burst(p[0], p[1], 6, 'leaf', 12, 60, { up: 90 }); }
  bannerText('Rats!', 'They have smelled the turnips'); sfx('squeak'); later(.25, () => sfx('squeak')); shake(2);
}
function thiefDown(m) { Guide.foes = Math.max(0, Guide.foes - 1); if (m.loot) { dropItem(m.x, m.y, { id: m.loot + '0', n: 1, q: 2, aff: [['leech', 1]] }, { shine: 1 }); dropItem(m.x, m.y, { id: 'fert', n: 5 }); } else dropItem(m.x, m.y, { id: 'meat', n: 1 }); }

/* each step: what to say, which tiles or places to mark, which slot to light up, and when it is done */
const need = (f, icon, name) => { const i = barSlot(f); return i < 0 || P.hot === i ? null : { slot: i, say: `${slotKey(i)} to take out your ${name}.`, ic: icon }; };
const STEPS = [
  { id: 'walk', ic: ['boots', { m: 'leather' }], say: () => Input.touch ? 'Slide your left thumb anywhere to walk.' : `${KB('W')}${KB('A')}${KB('S')}${KB('D')} or the arrow keys to walk.`, done: () => Guide.far > 46 },
  { id: 'old', ic: ['crop', 'turnip'], say: () => `Old Hale left something growing. Stand by it and ${gE('Harvest')}`, marks: s => s.ripe, done: s => !s.ripe.length },
  { id: 'till', ic: ['held', { type: 'hoe', m: 'copper' }], first: () => need(I => I.tool === 'hoe', ['held', { type: 'hoe', m: 'copper' }], 'hoe'), say: () => `${gUse()} on bare earth to till it.`, n: () => gCount(0), marks: s => PLOT.filter(([x, y]) => !G.world.soil.has(y * G.world.w + x)).slice(0, 6 - gCount(0)[0]), done: () => gDone(0) },
  { id: 'plant', ic: ['seed', 'turnip'], first: () => need(I => I.type === 'seed', ['seed', 'turnip'], 'turnip seeds'), say: () => `${gUse()} on the tilled soil to plant.`, n: () => gCount(1), marks: s => s.empty, done: () => gDone(1) || barSlot(I => I.type === 'seed') < 0 },
  { id: 'water', ic: ['held', { type: 'can', m: 'copper' }], first: () => need(I => I.tool === 'can', ['held', { type: 'can', m: 'copper' }], 'watering can'), say: () => P.water > 0 ? 'Water every seedling. Do it each morning and they grow overnight.' : `The can is empty. Fill it at the well: ${gE('Water')}`, n: () => gCount(2), marks: s => s.dry, at: () => P.water > 0 ? null : [71.5 * 16, 104.4 * 16], done: () => gDone(2) },
  { id: 'fight', ic: ['held', { type: 'sword', m: 'steel' }], start: () => { Guide.wait = 1.3; Guide.foes = 9; }, first: () => Guide.foes < 9 && need(I => I.type === 'weapon', ['held', { type: 'sword', m: 'steel' }], 'weapon'), say: () => Guide.foes === 9 ? 'Listen. Something is rustling in the weeds.' : Guide.foes > 1 ? `${Input.touch ? 'Hold <b>Use</b>' : 'Click'} to swing at them. ${Input.touch ? '<b>Roll</b>' : KB('Space')} rolls out of the way.` : `They flash before they bite. ${Input.touch ? '<b>Roll</b>' : KB('Space')} rolls you clear.`, at: () => { const m = nearestOf(G.map.actors.filter(a => a.thief && !a.dead)); return m && dist(m.x, m.y, P.x, P.y) > 130 ? [m.x, m.y - 10] : null; }, done: () => Guide.foes === 0 },
  { id: 'loot', ic: ['held', { type: 'sword', m: 'gold' }], first: () => { const s = P.inv.find(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon'); if (!s) return null; if (!UI.better || UI.better.s !== s) UI.offer(s); return { slot: -1, say: `Whiskers was hoarding a better weapon. ${Input.touch ? 'Tap <b>Equip</b>' : 'Press ' + KB('G')} to take it up.`, ic: ITEMS[s.id].ic }; }, say: () => 'Walk over the loot to pick it up.', at: () => { const d = G.map.drops[0]; return d && !P.inv.some(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon') ? [d.x, d.y] : null; }, done: () => (P.wep && P.wep.q === 2) || P.inv.some((s, i) => s && i < 10 && s.q === 2 && ITEMS[s.id].type === 'weapon' && !gearGain(s)) || (!G.map.drops.length && !P.inv.some(s => s && s.q === 2 && ITEMS[s.id].type === 'weapon')) },
  { id: 'cook', ic: ['stew', 'orange'], say: () => `Rat and turnip makes a proper stew. Go to the pot and ${gE('Cook')}`, at: () => [67.8 * 16, 103.4 * 16], done: () => P.guide.ate || countItem('stew') > 0 || countItem('turnip') < 2 || countItem('meat') < 1 },
  { id: 'eat', ic: ['stew', 'orange'], say: () => `${Input.touch ? 'Tap the green food button' : 'Press ' + KB('F')} to eat it. A cooked meal makes you hit harder for a while.`, done: () => P.guide.ate || countItem('stew') < 1 },
  { id: 'castle', ic: ['scroll'], say: () => 'Lady Rosamund is at the castle. Take the road east and follow the yellow arrow.', done: () => P.done.soil },
  { id: 'work', ic: ['scroll'], say: () => `Anyone with a yellow mark has work for you. <span class="nb">${Input.touch ? 'The scroll button' : KB('J')} shows</span> your list.`, done: () => Object.keys(P.quests).length > 0 }
];
const gCount = i => { const q = P.quests.soil; return [q ? Math.min(6, q.p[i]) : 6, 6]; }, gDone = i => P.done.soil || gCount(i)[0] >= 6;

/* things worth saying once, the first time they matter */
const TIPS = {
  post: { ic: ['envelope'], when: () => postUp() && G.map === G.world && inFarm(P.x >> 4, P.y >> 4), say: () => `The flag is up, so there is post. Your mailbox stands by the front door. ${gE('Read it')}`, at: () => [65.9 * 16, 106.7 * 16 - 40] },
  stray: { ic: ['petpic', 'dog'], now: 1, when: () => { const a = Object.values(Pet.st).find(a => a && dist(a.x, a.y, P.x, P.y) < 130); return !!a && P.combat <= 0; }, say: () => `Somebody without a home is sitting here. Walk up and ${gE('Look')}`, at: () => { const a = Object.values(Pet.st).find(a => a); return a ? [a.x, a.y - 34] : null; } },
  pets: { ic: ['heart'], when: () => PETKEYS.some(k => petOwn(k) && petOwn(k).p === absDay()), say: () => 'Pat them once a day and give them something that they like. At three hearts and at five they learn something new.' },
  eat: { ic: ['bread'], when: () => P.en < P.maxEn * .22 && bestFood() >= 0, say: () => `Tired? ${Input.touch ? 'Tap the food button' : 'Press ' + KB('F')} to eat. Food gives back energy.` },
  hurt: { ic: ['heart'], now: 1, when: () => P.hp < P.maxHp * .42 && P.hp > 0 && bestFood() >= 0, say: () => `You are hurt. ${Input.touch ? 'Tap the food button' : 'Press ' + KB('F')} to eat something.` },
  special: { ic: ['held', { type: 'halberd', m: 'steel' }], when: () => G.stats.kills >= 4 && P.wep && P.combat > 0, say: () => Input.touch ? 'The two small round buttons are special moves. They cost energy.' : `${KB('Q')} and ${KB('R')} are your weapon's special moves. They cost energy.` },
  meal: { ic: ['fert', 'bone'], when: () => countItem('fert') > 0 && P.done.soil && inFarm(P.x >> 4, P.y >> 4), say: () => 'Bone meal goes on tilled soil. Better soil, better crops.', slot: () => barSlot(I => I.type === 'fert') },
  ripe: { ic: ['crop', 'turnip'], when: s => G.day + G.season > 1 && s && s.ripe.length && inFarm(P.x >> 4, P.y >> 4), say: () => `Your crops are ready. Stand by one and ${gE('Harvest')}` },
  sell: { ic: ['coin'], when: () => G.stats.harvest >= 5 && inFarm(P.x >> 4, P.y >> 4) && P.inv.some(s => s && ITEMS[s.id].type === 'crop'), say: () => 'The crate by your house sells whatever you put in it overnight.', at: () => [FARM.bin[0] * 16, FARM.bin[1] * 16 - 22] },
  dusk: { ic: ['hat', { type: 'straw' }], when: () => G.time > 20 * 60, say: () => 'Night is falling and the dead walk the meadows. Your bed is safe, and crops grow while you sleep.' },
  gear: { ic: ['chest', { m: 'iron' }], when: () => P.inv.some(s => s && ITEMS[s.id].type === 'armor'), say: () => `Armour does nothing in a bag. ${Input.touch ? 'Tap the bag, then tap the armour' : 'Press ' + KB('I') + ' and click it'} to put it on.` },
  skill: { ic: ['scroll'], when: () => Object.values(P.sk).some(s => s.l >= 3), say: () => `Every skill grows by using it. ${Input.touch ? 'The heart page of your book' : KB('K')} shows them all.` },
  way: { ic: ['shard', 'ice'], when: () => G.map === G.world && !!G.map.near(P.x, P.y, 70, p => p.act === 'way'), say: () => 'Touch a waystone once and you can travel to it from any other.' },
  bots: { ic: ['ring', 'gold'], when: () => G.stats.kills > 8 && G.map.actors.some(a => a.kind === 'bot' && dist(a.x, a.y, P.x, P.y) < 60), say: () => `Adventurers fight better together. ${Input.touch ? 'Tap Greet' : 'Press ' + KB('E')} and ask one along.` },
  mine: { ic: ['held', { type: 'pick', m: 'iron' }], when: () => G.map.floor > 0, say: () => 'Break rocks to find the ladder down, or clear the floor. Deeper means richer.' },
  boss: { ic: ['heart', 'crimson'], when: () => G.map.actors.some(a => a.boss && !a.dead && dist(a.x, a.y, P.x, P.y) < 250), say: () => 'That is a boss. Eat first, watch for the red ground, and roll through it.' },
  raid: { ic: ['bomb'], when: () => !!G.event, say: () => 'A raid! Follow the orange arrow. Everyone who helps gets paid.' },
  mach: { ic: ['prop', ['m_cask', .84]], when: () => !P.guide.mach && P.inv.some(s => s && MACH[s.id]), say: () => { const M = MACH[P.inv.find(s => s && MACH[s.id]).id]; return `Set the ${M.name.toLowerCase()} down on your land. ${M.d}`; }, slot: () => barSlot(I => MACH[I.id]) },
  orders: { ic: ['seal'], when: () => P.quests.kitchen && G.map === G.world && dist(P.x, P.y, 100.4 * 16, 105.6 * 16) < 150, say: () => 'The castle posts orders on this notice board every morning. They pay in gold and in seals.' },
  pair: { ic: ['bottle', 'crimson'], when: () => P.inv.some(s => s && ITEMS[s.id].drink && ITEMS[s.id].buff) && P.buffs.some(b => !ITEMS[b.id].drink), say: () => 'One meal and one drink work at a time. Pick the pair that suits the fight.' },
  glass: { ic: ['cloche'], when: () => countItem('cloche') > 0 && inFarm(P.x >> 4, P.y >> 4), say: () => 'Set a glass cloche on tilled soil and anything will grow under it, even in winter. Marta stocks every seed now.', slot: () => barSlot(I => I.id === 'cloche') },
  scythe: { ic: ['sheaf'], when: () => P.wep && FAM[ITEMS[P.wep.id].fam].reaps && G.map === G.world, say: () => 'That scythe works for a living. Swing it through ripe crops and they come along home with you.' },
  crown: { ic: ['strawcrown'], when: () => countItem('strawcrown') > 0 && inFarm(P.x >> 4, P.y >> 4), say: () => G.world.props.some(p => p.pk === 'scarecrow') ? 'Stand by the scarecrow after eight in the evening to put the crown on him. Be ready.' : 'The crown wants a scarecrow on your land, and an evening after eight.', slot: () => G.world.props.some(p => p.pk === 'scarecrow') ? -1 : barSlot(I => I.id === 'scarecrow') },
  guise: { ic: ['crow'], now: 1, when: () => G.map.actors.some(a => a.guise && dist(a.x, a.y, P.x, P.y) < 260), say: () => 'One of these scarecrows is him. Watch for the eyes that light up, and hit that one.' },
  lists: { ic: ['laurel'], when: () => P.lvl >= 5 && P.done.boar && !(G.stats.lists && G.stats.lists.ever) && G.map === G.world && P.combat <= 0, say: () => 'The Lists have opened to you: a fighting ring just south-east of town, with a crowd, champions and prizes. Your first bout is free.', at: () => [RING.l - 8, RING.gy] },
  bout: { ic: ['rose'], now: 1, when: () => G.bout && G.bout.stage === 'fight' && G.bout.w === 1 && G.bout.t > 2, say: () => 'The pink bar is the crowd. Quick kills and rolling through blows please them, and they pay for it.' },
  gooseb: { ic: ['bread'], now: 1, when: () => !!gooseHere() && G.bout.t > 5, say: () => countItem('bread') ? `No goose walks past bread. ${Input.touch ? 'Tap <b>Throw</b>' : 'Press ' + KB('E') + ' to throw some'}, then hit her while she eats.` : 'No goose walks past bread. Wait for a loaf from the crowd, then hit her while she eats.' },
  rain: { ic: ['held', { type: 'can', m: 'copper' }], when: () => G.rain && G.map === G.world && G.time < 12 * 60, say: () => 'Rain waters your crops for you today.' }
};

/* ---- where the chosen quest leads ---- */
const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const wayTo = g => { const d = dist(P.x, P.y, g.x, g.y) / 16; return d < 6 ? 'right here' : `${Math.round(d)} paces ${DIRS[Math.round(Math.atan2(g.y - P.y, g.x - P.x) / (TAU / 8) + 8) % 8]}`; };
const nearestOf = (L, x = a => a.x, y = a => a.y) => { let b = null, bd = 1e9; for (const a of L) { const d = dist(x(a), y(a), P.x, P.y); if (d < bd) { bd = d; b = a; } } return b; };
Guide.find = id => {
  const q = QUESTS[id], W = G.world; if (!q || !P.quests[id]) return null; const mine = { x: POI.mine[0] * 16, y: POI.mine[1] * 16, n: 'The Old Delve' }, field = { x: 62 * 16, y: 112 * 16, n: 'Your field', wide: 1 };
  if (questReady(id)) return q.by === 'board' ? { x: 100.4 * 16, y: 105.6 * 16, n: 'Notice board' } : { x: NPCS[q.by].x * 16, y: NPCS[q.by].y * 16, n: NPCS[q.by].name, npc: 1 };
  const g = q.goal.find((g, i) => goalNow(id, i) < g[2]); if (!g) return null; const k = g[1], who = n => ({ x: NPCS[n].x * 16, y: NPCS[n].y * 16, n: NPCS[n].name, npc: 1 }), prop = (act, n) => { const p = nearestOf(W.props.filter(p => p.act === act)); return p && { x: p.x, y: p.y, n }; };
  if (g[0] === 'depth') return mine; if (g[0] === 'built') return who('bram'); if (k === 'order') return { x: 100.4 * 16, y: 105.6 * 16, n: 'Notice board' }; if (k === 'cook') return prop('cook', 'A cooking pot') || field;
  const camp = t => { const m = nearestOf(W.actors.filter(a => a.kind === 'mob' && a.type === t && !a.dead && dist(a.x, a.y, P.x, P.y) < 420)); if (m) return { x: m.x, y: m.y, n: MOBS[t].name, mob: 1 }; const s = nearestOf(W.spawns.filter(s => s.t === t)); return s ? { x: s.x, y: s.y, n: MOBS[t].name, wide: 1 } : mine; };
  if (g[0] === 'kill') return camp(k); if (k === 'strawking') { const K = kingHere(), s = nearestOf(W.props.filter(p => p.pk === 'scarecrow')); return K ? K.guise ? null : { x: K.x, y: K.y, n: MOBS[k].name, mob: 1 } : s ? { x: s.x, y: s.y, n: 'The scarecrow' } : countItem('scarecrow') ? field : who('bram'); } if (g[0] === 'boss') return POI.boss[k] ? { x: POI.boss[k][0] * 16, y: POI.boss[k][1] * 16, n: MOBS[k].name, wide: 1 } : mine;
  if (g[0] === 'do') { if (k === 'pass') return prop('honour', 'The Roll of Honour'); if (k === 'fish') return { x: POI.pier[0] * 16, y: POI.pier[1] * 16, n: 'The pier', wide: 1 }; return field; }
  if (g[0] === 'have') { if (k === 'duck') { const m = W.actors.find(a => a.gulp === 'duck' && !a.dead); return m ? { x: m.x, y: m.y, n: ITEMS.duck.name, mob: 1 } : camp('slime'); } if (k === 'wood') { const t = W.near(P.x, P.y, 320, p => p.k === 'tree'); return t ? { x: t.x, y: t.y, n: 'Trees', wide: 1 } : field; } if (k === 'fiber') { const t = W.near(P.x, P.y, 420, p => p.k === 'weed'); return t ? { x: t.x, y: t.y, n: 'Weeds', wide: 1 } : field; } if (k === 'any_crop') return field; if (/^ore|coal|stone/.test(k)) return mine; if (k === 'goldcarp') return { x: 131 * 16, y: 118 * 16, n: 'The mill river', wide: 1 }; if (k === 'carrot' && !countItem('seed_carrot') && ![...W.soil.values()].some(s => s.c && s.c.id === 'carrot')) return who('marta'); const f = nearestOf(W.props.filter(p => p.k === 'forage' && p.it === k)); if (f) return { x: f.x, y: f.y, n: ITEMS[k].name }; const m = Object.keys(MOBS).find(t => !MOBS[t].boss && (MOBS[t].drops || []).some(d => d[0] === k && d[1] >= .4)); if (m) return camp(m); return field; }
  return null;
};
Guide.pinned = () => { const L = Object.keys(P.quests); if (P.pin && P.quests[P.pin]) return P.pin; return L.find(questReady) || L[0] || null; };
Guide.pin = id => { P.pin = id; Guide.gt = 0; sfx('ui'); UI.dirty = 1; };
function findGoal() {
  Guide.want.clear(); for (const id of Object.keys(P.quests)) QUESTS[id].goal.forEach((g, i) => { if ((g[0] === 'kill' || g[0] === 'boss') && P.quests[id].p[i] < g[2]) Guide.want.add(g[1]); });
  if (G.map.floor || G.map.home || G.set.arrow === 0) { Guide.goal = null; return; } const id = Guide.pinned(); if (id) { Guide.goal = Guide.find(id); return; }
  const s = STEPS[P.guide.s]; if (s && s.id !== 'work') { Guide.goal = null; return; } const n = nearestOf(Object.keys(NPCS).filter(k => !NPCS[k].map === !G.map.isle && questAvail(k).length).map(k => ({ x: NPCS[k].x * 16, y: NPCS[k].y * 16, n: NPCS[k].name, npc: 1 }))); Guide.goal = n && (s || dist(n.x, n.y, P.x, P.y) < 700) ? n : null;
}

/* ---- each moment ---- */
Guide.begin = fresh => { if (!P.guide) { P.guide = { s: fresh ? 0 : -1, seen: {} }; if (!fresh && Object.keys(P.done).length) for (const k of ['eat', 'hurt', 'special', 'ripe', 'sell', 'gear', 'skill', 'dusk', 'rain']) P.guide.seen[k] = 1; } Guide.sig = ''; Guide.tip = null; Guide.line.length = 0; Guide.far = 0; Guide.foes = 0; Guide.wait = 0; Guide.soil = null; Guide.goal = null; if (STEPS[P.guide.s] && ['fight', 'loot'].includes(STEPS[P.guide.s].id)) P.guide.s = STEPS.findIndex(s => s.id === 'castle'); };
Guide.skip = () => { P.guide.s = -1; Guide.marks = []; Guide.sig = ''; sfx('ui'); hint('Guide closed. Your quest list still points the way.'); };
Guide.on = id => !!(P.guide && STEPS[P.guide.s] && STEPS[P.guide.s].id === id);
Guide.tick = dt => {
  if (!P.guide || P.dead) return; if (Guide.wait > 0 && (Guide.wait -= dt) <= 0) ambush(); Guide.gt -= dt; if (Guide.gt <= 0) { Guide.gt = .5; findGoal(); if (inFarm(P.x >> 4, P.y >> 4)) { const o = Guide.soil = { empty: [], dry: [], ripe: [] }, w = G.world.w; for (const [i, s] of G.world.soil) { const q = [i % w, i / w | 0]; if (!s.c) o.empty.push(q); else if (cropReady(s.c)) o.ripe.push(q); else if (!s.w) o.dry.push(q); } } checkTips(); }
  if ((Guide.t -= dt) > 0) return; Guide.t = .1; let S = STEPS[P.guide.s]; const soil = Guide.soil || { empty: [], dry: [], ripe: OLDCROPS };
  if (S && S.id === 'fight') for (const a of G.map.actors) if (a.thief && !a.tgt) { a.tgt = P; a.state = 'chase'; }
  if (S && (S.id === 'fight' && Guide.foes < 9 && Guide.foes > 0 && !G.map.actors.some(a => a.thief && !a.dead))) Guide.foes = 0;
  while (S && !UI.modal && (P.quests.soil || P.done.soil || S.id === 'work') && S.done(soil)) { P.guide.s++; Guide.gt = 0; S = STEPS[P.guide.s]; if (S && S.start) S.start(); if (S && S.id !== 'walk') sfx('tick'); if (!S) { P.guide.s = -1; chat('sys', 'You know the basics now. The rest you will hear about as you meet it.'); } if (S && ['old', 'till', 'plant', 'water'].includes(S.id)) break; }
  if (Guide.tip && (Guide.tip.t -= .1) <= 0) Guide.tip = null; if (!Guide.tip && Guide.line.length && (!S || TIPS[Guide.line[0]].now)) Guide.tip = { k: Guide.line.shift(), t: 9 };
  let h = '', slot = -1, at = null; Guide.marks = []; const T = Guide.tip && TIPS[Guide.tip.k];
  if (T) { h = ic(T.ic) + `<p>${T.say()}</p>`; slot = T.slot ? T.slot() : -1; at = T.at ? T.at() : null; }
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
  const m = Guide.at ? { x: Guide.at[0], y: Guide.at[1] } : Guide.goal; if (!m || G.bout) return; const [sx, sy] = toScreen(m.x, m.y), W = View.c.width, H = View.c.height, d = dist(m.x, m.y, P.x, P.y);
  if (sx < 0 || sy < 0 || sx > W || sy > H) { arrowTo(o, m.x, m.y, '#ffd84a', u, 0, String(Math.round(d / 16))); return; } if (!Guide.at && (m.mob || m.npc || (m.wide && d < 60))) return; /* those carry their own marks */
  pointDown(o, sx, sy - (Guide.at ? 4 : m.wide ? 10 : 26) * View.S, u);
};
function pointDown(o, x, y, u) { const b = (reduceMotion ? 0 : Math.sin(G.clock * 6)) * u * .28, r = u * .8; y += b; o.beginPath(); o.moveTo(x - r * .42, y - r * 1.9); o.lineTo(x + r * .42, y - r * 1.9); o.lineTo(x + r * .42, y - r); o.lineTo(x + r, y - r); o.lineTo(x, y); o.lineTo(x - r, y - r); o.lineTo(x - r * .42, y - r); o.closePath(); o.lineJoin = 'round'; o.lineWidth = u * .34; o.strokeStyle = '#1a1120'; o.stroke(); o.fillStyle = '#ffd84a'; o.fill(); }
