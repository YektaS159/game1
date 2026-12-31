'use strict';
/* The living valley: weather, water, fires, birds, insects, bells and beasts. All synthesised, all placed left or right of where you stand. */
const Amb = { beds: null, scan: 0, t: 0, near: { sea: 0, river: 0, fire: 0, lava: 0, sx: 0, rx: 0, fx: 0 }, next: {}, hour: -1, gust: 0, cryT: 0, clock: 0 };

/* ---- shapes of sound ---- */
/* a sung line through points [seconds, hertz], with optional vibrato [hertz, depth] and a formant [hertz, q] that turns a buzz into a throat */
function glide(type, pts, vol, delay, bus, vib, form) {
  const C = Snd.ctx, t0 = C.currentTime + (delay || 0), o = C.createOscillator(), g = C.createGain(), D = pts[pts.length - 1][0]; o.type = type; o.frequency.setValueAtTime(pts[0][1], t0); for (let i = 1; i < pts.length; i++) o.frequency.linearRampToValueAtTime(pts[i][1], t0 + pts[i][0]);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(.035, D * .25)); g.gain.setValueAtTime(vol, t0 + D * .62); g.gain.linearRampToValueAtTime(0, t0 + D);
  if (vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + D + .02); }
  let out = o; if (form) { const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = form[0]; f.Q.value = form[1] || 2; o.connect(f); out = f; } out.connect(g); g.connect(bus || Snd.out || Snd.sfx); o.start(t0); o.stop(t0 + D + .03);
}
const R2 = (a, b) => a + Math.random() * (b - a), HZ = (f, k = .03) => f * R2(1 - k, 1 + k);

