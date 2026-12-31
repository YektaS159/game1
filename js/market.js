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
  const d = absDay(), r = RNG(G.seed + d * 97), out = [], K = Object.keys(MOBS).filter(k => !MOBS[k].boss && !MOBS[k].straw && MOBS[k].lvl <= P.lvl + 3 && MOBS[k].lvl >= P.lvl - 9 && k !== 'skelguard');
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
