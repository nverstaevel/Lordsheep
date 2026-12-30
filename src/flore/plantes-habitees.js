const _hbA = new THREE.Matrix4(),
  _hbB = new THREE.Matrix4(),
  _hb1 = new V3(),
  _hb2 = new V3(),
  _hb3 = new V3(),
  _hbK = new THREE.Color();
const hbSec = q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.003 && !Planete.estPolaire(q) && !Planete.estMouille(q, 0.005);
const hbAbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0105, 7, 5), '#f0b52e', Forme.place(0, 0, 0, 0.9, 0.9, 1.35)],
      [Forme.cylindre(0.0099, 0.0099, 0.004, 7), '#33261c', Forme.place(0, 0, 0.001, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0085, 0.0085, 0.004, 7), '#33261c', Forme.place(0, 0, -0.009, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0075, 6, 5), '#33261c', Forme.place(0, 0.001, 0.0145)],
      ...Forme.oeil(0.0045, 0.003, 0.0195, 0.0021)
    ]),
    HBN.ab,
    0.0018
  ),
  hbAbA = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.011, 6, 4), '#eef8ff', Forme.place(0.012, 0.009, -0.002, 1.2, 0.12, 0.6)],
      [Forme.sphere(0.011, 6, 4), '#eef8ff', Forme.place(-0.012, 0.009, -0.002, 1.2, 0.12, 0.6)]
    ]),
    HBN.ab,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })
  );
const oiseauDesHaies = (c, v, b, L, n, sup = []) =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.021, 9, 7), c, Forme.place(0, 0.03, 0, 0.92, 0.95, 1.3)],
      [Forme.sphere(0.016, 8, 6), v, Forme.place(0, 0.024, 0.007, 0.92, 0.95, 1.1)],
      [Forme.sphere(0.0165, 9, 7), c, Forme.place(0, 0.052, 0.018)],
      [Forme.cone(0.0036, 0.015, 5), b, Forme.place(0, 0.051, 0.039, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.014, 0.003, L), c, Forme.place(0, 0.032, -0.024 - L / 2, 1, 1, 1, 0.18)],
      ...[1, -1].map(k => [Forme.cylindre(0.0013, 0.0013, 0.014, 4), b, Forme.place(k * 0.007, 0.006, 0.002)]),
      ...Forme.oeil(0.0098, 0.055, 0.0275, 0.0029),
      ...sup
    ]),
    n,
    0.003
  );
const hbMeC = oiseauDesHaies('#25222b', '#2e2a35', '#ffab2e', 0.034, HBN.me),
  hbReC = oiseauDesHaies('#c08a5a', '#f2e6d2', '#4a4650', 0.022, 6, [
    [Forme.boite(0.03, 0.0065, 0.012), '#1e1a1c', Forme.place(0, 0.054, 0.0225)]
  ]),
  hbCrC = oiseauDesHaies('#b8663a', '#f0d8b4', '#4a4650', 0.05, 1, [
    [Forme.sphere(0.0155, 8, 6), '#8f9ab0', Forme.place(0, 0.0565, 0.015, 1.05, 0.8, 1)],
    [Forme.boite(0.015, 0.0035, 0.01), '#25222b', Forme.place(0, 0.034, -0.072, 1, 1, 1, 0.18)]
  ]);
const hbAi = [0, 1].map(j => Forme.enNombreAvecContour(jgAi[j].geometry, 16, 0.003)),
  battreDesAilesEn = (M4, bat, plie, c, sz = 1) => {
    if (_osV) {
      bat = osBat(_osV, bat);
      const t = gestesDuQuotidien.t - (_osV.uT ?? -9);
      if (plie && _osV.u >= 1 && t < 0.4) {
        plie = false;
        bat = 0.9 * (1 - t / 0.4) + 0.25 * Math.sin(t * 40);
      }
    }
    for (const [j, k] of [
      [0, 1],
      [1, -1]
    ]) {
      plie
        ? Dessin.attacher(_hbB, M4, k * 0.017, 0.036, 0.002, 0, k * 1.25, k * -0.5)
        : Dessin.attacher(_hbB, M4, k * 0.014, 0.04, 0, 0, 0, k * bat);
      _hbB.scale(_hb3.setScalar(sz));
      Dessin.ajouter(hbAi[j], _hbB, _hbK.set(c));
    }
  };
