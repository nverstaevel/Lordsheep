const OZE = 0.034;
const _wB = new THREE.Matrix4(),
  _wC = new THREE.Matrix4(),
  _wH = new THREE.Matrix4(),
  _w1 = new V3(),
  _w2 = new V3(),
  _w3 = new V3(),
  _wK = new THREE.Color();
const pleutIlSur = p => Planete.pleut(p) || orages.entrer(p, 'orage') || orages.entrer(p, 'blizzard');
const estAuSecLoinDesCotes = q =>
    Planete.convientALaCourse(q) && !Planete.estMouille(q, 0.006) && !(grandEte.c && Sphere.distance(grandEte.c, q) < 0.07),
  convientAuBush = q => estAuSecLoinDesCotes(q) && !(bushAustralien.B && Sphere.distance(bushAustralien.B, q) < OZE + 0.001);

/* ---------- les plantes et le décor ---------- */
const ozEuT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.028, 0.05, 1.02, 8), '#efe6d6', Forme.place(0, 0.5, 0)],
      [Forme.cylindre(0.0295, 0.034, 0.16, 8), '#cfae90', Forme.place(0, 0.72, 0)],
      [Forme.sphere(0.03, 6, 5), '#c9a383', Forme.place(0.026, 0.3, 0.02, 0.5, 2.2, 0.8)],
      [Forme.sphere(0.026, 6, 5), '#b7c0b4', Forme.place(-0.03, 0.46, -0.012, 0.45, 2, 0.8)],
      ...[
        [0.26, 1.42, 0.1],
        [-0.25, 1.36, -0.08],
        [0.03, 1.5, -0.24],
        [-0.06, 1.4, 0.25]
      ].map(([x, y, z]) => {
        const d = new V3(x, y - 0.97, z),
          m = new THREE.Matrix4().makeRotationFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())
          );
        m.setPosition(x / 2, 0.97 + d.y / 2, z / 2);
        return [Forme.cylindre(0.011, 0.025, d.length(), 6), '#efe6d6', m];
      }),
      [Forme.cylindre(0.009, 0.017, 0.34, 6), '#d8c9b4', Forme.place(0.17, 0.815, 0, 1, 1, 1, 0, 0, -1.35)]
    ]),
    6
  ),
  ozEuC = Forme.enNombreAvecContour(
    Forme.assembler(
      [
        [0.28, 1.44, 0.1, 0.2],
        [-0.27, 1.38, -0.1, 0.19],
        [0.03, 1.55, -0.24, 0.19],
        [-0.07, 1.43, 0.27, 0.18],
        [0.02, 1.62, 0.03, 0.2]
      ].map(([x, y, z, r], i) => [
        Forme.sphere(r, 9, 6),
        ['#7fa088', '#8aac8e', '#769880', '#93b494', '#9dbb98'][i],
        Forme.place(x, y, z, 1.12, 0.58, 1.12)
      ])
    ),
    6
  );
const ozBaT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.016, 0.026, 0.2, 6), '#7a5a44', Forme.place(0, 0.1, 0)],
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 1.257;
        return [
          Forme.sphere(0.075, 8, 5),
          i % 2 ? '#4f7a4a' : '#5c8a52',
          Forme.place(Math.cos(a) * 0.08, 0.2 + 0.02 * (i % 3), Math.sin(a) * 0.08, 1, 0.72, 1)
        ];
      }),
      [Forme.sphere(0.085, 8, 6), '#679458', Forme.place(0, 0.27, 0, 1, 0.8, 1)]
    ]),
    4
  ),
  ozBaF = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3].flatMap(i => {
        const a = i * 1.7 + 0.4,
          x = Math.cos(a) * (i ? 0.09 : 0),
          z = Math.sin(a) * (i ? 0.09 : 0),
          y = i ? 0.29 : 0.37;
        return [
          [Forme.cylindre(0.017, 0.02, 0.072, 8), '#ff9d2e', Forme.place(x, y, z)],
          [Forme.sphere(0.017, 7, 5), '#ffd05c', Forme.place(x, y + 0.038, z)]
        ];
      })
    ),
    4,
    0.004
  ),
  ozPaF = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0035, 0.005, 0.17, 4), '#a8342e', Forme.place(0, 0.085, 0, 1, 1, 1, 0.08)],
      ...[0, 1, 2, 3, 4].flatMap(i => [
        [
          Forme.cylindre(0.009, 0.0055, 0.036, 5),
          '#c93a34',
          Forme.place((i - 2) * 0.013, 0.172 + (2 - Math.abs(i - 2)) * 0.006, 0.012, 1, 1, 1, 0.5, 0, -(i - 2) * 0.32)
        ],
        [Forme.sphere(0.0085, 5, 4), '#7fc04a', Forme.place((i - 2) * 0.018, 0.19 + (2 - Math.abs(i - 2)) * 0.007, 0.022)]
      ]),
      ...[0, 1, 2].map(i => [
        Forme.cone(0.011, 0.11, 4),
        '#7da658',
        Forme.place(
          Math.cos(i * 2.1) * 0.018,
          0.05,
          Math.sin(i * 2.1) * 0.018,
          1,
          1,
          0.35,
          Math.sin(i * 2.1) * 0.4,
          0,
          -Math.cos(i * 2.1) * 0.4
        )
      ])
    ]),
    OZM.fl,
    0.004
  ),
  ozSpi = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 13 }, (_, i) => {
        const a = i * 2.4,
          k = Math.sqrt(i / 13);
        return [
          Forme.cone(0.011, 0.13 - 0.035 * k, 4),
          i % 3 ? '#d6c478' : '#b9b262',
          Forme.place(Math.cos(a) * 0.05 * k, 0.05, Math.sin(a) * 0.05 * k, 1, 1, 1, Math.sin(a) * 0.75 * k, 0, -Math.cos(a) * 0.75 * k)
        ];
      })
    ),
    OZM.sp
  ),
  ozTer = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.055, 0.28, 7), '#c26a3a', Forme.place(0, 0.13, 0)],
      [Forme.cone(0.034, 0.19, 6), '#cf7846', Forme.place(0.036, 0.085, 0.012)],
      [Forme.cone(0.032, 0.15, 6), '#b55f34', Forme.place(-0.032, 0.07, -0.016)],
      [Forme.cone(0.026, 0.11, 6), '#cf7846', Forme.place(0.0, 0.05, 0.042)]
    ]),
    3
  );
