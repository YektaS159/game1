'use strict';
/* Where farms are kept: this browser first, and behind it the player's own account, so that a farm can be carried on from any device.
   One rule runs through all of it: nothing is written over that this page has not read. When two versions of a farm meet, the player picks one and the other is kept as a farm of its own. */
const Vault = (() => {
  const V = { state: 'off', at: 0, clash: null, cloud: new Map() }, SHELF = 'hh.farm.', SYNC = 'hh.sync.v1', ABC = 'abcdefghjkmnpqrstuvwxyz23456789', GAP = 50e3, SMALL = 90;
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, write = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } }, wipe = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const parse = t => { try { const s = JSON.parse(t); return s && s.v === 1 && s.P && s.G ? s : null; } catch (e) { return null; } }, notes = () => { try { return JSON.parse(read(SYNC)) || {}; } catch (e) { return {}; } };
  V.id = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), n => ABC[n % ABC.length]).join('');
  /* which version of each farm this browser last saw on the account. `go` is one that was sent but never confirmed */
  const sync = notes(), mark = (f, o) => { sync[f] = Object.assign(sync[f] || {}, o); const all = notes(); all[f] = sync[f]; write(SYNC, all); }, seen = (f, C) => !!sync[f] && (sync[f].rev === C.rev || sync[f].go === C.rev);

  /* played on since the account last had it? A minute or so lost to a closed tab is not worth asking about */
  const ahead = s => !sync[s.f] || sync[s.f].t !== s.t && (s.play == null || s.play - (sync[s.f].p || 0) > SMALL);
  for (const k of ['keydown', 'pointerdown']) addEventListener(k, () => { V.act = Date.now(); }, true);

  /* ---- in this browser ---- */
  V.here = () => { const s = parse(read(SAVEKEY)); if (!s || s.f) return s; const o = Object.assign({ v: 1, f: V.id() }, s); write(SAVEKEY, o); return o; };
  V.shelf = () => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith(SHELF)) continue; const s = parse(read(k)); if (s) { s.f = k.slice(SHELF.length); L.push(s); } } } catch (e) { } return L; };
  /* every save goes through here. A different farm that is in the way is put on the shelf first */
  V.keep = (s, now) => { const old = read(SAVEKEY), m = old && /^\{"v":1,"f":"(\w+)"/.exec(old); if (m && m[1] !== s.f) write(SHELF + m[1], old); const ok = write(SAVEKEY, s); if (ok) wipe(SHELF + s.f); V.push(s, now); return ok; };
  /* make room for a new farm. False means that the old one would be lost */
  V.clear = () => { const s = V.here(); if (!s) return true; if (!write(SHELF + s.f, s) && !(V.state === 'ok' && V.cloud.has(s.f) && sync[s.f] && sync[s.f].t === s.t && seen(s.f, V.cloud.get(s.f)))) return false; wipe(SAVEKEY); return true; };

  /* ---- on the account ---- */
  const squeeze = async t => { if (typeof CompressionStream === 'undefined') return null; const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const unpack = async C => { if (C.s) return parse(JSON.stringify(C.s)); const b = Uint8Array.from(atob(C.z), c => c.charCodeAt(0)); return parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); };
  const lvlOf = s => { const k = s.P.sk || {}, l = n => (k[n] && k[n].l) || 1; return Math.max(1, Math.round(Math.max(l('melee'), l('archery'), l('sorcery')) * .6 + l('vitality') * .4)); };
  const about = s => ({ n: String(s.P.name).slice(0, 14), l: lvlOf(s), d: s.G.day, s: s.G.season, y: s.G.year, g: Math.round(s.P.gold), p: Math.round(s.play || 0), k: s.P.look, w: (s.P.inv.find(q => q && ITEMS[q.id] && ITEMS[q.id].type === 'weapon') || {}).id || 0, c: s.copy || 0 });
  const pack = async (s, rev) => { const t = JSON.stringify(s), C = { v: 1, rev, t: s.t, m: about(s) }, z = await squeeze(t); if (z) C.z = z; else C.s = JSON.parse(t); return C; };
  const doc = f => V.db.doc(`data/users/${V.uid}/f-${f}`), live = () => V.state === 'ok';
  let miss = 0, busy = 0, timer = 0; const want = new Map(), last = {}, rush = new Set();
  V.push = (s, now) => { want.set(s.f, s); if (now) rush.add(s.f); pump(); if (V.clash && V.clash.f === s.f) UI.clash(); };
  const gap = f => f === (G.mode === 'play' && G.fid) ? GAP : 1500;
  async function pump() {
    clearTimeout(timer); if (!live() || busy || !want.size) return; let s = null, soon = 1e9; const T = Date.now();
    for (const [f, q] of want) { if (V.clash && V.clash.f === f) continue; const w = rush.has(f) && !miss ? (last[f] || 0) + 3000 - T : (last[f] || 0) + (miss ? Math.min(600e3, 8e3 * 2 ** miss) : last[f] ? gap(f) : 0) - T; if (w <= 0) { if (G.mode === 'play' && f === G.fid && last[f] && !(V.act > last[f])) { want.delete(f); rush.delete(f); continue; } s = q; break; } soon = Math.min(soon, w); }
    if (!s) { if (soon < 1e9) timer = setTimeout(pump, soon + 40); return; } busy = 1; const f = s.f; want.delete(f); rush.delete(f);
    try {
      const q = await doc(f).get(), C = q.exists ? q.data() : null; if (q.metadata && q.metadata.fromCache) throw { code: 'unavailable' };
      if (C && C.rev && !seen(f, C)) { V.cloud.set(f, C); want.set(f, s); if (G.mode === 'play' && G.fid === f) { V.clash = { f, C }; UI.clash(); } else last[f] = Date.now() + 1e12; }
      else { const rev = V.id(), B = await pack(s, rev); mark(f, { go: rev }); await doc(f).set(B); mark(f, { rev, go: null, t: s.t, p: s.play || 0 }); V.cloud.set(f, B); last[f] = V.at = Date.now(); miss = 0; }
    } catch (e) {
      if (!want.has(f)) want.set(f, s); last[f] = Date.now(); const k = e && e.code;
      if (k === 'quota_exceeded') V.state = 'full'; else if (k === 'invalid_argument' || k === 'transform_error') V.state = 'shut'; else if (k === 'revoked' || k === 'not_granted' || /^capability/.test(k || '')) V.state = 'lost'; else miss = Math.min(7, miss + 1);
    }
    busy = 0; Bus.emit('vault'); if (want.size) pump();
  }
  /* once the account has answered: whatever is only here, or is ahead here, goes up */
  const settle = () => { if (G.mode !== 'play') Object.assign(sync, notes()); const cur = V.here(); for (const s of [cur, ...V.shelf()]) { if (!s || want.has(s.f)) continue; const C = V.cloud.get(s.f); if (C && (!seen(s.f, C) || sync[s.f].t === s.t)) continue;  if (G.mode === 'play' && s.f === G.fid) continue; want.set(s.f, s); } pump(); };
  V.open = () => V.ready = V.ready || (async () => {
    try {
      const c = window.claude; if (!c || !c.use) return; V.state = 'wait'; const [user, db] = await Promise.all([c.use('user'), c.use('db')]), id = user && db ? await user.id() : null; if (!id) { V.state = 'off'; return; } V.uid = id; V.db = db;
      await new Promise(ok => {
        const late = setTimeout(() => { if (V.state === 'wait') V.state = 'slow'; ok(); Bus.emit('vault'); }, 9000);
        db.collection('data/users/' + id).onSnapshot(q => { const M = new Map(); for (const d of q.docs) { const C = d.data(); if (/^f-/.test(d.id) && C && C.rev && C.m && (C.z || C.s)) M.set(d.id.slice(2), C); } V.cloud = M; if (!q.metadata.fromCache) { clearTimeout(late); if (V.state === 'wait' || V.state === 'slow') { V.state = 'ok'; settle(); } ok(); } Bus.emit('vault'); }, () => { clearTimeout(late); V.state = 'lost'; ok(); Bus.emit('vault'); });
      });
    } catch (e) { V.state = 'off'; }
    Bus.emit('vault');
  })();

  /* ---- the list on the title screen ---- */
  V.list = () => {
    if (G.mode !== 'play') Object.assign(sync, notes());
    const out = [], here = new Map(), cur = V.here(); if (cur) here.set(cur.f, cur); for (const s of V.shelf()) if (!here.has(s.f)) here.set(s.f, s);
    const a = (s, o) => Object.assign({ f: s.f, t: s.t, m: about(s), s, src: 'here' }, o), b = (f, C, o) => Object.assign({ f, t: C.t, m: C.m, src: 'account' }, o);
    for (const [f, s] of here) { const C = V.cloud.get(f); if (!C || seen(f, C)) out.push(a(s, { both: !!C })); else if (!ahead(s)) out.push(b(f, C)); else out.push(a(s, { twin: 1 }), b(f, C, { twin: 1 })); }
    for (const [f, C] of V.cloud) if (!here.has(f)) out.push(b(f, C)); return out.sort((x, y) => y.t - x.t);
  };
  /* put a version aside as a farm of its own. It must be safe before the other one is touched */
  const aside = async s => { s = Object.assign({}, s, { f: V.id(), copy: 1 }); if (!write(SHELF + s.f, s)) await doc(s.f).set(await pack(s, V.id())); else V.push(s, 1); };
  V.take = async e => {
    if (e.src === 'here') { if (e.twin) { const C = V.cloud.get(e.f); await aside(await unpack(C)); mark(e.f, { rev: C.rev, go: null }); } last[e.f] = 0; rush.add(e.f); return e.s; }
    const q = await doc(e.f).get(), C = q.exists ? q.data() : V.cloud.get(e.f), s = await unpack(C); if (!s) throw new Error('unreadable farm'); if (e.twin) { const L = [V.here(), ...V.shelf()].find(s => s && s.f === e.f); if (L) await aside(L); }
    s.f = e.f; wipe(SHELF + e.f); want.delete(e.f); mark(e.f, { rev: C.rev, go: null, t: s.t, p: s.play || 0 }); return s;
  };
  V.remove = async e => { if (e.src === 'here') { wipe(SHELF + e.f); const c = V.here(); if (c && c.f === e.f) wipe(SAVEKEY); want.delete(e.f); } if ((e.src === 'account' || e.both) && V.db) { await doc(e.f).delete(); V.cloud.delete(e.f); if (V.state === 'full') V.state = 'ok'; pump(); } Bus.emit('vault'); };
  /* two versions of the farm that is being played: carry on with this one ('here') or with the other */
  V.choose = async which => {
    const { f, C } = V.clash, o = await unpack(C); if (which === 'here') { if (o) await aside(o); mark(f, { rev: C.rev, go: null }); V.clash = null; saveGame(1); return; }
    if (!o) throw new Error('unreadable farm'); await aside(snapshot()); mark(f, { rev: C.rev, go: null, t: o.t, p: o.play || 0 }); want.delete(f); V.clash = null; o.f = f; switchFarm(o);
  };
  /* for the tests: as if the last push were long ago */
  V.calm = () => { for (const f in last) last[f] = 1; }; V.idle = () => !busy && !want.size;
  V.words = () => ({ ok: 'Your game saves by itself, in this browser and on your account. Open the same link on another device to carry on there.', wait: 'Your game saves by itself, in this browser. Your account has not answered yet.', slow: 'Your game saves by itself, in this browser. Your account has not answered yet.', full: 'Your game saves by itself, in this browser. The store on your account is full: remove a farm you no longer want from the title screen.', shut: 'Your game saves by itself, in this browser. You were invited to look, not to take part, so it cannot be kept on your account.' })[V.state] || 'Your game saves by itself, in this browser.';
  return V;
})();

