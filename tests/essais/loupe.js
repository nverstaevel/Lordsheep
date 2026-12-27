/* la loupe : on la tire du bouton, elle suit le doigt, la réglette descend, et rien ne reste ouvert */
require('../navigateur')({ vp: { width: 390, height: 780 } }).then(async h => {
  const p = h.p,
    rate = [],
    ok = (quoi, v) => v || rate.push(quoi),
    etat = () =>
      h.ev(() => {
        for (let i = 0; i < 20; i++) __frame(1 / 30);
        const l = __ev('loupe');
        return {
          on: l.on,
          x: l.x,
          y: l.y,
          p: l.p,
          pays: l.pays,
          nom: document.querySelector('#lp .nom').textContent,
          cache: document.getElementById('lp').hidden,
          vue: __ev('faceAuCiel').toArray()
        };
      });
  await h.ev(() => {
    __ev('confortDeVue.zd=null;positionDeVue.d=18');
    window.requestAnimationFrame = () => 0;
  });
  await etat();
  const b = await h.ev(() => {
    const r = document.getElementById('lpB').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, dessus: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('#lpB') !== null };
  });
  ok('bouton visible', b.dessus);
  /* tirer du bouton */
  await p.mouse.move(b.x, b.y);
  await p.mouse.down();
  await p.mouse.move(120, 380, { steps: 4 });
  await p.mouse.move(200, 400, { steps: 4 });
  await p.mouse.up();
  let e = await etat();
  ok('tirée du bouton', e.on === 1 && Math.abs(e.x - 200) < 2 && Math.abs(e.y - 400) < 2);
  ok('elle nomme la couche', !!e.nom && !!e.pays);
  const vue = e.vue;
  /* la glisser */
  await p.mouse.move(200, 400);
  await p.mouse.down();
  await p.mouse.move(230, 330, { steps: 4 });
  await p.mouse.up();
  e = await etat();
  ok('elle glisse', Math.abs(e.x - 230) < 2 && Math.abs(e.y - 330) < 2);
  ok('la planète ne bouge pas', Math.abs(e.vue[0] - vue[0]) + Math.abs(e.vue[1] - vue[1]) < 1e-3);
  /* la réglette */
  const r = await h.ev(() => document.querySelector('#lp .reg').getBoundingClientRect().toJSON());
  ok('réglette à l’écran', r.x >= 0 && r.right <= 390);
  await p.mouse.click(r.x + r.width / 2, r.y + r.height * 0.8);
  e = await etat();
  ok('elle descend', e.p > 3);
  /* le clavier */
  const avant = e.p;
  await p.keyboard.press('PageUp');
  e = await etat();
  ok('Page haut remonte (' + (await h.ev(() => document.activeElement.className)) + ')', e.p < avant - 0.1);
  await p.keyboard.press('Escape');
  e = await etat();
  ok('Échap la range', !e.on && e.cache);
  /* un simple toucher l'ouvre, un autre la range */
  await p.mouse.click(b.x, b.y);
  ok('un toucher l’ouvre', (await etat()).on === 1);
  await p.mouse.click(b.x, b.y);
  ok('un toucher la range', (await etat()).on === 0);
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
    const v = V()[0];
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
    return pire > 0.25 ? 'saut de ' + pire.toFixed(2) : '';
  });
  ok('continuité : ' + saut, !saut);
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
    return L;
  });
  ok('sols : ' + mal.join(), !mal.length);
  console.log(rate.length ? 'RATÉ ' + rate.join(' | ') : 'loupe 0');
  await h.end();
  process.exit(rate.length ? 1 : 0);
});
