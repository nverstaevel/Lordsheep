/* ---------- Modèles ---------- */

const DARK = '#2b2320',
  WOOL = '#ffffff',
  LEGS = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ];
const sheepGeo = Forme.assembler([
  [Forme.sphere(0.17, 14, 10), WOOL, Forme.place(0, 0.26, 0, 1, 0.85, 1.2)],
  [Forme.sphere(0.1), WOOL, Forme.place(0.11, 0.3, 0.02)],
  [Forme.sphere(0.1), WOOL, Forme.place(-0.11, 0.3, 0.02)],
  [Forme.sphere(0.11), WOOL, Forme.place(0, 0.37, -0.04)],
  [Forme.sphere(0.09), WOOL, Forme.place(0, 0.34, 0.1)],
  [Forme.sphere(0.09), WOOL, Forme.place(0, 0.29, -0.18)],
  [Forme.sphere(0.085, 12, 9), DARK, Forme.place(0, 0.3, 0.25, 0.9, 1, 1.15)],
  [Forme.sphere(0.04), DARK, Forme.place(0.085, 0.33, 0.22, 1.3, 0.5, 0.8)],
  [Forme.sphere(0.04), DARK, Forme.place(-0.085, 0.33, 0.22, 1.3, 0.5, 0.8)],
  [Forme.sphere(0.05), WOOL, Forme.place(0, 0.385, 0.22)],
  [Forme.sphere(0.03, 10, 8), '#ffffff', Forme.place(0.036, 0.33, 0.315)],
  [Forme.sphere(0.03, 10, 8), '#ffffff', Forme.place(-0.036, 0.33, 0.315)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.place(0.038, 0.333, 0.343)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.place(-0.038, 0.333, 0.343)],
  ...LEGS.map(([a, b]) => [Forme.cylindre(0.026, 0.022, 0.17), DARK, Forme.place(a * 0.07, 0.085, b * 0.1)])
]);
const WG = '#7a7f88',
  WD = '#4a4e56';
