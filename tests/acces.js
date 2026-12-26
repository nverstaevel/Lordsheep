/**
 * Les pages livrées ne montrent rien de leur intérieur. Pour les tests, on y ouvre une porte (porte.js) :
 *   __ev('trees.length')      évalue du code dans la portée de la page
 *   __lordsheep.trees         lit n'importe quel nom de cette portée
 * Les anciens noms, encore employés par les tests, sont traduits grâce à anciens-noms.json.
 *
 *   node tests/acces.js index.html page-de-test.html
 */
const fs = require('fs'),
  path = require('path');
const lire = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

function pageDeTest(html) {
  const discret = html.match(/window\.__lordsheep = \{[^]*?'genese'[^]*?\}\s*\};/);
  if (!discret) throw new Error('la page ne dit plus son mode');
  const porte = lire('porte.js').replace('NOMS', () => JSON.stringify(JSON.parse(lire('anciens-noms.json'))));
  return html.replace(discret[0], () => porte);
}

module.exports = { pageDeTest };
if (require.main === module) {
  const [, , entree, sortie] = process.argv;
  fs.writeFileSync(sortie, pageDeTest(fs.readFileSync(entree, 'utf8')));
}
