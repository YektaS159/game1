'use strict';
/* Game state: the player, their bag, skills, farm, calendar, quests and shops. */
const G = { mode: 'title', map: null, world: null, time: 6 * 60, day: 1, season: 0, year: 1, rain: false, cam: { x: 0, y: 0 }, mouse: { x: 0, y: 0, wx: 0, wy: 0 }, zones: [], clock: 0, frame: 0, paused: false, seed: 1234, maxFloor: 0, animals: [], builds: {}, fade: 0, fadeDir: 0, fadeFn: null, fish: null, ship: [], today: {}, stats: { kills: 0, bosses: {}, harvest: 0, fish: 0, earned: 0, deaths: 0 }, eventT: 200, event: null, set: { music: .5, sfx: .8, names: 1, shake: 1 } };
let P = null;
const DAYMIN = 1.95; /* game minutes per real second: a day lasts about ten minutes */
const SEASON_LEN = 7;
const RAR = ['#e8dcc0', '#7fd06a', '#6ab4f0', '#c98af0', '#ffb03a'], RARN = ['', 'Fine ', 'Superior ', 'Masterwork ', ''];
const QM = [0, .12, .26, .45, .1], QCROP = ['', 'Silver ', 'Gold '], QAGED = ['', 'Aged ', 'Old ', 'Vintage '];

function newPlayer(o) {
  P = { kind: 'player', team: 0, name: o.name || 'Wanderer', look: Object.assign({}, o.look), base: o.look, x: 64 * 16, y: 106 * 16, r: 6, vx: 0, vy: 0, kx: 0, ky: 0, aim: Math.PI / 2, view: 0, flip: false, hp: 60, en: 100, maxHp: 60, maxEn: 100, gold: 150, inv: new Array(36).fill(null), hot: 0, eq: { helm: null, chest: null, boots: null, ring: null }, sk: {}, cd: {}, cdm: {}, buffs: [], st: {}, quests: {}, done: {}, fr: {}, gift: {}, atk: null, roll: 0, rollCd: 0, inv0: 0, walk: 0, water: 24, combat: 0, wep: null, regen: 0, horse: 0, party: [] };
  for (const k of Object.keys(SKILLS)) P.sk[k] = { l: 1, x: 0 };
  const fam = o.weapon || 'sword'; [fam + '0', 'hoe0', 'can0', 'hatchet0', 'pick0', 'seed_turnip', 'bread'].forEach((id, i) => { P.inv[i] = { id, n: id === 'seed_turnip' ? 12 : id === 'bread' ? 4 : 1 }; });
  P.inv[7] = { id: 'rod0', n: 1 }; recalc(); P.hp = P.maxHp; P.en = P.maxEn; return P;
}
const held = () => P.inv[P.hot];
const IT = s => s && ITEMS[s.id];

/* ---- derived stats ---- */
const gearDef = s => { const i = IT(s); return i && i.def ? (i.def + (i.grow || 0) * P.lvl) * (1 + QM[s.q || 0]) * (1 + .1 * (s.up || 0)) : 0; };
const wepDmg = s => { const i = IT(s); return i ? (i.dmg || 2) * (1 + QM[s.q || 0]) * (1 + .1 * (s.up || 0)) : 2; };
const WORN = ['helm', 'chest', 'boots', 'cape', 'ring'];
function affSum(k) { let v = 0; for (const s of [held(), ...WORN.map(w => P.eq[w])]) if (s && s.aff) for (const a of s.aff) if (a[0] === k) v += a[1]; return v; }
function buffSum(k) { let v = restSum(k); for (const b of P.buffs) if (b.d[k]) v += b.d[k]; return v; }
function recalc() {
  let hp = 53 + P.sk.vitality.l * 7 + (G.builds.house2 ? 40 : 0), en = 96 + P.sk.farming.l * 2 + P.sk.mining.l + P.sk.woodcutting.l + (G.builds.house2 ? 40 : 0) + restSum('en'), def = 0;
  const wn = {}; for (const k of WORN) { const i = IT(P.eq[k]); if (k !== 'ring') def += gearDef(P.eq[k]); if (i) for (const q of ['hp', 'spd', 'crit', 'thrift', 'gather', 'wade', 'dive', 'candle']) if (i[q]) wn[q] = (wn[q] || 0) + i[q]; } hp += (wn.hp || 0) + affSum('hp') + buffSum('hp'); def += buffSum('def') + (knack('isolde') ? 5 : 0);
  P.maxHp = Math.round(hp); P.maxEn = Math.round(en); P.def = Math.max(0, def); P.hp = Math.min(P.hp, P.maxHp); P.en = Math.min(P.en, P.maxEn);
  P.spd = 94 * (1 + (wn.spd || 0) + buffSum('spd') + affSum('spd')); P.crit = .05 + (wn.crit || 0) + affSum('crit') + buffSum('crit') + (styled('lists') ? .06 : 0); P.thrift = wn.thrift || 0; P.gather = wn.gather || 0; P.wader = wn.wade || 0; P.diver = wn.dive || 0; P.candle = (wn.candle || 0) + (sawScene('anselm') ? .55 : 0); P.trick = (IT(P.eq.helm) || {}).trick || 0;
  const b = Math.max(P.sk.melee.l, P.sk.archery.l, P.sk.sorcery.l); P.lvl = Math.max(1, Math.round(b * .6 + P.sk.vitality.l * .4));
  const h = held(), hi = IT(h); P.wep = hi && hi.type === 'weapon' ? h : null;
  const L = Object.assign({}, P.base); for (const k of ['chest', 'boots', 'cape', 'helm']) { const i = IT(P.eq[k]); if (i && i.look) for (const q of Object.keys(i.look)) if (i.look[q]) L[q] = /R$/.test(q) ? (METAL[i.look[q]] || R[i.look[q]]) : i.look[q]; } if (P.eq.chest) { L.tabR = P.base.topR; L.apron = 0; }
  const key = JSON.stringify(['chest', 'boots', 'helm', 'cape'].map(k => P.eq[k] && P.eq[k].id)); if (key !== P.lookKey) { P.lookKey = key; L.id = 0; P.look = L; Bus.emit('look'); }
}
function addXP(k, n) {
  const s = P.sk[k]; if (!s || n <= 0) return; if (styled('lvl')) n *= 1.06; s.x += n; Bus.emit('xp', { k, n }); let up = 0;
  while (s.x >= xpFor(s.l) && s.l < 50) { s.x -= xpFor(s.l); s.l++; up = 1; }
  if (up) { recalc(); if (k === 'vitality') P.hp = P.maxHp; sfx('level'); ring(P.x, P.y, 4, 46, .7, '#fff3a8', 3); burst(P.x, P.y, 10, 'gold', 34, 90, { up: 130, life: .9 }); toast(`${SKILLS[k].name} ${s.l}`, SKILLS[k].ic, 'Level up!'); chat('sys', `Your ${SKILLS[k].name} is now level ${s.l}.`); if (s.l % 5 === 0) { const b = nearBot(260); if (b) later(1.2, () => say(b, rnd.pick(['gz!', 'grats!', 'gz ' + P.name, 'nice one']))); } }
}