const ozRoc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.42, 14, 8), '#c9552e', Forme.place(0, 0.06, 0, 1.25, 0.78, 0.8)],
      [Forme.sphere(0.3, 12, 7), '#d4633a', Forme.place(0.26, 0.05, 0.05, 1.1, 0.82, 0.85)],
      [Forme.sphere(0.28, 12, 7), '#bf4c28', Forme.place(-0.3, 0.03, -0.02, 1.05, 0.8, 0.9)],
      ...[-0.38, -0.2, -0.02, 0.16, 0.34].map((x, i) => [
        Forme.sphere(0.035, 6, 5),
        '#a53f22',
        Forme.place(x, 0.17 + 0.03 * (i % 2), 0.29 - Math.abs(x) * 0.2, 0.5, 3.4, 0.5)
      ])
    ]),
    1,
    0.014
  ),
  ozTro = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 6), '#b5623a', Forme.place(0, -0.02, -0.03, 1.4, 0.8, 1.1)],
      [Forme.sphere(0.055, 9, 7), '#2c1810', Forme.place(0, 0.022, 0.047, 1.05, 0.85, 0.6)]
    ]),
    1
  );
const ozTon = Forme.enNombreAvecContour(
    Forme.assembler(
      [1, -1]
        .flatMap(k =>
          Array.from({ length: 11 }, (_, i) => [
            Forme.cylindre(0.0028, 0.0038, 0.15 + 0.02 * (i % 3), 4),
            i % 2 ? '#a98456' : '#8c6a42',
            Forme.place(
              k * (0.036 + 0.006 * (i % 2)),
              0.072,
              (i - 5) * 0.011,
              1,
              1,
              1,
              ((i % 3) - 1) * 0.09,
              0,
              k * (0.13 + 0.03 * (i % 3))
            )
          ])
        )
        .concat([[Forme.cylindre(0.075, 0.08, 0.008, 12), '#c2a06a', Forme.place(0, 0.002, 0, 1, 1, 1.15)]])
    ),
    1,
    0.003
  ),
  ozBle = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.012, 6, 5), '#ffffff', Forme.place(0, 0.008, 0, 1.2, 0.7, 0.9)]]),
    12,
    0.003
  ),
  ozCub = Forme.enNombreAvecContour(Forme.assembler([[Forme.boite(0.018, 0.018, 0.018), '#5a4028', Forme.place(0, 0.009, 0)]]), 10, 0.003);
const ozEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.92 })),
  ozBou = new THREE.Mesh(etGeo(), Forme.matiere(1));
for (const m of [ozEau, ozBou]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
ozEau.renderOrder = 1;

/* ---------- le kangourou ---------- */
const OKC = { p: '#b8764a', v: '#f0d8b8', n: '#4a2e22' };
const ozKaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 8), OKC.p, Forme.place(0, 0, 0, 0.85, 0.95, 1.12)],
      [Forme.sphere(0.076, 9, 7), OKC.p, Forme.place(0, 0.006, 0.115, 0.82, 0.86, 1.35)],
      [Forme.sphere(0.074, 9, 7), OKC.v, Forme.place(0, -0.03, 0.06, 0.78, 0.78, 1.55)],
      [Forme.sphere(0.043, 8, 6), OKC.p, Forme.place(0, 0.034, 0.215, 0.82, 0.95, 1.35)]
    ]),
    5
  ),
  ozKaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.043, 9, 7), OKC.p, Forme.place(0, 0.012, 0.018, 0.86, 0.9, 1.2)],
      [Forme.sphere(0.027, 8, 6), OKC.v, Forme.place(0, -0.007, 0.066, 0.86, 0.8, 1.35)],
      [Forme.sphere(0.011, 6, 5), '#2a1a16', Forme.place(0, 0.002, 0.1)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.022, 7, 5), OKC.p, Forme.place(k * 0.024, 0.078, -0.008, 0.55, 2.1, 0.4, 0, 0, -k * 0.22)],
        [Forme.sphere(0.014, 6, 4), '#e8a898', Forme.place(k * 0.0245, 0.078, -0.001, 0.5, 2.1, 0.3, 0, 0, -k * 0.22)],
        [Forme.sphere(0.0105, 7, 6), '#17110d', Forme.place(k * 0.032, 0.022, 0.034)],
        [Forme.sphere(0.0036, 4, 3), '#ffffff', Forme.place(k * 0.038, 0.027, 0.04)]
      ])
    ]),
    6
  ),
  ozKaL = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.056, 8, 6), OKC.p, Forme.place(0, -0.03, 0.012, 0.6, 1.3, 1.05, -0.25)],
      [Forme.cylindre(0.013, 0.021, 0.1, 6), OKC.p, Forme.place(0, -0.102, -0.012, 1, 1, 1, 0.3)],
      [Forme.sphere(0.019, 7, 5), OKC.n, Forme.place(0, -0.15, 0.032, 0.8, 0.62, 4)]
    ]),
    10
  ),
  ozKaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.012, 0.015, 0.075, 6), OKC.p, Forme.place(0, -0.034, 0)],
      [Forme.sphere(0.015, 6, 5), OKC.n, Forme.place(0, -0.078, 0.004, 0.9, 1.2, 0.9)]
    ]),
    10,
    0.007
  ),
  ozKaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.013, 0.038, 0.2, 7), OKC.p, Forme.place(0, 0, -0.095, 1, 1, 1, -Math.PI / 2)],
      [Forme.cylindre(0.006, 0.014, 0.15, 6), OKC.p, Forme.place(0, 0.014, -0.262, 1, 1, 1, -Math.PI / 2 + 0.2)]
    ]),
    5
  );

