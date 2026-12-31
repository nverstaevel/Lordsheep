const _kB = new THREE.Matrix4(),
  _kC = new THREE.Matrix4(),
  _kN = new THREE.Matrix4(),
  _kH = new THREE.Matrix4(),
  _kO = new THREE.Matrix4(),
  _k1 = new V3(),
  _k2 = new V3(),
  _k3 = new V3();
const knD = x => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};
const knOk = q => Planete.convientAuxElephants(q) && !Planete.estMouille(q, 0.004),
  knLibre = q => knOk(q) && convientAuxSuricates(q) && Planete.pente(q) < 0.45;
/* des taches posées sur un ellipsoïde ou autour d'un cylindre */
const knTa = (n, cx, cy, cz, a, b, c, r, col) =>
  Array.from({ length: n }, (_, i) => {
    const y = 0.82 - (1.5 * (i + 0.5)) / n,
      q = Math.sqrt(1 - y * y),
      t = i * 2.39996;
    return [
      Forme.sphere(r * (0.75 + (0.5 * ((i * 7) % 5)) / 4), 6, 4),
      col,
      Forme.place(
        cx + a * q * Math.cos(t),
        cy + b * y,
        cz + c * q * Math.sin(t),
        Math.abs(q * Math.cos(t)) > 0.6 ? 0.3 : 1,
        Math.abs(y) > 0.7 ? 0.3 : 1,
        Math.abs(q * Math.sin(t)) > 0.8 ? 0.3 : 1.1
      )
    ];
  });
const KNC = { p: '#eec273', t: '#a9642c', v: '#fbe6b8', n: '#4a3020' };

/* ---------- l'acacia parasol ---------- */
const knTro = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.028, 0.046, 0.62, 7), '#8a6440', Forme.place(0.015, 0.3, 0, 1, 1, 1, 0, 0, -0.06)],
      ...[
        [0.2, 0.3, 0.5],
        [-0.22, 0.22, -0.55],
        [0.04, -0.26, 0.1],
        [-0.05, 0.27, -0.15]
      ].map(([x, z, r]) => {
        const d = new V3(x, 0.52, z),
          l = d.length(),
          m = new THREE.Matrix4().makeRotationFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())
          );
        m.setPosition(0.03 + x / 2, 0.58 + 0.26, z / 2);
        return [Forme.cylindre(0.011, 0.023, l, 5), '#8a6440', m];
      })
    ]),
    5
  ),
  knCim = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.42, 11, 6), '#6f9a3e', Forme.place(0, 1.17, 0, 1.25, 0.2, 1.2)],
      [Forme.sphere(0.26, 9, 5), '#82ad4a', Forme.place(0.22, 1.235, 0.12, 1.2, 0.24, 1.1)],
      [Forme.sphere(0.24, 9, 5), '#7aa544', Forme.place(-0.24, 1.225, -0.1, 1.2, 0.24, 1.15)],
      [Forme.sphere(0.2, 8, 5), '#8fb955', Forme.place(-0.02, 1.265, 0.05, 1.2, 0.22, 1.1)]
    ]),
    5
  ),
  knRuc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 8, 7), '#c98a35', Forme.place(0, -0.055, 0, 0.9, 1.45, 0.6)],
      [Forme.sphere(0.035, 8, 6), '#eab04c', Forme.place(0, -0.05, 0.016, 0.9, 1.4, 0.6)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.007, 5, 4),
        '#8a5a1c',
        Forme.place(i % 2 ? 0.012 : -0.012, -0.02 - i * 0.013, 0.038 - i * 0.002)
      ])
    ]),
    2,
    0.005
  );

