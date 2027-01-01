/* Le carnet illustré regarde si rien ne cache la bête avant de la dessiner. Il le faisait d'un coup, et l'image s'arrêtait :
   il doit maintenant étaler ce travail, et dessiner quand même. La musique, elle, a ses premières notes prêtes d'avance. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 300, height: 400 } }).then(async h => {
  const r = await h.ev(async () => {
    window.requestAnimationFrame = () => 0;
    const gl = __ev('renderer').getContext(),
      carnet = __ev('carnetDessine'),
      moutons = __ev('betes').flock;
    for (const f of ['drawArraysInstanced', 'drawElementsInstanced', 'drawArrays', 'drawElements']) gl[f] = () => {};
    __ev('arrivee').finir();
    let etapes = 0,
      verdicts = 0,
      retenus = 0,
      pire = 0;
    const verifier = carnet.verifier.bind(carnet);
    carnet.verifier = () => {
      const t = performance.now();
      verifier();
      pire = Math.max(pire, performance.now() - t);
      etapes++;
      if (!carnet.doute) verdicts++;
      if (carnet.w) retenus++;
    };
    __ev('contemplation.book.mouton = contemplation.book.mouton || 1; 0');
    for (let s = 0; s < 10; s++) {
      __ev('faceAuCiel').copy(moutons[s % moutons.length].p);
      __ev('positionDeVue').d = __ev('confortDeVue').zd = 12.6;
      for (let k = 0; k < 70; k++) {
        __frame(0.05);
        if (k % 10 === 0) await new Promise(ok => setTimeout(ok, 1));
      }
    }
    const sons = Object.keys(__ev('musique').B).length;
    return { etapes, verdicts, retenus, pire, sons, instruments: Object.keys(__ev('MUI')).length, rate: __ev('atelierDeMusique').ko };
  });
  console.log(JSON.stringify(r));
  const mauvais = [];
  if (r.verdicts < 2) mauvais.push('le carnet ne regarde plus personne');
  if (!r.retenus) mauvais.push('le carnet ne dessine plus personne');
  if (r.pire > 30) mauvais.push('le carnet arrête encore l’image : ' + r.pire.toFixed(0) + ' ms');
  if (!r.rate && r.sons < r.instruments) mauvais.push('les premières notes ne sont pas prêtes : ' + r.sons);
  for (const m of mauvais) console.log('MAUVAIS : ' + m);
  await h.end();
  process.exit(mauvais.length ? 1 : 0);
});
