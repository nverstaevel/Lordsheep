/* ================= v391 : la forêt sous l'eau =================
   Dans la jungle, la pluie ne s'arrête jamais tout à fait ; mais à la fin de l'été la rivière sort de son lit et entre dans la forêt. Les poissons nagent entre les troncs et mangent les fruits qui tombent. Le dauphin rose les suit.
   Les fourmis font un radeau d'elles-mêmes, la reine au milieu. Puis l'eau s'en va, elle laisse une vase claire, et les papillons jaunes viennent y boire le sel. */
class ForetInondee extends Systeme {
  static TEINTES = { bord: '#c9c08a', clair: '#7fa86a', fond: '#3f7a62', vase: '#7a5f3c', sec: '#c2a878' };
  N = null;
  essai = 2;
  st = { crues: 0, fruits: 0, souffles: 0 };

  constructor() {
    super('FIN');
  }

  recommencer() {
    if (this.N) this.N.retirer();
    this.N = null;
    this.essai = 2;
    this.haute = 0;
  }

  /* la crue : de la fin de l'été au cœur de l'automne */
  static crue() {
    const s = ArbreParArbre.saison();
    return Sphere.adoucir(1.15, 1.75, s) * (1 - Sphere.adoucir(2.45, 3.1, s));
  }
  static vaseVisible() {
    const s = ArbreParArbre.saison();
    return Sphere.adoucir(2.3, 2.6, s) * (1 - Sphere.adoucir(3.6, 3.95, s));
  }

  peupler() {
    const g = hasardSeme(Math.abs(Math.floor(jungle.B.x * 99991)) + 391),
      c = NappeDeSaison.creux(
        jungle.c,
        0.16,
        0.085,
        q =>
          convientALaJungle(q) &&
          !(natureDesPays.S && natureDesPays.S.c && Sphere.distance(natureDesPays.S.c, q) < 0.07) &&
          Sphere.distance(q, jungle.B) > JGE + 0.02,
        g,
        220
      );
    if (!c) return;
    this.N = new NappeDeSaison(c, 0.115, ForetInondee.TEINTES);
    this.N.prof = 0.045;
    this.P = Array.from({ length: FIN.poissons }, (_, i) => ({
      i,
      a: g() * TAU,
      r: 0.05 + 0.045 * g(),
      v: 0.5 + 0.4 * g(),
      ph: g() * 9,
      p: new V3(),
      h: new V3()
    }));
    this.F = Array.from({ length: 3 }, (_, i) => ({ t: -i * 5, p: new V3() }));
    this.B = { a: 0, r: 0.05, t: 5, p: new V3(), h: new V3() };
    this.R = [0.6, 3.4].map(a => ({ a, r: 0.075, ph: a, p: new V3() }));
    this.L = Array.from({ length: FIN.feuilles }, () => ({
      p: Sphere.decaler(c, 0.05 + 0.055 * g(), g() * TAU, new V3()),
      s: 0.6 + 0.8 * g(),
      a: g() * TAU,
      ph: g() * 9,
      k: g()
    }));
    this.J = Array.from({ length: FIN.papillons }, (_, i) => {
      const a = 1.1 + 2.6 * (i % 2) + (g() - 0.5) * 0.5;
      return { p: Sphere.decaler(c, 0.052 + 0.016 * g(), a, new V3()), a: g() * TAU, ph: g() * 9, s: 0.85 + 0.3 * g() };
    });
  }

