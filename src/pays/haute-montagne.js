/* ================= v200 : la haute montagne =================
   Au-dessus des sapins, la montagne vit à son rythme. L'été, l'alpage fleurit et quelques névés résistent ; les bouquetins vont lécher le sel des parois, les chocards jouent dans le vent.
   Le matin, les nuages restent en bas. Et l'hiver, très loin, une pente se décroche. */
class HauteMontagne extends Systeme {
  on = 0;
  L = [];
  F = [];
  N = [];
  C = [];
  T = null;
  A = null;
  B = [];
  W = [];
  st = {};
  vt = 0;
  at = 60;
  bt = 40;
  gt = 30;

  constructor() {
    super('HTM');
  }

  centreDuPays() {
    return this.m && this.m.top;
  }

  recommencer() {
    for (const m of haAll) m.count = 0;
    haNev.visible = haNap.visible = false;
    for (const s of [...haBru, ...haPou]) s.visible = false;
    Object.assign(this, {
      on: 0,
      F: [],
      N: [],
      C: [],
      T: null,
      A: null,
      W: [],
      st: {},
      vt: 0,
      at: rnd(25, 60),
      bt: rnd(30, 60),
      gt: 20,
      m: null,
      nk: -1
    });
    if (!relief.on || !ruisseauxVivants.m) return;
    const m = (this.m = ruisseauxVivants.m),
      t = m.top;
    this.on = 1;
    const pres = (r0, r1, f, n = 60) => {
      for (let i = 0; i < n; i++) {
        const q = Sphere.decaler(t, rnd(r0, r1), rnd(0, TAU), new V3());
        if (f(q)) return q;
      }
      return null;
    };
    for (let i = 0; i < HAN.f;) {
      const g = pres(
          0.06,
          0.3,
          q => Planete.altitude(q) > 0.1 && Planete.altitude(q) < 0.25 && Planete.pente(q) < 1.2 && !Planete.estMouille(q, 0.008),
          200
        ),
        k = i % 3;
      i += 7;
      if (!g) continue;
      for (let j = 0; j < 7; j++) {
        const q = Sphere.decaler(g, rnd(0.002, 0.026), rnd(0, TAU), new V3());
        if (
          Planete.altitude(q) > 0.09 &&
          Planete.pente(q) < 1.5 &&
          !Planete.estMouille(q, 0.006) &&
          !relief.B.some(b => Sphere.distance(b.p, q) < 0.016) &&
          !relief.S.some(b => Sphere.distance(b.p, q) < 0.01)
        )
          this.F.push({ p: q, h: Sphere.capAuHasard(q), k, s: rnd(0.85, 1.3), f: rnd(0, 9) });
      }
    }
    /* les névés tiennent dans les creux, là où la courbure retient la neige */
    for (let i = 0; i < HAN.n; i++) {
      let b = null,
        bs = -9;
      for (let k = 0; k < 60; k++) {
        const q = Sphere.decaler(t, rnd(0.03, 0.2), rnd(0, TAU), new V3()),
          h = Planete.altitude(q);
        if (h < 0.15 || Planete.pente(q) > 1.45 || this.N.some(o => Sphere.distance(o.p, q) < 0.035)) continue;
        let c = 0;
        for (let j = 0; j < 6; j++) c += Planete.altitude(Sphere.decaler(q, 0.016, j * 1.05, _ha1));
        const s = (c / 6 - h) * 60 + h * 3;
        if (s > bs) {
          bs = s;
          b = q;
        }
      }
      if (b) this.N.push({ p: b, r: rnd(0.009, 0.017), f: rnd(0, 6) });
    }
    for (let i = 0; i < HAN.c; i++)
      this.C.push({ i, p: Sphere.decaler(t, 0.05, i, new V3()), h: Sphere.capAuHasard(t), y: 1, ph: rnd(0, 9), v: new V3() });
    this.co = { a: 0, pose: 0, t: 12, c: t.clone() };
    this.P = pres(0.03, 0.17, q => Planete.altitude(q) > 0.16 && haPente(q, 1.5, 2.6), 200);
    if (this.P) this.T = { p: this.P.clone(), h: Sphere.capAuHasard(this.P), t: 0, o: 0, g: null };
    this.S = pres(0.03, 0.16, q => eaRoc(q) && haPente(q, 1.5, 2.25), 260);
    for (let i = 0; i < haBru.length; i++) {
      const a = (i / haBru.length) * TAU;
      this.W.push({ a, d: rnd(0.15, 0.27), f: rnd(0, 9), s: rnd(0.9, 1.4) });
    }
    this.nappe();
  }

