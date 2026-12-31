const _mA = new THREE.Matrix4(),
  _mB = new THREE.Matrix4(),
  _mC = new THREE.Matrix4(),
  _m1 = new V3(),
  _m2 = new V3(),
  _mK = new THREE.Color();

/* s : de la terre (-1) vers le large (1) ; l : le long du rivage */
const eloignementDeLaMangrove = q => Sphere.distance(q, mangrove.c) / MGR;
const mgVase = q => {
    const u = (mangrove.surfaceEn(q) + 1) / 2,
      r = eloignementDeLaMangrove(q);
    return R + 0.125 - 0.1 * u - Math.max(0, u - 0.8) * 1.3 - Math.max(0, r - 0.84) * 0.75 + 0.004 * Math.sin(q.x * 90 + q.z * 70);
  },
  mgY = q => (eloignementDeLaMangrove(q) < 1.25 ? Math.max(Planete.rayonDuSol(q), mgVase(q)) : Planete.rayonDuSol(q)),
  mgD = q => mangrove.nombre(eloignementDeLaMangrove(q)) - mgY(q),
  mgOk = q => eloignementDeLaMangrove(q) < 0.86 && mangrove.surfaceEn(q) < 0.62,
  mgSec = q => mgOk(q) && mgD(q) < 0.006;

/* ---------- la forêt sur échasses ---------- */

const mgTr = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(new V3(0, 0.27, 0), new V3(0.02, 0.62, 0.01), 0.036, 0.026, '#8c6a4e'),
    Forme.branche(new V3(0.02, 0.6, 0.01), new V3(-0.13, 0.82, 0.04), 0.022, 0.014, '#8c6a4e'),
    Forme.branche(new V3(0.02, 0.6, 0.01), new V3(0.14, 0.84, -0.05), 0.022, 0.014, '#8c6a4e'),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 0.698 + 0.2,
        R1 = 0.17 + 0.05 * (i % 3),
        h = 0.2 + 0.055 * (i % 3),
        C = Math.cos(a),
        S = Math.sin(a),
        c = i % 2 ? '#9a7656' : '#7d5c42';
      return [
        Forme.branche(new V3(C * 0.012, h + 0.06, S * 0.012), new V3(C * R1 * 0.62, h * 0.86, S * R1 * 0.62), 0.0125, 0.0115, c),
        Forme.branche(new V3(C * R1 * 0.62, h * 0.86, S * R1 * 0.62), new V3(C * R1, -0.03, S * R1), 0.0115, 0.009, c)
      ];
    }).flat()
  ]),
  7,
  0.009
);
const mgTc = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [0, 0, 0.93, 0.21],
      [0.17, 0.06, 0.86, 0.15],
      [-0.17, 0.03, 0.87, 0.16],
      [0.03, -0.17, 0.85, 0.145],
      [-0.03, 0.17, 0.84, 0.14]
    ]
      .map(([x, z, y, r], i) => [
        Forme.sphere(r, 9, 7),
        ['#5f9a3e', '#4c8636', '#6fae48', '#548f3a', '#457d33'][i],
        Forme.place(x, y, z, 1.1, 0.62, 1.1)
      ])
      .concat(
        Array.from({ length: 11 }, (_, i) => {
          const a = i * 2.4,
            r = 0.1 + (0.13 * (i % 3)) / 2;
          return [
            Forme.cone(0.0085, 0.085, 5),
            i % 2 ? '#a8c04a' : '#8a6a34',
            Forme.place(Math.cos(a) * r, 0.735 + 0.015 * (i % 3), Math.sin(a) * r, 1, 1, 1, Math.PI)
          ];
        })
      )
  ),
  7,
  0.011
);
const mgPr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.0095, 0.09, 5), '#93a83e', Forme.place(0, 0.045, 0, 1, 1, 1, Math.PI)],
      [Forme.sphere(0.0115, 6, 4), '#7a4a2a', Forme.place(0, 0.092, 0)]
    ]),
    5,
    0.003
  ),
  mgPo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.008, 0.1, 5), '#8a7a3e', Forme.place(0, 0.05, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.03, 6, 4),
        i % 2 ? '#8fcf52' : '#6db646',
        Forme.place(Math.cos(i * 1.57) * 0.024, 0.1 + 0.012 * (i % 2), Math.sin(i * 1.57) * 0.024, 1.25, 0.28, 0.6, 0, -i * 1.57, 0.35)
      ])
    ]),
    6,
    0.004
  );
