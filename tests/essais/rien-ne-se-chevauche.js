/* sur un téléphone : deux messages ne s'écrivent pas l'un sur l'autre, la croix du schéma reste touchable, et la loupe s'efface quand on cadre une photo */
require('../navigateur')({ vp: { width: 390, height: 780 } })
  .then(async h => {
    const { p, ev } = h,
      fautes = [],
      avancer = n =>
        ev(n => {
          for (let i = 0; i < n; i++) __frame(0.05);
        }, n),
      boite = id =>
        p.evaluate(id => {
          const r = document.getElementById(id).getBoundingClientRect();
          return { y: r.top, b: r.bottom, h: r.height };
        }, id);
    await ev(() => {
      window.requestAnimationFrame = () => 0;
      document.querySelectorAll('#czBar,#czNote,#poem').forEach(e => (e.style.visibility = ''));
      __ev('positionDeVue').d = 13;
      __ev('confortDeVue').zd = 13;
    });
    await avancer(20);
    await ev(() => {
      const c = __ev('contemplation'),
        b = c.lookAll().find(o => o.p && o.p.dot(c.vc) > 0.9);
      __ev('Regard').suivre(b);
      c.noteT = 0;
      c.noteQ.length = 0;
      c.noteQ.unshift('Nouvelle page du carnet : un essai');
    });
    await avancer(4);
    await p.waitForTimeout(1100);
    const f = await boite('czFol'),
      n = await boite('czNote');
    if (!f.h || !n.h) fautes.push('un des deux messages ne s’affiche pas');
    else if (n.y < f.b) fautes.push('le petit mot recouvre la bête suivie');
    await ev(() => {
      __ev('Regard').suivre(null);
      __ev('eauDuMonde').montrer(true);
    });
    await avancer(4);
    const croix = await p.evaluate(() => {
      const r = document.getElementById('cyX').getBoundingClientRect(),
        e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return e && e.id;
    });
    if (croix !== 'cyX') fautes.push('la croix du schéma de l’eau est couverte par ' + croix);
    await ev(() => {
      __ev('loupe').ouvrir(195, 360);
      __ev('albumDePhotos').ouvrir(1);
    });
    await avancer(4);
    for (const id of ['lp', 'lpB', 'cyc'])
      if (await p.evaluate(id => getComputedStyle(document.getElementById(id)).display !== 'none', id))
        fautes.push(id + ' reste sous le cadre de la photo');
    console.log(fautes.length ? fautes.join(' ; ') : 'OK rien ne se chevauche');
    await h.end();
    if (fautes.length) process.exit(1);
  })
  .catch(e => (console.log('ERR', e.message), process.exit(1)));