const wolfGeo = Forme.assembler([
  [Forme.sphere(0.15, 14, 10), WG, Forme.place(0, 0.3, 0, 0.85, 0.8, 1.55)],
  [Forme.sphere(0.1), '#cfd2d8', Forme.place(0, 0.25, 0.1, 0.8, 0.6, 1.1)],
  [Forme.sphere(0.12, 14, 10), WG, Forme.place(0, 0.44, 0.27)],
  [Forme.sphere(0.06, 11, 8), WG, Forme.place(0, 0.413, 0.395, 0.86, 0.72, 1.75, 0.1)],
  [Forme.sphere(0.021), '#111111', Forme.place(0, 0.424, 0.495, 1.1, 0.85, 0.8)],
  [Forme.cone(0.045, 0.14, 8), WD, Forme.place(0.065, 0.57, 0.25)],
  [Forme.cone(0.045, 0.14, 8), WD, Forme.place(-0.065, 0.57, 0.25)],
  [Forme.sphere(0.0215, 10, 8), '#f2b83a', Forme.place(0.054, 0.472, 0.358, 0.9, 0.8, 1)],
  [Forme.sphere(0.0215, 10, 8), '#f2b83a', Forme.place(-0.054, 0.472, 0.358, 0.9, 0.8, 1)],
  [Forme.sphere(0.0125, 8, 6), '#111111', Forme.place(0.0575, 0.473, 0.371)],
  [Forme.sphere(0.0125, 8, 6), '#111111', Forme.place(-0.0575, 0.473, 0.371)],
  [Forme.sphere(0.045, 9, 6), '#cfd2d8', Forme.place(0, 0.385, 0.38, 0.85, 0.5, 1.9, 0.1)],
  [Forme.sphere(0.052, 9, 7), WG, Forme.place(0, 0.29, -0.31, 0.85, 0.85, 2.6, -0.62)],
  ...LEGS.map(([a, b]) => [Forme.cylindre(0.03, 0.026, 0.2), WD, Forme.place(a * 0.07, 0.1, b * 0.15)])
]);
/* ce que les feuilles cachaient : [angle, départ, portée, montée, épaisseur] */
const BRANCHES_NUES = [
  [0.4, 0.3, 0.02, 0.36, 0.03],
  [0.2, 0.33, 0.21, 0.17, 0.018],
  [1.3, 0.38, 0.16, 0.22, 0.016],
  [2.5, 0.32, 0.2, 0.2, 0.018],
  [3.7, 0.36, 0.18, 0.16, 0.016],
  [4.9, 0.42, 0.13, 0.2, 0.013],
  [5.7, 0.46, 0.11, 0.18, 0.012]
];
/* chaque branche se divise en deux, un peu plus loin */
const RAMEAUX = BRANCHES_NUES.flatMap(([a, y, l, h, r], i) => {
  const P = (b, m, n) => Forme.point(Math.cos(b) * m, n, Math.sin(b) * m),
    o = P(a, 0.012, y),
    m = P(a, l * 0.55, y + h * 0.5),
    f = P(a, l, y + h);
  return [
    [o, m, r, r * 0.62],
    [m, f, r * 0.62, r * 0.12],
    [m, P(a + 0.55 + (i ? 0 : 0.9), Math.max(l, 0.1) * 0.95, y + h * 0.72), r * 0.45, r * 0.1],
    [o.clone().lerp(m, 0.8), P(a - 0.6 - (i ? 0 : 1.4), Math.max(l, 0.1) * 0.85, y + h * 0.95), r * 0.42, r * 0.1]
  ];
});
const treeGeo = Forme.assembler([
  [Forme.cylindre(0.05, 0.07, 0.32, 8), '#8b5a2b', Forme.place(0, 0.16, 0)],
  [Forme.cylindre(0.012, 0.02, 0.16, 5), '#8b5a2b', Forme.place(0.07, 0.36, 0, 1, 1, 1, 0.8)],
  [Forme.cylindre(0.012, 0.02, 0.14, 5), '#8b5a2b', Forme.place(-0.06, 0.37, 0, 1, 1, 1, -0.7)],
  ...RAMEAUX.map(([a, b, r0, r1]) => {
    const [g, c, m] = Forme.branche(a, b, r0, r1, '#8b5a2b');
    return [new THREE.CylinderGeometry(r1, r0, g.parameters.height, r0 > 0.012 ? 5 : 3, 1, true), c, m];
  })
]);
const leafGeo = Forme.assembler([
  [Forme.sphere(0.2, 12, 9), '#e6e6e6', Forme.place(0, 0.45, 0)],
  [Forme.sphere(0.15, 12, 9), '#ffffff', Forme.place(0.13, 0.38, 0.06)],
  [Forme.sphere(0.14, 12, 9), '#f0f0f0', Forme.place(-0.12, 0.4, -0.05)],
  [Forme.sphere(0.12, 12, 9), '#ffffff', Forme.place(0.02, 0.58, 0.04)]
]);
const rabbitGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), '#b59a7a', Forme.place(0, 0.1, -0.01, 1, 0.9, 1.25)],
  [Forme.sphere(0.065, 10, 8), '#b59a7a', Forme.place(0, 0.17, 0.1)],
  [Forme.sphere(0.022, 6, 5), '#b59a7a', Forme.place(0.03, 0.27, 0.08, 1, 3.2, 0.7)],
  [Forme.sphere(0.022, 6, 5), '#b59a7a', Forme.place(-0.03, 0.27, 0.08, 1, 3.2, 0.7)],
  [Forme.sphere(0.012, 6, 5), '#f2a0a8', Forme.place(0.03, 0.27, 0.095, 1, 2.6, 0.4)],
  [Forme.sphere(0.012, 6, 5), '#f2a0a8', Forme.place(-0.03, 0.27, 0.095, 1, 2.6, 0.4)],
  [Forme.sphere(0.035, 8, 6), '#ffffff', Forme.place(0, 0.12, -0.13)],
  [Forme.sphere(0.04, 8, 6), '#f1e6d6', Forme.place(0, 0.15, 0.14, 1, 0.7, 0.6)],
  [Forme.sphere(0.014, 6, 5), '#111111', Forme.place(0.036, 0.19, 0.145)],
  [Forme.sphere(0.014, 6, 5), '#111111', Forme.place(-0.036, 0.19, 0.145)],
  [Forme.sphere(0.012, 6, 5), '#e88a9a', Forme.place(0, 0.17, 0.17)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.044, 8, 6), '#a88d6e', Forme.place(k * 0.052, 0.062, -0.06, 0.6, 1, 1.25, -0.3)],
    [Forme.sphere(0.018, 7, 5), '#c4ab8b', Forme.place(k * 0.055, 0.013, -0.03, 0.85, 0.65, 2.9)],
    [Forme.cylindre(0.017, 0.013, 0.075, 6), '#b59a7a', Forme.place(k * 0.034, 0.045, 0.07)],
    [Forme.sphere(0.015, 7, 5), '#c4ab8b', Forme.place(k * 0.034, 0.01, 0.08, 0.9, 0.7, 1.5)]
  ])
]);
/* deux longues pattes derrière, deux courtes devant : elles s'ouvrent et se referment à chaque bond */
{
  const ar = Genoux.pivot(0.085, -0.075),
    av = Genoux.pivot(0.09, 0.065);
  Genoux.marquer(rabbitGeo, { 11: ar, 12: ar, 13: av, 14: av, 15: ar, 16: ar, 17: av, 18: av });
}
const MAXRB = 60;
const rockGeo = Forme.assembler([
  [Forme.sphere(0.13, 10, 8), '#aaa398', Forme.place(0, 0.05, 0, 1.1, 0.75, 1)],
  [Forme.sphere(0.08, 10, 8), '#938c82', Forme.place(0.12, 0.03, 0.05, 1, 0.7, 1)]
]);

