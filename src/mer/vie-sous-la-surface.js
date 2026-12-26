const _sm1 = new V3(),
  _sm2 = new V3(),
  _sm3 = new V3(),
  _smM = new THREE.Matrix4(),
  _smK = new THREE.Color();
const _smW = new Float32Array(7);
function smPoids(x, y, z, h) {
  const W = _smW,
    f = noise(x * 13 + 3, y * 13, z * 13),
    D = -h + 0.011 * f,
    n = Math.sin(x * 11 + 1.3) * Math.sin(y * 9 - 0.7) + Math.sin(z * 12 + x * 5) * 0.6 + 0.5 * f,
    l = 1 - Sphere.adoucir(0.022, 0.05, D),
    b = Sphere.adoucir(0.054, 0.086, D),
    m = clamp(1 - l - b, 0, 1),
    v = Sphere.adoucir(-0.45, 0.6, n);
  let c = 0;
  for (const S of recif.S) {
    const a = Math.hypot(x - S.p.x, y - S.p.y, z - S.p.z);
    c = Math.max(c, 1 - Sphere.adoucir(0.12, 0.3, a + 0.03 * f));
  }
  const e = 1 - 0.85 * c;
  W[0] = (l * (1 - v) + 0.1 + 0.5 * (1 - Sphere.adoucir(0.008, 0.02, D))) * e;
  W[1] = (l * v + 0.3 * m * v) * e;
  W[2] = (m * v + 0.16 * l * v * Sphere.adoucir(0.02, 0.035, D)) * e;
  W[3] = (m * (1 - v) + 0.12 * l) * e;
  W[4] = c;
  const a = Sphere.adoucir(0.076, 0.1, D);
  W[5] = b * (1 - 0.75 * a) * e;
  W[6] = b * a * e;
  let s = 0;
  for (let i = 0; i < 7; i++) s += W[i];
  for (let i = 0; i < 7; i++) W[i] /= s;
  return W;
}
/* [plante, part, taille min, taille max, combien, rayon de la touffe] */
const SMP = [
  [
    [5, 20, 0.8, 1.4],
    [2, 16, 0.4, 0.9],
    [7, 20, 0.6, 1.1, 2, 0.01],
    [6, 10, 0.8, 1.2],
    [1, 24, 0.45, 0.95, 3, 0.026]
  ],
  [
    [1, 76, 0.8, 1.7, 6, 0.018],
    [5, 9, 0.9, 1.4],
    [2, 6, 0.5, 0.9],
    [7, 9, 0.7, 1.2, 2, 0.012]
  ],
  [
    [0, 60, 0.75, 1.35, 5, 0.019],
    [2, 12, 0.7, 1.4],
    [7, 20, 0.8, 1.4, 3, 0.014],
    [1, 8, 0.7, 1.2, 3, 0.014]
  ],
  [
    [2, 26, 0.7, 1.5],
    [3, 28, 0.7, 1.3, 2, 0.013],
    [4, 16, 0.8, 1.3, 2, 0.01],
    [6, 16, 0.8, 1.4],
    [7, 14, 0.7, 1.3, 2, 0.012]
  ],
  [
    [3, 32, 0.7, 1.25, 2, 0.014],
    [4, 24, 0.7, 1.25, 2, 0.012],
    [7, 16, 0.7, 1.2, 2, 0.012],
    [2, 18, 0.6, 1.2],
    [5, 10, 0.9, 1.4]
  ],
  [
    [2, 32, 0.8, 1.8],
    [3, 34, 0.9, 1.7, 3, 0.016],
    [4, 22, 0.9, 1.6, 2, 0.013],
    [6, 12, 0.9, 1.5]
  ],
  [
    [2, 30, 0.7, 1.6],
    [4, 34, 0.9, 1.7, 2, 0.016],
    [5, 22, 0.9, 1.6],
    [6, 14, 0.9, 1.4]
  ]
];
const smTire = W => {
  let x = Math.random();
  for (let i = 0; i < 7; i++) if ((x -= W[i]) <= 0) return i;
  return 0;
};

