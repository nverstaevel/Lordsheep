const _ka = new V3(),
  _kb = new V3(),
  _kc = new V3();

const ceNom = {
  sheep: 'une vieille brebis',
  deer: 'une vieille biche',
  stag: 'un grand cerf',
  wolf: 'un vieux loup',
  camel: 'un vieux dromadaire',
  lapin: 'un lapin',
  renard: 'un vieux renard',
  tronc: 'un grand arbre',
  eleph: 'une vieille matriarche',
  proie: 'une bête du troupeau'
};

/* --- vieillir, se coucher, être veillé --- */

/* --- vautours --- */

/* --- vers et merles --- */

const vgBusy = q => arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(0.014)) || rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.02));

/* --- l'étincelle : suivre une vie, de corps en corps --- */
const CEN = {
  plante: 'plantes',
  bete: 'herbi',
  pred: 'pred',
  reste: 'restes',
  rapace: 'decomp',
  crotte: 'decomp',
  boule: 'decomp',
  sol: 'sol',
  graine: 'plantes',
  arbre: 'plantes'
};
const ceMots = { sheep: 'un mouton', deer: 'une biche', stag: 'un cerf', camel: 'un dromadaire' };

/* --- départ et simulation --- */
function departDuCercleDeVie() {
  cercleDeVie.recommencer();
  if (!ruisseaux.on || !relief.on || !eauDuMonde.on) return;
  cercleDeVie.on = 1;
  cercleDeVie.fl0 = reveries.fl.length;
  const m = relief.L.filter(m => m.top).sort((a, b) => b.h - a.h)[0],
    c = m ? m.top : contemplation.vc,
    gite = i => {
      for (let k = 0; k < 200; k++) {
        const q = Sphere.decaler(c, rnd(0.03, 0.12), rnd(0, TAU), new V3());
        if (
          Planete.altitude(q) > 0.1 &&
          !Planete.estMouille(q, 0.01) &&
          !relief.S.some(t => t.p.dot(q) > Math.cos(0.016)) &&
          !cercleDeVie.V.some(v => v.r.dot(q) > Math.cos(0.03))
        )
          return q;
      }
      return c.clone();
    };
  for (let i = 0; i < cercleDeLaVie.vaut; i++) {
    const r = gite(i),
      p = Sphere.decaler(contemplation.vc, 0.3, i, new V3());
    cercleDeVie.V.push(
      new Vautour({
        id: i,
        p,
        h: Sphere.capAuHasard(p),
        c: contemplation.vc.clone(),
        a: 0,
        alt: 3,
        st: 'vol',
        t: 0,
        sc: rnd(1, 4),
        rt: rnd(5, 30),
        r,
        ph: rnd(0, 9)
      })
    );
  }
  {
    const r = gite(9);
    cercleDeVie.J = new Gypaete({ p: r.clone(), h: Sphere.capAuHasard(r), c: r.clone(), a: 0, alt: 2, st: 'vol', t: 0, sc: 3, r, n: 0 });
  }
  for (let i = 0; i < cercleDeLaVie.bous; i++) {
    const h = pick(betes.herds),
      p = Sphere.autourDe(h ? h.c : contemplation.vc, 0.25, Planete.convientAuxFleurs, 40) || contemplation.vc.clone();
    cercleDeVie.B.push(new Bousier({ p: p.clone(), h: Sphere.capAuHasard(p), st: 'repos', t: rnd(2, 20), y: 0, k: 0, ph: rnd(0, 9) }));
  }
  for (let i = 0; i < cercleDeLaVie.merle; i++) {
    const t =
      pick(
        arbres.filter(t => t.amt >= 1.5 && t.p.dot(contemplation.vc) > Math.cos(i < 3 ? 0.6 : 3.2) && !cercleDeVie.M.some(m => m.tr === t))
      ) || pick(arbres);
    cercleDeVie.M.push(
      new Merle({ p: t.p.clone(), h: Sphere.capAuHasard(t.p), tr: t, st: 'arbre', t: rnd(2, 12), y: 0, id: i, fe: i % 2, ph: rnd(0, 9) })
    );
  }
  for (let i = 0; i < cercleDeLaVie.piss * 0.7; i++) {
    const q =
      i % 2 ? Sphere.autourDe(contemplation.vc, 0.5, Planete.convientAuxFleurs, 20) : Sphere.chercherLieu(Planete.convientAuxFleurs, 60);
    if (q) {
      const o = cercleDeVie.pissenlit(q);
      o.st = pick(['ros', 'fl', 'cl']);
      o.t = rnd(0, 12);
      o.k = 1;
      o.n = o.st === 'cl' ? 1 : 0;
    }
  }
  for (let i = 0; i < cercleDeLaVie.ronce; i++) {
    const q =
      i < 4
        ? Sphere.autourDe(contemplation.vc, 0.55, Planete.estLibrePourPousser, 60)
        : Sphere.chercherLieu(Planete.estLibrePourPousser, 200);
    if (q) cercleDeLaVie.ronceCe(q, 1);
  }
  for (const e of [...betes.flock, ...contemplation.walkers, ...betes.wolves]) cercleDeLaVie.vieillir(e, e.lamb);
  cercleDeVie.mT = rnd(40, 80);
}
const CEV = { chasse: ['feast', 'foxmeal', 'owleat', 'eaglecatch', 'foxmouse', 'oursaumon'] };
function vieDuCercleDeVie(dt) {
  if (!cercleDeVie.on || relief.play) return;
  cercleDeVie.vivreLesAges(dt);
  cercleDeVie.vivreVautours(dt);
  cercleDeVie.vivreGypaete(dt);
  cercleDeVie.vivreBousiers(dt);
  cercleDeVie.lieuEnMer(dt);
  cercleDeVie.vivreNecrophores(dt);
  cercleDeVie.vivreTroncs(dt);
  cercleDeLaVie.sourdre(dt);
  cercleDeVie.vivreLEtincelle(dt);
  if ((cercleDeVie.tk += dt) > 1) {
    const d = cercleDeVie.tk;
    cercleDeVie.tk = 0;
    cercleDeVie.nourrirLeSol(d);
    cercleDeLaVie.vivreRonds(d);
    const F = cercleDeVie.fa;
    F.lum = (F.lum || 0) + 0.5 * ecosysteme.grow * Math.max(0.1, contemplation.vc.dot(directionDuSoleil)) * d;
    for (const e of betes.flock) if (e.st === 'graze' && !e.moving) F.broute = (F.broute || 0) + 0.03 * d;
    for (const r of lapins) if (r.job) F.broute = (F.broute || 0) + 0.02 * d;
    F.feuille = (F.feuille || 0) + (ecosysteme.si === 2 ? 0.45 : 0.06) * d;
    F.nourrit = (F.nourrit || 0) + 0.16 * ecosysteme.grow * d;
    for (const k of CEV.chasse) {
      const n = betes.evN[k] || 0,
        o = cercleDeVie.ev[k] ?? n;
      if (n > o) F.chasse = (F.chasse || 0) + (n - o) * 1.6;
      if (k === 'feast' && n > o) F.mort = (F.mort || 0) + 1;
      cercleDeVie.ev[k] = n;
    }
    for (const k of CEF) {
      cercleDeVie.fx[k] =
        (cercleDeVie.fx[k] || 0) + ((F[k] || 0) / d - (cercleDeVie.fx[k] || 0)) * Math.min(1, d * (F[k] > 0.6 ? 0.5 : 0.035));
      F[k] = 0;
    }
  }
}
/* --- rendu --- */
const ceVg = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.06, 10, 8), '#a9814f', Forme.place(0, 0.075, 0, 0.85, 0.85, 1.35)],
    [Forme.boite(0.075, 0.012, 0.085), '#4a3a30', Forme.place(0, 0.06, -0.105)],
    [Forme.sphere(0.036, 9, 7), '#f6efe2', Forme.place(0, 0.11, 0.06, 1.15, 0.7, 0.9)],
    [Forme.cylindre(0.013, 0.016, 0.07, 6), '#eadcd2', Forme.place(0, 0.137, 0.078, 1, 1, 1, 0.5)],
    [Forme.sphere(0.022, 8, 6), '#f0e4da', Forme.place(0, 0.168, 0.098, 0.9, 0.85, 1.15)],
    [Forme.cone(0.011, 0.036, 5), '#5a5048', Forme.place(0, 0.16, 0.128, 1, 1, 1, 2)],
    [Forme.sphere(0.0055, 5, 4), '#111111', Forme.place(0.017, 0.173, 0.106)],
    [Forme.sphere(0.0055, 5, 4), '#111111', Forme.place(-0.017, 0.173, 0.106)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8b8378', Forme.place(0.022, 0.02, 0.005)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8b8378', Forme.place(-0.022, 0.02, 0.005)]
  ]),
  6,
  0.01
);
const ceGg = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.055, 10, 8), '#d98a3c', Forme.place(0, 0.075, 0, 0.85, 0.9, 1.4)],
    [Forme.boite(0.06, 0.012, 0.13), '#3b3a44', Forme.place(0, 0.07, -0.125)],
    [Forme.sphere(0.04, 8, 6), '#3b3a44', Forme.place(0, 0.09, -0.03, 1, 0.7, 1.3)],
    [Forme.sphere(0.028, 9, 7), '#f3d9ae', Forme.place(0, 0.125, 0.075, 0.95, 0.95, 1.15)],
    [Forme.boite(0.05, 0.009, 0.03), '#1c1a1e', Forme.place(0, 0.133, 0.092)],
    [Forme.cone(0.011, 0.035, 5), '#4a4450', Forme.place(0, 0.118, 0.115, 1, 1, 1, 2)],
    [Forme.cone(0.007, 0.03, 4), '#1c1a1e', Forme.place(0, 0.096, 0.1, 1, 1, 1, Math.PI)],
    [Forme.sphere(0.006, 5, 4), '#e8432e', Forme.place(0.02, 0.13, 0.09)],
    [Forme.sphere(0.006, 5, 4), '#e8432e', Forme.place(-0.02, 0.13, 0.09)],
    [Forme.cylindre(0.008, 0.009, 0.05, 5), '#e6b070', Forme.place(0.02, 0.02, 0.005)],
    [Forme.cylindre(0.008, 0.009, 0.05, 5), '#e6b070', Forme.place(-0.02, 0.02, 0.005)]
  ]),
  1,
  0.009
);

