const ETC = SUR_TELEPHONE ? { max: 7, cig: 4, moi: 5 } : { max: 10, cig: 5, moi: 7 },
  ETR = 0.062;
const _t1 = new V3(),
  _t2 = new V3(),
  _t3 = new V3(),
  _t4 = new V3(),
  _tA = new THREE.Matrix4(),
  _tM = new THREE.Matrix4(),
  _tK = new THREE.Color(),
  _tL = new THREE.Color();
const etEte = () => ecosysteme.si === 1,
  etEl = p => p.dot(directionDuSoleil);

/* ---------- la mare : l'eau, la boue, les craquelures ---------- */
const etGeo = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setDrawRange(0, 0);
  return g;
};
const etBoue = new THREE.Mesh(etGeo(), Forme.matiere(1)),
  etEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.9 }));
for (const m of [etBoue, etEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
etEau.renderOrder = 1;
const etHaz = (i, j) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5;
  return x - Math.floor(x);
};

function etMaille(g, F) {
  const P = g.attributes.position,
    N = g.attributes.normal,
    C = g.attributes.color;
  let i = 0;
  F((A, k) => {
    for (const a of A) {
      if (i >= 1500) return;
      P.setXYZ(i, a.x, a.y, a.z);
      const l = 1 / a.length();
      N.setXYZ(i, a.x * l, a.y * l, a.z * l);
      C.setXYZ(i, k.r, k.g, k.b);
      i++;
    }
  });
  P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  g.setDrawRange(0, i);
}
const etRay = [0, 0.22, 0.42, 0.62, 0.8, 1, 1.2],
  etSect = [5, 9, 13, 17, 21, 25],
  etQ = Array.from({ length: 5 }, () => new V3());

/* le soleil qu'il fera ici l'été prochain : une saison est plus courte qu'un jour */
const etJour = q => {
  const an = Math.floor(heureDuMonde / 288) * 288 + (ecosysteme.si > 1 || (ecosysteme.si === 1 && ecosysteme.f > 0.6) ? 288 : 0);
  let m = 0;
  for (let i = 0; i < 8; i++) {
    const a = ((an + 72 * (1.05 + i * 0.08)) / DAY) * TAU;
    if ((q.x * Math.cos(a) + q.y * 0.35 + q.z * Math.sin(a)) / 1.0595 > 0.05) m++;
  }
  return m / 8;
};
const etSecPied = (a, b) => {
  const n = Math.ceil(Sphere.distance(a, b) / 0.035);
  for (let i = 1; i < n; i++) {
    _t4
      .copy(a)
      .lerp(b, i / n)
      .normalize();
    if (!Planete.convientALaMarche(_t4)) return false;
  }
  return true;
};

/* ---------- la trêve : le renard boit à côté du lapin ---------- */
const ETB = {
  deer: [0.034, 0.03],
  sheep: [0.03, 0.025],
  boar: [0.034, 0.025],
  fox: [0.026, 0.03],
  rabbit: [0.018, 0.036],
  camel: [0.05, 0.026]
};
const etLibre = (k, e) =>
  !e.et &&
  !(e.al > 0) &&
  !(e.run > 0) &&
  !e.adieu &&
  (!e.z3 || ['shade', 'drink'].includes(e.z3.k)) &&
  !(e.st === 'flee') &&
  (k === 'deer'
    ? !e.fa && !e.duel && !e.def
    : k === 'sheep'
      ? !e.lamb
      : k === 'boar'
        ? ['forage', 'root', 'sleep'].includes(e.st)
        : k === 'fox'
          ? ['walk', 'sit', 'sleep'].includes(e.st) && !e.tan
          : k === 'rabbit'
            ? e.alive && !e.held && e.age > 25
            : !e.pt && e.st !== 'rest');
function etAngle(k) {
  const rw = grandEte.reveiller(),
    d = ETB[k][0],
    l = (d * 0.62) / Math.max(0.02, rw + d * 0.5);
  let a = null,
    bs = 0;
  for (let i = 0; i < 26; i++) {
    const x = rnd(0, TAU);
    let m = 9;
    for (const J of grandEte.J) {
      const w =
        Math.abs(Math.atan2(Math.sin(x - J.a), Math.cos(x - J.a))) - l - (ETB[J.kd][0] * 0.62) / Math.max(0.02, rw + ETB[J.kd][0] * 0.5);
      m = Math.min(m, w);
    }
    if (m > bs) {
      bs = m;
      a = x;
    }
  }
  return a;
}

/* ---------- les cigales : un chœur qui s'accorde, et qui se tait d'un coup ----------
   Chacune chante puis se repose. Entendre les autres avance ou retarde son tour (Kuramoto), et l'alarme court de tronc en tronc. */
const cgC = Forme.enNombreAvecContour(
  Forme.assembler([
    /* la cigale : large front, yeux aux coins, abdomen annelé qui s'amincit */
    [Forme.sphere(0.0125, 9, 7), '#5a5140', Forme.place(0, 0.009, -0.002, 0.95, 0.8, 1.25)],
    [Forme.sphere(0.0092, 8, 6), '#5a5140', Forme.place(0, 0.0082, -0.0145, 0.85, 0.75, 1.25)],
    [Forme.sphere(0.0125, 9, 6), '#6b6048', Forme.place(0, 0.0105, 0.0085, 1.1, 0.8, 0.8)],
    [Forme.sphere(0.0098, 8, 6), '#6b6048', Forme.place(0, 0.0105, 0.0195, 1.35, 0.72, 0.62)],
    ...[-0.0085, -0.0135, -0.0185].map((z, i) => [
      Forme.sphere(0.0101 - i * 0.0013, 8, 5),
      '#38332a',
      Forme.place(0, 0.0086, z, 0.95, 0.82, 0.12)
    ]),
    ...[1, -1].map(k => [Forme.sphere(0.0041, 7, 5), '#b8402a', Forme.place(k * 0.0125, 0.0122, 0.0205)]),
    ...Modelage.pattes(3, { z0: 0.0145, dz: 0.0075, x: 0.007, y: 0.005, X: 0.02, h: 0.0095, e: 0.3, r: 0.0013, c: '#3a3428' })
  ]),
  24,
  0.0022
);
const cgW = [1, -1].map(k => {
  const m = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 5), '#e8efe2', placerEnMatrice(k * 0.006, 0.002, -0.02, 0.72, 0.1, 2.3, 0, k * -0.12)],
      [Forme.boite(0.0014, 0.0016, 0.05), '#6d7a58', placerEnMatrice(k * 0.011, 0.0036, -0.02, 1, 1, 1, 0, k * -0.14)],
      [Forme.boite(0.0014, 0.0016, 0.036), '#6d7a58', placerEnMatrice(k * 0.004, 0.0036, -0.02, 1, 1, 1, 0, k * -0.3)]
    ]),
    24
  );
  return m;
});
const cgX = Forme.enNombreAvecContour(
  Forme.assembler([
    /* la mue : la peau vide, le dos fendu, les pattes d'avant en crochet */
    [Forme.sphere(0.0125, 9, 6), '#c08a4a', Forme.place(0, 0.009, -0.002, 0.95, 0.85, 1.35)],
    ...[-0.009, -0.014].map((z, i) => [Forme.sphere(0.0116 - i * 0.0022, 8, 5), '#a06c34', Forme.place(0, 0.009, z, 0.95, 0.85, 0.12)]),
    [Forme.sphere(0.0115, 9, 6), '#b07a3c', Forme.place(0, 0.01, 0.014, 1.05, 0.88, 0.85)],
    [Forme.sphere(0.011, 6, 5), '#4a2c14', Forme.place(0, 0.0112, 0.0065, 0.16, 0.86, 1.05)],
    ...[1, -1].map(k => [Forme.sphere(0.0038, 7, 5), '#e8bf85', Forme.place(k * 0.0106, 0.012, 0.0205)]),
    ...[1, -1].flatMap(k =>
      Modelage.patte(
        [Forme.point(k * 0.007, 0.006, 0.017), Forme.point(k * 0.0165, 0.0095, 0.022), Forme.point(k * 0.0125, 0.001, 0.03)],
        0.0028,
        0.001,
        '#a87038'
      )
    ),
    ...Modelage.pattes(2, { z0: 0.008, dz: 0.007, x: 0.007, y: 0.005, X: 0.02, h: 0.009, e: 0.3, r: 0.0014, c: '#a87038' })
  ]),
  8,
  0.002
);

