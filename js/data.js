'use strict';
/* All game data: items, weapons, crops, monsters, recipes, people and quests. */
const TIERS = [
  { id: 'copper', name: 'Copper', wood: 'Ash', m: 'copper', bm: 'wood', dmg: 7, def: 2, lvl: 1, val: 60 },
  { id: 'iron', name: 'Iron', wood: 'Yew', m: 'iron', bm: 'leather', dmg: 12, def: 4, lvl: 6, val: 220 },
  { id: 'steel', name: 'Steel', wood: 'Ironwood', m: 'steel', bm: 'darkwood', dmg: 19, def: 7, lvl: 13, val: 640 },
  { id: 'moon', name: 'Moonsilver', wood: 'Moonwood', m: 'moon', bm: 'moon', dmg: 29, def: 11, lvl: 21, val: 1700 },
  { id: 'ember', name: 'Emberforged', wood: 'Emberwood', m: 'ember', bm: 'ember', dmg: 43, def: 16, lvl: 30, val: 4200 }
];
/* Weapon families. dur: seconds a swing takes, arc in radians. Which class carries which family stands in classes.js */
const FAM = {
  sword: { name: 'Arming Sword', mult: 1, dur: .36, reach: 32, arc: 2.1, kb: 90, two: 0, desc: 'Quick, honest arcs. Good at everything.', q: 'whirl', r: 'lunge' },
  axe: { name: 'Battleaxe', mult: 1.75, dur: .6, reach: 33, arc: 2.4, kb: 130, two: 1, desc: 'Slow and savage. Leap in, stay angry.', q: 'leap', r: 'rage' },
  halberd: { name: 'Halberd', mult: 1.3, dur: .5, reach: 46, arc: .7, kb: 120, two: 1, thrust: 1, desc: 'Reach for days. Keeps trouble at the far end of a pole.', q: 'sweep', r: 'charge' },
  hammer: { name: 'Warhammer', mult: 2.15, dur: .76, reach: 30, arc: 1.9, kb: 230, two: 1, stun: .45, desc: 'Every blow staggers. Subtlety not included.', q: 'quake', r: 'hurl' },
  dagger: { name: 'Twin Daggers', mult: .6, dur: .19, reach: 26, arc: 1.7, kb: 30, two: 0, crit: .14, dual: 1, light: 1, back: 1, desc: 'A flurry of small, rude cuts. A stab in the back is always critical, and you are ready to roll again sooner.', q: 'step', r: 'fan' },
  flail: { name: 'Flail', mult: 1.4, dur: .66, reach: 42, arc: 4.6, kb: 120, two: 0, desc: 'An iron ball on a chain. Swings nearly all the way round.', q: 'storm', r: 'hook' },
  bow: { name: 'Longbow', mult: 1.2, dur: .64, draw: .52, walk: .68, reach: 230, arc: 0, kb: 50, two: 1, ranged: 'arrow', spd: 400, desc: 'Hold for a full draw that goes clean through, let go early for a quick one. The further it flies, the harder it lands.', q: 'volley', r: 'split' },
  crossbow: { name: 'Crossbow', mult: 2.05, dur: .92, reach: 220, arc: 0, kb: 130, two: 1, ranged: 'bolt', spd: 430, pierce: 1, desc: 'One heavy bolt that goes straight through.', q: 'powder', r: 'repeat' },
  staff: { name: 'Hexstaff', mult: 1.28, dur: .52, reach: 180, arc: 0, kb: 60, two: 1, ranged: 'orb', spd: 250, splash: 23, desc: 'Bottled weather, cold fire and bad manners.', q: 'nova', r: 'chain' }
};
const SPECIALS = {
  whirl: { name: 'Whirl Cut', cd: 5, en: 10, desc: 'Spin and cut everything around you.', ic: ['held', { type: 'sword', m: 'steel' }] },
  lunge: { name: 'Lunge', cd: 6, en: 10, desc: 'Dash forward, piercing all in your path.', ic: ['held', { type: 'spear', m: 'steel' }] },
  leap: { name: 'Cleaving Leap', cd: 7, en: 14, desc: 'Leap to the cursor and split the ground.', ic: ['boots', { m: 'red' }] },
  rage: { name: 'Bloodrage', cd: 18, en: 12, desc: '7 seconds of faster swings that heal you.', ic: ['heart', 'crimson'] },
  sweep: { name: 'Great Sweep', cd: 6, en: 11, desc: 'A full circle that throws foes back.', ic: ['held', { type: 'halberd', m: 'steel' }] },
  charge: { name: 'Impaling Rush', cd: 8, en: 13, desc: 'Charge and carry enemies on the point.', ic: ['held', { type: 'spear', m: 'ember' }] },
  quake: { name: 'Earthshaker', cd: 8, en: 15, desc: 'Slam the ground, stunning all nearby.', ic: ['held', { type: 'hammer', m: 'steel' }] },
  hurl: { name: 'Hammer Hurl', cd: 7, en: 11, desc: 'Throw the hammer. It comes back.', ic: ['held', { type: 'hammer', m: 'moon' }] },
  step: { name: 'Shadowstep', cd: 5, en: 9, desc: 'Blink behind a foe with a sure critical.', ic: ['essence', 'purple'] },
  fan: { name: 'Fan of Knives', cd: 7, en: 12, desc: 'Throw a ring of knives.', ic: ['held', { type: 'dagger', m: 'steel' }] },
  storm: { name: 'Maelstrom', cd: 9, en: 15, desc: 'Whirl the chain for 2 seconds while moving.', ic: ['held', { type: 'flail', m: 'steel' }] },
  hook: { name: 'Chain Hook', cd: 6, en: 9, desc: 'Yank a distant foe to your feet.', ic: ['ring', 'iron'] },
  volley: { name: 'Volley', cd: 9, en: 15, desc: 'Call arrows down on the cursor.', ic: ['held', { type: 'bow', m: 'moon' }] },
  split: { name: 'Split Shot', cd: 5, en: 10, desc: 'Loose five arrows in a fan.', ic: ['held', { type: 'bow', m: 'steel' }] },
  powder: { name: 'Powder Bolt', cd: 7, en: 13, desc: 'A bolt with a keg on the end.', ic: ['bomb'] },
  repeat: { name: 'Repeater', cd: 9, en: 14, desc: 'Six quick bolts in a row.', ic: ['held', { type: 'crossbow', m: 'steel' }] },
  nova: { name: 'Frost Nova', cd: 9, en: 15, desc: 'Freeze everything around you.', ic: ['shard', 'ice'] },
  chain: { name: 'Chain Lightning', cd: 7, en: 14, desc: 'Lightning that leaps between foes.', ic: ['shard', 'yellow'] }
};

/* days: growth time; re: regrow days; val: sale price; seed: seed price */
const CROPS = {
  turnip: { name: 'Turnip', s: ['spring', 'autumn'], days: 3, val: 38, seed: 18, lvl: 1 },
  leek: { name: 'Leek', s: ['spring', 'winter'], days: 4, val: 60, seed: 30, lvl: 2 },
  pea: { name: 'Pea', s: ['spring'], days: 6, re: 2, val: 44, seed: 55, lvl: 3 },
  cabbage: { name: 'Cabbage', s: ['spring', 'summer'], days: 6, val: 125, seed: 62, lvl: 4 },
  strawberry: { name: 'Strawberry', s: ['spring'], days: 5, re: 2, val: 70, seed: 95, lvl: 5 },
  onion: { name: 'Onion', s: ['summer'], days: 4, val: 62, seed: 32, lvl: 1 },
  barley: { name: 'Barley', s: ['summer', 'autumn'], days: 3, val: 32, seed: 14, lvl: 1 },
  beet: { name: 'Beetroot', s: ['summer', 'autumn'], days: 4, val: 74, seed: 38, lvl: 3 },
  hops: { name: 'Hops', s: ['summer'], days: 6, re: 1, val: 34, seed: 60, lvl: 4 },
  poppy: { name: 'Poppy', s: ['summer'], days: 5, val: 96, seed: 50, lvl: 5 },
  melon: { name: 'Melon', s: ['summer'], days: 7, val: 230, seed: 95, lvl: 6 },
  carrot: { name: 'Carrot', s: ['autumn', 'spring'], days: 4, val: 56, seed: 28, lvl: 2 },
  garlic: { name: 'Garlic', s: ['autumn'], days: 4, val: 68, seed: 34, lvl: 3 },
  gourd: { name: 'Gourd', s: ['autumn'], days: 7, val: 260, seed: 105, lvl: 6 },
  grape: { name: 'Grapes', s: ['autumn'], days: 6, re: 2, val: 84, seed: 90, lvl: 7 },
  frostcap: { name: 'Frostcap', s: ['winter'], days: 5, val: 110, seed: 48, lvl: 4 },
  moonpetal: { name: 'Moonpetal', s: ['spring', 'summer', 'autumn', 'winter'], days: 6, val: 210, seed: 0, lvl: 8, magic: 1 },
  bloodthistle: { name: 'Bloodthistle', s: ['spring', 'summer', 'autumn', 'winter'], days: 5, val: 165, seed: 0, lvl: 7, magic: 1 },
  emberroot: { name: 'Emberroot', s: ['spring', 'summer', 'autumn', 'winter'], days: 7, val: 340, seed: 0, lvl: 10, magic: 1 }
};

