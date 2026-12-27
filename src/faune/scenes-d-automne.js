const OTM = SUR_TELEPHONE ? { et: 32, ros: 44, ch: 6, ar: 7, br: 16 } : { et: 52, ros: 74, ch: 8, ar: 11, br: 26 };
const _o1 = new V3(),
  _o2 = new V3(),
  _o3 = new V3(),
  _o4 = new V3(),
  _oS = new THREE.Matrix4(),
  _oT = new THREE.Matrix4();
const otAut = () => ecosysteme.si === 2,
  otEl = p => p.dot(directionDuSoleil),
  otDoux = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
/* le soleil monte-t-il, vu d'ici ? */
const otMonte = p => {
  const a = (heureDuMonde / 90) * TAU;
  return p.z * Math.cos(a) - p.x * Math.sin(a) > 0;
};

/* ---------- le dortoir des étourneaux ---------- */
const otRos = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0045, 0.007, 0.5, 5), '#b9a25a', Forme.placeSimple(0, 0.25, 0)],
    [Forme.cylindre(0.014, 0.014, 0.085, 7), '#6b3f22', Forme.placeSimple(0, 0.47, 0)],
    [Forme.cylindre(0.002, 0.003, 0.05, 4), '#d8c27a', Forme.placeSimple(0, 0.53, 0)],
    [Forme.boite(0.011, 0.34, 0.003), '#a9b04e', Forme.placeSimple(0.022, 0.17, 0.004, 1, 1, 1, 0, 0.3, -0.13)],
    [Forme.boite(0.01, 0.3, 0.003), '#c9ac50', Forme.placeSimple(-0.02, 0.15, -0.006, 1, 1, 1, 0, -0.5, 0.15)]
  ]),
  OTM.ros,
  0.005
);
const otEtC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.04, 9, 7), '#2b2733', Forme.placeSimple(0, 0.04, 0, 0.85, 0.82, 1.45)],
    [Forme.sphere(0.028, 8, 6), '#2f3d4a', Forme.placeSimple(0, 0.062, 0.046)],
    [Forme.cone(0.0075, 0.034, 5), '#e2b84a', Forme.placeSimple(0, 0.06, 0.082, 1, 1, 1, Math.PI / 2)],
    [Forme.boite(0.026, 0.007, 0.042), '#1f1b26', Forme.placeSimple(0, 0.038, -0.068)],
    ...[
      [0.02, 0.062, 0.01],
      [-0.018, 0.064, -0.012],
      [0.012, 0.066, -0.03],
      [-0.026, 0.05, 0.018],
      [0.03, 0.048, -0.014],
      [-0.01, 0.07, 0.012]
    ].map(([x, y, z]) => [Forme.sphere(0.0042, 4, 3), '#efe3c8', Forme.placeSimple(x, y, z)]),
    [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(0.02, 0.068, 0.058)],
    [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(-0.02, 0.068, 0.058)]
  ]),
  OTM.et,
  0.006
);
const otEtW = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.075, 0.005, 0.042), '#25212d', Forme.placeSimple(k * 0.037, 0, 0)],
      [Forme.boite(0.045, 0.005, 0.026), '#383243', Forme.placeSimple(k * 0.09, 0, -0.006)]
    ]),
    OTM.et
  )
);
const otRive = q => {
  const h = Planete.altitude(q);
  return h > -0.013 && h < 0.007 && !Planete.estPolaire(q);
};

const otTige = r => 0.56 * 1.15 * r.s;
const otPied = r => Math.max(Planete.rayonDuSol(r.p) - 0.01, R - 0.03);
function otNuee(p) {
  const F = czFlock(p);
  F.murm = 1;
  F.k = { n: 'étourneaux', c: '#2c2833', w: '#201c26' };
  F.sp = 0.012;
  F.alt = 1.9;
  F.life = 120;
  F.n = OTM.et;
  F.birds = Array.from({ length: F.n }, (_, i) => ({ dx: rnd(-0.09, 0.09), dy: rnd(-0.09, 0.09), ph: rnd(0, 9), i }));
  contemplation.flocks.push(F);
  return F;
}
function otPlaces(D, n) {
  return Array.from({ length: n }, (_, i) => {
    const r = D.R[i % D.R.length];
    return new Etourneau({
      i,
      r,
      e: (i / D.R.length) | 0,
      p: r.p.clone(),
      y: otPied(r) + otTige(r),
      h: Sphere.capAuHasard(r.p),
      st: 'dort',
      t: 0,
      dl: 0,
      k: 1,
      ph: rnd(0, 9),
      hop: 0
    });
  });
}

