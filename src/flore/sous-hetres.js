/* ================= v255 : sous les hêtres =================
   Au printemps, avant que les feuilles ferment le ciel, le sol devient bleu : les jacinthes. L'été il n'y a plus que la lumière, qui descend en colonnes et se déplace. L'automne, un tapis roux. */
const jaM = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.075, 0), 0.003, 0.002, '#5f9a48'),
    ...Array.from({ length: 7 }, (_, i) => [
      Forme.cone(0.0085, 0.02, 5),
      i % 2 ? '#6f7fe0' : '#8a96f0',
      Forme.place(
        0.012 + 0.012 * Math.cos(i * 2.2) * (1 - i * 0.08),
        0.045 + 0.0075 * i,
        0.012 * Math.sin(i * 2.2) * (1 - i * 0.08),
        1,
        1,
        1,
        Math.sin(i * 2.2) * 0.5,
        0,
        -Math.cos(i * 2.2) * 0.5
      )
    ]),
    ...[0, 1, 2].map(i =>
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.035 * Math.cos(i * 2.1), 0.04, 0.035 * Math.sin(i * 2.1)), 0.0045, 0.001, '#6fae52')
    )
  ]),
  pourCeBois(170),
  0.0012
);
const jaF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 6, 3), '#ffffff', Forme.place(0, 0.002, 0, 1, 0.1, 0.7)],
    [Forme.sphere(0.024, 6, 3), '#e2e2e2', Forme.place(0.036, 0.002, 0.014, 1, 0.1, 0.7, 0, 1)],
    [Forme.sphere(0.026, 6, 3), '#f0f0f0', Forme.place(-0.02, 0.003, 0.032, 1, 0.1, 0.7, 0, 2)]
  ]),
  pourCeBois(90),
  0
);
const jaR = Forme.enNombre(
  (() => {
    const g = new THREE.CylinderGeometry(0.045, 0.1, 1.5, 9, 1, true);
    g.translate(0, 0.75, 0);
    return g;
  })(),
  8,
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, ...LUEUR })
);
function vieDesHetres() {
  for (const s of quatreBois.vus())
    if (s.k === 'hetre' && !s.G) {
      const rn = hasardSeme(Math.floor(s.p.y * 9999) + 5);
      s.G = [];
      for (let i = 0; i < pourCeBois(170) * 1.3 && s.G.length < pourCeBois(85); i++) {
        const p = Sphere.decaler(s.p, 0.095 * Math.sqrt(rn()), rn() * TAU, new V3());
        if (Planete.convientAuxArbres(p)) s.G.push({ p, h: Sphere.capTire(p, rn), s: 0.7 + 0.7 * rn(), d: rn() * 0.2 });
      }
      s.R = [0, 1, 2, 3].map(i => ({ a: i * 1.6 + rn(), r: 0.02 + 0.045 * rn(), ph: rn() * 9 }));
    }
}
function dessinDesHetres(rdt, now) {
  jaM.count = jaF.count = jaR.count = 0;
  if (relief.play || positionDeVue.d > 24) return;
  const f = ecosysteme.f,
    bl = ecosysteme.si === 0 ? Sphere.adoucir(0.12, 0.35, f) * (1 - Sphere.adoucir(0.85, 1, f)) : 0,
    fe =
      ecosysteme.si === 2
        ? Sphere.adoucir(0.4, 0.8, f)
        : ecosysteme.si === 3
          ? 1 - 0.8 * Math.min(1, ecosysteme.snow * 1.3)
          : ecosysteme.si === 0
            ? 1 - Sphere.adoucir(0, 0.25, f)
            : 0;
  for (const s of quatreBois.vus()) {
    if (!s.G || s.p.dot(contemplation.vc) < 0.95) continue;
    for (const o of s.G) {
      const k = clamp(bl * 1.25 - o.d, 0, 1);
      if (k > 0.02) {
        Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.003, o.s * k * 1.25, 0.07 * Math.sin(now * 1.4 + o.d * 60 + o.p.x * 50), 0);
        Dessin.ajouter(jaM, _zM);
      }
      if (fe > 0.02 && o.d < 0.11) {
        Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) + 0.003, o.s * 1.5 * fe);
        Dessin.ajouter(jaF, _zM, _plC.set(o.d < 0.05 ? '#c9793a' : '#b5652c'));
      }
    }
    const el = s.p.dot(directionDuSoleil),
      l = Sphere.adoucir(0.25, 0.7, el) * plVol(0) * (Planete.pleut(s.p) ? 0 : 1);
    if (bl > 0.9) quatreBois.noter('jableu', s.p);
    if (l > 0.05) {
      for (const r of s.R) {
        Sphere.decaler(s.p, r.r, r.a + now * 0.008, _pl1);
        const x = _pl2.copy(directionDuSoleil).addScaledVector(_pl1, -_pl1.dot(directionDuSoleil));
        if (x.lengthSq() < 1e-4) x.copy(directionStable(_pl1));
        Dessin.repereEn(
          _pl1,
          x.normalize(),
          Planete.rayonDuSol(_pl1) - 0.03,
          1,
          0.5 * Math.acos(clamp(_pl1.dot(directionDuSoleil), -1, 1)),
          0
        );
        const b = l * (0.6 + 0.4 * Math.sin(now * 0.35 + r.ph));
        Dessin.ajouter(jaR, _zM, _plC.setRGB(1 * b, 0.95 * b, 0.62 * b));
      }
      if (ecosysteme.si === 1) quatreBois.noter('jarayon', s.p);
    }
  }
  for (const m of [jaM, jaF, jaR])
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
}
class SousLesHetres extends Systeme {
  constructor() {
    super('JAC');
  }

  vivre(dt) {
    return vieDesHetres(dt);
  }

  dessiner(dtReel, maintenant) {
    return dessinDesHetres(dtReel, maintenant);
  }
}
new SousLesHetres().brancher();
