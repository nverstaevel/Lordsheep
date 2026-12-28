/* Deux bêtes ne s'emboîtent jamais : on mesure d'un corps à l'autre, sur toute leur longueur, pas de centre à centre. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 200, height: 200 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    __ev('fluidite').rendre = () => {};
    /* le troupeau, la demi-longueur et la demi-largeur vraies de chacun */
    const troupeaux = {
      elephants: () => [(__ev('savaneEtLagune').G || { M: [] }).M, e => 0.045 * e.sc, e => 0.02 * e.sc],
      boeufs: () => [(__ev('toundra').M || { L: [] }).L, () => 0.045, () => 0.02],
      rennes: () => [(__ev('toundra').N || { L: [] }).L, () => 0.04, () => 0.013],
      loups: () => [__ev('betes').wolves, e => 0.032 * (e.sc || 1), e => 0.011 * (e.sc || 1)],
      zebres: () => [__ev('cheminsDesBetes').C.M.filter(m => !m.petit), () => 0.045, () => 0.015],
      cerfs: () => [__ev('contemplation').walkers.filter(e => e.kind === 'deer'), e => (0.04 * e.sc) / 1.45, e => (0.013 * e.sc) / 1.45],
      otaries: () => [__ev('iles').O, () => 0.028, () => 0.009],
      phoques: () => [__ev('vieDesManchots').seals, () => 0.03, () => 0.013],
      autruches: () => [(__ev('autruches').F || { A: [] }).A, () => 0.012, () => 0.012]
    };
    const cap = e => e.h || e.head,
      releve = {},
      defauts = [];
    for (const nom in troupeaux) {
      const o = (releve[nom] = [0, 0]);
      for (let i = 0; i < 260; i++) {
        const [L, long, large] = troupeaux[nom]();
        if (!L[0]) break;
        __ev('faceAuCiel').copy(L[0].p);
        __frame(0.12);
        if (i < 40 || i % 4) continue;
        /* derrière l'horizon, on ne range personne : nul ne le voit */
        const vue = __ev('Regard').cone(1),
          face = __ev('contemplation').vc;
        for (let a = 0; a < L.length; a++)
          for (let b = 0; b < a; b++) {
            const x = L[a],
              y = L[b];
            if (x.dead || y.dead || Math.min(x.p.dot(face), y.p.dot(face)) < vue) continue;
            let ecart = 9;
            for (let u = -1; u <= 1; u += 0.25)
              for (let v = -1; v <= 1; v += 0.25)
                ecart = Math.min(
                  ecart,
                  x.p
                    .clone()
                    .addScaledVector(cap(x), u * (long(x) - large(x)))
                    .distanceTo(y.p.clone().addScaledVector(cap(y), v * (long(y) - large(y))))
                );
            o[1]++;
            if (ecart < (large(x) + large(y)) * 0.75) o[0]++;
          }
      }
      if (o[0] > o[1] * 0.06) defauts.push(`${nom} emboîtés ${o[0]} fois sur ${o[1]}`);
    }
    return { defauts, ...releve };
  });
  console.log(JSON.stringify(r));
  await h.end();
  if (r.defauts.length) process.exit(1);
});
