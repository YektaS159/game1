/* A simple autoplayer used by the headless tests: window.S inside the page. */
const inject = () => {
  window.S = {
    start(w, lvl, tier, extra) { UI.close(); startGame(null, { name: 'Tester', look: heroLook({ skin: 0, hair: 0, hairc: 0, beard: 0, cloth: 1, top: 0, hat: 0 }), cls: this.cls(w) }); timers.length = 0; UI.close(); for (const k in P.sk) P.sk[k].l = lvl; P.lvl = lvl; this.spread(lvl); P.eq.weapon = { id: w + tier, n: 1, q: 1 }; for (const s of ['helm', 'chest', 'boots']) P.eq[s] = { id: s + tier, n: 1, q: 1 }; P.armed = 1; P.drawT = 0; recalc(); P.hp = P.maxHp; P.en = P.maxEn; Input.k = {}; Input.jx = Input.jy = 0; Input.use = false; G.eventT = 9999; },
    cls: w => Object.keys(CLASSES).find(c => CLASSES[c].fams.includes(w)) || 'melee',
    /* the points a sensible player has by this level: most in what hurts, some in what keeps you alive, and two thirds as much again from training */
    spread(l) { const n = 3 * (l - 1), W = { melee: { str: .5, def: .3, en: .1, int: .1 }, ranged: { fire: .34, acc: .2, spd: .16, def: .16, en: .08, int: .06 }, magic: { fire: .36, mana: .18, acc: .06, spd: .08, def: .16, int: .12, en: .04 } }[P.cls]; for (const k in W) { P.stat[k].p = Math.round(n * W[k]); P.stat[k].t = Math.min(trainCap(), Math.round(n * W[k] * .6)); } },
    move: [0, 0], foe: null, log: { hits: 0, lost: 0, dodge: 0 },
    drive(dt) { if (UI.modal && !P.dead) { UI.modal = null; }
      const m = nearestFoe(P, 420); this.foe = m; Input.use = false; Input.jx = Input.jy = 0; if (P.dead || !m) return; const rng = P.wep && FAM[IT(P.wep).fam].ranged, d = dist(m.x, m.y, P.x, P.y), s = toScreen(m.x, m.y - 6), q = View.dpr; Input.mx = s[0] / q; Input.my = s[1] / q; let a = Math.atan2(m.y - P.y, m.x - P.x), go = 0; const want = rng ? 95 : 18 + m.r;
      if (d > want + 6) go = 1; else if (d < want - (rng ? 30 : 12)) go = -1; const mv = dist(P.x, P.y, this.ox || 0, this.oy || 0); this.ox = P.x; this.oy = P.y; if (go && mv < .5) this.st = (this.st || 0) + dt; else this.st = Math.max(0, (this.st || 0) - dt); if (this.st > .25) { this.st = 0; this.sd = .7; this.sa = (rnd() < .5 ? -1 : 1) * (1.2 + rnd()); } if (this.sd > 0) { this.sd -= dt; a += this.sa; } Input.jx = Math.cos(a) * go; Input.jy = Math.sin(a) * go; if (d < (rng ? 170 : 34 + m.r)) Input.use = true; let bad = inZone && G.zones.some(z => !z.ally && inZone(z, P.x, P.y, 6)); if (!bad && m.atk && d < 40 && rnd() < .05) bad = 1; if (bad && P.rollCd <= 0 && rnd() < .25) { roll(); this.log.dodge++; }
      if (rnd() < .02) special(P, 'q'); if (rnd() < .02) special(P, 'r');
    },
    run(sec, stop, god) { const dt = 1 / 60; let h = P.hp; for (let i = 0; i < sec * 60; i++) { this.drive(dt); if (god) P.hp = P.maxHp; tick(dt); if (P.hp < h) { this.log.lost += h - P.hp; this.log.hits++; } h = P.hp; if (stop && stop()) return i / 60; } return sec; },
    clear() { for (const a of G.map.actors.slice()) if (a.kind === 'mob') { a.dead = 1; G.map.actors.splice(G.map.actors.indexOf(a), 1); } for (const s of G.world.spawns) s.live.length = 0; G.zones.length = 0; },
    arena() { const X = 57, Y = 112; P.x = X * 16; P.y = Y * 16; for (let y = Y - 16; y <= Y + 16; y++) for (let x = X - 18; x <= X + 18; x++) G.world.set(x, y, T.GRASS); for (const p of G.world.props.slice()) if (Math.abs(p.x - P.x) < 290 && Math.abs(p.y - P.y) < 260) G.world.remove(p); G.cam.x = P.x; G.cam.y = P.y; G.world.spawns.forEach(s => { s.n0 = s.n0 || s.n; s.n = 0; }); this.clear() }
  };
};
module.exports = inject;
