/* Un téléphone qui peine se pose à trente images par seconde, puis réessaie ; un ordinateur, une mesure ou un autre réglage n'y touchent pas. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 390, height: 700 }, page: { hasTouch: true, isMobile: true } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    const R = __ev('repitDuTelephone'),
      P = __ev('performances'),
      F = __ev('fluidite'),
      confort = __ev('confortDeVue'),
      defauts = [],
      dire = (vrai, quoi) => vrai || defauts.push(quoi),
      peiner = (s, ms) => {
        for (let i = 0; i < s; i++) R.noter(ms, 0);
      };
    /* la page de test est lente : on repart de zéro */
    R.reprendre();
    R.pause = 180;
    dire(__ev('SUR_TELEPHONE'), 'la page de test n’est pas un téléphone');
    peiner(19, 29);
    dire(!R.attente(0), 'posé trop tôt');
    peiner(1, 29);
    dire(R.attente(1000) === 31, 'pas posé après vingt secondes de peine');
    /* le rythme voulu ne fait pas perdre en finesse */
    const fin = (P.pr = P.max);
    P.slowT = 0;
    for (let i = 0; i < 200; i++) __ev('surveillerLaCadence')(33.4);
    dire(P.pr === fin, 'l’image perd en finesse pendant le répit');
    F.on = 1;
    dire(!R.attente(1000), 'le répit fausse une mesure');
    F.on = 0;
    dire(!R.attente(181000), 'ne réessaie pas après trois minutes');
    peiner(20, 29);
    dire(R.attente(359000) === 31, 'le deuxième répit devrait durer deux fois plus');
    dire(!R.attente(361000), 'le deuxième répit ne finit pas');
    /* un à-coup de temps en temps n'est pas de la peine */
    for (let i = 0; i < 100; i++) R.noter(i % 3 ? 17 : 40, 0);
    dire(!R.pose, 'posé pour de simples à-coups');
    peiner(300, 17);
    dire(R.pause === 180, 'cinq bonnes minutes devraient effacer les répits passés');
    confort.reglerLaFinesse('belle');
    peiner(40, 29);
    dire(!R.attente(0), 'le réglage « belle » doit rester libre');
    return { defauts };
  });
  console.log(JSON.stringify(r));
  await h.end();
  if (r.defauts.length) process.exit(1);
});