const etPose = (t, a, y, out) => {
  Sphere.decaler(t.p, Dessin.rayonDuTronc(t, y * Dessin.hauteurDuTronc(t)) - 0.0012, a, out);
  return Planete.rayonDuSol(t.p) + y * Dessin.hauteurDuTronc(t);
};

/* ---------- les moineaux : le bain de poussière, puis la mare ---------- */
const moC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 9, 7), '#b08a62', Forme.place(0, 0.034, 0, 0.92, 0.85, 1.3)],
    [Forme.sphere(0.026, 8, 6), '#e2d3bd', Forme.place(0, 0.026, 0.01, 0.95, 0.8, 1.3)],
    [Forme.sphere(0.023, 9, 7), '#e9dfd0', Forme.place(0, 0.064, 0.03)],
    [Forme.sphere(0.0215, 8, 6), '#7d4a2c', Forme.place(0, 0.073, 0.027, 1, 0.7, 1.05)],
    [Forme.sphere(0.008, 5, 4), '#2a201c', Forme.place(0, 0.053, 0.047, 1.1, 0.9, 0.6)],
    [Forme.cone(0.006, 0.016, 5), '#3a3230', Forme.place(0, 0.063, 0.056, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0038, 5, 4), '#111111', Forme.place(0.018, 0.068, 0.042)],
    [Forme.sphere(0.0038, 5, 4), '#111111', Forme.place(-0.018, 0.068, 0.042)],
    [Forme.boite(0.02, 0.006, 0.045), '#6f5236', Forme.place(0, 0.04, -0.055, 1, 1, 1, 0.15)]
  ]),
  7,
  0.006
);
const moW = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.055, 0.005, 0.036), '#8a5f3c', Forme.place(k * 0.027, 0, -0.004)],
        [Forme.boite(0.05, 0.006, 0.007), '#f0e4d2', Forme.place(k * 0.025, 0.001, 0.008)]
      ]),
      7,
      0.004
    )
  ),
  moB = Forme.enNombre(
    Forme.assembler([
      [new THREE.TorusGeometry(0.058, 0.016, 6, 14), '#cdb084', Forme.place(0, 0.002, 0, 1, 1, 0.7, Math.PI / 2)],
      [Forme.cylindre(0.055, 0.055, 0.006, 14), '#a98a60', Forme.place(0, 0.002, 0)]
    ]),
    7
  );