/* ---------- l'émeu ---------- */
const ozEmC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.115, 10, 8), '#5b4736', Forme.place(0, 0, 0, 0.88, 0.82, 1.32)],
      [Forme.sphere(0.09, 9, 7), '#6a5442', Forme.place(0, -0.012, -0.105, 0.92, 0.85, 1.15, 0.35)],
      [Forme.sphere(0.05, 8, 6), '#4c3a2c', Forme.place(0, 0.03, 0.13, 0.9, 1.1, 0.9)]
    ]),
    1
  ),
  ozEmN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.034, 0.15, 7), '#54412f', Forme.place(0, 0.07, 0)],
      [Forme.cylindre(0.0145, 0.017, 0.1, 7), '#6fb1cf', Forme.place(0, 0.19, 0)],
      [Forme.sphere(0.028, 8, 6), '#3a2d26', Forme.place(0, 0.25, 0.008, 0.9, 0.95, 1.2)],
      [Forme.sphere(0.016, 6, 4), '#2a201a', Forme.place(0, 0.275, -0.004, 0.8, 0.8, 1.2)],
      [Forme.cone(0.0105, 0.042, 5), '#4a4038', Forme.place(0, 0.244, 0.052, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0078, 6, 5), '#ff9d2e', Forme.place(k * 0.021, 0.257, 0.022)],
        [Forme.sphere(0.0045, 5, 4), '#17110d', Forme.place(k * 0.0265, 0.258, 0.024)]
      ])
    ]),
    1,
    0.009
  ),
  ozEmP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.02, 0.014, 0.15, 6), '#5b4736', Forme.place(0, -0.05, 0)],
      [Forme.cylindre(0.0095, 0.009, 0.19, 5), '#8d8272', Forme.place(0, -0.205, 0)],
      ...[-0.5, 0, 0.5].map(a => [
        Forme.cylindre(0.004, 0.0062, 0.046, 4),
        '#8d8272',
        Forme.place(Math.sin(a) * 0.02, -0.3, Math.cos(a) * 0.02, 1, 1, 1, Math.PI / 2, 0, -a)
      ])
    ]),
    2,
    0.008
  ),
  ozPou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 8, 6), '#f3e4c0', Forme.place(0, 0.062, 0, 0.85, 0.9, 1.25)],
      ...[-1, 0, 1].map(k => [Forme.sphere(0.0305, 8, 6), '#5b4030', Forme.place(k * 0.0125, 0.0635, -0.001, 0.16, 0.93, 1.24)]),
      [Forme.cylindre(0.008, 0.011, 0.04, 5), '#f3e4c0', Forme.place(0, 0.092, 0.026, 1, 1, 1, 0.2)],
      [Forme.sphere(0.0165, 7, 5), '#c9a070', Forme.place(0, 0.118, 0.032)],
      [Forme.cone(0.0058, 0.017, 4), '#5b4030', Forme.place(0, 0.115, 0.052, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.004, 4, 3), '#17110d', Forme.place(0.013, 0.121, 0.04)],
      [Forme.sphere(0.004, 4, 3), '#17110d', Forme.place(-0.013, 0.121, 0.04)]
    ]),
    5,
    0.004
  ),
  ozPoP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0042, 0.0038, 0.045, 4), '#a08c70', Forme.place(0, -0.021, 0)],
      [Forme.sphere(0.007, 5, 3), '#a08c70', Forme.place(0, -0.042, 0.005, 0.9, 0.4, 1.5)]
    ]),
    10,
    0.003
  );

/* ---------- le koala, le wombat, l'échidné, l'ornithorynque ---------- */
const ozKoG = (g, v) => [
    [Forme.sphere(0.06, 9, 7), g, Forme.place(0, 0.062, 0, 0.92, 1.16, 0.88)],
    [Forme.sphere(0.043, 8, 6), v, Forme.place(0, 0.07, 0.024, 0.8, 1.05, 0.75)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.022, 7, 5), g, Forme.place(k * 0.043, 0.1, 0.046, 0.8, 0.8, 2, 0, -k * 0.35)],
      [Forme.sphere(0.026, 7, 5), g, Forme.place(k * 0.046, 0.022, 0.038, 0.85, 0.85, 1.5, 0, -k * 0.2)],
      [Forme.sphere(0.012, 5, 4), '#3a3438', Forme.place(k * 0.03, 0.102, 0.088)],
      [Forme.sphere(0.013, 5, 4), '#3a3438', Forme.place(k * 0.04, 0.016, 0.074)]
    ])
  ],
  ozKoH0 = (g, v) => [
    [Forme.sphere(0.05, 9, 7), g, Forme.place(0, 0.012, 0.006, 1, 0.9, 0.92)],
    [Forme.sphere(0.017, 7, 5), '#2a2428', Forme.place(0, 0.006, 0.052, 0.8, 1.35, 0.7)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.029, 8, 6), g, Forme.place(k * 0.05, 0.04, 0, 1, 1, 0.55)],
      [Forme.sphere(0.02, 7, 5), v, Forme.place(k * 0.052, 0.036, 0.009, 1, 1, 0.5)]
    ])
  ],
  ozYeux = [1, -1].map(k => [Forme.sphere(0.0072, 6, 5), '#17110d', Forme.place(k * 0.021, 0.022, 0.046)]);