/* ---- singers. b is where the sound goes, v how loud ---- */
const SONGBIRD = {
  chiff(b, v) { const n = 5 + Math.random() * 6 | 0, hi = R2(4100, 4600); for (let i = 0; i < n; i++) tone('sine', i % 2 ? hi * .83 : hi, (i % 2 ? hi * .83 : hi) * .86, .12, .05 * v, i * .215, b); },
  robin(b, v) { let t = 0; const n = 9 + Math.random() * 8 | 0; for (let i = 0; i < n; i++) { const f = R2(2700, 5000), d = R2(.05, .15); glide('sine', [[0, f], [d * .5, f * R2(.8, 1.3)], [d, f * R2(.75, 1.15)]], .035 * v, t, b); t += d + R2(.015, .09); } },
  blackbird(b, v) { let t = 0; const n = 4 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { const f = R2(1650, 2650), d = R2(.13, .27); glide('sine', [[0, f], [d * .4, f * R2(.9, 1.18)], [d, f * R2(.85, 1.08)]], .045 * v, t, b, [R2(9, 22), 40]); t += d + R2(.03, .1); } for (let i = 0; i < 5; i++) tone('sine', R2(4200, 6000), R2(3800, 5600), .045, .018 * v, t + i * .055, b); },
  cuckoo(b, v) { const n = 3 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { glide('sine', [[0, 700], [.17, 690]], .055 * v, i * 1.2, b); glide('sine', [[0, 556], [.3, 548]], .05 * v, i * 1.2 + .3, b); } },
  pigeon(b, v) { for (let r = 0; r < 2; r++) [[0, .2, 452], [.27, .5, 478], [.86, .42, 462], [1.42, .19, 456], [1.68, .22, 446]].forEach(([t, d, f]) => { glide('sine', [[0, f * .97], [d * .3, f], [d, f * .95]], .055 * v, t + r * 2.25, b, [26, 9]); }); },
  lark(b, v) { let f = 3900; for (let i = 0; i < 38; i++) { f = clamp(f + R2(-700, 700), 2900, 5700); tone('sine', f, f * R2(.86, 1.2), .06, .017 * v, i * .078, b); } },
  gull(b, v) { const n = 3 + Math.random() * 4 | 0, f = HZ(1080, .1); for (let i = 0; i < n; i++) { const k = 1 - i * .035; glide('sawtooth', [[0, f * .8 * k], [.08, f * 1.36 * k], [.34, f * .82 * k]], .05 * v, i * .4 + (i ? .15 : 0), b, null, [1500, 2.4]); } },
  crow(b, v) { const n = 2 + Math.random() * 2 | 0, f = HZ(500, .08); for (let i = 0; i < n; i++) { glide('sawtooth', [[0, f * .9], [.05, f * 1.08], [.3, f * .74]], .09 * v, i * .46, b, [58, 60], [1250, 2.2]); hiss(.24, .035 * v, 'bandpass', 1500, 1000, 1.4, i * .46, b); } },
  cockerel(b, v) { const f = 520; for (const [t, p] of [[0, [[0, f * .8], [.13, f]]], [.2, [[0, f * 1.12], [.16, f * 1.2]]], [.42, [[0, f * 1.3], [.12, f * 1.52], [.66, f * 1.46], [1.1, f * .84]]]]) glide('sawtooth', p, .1 * v, t, b, [7, 12], [1500, 1.7]); },
  owl(b, v) { for (const [t, d] of [[0, .32], [.95, .13], [1.13, .13], [1.31, .75]]) glide('sine', [[0, 356], [d * .3, 374], [d, 352]], .075 * v, t, b, [5.5, d > .3 ? 9 : 2]); },
  frog(b, v) { const f = R2(120, 190), n = 1 + Math.random() * 3 | 0; for (let j = 0; j < n; j++) for (let i = 0; i < 7; i++) tone('square', f * (1 + i * .02), f * .8, .034, .028 * v * (1 - Math.abs(i - 4) * .12), j * .5 + i * .037, b); },
  wolf(b, v) { const f = HZ(330, .1); glide('sine', [[0, f * .8], [.5, f * 1.5], [1.7, f * 1.42], [2.5, f * .92]], .05 * v, 0, b, [5, 7]); glide('triangle', [[0, f * .8], [.5, f * 1.5], [1.7, f * 1.42], [2.5, f * .92]], .014 * v, 0, b, [5, 7]); },
  drip(b, v) { const f = R2(900, 1700); tone('sine', f, f * .52, .09, .1 * v, 0, b); if (Math.random() < .4) tone('sine', f * 1.3, f * .7, .07, .05 * v, R2(.12, .3), b); },
  dig(b, v) { const n = 3 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { tone('triangle', HZ(1650), 1480, .1, .06 * v, i * .62, b); hiss(.05, .05 * v, 'bandpass', 2400, 1200, 1, i * .62, b); } },
  creak(b, v) { glide('sawtooth', [[0, R2(60, 90)], [.6, R2(50, 120)], [1.3, R2(45, 70)]], .05 * v, 0, b, [R2(11, 18), 14], [420, 3]); hiss(.9, .05 * v, 'lowpass', 500, 90, 1, .5, b); },
  whisper(b, v) { glide('sine', [[0, 392], [1.4, 415], [2.8, 370]], .022 * v, 0, b, [4.4, 6]); glide('sine', [[0, 466], [1.6, 440], [3, 494]], .017 * v, .2, b, [4.9, 6]); hiss(2.2, .03 * v, 'bandpass', 900, 1500, 6, .1, b); },
  hammer(b, v) { let t = 0; for (const [d, k] of [[.62, 1], [.62, 1], [.62, .9], [.2, .4], [.5, .4], [.62, 1], [.62, .9]]) { tone('triangle', HZ(1960, .01), 1890, .26, .11 * v * k, t, b); tone('triangle', HZ(3120, .01), 3010, .2, .05 * v * k, t, b); hiss(.03, .1 * v * k, 'highpass', 2500, 4000, 1, t, b); t += d; } },
  bell(b, v) { for (const [m, a, d] of [[.5, .5, 5], [1, 1, 4], [1.19, .5, 3.2], [1.5, .4, 2.6], [2, .55, 2.2], [2.52, .28, 1.5], [3.01, .2, 1.1], [4.1, .1, .7]]) tone('sine', 262 * m, 261.4 * m, d, .13 * v * a, 0, b); hiss(.05, .1 * v, 'bandpass', 1800, 900, 1, 0, b); },
  thunder(b, v) { hiss(R2(2.4, 4), .5 * v, 'lowpass', R2(260, 520), 45, 1, 0, b); hiss(1.2, .34 * v, 'lowpass', 180, 50, 1, R2(.5, 1), b); tone('sine', 52, 28, 1.8, .24 * v, .05, b); },
  bubble(b, v) { const n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { const f = R2(90, 210); tone('sine', f, f * 2.1, .09, .09 * v, i * R2(.08, .22), b); } },
  gurgle(b, v) { const n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { const f = R2(420, 980); tone('sine', f, f * 1.5, .055, .022 * v, i * R2(.05, .14), b); } },
  laugh(b, v) { const f = R2(130, 250), n = 3 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) glide('sawtooth', [[0, f * (1.25 - i * .05)], [.1, f * (.95 - i * .04)]], .05 * v, i * .155, b, null, [760, 2.6]); },
  mug(b, v) { tone('triangle', HZ(1250, .1), 1190, .1, .035 * v, 0, b); tone('triangle', HZ(2130, .1), 2080, .08, .02 * v, .015, b); }
};

