/* ================= v396 : de la neige aux alpages =================
   Sur la montagne, le printemps se monte à pied. Il commence en bas, et gagne quelques mètres chaque jour ; là où la neige recule, les crocus percent avant même qu'elle soit partie, puis les soldanelles, puis toute la prairie.
   Un petit lac se défait de sa glace. Au bord, un lièvre a encore un peu de blanc aux oreilles. À l'automne tout redescend. */
class DeLaNeigeAuxAlpages extends Systeme {
  static TEINTES = { bord: '#a9d3cc', clair: '#58a6b8', fond: '#2c6f96', vase: '#8a8474', sec: '#a8a08c' };
  L = null;
  N = null;
  essai = 4;
  st = { bonds: 0, printemps: 0 };

  constructor() {
    super('NAL');
  }

  recommencer() {
    if (this.N) this.N.retirer();
    this.N = this.L = this.X = null;
    this.essai = 4;
    this.k = 0;
  }

  /* le jour où la neige lâche, selon l'altitude : le bas d'abord */
  static fonte(h) {
    return 0.3 + 0.95 * clamp((h - 0.05) / 0.17, 0, 1);
  }

  /* une plaque posée à plat sur la pente */
  static plaque(p, s) {
    const a = Sphere.capTire(p, () => 0.3),
      b = new V3().crossVectors(p, a),
      e = 0.004,
      sol = (u, k) => {
        const q = p
          .clone()
          .addScaledVector(u, k * e)
          .normalize();
        return q.multiplyScalar(Planete.rayonDuSol(q));
      },
      x = sol(a, 1).sub(sol(a, -1)).normalize(),
      z = sol(b, 1).sub(sol(b, -1)).normalize(),
      y = new V3().crossVectors(z, x).normalize();
    if (y.dot(p) < 0) y.negate();
    z.crossVectors(x, y);
    return new THREE.Matrix4()
      .makeBasis(x, y, z)
      .scale(new V3(s, 1, s))
      .setPosition(p.clone().multiplyScalar(Planete.rayonDuSol(p)).addScaledVector(y, 0.001));
  }

  peupler() {
    const t = hauteMontagne.m.top,
      g = hasardSeme(Math.abs(Math.floor(t.x * 99991)) + 396),
      ok = q => Planete.altitude(q) > 0.05 && Planete.altitude(q) < 0.235 && !Planete.estMouille(q, 0.012);
    this.t = t;
    this.L = [];
    for (let i = 0; i < 900 && this.L.length < NAN.taches; i++) {
      const p = Sphere.decaler(t, 0.05 + 0.3 * Math.sqrt(g()), g() * TAU, new V3());
      if (
        !ok(p) ||
        Planete.pente(p) > 1.15 ||
        this.L.some(o => Sphere.distance(o.p, p) < 0.024) ||
        arbres.some(a => !a.dead && Sphere.distance(a.p, p) < 0.012)
      )
        continue;
      const h = Planete.altitude(p),
        r = 0.011 + 0.009 * g();
      this.L.push({
        p,
        h: Sphere.capTire(p, g),
        r,
        d: DeLaNeigeAuxAlpages.fonte(h) + 0.1 * (g() - 0.5),
        m: Array.from({ length: 6 }, (_, j) => ({
          d: j * 0.09,
          M: DeLaNeigeAuxAlpages.plaque(Sphere.decaler(p, j ? r * 0.75 : 0, j * 1.26 + i, new V3()), r * (0.55 + 0.35 * g()) * 80)
        })),
        c: Array.from({ length: NAN.fleurs }, (_, j) => ({
          p: Sphere.decaler(p, r * (0.35 + 0.95 * Math.sqrt((j + 0.5) / NAN.fleurs)), j * 2.4 + i, new V3()),
          s: 0.8 + 0.5 * g(),
          k: j % 3,
          c: g(),
          a: g() * TAU
        }))
      });
    }
    const c = NappeDeSaison.creux(t, 0.34, 0.017, q => ok(q) && Planete.pente(q) < 0.9, g, 500);
    if (c) this.N = new NappeDeSaison(c, 0.031, DeLaNeigeAuxAlpages.TEINTES);
    const d = this.L.length ? this.L[Math.floor(this.L.length / 2)].p : null;
    if (d) this.X = { p: c ? Sphere.decaler(c, 0.04, 1, new V3()) : d.clone(), h: Sphere.capTire(t, g), t: 3, u: 0, st: 'assis', b: null };
  }

