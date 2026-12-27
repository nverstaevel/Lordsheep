const _nA = new THREE.Matrix4(),
  _nB = new THREE.Matrix4(),
  _n1 = new V3(),
  _n2 = new V3(),
  _n3 = new V3(),
  _nK = new THREE.Color(),
  _nL = new THREE.Color();
const estSurTerreSeche = q =>
    Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 &&
    Planete.altitude(q) < 0.15 &&
    !Planete.estPolaire(q) &&
    !Planete.estDesert(q) &&
    !Planete.estMouille(q, 0.012) &&
    !(relief.on && Planete.estTropRaide(q)),
  ntSeul = (q, a = 0.19) =>
    [jungle, bushAustralien, toundra, mangrove, grandEte].every(X => !X.c || Sphere.distance(X.c, q) > a) &&
    !(biomes.des && Sphere.distance(biomes.des.p, q) < a),
  ntPlat = (q, r) => {
    const h = Planete.altitude(q);
    for (let i = 0; i < 8; i++) if (Math.abs(Planete.altitude(Sphere.decaler(q, r, i * 0.785, _n1)) - h) > 0.012) return false;
    return true;
  },
  estLibreDeTroncsEtRochers = (q, a) =>
    !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < a) && !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < a);

/* ---------- les arbres : le bois d'un côté, le feuillage de l'autre, teinté par la saison ---------- */
const ntFe = (x, y, z, r, sy, i) => [Forme.sphere(r, 8, 6), ['#ffffff', '#ececec', '#dcdcdc'][i % 3], Forme.place(x, y, z, 1, sy, 1)];
const NTA = {
  saule: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0.015, 0.2, 0), 0.042, 0.03, '#7d6448'),
        Forme.branche(Forme.point(0.015, 0.19, 0), Forme.point(-0.005, 0.36, 0.01), 0.031, 0.02, '#86694c'),
        ...[0, 1, 2, 3, 4].map(i => {
          const a = i * 1.257;
          return Forme.branche(
            Forme.point(0.004, 0.3, 0.005),
            Forme.point(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12),
            0.014,
            0.006,
            '#86694c'
          );
        }),
        ...Array.from({ length: 10 }, (_, i) => {
          const a = i * 0.628 + 0.2;
          return Forme.branche(
            Forme.point(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12),
            Forme.point(Math.cos(a) * 0.16, 0.2 + 0.03 * (i % 3), Math.sin(a) * 0.16),
            0.003,
            0.0015,
            '#a08a5a'
          );
        })
      ]),
      NTN.sa,
      0.009
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0, 0.44, 0, 0.165, 0.62, 0),
        ntFe(0.1, 0.41, 0.06, 0.11, 0.7, 1),
        ntFe(-0.1, 0.41, -0.05, 0.115, 0.7, 2),
        ntFe(0.02, 0.4, -0.11, 0.11, 0.7, 0),
        ntFe(-0.03, 0.4, 0.11, 0.11, 0.7, 1),
        ...Array.from({ length: 34 }, (_, i) => {
          const a = i * 2.4,
            r = i % 3 ? 0.185 + 0.012 * (i % 2) : 0.12,
            h = 0.115 + 0.032 * (i % 5);
          return [
            Forme.sphere(0.028, 6, 5),
            ['#ffffff', '#ececec', '#dadada'][i % 3],
            Forme.place(Math.cos(a) * r, 0.4 - h * 0.72, Math.sin(a) * r, 1, h / 0.028, 0.7, 0, -a + Math.PI / 2)
          ];
        })
      ]),
      NTN.sa,
      0.009
    ),
    c: ['#d2e07a', '#84b04e', '#eccb50'],
    s: [1.1, 1.45]
  },
  bouleau: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.3, 0), 0.021, 0.016, '#f2efe8'),
        Forme.branche(Forme.point(0.012, 0.29, 0), Forme.point(-0.004, 0.56, 0.008), 0.016, 0.007, '#f7f5ef'),
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.boite(0.014, 0.006, 0.012),
          '#2e2a28',
          Forme.place(0.004 + Math.sin(i * 2.4) * 0.013, 0.05 + i * 0.048, Math.cos(i * 2.4) * 0.013, 1, 1, 1, 0, -i * 2.4)
        ]),
        ...Array.from({ length: 7 }, (_, i) => {
          const a = i * 2.1,
            y = 0.26 + i * 0.04;
          return Forme.branche(
            Forme.point(0.006, y, 0.002),
            Forme.point(Math.cos(a) * 0.085, y + 0.07, Math.sin(a) * 0.085),
            0.005,
            0.002,
            '#8a7a70'
          );
        })
      ]),
      NTN.bo,
      0.007
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0.01, 0.6, 0.005, 0.062, 1.3, 0),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = i * 2.1;
          return ntFe(Math.cos(a) * 0.07, 0.33 + i * 0.034, Math.sin(a) * 0.07, 0.058, 0.95, i);
        })
      ]),
      NTN.bo,
      0.008
    ),
    c: ['#cfe884', '#8cc45a', '#ffcf3a'],
    s: [1.05, 1.45]
  },
  cerisier: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(-0.01, 0.14, 0.005), 0.032, 0.024, '#6b4a42'),
        ...[0, 1, 2, 3].map(i => {
          const a = i * 1.57 + 0.4;
          return Forme.branche(
            Forme.point(-0.01, 0.13, 0.005),
            Forme.point(Math.cos(a) * 0.12, 0.29 + 0.03 * (i % 2), Math.sin(a) * 0.12),
            0.017,
            0.008,
            '#74524a'
          );
        }),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = i * 0.785;
          return Forme.branche(
            Forme.point(Math.cos(a) * 0.085, 0.25, Math.sin(a) * 0.085),
            Forme.point(Math.cos(a + 0.3) * 0.16, 0.35, Math.sin(a + 0.3) * 0.16),
            0.006,
            0.002,
            '#74524a'
          );
        })
      ]),
      NTN.ce + 4,
      0.008
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0, 0.38, 0, 0.11, 0.75, 0),
        ...Array.from({ length: 6 }, (_, i) => {
          const a = i * 1.047;
          return ntFe(Math.cos(a) * 0.125, 0.325 + 0.02 * (i % 2), Math.sin(a) * 0.125, 0.085, 0.78, i);
        }),
        ...Array.from({ length: 3 }, (_, i) => ntFe(Math.cos(i * 2.1 + 0.5) * 0.06, 0.43, Math.sin(i * 2.1 + 0.5) * 0.06, 0.07, 0.8, i))
      ]),
      NTN.ce + 4,
      0.009
    ),
    c: ['#ffc2dc', '#74b04e', '#d8532e'],
    s: [1.05, 1.4]
  }
};
/* la feuille de saison : sa couleur, et combien il en reste */
function ntFeuil(k, d, out) {
  const c = NTA[k].c,
    x = ecosysteme.f + d,
    s = ecosysteme.si;
  let n = 1;
  if (s === 0) {
    n = clamp((x - 0.08) / 0.22, 0, 1);
    out.set(c[0]);
    if (k === 'cerisier') out.lerp(_nL.set(c[1]), clamp((x - 0.74) / 0.2, 0, 1));
    else out.lerp(_nL.set(c[1]), clamp((x - 0.5) / 0.5, 0, 1) * 0.6);
  } else if (s === 1) {
    out.set(k === 'cerisier' ? c[1] : c[0]).lerp(_nL.set(c[1]), k === 'cerisier' ? 1 : clamp(0.6 + x, 0, 1));
  } else if (s === 2) {
    out.set(c[1]).lerp(_nL.set(c[2]), clamp(x / 0.4, 0, 1));
    n = 1 - clamp((x - 0.68) / 0.28, 0, 1);
  } else n = 0;
  return n;
}