const ITEMS = {};
const item = (id, o) => { ITEMS[id] = Object.assign({ id, stack: 99, val: 0, type: 'mat' }, o); };
const TOOLT = ['Copper', 'Iron', 'Steel', 'Moonsilver'];
for (const [k, n, d] of [['hoe', 'Hoe', 'Tills soil for planting.'], ['can', 'Watering Can', 'Waters tilled soil. Refill at any water.'], ['hatchet', 'Hatchet', 'Fells trees and splits logs.'], ['pick', 'Pickaxe', 'Breaks rocks and ore.'], ['rod', 'Fishing Rod', 'Cast it at water and wait for a bite.']])
  TOOLT.forEach((t, i) => item(k + i, { name: (k === 'rod' ? ['Willow', 'Ash', 'Yew', 'Moonwood'][i] : t) + ' ' + n, type: 'tool', tool: k, tier: i, stack: 1, val: 40 + i * 220, desc: d + (i && k !== 'rod' ? ' Stronger strokes, less effort.' : ''), ic: ['held', { type: k, m: ['copper', 'iron', 'steel', 'moon'][i] }] }));
TIERS.forEach((t, i) => {
  for (const f of Object.keys(FAM)) {
    const F = FAM[f], soft = f === 'bow' || f === 'crossbow' || f === 'staff', gem = ['teal', 'blue', 'purple', 'ice', 'fire'][i];
    item(f + i, { name: (soft ? t.wood : t.name) + ' ' + F.name, type: 'weapon', fam: f, tier: i, dmg: Math.round(t.dmg * F.mult * 10) / 10, lvl: t.lvl, stack: 1, val: t.val, desc: F.desc, ic: ['held', { type: f, m: soft ? t.bm : t.m, g: i > 2 ? 'moon' : 'gold', gem }], held: { type: f, m: soft ? t.bm : t.m, g: i > 2 ? 'moon' : 'gold', gem } });
  }
  const hs = ['kettle', 'nasal', 'great', 'plume', 'horned'][i];
  item('helm' + i, { name: t.name + ' ' + ['Kettle Hat', 'Nasal Helm', 'Great Helm', 'Plumed Helm', 'Wyrm Helm'][i], type: 'armor', slot: 'helm', tier: i, def: t.def, lvl: t.lvl, stack: 1, val: Math.round(t.val * .7), ic: ['helm', { type: hs, m: t.m }], look: { helm: hs, helmR: t.m } });
  item('chest' + i, { name: t.name + ' ' + ['Mail', 'Hauberk', 'Plate', 'Plate', 'Warplate'][i], type: 'armor', slot: 'chest', tier: i, def: Math.round(t.def * 1.6), lvl: t.lvl, stack: 1, val: t.val, ic: ['chest', { m: t.m, tab: 'red' }], look: { top: i < 2 ? 'mail' : 'plate', topR: t.m } });
  /* block: the share of a blow that a raised shield stops */
  item('shield' + i, { name: ['Copper Buckler', 'Iron Roundshield', 'Steel Heater', 'Moonsilver Kite Shield', 'Wyrmscale Shield'][i], type: 'armor', slot: 'shield', tier: i, def: Math.round(t.def * .5 * 10) / 10, block: .6 + i * .07, lvl: t.lvl, stack: 1, val: Math.round(t.val * .6), ic: ['shield', { m: t.m }], look: { shieldR: t.m }, desc: 'Hold it up to stop a blow. Needs a free hand.' });
  item('boots' + i, { name: t.name + ' Greaves', type: 'armor', slot: 'boots', tier: i, def: Math.round(t.def * .7), lvl: t.lvl, stack: 1, val: Math.round(t.val * .5), ic: ['boots', { m: t.m }], look: { bootR: t.m, legR: i > 1 ? t.m : null } });
});
/* One-of-a-kind weapons */
const unique = (id, fam, tier, name, o) => item(id, Object.assign({ name, type: 'weapon', fam, tier, dmg: Math.round(TIERS[tier].dmg * FAM[fam].mult * 1.3 * 10) / 10, lvl: TIERS[tier].lvl, stack: 1, val: TIERS[tier].val * 3, uniq: 1, rar: 4 }, o));
unique('tusk', 'axe', 0, "Mossback's Tusk", { desc: 'Still smells of boar. Heals 2 on every hit.', leech: 2, ic: ['held', { type: 'axe', m: 'bone', g: 'leaf' }], held: { type: 'axe', m: 'bone', g: 'leaf' }, glow: 'leaf' });
unique('widow', 'dagger', 1, "Widow's Kiss", { desc: 'Poisons whatever it scratches.', eff: 'poison', ic: ['held', { type: 'dagger', m: 'purple', g: 'green' }], held: { type: 'dagger', m: 'purple', g: 'green' }, glow: 'purple' });
unique('miller', 'flail', 1, "The Miller's Grudge", { desc: 'A millstone on a chain. Someone was very upset.', stun: .5, ic: ['held', { type: 'flail', m: 'stone', g: 'red' }], held: { type: 'flail', m: 'stone', g: 'red' }, glow: 'orange' });
unique('hollow', 'sword', 2, 'Hollow Oath', { desc: 'It remembers its last knight. Drains life.', leech: 5, len: 20, ic: ['held', { type: 'sword', m: 'night', g: 'ice', len: 20 }], held: { type: 'sword', m: 'night', g: 'ice', len: 20 }, glow: 'ice' });
unique('thornsong', 'bow', 2, 'Thornsong', { desc: 'Every third arrow becomes three.', multi: 3, ic: ['held', { type: 'bow', m: 'leaf' }], held: { type: 'bow', m: 'leaf' }, glow: 'leaf' });
unique('tithe', 'axe', 3, "Winter's Tithe", { desc: 'Takes its share in fingers. Chills on hit.', eff: 'chill', ic: ['held', { type: 'axe', m: 'ice', g: 'moon' }], held: { type: 'axe', m: 'ice', g: 'moon' }, glow: 'ice' });
unique('drowned', 'staff', 3, 'Lantern of the Drowned', { desc: 'Its light goes looking for people.', homing: 1, ic: ['held', { type: 'staff', m: 'teal', gem: 'slime' }], held: { type: 'staff', m: 'teal', gem: 'slime' }, glow: 'teal' });
unique('wyrm', 'halberd', 4, 'Wyrmtongue', { desc: 'Forged in the last breath of the Ashwyrm. Sets foes alight.', eff: 'burn', ic: ['held', { type: 'halberd', m: 'fire', g: 'crimson' }], held: { type: 'halberd', m: 'fire', g: 'crimson' }, glow: 'fire' });

/* The same trophy for the classes that cannot lift the first one. `of` names it: only your own class's version ever drops (forMe) */
const version = (of, id, fam, name, m, g, o) => { const look = { type: fam, m, g, gem: o.gem || 'ice' }; unique(id, fam, ITEMS[of].tier, name, Object.assign({ of, ic: ['held', look], held: look, glow: ITEMS[of].glow }, o)); };
version('tusk', 'tusk_bow', 'bow', "Mossback's Rib", 'bone', 'leaf', { desc: 'He is not using it any more. Heals 2 on every hit.', leech: 2 });
version('tusk', 'tusk_staff', 'staff', 'The Snout Stick', 'bone', 'leaf', { gem: 'leaf', desc: 'It snuffles when you are not looking. Heals 2 on every hit.', leech: 2 });
version('widow', 'widow_cross', 'crossbow', "Widow's Needle", 'purple', 'green', { desc: 'A small hole and a long afternoon. Poisons on hit.', eff: 'poison' });
version('widow', 'widow_staff', 'staff', "Widow's Spindle", 'purple', 'green', { gem: 'green', desc: 'Spins bad news out of thin air. Poisons on hit.', eff: 'poison' });
version('miller', 'miller_cross', 'crossbow', "The Miller's Argument", 'stone', 'red', { desc: 'Short, heavy and final. Staggers whatever it meets.', stun: .5 });
version('miller', 'miller_staff', 'staff', "The Miller's Sack", 'stone', 'red', { gem: 'red', desc: 'Puffs flour. People stop to cough.', stun: .35 });
version('hollow', 'hollow_bow', 'bow', 'Hollow Promise', 'night', 'ice', { desc: 'Somebody said they would be back for it. Drains life.', leech: 5 });
version('hollow', 'hollow_staff', 'staff', 'Hollow Vow', 'night', 'ice', { desc: 'Whoever swore it is still waiting. Drains life.', leech: 5 });
version('thornsong', 'thorn_sword', 'sword', 'Bramblebite', 'leaf', 'leaf', { desc: 'Cut from the same hedge. Less musical. Poisons on hit.', eff: 'poison' });
version('thornsong', 'thorn_staff', 'staff', 'Briarwhistle', 'leaf', 'leaf', { gem: 'leaf', desc: 'It whistles first, to be fair. Poisons on hit.', eff: 'poison' });
version('tithe', 'tithe_cross', 'crossbow', "Winter's Due", 'ice', 'moon', { desc: 'Collects from a distance. Chills on hit.', eff: 'chill' });
version('tithe', 'tithe_staff', 'staff', "Winter's Receipt", 'ice', 'moon', { desc: 'Proof of payment, kept very cold. Chills on hit.', eff: 'chill' });
version('drowned', 'drowned_flail', 'flail', 'Anchor of the Drowned', 'teal', 'moon', { desc: 'Still wet. It will not say why. Chills on hit.', eff: 'chill' });
version('drowned', 'drowned_bow', 'bow', 'Reed of the Drowned', 'teal', 'moon', { desc: 'The arrows come out damp and sorry. Chills on hit.', eff: 'chill' });
version('wyrm', 'wyrm_bow', 'bow', 'Wyrmsinew', 'fire', 'crimson', { gem: 'fire', desc: 'Strung with something still warm. Sets foes alight.', eff: 'burn' });
version('wyrm', 'wyrm_staff', 'staff', "Wyrm's Last Word", 'fire', 'crimson', { gem: 'fire', desc: 'It was a rude one. Sets foes alight.', eff: 'burn' });