/* who sings when. e: { reg, h hour, day, night, rain, season, floor } */
const GREEN = new Set(['meadow', 'farm', 'town', 'forest', 'hills']);
const CHORUS = [
  ['chiff', [7, 20], e => e.day && !e.rain && GREEN.has(e.reg) && e.season < 2, .8],
  ['robin', [5, 15], e => (e.day || e.h > 4.6 && e.h < 6) && !e.rain && GREEN.has(e.reg), .9],
  ['blackbird', [7, 19], e => !e.rain && GREEN.has(e.reg) && e.season < 3 && (e.h > 4.5 && e.h < 10 || e.h > 16.5 && e.h < 20.6), 1],
  ['cuckoo', [26, 70], e => e.day && !e.rain && e.season === 0 && (e.reg === 'forest' || e.reg === 'meadow' || e.reg === 'farm'), .6, 1],
  ['pigeon', [18, 44], e => e.day && !e.rain && (e.reg === 'town' || e.reg === 'farm' || e.reg === 'forest') && e.season < 3, .75],
  ['lark', [16, 40], e => e.day && !e.rain && (e.reg === 'meadow' || e.reg === 'hills') && e.season < 2, .8],
  ['gull', [5, 16], e => e.day && (e.reg === 'coast' || e.reg === 'isle'), .9],
  ['crow', [10, 30], e => e.day && (e.reg === 'barrow' || e.season === 3 && GREEN.has(e.reg)), .8, .5],
  ['owl', [14, 40], e => e.night && !e.rain && (e.reg === 'forest' || e.reg === 'farm' || e.reg === 'meadow' || e.reg === 'barrow'), .9, 1],
  ['frog', [2, 7], e => e.reg === 'swamp' || (e.night || e.rain) && Amb.near.river > .1 && e.season < 3 && !e.floor, .9],
  ['wolf', [30, 80], e => e.night && (e.reg === 'forest' || e.reg === 'frost' || e.reg === 'hills'), .7, 1.4],
  ['whisper', [14, 34], e => e.reg === 'barrow' && (e.night || e.h < 7), .9, 1.2],
  ['creak', [16, 46], e => e.floor > 0, .8, 1],
  ['dig', [22, 60], e => e.floor > 0, .5, 1.5],
  ['drip', [1.4, 6], e => e.floor > 0, .7, 1.1],
  ['bubble', [1.2, 4], e => Amb.near.lava > .06, .8],
  ['gurgle', [.5, 1.9], e => Amb.near.river > .12 && !e.floor, .9],
  ['thunder', [24, 75], e => e.rain && e.reg !== 'frost', .75, .5]
];