/* ---------- la source chaude ---------- */
const ntVas = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.4, 0.48, 0.05, 20), '#e8dcc4', Forme.place(0, 0.005, 0)],
    [Forme.cylindre(0.34, 0.4, 0.03, 18), '#f0e6d2', Forme.place(0.02, 0.035, 0.01)],
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 0.571;
      return [
        Forme.sphere(0.055, 7, 5),
        i % 3 ? '#b8ac98' : '#9a9080',
        Forme.place(Math.cos(a) * 0.37, 0.045, Math.sin(a) * 0.37, 1.1 + 0.3 * (i % 2), 0.75, 1)
      ];
    })
  ]),
  1,
  0.009
);
const ntEau = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.325, 0.325, 0.004, 26), '#f08a34', Forme.place(0.01, 0.052, 0)],
    [Forme.cylindre(0.285, 0.285, 0.004, 26), '#f2cf4a', Forme.place(0.01, 0.0545, 0)],
    [Forme.cylindre(0.235, 0.235, 0.004, 24), '#5fc48a', Forme.place(0.01, 0.057, 0)],
    [Forme.cylindre(0.18, 0.18, 0.004, 22), '#2fa8d8', Forme.place(0.01, 0.0595, 0)],
    [Forme.cylindre(0.095, 0.095, 0.004, 18), '#1b6fc0', Forme.place(0.01, 0.062, 0)]
  ]),
  1,
  Forme.matiere(1)
);
const ntCon = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.055, 0.16, 0.09, 11), '#e8dcc4', Forme.place(0, 0.035, 0)],
    [Forme.cylindre(0.04, 0.056, 0.025, 10), '#f4ead8', Forme.place(0, 0.09, 0)],
    [Forme.cylindre(0.03, 0.03, 0.004, 9), '#3a8fc0', Forme.place(0, 0.102, 0)],
    [Forme.sphere(0.05, 6, 4), '#d8b888', Forme.place(0.11, 0.012, 0.05, 1.3, 0.3, 1)],
    [Forme.sphere(0.045, 6, 4), '#e0a868', Forme.place(-0.09, 0.012, -0.08, 1.4, 0.3, 1)]
  ]),
  1,
  0.008
);
const ntJet = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.055, 0.018, 1, 9), '#ffffff', Forme.place(0, 0.5, 0)],
      [Forme.sphere(0.085, 9, 7), '#ffffff', Forme.place(0, 1, 0, 1, 1.1, 1)],
      [Forme.sphere(0.06, 8, 6), '#ffffff', Forme.place(0.045, 0.9, 0.02)],
      [Forme.sphere(0.055, 8, 6), '#ffffff', Forme.place(-0.045, 0.86, -0.02)]
    ]),
    1,
    new THREE.MeshBasicMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.72, depthWrite: false })
  ),
  ntVap = Forme.enNombre(
    new THREE.SphereGeometry(1, 9, 7),
    16,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.17, depthWrite: false })
  );