/* la couleur du fond, et celle de l'eau au-dessus */
const SMC = ['#ecd9a2', '#86ab62', '#83803f', '#a39a8c', '#dcb79c', '#6f7fa0', '#454f7e'].map(c => new THREE.Color(c)),
  SMT = [
    [1.12, 1.07, 1.0],
    [0.7, 1.0, 0.8],
    [0.62, 0.82, 0.76],
    [0.92, 0.95, 0.97],
    [1.0, 1.1, 1.02],
    [0.84, 0.88, 1],
    [0.66, 0.72, 0.93]
  ];
function smSol(x, y, z, h, tc) {
  const g = clamp((-0.005 - h) / 0.012, 0, 1);
  if (g <= 0 || Math.abs(y) > POLE - 0.02) return;
  const W = smPoids(x, y, z, h);
  let r = 0,
    v = 0,
    b = 0;
  for (let i = 0; i < 7; i++) {
    const c = SMC[i],
      w = W[i];
    r += c.r * w;
    v += c.g * w;
    b += c.b * w;
  }
  tc.lerp(_smK.setRGB(r, v, b), 0.78 * g);
}
const smFd = new THREE.BufferAttribute(new Float32Array(waterGeo.attributes.position.count * 3).fill(1), 3);
waterGeo.setAttribute('aFd', smFd);

/* ---------- les bêtes ---------- */
const smLo = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 12, 9), '#6d4a33', Forme.place(0, 0, -0.015, 0.068, 0.062, 0.2)],
    [Forme.sphere(0.5, 10, 7), '#8a6447', Forme.place(0, -0.012, 0, 0.056, 0.048, 0.15)],
    [Forme.sphere(0.5, 11, 8), '#d9c0a0', Forme.place(0, 0.002, 0.1, 0.06, 0.056, 0.062)],
    [Forme.sphere(0.5, 8, 6), '#efe0c8', Forme.place(0, -0.006, 0.127, 0.036, 0.028, 0.026)],
    [Forme.sphere(0.0065, 6, 5), '#2a1c18', Forme.place(0, 0.002, 0.14)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0042, 6, 5), '#120d0c', Forme.place(k * 0.014, 0.013, 0.123)],
      [Forme.sphere(0.008, 6, 5), '#a98b6c', Forme.place(k * 0.025, 0.016, 0.094)],
      [Forme.sphere(0.5, 7, 5), '#4a3022', Forme.place(k * 0.02, -0.004, -0.125, 0.022, 0.012, 0.05)]
    ]),
    [Forme.sphere(0.5, 7, 5), '#5a3b29', Forme.place(0, 0, -0.13, 0.02, 0.014, 0.075)]
  ]),
  SMN.lo,
  0.0045
);
const smPa = Forme.enNombreAvecContour(
  Forme.assembler(
    [1, -1].flatMap(k => [
      [Forme.cylindre(0.0085, 0.007, 0.042, 6), '#5d3e2b', Forme.place(k * 0.019, -0.034, 0.048, 1, 1, 1, 1.2, 0, k * 0.5)],
      [Forme.sphere(0.0095, 6, 5), '#4a3022', Forme.place(k * 0.009, -0.042, 0.066)]
    ])
  ),
  SMN.lo,
  0.003
);
const smOu = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.015, 9, 7), '#5b3a78', Forme.place(0, 0.012, 0, 1, 0.8, 1)],
    ...Array.from({ length: 30 }, (_, i) => {
      const y = 1 - (1.75 * (i + 0.5)) / 30,
        a = i * 2.4,
        o = Math.sqrt(1 - y * y);
      return ocean.finir(
        Math.cos(a) * o * 0.012,
        0.012 + y * 0.01,
        Math.sin(a) * o * 0.012,
        Math.cos(a) * o,
        y,
        Math.sin(a) * o,
        0.023,
        0.0019,
        i % 3 ? '#7d55a0' : '#46295f',
        'x',
        1
      );
    })
  ]),
  SMN.our + SMN.lo,
  0.0022
);
const smPi = Forme.enNombreAvecContour(
  Forme.assembler([[Forme.sphere(0.013, 7, 5), '#8f9298', Forme.place(0, 0, 0, 1.2, 0.6, 1)]]),
  SMN.lo,
  0.0025
);
const smHi = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 9, 7), '#ffffff', Forme.place(0, 0.055, 0.001, 0.021, 0.036, 0.026)],
    [Forme.sphere(0.5, 8, 6), '#ffffff', Forme.place(0, 0.083, 0.003, 0.015, 0.022, 0.017)],
    [Forme.sphere(0.5, 8, 6), '#ffffff', Forme.place(0, 0.097, 0.009, 0.015, 0.015, 0.021)],
    [Forme.cylindre(0.0028, 0.0036, 0.017, 6), '#ffffff', Forme.place(0, 0.0945, 0.024, 1, 1, 1, 1.75)],
    ...[
      [0.036, 0, 0.0068],
      [0.026, -0.003, 0.0055],
      [0.017, -0.004, 0.0046],
      [0.009, -0.001, 0.0038],
      [0.005, 0.005, 0.0033],
      [0.008, 0.011, 0.0028],
      [0.014, 0.011, 0.0023]
    ].map(([y, z, r]) => [Forme.sphere(r, 6, 5), '#ffffff', Forme.place(0, y, z)]),
    ...[0, 1, 2].map(i => [
      Forme.cone(0.0028, 0.009, 4),
      '#ffe9b0',
      Forme.place(0, 0.109 - i * 0.003, 0.004 - i * 0.006, 1, 1, 1, -0.35 * i)
    ]),
    ...[0, 1, 2, 3].map(i => [
      Forme.cylindre(0.0112 - i * 0.0006, 0.0112 - i * 0.0006, 0.0016, 8),
      '#e9c27a',
      Forme.place(0, 0.066 - i * 0.008, 0.001, 1, 1, 1.18)
    ]),
    [Forme.boite(0.0015, 0.017, 0.012), '#ffe9b0', Forme.place(0, 0.058, -0.017)],
    ...[1, -1].map(k => [Forme.sphere(0.0026, 6, 5), '#17120f', Forme.place(k * 0.0068, 0.1, 0.013)])
  ]),
  SMN.hip,
  0.002
);
const smGo = recif.formeDePoisson(
    0.115,
    0.046,
    0.022,
    '#f4d25c',
    '#ffe9a4',
    [0.012, 0.002, -0.009].map(y => [Forme.sphere(0.5, 8, 4), '#5aa6d8', Forme.place(0, y, 0.002, 0.0226, 0.0035, 0.1)]),
    0.004,
    SMN.gor
  ),
  smAll = [smLo, smPa, smOu, smPi, smHi, smGo],
  smCo = ['#f2b233', '#e8874a', '#f0d36a', '#c98bd0', '#e06a6a'].map(c => new THREE.Color(c));