/* ---- steady beds: one looping noise each, shaped and faded ---- */
function ambBuild() {
  const C = Snd.ctx, sr = C.sampleRate, mk = (sec, f) => { const b = C.createBuffer(1, sr * sec | 0, sr); f(b.getChannelData(0)); return b; };
  const soft = (a, n) => { for (let i = 0; i < n; i++) { const k = i / n; a[i] = a[i] * k + a[a.length - n + i] * (1 - k); } }; /* hide the seam where the loop joins */
  const pink = mk(6, a => { let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < a.length; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0527; a[i] = (b0 + b1 + b2 + w * .1848) * .2; } soft(a, sr * .2 | 0); });
  const brown = mk(6, a => { let l = 0; for (let i = 0; i < a.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; a[i] = l * 3.4; } soft(a, sr * .4 | 0); });
  const cricket = mk(5, a => { for (let v = 0; v < 5; v++) { const f = 4050 + v * 230 + Math.random() * 90, gap = .42 + v * .07, amp = .16 / (1 + v * .5); for (let t = Math.random() * .3; t < 4.8; t += gap * (.96 + Math.random() * .08)) for (let p = 0; p < 3; p++) { const s = (t + p * .034) * sr | 0, n = sr * .024 | 0; for (let i = 0; i < n && s + i < a.length; i++) a[s + i] += Math.sin(6.2832 * f * i / sr) * Math.sin(Math.PI * i / n) * amp; } } });
  const crackle = mk(5, a => { for (let k = 0; k < 95; k++) { const s = Math.random() * (a.length - 2000) | 0, n = 60 + Math.random() * 500 | 0, amp = Math.random() ** 3 * .9 + .05; let l = 0; for (let i = 0; i < n; i++) { l = l * .4 + (Math.random() * 2 - 1) * .6; a[s + i] += l * amp * Math.exp(-i / n * 5); } } });
  const murmur = mk(6, a => { for (let v = 0; v < 7; v++) { const f0 = 105 + Math.random() * 130, F = 420 + Math.random() * 480; let ph = 0, env = 0, tgt = 0, next = 0, x1 = 0, x2 = 0; const w = 6.2832 * F / sr, r = .985; for (let i = 0; i < a.length; i++) { if (i > next) { tgt = Math.random() < .35 ? 0 : Math.random(); next = i + sr * (.07 + Math.random() * .17); } env += (tgt - env) * .0009; ph += f0 * (1 + .12 * Math.sin(i / sr * 3.1 + v)) / sr; const src = (ph % 1 < .14 ? 1 : -.16) * env, y = src * .05 + 2 * r * Math.cos(w) * x1 - r * r * x2; x2 = x1; x1 = y; a[i] += y * .11; } } soft(a, sr * .3 | 0); });
  const bed = (buf, type, f, q, rate = 1) => { const s = C.createBufferSource(), fl = C.createBiquadFilter(), g = C.createGain(), p = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(p); p.connect(Snd.world); s.start(0, Math.random() * 4); return { g, f: fl, p, v: 0 }; };
  Amb.beds = { wind: bed(pink, 'bandpass', 380, .6), whistle: bed(pink, 'bandpass', 860, 13), leaves: bed(pink, 'highpass', 2600, .4, 1.2), rain: bed(pink, 'highpass', 1500, .3, 1.35), patter: bed(brown, 'lowpass', 700, .5, 1.3), sea: bed(brown, 'lowpass', 520, .4, 1), foam: bed(pink, 'highpass', 2100, .3, .8), river: bed(pink, 'bandpass', 1150, .55, 1), cave: bed(brown, 'lowpass', 150, .6, .7), cricket: bed(cricket, 'highpass', 1800, .3), cricket2: bed(cricket, 'highpass', 1800, .3, .87), fire: bed(crackle, 'highpass', 500, .3), hearth: bed(brown, 'lowpass', 210, .5, 1), lava: bed(brown, 'lowpass', 260, .8, .5), crowd: bed(murmur, 'lowpass', 900, .4) };
  if (Amb.beds.cricket.p.pan) { Amb.beds.cricket.p.pan.value = -.55; Amb.beds.cricket2.p.pan.value = .6; }
}
function bedTo(k, v, f, pan) { const b = Amb.beds[k], n = Snd.ctx.currentTime; if (Math.abs(v - b.v) > .0008 || (v === 0) !== (b.v === 0)) { b.g.gain.setTargetAtTime(v, n, .45); b.v = v; } if (f) b.f.frequency.setTargetAtTime(f, n, .6); if (pan != null && b.p.pan) b.p.pan.setTargetAtTime(clamp(pan, -.8, .8), n, .3); }

/* what is around you: water, fire and lava within earshot, and on which side */
const RINGS = []; for (const r of [1.5, 4, 7, 10, 14]) for (let i = 0; i < 12; i++) RINGS.push([Math.cos(i / 12 * TAU) * r, Math.sin(i / 12 * TAU) * r, 1 / (1 + r * .32)]);
function ambScan(x, y) {
  const N = Amb.near, m = G.map; let sea = 0, riv = 0, lav = 0, sx = 0, rx = 0; const tx = x / 16, ty = y / 16, salt = m.region(x, y) === 'coast' || ty > 164;
  for (const [a, b, w] of RINGS) { const px = tx + a, py = ty + b; if (px < 0 || py < 0 || px >= m.w || py >= m.h) continue; if (m.hc) { if (Tide.L - landH(m, px * 16, py * 16) > .04) { sea += w; sx += a * w; } continue; } const t = m.tile(px | 0, py | 0); if (t === T.WATER || t === T.DEEP) { if (salt && py > 166) { sea += w; sx += a * w; } else { riv += w; rx += a * w; } } else if (t === T.LAVA) lav += w; }
  N.sea = Math.min(1, sea / 9); N.river = Math.min(1, riv / 9); N.lava = Math.min(1, lav / 8); N.sx = sea ? sx / sea / 8 : 0; N.rx = riv ? rx / riv / 8 : 0; if (m.floor) N.sea = 0;
  let f = 0, fx = 0; m.near(x, y, 150, p => { if (p.light && p.light[3] === 'fire' && !p.gone) { const d = dist(p.x, p.y, x, y), w = clamp(1 - d / 150, 0, 1) ** 2 * (p.k === 'torch' || p.k === 'lamp' ? .3 : 1); if (w > f) { f = w; fx = (p.x - x) / 150; } } }); N.fire = f; N.fx = fx;
}
const swell = t => { const k = (t % 1 + 1) % 1; return k < .32 ? Math.sin(k / .32 * Math.PI / 2) ** 2 : Math.cos((k - .32) / .68 * Math.PI / 2) ** 2; };
const POINTS = { bell: [113.2, 119], forge: [118, 106.8], boar: [90.6, 105.5] };
const heard = (k, x, y, r) => clamp(1 - dist(POINTS[k][0] * 16, POINTS[k][1] * 16, x, y) / r, 0, 1) ** 1.6, side = (k, x) => (POINTS[k][0] * 16 - x) / 260;