  vivre(dt) {
    if (relief.play || !jungle.on || !jungle.B) return;
    if (!this.N) {
      if (!this.monTour(dt)) return;
      this.essai = 6;
      return this.peupler();
    }
    const k = (this.k = ForetInondee.crue());
    if (k > 0.8 && !this.haute) {
      this.haute = 1;
      this.st.crues++;
    } else if (k < 0.2) this.haute = 0;
    const c = this.N.c;
    if (!Regard.estAutour(c, 0.5) || k < 0.05) return;
    /* un fruit tombe ; le poisson le plus proche y va */
    for (const f of this.F) {
      const t0 = f.t;
      f.t += dt;
      if (t0 < 0 && f.t >= 0) {
        for (let i = 0; i < 8; i++) if (this.N.profondeur(Sphere.decaler(c, 0.05 + 0.045 * Math.random(), rnd(0, TAU), f.p)) > 0.012) break;
        if (this.N.profondeur(f.p) < 0.01) f.t = -3;
        f.q = null;
      }
      if (t0 < 0.5 && f.t >= 0.5) {
        f.q = Sphere.plusProcheParmi(this.P, f.p, 0.12);
        if (f.q) f.q.but = f;
      }
      if (f.t > 9) {
        if (f.q && f.q.but === f) f.q.but = null;
        f.t = -rnd(5, 14);
      }
    }
    for (const o of this.P) {
      if (o.but && o.but.t > 0) {
        Sphere.decaler(o.p, 1e-6, 0, _fi1);
        _fi2.copy(o.but.p).addScaledVector(o.p, -o.p.dot(o.but.p));
        if (_fi2.length() < 0.003) {
          if (!o.but.pris) this.st.fruits++;
          o.but.t = 9;
          o.but = null;
          o.a = this.angle(o.p);
          o.r = clamp(Sphere.distance(o.p, c), 0.045, 0.1);
          continue;
        }
        o.h.lerp(_fi2.normalize(), Math.min(1, dt * 4)).normalize();
        o.p.addScaledVector(_fi2, dt * 0.022).normalize();
      } else {
        o.a += (dt * o.v * 0.012) / o.r;
        Sphere.decaler(c, o.r + 0.008 * Math.sin(o.a * 3 + o.ph), o.a, _fi1);
        _fi2.copy(_fi1).sub(o.p);
        if (_fi2.lengthSq() > 1e-12) o.h.copy(_fi2.addScaledVector(o.p, -o.p.dot(_fi2)).normalize());
        o.p.copy(_fi1);
      }
    }
    const B = this.B;
    B.a += (dt * 0.014) / B.r;
    B.r = 0.058 + 0.016 * Math.sin(B.a * 2.3);
    Sphere.decaler(c, B.r, B.a, _fi1);
    B.h.copy(_fi1).sub(B.p).addScaledVector(B.p, -B.p.dot(_fi1)).normalize();
    B.p.copy(_fi1);
    if ((B.t -= dt) <= 0) {
      B.t = rnd(6, 13);
      this.st.souffles++;
      if (Regard.estPres(B.p)) lancerGerbe(2, B.p, ['#eafaf4'], 1.5, 0, 0, 0.6, 0.1, 0);
    }
  }

  angle(p) {
    let b = 0,
      m = 9;
    for (let i = 0; i < 24; i++) {
      const d = Sphere.distance(Sphere.decaler(this.N.c, 0.07, i * 0.2618, _fi1), p);
      if (d < m) {
        m = d;
        b = i * 0.2618;
      }
    }
    return b;
  }

