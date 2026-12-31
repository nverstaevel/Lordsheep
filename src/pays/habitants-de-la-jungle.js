const _jB = new THREE.Matrix4(),
  _jC = new THREE.Matrix4(),
  _jH = new THREE.Matrix4(),
  _j1 = new V3(),
  _j2 = new V3(),
  _j3 = new V3(),
  _jK = new THREE.Color();
const convientALaJungle = q =>
  estAuSecLoinDesCotes(q) &&
  !(jungle.B && Sphere.distance(jungle.B, q) < JGE + 0.001) &&
  !(bushAustralien.on && Sphere.distance(q, bushAustralien.B) < OZE + 0.002);

/* ---------- les plantes ---------- */
const jgBr = (x0, y0, x1, y1, r, col) => {
  const d = new V3(x1 - x0, y1 - y0, 0),
    m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
  m.setPosition((x0 + x1) / 2, (y0 + y1) / 2, 0);
  return [Forme.cylindre(r * 0.6, r, d.length(), 7), col, m];
};
const jgArT = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.042, 0.07, 1.36, 9), '#8f7a62', Forme.place(0, 0.68, 0)],
    ...[0, 1, 2, 3, 4].map(i => {
      const a = i * 1.257 + 0.5;
      return [
        Forme.cone(0.085, 0.46, 4),
        i % 2 ? '#83705a' : '#9a866c',
        Forme.place(Math.cos(a) * 0.055, 0.2, Math.sin(a) * 0.055, 1, 1, 0.22, 0, -a, 0)
      ];
    }),
    jgBr(0, 0.58, 0.52, 0.735, 0.03, '#8a765e'),
    jgBr(0, 0.93, -0.54, 1.035, 0.025, '#8a765e'),
    jgBr(0, 1.2, 0.26, 1.45, 0.024, '#8a765e'),
    ...[
      [0.052, 0.5, 0.01],
      [-0.045, 0.75, 0.035],
      [0.02, 1.0, -0.045]
    ].flatMap(([x, y, z]) =>
      [0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.011, 0.075, 4),
        i % 2 ? '#e8483e' : '#5fae4c',
        Forme.place(
          x + Math.cos(i * 1.257) * 0.016,
          y + 0.02,
          z + Math.sin(i * 1.257) * 0.016,
          1,
          1,
          0.4,
          Math.sin(i * 1.257) * 0.7,
          0,
          -Math.cos(i * 1.257) * 0.7
        )
      ])
    )
  ]),
  6
);
const JGK = [
    [0, 0, 1.63, 0.36],
    [0.31, 0.1, 1.45, 0.27],
    [-0.31, -0.1, 1.43, 0.28],
    [0.06, 0.31, 1.41, 0.26],
    [-0.06, -0.31, 1.42, 0.26]
  ],
  jgCiT = x => x[2] + x[3] * 0.6;
const jgArC = Forme.enNombreAvecContour(
  Forme.assembler([
    ...JGK.map(([x, z, y, r], i) => [
      Forme.sphere(r, 10, 7),
      ['#3f9a4a', '#34884a', '#2c7a40', '#48a552', '#2f8044'][i],
      Forme.place(x, y, z, 1.08, 0.6, 1.08)
    ]),
    ...[
      [0.4, 0.12],
      [-0.42, -0.05],
      [0.12, 0.42],
      [-0.15, -0.4],
      [0.3, -0.22],
      [-0.26, 0.28],
      [0.44, 0.02]
    ].flatMap(([x, z], i) => {
      const l = 0.42 + 0.13 * (i % 3);
      return [
        [Forme.cylindre(0.0065, 0.0065, l, 4), '#6f9a3c', Forme.place(x, 1.36 - l / 2, z)],
        ...[0, 1, 2].map(j => [
          Forme.sphere(0.018, 5, 4),
          '#7fb648',
          Forme.place(x + (j % 2 ? 0.012 : -0.012), 1.36 - l * (0.3 + 0.33 * j), z, 1.2, 0.5, 0.9)
        ])
      ];
    }),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 2.4,
        r = 0.18 + (0.2 * (i % 3)) / 2;
      return [
        Forme.sphere(0.021, 6, 5),
        i % 3 ? '#ffab3d' : '#ff6f4a',
        Forme.place(Math.cos(a) * r, 1.315 + 0.012 * (i % 2), Math.sin(a) * r)
      ];
    })
  ]),
  6
);
const jgFou = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.7 + 0.2,
          k = i % 2;
        return [
          Forme.sphere(0.05, 7, 4),
          k ? '#3f9447' : '#5bb257',
          Forme.place(Math.cos(a) * 0.058, 0.055 + 0.02 * k, Math.sin(a) * 0.058, 1.5, 0.13, 0.42, 0, -a, 0.75 - 0.25 * k)
        ];
      })
    ),
    JGM.fo,
    0.006
  ),
  jgHeP = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i => {
        const a = i * 1.57 + 0.5;
        return [
          Forme.sphere(0.075, 7, 5),
          i % 2 ? '#46a04c' : '#5cb556',
          Forme.place(Math.cos(a) * 0.045, 0.13, Math.sin(a) * 0.045, 0.34, 1.5, 0.1, Math.sin(a) * 0.35, -a, -Math.cos(a) * 0.35)
        ];
      }),
      [Forme.cylindre(0.0045, 0.007, 0.3, 5), '#5f8f3c', Forme.place(0, 0.15, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.0125, 0.058 - 0.005 * i, 5),
        i % 2 ? '#ff5a3c' : '#e8322e',
        Forme.place((i % 2 ? 1 : -1) * 0.021, 0.22 + i * 0.021, 0, 1, 1, 0.55, 0, 0, (i % 2 ? -1 : 1) * 1.05)
      ]),
      ...[0, 1, 2, 3, 4].map(i => [Forme.sphere(0.006, 5, 4), '#ffd84a', Forme.place((i % 2 ? 1 : -1) * 0.045, 0.235 + i * 0.021, 0)])
    ]),
    JGM.he,
    0.005
  );
const jgNen = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.1, 0.092, 0.01, 16), '#6cb84e', Forme.place(0, 0, 0)],
      [Forme.cylindre(0.107, 0.1, 0.02, 16), '#b0547a', Forme.place(0, 0.002, 0)],
      [Forme.cylindre(0.096, 0.096, 0.006, 16), '#7cc95a', Forme.place(0, 0.011, 0)],
      ...[0, 1, 2, 3, 4].map(i => [Forme.boite(0.16, 0.003, 0.004), '#5aa544', Forme.place(0, 0.0145, 0, 1, 1, 1, 0, i * 0.628)])
    ]),
    8,
    0.004
  ),
  jgNeF = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1]
        .flatMap(k =>
          Array.from({ length: 8 }, (_, i) => {
            const a = i * 0.785 + k * 0.39;
            return [
              Forme.cone(0.011, 0.05, 4),
              k ? '#ffb8d2' : '#fff0f5',
              Forme.place(
                Math.cos(a) * (0.022 - 0.008 * k),
                0.018 + 0.008 * k,
                Math.sin(a) * (0.022 - 0.008 * k),
                1,
                1,
                0.5,
                Math.sin(a) * (0.95 - 0.4 * k),
                0,
                -Math.cos(a) * (0.95 - 0.4 * k)
              )
            ];
          })
        )
        .concat([[Forme.sphere(0.01, 6, 5), '#ffd23e', Forme.place(0, 0.02, 0)]])
    ),
    3,
    0.003
  ),
  jgBro = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 10 }, (_, i) => {
        const a = i * 0.628,
          k = i % 2;
        return [
          Forme.cone(0.013, 0.11 - 0.02 * k, 4),
          k ? '#ff5e7a' : '#62b45a',
          Forme.place(Math.cos(a) * 0.026, 0.04, Math.sin(a) * 0.026, 1, 1, 0.4, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75)
        ];
      }).concat([[Forme.cylindre(0.016, 0.012, 0.03, 8), '#7fd3ef', Forme.place(0, 0.022, 0)]])
    ),
    1,
    0.004
  ),
  jgArg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.3, 12, 8), '#c98a4e', Forme.place(0, 0.02, -0.17, 1.35, 0.98, 0.75)],
      [Forme.sphere(0.2, 10, 7), '#d89a5c', Forme.place(0.24, 0, -0.14, 1, 0.95, 0.75)],
      [Forme.sphere(0.2, 10, 7), '#bd7d44', Forme.place(-0.25, 0, -0.13, 1, 0.85, 0.75)],
      ...[0, 1, 2, 3].map(i => [
        Forme.boite(0.5 - 0.06 * i, 0.018, 0.03),
        i % 2 ? '#e8b67a' : '#b4713a',
        Forme.place(0, 0.06 + 0.055 * i, 0.045 - 0.02 * i)
      ]),
      [Forme.sphere(0.13, 9, 6), '#4f9a48', Forme.place(-0.08, 0.3, -0.17, 1.7, 0.4, 1)]
    ]),
    1,
    0.012
  ),
  jgPous = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.007, 0.13, 5), '#8a6a44', Forme.place(0, 0.065, 0)],
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 2.2;
        return [
          Forme.sphere(0.028, 6, 4),
          i % 2 ? '#7fd05a' : '#5fb94c',
          Forme.place(Math.cos(a) * 0.026, 0.07 + 0.018 * i, Math.sin(a) * 0.026, 1.3, 0.3, 0.7, 0, -a, 0.3)
        ];
      })
    ]),
    7,
    0.004
  );
