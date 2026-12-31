const TBN = SUR_TELEPHONE ? { m: 90, s: 70, l: 46, d: 20, p: 9, b: 5, w: 4 } : { m: 150, s: 120, l: 80, d: 34, p: 13, b: 7, w: 5 },
  _tbA = new THREE.Matrix4(),
  _tbB = new THREE.Matrix4(),
  _tbC = new THREE.Matrix4(),
  _tb1 = new V3(),
  _tb2 = new V3(),
  _tbK = new THREE.Color();

const tbMou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 6), '#ffffff', Forme.place(0, 0, 0, 0.07, 0.044, 0.06)],
    [Forme.sphere(0.5, 8, 5), '#e8e8e0', Forme.place(0.03, -0.002, 0.014, 0.044, 0.036, 0.042)],
    [Forme.sphere(0.5, 8, 5), '#f4f4ec', Forme.place(-0.026, -0.002, -0.014, 0.042, 0.034, 0.046)]
  ]),
  TBN.m,
  0.004
);
const tbCar = Forme.enNombre(
  Forme.assembler(
    [-0.5, -0.25, 0, 0.22, 0.45].map((a, i) => [
      Forme.cone(0.0042, 0.085 - 0.008 * Math.abs(i - 2), 4),
      i % 2 ? '#8aa04a' : '#a4b058',
      Forme.place(a * 0.03, 0.038, 0.008 * (i % 2), 1, 1, 1, 0.1 * (i % 2 ? 1 : -1), 0, -a * 0.75)
    ])
  ),
  TBN.s
);
const tbLin = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.0016, 0.002, 0.07, 4), '#8a9a5a', Forme.place(0, 0.035, 0)],
    [Forme.sphere(0.5, 8, 6), '#fffef6', Forme.place(0, 0.077, 0, 0.021, 0.024, 0.021)],
    [Forme.cylindre(0.0016, 0.002, 0.056, 4), '#8a9a5a', Forme.place(0.016, 0.028, 0.006, 1, 1, 1, 0, 0, -0.2)],
    [Forme.sphere(0.5, 8, 6), '#fffdf0', Forme.place(0.022, 0.06, 0.006, 0.018, 0.02, 0.018)]
  ]),
  TBN.l
);
/* la droséra : une rosette, et des feuilles qui se referment */
const tbRos = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 7, 4), '#7a9a3a', Forme.place(0, 0.003, 0, 0.016, 0.008, 0.016)],
      [Forme.cylindre(0.0012, 0.0014, 0.05, 4), '#b8503a', Forme.place(0, 0.026, 0, 1, 1, 1, 0.08)],
      [Forme.sphere(0.5, 6, 4), '#fff4f4', Forme.place(0.001, 0.053, 0.004, 0.008, 0.008, 0.008)]
    ]),
    TBN.d
  ),
  tbFeu = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.024, 4), '#a8703a', Forme.place(0, 0.002, 0.013, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 4), '#d8483a', Forme.place(0, 0.003, 0.029, 0.014, 0.005, 0.015)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.5, 4, 3),
        '#ffd8e0',
        Forme.place(Math.cos(i * 1.05) * 0.0068, 0.0085, 0.029 + Math.sin(i * 1.05) * 0.007, 0.0036, 0.0036, 0.0036)
      ])
    ]),
    TBN.d * 5
  );
