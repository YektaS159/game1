'use strict';
/* The weapon hand and the shield arm. Drawing takes half a second and nothing shortens it, but a blow asked for meanwhile starts the moment the weapon is ready.
   Here too: the raised shield, what a shot costs a mage, how straight shots fly, what fighting teaches, and the round buttons beside the task bar. */
const AWAY = .15, COVER = 75 * Math.PI / 180, SNAP = .2; /* seconds to put away; half the angle a shield covers; how late is just in time */
const SHOT = 2, HOLD = .8, LEAST = 4; /* mana for a staff shot; energy for each point of harm the shield stops; energy it takes to raise it */

const oneHand = () => { const I = IT(P.eq.weapon); return !!I && !FAM[I.fam].two; };
const canBlock = () => P.cls === 'melee' && !!armed() && !!P.eq.shield && oneHand();
const guardHeld = () => !!(Input.guard || Input.padGuard || Input.k.shift);

/* ---- drawing and putting away ---- */
Bus.on('arm', on => {
  P.next = null; P.awayT = on ? 0 : AWAY; if (P.toolAct && !P.toolAct.done) { P.toolAct = null; P.toolT = 0; } /* nobody finishes digging with a sword */
  if (on) G.fish = null; else if (P.act && P.act.spin) P.act = null;
});

/* the first thing in each of the player's steps */
function stepArms(dt) {
  const W = P.eq.weapon; if (P.armed && !W) { P.armed = 0; recalc(); }
  /* a different weapon in the same hand has to be drawn as well */
  if (P.armed && P.had && P.had !== W) { P.drawT = DRAW; P.atk = null; sfx('draw'); } if (P.drawT > 0) P.drawT = P.drawT - dt > 1e-6 ? P.drawT - dt : 0;
  P.had = P.armed ? W : null; P.awayT = Math.max(0, (P.awayT || 0) - dt); P.shove = Math.max(0, (P.shove || 0) - dt); P.tired = Math.max(0, (P.tired || 0) - dt);
  /* P.guard: the shield is wanted, so no new blow starts. P.block: it is up */
  P.guard = guardHeld() && canBlock() && !P.tired && (P.block || P.en >= LEAST) ? 1 : 0; const up = P.guard && !P.drawT && !P.atk && !P.act && !P.toolAct && !(P.roll > 0) && !helpless(P);
  if (up && !P.block) { P.quick = (P.downT ?? 9) > .4; P.blockT = P.horse = 0; sfx('raise'); } else if (up) P.blockT += dt; else P.downT = P.block ? 0 : (P.downT ?? 9) + dt; P.block = up ? 1 : 0;
}
/* and the last: the blow or move that was asked for while the weapon was coming out */
function nextBlow() { const n = P.next; if (!n || P.drawT > 0) return; P.next = null; if (!P.guard) n === 'use' ? startAttack(P) : special(P, n); }

/* the mouse button with a weapon. One that only lies on the task bar goes into its slot first */
function weaponUse(tap) {
  if (armed()) { if (!P.drawT) startAttack(P); else if (tap) P.next = P.next || 'use'; return; }
  if (!tap) return; const s = P.inv[P.hot]; wear(P.hot); if (P.eq.weapon === s) arm(true);
}
/* Q and R belong to the weapon: if it is away it is drawn first, and the move follows */
function useMove(k) { if (uiOpen()) return; P.horse = 0; if (!armed()) { if (arm(true)) P.next = k; } else if (P.drawT > 0) P.next = k; else special(P, k); }
/* the shield key as it goes down. The shield itself follows guardHeld() */
function shieldKey() {
  if (uiOpen() || P.cls !== 'melee') return; if (!P.eq.shield) { hint('You have no shield. The smith sells them.'); sfx('no'); return; } if (!P.eq.weapon) { arm(true); return; }
  if (!oneHand()) { hint(`The shield needs a free hand. The ${FAM[IT(P.eq.weapon).fam].name.toLowerCase()} takes both.`); sfx('no'); return; } if (!armed()) arm(true); else if (P.en < LEAST) { hint('Too tired to hold up the shield. Eat something.'); sfx('no'); }
}
/* right mouse button: whatever there is to talk to or open, else the shield, else the first special move */
function rightDown() { if (interact() !== false || !P.wep) return; if (canBlock()) { Input.guard = true; shieldKey(); } else useMove('q'); }
/* the wheel and the pad step along the task bar. From the weapon they step back to it first */
const hotBy = n => setHot(P.armed ? P.hot : (P.hot + n + 10) % 10);

