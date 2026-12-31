/* Renders the overworld or a mine floor to a PNG: node tools/worldmap.js out.png [x y w h scale season] | mine <floor> */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const a = process.argv.slice(2), out = a.shift() || '/tmp/world.png';
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1600, height: 1400 } });
  pg.on('pageerror', e => console.log('ERR', e.message, e.stack.split('\n').slice(0, 5).join(' | '))); pg.on('console', m => console.log(m.text()));
  await pg.goto('file://' + path.join(__dirname, '../index.html')); await pg.waitForFunction(() => typeof Title !== 'undefined' && document.querySelector('#tn'));
  const t = await pg.evaluate(a => {
    document.body.innerHTML = '<canvas id=c style="image-rendering:pixelated"></canvas>'; document.body.style.cssText = 'margin:0;background:#111;overflow:visible'; document.documentElement.style.overflow = 'visible'; window.requestAnimationFrame = () => 0; if (a[6] === 'bout') Object.assign(Crowd, { on: 1, full: 1, cheer: .55, shut: 1, gates: [.6, 1] });
    const cv = document.getElementById('c'), g = cv.getContext('2d'); let t0 = performance.now();
    if (a[0] === 'mine') { const m = genMine(+a[1], 5); cv.width = m.w * 16; cv.height = m.h * 16; draw(m, 0, 0, m.w, m.h); return 'mine ' + (performance.now() - t0); }
    if (!a.length) { const m = genWorld(), s = 5; const gen = performance.now() - t0; cv.width = m.w * s; cv.height = m.h * s; const C = { 1: '#24508f', 2: '#3a79bd', 3: '#e6c88b', 4: '#5fa64c', 5: '#aa7c4a', 6: '#2f6b45', 7: '#51593d', 8: '#e5f1f7', 9: '#433b44', 10: '#aaa', 11: '#8b5e38', 12: '#777780', 13: '#e8601c', 16: '#b2dde9', 17: '#5e7659', 18: '#5b5a67', 19: '#222' }; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { g.fillStyle = C[m.tile(x, y)] || '#000'; g.fillRect(x * s, y * s, s, s); } for (const p of m.props) { g.fillStyle = p.k === 'tree' ? 'rgba(10,50,30,.8)' : p.k === 'house' || p.k === 'keep' || p.k === 'chapel' ? '#d03030' : 'rgba(255,255,255,.4)'; g.fillRect(p.x / 16 * s - 1, p.y / 16 * s - 1, p.k === 'house' ? 8 : 3, p.k === 'house' ? 8 : 3); } g.font = '9px sans-serif'; for (const q of m.spawns) { g.fillStyle = '#ff0'; g.fillText(q.t, q.x / 16 * s, q.y / 16 * s); } return 'gen ' + gen + ' props ' + m.props.length; }
    const m = genWorld(); m.season = a[5] || 'spring'; cv.width = a[2] * 16; cv.height = a[3] * 16; cv.style.width = a[2] * 16 * (a[4] || 1) + 'px'; t0 = performance.now(); draw(m, +a[0], +a[1], +a[2], +a[3]); return 'draw ' + (performance.now() - t0);
    function draw(m, x0, y0, w, h) {
      for (let cy = Math.floor(y0 / 16); cy <= (y0 + h) / 16; cy++) for (let cx = Math.floor(x0 / 16); cx <= (x0 + w) / 16; cx++) { const X = cx * 256 - x0 * 16, Y = cy * 256 - y0 * 16; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.drawImage(liquid[m.region(cx * 256 + 128, cy * 256 + 128) === 'cinder' || m.pal === 'fire' ? 'lava' : 'water'][0], X + i * 64, Y + j * 64); g.drawImage(m.chunk(cx, cy), X, Y); }
      const ps = m.props.slice().sort((a, b) => a.y - b.y); for (const p of ps) { const s = p.anim ? p.anim(0) : p.spr(); g.drawImage(s, Math.round(p.x - x0 * 16 - s.ax), Math.round(p.y - y0 * 16 - s.ay)); if (p.over) p.over(g, p, p.x - x0 * 16, p.y - y0 * 16); }
      for (const k in NPCS) { const n = NPCS[k], s = body(n.look, 0, 0, 2); if (m.id === 'world') g.drawImage(s, Math.round(n.x * 16 - x0 * 16 - s.ax), Math.round(n.y * 16 - y0 * 16 - s.ay)); }
    }
  }, a);
  console.log(t); await (await pg.$('#c')).screenshot({ path: out }); await b.close();
})();
