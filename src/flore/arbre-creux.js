/* ================= v387 : le vieil arbre creux =================
   Il y en a un seul sur la planète. Le tronc s'est ouvert sur toute sa hauteur, et l'on voit dedans.
   En haut, une chouette y passe ses journées ; au printemps ses petits regardent dehors. Au milieu, un écureuil range ses noisettes en automne et les mange en hiver. En bas, un hérisson dort sous les feuilles, un crapaud garde le frais l'été.
   Le soir, les chauves-souris sortent une à une. */
class ArbreCreux extends Systeme {
  st = { sorties: 0, rentrees: 0 };
  p = null;
  V = [];
  noix = 0;
  essai = 0;

  constructor() {
    super('ACX');
  }

  recommencer() {
    this.p = null;
    this.V = [];
    this.essai = 0;
  }

  /* au bord d'un bois, toujours au même endroit pour une même planète */
  choisir() {
    const T = arbres.filter(t => !t.dead && !t.sap && t.amt > 1.5 && ArbreParArbre.caduc(t) > 0.7);
    if (T.length < 6) return;
    const g = hasardSeme(Math.abs(Math.floor(T[0].p.x * 99991)) + 31);
    let b = null,
      m = 0;
    for (let i = 0; i < 90; i++) {
      const t = T[Math.floor(g() * T.length)],
        q = Sphere.decaler(t.p, 0.075 + g() * 0.03, g() * TAU, new V3());
      if (!Planete.convientAuxCerfs(q) || Planete.estMouille(q, 0.03) || arbres.some(a => !a.dead && Sphere.distance(a.p, q) < 0.05))
        continue;
      if (rochers.some(r => Sphere.distance(r.p, q) < 0.03)) continue;
      const n = arbres.reduce((s, a) => s + (Sphere.distance(a.p, q) < 0.22 ? 1 : 0), 0);
      if (n > m) {
        m = n;
        b = q;
      }
    }
    if (!b) return;
    this.p = b;
    this.h = Sphere.capTire(b, g);
    this.t = { p: b, r: 1.7, pt: 0, wet: 0, amt: 3, s: 1 };
    this.nuit = Horloge.faitNuit(b) ? 1 : 0;
    this.V = Array.from({ length: CXN }, (_, i) => ({ i, dehors: this.nuit, u: 1, ph: g() * TAU, att: 0 }));
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.p) {
      if (!this.monTour(dt)) return;
      this.essai = 5;
      return this.choisir();
    }
    const nuit = Horloge.faitNuit(this.p) ? 1 : 0,
      s = ArbreParArbre.saison(),
      hiver = s >= 3;
    /* la réserve : elle monte en automne, elle descend en hiver */
    this.noix = s >= 2 && s < 3 ? Sphere.adoucir(2.1, 2.9, s) : hiver ? 1 - 0.85 * (s - 3) : Math.max(0, 0.15 - s * 0.3);
    if (nuit !== this.nuit) {
      this.nuit = nuit;
      this.V.forEach((v, i) => (v.att = nuit ? 1 + i * 1.7 + Math.random() : i * 0.9 + Math.random() * 2));
    }
    for (const v of this.V) {
      if (v.att > 0) {
        v.att -= dt;
        continue;
      }
      const but = nuit && !hiver ? 1 : 0;
      if (v.dehors !== but && v.u >= 1) {
        v.dehors = but;
        v.u = 0;
        this.st[but ? 'sorties' : 'rentrees']++;
      }
      v.u = Math.min(1, v.u + dt / 3.2);
      v.ph += dt * (0.9 + 0.12 * v.i);
    }
  }

  /* la chauve-souris : une spirale depuis le trou du haut, puis de grands tours au-dessus de l'arbre */
  chauveSouris(v, now) {
    const k = v.dehors ? Sphere.adoucir(0, 1, v.u) : 1 - Sphere.adoucir(0, 1, v.u);
    if (k < 0.01) return;
    const tour = f => {
        const a = v.ph + f,
          r = k * (0.3 + 0.13 * Math.sin(a * 0.37 + v.i) + 0.06 * v.i);
        Sphere.decaler(this.p, r / R, a, _cxP);
        return Planete.rayonDuSol(this.p) + lerp(0.52, 0.72 + 0.09 * Math.sin(a * 1.7 + v.i * 2) + 0.05 * v.i, k);
      },
      y = tour(0);
    _cxQ.copy(_cxP);
    tour(0.05);
    _cxP.sub(_cxQ).addScaledVector(_cxQ, -_cxP.dot(_cxQ)).normalize();
    Dessin.repereEn(_cxQ, _cxP, y, 1.15, 0.1 * Math.sin(now * 3 + v.i), 0.35);
    _cxN.copy(_zM);
    const b = Math.sin(now * 23 + v.i * 2) * 0.85;
    Dessin.ajouter(cxChC, _cxN);
    for (const c of [1, -1]) Dessin.ajouter(cxChA, Dessin.attacher(_cxO, _cxN, c * 0.004, 0.002, 0, 0, c > 0 ? 0 : Math.PI, c * b));
  }

  dessiner(rdt, now) {
    for (const m of cxTous) m.count = 0;
    if (!this.p || relief.play || Dessin.auLoin(24) || this.p.dot(contemplation.vc) < 0.7 || Regard.estCache(this.p)) return;
    const s = ArbreParArbre.saison(),
      nuit = this.nuit,
      S = 1.3,
      nu = ArbreParArbre.nudite(this.t),
      vent = leVent * Math.sin(now * 1.1);
    Dessin.repereEn(this.p, this.h, Planete.rayonDuSol(this.p) - 0.012, S);
    _cxM.copy(_zM);
    _cxC.set('#ffffff').lerp(_snowC, ecosysteme.snow * 0.25);
    Dessin.ajouter(cxTronc, _cxM, _cxC);
    const f = 1 - nu * 0.97;
    if (f > 0.05) {
      arbreParArbre.feuillage(this.t, _cxC.copy(_sumC).lerp(_sprC, ecosysteme.spring)).lerp(_snowC, ecosysteme.snow * 0.5);
      for (const [x, y, z, r] of CXF) {
        Dessin.attacher(_cxN, _cxM, x + 0.006 * vent, y, z + 0.004 * vent, 0, x * 9);
        Dessin.ajouter(cxFeuil, _cxN.scale(_cxV.setScalar(r * (0.35 + 0.65 * f))), _cxC);
      }
    }
    if (Dessin.auLoin(17)) return;
    const dans = (m, x, y, z, k, rx = 0, ry = 0, rz = 0, c) =>
      Dessin.ajouter(m, Dessin.attacher(_cxN, _cxM, x, y, z, rx, ry, rz).scale(_cxV.setScalar(k)), c);
    /* en haut : la chouette. Le jour dans le trou, la nuit sur le bord cassé */
    const reg = 0.6 * Math.sin(Dessin.parPaliers(now * 0.22) * 2.3),
      jeune = s > 0.4 && s < 1.5;
    if (nuit) dans(cxChou, 0.03, 0.545, 0.02, 1.25, 0, reg * 1.6);
    else {
      dans(cxChou, 0, 0.382 + 0.002 * Math.sin(now * 1.1), 0.03, 1.05, 0, reg * 0.6);
      const bat = Math.sin(now * 0.31) > 0.86 ? 1 : 0.12;
      for (const k of [-1, 1]) Dessin.ajouter(cxOeil, Dessin.attacher(_cxO, _cxN, k * 0.0125, 0.007, 0.0285).scale(_cxV.set(1, bat, 1)));
    }
    if (jeune)
      for (let i = 0; i < 3; i++) {
        const sort = nuit ? 1 : Sphere.adoucir(0.55, 0.8, Math.sin(now * 0.23 + i * 2.1));
        if (sort > 0.03)
          dans(
            cxOis,
            (i - 1) * 0.021,
            0.362 + 0.004 * Math.sin(now * 2 + i),
            0.02 + 0.026 * sort,
            0.62 + 0.25 * Sphere.adoucir(0.4, 1.4, s),
            0,
            Math.sin(now * 0.7 + i * 2) * 0.7
          );
      }
    /* au milieu : les noisettes, et celui qui les compte */
    const n = Math.round(this.noix * CXG.length);
    for (let i = 0; i < n; i++) dans(cxNoix, CXG[i][0], 0.205 + CXG[i][1], CXG[i][2], 1, i, i * 2.3);
    if (!nuit && s >= 2 && Math.sin(now * 0.13) > -0.2)
      dans(cxEcu, -0.02, 0.215 + 0.003 * Math.abs(Math.sin(now * 7)), 0.028, 1, 0.12 * Math.sin(now * 7), 0.6 + 0.3 * Math.sin(now * 0.5));
    /* en bas : les feuilles mortes, qui montent et descendent avec l'haleine du dormeur */
    const souffle = 1 + 0.035 * Math.sin(now * (s >= 3 ? 0.5 : 1.3));
    if (s >= 2.5 || s < 0.25) {
      dans(cxHer, 0, 0.036, 0.02, souffle, 0, 0.9);
      for (const [x, z, a] of CXL) dans(cxMort, x, 0.03 + 0.011 * souffle, z, 1, 0.25 * Math.sin(a * 3), a);
    } else {
      for (const [x, z, a] of CXL.slice(0, 5)) dans(cxMort, x, 0.024, z, 1, 0.1, a);
      if (s >= 0.6 && s < 2.2)
        dans(
          cxCrap,
          0.018,
          0.03,
          0.034,
          1 + 0.02 * Math.sin(now * 5) * (Math.sin(now * 0.4) > 0 ? 1 : 0),
          0,
          0.4 + 0.5 * Math.sin(Dessin.parPaliers(now * 0.1) * 2)
        );
    }
    for (const v of this.V) this.chauveSouris(v, now);
    for (const m of cxTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  encombrer(O, vc, cv) {
    if (this.p && this.p.dot(vc) > cv) O.push({ p: this.p, r: 0.019, k: 'c', o: this });
  }

  raconter(L) {
    if (!this.p || this.p.dot(contemplation.vc) < 0.9) return;
    const s = ArbreParArbre.saison(),
      n = this.nuit;
    L.push({
      k: 'lieu',
      p: this.p,
      o: this,
      t:
        n && s < 3
          ? 'Le vieux chêne creux. À la nuit, tout ce qui dormait dedans est sorti'
          : s >= 3
            ? 'Le vieux chêne creux, en hiver. En bas un hérisson dort, au milieu les noisettes diminuent'
            : s >= 2
              ? 'Le vieux chêne creux. Un écureuil y range l’automne'
              : s > 0.4 && s < 1.5
                ? 'Le vieux chêne creux. Trois petites têtes blanches regardent le jour'
                : 'Un très vieux chêne. Il est vide au milieu, et bien vivant autour'
    });
  }
}
const arbreCreux = new ArbreCreux();
const CXN = SUR_TELEPHONE ? 5 : 8;
const _cxP = new V3(),
  _cxQ = new V3(),
  _cxV = new V3(),
  _cxC = new THREE.Color(),
  _cxM = new THREE.Matrix4(),
  _cxN = new THREE.Matrix4(),
  _cxO = new THREE.Matrix4();
/* le feuillage, les noisettes, les feuilles mortes : où ils sont */
const CXF = [
    [0.2, 0.7, 0.04, 0.17],
    [-0.21, 0.66, -0.02, 0.165],
    [0.02, 0.8, -0.06, 0.2],
    [0.09, 0.66, -0.17, 0.15],
    [-0.08, 0.71, -0.17, 0.15],
    [0.32, 0.6, -0.03, 0.11],
    [-0.32, 0.56, 0.03, 0.105]
  ],
  CXG = Array.from({ length: 16 }, (_, i) => {
    const e = i < 9 ? 0 : i < 14 ? 1 : 2,
      j = i - [0, 9, 14][e],
      a = j * 2.4 + e;
    return [0.022 + Math.cos(a) * 0.0075 * Math.sqrt(j) * (1 - e * 0.2), e * 0.0085, 0.022 + Math.sin(a) * 0.0065 * Math.sqrt(j)];
  }),
  CXL = [
    [0.02, 0.05, 0.4],
    [-0.025, 0.045, 1.9],
    [0.045, 0.03, 3.1],
    [-0.045, 0.02, 4.4],
    [0, 0.07, 5.2],
    [0.012, 0.03, 0.9],
    [-0.014, 0.015, 2.4],
    [0.03, 0.01, 3.8],
    [-0.01, 0.052, 5.9]
  ];

/* le tronc : une peau dehors, une peau dedans, et l'ouverture entre les deux. La fente est large en bas, elle se resserre, et s'ouvre encore en haut pour la chouette */
const cxFente = y =>
  y < 0.01
    ? 0
    : y < 0.31
      ? 0.72 * Math.pow(Math.sin((Math.PI * (y - 0.01)) / 0.3), 0.55) * (1 - 0.35 * (y / 0.31))
      : y > 0.335 && y < 0.435
        ? 0.52 * Math.sqrt(Math.max(0, 1 - ((y - 0.385) / 0.05) ** 2))
        : 0;
function cxTroncCreux() {
  const NU = 34,
    Y = [
      -0.03, 0.0, 0.0101, 0.016, 0.03, 0.05, 0.08, 0.11, 0.14, 0.17, 0.2, 0.23, 0.26, 0.285, 0.302, 0.3099, 0.322, 0.3352, 0.34, 0.352,
      0.368, 0.385, 0.402, 0.418, 0.43, 0.4349, 0.46, 0.49, 0.52
    ],
    pos = [],
    col = [],
    C = new THREE.Color(),
    D = new THREE.Color(),
    ray = (y, a) =>
      (0.112 - 0.05 * Sphere.adoucir(0, 0.32, y) + 0.012 * Sphere.adoucir(0.4, 0.52, y)) *
      (1 + 0.045 * Math.sin(a * 7 + 3 * Math.sin(y * 9)) + 0.03 * Math.sin(a * 3 + 1)) *
      (1 + 0.55 * Math.exp(-Math.max(0, y) * 24) * Math.pow(Math.abs(Math.cos(a * 2.5 + 0.4)), 2)),
    pt = (y, u, dedans) => {
      const w = cxFente(y),
        a = w + (TAU - 2 * w) * u,
        r = ray(y, a) * (dedans ? 0.8 : 1),
        haut = y > 0.5 ? 0.035 * Math.abs(Math.sin(a * 2.5)) + 0.012 * Math.sin(a * 9) : 0;
      return [Math.sin(a) * r, y + haut, Math.cos(a) * r, a];
    },
    tri = (a, b, c, k) => {
      for (const p of [a, b, c]) {
        pos.push(p[0], p[1], p[2]);
        col.push(k.r, k.g, k.b);
      }
    },
    quad = (a, b, c, d, k) => {
      tri(a, b, c, k);
      tri(a, c, d, k);
    };
  for (let i = 0; i < Y.length - 1; i++)
    for (let j = 0; j < NU; j++) {
      const u = j / NU,
        v = (j + 1) / NU,
        a = pt(Y[i], u),
        b = pt(Y[i], v),
        c = pt(Y[i + 1], v),
        d = pt(Y[i + 1], u),
        cote = Math.sin(a[3] * 7 + 3 * Math.sin(Y[i] * 9));
      C.set(cote < -0.45 ? '#5a4029' : j % 2 ? '#84643f' : '#7b5b39');
      if (Math.cos(a[3] - 2.6) > 0.35 && Y[i] < 0.12 + 0.05 * Math.sin(a[3] * 5)) C.set(j % 2 ? '#7fae46' : '#6d9c3c');
      quad(a, b, c, d, C);
      D.set('#2e1d12').lerp(C.set('#8a633c'), Sphere.adoucir(0.02, 0.5, Y[i]) * 0.75);
      quad(pt(Y[i], v, 1), pt(Y[i], u, 1), pt(Y[i + 1], u, 1), pt(Y[i + 1], v, 1), D);
    }
  /* le bois à vif sur les lèvres de la fente */
  C.set('#c89a63');
  for (let i = 0; i < Y.length - 1; i++) {
    if (!(cxFente(Y[i]) || cxFente(Y[i + 1]))) continue;
    quad(pt(Y[i], 0, 1), pt(Y[i], 0), pt(Y[i + 1], 0), pt(Y[i + 1], 0, 1), C);
    quad(pt(Y[i], 1), pt(Y[i], 1, 1), pt(Y[i + 1], 1, 1), pt(Y[i + 1], 1), C);
  }
  for (let j = 0; j < NU; j++) quad(pt(0.52, j / NU), pt(0.52, (j + 1) / NU), pt(0.52, (j + 1) / NU, 1), pt(0.52, j / NU, 1), C);
  return mrGeo(pos, col);
}
const cxTronc = Forme.enNombreAvecContour(
    Forme.assembler([
      [cxTroncCreux(), '#ffffff', new THREE.Matrix4()],
      /* les étages : du bois tombé en poudre */
      [Forme.cylindre(0.078, 0.08, 0.02, 14), '#6a4527', Forme.place(0, 0.008, 0)],
      [Forme.cylindre(0.052, 0.05, 0.014, 12), '#8a5f38', Forme.place(0, 0.192, 0.002)],
      [Forme.cylindre(0.049, 0.046, 0.014, 12), '#8a5f38', Forme.place(0, 0.342, 0)],
      Carrures.tube(
        [
          [new V3(0.03, 0.46, 0), 0.045, '#7b5b39'],
          [new V3(0.11, 0.56, 0.02), 0.032, '#7b5b39'],
          [new V3(0.2, 0.6, 0.03), 0.021, '#84643f'],
          [new V3(0.31, 0.6, 0), 0.009, '#84643f']
        ],
        8,
        3
      ),
      Carrures.tube(
        [
          [new V3(-0.03, 0.43, -0.01), 0.043, '#7b5b39'],
          [new V3(-0.12, 0.5, 0), 0.031, '#7b5b39'],
          [new V3(-0.19, 0.56, -0.01), 0.022, '#84643f'],
          [new V3(-0.31, 0.56, 0.03), 0.009, '#84643f']
        ],
        8,
        3
      ),
      Carrures.tube(
        [
          [new V3(0, 0.47, -0.035), 0.044, '#7b5b39'],
          [new V3(0.02, 0.6, -0.09), 0.03, '#7b5b39'],
          [new V3(0.01, 0.76, -0.08), 0.014, '#84643f']
        ],
        8,
        3
      ),
      ...[
        [0.09, 0.13, 0.062, 1.1],
        [0.083, 0.17, 0.056, 0.85],
        [-0.092, 0.24, 0.02, 0.9]
      ].flatMap(([x, y, z, k]) => [
        [Forme.sphere(0.026 * k, 9, 5), '#c98a4e', Forme.place(x * 0.88, y, z * 0.9, 1.1, 0.34, 1)],
        [Forme.sphere(0.027 * k, 9, 4), '#f3e6cc', Forme.place(x * 0.88, y - 0.005, z * 0.9, 1.1, 0.2, 1)]
      ])
    ]),
    1,
    0.006
  ),
  cxFeuil = Forme.enNombreAvecContour(
    Forme.assembler([[new THREE.IcosahedronGeometry(1, 2), '#ffffff', new THREE.Matrix4()]]),
    CXF.length,
    0.01
  ),
  cxChou = Forme.enNombre(vxCh.geometry, 1),
  cxOis = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.021, 9, 7), '#f4efe6', Forme.place(0, -0.004, 0, 1, 1.05, 0.95)],
      [Forme.sphere(0.0165, 9, 7), '#e9e0d2', Forme.place(0, 0.019, 0.003)],
      [Forme.sphere(0.0036, 6, 5), '#1c1410', Forme.place(0.0066, 0.021, 0.017)],
      [Forme.sphere(0.0036, 6, 5), '#1c1410', Forme.place(-0.0066, 0.021, 0.017)],
      [Forme.cone(0.0024, 0.007, 4), '#c9a46a', Forme.place(0, 0.016, 0.0195, 1, 1, 1, Math.PI * 0.8)]
    ]),
    3
  ),
  cxOeil = Forme.enNombre(vxOe.geometry, 2),
  cxNoix = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0052, 7, 5), '#b57a3e', Forme.place(0, 0, 0, 1, 1.1, 1)],
      [Forme.sphere(0.0042, 6, 3), '#d8b98a', Forme.place(0, -0.0028, 0, 1, 0.6, 1)]
    ]),
    CXG.length
  ),
  cxEcu = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.016, 9, 7), '#c8682c', Forme.place(0, 0, 0, 0.9, 1.15, 1)],
      [Forme.sphere(0.0115, 8, 6), '#c8682c', Forme.place(0, 0.02, 0.008, 0.95, 0.95, 1.1)],
      [Forme.sphere(0.011, 8, 6), '#f3dfc4', Forme.place(0, -0.002, 0.008, 0.8, 1.1, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.cone(0.0038, 0.011, 5), '#b45a24', Forme.place(k * 0.0065, 0.032, 0.005)],
        [Forme.sphere(0.0022, 6, 5), '#171210', Forme.place(k * 0.0088, 0.022, 0.0135)],
        [Forme.sphere(0.0042, 6, 4), '#b45a24', Forme.place(k * 0.007, 0.002, 0.017, 0.8, 0.8, 1.2)]
      ]),
      [Forme.sphere(0.0125, 8, 6), '#d8763a', Forme.place(0, 0.012, -0.022, 0.75, 1.9, 0.8, -0.3)]
    ]),
    1
  ),
  cxHer = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.03, 10, 7), '#6a4c34', Forme.place(0, 0, 0, 1, 0.78, 1.12)],
      ...Array.from({ length: 46 }, (_, i) => {
        const y = 1 - ((i + 0.5) / 46) * 1.05,
          r = Math.sqrt(1 - y * y),
          a = i * 2.39996,
          n = new V3(Math.cos(a) * r, y, Math.sin(a) * r),
          m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), n));
        m.setPosition(n.x * 0.031, n.y * 0.025, n.z * 0.035);
        return [Forme.cone(0.0028, 0.014, 3), i % 3 ? '#4a3526' : '#cdb08a', m];
      })
    ]),
    1
  ),
  cxMort = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.013, 7, 3), '#c07a34', Forme.place(0, 0, 0.004, 0.72, 0.12, 1.2)],
      [Forme.sphere(0.008, 6, 3), '#a8602a', Forme.place(0.006, 0.0006, -0.002, 0.8, 0.12, 0.9)]
    ]),
    CXL.length
  ),
  cxCrap = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 6), '#8a7a4c', Forme.place(0, 0, 0, 1.1, 0.68, 1.15)],
      [Forme.sphere(0.013, 8, 5), '#d9cfa2', Forme.place(0, -0.004, 0.004, 1.05, 0.55, 1.1)],
      [Forme.sphere(0.012, 8, 5), '#94845a', Forme.place(0, 0.005, 0.013, 1.15, 0.62, 0.85)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0042, 6, 5), '#c98a2e', Forme.place(k * 0.0085, 0.0125, 0.015)],
        [Forme.sphere(0.0026, 5, 4), '#14100c', Forme.place(k * 0.0102, 0.013, 0.0172, 1, 0.7, 1)],
        [Forme.sphere(0.0085, 7, 5), '#80704a', Forme.place(k * 0.0165, -0.005, -0.006, 0.6, 0.7, 1.3)],
        [Forme.sphere(0.0032, 5, 4), '#a89868', Forme.place(k * 0.007, 0.0095, -0.007)]
      ])
    ]),
    1
  ),
  cxChC = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0085, 9, 7), '#4a3a34', Forme.place(0, 0, 0, 0.85, 0.8, 1.35)],
      [Forme.sphere(0.0064, 9, 7), '#5a4740', Forme.place(0, 0.002, 0.011)],
      [Forme.sphere(0.0028, 7, 5), '#8a6a62', Forme.place(0, 0.0005, 0.0165, 1.15, 0.85, 0.8)],
      ...Forme.oeil(0.0031, 0.0036, 0.016, 0.0013),
      ...[1, -1].flatMap(k => [
        [Forme.cone(0.0034, 0.0105, 7), '#5a4740', Forme.place(k * 0.004, 0.0095, 0.0095, 1, 1, 0.55, 0, 0, -k * 0.25)],
        [Forme.cone(0.0021, 0.0075, 6), '#a87a72', Forme.place(k * 0.00395, 0.009, 0.0106, 1, 1, 0.5, 0, 0, -k * 0.25)],
        [Forme.sphere(0.0021, 5, 4), '#4a3a34', Forme.place(k * 0.004, -0.005, -0.008, 0.7, 1, 1)]
      ])
    ]),
    CXN
  ),
  cxChA = Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.03, 0.0024, 0.02), '#3a2e2c', Forme.place(0.015, 0, -0.002)],
      [Forme.boite(0.024, 0.0024, 0.015), '#322826', Forme.place(0.041, 0, -0.005)]
    ]),
    CXN * 2
  );
const cxTous = [cxTronc, cxFeuil, cxChou, cxOis, cxOeil, cxNoix, cxEcu, cxHer, cxMort, cxCrap, cxChC, cxChA];
Z2M.push(...cxTous.filter(m => m !== cxTronc && m !== cxFeuil));
arbreCreux.brancher();
