/* ================= v258 : les graines voyageuses =================
   La bardane s'accroche à qui la frôle. Le mouton, le cerf, le renard repartent avec une ou deux boules dans le poil, sans le savoir, et les perdent plus loin. Là, l'année suivante, une autre bardane. */
class GrainesVoyageuses extends Systeme {
  P = [];
  C = [];
  S = [];
  t = 0;
  fait = 0;
  i = 0;

  constructor() {
    super('BDN');
  }

  recommencer() {
    Object.assign(this, { P: [], C: [], fait: 0, i: 0, rn: null });
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !memoireDePlanete.on || !quatreBois.fait) return;
    if (!this.fait) {
      const rn = this.rn || (this.rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 258));
      for (let j = 0; j < 8 && this.P.length < BDNN - 6 && this.i < 700; j++, this.i++) {
        const y = rn() * 1.5 - 0.75,
          r = Math.sqrt(1 - y * y),
          a = rn() * TAU,
          q = new V3(Math.cos(a) * r, y, Math.sin(a) * r);
        if (Planete.convientAuxArbres(q) && Planete.estDegage(q, 0.03) && this.P.every(b => Sphere.distance(b.p, q) > 0.09))
          this.P.push({ p: q, h: Sphere.capTire(q, rn), s: 0.85 + 0.4 * rn(), n: 3, v: 1 });
      }
      if (this.P.length >= BDNN - 6 || this.i >= 700) this.fait = 1;
      return;
    }
    if ((this.t -= dt) <= 0) {
      this.t = 0.5;
      const mur = ecosysteme.si === 2 || (ecosysteme.si === 1 && ecosysteme.f > 0.4),
        A = [
          ...betes.flock.map(e => [e, 0.3, 0.13]),
          ...contemplation.walkers.filter(e => e.kind === 'deer').map(e => [e, 0.42, 0.1]),
          ...betes.foxes.map(e => [e, 0.24, 0.07]),
          ...betes.wolves.map(e => [e, 0.32, 0.09])
        ];
      if (mur)
        for (const b of this.P) {
          if (b.v < 1 || b.n < 1 || b.p.dot(contemplation.vc) < 0.9) continue;
          for (const [e, h, l] of A)
            if (e.moving && e.p.dot(b.p) > Math.cos(0.022) && !this.C.some(c => c.e === e)) {
              b.n--;
              this.C.push({ e, h, l, k: Math.random() < 0.5 ? -1 : 1, z: rnd(-0.09, 0.06), t: rnd(35, 80), p0: b.p.clone() });
              quatreBois.noter('bdaccroche', b.p);
              break;
            }
        }
      if (ecosysteme.si === 0) for (const b of this.P) b.n = 3;
    }
    this.C = this.C.filter(c => {
      const e = c.e;
      if (e.dead || e.adieu > 0) return false;
      if ((c.t -= dt) > 0) return true;
      if (
        Planete.convientAuxArbres(e.p) &&
        Sphere.distance(e.p, c.p0) > 0.1 &&
        this.P.length < BDNN &&
        this.P.every(b => Sphere.distance(b.p, e.p) > 0.06)
      ) {
        this.P.push({ p: e.p.clone(), h: Sphere.capAuHasard(e.p), s: rnd(0.85, 1.2), n: 3, v: 0, an: ecosysteme.year });
        quatreBois.noter('bdtombe', e.p);
      }
      return false;
    });
    for (const b of this.P)
      if (b.v < 1 && (ecosysteme.year !== b.an || b.an === undefined) && ecosysteme.si < 2) b.v = Math.min(1, b.v + dt / 30);
  }

  dessiner(rdt, now) {
    bdM.count = bdB.count = 0;
    if (relief.play || positionDeVue.d > 21) return;
    const vv = ecosysteme.si === 3 ? 0.55 : ecosysteme.si === 0 ? 0.55 + 0.45 * ecosysteme.f : 1;
    for (const b of this.P) {
      if (b.p.dot(contemplation.vc) < 0.9) continue;
      if (b.v < 0.05) {
        Dessin.repereEn(b.p, b.h, Planete.rayonDuSol(b.p) + 0.008, 1);
        Dessin.ajouter(bdB, _zM);
        continue;
      }
      Dessin.repereEn(b.p, b.h, Planete.rayonDuSol(b.p) - 0.004, b.s * vv * b.v * 1.15, 0.03 * Math.sin(now * 1.5 + b.s * 20), 0);
      Dessin.ajouter(bdM, _zM);
    }
    for (const c of this.C) {
      const e = c.e,
        p = e.vp || e.p;
      if (!e.head || p.dot(contemplation.vc) < 0.9) continue;
      Dessin.repereEn(p, Dessin.tourDeFace(p, e.head), Planete.rayonDuSol(p), 1);
      Dessin.attacher(_fdB, _zM, c.k * c.l, c.h * (1 - 0.35 * (e.rg ? e.rg.f : 0)), c.z, 0, 0, 0);
      Dessin.ajouter(bdB, _fdB);
    }
    for (const m of [bdM, bdB]) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    for (const b of this.P)
      if (b.p.dot(contemplation.vc) > 0.95)
        L.push({
          k: 'lieu',
          p: b.p,
          o: b,
          t: b.v < 0.05 ? 'Une graine de bardane, tombée là. À l’année prochaine' : 'Une bardane. Elle attend qu’on la frôle'
        });
  }
}
const grainesVoyageuses = new GrainesVoyageuses();
const BDNN = SUR_TELEPHONE ? 14 : 24,
  bdM = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.004, 0.24, 0), 0.009, 0.006, '#7a9a4a'),
      Forme.branche(Forme.point(0.002, 0.13, 0), Forme.point(0.075, 0.22, 0.01), 0.005, 0.003, '#7a9a4a'),
      Forme.branche(Forme.point(0.002, 0.16, 0), Forme.point(-0.06, 0.25, -0.02), 0.005, 0.003, '#7a9a4a'),
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.055, 7, 4),
        i % 2 ? '#6c9c4c' : '#7fae58',
        Forme.place(0.055 * Math.cos(i * 1.6), 0.02 + 0.012 * i, 0.055 * Math.sin(i * 1.6), 1.1, 0.16, 0.8, 0, -i * 1.6)
      ]),
      ...[
        [0.004, 0.255, 0],
        [0.08, 0.235, 0.01],
        [-0.065, 0.265, -0.02]
      ].flatMap(([x, y, z]) => [
        [new THREE.IcosahedronGeometry(0.017, 0), '#8a6a4a', Forme.place(x, y, z)],
        [Forme.sphere(0.011, 6, 4), '#b45cc0', Forme.place(x, y + 0.013, z, 1, 0.8, 1)]
      ])
    ]),
    BDNN,
    0.0024
  ),
  bdB = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.IcosahedronGeometry(0.013, 0), '#8a6a4a', Forme.place(0, 0, 0)],
      [new THREE.IcosahedronGeometry(0.013, 0), '#a07e58', Forme.place(0, 0, 0, 1, 1, 1, 0.6, 0.6, 0.3)]
    ]),
    30,
    0.0014
  );

grainesVoyageuses.brancher();