/* le faucon : il plonge dans la nuée, elle s'ouvre, il recommence */
const otFaC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.06, 10, 8), '#56657a', Forme.placeSimple(0, 0.06, 0, 0.85, 0.8, 1.55)],
    [Forme.sphere(0.052, 9, 7), '#f0e8da', Forme.placeSimple(0, 0.048, 0.012, 0.86, 0.74, 1.4)],
    [Forme.sphere(0.036, 9, 7), '#3a4656', Forme.placeSimple(0, 0.082, 0.085)],
    [Forme.sphere(0.022, 7, 5), '#f4ede0', Forme.placeSimple(0, 0.066, 0.098)],
    [Forme.cone(0.009, 0.026, 5), '#e8b93c', Forme.placeSimple(0, 0.074, 0.123, 1, 1, 1, Math.PI / 2 + 0.4)],
    [Forme.sphere(0.0065, 5, 4), '#111111', Forme.placeSimple(0.026, 0.088, 0.104)],
    [Forme.sphere(0.0065, 5, 4), '#111111', Forme.placeSimple(-0.026, 0.088, 0.104)],
    [Forme.boite(0.05, 0.009, 0.1), '#4c5a6c', Forme.placeSimple(0, 0.058, -0.12)],
    [Forme.boite(0.052, 0.01, 0.012), '#e8e0d0', Forme.placeSimple(0, 0.058, -0.165)]
  ]),
  1,
  0.008
);
const otFaW = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.1, 0.008, 0.075), '#56657a', Forme.placeSimple(k * 0.05, 0, 0)],
      [Forme.boite(0.1, 0.007, 0.05), '#435062', Forme.placeSimple(k * 0.14, 0, -0.016, 1, 1, 1, 0, k * 0.25)],
      [Forme.cone(0.024, 0.1, 4), '#333e4d', Forme.placeSimple(k * 0.22, 0, -0.045, 1, 1, 0.3, 0, 0, (k * -Math.PI) / 2)]
    ]),
    1,
    0.006
  )
);

/* ---------- les champignons d'une nuit, la limace et la vesse-de-loup ---------- */
const otDem = (r, w, h) => new THREE.SphereGeometry(r, w, h, 0, TAU, 0, Math.PI / 2);
const OTG = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 7), '#efe2c6', Forme.placeSimple(0, 0.024, 0, 1, 1.15, 1)],
      [Forme.cylindre(0.017, 0.023, 0.05, 8), '#eadcbd', Forme.placeSimple(0, 0.045, 0)],
      [Forme.cylindre(0.045, 0.04, 0.014, 12), '#d9cf96', Forme.placeSimple(0, 0.068, 0)],
      [otDem(0.052, 12, 6), '#8a4f28', Forme.placeSimple(0, 0.072, 0, 1, 0.74, 1)],
      [otDem(0.028, 9, 4), '#a5683a', Forme.placeSimple(0.008, 0.092, 0.008, 1, 0.66, 1)]
    ]),
    24,
    0.006
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.034, 0.07, 10), '#f2b030', Forme.placeSimple(0, 0.038, 0, 1, 1, 1, Math.PI)],
      [new THREE.TorusGeometry(0.03, 0.0085, 6, 12), '#ffc848', Forme.placeSimple(0, 0.073, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.02, 0.044, 8), '#f0a828', Forme.placeSimple(0.04, 0.023, 0.014, 1, 1, 1, Math.PI, 0, 0.2)],
      [new THREE.TorusGeometry(0.017, 0.0055, 5, 10), '#ffcf5a', Forme.placeSimple(0.044, 0.045, 0.014, 1, 1, 1, Math.PI / 2)]
    ]),
    24,
    0.005
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.011, 0.1, 7), '#f7f2e8', Forme.placeSimple(0, 0.05, 0)],
      [Forme.sphere(0.026, 9, 8), '#f4eee2', Forme.placeSimple(0, 0.092, 0, 0.85, 1.6, 0.85)],
      [Forme.cylindre(0.0235, 0.025, 0.012, 10), '#7a6a64', Forme.placeSimple(0, 0.06, 0)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.cone(0.0055, 0.013, 4),
        '#c9ab86',
        matriceTournee(0.0215 * Math.cos(i * 2.4), 0.075 + i * 0.0052, 0.0215 * Math.sin(i * 2.4), 1, 1, 1, 0, 0, -0.9 * Math.cos(i * 2.4))
      ])
    ]),
    24,
    0.005
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 10, 8), '#efe6d4', Forme.placeSimple(0, 0.034, 0, 1, 0.95, 1)],
      [Forme.cylindre(0.014, 0.019, 0.02, 8), '#e2d6c0', Forme.placeSimple(0, 0.008, 0)],
      [Forme.sphere(0.0075, 6, 4), '#8a7350', Forme.placeSimple(0, 0.064, 0, 1, 0.5, 1)]
    ]),
    24,
    0.006
  )
];
const otLim = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.016, 9, 7), '#c8602c', Forme.placeSimple(0, 0.012, 0, 0.85, 0.75, 2.5)],
    [Forme.sphere(0.0135, 8, 6), '#dd7a3c', Forme.placeSimple(0, 0.0185, 0.012, 0.85, 0.7, 1.5)],
    [Forme.boite(0.026, 0.003, 0.084), '#e6a05a', Forme.placeSimple(0, 0.0025, 0)],
    ...[1, -1].flatMap(k => [
      [Forme.cylindre(0.0016, 0.002, 0.02, 4), '#b05020', matriceTournee(k * 0.006, 0.027, 0.036, 1, 1, 1, 0.35, 0, k * -0.25)],
      [Forme.sphere(0.003, 5, 4), '#2a1810', Forme.placeSimple(k * 0.0085, 0.037, 0.0395)]
    ])
  ]),
  3,
  0.004
);