const hbCer = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 7, 5), '#e0203a', Forme.place(-0.008, 0, 0)],
    [Forme.sphere(0.0125, 7, 5), '#c8142e', Forme.place(0.009, -0.004, 0.004)],
    [Forme.cylindre(0.001, 0.001, 0.024, 3), '#6f8a3a', Forme.place(-0.004, 0.015, 0, 1, 1, 1, 0, 0, -0.3)],
    [Forme.cylindre(0.001, 0.001, 0.026, 3), '#6f8a3a', Forme.place(0.005, 0.012, 0.002, 1, 1, 1, 0, 0, 0.3)]
  ]),
  HBN.ce * 9,
  0.002
);
const hbMaC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 10, 8), '#2a2e3a', Forme.place(0, 0.043, 0, 0.92, 1.3, 0.9)],
    [Forme.sphere(0.029, 9, 7), '#ffffff', Forme.place(0, 0.04, 0.0085, 0.88, 1.25, 0.85)],
    [Forme.sphere(0.0225, 9, 7), '#2a2e3a', Forme.place(0, 0.094, 0.003)],
    [Forme.sphere(0.012, 7, 5), '#ffffff', Forme.place(0.0085, 0.094, 0.0135, 0.9, 1, 0.8)],
    [Forme.sphere(0.012, 7, 5), '#ffffff', Forme.place(-0.0085, 0.094, 0.0135, 0.9, 1, 0.8)],
    [Forme.cone(0.0045, 0.017, 5), '#ff9a3c', Forme.place(0, 0.09, 0.03, 1, 1, 1, Math.PI / 2)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.012, 6, 5), '#2a2e3a', Forme.place(k * 0.033, 0.047, 0, 0.4, 2, 0.95, 0, 0, k * 0.22)],
      [Forme.sphere(0.011, 6, 4), '#ff9a3c', Forme.place(k * 0.013, 0.004, 0.01, 1, 0.45, 1.5)]
    ]),
    ...Forme.oeil(0.0098, 0.098, 0.0215, 0.003)
  ]),
  HBN.ma,
  0.004
);
const hbPhC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.052, 10, 8), '#8e959e', Forme.place(0, 0.036, -0.01, 0.9, 0.72, 1.9)],
    [Forme.sphere(0.042, 9, 7), '#c9ced4', Forme.place(0, 0.026, 0, 0.85, 0.6, 1.8)],
    [Forme.sphere(0.034, 9, 7), '#969da6', Forme.place(0, 0.056, 0.085)],
    [Forme.sphere(0.017, 7, 5), '#c9ced4', Forme.place(0, 0.047, 0.112, 1.2, 0.8, 0.8)],
    [Forme.sphere(0.0058, 5, 4), '#17110d', Forme.place(0, 0.053, 0.126)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.02, 6, 5), '#7d848e', Forme.place(k * 0.05, 0.017, 0.025, 1.5, 0.3, 0.8, 0, k * 0.5, 0)],
      [Forme.sphere(0.017, 6, 5), '#7d848e', Forme.place(k * 0.016, 0.03, -0.115, 0.7, 0.35, 1.8, 0, k * -0.35, 0)]
    ]),
    ...Forme.oeil(0.015, 0.064, 0.112, 0.0062)
  ]),
  1,
  0.005
);
const hbNid = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 7), '#d8c8a4', Forme.place(0, -0.06, 0, 0.85, 1.25, 0.85)],
      [Forme.cone(0.026, 0.05, 7), '#c8b48c', Forme.place(0, 0.015, 0)],
      [Forme.cylindre(0.0165, 0.019, 0.036, 8), '#e4d6b4', Forme.place(0, -0.04, 0.042, 1, 1, 1, Math.PI / 2 + 0.25)],
      [Forme.cylindre(0.0115, 0.0115, 0.006, 8), '#3a2c22', Forme.place(0, -0.036, 0.0595, 1, 1, 1, Math.PI / 2 + 0.25)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.012, 5, 4),
        '#f0e8d4',
        Forme.place(Math.cos(i * 1.3) * 0.04, -0.03 - i * 0.014, Math.sin(i * 1.3) * 0.034 - 0.008)
      ])
    ]),
    1,
    0.004
  ),
  hbBec = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0095, 7, 5), '#c08a5a', Forme.place(0, 0, 0)],
      [Forme.cone(0.0062, 0.013, 5), '#ffb03a', Forme.place(0, 0.001, 0.011, 1, 1, 1, Math.PI / 2)],
      ...Forme.oeil(0.0058, 0.004, 0.006, 0.0018)
    ]),
    3,
    0.002
  );
const hbSoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0155, 8, 6), '#d08a4a', Forme.place(0, 0.013, 0, 0.88, 0.85, 1.35)],
      [Forme.sphere(0.011, 7, 5), '#fff4e2', Forme.place(0, 0.008, 0.003, 0.85, 0.7, 1.3)],
      [Forme.sphere(0.0105, 7, 5), '#d8924e', Forme.place(0, 0.0185, 0.0195)],
      [Forme.sphere(0.0024, 4, 3), '#e88a8a', Forme.place(0, 0.0175, 0.0305)],
      ...[1, -1].map(k => [Forme.sphere(0.0055, 6, 4), '#e8b088', Forme.place(k * 0.0082, 0.0275, 0.015, 1, 1, 0.45)]),
      Forme.branche(Forme.point(0, 0.011, -0.017), Forme.point(0, 0.011, -0.032), 0.0014, 0.0012, '#e0a878'),
      Forme.branche(Forme.point(0, 0.011, -0.032), Forme.point(0, 0.017, -0.045), 0.0012, 0.001, '#e0a878'),
      Forme.branche(Forme.point(0, 0.017, -0.045), Forme.point(0, 0.029, -0.053), 0.001, 0.0007, '#e0a878'),
      ...Forme.oeil(0.006, 0.0215, 0.0268, 0.0023)
    ]),
    HBN.so,
    0.002
  ),
  hbBou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#c8b060', Forme.place(0, 0, 0)],
      [Forme.sphere(0.009, 6, 5), '#4a3a22', Forme.place(0, 0.002, 0.02, 1, 1, 0.6)],
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.cylindre(0.0252, 0.0252, 0.0025, 9),
        i % 2 ? '#e0cc80' : '#b09848',
        Forme.place(0, 0, 0, 1.04, 1, 1.04, i * 0.45, 0, i * 0.8)
      ])
    ]),
    1,
    0.002
  );
const hbPaC = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0035, 5, 4), '#3a2a24', Forme.place(0, 0, 0, 1, 1, 3.4)],
      [Forme.sphere(0.0038, 5, 4), '#3a2a24', Forme.place(0, 0.001, 0.012)]
    ]),
    HBN.bd,
    Forme.matiere(1)
  ),
  hbPaA = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.017, 7, 4), '#ff9448', Forme.place(k * 0.015, 0, 0.006, 1, 0.12, 0.85)],
        [Forme.sphere(0.013, 7, 4), '#f07a34', Forme.place(k * 0.012, 0, -0.011, 1, 0.12, 0.85)],
        [Forme.sphere(0.0065, 6, 4), '#2e2220', Forme.place(k * 0.027, 0.0012, 0.012, 1, 0.2, 0.9)],
        [Forme.sphere(0.0028, 4, 3), '#ffffff', Forme.place(k * 0.0275, 0.003, 0.0135, 1, 0.3, 1)],
        [Forme.sphere(0.0028, 4, 3), '#2e2220', Forme.place(k * 0.015, 0.0022, -0.015, 1, 0.3, 1)]
      ]),
      HBN.bd,
      0.0022
    )
  );
const hbAll = [hbAbC, hbAbA, hbMeC, hbReC, hbCrC, ...hbAi, hbCer, hbMaC, hbPhC, hbNid, hbBec, hbSoC, hbBou, hbPaC, ...hbPaA];
/* où pendent les cerises, dans le repère de l'arbre */
const HBC = Array.from({ length: 9 }, (_, i) => {
  const a = i * 0.698 + 0.2;
  return [Math.cos(a) * (0.15 + 0.05 * (i % 2)), 0.27 + 0.03 * (i % 3), Math.sin(a) * (0.15 + 0.05 * (i % 2))];
});
/* un point du feuillage : direction et hauteur, dans le monde */
const hbCime = (t, i, h) => [Sphere.decaler(t.p, (i % 3 ? 0.009 : 0.003) * t.s, i * 2.3, new V3()), h * t.s];

/* ---------- la lavande : chacune sa fleur ---------- */

/* ---------- le cerisier et ses voleurs ---------- */

function ntBase(t, out) {
  Dessin.repereEn(t.p, t.h, Planete.rayonDuSol(t.p) - 0.012, t.s);
  return out.copy(_zM);
}
/* ---------- le bac de glace ---------- */

const hbY = b => 0.058 * largeurDeLIceberg(b);
/* ---------- la rémiz ---------- */

/* ---------- le blé : en bas les souris, en haut la crécerelle ---------- */
const hbEpi = f =>
  ecosysteme.si === 0
    ? clamp((ecosysteme.f + f.d - 0.1) / 0.5, 0, 1)
    : ecosysteme.si === 1
      ? 1
      : ecosysteme.si === 2
        ? 1 - clamp((ecosysteme.f + f.d - 0.5) / 0.4, 0, 1)
        : 0;

/* ---------- les belles-dames ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

natureHabitee.brancher();