/* ---- the bag ---- */
const sameStack = (s, id, q) => s && s.id === id && (s.q || 0) === (q || 0) && ITEMS[id].stack > 1;
function giveItem(id, n = 1, o = {}) {
  const I = ITEMS[id]; if (!I) return n; let left = n;
  for (const s of P.inv) if (left && sameStack(s, id, o.q) && s.n < I.stack) { const k = Math.min(left, I.stack - s.n); s.n += k; left -= k; }
  for (let i = 0; i < P.inv.length && left > 0; i++) if (!P.inv[i]) { const k = Math.min(left, I.stack); P.inv[i] = Object.assign({ id, n: k }, o.q ? { q: o.q } : 0, o.aff ? { aff: o.aff } : 0, o.up ? { up: o.up } : 0); left -= k; if (I.type === 'weapon' || I.type === 'armor') UI.offer(P.inv[i]); }
  if (left < n && !o.quiet) { toast((n - left > 1 ? (n - left) + ' ' : '') + itemName({ id, q: o.q }), I, null, o.q && I.type !== 'crop' ? RAR[o.q] : I.uniq ? RAR[4] : null); } Bus.emit('inv'); return left;
}
const ANYOF = { any_fish: { name: 'Any fish', ic: ['fish', 'blue'], is: i => i.type === 'fish' }, any_drink: { name: 'Any bottle', ic: ['bottle', 'crimson'], is: i => i.id.startsWith('wine_') }, any_jar: { name: 'Any jar', ic: ['jar', 'red'], is: i => i.id.startsWith('jar_') }, any_crop: { name: 'Any crop', ic: ['crop', 'carrot'], is: i => !!CROPS[i.id] }, any_smoked: { name: 'Any smoked fish', ic: ['smoked', 'orange'], is: i => i.id.startsWith('smoked_') } };
const matches = (s, id) => s && (ANYOF[id] ? ANYOF[id].is(ITEMS[s.id]) : s.id === id);
const countItem = id => P.inv.reduce((a, s) => a + (matches(s, id) ? s.n : 0), 0);
function takeItem(id, n = 1) { for (let i = P.inv.length - 1; i >= 0 && n > 0; i--) if (matches(P.inv[i], id)) { const k = Math.min(n, P.inv[i].n); P.inv[i].n -= k; n -= k; if (P.inv[i].n <= 0) P.inv[i] = null; } recalc(); Bus.emit('inv'); return n <= 0; }
function useSlot(i, n = 1) { const s = P.inv[i]; if (!s) return; s.n -= n; if (s.n <= 0) P.inv[i] = null; Bus.emit('inv'); }
const itemName = s => { const I = ITEMS[s.id]; return (I.type === 'crop' ? QCROP[s.q || 0] : I.uniq ? '' : (I.aged ? QAGED : RARN)[s.q || 0] || '') + I.name + (s.up ? ' +' + s.up : ''); };
const itemVal = s => { const I = ITEMS[s.id]; return Math.max(1, Math.round(I.val * (I.type === 'crop' ? 1 + (s.q || 0) * .3 : 1 + QM[s.q || 0] * 2 + (s.up || 0) * .15))); };
function gold(n, x, y) { P.gold += n; if (n > 0) G.stats.earned += n; if (x != null) floatText(x, y - 20, '+' + n, '#ffe27a', 1); Bus.emit('gold'); }
const AFFIX = [['crit', .04, '+4% critical'], ['leech', 1, 'heals 1 on hit'], ['hp', 14, '+14 health'], ['spd', .05, '+5% move speed'], ['haste', .08, '+8% attack speed'], ['burn', 1, 'sets foes alight'], ['chill', 1, 'chills foes'], ['poison', 1, 'poisons foes']];
const knows = k => k === 'knell' ? isleS().trips > 0 : !!G.stats.bosses[k];
/* weapon families you have earned from the boss who kept them */
const wonArms = () => Object.keys(FAM).filter(f => FAM[f].secret && knows(FAM[f].secret));
function rollGear(tier, luck = 0) { const kinds = [...ARMS, ...wonArms(), 'helm', 'chest', 'boots', 'helm', 'chest', 'boots'], k = rnd.pick(kinds), q = rnd() < .04 + luck * .06 ? 3 : rnd() < .16 + luck * .15 ? 2 : rnd() < .5 ? 1 : 0; return gearSlot(k + tier, q); }
function gearSlot(id, q) { const o = { id, n: 1 }; if (q) o.q = q; const w = ITEMS[id].type === 'weapon'; if (q >= 2) { o.aff = []; const pool = AFFIX.filter(a => w || !['leech', 'burn', 'chill', 'poison', 'haste'].includes(a[0])); for (let i = 0; i < q - 1; i++) { const a = rnd.pick(pool); if (!o.aff.some(z => z[0] === a[0])) o.aff.push([a[0], a[1]]); } } return o; }
function dropItem(x, y, s, o = {}) { const a = rnd() * TAU; G.map.drops.push(Object.assign({ x, y, z: 6, vx: Math.cos(a) * 46, vy: Math.sin(a) * 34, vz: 110, s, t: 0 }, o)); }
function eat(i) {
  const s = P.inv[i], I = IT(s); if (!I || !I.eat) return false; if (P.eatT > 0) return false;
  const E = knack('hesper') && (I.id === 'tonic' || I.id === 'draught') ? I.eat.map(v => Math.round(v * 1.5)) : I.eat; P.eatT = .7; sfx('eat'); P.hp = Math.min(P.maxHp, P.hp + E[0]); P.en = Math.min(P.maxEn, P.en + E[1]); if (E[0]) floatText(P.x, P.y - 26, '+' + E[0], '#a5e86a', 1); if (E[1]) floatText(P.x + 6, P.y - 18, '+' + E[1] + ' energy', '#fff3a8', 1);
  if (I.buff) { const t = I.buff.t * (1 + (s.q || 0) * .25) * (knack('garrick') ? 1.25 : 1); P.buffs = P.buffs.filter(b => ITEMS[b.id].cheer || !ITEMS[b.id].drink !== !I.drink); if (G.bout) { favour(3, 'Good idea!'); heckle('eat', .4); } P.buffs.push({ id: s.id, d: I.buff, t, max: t }); chat('sys', `${I.name}: ${buffText(I.buff)}.`); if (P.guide) P.guide.ate = 1; } burst(P.x, P.y, 16, 'heal', 8, 40, { grav: -30, up: 20 }); useSlot(i); recalc(); return true;
}
/* F: the sensible thing to eat right now, from anywhere in the bag */
function bestFood() {
  const hurt = P.maxHp - P.hp, tired = P.maxEn - P.en, on = { a: 0, b: 0 }; for (const b of P.buffs) if (!ITEMS[b.id].cheer) on[ITEMS[b.id].drink ? 'b' : 'a'] = b; let best = -1, bs = 0;
  P.inv.forEach((s, i) => { const I = IT(s); if (!I || !I.eat || I.type === 'fish') return; const [h, e] = I.eat, low = P.hp < P.maxHp * .6; let v = Math.min(h, hurt) * (low ? 3 : 1) + Math.min(e, tired) * (P.en < P.maxEn * .35 ? 1.4 : .5) - Math.max(0, h - hurt) * .2 - Math.max(0, e - tired) * .08; const cur = on[I.drink ? 'b' : 'a']; if (I.buff) v += !cur ? (low ? 12 : 46) * (1 + (I.buff.atk || 0) * 2) : cur.id === s.id ? -40 : -14; if (I.keep) v -= 30; if (I.type === 'crop') v -= I.val * .25; if (I.val > 300) v -= 12; if (v > bs) { bs = v; best = i; } }); return best;
}
function quickEat() { if (P.dead || G.fish) return; const i = bestFood(); if (i < 0) { hint(P.inv.some(s => s && ITEMS[s.id].eat) ? 'You are full and fighting fit.' : 'Nothing to eat. Cook something at a pot, or buy a meal at the Sleeping Boar.'); sfx('no'); return; } eat(i); }
/* G: put on, or take in hand, the last thing you found that beats what you use */
function gearGain(s) {
  const I = IT(s); if (!I) return null; if (I.type === 'armor') { if (I.lvl > P.sk.vitality.l) return null; if (I.slot === 'ring' || I.slot === 'cape') return P.eq[I.slot] ? null : I.slot === 'ring' ? 'Nothing on that finger yet' : 'Nothing on your back yet'; const d = gearDef(s) - gearDef(P.eq[I.slot]); return d > .3 ? `+${d.toFixed(1)} armour` : null; }
  if (I.type !== 'weapon') return null; const j = P.inv.findIndex((q, i) => i < 10 && q && q !== s && ITEMS[q.id].fam === I.fam); if (j < 0) return null; const d = wepDmg(s) / wepDmg(P.inv[j]) - 1; return d > .02 ? `+${Math.round(d * 100)}% damage` : null;
}
function equipBetter() {
  const B = UI.better, i = B ? P.inv.indexOf(B.s) : -1; if (i < 0) return false; const s = P.inv[i], I = IT(s); UI.offer(null); if (I.type === 'armor') { wear(i); return true; }
  const j = P.inv.findIndex((q, k) => k < 10 && q && q !== s && ITEMS[q.id].fam === I.fam); if (j < 0) return false; P.inv[i] = P.inv[j]; P.inv[j] = s; P.hot = j; P.atk = null; sfx('clang'); burst(P.x, P.y, 14, 'spark', 14, 80); recalc(); Bus.emit('inv'); return true;
}
const eatText = I => [[0, 'health'], [1, 'energy']].filter(([i]) => I.eat[i]).map(([i, w]) => `${I.eat[i] > 0 ? '+' : ''}${I.eat[i]} ${w}`).join(', ') || esc(I.desc || '');
const buffText = b => Object.keys(b).filter(k => k !== 't').map(k => ({ atk: `+${Math.round(b.atk * 100)}% damage`, def: `${b.def > 0 ? '+' : ''}${b.def} armour`, spd: `+${Math.round(b.spd * 100)}% speed`, swim: `swim for ${b.swim > .7 ? 'much' : 'a good deal'} longer`, regen: `heals ${b.regen} a second`, fish: 'easier fishing', burn: 'attacks burn', chill: 'attacks chill', crit: `+${Math.round(b.crit * 100)}% critical`, leech: `heals ${b.leech} a hit`, hp: `+${b.hp} health`, undead: `+${Math.round(b.undead * 100)}% damage to the dead` }[k])).join(', ') + ` for ${b.t < 60 ? b.t + ' seconds' : Math.round(b.t / 60) + ' min'}`;

