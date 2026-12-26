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
  [Forme.sphere(0.17, 14, 10), WOOL, Forme.placeSimple(0, 0.26, 0, 1, 0.85, 1.2)],
  [Forme.sphere(0.1), WOOL, Forme.placeSimple(0.11, 0.3, 0.02)],
  [Forme.sphere(0.1), WOOL, Forme.placeSimple(-0.11, 0.3, 0.02)],
  [Forme.sphere(0.11), WOOL, Forme.placeSimple(0, 0.37, -0.04)],
  [Forme.sphere(0.09), WOOL, Forme.placeSimple(0, 0.34, 0.1)],
  [Forme.sphere(0.09), WOOL, Forme.placeSimple(0, 0.29, -0.18)],
  [Forme.sphere(0.085, 12, 9), DARK, Forme.placeSimple(0, 0.3, 0.25, 0.9, 1, 1.15)],
  [Forme.sphere(0.04), DARK, Forme.placeSimple(0.085, 0.33, 0.22, 1.3, 0.5, 0.8)],
  [Forme.sphere(0.04), DARK, Forme.placeSimple(-0.085, 0.33, 0.22, 1.3, 0.5, 0.8)],
  [Forme.sphere(0.05), WOOL, Forme.placeSimple(0, 0.385, 0.22)],
  [Forme.sphere(0.03, 10, 8), '#ffffff', Forme.placeSimple(0.036, 0.33, 0.315)],
  [Forme.sphere(0.03, 10, 8), '#ffffff', Forme.placeSimple(-0.036, 0.33, 0.315)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(0.038, 0.333, 0.343)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(-0.038, 0.333, 0.343)],
  ...LEGS.map(([a, b]) => [Forme.cylindre(0.026, 0.022, 0.17), DARK, Forme.placeSimple(a * 0.07, 0.085, b * 0.1)])
]);
const WG = '#7a7f88',
  WD = '#4a4e56';
const wolfGeo = Forme.assembler([
  [Forme.sphere(0.15, 14, 10), WG, Forme.placeSimple(0, 0.3, 0, 0.85, 0.8, 1.55)],
  [Forme.sphere(0.1), '#cfd2d8', Forme.placeSimple(0, 0.25, 0.1, 0.8, 0.6, 1.1)],
  [Forme.sphere(0.12, 14, 10), WG, Forme.placeSimple(0, 0.44, 0.27)],
  [Forme.cone(0.065, 0.2, 10), WG, Forme.placeSimple(0, 0.41, 0.42, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.032), '#111111', Forme.placeSimple(0, 0.41, 0.52)],
  [Forme.cone(0.045, 0.14, 8), WD, Forme.placeSimple(0.065, 0.57, 0.25)],
  [Forme.cone(0.045, 0.14, 8), WD, Forme.placeSimple(-0.065, 0.57, 0.25)],
  [Forme.sphere(0.032, 10, 8), '#ffd23f', Forme.placeSimple(0.05, 0.48, 0.36)],
  [Forme.sphere(0.032, 10, 8), '#ffd23f', Forme.placeSimple(-0.05, 0.48, 0.36)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(0.052, 0.482, 0.39)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(-0.052, 0.482, 0.39)],
  [Forme.boite(0.045, 0.012, 0.07), '#e04848', Forme.placeSimple(0.014, 0.378, 0.455)],
  [Forme.cone(0.065, 0.3, 8), WG, Forme.placeSimple(0, 0.42, -0.36, 1, 1, 1, -0.9)],
  ...LEGS.map(([a, b]) => [Forme.cylindre(0.03, 0.026, 0.2), WD, Forme.placeSimple(a * 0.07, 0.1, b * 0.15)])
]);
const treeGeo = Forme.assembler([
  [Forme.cylindre(0.05, 0.07, 0.32, 8), '#8b5a2b', Forme.placeSimple(0, 0.16, 0)],
  [Forme.cylindre(0.012, 0.02, 0.16, 5), '#8b5a2b', Forme.placeSimple(0.07, 0.36, 0, 1, 1, 1, 0.8)],
  [Forme.cylindre(0.012, 0.02, 0.14, 5), '#8b5a2b', Forme.placeSimple(-0.06, 0.37, 0, 1, 1, 1, -0.7)]
]);
const leafGeo = Forme.assembler([
  [Forme.sphere(0.2, 12, 9), '#e6e6e6', Forme.placeSimple(0, 0.45, 0)],
  [Forme.sphere(0.15, 12, 9), '#ffffff', Forme.placeSimple(0.13, 0.38, 0.06)],
  [Forme.sphere(0.14, 12, 9), '#f0f0f0', Forme.placeSimple(-0.12, 0.4, -0.05)],
  [Forme.sphere(0.12, 12, 9), '#ffffff', Forme.placeSimple(0.02, 0.58, 0.04)]
]);
const rabbitGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), '#b59a7a', Forme.placeSimple(0, 0.1, -0.01, 1, 0.9, 1.25)],
  [Forme.sphere(0.065, 10, 8), '#b59a7a', Forme.placeSimple(0, 0.17, 0.1)],
  [Forme.sphere(0.022, 6, 5), '#b59a7a', Forme.placeSimple(0.03, 0.27, 0.08, 1, 3.2, 0.7)],
  [Forme.sphere(0.022, 6, 5), '#b59a7a', Forme.placeSimple(-0.03, 0.27, 0.08, 1, 3.2, 0.7)],
  [Forme.sphere(0.012, 6, 5), '#f2a0a8', Forme.placeSimple(0.03, 0.27, 0.095, 1, 2.6, 0.4)],
  [Forme.sphere(0.012, 6, 5), '#f2a0a8', Forme.placeSimple(-0.03, 0.27, 0.095, 1, 2.6, 0.4)],
  [Forme.sphere(0.035, 8, 6), '#ffffff', Forme.placeSimple(0, 0.12, -0.13)],
  [Forme.sphere(0.04, 8, 6), '#f1e6d6', Forme.placeSimple(0, 0.15, 0.14, 1, 0.7, 0.6)],
  [Forme.sphere(0.014, 6, 5), '#111111', Forme.placeSimple(0.036, 0.19, 0.145)],
  [Forme.sphere(0.014, 6, 5), '#111111', Forme.placeSimple(-0.036, 0.19, 0.145)],
  [Forme.sphere(0.012, 6, 5), '#e88a9a', Forme.placeSimple(0, 0.17, 0.17)]
]);
const MAXRB = 60;
const rockGeo = Forme.assembler([
  [Forme.sphere(0.13, 10, 8), '#aaa398', Forme.placeSimple(0, 0.05, 0, 1.1, 0.75, 1)],
  [Forme.sphere(0.08, 10, 8), '#938c82', Forme.placeSimple(0.12, 0.03, 0.05, 1, 0.7, 1)]
]);
const cargoGeo = Forme.boite(0.14, 0.1, 0.14);
const tuftGeo = Forme.cone(0.06, 0.24, 5);
tuftGeo.translate(0, 0.12, 0);
const DG = '#c98a4b',
  DD = '#6b4423',
  DB = '#f6ead2';
