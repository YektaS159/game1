'use strict';
/* Panels for the farm's machines, the notice board and the castle stores. */

/* ---- a machine and what could go in it ---- */
UI.machine = p => {
  const M = MACH[p.pk]; sfx('open'); UI.show('shop', '');
  UI.redo = () => {
    const s = p.store, busy = machBusy(p); if (machOut(p)) { UI.close(); useMach(p); return; } let h;
    if (busy) { const o = { id: M.into(s.id), q: s.q }, u = clamp((nowMin() - s.t0) / (s.t1 - s.t0), 0, 1); h = `<div class="mill"><div class="slot big ${slotCls(s)}">${slotIn(s)}</div><div><b>${M.doing} ${many(s.id, s.n)}</b><div class="meter xp"><i style="width:${u * 100}%"></i></div><span>${readyText(p)}</span></div><div class="slot big ${slotCls(o)}" data-tip="it:${o.id}">${ic(ITEMS[o.id])}</div></div><p>Makes ${many(o.id, s.n)}, worth ${itemVal(o) * s.n} gold.${M.aged ? ' Every extra day in the cask makes them better, for three days.' : ''}</p><div class="row">${btnH('Leave it be', 'g', 'data-x="1"')}${btnH('Take it back out', '', 'data-u="1"')}</div>`; }
    else if (M.days) h = `<div class="mill"><div class="slot big">${ic(ITEMS[p.pk])}</div><div><b>${G.season > 2 ? 'Fast asleep' : 'The bees are out'}</b><span>${readyText(p)}</span></div></div><p>Honey takes its taste from flowers within five paces: poppies, strawberries, bloodthistle or moonpetal.</p>`;
    else {
      const L = []; P.inv.forEach((z, i) => { const k = z && M.into(z.id); if (!k) return; const e = L.find(e => e.id === z.id && e.q === (z.q || 0)); if (e) e.n += z.n; else L.push({ id: z.id, q: z.q || 0, n: z.n, i, k }); }); const gain = e => (itemVal({ id: e.k, q: e.q }) - itemVal(e)) * Math.min(M.cap, e.n); L.sort((a, b) => gain(b) - gain(a));
      h = `<p>Takes ${M.takes}, up to ${M.cap} at a time. About ${M.hrs} hours.</p><div class="wares">${L.map(e => { const I = ITEMS[e.k], n = Math.min(M.cap, e.n); return `<div class="ware" data-tip="it:${e.k}">${ic(I, 'l')}<div><b>${esc(itemName({ id: e.k, q: e.q }))}</b><i>${e.n > n ? `${n} of your ` : ''}${many(e.id, e.n)}. Sells for ${itemVal({ id: e.k, q: e.q })} each, not ${itemVal(e)}.${I.buff ? ` <span class="af">${buffText(I.buff)}</span>` : ''}</i></div>${btnH('Fill', 'g', `data-f="${e.i}"`)}</div>`; }).join('') || '<p class="warn">Nothing in your bag belongs in here yet.</p>'}</div>`;
    }
    $('modal').innerHTML = `<div class="book shopb"><button class="x" aria-label="Close">×</button><div class="page"><h2>${M.name}</h2>${h}</div></div>`; const Q = (q, f) => { for (const b of $('modal').querySelectorAll(q)) b.onclick = () => f(b); }; Q('.x', UI.close); Q('[data-x]', UI.close); Q('[data-f]', b => { if (fillMach(p, +b.dataset.f)) UI.close(); });
    Q('[data-u]', () => { const l = giveItem(s.id, s.n, { q: s.q }); if (l) { s.n = l; hint('Your bag is full.'); } else p.store = null; UI.close(); });
  }; UI.redo();
};

