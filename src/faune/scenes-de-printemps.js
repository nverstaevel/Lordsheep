const EPC = { K: 1.5, lievres: 4, coqs: 5, poules: 3, feuilles: 2 };
const _eaP = new V3(),
  _ebP = new V3(),
  _ecP = new V3(),
  _ed = new V3(),
  _eAP = new THREE.Matrix4(),
  _eBP = new THREE.Matrix4(),
  _eM = new THREE.Matrix4();

const epPrin = () => ecosysteme.si === 0 && ecosysteme.f > 0.06,
  epEl = p => p.dot(directionDuSoleil);

function epVers(m, q, v, dt, tour = 3) {
  const d = Sphere.distance(m.p, q);
  m.moving = 0;
  if (d < 0.0012) return true;
  Animal.tournerVers(m, q, dt * tour);
  _ed.copy(q).sub(m.p).normalize();
  v = gestesDuQuotidien.avancer(m, _ed, d, v, dt);
  m.p.addScaledVector(_ed, Math.min(d, v * dt)).normalize();
  m.moving = 1;
  return d < 0.003;
}

/* ---------- les grèbes huppés : se saluer, plonger, revenir une herbe au bec, danser debout ---------- */
const GRB = '#6b4a36',
  GRW = '#f7f4ee',
  gbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.062, 10, 8), GRB, Forme.placeSimple(0, 0.022, -0.01, 0.82, 0.6, 1.5)],
      [Forme.sphere(0.05, 9, 7), GRW, Forme.placeSimple(0, 0.016, 0.04, 0.84, 0.74, 1.2)],
      [Forme.sphere(0.03, 7, 5), '#d9b9a0', Forme.placeSimple(0.026, 0.014, -0.02, 0.7, 0.6, 1.8)],
      [Forme.sphere(0.03, 7, 5), '#d9b9a0', Forme.placeSimple(-0.026, 0.014, -0.02, 0.7, 0.6, 1.8)],
      [Forme.sphere(0.02, 6, 5), GRW, Forme.placeSimple(0, 0.034, -0.092, 0.9, 0.9, 0.8)],
      [Forme.boite(0.026, 0.006, 0.03), '#5a6a4a', Forme.placeSimple(0.018, -0.012, -0.1)],
      [Forme.boite(0.026, 0.006, 0.03), '#5a6a4a', Forme.placeSimple(-0.018, -0.012, -0.1)]
    ]),
    2,
    0.008
  );