/* ---- farm ---- */
const tIdx = (x, y) => y * G.map.w + x;
const inFarm = (x, y) => G.map === G.world && x > FARM.x0 && x < FARM.x1 && y > FARM.y0 && y < FARM.y1;
/* would the thing in hand do any good on this tile? */
function usefulTile(x, y) {
  const I = IT(held()), W = G.world; if (!I || G.map !== W) return true; const s = W.soil.get(tIdx(x, y)); if (I.place === 'cloche') return !!s && !s.g; if (I.type === 'seed') return !!s && !s.c; if (I.type === 'fert') return !!s && !s.f; if (I.tool === 'can') return !!s && !s.w;
  if (I.tool === 'hoe') { const g = W.tile(x, y); return !s && inFarm(x, y) && (g === T.GRASS || g === T.DIRT) && (!Guide.marks.length || Guide.marks.some(m => m[0] === x && m[1] === y)) && !tileBusy(x, y); } return true;
}
function targetTile() {
  const px = P.x / 16, py = (P.y - 3) / 16, mx = G.mouse.wx / 16, my = G.mouse.wy / 16;
  if (!Input.touch && Math.abs(mx - px) < 1.9 && Math.abs(my - py) < 1.9) return [Math.floor(mx), Math.floor(my)];
  const c = Math.cos(P.aim), s = Math.sin(P.aim), b = [Math.floor(px + c * 1.05), Math.floor(py + s * 1.05)]; if (!(Input.touch || Input.pad > 0) || usefulTile(b[0], b[1])) return b;
  let best = null, bd = 1e9; /* thumbs cannot point at a tile, so take the nearest one that needs it */ for (let y = Math.floor(py) - 1; y <= Math.floor(py) + 1; y++) for (let x = Math.floor(px) - 1; x <= Math.floor(px) + 1; x++) if (usefulTile(x, y)) { const d = dist(x + .5, y + .5, px + c * .7, py + s * .7); if (d < bd) { bd = d; best = [x, y]; } } return best || b;
}
const tileBusy = (x, y) => !!G.map.near(x * 16 + 8, y * 16 + 8, 12, p => p.k !== 'mush' && (p.box ? p.bb[0] < x * 16 + 14 && p.bb[2] > x * 16 + 2 && p.bb[1] < y * 16 + 14 && p.bb[3] > y * 16 + 2 : (p.solid || p.k === 'weed' || p.placed) && Math.abs(p.x - x * 16 - 8) < 8 + p.r * .4 && Math.abs(p.y - 3 - y * 16 - 8) < 9));
function toolArea(tier) { const [x, y] = targetTile(); const out = [[x, y]]; if (tier < 1) return out; const v = Math.abs(Math.cos(P.aim)) > Math.abs(Math.sin(P.aim)), dx = v ? sign(Math.cos(P.aim)) : 0, dy = v ? 0 : sign(Math.sin(P.aim)); for (let i = 1; i <= Math.min(2, tier); i++) out.push([x + dx * i, y + dy * i]); if (tier >= 2) for (const [a, b] of out.slice()) { out.push([a + (v ? 0 : 1), b + (v ? 1 : 0)]); if (tier >= 3) out.push([a - (v ? 0 : 1), b - (v ? 1 : 0)]); } return out; }
const bump = (k, n = 1) => { wagered(k, n); for (const id of Object.keys(P.quests)) { const q = P.quests[id]; QUESTS[id].goal.forEach((g, i) => { if (g[0] === 'do' && g[1] === k && q.p[i] < g[2]) { q.p[i] = Math.min(g[2], q.p[i] + n); questTick(id); } }); } };
function useTool(I) {
  const cost = Math.max(.5, (2.6 - I.tier * .4) * (1 - P.thrift) * (1 - P.sk.farming.l * .008)), t = I.tool, m = G.map, [tx, ty] = targetTile(), cx = tx * 16 + 8, cy = ty * 16 + 8;
  if (P.en < 1) { P.en = 0; if (rnd() < .5) floatText(P.x, P.y - 28, 'Exhausted', '#c3c6c6'); return; }
  if (t === 'hoe') {
    let n = 0; for (const [x, y] of toolArea(I.tier)) { if (!inFarm(x, y)) continue; const g = m.tile(x, y); if ((g !== T.GRASS && g !== T.DIRT) || m.soil.has(tIdx(x, y)) || tileBusy(x, y)) continue; m.soil.set(tIdx(x, y), { w: G.rain ? 1 : 0, c: null }); n++; burst(x * 16 + 8, y * 16 + 10, 0, 'dust', 5, 40); } if (n) { sfx('till'); P.en -= cost; addXP('farming', n * 1.2); bump('till', n); } else { sfx('step', null, null, 2); if (!inFarm(tx, ty) && G.map === G.world) hint('You can only till soil on your homestead.'); }
  } else if (t === 'can') {
    if (m.hc && Tide.depth(cx, cy) > .05) { hint('Sea water. Your turnips would never forgive you.'); sfx('no'); return; }
    if (LIQ[m.tile(tx, ty)] || m.near(cx, cy, 16, p => p.act === 'water' && dist(p.x, p.y, P.x, P.y) < 48)) { P.water = canMax(I); sfx('splash'); floatText(P.x, P.y - 26, 'Filled', '#b5e6ee'); return; }
    if (P.water <= 0) { hint('The can is empty. Fill it at the well, pond or river.'); sfx('no'); return; }
    let n = 0; for (const [x, y] of toolArea(I.tier)) { const s = m === G.world && m.soil.get(tIdx(x, y)); for (let i = 0; i < 6; i++) part(x * 16 + rnd() * 16, y * 16 + rnd() * 12, 12, 0, 0, -20, .3, rnd.pick(PAL.water), 1); if (s && !s.w && P.water > 0) { s.w = 1; P.water--; n++; if (s.c) bump('water'); } } sfx('water'); P.en -= cost * .6; if (n) addXP('farming', n * .8); else P.water = Math.max(0, P.water - 1); Bus.emit('inv');
  } else if (t === 'hatchet') {
    const p = m.near(P.x + Math.cos(P.aim) * 15, P.y + Math.sin(P.aim) * 12, 22, p => (p.k === 'tree' || p.k === 'log' || p.k === 'stump' || p.k === 'bush' || p.k === 'weed' || p.k === 'crate') && !p.fall && dist(p.x, p.y, P.x + Math.cos(P.aim) * 14, P.y + Math.sin(P.aim) * 12) < 17); if (p) { P.en -= cost; chop(p, (9 + I.tier * 9) * (1 + P.sk.woodcutting.l * .05)); } else P.en -= cost * .3;
  } else if (t === 'pick') {
    const s = m.soil.get(tIdx(tx, ty)); const p = m.near(P.x + Math.cos(P.aim) * 15, P.y + Math.sin(P.aim) * 12, 24, p => (p.k === 'rock' || p.k === 'crate' || p.placed) && dist(p.x, p.y - 3, P.x + Math.cos(P.aim) * 14, P.y + Math.sin(P.aim) * 12) < 15 + p.r * .5);
    if (p && p.placed) { P.en -= cost; pickUp(p); } else if (p) { P.en -= cost; mine(p, (8 + I.tier * 9) * (1 + P.sk.mining.l * .05)); } else if (s && s.g && m === G.world) { s.g = 0; if (giveItem('cloche') > 0) dropItem(cx, cy, { id: 'cloche', n: 1 }); sfx('clang'); } else if (s && !s.c && m === G.world) { m.soil.delete(tIdx(tx, ty)); sfx('till'); } else { P.en -= cost * .3; sfx('step', null, null, 2); }
  } else if (t === 'rod') startFish(I);
  P.en = Math.max(0, P.en);
}
const canMax = I => 24 + I.tier * 16;
function pickUp(p) { G.map.remove(p); giveItem(p.placed); if (MACH[p.pk]) machSpill(p); else if (p.store) for (const s of p.store) if (s) dropItem(p.x, p.y, s); sfx('crumble'); burst(p.x, p.y, 4, 'wood', 8); }
function chop(p, d) {
  p.shake = .25; p.hp -= d; sfx('chop', p.x, p.y); const bare = p.kind === 'dead' || p.kind === 'char'; if (p.k === 'tree' && !bare) burst(p.x, p.y, 46, G.season === 2 ? 'fire' : G.season === 3 ? 'snow' : 'leaf', 6, 40, { grav: 60, life: 1 }); burst(p.x, p.y, 8, p.k === 'bush' || p.k === 'weed' ? 'leaf' : 'wood', 6, 60);
  if (p.hp > 0) return;
  if (p.k === 'tree') { p.fall = .001; p.fdir = P.x < p.x ? 1 : -1; p.solid = 0; sfx('timber', p.x, p.y); later(.75, () => { G.world && p.map.remove(p); shake(3, p.x, p.y); sfx('slam', p.x, p.y, .5); const n = rnd.int(4, 6) + Math.floor(P.sk.woodcutting.l / 6) + (knack('bram') ? 1 : 0), x = p.x + p.fdir * 34; for (let i = 0; i < n; i++) dropItem(x + (rnd() - .5) * 40, p.y + (rnd() - .5) * 8, { id: 'wood', n: 1 }); if (rnd() < .22) dropItem(x, p.y, { id: 'sapling', n: 1 }); if (p.kind === 'pine' && rnd() < .06) dropItem(x, p.y, { id: 'hardwood', n: 1 }); burst(x, p.y, 4, 'dust', 16, 80); addXP('woodcutting', 14); if (p.map === G.world && !inFarm(p.x >> 4, p.y >> 4)) G.regrow.push({ d: absDay() + 3, k: 'tree', a: [p.kind, p.x, p.y, p.v] }); else G.gone.push([p.x, p.y]); }); }
  else { p.map.remove(p); if (p.k === 'log') { for (let i = 0; i < rnd.int(1, 3); i++) dropItem(p.x, p.y, { id: 'hardwood', n: 1 }); for (let i = 0; i < 3; i++) dropItem(p.x, p.y, { id: 'wood', n: 1 }); addXP('woodcutting', 22); if (p.map === G.world) G.regrow.push({ d: absDay() + 3, k: 'log', a: [p.x, p.y] }); } else smashed(p); }
}
function smashed(p) {
  if (p.k === 'weed') { if (rnd() < .7) dropItem(p.x, p.y, { id: 'fiber', n: 1 }); if (rnd() < .04) dropItem(p.x, p.y, { id: 'seed_' + rnd.pick(seasonSeeds()), n: 1 }); burst(p.x, p.y, 4, 'leaf', 7, 60); }
  if (p.k === 'bush') { dropItem(p.x, p.y, { id: 'fiber', n: rnd.int(1, 3) }); if (rnd() < .35 && G.season < 3) dropItem(p.x, p.y, { id: 'berry', n: rnd.int(1, 2) }); burst(p.x, p.y, 8, 'leaf', 14, 80); }
  if (p.k === 'crate') { sfx('crumble', p.x, p.y); burst(p.x, p.y, 8, 'wood', 14, 90); const f = G.map.floor || 0; dropGold(p.x, p.y, rnd.int(3, 9) + f * 2); if (rnd() < .3) dropItem(p.x, p.y, { id: rnd.pick(['coal', 'bread', 'tonic', 'draught', 'ore_copper', 'torch']), n: 1 }); }
  if (inFarm(p.x >> 4, p.y >> 4)) G.gone.push([p.x, p.y]); else if (p.map === G.world) G.regrow.push({ d: absDay() + 2, k: p.k, a: p.k === 'crate' ? [p.x, p.y, 'crate'] : [p.x, p.y, p.v] });
}
function mine(p, d) {
  if (p.k === 'crate') { p.map.remove(p); return smashed(p); } p.shake = .2; p.hp -= d; sfx('mine', p.x, p.y); burst(p.x, p.y, 8, p.ore === 'ember' ? 'fire' : p.ore === 'moon' ? 'ice' : 'stone', 6, 80); part(p.x, p.y, 9, 0, 0, 60, .2, '#fff', 2); if (p.hp > 0) return;
  p.map.remove(p); sfx('crumble', p.x, p.y); burst(p.x, p.y, 6, 'stone', 16, 90); const l = P.sk.mining.l, more = rnd() < l * .02 ? 1 : 0;
  if (p.ore) { const id = { copper: 'ore_copper', iron: 'ore_iron', moon: 'ore_moon', ember: 'ore_ember', coal: 'coal', gold: 'ore_moon' }[p.ore], two = styled('delve') && rnd() < 1 / 6 ? 2 : 1, n = (rnd.int(1, 2) + p.size + more) * two; if (two > 1) floatText(p.x, p.y - 20, 'Twice!', '#ffe27a', 1); if (p.ore === 'gem') for (let i = 0; i < two; i++) dropItem(p.x, p.y, { id: rnd.pick(['amethyst', 'amethyst', 'sapphire', 'ruby']), n: 1 }); else for (let i = 0; i < n; i++) dropItem(p.x, p.y, { id, n: 1 }); addXP('mining', { copper: 12, coal: 10, iron: 20, moon: 38, ember: 70, gem: 30 }[p.ore] || 12); } else { for (let i = 0; i < 1 + p.size + more; i++) dropItem(p.x, p.y, { id: 'stone', n: 1 }); if (rnd() < .08) dropItem(p.x, p.y, { id: 'coal', n: 1 }); addXP('mining', 5 + p.size * 2); }
  if (p.map.ladderRock === p) revealLadder(p.x, p.y); Net.broke(p); if (p.map === G.world) inFarm(p.x >> 4, p.y >> 4) ? G.gone.push([p.x, p.y]) : G.regrow.push({ d: absDay() + 3, k: 'rock', a: [p.x, p.y, p.size, p.ore, p.pal] });
}
function plantSeed(s) {
  const I = IT(s), C = CROPS[I.crop], [x, y] = targetTile(), t = G.map === G.world && G.map.soil.get(tIdx(x, y)); if (!t) { hint('Seeds need tilled soil. Use the hoe first.'); return; } if (t.c) return;
  if (!C.s.includes(SEASONS[G.season]) && !t.g && !snowKept(x, y)) { hint(`${C.name} won't grow in ${SEASONS[G.season]}.`); sfx('no'); return; }
  t.c = { id: I.crop, a: 0 }; useSlot(P.hot); sfx('plant'); burst(x * 16 + 8, y * 16 + 10, 0, 'dust', 4, 30); bump('plant'); addXP('farming', 1.5);
}
const cropReady = c => c.a >= CROPS[c.id].days;
const cropStage = c => cropReady(c) ? 4 : Math.min(3, Math.floor(c.a / CROPS[c.id].days * 4));
function harvestAt(x, y) {
  const s = G.map === G.world && G.map.soil.get(tIdx(x, y)); if (!s || !s.c || !cropReady(s.c)) return false; const id = s.c.id, C = CROPS[id], l = P.sk.farming.l, q = rnd() < .02 + l * .008 + (s.f === 'fert' ? .16 : 0) ? 2 : rnd() < .06 + l * .014 + (s.f === 'fert' ? .3 : 0) ? 1 : 0;
  const n = (id === 'barley' || id === 'pea' ? rnd.int(1, 3) : 1 + (rnd() < .08 + (P.gather || 0) ? 1 : 0)) * (styled('harvest') && rnd() < 1 / 12 ? 2 : 1); if (giveItem(id, n, { q }) >= n) { hint('Your bag is full.'); return true; }
  if (C.re) s.c.a = C.days - C.re; else { s.c = null; s.f = null; } sfx('harvest'); burst(x * 16 + 8, y * 16 + 10, 6, 'leaf', 9, 60); if (q) burst(x * 16 + 8, y * 16 + 6, 10, q > 1 ? 'gold' : 'ice', 10, 50); P.bob = .25; addXP('farming', 6 + C.val * .1); G.stats.harvest += n; bump('harvest', n); if (C.magic || C.val > 100) { G.today.crop = id; } return true;
}
const seasonSeeds = () => Object.keys(CROPS).filter(k => !CROPS[k].magic && CROPS[k].s.includes(SEASONS[G.season]));
function placeItem(s) {
  const I = IT(s), [x, y] = targetTile(), k = I.place, wx = x * 16 + 8, wy = y * 16 + 13;
  if (k === 'bomb') { if (G.map.home) { hint('Not indoors. You live here.'); sfx('no'); return; } useSlot(P.hot); const b = { x: wx, y: wy, t: 1.6 }; G.map.bombs = G.map.bombs || []; G.map.bombs.push(b); sfx('plant'); return; }
  if (!inFarm(x, y)) { hint(G.map.home ? 'Press B to furnish the house. What you carry can go there as well.' : 'Place that on your homestead.'); return; }
  if (k === 'cloche') { const t = G.map.soil.get(tIdx(x, y)); if (!t || t.g) { hint(t ? 'There is one there already.' : 'Set it over tilled soil.'); sfx('no'); return; } t.g = 1; useSlot(P.hot); sfx('clang'); burst(wx, wy, 8, 'ice', 8, 40); return; }
  if (SOLID[G.map.tile(x, y)] || tileBusy(x, y) || (G.map.soil.get(tIdx(x, y)) || {}).c || ((MACH[k] && MACH[k].box || k === 'flinger') && (tileBusy(x - 1, y) || tileBusy(x + 1, y)))) { hint('Something is in the way.'); return; }
  G.map.soil.delete(tIdx(x, y)); addPlaced(k, wx, wy); useSlot(P.hot); sfx('chop'); burst(wx, wy, 2, 'dust', 6, 40);
}
function addPlaced(k, x, y, o = {}) {
  const W = G.world; if (k === 'sapling') { const p = W.add({ id: propId++, k: 'sapling', x, y, age: o.age || 0, spr: () => iconSprite(['sapling']), r: 3, solid: 0, placed: 'sapling', pk: k }); return p; }
  if (MACH[k]) { const M = MACH[k], p = { id: propId++, k: 'placed', pk: k, x, y, solid: 1, placed: k, act: 'work', r: M.r, tall: M.box ? 1 : 0, store: o.store || (M.days ? { d: 0 } : null), over: machOver }; if (M.box) p.box = M.box; p.spr = () => { const st = machState(p); return machSprite(k, st, st === 1 && k !== 'hive' && k !== 'press' ? Math.floor(G.clock * 4 + x) % 4 : 0); }; return W.add(p); }
  const D = { sprinkler: { spr: () => iconSprite(['sprinkler']), r: 4 }, sprinkler2: { spr: () => propSprite('sprinkler2'), r: 7 }, goldturnip: { spr: () => propSprite('goldturnip'), r: 7, light: [0, -20, 34, 'warm'] }, goldgoose: { spr: () => propSprite('goldgoose'), r: 7, light: [0, -20, 34, 'warm'] }, champflag: { spr: () => propSprite('champflag'), r: 4 }, scarecrow: { spr: () => beast('scarecrow', null, 'i', Math.floor(G.clock * 1.4) % 2), r: 5, act: 'crow' }, chest: { spr: () => propSprite('chest'), r: 7, act: 'store', store: o.store || new Array(24).fill(null) }, torch: { anim: torchSpr, r: 3, light: [0, -20, 66, 'fire'] }, fence: { spr: () => fence('h'), r: 6 } }[k] || PLACED[k]();
  return W.add(Object.assign({ id: propId++, k: 'placed', pk: k, x, y, solid: 1, placed: k === 'fence' ? 'fencei' : k }, D));
}

