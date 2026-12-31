'use strict';
/* Real people: the friends page, greetings, gifts, travelling to each other and invitations. */
ICON_ART.friends = p => { const one = (x, y, hair, top, skin) => { p.part(q => q.poly([[x - 5, y + 9], [x - 4, y + 4], [x + 4, y + 4], [x + 5, y + 9]], top, .62)); p.part(q => q.ell(x, y, 3.9, 4, skin)); p.part(q => q.ell(x, y - 2.4, 4.4, 2.5, hair)); p.dot(x - 1, y + 1, INK).dot(x + 2, y + 1, INK); }; one(-4, -5, R.brown, R.blue, R.skinA); one(4, 0, R.orange, R.green, R.skinB); };
TABS.splice(5, 0, ['friends', 'Friends', ['friends'], 'P']);

/* The share control belongs to the page around the game: it stays hidden wherever inviting is not possible. */
const inviteH = (cls = 'g', t = 'Invite friends') => `<claude-share hidden>${btnH(t, cls)}</claude-share>`;
const faces = new Map();
const faceURL = r => { let u = faces.get(r.idk); if (!u) { const c = mkCanvas(26, 26), g = c.getContext('2d'); g.fillStyle = '#56738c'; g.fillRect(0, 0, 26, 26); g.fillStyle = '#6f93a6'; g.fillRect(0, 0, 26, 12); const s = body(r.look, 0, 0, 2); g.drawImage(s, 13 - s.ax, 36 - s.ay); faces.set(r.idk, u = c.toDataURL()); if (faces.size > 60) faces.delete(faces.keys().next().value); } return u; };
const fighter = r => r.item && r.item.type === 'weapon' ? `level ${r.lvl} ${FAM[r.item.fam].name.toLowerCase()} fighter` : `level ${r.lvl}`;

UI.wave = k => { P.emo = [k, 2]; Net.wave(k); };
UI.giftable = () => { const s = held(), I = IT(s); return s && I.type !== 'key' && I.type !== 'tool' ? s : null; };
UI.gift = (r, n) => {
  const s = UI.giftable(); if (!s) return; if (!Net.peers.has(r.id)) { hint(`${r.name} has just left.`); return; }
  const k = Math.min(n, s.n); Net.give(r, Object.assign({}, s, { n: k })); s.n -= k; if (s.n <= 0) P.inv[P.hot] = null; P.atk = null; recalc(); Bus.emit('inv'); toast((k > 1 ? k + ' ' : '') + itemName(s), ITEMS[s.id], `Given to ${r.name}`); sfx('chest'); saveGame(1);
};
UI.peerTalk = a => {
  const r = a.r_, s = UI.giftable(), opts = [['Wave', () => UI.wave('note'), 'g']]; P.aim = Math.atan2(a.y - P.y, a.x - P.x);
  if (s) { opts.push([`Give ${itemName(s)}`, () => UI.gift(r, 1)]); if (s.n > 1) opts.push([`Give all ${s.n}`, () => UI.gift(r, s.n)]); } opts.push(['Goodbye', null]);
  UI.dialog({ who: r.name + (r.ti ? ' ' + r.ti : ''), role: `A real player, ${fighter(r)}`, look: r.look, text: s ? `You are holding ${s.n > 1 ? s.n + ' x ' : ''}${itemName(s)}. Hand it over?` : 'To give something, hold it in your hotbar and talk to them again.', opts });
};
UI.travel = id => {
  const r = Net.peers.get(id); if (!r || P.dead) return; if (P.combat > 0) { hint('Not while fighting.'); sfx('no'); return; } if (r.away) { hint(`${r.name} has stepped away.`); return; }
  if (r.map === 7) { if (!isleS().boat) { hint(`${r.name} is out on the Isle of Knell. You need a boat to follow.`); sfx('no'); return; } const b = r.buf[r.buf.length - 1]; UI.close(); sfx('warp'); fadeTo(() => enterIsle(b && b.x, b && b.y)); return; }
  if (r.map >= 9e11) { hint(`${r.name} is indoors. Wave, and wait for them to come out.`); sfx('no'); return; }
  if (r.map) { const f = Math.floor(r.map / 1e7); if (f < 1 || f > 500) return; UI.close(); sfx('warp'); fadeTo(() => enterMine(f)); return; }
  if (r.home) { hint(`${r.name} is on their own land. Meet outside.`); sfx('no'); return; } const b = r.buf[r.buf.length - 1]; if (!b) return; const q = openSpot(b.x, b.y, 30); UI.close(); sfx('warp'); burst(P.x, P.y, 8, 'ice', 40, 90, { up: 160, grav: -40 }); P.horse = 0;
  fadeTo(() => { if (G.map !== G.world) enterWorld(q[0], q[1]); else { P.x = q[0]; P.y = q[1]; for (const m of P.party) { m.x = q[0] + rnd.range(-14, 14); m.y = q[1] + 8; m.path = null; } G.cam.x = P.x; G.cam.y = P.y; } ring(P.x, P.y, 4, 40, .5, '#b5e6ee', 3); });
};

