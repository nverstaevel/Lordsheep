/* ================= v405 : de petites carapaces =================
   Les cétoines, comme des gouttes de métal vert, s'endorment dans les fleurs. Une coccinelle monte tout en haut d'une herbe, parce qu'il n'y a plus rien au-dessus, ouvre ses élytres et s'en va.
   Au pied d'un vieil arbre, une assemblée de gendarmes rouges et noirs prend le soleil. Sur l'eau calme du lac, les gyrins tournent, tournent, et ne se cognent jamais. */
class PetitsColeopteres extends Systeme {
  on = 1;
  essai = 7;
  L = null;
  st = { cetoines: 0, envols: 0, dehors: 0, affolees: 0 };

  constructor() {
    super('CTP');
  }

  recommencer() {
    this.L = null;
    this.essai = 7;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const H = roncesEtHaies.L;
    if (!H || !H.length || !ruisseaux.L) return;
    const g = hasardSeme(Math.abs(Math.floor(H[0].p.x * 99991)) + 405);
    this.L = 1;
    this.C = Array.from({ length: CPN.cetoines }, (_, i) =>
      Object.assign(PetitesAiles.naitre(H[i % H.length].p, i, g), { c: H[i % H.length].p, f: null })
    );
    this.H = Array.from({ length: CPN.coccinelles }, (_, i) => {
      const p = Sphere.decaler(H[(i * 2) % H.length].p, 0.045 + 0.01 * i, 1 + i * 2.4, new V3());
      return Object.assign(PetitesAiles.naitre(p, i, g), { b: p, H: 0.075 + 0.02 * g(), st: 'monte', u: g() });
    });
    /* le plus gros arbre des environs */
    const T = arbres
      .filter(t => !t.dead && t.amt > 1.6 && ArbreParArbre.caduc(t) > 0.7 && Sphere.distance(t.p, H[0].p) < 0.9)
      .sort((a, b) => b.amt - a.amt)[0];
    this.T = T || null;
    if (T)
      this.G = Array.from({ length: CPN.gendarmes }, (_, i) => {
        const a = 0.8 + (g() - 0.5) * 0.9,
          r = 0.028 + 0.024 * Math.sqrt(g());
        return {
          i,
          a,
          r,
          a0: a,
          r0: r,
          p: Sphere.decaler(T.p, r, a, new V3()),
          h: Sphere.capTire(T.p, g),
          t: 6 * g(),
          k: 0,
          ph: 9 * g(),
          v: 0,
          s: 0.8 + 0.35 * g(),
          but: null
        };
      });
    const l = ruisseaux.L[0];
    this.E = l
      ? {
          l,
          c: l.p || l.c,
          peur: 0,
          n: Array.from({ length: CPN.gyrins }, (_, i) => ({
            i,
            a: i * 2.4,
            r: 0.35 + 0.65 * g(),
            v: 1.6 + 1.6 * g(),
            ph: 9 * g(),
            p: new V3(),
            h: new V3(1, 0, 0)
          }))
        }
      : null;
    if (this.E && !this.E.c) this.E = null;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.L) {
      if (!this.monTour(dt)) return;
      this.essai = 7;
      return this.peupler();
    }
    const s = ArbreParArbre.saison(),
      now = (this.n = (this.n || 0) + dt);
    this.bon = s > 0.45 && s < 2.4;
    if (this.bon) {
      for (const o of this.C) if (Regard.estAutour(o.c, 0.35)) this.cetoine(o, dt, now);
      for (const o of this.H) if (Regard.estAutour(o.b, 0.35)) this.coccinelle(o, dt, now);
    }
    if (this.T && Regard.estAutour(this.T.p, 0.35)) this.gendarmes(dt, s);
    if (this.E && Regard.estAutour(this.E.c, 0.35)) this.tourner(dt, now, s);
  }

  cetoine(o, dt, now) {
    o.t -= dt;
    if (o.st === 'dort') {
      if (o.f) {
        o.p.copy(o.f.p);
        o.y = Planete.rayonDuSol(o.f.p) + 0.1 * o.f.sc * Math.min(1, o.f.b * 1.2) + 0.002;
      }
      if (o.t > 0 || Horloge.faitNuit(o.p) || Planete.pleut(o.p)) return;
      o.st = 'cherche';
    }
    if (o.st !== 'vole') {
      const x = PetitesAiles.fleur(o.c, 0.13);
      if (!x) {
        o.k = 0;
        o.t = 4;
        return;
      }
      o.k = 1;
      o.f = x.f;
      o.q.copy(x.p);
      o.yq = x.y + 0.002;
      o.st = 'vole';
      return;
    }
    if (PetitesAiles.voler(o, dt, now, 0.07, 0.35, 0)) {
      o.st = 'dort';
      o.t = rnd(14, 34);
      this.st.cetoines++;
    }
  }

  coccinelle(o, dt, now) {
    o.t -= dt;
    if (o.st === 'monte') {
      o.u = Math.min(1, o.u + (Horloge.faitNuit(o.b) ? 0 : dt * 0.055));
      if (o.u >= 1) {
        o.st = 'hesite';
        o.t = 3.2;
      }
    } else if (o.st === 'hesite') {
      if (o.t > 0 || Planete.pleut(o.b)) return;
      o.st = 'vole';
      o.p.copy(o.b);
      o.y = Planete.rayonDuSol(o.b) + o.H;
      const q = Sphere.autourDe(o.b, 0.16, Planete.convientAuxCerfs, 10) || o.b;
      o.q.copy(q);
      o.yq = Planete.rayonDuSol(q) + 0.004;
      this.st.envols++;
    } else if (PetitesAiles.voler(o, dt, now, 0.05, 0.5, 0.03)) {
      /* une autre herbe, tout en bas */
      o.st = 'monte';
      o.u = 0;
      o.b = o.q.clone();
    }
  }

  /* ils sortent au soleil, se promènent de quelques pas, se touchent du bout des antennes, rentrent sous l'écorce */
  gendarmes(dt, s) {
    const T = this.T,
      dehors = s > 0.15 && s < 2.75 && T.p.dot(directionDuSoleil) > 0.12 && !Planete.pleut(T.p);
    if (dehors && !this.deh) this.st.dehors++;
    this.deh = dehors;
    for (const o of this.G) {
      o.t -= dt;
      o.v = 0;
      const r = dehors ? o.r : 0.012;
      if (dehors && o.t <= 0) {
        o.t = rnd(3, 11);
        o.a = o.a0 + rnd(-0.22, 0.22);
        o.r = clamp(o.r0 + rnd(-0.008, 0.01), 0.022, 0.066);
      }
      Sphere.decaler(T.p, r, o.a, _cqA);
      const d = Sphere.distance(o.p, _cqA);
      if (d > 0.0015) {
        _cqB.copy(_cqA).addScaledVector(o.p, -o.p.dot(_cqA)).normalize();
        o.h
          .lerp(_cqB, Math.min(1, dt * 5))
          .addScaledVector(o.p, -o.h.dot(o.p))
          .normalize();
        o.p.addScaledVector(o.h, Math.min(d, dt * 0.005)).normalize();
        o.v = 1;
      }
      o.k = clamp(o.k + (dehors || d > 0.002 ? dt : -dt), 0, 1);
    }
  }

  /* chacun son cercle ; une ombre, une vague, et tous s'affolent */
  tourner(dt, now, s) {
    const E = this.E;
    E.la = s > 0.3 && s < 2.6 && !Horloge.faitNuit(E.c);
    if (!E.la) return;
    E.peur = Math.max(0, E.peur - dt * 0.35);
    if ((E.t = (E.t ?? 9) - dt) <= 0) {
      E.t = rnd(12, 30);
      E.peur = 1;
      this.st.affolees++;
    }
    Sphere.decaler(E.c, 0.011, now * 0.05, _cqC);
    for (const o of E.n) {
      o.a += dt * o.v * (1 + 2.6 * E.peur) * (o.i % 3 ? 1 : -1);
      const r = (0.006 + 0.0125 * o.r) * (1 + 0.5 * E.peur) + 0.0016 * Math.sin(now * 2.3 + o.ph);
      Sphere.decaler(_cqC, r, o.a, _cqA);
      _cqB.copy(_cqA).sub(o.p).addScaledVector(o.p, -o.p.dot(_cqA));
      if (_cqB.lengthSq() > 1e-13) o.h.copy(_cqB.normalize());
      o.p.copy(_cqA);
    }
  }

  dessiner(rdt, now) {
    for (const m of cpTous) m.count = 0;
    if (!this.L || relief.play || positionDeVue.d > 16) return;
    if (this.bon) {
      for (const o of this.C) {
        if (!o.k || o.st === 'cherche' || !Regard.estAutour(o.p, 0.3) || Regard.estCache(o.p)) continue;
        const vol = o.st === 'vole';
        Dessin.repereEn(o.p, o.h, o.y + 0.002, 3, vol ? -0.35 : 0.25, 0.04 * Math.sin(now * 2 + o.ph));
        _cqM.copy(_zM);
        Dessin.ajouter(cpCetoine, _cqM);
        if (vol) this.ailes(now, 1.5, o.ph);
      }
      for (const o of this.H) {
        if (!Regard.estAutour(o.b, 0.3)) continue;
        const y0 = Planete.rayonDuSol(o.b),
          pli = 0.14 * Math.sin(now * 1.2 + o.ph) * leVent;
        if (o.st !== 'vole') {
          Dessin.repereEn(o.b, o.h, y0 - 0.003, 1, pli);
          _zM.scale(_cqA.set(1, o.H / 0.08, 1));
          Dessin.ajouter(cpHerbe, _zM);
        }
        const vol = o.st === 'vole',
          y = vol ? o.y : y0 + o.H * Math.max(0.05, o.u) - 0.001,
          ouvre = vol ? 1 : o.st === 'hesite' ? adoucirEntre(1.2, 0.2, o.t) : 0;
        Dessin.repereEn(
          vol ? o.p : o.b,
          o.h,
          y,
          1.7,
          vol ? -0.3 : o.st === 'hesite' ? -0.5 : -1.5,
          0,
          o.st === 'hesite' ? Math.sin(now * 1.6) : 0
        );
        _cqM.copy(_zM);
        Dessin.ajouter(cpCocci, _cqM);
        for (const k of [1, -1])
          Dessin.ajouter(
            k > 0 ? cpElytreD : cpElytreG,
            Dessin.attacher(_cqN, _cqM, k * 0.0004, 0.0012, 0.0014, 0.5 * ouvre, k * 1.15 * ouvre, 0)
          );
        if (ouvre > 0.7) this.ailes(now, 1, o.ph);
      }
    }
    if (this.T && Regard.estAutour(this.T.p, 0.3))
      for (const o of this.G) {
        if (o.k < 0.05 || Regard.estCache(o.p)) continue;
        Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) + 0.002, 2.9 * o.s * o.k, 0, 0, o.v ? 0.1 * Math.sin(now * 19 + o.ph) : 0);
        Dessin.ajouter(cpGendarme, _zM);
      }
    const E = this.E;
    if (E && E.la && Regard.estAutour(E.c, 0.3))
      for (const o of E.n) {
        const y = R * (1 + E.l.lv) + 0.017;
        Dessin.repereEn(o.p, o.h, y + 0.001, 2.4);
        Dessin.ajouter(cpGyrin, _zM);
        Dessin.repereEn(o.p, o.h, y + 0.0004, 2.4);
        Dessin.ajouter(cpSillage, _zM);
      }
  }

  ailes(now, s, ph) {
    for (const k of [1, -1]) {
      Dessin.attacher(_cqN, _cqM, k * 0.0008, 0.0013, 0.0004, 0, k > 0 ? -0.2 : Math.PI + 0.2, 0.25 + 0.7 * Math.sin(now * 60 + ph));
      _cqN.scale(_cqA.setScalar(s));
      Dessin.ajouter(cpVoile, _cqN);
    }
  }

  raconter(L) {
    if (!this.L || positionDeVue.d > 15) return;
    const v = (p, o, t) => Regard.estAutour(p, 0.12) && L.push({ k: 'lieu', p, o, t });
    if (this.bon) {
      for (const o of this.C)
        if (o.k) v(o.p, o, o.st === 'dort' ? 'Une cétoine dort dans sa fleur, comme une goutte de métal' : 'Une cétoine cherche où tomber');
      for (const o of this.H)
        v(
          o.st === 'vole' ? o.p : o.b,
          o,
          o.st === 'hesite'
            ? 'Tout en haut. Et maintenant ?'
            : o.st === 'vole'
              ? 'La coccinelle s’en va'
              : 'Une coccinelle monte. C’est toujours vers le haut'
        );
    }
    if (this.T && this.deh) v(this.T.p, this.G, 'Les gendarmes tiennent leur assemblée au soleil');
    if (this.E && this.E.la)
      v(
        this.E.c,
        this.E,
        this.E.peur > 0.4
          ? 'Une ombre a passé. Les gyrins tournent plus vite'
          : 'Les gyrins tournent sans se cogner. Ils ont des yeux dessus et des yeux dessous'
      );
  }
}
const petitsColeopteres = new PetitsColeopteres();
const CPN = SUR_TELEPHONE
  ? { cetoines: 3, coccinelles: 3, gendarmes: 12, gyrins: 8 }
  : { cetoines: 5, coccinelles: 4, gendarmes: 20, gyrins: 13 };