/* ---- calendar ---- */
const absDay = () => (G.year - 1) * SEASON_LEN * 4 + G.season * SEASON_LEN + G.day;
const clockText = () => { const m = Math.floor(G.time / 10) * 10, h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
function setSeason(i) { G.season = i; const s = SEASONS[i]; if (G.world.season !== s) { G.world.season = s; G.world.chunks.clear(); Bus.emit('season'); } }
function newDay(pass) {
  const rep = { items: [], total: 0, day: `${cap1(SEASONS[G.season])} ${G.day}`, pass }; const M = {};
  for (const s of G.ship) { const v = itemVal(s) * s.n; rep.total += v; const k = itemName(s); (M[k] = M[k] || { s, n: 0, v: 0 }).n += s.n; M[k].v += v; } rep.items = Object.values(M).sort((a, b) => b.v - a.v); G.ship = []; if (rep.total) gold(rep.total); addXP('farming', rep.items.reduce((a, i) => a + (ITEMS[i.s.id].type === 'crop' ? i.v * .02 : 0), 0));
  G.day++; if (G.day > SEASON_LEN) { G.day = 1; const n = (G.season + 1) % 4; if (!n) G.year++; setSeason(n); rep.season = SEASONS[n]; chat('sys', `${cap1(SEASONS[n])} has come to the valley.`); }
  G.time = 6 * 60; const W = G.world, sea = SEASONS[G.season], wasRain = G.rain; const roll = () => rnd() < (G.season === 3 ? .3 : .22) ? 1 : 0; G.rain = absDay() > 2 && !!(G.stats.sky ?? roll()); G.stats.sky = G.day === FAIRDAY - 1 ? 0 : roll(); rep.grown = 0; rep.died = 0;
  for (const p of W.props) { const n = p.pk === 'sprinkler' ? 1 : p.pk === 'sprinkler2' ? 2 : 0; if (n) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const s = W.soil.get(((p.y - 5 >> 4) + j) * W.w + (p.x >> 4) + i); if (s) s.sp = 1; } }
  for (const [i, s] of W.soil) {
    if (s.c) { const C = CROPS[s.c.id]; if (!C.s.includes(sea) && !s.g && !snowKept(i % W.w, i / W.w | 0)) { s.c = null; rep.died++; } else if (s.w && !cropReady(s.c)) { s.c.a += (s.f === 'speedfert' ? 1.34 : 1) * (knack('marta') && rnd() < .1 ? 2 : 1); if (cropReady(s.c)) rep.grown++; } } s.w = G.rain && G.season < 3 || s.sp ? 1 : 0; s.sp = 0; if (!s.c && !s.f && !s.g && rnd() < .1) W.soil.delete(i);
  }
  const ab = absDay(); G.regrow = G.regrow.filter(q => { if (q.d > ab || dist(q.a[0] === +q.a[0] ? q.a[0] : q.a[1], q.a[1], P.x, P.y) < 0) return true; if (onLists((q.k === 'tree' ? q.a[1] : q.a[0]) / 16, (q.k === 'tree' ? q.a[2] : q.a[1]) / 16)) return false; if (q.k === 'tree') addTree(W, ...q.a); else if (q.k === 'rock') addRock(W, ...q.a); else if (q.k === 'weed') addWeed(W, ...q.a); else if (q.k === 'bush') addBush(W, ...q.a); else if (q.k === 'log') W.add({ id: propId++, k: 'log', x: q.a[0], y: q.a[1], spr: logSpr, r: 9, solid: 1, hp: 60 }); else if (q.k === 'crate') deco(W, 'crate', q.a[0] / 16, q.a[1] / 16, { r: 7, hp: 14, k: 'crate', loot: 1 }); return false; });
  for (const p of W.props.slice()) if (p.pk === 'sapling' && ++p.age >= 4) { W.remove(p); addTree(W, 'oak', p.x, p.y, rnd.int(0, 11)); }
  rep.eggs = 0; for (const a of G.animals) { a.days = (a.days || 0) + 1; if (a.fed || G.season < 3) { if (a.days >= ANIMALS[a.k].days) { a.ready = 1; rep.eggs++; } } a.pet = 0; } spawnForage(); P.gift = {}; G.today = {}; homeNight(rep); recalc(); P.hp = P.maxHp; P.en = pass ? P.maxEn * .5 : P.maxEn; P.water = 24 + (P.inv.filter(s => s && ITEMS[s.id].tool === 'can').reduce((a, s) => Math.max(a, ITEMS[s.id].tier), 0)) * 16; for (const s of W.spawns) if (!s.boss) s.timer = 0; refreshAnimals(); goodsDay(rep); listsMorning(rep); petDay(rep); dressSquare(); sceneNights(); fairMorning(); fairPost(); postDay(rep); recalc(); saveGame(1); return rep;
}
function spawnForage() {
  const W = G.world; for (const p of W.props.filter(p => p.k === 'forage')) W.remove(p); const sea = G.season, tries = 900; let n = 0;
  for (let i = 0; i < tries && n < 70; i++) { const x = rnd.range(80, W.w * 16 - 80), y = rnd.range(80, 185 * 16), t = W.tile(x >> 4, y >> 4), r = W.region(x, y); if (W.hits(x, y, 6) || W.near(x, y, 14, () => true) || r === 'town' || onLists(x >> 4, y >> 4)) continue; let k = null, it = null; if (t === T.FOREST) [k, it] = rnd() < .5 ? ['mush', 'mush'] : rnd() < .5 ? ['berry', 'berry'] : ['herb', 'herb']; else if (t === T.GRASS && sea < 3) [k, it] = rnd() < .5 ? ['berry', 'berry'] : ['herb', 'herb']; else if (t === T.SAND) [k, it] = ['shell', 'shell']; else if (t === T.MUD) [k, it] = ['herb', 'herb']; else if (t === T.SNOW) [k, it] = ['frost', 'frostcap']; else if (t === T.DGRASS && rnd() < .25) [k, it] = ['moon', 'moonpetal']; else if (t === T.ASH && rnd() < .2) [k, it] = ['ember', 'emberroot']; if (k) { addForage(W, x, y, k, it); n++; } }
}
function sleep(pass) { if (G.sleeping) return; G.sleeping = 1; P.horse = 0; fadeTo(() => { wakeHome(); if (pass) { const l = Math.min(P.gold, Math.round(P.gold * .08)); P.gold -= l; } const r = newDay(pass); G.sleeping = 0; UI.summary(r); }); }