const dogGeo = Forme.assembler([
  [Forme.sphere(0.15, 14, 10), DG, Forme.placeSimple(0, 0.3, 0, 0.85, 0.8, 1.4)],
  [Forme.sphere(0.1), DB, Forme.placeSimple(0, 0.27, 0.12, 0.8, 0.7, 1.1)],
  [Forme.sphere(0.12, 14, 10), DG, Forme.placeSimple(0, 0.44, 0.27)],
  [Forme.sphere(0.07, 12, 9), DB, Forme.placeSimple(0, 0.41, 0.39, 0.9, 0.8, 1.3)],
  [Forme.sphere(0.032), '#111111', Forme.placeSimple(0, 0.42, 0.48)],
  [Forme.sphere(0.05, 10, 8), DD, Forme.placeSimple(0.1, 0.43, 0.24, 0.5, 1.4, 0.9)],
  [Forme.sphere(0.05, 10, 8), DD, Forme.placeSimple(-0.1, 0.43, 0.24, 0.5, 1.4, 0.9)],
  [Forme.sphere(0.028, 10, 8), '#ffffff', Forme.placeSimple(0.045, 0.48, 0.36)],
  [Forme.sphere(0.028, 10, 8), '#ffffff', Forme.placeSimple(-0.045, 0.48, 0.36)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(0.047, 0.482, 0.385)],
  [Forme.sphere(0.015, 8, 6), '#111111', Forme.placeSimple(-0.047, 0.482, 0.385)],
  [Forme.boite(0.04, 0.012, 0.06), '#e04848', Forme.placeSimple(0, 0.36, 0.45)],
  [Forme.cylindre(0.088, 0.088, 0.045, 12), '#d62828', Forme.placeSimple(0, 0.37, 0.17, 1, 1, 1, 1.0)],
  [Forme.sphere(0.024, 8, 6), '#ffd23f', Forme.placeSimple(0, 0.31, 0.22)],
  [Forme.cone(0.045, 0.22, 8), DG, Forme.placeSimple(0, 0.46, -0.3, 1, 1, 1, -0.35)],
  ...LEGS.map(([a, b]) => [Forme.cylindre(0.03, 0.026, 0.2), DD, Forme.placeSimple(a * 0.07, 0.1, b * 0.14)])
]);
const MAXD = 10;
const MAXS = 160,
  MAXW = 20,
  MAXG = 200,
  GNAT = 140,
  MAXT = 170,
  MAXR = 70;

const grassBase = [];
const sheepMesh = new THREE.InstancedMesh(sheepGeo, Forme.matiere(1), MAXS);
const wolfMesh = new THREE.InstancedMesh(wolfGeo, Forme.matiere(1), MAXW);
const dogMesh = new THREE.InstancedMesh(dogGeo, Forme.matiere(1), MAXD);
const PK = '#f6b3c1',
  PD = '#e0788e',
  MAXP = 6;