/* ---- the notice board ---- */
const FOES = { wolf: 'grey wolves', frostwolf: 'frost wolves', witch: 'bog witches', hollow: 'hollow knights-errant', bandit: 'highwaymen', skeleton: 'restless bones' };
function bounties() {
  const d = absDay(), r = RNG(G.seed + d * 97), out = [], K = Object.keys(MOBS).filter(k => !MOBS[k].boss && !MOBS[k].straw && !MOBS[k].lists && MOBS[k].lvl <= P.lvl + 3 && MOBS[k].lvl >= P.lvl - 9 && k !== 'skelguard');
  for (let i = 0; i < 3; i++) {
    const id = `b${d}_${i}`, k = r.pick(K.length ? K : ['rat']), n = r.int(5, 10), c = r.pick(seasonSeeds()), m = MOBS[k]; out.push(id); if (QUESTS[id]) continue; /* a posted job never changes under you */
    if (i < 2) QUESTS[id] = { name: `Bounty: ${m.name}`, by: 'board', goal: [['kill', k, n, `Slay ${n} ${FOES[k] || m.name.toLowerCase() + 's'}`]], text: 'Posted by the Town Watch. Payment on return.', rew: { gold: r5(n * (5 + m.lvl * 3.2) + 15), items: m.lvl > 9 ? [['tonic', 1]] : [], xp: { vitality: n * (3 + m.lvl * 2) } } };
    else { const q = 2 + (n >> 1) - (CROPS[c].val > 100 ? 2 : 0); QUESTS[id] = { name: `Wanted: ${CROPS[c].name}`, by: 'board', goal: [['have', c, q, `Bring ${many(c, q)}`]], text: 'Posted by the kitchens at the Sleeping Boar.', rew: { gold: r5(CROPS[c].val * q * 1.35), items: [['tonic', 1]], xp: { farming: 20 + q * 6 } } }; }
  } return out;
}
UI.board = () => {
  const L = bounties(), O = orders(); UI.show('board', '');
  UI.redo = () => {
    const mine = Object.keys(P.quests).filter(q => QUESTS[q].by === 'board'), W = L.concat(mine.filter(q => !QUESTS[q].order && !L.includes(q))), C = O.concat(mine.filter(q => QUESTS[q].order && !O.includes(q)));
    const card = id => { const q = QUESTS[id], on = P.quests[id], have = q.goal[0][0] === 'have', full = have && countItem(q.goal[0][1]) >= q.goal[0][2], ok = on && questReady(id); return `<article class="${!P.done[id] && (ok || full) ? 'ok' : ''}"><b>${esc(q.name)}</b><i>${esc(q.text)}</i>${q.goal.map((g, i) => `<span>${esc(g[3])}${on || have ? ` (${Math.min(g[2], have ? countItem(g[1]) : on.p[i])}/${g[2]})` : ''}</span>`).join('')}<em>Reward: ${rewText(q.rew)}</em>${P.done[id] ? '<u>Done</u>' : ok || full ? btnH(have ? 'Deliver' : 'Collect', 'y', `data-d="${id}"`) : on ? '<u>Taken</u>' : btnH('Take it', 'g', `data-k="${id}"`)}</article>`; };
    $('modal').innerHTML = `<div class="book shopb"><button class="x" aria-label="Close">×</button><div class="page"><h2>Notice board <small>New work every morning</small></h2>${C.length ? `<h3>From the castle ${countItem('seal') ? `<small>${countItem('seal')} seals in your bag</small>` : ''}</h3><div class="qs">${C.map(card).join('')}</div>` : ''}<h3>From the town</h3><div class="qs">${W.map(card).join('')}</div>${C.length ? '' : '<p class="foot">The castle kitchens will post here too, once Marta has seen your first harvest.</p>'}</div></div>`;
    const M = $('modal'); M.querySelector('.x').onclick = UI.close; for (const b of M.querySelectorAll('[data-k]')) b.onclick = () => { startQuest(b.dataset.k); UI.redo(); }; for (const b of M.querySelectorAll('[data-d]')) b.onclick = () => { const id = b.dataset.d; if (!P.quests[id]) P.quests[id] = { p: QUESTS[id].goal.map(() => 0), told: 1 }; finishQuest(id); UI.redo(); };
  }; UI.redo();
};