const friendRow = r => `<div class="ware friend"><img src="${faceURL(r)}" alt="" width="52" height="52"><div><b>${esc(r.name)}${r.ti ? ' ' + esc(r.ti) : ''}${r.me ? ' <small>(your other tab)</small>' : ''}</b><i>${esc(cap1(fighter(r)))}. ${esc(r.away ? 'Stepped away' : Net.where(r))}</i></div>${btnH('Wave', '', `data-wv="${esc(r.id)}"`)}${btnH('Go to them', r.away || r.home && !r.map || r.map >= 9e11 ? 'off' : 'g', `data-go="${esc(r.id)}"`)}</div>`;
const HOWTO = `<ul class="how"><li>${ic(['scroll'])}<span>Invite people to this page and send them the link. They need to be signed in to Claude.</span></li><li>${ic(['held', { type: 'axe', m: 'steel' }])}<span>Whoever has the game open shares your monsters, bosses, raids and mine floors. Everyone gets their own loot.</span></li><li>${ic(['crop', 'turnip'])}<span>Your farm, gold and quests stay yours. Hand over gifts by talking to each other.</span></li></ul>`;
PAGES.friends = p => {
  const L = Net.list(); p.innerHTML = `<h2>Friends <small>${L.length ? `${L.length} ${L.length > 1 ? 'players are' : 'player is'} here with you` : Net.live ? 'Nobody else has the game open' : ''}</small></h2>${L.length ? `<div class="wares">${L.map(friendRow).join('')}</div>` : ''}${petRows()}<h3>People</h3>${Net.live ? HOWTO : '<p>Playing together is not available in this window. Open the game from its link while signed in to Claude, and it will switch on by itself.</p>'}<div class="row">${inviteH()}</div><p class="foot">Travellers with a guild tag are computer-controlled. Talk to one and they can join your party too.</p>`;
  petRowsOn(p); for (const b of p.querySelectorAll('[data-go]')) b.onclick = () => UI.travel(b.dataset.go); for (const b of p.querySelectorAll('[data-wv]')) b.onclick = () => { UI.wave('note'); sfx('talk'); b.classList.add('off'); };
};

/* Called four times a second: redraw only when something a person could read has changed. */
UI.friendsTick = () => {
  const L = Net.list(), k = Net.live + '|' + L.map(r => [r.id, r.idk, r.away, Net.here(r), Net.where(r)].join()).join('|'); if (k === UI.frKey) return; UI.frKey = k; UI.dirty = 1; if (UI.modal === 'menu' && UI.tab === 'friends') UI.refresh = 1;
};
UI.party = () => {
  UI.fr = Net.list().slice(0, 5); $('party').innerHTML = P.party.map((b, i) => `<div data-i="${i}"><b>${esc(b.name)}</b><small>${b.lvl}</small><div class="meter"><i></i></div></div>`).join('') + UI.fr.map(r => `<div class="fr"><b>${esc(r.name)}</b><small>${r.lvl}</small>${Net.here(r) && !r.home ? '<div class="meter"><i></i></div>' : `<em>${esc(r.away ? 'Away' : Net.where(r))}</em>`}</div>`).join('');
};
UI.partyBars = () => { [...$('party').children].forEach((e, i) => { const b = P.party[i], r = b || (UI.fr || [])[i - P.party.length], w = r && e.querySelector('i'); if (w) w.style.width = clamp(r.hp / r.maxHp, 0, 1) * 100 + '%'; }); };

/* On the title screen, say who is already in the valley. */
UI.titleFriends = () => { const e = $('tfr'); if (!e) return; const L = Net.list().filter(r => !r.me); e.textContent = L.length ? `In the valley now: ${L.slice(0, 4).map(r => r.name).join(', ')}${L.length > 4 ? ` and ${L.length - 4} more` : ''}` : ''; };
Bus.on('friends', () => { if (G.mode === 'title') UI.titleFriends(); });
