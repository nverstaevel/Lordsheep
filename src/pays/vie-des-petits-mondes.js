const _mo1 = new V3(),
  _mo2 = new V3(),
  _moM = new THREE.Matrix4(),
  _moN = new THREE.Matrix4(),
  _moK = new THREE.Color();
const moG = q => Planete.rayonDuSol(q),
  moEau = (p, w, dt) =>
    clamp(
      w +
        dt *
          (Planete.pleut(p)
            ? 0.09
            : pmRosee(p) > 0.4 && w < 0.55
              ? 0.02
              : -0.0045 * (0.6 + clamp(Horloge.soleil(p), 0, 1) + (ecosysteme.si === 1 ? 0.7 : 0))),
      0,
      1
    );

/* ---------- les formes ---------- */
const moCou = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.03, 9, 6), '#ffffff', Forme.place(0, 0, 0, 1, 0.55, 1)],
    [Forme.sphere(0.019, 8, 5), '#eef4e0', Forme.place(0.021, 0.002, 0.01, 1, 0.6, 1)],
    [Forme.sphere(0.017, 8, 5), '#e2ecd0', Forme.place(-0.017, 0.001, 0.017, 1, 0.6, 1)],
    ...Array.from({ length: 16 }, (_, i) => {
      const a = i * 2.4,
        r = 0.026 * Math.sqrt((i + 0.5) / 16);
      return [
        Forme.cone(0.0034, 0.012, 4),
        i % 2 ? '#ffffff' : '#d5e4bc',
        Forme.place(Math.cos(a) * r, 0.0165 - r * r * 9, Math.sin(a) * r, 1, 1, 1, Math.sin(a) * r * 12, 0, -Math.cos(a) * r * 12)
      ];
    })
  ]),
  MOC.t * MOC.c
);
const moSpo = Forme.enNombre(
  Forme.assembler(
    [0, 1, 2, 3, 4].flatMap(i => {
      const a = i * 2.5,
        r = 0.004 + 0.004 * i,
        h = 0.034 + 0.006 * (i % 3);
      return [
        [Forme.cylindre(0.0006, 0.0007, h, 4), '#b5562f', Forme.place(Math.cos(a) * r, h / 2, Math.sin(a) * r)],
        [Forme.sphere(0.0022, 6, 5), '#d98a3a', Forme.place(Math.cos(a) * r + 0.0016, h, Math.sin(a) * r, 1, 1.7, 1, 0, 0, -0.7)]
      ];
    })
  ),
  MOC.t * MOC.c
);
const moCha = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.SphereGeometry(0.021, 12, 7, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.place(0, 0.031, 0, 1, 0.85, 1)],
      [Forme.cylindre(0.0205, 0.009, 0.005, 12), '#eddcc0', Forme.place(0, 0.0295, 0)]
    ]),
    MOC.t * MOC.f,
    0.0018
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.0095, 0.013, 9), '#ffffff', Forme.place(0, 0.054, 0)],
      [Forme.cylindre(0.0095, 0.0085, 0.002, 9), '#efe2cc', Forme.place(0, 0.048, 0)]
    ]),
    MOC.t * MOC.f,
    0.0012
  )
];
const moPie = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0045, 0.0066, 0.034, 8), '#efe4cf', Forme.place(0, 0.016, 0)],
      [Forme.cylindre(0.0078, 0.0062, 0.003, 8), '#f6eddc', Forme.place(0, 0.022, 0)]
    ]),
    MOC.t * MOC.f,
    0.0018
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.0012, 0.0017, 0.05, 5), '#d8c6aa', Forme.place(0, 0.024, 0)]]),
    MOC.t * MOC.f,
    0.001
  )
];
const moVes = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 13, 9), '#cdb891', Forme.place(0, 0.015, 0, 1, 0.95, 1)],
    [Forme.cylindre(0.0075, 0.006, 0.008, 7), '#b9a37c', Forme.place(0, 0.003, 0)],
    [Forme.cylindre(0.0028, 0.002, 0.003, 7), '#6d5a40', Forme.place(0, 0.0312, 0)],
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 2.4,
        y = 1 - (i + 1) / 13,
        o = Math.sqrt(1 - y * y);
      return [Forme.sphere(0.0014, 4, 3), '#a78f66', Forme.place(Math.cos(a) * o * 0.0165, 0.015 + y * 0.016, Math.sin(a) * o * 0.0165)];
    })
  ]),
  MOC.t * 2,
  0.0015
);
/* une feuille d'herbe qui penche, le bout vers l'avant */
const moArc = (() => {
    const A = [];
    let y = 0,
      z = 0;
    for (let i = 0; i < 9; i++) {
      const a = 0.08 + i * 0.235,
        l = 0.0128;
      A.push([y + (Math.cos(a) * l) / 2, z + (Math.sin(a) * l) / 2, a]);
      y += Math.cos(a) * l;
      z += Math.sin(a) * l;
    }
    A.y = y;
    A.z = z;
    return A;
  })(),
  moFeu = Forme.enNombreAvecContour(
    Forme.assembler(
      moArc.map(([y, z, a], i) => [
        Forme.boite(0.0086 * Math.pow(1 - i / 9.6, 0.7), 0.0148, 0.0011),
        i % 2 ? '#7fc24a' : '#79bc45',
        Forme.place(0, y, z, 1, 1, 1, a)
      ])
    ),
    MOC.t * MOC.l + MOC.p * 3,
    0.0011
  );
