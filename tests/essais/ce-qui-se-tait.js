/* garde-fou : toucher une chose muette la nomme ; la table est entière, ses phrases tiennent en deux lignes, et rien ne coûte tant qu'on ne touche pas */
require('../navigateur')({ vp: { width: 390, height: 700 }, dir: process.env.PAGES }).then(async h => {
  const r = await h.p.evaluate(() => {
    const ev = __ev,
      C = ev('ceQuiSeTait'),
      E = [];
    window.requestAnimationFrame = () => 0;
    ev('arrivee').finir();
    for (const [m, t] of C.table) {
      if (!m || !m.isInstancedMesh) E.push('maillage absent : ' + t);
      for (const s of [-1, 0, 1, 2, 3])
        for (const n of [true, false]) {
          const mot = typeof t === 'function' ? t({ s, n }) : t;
          if (!mot || mot.length > 90) E.push('phrase vide ou trop longue : ' + mot);
        }
    }
    /* le premier rocher à terre se nomme, et le doigt pose sa phrase à l'écran */
    for (let i = 0; i < 6; i++) __frame(0.05);
    const p = ev('rochers')[0].p.clone(),
      mot = C.sousLeDoigt(p, 0.04);
    if (!mot) E.push('un rocher ne répond pas');
    ev('contemplation').lookAll = () => [];
    ev('contemplation').toucher(p, 1, 200, 300);
    if (!ev('$')('czTip').textContent) E.push('rien ne s’affiche');
    return { n: C.table.length, mot, E };
  });
  console.log(JSON.stringify(r));
  if (r.E.length) process.exit(1);
  await h.end('ce-qui-se-tait');
});
