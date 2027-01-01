/* Sur un téléphone, les bêtes des pays et les autres bougent à tour de rôle, dans deux images différentes. Un modèle que les deux
   rempliraient clignoterait. Quand il peine vraiment, c'est à trois : la suite des gestes passe avec les pays. On fait le tour des saisons et des lieux, et l'on note qui remplit ou vide chaque modèle. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 300, height: 400 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    const gl = __ev('renderer').getContext(),
      cadence = __ev('cadenceAlternee'),
      contemplation = __ev('contemplation'),
      pays = __ev('betesDesPays'),
      contours = new Set([...__ev('hulls')].map(x => x[1])),
      partages = new Set();
    for (const f of ['drawArraysInstanced', 'drawElementsInstanced', 'drawArrays', 'drawElements']) gl[f] = () => {};
    cadence.decider = () => (cadence.on = cadence.enTrois = true);
    let qui = null,
      vus = 0;
    const suivre = (objet, geste, nom) => {
      const avant = objet[geste].bind(objet);
      objet[geste] = (...a) => {
        qui = nom;
        avant(...a);
        qui = null;
      };
    };
    suivre(contemplation, 'dessiner', 'gestes');
    suivre(pays, 'dessinerLesPays', 'pays');
    suivre(pays, 'dessinerLaSuite', 'suite');
    __frame(0.05);
    for (const [m] of __ev('carteGraphique').L) {
      if (contours.has(m)) continue;
      const par = {};
      let n = m.count;
      Object.defineProperty(m, 'count', {
        get: () => n,
        set(v) {
          if (qui && v !== n && !par[qui]) {
            vus++;
            par[qui] = new Error().stack
              .split('\n')
              .slice(2, 4)
              .map(l => l.trim().split(' ')[1])
              .join(' < ');
            /* la suite et les pays se dessinent toujours dans la même image, à trois ; à deux, la suite va avec les gestes */
            for (const [a, b] of [
              ['gestes', 'pays'],
              ['gestes', 'suite'],
              ['suite', 'pays']
            ])
              if (par[a] && par[b]) partages.add(par[a] + ' et ' + par[b]);
          }
          n = v;
        }
      });
    }
    const arbres = __ev('arbres');
    for (let s = 0; s < 12; s++) {
      __ev('heureDuMonde += CZSEASON * 0.52; 0');
      for (let k = 0; k < 40; k++) {
        __ev('faceAuCiel').copy(arbres[(s * 17) % arbres.length].p);
        __ev('positionDeVue').d = [14, 18, 16][s % 3];
        __frame(0.017);
      }
    }
    return { vus, partages: [...partages] };
  });
  console.log(r.vus + ' modèles suivis');
  if (r.vus < 100) console.log('MAUVAIS : trop peu de modèles suivis');
  for (const p of r.partages) console.log('MAUVAIS : un modèle partagé entre les deux images, ' + p);
  await h.end();
  process.exit(r.vus < 100 || r.partages.length ? 1 : 0);
});
