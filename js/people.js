'use strict';
/* People: one body rig drawn from a "look", in three views, plus every weapon and tool at 32 angles. */
const BW = 36, BH = 44, BX = 18, BY = 40;
const EYE = u32('#2a1830');

const HELMS = {
  none() { },
  straw(p, v, b, r) {
    p.ell(0, -23.4 + b, 9.6, 3.2, r || R.thatch, { d: .8 }); p.ell(0, -25.4 + b, 5.6, 4.2, r || R.thatch, { d: .8, clip: (x, y) => y < 1.4 });
    p.rect(-5, -24 + b, 10, 1, R.red[1]);
  },
  cap(p, v, b, r) { p.ell(0, -23.6 + b, 6.8, 4.4, r || R.green, { clip: (x, y) => y < 2 }); p.rect(-7, -22 + b, 14, 1, (r || R.green)[1]); p.line(-4, -25 + b, -8, -31 + b, R.red[3]); p.line(-4, -26 + b, -7, -31 + b, R.red[2]); },
  band(p, v, b, r) { r = r || R.red; p.ell(0, -22.6 + b, 6.7, 5, r, { clip: (x, y) => y < .8 }); if (v !== 0) p.cap(-6, -21 + b, -9, -18 + b, 1.2, .8, r); },
  hood(p, v, b, r) {
    r = r || R.green;
    p.ell(0, -20.6 + b, 7.3, 7, r, { clip: (x, y) => v === 2 || (v === 0 ? (x * x) / 19 + (y - 1.6) * (y - 1.6) / 18 > 1 : ((x - 3.6) * (x - 3.6)) / 15 + (y - 1.6) * (y - 1.6) / 18 > 1) });
    p.cap(-1, -27 + b, v === 1 ? -5 : -1, -27.4 + b, 1.6, .9, r);
  },
  coif(p, v, b, r) {
    r = r || R.iron;
    p.ell(0, -20.6 + b, 7, 6.8, r, { d: 1.6, clip: (x, y) => v === 2 || (v === 0 ? (x * x) / 18 + (y - 1.2) * (y - 1.2) / 17 > 1 : ((x - 3.6) * (x - 3.6)) / 14 + (y - 1.2) * (y - 1.2) / 17 > 1) });
  },
  nasal(p, v, b, r) {
    r = r || R.steel;
    p.ell(0, -22 + b, 6.9, 6.2, r, { clip: (x, y) => y < 1 }); p.rect(-7, -22 + b, 14, 1, r[1]);
    if (v === 0) p.rect(-1, -21 + b, 2, 4, r[3]); if (v === 1) p.rect(5, -21 + b, 1, 4, r[3]);
  },
  kettle(p, v, b, r) { r = r || R.steel; p.ell(0, -22.4 + b, 9, 2.9, r); p.ell(0, -24.2 + b, 5.7, 4.6, r, { clip: (x, y) => y < 1.6 }); p.rect(-6, -23 + b, 12, 1, r[1]); },
  horned(p, v, b, r) {
    r = r || R.iron;
    for (const s of v === 1 ? [-1] : [-1, 1]) p.cap(s * 6, -24 + b, s * 9, -26 + b, 1.9, 1.5, R.bone).cap(s * 9, -26 + b, s * 9.4, -30 + b, 1.5, .5, R.bone);
    HELMS.nasal(p, v, b, r); if (v === 1) p.cap(1, -25 + b, 3, -30 + b, 1.9, .5, R.bone);
  },
  great(p, v, b, r) {
    r = r || R.steel;
    p.poly([[-6.5, -26.4 + b], [6.5, -26.4 + b], [6.8, -16 + b], [4, -14 + b], [-4, -14 + b], [-6.8, -16 + b]], r, (x, y) => .74 - (x + 3) * .055 - (y + 26) * .012, { d: .5 });
    p.rect(-6, -27 + b, 12, 1, r[4]);
    if (v === 0) { p.rect(-5, -21 + b, 10, 1, INK); p.rect(-1, -26 + b, 2, 11, R.gold[3]); p.rect(-5, -20 + b, 10, 1, R.gold[2]); for (const x of [2, 4]) p.rect(x, -17 + b, 1, 1, INK); }
    if (v === 1) { p.rect(1, -21 + b, 5, 1, INK); p.rect(0, -26 + b, 1, 11, R.gold[2]); for (const x of [2, 4]) p.rect(x, -17 + b, 1, 1, INK); }
    if (v === 2) p.rect(-1, -26 + b, 2, 11, r[3]);
  },
  plume(p, v, b, r) { p.part(q => { q.cap(-1, -27 + b, -6, -31 + b, 2, 2.4, R.red).cap(-6, -31 + b, -10, -26 + b, 2.4, 1.2, R.red); }); HELMS.great(p, v, b, r); },
  crown(p, v, b, r) { r = r || R.gold; p.rect(-6, -25 + b, 12, 3, (i, j) => r[j === 0 ? 4 : 3 - (j > 1)]); for (const x of [-6, -3, 0, 2, 5]) p.rect(x, -27 + b, 1, 2, r[4]); p.rect(-1, -24 + b, 2, 1, R.red[3]); },
  wizard(p, v, b, r) {
    r = r || R.purple; p.ell(0, -22.6 + b, 10, 3, r); p.poly([[-6, -23 + b], [6, -23 + b], [1, -31 + b], [-3, -36 + b], [-3.4, -31 + b]], r, (x) => .75 - (x + 4) * .06); p.rect(-6, -25 + b, 11, 2, R.gold[3]);
  },
  veil(p, v, b, r) { r = r || R.cream; p.ell(0, -21 + b, 7.4, 7, r, { clip: (x, y) => v === 2 || y < -2 || Math.abs(x) > 5 }); if (v !== 0) p.poly([[-7, -20 + b], [v === 2 ? 7 : -1, -20 + b], [v === 2 ? 6 : -3, -10 + b], [-7, -10 + b]], r, .6); },
  wimple(p, v, b, r) { r = r || R.white; p.ell(0, -20.4 + b, 7.6, 7.6, r, { clip: (x, y) => v === 2 || (v === 0 ? (x * x) / 17 + (y - .8) * (y - .8) / 17 > 1 : ((x - 3.4) * (x - 3.4)) / 14 + (y - .8) * (y - .8) / 17 > 1) }); p.ell(0, -23.8 + b, 7.8, 5, R.night, { clip: (x, y) => y < .4 }); if (v !== 0) p.poly([[-8, -24 + b], [v === 2 ? 8 : 0, -24 + b], [v === 2 ? 8 : -3, -8 + b], [-9, -8 + b]], R.night, (x) => .62 + x * .02); else p.poly([[-8, -23 + b], [-5, -23 + b], [-6, -11 + b], [-9, -10 + b]], R.night, .6).poly([[5, -23 + b], [8, -23 + b], [9, -10 + b], [6, -11 + b]], R.night, .34); },
  souwester(p, v, b, r) { r = r || R.yellow; p.ell(v === 1 ? -2 : 0, -21.6 + b, v === 1 ? 10 : 9.4, 3.4, r, { d: .8, clip: (x, y) => v === 2 || y < 1 || Math.abs(x) > 5.4 }); p.ell(0, -24.6 + b, 6.4, 5.4, r, { clip: (x, y) => y < 2 }); p.rect(-6, -23 + b, 12, 1, r[1]); if (v === 2) p.poly([[-8, -21 + b], [8, -21 + b], [5, -14 + b], [-5, -14 + b]], r, .5); },
  scarf(p, v, b, r) { r = r || R.red; p.ell(0, -22.6 + b, 7, 5.6, r, { clip: (x, y) => y < 1.4 && (v === 2 || y < -.4 || Math.abs(x) > 4.6) }); for (const [x, y] of [[-3, -26], [1, -25], [4, -24], [-5, -23]]) p.dot(x, y + b, R.cream[4]); if (v !== 0) p.poly([[-7, -21 + b], [-4, -20 + b], [-7, -15 + b], [-10, -16 + b]], r, .6); else p.ell(0, -13.4 + b, 2, 1.4, r); },
  diver(p, v, b, r) { r = r || R.copper; p.ell(0, -20.6 + b, 8.6, 8.2, r, { d: .4 }); p.rect(-7, -14 + b, 14, 2, r[1]); if (v !== 2) { const x = v ? 3.4 : 0; p.ell(x, -20.4 + b, v ? 4 : 5, 4.4, r, { b: .2 }); p.ell(x, -20.4 + b, v ? 2.8 : 3.6, 3.2, R.blue, { hi: .9 }); p.rect(x - 2, -22 + b, 2, 1, R.white[4]); } if (v === 0) for (const s of [-1, 1]) p.ell(s * 8, -20 + b, 1.4, 2, r); p.ell(0, -29 + b, 1.8, 1.4, r); },
  mitre(p, v, b, r) { r = r || R.cream; const w = v === 1 ? 5 : 6.6; p.poly([[-w, -22 + b], [w, -22 + b], [w + .8, -29 + b], [0, -38 + b], [-w - .8, -29 + b]], r, (x) => .78 - (x + 5) * .04, { d: .4 }); p.rect(-w, -24 + b, w * 2, 2, R.gold[3]); if (v !== 2) { p.rect(v ? 1 : -1, -35 + b, 2, 12, R.gold[3]).rect(v ? -1 : -3, -31 + b, 6, 2, R.gold[4]); } if (v !== 0) p.poly([[-5, -22 + b], [-2, -22 + b], [-4, -11 + b], [-7, -11 + b]], r, .5); },
  /* goblins steal washing. This is how they think it is worn */
  bloomers(p, v, b, r) {
    r = r || R.white; for (const s of v === 1 ? [-1, .5] : [-1, 1]) p.part(q => { q.cap(s * 3.2, -25 + b, s * 5.4, -31 + b, 3.1, 2.7, r); q.cap(s * 5.4, -31 + b, s * 7.6, -33 + b, 2.7, 2.2, r); for (const [x, y] of [[4.4, -29], [6, -32]]) q.dot(s * x, y + b, R.red[3]); q.cap(s * 6.8, -34.6 + b, s * 9.4, -31.4 + b, .9, .9, R.white, { lo: .7 }); });
    p.ell(0, -23.6 + b, 7.2, 4.4, r, { clip: (x, y) => y < 1.2 }); p.rect(-7, -23 + b, 14, 2, (i, j) => R.pink[j ? 2 : 3]); for (const x of [-4, 0, 4]) p.dot(x, -26 + b, R.red[3]); if (v !== 2) { const x = v ? 5 : 0; p.dot(x - 1, -22 + b, R.red[3]).dot(x + 1, -22 + b, R.red[3]).dot(x, -22 + b, R.red[2]); }
  },
  sock(p, v, b, r) {
    r = r || R.red; const P = [[1, -25.4], [-1.6, -28.8], [-5, -31], [-8.4, -30.4], [-10.4, -27.4], [-11, -23.6]], w = [5, 3.7, 3.1, 2.8, 2.6, 2.3];
    p.part(q => { for (let i = 0; i < 5; i++) q.cap(P[i][0], P[i][1] + b, P[i + 1][0], P[i + 1][1] + b, w[i], w[i + 1], i % 2 ? R.cream : r); q.ell(-11, -22.6 + b, 2.5, 2.2, R.cream); }); p.ell(0, -23 + b, 7, 4, r, { clip: (x, y) => y < 1 }); p.rect(-7, -23 + b, 14, 1, R.cream[4]).rect(-7, -22 + b, 14, 1, R.cream[2]);
  },
  saucepan(p, v, b, r) { r = r || R.iron; const s = v === 1 ? -1 : 1; p.cap(s * 5, -26 + b, s * 14, -29 + b, 1.2, 1, R.darkwood); p.poly([[-6.4, -31 + b], [6.4, -31 + b], [7.2, -22 + b], [-7.2, -22 + b]], r, (x) => .8 - (x + 6) * .05, { d: .4 }); p.rect(-6, -32 + b, 12, 1, r[4]).rect(-7, -23 + b, 14, 1, r[1]); p.rect(-4, -29 + b, 1, 4, r[4]); },
  pegs(p, v, b) { for (const [x, h] of v === 1 ? [[-5, 0], [0, 2], [5, 1]] : [[-7, 1], [-2, 2], [3, 0], [7, 2]]) p.part(q => { q.rect(x - 1, -31 - h + b, 3, 8 + h, (i, j) => i === 1 && j > 2 ? INK : R.wood[i ? 2 : 4]); q.rect(x - 1, -28 - h + b, 3, 1, R.iron[4]); }); p.rect(-7, -25 + b, 14, 3, (i, j) => R.thatch[(i + j) % 3 ? 3 : 1]); },
  tonsure(p, v, b) { p.ell(0, -21 + b, 6.9, 5.6, R.brown, { clip: (x, y) => y > -2.6 && y < 1.4 && (v === 2 || Math.abs(x) > 4 || y < -1) }); }
};