const _cqA = new V3(),
  _cqB = new V3(),
  _cqC = new V3(),
  _cqM = new THREE.Matrix4(),
  _cqN = new THREE.Matrix4();
const cpPattes = (l, c, y = 0) =>
  [1, -1].flatMap(k =>
    [0.9, 0, -0.9].map(z =>
      Forme.branche(Forme.point(k * 0.0008, y + 0.0003, z * 0.0011), Forme.point(k * l, y - 0.0007, z * 0.002), 0.00024, 0.00012, c)
    )
  );
const cpCetoine = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0022, 10, 7), '#2f9a56', Forme.place(0, 0.0008, -0.0006, 1, 0.68, 1.25)],
      [Forme.sphere(0.0017, 9, 6), '#48b866', Forme.place(0, 0.0009, 0.0018, 1.05, 0.7, 0.8)],
      [Forme.sphere(0.0008, 6, 5), '#246f44', Forme.place(0, 0.0005, 0.0034, 1, 0.8, 1)],
      [Forme.sphere(0.001, 7, 5), '#c4f08c', Forme.place(-0.0007, 0.002, -0.0004, 0.6, 0.2, 1.3)],
      ...[-0.0009, 0.001].map((x, i) => [
        Forme.sphere(0.0004, 5, 3),
        '#f2f4d8',
        Forme.place(x, 0.0021 - 0.0003 * i, -0.0016, 1.3, 0.3, 0.6)
      ]),
      ...cpPattes(0.003, '#1f5236')
    ]),
    CPN.cetoines,
    0.0003
  ),
  cpCocci = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0013, 8, 6), '#1c181a', Forme.place(0, 0.0005, -0.0002, 1, 0.7, 1.15)],
      [Forme.sphere(0.0009, 7, 5), '#1c181a', Forme.place(0, 0.0006, 0.0016, 1.1, 0.75, 0.7)],
      ...[1, -1].map(k => [Forme.sphere(0.0003, 5, 3), '#ffffff', Forme.place(k * 0.0006, 0.0011, 0.0019)]),
      ...cpPattes(0.0021, '#1c181a')
    ]),
    CPN.coccinelles
  ),
  cpLElytre = k =>
    Forme.enNombre(
      Forme.assembler([
        [
          new THREE.SphereGeometry(0.0016, 7, 6, k > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI * 0.55),
          '#dc3222',
          Forme.place(-k * 0.0004, -0.0008, -0.0016, 1.02, 0.95, 1.2)
        ],
        ...[
          [0.0006, 0.0006, -0.0008],
          [0.0011, 0.0002, -0.0017],
          [0.0005, 0.0005, -0.0024]
        ].map(([x, y, z]) => [Forme.sphere(0.0003, 5, 3), '#1c181a', Forme.place(k * x - k * 0.0002, y - 0.0001, z, 1, 0.6, 1)])
      ]),
      CPN.coccinelles
    ),
  cpElytreD = cpLElytre(1),
  cpElytreG = cpLElytre(-1),
  cpGendarme = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0017, 9, 6), '#d63a22', Forme.place(0, 0.0004, -0.0006, 0.82, 0.42, 1.5)],
      [Forme.sphere(0.001, 7, 5), '#1c181a', Forme.place(0, 0.0004, 0.0021, 1, 0.6, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0004, 6, 4), '#1c181a', Forme.place(k * 0.0007, 0.0011, -0.0006, 1, 0.3, 1)],
        [Forme.sphere(0.0002, 5, 3), '#1c181a', Forme.place(k * 0.0006, 0.0011, 0.0006, 1, 0.4, 1)],
        [Forme.sphere(0.0007, 6, 4), '#1c181a', Forme.place(k * 0.0004, 0.001, -0.0023, 0.9, 0.25, 0.9)],
        Forme.branche(Forme.point(k * 0.0004, 0.0005, 0.0027), Forme.point(k * 0.0014, 0.0008, 0.0046), 0.00014, 0.0001, '#1c181a')
      ]),
      ...cpPattes(0.0026, '#1c181a')
    ]),
    CPN.gendarmes
  ),
  cpGyrin = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0013, 8, 6), '#20242c', Forme.place(0, 0, 0, 0.85, 0.5, 1.5)],
      [Forme.sphere(0.0006, 6, 4), '#a8bccc', Forme.place(-0.0003, 0.0005, 0.0002, 0.6, 0.25, 1.5)]
    ]),
    CPN.gyrins
  ),
  cpSillage = Forme.enNombre(
    Forme.assembler(
      [1, -1].map(k => Forme.branche(Forme.point(k * 0.0008, 0, 0.001), Forme.point(k * 0.004, 0, -0.0085), 0.00035, 0.0001, '#ffffff'))
    ),
    CPN.gyrins
  ),
  cpVoile = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.001, 8, 3), '#e8e2d2', Forme.place(0.0026, 0, 0, 2.6, 0.05, 1)]]),
    (CPN.cetoines + CPN.coccinelles) * 2,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })
  ),
  cpHerbe = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.08, 0), 0.0011, 0.0005, '#7fa04c'),
      Forme.branche(Forme.point(0, 0.004, 0), Forme.point(0.02, 0.046, -0.006), 0.0014, 0.0003, '#8fb256'),
      Forme.branche(Forme.point(0, 0.004, 0), Forme.point(-0.016, 0.052, 0.007), 0.0013, 0.0003, '#7fa04c')
    ]),
    CPN.coccinelles
  );
const cpTous = [cpCetoine, cpCocci, cpElytreD, cpElytreG, cpGendarme, cpGyrin, cpSillage, cpVoile, cpHerbe];
Z2M.push(cpCocci, cpElytreD, cpElytreG, cpGendarme, cpGyrin, cpSillage, cpVoile, cpHerbe);
petitsColeopteres.brancher();
