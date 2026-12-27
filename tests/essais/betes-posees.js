/* Les oiseaux perchés se tiennent sur leurs pattes, et les castors ne piétinent pas devant une berge. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 300, height: 300 } }).then(async h => {
  const r = await h.ev(() => {
    /* les ibis perchés gardent leurs pattes dessous */
    const defauts = [];
    window.requestAnimationFrame = () => 0;
    __ev('fluidite').rendre = () => {};
    const ibis = __ev('mgIbC');
    let pire = 0;
    const perche = __ev('mangrove').I;
    let vus = 0;
    /* la nuit tombe, ils rentrent au dortoir */
    for (let i = 0; i < 900 && vus < 40; i++) {
      __ev('faceAuCiel').copy(perche.M[0].p);
      __frame(0.2);
      if (perche.st !== 'perche' || !perche.M.every(o => o.u >= 1 && !o.nx)) continue;
      if (++vus > 20) for (const o of ibis.pas.L) if (o) pire = Math.max(pire, o.vol);
    }
    if (vus < 40) defauts.push('aucun ibis perché en une nuit');
    if (pire > 0.3) defauts.push('ibis perché, pattes repliées comme en vol : ' + pire.toFixed(2));

    /* un castor ne reste pas planté devant une berge */
    const pietine = new Map();
    for (let i = 0; i < 450; i++) {
      __frame(1 / 6);
      for (const b of __ev('castors')) {
        const a = pietine.get(b) || pietine.set(b, { p: b.p.clone(), t: 0, max: 0 }).get(b);
        if (b.cz || b.st === 2 || b.p.distanceTo(a.p) > 0.006) {
          a.p.copy(b.p);
          a.t = 0;
        } else a.max = Math.max(a.max, (a.t += 1 / 6));
      }
    }
    for (const a of pietine.values()) if (a.max > 14) defauts.push('castor bloqué ' + a.max.toFixed(0) + ' s');
    /* une baleine ne traverse ni la rive ni l'île du volcan ; deux éléphants ne s'emboîtent pas */
    const Planete = __ev('Planete'),
      Baleine = __ev('Baleine'),
      troupeau = __ev('savaneEtLagune').G;
    let vues = 0,
      dansLaTerre = 0,
      couples = 0,
      emboites = 0;
    for (let i = 0; i < 1500; i++) {
      if (troupeau) __ev('faceAuCiel').copy(troupeau.M[0].p);
      __frame(0.15);
      if (i % 5 || i < 100) continue;
      for (const b of __ev('contemplation').whales) {
        const cote = b.p.clone().cross(b.h),
          k = 0.85 * (b.sc || 1),
          lieu = ([a, c]) =>
            b.p
              .clone()
              .addScaledVector(b.h, a * k)
              .addScaledVector(cote, c * k)
              .normalize();
        vues++;
        if (Baleine.CORPS.some(x => Planete.altitude(lieu(x)) > -0.004)) dansLaTerre++;
      }
      const M = troupeau ? troupeau.M.filter(e => !e.petit) : [];
      for (const e of M)
        for (const o of M)
          if (e !== o) {
            couples++;
            if (e.p.angleTo(o.p) < 0.06) emboites++;
          }
    }
    /* les grues à terre gardent un corps d'écart */
    const grues = __ev('tourbiere').G || [];
    let serrees = 0,
      paires = 0;
    for (let i = 0; i < 400 && grues.length; i++) {
      __ev('faceAuCiel').copy(grues[0].p);
      __frame(0.15);
      if (i < 100 || i % 5) continue;
      const aTerre = grues.filter(g => ['marche', 'fouille', 'danse', 'dort'].includes(g.st) && !g.pe);
      for (const e of aTerre)
        for (const o of aTerre)
          if (e !== o) {
            paires++;
            if (e.p.angleTo(o.p) < 0.026) serrees++;
          }
    }
    if (serrees > paires * 0.05) defauts.push(`grues emboîtées ${serrees} fois sur ${paires}`);
    if (dansLaTerre > vues * 0.12) defauts.push(`baleine dans la terre ${dansLaTerre} fois sur ${vues}`);
    if (emboites > couples * 0.02) defauts.push(`éléphants emboîtés ${emboites} fois sur ${couples}`);
    return {
      defauts,
      baleines: [dansLaTerre, vues],
      elephants: [emboites, couples],
      grues: [serrees, paires],
      castors: [...pietine.values()].map(a => +a.max.toFixed(1)),
      ibis: [vus, +pire.toFixed(2)]
    };
  });
  console.log(JSON.stringify(r));
  await h.end();
  if (r.defauts.length) process.exit(1);
});
