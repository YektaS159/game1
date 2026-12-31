'use strict';
/* The champions of the Lists: Big Nan Trotter, the Goose and Sir Osbert Pell. How they look, sound and fight, and what they leave behind.
   The waves, the crowd and the purse are in bout.js; the paint is in lists.js. */

/* ================= paint for what they throw ================= */
Object.assign(PAL, { down: ['#ffffff', '#e3eaf1', '#c3cedb'], icing: ['#fff8ea', '#ffe0e6', '#f7b9c6'], crumb: ['#cf9f62', '#a87440', '#f0d582'], rose: ['#be2c35', '#e5543e', '#5cc45a'] });
Object.assign(PROJN, { cake: 46, quill: 28 });
Object.assign(PROJ, {
  cake(p) { for (const [w, y] of [[17, 7], [12, -2], [7, -11]]) p.part(q => q.rect(-w, y, w * 2, 10, (i, j) => j < 2 ? R.white[4] : j < 4 && (i + w) % 5 < 3 ? R.pink[3] : j === 8 && i % 4 < 2 ? R.pink[2] : i > w * 1.7 ? R.cream[2] : R.cream[4])); p.part(q => { q.ell(-2, -15, 2, 3, R.night); q.ell(-2, -19, 1.7, 1.7, R.skinA); }); p.part(q => { q.ell(3, -15, 2.2, 3, R.white); q.ell(3, -19, 1.7, 1.7, R.skinC); }); },
  quill(p) { p.part(q => q.poly([[-8, 0], [-5, -3.6], [6, -3], [12, .4], [5, 2.6], [-5, 2.8]], R.white, (x, y) => .8 - y * .07)); p.line(-12, 0, 8, 0, R.grey[1]); }
});
Object.assign(HELD, {
  lance(p, o) { p.cap(-16, 0, 30, 0, 1.7, 1.1, R.yellow); for (let x = 2; x < 29; x += 6) p.poly([[x, -1.8], [x + 3, -1.8], [x + 5, 1.8], [x + 2, 1.8]], R.blue, .62); p.part(q => q.poly([[-5, -4.4], [-1, -3.8], [3, -1.4], [3, 1.4], [-1, 3.8], [-5, 4.4]], R.steel, (x, y) => .74 - y * .06)); p.part(q => q.poly([[29, -1.8], [37, 0], [29, 1.8]], o.m, .85)); }
});
Object.assign(ICON_ART, { goldegg(p) { p.part(q => q.ell(0, 1, 5.8, 7.4, R.gold, { b: .06 })); p.rect(-3, -3, 2, 3, R.gold[4]); } });

/* ================= things that fly in an arc ================= */
G.lobs = [];
function lob(x0, y0, x1, y1, dur, spr, o = {}) { const l = Object.assign({ x0, y0, x1, y1, t: 0, dur, spr, h: 60, z0: 12, spin: 9, a0: rnd() * TAU, map: G.map }, o); G.lobs.push(l); return l; }
function lobTick(dt) { for (let i = G.lobs.length - 1; i >= 0; i--) { const l = G.lobs[i]; if ((l.t += dt) < l.dur) continue; G.lobs.splice(i, 1); if (l.map === G.map && l.land) l.land(l.x1, l.y1); } }
const lobAt = l => { const u = clamp(l.t / l.dur, 0, 1); return [lerp(l.x0, l.x1, u), lerp(l.y0, l.y1, u), lerp(l.z0, 0, u) + Math.sin(u * Math.PI) * l.h]; };
function drawLob(g, l) { const [x, y, z] = lobAt(l), X = Math.round(x - View.cx), Y = Math.round(y - View.cy); g.fillStyle = 'rgba(24,16,32,.3)'; const w = Math.max(3, 8 - z * .05) | 0; g.fillRect(X - w, Y - 1, w * 2, 3); const s = PROJ[l.spr] ? projSprite(l.spr, l.spin ? l.a0 + l.t * l.spin : 0) : dropSprite(ITEMS[l.spr]); g.drawImage(s, X - s.ax, Math.round(Y - z) - s.ay); }
/* something to eat, lying in the sand: it heals you the moment you step on it */
function treat(x, y, id, frac) { G.map.drops.push({ x, y, z: 4, vx: 0, vy: 0, vz: 90, t: 0, s: { id, n: 1 }, bite: frac }); }
const ringAt = (x, y, pad = 16) => [clamp(x, RING.l + pad, RING.r - pad), clamp(y, RING.t + pad + 6, RING.b - pad)];