  vivre(dt) {
    if (!this.on || relief.play || !enContemplation()) return;
    const t = this.m.top,
      s = t.dot(directionDuSoleil),
      jour = s > 0.05,
      pres = Regard.estAutour(t, 0.55);
    if (!pres) return;
    this.vivreAval(dt);
    const WE = orages.ev && ['orage', 'blizzard'].includes(orages.ev.k) && orages.vis > 0.4,
      C = this.co;
    /* les chocards : une seule volée, qui se laisse tomber et remonte */
    C.a += dt * 0.42;
    C.t -= dt;
    if (!jour || WE) {
      C.pose = 1;
      C.t = 6;
    } else if (C.t <= 0) {
      C.pose = C.pose ? 0 : 1;
      C.t = C.pose ? rnd(8, 14) : rnd(22, 40);
      if (!C.pose) {
        C.c.copy(Sphere.decaler(t, rnd(0, 0.07), rnd(0, TAU), _ha1));
        if (Regard.estAutour(t, 0.2)) Sons.voix('chocard', C.c, '', 0.6);
      }
    }
    for (const o of this.C) {
      const u = C.a + o.i * 0.19,
        r = 0.05 + 0.03 * Math.sin(C.a * 0.7 + o.i),
        q = C.pose ? (o.pl = o.pl || Sphere.decaler(t, 0.006 + 0.0045 * o.i, o.i * 2.4, new V3())) : Sphere.decaler(C.c, r, u, _ha1),
        d = Sphere.distance(q, o.p);
      if (d > 0.0012) {
        _ha2.copy(q).addScaledVector(o.p, -o.p.dot(q)).normalize();
        o.h.lerp(_ha2, Math.min(1, dt * 4)).normalize();
        o.p.addScaledVector(_ha2, Math.min(d, dt * (0.02 + d * 1.4))).normalize();
      }
      const pl = Math.max(0, Math.sin(C.a * 1.3 + o.i * 0.22)),
        sol = Planete.rayonDuSol(o.p),
        y = C.pose && d < 0.004 ? sol + 0.018 : Planete.rayonDuSol(this.m.top) + 0.35 - 0.75 * pl * pl;
      o.r = o.r === undefined ? y : o.r + (Math.max(sol + (C.pose ? 0.018 : 0.16), y) - o.r) * Math.min(1, dt * 2.6);
      o.pose = C.pose && d < 0.004 && o.r < sol + 0.05;
      o.pi = clamp(pl, 0, 1);
    }
    if (!C.pose && Regard.estAutour(t, 0.16) && positionDeVue.d < 17 && !C.vu) {
      C.vu = 1;
      this.noterVu('chocardjeu', C.c);
    }
    if (C.pose) C.vu = 0;
    const T = this.T;
    if (T && jour) {
      T.t -= dt;
      if (T.t <= 0) {
        const g = Sphere.decaler(this.P, rnd(0.002, 0.016), rnd(0, TAU), new V3());
        if (haPente(g, 1.2, 2.8)) T.g = g;
        T.t = rnd(1.4, 3.2);
        T.o = 1;
      }
      T.o = Math.max(0, T.o - dt * 2.2);
      if (T.g) {
        const d = Sphere.distance(T.g, T.p);
        if (d > 0.0006) {
          _ha2.copy(T.g).addScaledVector(T.p, -T.p.dot(T.g)).normalize();
          T.h.lerp(_ha2, Math.min(1, dt * 7)).normalize();
          T.p.addScaledVector(_ha2, Math.min(d, dt * 0.009)).normalize();
        } else T.g = null;
      }
    }
    /* le sel de la paroi */
    if (jour && (this.bt -= dt) <= 0 && this.S) {
      this.bt = rnd(70, 130);
      const x = ruisseauxVivants.X.find(
        x =>
          !x.mom &&
          x.st !== 'fuite' &&
          x.st !== 'rest' &&
          x.k < 0 &&
          !(ruisseauxVivants.duel && (ruisseauxVivants.duel.a === x || ruisseauxVivants.duel.b === x))
      );
      if (x) {
        x.st = 'go';
        x.g = this.S;
        x.gn = 0;
        this.x = x;
        this.xt = 60;
      }
    }
    if (this.x) {
      this.xt -= dt;
      if (Sphere.distance(this.x.p, this.S) < 0.034) {
        this.noterVu('paroi', this.x.p);
        this.x.st = 'look';
        this.x.t = 12;
        this.x.sel = 12;
        this.y = this.x;
        this.x = null;
      } else if (this.xt <= 0) this.x = null;
    }
    if (this.y && (this.y.sel -= dt) <= 0) this.y = null;
    /* le gypaète longe la falaise */
    if ((this.gt -= dt) <= 0) {
      this.gt = rnd(60, 110);
      const j = cercleDeVie.on && cercleDeVie.J;
      if (j && j.st === 'vol' && jour) {
        j.c.copy(Sphere.decaler(t, 0.06, rnd(0, TAU), _ha1));
      }
    }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1.3;
      if (positionDeVue.d < 15.5 && Regard.estAutour(t, 0.2)) {
        Carnet.inscrire('chocard');
        if (T && positionDeVue.d < 14.5 && Regard.estAutour(T.p, 0.09)) Carnet.inscrire('tichodrome');
        if (this.kf > 0.5) {
          Carnet.inscrire('edelweiss');
          Carnet.inscrire('gentiane');
          Carnet.inscrire('rhododendron');
        }
        if (ecosysteme.si === 1 && this.N.length) Carnet.inscrire('neve');
        if (this.kb > 0.55 && !this.vb) {
          this.vb = 1;
          this.noterVu('merdenuages', t);
        }
        if (this.kb < 0.1) this.vb = 0;
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of haAll) m.count = 0;
    const vc = contemplation.vc,
      vu = this.on && enContemplation() && Regard.estAutour(this.m.top, 0.85) && !(plongee.on && plongee.k > 0.95);
    haNev.visible = !!vu && this.N.length > 0;
    if (!vu) {
      haNap.visible = false;
      for (const s of [...haBru, ...haPou]) s.visible = false;
      return;
    }
    this.neiger();
    const s = this.m.top.dot(directionDuSoleil),
      jour = clamp((s + 0.12) / 0.3, 0, 1);
    const kf =
      ecosysteme.si === 0
        ? clamp((ecosysteme.f - 0.4) * 3, 0, 1)
        : ecosysteme.si === 1
          ? 1
          : ecosysteme.si === 2
            ? clamp(1 - ecosysteme.f * 3, 0, 1)
            : 0;
    this.kf = kf;
    if (kf > 0.03 && positionDeVue.d < 18.5)
      for (const o of this.F) {
        if (o.p.dot(vc) < 0.8 || Planete.altitude(o.p) > texturesSol.value - 0.005) continue;
        Dessin.repereEn(
          o.p,
          Dessin.tourDeFace(o.p, o.h),
          grF(o.p) - 0.002,
          1.65 * o.s * kf,
          0.06 * leVent * Math.sin(now * 1.8 + o.f),
          0.06 * leVent * Math.sin(now * 1.4 + o.f)
        );
        Dessin.ajouter(haFl[o.k], _zM);
      }
    if (positionDeVue.d < 20) {
      for (const o of this.C) {
        if (!o.r) continue;
        if (!o.vp) o.vp = o.p.clone();
        else Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 9));
        Dessin.repereEn(o.vp, Dessin.tourDeFace(o.vp, o.h), o.r, 1.35, o.pose ? -0.1 : 0.7 * (o.pi || 0) - 0.15, o.pose ? 0 : -0.35);
        _haA.copy(_zM);
        Dessin.ajouter(haCho, _haA);
        if (o.pose) {
          for (const k of [1, -1]) {
            Dessin.attacher(_haB, _haA, k * 0.008, 0.008, -0.004, 0, k > 0 ? 1.3 : Math.PI - 1.3, -0.1);
            _haB.scale(_ha1.set(0.62, 1, 0.8));
            Dessin.ajouter(haChA, _haB);
          }
        } else
          for (const k of [1, -1]) {
            const f = (o.pi || 0) > 0.35 ? -0.1 : 0.55 * Math.sin(now * 9 + o.ph);
            Dessin.attacher(_haB, _haA, k * 0.01, 0.006, 0.002, 0, k > 0 ? (o.pi || 0) * 0.7 : Math.PI - (o.pi || 0) * 0.7, f + 0.12);
            Dessin.ajouter(haChA, _haB);
          }
      }
      const T = this.T;
      if (T && positionDeVue.d < 16) {
        if (!T.vp) T.vp = T.p.clone();
        else Dessin.suivreLeSol(T.vp, T.p, Math.min(1, rdt * 10));
        /* il se tient contre la pente */ const e = 0.004,
          up =
            (Planete.altitude(Sphere.decalerVers(T.vp, T.h, e)) - Planete.altitude(Sphere.decalerVers(T.vp, _ha1.copy(T.h).negate(), e))) /
            (2 * e);
        Dessin.repereEn(T.vp, Dessin.tourDeFace(T.vp, T.h), Planete.rayonDuSol(T.vp) + 0.02, 1.25, -Math.atan(clamp(up, -2.5, 2.5)) * 0.85);
        _haA.copy(_zM);
        Dessin.ajouter(haTic, _haA);
        const w = 0.12 + 0.9 * Math.sin(Math.PI * Math.min(1, T.o * 1.02)) * Math.abs(Math.sin(now * 11));
        for (const k of [1, -1]) {
          Dessin.attacher(_haB, _haA, k * 0.008, 0.007, 0.002, 0, k > 0 ? 1.15 * (1 - w) : Math.PI - 1.15 * (1 - w), 0.1);
          Dessin.ajouter(haTiA, _haB);
        }
      }
    }
    if (this.y && this.y.sel > 0) this.y.pit = 0.32 + 0.07 * Math.sin(now * 5);
    /* la mer de nuages : les vallées restent en dessous */
    const kb =
      clamp(1 - Math.abs(s - 0.12) / 0.26, 0, 1) *
      (ecosysteme.si === 2 ? 1 : ecosysteme.si === 1 ? 0.55 : ecosysteme.si === 0 ? 0.7 : 0.4) *
      (Planete.pleut(this.m.top) ? 0 : 1) *
      clamp((24 - positionDeVue.d) / 5, 0, 1) *
      (sousLaTerre.on || (vieNocturne.on && vieNocturne.k > 0.5) ? 0 : 1);
    this.kb = (this.kb || 0) + (kb - (this.kb || 0)) * Math.min(1, rdt * 0.6);
    haNap.visible = this.kb > 0.02;
    haNap.material.opacity = 0.92 * this.kb;
    haNap.material.color
      .setHex(0xffffff)
      .lerp(_haK.set('#ffdcc8'), clamp(1 - Math.abs(s - 0.08) / 0.2, 0, 0.6))
      .lerp(_haK.set('#8a98c4'), 1 - jour);
    haBru.forEach((b, i) => {
      const w = this.W[i];
      b.visible = !!w && this.kb > 0.02;
      if (!b.visible) return;
      Sphere.decaler(this.m.top, w.d, w.a + now * 0.006, _ha1);
      b.position.copy(_ha1).multiplyScalar(R * 1.115 + 0.05 * Math.sin(now * 0.17 + w.f));
      b.scale.set(3.1 * w.s, 1.05 * w.s, 1);
      b.material.opacity = 0.72 * this.kb * (0.8 + 0.2 * Math.sin(now * 0.2 + w.f));
      b.material.color
        .setHex(0xffffff)
        .lerp(_haK.set('#ffd8c0'), clamp(1 - Math.abs(s - 0.08) / 0.2, 0, 0.8))
        .lerp(_haK.set('#7a88b8'), 1 - jour);
    });
    /* le nuage de poudreuse */
    const A = this.A;
    haPou.forEach((b, i) => {
      b.visible = false;
      if (!A) return;
      const v = clamp(A.t / A.T, 0, 1),
        u = v - i * 0.045 * (1 - 0.3 * v),
        q = A.t - A.T,
        k = u < 0 ? 0 : Math.min(1, u * 5) * clamp(1 - (q - i * 0.12) / 5, 0, 1);
      if (k < 0.02) return;
      const x = Math.min(0.999, u) * (A.P.length - 1),
        j = Math.floor(x);
      _ha1
        .copy(A.P[j])
        .lerp(A.P[Math.min(A.P.length - 1, j + 1)], x - j)
        .normalize();
      Sphere.decaler(_ha1, 0.006 * (i % 3), i * 2.1, _ha2);
      b.visible = true;
      b.position.copy(_ha2).multiplyScalar(Planete.rayonDuSol(_ha2) + 0.07 + 0.1 * u + 0.05 * Math.max(0, q));
      const z = 0.28 + 0.75 * u + 0.12 * Math.max(0, q);
      b.scale.set(z * 1.25, z * 0.95, 1);
      b.material.opacity = 0.85 * k;
      b.material.color.set(i % 3 === 1 ? '#a9bfda' : '#ffffff').lerp(_haK.set('#8a9ac8'), 1 - jour);
      if (i % 3 === 1) b.position.addScaledVector(_ha2, -0.06);
      b.renderOrder = i % 3 === 1 ? 1 : 2;
    });
    if (A)
      for (let i = 0; i < 30; i++) {
        const v = A.t / A.T,
          u = v - (i % 10) * 0.035,
          q = A.t - A.T,
          k = u < 0 ? 0 : Math.min(1, u * 6) * clamp(1 - (q - (i % 7) * 0.35) / 3.2, 0, 1);
        if (k < 0.03) continue;
        const x = clamp(u, 0, 0.999) * (A.P.length - 1),
          j = Math.floor(x);
        _ha1
          .copy(A.P[j])
          .lerp(A.P[Math.min(A.P.length - 1, j + 1)], x - j)
          .normalize();
        Sphere.decaler(_ha1, (0.005 + 0.024 * clamp(u, 0, 1)) * ((i * 0.618) % 1), i * 2.4 + v * 2, _ha2);
        Dessin.repereEn(
          _ha2,
          Dessin.tourDeFace(_ha2, this.m.top),
          Planete.rayonDuSol(_ha2) + 0.05 + 0.1 * ((i * 0.37) % 1) * (0.4 + clamp(u, 0, 1)) + 0.04 * Math.sin(now * 5 + i),
          k * (0.2 + 0.42 * clamp(u, 0, 1)) * (0.7 + 0.6 * ((i * 0.73) % 1)),
          now * 0.9 + i,
          i
        );
        Dessin.ajouter(haBou, _zM);
      }
    for (const m of haAll) {
      m.instanceMatrix.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play || positionDeVue.d > 19) return;
    const c = this.C[0];
    for (const o of this.C)
      L.push({
        k: 'chocard',
        p: o.p,
        o,
        t: o.pose ? 'Les chocards se reposent sur la cime' : 'Les chocards se laissent tomber, pour le plaisir de remonter'
      });
    if (positionDeVue.d < 15 && this.T)
      L.push({ k: 'tichodrome', p: this.T.p, o: this.T, t: 'Un tichodrome : gris comme la pierre, jusqu’à ce qu’il ouvre l’aile' });
    if (positionDeVue.d < 14.5) {
      if (this.kf > 0.5)
        for (const f of this.F)
          L.push({
            k: ['edelweiss', 'gentiane', 'rhododendron'][f.k],
            p: f.p,
            t: ['Un edelweiss, en laine blanche', 'Une gentiane, plus bleue que le ciel', 'Un rhododendron, tout rose'][f.k]
          });
      if (ecosysteme.si === 1 || ecosysteme.si === 2)
        for (const n of this.N) L.push({ k: 'neve', p: n.p, t: 'Un névé : la neige de l’hiver dernier' });
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    L.push({ k: 'chocard', p: this.m.top, d: 14.6, w: this.kb > 0.5 ? 24 : 8 });
    if (this.A) L.push({ k: 'avalanche', p: this.A.P[3], d: 17, w: 60 });
    if (this.y) L.push({ k: 'paroi', p: this.y.p, d: 13, w: 30 });
    if (this.kf > 0.6 && this.F.length) L.push({ k: 'edelweiss', p: this.F[0].p, d: 12.6, w: 8 });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  nappe() {
    const A = haNap.geometry.attributes,
      t = this.m.top;
    let n = 0;
    for (let i = 0; i <= haNaG.r; i++)
      for (let j = 0; j < haNaG.a; j++) {
        const u = i / haNaG.r,
          q = Sphere.decaler(t, Math.max(1e-4, u * haNaG.d), (j / haNaG.a) * TAU, _ha1),
          w = noise(q.x * 7 + 3, q.y * 7, q.z * 7 + 8),
          f = noise(q.x * 17, q.y * 17 + 5, q.z * 17),
          r = R * (1.108 + 0.016 * w + 0.01 * f);
        A.position.setXYZ(n, q.x * r, q.y * r, q.z * r);
        const l = 0.9 + 0.16 * f + 0.1 * w;
        A.color.setXYZW(n++, l, l, Math.min(1.05, l + 0.04), clamp((1 - u) * 2.6, 0, 1) * clamp(0.98 + 1.2 * w + 0.5 * f, 0, 1));
      }
    A.position.needsUpdate = A.color.needsUpdate = true;
  }

  /* ce qu'il reste de neige l'été ; et le dépôt de la dernière avalanche */
  neiger() {
    const f = ecosysteme.f,
      k = ecosysteme.si === 0 ? 1.25 - 0.3 * f : ecosysteme.si === 1 ? 0.95 - 0.45 * f : ecosysteme.si === 2 ? 0.5 + 0.8 * f : 1.3,
      d = this.D,
      kk = Math.round(k * 12) + (d ? Math.round(d.k * 12) * 100 : 0);
    if (kk === this.nk) return;
    this.nk = kk;
    const A = haNev.geometry.attributes;
    let n = 0;
    const put = (q, y, c) => {
      const r = Planete.rayonDuSol(q) + y;
      A.position.setXYZ(n, q.x * r, q.y * r, q.z * r);
      A.normal.setXYZ(n, q.x, q.y, q.z);
      _haK.set(c);
      A.color.setXYZ(n++, _haK.r, _haK.g, _haK.b);
    };
    for (const o of [...this.N.map(o => ({ ...o, k })), ...(d && d.k > 0.05 ? [{ p: d.p, r: 0.02, f: 2, k: d.k }] : [])]) {
      const v = (j, m) => {
        const a = (j / HAV) * TAU;
        return Sphere.decaler(o.p, o.r * o.k * m * (1 + 0.2 * Math.sin(a * 2 + o.f) + 0.13 * Math.sin(a * 5 + o.f * 3)), a, new V3());
      };
      for (let j = 0; j < HAV; j++) {
        const a = v(j, 1),
          b = v(j + 1, 1),
          e = v(j, 0.8),
          g = v(j + 1, 0.8);
        put(o.p, 0.05, '#ffffff');
        put(e, 0.044, '#ffffff');
        put(g, 0.044, '#ffffff');
        for (const [q, y, c] of [
          [e, 0.044, '#ffffff'],
          [a, 0.012, '#c4d8ea'],
          [b, 0.012, '#c4d8ea'],
          [e, 0.044, '#ffffff'],
          [b, 0.012, '#c4d8ea'],
          [g, 0.044, '#ffffff']
        ])
          put(q, y, c);
      }
    }
    haNev.geometry.setDrawRange(0, n);
    for (const q in A) A[q].needsUpdate = true;
  }

  partir() {
    if (!relief.rec) return null;
    const lim = texturesSol.value + 0.02,
      X = [...ruisseauxVivants.X, ...(alliances.M ? alliances.M.S : []), ...contemplation.walkers, ...betes.flock];
    for (let k = 0; k < 40; k++) {
      const q = Sphere.decaler(this.m.top, rnd(0.012, 0.07), rnd(0, TAU), _ha1);
      let b = -1,
        bd = -1;
      if (Planete.altitude(q) < lim) continue;
      for (let u = 0; u < NU; u++) {
        const d = mtDir[u * 3] * q.x + mtDir[u * 3 + 1] * q.y + mtDir[u * 3 + 2] * q.z;
        if (d > bd) {
          bd = d;
          b = u;
        }
      }
      const P = [];
      for (let i = 0; i < 14; i++) {
        P.push(new V3(mtDir[b * 3], mtDir[b * 3 + 1], mtDir[b * 3 + 2]).normalize());
        if (relief.rec[b] === b || relief.h[b] < 0.06) break;
        b = relief.rec[b];
      }
      if (P.length < 4 || Planete.altitude(P[0]) - Planete.altitude(P[P.length - 1]) < 0.1) continue;
      if (P.some(p => X.some(x => x.p && Sphere.distance(x.p, p) < 0.032))) continue;
      if (k < 30) {
        _ha2.copy(camera.position).normalize();
        if (Sphere.distance(P[P.length - 1], _ha2) > Sphere.distance(this.m.top, _ha2) - 0.02) continue;
      }
      return P;
    }
    return null;
  }

  vivreAval(dt) {
    const o = this;
    if (!o.A) {
      if (o.D) {
        o.D.k = Math.max(0, o.D.k - dt / 160);
        if (o.D.k <= 0.05) o.D = null;
      }
      const froid = ecosysteme.si === 3 || (ecosysteme.si === 0 && ecosysteme.f < 0.4);
      if (!froid || (o.at -= dt) > 0) return;
      o.at = rnd(90, 170);
      if (!Regard.estAutour(o.m.top, 0.5) || positionDeVue.d < 13.2) return;
      const P = this.partir();
      if (!P) return;
      o.A = { P, t: 0, T: 1.8 * P.length, d: 0 };
      Sons.bruit('grondement', P[0]);
      this.noterVu('avalanche', P[Math.floor(P.length / 2)]);
      apresLaVie.marquer('avalanche', P[P.length - 1]);
      for (const x of ruisseauxVivants.X)
        if (x.k < 0 && x.st !== 'fuite') {
          x.st = 'look';
          x.t = 8;
        }
      return;
    }
    const A = o.A;
    A.t += dt;
    if (A.t > A.T && !o.D) o.D = { p: A.P[A.P.length - 1].clone(), k: 1 };
    if (A.t > A.T + 7) o.A = null;
  }
}
const hauteMontagne = new HauteMontagne();
const HAN = SUR_TELEPHONE ? { f: 110, n: 7, c: 7, w: 7, a: 10 } : { f: 190, n: 10, c: 9, w: 11, a: 14 },
  _haA = new THREE.Matrix4(),
  _haB = new THREE.Matrix4(),
  _ha1 = new V3(),
  _ha2 = new V3(),
  _haK = new THREE.Color();

