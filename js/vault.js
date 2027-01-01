'use strict';
/* Where heroes are kept: this browser first, and behind it the player's own account, so that a hero can be carried on from any device.
   There are four places. The hero being played lies under SAVEKEY, each of the others under a key of its own.
   One rule runs through all of it: nothing is written over that this page has not read. When two versions of a hero meet, the player picks one and the other is kept as a hero of its own.
   What the first version of the game left behind (hh.save.v1, hh.farm.*, hh.sync.v1, and f-... on the account) is looked for, and never touched. */
const PLACES = 4;
const Vault = (() => {
  const V = { state: 'off', at: 0, clash: null, cloud: new Map(), gone: new Map(), olden: false }, SHELF = 'hh2.hero.', SYNC = 'hh2.sync', ABC = 'abcdefghjkmnpqrstuvwxyz23456789', GAP = 50e3, SMALL = 90;
  /* what a browser will not keep, because it blocks saves or has no room left, stays in `mem`: there until the page is closed, and no longer */
  const mem = new Map(), disk = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, read = k => mem.has(k) ? mem.get(k) : disk(k);
  const write = (k, v) => { if (typeof v !== 'string') v = JSON.stringify(v); try { localStorage.setItem(k, v); mem.delete(k); return true; } catch (e) { mem.set(k, v); return false; } }, wipe = k => { mem.delete(k); try { localStorage.removeItem(k); } catch (e) { } };
  const keys = () => { const K = new Set(mem.keys()); try { for (let i = 0; i < localStorage.length; i++) K.add(localStorage.key(i) || ''); } catch (e) { } return [...K]; };
  const parse = t => { try { const s = JSON.parse(t); return s && s.v === 2 && s.P && s.G ? mendSave(s) : null; } catch (e) { return null; } }, notes = () => { try { return asObj(JSON.parse(read(SYNC))); } catch (e) { return {}; } }, nap = ms => new Promise(r => setTimeout(r, ms));
  V.id = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), n => ABC[n % ABC.length]).join('');
  /* whose save this is. One that cannot be read counts as somebody else's, and is not written over either */
  const idOf = t => (/^\{"v":2,"f":"(\w+)"/.exec(t) || [])[1] || (parse(t) || {}).f || V.id();
  /* which version of each hero this browser last saw on the account. `go` is one that was sent but never confirmed */
  const sync = notes(), mark = (f, o) => { sync[f] = Object.assign(sync[f] || {}, o); const all = notes(); all[f] = sync[f]; write(SYNC, all); }, seen = (f, C) => !!sync[f] && (sync[f].rev === C.rev || sync[f].go === C.rev);

  /* played on since the account last had it? A minute or so lost to a closed tab is not worth asking about */
  const ahead = s => !sync[s.f] || sync[s.f].t !== s.t && (s.play == null || s.play - (sync[s.f].p || 0) > SMALL);
  for (const k of ['keydown', 'pointerdown']) addEventListener(k, () => { V.act = Date.now(); }, true);

  /* ---- in this browser ---- */
  V.here = () => { const s = parse(read(SAVEKEY)); if (!s || s.f) return s; const o = Object.assign({ v: 2, f: V.id() }, s); write(SAVEKEY, o); return o; };
  V.shelf = () => keys().filter(k => k.startsWith(SHELF)).map(k => { const s = parse(read(k)); if (s) s.f = k.slice(SHELF.length); return s; }).filter(s => s);
  /* everybody in this browser. A full store can leave two copies of one hero behind: the newer one counts */
  V.mine = () => { const M = new Map(); for (const s of [V.here(), ...V.shelf()]) if (s && !(M.has(s.f) && M.get(s.f).t >= s.t)) M.set(s.f, s); return M; };
  /* every save goes through here. Another hero who is in the way is moved to a place of their own first. With no room for that they stay where they are, and this one is written elsewhere */
  V.keep = (s, now) => {
    const t = JSON.stringify(s), old = read(SAVEKEY), f = old && idOf(old); let k = SAVEKEY; if (f && f !== s.f && !write(SHELF + f, old) && disk(SAVEKEY)) { mem.delete(SHELF + f); k = SHELF + s.f; }
    const ok = write(k, t); if (ok && k === SAVEKEY) wipe(SHELF + s.f); V.push(JSON.parse(t), now); return ok || V.state === 'ok';
  };
  const drop = f => { wipe(SHELF + f); for (const [t, off] of [[mem.get(SAVEKEY), () => mem.delete(SAVEKEY)], [disk(SAVEKEY), () => localStorage.removeItem(SAVEKEY)]]) if (t && idOf(t) === f) off(); };
  /* would this browser take one more hero? 'blocked' is one that keeps nothing at all */
  V.room = () => { const fits = n => { try { localStorage.setItem('hh2.try', 'x'.repeat(n)); localStorage.removeItem('hh2.try'); return true; } catch (e) { return false; } }; return fits((read(SAVEKEY) || '').length + 3e4) ? 'ok' : fits(1) ? 'full' : 'blocked'; };
  /* is there a farm from the first version, here or on the account? */
  V.before = () => V.olden || keys().some(k => k === 'hh.save.v1' || k.startsWith('hh.farm.'));

  /* ---- on the account ---- */
  const squeeze = async t => { if (typeof CompressionStream === 'undefined') return null; const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const unpack = async C => { let s; if (C.s) s = parse(JSON.stringify(C.s)); else { const b = Uint8Array.from(atob(C.z), c => c.charCodeAt(0)); s = parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); } if (!s) throw new Error('unreadable hero'); return s; };
  /* what the menu shows of a hero without opening the save */
  const about = s => { const id = k => (s.P.eq[k] || {}).id || 0; return { n: s.P.name, c: s.P.cls, l: s.P.lvl, d: s.G.day, s: s.G.season, y: s.G.year, g: Math.round(s.P.gold), p: Math.round(s.play || 0), k: s.P.look, w: id('weapon'), e: ['chest', 'boots', 'cape', 'helm', 'shield'].map(id), cp: s.copy ? 1 : 0 }; };
  const plainly = m => (m = asObj(m), { n: String(m.n || 'Nobody').slice(0, 14), c: CLASSES[m.c] ? m.c : 'melee', l: m.l | 0 || 1, d: m.d | 0 || 1, s: m.s & 3, y: m.y | 0 || 1, g: m.g | 0, p: m.p | 0, k: asObj(m.k), w: m.w, e: [].concat(m.e || []), cp: m.cp ? 1 : 0 });
  const pack = async (s, rev) => { const t = JSON.stringify(s), C = { v: 2, rev, t: s.t, m: about(s) }, z = await squeeze(t); if (z) C.z = z; else C.s = JSON.parse(t); return C; };
  const doc = f => V.db.doc(`data/users/${V.uid}/h-${f}`), live = () => V.state === 'ok';
  let miss = 0, busy = '', timer = 0; const want = new Map(), last = {}, rush = new Set();
  V.push = (s, now) => { want.set(s.f, s); if (now) rush.add(s.f); pump(); if (V.clash && V.clash.f === s.f) UI.clash(); };
  const gap = f => f === (G.mode === 'play' && G.fid) ? GAP : 1500;
  async function pump() {
    clearTimeout(timer); if (!live() || busy || !want.size) return; let s = null, soon = 1e9; const T = Date.now();
    for (const [f, q] of want) { if (V.clash && V.clash.f === f) continue; const w = rush.has(f) && !miss ? (last[f] || 0) + 3000 - T : (last[f] || 0) + (miss ? Math.min(600e3, 8e3 * 2 ** miss) : last[f] ? gap(f) : 0) - T; if (w <= 0) { if (G.mode === 'play' && f === G.fid && last[f] && !(V.act > last[f])) { want.delete(f); rush.delete(f); continue; } s = q; break; } soon = Math.min(soon, w); }
    if (!s) { if (soon < 1e9) timer = setTimeout(pump, soon + 40); return; } const f = busy = s.f; want.delete(f); rush.delete(f);
    try {
      const q = await doc(f).get(), D = q.exists ? q.data() : null, C = D && !D.gone ? D : null; if (q.metadata && q.metadata.fromCache) throw { code: 'unavailable' };
      if (C && C.rev && !seen(f, C)) { V.cloud.set(f, C); want.set(f, s); if (G.mode === 'play' && G.fid === f) { V.clash = { f, C }; UI.clash(); } else last[f] = Date.now() + 1e12; }
      else { const rev = V.id(), B = await pack(s, rev); mark(f, { go: rev }); await doc(f).set(B); mark(f, { rev, go: null, t: s.t, p: s.play || 0 }); V.cloud.set(f, B); V.gone.delete(f); last[f] = V.at = Date.now(); miss = 0; }
    } catch (e) {
      if (!want.has(f)) want.set(f, s); last[f] = Date.now(); const k = e && e.code;
      if (k === 'quota_exceeded') V.state = 'full'; else if (k === 'invalid_argument' || k === 'transform_error') V.state = 'shut'; else if (k === 'revoked' || k === 'not_granted' || /^capability/.test(k || '')) V.state = 'lost'; else miss = Math.min(7, miss + 1);
    }
    busy = ''; Bus.emit('vault'); if (want.size) pump();
  }
  /* deleted on another device, and not played on here since: gone here as well */
  const bury = () => { if (V.gone.size) for (const s of V.mine().values()) if (V.gone.has(s.f) && !ahead(s) && !(G.mode === 'play' && G.fid === s.f)) drop(s.f); };
  /* once the account has answered: whatever is only here, or is ahead here, goes up */
  const settle = () => { if (G.mode !== 'play') Object.assign(sync, notes()); for (const s of V.mine().values()) { if (want.has(s.f)) continue; const C = V.cloud.get(s.f); if (C && (!seen(s.f, C) || sync[s.f].t === s.t)) continue; if (G.mode === 'play' && s.f === G.fid) continue; want.set(s.f, s); } pump(); };
  V.open = () => V.ready = V.ready || (async () => {
    try {
      const c = window.claude; if (!c || !c.use) return; V.state = 'wait'; const [user, db] = await Promise.all([c.use('user'), c.use('db')]), id = user && db ? await user.id() : null; if (!id) { V.state = 'off'; return; } V.uid = id; V.db = db;
      await new Promise(ok => {
        const late = setTimeout(() => { if (V.state === 'wait') V.state = 'slow'; ok(); Bus.emit('vault'); }, 9000);
        db.collection('data/users/' + id).onSnapshot(q => {
          const M = new Map(), X = new Map(); let old = false; for (const d of q.docs) { const C = d.data(), f = d.id.slice(2); if (/^f-/.test(d.id)) old = true; else if (/^h-/.test(d.id) && C && C.rev) { if (C.gone) X.set(f, C); else if (C.m && (C.z || C.s)) M.set(f, C); } } V.cloud = M; V.gone = X; V.olden = old;
          if (!q.metadata.fromCache) { clearTimeout(late); if (V.state === 'wait' || V.state === 'slow') { V.state = 'ok'; bury(); settle(); } else bury(); ok(); } Bus.emit('vault');
        }, () => { clearTimeout(late); V.state = 'lost'; ok(); Bus.emit('vault'); });
      });
    } catch (e) { V.state = 'off'; }
    Bus.emit('vault');
  })();
  /* a moment for an account that has not answered yet */
  V.wait = () => V.state === 'wait' ? Promise.race([V.ready, nap(2600)]) : null;

  /* ---- the list on the title screen ---- */
  V.list = () => {
    if (G.mode !== 'play') Object.assign(sync, notes());
    const out = [], here = V.mine();
    const a = (s, o) => Object.assign({ f: s.f, t: s.t, m: about(s), s, src: 'here' }, o), b = (f, C, o) => Object.assign({ f, t: +C.t || 0, m: plainly(C.m), src: 'account' }, o);
    for (const [f, s] of here) { const C = V.cloud.get(f); if (!C || seen(f, C)) out.push(a(s, { both: !!C })); else if (!ahead(s)) out.push(b(f, C)); else out.push(a(s, { twin: 1 }), b(f, C, { twin: 1 })); }
    for (const [f, C] of V.cloud) if (!here.has(f)) out.push(b(f, C)); return out.sort((x, y) => y.t - x.t);
  };
  V.full = () => V.list().length >= PLACES;
  /* the version that is being played, and the other one */
  V.two = () => { const me = snapshot(), C = V.clash.C; return [{ t: me.t, m: about(me) }, { t: +C.t || 0, m: plainly(C.m) }]; };
  /* put a version aside as a hero of its own. It must be safe before the other one is touched */
  const aside = async s => { s = Object.assign({}, s, { f: V.id(), copy: 1 }); if (write(SHELF + s.f, s)) { V.push(s, 1); return; } if (live()) { mem.delete(SHELF + s.f); await doc(s.f).set(await pack(s, V.id())); } };
  V.take = async e => {
    if (e.src === 'here') { if (e.twin) { const C = V.cloud.get(e.f); await aside(await unpack(C)); mark(e.f, { rev: C.rev, go: null }); } last[e.f] = 0; rush.add(e.f); return e.s; }
    const q = await doc(e.f).get(), C = q.exists ? q.data() : V.cloud.get(e.f), s = await unpack(C); if (e.twin) { const L = V.mine().get(e.f); if (L) await aside(L); }
    s.f = e.f; wipe(SHELF + e.f); want.delete(e.f); mark(e.f, { rev: C.rev, go: null, t: s.t, p: s.play || 0 }); return s;
  };
  /* the account goes first, so that nothing is half deleted when it does not answer. A short note stays there and tells the other devices */
  V.remove = async e => {
    const f = e.f; await V.wait(); want.delete(f); while (busy === f) await nap(50);
    if (V.db && V.cloud.has(f)) { const D = doc(f); try { await D.set({ v: 2, rev: V.id(), gone: 1, t: Date.now() }); } catch (x) { await D.delete(); } V.cloud.delete(f); if (V.state === 'full') V.state = 'ok'; }
    drop(f); delete sync[f]; const all = notes(); if (all[f]) { delete all[f]; write(SYNC, all); } Bus.emit('vault'); pump();
  };
  /* two versions of the hero that is being played: carry on with this one ('here') or with the other */
  V.choose = async which => {
    const { f, C } = V.clash, o = await unpack(C); if (which === 'here') { await aside(o); mark(f, { rev: C.rev, go: null }); V.clash = null; saveGame(1); return; }
    await aside(snapshot()); mark(f, { rev: C.rev, go: null, t: o.t, p: o.play || 0 }); want.delete(f); V.clash = null; o.f = f; switchHero(o);
  };
  /* for the tests: as if the last push were long ago */
  V.calm = () => { for (const f in last) last[f] = 1; }; V.idle = () => !busy && !want.size;
  V.words = () => {
    if (V.state === 'ok') return V.room() === 'ok' ? 'Your game saves by itself, in this browser and on your account. Open the same link on another device to carry on there.' : 'This browser is not keeping your saves, but your hero is safe on your account.';
    return 'Your game saves by itself, in this browser.' + ({ wait: ' Your account has not answered yet.', slow: ' Your account has not answered yet.', full: ' The store on your account is full: delete a hero you no longer want on the title screen.', shut: ' You were invited to look, not to take part, so it cannot be kept on your account.' }[V.state] || '');
  };
  return V;
})();

