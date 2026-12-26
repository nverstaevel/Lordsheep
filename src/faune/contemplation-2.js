/* ================= Contemplation : les bêtes vivent ensemble ================= */
class Aigle extends Animal {
  /* un grand cercle : la tangente, et un peu de rappel vers le bon rayon */
  tournerDansLeCiel(c, r, dt) {
    _gn1.crossVectors(c, this.p);
    if (_gn1.lengthSq() < 1e-6) return;
    _gn1.normalize();
    const d = Sphere.distance(this.p, c);
    _gn2.copy(this.p).addScaledVector(c, -this.p.dot(c)).normalize();
    _gn1
      .addScaledVector(_gn2, clamp((r - d) * 7, -1.2, 1.2))
      .addScaledVector(this.p, -_gn1.dot(this.p))
      .normalize();
    gfVire(this.h, _gn1, this.p, dt * 1.1);
  }

  poserSonVol(rdt, st, perch, glide, flare, pitch, roll) {
    const V = this.V || (this.V = { pi: pitch, ro: 0, ba: 0, ph: 0, w: 0, h: this.h.clone(), so: 0 }),
      dt = Math.min(rdt, 0.1),
      k = Math.min(1, dt * (perch || st === 'dive' ? 5 : 2.4));
    this.retenirSonElan(st === 'dive' || this.fl || st === 'fish' ? 11 : 6, dt);
    const v = this.vl.length(),
      h0 = _gn3.copy(V.h).clone();
    if (perch || v < 0.008) gfVire(V.h, _gn1.copy(this.h).addScaledVector(this.vp, -this.h.dot(this.vp)).normalize(), this.vp, dt * 2.4);
    else gfVire(V.h, _gn1.copy(this.vl).normalize(), this.vp, dt * (st === 'dive' ? 6 : 3));
    const w = dt > 0 ? clamp(_gn1.crossVectors(h0, V.h).dot(this.vp) / dt, -2, 2) : 0;
    V.w += (w - V.w) * Math.min(1, dt * 2);
    V.pi += (pitch - V.pi) * k;
    V.ro += ((perch ? roll : clamp(-V.w * 0.75, -0.5, 0.5)) - V.ro) * (perch ? 1 : Math.min(1, dt * 2.5));
    V.ph += dt * (flare ? 10 : 6.2);
    V.ba += ((perch || glide || st === 'dive' ? 0 : flare ? 0.45 : 0.62) - V.ba) * Math.min(1, dt * 1.8);
    V.so =
      perch || flare || st === 'dive'
        ? V.so + (Planete.rayonDuSol(this.vp) - V.so) * Math.min(1, dt * 8)
        : V.so || Planete.rayonDuSol(this.vp);
    if (!(perch || flare || st === 'dive')) {
      const g = Planete.rayonDuSol(this.vp);
      V.so += (g - V.so) * Math.min(1, dt * 0.9);
    }
    return V;
  }

  /* les ailes : une seule pose, vers laquelle on glisse */
  ajusterSesAiles(dt, aL, aR, fL, fR, perch) {
    const V = this.V,
      k = Math.min(1, dt * (perch ? 9 : 4));
    if (V.aL === undefined) Object.assign(V, { aL, aR, fL, fR });
    V.aL += (aL - V.aL) * k;
    V.aR += (aR - V.aR) * k;
    V.fL += (fL - V.fL) * k;
    V.fR += (fR - V.fR) * k;
    return V;
  }
}
class Heron extends Animal {}
class Ecureuil extends Animal {}
class Herisson extends Animal {
  dormirEnBoule(rdt, now, curl) {
    this.bl = (this.bl ?? (curl ? 1 : 0)) + ((curl ? 1 : 0) - (this.bl ?? 0)) * Math.min(1, rdt * 5);
    if (this.bl < 0.5) return false;
    const s = TAILLES.hog * (0.8 + 0.4 * (this.bl - 0.5)),
      p = this.st === 'curl';
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.head),
      Planete.rayonDuSol(this.vp) - 0.004,
      s,
      0.1,
      p ? 0.05 * Math.sin(now * 9 + this.ph) * Math.max(0, Math.sin(now * 0.9 + this.ph)) : 0,
      0,
      0.96 + (p ? 0.015 : 0.04) * Math.sin(now * (p ? 5 : 1.4) + this.ph)
    );
    Dessin.ajouter(uaBou, _zM);
    return true;
  }
}
const EGB = '#6b4a2f';
/* l'aigle royal : corps, tête à part (elle regarde autour pendant que le corps reste droit), ailes aux rémiges « en doigts » qui se replient sur les flancs, serres jaunes */
const EGL = '#8a6440',
  EGD = '#3a281a',
  EGG = '#c49a4c';
const z2EagleGeo = Forme.assembler([
  [Forme.sphere(0.09, 12, 10), EGB, Forme.placeSimple(0, 0, 0, 0.78, 0.72, 1.5)],
  [Forme.sphere(0.07, 10, 8), '#563a24', Forme.placeSimple(0, -0.03, 0.04, 0.8, 0.65, 1.1)],
  [Forme.sphere(0.06, 8, 6), EGL, Forme.placeSimple(0, 0.04, -0.03, 0.85, 0.4, 1.15)],
  [Forme.sphere(0.042, 8, 6), EGB, Forme.placeSimple(0, 0.035, 0.11, 1, 1.1, 1)],
  [Forme.boite(0.1, 0.012, 0.15), EGD, Forme.placeSimple(0, 0.005, -0.2)],
  [Forme.boite(0.08, 0.013, 0.04), '#6e5030', Forme.placeSimple(0, 0.006, -0.13)],
  [Forme.sphere(0.03, 8, 6), '#5a3d26', Forme.placeSimple(0.035, -0.055, 0.03, 1, 1.5, 1)],
  [Forme.sphere(0.03, 8, 6), '#5a3d26', Forme.placeSimple(-0.035, -0.055, 0.03, 1, 1.5, 1)],
  [Forme.cylindre(0.009, 0.008, 0.03, 5), '#e8b830', Forme.placeSimple(0.035, -0.098, 0.035)],
  [Forme.cylindre(0.009, 0.008, 0.03, 5), '#e8b830', Forme.placeSimple(-0.035, -0.098, 0.035)],
  ...[-1, 1].flatMap(x =>
    [0, 1, 2].map(j => [
      Forme.cone(0.005, 0.022, 4),
      '#2a2420',
      Forme.placeSimple(x * 0.035 + (j - 1) * 0.008, -0.112, 0.048, 1, 1, 1, Math.PI / 2 + 0.6)
    ])
  )
]);
const z2EagleHeadGeo = Forme.assembler([
  [Forme.sphere(0.045, 12, 10), EGG, Forme.placeSimple(0, 0.03, 0.02, 0.9, 0.88, 1.15)],
  [Forme.sphere(0.038, 10, 8), '#d6ae5c', Forme.placeSimple(0, 0.036, -0.014, 1, 0.9, 0.95)],
  [Forme.boite(0.064, 0.012, 0.034), EGB, Forme.placeSimple(0, 0.05, 0.046, 1, 1, 1, 0.15)],
  [Forme.sphere(0.009, 8, 6), '#3a1f0c', Forme.placeSimple(0.029, 0.036, 0.05)],
  [Forme.sphere(0.009, 8, 6), '#3a1f0c', Forme.placeSimple(-0.029, 0.036, 0.05)],
  [Forme.sphere(0.0028, 4, 3), '#ffffff', Forme.placeSimple(0.031, 0.039, 0.057)],
  [Forme.sphere(0.0028, 4, 3), '#ffffff', Forme.placeSimple(-0.031, 0.039, 0.057)],
  [Forme.sphere(0.013, 8, 6), '#e8b830', Forme.placeSimple(0, 0.03, 0.07, 1, 0.8, 1)],
  [Forme.cone(0.011, 0.034, 6), '#4a443c', Forme.placeSimple(0, 0.028, 0.09, 1, 0.9, 1, Math.PI / 2)],
  [Forme.cone(0.006, 0.018, 4), '#2a2622', Forme.placeSimple(0, 0.019, 0.105, 1, 1, 1, Math.PI / 2 + 1.3)]
]);
const z2EagleW = side =>
  Forme.assembler([
    [Forme.sphere(0.1, 10, 6), EGB, Forme.placeSimple(side * 0.09, 0, -0.005, 0.95, 0.08, 0.68)],
    [Forme.sphere(0.07, 8, 6), EGL, Forme.placeSimple(side * 0.08, 0.004, 0.025, 1, 0.08, 0.45)],
    [Forme.sphere(0.08, 8, 6), '#4a3220', Forme.placeSimple(side * 0.2, 0, -0.008, 1, 0.07, 0.7)],
    ...[0, 1, 2, 3, 4].map(j => [Forme.boite(0.085, 0.008, 0.017), EGD, Forme.placeSimple(side * (0.285 - j * 0.006), 0, 0.03 - j * 0.022)])
  ]);