/* ================= noises ================= */
SFX.honk = v => { for (const [f, k] of [[330, .2], [498, .12], [664, .06]]) glide('sawtooth', [[0, f * .86], [.05, f * 1.1], [.3, f * 1.04], [.42, f * .7]], k * v, 0, null, [23, f * .05], [f * 3.1, 1.6]); hiss(.34, .07 * v, 'bandpass', 1500, 900, 1.2); };
SFX.trumpet = v => { const T = [[0, .13, 0], [.16, .13, 0], [.32, .13, 0], [.48, .34, 4], [.86, .15, 0], [1.03, .7, 7]]; for (const [t, d, s] of T) for (const [k, a] of [[1, .085], [1.5, .05], [2, .03]]) { const f = 392 * 2 ** (s / 12) * k; glide('sawtooth', [[0, f * .97], [Math.min(.04, d * .3), f], [d, f * .995]], a * v, t, null, [6, f * .006], [f * 2.4, .9]); } };
SFX.cheer = v => { hiss(1.7, .2 * v, 'bandpass', 700, 1500, .5); hiss(1.3, .1 * v, 'bandpass', 1900, 2600, .7, .1); for (let i = 0; i < 7; i++) { const f = 210 + Math.random() * 330, t = Math.random() * .35; glide('sawtooth', [[0, f], [.18, f * 1.45], [.8, f * 1.3], [1.15, f * .9]], .03 * v, t, null, [5 + Math.random() * 3, f * .03], [900 + Math.random() * 500, 1.8]); } };
SFX.boo = v => { for (let i = 0; i < 7; i++) { const f = 105 + Math.random() * 90; glide('sawtooth', [[0, f * 1.12], [.25, f], [1.2, f * .8]], .06 * v, Math.random() * .25, null, [4, f * .02], [340 + Math.random() * 120, 2.4]); } hiss(1.1, .06 * v, 'lowpass', 600, 300, 1); };
SFX.gasp = v => { hiss(.42, .16 * v, 'bandpass', 900, 2600, .8); for (let i = 0; i < 4; i++) { const f = 300 + Math.random() * 260; glide('sine', [[0, f], [.3, f * 1.5]], .03 * v, Math.random() * .06); } };
SFX.coconut = v => { for (let i = 0; i < 2; i++) { tone('triangle', 620 - i * 130, 420 - i * 90, .06, .13 * v, i * .1); hiss(.03, .05 * v, 'bandpass', 1500, 900, 2, i * .1); } };
Object.assign(VOX, { honk(k, v, f = 420) { const n = k === 'die' ? 3 : k === 'see' ? 2 : 1; for (let i = 0; i < n; i++) glide('sawtooth', [[0, f * .86], [.04, f * 1.12], [.16, f * (k === 'die' ? .6 - i * .1 : .92)]], .13 * v, i * .2, null, [25, f * .05], [f * 3, 1.7]); } });
Object.assign(CRY, { nan: ['man', 196], goose: ['honk', 330], osbert: ['man', 118], gosling: ['squeak', 2600] });
SONGS.tourney = { bpm: 138, bar: 8, key: 55, mode: 'mix', ch: [0, 0, 3, 0, 6, 3, 4, 4], mel: [[0, 1], [0, 1], [2, 1], [4, 2], [4, 1], [5, 1], [4, 1], [7, 3], [6, 1], [4, 2], [2, 2], [3, 1], [3, 1], [5, 1], [7, 2], [5, 1], [3, 1], [5, 1], [4, 5], [2, 1], [1, 1], [0, 1], [6, 2], [8, 1], [6, 1], [4, 2], [3, 2], [5, 2], [7, 1], [5, 1], [3, 2], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [5, 1], [3, 1], [4, 3], [1, 1], [0, 4]], lead: 'saw', drums: 2, arp: 1 };
SONGS.goose = { bpm: 164, bar: 6, key: 52, mode: 'phr', ch: [0, 0, 1, 1, 0, 0, 6, 0], mel: [[7, 1], [4, 1], [7, 1], [8, 1], [7, 1], [4, 1], [7, 1], [4, 1], [2, 1], [0, 3], [8, 1], [5, 1], [8, 1], [9, 1], [8, 1], [5, 1], [8, 2], [7, 1], [5, 3], [11, 1], [9, 1], [7, 1], [9, 1], [7, 1], [4, 1], [7, 1], [6, 1], [4, 1], [2, 1], [1, 1], [0, 1], [6, 2], [3, 1], [1, 2], [-1, 1], [0, 6]], lead: 'saw', drums: 3, arp: 2, drone: 1 };