const mgTrou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 7, 4), '#7a6650', Forme.place(0, 0.001, 0, 1, 0.38, 1)],
      [Forme.sphere(0.0105, 7, 4), '#241a14', Forme.place(0, 0.0055, 0, 1, 0.3, 1)]
    ]),
    14,
    0.002
  ),
  mgBouc = Forme.enNombre(Forme.sphere(0.0105, 6, 4).translate(0, 0.006, 0), 14, Forme.matiere(1)),
  mgPel = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.003, 4, 3),
        '#8f7a60',
        Forme.place(Math.cos(i * 2.4) * (0.021 + 0.0025 * i), 0.002, Math.sin(i * 2.4) * (0.021 + 0.0025 * i))
      ])
    ),
    14
  );
/* la vase, l'eau */
class MareeDeMangrove {
  a = 40;
  r = [0, 0.14, 0.28, 0.42, 0.55, 0.67, 0.78, 0.87, 0.94, 1.02, 1.1];

  geo() {
    const n = this.a * (this.r.length - 1) * 6,
      g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }

  maillageDuSol() {
    const L = [],
      pt = (i, j) => Sphere.decaler(mangrove.c, Math.max(1e-5, this.r[i] * MGR), (j / this.a) * TAU, new V3());
    mgDirs = [];
    for (let i = 0; i < this.r.length - 1; i++)
      for (let j = 0; j < this.a; j++) {
        const a = pt(i, j),
          b = pt(i, j + 1),
          c = pt(i + 1, j),
          d = pt(i + 1, j + 1);
        L.push(a, c, b, b, c, d);
      }
    mgDirs = L;
    mgFond = L.map(mgVase);
    mgRay = L.map(eloignementDeLaMangrove);
    const P = mgBoue.geometry.attributes,
      W = mgEau.geometry.attributes,
      A = new THREE.Color('#8d7458'),
      B = new THREE.Color('#6a5a4a'),
      D = new THREE.Color('#a08a5e');
    L.forEach((q, i) => {
      const h = mgFond[i],
        u = (mangrove.surfaceEn(q) + 1) / 2;
      P.position.setXYZ(i, q.x * h, q.y * h, q.z * h);
      P.normal.setXYZ(i, q.x, q.y, q.z);
      W.normal.setXYZ(i, q.x, q.y, q.z);
      _mK
        .copy(D)
        .lerp(A, clamp(u * 2.4, 0, 1))
        .lerp(B, clamp(u * 1.5 - 0.5, 0, 1) * 0.8 + 0.15 * Math.sin(q.x * 60 + q.y * 80));
      P.color.setXYZ(i, _mK.r, _mK.g, _mK.b);
    });
    for (const k in P) P[k].needsUpdate = true;
    W.normal.needsUpdate = true;
    mgEau.T = -1;
  }
}
const mareeDeMangrove = new MareeDeMangrove();
const mgBoue = new THREE.Mesh(mareeDeMangrove.geo(), Forme.matiere(1)),
  mgEau = new THREE.Mesh(mareeDeMangrove.geo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.8 }));
