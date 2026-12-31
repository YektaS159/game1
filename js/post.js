'use strict';
/* The post: a mailbox by the farmhouse. Letters come overnight, a few at a time, from whoever has something to say.
   At three hearts a friend sends something small; at seven they teach you something. Real friends can send parcels. */
const postS = () => { const S = G.stats.post || (G.stats.post = {}); for (const k of ['q', 'box', 'old']) if (!Array.isArray(S[k])) S[k] = []; if (!S.sent) S.sent = {}; if (!S.tr) S.tr = {}; return S; };
/* has this friend taught you their trick? The rules ask this wherever a trick changes something */
const knack = k => !!(G.stats && G.stats.post && G.stats.post.tr && G.stats.post.tr[k]);
/* write a letter. Each is only ever written once */
function post(id) { const S = postS(); if (S.sent[id]) return; S.sent[id] = 1; S.q.push(id); }

const TRICK = {
  rosamund: 'Castle orders pay a tenth more', marta: 'One crop in ten grows twice in a night', odo: 'Improving your gear costs a fifth less', isolde: '+5 armour, always', garrick: 'What you eat lasts a quarter longer', anselm: 'You keep all your gold when you fall', bram: 'One more wood from every tree', wren: 'Monsters take longer to notice you',
  tobin: 'Fish bite sooner', hesper: 'Tonics and draughts do half as much again', pip: 'Your horse is 12% faster', aldith: 'The crowd starts every bout fonder of you', crake: 'Crake gives you better odds', merewen: 'Swimming tires you a quarter less', loveday: 'A tenth more for whatever you sell over a counter', perran: 'One crab pot in four comes up with two in it'
};
/* how each of them starts and ends a letter */
const HAND = {
  rosamund: ['To the Hale farm,', 'Rosamund, Reeve of Hearthmoor'], marta: ['Dear @, love,', 'Marta, with muddy hands'], odo: ['', 'Odo'], isolde: ['@.', 'I. Vane, Captain'], garrick: ['@!', 'Garrick, at the Boar'], anselm: ['Dear @,', 'Brother Anselm'], bram: ['Dear @,', 'Bram Cooper, carpenter'], wren: ['', 'W.'], tobin: ['Now then, @,', 'Tobin Reed, on the pier'],
  hesper: ['To whom it may concern, and it ought to,', 'Hesper'], pip: ['DEAR @,', 'Pip, aged 8, and Thunder'], aldith: ['DEAR @,', 'Aldith Crane, Dame'], crake: ['@.', 'N. Crake, in good faith'], merewen: ['Dear @,', 'Merewen, Keeper of the Knell Light'], loveday: ['Sweetheart,', 'Loveday Cobb, Salvage and Curios'], perran: ['To @, ashore,', 'Perran, Tide-reeve'], nan: ['PET,', 'Nan'], osbert: ['', 'O. Pell, Knight']
};
/* three hearts: a little something. Seven: something they know */
const FRIENDLY = {
  rosamund: [['I am told that we are now on friendly terms. I have never been on friendly terms with a farm. Is there anything that one is supposed to do? I have enclosed some tea, which is what I do instead.', [['moontea', 1]]], 'I should like it written down somewhere that I was against giving you the Hale farm. I thought that it wanted somebody sensible. I was quite wrong about what it wanted. From now on the kitchen will pay you a tenth more, and will say that it is for the carriage. Please burn this.'],
  marta: [['You remembered what I like! Nobody remembers. My own sister gives me a spoon every year. I\'ve got eleven spoons. Here, have some of these, they were going spare, and by spare I mean that I grew them for you.', [['strawberry', 4]]], 'I\'m going to teach you Ada\'s trick, because somebody should have it after me. Put your hand flat on the soil and wait. If you feel silly, it\'s too early. If you feel nothing, it\'s too late. If you feel a bit less alone, that\'s the moment. Plant then.'],
  odo: [['You come by most days. You don\'t talk much. It\'s good. Made too many of these.', [['bar_iron', 3]]], 'My father taught me one thing that isn\'t in the metal. You hit it, then you wait, and the waiting is where it gets strong. Folk pay me for the hitting. I\'ve been charging you for the waiting as well. I\'ll stop.'],
  isolde: [['The Watch keeps a list of the people it does not need to worry about. It has been a blank page since I was given it. You are on it now. This comes with no privileges. Enclosed is a privilege.', [['draught', 3]]], 'There is a way of standing that we teach the Watch on the first morning, and nobody ever gets it, because they are all trying to look brave. It is not brave. It is how you stand when you are tired and there is somebody behind you. You do it already. I have only drawn you the diagram, so that you can do it on purpose.'],
  garrick: [['There\'s a stool at the end of the bar with nobody\'s name on it. Well. I asked Bram to put nobody\'s name on it, and he\'s carved NOBODY, so that one\'s gone. But the next one along is yours. Here\'s something to sit down with.', [['ale', 2], ['pie', 1]]], 'I\'m going to tell you the secret of the Sleeping Boar, and you\'re not to tell Bram. Eat slow. That\'s it. That\'s the secret. Everybody comes through my door and eats as if there\'s somebody behind them. Sit down, have it hot, say something nice about it, and it\'ll stay with you half the day.'],
  anselm: [['I pray for everybody in the valley by name. It takes about an hour, and I generally have my tea between the Coopers and the Fenwicks. I have put you in just before the tea, because I find that I concentrate best there.', [['honey', 2], ['bread', 1]]], 'When people wake up on my floor, their purses are a little lighter than they remember, and I have let them believe that it was the goblins. It was the roof. I took it for the roof. The roof is mended now, and I find that I cannot look at it. When you fall, from now on, you will wake with everything that you fell with. I am sorry about the goblins as well.'],
  bram: [['I\'ve made you a shelf! It\'s the best one I\'ve ever done. Then I remembered that you haven\'t got a wall that would hold it, because I built your walls. So I\'ve taken it apart again. Here it is.', [['wood', 30], ['hardwood', 2]]], 'My cousin cuts down a tree and gets a tree. I cut down a tree and get a tree and a bit. The bit\'s the stump. Everybody leaves the stump! Give it a knock on the north side, twist, and say sorry, and it comes up sweet as anything. The sorry\'s just manners.'],
  wren: [['There is a fox who sleeps under your hedge. She was there before you were. I have told her that you are all right. She said nothing, which from her is a great deal. These were ripe.', [['berry', 8]]], 'Walk on the outside of your feet. Breathe out when the wind does. Think of something dull. Animals do not listen for footsteps, they listen for intentions. I have never told this to anybody, because nobody has stood still long enough to be told.'],
  tobin: [['I had a pike on yesterday as long as a door. I said to it, I\'ve a friend who\'d like you. It thought about it. Then it went. So I\'ve no pike for you. I\'ve these, though. They were slower.', [['trout', 3]]], 'I\'ll tell you what I never told Perran. You\'re all of you too polite with a fish. You put the line in and you wait for it to make up its mind. A fish hasn\'t got a mind. It\'s got about a minute. So twitch it. Like that. No, smaller. There.'],
  hesper: [['I have knitted you something. On reflection it was alive, and it has gone. I enclose the second best thing, which is a bottle, and a warning, which is not to drink the label.', [['tonic', 4]]], 'You have been drinking my tonics all wrong, and I have been too polite to say so, and also I forgot. You must say good morning to the cork. It makes a difference of about half. I have no idea why, and neither has the cork.'],
  pip: [['Thunder ate the first letter. This is the second letter. It is shorter because I was cross. You are my friend now, I\'ve decided, and it\'s official, because I\'ve written it down. Thunder has signed it. That\'s not a stain.', [['egg', 2], ['carrot', 2]]], 'This is a secret and it\'s the biggest one I\'ve got. If you tell a horse where you\'re going, he goes faster, because he\'s not worrying. I always tell Thunder. I told yours as well, when you weren\'t looking, and he was SO relieved. You have to say it in his ear. The left one. The right one\'s for sugar.'],
  aldith: [['I am told that one need not shout in a letter. How very restful. I should like you to know that there is a cushion with your name on it in the front row, for the days when you are not the one being hit. Come and sit. I shall try to keep my voice down, and I SHALL FAIL.', [['ham', 2], ['rose', 1]]], 'NINETEEN YEARS BESIDE A TRUMPET, and I learned one thing. The crowd does not look at your sword. It looks at your face. Come out of that gate as if you had just been told something wonderful about every single one of them. They will forgive you four waves of ANYTHING.'],
  crake: [['Somebody has told the whole town that you and I are friends. I should like it known that I was not consulted. I have looked into it, and it appears to be true, and I have had to give eleven people their money back. Kindly find enclosed my share of the blame.', [['gold', 150]]], 'Let me tell you how odds are made. I look at you, I look at the goose, and I write down a number that feeds my children. I have no children. From now on you will get the number that I give my mother. She cleaned me out in the spring.'],
  merewen: [['On still nights I can see your window from the gallery. It is a very small light, but it is a steady one. I say good night to it in the usual way, which is two short and one long. You need not answer. But if you ever did, I should see it.', [['honey', 2], ['tallow', 1]]], 'In for four. Hold for four. Out for six, as if you had all the time there is. I taught it to myself the winter after, because I had once been asked to teach somebody, and I had said that nobody here could. I can now. You should have it. Somebody should have it.'],
  loveday: [['Found this on the tideline and thought of you, so I\'ve not sold it. You want to understand what that cost me, sweetheart. I had a man in here on Tuesday offering good money for anything that I\'d thought of anybody with.', [['amber', 1]]], 'You sell like somebody giving things away. I\'ve watched you. It hurts me here. You want to put it on the counter, sigh, and start to take it back. That\'s all. That\'s the whole trade. Put it down, sigh, and start to take it back. A tenth more by Friday, you\'ll see, and I never wrote this.'],
  perran: [['Your visits average eleven minutes. This is longer than the doctor and shorter than the tide. I have entered you in the book under Regular Occurrences, where you come between the spring tides and my knee.', [['smoked_herring', 2]]], 'You have been setting your pots so that they face the sea. I have watched this for some weeks, and said nothing, as I assumed that it was deliberate. A crab walks sideways. Set the pot sideways. You are welcome.']
};
/* everything else. [who, text, gifts, hello, signature] */
const MAIL = {
  first: ['pip', 'This is the first letter I have ever delivered, and I wrote it myself so that there\'d be one. I do the post now! Thunder does the running and I do the doors. If the flag is up there\'s something in it. If it isn\'t there isn\'t. I put an egg in as well, but it was a bumpy road. Sorry about the egg. This is a carrot.', [['carrot', 1], ['seed_carrot', 6]]],
  dog: ['pip', 'There is a dog and he is not mine. He has followed me for three farms. I told him that I\'m post and he\'s dog and we can\'t be seen together. He has sat down next to your mailbox and he won\'t come on. I think that he\'s finished his round. Sorry. Or congratulations. PS he has no name but he comes if you say anything at all.', [['bone', 1]]],
  death: ['anselm', 'I said a prayer over you. You sat up in the middle of it. I finished anyway, as I was nearly at the good part. Please do not make a habit of it. But the floor is always swept, and you know where it is.', [['tonic', 2]]],
  summer: ['rosamund', 'It is summer. The castle has been informed of this by its own roses. Kindly drink something from time to time, and do not trust the melons, which look finished for days before they are. I shall be indoors.', [['ale', 1], ['seed_melon', 2]]],
  autumn: ['rosamund', 'It is autumn. There will be a great many leaves. They are not the castle\'s leaves. I mention it every year, and every year somebody brings them back.', [['seed_gourd', 2]]],
  winter: ['rosamund', 'It is winter. Nothing will grow, and everybody will ask you about it as if you had done it. I have sent firewood. I counted it myself, and there are four sticks fewer than there were, and I know who it was, and he may keep them.', [['wood', 26], ['gourdsoup', 1]]],
  spring2: ['rosamund', 'It is spring again. You have been here a whole year. When I wrote you the first letter, I had a second one ready beside it, for when you left. I have used the back of it to write this one.', [['seal', 3]]],
  ada: ['anselm', 'All three of Ada Hale\'s lines on the Roll are yours now. She left one thing with the chapel, to go to whoever had the farm, if they turned out all right. I have been putting it off, because when I give it to you she will have finished. It is a kettle. I am told that it should be kept on.', [['kettle', 1]]],
  passed: ['anselm', 'I have had to move your name down one. # has gone past you on the Roll of Honour: %. I did it in the small brush, and as slowly as I could. I thought that you would rather hear it from me.', []],
  /* and what comes for everybody */
  j0: ['', 'we hav yor trowsers. we are not sorry. they are v. good trowsers. do you hav the belt', [], 'DEAR FARM,', 'THE GOBLINS'],
  j1: ['', 'HAVE YOU BEEN SOLD THE WRONG HORSE? If you, or any member of your household, was sold a horse in the last forty years that turned out to be a donkey, you may be owed a horse. Write to Crake and Daughter, the Lists. There is no daughter.', [], 'TO THE OCCUPIER', 'No horse, no fee'],
  j2: ['', 'Is it a chimney? Many people do not know. Bram Cooper will come and look at it, and will tell you honestly whether it is still there. Reasonable rates. No cousins.', [], 'YOUR CHIMNEY MAY BE AT RISK', 'B. Cooper, carpenter'],
  j3: ['', 'You have been CHOSEN! Out of everybody in Hearthmoor who owns a field with a pond in it, you have been chosen. Bring this letter to the Sleeping Boar for one free olive with every twelfth ale.', [['ale', 1]], 'TO THE LUCKY PERSON,', 'G. Stout, proprietor'],
  j4: ['', 'The Hearthmoor Society of Bell-ringers meets on Tuesdays. There are two of us, and it takes three. We know that you know. You have always known. Please come.', [], 'Dear Neighbour,', 'Both of us'],
  j5: ['', 'This is a chain letter. Copy it out nine times and send it to nine friends, or something will happen. Old Hesper did not copy it out, and something happened. She says that it was quite nice.', [], 'DO NOT BREAK THE CHAIN', 'A well-wisher'],
  j6: ['', 'We are the slugs. We have heard about Marta and the twelve. We do not want any trouble. We only want to know if the lettuce was a trap.', [], 'To whom it may concern,', 'The slugs'],
  j7: ['', 'This is the final reminder of the first reminder, which you will not have had, as we have not sent it. Please ignore this. Please do not ignore the next one.', [], 'To the Hale farm,', 'The Castle Accounts'],
  j8: ['', 'you did not rite bak about the belt', [], 'DEAR FARM,', 'THE GOBLINS'],
  j9: ['', 'For sale: one hat, goblin-proof. Tested once. Will swap for a hat.', [], 'NOTICE', 'Apply at the pond'],
  j10: ['', 'I was your scarecrow\'s previous employer, and I should like to say that he is punctual, steady, and never once sat down. He did not leave under a cloud. He left under a crow.', [], 'To the present holder,', 'A reference, as requested'],
  j11: ['', 'we found the belt. it was on us', [['gobtoken', 5]], 'DEAR FARM,', 'THE GOBLINS']
};
const JUNKS = Object.keys(MAIL).filter(k => /^j\d/.test(k)).length;
/* the whole of a letter from its short name */
function letter(id) {
  const [k, a, b, c] = id.split(':'), at = s => s.replace(/@/g, P.name); let who, text, it = [], trick = 0, hi, sign;
  if (k === 'r' && ROLL[a] && ROLL[a].L[b]) { const L = ROLL[a].L[b]; [, , , text, it] = L; who = L[5] || L[0]; } else if (k === 'h' && FRIENDLY[a]) { who = a; if (b === '3') [text, it] = FRIENDLY[a][0]; else { text = FRIENDLY[a][1]; trick = a; } }
  else if (k === 'passed') { who = 'anselm'; text = MAIL.passed[1].replace('#', c || 'Somebody').replace('%', ROLL[a] ? ROLL[a].n.toLowerCase() : 'one of the boards'); } else if (MAIL[k]) [who, text, it, hi, sign] = MAIL[k]; else return null;
  const H = HAND[who] || ['', '']; return { id, who, text: at(text), it, trick, hi: hi ?? at(H[0]).replace(/^DEAR .*/, s => s.toUpperCase()), sign: sign || H[1] };
}
const mailPic = L => L.who && FACES[L.who] ? urlOf('stamp' + L.who, () => faceArt(L.who, NPCS[L.who].look, 0, 0, 0)) : L.who ? rivalPic(L.who) : urlOf('stampx' + (/^j(0|8|11)$/.test(L.id) ? 'g' : ''), () => { const c = mkCanvas(26, 26), g = c.getContext('2d'); g.fillStyle = '#d8c79a'; g.fillRect(0, 0, 26, 26); if (/^j(0|8|11)$/.test(L.id)) { const s = body(LOOKS.goblin, 0, 0, 2); g.fillStyle = '#8c9a5a'; g.fillRect(0, 0, 26, 26); g.drawImage(s, 13 - s.ax, 34 - s.ay); } else g.drawImage(iconSprite(['envelope']), 5, 5); return c; });

