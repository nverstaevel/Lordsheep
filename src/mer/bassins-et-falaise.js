const _bmA = new THREE.Matrix4(),
  _bmB = new THREE.Matrix4(),
  _bm1 = new V3(),
  _bm2 = new V3(),
  _bm3 = new V3(),
  _bmK = new THREE.Color();

/* le repère du rivage : s vers le large, l le long de la côte, en unités du monde */
const bmY = R + 0.055;
const bmMare = scene.children.find(m => m.isMesh && m.geometry === waterGeo && m.material === waterMat),
  bmMont = () => Math.sin((heureDuMonde * TAU) / 40) > 0;

/* ---------- la pierre, l'eau, le sable ---------- */
const bmBas = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.3, 0.36, 0.1, 11), '#8a8078', Forme.place(0, -0.05, 0)],
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.5236;
      return [
        Forme.sphere(0.075, 7, 5),
        ['#a0968c', '#8a8078', '#746a62'][i % 3],
        Forme.place(Math.cos(a) * 0.27, 0.004 + 0.012 * (i % 3), Math.sin(a) * 0.27, 1.15, 0.62, 0.95, 0, i)
      ];
    }),
    ...Array.from({ length: 7 }, (_, i) => [
      Forme.sphere(0.022, 6, 4),
      i % 2 ? '#5f8a3e' : '#7a9a48',
      Forme.place(Math.cos(i * 0.9 + 0.2) * 0.3, 0.03, Math.sin(i * 0.9 + 0.2) * 0.3, 1.6, 0.5, 1.1)
    ]),
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.sphere(0.0095, 6, 4),
      i % 3 ? '#2e3a5a' : '#e8e0d0',
      Forme.place(Math.cos(i * 0.7 + 1) * 0.245, 0.038, Math.sin(i * 0.7 + 1) * 0.245, 0.7, 1, 1.2, 0, i)
    ])
  ]),
  5,
  0.008
);
const bmEau = Forme.enNombre(
    new THREE.CylinderGeometry(0.235, 0.235, 0.004, 20),
    5,
    new THREE.MeshBasicMaterial({ color: '#7fd4e4', transparent: true, opacity: 0.42, depthWrite: false })
  ),
  bmLam = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 14),
    Forme.matiereBD({ color: '#3d9be0', transparent: true, opacity: 0.8 })
  ); /* la lame s'efface sur ses bords : on ne voit que l'eau qui monte */
{
  const m = bmLam.material,
    f = m.onBeforeCompile;
  m.depthWrite = false;
  m.onBeforeCompile = sh => {
    f(sh);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vBm; void main() { vBm = position.y;');
    sh.fragmentShader = sh.fragmentShader
      /* elle s'éclaire comme la mer autour d'elle, d'un seul tenant : sans facettes, et sans ombre portée, que la mer ne reçoit pas */
      .replace('void main() {', 'varying float vBm; void main() {')
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(normalize(vWP), 0.)).xyz);'
      )
      .replace(/}\s*$/, ' gl_FragColor.a *= smoothstep(.12, .75, vBm); }');
  };
  m.customProgramCacheKey = () => 'bmlame';
}
bmLam.visible = false;
bmLam.renderOrder = 1;
bmLam.frustumCulled = false;
scene.add(bmLam);
const bmDun = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.4, 12, 7), '#f4dfa8', Forme.place(0, 0, 0, 1.5, 0.3, 0.85)],
      [Forme.sphere(0.26, 10, 6), '#f8e8ba', Forme.place(0.18, 0.03, 0.1, 1.4, 0.36, 0.8)],
      [Forme.sphere(0.2, 9, 6), '#ecd496', Forme.place(-0.32, 0.01, -0.08, 1.3, 0.32, 0.9)]
    ]),
    5,
    0.006
  ),
  bmOya = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          r = 0.012 + 0.002 * i,
          d = 0.035 + 0.01 * (i % 3);
        return Forme.branche(
          Forme.point(Math.cos(a) * r * 0.4, 0, Math.sin(a) * r * 0.4),
          Forme.point(Math.cos(a) * (r + d * 0.55), 0.085 + 0.02 * (i % 3), Math.sin(a) * (r + d * 0.55)),
          0.0032,
          0.0008,
          i % 2 ? '#a8b86a' : '#c8c884'
        );
      })
    ),
    BWN.oy,
    0.002
  );