const tuftGeo = Forme.cone(0.06, 0.24, 5);
tuftGeo.translate(0, 0.12, 0);

const MAXG = 200,
  GNAT = 140,
  MAXT = 170,
  MAXR = 70;

const grassBase = [];

const _cw = new THREE.Vector3();
const grassMesh = new THREE.InstancedMesh(tuftGeo, Forme.matiere(0), MAXG * 5);
const treeMesh = new THREE.InstancedMesh(treeGeo, Forme.matiere(1), MAXT);
const leafMesh = new THREE.InstancedMesh(leafGeo, Forme.matiere(1), MAXT);
leafMesh.instanceMatrix = treeMesh.instanceMatrix;
const rabbitMesh = new THREE.InstancedMesh(rabbitGeo, Forme.matiere(1), MAXRB);
const CROWC = '#2c2c38',
  CRB = '#26252e';
const crowGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), CROWC, Forme.place(0, 0.13, 0, 0.85, 0.8, 1.35)],
  [Forme.sphere(0.065, 10, 8), CROWC, Forme.place(0, 0.21, 0.12)],
  [Forme.cone(0.023, 0.105, 7), CRB, Forme.place(0, 0.203, 0.215, 1, 1, 1.25, Math.PI / 2 + 0.08)],
  [Forme.sphere(0.0135, 7, 5), '#6a5a4a', Forme.place(0.046, 0.226, 0.153, 0.8, 1, 1)],
  [Forme.sphere(0.0135, 7, 5), '#6a5a4a', Forme.place(-0.046, 0.226, 0.153, 0.8, 1, 1)],
  [Forme.sphere(0.0105, 6, 5), '#111111', Forme.place(0.0495, 0.227, 0.1575)],
  [Forme.sphere(0.0105, 6, 5), '#111111', Forme.place(-0.0495, 0.227, 0.1575)],
  [Forme.boite(0.08, 0.015, 0.13), CROWC, Forme.place(0, 0.14, -0.16, 1, 1, 1, 0.35)],
  [Forme.cylindre(0.008, 0.008, 0.07, 4), CRB, Forme.place(0.03, 0.035, 0)],
  [Forme.cylindre(0.008, 0.008, 0.07, 4), CRB, Forme.place(-0.03, 0.035, 0)]
]);
const MAXCR = 12,
  MAXBV = 6,
  MAXCA = 22;