const ozKoC = Forme.enNombreAvecContour(Forme.assembler(ozKoG('#9aa1aa', '#eef0f0')), 1, 0.007),
  ozKoH = Forme.enNombreAvecContour(Forme.assembler(ozKoH0('#9aa1aa', '#f6f6f4')), 1, 0.007),
  ozKoY = Forme.enNombre(Forme.assembler(ozYeux), 1),
  ozKoB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 8, 6), '#a9b0b8', Forme.place(0, 0.03, 0, 0.9, 1.1, 0.85)],
      [Forme.sphere(0.03, 8, 6), '#a9b0b8', Forme.place(0, 0.072, 0.01)],
      [Forme.sphere(0.01, 6, 4), '#2a2428', Forme.place(0, 0.068, 0.038, 0.8, 1.3, 0.7)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.017, 6, 5), '#c6ccd0', Forme.place(k * 0.03, 0.089, 0.004, 1, 1, 0.5)],
        [Forme.sphere(0.0045, 4, 3), '#17110d', Forme.place(k * 0.013, 0.078, 0.034)],
        [Forme.sphere(0.012, 5, 4), '#a9b0b8', Forme.place(k * 0.026, 0.042, 0.026, 0.8, 0.8, 1.7)]
      ])
    ]),
    1,
    0.005
  );
const ozWoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 7), '#8a6e58', Forme.place(0, 0.086, 0, 0.95, 0.85, 1.45)],
      [Forme.sphere(0.052, 9, 7), '#8a6e58', Forme.place(0, 0.094, 0.098, 1.05, 0.9, 1)],
      [Forme.sphere(0.024, 7, 5), '#a08470', Forme.place(0, 0.082, 0.142, 1.15, 0.8, 0.8)],
      [Forme.sphere(0.013, 6, 4), '#3a2a24', Forme.place(0, 0.09, 0.16, 1.2, 0.8, 0.7)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.016, 6, 5), '#75594a', Forme.place(k * 0.036, 0.136, 0.085, 0.9, 1.05, 0.5)],
        [Forme.sphere(0.0068, 6, 5), '#17110d', Forme.place(k * 0.03, 0.108, 0.138)]
      ])
    ]),
    1,
    0.008
  ),
  ozWoP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.021, 0.023, 0.05, 6), '#75594a', Forme.place(0, -0.02, 0)],
      [Forme.sphere(0.023, 6, 4), '#5f4638', Forme.place(0, -0.043, 0.008, 1, 0.5, 1.2)]
    ]),
    4,
    0.006
  );
const ozEcC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 6), '#4a3628', Forme.place(0, 0.044, 0, 1, 0.78, 1.3)],
      ...Array.from({ length: 44 }, (_, i) => {
        const y = 0.12 + (0.86 * (i + 0.5)) / 44,
          q = Math.sqrt(1 - y * y),
          a = i * 2.39996,
          x = q * Math.cos(a),
          z = q * Math.sin(a);
        return [
          Forme.cone(0.0052, 0.046, 4),
          i % 3 ? '#f2dfa6' : '#3a2a20',
          Forme.place(x * 0.052, 0.044 + y * 0.042, z * 0.067, 1, 1, 1, z * 1.1 - 0.35, 0, -x * 1.2)
        ];
      })
    ]),
    3,
    0.004
  ),
  ozEcN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 7, 5), '#5a4434', Forme.place(0, 0, 0)],
      [Forme.cone(0.0085, 0.062, 6), '#2f2622', Forme.place(0, -0.008, 0.044, 1, 1, 1, Math.PI / 2 + 0.15)],
      [Forme.sphere(0.0045, 4, 3), '#000000', Forme.place(0.016, 0.008, 0.013)],
      [Forme.sphere(0.0045, 4, 3), '#000000', Forme.place(-0.016, 0.008, 0.013)]
    ]),
    3,
    0.003
  );
const ozOrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 6), '#6b4a34', Forme.place(0, 0.008, 0, 0.95, 0.55, 1.6)],
      [Forme.sphere(0.03, 8, 6), '#6b4a34', Forme.place(0, 0.012, 0.068, 1, 0.7, 1)],
      [Forme.sphere(0.026, 8, 5), '#5c6472', Forme.place(0, 0.008, 0.112, 1.05, 0.26, 1.35)],
      [Forme.sphere(0.0052, 5, 4), '#000000', Forme.place(0.017, 0.029, 0.078)],
      [Forme.sphere(0.0052, 5, 4), '#000000', Forme.place(-0.017, 0.029, 0.078)],
      ...[1, -1].map(k => [Forme.sphere(0.02, 6, 4), '#4a4f5a', Forme.place(k * 0.05, 0.002, 0.035, 1.35, 0.2, 0.8, 0, k * 0.4)])
    ]),
    1,
    0.005
  ),
  ozOrQ = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.03, 7, 5), '#5a3c2a', Forme.place(0, 0, -0.036, 0.95, 0.3, 1.35)]]),
    1,
    0.005
  );