const jgBog = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 8, 6), '#7a5232', Forme.place(0, 0.02, 0, 1, 0.95, 1)],
      [Forme.cylindre(0.006, 0.008, 0.008, 5), '#4a2e1a', Forme.place(0, 0.044, 0)]
    ]),
    4,
    0.003
  ),
  jgFru = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(0.0135, 7, 5), '#ffffff', Forme.place(0, 0.012, 0)]]), 16, 0.002),
  jgEnc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 5), '#9a9488', Forme.place(0, 0.006, 0, 1.3, 0.6, 1)],
      [Forme.cylindre(0.022, 0.024, 0.006, 8), '#7e776c', Forme.place(0, 0.032, 0)]
    ]),
    1,
    0.005
  ),
  jgCai = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.013, 7, 5), '#b8b0a2', Forme.place(0, 0, 0, 1, 0.85, 1.15)]]),
    1,
    0.003
  ),
  jgFmN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 5), '#8d5230', Forme.place(0, -0.012, 0, 1.3, 0.62, 1.1)],
      [Forme.sphere(0.045, 8, 5), '#a3623c', Forme.place(0.03, 0.02, 0.02, 1.1, 0.5, 1)],
      [Forme.sphere(0.014, 6, 4), '#2c1810', Forme.place(0.03, 0.037, 0.03, 1.1, 0.5, 1)],
      [Forme.sphere(0.012, 6, 4), '#2c1810', Forme.place(-0.04, 0.025, 0.035, 1.1, 0.5, 1)]
    ]),
    1,
    0.005
  );
const jgFmi = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0042, 6, 4), '#8a3418', Forme.place(0, 0.005, -0.005, 0.9, 0.8, 1.2)],
      [Forme.sphere(0.0028, 5, 3), '#a8431f', Forme.place(0, 0.0048, 0.001, 0.85, 0.9, 1.3)],
      [Forme.sphere(0.0036, 6, 4), '#8a3418', Forme.place(0, 0.0055, 0.0065, 1.1, 0.9, 0.95)],
      ...Modelage.pattes(3, { z0: 0.003, dz: 0.0022, x: 0.0015, y: 0.0045, X: 0.0105, h: 0.0072, e: 0.55, r: 0.0006, c: '#5a2010' })
    ]),
    JGM.an
  ),
  jgFmF = Forme.enNombre(Forme.assembler([[Forme.sphere(0.01, 6, 3), '#6fcf4a', Forme.place(0, 0.014, 0, 0.16, 0.75, 1)]]), JGM.an);
const jgEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.9 })),
  jgBou = new THREE.Mesh(etGeo(), Forme.matiere(1));