/* ---- the raised shield ---- */
/* what is left of a blow that meets it. Nothing at all if it went up just in time */
function guarded(d, a, o) {
  if (!P.block || !a || o.dot) return d; const q = o.p, way = q ? Math.atan2(-q.vy, -q.vx) : Math.atan2(a.y - P.y, a.x - P.x); if (Math.abs(angDiff(P.aim, way)) > COVER && (q || dist(a.x, a.y, P.x, P.y) > 5)) return d;
  const x = P.x + Math.cos(P.aim) * 11, y = P.y + Math.sin(P.aim) * 8; P.combat = 5; P.shove = .12; train('def', 2);
  if (P.quick && P.blockT <= SNAP + 1e-6) {
    sfx('parry', x, y); ring(x, y - 9, 3, 20, .22, '#ffffff', 2); burst(x, y, 10, 'spark', 14, 120, { up: 80 }); hitstop(.05); floatText(P.x, P.y - 32, 'Perfect block', '#fff3a8', 1);
    if (a.kind === 'mob' && !a.boss && dist(a.x, a.y, P.x, P.y) < 70 + a.r) addStatus(a, 'stun', P, .8); return 0; /* an archer far away does not feel it */
  }
  let s = Math.min(.95, IT(P.eq.shield).block + stat('def') * PT.block), c = d * s * HOLD; sfx('clang', x, y); burst(x, y, 10, 'spark', 7, 90, { up: 60 }); shake(1.4); o.kb = (o.kb ?? 90) * .35; o.held = 1;
  if (c < P.en) o.eff = o.eff2 = o.stun = null; else { s *= P.en / c; c = P.en; P.block = P.downT = 0; P.tired = 1.5; hint('Out of energy. You cannot hold the shield up.'); sfx('no'); }
  P.en -= c; train('en', c * .25); return d * (1 - s);
}

/* ---- shots ---- */
/* an ordinary staff shot costs a little mana. Without it the staff still manages half a one */
function payShot() { if (P.mana >= SHOT) { P.mana -= SHOT; train('mana', SHOT * .1); return true; } const F = P.guide; if (F && !F.dry) { F.dry = 1; hint('Out of mana. Your shots are weak until some of it comes back.'); } return false; }
/* how far off a shot goes. A bow drawn all the way is twice as true */
const stray = (F, k) => (rnd() * 2 - 1) * Math.max(0, .1 - PT.true * stat('acc')) * (F.draw ? lerp(1, .5, k.pow ?? 1) : 1);
PROJ.wisp = p => { p.ell(-4, 0, 1.6, 1.3, R.blue); p.ell(0, 0, 2.8, 2.6, R.ice); }; PROJG.wisp = ['ice', 22];

/* ---- learning by fighting ---- */
/* one blow, shot or spell of yours has landed. A shot counts once however many it hits, and a special move three times at most */
function landed(b, o) {
  if (P.cls === 'melee') { train('str', 1); return; } const q = o.p, c = o.cast || (q ? q.cast : P.cast); if (q) { if (q.told) return; q.told = 1; train('acc', dist(b.x, b.y, P.x, P.y) > 110 ? 1 : .5); }
  if (!c || c.n++ < 3) train('fire', 1);
}
/* a tool at work, and what it cost */
function toolWork(I) { const e = P.en; useTool(I); train('en', (e - P.en) * .25); }

/* ---- sounds ---- */
SFX.raise = v => { hiss(.08, .12 * v, 'lowpass', 900, 260); tone('triangle', 150, 110, .07, .1 * v); };
SFX.parry = v => { for (const f of [1320, 1980, 2970]) tone('triangle', f, f * .995, .5, .07 * v); hiss(.06, .22 * v, 'highpass', 4000, 6000); };