for (const m of [mgBoue, mgEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
mgEau.renderOrder = 1;
let mgDirs = [],
  mgFond = [],
  mgRay = [];

const _mE = [new THREE.Color('#d2f3ee'), new THREE.Color('#86d6dc'), new THREE.Color('#46aede')];

/* ---------- ceux de la vase ---------- */
const mgCr = Forme.enNombreAvecContour(
    Forme.assembler([
      /* une carapace plus large devant, comme un petit trapèze bombé */
      [Forme.sphere(0.018, 9, 6), '#ffffff', Forme.place(0, 0.017, 0.002, 1.12, 0.55, 0.68)],
      [Forme.sphere(0.0145, 8, 5), '#ffffff', Forme.place(0, 0.0195, -0.0035, 1, 0.55, 0.75)],
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.0055, 0.022, 0.0055), Forme.point(k * 0.007, 0.04, 0.007), 0.0015, 0.0013, '#e8c28a'),
        [Forme.sphere(0.0034, 6, 4), '#1a1412', Forme.place(k * 0.007, 0.0415, 0.007)]
      ]),
      ...Modelage.pattes(3, {
        z0: 0.006,
        dz: 0.0065,
        x: 0.014,
        y: 0.015,
        X: 0.037,
        h: 0.0225,
        e: 0.35,
        sol: 0.0005,
        r: 0.0023,
        c: '#c98a5a'
      })
    ]),
    14,
    0.0025
  ),
  mgPi = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(new V3(0, 0, 0), new V3(0.008, 0.004, 0.012), 0.004, 0.004, '#ffd9a0'),
      [Forme.sphere(0.012, 7, 5), '#fff0d0', Forme.place(0.004, 0.008, 0.024, 0.72, 0.8, 1.5, 0, -0.3)],
      [Forme.cone(0.0042, 0.02, 5), '#ffffff', Forme.place(-0.002, 0.013, 0.044, 1, 1, 0.7, Math.PI / 2, 0, 0.2)],
      [Forme.cone(0.0036, 0.018, 5), '#ffd9a0', Forme.place(0.0, 0.003, 0.042, 1, 1, 0.7, Math.PI / 2, 0, 0.1)]
    ]),
    14,
    0.0025
  );
const mgPeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 9, 7), '#8d8458', Forme.place(0, 0.017, 0.012, 0.95, 0.85, 1.25)],
      [Forme.sphere(0.017, 8, 6), '#7f774e', Forme.place(0, 0.0145, -0.016, 0.75, 0.8, 1.7)],
      [Forme.cone(0.012, 0.036, 5), '#8d8458', Forme.place(0, 0.0135, -0.053, 0.35, 1, 1, -Math.PI / 2)],
      [Forme.sphere(0.014, 7, 5), '#d8cfa2', Forme.place(0, 0.009, 0.012, 0.95, 0.55, 1.4)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0078, 7, 5), '#a59a68', Forme.place(k * 0.008, 0.033, 0.019)],
        [Forme.sphere(0.0045, 6, 4), '#17130f', Forme.place(k * 0.0105, 0.0345, 0.022)],
        [Forme.sphere(0.0017, 4, 3), '#ffffff', Forme.place(k * 0.0125, 0.037, 0.024)],
        [Forme.sphere(0.011, 6, 4), '#b0a56c', Forme.place(k * 0.021, 0.007, 0.004, 1, 0.3, 0.7, 0, k * 0.4, -k * 0.5)]
      ]),
      ...[0, 1, 2, 3].map(i => [Forme.sphere(0.0032, 5, 3), '#4fc3e8', Forme.place((i % 2 ? 1 : -1) * 0.0145, 0.018, 0.004 - 0.012 * i)])
    ]),
    6,
    0.003
  ),
  mgPeN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.019, 7, 5), '#4fb3e0', Forme.place(0, 0.012, -0.002, 0.12, 1, 1.1)],
      [Forme.sphere(0.012, 6, 4), '#ffb84a', Forme.place(0, 0.02, -0.002, 0.14, 0.8, 1.2)]
    ]),
    6,
    0.002
  );
const mgIbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.042, 10, 8), '#ff3b2a', Forme.place(0, 0.135, -0.006, 0.8, 0.85, 1.4)],
      [Forme.cone(0.02, 0.055, 5), '#e82c1e', Forme.place(0, 0.128, -0.07, 1, 1, 0.4, -Math.PI / 2)],
      [Forme.sphere(0.014, 6, 4), '#2a1a1e', Forme.place(0, 0.13, -0.052, 1, 0.5, 1.4)],
      ...[1, -1].map(k => [Forme.cylindre(0.0028, 0.0032, 0.1, 4), '#ff8a7a', Forme.place(k * 0.013, 0.05, 0.002)]),
      ...[1, -1].map(k => [Forme.boite(0.016, 0.003, 0.024), '#ff8a7a', Forme.place(k * 0.013, 0.002, 0.008)])
    ]),
    6,
    0.004
  ),
  mgIbH = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(new V3(0, 0, 0), new V3(0, 0.035, 0.018), 0.0125, 0.0095, '#ff3b2a'),
      Forme.branche(new V3(0, 0.033, 0.017), new V3(0, 0.07, 0.016), 0.0095, 0.0085, '#ff3b2a'),
      [Forme.sphere(0.0155, 8, 6), '#ff3b2a', Forme.place(0, 0.078, 0.021)],
      Forme.branche(new V3(0, 0.077, 0.032), new V3(0, 0.069, 0.058), 0.0052, 0.004, '#3a2a2a'),
      Forme.branche(new V3(0, 0.069, 0.057), new V3(0, 0.05, 0.076), 0.004, 0.0024, '#3a2a2a'),
      ...Forme.oeil(0.0135, 0.082, 0.027, 0.0032)
    ]),
    6,
    0.003
  );