const haFl = [
  Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.022, 4), '#9ab07a', Forme.place(0, 0.011, 0)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.5, 6, 4),
        '#fbfbf4',
        Forme.place(Math.cos(i * 1.047) * 0.0085, 0.023, Math.sin(i * 1.047) * 0.0085, 0.016, 0.004, 0.008, 0, -i * 1.047, 0)
      ]),
      [Forme.sphere(0.5, 6, 4), '#e8d070', Forme.place(0, 0.025, 0, 0.009, 0.006, 0.009)]
    ]),
    HAN.f
  ),
  Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 6, 4), '#6a9a4a', Forme.place(0, 0.003, 0, 0.03, 0.008, 0.03)],
      ...[0, 1, 2].map(i => [
        Forme.cone(0.0085, 0.024, 6),
        i ? '#3a5ad8' : '#2f4ac8',
        Forme.place(Math.cos(i * 2.1) * 0.009, 0.016, Math.sin(i * 2.1) * 0.009, 1, 1, 1, Math.PI)
      ])
    ]),
    HAN.f
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 8, 6), '#5a8a48', Forme.place(0, 0.016, 0, 0.066, 0.042, 0.06)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.sphere(0.5, 6, 4),
        i % 3 ? '#e8588a' : '#f07aa4',
        Forme.place(Math.cos(i * 2.4) * 0.026, 0.03 + 0.004 * (i % 3), Math.sin(i * 2.4) * 0.024, 0.016, 0.013, 0.016)
      ])
    ]),
    HAN.f,
    0.003
  )
];
/* le chocard : noir, le bec jaune, les pattes rouges */
const haCho = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 9, 6), '#1d1e26', Forme.place(0, 0, 0, 0.034, 0.032, 0.074)],
      [Forme.sphere(0.5, 8, 6), '#1d1e26', Forme.place(0, 0.008, 0.038, 0.026, 0.025, 0.028)],
      [Forme.cone(0.0045, 0.02, 5), '#f4c83a', Forme.place(0, 0.006, 0.058, 1, 1, 1, Math.PI / 2 + 0.2)],
      [Forme.boite(0.022, 0.003, 0.042), '#17181f', Forme.place(0, 0.002, -0.05)],
      [Forme.boite(0.004, 0.012, 0.004), '#e8503a', Forme.place(0.007, -0.017, -0.004)],
      [Forme.boite(0.004, 0.012, 0.004), '#e8503a', Forme.place(-0.007, -0.017, -0.004)]
    ]),
    HAN.c,
    0.0035
  ),
  haChA = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(1, 8, 4), '#23242e', Forme.place(0.034, 0, 0.002, 0.038, 0.003, 0.02)],
      ...[0, 1, 2].map(i => [
        Forme.sphere(1, 5, 3),
        '#17181f',
        Forme.place(0.072, 0, 0.012 - 0.012 * i, 0.019, 0.0024, 0.0055, 0, 0.2 * i - 0.15)
      ])
    ]),
    HAN.c * 2
  );