function drawHair(p, look, v, b, pass) {
  const s = look.hair, r = look.hairR || R.brown; if (!s || s === 'bald') return;
  const long = s === 'long' || s === 'braid';
  if (pass === 0) { /* behind the torso */
    if (long && v === 0) p.cap(0, -19 + b, 0, -12 + b, 7.2, 5.6, r, { hi: .7 });
    if (s === 'pony' && v === 1) p.cap(-6, -22 + b, -9.5, -14 + b, 2.4, 1.2, r);
    return;
  }
  if (v === 0) {
    p.ell(0, -21.4 + b, 6.9, 5.8, r, { clip: (x, y) => y < -1.6 || (Math.abs(x) > 4.7 && y < 3.4) || (y < .1 && ((x + 40) % 5) < 2.6) });
  } else if (v === 1) {
    p.ell(0, -21 + b, 6.9, 6.2, r, { clip: (x, y) => y < -2.4 || (x < -.8 && y < 4.6) || (x < .8 && y < 0) });
    if (long) p.cap(-3.6, -19 + b, -4.6, -11 + b, 3.6, 2.6, r);
  } else {
    p.ell(0, -20.8 + b, 6.9, 6.4, r);
    if (long) p.cap(0, -19 + b, 0, -11 + b, 6.4, 4.4, r);
    if (s === 'pony') p.cap(0, -21 + b, 0, -12 + b, 2.6, 1.6, r);
  }
  if (s === 'bun') p.ell(v === 1 ? -4 : 0, -27.4 + b, 2.7, 2.5, r);
  if (s === 'mohawk') p.ell(v === 1 ? -1 : 0, -26.6 + b, v === 1 ? 5.6 : 1.8, 3, r);
  if (s === 'curly') for (const [x, y] of [[-5, -24], [-1, -26.6], [4, -25], [-6, -20], [6, -21]]) p.ell(x, y + b, 2.5, 2.3, r);
  if (s === 'braid') { const x = v === 1 ? -4 : v === 2 ? 0 : 5; for (let i = 0; i < 3; i++) p.ell(x, -12 + i * 2.4 + b, 1.7, 1.5, r); }
}