Object.assign(JGO, { r: '#8c8078' });
jgQd.rat = {
  ech: 1.3,
  y: 0.105,
  hy: 0.03,
  hz: 0.09,
  lx: 0.03,
  ly: 0.035,
  lf: 0.05,
  lb: -0.05,
  qy: 0.015,
  qz: -0.08,
  f: 12,
  C: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.058, 9, 7), JGO.r, Forme.place(0, 0, -0.008, 0.85, 0.88, 1.5)],
      [Forme.sphere(0.045, 8, 6), '#b8ab9c', Forme.place(0, -0.02, 0.0, 0.85, 0.7, 1.6)]
    ]),
    1,
    0.007
  ),
  H: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), JGO.r, Forme.place(0, 0.008, 0.008, 1, 0.88, 1)],
      [Forme.sphere(0.034, 9, 6), '#f0e8dc', Forme.place(0, 0.002, 0.02, 1.05, 0.8, 0.8)],
      [Forme.sphere(0.036, 9, 5), '#2c2422', Forme.place(0, 0.009, 0.0185, 1.02, 0.34, 0.82)],
      [Forme.sphere(0.017, 7, 5), '#f0e8dc', Forme.place(0, -0.006, 0.046, 0.95, 0.8, 1.1)],
      [Forme.sphere(0.006, 5, 4), '#1a1412', Forme.place(0, -0.001, 0.064)],
      ...jgOr(0.026, 0.04, -0.002, 0.013, JGO.r, '#f0e8dc'),
      ...Forme.oeil(0.0165, 0.012, 0.042, 0.0056)
    ]),
    1,
    0.006
  ),
  P: Forme.enNombreAvecContour(jgPa(0.0125, 0.07, '#4a3e38', '#2c2422', 1.4), 4, 0.005),
  Q: Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.021 - 0.0012 * i, 7, 5),
        i % 2 ? '#2c2422' : '#a09288',
        Forme.place(0, 0.004 * i, -0.016 - 0.026 * i, 1, 1, 1.05)
      ])
    ),
    1,
    0.006
  )
};
/* ---------- ceux de la marée haute ---------- */
const mgLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.095, 11, 8), '#8d9298', Forme.place(0, 0, 0, 0.95, 0.74, 1.75)],
      [Forme.sphere(0.068, 9, 7), '#9aa0a6', Forme.place(0, -0.008, 0.15, 0.9, 0.82, 1)],
      [Forme.sphere(0.045, 8, 6), '#b0aaa6', Forme.place(0, -0.026, 0.205, 1.05, 0.8, 0.8)],
      [Forme.sphere(0.05, 7, 5), '#7f9a6a', Forme.place(0.01, 0.05, -0.05, 1, 0.35, 1.4)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.005, 5, 4), '#3a3230', Forme.place(k * 0.012, -0.008, 0.232)],
        [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(k * 0.05, 0.012, 0.178)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.055, 0.016, 0.183)],
        [Forme.sphere(0.036, 7, 5), '#80868c', Forme.place(k * 0.088, -0.035, 0.085, 0.9, 0.28, 0.55, 0, k * 0.5, -k * 0.5)]
      ])
    ]),
    2,
    0.009
  ),
  mgLaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 8, 6), '#8d9298', Forme.place(0, 0, -0.05, 0.85, 0.5, 1.5)],
      [Forme.sphere(0.07, 9, 6), '#80868c', Forme.place(0, 0, -0.135, 1.1, 0.2, 0.9)]
    ]),
    2,
    0.008
  );
