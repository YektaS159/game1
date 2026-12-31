'use strict';
/* Oddments. Slimes keep whatever they swallow: you can see it in there, and it falls out when the slime does.
   And the Admiral, who is Pip's wooden duck. */
const GULPS = [['bone', 5], ['turnip', 4], ['coin', 5], ['boot', 4], ['shoe', 3], ['sword', 2], ['duck', 1]].flatMap(([k, n]) => Array(n).fill(k));
const GPICS = new Map(), lostDuck = () => !!P.quests.duck && !countItem('duck');
/* the same on everybody's screen, except the Admiral, who is only ever inside your own slime */
const gulpOf = m => { const g = m.gulp || GULPS[vary(m, GULPS.length)]; return g === 'duck' && !m.gulp && lostDuck() ? 'bone' : g; };
const gulpPic = (key, o) => m => { const g = gulpOf(m), k = key + g; let p = GPICS.get(k); if (!p) GPICS.set(k, p = ['slime', Object.assign({ key: k, in: g, big: g === 'duck' ? 1.45 : 1.1 }, o)]); return p; };
function coughUp(b) {
  const g = gulpOf(b), at = (s, o) => dropItem(b.x, b.y, s, o); if (rnd() < .5 && g !== 'duck' && g !== 'sword') return;
  if (g === 'bone') at({ id: 'bone', n: 1 }); else if (g === 'turnip') at({ id: 'turnip', n: 1 }); else if (g === 'coin') dropGold(b.x, b.y, 8 + b.lvl * 2.5); else if (g === 'boot') at({ id: 'hide', n: 1 }); else if (g === 'shoe') at({ id: 'ore_iron', n: 1 });
  else if (g === 'sword') { at(gearSlot('sword' + clamp(Math.floor((b.lvl + 2) / 8), 0, 4), rnd() < .3 ? 3 : 2), { shine: 1 }); chat('loot', 'The slime had swallowed a sword. Whose, it does not say.'); }
  else if (b.gulp && lostDuck()) { at({ id: 'duck', n: 1 }, { shine: 1 }); bannerText('The Admiral', 'is free, and slightly sticky'); sfx('squeak', b.x, b.y); chat('loot', `${P.name} has freed the Admiral.`); }
  else at({ id: 'woodduck', n: 1 }, { shine: 1 });
}
Object.assign(MOBS.slime, { pic: gulpPic('s', {}), spoils: coughUp }); Object.assign(MOBS.ooze, { pic: gulpPic('bog', { R: R.bog, k: 1.25 }), spoils: coughUp });
/* one slime near you has him. If that one gets away, another will turn out to have had him all along */
function duckTick() { if (!lostDuck() || G.map !== G.world) return; const L = G.world.actors.filter(a => a.type === 'slime' && !a.dead); if (L.length && !L.some(a => a.gulp === 'duck')) rnd.pick(L).gulp = 'duck'; }

item('duck', { name: 'The Admiral', type: 'key', stack: 1, val: 0, ic: ['duck'], desc: 'A wooden duck. He has been somewhere awful and does not want to talk about it.', use: () => { sfx('squeak'); hint('The Admiral salutes. Take him home to Pip.'); } });
item('woodduck', { name: 'Wooden Duck', type: 'place', place: 'woodduck', val: 45, ic: ['duck'], desc: 'Stands on your land and squeaks when asked. Not a real duck. Do not tell the real ducks.' });
PLACED.woodduck = () => ({ spr: () => propSprite('woodduck'), r: 5, act: 'duck' });
ACTS.duck = { label: () => 'Squeeze the duck', fn(p) { sfx('squeak', p.x, p.y); p.shake = .25; hint(rnd.pick(['It squeaks. It is made of wood. Best not to think about it.', 'Squeak. Somewhere, a slime sits up.', 'The duck looks at your turnips. The duck approves.', 'Squeak. You feel slightly promoted.', 'It squeaks, then waits, as if it were your turn.'])); } };
const duckling = (p, k = 1) => { p.part(q => { q.ell(-1 * k, -4.6 * k, 7 * k, 4.6 * k, R.yellow, { d: .8 }); q.poly([[-6 * k, -6 * k], [-10.4 * k, -10 * k], [-9 * k, -4 * k]], R.yellow, .8); q.ell(-2 * k, -4.8 * k, 3.8 * k, 2.4 * k, R.yellow, { hi: .72 }); }); p.part(q => { q.ell(4 * k, -11.4 * k, 3.9 * k, 3.7 * k, R.yellow); q.poly([[7 * k, -12.6 * k], [11.4 * k, -11 * k], [7 * k, -9.6 * k]], R.orange, .72); }); p.rect(Math.round(4.6 * k), Math.round(-13 * k), Math.max(1, Math.round(k)), Math.max(1, Math.round(1.4 * k)), INK); /* an admiral's hat */ p.part(q => q.poly([[-1.6 * k, -14 * k], [9.4 * k, -14.4 * k], [6 * k, -18.6 * k], [1.6 * k, -18.4 * k]], R.navy || R.night, .62)); p.rect(Math.round(3 * k), Math.round(-16.6 * k), Math.max(1, Math.round(2 * k)), 1, R.gold[4]); };
Object.assign(PROP, { woodduck: [34, 32, 16, 27, p => { p.part(q => q.rect(-10, -3, 20, 3, (i, j) => R.wood[j ? 1 : 3])); p.at(p.ox, p.oy - 3, 0, p.k); duckling(p, 1); }] });
Object.assign(ICON_ART, { duck(p) { p.at(12, 21); duckling(p, 1); } });

QUESTS.duck = {
  name: 'The Captive', by: 'pip', after: 'rats', lvl: 2, goal: [['have', 'duck', 1, 'Find the slime that swallowed the Admiral']],
  text: 'A slime ate the Admiral! He\'s a duck. A wooden one, but he doesn\'t know that. You can see him in there, looking out. He\'s being very brave about it. I\'d get him myself, but I\'ve got to hold this horse.',
  done: 'ADMIRAL! He says it was warm and nobody spoke to him. All right, here\'s the secret he learned in there: slimes keep EVERYTHING they swallow, and some of them have swallowed swords. Also he has a brother. You can have the brother.',
  rew: { gold: 70, items: [['woodduck', 1], ['berry', 5]], xp: { vitality: 60 } }
};