const pigGeo = Forme.assembler([
  [Forme.sphere(0.15, 14, 10), PK, Forme.placeSimple(0, 0.22, 0, 1, 0.88, 1.3)],
  [Forme.sphere(0.11, 12, 9), PK, Forme.placeSimple(0, 0.3, 0.2)],
  [Forme.cylindre(0.055, 0.055, 0.05, 12), PD, Forme.placeSimple(0, 0.29, 0.31, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.012, 6, 5), '#5a2a35', Forme.placeSimple(0.02, 0.29, 0.337)],
  [Forme.sphere(0.012, 6, 5), '#5a2a35', Forme.placeSimple(-0.02, 0.29, 0.337)],
  [Forme.cone(0.045, 0.08, 6), PD, Forme.placeSimple(0.07, 0.41, 0.17, 1, 1, 1, -0.4)],
  [Forme.cone(0.045, 0.08, 6), PD, Forme.placeSimple(-0.07, 0.41, 0.17, 1, 1, 1, -0.4)],
  [Forme.sphere(0.025, 8, 6), '#ffffff', Forme.placeSimple(0.045, 0.34, 0.29)],
  [Forme.sphere(0.025, 8, 6), '#ffffff', Forme.placeSimple(-0.045, 0.34, 0.29)],
  [Forme.sphere(0.013, 6, 5), '#111111', Forme.placeSimple(0.047, 0.343, 0.31)],
  [Forme.sphere(0.013, 6, 5), '#111111', Forme.placeSimple(-0.047, 0.343, 0.31)],
  [Forme.cylindre(0.032, 0.03, 0.13, 7), PD, Forme.placeSimple(0.08, 0.065, 0.11)],
  [Forme.cylindre(0.032, 0.03, 0.13, 7), PD, Forme.placeSimple(-0.08, 0.065, 0.11)],
  [Forme.cylindre(0.032, 0.03, 0.13, 7), PD, Forme.placeSimple(0.08, 0.065, -0.11)],
  [Forme.cylindre(0.032, 0.03, 0.13, 7), PD, Forme.placeSimple(-0.08, 0.065, -0.11)]
]);
const pigMesh = new THREE.InstancedMesh(pigGeo, Forme.matiere(1), MAXP);
pigMesh.count = 0;
pigMesh.frustumCulled = false;
scene.add(pigMesh);
const pigCapGeo = Forme.assembler([
  [new THREE.SphereGeometry(0.088, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', Forme.placeSimple(0, 0.375, 0.19, 1, 0.8, 1)],
  [Forme.cylindre(0.07, 0.07, 0.012, 12), '#ffffff', Forme.placeSimple(0, 0.38, 0.27, 1, 1, 0.75)],
  [Forme.sphere(0.016, 6, 5), '#ffffff', Forme.placeSimple(0, 0.45, 0.19)]
]);
const pigCap = new THREE.InstancedMesh(pigCapGeo, Forme.matiere(1), MAXP);
pigCap.count = 0;
pigCap.frustumCulled = false;
scene.add(pigCap);
{
  const w = new THREE.Color('#fff');
  for (const m of [pigCap, pigMesh]) {
    m.count = MAXP;
    for (let i = 0; i < MAXP; i++) m.setColorAt(i, w);
    m.count = 0;
  }
}
const CAPC = { paille: new THREE.Color('#f2c230'), bois: new THREE.Color('#8b5a2b'), brique: new THREE.Color('#c0392b') };
const pigTail = new THREE.InstancedMesh(new THREE.TorusGeometry(0.028, 0.011, 5, 10, Math.PI * 1.6), Forme.matiereBD({ color: PD }), MAXP);
pigTail.count = 0;
pigTail.frustumCulled = false;
scene.add(pigTail);
const _cw = new THREE.Vector3(),
  _tm = new THREE.Matrix4(),
  _tm2 = new THREE.Matrix4(),
  _hq = new THREE.Quaternion(),
  _he = new THREE.Euler();
const grassMesh = new THREE.InstancedMesh(tuftGeo, Forme.matiere(0), MAXG * 5);
const treeMesh = new THREE.InstancedMesh(treeGeo, Forme.matiere(1), MAXT);
const leafMesh = new THREE.InstancedMesh(leafGeo, Forme.matiere(1), MAXT);
leafMesh.instanceMatrix = treeMesh.instanceMatrix;
const rabbitMesh = new THREE.InstancedMesh(rabbitGeo, Forme.matiere(1), MAXRB);
const CROWC = '#2c2c38',
  CRB = '#f2a922';
const crowGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), CROWC, Forme.placeSimple(0, 0.13, 0, 0.85, 0.8, 1.35)],
  [Forme.sphere(0.065, 10, 8), CROWC, Forme.placeSimple(0, 0.21, 0.12)],
  [Forme.cone(0.026, 0.1, 6), CRB, Forme.placeSimple(0, 0.2, 0.22, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.022, 6, 5), '#ffffff', Forme.placeSimple(0.035, 0.235, 0.16)],
  [Forme.sphere(0.022, 6, 5), '#ffffff', Forme.placeSimple(-0.035, 0.235, 0.16)],
  [Forme.sphere(0.012, 6, 5), '#111111', Forme.placeSimple(0.04, 0.238, 0.178)],
  [Forme.sphere(0.012, 6, 5), '#111111', Forme.placeSimple(-0.04, 0.238, 0.178)],
  [Forme.boite(0.08, 0.015, 0.13), CROWC, Forme.placeSimple(0, 0.14, -0.16, 1, 1, 1, 0.35)],
  [Forme.cylindre(0.008, 0.008, 0.07, 4), CRB, Forme.placeSimple(0.03, 0.035, 0)],
  [Forme.cylindre(0.008, 0.008, 0.07, 4), CRB, Forme.placeSimple(-0.03, 0.035, 0)]
]);
const MAXCR = 12,
  MAXBV = 6,
  MAXCA = 22,
  MAXSC = 8;