/* ---- the castle stores: seals instead of gold ---- */
UI.stores = () => {
  sfx('open'); UI.show('shop', ''); UI.redo = () => {
    const n = countItem('seal'); $('modal').innerHTML = `<div class="book shopb"><button class="x" aria-label="Close">×</button><div class="page"><h2>The Castle Stores <small class="gold">${ic(ITEMS.seal)}${n}</small></h2><p>Fill castle orders at the notice board to earn seals.</p><div class="wares">${STORES.map(([id, c]) => { const I = ITEMS[id], own = id === 'satchel' && P.inv.length > 36; return `<div class="ware" data-tip="it:${id}">${ic(I, 'l')}<div><b>${I.name}</b><i>${esc(I.desc)}</i></div>${own ? '<em>Yours</em>' : btnH(`${ic(ITEMS.seal, 's')}${c}`, 'y' + (n < c ? ' off' : ''), `data-b="${id}"`)}</div>`; }).join('')}</div></div></div>`;
    const M = $('modal'); M.querySelector('.x').onclick = UI.close; for (const b of M.querySelectorAll('[data-b]')) b.onclick = () => { const id = b.dataset.b, c = STORES.find(s => s[0] === id)[1]; if (countItem('seal') < c) { sfx('no'); hint('Not enough seals.'); return; } if (id === 'satchel') { P.inv.push(...new Array(12).fill(null)); toast('12 more places', ITEMS.satchel, 'A bigger bag'); } else if (giveItem(id, 1, { quiet: 1 })) { hint('Your bag is full.'); return; } takeItem('seal', c); sfx('coin'); UI.redo(); };
  }; UI.redo();
};
NPCS.rosamund.extra = () => P.done.kitchen || countItem('seal') ? [['The castle stores', () => UI.stores()]] : [];

