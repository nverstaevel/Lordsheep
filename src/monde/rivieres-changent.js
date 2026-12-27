/* ================= v225 : les rivières changent =================
   Un bras mort ne reste pas une mare. D'année en année il se resserre, les roseaux le prennent, puis l'herbe, puis les fleurs : un jour, il ne reste qu'une courbe plus verte dans le pré. Et une grande crue rouvre le passage. */
class BrasDeRiviere extends Systeme {
  t = 0;
  st = {};
  C = {};

  constructor() {
    super('BRV');
  }

  recommencer() {
    this.t = 0;
    this.st = {};
  }

  dessiner(rdt, now) {
    brFl.count = brHe.count = brSa.count = 0;
    if (!rivieresVivantes.on || relief.play || !ruisseaux.on) return;
    if ((this.t -= rdt) <= 0) {
      this.t = 3;
      for (const m of rivieresVivantes.M) m.ag = ageDuBras(m);
    }
    if (positionDeVue.d > 25) return;
    const hv = ecosysteme.si === 3 ? 1 : 0,
      fl =
        ecosysteme.si === 0
          ? Sphere.adoucir(0.2, 0.7, ecosysteme.f)
          : ecosysteme.si === 1
            ? 1
            : ecosysteme.si === 2
              ? 1 - Sphere.adoucir(0.1, 0.5, ecosysteme.f)
              : 0;
    for (const m of rivieresVivantes.M) {
      const k = preDuBras(m);
      if (k < 0.02 || m.c.dot(contemplation.vc) < 0.55 || Regard.estCache(m.c)) continue;
      const nu = Horloge.faitNuit(m.c) ? 0.55 : 1;
      fleursDuBras(m).forEach((o, i) => {
        const q = clamp((k - o.d * 0.5) * 2, 0, 1);
        if (q <= 0) return;
        const b = 0.05 * leVent * Math.sin(now * 1.6 + o.f);
        if (o.z) {
          if (fl > 0.02) {
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p), o.s * 1.35 * q * Math.min(1, fl * 1.3 - o.d * 0.3 + 0.05), b, b * 0.7);
            Dessin.ajouter(brFl, _zM, _brK.set(o.c));
          }
        } else {
          Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p), o.s * 1.35 * q * (hv ? 0.6 : 1), b, b * 0.7);
          Dessin.ajouter(brHe, _zM, _brK.set(hv ? '#d8cf9a' : ecosysteme.si === 2 ? '#e8e08a' : '#ffffff'));
        }
      });
      if (k > 0.5)
        for (const u of [2, m.Q.length - 4]) {
          const p = _brP.copy(m.Q[u]);
          Dessin.repereEn(p, m.D[u], Planete.rayonDuSol(p), 1.6 * Sphere.adoucir(0.5, 1, k), 0.02 * Math.sin(now + u));
          Dessin.ajouter(brSa, _zM, _brK.set(hv ? '#cbb79a' : ecosysteme.si === 2 ? '#f0d070' : '#ffffff'));
        }
      if (k > 0.7 && m.c.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15.5) rivieresVivantes.noterVu('brpre', m.c);
    }
    for (const m of rivieresVivantes.M)
      if (m.ag > 4 && m.ag < 7.5 && m.c.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15) rivieresVivantes.noterVu('brmarais', m.c);
  }
}
const brasDeRiviere = new BrasDeRiviere();
const _brK = new THREE.Color(),
  _brP = new V3();
const BRCY = 13,
  brAn = m => (memoireDePlanete.on && memoireDePlanete.m ? memoireDePlanete.m.an - 1 + (ecosysteme.si + ecosysteme.f) / 4 : 0);