const crowMesh = new THREE.InstancedMesh(crowGeo, Forme.matiere(1), MAXCR);
const crowWL = new THREE.InstancedMesh(
  Forme.assembler([[Forme.boite(0.17, 0.014, 0.11), '#1d1d27', Forme.place(0.085, 0, 0)]]),
  Forme.matiere(1),
  MAXCR
);
const crowWR = new THREE.InstancedMesh(
  Forme.assembler([[Forme.boite(0.17, 0.014, 0.11), '#1d1d27', Forme.place(-0.085, 0, 0)]]),
  Forme.matiere(1),
  MAXCR
);
const BVC = '#8a5a32';
const beavGeo = Forme.assembler([
  [Forme.sphere(0.11, 12, 9), BVC, Forme.place(0, 0.11, 0, 1, 0.85, 1.35)],
  [Forme.sphere(0.075, 10, 8), BVC, Forme.place(0, 0.15, 0.15)],
  [Forme.sphere(0.019, 8, 6), '#2a1a10', Forme.place(0, 0.163, 0.232, 1.2, 0.8, 0.8)],
  [Forme.boite(0.024, 0.03, 0.008), '#e8a24a', Forme.place(0, 0.108, 0.218)],
  [Forme.sphere(0.042, 9, 7), '#a8743f', Forme.place(0, 0.14, 0.195, 1.15, 0.8, 0.9)],
  [Forme.sphere(0.0115, 6, 5), '#17110d', Forme.place(0.05, 0.183, 0.196)],
  [Forme.sphere(0.0115, 6, 5), '#17110d', Forme.place(-0.05, 0.183, 0.196)],
  [Forme.sphere(0.018, 6, 5), '#6b4423', Forme.place(0.055, 0.207, 0.125, 0.7, 1, 1)],
  [Forme.sphere(0.018, 6, 5), '#6b4423', Forme.place(-0.055, 0.207, 0.125, 0.7, 1, 1)],
  ...[1, -1].flatMap(k => [
    [Forme.cylindre(0.021, 0.016, 0.075, 6), '#6b4423', Forme.place(k * 0.058, 0.045, 0.095)],
    [Forme.sphere(0.02, 7, 5), '#3a2414', Forme.place(k * 0.058, 0.011, 0.107, 1, 0.55, 1.4)],
    [Forme.cylindre(0.028, 0.02, 0.07, 6), '#6b4423', Forme.place(k * 0.068, 0.045, -0.075)],
    [Forme.sphere(0.026, 7, 5), '#3a2414', Forme.place(k * 0.072, 0.012, -0.055, 1, 0.45, 1.75)]
  ])
]);
{
  const P = [];
  for (const k of [1, -1])
    P.push(Genoux.pivot(0.08, 0.09, k), Genoux.pivot(0.08, 0.09, k), Genoux.pivot(0.08, -0.08, -k), Genoux.pivot(0.08, -0.08, -k));
  Genoux.marquer(beavGeo, Object.fromEntries(P.map((m, i) => [9 + i, m])));
}
const beavMesh = new THREE.InstancedMesh(beavGeo, Forme.matiere(1), MAXBV);
const beavTail = new THREE.InstancedMesh(
  Forme.assembler([
    [Forme.sphere(0.1, 11, 7), '#4a2f1b', Forme.place(0, 0, -0.112, 0.6, 0.12, 1.02)],
    [Forme.sphere(0.034, 8, 6), '#6a4326', Forme.place(0, 0.002, -0.012, 0.85, 0.55, 1.2)],
    /* les écailles : trois nervures en long, quatre en travers */
    ...[-0.024, 0, 0.024].map(x => [
      Forme.sphere(0.08, 5, 5),
      '#33200f',
      Forme.place(x, 0.0055, -0.115, 0.018, 0.095, 0.95 - 6 * Math.abs(x))
    ]),
    ...[-0.06, -0.095, -0.13, -0.165].map((z, i) => [
      Forme.sphere(0.05, 6, 4),
      '#33200f',
      Forme.place(0, 0.0055, z, [0.9, 1.05, 1, 0.75][i], 0.15, 0.03)
    ])
  ]),
  Forme.matiere(1),
  MAXBV
);
const beavLog = new THREE.InstancedMesh(
  (() => {
    const g = Forme.cylindre(0.03, 0.03, 0.34, 7);
    g.rotateZ(Math.PI / 2);
    return Forme.assembler([
      [g, '#a06a35', Forme.place(0, 0, 0)],
      [Forme.sphere(0.031, 6, 5), '#f0cf95', Forme.place(0.17, 0, 0, 0.25, 1, 1)],
      [Forme.sphere(0.031, 6, 5), '#f0cf95', Forme.place(-0.17, 0, 0, 0.25, 1, 1)],
      [Forme.sphere(0.018, 5, 4), '#56b546', Forme.place(0.06, 0.03, 0)]
    ]);
  })(),
  Forme.matiere(1),
  MAXBV
);
const CAC = '#4f9a3c';
const cactGeo = Forme.assembler([
  [Forme.cylindre(0.05, 0.06, 0.42, 8), CAC, Forme.place(0, 0.21, 0)],
  [Forme.sphere(0.05, 8, 6), CAC, Forme.place(0, 0.42, 0)],
  [Forme.sphere(0.032, 6, 5), CAC, Forme.place(0.06, 0.2, 0, 1.8, 1, 1)],
  [Forme.cylindre(0.03, 0.03, 0.14, 6), CAC, Forme.place(0.1, 0.27, 0)],
  [Forme.sphere(0.03, 6, 5), CAC, Forme.place(0.1, 0.34, 0)],
  [Forme.sphere(0.03, 6, 5), CAC, Forme.place(-0.06, 0.15, 0, 1.8, 1, 1)],
  [Forme.cylindre(0.028, 0.028, 0.1, 6), CAC, Forme.place(-0.1, 0.2, 0)],
  [Forme.sphere(0.028, 6, 5), CAC, Forme.place(-0.1, 0.25, 0)],
  [Forme.sphere(0.022, 6, 5), '#ff7fb0', Forme.place(0, 0.47, 0)]
]);
const cactMesh = new THREE.InstancedMesh(cactGeo, Forme.matiere(1), MAXCA);