/* ---- the Lists: the way in ---- */
const bookPage = h => { $('modal').innerHTML = `<div class="book shopb"><button class="x" aria-label="Close">×</button><div class="page">${h}</div></div>`; const M = $('modal'); M.querySelector('.x').onclick = UI.close; return M; };
const face3 = k => { const D = MOBS[k], met = knows(k); return `<div class="champ ${met ? 'met' : ''}"><b>${met ? esc(D.name) : '???'}</b><i>${met ? esc(D.title) : ['Wave 5', 'Wave 10', 'Wave 15'][CHAMPS.indexOf(k)]}</i>${met ? `<u>Beaten ${G.stats.bosses[k]} time${G.stats.bosses[k] > 1 ? 's' : ''}</u>` : ''}</div>`; };
UI.lists = () => {
  sfx('open'); UI.show('shop', ''); UI.redo = () => {
    const S = listsDay(), fee = boutFee(), D = DECREES[decreeOf(absDay())], [c, n] = craving(), has = countItem(c), low = P.lvl < 5, B = boutBoard(), at = B.findIndex(r => r.me), rows = B.slice(0, 5); if (at > 4) rows.push(B[at]);
    const M = bookPage(`<h2>The Lists <small>${boutBest() ? `Your best: wave ${boutBest()}` : 'Fight for the crowd'}</small></h2><p>Waves of whatever the Watch has caught, and a champion every fifth. The better the crowd likes you, the more each wave pays. After a champion the gate opens: walk out with your purse, or stay and risk half of it.${S.n ? ` <b>You have fought ${S.n > 1 ? S.n + ' times' : 'once'} today, so the crowd has seen it all before: purses are at ${Math.round(seenIt(S.n) * 100)}% until tomorrow.</b>` : ''}</p>
      <div class="qs"><article><b>Today: ${esc(D.n)}</b><i>${esc(D.s)}</i></article><article class="${S.fed ? 'ok' : ''}"><b>${S.fed ? 'The stand is well fed' : 'The stand is hungry'}</b><i>${S.fed ? 'They start on your side, and every wave pays half as much again.' : `Bring ${many(c, n)} and they start on your side, and every wave pays half as much again.`}</i>${S.fed ? '' : `<span>${Math.min(has, n)}/${n} in your bag</span>${btnH('Feed them', 'g' + (has < n ? ' off' : ''), 'data-f="1"')}`}</article></div>
      <div class="row">${btnH(low ? 'Come back at level 5' : fee ? `Enter ${ic(['coin'], 's')}${fee}` : 'Enter, first bout free', 'g' + (low || P.gold < fee ? ' off' : ''), 'data-e="1"')}</div>
      <h3>Champions</h3><div class="champs">${CHAMPS.map(face3).join('')}</div>
      <h3>The board</h3><table class="rank">${rows.map(r => `<tr class="${r.me ? 'me' : ''}"><td>${B.indexOf(r) + 1}</td><td>${esc(r.n)}${r.fr ? ' <small>friend</small>' : ''}</td><td>${r.w ? 'Wave ' + r.w : 'No bout yet'}</td></tr>`).join('')}</table>`);
    M.querySelector('[data-e]').onclick = () => { if (low || P.gold < fee) { startBout(); return; } UI.close(); startBout(); }; const f = M.querySelector('[data-f]'); if (f) f.onclick = () => { if (feedStand()) UI.redo(); else { sfx('no'); hint(`They want ${many(c, n)}.`); } };
  }; UI.redo();
};
UI.yield = () => { const B = G.bout; if (!B || B.stage === 'over' || UI.modal) return; if (B.stage === 'choice') { hint('The gate is open. Walk out of it with the whole purse.'); return; } UI.ask('Yield?', `You leave the ring with half your purse: ${fmt(Math.round(B.gold / 2))} gold.`, [['Fight on', null], ['Yield', () => { if (G.bout) endBout('yield'); }]]); };
/* how it went */
UI.boutOver = r => {
  const walk = r.how === 'walk', T = walk ? r.waves > 14 ? 'Champion of the Lists' : 'You walked out' : r.how === 'fall' ? 'Down you went' : 'You yielded';
  UI.show('ask', `<div class="panel small bo"><h2>${T}</h2><p>${r.how === 'fall' ? `Bested by ${esc(r.by)}. You wake under white canvas with a bandage on the wrong arm.` : walk ? 'The whole purse is yours. The stand is still shouting.' : 'Half the purse, and all of your arms. A fair trade.'}</p><table><tr><td>Waves cleared</td><td>${r.waves}${r.record ? ' <b>A new best!</b>' : ''}</td></tr><tr><td>Foes felled</td><td>${r.kills}</td></tr>${r.adored ? `<tr><td>Times adored</td><td>${r.adored}</td></tr>` : ''}<tr><td>Purse</td><td>${ic(['coin'], 's')}${fmt(r.gold)}${r.lost ? ` <small>(${fmt(r.lost)} stayed behind)</small>` : ''}</td></tr>${r.laurel ? `<tr><td>Laurels</td><td>${ic(ITEMS.laurel, 's')}${r.laurel}</td></tr>` : ''}${r.bet ? `<tr><td>Your wager on wave ${r.bet.w}</td><td>${r.bet.won ? `won ${fmt(r.bet.get)}` : `lost ${fmt(r.bet.n)}`}</td></tr>` : ''}<tr><td>By the chapel bell</td><td>${clockText()}</td></tr></table>${r.laurel && !G.stats.lists.told ? '<p>The blue tent beside the ring takes laurels for prizes.</p>' : ''}<div class="row">${btnH(walk ? 'Take a bow' : 'Get up', 'g go')}</div></div>`); if (r.laurel) G.stats.lists.told = 1; $('modal').querySelector('.go').onclick = UI.close; sfx(walk ? 'level' : 'quest');
};

