const _ilA = new THREE.Matrix4(),
  _ilB = new THREE.Matrix4(),
  _ilC = new THREE.Matrix4(),
  _il1 = new V3(),
  _il2 = new V3(),
  _il3 = new V3(),
  _ilK = new THREE.Color(),
  _ilL = new THREE.Color();

/* le profil : de la bouche du cratère à la plage */
const ILP = [
    [0, 0.6],
    [0.11, 0.6],
    [0.2, 0.86],
    [0.34, 0.66],
    [0.62, 0.34],
    [0.95, 0.11],
    [1.22, 0.035],
    [1.46, -0.07]
  ],
  ilProf = x => {
    for (let i = 1; i < ILP.length; i++)
      if (x < ILP[i][0]) {
        const [a, b] = ILP[i - 1],
          [c, d] = ILP[i];
        return b + ((d - b) * (x - a)) / (c - a);
      }
    return -0.2;
  };
/* l'île est une vraie terre : la hauteur du sol la connaît, les baleines aussi */
ilF = (p, h) => {
  if (!ileVolcan.on) return h;
  const d = p.dot(ileVolcan.c);
  return d < 0.9885 ? h : Math.max(h, ileVolcan.hauteur(Math.acos(Math.min(1, d)) * R) / R);
};

const ilLat = (i, j, n, k = 1) =>
    new THREE.LatheGeometry(
      ILP.slice(i, j)
        .map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0005) * k, y - (x * x) / (2 * R)))
        .reverse(),
      n
    ),
  ilSol = Forme.enNombreAvecContour(
    Forme.assembler([
      [ilLat(3, 8, 26), '#ffffff', Forme.place(0, 0, 0)],
      ...Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9 + 0.3,
          r = 0.5 + 0.09 * (i % 4);
        return [Forme.sphere(0.12, 7, 5), '#ececec', Forme.place(Math.cos(a) * r, ilProf(r) - 0.045, Math.sin(a) * r, 1.3, 0.7, 1)];
      })
    ]),
    1,
    0.012
  ),
  ilCra = Forme.enNombreAvecContour(
    Forme.assembler([
      [ilLat(0, 4, 18), '#ffffff', Forme.place(0, 0, 0)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.698;
        return [Forme.sphere(0.055, 6, 4), '#dcdcdc', Forme.place(Math.cos(a) * 0.2, 0.845 + 0.012 * (i % 3), Math.sin(a) * 0.2)];
      })
    ]),
    1,
    0.01
  ),
  ilRoc = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 13 }, (_, i) => {
        const a = i * 0.483 + 0.1,
          r = 1.13 + (0.1 * (i % 3)) / 2;
        return [
          Forme.sphere(0.05 + 0.018 * (i % 3), 6, 4),
          i % 2 ? '#3e383c' : '#4c464a',
          Forme.place(Math.cos(a) * r, ilProf(r) - (r * r) / 20 + 0.01, Math.sin(a) * r, 1.2, 0.7, 1, 0, i)
        ];
      })
    ),
    1,
    0.008
  );
const ilLac = Forme.enNombre(new THREE.CylinderGeometry(0.125, 0.125, 0.01, 14), 1, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  ilCou = Forme.enNombre(new THREE.BoxGeometry(1, 1, 1), 3 * 14, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  ilVap = Forme.enNombre(
    new THREE.SphereGeometry(1, 9, 7),
    22,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false })
  ),
  ilJet = Forme.enNombre(
    Forme.assembler([
      [Forme.cone(0.075, 0.4, 7), '#ff7a1e', Forme.place(0, 0.2, 0)],
      [Forme.cone(0.045, 0.3, 6), '#ffd04a', Forme.place(0.012, 0.15, 0.012)]
    ]),
    2,
    new THREE.MeshBasicMaterial({ vertexColors: true })
  );
