'use strict';
/* Farm goods: casks, crocks, hives, smokehouses, looms and cheese presses, the castle's daily orders, and what its seals buy. */

/* ---- icons ---- */
Object.assign(ICON_ART, {
  bottle(p, c) { const C = R[c] || R.crimson; p.part(q => { q.cap(0, -9, 0, -5, 1.8, 2, C); q.poly([[-2, -7], [2, -7], [5, -2], [6, 0], [6, 8], [4, 10], [-4, 10], [-6, 8], [-6, 0], [-5, -2]], C, (x, y) => .66 - x * .055 - (y > 7 ? .15 : 0)); }); p.rect(-2, -12, 4, 3, (i) => R.wood[4 - i]); p.rect(-5, 1, 10, 6, (i, j) => R.cream[j === 0 ? 4 : i > 8 ? 2 : 3]); p.rect(-3, 3, 6, 1, C[1]).rect(-2, 5, 4, 1, R.cream[1]); p.rect(-4, -3, 1, 3, R.white[4]); },
  jar(p, c) { const C = R[c] || R.red; p.part(q => q.poly([[-6, -4], [6, -4], [8, -1], [8, 7], [6, 10], [-6, 10], [-8, 7], [-8, -1]], C, (x, y) => .68 - x * .05 + (hash2(x >> 1, y >> 1, 3) > .7 ? .2 : 0))); p.rect(-6, 0, 1, 6, R.white[4]).rect(-5, -1, 1, 2, R.white[4]); p.part(q => { q.poly([[-8, -3], [-6, -6], [-5, -10], [5, -10], [6, -6], [8, -3], [5, -4], [2, -3], [-1, -4], [-4, -3]], R.cream, (x, y) => .82 - x * .035 - ((x + 40) % 4 < 1 ? .3 : 0)); }); p.rect(-5, -7, 11, 1, R.red[2]); p.dot(6, -6, R.red[3]).dot(7, -5, R.red[2]); },
  honeypot(p, c) { p.part(q => { q.ell(0, 3, 8, 7, R.tileR); q.rect(-5, -6, 10, 4, (i, j) => R.tileR[j === 0 ? 4 : i > 7 ? 1 : 3]); }); p.part(q => { q.ell(0, -5, 4.6, 1.8, R[c || 'yellow']); q.cap(-3, -4, -4, 2, 1.6, 1.3, R[c || 'yellow']); q.cap(1, -4, 1, -1, 1.5, 1.1, R[c || 'yellow']); }); p.cap(3, -6, 8, -11, .9, .9, R.wood).ell(3, -5, 2, 2, R.wood); },
  cloth(p, c) { const C = R[c || 'cream']; for (const [y, w] of [[7, 9], [3, 9], [-1, 8]]) p.part(q => q.poly([[-w, y], [-w + 2, y - 4], [w, y - 4], [w, y - 1], [w - 2, y + 2], [-w, y + 2]], C, (x) => .8 - (x + 9) * .025)); p.rect(-2, -5, 3, 14, (i) => R.red[3 - i]); },
  wheel(p) { p.part(q => { q.ell(0, 3, 9, 6, R.orange); q.ell(0, -1, 9, 5.6, R.yellow, { b: .12 }); }); p.poly([[0, -1], [8, -5], [10, 1], [1, 3]], R.cream, .8); p.line(0, -1, 8, -4, R.yellow[1]).line(0, 0, 0, 5, R.yellow[1]); for (const [x, y] of [[-4, -2], [-1, -4], [-6, 1]]) p.ell(x, y, 1.1, .9, R.blue, { b: -.05 }); },
  smoked(p, c) { p.line(0, -11, 0, -6, R.thatch[2]); p.part(q => q.poly([[-5, 0], [-11, -5], [-10, 0], [-11, 5]], R.brown, .5)); p.ell(1, 0, 8, 4.8, R[c || 'orange'], { b: -.12 }); p.ell(1, 0, 8, 4.8, R.brown, { clip: (x) => (x + 40) % 4 < 1.4 }); p.rect(5, -2, 2, 2, INK); p.poly([[-2, -4], [2, -8], [4, -4]], R.brown, .5); },
  seal(p) { p.part(q => { q.poly([[-6, 2], [-8, 11], [-4, 9], [-2, 11], [0, 4]], R.gold, .5); q.poly([[6, 2], [8, 11], [4, 9], [2, 11], [0, 4]], R.gold, .36); }); p.part(q => q.ell(0, -2, 8, 7.6, R.crimson, { tex: (x, y) => Math.sin(Math.atan2(y + 2, x) * 7) * .06 })); p.ell(0, -2, 5.4, 5, R.crimson, { b: -.2 }); p.rect(-3, -5, 1, 6, R.pink[3]).rect(2, -5, 1, 6, R.pink[3]).rect(-2, -3, 4, 1, R.pink[3]); },
  cape(p, c) { const C = R[c || 'red']; p.part(q => q.poly([[-4, -9], [4, -9], [7, -5], [10, 7], [6, 9], [2, 7], [-2, 9], [-6, 7], [-10, 8], [-7, -5]], C, patchy(C, (x, y) => .64 - x * .02 + Math.sin(x * 1.1) * .14))); p.part(q => q.ell(0, -8, 5, 2.4, c === 'patch' ? R.cream : C, { b: .16 })); p.rect(-1, -7, 3, 3, R.gold[3]).dot(-1, -7, R.gold[4]); },
  cloche(p) { p.ell(0, 1, 8, 9, R.ice, { clip: (x, y) => y < 7, b: .1 }); p.ell(0, 2, 6, 7, R.teal, { clip: (x, y) => y < 7, b: -.02 }); p.rect(-9, 7, 18, 2, (i, j) => R.wood[j ? 1 : 3]); p.ell(0, -9, 2, 2, R.ice); p.at(12, 19, 0, .6); CROP_ART.strawberry(p, 4); p.at(12, 12); p.rect(-5, -3, 1, 5, R.white[4]).rect(-4, -5, 1, 2, R.white[4]); },
  prop(p, [k, s]) { p.at(12, 22.4, 0, s); PROP[k][4](p); },
  satchel(p) { p.line(-6, -4, -3, -11, R.leather[1]).line(6, -4, 3, -11, R.leather[1]).line(-3, -11, 3, -11, R.leather[2]); p.part(q => q.poly([[-8, -4], [8, -4], [9, 8], [6, 10], [-6, 10], [-9, 8]], R.leather, (x, y) => .6 - x * .03)); p.part(q => q.poly([[-9, -5], [9, -5], [8, 2], [3, 5], [-3, 5], [-8, 2]], R.leather, (x) => .84 - x * .03)); p.rect(-1, 3, 3, 4, R.gold[3]).dot(0, 5, R.gold[0]); }
});

