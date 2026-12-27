/* ================= v411 : les monts sous la mer =================
   Au milieu de la plaine du fond, un ancien volcan qui n'a jamais vu le jour. Le courant s'y cogne et monte : des éventails de corail lui tendent leurs filets, tous tournés du même côté.
   Au-dessus du sommet, des carangues tournent en colonne ; et le matin, les requins-marteaux font leur ronde, avant de repartir au large pour la nuit. */
class MontsSousMarins extends Systeme {
  on = 1;
  essai = 11;
  c = null;
  st = { rondes: 0, colonnes: 0 };

  constructor() {
    super('MSM');
  }

  recommencer() {
    if (this.m) {
      scene.remove(this.m);
      this.m.geometry.dispose();
    }
    this.m = this.c = null;
    this.essai = 11;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    this.c = SousLesVagues.meilleur(900, 411, (q, h) => {
      if (h > -0.062) return 0;
      let s = -h * 10;
      for (let j = 0; j < 8; j++) {
        const a = Planete.altitude(Sphere.decaler(q, 0.075, j * 0.785, _mtAx));
        if (a > -0.05) return 0;
        s -= Math.abs(a - h) * 3;
      }
      if (remonteesDEauFroide.c && Sphere.distance(remonteesDEauFroide.c, q) < 0.35) return 0;
      if (grandsFonds.F && grandsFonds.F.p && Sphere.distance(grandsFonds.F.p, q) < 0.2) return 0;
      if (ocean.sm.some(f => Sphere.distance(f.p, q) < 0.13)) return 0;
      return Math.max(0, s);
    });
    if (!this.c) return;
    this.h = Sphere.capTire(this.c, () => 0.61);
    this.f = dpSol(this.c);
    this.ht = Math.min(0.62, R - 0.24 - this.f);
    SousLesVagues.degager(this.c, 0.062);
    this.elever();
    const g = hasardSeme(4110);
    /* des éventails partout où ça descend, face au courant */
    this.G = Array.from({ length: MUN.gorgones }, (_, i) => {
      const a = i * 2.4,
        q = 0.16 + 0.62 * Math.sqrt((i + 0.4) / MUN.gorgones);
      return { a, q, s: 0.7 + 0.7 * g(), c: Math.floor(g() * 4), ph: g() * 9, y: this.hauteur(a, q) };
    });
    this.E = Array.from({ length: MUN.eponges }, (_, i) => {
      const a = 1 + i * 2.4,
        q = 0.1 + 0.8 * Math.sqrt((i + 0.3) / MUN.eponges);
      return { a, q, s: 0.6 + 0.8 * g(), c: Math.floor(g() * 3), y: this.hauteur(a, q) };
    });
    this.C = Array.from({ length: MUN.carangues }, (_, i) => ({
      a: i * 2.4,
      y: (i + 0.5) / MUN.carangues,
      r: 0.8 + 0.4 * ((i * 0.618) % 1),
      ph: i
    }));
    this.S = Array.from({ length: 3 }, (_, i) => ({ i, a: i * 0.55, w: i * 3, k: 0 }));
    this.k = 0;
  }

  /* la hauteur du mont dans la direction a, à la distance q (0 : sommet, 1 : pied) */
  hauteur(a, q) {
    const c = 0.09 * Math.sin(a * 5 + 1) * Math.sin(Math.PI * q) + 0.05 * Math.sin(a * 9 + q * 7);
    return (
      this.ht * Math.max(0, Math.pow(1 - q, 1.35) * 0.95 + 0.06 * Math.sin(q * 19) * (1 - q) + c * (1 - q) * Math.min(1, q * 6)) +
      (q > 0.97 ? -0.05 : 0)
    );
  }

  sur(a, q, out) {
    return out
      .copy(this.c)
      .addScaledVector(this.h, (MUR0 * q * Math.cos(a)) / R)
      .addScaledVector(_mtCx.crossVectors(this.c, this.h), (-MUR0 * q * Math.sin(a)) / R)
      .normalize();
  }

