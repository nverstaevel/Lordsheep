/* ================= v414 : de la plage au large, et retour =================
   Cinq petites tortues ont trouvé la mer. Le premier hiver, on les perd de vue : elles dérivent au large, dans les algues. Puis on les retrouve dans l'herbier, grandes comme une assiette, un peu moins nombreuses chaque année.
   Et un été, celles qui restent reviennent, sans s'être trompées, devant la plage où elles sont nées. Alors une autre histoire commence. */
class TortuesAuLarge extends Systeme {
  on = 1;
  essai = 9;
  L = null;
  st = { retours: 0, gorgees: 0 };

  constructor() {
    super('TOL');
  }

  recommencer() {
    this.L = null;
    this.essai = 9;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const t = alliances.T.find(t => t.b && t.b.mer),
      m = memoireDePlanete.m;
    if (!t) return;
    const plage = t.b.mer;
    /* le large, et l'herbier : deux adresses, une seule plage */
    this.large = SousLesVagues.meilleur(500, 414, (q, h) => {
      const d = Sphere.distance(q, plage);
      return h < -0.06 && d > 0.3 && d < 0.8 ? 1 / d : 0;
    });
    this.herbier = SousLesVagues.meilleur(900, 415, (q, h) => {
      const d = Sphere.distance(q, plage);
      return h > -0.05 && d > 0.08 && d < 0.6 ? 1 / d : 0;
    });
    if (!this.large || !this.herbier) return;
    this.plage = plage.clone();
    if (!m.TOR) {
      m.TOR = { a: +(AnciennesBaleines.an() - 0.6).toFixed(2) };
      memoireDePlanete.sale = 1;
    }
    const c = this.but();
    this.L = Array.from({ length: 5 }, (_, i) => {
      const p = Sphere.decaler(c, 0.02 + 0.01 * i, i * 2.4, new V3());
      return {
        i,
        p,
        h: Sphere.capAuHasard(p),
        r: R - 0.12,
        rv: R - 0.12,
        g: 0.03,
        gh: 0.045,
        w: i * 2,
        q: p.clone(),
        t: i,
        k: 0,
        air: 6 + i * 4,
        vv: 0
      };
    });
  }

  age() {
    return AnciennesBaleines.an() - memoireDePlanete.m.TOR.a;
  }

  /* où en est-on de l'histoire ? */
  but() {
    const a = this.age();
    return a < 0.12 ? this.plage : a < 1 ? this.large : a < 3.25 ? this.herbier : this.plage;
  }