for (const k of Object.keys(CROPS)) {
  const c = CROPS[k];
  item('seed_' + k, { name: c.name + ' Seeds', type: 'seed', crop: k, val: Math.round((c.seed || c.val * .4) / 2), buy: c.seed, desc: `Grows in ${c.s.length > 3 ? 'any season' : c.s.join(' and ')}. Ready in ${c.days} days${c.re ? `, then every ${c.re}` : ''}.`, ic: ['seed', k] });
  item(k, { name: c.name, type: 'crop', val: c.val, eat: [8 + Math.round(c.val / 14), 10 + Math.round(c.val / 9)], ic: ['crop', k], desc: c.magic ? 'It hums faintly when you hold it.' : 'Fresh from the field.' });
}
item('wood', { name: 'Wood', val: 4, ic: ['logs'], desc: 'Good for burning and building.' });
item('stone', { name: 'Stone', val: 3, ic: ['stone'] });
item('hardwood', { name: 'Heartwood', val: 22, ic: ['hide', 'darkwood'], desc: 'Dense wood from old logs.' });
item('fiber', { name: 'Plant Fibre', val: 1, ic: ['web'] });
item('coal', { name: 'Coal', val: 14, ic: ['coal'], desc: 'Fuel for smelting.' });
item('ore_copper', { name: 'Copper Ore', val: 8, ic: ['ore', 'copper'] }); item('ore_iron', { name: 'Iron Ore', val: 16, ic: ['ore', 'iron'] }); item('ore_moon', { name: 'Moonsilver Ore', val: 42, ic: ['ore', 'moon'] }); item('ore_ember', { name: 'Ember Ore', val: 90, ic: ['ore', 'ember'] });
item('bar_copper', { name: 'Copper Bar', val: 45, ic: ['bar', 'copper'] }); item('bar_iron', { name: 'Iron Bar', val: 95, ic: ['bar', 'iron'] }); item('bar_steel', { name: 'Steel Bar', val: 170, ic: ['bar', 'steel'] }); item('bar_moon', { name: 'Moonsilver Bar', val: 300, ic: ['bar', 'moon'] }); item('bar_ember', { name: 'Ember Bar', val: 620, ic: ['bar', 'ember'] });
item('amethyst', { name: 'Amethyst', val: 90, ic: ['gem', 'purple'] }); item('ruby', { name: 'Ruby', val: 180, ic: ['gem', 'red'] }); item('sapphire', { name: 'Sapphire', val: 160, ic: ['gem', 'blue'] });
item('hide', { name: 'Hide', val: 12, ic: ['hide', 'leather'] }); item('pelt', { name: 'Wolf Pelt', val: 28, ic: ['hide', 'grey'] }); item('meat', { name: 'Raw Meat', val: 12, ic: ['meat'], desc: 'Best cooked first.' });
item('bone', { name: 'Bone', val: 9, ic: ['bone'], desc: 'Grind it into fertiliser.' }); item('goo', { name: 'Slime', val: 8, ic: ['goo', 'slime'] }); item('silk', { name: 'Spider Silk', val: 26, ic: ['web'] }); item('fang', { name: 'Fang', val: 18, ic: ['fang'] });
item('ecto', { name: 'Grave Essence', val: 40, ic: ['essence', 'ice'], desc: 'Cold to the touch.' }); item('embers', { name: 'Living Ember', val: 55, ic: ['essence', 'fire'] }); item('scale', { name: 'Wyrm Scale', val: 400, ic: ['scale'] }); item('gobtoken', { name: 'Goblin Token', val: 10, ic: ['coin'], desc: 'Goblin money. Worth very little to anyone else.' });
item('shell', { name: 'Sea Shell', val: 24, ic: ['crop', 'turnip'], iconFn: 'shell' });
item('berry', { name: 'Wild Berries', type: 'food', val: 14, eat: [8, 14], ic: ['gem', 'blue'], fo: 'berry' }); item('mush', { name: 'Field Mushroom', type: 'food', val: 20, eat: [10, 16], ic: ['stone'], fo: 'mush' }); item('herb', { name: 'Kingsfoil', type: 'mat', val: 18, ic: ['stone'], fo: 'herb', desc: 'A healing herb.' });
for (const [id, n, v, c, lv, w] of [['minnow', 'Minnow', 14, 'grey', 1, 'any'], ['perch', 'River Perch', 32, 'green', 1, 'river'], ['trout', 'Brook Trout', 55, 'orange', 4, 'river'], ['pike', 'Old Pike', 120, 'teal', 9, 'river'], ['herring', 'Herring', 30, 'steel', 1, 'sea'], ['mackerel', 'Mackerel', 58, 'blue', 4, 'sea'], ['sturgeon', 'Sturgeon', 190, 'black', 11, 'sea'], ['eel', 'Bog Eel', 84, 'bog', 6, 'swamp'], ['ghostfish', 'Ghostfish', 140, 'ice', 8, 'cave'], ['goldcarp', 'Golden Carp', 600, 'gold', 14, 'any']])
  item(id, { name: n, type: 'fish', val: v, fishLvl: lv, water: w, eat: [6, 8], ic: ['fish', c] });
item('egg', { name: 'Egg', val: 32, ic: ['egg'], type: 'crop', eat: [8, 10] }); item('milk', { name: 'Milk', val: 74, ic: ['milk'], type: 'crop', eat: [14, 22] }); item('wool', { name: 'Wool', val: 130, ic: ['wool'] });
/* food: eat [hp, energy], buff {stat, amount, seconds} */
item('bread', { name: 'Barley Bread', type: 'food', val: 45, eat: [25, 40], ic: ['bread'] });
item('roast', { name: 'Roast Meat', type: 'food', val: 60, eat: [55, 30], buff: { atk: .1, t: 180 }, ic: ['meat'], desc: 'Hits a bit harder on a full stomach.' });
item('stew', { name: "Reaper's Stew", type: 'food', val: 130, eat: [90, 60], buff: { atk: .15, def: 3, t: 240 }, ic: ['stew', 'orange'], desc: 'Turnip, onion and meat. Proper marching food.' });
item('pie', { name: 'Strawberry Pie', type: 'food', val: 210, eat: [70, 120], buff: { spd: .15, t: 240 }, ic: ['pie', 'red'] });
item('chowder', { name: "Fisher's Chowder", type: 'food', val: 150, eat: [80, 80], buff: { fish: 3, t: 300 }, ic: ['stew', 'cream'] });
item('ale', { name: 'Hearthmoor Ale', type: 'food', val: 95, eat: [10, 50], buff: { atk: .12, def: -2, t: 200 }, ic: ['drink', 'cream'], desc: 'Braver, not wiser.' });
item('gourdsoup', { name: 'Gourd Soup', type: 'food', val: 380, eat: [140, 140], buff: { def: 6, regen: 1, t: 300 }, ic: ['stew', 'fire'] });
item('emberbroth', { name: 'Ember Broth', type: 'food', val: 520, eat: [180, 120], buff: { atk: .35, burn: 1, t: 240 }, ic: ['stew', 'red'], desc: 'Your weapons smoulder.' });
item('moontea', { name: 'Moonpetal Tea', type: 'food', val: 340, eat: [120, 200], buff: { regen: 3, t: 240 }, ic: ['drink', 'ice'] });
item('tonic', { name: 'Red Tonic', type: 'food', val: 60, buy: 90, eat: [80, 0], ic: ['potion', 'red'], desc: 'Closes wounds. Tastes of pennies.' });
item('draught', { name: 'Green Draught', type: 'food', val: 60, buy: 90, eat: [0, 90], ic: ['potion', 'leaf'], desc: 'Restores energy.' });
item('cheese', { name: 'Cheese', type: 'food', val: 160, eat: [60, 70], ic: ['cheese'] });
item('fert', { name: 'Bone Meal', type: 'fert', val: 12, ic: ['fert', 'bone'], desc: 'Work into tilled soil. Better quality crops.' });
item('speedfert', { name: 'Slime Mulch', type: 'fert', fast: 1, val: 14, ic: ['fert', 'slime'], desc: 'Work into tilled soil. Crops grow a third faster.' });
item('sprinkler', { name: 'Water Clock', type: 'place', place: 'sprinkler', val: 80, ic: ['sprinkler'], desc: 'Waters the 8 tiles around it every morning.' });
item('scarecrow', { name: 'Scarecrow', type: 'place', place: 'scarecrow', val: 40, ic: ['hat', { type: 'straw' }], desc: 'Keeps the crows honest.' });
item('chest', { name: 'Storage Chest', type: 'place', place: 'chest', val: 30, ic: ['fert', 'gold'], iconProp: 'chest' }); item('torch', { name: 'Torch', type: 'place', place: 'torch', val: 6, ic: ['held', { type: 'torch' }] }); item('fencei', { name: 'Fence', type: 'place', place: 'fence', val: 2, ic: ['held', { type: 'torch' }], iconSpr: 'fence' });
item('bomb', { name: 'Powder Keg', type: 'place', place: 'bomb', val: 45, ic: ['bomb'], desc: 'Light it and leave.' });
item('sapling', { name: 'Oak Sapling', type: 'place', place: 'sapling', val: 20, ic: ['sapling'] });
item('ring_red', { name: 'Ring of Vigour', type: 'armor', slot: 'ring', stack: 1, val: 500, hp: 30, ic: ['ring', 'red'], desc: '+30 health' }); item('ring_blue', { name: 'Ring of Haste', type: 'armor', slot: 'ring', stack: 1, val: 600, spd: .1, ic: ['ring', 'blue'], desc: '+10% move speed' }); item('ring_gold', { name: "Assassin's Ring", type: 'armor', slot: 'ring', stack: 1, val: 900, crit: .08, ic: ['ring', 'yellow'], desc: '+8% critical chance' }); item('ring_green', { name: "Farmer's Ring", type: 'armor', slot: 'ring', stack: 1, val: 700, thrift: .3, ic: ['ring', 'leaf'], desc: 'Tools cost 30% less energy' });
item('horsewhistle', { name: 'Horse Whistle', type: 'key', stack: 1, val: 0, buy: 900, ic: ['horse'], desc: 'Press H to ride.' });