const knackH = () => { const T = Object.keys(postS().tr); return T.length ? `<h3>Taught by friends</h3><ul class="knacks">${T.map(k => `<li><img src="${mailPic({ who: k, id: '' })}" alt="" width="36" height="36"><span><b>${esc(NPCS[k].name)}</b>${esc(TRICK[k])}</span></li>`).join('')}</ul>` : ''; };

/* ================= overnight ================= */
function postDay(rep) {
  const S = postS(), d = absDay(), send = id => { S.sent[id] = 1; S.box.push(id); }; if (d >= 2 && !S.sent.first) { S.sent.first = 1; S.q.unshift('first'); } if (G.year === 1 && G.day === 1 && G.season) post(['', 'summer', 'autumn', 'winter'][G.season]); if (G.year === 2 && !G.season && G.day === 1) post('spring2');
  if (d >= 3 && !petOwn('dog')) post('dog');
  /* friends write one at a time, so that every one of them is read */
  for (const h of [3, 7]) { const k = Object.keys(FRIENDLY).find(k => hearts(k) >= h && !S.sent[`h:${k}:${h}`] && (h === 3 || S.sent[`h:${k}:3`])); if (k) { post(`h:${k}:${h}`); break; } }
  while (S.q.length && S.box.length < 3) send(S.q.shift()); if (!S.box.length && d > 3 && (S.jn || 0) < JUNKS && rnd() < .36) { send('j' + (S.jn || 0)); S.jn = (S.jn || 0) + 1; }
  if (S.box.length || Parcels.in.length) rep.note = `${rep.note ? rep.note + ' ' : ''}The flag is up on your mailbox.`;
}
const postUp = () => !!(P && (G.stats.post && G.stats.post.box && G.stats.post.box.length || Parcels.in.length));