  vivre(dt) {
    if (relief.play || !hauteMontagne.on || !hauteMontagne.m) return;
    if (!this.L) {
      if (!this.monTour(dt)) return;
      return this.peupler();
    }
    this.s = ArbreParArbre.saison();
    if (this.s < 0.2) this.k = 0;
    else if (!this.k && this.s < 1) {
      this.k = 1;
      this.st.printemps++;
    }
    const X = this.X;
    if (!X || !Regard.estAutour(X.p, 0.3)) return;
    X.t -= dt;
    if (X.st === 'bond') {
      X.u += dt / 0.42;
      _na1.copy(X.a).lerp(X.b, Math.min(1, X.u)).normalize();
      X.p.copy(_na1);
      if (X.u >= 1) {
        X.st = X.n-- > 0 ? 'go' : 'assis';
        X.t = X.st === 'go' ? 0.05 : rnd(4, 10);
        this.st.bonds++;
      }
    } else if (X.t <= 0) {
      if (X.st === 'assis') {
        X.n = 2 + Math.floor(Math.random() * 4);
        X.cap = rnd(0, TAU);
      }
      let q = null;
      for (let i = 0; i < 10 && !q; i++) {
        const z = Sphere.decaler(X.p, 0.0135, X.cap + rnd(-0.4, 0.4) + i * 0.6, new V3()),
          h = Planete.altitude(z);
        if (
          h > 0.05 &&
          h < 0.23 &&
          Planete.pente(z) < 1.2 &&
          !Planete.estMouille(z, 0.006) &&
          !(this.N && this.N.profondeur(z) > 0.003) &&
          Sphere.distance(z, this.t) < 0.36
        )
          q = z;
      }
      if (!q) {
        X.t = 2;
        X.st = 'assis';
        return;
      }
      X.a = X.p.clone();
      X.b = q;
      X.u = 0;
      X.st = 'bond';
      X.h.copy(q).addScaledVector(X.p, -X.p.dot(q)).normalize();
    }
  }

