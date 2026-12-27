/* ================= v409 : les remontées d'eau froide =================
   À certains bords de la mer, au printemps, le vent pousse l'eau du dessus vers le large, et celle du fond monte prendre sa place. Elle est froide, et pleine de ce qui a dormi en bas.
   Alors l'eau verdit d'un coup, les anchois arrivent en nuage, puis des sternes qui tombent du ciel comme des flèches. On le voit de très loin : une tache verte qui tourne sur la mer. */
class RemonteesDEauFroide extends Systeme {
  on = 1;
  essai = 10;
  c = null;
  k = 0;
  st = { printemps: 0, plongeons: 0, prises: 0 };

  constructor() {
    super('RMF');
  }

  recommencer() {
    this.c = null;
    this.essai = 10;
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    /* un tombant : profond, avec la terre pas loin */
    this.c = SousLesVagues.meilleur(700, 409, (q, h) => {
      if (h < -0.085 || h > -0.045) return 0;
      let t = 0;
      for (let j = 0; j < 8; j++) t += Planete.altitude(Sphere.decaler(q, 0.13, j * 0.785, _rfA)) > 0.01 ? 1 : 0;
      return t && t < 5 ? 2 - Math.abs(t - 3) * 0.4 : 0;
    });
    if (!this.c) return;
    this.h = Sphere.capTire(this.c, () => 0.37);
    this.V = Array.from({ length: RFN.volutes }, (_, i) => ({
      a: i * 2.4,
      u: (i * 0.618) % 1,
      r: Math.sqrt((i + 0.5) / RFN.volutes),
      s: 0.7 + 0.6 * ((i * 0.7549) % 1)
    }));
    this.P = Array.from({ length: RFN.taches }, (_, i) => ({
      a: i * 2.4,
      r: Math.sqrt((i + 0.3) / RFN.taches),
      s: 0.6 + 0.7 * ((i * 0.618) % 1)
    }));
    this.A = Array.from({ length: RFN.anchois }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / RFN.anchois;
      return { a: i * 2.4, y, c: Math.sqrt(1 - y * y), q: 0.55 + 0.45 * ((i * 0.618) % 1), f: 0 };
    });
    this.n = { x: 0, z: 0, y: 0.5, peur: 0 };
    this.S = Array.from({ length: RFN.sternes }, (_, i) => ({
      i,
      a: i * 2.1,
      st: 'cherche',
      t: 3 + i * 2.3,
      y: 1,
      p: this.c.clone(),
      h: this.h.clone(),
      x: 0,
      z: 0
    }));
  }

  /* la force de la remontée : tout au printemps, presque rien l'hiver */
  static saison() {
    const s = ArbreParArbre.saison();
    return adoucirEntre(0.1, 0.45, s) * adoucirEntre(1.7, 1.1, s) + 0.25 * adoucirEntre(2, 2.2, s) * adoucirEntre(2.9, 2.6, s);
  }

  sur(x, z, out) {
    return out.copy(this.c).addScaledVector(this.h, z).addScaledVector(_rfC.crossVectors(this.c, this.h), -x).normalize();
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on) return;
    if (!this.c) {
      if (this.monTour(dt)) {
        this.essai = 15;
        this.peupler();
      }
      return;
    }
    const b = RemonteesDEauFroide.saison(),
      k0 = this.k;
    this.k += (b - this.k) * Math.min(1, dt * 0.09);
    if (k0 < 0.5 && this.k >= 0.5) this.st.printemps++;
    if (this.k < 0.04 || !Regard.estAutour(this.c, 0.55)) return;
    const now = (this.now = (this.now || 0) + dt),
      n = this.n;
    n.x = 0.05 * Math.sin(now * 0.11);
    n.z = 0.05 * Math.cos(now * 0.083);
    n.peur = Math.max(0, n.peur - dt * 0.45);
    for (const s of this.S) this.sterne(s, dt, now);
  }

  /* la sterne : elle bat sur place, regarde, replie ses ailes et tombe */
  sterne(s, dt, now) {
    s.t -= dt;
    const n = this.n,
      jour = Horloge.soleil(this.c) > 0.02 && this.k > 0.35;
    if (s.st === 'cherche') {
      s.a += dt * (0.35 + 0.05 * s.i);
      s.x = n.x + 0.05 * Math.sin(s.a) * (1 + 0.3 * Math.sin(now * 0.3 + s.i));
      s.z = n.z + 0.05 * Math.cos(s.a) * (1 + 0.3 * Math.cos(now * 0.27 + s.i));
      s.y += (0.42 + 0.05 * s.i - s.y) * Math.min(1, dt);
      if (s.t <= 0 && jour) {
        s.st = 'vise';
        s.t = 1.5;
      }
    } else if (s.st === 'vise') {
      if (s.t <= 0) {
        s.st = 'tombe';
        s.vy = 0;
      }
    } else if (s.st === 'tombe') {
      s.vy += dt * 1.1;
      s.y -= s.vy * dt;
      if (s.y <= 0.02) {
        s.y = -0.02;
        s.st = 'dessous';
        s.t = 0.7;
        n.peur = 1;
        s.pris = Math.random() < 0.55;
        this.st.plongeons++;
        this.sur(s.x, s.z, _rfB);
        if (Regard.estPres(_rfB)) lancerGerbe(_rfB.clone().multiplyScalar(R + 0.03), _rfB, 7, '#ffffff');
      }
    } else if (s.st === 'dessous') {
      s.y = -0.09 * Math.sin((s.t / 0.7) * Math.PI);
      if (s.t <= 0) {
        s.st = 'monte';
        s.t = 6;
        if (s.pris) this.st.prises++;
      }
    } else if (s.st === 'monte') {
      s.y += dt * 0.11;
      s.a += dt * 0.5;
      s.x += dt * 0.012 * Math.cos(s.a);
      s.z -= dt * 0.012 * Math.sin(s.a);
      if (s.y > 0.42) {
        s.st = 'cherche';
        s.a = Math.atan2(s.x - n.x, s.z - n.z);
        s.pris = 0;
        s.t = rnd(5, 13);
      }
    }
    this.sur(s.x, s.z, _rfA);
    _rfB.copy(_rfA).sub(s.p).addScaledVector(_rfA, -_rfA.dot(_rfB));
    if (_rfB.lengthSq() > 1e-12)
      s.h
        .lerp(_rfB.normalize(), Math.min(1, dt * 5))
        .addScaledVector(_rfA, -s.h.dot(_rfA))
        .normalize();
    s.p.copy(_rfA);
  }

  dessiner(rdt, now) {
    for (const m of rfTous) m.count = 0;
    if (!this.c || this.k < 0.03 || relief.play || !Regard.estAutour(this.c, 0.9) || Regard.estCache(this.c)) return;
    const k = this.k,
      sous = plongee.k > 0.5;
    /* la tache verte : des bras qui s'enroulent, vus d'en haut */
    if (!sous)
      for (const o of this.P) {
        const a = o.a + o.r * 2.2 - now * 0.035 * (1.4 - o.r),
          r = 0.115 * o.r;
        this.sur(r * Math.sin(a), 0.72 * r * Math.cos(a), _rfA);
        if (Planete.altitude(_rfA) > -0.02) continue;
        Dessin.repereEn(_rfA, this.h, R + 0.019, k * o.s * (1.15 - 0.55 * o.r), 0, 0, a + 1.3);
        Dessin.ajouter(rfTache, _zM);
      }
    if (!Regard.estAutour(this.c, 0.45)) return;
    if (plongee.k > 0.2 || distanceDeLaMer() < 15) {
      const f = dpSol(this.c),
        ht = R - 0.07 - f;
      for (const o of this.V) {
        const u = (o.u + now * 0.028) % 1,
          e = 0.02 + 0.055 * u * u,
          a = o.a + now * 0.1 + u * 2;
        this.sur(e * o.r * Math.sin(a), e * o.r * Math.cos(a), _rfA);
        const r = f + ht * u;
        Dessin.repereEn(
          _rfA,
          this.h,
          r,
          k * o.s * (0.5 + 1.4 * u) * Math.sin(Math.PI * Math.min(1, u * 1.15)) * SousLesVagues.recul(_rfA, r, 0.25),
          0,
          0,
          a
        );
        Dessin.ajouter(rfVolute, _zM, _rfK.set('#c8e8f4').lerp(_rfV, u));
      }
      /* le nuage d'anchois : une boule qui se creuse quand une sterne la traverse */
      const n = this.n,
        w = now * 0.55,
        ra = 0.155 * (1 + 0.45 * n.peur);
      for (const o of this.A) {
        const a = o.a + w * (0.7 + 0.5 * o.q),
          q = o.q + (1 - o.q) * n.peur;
        const x = ra * q * o.c * Math.sin(a),
          z = ra * q * o.c * Math.cos(a);
        this.sur(n.x + x / R, n.z + z / R, _rfA);
        const r = R - 0.2 + 0.105 * o.y * q + 0.01 * Math.sin(now * 2 + o.a);
        _rfB.copy(this.h).multiplyScalar(-Math.sin(a)).addScaledVector(_rfC.crossVectors(this.c, this.h), -Math.cos(a));
        Dessin.repereEn(
          _rfA,
          _rfB,
          r,
          k * SousLesVagues.recul(_rfA, r, 0.12),
          0.1 * Math.sin(now * 3 + o.a),
          0,
          0.16 * Math.sin(now * 14 + o.a * 3)
        );
        Dessin.ajouter(rfAnchois, _zM);
      }
    }
    for (const s of this.S) {
      const tombe = s.st === 'tombe',
        ra = s.st === 'cherche' ? 0 : 0;
      if (s.st === 'dessous' && !sous) continue;
      Dessin.repereEn(
        s.p,
        s.h,
        R + s.y,
        1.5 * Math.min(1, k * 2),
        tombe ? 1.45 : s.st === 'vise' ? 0.35 : s.st === 'monte' ? -0.3 : -0.05,
        ra
      );
      _rfM.copy(_zM);
      Dessin.ajouter(rfSterne, _rfM);
      if (s.pris && s.st === 'monte') Dessin.ajouter(rfAnchois, Dessin.attacher(_rfN, _rfM, 0, -0.004, 0.062, 0, Math.PI / 2, 0));
      const a =
          tombe || s.st === 'dessous' ? -0.15 : s.st === 'vise' ? 0.3 + 0.8 * Math.sin(now * 21) : 0.15 + 0.6 * Math.sin(now * 8 + s.i * 2),
        fl = tombe || s.st === 'dessous' ? 1.15 : 0.12;
      for (const c of [1, -1])
        Dessin.ajouter(c > 0 ? rfAileD : rfAileG, Dessin.attacher(_rfN, _rfM, c * 0.009, 0.004, 0.012, 0, c * fl, c * a));
    }
  }

  raconter(L) {
    if (!this.c || this.k < 0.3 || !Regard.estAutour(this.c, 0.4)) return;
    L.push({
      k: 'lieu',
      p: this.c,
      o: this,
      t:
        plongee.k > 0.5
          ? 'L’eau du fond remonte. Elle est froide, et elle nourrit tout le monde'
          : 'La mer a verdi : l’eau du fond est remontée'
    });
    for (const s of this.S)
      if (plongee.k < 0.5)
        L.push({
          k: 'lieu',
          p: s.p,
          o: s,
          t: s.st === 'vise' ? 'La sterne s’arrête en l’air. Elle a vu briller quelque chose' : 'Une sterne au-dessus de l’eau verte'
        });
  }
}
const remonteesDEauFroide = new RemonteesDEauFroide();
const RFN = SUR_TELEPHONE ? { volutes: 26, taches: 15, anchois: 46, sternes: 3 } : { volutes: 52, taches: 26, anchois: 110, sternes: 5 };
const _rfA = new V3(),
  _rfB = new V3(),
  _rfC = new V3(),
  _rfM = new THREE.Matrix4(),
  _rfN = new THREE.Matrix4(),
  _rfK = new THREE.Color(),
  _rfV = new THREE.Color('#a4e07a');
