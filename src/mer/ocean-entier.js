/* ================= v72 : l'océan entier =================
   Le fond vit partout, plus seulement au récif : herbiers près des côtes, forêts de laminaires, tombants à gorgones, cheminées des grands fonds.
   Et la mer a ses chasseurs : requins, orques, thons, barracudas, poulpes. Chacun chasse, et se défend, à plusieurs quand il le peut :
   le carrousel et la vague des orques, la parabole des thons, le tourbillon des barracudas (Couzin), la file et la rosace des langoustes, le filet de bulles des baleines. */

const FOND_MARIN = SUR_TELEPHONE
  ? { fl: 2100, vis: 0.7, bar: 26, req: 2, orq: 4, thon: 9, poul: 2, ang: 3, nang: 14, lan: 7, gr: 60 }
  : { fl: 4600, vis: 1.25, bar: 48, req: 3, orq: 4, thon: 13, poul: 3, ang: 4, nang: 22, lan: 9, gr: 120 };

/* --- la flore et les pierres : blanches de base, teintées une à une --- */
const ocFM = (() => {
  const n = k => Math.round(k * FOND_MARIN.vis),
    W = '#ffffff',
    G = '#dfe6da';
  const lam = [
    recif.branche(0, -0.03, 0, 0.02, 1, 0, 0.27, 0.006, 0.005, '#c9c39a', 4),
    recif.branche(0.005, 0.23, 0, -0.03, 1, 0.02, 0.27, 0.005, 0.003, '#c9c39a', 4)
  ];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      y = 0.05 + i * 0.043;
    lam.push([
      Forme.sphere(0.5, 5, 4),
      i % 2 ? W : G,
      new THREE.Matrix4()
        .makeTranslation(Math.cos(a) * 0.035, y, Math.sin(a) * 0.035)
        .multiply(new THREE.Matrix4().makeRotationY(-a))
        .multiply(new THREE.Matrix4().makeRotationZ(0.75))
        .multiply(new THREE.Matrix4().makeScale(0.085, 0.012, 0.026))
    ]);
  }
  const her = Array.from({ length: 8 }, (_, i) => {
    const a = i * 2.4,
      o = 0.012 + 0.004 * i;
    return ocean.finir(
      Math.cos(a) * o,
      -0.01,
      Math.sin(a) * o,
      Math.cos(a) * 0.25,
      1,
      Math.sin(a) * 0.25,
      0.11 + (i % 3) * 0.035,
      0.007,
      i % 2 ? W : G,
      'x',
      0.5
    );
  });
  const gor = [recif.branche(0, -0.03, 0, 0, 1, 0, 0.07, 0.012, 0.009, G)];
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.3;
    gor.push(recif.branche(0, 0.03, 0, Math.sin(a), Math.cos(a), 0, 0.2 - Math.abs(i) * 0.016, 0.0052, 0.0028, W, 5));
    gor.push(
      recif.branche(Math.sin(a) * 0.09, 0.03 + Math.cos(a) * 0.09, 0, Math.sin(a + 0.55), Math.cos(a + 0.55), 0, 0.07, 0.0036, 0.002, W, 5)
    );
    gor.push(
      recif.branche(Math.sin(a) * 0.13, 0.03 + Math.cos(a) * 0.13, 0, Math.sin(a - 0.5), Math.cos(a - 0.5), 0, 0.05, 0.003, 0.0018, W, 5)
    );
  }
  return [
    teintesDuRecif.balancer(Forme.enNombreAvecContour(Forme.assembler(lam), n(150), 0), 0.32),
    teintesDuRecif.balancer(Forme.enNombreAvecContour(Forme.assembler(her), n(190), 0), 1.6),
    Forme.enNombreAvecContour(
      Forme.assembler([
        [new THREE.DodecahedronGeometry(0.1), '#b9b6b0', Forme.placeSimple(0, 0.03, 0, 1.15, 0.75, 0.95, 0.3)],
        [new THREE.DodecahedronGeometry(0.062), '#cbc7bf', Forme.placeSimple(0.095, 0.012, 0.05, 1, 0.8, 1, 0.8)],
        [Forme.sphere(0.07, 7, 4), '#8fae7a', Forme.placeSimple(-0.01, 0.085, 0, 1.1, 0.3, 0.9)]
      ]),
      n(80),
      0.007
    ),
    teintesDuRecif.balancer(Forme.enNombreAvecContour(Forme.assembler(gor), n(120), 0), 0.7),
    Forme.enNombreAvecContour(
      Forme.assembler(
        [
          [-0.03, 0, 0.13],
          [0.028, 0.015, 0.17],
          [0.004, -0.035, 0.1]
        ].flatMap(([x, z, h]) => [
          [Forme.cylindre(0.024, 0.016, h, 8), W, Forme.placeSimple(x, h / 2 - 0.02, z)],
          [Forme.cylindre(0.015, 0.015, 0.006, 7), '#5b4058', Forme.placeSimple(x, h - 0.018, z)]
        ])
      ),
      n(80),
      0.006
    ),
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.016, 6, 4), W, Forme.placeSimple(0, 0.008, 0, 1, 0.55, 1)],
        ...[0, 1, 2, 3, 4].map(i => {
          const a = (i * TAU) / 5;
          return ocean.finir(0, 0.006, 0, Math.cos(a), 0, Math.sin(a), 0.052, 0.014, W, 'y', 0.5);
        })
      ]),
      n(50),
      0.004
    ),
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.024, 8, 5), '#6d5878', Forme.placeSimple(0, 0.016, 0, 1, 0.75, 1)],
        ...Array.from({ length: 22 }, (_, i) => {
          const y = (i + 0.5) / 22,
            a = i * 2.4,
            o = Math.sqrt(1 - y * y);
          return ocean.finir(
            Math.cos(a) * o * 0.02,
            0.016 + y * 0.014,
            Math.sin(a) * o * 0.02,
            Math.cos(a) * o,
            y,
            Math.sin(a) * o,
            0.034,
            0.0028,
            W,
            'x',
            1
          );
        })
      ]),
      n(46),
      0
    ),
    teintesDuRecif.balancer(
      Forme.enNombreAvecContour(
        Forme.assembler(
          Array.from({ length: 6 }, (_, i) => {
            const a = i * 1.05;
            return [
              Forme.sphere(0.5, 6, 4),
              i % 2 ? W : G,
              new THREE.Matrix4()
                .makeRotationY(-a)
                .multiply(new THREE.Matrix4().makeTranslation(0.03, 0.035, 0))
                .multiply(new THREE.Matrix4().makeRotationZ(0.95))
                .multiply(new THREE.Matrix4().makeScale(0.09, 0.012, 0.055))
            ];
          })
        ),
        n(80),
        0
      ),
      2.2
    ),
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.05, 0.11, 0.16, 7), '#8d857c', Forme.placeSimple(0, 0.05, 0)],
        [Forme.cylindre(0.03, 0.05, 0.16, 7), '#6f6862', Forme.placeSimple(0.008, 0.19, 0)],
        [Forme.cylindre(0.02, 0.024, 0.02, 7), '#2b2624', Forme.placeSimple(0.008, 0.275, 0)],
        [Forme.cylindre(0.022, 0.045, 0.13, 6), '#7c746c', Forme.placeSimple(0.085, 0.04, 0.03)],
        ...Array.from({ length: 9 }, (_, i) => {
          const a = i * 0.7,
            o = 0.1 + (i % 3) * 0.015;
          return [
            [Forme.cylindre(0.006, 0.006, 0.08 + (i % 4) * 0.015, 5), '#f4efe6', Forme.placeSimple(Math.cos(a) * o, 0.03, Math.sin(a) * o)],
            [
              Forme.sphere(0.011, 6, 5),
              '#e0353d',
              Forme.placeSimple(Math.cos(a) * o, 0.078 + (i % 4) * 0.008, Math.sin(a) * o, 0.8, 1.5, 0.8)
            ]
          ];
        }).flat()
      ]),
      6,
      0.007
    )
  ];
})();
const ocFH = [0.5, 0.13, 0.1, 0.2, 0.16, 0.02, 0.05, 0.08, 0.3],
  ocCF = [
    ['#7d8f2e', '#93992f', '#6f7f2b', '#a18a34'],
    ['#5fae4e', '#79c05a', '#4d9a55'],
    ['#a59f97', '#8f9298', '#b3a48f'],
    ['#d9548a', '#f0803c', '#b45fd0', '#f2c14a'],
    ['#f2c63d', '#c779dd', '#ff8f6b'],
    ['#ff7a45', '#e2476b', '#ffc05a', '#8f6fe0'],
    ['#55355f', '#7a2f49', '#30344f'],
    ['#b8405a', '#78b84a', '#c46a8e'],
    ['#ffffff']
  ].map(L => L.map(c => new THREE.Color(c)));