const lodgeGeo = Forme.assembler([
  [Forme.cone(0.42, 0.38, 9), '#7a5130', Forme.place(0, 0.12, 0)],
  [Forme.cylindre(0.025, 0.025, 0.6, 5), '#5d3a1e', Forme.place(0.05, 0.2, 0, 1, 1, 1, 1.1)],
  [Forme.cylindre(0.025, 0.025, 0.55, 5), '#a06a35', Forme.place(-0.08, 0.18, 0.05, 1, 1, 1, -1.2)],
  [Forme.cylindre(0.022, 0.022, 0.5, 5), '#8b5a2b', Forme.place(0, 0.25, -0.1, 1, 1, 1, 0.9)],
  [Forme.sphere(0.07, 8, 6), '#3a2414', Forme.place(0, 0.05, 0.33, 1.4, 0.9, 0.6)]
]);
const damGeo = Forme.assembler([
  [Forme.boite(0.64, 0.06, 0.06), '#8b5a2b', Forme.place(0, 0.03, -0.035)],
  [Forme.boite(0.6, 0.06, 0.06), '#a06a35', Forme.place(0, 0.03, 0.035)],
  [Forme.boite(0.56, 0.06, 0.06), '#7a4e25', Forme.place(0, 0.09, 0)],
  [Forme.boite(0.42, 0.05, 0.05), '#a06a35', Forme.place(0, 0.14, 0)],
  [Forme.cylindre(0.012, 0.012, 0.16, 4), '#5d3a1e', Forme.place(0.2, 0.12, 0, 1, 1, 1, 0.5)],
  [Forme.cylindre(0.012, 0.012, 0.16, 4), '#5d3a1e', Forme.place(-0.15, 0.12, 0, 1, 1, 1, -0.6)],
  [Forme.sphere(0.035, 6, 5), '#56b546', Forme.place(0.1, 0.06, 0.07)],
  [Forme.sphere(0.035, 6, 5), '#56b546', Forme.place(-0.22, 0.05, 0.07)]
]);
const rockMesh = new THREE.InstancedMesh(rockGeo, Forme.matiere(1), MAXR);
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXT; i++) leafMesh.setColorAt(i, c);
  for (let i = 0; i < MAXG * 5; i++) {
    grassMesh.setColorAt(i, c.setHSL(0.26 + Math.random() * 0.06, 0.65, 0.42 + Math.random() * 0.12));
    grassBase.push(c.clone());
  }
}
const stumpGeo = Forme.assembler([
  [Forme.cylindre(0.06, 0.085, 0.12, 9), '#8b5a2b', Forme.place(0, 0.06, 0)],
  [Forme.cylindre(0.058, 0.058, 0.015, 9), '#f0cf95', Forme.place(0, 0.125, 0)],
  [Forme.boite(0.18, 0.03, 0.04), '#7a4e25', Forme.place(0.12, 0.015, 0.05)],
  [Forme.sphere(0.035, 8, 6), '#56b546', Forme.place(-0.06, 0.03, 0.06)]
]);
const stumpMesh = new THREE.InstancedMesh(stumpGeo, Forme.matiere(1), MAXT);
const _bloomC = new THREE.Color('#ffb3d6'),
  _bloom2C = new THREE.Color('#fff4a8');