function panBus(p, far) { if (far) return Snd.rev ? Snd.revIn[p < -.2 ? 0 : p > .2 ? 2 : 1] : Snd.world; const L = Snd.wpan; return L ? L[clamp(Math.round((p + .8) / 1.6 * 4), 0, 4)] : Snd.world; }
function sing(k, p, v, far) { SONGBIRD[k](panBus(p), v * (far ? .55 : 1)); if (far && Snd.rev) SONGBIRD[k](panBus(p, 1), v * .6 * far); }

function ambTick(dt) {
  const C = Snd.ctx; if (!C || !Snd.world || C.state === 'suspended' && !C.offline) return; Amb.clock += dt; if ((Amb.t -= dt) > 0) return; const step = .25; Amb.t = step; if (!Amb.beds) ambBuild();
  const play = G.mode === 'play' && G.map, time = play ? G.time : 23 * 60, x = play ? G.cam.x : 0, y = play ? G.cam.y : 0, reg = play ? G.map.region(x, y) : 'meadow', floor = play ? G.map.floor || 0 : 0, h = time / 60 % 24;
  const e = { reg, h, day: h > 5.6 && h < 19.4, night: h > 20.3 || h < 4.7, rain: play && G.rain && !floor, season: play ? G.season : 1, floor }, N = Amb.near;
  if ((Amb.scan -= step) <= 0) { Amb.scan = .6; if (play) ambScan(x, y); else { N.sea = N.river = N.lava = 0; N.fire = .8; N.fx = 0; } }
  if (play && G.show) { for (const k in Amb.beds) if (k !== 'crowd') bedTo(k, 0); bedTo('crowd', .08, 0, 0); return; } if (play && G.map.room) { const r = G.rain ? 1 : 0; for (const k in Amb.beds) if (!['fire', 'hearth', 'rain', 'patter', 'crowd', 'wind'].includes(k)) bedTo(k, 0); bedTo('wind', r * .02, 300); bedTo('rain', r * .012); bedTo('patter', r * .12, 420); bedTo('fire', N.fire * .24, 0, N.fx); bedTo('hearth', N.fire * .1, 0, N.fx); bedTo('crowd', G.scn && G.scn.hub || 0, 0, 0); return; }
  const c = Amb.clock, gust = .35 + .65 * vnoise(c * .16, 3.7), g2 = vnoise(c * .5, 9.1); Amb.gust = gust; const snow = reg === 'frost' || e.season === 3 && GREEN.has(reg);
  const W = floor ? 0 : ({ meadow: .3, farm: .22, town: .15, forest: .26, barrow: .5, swamp: .24, frost: .95, cinder: .6, coast: .55, hills: .6, isle: .62, flats: .78, bank: .7, wreck: .7, stacks: .8, abbey: .5 }[reg] || .3) * (e.rain ? 1.4 : 1);
  bedTo('wind', W * gust * .17, 260 + gust * 260 + (reg === 'frost' ? 140 : reg === 'cinder' ? -90 : 0), (g2 - .5) * .8); bedTo('whistle', floor ? 0 : (reg === 'frost' ? .1 : reg === 'barrow' ? .055 : reg === 'hills' ? .025 : 0) * Math.max(0, gust - .45) * 2, 620 + g2 * 560, (g2 - .5) * 1.2);
  bedTo('leaves', floor || snow ? 0 : (reg === 'forest' ? .055 : reg === 'swamp' ? .03 : reg === 'meadow' || reg === 'farm' ? .018 : 0) * Math.max(0, gust - .3) * 1.5); const wet = e.rain && !snow && reg !== 'cinder' ? 1 : 0; bedTo('rain', wet * .085); bedTo('patter', wet * .16);
  const sw = swell(c / 9.2), sw2 = swell(c / 13.7 + .4); bedTo('sea', N.sea * (.1 + .24 * sw + .1 * sw2), 380 + 420 * sw, N.sx); bedTo('foam', N.sea * .05 * Math.max(0, sw - .25), 0, N.sx); bedTo('river', N.river * .07 * (floor ? 1.2 : 1), 950 + g2 * 500, N.rx);
  bedTo('cave', floor ? .19 : 0); const cr = !floor && !snow && !(play && G.map.isle) && !e.rain && reg !== 'cinder' && reg !== 'barrow' ? clamp((h > 12 ? h - 19.2 : 5.2 - h) / 1.6, 0, 1) * (e.season === 2 ? .55 : 1) * (reg === 'town' ? .4 : reg === 'coast' ? .5 : 1) : 0; bedTo('cricket', cr * .085); bedTo('cricket2', cr * .05);
  bedTo('fire', N.fire * .3, 0, N.fx); bedTo('hearth', N.fire * .1, 0, N.fx); bedTo('lava', N.lava * .14);
  if (Snd.sfxSend) Snd.sfxSend.gain.setTargetAtTime(floor ? .34 : reg === 'barrow' ? .07 : 0, C.currentTime, .4);
  if (play && !floor) { const b = heard('boar', x, y, 230) * (h > 16 || h < 1 ? 1 : h > 11 && h < 14 ? .6 : 0); const near = Crowd.on ? clamp(1.35 - dist(x, y, RING.cx, RING.cy) / 420, 0, 1) : 0; const fr = fairDay() && h > 7 && h < 23 && !G.map.isle ? clamp(1.25 - dist(x, y, HUB[0] * 16, HUB[1] * 16) / 340, 0, 1) : 0; bedTo('crowd', Math.max(b * .085, near * (.07 + Crowd.cheer * .1 + Crowd.boo * .06), fr * .075), 0, fr > .1 ? clamp((HUB[0] * 16 - x) / 300, -.6, .6) : near > .1 ? clamp((RING.cx - x) / 300, -.7, .7) : side('boar', x)); if (b > .1 && Math.random() < step / 9) sing(Math.random() < .6 ? 'laugh' : 'mug', side('boar', x) + R2(-.2, .2), b);
    const f = heard('forge', x, y, 330); if (f > .03 && h > 7.5 && h < 18 && Math.random() < step / 7 && (Amb.next.hammer || 0) < c) { Amb.next.hammer = c + 9; sing('hammer', side('forge', x), f * .8); }
    const H = Math.floor(h); if (H !== Amb.hour) { if (Amb.hour >= 0 && (H === Amb.hour + 1 || H === 0) && H % 3 === 0 && H >= 6) { const v = heard('bell', x, y, 1500) * .9, n = H === 12 ? 4 : 2; if (v > .02) for (let i = 0; i < n; i++) later(i * 1.9, () => { if (Snd.ctx && G.mode === 'play' && !G.map.floor) sing('bell', side('bell', x) * .6, v, .6); }); } if (H === 6 && (reg === 'farm' || reg === 'town' || reg === 'meadow')) later(1.2 + Math.random() * 2, () => { if (Snd.ctx) { sing('cockerel', R2(-.7, .7), .8, .4); later(3.4, () => Snd.ctx && sing('cockerel', R2(-.7, .7), .35, .8)); } }); Amb.hour = H; } } else { bedTo('crowd', 0); Amb.hour = floor ? Amb.hour : -1; }
  for (const [k, gap, when, v, far] of CHORUS) { if (!when(e)) { delete Amb.next[k]; continue; } if (Amb.next[k] == null) { Amb.next[k] = c + R2(.2, gap[1] * .7); continue; } if (c < Amb.next[k]) continue; Amb.next[k] = c + R2(gap[0], gap[1]); if (k === 'thunder' && play && !reduceMotion && typeof FX !== 'undefined') { FX.flash = .16; FX.flashC = '#dfe8ff'; later(R2(.5, 1.8), () => Snd.ctx && sing('thunder', R2(-.6, .6), v, far)); continue; } sing(k, R2(-.8, .8), v * R2(.45, 1), far); }
}