/* ---------- la huppe : un éventail sur la tête, un long bec dans la terre ---------- */
const HUA = '#e3a06c',
  huC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 10, 8), HUA, Forme.place(0, 0.072, 0, 0.82, 0.82, 1.35)],
      [Forme.sphere(0.034, 8, 6), HUA, Forme.place(0, 0.105, 0.05, 0.85, 1.1, 0.9)],
      [Forme.sphere(0.028, 9, 7), HUA, Forme.place(0, 0.14, 0.072, 0.9, 0.95, 1.1)],
      [Forme.cone(0.0062, 0.085, 5), '#3a302a', Forme.place(0, 0.13, 0.135, 1, 1, 1, Math.PI / 2 + 0.16)],
      [Forme.sphere(0.0048, 5, 4), '#1a1412', Forme.place(0.0225, 0.145, 0.085)],
      [Forme.sphere(0.0048, 5, 4), '#1a1412', Forme.place(-0.0225, 0.145, 0.085)],
      [Forme.boite(0.046, 0.007, 0.08), '#241f1e', Forme.place(0, 0.07, -0.095, 1, 1, 1, 0.1)],
      [Forme.boite(0.048, 0.0085, 0.015), '#ffffff', Forme.place(0, 0.07, -0.098, 1, 1, 1, 0.1)],
      [Forme.cylindre(0.005, 0.005, 0.04, 5), '#7a6a5e', Forme.place(0.018, 0.02, 0.006)],
      [Forme.cylindre(0.005, 0.005, 0.04, 5), '#7a6a5e', Forme.place(-0.018, 0.02, 0.006)]
    ]),
    2,
    0.008
  );
const huH = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const x = new THREE.Matrix4().makeRotationX(-1.05 + i * 0.33);
        return [
          [Forme.boite(0.006, 0.052, 0.012), HUA, x.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.026, 0))],
          [Forme.boite(0.0075, 0.013, 0.0135), '#1d1817', x.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.056, 0))]
        ];
      }).flat()
    ),
    2,
    0.005
  ),
  huW = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler(
        [0, 1, 2, 3]
          .flatMap(i => [
            [Forme.boite(0.026, 0.007, 0.075 - i * 0.006), i % 2 ? '#ffffff' : '#221d1c', Forme.place(k * (0.014 + i * 0.026), 0, -0.004)]
          ])
          .concat([[Forme.boite(0.03, 0.0075, 0.06), '#221d1c', Forme.place(k * 0.118, 0, -0.004)]])
      ),
      2,
      0.006
    )
  );

const huV = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.0075, 6, 5), '#f0dcc0', placerEnMatrice(0, 0, 0, 0.8, 0.8, 2)],
    [Forme.sphere(0.005, 5, 4), '#a8622a', placerEnMatrice(0, 0, 0.014)]
  ]),
  2
);

