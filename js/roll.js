'use strict';
/* The Roll of Honour: nine boards in the square, each with names to get past and your friends in between them.
   Going past somebody brings a letter from them the next morning. Going past everybody earns a title; one title is worn at a time, and each has a small kindness in it. */
const rollS = () => { const S = G.stats.roll || (G.stats.roll = {}); if (!S.b) S.b = {}; return S; };
/* is this the title being worn? The rules ask this wherever a title changes something */
const styled = k => !!(G.stats && G.stats.roll && G.stats.roll.ti === k);

/* ================= how long is a fish ================= */
const FISHCM = { minnow: [4, 9], perch: [15, 35], trout: [25, 60], pike: [50, 110], herring: [18, 34], mackerel: [25, 48], sturgeon: [90, 190], eel: [40, 95], ghostfish: [30, 66], goldcarp: [40, 80] };
const fishCm = id => { const [a, b] = FISHCM[id] || [10, 30], u = Math.pow(rnd(), 1.5 - Math.min(.7, P.sk.fishing.l * .02)); return Math.round(a + (b - a) * u); };
/* off the hook and into the bag, by way of the tape measure */
function landFish(I) {
  const cm = fishCm(I.id), S = G.stats, all = S.fishes || (S.fishes = {}), first = !all[I.id], best = cm > (all[I.id] || 0), top = cm > (S.big ? S.big.cm : 0); if (best) all[I.id] = cm; if (top) S.big = { id: I.id, cm };
  if (giveItem(I.id, 1, { quiet: 1 })) { dropItem(P.x, P.y, { id: I.id, n: 1 }); hint('Your bag is full.'); }
  toast(`${I.name}, ${cm} cm`, I, first ? 'Your first of these' : top ? 'The longest you have ever caught' : best ? 'Your longest of these' : null); if (top && !first || best && !first) later(.25, () => sfx('quest')); return cm;
}

/* ================= the boards =================
   each line: who, what they managed, what the board says about them, their letter, what is in it, who wrote it if they did not */