/* ---- throats: what a monster says when it sees you, when it is hurt and when it dies ---- */
const VOX = {
  squeak(k, v, f = 2100) { const n = k === 'hurt' ? 1 : k === 'die' ? 3 : 2; for (let i = 0; i < n; i++) glide('square', [[0, HZ(f, .12)], [.03, HZ(f * 1.25, .1)], [.07, f * (k === 'die' ? .55 : .9)]], .035 * v, i * .085); },
  grunt(k, v, f = 105) { const d = k === 'die' ? .6 : k === 'see' ? .34 : .16; glide('sawtooth', [[0, f * 1.15], [d * .3, f * (k === 'hurt' ? 1.5 : 1.25)], [d, f * .68]], .2 * v, 0, null, [24, f * .16], [f * 5, 1.4]); hiss(d * .8, .07 * v, 'bandpass', f * 9, f * 4, 1.2); },
  growl(k, v, f = 96) { if (k === 'hurt') return glide('sawtooth', [[0, f * 6], [.05, f * 9], [.17, f * 5]], .1 * v, 0, null, null, [1300, 1.6]); const d = k === 'die' ? .5 : .5; glide('sawtooth', [[0, f], [d * .5, f * 1.35], [d, f * .75]], .22 * v, 0, null, [31, f * .3], [f * 7, 1.5]); if (k === 'die') glide('sawtooth', [[0, f * 7], [.4, f * 3]], .07 * v, 0, null, [9, 30], [1100, 2]); },
  squelch(k, v, f = 300) { tone('sine', f, f * (k === 'die' ? .22 : .5), k === 'die' ? .34 : .15, .14 * v); hiss(k === 'die' ? .3 : .11, .13 * v, 'lowpass', 1100, 240, 3); if (k === 'die') for (let i = 0; i < 4; i++) tone('sine', R2(260, 620), 150, .06, .06 * v, .06 + i * .06); },
  yelp(k, v, f = 430) { const P2 = k === 'see' ? [[0, f], [.08, f * 1.7], [.15, f * 1.2], [.26, f * 1.9]] : k === 'hurt' ? [[0, f * 1.8], [.12, f * 1.1]] : [[0, f * 2], [.16, f * 1.6], [.42, f * .7]]; glide('sawtooth', P2, .13 * v, 0, null, [k === 'die' ? 13 : 0, 26], [f * 3.4, 1.7]); },
  man(k, v, f = 132) { const P2 = k === 'see' ? [[0, f], [.07, f * 1.28], [.2, f * .92]] : k === 'hurt' ? [[0, f * 1.35], [.16, f * .8]] : [[0, f * 1.55], [.2, f * 1.25], [.55, f * .6]]; glide('sawtooth', P2, .2 * v, 0, null, null, [k === 'hurt' ? 560 : 720, 1.9]); glide('sawtooth', P2, .07 * v, 0, null, null, [1350, 3]); },
  cackle(k, v, f = 470) { const n = k === 'hurt' ? 1 : k === 'die' ? 3 : 6; for (let i = 0; i < n; i++) glide('sawtooth', [[0, f * (1.35 - i * .06)], [.09, f * (.96 - i * .05)]], .12 * v, i * .115, null, null, [1500, 2.2]); if (k === 'die') glide('sawtooth', [[0, f * 1.4], [.6, f * .5]], .11 * v, .34, null, [10, 24], [1400, 2]); },
  rattle(k, v, f = 1500) { const n = k === 'hurt' ? 2 : k === 'die' ? 11 : 5; for (let i = 0; i < n; i++) { const q = R2(f * .75, f * 1.6); tone('triangle', q, q * .8, .035, .1 * v, i * (k === 'die' ? .045 : .06) + Math.random() * .015); } },
  wail(k, v, f = 480) { if (k === 'hurt') return glide('sine', [[0, f * 1.6], [.24, f]], .08 * v, 0, null, [8, 20]); const D = k === 'die' ? 1.2 : .8, L = [[0, f * .9], [D * .4, f * 1.7], [D, f * (k === 'die' ? .5 : 1)]]; glide('sine', L, .09 * v, 0, null, [6, 18]); glide('sine', L.map(p => [p[0], p[1] * 1.5]), .03 * v, .03, null, [6.6, 22]); },
  grind(k, v, f = 52) { const d = k === 'hurt' ? .16 : k === 'die' ? .9 : .5; hiss(d, .3 * v, 'lowpass', 420, 120, 2); glide('sawtooth', [[0, f], [d, f * .7]], .13 * v, 0, null, [17, 9], [240, 1.2]); if (k === 'die') for (let i = 0; i < 6; i++) hiss(.1, .16 * v, 'lowpass', 900, 200, 1, .1 + i * .11); },
  hissy(k, v) { hiss(k === 'hurt' ? .12 : .34, .12 * v, 'highpass', 3600, 5200, 1.4); for (let i = 0; i < (k === 'hurt' ? 2 : 5); i++) tone('square', R2(700, 1300), 500, .014, .05 * v, i * .035); if (k === 'die') glide('sawtooth', [[0, 900], [.5, 260]], .06 * v, .05, null, [28, 90], [1800, 2]); },
  click(k, v) { for (let i = 0; i < (k === 'hurt' ? 1 : k === 'die' ? 6 : 3); i++) { tone('square', R2(480, 720), 320, .02, .08 * v, i * .075); hiss(.02, .1 * v, 'bandpass', 2600, 1800, 2, i * .075); } },
  roar(k, v, f = 82) { const d = k === 'hurt' ? .22 : 1; glide('sawtooth', [[0, f], [d * .35, f * 1.7], [d, f * .6]], .26 * v, 0, null, [27, f * .25], [f * 7, 1]); hiss(d, .14 * v, 'bandpass', 700, 260, .8); }
};
const CRY = { rat: ['squeak', 2100], bat: ['squeak', 3300], boar: ['grunt', 118], slime: ['squelch', 330], goblin: ['yelp', 430], gobarch: ['yelp', 500], wolf: ['growl', 100], frostwolf: ['growl', 82], spider: ['hissy'], bear: ['roar', 74], bandit: ['man', 128], cutthroat: ['man', 158], corsair: ['man', 112], raider: ['man', 98], cultist: ['man', 142], crab: ['click'], skeleton: ['rattle', 1500], skelarch: ['rattle', 1750], skelguard: ['rattle', 1150], ghost: ['wail', 480], hollow: ['wail', 330], ooze: ['squelch', 210], witch: ['cackle', 470], ogre: ['grunt', 70], yeti: ['roar', 62], imp: ['cackle', 760], golem: ['grind', 52],
  mossback: ['grunt', 66], silkmother: ['hissy'], grummok: ['yelp', 210], sirhollow: ['wail', 240], oldroot: ['grind', 44], jarl: ['man', 84], icegolem: ['grind', 40], cinderking: ['roar', 58], ashwyrm: ['roar', 46], strawking: ['cackle', 205], strawman: ['rattle', 820], strawdoll: ['hissy'] };
