const FOX = '#e0782e',
  BRC = '#7a4f2e',
  BRD = '#4f3220',
  FRC = '#5fb84a';
/* un cou, une patte : un tube qui suit des points [y, z] */
const tubYZ = (P, r0, r1, c, x = 0, n = 6) =>
  P.slice(1).map((b, i) => {
    const a = P[i],
      dy = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dy, dz),
      k = P.length - 1,
      u = i / k,
      w = (i + 1) / k;
    return [
      Forme.cylindre(lerp(r0, r1, w), lerp(r0, r1, u), l * 1.12, n),
      c,
      Forme.place(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1, 1, 1, Math.atan2(dz, dy))
    ];
  });
const oeil3 = (x, y, z, r, iris = '#1a1613') =>
  [1, -1].flatMap(k => [
    [Forme.sphere(r, 7, 5), iris, Forme.place(k * x, y, z)],
    [Forme.sphere(r * 0.55, 5, 4), '#0c0a09', Forme.place(k * (x + r * 0.55), y, z + r * 0.25)],
    [Forme.sphere(r * 0.32, 4, 3), '#ffffff', Forme.place(k * (x + r * 0.85), y + r * 0.5, z + r * 0.5)]
  ]);

const legs4 = (r, h, x, z, c) => [
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.place(x, h / 2, z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.place(-x, h / 2, z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.place(x, h / 2, -z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.place(-x, h / 2, -z)]
];
const z2FoxGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), FOX, Forme.place(0, 0.2, 0, 0.8, 0.75, 1.6)],
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.place(0, 0.19, 0.09, 0.8, 0.8, 1)],
  [Forme.sphere(0.06, 8, 6), FOX, Forme.place(0, 0.27, 0.16, 1, 0.9, 1.1)],
  [Forme.cone(0.035, 0.09, 6), FOX, Forme.place(0, 0.25, 0.24, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.place(0, 0.25, 0.285)],
  [Forme.cone(0.026, 0.065, 4), FOX, Forme.place(0.036, 0.34, 0.15)],
  [Forme.cone(0.026, 0.065, 4), FOX, Forme.place(-0.036, 0.34, 0.15)],
  ...Forme.yeux(0.03, 0.29, 0.21, 0.01),
  ...legs4(0.014, 0.15, 0.045, 0.08, '#2b2320'),
  [Forme.sphere(0.06, 8, 6), FOX, Forme.place(0, 0.23, -0.2, 0.7, 0.7, 1.8)],
  [Forme.sphere(0.035, 6, 5), '#ffffff', Forme.place(0, 0.24, -0.31)]
]);
const z2BearGeo = Forme.assembler([
  [Forme.sphere(0.16, 10, 8), BRC, Forme.place(0, 0.29, 0, 0.9, 0.85, 1.4)],
  [Forme.sphere(0.1, 8, 6), BRC, Forme.place(0, 0.37, 0.2)],
  [Forme.sphere(0.05, 6, 5), '#c9a27a', Forme.place(0, 0.34, 0.29, 1, 0.8, 1)],
  [Forme.sphere(0.017, 5, 4), '#111111', Forme.place(0, 0.36, 0.33)],
  [Forme.sphere(0.032, 6, 5), BRC, Forme.place(0.065, 0.46, 0.18)],
  [Forme.sphere(0.032, 6, 5), BRC, Forme.place(-0.065, 0.46, 0.18)],
  ...Forme.yeux(0.04, 0.4, 0.28, 0.012),
  ...legs4(0.042, 0.2, 0.085, 0.13, BRD)
]);
const z2FrogGeo = Forme.assembler([
  [Forme.sphere(0.04, 10, 7), FRC, Forme.place(0, 0.032, -0.004, 1.02, 0.62, 1.2, -0.18)],
  [Forme.sphere(0.034, 9, 6), '#d8f0a0', Forme.place(0, 0.024, 0.006, 0.95, 0.5, 1.15)],
  [Forme.sphere(0.012, 6, 4), '#3f8a34', Forme.place(0.014, 0.054, -0.016, 1, 0.35, 1.3)],
  [Forme.sphere(0.011, 6, 4), '#3f8a34', Forme.place(-0.016, 0.053, -0.006, 1.1, 0.35, 1)],
  [Forme.sphere(0.008, 6, 4), '#3f8a34', Forme.place(0.002, 0.052, -0.034, 1.2, 0.4, 1)],
  [Forme.sphere(0.031, 9, 7), FRC, Forme.place(0, 0.046, 0.032, 1.12, 0.62, 0.95)],
  [Forme.sphere(0.029, 9, 5), '#e4f5b4', Forme.place(0, 0.038, 0.035, 1.1, 0.4, 0.95)],
  [Forme.boite(0.05, 0.0025, 0.008), '#2f6b28', Forme.place(0, 0.0445, 0.0585)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.0125, 7, 6), FRC, Forme.place(k * 0.0195, 0.063, 0.031)],
    [Forme.sphere(0.0088, 7, 6), '#f2c93a', Forme.place(k * 0.0235, 0.0655, 0.0365)],
    [Forme.sphere(0.0055, 6, 5), '#141210', Forme.place(k * 0.0265, 0.066, 0.0405, 1.2, 0.8, 0.8)]
  ]),
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.021, 8, 6), '#4fa53e', Forme.place(k * 0.036, 0.02, -0.02, 0.62, 0.72, 1.25, 0.25, k * 0.35)],
    [Forme.sphere(0.012, 6, 5), '#4fa53e', Forme.place(k * 0.044, 0.009, -0.004, 0.7, 0.5, 1.5, 0, k * -0.35)],
    [Forme.sphere(0.013, 6, 4), '#7cc85e', Forme.place(k * 0.046, 0.003, -0.026, 1.15, 0.22, 1.3, 0, k * 0.5)],
    [Forme.cylindre(0.0065, 0.0055, 0.03, 6), '#4fa53e', Forme.place(k * 0.029, 0.016, 0.03, 1, 1, 1, 0.15, 0, k * -0.25)],
    [Forme.sphere(0.0095, 6, 4), '#7cc85e', Forme.place(k * 0.034, 0.003, 0.038, 1.1, 0.25, 1)]
  ])
]);
const z2DuckGeo = Forme.assembler([
  [Forme.sphere(0.06, 11, 8), '#b9b0a4', Forme.place(0, 0.03, -0.006, 0.92, 0.66, 1.42)],
  [Forme.sphere(0.045, 9, 7), '#6d4128', Forme.place(0, 0.04, 0.044, 0.95, 0.82, 0.9)],
  [Forme.sphere(0.03, 7, 5), '#22201f', Forme.place(0, 0.043, -0.072, 0.95, 0.62, 1.1)],
  [Forme.sphere(0.02, 7, 5), '#f4f2ee', Forme.place(0, 0.047, -0.094, 1, 0.45, 1.4, 0.3)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.045, 9, 6), '#94867a', Forme.place(k * 0.042, 0.047, -0.014, 0.38, 0.66, 1.42, 0.1)],
    [Forme.boite(0.004, 0.009, 0.028), '#3a62c8', Forme.place(k * 0.0565, 0.041, -0.034, 1, 1, 1, 0.1)],
    [Forme.cone(0.012, 0.05, 5), '#6a5e54', Forme.place(k * 0.026, 0.063, -0.074, 0.6, 1, 1, -1.75)]
  ]),
  [Forme.cone(0.006, 0.022, 5), '#22201f', Forme.place(0, 0.068, -0.086, 1, 1, 1, 0.5)],
  ...tubYZ(
    [
      [0.05, 0.05],
      [0.075, 0.056]
    ],
    0.024,
    0.021,
    '#2f7d4a'
  ),
  [Forme.cylindre(0.0235, 0.0245, 0.007, 9), '#ffffff', Forme.place(0, 0.064, 0.054, 1, 1, 1, 0.2)],
  [Forme.sphere(0.033, 10, 8), '#2f8a50', Forme.place(0, 0.095, 0.062, 0.92, 0.95, 1.08)],
  [Forme.sphere(0.02, 8, 5), '#e8b52a', Forme.place(0, 0.087, 0.097, 0.95, 0.34, 1.25, 0.12)],
  [Forme.sphere(0.014, 7, 5), '#e8b52a', Forme.place(0, 0.094, 0.089, 0.8, 0.5, 1)],
  ...oeil3(0.0265, 0.102, 0.075, 0.0062)
]);
const z2KidGeo = Forme.assembler([
  [Forme.sphere(0.035, 8, 6), '#ffe060', Forme.place(0, 0.02, 0, 0.9, 0.7, 1.2)],
  [Forme.sphere(0.022, 6, 5), '#ffe060', Forme.place(0, 0.055, 0.035)],
  [Forme.boite(0.018, 0.007, 0.022), PGO, Forme.place(0, 0.052, 0.06)],
  ...Forme.yeux(0.012, 0.062, 0.05, 0.004)
]);
const z2SwanGeo = Forme.assembler([
  [Forme.sphere(0.08, 12, 9), '#ffffff', Forme.place(0, 0.042, -0.004, 0.92, 0.62, 1.5)],
  [Forme.sphere(0.055, 9, 7), '#ffffff', Forme.place(0, 0.052, 0.062, 0.95, 0.85, 0.95)],
  [Forme.sphere(0.028, 8, 5), '#f4f7fa', Forme.place(0, 0.066, -0.115, 1, 0.6, 1.6, 0.45)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.062, 10, 7), '#ffffff', Forme.place(k * 0.05, 0.073, -0.012, 0.4, 0.72, 1.45, 0.16, k * -0.06, k * 0.12)],
    [Forme.sphere(0.045, 8, 6), '#eef3f8', Forme.place(k * 0.047, 0.086, -0.05, 0.34, 0.62, 1.55, 0.3, k * -0.12, k * 0.2)],
    [Forme.cone(0.017, 0.07, 5), '#e2eaf2', Forme.place(k * 0.03, 0.098, -0.108, 0.6, 1, 1, -1.3)]
  ]),
  ...tubYZ(
    [
      [0.06, 0.078],
      [0.096, 0.104],
      [0.135, 0.106],
      [0.172, 0.088],
      [0.208, 0.079],
      [0.236, 0.088]
    ],
    0.024,
    0.0155,
    '#ffffff',
    0,
    8
  ),
  [Forme.sphere(0.0265, 10, 8), '#ffffff', Forme.place(0, 0.246, 0.104, 0.88, 0.88, 1.25, 0.1)],
  [Forme.sphere(0.0135, 7, 5), '#1c1a1c', Forme.place(0, 0.247, 0.131, 0.95, 0.8, 1)],
  [Forme.sphere(0.0065, 6, 5), '#1c1a1c', Forme.place(0, 0.258, 0.134)],
  [Forme.sphere(0.012, 8, 5), '#f08a24', Forme.place(0, 0.239, 0.152, 0.85, 0.5, 1.75, 0.18)],
  ...oeil3(0.0195, 0.252, 0.117, 0.0048)
]);
const DLC = '#7d93a8';
const z2DolphGeo = Forme.assembler([
  [Forme.sphere(0.12, 12, 8), DLC, Forme.place(0, 0, 0, 0.8, 0.7, 2.4)],
  [Forme.sphere(0.1, 10, 8), '#dfe8ef', Forme.place(0, -0.03, 0.03, 0.7, 0.5, 2)],
  [Forme.cone(0.03, 0.1, 5), DLC, Forme.place(0, 0, 0.32, 1, 1, 1, Math.PI / 2)],
  [Forme.cone(0.04, 0.11, 4), DLC, Forme.place(0, 0.1, -0.02, 0.5, 1, 1, -0.4)],
  [Forme.boite(0.2, 0.02, 0.07), DLC, Forme.place(0, 0, -0.31)],
  [Forme.boite(0.12, 0.015, 0.05), DLC, Forme.place(0.09, -0.05, 0.06)],
  [Forme.boite(0.12, 0.015, 0.05), DLC, Forme.place(-0.09, -0.05, 0.06)],
  ...Forme.yeux(0.06, 0.02, 0.2, 0.01)
]);
const z2BatGeo = Forme.assembler([
  [Forme.sphere(0.03, 6, 5), '#3a2f3a', Forme.place(0, 0, 0, 0.8, 0.8, 1.3)],
  [Forme.cone(0.012, 0.03, 4), '#3a2f3a', Forme.place(0.014, 0.03, 0.02)],
  [Forme.cone(0.012, 0.03, 4), '#3a2f3a', Forme.place(-0.014, 0.03, 0.02)]
]);