/* --- les bêtes --- */
const ocRqM = (() => {
  const G = '#7b8a99',
    P = [
      [Forme.sphere(0.5, 14, 10), G, Forme.placeSimple(0, 0.006, 0.02, 0.125, 0.135, 0.6)],
      [Forme.sphere(0.5, 12, 8), '#eef2f4', Forme.placeSimple(0, -0.018, 0.03, 0.108, 0.1, 0.55)],
      [Forme.sphere(0.5, 8, 6), G, Forme.placeSimple(0, 0.008, -0.24, 0.05, 0.06, 0.3)],
      ocean.finir(0, 0.055, 0.03, 0, 1, -0.55, 0.135, 0.058, G),
      ocean.finir(0, 0.03, -0.2, 0, 1, -0.8, 0.04, 0.02, G),
      ocean.finir(0, 0.01, -0.35, 0, 1, -0.75, 0.17, 0.042, G),
      ocean.finir(0, 0.01, -0.35, 0, -1, -0.8, 0.095, 0.032, G),
      ...[1, -1].flatMap(k => [
        ocean.finir(k * 0.045, -0.018, 0.09, k, -0.3, -0.6, 0.19, 0.042, G, 'y', 0.16),
        ocean.finir(k * 0.022, -0.03, -0.14, k, -0.4, -0.8, 0.06, 0.02, G, 'y', 0.2),
        [Forme.sphere(0.0085, 6, 5), '#0f1318', Forme.placeSimple(k * 0.047, 0.014, 0.235)],
        ...[0, 1, 2, 3].map(i => [
          Forme.boite(0.004, 0.036, 0.004),
          '#4f5c69',
          Forme.placeSimple(k * (0.0605 - i * 0.0004), 0.004, 0.135 - i * 0.013)
        ])
      ]),
      [Forme.sphere(0.5, 8, 4), '#5a3540', Forme.placeSimple(0, -0.05, 0.215, 0.05, 0.008, 0.032)]
    ];
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), FOND_MARIN.req, 0.007), 'Q', { hip: 0.34 });
})();
const ocOrM = (() => {
  const N = '#161a22',
    W = '#f6f8f9',
    P = [
      [Forme.sphere(0.5, 14, 10), N, Forme.placeSimple(0, 0, 0.02, 0.245, 0.255, 0.98)],
      [Forme.sphere(0.5, 12, 8), W, Forme.placeSimple(0, -0.034, 0.06, 0.205, 0.2, 0.84)],
      [Forme.sphere(0.5, 8, 6), N, Forme.placeSimple(0, 0.002, -0.38, 0.09, 0.09, 0.36)],
      [Forme.sphere(0.5, 10, 7), N, Forme.placeSimple(0, 0.025, 0.13, 0.238, 0.2, 0.72)],
      ocean.finir(0, 0.1, -0.01, 0, 1, -0.28, 0.27, 0.062, N),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.5, 8, 6), W, Forme.placeSimple(k * 0.094, 0.047, 0.285, 0.03, 0.045, 0.1)],
        [Forme.sphere(0.5, 8, 5), '#9aa3ad', Forme.placeSimple(k * 0.045, 0.094, -0.13, 0.08, 0.035, 0.15)],
        ocean.finir(k * 0.08, -0.05, 0.2, k, -0.35, -0.5, 0.2, 0.062, N, 'y', 0.2),
        ocean.finir(k * 0.01, 0.002, -0.54, k, 0, -0.55, 0.19, 0.062, N, 'y', 0.16),
        [Forme.sphere(0.009, 6, 5), '#05070a', Forme.placeSimple(k * 0.105, 0.012, 0.335)]
      ])
    ];
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), FOND_MARIN.orq, 0.01), 'S', { hip: 0.5 });
})();
const ocThM = recif.formeDePoisson(
  0.24,
  0.078,
  0.06,
  '#2d5d92',
  '#f0c531',
  [
    [Forme.sphere(0.5, 9, 6), '#dfe8ee', Forme.placeSimple(0, -0.012, 0.004, 0.057, 0.06, 0.225)],
    ...[-0.05, -0.068, -0.084].flatMap(z => [
      ocean.finir(0, 0.022, z, 0, 1, -0.8, 0.018, 0.006, '#f0c531'),
      ocean.finir(0, -0.02, z, 0, -1, -0.8, 0.018, 0.006, '#f0c531')
    ])
  ],
  0.005,
  FOND_MARIN.thon
);
const ocBaM = recif.formeDePoisson(
  0.21,
  0.032,
  0.026,
  '#c3d0d8',
  '#4d5b68',
  [
    [Forme.sphere(0.5, 8, 5), '#5f7484', Forme.placeSimple(0, 0.006, 0, 0.023, 0.024, 0.2)],
    [Forme.cone(0.008, 0.05, 5), '#a9b7c1', Forme.placeSimple(0, -0.002, 0.112, 1, 1, 0.9, Math.PI / 2)],
    ...[-0.045, -0.02, 0.005, 0.03].map(z => recif.bancEn(0.21, 0.032, 0.026, z, '#46535f', 0.03, 1.02))
  ],
  0,
  FOND_MARIN.bar
);
const ocPoM = (() => {
  const C = '#ffffff',
    P = [
      [Forme.sphere(0.5, 10, 8), C, Forme.placeSimple(0, 0.062, -0.035, 0.075, 0.07, 0.105, 0.5)],
      [Forme.sphere(0.5, 9, 7), C, Forme.placeSimple(0, 0.038, 0.012, 0.058, 0.05, 0.055)],
      [Forme.sphere(0.012, 7, 5), '#fff6d8', Forme.placeSimple(0.022, 0.06, 0.024)],
      [Forme.sphere(0.012, 7, 5), '#fff6d8', Forme.placeSimple(-0.022, 0.06, 0.024)],
      [Forme.boite(0.011, 0.004, 0.004), '#15110f', Forme.placeSimple(0.024, 0.062, 0.034)],
      [Forme.boite(0.011, 0.004, 0.004), '#15110f', Forme.placeSimple(-0.024, 0.062, 0.034)]
    ];
  let t = 'BBBBBB';
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * TAU) / 8,
      c = Math.cos(a),
      s = Math.sin(a);
    P.push(
      recif.branche(c * 0.015, 0.03, s * 0.015, c, -0.35, s, 0.055, 0.013, 0.009, C, 6),
      recif.branche(c * 0.066, 0.011, s * 0.066, c, 0.02, s, 0.05, 0.009, 0.005, C, 5),
      recif.branche(c * 0.114, 0.012, s * 0.114, c * 0.7 - s * 0.7, 0.45, s * 0.7 + c * 0.7, 0.03, 0.005, 0.002, C, 5)
    );
    t += 'LLL';
  }
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), FOND_MARIN.poul, 0.005), t, { hip: 0.035 });
})();
const ocAnM = teintesDuRecif.balancer(
  Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => recif.branche(0, i * 0.038, 0, 0, 1, 0, 0.04, 0.0055, 0.0055, i % 2 ? '#f5edd8' : '#dcc9a0', 6)),
      recif.branche(0, 0.188, 0, 0, 1, 0.5, 0.03, 0.0055, 0.006, '#f5edd8', 6),
      [Forme.sphere(0.0078, 7, 5), '#f5edd8', Forme.placeSimple(0, 0.217, 0.019, 0.85, 0.8, 1.5)],
      [Forme.sphere(0.0026, 5, 4), '#15110f', Forme.placeSimple(0.0056, 0.221, 0.025)],
      [Forme.sphere(0.0026, 5, 4), '#15110f', Forme.placeSimple(-0.0056, 0.221, 0.025)]
    ]),
    FOND_MARIN.ang * FOND_MARIN.nang,
    0.0016
  ),
  1.1
);
const ocLaM = (() => {
  const C = '#d2582f',
    D = '#a93d22',
    P = [
      [Forme.sphere(0.5, 9, 7), C, Forme.placeSimple(0, 0.02, 0.022, 0.034, 0.032, 0.06)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.5, 8, 6),
        i % 2 ? D : C,
        Forme.placeSimple(0, 0.018 - i * 0.001, -0.012 - i * 0.012, 0.03 - i * 0.0025, 0.025 - i * 0.002, 0.02)
      ]),
      [Forme.sphere(0.5, 7, 4), C, Forme.placeSimple(0, 0.012, -0.066, 0.044, 0.006, 0.026)],
      ...[1, -1].flatMap(k => [
        recif.branche(k * 0.008, 0.028, 0.046, k * 0.45, 0.55, 1, 0.11, 0.0022, 0.0008, D, 4),
        recif.branche(k * 0.005, 0.03, 0.048, k * 0.15, 0.8, 1, 0.035, 0.0014, 0.0007, D, 4),
        [Forme.sphere(0.0045, 6, 4), '#15110f', Forme.placeSimple(k * 0.009, 0.034, 0.044)]
      ])
    ];
  let t = 'B'.repeat(P.length);
  for (const k of [1, -1])
    for (let i = 0; i < 4; i++) {
      P.push(recif.branche(k * 0.012, 0.018, 0.034 - i * 0.011, k, -0.42, (1.5 - i) * 0.25, 0.04, 0.0026, 0.0014, D, 4));
      t += 'L';
    }
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), FOND_MARIN.lan, 0.0016), t, { hip: 0.018 });
})();
const ocGrM = Forme.enNombreAvecContour(
  Forme.assembler([[Forme.sphere(0.5, 7, 5), '#ffffff', Forme.placeSimple(0, 0, 0)]]),
  FOND_MARIN.gr,
  0
);
const ocTous = [...ocFM, ocRqM, ocOrM, ocThM, ocBaM, ocPoM, ocAnM, ocLaM, ocGrM];
const _oa = new V3(),
  _ob = new V3(),
  _oc = new V3(),
  ocCo = new THREE.Color(),
  ocCd = new THREE.Color(),
  ocSable = new THREE.Color('#cdbb8a');
