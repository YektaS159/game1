/* Renders a contact sheet of the generated art: node tools/sheet.js <which> <out.png> */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const which = process.argv[2] || 'people', out = process.argv[3] || '/tmp/sheet.png', scale = +(process.argv[4] || 4);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  pg.on('pageerror', e => console.log('ERR', e.message, e.stack.split('\n').slice(0, 4).join(' | '))); pg.on('console', m => console.log(m.text()));
  await pg.setContent('<body style="margin:0;background:#6fa35a"><canvas id=c style="image-rendering:pixelated"></canvas>');
  for (const f of ['core', 'forge', 'people', 'beasts', 'props', 'data', 'faces', 'tales', 'goods', 'world', 'tide', 'fx', 'lists', 'straw', 'isle', 'drowned', 'landlord', 'abbot'].filter(f => fs.existsSync(path.join(__dirname, '../js', f + '.js')))) await pg.addScriptTag({ path: path.join(__dirname, '../js', f + '.js') });
  await pg.addScriptTag({ path: path.join(__dirname, 'sheets.js') });
  await pg.evaluate(([w, s]) => { SHEETS[w](document.getElementById('c'), s); }, [which, scale]);
  await (await pg.$('#c')).screenshot({ path: out }); await b.close();
})();