  static combien(a) {
    return a < 0.6 ? 5 : a < 1.4 ? 4 : a < 2.4 ? 3 : 2;
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on || !memoireDePlanete.on || !memoireDePlanete.m) return;
    if (!this.L) {
      if (this.monTour(dt)) {
        this.essai = 12;
        this.peupler();
      }
      return;
    }
    const a = this.age();
    if (a > 3.6) {
      /* elles ont pondu ; d'autres prennent la suite */
      memoireDePlanete.m.TOR.a = +AnciennesBaleines.an().toFixed(2);
      memoireDePlanete.sale = 1;
      this.st.retours++;
      return;
    }
    const b = this.but(),
      n = TortuesAuLarge.combien(a);
    for (const o of this.L) {
      o.k = clamp(o.k + (o.i < n ? dt : -dt) * 0.3, 0, 1);
      if (o.k <= 0) continue;
      const d = Sphere.distance(o.p, b);
      o.t -= dt;
      o.air -= dt;
      if (d > 0.09) {
        /* en route : tout droit, sans se presser ; si personne ne regarde, on y est déjà */
        if (!Regard.estAutour(o.p, 0.6) && !Regard.estAutour(b, 0.6)) Sphere.decaler(b, 0.03, o.i * 2.4, o.p);
        o.q.copy(b);
        o.v = 0.011;
      } else if (o.t <= 0) {
        o.t = rnd(5, 12);
        Sphere.decaler(b, rnd(0.01, 0.06), rnd(0, TAU), _tgA);
        if (Planete.altitude(_tgA) < (Planete.merDuFroid(_tgA) ? -0.04 : -0.02)) o.q.copy(_tgA);
        o.v = Math.random() < 0.3 ? 0.0015 : rnd(0.004, 0.008);
        o.rv = clamp(rnd(dpSol(o.p) + 0.05, R - 0.07), R - 0.5, R - 0.07);
      }
      if (o.air < 0) {
        /* une gorgée d'air */
        o.rv = R - 0.02;
        o.gh = 0.02;
        if (o.r > R - 0.032) {
          o.air = rnd(18, 32);
          o.gh = 0.045;
          o.rv = R - 0.16;
          this.st.gorgees++;
          if (Regard.estPres(o.p)) lancerGerbe(0, o.p, ['#ffffff', '#cfe8ff'], 3, 0.2, 0.7, 0.4, 0.025, 3);
        }
      }
      _tgB.copy(o.p);
      nagerVers(o, o.q, o.v || 0.004, dt, 0.7);
      if (Planete.altitude(o.p) > -0.013) {
        o.p.copy(_tgB);
        o.h.negate();
        o.t = 0;
      }
      changerDeProfondeur(o, o.rv, dt, 0.4);
      o.w += dt * (0.8 + 170 * (o.v || 0));
    }
  }

  dessiner(rdt, now) {
    for (const m of tgTous) m.count = 0;
    if (!this.L || Dessin.auLoin(17, distanceDeLaMer())) return;
    const a = this.age(),
      s = 0.3 + 0.85 * adoucirEntre(0, 3.2, a);
    /* leur radeau d'algues, la première année */
    if (a > 0.1 && a < 1.05 && SousLesVagues.vu(this.large, 0.4))
      for (let i = 0; i < TGN; i++) {
        Sphere.decaler(this.large, 0.012 * Math.sqrt(i) + 0.003 * Math.sin(now * 0.2 + i), i * 2.4 + now * 0.01, _tgA);
        Dessin.repereEn(
          _tgA,
          this.L[0].h,
          R + 0.012 + 0.006 * Math.sin(now * 0.9 + i),
          0.8 + 0.4 * ((i * 0.618) % 1),
          0.05 * Math.sin(now + i),
          0.05 * Math.cos(now * 0.8 + i),
          i
        );
        Dessin.ajouter(tgAlgue, _zM);
      }
    for (const o of this.L) {
      if (o.k <= 0 || !SousLesVagues.vu(o.p, 0.4) || Regard.estCache(o.p)) continue;
      const b = Math.sin(o.w),
        vif = Math.min(1, 0.35 + (o.v || 0) * 110);
      Dessin.repereEn(o.p, o.h, o.r + 0.004 * b, s * o.k * SousLesVagues.recul(o.p, o.r, 0.2), o.pi || 0, 0.05 * Math.sin(now * 0.6 + o.i));
      _tgM.copy(_zM);
      Dessin.ajouter(tgCorps, _tgM);
      Dessin.ajouter(
        tgTete,
        Dessin.attacher(_tgN, _tgM, 0, 0.006, 0.062, -0.1 + 0.08 * Math.sin(now * 0.5 + o.i), 0.2 * Math.sin(now * 0.31 + o.i * 2), 0)
      );
      for (const k of [1, -1]) {
        /* un vol lent : la rame descend vite et remonte en douceur */
        Dessin.ajouter(
          k > 0 ? tgRameD : tgRameG,
          Dessin.attacher(
            _tgN,
            _tgM,
            k * 0.042,
            0.004,
            0.035,
            0.35 * vif * Math.cos(o.w),
            k * (0.25 - 0.3 * vif * Math.cos(o.w)),
            k * vif * 0.75 * (b + 0.25 * Math.sin(2 * o.w))
          )
        );
        Dessin.ajouter(tgPied, Dessin.attacher(_tgN, _tgM, k * 0.032, 0, -0.05, 0, k * (2.3 + 0.2 * Math.sin(o.w + 1)), 0));
      }
    }
  }

  raconter(L) {
    if (!this.L) return;
    const a = this.age(),
      n = TortuesAuLarge.combien(a),
      t =
        a < 0.12
          ? 'Les petites tortues quittent la plage. Elles retiennent l’adresse'
          : a < 1
            ? 'La première année, elles dérivent au large, dans les algues'
            : a < 3.25
              ? `De retour dans l’herbier. Elles sont ${n === 4 ? 'quatre' : n === 3 ? 'trois' : 'deux'} maintenant`
              : 'Elle est revenue devant la plage où elle est née';
    for (const o of this.L) if (o.k > 0.5 && SousLesVagues.vu(o.p, 0.12)) L.push({ k: 'lieu', p: o.p, o, t });
  }
}
const tortuesAuLarge = new TortuesAuLarge();
const TGN = SUR_TELEPHONE ? 9 : 15;
const _tgA = new V3(),
  _tgB = new V3(),
  _tgM = new THREE.Matrix4(),
  _tgN = new THREE.Matrix4();
