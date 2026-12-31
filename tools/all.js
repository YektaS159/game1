/* Every check on the whole game, four at a time, one line for each. About four minutes.
   node tools/all.js              everything
   node tools/all.js coop phone   only the jobs whose name starts with one of these
   What each job printed is kept in the system's temporary folder, as chk_<name>.txt */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const J = {}, add = (tool, parts) => { for (const p of parts) J[`${tool} ${p}`] = [`${tool}.js`, p]; };
add('soak', ['save,farm,fish,death,odds', 'weapons,quests', 'mine,bosses', 'mobs', 'straw,goods', 'bots,raid,roam', 'tourney', 'isle', 'lord,mass']);
add('coop', ['meet,walk,pack,pals', 'camps,social,mine,drop', 'fall,king,raid', 'boss', 'crowd,look', 'ring', 'isle', 'lords']);
add('vault', ['follow,old,twins,lost', 'bad,many,big,tail', 'idler,rate,both']); add('post', ['roll,perks,letters,nights', 'old,fame,parcel,rude']); add('pets', ['arrive,work,quiet,along,keep,pages']); add('fair', ['cheese,pole,siege,snow', 'idle,square', 'stall,pages']); add('moments', ['play/2.0,skip/2.0,stays', 'play/2.1,skip/2.1,book,words,hat', 'phone,again']);
Object.assign(J, { firstrun: ['firstrun.js'], 'phone up': ['phone.js', '390', '844'], 'phone side': ['phone.js', '844', '390'], play: ['play.js', 'panels,town'], story: ['story.js', 'axe', '75'] });
const ask = process.argv.slice(2), want = Object.keys(J).filter(k => !ask.length || ask.some(a => k.startsWith(a))), todo = [...want]; let failed = 0;
const one = k => new Promise(done => {
  const t = Date.now(), p = spawn(process.execPath, [path.join(__dirname, J[k][0]), ...J[k].slice(1)], { cwd: path.join(__dirname, '..') }); let o = '', late = 0; const stop = setTimeout(() => { late = 1; p.kill(); }, 280000); p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('close', c => {
    clearTimeout(stop); if (late) o += '\nTIMEOUT'; fs.writeFileSync(path.join(os.tmpdir(), `chk_${k.replace(/ /g, '_').replace(/[,/]/g, '-')}.txt`), o); const L = o.split('\n'), bad = L.filter(l => /PAGEERR|FAILED|TIMEOUT|Error:|NEVER READY|BAD |NO PLACE|BLOCKED|STILL ON/.test(l)), e = L.filter(l => /errors/i.test(l)).pop() || ''; if (c || bad.length) failed++;
    console.log(`${k.padEnd(36)} ${String(Math.round((Date.now() - t) / 1000)).padStart(4)}s  exit ${c}  ${e.trim().slice(0, 90)}${bad.slice(0, 6).map(b => '\n     ' + b.trim().slice(0, 300)).join('')}`); done();
  });
});
Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()); })).then(() => { console.log(failed ? `${failed} of ${want.length} need a look` : `all ${want.length} fine`); process.exit(failed ? 1 : 0); });