/* les macaques des sources */
const NTF = '#a8947c',
  ntMk = {
    y: 0.1,
    hy: 0.045,
    hz: 0.075,
    lx: 0.026,
    ly: 0.03,
    lf: 0.05,
    lb: -0.05,
    f: 13,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.056, 9, 7), NTF, Forme.place(0, 0, -0.005, 0.9, 0.95, 1.45)],
        [Forme.sphere(0.012, 6, 5), NTF, Forme.place(0, 0.02, -0.085)]
      ]),
      NTN.mk,
      0.006
    ),
    H: null,
    P: Forme.enNombreAvecContour(jgPa(0.0125, 0.078, NTF, '#5a4038'), NTN.mk * 4, 0.005)
  };
ntMk.H = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.042, 10, 8), '#b8a48a', Forme.place(0, 0.012, 0, 1.08, 1, 0.92)],
    [Forme.sphere(0.029, 9, 7), '#e0705c', Forme.place(0, 0.006, 0.019, 0.92, 1.05, 0.75)],
    [Forme.sphere(0.0155, 7, 5), '#ec8a74', Forme.place(0, -0.007, 0.0375, 1.1, 0.8, 0.8)],
    ...[1, -1].map(k => [Forme.sphere(0.011, 6, 5), '#d8806c', Forme.place(k * 0.043, 0.012, -0.002, 0.5, 1, 0.9)]),
    ...Forme.oeil(0.0115, 0.014, 0.039, 0.0046)
  ]),
  NTN.mk,
  0.005
);
const ntMkS = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.056, 9, 7), NTF, Forme.place(0, 0.055, -0.004, 0.92, 1.2, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.026, 7, 5), NTF, Forme.place(k * 0.034, 0.02, 0.026, 0.8, 0.8, 1.5)],
        [Forme.cylindre(0.0105, 0.012, 0.075, 6), NTF, Forme.place(k * 0.046, 0.058, 0.026, 1, 1, 1, -0.55, 0, k * 0.12)],
        [Forme.sphere(0.012, 6, 5), '#5a4038', Forme.place(k * 0.038, 0.028, 0.052, 0.8, 0.7, 1.2)]
      ])
    ]),
    NTN.mk,
    0.006
  ),
  ntBon = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 8, 5), '#ffffff', Forme.place(0, 0.045, -0.004, 1.05, 0.5, 0.95)],
      [Forme.sphere(0.018, 6, 4), '#ffffff', Forme.place(0.012, 0.055, 0.002, 1, 0.6, 1)]
    ]),
    NTN.mk,
    0.003
  );