for (const m of [jgEau, jgBou]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
jgEau.renderOrder = 1;

/* ---------- les quatre pattes ---------- */
const jgOr = (x, y, z, r, c, d) =>
    [1, -1].flatMap(k => [
      [Forme.sphere(r, 7, 5), c, Forme.place(k * x, y, z, 1, 1, 0.5)],
      [Forme.sphere(r * 0.62, 6, 4), d, Forme.place(k * x, y, z + r * 0.28, 1, 1, 0.5)]
    ]),
  jgPa = (r, l, c, d, w) => Genoux.articuler(Forme.assembler(Carrures.patteSeule(r, l, c, d, w)), -0.44 * l, { r, l });
const JGO = { j: '#eba43a', v: '#fcebc8', t: '#40260f', c: '#a86f42', d: '#7d4f2c', g: '#b0602c', w: '#5e4a40', x: '#665a50' };
const jgQd = {
  jag: {
    ech: 1.6,
    y: 0.185,
    hy: 0.04,
    hz: 0.17,
    lx: 0.046,
    ly: 0.03,
    lf: 0.095,
    lb: -0.1,
    qy: 0.025,
    qz: -0.15,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.085, 11, 8), JGO.j, Forme.place(0, 0, 0, 0.84, 0.86, 1.72)],
        [Forme.sphere(0.074, 10, 7), JGO.j, Forme.place(0, 0.006, 0.1, 0.92, 0.98, 1)],
        [Forme.sphere(0.07, 9, 7), JGO.v, Forme.place(0, -0.028, 0, 0.8, 0.74, 1.75)],
        [Forme.sphere(0.05, 8, 6), JGO.j, Forme.place(0, 0.028, 0.145, 0.95, 1, 1.1)],
        ...knTa(26, 0, 0.002, 0, 0.0705, 0.0725, 0.142, 0.0165, JGO.t)
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 10, 8), JGO.j, Forme.place(0, 0.01, 0.016, 1.02, 0.92, 1)],
        [Forme.sphere(0.029, 8, 6), JGO.v, Forme.place(0, -0.012, 0.058, 1.1, 0.8, 0.95)],
        [Forme.sphere(0.0095, 6, 4), '#c8566a', Forme.place(0, 0.002, 0.085, 1.2, 0.75, 0.7)],
        [Forme.sphere(0.02, 7, 5), JGO.v, Forme.place(0, -0.03, 0.034, 1.2, 0.6, 1)],
        ...jgOr(0.038, 0.05, 0.004, 0.018, JGO.j, '#40260f'),
        ...Forme.oeil(0.022, 0.021, 0.057, 0.0072, '#ffe08a'),
        ...[
          [0, 0.052, 0.03],
          [0.016, 0.048, 0.034],
          [-0.016, 0.048, 0.034],
          [0.044, 0.012, 0.02],
          [-0.044, 0.012, 0.02],
          [0.04, -0.012, 0.03],
          [-0.04, -0.012, 0.03]
        ].map(([x, y, z]) => [Forme.sphere(0.0065, 5, 4), JGO.t, Forme.place(x, y, z)])
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.15, JGO.j, JGO.v), 4),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.011, 0.015, 0.15, 6), JGO.j, Forme.place(0, -0.012, -0.07, 1, 1, 1, Math.PI / 2 - 0.2)],
        [Forme.cylindre(0.011, 0.011, 0.1, 6), JGO.j, Forme.place(0, -0.018, -0.182, 1, 1, 1, Math.PI / 2 + 0.22)],
        [Forme.sphere(0.0145, 6, 5), JGO.t, Forme.place(0, -0.005, -0.235, 1, 1, 1.5)],
        ...[-0.05, -0.1, -0.16].map(z => [
          Forme.sphere(0.0145, 6, 4),
          JGO.t,
          Forme.place(0, z > -0.14 ? 0.003 + z * 0.22 : -0.022, z, 1, 1, 0.35)
        ])
      ]),
      1
    )
  },
  cap: {
    ech: 1.35,
    y: 0.125,
    hy: 0.038,
    hz: 0.125,
    lx: 0.05,
    ly: 0.045,
    lf: 0.075,
    lb: -0.08,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.095, 10, 8), JGO.c, Forme.place(0, 0, -0.008, 0.86, 0.82, 1.46)],
        [Forme.sphere(0.07, 9, 7), JGO.c, Forme.place(0, 0.02, 0.09, 0.85, 0.9, 0.95)],
        [Forme.sphere(0.07, 8, 6), '#c08a5a', Forme.place(0, -0.03, 0, 0.85, 0.7, 1.6)]
      ]),
      7
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.05, 9, 7), JGO.c, Forme.place(0, 0.014, 0.02, 0.92, 0.95, 1.15)],
        [Forme.sphere(0.042, 9, 6), '#99633a', Forme.place(0, 0.004, 0.078, 0.92, 0.98, 0.95)],
        [Forme.sphere(0.02, 7, 5), '#4a2e1c', Forme.place(0, 0.012, 0.112, 1.25, 0.75, 0.5)],
        [Forme.boite(0.026, 0.003, 0.004), '#4a2e1c', Forme.place(0, -0.012, 0.117)],
        ...jgOr(0.034, 0.058, -0.002, 0.012, JGO.d, '#5a3820'),
        ...Forme.oeil(0.04, 0.036, 0.036, 0.0072)
      ]),
      7
    ),
    P: Forme.enNombreAvecContour(jgPa(0.019, 0.078, JGO.d, '#5a3820'), 28, 0.008)
  },
  ago: {
    ech: 1.6,
    y: 0.09,
    hy: 0.03,
    hz: 0.062,
    lx: 0.024,
    ly: 0.03,
    lf: 0.036,
    lb: -0.034,
    f: 17,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 9, 7), JGO.g, Forme.place(0, 0, -0.006, 0.8, 0.88, 1.3)],
        [Forme.sphere(0.043, 8, 6), '#e07a30', Forme.place(0, 0.008, -0.036, 0.88, 0.92, 0.95)],
        [Forme.sphere(0.03, 7, 5), '#ecc596', Forme.place(0, -0.018, 0.02, 0.85, 0.7, 1.2)]
      ]),
      1,
      0.007
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.029, 8, 6), JGO.g, Forme.place(0, 0.008, 0.008, 0.86, 0.92, 1.2)],
        [Forme.sphere(0.017, 7, 5), '#8a4820', Forme.place(0, -0.001, 0.036, 0.85, 0.85, 1.1)],
        [Forme.sphere(0.0055, 5, 4), '#2a1a12', Forme.place(0, 0.004, 0.054)],
        ...jgOr(0.018, 0.035, -0.006, 0.0115, '#c9774a', '#f0b4a0'),
        ...Forme.oeil(0.0205, 0.016, 0.02, 0.0058)
      ]),
      1,
      0.006
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0085, 0.058, '#7a4022', '#4a2a1a', 1.5), 4, 0.005)
  },
  tap: {
    ech: 1.45,
    y: 0.175,
    hy: 0.045,
    hz: 0.165,
    lx: 0.052,
    ly: 0.04,
    lf: 0.1,
    lb: -0.105,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.108, 10, 8), JGO.w, Forme.place(0, 0, -0.008, 0.85, 0.84, 1.6)],
        [Forme.sphere(0.078, 9, 7), JGO.w, Forme.place(0, 0.025, 0.11, 0.85, 1, 1)],
        [Forme.boite(0.012, 0.03, 0.15), '#3a2c26', Forme.place(0, 0.092, 0.1, 1, 1, 1, 0.12)]
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 9, 7), JGO.w, Forme.place(0, 0.012, 0.02, 0.85, 0.95, 1.25)],
        [Forme.sphere(0.034, 8, 6), '#4e3d35', Forme.place(0, -0.004, 0.078, 0.85, 0.85, 1.2)],
        [Forme.cylindre(0.013, 0.019, 0.056, 7), '#4e3d35', Forme.place(0, -0.024, 0.118, 1, 1, 1, 0.5)],
        [Forme.sphere(0.028, 7, 5), '#8f7c6e', Forme.place(0, -0.028, 0.05, 0.9, 0.6, 1.4)],
        ...jgOr(0.034, 0.066, -0.012, 0.018, JGO.w, '#f4ece0'),
        ...Forme.oeil(0.036, 0.026, 0.054, 0.0072)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.023, 0.135, '#4e3d35', '#2e2420'), 4)
  },
  tab: {
    ech: 1.45,
    y: 0.175,
    hy: 0.045,
    hz: 0.165,
    lx: 0.052,
    ly: 0.04,
    lf: 0.1,
    lb: -0.105,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.108, 10, 8), '#7a5238', Forme.place(0, 0, -0.008, 0.85, 0.84, 1.5)],
        [Forme.sphere(0.078, 9, 7), '#7a5238', Forme.place(0, 0.02, 0.1, 0.85, 0.95, 1)],
        ...[-1, 1].flatMap(k =>
          [0.02, 0.055, -0.02].map((y, i) => [
            Forme.boite(0.004, 0.014, 0.24 - 0.03 * i),
            '#ffe9c4',
            Forme.place(k * [0.0885, 0.073, 0.09][i], y, -0.01, 1, 1, 1, 0, 0, k * [0.25, 0.7, -0.2][i])
          ])
        )
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.056, 9, 7), '#7a5238', Forme.place(0, 0.012, 0.02, 0.9, 0.98, 1.15)],
        [Forme.sphere(0.034, 8, 6), '#6a4630', Forme.place(0, -0.004, 0.072, 0.9, 0.85, 1.1)],
        [Forme.cylindre(0.013, 0.019, 0.045, 7), '#6a4630', Forme.place(0, -0.02, 0.106, 1, 1, 1, 0.5)],
        ...jgOr(0.036, 0.07, -0.012, 0.02, '#7a5238', '#f4ece0'),
        ...Forme.oeil(0.038, 0.026, 0.052, 0.0088)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.023, 0.135, '#6a4630', '#3a2820'), 4)
  },
  tam: {
    ech: 1.2,
    y: 0.16,
    hy: 0.018,
    hz: 0.15,
    lx: 0.044,
    ly: 0.035,
    lf: 0.09,
    lb: -0.09,
    qy: 0.01,
    qz: -0.13,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.085, 10, 8), JGO.x, Forme.place(0, 0, 0, 0.78, 0.92, 1.75)],
        [Forme.sphere(0.074, 9, 6), '#1e1a1a', Forme.place(0, -0.004, 0.075, 0.87, 0.97, 0.62, 0.5)],
        /* l'écharpe blanche épouse le flanc, de la gorge jusqu'au dos */
        ...[1, -1].map(k => [
          new THREE.SphereGeometry(0.0885, 3, 12, (k > 0 ? Math.PI : 0) - 0.13 - k * 0.32, 0.26, 0.3, 1.75).rotateX(-0.75),
          '#f4ecdc',
          Forme.place(0, 0, 0, 0.78, 0.92, 1.75)
        ]),
        [Forme.boite(0.014, 0.03, 0.24), '#3a322e', Forme.place(0, 0.076, -0.03)]
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 8, 6), JGO.x, Forme.place(0, 0.004, 0.004, 0.85, 0.95, 1.2)],
        [Forme.cylindre(0.011, 0.027, 0.15, 8), '#8a7c6e', Forme.place(0, -0.012, 0.1, 1, 1, 1, Math.PI / 2 + 0.1)],
        [Forme.sphere(0.0115, 6, 4), '#2a2220', Forme.place(0, -0.02, 0.176)],
        ...jgOr(0.024, 0.034, -0.014, 0.012, JGO.x, '#3a322e'),
        ...Forme.oeil(0.024, 0.012, 0.035, 0.0052)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.021, 0.024, 0.12, 6), '#d8ccba', Forme.place(0, -0.06, 0)],
        [Forme.sphere(0.026, 6, 4), '#2a2422', Forme.place(0, -0.122, 0.008, 1, 0.55, 1.3)],
        [Forme.cone(0.007, 0.03, 4), '#efe6d2', Forme.place(0, -0.12, 0.042, 1, 1, 1, Math.PI / 2)]
      ]),
      4
    ),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.075, 9, 7), '#4a403a', Forme.place(0, 0, -0.13, 0.42, 1.05, 2)],
        [Forme.sphere(0.06, 8, 6), '#5c5048', Forme.place(0, -0.02, -0.19, 0.55, 1.15, 1.5)],
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.cone(0.011, 0.1, 4),
          i % 2 ? '#6e6156' : '#3a322e',
          Forme.place(((i % 3) - 1) * 0.015, -0.075, -0.05 - 0.025 * i, 1, 1, 0.5, 0.3)
        ])
      ]),
      1
    )
  }
};
const jgTaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 8, 6), '#7a6c60', Forme.place(0, 0.02, 0, 0.8, 0.8, 1.7)],
      [Forme.cylindre(0.005, 0.012, 0.055, 6), '#968878', Forme.place(0, 0.016, 0.07, 1, 1, 1, Math.PI / 2 + 0.2)],
      [Forme.sphere(0.026, 7, 5), '#584c44', Forme.place(0, 0.014, -0.065, 0.5, 0.8, 1.7)],
      ...Forme.oeil(0.012, 0.03, 0.048, 0.003)
    ]),
    1,
    0.004
  ),
  jgPoi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 7, 5), '#f4a24a', Forme.place(0, 0, 0, 0.5, 0.9, 1.7)],
      [Forme.cone(0.014, 0.02, 4), '#e8702e', Forme.place(0, 0, -0.036, 0.4, 1, 1, Math.PI / 2)]
    ]),
    1,
    0.003
  );