function drawFace(p, look, v, b) {
  const sk = look.skinR || R.skinA, eye = look.eye || EYE;
  if (v === 0) {
    p.rect(-3, -20 + b, 1, 2, eye).rect(2, -20 + b, 1, 2, eye);
    p.rect(-5, -18 + b, 1, 1, mixc(sk[3], R.red[3], .4)).rect(4, -18 + b, 1, 1, mixc(sk[3], R.red[3], .4));
    p.rect(-1, -17 + b, 2, 1, sk[1]);
  } else if (v === 1) {
    p.rect(3, -20 + b, 1, 2, eye); p.rect(6, -19 + b, 1, 1, sk[3]); p.rect(4, -17 + b, 1, 1, sk[1]); p.rect(-1, -20 + b, 1, 2, sk[1]);
  }
  if (look.beard && v !== 2) {
    const r = look.beardR || look.hairR || R.brown, big = look.beard === 'big';
    if (v === 0) { p.ell(0, -16.2 + b, 5.6, big ? 4.6 : 3, r, { clip: (x, y) => y > -.6 || Math.abs(x) > 4.4 }); p.rect(-1, -17 + b, 2, 1, sk[1]); }
    else p.ell(2.4, -16 + b, 4.4, big ? 4.6 : 3, r, { clip: (x, y) => y > -1 });
  }
  if (look.tache && v !== 2) { if (v) p.rect(2, -18 + b, 5, 1, R.black[1]).rect(1, -19 + b, 1, 1, R.black[1]); else p.rect(-4, -18 + b, 8, 1, R.black[1]).rect(-5, -19 + b, 1, 1, R.black[1]).rect(4, -19 + b, 1, 1, R.black[1]); }
  if (look.scar && v === 0) p.line(3, -22 + b, 1, -18 + b, R.red[3]);
  if (look.mask && v !== 2) p.rect(v ? 0 : -6, -18 + b, v ? 7 : 12, 4, (i, j) => (look.maskR || R.black)[j === 0 ? 2 : 1]);
}