const rfTache = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 0.17],
        [0.13, 0.03, 0.12],
        [-0.13, -0.02, 0.13],
        [0.24, 0.08, 0.07]
      ].map(([x, z, r]) => [Forme.sphere(r, 12, 4), '#7fd88a', Forme.place(x, 0, z, 1.25, 0.004, 0.62)])
    ),
    RFN.taches,
    new THREE.MeshBasicMaterial({ color: '#8fe08c', transparent: true, opacity: 0.2, depthWrite: false })
  ),
  rfVolute = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 0, 0.034],
        [0.026, 0.012, 0.008, 0.024],
        [-0.022, 0.016, -0.01, 0.022],
        [0.004, 0.028, -0.018, 0.019]
      ].map(([x, y, z, r]) => [Forme.sphere(r, 9, 7), '#ffffff', Forme.place(x, y, z)])
    ),
    RFN.volutes,
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.26, depthWrite: false })
  ),
  rfAnchois = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.005, 7, 5), '#dfeaf0', Forme.place(0, 0, 0, 0.6, 0.9, 2.7)],
      [Forme.sphere(0.0046, 7, 5), '#4a7a9a', Forme.place(0, 0.0016, 0.0002, 0.55, 0.7, 2.7)],
      [Forme.cone(0.005, 0.009, 4), '#8fb0c2', Forme.place(0, 0, -0.0165, 0.35, 1, 1, Math.PI / 2)],
      ...[1, -1].map(k => [Forme.sphere(0.0011, 5, 4), '#1b2028', Forme.place(k * 0.0025, 0.0008, 0.0095)])
    ]),
    RFN.anchois + RFN.sternes
  ),
  rfSterne = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0125, 9, 7), '#fbfcfd', Forme.place(0, 0, 0, 0.85, 0.85, 2.1)],
      [Forme.sphere(0.0092, 9, 7), '#fbfcfd', Forme.place(0, 0.004, 0.0285)],
      [Forme.sphere(0.0088, 8, 5), '#20242c', Forme.place(0, 0.0072, 0.0285, 1, 0.68, 1.06)],
      [Forme.cone(0.0026, 0.019, 5), '#e8542e', Forme.place(0, 0.0032, 0.045, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].map(k => [
        Forme.cone(0.0038, 0.036, 4),
        '#eef2f6',
        Forme.place(k * 0.0055, 0.001, -0.04, 1, 1, 0.35, -Math.PI / 2, 0, k * 0.2)
      ]),
      ...Forme.yeux(0.0074, 0.0048, 0.0335, 0.0012)
    ]),
    RFN.sternes,
    0.0013
  ),
  rfLAile = k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.02, 9, 4), '#cdd8e2', Forme.place(k * 0.018, 0, -0.002, 1, 0.09, 0.5)],
        [Forme.sphere(0.02, 9, 4), '#dfe7ee', Forme.place(k * 0.045, 0, -0.008, 1.05, 0.07, 0.34, 0, k * 0.3)],
        [Forme.sphere(0.008, 7, 4), '#4a525e', Forme.place(k * 0.062, 0.0002, -0.0135, 1, 0.12, 0.45, 0, k * 0.4)]
      ]),
      RFN.sternes,
      0.0011
    ),
  rfAileD = rfLAile(1),
  rfAileG = rfLAile(-1);
const rfTous = [rfTache, rfVolute, rfAnchois, rfSterne, rfAileD, rfAileG];
Z2M.push(rfTache, rfVolute, rfAnchois);
remonteesDEauFroide.brancher();