const gbT = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0115, 0.018, 0.115, 7), GRW, Forme.placeSimple(0, 0.05, 0.002)],
    [Forme.cylindre(0.008, 0.012, 0.1, 6), '#4a3a34', Forme.placeSimple(0, 0.054, -0.007)],
    [Forme.sphere(0.02, 9, 7), GRW, Forme.placeSimple(0, 0.116, 0.008, 0.9, 0.95, 1.15)],
    [Forme.sphere(0.0165, 8, 6), '#1e1a1e', Forme.placeSimple(0, 0.127, 0.002, 0.95, 0.72, 1.25)],
    [Forme.cone(0.0095, 0.034, 5), '#1e1a1e', Forme.placeSimple(0.013, 0.143, -0.01, 1, 1, 0.7, -0.45)],
    [Forme.cone(0.0095, 0.034, 5), '#1e1a1e', Forme.placeSimple(-0.013, 0.143, -0.01, 1, 1, 0.7, -0.45)],
    [Forme.cylindre(0.031, 0.024, 0.017, 10), '#c4622a', Forme.placeSimple(0, 0.101, -0.003, 1, 1, 0.72)],
    [Forme.cylindre(0.0325, 0.031, 0.007, 10), '#2a1c18', Forme.placeSimple(0, 0.092, -0.004, 1, 1, 0.72)],
    [Forme.cone(0.0065, 0.046, 5), '#e88a94', Forme.placeSimple(0, 0.115, 0.049, 1, 1, 0.8, Math.PI / 2)],
    [Forme.sphere(0.0046, 5, 4), '#d8262a', Forme.placeSimple(0.0155, 0.12, 0.017)],
    [Forme.sphere(0.0046, 5, 4), '#d8262a', Forme.placeSimple(-0.0155, 0.12, 0.017)]
  ]),
  2,
  0.006
);
const gbA = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 6 }, (_, i) => [
      Forme.boite(0.0065, 0.05 + 0.012 * (i % 3), 0.004),
      i % 2 ? '#4f8a3c' : '#6fae4a',
      new THREE.Matrix4().makeRotationZ((i - 2.5) * 0.42).multiply(new THREE.Matrix4().makeTranslation(0, -0.022, 0.002 * i))
    ])
  ),
  2,
  0.004
);
const gbP = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 8, 6), '#8f8478', Forme.placeSimple(0, 0.012, 0, 0.9, 0.8, 1.2)],
    [Forme.sphere(0.012, 8, 6), '#f0e8dc', Forme.placeSimple(0, 0.03, 0.013)],
    [Forme.boite(0.0028, 0.003, 0.022), '#4a3f38', Forme.placeSimple(0.005, 0.041, 0.011)],
    [Forme.boite(0.0028, 0.003, 0.022), '#4a3f38', Forme.placeSimple(-0.005, 0.041, 0.011)],
    [Forme.cone(0.003, 0.012, 4), '#f0b0a8', Forme.placeSimple(0, 0.028, 0.03, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0026, 4, 3), '#111111', Forme.placeSimple(0.0085, 0.033, 0.021)],
    [Forme.sphere(0.0026, 4, 3), '#111111', Forme.placeSimple(-0.0085, 0.033, 0.021)]
  ]),
  3,
  0.004
);
const gbN = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.095, 0.115, 0.022, 11), '#7a6a3e', Forme.placeSimple(0, 0.004, 0)],
    ...Array.from({ length: 16 }, (_, i) => [
      Forme.boite(0.09, 0.009, 0.012),
      ['#8f9a4a', '#6b5a34', '#a08c50', '#55703a'][i % 4],
      matriceTournee(Math.cos(i * 1.7) * 0.062, 0.015 + (i % 3) * 0.004, Math.sin(i * 1.7) * 0.062, 1, 1, 1, 0, i * 1.13)
    ]),
    [Forme.sphere(0.019, 7, 6), '#eef2ea', Forme.placeSimple(0.022, 0.022, 0, 0.85, 0.8, 1.15)],
    [Forme.sphere(0.019, 7, 6), '#e4e6d6', Forme.placeSimple(-0.018, 0.022, 0.012, 0.85, 0.8, 1.15)],
    [Forme.sphere(0.019, 7, 6), '#eef2ea', Forme.placeSimple(-0.004, 0.022, -0.022, 0.85, 0.8, 1.15)]
  ]),
  1,
  0.008
);

const epRond = p => {
  for (let i = 0; i < 2; i++) lancerParticule(2, _ecP.copy(p).multiplyScalar(R + 0.012), p, 0, 0, 1 + i * 0.5, 0.1, '#fff');
};

/* ---------- les lièvres : elle court, elle se retourne, elle boxe ---------- */
const LVA = '#b98a56',
  LVB = '#8f6338',
  LVC = '#f6eddd',
  lvC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.088, 11, 8), LVA, Forme.placeSimple(0, 0.155, -0.03, 0.86, 0.92, 1.5)],
      [Forme.sphere(0.066, 9, 7), LVA, Forme.placeSimple(0, 0.165, 0.07, 0.82, 0.95, 1.1)],
      [Forme.sphere(0.06, 8, 6), LVC, Forme.placeSimple(0, 0.115, 0.0, 0.8, 0.6, 1.7)],
      [Forme.sphere(0.05, 10, 8), LVA, Forme.placeSimple(0, 0.247, 0.145, 0.84, 0.92, 1.2)],
      [Forme.sphere(0.026, 7, 6), LVC, Forme.placeSimple(0, 0.228, 0.19, 1, 0.8, 0.8)],
      [Forme.sphere(0.0085, 5, 4), '#3a2620', Forme.placeSimple(0, 0.238, 0.212)],
      [Forme.sphere(0.0115, 6, 5), '#2a1a10', Forme.placeSimple(0.036, 0.258, 0.168)],
      [Forme.sphere(0.0115, 6, 5), '#2a1a10', Forme.placeSimple(-0.036, 0.258, 0.168)],
      [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(0.042, 0.263, 0.174)],
      [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(-0.042, 0.263, 0.174)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.02, 7, 6), LVA, matriceTournee(k * 0.024, 0.35, 0.115, 0.85, 3.9, 0.5, -0.2, 0)],
        [Forme.sphere(0.012, 6, 5), '#eab9a4', matriceTournee(k * 0.025, 0.35, 0.123, 0.85, 5, 0.4, -0.2, 0)],
        [Forme.sphere(0.0165, 6, 5), '#22201f', matriceTournee(k * 0.024, 0.42, 0.1, 0.8, 1.4, 0.55, -0.2, 0)],
        [Forme.sphere(0.052, 8, 6), LVB, Forme.placeSimple(k * 0.058, 0.12, -0.09, 0.6, 1.15, 1.2)]
      ]),
      [Forme.sphere(0.03, 7, 5), LVC, Forme.placeSimple(0, 0.2, -0.17, 0.8, 0.9, 1)],
      [Forme.sphere(0.02, 6, 5), '#22201f', Forme.placeSimple(0, 0.217, -0.172, 0.8, 0.9, 0.9)]
    ]),
    6,
    0.013
  );