/* ---- quests ---- */
const questReady = id => QUESTS[id].goal.every((g, i) => goalNow(id, i) >= g[2]);
const questAvail = npc => Object.keys(QUESTS).filter(k => QUESTS[k].by === npc && !P.done[k] && !P.quests[k] && (!QUESTS[k].after || P.done[QUESTS[k].after]) && (QUESTS[k].lvl || 0) <= P.lvl && (!QUESTS[k].when || QUESTS[k].when()));
function startQuest(id) { P.quests[id] = { p: QUESTS[id].goal.map(() => 0) }; sfx('quest'); toast(QUESTS[id].name, ['scroll'], 'New quest'); questTick(id); }
function questTick(id) { Bus.emit('quest'); if (questReady(id) && !P.quests[id].told) { P.quests[id].told = 1; sfx('quest'); toast(QUESTS[id].name, ['scroll'], QUESTS[id].by === 'board' ? 'Claim it at the notice board' : 'Return to ' + NPCS[QUESTS[id].by].name.split(' ').pop()); } }
function finishQuest(id) {
  const q = QUESTS[id]; for (const g of q.goal) if (g[0] === 'have') takeItem(g[1], g[2]); delete P.quests[id]; P.done[id] = 1; const r = q.rew; if (r.gold) gold(Math.round(r.gold * (q.order && knack('rosamund') ? 1.1 : 1)), P.x, P.y); if (r.wep) { const w = myArm() + r.wep[0], o = gearSlot(w, r.wep[1]); o.up = r.wep[2]; if (giveItem(w, 1, o) > 0) dropItem(P.x, P.y, o); } if (r.uniq) { const o = gearSlot(r.uniq[0] + foeTier(), r.uniq[1]); if (giveItem(o.id, 1, o) > 0) dropItem(P.x, P.y, o); later(.6, () => { sfx('chest'); bannerText(ITEMS[o.id].name, 'A unique weapon'); }); } for (const [k, n] of r.animals || []) { for (let i = 0; i < n; i++) if (G.animals.filter(a => a.k === k).length < ANIMALS[k].max) G.animals.push({ k, days: 0, fed: 1 }); refreshAnimals(); } for (const [i, n] of r.items || []) if (giveItem(i, n) > 0) dropItem(P.x, P.y, { id: i, n }); for (const k of Object.keys(r.xp || {})) addXP(k === 'arms' ? FAM[myArm()].skill : k, r.xp[k]); if (q.order) bump('order'); P.fr[q.by] = Math.min(100, (P.fr[q.by] || 0) + 12); sfx('level'); burst(P.x, P.y, 14, 'gold', 24, 90, { up: 120 }); chat('sys', `Quest complete: ${q.name}.`); Bus.emit('quest'); saveGame(1);
}
function onKill(m) { wagered('kill'); for (const id of Object.keys(P.quests)) QUESTS[id].goal.forEach((g, i) => { if ((g[0] === 'kill' || g[0] === 'boss') && g[1] === m.type && P.quests[id].p[i] < g[2]) { P.quests[id].p[i]++; questTick(id); } }); }
function giveGift(npc) {
  const s = held(), N = NPCS[npc]; if (!s || !['crop', 'food', 'mat', 'fish', 'weapon'].includes(ITEMS[s.id].type)) return 'Hold something you grew, cooked or found, then offer it.'; if (P.gift[npc]) return 'You already gave them something today.'; const lv = N.loves.includes(s.id) ? 3 : N.likes.includes(s.id) ? 2 : ITEMS[s.id].val < 10 ? 0 : 1; P.gift[npc] = 1; const nm = itemName(s).toLowerCase(); useSlot(P.hot); recalc(); P.fr[npc] = Math.min(100, (P.fr[npc] || 0) + [1, 4, 9, 18][lv] * (1 + (s.q || 0) * .25) * (styled('friends') ? 1.34 : 1)); const a = G.map.actors.find(a => a.npc === npc); if (a) { burst(a.x, a.y, 26, lv > 1 ? 'purple' : 'heal', 8 + lv * 5, 40, { grav: -40 }); a.emo = [lv > 1 ? 'heart' : 'note', 2]; } sfx(lv > 1 ? 'chest' : 'pick'); UI.pleased = [3, 0, 1, 1][lv]; return [`"A ${nm}. How... thoughtful."`, `"A ${nm}? That's kind of you."`, `"Oh, I like these! Thank you."`, `"A ${nm}! How did you know? This is my favourite thing in the world!"`][lv];
}
const hearts = k => Math.floor((P.fr[k] || 0) / 10);