/* ---- a save that something went wrong with ---- */
const asObj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, asList = (v, f = () => true) => Array.isArray(v) ? v.filter(f) : [];
/* put right as far as it goes, so that neither the menu nor the game trips over it. A sound save comes out as it went in */
function mendSave(s) {
  const p = s.P = asObj(s.P), g = s.G = asObj(s.G), num = (o, k, lo, hi, d) => { const v = o[k]; o[k] = typeof v === 'number' && v === v ? clamp(v, lo, hi) : d; }, whole = (o, k, lo, hi, d) => { num(o, k, lo, hi, d); o[k] = Math.floor(o[k]); }, objs = (o, L) => { for (const k of L) o[k] = asObj(o[k]); }, arr = Array.isArray, eq = asObj(p.eq), W = IT(asObj(eq.weapon));
  if (typeof s.f !== 'string' || !/^\w+$/.test(s.f)) delete s.f; num(s, 't', 0, 1e15, 0); if (s.play != null) num(s, 'play', 0, 1e12, 0);
  if (typeof p.name !== 'string' || !p.name) p.name = 'Wanderer'; p.name = p.name.slice(0, 14); objs(p, ['look', 'quests', 'done', 'fr', 'gift', 'sk']); for (const k of ['kills', 'met', 'ways', 'heard', 'guide']) if (k in p && !(p[k] && typeof p[k] === 'object')) delete p[k]; if (p.guide) { if (!['number', 'string'].includes(typeof p.guide.s)) p.guide.s = -1; objs(p.guide, ['seen']); }
  whole(p, 'lvl', 1, LVL_MAX, 1); num(p, 'xp', 0, 1e9, 0); whole(p, 'pts', 0, 1e4, 0); num(p, 'gold', 0, 1e12, 0); whole(p, 'hot', 0, 9, 0); num(p, 'water', 0, 1e4, 24); for (const k of ['hp', 'en', 'mana']) num(p, k, -1e6, 1e6, 1e6); /* that is: as much as there is room for */
  if (!['x', 'y'].every(k => typeof p[k] === 'number' && p[k] >= 0 && p[k] < 1e5)) p.x = p.y = 0; /* solid ground, and startGame leads home from there */
  /* a class nobody knows: the one that the weapon belongs to */
  if (!CLASSES[p.cls]) p.cls = W && W.type === 'weapon' ? Object.keys(CLASSES).find(c => canWield(W, c)) || 'melee' : 'melee';
  /* points that went missing with a broken stat come back, to be spent again */
  const st = freshStats(p.cls), old = asObj(p.stat); let lost = 0, spent = 0; for (const k in st) { const q = asObj(old[k]); if (['p', 't', 'x'].every(i => typeof q[i] === 'number' && q[i] >= 0 && q[i] < 1e6)) st[k] = q; else lost = 1; spent += st[k].p; } p.stat = st; if (lost) p.pts = Math.max(p.pts, PTS_LEVEL * (p.lvl - 1) - spent);
  const sk = p.sk; p.sk = {}; for (const k in SKILLS) { const q = p.sk[k] = asObj(sk[k]); whole(q, 'l', 1, 99, 1); num(q, 'x', 0, 1e9, 0); }
  /* the bag, and whatever is worn. What does not belong where it is goes into the bag */
  const fit = q => { if (!q || !ITEMS[q.id]) return null; whole(q, 'n', 1, 1e4, 1); if ('q' in q) whole(q, 'q', 0, QM.length - 1, 0); if ('up' in q) whole(q, 'up', 0, 99, 0); if ('aff' in q) q.aff = asList(q.aff, arr); return q; }, bag = asList(p.inv).map(fit); while (bag.length < 36) bag.push(null); p.inv = bag;
  const worn = {}; for (const k of WORN) { const q = fit(eq[k]), I = IT(q); worn[k] = q && (I.type === 'weapon' ? 'weapon' : I.slot) === k && canWield(I, p.cls) ? q : null; if (q && !worn[k]) { const i = bag.findIndex((z, n) => !z && n >= 10); if (i < 0) bag.push(q); else bag[i] = q; } } p.eq = worn;
  for (const id in p.quests) if (!arr(asObj(p.quests[id]).p)) delete p.quests[id];
  num(g, 'time', 0, 1600, 390); whole(g, 'day', 1, SEASON_LEN, 1); whole(g, 'season', 0, 3, 0); whole(g, 'year', 1, 1e4, 1); num(g, 'seed', 0, 1e9, 1234); whole(g, 'maxFloor', 0, 1e4, 0); g.rain = !!g.rain; objs(g, ['builds', 'stats', 'set']); objs(g.stats, ['bosses']); for (const k of ['kills', 'harvest', 'fish', 'earned', 'deaths']) num(g.stats, k, 0, 1e12, 0); for (const k of ['music', 'sfx', 'amb', 'shake', 'arrow']) if (k in g.set && !(typeof g.set[k] === 'number' && g.set[k] >= 0 && g.set[k] <= 1)) delete g.set[k];
  g.animals = asList(g.animals, a => a && ANIMALS[a.k]); g.ship = asList(g.ship); g.gone = asList(g.gone, arr); g.regrow = asList(g.regrow, q => q && arr(q.a)); for (const k of ['soil', 'placed', 'forage']) s[k] = asList(s[k], arr); s.jobs = asList(s.jobs, j => arr(j) && j[1] && arr(j[1].goal) && j[1].goal.every(arr) && j[1].rew && arr(j[1].rew.items || []) && (j[1].rew.items || []).every(arr));
  return s;
}

