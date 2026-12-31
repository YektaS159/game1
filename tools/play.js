/* Automated playtest: drives the real page and saves screenshots. node tools/play.js <scenario> [w h dpr] */
const { chromium } = require('playwright'); const path = require('path');
const SC = require('./scenes.js');
(async () => {
  const [name = 'all', w = 1440, h = 900, dpr = 1] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), cx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, hasTouch: +w < 700 }), pg = await cx.newPage(); let errs = 0;
  pg.on('pageerror', e => { errs++; console.log('PAGEERR', e.message, (e.stack || '').split('\n').slice(0, 7).join(' | ')); }); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errs++; console.log(m.type(), m.text().slice(0, 900)); } });
  await pg.goto('file://' + path.join(__dirname, '../index.html')); await pg.waitForTimeout(1200); const shot = async n => { await pg.screenshot({ path: `/tmp/p_${n}.png` }); };
  const list = name === 'all' ? Object.keys(SC) : name.split(','); for (const k of list) { const t = Date.now(); try { const r = await SC[k](pg, shot); console.log(k, 'ok', Date.now() - t + 'ms', r === undefined ? '' : JSON.stringify(r)); } catch (e) { errs++; console.log(k, 'FAILED', e.message.slice(0, 500)); } }
  console.log('errors:', errs); await b.close();
})();