const otPousse = (p, sp, i) => ({
  p,
  sp,
  h: Sphere.capAuHasard(p),
  s: rnd(0.75, 1.3),
  dl: i * 1.1 + rnd(0, 0.8),
  k: 0,
  eat: 0,
  pf: 0,
  sq: 0
});
function otPouf(m) {
  if (m.pf > 0 || m.k < 0.8) return;
  m.pf = 7;
  m.sq = 1;
  for (let i = 0; i < 12; i++)
    lancerParticule(
      0,
      _o1
        .copy(m.p)
        .multiplyScalar(Planete.rayonDuSol(m.p) + 0.085 * m.s)
        .clone(),
      m.p,
      rnd(-0.12, 0.12),
      rnd(0.25, 0.6),
      rnd(1.4, 2.6),
      rnd(0.02, 0.045),
      pick(['#c4b28a', '#b09a70', '#d2c49e']),
      -0.06
    );
  Sons.bruit('pouf', m.p);
  grandAutomne.noter('spores', m.p);
}

/* ---------- les petites araignées prennent l'air ---------- */
const otHer = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0025, 0.005, 0.3, 5), '#c9b060', Forme.placeSimple(0, 0.15, 0)],
    [Forme.boite(0.007, 0.2, 0.002), '#a8b050', Forme.placeSimple(0.012, 0.1, 0, 1, 1, 1, 0, 0, -0.14)],
    [Forme.boite(0.007, 0.17, 0.002), '#d0b868', Forme.placeSimple(-0.012, 0.085, 0.004, 1, 1, 1, 0, 0, 0.17)],
    ...[0, 1, 2, 3].map(i => [
      Forme.sphere(0.0062, 5, 4),
      '#e2c987',
      Forme.placeSimple(i % 2 ? 0.004 : -0.004, 0.27 + i * 0.011, 0, 0.8, 1.5, 0.8)
    ])
  ]),
  14,
  0.0035
);
const otAra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 8, 6), '#6b4a2c', Forme.placeSimple(0, 0.012, -0.012, 0.95, 0.9, 1.15)],
    [Forme.sphere(0.0085, 7, 5), '#8a6238', Forme.placeSimple(0, 0.01, 0.006)],
    [Forme.sphere(0.0045, 5, 4), '#e8d2a0', Forme.placeSimple(0, 0.0215, -0.014, 1.4, 0.5, 0.5)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2, 3].map(i => [
        Forme.boite(0.02, 0.0022, 0.0022),
        '#4a321c',
        matriceTournee(k * 0.014, 0.0095, 0.014 - i * 0.0072, 1, 1, 1, 0, k * (-0.55 + i * 0.36), k * -0.35)
      ])
    )
  ]),
  OTM.ar,
  0.0022
);
const otFil = Forme.enNombre(
  Forme.boite(1, 1, 1),
  OTM.ar + 46,
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.72, depthWrite: false })
);