/* ---- how a hero is described ---- */
const playedFor = s => s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`;
const agoText = t => { const s = (Date.now() - t) / 1000, d = new Date(t); return s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 72e3 && d.getDate() === new Date().getDate() ? `today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : d.toLocaleDateString([], { day: 'numeric', month: 'long' }); };
const heroRank = m => `${cls(m.c).name}, level ${m.l}`, heroDay = m => `${cap1(SEASONS[m.s])} ${m.d}, year ${m.y}`;
/* one hero on a card. The picture is a canvas that Title.stages() brings to life */
const heroH = (e, i, acts, note, when) => `<article class="hero">${stageH(i)}<div class="hi"><b>${esc(e.m.n)}</b><span>${heroRank(e.m)}</span><span>${heroDay(e.m)}</span><span>${e.m.g.toLocaleString('en-GB')} gold</span><span>${playedFor(e.m.p)} played</span>${when ? `<span>Saved ${agoText(e.t)}</span>` : ''}${note ? `<u>${esc(note)}</u>` : ''}</div><div class="ha">${acts}</div></article>`;
UI.clash = () => {
  const K = Vault.clash; if (!K || UI.modal || P.dead || G.fadeDir || G.boss || P.combat > 0) { if (K && UI.modal !== 'clash') { clearTimeout(UI.clT); UI.clT = setTimeout(() => { if (Vault.clash === K && G.mode === 'play') UI.clash(); }, 3000); } return; }
  const L = Vault.two(), M = $('modal'); UI.show('clash', `<div class="panel"><h2>Two versions of this hero</h2><p>This hero has been played somewhere else as well. Which one do you want to carry on with? The other is kept as a hero of its own, so nothing is lost.</p>${heroH(L[0], 0, btnH('This one', 'g', 'data-k="here"'), 'Playing now', 1)}${heroH(L[1], 1, btnH('The other', 'y', 'data-k="there"'), 'Another device or window', 1)}<p class="foot" id="clw" role="status"></p></div>`); Title.stages(M, L.map(e => heroFig(e.m)));
  for (const b of M.querySelectorAll('[data-k]')) b.onclick = async () => { sfx('ui'); $('clw').textContent = 'One moment.'; try { const k = b.dataset.k; await Vault.choose(k); if (k === 'here') { UI.modal = 'x'; UI.close(); toast('The other hero is on your title screen', cls().ic, 'Kept safe'); } } catch (e) { $('clw').textContent = 'Your account did not answer. Try again in a moment.'; } };
};