  elever() {
    const na = 12,
      np = 30,
      P = [],
      K = [],
      I = [],
      T = ['#e8d2b0', '#b48a86', '#8a6a7c', '#6a587a', '#544c72'].map(c => new THREE.Color(c)),
      p = new V3();
    for (let i = 0; i <= na; i++)
      for (let j = 0; j < np; j++) {
        const a = ((j + (i % 2) * 0.5) / np) * TAU,
          q = i / na;
        this.sur(a, q, p);
        const y = (i < na ? this.f : dpSol(p)) + this.hauteur(a, q);
        P.push(p.x * y, p.y * y, p.z * y);
        /* des bandes nettes, du sommet clair au pied sombre */
        const c = T[clamp(Math.floor(q * 5 + 0.35 * Math.sin(j * 1.7)), 0, 4)];
        K.push(c.r, c.g, c.b);
      }
    for (let i = 0; i < na; i++)
      for (let j = 0; j < np; j++) {
        const k = (j + 1) % np,
          a = i * np + j,
          b = i * np + k;
        if (i % 2) I.push(a, a + np, b, b, a + np, b + np);
        else I.push(a, a + np, b + np, a, b + np, b);
      }
    let G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    G.setIndex(I);
    G = G.toNonIndexed();
    /* une facette, une couleur */
    const k = G.attributes.color;
    for (let i = 0; i < k.count; i += 3) for (const j of [1, 2]) k.setXYZ(i + j, k.getX(i), k.getY(i), k.getZ(i));
    G.computeVertexNormals();
    this.m = new THREE.Mesh(G, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide }));
    this.m.visible = false;
    scene.add(this.m);
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on) return;
    if (!this.c) {
      if (this.monTour(dt)) {
        this.essai = 17;
        this.peupler();
      }
      return;
    }
    if (!Regard.estAutour(this.c, 0.5)) return;
    const el = Horloge.soleil(this.c),
      ronde = el > -0.02 && el < 0.75;
    if (ronde && !this.ro) this.st.rondes++;
    this.ro = ronde;
    /* en colonne quand un marteau passe, en nuage lâche sinon */
    const s = 0.5 + 0.5 * Math.sin((this.now = (this.now || 0) + dt) * 0.045);
    if (this.k < 0.5 && s >= 0.5) this.st.colonnes++;
    this.k = s;
    for (const c of this.C) c.a += (dt * (0.24 + 0.32 * s)) / c.r;
    for (const o of this.S) {
      o.k = clamp(o.k + (ronde ? dt : -dt) * 0.12, 0, 1);
      o.a += dt * 0.115;
      o.w += dt * 2.6;
    }
  }

  dessiner(rdt, now) {
    for (const m of muTous) m.count = 0;
    if (!this.c) return;
    const vu = SousLesVagues.vu(this.c, 0.5);
    this.m.visible = vu;
    if (!vu || (plongee.k < 0.2 && Dessin.auLoin(15.5, distanceDeLaMer()))) return;
    const cour = 0.13 * Math.sin(now * 0.7);
    for (const o of this.G) {
      this.sur(o.a, o.q, _mtAx);
      const r = this.f + o.y - 0.004;
      Dessin.repereEn(
        _mtAx,
        this.h,
        r,
        o.s * SousLesVagues.recul(_mtAx, r, 0.16),
        cour + 0.05 * Math.sin(now * 1.1 + o.ph),
        0,
        0.3 * Math.sin(o.ph)
      );
      Dessin.ajouter(muGorgone, _zM, _mtKx.set(MUTEINTES[o.c]));
    }
    for (const o of this.E) {
      this.sur(o.a, o.q, _mtAx);
      const r = this.f + o.y - 0.004;
      Dessin.repereEn(_mtAx, this.h, r, o.s * SousLesVagues.recul(_mtAx, r, 0.16), 0, 0, o.a);
      Dessin.ajouter(muEponge, _zM, _mtKx.set(['#f2c84a', '#e88a5a', '#c89ae0'][o.c]));
    }
    const haut = this.f + this.ht,
      et = 0.12 + 0.16 * this.k;
    for (const c of this.C) {
      const q = ((0.17 + 0.14 * (1 - this.k) * Math.sin(c.ph * 1.3) + 0.06 * c.y) * c.r) / MUR0,
        r = Math.min(R - 0.07, haut + 0.03 + et * c.y + 0.01 * Math.sin(now + c.ph));
      this.sur(c.a, q, _mtAx);
      _mtBx.copy(this.h).multiplyScalar(-Math.sin(c.a)).addScaledVector(_mtCx.crossVectors(this.c, this.h), -Math.cos(c.a));
      Dessin.repereEn(_mtAx, _mtBx, r, SousLesVagues.recul(_mtAx, r, 0.16), 0, 0.15, 0.1 * Math.sin(now * 8 + c.ph));
      Dessin.ajouter(muCarangue, _zM);
    }
    for (const o of this.S) {
      if (o.k < 0.02) continue;
      const q = (0.44 + 0.03 * Math.sin(o.a * 2 + o.i)) / MUR0,
        r = Math.min(R - 0.1, this.f + this.ht * 0.72 + 0.04 * o.i + 0.03 * Math.sin(o.a * 1.7));
      this.sur(o.a, q, _mtAx);
      _mtBx.copy(this.h).multiplyScalar(-Math.sin(o.a)).addScaledVector(_mtCx.crossVectors(this.c, this.h), -Math.cos(o.a));
      const i = muMarteau.count++;
      Dessin.repereEn(_mtAx, _mtBx, r, 0.95 * o.k * SousLesVagues.recul(_mtAx, r, 0.32), 0, 0.12);
      muMarteau.setMatrixAt(i, _zM);
      poserLeSquelette(muMarteau, i, -o.w, 0.035, 0, 0, 0.12 * Math.sin(o.w * 0.5));
    }
  }

  raconter(L) {
    if (!this.c || !SousLesVagues.vu(this.c, 0.25) || plongee.k < 0.4) return;
    L.push({ k: 'lieu', p: this.c, o: this, t: 'Une montagne que personne n’a gravie. Son sommet est sous la mer' });
    if (this.S[0].k > 0.5)
      L.push({ k: 'lieu', p: this.sur(this.S[0].a, 0.44 / MUR0, new V3()), o: this.S, t: 'Les requins-marteaux font leur ronde du matin' });
  }
}
const montsSousMarins = new MontsSousMarins();
const MUN = SUR_TELEPHONE ? { gorgones: 16, eponges: 14, carangues: 26 } : { gorgones: 34, eponges: 26, carangues: 64 },
  MUR0 = 0.68,
  MUTEINTES = ['#e8506a', '#f08a4a', '#c060c8', '#f4d05a'];