/* ---- how it looks ---- */
/* what is to be seen in the hand: a weapon on its way back still is, one that only lies on the task bar is not */
const inHand = () => { if (armed() || P.awayT > 0 && !P.atk) return P.eq.weapon; const s = P.inv[P.hot]; return s && IT(s).type === 'weapon' ? null : s; };
/* a weapon comes from the hip, a long one from over the shoulder: the hand goes there, pulls it up, and brings it to rest */
function drawPose(out, type, side) {
  const s = out.s; if (P.block) return side ? { s, ang: -Math.PI / 2 - s * .75, hx: -s * 4, hy: -8 } : out; /* the sword arm makes room for the shield */
  const two = TWOH[type], bow = type === 'bow' || type === 'crossbow', mix = (A, B, t) => { const hy = lerp(A.hy, B.hy, t); return { s, ang: angLerp(A.ang, B.ang, t), hx: lerp(A.hx, B.hx, t), hy, one: hy < -17 }; }; /* one: one hand is behind the back, the other hangs */
  const A = { s, one: two, ang: bow ? Math.PI / 2 - s : type === 'staff' ? -Math.PI / 2 - s * .6 : Math.PI / 2 + s * (two ? .5 : .75), hx: s * (two ? -2 : -4), hy: two ? -19 : -9 }, B = { ang: bow ? A.ang - s * .3 : -Math.PI / 2 + s * .25, hx: s * (two ? 3 : 4), hy: two ? -21 : -16 };
  if (P.awayT > 0) return mix(A, out, P.awayT / AWAY); const t = 1 - P.drawT / DRAW; if (t < .2) { A.rx = lerp(out.hx, A.hx, t * 5); A.ry = lerp(out.hy, A.hy, t * 5); return A; }
  return t < .65 ? mix(A, B, easeInOut((t - .2) / .45)) : mix(B, out, easeOut((t - .65) / .35));
}
/* the shield on this one's arm, if any. Anybody but the player may carry one of ITEMS in `shieldI` */
const shieldOf = a => a !== P ? a.shieldI : canBlock() && P.drawT < DRAW * .6 ? IT(P.eq.shield) : null;
/* v: 0 the face, 1 seen from the side, 2 the inside with its strap */
const shieldSpr = (I, v) => sprite('shield' + I.tier + v, 20, 24, 10, 12, p => {
  const t = I.tier, M = METAL[I.look.shieldR] || R.steel, C = v === 2 ? R.wood : [R.wood, R.red, R.blue, R.teal, R.crimson][t], w = v === 1 ? .42 : 1, S = k => t < 2 ? null : t === 2 ? [[-6, -7], [6, -7], [6, 1], [0, 8], [-6, 1]].map(q => [q[0] * w * k, q[1] * k]) : [[-6, -6], [0, -9], [6, -6], [5, 2], [0, 10], [-5, 2]].map(q => [q[0] * w * k, q[1] * k]);
  if (t < 2) { const r = t ? 6.6 : 5.4; p.ell(0, 0, r * w, r, M); p.ell(0, 0, (r - 1.7) * w, r - 1.7, C); if (v < 2) p.ell(v ? .8 : 0, 0, 1.9 * (v ? .7 : 1), 1.9, M, { b: .12 }); }
  else { p.part(q => q.poly(S(1), M, (x, y) => .74 - x * .035 - y * .022)); p.part(q => q.poly(S(.72), C, (x, y) => .66 - x * .04 - y * .025)); if (v < 2) p.rect(v ? 0 : -1, t === 2 ? -5 : -6, v ? 1 : 2, 11, M[3]); if (!v) { p.rect(-4, -2, 8, 2, M[3]); if (t === 4) p.ell(0, -1, 1.9, 1.9, R.gold, { b: .15 }); } }
  if (v === 2) p.rect(-3, -1, 6, 2, R.leather[1]).rect(-3, -1, 6, 1, R.leather[3]);
});
/* v: how the body stands (front, side, back). front: the pass over the body, or the one before it */
function drawShield(g, a, I, x, y, v, s, k, front) {
  const up = a === P && !!P.block, c = Math.cos(a.aim), q = up && P.shove > 0 ? 2 : 0; if ((v === 0 || v === 1 && up || v === 2 && !up) !== front) return;
  const [dx, dy, f] = v === 0 ? up ? [c * 5 - s, -9 - q * .5, 0] : [-s * 7.5, -8, 0] : v === 1 ? up ? [s * (9 - q), -11, 1] : [-s * 6, -9, 1] : up ? [c * 4 - s * 8, -14 + q * .5, 2] : [-s * 7.5, -9, 1];
  const S = shieldSpr(I, f), X = Math.round(x + dx * k), Y = Math.round(y + dy * k), L = armCol(a.look); limb(g, x - (v === 1 ? 0 : s * 4.6) * k, y - 12 * k, X, Y, L[0], L[1], k);
  g.drawImage(S, X - Math.round(S.ax * k), Y - Math.round(S.ay * k), S.width * k, S.height * k);
}