/* la sarracénie : des cornets rayés, un couvercle, et la pluie au fond */
const tbSar = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [0, 0.055, 0],
      [2.1, 0.044, 0.02],
      [4.2, 0.049, 0.019]
    ]
      .flatMap(([a, h, d], i) => {
        const x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        return [
          [Forme.cylindre(0.0125, 0.005, h, 8), i ? '#b85a4a' : '#a8483e', Forme.place(x, h / 2, z)],
          [Forme.cylindre(0.0145, 0.012, 0.004, 9), '#e0a070', Forme.place(x, h, z)],
          [Forme.cylindre(0.0105, 0.0105, 0.0022, 8), '#4a1c1c', Forme.place(x, h + 0.0016, z)],
          [Forme.sphere(0.5, 8, 5), '#cf6a50', Forme.place(x, h + 0.016, z - 0.0125, 0.029, 0.029, 0.007, -0.35)]
        ];
      })
      .concat([
        [Forme.cylindre(0.0014, 0.0018, 0.075, 4), '#7a8a4a', Forme.place(-0.016, 0.037, -0.012)],
        [Forme.sphere(0.5, 8, 5), '#d84a5a', Forme.place(-0.016, 0.074, -0.012, 0.022, 0.016, 0.022)]
      ])
  ),
  TBN.p,
  0.003
);
/* la grue : posée, elle a des jambes */
const tbCor = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 7), '#b8bec8', Forme.place(0, 0, 0, 0.046, 0.048, 0.088, 0.12)],
    [Forme.sphere(0.5, 8, 5), '#8a909c', Forme.place(0, 0.012, -0.018, 0.05, 0.036, 0.07, 0.1)],
    ...[
      [0, 0.001, -0.052, -0.55],
      [0.01, -0.004, -0.05, -0.75],
      [-0.01, -0.004, -0.05, -0.75],
      [0, -0.012, -0.05, -0.95]
    ].map(([x, y, z, a]) => [Forme.sphere(0.5, 6, 4), '#4a4e5a', Forme.place(x, y, z, 0.016, 0.014, 0.056, a)])
  ]),
  7,
  0.004
);
const tbCou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0085, 0.013, 0.05, 7), '#8a909c', Forme.place(0, 0.02, 0.006, 1, 1, 1, 0.28)],
    [Forme.cylindre(0.0068, 0.0085, 0.044, 7), '#4a4e5a', Forme.place(0, 0.062, 0.013, 1, 1, 1, 0.08)],
    [Forme.sphere(0.5, 8, 6), '#4a4e5a', Forme.place(0, 0.09, 0.018, 0.021, 0.021, 0.027)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(-0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#d8433a', Forme.place(0, 0.1, 0.017, 0.014, 0.006, 0.015)],
    [Forme.cone(0.0042, 0.036, 6), '#8a7a5a', Forme.place(0, 0.087, 0.046, 1, 1, 1, Math.PI / 2 + 0.05)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(-0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)]
  ]),
  7,
  0.0035
);
const tbCui = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0044, 0.0034, 0.04, 5), '#4a4a50', Forme.place(0, -0.02, 0)],
      [Forme.sphere(0.5, 5, 4), '#3a3a40', Forme.place(0, -0.04, 0, 0.009, 0.009, 0.009)]
    ]),
    14
  ),
  tbTib = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.003, 0.0026, 0.042, 5), '#3a3a40', Forme.place(0, -0.021, 0)],
      [Forme.boite(0.0036, 0.003, 0.02), '#3a3a40', Forme.place(0, -0.041, 0.006)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(0.005, -0.041, 0.005, 1, 1, 1, 0, 0.5)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(-0.005, -0.041, 0.005, 1, 1, 1, 0, -0.5)]
    ]),
    14
  ),
  tbAil = Forme.enNombre(amAil.geometry, 14);
const tbLib = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.005, 0.0032, 0.088, 6), '#c8402a', Forme.place(0, 0, -0.04, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 5), '#8a3022', Forme.place(0, 0.001, 0.01, 0.022, 0.022, 0.03)],
      [Forme.sphere(0.5, 7, 5), '#5a241c', Forme.place(0, 0.003, 0.029, 0.02, 0.017, 0.016)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(0.008, 0.008, 0.031, 0.012, 0.012, 0.012)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(-0.008, 0.008, 0.031, 0.012, 0.012, 0.012)]
    ]),
    TBN.b,
    0.0025
  ),
  tbLia = Forme.enNombre(rvWing.geometry, TBN.b, rvWing.material);
const tbMch = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.00399, 7, 5), '#23252c', Forme.place(0, 0, 0.000475, 1, 0.95, 1.1)],
    [Forme.sphere(0.00418, 7, 5), '#23252c', Forme.place(0, -0.00038, -0.00494, 0.95, 0.85, 1.25)],
    ...[1, -1].map(k => [Forme.sphere(0.00247, 6, 4), '#8a2f2a', Forme.place(k * 0.00171, 0.000475, 0.00494, 0.9, 1.1, 0.9)]),
    ...Modelage.ailettes(0.01188, 0.00494, 0.00133, 0.00361, 0.000475, '#dfe9f2'),
    ...Modelage.pattes(3, {
      z0: 0.00247,
      dz: 0.00209,
      x: 0.0019,
      y: -0.002375,
      X: 0.00627,
      h: -0.00209,
      e: 0.45,
      sol: -0.00589,
      r: 0.000399,
      c: '#22262c'
    })
  ]),
  3
);
const tbAll = [tbMou, tbCar, tbLin, tbRos, tbFeu, tbSar, tbCor, tbCou, tbCui, tbTib, tbAil, tbLib, tbLia, tbMch];
for (const m of tbAll) if (!Z2M.includes(m)) Z2M.push(m);
/* le sol : un tapis de mousses, et des mares sombres */
class SolDeTourbiere {
  a = 44;
  r = [0, 0.16, 0.32, 0.48, 0.62, 0.75, 0.86, 0.95, 1.03];

