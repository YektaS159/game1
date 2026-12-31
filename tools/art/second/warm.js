/* second look: warmer colours, and outlines that take the colour of what they go round */
Object.assign(C4, {
  grass: ['#4f8a35', '#72ad3e', '#8fc64a', '#b4dc63'], leaf: ['#2f5e2c', '#4c8b35', '#77b340', '#b3d95a'], pine: ['#27503a', '#3a7443', '#5a9a48', '#93c25c'],
  dirt: ['#b07a48', '#d19c60', '#e6bd80', '#f5d9a4'], soil: ['#6b412e', '#8d5a3a', '#ab7347', '#c79059'], sand: ['#cf9f60', '#ebca89', '#f8e1aa', '#fff3cc'],
  stone: ['#6b6470', '#968e93', '#bcb4b0', '#e0d9cf'], rock: ['#665b64', '#8f8488', '#b5aaa8', '#dcd3ca'], wood: ['#6d3f28', '#9c6237', '#c98d4e', '#ecbb74'], dark: ['#4a2e2a', '#67433a', '#875d4b', '#a97d62'],
  roof: ['#8c3a31', '#c1553a', '#e37c4c', '#f7ab70'], slate: ['#3c5687', '#5a7fb6', '#83acd8', '#bcdaf0'], straw: ['#a06c2c', '#d5a03e', '#f0c763', '#fde7a2'],
  water: ['#3a7bb0', '#4f9fd0', '#7cc3e6', '#d2f1f8'], gold: ['#a8671f', '#e0a232', '#f9d35a', '#fff3b0'], steel: ['#5b6076', '#929bb0', '#c4ccd6', '#f6f8f8'], iron: ['#4c4a58', '#75757f', '#a3a3aa', '#d6d4d2'],
  skin: ['#b96f4e', '#e8a676', '#fccf9f', '#ffe9cb'], purple: ['#543474', '#7d50a6', '#a87ad0', '#d8b4ee'], red: ['#8f2b34', '#cc4438', '#ef7a50', '#fdb582'], blue: ['#33508a', '#4d7bbd', '#7aabe0', '#b8dcf4'], green: ['#3a6437', '#56903f', '#84b94b', '#bfe06c'],
  cream: ['#b0957a', '#dcc7a2', '#f7e9ca', '#fffdf2'], pink: ['#a34a6c', '#d9708d', '#f6a4ae', '#ffd9d4'], leather: ['#6d4130', '#9b673f', '#c48f58', '#e4ba82'], hair: ['#5a3529', '#8b5735', '#b67c45', '#d9a861'], goblin: ['#3c6b45', '#5f9c51', '#90c663', '#c9ea8c'], slime: ['#3f7a35', '#66b544', '#a0dc58', '#e4ffb0'], bone: ['#94796a', '#ccb593', '#efe3bd', '#fffce8'], night: ['#2b2036', '#46385a', '#6c5b86', '#a294bb']
});
const DARKB = [74, 40, 38];
/* the ink round a shape becomes a dark shade of the shape itself */
function soften(c, deep = .5) {
  const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), a = im.data, o = new Uint8ClampedArray(a), I = [0x2a, 0x17, 0x26], ink = i => a[i + 3] > 200 && a[i] === I[0] && a[i + 1] === I[1] && a[i + 2] === I[2];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!ink(i)) continue; let r = 0, gg = 0, b = 0, n = 0, edge = 0; for (let R = 1; R < 3 && !n; R++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) { edge = 1; continue; } const j = (Y * w + X) * 4; if (a[j + 3] < 200) { edge = 1; continue; } if (ink(j)) continue; const q = dx && dy ? 1 : 2; r += a[j] * q; gg += a[j + 1] * q; b += a[j + 2] * q; n += q; } if (!n) { o[i] = DARKB[0]; o[i + 1] = DARKB[1]; o[i + 2] = DARKB[2]; continue; } const k = edge ? deep : deep - .14; o[i] = r / n * (1 - k) * .72 + DARKB[0] * k; o[i + 1] = gg / n * (1 - k) * .66 + DARKB[1] * k; o[i + 2] = b / n * (1 - k) * .74 + DARKB[2] * k; }
  im.data.set(o); g.putImageData(im, 0, 0); return c;
}