/* ---------- la glace, les champs, le désert ---------- */
const ntGla = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cone(0.3, 0.5, 6), '#f4fbff', Forme.place(-0.06, 0.16, 0, 1.1, 1, 0.85)],
    [Forme.cone(0.2, 0.36, 5), '#e2f3fc', Forme.place(0.18, 0.1, 0.06, 1, 1, 0.9)],
    [Forme.cone(0.15, 0.3, 5), '#ffffff', Forme.place(-0.24, 0.07, 0.1)],
    [Forme.boite(0.55, 0.1, 0.4), '#d4ecf8', Forme.place(0.02, -0.02, 0, 1, 1, 1, 0, 0.3)],
    [Forme.cone(0.4, 0.55, 7), '#8fd0ec', Forme.place(0, -0.31, 0, 1, 1, 0.85, Math.PI)],
    [Forme.boite(0.012, 0.3, 0.02), '#9adcf2', Forme.place(0.03, 0.14, 0.2, 1, 1, 1, 0.5)]
  ]),
  3,
  0.01
);
const ntCoq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.0022, 0.062, 4), '#7a9a44', Forme.place(0, 0.031, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0145, 6, 4),
        i % 2 ? '#ffffff' : '#ececec',
        Forme.place(Math.cos(i * 1.57) * 0.009, 0.066, Math.sin(i * 1.57) * 0.009, 1, 0.5, 0.95, 0, -i * 1.57, 0.6)
      ]),
      [Forme.sphere(0.0052, 5, 4), '#1c1a22', Forme.place(0, 0.066, 0)]
    ]),
    NTN.co,
    0.002
  ),
  ntBle = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2].flatMap(i => {
        const x = (i - 1) * 0.009,
          z = (i % 2) * 0.008,
          h = 0.075 + 0.008 * i;
        return [
          [Forme.cylindre(0.0012, 0.0018, h, 3), '#e8e0b8', Forme.place(x, h / 2, z)],
          [Forme.sphere(0.0058, 5, 4), '#ffffff', Forme.place(x, h + 0.008, z, 0.8, 2.3, 0.8)]
        ];
      })
    ),
    NTN.bl,
    0.0016
  );
const ntLav = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 7, 5), '#8fa87a', Forme.place(0, 0.014, 0, 1.15, 0.7, 1.15)],
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4,
        r = 0.007 + 0.0026 * i;
      return [
        Forme.sphere(0.0062, 5, 4),
        '#ffffff',
        Forme.place(Math.cos(a) * r, 0.062 + 0.004 * (i % 3), Math.sin(a) * r, 0.85, 2.3, 0.85)
      ];
    }),
    ...Array.from({ length: 5 }, (_, i) => {
      const a = i * 1.257;
      return [Forme.cylindre(0.001, 0.0014, 0.045, 3), '#8fa87a', Forme.place(Math.cos(a) * 0.016, 0.038, Math.sin(a) * 0.016)];
    })
  ]),
  NTN.la,
  0.0022
);
const ntDes = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.002, 0.03, 3), '#8a9a4a', Forme.place(0, 0.015, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.0098, 6, 4),
        '#ffffff',
        Forme.place(Math.cos(i * 1.257) * 0.0105, 0.032, Math.sin(i * 1.257) * 0.0105, 1, 0.35, 0.62, 0, -i * 1.257, 0.3)
      ]),
      [Forme.sphere(0.0052, 5, 4), '#ffd23e', Forme.place(0, 0.034, 0)],
      [Forme.sphere(0.013, 6, 4), '#7f9a4c', Forme.place(0.012, 0.003, 0.006, 1.3, 0.3, 0.8)]
    ]),
    NTN.de,
    0.002
  ),
  ntVir = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4,
          y = 1 - (i + 0.5) / 8,
          r = Math.sqrt(1 - y * y),
          n = Forme.point(Math.cos(a) * r, y, Math.sin(a) * r),
          t = Forme.point(-n.z, 0.3, n.x).normalize();
        return Forme.branche(
          n.clone().multiplyScalar(0.05).addScaledVector(t, -0.04),
          n.clone().multiplyScalar(0.05).addScaledVector(t, 0.04),
          0.0035,
          0.002,
          i % 2 ? '#b8935a' : '#9a7844'
        );
      })
    ),
    NTN.vi,
    0.002
  );
const ntAll = [
  ...Object.values(NTA).flatMap(A => [A.b, A.f]),
  ntVas,
  ntEau,
  ntCon,
  ntJet,
  ntVap,
  ntMk.C,
  ntMk.H,
  ntMk.P,
  ntMkS,
  ntBon,
  ntGla,
  ntCoq,
  ntBle,
  ntLav,
  ntDes,
  ntVir
];

/* ---------- chacun sa place ---------- */

/* ---------- la source : elle gronde, elle jaillit, elle se tait ---------- */

/* ---------- l'iceberg : la glace craque, dérive, et redevient la mer ---------- */

/* ---------- le désert : il dormait ---------- */

/* ---------- les feuilles et les pétales ---------- */

/* ---------- le dessin ---------- */

const _nO = new THREE.Matrix4();

/* ---------- la légende ---------- */

natureDesPays.brancher();