/* dessine une bête à quatre pattes : co = couchée, hd = tête, br = pattes ballantes */
function jgQF(S, m, rdt, now, o = {}) {
  const L = [S.C, S.H, S.P, S.Q],
    c = L.map(x => (x ? x.count : 0));
  jgQF0(S, m, rdt, now, o);
  const t = m.te || WHITE;
  L.forEach((x, j) => {
    if (x) for (let k = c[j]; k < x.count; k++) x.setColorAt(k, t);
  });
}
function jgQF0(S, m, rdt, now, o = {}) {
  if (!S.vu) Genoux.connaitre(S);
  if (m.cax) o = m.orienterLeCorps(o);
  else if (m.vag > 0.1 && !o.co && (o.hd ?? 0.1) < 0.5) o = Object.assign({}, o, { hd: (o.hd ?? 0.1) + 0.16 * m.vag });
  /* ech : la taille de l'espèce, pour que chacune suive la même loi */
  const sc = m.sc * (S.ech || 1),
    k5 = Math.min(1, rdt * 5),
    ga = o.ga ? 1 : 0,
    co = (m.co = (m.co || 0) + ((o.co ? 1 : 0) - (m.co || 0)) * Math.min(1, rdt * 2.5)),
    ta = (m.ta = (m.ta || 0) + ((o.ta ? 1 : 0) - (m.ta || 0)) * k5),
    up = (m.up = (m.up || 0) + ((o.up || 0) - (m.up || 0)) * k5);
  m.g = (m.g || 0) + ((m.moving ? 1 : 0) - (m.g || 0)) * Math.min(1, rdt * 7);
  m.pas += m.poserLesPattes(Math.max(0.02, S.y - S.ly) * sc, rdt, 0.22, 0.85);
  if (m.vi > 0.5) regards.poserEn(m.vp, 0.7, m);
  let vo = null;
  if (m.h && positionDeVue.d < 21 && !m.cax) {
    const r = m.rv || (m.rv = { ph: m.ph });
    if (!o.co || !Horloge.faitNuit(m.vp)) {
      if (m.g < 0.4) vo = regards.voit(m, r, m.vp, m.h);
      else {
        const tv = rgaTour(r, m.vp, m.h, rdt);
        if (Math.abs(tv) > 0.03) vo = tv + (o.ny ?? 0);
      }
    }
  }
  m.hd = (m.hd || 0) + ((vo !== null && m.g < 0.4 && (o.hd ?? 0.1) > 0.35 ? 0.02 : (o.hd ?? 0.1)) - (m.hd || 0)) * k5;
  m.ny = (m.ny || 0) + ((vo ?? o.ny ?? (m.moving ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.4 + m.ph) * 2.3))) - (m.ny || 0)) * k5;
  const paît =
    m.g < 0.3 && !m.cax && positionDeVue.d < 19 && ((o.hd ?? 0) > 0.6 || co > 0.8) && S !== jgQd.jag
      ? mangerPourDeVrai.paturer(m, rdt, co > 0.8)
      : null;
  const u = Math.sin(m.pas),
    y = S.y * (1 - 0.58 * co * (o.br ? 0 : 1) - 0.3 * ta);
  Dessin.repereEn(
    m.vp,
    Dessin.tourDeFace(m.vp, m.h),
    Planete.rayonDuSol(m.vp) + (o.dy || 0) + (ga ? 0.05 : 0.01) * Math.abs(Math.sin(m.pas * (ga ? 0.5 : 1))) * m.g * sc,
    sc,
    ga ? 0.13 * Math.sin(m.pas) * m.g : 0,
    0.03 * u * m.g,
    0,
    1 + 0.012 * Math.sin(now * 1.7 + m.ph)
  );
  _jB.copy(_zM);
  Dessin.attacher((m.MB = m.MB || new THREE.Matrix4()), _jB, 0, y + 0.06 * up, -0.06 * up, -up, 0, 0);
  Dessin.ajouter(S.C, m.MB);
  Dessin.attacher(
    (m.MH = m.MH || new THREE.Matrix4()),
    m.MB,
    0,
    S.hy,
    S.hz,
    m.hd + up * 0.7 + (paît ? paît[0] : 0),
    m.ny + (paît ? paît[1] : 0),
    0
  );
  Dessin.ajouter(S.H, m.MH);
  for (const [x, z, f] of [
    [1, 1, 0],
    [-1, 1, Math.PI],
    [1, -1, ga ? 2.6 : Math.PI],
    [-1, -1, ga ? 2.6 + Math.PI : 0]
  ]) {
    const a = m.am * m.g * pasW(m.pas + (ga ? f * 0.25 + (z < 0 ? 2.2 : 0) : f));
    const pli =
      Genoux.pli(m.pas + (ga ? f * 0.25 + (z < 0 ? 2.2 : 0) : f), m.am * m.g * (ga ? 1.5 : 1)) +
      (o.br ? 0.25 : 2.6) * co +
      (z > 0 ? 0.9 * up : 0) +
      0.5 * ta;
    if (z > 0) {
      Dessin.attacher(
        _jC,
        m.MB,
        x * S.lx,
        -S.ly,
        S.lf,
        a + (co > 0.02 ? (o.br ? 0.1 * x : -1.35) * co : 0) + up * 0.35 + (o.gr ? 0.5 * Math.sin(now * 13 + x) - 0.8 : 0) - 0.5 * ta,
        0,
        o.br ? x * 0.35 * co : 0
      );
    } else
      Dessin.attacher(
        _jC,
        _jB,
        x * S.lx,
        y - S.ly,
        S.lb,
        a + (co > 0.02 ? (o.br ? 0.1 * x : -1.2) * co : 0) + 0.5 * ta,
        0,
        o.br ? x * 0.35 * co : 0
      );
    Genoux.plier(_jC, S.P, pli);
    Dessin.ajouter(S.P, _jC);
  }
  if (S.Q) {
    Dessin.attacher(_jC, m.MB, 0, S.qy, S.qz, o.qx ?? 0.1 + 0.1 * Math.sin(now * 1.3 + m.ph), o.qy ?? 0.35 * Math.sin(now * 1.6 + m.ph), 0);
    Dessin.ajouter(S.Q, _jC);
  }
}

/* ---------- le caïman, le paresseux, les singes ---------- */
const jgCmC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.07, 10, 7), '#5f7d48', Forme.place(0, 0.035, 0, 1, 0.52, 2.1)],
      [Forme.sphere(0.06, 9, 6), '#e6dfae', Forme.place(0, 0.022, 0.0, 0.95, 0.4, 2.1)],
      ...Array.from({ length: 14 }, (_, i) => [
        Forme.cone(0.011, 0.024, 4),
        i % 2 ? '#48633a' : '#3f5732',
        Forme.place((i % 2 ? 1 : -1) * 0.02, 0.071 - 0.00002 * i, 0.11 - 0.017 * i, 1, 1, 1.3)
      ]),
      ...[
        [1, 0.085],
        [-1, 0.085],
        [1, -0.085],
        [-1, -0.085]
      ].flatMap(([k, z]) => [
        [Forme.cylindre(0.012, 0.015, 0.06, 5), '#546f40', Forme.place(k * 0.075, 0.022, z, 1, 1, 1, 0, 0, k * 1.05)],
        [Forme.sphere(0.017, 6, 4), '#48633a', Forme.place(k * 0.1, 0.008, z + 0.008, 1, 0.45, 1.4)]
      ])
    ]),
    1,
    0.008
  ),
  jgCmH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 6), '#5f7d48', Forme.place(0, 0.012, 0.02, 1, 0.55, 1.2)],
      [Forme.sphere(0.034, 9, 5), '#6a8a50', Forme.place(0, 0.008, 0.095, 0.85, 0.35, 2)],
      [Forme.sphere(0.012, 6, 4), '#48633a', Forme.place(0, 0.018, 0.155, 1.3, 0.7, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0145, 7, 5), '#6f9052', Forme.place(k * 0.024, 0.035, 0.03)],
        ...[0, 1, 2, 3].map(i => [
          Forme.cone(0.003, 0.012, 4),
          '#ffffff',
          Forme.place(k * (0.027 - 0.003 * i), -0.003, 0.07 + 0.022 * i, 1, 1, 1, Math.PI)
        ])
      ]),
      ...Forme.oeil(0.029, 0.039, 0.038, 0.0065, '#ffd84a')
    ]),
    1,
    0.007
  ),
  jgCmJ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 9, 5), '#e6dfae', Forme.place(0, 0, 0.08, 0.82, 0.22, 2.1)],
      [Forme.sphere(0.028, 8, 4), '#f29a9a', Forme.place(0, 0.006, 0.07, 0.75, 0.12, 2)]
    ]),
    1,
    0.005
  ),
  jgCmQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.045, 0.26, 7), '#5f7d48', Forme.place(0, 0, -0.12, 0.95, 1, 0.7, -Math.PI / 2)],
      ...[0, 1, 2, 3, 4].map(i => [Forme.cone(0.009, 0.026 - 0.003 * i, 4), '#3f5732', Forme.place(0, 0.03 - 0.005 * i, -0.04 - 0.035 * i)])
    ]),
    1,
    0.006
  );
const jgPrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.066, 10, 8), '#b39c78', Forme.place(0, -0.115, 0, 0.86, 0.84, 1.35)],
      [Forme.sphere(0.05, 8, 6), '#c9b592', Forme.place(0, -0.093, 0.01, 0.85, 0.7, 1.25)],
      [Forme.sphere(0.04, 7, 5), '#8fa568', Forme.place(0, -0.15, -0.02, 1.1, 0.5, 1.5)],
      ...[
        [1, 0.075],
        [-1, 0.075],
        [1, -0.07],
        [-1, -0.07]
      ].flatMap(([k, z]) => [
        [Forme.cylindre(0.0135, 0.018, 0.1, 6), '#a58e6a', Forme.place(k * 0.026, -0.052, z * 1.05, 1, 1, 1, 0, 0, k * 0.3)],
        ...[-1, 0, 1].map(j => [
          Forme.cylindre(0.0025, 0.0035, 0.03, 4),
          '#f0e6cc',
          Forme.place(k * 0.01, 0.004, z * 1.05 + j * 0.008, 1, 1, 1, 0, 0, k * 0.7)
        ])
      ])
    ]),
    1,
    0.007
  ),
  jgPrH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.044, 9, 7), '#b39c78', Forme.place(0, 0, 0, 1, 0.92, 0.95)],
      [Forme.sphere(0.035, 9, 7), '#f1e4c6', Forme.place(0, -0.002, 0.018, 0.98, 0.88, 0.8)],
      ...[1, -1].map(k => [Forme.sphere(0.0135, 7, 5), '#6e553c', Forme.place(k * 0.019, 0.004, 0.037, 1.45, 0.7, 0.55, 0, 0, -k * 0.35)]),
      [Forme.sphere(0.0085, 6, 4), '#2e221c', Forme.place(0, -0.005, 0.048, 1.2, 0.8, 0.7)],
      ...Forme.oeil(0.0165, 0.005, 0.0435, 0.005),
      ...[-2, -1, 0, 1, 2].map(i => [Forme.sphere(0.0025, 4, 3), '#6e553c', Forme.place(i * 0.005, -0.0185 + Math.abs(i) * 0.0022, 0.0445)])
    ]),
    1,
    0.006
  );
const jgSaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), '#7a5434', Forme.place(0, 0.05, -0.004, 0.85, 1.2, 0.85)],
      [Forme.sphere(0.036, 8, 6), '#ead0a2', Forme.place(0, 0.073, 0.006, 0.95, 0.7, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.021, 7, 5), '#6a462a', Forme.place(k * 0.028, 0.022, 0.018, 0.85, 0.85, 1.5)],
        [Forme.sphere(0.0125, 6, 4), '#3a2618', Forme.place(k * 0.03, 0.009, 0.046, 0.9, 0.55, 1.6)]
      ])
    ]),
    JGM.sa,
    0.005
  ),
  jgSaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.033, 9, 7), '#ead0a2', Forme.place(0, 0.006, 0, 1, 1, 0.95)],
      [Forme.sphere(0.031, 8, 6), '#3a2618', Forme.place(0, 0.018, -0.007, 1.02, 0.82, 0.95)],
      [Forme.sphere(0.021, 8, 6), '#f6dcb8', Forme.place(0, -0.001, 0.019, 1, 0.95, 0.7)],
      [Forme.sphere(0.012, 7, 5), '#dcb088', Forme.place(0, -0.01, 0.028, 1.1, 0.75, 0.8)],
      ...[1, -1].map(k => [Forme.sphere(0.0105, 6, 5), '#dcb088', Forme.place(k * 0.033, 0.004, 0, 0.5, 1, 0.9)]),
      ...Forme.oeil(0.0115, 0.006, 0.031, 0.0055)
    ]),
    JGM.sa,
    0.005
  ),
  jgSaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.0105, 0.062, 5), '#6a462a', Forme.place(0, -0.03, 0)],
      [Forme.sphere(0.011, 6, 4), '#3a2618', Forme.place(0, -0.063, 0.002)]
    ]),
    JGM.sa * 2,
    0.004
  ),
  jgSaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.012, -0.079), 0.009, 0.0075, '#6a462a'),
      Forme.branche(Forme.point(0, 0.01, -0.077), Forme.point(0, 0.064, -0.09), 0.0075, 0.0065, '#543620'),
      Forme.branche(Forme.point(0, 0.062, -0.091), Forme.point(0, 0.07, -0.058), 0.0065, 0.005, '#3a2618')
    ]),
    JGM.sa,
    0.004
  );

/* ---------- les oiseaux, les grenouilles, les papillons ---------- */
const jgToC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 9, 7), '#1c1a20', Forme.place(0, 0.042, -0.004, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.024, 8, 6), '#ffffff', Forme.place(0, 0.06, 0.018, 0.92, 1, 0.8)],
      [Forme.boite(0.02, 0.005, 0.056), '#1c1a20', Forme.place(0, 0.028, -0.062, 1, 1, 1, 0.5)],
      [Forme.sphere(0.012, 6, 4), '#e8382e', Forme.place(0, 0.028, -0.03)]
    ]),
    2,
    0.005
  ),
  jgToT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.025, 9, 7), '#1c1a20', Forme.place(0, 0.004, 0, 0.95, 0.95, 1.05)],
      [Forme.sphere(0.019, 8, 6), '#ffffff', Forme.place(0, -0.01, 0.009, 1, 0.85, 0.9)],
      [Forme.sphere(0.021, 9, 6), '#ff9a24', Forme.place(0, 0.006, 0.048, 0.62, 0.82, 1.75)],
      [Forme.sphere(0.017, 8, 5), '#ffd23e', Forme.place(0, 0.0125, 0.046, 0.62, 0.7, 1.8)],
      [Forme.sphere(0.0105, 6, 5), '#17110d', Forme.place(0, -0.001, 0.082, 0.7, 0.95, 0.85)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0088, 6, 5), '#3f9ae8', Forme.place(k * 0.0175, 0.008, 0.009, 0.6, 1, 1)],
        [Forme.sphere(0.0052, 5, 4), '#17110d', Forme.place(k * 0.021, 0.008, 0.0105)]
      ])
    ]),
    2,
    0.005
  );
const jgArg0 = (a, b, c, f) =>
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), a, Forme.place(0, 0.04, 0, 0.85, 1, 1.25)],
      [Forme.sphere(0.023, 8, 6), a, Forme.place(0, 0.074, 0.016)],
      [Forme.sphere(0.0165, 7, 5), f, Forme.place(0, 0.07, 0.026, 0.95, 0.85, 0.8)],
      [Forme.cone(0.0105, 0.026, 6), '#2a2224', Forme.place(0, 0.067, 0.045, 1, 1, 0.8, Math.PI / 2 + 0.75)],
      [Forme.cone(0.012, 0.11, 5), a, Forme.place(0, 0.012, -0.075, 1, 1, 0.4, -Math.PI / 2 - 0.4)],
      [Forme.cone(0.009, 0.09, 5), c, Forme.place(0, 0.02, -0.068, 1, 1, 0.4, -Math.PI / 2 - 0.4)],
      [Forme.sphere(0.022, 7, 5), b, Forme.place(0, 0.046, -0.012, 1.05, 0.7, 1.15)],
      ...Forme.oeil(0.0165, 0.078, 0.024, 0.0035)
    ]),
  jgArR = Forme.enNombreAvecContour(jgArg0('#e8312a', '#ffc83a', '#2f6fe0', '#fff0ea'), 3, 0.005),
  jgArB = Forme.enNombreAvecContour(jgArg0('#2f8fe8', '#ffc83a', '#1f5fc4', '#ffffff'), 3, 0.005);