const lvP = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.015, 0.012, 0.13, 6), LVA, Forme.placeSimple(0, -0.06, 0)],
    [Forme.sphere(0.018, 6, 5), LVC, Forme.placeSimple(0, -0.125, 0.008, 1, 0.8, 1.3)]
  ]),
  12,
  0.008
);
const lvF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.boite(0.03, 0.024, 0.125), LVB, Forme.placeSimple(0, 0, 0.045)],
    [Forme.sphere(0.017, 6, 5), LVC, Forme.placeSimple(0, 0, 0.105, 1, 0.75, 1)]
  ]),
  8,
  0.008
);

const lvOk = q =>
  Planete.altitude(q) > 0.012 && !Planete.estPolaire(q) && !(relief.on && Planete.estTropRaide(q)) && !Planete.estMouille(q, 0.004);

/* ---------- les tétras-lyres : l'arène. Le meilleur emplacement est au milieu, et tout le monde le sait ---------- */
const TLN = '#1f2740',
  tlC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 11, 8), TLN, Forme.placeSimple(0, 0.125, 0, 0.9, 0.85, 1.3)],
      [Forme.sphere(0.062, 9, 7), '#26345c', Forme.placeSimple(0, 0.165, 0.1, 0.9, 1.1, 0.9)],
      [Forme.sphere(0.041, 9, 7), '#26345c', Forme.placeSimple(0, 0.235, 0.135, 0.9, 1, 1.1)],
      [Forme.sphere(0.017, 7, 5), '#e2312c', Forme.placeSimple(0.026, 0.266, 0.142, 0.7, 0.9, 1.3)],
      [Forme.sphere(0.017, 7, 5), '#e2312c', Forme.placeSimple(-0.026, 0.266, 0.142, 0.7, 0.9, 1.3)],
      [Forme.cone(0.012, 0.034, 5), '#2a2420', Forme.placeSimple(0, 0.23, 0.188, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(0.033, 0.246, 0.158)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(-0.033, 0.246, 0.158)],
      [Forme.sphere(0.0042, 4, 3), '#111111', Forme.placeSimple(0.037, 0.247, 0.162)],
      [Forme.sphere(0.0042, 4, 3), '#111111', Forme.placeSimple(-0.037, 0.247, 0.162)],
      [Forme.cylindre(0.009, 0.009, 0.06, 5), '#8a7a68', Forme.placeSimple(0.034, 0.03, 0.01)],
      [Forme.cylindre(0.009, 0.009, 0.06, 5), '#8a7a68', Forme.placeSimple(-0.034, 0.03, 0.01)]
    ]),
    5,
    0.011
  );