const moEauM = new THREE.MeshPhongMaterial({
    color: '#dff6ff',
    transparent: true,
    opacity: 0.62,
    shininess: 160,
    specular: '#ffffff',
    depthWrite: false
  }),
  moGou = Forme.enNombre(Forme.sphere(0.0062, 12, 9), MOC.t * MOC.l + MOC.p * 3 + MOC.d + 40, moEauM),
  moEcl = Forme.enNombre(
    Forme.sphere(0.0014, 6, 5),
    MOC.t * MOC.l + MOC.p * 3 + MOC.d + 40,
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
const moClo = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[0, 1, 2, 3, 4, 5, 6].map(i => [
      Forme.sphere(0.0088, 9, 6),
      i % 2 ? '#5f6673' : '#737b8a',
      Forme.place(0, 0.0055, 0.0108 - i * 0.0036, 1 - Math.abs(i - 3) * 0.075, 0.74 - Math.abs(i - 3) * 0.05, 0.42)
    ]),
    ...[1, -1].flatMap(k => [
      [Forme.boite(0.0008, 0.0008, 0.011), '#434955', Forme.place(k * 0.0045, 0.006, 0.0185, 1, 1, 1, -0.2, k * 0.5)],
      [Forme.sphere(0.0011, 5, 4), '#15161a', Forme.place(k * 0.0042, 0.0072, 0.0125)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.boite(0.006, 0.0008, 0.0008),
        '#8d95a4',
        Forme.place(k * 0.0095, 0.002, 0.008 - i * 0.004, 1, 1, 1, 0, 0, -k * 0.5)
      ])
    ])
  ]),
  MOC.t * MOC.x,
  0.0011
);
const moBou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0082, 11, 8), '#6c7483', Forme.place(0, 0.008, 0)],
    ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(0.0081, 0.0006, 4, 14), '#474d59', Forme.place(0, 0.008, 0, 1, 1, 1, i * 0.62)])
  ]),
  MOC.t * MOC.x,
  0.0011
);
const moSau = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0065, 9, 7), '#7cb83e', Forme.place(0, 0.014, 0, 0.78, 0.95, 2.6)],
    [Forme.sphere(0.0058, 9, 7), '#8cc94a', Forme.place(0, 0.0165, 0.0165, 0.85, 1.15, 0.8)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0019, 6, 5), '#3b2a18', Forme.place(k * 0.0042, 0.0188, 0.0185)],
      [Forme.boite(0.0004, 0.0004, 0.034), '#5d7f2c', Forme.place(k * 0.0035, 0.026, 0.034, 1, 1, 1, -0.42, k * 0.25)],
      [Forme.sphere(0.004, 7, 4), '#6aa835', Forme.place(k * 0.0034, 0.0175, -0.012, 0.3, 0.9, 5)],
      [Forme.boite(0.0012, 0.0135, 0.0012), '#7cb83e', Forme.place(k * 0.0068, 0.008, 0.01, 1, 1, 1, 0, 0, k * 0.5)],
      [Forme.boite(0.0012, 0.0135, 0.0012), '#7cb83e', Forme.place(k * 0.0068, 0.008, 0.001, 1, 1, 1, 0.2, 0, k * 0.5)],
      [Forme.cone(0.0026, 0.027, 6), '#92cf50', Forme.place(k * 0.0068, 0.0195, -0.0055, 1, 1, 1, 0.85)],
      [Forme.boite(0.001, 0.028, 0.001), '#5d9030', Forme.place(k * 0.0072, 0.014, -0.0195, 1, 1, 1, -0.35)]
    ])
  ]),
  MOC.p * MOC.s,
  0.0013
);
const moMan = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0062, 9, 7), '#9ccf5a', Forme.place(0, 0.012, -0.014, 0.8, 0.72, 2.9, 0.12)],
    [Forme.cylindre(0.0021, 0.0032, 0.03, 7), '#a9d968', Forme.place(0, 0.0235, 0.0085, 1, 1, 1, 0.5)],
    [Forme.cone(0.0068, 0.0095, 3), '#b6e276', Forme.place(0, 0.038, 0.0185, 1, 1, 0.6, Math.PI + 0.25, 0, 0)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0025, 7, 6), '#e9f4b8', Forme.place(k * 0.0056, 0.0415, 0.018)],
      [Forme.sphere(0.0009, 5, 4), '#1c2410', Forme.place(k * 0.0062, 0.042, 0.0202)],
      [Forme.boite(0.0003, 0.0003, 0.02), '#7ea645', Forme.place(k * 0.003, 0.049, 0.025, 1, 1, 1, -0.75, k * 0.35)],
      ...[
        [-0.004, 0.55],
        [-0.018, 0.75]
      ].flatMap(([z, r]) => [
        [Forme.boite(0.018, 0.0009, 0.0009), '#8dbd4e', Forme.place(k * 0.0095, 0.011, z, 1, 1, 1, 0, 0, k * r)],
        [Forme.boite(0.0009, 0.017, 0.0009), '#7eab44', Forme.place(k * 0.017, 0.0075, z, 1, 1, 1, 0, 0, k * 0.18)]
      ])
    ])
  ]),
  MOC.p,
  0.0013
);
const moBra = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.0018, 0.0165, 0.0022), '#a9d968', Forme.place(0, -0.0055, 0.0045, 1, 1, 1, -0.75)],
        [Forme.boite(0.002, 0.0165, 0.0028), '#97c955', Forme.place(0, -0.0045, 0.0135, 1, 1, 1, 0.55)],
        [Forme.cone(0.0011, 0.009, 4), '#6f9c3a', Forme.place(0, 0.0045, 0.0135, 1, 1, 1, Math.PI - 0.5)]
      ]),
      MOC.p,
      0.0011
    )
  ),
  moTig = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.0024, 0.125, 5), '#a8a05a', Forme.place(0, 0.0625, 0)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0042, 6, 4),
        i % 2 ? '#d8c273' : '#c9b05c',
        Forme.place(0.003 * (i % 2 ? 1 : -1), 0.12 + i * 0.0055, 0, 0.7, 1.4, 0.7)
      ])
    ]),
    MOC.p
  );