/* la chouette hulotte : corps, tête séparée (elle tourne !), paupières, ailes qui se replient le long des flancs */
const OWC = '#7d5f42',
  OWD = '#5a412b',
  OWF = '#c7a97f';
const z2OwlGeo = Forme.assembler([
  [Forme.sphere(0.07, 12, 10), OWC, Forme.place(0, 0.08, 0, 0.95, 1.15, 0.88)],
  [Forme.sphere(0.056, 10, 8), '#cdb185', Forme.place(0, 0.07, 0.028, 0.86, 1.05, 0.74)],
  ...[
    [0.016, 0.1],
    [-0.016, 0.085],
    [0, 0.062],
    [0.022, 0.05],
    [-0.02, 0.112],
    [0.008, 0.035],
    [-0.012, 0.045]
  ].map(([x, y]) => [Forme.sphere(0.005, 4, 3), '#94724f', Forme.place(x, y, 0.066 - Math.abs(x) * 0.5, 0.8, 2.2, 0.5)]),
  [Forme.sphere(0.018, 6, 5), OWD, Forme.place(0.03, 0.12, -0.048)],
  [Forme.sphere(0.016, 6, 5), OWD, Forme.place(-0.028, 0.1, -0.054)],
  [Forme.sphere(0.014, 6, 5), OWD, Forme.place(0, 0.07, -0.06)],
  [Forme.boite(0.055, 0.01, 0.07), '#6b4e33', Forme.place(0, 0.022, -0.065, 1, 1, 1, -0.5)],
  [Forme.sphere(0.013, 6, 5), '#b8a274', Forme.place(0.02, 0.004, 0.032, 1, 0.5, 1.5)],
  [Forme.sphere(0.013, 6, 5), '#b8a274', Forme.place(-0.02, 0.004, 0.032, 1, 0.5, 1.5)]
]);
const z2OwlHeadGeo = Forme.assembler([
  [Forme.sphere(0.06, 12, 10), OWC, Forme.place(0, 0.035, 0, 1.12, 0.95, 0.98)],
  [Forme.sphere(0.034, 10, 8), OWD, Forme.place(0.022, 0.036, 0.036, 1, 1.1, 0.42)],
  [Forme.sphere(0.034, 10, 8), OWD, Forme.place(-0.022, 0.036, 0.036, 1, 1.1, 0.42)],
  [Forme.sphere(0.03, 10, 8), OWF, Forme.place(0.022, 0.036, 0.041, 1, 1.04, 0.42)],
  [Forme.sphere(0.03, 10, 8), OWF, Forme.place(-0.022, 0.036, 0.041, 1, 1.04, 0.42)],
  [Forme.boite(0.01, 0.045, 0.012), '#8a6c4c', Forme.place(0, 0.045, 0.05)],
  [Forme.sphere(0.0115, 8, 6), '#141010', Forme.place(0.022, 0.039, 0.051)],
  [Forme.sphere(0.0115, 8, 6), '#141010', Forme.place(-0.022, 0.039, 0.051)],
  [Forme.sphere(0.0033, 4, 3), '#ffffff', Forme.place(0.018, 0.043, 0.061)],
  [Forme.sphere(0.0033, 4, 3), '#ffffff', Forme.place(-0.026, 0.043, 0.061)],
  [Forme.cone(0.007, 0.02, 4), '#c9b07a', Forme.place(0, 0.02, 0.058, 1, 1, 1, 2.35)]
]);
const z2OwlLidGeo = Forme.assembler([
  [Forme.sphere(0.0145, 8, 6), '#b8986c', Forme.place(0.022, 0, 0.0535)],
  [Forme.sphere(0.0145, 8, 6), '#b8986c', Forme.place(-0.022, 0, 0.0535)]
]);