  dessiner(rdt, now) {
    for (const m of fiTous) m.count = 0;
    if (!this.N) return;
    const k = this.k || 0,
      v = ForetInondee.vaseVisible(),
      c = this.N.c;
    if (relief.play || (k < 0.02 && v < 0.03)) return (this.N.m.visible = false);
    this.N.regler(0.004 + 0.116 * k, 0, Math.max(v, k > 0.02 && k < 0.98 && ArbreParArbre.saison() > 2 ? 0.6 : 0));
    if (!Regard.estAutour(c, 0.5) || Dessin.auLoin(20)) return;
    if (k > 0.15) {
      for (const o of this.P) {
        const d = this.N.profondeur(o.p);
        if (d < 0.009) continue;
        Dessin.repereEn(o.p, o.h, this.N.rayonEn(o.p) - 0.0015, 1.1 + 0.3 * (o.i % 3) * 0.5, 0, 0, 0.16 * Math.sin(now * 5 * o.v + o.ph));
        Dessin.ajouter(fiPoisson, _zM);
      }
      const B = this.B;
      if (this.N.profondeur(B.p) > 0.012) {
        const u = clamp((2.6 - B.t) / 2.6, 0, 1),
          s = Math.sin(u * Math.PI);
        Dessin.repereEn(B.p, B.h, this.N.rayonEn(B.p) - 0.095 + 0.09 * s, TAILLES.dauphinRose, 0.55 - 1.1 * u);
        Dessin.ajouter(fiDauphin, _zM);
      }
      for (const r of this.R) {
        Sphere.decaler(c, r.r + 0.006 * Math.sin(now * 0.05 + r.ph), r.a + now * 0.004, r.p);
        if (this.N.profondeur(r.p) < 0.006) continue;
        Dessin.repereEn(
          r.p,
          Dessin.tourDeFace(r.p, B.h),
          this.N.rayonEn(r.p) + 0.004,
          1.2,
          0.03 * Math.sin(now * 1.3 + r.ph),
          0,
          now * 0.05 + r.ph
        );
        Dessin.ajouter(fiRadeau, _zM);
      }
      for (const f of this.F) {
        if (f.t < 0 || f.t > 9) continue;
        const h = f.t < 0.7 ? 0.55 * (1 - (f.t / 0.7) ** 2) : 0;
        Dessin.repereEn(f.p, B.h, this.N.rayonEn(f.p) + h + 0.004 + (h ? 0 : 0.0016 * Math.sin(now * 3)), 1.2);
        Dessin.ajouter(fiFruit, _zM);
      }
      for (const l of this.L) {
        if (this.N.profondeur(l.p) < 0.004) continue;
        Dessin.repereEn(
          l.p,
          Dessin.tourDeFace(l.p, B.h),
          this.N.rayonEn(l.p) + 0.0055,
          l.s * Sphere.adoucir(0.3, 0.9, k),
          0.02 * Math.sin(now + l.ph),
          0,
          l.a
        );
        Dessin.ajouter(l.k > 0.68 ? fiJacinthe : fiLentille, _zM);
      }
    }
    if (v > 0.1 && positionDeVue.d < 17 && Horloge.soleil(c) > 0.1 && !Planete.pleut(c))
      for (const [i, j] of this.J.entries()) {
        if (i > v * this.J.length || this.N.profondeur(j.p) > 0.002) continue;
        const e = Math.max(0, Math.sin(now * 0.35 + j.ph) - 0.86) * 7,
          p = Sphere.decaler(j.p, 0.012 * e, now * 2 + j.ph, _fi1),
          b = e > 0 ? Math.sin(now * 24 + j.ph) : 0.55 + 0.42 * Math.sin(now * (0.8 + 0.4 * j.s) + j.ph);
        Dessin.repereEn(
          p,
          Dessin.tourDeFace(p, this.B.h),
          Planete.rayonDuSol(p) + 0.006 + 0.07 * e,
          j.s * 1.15,
          0,
          0,
          j.a + (e > 0 ? now : 0)
        );
        _fiM.copy(_zM);
        for (const s of [1, -1])
          Dessin.ajouter(fiAile[s > 0 ? 0 : 1], Dessin.attacher(_fiN, _fiM, 0, 0.0035, 0, 0, 0, s * (0.25 + 1.15 * Math.max(0, b))));
      }
  }

  raconter(L) {
    if (!this.N || !Regard.estAutour(this.N.c, 0.4)) return;
    const k = this.k || 0;
    if (k > 0.3) {
      L.push({ k: 'lieu', p: this.P[0].p, o: this.P[0], t: 'Des poissons entre les arbres : ils attendent que les fruits tombent' });
      L.push({ k: 'lieu', p: this.B.p, o: this.B, t: 'Le dauphin rose. Quand la forêt est sous l’eau, il s’y promène' });
      L.push({ k: 'lieu', p: this.R[0].p, o: this.R[0], t: 'Un radeau de fourmis : elles se tiennent, et la reine est au milieu' });
    } else if (ForetInondee.vaseVisible() > 0.3 && this.J.length)
      L.push({ k: 'lieu', p: this.J[0].p, o: this.J[0], t: 'La rivière est rentrée chez elle. Les papillons boivent le sel de la vase' });
  }
}
const foretInondee = new ForetInondee();
const FIN = SUR_TELEPHONE ? { poissons: 5, feuilles: 12, papillons: 12 } : { poissons: 8, feuilles: 22, papillons: 22 };
const _fi1 = new V3(),
  _fi2 = new V3(),
  _fiM = new THREE.Matrix4(),
  _fiN = new THREE.Matrix4();