/* ---- the round buttons and the bars ---- */
/* a wooden rim, and a golden one for what is in use */
UI.rims = () => {
  const mk = (n, w, C) => { const p = new Px(w, w), m = (w - 1) / 2, T = w > 30 ? 5 : 4; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const r = m + .5 - Math.hypot(x - m, y - m), l = clamp(2.6 - (x - m + (y - m) * 1.6) / m * 1.5, 1, 4); if (r > 0) p.c[y * w + x] = r < 1 ? INK : r < T ? C[Math.round(r < 2 ? Math.min(4, l + .6) : l)] : r < T + 1 ? INK : u32((x + y * 3) % 11 ? '#33201f' : '#3d2826'); } document.documentElement.style.setProperty('--' + n, `url(${p.canvas().toDataURL()})`); };
  mk('rim', 38, R.wood); mk('riml', 38, R.gold); mk('rims', 26, R.wood); mk('rimsl', 26, R.gold);
};
UI.armsInit = () => {
  UI.rims(); for (const [ids, k] of [[['wpn', 'tWpn'], 'weapon'], [['shd', 'tShd'], 'shield']]) for (const id of ids) $(id).addEventListener('click', e => { if (e.detail && !P.eq[k] && !uiOpen()) UI.open('bag'); });
  $('pts').addEventListener('click', () => { sndInit(); UI.open('skills'); });
};
/* btn(id, on, off) comes from bindInput */
function armButtons(btn) {
  for (const id of ['wpn', 'tWpn']) btn(id, () => { if (!uiOpen() && P.eq.weapon) arm(); });
  for (const id of ['shd', 'tShd']) btn(id, () => { if (uiOpen() || !P.eq.shield) return; Input.guard = id; shieldKey(); }, () => { if (Input.guard === id) Input.guard = false; });
  for (const id of ['spq', 'tQ']) btn(id, () => useMove('q')); for (const id of ['spr', 'tR']) btn(id, () => useMove('r'));
}
const EMPTY = { weapon: ['held', { type: 'sword', m: 'iron' }], shield: ['shield', { m: 'iron' }] };
/* what a round button shows changes seldom, how it stands often */
function faceOf(id, key, h, cls) { const e = $(id), q = h + key; if (e.h !== q) { e.h = q; e.innerHTML = h + '<u></u>' + (key ? `<kbd>${key}</kbd>` : ''); } if (e.now !== cls) { if (e.now) e.classList.remove(...e.now.split(' ')); if (cls) e.classList.add(...cls.split(' ')); e.now = cls; } return e; }
UI.arms = () => {
  const W = P.eq.weapon, I = IT(W), on = !!armed(), pad = Input.pad > 0, F = I && FAM[I.fam], mage = hasMana(), gear = k => ic(P.eq[k] ? IT(P.eq[k]) : EMPTY[k]), go = on && P.drawT > 0, w = go ? 1 - P.drawT / DRAW : 0;
  for (const id of ['wpn', 'tWpn']) { const e = faceOf(id, id === 'wpn' ? pad ? 'B' : 'X' : '', gear('weapon'), [!W && 'none', on && !go && 'lit', go && 'drawing', Guide.slot === 'weapon' && 'call'].filter(c => c).join(' ')); if (e.w !== w) { e.w = w; e.style.setProperty('--w', w.toFixed(3)); } }
  const melee = P.cls === 'melee', free = oneHand() || !W; for (const id of ['shd', 'tShd']) faceOf(id, id === 'shd' ? pad ? 'LT' : 'Shift' : '', gear('shield'), [!melee && 'gone', !P.eq.shield && 'none', P.block && 'lit', !free && 'dim', P.eq.shield && free && !on && 'away', (P.tired || P.en < LEAST) && 'low'].filter(c => c).join(' '));
  for (const s of ['q', 'r']) { const k = F && F[s], h = Math.round((k ? clamp((P.cd[k] || 0) / (P.cdm[k] || 1), 0, 1) : 0) * 100) + '%', c = [!k && 'none', k && !on && 'away', k && (mage ? P.mana : P.en) < SPECIALS[k].en && 'low'].filter(c => c).join(' '); for (const id of ['sp' + s, 't' + s.toUpperCase()]) { const e = faceOf(id, id[0] === 't' ? '' : pad ? s === 'q' ? 'LB' : 'RB' : s.toUpperCase(), k ? ic(SPECIALS[k].ic) : '', c); if (e.cd !== h) { e.cd = h; e.style.setProperty('--cd', h); } if (e.dataset.tip !== (k ? 'sp:' + k : '')) e.dataset.tip = k ? 'sp:' + k : ''; } }
  const bar = $('slots'); if (UI.last.back !== on) { UI.last.back = on; bar.classList.toggle('back', on); UI.bar(); }
  /* the panel at the top left */
  if (UI.last.mage !== mage) { UI.last.mage = mage; $('mnm').hidden = !mage; document.body.classList.toggle('mage', mage); } if (mage) { setW('mnb', clamp(P.mana / P.maxMana, 0, 1)); setText('mnt', `${Math.floor(P.mana)} / ${P.maxMana}`); }
  setW('lvb', P.lvl < LVL_MAX ? clamp(P.xp / xpFor(P.lvl), 0, 1) : 1); const n = P.pts > 0 ? String(P.pts) : ''; if (UI.last.pts !== n) { $('pts').hidden = !n; $('pts').setAttribute('aria-label', `${n} points to spend. Open your stats`); setText('pts', n); }
};
/* the tip over the weapon and the shield button */
UI.armTip = k => {
  const s = P.eq[k]; if (!s) return `<b>No ${k}</b><i>Click to open your bag</i>`; const I = IT(s), f = IT(P.eq.weapon);
  return `<b>${esc(itemName(s))}</b><p class="d">${k === 'weapon' ? armed() ? 'Put it away with X, or by picking something from the task bar.' : 'Press X to draw it. That takes half a second.' : f && FAM[f.fam].two ? `Needs a free hand. The ${FAM[f.fam].name.toLowerCase()} takes both.` : `Hold Shift or the right mouse button. It stops ${Math.round(Math.min(.95, I.block + stat('def') * PT.block) * 100)}% of a blow from the front and costs energy. Raise it just before the blow and nothing gets through.`}</p>`;
};
/* the list of controls on the settings page */
const keyList = () => {
  const m = P.cls === 'melee', T = Input.touch ? [['Left thumb', 'Move'], ['Use', 'Use what you hold. Hold it down to keep swinging'], ['Weapon', 'Draw it, or put it away'], m && ['Shield', 'Hold it up to stop blows'], ['Two by the weapon', 'Special moves'], ['Roll', 'Dodge'], ['Green button', 'Talk, open, harvest'], ['Food button', 'Eat the best meal in your bag'], ['Task bar', 'Tap a slot to hold it']]
    : [['WASD', 'Move'], ['Mouse', 'Aim'], ['Left click', 'Use what you hold'], ['X', 'Draw your weapon, or put it away'], m && ['Shift or right mouse', 'Hold up your shield'], ['Q and R', 'Special moves'], ['Space', 'Dodge roll'], ['E or right click', 'Talk, open, harvest. Hold E to pick a whole row'], ['1 to 0, wheel', 'Take something from the task bar'], ['F', 'Eat the best meal in your bag'], ['G', 'Equip a better find'], ['I, C, J, K, M', 'Bag, craft, quests, stats, map'], ['H', 'Ride your horse'], Input.pb && ['Gamepad', `RT uses, B draws, ${m ? 'LT blocks, ' : ''}LB and RB special moves, A rolls, X talks, up eats, left and right along the task bar`]];
  return T.filter(k => k).map(k => `<div><kbd>${k[0]}</kbd><span>${k[1]}</span></div>`).join('');
};
