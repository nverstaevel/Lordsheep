/* ================= v254 : la graine qui tourne =================
   L'automne, l'érable lâche ses graines à une aile. Elles tournent sur elles-mêmes, dérivent, se posent. L'année d'après, au bord du bois, il y a de petits érables. */
class SamaresEtSemis extends Systeme {
  L = [];
  t = 0;
  vu = 0;

  constructor() {
    super('SMA');
  }

  recommencer() {
    this.L = [];
  }

  vivre(dt) {
    if (relief.play || !enContemplation()) return;
    const B = quatreBois.vus().filter(s => s.k === 'erable' && s.p.dot(contemplation.vc) > 0.95);
    for (const s of B)
      if (!s.J) {
        const rn = meGraine(Math.floor(s.p.z * 9999)),
          n = Math.min(plPi(9), 2 + ((memoireDePlanete.m && memoireDePlanete.m.an) || 1));
        s.J = [];
        for (let g = 0; g < 60 && s.J.length < n; g++) {
          const p = Sphere.decaler(s.p, 0.08 + 0.045 * rn(), rn() * TAU, new V3());
          if (Planete.convientAuxArbres(p) && s.I.every(o => Sphere.distance(o.p, p) > 0.018))
            s.J.push({ p, h: Sphere.capTire(p, rn), s: 0.7 + rn() * 1.1, d: rn() * 0.1 });
        }
      }
    if (
      B.length &&
      ecosysteme.si === 2 &&
      ecosysteme.f > 0.25 &&
      ecosysteme.f < 0.9 &&
      (this.t -= dt * (1 + (orages.s || 0))) <= 0 &&
      this.L.length < smM.instanceMatrix.count
    ) {
      this.t = rnd(0.35, 1.3);
      const s = pick(B),
        o = pick(s.I);
      if (o) {
        const p = Sphere.decaler(o.p, rnd(0, 0.02), rnd(0, TAU), new V3());
        this.L.push({
          p,
          y: rnd(0.7, 0.95) * o.s,
          v: rnd(0.1, 0.16),
          d: Sphere.capAuHasard(p),
          a: rnd(0, 6),
          w: rnd(13, 19) * (Math.random() < 0.5 ? -1 : 1),
          t: 0
        });
        if (this.L.length > 4) quatreBois.noter('smgraine', s.p);
      }
    }
    this.L = this.L.filter(g => {
      if (g.y > 0.012) {
        g.y -= g.v * dt;
        g.a += g.w * dt;
        g.p.addScaledVector(g.d, dt * (0.0035 + 0.008 * (orages.s || 0))).normalize();
      } else g.t += dt;
      return g.t < 9;
    });
  }

  dessiner(rdt, now) {
    smM.count = smP.count = 0;
    if (relief.play || positionDeVue.d > 20) return;
    for (const g of this.L) {
      const vol = g.y > 0.012;
      Dessin.repereEn(
        g.p,
        g.d,
        Planete.rayonDuSol(g.p) + Math.max(0.006, g.y),
        1.5 * clamp(9 - g.t, 0, 1),
        vol ? 0.25 : 0,
        vol ? 0.2 : 0,
        0
      );
      _plM.copy(_zM).multiply(_plE.makeRotationY(g.a));
      Dessin.ajouter(smM, _plM);
    }
    for (const s of quatreBois.vus())
      if (s.J)
        for (const o of s.J) {
          Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.004, o.s * 1.3, 0.03 * Math.sin(now * 1.6 + o.s * 9), 0);
          Dessin.ajouter(smP, _zM, plCou(PLD.erable.c, o.d, _plC));
        }
    for (const m of [smM, smP])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    for (const s of quatreBois.vus())
      if (s.J) for (const o of s.J) L.push({ k: 'arbre', p: o.p, o, t: 'Un petit érable. Il est tombé du ciel en tournant' });
  }
}
const samaresEtSemis = new SamaresEtSemis();
const smM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.009, 7, 5), '#a0622e', Forme.place(0, 0, 0)],
    [Forme.sphere(0.02, 8, 4), '#d99a58', Forme.place(0.024, 0, 0.004, 1.25, 0.08, 0.5)],
    Forme.branche(Forme.point(0.004, 0.001, -0.004), Forme.point(0.046, 0.001, -0.003), 0.0018, 0.001, '#8a5428')
  ]),
  plPi(22),
  0.0014
);
const smP = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0.004, 0.09, 0), 0.005, 0.003, '#8a6a50'),
    ...[0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.024, 6, 4),
      '#ffffff',
      Forme.place(0.03 * Math.cos(i * 1.26), 0.09 + 0.02 * (i % 2), 0.03 * Math.sin(i * 1.26), 1, 0.35, 1)
    ])
  ]),
  plPi(18),
  0.0024
);

samaresEtSemis.brancher();