const ceVL = Forme.enNombreAvecContour(cercleDeVie.aile(1, '#a9814f', '#4a3a30'), 6, 0.008),
  ceVR = Forme.enNombreAvecContour(cercleDeVie.aile(-1, '#a9814f', '#4a3a30'), 6, 0.008),
  ceGL = Forme.enNombreAvecContour(cercleDeVie.aile(1, '#4a4856', '#33323c'), 1, 0.008),
  ceGR = Forme.enNombreAvecContour(cercleDeVie.aile(-1, '#4a4856', '#33323c'), 1, 0.008),
  ceOs = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.01, 0.01, 0.12, 6), '#f6f0e4', Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.017, 6, 5), '#f6f0e4', Forme.place(0, 0, 0.06)],
      [Forme.sphere(0.017, 6, 5), '#f6f0e4', Forme.place(0, 0, -0.06)]
    ]),
    3,
    0.008
  );
const ceBg = Forme.enNombreAvecContour(
    Forme.assembler([
      /* le bousier : élytres cannelés, large tête en pelle */
      [Forme.sphere(0.03, 10, 8), '#26303c', Forme.place(0, 0.02, -0.004, 0.95, 0.7, 1.2)],
      [Forme.sphere(0.0235, 9, 6), '#1f2833', Forme.place(0, 0.0205, 0.022, 1.08, 0.72, 0.7)],
      [Forme.sphere(0.0145, 8, 5), '#1b222b', Forme.place(0, 0.016, 0.042, 1.25, 0.55, 0.85)],
      ...[-1, 0, 1].map(k => [
        Forme.sphere(0.029, 8, 6),
        '#4b6076',
        Forme.place(k * 0.0118, 0.0215 - 0.0013 * k * k, -0.0045, 0.045, 0.7 - 0.035 * k * k, 1.12 - 0.1 * k * k)
      ]),
      ...Modelage.pattes(3, { z0: 0.026, dz: 0.022, x: 0.018, y: 0.014, X: 0.052, h: 0.027, e: 0.35, r: 0.0031, c: '#1b222b' })
    ]),
    8,
    0.006
  ),
  ceNg = Forme.enNombreAvecContour(
    Forme.assembler([
      /* le nécrophore : deux bandes de feu sur les élytres, des antennes à bouton */
      [Forme.sphere(0.024, 10, 7), '#1d1a1a', Forme.place(0, 0.015, -0.002, 0.95, 0.68, 1.3)],
      ...[
        [0.008, 0.98],
        [-0.017, 0.83]
      ].map(([z, s]) => [Forme.sphere(0.0236, 11, 7), '#f08a24', Forme.place(0, 0.0165, z, s, 0.66 * s, 0.17)]),
      [Forme.sphere(0.0165, 9, 6), '#1d1a1a', Forme.place(0, 0.0155, 0.026, 1.05, 0.62, 0.65)],
      [Forme.sphere(0.01, 7, 5), '#1d1a1a', Forme.place(0, 0.014, 0.038)],
      ...Modelage.pattes(3, { z0: 0.024, dz: 0.017, x: 0.014, y: 0.012, X: 0.042, h: 0.022, e: 0.4, r: 0.0025, c: '#1d1a1a' }),
      ...Modelage.antennes(0.005, 0.018, 0.045, 0.016, 0.0011, '#1d1a1a', { leve: 0.3, ouvre: 0.7 }),
      ...[1, -1].map(k => [Forme.sphere(0.0026, 5, 4), '#f08a24', Forme.place(k * 0.0155, 0.022, 0.061)])
    ]),
    12,
    0.006
  ),
  ceBo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 9, 7), '#7a5a34', Forme.place(0, 0, 0)],
      [Forme.sphere(0.012, 5, 4), '#8d6c42', Forme.place(0.02, 0.02, 0.005)],
      [Forme.sphere(0.012, 5, 4), '#674a29', Forme.place(-0.018, -0.012, 0.018)]
    ]),
    8,
    0.006
  ),
  ceCr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 6, 5), '#6b4d2c', Forme.place(0, 0.01, 0, 1.1, 0.7, 1)],
      [Forme.sphere(0.015, 6, 5), '#7a5a34', Forme.place(0.02, 0.008, 0.008, 1, 0.7, 1)],
      [Forme.sphere(0.014, 6, 5), '#5d4225', Forme.place(-0.016, 0.008, 0.012, 1, 0.7, 1)]
    ]),
    16,
    0.005
  );