/* ---------- la girafe ---------- */
const knGiC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.14, 10, 8), KNC.p, Forme.place(0, 0.69, 0, 0.82, 0.88, 1.5, -0.16)],
      [Forme.sphere(0.1, 8, 6), KNC.p, Forme.place(0, 0.75, 0.15, 0.8, 1.05, 0.85)],
      [Forme.sphere(0.09, 8, 6), KNC.v, Forme.place(0, 0.635, 0.01, 0.85, 0.7, 1.6)],
      ...knTa(20, 0, 0.695, 0, 0.108, 0.118, 0.2, 0.032, KNC.t)
    ]),
    4
  ),
  knGiN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.032, 0.064, 0.5, 8), KNC.p, Forme.place(0, 0.25, 0)],
      [Forme.sphere(0.064, 8, 6), KNC.p, Forme.place(0, 0.01, 0)],
      [Forme.boite(0.012, 0.45, 0.022), '#8a4c22', Forme.place(0, 0.27, -0.05, 1, 1, 1, 0.066)],
      ...Array.from({ length: 14 }, (_, i) => {
        const y = 0.05 + i * 0.032,
          a = i * 2.4,
          r = 0.062 - 0.062 * y;
        return [Forme.sphere(0.018, 5, 4), KNC.t, Forme.place(Math.cos(a) * r * 0.9, y, Math.sin(a) * r * 0.9, 0.75, 1.1, 0.75)];
      })
    ]),
    4
  ),
  knGiH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 7), KNC.p, Forme.place(0, 0.012, 0.022, 0.9, 0.95, 1.25)],
      [Forme.sphere(0.03, 8, 6), KNC.v, Forme.place(0, -0.006, 0.082, 0.95, 0.8, 1.35)],
      [Forme.sphere(0.006, 5, 4), KNC.n, Forme.place(0.013, 0.006, 0.117)],
      [Forme.sphere(0.006, 5, 4), KNC.n, Forme.place(-0.013, 0.006, 0.117)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.007, 0.009, 0.045, 5), KNC.p, Forme.place(k * 0.018, 0.07, 0.004)],
        [Forme.sphere(0.012, 6, 5), KNC.n, Forme.place(k * 0.018, 0.094, 0.004)],
        [Forme.sphere(0.016, 6, 5), KNC.p, Forme.place(k * 0.062, 0.036, -0.008, 1.7, 0.65, 0.4, 0, 0, k * 0.35)],
        [Forme.sphere(0.0115, 7, 6), '#ffffff', Forme.place(k * 0.036, 0.024, 0.034)],
        [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(k * 0.042, 0.024, 0.04)]
      ])
    ]),
    4
  ),
  knGiP = Forme.enNombreAvecContour(
    Genoux.articuler(
      Forme.assembler([
        [Forme.cylindre(0.021, 0.027, 0.33, 6), KNC.p, Forme.place(0, -0.155, 0)],
        [Forme.sphere(0.024, 6, 5), KNC.p, Forme.place(0, -0.32, 0)],
        [Forme.cylindre(0.019, 0.017, 0.29, 6), KNC.v, Forme.place(0, -0.46, 0)],
        [Forme.cylindre(0.022, 0.025, 0.035, 6), KNC.n, Forme.place(0, -0.612, 0.003)],
        [Forme.sphere(0.017, 5, 4), KNC.t, Forme.place(0.017, -0.1, 0.008, 0.4, 1.2, 1)],
        [Forme.sphere(0.015, 5, 4), KNC.t, Forme.place(-0.018, -0.2, 0, 0.4, 1.2, 1)],
        [Forme.sphere(0.014, 5, 4), KNC.t, Forme.place(0.012, -0.24, -0.014, 0.8, 1.1, 0.5)]
      ]),
      -0.32
    ),
    16
  ),
  knGiQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.006, 0.009, 0.22, 5), KNC.p, Forme.place(0, -0.11, 0)],
      [Forme.sphere(0.02, 6, 5), KNC.n, Forme.place(0, -0.245, 0, 0.8, 1.7, 0.8)]
    ]),
    4
  );