const crowMesh = new THREE.InstancedMesh(crowGeo, Forme.matiere(1), MAXCR);
const crowWL = new THREE.InstancedMesh(
  Forme.assembler([[Forme.boite(0.17, 0.014, 0.11), '#1d1d27', Forme.placeSimple(0.085, 0, 0)]]),
  Forme.matiere(1),
  MAXCR
);
const crowWR = new THREE.InstancedMesh(
  Forme.assembler([[Forme.boite(0.17, 0.014, 0.11), '#1d1d27', Forme.placeSimple(-0.085, 0, 0)]]),
  Forme.matiere(1),
  MAXCR
);
const BVC = '#8a5a32';
const beavGeo = Forme.assembler([
  [Forme.sphere(0.11, 12, 9), BVC, Forme.placeSimple(0, 0.11, 0, 1, 0.85, 1.35)],
  [Forme.sphere(0.075, 10, 8), BVC, Forme.placeSimple(0, 0.15, 0.15)],
  [Forme.sphere(0.03, 8, 6), '#3a2414', Forme.placeSimple(0, 0.15, 0.225)],
  [Forme.boite(0.032, 0.036, 0.01), '#ffffff', Forme.placeSimple(0, 0.11, 0.214)],
  [Forme.sphere(0.02, 6, 5), '#ffffff', Forme.placeSimple(0.035, 0.19, 0.2)],
  [Forme.sphere(0.02, 6, 5), '#ffffff', Forme.placeSimple(-0.035, 0.19, 0.2)],
  [Forme.sphere(0.011, 6, 5), '#111111', Forme.placeSimple(0.038, 0.192, 0.215)],
  [Forme.sphere(0.011, 6, 5), '#111111', Forme.placeSimple(-0.038, 0.192, 0.215)],
  [Forme.sphere(0.02, 6, 5), '#6b4423', Forme.placeSimple(0.05, 0.21, 0.13)],
  [Forme.sphere(0.02, 6, 5), '#6b4423', Forme.placeSimple(-0.05, 0.21, 0.13)],
  [Forme.sphere(0.022, 6, 5), '#3a2414', Forme.placeSimple(0.06, 0.03, 0.1)],
  [Forme.sphere(0.022, 6, 5), '#3a2414', Forme.placeSimple(-0.06, 0.03, 0.1)],
  [Forme.sphere(0.026, 6, 5), '#3a2414', Forme.placeSimple(0.07, 0.03, -0.08)],
  [Forme.sphere(0.026, 6, 5), '#3a2414', Forme.placeSimple(-0.07, 0.03, -0.08)]
]);
const beavMesh = new THREE.InstancedMesh(beavGeo, Forme.matiere(1), MAXBV);
const beavTail = new THREE.InstancedMesh(
  Forme.assembler([
    [Forme.boite(0.11, 0.022, 0.2), '#4a2f1b', Forme.placeSimple(0, 0, -0.1)],
    [Forme.boite(0.07, 0.024, 0.03), '#3a2414', Forme.placeSimple(0, 0, -0.05)]
  ]),
  Forme.matiere(1),
  MAXBV
);
const beavLog = new THREE.InstancedMesh(
  (() => {
    const g = Forme.cylindre(0.03, 0.03, 0.34, 7);
    g.rotateZ(Math.PI / 2);
    return Forme.assembler([
      [g, '#a06a35', Forme.placeSimple(0, 0, 0)],
      [Forme.sphere(0.031, 6, 5), '#f0cf95', Forme.placeSimple(0.17, 0, 0, 0.25, 1, 1)],
      [Forme.sphere(0.031, 6, 5), '#f0cf95', Forme.placeSimple(-0.17, 0, 0, 0.25, 1, 1)],
      [Forme.sphere(0.018, 5, 4), '#56b546', Forme.placeSimple(0.06, 0.03, 0)]
    ]);
  })(),
  Forme.matiere(1),
  MAXBV
);
const CAC = '#4f9a3c';
const cactGeo = Forme.assembler([
  [Forme.cylindre(0.05, 0.06, 0.42, 8), CAC, Forme.placeSimple(0, 0.21, 0)],
  [Forme.sphere(0.05, 8, 6), CAC, Forme.placeSimple(0, 0.42, 0)],
  [Forme.sphere(0.032, 6, 5), CAC, Forme.placeSimple(0.06, 0.2, 0, 1.8, 1, 1)],
  [Forme.cylindre(0.03, 0.03, 0.14, 6), CAC, Forme.placeSimple(0.1, 0.27, 0)],
  [Forme.sphere(0.03, 6, 5), CAC, Forme.placeSimple(0.1, 0.34, 0)],
  [Forme.sphere(0.03, 6, 5), CAC, Forme.placeSimple(-0.06, 0.15, 0, 1.8, 1, 1)],
  [Forme.cylindre(0.028, 0.028, 0.1, 6), CAC, Forme.placeSimple(-0.1, 0.2, 0)],
  [Forme.sphere(0.028, 6, 5), CAC, Forme.placeSimple(-0.1, 0.25, 0)],
  [Forme.sphere(0.022, 6, 5), '#ff7fb0', Forme.placeSimple(0, 0.47, 0)]
]);
const cactMesh = new THREE.InstancedMesh(cactGeo, Forme.matiere(1), MAXCA);
const scGeo = Forme.assembler([
  [Forme.cylindre(0.015, 0.018, 0.55, 5), '#8b5a2b', Forme.placeSimple(0, 0.27, 0)],
  [Forme.boite(0.36, 0.02, 0.02), '#8b5a2b', Forme.placeSimple(0, 0.42, 0)],
  [Forme.boite(0.2, 0.16, 0.08), '#c0392b', Forme.placeSimple(0, 0.38, 0)],
  [Forme.sphere(0.06, 8, 6), '#f2c230', Forme.placeSimple(0, 0.53, 0)],
  [Forme.cone(0.07, 0.1, 8), '#6b4423', Forme.placeSimple(0, 0.62, 0)],
  [Forme.cylindre(0.1, 0.1, 0.012, 10), '#6b4423', Forme.placeSimple(0, 0.575, 0)],
  [Forme.boite(0.05, 0.03, 0.02), '#f2c230', Forme.placeSimple(0.2, 0.41, 0)],
  [Forme.boite(0.05, 0.03, 0.02), '#f2c230', Forme.placeSimple(-0.2, 0.41, 0)]
]);
const scMesh = new THREE.InstancedMesh(scGeo, Forme.matiere(1), MAXSC);
const lodgeGeo = Forme.assembler([
  [Forme.cone(0.42, 0.38, 9), '#7a5130', Forme.placeSimple(0, 0.12, 0)],
  [Forme.cylindre(0.025, 0.025, 0.6, 5), '#5d3a1e', Forme.placeSimple(0.05, 0.2, 0, 1, 1, 1, 1.1)],
  [Forme.cylindre(0.025, 0.025, 0.55, 5), '#a06a35', Forme.placeSimple(-0.08, 0.18, 0.05, 1, 1, 1, -1.2)],
  [Forme.cylindre(0.022, 0.022, 0.5, 5), '#8b5a2b', Forme.placeSimple(0, 0.25, -0.1, 1, 1, 1, 0.9)],
  [Forme.sphere(0.07, 8, 6), '#3a2414', Forme.placeSimple(0, 0.05, 0.33, 1.4, 0.9, 0.6)]
]);
const damGeo = Forme.assembler([
  [Forme.boite(0.64, 0.06, 0.06), '#8b5a2b', Forme.placeSimple(0, 0.03, -0.035)],
  [Forme.boite(0.6, 0.06, 0.06), '#a06a35', Forme.placeSimple(0, 0.03, 0.035)],
  [Forme.boite(0.56, 0.06, 0.06), '#7a4e25', Forme.placeSimple(0, 0.09, 0)],
  [Forme.boite(0.42, 0.05, 0.05), '#a06a35', Forme.placeSimple(0, 0.14, 0)],
  [Forme.cylindre(0.012, 0.012, 0.16, 4), '#5d3a1e', Forme.placeSimple(0.2, 0.12, 0, 1, 1, 1, 0.5)],
  [Forme.cylindre(0.012, 0.012, 0.16, 4), '#5d3a1e', Forme.placeSimple(-0.15, 0.12, 0, 1, 1, 1, -0.6)],
  [Forme.sphere(0.035, 6, 5), '#56b546', Forme.placeSimple(0.1, 0.06, 0.07)],
  [Forme.sphere(0.035, 6, 5), '#56b546', Forme.placeSimple(-0.22, 0.05, 0.07)]
]);
const rockMesh = new THREE.InstancedMesh(rockGeo, Forme.matiere(1), MAXR);
const cargoMesh = new THREE.InstancedMesh(cargoGeo, Forme.matiere(0), MAXS);
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXS; i++) {
    sheepMesh.setColorAt(i, c);
    cargoMesh.setColorAt(i, c);
  }
  for (let i = 0; i < MAXW; i++) wolfMesh.setColorAt(i, c);
  for (let i = 0; i < MAXD; i++) dogMesh.setColorAt(i, c);
  for (let i = 0; i < MAXT; i++) leafMesh.setColorAt(i, c);
  for (let i = 0; i < MAXG * 5; i++) {
    grassMesh.setColorAt(i, c.setHSL(0.26 + Math.random() * 0.06, 0.65, 0.42 + Math.random() * 0.12));
    grassBase.push(c.clone());
  }
}
const toolGeos = [
  Forme.assembler([
    [Forme.cylindre(0.018, 0.02, 0.36, 6), '#8b5a2b', Forme.placeSimple(0, 0.18, 0)],
    [Forme.boite(0.025, 0.1, 0.12), '#9aa3ad', Forme.placeSimple(0, 0.32, 0.055)],
    [Forme.boite(0.028, 0.11, 0.025), '#e9eef2', Forme.placeSimple(0, 0.32, 0.12)]
  ]),
  Forme.assembler([
    [Forme.cylindre(0.018, 0.02, 0.36, 6), '#8b5a2b', Forme.placeSimple(0, 0.18, 0)],
    [Forme.cone(0.025, 0.13, 6), '#6f7680', Forme.placeSimple(0, 0.33, 0.07, 1, 1, 1, Math.PI / 2)],
    [Forme.cone(0.025, 0.13, 6), '#6f7680', Forme.placeSimple(0, 0.33, -0.07, 1, 1, 1, -Math.PI / 2)],
    [Forme.boite(0.04, 0.04, 0.05), '#555b63', Forme.placeSimple(0, 0.33, 0)]
  ]),
  Forme.assembler([
    [Forme.cylindre(0.016, 0.018, 0.28, 6), '#a06a35', Forme.placeSimple(0, 0.14, 0)],
    [Forme.boite(0.06, 0.06, 0.13), '#5d4a3a', Forme.placeSimple(0, 0.27, 0.01)]
  ]),
  Forme.assembler([
    [Forme.cylindre(0.016, 0.016, 0.7, 6), '#8b5a2b', Forme.placeSimple(0, 0.35, 0)],
    [Forme.sphere(0.04, 10, 8), '#ffd23f', Forme.placeSimple(0, 0.71, 0)],
    [Forme.boite(0.06, 0.02, 0.02), '#d62828', Forme.placeSimple(0, 0.6, 0)]
  ]),
  Forme.assembler([
    [Forme.cylindre(0.015, 0.017, 0.46, 6), '#a06a35', Forme.placeSimple(0, 0.23, 0)],
    [Forme.boite(0.02, 0.03, 0.2), '#dfe5ea', Forme.placeSimple(0, 0.44, 0.1)],
    [Forme.boite(0.018, 0.022, 0.1), '#dfe5ea', Forme.placeSimple(0, 0.41, 0.22, 1, 1, 1, 0.5)],
    [Forme.cylindre(0.01, 0.01, 0.08, 5), '#a06a35', Forme.placeSimple(0, 0.25, 0.04, 1, 1, 1, Math.PI / 2)]
  ])
];
const toolMeshes = toolGeos.map(g => new THREE.InstancedMesh(g, Forme.matiere(1), 70));
const stumpGeo = Forme.assembler([
  [Forme.cylindre(0.06, 0.085, 0.12, 9), '#8b5a2b', Forme.placeSimple(0, 0.06, 0)],
  [Forme.cylindre(0.058, 0.058, 0.015, 9), '#f0cf95', Forme.placeSimple(0, 0.125, 0)],
  [Forme.boite(0.18, 0.03, 0.04), '#7a4e25', Forme.placeSimple(0.12, 0.015, 0.05)],
  [Forme.sphere(0.035, 8, 6), '#56b546', Forme.placeSimple(-0.06, 0.03, 0.06)]
]);
const stumpMesh = new THREE.InstancedMesh(stumpGeo, Forme.matiere(1), MAXT);
const wheatGeo = Forme.assembler([
  [Forme.cylindre(0.007, 0.01, 0.3, 4), '#ffffff', Forme.placeSimple(0, 0.15, 0)],
  [Forme.sphere(0.022, 6, 5), '#ffffff', Forme.placeSimple(0, 0.33, 0, 1, 2.4, 1)],
  [Forme.cylindre(0.004, 0.004, 0.1, 3), '#ffffff', Forme.placeSimple(0.03, 0.24, 0, 1, 1, 1, 0.9)]
]);
const MAXZO = 160,
  zoneMesh = new THREE.InstancedMesh(
    (() => {
      const g = new THREE.CircleGeometry(1, 10);
      g.rotateX(-Math.PI / 2);
      return g;
    })(),
    new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    MAXZO
  );
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXZO; i++) zoneMesh.setColorAt(i, c);
  zoneMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  zoneMesh.frustumCulled = false;
  zoneMesh.count = 0;
  scene.add(zoneMesh);
}
const ZCOL = {
  crack: new THREE.Color('#27405e'),
  bridge: new THREE.Color('#eaf7ff'),
  calm: new THREE.Color('#9fd8ff'),
  spring: new THREE.Color('#5fc0ff'),
  desert: new THREE.Color('#dcc58a'),
  oasis: new THREE.Color('#43c0d0'),
  pond: new THREE.Color('#3f9fe0')
};
const MAXSO = 14 * 9,
  soilMesh = new THREE.InstancedMesh(
    (() => {
      const g = new THREE.CircleGeometry(1, 10);
      g.rotateX(-Math.PI / 2);
      return g;
    })(),
    new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    MAXSO
  );
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXSO; i++) soilMesh.setColorAt(i, c);
  soilMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  soilMesh.frustumCulled = false;
  soilMesh.count = 0;
  scene.add(soilMesh);
}
const _ashC = new THREE.Color('#3b3532'),
  _fertC = new THREE.Color('#6b4524'),
  _wheatC = new THREE.Color('#e8c25a'),
  _bloomC = new THREE.Color('#ffb3d6'),
  _bloom2C = new THREE.Color('#fff4a8'),
  _fireC = new THREE.Color('#ff5a1a');