/* ---------- le hamster et son grenier ---------- */
const otHam = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 8), '#c98a4a', Forme.placeSimple(0, 0.048, -0.008, 0.95, 0.9, 1.2)],
    [Forme.sphere(0.043, 9, 7), '#2f2622', Forme.placeSimple(0, 0.032, 0.002, 0.9, 0.72, 1.15)],
    [Forme.sphere(0.036, 9, 7), '#d59a58', Forme.placeSimple(0, 0.068, 0.052, 1, 0.95, 1)],
    [Forme.sphere(0.017, 7, 5), '#fff4e4', Forme.placeSimple(0, 0.058, 0.082, 1.1, 0.8, 0.8)],
    [Forme.sphere(0.005, 5, 4), '#e88a8a', Forme.placeSimple(0, 0.064, 0.096)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0115, 6, 5), '#b87a40', Forme.placeSimple(k * 0.024, 0.102, 0.042, 1, 1, 0.5)],
      [Forme.sphere(0.0062, 6, 5), '#111111', Forme.placeSimple(k * 0.021, 0.077, 0.078)],
      [Forme.sphere(0.01, 6, 4), '#f7d9c0', Forme.placeSimple(k * 0.024, 0.007, 0.03, 0.8, 0.6, 1.5)],
      [Forme.sphere(0.011, 6, 4), '#f7d9c0', Forme.placeSimple(k * 0.027, 0.007, -0.034, 0.8, 0.6, 1.5)],
      [Forme.sphere(0.017, 6, 5), '#fff0dc', Forme.placeSimple(k * 0.038, 0.05, 0.022, 0.5, 0.8, 0.9)]
    ])
  ]),
  2,
  0.006
);
const otJou = Forme.enNombre(Forme.assembler([[Forme.sphere(0.021, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0)]]), 4),
  otGra = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0095, 7, 5), '#b87830', Forme.placeSimple(0, 0.011, 0, 0.85, 1.25, 0.85)],
      [otDem(0.0105, 7, 4), '#6f4a24', Forme.placeSimple(0, 0.0155, 0, 1, 0.8, 1)],
      [Forme.cylindre(0.0016, 0.0016, 0.007, 4), '#5a3a1c', Forme.placeSimple(0, 0.026, 0)]
    ]),
    18,
    0.003
  );
const otTrou = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 6), '#9a7348', Forme.placeSimple(0, -0.012, 0, 1.25, 0.62, 1.15)],
    [Forme.cylindre(0.026, 0.026, 0.012, 12), '#231811', Forme.placeSimple(0, 0.0165, 0.016, 1, 1, 1, 0.42)],
    [Forme.sphere(0.014, 6, 4), '#ab8354', Forme.placeSimple(0.055, 0.002, 0.02, 1, 0.6, 1)],
    [Forme.sphere(0.011, 6, 4), '#8d6840', Forme.placeSimple(-0.05, 0.002, 0.035, 1, 0.6, 1)]
  ]),
  2
);

/* ---------- les restes du saumon ---------- */
const otArr = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 8, 6), '#c86a5a', Forme.placeSimple(0, 0.014, 0.075, 0.7, 0.6, 1.2)],
    [Forme.sphere(0.005, 5, 4), '#1a1412', Forme.placeSimple(0.015, 0.021, 0.085)],
    [Forme.boite(0.006, 0.006, 0.13), '#f3ead8', Forme.placeSimple(0, 0.012, 0)],
    ...[0, 1, 2, 3, 4].map(i => [Forme.boite(0.048 - i * 0.006, 0.004, 0.004), '#f3ead8', Forme.placeSimple(0, 0.013, 0.04 - i * 0.021)]),
    [Forme.cone(0.024, 0.034, 3), '#b85a50', Forme.placeSimple(0, 0.011, -0.075, 1, 0.25, 1, Math.PI / 2)]
  ]),
  6,
  0.004
);