const mgArP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 7), '#e6ecee', Forme.place(0, 0, 0, 0.42, 0.85, 1.35)],
      [Forme.cone(0.013, 0.024, 5), '#e6ecee', Forme.place(0, 0.004, 0.036, 0.5, 1, 1, Math.PI / 2)],
      [Forme.cone(0.015, 0.022, 4), '#c8c04a', Forme.place(0, 0, -0.04, 0.3, 1, 1, Math.PI / 2)],
      ...[-0.012, 0.004, 0.018].map(z => [Forme.boite(0.0215, 0.018, 0.006), '#22262a', Forme.place(0, 0.013, z)]),
      ...Forme.oeil(0.0095, 0.006, 0.026, 0.0036)
    ]),
    3,
    0.003
  ),
  mgRq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 6), '#c2ad72', Forme.place(0, 0, 0, 0.8, 0.7, 2.3)],
      [Forme.sphere(0.02, 8, 5), '#efe6cc', Forme.place(0, -0.007, 0.006, 0.9, 0.6, 2.3)],
      [Forme.cone(0.014, 0.028, 4), '#b09b62', Forme.place(0, 0.024, 0.002, 0.3, 1, 1, -0.35)],
      [Forme.cone(0.01, 0.018, 4), '#b09b62', Forme.place(0, 0.016, -0.034, 0.3, 1, 1, -0.35)],
      [Forme.cone(0.014, 0.042, 4), '#b09b62', Forme.place(0, 0.013, -0.07, 0.25, 1, 1, -0.9)],
      ...[1, -1].map(k => [Forme.cone(0.012, 0.036, 4), '#b09b62', Forme.place(k * 0.026, -0.005, 0.012, 1, 1, 0.3, 0, 0, -k * 1.75)]),
      ...Forme.oeil(0.0145, 0.003, 0.042, 0.0032)
    ]),
    3,
    0.004
  );
const mgMo = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.00399, 7, 5), '#26323a', Forme.place(0, 0.006, 0.000475, 1, 0.95, 1.1)],
      [Forme.sphere(0.00418, 7, 5), '#26323a', Forme.place(0, 0.00562, -0.00494, 0.95, 0.85, 1.25)],
      ...[1, -1].map(k => [Forme.sphere(0.00247, 6, 4), '#8a2f2a', Forme.place(k * 0.00171, 0.006475, 0.00494, 0.9, 1.1, 0.9)]),
      ...Modelage.ailettes(0.01188, 0.00494, 0.00133, 0.00961, 0.000475, '#dfe9f2'),
      ...Modelage.pattes(3, {
        z0: 0.00247,
        dz: 0.00209,
        x: 0.0019,
        y: 0.003625,
        X: 0.00627,
        h: 0.00391,
        e: 0.45,
        sol: 0.00011,
        r: 0.000399,
        c: '#22262c'
      })
    ]),
    2
  ),
  mgLu = Forme.enNombre(
    Forme.sphere(0.011, 6, 4),
    MGN.lu,
    new THREE.MeshBasicMaterial({ color: '#e6ff7a', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
const mgAll = [
    mgTr,
    mgTc,
    mgPr,
    mgPo,
    mgTrou,
    mgBouc,
    mgPel,
    mgCr,
    mgPi,
    mgPeC,
    mgPeN,
    mgIbC,
    mgIbH,
    jgQd.rat.C,
    jgQd.rat.H,
    jgQd.rat.P,
    jgQd.rat.Q,
    mgLaC,
    mgLaQ,
    mgArP,
    mgRq,
    mgMo,
    mgLu
  ],
  MGCO = ['#ff7a3c', '#3f7ae0', '#e8543a', '#7a4ad0', '#ffb03c', '#3fa8c8'];

/* ---------- le lieu ---------- */

const mgMaree = () => clamp(0.5 - 0.74 * Math.cos((heureDuMonde * TAU) / 40), 0, 1),
  mgMonte = () => Math.sin((heureDuMonde * TAU) / 40) > 0;

/* ---------- la vie, au rythme de l'eau ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

mangrove.brancher();
