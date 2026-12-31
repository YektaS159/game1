/* One pretend account store shared by several pretend devices and people, with delays, failures and answers that get lost on the way.
   Used by tools/vault.js (farms) and tools/post.js (the Roll of Honour, letters and parcels). */
const { chromium } = require('playwright'); const path = require('path'); const inject = require('./auto.js');
const URL = 'file://' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/');
/* the account itself lives here, outside every page */
class Account {
  constructor() { this.docs = new Map(); this.mode = {}; this.log = []; this.subs = new Set(); }
  get farms() { return [...this.docs].filter(([k]) => k.startsWith('data/users/')).map(([, v]) => v); }
  async call(dev, op, p, data) {
    const m = this.mode[dev] || {}; await new Promise(r => setTimeout(r, m.lag || 4)); if (m.off) throw { code: 'unavailable' }; if (m.fail && op !== 'list' && op !== 'get') throw { code: m.fail };
    if (op === 'get') return this.docs.has(p) ? this.docs.get(p) : null; if (op === 'list') return [...this.docs].filter(([k]) => k.startsWith(p + '/') && k.split('/').length === p.split('/').length + 1).map(([k, v]) => [k.split('/').pop(), v]);
    this.log.push([dev, op, p]); if (op === 'set') { const n = Buffer.byteLength(data); if (n > 256 * 1024) throw { code: 'invalid_argument' }; this.docs.set(p, data); } if (op === 'del') this.docs.delete(p); for (const f of this.subs) f(); if (m.lost) { m.lost--; throw { code: 'unavailable' }; } return null;
  }
}
const mock = ({ dev, uid }) => {
  const call = (...a) => window.ACCT(dev, ...a).then(s => { const o = JSON.parse(s); if (o.err) throw o.err; return o.ok; }), freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
  const snapOf = (id, s, cache) => { const d = s ? freeze(JSON.parse(s)) : undefined; return Object.freeze({ id, exists: !!s, data: () => d, metadata: { fromCache: !!cache, hasPendingWrites: false } }); }, subs = [];
  const doc = p => { if (p.split('/').length % 2) throw new TypeError('odd ' + p); return { path: p, id: p.split('/').pop(), get: async () => snapOf(p.split('/').pop(), await call('get', p)), set: async d => { await call('set', p, JSON.stringify(d)); }, delete: async () => { await call('del', p); } }; };
  const collection = p => { if (p.split('/').length % 2 === 0) throw new TypeError('even ' + p); const look = async () => { const L = await call('list', p); return Object.freeze({ docs: L.map(([i, s]) => snapOf(i, s)), size: L.length, empty: !L.length, metadata: { fromCache: false } }); }; const query = tests => { const some = async () => { const q = await look(), D = q.docs.filter(d => tests.every(t => t(d.data()))); return Object.freeze({ docs: D, size: D.length, empty: !D.length, metadata: q.metadata }); }; return { get: some, where: (k, op, v) => { if (op !== '==') throw new TypeError(op); return query([...tests, d => d && d[k] === v]); }, limit: () => query(tests), onSnapshot(f) { let on = 1; const go = async () => { if (!on) return; try { f(await some()); } catch (e) { setTimeout(go, 200); } }; subs.push(go); go(); return () => { on = 0; }; } }; }; return Object.assign(query([]), { doc: i => doc(p + '/' + i), add: async d => { const id = Math.random().toString(36).slice(2, 12); await call('set', p + '/' + id, JSON.stringify(d)); return { id }; } }); };
  window.TELL = () => subs.forEach(f => f()); const db = { doc, collection }, user = { id: async () => uid }; window.claude = { use: async n => n === 'db' ? db : n === 'user' ? user : null };
};
let browser; const errs = [];
/* a device is a browser profile of its own; opening it again keeps what it had stored */
class Device {
  constructor(A, name, o = {}) { this.A = A; this.name = name; this.o = o; }
  async open(wait = true) { if (!this.c) { this.c = await browser.newContext({ viewport: this.o.size || { width: 1100, height: 680 } }); await this.c.exposeFunction('ACCT', async (...a) => { try { return JSON.stringify({ ok: await this.A.call(...a) }); } catch (e) { return JSON.stringify({ err: { code: e.code || 'unavailable' } }); } }); await this.c.addInitScript(mock, { dev: this.name, uid: this.o.uid || 'me' }); } const p = this.p = await this.c.newPage(); p.on('pageerror', e => errs.push(this.name + ': ' + e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(this.name + ': ' + m.text().slice(0, 200)); }); this.f = () => p.evaluate(() => TELL()).catch(() => { }); this.A.subs.add(this.f); await p.goto(URL); await p.waitForFunction(() => typeof Title !== 'undefined' && document.querySelector('#tn')); await p.evaluate(inject); if (wait) await this.until(() => Vault.state !== 'wait'); return this; }
  async shut() { this.A.subs.delete(this.f); await this.p.close(); this.p = null; }
  ev(f, a) { return this.p.evaluate(f, a); }
  until(f, a, t = 9000) { return this.p.waitForFunction(f, a, { timeout: t }).then(() => true, () => false); }
  /* a new farm, with a number of gold to tell versions apart */
  async fresh(gold, name = 'Ada') { await this.ev(([g, n]) => { startGame(null, { name: n, look: heroLook(Title.opt), weapon: 'sword' }); timers.length = 0; P.gold = g; }, [gold, name]); await this.idle(); await this.earn(gold); }
  async go() { await this.p.click('#tc'); await this.until(() => G.mode === 'play'); await this.idle(); }
  /* ten minutes of play. Pushes wait three seconds between them, so the page is told that the last one is long ago */
  async earn(gold, push = 1) { await this.ev(([g, n]) => { if (UI.modal && UI.modal !== 'clash') UI.close(); P.gold = g; G.played += 600; Vault.act = Date.now() + 1; Vault.calm(); saveGame(n); }, [gold, push]); if (push) await this.idle(); }
  async idle() { await this.p.waitForTimeout(40); await this.until(() => Vault.idle() || Vault.clash, null, 1200); }
  gold() { return this.ev(() => G.mode === 'play' ? Math.round(P.gold) : null); }
  list() { return this.ev(() => Vault.list().map(e => [e.m.g, e.src, e.twin ? 'twin' : e.m.c ? 'copy' : ''].join(' ').trim())); }
}
const run = async T => {
  const want = (process.argv[2] || Object.keys(T).join()).split(','); browser = await chromium.launch(); let bad = 0;
  for (const k of want) { let r; try { r = await T[k](); } catch (e) { r = { ok: false, threw: e.message.split('\n')[0] }; } if (!r.ok) bad++; console.log((r.ok ? 'ok     ' : 'FAILED ') + k + '  ' + JSON.stringify(r)); for (const c of browser.contexts()) await c.close().catch(() => { }); }
  for (const e of [...new Set(errs)]) console.log('PAGEERR', e); console.log('errors:', errs.length, 'failed:', bad); await browser.close(); process.exit(bad || errs.length ? 1 : 0);
};
module.exports = { Account, Device, run, bare: () => browser.newContext({ viewport: { width: 1100, height: 680 } }) };