const _mtAx = new V3(),
  _mtBx = new V3(),
  _mtCx = new V3(),
  _mtKx = new THREE.Color();
/* un éventail : un tronc qui se divise, et se divise encore, tout à plat */
const muEventail = () => {
  const P = [],
    va = (x, y, a, l, w, n) => {
      const x1 = x + l * Math.sin(a),
        y1 = y + l * Math.cos(a);
      P.push(Forme.branche(Forme.point(x, y, 0), Forme.point(x1, y1, 0), w, w * 0.75, '#ffffff'));
      if (n < 4)
        for (const k of n ? [-0.34, 0.34] : [-0.62, 0, 0.62])
          va(x1, y1, a + k * (1 + 0.15 * Math.sin(P.length)), l * 0.78, w * 0.68, n + 1);
    };
  va(0, 0, 0, 0.026, 0.0042, 0);
  return Forme.assembler(P);
};
const muGorgone = Forme.enNombre(muEventail(), MUN.gorgones, Forme.matiereBD({ side: THREE.DoubleSide })),
  muEponge = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 0.055, 0.013],
        [0.019, 0.006, 0.04, 0.011],
        [-0.014, 0.012, 0.034, 0.01]
      ].flatMap(([x, z, h, r]) => [
        [Forme.cylindre(r, r * 0.62, h, 9), '#ffffff', Forme.place(x, h / 2, z)],
        [Forme.cylindre(r * 0.62, r * 0.62, 0.002, 8), '#6a5a62', Forme.place(x, h + 0.0004, z)]
      ])
    ),
    MUN.eponges
  ),
  muCarangue = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.014, 9, 7), '#c8d6de', Forme.place(0, 0, 0, 0.42, 0.95, 1.6)],
      [Forme.sphere(0.0125, 8, 5), '#5a7f9c', Forme.place(0, 0.0045, 0, 0.4, 0.72, 1.55)],
      [Forme.cone(0.003, 0.012, 4), '#f0cc5a', Forme.place(0, 0, -0.0245, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].map(k => [Forme.cone(0.0036, 0.017, 4), '#f0cc5a', Forme.place(0, k * 0.0065, -0.031, 0.4, 1, 1, -Math.PI / 2 - k * 0.7)]),
      ...[1, -1].map(k => [Forme.sphere(0.0022, 6, 4), '#16202a', Forme.place(k * 0.0048, 0.0022, 0.0135)])
    ]),
    MUN.carangues
  ),
  muMarteau = recif.formeDePoisson(
    0.52,
    0.115,
    0.1,
    '#8d98a0',
    '#76828c',
    [
      [Forme.sphere(0.5, 10, 6), '#8d98a0', Forme.placeSimple(0, 0.006, 0.265, 0.29, 0.034, 0.075)],
      [Forme.sphere(0.5, 9, 6), '#e6eaea', Forme.placeSimple(0, -0.018, 0.02, 0.086, 0.09, 0.44)],
      [Forme.cone(0.5, 1, 4), '#76828c', Forme.placeSimple(0, 0.09, 0.05, 0.02, 0.13, 0.08, -0.35)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.012, 7, 5), '#f4f0dc', Forme.placeSimple(k * 0.142, 0.008, 0.27)],
        [Forme.sphere(0.007, 6, 4), '#16181e', Forme.placeSimple(k * 0.15, 0.009, 0.275)]
      ])
    ],
    0.006,
    3
  );
const muTous = [muGorgone, muEponge, muCarangue, muMarteau];
Z2M.push(muGorgone, muEponge, muCarangue);
montsSousMarins.brancher();