const okOc = (q, h = -0.03) => Planete.altitude(q) < h && !Planete.estPolaire(q);

function ocStart() {
  ocean.recommencer();
  store.get('czEau').then(v => {
    if (v) plongee.vu = 1;
  });
  if (!recif.on && !alliances.on) return;
  ocean.on = 1;
  sousLaSurface.semer();
  if (0)
    for (let i = 0; i < 0; i++) {
      const q = Sphere.lieuAuHasard(),
        h = Planete.altitude(q);
      if (h > -0.013) continue;
      if (Planete.estPolaire(q)) {
        if (Math.random() < 0.3) ocean.poser(pick([2, 5, 6, 5]), q, rnd(0.8, 1.3));
        continue;
      }
      const n = ocean.nombre(q),
        x = Math.random(),
        tas = (k, m, r, a, b) => {
          for (let j = 0; j < m; j++) ocean.poser(k, Sphere.decaler(q, r * Math.sqrt(Math.random()), rnd(0, TAU), new V3()), rnd(a, b));
        };
      if (h > -0.034) {
        if (n > 0.15) {
          if (x < 0.8) tas(1, 6, 0.016, 0.9, 1.7);
          else ocean.poser(5, q, rnd(0.9, 1.4));
        } else
          x < 0.3
            ? ocean.poser(5, q, rnd(0.9, 1.5))
            : x < 0.55
              ? ocean.poser(2, q, rnd(0.5, 1))
              : x < 0.8
                ? tas(7, 2, 0.008, 0.7, 1.2)
                : ocean.poser(6, q, rnd(0.8, 1.3));
      } else if (h > -0.068) {
        if (n > 0) {
          if (x < 0.72) {
            tas(0, 5, 0.017, 0.8, 1.35);
            if (x < 0.2) ocean.poser(2, q, rnd(0.8, 1.4));
          } else tas(7, 3, 0.012, 0.8, 1.4);
        } else {
          if (x < 0.35) {
            ocean.poser(2, q, rnd(0.7, 1.5));
            tas(3, 2, 0.011, 0.8, 1.3);
          } else if (x < 0.6) tas(3, 2, 0.01, 0.8, 1.4);
          else if (x < 0.8) tas(4, 2, 0.009, 0.8, 1.3);
          else ocean.poser(6, q, rnd(0.8, 1.4));
        }
      } else {
        if (x < 0.4) {
          ocean.poser(2, q, rnd(0.8, 1.8));
          if (x < 0.2) tas(4, 2, 0.012, 0.9, 1.6);
        } else if (x < 0.7) tas(3, 3, 0.013, 1, 1.7);
        else x < 0.85 ? ocean.poser(4, q, rnd(1, 1.7)) : ocean.poser(5, q, rnd(1, 1.6));
      }
    }
  for (let i = 0; i < 4; i++) {
    const q = Sphere.chercherLieu(
      q => okOc(q, -0.07) && ocean.estLoin(q) && ocean.fl.every(f => f.k !== 8 || f.p.dot(q) < Math.cos(0.2)),
      900
    );
    if (q) {
      ocean.poser(8, q, rnd(1, 1.5));
      if (i < 2) ocean.poser(8, Sphere.decaler(q, 0.016, i, new V3()), rnd(0.6, 0.9));
    }
  }
  ocean.sm = ocean.fl.filter(f => f.k === 8);
  const pl = (h, far, o) =>
    Sphere.chercherLieu(
      q => okOc(q, h) && ocean.estLoin(q) && [...ocean.Q, ocean.K, ocean.T, ocean.B].every(e => !e || e.p.dot(q) < Math.cos(far)),
      700,
      o,
      o ? 1 : undefined
    ) || Sphere.chercherLieu(q => okOc(q, h), 900);
  for (let i = 0; i < FOND_MARIN.req; i++) {
    const p = pl(-0.045, 0.6);
    if (p)
      ocean.Q.push(
        new Requin({
          p,
          h: Sphere.capAuHasard(p),
          r: R - 0.3,
          st: 'rode',
          f: rnd(15, 50),
          t: 0,
          w: rnd(0, 9),
          sp: 0.012,
          id: i,
          vir: 0,
          pit: 0,
          sf: rnd(5, 20)
        })
      );
  }
  {
    let p = pl(-0.05, 0.5);
    if (vieDesManchots.C) {
      /* les orques vivent dans la mer des phoques, si elle est assez grande */ const Q = ocean.bassin(vieDesManchots.C.sea, -0.014),
        F = Q.filter(i => Planete.altitude(Planete.directionDuPoint(i, _oa)) < -0.038);
      if (Q.length > 24 && F.length > 3) {
        p = Planete.directionDuPoint(pick(F), new V3());
      }
    }
    if (p) {
      const K = (ocean.K = new Orque({
        p,
        h: Sphere.capAuHasard(p),
        r: R - 0.3,
        st: 'voyage',
        cd: rnd(20, 40),
        t: 0,
        br: 6,
        sp: 0.017,
        M: [],
        a: 0
      }));
      for (let i = 0; i < FOND_MARIN.orq; i++)
        K.M.push({
          p: p.clone(),
          h: K.h.clone(),
          r: R - 0.3,
          i,
          z: [1, 0.86, 0.9, 0.5][i],
          w: i,
          b: -1,
          sp: 0.017,
          vir: 0,
          pit: 0,
          dx: [0, 0.062, -0.06, 0.03][i],
          dy: [0, -0.03, -0.045, -0.055][i]
        });
    }
  }
  {
    const p = pl(-0.04, 0.4);
    if (p) {
      const E = (ocean.T = new Thon({ p, h: Sphere.capAuHasard(p), st: 'croise', cd: rnd(20, 45), t: 0, sp: 0.022, F: [], ps: 0 }));
      for (let i = 0; i < FOND_MARIN.thon; i++)
        E.F.push({
          loc: 1,
          p: Sphere.decaler(p, 0.02, i, new V3()),
          h: E.h.clone(),
          r: R - 0.3,
          i,
          w: rnd(0, 9),
          sp: 0.02,
          vir: 0,
          pit: 0,
          z: rnd(0.9, 1.12)
        });
    }
  }
  {
    const p =
      Sphere.chercherLieu(
        q =>
          okOc(q, -0.055) &&
          recif.S.every(S => S.p.dot(q) < Math.cos(0.24)) &&
          [0, 1, 2, 3, 4, 5].every(i => Planete.altitude(Sphere.decaler(q, 0.05, i, _oa)) < -0.045),
        2500
      ) || pl(-0.05, 0.2);
    if (p) {
      Sphere.repere(p);
      const B = (ocean.B = new Barracuda({
        p: p.clone(),
        h: Sphere.capAuHasard(p),
        u: _b1.clone(),
        v: _b2.clone(),
        st: 'spire',
        t: rnd(60, 90),
        sens: Math.random() < 0.5 ? 1 : -1,
        F: [],
        rot: 0,
        pol: 0,
        seen: 0
      }));
      for (let i = 0; i < FOND_MARIN.bar; i++) {
        const a = rnd(0, TAU),
          o = rnd(0.15, 0.4);
        B.F.push({
          x: Math.cos(a) * o,
          y: Math.sin(a) * o,
          z: rnd(0.12, 0.5),
          a,
          w: rnd(0, 9),
          g: i / FOND_MARIN.bar,
          sp: 0,
          vz: 0,
          d: rnd(-0.03, 0.03),
          s: rnd(0.85, 1.15),
          vir: 0
        });
      }
    }
  }
  for (let i = 0; i < FOND_MARIN.poul; i++) {
    const f = ocean.fl.filter(f => f.k === 2 && Planete.altitude(f.p) > -0.07 && !Planete.estPolaire(f.p)),
      q = f.length ? pick(f).p : pl(-0.035, 0.1);
    if (q) {
      const p = Sphere.decaler(q, 0.012, rnd(0, TAU), new V3());
      ocean.P.push(
        new Poulpe({ p, h: Sphere.capAuHasard(p), st: 'cache', t: rnd(6, 20), k: 1, c: 1, w: rnd(0, 9), r: 0, up: 0, moving: 0 })
      );
    }
  }
  for (let i = 0; i < FOND_MARIN.ang; i++) {
    const q = Sphere.chercherLieu(q => {
      const h = Planete.altitude(q);
      return (
        h < -0.026 &&
        h > -0.055 &&
        !Planete.estPolaire(q) &&
        ocean.estLoin(q) &&
        ocean.nombre(q) < 0.1 &&
        ocean.A.every(a => a.p.dot(q) < Math.cos(0.3))
      );
    }, 1500);
    if (!q) continue;
    Sphere.repere(q);
    const A = { p: q, u: _b1.clone(), v: _b2.clone(), a: rnd(0, TAU), F: [] };
    for (let j = 0; j < FOND_MARIN.nang; j++) {
      const o = 0.2 * Math.sqrt((j + 0.5) / FOND_MARIN.nang),
        a = j * 2.4,
        p = _oa
          .copy(q)
          .addScaledVector(A.u, ((Math.cos(a) * o) / R) * 1.8)
          .addScaledVector(A.v, ((Math.sin(a) * o) / R) * 1.8)
          .normalize()
          .clone();
      A.F.push({ p, r: ocean.sol(p), e: 1, t: 0, z: rnd(0.85, 1.25), ph: rnd(0, 9) });
    }
    ocean.A.push(A);
    ocean.fl = ocean.fl.filter(f => f.p.dot(q) < Math.cos(0.045));
  }
  {
    const f = ocean.fl.filter(
        f => f.k === 2 && Planete.altitude(f.p) < -0.03 && Planete.altitude(f.p) > -0.075 && !Planete.estPolaire(f.p)
      ),
      q = f.length ? pick(f).p : null;
    if (q) {
      const p = Sphere.decaler(q, 0.014, 1, new V3()),
        L = (ocean.L = new Langouste({ p, h: Sphere.capAuHasard(p), st: 'repos', t: rnd(8, 25), F: [], ro: 0 }));
      for (let i = 0; i < FOND_MARIN.lan; i++) {
        const o = Sphere.decaler(p, 0.004 + 0.0045 * Math.sqrt(i), i * 2.4, new V3());
        L.F.push({ p: o, h: Sphere.capAuHasard(o), w: rnd(0, 9), v: 0 });
      }
    }
  }
}
/* la route par la mer : quand une terre barre la ligne droite, on cherche un passage d'eau en eau (parcours en largeur sur le maillage) */