/* ---- your farms ---- */
const playedFor = s => s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
const agoText = t => { const s = (Date.now() - t) / 1000, d = new Date(t); return s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 72e3 && d.getDate() === new Date().getDate() ? `today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : d.toLocaleDateString([], { day: 'numeric', month: 'long' }); };
const farmPic = m => { try { return urlOf('fm' + JSON.stringify(m.k), () => { const s = body(unpackLook(m.k), 0, 0, 2), c = mkCanvas(30, 34), g = c.getContext('2d'); g.fillStyle = '#56738c'; g.fillRect(0, 0, 30, 34); g.fillStyle = '#6f93a6'; g.fillRect(0, 0, 30, 15); g.drawImage(s, 15 - s.ax, 31 - s.ay); return c; }); } catch (e) { return ''; } };
const farmH = (e, i, acts) => `<div class="farm"><img src="${farmPic(e.m)}" alt="" width="60" height="68"><div><b>${esc(e.m.n)}</b><i>Level ${e.m.l | 0}, ${cap1(SEASONS[e.m.s & 3])} ${e.m.d | 0}, year ${e.m.y | 0}</i><i>${playedFor(+e.m.p || 0)} played, ${agoText(+e.t)}</i>${e.note ? `<u>${esc(e.note)}</u>` : ''}</div>${acts ? `<span>${acts}</span>` : ''}</div>`;
UI.clash = () => {
  const K = Vault.clash; if (!K || UI.modal || P.dead || G.bout || G.sail || G.show || G.fadeDir || G.boss || P.combat > 0) { if (K && UI.modal !== 'clash') { clearTimeout(UI.clT); UI.clT = setTimeout(() => { if (Vault.clash === K && G.mode === 'play') UI.clash(); }, 3000); } return; }
  const me = snapshot(), mine = { t: me.t, m: { n: me.P.name, l: P.lvl, s: G.season, d: G.day, y: G.year, p: G.played, k: me.P.look }, note: 'The one you are playing now' }, other = { t: K.C.t, m: K.C.m, note: 'Saved from another device or window' };
  UI.show('clash', `<div class="panel"><h2>Two versions of this farm</h2><p>It has been played somewhere else as well. Which one do you want to carry on with? The other is kept as a farm of its own, so nothing is lost.</p>${farmH(mine, 0, btnH('This one', 'g', 'data-k="here"'))}${farmH(other, 1, btnH('The other', 'y', 'data-k="there"'))}<p class="foot" id="clw"></p></div>`);
  for (const b of $('modal').querySelectorAll('[data-k]')) b.onclick = async () => { sfx('ui'); $('clw').textContent = 'One moment.'; try { const k = b.dataset.k; await Vault.choose(k); if (k === 'here') { UI.modal = 'x'; UI.close(); toast('The other farm is on your title screen', ['held', { type: 'hoe', m: 'iron' }], 'Kept safe'); } } catch (e) { $('clw').textContent = 'Your account did not answer. Try again in a moment.'; } };
};