const ROLL = {
  lvl: { n: 'Standing', d: 'Levels, counted by Brother Anselm on his fingers and then on somebody else\'s', ic: ['medal'], now: () => P.lvl, f: v => 'level ' + v, ti: 'the Renowned', pk: '6% more experience, from everything', L: [
    ['pip', 3, 'Counts his birthdays', 'You\'re higher than me on the Roll, and I\'m level 3, and I\'m only EIGHT, so really that\'s a draw. I\'ve decided not to be cross. Here are two carrots. They were Thunder\'s, but I explained it to him and he only bit me a bit.', [['carrot', 2]]],
    ['garrick', 8, 'Mostly in the arms', 'So you\'ve gone past me on the Roll! My name\'s been up there since the business with the boar, which gets bigger every winter. Come in and tell me how you did it. Slowly. I\'ll be using parts of it.', [['roast', 3]]],
    ['wren', 15, 'Would rather not be on a board', 'You used to walk through the wood like a dropped tray. Last week you went past my hide and I only heard you the once. I looked at the Roll. It is right. I have left you something for your pack.', [['tonic', 5]]],
    ['isolde', 23, 'Has two good knees left, one of them hers', 'Twenty-three. It took me fourteen years, two knees and a horse. It took you a good deal less. I am not angry. I have sharpened four things this morning that did not need it, and I am not angry. This was for my own mail. Use it.', [['bar_moon', 3]]],
    ['ada', 30, 'Farmed by day', 'There was one name left above yours, and I moved it down myself this morning, with the good brush. Ada Hale. She farmed your land for thirty years and did her own fighting, because in those days there was nobody to ask. She was not tall. People remember her as tall.', [['ring_gold', 1]], 'anselm']] },
  kills: { n: 'Monsters', d: 'Seen off, by any means. Slugs are at the discretion of the board', ic: ['fang'], now: () => G.stats.kills, f: v => fmt(v), ti: 'the Terrible', pk: '5% more damage', L: [
    ['marta', 12, 'Slugs', 'You\'ve gone past me on the monsters! I only ever did for slugs, love, and I apologised to every one. You be careful out there. I\'ve put in something for the soil. What you do with the slime is between you and the slime.', [['speedfert', 6]]],
    ['pip', 60, 'Says that wasps count', 'You\'ve beaten my number, and mine was SIXTY, and that was mostly wasps. Isolde says wasps don\'t count. Isolde has never been chased into a pond. I\'m giving you my second best stick.', [['hardwood', 3]]],
    ['isolde', 300, 'Does not count wasps', 'Past three hundred. The Watch has been told to salute you. Half of them will do it sarcastically. I shall find out which half.', [['draught', 5]]],
    ['goose', 900, 'Kept her own tally, in crumbs', 'You have passed the Goose. I told her, as gently as I could, from the far side of the door. There was a long silence, and then something came through the letterbox. I believe that it is for you. I believe that it is a truce.', [['goldegg', 1]], 'anselm']] },
  harvest: { n: 'Harvest', d: 'Crops brought in by hand', ic: ['crop', 'turnip'], now: () => G.stats.harvest, f: v => fmt(v), ti: 'of the Green Hand', pk: 'one harvest in twelve comes up double', L: [
    ['rosamund', 4, 'One turnip, on four occasions', 'It has come to my attention that you have now grown more than I have. I grew one turnip, on four occasions. It was the same turnip. I was very busy. Enclosed, with the castle\'s compliments, are some seeds that I was never brave enough to plant.', [['seed_strawberry', 6]]],
    ['garrick', 60, 'Hops. Only hops', 'You\'ve grown more than me now! I only ever did hops, and only because I know where they end up. If you\'ve any going spare, I know where they could end up. Here, drink this while you think about it.', [['wine_hops', 2]]],
    ['marta', 350, 'And one enormous marrow', 'You\'ve passed me, and do you know, I cried, but in a good way, into the leeks. They liked it. I\'d have said nobody could do it on that old ground except Ada. You sing to yours, don\'t you? I knew it.', [['sprinkler2', 1]]],
    ['ada', 900, 'And one row by the gate that she never picked', 'I looked in the old parish book. Ada Hale, nine hundred and something, and then the ink runs out. I learned everything from her, and she learned it from being stubborn. She used to grow one row by the gate that she never picked. "That\'s for my brother," she said. "He\'s late." You\'ve gone past her now. She\'d have pretended not to look.', [['seed_moonpetal', 10]], 'marta']] },
  fish: { n: 'The Longest Fish', d: 'From the nose to the end of the argument', ic: ['fish', 'blue'], now: () => G.stats.big ? G.stats.big.cm : 0, f: v => v + ' cm', ti: 'the Angler', pk: 'a longer bar to keep the fish in', L: [
    ['pip', 9, 'A boot, measured at the toe', 'MY BOOT WAS NINE CENTIMETRES and it was a very small boot. All right. You win fish. These are from my bucket. They have names, but I\'ve written them down.', [['minnow', 3]]],
    ['merewen', 44, 'It came in at the window', 'I keep the light on the Isle of Knell, and I have your name here on a wet piece of paper. Forty-four was a conger that came in at the window during prayers. I did not so much catch it as lose an argument with it. Yours is longer. I have sent you a lamp, which is what we do here instead of clapping.', [['shiplamp', 1]]],
    ['perran', 71, 'At low water, slack water and high water', 'Seventy-one. I measured mine at low water, at slack water, and again at high water, by which time it had gone off. Your figure has been entered. Kindly continue to wet your tape before measuring.', [['smoked_herring', 4]]],
    ['tobin', 118, 'He says 140', 'Now, mine was a hundred and eighteen on the day. But it was a cold day, and a fish draws in with the cold, so call it a hundred and forty. Then there\'s the bit I couldn\'t see. Any road, Anselm says yours is longer, and he\'s a monk, so there\'s no arguing. You\'d better have this. I was saving it for whoever beat me, and I was hoping it\'d be nobody.', [['pearl', 1]]]] },
  delve: { n: 'The Old Delve', d: 'The lowest floor stood on, and walked away from', ic: ['held', { type: 'pick', m: 'iron' }], now: () => G.maxFloor, f: v => 'floor ' + v, ti: 'the Deep', pk: 'one vein in six gives twice', L: [
    ['bram', 2, 'Went back for a nail', 'You\'ve gone further down the Delve than me! I only went in for a nail I\'d dropped. I found it on the second floor, and I also found out what else was on the second floor. I\'ve put in some iron. There\'s about four hundred nails in that, if you\'re patient.', [['bar_iron', 2]]],
    ['odo', 12, 'Went back for his hammer', 'Twelve. Went back for my hammer. Didn\'t find it. If you find it, it\'s mine.', [['bomb', 3]]],
    ['hesper', 22, 'By mistake', 'I got to the twenty-second floor by mistake. I was aiming for the cellar. The things down there were perfectly civil until I asked them to carry something. Take these. They are for when you are further down than you meant to be, which I can see from here is a habit.', [['draught', 4], ['moontea', 1]]],
    ['ada', 40, 'Was looking for something', 'Ada Hale asked my father how far down the Delve goes, and if it goes west, under the sea. He said nothing goes that far. She went down every winter for eleven years to see. You\'ve been further than her now, and you\'d have said if there was a way through. So. He was right. I wish he hadn\'t been. This was hers. She left it here to be mended, and it was never the lamp that was broken.', [['adalamp', 1]], 'odo']] },
  lists: { n: 'The Lists', d: 'Waves cleared in one go, in front of witnesses', ic: ['laurel'], now: () => boutBest(), f: v => 'wave ' + v, ti: 'the Champion', pk: '6% more critical hits', L: [
    ['garrick', 2, 'Was selling pies at the time', 'I was never IN the Lists, you understand. I was selling pies, and I was standing where somebody needed to be. Two waves! They still talk about it. I still talk about it. You\'ve gone past me now, so eat something.', [['pie', 2]]],
    ['aldith', 6, 'In a skirt, with a ladle', 'Six waves, in my day, in a skirt, with a LADLE. They have stopped believing me about the ladle. You have passed me, so now you will have to be the one that they don\'t believe. IT IS A GREAT HONOUR!', [['laurel', 4]]],
    ['nan', 11, 'And did the catering', 'WELL DONE. I laughed so hard when they told me that I broke a bench. I\'ll have another go at you whenever you like, pet. Bring a bench. Love, Nan.', [['ham', 4]]],
    ['goose', 16, 'Undefeated, and unpaid', 'I have had to give back a great deal of money on account of you. I had the Goose at nine to one, for ever. I enclose a very small part of my feelings.', [['gold', 1000]], 'crake']] },
  purse: { n: 'The Purse', d: 'Gold earned, whatever became of it afterwards', ic: ['coin'], now: () => G.stats.earned, f: v => fmt(v) + ' gold', ti: 'the Well-to-do', pk: 'shops take 6% less from you', L: [
    ['pip', 12, 'And a button', 'I had twelve gold and a button. You\'ve got more now. I\'m not sad. I\'ve still got the button. Do you want to see the button? You can\'t have it. You can SEE it.', [['berry', 5]]],
    ['bram', 2500, 'In a good year', 'Two and a half thousand, that was my best year, and then I paid for the wood. Do you know what wood costs? I do. I sell it to myself, and I still can\'t afford it. Have some on me, before I change my mind.', [['hardwood', 8]]],
    ['garrick', 12000, 'Mostly in very small coins', 'I\'ve counted mine and I\'ve counted yours, and I\'m afraid it\'s true. The drinks are not on me. But this one is.', [['wine_melon', 1], ['ale', 2]]],
    ['loveday', 60000, 'All of it honestly found', 'Sixty thousand, and every penny of it honestly found. And now there\'s you. I\'m not jealous, sweetheart. I\'m just going to stand here and look at your coat for a while. Here\'s a little something. It isn\'t stolen. Look me in the eye. It is NOT stolen.', [['ruby', 1], ['sapphire', 1], ['amber', 1]]]] },
  beasts: { n: 'Great Beasts', d: 'Different ones. The same one twice is only bad luck', ic: ['skull'], now: () => Object.keys(G.stats.bosses).filter(k => MOBS[k] && !MOBS[k].lists).length, f: v => v, ti: 'the Unimpressed', pk: '8% more damage to great beasts', L: [
    ['anselm', 1, 'It was in the vestry', 'I did defeat one, in a manner of speaking. It was in the vestry. I read to it from the second book of Tobias until it left. You have now seen off more, with considerably less reading. I have lit a candle for you, and a small one for them.', [['honey', 3]]],
    ['isolde', 3, 'And half of another', 'You have done more than three. The Watch has never had anyone do more than three. We had a man who did one and a half, and he wasn\'t himself afterwards, and neither was the half. Eat this. That\'s an order, as far as I can give you one, which I looked up, and I can\'t.', [['roast', 5]]],
    ['osbert', 5, 'Has never been asked for details', 'Sir Osbert Pell presents his compliments. Three of my five were boars. One was a large hedge, at dusk. I have told nobody else this in thirty years, and I find that I feel a good deal lighter. Do spend these. They never suited me.', [['laurel', 8]]],
    ['hollow', 8, 'The name has worn away', 'I have found out who held the top of this list. He was a knight, and he had seen off eight, and he was on his way here for the ninth when he was late. You have met him. His name was Sir Hollis Lowe. It had worn down a good deal by the time you heard it. I have written yours above his, and his as well, properly, with the whole of it.', [['bar_ember', 2]], 'anselm']] },
  friends: { n: 'Friends', d: 'Hearts, added up over everybody in the valley', ic: ['heart'], now: () => Object.keys(NPCS).reduce((a, k) => a + Math.min(10, hearts(k)), 0), f: v => v + (v === 1 ? ' heart' : ' hearts'), ti: 'the Beloved', pk: 'a gift is worth a third more', L: [
    ['odo', 2, 'One is a horse', 'Two. One\'s a horse. You\'ve more than two. Don\'t make a thing of it. There\'s a flower in with this. It\'s iron. It won\'t die. That\'s all.', [['ironrose', 1]]],
    ['loveday', 14, 'And they all owe her money', 'Fourteen friends, I always say, and they all owe me money. You\'ve got more than that, and none of them owe you a thing. It\'s a strange way to go about it, but I\'ll admit that it looks restful.', [['seaglass', 4]]],
    ['garrick', 40, 'He had said "everybody"', 'I always said that I was friends with everybody. Anselm says that\'s not a number. So we counted, and it came to forty hearts, and you have got more, and two of them used to be mine. Come by. There\'s a chair with your name on it. Bram did the carving. It says "Yuor".', [['stew', 3]]],
    ['marta', 70, 'She would have said fewer', 'Seventy! I thought I had the most, and I don\'t mind one bit, because one of yours is me. When you came here you had a letter, a hoe and no idea. Look at you. I\'ve gone and set myself off again. Everybody has done a square. Odo\'s is iron.', [['cape_patch', 1]]]] }
};
/* people on the boards who are not standing about in town */
const RIVALS = {
  ada: { name: 'Ada Hale', look: { skinR: R.skinB, hair: 'bun', hairR: R.grey, top: 'dress', topR: R.navy, apron: 1 } }, goose: { name: 'The Goose', beast: ['petgoose'] },
  nan: { name: 'Big Nan Trotter', look: LOOKS.nan }, osbert: { name: 'Sir Osbert Pell', look: LOOKS.osbert }, hollow: { name: 'A knight', look: LOOKS.sirhollow, after: 'Sir Hollis Lowe', since: 'He was late. He came anyway' }
};
const rivalName = (w, past) => RIVALS[w] ? past && RIVALS[w].after || RIVALS[w].name : NPCS[w].name;
/* how many names on this board are behind you */
const rungs = k => { const v = ROLL[k].now(); return ROLL[k].L.filter(l => v > l[1]).length; };
const rollFull = k => (rollS().b[k] || 0) >= ROLL[k].L.length;
const titleOf = k => ROLL[k] ? ROLL[k].ti : '';
const myTitle = () => titleOf(G.stats.roll && G.stats.roll.ti);
const nameInFull = () => P.name + (myTitle() ? ' ' + myTitle() : '');

