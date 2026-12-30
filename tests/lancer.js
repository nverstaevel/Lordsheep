/**
 * Lance les essais, trois à la fois, sur des pages de test fabriquées à partir de la page du dépôt.
 *
 *   node lancer.js                   l'essentiel (une minute) : à lancer après chaque changement
 *   node lancer.js --tout            tous les essais (une dizaine de minutes) : avant de livrer
 *   node lancer.js lumiere manchots  seulement ceux-là
 */
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { spawn } = require('child_process'),
  { pageDeTest } = require('./acces');
const RACINE = path.join(__dirname, '..'),
  PAGES = fs.mkdtempSync(path.join(os.tmpdir(), 'contemplation-')),
  A_LA_FOIS = 3;
/* une question par essai, sans recoupement : la page s'ouvre, le monde vit, les textes se lisent, le téléphone répond */
const ESSENTIEL = [
  'sons-qui-existent',
  'accords-de-la-ballade',
  'demarrage',
  'essentiel',
  'textes-lisibles',
  'rien-ne-se-chevauche',
  'telephone',
  'rien-ne-sort',
  'mode-enfants',
  'loupe',
  'loupe-paysage',
  'cadence-alternee',
  'feuillages-de-verre',
  'aube-et-crepuscule'
];
const ARGUMENTS = {
  raccourcis: ['tel'],
  'longue-vie': [PAGES, '400'],
  abeilles: [PAGES],
  suricates: [PAGES],
  telephone: ['tel'],
  'page-contemplation': [path.join(PAGES, 'contemplation.html')]
};

function lancer(essai) {
  return new Promise(fini => {
    const debut = Date.now();
    let sortie = '';
    const p = spawn('node', [path.join(__dirname, 'essais', essai + '.js'), ...(ARGUMENTS[essai] || [])], {
      env: { ...process.env, PAGES, IMAGES: PAGES }
    });
    p.stdout.on('data', d => (sortie += d));
    p.stderr.on('data', d => (sortie += d));
    p.on('close', code => {
      const rate = code !== 0 || /^(ERR|KO)/m.test(sortie);
      console.log(rate ? 'RATÉ ' : 'ok   ', essai, `${Math.round((Date.now() - debut) / 1000)} s`, rate ? '\n' + sortie.slice(-1500) : '');
      fini(rate);
    });
  });
}

(async () => {
  const page = pageDeTest(fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8'));
  for (const nom of ['index.html', 'contemplation.html']) fs.writeFileSync(path.join(PAGES, nom), page);
  const choisis = process.argv.slice(2),
    tous = fs.readdirSync(path.join(__dirname, 'essais')).map(f => f.replace('.js', '')),
    file = choisis.includes('--tout') ? tous : choisis.length ? choisis : [...ESSENTIEL];
  for (const essai of file) if (!tous.includes(essai)) throw new Error(`pas d'essai nommé « ${essai} »`);
  let rates = 0;
  await Promise.all(
    Array.from({ length: A_LA_FOIS }, async () => {
      while (file.length) {
        /* attendre d'abord, compter ensuite : trois essais finissent parfois ensemble */
        const rate = await lancer(file.shift());
        if (rate) rates++;
      }
    })
  );
  console.log(rates ? rates + ' essai(s) raté(s)' : 'tout passe');
  process.exit(rates ? 1 : 0);
})();
