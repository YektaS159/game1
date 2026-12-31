/* The four festivals: each game played by a simple player, the square put up and taken down, the pedlar's contraptions, and all of it on a phone: node tools/fair.js [part,part] */
const { chromium } = require('playwright'); const path = require('path'); const inject = require('./auto.js');
const URL = 'file://' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/'); let browser; const errs = [];
/* four people who are fairly good at one thing each */
const PLAYERS = () => {
  const hit = c => { stagePress(c, 1); stagePress(c, 0); };
  window.BOT = {
    cheese(S) {
      const me = S.me, C = S.cheese, H = S.hill; let tx = hillX(me.y + 60); if (!C.by && C.y > me.y - 10 && C.y - me.y < 120) tx = C.x;
      for (const t of H.th) { const d = t.y - me.y; if (d < 4 || d > 90 || t.k === 'plank') continue; if (t.k === 'wall') { if (Math.abs(me.x - t.gx) < 50) tx = t.gx; else if (d < me.vy * .22) hit('go'); break; } if (Math.abs(me.x - t.x) < 26 && !t.gone) { if (t.k === 'mole' || t.k === 'sheep') { if (d < me.vy * .16 + 6) hit('go'); } else tx = t.x + (t.x > hillX(t.y) ? -36 : 36); break; } }
      for (const b of H.brook) if (b - me.y > 0 && b - me.y < 14) hit('go'); if (me.tum > 0) { const q = me.spin % 1; if (q < .1 || q > .93) hit('go'); } for (const r of S.all) if (r !== me && Math.abs(r.x - me.x) < 20 && Math.abs(r.y - me.y) < 16) hit('alt'); Input.jx = clamp((tx - me.x) / 14, -1, 1); Input.jy = me.bal > .6 ? 1 : me.bal < .3 ? -1 : 0;
    },
    pole(S) { const t = S.now(); for (const n of S.notes) { if (n.t > t + .2) break; if (n.hit) continue; if (n.aim == null) n.aim = n.t + (Math.random() * 2 - 1) * .05; if (t >= n.aim) { const c = DIR4[n.d]; stagePress(c, 1); if (!n.hold) stagePress(c, 0); else S.rel = [c, n.t + n.hold - .05]; } } if (S.rel && t > S.rel[1]) { stagePress(S.rel[0], 0); S.rel = null; } },
    siege(S) {
      const st = S.state; if (st === 'aim') { if (!S.plan) { const F = SHOTS[S.crate.find(c => !c.used).k], to = [KEEP.x + [8, 60, 100, 20, 140, 90][S.crate.filter(c => c.used).length], -14]; let best = 1e9; for (let p = .3; p <= 1; p += .02) for (const s of [.42, .5, .56, .62]) { let d = 1e9; for (const [x, y] of S.sim(p, s, F)) d = Math.min(d, Math.hypot(x - to[0], y - to[1])); if (d < best) { best = d; S.plan = [p, s]; } } } stagePress('go', 1); }
      else if (st === 'wind') { if (S.pow >= S.plan[0] || S.pow >= 1) stagePress('go', 0); } else if (st === 'swing' && S.sw >= S.plan[1]) { hit('go'); S.plan = null; }
    },
    snow(S) {
      const me = S.me, B = window.BB = window.BB && window.BB.S === S ? window.BB : { S, t: 0, gx: 100, gy: 120, want: .5 }; B.t -= 1 / 30; Input.jx = Input.jy = 0; if (me.ice > 0) { if (Math.random() < .16) hit('go'); return; }
      if (S.big) { const q = S.big; B.gx = q.x - q.r - 3; B.gy = q.y; if (me.x < q.x - q.r * .5 && Math.abs(me.y - q.y) < 12) B.gx = q.x + 30; } else if (B.t < 0) { B.t = .8 + Math.random(); const w = S.walls.filter(w => !w.gone && w.x < 250), q = w[Math.random() * w.length | 0]; B.gx = q ? q.x - 20 : 120; B.gy = q ? q.y : 120; B.want = .25 + Math.random() * .6; }
      const dx = B.gx - me.x, dy = B.gy - me.y, d = Math.hypot(dx, dy); if (d > 8) { Input.jx = dx / d; Input.jy = dy / d; } let T = null, bd = 1e9; for (const q of S.all) if (q.team && !(q.ice > 0)) { const e = Math.hypot(q.x - me.x, q.y - me.y); if (e < bd) { bd = e; T = q; } }
      if (T) { const [sx, sy] = toScreen(T.x + (T.vx || 0) * bd / 420 + (B.ex || 0) * 12, T.y + (T.vy || 0) * bd / 420 + (B.ey || 0) * 12 - 6); Input.mx = sx / View.dpr; Input.my = sy / View.dpr; } if (me.pack >= B.want) { stagePress('go', 0); B.ex = Math.random() - Math.random(); B.ey = Math.random() - Math.random(); } else if (!Held.go && me.cd <= 0 && Math.random() < .2) stagePress('go', 1);
    }
  };
};
async function page(size = { width: 1100, height: 680 }, touch = 0) {
  const pg = await browser.newPage({ viewport: size, hasTouch: !!touch }); pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | '))); await pg.goto(URL); await pg.waitForFunction(() => typeof Title !== 'undefined' && document.querySelector('#tn')); await pg.evaluate(inject); await pg.evaluate(PLAYERS);
  await pg.evaluate(t => {
    S.start('sword', 9, 1); for (const k in TIPS) P.guide.seen[k] = 1; if (t) { document.body.classList.add('touch'); Input.touch = true; } P.iv = 1e9; G.eventT = 1e9; window.requestAnimationFrame = () => 0; P.gold = 5000; window.bad = []; for (const k in NPCS) (P.met = P.met || {})[k] = 1;
    window.shut = () => { UI.modal = 'x'; UI.close(); }; window.faded = () => { while (G.fadeFn) { const f = G.fadeFn; G.fadeFn = null; G.fadeDir = 0; f(); } G.fadeDir = 0; G.fade = 0; }; window.run = sec => { for (let i = 0; i < sec * 30; i++) { faded(); tick(1 / 30); } };
    window.on = (d, s) => { G.season = s; setSeason(s); G.day = d - 1; newDay(); shut(); G.time = 660; run(.2); }; window.go = (x, y) => { P.x = x * 16; P.y = y * 16; G.cam.x = P.x; G.cam.y = P.y; run(.1); }; window.must = (ok, what) => { if (!ok) bad.push(what); };
    window.pick = s => { const b = [...document.querySelectorAll('#modal button')].find(b => b.textContent.includes(s)); if (!b) throw new Error('no button ' + s + ' in ' + (document.querySelector('#modal').textContent || '').slice(0, 80)); b.click(); };
    /* a whole game, by hand or with nobody at the controls */
    window.play = (k, bot) => { faded(); let i = 0; const Q = G.show; if (!Q) throw new Error('no game on'); while (G.show === Q && i++ < 30 * 260) { if (bot && !Q.cd) BOT[k](Q); if (i % 45 === 0) drawStage(); faded(); if (G.show === Q) tick(1 / 30); } for (const c in Held) delete Held[c]; Input.jx = Input.jy = 0; faded(); if (G.show) throw new Error('it never ends'); return { sec: Math.round(i / 30), rib: fairS().rib[k], score: fairS().best[k] }; };
    window.look = w => {
      UI.typing = 0; const M = $('modal').firstElementChild; if (!M) { bad.push([w, 'nothing']); return; } const q = M.getBoundingClientRect(); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) bad.push([w, 'outside', Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]);
      for (const e of $('modal').querySelectorAll('.btn, h2, h3, li, p, img, b, td')) { const z = e.getBoundingClientRect(); if (z.width && (z.right > innerWidth + 1 || z.left < -1)) { bad.push([w, 'wide', e.textContent.slice(0, 30)]); break; } if (z.width && parseFloat(getComputedStyle(e).fontSize) < 13) { bad.push([w, 'small', e.textContent.slice(0, 30)]); break; } } if (/undefined|NaN|@|\u2014/.test($('modal').textContent)) bad.push([w, $('modal').textContent.slice(0, 80)]);
    };
  }, touch); return pg;
}
/* one festival, from Jape's first word to the prize, then the same thing out of season */
const whole = (k, s) => async () => {
  const pg = await page(); const r = await pg.evaluate(([k, s]) => {
    on(4, s); go(105.5, 119.6); const F = FAIR(k), S0 = fairS(), out = {}; must(fairNow() === F || fairHours(), 'not today'); UI.talk('jape'); shut(); UI.talk('jape'); pick('Take part'); if (document.querySelector('.fairhow')) pick('I am ready'); if (k === 'pole') pick('Marta') ; faded(); const g0 = P.gold, f0 = countItem(F.food); out.first = play(k, 1); out.said = $('modal').textContent.slice(0, 60); const rib = S0.got[`${G.year}:${k}`] || 0; out.rib = rib; must(!!document.querySelector('.fairend'), 'no result');
    must(P.gold - g0 === (rib ? Object.fromEntries(fairPrize(k, rib)).gold : 0) || rib === 3, 'gold ' + (P.gold - g0)); must(countItem(F.food) - f0 === [0, 2, 3, 5][rib], 'food'); must(rib < 3 || countItem(F.hat) === 1, 'hat'); pick('Back to the festival'); run(1); must(!G.show && G.map === G.world, 'not back'); if (rib) must(FAIR_TOLD[rib].includes(fairTalk('garrick')), 'Garrick has not heard');
    /* the same again on the same day pays only what is better */
    const g1 = P.gold; S0.got[`${G.year}:${k}`] = 3; fairStart(k, 1, 0); out.again = play(k, 1); must(P.gold === g1, 'paid twice'); pick('Back to the festival'); run(.5);
    /* two days on it is a rehearsal, and it is not free */
    on(6, s); go(98.9, 104.6); const g2 = P.gold, fee = fairFee(k); UI.talk('jape'); must(!/Take part/.test($('modal').textContent), 'still on'); shut(); fairOffer(k, false); if ($('modal').querySelector('.go')) $('modal').querySelector('.go').click(); if (k === 'pole' && UI.modal) pick('Marta'); faded(); must(P.gold === g2 - fee, 'fee ' + (g2 - P.gold) + ' not ' + fee); const g3 = P.gold; out.rehearsal = play(k, 1); must(P.gold === g3, 'a rehearsal paid'); shut(); return Object.assign(out, { bad });
  }, [k, s]); await pg.close(); return Object.assign(r, { ok: !r.bad.length });
};
const T = {
  cheese: whole('cheese', 0), pole: whole('pole', 1), siege: whole('siege', 2), snow: whole('snow', 3),
  /* nobody at the controls: it ends by itself, and is worth nothing. And walking out in the middle leaves everything as it was */
  async idle() {
    const pg = await page(); const r = await pg.evaluate(() => { const out = {}; for (const [k, s] of [['cheese', 0], ['pole', 1], ['siege', 2], ['snow', 3]]) { on(4, s); go(105.5, 119.6); fairStart(k, 1, 0, k === 'pole' ? 'marta' : null); if (k === 'siege') { faded(); let i = 0; while (G.show && G.show.cd > 0 && i++ < 200) tick(1 / 30); run(2); must(!!G.show, 'gone'); } else { out[k] = play(k, 0); must((fairS().got[`${G.year}:${k}`] || 0) <= (k === 'pole' ? 0 : 1), k + ' ribbon for nothing'); shut(); } if (!G.show) { fairStart(k, 1, 0, k === 'pole' ? 'marta' : null); faded(); run(5); } const x = P.x, y = P.y, g = P.gold; stageAsk(); pick('Leave'); faded(); run(.3); must(!G.show && G.map === G.world && P.gold === g && Math.hypot(P.x - x, P.y - y) < 20, k + ' did not let go'); } return Object.assign(out, { bad }); }); await pg.close(); return Object.assign(r, { ok: !r.bad.length });
  },
  /* the square on the day, the morning after, and in a farm that was put away in between */
  async square() {
    const pg = await page(); const r = await pg.evaluate(() => {
      const out = {}, W = () => G.world, homes = JSON.stringify(HOMES), at = () => Object.keys(FAIRSPOTS).filter(k => k !== 'tansy').map(k => { const a = W().actors.find(a => a.npc === k); return [k, Math.round(a.x / 16), Math.round(a.y / 16)]; }), quiet = () => ({ p: W().props.filter(p => p.fairy).length, f: W().actors.filter(a => a.fairy).length, red: W().props.filter(p => p.k === 'stallR').length }), props = W().props.length; const home = JSON.stringify(at());
      for (let s = 0; s < 4; s++) {
        on(3, s); must(G.stats.sky === 0, 'rain on the day ' + s); must(quiet().p === 0 && quiet().f === 0, 'early'); on(4, s); go(105.5, 119.6); const q = quiet(); must(q.p >= 6 && q.f > 14 && q.red === 0, 'not up ' + JSON.stringify(q)); must(!G.rain, 'wet'); must(W().actors.some(a => a.npc === 'tansy') && SHOPS.fair.list.includes(['weathercock', 'sundial', 'flinger', 'staysnow'][s]), 'no Tansy');
        for (const k in FAIRSPOTS) { const a = W().actors.find(a => a.npc === k); must(Math.hypot(a.x / 16 - FAIRSPOTS[k][0], a.y / 16 - FAIRSPOTS[k][1]) < .2, k + ' has not come'); let ok = 0; for (let t = 0; t < 8 && !ok; t++) if (!W().hits(a.x + Math.cos(t * .785) * 17, a.y + Math.sin(t * .785) * 17, 5)) { P.x = a.x + Math.cos(t * .785) * 17; P.y = a.y + Math.sin(t * .785) * 17; const T = interactTarget(); ok = T && (T.o === a || T.k === 'npc'); } must(ok, k + ' cannot be reached'); }
        for (const act of ['feast', 'pedlar', ['cheeses', 'maypole', 'gourd', 'fir'][s]]) { const p = W().props.find(p => p.fairy && p.act === act); must(p, 'no ' + act); let ok = 0; for (let dx = -40; dx <= 40 && !ok; dx += 8) for (const dy of [14, 20, -24, -30]) if (!W().hits(p.x + dx, p.y + dy, 5)) { P.x = p.x + dx; P.y = p.y + dy; const T = interactTarget(); if (T && T.o === p) { ok = 1; break; } } must(ok, act + ' cannot be reached'); }
        /* can you walk in at every gate and out at the others? */
        const seen = new Set(), Q = [[105, 120]]; while (Q.length && seen.size < 9000) { const [x, y] = Q.pop(), key = x + ',' + y; if (seen.has(key) || x < 84 || x > 128 || y < 92 || y > 132 || W().hits(x * 16 + 8, y * 16 + 8, 5)) continue; seen.add(key); Q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } for (const g of ['88,110', '123,110', '105,128', '105,97']) must(seen.has(g) || [...seen].some(k => { const [a, b] = k.split(',').map(Number), [c, d] = g.split(',').map(Number); return Math.abs(a - c) + Math.abs(b - d) < 3; }), 'shut in: ' + g);
        G.time = 1245; run(6); must(Sky.up.length + Sky.sp.length > 0, 'no fireworks'); render(); G.time = 1382; run(.3); must(!W().actors.some(a => a.kind === 'folk'), 'the crowd is still up'); const save = JSON.parse(JSON.stringify(snapshot())); G.time = 700; startGame(save); shut(); run(.3); const q2 = quiet(); must(q2.p === q.p && q2.red === 0 && W().actors.filter(a => a.npc === 'tansy').length === 1, 'loaded on the day ' + JSON.stringify(q2)); must(!save.W || !JSON.stringify(save).includes('fairthing'), 'saved the scenery');
        on(5, s); const e = quiet(); must(e.p === 0 && e.f === 0 && e.red === 1, 'left behind ' + JSON.stringify(e)); must(JSON.stringify(at()) === home, 'not home: ' + JSON.stringify(at())); }
      must(JSON.stringify(HOMES) === homes, 'the homes moved'); return { props: [props, W().props.length], bad };
    }); await pg.close(); return Object.assign(r, { ok: !r.bad.length });
  },
  /* what she sells does what she says */
  async stall() {
    const pg = await page(); const r = await pg.evaluate(() => {
      const out = {}, W = G.world, hint_ = () => $('hint').textContent, fx = FARM.house[0] - 2, fy = FARM.house[1] + 7; for (const p of [...W.props]) if (Math.abs(p.x - fx * 16) < 170 && p.y > fy * 16 - 60 && p.y < fy * 16 + 100) W.remove(p); const put = (k, dx, dy) => { P.inv[P.hot] = { id: k, n: 1 }; const n = W.props.length; const p = addPlaced(k, (fx + dx) * 16 + 8, (fy + dy) * 16 + 10); must(W.props.length === n + 1, k + ' not placed'); return p; };
      on(6, 1); go(fx, fy + 2); const cock = put('weathercock', -5, 0); G.stats.sky = 0; ACTS.cock.fn(cock); pick('Rain'); run(2); must(G.stats.sky === 1, 'cock'); newDay(); shut(); must(G.rain, 'no rain came'); ACTS.cock.fn(cock); must(/stiff/.test(hint_()), 'turned twice'); shut();
      G.day = 5; G.rain = 0; G.world.weather = 0; const dial = put('sundial', -2, 0); G.time = 900; ACTS.dial.fn(dial); run(.2); must(Math.abs(G.time - 780) < 3, 'dial ' + G.time); ACTS.dial.fn(dial); run(.2); must(Math.abs(G.time - 780) < 4, 'dial twice');
      /* summer crops through autumn and winter beside the snowman, and not beside anything else */
      put('staysnow', 2, 3); const crop = Object.keys(CROPS).find(k => CROPS[k].s.length === 1 && CROPS[k].s[0] === 'summer'); const inn = tIdx(fx + 3, fy + 4), far = tIdx(fx - 6, fy + 4); for (const i of [inn, far]) W.soil.set(i, { w: 1, c: { id: crop, a: 1 } }); on(1, 2); const now = i => (W.soil.get(i) || {}).c; out.kept = [now(inn), now(far)]; must(now(inn) && now(inn).id === crop && now(inn).a === 2 && !now(far), 'snowman ' + JSON.stringify(out.kept));
      const f = put('flinger', 5, 0); P.ways = { town: 1, delve: 1 }; go(fx + 5, fy + 1); P.hp = P.maxHp; ACTS.fling.fn(f); pick('Old Delve'); run(4); const d = WAYSTONES.find(w => w[0] === 'delve'); must(Math.hypot(P.x / 16 - d[2], P.y / 16 - d[3]) < 4 && !P.z && !G.flung, 'flung to ' + [P.x / 16 | 0, P.y / 16 | 0]); must(P.hp < P.maxHp && P.hp > P.maxHp * .8, 'landing ' + P.hp);
      S.clear(); const m = spawnMob('wolf', P.x + 60, P.y, G.map); m.tgt = P; giveItem('skyrocket', 1); P.rocketT = 0; ITEMS.skyrocket.use(); run(.95); must(m.st && m.st.stun, 'the wolf did not look up'); must(!countItem('skyrocket'), 'rocket kept');
      for (let i = 0; i < 60; i++) { P.inv.fill(null, 8); giveItem('parcel', 1); openParcel(); must(!countItem('parcel'), 'parcel kept'); } on(4, 0); go(100.4, 111.6); P.inv.fill(null, 8); giveItem('turnip', 1); for (const k in NPCS) (P.met = P.met || {})[k] = 1; const before = P.fr.marta || 0; UI.feast(); $('modal').querySelector('[data-f="' + P.inv.findIndex(s => s && s.id === 'turnip') + '"]').click(); must(!countItem('turnip'), 'turnip kept'); must(P.fr.marta > before, 'nobody noticed'); shut(); P.hp = 5; ACTS.feast.fn(); must(P.hp === P.maxHp && P.buffs.some(b => b.id === 'fairplate'), 'no plate'); const n = P.buffs.length; ACTS.feast.fn(); must(P.buffs.length === n, 'two plates');
      const g = P.gold; UI.shop('fair'); must(/Tansy/.test($('modal').textContent), 'shut'); shut(); return Object.assign(out, { bad });
    }); await pg.close(); return Object.assign(r, { ok: !r.bad.length });
  },
  /* every page of it, on a phone both ways up */
  async pages() {
    const out = {}; for (const [n, w, h] of [['upright', 360, 640], ['sideways', 740, 360]]) {
      const pg = await page({ width: w, height: h }, 1); out[n] = await pg.evaluate(() => {
        P.inv.fill(null, 8); for (const id of Object.keys(LOADS).slice(0, 10)) if (ITEMS[id]) giveItem(id, 3); for (const [i, F] of FAIRS.entries()) { on(4, i); go(105.5, 119.6); UI.fairHow(F.k, 1, () => { }); look('how ' + F.k); shut(); if (F.ask) { F.ask(1, () => { }); if (UI.modal) look('ask ' + F.k); else must(F.k === 'cheese' || F.k === 'snow', 'nothing asked'); shut(); } UI.feast(); look('feast ' + i); shut(); UI.shop('fair'); look('shop ' + i); shut(); fairStart(F.k, 1, 0, F.k === 'pole' ? 'marta' : null); faded(); run(4.5); drawStage(); for (const b of document.querySelectorAll('#stp .tb, #stx, #joy')) { const z = b.getBoundingClientRect(); if (z.width && (z.left < 0 || z.right > innerWidth || z.top < 0 || z.bottom > innerHeight)) bad.push([F.k, 'pad off the edge', b.className]); } stageOver(); fairS().best[F.k] = 50; for (const rib of [0, 1, 2, 3]) { UI.fairOver(F.k, 1, { rib, score: 50, lines: [['Something you did', '12 of 40'], ['Something else that you did', '3']] }, { gifts: rib ? fairPrize(F.k, rib) : [], better: 0, first: 1, had: 0 }); look('over ' + F.k + rib); shut(); } }
        UI.revels(); look('revels'); shut(); P.ways = Object.fromEntries(WAYSTONES.map(w => [w[0], 1])); ACTS.fling.fn({ x: P.x, y: P.y }); look('fling'); shut(); ACTS.cock.fn({}); if (UI.modal) look('cock'); shut(); return bad.slice(0, 10); }); await pg.close();
    } out.ok = !out.upright.length && !out.sideways.length; return out;
  }
};
(async () => {
  const want = (process.argv[2] || Object.keys(T).join()).split(','); browser = await chromium.launch(); let bad = 0;
  for (const k of want) { let r; const t = Date.now(); try { r = await T[k](); } catch (e) { r = { ok: false, threw: e.message.split('\n').slice(0, 3).join(' ') }; } if (!r.ok) bad++; console.log((r.ok ? 'ok     ' : 'FAILED ') + k + '  ' + JSON.stringify(r) + '  ' + Math.round((Date.now() - t) / 1000) + ' s'); }
  for (const e of [...new Set(errs)]) console.log('PAGEERR', e); console.log('errors:', errs.length, 'failed:', bad); await browser.close(); process.exit(bad || errs.length ? 1 : 0);
})();