const ceWg = Forme.enNombreAvecContour(
  Forme.assembler(
    [0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.011 - (i === 4 ? 0.002 : 0), 6, 5),
      i === 2 ? '#e8958c' : '#d9776d',
      Forme.place(0.006 * Math.sin(i * 1.6), 0.012 + i * 0.013, 0.004 * i)
    ])
  ),
  10,
  0.005
);
const ceMm = cercleDeVie.geometrie('#22222a'),
  ceMf = cercleDeVie.geometrie('#6b5138'),
  ceML = cercleDeVie.matiere(1),
  ceMR = cercleDeVie.matiere(-1);
const ceMo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 7), '#ffffff', Forme.place(0, 0, 0, 1, 0.42, 1.5)],
      [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.place(0, 0.005, 0.15, 1, 0.6, 1.1)]
    ]),
    14,
    0.009
  ),
  ceFe = Forme.enNombre(Forme.assembler([[Forme.sphere(0.02, 5, 3), '#ffffff', Forme.place(0, 0, 0, 1, 0.18, 1.7)]]), 72);
const ceTe = Forme.enNombre(
  Forme.assembler([[Forme.sphere(0.3, 14, 5), '#5a3d26', Forme.place(0, 0, 0, 1, 0.035, 1)]]),
  26,
  new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false })
);
const ceLg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.055, 0.07, 0.52, 8), '#ffffff', Forme.place(0, 0.05, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.056, 0.056, 0.012, 8), '#e8cfa0', Forme.place(0, 0.05, 0.262, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.016, 0.022, 0.12, 5), '#ffffff', Forme.place(0.05, 0.1, 0.06, 1, 1, 1, 0.5)]
    ]),
    8,
    0.012
  ),
  ceLm = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.05, 7, 5), '#6fae3f', Forme.place(0, 0.098, 0.02, 1.05, 0.32, 2.6)],
      [Forme.sphere(0.035, 7, 5), '#83c24d', Forme.place(0.03, 0.09, -0.14, 1, 0.35, 1.5)]
    ]),
    8
  ),
  /* un brin dans le bec */
  ceBrin = Forme.enNombre(
    (() => {
      const g = new THREE.CylinderGeometry(0.0028, 0.0028, 0.085, 4);
      g.rotateZ(Math.PI / 2);
      return Forme.assembler([[g, '#b08a52', Forme.place(0, 0, 0)]]);
    })(),
    6
  ),
  ceCh = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.009, 0.012, 0.036, 6), '#f6ecd6', Forme.place(0, 0.016, 0)],
      [new THREE.SphereGeometry(0.026, 9, 5, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.place(0, 0.03, 0, 1, 0.8, 1)]
    ]),
    64,
    0.006
  );