/* ---------- les oiseaux ---------- */
const ozKoo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 9, 7), '#f4ecdc', Forme.place(0, 0.038, 0, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.028, 8, 6), '#7a5a42', Forme.place(0, 0.046, -0.014, 0.92, 0.85, 1.25)],
      [Forme.sphere(0.008, 5, 4), '#6fc4e8', Forme.place(0.022, 0.048, -0.005, 0.5, 1, 1.5)],
      [Forme.sphere(0.008, 5, 4), '#6fc4e8', Forme.place(-0.022, 0.048, -0.005, 0.5, 1, 1.5)],
      [Forme.boite(0.022, 0.005, 0.058), '#a5633a', Forme.place(0, 0.026, -0.062, 1, 1, 1, 0.4)]
    ]),
    2,
    0.005
  ),
  ozKoT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.031, 9, 7), '#f4ecdc', Forme.place(0, 0.006, 0.006, 1, 0.85, 1.1)],
      [Forme.sphere(0.024, 7, 5), '#7a5a42', Forme.place(0, 0.02, 0.002, 0.95, 0.5, 1.15)],
      [Forme.cone(0.0115, 0.058, 5), '#3a322e', Forme.place(0, 0.003, 0.056, 1.2, 1, 0.6, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.011, 6, 4), '#6a4a34', Forme.place(k * 0.023, 0.008, 0.012, 0.5, 0.6, 1.5)],
        [Forme.sphere(0.0052, 5, 4), '#17110d', Forme.place(k * 0.027, 0.011, 0.022)]
      ])
    ]),
    2,
    0.005
  ),
  ozKoM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cone(0.0095, 0.052, 5), '#e8d0b0', Forme.place(0, 0, 0.026, 1.2, 1, 0.5, Math.PI / 2)]]),
    2,
    0.003
  );
const ozCaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#f08aa4', Forme.place(0, 0.032, 0, 0.9, 1, 1.2)],
      [Forme.sphere(0.022, 7, 5), '#b8bcc6', Forme.place(0, 0.04, -0.012, 0.95, 0.85, 1.25)],
      [Forme.sphere(0.02, 8, 6), '#f08aa4', Forme.place(0, 0.062, 0.018)],
      [Forme.sphere(0.017, 7, 5), '#ffe2e6', Forme.place(0, 0.074, 0.014, 0.95, 0.7, 1.05)],
      [Forme.cone(0.0075, 0.018, 5), '#f4ead8', Forme.place(0, 0.057, 0.038, 1, 1, 1, Math.PI / 2 + 0.6)],
      [Forme.sphere(0.0038, 4, 3), '#17110d', Forme.place(0.0165, 0.065, 0.026)],
      [Forme.sphere(0.0038, 4, 3), '#17110d', Forme.place(-0.0165, 0.065, 0.026)],
      [Forme.boite(0.018, 0.004, 0.04), '#9aa0ac', Forme.place(0, 0.022, -0.042, 1, 1, 1, 0.3)]
    ]),
    OZM.ca,
    0.004
  ),
  ozJaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#ffffff', Forme.place(0, 0.03, 0, 0.88, 0.92, 1.3)],
      [Forme.sphere(0.02, 8, 6), '#ffffff', Forme.place(0, 0.057, 0.022)],
      [Forme.cone(0.0072, 0.021, 5), '#d8e0a0', Forme.place(0, 0.055, 0.045, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.016, 0.004, 0.036), '#ffffff', Forme.place(0, 0.024, -0.045, 1, 1, 1, 0.3)]
    ]),
    3,
    0.004
  ),
  ozJaY = Forme.enNombre(
    Forme.assembler([1, -1].map(k => [Forme.sphere(0.0058, 6, 5), '#8a5cff', Forme.place(k * 0.0165, 0.061, 0.031)])),
    3
  ),
  ozAi = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.032, 7, 4), '#ffffff', Forme.place(k * 0.031, 0, -0.004, 1.15, 0.13, 0.62)],
        [Forme.sphere(0.023, 6, 4), '#e8e0d0', Forme.place(k * 0.052, -0.001, -0.014, 1.1, 0.12, 0.6)]
      ]),
      OZM.ca + 5,
      0.003
    )
  );
const ozAll = [
  ozEuT,
  ozEuC,
  ozBaT,
  ozBaF,
  ozPaF,
  ozSpi,
  ozTer,
  ozRoc,
  ozTro,
  ozTon,
  ozBle,
  ozCub,
  ozKaC,
  ozKaH,
  ozKaL,
  ozKaB,
  ozKaQ,
  ozEmC,
  ozEmN,
  ozEmP,
  ozPou,
  ozPoP,
  ozKoC,
  ozKoH,
  ozKoY,
  ozKoB,
  ozWoC,
  ozWoP,
  ozEcC,
  ozEcN,
  ozOrC,
  ozOrQ,
  ozKoo,
  ozKoT,
  ozKoM,
  ozCaC,
  ozJaC,
  ozJaY,
  ...ozAi
];