/* ================= things that come in the post ================= */
item('adalamp', { name: 'Ada\'s Lantern', type: 'armor', slot: 'ring', stack: 1, val: 1400, hp: 25, candle: 1, ic: ['adalamp'], desc: '+25 health, and a light that goes where you go. Hang it on your belt. It has never once blown out.' });
item('cape_patch', { name: 'The Patchwork', type: 'armor', slot: 'cape', stack: 1, val: 1600, def: 5, hp: 40, lvl: 6, ic: ['cape', 'patch'], look: { capeR: 'patch' }, desc: '+40 health. Everybody has done a square. Odo\'s is iron.' });
item('ironrose', { name: 'Iron Rose', type: 'place', place: 'ironrose', stack: 1, val: 160, ic: ['prop', ['ironrose', .9]], desc: 'It won\'t die. That\'s all.' });
item('kettle', { name: 'Ada\'s Kettle', type: 'place', place: 'kettle', stack: 1, val: 0, ic: ['prop', ['kettle', .6]], desc: 'Stand it somewhere on your land. It is always just off the boil.' });
item('kettletea', { name: 'A Cup of Tea', type: 'buff', cheer: 1, val: 0, ic: ['cup'], buff: { hp: 40, regen: 1.5, atk: .08, t: 600 }, desc: 'It is just off the boil. It always is.' });
ICON_ART.medal = p => { p.part(q => { q.poly([[-7, -10], [-1, -10], [2, 0], [-2, 1]], R.red, .62); q.poly([[1, -10], [7, -10], [2, 1], [-2, 0]], R.blue, .62); }); p.part(q => q.ell(0, 3, 6, 6, R.gold)); p.ell(0, 3, 4.2, 4.2, R.gold, { b: -.14 }); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; p.line(0, 3, Math.cos(a) * 3, 3 + Math.sin(a) * 3, R.gold[4]); } };
ICON_ART.skull = p => { for (const s of [-1, 1]) p.part(q => q.poly([[s * 3, -5], [s * 9, -5], [s * 10, -11], [s * 6, -8], [s * 3, -9]], R.bone, (x) => .5 - s * x * .012)); p.part(q => { q.ell(0, -2, 6.4, 6, R.bone); q.rect(-4, 2, 8, 5, (i, j) => R.bone[i % 2 ? 1 : j > 3 ? 2 : 3]); }); p.rect(-4, -3, 3, 4, INK).rect(2, -3, 3, 4, INK); p.dot(-3, -2, R.red[3]).dot(3, -2, R.red[3]); p.rect(0, 1, 1, 2, R.bone[0]); };
ICON_ART.adalamp = p => { p.part(q => q.ell(0, -7, 4, 3.4, [INK])); p.ell(0, -7, 2.4, 2, [R.wood[2]]); p.part(q => { q.rect(-5, -5, 10, 2, (i) => R.gold[i < 3 ? 4 : i > 7 ? 1 : 2]); q.rect(-4, -3, 8, 9, (i, j) => i < 1 || i > 6 ? R.gold[i < 1 ? 3 : 1] : R.fire[clamp(5 - Math.floor(Math.hypot(i - 3.5, j - 5) / 1.6), 1, 5)]); q.rect(-5, 6, 10, 2, (i) => R.gold[i < 3 ? 3 : i > 7 ? 0 : 2]); }); p.rect(-1, 0, 2, 4, R.cream[4]); };
ICON_ART.cup = p => { p.part(q => { q.poly([[-6, -2], [5, -2], [4, 6], [-5, 6]], R.cream, (x) => .86 - (x + 6) * .05); }); p.part(q => q.ell(6, 1, 3, 3, R.cream, { clip: (x) => x > -1 })); p.ell(6, 1, 1.3, 1.4, [INK]); p.ell(-.5, -2, 5, 1.6, R.orange, { b: -.1 }); for (const x of [-3, 1]) p.line(x, -5, x + 1, -7, R.white[4]).line(x + 1, -7, x, -9, R.white[3]); };
PROP.ironrose = [18, 30, 9, 26, p => { p.cap(0, 0, 1, -15, 1, .8, R.iron); p.poly([[1, -6], [6, -10], [3, -5]], R.iron, .8); p.poly([[0, -9], [-5, -12], [-2, -7]], R.iron, .6); p.part(q => { q.ell(1, -18, 4.6, 4.2, R.iron); q.ell(1, -19.6, 3, 2.4, R.steel); }); p.dot(1, -20, R.iron[0]).dot(2, -19, R.iron[0]).dot(0, -19, R.iron[0]).dot(-2, -18, R.white[4]); p.ell(0, 0, 4, 1.4, R.leafD); }];
PROP.kettle = [36, 46, 18, 40, p => {
  for (const [x, y] of [[-9, 0], [9, 0], [0, 2]]) p.cap(0, -31, x, y, 1.1, 1.3, R.iron, { d: .7 }); p.line(0, -30, 0, -24, R.iron[1]);
  for (const [x, y] of [[-4, 0], [0, 1], [4, 0]]) p.ell(x, y - 1, 2.6, 1.8, R.ember, { b: .1 }); p.ell(0, -4, 3, 3.4, R.fire, { b: .15 }); p.ell(1, -5, 1.4, 2.2, [R.yellow[4]]);
  p.part(q => { q.ell(0, -13, 8, 6.6, R.copper); q.poly([[6, -15], [13, -20], [14, -18], [8, -11]], R.copper, .7); }); p.ell(0, -18.6, 5, 1.8, R.copper, { b: .15 }); p.part(q => q.ell(0, -20.4, 1.5, 1.4, R.darkwood)); p.part(q => { q.cap(-6, -18, -4, -24, 1, 1, R.darkwood); q.cap(-4, -24, 4, -24, 1, 1, R.darkwood); q.cap(4, -24, 6, -18, 1, 1, R.darkwood); }); p.dot(-4, -16, R.white[4]).dot(-5, -15, R.white[4]);
}];
/* nine boards on one frame, in good oak, with a bench worn into the grass in front by people comparing */
PROP.honour = [86, 74, 43, 68, p => {
  for (const x of [-35, 32]) { p.rect(x, -52, 4, 52, (i) => R.wood[i < 1 ? 4 : i > 2 ? 0 : 2]); p.ell(x + 2, -1, 5, 1.8, R.leafD); }
  p.part(q => q.rect(-38, -51, 76, 38, (i, j) => { const e = Math.min(i, j, 75 - i, 37 - j); return e < 1 ? R.gold[i < 1 || j < 1 ? 4 : 1] : e < 2 ? R.gold[i < 2 || j < 2 ? 3 : 2] : e < 3 ? R.darkwood[0] : R.darkwood[(j + (hash2(i >> 3, j >> 2) > .5 ? 1 : 0)) % 6 === 0 ? 0 : hash2(i >> 2, j) > .72 ? 2 : 1]; }));
  for (let c = 0; c < 3; c++) { const x = -34 + c * 23; p.rect(x + 5, -47, 12, 2, R.gold[4]); for (let r = 0; r < 5; r++) { const w = 8 + Math.floor(hash2(c, r, 5) * 6), y = -42 + r * 5; p.rect(x + 1, y, w, 1, R.gold[r ? 3 : 4]); p.rect(x + 1 + (w >> 1), y + 1, w >> 2, 1, R.gold[2]); p.rect(x + 18, y, 2, 1, R.gold[3]); } if (c) p.rect(x - 2, -47, 1, 30, R.gold[1]); }
  roof(p, -43, 43, -50, -60, R.tileB, '', 5); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = .5 + i * .5; p.ell(s * Math.sin(a) * 6, -57 + Math.cos(a) * 5, 1.7, 1.2, R.leaf, { rot: s * a, b: .1 }); } p.part(q => q.ell(0, -57, 3, 3, R.gold));
}];
PLACED.ironrose = () => ({ spr: () => propSprite('ironrose'), r: 3 });
PLACED.kettle = () => ({ spr: () => propSprite('kettle'), r: 6, act: 'kettle', light: [0, -6, 44, 'fire'] });
ACTS.kettle = { label: () => rollS().tea === absDay() ? 'Ada\'s kettle' : 'Have a cup of tea', fn: () => {
  const S = rollS(); if (S.tea === absDay()) { hint(rnd.pick(['You have had your cup today. It will still be hot tomorrow.', 'It is just off the boil. It always is.', 'It hums a little. It only has the one note.'])); return; } S.tea = absDay(); sfx('splash'); later(.3, () => sfx('eat'));
  P.buffs = P.buffs.filter(b => b.id !== 'kettletea'); P.buffs.push({ id: 'kettletea', d: ITEMS.kettletea.buff, t: 600, max: 600 }); P.en = P.maxEn; recalc(); P.hp = P.maxHp; burst(P.x, P.y, 16, 'heal', 10, 40, { grav: -30, up: 20 });
  if (P.done.mass) { if (!S.two) { S.two = 1; hint('You put out two cups, without thinking about it.'); later(5, () => hint('When you look round, one of them is empty.')); } else hint('Two cups. One is always empty by the time you look round.'); } else hint('It is just off the boil. It always is.');
} };