const jgTyr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 8, 6), '#ffd83e', Forme.place(0, 0.022, 0, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.0165, 7, 5), '#7a6a3a', Forme.place(0, 0.029, -0.007, 0.9, 0.75, 1.2)],
      [Forme.sphere(0.0135, 7, 5), '#ffffff', Forme.place(0, 0.043, 0.014)],
      [Forme.sphere(0.0125, 7, 5), '#2a2a2e', Forme.place(0, 0.047, 0.012, 1.05, 0.5, 1.05)],
      [Forme.cone(0.0045, 0.016, 5), '#2a2a2e', Forme.place(0, 0.042, 0.031, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.012, 0.003, 0.03), '#7a6a3a', Forme.place(0, 0.02, -0.033, 1, 1, 1, 0.3)],
      ...Forme.oeil(0.0105, 0.043, 0.02, 0.0024)
    ]),
    1,
    0.003
  ),
  jgJac = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 8, 6), '#a34a2a', Forme.place(0, 0.062, -0.004, 0.82, 0.85, 1.35)],
      [Forme.sphere(0.013, 7, 5), '#1c1a1e', Forme.place(0, 0.086, 0.02, 0.9, 1.5, 0.9)],
      [Forme.cone(0.0052, 0.025, 5), '#ffd23e', Forme.place(0, 0.096, 0.042, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0062, 5, 4), '#e8382e', Forme.place(0, 0.101, 0.032)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.0024, 0.0024, 0.05, 4), '#8a9a7a', Forme.place(k * 0.009, 0.026, -0.004)],
        [Forme.boite(0.003, 0.002, 0.046), '#8a9a7a', Forme.place(k * 0.009, 0.002, 0.004)],
        [Forme.boite(0.036, 0.002, 0.003), '#8a9a7a', Forme.place(k * 0.012, 0.002, 0.004)]
      ]),
      ...Forme.oeil(0.0095, 0.096, 0.027, 0.0024)
    ]),
    1,
    0.003
  );
const jgCoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0125, 8, 6), '#28b070', Forme.place(0, 0, -0.002, 0.85, 0.9, 1.4)],
      [Forme.sphere(0.0105, 7, 5), '#28b070', Forme.place(0, 0.013, 0.011)],
      [Forme.sphere(0.0085, 7, 5), '#ff3f7a', Forme.place(0, 0.0055, 0.0125)],
      [Forme.cone(0.0022, 0.036, 4), '#1c1a1e', Forme.place(0, 0.0125, 0.034, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.006, 0.026, 4), '#2464a8', Forme.place(0, -0.005, -0.024, 1.3, 1, 0.4, -Math.PI / 2 - 0.3)],
      ...Forme.oeil(0.0085, 0.015, 0.0165, 0.002)
    ]),
    2,
    0.002
  ),
  jgCoA = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.013, 6, 3), '#d6fff0', Forme.place(0.014, 0, 0, 1.2, 0.1, 0.45)]]),
    4,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false })
  );
const jgDeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 6), '#ffffff', Forme.place(0, 0.011, 0, 0.9, 0.72, 1.25)],
      [Forme.sphere(0.0092, 7, 5), '#ffffff', Forme.place(0, 0.0145, 0.012, 1, 0.8, 0.9)],
      ...[
        [0.004, 0.0195, 0],
        [-0.005, 0.0185, -0.005],
        [0, 0.0185, -0.01],
        [0.0065, 0.0165, -0.007],
        [-0.007, 0.016, 0.003],
        [0.003, 0.0205, 0.011]
      ].map(([x, y, z]) => [Forme.sphere(0.0026, 5, 3), '#101018', Forme.place(x, y, z)]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0065, 5, 4), '#2a2a4a', Forme.place(k * 0.0105, 0.0055, -0.006, 0.7, 0.7, 1.6, 0, k * 0.4)],
        [Forme.cylindre(0.0022, 0.0022, 0.013, 4), '#2a2a4a', Forme.place(k * 0.009, 0.005, 0.01, 1, 1, 1, 0, 0, k * 0.5)],
        [Forme.sphere(0.0034, 5, 4), '#101018', Forme.place(k * 0.0062, 0.0205, 0.0145)]
      ])
    ]),
    3,
    0.002
  ),
  jgTet = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0052, 6, 4), '#2a2420', Forme.place(0, 0.023, -0.003, 1, 0.7, 1)],
      [Forme.cone(0.0028, 0.012, 4), '#2a2420', Forme.place(0, 0.022, -0.012, 1, 1, 0.5, -Math.PI / 2)]
    ]),
    2
  );
const jgAi = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.046, 0.004, 0.034), '#ffffff', Forme.place(k * 0.022, 0, -0.004)],
        [Forme.boite(0.034, 0.004, 0.028), '#d3dae4', Forme.place(k * 0.061, 0, -0.008)]
      ]),
      10,
      0.003
    )
  ),
  jgPaA = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.018, 7, 4), '#ffffff', Forme.place(k * 0.016, 0, 0.006, 1, 0.06, 0.85)],
        [Forme.sphere(0.013, 6, 4), '#d8d8e8', Forme.place(k * 0.012, 0, -0.011, 1, 0.06, 0.9)],
        [Forme.sphere(0.0052, 5, 3), '#1c1a24', Forme.place(k * 0.03, 0.0006, 0.012, 0.8, 0.1, 1.4)]
      ]),
      JGM.mo + 4
    )
  );
const jgAll = [
  jgArT,
  jgArC,
  jgFou,
  jgHeP,
  jgNen,
  jgNeF,
  jgBro,
  jgArg,
  jgPous,
  jgBog,
  jgFru,
  jgEnc,
  jgCai,
  jgFmN,
  jgFmi,
  jgFmF,
  jgTaB,
  jgPoi,
  ...Object.values(jgQd).flatMap(S => [S.C, S.H, S.P, ...(S.Q ? [S.Q] : [])]),
  jgCmC,
  jgCmH,
  jgCmJ,
  jgCmQ,
  jgPrC,
  jgPrH,
  jgSaC,
  jgSaH,
  jgSaB,
  jgSaQ,
  jgToC,
  jgToT,
  jgArR,
  jgArB,
  jgTyr,
  jgJac,
  jgCoC,
  jgCoA,
  jgDeC,
  jgTet,
  ...jgAi,
  ...jgPaA
];

/* ---------- la place de chacun ---------- */
const jgPt = (E, x, z) =>
    new V3()
      .copy(E.p)
      .addScaledVector(_j3.crossVectors(E.p, E.h), (x * E.s) / R)
      .addScaledVector(E.h, (z * E.s) / R)
      .normalize(),
  jgAx = (E, k = 1) => new V3().crossVectors(E.p, E.h).multiplyScalar(k).normalize(),
  jgCime = (E, i) => {
    const c = JGK[i % 5];
    return [jgPt(E, c[0], c[1]), (jgCiT(c) - 0.012) * E.s];
  },
  jgLig = (a, b) => {
    for (let i = 1; i < 12; i++)
      if (
        !convientALaJungle(
          _j3
            .copy(a)
            .lerp(b, i / 12)
            .normalize()
        )
      )
        return false;
    return true;
  };
