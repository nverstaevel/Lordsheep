/* Les défauts vus sur iPad : la musique muette au retour dans le navigateur, les halos peints sur une toile. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 1180, height: 682 } }).then(async h => {
  const r = await h.ev(async () => {
    const defauts = [],
      attendre = ms => new Promise(ok => setTimeout(ok, ms)),
      son = () => __ev('sortieAudio'),
      retour = __ev('retourDuSon'),
      musique = __ev('musique');
    /* un son « en marche » dont l'horloge est arrêtée : seule une sortie neuve le répare */
    __ev('muGeste()');
    await attendre(900);
    if (retour.fige) defauts.push('un son sain est pris pour un son figé');
    const ancien = son().ctx;
    Object.defineProperty(ancien, 'state', { get: () => 'running' });
    Object.defineProperty(ancien, 'currentTime', { get: () => 500 });
    musique.tais = musique.so = musique.bt = 600;
    retour.partir();
    retour.revenir();
    await attendre(3200);
    if (!retour.fige) defauts.push('une horloge arrêtée passe inaperçue');
    let notes = 0;
    const nombre = musique.nombre;
    musique.nombre = function (...a) {
      notes++;
      return nombre.apply(this, a);
    };
    __ev('muGeste()');
    if (son().ctx === ancien) defauts.push('la sortie du son n’est pas refaite');
    for (let i = 0; i < 40; i++) {
      await attendre(100);
      __frame(0.05);
    }
    if (retour.fige || son().ctx.state !== 'running') defauts.push('le son ne repart pas');
    if (!notes) defauts.push('la musique reste muette');
    /* un simple aller-retour garde la même sortie */
    const garde = son().ctx;
    retour.partir();
    await attendre(100);
    retour.revenir();
    await attendre(900);
    if (son().ctx !== garde || garde.state !== 'running' || retour.fige) defauts.push('un aller-retour simple casse le son');

    /* aucun halo ne vient d'une toile */
    const toiles = new Set();
    __ev('scene').traverse(m => {
      const t = m.material && m.material.map;
      if ((__ev('zSpr') || []).includes(m)) return; /* la lettre z */
      if (t && t.isCanvasTexture) toiles.add(m.type);
    });
    if (toiles.size) defauts.push('texture peinte sur une toile : ' + [...toiles]);

    return { defauts, notes };
  });
  console.log(JSON.stringify(r));
  await h.end();
  if (r.defauts.length) process.exit(1);
});