/* ================= who they are ================= */
Object.assign(LOOKS, {
  nan: L_({ skinR: R.skinD, hair: 'bun', hairR: R.orange, top: 'dress', topR: R.teal, apron: 1, helm: 'cook', k: 1.7 }),
  osbert: L_({ skinR: R.skinA, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, helm: 'joust', tabR: R.blue, tab2R: R.yellow, capeR: R.blue, k: 1.25 }),
  osbert2: L_({ skinR: R.skinA, top: 'plate', topR: R.steel, legR: R.steel, bootR: R.steel, helm: 'none', hair: 'bald', beard: 'big', beardR: R.white, tabR: R.blue, tab2R: R.yellow, capeR: R.blue, k: 1.45 })
});
const STEED = { key: 'os', k: 1.2, boss: 1, drape: [R.blue, R.yellow], barded: 1, R: R.white, mane: R.grey }, BARDED = { key: 'pl', drape: [R.red, R.gold] };
/* what walks across the sand without being anybody's enemy in particular */
const WALKERS = { gosling: ['gosling', null], steed: ['horse', STEED] };
const foeTier = () => clamp(TIERS.filter(t => t.lvl <= P.lvl + 1).length - 1, 0, 4);
/* the first win always leaves something; after that, one time in four */
function relic(b, id, name, line) { const first = !knows(b.type); if (!first && rnd() > .25) return; dropItem(b.x, b.y, gearSlot(id + foeTier(), first ? 2 : rnd.int(1, 3)), { shine: 1 }); chat('loot', `${P.name} found ${name}!`); later(1.9, () => { sfx('chest'); bannerText(name, first ? line : 'A unique weapon'); }); }
Object.assign(MOBS, {
  nan: { name: 'Big Nan Trotter', title: 'Also Does Weddings', lvl: 8, look: 'nan', wep: { type: 'cleaver', m: 'steel', g: 'red', k: 1.7 }, spd: 60, r: 15, tall: 64, hpM: 5.4, dM: 1.4, boss: 1, lists: 1, armor: 2, aggro: 400, script: 'nan', song: 'tourney', hail: 'cheer', atk: { t: 'melee', rng: 50, wind: .45, cd: 1.4 }, drops: [['ham', 1, 2, 3], ['meat', 1, 3, 6]], gold: [60, 110], mass: 8, spoils(b) { relic(b, 'nan', 'Till Death', 'An axe, of a sort. One foe in four leaves its dinner behind'); } },
  goose: {
    name: 'The Goose', title: 'Uninvited, Undefeated', lvl: 12, s: ['goose', { key: 'b', boss: 1 }], blood: 'down', spd: 74, r: 18, tall: 92, hpM: 6.6, dM: 1.45, boss: 1, lists: 1, armor: 3, aggro: 400, script: 'goose', song: 'goose', hail: 'honk', atk: { t: 'charge', rng: 120, wind: .6, cd: 2 }, drops: [['egg', 1, 2, 4], ['fiber', 1, 3, 6]], gold: [140, 240], mass: 8,
    fell(b) { for (let i = 0; i < 5; i++) later(i * .12, () => burst(b.x + rnd.range(-26, 26), b.y + rnd.range(-12, 12), 30, 'down', 26, 120, { up: 150, life: 1.3, grav: 90 })); sfx('honk', b.x, b.y, .8); },
    spoils(b) { if (!G.stats.pet && !countItem('gooseegg')) { dropItem(b.x, b.y, { id: 'gooseegg', n: 1 }, { shine: 1 }); chat('loot', `${P.name} found a warm egg. It is humming.`); later(1.9, () => { sfx('chest'); bannerText('A warm egg', 'Keep it in your bag overnight'); }); } else dropItem(b.x, b.y, { id: 'goldegg', n: 1 }, { shine: 1 }); }
  },
  osbert: {
    name: 'Sir Osbert Pell', title: 'Never Once Unhorsed', lvl: 16, look: 'osbert', wep: { type: 'sword', m: 'moon', g: 'gold', len: 20, k: 1.45 }, spd: 82, r: 14, tall: 78, hpM: 8, dM: 1.55, boss: 1, lists: 1, armor: 6, aggro: 400, script: 'osbert', song: 'boss', hail: 'trumpet', atk: { t: 'melee', rng: 46, wind: .5, cd: 1.5 }, drops: [['bar_steel', 1, 2, 4], ['ring_gold', .2]], gold: [260, 420], mass: 9, paint: paintKnight,
    spoils(b) { relic(b, 'never', 'Never Once', 'A lance. It reaches further than it has any right to'); }
  },
  gosling: { name: 'Gosling', lvl: 1, s: ['gosling'], blood: 'down', spd: 60, r: 5, hpM: .2, dM: .4, toy: 1, lists: 1, aggro: 0, atk: { t: 'lunge', rng: 14, wind: .4, cd: 2 } },
  /* hit one and step away: it does not care whose side you are on */
  powder: { name: 'Powder keg', lvl: 1, s: ['powder'], blood: 'wood', spd: 0, r: 8, hpM: .01, dM: 1, still: 1, toy: 1, lists: 1, whole: 1, aggro: 0, mass: 99, atk: { t: 'lunge', rng: 10, wind: .5, cd: 9 }, fell(b, a) { fuse(b.x, b.y, b.lvl, !b.puppet, a); } },
  dummy: { name: 'Practice dummy', lvl: 60, s: ['dummy'], blood: 'straw', spd: 0, r: 8, tall: 46, hpM: 50, dM: 0, still: 1, toy: 1, lists: 1, aggro: 0, mass: 99, atk: { t: 'lunge', rng: 10, wind: .5, cd: 9 }, struck: tally, idle: tallyUp }
});
/* a lit keg: everybody nearby gets the same three quarters of a second */
const LITKEG = { key: 'l', lit: 1 };
function fuse(x, y, lvl, mine, a) {
  const src = { team: 1, kind: 'mob', name: 'powder keg', x, y, r: 8, st: {}, D: {}, dmg: mobDmg(Math.max(1, P.lvl - 1)) }; zone({ shape: 'c', x, y, r: 46, dur: .75, src, mult: 1.5, free: 1, kb: 260, fx: 'none' }); sfx('bolt', x, y, .5);
  G.map.bombs = G.map.bombs || []; G.map.bombs.push({ x, y, t: .75, lit: 1, go() { const n = G.map.actors.filter(q => q.team === 1 && !q.D.toy && !q.dead && dist(q.x, q.y, x, y) < 50 + q.r).length; explode(mine ? { team: 0, party: 1, kind: 'bomb', name: P.name, x, y, r: 8, st: {}, dmg: 14 + P.lvl * 7 } : { team: 2, kind: 'bomb', x, y, dmg: 0 }, x, y, 46, mine ? 2.2 : 0, { eff: 'burn', kb: 280 }); if (n && a && (a === P || a.party)) favour(4 + n * 3, n > 2 ? 'What a bang!' : 'Boom!'); } });
}
/* the dummy keeps count, so that you do not have to */
function tally(b, d) { const t = G.clock; if (t - (b.t1 || -9) > 2.4) { b.sum = 0; b.t0 = t; b.hits = 0; } b.t1 = t; b.sum = (b.sum || 0) + d; b.hits = (b.hits || 0) + 1; b.hitT = .16; b.hp = b.maxHp; }
function tallyUp(b, dt) { if (b.sayT > 0) b.sayT -= dt; if (b.sum && G.clock - b.t1 > 1.6) { const s = b.sum, u = Math.max(.8, b.t1 - b.t0); b.sum = 0; say(b, b.hits < 2 ? `${Math.round(s)} damage.` : `${Math.round(s)} damage. That is ${Math.round(s / u)} a second.`, 4); } }

