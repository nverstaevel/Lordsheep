/* la ballade : chaque mesure tient dans ses douze pas, et aucune note longue ne frotte un demi-ton au-dessus de son accord */
const fs = require('fs'),
  path = require('path'),
  lire = f => fs.readFileSync(path.join(__dirname, '../../src/son', f), 'utf8'),
  a = lire('ballade-irlandaise.js'),
  c = lire('couplets.js'),
  D = new Function(
    a.slice(a.indexOf('const THK'), a.indexOf("for (const k of ['mer'")) +
      c.slice(c.indexOf('const CPL'), c.indexOf('class Couplets')) +
      ';return { THK, THC, THC2, THM2, CPL }'
  )(),
  fautes = [];
let mesures = 0;
const suivre = (nom, air, accords) => {
  for (const m of ['maj', 'min'])
    air[m].forEach((X, i) => {
      mesures++;
      const h = accords[m][i],
        L =
          h.length > 2
            ? [
                [0, h[0], h[1]],
                [6, h[2], h[3]]
              ]
            : [[0, h[0], h[1]]],
        duree = h.length > 2 ? 6 : 12;
      let fin = 0;
      for (const [p, x, l] of X) {
        if (p < fin || p + l > 12) fautes.push(`${nom} ${m} mesure ${i + 1} : mal rangée au pas ${p}`);
        fin = p + l;
        for (const [d, r, q] of L) {
          if (Math.min(p + l, d + duree) - Math.max(p, d) < 3) continue;
          const T = D.THK[q].map(k => (r + k) % 12),
            v = ((x % 12) + 12) % 12;
          if (!T.includes(v) && T.includes((v + 11) % 12)) fautes.push(`${nom} ${m} mesure ${i + 1} : la note du pas ${p} frotte`);
        }
      }
    });
};
D.CPL.forEach((air, n) => suivre('couplet ' + (n + 1), air, D.THC));
suivre('air du large', D.THM2, D.THC2);
console.log(fautes.length ? fautes.join('\n') : `OK ${mesures} mesures, toutes justes`);
if (fautes.length) process.exit(1);
