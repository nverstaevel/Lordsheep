const _dA = new THREE.Matrix4(),
  _dB = new THREE.Matrix4(),
  _dC = new THREE.Matrix4(),
  _d1 = new V3(),
  _d2 = new V3(),
  _d3 = new V3(),
  _dK = new THREE.Color();
const estEnEauProfonde = q => Planete.altitude(q) < -0.03 && !Planete.estPolaire(q),
  dpSol = q => R * (1 + Planete.altitude(q)),
  dpNuit = p => p.dot(directionDuSoleil) < -0.02;
/* nager : on tourne la tête, puis on avance ; o.r suit la profondeur voulue o.rv */
function nagerVers(o, q, v, dt, tour = 1.5) {
  _d1.copy(q).addScaledVector(o.p, -o.p.dot(q));
  const d = _d1.length();
  if (d > 1e-5) {
    _d1.divideScalar(d);
    const a = Math.min(1, dt * tour),
      s = o.h.dot(_d1);
    if (s < -0.96) _d1.addScaledVector(_d2.crossVectors(o.p, o.h), 0.5);
    o.h.lerp(_d1, a);
  }
  o.p.addScaledVector(o.h, v * dt).normalize();
  o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
  o.vv = v;
  return d < Math.max(0.006, v * 1.2);
}
const changerDeProfondeur = (o, r, dt, k = 0.5) => {
  const lo = dpSol(o.p) + (o.g || 0.05),
    c = clamp(r, lo, Math.max(lo, R - (o.gh || 0.05))),
    d = c - o.r,
    m = Math.min(Math.abs(d), dt * k * 0.3);
  o.r += Math.sign(d) * m;
  if (o.r < lo) o.r += (lo - o.r) * Math.min(1, dt * 4);
  o.pi = (o.pi || 0) + (clamp(-Math.sign(d) * Math.min(1, Math.abs(d) * 6) * 0.7, -0.8, 0.8) - (o.pi || 0)) * Math.min(1, dt * 1.5);
};

/* ---------- les bêtes ---------- */
const dpLum = (n, g, o = 0.95) =>
  Forme.enNombre(g, n, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
const dpLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 8, 6), '#4a6a86', Forme.place(0, 0, 0, 0.5, 0.9, 1.7)],
      [Forme.cone(0.012, 0.02, 4), '#6a8aa6', Forme.place(0, 0, -0.036, 0.3, 1, 1, Math.PI / 2)],
      ...Forme.oeil(0.0082, 0.004, 0.02, 0.0052, '#d8f0ff')
    ]),
    DPN.la,
    0.003
  ),
  dpLaL = dpLum(
    DPN.la,
    Forme.assembler(
      Array.from({ length: 10 }, (_, i) => [
        Forme.sphere(0.0034, 5, 4),
        '#8ae8ff',
        Forme.place((i % 2 ? 1 : -1) * 0.0085, -0.006 + 0.002 * (i % 3), -0.02 + 0.009 * (i >> 1))
      ])
    )
  );
const dpBaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 11, 9), '#4a3a44', Forme.place(0, 0, 0, 0.95, 0.9, 1.1)],
      [Forme.sphere(0.045, 8, 6), '#5a4652', Forme.place(0, 0.004, -0.075, 0.6, 0.8, 1.2)],
      [Forme.cone(0.045, 0.06, 5), '#6a5462', Forme.place(0, 0.004, -0.135, 0.25, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.056, 9, 6), '#1c1016', Forme.place(0, -0.012, 0.045, 1, 0.5, 0.8, 0.25)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.cone(0.0045, 0.026, 4),
        '#f0ece0',
        Forme.place(Math.sin((i - 4) * 0.3) * 0.052, -0.028, 0.045 + Math.cos((i - 4) * 0.3) * 0.042, 1, 1, 1, -0.25)
      ]),
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.cone(0.0045, 0.022, 4),
        '#f0ece0',
        Forme.place(Math.sin((i - 3) * 0.34) * 0.05, 0.016, 0.042 + Math.cos((i - 3) * 0.34) * 0.042, 1, 1, 1, Math.PI + 0.2)
      ]),
      Forme.branche(new V3(0, 0.062, 0.03), new V3(0, 0.13, 0.06), 0.004, 0.003, '#6a5462'),
      Forme.branche(new V3(0, 0.129, 0.06), new V3(0, 0.125, 0.118), 0.003, 0.0022, '#6a5462'),
      ...[1, -1].map(k => [Forme.sphere(0.022, 6, 4), '#6a5462', Forme.place(k * 0.072, -0.02, -0.02, 0.35, 0.7, 1, 0, k * 0.7)]),
      ...Forme.oeil(0.036, 0.042, 0.048, 0.0075, '#c8e8d0')
    ]),
    2,
    0.006
  ),
  dpBaL = dpLum(2, new THREE.SphereGeometry(0.016, 8, 6));
const dpCaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.135, 13, 10), '#5c5f68', Forme.place(0, 0, -0.05, 0.85, 0.82, 2.5)],
      [Forme.sphere(0.128, 12, 9), '#666a74', Forme.place(0, 0.022, 0.23, 0.88, 0.92, 1.5)],
      [Forme.sphere(0.05, 8, 6), '#8a8e98', Forme.place(0, -0.082, 0.22, 0.5, 0.4, 3.2)],
      [Forme.sphere(0.07, 8, 6), '#5c5f68', Forme.place(0, 0.01, -0.36, 0.55, 0.7, 1.9)],
      [Forme.sphere(0.03, 6, 5), '#5c5f68', Forme.place(0, 0.1, -0.17, 0.5, 0.8, 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.05, 7, 5), '#50535c', Forme.place(k * 0.12, -0.05, 0.08, 1.3, 0.2, 0.7, 0, k * 0.5, k * -0.35)],
        [Forme.sphere(0.0075, 6, 5), '#14141a', Forme.place(k * 0.108, -0.012, 0.15)],
        [Forme.sphere(0.0025, 4, 3), '#ffffff', Forme.place(k * 0.114, -0.009, 0.153)]
      ]),
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.cylindre(0.02, 0.02, 0.003, 9),
        '#878b95',
        Forme.place((i % 2 ? 1 : -1) * 0.098, 0.04 + 0.012 * (i % 3), 0.16 + 0.05 * i, 0.7, 1, 0.7, 0, 0, (i % 2 ? -1 : 1) * 1.2)
      ])
    ]),
    1,
    0.011
  ),
  dpCaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 6), '#5c5f68', Forme.place(0, 0, -0.05, 0.5, 0.5, 2)],
      ...[1, -1].map(k => [Forme.sphere(0.1, 8, 5), '#50535c', Forme.place(k * 0.075, 0, -0.14, 1.05, 0.14, 0.55, 0, k * -0.45)])
    ]),
    1,
    0.008
  );
const dpKaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.048, 10, 8), '#c8485a', Forme.place(0, 0, -0.1, 0.85, 0.85, 2.6)],
      [Forme.cone(0.045, 0.08, 8), '#c8485a', Forme.place(0, 0, -0.24, 1, 1, 0.9, -Math.PI / 2)],
      ...[1, -1].map(k => [Forme.sphere(0.045, 6, 4), '#d8606e', Forme.place(k * 0.045, 0, -0.22, 0.9, 0.14, 0.9, 0, k * 0.6)]),
      [Forme.sphere(0.036, 9, 7), '#d8606e', Forme.place(0, 0, 0.03, 0.95, 0.9, 1.1)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.018, 8, 6), '#f8f0d8', Forme.place(k * 0.031, 0.006, 0.03)],
        [Forme.sphere(0.011, 7, 5), '#141018', Forme.place(k * 0.042, 0.006, 0.032)],
        [Forme.sphere(0.0035, 4, 3), '#ffffff', Forme.place(k * 0.05, 0.011, 0.035)]
      ])
    ]),
    1,
    0.006
  ),
  dpKaB = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.004, 0.009, 0.2, 5), '#d8606e', Forme.place(0, -0.1, 0)],
        [Forme.sphere(0.008, 5, 4), '#f0a8a8', Forme.place(0, -0.2, 0)]
      ]),
      10,
      0.004
    ),
    0.001
  );
