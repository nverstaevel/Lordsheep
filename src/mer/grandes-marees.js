/* ================= v395 : les grandes marées d'équinoxe =================
   Deux fois par an, quand le jour et la nuit se valent, la mer s'en va plus loin que d'habitude. Elle découvre alors ce qu'elle garde le reste de l'année : une forêt d'avant, noyée depuis des milliers d'années, des souches noires encore debout.
   Et quand elle revient, elle revient d'un coup : une vague entre par l'embouchure et remonte la rivière à l'envers. C'est le mascaret. Les sternes le suivent, il leur pousse les poissons. */
class GrandesMarees extends Systeme {
  L = null;
  essai = 4;
  st = { mascarets: 0, sorties: 0 };

  constructor() {
    super('GMA');
  }

  recommencer() {
    this.L = null;
    this.essai = 4;
    this.W = null;
    this.T0 = undefined;
  }

  /* autour du premier jour du printemps et du premier jour de l'automne */
  static equinoxe() {
    const s = ecosysteme.si + ecosysteme.f,
      d = Math.min(Math.abs(s - 2), Math.min(s, 4 - s));
    return 1 - adoucirEntre(0.22, 0.5, d);
  }

  preparer() {
    if (!ruisseaux.R.length) return;
    this.L = [];
    const g = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 395);
    for (let i = 0; i < 9000 && this.L.length < GMN.souches; i++) {
      const y = g() * 1.5 - 0.75,
        r = Math.sqrt(1 - y * y),
        a = g() * TAU,
        q = _gm1.set(Math.cos(a) * r, y, Math.sin(a) * r),
        h = Planete.altitude(q);
      if (h > -0.0056 || h < -0.0074) continue;
      /* trois ou quatre voisines : c'était une forêt */
      for (let k = 0; k < 7 && this.L.length < GMN.souches; k++) {
        const p = Sphere.decaler(q, k ? 0.012 + 0.03 * g() : 0, g() * TAU, new V3()),
          z = Planete.altitude(p);
        if (z < -0.0082 || z > -0.0053 || this.L.some(o => Sphere.distance(o.p, p) < 0.009)) continue;
        this.L.push({ p, h: Sphere.capTire(p, g), y: R * (1 + z), s: 0.7 + 0.7 * g(), k: g() < 0.3 ? 1 : 0 });
      }
    }
    this.R = ruisseaux.R.filter(r => r.sea && r.P.length > 16)
      .sort((a, b) => b.area - a.area)
      .slice(0, 4);
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.L) {
      if (!this.monTour(dt)) return;
      this.essai = 5;
      return this.preparer();
    }
    const T = littoral.T,
      e = GrandesMarees.equinoxe();
    if (this.T0 !== undefined && this.T0 < 0.22 && T >= 0.22 && e > 0.5 && !ruisseaux.ice) this.lancer();
    if (T < 0.03 && this.T0 >= 0.03 && e > 0.5) this.st.sorties++;
    this.T0 = T;
    const W = this.W;
    if (!W) return;
    W.s += dt * 0.62;
    W.k = Math.min(1, W.s / 1.5) * (1 - adoucirEntre(W.n * 0.55, W.n, W.s));
    if (W.s >= W.n) this.W = null;
    else if (W.k > 0.3 && Regard.estPres(this.point(W.s, _gm1)) && Math.random() < dt * 9) {
      const o = this.oDe(W.s);
      lancerParticule(
        0,
        _gm2
          .copy(_gm1)
          .addScaledVector(o.n, ((Math.random() - 0.5) * 2 * o.w0) / R)
          .multiplyScalar(Planete.rayonDuSol(_gm1) + 0.03),
        _gm1,
        0.12,
        0.18,
        0.5,
        0.012,
        '#f4fbfd',
        0.9
      );
    }
  }

  lancer() {
    const r = this.R.slice().sort((a, b) => this.bouche(b).dot(contemplation.vc) - this.bouche(a).dot(contemplation.vc))[0];
    if (!r) return;
    let i = r.P.length - 1;
    while (i > 6 && Planete.altitude(r.P[i].p) < -0.002) i--;
    this.W = { r, i, s: 0, n: Math.min(i - 2, 26), k: 0 };
    this.st.mascarets++;
    if (Regard.estAutour(this.bouche(r), 0.3)) Sons.bruit('orplouf', this.bouche(r));
  }

  bouche(r) {
    return r.P[r.P.length - 1].p;
  }

  /* la surface de la rivière en son milieu, plus haute que ses bords */
  static eauAuMilieu(o) {
    const w = (o.w || o.w0) / R,
      h = k =>
        Planete.altitude(
          _gm3
            .copy(o.p)
            .addScaledVector(o.n, k * w)
            .normalize()
        ),
      m = h(0);
    return R * (1 + Math.max(0, m + 0.007, Math.min((h(-1) + h(1)) / 2, m + 0.012))) + 0.012;
  }

  oDe(s) {
    const W = this.W;
    return W.r.P[clamp(W.i - Math.floor(s), 0, W.i)];
  }
  point(s, o) {
    const W = this.W,
      x = clamp(W.i - s, 0, W.i - 0.001),
      i = Math.floor(x);
    return o
      .copy(W.r.P[i].p)
      .lerp(W.r.P[i + 1].p, x - i)
      .normalize();
  }

  dessiner(rdt, now) {
    for (const m of gmTous) m.count = 0;
    if (!this.L || relief.play || Dessin.auLoin(21, distanceDeLaMer())) return;
    const n = littoral.n;
    /* la forêt noyée : elle ne sort que si l'eau est passée dessous */
    if (n < -0.048)
      for (const o of this.L) {
        const sort = R + n - o.y;
        if (sort > 0.03 || o.p.dot(contemplation.vc) < 0.85 || Regard.estCache(o.p)) continue;
        Dessin.repereEn(o.p, o.h, o.y - 0.004, o.s);
        Dessin.ajouter(o.k ? gmTronc : gmSouche, _zM);
      }
    const W = this.W;
    if (!W || W.k < 0.03) return;
    for (let j = 0; j < 4; j++) {
      const s = W.s - j * 0.42;
      if (s < 0) continue;
      this.point(s, _gm1);
      if (_gm1.dot(contemplation.vc) < 0.85) return;
      const o = this.oDe(s),
        w = o.w || o.w0,
        k = W.k * [1, 0.6, 0.42, 0.28][j];
      /* d : la rivière descend ; la vague remonte */
      _gm2.copy(o.d).negate();
      Dessin.repereEn(_gm1, _gm2, GrandesMarees.eauAuMilieu(o), 1);
      _gmM.copy(_zM).scale(_gm3.set(w * 2, 0.075 * k, 0.06 * (0.6 + 0.4 * k)));
      Dessin.ajouter(gmVague, _gmM);
      if (j < 2) {
        for (let i = 0; i < 7; i++) {
          Dessin.attacher(
            _gmN,
            _zM,
            ((i - 3) / 3) * w * 1.05,
            0.086 * k * (1 - 0.055 * (i - 3) ** 2) - 0.0092 * (i - 3) ** 2 + 0.003 * Math.sin(now * 9 + i * 2),
            0.012 + 0.004 * Math.sin(now * 6 + i)
          );
          Dessin.ajouter(gmEcume, _gmN.scale(_gm3.setScalar(k * (1.5 + 0.3 * Math.sin(now * 7 + i * 3)))));
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      this.point(clamp(W.s - 0.6 - i * 0.7 + 0.3 * Math.sin(now * 0.7 + i), 0, W.n), _gm1);
      const pl = Math.max(0, Math.sin(now * 0.9 + i * 1.9) - 0.75) * 4;
      _gm2.copy(this.oDe(W.s).d).negate();
      _gm1.addScaledVector(this.oDe(W.s).n, 0.012 * Math.sin(now * 0.8 + i * 2)).normalize();
      Dessin.repereEn(
        _gm1,
        _gm2,
        Planete.rayonDuSol(_gm1) + 0.24 - 0.2 * pl + 0.02 * Math.sin(now * 2 + i),
        1.15 * Math.min(1, W.k * 2),
        0.9 * pl,
        0.2 * Math.sin(now + i)
      );
      _gmM.copy(_zM);
      Dessin.ajouter(gmSterne, _gmM);
      const b = 0.55 * Math.sin(now * 11 + i * 2) + 0.25;
      for (const c of [1, -1])
        Dessin.ajouter(gmAile[c > 0 ? 0 : 1], Dessin.attacher(_gmN, _gmM, c * 0.004, 0.002, 0.002, 0, 0, c * (pl > 0 ? 0.9 : b)));
    }
  }

  raconter(L) {
    if (!this.L) return;
    if (littoral.n < -0.054)
      for (const o of this.L)
        if (o.p.dot(contemplation.vc) > 0.96 && o.y > R + littoral.n - 0.01)
          L.push({ k: 'lieu', p: o.p, o, t: 'Des souches, sous la mer. Il y avait une forêt ici, avant que l’eau ne monte' });
    if (this.W) {
      const p = this.point(this.W.s, new V3());
      if (p.dot(contemplation.vc) > 0.95) L.push({ k: 'lieu', p, o: this.W, t: 'Le mascaret : la mer remonte la rivière' });
    }
  }
}
const grandesMarees = new GrandesMarees();
const GMN = SUR_TELEPHONE ? { souches: 40 } : { souches: 80 };
const _gm1 = new V3(),
  _gm2 = new V3(),
  _gm3 = new V3(),
  _gmM = new THREE.Matrix4(),
  _gmN = new THREE.Matrix4();
const gmSouche = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0075, 0.0125, 0.034, 8), '#3c2f2a', Forme.place(0, 0.012, 0, 1, 1, 0.9, 0.08)],
      [Forme.cylindre(0.0064, 0.0064, 0.003, 8), '#5a4538', Forme.place(0, 0.0285, 0.0022, 1, 1, 0.9, 0.12)],
      [Forme.cone(0.003, 0.012, 4), '#4a3a32', Forme.place(-0.004, 0.032, 0.001, 1, 1, 0.6)],
      ...[0.3, 1.5, 2.9, 4.1, 5.2].map(a =>
        Forme.branche(
          Forme.point(Math.cos(a) * 0.006, 0.011, Math.sin(a) * 0.006),
          Forme.point(Math.cos(a) * 0.026, 0.001, Math.sin(a) * 0.026),
          0.0045,
          0.0016,
          '#33272a'
        )
      ),
      [Forme.sphere(0.0058, 6, 4), '#4f7a4a', Forme.place(0.008, 0.013, 0.005, 0.7, 1.3, 0.7)],
      [Forme.sphere(0.0045, 6, 4), '#6a8a4a', Forme.place(-0.009, 0.007, 0.006, 0.8, 1.1, 0.7)]
    ]),
    GMN.souches
  ),
  gmTronc = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0055, 0.0085, 0.11, 8), '#3c2f2a', Forme.place(0, 0.0065, 0.02, 1, 1, 1, Math.PI / 2 - 0.03)],
      Forme.branche(Forme.point(0, 0.008, 0.035), Forme.point(0.022, 0.014, 0.055), 0.0032, 0.0012, '#453630'),
      Forme.branche(Forme.point(0, 0.008, 0.01), Forme.point(-0.02, 0.012, 0.026), 0.003, 0.0012, '#453630'),
      [Forme.sphere(0.0075, 7, 4), '#4f7a4a', Forme.place(0, 0.0125, 0.02, 0.8, 0.5, 2)]
    ]),
    GMN.souches
  ),
  gmVague = Forme.enNombre(
    (() => {
      /* un rouleau : pente douce derrière, front raide */
      const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 6, true, 0, Math.PI),
        P = g.attributes.position;
      const pos = [],
        col = [],
        I = g.index.array,
        a = new THREE.Color('#c4f0fa'),
        b = new THREE.Color('#62bdec'),
        c = new THREE.Color();
      for (const i of I) {
        const x = P.getY(i),
          h = P.getX(i) * 2,
          z = P.getZ(i) * 2,
          u = 1 - 0.55 * (2 * x) ** 2;
        pos.push(x, Math.max(0, h) * u - 1.1 * (2 * x) ** 2, z < 0 ? z * 2.1 : z * 0.55 + 0.25 * h * u);
        c.copy(b).lerp(a, Math.max(0, h));
        col.push(c.r, c.g, c.b);
      }
      return mrGeo(pos, col);
    })(),
    4,
    Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide })
  ),
  gmEcume = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0085, 7, 5), '#ffffff', Forme.place(0, 0, 0, 1.3, 0.75, 0.9)],
      [Forme.sphere(0.006, 6, 4), '#eaf6fa', Forme.place(0.008, 0.002, 0.004)]
    ]),
    14
  ),
  gmSterne = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0058, 8, 6), '#f8f8f6', Forme.place(0, 0, 0, 0.85, 0.8, 1.9)],
      [Forme.sphere(0.0046, 8, 6), '#f8f8f6', Forme.place(0, 0.0014, 0.0108)],
      [Forme.sphere(0.0045, 8, 5), '#1c1c20', Forme.place(0, 0.0032, 0.0106, 0.98, 0.72, 1.05)],
      [Forme.cone(0.0013, 0.0095, 5), '#e0422e', Forme.place(0, 0.001, 0.0192, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].map(k => [
        Forme.cone(0.0013, 0.017, 3),
        '#eceae6',
        Forme.place(k * 0.0024, 0, -0.0175, 1, 1, 0.5, -Math.PI / 2, 0, -k * 0.2)
      ])
    ]),
    4
  ),
  gmAile = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.0068, 7, 4), '#c9d0d6', Forme.place(k * 0.0062, 0, 0, 1.2, 0.13, 0.62)],
        [Forme.sphere(0.0068, 7, 4), '#b4bdc6', Forme.place(k * 0.0155, 0, -0.0024, 1.3, 0.12, 0.42, 0, k * 0.35)]
      ]),
      4
    )
  );
const gmTous = [gmSouche, gmTronc, gmVague, gmEcume, gmSterne, ...gmAile];
Z2M.push(...gmTous);
grandesMarees.brancher();
