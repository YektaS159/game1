'use strict';
/* The look of the game: every sprite is a small grid of letters, one letter for one pixel, coloured from one shared palette.
   Flat colours, a dark outline, no dithering and no soft shading, so that every pixel is meant to be there. */
const INKS = '#2a1726';
/* the palette, dark to light. Everything in the game is painted with these */
const C4 = {
  grass: ['#3f7d3c', '#5ba245', '#77bf4e', '#9ad75f'], leaf: ['#235443', '#34804a', '#57a84c', '#8fd05a'], pine: ['#1c4247', '#28654f', '#3f8a54', '#72b35c'],
  dirt: ['#a46f43', '#c8935a', '#dfb277', '#f0cf98'], soil: ['#5c382f', '#7b4d38', '#986541', '#b58251'], sand: ['#c99a5e', '#e6c484', '#f5dda3', '#fff0c4'],
  stone: ['#4f5470', '#7c839f', '#a6aec1', '#d2d8e1'], rock: ['#57506a', '#7f7a8f', '#a7a4b0', '#d0cfd4'], wood: ['#5b3326', '#885330', '#b47b45', '#dba965'], dark: ['#33202c', '#4e3138', '#6d4742', '#92634f'],
  roof: ['#7a2738', '#b23f3d', '#da6448', '#f3956a'], slate: ['#2c3f78', '#4164ab', '#6391d2', '#a0c6ee'], straw: ['#99652b', '#cf9738', '#eec15a', '#fce39a'],
  water: ['#2b5fa8', '#3c84cc', '#63abe6', '#c3ebfb'], gold: ['#a5611f', '#de9b2e', '#f7ce52', '#fff1a3'], steel: ['#4b536d', '#828ea7', '#b9c4d2', '#f1f5f8'], iron: ['#3b3d50', '#646a80', '#949cae', '#c9d0d8'],
  skin: ['#b4664b', '#e29d70', '#f9c898', '#ffe3c0'], skinB: ['#6b3c30', '#96593d', '#b97a52', '#d99f72'], skinC: ['#8f5440', '#c07d52', '#dda371', '#f3c799'],
  purple: ['#43276a', '#6a40a0', '#9869cf', '#cda4ef'], red: ['#861f38', '#c4333c', '#ec684c', '#fba276'], blue: ['#28407f', '#3b67b7', '#5f9adf', '#a4d2f5'], green: ['#255a45', '#3b8a4d', '#66b454', '#a5db6b'],
  cream: ['#a68f76', '#d6c19d', '#f3e5c5', '#fffbec'], pink: ['#96386a', '#d25f8d', '#f194ac', '#ffd0d0'], leather: ['#5a3529', '#8a573a', '#b5804f', '#d8ab74'], hair: ['#4b2b27', '#7a4a32', '#a56c40', '#c9955a'],
  slime: ['#2c7a4c', '#55b550', '#93dd5f', '#dcffa6'], goblin: ['#2b6650', '#4c9c62', '#80c873', '#bdeb93'], bone: ['#8a7566', '#c3ae8e', '#ebdfb8', '#fffbe0'], night: ['#1b1530', '#332a55', '#54498a', '#8a7dc4'], portal: ['#3d2f9a', '#5f5be0', '#6fb7ff', '#d6fbff'], fire: ['#b8322b', '#ee7429', '#fbbf3a', '#fff3a0']
};
/* rows of letters into a canvas. key: letter to colour. o.flip mirrors it. A dot or a blank is empty */
function pix(rows, key, o = {}) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), c = mkCanvas(w, h), g = c.getContext('2d');
  for (let y = 0; y < h; y++) { const r = rows[y]; for (let x = 0; x < r.length; x++) { const q = r[x]; if (q === '.' || q === ' ') continue; const col = key[q] || (q === 'k' ? INKS : null); if (!col) throw new Error('no colour for "' + q + '" in row ' + y); g.fillStyle = col; g.fillRect(o.flip ? w - 1 - x : x, y, 1, 1); } }
  c.ax = o.ax ?? w >> 1; c.ay = o.ay ?? h; return c;
}
/* three letters of a colour family: light, base, dark */
const tones = (key, L, ramp) => { [key[L[0]], key[L[1]], key[L[2]]] = [ramp[3], ramp[2], ramp[1]]; if (L[3]) key[L[3]] = ramp[0]; return key; };