/* Sir Osbert in the saddle. On foot he is drawn like anybody else. */
function paintKnight(g, a) {
  const want = a.lit ? LOOKS.osbert2 : LOOKS.osbert; if (a.look !== want) a.look = want; if (a.lit) return false;
  const x = a.x - View.cx, y = a.y - View.cy - (a.z || 0), dash = a.act && a.act.dash, mv = dash || a.moving > 0, c = Math.cos(a.aim), fl = a.hflip = Math.abs(c) > .15 ? c < 0 : a.hflip, s = fl ? -1 : 1, f = mv ? Math.floor(dash ? G.clock * 15 : a.walk * .7) & 3 : Math.floor(G.clock * 1.6) & 1, low = dash || a.an === 'wind' && !a.rear;
  const H = beast('horse', STEED, mv ? 'w' : 'i', f), B = body(a.look, 1, 0, 1), bob = mv && f % 2 ? 1 : 0, rear = a.rear ? .3 * Math.sin(clamp((G.clock - a.rear) / .7, 0, 1) * Math.PI) : 0, hy = Math.round(y - 19 - bob), jx = low && !dash ? (Math.floor(G.clock * 30) % 2) : 0, white = a.flash > 0, o = rear ? { rot: -rear * s, py: 0 } : null, X = x + jx;
  const rest = fl ? Math.PI + 1.12 : -1.12, want2 = low ? a.aim : rest; a.lance = angLerp(a.lance ?? rest, want2, dash ? .6 : .14); const hx = X + s * (5 - rear * 14), hh = hy - 15 - rear * 10;
  g.save(); g.translate(Math.round(X - s * rear * 16), hy - Math.round(rear * 12)); if (fl) g.scale(-1, 1); const S = white ? silhouette(B, '#ffffff') : B; g.drawImage(S, 0, 0, B.width, B.ay - 5, -B.ax, -B.ay, B.width, B.ay - 5); g.restore();
  blit(g, white ? silhouette(H, '#ffffff') : H, X, y, fl, o); const L = lanceSpr(a.lance); g.drawImage(L, Math.round(hx - 74), Math.round(hh - 74)); const A = armCol(a.look); limb(g, X - s * 1, hh - 5, hx, hh, A[0], A[1], 1.25); a.sprite = H; a.flip = fl; return true;
}

