/* ================= v406 : les fils de la Vierge =================
   À l'automne, un matin sans vent, le pré entier est couvert de soie. Des milliers de toutes petites araignées sont montées au bout des herbes ; chacune a lâché un fil et attendu.
   La rosée s'y accroche, le soleil bas la fait briller. Puis l'air se réchauffe : les fils s'envolent, une petite araignée au bout de chacun, et vont se poser ailleurs. */
class FilsDeLaVierge extends Systeme {
  on = 1;
  essai = 8;
  L = null;
  st = { matins: 0, envols: 0 };

  constructor() {
    super('FDV');
  }

  recommencer() {
    this.L = null;
    this.essai = 8;
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const H = roncesEtHaies.L;
    if (!H || H.length < 3) return;
    const g = hasardSeme(Math.abs(Math.floor(H[0].p.z * 99991)) + 406);
    this.c = Sphere.decaler(H[1].p, 0.085, 2, new V3());
    this.L = [];
    for (let i = 0; i < 400 && this.L.length < FVN.tiges; i++) {
      const p = Sphere.decaler(this.c, 0.075 * Math.sqrt(g()), g() * TAU, new V3());
      if (!Planete.convientAuxCerfs(p) || Planete.estMouille(p, 0.004) || this.L.some(o => Sphere.distance(o.p, p) < 0.006)) continue;
      const H1 = 0.08 + 0.07 * g();
      this.L.push({ p, h: Sphere.capTire(p, g), H: H1, y: Planete.rayonDuSol(p) + H1, ph: g() * 9, a: g() * TAU });
    }
    /* les fils vont d'une herbe à ses voisines */
    this.F = [];
    this.L.forEach((o, i) => {
      const V = this.L.map((x, j) => [j, Sphere.distance(x.p, o.p)])
        .filter(([j, d]) => j > i && d < 0.03)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3);
      for (const [j] of V) this.F.push({ a: o, b: this.L[j], m: FilsDeLaVierge.tendre(o, this.L[j]), s: g(), n: 1 + Math.floor(3 * g()) });
    });
    this.F.length = Math.min(this.F.length, FVN.fils);
    this.A = Array.from({ length: FVN.araignees }, (_, i) => ({
      i,
      o: this.L[(i * 5) % this.L.length],
      st: 'tige',
      t: 2 + 9 * g(),
      u: 0,
      p: new V3(),
      y: 0,
      ph: g() * 9,
      l: 0
    }));
  }

  /* un fil entre deux bouts d'herbe : la matrice d'un segment de longueur 1 */
  static tendre(a, b) {
    const A = a.p.clone().multiplyScalar(a.y),
      B = b.p.clone().multiplyScalar(b.y),
      z = B.clone().sub(A),
      l = z.length(),
      y = a.p.clone();
    z.normalize();
    const x = new V3().crossVectors(y, z).normalize();
    y.crossVectors(z, x);
    return new THREE.Matrix4().makeBasis(x, y, z.multiplyScalar(l)).setPosition(A);
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.L) {
      if (!this.monTour(dt)) return;
      this.essai = 9;
      return this.peupler();
    }
    const s = ArbreParArbre.saison(),
      el = Horloge.soleil(this.c),
      matin = el < 0.62 && !(this.el > el + 1e-6),
      calme = leVent < 1.1 && !Planete.pleut(this.c) && !Planete.estEnneige(this.c),
      ok = s > 1.95 && s < 2.85 && calme && matin && el > -0.35;
    this.el = el;
    if (ok && !this.ok) this.st.matins++;
    this.ok = ok;
    this.k = clamp((this.k || 0) + (ok ? dt * 0.12 : -dt * 0.1), 0, 1);
    this.chaud = el > 0.3;
    if (!this.k || !Regard.estAutour(this.c, 0.35)) return;
    for (const a of this.A) this.araignee(a, dt);
  }

  araignee(a, dt) {
    a.t -= dt;
    if (a.st === 'tige') {
      a.p.copy(a.o.p);
      a.y = a.o.y + 0.001;
      a.l = this.k > 0.6 ? Math.min(1, a.l + dt * 0.13) : Math.max(0, a.l - dt * 0.3);
      if (a.t <= 0 && a.l >= 1 && this.chaud) {
        a.st = 'air';
        a.t = rnd(9, 15);
        this.st.envols++;
      }
      return;
    }
    /* le vent la prend */
    a.p.addScaledVector(orages.vitesse(a.p, _fvA) || _fvA, dt * (0.004 + 0.012 * leVent)).normalize();
    a.y += dt * (0.02 + 0.008 * Math.sin(a.t * 1.3));
    if (a.t <= 0) {
      a.st = 'tige';
      a.o = this.L[Math.floor(Math.random() * this.L.length)];
      a.l = 0;
      a.t = rnd(3, 12);
    }
  }

  dessiner(rdt, now) {
    for (const m of fvTous) m.count = 0;
    if (!this.L || !(this.k > 0.02) || relief.play || positionDeVue.d > 17 || !Regard.estAutour(this.c, 0.4)) return;
    const s = ArbreParArbre.saison(),
      ro = this.k * adoucirEntre(0.62, 0.3, this.el);
    for (const o of this.L) {
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.003, 1);
      _zM.scale(_fvA.set(1, o.H / 0.05, 1));
      Dessin.ajouter(fvTige, _zM);
    }
    this.F.forEach((f, i) => {
      const k = clamp(this.k * 1.6 - f.s * 0.6, 0, 1);
      if (k < 0.05) return;
      _fvM.copy(f.m).scale(_fvA.set(1, 1, k));
      Dessin.ajouter(fvFil, _fvM);
      if (ro > 0.1)
        for (let j = 0; j < f.n; j++) {
          const u = (j + 0.5 + 0.2 * Math.sin(i * 7 + j)) / f.n;
          if (u > k) continue;
          _fvA.set(0, -0.012 * Math.sin(u * Math.PI), u).applyMatrix4(f.m);
          /* chaque goutte attrape le soleil à son tour */
          const e = 0.55 + 0.75 * Math.pow(Math.max(0, Math.sin(now * 0.9 + i * 1.7 + j * 2.3)), 8);
          _fvM.makeScale(ro * e, ro * e, ro * e).setPosition(_fvA);
          Dessin.ajouter(fvGoutte, _fvM);
        }
    });
    if (s > 0)
      for (const a of this.A) {
        const air = a.st === 'air',
          k = this.k * (air ? Math.min(1, a.t) : 1);
        Dessin.repereEn(a.p, a.o.h, a.y, 2.6 * k, air ? 0 : -0.7);
        _fvM.copy(_zM);
        Dessin.ajouter(fvBete, _fvM);
        if (a.l > 0.05) {
          orages.vitesse(a.p, _fvB);
          Dessin.repereEn(
            a.p,
            _fvB.lengthSq() > 1e-9 ? _fvB : a.o.h,
            a.y,
            1,
            air ? -1.25 + 0.15 * Math.sin(now + a.ph) : -0.7 + 0.12 * Math.sin(now * 1.4 + a.ph)
          );
          _zM.scale(_fvA.set(k, 1, 0.11 * a.l));
          Dessin.ajouter(fvFil, _zM);
        }
      }
  }

  raconter(L) {
    if (!this.L || !(this.k > 0.4) || positionDeVue.d > 17 || !Regard.estAutour(this.c, 0.2)) return;
    L.push({
      k: 'lieu',
      p: this.c,
      o: this,
      t: this.chaud
        ? 'L’air s’est réchauffé. Les petites araignées partent au bout de leur fil'
        : 'Les fils de la Vierge. Cette nuit, tout le pré a été tissé'
    });
  }
}
const filsDeLaVierge = new FilsDeLaVierge();
const FVN = SUR_TELEPHONE ? { tiges: 46, fils: 80, araignees: 7 } : { tiges: 80, fils: 170, araignees: 12 };
const _fvA = new V3(),
  _fvB = new V3(),
  _fvM = new THREE.Matrix4();