  maillageDuSol() {
    const pt = (i, j) => {
      const a = ((j % this.a) / this.a) * TAU;
      return Sphere.decaler(tourbiere.c, Math.max(1e-5, this.r[i] * tourbiere.r * tbBord(a)), a, new V3());
    };
    tbQ = [];
    const A = tbSol.geometry.attributes;
    let n = 0;
    const pose = (i, j) => {
      const q = pt(i, j),
        b = this.r[i] > 1 ? -0.02 : this.r[i] > 0.9 ? 0.003 : 0.008,
        r = Math.max(Planete.rayonDuSol(q), R + 0.004) + b;
      A.position.setXYZ(n, q.x * r, q.y * r, q.z * r);
      A.normal.setXYZ(n, q.x, q.y, q.z);
      tbQ.push([q, this.r[i]]);
      n++;
    };
    for (let i = 0; i < this.r.length - 1; i++)
      for (let j = 0; j < this.a; j++) {
        if (i) {
          pose(i, j);
          pose(i + 1, j);
          pose(i, j + 1);
        }
        pose(i, j + 1);
        pose(i + 1, j);
        pose(i + 1, j + 1);
      }
    tbSol.geometry.setDrawRange(0, n);
    for (const k in A) A[k].needsUpdate = true;
    const W = tbEau.geometry.attributes;
    n = 0;
    for (const o of tourbiere.O) {
      let r = 0;
      for (let j = 0; j < 9; j++) r = Math.max(r, Planete.rayonDuSol(Sphere.decaler(o.p, j ? o.r : 0, j * 0.8, _tb1)));
      o.y = r + 0.009;
      const v = j => {
        const a = (j / 18) * TAU;
        return Sphere.decaler(o.p, o.r * (1 + 0.12 * Math.sin(a * 2 + o.f) + 0.08 * Math.sin(a * 3 + o.f * 2)), a, new V3());
      };
      for (let j = 0; j < 18; j++)
        for (const [q, c] of [
          [o.p, 1],
          [v(j), 0],
          [v(j + 1), 0]
        ]) {
          W.position.setXYZ(n, q.x * o.y, q.y * o.y, q.z * o.y);
          W.normal.setXYZ(n, q.x, q.y, q.z);
          _tbK.set(c ? '#3c5058' : '#6a7c74');
          W.color.setXYZ(n++, _tbK.r, _tbK.g, _tbK.b);
        }
    }
    tbEau.geometry.setDrawRange(0, n);
    for (const k in W) W[k].needsUpdate = true;
    tourbiere.sn = -1;
  }
}
const solDeTourbiere = new SolDeTourbiere();
const tbGeo = n => {
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  },
  tbSol = new THREE.Mesh(tbGeo(solDeTourbiere.a * 48), Forme.matiere(1)),
  TBO = 8,
  tbEau = new THREE.Mesh(tbGeo(TBO * 18 * 3), new THREE.MeshBasicMaterial({ vertexColors: true }));
for (const m of [tbSol, tbEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
let tbQ = [];
const tbBruT = new TexturePeinte(128, 64)
  .haloBlanc(
    64,
    64,
    4,
    62,
    [
      [0, 0.85],
      [0.5, 0.36],
      [1, 0]
    ],
    0.5
  )
  .texture();
/** n nappes de brume, encore invisibles. */
const nappesDeBrume = n =>
  Array.from({ length: n }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tbBruT, transparent: true, opacity: 0, depthWrite: false }));
    s.visible = false;
    scene.add(s);
    return s;
  });
const tbBru = nappesDeBrume(SUR_TELEPHONE ? 7 : 11),
  tbFf = Array.from({ length: TBN.w }, () => {
    const s = glowSprite('#a8dcff');
    if (!s.parent) scene.add(s);
    s.visible = false;
    return s;
  });
const tbBord = a => 1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2.2);
const tbOk = q => tourbiere.entrer(q, 0.95) && Planete.altitude(q) > NIVEAU_DES_TERRES;

/* ---------- la vie ---------- */

const g0Pluie = c => Planete.pleut(c),
  now0 = () => souffleVivant.value,
  Y0 = new V3(0, 1, 0);

/* ---------- l'image ---------- */

tourbiere.brancher();