  dessiner(rdt, now) {
    for (const m of naTous) m.count = 0;
    if (!this.L) return;
    if (relief.play || !Regard.estAutour(this.t, 0.75)) {
      if (this.N) this.N.m.visible = false;
      return;
    }
    const A = Sphere.adoucir,
      s = this.s || 0;
    if (this.N) {
      const d = DeLaNeigeAuxAlpages.fonte(Planete.altitude(this.N.c)),
        gel = Math.max(1 - A(d - 0.15, d + 0.2, s), A(2.7, 3.1, s));
      this.N.regler(0.005 + 0.012 * A(d - 0.1, d + 0.25, s) * (1 - 0.35 * A(1.5, 2.5, s)), gel, 0.6);
    }
    if (Dessin.auLoin(20)) return;
    const pres = Dessin.presence(17.5),
      tout = Dessin.fondu;
    for (const o of this.L) {
      Dessin.fondu = tout;
      if (o.p.dot(contemplation.vc) < 0.86 || Regard.estCache(o.p)) continue;
      /* la plaque de neige qui reste, et ce qui la perce */
      const n = A(-0.35, 0, s - o.d + 0.3) * (1 - A(o.d - 0.05, o.d + 0.3, s));
      if (n > 0.04) {
        for (const m of o.m) {
          const e = Math.min(1, n * 1.25 - m.d);
          if (e > 0.05) Dessin.ajouter(naNeige, _naM.copy(m.M).scale(_na1.set(e, 0.35 + 0.65 * e, e)));
        }
      }
      if (!pres) continue;
      Dessin.fondu = pres;
      const cr = A(o.d - 0.12, o.d + 0.1, s) * (1 - A(o.d + 0.32, o.d + 0.55, s)),
        al = A(o.d + 0.35, o.d + 0.7, s) * (1 - A(2.1, 2.55, s));
      if (cr < 0.04 && al < 0.04) continue;
      for (const f of o.c) {
        const v = leVent * 0.08 * Math.sin(now * 2 + f.a * 3);
        if (cr > 0.04 && f.k !== 2) {
          Dessin.repereEn(f.p, Dessin.tourDeFace(f.p, o.h), Planete.rayonDuSol(f.p) + 0.0005, f.s * cr * 2.7, v, 0, f.a);
          Dessin.ajouter(naCrocus, _zM, _naC.set(f.c < 0.3 ? '#fbf8ff' : f.c < 0.7 ? '#b9a0f0' : '#8f6fdc'));
        } else if (cr > 0.04) {
          Dessin.repereEn(f.p, Dessin.tourDeFace(f.p, o.h), Planete.rayonDuSol(f.p), f.s * cr * 2.5, v, v, f.a);
          Dessin.ajouter(naSoldanelle, _zM);
        }
        if (al > 0.04) {
          Dessin.repereEn(f.p, Dessin.tourDeFace(f.p, o.h), Planete.rayonDuSol(f.p), f.s * 2.3 * (0.4 + 0.6 * al), v * 1.4, v, f.a + 1);
          Dessin.ajouter([naTrolle, naCampanule, naTrolle][f.k], _zM);
        }
      }
    }
    if (this.X && this.X.p.dot(contemplation.vc) > 0.9) this.peindreLievre(s, now);
  }

  peindreLievre(s, now) {
    const X = this.X,
      u = X.st === 'bond' ? Math.min(1, X.u) : 0,
      e = X.st === 'bond' ? Math.sin(u * Math.PI) : 0,
      blanc = Math.max(1 - Sphere.adoucir(0.15, 0.95, s), Sphere.adoucir(2.6, 3.1, s)),
      broute = X.st === 'assis' ? Math.max(0, Math.sin(now * 0.5)) : 0;
    _naC.set('#a08058').lerp(_naD.set('#f7f6f2'), blanc);
    Dessin.repereEn(X.p, X.h, Planete.rayonDuSol(X.p) + 0.001 + 0.1 * e, TAILLES.lievreVariable, e ? -0.55 * Math.cos(u * Math.PI) : 0);
    _naM.copy(_zM);
    Dessin.ajouter(naLievre, _naM, _naC);
    Dessin.ajouter(
      naTete,
      Dessin.attacher(
        _naN,
        _naM,
        0,
        0.0185,
        0.0135,
        0.65 * broute - 0.1 * e,
        X.st === 'assis' ? 0.4 * Math.sin(Dessin.parPaliers(now * 0.35) * 2) : 0
      ),
      _naC
    );
    for (const k of [1, -1]) {
      /* les oreilles gardent le blanc le plus longtemps ; le bout est toujours noir */
      Dessin.ajouter(
        naOreille,
        Dessin.attacher(
          _naO,
          _naN,
          k * 0.0028,
          0.007,
          -0.001,
          -0.25 - 0.95 * e + 0.12 * Math.sin(now * 1.7 + k * 2) * (X.st === 'assis' ? 1 : 0),
          0,
          -k * 0.16
        ),
        _naE.copy(_naC).lerp(_naD, 0.35)
      );
      Dessin.ajouter(naCuisse, Dessin.attacher(_naO, _naM, k * 0.0075, 0.0125, -0.0095, e ? 1.5 * (u - 0.35) * -1.2 : 0), _naC);
      Dessin.ajouter(naBras, Dessin.attacher(_naO, _naM, k * 0.005, 0.0125, 0.0095, e ? 1.4 * (0.5 - u) * -1.4 : 0), _naC);
    }
  }