/* ---------- les oiseaux ---------- */
const knPiC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 8, 6), '#8a6a4c', Forme.place(0, 0.026, 0, 0.85, 0.85, 1.35)],
      [Forme.sphere(0.018, 7, 5), '#ecd9ae', Forme.place(0, 0.018, 0.006, 0.8, 0.7, 1.15)],
      [Forme.sphere(0.0165, 8, 6), '#8a6a4c', Forme.place(0, 0.049, 0.023)],
      [Forme.cone(0.0072, 0.022, 5), '#e8362c', Forme.place(0, 0.047, 0.046, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0062, 5, 4), '#ffcf2e', Forme.place(0, 0.047, 0.037)],
      [Forme.sphere(0.0052, 5, 4), '#ffd84a', Forme.place(0.0125, 0.053, 0.029)],
      [Forme.sphere(0.0052, 5, 4), '#ffd84a', Forme.place(-0.0125, 0.053, 0.029)],
      [Forme.sphere(0.003, 4, 3), '#17110d', Forme.place(0.016, 0.053, 0.031)],
      [Forme.sphere(0.003, 4, 3), '#17110d', Forme.place(-0.016, 0.053, 0.031)],
      [Forme.boite(0.018, 0.004, 0.04), '#6e5138', Forme.place(0, 0.018, -0.044, 1, 1, 1, 0.35)]
    ]),
    7,
    0.004
  ),
  knInC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 8, 6), '#8f8f78', Forme.place(0, 0.028, 0, 0.85, 0.85, 1.35)],
      [Forme.sphere(0.02, 7, 5), '#f2eedd', Forme.place(0, 0.019, 0.006, 0.85, 0.7, 1.15)],
      [Forme.sphere(0.0175, 8, 6), '#8f8f78', Forme.place(0, 0.053, 0.023)],
      [Forme.sphere(0.008, 6, 5), '#ffffff', Forme.place(0.012, 0.047, 0.024)],
      [Forme.sphere(0.008, 6, 5), '#ffffff', Forme.place(-0.012, 0.047, 0.024)],
      [Forme.cone(0.0062, 0.017, 5), '#ff9fae', Forme.place(0, 0.051, 0.045, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0042, 5, 4), '#17110d', Forme.place(0.0145, 0.058, 0.032)],
      [Forme.sphere(0.0042, 5, 4), '#17110d', Forme.place(-0.0145, 0.058, 0.032)]
    ]),
    1,
    0.004
  ),
  knInQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.013, 0.003, 0.05), '#6d6a58', Forme.place(0, 0, -0.025)],
      [Forme.boite(0.009, 0.0032, 0.046), '#ffffff', Forme.place(0.011, 0, -0.023, 1, 1, 1, 0, -0.22)],
      [Forme.boite(0.009, 0.0032, 0.046), '#ffffff', Forme.place(-0.011, 0, -0.023, 1, 1, 1, 0, 0.22)]
    ]),
    1,
    0.003
  );
const knAi = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.028, 7, 4), '#ffffff', Forme.place(k * 0.028, 0, -0.004, 1.15, 0.13, 0.62)],
      [Forme.sphere(0.02, 6, 4), '#e8e0d0', Forme.place(k * 0.046, -0.001, -0.013, 1.1, 0.12, 0.6)]
    ]),
    8,
    0.003
  )
);

/* ---------- le fennec et la gerboise ---------- */
const knFeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 7), '#f0d09a', Forme.place(0, 0.085, -0.012, 0.8, 0.82, 1.4)],
      [Forme.sphere(0.036, 8, 6), '#fff4de', Forme.place(0, 0.076, 0.032, 0.85, 0.9, 0.9)]
    ]),
    2,
    0.007
  ),
  knFeH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), '#f3d6a4', Forme.place(0, 0.012, 0.012, 1, 0.88, 1)],
      [Forme.sphere(0.022, 8, 6), '#fff4de', Forme.place(0, -0.002, 0.046, 0.85, 0.7, 1.2)],
      [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(0, 0.004, 0.073)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0105, 7, 6), '#17110d', Forme.place(k * 0.021, 0.02, 0.044, 0.8, 1.1, 0.8)],
        [Forme.sphere(0.0036, 4, 3), '#ffffff', Forme.place(k * 0.023, 0.025, 0.052)]
      ])
    ]),
    2,
    0.006
  ),
  knFeO = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.027, 0.1, 6), '#f0d09a', Forme.place(0, 0.05, 0, 1, 1, 0.42)],
      [Forme.cone(0.017, 0.076, 5), '#f7b9a4', Forme.place(0, 0.043, 0.0085, 1, 1, 0.25)]
    ]),
    4,
    0.005
  ),
  knFeP = Forme.enNombreAvecContour(
    Genoux.articuler(
      Forme.assembler([
        [Forme.cylindre(0.0085, 0.009, 0.055, 5), '#f7e2ba', Forme.place(0, -0.026, 0)],
        [Forme.sphere(0.0115, 6, 4), '#fff4de', Forme.place(0, -0.05, 0.004, 1, 0.7, 1.2)]
      ]),
      -0.028
    ),
    8,
    0.004
  ),
  knFeQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#f0d09a', Forme.place(0, 0, -0.052, 0.75, 0.75, 2)],
      [Forme.sphere(0.019, 7, 5), '#5a3e2a', Forme.place(0, 0, -0.106, 0.8, 0.8, 1)]
    ]),
    2,
    0.005
  );
const knGeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#e2b878', Forme.place(0, 0.052, -0.004, 0.88, 0.95, 1.1)],
      [Forme.sphere(0.023, 8, 6), '#fff4e0', Forme.place(0, 0.042, 0.008, 0.85, 0.85, 0.95)],
      [Forme.sphere(0.024, 8, 6), '#e2b878', Forme.place(0, 0.078, 0.026)],
      [Forme.sphere(0.0055, 5, 4), '#f29aa0', Forme.place(0, 0.074, 0.049)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0088, 7, 6), '#120d0a', Forme.place(k * 0.0165, 0.083, 0.036)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.019, 0.087, 0.043)],
        [Forme.sphere(0.012, 6, 5), '#e8c08a', Forme.place(k * 0.015, 0.112, 0.012, 0.62, 1.9, 0.35, 0, 0, -k * 0.25)],
        [Forme.cylindre(0.003, 0.003, 0.018, 4), '#fff4e0', Forme.place(k * 0.01, 0.047, 0.034, 1, 1, 1, 0.9)]
      ])
    ]),
    6,
    0.004
  ),
  knGeP = Forme.enNombreAvecContour(
    Forme.assembler(
      [1, -1].flatMap(k => [
        [Forme.sphere(0.014, 6, 5), '#d8ac6c', Forme.place(k * 0.02, 0.002, -0.002, 0.7, 1.25, 1.2)],
        [Forme.cylindre(0.0042, 0.0042, 0.046, 4), '#f1d3a0', Forme.place(k * 0.02, -0.022, -0.008, 1, 1, 1, 0.5)],
        [Forme.boite(0.01, 0.005, 0.044), '#fff4e0', Forme.place(k * 0.02, -0.043, 0.008)]
      ])
    ),
    6,
    0.003
  ),
  knGeQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0026, 0.0034, 0.11, 4), '#d8ac6c', Forme.place(0, 0.0, -0.055, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.011, 6, 5), '#2a1c14', Forme.place(0, 0, -0.108, 0.8, 0.8, 1.3)],
      [Forme.sphere(0.0095, 6, 5), '#ffffff', Forme.place(0, 0, -0.128, 0.9, 0.9, 1.3)]
    ]),
    6,
    0.003
  ),
  knTer = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.06, 10, 6), '#d9a862', Forme.place(0, -0.018, -0.012, 1.35, 0.75, 1.15)],
      [Forme.cylindre(0.03, 0.03, 0.012, 12), '#3a2414', Forme.place(0, 0.016, 0.032, 1, 1, 0.8, 0.75)]
    ]),
    8
  );