const _oA = new THREE.Matrix4(),
  _oB = new THREE.Matrix4();

const z2Fox = Forme.enNombre(z2FoxGeo, 7),
  z2Bear = Forme.enNombre(z2BearGeo, 3),
  z2Frog = Forme.enNombre(z2FrogGeo, 14),
  z2Duck = Forme.enNombre(z2DuckGeo, 6),
  z2Kid = Forme.enNombre(z2KidGeo, 12),
  z2Swan = Forme.enNombre(z2SwanGeo, 4),
  z2Dolph = Forme.enNombre(z2DolphGeo, 6);
const z2Bat = Forme.enNombre(z2BatGeo, 10),
  z2BatL = Forme.enNombre(betes.modeleAileDeChauveSouris(1), 10),
  z2BatR = Forme.enNombre(betes.modeleAileDeChauveSouris(-1), 10),
  z2Owl = Forme.enNombre(z2OwlGeo, 3),
  z2OwlL = Forme.enNombre(betes.modeleAileDeChouette(1), 3),
  z2OwlR = Forme.enNombre(betes.modeleAileDeChouette(-1), 3),
  z2OwlH = Forme.enNombre(z2OwlHeadGeo, 3),
  z2OwlLid = Forme.enNombre(z2OwlLidGeo, 3);