/* Monsters. s: sprite source. hpM/dM scale the level curve */
const mobHP = l => 14 + l * 9 + l * l * .75, mobDmg = l => 3 + l * 1.08, mobXP = l => 6 + l * 5 + l * l * .22;
const L_ = o => Object.assign({ legR: R.brown, bootR: R.leather }, o);
const LOOKS = {
  goblin: L_({ race: 'goblin', skinR: R.goblin, top: 'rags', topR: R.red, helm: 'bloomers', legR: R.darkwood, k: .92 }),
  goblin2: L_({ race: 'goblin', skinR: R.goblin, top: 'robe', topR: R.cream, helm: 'sock', helmR: R.blue, legR: R.darkwood, k: .92 }),
  goblin3: L_({ race: 'goblin', skinR: R.goblin, top: 'tunic', topR: R.orange, helm: 'saucepan', apron: 1, legR: R.darkwood, k: .92 }),
  gobarch: L_({ race: 'goblin', skinR: R.goblin, top: 'leather', topR: R.leather, helm: 'sock', helmR: R.red, quiver: 1, k: .92 }),
  gobarch2: L_({ race: 'goblin', skinR: R.goblin, top: 'leather', topR: R.darkwood, helm: 'pegs', quiver: 1, k: .92 }),
  gobchief: L_({ race: 'goblin', skinR: R.goblin, top: 'mail', topR: R.iron, helm: 'pegs', tabR: R.red, capeR: R.brown, k: 1.5 }),
  bandit: L_({ skinR: R.skinC, top: 'leather', topR: R.darkwood, helm: 'hood', helmR: R.brown, mask: 1, maskR: R.red }),
  cutthroat: L_({ skinR: R.skinB, top: 'leather', topR: R.black, helm: 'hood', helmR: R.black, mask: 1 }),
  skeleton: { race: 'skeleton', top: 'rags', topR: R.brown, helm: 'none', legR: R.bone },
  skelarch: { race: 'skeleton', top: 'rags', topR: R.teal, helm: 'hood', helmR: R.teal, legR: R.bone, quiver: 1 },
  skelguard: { race: 'skeleton', top: 'mail', topR: R.iron, helm: 'nasal', helmR: R.iron, legR: R.bone, tabR: R.night, eye: R.red[4] },
  hollow: L_({ top: 'plate', topR: R.iron, legR: R.iron, bootR: R.iron, helm: 'great', helmR: R.iron, eyeGlow: R.ice[4], gloveR: R.iron, tabR: R.night, tab2R: R.black }),
  sirhollow: L_({ top: 'plate', topR: R.black, legR: R.black, bootR: R.black, helm: 'plume', helmR: R.black, eyeGlow: R.ice[4], gloveR: R.black, tabR: R.night, tab2R: R.blue, capeR: R.night, k: 1.75 }),
  corsair: L_({ skinR: R.skinC, hair: 'short', hairR: R.black, beard: 'short', top: 'tunic', topR: R.cream, helm: 'band', helmR: R.red }),
  raider: L_({ skinR: R.skinD, beard: 'big', beardR: R.orange, top: 'mail', topR: R.iron, helm: 'horned', helmR: R.iron, capeR: R.grey, legR: R.grey }),
  jarl: L_({ skinR: R.skinD, beard: 'big', beardR: R.white, top: 'plate', topR: R.moon, legR: R.blue, helm: 'horned', helmR: R.moon, capeR: R.white, k: 1.7 }),
  witch: L_({ skinR: R.dead, hair: 'long', hairR: R.bog, top: 'robe', topR: R.night, helm: 'wizard', helmR: R.night }),
  cultist: L_({ skinR: R.skinD, top: 'robe', topR: R.crimson, helm: 'hood', helmR: R.crimson, mask: 1, maskR: R.black })
};
const MOBS = {
  rat: { name: 'Field Rat', lvl: 1, s: ['rat'], spd: 52, r: 5, hpM: .7, dM: .7, aggro: 60, atk: { t: 'lunge', rng: 22, wind: .35, cd: 1.4 }, drops: [['meat', .25], ['hide', .15], ['seed_turnip', .08]], gold: [1, 4], mass: .7 },
  boar: { name: 'Wild Boar', lvl: 3, s: ['boar'], spd: 50, r: 8, hpM: 1.2, aggro: 58, atk: { t: 'charge', rng: 90, wind: .6, cd: 2.6 }, drops: [['meat', .8, 1, 2], ['hide', .5]], gold: [2, 7], mass: 1.5 },
  slime: { name: 'Meadow Slime', lvl: 2, s: ['slime'], spd: 38, r: 8, hpM: 1, aggro: 70, atk: { t: 'lunge', rng: 34, wind: .5, cd: 1.7 }, drops: [['goo', .8, 1, 2], ['seed_carrot', .08]], gold: [1, 5] },
  goblin: { name: 'Goblin Raider', lvl: 4, look: 'goblin', looks: ['goblin', 'goblin2', 'goblin3', 'goblin'], wep: { type: 'dagger', m: 'iron' }, spd: 62, r: 6, aggro: 95, atk: { t: 'melee', rng: 22, wind: .32, cd: 1.2 }, drops: [['gobtoken', .5, 1, 2], ['seed_beet', .08], ['copper_any', .05]], gold: [3, 10] },
  gobarch: { name: 'Goblin Archer', lvl: 5, look: 'gobarch', looks: ['gobarch', 'gobarch2'], wep: { type: 'bow', m: 'wood' }, spd: 52, r: 6, hpM: .8, aggro: 130, atk: { t: 'shoot', rng: 120, wind: .6, cd: 2, spr: 'arrow', spd: 190 }, drops: [['gobtoken', .5, 1, 2], ['seed_garlic', .08]], gold: [3, 11] },
  wolf: { name: 'Grey Wolf', lvl: 6, s: ['wolf'], spd: 84, r: 8, aggro: 105, atk: { t: 'lunge', rng: 40, wind: .38, cd: 1.5 }, drops: [['pelt', .5], ['meat', .5], ['fang', .3]], gold: [0, 4] },
  bat: { name: 'Cave Bat', lvl: 4, s: ['bat'], spd: 74, r: 6, hpM: .6, dM: .8, fly: 1, aggro: 100, atk: { t: 'lunge', rng: 30, wind: .28, cd: 1.3 }, drops: [['fang', .3], ['coal', .12]], gold: [0, 4], mass: .6 },
  spider: { name: 'Wood Spider', lvl: 8, s: ['spider'], spd: 72, r: 8, aggro: 90, atk: { t: 'lunge', rng: 36, wind: .4, cd: 1.6, eff: 'poison' }, drops: [['silk', .5], ['fang', .3], ['seed_bloodthistle', .06]], gold: [2, 8] },
  bear: { name: 'Brown Bear', lvl: 10, s: ['bear'], spd: 58, r: 12, hpM: 1.7, dM: 1.3, aggro: 70, atk: { t: 'slam', rng: 34, wind: .6, cd: 2, rad: 26 }, drops: [['hide', 1, 2, 3], ['meat', 1, 2, 3], ['fang', .5]], gold: [0, 6], mass: 2.5 },
  bandit: { name: 'Highwayman', lvl: 7, look: 'bandit', wep: { type: 'sword', m: 'iron' }, spd: 66, r: 6, aggro: 105, atk: { t: 'melee', rng: 28, wind: .4, cd: 1.3 }, drops: [['tonic', .1], ['iron_any', .05], ['ale', .1]], gold: [8, 26] },
  cutthroat: { name: 'Cutthroat', lvl: 9, look: 'cutthroat', wep: { type: 'crossbow', m: 'iron' }, spd: 58, r: 6, hpM: .85, aggro: 140, atk: { t: 'shoot', rng: 140, wind: .8, cd: 2.4, spr: 'bolt', spd: 260 }, drops: [['tonic', .12], ['iron_any', .06]], gold: [9, 30] },
  crab: { name: 'Shore Crab', lvl: 5, s: ['crab'], spd: 44, r: 8, hpM: 1.3, aggro: 50, armor: 3, atk: { t: 'melee', rng: 20, wind: .4, cd: 1.4 }, drops: [['shell', .5], ['meat', .4]], gold: [1, 5], mass: 1.4 },
  corsair: { name: 'Corsair', lvl: 9, look: 'corsair', wep: { type: 'axe', m: 'iron' }, spd: 66, r: 6, aggro: 100, atk: { t: 'melee', rng: 28, wind: .45, cd: 1.4 }, drops: [['ale', .2], ['iron_any', .05], ['sapphire', .03]], gold: [10, 32] },
  skeleton: { name: 'Restless Bones', lvl: 10, look: 'skeleton', wep: { type: 'sword', m: 'copper' }, spd: 54, r: 6, aggro: 95, undead: 1, atk: { t: 'melee', rng: 27, wind: .42, cd: 1.4 }, drops: [['bone', .8, 1, 3], ['iron_any', .04]], gold: [4, 14] },
  skelarch: { name: 'Barrow Archer', lvl: 11, look: 'skelarch', wep: { type: 'bow', m: 'bone' }, spd: 50, r: 6, hpM: .8, aggro: 140, undead: 1, atk: { t: 'shoot', rng: 140, wind: .7, cd: 2.1, spr: 'arrow', spd: 220 }, drops: [['bone', .8, 1, 2]], gold: [4, 15] },
  ghost: { name: 'Barrow Wraith', lvl: 13, s: ['ghost'], spd: 46, r: 7, fly: 1, aggro: 120, undead: 1, atk: { t: 'shoot', rng: 120, wind: .7, cd: 2.4, spr: 'soul', spd: 110, home: 1 }, drops: [['ecto', .6], ['seed_moonpetal', .1]], gold: [6, 18] },
  hollow: { name: 'Hollow Knight-Errant', lvl: 15, look: 'hollow', wep: { type: 'halberd', m: 'iron' }, spd: 50, r: 7, hpM: 1.6, dM: 1.2, armor: 5, aggro: 100, undead: 1, atk: { t: 'thrust', rng: 46, wind: .55, cd: 1.8 }, drops: [['ecto', .5], ['steel_any', .07], ['bar_iron', .2]], gold: [12, 40], mass: 2 },
  ooze: { name: 'Bog Ooze', lvl: 12, s: ['slime', { key: 'bog', R: R.bog, k: 1.25 }], spd: 34, r: 10, hpM: 1.4, aggro: 80, atk: { t: 'lunge', rng: 40, wind: .55, cd: 1.8, eff: 'slow' }, drops: [['goo', 1, 2, 4], ['seed_bloodthistle', .1]], gold: [3, 10] },
  witch: { name: 'Bog Witch', lvl: 14, look: 'witch', wep: { type: 'staff', m: 'bog', gem: 'slime' }, spd: 46, r: 6, hpM: .9, aggro: 140, atk: { t: 'shoot', rng: 130, wind: .7, cd: 2.2, spr: 'hex', spd: 130, home: .7, eff: 'poison' }, drops: [['herb', .6, 1, 2], ['tonic', .2], ['seed_moonpetal', .12], ['moon_any', .02]], gold: [10, 34] },
  ogre: { name: 'Mire Ogre', lvl: 16, s: ['ogre'], spd: 44, r: 14, hpM: 2.6, dM: 1.6, aggro: 100, atk: { t: 'slam', rng: 46, wind: .85, cd: 2.4, rad: 36 }, drops: [['meat', 1, 2, 4], ['hide', .8, 1, 3], ['steel_any', .1], ['amethyst', .15]], gold: [20, 60], mass: 4 },
  frostwolf: { name: 'Frost Wolf', lvl: 17, s: ['wolf', { key: 'ice', R: R.moon, belly: R.white, eye: R.blue[4] }], spd: 90, r: 8, aggro: 110, atk: { t: 'lunge', rng: 44, wind: .36, cd: 1.4, eff: 'chill' }, drops: [['pelt', .7, 1, 2], ['fang', .4]], gold: [0, 8] },
  raider: { name: 'Frost Raider', lvl: 19, look: 'raider', wep: { type: 'axe', m: 'steel' }, spd: 64, r: 7, hpM: 1.3, dM: 1.2, aggro: 110, atk: { t: 'melee', rng: 32, wind: .45, cd: 1.5 }, drops: [['steel_any', .07], ['ale', .3], ['ore_moon', .3, 1, 2]], gold: [18, 56] },
  yeti: { name: 'Yeti', lvl: 22, s: ['ogre', { key: 'yeti', R: R.white, belly: R.ice, cloth: R.grey, horn: 1, fur: 1, bare: 1, eye: R.blue[4] }], spd: 56, r: 14, hpM: 2.5, dM: 1.6, aggro: 110, atk: { t: 'slam', rng: 46, wind: .7, cd: 2.2, rad: 38, eff: 'chill' }, drops: [['pelt', 1, 2, 4], ['ore_moon', .6, 1, 3], ['moon_any', .06], ['sapphire', .2]], gold: [24, 70], mass: 4 },
  imp: { name: 'Cinder Imp', lvl: 21, s: ['imp'], tall: 44, glow(a) { View.lights.push([a.x + (a.flip ? -15 : 15), a.y - 38, 30, 'fire', .8]); }, spd: 66, r: 7, hpM: .8, fly: 1, aggro: 130, atk: { t: 'shoot', rng: 120, wind: .5, cd: 1.8, spr: 'fire', spd: 170, eff: 'burn' }, drops: [['embers', .4], ['coal', .5, 1, 2], ['seed_emberroot', .08]], gold: [8, 26] },
  cultist: { name: 'Ash Cultist', lvl: 23, look: 'cultist', wep: { type: 'staff', m: 'ember', gem: 'fire' }, spd: 52, r: 6, hpM: 1.1, aggro: 140, atk: { t: 'rain', rng: 130, wind: .8, cd: 2.8, rad: 24, eff: 'burn' }, drops: [['embers', .4], ['moon_any', .06], ['ruby', .08]], gold: [20, 64] },
  golem: { name: 'Magma Golem', lvl: 26, s: ['golem'], spd: 34, r: 14, hpM: 3.2, dM: 1.8, armor: 10, aggro: 100, atk: { t: 'slam', rng: 44, wind: .95, cd: 2.6, rad: 42, eff: 'burn' }, drops: [['ore_ember', .8, 1, 3], ['ruby', .2], ['ember_any', .04]], gold: [30, 90], mass: 6 },
  skelguard: { name: 'Delve Warden', lvl: 14, look: 'skelguard', wep: { type: 'hammer', m: 'iron' }, spd: 48, r: 7, hpM: 1.3, armor: 4, aggro: 100, undead: 1, atk: { t: 'melee', rng: 28, wind: .55, cd: 1.7 }, drops: [['bone', 1, 1, 3], ['bar_iron', .2], ['steel_any', .05]], gold: [8, 26], mass: 1.6 },
  icegolem: { name: 'The Rimebound', title: 'It Was Here Before the Mine', lvl: 21, s: ['golem', { key: 'iceboss', k: 1.4, R: R.moon, glow: R.ice, boss: 1 }], spd: 40, r: 19, hpM: 8, dM: 1.8, boss: 1, armor: 8, aggro: 170, script: 'icegolem', atk: { t: 'slam', rng: 56, wind: .85, cd: 2.2, rad: 50, eff: 'chill' }, drops: [['bar_moon', 1, 3, 6], ['drowned', .4], ['sapphire', 1, 2, 4], ['moon_any', .8]], gold: [400, 700], mass: 12 },
  cinderking: { name: 'The Cinder King', title: 'Crowned in the Dark', lvl: 29, s: ['cinder', { key: 'king', boss: 1 }], tall: 126, glow(a) { View.lights.push([a.x + (a.flip ? -4 : 4), a.y - 58, 96, 'fire', 1], [a.x, a.y - 118, 44, 'fire', .7]); if (rnd() < .22) part(a.x + rnd.range(-14, 14), a.y, 108 + rnd() * 24, rnd.range(-9, 9), 0, 24, 1, rnd.pick(PAL.fire), 1, -16); }, spd: 58, r: 20, hpM: 8.5, dM: 1.7, boss: 1, fly: 1, armor: 8, aggro: 180, script: 'cinderking', atk: { t: 'shoot', rng: 150, wind: .5, cd: 1.5, spr: 'fire', spd: 180, eff: 'burn', n: 5, fan: .9 }, drops: [['bar_ember', 1, 3, 6], ['ember_any', .9], ['ruby', 1, 2, 5], ['seed_emberroot', 1, 3, 6]], gold: [900, 1500], mass: 10 },
  /* bosses */
  mossback: { name: 'Old Mossback', title: 'Terror of the Turnip Fields', lvl: 7, s: ['boar', { key: 'boss', k: 2, R: R.leafD, mane: R.leaf, eye: R.red[4], boss: 1 }], spd: 58, r: 17, hpM: 7, dM: 1.5, boss: 1, aggro: 120, script: 'mossback', atk: { t: 'charge', rng: 170, wind: .75, cd: 2.4 }, drops: [['tusk', .35], ['meat', 1, 5, 8], ['hide', 1, 4, 7], ['ring_green', .25]], gold: [90, 160], mass: 8 },
  silkmother: { name: 'The Silkmother', title: 'Matriarch of Whisperwood', lvl: 12, s: ['spider', { key: 'boss', k: 2.4, R: R.black, mark: R.green, eye: R.green[4], boss: 1 }], spd: 60, r: 18, hpM: 8, dM: 1.4, boss: 1, aggro: 130, script: 'silkmother', atk: { t: 'lunge', rng: 60, wind: .55, cd: 1.9, eff: 'poison' }, drops: [['widow', .35], ['silk', 1, 6, 10], ['ring_blue', .25], ['seed_bloodthistle', 1, 2, 4]], gold: [160, 280], mass: 8 },
  grummok: { name: 'Grummok the Unpaid', title: 'Foreman of the Old Delve', lvl: 13, s: ['ogre', { key: 'boss', k: 1.35, R: R.orc, cloth: R.red, boss: 1, eye: R.red[4] }], spd: 52, r: 18, hpM: 7, dM: 1.7, boss: 1, aggro: 160, script: 'grummok', atk: { t: 'slam', rng: 56, wind: .75, cd: 2, rad: 46 }, drops: [['miller', .4], ['bar_iron', 1, 4, 8], ['amethyst', 1, 1, 3], ['ring_red', .3]], gold: [200, 340], mass: 9 },
  sirhollow: { name: 'Sir Hollow', title: 'The Knight Who Never Arrived', lvl: 18, look: 'sirhollow', wep: { type: 'sword', m: 'night', g: 'ice', len: 22, k: 1.6 }, spd: 62, r: 13, hpM: 8, dM: 1.7, boss: 1, armor: 6, aggro: 150, undead: 1, script: 'sirhollow', atk: { t: 'melee', rng: 46, wind: .5, cd: 1.5 }, drops: [['hollow', .4], ['ecto', 1, 5, 9], ['steel_any', .8], ['ring_gold', .3], ['seed_moonpetal', 1, 2, 4]], gold: [300, 520], mass: 8 },
  oldroot: { name: 'Elder Bramblewrath', title: 'The Forest, Provoked', lvl: 15, s: ['treant', { key: 'boss', k: 1.05, boss: 1, eye: R.red[4] }], tall: 112, spd: 30, r: 16, hpM: 9, dM: 1.7, boss: 1, armor: 4, aggro: 130, script: 'oldroot', atk: { t: 'slam', rng: 56, wind: .9, cd: 2.4, rad: 46 }, drops: [['thornsong', .4], ['hardwood', 1, 8, 14], ['sapling', 1, 3, 6]], gold: [120, 260], mass: 20 },
  jarl: { name: 'Jarl Hrimgar', title: 'Collector of the Winter Tithe', lvl: 25, look: 'jarl', wep: { type: 'axe', m: 'ice', g: 'moon', k: 1.6 }, spd: 60, r: 13, hpM: 9, dM: 1.8, boss: 1, armor: 8, aggro: 150, script: 'jarl', atk: { t: 'melee', rng: 48, wind: .55, cd: 1.6, eff: 'chill' }, drops: [['tithe', .4], ['bar_moon', 1, 3, 6], ['moon_any', .8], ['sapphire', 1, 2, 4]], gold: [500, 900], mass: 8 },
  ashwyrm: { name: 'Vharoth the Ashwyrm', title: 'World Boss of the Cinderwaste', lvl: 32, s: ['dragon', { boss: 1 }], spd: 40, r: 30, hpM: 16, dM: 2, boss: 1, world: 1, armor: 12, aggro: 220, script: 'ashwyrm', atk: { t: 'slam', rng: 90, wind: .9, cd: 2.4, rad: 60 }, drops: [['wyrm', .5], ['scale', 1, 3, 6], ['bar_ember', 1, 3, 6], ['ember_any', 1], ['ruby', 1, 3, 6]], gold: [1500, 2600], mass: 99 }
};