const cePf = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.boite(0.012, 0.004, 0.06),
        i % 2 ? '#5fae3e' : '#4f9a36',
        matriceTournee(Math.cos((i * TAU) / 6) * 0.03, 0.008, Math.sin((i * TAU) / 6) * 0.03, 1, 1, 1, -0.25, Math.PI / 2 - (i * TAU) / 6)
      ])
    ),
    56
  ),
  cePt = Forme.enNombre(Forme.assembler([[Forme.cylindre(0.0045, 0.005, 0.12, 5), '#8fc26a', Forme.place(0, 0.06, 0)]]), 56),
  cePh = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 6), '#ffffff', Forme.place(0, 0, 0, 1, 0.55, 1)],
      [Forme.sphere(0.014, 7, 5), '#ffffff', Forme.place(0, 0.009, 0, 1, 0.7, 1)]
    ]),
    56,
    0.005
  ),
  cePc = Forme.enNombre(
    new THREE.IcosahedronGeometry(0.036, 1),
    56,
    new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#8a94a0', transparent: true, opacity: 0.62, depthWrite: false })
  ),
  ceGr = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0022, 0.0022, 0.03, 3), '#8a7a5a', Forme.place(0, -0.012, 0)],
      [Forme.cone(0.017, 0.01, 7), '#ffffff', Forme.place(0, 0.008, 0, 1, 1, 1, Math.PI)],
      [Forme.sphere(0.004, 4, 3), '#5a4a32', Forme.place(0, -0.028, 0)]
    ]),
    48
  );
const ceRg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.11, 10, 7), '#ffffff', Forme.place(0, 0.075, 0, 1.1, 0.85, 1.1)],
      [Forme.sphere(0.085, 9, 7), '#eaf3e0', Forme.place(0.1, 0.06, 0.03, 1, 0.85, 1)],
      [Forme.sphere(0.085, 9, 7), '#dfeccf', Forme.place(-0.09, 0.055, -0.04, 1, 0.85, 1)],
      [Forme.sphere(0.07, 9, 7), '#f2f8ea', Forme.place(-0.02, 0.06, 0.1, 1, 0.85, 1)],
      [Forme.cylindre(0.005, 0.007, 0.17, 4), '#8a6248', Forme.place(0.05, 0.13, -0.05, 1, 1, 1, 0.7)],
      [Forme.cylindre(0.005, 0.007, 0.15, 4), '#8a6248', Forme.place(-0.06, 0.13, 0.03, 1, 1, 1, -0.6)]
    ]),
    14,
    0.011
  ),
  ceRb = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.place(0, 0, 0)],
      [Forme.sphere(0.009, 5, 4), '#ffffff', Forme.place(0.008, 0.007, 0.003)]
    ]),
    170
  );
const ceGm = (() => {
    const g = new THREE.Group(),
      geo = Forme.assembler([
        [Forme.sphere(0.05, 12, 9), '#ffffff', Forme.place(0, 0, 0)],
        [Forme.cone(0.044, 0.11, 12), '#ffffff', Forme.place(0, 0.066, 0)]
      ]),
      m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd24a' })),
      h = new THREE.Mesh(geo, Forme.matiereDuContour(0.012)),
      z = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: '#ffb81f', transparent: true, opacity: 0.7, depthWrite: false, depthFunc: THREE.GreaterDepth })
      );
    z.renderOrder = 998;
    z.scale.setScalar(1.15);
    g.add(m, h, z);
    g.visible = false;
    g.matrixAutoUpdate = false;
    scene.add(g);
    return g;
  })(),
  ceGs = glowSprite('#ffd76a');