const hulls = [];
for (const m of [
  grassMesh,
  treeMesh,
  rockMesh,
  stumpMesh,
  leafMesh,
  rabbitMesh,
  crowMesh,
  crowWL,
  crowWR,
  beavMesh,
  beavTail,
  beavLog,
  cactMesh
]) {
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
}
for (const [m, n, th] of [
  [treeMesh, MAXT, 0.02],
  [rockMesh, MAXR, 0.02],
  [stumpMesh, MAXT, 0.02],
  [leafMesh, MAXT, 0.02],
  [rabbitMesh, MAXRB, 0.016],
  [crowMesh, MAXCR, 0.014],
  [crowWL, MAXCR, 0.01],
  [crowWR, MAXCR, 0.01],
  [beavMesh, MAXBV, 0.016],
  [beavTail, MAXBV, 0.012],
  [beavLog, MAXBV, 0.012],
  [cactMesh, MAXCA, 0.016]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
/* une couleur écrite en texte n'est déchiffrée qu'une fois */
{
  const lu = new Map(),
    dec = THREE.Color.prototype.setStyle;
  THREE.Color.prototype.setStyle = function (t) {
    const c = lu.get(t);
    if (c) {
      this.r = c[0];
      this.g = c[1];
      this.b = c[2];
      return this;
    }
    dec.call(this, t);
    if (lu.size < 3000) lu.set(t, [this.r, this.g, this.b]);
    return this;
  };
}
/* vers la carte graphique, on n'envoie que les exemplaires montrés, pas toute la réserve ; et ce qui est vide ne se dessine pas */
class CarteGraphique {
  L = [];
  n = 0;
  pas = 0;
  /* les troupes qui ont quelqu'un à montrer, cette image-ci */
  peuples = [];

  static pareilles(L, K) {
    return (
      L.length === K.length && L.every(([m, A], i) => m === K[i][0] && A.length === K[i][1].length && A.every((a, j) => a === K[i][1][j]))
    );
  }

  trier() {
    if (this.pas-- <= 0) {
      this.pas = 90;
      const L = [];
      scene.traverse(m => {
        if (m.isInstancedMesh && !m.userData.verre) {
          const A = [m.instanceMatrix];
          if (m.instanceColor) A.push(m.instanceColor);
          for (const k in m.geometry.attributes) {
            const a = m.geometry.attributes[k];
            if (a.isInstancedBufferAttribute) A.push(a);
          }
          L.push([m, A]);
        }
      });
      /* presque toujours, rien n'a changé : garder la même liste évite de refaire toutes les troupes */
      if (!CarteGraphique.pareilles(L, this.L)) this.L = L;
    }
    const n = ++this.n;
    /* des rangs, pas des « for of » : sans l'accélération du navigateur, déplier deux mille paires par image se sent */
    const L = this.L,
      P = this.peuples;
    let np = 0;
    for (let i = 0; i < L.length; i++) {
      const e = L[i],
        m = e[0],
        c = m.count;
      m.layers.mask = c ? 1 : 0;
      if (!c) continue;
      P[np++] = e;
      const A = e[1];
      for (let j = 0; j < A.length; j++) {
        const a = A[j];
        if (a._gn !== n) {
          a._gn = n;
          a._gc = c;
        } else if (c > a._gc) a._gc = c;
      }
    }
    for (let i = 0; i < np; i++) {
      const A = P[i][1];
      for (let j = 0; j < A.length; j++) {
        const a = A[j];
        if (a._gv === n) continue;
        a._gv = n;
        const c = Math.min(a._gc, a.count);
        if (a._ver === undefined) {
          a._ver = a.version;
          a._haut = a.count;
        } /* premier envoi : tout */
        /* triée à l'image d'avant et rien de neuf : vuesAllegees décide s'il faut la renvoyer */
        if (cadenceAlternee.gestesAuRepos && a._haut === 0 && a.version === a._ver) continue;
        if (a.version !== a._ver) a._haut = c;
        else if (c > a._haut) {
          a._haut = c;
          a.needsUpdate = true;
        } else continue;
        a._ver = a.version;
        a.updateRange.offset = 0;
        a.updateRange.count = c >= a.count ? -1 : c * a.itemSize;
      }
    }
  }
}
const carteGraphique = new CarteGraphique();

const syncHulls = () => {
  for (let i = 0; i < hulls.length; i++) hulls[i][1].count = hulls[i][0].count;
};

const UP = new V3(0, 1, 0);
function place(o, p, lift = 0) {
  o.position.copy(p).multiplyScalar(R * (1 + Math.max(Planete.altitude(p), 0)) + lift);
  o.quaternion.setFromUnitVectors(UP, p);
}

const clouds = [],
  nuageDeBase = { geometry: Forme.sphere(1, 16, 12), matiere: Forme.matiereBD({ color: '#ffffff' }) };
{
  for (let i = 0; i < 9; i++) {
    const piv = new THREE.Object3D(),
      g = new THREE.Group(),
      d = Sphere.lieuAuHasard();
    g.position.copy(d).multiplyScalar(R * rnd(1.34, 1.45));
    g.quaternion.setFromUnitVectors(UP, d);
    for (let k = 0; k < 5; k++) {
      const s = new THREE.Object3D();
      const r = rnd(0.32, 0.55);
      s.scale.set(r * 1.25, r * 0.75, r);
      s.position.set(rnd(-0.75, 0.75), rnd(-0.05, 0.15), rnd(-0.35, 0.35));
      g.add(s);
    }
    piv.add(g);
    scene.add(piv);
    clouds.push({ piv, ax: Sphere.lieuAuHasard(), sp: rnd(0.008, 0.025) });
  }
}