/* ================= how they fight ================= */
Object.assign(FXZ, {
  chopA: z => slash(z.src, z.ang, z.r + 2, z.arc + .2, 1, 'white', .2), chopB: z => slash(z.src, z.ang, z.r + 2, z.arc + .2, -1, 'white', .2),
  thud: z => { ring(z.x, z.y, 4, z.r, .24, '#ffd9d0', 2); burst(z.x, z.y, 2, 'dust', 10, 80, { up: 80 }); sfx('slam', z.x, z.y, .5); shake(2, z.x, z.y); },
  splat: z => { for (let i = 0; i < 3; i++) ring(z.x, z.y, 6, z.r * (1 - i * .2), .3 + i * .08, ['#fff8ea', '#f7b9c6', '#ffe0e6'][i], 4); burst(z.x, z.y, 6, 'icing', 46, 170, { up: 170, life: .8, big: .7 }); sfx('splash', z.x, z.y); shake(5, z.x, z.y); },
  honk: z => { sfx('honk', z.x, z.y); shake(6, z.x, z.y); for (let i = 0; i < 4; i++) later(i * .07, () => { const d = 30 + i * 26; ring(z.x + Math.cos(z.ang) * d, z.y - 20 + Math.sin(z.ang) * d * SQ, 6 + i * 4, 18 + i * 9, .28, i % 2 ? '#ffe27a' : '#ffffff', 3); }); spray(z.x + Math.cos(z.ang) * 20, z.y, 40, z.ang, 1.1, 'down', 22, 210, { up: 30 }); },
  buffet: z => { ring(z.x, z.y, 10, z.r + 6, .3, '#ffffff', 5); burst(z.x, z.y, 20, 'down', 44, 210, { up: 110, life: .9, grav: 80 }); burst(z.x, z.y, 2, 'dust', 26, 170, { up: 60 }); sfx('heavy', z.x, z.y); shake(5, z.x, z.y); }
});
const lane = (y, dir) => ({ x: dir > 0 ? RING.l + 8 : RING.r - 8, y, a: dir > 0 ? 0 : Math.PI, len: RING.r - RING.l - 16 });
Object.assign(MOVE, {
  /* something heavy in an arc: the circle says where, the shadow says when */
  lob(m, x, y, dur, spr, r, mult, o = {}) {
    if (!PROJ[spr]) return; zone({ shape: 'c', x, y, r, dur, src: m, mult, free: 1, kb: o.kb || 140, eff: o.eff, stun: o.stun, fx: FXZ[o.fx] ? o.fx : 'thud' }); sfx('swing', m.x, m.y, .7);
    lob(m.x + Math.cos(m.aim) * 10, m.y + 2, x, y, dur, spr, { h: o.h || 70, z0: 34, spin: o.spin ?? 8, land(X, Y) { if (o.leave && dist(P.x, P.y, X, Y) > r && rnd() < o.leave) treat(X, Y, 'ham', .16); } });
  },
  /* a string of sausages, swung like a skipping rope */
  links(m, dur, n, arms, dir) {
    for (let k = 0; k < arms; k++) for (let i = 0; i < n; i++) shoot(m, m.aim + k / arms * TAU, { spr: 'links', orb: { r: 22 + i * 13, w: dir }, life: dur, spd: 0, pierce: 99, peck: 1, ghost: 1, r: 6, mult: .6, kb: 170, off: 0, z: 12 });
    act(m, dur, { spin: 1, tick(a, dt, k) { if (!a.puppet && a.tgt) steer(a, a.tgt.x, a.tgt.y, a.spd * .55, dt); if ((k.w = (k.w || 0) - dt) <= 0) { k.w = TAU / Math.abs(dir) / arms; sfx('heavy', a.x, a.y, .6); } } });
  },
  /* the children cross the road */
  parade(m, y, dir, n) { const L = lane(y, dir); zone({ shape: 'l', x: L.x, y, ang: L.a, len: L.len, w: 18, dur: 1, src: m, free: 1 }); for (let i = 0; i < n; i++) later(1 + i * .2, () => { if (m.dead || G.map !== G.world) return; shoot(m, L.a, { x: L.x, y, z: 0, off: 0, spr: 'quill', walk: 'gosling', spd: 104, life: L.len / 104, r: 5, mult: .4, stun: .3, kb: 30, ghost: 1, pierce: 99, peck: 1, end: p => burst(p.x, p.y, 6, 'down', 5, 40) }); if (i % 3 === 0) sfx('cluck', L.x, y, .6); }); },
  /* his horse knows the way without him */
  gallop(m, y, dir) { const L = lane(y, dir); zone({ shape: 'l', x: L.x, y, ang: L.a, len: L.len, w: 34, dur: .95, src: m, free: 1 }); later(.95, () => { if (m.dead || G.map !== G.world) return; shoot(m, L.a, { x: L.x, y, z: 0, off: 0, spr: 'quill', walk: 'steed', spd: 330, life: L.len / 330, r: 14, mult: 1.1, kb: 320, ghost: 1, pierce: 99 }); for (let i = 0; i < 6; i++) later(i * .16, () => sfx('coconut', clamp(L.x + Math.cos(L.a) * i * 54, RING.l, RING.r), y)); }); },
  unhorse(m) { m.lit = 1; m.an = null; burst(m.x, m.y, 20, 'spark', 40, 170, { up: 160 }); burst(m.x, m.y, 4, 'dust', 40, 130, { up: 90 }); ring(m.x, m.y, 6, 60, .4, '#ffffff', 4); sfx('clang', m.x, m.y); later(.1, () => sfx('clang', m.x, m.y, .8)); later(.32, () => sfx('clang', m.x, m.y, .5)); shake(9, m.x, m.y); const a = Math.atan2(RING.gy - m.y, RING.r - m.x); shoot(m, a, { spr: 'quill', walk: 'steed', show: 1, spd: 170, life: Math.max(.3, (dist(m.x, m.y, RING.r, RING.gy) - 14) / 170), r: 0, ghost: 1, off: 0, z: 0 }); },
  rear(m, dur) { m.rear = G.clock; later(dur, () => { m.rear = 0; }); sfx('coconut', m.x, m.y); }
});
const weaken = (m, t) => { m.weakT = G.clock + t; };
/* bread on the sand: { x, y, t } in the world's own list, so that a friend's loaf counts as well */
const Loaf = { list: [] };
const dropLoaf = (x, y) => { Loaf.list.push({ x, y, t: 14 }); burst(x, y, 2, 'crumb', 5, 30); if (Loaf.list.length > 6) Loaf.list.shift(); };
const loafFor = m => { let b = null, bd = 190; for (const l of Loaf.list) { const d = dist(l.x, l.y, m.x, m.y); if (d < bd) { bd = d; b = l; } } return b; };
Object.assign(SCRIPT, {
  *nan(m) {
    while (m.tgt) {
      if (below(m, .42, 1)) { cry(m, '"The wedding\'s OFF!"'); m.fast = .82; m.enr = 1.12; m.an = 'wind'; yield .5; m.aim = toT(m); const [x, y] = ringAt(m.tgt.x, m.tgt.y, 24); cast(m, 'lob', x, y, 1.25, 'cake', 60, 1.3, { eff: 'slow', fx: 'splat', h: 130, spin: 0, kb: 220 }); m.an = null; yield 1.5; }
      const q = rnd(), d = dT(m);
      if (q < .42 || d < 44 && q < .7) { const n = m.phase ? 4 : 3; for (let i = 0; i < n; i++) { yield* hunt(m, .55, 42, 1.6); const last = i === n - 1, w = last ? .58 : .36; m.aim = toT(m); zone({ shape: 's', x: m.x, y: m.y, ang: m.aim, r: last ? 66 : 56, arc: last ? 1.5 : 2.3, dur: w, src: m, mult: last ? 1.3 : .8, kb: last ? 240 : 130, fx: i % 2 ? 'chopA' : 'chopB' }); poseHuman(m, 'swing', w); yield beat(m, w + .08); sfx('heavy', m.x, m.y); } yield .9; }
      else if (q < .74) { const n = m.phase ? 6 : 4; for (let i = 0; i < n; i++) { const T = m.tgt, [x, y] = ringAt(T.x + (T.vx || 0) * 26 + rnd.range(-12, 12) * i, T.y + (T.vy || 0) * 22 + rnd.range(-10, 10) * i); poseHuman(m, 'swing', .2); cast(m, 'lob', x, y, .95, 'ham', 27, .95, { leave: .3 }); yield .3; } yield 1; }
      else { zone({ shape: 'c', x: m.x, y: m.y, r: 78, dur: .8, src: m, free: 1 }); m.an = 'wind'; poseHuman(m, 'cast', .8); yield beat(m, .8); m.an = null; const two = m.phase ? 2 : 1; cast(m, 'links', two > 1 ? 3 : 3.4, 5, two, (rnd() < .5 ? -1 : 1) * (two > 1 ? 2.1 : 3.1)); while (m.act) yield; m.an = 'hit'; yield .2; m.an = null; yield 1.1; }
      yield* hunt(m, 1, 46);
    }
  },
  *goose(m) {
    const kids = function* (n) { m.an = 'wind'; sfx('honk', m.x, m.y, .7); yield .35; m.an = null; let y = clamp(m.tgt.y, RING.t + 34, RING.b - 20), s = rnd() < .5 ? 1 : -1; for (let i = 0; i < n; i++) { cast(m, 'parade', y, s, 7); s = -s; y = RING.t + 34 + (y - RING.t - 34 + 58 + rnd() * 20) % (RING.b - RING.t - 58); yield .35; } };
    while (m.tgt) {
      const L = loafFor(m); if (L) { yield* snack(m, L); continue; }
      if (below(m, .72, 1)) { cry(m, 'She has brought the children'); yield* kids(2); yield .5; } if (below(m, .36, 2)) { cry(m, 'She was calm before. That was calm'); m.fast = .8; m.enr = 1.14; sfx('honk', m.x, m.y); ringShot(m, 18, 'quill', 150, { mult: .5, off0: rnd() }); yield .5; }
      const q = rnd(), d = dT(m);
      if (q < .32) { const n = m.phase ? 3 : 2; for (let i = 0; i < n; i++) { yield* chargeAt(m, 190, i ? .44 : .7, 1.15, { spd: 390, col: '#ffffff' }); burst(m.x, m.y, 14, 'down', 8, 60); yield .14; } yield 1; }
      else if (q < .56) { yield* hunt(m, .8, 90, 1.3); m.aim = toT(m); m.an = 'wind'; zone({ shape: 's', x: m.x, y: m.y, ang: m.aim, r: 132, arc: 1.1, dur: .82, src: m, mult: .7, stun: .8, kb: 300, fx: 'honk' }); yield beat(m, .82); m.an = 'hit'; yield .45; m.an = null; yield .7; }
      else if (q < .74 || d < 40 && q < .86) { yield* hunt(m, .6, 46, 1.4); m.an = 'wind'; zone({ shape: 'c', x: m.x, y: m.y, r: 76, dur: .85, src: m, mult: .95, kb: 460, fx: 'buffet' }); yield beat(m, .87); if (m.phase) ringShot(m, 12, 'quill', 140, { mult: .5, off0: rnd() }); m.an = null; yield .9; }
      else if (m.phase && q < .88) { yield* kids(m.phase > 1 ? 3 : 2); yield .7; }
      else { yield* leapAt(m, 50, .75, 1.35, { h: 96 }); ringShot(m, 10, 'quill', 130, { mult: .5, off0: rnd() }); burst(m.x, m.y, 10, 'down', 24, 120, { grav: 80 }); yield 1; }
      yield* hunt(m, 1.1, 58);
    }
  },
  *osbert(m) {
    let bows = 0;
    while (m.tgt) {
      if (!m.lit && m.hp < m.maxHp * .5) { m.an = null; cast(m, 'unhorse'); m.spd = 62; m.r = 11; m.tall = 54; weaken(m, 3.4); m.st.stun = 3; cry(m, '"Strike the word \'never\'."'); sfx('gasp'); yield .6; m.fast = 1; continue; }
      if (!m.lit) {
        if (dT(m) < 52 && rnd() < .6) { m.aim = toT(m); cast(m, 'rear', .7); yield* windC(m, 56, .72, 1.1, { stun: .4 }); yield .5; }
        /* to the nearer end, turn, lower the lance */
        const W = m.x < RING.cx, ex = W ? RING.l + 30 : RING.r - 30; for (let t = 0; t < 2.2 && m.tgt && Math.abs(m.x - ex) > 8; t += G.dt) { steer(m, ex, clamp(m.tgt.y, RING.t + 36, RING.b - 22), m.spd * 1.5, G.dt); m.aim = W ? Math.PI : 0; if ((m.clop = (m.clop || 0) - G.dt) <= 0) { m.clop = .24; sfx('coconut', m.x, m.y, .6); } yield; }
        for (let i = 0, n = m.hp < m.maxHp * .76 ? 2 : 1; i < n && m.tgt; i++) {
          const R0 = m.x < RING.cx, a = Math.atan2(clamp(m.tgt.y - m.y, -90, 90), R0 ? Math.max(120, m.tgt.x - m.x) : Math.min(-120, m.tgt.x - m.x)), far = Math.min(((R0 ? RING.r - 26 : RING.l + 26) - m.x) / Math.cos(a), Math.sin(a) > .02 ? (RING.b - 14 - m.y) / Math.sin(a) : Math.sin(a) < -.02 ? (RING.t + 26 - m.y) / Math.sin(a) : 1e9), len = Math.max(60, far), w = i ? .7 : .95;
          m.aim = a; m.an = 'wind'; zone({ shape: 'l', x: m.x, y: m.y, ang: a, len, w: 34, dur: w, src: m }); sfx('coconut', m.x, m.y); yield beat(m, w); cast(m, 'dash', a, len, len / 430, { mult: 1.45, r: 19, kb: 380, col: '#8fc0ee' }); for (let k = 0; m.act; k++) { if (k % 9 === 0) sfx('coconut', m.x, m.y); yield; } m.an = null; shake(3, m.x, m.y); burst(m.x, m.y, 2, 'dust', 16, 90); yield i === n - 1 ? 1.25 : .3;
        }
        continue;
      }
      if (below(m, .22, 3)) { cry(m, '"HORSE!"'); m.an = 'wind'; sfx('trumpet', null, null, .3); yield .5; let s = rnd() < .5 ? 1 : -1; for (let i = 0; i < 4 && m.tgt; i++) { cast(m, 'gallop', clamp(m.tgt.y, RING.t + 34, RING.b - 24), s); s = -s; yield .75; } m.an = null; m.enr = 1.12; m.fast = .86; yield .6; }
      if (bows > 2) { bows = 0; m.an = null; weaken(m, 2.4); cry(m, rnd.pick(['He is seventy-one. Give him a moment', 'He stops to bow. Manners', '"Lovely. Again."', 'He has dropped his other glove'])); yield 2.4; } bows++;
      const q = rnd();
      if (q < .5) { const n = m.hp < m.maxHp * .3 ? 4 : 3; for (let i = 0; i < n; i++) { yield* hunt(m, .5, 44, 1.7); const last = i === n - 1, w = last ? .62 : .32; m.aim = toT(m); zone({ shape: 's', x: m.x, y: m.y, ang: m.aim, r: 62, arc: last ? 2.8 : 2, dur: w, src: m, mult: last ? 1.35 : .8, fx: i % 2 ? 'cutA' : 'cutB', kb: last ? 260 : 120 }); poseHuman(m, 'swing', w); yield beat(m, w + .06); sfx('swing', m.x, m.y); } yield .6; }
      else if (q < .8) { yield* chargeAt(m, 130, .5, 1.25, { spd: 440, col: '#b5e6ee' }); yield* chargeAt(m, 110, .34, 1, { spd: 440, col: '#b5e6ee' }); yield .7; }
      else { cast(m, 'gallop', clamp(m.tgt.y, RING.t + 34, RING.b - 24), rnd() < .5 ? 1 : -1); sfx('coconut'); poseHuman(m, 'cast', .5); yield .9; yield* chargeAt(m, 120, .4, 1.1, { spd: 440, col: '#b5e6ee' }); yield .6; }
      yield* hunt(m, .8, 46);
    }
  }
});
/* no goose has ever walked past bread */
function* snack(m, L) {
  m.emo = ['!', 1]; m.an = null; for (let t = 0; t < 3 && Loaf.list.includes(L) && dist(m.x, m.y, L.x, L.y) > 22; t += G.dt) { steer(m, L.x, L.y, m.spd * 1.7, G.dt); m.aim = Math.atan2(L.y - m.y, L.x - m.x); yield; }
  if (!Loaf.list.includes(L)) return; cast(m, 'nibble', L.x, L.y); if (!m.bread) { m.bread = 1; cry(m, 'She has stopped for bread. Now!'); } for (let k = 0; k < 6; k++) { m.an = k % 2 ? null : 'hit'; m.hitT = 0; burst(L.x, L.y, 4, 'crumb', 6, 50); sfx('eat', L.x, L.y, .7); yield .55 / (m.fast || 1); } m.an = null;
}