/* ================= the mailbox ================= */
const mailArt = up => p => {
  p.cap(0, 0, 0, -15, 1.7, 1.5, R.wood, { d: .7 }); p.ell(0, 0, 4.5, 1.6, R.leafD); p.part(q => { q.rect(-8, -24, 15, 10, (i, j) => i < 1 || i > 13 ? R.wood[i ? 0 : 4] : R.wood[j < 1 ? 4 : j > 8 ? 1 : (i * 3 + j) % 7 === 0 ? 2 : 3]); q.poly([[-10, -24], [-4, -30], [9, -30], [9, -24]], R.tileR, (x, y) => y < -28 ? .9 : .5 - x * .015); });
  p.rect(-5, -21, 9, 2, INK).rect(-5, -21, 9, 1, R.wood[0]); if (up) { p.rect(-4, -24, 7, 4, R.cream[4]).rect(-4, -24, 7, 1, R.white[4]); p.dot(-1, -22, R.red[2]); }
  if (up) { p.rect(8, -35, 1, 13, R.iron[3]); p.part(q => q.rect(9, -35, 6, 4, (i, j) => R.red[j < 1 ? 4 : i > 4 ? 2 : 3])); } else { p.rect(8, -23, 7, 1, R.iron[3]); p.part(q => q.rect(12, -22, 4, 5, (i, j) => R.red[j < 1 ? 3 : 2])); }
};
ICON_ART.envelope = p => { p.part(q => q.rect(-8, -5, 16, 11, (i, j) => R.cream[i < 1 || j < 1 ? 4 : i > 14 || j > 9 ? 2 : 3])); p.line(-7, -4, 0, 1, R.cream[1]).line(6, -4, 0, 1, R.cream[1]); p.part(q => q.ell(0, 1, 2.3, 2.3, R.red)); p.dot(-1, 0, R.red[4]); };
PROP.mailbox = [36, 42, 17, 38, mailArt(0)]; PROP.mailboxup = [36, 42, 17, 38, mailArt(1)];
const envSpr = () => sprite('minienv', 14, 11, 7, 10, p => { p.rect(-6, -9, 12, 8, (i, j) => R.cream[i < 1 || j < 1 ? 4 : 3]); p.line(-5, -8, 0, -4, R.cream[0]).line(4, -8, 0, -4, R.cream[0]); p.rect(-1, -5, 2, 2, R.red[2]); });
function mailOver(g, p, x, y) { if (!postUp()) return; const b = bubbleSpr(), s = envSpr(), yy = Math.round(y - 34 - (reduceMotion ? 0 : Math.abs(Math.sin(G.clock * 2.4)) * 3)); g.drawImage(b, Math.round(x) - b.ax, yy - b.ay); g.drawImage(s, Math.round(x) - s.ax, yy - 8 - s.ay); }
/* both new things stand where nothing grew before. They go in after the wild has been scattered, so that no tree in an old farm moves */
function buildPost(m) {
  const room = (x, y, w, h) => { for (const p of m.props.slice()) if (Math.abs(p.x - x * 16) < w && p.y > y * 16 - h && p.y < y * 16 + 22 && ['tree', 'rock', 'weed', 'bush', 'log', 'mush', 'forage'].includes(p.k)) m.remove(p); };
  room(65.9, 106.7, 14, 14); deco(m, 'mailbox', 65.9, 106.7, { r: 4, act: 'mail', spr: () => propSprite(postUp() ? 'mailboxup' : 'mailbox'), over: mailOver });
  room(112.3, 103.4, 62, 60); deco(m, 'honour', 112.3, 103.4, { box: [-38, -6, 76, 6], act: 'honour', tall: 1 });
}