/* Recipes: at = hand | cook | forge */
const RECIPES = [
  { out: 'torch', n: 2, at: 'hand', need: { wood: 1, goo: 1 }, sk: 'smithing', lvl: 1 }, { out: 'fencei', n: 2, at: 'hand', need: { wood: 1 }, sk: 'smithing', lvl: 1 }, { out: 'chest', at: 'hand', need: { wood: 30 }, sk: 'smithing', lvl: 1 },
  { out: 'scarecrow', at: 'hand', need: { wood: 20, fiber: 10, coal: 1 }, sk: 'farming', lvl: 2 }, { out: 'fert', n: 2, at: 'hand', need: { bone: 1 }, sk: 'farming', lvl: 1 }, { out: 'speedfert', n: 3, at: 'hand', need: { goo: 2, fiber: 2 }, sk: 'farming', lvl: 3 },
  { out: 'sprinkler', at: 'hand', need: { bar_copper: 1, bar_iron: 1 }, sk: 'farming', lvl: 4 }, { out: 'bomb', n: 2, at: 'hand', need: { coal: 2, ore_copper: 3 }, sk: 'mining', lvl: 4 }, { out: 'tonic', at: 'hand', need: { herb: 2 }, sk: 'cooking', lvl: 2 },
  { out: 'roast', at: 'cook', need: { meat: 1 }, sk: 'cooking', lvl: 1 }, { out: 'bread', at: 'cook', need: { barley: 2 }, sk: 'cooking', lvl: 1 }, { out: 'stew', at: 'cook', need: { turnip: 2, meat: 1 }, sk: 'cooking', lvl: 1 }, { out: 'chowder', at: 'cook', need: { any_fish: 2, leek: 1 }, sk: 'cooking', lvl: 3 },
  { out: 'ale', at: 'cook', need: { barley: 3, hops: 1 }, sk: 'cooking', lvl: 4 }, { out: 'cheese', at: 'cook', need: { milk: 1 }, sk: 'cooking', lvl: 3 }, { out: 'pie', at: 'cook', need: { strawberry: 2, barley: 1, egg: 1 }, sk: 'cooking', lvl: 5 }, { out: 'gourdsoup', at: 'cook', need: { gourd: 1, garlic: 1 }, sk: 'cooking', lvl: 6 },
  { out: 'moontea', at: 'cook', need: { moonpetal: 1, herb: 1 }, sk: 'cooking', lvl: 8 }, { out: 'emberbroth', at: 'cook', need: { emberroot: 1, meat: 2 }, sk: 'cooking', lvl: 10 },
  { out: 'bar_copper', at: 'forge', need: { ore_copper: 4, coal: 1 }, sk: 'smithing', lvl: 1 }, { out: 'bar_iron', at: 'forge', need: { ore_iron: 4, coal: 1 }, sk: 'smithing', lvl: 4 }, { out: 'bar_steel', at: 'forge', need: { bar_iron: 1, coal: 3 }, sk: 'smithing', lvl: 8 }, { out: 'bar_moon', at: 'forge', need: { ore_moon: 4, coal: 2 }, sk: 'smithing', lvl: 13 }, { out: 'bar_ember', at: 'forge', need: { ore_ember: 4, coal: 3, embers: 1 }, sk: 'smithing', lvl: 19 }
];
const BARS = ['bar_copper', 'bar_iron', 'bar_steel', 'bar_moon', 'bar_ember'], SMITHL = [1, 5, 9, 14, 20];
TIERS.forEach((t, i) => {
  for (const f of Object.keys(FAM)) { const soft = f === 'bow' || f === 'staff', nd = {}; nd[BARS[i]] = soft ? 2 : 3; if (soft || f === 'crossbow') nd[i > 1 ? 'hardwood' : 'wood'] = i > 1 ? 4 : 12; else nd.wood = 5; if (f === 'staff') nd[['goo', 'silk', 'ecto', 'ecto', 'embers'][i]] = 2; if (i === 4) nd.embers = (nd.embers || 0) + 2; RECIPES.push({ out: f + i, at: 'forge', need: nd, sk: 'smithing', lvl: SMITHL[i] }); }
  for (const [s, n] of [['helm', 3], ['chest', 5], ['boots', 2], ['shield', 3]]) { const nd = {}; nd[BARS[i]] = n; nd[i > 2 ? 'pelt' : 'hide'] = 2; RECIPES.push({ out: s + i, at: 'forge', need: nd, sk: 'smithing', lvl: SMITHL[i] }); }
  if (i > 0 && i < 4) for (const k of ['hoe', 'can', 'hatchet', 'pick', 'rod']) { const nd = {}; nd[k + (i - 1)] = 1; nd[BARS[i]] = 3; RECIPES.push({ out: k + i, at: 'forge', need: nd, sk: 'smithing', lvl: SMITHL[i] }); }
});