/* ================= going past people ================= */
function rollPass(k, i, quiet) {
  const B = ROLL[k], [w, v] = B.L[i]; post(`r:${k}:${i}`); if (quiet) return; bump('pass'); const n = rivalName(w); toast(n, B.ic, `You have gone past them: ${B.n.toLowerCase()}`); sfx('quest'); chat('sys', `The Roll of Honour, ${B.n.toLowerCase()}: you are past ${n}, who managed ${B.f(v)}.`);
}
function rollTick(dt) {
  if ((G.rollT = (G.rollT || 0) - dt) > 0) return; G.rollT = 1.1; if (P.dead || G.bout && G.bout.stage !== 'over' || G.boss) return; const S = rollS(), old = !S.on && (G.played > 900 || absDay() > 3); let many = 0;
  for (const k in ROLL) {
    const n = rungs(k), was = S.b[k] || 0; if (n <= was) continue; S.b[k] = n; const all = n === ROLL[k].L.length; for (let i = was; i < n; i++) { rollPass(k, i, old); many++; }
    if (all) { const own = !S.ti; if (own) { S.ti = k; recalc(); Net.me && Net.me(); } if (!old) later(1.6, () => { bannerText(`${P.name} ${ROLL[k].ti}`, 'A new title'); sfx('level'); ring(P.x, P.y, 6, 60, .8, '#ffd84a', 3); burst(P.x, P.y, 20, 'gold', 30, 90, { up: 130 }); }); }
  }
  if (!S.on) { S.on = 1; if (many) { toast('The Roll of Honour', ['medal'], 'Your name is up in the square'); saveGame(); } } if (many && !old) saveGame(1);
  const ada = Object.keys(ROLL).filter(k => ROLL[k].L.some((l, i) => l[0] === 'ada' && i < (S.b[k] || 0))).length; if (ada === 3 && !S.ada) { S.ada = 1; post('ada'); }
}