const tlQ = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.062, 9, 7), '#ffffff', Forme.placeSimple(0, 0.02, -0.025, 1, 1.05, 0.6)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2, 3].map(i => [
        Forme.boite(0.026, 0.13 + 0.012 * i, 0.008),
        i > 2 ? '#141a2c' : TLN,
        new THREE.Matrix4()
          .makeRotationZ(-k * (0.16 + i * 0.3))
          .multiply(new THREE.Matrix4().makeTranslation(0, 0.1 + 0.006 * i, -0.05 + 0.004 * i))
      ])
    ),
    ...[1, -1].flatMap(k =>
      [0, 1, 2].map(i => [
        Forme.boite(0.024, 0.05, 0.008),
        '#141a2c',
        new THREE.Matrix4()
          .makeRotationZ(-k * 1.06)
          .multiply(new THREE.Matrix4().makeTranslation(0, 0.17, -0.038))
          .multiply(new THREE.Matrix4().makeRotationZ(-k * (0.4 + i * 0.5)))
          .multiply(new THREE.Matrix4().makeTranslation(-k * 0.008 * i, 0.03 + 0.022 * i, 0))
      ])
    )
  ]),
  5,
  0.009
);
const tlF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.085, 10, 8), '#a5764a', Forme.placeSimple(0, 0.11, 0, 0.88, 0.85, 1.35)],
    [Forme.sphere(0.05, 8, 6), '#c79a68', Forme.placeSimple(0, 0.13, 0.075, 0.9, 1, 0.9)],
    [Forme.sphere(0.034, 8, 6), '#b08050', Forme.placeSimple(0, 0.19, 0.11, 0.9, 1, 1.1)],
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.boite(0.03, 0.008, 0.014),
      '#5e3f28',
      matriceTournee(Math.sin(i * 2.4) * 0.055, 0.165 - 0.004 * i, 0.05 - i * 0.02, 1, 1, 1, 0, i)
    ]),
    [Forme.boite(0.07, 0.012, 0.09), '#7d5637', Forme.placeSimple(0, 0.12, -0.13, 1, 1, 1, 0.15)],
    [Forme.cone(0.01, 0.028, 5), '#4a3a30', Forme.placeSimple(0, 0.186, 0.152, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(0.028, 0.2, 0.13)],
    [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(-0.028, 0.2, 0.13)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8a7a68', Forme.placeSimple(0.028, 0.025, 0.01)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8a7a68', Forme.placeSimple(-0.028, 0.025, 0.01)]
  ]),
  3,
  0.01
);
const tlA = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.17, 0.01, 0.1), '#2a3048', Forme.placeSimple(k * 0.085, 0, 0)],
      [Forme.boite(0.14, 0.012, 0.024), '#ffffff', Forme.placeSimple(k * 0.08, 0, -0.012)]
    ]),
    8,
    0.007
  )
);
const tlB = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.14, 0.01, 0.085), '#8a5f3c', Forme.placeSimple(k * 0.07, 0, 0)],
      [Forme.boite(0.12, 0.012, 0.02), '#d9b888', Forme.placeSimple(k * 0.07, 0, -0.02)]
    ]),
    3,
    0.006
  )
);

/* ---------- le concert des grenouilles : chacune attend que l'autre ait fini ----------
   Des horloges qui se repoussent (Aihara et ses collègues, 2011) : à deux, elles alternent ; à trois ou quatre, elles se partagent le tour. */
const gnSacM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 12, 9), '#e9f2c4', Forme.placeSimple(0, 0, 0)],
    [Forme.sphere(0.012, 6, 5), '#ffffff', Forme.placeSimple(0.012, 0.017, 0.018)]
  ]),
  12,
  0.005
);
const epSoir = p =>
  ((ecosysteme.si === 0 && ecosysteme.f > 0.1) || (ecosysteme.si === 1 && ecosysteme.f < 0.6)) && epEl(p) < 0.12 && !Planete.pleut(p);

function epGrenF(now, see) {
  for (const f of betes.frogs) {
    if ((!(f.cri > 0) && !(f.chT > 0)) || f.hop >= 0 || !see(f.p)) continue;
    const u = f.cri > 0 ? Math.sin(Math.PI * clamp(f.cri / 0.62, 0, 1)) : 0,
      z = 0.32 + 0.95 * Math.pow(u, 0.7);
    const land = Planete.altitude(f.p) > 0;
    Dessin.repereEn(
      f.p,
      Dessin.tourDeFace(f.p, f.head),
      land ? Planete.rayonDuSol(f.p) : R - (sousBois.nenupharEn(f.p) ? -0.012 : 0.015),
      f.sc
    );
    Dessin.attacher(_eAP, _zM, 0, 0.026, 0.046);
    _eAP.scale(_ed.set(z * 1.08, z, z));
    Dessin.ajouter(gnSacM, _eAP);
  }
}