const smVers = (o, q, pas) => {
  const d = Sphere.distance(o.p, q);
  if (d < 1e-4) return d;
  _sm3.copy(q).addScaledVector(o.p, -q.dot(o.p)).normalize();
  o.h
    .lerp(_sm3, Math.min(1, pas * 60))
    .addScaledVector(o.p, -o.p.dot(o.h))
    .normalize();
  o.p.lerp(q, Math.min(1, pas / d)).normalize();
  return d;
};
const smLibre = o => sousLaSurface.L.every(l => l.cib !== o);

const smPr = (p, r, g) => (plongee.k > 0.8 ? clamp((_oa.copy(p).multiplyScalar(r).distanceTo(camera.position) - g) / 0.16, 0.001, 1) : 1);

const _smC = new THREE.Color('#fff2c4'),
  SMX = {
    flotte: 'La loutre de mer flotte sur le dos, enroulée dans une algue pour ne pas dériver',
    radeau: 'Elles dorment en se tenant par la patte, pour rester ensemble',
    mange: 'Elle pose la pierre sur son ventre et casse l’oursin dessus',
    toilette: 'Elle fait sa toilette. C’est sa fourrure qui lui tient chaud',
    nage: 'La loutre de mer repère quelque chose, en bas',
    plonge: 'Elle descend chercher un oursin',
    remonte: 'Elle remonte',
    cache: 'Quelque chose de grand est passé. Elles se cachent dans la forêt'
  };

sousLaSurface.brancher();