const dpDuC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.042, 10, 8), '#f0a07a', Forme.place(0, 0.02, 0, 1, 0.95, 1)],
      [Forme.sphere(0.05, 9, 5), '#e88a68', Forme.place(0, -0.01, 0, 1.1, 0.5, 1.1)],
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.cone(0.0075, 0.034, 4),
        '#e88a68',
        Forme.place(Math.cos(i * 0.785) * 0.042, -0.028, Math.sin(i * 0.785) * 0.042, 1, 1, 1, Math.PI)
      ]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.009, 7, 5), '#1a1418', Forme.place(k * 0.022, 0.02, 0.036)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.025, 0.024, 0.043)]
      ])
    ]),
    3,
    0.004
  ),
  dpDuO = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.026, 7, 5), '#f6b492', Forme.place(0.024, 0, 0, 1.1, 0.2, 0.75)]]),
    6,
    0.003
  );
const dpCtC = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.03, 9, 8), '#e8f4ff', Forme.place(0, 0, 0, 0.85, 1.25, 0.85)]]),
    DPN.cte,
    new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.3, depthWrite: false })
  ),
  dpCtL = dpLum(DPN.cte * 8, Forme.assembler([[Forme.sphere(0.004, 5, 4), '#ffffff', Forme.place(0, 0, 0, 0.8, 5, 0.8)]]));
const dpSiL = dpLum(
  DPN.si,
  Forme.assembler([
    [Forme.sphere(0.013, 7, 5), '#ffffff', Forme.place(0, 0, 0)],
    [Forme.cylindre(0.0015, 0.0008, 0.075, 3), '#8ab8ff', Forme.place(0, -0.04, 0)]
  ]),
  0.8
);
const dpRbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 13, 9), '#4f6f8c', Forme.place(0, 0.004, 0, 1, 0.8, 3)],
      [Forme.sphere(0.095, 11, 7), '#eef4f6', Forme.place(0, -0.018, 0.01, 0.95, 0.72, 2.9)],
      [Forme.sphere(0.09, 11, 7), '#4f6f8c', Forme.place(0, 0.006, 0.21, 1.18, 0.62, 0.9)],
      [Forme.boite(0.15, 0.012, 0.012), '#1c2832', Forme.place(0, -0.006, 0.29)],
      [Forme.sphere(0.05, 8, 6), '#4f6f8c', Forme.place(0, 0.01, -0.27, 0.6, 0.7, 2.2)],
      ocean.finir(0, 0.07, -0.05, 0, 1, -0.6, 0.1, 0.05, '#456480'),
      ...[1, -1].flatMap(k => [
        ocean.finir(k * 0.08, -0.03, 0.1, k, -0.15, -0.6, 0.17, 0.05, '#456480', 'y', 0.2),
        [Forme.sphere(0.006, 5, 4), '#12161c', Forme.place(k * 0.1, 0.004, 0.22)]
      ]),
      ...Array.from({ length: 44 }, (_, i) => {
        const z = -0.22 + (i >> 2) * 0.042,
          a = [-0.95, -0.35, 0.35, 0.95][i % 4] + ((i >> 2) & 1 ? 0.2 : -0.1),
          w = Math.sqrt(Math.max(0.05, 1 - (z / 0.3) ** 2));
        return [
          Forme.sphere(0.0075, 5, 3),
          '#f4fafc',
          Forme.place(Math.sin(a) * 0.1 * w, 0.004 + Math.cos(a) * 0.08 * w, z, 1, 0.5, 1, 0, 0, -a)
        ];
      })
    ]),
    1,
    0.009
  ),
  dpRbQ = Forme.enNombreAvecContour(
    Forme.assembler([ocean.finir(0, 0, 0, 0, 1, -0.7, 0.17, 0.05, '#456480'), ocean.finir(0, 0, 0, 0, -1, -0.7, 0.11, 0.04, '#456480')]),
    1,
    0.006
  );