/* ---------- le ratel ---------- */
const knRaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.07, 10, 7), '#1f1a1a', Forme.place(0, 0.085, 0, 0.95, 0.72, 1.7)],
      [Forme.sphere(0.07, 10, 7), '#d9d9d2', Forme.place(0, 0.104, -0.004, 0.98, 0.62, 1.68)],
      [Forme.sphere(0.02, 6, 5), '#1f1a1a', Forme.place(0, 0.1, -0.13, 0.7, 0.7, 1.7, 0.4)]
    ]),
    1,
    0.008
  ),
  knRaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.043, 9, 7), '#1f1a1a', Forme.place(0, 0, 0.024, 0.95, 0.8, 1.25)],
      [Forme.sphere(0.042, 9, 7), '#e4e4dd', Forme.place(0, 0.013, 0.012, 0.95, 0.72, 1.15)],
      [Forme.sphere(0.02, 7, 5), '#1f1a1a', Forme.place(0, -0.006, 0.066, 1, 0.8, 1.1)],
      [Forme.sphere(0.008, 5, 4), '#5a4a4a', Forme.place(0, 0, 0.088)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0062, 5, 4), '#ffffff', Forme.place(k * 0.026, 0.008, 0.055)],
        [Forme.sphere(0.004, 4, 3), '#000000', Forme.place(k * 0.029, 0.008, 0.06)]
      ])
    ]),
    1,
    0.006
  ),
  knRaP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.019, 0.062, 6), '#1f1a1a', Forme.place(0, -0.03, 0)],
      [Forme.sphere(0.021, 6, 4), '#1f1a1a', Forme.place(0, -0.055, 0.008, 1, 0.6, 1.3)],
      [Forme.boite(0.024, 0.004, 0.016), '#e8dcc8', Forme.place(0, -0.06, 0.034)]
    ]),
    4,
    0.005
  ),
  knRay = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 5), '#e8a93c', Forme.place(0, 0.012, 0, 1.2, 0.32, 0.8)],
      [Forme.sphere(0.03, 7, 5), '#ffd46a', Forme.place(0.012, 0.022, 0.004, 1.1, 0.3, 0.8)],
      [Forme.sphere(0.014, 6, 4), '#c97f24', Forme.place(-0.036, 0.012, 0.024, 1, 0.5, 1)]
    ]),
    2,
    0.004
  ),
  knAb = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.00575, 8, 5), '#ffc928', Forme.place(0, 0, -0.005625, 0.9, 0.88, 1.45)],
      ...[-0.0025, -0.0062, -0.0095].map((z, i) => [
        Forme.sphere(0.00575, 8, 4),
        '#2a1c10',
        Forme.place(0, 0, z * 1.25, [0.94, 0.94, 0.68][i], [0.92, 0.92, 0.66][i], 0.2)
      ]),
      [Forme.sphere(0.004875, 7, 5), '#ffc928', Forme.place(0, 0.0005, 0.00275)],
      [Forme.sphere(0.003875, 7, 5), '#2a1c10', Forme.place(0, 0.00025, 0.00825)],
      ...Modelage.antennes(0.00125, 0.0025, 0.011, 0.005625, 0.000375, '#2a1c10'),
      ...Modelage.ailettes(0.01313, 0.0055, 0.00125, 0.0045, 0.00275, '#f4f6ff', 1.15)
    ]),
    KNM.ab
  );
const knAll = [
  knTro,
  knCim,
  knRuc,
  knGiC,
  knGiN,
  knGiH,
  knGiP,
  knGiQ,
  knPiC,
  knInC,
  knInQ,
  ...knAi,
  knFeC,
  knFeH,
  knFeO,
  knFeP,
  knFeQ,
  knGeC,
  knGeP,
  knGeQ,
  knTer,
  knRaC,
  knRaH,
  knRaP,
  knRay,
  knAb
];

/* ---------- la place de chacun ---------- */

