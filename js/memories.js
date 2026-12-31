'use strict';
/* The book of memories: the second half of the quest page. Everybody who has shown you something, and what people say about those who have not yet. */
const RUMOUR = {
  odo: 'Hums while he works. Stops when anybody comes in.', garrick: 'Always puts out one bowl more than there are people.', marta: 'Counts the spoons twice every night, and will not say why.', anselm: 'There is a light in the chapel window at three in the morning.', bram: 'There is a very small door in the back wall of the workshop.', isolde: 'Nobody in town has ever seen the Captain sitting down.', pip: 'Thunder is afraid of something. Have a guess.', rosamund: 'Nobody has ever seen the butler.', jape: 'One person in town has never laughed at him. He keeps count.', crake: 'Has two ledgers, and stands on one of them.',
  aldith: 'Watches your mouth when you talk.', wren: 'Goes out at dusk with nothing, and comes home with nothing.', hesper: 'Do not sit on Gerald.', tobin: 'Looks at the water before he answers.', merewen: 'Her light goes out at nine every evening, for a moment.', loveday: 'Not everything in the house is for sale.', perran: 'Has never told the sea to stop. Not since the first time.'
};
/* everything but the hour is right */
const sceneReady = k => !!(SCN[k] && P.met && P.met[k] && !sawScene(k) && hearts(k) >= (SCN[k].at || 5) && (!SCN[k].when || SCN[k].when()));
function sceneHours(k) { const D = SCN[k], f = D.from || 6, t = D.till || 23, h = v => hourText(Math.floor(v * 2) * 30); return f <= 8 && t >= 21 ? 'at any time of day' : f <= 8 ? `before ${h(t)}` : t >= 22.5 ? `after ${h(f)}` : `between ${h(f)} and ${h(t)}`; }
const dayName = d => { const n = d - 1, S = SEASON_LEN; return `${cap1(SEASONS[Math.floor(n / S) % 4])} ${n % S + 1}, year ${Math.floor(n / (S * 4)) + 1}`; };
/* the first time that somebody has something to show you, you hear of it. One a day is enough */
function sceneCalls() {
  if (UI.modal || P.combat > 0 || G.event || G.bout || fairDay() || G.time > 22 * 60) return; const H = G.stats.scnH || (G.stats.scnH = {}); if (H.day === absDay()) return; const k = Object.keys(SCN).filter(k => sceneReady(k) && !H[k]).sort((a, b) => P.fr[b] - P.fr[a])[0]; if (!k) return;
  H[k] = 1; H.day = absDay(); toast(`Look for the heart ${sceneHours(k)}`, ['heart'], `${NPCS[k].name} has something to show you`); sfx('emo');
}

function memoryCard(k) {
  const N = NPCS[k], D = SCN[k], met = P.met && P.met[k], saw = G.stats.scn && G.stats.scn[k], h = hearts(k), at = D.at || 5, due = sceneReady(k), row = `<div class="hearts">${Array.from({ length: 10 }, (_, i) => `<i class="${i < h ? 'on' : ''}"></i>`).join('')}</div>`;
  const say = saw ? `<b>${esc(D.n)}</b><i>${esc(N.name)}. ${dayName(saw.d)}</i>${D.stay ? `<p>${esc(D.stay)}</p>` : ''}${btnH('See it again', '', `data-mem="${k}"`)}` : !met ? `<b>Somebody</b><i>You have not met yet${N.map === 'isle' ? '. Try the Isle of Knell' : ''}</i>` : `<b>${esc(N.name)}</b><i>${esc(N.role)}</i>${row}<p>${esc(RUMOUR[k] || '')}</p>${due ? `<em>Has something to show you. Look for the heart ${sceneHours(k)}.</em>` : h < at ? `<u>${at - h === 1 ? 'One more heart' : at - h + ' more hearts'} to go.</u>` : D.wait ? `<u>${esc(D.wait)}</u>` : ''}`;
  return `<article class="mem${saw ? ' saw' : due ? ' due' : met ? '' : ' unk'}"><canvas width="72" height="72" data-face="${k}" aria-hidden="true"></canvas><div>${say}</div></article>`;
}
function memoryPage(p) {
  const L = Object.keys(SCN).filter(k => NPCS[k]), rank = k => sceneReady(k) ? 0 : sawScene(k) ? 1 : P.met && P.met[k] ? 2 : 3, n = L.filter(sawScene).length; L.sort((a, b) => rank(a) - rank(b) || (sawScene(a) ? G.stats.scn[b].d - G.stats.scn[a].d : (P.fr[b] || 0) - (P.fr[a] || 0)));
  p.innerHTML = `<h2>Memories <small>${n} of ${L.length}</small></h2>${n ? '' : '<p>When somebody has come to like you, they may want to show you something. Talk to people every day, and bring them what they like. A heart over somebody\'s head means that it is time.</p>'}<div class="mems">${L.map(memoryCard).join('')}</div>`;
  for (const c of p.querySelectorAll('[data-face]')) { const k = c.dataset.face; if (rank(k) === 3) { const g = c.getContext('2d'); g.fillStyle = '#4a3a34'; g.fillRect(0, 0, 72, 72); g.fillStyle = '#7c6450'; g.font = `400 58px ${FONT}`; g.textAlign = 'center'; g.fillText('?', 36, 56); continue; } const draw = UI.face(c, k, NPCS[k].look); draw(sawScene(k) ? 1 : 0); }
  for (const b of p.querySelectorAll('[data-mem]')) b.onclick = () => { if (P.combat > 0) { hint('Not while something is trying to bite you.'); sfx('no'); return; } sfx('page'); if (!openScene(b.dataset.mem, 1)) hint('Not just now.'); };
}
{
  const quests = PAGES.quests; PAGES.quests = p => {
    const M = UI.arg === 'memories', n = Object.keys(SCN).filter(k => NPCS[k] && sawScene(k)).length, due = Object.keys(SCN).some(sceneReady); if (M) memoryPage(p); else quests(p);
    const t = el(`<div class="subs"><button class="${M ? '' : 'on'}">Quests</button><button class="${M ? 'on' : ''}">Memories${n ? ` <small>${n}</small>` : ''}${due ? '<i class="dot" title="Somebody has something to show you"></i>' : ''}</button></div>`), B = t.querySelectorAll('button'); B[0].onclick = () => { UI.arg = null; sfx('ui'); UI.redraw(); }; B[1].onclick = () => { UI.arg = 'memories'; sfx('ui'); UI.redraw(); }; p.prepend(t);
  };
}