/* ================= reading ================= */
const giftH = it => it.map(([id, n]) => id === 'gold' ? `<span>${ic(['coin'])}${fmt(n)} gold</span>` : `<span data-tip="it:${id}">${ic(ITEMS[id])}${esc(n > 1 ? many(id, n) : ITEMS[id].name)}</span>`).join('');
const takeStack = s => { const l = giveItem(s.id, s.n, s); if (l > 0) { dropItem(P.x, P.y + 4, Object.assign({}, s, { n: l })); hint('Your bag is full, so it is on the ground.'); } }, takeGift = it => { for (const [id, n] of it) if (id === 'gold') { gold(n); sfx('coin'); } else takeStack({ id, n }); };
UI.mail = (id, fresh) => {
  const S = postS(), L = letter(id); if (!L) { S.box = S.box.filter(q => q !== id); UI.mailbox(); return; } const next = fresh && S.box.length > 1;
  UI.show('letter', `<div class="epistle mail" role="document"><img class="stamp" src="${mailPic(L)}" alt="">${L.hi ? `<h3>${esc(L.hi)}</h3>` : '<h3>&nbsp;</h3>'}<p>${esc(L.text)}</p><p class="sign"><b>${esc(L.sign)}</b></p>${fresh && L.it.length ? `<div class="gift">${giftH(L.it)}</div>` : ''}${L.trick ? `<em>${fresh ? 'You have learned something' : `What ${esc(NPCS[L.trick].name.split(' ').pop())} taught you`}: ${esc(TRICK[L.trick].charAt(0).toLowerCase() + TRICK[L.trick].slice(1))}.</em>` : ''}<div class="row">${fresh ? btnH(L.it.length ? next ? 'Take it, and read the next' : 'Take it' : next ? 'Read the next one' : 'Put it away', 'g go', 'data-k="1"') : btnH('Back to your letters', 'g', 'data-k="0"')}</div></div>`); sfx('open');
  $('modal').querySelector('[data-k]').onclick = () => { if (!fresh) { sfx('ui'); UI.mailbox(1); return; } if (!S.box.includes(id)) return; S.box = S.box.filter(q => q !== id); S.old.push(id); if (S.old.length > 140) S.old.shift(); if (L.trick) { S.tr[L.trick] = 1; recalc(); sfx('level'); } takeGift(L.it); bump('mail'); if (S.box.length) UI.mail(S.box[0], 1); else { UI.modal = 'x'; UI.close(); if (Parcels.in.length) UI.parcel(Parcels.in[0]); } saveGame(); };
};
UI.mailbox = all => {
  const S = postS(); if (!all && S.box.length) { UI.mail(S.box[0], 1); return; } if (!all && Parcels.in.length) { UI.parcel(Parcels.in[0]); return; } const L = S.old.slice().reverse().map(letter).filter(L => L);
  UI.show('shop', ''); UI.redo = null; const M = bookPage(`<h2>Your letters <small>${L.length ? `${L.length} kept` : 'Nothing yet. Pip brings the post in the night'}</small></h2>${Parcels.to().length ? `<div class="row">${btnH('Send a parcel to a friend', 'y', 'data-s="1"')}</div>` : ''}${knackH()}${L.length ? `<h3>Kept in the drawer</h3><div class="wares">${L.map((e, i) => `<button class="ware mailrow" data-l="${i}"><img src="${mailPic(e)}" alt="" width="44" height="44"><div><b>${esc(e.sign)}</b><i>${esc(e.text.slice(0, 74).replace(/\s+\S*$/, ''))}...</i></div></button>`).join('')}</div>` : ''}`);
  for (const b of M.querySelectorAll('[data-l]')) b.onclick = () => UI.mail(L[+b.dataset.l].id); const s = M.querySelector('[data-s]'); if (s) s.onclick = () => { sfx('ui'); UI.wrap(); };
};
ACTS.mail = { label: () => postUp() ? 'Collect the post' : 'Your mailbox', fn: () => { sfx('open'); UI.mailbox(); } };