function remiseAZeroDeLaSavane() {
  Object.assign(savane, { on: 0, st: {}, c: null, A: [], G: null, P: [], F: null, J: [], M: null, vt: 0 });
  for (const m of knAll) m.count = 0;
  const D = biomes.des;
  if (!D || !savaneEtLagune.on) return;
  let c = null,
    bs = 4;
  for (let i = 0; i < 90; i++) {
    const q = Sphere.autourDe(D.p, D.r * 1.05, knLibre, 6);
    if (!q) continue;
    let n = 0;
    for (let k = 0; k < 18; k++) if (knLibre(Sphere.decaler(q, [0.06, 0.11, 0.16][k % 3], (k * TAU) / 18, _k1))) n++;
    if (vieDesSuricates.C) n -= (14 * Math.max(0, 0.24 - Sphere.distance(q, vieDesSuricates.C.p))) / 0.24;
    if (savaneEtLagune.G) n -= (9 * Math.max(0, 0.26 - Sphere.distance(q, savaneEtLagune.G.c0))) / 0.26;
    for (const k of CACTI) if (Sphere.distance(k.p, q) < 0.1) n -= 0.35;
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) return;
  savane.c = c;
  const loin = (q, a) =>
    savane.A.every(A => Sphere.distance(A.p, q) > a) &&
    !CACTI.some(k => Sphere.distance(k.p, q) < 0.034) &&
    !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.036) &&
    !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.075) &&
    !(vieDesSuricates.C && Sphere.distance(vieDesSuricates.C.p, q) < 0.12) &&
    !(relief.S || []).some(s => Sphere.distance(s.p, q) < 0.03);
  for (let i = 0; i < 4; i++) {
    const q = Sphere.autourDe(c, i ? 0.21 : 0.05, q => knLibre(q) && loin(q, 0.105), 160);
    if (q) savane.A.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.94, 1.1), am: 0, ph: rnd(0, 9) });
  }
  if (savane.A.length < 2) {
    savane.A = [];
    return;
  }
  savane.on = 1;
  const A0 = savane.A[0],
    T = [],
    M0 = [];
  for (let i = 0; i < KNM.gi; i++) {
    const petit = i === KNM.gi - 1,
      q =
        Sphere.placeLibre(A0.p, 0.1, q => knLibre(q) && Sphere.distance(q, A0.p) > 0.045, T, 0.055) ||
        Sphere.autourDe(A0.p, 0.09, knOk, 30) ||
        A0.p.clone();
    T.push(q);
    M0.push(
      Animal.naitre(
        q,
        { i, petit, sc: petit ? 0.7 : i === 1 ? 1.32 : rnd(1.16, 1.24), nk: 0.3, hd: 1.1, ny: 0, nr: 0, ec: 0, g: 0, W: [] },
        Girafe
      )
    );
  }
  savane.G = { M: M0, st: 'broute', t: rnd(22, 30), A: A0, soif: rnd(0, 0.3), cd: 20, ch: 0 };
  knPlaces(savane.G);
  for (let i = 0; i < KNM.pi; i++)
    savane.P.push({
      i,
      ho: M0[i % (M0.length - 1)],
      sl: rnd(0.2, 0.9),
      sd: i % 2 ? 1 : -1,
      st: 'pose',
      t: rnd(2, 6),
      k: 0,
      w: null,
      a: null,
      ph: rnd(0, 9)
    });
  const den = Sphere.autourDe(c, 0.2, q => knLibre(q) && loin(q, 0.05), 80);
  if (den) {
    savane.F = Animal.naitre(
      den,
      { nid: den, hn: Sphere.capAuHasard(den), st: 'dort', k: 0.3, t: 5, hd: 0, ny: 0, sc: 1.25, o1: 0, o2: 0, cd: 9, n: 0 },
      Fennec
    );
    for (let i = 0; i < KNM.ge; i++) {
      const q = Sphere.autourDe(
        den,
        0.14,
        q => knLibre(q) && loin(q, 0.04) && Sphere.distance(q, den) > 0.05 && savane.J.every(j => Sphere.distance(j.nid, q) > 0.035),
        60
      );
      if (q)
        savane.J.push(
          Animal.naitre(
            q,
            { nid: q, hn: Sphere.capAuHasard(q), st: 'trou', k: 0, a: null, b: null, u: 1, T: 0.4, ha: 0, sc: 1.15, t: rnd(1, 9) },
            Gerboise
          )
        );
    }
  }
  const R0 = savane.A[savane.A.length - 1],
    ra = Sphere.autourDe(c, 0.24, q => knLibre(q) && loin(q, 0.04) && Sphere.distance(q, R0.p) > 0.1 && knLigne(q, R0.p), 160);
  if (ra)
    savane.M = {
      A: R0,
      rk: 1,
      st: 'repos',
      t: rnd(14, 26),
      R: Animal.naitre(ra, { nid: ra.clone(), sc: 1.35, hd: 0, ny: 0, up: 0 }, Ratel),
      O: { p: ra.clone(), y: 0, a: null, b: null, u: 1, T: 1, ph: rnd(0, 9), h: Sphere.capAuHasard(ra), ev: 0, W: new V3() },
      ab: 0,
      ray: null,
      n: 0
    };
}
/* le chemin direct est-il sec ? */
function knLigne(a, b) {
  for (let i = 1; i < 14; i++)
    if (
      !knOk(
        _k3
          .copy(a)
          .lerp(b, i / 14)
          .normalize()
      )
    )
      return false;
  return true;
}