const MAXFL = 80,
  flameMesh = new THREE.InstancedMesh(
    (() => {
      const g = new THREE.ConeGeometry(1, 2.4, 7);
      g.translate(0, 1.2, 0);
      return g;
    })(),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92, depthWrite: false }),
    MAXFL
  );
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXFL; i++) flameMesh.setColorAt(i, c);
  flameMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  flameMesh.frustumCulled = false;
  flameMesh.count = 0;
  flameMesh.renderOrder = 3;
  scene.add(flameMesh);
}
const _flC = [new THREE.Color('#ff5a1a'), new THREE.Color('#ffb13b'), new THREE.Color('#ffe14a')];
const MAXWH = 150,
  wheatMesh = new THREE.InstancedMesh(wheatGeo, Forme.matiere(1), MAXWH);
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXWH; i++) wheatMesh.setColorAt(i, c);
}
const hulls = [];
for (const m of [
  sheepMesh,
  wolfMesh,
  dogMesh,
  grassMesh,
  treeMesh,
  rockMesh,
  cargoMesh,
  stumpMesh,
  wheatMesh,
  leafMesh,
  rabbitMesh,
  crowMesh,
  crowWL,
  crowWR,
  beavMesh,
  beavTail,
  beavLog,
  cactMesh,
  scMesh,
  ...toolMeshes
]) {
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
}
for (const [m, n, th] of [
  [sheepMesh, MAXS, 0.018],
  [wolfMesh, MAXW, 0.018],
  [dogMesh, MAXD, 0.018],
  [pigMesh, MAXP, 0.018],
  [pigTail, MAXP, 0.012],
  [pigCap, MAXP, 0.012],
  [treeMesh, MAXT, 0.02],
  [rockMesh, MAXR, 0.02],
  [cargoMesh, MAXS, 0.015],
  [stumpMesh, MAXT, 0.02],
  [leafMesh, MAXT, 0.02],
  [rabbitMesh, MAXRB, 0.016],
  [crowMesh, MAXCR, 0.014],
  [crowWL, MAXCR, 0.01],
  [crowWR, MAXCR, 0.01],
  [beavMesh, MAXBV, 0.016],
  [beavTail, MAXBV, 0.012],
  [beavLog, MAXBV, 0.012],
  [cactMesh, MAXCA, 0.016],
  [scMesh, MAXSC, 0.012],
  ...toolMeshes.map(m => [m, 70, 0.012])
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

  trier() {
    if (this.pas-- <= 0) {
      this.pas = 90;
      this.L = [];
      scene.traverse(m => {
        if (m.isInstancedMesh) {
          const A = [m.instanceMatrix];
          if (m.instanceColor) A.push(m.instanceColor);
          for (const k in m.geometry.attributes) {
            const a = m.geometry.attributes[k];
            if (a.isInstancedBufferAttribute) A.push(a);
          }
          this.L.push([m, A]);
        }
      });
    }
    const n = ++this.n;
    for (const [m, A] of this.L) {
      m.layers.mask = m.count ? 1 : 0;
      if (m.count)
        for (const a of A) {
          if (a._gn !== n) {
            a._gn = n;
            a._gc = m.count;
          } else if (m.count > a._gc) a._gc = m.count;
        }
    }
    for (const [m, A] of this.L)
      if (m.count)
        for (const a of A) {
          if (a._gv === n || a._gn !== n) continue;
          a._gv = n;
          const c = Math.min(a._gc, a.count);
          if (a._ver === undefined) {
            a._ver = a.version;
            a._haut = a.count;
          } /* premier envoi : tout */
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
const carteGraphique = new CarteGraphique();

const syncHulls = () => {
  for (const [m, h] of hulls) h.count = m.count;
};

const matCache = {};
const mat = c => matCache[c] || (matCache[c] = Forme.matiereBD({ color: c }));
const vcMat = Forme.matiereBD({ vertexColors: true });
const part = (geo, color, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  return m;
};
class Geometries {
  totemPole = Forme.cylindre(0.025, 0.03, 0.44, 8);
  totemStone = Forme.sphere(0.07, 10, 8);
  wall = Forme.cylindre(0.22, 0.22, 0.24, 20);
  roof = Forme.cone(0.32, 0.34, 20);
  knob = Forme.sphere(0.04, 8, 6);
  door = Forme.boite(0.09, 0.15, 0.03);
  win = Forme.boite(0.05, 0.05, 0.02);
  pole = Forme.cylindre(0.012, 0.012, 0.5, 6);
  flag = Forme.boite(0.006, 0.1, 0.17);
  stake = Forme.assembler([
    [Forme.cylindre(0.035, 0.035, 0.3, 7), '#a8743f', Forme.placeSimple(0, 0, 0)],
    [Forme.cone(0.035, 0.09, 7), '#c89660', Forme.placeSimple(0, 0.195, 0)]
  ]);
  seg = Forme.boite(0.12, 0.34, 0.36);
  leg = Forme.cylindre(0.025, 0.025, 0.7, 6);
  plat = Forme.boite(0.32, 0.06, 0.32);
  rail = Forme.boite(0.32, 0.08, 0.02);
  tRoof = Forme.cone(0.25, 0.26, 14);
  awn = Forme.boite(0.46, 0.04, 0.34);
  stripe = Forme.boite(0.07, 0.045, 0.345);
  table = Forme.boite(0.38, 0.1, 0.2);
  sPost = Forme.cylindre(0.015, 0.015, 0.3, 6);
  crate = Forme.boite(0.1, 0.1, 0.1);
  scaffold = new THREE.EdgesGeometry(Forme.boite(0.5, 1, 0.5)).translate(0, 0.5, 0);
  mound = Forme.sphere(0.35, 16, 10);
  bone = Forme.boite(0.03, 0.03, 0.16);
  tent = Forme.cone(0.2, 0.44, 7);
  totem = Forme.cylindre(0.04, 0.05, 0.8, 6);
  skull = Forme.sphere(0.08, 10, 8);

  poserHutte(scale, flag) {
    const g = new THREE.Group();
    g.add(Forme.contour(part(this.wall, '#f3e2bd', 0, 0.12, 0), 1.06));
    g.add(Forme.contour(part(this.roof, '#e3b04e', 0, 0.41, 0), 1.06));
    g.add(Forme.contour(part(this.knob, '#b98428', 0, 0.585, 0), 1.2));
    g.add(part(this.door, '#6b3f1f', 0, 0.085, 0.214));
    const w = new THREE.Mesh(this.win, new THREE.MeshBasicMaterial({ color: '#ffd66b' }));
    w.position.set(0.15, 0.15, 0.158);
    w.rotation.y = 0.75;
    g.add(w);
    if (flag) {
      g.add(part(this.pole, '#6b3f1f', 0, 0.78, 0));
      g.add(Forme.contour(part(this.flag, flag, 0, 0.96, 0.085), 1.15));
    }
    g.scale.setScalar(scale);
    return g;
  }

  poserTour(flag) {
    const g = new THREE.Group();
    for (const [a, b] of LEGS) g.add(Forme.contour(part(this.leg, '#8b5a2b', a * 0.1, 0.35, b * 0.1), 1.2));
    g.add(Forme.contour(part(this.plat, '#a8743f', 0, 0.7, 0), 1.08));
    for (const s of [-1, 1]) {
      const r = Forme.contour(part(this.rail, '#8b5a2b', 0, 0.77, s * 0.15), 1.1);
      g.add(r);
      const r2 = Forme.contour(part(this.rail, '#8b5a2b', s * 0.15, 0.77, 0), 1.1);
      r2.rotation.y = Math.PI / 2;
      g.add(r2);
    }
    g.add(Forme.contour(part(this.tRoof, '#e3b04e', 0, 1.0, 0), 1.08));
    g.add(part(this.pole, '#6b3f1f', 0, 1.25, 0));
    g.add(Forme.contour(part(this.flag, flag, 0, 1.43, 0.085), 1.15));
    g.scale.setScalar(1.5);
    return g;
  }

  poserMarche(top) {
    const g = new THREE.Group();
    g.add(Forme.contour(part(this.awn, top, 0, 0.33, 0), 1.06));
    for (const x of [-0.14, 0, 0.14]) g.add(part(this.stripe, '#ffffff', x, 0.332, 0));
    g.add(Forme.contour(part(this.table, '#a8743f', 0, 0.1, 0), 1.08));
    for (const [a, b] of LEGS) g.add(part(this.sPost, '#6b3f1f', a * 0.2, 0.16, b * 0.15));
    for (const [x, c] of [
      [-0.26, '#8a5a32'],
      [0.27, '#a9a9a9'],
      [0, '#f1e2b0']
    ])
      g.add(Forme.contour(part(this.crate, c, x, 0.05, x ? 0.22 : -0.24), 1.12));
    g.scale.setScalar(1.7);
    return g;
  }

  maillage() {
    return Forme.contour(new THREE.Mesh(this.stake, vcMat), 1.14);
  }
}
const geometries = new Geometries();

const UP = new V3(0, 1, 0),
  _m4b = new THREE.Matrix4(),
  _x = new V3(),
  _z = new V3();
function place(o, p, lift = 0) {
  o.position.copy(p).multiplyScalar(R * (1 + Math.max(Planete.altitude(p), 0)) + lift);
  o.quaternion.setFromUnitVectors(UP, p);
}
function placeT(o, p, t, lift = 0) {
  place(o, p, lift);
  _z.copy(t);
  _x.crossVectors(p, _z).normalize();
  _z.crossVectors(_x, p);
  _m4b.makeBasis(_x, p, _z);
  o.quaternion.setFromRotationMatrix(_m4b);
}
const clouds = [];
{
  const cg = Forme.sphere(1, 16, 12),
    cm = Forme.matiereBD({ color: '#ffffff' });
  for (let i = 0; i < 9; i++) {
    const piv = new THREE.Object3D(),
      g = new THREE.Group(),
      d = Sphere.lieuAuHasard();
    g.position.copy(d).multiplyScalar(R * rnd(1.34, 1.45));
    g.quaternion.setFromUnitVectors(UP, d);
    for (let k = 0; k < 5; k++) {
      const s = Forme.contour(new THREE.Mesh(cg, cm), 1.1);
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