/* ---- crafting ---- */
const canCraft = r => P.sk[r.sk].l >= r.lvl && Object.keys(r.need).every(k => countItem(k) >= r.need[k]);
function craft(r) {
  if (!canCraft(r)) { sfx('no'); return false; } for (const k of Object.keys(r.need)) takeItem(k, r.need[k]); const I = ITEMS[r.out]; let o = {}; if (I.type === 'weapon' || (I.type === 'armor')) { const l = P.sk.smithing.l - r.lvl; const q = rnd() < .02 + l * .015 ? 3 : rnd() < .1 + l * .03 ? 2 : rnd() < .35 + l * .04 ? 1 : 0; o = gearSlot(r.out, q); }
  if (giveItem(r.out, r.n || 1, o) > 0) dropItem(P.x, P.y, Object.assign({ id: r.out, n: r.n || 1 }, o)); addXP(r.sk, 8 + r.lvl * 5 + (I.type === 'weapon' ? 20 + I.tier * 30 : 0)); sfx(r.at === 'forge' ? 'anvil' : r.at === 'cook' ? 'fire' : 'chop'); burst(P.x, P.y, 14, r.at === 'forge' ? 'spark' : 'dust', 12, 80); bump('craft'); if (r.at === 'cook') bump('cook', r.n || 1); return true;
}
const upCost = s => { const I = IT(s), u = s.up || 0; return { gold: Math.round((40 + I.val * .35) * (u + 1) * (knack('odo') ? .8 : 1)), bar: BARS[I.tier], n: 1 + Math.floor(u / 2) }; };
function upgrade(s) { const c = upCost(s); if ((s.up || 0) >= 5 || P.gold < c.gold || countItem(c.bar) < c.n) { sfx('no'); return false; } gold(-c.gold); takeItem(c.bar, c.n); s.up = (s.up || 0) + 1; sfx('anvil'); burst(P.x, P.y, 14, 'spark', 26, 110); addXP('smithing', 20 + ITEMS[s.id].tier * 20); recalc(); Bus.emit('inv'); return true; }