const z2CargoR = Forme.assembler([
  [Forme.sphere(0.03, 8, 6), '#9a8a78', Forme.placeSimple(0, 0, 0, 0.85, 0.75, 1.3)],
  [Forme.sphere(0.02, 6, 5), '#9a8a78', Forme.placeSimple(0, 0.01, 0.035)],
  [Forme.cone(0.008, 0.035, 4), '#9a8a78', Forme.placeSimple(0.008, 0.03, 0.03, 1, 1, 1, -0.5)],
  [Forme.cone(0.008, 0.035, 4), '#9a8a78', Forme.placeSimple(-0.008, 0.03, 0.03, 1, 1, 1, -0.5)],
  [Forme.sphere(0.01, 5, 4), '#ffffff', Forme.placeSimple(0, 0.005, -0.04)]
]);
const z2CargoF = Forme.assembler([
  [Forme.sphere(0.03, 8, 6), '#b9c7d2', Forme.placeSimple(0, 0, 0, 0.55, 0.7, 1.6)],
  [Forme.cone(0.02, 0.035, 4), '#8fa3b3', Forme.placeSimple(0, 0, -0.058, 0.4, 1, 1, -Math.PI / 2)],
  [Forme.sphere(0.004, 4, 3), '#111111', Forme.placeSimple(0.012, 0.006, 0.036)]
]);
const _eA = new THREE.Matrix4(),
  _eB = new THREE.Matrix4(),
  _eE = new THREE.Euler();
/* aile d'aigle : fold = 0 déployée selon l'angle a, 1 repliée le long du flanc (rémiges vers la queue) */
function z2EagleWing(mesh, i, side, a, fold, flex = 0) {
  _eA
    .makeTranslation(side * (0.04 + 0.012 * fold), 0.022 + 0.01 * fold, 0.05 * fold)
    .multiply(_eB.makeRotationY(side * (1.42 * fold + flex)));
  _eA
    .multiply(_eB.makeRotationZ(side * (a * (1 - fold) - 0.32 * fold)))
    .multiply(_eB.makeRotationX(-1.25 * fold))
    .multiply(_eB.makeScale(1 - 0.27 * fold, 1, 1));
  mesh.setMatrixAt(i, _eB.multiplyMatrices(_zM, _eA));
}
const HRC = '#c4ccd6';
const z2HeronGeo = Forme.assembler([
  [Forme.sphere(0.068, 11, 8), HRC, Forme.placeSimple(0, 0.325, -0.012, 0.82, 0.8, 1.55, 0.12)],
  [Forme.sphere(0.05, 9, 7), '#dfe5ec', Forme.placeSimple(0, 0.325, 0.045, 0.78, 0.95, 0.9)],
  [Forme.boite(0.045, 0.01, 0.085), '#7d8894', Forme.placeSimple(0, 0.31, -0.13, 1, 1, 1, 0.3)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.056, 9, 6), '#9aa7b6', Forme.placeSimple(k * 0.042, 0.34, -0.024, 0.36, 0.72, 1.6, 0.16)],
    [Forme.sphere(0.02, 7, 5), '#2c3440', Forme.placeSimple(k * 0.045, 0.35, 0.04, 0.5, 1, 1)],
    [Forme.cone(0.012, 0.09, 5), '#4a5462', Forme.placeSimple(k * 0.028, 0.322, -0.12, 0.6, 1, 1, -1.85)]
  ]),
  ...[-0.008, 0.004, 0.012].map((x, i) => [
    Forme.cone(0.004, 0.06, 4),
    '#eef2f6',
    Forme.placeSimple(x, 0.29 - 0.006 * i, 0.072, 1, 1, 0.6, 2.85)
  ]),
  ...tubYZ(
    [
      [0.345, 0.068],
      [0.378, 0.104],
      [0.415, 0.102],
      [0.45, 0.078],
      [0.485, 0.082],
      [0.512, 0.104]
    ],
    0.019,
    0.0125,
    '#e6ebf1',
    0,
    7
  ),
  [Forme.sphere(0.0265, 9, 7), '#f4f6f9', Forme.placeSimple(0, 0.522, 0.122, 0.82, 0.82, 1.35)],
  ...[1, -1].map(k => [Forme.sphere(0.014, 7, 5), '#20262e', Forme.placeSimple(k * 0.0125, 0.5335, 0.108, 0.55, 0.5, 2, -0.12)]),
  ...[0.006, -0.006].map(x => [Forme.cone(0.0038, 0.075, 4), '#20262e', Forme.placeSimple(x, 0.517, 0.066, 1, 1, 1, -2)]),
  [Forme.cone(0.0095, 0.115, 6), '#f0b428', Forme.placeSimple(0, 0.517, 0.205, 0.8, 1, 1, Math.PI / 2 + 0.03)],
  ...oeil3(0.0185, 0.527, 0.137, 0.0056, '#f2cf3a'),
  ...[1, -1].flatMap(k => [
    [Forme.cylindre(0.0068, 0.0055, 0.15, 5), '#b98f34', Forme.placeSimple(k * 0.022, 0.225, 0.003)],
    [Forme.sphere(0.0085, 6, 5), '#a87e2a', Forme.placeSimple(k * 0.022, 0.15, 0.003)],
    [Forme.cylindre(0.005, 0.0055, 0.15, 5), '#b98f34', Forme.placeSimple(k * 0.022, 0.075, 0.003)],
    ...[-0.45, 0, 0.45].map(a => [
      Forme.cylindre(0.0028, 0.002, 0.04, 4),
      '#a87e2a',
      Forme.placeSimple(k * 0.022 + Math.sin(a) * 0.016, 0.003, 0.003 + Math.cos(a) * 0.016, 1, 1, 1, Math.PI / 2, 0, -a)
    ])
  ])
]);
const z2HeronW = side =>
  Forme.assembler([
    [Forme.sphere(0.05, 9, 5), '#9aa7b6', Forme.placeSimple(side * 0.075, 0, 0.012, 1.75, 0.16, 1)],
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.boite(0.026 + (i > 5 ? 0.004 : 0), 0.005, 0.1 + 0.006 * (i % 2) - (i > 6 ? 0.012 * (i - 6) : 0)),
      i > 3 ? '#2f3640' : '#8b96a3',
      Forme.placeSimple(side * (0.02 + 0.029 * i), -0.001 * i, -0.03 + 0.003 * i, 1, 1, 1, 0, side * (i > 4 ? -0.16 * (i - 4) : 0))
    ])
  ]);
