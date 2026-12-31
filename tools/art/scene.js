const KNIGHT_R = [
'.....kkkkkk.....',
'...kkAAaaaakk...',
'..kAAaaaaaaack..',
'..kAaaaaaaaack..',
'..kaaaaaaaaack..',
'..kooooooyyyyk..',
'..kaaacssssSSk..',
'..kaaacssessek..',
'..kaaacssessekk.',
'..kaaacsssssssk.',
'..kcaaNsssssNk..',
'...kkccNNssskk..',
'....kkkkkkkk....',
'...kaAakqrrk....',
'...kaaakrrrRk...',
'...ksskkrrRRk...',
'....kkkooyyk....',
'....kiidddDk....',
'....kiidkddk....',
'....kmllkmllk...',
'....kkkk.kkkk...'];
const SLASH = [
'...........kkk',
'..........kAAk',
'.........kAack',
'........kAack.',
'.......kAack..',
'......kAack...',
'.kk..kAack....',
'kyykkAack.....',
'.kyykack......',
'..kyykk.......',
'.kmkyyk.......',
'kmlkkyyk......',
'kyk..kk.......',
'.k............'];
const at = (g, s, x, y) => g.drawImage(s, Math.round(x - s.ax), Math.round(y - s.ay));
const shadow = (g, x, y, r) => { const d = new Dab(r * 2 + 2, 7); d.disc(r + 1, 3, r, 2.6, 'rgba(30,20,50,.28)'); g.drawImage(d.c, x - r - 1, y - 3); };
const things = (g, L) => { for (const [s, x, y, sh] of L.sort((a, b) => a[2] - b[2])) { if (sh) shadow(g, x, y, sh); at(g, s, x, y); } };
const fenceH = n => { const w = n * 16, d = new Dab(w + 6, 16); d.r(3, 5, w, 3, A.wood[2]).r(3, 5, w, 1, A.wood[3]).r(3, 10, w, 3, A.wood[1]).r(3, 10, w, 1, A.wood[2]); for (let i = 0; i <= n; i++) { d.r(1 + i * 16, 2, 4, 13, A.wood[2]).r(1 + i * 16, 2, 1, 13, A.wood[3]).r(4 + i * 16, 2, 1, 13, A.wood[1]).r(1 + i * 16, 1, 4, 1, A.wood[3]); } return d.ink().out(3, 14); };
const chestS = () => { const d = new Dab(20, 17); d.r(1, 3, 18, 13, A.wood[1]).r(1, 3, 18, 5, A.wood[2]).r(2, 2, 16, 1, A.wood[2]).r(2, 3, 16, 1, A.wood[3]).r(1, 8, 18, 1, A.dark[0]).r(1, 15, 18, 1, A.wood[0]); for (const x of [3, 15]) d.r(x, 2, 2, 14, A.gold[1]).r(x, 2, 1, 14, A.gold[2]); d.r(8, 6, 4, 5, A.gold[2]).r(8, 6, 4, 1, A.gold[3]).r(9, 8, 2, 2, A.dark[0]); return d.ink().out(10, 16); };
const lampS = () => { const d = new Dab(12, 34); d.r(5, 12, 2, 20, A.iron[1]).r(5, 12, 1, 20, A.iron[2]).r(3, 31, 6, 2, A.iron[0]).r(3, 31, 6, 1, A.iron[1]).r(2, 3, 8, 9, A.iron[0]).r(3, 4, 6, 7, A.gold[2]).r(3, 4, 3, 3, A.gold[3]).r(3, 1, 6, 2, A.iron[1]).r(1, 3, 10, 1, A.iron[2]); return d.ink().out(6, 33); };
const wellS = () => { const d = new Dab(34, 40); shingles(d, 0, 2, 6, 28, 2, 32, 11, A.roof); d.r(5, 13, 3, 14, A.wood[1]).r(5, 13, 1, 14, A.wood[2]).r(26, 13, 3, 14, A.wood[1]).r(26, 13, 1, 14, A.wood[2]).r(8, 16, 18, 2, A.wood[2]).r(16, 18, 1, 6, A.cream[1]); d.disc(17, 27, 14, 5, A.stone[3]); d.disc(17, 27, 11, 3.4, A.water[0]); d.r(8, 27, 7, 1, A.water[2]); blocks(d, 3, 28, 28, 10, A.stone, 9, 8, 5); return d.ink().out(17, 38); };
const arc = (g, cx, cy, r0, r1, a0, a1) => { for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) { const q = Math.hypot(x + .5, y + .5), a = Math.atan2(y + .5, x + .5); if (a < a0 || a > a1) continue; const t = (a - a0) / (a1 - a0), th = (r1 - r0) * (.25 + .75 * Math.sin(t * Math.PI) ** .7); if (q > r1 || q < r1 - th) continue; g.fillStyle = q > r1 - 1.6 ? '#ffffff' : t > .55 ? '#dff1ff' : '#a9d3f5'; g.fillRect(cx + x, cy + y, 1, 1); } };
const bar = (g, x, y, w, f, col) => { g.fillStyle = INKS; g.fillRect(x - 1, y - 1, w + 2, 5); g.fillStyle = '#5c2b38'; g.fillRect(x, y, w, 3); g.fillStyle = col[1]; g.fillRect(x, y, Math.round(w * f), 3); g.fillStyle = col[2]; g.fillRect(x, y, Math.round(w * f), 1); };
function sceneHome(f = 0) {
  const W = 320, H = 180, c = mkCanvas(W, H), g = c.getContext('2d'); const M = [
    'gggggggggggggggggggg',
    'gggggggggggggggggggg',
    'gggggggggggggggwwwgg',
    'gggggggggggggggwwwwg',
    'gggggggddgggggggwwwg',
    'gggggggddggggggggggg',
    'ggdddddddddddddddddg',
    'ggdSSSSSdggggggddddg',
    'ggdSSSSsdggggggddddg',
    'ggdsssssdgggggggdddg',
    'ggdddddddggggggggggg',
    'gggggggggggggggggggg']; ground(g, M);
  const L = []; const crop = [TURNIP, TOMATO, WHEAT]; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { if (j === 2 && i > 2) continue; const s = pix(j === 2 ? SPROUT : crop[j], KC); s.ax = s.width >> 1; s.ay = s.height; L.push([s, 3 * 16 + i * 16 + 8, 7 * 16 + j * 16 + 13]); }
  L.push([house(), 128, 80, 0], [portalS(f), 280, 134], [oak(), 26, 62], [pineT(), 58, 44], [oak(A.leaf, 3), 214, 56], [pineT(), 306, 178], [oak(A.leaf, 9), 160, 186], [pineT(), 14, 110], [bush(), 190, 74], [rockS(), 300, 86], [chestS(), 190, 98], [wellS(), 34, 98], [lampS(), 168, 116], [bush(), 220, 170], [rockS(), 24, 172]);
  L.push([fenceH(6), 176, 138], [pix(MAGE, K, { ax: 8, ay: 22 }), 224, 126, 7]); const st = pix(STAFF, K, { ax: 4, ay: 20 }); L.push([st, 214, 126.5]); things(g, L);
  return c;
}
function sceneGate(f = 0) {
  const W = 320, H = 180, c = mkCanvas(W, H), g = c.getContext('2d'); const M = [
    'gggggggggggggggggggg',
    'gggggggggggggggggggg',
    'gggggggggggggggggggg',
    'gggggggggddggggggggg',
    'wwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwww',
    'ggggggggdddggggggggg',
    'ggggggggdddggggggggg',
    'ggggggggddddddddgggg',
    'ggggggggdddddddddggg',
    'gggggggggggggddddggg',
    'gggggggggggggggggggg']; const gg = mkCanvas(W, H + 16), q = gg.getContext('2d'); ground(q, M); g.drawImage(gg, 0, 0);
  /* wall, towers, gate */ const w = wallS(136); g.drawImage(w, -8, 0); g.drawImage(w, 192, 0); const G0 = gateS(); g.drawImage(G0, 160 - 32, 60 - 84); at(g, tower(), 122, 64); at(g, tower(), 198, 64); const B = bridge(2.75); g.drawImage(B, 160 - 26, 58); chain(g, 134, 30, 136, 84); chain(g, 186, 30, 183, 84);
  const L = [[portalS(f), 236, 148], [oak(), 24, 128], [pineT(), 58, 122], [oak(A.leaf, 4), 304, 126], [pineT(), 296, 186], [bush(), 12, 176], [rockS(), 120, 170], [lampS(), 124, 122], [lampS(), 196, 122], [bush(), 200, 178]];
  const kn = pix(KNIGHT_R, K, { ax: 8, ay: 20 }), sl = pix(SLIME, KF, { ax: 8, ay: 12 }), gb = pix(GOBLIN, KF, { ax: 10, ay: 19 }); L.push([kn, 58, 156, 7], [gb, 96, 154, 8], [sl, 88, 176, 8]); things(g, L);
  const sh = pix(SHIELD, K), sw = pix(SLASH, K); g.drawImage(sh, 0, 0, 12, 13, 47, 143, 9, 11); arc(g, 62, 148, 13, 24, -1.25, .75); g.drawImage(sw, 66, 134); bar(g, 86, 128, 20, .55, A.red); bar(g, 79, 160, 18, .8, A.red);
  return c;
}
