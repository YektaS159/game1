/* Contact-sheet layouts used by tools/sheet.js */
const SHEETS = {
  grid(cv, s, items, W = 400, pad = 4, bg = '#5f9450') {
    let x = pad, y = pad, h = 0; const pos = [];
    for (const c of items) { if (c === '\n' || x + c.width + pad > W) { x = pad; y += h + pad; h = 0; if (c === '\n') continue; } pos.push([c, x, y]); x += c.width + pad; h = Math.max(h, c.height); }
    cv.width = W; cv.height = y + h + pad; cv.style.width = W * s + 'px'; cv.style.height = cv.height * s + 'px';
    const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); for (const [c, X, Y] of pos) g.drawImage(c, X, Y);
  },
  people(cv, s) {
    const looks = [
      { skinR: R.skinA, hair: 'short', hairR: R.brown, top: 'tunic', topR: R.blue, legR: R.brown },
      { skinR: R.skinB, hair: 'long', hairR: R.black, top: 'dress', topR: R.red, apron: 1 },
      { skinR: R.skinD, hair: 'bald', beard: 'big', beardR: R.orange, top: 'leather', topR: R.leather, helm: 'none', apron: 1, apronR: R.darkwood },
      { skinR: R.skinA, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, helm: 'great', helmR: R.steel, tabR: R.red, tab2R: R.cream, capeR: R.red },
      { skinR: R.skinC, hair: 'pony', hairR: R.orange, top: 'tunic', topR: R.green, helm: 'hood', helmR: R.green, capeR: R.green, quiver: 1 },
      { skinR: R.skinA, top: 'mail', topR: R.iron, helm: 'nasal', beard: 'big', tabR: R.blue },
      { race: 'skeleton', top: 'rags', topR: R.night, helm: 'none' },
      { race: 'goblin', skinR: R.goblin, top: 'leather', topR: R.leather, helm: 'none' },
      { skinR: R.skinB, hair: 'curly', hairR: R.black, top: 'tunic', topR: R.yellow, helm: 'straw' },
      { skinR: R.skinD, top: 'robe', topR: R.purple, helm: 'wizard', beard: 'big', beardR: R.white },
      { skinR: R.skinC, top: 'leather', topR: R.black, helm: 'horned', beard: 'big', capeR: R.grey },
      { skinR: R.skinA, top: 'robe', topR: R.brown, helm: 'tonsure' },
      { skinR: R.skinA, hair: 'bun', hairR: R.yellow, top: 'dress', topR: R.teal, apron: 1 },
      { top: 'plate', topR: R.black, legR: R.black, bootR: R.black, helm: 'plume', helmR: R.black, eyeGlow: R.red[4], capeR: R.crimson, k: 1.7 }
    ]; const it = [];
    for (const l of looks) { for (const v of [0, 1, 2]) for (const f of v === 1 ? [0, 2, 3, 4, 5, 6, 7] : [0, 3, 6]) it.push(body(l, v, f, 2)); it.push('\n'); }
    this.grid(cv, s, it, 540, 2);
  },
  held(cv, s) {
    const it = [];
    for (const t of Object.keys(HELD)) { for (const a of [0, -.78, -1.57, .4, 2.4]) it.push(heldSprite({ type: t, m: 'steel', g: 'gold', gem: 'ice', pull: t === 'bow' ? 2 : 0 }, a)); }
    this.grid(cv, s, it, 900, 0);
  },
  beasts(cv, s) {
    const it = [];
    for (const k of Object.keys(BEASTS)) { if (k === 'dragon') it.push('\n'); it.push(beast(k, null, 'i', 0), beast(k, null, 'w', 1), beast(k, null, 'a', 0), beast(k, null, 'a', 1)); }
    this.grid(cv, s, it, 720, 2);
  }
};
SHEETS.trees = function (cv, s) {
  const it = []; for (const z of SEASONS) { for (let v = 0; v < 4; v++) it.push(treeOak(z, v)); it.push(bush(z, 0), bush(z, 1), weed(0, z), weed(1, z)); it.push('\n'); }
  for (let v = 0; v < 2; v++) it.push(treePine(v, false), treePine(v, true), treePine(v, 'char'), treeDead(v), treeDead(v, 'char'), treeDead(v, 'bog'), treeWillow(v)); it.push('\n', stump(), logSpr(), mushroom(0, 'red'), mushroom(1, 'purple'));
  for (let z = 0; z < 3; z++) for (const o of [null, 'copper', 'moon', 'ember']) it.push(rock(z, 'stone', z, o)); for (const k of Object.keys(FORAGE_ART)) it.push(forage(k));
  this.grid(cv, s, it, 560, 3);
};
SHEETS.crops = function (cv, s) { const it = []; for (const k of Object.keys(CROP_ART)) if (k !== 'leafy') { for (let i = 0; i < 5; i++) it.push(cropSprite(k, i)); it.push(iconSprite(['seed', k]), iconSprite(['crop', k])); } this.grid(cv, s, it, 420, 2, '#6d4530'); };
SHEETS.houses = function (cv, s) { const it = []; for (const k of Object.keys(HOUSES)) it.push(houseSprite(k)); it.push(houseSprite('tavern', true), chapel(), keep(), windmillSail(3)); this.grid(cv, s, it, 620, 3); };
SHEETS.props = function (cv, s) { const it = []; for (const k of Object.keys(PROP)) it.push(propSprite(k)); for (let i = 0; i < 4; i++) it.push(campfire(i), torchSpr(i)); it.push(fence('h'), fence('v')); this.grid(cv, s, it, 620, 3); };
SHEETS.icons = function (cv, s) {
  const it = []; for (const t of Object.keys(HELD)) it.push(iconSprite(['held', { type: t, m: 'steel', g: 'gold', gem: 'ice' }]));
  for (const m of ['copper', 'iron', 'steel', 'moon', 'ember', 'night']) it.push(iconSprite(['bar', m]), iconSprite(['held', { type: 'sword', m, g: 'gold' }]), iconSprite(['held', { type: 'axe', m, g: 'gold' }]), iconSprite(['chest', { m }]), iconSprite(['boots', { m }]), iconSprite(['helm', { type: 'nasal', m }]), iconSprite(['helm', { type: 'great', m }]));
  for (const k of Object.keys(ICON_ART)) if (!['held', 'seed', 'crop', 'ore', 'bar', 'helm', 'chest', 'boots', 'hat'].includes(k)) it.push(iconSprite([k])); it.push(iconSprite(['ore', 'copper']), iconSprite(['ore', 'moon']), iconSprite(['hat', { type: 'straw' }]));
  this.grid(cv, s, it, 380, 3, '#4a3a34');
};
SHEETS.goods = function (cv, s) {
  const it = []; for (const k of Object.keys(MACH_ART)) { for (const [st, f] of [[0, 0], [1, 0], [1, 1], [1, 2], [2, 0]]) it.push(machSprite(k, st, f)); it.push('\n'); } it.push(propSprite('sprinkler2'), propSprite('goldturnip'), clocheSpr(), bubbleSpr(), '\n');
  for (const k of Object.keys(ITEMS)) if (/^(wine_|jar_|smoked_|honey|cape_|silkcloth|cloth|wheel|seal|cloche|sprinkler2|goldturnip|satchel)/.test(k) || MACH[k]) it.push(iconSprite(ITEMS[k].ic)); this.grid(cv, s, it, 300, 4);
};
SHEETS.goblins = function (cv, s) { const it = []; for (const k of ['goblin', 'goblin2', 'goblin3', 'gobarch', 'gobarch2', 'gobchief']) { const l = Object.assign({}, LOOKS[k]); for (const [v, f] of [[0, 0], [0, 3], [1, 0], [1, 3], [1, 5], [2, 0], [2, 3]]) it.push(body(l, v, f, 2)); it.push('\n'); } this.grid(cv, s, it, 330, 3); };
SHEETS.horse = function (cv, s) { const it = []; for (const o of [null, typeof BARDED !== 'undefined' ? BARDED : null, { key: 'grey', R: R.grey, mane: R.white, cloth: R.blue }, { key: 'bare', bare: 1, R: R.cream, mane: R.thatch }]) { for (const [a, f] of [['i', 0], ['i', 1], ['w', 0], ['w', 1], ['w', 2], ['w', 3]]) it.push(beast('horse', o, a, f)); it.push('\n'); } this.grid(cv, s, it, 510, 3); };
SHEETS.brutes = function (cv, s) {
  const it = []; for (const [k, o] of [['treant', { key: 'boss', k: 1.05, boss: 1, eye: R.red[4] }], ['imp', null], ['cinder', { boss: 1 }]]) { for (const [a, f] of [['i', 0], ['i', 1], ['w', 1], ['w', 3], ['a', 0], ['a', 1]]) it.push(beast(k, o, a, f)); it.push('\n'); }
  for (const g of Object.keys(GULP)) for (const [a, f] of [['i', 0], ['w', 1], ['a', 1]]) it.push(beast('slime', { key: 'g' + g, in: g }, a, f)); it.push('\n'); for (const g of ['bone', 'boot', 'sword']) for (const [a, f] of [['i', 0], ['w', 1], ['a', 1]]) it.push(beast('slime', { key: 'b' + g, in: g, R: R.bog, k: 1.25 }, a, f)); this.grid(cv, s, it, 960, 2);
};
SHEETS.faces = function (cv, s) { const it = []; for (const k of Object.keys(FACES)) { it.push(faceArt(k, null, 0, 0, 0), faceArt(k, null, 0, 1, 0), faceArt(k, null, 1, 0, 0), faceArt(k, null, 1, 1, 0), faceArt(k, null, 2, 0, 0), faceArt(k, null, 3, 0, 0), faceArt(k, null, 0, 0, 1)); it.push('\n'); } this.grid(cv, s, it, 540, 3, '#241c28'); };
SHEETS.facesA = function (cv, s) { this.grid(cv, s, Object.keys(FACES).map(k => faceArt(k, null, 0, 0, 0)), 540, 3, '#241c28'); };
SHEETS.facesB = function (cv, s) { this.grid(cv, s, Object.keys(FACES).map(k => faceArt(k, null, 1, 1, 0)), 540, 3, '#241c28'); };