const tgCorps = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 12, 8), '#7a5a34', Forme.place(0, 0.004, 0, 0.92, 0.42, 1.18)],
      [Forme.sphere(0.049, 11, 7), '#f0dfae', Forme.place(0, -0.004, 0.001, 0.86, 0.34, 1.12)],
      ...Array.from({ length: 5 }, (_, i) => [
        Forme.cylindre(0.0125 - 0.001 * Math.abs(i - 1.5), 0.0145, 0.005, 6),
        i % 2 ? '#a87a42' : '#b88a4e',
        Forme.place(0, 0.0232 - 0.0022 * (i - 2) ** 2, 0.04 - 0.02 * i, 1, 1, 0.85, -0.22 * (i - 2) * -1)
      ]),
      ...[1, -1].flatMap(k =>
        [0, 1, 2, 3].map(i => [
          Forme.cylindre(0.012, 0.014, 0.004, 6),
          i % 2 ? '#93683a' : '#a87a42',
          Forme.place(k * 0.0255, 0.0185 - 0.0025 * Math.abs(i - 1.5) ** 2, 0.032 - 0.021 * i, 1, 1, 0.85, 0.12 * (1.5 - i), 0, -k * 0.55)
        ])
      )
    ]),
    5,
    0.0026
  ),
  tgTete = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0165, 10, 7), '#b89a5c', Forme.place(0, 0, 0.012, 0.85, 0.82, 1.15)],
      [Forme.sphere(0.0125, 9, 6), '#f0dfae', Forme.place(0, -0.0045, 0.0125, 0.85, 0.6, 1.1)],
      [Forme.cylindre(0.011, 0.0125, 0.022, 8), '#d8c088', Forme.place(0, -0.001, -0.004, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.0065, 0.01, 5), '#6a4f30', Forme.place(0, -0.0015, 0.0305, 1, 1, 0.8, Math.PI / 2 + 0.3)],
      ...Forme.yeux(0.0125, 0.0035, 0.0185, 0.003)
    ]),
    5,
    0.0022
  ),
  tgLaRame = k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.02, 9, 5), '#9a7a44', Forme.place(k * 0.02, 0, -0.002, 1.25, 0.17, 0.72, 0, k * 0.35)],
        [Forme.sphere(0.02, 9, 5), '#b89a5c', Forme.place(k * 0.05, 0, -0.018, 1.25, 0.13, 0.5, 0, k * 0.7)],
        ...[0, 1, 2].map(i => [
          Forme.sphere(0.0045, 6, 4),
          '#f0dfae',
          Forme.place(k * (0.022 + 0.014 * i), 0.0025, -0.003 - 0.007 * i, 1.2, 0.3, 0.9)
        ])
      ]),
      5,
      0.0019
    ),
  tgRameD = tgLaRame(1),
  tgRameG = tgLaRame(-1),
  tgPied = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.014, 8, 5), '#9a7a44', Forme.place(0, 0, 0.014, 0.6, 0.18, 1.3)]]),
    10,
    0.0017
  ),
  tgAlgue = Forme.enNombre(
    Forme.assembler([
      ...Array.from({ length: 6 }, (_, i) =>
        Forme.branche(
          Forme.point(0, 0, 0),
          Forme.point(0.06 * Math.sin(i * 1.05), 0.004 * (i % 2), 0.06 * Math.cos(i * 1.05)),
          0.003,
          0.0012,
          '#a8842c'
        )
      ),
      ...Array.from({ length: 14 }, (_, i) => [
        Forme.sphere(0.009, 6, 4),
        i % 3 ? '#c8a23a' : '#b08a2c',
        Forme.place(
          0.05 * Math.sqrt((i + 1) / 14) * Math.sin(i * 2.4),
          0.002,
          0.05 * Math.sqrt((i + 1) / 14) * Math.cos(i * 2.4),
          1.3,
          0.25,
          0.6,
          0,
          i
        )
      ]),
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.sphere(0.0034, 6, 5),
        '#e8c860',
        Forme.place(0.04 * Math.sin(i * 2.4 + 1), 0.005, 0.04 * Math.cos(i * 2.4 + 1) * ((i % 3) / 2 + 0.3))
      ])
    ]),
    TGN
  );
const tgTous = [tgCorps, tgTete, tgRameD, tgRameG, tgPied, tgAlgue];
Z2M.push(tgAlgue);
tortuesAuLarge.brancher();