function remiseAZeroDeLaJungle() {
  const t0 = !!JGT;
  Object.assign(jungle, JGV());
  JGT = null;
  for (const m of jgAll) m.count = 0;
  jgEau.visible = jgBou.visible = false;
  if (!petitsMondesDeNuit.on && !cercleDeVie.on) {
    if (t0) refresh();
    return;
  }
  const loin = q =>
      (savane.c ? Math.min(1, Sphere.distance(q, savane.c) / 0.5) : 1) *
      (bushAustralien.c ? Math.min(1, Sphere.distance(q, bushAustralien.c) / 0.52) : 1) *
      (biomes.des ? clamp((Sphere.distance(q, biomes.des.p) - biomes.des.r) / 0.14, 0, 1) : 1) *
      (grandEte.c ? Math.min(1, Sphere.distance(q, grandEte.c) / 0.3) : 1) *
      (grandPrintemps.L && grandPrintemps.L.c ? Math.min(1, Sphere.distance(q, grandPrintemps.L.c) / 0.36) : 1),
    base = q =>
      estAuSecLoinDesCotes(q) &&
      !Planete.estDesert(q) &&
      !Planete.estPolaire(q) &&
      Planete.altitude(q) > 0.012 &&
      Planete.altitude(q) < 0.11 &&
      Math.abs(q.y) < 0.74 &&
      !(bushAustralien.c && Sphere.distance(q, bushAustralien.c) < 0.3);
  let c = null,
    bs = 5;
  for (let i = 0; i < 240; i++) {
    const q = Sphere.chercherLieu(base, 20);
    if (!q) continue;
    let n = 0,
      lo = 9,
      hi = -9;
    for (let k = 0; k < 30; k++) {
      const x = Sphere.decaler(q, [0.055, 0.1, 0.15, 0.2, 0.04][k % 5], ((k * TAU) / 30) * 1.1, _j1),
        h = Planete.altitude(x);
      if (base(x)) n += 1;
      if (k % 5 === 4 || k % 5 === 0) {
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
      }
    }
    n -= (hi - lo) * 260;
    for (const t of arbres)
      if (!t.dead) {
        const a = Sphere.distance(t.p, q);
        if (a < 0.062) n -= 8;
        else if (a < 0.2) n -= 0.22;
      }
    for (const r of rochers) if (!r.dead && Sphere.distance(r.p, q) < 0.06) n -= 5;
    n -= 22 * (1 - loin(q)) + 5 * Math.abs(q.y);
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) {
    if (t0) refresh();
    return;
  }
  jungle.c = jungle.B = c.clone();
  const pris = [[c, 0.064]],
    lib = (q, a) =>
      convientALaJungle(q) &&
      !Planete.estDesert(q) &&
      pris.every(([p, r]) => Sphere.distance(p, q) > r + a) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.03 + a * 0.4) &&
      !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03 + a * 0.4),
    met = (r, a, n = 140, m = 0) => {
      const q = Sphere.autourDe(c, r, q => Sphere.distance(q, c) > m && lib(q, a), n);
      if (q) pris.push([q, a]);
      return q;
    };
  for (let i = 0; i < 6; i++) {
    const q = met(i < 2 ? 0.125 : 0.215, 0.038);
    if (q) jungle.E.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.94, 1.14), ph: rnd(0, 9), i });
  }
  if (jungle.E.length < 3) {
    Object.assign(jungle, JGV());
    if (t0) refresh();
    return;
  }
  const ar = met(0.2, 0.036, 200, 0.1);
  if (ar)
    jungle.A = {
      p: ar,
      h: _j1
        .copy(c)
        .sub(ar)
        .addScaledVector(ar, -ar.dot(_j1.copy(c).sub(ar)))
        .normalize()
        .clone()
    };
  const nf = met(0.19, 0.024),
    en = met(0.17, 0.014),
    br = met(0.13, 0.012),
    ta = met(0.2, 0.03);
  if (en) jungle.en = { p: en, h: Sphere.capAuHasard(en) };
  if (br) jungle.br = { p: br, h: Sphere.capAuHasard(br), n: 0 };
  for (let i = 0; i < JGM.he; i++) {
    const q = met(0.17, 0.009);
    if (q) jungle.H.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(1.05, 1.4), ph: rnd(0, 9) });
  }
  for (let i = 0; i < JGM.fo; i++) {
    const q = Sphere.autourDe(c, 0.235, q => lib(q, 0.004), 24);
    if (q) jungle.F.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.5), ph: rnd(0, 9) });
  }
  JGT = { p: c, r: 0.235 };
  refresh();
  jungle.mare();
  jungle.on = 1;
  const pl = (r, m = 0.055) =>
    Sphere.autourDe(
      c,
      r,
      q => convientALaJungle(q) && Sphere.distance(q, c) > m && !jungle.E.some(E => Sphere.distance(E.p, q) < 0.012),
      60
    ) || Sphere.decaler(c, 0.062, rnd(0, 6), new V3());
  if (nf) {
    const V = jungle.E.filter(E => jgLig(nf, E.p)).sort((a, b) => Sphere.distance(a.p, nf) - Sphere.distance(b.p, nf));
    jungle.N = {
      p: nf,
      h: Sphere.capAuHasard(nf),
      E: V[0] || null,
      k: 1,
      pa: 0,
      A: Array.from({ length: V[0] ? JGM.an : 0 }, (_, i) => ({ u: (i / JGM.an) * 2, v: rnd(0.9, 1.1), d: rnd(-1, 1), ph: rnd(0, 9) }))
    };
  }
  const a0 = rnd(0, TAU);
  jungle.a0 = a0;
  for (let i = 0; i < 7; i++)
    jungle.L.push({
      p: Sphere.decaler(c, JGE * [0.42, 0.72, 0.7, 0.74, 0.46, 0.74, 0.16][i], a0 + [0.2, -0.2, 0.42, 1.02, 0.95, 1.6, 0.7][i], new V3()),
      s: [1, 0.82, 0.95, 0.8, 0.78, 0.86, 0.7][i],
      ph: rnd(0, 9)
    });
  const k0 = pl(0.12),
    M0 = [];
  for (let i = 0; i < JGM.ca; i++)
    M0.push(
      Animal.naitre(
        Sphere.placeLibre(
          k0,
          0.05,
          convientALaJungle,
          M0.map(m => m.p),
          0.017
        ) || k0,
        { i, petit: i > JGM.ca - 3, sc: i > JGM.ca - 3 ? 0.52 : [1.22, 1.12, 1.08, 1.15][i % 4], eau: 0 },
        Capybara
      )
    );
  jungle.C = { M: M0, st: 'broute', t: rnd(10, 16), n: 0, cd: 0 };
  jungle.oi = { ...nouvelOiseau(M0[0].p), st: 'dos', t: 9, y: 0.2 };
  const Ej = jungle.E[1];
  jungle.J = Animal.naitre(
    jgPt(Ej, 0.3, 0),
    { E: Ej, sc: 0.95, st: 'arbre', t: rnd(10, 18), y: 0.672 * Ej.s, h: jgAx(Ej), u: 1, T: 1, n: 0 },
    Jaguar
  );
  jungle.J.head = jungle.J.h;
  jungle.X = Animal.naitre(pl(0.18), { sc: 1.2, st: 'marche', t: 4, cd: 0, n: 0 }, Tamanoir);
  if (ta)
    jungle.W = {
      M: Animal.naitre(ta, { sc: 1.25, nid: ta, eau: 0 }, Tapir),
      B: Animal.naitre(Sphere.decaler(ta, 0.02, 1, new V3()), { sc: 0.62, eau: 0 }, Tapir),
      st: 'dort',
      t: 5,
      n: 0
    };
  const Ea = jungle.E[0];
  jungle.G = Animal.naitre(
    Sphere.autourDe(Ea.p, 0.06, convientALaJungle, 40) || pl(0.15),
    { sc: 1.25, st: 'cherche', t: 3, g2: 0 },
    Agouti
  );
  jungle.Z = { E: jungle.E[2], x: 0.32, st: 'dort', t: rnd(8, 14), n: 0, y: 0, vp: null, vh: new V3(), pi: 0, hd: 0, ny: 0, ph: rnd(0, 9) };
  const Es = jungle.E[jungle.E.length - 1];
  jungle.S = {
    E: Es,
    st: 'perche',
    t: rnd(8, 14),
    n: 0,
    al: 0,
    M: Array.from({ length: JGM.sa }, (_, i) => ({ i, sc: i === JGM.sa - 1 ? 0.8 : 1.15, ...nouvelOiseau(c), ta: 0 }))
  };
  for (const o of jungle.S.M) {
    const [q, y] = jgCime(Es, o.i);
    o.p.copy(q);
    o.y = y;
  }
  jungle.T = { E: Ea, st: 'perche', t: rnd(7, 12), n: 0, B: [0, 1].map(i => ({ i, ...nouvelOiseau(Ea.p), la: 0, hd: 0, ny: 0 })) };
  for (const o of jungle.T.B) {
    const [q, y] = jgCime(Ea, o.i + 1);
    o.p.copy(q);
    o.y = y;
  }
  jungle.R = {
    E: jungle.E[Math.min(3, jungle.E.length - 1)],
    st: 'perche',
    t: rnd(12, 20),
    n: 0,
    O: Array.from({ length: JGM.ar }, (_, i) => ({ i, ...nouvelOiseau(c) }))
  };
  for (const o of jungle.R.O) {
    const [q, y] = jgCime(jungle.R.E, o.i);
    o.p.copy(Sphere.decaler(q, o.i > 4 ? 0.006 : 0, o.i, new V3()));
    o.y = y;
  }
  if (jungle.H.length > 1) jungle.K = [0, 1].map(i => ({ i, ...nouvelOiseau(jungle.H[i].p, 0.3), f: jungle.H[i], st: 'vol', t: i, n: 0 }));
  jungle.D = [0, 1, 2].map(i =>
    Animal.naitre(
      Sphere.autourDe(br || c, 0.035, convientALaJungle, 40) || pl(0.1),
      { i, sc: 1.35, st: 'pose', t: rnd(1, 4), te: 0, u: 1, n: 0 },
      Dendrobate
    )
  );
  jungle.U = new Caiman({
    p: Sphere.decaler(c, JGE * 0.5, a0 + 3.6, new V3()),
    vp: c.clone(),
    h: Sphere.capAuHasard(c),
    st: 'flotte',
    t: rnd(6, 12),
    a: a0 + 3.6,
    go: 0,
    pas: 0,
    la: 0,
    y: 0,
    ph: 1
  });
  jungle.I = { ...nouvelOiseau(jungle.L[0].p), l: 0, t: 3, n: 0 };
  jungle.V = Array.from({ length: JGM.mo }, (_, i) => ({
    i,
    p: pl(0.15).clone(),
    h: Sphere.capAuHasard(c),
    y: rnd(0.3, 0.8),
    ph: rnd(0, 9),
    t: 0
  }));
}