/* trades: learned by doing, and no business of your class */
const SKILLS = {
  farming: { name: 'Farming', ic: ['crop', 'turnip'], d: 'Better crops, less effort' }, woodcutting: { name: 'Woodcutting', ic: ['held', { type: 'hatchet', m: 'steel' }], d: 'Chop faster, more wood' }, mining: { name: 'Mining', ic: ['held', { type: 'pick', m: 'steel' }], d: 'Dig faster, more ore' }, fishing: { name: 'Fishing', ic: ['fish', 'blue'], d: 'Bigger fish, wider catch bar' }, cooking: { name: 'Cooking', ic: ['stew', 'orange'], d: 'Unlocks meals' }, smithing: { name: 'Smithing', ic: ['bar', 'iron'], d: 'Unlocks gear' }
};

/* People of Hearthmoor. x,y in tiles */
const NPCS = {
  rosamund: { tone: 1.25, name: 'Lady Rosamund', role: 'Reeve of Hearthmoor', x: 105, y: 96.4, look: L_({ skinR: R.skinC, hair: 'bun', hairR: R.brown, top: 'dress', topR: R.purple, helm: 'crown' }), loves: ['moontea', 'melon'], likes: ['strawberry', 'poppy', 'pie'], talk: ['The ledgers say this valley owes a dragon nine hundred sheep. I intend to dispute it.', 'A field with something growing in it is worth ten with flags in them.', 'If anyone asks, the castle roof is meant to leak there.'] },
  marta: { tone: 1.45, name: 'Marta Fenwick', role: 'Seeds & Sundries', x: 89.3, y: 117, shop: 'seeds', look: L_({ skinR: R.skinA, hair: 'braid', hairR: R.orange, top: 'dress', topR: R.green, apron: 1 }), loves: ['cabbage', 'cheese'], likes: ['turnip', 'leek', 'carrot', 'egg'], talk: ['Plant it, water it, sing at it if you must. Just don\'t skip the water.', 'Peas pay you back again and again. More than I can say for my cousin.', 'Slime mulch. Smells dreadful. Works a treat.'] },
  odo: { tone: 0.6, name: 'Odo Gruffydd', role: 'Blacksmith', x: 119.6, y: 107, shop: 'smith', station: 'forge', look: L_({ skinR: R.skinB, hair: 'bald', beard: 'big', beardR: R.black, top: 'leather', topR: R.darkwood, apron: 1, apronR: R.leather }), loves: ['bar_moon', 'ale'], likes: ['coal', 'bar_iron', 'stew'], talk: ['Mm.', 'Copper bends. Iron holds. Steel argues back.', 'You bring me ore, I bring you an edge. That\'s the whole conversation.'] },
  isolde: { tone: 1.12, name: 'Captain Isolde Vane', role: 'Town Watch', x: 108.5, y: 104.5, look: L_({ skinR: R.skinA, hair: 'short', hairR: R.black, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, tabR: R.red, tab2R: R.cream, capeR: R.red }), loves: ['hollow', 'roast'], likes: ['ale', 'fang', 'stew'], talk: ['Watch the shoulders, not the blade. Shoulders can\'t lie.', 'When something winds up, roll. Heroes who stand still get statues.', 'I sleep in the armour. It\'s not comfortable. It\'s just quicker.'] },
  garrick: { tone: 0.7, name: 'Garrick Stout', role: 'The Sleeping Boar', x: 90.6, y: 107, shop: 'tavern', station: 'cook', look: L_({ skinR: R.skinD, hair: 'bald', beard: 'short', beardR: R.brown, top: 'tunic', topR: R.cream, apron: 1 }), loves: ['hops', 'goldcarp'], likes: ['barley', 'trout', 'onion', 'meat'], talk: ['Eat before you fight. Eat after. If it drags on, eat during.', 'The boar in the sign is asleep. The one in the fields is not. Learn the difference.', 'My stew\'s kept this town alive through two sieges and a wedding.'] },
  anselm: { tone: 0.85, name: 'Brother Anselm', role: 'Chapel of the Lamp', x: 113.2, y: 121.4, look: L_({ skinR: R.skinA, top: 'robe', topR: R.brown, helm: 'tonsure', beltR: R.cream }), loves: ['grape', 'moonpetal'], likes: ['ecto', 'bread', 'poppy'], talk: ['The dead in the barrows are not wicked. Merely very late for an appointment.', 'I pray at dawn, brew at noon, and repent at supper.', 'A lamp doesn\'t fight the dark. It just declines to join in.'] },
  bram: { tone: 0.78, name: 'Bram Cooper', role: 'Carpenter', x: 96.8, y: 126, shop: 'carpenter', look: L_({ skinR: R.skinC, hair: 'short', hairR: R.brown, beard: 'short', top: 'tunic', topR: R.orange, helm: 'cap', helmR: R.brown }), loves: ['hardwood', 'ale'], likes: ['wood', 'bread', 'cheese'], talk: ['Measure twice. Then measure once more, because you were talking.', 'Every house in this town leans. I like to think they\'re listening.', 'Bring me timber and I\'ll put a roof over anything that clucks.'] },
  wren: { tone: 1.3, name: 'Wren Ashby', role: 'Warden of Whisperwood', x: 82, y: 104.5, shop: 'ranger', look: L_({ skinR: R.skinC, hair: 'pony', hairR: R.black, top: 'leather', topR: R.green, helm: 'hood', helmR: R.green, capeR: R.green, quiver: 1 }), loves: ['berry', 'thornsong'], likes: ['pelt', 'mush', 'herb', 'silk'], talk: ['The forest isn\'t quiet. It\'s holding its breath.', 'Wolves come at you sideways. So walk sideways.', 'I counted eleven eyes last night. An odd number bothers me.'] },
  tobin: { tone: 0.66, name: 'Tobin Reed', role: 'Fisher', x: 101.5, y: 176, shop: 'fisher', look: L_({ skinR: R.skinB, hair: 'curly', hairR: R.grey, beard: 'big', beardR: R.white, top: 'tunic', topR: R.blue, helm: 'straw' }), loves: ['sturgeon', 'chowder'], likes: ['herring', 'mackerel', 'ale'], talk: ['Forty years at sea and I never once caught the same fish. Suspicious.', 'Hold when it tires, ease when it runs. Same as marriage.', 'There\'s a carp in the mill river made of gold. I\'ve met it. We don\'t speak.'] },
  hesper: { tone: 1.05, name: 'Old Hesper', role: 'Hedge-witch', x: 149.4, y: 147, shop: 'witch', look: L_({ skinR: R.skinD, hair: 'long', hairR: R.white, top: 'robe', topR: R.night, helm: 'wizard', helmR: R.teal }), loves: ['bloodthistle', 'ecto'], likes: ['goo', 'herb', 'mush', 'fang'], talk: ['Don\'t mind the frogs. They\'re paid staff.', 'Moonpetal opens for those who plant it at night. Or at noon. It\'s not fussy, I just like the drama.', 'I\'m not lost. The road is.'] },
  pip: { tone: 1.9, name: 'Pip', role: 'Stablehand', x: 111, y: 129, shop: 'stable', look: L_({ skinR: R.skinA, hair: 'short', hairR: R.orange, top: 'tunic', topR: R.yellow, k: .86 }), loves: ['carrot', 'pie'], likes: ['berry', 'milk', 'egg'], talk: ['This one\'s called Thunder. She\'s scared of thunder.', 'If you talk to chickens they lay better. Fact.', 'I\'m going to be a knight. Or a cheese.'] }
};
/* the first thing each of them ever says to you, and what they say when you come back with news */
const HELLO = {
  rosamund: 'So the letter reached you. I am Rosamund, and this is a castle, in the sense that it has a flag. Mud to the elbows, I see. That is either very good news or very bad.',
  marta: 'A new face! Marta Fenwick. I sell seeds, gossip and a small amount of advice. The advice is free, because it is mostly about carrots.',
  odo: 'Odo. Smith.',
  isolde: 'Isolde Vane, captain of the Watch. The Watch is me, two lads and a dog. The dog is the best of us.',
  garrick: 'Welcome to the Sleeping Boar! First rule, no swords on the table. Second rule, somebody has to keep the first rule, so behave.',
  anselm: 'Peace to you, friend. I keep the lamp lit and the bell rung. If you ever wake up on my floor, you died. Briefly.',
  bram: 'Bram Cooper, carpenter. If it is made of wood and still standing, I built it. If it fell down, that was my cousin.',
  wren: 'Quiet... Fine, it flew off. I am Wren. I look after Whisperwood, and it looks back.',
  tobin: 'Mind the edge, it is wet on the other side. Tobin Reed. I would shake your hand, but mine smells of herring.',
  hesper: 'You walked all this way on purpose? How refreshing. Sit. Not there. That is Gerald.',
  pip: 'Are you a hero? You are a bit short. That is fine, so am I. I am Pip! I do the horses.'
};
const NEWS = ['You have the look of someone with news.', 'Back already? Then it is done, or you forgot something.', 'Well? Go on, show me.', 'I heard you coming. You walk like good news.'];
const SHOPS = {
  seeds: { name: 'Seeds & Sundries', season: 1, list: ['fert', 'speedfert', 'sapling'] },
  smith: { name: "Odo's Forge", list: ['sword0', 'axe0', 'halberd0', 'hammer0', 'dagger0', 'flail0', 'helm0', 'chest0', 'boots0', 'sword1', 'axe1', 'halberd1', 'hammer1', 'dagger1', 'flail1', 'shield0', 'shield1', 'coal', 'ore_copper', 'ore_iron'] },
  tavern: { name: 'The Sleeping Boar', list: ['bread', 'roast', 'stew', 'ale', 'tonic', 'draught'] },
  carpenter: { name: "Bram's Workshop", list: ['wood', 'stone', 'chest', 'fencei', 'torch', 'scarecrow'], build: 1 },
  ranger: { name: "Warden's Kit", list: ['bow0', 'crossbow0', 'bow1', 'crossbow1', 'berry', 'tonic'] },
  fisher: { name: "Tobin's Tackle", list: ['rod1', 'rod2', 'chowder', 'minnow'] },
  witch: { name: "Hesper's Hut", list: ['staff0', 'staff1', 'tonic', 'draught', 'herb', 'seed_moonpetal', 'seed_bloodthistle', 'ring_red', 'ring_blue'] },
  stable: { name: 'The Stable', list: ['horsewhistle'], animals: 1 }
};
const BUILDS = [{ id: 'coop', name: 'Chicken Coop', cost: 900, need: { wood: 60, stone: 20 }, d: 'Room for 4 chickens.', ic: ['chicken'] }, { id: 'barn', name: 'Barn', cost: 2200, need: { wood: 120, stone: 60 }, d: 'Room for 2 cows and 2 sheep.', ic: ['cow'] }, { id: 'house2', name: 'Bigger Farmhouse', cost: 5000, need: { wood: 160, stone: 80, hardwood: 10 }, d: 'Sleep well: +40 health, +40 energy.', ic: ['logs'] }];
const ANIMALS = { chicken: { name: 'Chicken', cost: 300, home: 'coop', max: 4, gives: 'egg', days: 1 }, sheep: { name: 'Sheep', cost: 900, home: 'barn', max: 2, gives: 'wool', days: 2 }, cow: { name: 'Cow', cost: 1200, home: 'barn', max: 2, gives: 'milk', days: 1 } };