function ageDuBras(m) {
  const i = rivieresVivantes.M.indexOf(m),
    a = brAn(m) + ((i * 5.2 + ((tempsLong.seed || 7) % 5)) % BRCY);
  return a % BRCY;
}
/* l'eau : pleine, puis étroite, puis plus rien */
const eauDuBras = m => {
    const a = m.ag ?? (m.ag = ageDuBras(m));
    return clamp(1.02 - 0.5 * Sphere.adoucir(2.5, 5.5, a) - 0.52 * Sphere.adoucir(5.5, 7.5, a) + Sphere.adoucir(12.4, 13, a), 0.001, 1);
  },
  brJonc = m => Sphere.adoucir(1, 4, m.ag) * (1 - 0.8 * Sphere.adoucir(8.5, 10.5, m.ag)) * 0.75 + 0.55 * (1 - Sphere.adoucir(1, 4, m.ag)),
  preDuBras = m => Sphere.adoucir(6.5, 9.5, m.ag) * (1 - Sphere.adoucir(12.3, 13, m.ag));
const brFl = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0022, 0.07, 4), '#5f9a44', Forme.place(0, 0.035, 0)],
      [Forme.sphere(0.013, 7, 5), '#ffffff', Forme.place(0, 0.075, 0, 1, 0.55, 1)],
      [Forme.sphere(0.0058, 6, 4), '#ffd45a', Forme.place(0, 0.081, 0)],
      [Forme.sphere(0.016, 6, 4), '#6fae4a', Forme.place(0.012, 0.016, 0.004, 1.3, 0.3, 0.6, 0, 0.5)]
    ]),
    SUR_TELEPHONE ? 90 : 160
  ),
  brHe = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4].map(i => {
        const a = i * 1.256;
        return [
          Forme.cone(0.0042, 0.1 + 0.02 * (i % 2), 4),
          i % 2 ? '#5fae46' : '#79c257',
          Forme.place(Math.cos(a) * 0.013, 0.045, Math.sin(a) * 0.013, 1, 1, 1, 0.3 * Math.sin(a), 0, -0.3 * Math.cos(a))
        ];
      })
    ),
    SUR_TELEPHONE ? 110 : 190
  ),
  brSa = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.007, 0.012, 0.2, 6), '#7a5f48', Forme.place(0, 0.1, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.05, 7, 5),
        i % 2 ? '#9cbf6a' : '#86ad5a',
        Forme.place(Math.cos(i * 1.26) * 0.035, 0.2 + 0.02 * (i % 2), Math.sin(i * 1.26) * 0.035, 0.8, 1.25, 0.8)
      ])
    ]),
    6,
    0.005
  );
function fleursDuBras(m) {
  if (m.br) return m.br;
  const rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 225 + rivieresVivantes.M.indexOf(m)),
    L = m.Q.length,
    F = [];
  for (let i = 0; i < 95; i++) {
    const u = 1 + Math.floor(rn() * (L - 2));
    F.push({
      p: m.Q[u]
        .clone()
        .addScaledVector(m.T[u], (rn() * 2 - 1) * m.W[u] * 1.05)
        .addScaledVector(m.D[u], (rn() - 0.5) * 0.004)
        .normalize(),
      h: Sphere.capTire(m.c, rn),
      s: 0.8 + rn() * 0.7,
      f: rn() * 9,
      z: i % 9 < 4 ? 1 : 0,
      c: ['#ffd9ec', '#fff2a0', '#d9c8ff', '#ffffff', '#ffb8c8'][Math.floor(rn() * 5)],
      d: rn()
    });
  }
  m.br = F;
  return F;
}

const brDit = m => {
  const a = m.ag ?? 0;
  return a < 2.5
    ? 'Un bras mort : la rivière passait par ici, autrefois'
    : a < 5.5
      ? 'Un ancien bras de rivière. Chaque année, les roseaux y gagnent un peu'
      : a < 7.5
        ? 'Ce n’est plus une mare, pas encore un pré'
        : a < 12.3
          ? 'Un pré en forme de virage : la rivière passait là, il y a longtemps'
          : 'La crue revient dans son ancien lit';
};
brasDeRiviere.brancher();
