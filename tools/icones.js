/* Refait les images de icones/ à partir de icones/icone.svg :  node tools/icones.js
   Pleines : le téléphone découpe lui-même la forme. Arrondies : pour l'ordinateur et l'onglet. */
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
const DOSSIER = path.join(__dirname, '..', 'icones'),
  svg = fs.readFileSync(path.join(DOSSIER, 'icone.svg'), 'utf8');
(async () => {
  const b = await chromium.launch(),
    p = await b.newPage();
  for (const [nom, cote, rond] of [
    ['arrondie-192', 192, 22],
    ['arrondie-512', 512, 22],
    ['pleine-512', 512, 0],
    ['pleine-180', 180, 0]
  ]) {
    await p.setViewportSize({ width: cote, height: cote });
    await p.setContent(
      `<style>body{margin:0}div{width:${cote}px;height:${cote}px;border-radius:${rond}%;overflow:hidden}svg{display:block}</style><div>${svg}</div>`
    );
    await p.screenshot({ path: path.join(DOSSIER, nom + '.png'), omitBackground: true });
  }
  await b.close();
})();