/* chaque orque a sa place : à côté du groupe, sur la ronde, ou dans la ligne d'attaque */

function ocSim(dt) {
  if (!ocean.on || relief.play) return;
  ocean.vivreRequins(dt);
  ocean.vivreOrques(dt);
  ocean.vivreThons(dt);
  ocean.vivreBarracudas(dt);
  ocean.vivrePoulpes(dt);
  ocean.vivreAnguilles(dt);
  ocean.vivreLangoustes(dt);
  ocean.vivreBaleines(dt);
  for (const f of ocean.sm)
    if (f.p.dot(contemplation.vc) > Math.cos(0.3) && Math.random() < dt * (SUR_TELEPHONE ? 1.4 : 2.6))
      ocean.bulles(
        f.p,
        f.r + 0.27 * f.z,
        0.03,
        Math.random() < 0.6 ? '#4a4450' : '#6b6470',
        rnd(3, 4.6),
        0.11,
        Sphere.capAuHasard(f.p),
        0.0004
      );
  for (const g of ocean.G) {
    g.t += dt;
    g.r += g.vr * dt;
    if (g.h) g.p.addScaledVector(g.h, g.v * dt).normalize();
    if (g.r > R - 0.01) g.t = g.l;
  }
  if (ocean.G.length) ocean.G = ocean.G.filter(g => g.t < g.l);
  /* le relief bouge (érosion) : on repose un peu de fond à chaque pas */
  if (ocean.fl.length)
    for (let i = 0; i < 6; i++) {
      const f = ocean.fl[(ocean.ck = (ocean.ck + 1) % ocean.fl.length)];
      if (Math.abs(ocean.sol(f.p) - f.r) > 0.012) ocean.matiere(f);
    }
}