const SQC = '#c2612b';
const z2SquirGeo = Forme.assembler([
  [Forme.sphere(0.035, 8, 6), SQC, Forme.placeSimple(0, 0.05, 0, 0.9, 1.1, 1.2)],
  [Forme.sphere(0.024, 6, 5), '#f4e3c8', Forme.placeSimple(0, 0.045, 0.02, 0.8, 1, 0.8)],
  [Forme.sphere(0.028, 8, 6), SQC, Forme.placeSimple(0, 0.095, 0.04)],
  [Forme.cone(0.01, 0.03, 4), SQC, Forme.placeSimple(0.015, 0.125, 0.035)],
  [Forme.cone(0.01, 0.03, 4), SQC, Forme.placeSimple(-0.015, 0.125, 0.035)],
  ...Forme.yeux(0.014, 0.1, 0.062, 0.006),
  [Forme.sphere(0.045, 8, 6), '#d9783a', Forme.placeSimple(0, 0.1, -0.06, 0.7, 1.6, 0.8)]
]);
const z2HogGeo = (() => {
  const S = [];
  for (let i = 0; i < 54; i++) {
    const u = (i + 0.5) / 54,
      a = i * 2.39996,
      y = 1 - u * 0.98,
      r = Math.sqrt(1 - y * y),
      n = new V3(Math.cos(a) * r, y, Math.sin(a) * r);
    if (n.z > 0.62) continue;
    const d = n
        .clone()
        .add(new V3(0, 0.12, -0.5))
        .normalize(),
      m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d));
    m.setPosition(n.x * 0.05 + d.x * 0.008, 0.036 + n.y * 0.038 + d.y * 0.008, n.z * 0.066 - 0.004 + d.z * 0.008);
    S.push([Forme.cone(0.0062, 0.03, 4), i % 3 ? '#4a3527' : '#c9a983', m]);
  }
  return Forme.assembler([
    [Forme.sphere(0.05, 10, 7), '#5a4334', Forme.placeSimple(0, 0.036, -0.004, 1, 0.74, 1.3)],
    [Forme.sphere(0.043, 9, 6), '#e0c09a', Forme.placeSimple(0, 0.023, 0.006, 1, 0.5, 1.3)],
    ...S,
    [Forme.sphere(0.031, 9, 7), '#e6c8a2', Forme.placeSimple(0, 0.033, 0.057, 0.92, 0.82, 0.95)],
    [Forme.cone(0.017, 0.042, 7), '#d9b48f', Forme.placeSimple(0, 0.029, 0.092, 1, 1, 0.85, Math.PI / 2)],
    [Forme.sphere(0.0075, 6, 5), '#141110', Forme.placeSimple(0, 0.031, 0.114)],
    ...[1, -1].map(k => [Forme.sphere(0.0105, 6, 5), '#b98d6a', Forme.placeSimple(k * 0.025, 0.052, 0.05, 0.9, 1, 0.45)]),
    ...oeil3(0.0195, 0.041, 0.075, 0.0052),
    ...[
      [0.026, 0.036],
      [-0.026, 0.036],
      [0.026, -0.036],
      [-0.026, -0.036]
    ].map(([x, z]) => [Forme.cylindre(0.008, 0.009, 0.03, 6), '#b08a68', Forme.placeSimple(x, 0.012, z)])
  ]);
})();
const z2BoneGeo = Forme.assembler([
  [Forme.cylindre(0.009, 0.009, 0.14, 5), '#f2ede2', Forme.placeSimple(0, 0.01, 0, 1, 1, 1, Math.PI / 2)],
  [Forme.cylindre(0.008, 0.008, 0.1, 5), '#f2ede2', Forme.placeSimple(0.03, 0.01, 0.02, 1, 1, 1, 1.2)],
  [Forme.sphere(0.02, 6, 5), '#f2ede2', Forme.placeSimple(-0.05, 0.015, -0.02)],
  [Forme.sphere(0.015, 6, 5), '#e6dfcf', Forme.placeSimple(0.04, 0.012, -0.03)]
]);
const z2Eagle = Forme.enNombre(z2EagleGeo, 2),
  z2EagleL = Forme.enNombre(z2EagleW(1), 2),
  z2EagleR = Forme.enNombre(z2EagleW(-1), 2),
  z2EagleH = Forme.enNombre(z2EagleHeadGeo, 2),
  z2CargoRM = Forme.enNombre(z2CargoR, 1),
  z2CargoFM = Forme.enNombre(z2CargoF, 1),
  z2Heron = Forme.enNombre(z2HeronGeo, 3),
  z2HeronL = Forme.enNombre(z2HeronW(1), 3),
  z2HeronR = Forme.enNombre(z2HeronW(-1), 3);
const z2Squir = Forme.enNombre(z2SquirGeo, 6),
  z2Hog = Forme.enNombre(z2HogGeo, 4),
  z2Bone = Forme.enNombre(z2BoneGeo, 8);