/* ---- interaction ---- */
/* the ripe crop in reach: the one you point at, else the closest */
function ripeNear() {
  const m = G.world, ok = (x, y) => { const s = m.soil.get(tIdx(x, y)); return s && s.c && cropReady(s.c); }, t = targetTile(); if (ok(t[0], t[1])) return t; const cx = P.x >> 4, cy = P.y - 3 >> 4; let b = null, bd = 25;
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (ok(x, y)) { const d = dist(x * 16 + 8, y * 16 + 8, P.x, P.y - 3); if (d < bd) { bd = d; b = [x, y]; } } return b;
}
function interactTarget() {
  const m = G.map, tx = P.x + Math.cos(P.aim) * 12, ty = P.y + Math.sin(P.aim) * 10; let best = null, bd = 1e9; const tryIt = (o, d, k) => { if (d < bd) { bd = d; best = { k, o }; } };
  for (const a of m.actors) { if (a === P || a.dead) continue; if (a.kind === 'npc' || a.kind === 'bot' || a.kind === 'animal' || a.kind === 'peer') { const d = dist(a.x, a.y, P.x, P.y); if (d < 34) tryIt(a, d - (a.kind === 'npc' ? 14 : a.kind === 'animal' ? 4 : 0), a.kind); } }
  m.near(P.x, P.y, 60, p => { if (!p.act || (ACTS[p.act] && ACTS[p.act].when && !ACTS[p.act].when(p))) return; const d = p.box ? Math.hypot(Math.max(p.bb[0] - P.x, 0, P.x - p.bb[2]), Math.max(p.bb[1] - P.y, 0, P.y - p.bb[3])) + 4 : dist(p.x, p.y, P.x, P.y) - p.r; if (d < (p.reach || 22)) tryIt(p, d + (p.act === 'pick' ? -10 : 0), 'prop'); });
  if (m === G.world) { const c = ripeNear(); if (c) tryIt(c, -20, 'crop'); }
  if (!best && G.bout && loafReady()) return { k: 'loaf', o: {} }; const pt = petNear(); if (pt && (!best || !pt.party && !pt.ghost && dist(pt.x, pt.y, P.x, P.y) + (pt.stray ? -14 : 2) < bd)) return { k: 'pet', o: pt };
  return best;
}
const ACTNAME = { sleep: 'Sleep', bin: 'Shipping crate', mine: 'Enter the Old Delve', mineup: 'Climb up', minedown: 'Climb down', way: 'Waystone', board: 'Notice board', water: 'Water', forge: 'Forge', cook: 'Cook', store: 'Open chest', loot: 'Open', pick: 'Pick' };
function interact(second) {
  if (P.dead || G.fish) return; const t = interactTarget(); if (!t || second && t.k === 'loaf') return false; const o = t.o; if (t.k === 'loaf') return throwLoaf(); if (t.k === 'pet') return second && P.wep ? false : petMeet(o);
  if (t.k === 'crop') return harvestAt(o[0], o[1]);
  if (t.k === 'npc') { o.aim = Math.atan2(P.y - o.y, P.x - o.x); UI.talk(o.npc); return true; } if (t.k === 'bot') { UI.botTalk(o); return true; } if (t.k === 'peer') { UI.peerTalk && UI.peerTalk(o); return true; }
  if (t.k === 'animal') { const A = ANIMALS[o.type]; if (o.src && o.src.ready) { o.src.ready = 0; o.src.days = 0; giveItem(A.gives, 1, { q: rnd() < (o.src.love || 0) * .01 ? 1 : 0 }); sfx('harvest'); addXP('farming', 12); } if (o.src && !o.src.pet) { o.src.pet = 1; o.src.love = Math.min(50, (o.src.love || 0) + 5); o.emo = ['heart', 1.6]; } sfx({ chicken: 'cluck', cow: 'moo', sheep: 'baa' }[o.type]); return true; }
  switch (o.act) {
    case 'pick': if (giveItem(o.it, 1) === 0) { G.map.remove(o); sfx('pick'); addXP('farming', 4); burst(o.x, o.y, 6, 'leaf', 6, 40); P.bob = .25; } else hint('Your bag is full.'); break;
    case 'sleep': UI.ask('Turn in for the night?', G.time < 18 * 60 ? 'It is only ' + clockText() + '. Sleeping skips to tomorrow morning.' : 'Your crops grow overnight if they were watered.', [['Sleep until morning', () => sleep()], ['Not yet', null]]); break;
    case 'bin': UI.open('ship'); break; case 'forge': UI.open('craft', 'forge'); break; case 'cook': UI.open('craft', 'cook'); break; case 'store': UI.open('store', o); break;
    case 'board': UI.board(); break; case 'way': { const w = o.way; if (!P.ways) P.ways = { town: 1 }; if (!P.ways[w]) { P.ways[w] = 1; sfx('quest'); toast(WAYSTONES.find(z => z[0] === w)[1], ['shard', 'ice'], 'Waystone awakened'); } UI.ways(w); break; }
    case 'mine': UI.mine(); break; case 'mineup': fadeTo(() => { enterWorld(POI.mine[0] * 16, POI.mine[1] * 16 + 14); }); break; case 'minedown': fadeTo(() => enterMine(G.map.floor + 1)); break;
    case 'water': { const s = P.inv.find(s => s && ITEMS[s.id].tool === 'can'); if (s) { P.water = canMax(ITEMS[s.id]); sfx('splash'); floatText(P.x, P.y - 26, 'Can filled', '#b5e6ee'); Bus.emit('inv'); } break; }
    case 'loot': { G.map.remove(o); const c = deco(G.map, 'chestOpen', o.x / 16, o.y / 16, { r: 8 }); sfx('chest'); burst(o.x, o.y, 12, 'gold', 26, 90, { up: 130 }); dropGold(o.x, o.y + 8, rnd.int(20, 50) * (1 + (G.map.floor || 1) * .3)); const s = rollGear(o.tier || 0, .8); dropItem(o.x, o.y + 8, s); if (rnd() < .6) dropItem(o.x, o.y + 8, { id: rnd.pick(['tonic', 'draught', 'bomb', 'amethyst']), n: rnd.int(1, 3) }); break; }
    default: if (ACTS[o.act]) ACTS[o.act].fn(o);
  } return true;
}
function dropGold(x, y, n) { n = Math.round(n); const k = Math.min(6, 1 + Math.floor(n / 12)); for (let i = 0; i < k; i++) { const a = rnd() * TAU; G.map.drops.push({ x, y, z: 6, vx: Math.cos(a) * 60, vy: Math.sin(a) * 45, vz: 130, gold: Math.max(1, Math.round(n / k)), t: 0 }); } }