const fvBlanc = (o, c = '#ffffff') => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
/* un fil qui pend un peu, de z = 0 à z = 1 */
const fvFil = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => {
        const bout = u => Forme.point(0, -0.012 * Math.sin(u * Math.PI), u);
        return Forme.branche(bout(i / 6), bout((i + 1) / 6), 0.0005, 0.0005, '#ffffff');
      })
    ),
    FVN.fils + FVN.araignees,
    fvBlanc(0.72)
  ),
  fvGoutte = Forme.enNombre(new THREE.SphereGeometry(0.0024, 6, 5), FVN.fils * 3, fvBlanc(0.92, '#f4fbff')),
  fvTige = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.05, 0), 0.0017, 0.0006, '#b8a25a'),
      Forme.branche(Forme.point(0.002, 0, 0), Forme.point(0.011, 0.034, 0.003), 0.0018, 0.0004, '#a89a56'),
      Forme.branche(Forme.point(-0.002, 0, 0), Forme.point(-0.009, 0.038, -0.005), 0.0018, 0.0004, '#c0aa62')
    ]),
    FVN.tiges
  ),
  fvBete = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.001, 7, 5), '#4a3a2c', Forme.place(0, 0.0005, -0.0008, 1, 0.9, 1.25)],
      [Forme.sphere(0.0006, 6, 4), '#6a523c', Forme.place(0, 0.0004, 0.0007)],
      ...[1, -1].flatMap(k =>
        [-0.9, -0.3, 0.3, 0.9].map(a =>
          Forme.branche(
            Forme.point(0, 0.0004, 0.0004),
            Forme.point(k * 0.0021 * Math.cos(a), -0.0003, 0.0004 + 0.0021 * Math.sin(a)),
            0.00016,
            0.0001,
            '#4a3a2c'
          )
        )
      )
    ]),
    FVN.araignees
  );
const fvTous = [fvFil, fvGoutte, fvTige, fvBete];
Z2M.push(...fvTous);
filsDeLaVierge.brancher();
