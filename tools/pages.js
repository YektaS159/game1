/* The stats page, the bag and the class rules for things. node tools/pages.js [folder for screenshots] */
const { chromium } = require('playwright'); const path = require('path'), inject = require('./auto.js');
const url = 'file://' + path.join(__dirname, '../index.html'), shots = process.argv[2];
let errs = 0, fails = 0; const bad = (what, v) => { fails++; console.log('FAILED', what, v === undefined ? '' : JSON.stringify(v).slice(0, 400)); }, ok = (c, what, v) => { if (!c) bad(what, v); };
const start = (pg, cls, lvl = 1) => pg.evaluate(([cls, lvl]) => { UI.close(); startGame(null, { name: 'Tester', look: heroLook({ skin: 0, hair: 0, hairc: 0, beard: 0, cloth: 1, top: 0, hat: 0 }), cls }); timers.length = 0; UI.close(); P.lvl = lvl; P.pts = 3 * (lvl - 1); recalc(); }, [cls, lvl]);
const slot = i => `#page .grid .slot[data-i="${i}"]`;
const drag = async (pg, from, to) => { await pg.waitForTimeout(400); /* the panel redraws itself a frame after the bag changes */ const a = await pg.locator(from).boundingBox(), b = await pg.locator(to).boundingBox(); await pg.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await pg.mouse.down(); await pg.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await pg.mouse.up(); };
(async () => {
  const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  pg.on('pageerror', e => { errs++; console.log('PAGEERR', e.message); }); pg.on('console', m => { if (m.type() === 'error') { errs++; console.log(m.text().slice(0, 300)); } });
  await pg.goto(url); await pg.waitForTimeout(900); await pg.evaluate(inject);
  for (const cls of ['melee', 'ranged', 'magic']) {
    /* spending and taking back */
    await start(pg, cls, 1); await pg.evaluate(() => UI.open('skills'));
    ok(await pg.locator('#page [data-sp]').count() === 0, cls + ': a + with no points');
    ok(await pg.locator('#page .strow').count() === await pg.evaluate(() => statKeys().length), cls + ': one row a stat');
    ok(await pg.evaluate(() => !spend(statKeys()[0]) && P.pts === 0), cls + ': a point from nowhere');
    await pg.evaluate(() => { UI.close(); gainXP(xpFor(1) + xpFor(2)); timers.length = 0; UI.open('skills'); });
    const was = await pg.evaluate(() => ({ pts: P.pts, lvl: P.lvl, p: statKeys().map(k => P.stat[k].p), sums: statSums().map(s => s[2]) }));
    ok(was.lvl === 3 && was.pts === 6, cls + ': two levels, six points', was);
    ok(await pg.evaluate(() => P.hp === P.maxHp && P.en === P.maxEn && P.maxHp === Math.round(56 + 3 * 4 + stat('def') * PT.hp) && P.mana === P.maxMana && (P.maxMana > 0) === (P.cls === 'magic')), cls + ': values after a level');
    for (let i = 0; i < 6; i++) { const keys = await pg.evaluate(() => statKeys()); await pg.click(`#page [data-sp="${keys[i % keys.length]}"]`); }
    ok(await pg.evaluate(() => P.pts === 0 && statKeys().reduce((a, k) => a + P.stat[k].p, 0) === 6), cls + ': six spent');
    ok(await pg.locator('#page [data-sp]').count() === 0, cls + ': + still there at 0 points');
    ok(await pg.locator('#page .moved').count() > 0, cls + ': nothing lit up');
    await pg.click('#page [data-back]');
    const now = await pg.evaluate(() => ({ pts: P.pts, lvl: P.lvl, p: statKeys().map(k => P.stat[k].p), sums: statSums().map(s => s[2]) }));
    ok(JSON.stringify(now) === JSON.stringify(was), cls + ': take back', [was, now]);
    ok(await pg.locator('#page [data-back]').count() === 0, cls + ': take back stays');
    /* what was spent before the page was opened stays spent */
    await pg.evaluate(() => { spend(statKeys()[0]); UI.close(); UI.open('skills'); }); ok(await pg.locator('#page [data-back]').count() === 0, cls + ': take back after reopening');

    /* wearing by class and level */
    await start(pg, cls, 1);
    const wear_ = await pg.evaluate(() => { const out = [], mine = cls().fams;
      for (const I of Object.values(ITEMS).filter(i => i.type === 'weapon' || i.slot === 'shield')) for (const lvl of [1, 50]) { P.lvl = lvl; const k = slotOf(I); P.eq[k] = null; P.inv.fill(null, 10); P.inv[10] = { id: I.id, n: 1 }; wear(10); const should = (k === 'shield' ? P.cls === 'melee' : mine.includes(I.fam)) && I.lvl <= lvl; if (!!P.eq[k] !== should) out.push([I.id, lvl, should]); P.eq[k] = null; }
      return out; });
    ok(!wear_.length, cls + ': wearing', wear_);

    /* new gear goes past the task bar */
    ok(await pg.evaluate(() => { P.inv = new Array(36).fill(null); giveItem(cls().fams[0] + 0, 1); giveItem('helm0', 1); giveItem('wood', 3); const a = !!P.inv[10] && !!P.inv[11] && P.inv[0].id === 'wood'; P.inv = P.inv.map((s, i) => i >= 10 ? { id: 'stone', n: 99 } : null); giveItem('helm1', 1); return a && P.inv[0].id === 'helm1'; }), cls + ': where new gear goes');

    /* loot */
    const loot = await pg.evaluate(() => { const out = new Set(); for (let i = 0; i < 500; i++) { const s = rollGear(i % 5, (i % 3) / 2); if (!canWield(ITEMS[s.id])) out.add(s.id); } return [...out]; });
    ok(!loot.length, cls + ': rolled what it cannot use', loot);
    /* every named drop, by really dropping it */
    const boss = await pg.evaluate(() => { const out = [], seen = {}; for (const [k, D] of Object.entries(MOBS)) { const named = (D.drops || []).filter(d => ITEMS[d[0]] && (ITEMS[d[0]].type === 'weapon' || ITEMS[d[0]].slot === 'shield')); if (!named.length) continue; G.map.drops.length = 0; dropLoot({ D: Object.assign({}, D, { gold: null, drops: named.map(d => [d[0], 2]) }), lvl: D.lvl, x: P.x, y: P.y }); const got = G.map.drops.map(d => d.s.id); seen[k] = got; if (got.length !== named.length || got.some(id => !canWield(ITEMS[id]) || !ITEMS[id].uniq)) out.push([k, got]); } G.map.drops.length = 0; timers.length = 0; return { out, n: Object.keys(seen).length, uniq: new Set(Object.values(seen).flat()).size }; });
    ok(!boss.out.length && boss.n === 8 && boss.uniq === 8, cls + ': boss drops', boss);
    /* every quest reward */
    const q = await pg.evaluate(() => { const out = []; for (const [id, Q] of Object.entries(QUESTS)) { for (const [i] of Q.rew.items || []) if (!canWield(ITEMS[forMe(i)])) out.push([id, i]); if (!(Q.rew.items || []).some(r => ITEMS[r[0]].type === 'weapon') && !Q.rew.wep) continue; P.inv = new Array(36).fill(null); P.quests[id] = { p: Q.goal.map(g => g[2]) }; finishQuest(id); timers.length = 0; const got = P.inv.filter(s => s && ITEMS[s.id].type === 'weapon'); if (!got.length || got.some(s => !canWield(ITEMS[s.id]))) out.push([id, got]); } return out; });
    ok(!q.length, cls + ': quest rewards', q);
    ok(await pg.evaluate(() => rewText(QUESTS.wolves.rew).includes(ITEMS[forMe('bow1')].name.toLowerCase())), cls + ': reward text');

    /* shops and forge */
    await start(pg, cls, 1);
    const shop = await pg.evaluate(() => { const out = { wrong: [], n: {} }; G.builds = {}; for (const k of Object.keys(SHOPS)) { UI.shop(k); for (const e of $('modal').querySelectorAll('[data-b]')) { const I = ITEMS[e.dataset.b]; if (!canWield(I)) out.wrong.push(I.id); if (I.type === 'weapon' || I.slot === 'shield') (out.n[k] = out.n[k] || []).push(I.id); } UI.close(); }
      UI.open('craft', 'forge'); for (const c of ['Weapons', 'Armour']) { UI.cat = c; UI.redraw(); const L = [...$('page').querySelectorAll('.recs .slot')].map(e => e.dataset.tip.slice(3)); out[c] = L; out.wrong.push(...L.filter(id => !canWield(ITEMS[id]))); } UI.cat = 'Improve'; UI.redraw(); out.improve = [...$('page').querySelectorAll('[data-u]')].map(e => e.dataset.u); UI.close(); return out; });
    const fams = await pg.evaluate(() => cls().fams.length);
    ok(!shop.wrong.length, cls + ': shop or forge lists what it cannot use', shop.wrong); ok(shop.Weapons.length === fams * 5, cls + ': forge weapons', shop.Weapons.length); ok(shop.improve.includes('weapon'), cls + ': the weapon in hand can be improved', shop.improve);
    ok(cls === 'melee' ? shop.n.smith.includes('shield0') && shop.n.smith.includes('shield1') : shop.n[cls === 'ranged' ? 'ranger' : 'witch'].length >= 2, cls + ': own shop', shop.n);

    /* the bag, by mouse */
    await start(pg, cls, 6); await pg.evaluate(() => { P.inv[10] = { id: cls().fams[0] + 1, n: 1 }; P.inv[11] = { id: cls().fams[0] + 4, n: 1 }; P.inv[12] = { id: P.cls === 'melee' ? 'bow0' : 'sword0', n: 1 }; P.inv[13] = { id: 'shield1', n: 1 }; UI.open('bag'); });
    const eq = k => pg.evaluate(k => P.eq[k] && P.eq[k].id, k), first = await eq('weapon'), up = await pg.evaluate(() => cls().fams[0] + 1);
    ok(await pg.locator('#page [data-eq="shield"]').count() === (cls === 'melee' ? 1 : 0), cls + ': shield slot');
    ok(await pg.locator(slot(12) + '.cant').count() === 1 && await pg.locator(slot(10) + '.cant').count() === 0, cls + ': corner mark');
    await pg.hover(slot(12)); ok(/For \w+ only/.test(await pg.locator('#tip').innerText()), cls + ': tip says for whom');
    await pg.hover(slot(11)); ok((await pg.locator('#tip').innerText()).includes('Needs level 30'), cls + ': tip says level');
    await pg.click(slot(10)); ok(await pg.locator('#page [data-a="wear"]').innerText() === 'Wield', cls + ': button says Wield'); await pg.click('#page [data-a="wear"]'); ok(await eq('weapon') === up, cls + ': wield by button');
    await pg.click('#page [data-eq="weapon"]'); ok(await eq('weapon') === null, cls + ': click takes off');
    await pg.click(slot(10), { button: 'right' }); ok(await eq('weapon') !== null, cls + ': right click wields');
    await pg.click('#page [data-eq="weapon"]', { button: 'right' }); ok(await eq('weapon') === null, cls + ': right click takes off');
    await pg.waitForTimeout(600); const at = await pg.evaluate(() => P.inv.findIndex((s, i) => i >= 10 && s && s.id === cls().fams[0] + 1)); await pg.dblclick(slot(at)); ok(await eq('weapon') === up, cls + ': double click wields', await eq('weapon'));
    await drag(pg, '#page [data-eq="weapon"]', slot(20)); ok(await eq('weapon') === null && await pg.evaluate(() => P.inv[20] && P.inv[20].id) === up, cls + ': drag out');
    await drag(pg, slot(20), '#page [data-eq="weapon"]'); ok(await eq('weapon') === up, cls + ': drag in');
    if (cls === 'melee') { await pg.click(slot(13), { button: 'right' }); ok(await eq('shield') === 'shield1', 'melee: shield on'); await pg.hover('#page [data-eq="shield"]'); ok((await pg.locator('#tip').innerText()).includes('Stops 67% of a blow'), 'melee: shield tip'); }
    await pg.hover('#page [data-eq="weapon"]'); const tip = await pg.locator('#tip').innerText(); ok(/Damage/.test(tip) && /Speed/.test(tip) && /handed/.test(tip) && /Level 6/.test(tip) && /Q: .+R: /.test(tip), cls + ': weapon tip', tip);
    ok(first, cls + ': starts armed');
    ok(!/hotbar/i.test(await pg.locator('#page').innerText()), cls + ': still says hotbar'); await pg.evaluate(() => UI.close());
  }
  /* words and pictures */
  const words = await pg.evaluate(() => Object.values(ITEMS).filter(i => /hotbar|\b(melee|archery|sorcery|vitality)\b|\u2014/i.test(i.name + ' ' + (i.desc || ''))).map(i => i.id)); ok(!words.length, 'item text', words);
  const icons = await pg.evaluate(() => { const all = Object.values(ITEMS).filter(i => i.of), out = []; for (const I of all) { const c = itemIcon(I), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; if (n < 20 || !ITEMS[I.of] || I.tier !== ITEMS[I.of].tier) out.push(I.id); } return { n: all.length, out, names: new Set(Object.values(ITEMS).filter(i => i.uniq).map(i => i.name)).size }; });
  ok(icons.n === 16 && !icons.out.length && icons.names === 24, 'the sixteen versions', icons);

  if (shots) for (const [w, h] of [[1280, 720], [390, 844]]) {
    const p2 = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 })).newPage(); p2.on('pageerror', e => { errs++; console.log('PAGEERR', e.message); }); await p2.goto(url); await p2.waitForTimeout(900);
    for (const cls of ['melee', 'ranged', 'magic']) {
      await start(p2, cls, 7); await p2.evaluate(() => { document.body.classList.toggle('touch', innerWidth < 500); giveItem(cls().fams[0] + 1, 1); giveItem(cls().fams[0] + 4, 1); giveItem(P.cls === 'melee' ? 'bow1' : 'sword1', 1); giveItem(forMe('wyrm'), 1); giveItem('helm1', 1); giveItem('shield1', 1); UI.offer(null); $('toasts').innerHTML = ''; UI.open('skills'); P.stat[statKeys()[0]].t = trainCap(); UI.redraw(); });
      await p2.waitForTimeout(400); await p2.evaluate(() => $('toasts').innerHTML = ''); await p2.screenshot({ path: `${shots}/stats-${cls}-${w}.png` });
      const size = await p2.evaluate(() => { const e = $('page'); return [e.scrollHeight, e.clientHeight, e.scrollWidth, e.clientWidth, Math.min(...[...e.querySelectorAll('[data-sp]')].map(b => Math.min(b.offsetWidth, b.offsetHeight))), Math.min(...[...e.querySelectorAll('*')].filter(x => x.childNodes[0] && x.childNodes[0].nodeType === 3).map(x => parseFloat(getComputedStyle(x).fontSize)))]; });
      console.log(w, cls, 'stats page: height', size[0], 'of', size[1], 'width', size[2], 'of', size[3], 'smallest +', size[4], 'smallest text', size[5]); ok(size[2] <= size[3] && size[4] >= 44 && size[5] >= 13, `${cls} ${w}: stats layout`, size);
      if (size[0] > size[1]) { await p2.evaluate(() => $('page').scrollTop = 1e6); await p2.screenshot({ path: `${shots}/stats-${cls}-${w}-end.png` }); }
      await p2.evaluate(() => UI.open('bag')); await p2.waitForTimeout(300); if (w > 500) await p2.hover('#page .grid .slot[data-i="12"]'); await p2.screenshot({ path: `${shots}/bag-${cls}-${w}.png` });
    }
    await p2.context().close();
  }
  console.log(fails ? `FAILED ${fails}` : 'pages fine', 'errors:', errs); await b.close(); process.exit(errs || fails ? 1 : 0);
})();