const moTen = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 11, 8), '#23242b', Forme.place(0, 0.0165, -0.006, 0.86, 0.78, 1.25)],
    [Forme.sphere(0.0085, 9, 7), '#2d2e37', Forme.place(0, 0.0155, 0.0105, 1, 0.75, 0.75)],
    [Forme.sphere(0.005, 8, 6), '#23242b', Forme.place(0, 0.013, 0.0185)],
    [Forme.boite(0.0006, 0.0012, 0.026), '#4b4d5a', Forme.place(0, 0.0262, -0.006)],
    ...[1, -1].flatMap(k => [
      [Forme.boite(0.0006, 0.0006, 0.012), '#23242b', Forme.place(k * 0.003, 0.015, 0.025, 1, 1, 1, -0.3, k * 0.4)],
      [Forme.boite(0.0006, 0.0012, 0.024), '#4b4d5a', Forme.place(k * 0.0062, 0.024, -0.006, 1, 1, 1, 0, 0, -k * 0.5)],
      ...[0.011, -0.002, -0.014].flatMap((z, i) => [
        [Forme.boite(0.017, 0.0012, 0.0012), '#23242b', Forme.place(k * 0.0145, 0.017, z, 1, 1, 1, 0, k * (i - 1) * 0.4, k * 0.45)],
        [Forme.boite(0.001, 0.021, 0.001), '#23242b', Forme.place(k * 0.0225, 0.0105, z + (1 - i) * 0.004, 1, 1, 1, 0, 0, k * 0.12)]
      ])
    ])
  ]),
  MOC.d,
  0.0015
);
const moTar = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0042, 9, 7),
        i % 2 ? '#cfe0d8' : '#dceae2',
        Forme.place(0, 0.0046, 0.0062 - i * 0.0042, 1.05 - Math.abs(i - 1.4) * 0.06, 1, 0.82)
      ]),
      [Forme.sphere(0.0033, 9, 7), '#e6f1ea', Forme.place(0, 0.0046, 0.0104, 1, 0.95, 0.9)],
      [Forme.cylindre(0.0013, 0.0015, 0.002, 8), '#b9a79a', Forme.place(0, 0.0042, 0.0138, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0005, 5, 4), '#2a2a30', Forme.place(k * 0.0018, 0.0062, 0.0123)],
        ...[0, 1, 2, 3].flatMap(i => [
          [Forme.sphere(0.0016, 6, 5), '#c3d6cc', Forme.place(k * 0.0036, 0.0016, 0.0062 - i * 0.0042, 1, 1.4, 1)],
          [Forme.cone(0.0005, 0.0016, 4), '#8d7a5c', Forme.place(k * 0.0039, 0.0002, 0.0072 - i * 0.0042, 1, 1, 1, 1.8)]
        ])
      ])
    ]),
    Math.ceil(MOC.t / 2),
    0.0006
  ),
  moTun = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0042, 9, 7), '#c9b48a', Forme.place(0, 0.0036, 0, 0.8, 0.8, 1.15)],
      ...[0, 1, 2].map(i => [new THREE.TorusGeometry(0.0034, 0.0003, 4, 12), '#a48e64', Forme.place(0, 0.0036, 0.0022 - i * 0.0022)])
    ]),
    Math.ceil(MOC.t / 2),
    0.0006
  );