/* ================= what they leave behind, and what laurels buy ================= */
item('laurel', { name: 'Laurel', val: 0, ic: ['laurel'], desc: 'Won in front of witnesses. The blue tent at the Lists takes them instead of gold.' });
item('ham', { name: 'Airborne Ham', type: 'food', val: 70, eat: [60, 30], buff: { def: 4, t: 180 }, ic: ['ham'], desc: 'Thrown at you by a professional. Still good.' });
item('oldcabbage', { name: 'Second-hand Cabbage', type: 'food', val: 2, eat: [6, 4], ic: ['crop', 'cabbage'], desc: 'It was thrown at you with feeling.' });
item('victoryroll', { name: 'Victory Roll', type: 'food', val: 90, eat: [120, 90], buff: { atk: .2, crit: .05, t: 240 }, ic: ['bread'], desc: 'Mostly butter. Entirely morale.' });
item('gooseegg', { name: 'Warm Egg', type: 'key', stack: 1, val: 0, ic: ['gooseegg'], desc: 'It is humming. Keep it in your bag overnight.', use: () => hint('It is warm, and it is humming. Sleep on it.') });
item('beatrice', { name: 'Beatrice', type: 'key', stack: 1, val: 0, ic: ['petgoose'], desc: 'Your goose, or the other way about. Use this to send her home or call her back.', use: () => callPet() });
item('goldegg', { name: 'Golden Egg', val: 140, ic: ['goldegg'], desc: 'Solid all the way through. Do not tell the hens.' });
item('goldgoose', { name: 'Golden Goose', type: 'place', place: 'goldgoose', val: 0, ic: ['prop', ['goldgoose', .48]], desc: 'A statue for your land. It lays one golden egg a night. Nobody has caught it at it.' });
item('champflag', { name: 'Champion\'s Banner', type: 'place', place: 'champflag', val: 0, ic: ['prop', ['champflag', .4]], desc: 'Looks well beside a front door. Or beside everybody\'s.' });
item('barding', { name: 'Caparison', type: 'key', stack: 1, val: 0, ic: ['caparison'], desc: 'Your horse wears it from now on, and goes a little faster for having been seen in it.' });
item('helm_laurel', { name: 'Victor\'s Laurel', type: 'armor', slot: 'helm', tier: 1, def: 6, crit: .04, hp: 20, lvl: 8, stack: 1, val: 900, ic: ['helm', { type: 'laurel' }], look: { helm: 'laurel' }, desc: '+4% critical chance, +20 health. It itches, but in a good way.' });
item('cape_champ', { name: 'Champion\'s Cape', type: 'armor', slot: 'cape', stack: 1, val: 1500, def: 5, hp: 25, crit: .05, spd: .05, lvl: 9, ic: ['cape', 'red'], look: { capeR: 'red' }, desc: '+25 health, +5% critical chance, +5% move speed. It was in a drawer for years.' });
item('adored', { name: 'Adored', type: 'buff', cheer: 1, val: 0, ic: ['rose'], buff: { atk: .2, spd: .08, t: 14 }, desc: 'The whole stand is on its feet.' });
TIERS.forEach((t, i) => {
  unique('nan' + i, 'axe', i, 'Till Death', { desc: 'One foe in four leaves its dinner behind.', butcher: .25, ic: ['held', { type: 'cleaver', m: 'steel', g: 'red' }], held: { type: 'cleaver', m: 'steel', g: 'red', k: 1.15 }, glow: 'red' });
  unique('never' + i, 'halberd', i, 'Never Once', { desc: 'A jousting lance, carried on foot. Reaches a good deal further than is polite.', len: 34, ic: ['held', { type: 'lance', m: 'steel' }], held: { type: 'lance', m: 'steel' }, glow: 'gold' });
  unique('gavel' + i, 'hammer', i, 'The Gavel', { desc: 'Every fifth blow is a sure critical, and stuns. Order, order.', fifth: 1, ic: ['held', { type: 'hammer', m: 'darkwood', g: 'gold' }], held: { type: 'hammer', m: 'darkwood', g: 'gold' }, glow: 'gold' });
  unique('heckler' + i, 'crossbow', i, 'The Heckler', { desc: 'Every bolt goes on to a second foe. It always has something to add.', bounce: 1, ic: ['held', { type: 'crossbow', m: 'red' }], held: { type: 'crossbow', m: 'red' }, glow: 'gold' });
});
const ricochet = (b, p) => { if (p.hop || p.told) return; p.told = 1; const S = new Set([b]), T = nearestFoe(p.src, 120, b.x, b.y, S); if (!T) return; const a = Math.atan2(T.y - b.y, T.x - b.x); shoot(p.src, a, { x: b.x, y: b.y, spr: p.spr, spd: p.spd || 380, rng: 150, mult: p.mult * .7, kb: p.kb * .5, hop: 1, hits: S, pierce: 1 }); };

