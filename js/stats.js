'use strict';
/* The Stats page (key K): who you are, your class's stats with points to spend, what they all come to, and the trades. */

/* what one point buys, in numbers. PT in classes.js holds them */
function statWorth(k) {
  const pc = v => +(v * 100).toFixed(1) + '%', W = { str: (P.cls === 'melee' ? `+${pc(PT.hit)} damage, ` : '') + `+${pc(PT.tool)} on trees and rocks`, def: `+${PT.armour} armour, +${PT.hp} health`, en: `+${PT.en} energy`, mana: `+${PT.mana} mana and quicker recovery`, acc: `+${pc(PT.crit)} critical, truer shots`, fire: `+${pc(PT.fire)} damage`, spd: `+${pc(PT.walk)} walking, +${pc(PT.haste)} attack speed`, int: `+${pc(PT.learn)} learning, special moves ${pc(PT.ready)} sooner` };
  return `${W[k]} a point`;
}
/* the numbers all of it comes to, as [key, label, text] */
function statSums() {
  const w = P.eq.weapon, F = w && FAM[ITEMS[w.id].fam], one = v => (Math.round(v * 10) / 10).toFixed(1);
  return [['hp', 'Health', P.maxHp], ['en', 'Energy', P.maxEn], ...(hasMana() ? [['mana', 'Mana', P.maxMana]] : []), ['dmg', 'Damage', w ? one(power(P)) : 'No weapon'], ['def', 'Armour', one(P.def)], ['crit', 'Critical', one((P.crit + (F && F.crit || 0)) * 100) + '%'], ['haste', 'Attack speed', F ? (hasteOf(P) / F.dur).toFixed(2) + ' a second' : 'No weapon'], ['walk', 'Walking speed', one(P.spd)]];
}
const statSeen = () => Object.fromEntries([...statSums().map(s => [s[0], s[2]]), ...statKeys().map(k => ['s_' + k, stat(k)])]);
/* spend, or take back, and remember which numbers moved so that they can light up */
function statMove(fn) {
  const was = statSeen(); fn(); const now = statSeen(); UI.moved = Object.keys(now).filter(k => now[k] !== was[k]); clearTimeout(UI.mvt); UI.mvt = setTimeout(() => { UI.moved = []; for (const e of document.querySelectorAll('.moved')) e.classList.remove('moved'); }, 1000); UI.redraw();
}
function takeBack() { for (const [k, n] of Object.entries(UI.took)) { P.stat[k].p -= n; P.pts += n; } UI.took = {}; recalc(); sfx('ui'); Bus.emit('stat'); }

PAGES.skills = p => {
  /* a page newly opened has nothing to take back */
  if (UI.statsPage !== p) { UI.statsPage = p; UI.took = {}; UI.moved = []; }
  const lit = k => UI.moved.includes(k) ? ' class="moved"' : '', cap = trainCap(), need = xpFor(P.lvl), top = P.lvl >= LVL_MAX, pts = P.pts, took = Object.values(UI.took).some(n => n);
  const rows = statKeys().map(k => {
    const S = STATS[k], s = P.stat[k], full = s.t >= cap, d = P.cls === 'melee' && S.dm || S.d;
    return `<div class="strow" data-st="${k}">${ic(S.ic, 'l')}<div class="stmid"><b>${S.name}</b><small>${cls().start[k]} to start, ${s.p} spent, ${s.t} trained</small><span>${d} <em>${statWorth(k)}</em></span><div class="sttrain"><div class="meter xp"><i style="width:${full ? 100 : s.x / trainNeed(s.t) * 100}%"></i></div><small>${full ? `Trained as far as level ${P.lvl} allows` : `Trained by: ${S.by.toLowerCase()}`}</small></div></div><strong${lit('s_' + k)}>${stat(k)}</strong>${pts > 0 ? btnH('+', 'g plus', `data-sp="${k}" aria-label="Spend a point on ${S.name}"`) : ''}</div>`;
  }).join('');
  const trades = Object.keys(SKILLS).map(k => { const s = P.sk[k], K = SKILLS[k]; return `<div>${ic(K.ic)}<div><b>${K.name}</b><div class="meter xp"><i style="width:${s.x / xpFor(s.l) * 100}%"></i></div></div><strong>${s.l}</strong></div>`; }).join('');
  p.innerHTML = `<div class="stats"><header><canvas id="stfig" width="32" height="32"></canvas><div class="stwho"><h2>${cls().name} <small>Level ${P.lvl}</small></h2><div class="meter xp"><i style="width:${top ? 100 : P.xp / need * 100}%"></i></div><small>${top ? 'As high as it goes' : `${Math.floor(P.xp)} of ${need} to level ${P.lvl + 1}`}</small></div>${pts > 0 || took ? `<div class="stpts">${pts > 0 ? `<b>${pts} ${pts === 1 ? 'point' : 'points'} to spend</b>` : ''}${took ? btnH('Take back', '', 'data-back="1"') : ''}</div>` : ''}</header><div class="stcols"><section class="strows">${rows}</section><section><h3>What it comes to</h3><dl class="sums">${statSums().map(([k, n, v]) => `<dt>${n}</dt><dd${lit(k)}>${v}</dd>`).join('')}</dl><h3>Trades <small>Total level ${Object.values(P.sk).reduce((a, s) => a + s.l, 0)}</small></h3><div class="trades">${trades}</div><p class="foot">Slain: ${G.stats.kills}. Harvested: ${G.stats.harvest}. Fish: ${G.stats.fish}. Gold earned: ${fmt(G.stats.earned)}. Deepest mine floor: ${G.maxFloor}.</p></section></div></div>`;
  for (const b of p.querySelectorAll('[data-sp]')) b.onclick = () => { const k = b.dataset.sp; statMove(() => { if (spend(k)) UI.took[k] = (UI.took[k] || 0) + 1; }); };
  const back = p.querySelector('[data-back]'); if (back) back.onclick = () => statMove(takeBack);
  const fig = $('stfig'); UI.figs = [() => { if ($('stfig') === fig) UI.figure(fig, P, 16, 29); }];
};
