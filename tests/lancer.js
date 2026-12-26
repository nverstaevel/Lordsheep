/**
 * Lance les essais, trois à la fois, sur des pages de test fabriquées à partir des pages du dépôt.
 *
 *   node lancer.js                 tous les essais (une dizaine de minutes)
 *   node lancer.js lumiere jeu     seulement ceux-là
 */
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { spawn } = require('child_process'),
  { pageDeTest } = require('./acces');
const RACINE = path.join(__dirname, '..'),
  PAGES = fs.mkdtempSync(path.join(os.tmpdir(), 'contemplation-')),
  A_LA_FOIS = 3;
const ARGUMENTS = {
  'raccourcis-ete-automne': ['tel'],
  'longue-vie': [PAGES, '400'],
  abeilles: [PAGES],
  suricates: [PAGES],
  telephone: ['tel'],
  'page-contemplation': [path.join(PAGES, 'contemplation.html')]
};

function lancer(essai) {
  return new Promise(fini => {
    let sortie = '';
    const p = spawn('node', [path.join(__dirname, 'essais', essai + '.js'), ...(ARGUMENTS[essai] || [])], {
      env: { ...process.env, PAGES, IMAGES: PAGES }
    });
    p.stdout.on('data', d => (sortie += d));
    p.stderr.on('data', d => (sortie += d));
    p.on('close', code => {
      const rate = code !== 0 || /^(ERR|KO)/m.test(sortie);
      console.log(rate ? 'RATÉ ' : 'ok   ', essai, rate ? '\n' + sortie.slice(-1500) : '');
      fini(rate);
    });
  });
}

(async () => {
  fs.writeFileSync(path.join(PAGES, 'contemplation.html'), pageDeTest(fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8')));
  fs.writeFileSync(path.join(PAGES, 'index.html'), pageDeTest(fs.readFileSync(path.join(RACINE, 'jeu.html'), 'utf8')));
  const choisis = process.argv.slice(2),
    file = choisis.length ? choisis : fs.readdirSync(path.join(__dirname, 'essais')).map(f => f.replace('.js', ''));
  let rates = 0;
  await Promise.all(
    Array.from({ length: A_LA_FOIS }, async () => {
      while (file.length) rates += await lancer(file.shift());
    })
  );
  console.log(rates ? rates + ' essai(s) raté(s)' : 'tout passe');
  process.exit(rates ? 1 : 0);
})();