/* ---------- les girafes ---------- */
function knPlaces(G) {
  const n = G.M.length,
    a0 = rnd(0, TAU);
  G.M.forEach((m, i) => {
    let q = null;
    for (let k = 0; k < 14 && !q; k++) {
      const p = Sphere.decaler(G.A.p, m.petit ? 0.05 : 0.06 * G.A.s + 0.002 * k, a0 + (i * TAU) / n + k * 0.35, new V3());
      if (knOk(p) && !CACTI.some(c => Sphere.distance(c.p, p) < 0.012)) q = p;
    }
    m.tg = q || m.p.clone();
    m.la = 0;
  });
}

/* la pose : le cou, la tête, les pattes */
function rvCap(m, k) {
  const h = m.h || m.head;
  if (!m.vh) m.vh = h.clone();
  if (m.vh.dot(h) < -0.9) m.vh.addScaledVector(_rvC.crossVectors(m.p, h), 0.35);
  m.vh.lerp(h, Math.min(1, k)).addScaledVector(m.p, -m.vh.dot(m.p));
  return m.vh.lengthSq() < 1e-8 ? m.vh.copy(h) : m.vh.normalize();
}

/* le balancier d'une patte : appui régulier vers l'arrière, retour souple par l'air */
const pasW = f => {
  const s = Math.sin(f);
  return Math.cos(f) > 0 ? Math.asin(s) / 1.5707963 : s;
};
const _rvC = new V3();

/* ---------- les piquebœufs : sur le cou, sur le dos, dans l'oreille ---------- */
function knSlot(P, out) {
  const m = P.ho;
  if (P.ore) Dessin.attacher(out, m.MH, P.sd * 0.05, 0.055, -0.012, 0, P.sd * -1.2, 0);
  else Dessin.attacher(out, m.MN, P.sd * (0.052 - 0.03 * P.sl), 0.06 + 0.4 * P.sl, 0.0, -0.35, P.sd * 0.75, P.sd * -0.95);
  return out;
}
function knPose(mesh, M4, col, bat, rep) {
  Dessin.ajouter(mesh, M4);
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    rep
      ? Dessin.attacher(_kC, M4, k * 0.013, 0.032, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_kC, M4, k * 0.012, 0.036, 0, 0, 0, k * bat);
    Dessin.ajouter(knAi[j], _kC, _zc.set(col));
  }
}

/* ---------- le fennec et les gerboises : la nuit ---------- */
const knNuit = p => p.dot(directionDuSoleil) < 0.06,
  knSab = p => orages.entrer(p, 'sable') || Planete.pleut(p);
function knSaute(j, q, T, ha) {
  j.a = j.p.clone();
  j.b = q;
  j.u = 0;
  j.T = T;
  j.ha = ha;
  _k1.copy(q).addScaledVector(j.p, -q.dot(j.p));
  if (_k1.lengthSq() > 1e-10) j.h.copy(_k1.normalize());
}

/* ---------- l'indicateur et le ratel ---------- */
function knVole(O, q, y, T) {
  O.a = O.p.clone();
  O.ya = O.y;
  O.b = q.clone();
  O.yb = y;
  O.u = 0;
  O.T = T || clamp(Sphere.distance(O.p, q) * 7, 0.7, 3);
}