/* ---- maps ---- */
const PLACED = {};
function fadeTo(fn) { if (G.fadeDir) return; G.fadeDir = 1; G.fadeFn = fn; }
function leaveMap() { if (P.sit) standUp(1); for (const a of [P, ...P.party]) a.dp = 0; if (G.map) { G.map.actors = G.map.actors.filter(a => a !== P && !(a.party)); G.map.projs.length = 0; } G.zones.length = 0; FX.p.length = 0; }
function enterWorld(x, y) { const pt = P.party; leaveMap(); G.map = G.world; P.x = x; P.y = y; P.fly = 0; G.map.actors.push(P); for (const b of pt) { b.x = x + rnd.range(-14, 14); b.y = y + rnd.range(4, 14); if (!G.map.actors.includes(b)) G.map.actors.push(b); b.path = null; } G.cam.x = x; G.cam.y = y; Bus.emit('map'); }
function enterMine(f) {
  const pt = P.party; leaveMap(); P.horse = 0; const sd = Net.floorSeed(f), m = genMine(f, sd ?? (G.seed + absDay() * 31)); m.seed = sd ?? (G.seed + absDay() * 31); m.own = sd == null; m.rocks = m.props.filter(p => p.k === 'rock' || p.k === 'ore' || p.k === 'crate'); G.map = m; G.maxFloor = Math.max(G.maxFloor, f); questNudge(); P.x = m.start[0]; P.y = m.start[1]; m.actors.push(P); for (const b of pt) { b.x = P.x + rnd.range(-10, 10); b.y = P.y + rnd.range(-4, 6); b.path = null; m.actors.push(b); }
  if (m.own) for (const [t, x, y] of m.mobs) { const a = spawnMob(t, x, y, m); const l = Math.max(a.lvl, Math.round(f * .95 + 1)); if (!MOBS[t].boss && l !== a.lvl) setMobLevel(a, l); a.home = [x, y]; } G.cam.x = P.x; G.cam.y = P.y; bannerText('Floor ' + f, f % 10 === 0 ? 'Something waits in the dark' : f > 20 ? 'The Ember Deeps' : f > 10 ? 'The Rime Galleries' : 'The Old Delve'); Bus.emit('map');
}
function revealLadder(x, y) { if (G.map.ladder) return; G.map.ladder = deco(G.map, 'ladder', x / 16, y / 16, { r: 6, solid: 0, act: 'minedown', light: [0, -6, 40, 'warm'] }); sfx('quest'); hint('A ladder down!'); burst(x, y, 4, 'dust', 20, 80); }
function refreshAnimals() { const W = G.world; W.actors = W.actors.filter(a => a.kind !== 'animal'); G.animals.forEach((a, i) => { const h = a.k === 'chicken' ? [49, 104] : [57, 105]; W.actors.push({ kind: 'animal', type: a.k, src: a, x: (h[0] + (i % 4) * 1.6 - 2) * 16, y: (h[1] + 1.6 + (i % 3)) * 16, r: 4, spd: 16, home: [h[0] * 16, h[1] * 16 + 30], t: rnd() * 3, vx: 0, vy: 0, kx: 0, ky: 0, team: 2, walk: 0, hp: 1, st: {} }); }); }
function applyBuilds() { const W = G.world; for (const p of W.props.filter(p => p.bld)) W.remove(p); if (G.builds.coop) addHouse(W, 'coop', 48, 103, { bld: 1 }); if (G.builds.barn) addHouse(W, 'barn', 56, 103.6, { bld: 1 }); if (G.builds.house2 && W.farmhouse.key !== 'farm2') { W.remove(W.farmhouse); W.farmhouse = addHouse(W, 'farm2', FARM.house[0], FARM.house[1], { act: 'home' }); } const cl = (x0, y0, x1, y1) => { for (const p of W.props.slice()) if (['tree', 'rock', 'weed', 'log', 'bush'].includes(p.k) && p.x > x0 * 16 && p.x < x1 * 16 && p.y > y0 * 16 && p.y < y1 * 16) { W.remove(p); G.gone.push([p.x, p.y]); } }; if (G.builds.coop) cl(45, 99, 52, 108); if (G.builds.barn) cl(52, 99, 60, 108); }

/* ---- timers ---- */
const timers = []; function later(t, fn) { timers.push({ t, fn }); }
function tickTimers(dt) { for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }

/* ---- fishing ---- */
function startFish(I) {
  const m = G.map; let hit = null; for (let d = 30; d < 92; d += 8) { const x = P.x + Math.cos(P.aim) * d, y = P.y + Math.sin(P.aim) * d; if ((m.hc ? Tide.depth(x, y) > .3 : LIQ[m.tile(x >> 4, y >> 4)]) && m.tile(x >> 4, y >> 4) !== T.LAVA) { hit = [x, y]; if (d > 50) break; } } sfx('swing');
  if (!hit) { hint('Face open water and cast again.'); return; } const r = m.floor ? 'cave' : m.isle || hit[1] > 172 * 16 ? 'sea' : m.region(hit[0], hit[1]) === 'swamp' ? 'swamp' : 'river'; G.fish = { s: 'wait', x: hit[0], y: hit[1], t: rnd.range(1.6, 5) / (1 + I.tier * .2) * (knack('tobin') ? .65 : 1) * (whaleNear() ? .5 : 1), water: r, tier: I.tier, cast: 0 }; P.en -= 2; later(.25, () => sfx('splash'));
}
function hookFish() {
  const f = G.fish; if (!f) return; if (f.s === 'wait') { G.fish = null; sfx('reel'); return; } if (f.s !== 'bite') return; const l = P.sk.fishing.l + buffSum('fish') + f.tier + (whaleNear() ? 3 : 0); const pool = Object.values(ITEMS).filter(i => i.type === 'fish' && (i.water === f.water || i.water === 'any') && i.fishLvl <= l + 2); f.item = rnd.weighted(pool, i => i.id === 'goldcarp' ? .04 + l * .004 : 1 + i.fishLvl * .1 + (i.id === 'minnow' ? .3 : 0)); f.s = 'reel'; f.dif = clamp(.35 + f.item.fishLvl * .075 - l * .03, .22, 1.25); f.w = clamp((.27 + l * .012) * (styled('fish') ? 1.12 : 1), .2, .55); f.pos = .3; f.v = 0; f.fp = .5; f.ft = .5; f.prog = .35; f.tm = 0; sfx('bite');
}
function updateFish(dt) {
  const f = G.fish; if (!f) return; f.cast = Math.min(1, f.cast + dt * 4); if (P.vx || P.vy) if (f.s === 'wait') { G.fish = null; return; }
  if (f.s === 'wait') { f.t -= dt; if (f.t <= 0) { f.s = 'bite'; f.t = 1; sfx('bite'); burst(f.x, f.y, 2, 'water', 10, 50); floatText(P.x, P.y - 32, '!', '#ffe27a', 2, { vy: -10 }); } }
  else if (f.s === 'bite') { f.t -= dt; if (rnd() < .3) part(f.x + rnd.range(-4, 4), f.y, 1, 0, 0, 40, .3, '#e6f6ff', 1); if (f.t <= 0) { f.s = 'wait'; f.t = rnd.range(1.5, 4); } }
  else { f.v += (Input.use ? 2.6 : -2.2) * dt; f.v *= 1 - 1.6 * dt; f.pos += f.v * dt; if (f.pos < 0) { f.pos = 0; f.v *= -.4; } if (f.pos > 1 - f.w) { f.pos = 1 - f.w; f.v *= -.4; } f.tm -= dt; if (f.tm <= 0) { f.ft = rnd(); f.tm = rnd.range(.4, 1.5) / f.dif; } f.fp += clamp(f.ft - f.fp, -1, 1) * dt * 1.7 * f.dif; const on = f.fp >= f.pos - .02 && f.fp <= f.pos + f.w + .02; f.on = on; f.prog += (on ? .27 : -.2 - f.dif * .08) * dt; if (on && rnd() < .2) sfx('reel'); if (rnd() < .2) part(f.x + rnd.range(-5, 5), f.y, 1, rnd.range(-20, 20), 0, 50, .35, '#e6f6ff', 1); if (f.prog >= 1) fishIn(f); else if (f.prog <= 0) { if (petCaught(f)) return fishIn(f); hint('It got away.'); sfx('no'); G.fish = null; G.fishCd = .4; } }
}
function fishIn(f) { G.fish = null; G.fishCd = .4; addXP('fishing', 10 + f.item.fishLvl * 7); burst(f.x, f.y, 2, 'water', 16, 80); sfx('splash'); if (petThief(f.item)) return; const cm = landFish(f.item); sfx('harvest'); G.stats.fish++; bump('fish'); P.show = { ic: f.item, t: 1.3 }; floatText(P.x, P.y - 46, cm + ' cm', '#ffe27a', 1); petTwin(f.item); }