const bmFal = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.42, 0.5, 0.62, 9), '#8f8a86', Forme.place(0, 0.22, 0)],
    [Forme.cylindre(0.34, 0.44, 0.4, 8), '#a39d98', Forme.place(0.05, 0.62, 0.02)],
    [Forme.cylindre(0.24, 0.3, 0.5, 7), '#7e7975', Forme.place(0.42, 0.16, 0.14)],
    [Forme.cylindre(0.18, 0.26, 0.4, 7), '#96908b', Forme.place(-0.42, 0.12, -0.1)],
    [Forme.sphere(0.36, 12, 6), '#7fae4a', Forme.place(0.05, 0.815, 0.02, 1, 0.2, 1)],
    [Forme.sphere(0.22, 9, 5), '#8cba54', Forme.place(0.42, 0.405, 0.14, 1.05, 0.2, 1.05)],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = i * 0.46 - 1.6,
        y = 0.24 + 0.13 * (i % 3);
      return [Forme.boite(0.15, 0.025, 0.09), '#b8b2ac', Forme.place(Math.sin(a) * 0.47, y, Math.cos(a) * 0.47, 1, 1, 1, 0, a)];
    }),
    ...[0, 1, 2, 3, 4, 5].map(i => {
      const a = i * 1.05;
      return [Forme.sphere(0.028, 7, 5), '#2a2422', Forme.place(0.05 + Math.cos(a) * 0.27, 0.845, 0.02 + Math.sin(a) * 0.27, 1, 0.75, 1)];
    }),
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.sphere(0.014, 5, 4),
      i % 2 ? '#ff9ac8' : '#ffc0dc',
      Forme.place(
        0.05 + Math.cos(i * 2.4) * (0.08 + 0.02 * i),
        0.885 - 0.005 * i,
        0.02 + Math.sin(i * 2.4) * (0.08 + 0.02 * i),
        1.2,
        0.6,
        1.2
      )
    ])
  ]),
  1,
  0.013
);
/* ---------- ceux des bassins ---------- */
const bmEto = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.013, 7, 5), '#ffffff', Forme.place(0, 0.004, 0, 1, 0.5, 1)],
    ...[0, 1, 2, 3, 4].flatMap(i => {
      const a = i * 1.2566;
      return [
        Forme.branche(
          Forme.point(Math.sin(a) * 0.006, 0.0035, Math.cos(a) * 0.006),
          Forme.point(Math.sin(a) * 0.044, 0.002, Math.cos(a) * 0.044),
          0.0085,
          0.0032,
          '#ffffff'
        ),
        ...[0, 1, 2].map(k => [
          Forme.sphere(0.0021, 4, 3),
          '#fff4d8',
          Forme.place(Math.sin(a) * (0.014 + 0.009 * k), 0.0105 - 0.0018 * k, Math.cos(a) * (0.014 + 0.009 * k))
        ])
      ];
    })
  ]),
  BWN.et,
  0.002
);
const bmAne = Forme.enNombreAvecContour(
    Forme.assembler([[Modelage.anemoneFermee(0.0138, 0.019), '#c03a4a', Forme.place(0, 0, 0)]]),
    BWN.an,
    0.002
  ),
  bmTen = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 0.785 + (i > 7 ? 0.39 : 0),
          r = i > 7 ? 0.009 : 0.0145;
        return Forme.branche(
          Forme.point(Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5),
          Forme.point(Math.cos(a) * r * 1.7, 0.017, Math.sin(a) * r * 1.7),
          0.0026,
          0.0014,
          i % 2 ? '#ffb0c0' : '#ff8aa0'
        );
      })
    ),
    BWN.an,
    0.0015
  );