/* ---------- la boucle et le dessin ---------- */
function vieDeLaSavane(dt) {
  if (!savane.on || relief.play) return;
  savane.vivreGirafes(dt);
  savane.vivreGerbs(dt);
  savane.vivreFennec(dt);
  savane.vivreMiel(dt);
  if ((savane.vt -= dt) <= 0) {
    savane.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('girafe', savane.G.M[0].p, 0.2);
      v('acacia', savane.G.A.p, 0.1);
      if (positionDeVue.d < 14.2) v('piqueboeuf', savane.G.M[0].p, 0.09);
      if (savane.F && savane.F.k > 0.6) v('fennec', savane.F.p, 0.08);
      const j = savane.J.find(j => j.k > 0.8);
      if (j) v('gerboise', j.p, 0.08);
      if (savane.M) {
        v('ratel', savane.M.R.p, 0.08);
        if (savane.M.O.u < 1 || savane.M.O.y < 0.3) v('indicateur', savane.M.O.p, 0.06);
      }
    }
  }
}
function dessinDeLaSavane(rdt, now) {
  for (const m of knAll) m.count = 0;
  if (savane.on && !relief.play) {
    const cv = Regard.cone(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    for (const A of savane.A)
      if (see(A.p)) {
        Dessin.repereEn(
          A.p,
          A.h,
          Planete.rayonDuSol(A.p) - 0.012,
          A.s,
          0.012 * leVent * Math.sin(now * 1.3 + A.ph),
          0.012 * leVent * Math.sin(now * 1.1 + A.ph)
        );
        _kB.copy(_zM);
        Dessin.ajouter(knTro, _kB);
        const w = 0.02 * leVent * Math.sin(now * 1.5 + A.ph);
        Dessin.attacher(_kC, _kB, 0, 0, 0, w, 0, w * 0.7);
        Dessin.ajouter(knCim, _kC, _zc.set(ecosysteme.si === 1 ? '#f4ecb0' : ecosysteme.si === 2 ? '#fff0b8' : '#ffffff'));
        if (savane.M && savane.M.A === A && savane.M.rk) {
          Dessin.attacher(_kC, _kB, 0.085, 0.87, 0.115, 0, 0, 0.06 * Math.sin(now * 1.7) * leVent);
          Dessin.ajouter(knRuc, _kC);
        }
      }
    savane.dessinerGirafes(rdt, now, see);
    savane.dessinerPiques(rdt, now);
    savane.dessinerFennecs(rdt, now, see);
    savane.dessinerMiel(rdt, now, see);
  }
  for (const m of knAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

/* ---------- la légende ---------- */
const knTG = (G, m) =>
    ({
      mange: 'La girafe trie les feuilles entre les épines, avec la langue',
      boit: 'Pour boire, la girafe doit faire le grand écart',
      dort: 'La girafe dort debout. Quelques minutes suffisent',
      guet: 'La girafe a vu quelque chose. Tout le monde regarde',
      duel: 'Deux mâles se mesurent, cou contre cou',
      joue: 'Le girafon, déjà plus grand qu’un loup',
      veille: 'La girafe attend son tour',
      va: 'La girafe marche l’amble : les deux pattes du même côté'
    })[m.but] || 'Une girafe',
  knTR = Q =>
    ({
      repos: 'Le ratel fait la sieste',
      appel: 'Un oiseau appelle le ratel',
      guide: 'Le ratel suit l’oiseau, sans discuter',
      ruche: 'Le ratel a trouvé la ruche',
      festin: 'Du miel. Les abeilles protestent',
      merci: 'Le ratel s’en va, le ventre plein',
      rentre: 'Le ratel rentre chez lui'
    })[Q.st],
  knTO = Q =>
    ({
      repos: 'Le grand indicateur surveille sa ruche',
      appel: '« Suis-moi », dit l’indicateur',
      guide: 'L’indicateur vole un peu, attend, recommence',
      ruche: 'L’indicateur attend. Lui ne sait pas ouvrir',
      festin: 'L’indicateur patiente',
      merci: 'La cire pour lui : c’était le contrat',
      rentre: 'Le grand indicateur'
    })[Q.st];
