/* ================= v394 : l'été et l'hiver du bush =================
   L'été, l'écorce des eucalyptus se déchire et pend en longs rubans ; sur les troncs, les cigales laissent leur vieille peau, encore cramponnée. La rivière n'est plus qu'un lit de sable rouge.
   L'hiver, il pleut un peu. L'eau revient sur le sable, les pélicans l'apprennent on ne sait comment, et les mimosas fleurissent d'un coup, avant le printemps, quand personne d'autre n'ose. */
class DeuxSaisonsDuBush extends Systeme {
  static TEINTES = { bord: '#d8a878', clair: '#a88a5e', fond: '#74684a', vase: '#a8573a', sec: '#dc9464' };
  N = null;
  essai = 3;
  st = { retours: 0, peches: 0 };

  constructor() {
    super('DSB');
  }

  recommencer() {
    if (this.N) this.N.retirer();
    this.N = null;
    this.pret = 0;
    this.essai = 3;
    this.e = undefined;
  }

  peupler() {
    const c = bushAustralien.c,
      g = hasardSeme(Math.abs(Math.floor(c.x * 99991)) + 394),
      ok = q =>
        estAuSecLoinDesCotes(q) &&
        Sphere.distance(q, bushAustralien.B) > OZE + 0.05 &&
        !bushAustralien.E.some(E => Sphere.distance(E.p, q) < 0.018),
      q = NappeDeSaison.creux(c, 0.2, 0.045, ok, g, 160);
    this.pret = 1;
    if (q) this.N = new NappeDeSaison(q, 0.058, DeuxSaisonsDuBush.TEINTES);
    this.M = [];
    for (let i = 0; i < 200 && this.M.length < DSBN.mimosas; i++) {
      const p = Sphere.decaler(c, 0.04 + 0.17 * Math.sqrt(g()), g() * TAU, new V3());
      if (!ok(p) || (q && Sphere.distance(q, p) < 0.062) || this.M.some(o => Sphere.distance(o.p, p) < 0.035)) continue;
      this.M.push({ p, h: Sphere.capTire(p, g), s: 0.85 + 0.4 * g(), ph: g() * 9, d: 0.25 * g() });
    }
    /* les rubans et les dépouilles de cigales : quelques-uns par tronc */
    this.R = bushAustralien.E.slice(0, 7).flatMap((E, j) =>
      Array.from({ length: 4 }, (_, i) => ({
        E,
        a: i * 1.6 + j,
        y: 0.16 + 0.13 * g(),
        l: 0.7 + 0.6 * g(),
        d: g(),
        ph: g() * 9,
        tx: 0.014 + 0.016 * g()
      }))
    );
    this.P = q ? [0, 1, 2].map(i => ({ i, a: i * 0.7, r: 0.5, p: q.clone(), h: Sphere.capTire(q, g), t: 3 + 3 * i, u: 0 })) : [];
    this.k = 0;
  }

  static ete() {
    const s = ArbreParArbre.saison();
    return Sphere.adoucir(0.95, 1.3, s) * (1 - Sphere.adoucir(2.3, 2.8, s));
  }
  static mimosa(d = 0) {
    const s = (ArbreParArbre.saison() + 1) % 4;
    return Sphere.adoucir(0.2 + d, 0.5 + d, s) * (1 - Sphere.adoucir(1.05 + d, 1.35 + d, s));
  }

  vivre(dt) {
    if (relief.play || !bushAustralien.on || !bushAustralien.B) return;
    if (!this.pret) {
      if (!this.monTour(dt)) return;
      return this.peupler();
    }
    if (!this.N) return;
    const b = adoucirEntre(0.35, -0.5, clSec('bush'));
    if (this.e === undefined) this.e = b;
    const e0 = this.e;
    this.e += (b - this.e) * Math.min(1, dt * 0.05);
    if (e0 < 0.4 && this.e >= 0.4) this.st.retours++;
    /* les pélicans : là quand il y a de l'eau */
    this.k = clamp(this.k + (this.e > 0.5 ? dt : -dt) / 12, 0, 1);
    if (!this.k || !Regard.estAutour(this.N.c, 0.45)) return;
    for (const o of this.P) {
      o.t -= dt;
      if (o.u > 0) o.u -= dt / 2.4;
      else if (o.t <= 0) {
        o.t = rnd(7, 16);
        o.u = 1;
        if (Math.random() < 0.5) this.st.peches++;
      }
      o.a += (dt * 0.0028 * (o.u > 0 ? 0.2 : 1)) / 0.022;
      Sphere.decaler(this.N.c, 0.021 + 0.004 * Math.sin(o.a * 2 + o.i) - 0.002 * o.i, o.a + o.i * 0.5, _db1);
      _db2.copy(_db1).sub(o.p);
      if (_db2.lengthSq() > 1e-13) o.h.lerp(_db2.addScaledVector(o.p, -o.p.dot(_db2)).normalize(), Math.min(1, dt * 3)).normalize();
      o.p.copy(_db1);
    }
  }