/* ---------- les capybaras : l'amitié avec tout le monde ---------- */

/* ---------- le jaguar ---------- */

/* ---------- le tamanoir, le tapir, l'agouti ---------- */

/* ---------- les sapajous ---------- */

/* ---------- le paresseux ---------- */

/* ---------- le caïman, et ses papillons ---------- */

/* ---------- les oiseaux ---------- */

/* ---------- la boucle ---------- */
function vieDeLaJungle(dt) {
  if (!jungle.on || relief.play) return;
  jungle.vivreCapybaras(dt);
  jungle.vivreCherTaxi(dt);
  jungle.vivreJaguar(dt);
  jungle.vivreTamarins(dt);
  jungle.tapir(dt);
  jungle.vivreAgoutis(dt);
  jungle.vivreChute(dt);
  jungle.vivreSinges(dt);
  jungle.vivreParesseux(dt);
  jungle.vivreCaimans(dt);
  jungle.vivreToucans(dt);
  jungle.vivreAras(dt);
  jungle.vivreColibris(dt);
  jungle.vivrePetits(dt);
  jungle.fourmilier(dt);
  if ((jungle.vt -= dt) <= 0) {
    jungle.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('jaguar', jungle.J.p, 0.12);
      v('capybara', jungle.C.M[0].p, 0.13);
      v('caiman', jungle.U.p, 0.09);
      v('paresseux', jungle.Z.E.p, 0.08);
      v('sapajou', jungle.S.M[0].p, 0.09);
      if (jungle.G) v('agouti', jungle.G.p, 0.08);
      v('toucan', jungle.T.B[0].p, 0.08);
      v('aras', jungle.R.O[0].p, 0.1);
      if (jungle.K[0]) v('colibri', jungle.K[0].p, 0.06);
      if (jungle.W && Horloge.soleil(jungle.c) < 0.2) v('tapir', jungle.W.M.p, 0.1);
      v('tamanoir', jungle.X.p, 0.11);
      v('dendrobate', jungle.D[0].p, 0.06);
      if (jungle.N && jungle.N.E) v('coupefeuille', jungle.N.p, 0.07);
      if (jungle.V[0]) v('morpho', jungle.V[0].p, 0.08);
      v('jacana', jungle.I.p, 0.07);
      v('fromager', jungle.E[0].p, 0.12);
      if (jungle.H[0]) v('heliconia', jungle.H[0].p, 0.07);
      v('nenugeant', jungle.L[0].p, 0.08);
      if (jungle.A) v('argile', jungle.A.p, 0.08);
    }
  }
  /* la forêt respire : une vapeur tiède après la pluie et au petit matin */
  if (Regard.estAutour(jungle.c, 0.3)) {
    const s = Horloge.soleil(jungle.c);
    if (
      ((jungle.hu = clamp((jungle.hu || 0) + (pleutIlSur(jungle.c) ? 0.05 : -0.012) * dt, 0, 1)) > 0.15 && Math.random() < dt * 2) ||
      (s > -0.05 && s < 0.2 && Math.random() < dt * 1.1)
    ) {
      const E = pick(jungle.E);
      lancerParticule(
        0,
        Sphere.decaler(E.p, rnd(0, 0.035), rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(0.9, 1.7) * E.s),
        E.p,
        0.06,
        0.05,
        4,
        0.2,
        '#e4f4ea',
        0
      );
    }
  }
}

/* ---------- le dessin ---------- */
const jgVole = (M4, bat, plie, c, sz = 1) => {
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    plie
      ? Dessin.attacher(_jC, M4, k * 0.017, 0.044, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_jC, M4, k * 0.014, 0.05, 0, 0, 0, k * bat);
    if (sz !== 1) _jC.scale(_j3.setScalar(sz));
    Dessin.ajouter(jgAi[j], _jC, _jK.set(c));
  }
};

const _jH2 = new THREE.Matrix4();

function dessinDeLaJungle(rdt, now) {
  for (const m of jgAll) m.count = 0;
  if (jungle.on && !relief.play) {
    const cv = Regard.cone(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    jgEau.visible = jgBou.visible = jungle.B.dot(contemplation.vc) > 0.3;
    if (jungle.c.dot(contemplation.vc) > 0.3) {
      for (const E of jungle.E)
        if (see(E.p)) {
          Dessin.repereEn(E.p, E.h, grF(E.p) - 0.015, E.s);
          _jB.copy(_zM);
          Dessin.ajouter(jgArT, _jB);
          const w = 0.009 * leVent * Math.sin(now * 1.1 + E.ph);
          Dessin.attacher(_jC, _jB, 0, 0, 0, w, 0, w * 0.8);
          Dessin.ajouter(jgArC, _jC);
        }
      for (const [L, g] of [
        [jungle.F, jgFou],
        [jungle.H, jgHeP]
      ])
        for (const f of L)
          if (see(f.p)) {
            const w = 0.09 * leVent * Math.sin(now * 1.8 + f.ph);
            Dessin.repereEn(f.p, f.h, grF(f.p) - 0.004, f.s, w, w * 0.6);
            Dessin.ajouter(g, _zM);
          }
      jungle.L.forEach((l, i) => {
        if (!see(l.p)) return;
        const y = grF(l.p) + 0.036 + 0.0025 * Math.sin(now * 1.2 + l.ph);
        Dessin.repereEn(l.p, randTan0(l), y, l.s, 0.02 * Math.sin(now + l.ph), 0.02 * Math.cos(now * 0.8 + l.ph));
        Dessin.ajouter(jgNen, _zM);
        if (i % 3 === 1) {
          const p = Sphere.decaler(l.p, 0.0115 * l.s, 2 + i, _j1),
            o = 0.35 + 0.65 * clamp(0.5 - Horloge.soleil(l.p) * 1.4, 0, 1);
          Dessin.repereEn(p, randTan0(l), Planete.rayonDuSol(p) + 0.035, 1.35 * o);
          Dessin.ajouter(jgNeF, _zM);
        }
      });
      if (jungle.A && see(jungle.A.p)) {
        Dessin.repereEn(jungle.A.p, jungle.A.h, Planete.rayonDuSol(jungle.A.p) - 0.02, 1.05);
        Dessin.ajouter(jgArg, _zM);
      }
      if (jungle.br && see(jungle.br.p)) {
        Dessin.repereEn(jungle.br.p, jungle.br.h, Planete.rayonDuSol(jungle.br.p), 1.45);
        Dessin.ajouter(jgBro, _zM);
      }
      if (jungle.en && see(jungle.en.p)) {
        Dessin.repereEn(jungle.en.p, jungle.en.h, Planete.rayonDuSol(jungle.en.p), 1.25);
        Dessin.ajouter(jgEnc, _zM);
      }
      jungle.dessinerBetes(rdt, now, see);
      jungle.arborer(rdt, now, see);
      jungle.dessinerMenus(rdt, now, see);
    }
  } else jgEau.visible = jgBou.visible = false;
  for (const m of jgAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
const randTan0 = l => l.h || (l.h = Sphere.capAuHasard(l.p));

/* ---------- la légende ---------- */