for (const [m, n] of [
  [z2Eagle, 2],
  [z2Heron, 3],
  [z2Squir, 6],
  [z2Hog, 4]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(0.012), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
Z2M.push(z2Eagle, z2EagleL, z2EagleR, z2EagleH, z2CargoRM, z2CargoFM, z2Heron, z2HeronL, z2HeronR, z2Squir, z2Hog, z2Bone);
const okShallow = q => {
  const h = Planete.altitude(q);
  return h < -0.004 && h > -0.03 && !Planete.estGelee(q) && !Planete.estPolaire(q);
};

function czStart4() {
  /* corbeaux : deux petites bandes */
  corbeaux = [];
  for (let i = 0; i < 6; i++) {
    const t = pick(arbres.filter(t => t.amt >= 1.5 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p)));
    const k = t && makeCrow(t);
    if (k) k.cz = { job: 'roost', t: rnd(2, 10), tree: t };
  }
  {
    const c = Sphere.chercherLieu(q => Planete.altitude(q) > 0.05 && !Planete.estPolaire(q) && !Planete.estDesert(q));
    if (c)
      betes.eagle = new Aigle({
        p: c.clone(),
        h: Sphere.capAuHasard(c),
        alt: 2.6,
        st: 'soar',
        c: c.clone(),
        a: 0,
        t: 0,
        mob: 0,
        ph: rnd(0, 9)
      });
  }
  for (let i = 0; i < 2; i++) {
    const b = betes.bears[0],
      c = (i === 0 && b && Sphere.chercherLieu(okShallow, 400, b.hc, 0.3)) || Sphere.chercherLieu(okShallow);
    if (c) {
      const hh = Sphere.capAuHasard(c);
      betes.herons.push(new Heron({ p: c, h: hh, head: hh, st: 'stand', t: rnd(2, 6), k: 0, id: i }));
    }
  }
  for (let i = 0; i < 4; i++) {
    const fx = betes.foxes[i % 2],
      tt = arbres.filter(t => t.amt >= 1.5 && !Planete.estPolaire(t.p)),
      nf = fx && i < 2 ? tt.filter(t => t.p.dot(fx.hc) > Math.cos(0.1)) : [];
    const t = pick(nf.length ? nf : tt.filter(t => Planete.bruitDeForet(t.p) > 0.05));
    if (t)
      betes.squirrels.push(
        new Ecureuil({ p: t.p.clone(), head: Sphere.capAuHasard(t.p), tree: t, st: 'top', t: rnd(2, 8), k: 1, ph: rnd(0, 9), id: i })
      );
  }
  for (let i = 0; i < 3; i++) {
    const fx = betes.foxes[i % 2],
      c =
        (fx && Sphere.chercherLieu(Planete.convientAuxCerfs, 300, fx.hc, 0.09)) ||
        Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.04) ||
        Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (c) betes.hogs.push(new Herisson({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), st: 'sleep', t: 0, curl: 0, ph: rnd(0, 9) }));
  }
  czStart5();
}

/* --- Corbeaux --- */

/* un corbeau au sol se pose à côté des bêtes, jamais dedans */
const z2Beasts = () => [...betes.flock, ...contemplation.walkers, ...betesDesPays.boars, ...betes.wolves, ...betes.bears];
const z2CrowFree = q => !z2Beasts().some(e => e.p.dot(q) > Math.cos(0.05 * (e.sc || 1)));

function z2CrowPick(k) {
  const c = k.cz,
    P = betes.pack,
    E = betes.eagle;
  c.t = rnd(8, 16);
  if (Horloge.faitNuit(k.p)) {
    c.job = 'goTree';
    c.tree = Sphere.plusProche(arbres, k.p, 0.5, z7Tree(k)) || c.tree;
    return;
  }
  const cc = Sphere.plusProcheParmi(betes.carcass, k.p, 1);
  if (cc) {
    const busy =
      betes.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.05)) ||
      (E && E.st === 'scav' && E.p.dot(cc.p) > Math.cos(0.02) && Math.random() < 0.5);
    if (busy) {
      c.job = 'wait';
      c.tree = Sphere.plusProche(arbres, cc.p, 0.12, z7Tree(k)) || c.tree;
      c.cc = cc;
      return;
    }
    c.job = 'scav';
    c.cc = cc;
    c.spot = Sphere.decaler(cc.p, rnd(0.006, 0.014), rnd(0, TAU), new V3());
    return;
  }
  if (E && E.st !== 'flee' && E.p.dot(k.p) > Math.cos(0.45) && !Horloge.faitNuit(E.p) && Math.random() < 0.45) {
    for (const o of corbeaux)
      if (o.p.dot(k.p) > Math.cos(0.3) && o.cz) {
        o.cz.job = 'mob';
        o.cz.tgt = E;
        o.cz.t = rnd(10, 16);
        o.cz.a = rnd(0, TAU);
      }
    return;
  }
  const ow = betes.owls.find(o => o.st === 'perch' && o.p.dot(k.p) > Math.cos(0.4));
  if (ow && Math.random() < 0.2) {
    c.job = 'mob';
    c.tgt = ow;
    c.a = rnd(0, TAU);
    c.t = rnd(8, 12);
    return;
  }
  const x = Math.random(),
    sh = Sphere.plusProcheParmi(
      betes.flock.filter(s => !s.lamb && s.st !== 'flee'),
      k.p,
      0.45
    );
  if (sh && x < 0.3 && !corbeaux.some(o => o !== k && o.cz && o.cz.job === 'ride' && o.cz.s === sh)) {
    c.job = 'ride';
    c.s = sh;
    c.t = rnd(15, 30);
    return;
  }
  const hd = Sphere.plusProcheParmi(
    [...betes.flock, ...contemplation.walkers.filter(e => e.kind === 'deer'), ...betesDesPays.boars],
    k.p,
    0.5
  );
  if (hd && x < 0.75) {
    c.job = 'forage';
    c.spot = hd.perchoirSurLeDos();
    c.ref = hd;
    return;
  }
  c.job = 'goTree';
  c.tree = Sphere.plusProche(arbres, k.p, 0.4, z7Tree(k)) || c.tree;
}