  dessiner(rdt, now) {
    for (const m of dbTous) m.count = 0;
    if (!this.pret) return;
    const c = bushAustralien.c;
    if (relief.play || !Regard.estAutour(c, 0.6)) {
      if (this.N) this.N.m.visible = false;
      return;
    }
    if (this.N) this.N.regler(0.001 + 0.038 * (this.e || 0), 0, 1);
    if (Dessin.auLoin(20)) return;
    const see = p => p.dot(contemplation.vc) > 0.85 && !Regard.estCache(p);
    for (const o of this.M) {
      if (!see(o.p)) continue;
      const v = leVent * (0.03 + 0.05 * rafaleEn(o.p)) * Math.sin(now * 1.5 + o.ph),
        f = DeuxSaisonsDuBush.mimosa(o.d);
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.004, o.s, v, v);
      Dessin.ajouter(dbMimosa, _zM);
      if (f > 0.03) {
        _dbM.copy(_zM);
        for (let i = 0; i < DSBN.boules; i++) {
          const a = i * 2.4 + o.ph,
            e = -0.25 + 1.6 * ((i * 0.7549) % 1),
            c = Math.cos(e),
            r = RoncesEtHaies.peau(DSBF, Math.sin(a) * c, Math.sin(e), Math.cos(a) * c);
          Dessin.attacher(_dbN, _dbM, Math.sin(a) * c * r, 0.125 + 0.88 * r * Math.sin(e), Math.cos(a) * c * r);
          Dessin.ajouter(dbBoule, _dbN.scale(_db1.setScalar(f * (0.8 + 0.4 * ((i * 0.37) % 1)))));
        }
      }
    }
    const ete = DeuxSaisonsDuBush.ete();
    if (ete > 0.03 && positionDeVue.d < 18)
      for (const [i, r] of this.R.entries()) {
        if (!see(r.E.p)) continue;
        Dessin.repereEn(r.E.p, r.E.h, Planete.rayonDuSol(r.E.p) - 0.012, r.E.s);
        _dbM.copy(_zM);
        /* le ruban se décolle, pend, puis tombe au pied */
        const u = clamp(ete * 1.6 - r.d * 0.6, 0, 1),
          tombe = i % 2 && ArbreParArbre.saison() > 1.75 ? 1 : 0;
        if (tombe) Dessin.attacher(_dbN, _dbM, Math.sin(r.a) * (0.04 + r.tx), 0.016, Math.cos(r.a) * (0.04 + r.tx), 1.5, r.a * 3);
        else
          Dessin.attacher(
            _dbN,
            _dbM,
            Math.sin(r.a) * 0.021,
            r.y + 0.07,
            Math.cos(r.a) * 0.021,
            -0.12 - 0.22 * u + 0.12 * leVent * Math.sin(now * 2 + r.ph),
            r.a
          );
        Dessin.ajouter(dbRuban, _dbN.scale(_db1.set(1, r.l * (0.25 + 0.75 * u), 1)));
        if (i % 3 === 0)
          Dessin.ajouter(
            dbCigale,
            Dessin.attacher(
              _dbN,
              _dbM,
              Math.sin(r.a + 1) * 0.0245,
              0.09 + 0.3 * r.d * 0.4,
              Math.cos(r.a + 1) * 0.0245,
              -Math.PI / 2 + 0.05,
              r.a + 1
            )
          );
      }
    if (this.k) for (const o of this.P) this.peindrePelican(o, now);
  }

  peindrePelican(o, now) {
    const vol = 1 - Sphere.adoucir(0, 1, clamp(this.k * 1.3 - 0.12 * o.i, 0, 1)),
      s = this.N.profondeur(o.p) > 0.004 ? this.N.rayonEn(o.p) + 0.012 : Planete.rayonDuSol(o.p) + 0.028,
      plonge = o.u > 0 && !vol ? Math.sin(o.u * Math.PI) : 0;
    Sphere.decaler(this.N.c, 0.022 + 0.16 * vol, o.a + o.i * 0.5 + 3 * vol, _db1);
    if (!vol) _db1.copy(o.p);
    _db2.copy(o.h);
    if (vol) _db2.crossVectors(this.N.c, _db1);
    _db2.addScaledVector(_db1, -_db1.dot(_db2)).normalize();
    Dessin.repereEn(
      _db1,
      _db2,
      vol ? Planete.rayonDuSol(_db1) + 0.02 + 0.8 * vol : s,
      TAILLES.pelican,
      vol ? -0.05 : 0.02 * Math.sin(now * 1.4 + o.i),
      vol ? 0.25 : 0
    );
    _dbM.copy(_zM);
    Dessin.ajouter(dbPelican, _dbM);
    Dessin.ajouter(
      dbCou,
      Dessin.attacher(
        _dbN,
        _dbM,
        0,
        0.012,
        0.021,
        (vol ? -0.35 : 0) + 1.15 * plonge,
        plonge ? 0 : 0.35 * Math.sin(Dessin.parPaliers(now * 0.3 + o.i) * 2)
      )
    );
    const bat = Math.sin(now * 5 + o.i) * (Math.sin(now * 0.7 + o.i * 2) > -0.2 ? 0.55 : 0.05);
    for (const k of [1, -1])
      Dessin.ajouter(
        dbAile[k > 0 ? 0 : 1],
        vol > 0.01
          ? Dessin.attacher(_dbN, _dbM, k * 0.012, 0.011, 0, 0, 0, k * bat)
          : Dessin.attacher(_dbN, _dbM, k * 0.0165, 0.01, 0.012, 0, k * 1.35, -k * 0.95)
      );
  }

  encombrer(O, vc, cv) {
    if (this.M) for (const o of this.M) if (o.p.dot(vc) > cv) O.push({ p: o.p, r: 0.008, k: 'c', o });
  }

  raconter(L) {
    if (!this.pret || !Regard.estAutour(bushAustralien.c, 0.4)) return;
    const f = DeuxSaisonsDuBush.mimosa(0.12),
      e = DeuxSaisonsDuBush.ete();
    for (const o of this.M)
      L.push({
        k: 'lieu',
        p: o.p,
        o,
        t: f > 0.4 ? 'Le mimosa fleurit en plein hiver. Il n’a prévenu personne' : 'Un mimosa. Il garde son or pour la fin de l’hiver'
      });
    if (e > 0.5 && this.R.length)
      L.push({
        k: 'lieu',
        p: this.R[0].E.p,
        o: this.R[0].E,
        t: 'L’écorce pend en rubans. Sur le tronc, une cigale a laissé sa vieille peau'
      });
    if (this.N) {
      L.push({
        k: 'lieu',
        p: this.N.c,
        o: this.N,
        t: this.e > 0.4 ? 'L’eau est revenue sur le sable. Elle ne restera pas' : 'Un lit de sable, qui se souvient d’avoir été une rivière'
      });
      if (this.k > 0.9)
        for (const o of this.P)
          L.push({ k: 'lieu', p: o.p, o, t: 'Le pélican. Personne ne sait qui lui a dit qu’il y avait de l’eau ici' });
    }
  }
}
const deuxSaisonsDuBush = new DeuxSaisonsDuBush();
const DSBN = SUR_TELEPHONE ? { mimosas: 5, boules: 22 } : { mimosas: 8, boules: 34 };
/* les bosses du feuillage, vues du cœur */
const DSBF = [
  [0, 0.01, 0, 0.06],
  [0.043, -0.007, 0.012, 0.045],
  [-0.04, -0.01, -0.01, 0.043],
  [0.005, -0.005, 0.044, 0.036]
];
const _db1 = new V3(),
  _db2 = new V3(),
  _dbM = new THREE.Matrix4(),
  _dbN = new THREE.Matrix4();