/* ---- what things turn into ---- */
const r5 = v => Math.max(5, Math.round(v / 5) * 5);
/* in a cask: name, what a bottle does for a fighter, colour, remark */
const DRINK = {
  turnip: ['Turnip Ale', { atk: .1, t: 240 }, 'cream', 'Honest. Cloudy. Honestly cloudy.'], leek: ['Leek Cordial', { regen: 1, t: 240 }, 'leaf', 'Better than it sounds. It would have to be.'], pea: ['Pea Wine', { spd: .1, t: 240 }, 'green', 'Light on the tongue and on the feet.'], cabbage: ['Cabbage Brandy', { def: 5, t: 300 }, 'teal', 'After two glasses, nothing hurts.'],
  strawberry: ['Strawberry Wine', { spd: .14, regen: 1, t: 300 }, 'red', 'Spring with a cork in it.'], onion: ['Onion Grog', { atk: .13, t: 270 }, 'orange', 'Keeps friends at a distance. Foes too.'], barley: ['Small Beer', { atk: .06, regen: 1, t: 200 }, 'thatch', 'What everyone drinks before noon.'], beet: ['Beetroot Stout', { leech: 2, t: 270 }, 'crimson', 'Heals as you hit. Stains as you spill.'],
  hops: ['Hearthmoor Bitter', { atk: .15, t: 300 }, 'gold', 'Named after the drink, or the town. Nobody is sure.'], poppy: ['Poppy Cordial', { regen: 2, t: 270 }, 'pink', 'One spoonful. All right, two.'], melon: ['Melon Wine', { hp: 45, t: 420 }, 'leaf', 'A whole summer in a glass.'], carrot: ['Carrot Cider', { crit: .06, t: 300 }, 'fire', 'It helps you see openings.'],
  garlic: ['Garlic Tonic', { undead: .35, t: 420 }, 'bone', 'The dead cannot stand it. Nor can the living.'], gourd: ['Gourd Porter', { def: 8, hp: 30, t: 420 }, 'orange', 'Thick enough to stop an arrow.'], grape: ['Hale Red', { crit: .09, t: 360 }, 'purple', 'From your own vines. The barons fight over it.'], frostcap: ['Frost Schnapps', { chill: 1, def: 3, t: 360 }, 'ice', 'Your blows leave rime behind.'],
  moonpetal: ['Moonshine', { regen: 4, spd: .08, t: 360 }, 'moon', 'It is called that for two reasons.'], bloodthistle: ['Thistle Bitters', { leech: 4, atk: .1, t: 360 }, 'crimson', 'Every wound you give pays you back.'], emberroot: ['Dragonwater', { burn: 1, atk: .28, t: 360 }, 'ember', 'Do not breathe near candles.'], berry: ['Berry Cordial', { regen: 1, t: 200 }, 'blue', 'Hedgerow in a bottle.'], honey: ['Mead', { atk: .18, hp: 20, t: 420 }, 'yellow', 'The oldest drink there is, and the bees know it.']
};
/* in a crock: name, colour */
const JAR = {
  turnip: ['Pickled Turnips', 'purple'], leek: ['Pickled Leeks', 'leaf'], pea: ['Pease Relish', 'green'], cabbage: ['Sour Cabbage', 'teal'], strawberry: ['Strawberry Jam', 'red'], onion: ['Pickled Onions', 'bone'], beet: ['Pickled Beetroot', 'crimson'], poppy: ['Poppy Jelly', 'pink'], melon: ['Melon Jam', 'leaf'], carrot: ['Pickled Carrots', 'orange'], garlic: ['Pickled Garlic', 'cream'],
  gourd: ['Gourd Relish', 'fire'], grape: ['Grape Jelly', 'purple'], frostcap: ['Frostcap Pickle', 'ice'], moonpetal: ['Moonpetal Jelly', 'moon'], bloodthistle: ['Thistle Jelly', 'crimson'], emberroot: ['Ember Mustard', 'ember'], berry: ['Berry Jam', 'blue'], mush: ['Pickled Mushrooms', 'leather'], egg: ['Pickled Eggs', 'yellow']
};
item('honey', { name: 'Honey', type: 'food', keep: 1, val: 70, eat: [30, 55], ic: ['honeypot', 'yellow'], desc: 'Better if there are flowers near the hive.' });
/* flowers a hive can taste of */
const FLOWER = { poppy: ['Poppy Honey', 160, 'red'], strawberry: ['Blossom Honey', 125, 'pink'], bloodthistle: ['Thistle Honey', 220, 'crimson'], moonpetal: ['Moonpetal Honey', 280, 'moon'] };
for (const k in FLOWER) item('honey_' + k, { name: FLOWER[k][0], type: 'food', keep: 1, val: FLOWER[k][1], eat: [30 + FLOWER[k][1] / 5 | 0, 60 + FLOWER[k][1] / 4 | 0], ic: ['honeypot', FLOWER[k][2]], desc: 'The bees have been at the ' + CROPS[k].name.toLowerCase() + '.' });
for (const k in DRINK) { const [name, buff, c, desc] = DRINK[k], v = ITEMS[k].val; item('wine_' + k, { name, type: 'food', drink: 1, aged: 1, keep: 1, val: r5(v * 2.3), eat: [Math.round(12 + v * .1), Math.round(35 + v * .14)], buff, ic: ['bottle', c], desc }); }
for (const k in JAR) { const v = ITEMS[k].val; item('jar_' + k, { name: JAR[k][0], type: 'food', keep: 1, val: r5(v * 1.7 + 30), eat: [Math.round(34 + v * .28), Math.round(38 + v * .3)], ic: ['jar', JAR[k][1]], desc: 'Keeps for a year and heals in a hurry.' }); }
for (const I of Object.values(ITEMS).filter(i => i.type === 'fish')) item('smoked_' + I.id, { name: 'Smoked ' + I.name.replace(/^(River|Brook|Old|Bog) /, ''), type: 'food', keep: 1, val: r5(I.val * 1.9), eat: [Math.round(44 + I.val * .22), Math.round(50 + I.val * .22)], buff: { regen: 1, t: 180 }, ic: ['smoked', I.ic[1]], desc: I.id === 'goldcarp' ? 'Tobin must never know.' : 'Dark outside, soft inside.' });
item('wheel', { name: 'Hearthmoor Blue', type: 'food', keep: 1, val: 240, eat: [90, 110], buff: { def: 4, hp: 20, t: 300 }, ic: ['wheel'], desc: 'The veins are meant to be there.' });
item('cloth', { name: 'Woollen Cloth', val: 300, ic: ['cloth', 'cream'], desc: 'Sew it into a cloak, or sell it by the bolt.' }); item('silkcloth', { name: 'Silk Cloth', val: 64, ic: ['cloth', 'pink'], desc: 'Barely sticky at all.' });
item('seal', { name: 'Castle Seal', val: 0, ic: ['seal'], desc: 'Lady Rosamund\'s thanks, in wax. The castle stores take them instead of gold.' });
item('cape_wool', { name: 'Wool Cloak', type: 'armor', slot: 'cape', stack: 1, val: 420, def: 2, hp: 12, lvl: 5, ic: ['cape', 'brown'], look: { capeR: 'brown' }, desc: '+12 health. Smells of sheep when wet.' });
item('cape_silk', { name: 'Silk Cloak', type: 'armor', slot: 'cape', stack: 1, val: 520, spd: .06, crit: .03, lvl: 9, ic: ['cape', 'pink'], look: { capeR: 'pink' }, desc: '+6% move speed, +3% critical chance' });
item('cape_castle', { name: 'Castle Colours', type: 'armor', slot: 'cape', stack: 1, val: 900, def: 4, hp: 30, lvl: 8, ic: ['cape', 'purple'], look: { capeR: 'purple' }, desc: '+30 health. Guards salute it. Not you, it.' });
item('cloche', { name: 'Glass Cloche', type: 'place', place: 'cloche', val: 60, ic: ['cloche'], desc: 'Set it over tilled soil. Anything grows beneath it, in any season.' });
item('sprinkler2', { name: 'Great Water Clock', type: 'place', place: 'sprinkler2', val: 400, ic: ['prop', ['sprinkler2', .84]], desc: 'Waters the 24 tiles around it every morning.' });
item('goldturnip', { name: 'Golden Turnip', type: 'place', place: 'goldturnip', val: 0, ic: ['prop', ['goldturnip', .53]], desc: 'The castle\'s highest honour. Something grows beside it every morning.' });
item('satchel', { name: 'Steward\'s Satchel', type: 'key', stack: 1, val: 0, ic: ['satchel'], desc: '12 more places in your bag, for good.' });