for (const [m, n, th] of [
  [z2Fox, 4, 0.014],
  [z2Bear, 3, 0.02],
  [z2Duck, 6, 0.01],
  [z2Swan, 4, 0.012],
  [z2Dolph, 6, 0.016],
  [z2Owl, 3, 0.012],
  [z2Frog, 14, 0.008],
  [z2Kid, 12, 0.008]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const z2Bio = czPoints(70, 0.38),
  z2Glint = czPoints(50, 0.3),
  z2Fog = czPoints(40, 2.6);
const z2BeeGeo = Forme.assembler([
  [Forme.sphere(0.016, 8, 6), '#ffc92e', Forme.place(0, 0, -0.004, 0.95, 0.9, 1.4)],
  [Forme.sphere(0.0162, 8, 5), '#3a2a1c', Forme.place(0, 0, -0.001, 1, 0.95, 0.22)],
  [Forme.sphere(0.0148, 8, 5), '#3a2a1c', Forme.place(0, 0, -0.013, 1, 0.95, 0.22)],
  [Forme.sphere(0.0115, 7, 5), '#ffe08a', Forme.place(0, 0.002, 0.017)],
  [Forme.sphere(0.0085, 6, 5), '#3a2a1c', Forme.place(0, 0.001, 0.026)]
]);

const z2Bee = Forme.enNombre(z2BeeGeo, 16),
  z2BeeL = Forme.enNombre(betes.modeleAileDAbeille(1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.75 })),
  z2BeeR = Forme.enNombre(betes.modeleAileDAbeille(-1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.75 }));