/* ---- the prize tent: laurels instead of gold ---- */
const PRIZES = [['victoryroll', 1], ['champflag', 5], ['goldgoose', 12], ['barding', 15], ['helm_laurel', 18], ['gavel', 25], ['heckler', 25], ['cape_champ', 30]];
UI.prizes = () => {
  sfx('open'); UI.show('shop', ''); const t = foeTier(), idOf = k => ITEMS[k + t] ? k + t : k; UI.redo = () => {
    const n = countItem('laurel'), M = bookPage(`<h2>The Prize Tent <small class="gold">${ic(ITEMS.laurel)}${n}</small></h2><p>Laurels come from champions, and from a crowd that adores you. Gold is no good here.</p><div class="wares">${PRIZES.filter(q => q[0] !== 'cape_champ' || P.done.joust).map(([k, c]) => { const id = idOf(k), I = ITEMS[id], own = k === 'barding' && G.stats.drape; return `<div class="ware" data-tip="it:${id}">${ic(I, 'l')}<div><b>${I.name}</b><i>${I.type === 'weapon' ? `Damage ${I.dmg}. ` : ''}${esc(I.desc)}</i></div>${own ? '<em>Yours</em>' : btnH(`${ic(ITEMS.laurel, 's')}${c}`, 'y' + (n < c ? ' off' : ''), `data-b="${k}"`)}</div>`; }).join('')}</div>`);
    for (const b of M.querySelectorAll('[data-b]')) b.onclick = () => { const k = b.dataset.b, c = PRIZES.find(s => s[0] === k)[1], id = idOf(k), w = ITEMS[id].type === 'weapon'; if (countItem('laurel') < c) { sfx('no'); hint('Not enough laurels.'); return; } if (k === 'barding') { G.stats.drape = 1; toast('Your horse is dressed for it', ITEMS.barding, 'Caparison'); } else if (giveItem(id, 1, Object.assign({ quiet: 1 }, w ? gearSlot(id, 2) : {}))) { hint('Your bag is full.'); return; } takeItem('laurel', c); sfx('coin'); sfx('cheer', null, null, .3); UI.redo(); };
  }; UI.redo();
};

/* ---- Nathaniel Crake takes one wager at a time ---- */
const oddsOn = w => { const b = boutBest(), o = b >= w ? { 5: 1.25, 10: 1.7, 15: 2.6 }[w] : { 5: 1.6, 10: 3, 15: 7 }[w]; return knack('crake') ? Math.round(o * 11.5) / 10 : o; };
UI.bets = () => {
  UI.show('shop', ''); let stake = 50; UI.redo = () => {
    const S = listsDay(), most = Math.min(P.gold, 200 + P.lvl * 60), L = [50, 100, 250, 500, 1000].filter(v => v <= Math.max(50, most)); if (stake > most) stake = L[L.length - 1];
    const M = bookPage(S.bet ? `<h2>Your wager</h2><p>${fmt(S.bet[1])} gold says you clear wave ${S.bet[0]}. If you do, it comes back as ${fmt(Math.round(S.bet[1] * S.bet[2]))}. Crake is smiling, which may mean anything.</p><div class="row">${btnH('Right then', 'g', 'data-x="1"')}</div>` : `<h2>Crake's book <small class="gold">${ic(['coin'])}${fmt(P.gold)}</small></h2><p>How far will you get in your next bout? He pays the moment you leave the ring, however you leave it.</p><h3>Stake</h3><div class="row">${L.map(v => btnH(fmt(v), v === stake ? 'y' : '', `data-s="${v}"`)).join('')}</div><h3>Clear</h3><div class="wares">${[5, 10, 15].map(w => `<div class="ware"><div><b>Wave ${w}</b><i>Pays ${oddsOn(w)} to 1, so ${fmt(Math.round(stake * oddsOn(w)))} gold back</i></div>${btnH('Bet', 'g' + (P.gold < stake ? ' off' : ''), `data-w="${w}"`)}</div>`).join('')}</div>`);
    const x = M.querySelector('[data-x]'); if (x) x.onclick = UI.close; for (const b of M.querySelectorAll('[data-s]')) b.onclick = () => { stake = +b.dataset.s; sfx('ui'); UI.redo(); }; for (const b of M.querySelectorAll('[data-w]')) b.onclick = () => { const w = +b.dataset.w; if (P.gold < stake) { sfx('no'); hint('He would like to see the gold first.'); return; } gold(-stake); S.bet = [w, stake, oddsOn(w)]; sfx('coin'); UI.redo(); };
  }; UI.redo();
};