const ceAll = [
  ceVg,
  ceGg,
  ceVL,
  ceVR,
  ceGL,
  ceGR,
  ceOs,
  ceBg,
  ceNg,
  ceBo,
  ceCr,
  ceWg,
  ceMm,
  ceMf,
  ceML,
  ceMR,
  ceMo,
  ceFe,
  ceTe,
  ceLg,
  ceLm,
  ceCh,
  ceBrin,
  cePf,
  cePt,
  cePh,
  cePc,
  ceGr,
  ceRg,
  ceRb
];
const ceMC = {
    eleph: '#a8a09a',
    sheep: '#efe6d8',
    deer: '#b87a45',
    stag: '#a5683a',
    wolf: '#7d8592',
    camel: '#cfa468',
    lapin: '#b9a183',
    renard: '#d9773a',
    proie: '#d8c8b4'
  },
  ceCo = {};
for (const k in ceMC) ceCo[k] = new THREE.Color(ceMC[k]);
const ceHC = cercleDeVie.couleurs('#d98a2b', '#e8d3a8', '#c4452a', '#f0b04a'),
  ceFC = cercleDeVie.couleurs('#d98a2b', '#c4572a', '#8fae4a', '#e3b23c'),
  [ceCw, ceCy, ceCn, ceCg, ceCr0, ceCb, ceCt, ceCm] = cercleDeVie.couleurs(
    '#ffffff',
    '#ffcf1f',
    '#3c7a3a',
    '#7fae5a',
    '#d8433a',
    '#2f2340',
    '#8a5f3c',
    '#6d5a44'
  );