var Z2M = [
  z2Bee,
  z2BeeL,
  z2BeeR,
  z2Fox,
  z2Bear,
  z2Frog,
  z2Duck,
  z2Kid,
  z2Swan,
  z2Dolph,
  z2Bat,
  z2BatL,
  z2BatR,
  z2Owl,
  z2OwlL,
  z2OwlR,
  z2OwlH,
  z2OwlLid
];
/* le renard endormi : le dos en croissant, le museau sur la hanche, la queue ramenée par-dessus */
const z2FoxBoule = Forme.enNombreAvecContour(
  Forme.assembler([
    ...Array.from({ length: 13 }, (_, i) => {
      const u = i / 12,
        a = -2.35 + u * 3.72,
        r = 0.05 + 0.029 * Math.sin(Math.PI * (0.08 + 0.78 * u));
      return [Forme.sphere(r, 9, 6), FOX, Forme.place(Math.sin(a) * 0.072, r * 0.86, -Math.cos(a) * 0.072, 1, 0.92, 1)];
    }),
    [Forme.sphere(0.066, 9, 7), FOX, Forme.place(0, 0.05, 0, 1, 0.9, 1)],
    /* la queue, de la hanche au museau */
    ...Array.from({ length: 13 }, (_, i) => {
      const u = i / 12,
        a = 1.25 + u * 2,
        r = 0.026 + 0.019 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.83 * u));
      return [
        Forme.sphere(r, 8, 6),
        u > 0.8 ? '#ffffff' : FOX,
        Forme.place(Math.sin(a) * 0.125, r * 0.88, -Math.cos(a) * 0.125, 1, 0.92, 1)
      ];
    }),
    /* la tête, posée */
    [Forme.sphere(0.056, 10, 8), FOX, Forme.place(-0.075, 0.085, 0.068, 1, 0.84, 1)],
    [Forme.cone(0.034, 0.082, 8), FOX, Forme.place(-0.016, 0.07, 0.112, 1, 1, 0.85, Math.PI / 2, 0.93)],
    [Forme.sphere(0.028, 8, 6), '#ffffff', Forme.place(-0.038, 0.06, 0.1, 1.25, 0.7, 1, 0, 0.6)],
    [Forme.sphere(0.0125, 7, 5), '#17120f', Forme.place(0.018, 0.069, 0.137)],
    ...[
      [-0.112, 0.062, 0.32],
      [-0.066, 0.034, -0.16]
    ].flatMap(([x, z, t]) => [
      [Forme.cone(0.025, 0.062, 5), FOX, Forme.place(x, 0.142, z, 1, 1, 0.6, -0.12, 0.9, t)],
      [Forme.cone(0.014, 0.04, 5), '#3a2620', Forme.place(x + 0.006, 0.14, z + 0.007, 1, 1, 0.6, -0.12, 0.9, t)]
    ]),
    /* les paupières closes : deux traits doux */
    Forme.branche(Forme.point(-0.069, 0.103, 0.12), Forme.point(-0.049, 0.099, 0.117), 0.0032, 0.0026, '#2b1a12'),
    Forme.branche(Forme.point(-0.026, 0.103, 0.082), Forme.point(-0.027, 0.099, 0.062), 0.0032, 0.0026, '#2b1a12')
  ]),
  7,
  0.007
);
/* assez ronde pour se passer d'une version de près */
delete z2FoxBoule.geometry.userData.parts;
const okShore = q => {
  const h = Planete.altitude(q);
  return h > -0.006 && h < 0.03 && !Planete.estPolaire(q);
};
const okPond = q => {
  const h = Planete.altitude(q);
  return h < -0.005 && h > -0.05 && !Planete.estGelee(q) && !Planete.estPolaire(q);
};
const okDeep = q => Planete.altitude(q) < -0.04 && !Planete.estPolaire(q);

