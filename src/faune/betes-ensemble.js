/* ================= Contemplation : les bêtes vivent ensemble ================= */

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

const SQC = '#c2612b';
const z2SquirGeo = Forme.assembler([
  [Forme.sphere(0.035, 8, 6), SQC, Forme.placeSimple(0, 0.05, 0, 0.9, 1.1, 1.2)],
  [Forme.sphere(0.024, 6, 5), '#f4e3c8', Forme.placeSimple(0, 0.045, 0.02, 0.8, 1, 0.8)],
  [Forme.sphere(0.028, 8, 6), SQC, Forme.placeSimple(0, 0.095, 0.04)],
  [Forme.cone(0.01, 0.03, 4), SQC, Forme.placeSimple(0.015, 0.125, 0.035)],
  [Forme.cone(0.01, 0.03, 4), SQC, Forme.placeSimple(-0.015, 0.125, 0.035)],
  ...Forme.yeux(0.014, 0.1, 0.062, 0.006),
  [Forme.sphere(0.045, 8, 6), '#d9783a', Forme.placeSimple(0, 0.1, -0.06, 0.7, 1.6, 0.8)],
  ...[
    [0.021, 0.026],
    [-0.021, 0.026],
    [0.024, -0.018],
    [-0.024, -0.018]
  ].map(([x, z]) => [Forme.cylindre(0.0095, 0.008, 0.04, 6), '#d9783a', Forme.placeSimple(x, 0.02, z)])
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
  z2EagleL = Forme.enNombre(betes.modeleAileDAigle(1), 2),
  z2EagleR = Forme.enNombre(betes.modeleAileDAigle(-1), 2),
  z2EagleH = Forme.enNombre(z2EagleHeadGeo, 2),
  z2CargoRM = Forme.enNombre(z2CargoR, 1),
  z2CargoFM = Forme.enNombre(z2CargoF, 1),
  z2Heron = Forme.enNombre(z2HeronGeo, 3),
  z2HeronL = Forme.enNombre(betes.modeleAileDeHeron(1), 3),
  z2HeronR = Forme.enNombre(betes.modeleAileDeHeron(-1), 3);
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
  betesDesPays.commencerLaSuite();
}

/* --- Corbeaux --- */

/* un corbeau au sol se pose à côté des bêtes, jamais dedans */

function czSim4(dt) {
  for (const k of corbeaux) k.vivreEnBande(dt);
  betes.vivreAigle(dt);
  betes.vivreHeron(dt);
  betes.vivreEcureuils(dt);
  betes.vivreHerissons(dt);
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
        if (f.p.dot(pod.p) > Math.cos(0.1)) {
          /* un grand cercle au-dessus d'eux, plutôt qu'une toupie */
          Animal.faireTourner(f, dt * 0.35);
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
  betes.dessinerAigle(rdt, now);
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
      ((h.sleep && !fl ? 2.4 : fl || h.st !== 'stand' ? 0 : Dessin.regardVague(now, h.id * 3, 0.9)) - (h.hy || 0)) * Math.min(1, rdt * 3);
    poserLeSquelette(
      z2Heron,
      i,
      fl ? Math.PI / 2 : h.st === 'walk' ? now * 3 : 0,
      (h.jb = (h.jb || 0) + ((fl ? -1.3 : 0) - (h.jb || 0)) * Math.min(1, rdt * 4)) < -0.02 ? h.jb : h.st === 'walk' ? 0.4 : 0,
      h.hh,
      0,
      h.hy,
      0,
      0,
      fl ? 0.3 : 0
    );
    Dessin.repereEn(h.p, Dessin.tourDeFace(h.p, h.h), Planete.estGelee(h.p) ? Math.max(r, R + 0.022) : r, TAILLES.heron, pitch, 0, 0, 1);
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
      (s.pi = glisserVers(s.pi, pitch, 14)),
      roll,
      (s.ya = glisserVers(s.ya, onT ? yaw : 0, 8)),
      sy
    );
    {
      const eat = !onT && !s.moving && !(s.dig > 0);
      poserLeSquelette(
        z2Squir,
        i,
        onT ? now * 15 : (now * 3.2 + s.ph) * TAU,
        climb || (s.moving && !onT) ? 0.75 : 0,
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
  betesDesPays.dessinerLaSuite(rdt, now);
}