/* Quests. goal types: kill, have (hand in), do (counter), boss */
const QUESTS = {
  soil: { name: 'Dirt Under the Nails', by: 'rosamund', goal: [['do', 'till', 6, 'Till 6 patches of soil'], ['do', 'plant', 6, 'Plant 6 seeds'], ['do', 'water', 6, 'Water 6 crops']], text: 'So you\'re the one who took the old Hale plot. Good. Three winters of weeds and nobody brave enough. Till it, plant it, water it. Show me the valley can still feed itself.', done: 'Look at your hands. Filthy. Splendid. Here, seed money, and I do mean that literally.', rew: { gold: 120, items: [['seed_turnip', 10], ['seed_leek', 5]], xp: { farming: 60 } } },
  rats: { name: 'Small Teeth', by: 'isolde', goal: [['kill', 'rat', 5, 'Slay 5 field rats']], text: 'You carry a weapon. Do you use it? The meadow outside the walls is crawling with rats. Start small. Everyone does, whatever the ballads say.', done: 'You came back with the same number of fingers. That\'s a pass.', rew: { gold: 80, items: [['tonic', 3]], xp: { vitality: 40 } } },
  timber: { name: 'Knock on Wood', by: 'bram', goal: [['have', 'wood', 20, 'Bring 20 wood']], text: 'I\'ve three roofs to mend and nothing to mend them with but opinions. Fell me some timber, would you?', done: 'Straight grain, no worm. You\'ve an eye for it. Take this, it\'ll outlive the both of us.', rew: { gold: 90, items: [['chest', 1], ['bread', 3]], xp: { woodcutting: 60 } } },
  harvest: { name: 'First Harvest', by: 'marta', after: 'soil', goal: [['do', 'harvest', 5, 'Harvest 5 crops']], text: 'Seeds in the ground is hope. Food out of it is farming. Come back when you\'ve pulled up five of anything.', done: 'Would you look at that. Crooked, muddy and perfect. Try something with a bit more ambition.', rew: { gold: 150, items: [['seed_cabbage', 5], ['speedfert', 6]], xp: { farming: 90 } } },
  boar: { name: 'The Sleeping Boar Wakes', by: 'garrick', after: 'rats', goal: [['boss', 'mossback', 1, 'Defeat Old Mossback, west of the farm road']], text: 'You know the boar on my sign? That\'s not art, that\'s a portrait. Old Mossback. He\'s back, he\'s bigger, and he\'s eaten Marta\'s cart. Not the contents. The cart.', done: 'HA! Drinks are on the house. One drink. On this house, tonight.', rew: { gold: 260, items: [['stew', 3], ['ale', 2]], xp: { melee: 80, vitality: 80 } } },
  copper: { name: 'Into the Old Delve', by: 'odo', goal: [['have', 'ore_copper', 8, 'Bring 8 copper ore']], text: 'Old Delve\'s north of town. Copper near the top. Bring some. Bring a light. Bring yourself back.', done: 'Good ore. I\'ll show you the forge. Ore and coal make a bar. Bars make everything else.', rew: { gold: 100, items: [['bar_copper', 3], ['coal', 6]], xp: { mining: 90, smithing: 50 } } },
  goblins: { name: 'Green Trouble', by: 'isolde', after: 'rats', goal: [['kill', 'goblin', 6, 'Slay 6 goblin raiders'], ['kill', 'gobarch', 3, 'Slay 3 goblin archers']], text: 'Goblins have pitched camp north-east, over the river. They\'re stealing washing. Today it\'s shirts, tomorrow it\'s children. Mostly it\'s shirts. Deal with it.', done: 'The laundry of Hearthmoor thanks you.', rew: { gold: 220, items: [['boots1', 1], ['tonic', 3]], xp: { vitality: 120 } } },
  fish: { name: 'The One That Got Away', by: 'tobin', goal: [['do', 'fish', 3, 'Catch 3 fish']], text: 'Every fish in this sea has heard of me. That\'s the trouble. You, though. You\'re nobody! Go on, catch three before word gets out.', done: 'Beautiful. Don\'t tell them I sent you.', rew: { gold: 120, items: [['rod1', 1]], xp: { fishing: 100 } } },
  wolves: { name: 'Wolves at the Fold', by: 'wren', after: 'rats', goal: [['kill', 'wolf', 6, 'Slay 6 grey wolves in Whisperwood']], text: 'The pack has grown bold. Something deeper in the wood is pushing them out. Thin them, and watch where they won\'t go.', done: 'So they won\'t hunt north. Then I know where she nests.', rew: { gold: 240, items: [['bow1', 1]], xp: { archery: 100, vitality: 60 } } },
  silk: { name: 'Eight Legs, Eleven Eyes', by: 'wren', after: 'wolves', goal: [['boss', 'silkmother', 1, 'Defeat the Silkmother, north Whisperwood']], text: 'The Silkmother. My mentor went to map her web. I still have the map. It\'s mostly web. End her, please.', done: 'It\'s quiet. Properly quiet. Thank you.', rew: { gold: 420, items: [['ring_blue', 1]], xp: { vitality: 220, melee: 120 } } },
  bones: { name: 'Late for an Appointment', by: 'anselm', after: 'goblins', goal: [['kill', 'skeleton', 8, 'Lay 8 Restless Bones to rest'], ['kill', 'ghost', 3, 'Release 3 Barrow Wraiths']], text: 'The dead are walking in the eastern barrows. It isn\'t malice, it\'s insomnia. Help them lie down again. Firmly.', done: 'They speak of a knight who swore to guard them and was too late. He is still trying to keep that oath.', rew: { gold: 360, items: [['fert', 12], ['seed_moonpetal', 3]], xp: { vitality: 200 } } },
  hollow: { name: 'The Hollow Oath', by: 'anselm', after: 'bones', goal: [['boss', 'sirhollow', 1, 'Defeat Sir Hollow at the barrow crypt']], text: 'Sir Hollow rode four days to save this valley and arrived on the fifth. He has been fighting that battle ever since. Tell him it\'s over. You\'ll have to say it with steel.', done: 'I felt it from here. Like someone finally setting down a heavy bag. Bless you.', rew: { gold: 900, items: [['ring_gold', 1]], xp: { vitality: 400, melee: 200 } } },
  brew: { name: 'Something for the Cauldron', by: 'hesper', goal: [['have', 'goo', 6, 'Bring 6 slime'], ['have', 'herb', 3, 'Bring 3 kingsfoil']], text: 'I need slime. Fresh. And kingsfoil, for flavour. Don\'t ask what it\'s for. It\'s soup.', done: 'Mmm. Too much slime. My fault. Here, plant these somewhere that deserves it.', rew: { gold: 160, items: [['seed_bloodthistle', 6], ['draught', 3]], xp: { cooking: 100, sorcery: 60 } } },
  jarl: { name: 'The Winter Tithe', by: 'isolde', after: 'hollow', goal: [['boss', 'jarl', 1, 'Defeat Jarl Hrimgar in Frostfell']], text: 'Every winter Jarl Hrimgar comes down from Frostfell and takes a tenth of everything. This winter he\'s asked for a tenth of the people. Go up there. Give him my answer.', done: 'They\'ll sing about this. I\'ll make sure they get the footwork right.', rew: { gold: 2000, items: [['bar_moon', 6]], xp: { vitality: 700, melee: 400 } } },
  wyrm: { name: 'Nine Hundred Sheep', by: 'rosamund', after: 'jarl', goal: [['boss', 'ashwyrm', 1, 'Defeat Vharoth the Ashwyrm']], text: 'I have reviewed the contract. It says the debt ends if the creditor does. Vharoth nests in the Cinderwaste. Bring lunch. Bring the biggest weapon you own.', done: 'The debt is settled. Hearthmoor is free, and so are the sheep. What will you plant next?', rew: { gold: 9000, items: [['scale', 5]], xp: { vitality: 2000, melee: 1000, farming: 500 } } }
};