for (const [m, k] of [[moFeu, 3]]) m.renderOrder = 0;
moGou.renderOrder = 2;
const moAll = [
    moCou,
    moSpo,
    ...moCha,
    ...moPie,
    moVes,
    moFeu,
    moGou,
    moEcl,
    moClo,
    moBou,
    moSau,
    moMan,
    ...moBra,
    moTig,
    moTen,
    moTar,
    moTun
  ],
  moChC = ['#d9542f', '#e8a13c', '#a9683e', '#f0dfc0', '#8f5f8e', '#c94a4a'].map(c => new THREE.Color(c)),
  _moV = new THREE.Color('#4fa53a'),
  _moS = new THREE.Color('#a59a55'),
  _moW = new THREE.Color('#ffffff');

/* ---------- où ils sont ---------- */
function moLieu(c, r, ok = convientEnPlaine) {
  for (let i = 0; i < 14; i++) {
    const q = Sphere.decaler(c, r * Math.sqrt(Math.random()), rnd(0, TAU), new V3());
    if (ok(q)) return q;
  }
  return null;
}

/* ---------- la vie ---------- */
function moGoutte(o, p, dt, pluie, ros) {
  /* la goutte grossit au bout de la feuille, la feuille plie, la goutte part, la feuille remonte */ const F =
    -46 * (o.b - 0.42 * o.g) - 2.6 * o.vb;
  o.vb += F * dt;
  o.b += o.vb * dt;
  if (o.b > 1 || o.b < -1) {
    o.b = 0;
    o.vb = 0;
  }
  o.g += dt * (pluie ? 0.16 : ros > 0.3 ? 0.05 : -0.012) * o.r;
  o.g = Math.max(0, o.g);
  if (o.f > 0) {
    o.f -= dt;
    if (o.f <= 0) {
      o.f = 0;
      return 2;
    }
  }
  if (o.g > 1) {
    o.g = 0;
    o.f = 0.3;
    return 1;
  }
  return 0;
}

const moVa = (o, q, pas, tour) => {
  const d = Sphere.distance(o.p, q);
  if (d < 1e-5) return;
  _mo2.copy(q).addScaledVector(o.p, -q.dot(o.p)).normalize();
  o.h.lerp(_mo2, Math.min(1, tour)).addScaledVector(o.p, -o.p.dot(o.h)).normalize();
  o.p.addScaledVector(o.h, Math.min(pas, d)).normalize();
  o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
};
function moSaut(P, o) {
  const q = moLieu(P.c, 0.04) || P.c;
  commencerLEnvol(o, q, 0, clamp(Sphere.distance(o.p, q) * 16 + 0.25, 0.35, 0.8));
  o.st = 'saut';
}

/* ---------- le dessin ---------- */
function moPerle(M, x, y, z, s) {
  Dessin.attacher(_moN, M, x, y, z);
  pmSc(_moN, s);
  Dessin.ajouter(moGou, _moN);
  Dessin.attacher(_moN, M, x + 0.0022 * s, y + 0.0028 * s, z + 0.0026 * s);
  pmSc(_moN, s);
  Dessin.ajouter(moEcl, _moN);
}
function moBrin(l, now, neige) {
  const v = 0.06 * leVent * Math.sin(now * 1.7 + l.r * 40);
  Dessin.repereEn(l.p, l.h, moG(l.p) - 0.004, l.z * neige, v + l.b * 0.6, v * 0.5);
  _moM.copy(_zM);
  Dessin.ajouter(moFeu, _moM);
  if (l.g > 0.06) moPerle(_moM, 0, moArc.y - 0.001 - 0.005 * l.g, moArc.z, 0.35 + 0.85 * Math.cbrt(l.g));
  if (l.f > 0) {
    const t = 1 - l.f / 0.3;
    moPerle(_moM, 0, (moArc.y - 0.006) * (1 - t * t), moArc.z, 1.05);
  }
}

/* ---------- les mots ---------- */

petitsMondes.brancher();