/* a patchwork is one colour ramp read square by square, not from dark to light */
const patchy = (r, fn) => r === R.patch ? (x, y) => .1 + .2 * Math.floor(hash2(Math.floor((x + 41) / 3), Math.floor((y + 40) / 3), 11) * 5) : fn;
function bodyFrame(look, v, f, arms) {
  const K = look.k || 1, p = new Px(Math.ceil(BW * K), Math.ceil(BH * K)).at(BX * K, BY * K, 0, K), walk = f >= 2, ph = walk ? (f - 2) / 6 * TAU : 0;
  const b = walk ? (Math.abs(Math.sin(ph)) > .7 ? -1 : 0) : f === 1 ? 1 : 0;
  const top = look.topR || R.blue, leg = look.legR || R.brown, boot = look.bootR || R.leather, sk = look.skinR || R.skinA;
  const kind = look.top || 'tunic', robe = kind === 'robe' || kind === 'dress', bony = look.race === 'skeleton';
  const sw = walk ? Math.sin(ph) : 0;

  if (look.capeR && v !== 2) p.part(q => {
    const c = look.capeR;
    if (v === 0) q.poly([[-5, -15 + b], [5, -15 + b], [7 + sw, -2], [-7 + sw, -2]], c, patchy(c, (x, y) => .3 + (Math.sin(x * 1.3 + sw) * .12)));
    else q.poly([[-1, -15 + b], [2, -15 + b], [-3 - Math.abs(sw) * 2, -2], [-8 - Math.abs(sw) * 3, -3 - Math.abs(sw)]], c, patchy(c, (x) => .62 + x * .04));
  });
  drawHair(p, look, v, b, 0);
  if (look.quiver && v !== 2) p.cap(-5, -15 + b, -3, -8 + b, 2, 1.8, R.leather).line(-6, -17 + b, -7, -20 + b, R.cream[3]).line(-4, -17 + b, -5, -20 + b, R.red[3]);

  /* legs */
  if (!robe || walk) {
    const lr = bony ? 1.1 : 1.95;
    if (v === 1) {
      const xa = sw * 3.4, la = walk ? Math.max(0, Math.cos(ph)) * 2 : 0, lb = walk ? Math.max(0, -Math.cos(ph)) * 2 : 0;
      p.part(q => { q.cap(0, -7, -xa - .6, -2.4 - lb, lr, lr * .9, leg, { hi: .72 }); if (!bony) q.ell(-xa, -1.2 - lb, 2.7, 1.7, boot, { hi: .75 }); });
      p.part(q => { q.cap(0, -7, xa - .2, -2.4 - la, lr, lr * .9, leg); q.ell(xa + .6, -1.2 - la, 2.8, 1.7, bony ? R.bone : boot); });
    } else {
      const la = walk ? Math.max(0, sw) * 2.4 : 0, lb = walk ? Math.max(0, -sw) * 2.4 : 0;
      p.part(q => { q.cap(-2.4, -7, -2.6, -2.4 - la, lr, lr * .92, leg); q.ell(-2.7, -1.2 - la, 2.4, 1.7, bony ? R.bone : boot); });
      p.part(q => { q.cap(2.4, -7, 2.6, -2.4 - lb, lr, lr * .92, leg); q.ell(2.7, -1.2 - lb, 2.4, 1.7, bony ? R.bone : boot); });
    }
  } else p.ell(-2.4, -1, 2.2, 1.4, boot).ell(2.6, -1, 2.2, 1.4, boot);

  const sideArm = (s, back) => {
    const x = v === 1 ? (s > 0 ? .4 : -.4) : s * 5, swg = v === 1 ? s * sw * 3 : 0, up = v === 1 ? 0 : s * sw * 1.2;
    const sr = kind === 'plate' ? top : kind === 'mail' ? R.iron : bony ? R.bone : top;
    p.part(q => {
      q.cap(x, -13 + b, x + (v === 1 ? swg : s * .7), -9.2 + b - up, bony ? .9 : 1.9, bony ? .8 : 1.6, sr, { hi: back ? .7 : 1 });
      q.ell(x + (v === 1 ? swg * 1.15 : s * .8), -7.9 + b - up, bony ? 1 : 1.5, bony ? 1 : 1.4, look.gloveR || sk, { hi: back ? .75 : 1 });
    });
  };
  if (v === 1 && arms >= 1) sideArm(-1, true);

  /* torso */
  p.part(q => {
    if (bony) {
      q.cap(0, -14 + b, 0, -7 + b, 1, 1, R.bone);
      for (let i = 0; i < 3; i++) q.cap(-3.4 + i * .3, -13 + i * 2 + b, 3.4 - i * .3, -13 + i * 2 + b, .9, .9, R.bone, { hi: .8 });
      q.cap(-2.4, -7 + b, 2.4, -7 + b, 1.2, 1.2, R.bone);
      if (kind !== 'none') q.poly([[-4, -14 + b], [4, -14 + b], [3, -5 + b], [0, -7 + b], [-3, -4 + b]], top, (x, y) => (x + y * 1.7 + 60) % 5 < 1.6 ? null : .5 - x * .06);
      return;
    }
    const w = v === 1 ? 3.9 : 4.8;
    const o = kind === 'mail' ? { d: 1.7 } : {};
    q.cap(0, -11.6 + b, 0, -8.6 + b, w, w * .96, kind === 'mail' ? R.iron : top, o);
    if (robe) q.poly([[-w, -9 + b], [w, -9 + b], [w + 1.6 + sw * .6, -1.2], [-w - 1.6 + sw * .6, -1.2]], top, (x, y) => .72 - (x + 4) * .05 + Math.sin(x * 1.6) * .1);
    else if (kind !== 'plate') q.poly([[-w, -8 + b], [w, -8 + b], [w + .8, -4.4 + b], [-w - .8, -4.4 + b]], kind === 'mail' ? R.iron : top, (x) => .62 - x * .05, { d: kind === 'mail' ? 1.6 : .4 });
    if (look.tabR && (kind === 'mail' || kind === 'plate')) {
      const t = look.tabR, u = look.tab2R || t, x0 = v === 1 ? -1.5 : -3.2, x1 = v === 1 ? 3.4 : 3.2;
      q.poly([[x0, -15 + b], [x1, -15 + b], [x1 + .4, -4 + b], [x0 - .4, -4 + b]], t, (x) => .66 - x * .06);
      if (look.tab2R) q.poly([[0, -15 + b], [x1, -15 + b], [x1 + .4, -4 + b], [0, -4 + b]], u, (x) => .66 - x * .06);
    }
    if (kind === 'leather') { if (v !== 1) q.line(-4, -14 + b, 3, -7 + b, top[0]); q.rect(-3, -12 + b, 1, 1, R.iron[4]).rect(2, -9 + b, 1, 1, R.iron[4]); }
    if (kind === 'dress' || look.apron) q.poly([[-2.6, -9 + b], [v === 1 ? 4 : 2.6, -9 + b], [v === 1 ? 4.6 : 3.4, -3], [-3.4, -3]], look.apronR || R.cream, (x) => .7 - x * .05);
    if (kind === 'rags') { q.rect(-4, -5 + b, 2, 2, 0).rect(1, -5 + b, 2, 1, 0); }
    if (kind === 'tunic' && v === 0) q.rect(-1, -15 + b, 2, 3, sk[2]);
    const by = -7 + b; if (!look.noBelt) { q.rect(v === 1 ? -4 : -5, by, v === 1 ? 8 : 10, 1, (look.beltR || R.leather)[1]); if (v !== 2) q.rect(v === 1 ? 2 : -1, by, 2, 1, R.gold[3]); }
    if (kind === 'plate') { q.line(-3, -10 + b, 0, -9 + b, top[1]); q.line(0, -9 + b, 3, -10 + b, top[1]); }
  });
  if (kind === 'plate' && v !== 1) p.part(q => { q.ell(-5.2, -13.6 + b, 2.8, 2.5, top); q.ell(5.2, -13.6 + b, 2.8, 2.5, top); });

  if (v !== 1) { if (arms >= 1) sideArm(-1); if (arms >= 2) sideArm(1); }
  if (look.capeR && v === 2) p.part(q => q.poly([[-5.6, -15 + b], [5.6, -15 + b], [7.4 + sw, -2], [-7.4 + sw, -2]], look.capeR, patchy(look.capeR, (x, y) => .55 - x * .03 + Math.sin(x * 1.2 + sw) * .1)));
  if (look.quiver && v === 2) p.part(q => q.cap(3, -15 + b, -2, -7 + b, 2, 1.8, R.leather).line(3, -17 + b, 4, -20 + b, R.cream[3]).line(5, -17 + b, 6, -19 + b, R.red[3]));

  /* head */
  p.part(q => {
    if (bony) {
      const r = look.boneR || R.bone, e = look.eye || R.ice[4];
      q.ell(0, -20.6 + b, 6, 5.6, r); q.rect(-3, -17 + b, 7, 3, (i, j) => j === 1 && i % 2 ? INK : r[3]);
      if (v === 0) { q.rect(-4, -21 + b, 3, 3, INK).rect(1, -21 + b, 3, 3, INK); q.rect(-3, -20 + b, 1, 1, e).rect(2, -20 + b, 1, 1, e); q.rect(-1, -18 + b, 1, 1, INK); }
      if (v === 1) { q.rect(2, -21 + b, 3, 3, INK); q.rect(3, -20 + b, 1, 1, e); }
      return;
    }
    if (look.race === 'goblin') {
      const e = look.eye || R.yellow[4], nz = look.noseR || R.gobnose, ear = (a, B) => { q.poly([[a * 4, -23 + b], [a * 8.4, -28.6 + b], [a * 12.6, -28 + b], [a * 13, -23 + b], [a * 9.4, -17.4 + b], [a * 4.4, -16.6 + b]], sk, (x, y) => .74 + (y + 22) * -.03); if (B) q.poly([[a * 6, -22 + b], [a * 9, -26 + b], [a * 11.4, -25.6 + b], [a * 11, -22.4 + b], [a * 8.4, -18.8 + b]], nz, .3); };
      if (v === 1) ear(-1, 1); else { ear(-1, v === 0); ear(1, v === 0); }
      q.ell(v === 1 ? .6 : 0, -21.2 + b, 5.7, 4.8, sk); q.ell(v === 1 ? 1.6 : 0, -17.4 + b, v === 1 ? 6 : 7, 4.3, sk);
      if (v === 0) { q.rect(-5, -23 + b, 4, 3, e).rect(-3, -22 + b, 1, 2, INK).rect(2, -22 + b, 2, 2, e).rect(2, -21 + b, 1, 1, INK); q.line(-6, -25 + b, -1, -23 + b, sk[0]).line(1, -23 + b, 4, -24 + b, sk[0]); q.rect(-4, -15 + b, 8, 1, INK).rect(-4, -17 + b, 1, 2, R.bone[4]).rect(3, -16 + b, 1, 1, R.bone[4]).rect(3, -17 + b, 1, 1, R.bone[3]); q.ell(0, -18.6 + b, 2.4, 1.9, nz, { b: .1 }); }
      if (v === 1) { q.rect(2, -23 + b, 3, 3, e).rect(4, -22 + b, 1, 2, INK); q.line(1, -25 + b, 5, -23 + b, sk[0]); q.rect(2, -15 + b, 4, 1, INK).rect(5, -17 + b, 1, 2, R.bone[4]); q.cap(6, -19.4 + b, 8.4, -18.4 + b, 2.1, 1.9, nz, { b: .1 }); }
      if (v === 2) q.cap(0, -25 + b, 1, -28 + b, 1.2, .5, R.black).cap(-2, -25 + b, -3, -27.4 + b, 1, .4, R.black);
      return;
    }
    q.ell(v === 1 ? .4 : 0, -20 + b, 6.2, 5.8, sk, { d: .35 });
    drawFace(q, look, v, b);
    drawHair(q, look, v, b, 1);
  });
  const helm = look.helm && HELMS[look.helm];
  if (helm && look.helm !== 'none') { p.part(q => helm(q, v, look.race === 'goblin' ? b - 3 : b, look.helmR)); if (look.eyeGlow && v !== 2) { p.rect(v ? 3 : -3, -21 + b, 2, 1, look.eyeGlow); if (!v) p.rect(2, -21 + b, 2, 1, look.eyeGlow); } }
  /* a very long scarf */
  if (look.wrapR) { const c = look.wrapR, s = sw * .8; p.part(q => { q.ell(v === 1 ? .6 : 0, -14.8 + b, v === 1 ? 4.8 : 5.4, 2.1, c, { b: .08 }); const [x, l] = v === 2 ? [2.6, 11] : v === 1 ? [-1.6, 11.4] : [-3.2, 11.6]; q.poly([[x - 1.6, -14 + b], [x + 1.6, -14 + b], [x + 1.8 - s, -14 + l + b], [x - 1.8 - s, -14 + l + b]], c, .7); for (let i = 0; i < 4; i++) q.rect(Math.round(x - 1.6 - s * i / 4), Math.round(-12 + i * 2.7 + b), 3, 1, R.cream[3]); }); }
  if (v === 1 && arms >= 2) sideArm(1);
  p.outline();
  if (look.ghost) for (let i = 0; i < p.c.length; i++) if (p.c[i]) p.c[i] = (mixc(p.c[i], look.ghost, .55) & 0xffffff | 0xb0000000) >>> 0;
  return spr(p, Math.round(BX * K), Math.round(BY * K));
}