/* ================= friends who are real people =================
   fame/<account>: how that person's farms stand on the Roll. Everybody reads it, each writes only their own.
   post/<id>: a parcel, addressed to an account. Whoever it is for takes it out before it is given to them.
   Other people write these, so every field is checked before it is used. */
const Parcels = { in: [], half: new Map(), fame: new Map(), sent: 0, to: () => [...Parcels.fame].map(([u, F]) => ({ u, F })).filter(q => q.F.length) };
const okText = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, n);
const okNum = (v, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : 0;
/* a stack that came from outside: a real item, of a kind that can be handed over, in an amount that fits in one place, with nothing on it that our own forge would not put there */
const okItem = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, id) && !['key', 'tool', 'buff'].includes(ITEMS[id].type);
function okStack(q) {
  if (!Array.isArray(q) || !okItem(q[0])) return null; const I = ITEMS[q[0]], gear = I.type === 'weapon' || I.type === 'armor', o = { id: q[0], n: clamp(Math.floor(okNum(q[1], 1, I.stack)) || 1, 1, I.stack) }, ql = Math.floor(okNum(q[2], 0, I.uniq ? 0 : gear || I.aged ? 3 : I.type === 'crop' ? 2 : 0)), up = gear ? Math.floor(okNum(q[3], 0, 5)) : 0; if (ql) o.q = ql; if (up) o.up = up;
  const af = gear && Array.isArray(q[4]) ? AFFIX.filter(a => q[4].includes(a[0])).slice(0, 2).map(a => [a[0], a[1]]) : []; if (af.length) o.aff = af; return o;
}
const packStack = s => [s.id, s.n, s.q || 0, s.up || 0, (s.aff || []).map(a => a[0])];
const BOARDS = Object.keys(ROLL), MOST = { lvl: 99, fish: 400, delve: 999, lists: 999, beasts: 99, friends: 200 };
function readFame(d) { const h = d && d.h; if (!h || typeof h !== 'object') return []; return Object.keys(h).slice(0, 4).map(f => { const q = h[f]; if (!q || typeof q !== 'object') return null; const n = okText(q.n, 14); if (!n) return null; return { f, n, l: okNum(q.l, 1, 60) | 0, k: q.k && typeof q.k === 'object' ? q.k : null, t: okNum(q.t, 0, 1e14), b: BOARDS.map((k, i) => Math.floor(okNum(Array.isArray(q.b) ? q.b[i] : 0, 0, MOST[k] || 1e8))), ti: BOARDS.includes(q.ti) ? q.ti : null }; }).filter(q => q).sort((a, b) => b.t - a.t); }
const farmFace = q => { try { const L = unpackLook(q.k || {}); if (!L.skinR) L.skinR = R.skinA; return bustURL('fr' + JSON.stringify(q.k), L); } catch (e) { return bustURL('frx', NPCS.bram.look); } };
/* friends on one board: the best farm of each person */
const fameFor = k => { const i = BOARDS.indexOf(k), L = []; for (const F of Parcels.fame.values()) { const b = F.slice().sort((x, y) => y.b[i] - x.b[i])[0]; if (b && b.b[i] > 0) L.push({ fr: 1, n: b.n + (b.ti ? ' ' + ROLL[b.ti].ti : ''), v: b.b[i], s: `A friend of yours, level ${b.l}`, pic: farmFace(b) }); } return L; };
const myFame = () => ({ n: P.name, l: P.lvl, k: packLook(P.base), t: Date.now(), b: BOARDS.map(k => Math.round(ROLL[k].now()) || 0), ti: rollS().ti || 0 });
let fameT = 0, fameKey = '', fameBusy = 0; const fameSoon = () => { fameT = Math.min(fameT, 4); };
async function fameSend() {
  if (!Parcels.on || fameBusy || Vault.state === 'shut') return; const me = myFame(), key = JSON.stringify([me.n, me.l, me.b, me.ti, me.k]); if (key === fameKey) return; fameBusy = 1;
  try { const D = Vault.db.doc('fame/' + Vault.uid), h = {}, old = Parcels.mine && Parcels.mine.h || {}; for (const f of Object.keys(old).sort((a, b) => (old[b].t || 0) - (old[a].t || 0)).filter(f => f !== G.fid).slice(0, 3)) h[f] = old[f]; h[G.fid] = me; await D.set({ h }); fameKey = key; } catch (e) { fameT = 600; } fameBusy = 0;
}
/* somebody you know has gone past you: Anselm breaks it gently */
function fameNews() {
  if (G.mode !== 'play' || !P) return; const S = rollS(), O = S.over || (S.over = {}), had = S.seen; S.seen = 1; for (const [u, F] of Parcels.fame) BOARDS.forEach((k, i) => { const q = u.slice(0, 12) + i, b = F.slice().sort((x, y) => y.b[i] - x.b[i])[0], up = b && b.b[i] > ROLL[k].now(); if (up && !O[q]) { O[q] = 1; if (had && ROLL[k].now() > 0) { const P0 = postS(), id = `passed:${k}:${absDay()}:${b.n.replace(/:/g, '')}`; if (!P0.sent['p' + absDay()]) { P0.sent['p' + absDay()] = 1; P0.q.push(id); } } } else if (!up && O[q]) delete O[q]; });
}
async function openPost() {
  await Vault.ready; if (Parcels.on || Vault.state !== 'ok' && Vault.state !== 'full') return; const db = Vault.db, me = Vault.uid; Parcels.on = 1; const quiet = () => { };
  try { db.collection('fame').limit(60).onSnapshot(q => { const M = new Map(); for (const d of q.docs) { if (d.id === me) { Parcels.mine = d.data(); continue; } const F = readFame(d.data()); if (F.length) M.set(d.id, F); } Parcels.fame = M; fameNews(); if (UI.modal === 'honour') UI.honour(); }, quiet); } catch (e) { /* no board to share */ }
  try { db.collection('post').where('to', '==', me).limit(30).onSnapshot(q => { const was = new Set(Parcels.in.map(p => p.id)), L = []; for (const d of q.docs) { const p = d.data(), s = p && okStack(p.it); if (s) L.push({ id: d.id, it: s, n: okText(p.n, 14) || 'A friend', m: okText(p.m, 120), t: okNum(p.t, 0, 1e14) }); } for (const [id, p] of Parcels.half) if (!L.some(e => e.id === id)) L.push(p); L.sort((a, b) => a.t - b.t); Parcels.in = L; if (G.mode === 'play' && L.some(p => !was.has(p.id))) { toast(`From ${L[L.length - 1].n}`, ['envelope'], 'A parcel has come'); sfx('quest'); chat('sys', 'There is a parcel at your mailbox.'); } }, quiet); } catch (e) { /* no parcels */ }
}
Bus.on('vault', () => openPost());
function postTick(dt) { if (!Parcels.on) return; if ((fameT -= dt) <= 0) { fameT = 240; fameSend(); } }