/* things in the world that do something when used: act -> { label(o), fn(o) }. Filled in by the files that add them. */
const ACTS = {};

/* Region table */
const REG = {
  meadow: { name: 'Greenmarch Meadows', lvl: '1-4', music: 'meadow' }, farm: { name: 'Your Homestead', lvl: '', music: 'farm' }, town: { name: 'Hearthmoor', lvl: 'safe', music: 'town' }, forest: { name: 'Whisperwood', lvl: '6-15', music: 'forest' }, barrow: { name: 'The Barrowfields', lvl: '10-18', music: 'barrow' }, swamp: { name: 'Mirefen', lvl: '12-16', music: 'barrow' }, frost: { name: 'Frostfell', lvl: '17-25', music: 'frost' }, cinder: { name: 'The Cinderwaste', lvl: '21-32', music: 'cinder' }, coast: { name: 'Saltmere Coast', lvl: '5-9', music: 'coast' }, hills: { name: 'Delvemoor Hills', lvl: '3-7', music: 'meadow' }, mine: { name: 'The Old Delve', lvl: '', music: 'mine' }
};
const REGK = Object.keys(REG);
/* for somebody who does not type a name */
const NAMES = ['Aldric', 'Bryn', 'Cedany', 'Dunstan', 'Elspeth', 'Fulk', 'Gisela', 'Hawise', 'Ivo', 'Jocosa', 'Kenelm', 'Lettice', 'Mauger', 'Nicola', 'Osric', 'Petronel', 'Quenell', 'Rohese', 'Sibley', 'Thurstan', 'Ulric', 'Wymark'];