/* ================= the board itself ================= */
const bustURL = (key, look, icon) => urlOf('bust' + key, () => { const c = mkCanvas(26, 26), g = c.getContext('2d'); g.fillStyle = '#3f5a4a'; g.fillRect(0, 0, 26, 26); g.fillStyle = '#527258'; g.beginPath(); g.arc(13, 12, 11, 0, 7); g.fill(); if (icon) { const s = iconSprite(icon); g.drawImage(s, 5, 6); } else { const s = body(look, 0, 0, 2); g.drawImage(s, 13 - s.ax, 36 - s.ay); } return c; });
const rivalPic = w => RIVALS[w] ? bustURL(w, RIVALS[w].look, RIVALS[w].beast) : bustURL(w, NPCS[w].look);
/* everybody on one board, best first. Somebody level with you is still above you */
function rollList(k) {
  const B = ROLL[k], n = rollS().b[k] || 0, L = B.L.map(([w, v, s], i) => ({ n: rivalName(w, i < n), v, s: i < n && RIVALS[w] && RIVALS[w].since || s, pic: rivalPic(w) })); L.push({ me: 1, n: nameInFull(), v: B.now(), s: '', pic: bustURL('me' + JSON.stringify(packLook(P.base)) + P.lookKey, P.look) });
  for (const h of fameFor(k)) L.push(h); return L.sort((a, b) => b.v - a.v || (a.me || 0) - (b.me || 0));
}
UI.honour = k => {
  k = UI.honK = k || UI.honK || Object.keys(ROLL).find(k => rungs(k) && !rollFull(k)) || 'lvl'; const B = ROLL[k], S = rollS(), L = rollList(k), v = B.now(), nx = B.L.find(l => v <= l[1]), done = rollFull(k), at = $('honl') && UI.modal === 'honour' ? $('honn').scrollTop : 0;
  UI.show('honour', `<div class="hon"><button class="x" aria-label="Close">×</button><h2>The Roll of Honour</h2><nav id="honn">${Object.keys(ROLL).map(b => `<button data-b="${b}" class="${b === k ? 'on' : ''}">${ic(ROLL[b].ic)}<span>${ROLL[b].n}</span><u>${ROLL[b].L.map((_, i) => `<i class="${i < (S.b[b] || 0) ? 'on' : ''}"></i>`).join('')}</u></button>`).join('')}</nav><section id="honl"><p>${esc(B.d)}.</p><ol>${L.map((e, i) => `<li class="${e.me ? 'me' : e.fr ? 'fr' : ''}"><em>${i + 1}</em><img src="${e.pic}" alt="" width="40" height="40"><div><b>${esc(e.n)}</b>${e.me ? `<i>${nx ? `Next above you: ${esc(rivalName(nx[0]))}` : 'Nobody in the valley has done better'}</i>` : e.s ? `<i>${esc(e.s)}</i>` : ''}</div><strong>${e.me && !e.v ? 'nothing yet' : B.f(e.v)}</strong></li>`).join('')}</ol>
    <footer>${done ? `<p>You may be called <b>${esc(P.name)} ${B.ti}</b>: ${B.pk}.</p>${styled(k) ? btnH('You wear this title', 'off', 'disabled') : btnH('Wear this title', 'g', 'data-t="1"')}` : `<p>Go past every name here and you will be called <b>${esc(P.name)} ${B.ti}</b>: ${B.pk}.</p>`}</footer></section></div>`);
  $('honn').scrollTop = at; const M = $('modal'); M.querySelector('.x').onclick = UI.close; for (const b of M.querySelectorAll('[data-b]')) b.onclick = () => { sfx('ui'); UI.honour(b.dataset.b); };
  const t = M.querySelector('[data-t]'); if (t) t.onclick = () => { S.ti = k; recalc(); sfx('level'); Bus.emit('look'); fameSoon(); UI.honour(k); hint(`You are ${P.name} ${B.ti}.`); };
};
ACTS.honour = { label: () => 'Read the Roll of Honour', fn: () => { sfx('open'); UI.honour(); } };