/* les pionniers */
const ilFou = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.898;
        return Forme.branche(
          Forme.point(0, 0.004, 0),
          Forme.point(Math.cos(a) * 0.046, 0.032 + 0.01 * (i % 2), Math.sin(a) * 0.046),
          0.0075,
          0.002,
          i % 2 ? '#ffffff' : '#e4e4e4'
        );
      })
    ),
    ILN.fo,
    0.0024
  ),
  ilOhB = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.01, 0.15, 0.004), 0.018, 0.012, '#9a8a80'),
      ...[0, 1, 2, 3].map(i =>
        Forme.branche(
          Forme.point(0.01, 0.13, 0.004),
          Forme.point(Math.cos(i * 1.57) * 0.07, 0.22, Math.sin(i * 1.57) * 0.07),
          0.009,
          0.004,
          '#9a8a80'
        )
      )
    ]),
    ILN.oh,
    0.006
  ),
  ilOhF = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 8, 6), '#5a8a48', Forme.place(0, 0.265, 0, 1, 0.75, 1)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.056, 7, 5),
        i % 2 ? '#64964e' : '#4e7c40',
        Forme.place(Math.cos(i * 1.57) * 0.07, 0.235, Math.sin(i * 1.57) * 0.07, 1, 0.75, 1)
      ]),
      ...Array.from({ length: 11 }, (_, i) => {
        const a = i * 2.4,
          r = 0.03 + 0.0085 * i;
        return [Forme.sphere(0.0135, 6, 5), '#ff3a2a', Forme.place(Math.cos(a) * r, 0.318 - 0.0062 * i, Math.sin(a) * r)];
      })
    ]),
    ILN.oh,
    0.007
  );
const ilPal = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0.05, 0.18, 0), 0.019, 0.015, '#b8946a'),
    Forme.branche(Forme.point(0.05, 0.175, 0), Forme.point(0.07, 0.36, 0), 0.015, 0.012, '#c4a078'),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = i * 0.785,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        Forme.branche(Forme.point(0.07, 0.36, 0), Forme.point(0.07 + c * 0.1, 0.392, s * 0.1), 0.011, 0.015, i % 2 ? '#6faa44' : '#5c9838'),
        Forme.branche(
          Forme.point(0.07 + c * 0.098, 0.392, s * 0.098),
          Forme.point(0.07 + c * 0.19, 0.325, s * 0.19),
          0.015,
          0.003,
          i % 2 ? '#6faa44' : '#5c9838'
        )
      ];
    }).flat(),
    ...[0, 1, 2].map(i => [
      Forme.sphere(0.0155, 7, 5),
      '#7a5a34',
      Forme.place(0.07 + Math.cos(i * 2.1) * 0.02, 0.342, Math.sin(i * 2.1) * 0.02)
    ])
  ]),
  ILN.pa,
  0.006
);
/* les passagers */
const ilIgC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 7), '#4a4a4c', Forme.place(0, 0.02, 0, 0.85, 0.7, 1.7)],
      [Forme.sphere(0.0155, 8, 6), '#565658', Forme.place(0, 0.031, 0.044, 0.95, 0.85, 1.1)],
      [Forme.sphere(0.0105, 7, 5), '#6a6866', Forme.place(0, 0.028, 0.0565, 1.1, 0.8, 0.8)],
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.cone(0.0032, 0.013 - 0.0007 * i, 4),
        '#c86a4a',
        Forme.place(0, 0.042 - 0.0011 * i, 0.036 - 0.011 * i, 0.6, 1, 1, -0.4)
      ]),
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.015, 0.016, 0.022), Forme.point(k * 0.038, 0.003, 0.034), 0.0068, 0.0045, '#4a4a4c'),
        Forme.branche(Forme.point(k * 0.016, 0.015, -0.022), Forme.point(k * 0.039, 0.003, -0.03), 0.0075, 0.0048, '#4a4a4c')
      ]),
      ...Forme.oeil(0.0122, 0.036, 0.049, 0.0027)
    ]),
    ILN.ig,
    0.003
  ),
  ilIgQ = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.016, -0.034), Forme.point(0, 0.008, -0.075), 0.0115, 0.0072, '#4a4a4c'),
      Forme.branche(Forme.point(0, 0.008, -0.073), Forme.point(0, 0.003, -0.125), 0.0072, 0.002, '#565658')
    ]),
    ILN.ig,
    0.0025
  );