function beastSay(m, k) {
  const c = CRY[m.type]; if (!c || !Snd.ctx || !G.cam) return; const n = Snd.ctx.currentTime; if (k !== 'die' && n < Amb.cryT) return; const d = dist(m.x, m.y, G.cam.x, G.cam.y); let v = clamp(1.2 - d / 280, 0, 1) * (m.boss ? 1.25 : m.elite ? 1.1 : .8); if (v < .05) return; Amb.cryT = n + (k === 'see' ? .3 : .16);
  const f = c[1] ? c[1] * (m.elite ? .84 : 1) * R2(.94, 1.07) : undefined; Snd.out = Snd.pan && Snd.pan[clamp(Math.round((m.x - G.cam.x) / 220 * 2 + 2), 0, 4)]; VOX[c[0]](k, v, f); Snd.out = null;
}

/* your own grunt when something connects; pitched by who you made */
function VOXP(k) { if (!Snd.ctx || Math.random() < .55) return; const f = 118 + (P.name.length * 37 + (P.name.charCodeAt(0) || 0)) % 90; VOX.man(k, .42, f * R2(.96, 1.05)); }

/* footsteps change with the ground */
function stepOn(tl, v = 1) {
  if (!Snd.ctx) return; if (tl === T.COBBLE || tl === T.SLAB || tl === T.CAVE || tl === T.ROCK) { hiss(.035, .07 * v, 'bandpass', R2(1500, 2100), 700, 1.6); tone('triangle', R2(230, 300), 130, .03, .035 * v); }
  else if (tl === T.PLANK) { tone('triangle', R2(150, 190), 90, .06, .1 * v); hiss(.03, .04 * v, 'bandpass', 900, 500, 1.4); } else if (tl === T.SNOW) { hiss(.085, .07 * v, 'bandpass', R2(2300, 3000), 1500, .9); hiss(.05, .04 * v, 'highpass', 3600, 4600, 1, .035); } else if (tl === T.ICE) tone('sine', R2(1700, 2300), 1500, .04, .03 * v);
  else if (tl === T.MUD) { hiss(.09, .1 * v, 'lowpass', 700, 200, 4); tone('sine', R2(180, 260), 90, .06, .04 * v); } else if (tl === T.SAND || tl === T.ASH) hiss(.075, .055 * v, 'bandpass', R2(1300, 1800), 700, .7); else if (tl === T.DIRT) hiss(.045, .055 * v, 'lowpass', R2(900, 1300), 300); else hiss(.06, .05 * v, 'bandpass', R2(2200, 3100), 1200, .8);
}

/* which tune fits: danger first, then night and winter, then the place */
function songFor(reg, boss) {
  if (boss) return boss.D.song || 'boss'; if (G.bout && G.bout.stage !== 'over') return G.bout.stage === 'choice' ? 'town' : 'tourney'; if (G.map.floor) return 'mine'; if (G.map.home) return homeSong(); const base = REG[reg] ? REG[reg].music : 'meadow', open = base === 'farm' || base === 'meadow' || base === 'town' || base === 'coast' || base === 'isle'; if (open && (G.time > 20.4 * 60 || G.time < 5.2 * 60)) return 'night'; if (G.season === 3 && (base === 'farm' || base === 'meadow')) return 'winter'; if (G.season === 2 && base === 'farm') return 'harvest'; return base;
}