/* ---------- la place de chacun ---------- */
const ozPerche = (E, x = 0.27) => {
  return Sphere.decalerVers(E.p, _w3.copy(E.h).cross(E.p).multiplyScalar(-1), (x * E.s) / R);
};
function remiseAZeroDuBush() {
  const t0 = !!OZT;
  Object.assign(bushAustralien, OZV());
  OZT = null;
  for (const m of ozAll) m.count = 0;
  ozEau.visible = ozBou.visible = false;
  if (!petitsMondesDeNuit.on && !cercleDeVie.on) {
    if (t0) refresh();
    return;
  }
  const loin = q =>
      (savane.c ? Math.min(1, Sphere.distance(q, savane.c) / 0.55) : 1) *
      (biomes.des ? clamp((Sphere.distance(q, biomes.des.p) - biomes.des.r) / 0.16, 0, 1) : 1) *
      (grandEte.c ? Math.min(1, Sphere.distance(q, grandEte.c) / 0.3) : 1),
    base = q =>
      estAuSecLoinDesCotes(q) &&
      !Planete.estDesert(q) &&
      !Planete.estPolaire(q) &&
      Planete.altitude(q) > 0.012 &&
      Planete.altitude(q) < 0.11;
  let c = null,
    bs = 6;
  for (let i = 0; i < 220; i++) {
    const q = Sphere.chercherLieu(base, 20);
    if (!q) continue;
    let n = 0,
      lo = 9,
      hi = -9;
    for (let k = 0; k < 30; k++) {
      const x = Sphere.decaler(q, [0.05, 0.1, 0.15, 0.2, 0.035][k % 5], ((k * TAU) / 30) * 1.1, _w1),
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
        if (a < 0.055) n -= 8;
        else if (a < 0.2) n -= 0.45;
      }
    for (const r of rochers) if (!r.dead && Sphere.distance(r.p, q) < 0.06) n -= 5;
    n -= 22 * (1 - loin(q));
    if (Math.abs(q.y) > 0.72) n -= 6;
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) {
    if (t0) refresh();
    return;
  }
  bushAustralien.c = bushAustralien.B = c.clone();
  const pris = [[c, 0.062]],
    lib = (q, a) =>
      convientAuBush(q) &&
      !Planete.estDesert(q) &&
      pris.every(([p, r]) => Sphere.distance(p, q) > r + a) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.034 + a * 0.4) &&
      !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03 + a * 0.4),
    met = (r, a, n = 120) => {
      const q = Sphere.autourDe(c, r, q => lib(q, a), n);
      if (q) pris.push([q, a]);
      return q;
    };
  const ro = Sphere.autourDe(
    c,
    0.23,
    q =>
      lib(q, 0.062) &&
      Sphere.distance(q, c) > 0.12 &&
      estAuSecLoinDesCotes(Sphere.decaler(q, 0.045, 1, _w2)) &&
      estAuSecLoinDesCotes(Sphere.decaler(q, 0.045, 4, _w2)),
    260
  );
  if (ro) {
    bushAustralien.R = { p: ro, h: Sphere.capAuHasard(ro), s: rnd(0.95, 1.15) };
    pris.push([ro, 0.056]);
  }
  for (let i = 0; i < 6; i++) {
    const q = met(i < 2 ? 0.1 : 0.21, 0.036);
    if (q) bushAustralien.E.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.92, 1.12), ph: rnd(0, 9), i });
  }
  if (bushAustralien.E.length < 2) {
    Object.assign(bushAustralien, OZV());
    if (t0) refresh();
    return;
  }
  for (let i = 0; i < 3; i++) {
    const q = met(0.2, 0.018);
    if (q) bushAustralien.T.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.85, 1.25) });
  }
  for (let i = 0; i < 4; i++) {
    const q = met(0.19, 0.02);
    if (q) bushAustralien.N.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.95, 1.25), k: 1 });
  }
  const wo = met(0.19, 0.026),
    bo = met(0.17, 0.024);
  for (let i = 0; i < OZM.sp; i++) {
    const q = Sphere.autourDe(c, 0.25, q => lib(q, 0.004), 20);
    if (q) bushAustralien.S.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.7, 1.3) });
  }
  for (let i = 0; i < OZM.fl; i++) {
    const o = i % 5 && bushAustralien.F.length ? bushAustralien.F[bushAustralien.F.length - 1].p : c,
      q = Sphere.autourDe(o, o === c ? 0.16 : 0.014, q => lib(q, 0.001), 20);
    if (q) bushAustralien.F.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.15), ph: rnd(0, 9) });
  }
  OZT = { p: c, r: 0.24 };
  refresh();
  bushAustralien.mare();
  bushAustralien.on = 1;
  const pl = (r, m = 0.05) =>
    Sphere.autourDe(
      c,
      r,
      q => convientAuBush(q) && Sphere.distance(q, c) > m && !(bushAustralien.R && Sphere.distance(bushAustralien.R.p, q) < 0.06),
      60
    ) || Sphere.decaler(c, 0.06, rnd(0, 6), new V3());
  const k0 = pl(0.14),
    M0 = [];
  for (let i = 0; i < OZM.ka; i++)
    M0.push(
      Animal.naitre(
        i ? Sphere.autourDe(k0, 0.06, convientAuBush, 40) || k0 : k0,
        { i, sc: [1, 1.18, 1.1, 0.96][i], up: 0.3, yw: 0, al: 0, g: 0, st: 'broute' },
        Kangourou
      )
    );
  bushAustralien.K = {
    M: M0,
    st: 'broute',
    t: rnd(8, 14),
    n: 0,
    cd: 12,
    j: Animal.naitre(k0, { i: 9, sc: 0.44, up: 0.3, yw: 0, al: 0, g: 0, st: 'poche', k: 0, t: rnd(8, 14) }, Kangourou)
  };
  const e0 = pl(0.19);
  bushAustralien.M = Animal.naitre(
    e0,
    {
      sc: 1.12,
      st: 'marche',
      t: 3,
      nk: 0.2,
      ny: 0,
      g: 0,
      as: 0,
      tg: null,
      soif: 0.3,
      P: Array.from({ length: OZM.em }, (_, i) =>
        Animal.naitre(Sphere.autourDe(e0, 0.03, convientAuBush, 20) || e0, { i, sc: rnd(0.95, 1.1), ok: 0 }, Emeu)
      )
    },
    Emeu
  );
  bushAustralien.C = new Koala({
    E: bushAustralien.E[Math.min(1, bushAustralien.E.length - 1)],
    y: 0.78,
    yt: 0.78,
    st: 'dort',
    t: rnd(8, 16),
    ph: rnd(0, 9),
    a: rnd(0, TAU),
    p: null,
    h: new V3(),
    hd: 0,
    ny: 0,
    m: null,
    n: 0
  });
  bushAustralien.C.poserSurLArbre();
  if (wo)
    bushAustralien.W = Animal.naitre(
      wo,
      { nid: wo, hn: Sphere.capAuHasard(wo), sc: 1.25, st: 'dort', t: 6, k: 0, g: 0, cu: [], n: 0 },
      Wombat
    );
  const h0 = pl(0.18);
  for (let i = 0; i < 3; i++)
    bushAustralien.H.push(
      Animal.naitre(
        i ? Sphere.autourDe(h0, 0.04, convientAuBush, 20) || h0 : h0,
        { i, sc: 1.1, st: 'marche', t: rnd(3, 8), k: i ? 0 : 1, bo: 0, g: 0 },
        Echidne
      )
    );
  bushAustralien.O = new Ornithorynque({
    a: rnd(0, 6),
    r: 0.016,
    k: 0,
    st: 'cache',
    t: 4,
    p: c.clone(),
    h: Sphere.capAuHasard(c),
    ph: 0,
    y: 0
  });
  const Ek = bushAustralien.E[0];
  bushAustralien.L = {
    E: Ek,
    s: 0,
    cd: 0,
    B: [0, 1].map(
      i =>
        new Kookaburra({
          i,
          p: ozPerche(Ek, 0.19 + 0.1 * i),
          y: ozPy(Ek, 0.19 + 0.1 * i),
          h: Sphere.capAuHasard(Ek.p),
          u: 1,
          T: 1,
          st: 'perche',
          t: rnd(5, 14),
          ph: rnd(0, 9),
          hd: 0
        })
    )
  };
  bushAustralien.G = {
    st: 'perche',
    t: rnd(10, 18),
    E: bushAustralien.E[bushAustralien.E.length - 1],
    O: Array.from({ length: OZM.ca }, (_, i) => ({
      i,
      p: c.clone(),
      y: 1,
      h: Sphere.capAuHasard(c),
      u: 1,
      T: 1,
      ph: rnd(0, 9),
      W: new V3(),
      pl: 0
    }))
  };
  for (const o of bushAustralien.G.O) {
    const [q, y] = ozCime(bushAustralien.G.E, o.i);
    o.p.copy(q);
    o.y = y;
  }
  if (bo) {
    const h = Sphere.capAuHasard(bo);
    bushAustralien.J = {
      nid: bo,
      h,
      n: 3,
      st: 'range',
      t: 4,
      it: null,
      cy: 0,
      sp: 0,
      O: nouvelOiseau(Sphere.decalerVers(bo, h, 0.012)),
      F: nouvelOiseau(bushAustralien.E[0].p, 1.2 * bushAustralien.E[0].s),
      V: nouvelOiseau(bushAustralien.E[0].p, 1.3 * bushAustralien.E[0].s),
      vt: rnd(60, 90)
    };
  }
}
const nouvelOiseau = (p, y = 0) => ({ p: p.clone(), y, h: Sphere.capAuHasard(p), u: 1, T: 1, ph: rnd(0, 9) }),
  ozPy = (E, x) => (0.79 + x * 0.22) * E.s,
  ozCime = (E, i) => {
    const a = i * 2.4 + E.ph,
      r = i ? 0.14 + (0.1 * (i % 3)) / 2 : 0.02;
    return [Sphere.decaler(E.p, (r * E.s) / R, a, new V3()), (1.735 - 1.35 * r * r - (r > 0.2 ? 0.06 : 0) - 0.1 * r) * E.s];
  };

