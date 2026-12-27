/* ================= v427 : les vieux sentiers =================
   Un sentier qu'on ne prend plus ne s'efface pas. L'herbe y revient plus drue, le plantain s'installe là où la terre était tassée, et quelques pierres usées restent en ligne.
   Il y en avait déjà avant nous : personne ne sait plus où ils menaient. Et ceux d'aujourd'hui, un jour, les rejoindront. */
class VieuxSentiers extends Systeme {
  on = 1;
  essai = 8;
  S = null;
  t = 20;
  st = { anciens: 0, oublies: 0 };

  constructor() {
    super('VXS');
  }

  recommencer() {
    this.S = null;
    this.essai = 8;
    this.t = 20;
    for (const k in this.st) this.st[k] = 0;
  }

  /* d'un creux à un autre, en contournant ce qui gêne */
  tracer(a, b, g) {
    const p = a.clone(),
      L = [p.clone()],
      d0 = Sphere.distance(a, b),
      tour = (g() - 0.5) * 1.2;
    for (let i = 0; i < 90 && Sphere.distance(p, b) > 0.012; i++) {
      _vsA.copy(b).addScaledVector(p, -p.dot(b)).normalize();
      const u = Sphere.distance(p, b) / d0;
      _vsB.crossVectors(p, _vsA);
      _vsA.addScaledVector(_vsB, tour * (u - 0.4) + 0.5 * Math.sin(p.x * 23 + p.z * 17)).normalize();
      let ok = false;
      for (const x of [0, 0.4, -0.4, 0.9, -0.9]) {
        _vsC.copy(_vsA).applyAxisAngle(p, x).multiplyScalar(0.011).add(p).normalize();
        if (Planete.altitude(_vsC) > NIVEAU_DES_TERRES + 0.003 && Planete.altitude(_vsC) < 0.12 && !Planete.estMouille(_vsC, 0.004)) {
          ok = true;
          break;
        }
      }
      if (!ok) return null;
      p.copy(_vsC);
      L.push(p.clone());
    }
    return L.length > 12 ? L : null;
  }

  peupler() {
    const m = memoireDePlanete.m,
      g = hasardSeme(((m && m.seed) || 7) + 427),
      S = [];
    /* ceux d'avant nous */
    for (let i = 0; i < 70 && S.length < 2; i++) {
      const z = 1.4 * g() - 0.7,
        a = g() * TAU,
        q = new V3(Math.sqrt(1 - z * z) * Math.cos(a), z, Math.sqrt(1 - z * z) * Math.sin(a));
      if (!Planete.convientALHerbe(q) || S.some(s => Sphere.distance(s.L[0], q) < 0.5)) continue;
      const b = Sphere.decaler(q, 0.2 + 0.18 * g(), g() * TAU, new V3());
      if (!Planete.convientALHerbe(b)) continue;
      const L = this.tracer(q, b, g);
      if (L) S.push({ L, ans: 30 + Math.floor(g() * 60) });
    }
    /* ceux qu'on a vus vivre */
    for (const s of (m && m.VS) || []) S.push({ L: s.p.map(depuisTroisNombres), an: s.an });
    this.S = S.map((s, n) => this.garnir(s, n));
    this.st.anciens = S.length;
  }

  /* des pierres, du plantain, de l'herbe plus verte */
  garnir(s, n) {
    const g = hasardSeme(4270 + n);
    s.O = [];
    for (let i = 1; i < s.L.length - 1; i++) {
      const p = s.L[i],
        h = s.L[i + 1].clone().sub(s.L[i - 1]);
      h.addScaledVector(p, -h.dot(p)).normalize();
      const x = new V3().crossVectors(p, h);
      const pose = (k, l, e) => {
        const q = p
          .clone()
          .addScaledVector(x, l)
          .addScaledVector(h, (g() - 0.5) * 0.008)
          .normalize();
        if (arbres.some(t => Sphere.distance(t.p, q) < 0.012)) return;
        s.O.push({ k, p: q, h: Sphere.capTire(q, g), y: Planete.rayonDuSol(q), e, ph: g() * 9 });
      };
      if (i % 3 === 0) pose('pierre', (i % 6 ? 1 : -1) * (0.0045 + 0.002 * g()), 0.7 + 0.7 * g());
      if (i % 2) pose('plantain', (g() - 0.5) * 0.005, 0.75 + 0.5 * g());
    }
    s.c = s.L[s.L.length >> 1];
    return s;
  }

  vivre(dt) {
    if (!this.on || relief.play || !vieDesPlantes.on) return;
    if (!this.S) {
      if (this.monTour(dt)) this.peupler();
      return;
    }
    if ((this.t -= dt) > 0) return;
    this.t = 11;
    /* là où l'on a tant marché, l'herbe est plus verte */
    for (const s of this.S)
      if (s.c.dot(contemplation.vc) > 0.8)
        for (let i = (this.tour = ((this.tour || 0) + 1) % 3); i < s.L.length; i += 3)
          tracesDesSaisons.marquer(s.L[i], 0.009, TRA.vert, 0.5);
    this.oublier();
  }