/* ---- opening one ---- */
UI.parcel = p => {
  const s = p.it; UI.redo = null; UI.show('letter', `<div class="epistle mail" role="document"><img class="stamp" src="${urlOf('stampp', () => { const c = mkCanvas(26, 26), g = c.getContext('2d'); g.fillStyle = '#7fa3b8'; g.fillRect(0, 0, 26, 26); g.drawImage(iconSprite(['friends']), 5, 5); return c; })}" alt=""><h3>A parcel from ${esc(p.n)}</h3><p>${p.m ? esc(p.m) : 'There is no note, only a great deal of string.'}</p><div class="gift"><span data-tip="it:${s.id}">${ic(ITEMS[s.id])}${esc(s.n > 1 ? many(s.id, s.n) : itemName(s))}</span></div><p class="foot" id="pcw"></p><div class="row">${btnH('Undo the string', 'g go', 'data-k="1"')}</div></div>`); sfx('open');
  const b = $('modal').querySelector('[data-k]'); b.onclick = async () => { b.disabled = true; const D = Vault.db.doc('post/' + p.id), done = () => { Parcels.half.delete(p.id); Parcels.in = Parcels.in.filter(q => q.id !== p.id); };
    /* taken out of the post first and given second, so it cannot be had twice. When the answer gets lost on the way (half), it is still theirs next time */
    try { if (!Parcels.half.has(p.id) && !(await D.get()).exists) { done(); $('pcw') && ($('pcw').textContent = 'Only string left. You must have opened this one somewhere else.'); return; } Parcels.half.set(p.id, p); await D.delete(); } catch (e) { b.disabled = false; $('pcw') && ($('pcw').textContent = 'The string will not come undone. Try again in a moment.'); return; } done(); takeStack(s); sfx('chest'); saveGame(1); UI.modal = 'x'; UI.close(); if (Parcels.in.length) UI.parcel(Parcels.in[0]); };
};
/* ---- sending one: what is in your hand, to somebody on the Roll ---- */
UI.wrap = () => {
  const L = Parcels.to(), can = s => s && okItem(s.id); let i = can(P.inv[P.hot]) ? P.hot : P.inv.findIndex(can), u = 0; UI.show('shop', '');
  UI.redo = () => {
    const s = P.inv[i], note = $('pnote') ? $('pnote').value : ''; const M = bookPage(`<h2>Send a parcel</h2><p>It is there as soon as you tie the string. They do not have to be playing.</p><h3>To</h3><div class="row to">${L.map((q, j) => `<button class="btn ${j === u ? 'g' : ''}" data-u="${j}"><img src="${farmFace(q.F[0])}" alt="" width="26" height="26">${esc(q.F[0].n)}</button>`).join('')}</div><h3>What goes in <small>${s ? esc((s.n > 1 ? s.n + ' x ' : '') + itemName(s)) : 'nothing yet'}</small></h3><div class="grid">${P.inv.map((s, j) => can(s) ? `<button class="slot ${slotCls(s)}${j === i ? ' sel' : ''}" data-i="${j}" data-tip="inv:${j}">${slotIn(s)}</button>` : '').join('') || 'Nothing that would survive the post.'}</div><h3>A note</h3><input id="pnote" maxlength="120" placeholder="Leave it empty for string only" value="${esc(note)}"><p class="foot" id="pcw"></p><div class="row">${btnH('Tie the string', 'g go' + (s ? '' : ' off'), 'data-k="1"')}${btnH('Back', '', 'data-x="1"')}</div>`);
    for (const b of M.querySelectorAll('[data-u]')) b.onclick = () => { u = +b.dataset.u; sfx('ui'); UI.redo(); }; for (const b of M.querySelectorAll('.slot[data-i]')) b.onclick = () => { i = +b.dataset.i; sfx('ui'); UI.redo(); }; M.querySelector('[data-x]').onclick = () => { sfx('ui'); UI.mailbox(1); };
    M.querySelector('[data-k]').onclick = async e => {
      const s = P.inv[i], b = e.currentTarget; if (!s || !can(s) || b.disabled) return; if (Date.now() - Parcels.sent < 4000) { $('pcw').textContent = 'Pip has only just gone. Give him a moment to come back.'; return; } b.disabled = true; const m = okText($('pnote').value, 120); P.inv[i] = null; recalc(); Bus.emit('inv');
      try { await Vault.db.collection('post').add({ to: L[u].u, n: okText(P.name, 14), it: packStack(s), m, t: Date.now() }); Parcels.sent = Date.now(); saveGame(1); sfx('chest'); UI.modal = 'x'; UI.close(); toast(L[u].F[0].n, ['envelope'], 'Your parcel is on its way to'); }
      catch (x) { takeStack(s); b.disabled = false; if ($('pcw')) $('pcw').textContent = 'The post is not running just now. Your things are back in your bag.'; }
    };
  }; UI.redo();
};