function dessinDuCercleDeVie(rdt, now) {
  const G = cercleDeVie.on ? cercleDeVie.G : null;
  ceGm.visible = !!G;
  if (!G) ceGs.material.opacity = 0;
  for (const m of ceAll) m.count = 0;
  if (!cercleDeVie.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Regard.cone(0.8),
    see = p => p.dot(vc) > cv && !Regard.estCache(p),
    put = Dessin.ajouterSiPlace,
    loc = (x, y, z, s, c, m, ry = 0, rx = 0) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return;
      _zW.compose(_ka.set(x, y, z), _kq.setFromEuler(_ke.set(rx, ry, 0)), _kb.set(s, s, s));
      m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      if (c) m.setColorAt(i, c);
      m.count++;
    };
  for (const o of cercleDeVie.T)
    if (see(o.p)) {
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.012, (0.35 + 0.65 * clamp(o.k, 0, 1)) * o.v * 0.85);
      put(ceTe);
    }
  for (const c of betes.carcass) {
    if (!c.who || c.t < 60 || !see(c.p)) continue;
    const k = clamp((c.t - 60) / 70, 0, 1),
      z = (c.z || 1) * (c.who === 'sheep' ? 1.05 : c.who === 'wolf' ? 0.85 : 0.8);
    Dessin.repereEn(
      c.p,
      Dessin.tourDeFace(c.p, c.h),
      Planete.rayonDuSol(c.p) + 0.015 * k - 0.03 * (1 - k),
      z * (0.7 + 0.3 * k),
      0,
      0,
      0,
      0.35 + 0.65 * k
    );
    put(ceMo, ceCo[c.who] || ceCo.proie);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4;
      loc(Math.cos(a) * 0.085, 0.042 - 0.012 * (i % 3), Math.sin(a) * 0.14, 1, ceFC[i % 4], ceFe, a, 0.2);
    }
  }
  for (const n of cercleDeVie.N) {
    if (!see(n.p)) continue;
    const k = clamp((n.t - 12) / 30, 0, 1);
    Dessin.repereEn(n.p, Dessin.tourDeFace(n.p, n.h), Planete.rayonDuSol(n.p) + 0.012 - 0.05 * k, 0.42 * (1 - 0.3 * k));
    put(ceMo, ceCo[n.who] || ceCo.lapin);
    for (const b of n.b) {
      Sphere.decaler(n.p, b.d, b.a, _ka);
      _kb.crossVectors(n.p, _ka).normalize();
      Dessin.repereEn(_kc.copy(_ka), _kb, Planete.rayonDuSol(_ka), 1.15);
      put(ceNg);
    }
  }
  const ois = (v, B, L, Rr, sc, i0) => {
    if (!see(v.p) && v.alt < 1) return;
    const fl = v.alt > 0.06 || v.st === 'desc',
      g = v.st === 'sol' || v.st === 'mange',
      eat = g && !(v.sp > 0),
      bat =
        (v.st === 'desc' && v.alt < 0.6) || (v.st === 'monte' && v.alt < 2)
          ? Math.sin(now * 9 + (v.id || 0)) * 0.55
          : -0.12 + 0.05 * Math.sin(now * 1.1 + (v.id || 0));
    Dessin.repereEn(
      v.p,
      Dessin.tourDeFace(v.p, v.h),
      hauteurDesPattes(v, v.alt) + (fl ? 0 : 0.002),
      sc,
      fl ? (v.st === 'desc' && v.alt > 0.5 ? 0.25 : 0) : eat ? 0.55 + 0.22 * Math.sin(now * 5 + (v.id || 0) * 2) : 0,
      fl ? 0.22 : 0
    );
    const i = put(B);
    if (i < 0) return;
    const sp = v.sp > 0 ? Math.min(1, v.sp * 3, (1.7 - v.sp) * 5) : 0;
    Dessin.aile(L, i, 1, fl ? -bat : sp > 0 ? 0.35 * sp + (1 - sp) * -1.25 : -1.25, 0.092, !fl && sp < 0.5);
    Dessin.aile(Rr, i, -1, fl ? -bat : sp > 0 ? 0.35 * sp + (1 - sp) * -1.25 : -1.25, 0.092, !fl && sp < 0.5);
    L.count = Rr.count = B.count;
  };
  for (const v of cercleDeVie.V) ois(v, ceVg, ceVL, ceVR, 2.3);
  const j = cercleDeVie.J;
  if (j) {
    ois(j, ceGg, ceGL, ceGR, 2.2);
    if (j.porte) {
      Dessin.repereEn(j.p, Dessin.tourDeFace(j.p, j.h), hauteurDesPattes(j, j.alt) + 0.02, 1.3);
      put(ceOs);
    }
    if (j.os) {
      Dessin.repereEn(j.os.p, _kc.copy(directionStable(j.os.p)), j.os.y, 1.3, now * 9);
      put(ceOs);
    }
  }
  for (const d of cercleDeVie.D)
    if (!(d.by && ['boule'].includes(d.by.st) && d.by.k > 0.7) && see(d.p)) {
      Dessin.repereEn(d.p, _kc.set(0, 1, 0), Planete.rayonDuSol(d.p), 1.15);
      put(ceCr);
    }
  for (const b of cercleDeVie.B) {
    if (b.st === 'dort' || !see(b.p)) continue;
    const ro = b.st === 'roule',
      da = b.st === 'danse',
      g = Planete.rayonDuSol(b.p),
      bk = b.st === 'boule' ? b.k : ro || da ? 1 : b.st === 'enterre' ? b.k : 0;
    if (bk > 0.05) {
      _ka
        .copy(b.p)
        .addScaledVector(b.h, da ? 0 : 0.0062)
        .normalize();
      Dessin.repereEn(
        _kc.copy(_ka),
        b.h,
        Planete.rayonDuSol(_ka) + (b.st === 'enterre' ? -0.05 + 0.085 * b.k : 0.036),
        1.15 * (0.4 + 0.6 * bk),
        ro ? b.ro || 0 : 0
      );
      put(ceBo);
    }
    _kc.copy(b.h);
    if (ro) _kc.negate();
    Dessin.repereEn(
      b.p,
      _kc,
      g + b.y + (da ? 0.075 : 0),
      1.25,
      ro ? 0.75 : b.st === 'vole' ? -0.3 : 0,
      b.st === 'vole' ? 0.2 * Math.sin(now * 40) : 0,
      ro ? 0.12 * Math.sin(now * 9) : 0
    );
    put(ceBg);
  }
  for (const w of cercleDeVie.W)
    if (w.k > 0.05 && see(w.p)) {
      const t = w.tir && !w.pris;
      Dessin.repereEn(
        w.p,
        Dessin.tourDeFace(w.p, w.h),
        Planete.rayonDuSol(w.p) - 0.06 * (1 - w.k),
        1.05,
        0.35 * Math.sin(now * 1.4 + w.t),
        0,
        now * 0.3,
        t ? 1.3 + 0.5 * Math.abs(Math.sin(now * 5)) : 0.75 + 0.2 * Math.sin(now * 2)
      );
      put(ceWg);
    }
  for (const m of cercleDeVie.M) {
    if (!see(m.p)) continue;
    const fl = m.st === 'vole',
      t = m.tir > 0;
    Dessin.repereEn(
      m.p,
      Dessin.tourDeFace(m.p, m.h),
      m.y + (m.run ? Math.abs(Math.sin(now * 13)) * 0.015 : 0),
      1.5,
      fl
        ? 0.1
        : t
          ? 0.25 - 0.45 * Math.abs(Math.sin(now * 5))
          : m.ch > 0
            ? -0.4
            : m.st === 'baies'
              ? 0.3 * Math.max(0, Math.sin(now * 6))
              : m.run
                ? 0.15
                : -0.12,
      !fl && !m.run && m.st === 'sol' ? 0.3 * Math.sin(now * 0.9 + m.ph) : 0
    );
    const B = m.fe ? ceMf : ceMm;
    if (put(B) < 0) continue;
    if (m.brin) loc(0.006, 0.076, 0.069, 1, null, ceBrin, 0.25);
    const i = ceML.count++;
    ceMR.count = ceML.count;
    const a = fl ? Math.sin(now * 24 + m.id) * 0.9 : -1.2;
    Dessin.aile(ceML, i, 1, a, 0.055, !fl);
    Dessin.aile(ceMR, i, -1, a, 0.055, !fl);
    const c = m.fe ? ceCm : ceCb;
    ceML.setColorAt(i, c);
    ceMR.setColorAt(i, c);
  }
  for (const l of cercleDeVie.L) {
    if (!l.on || !see(l.p)) continue;
    const u = l.t / l.life,
      a = clamp(l.t / 1.2, 0, 1),
      f = clamp((u - 0.75) / 0.25, 0, 1);
    Dessin.repereEn(l.p, Dessin.tourDeFace(l.p, l.h), Planete.rayonDuSol(l.p) - 0.05 * f, l.s * a, 0, 0, 0, 1 - 0.55 * f);
    put(ceLg, _zc.copy(ceCt).lerp(ceCm, u));
    if (u > 0.18) {
      _zM.multiply(_lm.makeScale(1, clamp((u - 0.18) * 4, 0.05, 1), 1));
      put(ceLm);
    }
    Dessin.repereEn(l.p, Dessin.tourDeFace(l.p, l.h), Planete.rayonDuSol(l.p) - 0.05 * f, l.s);
    for (const [z, an, s, t0] of l.m) {
      const k = clamp((l.t - 45 - t0 * 150) / 14, 0, 1) * (1 - f) * (ecosysteme.si === 3 ? 0.35 : 1);
      if (k > 0.02) loc(Math.sin(an) * 0.062, 0.05 + Math.cos(an) * 0.052, z, s * k * 1.25, ceHC[(z * 40) & 3], ceCh);
    }
  }
  for (const o of cercleDeVie.P) {
    if (o.k < 0.03 || !see(o.p)) continue;
    const h = o.st === 'ros' ? 0 : o.st === 'fl' ? clamp(o.t / 4, 0, 1) * 0.8 : 1,
      bd = 0.1 * leVent * Math.sin(now * 2 + o.ph) + rafaleEn(o.p) * 0.35,
      nu = o.st === 'fl' ? (Horloge.faitNuit(o.p) ? 0.55 : 1) : 0.5;
    orages.vitesse(o.p, _v5);
    Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p), 1.35 * o.sc * (0.3 + 0.7 * o.k));
    put(cePf);
    if (!h) continue;
    Dessin.repereEn(o.p, _v5, Planete.rayonDuSol(o.p), 1.35 * o.sc, bd, 0, 0, h);
    put(cePt);
    Dessin.repereEn(o.p, _v5, Planete.rayonDuSol(o.p), 1.35 * o.sc, bd);
    if (o.st === 'cl') loc(0, 0.125 * h, 0, 1, null, cePc);
    else loc(0, 0.122 * h, 0, o.st === 'nu' ? 0.4 : nu * 1.55, o.st === 'fl' ? ceCy : ceCg, cePh);
  }
  for (const g of cercleDeVie.S)
    if (see(g.p)) {
      Dessin.repereEn(
        g.p,
        _kc.set(0, 1, 0),
        hauteurDesPattes(g, g.y),
        1.35,
        0.3 * Math.sin(now * 1.7 + g.ph),
        0.3 * Math.cos(now * 1.3 + g.ph),
        now * 0.6 + g.ph
      );
      put(ceGr);
    }
  for (const r of cercleDeVie.R) {
    if (!see(r.p)) continue;
    const hv = ecosysteme.si === 3 ? 0.5 : 0,
      ot = ecosysteme.aut * (ecosysteme.si === 2 ? 1 : 0.3);
    Dessin.repereEn(
      r.p,
      Dessin.tourDeFace(r.p, r.h),
      Planete.rayonDuSol(r.p),
      1.5 * r.sc * r.k,
      0.02 * leVent * Math.sin(now * 1.5 + r.ag),
      0,
      0,
      0.8 - 0.4 * hv
    );
    put(
      ceRg,
      _zc
        .copy(ceCn)
        .lerp(ceCr0, ot * 0.45)
        .lerp(ceCw, ecosysteme.snow * 0.75)
    );
    const n = Math.round((r.fl > 0.1 ? r.fl : r.b) * 12),
      bl = r.fl > 0.1;
    for (let i = 0; i < n; i++) {
      const [a, e] = r.m[i],
        q = 0.118;
      loc(
        Math.cos(a) * Math.cos(e) * q * 1.12,
        0.075 + Math.sin(e) * q * 0.86,
        Math.sin(a) * Math.cos(e) * q * 1.12,
        bl ? 1.1 : 1.25,
        bl
          ? ceCw
          : _zc
              .copy(ceCg)
              .lerp(ceCr0, clamp(r.mu * 2, 0, 1))
              .lerp(ceCb, clamp(r.mu * 2 - 1, 0, 1)),
        ceRb
      );
    }
  }
  for (const m of ceAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  if (G) {
    G.y += ((G.ty || G.y) - G.y) * Math.min(1, rdt * 7);
    const ug = G.st === 'sol';
    Dessin.repereEn(
      G.p,
      Dessin.tourDeFace(G.p, G.h),
      G.y + 0.05,
      (ug ? 0.75 : 1.15) * (1 + 0.08 * Math.sin(now * 4)),
      0,
      0.12 * Math.sin(now * 2.3),
      now
    );
    ceGm.matrix.copy(_zM);
    ceGm.matrixWorldNeedsUpdate = true;
    ceGs.position.copy(G.p).multiplyScalar(G.y + 0.08);
    ceGs.scale.setScalar(1.15 + 0.12 * Math.sin(now * 3));
    ceGs.material.opacity = 0.5;
    if (Math.random() < rdt * 2) lancerParticule(0, ceGs.position.clone(), G.p, 0, 0.4, 1.1, 0.03, '#ffe08a', -0.1);
  }
}
const _kq = new THREE.Quaternion(),
  _ke = new THREE.Euler();