/* ---- the machines ---- */
/* into: what an item becomes, or nothing if it does not belong in there */
const MACH = {
  cask: { name: 'Cask', hrs: 14, cap: 6, aged: 1, buy: 380, into: k => DRINK[k] && 'wine_' + k, takes: 'crops, berries and honey', doing: 'Brewing', d: 'Turns crops into drinks that help you fight. Leave them in longer and they age.', r: 7 },
  crock: { name: 'Pickling Crock', hrs: 8, cap: 6, buy: 260, into: k => JAR[k] && 'jar_' + k, takes: 'vegetables, fruit, flowers, mushrooms and eggs', doing: 'Pickling', d: 'Turns crops into jam and pickles that heal you in a hurry.', r: 7 },
  hive: { name: 'Straw Hive', days: 2, cap: 2, buy: 220, takes: 'nothing but sunshine', doing: 'Humming', d: 'Honey every 2 days, except in winter. It takes its taste from the flowers nearby.', r: 6 },
  smoker: { name: 'Smokehouse', hrs: 5, cap: 6, buy: 420, sk: 'fishing', into: k => ITEMS[k].type === 'fish' && 'smoked_' + k, takes: 'fish of any kind', doing: 'Smoking', d: 'Turns any fish into a hot meal worth nearly twice as much.', r: 9, box: [-13, -8, 26, 8] },
  loom: { name: 'Loom', hrs: 8, cap: 6, buy: 520, into: k => ({ wool: 'cloth', silk: 'silkcloth' })[k], takes: 'wool and spider silk', doing: 'Weaving', d: 'Turns wool and spider silk into cloth for cloaks.', r: 10, box: [-15, -6, 30, 6] },
  press: { name: 'Cheese Press', hrs: 10, cap: 6, buy: 340, into: k => k === 'milk' && 'wheel', takes: 'milk', doing: 'Pressing', d: 'Turns milk into Hearthmoor Blue.', r: 8, box: [-12, -6, 24, 6] }
};
for (const k in MACH) item(k, { name: MACH[k].name, type: 'place', place: k, val: Math.round(MACH[k].buy * .3), buy: MACH[k].buy, ic: ['prop', ['m_' + k, { cask: .84, crock: .98, hive: .78, smoker: .49, loom: .6, press: .58 }[k]]], desc: MACH[k].d });
RECIPES.push(
  { out: 'cask', at: 'hand', need: { wood: 25, bar_copper: 1 }, sk: 'farming', lvl: 3 }, { out: 'crock', at: 'hand', need: { stone: 20, coal: 2 }, sk: 'farming', lvl: 2 }, { out: 'hive', at: 'hand', need: { wood: 8, fiber: 20 }, sk: 'farming', lvl: 4 }, { out: 'smoker', at: 'hand', need: { stone: 25, wood: 15, coal: 3 }, sk: 'fishing', lvl: 4 },
  { out: 'press', at: 'hand', need: { wood: 20, stone: 12, bar_copper: 1 }, sk: 'farming', lvl: 4 }, { out: 'loom', at: 'hand', need: { wood: 35, fiber: 12, bar_iron: 1 }, sk: 'farming', lvl: 5 }, { out: 'cape_wool', at: 'hand', need: { cloth: 2, hide: 2 }, sk: 'farming', lvl: 5 }, { out: 'cape_silk', at: 'hand', need: { silkcloth: 6 }, sk: 'farming', lvl: 7 }
);
SHOPS.carpenter.list.push('cask', 'crock', 'smoker', 'press', 'loom'); SHOPS.ranger.list.push('hive');
for (const [n, like, love] of [['garrick', ['wine_hops', 'wine_barley', 'wine_turnip', 'jar_onion'], ['wine_honey']], ['odo', ['wine_onion', 'jar_egg', 'jar_onion'], ['wine_gourd']], ['rosamund', ['jar_strawberry', 'wine_strawberry', 'honey'], ['wine_grape', 'honey_moonpetal']], ['marta', ['jar_cabbage', 'cloth', 'honey'], ['wheel']], ['anselm', ['wine_grape', 'honey', 'wine_garlic'], ['wine_honey', 'wine_moonpetal']], ['isolde', ['wine_beet', 'smoked_trout'], ['wine_bloodthistle']], ['wren', ['honey', 'jar_mush', 'jar_berry'], ['honey_poppy']], ['tobin', ['wine_onion', 'smoked_herring', 'smoked_mackerel'], ['smoked_sturgeon']], ['hesper', ['jar_mush', 'jar_bloodthistle'], ['wine_moonpetal', 'wine_bloodthistle']], ['bram', ['wine_hops', 'jar_onion', 'wheel'], ['wine_hops']], ['pip', ['jar_strawberry', 'jar_berry', 'honey'], ['honey_strawberry']]]) { NPCS[n].likes.push(...like); NPCS[n].loves.push(...love); }