/* ---------- les kangourous : le bond, la sieste, la boxe, la poche ---------- */
const ozPeur = p => {
  const w =
    Sphere.plusProcheParmi(svPred(), p, 0.2) ||
    Sphere.plusProcheParmi(
      betes.foxes.filter(f => f.moving && !f.et),
      p,
      0.035
    );
  return w && !w.tan ? w : null;
};

/* ---------- l'émeu, père modèle ---------- */

/* ---------- le koala : vingt heures de sieste ---------- */

/* ---------- le wombat et l'échidné ---------- */

/* ---------- l'ornithorynque ---------- */

/* ---------- les oiseaux : un vol d'un point à un autre ---------- */
function commencerLEnvol(o, q, y, T) {
  o.a = o.p.clone();
  o.ya = o.y;
  o.b = q.clone();
  o.yb = y;
  o.u = 0;
  o.T = T || clamp(Sphere.distance(o.p, q) * 9 + 0.5, 0.7, 3.4);
}
function poursuivreLeVol(o, dt, h = 0.3) {
  if (o.u >= 1) return true;
  o.u = Math.min(1, o.u + dt / o.T);
  const k = knD(o.u);
  _w1.copy(o.b).addScaledVector(o.a, -o.b.dot(o.a));
  if (_w1.lengthSq() > 1e-10)
    o.h
      .lerp(_w1.normalize(), Math.min(1, dt * 6))
      .addScaledVector(o.p, -o.p.dot(o.h))
      .normalize();
  o.p.copy(o.a).lerp(o.b, k).normalize();
  o.y = o.ya + (o.yb - o.ya) * k + h * Math.sin(Math.PI * k);
  osTag(o);
  return o.u >= 1;
}
const ozVole = (M4, bat, plie, cA, cB, sz = 1) => {
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    plie
      ? Dessin.attacher(_wC, M4, k * 0.016, 0.04, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_wC, M4, k * 0.014, 0.044, 0, 0, 0, k * bat);
    if (sz !== 1) _wC.scale(_w3.setScalar(sz));
    Dessin.ajouter(ozAi[j], _wC, _wK.set(cA));
  }
};

