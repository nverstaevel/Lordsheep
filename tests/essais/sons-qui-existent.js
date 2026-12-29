/* chaque bruit et chaque voix demandés dans les sources ont bien un son : une faute de nom ne fait aucune erreur, elle fait un silence */
const fs = require('fs'),
  path = require('path'),
  SRC = path.join(__dirname, '../../src'),
  fichiers = fs
    .readFileSync(path.join(SRC, 'ordre.txt'), 'utf8')
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.endsWith('.js'))
    .map(f => [f, fs.readFileSync(path.join(SRC, f), 'utf8')]),
  tout = fichiers.map(f => f[1]).join('\n');
/* les bruits : les « k === '…' » de Sons.bruit */
const sons = fichiers.find(f => f[0] === 'son/sons.js')[1],
  bruits = new Set([...sons.slice(sons.indexOf('static bruit'), sons.indexOf('static voix')).matchAll(/k === '(\w+)'/g)].map(m => m[1])),
  muets = [];
let vus = 0;
for (const [f, s] of fichiers)
  for (const m of s.matchAll(/Sons\.(bruit|voix)\(('(\w+)'|[^,;]*? \? '(\w+)' : '(\w+)')\s*[,)]/g))
    for (const k of [m[3], m[4], m[5]])
      if (k) {
        vus++;
        const existe = m[1] === 'bruit' ? bruits.has(k) : new RegExp(`(^|[\\s{,'])${k}'?: \\[`, 'm').test(tout);
        if (!existe) muets.push(`${m[1]} « ${k} » (${f})`);
      }
if (muets.length || vus < 100) {
  console.log('ECHEC', vus, 'sons demandés ; sans son :', muets.join(', '));
  process.exit(1);
}
console.log('OK', vus, 'sons demandés, tous existent');
