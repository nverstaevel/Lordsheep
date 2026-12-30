/* les feuillages qui gênent la vue deviennent transparents : caméra immobile, leur nombre ne doit pas changer une image sur deux */
require('../navigateur')({ vp: { width: 200, height: 140 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    __ev('arrivee').finir();
    const V = __ev('V3'),
      vue = __ev('positionDeVue'),
      confort = __ev('confortDeVue'),
      face = __ev('faceAuCiel'),
      monde = __ev('contemplation'),
      Regard = __ev('Regard'),
      verre = __ev('fondusDeVue');
    let g = 4217,
      avecVerre = 0,
      images = 0,
      sauts = 0,
      pire = '';
    const hasard = () => (g = (g * 48271) % 2147483647) / 2147483647,
      debut = performance.now();
    while (performance.now() - debut < 45000 && avecVerre < 25) {
      const y = hasard() * 1.8 - 0.9,
        a = hasard() * 6.283,
        q = new V(Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a)),
        distance = 12.6 + hasard() * 1.6,
        N = [];
      for (let i = 0; i < 16; i++) {
        face.copy(q);
        vue.d = confort.zd = distance;
        monde.idle = 0;
        monde.camT = 5;
        if (i === 0 || i === 5) {
          Regard.relireLesAngles();
          Regard.appliquerLesAngles();
        }
        __frame(0.05);
        if (i > 9) N.push(verre.verres);
      }
      if (!Math.max(...N)) continue;
      avecVerre++;
      for (let i = 2; i < N.length; i++) {
        images++;
        /* une plante peut entrer ou sortir du champ ; un aller et retour de plusieurs, non */
        if (Math.abs(N[i] - N[i - 1]) > 1 && Math.abs(N[i] - N[i - 2]) <= 1) {
          sauts++;
          pire = N.join(' ');
        }
      }
    }
    return { avecVerre, images, sauts, pire };
  });
  const ok = r.avecVerre > 4 && r.sauts < 3;
  console.log(ok ? 'OK' : 'KO', `${r.avecVerre} lieux, ${r.images} images, ${r.sauts} clignotements ${r.pire}`);
  await h.end();
  if (!ok) process.exit(1);
});