HAIKUS.push(
  ['fox', 'Un renard traverse la clairière, pressé d’aller nulle part.'],
  ['fox', 'Le renard bondit dans l’herbe. Il a raté. Il fait semblant que non.'],
  ['bear', 'Un ours se gratte le dos contre un arbre. Rien ne presse.'],
  ['bear', 'L’ours renifle le vent : il sent le miel, ou peut-être l’été.'],
  ['frog', 'Plouf. Une grenouille a changé d’avis.'],
  ['duck', 'Une cane passe, ses petits en file derrière elle.'],
  ['kids', 'Les canetons suivent leur mère, un, deux, trois, quatre.'],
  ['swan', 'Deux cygnes glissent sur le lac, sans se presser.'],
  ['dolph', 'Les dauphins sautent, juste parce que c’est possible.'],
  ['dolph', 'La mer rit : ce sont les dauphins.'],
  ['bat', 'Les chauves-souris dessinent des zigzags au crépuscule.'],
  ['owl', 'Une chouette traverse la nuit sans un bruit.'],
  ['bio', 'La nuit, la mer s’allume de petites étoiles bleues.'],
  ['glint', 'Le soleil éparpille des paillettes sur la mer.'],
  ['lamb', 'Un agneau est né. Il tient à peine sur ses pattes.'],
  ['lamb', 'Les agneaux sautent sur place, pour rien, pour la joie.'],
  ['sheep', 'Le troupeau broute, tête basse, sans penser à demain.'],
  ['sheep', 'Le meneur lève la tête : tout le troupeau le suit.'],
  ['wolf', 'La meute traverse la nuit, en file.'],
  ['howl', 'Les loups chantent. La lune écoute.'],
  ['hunt', 'La meute s’élance. Le troupeau fuit.'],
  ['feast', 'Ce soir, les loups mangeront. Ainsi tourne le monde.'],
  ['foxmeal', 'Le renard a attrapé un lapin. La nuit gardera le secret.'],
  ['newherd', 'Un nouveau troupeau descend des collines.'],
  ['chase', 'Le renard court après un lapin. Le lapin gagne, cette fois.'],
  ['chase', 'Un bond, une pirouette : le lapin a filé. Le renard fait mine de rien.'],
  ['bearfish', 'L’ours pêche. Il est très patient ; les poissons aussi.'],
  ['bearfish', 'Un poisson saute, la patte de l’ours le manque de peu.'],
  ['bee', 'Les abeilles bourdonnent de fleur en fleur.'],
  ['bee', 'Une abeille fait sa tournée, sans jamais se presser.'],
  ['fog', 'À l’aube, la brume dort encore dans les vallées.'],
  ['rainsea', 'La pluie dessine des ronds sur la mer.'],
  ['kids', 'Les canetons ont grandi : on les distingue à peine de leur mère.'],
  ['ride', 'Un corbeau voyage sur le dos d’un mouton. Le mouton fait comme si de rien n’était.'],
  ['ride', 'Un corbeau s’est trouvé une monture laineuse.'],
  ['scav', 'Les loups partis, les corbeaux se mettent à table.'],
  ['scav', 'Rien ne se perd : les corbeaux nettoient ce que la meute a laissé.'],
  ['mob', 'Trois corbeaux chassent l’aigle de leur ciel. Il fait semblant d’avoir eu une autre idée.'],
  ['mob', 'Les corbeaux crient sur l’aigle ; l’aigle s’en va, très digne.'],
  ['mobowl', 'Les corbeaux ont trouvé la chouette endormie. Elle n’apprécie pas.'],
  ['eaglecatch', 'L’aigle remonte, un lapin entre les serres. Ainsi tourne le monde.'],
  ['eaglefish', 'Un éclat d’eau, et l’aigle repart, un poisson dans les serres.'],
  ['steal', 'La loutre plonge, le poisson reste : l’aigle n’a pas de scrupules.'],
  ['stealmiss', 'La loutre a plongé avec son poisson. L’aigle fait semblant de passer par là.'],
  ['eaglemiss', 'L’aigle pique… et repart bredouille. Le lapin s’en souviendra.'],
  ['heron', 'Le héron attend longtemps, puis plus rien n’attend : un poisson de moins.'],
  ['heronfly', 'Le héron n’aime pas être dérangé. Il s’envole en grognant.'],
  ['squirrel', 'L’écureuil a filé en haut de son arbre et gronde le renard.'],
  ['drink', 'La harde descend boire. L’eau tremble un peu, puis se calme.'],
  ['drink', 'Tout le monde a soif à la même heure : la rivière est un rendez-vous.'],
  ['wolfdrink', 'Les loups boivent sans bruit, sous la lune.'],
  ['shelter', 'Il pleut : les bêtes se serrent sous l’arbre et attendent.'],
  ['shade', 'Il fait chaud. Sous l’arbre, l’ombre est une couverture fraîche.'],
  ['wallow', 'La laie se roule dans la flaque. Le bonheur, c’est la boue.'],
  ['bath', 'Un corbeau prend son bain dans une flaque et éclabousse tout le monde.'],
  ['scratch', 'L’ours se gratte le dos contre un arbre. Les feuilles applaudissent.'],
  ['drum', 'Toc toc toc : le pic vert frappe à la porte de l’arbre.'],
  ['otter', 'La loutre mange son poisson sur le ventre, en faisant la planche.'],
  ['slide', 'La loutre remonte la berge rien que pour la redescendre.'],
  ['lizard', 'Une ombre passe : le lézard file sous sa pierre.'],
  ['charge', 'La laie charge. Le renard se rappelle soudain un rendez-vous ailleurs.'],
  ['kneel', 'Le soir, les dromadaires plient les genoux et se couchent dans le sable tiède.'],
  ['hoot', 'Hou… hou-hou-houuu. La chouette signe la nuit.'],
  ['hoot', 'Dans le noir, une chouette demande : « qui, qui ? »'],
  ['duet', '« Hou-houuu ? » « Kiwitt ! » Les chouettes se parlent d’un arbre à l’autre.'],
  ['owlswoop', 'La chouette se laisse tomber de sa branche. Ses plumes ne font aucun bruit.'],
  ['owlhunt', 'Des ailes de velours, et le pré compte un mulot de moins.'],
  ['owlmiss', 'Raté : le mulot a entendu le silence.'],
  ['owleat', 'Sur sa branche, la chouette avale son mulot tout rond.'],
  ['foxmouse', 'Le renard écoute, bondit, plonge : il a mulot. Le mot existe.'],
  ['foxmiss', 'Le renard plonge le museau dans l’herbe… et le ressort, bredouille, plein de terre.'],
  ['hog', 'Le hérisson se roule en boule. Le renard renifle, se pique le nez, et s’en va.'],
  ['gulls', 'Les mouettes suivent les dauphins : là où ils sautent, il y a du poisson.']
);
