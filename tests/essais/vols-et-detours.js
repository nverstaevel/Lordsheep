/* v462 : un vol ne tourne plus sur lui-même au-dessus de son arbre ; une bête contourne l'obstacle au lieu de pousser dessus ; on se perche sur l'arbre, pas dans le vide. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 200, height: 200 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    __ev('fluidite').rendre = () => {};
    const defauts = [],
      releve = {},
      C = __ev('contemplation'),
      arbres = __ev('arbres');
    for (let i = 0; i < 40; i++) __frame(0.12);

    /* les vols : on les renvoie à un arbre posé sur le côté, le pire des cas */
    const F = C.flocks.filter(f => !f.murm);
    let tours = 0,
      rentres = 0;
    for (const f of F.slice(0, 4)) {
      const cote = f.p.clone().cross(f.h).normalize(),
        vise = f.p.clone().addScaledVector(cote, 0.15).normalize(),
        t = arbres.filter(t => t.amt >= 1 && !t.dead && !t.sap).sort((a, b) => b.p.dot(vise) - a.p.dot(vise))[0];
      f.tree = t;
      f.st = 'home';
      f.p.copy(t.p).addScaledVector(cote, -0.15).normalize();
      f.h.addScaledVector(f.p, -f.p.dot(f.h)).normalize();
      let cap = f.h.clone(),
        angle = 0;
      for (let i = 0; i < 700 && f.st === 'home'; i++) {
        __frame(0.05);
        angle += Math.asin(Math.max(-1, Math.min(1, cap.clone().cross(f.h).dot(f.p))));
        cap = f.h.clone();
      }
      if (Math.abs(angle) > 5) tours++;
      if (f.st === 'roost') rentres++;
    }
    releve.vols = { tours, rentres };
    if (tours) defauts.push(tours + ' vol(s) tournent autour de leur arbre');
    if (rentres < 3) defauts.push('les vols ne rentrent pas');

    /* les places d'un arbre : au-dessus du tronc, assez loin les unes des autres */
    const Pe = __ev('Perchoirs');
    let serre = 9,
      peu = 99;
    for (const t of arbres.filter(t => t.amt >= 1 && !t.dead).slice(0, 80)) {
      const L = Pe.de(t);
      peu = Math.min(peu, L.length);
      for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) serre = Math.min(serre, L[a].distanceTo(L[b]));
    }
    releve.perchoirs = { peu, serre: +serre.toFixed(3) };
    if (peu < 9) defauts.push('un arbre manque de places');
    if (serre < 0.05) defauts.push('deux places se touchent');

    /* le détour : un cap droit sur un obstacle s'écarte, puis on passe */
    const co = __ev('collisions'),
      Animal = __ev('Animal'),
      p = arbres.find(t => t.amt >= 1 && !t.dead).p,
      d = p.clone().cross({ x: 0.3, y: 0.9, z: 0.1 }).normalize(),
      m = Animal.naitre(p.clone().addScaledVector(d, -0.12).normalize(), {}),
      but = p.clone().addScaledVector(d, 0.12).normalize();
    m.h.copy(d);
    m.larg = 0.016;
    m.arrets = [];
    m.obl = [{ p, r: 0.012, k: 'c' }];
    let pres = 9,
      arrive = false;
    for (let i = 0; i < 400 && !arrive; i++) {
      m.obv = co.v;
      arrive = Animal.allerA(m, but, 0.02, 0.05, 3, () => true);
      pres = Math.min(pres, m.p.distanceTo(p));
    }
    releve.detour = { arrive, pres: +pres.toFixed(4) };
    if (!arrive) defauts.push('le détour n’aboutit pas');
    if (pres < 0.02) defauts.push('on traverse encore l’obstacle');
    return { defauts, ...releve };
  });
  console.log(JSON.stringify(r));
  await h.end();
  if (r.defauts.length) process.exit(1);
});
