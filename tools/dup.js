/* every name at the top level of the game's scripts, checked for clashes the way a browser does it */
const fs = require('fs'), vm = require('vm'), root = require('path').join(__dirname, '..') + '/', html = fs.readFileSync(root + 'index.html', 'utf8'), L = [...html.matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]), c = vm.createContext({ console: { log() { }, error() { }, warn() { } } }); let bad = 0;
for (const f of L) { try { new vm.Script(fs.readFileSync(root + f, 'utf8'), { filename: f }).runInContext(c, { timeout: 4000 }); } catch (e) { if (/already been declared/.test(e.message)) { console.log(f, e.message); bad = 1; } } }
if (!bad) console.log('no clashes in ' + L.length + ' files'); process.exit(bad);