const lookCache = new Map();
let lookId = 1;
function body(look, v, f, arms) {
  if (!look.id) look.id = lookId++;
  const k = look.id * 1000 + v * 100 + f * 10 + arms;
  let c = lookCache.get(k); if (!c) lookCache.set(k, c = bodyFrame(look, v, f, arms)); return c;
}
/* call when a look changes (new armour) */
function dropLook(look) { look.id = lookId++; }

/* ---- weapons and tools, drawn pointing along +x with the grip at the origin ---- */
const METAL = { copper: R.copper, iron: R.iron, steel: R.steel, moon: R.moon, ember: R.ember, night: R.night, gold: R.gold, bone: R.bone, wood: R.wood, stone: R.stone, ice: R.ice };
const blade = (x0, x1, w, tip) => [[x0, -w], [x1, -w * .85], [x1 + tip, 0], [x1, w * .85], [x0, w]];
const edge = (x, y) => y < -.2 ? .86 : y < .6 ? .55 : .3;
const HELD = {
  sword(p, o) { const m = o.m, L = o.len || 17; p.part(q => q.poly(blade(3.5, L, 1.9, 3.6), m, edge, { d: .15 })); p.part(q => q.cap(3.2, -3.6, 3.2, 3.6, 1.2, 1.2, o.g)); p.cap(-2.4, 0, 2.6, 0, 1.15, 1.15, R.leather); p.ell(-3.6, 0, 1.7, 1.7, o.g); },
  axe(p, o) {
    const m = o.m; p.cap(-6, 0, 16, 0, 1.15, 1.15, R.wood);
    p.part(q => { q.poly([[9.5, -1], [7.6, -7], [10, -8.6], [15, -8.2], [18, -6], [16.4, -1]], m, (x, y) => .25 + (-y) * .085); q.poly([[10, 1], [9, 5.4], [11, 6.6], [15, 6.2], [17, 4.8], [15.6, 1]], m, (x, y) => .2 + y * .07); });
    p.cap(12.6, -1.4, 12.6, 1.4, 1.4, 1.4, o.g);
  },
  halberd(p, o) {
    const m = o.m; p.cap(-13, 0, 20, 0, 1.1, 1.1, R.darkwood);
    p.part(q => { q.poly([[19, -1.7], [27, -.8], [29, 0], [27, .8], [19, 1.7]], m, edge); q.poly([[13, -1], [11.4, -6.4], [14.4, -8], [19, -6.4], [19.4, -1]], m, (x, y) => .25 + (-y) * .09); q.poly([[14, 1], [15.6, 5.6], [17.4, 1]], m, .5); });
    p.cap(15.8, -1.2, 15.8, 1.2, 1.2, 1.2, o.g);
  },
  spear(p, o) { p.cap(-13, 0, 19, 0, 1.05, 1.05, R.wood); p.part(q => q.poly([[18, -1], [20.6, -2.8], [28, 0], [20.6, 2.8], [18, 1]], o.m, edge)); p.cap(18, -1, 18, 1, 1, 1, R.red); },
  hammer(p, o) {
    p.cap(-6, 0, 14, 0, 1.2, 1.2, R.darkwood);
    p.part(q => { q.poly([[10.4, -6.6], [17.6, -6.6], [17.6, 6.6], [10.4, 6.6]], o.m, (x, y) => .78 - (y + 6) * .05 - (x > 16 ? .2 : 0)); });
    p.poly([[10.4, -4.4], [17.6, -4.4], [17.6, -3.2], [10.4, -3.2]], o.g, .6); p.poly([[10.4, 3.2], [17.6, 3.2], [17.6, 4.4], [10.4, 4.4]], o.g, .5);
  },
  dagger(p, o) { p.part(q => q.poly(blade(2.4, 9, 1.6, 3), o.m, edge, { d: .15 })); p.cap(2, -2.3, 2, 2.3, 1, 1, o.g); p.cap(-2.2, 0, 1.4, 0, 1.05, 1.05, R.leather); },
  flail(p, o) { p.cap(-5, 0, 8.5, 0, 1.15, 1.15, R.darkwood); p.cap(8, 0, 9.6, 0, 1.5, 1.5, o.m); p.ell(-5, 0, 1.5, 1.5, o.g); },
  staff(p, o) { p.cap(-12, 0, 15, 0, 1.15, 1.15, R.darkwood); p.part(q => { q.cap(15, 0, 18, -3.4, 1, .7, o.m).cap(15, 0, 18, 3.4, 1, .7, o.m); q.ell(19, 0, 3, 2.8, o.gem || R.ice); }); },
  bow(p, o) {
    const pull = o.pull || 0, H = 10.5 - pull * .55, B = 4.4 - pull * .2, pts = [];
    for (let i = -6; i <= 6; i++) { const t = i / 6; pts.push([B * (1 - t * t) - (Math.abs(t) > .8 ? -1 : 0), t * H]); }
    p.line(pts[0][0], pts[0][1], -pull * 1.5 - .5, 0, R.cream[3]); p.line(-pull * 1.5 - .5, 0, pts[12][0], pts[12][1], R.cream[3]);
    p.part(q => { for (let i = 0; i < 12; i++) q.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.15, 1.15, o.m); });
    p.cap(B, -1.6, B, 1.6, 1.5, 1.5, R.leather);
    if (pull) { p.line(-pull * 1.5, 0, 9 - pull * .6, 0, R.wood[3]); p.poly([[8 - pull * .6, -1.6], [12 - pull * .6, 0], [8 - pull * .6, 1.6]], R.steel, .8); }
  },
  crossbow(p, o) {
    p.cap(-6, .6, 9, 0, 1.6, 1.3, R.wood); const B = o.pull ? 1.5 : 0;
    p.part(q => { q.cap(9, 0, 7 - B, -7.5, 1.2, .9, o.m).cap(9, 0, 7 - B, 7.5, 1.2, .9, o.m); });
    p.line(7 - B, -7, o.pull ? 0 : 6, 0, R.cream[3]).line(o.pull ? 0 : 6, 0, 7 - B, 7, R.cream[3]); if (o.pull) { p.line(0, 0, 11, 0, R.wood[4]); p.poly([[10, -1.4], [13.6, 0], [10, 1.4]], R.steel, .85); }
  },
  hoe(p, o) { p.cap(-6, 0, 15, 0, 1.1, 1.1, R.wood); p.part(q => q.poly([[13, -.6], [16.6, -.6], [16, 6.4], [12.6, 5.8]], o.m, (x, y) => .7 - y * .06)); },
  pick(p, o) { p.cap(-6, 0, 14, 0, 1.15, 1.15, R.wood); p.part(q => { q.cap(14.6, 0, 12, -7.4, 1.8, .7, o.m).cap(14.6, 0, 12, 7.4, 1.8, .7, o.m); }); },
  hatchet(p, o) { p.cap(-6, 0, 14, 0, 1.15, 1.15, R.wood); p.part(q => q.poly([[9.6, .4], [8.6, 5.6], [15.4, 5.6], [14.4, .4]], o.m, (x, y) => .3 + y * .1)); p.poly([[9.8, -1.8], [14, -1.8], [14, .4], [9.8, .4]], o.m, .4); },
  scythe(p, o) { p.cap(-9, 0, 15, 0, 1.1, 1.1, R.wood); p.part(q => { for (let i = 0; i < 6; i++) { const a = i / 6 * 1.5, c = (i + 1) / 6 * 1.5; q.cap(15 - (1 - Math.cos(a)) * 11, Math.sin(a) * 11, 15 - (1 - Math.cos(c)) * 11, Math.sin(c) * 11, 1.7 - i * .2, 1.5 - i * .2, o.m); } }); },
  can(p, o) { p.part(q => { q.cap(8, -1, 13, -5, 1, .9, o.m).ell(13.6, -5.2, 1.7, 1.7, o.m); }); p.part(q => q.poly([[0, -4], [8, -4], [9, 4.6], [-1, 4.6]], o.m, (x, y) => .78 - x * .06)); p.part(q => { q.cap(-1, -3, -4, 0, .8, .8, o.m).cap(-4, 0, -1, 4, .8, .8, o.m); }); p.poly([[1, -4], [7, -4], [7, -3], [1, -3]], R.blue, .7); },
  rod(p, o) { p.cap(-6, 0, 2, 0, 1.3, 1.2, R.leather); p.cap(2, 0, 24, -3, .9, .5, R.wood, { d: .2 }); p.ell(1, 2, 1.7, 1.7, o.m); },
  torch(p) { p.cap(-4, 0, 8, 0, 1.2, 1.4, R.darkwood); p.ell(10, 0, 2.6, 2.4, R.fire); },
  lute(p) { p.cap(4, 0, 15, 0, .9, .9, R.darkwood); p.part(q => q.ell(0, 0, 6, 4.4, R.wood)); p.ell(1, 0, 1.5, 1.4, R.black); p.line(-3, 0, 15, 0, R.cream[3]); }
};
const HELD_SIZE = 84, ANG = 32;
const heldCache = new Map();
/* desc: {type, m, g, gem, pull, len, glow} with ramps given by name */
function heldSprite(d, ang, mirror) {
  let i = Math.round(ang / TAU * ANG) % ANG; if (i < 0) i += ANG;
  const key = d.type + '|' + (d.m || '') + '|' + (d.g || '') + '|' + (d.gem || '') + '|' + (d.pull || 0) + '|' + (d.k || 1) + '|' + i + (mirror ? 'm' : '');
  let c = heldCache.get(key);
  if (!c) {
    const p = new Px(HELD_SIZE, HELD_SIZE).at(HELD_SIZE / 2, HELD_SIZE / 2, i / ANG * TAU, d.k || 1, mirror ? -1 : 1);
    (HELD[d.type] || HELD.sword)(p, { m: METAL[d.m] || R[d.m] || R.iron, g: R[d.g] || R.gold, gem: R[d.gem], pull: d.pull, len: d.len });
    p.outline(.85); heldCache.set(key, c = spr(p, HELD_SIZE / 2, HELD_SIZE / 2));
  }
  return c;
}