/* ---------- la pisaure : un cadeau bien emballé. Quelquefois, il est vide ---------- */
const psG = c =>
    Forme.assembler(pmAra.geometry.userData.parts.map(([g, k, m]) => [g, k === '#a5622c' ? c : k === '#f7e8c8' ? '#fff3d8' : k, m])),
  psM = Forme.enNombreAvecContour(psG('#8a7a5c'), EPC.feuilles, 0.0018),
  psF = Forme.enNombreAvecContour(psG('#b8854a'), EPC.feuilles, 0.0018),
  psC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0098, 9, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.85, 1.2)],
      [Forme.boite(0.021, 0.0012, 0.0012), '#d8dde6', matriceTournee(0, 0.006, 0, 1, 1, 1, 0, 0.5)],
      [Forme.boite(0.021, 0.0012, 0.0012), '#d8dde6', matriceTournee(0, 0.0055, 0.004, 1, 1, 1, 0, -0.6)]
    ]),
    EPC.feuilles,
    0.0012
  ),
  psV = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0062, 7, 5), '#3a4048', Forme.placeSimple(0, 0, 0, 0.9, 0.9, 1.4)],
      [Forme.boite(0.013, 0.001, 0.007), '#dfe9f2', Forme.placeSimple(0.007, 0.004, -0.002)],
      [Forme.boite(0.013, 0.001, 0.007), '#dfe9f2', Forme.placeSimple(-0.007, 0.004, -0.002)]
    ]),
    EPC.feuilles,
    0.0012
  );