/* --- Aigle --- */
function z2EagleSim(dt) {
  const E = betes.eagle;
  if (!E) return;
  const night = Horloge.faitNuit(E.p) && E.st !== 'carry';
  const move = sp => Animal.faireAvancer(E, sp, dt);
  if (night && !['roost', 'toRoost'].includes(E.st)) {
    if (E.st === 'perch' || E.st === 'eat') {
      E.st = 'roost';
      E.cargo = null;
    } else {
      E.st = 'toRoost';
      E.tree = Sphere.plusProche(arbres, E.p, 0.6, t => t.amt >= 1.5) || pick(arbres);
    }
  }
  E.fl = 0;
  E.low = 0;
  switch (E.st) {
    case 'toRoost':
    case 'carry':
    case 'toPerch': {
      const t = E.tree;
      if (!t) {
        E.st = 'soar';
        break;
      }
      const d = Math.acos(clamp(E.p.dot(t.p), -1, 1));
      E.fl = d < 0.03;
      Animal.orienter(E, t.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
      E.alt += ((d > 0.06 ? 1.6 : Dessin.cime(t) + 0.07 + (d / 0.06) * 1.2) - E.alt) * Math.min(1, dt * 2);
      if (d < 0.004) {
        E.p.copy(t.p);
        E.alt = Dessin.cime(t);
        E.t = E.st === 'carry' ? 14 : rnd(25, 45);
        E.st = E.st === 'carry' ? 'eat' : E.st === 'toPerch' ? 'perch' : 'roost';
      } else move(Math.min(0.06, d * 1.5 + 0.006));
      break;
    }
    case 'roost':
      if (!night) E.st = 'climb';
      break;
    case 'eat':
      if ((E.t -= dt) <= 0) {
        E.cargo = null;
        E.st = 'perch';
        E.t = rnd(15, 30);
      }
      if (E.mob > 2.5) {
        E.st = 'climb';
      }
      break;
    case 'perch':
      if ((E.t -= dt) <= 0 || E.mob > 2.5) {
        E.st = 'climb';
        if (E.mob > 2.5) Sons.bruit('eagle', E.p);
      }
      break;
    case 'fish': {
      const fp = E.fp,
        d = Math.acos(clamp(E.p.dot(fp), -1, 1));
      Animal.orienter(E, fp, d < 0.12 ? 1 : Math.min(1, dt * 3));
      E.alt += (Math.min(2.6, (d / 0.1) * 2.4 + 0.02) - E.alt) * Math.min(1, dt * 2.5);
      E.low = E.alt < 0.45;
      move(Math.min(0.06, d * 1.5 + 0.008));
      if (d < 0.006) {
        lancerParticule(2, fp.clone().multiplyScalar(R + 0.01), fp, 0, 0, 1.3, 0.16, '#fff');
        lancerGerbe(0, fp, ['#ffffff', '#cfeaff'], 9, 0.4, 1.5, 0.7, 0.05, 3);
        Sons.bruit('splash', fp);
        if (E.sure || Math.random() < 0.5) {
          E.cargo = 'f';
          E.st = 'carry';
          E.tree = Sphere.plusProche(arbres, E.p, 0.4, t => t.amt >= 1.5) || pick(arbres);
          contemplation.evenement(E.sure ? 'steal' : 'eaglefish', E.p);
          Carnet.remarquer(E.sure ? 'steal' : 'eaglefish', E.p);
        } else {
          E.st = 'climb';
          contemplation.evenement('eaglemiss', E.p);
        }
        E.sure = 0;
      }
      break;
    }
    case 'steal': {
      const o = E.ot;
      if (!o || !o.fish || o.st !== 'float') {
        E.st = 'climb';
        break;
      }
      const d = Math.acos(clamp(E.p.dot(o.p), -1, 1));
      Animal.orienter(E, o.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
      E.alt += (Math.min(2.6, (d / 0.1) * 2.4 + 0.1) - E.alt) * Math.min(1, dt * 2.5);
      move(Math.min(0.06, d * 1.5 + 0.008));
      if (d < 0.05) {
        const drop = Math.random() < 0.6;
        o.fish = 0;
        o.st = 'dive';
        o.t = rnd(3, 5);
        lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 1, 0.12, '#fff');
        Sons.bruit('splash', o.p);
        if (drop) {
          E.st = 'fish';
          E.fp = o.p.clone();
          E.sure = 1;
        } else {
          E.st = 'climb';
          contemplation.evenement('stealmiss', E.p);
        }
      }
      break;
    }
    case 'climb':
      E.alt += (2.6 - E.alt) * Math.min(1, dt * 0.8);
      move(0.04);
      Animal.faireTourner(E, dt * 0.6);
      if (E.alt > 2.4) {
        E.st = 'soar';
        E.c.copy(E.p);
      }
      break;
    case 'flee':
      E.t -= dt;
      E.alt += (3.2 - E.alt) * Math.min(1, dt);
      Animal.orienter(E, E.c, Math.min(1, dt * 2));
      move(0.09);
      if (E.t <= 0 || E.p.dot(E.c) > Math.cos(0.02)) {
        E.st = 'soar';
        E.mob = 0;
      }
      break;
    case 'dive': {
      const r = E.prey;
      if (!r || r.alive === false) {
        E.st = 'climb';
        break;
      }
      Animal.orienter(E, r.p, 1);
      const d = Math.acos(clamp(E.p.dot(r.p), -1, 1));
      E.alt = Math.max(0.05, Math.min(E.alt, (d / 0.12) * 2.6));
      move(0.075);
      if (d < 0.008) {
        if (Math.random() < 0.35) {
          r.alive = false;
          E.cargo = 'r';
          E.st = 'carry';
          E.tree = Sphere.plusProche(arbres, E.p, 0.3, t => t.amt >= 1) || pick(arbres);
          contemplation.evenement('eaglecatch', E.p);
        } else {
          E.st = 'climb';
          contemplation.evenement('eaglemiss', E.p);
        }
      }
      break;
    }
    case 'scav': {
      const cc = E.cc;
      if (!cc || cc.t <= 0 || betes.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.04))) {
        E.st = 'climb';
        break;
      }
      const d = Math.acos(clamp(E.p.dot(cc.p), -1, 1));
      Animal.orienter(E, cc.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
      if (d > 0.006) {
        E.alt += (Math.min(2.6, (d / 0.1) * 2.6) - E.alt) * Math.min(1, dt * 2);
        move(Math.min(0.05, d * 1.5 + 0.004));
      } else {
        E.alt += (0 - E.alt) * Math.min(1, dt * 3);
        E.landed = 1;
      }
      if (E.mob > 3) {
        E.st = 'flee';
        E.t = 10;
        E.c = Sphere.autourDe(E.p, 0.8, q => Planete.altitude(q) > 0, 20) || Sphere.lieuAuHasard();
      }
      break;
    }
    default: {
      /* soar */ if ((E.rt = (E.rt || 0) - dt) <= 0) {
        E.rt = rnd(35, 60);
        const tg = pick([
          ...(typeof lapins !== 'undefined' ? lapins.filter(r => r.alive !== false) : []),
          ...betes.flock,
          ...betes.carcass
        ]);
        if (tg) E.go = tg.p.clone();
      }
      if (E.go) {
        E.c.lerp(E.go, Math.min(1, dt * 0.05)).normalize();
      }
      E.a += dt * 0.4;
      E.c.addScaledVector(Sphere.capAuHasard(E.c), dt * 0.002).normalize();
      E.tournerDansLeCiel(E.c, 0.13, dt);
      move(0.05);
      E.alt += (2.6 + 0.25 * Math.sin(T * 0.3) - E.alt) * Math.min(1, dt);
      if (E.mob > 2.5) {
        E.st = 'flee';
        E.t = 12;
        E.c = Sphere.autourDe(E.p, 0.8, q => Planete.altitude(q) > 0, 20) || Sphere.lieuAuHasard();
        Sons.bruit('eagle', E.p);
        break;
      }
      if (Math.random() < dt * 0.25) {
        const r = Sphere.plusProcheParmi(lapins, E.p, 0.25);
        if (r) {
          E.st = 'dive';
          E.prey = r;
          Sons.bruit('eagle', E.p);
          Carnet.remarquer('eagle', E.p);
          break;
        }
      }
      if (Math.random() < dt * 0.03) {
        const fp = Sphere.chercherLieu(
          q => Planete.altitude(q) < -0.008 && Planete.altitude(q) > -0.06 && !Planete.estGelee(q) && !Planete.estPolaire(q),
          120,
          E.p,
          0.35
        );
        if (fp) {
          E.st = 'fish';
          E.fp = fp;
          E.sure = 0;
          Sons.bruit('eagle', E.p);
          break;
        }
      }
      if (Math.random() < dt * 0.6 && !(E.scd > T)) {
        const o = betesDesPays.otters.find(o => o.fish && o.st === 'float' && !Horloge.faitNuit(o.p) && o.p.dot(E.p) > Math.cos(2));
        if (o) {
          E.st = 'steal';
          E.ot = o;
          E.scd = T + rnd(150, 260);
          o.t = Math.max(o.t, 60);
          break;
        }
      }
      if (Math.random() < dt * 0.006) {
        const t = Sphere.plusProche(arbres, E.p, 0.4, t => t.amt >= 1.5 && !Planete.estPolaire(t.p));
        if (t) {
          E.st = 'toPerch';
          E.tree = t;
          break;
        }
      }
      if (Math.random() < dt * 0.05) {
        const cc = Sphere.plusProcheParmi(betes.carcass, E.p, 0.6);
        if (cc && !betes.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.05))) {
          E.st = 'scav';
          E.cc = cc;
          E.landed = 0;
        }
      }
    }
  }
  if (E.cargo && E.st !== 'carry' && E.st !== 'eat') E.cargo = null;
  E.mob = Math.max(0, E.mob - dt * 0.3);
}
/* --- Héron, écureuils, hérissons --- */
function z2Big(p, a) {
  return Sphere.plusProcheParmi(
    [...betes.bears, ...betes.wolves, ...contemplation.walkers.filter(e => e.run > 0), ...betes.foxes.filter(f => f.st !== 'sleep')],
    p,
    a
  );
}
function z2HeronSim(dt) {
  for (const h of betes.herons) {
    if (h.st === 'stand') h.moving = 0;
    if (h.st === 'fly') {
      h.k += dt / h.dur;
      h.p.copy(h.from).lerp(h.to, Math.min(1, h.k)).normalize();
      Animal.orienter(h, h.to, 1);
      if (h.k >= 1) {
        h.st = 'stand';
        h.t = rnd(3, 6);
      }
      continue;
    }
    const th =
      z2Big(h.p, 0.1) ||
      Sphere.plusProcheParmi(
        contemplation.walkers.filter(e => e.moving && e.kind !== 'peng'),
        h.p,
        0.045
      );
    if (th) {
      const q = Sphere.autourDe(h.p, 0.3, q => okShallow(q) && q.dot(th.p) < Math.cos(0.12), 30);
      if (q) {
        h.st = 'fly';
        h.from = h.p.clone();
        h.to = q;
        h.k = 0;
        h.dur = Math.acos(clamp(h.p.dot(q), -1, 1)) / 0.05 + 1;
        Sons.bruit('heron', h.p);
        contemplation.evenement('heronfly', h.p);
        Carnet.remarquer('heronfly', h.p);
        continue;
      }
    }
    if (Horloge.faitNuit(h.p)) {
      h.st = 'stand';
      h.sleep = 1;
      continue;
    }
    h.sleep = 0;
    if (h.st === 'strike') {
      h.k += dt / 0.7;
      if (h.k >= 0.5 && !h.hit) {
        h.hit = 1;
        const q = h.p.clone().addScaledVector(h.h, 0.012).normalize();
        lancerParticule(2, q.multiplyScalar(R + 0.01), h.p, 0, 0, 0.8, 0.08, '#fff');
        h.fish = h.sard ? Math.random() < 0.75 : Math.random() < 0.4;
        if (h.sard) {
          h.sard = 0;
          if (h.fish && bancsDePoissons.manger(h.p, 0.06)) {
            contemplation.evenement('heronsard', h.p);
          }
        }
        if (h.fish) {
          Carnet.remarquer('heron', h.p);
          contemplation.evenement('heron', h.p);
        }
      }
      if (h.k >= 1) {
        h.st = h.fish ? 'swallow' : 'stand';
        h.t = h.fish ? 1.2 : rnd(3, 7);
      }
      continue;
    }
    if (h.st === 'swallow') {
      if ((h.t -= dt) <= 0) {
        h.st = 'stand';
        h.t = rnd(3, 7);
      }
      continue;
    }
    if (h.st === 'stalk') {
      if (Animal.marcherVers(h, h.tg, 0.0025, dt, okShallow) || h.done || (h.t -= dt) <= 0) {
        h.done = false;
        h.st = 'stand';
        h.t = rnd(2, 5);
      }
      continue;
    }
    if ((h.t -= dt) <= 0) {
      if (Math.random() < 0.55) {
        h.st = 'strike';
        h.k = 0;
        h.hit = 0;
      } else {
        h.st = 'stalk';
        h.tg = Sphere.autourDe(h.p, 0.02, okShallow, 10) || h.p.clone();
        h.t = 6;
      }
    }
  }
}
function z2SquirSim(dt) {
  for (const s of betes.squirrels) {
    const t = s.tree;
    if (!t || t.amt < 1) {
      s.tree = Sphere.plusProche(arbres, s.p, 0.3, t => t.amt >= 1);
      continue;
    }
    const th = Sphere.plusProcheParmi(
      [
        ...betes.foxes.filter(f => f.st !== 'sleep'),
        ...betes.wolves,
        ...betes.bears.filter(b => b.st !== 'sleep'),
        ...(alliances.L ? [alliances.L] : [])
      ],
      s.p,
      0.05
    );
    if (th && (s.st === 'ground' || s.st === 'down')) {
      s.st = 'run';
      s.flee = 1;
    }
    switch (s.st) {
      case 'top':
        s.k = 1;
        s.moving = 0;
        s.p.copy(t.p);
        if (s.chat > 0) s.chat -= dt;
        if ((s.t -= dt) <= 0 && !Horloge.faitNuit(s.p) && !th) {
          s.st = 'down';
        } else if (s.t <= 0) s.t = 4;
        break;
      case 'down':
        s.fresh = 0;
        s.k -= dt / 1.4;
        s.p.copy(t.p);
        if (s.k <= 0) {
          s.k = 0;
          s.st = 'ground';
          s.t = rnd(6, 12);
          s.hopT = 0.3;
        }
        break;
      case 'up':
        s.k += dt / (s.flee ? 0.7 : 1.2);
        s.p.copy(t.p);
        if (s.k >= 1) {
          s.k = 1;
          s.st = 'top';
          s.t = rnd(5, 12);
          if (s.flee) {
            s.chat = 3;
            s.flee = 0;
            Sons.bruit('squeak', s.p);
            Carnet.remarquer('squirrel', s.p);
            contemplation.evenement('squirrel', s.p);
          }
        }
        break;
      case 'run':
        if (Animal.marcherVers(s, s.tree.p, s.flee ? 0.03 : 0.014, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES) || s.done) {
          s.done = false;
          s.st = 'up';
        }
        break;
      case 'ground': {
        if (vieDesPlantes.on && vieDesPlantes.ecureuils(s, dt)) break;
        if ((s.hopT -= dt) <= 0) {
          s.hopT = rnd(0.8, 2);
          s.tg = Math.random() < 0.6 ? Sphere.autourDe(t.p, 0.025, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 8) : null;
          s.dig = s.tg ? 0 : ecosysteme.si === 2 ? 1.2 : 0.6;
        }
        if (s.dig > 0) {
          s.dig -= dt;
          s.moving = 0;
        } else if (s.tg && Animal.marcherVers(s, s.tg, 0.012, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES)) s.tg = null;
        if ((s.t -= dt) <= 0 || Horloge.faitNuit(s.p)) {
          const nt = Math.random() < 0.5 && Sphere.plusProche(arbres, s.p, 0.07, x => x !== t && x.amt >= 1.5);
          if (nt) s.tree = nt;
          s.st = 'run';
        }
        break;
      }
    }
  }
}
function z2HogSim(dt) {
  for (const g of betes.hogs) {
    if (grandeNuitDHiver.on && grandeNuitDHiver.herisson(g, dt)) continue;
    const night = Horloge.faitNuit(g.p);
    const th = Sphere.plusProcheParmi(
      [
        ...betes.foxes,
        ...betes.wolves,
        ...(alliances.L ? [alliances.L] : []),
        ...(alliances.B && alliances.B.st !== 'in' ? [alliances.B] : [])
      ],
      g.p,
      0.03
    );
    if (th && g.st !== 'sleep') {
      if (g.st !== 'curl') {
        g.st = 'curl';
        contemplation.evenement('hog', g.p);
        Carnet.remarquer('hog', g.p);
      }
      g.t = 5;
      g.moving = 0;
      continue;
    }
    if (g.st === 'curl') {
      if ((g.t -= dt) <= 0) g.st = night ? 'walk' : 'sleep';
      continue;
    }
    if (!night) {
      if (g.p.dot(g.home) < Math.cos(0.01)) Animal.marcherVers(g, g.home, 0.005, dt, Planete.convientAuxCerfs);
      else {
        g.st = 'sleep';
        g.moving = 0;
      }
      if (g.st === 'sleep') g.moving = 0;
      continue;
    }
    if (g.st === 'sleep') g.st = 'walk';
    g.antCd = (g.antCd ?? rnd(5, 20)) - dt;
    if (g.st === 'sniff') {
      g.moving = 0;
      if (g.ant && g.near) {
        Animal.orienter(g, g.ant.p, 1);
        z8Eat(g.ant, g.p, dt, 0.8);
      }
      if ((g.t -= dt) <= 0) {
        g.st = 'walk';
        if (g.near) {
          g.ant = null;
          g.near = 0;
          g.antCd = rnd(80, 130);
        }
      }
      continue;
    }
    if (!g.ant && g.antCd <= 0) {
      g.antCd = 6;
      const N = vieDesFourmis.foret(g.p, 0.3, true);
      if (N) {
        g.ant = N;
        g.antT = 0;
        N.busy = 60;
        g.tg = Sphere.decaler(N.p, 0.026, rnd(0, TAU), new V3());
      }
    }
    if (g.ant && (g.antT += dt) > 70) {
      g.ant = null;
      g.tg = null;
      g.antCd = 60;
    }
    if (!g.tg) g.tg = Sphere.autourDe(g.home, 0.06, Planete.convientAuxCerfs, 10) || g.home.clone();
    if (Animal.marcherVers(g, g.tg, g.ant ? 0.0065 : 0.0045, dt, Planete.convientAuxCerfs) || g.done) {
      g.done = false;
      g.tg = null;
      g.st = 'sniff';
      g.t = rnd(2, 5);
      if (g.ant) {
        if (g.p.dot(g.ant.p) > Math.cos(0.05)) {
          g.near = 1;
          g.t = rnd(10, 15);
          contemplation.evenement('anthog', g.p);
          Carnet.remarquer('anthog', g.p);
        } else g.ant = null;
      }
    }
  }
}
function czSim4(dt) {
  if (mode === 'cozy') for (const k of corbeaux) k.vivreEnBande(dt);
  z2EagleSim(dt);
  z2HeronSim(dt);
  z2SquirSim(dt);
  z2HogSim(dt);
  cadence.vivre(dt);
  for (const c of betes.carcass) {
    c.t -= dt;
    if (c.t <= 0 && cercleDeVie.on) cercleDeLaVie.humusCe(c.p, 1, c.who || 'proie');
  }
  if (betes.carcass.some(c => c.t <= 0)) betes.carcass = betes.carcass.filter(c => c.t > 0);
  /* le renard renifle le hérisson… qui se met en boule */
  for (const f of betes.foxes) {
    if (f.st === 'hogSniff') {
      const g = f.prey;
      if (!g || (f.t -= dt) <= 0) {
        f.st = 'sit';
        f.t = 3;
        f.cd = rnd(30, 50);
        continue;
      }
      if (f.p.dot(g.p) < Math.cos(0.016)) Animal.marcherVers(f, g.p, 0.012, dt, Planete.estTerre);
      else {
        f.moving = 0;
        f.sniff = 1;
      }
      continue;
    }
    f.sniff = 0;
    if ((f.st === 'walk' || f.st === 'sit') && (f.cd || 0) <= 0 && Math.random() < dt * 0.15) {
      const g = Sphere.plusProcheParmi([...betes.hogs.filter(g => g.st !== 'sleep'), ...betesDesPays.kids], f.p, 0.14);
      if (g) {
        f.st = 'hogSniff';
        f.prey = g;
        f.t = 9;
      }
    }
  }
  /* les mouettes suivent les dauphins */
  const pod = betes.dolph[0];
  if (pod)
    for (const f of contemplation.flocks)
      if (f.k.n === 'mouettes' && f.st === 'fly' && f.p.dot(pod.p) > Math.cos(0.7)) {
        if (f.p.dot(pod.p) > Math.cos(0.05)) {
          Animal.faireTourner(f, dt * 0.9);
          if (Math.random() < dt * 0.1) {
            Carnet.remarquer('gulls', f.p);
            contemplation.evenement('gulls', f.p);
          }
        } else Animal.orienter(f, pod.p, Math.min(1, dt * 0.8));
      }
}
function czFrame4(rdt, now) {
  const E = betes.eagle;
  let i = 0;
  z2EagleFrame(rdt, now);
  for (const h of betes.herons) {
    const fl = h.st === 'fly',
      k = h.k,
      r = fl ? R + 0.02 + Math.sin(Math.PI * Math.min(1, k)) * 0.9 : R - 0.025;
    const pitch = h.st === 'strike' ? Math.sin(Math.PI * k) * 0.22 : fl ? 0.25 : 0,
      hh =
        h.st === 'strike'
          ? k < 0.22
            ? (-0.45 * k) / 0.22
            : 1.9 * Math.sin(Math.PI * clamp((k - 0.22) / 0.78, 0, 1))
          : h.st === 'swallow'
            ? -0.7 + 0.15 * Math.sin(now * 14)
            : fl
              ? -0.55
              : h.sleep
                ? 0.3
                : 0.12 + 0.1 * Math.sin(now * 0.4 + h.id * 2);
    h.hh = (h.hh || 0) + (hh - (h.hh || 0)) * Math.min(1, rdt * (h.st === 'strike' ? 22 : 4));
    h.hy =
      (h.hy || 0) +
      ((h.sleep ? 2.4 : fl || h.st !== 'stand' ? 0 : Dessin.regardVague(now, h.id * 3, 0.9)) - (h.hy || 0)) * Math.min(1, rdt * 3);
    rgSet(
      z2Heron,
      i,
      fl ? Math.PI / 2 : h.st === 'walk' ? now * 3 : 0,
      fl ? 0 : h.st === 'walk' ? 0.4 : 0,
      h.hh,
      0,
      h.hy,
      0,
      0,
      fl ? 0.3 : 0
    );
    Dessin.repereEn(h.p, Dessin.tourDeFace(h.p, h.h), r, TAILLES.heron, pitch, 0, 0, 1);
    z2Heron.setMatrixAt(i, _zM);
    if (fl) {
      const a = Math.sin(now * 5 + h.id) * 0.7;
      Dessin.aile(z2HeronL, i, 1, a, 0.33, false);
      Dessin.aile(z2HeronR, i, -1, a, 0.33, false);
    } else {
      _zW.makeScale(0, 0, 0);
      z2HeronL.setMatrixAt(i, _zW);
      z2HeronR.setMatrixAt(i, _zW);
    }
    i++;
  }
  z2Heron.count = z2HeronL.count = z2HeronR.count = i;
  i = 0;
  for (const s of betes.squirrels) {
    if (!s.tree) continue;
    const t = s.tree,
      climb = s.st === 'up' || s.st === 'down',
      onT = s.st === 'top' || climb;
    let p = s.p,
      alt = 0,
      pitch = 0,
      sy = 1,
      yaw = 0,
      roll = 0;
    if (onT) {
      alt = Math.min(Dessin.cime(t) * 0.85, 0.3 * Dessin.hauteurDuTronc(t)) * s.k + (s.st === 'top' ? 0.0 : 0);
      p = Sphere.decaler(t.p, Dessin.rayonDuTronc(t, alt) - 0.0005, s.id * 1.7, _zb).clone();
      _zt.copy(t.p).addScaledVector(p, -p.dot(t.p)).normalize();
      if (climb) s.head.copy(_zt);
      else if (s.st === 'top') s.head.copy(_zt).negate();
      pitch = climb ? -1.35 : 0;
      if (s.st === 'top') {
        yaw = Math.sin(now * 0.7 + s.ph) * 0.8;
        if (s.chat > 0) sy = 1 + 0.1 * Math.abs(Math.sin(now * 18));
      }
      if (Horloge.faitNuit(p) && s.st === 'top') sy = 0.8;
    } else {
      if (!s.vp) s.vp = s.p.clone();
      else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 8));
      p = s.vp;
      if (s.moving) {
        const ph = (now * 3.2 + s.ph) % 1;
        alt = Math.sin(ph * Math.PI) * 0.045;
        pitch = -0.25 * Math.sin(ph * 2 * Math.PI);
      } else if (s.dig > 0) pitch = 0.7 + 0.15 * Math.sin(now * 16);
      else {
        pitch = -0.35;
        sy = 1.08;
        yaw = Math.sin(now * 1.1 + s.ph) * 0.5;
      }
    }
    Dessin.repereEn(
      p,
      Dessin.tourDeFace(p, rvCap(s, rdt * 9)),
      Planete.rayonDuSol(p) + alt,
      TAILLES.squirrel,
      (s.pi = gjVers(s.pi, pitch, 14)),
      roll,
      (s.ya = gjVers(s.ya, onT ? yaw : 0, 8)),
      sy
    );
    {
      const eat = !onT && !s.moving && !(s.dig > 0);
      rgSet(
        z2Squir,
        i,
        0,
        0,
        eat ? 0.3 + 0.12 * Math.sin(now * 16) : 0,
        0.35 * Math.sin(now * 3 + s.ph),
        eat ? yaw : 0,
        0,
        0,
        s.moving ? -0.7 : 0.25 * Math.max(0, Math.sin(now * 11 + s.ph)) * (Math.sin(now * 0.7 + s.ph) > 0.3 ? 1 : 0)
      );
    }
    z2Squir.setMatrixAt(i++, _zM);
  }
  z2Squir.count = i;
  i = 0;
  uaBou.count = 0;
  for (const g of betes.hogs) {
    if (g.tan) {
      g.vp = g.p.clone();
      continue;
    }
    if (!g.vp) g.vp = g.p.clone();
    else Dessin.suivreLeSol(g.vp, g.p, Math.min(1, rdt * 6));
    const curl = g.st === 'curl' || g.st === 'sleep';
    if (g.dormirEnBoule(rdt, now, curl)) continue;
    Dessin.repereEn(
      g.vp,
      Dessin.tourDeFace(g.vp, g.head),
      Planete.rayonDuSol(g.vp) + (g.moving ? Math.abs(Math.sin(now * 9 + g.ph)) * 0.01 : 0),
      TAILLES.hog,
      curl ? 0.5 * g.bl : g.st === 'sniff' ? 0.3 + 0.08 * Math.sin(now * 12) : 0,
      g.moving ? Math.sin(now * 9 + g.ph) * 0.08 : 0,
      0,
      curl ? 0.9 + 0.03 * Math.sin(now * 1.4 + g.ph) : 1
    );
    const r = gestes.etape(g, rdt, 0.03 * TAILLES.hog, {
      f: curl ? 1 : 0,
      h: g.st === 'sniff' ? 0.35 : 0,
      y: g.moving ? 0 : Dessin.regardVague(now, g.ph, 0.7)
    });
    _tilt = _roul = 0;
    gestesJustes.poserEn(z2Hog, i, r);
    z2Hog.setMatrixAt(i++, _zM);
  }
  z2Hog.count = i;
  i = 0;
  for (const c of betes.carcass) {
    if (i >= 8) break;
    if (c.sau) continue;
    if (!c.h) c.h = Sphere.capAuHasard(c.p);
    Dessin.repereEn(c.p, Dessin.tourDeFace(c.p, c.h), Planete.rayonDuSol(c.p), 1.4 * Math.min(1, c.t / 10));
    z2Bone.setMatrixAt(i++, _zM);
  }
  z2Bone.count = i;
  czFrame5(rdt, now);
}