const fiPoisson = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0105, 9, 6), '#4c5a3e', Forme.place(0, 0, 0, 0.62, 0.8, 1.35)],
      [Forme.sphere(0.0095, 8, 5), '#8a8a56', Forme.place(0, -0.0025, 0.001, 0.6, 0.65, 1.25)],
      [Forme.cone(0.0075, 0.011, 4), '#3a4632', Forme.place(0, 0, -0.0175, 0.35, 1, 1, Math.PI / 2)],
      [Forme.cone(0.0045, 0.009, 4), '#3a4632', Forme.place(0, 0.009, -0.001, 0.3, 1, 1, -0.5)],
      ...[1, -1].map(k => [Forme.sphere(0.0014, 5, 4), '#17170f', Forme.place(k * 0.005, 0.002, 0.0105)])
    ]),
    FIN.poissons
  ),
  fiDauphin = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0135, 11, 8), '#eaa7b0', Forme.place(0, 0, 0, 0.85, 0.9, 1.7)],
      [Forme.sphere(0.0105, 10, 7), '#f1bcc2', Forme.place(0, 0.0025, 0.019, 0.95, 0.95, 1)],
      [Forme.cylindre(0.0016, 0.0032, 0.017, 6), '#e79aa6', Forme.place(0, -0.0015, 0.035, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.006, 7, 5), '#d98f9c', Forme.place(0, 0.0105, -0.008, 0.45, 0.6, 1.9)],
      [Forme.sphere(0.0065, 7, 5), '#e59ba6', Forme.place(0, 0, -0.026, 0.75, 0.75, 1.6)],
      [Forme.sphere(0.0075, 7, 4), '#d98f9c', Forme.place(0, 0, -0.039, 1.7, 0.2, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0065, 7, 4), '#d98f9c', Forme.place(k * 0.012, -0.006, 0.009, 1.5, 0.28, 0.8, 0, k * 0.4, -k * 0.5)],
        [Forme.sphere(0.0011, 5, 4), '#2a1a1e', Forme.place(k * 0.0085, 0.003, 0.0255)]
      ])
    ]),
    1
  ),
  fiRadeau = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.017, 11, 5), '#7a3a22', Forme.place(0, 0, 0, 1, 0.2, 0.85)],
      [Forme.sphere(0.0015, 5, 4), '#f4ecd8', Forme.place(0.002, 0.004, 0)],
      [Forme.sphere(0.0015, 5, 4), '#f4ecd8', Forme.place(-0.002, 0.004, 0.002)],
      [Forme.sphere(0.0024, 6, 4), '#2c140c', Forme.place(0, 0.0048, -0.003, 0.8, 0.8, 1.6)],
      ...Array.from({ length: 34 }, (_, i) => {
        const a = i * 2.4,
          r = 0.0031 * Math.sqrt(i + 0.6);
        return [
          Forme.sphere(0.0012, 4, 3),
          i % 3 ? '#a4522e' : '#54230f',
          Forme.place(Math.cos(a) * r, 0.0036 - r * 0.12, Math.sin(a) * r * 0.86, 0.8, 0.8, 1.7, 0, a * 1.7)
        ];
      })
    ]),
    2
  ),
  fiFruit = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0058, 8, 6), '#e2632e', Forme.place(0, 0, 0)],
      [Forme.sphere(0.0018, 5, 4), '#5a7a30', Forme.place(0, 0.0054, 0)]
    ]),
    3
  ),
  fiLentille = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 1],
        [0.013, 0.005, 0.7],
        [-0.009, 0.011, 0.62],
        [-0.007, -0.012, 0.75]
      ].map(([x, z, s], i) => [Forme.cylindre(0.0098 * s, 0.0098 * s, 0.0014, 9), i % 2 ? '#6fae4a' : '#8cc45e', Forme.place(x, 0, z)])
    ),
    FIN.feuilles
  ),
  fiJacinthe = Forme.enNombre(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.0085, 7, 4),
        i % 2 ? '#5fa648' : '#79bb58',
        Forme.place(Math.cos(i * 1.257) * 0.0095, 0.0045, Math.sin(i * 1.257) * 0.0095, 1.1, 0.28, 0.85, 0, -i * 1.257, 0.55)
      ]),
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.sphere(0.0028, 5, 4),
        i % 2 ? '#a98be0' : '#c3abee',
        Forme.place(Math.cos(i * 2.4) * 0.003, 0.009 + i * 0.0014, Math.sin(i * 2.4) * 0.003)
      ])
    ]),
    FIN.feuilles
  ),
  fiAile = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.0058, 7, 4), '#ffe14a', Forme.place(k * 0.0052, 0, 0.002, 1, 0.1, 0.85, 0, k * 0.4)],
        [Forme.sphere(0.0045, 6, 4), '#ffd02e', Forme.place(k * 0.004, 0, -0.0035, 0.95, 0.1, 0.85)],
        ...(k > 0 ? [[Forme.sphere(0.001, 5, 4), '#4a3a1c', Forme.place(0, 0, 0, 0.8, 0.8, 4.5)]] : [])
      ]),
      FIN.papillons
    )
  );
const fiTous = [fiPoisson, fiDauphin, fiRadeau, fiFruit, fiLentille, fiJacinthe, ...fiAile];
Z2M.push(...fiTous);
foretInondee.brancher();