/* le tichodrome : une aile rouge qui s'ouvre et se ferme contre la pierre */
const haTic = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 8, 6), '#8e9098', Forme.place(0, 0, 0, 0.026, 0.024, 0.044)],
      [Forme.sphere(0.5, 7, 5), '#a4a6ae', Forme.place(0, 0.006, 0.026, 0.019, 0.018, 0.02)],
      [Forme.cone(0.0024, 0.026, 4), '#2a2a30', Forme.place(0, 0.006, 0.046, 1, 1, 1, Math.PI / 2 + 0.12)],
      [Forme.boite(0.014, 0.0025, 0.018), '#2a2a30', Forme.place(0, 0, -0.028)],
      [Forme.sphere(0.5, 5, 3), '#3a3a42', Forme.place(0, -0.007, 0.018, 0.014, 0.012, 0.02)]
    ]),
    1,
    0.0025
  ),
  haTiA = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(1, 7, 4), '#d8304a', Forme.place(0.017, 0, 0.004, 0.019, 0.003, 0.012)],
      [Forme.sphere(1, 7, 4), '#26262e', Forme.place(0.034, 0, -0.003, 0.019, 0.0026, 0.013)],
      [Forme.sphere(0.5, 5, 3), '#ffffff', Forme.place(0.036, 0.0024, -0.004, 0.006, 0.002, 0.006)]
    ]),
    2
  );