/* ---- how they look: st 0 empty, 1 at work, 2 ready ---- */
const MACH_ART = {
  cask: [30, 32, 15, 27, (p, st, f) => { p.part(q => { q.poly([[-11, 0], [-9, -7], [-5, -4], [5, -4], [9, -7], [11, 0], [7, 0], [5, -2], [-5, -2], [-7, 0]], R.darkwood, .55); }); p.part(q => { q.ell(0, -14, 9.6, 9, R.wood, { b: -.16 }); q.ell(0, -11, 9.6, 9.2, R.wood, { d: .7, tex: x => ((x + 40) % 4 < 1 ? -.24 : 0) }); }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.dot(Math.round(Math.cos(a) * 7.6), Math.round(-11 + Math.sin(a) * 7.2), R.iron[Math.sin(a + .7) < 0 ? 3 : 1]); } p.rect(-1, -8, 3, 3, R.gold[3]).rect(-1, -8, 3, 1, R.gold[4]).rect(0, -5, 1, 2, R.gold[2]); p.rect(-2, -23, 4, 2, R.wood[4]); if (st === 1) { p.ell((f % 2) - .5, -23.4 - (f % 3) * .5, 3 + f % 2, 1.8, R.white); p.dot(f - 2, -27 + (f % 2), R.white[4]); } }],
  crock: [26, 30, 13, 26, (p, st, f) => { p.part(q => { q.ell(0, -7.4, 8.6, 7.4, R.tileR); q.rect(-6, -16, 12, 4, (i, j) => R.tileR[j === 0 ? 4 : i > 9 ? 1 : 3]); }); p.rect(-8, -8, 16, 2, (i) => R.sandstone[i < 5 ? 4 : i > 12 ? 1 : 3]); for (let i = 0; i < 4; i++) p.dot(-6 + i * 4, -7, R.tileR[1]); const u = st === 1 ? f % 2 : 0; p.part(q => q.ell(0, -16.6 - u, 7, 2.3, R.wood)); p.part(q => q.ell(0, -19.6 - u, 3.6, 2.6, R.stone)); if (st === 1) { p.dot(-6, -18 - f, R.white[3]).dot(6, -20 + f % 2, R.white[4]); } }],
  hive: [28, 38, 14, 33, (p, st) => { p.rect(-9, -8, 18, 2, (i, j) => R.wood[j ? 2 : 4]); p.rect(-8, -6, 2, 6, R.wood[2]).rect(6, -6, 2, 6, R.wood[1]).rect(-3, -6, 2, 5, R.wood[1]).rect(2, -6, 2, 5, R.wood[1]); p.part(q => { for (const [y, w, h] of [[-10, 8.6, 3], [-13.4, 8.4, 3], [-16.8, 7.4, 3], [-20, 5.8, 2.8], [-22.8, 3.6, 2.2]]) q.ell(0, y, w, h, R.thatch, { b: .04, tex: x => ((x + 60) % 3 < 1 ? -.13 : 0) }); }); p.cap(0, -25, 0, -27, 1.2, .8, R.thatch); p.ell(0, -10, 2.4, 2.2, [R.black[0]]); if (st === 2) { p.cap(3, -9, 3.4, -5, 1, .8, R.yellow); p.dot(3, -4, R.yellow[4]); } }],
  smoker: [40, 58, 20, 52, (p, st, f) => { p.part(q => q.rect(-13, -12, 26, 12, (i, j) => brick(R.stone, i, j, 4))); p.part(q => q.rect(-12, -31, 24, 20, (i, j) => i % 5 === 4 ? R.darkwood[0] : R.wood[i % 5 === 0 ? 3 : 2])); p.part(q => q.poly([[-17, -29], [0, -43], [17, -29], [14, -27], [0, -38], [-14, -27]], R.darkwood, (x) => .74 - x * .014)); p.poly([[-13, -29], [0, -39], [13, -29]], R.wood, .34); p.rect(5, -46, 5, 9, (i, j) => R.stone[j === 0 ? 4 : i < 2 ? 3 : 1]); p.rect(-6, -27, 12, 13, R.black[0]); for (const [x, y] of [[-3, 0], [1, 1], [4, 0]]) { p.line(x, -27, x, -24, R.thatch[2]); p.ell(x, -20.5 + y, 1.4, 3, st ? R.brown : R.black, { b: st ? .12 : 0 }); } p.rect(-5, -7, 10, 7, R.black[0]); if (st === 1) { p.ell(0, -3, 4.4, 2.6 + (f % 2) * .6, R.fire, { b: .1 }); p.ell((f % 3) - 1, -5, 1.6, 2, R.fire, { b: .3 }); } else p.rect(-3, -2, 6, 2, R.darkwood[2]); }],
  loom: [42, 44, 21, 39, (p, st, f) => { p.rect(-15, -34, 3, 34, (i) => R.wood[4 - i]).rect(12, -34, 3, 34, (i) => R.wood[3 - i]); p.part(q => q.rect(-17, -36, 34, 4, (i, j) => R.wood[j === 0 ? 4 : 2])); p.part(q => q.rect(-16, -9, 32, 4, (i, j) => R.wood[j === 0 ? 4 : 2])); p.rect(-17, -2, 7, 2, R.darkwood[2]).rect(10, -2, 7, 2, R.darkwood[2]); for (let x = -10; x <= 10; x += 2) p.line(x, -32, x, -9, R.cream[x % 4 ? 3 : 2]); if (st) { const h = st === 2 ? 20 : 12; p.part(q => q.rect(-11, -9 - h, 23, h, (i, j) => (j + (i >> 2)) % 5 === 0 ? R.red[2] : R.cream[(i + j) % 2 ? 4 : 3])); if (st === 1) p.part(q => q.cap(-8 + f * 5, -10 - h, -4 + f * 5, -10 - h, 1.3, 1.3, R.wood)); } p.rect(-12, -24, 25, 2, (i, j) => R.wood[j ? 1 : 4]); }],
  press: [34, 42, 17, 37, (p, st) => { p.rect(-12, -30, 4, 30, (i) => R.wood[4 - i]).rect(8, -30, 4, 30, (i) => R.wood[Math.max(0, 3 - i)]); p.part(q => q.rect(-14, -33, 28, 5, (i, j) => R.wood[j === 0 ? 4 : j > 3 ? 1 : 2])); p.part(q => q.rect(-14, -5, 28, 5, (i, j) => R.wood[j === 0 ? 4 : 2])); const y = st === 1 ? -17 : -22; p.rect(-2, -36, 4, 36 + y - 0, (i, j) => R.iron[(j + i) % 3 ? 3 : 1]); p.part(q => q.cap(-8, -36, 8, -36, 1.4, 1.4, R.darkwood)); p.part(q => q.rect(-7, y, 14, 3, (i, j) => R.wood[j ? 2 : 4])); if (st) { p.part(q => { q.ell(0, -8, 7, 3.4, R.orange); q.rect(-7, -13, 14, 5, (i) => R.yellow[i < 3 ? 4 : i > 11 ? 1 : 3]); q.ell(0, -13, 7, 2.6, R.yellow, { b: .16 }); }); if (st === 1) p.part(q => q.rect(-7, y, 14, 3, (i, j) => R.wood[j ? 2 : 4])); } else p.ell(0, -6, 7, 1.6, R.darkwood, { b: .1 }); }]
};
const machSprite = (k, st, f) => { const A = MACH_ART[k]; return sprite(`mach${k}${st}${f}`, A[0], A[1], A[2], A[3], p => A[4](p, st, f)); };
for (const k in MACH_ART) { const A = MACH_ART[k]; PROP['m_' + k] = [A[0], A[1], A[2], A[3], p => A[4](p, k === 'hive' || k === 'loom' || k === 'press' ? 2 : 0, 0)]; }
PROP.sprinkler2 = [34, 36, 17, 31, p => { p.part(q => { q.ell(0, -4, 12, 5, R.stone); q.ell(0, -7, 12, 5, R.stone, { b: .1 }); }); p.ell(0, -7.6, 9.6, 3.4, R.blue, { hi: .5 }); p.cap(0, -8, 0, -20, 2.4, 1.8, R.copper); p.part(q => q.ell(0, -21, 7, 3.4, R.copper)); p.part(q => q.ell(0, -24, 2.4, 2.4, R.gold)); for (const s of [-1, 1]) { p.line(s * 7, -21, s * 11, -14, R.ice[4]).line(s * 4, -19, s * 6, -10, R.ice[3]); } }];
PROP.goldturnip = [30, 46, 15, 41, p => { p.part(q => { q.rect(-10, -5, 20, 5, (i, j) => R.stone[j === 0 ? 4 : i > 15 ? 1 : 2]); q.rect(-7, -14, 14, 9, (i, j) => R.stone[i < 2 ? 4 : i > 11 ? 1 : 3]); }); p.rect(-4, -11, 8, 3, R.gold[2]).rect(-3, -10, 6, 1, R.gold[4]); for (const [x, y] of [[-6, -36], [0, -39], [6, -35]]) p.part(q => q.cap(0, -27, x, y, 1.6, 2.2, R.gold, { b: .05 })); p.part(q => q.ell(0, -22, 9, 8, R.gold)); p.cap(0, -15, 0, -13, 1.4, .8, R.gold); p.rect(-5, -26, 2, 3, R.gold[4]).dot(-3, -27, R.white[4]); }];
/* the glass bell is see-through, so it is painted by hand over whatever grows inside */
let clocheC = null;
const clocheSpr = () => clocheC || (clocheC = (() => { const c = mkCanvas(18, 23), g = c.getContext('2d'), row = [[7, 4], [5, 8], [4, 10], [3, 12], [2, 14], [2, 14], [1, 16]]; g.fillStyle = 'rgba(181,230,238,.2)'; for (let y = 0; y < 18; y++) { const [x, w] = row[Math.min(6, y)]; g.fillRect(x, y + 3, w, 1); } g.fillStyle = 'rgba(242,255,255,.85)'; for (let y = 0; y < 18; y++) { const [x, w] = row[Math.min(6, y)]; g.fillRect(x, y + 3, 1, 1); g.fillRect(x + w - 1, y + 3, 1, 1); } g.fillRect(7, 3, 4, 1); g.fillRect(5, 4, 2, 1); g.fillRect(11, 4, 2, 1); g.fillRect(4, 8, 1, 7); g.fillRect(5, 6, 1, 3); g.fillStyle = '#bfe6e6'; g.fillRect(8, 0, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(8, 0, 1, 1); g.fillStyle = '#54331f'; g.fillRect(0, 20, 18, 2); g.fillStyle = '#a87440'; g.fillRect(0, 20, 18, 1); c.ax = 9; c.ay = 18; return c; })());

/* ---- working them ---- */
const nowMin = () => absDay() * 1440 + G.time;
const clockAt = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`; };
const machBusy = p => !!(p.store && p.store.t1 && nowMin() < p.store.t1);
/* what would come out right now */
function machOut(p) {
  const M = MACH[p.pk], s = p.store; if (!s || !s.id) return null; if (M.days) return { id: s.id, n: s.n, q: 0 }; const t = nowMin(); if (t < s.t1) return null;
  return { id: M.into(s.id), n: s.n, q: Math.min(3, (s.q || 0) + (M.aged ? Math.floor((t - s.t1) / 1440) : 0)) };
}
const machState = p => machOut(p) ? 2 : MACH[p.pk].days ? (G.season < 3 ? 1 : 0) : p.store ? 1 : 0;
/* days end at two in the morning and begin at six, so say when in terms the player lives by */
function readyText(p) {
  const M = MACH[p.pk], s = p.store; if (M.days) return G.season > 2 ? 'The bees sleep through the winter' : `Honey in ${Math.max(1, M.days - (s && s.d || 0))} day${M.days - (s && s.d || 0) > 1 ? 's' : ''}`; const m = s.t1 - absDay() * 1440;
  return m <= 1560 ? 'Ready at ' + clockAt(m + 59) : m <= 1800 ? 'Ready when you wake tomorrow' : m <= 3000 ? `Ready tomorrow at ${clockAt(m - 1440 + 59)}` : `Ready in ${Math.ceil((m - 360) / 1440)} days`;
}
const machLabel = p => { const o = machOut(p), M = MACH[p.pk]; if (o) return `Collect ${ITEMS[o.id].name}`; if (M.days || p.store) return `${M.name}: ${readyText(p).toLowerCase()}`; const h = held(); return h && M.into(h.id) ? `Fill with ${ITEMS[h.id].name.toLowerCase()}` : `Use the ${M.name.toLowerCase()}`; };
function fillMach(p, i) {
  const M = MACH[p.pk], s = P.inv[i]; if (!s || M.days || p.store || !M.into(s.id)) { sfx('no'); return false; } const id = s.id, q = s.q || 0; let n = 0;
  for (const j of [i, ...P.inv.keys()]) { const z = P.inv[j]; if (!z || n >= M.cap || (j !== i && !sameStack(z, id, q))) continue; const k = Math.min(M.cap - n, z.n); n += k; z.n -= k; if (z.n <= 0) P.inv[j] = null; }
  const t = nowMin(); p.store = { id, n, q, t0: t, t1: t + M.hrs * 60 }; recalc(); Bus.emit('inv'); sfx(p.pk === 'cask' || p.pk === 'crock' ? 'splash' : 'chop'); burst(p.x, p.y, 16, 'dust', 8, 40); p.shake = .25; if (P.guide) P.guide.mach = 1; return true;
}
function useMach(p) {
  const M = MACH[p.pk], o = machOut(p), h = held();
  if (o) {
    const left = giveItem(o.id, o.n, { q: o.q }), got = o.n - left; if (!got) { hint('Your bag is full.'); sfx('no'); return; } if (left) p.store.n = left; else p.store = M.days ? { d: 0 } : null;
    sfx('harvest'); burst(p.x, p.y, 20, 'gold', 12, 60, { up: 90 }); p.shake = .2; P.bob = .25; addXP(M.sk || 'farming', got * (4 + itemVal(o) * .04)); bump('goods', got); return;
  }
  if (!p.store && h && !M.days && M.into(h.id)) { fillMach(p, P.hot); return; } UI.machine(p);
}
/* taken up with the pick, a machine gives back whatever is in it */
function machSpill(p) { const o = machOut(p) || (p.store && p.store.t1 ? { id: p.store.id, n: p.store.n, q: p.store.q } : null); if (o) dropItem(p.x, p.y, o.q ? o : { id: o.id, n: o.n }); }

/* ---- overnight, and the small signs of life ---- */
function goodsDay(rep) {
  const W = G.world; rep.goods = 0; for (const p of W.props) {
    if (p.pk === 'hive' && G.season < 3) { const s = p.store = p.store || { d: 0 }; if (!s.id && ++s.d >= MACH.hive.days) { let best = null, bd = 6; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const t = W.soil.get(((p.y - 5 >> 4) + j) * W.w + (p.x >> 4) + i); if (t && t.c && FLOWER[t.c.id] && cropStage(t.c) > 2 && (!best || ITEMS['honey_' + t.c.id].val > ITEMS[best].val) && Math.hypot(i, j) < bd) best = 'honey_' + t.c.id; } p.store = { id: best || 'honey', n: MACH.hive.cap }; } }
    if (p.pk === 'goldturnip' && G.map === W) dropItem(p.x, p.y + 6, { id: 'seed_' + rnd.pick(seasonSeeds()), n: 3 }, { t: -9999 }); if (MACH[p.pk] && machOut(p)) rep.goods++;
  }
}
function goodsTick(dt) {
  if ((G.goodT = (G.goodT || 0) - dt) > 0 || G.map !== G.world) return; G.goodT = .22; const day = G.time > 6 * 60 && G.time < 19.5 * 60;
  G.map.near(G.cam.x, G.cam.y, 330, p => {
    if (!MACH[p.pk]) return; const st = machState(p);
    if (p.pk === 'hive') { if (G.season < 3 && day && !G.rain) for (let i = 0; i < 2; i++) { const a = rnd() * TAU; part(p.x + Math.cos(a) * 9, p.y + 1 + Math.sin(a) * 3, 9 + rnd() * 20, Math.cos(a) * 26, Math.sin(a) * 15, (rnd() - .4) * 30, .5 + rnd() * .5, i ? '#f8dd5a' : '#201c2b', 1, 0); } }
    else if (st === 1) { if (p.pk === 'smoker') part(p.x + 7, p.y + 1, 44, 3 + rnd() * 5, 0, 15 + rnd() * 8, 2.4, rnd() < .5 ? '#cfd0d2' : '#9ea0a8', 2 + (rnd() < .5 ? 1 : 0), -2, { smoke: 1 }); else if (p.pk === 'cask' && rnd() < .5) part(p.x + rnd.range(-3, 3), p.y + 1, 24, 0, 0, 14, .5, '#ffffff', 1, 0); else if (p.pk === 'crock' && rnd() < .3) part(p.x + rnd.range(-5, 5), p.y + 1, 18, 0, 0, 16, .5, '#cdd6e0', 1, 0); if (rnd() < .04) p.shake = .16; }
    else if (st === 2 && rnd() < .25) part(p.x + rnd.range(-9, 9), p.y + 1, 6 + rnd() * 22, 0, 0, 8, .6, '#fff6b0', 1, 0);
  });
}
/* a little sign over anything that is ready */
const bubbleSpr = () => sprite('readybub', 24, 26, 12, 24, p => { p.part(q => { q.rect(-9, -21, 18, 16, (i, j) => (i === 0 || i === 17) && (j === 0 || j === 15) ? 0 : R.cream[j < 1 ? 4 : j > 13 ? 2 : 3]); q.poly([[-3, -5], [3, -5], [0, -1]], R.cream, .5); }); });
function machOver(g, p, x, y) { const o = machOut(p); if (!o) return; const A = MACH_ART[p.pk], b = bubbleSpr(), s = dropSprite(ITEMS[o.id]), yy = Math.round(y - A[3] + 2 - (reduceMotion ? 0 : Math.abs(Math.sin(G.clock * 2.4 + p.x)) * 3)); g.drawImage(b, Math.round(x) - b.ax, yy - b.ay); g.drawImage(s, Math.round(x) - s.ax, yy - 5 - s.ay); }
Object.assign(ACTS, {
  work: { label: machLabel, fn: useMach }
});

/* ---- castle orders: three a day on the notice board ---- */
const MANY = { barley: 'barley', garlic: 'garlic', grape: 'bunches of grapes', beet: 'beetroots', bread: 'loaves of barley bread', roast: 'plates of roast meat', stew: 'bowls of reaper\'s stew', chowder: 'bowls of fisher\'s chowder', cheese: 'soft cheeses', wheel: 'wheels of Hearthmoor Blue', cloth: 'bolts of woollen cloth', any_fish: 'fish of any kind', any_smoked: 'smoked fish of any kind', meat: 'cuts of raw meat', berry: 'wild berries', silk: 'spider silk', wood: 'wood', stone: 'stone', goo: 'slime', herb: 'kingsfoil', milk: 'jugs of milk' };
/* "5 turnips", "3 jars of strawberry jam" */
const many = (id, n) => { if (MANY[id]) return `${n} ${MANY[id]}`; const w = ITEMS[id].name.toLowerCase(); if (id.startsWith('wine_')) return `${n} bottle${n > 1 ? 's' : ''} of ${id === 'wine_hops' ? 'Hearthmoor Bitter' : w}`; if (id.startsWith('jar_')) return `${n} jar${n > 1 ? 's' : ''} of ${w}`; if (id.startsWith('honey')) return `${n} pot${n > 1 ? 's' : ''} of ${w}`; return `${n} ${n < 2 || /s$/.test(w) ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'}`; };
const plain = (id, n = 1) => n > 1 ? many(id, n) : ITEMS[id].name.toLowerCase().replace('hearthmoor', 'Hearthmoor');
/* glass in hand or on the field means seeds of every season are worth stocking */
const glassy = () => countItem('cloche') > 0 || G.world.props.some(p => p.pk === 'staysnow') || [...G.world.soil.values()].some(s => s.g);
const ORDER_SAYS = {
  crop: ['The cook says the last lot were "philosophical". She would like solid ones.', 'For the Thursday soup, which is served on Tuesdays.', 'The goose has been at the stores again.', 'Lady Rosamund will be counting them herself.', 'Muddy is fine. Nibbled is not.', 'Forty people, one pot. Please hurry.'],
  goods: ['For the high table, where people notice.', 'A baron is visiting. Make it the good stuff.', 'The steward tried to make his own. We have buried the pot.', 'For medicinal purposes, says the chaplain.', 'The ambassador finished ours and asked for the recipe. There is no recipe. Hurry.', 'Somebody\'s birthday. Nobody will say whose.'],
  larder: ['The larder has an echo in it.', 'The dogs were promised some. The dogs remember.', 'No questions about what it is for, please.', 'The quartermaster would like to look less worried.', 'Winter is a long word in a cold castle.', 'It is for the goose. Do not ask.']
};
const hasMach = k => countItem(k) > 0 || G.world.props.some(p => p.pk === k);
function orders() {
  const out = [], d = absDay(); if (!P.done.harvest && !P.done.kitchen) return out; const fl = P.sk.farming.l, L = seasonSeeds().filter(c => CROPS[c].lvl <= fl + 2), val = k => ITEMS[k] ? ITEMS[k].val : k === 'any_smoked' ? 95 : 48;
  for (let i = 0; i < 3; i++) {
    const id = `o${d}_${i}`; out.push(id); if (QUESTS[id]) continue; const r = RNG(G.seed + d * 131 + i * 7919); for (let k = 0; k < 5; k++) r(); let it, n, kind = ['crop', 'goods', 'larder'][i], pay = 1.35, seals = 1;
    if (kind === 'goods') { const pool = []; if (hasMach('cask')) for (const c of L) if (DRINK[c]) pool.push('wine_' + c); if (hasMach('crock')) for (const c of L) if (JAR[c]) pool.push('jar_' + c); if (hasMach('smoker')) pool.push('any_smoked', 'any_smoked', 'any_smoked'); if (hasMach('press') && G.animals.some(a => a.k === 'cow')) pool.push('wheel', 'wheel'); if (hasMach('loom') && G.animals.some(a => a.k === 'sheep')) pool.push('cloth'); if (hasMach('hive') && G.season < 3) pool.push('honey', 'honey'); const made = pool.length; if (!made) pool.push('bread', 'roast', 'stew'); it = r.pick(pool); n = made ? r.int(2, 4) : r.int(2, 3); pay = made ? 1.3 : 1.5; seals = made ? 2 : 1; }
    else if (kind === 'crop') { it = r.pick(L.length ? L : ['turnip']); n = CROPS[it].val > 150 ? r.int(2, 3) : CROPS[it].val > 70 ? r.int(3, 5) : r.int(4, 8); }
    else { const own = k => G.animals.some(a => a.k === k); [it, n] = r.pick([['meat', 5, P.lvl > 0], ['hide', 4, P.lvl > 0], ['any_fish', 3, 1], ['berry', 6, G.season < 3], ['wood', 30, 1], ['stone', 25, 1], ['goo', 6, 1], ['mush', 4, P.lvl > 4 && G.season < 3], ['shell', 4, P.lvl > 4], ['herb', 4, G.season < 3], ['pelt', 4, P.lvl > 5], ['silk', 4, P.lvl > 7], ['bone', 8, P.lvl > 9], ['milk', 3, own('cow')], ['egg', 4, own('chicken')]].filter(q => q[2])); pay = 1.7; }
    const v = val(it) * n, g = Math.max(30, r5(v * pay)); if (v > 700) seals++; QUESTS[id] = { name: `Castle order: ${ANYOF[it] ? ANYOF[it].name : MANY[it] || /^(wine_|jar_|honey)/.test(it) ? ITEMS[it].name : cap1(many(it, 2).slice(2))}`, by: 'board', order: 1, goal: [['have', it, n, `Bring ${many(it, n)}`]], text: r.pick(ORDER_SAYS[kind]), rew: { gold: g, items: [['seal', seals]], xp: { farming: Math.round(Math.min(400, 24 + v * .12)) } } };
  } return out;
}
/* what the castle stores will part with, in seals */
const STORES = [['cloche', 2], ['seed_moonpetal', 1], ['seed_emberroot', 3], ['sprinkler2', 8], ['cape_castle', 12], ['ring_green', 12], ['satchel', 15], ['goldturnip', 30]];