/* ---------- la mer de brume ---------- */
const otBru = Forme.enNombre(
  new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
  OTM.br * 2,
  new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })
);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const otAll = [otRos, otEtC, ...otEtW, otFaC, ...otFaW, ...OTG, otLim, otHer, otAra, otFil, otHam, otJou, otGra, otTrou, otArr, otBru];
function remiseAZeroDeLAutomne() {
  for (const f of betes.foxes) f.ot = null;
  Object.assign(grandAutomne, { on: 0, st: {}, D: null, F: null, G: [], L: [], H: null, V: null, C: [], B: null, ch: -1, vt: 0, t: 0 });
  for (const m of otAll) m.count = 0;
  grandAutomne.dortoirAuDepart();
  grandAutomne.champignonsAuDepart();
  grandAutomne.airsAuDepart();
  grandAutomne.hamstersAuDepart();
  grandAutomne.brumeAuDepart();
  grandAutomne.on = 1;
}
function vieDeLAutomne(dt) {
  if (!grandAutomne.on || relief.play) return;
  grandAutomne.t += dt;
  grandAutomne.dortoir(dt);
  grandAutomne.vivreChampignons(dt);
  grandAutomne.vivreAirs(dt);
  grandAutomne.vivreHamsters(dt);
  grandAutomne.vivreRestes(dt);
  grandAutomne.vivreBrume(dt);
  if ((grandAutomne.vt -= dt) <= 0) {
    grandAutomne.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      if (grandAutomne.D && grandAutomne.D.E.length && Regard.estAutour(grandAutomne.D.c, 0.12)) Carnet.inscrire('etourneau');
      if (grandAutomne.F && Regard.estAutour(grandAutomne.F.p, 0.25)) Carnet.inscrire('faucon');
      if (grandAutomne.H && grandAutomne.H.B.some(b => b.k > 0.8 && Regard.estAutour(b.p, 0.08))) Carnet.inscrire('hamster');
      if (grandAutomne.G.some(G => G.sp === 0 && G.on && G.t > 14 && Regard.estAutour(G.c, 0.08))) Carnet.inscrire('cepe');
      if (grandAutomne.L.some(l => l.k > 0.8 && Regard.estAutour(l.p, 0.07))) Carnet.inscrire('limace');
    }
  }
}
function dessinDeLAutomne(rdt, now) {
  for (const m of otAll) m.count = 0;
  if (grandAutomne.on && !relief.play) {
    const cv = Regard.cone(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    grandAutomne.dorer(now, see);
    grandAutomne.dessinerChants(now, see);
    grandAutomne.dessinerAirs(now, see);
    grandAutomne.dessinerHamsters(now, see);
    for (const c of grandAutomne.C)
      if (see(c.p)) {
        Dessin.repereEn(c.p, c.h, Planete.rayonDuSol(c.p) + 0.002, 2.1 * clamp(c.k, 0, 1), 0, 0);
        _oS.copy(_zM);
        Dessin.ajouter(otArr, _oS);
      }
    grandAutomne.dessinerBruissement(now, see);
  }
  for (const m of otAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

const OTN = [
  'Des cèpes, sortis pendant la nuit',
  'Des girolles, comme des petites trompettes',
  'Des coprins chevelus, bien coiffés',
  'Des vesses-de-loup. Touchez-les, pour voir'
];
const otTD = D =>
    D.st === 'soir'
      ? 'Les étourneaux se donnent rendez-vous'
      : D.st === 'pose'
        ? 'La nuée tombe dans les roseaux'
        : D.st === 'part'
          ? 'Ils partent par vagues, comme des ronds dans l’eau'
          : D.st === 'dort'
            ? 'Les étourneaux bavardent avant de dormir'
            : 'Une roselière, encore vide',
  otTH = b =>
    ({
      guet: 'Le hamster regarde à droite, à gauche',
      va: 'Le hamster court vers une graine',
      bourre: 'Et une de plus dans la joue',
      rentre: b.pe ? 'Vite, au terrier !' : 'Les joues pleines, il rentre'
    })[b.st];

function otVoir(l) {
  const C = [],
    D = grandAutomne.D;
  if (D && ecosysteme.si >= 2 && D.st !== 'vide') C.push({ k: 'etourneau', p: D.c, o: D, z: D.st === 'soir' ? 16.5 : 13.6, t: otTD(D) });
  if (otAut()) {
    if (grandAutomne.B && grandAutomne.B.k > 0.4)
      C.push({ k: 'brume', p: grandAutomne.B.c, o: grandAutomne.B, z: 14.4, t: 'La brume a rempli le creux du pré' });
    if (grandAutomne.H) {
      const b = grandAutomne.H.B.find(b => b.k > 0.5) || grandAutomne.H.B[0];
      C.push({ k: 'hamster', p: b.p, o: b, z: 12.4, t: otTH(b) || 'Un terrier, et un grenier au fond' });
    }
    const G = grandAutomne.G.filter(G => G.on).sort((a, b) => (b.p === a.p ? a.sp - b.sp : 0));
    for (const g of [G.find(g => g.sp < 3), G.find(g => g.sp === 3)]) if (g) C.push({ k: 'cepe', p: g.c, o: g, z: 12.4, t: OTN[g.sp] });
    if (grandAutomne.V && otEl(grandAutomne.V.c) > 0.12)
      C.push({ k: 'filvierge', p: grandAutomne.V.c, o: grandAutomne.V, z: 12.6, t: 'De petites araignées attendent le vent' });
    const S = ruisseauxVivants.S && ruisseauxVivants.S.find(x => !x.fry && x.st !== 'mer');
    if (S) C.push({ k: 'saumon', p: S.p, o: S, z: 13.2, t: 'Un saumon remonte la rivière' });
  }
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift('Les feuilles tiennent encore. Un peu de patience');
    return;
  }
  grandAutomne.ch = (grandAutomne.ch + 1) % C.length;
  const c = C[grandAutomne.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