function ocFrame(rdt, now) {
  const L = [ocRqM, ocOrM, ocThM, ocBaM, ocPoM, ocAnM, ocLaM, ocGrM];
  for (const m of L) m.count = 0;
  if (!ocean.on || relief.play) {
    if (ocean.key !== '') {
      ocean.key = '';
      for (const m of ocFM) m.count = 0;
    }
    return;
  }
  teintesDuRecif.value = now;
  const vc = contemplation.vc,
    cv = Math.cos(0.95),
    pl = plongee.k > 0.8,
    k9 = Math.min(1, rdt * 9);
  {
    const z = plongee.k > 0 ? 0 : clamp((15 - positionDeVue.d) / 2, 0, 1);
    if (z > 0 && okOc(faceAuCiel, -0.012)) vagues.r.value[2].set(faceAuCiel.x, faceAuCiel.y, faceAuCiel.z, 0.19 * z);
    else vagues.r.value[2].w = Math.max(0, vagues.r.value[2].w - rdt * 0.3);
  }
  ocean.peuplerLaFlore();
  const nage = (m, e, sc, am, o = {}) => {
    if (e.p.dot(vc) < cv) return;
    if (!e.vp || e.vp.dot(e.p) < 0.9995) {
      e.vp = e.p.clone();
      e.vr = e.r;
      e.vh = e.h.clone();
    } else {
      Dessin.suivreLeSol(e.vp, e.p, k9);
      e.vr += (e.r - e.vr) * k9;
      e.vh.lerp(e.h, k9).normalize();
    }
    let s = sc;
    if (pl) s *= clamp((_oa.copy(e.vp).multiplyScalar(e.vr).distanceTo(camera.position) - 0.12 * (o.g || 1)) / 0.2, 0.001, 1);
    const i = m.count++;
    Dessin.repereEn(
      e.vp,
      e.vh,
      e.vr + 0.006 * Math.sin(now * 1.3 + (e.w || 0) * 0.1),
      s,
      (e.pit || 0) + (o.p || 0),
      clamp((e.vir || 0) * -0.4, -0.5, 0.5),
      o.y || 0
    );
    m.setMatrixAt(i, _zM);
    rgSet(m, i, -(e.w || 0) * (o.f || 1), am, 0, 0);
  };
  for (const s of ocean.Q) nage(ocRqM, s, 0.92, 0.03 + s.v * 0.35, { f: 1.1, g: 2.5, p: s.gob > 0 ? -0.25 : 0 });
  if (ocean.K)
    for (const m of ocean.K.M) nage(ocOrM, m, m.z * 0.88, 0.035 + m.sp * 0.5 + (m.claq > 0 ? 0.16 * m.claq : 0), { f: 0.8, g: 3.4 });
  if (ocean.T) for (const m of ocean.T.F) nage(ocThM, m, m.z, 0.012, { f: 2.6, p: m.je > 0 ? -0.3 : 0 });
  const B = ocean.B;
  if (B && B.p.dot(vc) > cv) {
    for (const f of B.F) {
      _oa
        .copy(B.p)
        .addScaledVector(B.u, f.x / R)
        .addScaledVector(B.v, f.y / R)
        .normalize();
      if (!f.vp) f.vp = _oa.clone();
      else f.vp.lerp(_oa, k9).normalize();
      f.va = (f.va ?? f.a) + recif.angle(f.a - (f.va ?? f.a)) * k9;
      _ob.set(0, 0, 0).addScaledVector(B.u, Math.cos(f.va)).addScaledVector(B.v, Math.sin(f.va));
      const r = R - f.z;
      let s = f.s;
      if (pl) s *= clamp((_oa.copy(f.vp).multiplyScalar(r).distanceTo(camera.position) - 0.1) / 0.2, 0.001, 1);
      const i = ocBaM.count++;
      Dessin.repereEn(f.vp, _ob, r, s, 0, clamp(f.vir * -0.4, -0.4, 0.4));
      ocBaM.setMatrixAt(i, _zM);
      rgSet(ocBaM, i, -f.w * 1.6, 0.006 + f.sp * 0.02, 0, 0);
    }
  }
  for (const o of ocean.P) {
    if (o.p.dot(vc) < cv) continue;
    if (!o.vp) {
      o.vp = o.p.clone();
      o.vh = o.h.clone();
    }
    Dessin.suivreLeSol(o.vp, o.p, k9);
    o.vh.lerp(o.h, k9).normalize();
    const i = ocPoM.count++,
      re = 1 + 0.05 * Math.sin(now * 1.5 + o.w),
      ap = 1 - 0.32 * o.c * (1 - o.up);
    Dessin.repereEn(o.vp, o.vh, o.r, 1.35 * re, o.up * 0.9, 0, 0, ap * (1 + o.up * 0.3));
    ocPoM.setMatrixAt(i, _zM);
    rgSet(ocPoM, i, o.w, o.moving ? 0.45 : 0.06, 0, 0, 0, o.up * 0.4);
    const pal = 0.5 + 0.5 * Math.sin(now * 2.3 + o.w);
    ocCo
      .set('#c4513a')
      .lerp(ocCd.set('#e08a5a'), pal * 0.4)
      .lerp(ocSable, o.c * 0.92);
    if (o.bl > 0) ocCo.lerp(ocCd.set('#f4ece2'), o.bl * 0.7);
    ocPoM.setColorAt(i, ocCo);
  }
  for (const A of ocean.A) {
    if (A.p.dot(vc) < Math.cos(0.5) || !(pl || positionDeVue.d < 16)) continue;
    for (const f of A.F) {
      if (f.e < 0.03) continue;
      const i = ocAnM.count++;
      Sphere.repere(f.p);
      const a = A.a + 0.25 * Math.sin(now * 0.5 + f.ph);
      _ob.set(0, 0, 0).addScaledVector(_b1, Math.cos(a)).addScaledVector(_b2, Math.sin(a));
      Dessin.repereEn(f.p, _ob, f.r - 0.07 * f.z - (1 - f.e) * 0.17 * f.z, f.z);
      ocAnM.setMatrixAt(i, _zM);
    }
  }
  if (ocean.L && ocean.L.p.dot(vc) > Math.cos(0.5) && (pl || positionDeVue.d < 16))
    for (const f of ocean.L.F) {
      if (!f.vp) {
        f.vp = f.p.clone();
        f.vh = f.h.clone();
      }
      Dessin.suivreLeSol(f.vp, f.p, k9);
      f.vh.lerp(f.h, k9).normalize();
      const i = ocLaM.count++;
      Dessin.repereEn(f.vp, f.vh, ocean.sol(f.vp) - 0.002, 1.25, ocean.L.st === 'rosace' && !f.v ? -0.18 : 0, 0.04 * Math.sin(f.w * 0.5));
      ocLaM.setMatrixAt(i, _zM);
      rgSet(ocLaM, i, f.w, f.v ? 0.5 : 0, 0, 0);
    }
  for (const g of ocean.G) {
    if (g.p.dot(vc) < cv) continue;
    const i = ocGrM.count++,
      k = g.t / g.l,
      enc = g.c[1] < '7';
    Sphere.repere(g.p);
    Dessin.repereEn(g.p, _b1, g.r, g.s * (enc ? 0.5 + 1.3 * Math.sqrt(k) : 0.8 + 0.5 * k) * Math.min(1, g.t * 8, (1 - k) * 3));
    ocGrM.setMatrixAt(i, _zM);
    ocGrM.setColorAt(i, ocCo.set(g.c));
  }
  for (const m of L) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