const bmCoq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 7), '#ffffff', Forme.place(0, 0.016, -0.004, 1, 0.95, 1.05)],
      [Forme.sphere(0.012, 8, 6), '#f0dcc0', Forme.place(0.004, 0.021, -0.018, 1, 0.95, 1)],
      [Forme.cone(0.0085, 0.022, 7), '#ffffff', Forme.place(0.007, 0.025, -0.034, 1, 1, 1, -Math.PI / 2 + 0.35)],
      [Forme.cylindre(0.011, 0.012, 0.003, 9), '#7a4a3a', Forme.place(0, 0.0135, 0.0125, 1, 1, 1, Math.PI / 2 - 0.2)]
    ]),
    7,
    0.0022
  ),
  bmBer = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.009, 8, 6), '#e8683a', Forme.place(0, 0.01, 0.004, 0.95, 0.8, 1.3)],
      ...[1, -1].flatMap(k => [
        ...Modelage.patte(
          [Forme.point(k * 0.005, 0.009, 0.01), Forme.point(k * 0.0115, 0.0115, 0.013), Forme.point(k * 0.0095, 0.008, 0.018)],
          0.0022,
          0.0022,
          '#e8683a'
        ),
        [Forme.sphere(k > 0 ? 0.0066 : 0.005, 7, 5), '#f0804a', Forme.place(k * 0.009, 0.0072, 0.0195, 0.75, 0.7, 1.3)],
        [Forme.cone(0.0024, 0.0075, 4), '#fbe3cf', Forme.place(k * 0.0075, 0.0076, 0.0275, 1, 1, 0.7, Math.PI / 2, 0, 0)],
        [Forme.cylindre(0.0009, 0.0009, 0.011, 3), '#f0a878', Forme.place(k * 0.0035, 0.0175, 0.0125)],
        [Forme.sphere(0.0024, 5, 4), '#17110d', Forme.place(k * 0.0035, 0.0235, 0.0125)]
      ]),
      ...Modelage.pattes(2, {
        z0: 0.006,
        dz: 0.006,
        x: 0.006,
        y: 0.009,
        X: 0.022,
        h: 0.0135,
        e: 0.3,
        sol: 0.0005,
        r: 0.0019,
        c: '#d85a30'
      }),
      ...Modelage.antennes(0.002, 0.013, 0.013, 0.018, 0.0005, '#f0a878', { leve: 0.8, ouvre: 0.6 })
    ]),
    6,
    0.0018
  );
const bmHuC = oiseauDesHaies('#1e1e26', '#ffffff', '#ff5a22', 0.02, BWN.hu, [
  [Forme.cone(0.0044, 0.042, 5), '#ff5a22', Forme.place(0, 0.051, 0.054, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.004, 5, 4), '#ff3a1a', Forme.place(0.0098, 0.055, 0.0262)],
  [Forme.sphere(0.004, 5, 4), '#ff3a1a', Forme.place(-0.0098, 0.055, 0.0262)],
  ...[1, -1].map(k => [Forme.cylindre(0.0017, 0.0017, 0.022, 4), '#ff9a8a', Forme.place(k * 0.007, -0.003, 0.002)])
]);
const bmGrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 8, 6), '#c8a878', Forme.place(0, 0.026, -0.002, 0.92, 0.9, 1.25)],
      [Forme.sphere(0.0145, 8, 6), '#ffffff', Forme.place(0, 0.022, 0.005, 0.92, 0.85, 1.1)],
      [Forme.sphere(0.012, 8, 6), '#c8a878', Forme.place(0, 0.044, 0.013)],
      [Forme.cylindre(0.0122, 0.0135, 0.005, 9), '#2a2226', Forme.place(0, 0.0345, 0.0105, 1, 1, 1, 0.35)],
      [Forme.sphere(0.0075, 6, 4), '#ffffff', Forme.place(0, 0.0465, 0.0205, 1.1, 0.55, 0.7)],
      [Forme.cone(0.0026, 0.01, 5), '#ff9a2e', Forme.place(0, 0.043, 0.028, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.01, 0.003, 0.016), '#a88858', Forme.place(0, 0.028, -0.026)],
      ...[1, -1].map(k => [Forme.cylindre(0.0011, 0.0011, 0.014, 3), '#ffa04a', Forme.place(k * 0.005, 0.006, 0.002)]),
      ...Forme.oeil(0.0078, 0.0455, 0.0205, 0.0025)
    ]),
    5,
    0.002
  ),
  bmOeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.019, 0.021, 0.003, 9), '#e8d090', Forme.place(0, 0.001, 0)],
      ...[0, 1, 2].map(i => [
        Forme.sphere(0.0068, 7, 5),
        '#d8c8a0',
        Forme.place(Math.cos(i * 2.1) * 0.0075, 0.006, Math.sin(i * 2.1) * 0.0075, 0.9, 0.9, 1.2, 0, i * 2.1)
      ]),
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0015, 4, 3),
        '#5a4a3a',
        Forme.place(Math.cos(i * 1.05) * 0.009, 0.0115, Math.sin(i * 1.05) * 0.009)
      ])
    ]),
    1,
    0.0015
  );
