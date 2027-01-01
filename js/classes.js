'use strict';
/* Who you are: three classes, what each may carry, and eight stats.
   A stat grows in two ways: with points you spend at every level, and by doing the thing itself (training).
   Its value is start + spent + trained. What one point is worth stands in PT and nowhere else, so this is the file to balance. */
const CLASSES = {
  melee: { name: 'Melee', d: 'Up close, with steel. Hits hard, takes a beating, and can carry a shield.', fams: ['sword', 'axe', 'halberd', 'hammer', 'dagger', 'flail'], start: { str: 6, def: 5, en: 4, int: 2 }, wear: { weapon: 'sword0', shield: 'shield0' }, hit: 'str', ic: ['held', { type: 'sword', m: 'steel' }] },
  ranged: { name: 'Ranged', d: 'Bows and crossbows. Quick on your feet, and best kept at a distance.', fams: ['bow', 'crossbow'], start: { str: 2, def: 2, en: 4, acc: 5, fire: 5, spd: 4, int: 2 }, wear: { weapon: 'bow0' }, hit: 'fire', ic: ['held', { type: 'bow', m: 'wood' }] },
  magic: { name: 'Magic', d: 'Staffs and spells that burst. Strong, fragile, and runs on mana.', fams: ['staff'], start: { str: 1, def: 2, en: 3, mana: 5, acc: 3, fire: 5, spd: 2, int: 5 }, wear: { weapon: 'staff0' }, hit: 'fire', ic: ['held', { type: 'staff', m: 'steel', gem: 'ice' }] }
};
/* d: what it does, by: what trains it. A class shows the stats that stand in its `start` */
const STATS = {
  str: { name: 'Strength', ic: ['held', { type: 'hammer', m: 'steel' }], d: 'Trees and rocks give way sooner.', dm: 'Your blows hit harder. Trees and rocks give way sooner.', by: 'Landing blows, chopping and mining' },
  def: { name: 'Defence', ic: ['chest', { m: 'steel', tab: 'red' }], d: 'Less harm from every hit, and a little more health.', dm: 'Less harm from every hit, a little more health, and a steadier shield.', by: 'Taking hits, and blocking them' },
  en: { name: 'Energy', ic: ['crop', 'turnip'], d: 'More energy for tools and special moves.', by: 'Spending energy' },
  mana: { name: 'Mana', ic: ['gem', 'blue'], d: 'More mana, and it comes back faster.', by: 'Casting' },
  acc: { name: 'Accuracy', ic: ['ring', 'iron'], d: 'Shots fly truer, and land more critical hits.', by: 'Hitting from far away' },
  fire: { name: 'Fire power', ic: ['essence', 'fire'], d: 'Shots and spells hit harder.', by: 'Hitting with shots and spells' },
  spd: { name: 'Speed', ic: ['boots', { m: 'red' }], d: 'You walk, draw and cast faster.', by: 'Walking and rolling' },
  int: { name: 'Intelligence', ic: ['scroll'], d: 'You learn faster, and special moves are ready sooner.', by: 'Special moves, crafting, cooking and finished quests' }
};
const PT = { hit: .016, fire: .013, tool: .015, armour: .15, hp: 1.5, en: 3, mana: 4, manaBack: .07, crit: .004, true: .006, walk: .003, haste: .005, learn: .01, ready: .006, block: .003 };
const PTS_LEVEL = 3, LVL_MAX = 50, xpFor = l => Math.floor(30 * Math.pow(l, 1.75));

const cls = (c = P && P.cls) => CLASSES[c] || CLASSES.melee, statKeys = (c = P.cls) => Object.keys(STATS).filter(k => k in cls(c).start), hasMana = () => P.cls === 'magic';
/* may this class fight with it? Anything that is not a weapon or a shield is for everybody */
const canWield = (I, c = P.cls) => !I || (I.type === 'weapon' ? cls(c).fams.includes(I.fam) : I.slot !== 'shield' || c === 'melee');
/* the class a weapon or shield is for, in a word */
const whoFor = I => I.slot === 'shield' ? 'melee' : (Object.values(CLASSES).find(c => c.fams.includes(I.fam)) || CLASSES.melee).name.toLowerCase();
const freshStats = c => { const o = {}; for (const k of statKeys(c)) o[k] = { p: 0, t: 0, x: 0 }; return o; };
const stat = k => { const s = P.stat[k]; return s ? cls().start[k] + s.p + s.t : 0; };

/* ---- learning by doing ---- */
const trainNeed = t => 14 + t * 8, trainCap = () => 3 + Math.floor(P.lvl * .8);
function train(k, n) {
  const s = P.stat[k]; if (!s || !(n > 0)) return; if (s.t >= trainCap()) { s.x = 0; return; } s.x += n * (1 + PT.learn * stat('int')); if (s.x < trainNeed(s.t)) return;
  s.x -= trainNeed(s.t); s.t++; recalc(); sfx('level', null, null, .5); toast(`${STATS[k].name} ${stat(k)}`, STATS[k].ic, 'Trained'); Bus.emit('stat', k);
}
function spend(k) { if (!(P.pts > 0) || !P.stat[k]) return false; P.pts--; P.stat[k].p++; recalc(); sfx('ui'); Bus.emit('stat', k); return true; }

/* ---- levels ---- */
function gainXP(n) {
  if (!(n > 0) || P.lvl >= LVL_MAX) return; P.xp += n * (1 + PT.learn * stat('int')); let up = 0; while (P.xp >= xpFor(P.lvl) && P.lvl < LVL_MAX) { P.xp -= xpFor(P.lvl); P.lvl++; P.pts += PTS_LEVEL; up++; } Bus.emit('xp', { k: 'lvl', n }); if (!up) return;
  recalc(); P.hp = P.maxHp; P.en = P.maxEn; P.mana = P.maxMana; sfx('level'); ring(P.x, P.y, 4, 46, .7, '#fff3a8', 3); burst(P.x, P.y, 10, 'gold', 34, 90, { up: 130, life: .9 }); toast(`Level ${P.lvl}`, cls().ic, 'Level up!'); chat('sys', `You are now level ${P.lvl}. ${P.pts} ${P.pts === 1 ? 'point' : 'points'} to spend on your stats.`); Bus.emit('lvl', P.lvl);
}

/* ---- the weapon is not on the task bar. It has a slot of its own, and takes a moment to draw ---- */
const DRAW = .5, armed = () => P.armed && !!P.eq.weapon;
function arm(on = !P.armed) {
  if (on && !P.eq.weapon) { hint('You have no weapon to draw. Find one, or buy one in town.'); sfx('no'); return false; } if (on === !!P.armed) return true;
  P.armed = on ? 1 : 0; P.atk = null; P.drawT = on ? DRAW : 0; recalc(); sfx(on ? 'draw' : 'ui'); Bus.emit('inv'); Bus.emit('arm', on); return true;
}