/* ---------- le mirage : de l'eau, si l'on n'approche pas ---------- */
const miM = new THREE.Mesh(
  Forme.assembler([
    [Forme.cylindre(0.5, 0.5, 0.002, 26), '#bfe6ff', Forme.place(0, 0, 0, 1, 1, 0.34)],
    [Forme.cylindre(0.34, 0.34, 0.003, 22), '#8fd0f8', Forme.place(0.1, 0.001, 0.02, 1, 1, 0.3)],
    [Forme.cylindre(0.2, 0.2, 0.004, 18), '#e9f8ff', Forme.place(-0.12, 0.002, -0.02, 1, 1, 0.24)]
  ]),
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false })
);
miM.visible = false;
miM.frustumCulled = false;
miM.matrixAutoUpdate = false;
scene.add(miM);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const etAll = [cgC, ...cgW, cgX, moC, ...moW, moB, huC, huH, ...huW, huV];
function remiseAZeroDeLEte() {
  for (const J of grandEte.J) grandEte.finir(J);
  Object.assign(grandEte, {
    on: 0,
    os: null,
    dl: -1,
    t: 0,
    st: {},
    c: null,
    v: ecosysteme.si === 1 ? clamp(1 - ecosysteme.f * 1.4, 0.15, 1) : 1,
    J: [],
    N: null,
    X: [],
    Q: null,
    bas: 0,
    or: -1,
    tv: -1,
    tb: -1,
    c1: -1,
    c2: -1,
    ch: -1,
    nt: 6,
    son: 0,
    pl: 0,
    pt: 0
  });
  for (const m of etAll) m.count = 0;
  etBoue.visible = etEau.visible = miM.visible = false;
  grandEte.lieu();
  grandEte.cigalesAuDepart();
  grandEte.moineauxAuDepart();
  grandEte.huppesAuDepart();
  grandEte.on = 1;
}
function vieDeLEte(dt) {
  if (!grandEte.on || relief.play) return;
  grandEte.t += dt;
  grandEte.mare(dt);
  if (grandEte.c) grandEte.vivreTreve(dt);
  grandEte.vivreCigales(dt);
  grandEte.vivreMoineaux(dt);
  grandEte.vivreHuppes(dt);
  grandEte.vivreMirage(dt);
  if ((grandEte.vt -= dt) <= 0) {
    grandEte.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      const n = (p, a) => p.dot(contemplation.vc) > Math.cos(a);
      if (grandEte.A.some(c => c.k > 0.8 && n(c.t.p, 0.07))) Carnet.inscrire('cigale');
      if (grandEte.M && n(grandEte.M.B[0].p, 0.09)) Carnet.inscrire('moineau');
      if (grandEte.H && grandEte.H.k > 0.8 && n(grandEte.H.B[0].p, 0.1)) Carnet.inscrire('huppe');
      if (grandEte.c && n(grandEte.c, 0.12)) Carnet.inscrire('mare');
    }
  }
}

const etTB = J =>
  J.st === 'va'
    ? 'Il marche vers la mare'
    : {
        fox: 'Le renard boit. Personne ne court',
        rabbit: 'Le lapin boit, une oreille vers le renard',
        deer: 'Le cerf boit, puis relève la tête',
        sheep: 'Le mouton boit, serré contre les autres',
        boar: 'Le sanglier boit, les pieds dans la boue',
        camel: 'Le dromadaire boit longtemps'
      }[J.kd];

function etVoir(l) {
  const C = [];
  if (etEte()) {
    if (grandEte.c) C.push({ k: 'mare', p: grandEte.c, o: grandEte, z: 13.7, t: grandEte.temps() });
    if (grandEte.M && grandEte.M.ou !== 'arbre' && !Horloge.faitNuit(grandEte.M.c))
      C.push({ k: 'moineau', p: grandEte.M.B[0].p, o: grandEte.M.B[0], z: 12.7, t: 'Un moineau se lave dans la poussière' });
    const c = grandEte.A.filter(c => c.k > 0.5).sort((a, b) => b.ch - a.ch)[0];
    if (grandEte.N) C.push({ k: 'cigale', p: grandEte.N.p, o: grandEte.N, z: 12.3, t: 'Une cigale change de peau' });
    else if (c) C.push({ k: 'cigale', p: c.t.p, o: c, z: 12.5, t: 'Une cigale chante, le ventre vibrant' });
    if (grandEte.H && grandEte.H.k > 0.5 && !Horloge.faitNuit(grandEte.H.c))
      C.push({ k: 'huppe', p: grandEte.H.B[0].p, o: grandEte.H.B[0], z: 12.7, t: 'Une huppe fasciée se promène' });
    if (grandEte.Q && grandEte.Q.k > 0.5) C.push({ k: 'desert', p: grandEte.Q.p, o: grandEte.Q, z: 14.6, t: 'De l’eau ? Approchez…' });
  }
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift('Il ne fait pas encore assez chaud. Un peu de patience');
    return;
  }
  grandEte.ch = (grandEte.ch + 1) % C.length;
  const c = C[grandEte.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
