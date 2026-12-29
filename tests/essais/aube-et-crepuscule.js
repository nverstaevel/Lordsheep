/* le soleil qui monte fait l'aube, celui qui descend le crépuscule, quel que soit le temps passé devant la planète */
require('../navigateur')({ vp: { width: 300, height: 300 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    const vc = __ev('contemplation').vc,
      soleil = __ev('directionDuSoleil'),
      garde = vc.clone(),
      a = Math.atan2(soleil.z, soleil.x),
      faux = [];
    for (const duree of [0, 7, 23, 41, 66, 88])
      for (const [attendu, ecart] of [
        ['aube', 1.62],
        ['jour', 0],
        ['crépuscule', -1.62],
        ['nuit', Math.PI]
      ]) {
        __ev('T = ' + duree);
        vc.set(Math.cos(a + ecart), 0, Math.sin(a + ecart));
        const lu = __ev('czCtx()').tod;
        if (lu !== attendu) faux.push(`${duree} s : ${lu} au lieu de ${attendu}`);
      }
    vc.copy(garde);
    return faux;
  });
  console.log(r.length ? 'ECHEC ' + r.join(' ; ') : 'OK');
  await h.end();
  if (r.length) process.exit(1);
});