const ilRad = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[0, 1, 2, 3, 4].map(i =>
      Forme.branche(
        Forme.point(-0.055 + 0.027 * i, 0.004, -0.1 + 0.012 * (i % 2)),
        Forme.point(-0.05 + 0.026 * i, 0.004, 0.1 - 0.014 * (i % 3)),
        0.013,
        0.009,
        i % 2 ? '#8a6a48' : '#a07a52'
      )
    ),
    [Forme.sphere(0.04, 7, 5), '#6a9a44', Forme.place(0.03, 0.022, -0.05, 1.2, 0.5, 1)],
    [Forme.sphere(0.03, 7, 5), '#7fae4e', Forme.place(-0.04, 0.02, 0.045, 1.2, 0.5, 1)],
    Forme.branche(Forme.point(0.02, 0.01, 0.02), Forme.point(0.05, 0.11, 0.05), 0.004, 0.002, '#8a6a48'),
    [Forme.sphere(0.017, 6, 4), '#8cc45a', Forme.place(0.052, 0.115, 0.052, 1.2, 0.5, 1)]
  ]),
  1,
  0.004
);
const ilFrC = oiseauDesHaies('#22222c', '#2c2c38', '#b8c0c8', 0.026, ILN.fr, [
    [Forme.boite(0.006, 0.003, 0.042), '#22222c', Forme.place(0.0085, 0.031, -0.07, 1, 1, 1, 0.1, 0.22)],
    [Forme.boite(0.006, 0.003, 0.042), '#22222c', Forme.place(-0.0085, 0.031, -0.07, 1, 1, 1, 0.1, -0.22)],
    [Forme.cone(0.0032, 0.02, 5), '#b8c0c8', Forme.place(0, 0.05, 0.052, 1, 1, 1, Math.PI / 2)]
  ]),
  ilFrP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 10, 8), '#ff2a22', Forme.place(0, 0, 0, 1, 1.15, 0.95)],
      [Forme.sphere(0.0065, 6, 4), '#ff8a7a', Forme.place(-0.008, 0.009, 0.013)]
    ]),
    ILN.fr,
    0.002
  );
const ilToC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 7), '#7a6a4e', Forme.place(0, 0.062, 0, 1, 0.82, 1.18)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          r = 0.012 + 0.0062 * i;
        return [
          Forme.sphere(0.021, 6, 4),
          i % 2 ? '#8c7a58' : '#6c5c42',
          Forme.place(Math.cos(a) * r, 0.115 - 0.0045 * i, Math.sin(a) * r * 1.15, 1, 0.45, 1)
        ];
      }),
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.02, 0.023, 0.05, 7), '#6a6458', Forme.place(k * 0.048, 0.024, 0.046)],
        [Forme.cylindre(0.02, 0.023, 0.05, 7), '#6a6458', Forme.place(k * 0.048, 0.024, -0.05)]
      ]),
      [Forme.cone(0.01, 0.035, 5), '#6a6458', Forme.place(0, 0.03, -0.096, 1, 1, 1, -Math.PI / 2 - 0.3)]
    ]),
    1,
    0.005
  ),
  ilToH = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.035, 0.048), 0.0165, 0.014, '#7a7466'),
      [Forme.sphere(0.0205, 9, 7), '#857f70', Forme.place(0, 0.042, 0.062, 0.95, 0.9, 1.2)],
      ...Forme.oeil(0.0162, 0.048, 0.069, 0.0042)
    ]),
    1,
    0.004
  );
const ilAll = [
  ilSol,
  ilCra,
  ilRoc,
  ilLac,
  ilCou,
  ilVap,
  ilJet,
  ilFou,
  ilOhB,
  ilOhF,
  ilPal,
  ilIgC,
  ilIgQ,
  ilRad,
  ilFrC,
  ilFrP,
  ilToC,
  ilToH
];

/* ---------- un endroit au large, et un âge ---------- */
const ilAge = () =>
  memoireDePlanete.m && memoireDePlanete.m.il
    ? memoireDePlanete.m.an - memoireDePlanete.m.il.ne + (ecosysteme.si + ecosysteme.f) / 4 - memoireDePlanete.m.il.d
    : 0;

/* ---------- le dessin ---------- */

ileVolcan.brancher();
