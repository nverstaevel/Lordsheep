/* sous la loupe, le paysage reste en place ; tous les chemins mènent à elle, et tous les sols se peignent */
require('../navigateur')({ vp: { width: 390, height: 780 } }).then(async h => {
  const rate = [],
    ok = (quoi, v) => v || rate.push(quoi);
  await h.ev(() => {
    __ev('confortDeVue.zd=null;positionDeVue.d=18');
    window.requestAnimationFrame = () => 0;
    /* on ne regarde que les gestes : inutile de peindre */
    const G = __ev('renderer').getContext();
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) G[k] = () => {};
    for (let i = 0; i < 20; i++) __frame(1 / 30);
  });
  /* rien ne se refait sous les yeux : une maison reste ouverte quand on ne bouge pas, et glisse sans sauter quand on bouge */
  const saut = await h.ev(() => {
    const L = __ev('loupe'),
      V = () => L.monde.habitants.vues;
    L.ouvrir(195, 390);
    for (let i = 0; i < 400 && !(V()[0] && V()[0].e > 0.9 && Math.abs(V()[0].x) < 0.5); i++) {
      if (i % 60 === 0) L.aller(110 + ((i / 60) % 4) * 50, 300 + 40 * Math.floor(i / 240));
      L.aller(L.x + 0.8, L.y);
      __frame(1 / 30);
    }
    if (!V()[0]) return 'aucune maison';
    for (let i = 0; i < 30; i++) __frame(1 / 30);
    /* trouvée au tout dernier pas, elle a droit au temps de s'ouvrir */
    for (let i = 0; i < 90 && !(V()[0] && V()[0].e > 0.95); i++) __frame(1 / 30);
    const v = V()[0];
    if (!v) return 'aucune maison';
    for (let i = 0; i < 70; i++) {
      __frame(1 / 30);
      if (V()[0] !== v || v.e < 0.9) return 'refermée sans bouger, image ' + i;
    }
    let pire = 0;
    for (let i = 0; i < 30; i++) {
      const avant = new Map(V().map(w => [w, w.x]));
      L.aller(L.x + (i < 15 ? 1 : -1), L.y);
      __frame(1 / 30);
      for (const w of V()) if (avant.has(w)) pire = Math.max(pire, Math.abs(w.x - avant.get(w)));
    }
    L.ranger();
    return pire > 0.4 ? 'saut de ' + pire.toFixed(2) : '';
  });
  ok('continuité : ' + saut, !saut);
  /* les rendez-vous et le pincement mènent à la loupe, jamais à l'ancienne vue ; en mouvement, rien ne s'ouvre sous le verre */
  const chemins = await h.ev(() => {
    const L = __ev('loupe'),
      mal = [],
      F = n => {
        for (let i = 0; i < n; i++) __frame(1 / 30);
      },
      p = __ev('contemplation.walkers')[2].p.clone();
    __ev('Regard').viser(p);
    __ev('confortDeVue.zd=17');
    L.montrer(p);
    let t = 0;
    while (!L.on && t++ < 240) F(1);
    F(40);
    if (!L.on || L.lieu.distanceTo(p) > 0.07) mal.push('montrer ' + t + ' ' + L.on + ' ' + (L.lieu && L.lieu.distanceTo(p).toFixed(3)));
    let n = 0;
    for (let i = 0; i < 48; i++) {
      const V = new Map(L.monde.habitants.vues.filter(v => !v.dehors).map(v => [v, v.t]));
      L.aller(L.x + 1, L.y + (i < 24 ? 3 : -3));
      F(1);
      if (i > 20) for (const v of L.monde.habitants.vues) if (V.has(v) && V.get(v) !== v.t && L.calme === 0) n++;
    }
    console.log('arrivée en ' + (t / 30).toFixed(1) + ' s');
    if (n) mal.push(n + ' maisons qui changent en route');
    L.ranger();
    for (let i = 0; i < 30; i++) {
      __ev('confortDeVue').rapprocher(0.9);
      F(1);
    }
    if (__ev('vieNocturne').on) mal.push('le pincement descend encore dans l’herbe');
    L.ranger();
    __ev('plongee').sortir();
    F(60);
    return mal.join(', ');
  });
  ok('chemins : ' + chemins, !chemins);
  /* tous les sols se peignent */
  const mal = await h.ev(() => {
    const L = [];
    __ev('loupe.ouvrir(195,390)');
    __frame(1 / 30);
    const M = __ev('loupe.monde');
    for (const k of Object.keys(__ev('COUCHES')))
      try {
        M.changer(k);
        M.cadrer(3, 1);
        M.vivre(1);
      } catch (x) {
        L.push(k + ' ' + x.message);
      }
    /* tout le petit peuple de l'herbe et des racines se montre */
    const H = M.habitants,
      vus = new Set();
    for (const k in H.constructor.MODELES)
      try {
        H.peuple(k, 4);
      } catch (x) {
        L.push('modèle ' + k + ' ' + x.message);
      }
    M.eau = 0;
    M.cadrer(0, 1);
    /* sans maison dessous : une racine s'arrête au-dessus d'une chambre */
    H.vues = [];
    M.creux.forEach(c => c.set(0, 0, -1, -1));
    M.galeries.forEach(g => g.set(0, 99, 0, 99));
    H.pose = false;
    H.herbe.sortir();
    for (const k in H.herbe.dehors) H.herbe.dehors[k] = 1;
    H.troncs = [
      { x: -0.3, k: 1, sens: 0 },
      { x: 0.4, k: 1, sens: Math.PI }
    ];
    for (const pays of ['herbe', 'foret', 'savane', 'plage']) {
      M.changer(pays);
      for (M.glisse = 0; M.glisse < 3.2; M.glisse += 0.8) {
        M.vivre(2);
        H.herbe.vus.forEach(v => vus.add(v.nom));
        H.pages(0.9).forEach(k => vus.add(k));
      }
    }
    if (!['La sauterelle', 'Le petit crabe', 'utcigale', 'utmycel'].every(k => vus.has(k))) L.push('manquent : ' + [...vus].join());
    return L;
  });
  ok('sols : ' + mal.join(), !mal.length);
  console.log(rate.length ? 'RATÉ ' + rate.join(' | ') : 'loupe-paysage 0');
  await h.end();
  process.exit(rate.length ? 1 : 0);
});