const haBou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 9, 7), '#f6fafe', Forme.place(0, 0, 0)],
    [Forme.sphere(0.34, 8, 6), '#dbe7f3', Forme.place(0.3, -0.12, 0.1)],
    [Forme.sphere(0.3, 8, 6), '#ffffff', Forme.place(-0.26, 0.16, -0.08)]
  ]),
  30,
  0.035
);
const haAll = [haBou, ...haFl, haCho, haChA, haTic, haTiA];
for (const m of haAll) if (!Z2M.includes(m)) Z2M.push(m);
const HAV = 14,
  haNev = new THREE.Mesh(tbGeo((HAN.n + 1) * HAV * 9), Forme.matiere(1));
haNev.frustumCulled = false;
haNev.visible = false;
scene.add(haNev);
const haSpr = (n, o) =>
    Array.from({ length: n }, () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tbBruT, transparent: true, opacity: 0, depthWrite: false }));
      s.visible = false;
      scene.add(s);
      return s;
    }),
  haBru = haSpr(HAN.w),
  haPou = haSpr(HAN.a);
/* la nappe : une calotte à altitude constante ; c'est la montagne qui la découpe */
const haNaG = { r: 13, a: 44, d: 0.5 },
  haNap = (() => {
    const g = new THREE.BufferGeometry(),
      n = (haNaG.r + 1) * haNaG.a,
      I = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    for (let i = 0; i < haNaG.r; i++)
      for (let j = 0; j < haNaG.a; j++) {
        const a = i * haNaG.a + j,
          b = i * haNaG.a + ((j + 1) % haNaG.a);
        I.push(a, a + haNaG.a, b, b, a + haNaG.a, b + haNaG.a);
      }
    g.setIndex(I);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 3;
    scene.add(m);
    return m;
  })();

const haPente = (q, a, b) => {
  const s = Planete.pente(q);
  return s >= a && s <= b;
};

/* ---------- l'avalanche, au loin ---------- */

/* ---------- la vie d'en haut ---------- */

hauteMontagne.brancher();