  raconter(L) {
    if (!this.L || !Regard.estAutour(this.t, 0.5)) return;
    const s = this.s || 0;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.97) continue;
      const u = s - o.d;
      if (u > -0.1 && u < 0.45) L.push({ k: 'lieu', p: o.p, o, t: 'Les crocus n’ont pas attendu que la neige s’en aille' });
      else if (u > 0.5 && s < 2.3) L.push({ k: 'lieu', p: o.p, o, t: 'Trolles et campanules : l’alpage est monté jusqu’ici' });
    }
    if (this.N)
      L.push({
        k: 'lieu',
        p: this.N.c,
        o: this.N,
        t: this.N.gel > 0.5 ? 'Le petit lac d’en haut dort encore sous sa glace' : 'Un petit lac, si clair que la montagne s’y regarde'
      });
    if (this.X)
      L.push({
        k: 'lieu',
        p: this.X.p,
        o: this.X,
        t:
          s < 1 && s > 0.3
            ? 'Un lièvre variable, à moitié en hiver, à moitié en été'
            : 'Un lièvre variable. Blanc sur la neige, brun sur l’herbe'
      });
  }
}
const deLaNeigeAuxAlpages = new DeLaNeigeAuxAlpages();
const NAN = SUR_TELEPHONE ? { taches: 14, fleurs: 9 } : { taches: 28, fleurs: 14 };
const _na1 = new V3(),
  _naM = new THREE.Matrix4(),
  _naN = new THREE.Matrix4(),
  _naO = new THREE.Matrix4(),
  _naC = new THREE.Color(),
  _naD = new THREE.Color(),
  _naE = new THREE.Color();