/* la baleine tombée : le corps, les os, et ceux qui viennent */
const dpFoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.14, 12, 9), '#3f5878', Forme.place(0, 0.08, 0, 0.95, 0.8, 2.7)],
      [Forme.sphere(0.12, 10, 7), '#c8d4dc', Forme.place(0, 0.055, 0.08, 0.92, 0.65, 2.2)],
      [Forme.sphere(0.05, 8, 6), '#3f5878', Forme.place(0, 0.06, -0.4, 0.6, 0.5, 2)],
      ...[1, -1].map(k => [Forme.sphere(0.1, 7, 4), '#36506e', Forme.place(k * 0.08, 0.055, -0.5, 1, 0.12, 0.5, 0, k * -0.4)])
    ]),
    1,
    0.01
  ),
  dpOsC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 8, 6), '#ece4d0', Forme.place(0, 0.045, 0.3, 0.8, 0.55, 1.2)],
      [Forme.cone(0.06, 0.22, 6), '#e4dac2', Forme.place(0, 0.035, 0.46, 0.8, 1, 0.4, Math.PI / 2)],
      ...[1, -1].map(k => Forme.branche(new V3(k * 0.07, 0.02, 0.28), new V3(k * 0.015, 0.012, 0.58), 0.012, 0.007, '#ddd2b8')),
      ...Array.from({ length: 15 }, (_, i) => [
        Forme.sphere(0.019, 6, 4),
        i % 2 ? '#ece4d0' : '#ddd2b8',
        Forme.place(0, 0.045 - 0.0012 * i, 0.19 - i * 0.05, 1, 0.8, 0.9)
      ]),
      ...Array.from({ length: 7 }, (_, i) =>
        [1, -1].flatMap(k => {
          const z = 0.16 - i * 0.05,
            w = 0.1 - Math.abs(i - 2) * 0.008;
          return [
            Forme.branche(new V3(0, 0.05, z), new V3(k * w, 0.1, z - 0.01), 0.009, 0.007, '#ece4d0'),
            Forme.branche(new V3(k * w, 0.099, z - 0.01), new V3(k * w * 1.15, 0.0, z - 0.03), 0.007, 0.004, '#ddd2b8')
          ];
        })
      ).flat()
    ]),
    1,
    0.006
  );
const dpMyC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.0075, 0.0035, 0.1, 6), '#c89a9a', Forme.place(0, 0.05, 0)],
        [Forme.sphere(0.008, 6, 4), '#e0b4b0', Forme.place(0, 0.1, 0)]
      ]),
      DPN.my,
      0.003
    ),
    6
  ),
  dpCrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 8, 5), '#f0d8cc', Forme.place(0, 0.02, 0, 1.15, 0.6, 1)],
      ...Array.from({ length: 8 }, (_, i) => {
        const k = i % 2 ? 1 : -1,
          z = (0.5 - (i >> 1) / 3) * 0.03;
        return [Forme.cylindre(0.0022, 0.0016, 0.036, 3), '#e8c4b4', Forme.place(k * 0.029, 0.014, z, 1, 1, 1, 0, 0, k * 0.95)];
      }),
      ...[1, -1].map(k => [Forme.sphere(0.0075, 5, 4), '#f8e8e0', Forme.place(k * 0.017, 0.018, 0.024, 0.8, 0.8, 1.3)])
    ]),
    DPN.cr,
    0.003
  );
const dpVeC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.0022, 0.003, 0.03, 4), '#f0c8c0', Forme.place(0, 0.014, 0)],
        ...[0, 1, 2, 3].map(i => [
          Forme.cone(0.0045, 0.026, 4),
          '#e8303e',
          Forme.place(
            Math.cos(i * 1.57) * 0.005,
            0.038,
            Math.sin(i * 1.57) * 0.005,
            1,
            1,
            1,
            Math.sin(i * 1.57) * 0.4,
            0,
            -Math.cos(i * 1.57) * 0.4
          )
        ])
      ]),
      DPN.ve,
      0.002
    ),
    4
  ),
  dpJaC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.012, 0.016, 0.03, 7), '#ffffff', Forme.place(0, 0.013, 0)],
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.cone(0.004, 0.03, 4),
          '#ffffff',
          Forme.place(
            Math.cos(i * 0.698) * 0.013,
            0.04,
            Math.sin(i * 0.698) * 0.013,
            1,
            1,
            1,
            Math.sin(i * 0.698) * 0.5,
            0,
            -Math.cos(i * 0.698) * 0.5
          )
        ])
      ]),
      DPN.ja,
      0.003
    ),
    3
  );
const dpAll = [
  dpLaC,
  dpLaL,
  dpBaC,
  dpBaL,
  dpCaC,
  dpCaQ,
  dpKaC,
  dpKaB,
  dpDuC,
  dpDuO,
  dpCtC,
  dpCtL,
  dpSiL,
  dpRbC,
  dpRbQ,
  dpFoC,
  dpOsC,
  dpMyC,
  dpCrC,
  dpVeC,
  dpJaC
];

/* ---------- la vie d'en bas ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

grandsFonds.brancher();
