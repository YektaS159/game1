/* Renders the Isle of Knell to a PNG at any state of the tide: node tools/islemap.js out.png [level 0.05-0.8] [x y w h] [season] [scale] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const a = process.argv.slice(2), out = a.shift() || '/tmp/isle.png';
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1800, height: 1540 } });
  pg.on('pageerror', e => console.log('ERR', e.message, e.stack.split('\n').slice(0, 5).join(' | '))); pg.on('console', m => console.log(m.text()));
  await pg.setContent('<body style="margin:0;background:#111"><canvas id=c style="image-rendering:pixelated"></canvas>');
  for (const f of ['core', 'forge', 'people', 'beasts', 'props', 'data', 'world', 'tide', 'fx', 'lists', 'isle']) if (fs.existsSync(path.join(__dirname, '../js', f + '.js'))) await pg.addScriptTag({ path: path.join(__dirname, '../js', f + '.js') });
  const t = await pg.evaluate(a => {
    window.reduceMotion = true; window.G = { clock: 1.7, season: 0, stats: { isle: { beds: [{ id: 'samphire', n: 0 }, { id: 'dulse', n: 0 }, { id: 'seakale', n: 0 }, { id: 'oyster', n: 0 }] } } }; const L = +a[0] || .05, [x0, y0, w, h] = a.length > 4 ? a.slice(1, 5).map(Number) : [0, 0, ISLE.w, ISLE.h], k = +a[6] || 1; Tide.L = Tide.wet = L;
    let t0 = performance.now(); const m = window.dressIsle || typeof dressIsle === 'function' ? dressIsle(genIsle(a[5] || 'spring')) : genIsle(a[5] || 'spring'), gen = performance.now() - t0; G.map = m; const cv = document.getElementById('c'), g = cv.getContext('2d'); cv.width = w * 16; cv.height = h * 16; cv.style.width = w * 16 * k + 'px'; g.imageSmoothingEnabled = false; t0 = performance.now(); let n = 0;
    for (let cy = Math.floor(y0 / 16); cy <= (y0 + h - .01) / 16; cy++) for (let cx = Math.floor(x0 / 16); cx <= (x0 + w - .01) / 16; cx++) if (cx >= 0 && cy >= 0 && cx * 16 < m.w && cy * 16 < m.h) { g.drawImage(m.chunk(cx, cy), cx * 256 - x0 * 16, cy * 256 - y0 * 16); n++; } const ch = (performance.now() - t0) / n; t0 = performance.now(); drawSea(g, m, x0 * 16, y0 * 16, w * 16, h * 16); const sea = performance.now() - t0;
    const ps = m.props.slice().sort((a, b) => a.y - b.y); for (const p of ps) { const s = p.anim ? p.anim(0) : p.spr(); const d = sunkPx(Tide.depth(p.x, p.y, m), 40), X = Math.round(p.x - x0 * 16 - s.ax), Y = Math.round(p.y - y0 * 16 - s.ay); g.drawImage(s, 0, 0, s.width, d ? Math.max(1, s.ay - d) : s.height, X, Y, s.width, d ? Math.max(1, s.ay - d) : s.height); if (p.over) p.over(g, p, p.x - x0 * 16, p.y - y0 * 16); }
    return `gen ${gen | 0} ms, chunk ${ch | 0} ms, sea ${sea | 0} ms for ${w * h * 256} px, props ${m.props.length}`;
  }, a);
  console.log(t); await (await pg.$('#c')).screenshot({ path: out }); await b.close();
})();
