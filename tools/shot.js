/* Drives the real page: node tools/shot.js out.png [w h] [script to run in page after start] */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, w = 1440, h = 900, js = '', wait = 1500, dpr = 1] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
  pg.on('pageerror', e => console.log('PAGEERR', e.message, (e.stack || '').split('\n').slice(0, 6).join(' | '))); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || m.text().startsWith('LOG')) console.log(m.type(), m.text().slice(0, 900)); });
  await pg.goto('file://' + path.join(__dirname, '../index.html')); await pg.waitForTimeout(1800);
  if (js) { const r = await pg.evaluate(js); if (r !== undefined) console.log('RET', JSON.stringify(r)); }
  await pg.waitForTimeout(+wait); await pg.screenshot({ path: out }); await b.close();
})();