const psL = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.1, 0.1, 0.004, 18), '#5fa548', Forme.placeSimple(0, 0, 0, 0.74, 1, 1.12)],
    [Forme.cone(0.045, 0.06, 8), '#5fa548', placerEnMatrice(0, 0, 0.128, 1.1, 1, 0.05, Math.PI / 2)],
    [Forme.boite(0.004, 0.006, 0.22), '#8fcf6c', Forme.placeSimple(0, 0.001, 0)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2].map(i => [
        Forme.boite(0.06, 0.005, 0.003),
        '#8fcf6c',
        matriceTournee(k * 0.03, 0.001, -0.05 + i * 0.042, 1, 1, 1, 0, k * 0.55)
      ])
    ),
    [Forme.cylindre(0.005, 0.007, 0.1, 5), '#4c8a3a', Forme.placeSimple(0, -0.05, -0.1)]
  ]),
  EPC.feuilles,
  0.004
);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const epAll = [gbC, gbT, gbA, gbP, gbN, lvC, lvP, lvF, tlC, tlQ, tlF, ...tlA, ...tlB, gnSacM, psM, psF, psC, psV, psL];
function remiseAZeroDuPrintemps() {
  Object.assign(grandPrintemps, { on: 0, st: {}, T: null, ta: -1, tt: 0, ch: -1, cc: 0, sl: 0 });
  for (const m of epAll) m.count = 0;
  for (const f of betes.frogs) f.om = undefined;
  grandPrintemps.grebesAuDepart();
  grandPrintemps.lievresAuDepart();
  grandPrintemps.pisauresAuDepart();
  grandPrintemps.on = 1;
}
function vieDuPrintemps(dt) {
  if (!grandPrintemps.on || relief.play) return;
  grandPrintemps.cc = Math.max(0, grandPrintemps.cc - dt);
  grandPrintemps.sl = Math.max(0, grandPrintemps.sl - dt);
  grandPrintemps.vivreGrebes(dt);
  grandPrintemps.vivreLievres(dt);
  grandPrintemps.vivreArene(dt);
  grandPrintemps.vivrePisaures(dt);
  if ((grandPrintemps.vt -= dt) <= 0) {
    grandPrintemps.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      const n = (p, a) => p.dot(contemplation.vc) > Math.cos(a);
      if (grandPrintemps.G && !grandPrintemps.G.parti && n(grandPrintemps.G.c, 0.12)) Carnet.inscrire('grebe');
      if (grandPrintemps.L && n(grandPrintemps.L.M[0].p, 0.13)) Carnet.inscrire('lievre');
      if (grandPrintemps.T && n(grandPrintemps.T.c, 0.13)) Carnet.inscrire('tetras');
      if (grandPrintemps.P.some(P => P.k > 0.9 && n(P.p, 0.05))) Carnet.inscrire('pisaure');
    }
  }
}
function dessinDuPrintemps(rdt, now) {
  for (const m of epAll) m.count = 0;
  if (grandPrintemps.on && !relief.play) {
    const cv = Regard.cone(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    grandPrintemps.dessinerGrebes(now, see);
    grandPrintemps.dessinerLievres(rdt, now, see);
    grandPrintemps.dessinerAreneF(rdt, now, see);
    if (ecosysteme.si < 2) epGrenF(now, see);
    grandPrintemps.dessinerPisaures(now, see);
  }
  for (const m of epAll) m.instanceMatrix.needsUpdate = true;
}

const epGren = () => {
  const L = new Map();
  for (const f of betes.frogs) if (f.chT > 1) L.set(f.home, (L.get(f.home) || 0) + 1);
  return [...L].filter(x => x[1] > 1).map(x => x[0]);
};
const epTG = {
    nage: 'Deux grèbes huppés, jamais loin l’un de l’autre',
    viens: 'Les grèbes se rejoignent, sans un bruit',
    face: 'Les grèbes se saluent en secouant la tête',
    sous: 'Ils ont plongé ensemble',
    danse: 'Debout sur l’eau, une herbe au bec : les grèbes dansent'
  },
  epTP = {
    cherche: 'La pisaure a trouvé un cadeau',
    emballe: 'Il emballe une mouche dans la soie',
    va: 'Il s’approche, le cadeau devant lui',
    tend: 'Il tend son cadeau, et il attend',
    mange: 'Elle a accepté le cadeau',
    vide: 'Le paquet était vide. Elle n’a pas ri',
    mort: 'Il fait le mort, sans lâcher le cadeau',
    part: 'La visite est finie',
    attend: 'Une pisaure se chauffe sur sa feuille'
  };
const epTL = L =>
  L.st === 'boxe'
    ? 'La hase boxe : « pas maintenant »'
    : L.st === 'ronde'
      ? 'La hase court, les lièvres la suivent'
      : L.st === 'choix'
        ? 'Un seul a tenu la distance'
        : 'Un lièvre, les oreilles hautes';

function epVoir(l) {
  const C = [],
    G = grandPrintemps.G;
  if (epPrin()) {
    if (grandPrintemps.T) C.push({ k: 'tetras', p: grandPrintemps.T.c, z: 13.2, t: 'L’arène des tétras-lyres' });
    if (G && !G.parti && epEl(G.c) > -0.35 && !G.niv) C.push({ k: 'grebe', p: G.M[0].p, o: G.M[0], z: 13, t: epTG[G.st] });
    if (grandPrintemps.L) C.push({ k: 'lievre', p: grandPrintemps.L.M[0].p, o: grandPrintemps.L.M[0], z: 13.4, t: epTL(grandPrintemps.L) });
    if (petitsMondesDeNuit.G)
      C.push({
        k: 'grandpaon',
        p: petitsMondesDeNuit.G.p,
        o: petitsMondesDeNuit.G,
        z: 13,
        t: 'Une femelle grand paon appelle, sans un son'
      });
    const P = grandPrintemps.P.find(P => P.k > 0.9 && !Horloge.faitNuit(P.p));
    if (P) C.push({ k: 'pisaure', p: P.p, o: P, z: 12.4, t: epTP[P.st] });
  }
  const h = epGren()[0],
    f = h && betes.frogs.find(f => f.home === h && f.chT > 1);
  if (f) C.push({ k: 'frog', p: f.p, o: f, z: 12.7, t: 'Une rainette chante, puis laisse chanter l’autre' });
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift(
      ecosysteme.si === 0 ? 'Le printemps commence à peine. Encore un peu de patience' : 'Les parades reviendront au printemps'
    );
    return;
  }
  grandPrintemps.ch = (grandPrintemps.ch + 1) % C.length;
  const c = C[grandPrintemps.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
