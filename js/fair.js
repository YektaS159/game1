'use strict';
/* The Year's Revels: on the fourth day of every season the whole town stops work and plays at something.
   Here are the calendar, Ambrose Jape who runs it, and the stage that all four games are played on. The games: cheese.js, maypole.js, siege.js, snowwar.js. What the square looks like on the day: square.js. */
const FAIRDAY = 4, FAIROPEN = 9 * 60, FAIRSHUT = 22 * 60, RIBBON = ['No ribbon', 'Bronze ribbon', 'Silver ribbon', 'Gold ribbon'];
/* the four, in the order of the seasons. Each game file adds its own play(), pic(), how() and what the numbers mean */
const FAIRS = [
  { k: 'cheese', n: 'The Cheese Roll', d: 'A cheese goes down a hill, and so does everybody else.' },
  { k: 'pole', n: 'The Ribbon Dance', d: 'Eight ribbons, one pole, and a tune that will not wait for you.' },
  { k: 'siege', n: 'The Gourd Siege', d: 'One castle made of planks. One trebuchet. No survivors, all of them straw.' },
  { k: 'snow', n: 'The Snow War', d: 'The Town against the Watch. It has been a draw since the year dot.' }
];
const FAIR = k => FAIRS.find(f => f.k === k);
const fairS = () => { const S = G.stats.fair && typeof G.stats.fair === 'object' ? G.stats.fair : G.stats.fair = {}; for (const k of ['best', 'rib', 'got', 'runs', 'last']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; return S; };
const fairDay = () => G.day === FAIRDAY, fairHours = () => fairDay() && G.time >= FAIROPEN && G.time < FAIRSHUT, fairNow = () => FAIRS[G.season];
/* days until this festival comes round: 0 is today */
const fairIn = i => { const y = SEASON_LEN * 4, t = i * SEASON_LEN + FAIRDAY - (G.season * SEASON_LEN + G.day); return (t + y) % y; };
const fairFee = k => fairS().runs[k] ? 40 + P.lvl * 5 : 0;

/* ================= Ambrose Jape ================= */
HELMS.revel = (p, v, b) => {
  p.part(q => { q.cap(-2, -26 + b, -8, -29 + b, 3.8, 2.8, R.yellow).cap(-8, -29 + b, -12, -23 + b, 2.8, 1.3, R.yellow); q.ell(-12.4, -21 + b, 1.7, 1.7, R.gold); });
  p.part(q => { q.cap(2, -26 + b, 8, -29 + b, 3.8, 2.8, R.red).cap(8, -29 + b, 12, -23 + b, 2.8, 1.3, R.red); q.ell(12.4, -21 + b, 1.7, 1.7, R.gold); });
  p.part(q => q.ell(0, -23.6 + b, 7.2, 5.2, R.purple, { clip: (x, y) => y < 1.4 })); p.rect(-7, -23 + b, 14, 2, (i, j) => R.gold[j ? 2 : 4]);
};
/* the hats that a gold ribbon wins. Their armour grows with whoever is under them, and each knows one trick */
HELMS.wheelhat = (p, v, b) => { p.part(q => q.ell(0, -23.6 + b, 10.4, 4.6, R.orange)); p.part(q => { q.ell(0, -26.4 + b, 10.4, 4.6, R.yellow, { b: .1 }); }); if (v === 1) p.poly([[1, -27 + b], [11, -30 + b], [11, -23 + b], [3, -24 + b]], [R.black[1]], .5); for (const [x, y] of [[-6, -27], [-1, -29], [4, -26], [7, -28], [-2, -25]]) p.ell(x, y + b, 1.5, .9, [R.orange[1]]); p.rect(-9, -24 + b, 19, 1, R.red[2]); };
HELMS.dancer = (p, v, b) => { const C = [R.red, R.white, R.yellow, R.pink, R.blue]; if (v !== 0) p.part(q => { q.cap(v === 1 ? -6 : -3, -21 + b, v === 1 ? -11 : -5, -9 + b, 1.2, 1, R.red).cap(v === 1 ? -6 : 3, -21 + b, v === 1 ? -8 : 5, -8 + b, 1.2, 1, R.blue); }); else p.part(q => { q.cap(-7, -20 + b, -10, -10 + b, 1.1, .9, R.red).cap(7, -20 + b, 10, -11 + b, 1.1, .9, R.blue); }); p.part(q => { for (let i = 0; i < 7; i++) { const x = -6.4 + i * 2.13; q.ell(x, -23.4 + b - Math.sin(i / 6 * Math.PI) * 2.6, 2.1, 2, C[(i + v) % 5]); } }); for (let i = 0; i < 7; i++) p.dot(-6.4 + i * 2.13, -23.4 + b - Math.sin(i / 6 * Math.PI) * 2.6, R.gold[4]); };
HELMS.lantern = (p, v, b) => { p.part(q => { q.cap(0, -31 + b, 2, -34 + b, 1.6, 1, R.green); }); p.part(q => { q.ell(-4.4, -22 + b, 5, 7.4, R.orange).ell(4.4, -22 + b, 5, 7.4, R.orange); q.ell(0, -22 + b, 5.6, 7.8, R.orange, { b: .1 }); }); if (v === 2) return; const f = v === 1 ? 4 : 0, Y = R.yellow[4], D = R.brown[0]; for (const s of v === 1 ? [0] : [-1, 1]) { const x = f + s * 4 - (s > 0 ? 1 : 2); p.rect(x, -23 + b, 4, 1, D).rect(x, -22 + b, 4, 2, D).rect(x + 1, -24 + b, 2, 1, D).rect(x + 1, -22 + b, 2, 1, Y); } for (let x = -5; x < 6; x++) if (x + f < 9 && (v === 0 || x > -4)) { p.rect(x + f, -18 + b + (x & 1), 1, 2, D); if (x % 2 === 0 && Math.abs(x) < 5) p.dot(x + f, -17 + b, Y); } };
HELMS.snowhat = (p, v, b) => { p.part(q => q.ell(0, -23.6 + b, 9.4, 2.7, R.black, { d: .5 })); p.part(q => q.poly([[-5.6, -24 + b], [-6, -35 + b], [6, -35 + b], [5.6, -24 + b]], R.black, (x) => .72 - (x + 5) * .05)); p.rect(-6, -27 + b, 12, 2, (i, j) => R.red[j ? 2 : 3]); p.ell(0, -35 + b, 6.4, 2, R.snow || R.white); for (const [x, y] of [[-7, -24], [6, -25], [-3, -24]]) p.ell(x, y + b, 2, 1, R.white); if (v !== 2) { if (v === 1) p.rect(5, -19 + b, 3, 2, R.orange[3]).rect(8, -19 + b, 3, 1, R.orange[2]); else p.rect(-1, -19 + b, 3, 2, R.orange[3]).rect(0, -17 + b, 2, 1, R.orange[2]).dot(-1, -19 + b, R.orange[4]); } };
const fairHat = (id, name, type, trick, desc, o) => item(id, Object.assign({ name, type: 'armor', slot: 'helm', def: 3, grow: .42, lvl: 1, stack: 1, val: 1200, trick, ic: ['hat', { type }], look: { helm: type }, desc }, o));
fairHat('hat_cheese', 'The Big Cheese', 'wheelhat', 'cheese', 'You walk 8% faster in it, and rats regard you as something holy.', { spd: .08 });
fairHat('hat_dancer', 'The Dancer\'s Crown', 'dancer', 'dance', 'Your wounds close by themselves, and special moves take a quarter less energy.');
fairHat('hat_lantern', 'The Lantern Head', 'lantern', 'lantern', 'It lights your way. The dead do not care for the expression on it, and take a fifth more from you.', { candle: 1 });
fairHat('hat_snow', 'The Snowman\'s Hat', 'snowhat', 'snow', 'The cold cannot tell you apart from itself. Whoever hits you is chilled to the bone.', { hp: 15 });
const wearing = t => P.trick === t;
SCENES.revels = p => {
  p.rect(0, 0, 72, 72, (i, j) => ((i + (j >> 3)) / 10 | 0) % 2 ? R.cream[2 + (hash2(i, j) > .9 ? 1 : 0)] : R.red[2]); const C = [R.yellow, R.teal, R.purple, R.green, R.orange];
  for (let i = 0; i < 72; i++) p.dot(i, 7 + Math.sin(i / 72 * Math.PI) * 6, R.brown[1]); for (let i = 0; i < 8; i++) { const x = i * 9 + 4, y = 7 + Math.sin(x / 72 * Math.PI) * 6; p.poly([[x - 4, y], [x + 4, y], [x, y + 9]], C[i % 5], .62); }
  p.rect(60, 22, 1, 8, INK); p.ell(60.5, 35, 5, 6, R.yellow, { b: .2 }); p.rect(56, 29, 10, 2, R.gold[2]).rect(56, 40, 10, 2, R.gold[1]);
};
FACES.jape = ['revels', (p, m, o, s) => {
  const S = R.skinA, H = R.orange; neck(p, S, 6.2); chest(p, R.purple); for (const [x, y, r] of [[10, 64, R.yellow], [18, 67, R.teal], [57, 63, R.red], [63, 69, R.green], [50, 69, R.yellow]]) p.part(q => q.poly([[x - 4, y - 4], [x + 4, y - 3], [x + 3, y + 5], [x - 5, y + 4]], r, .6));
  p.part(q => { for (let i = 0; i < 11; i++) q.ell(16 + i * 3.9, 55 + Math.sin(i / 10 * Math.PI) * 4 + (i % 2) * 1.8, 3.2, 4.6, R.white, { d: .4 }); });
  headAt(p, S, 'long', { W: 14.4, H: 38 }); earAt(p, S); blush(p, S, R.red, .5);
  p.part(q => { for (const [x, y, r] of [[18, 24, 4.4], [17, 30, 4], [19, 36, 3.2], [48, 22, 3.6]]) q.ell(x, y, r, r, H, { d: .8 }); });
  p.part(q => { q.cap(22, 9, 9, 3, 6, 4.4, R.yellow).cap(9, 3, 4, 17, 4.4, 2.2, R.yellow); }); p.part(q => q.ell(4, 21, 3, 3, R.gold)); p.dot(4, 23, INK);
  p.part(q => { q.cap(45, 9, 58, 4, 6, 4.2, R.red).cap(58, 4, 66, 16, 4.2, 2, R.red); }); p.part(q => q.ell(66, 20, 3, 3, R.gold)); p.dot(66, 22, INK);
  p.part(q => q.poly([[17, 21], [18, 11], [26, 4], [36, 2], [46, 5], [51, 12], [51, 20], [44, 16.4], [34, 15.4], [25, 17.4]], R.purple, (x, y) => .86 - (x - 17) * .014)); p.part(q => { for (let i = 0; i < 9; i++) q.ell(18.6 + i * 4, 18.6 - Math.sin(i / 8 * Math.PI) * 3.4, 2, 1.8, R.gold); });
  eyes(p, S, { c: R.teal, h: 6, beam: 1, age: 2 }, m, s); brows(p, { y: 23.6, up: 2.8, th: 1.1, lift: 1.4 }, H, m); nose(p, S, 'long'); mouth(p, S, { w: 11, x: 32, y: 43, grin: 1, lip: R.red }, m, o); if (m === 0 && !o) p.dot(43, 42, S[0]).dot(44, 41, S[1]);
  p.part(q => { q.cap(37, 40.2, 29, 41, 1.8, 1.3, H).cap(29, 41, 23.4, 37.4, 1.3, .9, H).cap(23.4, 37.4, 26, 34.8, .9, .7, H); q.cap(38.8, 40.2, 45, 40.8, 1.8, 1.2, H).cap(45, 40.8, 49.4, 37, 1.2, .9, H).cap(49.4, 37, 47, 34.4, .9, .7, H); });
}];
NPCS.jape = {
  tone: 1.36, name: 'Ambrose Jape', role: 'Master of Revels', x: 98.9, y: 103.3, look: L_({ skinR: R.skinA, hair: 'curly', hairR: R.orange, top: 'tunic', topR: R.purple, legR: R.yellow, bootR: R.red, helm: 'revel', capeR: R.patch }), loves: ['wheel', 'rose'], likes: ['ale', 'pie', 'strawberry', 'cheese', 'honey'],
  talk: ['A quiet square is only an audience that has not been told.', 'I was booed once for eleven minutes. I timed it. It is still the longest run that I have ever had.', 'The castle pays me by the smile. I count them myself, so it comes out about right.', 'People say that nobody likes a maypole. And yet, take the maypole away! I did. They were very cross.', 'This hat has been in four fires and one christening.', 'I never repeat a joke. I bring it back by popular demand.'],
  extra: () => fairHours() ? [[`Take part: ${fairNow().n.replace(/^The /, 'the ')}`, () => fairOffer(fairNow().k, 1), 'g'], ['The Year\'s Revels', () => UI.revels()]] : [['The Year\'s Revels', () => UI.revels(), 'g']]
};
HELLO.jape = 'STOP! Hold that face. Marvellous. That is what they will all look like. Ambrose Jape, Master of Revels, by appointment to the castle. The appointment was some time ago. Four festivals a year, on the fourth day of every season, and if you cannot wait, and nobody can, I shall put on a rehearsal of any of them whenever you like.';
HAND.jape = ['MY DEAR, DEAR @,', 'Ambrose Jape, Master of Revels'];
TRICK.jape = 'Rehearsals are free, and everybody at them claps';
FRIENDLY.jape = [['I am told that we are friends. I have had it put on the posters. In my line of work one has a public, which is not the same thing at all, because a public goes home. Enclosed is a pie that was thrown at me with real affection.', [['pie', 1], ['rose', 1]]], 'I shall tell you why I cannot abide a quiet square. When I was small I had a brother who laughed at everything. Doors. Soup. And then one winter there was nobody in the house laughing, and I found that I could not stand it, and I went out into the road and I juggled. I have been out in the road ever since. You never clap out of politeness, and so I should like you to have all of your rehearsals on the house.'];
Object.assign(MAIL, {
  fair0: ['jape', 'TOMORROW! In the town square, from nine in the morning, THE CHEESE ROLL. One hill, one cheese, and as many knees as you can bring. There are ribbons, there are prizes, and there is a hat. No experience is necessary. No experience has ever helped.', []],
  fair1: ['jape', 'TOMORROW! In the town square, from nine in the morning, THE RIBBON DANCE. You will want a partner. I say this every year, and every year somebody brings a goat. Bring a person. You may also bring the goat.', []],
  fair2: ['jape', 'TOMORROW! In the town square, from nine in the morning, THE GOURD SIEGE. If you have grown anything large, round and regrettable, bring it along, and we shall throw it at a castle. The real castle has asked me to say that it is a different castle.', []],
  fair3: ['jape', 'TOMORROW! In the town square, from nine in the morning, THE SNOW WAR. The Town against the Watch. Captain Vane has been out measuring the wind. Wear something warm, and something under it that you do not mind getting snow down.', []]
});

/* ================= the stage =================
   A game fills the whole picture, as the crossing by boat does, and the valley stands still behind it. A game is an object:
   { k, song, pads: [['go', 'Jump'], ['alt', 'Shove']], joy, begin(), tick(dt), draw(g, w, h), over(o, u, W, H), press(c), release(c), end() }.
   Its places are its own. stageCam says where its camera is, and part, burst, floatText and drawHuman all work as they do outdoors. */
const Held = {}, STAGEKEYS = { ' ': 'go', enter: 'go', e: 'alt', q: 'alt', shift: 'alt', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
function stagePress(c, down) { const S = G.show; if (!down) { if (Held[c]) { Held[c] = 0; if (S && !UI.modal && S.release) S.release(c); } return; } if (!S || UI.modal || G.fadeDir > 0 || Held[c]) return; Held[c] = 1; if (S.press) S.press(c); }
function stageKey(k, down) { if (down && k === 'escape') { stageAsk(); return; } if (STAGEKEYS[k]) stagePress(STAGEKEYS[k], down); }
function stagePoint(e, down) {
  const r = View.c.getBoundingClientRect(), S = G.show; Input.mx = e.clientX - r.left; Input.my = e.clientY - r.top; if (!S || UI.modal) return; if (down && S.tap && !S.cd && S.tap(Input.mx, Input.my)) return; if (e.pointerType === 'touch') { if (down && S.joy) touchDown(e); else if (!S.joy) stagePress('go', down); return; } stagePress(e.button === 2 ? 'alt' : 'go', down);
}
function stagePad(now, hit, was) { for (const [i, c] of G.show.padmap || [[0, 'go'], [7, 'go'], [1, 'alt'], [2, 'alt'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']]) if (hit(i)) stagePress(c, 1); else if (!now[i] && was[i]) stagePress(c, 0); if (hit(9)) stageAsk(); }
/* where the game's camera is: the top left corner, in the game's own places */
function stageCam(x, y) { const q = G.set.shake && !reduceMotion ? FX.shake : 0; if (q) { x += (rnd() - .5) * q * 1.3; y += (rnd() - .5) * q * 1.3; } View.cx = Math.floor(x); View.cy = Math.floor(y); View.ox = -Math.round((x - View.cx) * View.S); View.oy = -Math.round((y - View.cy) * View.S); }
function stageBox() {
  let b = $('stage'); if (b) return b; b = document.createElement('div'); b.id = 'stage'; b.innerHTML = '<button id="stx" aria-label="Leave the game"></button><div id="stp"></div>'; $('modal').before(b); $('stx').onclick = () => { sfx('ui'); stageAsk(); }; return b;
}
function stagePads(L) {
  const b = $('stp'); b.innerHTML = L.map(([c, t]) => `<button class="tb st-${c}" data-c="${c}">${t}</button>`).join(''); for (const e of b.querySelectorAll('[data-c]')) {
    const up = () => { e.classList.remove('on'); stagePress(e.dataset.c, 0); }; e.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); sndInit(); if (!Input.touch && q.pointerType === 'touch') { Input.touch = true; document.body.classList.add('touch'); } e.classList.add('on'); stagePress(e.dataset.c, 1); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, up);
  }
}
function openStage(S) {
  if (G.show || G.sail || G.fadeDir) return false; UI.modal = 'x'; UI.close(); fadeTo(() => {
    G.fish = null; P.horse = 0; P.act = P.atk = null; P.roll = 0; for (const k in Held) delete Held[k]; for (const k of ['p', 'text', 'rings', 'slashes', 'bolts']) FX[k].length = 0; FX.shake = FX.stop = FX.flash = 0; Input.use = false; Input.tap = 0;
    stageBox(); stagePads(S.pads || []); $('stage').append($('joy')); S.t = 0; S.cd = S.count ?? 3.4; S.says = []; G.show = S; document.body.classList.add('showing'); if (S.begin) S.begin(); Snd.want = S.song || 'town';
  }); return true;
}
/* back to the valley as it was. Nothing in the world has moved */
function stageOver() { if (joy) { joy = null; Input.jx = Input.jy = 0; $('joy').classList.remove('on'); } if ($('stage')) { $('pads').prepend($('joy')); $('stp').innerHTML = ''; } if (G.show && G.show.end) G.show.end(); G.show = null; for (const k of ['p', 'text', 'rings', 'slashes', 'bolts']) FX[k].length = 0; FX.shake = FX.stop = FX.flash = 0; document.body.classList.remove('showing'); View.snap = 1; }
function stageAsk() { const S = G.show; if (!S || S.over_ || UI.modal || G.fadeDir) return; UI.ask('Leave the game?', S.real ? 'You can have another go for as long as the festival lasts.' : 'It is only a rehearsal. Jape will hardly cry at all.', [['Carry on', null], ['Leave', () => fadeTo(() => { stageOver(); G.region = null; })]]); }
/* a game is finished: r is { rib: 0-3, score, lines: [[label, value]…], say, mood } */
function stageEnd(r) { const S = G.show; if (!S || S.over_) return; S.over_ = 1; const go = () => { if (G.fadeDir) { later(.2, go); return; } fadeTo(() => { stageOver(); G.region = null; fairResult(S.k, S.real, r, S); }); }; go(); }
const stageSay = (a, s, t = 2.6) => { const S = G.show; if (!S) return; S.says = S.says.filter(q => q.a !== a); S.says.push({ a, s, t, h: a.sayH || 36 }); };
function stageTick(dt) {
  const S = G.show; Snd.want = S.song || 'town'; if (UI.modal || G.fadeDir > 0) { if (S.idle) S.idle(dt); return; } if (S.cd > 0) { const n = Math.ceil(S.cd); S.cd -= dt; const m = Math.ceil(S.cd); if (S.wait) S.wait(dt); if (m !== n && m >= 0 && m < 3 && !S.quiet) sfx(m ? 'count' : 'countgo'); if (S.cd > 0) { updateFX(dt); return; } S.cd = 0; S.t = 0; if (S.start) S.start(); }
  S.t += dt; S.tick(dt); for (const q of S.says) q.t -= dt; S.says = S.says.filter(q => q.t > 0); updateFX(dt);
}
function drawStage() {
  const S = G.show, g = View.b, w = View.vw, h = View.vh, k = View.S, L = View.labels, d = View.dpr; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; L.length = View.lights.length = 0; S.draw(g, w, h);
  const o = View.g, W = View.c.width, H = View.c.height, u = Math.max(13 * d, k * 4.7); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.drawImage(View.buf, View.ox, View.oy, w * k, h * k); if (FX.flash > 0) { o.globalAlpha = FX.flash * .4; o.fillStyle = FX.flashC; o.fillRect(0, 0, W, H); o.globalAlpha = 1; }
  for (const [x, y, t, col, q = 1] of L) { const [sx, sy] = toScreen(x, y); label(o, t, Math.round(sx), Math.round(sy), col, Math.max(13 * d * .9, u * q)); }
  for (const t of FX.text) { const [sx, sy] = toScreen(t.x, t.y), a = t.t / t.dur, q = t.size > 1 ? 1.55 + Math.max(0, .5 - t.t * 4) : 1.15 + Math.max(0, .35 - t.t * 4); o.globalAlpha = a > .65 ? (1 - a) / .35 : 1; label(o, t.s, Math.round(sx), Math.round(sy), t.col, u * q * (t.s.length > 6 ? .8 : 1), 'center', 3.4); } o.globalAlpha = 1;
  if (S.over) S.over(o, u, W, H); for (const q of S.says) { const [sx, sy] = toScreen(q.a.x, q.a.y - (q.a.z || 0) - q.h); if (sy > -20 && sy < H + 40 && sx > -W * .1 && sx < W * 1.1) bubble(o, q.s, Math.round(clamp(sx, 2, W - 2)), Math.round(clamp(sy, S.roof ? S.roof * d + u * 3.4 : u * 4, H - u)), u); }
  if (S.cd > 0 && !S.quiet) { const n = Math.ceil(S.cd), f = S.cd % 1; if (n <= 3) big(o, String(n), W / 2, H * .44, clamp(W * .22, 90 * d, 210 * d) * (reduceMotion ? 1 : .8 + f * .4), '#ffe27a'); } else if (S.t < .8 && !S.quiet && !S.over_) { o.globalAlpha = clamp((.8 - S.t) * 3, 0, 1); big(o, S.shout || 'Go!', W / 2, H * .44, clamp(W * .2, 80 * d, 190 * d), '#a5e86a'); o.globalAlpha = 1; }
}
/* the festival's own lettering */
function big(o, s, x, y, px, col, al = 'center') { o.font = `400 ${px}px "Jacquard 24", "Jersey 20", serif`; o.textAlign = al; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.lineWidth = px * .17; o.strokeStyle = 'rgba(26,17,32,.92)'; o.strokeText(s, x, y); o.fillStyle = col; o.fillText(s, x, y); o.textBaseline = 'alphabetic'; }
/* a bar with a notch for every ribbon */
function ribbonBar(o, x, y, w, h, v, marks) { const p = Math.max(2, h * .16); o.fillStyle = '#1a1120'; o.fillRect(x - p, y - p, w + p * 2, h + p * 2); o.fillStyle = '#4a3442'; o.fillRect(x, y, w, h); o.fillStyle = v >= marks[2] ? '#ffd84a' : v >= marks[1] ? '#cdd8e2' : v >= marks[0] ? '#e39c57' : '#8fd0ff'; o.fillRect(x, y, w * clamp(v, 0, 1), h); o.fillStyle = 'rgba(255,255,255,.32)'; o.fillRect(x, y, w * clamp(v, 0, 1), h * .3); marks.forEach((m, i) => { o.fillStyle = v >= m ? '#1a1120' : ['#e39c57', '#cdd8e2', '#ffd84a'][i]; o.fillRect(x + w * m - p / 2, y - p, p, h + p * 2); }); }
Object.assign(SFX, {
  ratchet(v) { hiss(.03, .2 * v, 'highpass', 2200, 1600); tone('square', 210, 160, .03, .05 * v); }, pong(v) { hiss(.9, .16 * v, 'bandpass', 700, 240, .8); tone('sine', 150, 96, .5, .1 * v); },
  count(v) { tone('triangle', 520, 516, .2, .16 * v); tone('square', 260, 258, .1, .04 * v); }, countgo(v) { for (const f of [784, 988, 1175]) tone('triangle', f, f, .5, .1 * v); tone('square', 392, 392, .3, .04 * v); hiss(.3, .1 * v, 'highpass', 3000, 6000); },
  boing(v) { tone('sine', 160, 520, .16, .2 * v); tone('sine', 520, 300, .22, .12 * v, .14); }, thud(v) { hiss(.12, .4 * v, 'lowpass', 600, 120); tone('sine', 120, 48, .16, .3 * v); }, whoosh(v) { hiss(.34, .16 * v, 'bandpass', 420, 1900, 1.2); }, bell1(v) { tone('triangle', 1318, 1312, .5, .1 * v); tone('sine', 2637, 2630, .3, .04 * v); },
  fanfare(v) { [[0, 0], [0, .14], [0, .22], [4, .34], [7, .5], [12, .68]].forEach(([n, t]) => { const f = 392 * 2 ** (n / 12); tone('sawtooth', f, f, .24, .06 * v, t); tone('triangle', f * 2, f * 2, .3, .08 * v, t); }); }, flop(v) { [[0, 0], [-1, .26], [-2, .52], [-3, .8]].forEach(([n, t], i) => { const f = 233 * 2 ** (n / 12); tone('sawtooth', f, f * (i === 3 ? .9 : .99), i === 3 ? .7 : .22, .08 * v, t); }); }
});

/* ================= offers, rules and results ================= */
/* what a festival is worth. The first three ribbons of a year each pay once; a better one later the same day pays the difference */
const fairPrize = (k, rib) => { const F = FAIR(k), m = 1 + P.lvl * .09, L = [['gold', Math.round([0, 90, 220, 480][rib] * m / 5) * 5]]; if (F.food) L.push([F.food, [0, 2, 3, 5][rib]]); if (rib === 3) { if (F.hat && !fairS().hats?.[F.hat]) L.push([F.hat, 1]); else L.push(['seal', 2]); } return L; };
function fairOffer(k, real) {
  const F = FAIR(k), S = fairS(), fee = real || knack('jape') ? 0 : fairFee(k); if (!F.play) { UI.talk('jape', 'We are still building that one. I am told that it is nearly a hill.'); return; }
  if (P.gold < fee) { UI.talk('jape', `A rehearsal is ${fee} gold, my dear. The crowd has to be paid to be surprised.`, 2); return; }
  const go = () => { if (F.ask) F.ask(real, x => fairStart(k, real, fee, x)); else fairStart(k, real, fee); }; if (S.runs[k]) { go(); return; } UI.fairHow(k, real, go);
}
UI.fairHow = (k, real, go) => {
  const F = FAIR(k); UI.show('ask', `<div class="panel fairhow"><h2>${esc(F.n)}</h2><img class="fpic" src="${fairPic(k)}" alt=""><p>${esc(F.d)}</p><ul>${F.how().map(l => `<li>${l}</li>`).join('')}</ul><p class="fgoal">${F.goal}</p><div class="row">${btnH(real ? 'I am ready' : 'Start the rehearsal', 'g go')}${btnH('Not now', '', 'data-n="1"')}</div></div>`);
  $('modal').querySelector('.go').onclick = () => { sfx('ui'); UI.modal = 'x'; UI.close(); go(); }; $('modal').querySelector('[data-n]').onclick = UI.close;
};
function fairStart(k, real, fee, x) { const F = FAIR(k), S = fairS(), Q = F.play(x); Q.k = k; Q.real = real ? 1 : 0; Q.arg = x; if (!openStage(Q)) return; S.runs[k] = (S.runs[k] || 0) + 1; if (fee) { gold(-fee); sfx('coin'); } }
const fairKey = k => `${G.year}:${k}`;
function fairResult(k, real, r, Q) {
  const F = FAIR(k), S = fairS(), old = S.best[k], better = old == null || (F.low ? r.score < old : r.score > old), key = fairKey(k), had = S.got[key] || 0, gifts = []; if (better) S.best[k] = r.score; S.rib[k] = Math.max(S.rib[k] || 0, r.rib);
  if (real) {
    if (r.rib > had) { S.got[key] = r.rib; const A = Object.fromEntries(fairPrize(k, r.rib)), B = had ? Object.fromEntries(fairPrize(k, had)) : {}; for (const id in A) { const n = A[id] - (B[id] || 0); if (n > 0) gifts.push([id, n]); } if (r.rib === 3 && F.hat) (S.hats = S.hats || {})[F.hat] = 1; if (had < 1) S.ribs = (S.ribs || 0) + 1; }
    G.time = Math.min(25 * 60, G.time + 45); S.last = { k, d: absDay(), rib: r.rib, score: r.score }; for (const n of Object.keys(NPCS)) if (P.met && P.met[n]) P.fr[n] = Math.min(100, (P.fr[n] || 0) + (r.rib || .5)); bump('fair'); Bus.emit('fair', { k, r });
  }
  P.fr.jape = Math.min(100, (P.fr.jape || 0) + (real ? 6 : 3)); if (r.after) r.after(gifts); takeGift(gifts); recalc(); Bus.emit('inv'); saveGame(1); UI.fairOver(k, real, r, { gifts, better: better && old != null, first: old == null, had, Q });
}
const FAIRSAYS = [
  ['Nobody was hurt! Well. Nobody important was hurt. Well! You are sitting up, which is the main thing.', 'That was very, very brave, and I should like it to stop now.', 'In all my years I have never seen it done that way. Do rest.'],
  ['A ribbon! Bronze is only gold that has been out in the rain, you know.', 'Not the worst. I have a list, and you are not on it!', 'They clapped! I heard them! One of them meant it!'],
  ['Silver! The crowd is on its feet. Some of them were already standing, but they are standing on purpose now!', 'So close to gold that I have had to look at it from the side.', 'Magnificent. I wept. It might have been the onions, but I wept.'],
  ['GOLD! Somebody hold my hat. No, do not, I should be cold. GOLD!', 'I have waited eleven years to see that, and I blinked. I shall tell everybody about it regardless!', 'That is it. That is the one that they will be telling their grandchildren wrong.']
];
UI.fairOver = (k, real, r, o) => {
  const F = FAIR(k), S = fairS(), i = r.rib; UI.show('ask', `<div class="panel fairend"><div class="fhead"><canvas id="fface" width="72" height="72"></canvas><div><h2>${esc(F.n)}${real ? '' : ' <small>Rehearsal</small>'}</h2><p>${esc(r.say || rnd.pick(FAIRSAYS[i]))}</p></div></div><div class="frib r${i}"><i class="ic" style="background-image:url(${icURL(['ribbon', i])})"></i><b>${RIBBON[i]}</b></div><table>${(r.lines || []).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}<tr class="tot"><td>${o.better || o.first ? o.first ? 'Your first score' : 'A new best' : 'Your best'}</td><td>${esc(F.fmt(S.best[k]))}</td></tr></table>${o.gifts.length ? `<h3>Prizes</h3><div class="gift">${giftH(o.gifts)}</div>` : real && o.had && i <= o.had ? `<p>You already have today's ${RIBBON[o.had].toLowerCase()}, and it is still yours.</p>` : real ? '' : `<p>Rehearsals win nothing but the practice. ${fairIn(FAIRS.indexOf(F)) ? `The real thing is on ${SEASONS[FAIRS.indexOf(F)]} ${FAIRDAY}, ${dayWord(fairIn(FAIRS.indexOf(F)))}.` : ''}</p>`}<div class="row">${btnH(real ? 'Back to the festival' : 'Back to the square', 'g go')}${btnH('Go again' + (!real && !knack('jape') ? ` (${fairFee(k)} gold)` : ''), '', 'data-a="1"')}</div></div>`);
  const cv = $('fface'), say = UI.face(cv, 'jape'), T0 = performance.now(), m = [3, 0, 1, 1][i]; UI.figs = [() => { if ($('fface') !== cv) return; const t = performance.now() - T0; say(m, t < 2600 && Math.floor(t / 90) % 3 < 2 ? 1 : 0); }]; sfx(i > 1 ? 'fanfare' : i ? 'quest' : 'flop'); if (i > 1) later(.4, () => sfx('cheer', null, null, .8));
  const M = $('modal'); M.querySelector('.go').onclick = () => { UI.modal = 'x'; UI.close(); if (real && i > 1) { Sky.joy = 5; Sky.bark = .5; } if (o.Q && o.Q.after) o.Q.after(r); }; M.querySelector('[data-a]').onclick = () => { if (real && !fairHours()) { sfx('no'); hint('The festival is packing up for the night.'); UI.close(); return; } sfx('ui'); UI.modal = 'x'; UI.close(); const fee = real || knack('jape') ? 0 : fairFee(k); if (P.gold < fee) { hint(`A rehearsal costs ${fee} gold.`); return; } fairStart(k, real, fee, o.Q && o.Q.arg); };
};
const dayWord = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const fairPic = k => urlOf('fairpic' + k, () => { const F = FAIR(k), p = new Px(132, 66).at(66, 60); (F.pic || (q => q.rect(-66, -60, 132, 66, R.leafD[2])))(p); return p.canvas(); });
ICON_ART.ribbon = (p, n = 1) => { const C = [R.grey, R.copper, R.steel, R.gold][n], D = n ? [0, R.leather, R.blue, R.red][n] : R.black; p.at(12, 10); p.part(q => { q.poly([[-4, 3], [-7, 13], [-3.4, 10.6], [-1, 13], [0, 4]], D, .5).poly([[4, 3], [7, 13], [3.4, 10.6], [1, 13], [0, 4]], D, .72); }); p.part(q => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.ell(Math.cos(a) * 5.4, Math.sin(a) * 5.4, 2.5, 2.5, i % 2 ? C : D); } }); p.part(q => q.ell(0, 0, 4.8, 4.8, C)); if (n) { p.poly([[-.6, -3], [.8, -3], [.8, 3], [-.6, 3]], [C[0]], .5); if (n > 1) p.rect(-2, -3, 1, 6, C[0]); if (n > 2) p.rect(2, -3, 1, 6, C[0]); } p.at(12, 12); };
UI.revels = () => {
  const S = fairS(), real = fairHours(); UI.show('shop', ''); UI.redo = null; const M = bookPage(`<h2>The Year's Revels <small>${S.ribs ? `${S.ribs} festival ribbon${S.ribs > 1 ? 's' : ''} won` : 'On the fourth day of every season'}</small></h2><p>${real ? 'It is today! Everything counts, and everybody is watching.' : knack('jape') ? 'Jape will rehearse any of them with you, on the house.' : 'Jape will rehearse any of them with you, whenever you like. The first go at each is free.'}</p><div class="fairs">${FAIRS.map((F, i) => { const n = fairIn(i), on = real && !n, b = S.rib[F.k] || 0, fee = on || knack('jape') ? 0 : fairFee(F.k); return `<div class="fairc${n ? '' : ' now'}"><img src="${fairPic(F.k)}" alt=""><div><b>${esc(F.n)}</b><i>${cap1(SEASONS[i])} ${FAIRDAY}, ${dayWord(n)}</i><span>${ic(['ribbon', b], 's')}${S.best[F.k] != null ? esc(F.fmt(S.best[F.k])) : 'Not tried yet'}</span></div>${btnH(on ? 'Take part' : fee ? `Rehearse <small>${fee}g</small>` : 'Rehearse', on ? 'g' : 'y' + (P.gold < fee ? ' off' : ''), `data-f="${F.k}"${on ? ' data-r="1"' : ''}`)}</div>`; }).join('')}</div>`);
  for (const b of M.querySelectorAll('[data-f]')) b.onclick = () => { sfx('ui'); fairOffer(b.dataset.f, +b.dataset.r || 0); };
};
/* the evening before, so that nobody can say that they were not told */
function fairPost() { if (G.day !== FAIRDAY - 1) return; const S = postS(), id = `fair${G.season}:${G.year}`; if (!S.sent[id]) { S.sent[id] = 1; S.q.unshift(id); } }