/* --- le schéma --- */
const CEF = ['lum', 'broute', 'chasse', 'mort', 'mortp', 'crotte', 'recycle', 'feuille', 'humus', 'nourrit'];
const CEB = {
  plantes: [122, 34, 96, 38, 'Plantes'],
  herbi: [246, 62, 88, 38, 'Herbivores'],
  pred: [246, 124, 88, 38, 'Prédateurs'],
  restes: [152, 152, 78, 36, 'Restes'],
  decomp: [14, 128, 104, 38, 'Recycleurs'],
  sol: [14, 66, 84, 38, 'Sol nourri']
};
const CEA = [
  ['lum', 60, 26, 96, 22, 126, 36],
  ['broute', 218, 46, 240, 44, 262, 62],
  ['chasse', 300, 100, 306, 112, 300, 124],
  ['mort', 256, 100, 232, 126, 208, 152],
  ['mortp', 252, 162, 244, 174, 230, 172],
  ['crotte', 246, 88, 170, 104, 118, 138],
  ['recycle', 152, 174, 134, 178, 112, 166],
  ['feuille', 146, 72, 126, 108, 96, 128],
  ['humus', 52, 128, 48, 116, 50, 104],
  ['nourrit', 86, 66, 102, 48, 122, 54]
];

function ceDraw(now) {
  const cv = $('cycC'),
    dpr = Math.min(2, devicePixelRatio || 1),
    W = cv.clientWidth,
    k = W / 340;
  if (!W || !cercleDeVie.on) return;
  if (cv.width !== Math.round(W * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(226 * k * dpr);
  }
  const x = cv.getContext('2d');
  x.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  x.clearRect(0, 0, 340, 226);
  const N = cercleDeLaVie.comptes(),
    G = cercleDeVie.G;
  x.lineCap = 'round';
  x.save();
  x.translate(40, 30);
  x.strokeStyle = '#e0981a';
  x.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + now * 0.15;
    x.beginPath();
    x.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    x.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
    x.stroke();
  }
  x.fillStyle = '#ffcf4a';
  x.beginPath();
  x.arc(0, 0, 11, 0, TAU);
  x.fill();
  x.lineWidth = 1.3;
  x.stroke();
  x.restore();
  for (const [f, ax, ay, bx, by, cx, cy] of CEA) {
    const w = clamp(Math.sqrt(cercleDeVie.fx[f] || 0) * 4.6, 0, 6),
      c = f === 'lum' ? '#d08a12' : '#3f7d3a';
    x.beginPath();
    x.moveTo(ax, ay);
    x.quadraticCurveTo(bx, by, cx, cy);
    x.strokeStyle = '#dde3d2';
    x.lineWidth = 1.2;
    x.setLineDash([]);
    x.stroke();
    if (w < 0.3) continue;
    x.strokeStyle = c;
    x.lineWidth = Math.max(1, w);
    x.setLineDash([0.1, 7 + w]);
    x.lineDashOffset = -(now * 20) % (7.1 + w);
    x.stroke();
    x.setLineDash([]);
    const an = Math.atan2(cy - by, cx - bx),
      z = 4.5 + w * 0.5;
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - z * Math.cos(an - 0.5), cy - z * Math.sin(an - 0.5));
    x.lineTo(cx - z * Math.cos(an + 0.5), cy - z * Math.sin(an + 0.5));
    x.fill();
  }
  for (const n in CEB) {
    const [a, b, w, h, t] = CEB[n],
      on = G && G.res === n,
      r = 11,
      q = new Path2D();
    q.moveTo(a + r, b);
    q.arcTo(a + w, b, a + w, b + h, r);
    q.arcTo(a + w, b + h, a, b + h, r);
    q.arcTo(a, b + h, a, b, r);
    q.arcTo(a, b, a + w, b, r);
    q.closePath();
    x.fillStyle = '#ffffff';
    x.fill(q);
    x.save();
    x.clip(q);
    const lv = clamp(N[n][0] / N[n][1], 0.04, 1) * h;
    x.fillStyle = n === 'sol' || n === 'restes' ? '#e6d2b5' : n === 'pred' ? '#f6cfc0' : '#cfe8bd';
    x.fillRect(a, b + h - lv, w, lv);
    x.restore();
    x.strokeStyle = on ? '#b36a00' : '#8a9a78';
    x.lineWidth = on ? 3 : 1.3;
    x.stroke(q);
    x.fillStyle = '#26301f';
    x.textAlign = 'center';
    x.font = '600 12.5px Comic Neue,sans-serif';
    x.fillText(t, a + w / 2, b + h / 2 - 1);
    x.font = '11px Comic Neue,sans-serif';
    x.fillText(N[n][0], a + w / 2, b + h / 2 + 12);
    if (on) {
      x.fillStyle = '#ffc42e';
      x.beginPath();
      x.arc(a + w - 4, b + 2 + Math.sin(now * 3), 5.5, 0, TAU);
      x.fill();
      x.strokeStyle = '#8a5200';
      x.lineWidth = 1.2;
      x.stroke();
    }
  }
  x.fillStyle = '#46523a';
  x.textAlign = 'center';
  x.font = 'italic 12px Fraunces,Georgia, serif';
  x.fillText(
    cercleDeVie.tours
      ? `Tout se transmet · ${cercleDeVie.tours} cercle${cercleDeVie.tours > 1 ? 's' : ''} accompli${cercleDeVie.tours > 1 ? 's' : ''}`
      : 'Tout se transmet, rien ne se perd',
    170,
    214
  );
}