const naNeige = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.125, 13, 6), '#ffffff', Forme.place(0, 0, 0, 1, 0.05, 1)],
      [Forme.sphere(0.075, 10, 5), '#ffffff', Forme.place(0.085, 0, 0.05, 1, 0.07, 0.8)],
      [Forme.sphere(0.065, 10, 5), '#eef5fb', Forme.place(-0.08, 0, -0.06, 1, 0.07, 1)]
    ]),
    NAN.taches * 6
  ),
  naCrocus = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0006, 0.0008, 0.009, 4), '#e8e0f4', Forme.place(0, 0.0045, 0)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0036, 6, 4),
        i % 2 ? '#ffffff' : '#ece4ff',
        Forme.place(Math.cos(i * 1.047) * 0.0021, 0.0125, Math.sin(i * 1.047) * 0.0021, 0.42, 1.35, 0.75, 0, -i * 1.047, -0.28)
      ]),
      [Forme.cone(0.0008, 0.0065, 4), '#ff9a2a', Forme.place(0, 0.0145, 0)],
      ...[0.5, 2.6, 4.7].map(a => [
        Forme.cone(0.0006, 0.011, 3),
        '#5f9a58',
        Forme.place(Math.cos(a) * 0.003, 0.005, Math.sin(a) * 0.003, 1, 1, 1, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4)
      ])
    ]),
    NAN.taches * NAN.fleurs
  ),
  naSoldanelle = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.001, 0.014, 0.001), 0.0006, 0.0005, '#8a5a5a'),
      [Modelage.clochette(0.0044, 0.0068, 6), '#9a86dc', Forme.place(0.0035, 0.0125, 0.0015, 1, 1, 1, 0, 0, -0.5)],
      [Forme.sphere(0.0014, 6, 4), '#7a4f5a', Forme.place(0.0022, 0.0154, 0.001, 1, 1, 1, 0, 0, -0.5)],
      [Forme.sphere(0.0036, 7, 3), '#4f8a4c', Forme.place(-0.003, 0.0012, 0.001, 1, 0.22, 1)],
      [Forme.sphere(0.0032, 7, 3), '#5c9a56', Forme.place(0.003, 0.001, -0.002, 1, 0.22, 1)]
    ]),
    NAN.taches * NAN.fleurs
  ),
  naTrolle = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.001, 0.021, 0), 0.0008, 0.0006, '#5a9a48'),
      [Forme.sphere(0.0048, 8, 6), '#ffdc3a', Forme.place(0.001, 0.0245, 0, 1, 0.92, 1)],
      [Forme.sphere(0.003, 6, 4), '#fff08a', Forme.place(0.001, 0.0274, 0, 1, 0.6, 1)],
      ...[0, 2.1, 4.2].map(a => [
        Forme.sphere(0.005, 6, 3),
        '#5fa650',
        Forme.place(Math.cos(a) * 0.0045, 0.005, Math.sin(a) * 0.0045, 1.2, 0.2, 0.6, 0, -a, 0.6)
      ])
    ]),
    NAN.taches * NAN.fleurs
  ),
  naCampanule = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(-0.001, 0.018, 0.001), 0.0007, 0.0005, '#6aa256'),
      ...[
        [0.0028, 0.0165, 0.001],
        [-0.0042, 0.0148, 0.0012],
        [0, 0.0128, -0.0038]
      ].map(([x, y, z], i) => [
        Modelage.clochette(0.0036, 0.0068),
        i % 2 ? '#6f86e8' : '#8a9df2',
        Forme.place(x, y, z, 1, 1, 1, z * 60, 0, -x * 70)
      ])
    ]),
    NAN.taches * NAN.fleurs
  ),
  naLievre = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0105, 10, 8), '#ffffff', Forme.place(0, 0.0135, -0.004, 0.88, 0.95, 1.3, -0.15)],
      [Forme.sphere(0.0078, 9, 7), '#ffffff', Forme.place(0, 0.015, 0.0075, 0.88, 1, 1.05)],
      [Forme.sphere(0.0036, 7, 5), '#ffffff', Forme.place(0, 0.0165, -0.0175)]
    ]),
    1,
    0.002
  ),
  naTete = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0063, 9, 7), '#ffffff', Forme.place(0, 0.0025, 0.002, 0.82, 0.92, 1.15)],
      [Forme.sphere(0.0036, 7, 5), '#fbf4ea', Forme.place(0, 0.0004, 0.0078, 0.95, 0.8, 0.85)],
      [Forme.sphere(0.0009, 5, 4), '#5a3a34', Forme.place(0, 0.0014, 0.0108)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0016, 7, 5), '#2a1c14', Forme.place(k * 0.0044, 0.0042, 0.0042, 0.6, 1, 1)],
        [Forme.sphere(0.0004, 4, 3), '#ffffff', Forme.place(k * 0.0052, 0.0049, 0.0049)]
      ])
    ]),
    1
  ),
  naOreille = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0042, 7, 6), '#ffffff', Forme.place(0, 0.0078, 0, 0.55, 1.95, 0.32)],
      [Forme.sphere(0.0031, 6, 5), '#f0c8bc', Forme.place(0, 0.0072, 0.0007, 0.5, 1.8, 0.28)],
      [Forme.sphere(0.0019, 6, 4), '#1c1816', Forme.place(0, 0.015, 0, 0.7, 1, 0.55)]
    ]),
    2
  ),
  naCuisse = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0066, 8, 6), '#ffffff', Forme.place(0, -0.0015, 0.001, 0.6, 1.05, 1.15)],
      [Forme.sphere(0.0036, 7, 5), '#ffffff', Forme.place(0, -0.0105, 0.0055, 0.75, 0.55, 2.3)]
    ]),
    2
  ),
  naBras = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0024, 0.0018, 0.0115, 6), '#ffffff', Forme.place(0, -0.0052, 0)],
      [Forme.sphere(0.0022, 6, 4), '#ffffff', Forme.place(0, -0.0112, 0.0012, 0.9, 0.6, 1.4)]
    ]),
    2
  );
const naTous = [naNeige, naCrocus, naSoldanelle, naTrolle, naCampanule, naLievre, naTete, naOreille, naCuisse, naBras];
Z2M.push(...naTous.filter(m => m !== naLievre));
deLaNeigeAuxAlpages.brancher();