const dbMimosa = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.07, 0.004), 0.0075, 0.005, '#7a6a58'),
      Forme.branche(Forme.point(0.012, 0.07, 0.004), Forme.point(-0.018, 0.13, 0.01), 0.005, 0.0025, '#85745f'),
      Forme.branche(Forme.point(0.01, 0.06, 0.004), Forme.point(0.04, 0.12, -0.01), 0.004, 0.002, '#85745f'),
      [new THREE.IcosahedronGeometry(0.06, 2), '#8fae8e', Forme.place(0, 0.135, 0, 1, 0.85, 1)],
      [new THREE.IcosahedronGeometry(0.045, 1), '#a0bd9a', Forme.place(0.043, 0.118, 0.012, 1, 0.85, 1)],
      [new THREE.IcosahedronGeometry(0.043, 1), '#86a688', Forme.place(-0.04, 0.115, -0.01, 1, 0.85, 1)],
      [new THREE.IcosahedronGeometry(0.036, 1), '#a9c6a2', Forme.place(0.005, 0.12, 0.044, 1, 0.85, 1)]
    ]),
    DSBN.mimosas,
    0.006
  ),
  dbBoule = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 0, 1],
        [0.009, 0.004, 0.003, 0.8],
        [-0.007, 0.005, -0.005, 0.85],
        [0.001, -0.007, 0.007, 0.75]
      ].map(([x, y, z, s], i) => [Forme.sphere(0.0062 * s, 6, 5), i % 2 ? '#ffd21f' : '#ffe04a', Forme.place(x, y, z)])
    ),
    DSBN.mimosas * DSBN.boules
  ),
  dbRuban = Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.0085, 0.05, 0.0016), '#b8764e', Forme.place(0, -0.025, 0)],
      [Forme.boite(0.007, 0.05, 0.0016), '#d09468', Forme.place(0.001, -0.072, 0.004, 1, 1, 1, -0.16)],
      [Forme.boite(0.0045, 0.03, 0.0016), '#c08058', Forme.place(0.0005, -0.108, 0.013, 1, 1, 1, -0.4, 0, 0.12)]
    ]),
    32
  ),
  dbCigale = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0036, 8, 6), '#d8a860', Forme.place(0, 0.002, -0.0004, 0.85, 0.72, 1.6)],
      ...[-0.0028, -0.0044].map((z, i) => [Forme.sphere(0.0029 - i * 0.0007, 7, 4), '#b07f3e', Forme.place(0, 0.002, z, 0.95, 0.84, 0.14)]),
      [Forme.sphere(0.003, 8, 5), '#c8944c', Forme.place(0, 0.0024, 0.0055, 1.15, 0.8, 0.8)],
      [Forme.sphere(0.0033, 6, 5), '#6a4420', Forme.place(0, 0.0027, 0.0018, 0.14, 0.82, 1.1)],
      ...[1, -1].map(k => [Forme.sphere(0.001, 5, 4), '#f0cf96', Forme.place(k * 0.003, 0.003, 0.0068)]),
      ...Modelage.pattes(3, {
        z0: 0.005,
        dz: 0.0026,
        x: 0.0018,
        y: 0.001,
        X: 0.0058,
        h: 0.0026,
        e: 0.4,
        sol: -0.001,
        r: 0.0005,
        c: '#c08a48'
      })
    ]),
    12
  ),
  dbPelican = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0165, 11, 8), '#fbf8f2', Forme.place(0, 0.006, 0, 0.95, 0.85, 1.55)],
      [Forme.sphere(0.011, 9, 6), '#2e2c30', Forme.place(0, 0.013, -0.0125, 1.05, 0.45, 1.25)],
      [Forme.boite(0.011, 0.003, 0.0105), '#2e2c30', Forme.place(0, 0.0105, -0.027, 1, 1, 1, 0.2)]
    ]),
    3,
    0.003
  ),
  dbCou = Forme.enNombre(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, -0.005, -0.006), 0.007, '#fbf8f2'],
          [new V3(0, 0.006, 0.003), 0.0048, '#fbf8f2'],
          [new V3(0, 0.018, -0.0015), 0.0039, '#fbf6ec'],
          [new V3(0, 0.028, 0.001), 0.0042, '#fbf6ec']
        ],
        8,
        4
      ),
      [Forme.sphere(0.0062, 9, 7), '#fbf8f2', Forme.place(0, 0.03, 0.0035, 0.9, 0.92, 1.15)],
      [Forme.boite(0.0052, 0.0016, 0.037), '#f2b8a8', Forme.place(0, 0.0275, 0.0265, 1, 1, 1, 0.32)],
      [Forme.sphere(0.0062, 8, 6), '#f6c6ac', Forme.place(0, 0.0215, 0.0225, 0.5, 0.75, 2.5, 0.34)],
      [Forme.cone(0.0014, 0.004, 4), '#d88a78', Forme.place(0, 0.0205, 0.0445, 1, 1, 1, 2.6)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.002, 6, 4), '#f0c84a', Forme.place(k * 0.0047, 0.0315, 0.0062, 0.45, 1, 1)],
        [Forme.sphere(0.0012, 5, 4), '#1a1614', Forme.place(k * 0.0054, 0.0316, 0.0066)]
      ])
    ]),
    3
  ),
  dbAile = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.0125, 8, 4), '#fbf8f2', Forme.place(k * 0.011, 0, 0.001, 1.15, 0.13, 0.75)],
        [Forme.sphere(0.0125, 8, 4), '#3a383c', Forme.place(k * 0.025, 0, -0.002, 1.15, 0.12, 0.7, 0, k * 0.12)],
        [Forme.sphere(0.0105, 8, 4), '#262428', Forme.place(k * 0.039, 0, -0.0055, 1.2, 0.11, 0.55, 0, k * 0.35)]
      ]),
      3
    )
  );
const dbTous = [dbMimosa, dbBoule, dbRuban, dbCigale, dbPelican, dbCou, ...dbAile];
Z2M.push(dbBoule, dbRuban, dbCigale, dbCou, ...dbAile);
deuxSaisonsDuBush.brancher();