/* what people say to somebody with a title */
const TITLED = {
  lvl: 'You\'re the one at the top of the board! I thought you\'d be taller. No, it\'s nice. It gives the rest of us hope.', kills: 'They call you the Terrible now. You did hold the door for me on Tuesday, though.', harvest: 'Is it true that you talk to them? The vegetables, I mean. What do they say?', fish: 'How long was it really? You can tell me. I won\'t tell Tobin.', delve: 'You have dust in your ears. It suits you. It\'s very deep dust.',
  lists: 'I had two gold on you! I lost it. But I did have it ON you.', purse: 'New coat, is it? Everything about you is new. You even walk new.', beasts: 'There was a spider in my kitchen, and I thought of you, and I was unimpressed at it. It left.', friends: 'Everybody asks me how you are. It\'s a bit much, actually. I\'ve started saying that you\'re very well.'
};
{ const talk1 = UI.talk; UI.talk = (k, text, mood) => { const t = G.stats.roll && G.stats.roll.ti; if (!text && t && P.met && P.met[k] && !Object.keys(P.quests).some(q => QUESTS[q].by === k && questReady(q)) && rnd() < .12) text = TITLED[t]; talk1(k, text, mood); }; }

QUESTS.honours = { name: 'Not on the Roll', by: 'anselm', lvl: 2, goal: [['do', 'pass', 1, 'Go past one name on the Roll of Honour']], text: 'I have been through the Roll of Honour, on the big board below the castle, and your name is not on it. I went through it twice, in case I had been careless. It is quite a low bar in places. There is a turnip. Would you do something, please? Almost anything. I have the brush ready.', done: 'There! I have written you in. I had to sit down in the middle, because it is rather a small gap and I have large handwriting. If you go past everybody on a board they will want to call you something. Try to steer them.', rew: { gold: 120, items: [['honey', 1]], xp: { vitality: 60 } } };