/* le jardinier satiné : une allée de brindilles, et tout ce qui est bleu */
const OZB = ['#2f6fe0', '#4b8cf0', '#1f55c4', '#6aa6ff', '#3a5fe0', '#2a86d8'],
  ozTre = (J, i) => Sphere.decaler(Sphere.decalerVers(J.nid, J.h, 0.0135), 0.0022 + 0.0055 * Math.sqrt(i / 9), i * 2.4 + 1, new V3());

/* ---------- la boucle et le dessin ---------- */
function vieDuBush(dt) {
  if (!bushAustralien.on || relief.play) return;
  bushAustralien.vivreCasoar(dt);
  bushAustralien.vivreEmeus(dt);
  bushAustralien.vivreKoala(dt);
  bushAustralien.vivreWombat(dt);
  bushAustralien.vivreEchidnes(dt);
  bushAustralien.vivreOrnithorynque(dt);
  bushAustralien.vivreRieurs(dt);
  bushAustralien.vivreCrottes(dt);
  bushAustralien.vivreJardin(dt);
  for (const N of bushAustralien.N)
    N.k = clamp(
      N.k + (ecosysteme.si >= 2 || ecosysteme.dry > 0.3 ? 1 : ecosysteme.si === 0 ? 0.55 : 0.3) * dt * 0.1 - N.k * dt * 0.1,
      0,
      1
    );
  if ((bushAustralien.vt -= dt) <= 0) {
    bushAustralien.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('kangourou', bushAustralien.K.M[0].p, 0.15);
      v('emeu', bushAustralien.M.p, 0.13);
      v('koala', bushAustralien.C.p, 0.08);
      if (bushAustralien.W && bushAustralien.W.k > 0.6) v('wombat', bushAustralien.W.p, 0.09);
      v('echidne', bushAustralien.H[0].p, 0.08);
      if (bushAustralien.O.k > 0.6) v('ornitho', bushAustralien.O.p, 0.08);
      v('kooka', bushAustralien.L.B[0].p, 0.08);
      v('cacatoes', bushAustralien.G.O[0].p, 0.1);
      if (bushAustralien.J) v('jardinier', bushAustralien.J.nid, 0.07);
      v('eucalyptus', bushAustralien.E[0].p, 0.12);
      if (bushAustralien.N[0]) v('banksia', bushAustralien.N[0].p, 0.08);
      if (bushAustralien.F[0]) v('pattekang', bushAustralien.F[0].p, 0.08);
      if (bushAustralien.T[0]) v('termitiere', bushAustralien.T[0].p, 0.08);
    }
  }
  /* la brume bleue des eucalyptus, aux heures chaudes */
  if (
    Regard.estAutour(bushAustralien.c, 0.3) &&
    Horloge.soleil(bushAustralien.c) > 0.55 &&
    ecosysteme.si < 3 &&
    !pleutIlSur(bushAustralien.c)
  ) {
    if (Math.random() < dt * 1.6) {
      const E = pick(bushAustralien.E);
      lancerParticule(
        0,
        Sphere.decaler(E.p, rnd(0, 0.03), rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(1.2, 1.7) * E.s),
        E.p,
        0.1,
        0.05,
        3.5,
        0.15,
        '#a9c9ea',
        0
      );
    }
    if ((bushAustralien.bt += dt) > 26) {
      bushAustralien.bt = -120;
      bushAustralien.noter('brumebleue', bushAustralien.E[0].p);
    }
  }
  if (ecosysteme.si === 1 && Regard.estAutour(bushAustralien.c, 0.3) && Math.random() < dt * 0.25) {
    const E = pick(bushAustralien.E);
    lancerParticule(
      0,
      Sphere.decaler(E.p, 0.006, rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(0.4, 0.9)),
      E.p,
      0.15,
      0,
      2,
      0.035,
      '#c9a383',
      0.5
    );
    if (!bushAustralien.ec && Math.random() < 0.1) {
      bushAustralien.ec = 1;
      bushAustralien.noter('ecorceuc', E.p);
    }
  }
}

/* ---------- la légende ---------- */
const ozTK = (K, m) =>
  K.j.st === 'rentre' && m === K.M[0]
    ? 'Vite, dans la poche !'
    : {
        mange: m === K.M[0] && K.j.k < 0.5 ? 'La mère broute. Dans la poche, le petit aussi' : 'Le kangourou broute, appuyé sur sa queue',
        boit: 'Les kangourous boivent au billabong',
        guet: 'Oreilles droites, debout sur la queue',
        guet2: 'Une veille, les autres dorment',
        couche:
          Horloge.soleil(m.p) > 0 ? 'Il fait trop chaud. Le kangourou se lèche les bras pour se rafraîchir' : 'Les kangourous dorment',
        boxe: 'Deux mâles boxent. La queue sert de troisième jambe',
        bond: 'Bond, bond, bond : plus il va vite, moins il se fatigue'
      }[m.but] || 'Un kangourou';