  static usure(p) {
    const x = Math.floor((Math.atan2(p.z, p.x) / TAU + 0.5) * VGW) % VGW,
      y = clamp(Math.floor((Math.asin(clamp(p.y, -1, 1)) / Math.PI + 0.5) * VGH), 0, VGH - 1);
    return vgG[y * VGW + x];
  }

  /* une fois l'an, on regarde quels chemins ne servent plus */
  oublier() {
    const m = memoireDePlanete.m;
    if (!m || !memoireDePlanete.on) return;
    const C = m.VC || (m.VC = []);
    if (this.an === m.an) return;
    this.an = m.an;
    for (const c of C) {
      const L = c.map(depuisTroisNombres);
      if (L.reduce((s, p) => s + VieuxSentiers.usure(p), 0) / L.length > 0.16) continue;
      c.mort = 1;
      m.VS = [...(m.VS || []), { p: c.slice(), an: m.an }].slice(-4);
      this.S.push(this.garnir({ L, an: m.an }, this.S.length));
      this.st.oublies++;
      memoireDePlanete.noter('🌿', 'Un sentier ne sert plus. Le plantain le garde encore un peu.');
    }
    m.VC = C.filter(c => !c.mort);
    /* et l'on retient ceux qui servent aujourd'hui */
    for (const r of vieDesPlantes.pre || []) {
      if (m.VC.length >= 5) break;
      const e = (vieDesPlantes.eau || []).map(pointDeLaRive).sort((a, b) => b.dot(r) - a.dot(r))[0];
      if (!e || Sphere.distance(e, r) > 0.4 || m.VC.some(c => Sphere.distance(depuisTroisNombres(c[c.length - 1]), r) < 0.05)) continue;
      const L = this.tracer(e, r, () => 0.5);
      if (L && L.reduce((s, p) => s + VieuxSentiers.usure(p), 0) / L.length > 0.22)
        m.VC.push(L.filter((_, i) => i % 2 === 0).map(enTroisNombres));
    }
    memoireDePlanete.sale = 1;
  }

  dessiner(rdt, now) {
    for (const x of vsTous) x.count = 0;
    if (!this.S || relief.play || positionDeVue.d > 19) return;
    const hiver = ecosysteme.si === 3;
    for (const s of this.S) {
      if (s.c.dot(contemplation.vc) < 0.88) continue;
      for (const o of s.O) {
        if (!Regard.estAutour(o.p, 0.4) || Regard.estCache(o.p)) continue;
        const pl = o.k === 'plantain';
        if (pl && hiver) continue;
        Dessin.repereEn(o.p, o.h, o.y - (pl ? 0 : 0.002), o.e * 1.5, pl ? 0.04 * leVent * Math.sin(now * 1.7 + o.ph) : 0);
        Dessin.ajouterSiPlace(pl ? vsPlantain : vsPierre);
      }
    }
  }

  raconter(L) {
    if (!this.S || positionDeVue.d > 16) return;
    for (const s of this.S) {
      const p = s.L.find(p => p.dot(contemplation.vc) > 0.9985);
      if (p)
        L.push({
          k: 'lieu',
          p,
          o: s,
          t: s.ans
            ? 'Un très vieux sentier. Personne ne sait plus où il menait'
            : 'On passait par ici. L’herbe revient, plus verte qu’à côté'
        });
    }
  }
}
const vieuxSentiers = new VieuxSentiers();
const _vsA = new V3(),
  _vsB = new V3(),
  _vsC = new V3();
const vsPierre = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.DodecahedronGeometry(0.0155, 0), '#a8a090', Forme.place(0, 0.004, 0, 1.25, 0.6, 0.95)],
      [Forme.sphere(0.0125, 7, 4), '#7f9a58', Forme.place(-0.004, 0.0105, 0.002, 1, 0.25, 0.8)]
    ]),
    SUR_TELEPHONE ? 30 : 60,
    0.0016
  ),
  vsPlantain = Forme.enNombre(
    Forme.assembler([
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0105, 7, 4),
        i % 2 ? '#5f9a44' : '#6fae4c',
        Forme.place(0.0115 * Math.sin(i * 1.047), 0.0028, 0.0115 * Math.cos(i * 1.047), 0.62, 0.16, 1.25, -0.22, i * 1.047)
      ]),
      ...[0, 1].flatMap(i => [
        [Forme.cylindre(0.0007, 0.0009, 0.034, 4), '#8aa35a', Forme.place(0.003 - 0.006 * i, 0.017, 0.002 * i)],
        [Forme.cylindre(0.0021, 0.0019, 0.013, 6), '#8a6a48', Forme.place(0.003 - 0.006 * i, 0.038, 0.002 * i)]
      ])
    ]),
    SUR_TELEPHONE ? 60 : 110
  );
const vsTous = [vsPierre, vsPlantain];
Z2M.push(vsPlantain);
vieuxSentiers.brancher();