/* ---------- ceux de la falaise ---------- */
const bmMcC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#22242e', Forme.place(0, 0.044, -0.004, 0.92, 1.15, 0.95)],
      [Forme.sphere(0.026, 9, 7), '#ffffff', Forme.place(0, 0.04, 0.007, 0.88, 1.1, 0.85)],
      [Forme.sphere(0.0215, 9, 7), '#22242e', Forme.place(0, 0.083, 0.002)],
      [Forme.sphere(0.0175, 8, 6), '#f4f2ee', Forme.place(0, 0.083, 0.0065, 1.12, 0.9, 0.85)],
      [Forme.cone(0.0125, 0.026, 6), '#ff7a26', Forme.place(0, 0.08, 0.0315, 0.55, 1, 1.15, Math.PI / 2)],
      [Forme.cone(0.0128, 0.012, 6), '#4a5a7a', Forme.place(0, 0.08, 0.0245, 0.56, 1, 1.16, Math.PI / 2)],
      [Forme.boite(0.0085, 0.0022, 0.012), '#ffd84a', Forme.place(0, 0.08, 0.0225)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0095, 6, 4), '#ff8a2e', Forme.place(k * 0.011, 0.004, 0.01, 1, 0.4, 1.5)],
        [Forme.cone(0.0036, 0.008, 3), '#4a5a7a', Forme.place(k * 0.0195, 0.0905, 0.0115)]
      ]),
      ...Forme.oeil(0.0186, 0.086, 0.0125, 0.0036)
    ]),
    BWN.mc + 1,
    0.0032
  ),
  bmPoi = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.0045, 5, 4),
        i % 2 ? '#dfeaf2' : '#b8ccd8',
        Forme.place((i - 2.5) * 0.0052, -0.004 - 0.003 * (i % 2), 0, 0.7, 2.1, 0.6, 0, 0, (i - 2.5) * 0.16)
      ])
    ),
    BWN.mc + 1,
    0.001
  );
const bmMoC = oiseauDesHaies('#ffffff', '#ffffff', '#e8d83a', 0.026, BWN.mo + 1, [
  [Forme.sphere(0.0195, 8, 6), '#a8b4c4', Forme.place(0, 0.036, -0.008, 0.98, 0.8, 1.25)],
  [Forme.boite(0.012, 0.0034, 0.01), '#22242e', Forme.place(0, 0.0325, -0.048)]
]);
const bmAll = [bmBas, bmEau, bmDun, bmOya, bmFal, bmEto, bmAne, bmTen, bmCoq, bmBer, bmHuC, bmGrC, bmOeu, bmMcC, bmPoi, bmMoC];

/* ---------- le lieu ---------- */

/* un point de la falaise : direction et hauteur au-dessus du sol local */
function bmPt(x, y, z) {
  _bm3.set(x, y, z).applyMatrix4(_bmA);
  const r = _bm3.length(),
    p = _bm3.clone().multiplyScalar(1 / r);
  return { p, y: r - Planete.rayonDuSol(p) };
}

/* ---------- les bassins ---------- */

/* ---------- les ermites : une coquille neuve, et tout le monde monte d'une taille ---------- */
const bmFile = i => bordDeMer.pointEn(-0.17, 0.34 - 0.075 * (5 - i) * 1.2);

/* ---------- les huîtriers à l'heure de la mer ---------- */

/* ---------- le gravelot ---------- */

/* ---------- la falaise ---------- */

/* ---------- le dessin ---------- */

bordDeMer.brancher();