/* ================= Beatrice ================= */
const Pet = { a: null };
function callPet() { G.stats.pet = G.stats.pet === 1 ? 2 : 1; sfx('honk', P.x, P.y, .5); hint(G.stats.pet === 1 ? 'Beatrice comes running. It is not a graceful sight.' : 'Beatrice goes home. She takes her time about it.'); if (G.stats.pet === 2 && Pet.a) { burst(Pet.a.x, Pet.a.y, 8, 'down', 14, 60); dropPet(); } }
function dropPet() { const a = Pet.a; Pet.a = null; if (!a) return; for (const m of [G.map, G.world]) if (m) { const i = m.actors.indexOf(a); if (i >= 0) m.actors.splice(i, 1); } }
function petTick(dt) {
  if (G.stats.pet !== 1 || P.dead) { if (Pet.a) dropPet(); return; } let a = Pet.a; if (!a || !G.map.actors.includes(a)) { a = Pet.a = { kind: 'pet', type: 'petgoose', team: 2, party: 1, name: 'Beatrice', x: P.x - 14, y: P.y + 8, r: 5, st: {}, vx: 0, vy: 0, kx: 0, ky: 0, aim: 0, walk: 0, mass: 1, fly: 0, seed: 1, cd: 1, z: 0 }; G.map.actors.push(a); }
  a.moving = Math.max(0, (a.moving || 0) - dt); if (a.emo && (a.emo[1] -= dt) <= 0) a.emo = null; if (a.hitT > 0 && a.hitT - dt <= 0) a.an = null; a.cd -= dt; const d = dist(a.x, a.y, P.x, P.y); if (d > 270 || P.horse && d > 120) { a.x = P.x - Math.cos(P.aim) * 14; a.y = P.y - Math.sin(P.aim) * 10; return; }
  let T = G.lastFoe; if (!T || T.dead || T.D && T.D.toy || P.combat <= 0 || dist(T.x, T.y, P.x, P.y) > 130 || !G.map.actors.includes(T)) T = null;
  if (T) { const q = dist(T.x, T.y, a.x, a.y) - T.r; a.aim = angLerp(a.aim, Math.atan2(T.y - a.y, T.x - a.x), .2); if (q > 12) steer(a, T.x, T.y, 118, dt); else if (a.cd <= 0) { a.cd = 1.15; a.hitT = .22; hurt(T, 2 + P.lvl * 1.1, a, { kb: 24 }); if (rnd() < .25) sfx('honk', a.x, a.y, .35); } return; }
  if (d > 30) { steer(a, P.x, P.y, Math.min(220, P.spd * (P.horse ? 2 : 1) * (d > 70 ? 1.4 : .96)), dt); a.aim = Math.atan2(a.vy, a.vx); } else if (a.cd <= 0) { a.cd = 6 + rnd() * 14; a.aim = rnd() * TAU; if (rnd() < .4) { sfx('honk', a.x, a.y, .3); a.emo = [rnd.pick(['note', '...', '!']), 1.4]; } }
}
const patPet = a => { if (a.pat > G.clock) { a.emo = ['...', 1.4]; sfx('honk', a.x, a.y, .4); return; } a.pat = G.clock + 20; a.emo = ['heart', 1.8]; sfx('honk', a.x, a.y, .3); burst(a.x, a.y, 14, 'heal', 6, 30, { grav: -30 }); };
