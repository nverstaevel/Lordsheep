/* ================= v103 : le bord de mer =================
   La mer respire partout : deux fois par saison elle monte, deux fois elle descend. Sur un rivage, des bassins de rochers que la marée visite, les bernard-l'ermite qui déménagent tous ensemble,
   les huîtriers à l'heure de la mer, une dune où le gravelot fait semblant d'être blessé, et une falaise où les macareux rentrent le bec plein. */
const BWN = SUR_TELEPHONE ? { ba: 4, et: 7, an: 9, hu: 3, oy: 26, mc: 4, mo: 5 } : { ba: 5, et: 11, an: 15, hu: 5, oy: 50, mc: 6, mo: 8 },
  BMV = () => ({
    on: 0,
    st: {},
    c: null,
    e: null,
    f: null,
    T: 0.5,
    B: [],
    A: [],
    X: [],
    H: [],
    S: [],
    Q: 'loin',
    qt: 6,
    qi: 0,
    U: [],
    D: [],
    O: [],
    G: [],
    gn: null,
    gs: 'calme',
    M: [],
    K: [],
    F: null,
    L: null,
    vt: 0
  });
class BordDeMer extends Systeme {
  constructor() {
    super('BW');
    Object.assign(this, BMV());
  }

  centreDuPays() {
    return this.c;
  }

  recommencer() {
    Object.assign(this, BMV());
    for (const m of bmAll) m.count = 0;
    bmLam.visible = false;
    if (bmMare) bmMare.scale.setScalar(1);
    if (!natureDesPays.on) return;
    const loin = q =>
      [
        mangrove.c,
        savane.c,
        bushAustralien.c,
        grandEte.c,
        natureDesPays.S && natureDesPays.S.c,
        natureDesPays.cl,
        natureDesPays.cb,
        natureDesPays.ce,
        feuEtRepousse.c,
        jungle.c
      ].every(o => !o || Sphere.distance(o, q) > 0.24) && !(vieDesManchots.C && Sphere.distance(vieDesManchots.C.home, q) < 0.3);
    let bs = -99,
      c = null,
      e = null;
    for (let i = 0; i < 260; i++) {
      const q = Sphere.chercherLieu(q => {
        const h = Planete.altitude(q);
        return (
          h > 0.001 &&
          h < 0.012 &&
          Math.abs(q.y) < 0.8 &&
          !Planete.estPolaire(q) &&
          !Planete.estDesert(q) &&
          !Planete.estMouille(q, 0.03) &&
          !Planete.estGelee(q)
        );
      }, 24);
      if (!q) continue;
      const g = new V3();
      for (let k = 0; k < 16; k++) {
        const x = Sphere.decaler(q, 0.07, k * 0.3927, _bm1);
        g.addScaledVector(_bm2.copy(x).sub(q), -clamp(Planete.altitude(x), -0.03, 0.03));
      }
      g.addScaledVector(q, -g.dot(q));
      if (g.lengthSq() < 1e-12) continue;
      g.normalize();
      let s = loin(q) ? 0 : -14;
      for (let k = -2; k <= 2; k++) {
        const at = (a, l) => Planete.altitude(_bm1.copy(q).addScaledVector(g, a).addScaledVector(_bm2.crossVectors(q, g), l).normalize()),
          l = k * 0.045;
        if (at(0.06, l) < -0.008) s += 2;
        if (at(0.12, l) < -0.015) s++;
        const t = at(-0.05, l);
        if (t > NIVEAU_DES_TERRES) s += 2;
        if (t > 0.05) s -= 60 * (t - 0.05);
        s -= 60 * Math.max(0, Math.abs(at(0, l)) - 0.014);
      }
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, q) < 0.1) s -= 1;
      if (s > bs) {
        bs = s;
        c = q.clone();
        e = g.clone();
      }
    }
    if (!c) return;
    Object.assign(this, { on: 1, c, e, f: new V3().crossVectors(c, e).normalize() });
    this.T = mgMaree();
    for (let i = 0; i < BWN.ba; i++) {
      const p = this.pointEn(0.16 + 0.2 * (i % 2), (i - (BWN.ba - 1) / 2) * 0.52);
      this.B.push({ p, h: Sphere.capAuHasard(p), s: rnd(0.85, 1.15), i });
    }
    const sur = (b, r, a) => {
      const q = Sphere.decaler(b.p, (r * b.s) / R, a, new V3());
      return q;
    };
    for (let i = 0; i < BWN.et; i++) {
      const b = this.B[i % BWN.ba],
        a = rnd(0, 6),
        r = i % 3 ? rnd(0.05, 0.18) : 0.27;
      this.X.push({
        b,
        a,
        r,
        p: sur(b, r, a),
        h: Sphere.capAuHasard(b.p),
        s: rnd(1, 1.6),
        c: pick(['#ff7a2e', '#e8503a', '#a05ac8', '#ffa83e']),
        v: rnd(-0.03, 0.03),
        y: r > 0.2 ? 0.05 : -0.02
      });
    }
    for (let i = 0; i < BWN.an; i++) {
      const b = this.B[i % BWN.ba],
        a = i * 2.1,
        r = i % 3 === 2 ? 0.27 : 0.07 + 0.045 * (i % 4);
      this.A.push({
        b,
        p: sur(b, r, a),
        h: Sphere.capAuHasard(b.p),
        s: rnd(1.1, 1.8),
        haut: r > 0.2,
        k: 1,
        y: r > 0.2 ? 0.045 : -0.02,
        ph: rnd(0, 9),
        c: pick(['#ffffff', '#ffe08a', '#a8f0b8', '#e0a8ff'])
      });
    }
    /* cinq ermites rangés du plus petit au plus grand ; chacun rêve de la coquille du suivant */
    for (let i = 0; i < 5; i++) {
      const p = this.pointEn(-0.16 - 0.05 * (i % 2), -0.3 + 0.15 * i);
      this.S.push({
        i,
        s: 1.15 + 0.24 * i,
        p: p.clone(),
        h: Sphere.capAuHasard(p),
        c: ['#e8c89a', '#c8d8b8', '#f0b8a0', '#b8c8e0', '#e8d8f0'][i],
        v: 0,
        k: 1
      });
      this.H.push({
        i,
        z: this.S[i],
        p: p.clone(),
        vp: p.clone(),
        h: Sphere.capAuHasard(p),
        t: rnd(0, 4),
        moving: 0,
        u: 1,
        sc: 1.05 + 0.2 * i,
        nu: 0,
        ph: rnd(0, 9)
      });
    }
    this.gz = null;
    this.R0 = this.pointEn(0.3, BWN.ba * 0.26 + 0.34);
    for (let i = 0; i < BWN.hu; i++) this.U.push({ ...ozOis(this.pointEn(0.05, i * 0.15 - 0.3)), i, t: rnd(1, 5), st: 'sol', pi: 0 });
    for (let i = 0; i < 5; i++) {
      const p = this.pointEn(-0.62 - 0.14 * (i % 2), (i - 2) * 0.5);
      if (Planete.altitude(p) > NIVEAU_DES_TERRES && !arbres.some(t => !t.dead && Sphere.distance(t.p, p) < 0.02))
        this.D.push({
          p,
          s: rnd(0.75, 1.1),
          h: this.f
            .clone()
            .addScaledVector(p, -p.dot(this.f))
            .applyAxisAngle(p, 1.57 + rnd(-0.3, 0.3))
            .normalize()
        });
    }
    for (let i = 0; i < BWN.oy; i++) {
      const d = this.D[i % Math.max(1, this.D.length)];
      if (!d) break;
      const a = rnd(0, 6),
        r = rnd(0.05, 0.42),
        p = Sphere.decaler(d.p, (r * d.s) / R, a, new V3());
      this.O.push({ p, h: Sphere.capAuHasard(p), s: rnd(0.8, 1.35), y: Math.max(0, 0.105 * (1 - (r / 0.46) ** 2)) * d.s, ph: rnd(0, 9) });
    }
    this.gn = this.pointEn(-0.38, 0.28);
    for (let i = 0; i < 5; i++)
      this.G.push({
        i,
        p: this.gn.clone(),
        vp: this.gn.clone(),
        h: Sphere.capAuHasard(this.gn),
        t: 0,
        k: i < 2 ? 1 : 0,
        sc: i < 2 ? 1.25 : 0.55,
        moving: 0,
        bl: 0,
        ph: rnd(0, 9)
      });
    this.gt = rnd(20, 40);
    {
      let L = this.pointEn(0.22, -(BWN.ba * 0.26 + 0.62));
      for (const g of [1, 1.35, 1.7]) {
        const q = this.pointEn(0.22, -(BWN.ba * 0.26 + 0.62) * g);
        if (Planete.altitude(q) < 0.02 && Planete.altitude(q) > -0.05) {
          L = q;
          break;
        }
      }
      const h = this.e.clone().addScaledVector(L, -L.dot(this.e)).normalize();
      this.F = { p: L, h, s: 1.25, r: Math.max(R - 0.02, Math.min(Planete.rayonDuSol(L), R + 0.05)) };
      this.falaiseMaillage(_bmA);
      this.trou = [0, 1, 2, 3, 4, 5].map(i => bmPt(0.05 + Math.cos(i * 1.05) * 0.2, 0.872, 0.02 + Math.sin(i * 1.05) * 0.2));
      this.cor = [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const a = i * 0.46 - 1.6;
        return { ...bmPt(Math.sin(a) * 0.49, 0.2555 + 0.13 * (i % 3), Math.cos(a) * 0.49), a };
      });
    }
    for (let i = 0; i < BWN.mc + 1; i++) {
      const T = this.trou[i % 6];
      this.M.push({ ...ozOis(T.p, T.y), i, tr: T, st: 'pose', t: rnd(2, 12), k: 0, po: 0, pe: i === BWN.mc });
    }
    for (let i = 0; i < BWN.mo; i++) {
      const C = this.cor[i % 8];
      this.K.push({ ...ozOis(C.p, C.y), i, C, t: rnd(3, 14), st: 'pose' });
    }
    this.L = { ...ozOis(this.pointEn(0.9, 0), 1.5), t: 12, k: 1, a: 0, st: 'plane' };
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.on) return;
    this.T = mgMaree();
    if (this.T > 0.97 && this.mh !== 1) {
      this.mh = 1;
      this.noter('mareehaute', this.c);
    } else if (this.T < 0.03 && this.mh !== -1) {
      this.mh = -1;
      this.noter('mareebasse', this.c);
    }
    if (this.T > 0.3 && this.T < 0.7) this.mh = 0;
    const pr = Regard.estAutour(this.c, 0.35);
    this.vivreBassins(dt, pr);
    this.vivreErmites(dt, pr);
    this.vivreEnHuit(dt);
    this.vivreGrave(dt);
    this.vivreFalaise(dt, pr);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 16 && Regard.estAutour(this.c, 0.16)) {
        Carnet.inscrire('etoilemer');
        Carnet.inscrire('anemone');
        Carnet.inscrire('huitrier');
        Carnet.inscrire('ermite');
        if (this.G[0].k > 0.5) Carnet.inscrire('gravelot');
      }
      if (positionDeVue.d < 17 && Regard.estAutour(this.F.p, 0.12) && this.M[0].k > 0.5) {
        Carnet.inscrire('macareux');
        Carnet.inscrire('mouette');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of bmAll) m.count = 0;
    const vu = this.on && !relief.play;
    bmLam.visible = false;
    if (vu && this.c.dot(contemplation.vc) > 0.5) {
      const loin = positionDeVue.d,
        see = p => p.dot(contemplation.vc) > 0.54 && !Regard.estCache(p),
        n = this.nombre();
      if (this.T > 0.02) {
        const p = this.pointEn(0.72, 0, _bm1),
          L = BWN.ba * 0.36 + 0.75;
        Dessin.repereEn(p, _bm2.copy(this.f).addScaledVector(p, -p.dot(this.f)).normalize(), n - 0.1 + 0.006 * Math.sin(now * 0.9), 1);
        _bmA.copy(_zM).scale(_bm3.set(1.02, 0.125, L));
        bmLam.matrixAutoUpdate = false;
        bmLam.matrix.copy(_bmA);
        bmLam.matrixWorldNeedsUpdate = true;
        bmLam.visible = true;
      }
      for (const b of this.B)
        if (see(b.p)) {
          Dessin.repereEn(b.p, b.h, bmY, b.s);
          Dessin.ajouter(bmBas, _zM);
          _zM.multiply(_bmB.makeTranslation(0, 0.021, 0));
          Dessin.ajouter(bmEau, _zM);
        }
      for (const d of this.D)
        if (see(d.p)) {
          Dessin.repereEn(d.p, d.h, Planete.rayonDuSol(d.p) - 0.015, d.s);
          Dessin.ajouter(bmDun, _zM, _bmK.set('#ffffff').lerp(_feL.set('#e8f0f8'), ecosysteme.snow * 0.6));
        }
      if (loin < 24)
        for (const o of this.O)
          if (see(o.p)) {
            const w = 0.3 * leVent * (1 + 0.6 * Math.sin(now * 2.3 - o.p.dot(this.f) * 90));
            Dessin.repereEn(o.p, o.h, gfHaut(o, o.y) - 0.012, o.s, w * 0.5, w * 0.4);
            Dessin.ajouter(bmOya, _zM, _bmK.set(ecosysteme.si === 3 ? '#e0d8c0' : ecosysteme.si === 2 ? '#f0e0b0' : '#ffffff'));
          }
      if (loin < 20) {
        for (const x of this.X)
          if (see(x.p)) {
            Dessin.repereEn(x.p, x.h, bmY + x.y + 0.006, x.s);
            Dessin.ajouter(bmEto, _zM, _bmK.set(x.c));
          }
        for (const a of this.A)
          if (see(a.p)) {
            Dessin.repereEn(a.p, a.h, bmY + a.y, a.s, 0, 0, 0, 0.7 + 0.3 * a.k);
            Dessin.ajouter(bmAne, _zM);
            if (a.k > 0.08) {
              const w = 0.12 * Math.sin(now * 1.1 + a.ph);
              _zM
                .multiply(_bmB.makeTranslation(0, 0.016, 0))
                .multiply(_bmB.makeRotationX(w))
                .scale(_bm3.set(0.35 + 0.65 * a.k, a.k, 0.35 + 0.65 * a.k));
              Dessin.ajouter(bmTen, _zM, _bmK.set(a.c));
            }
          }
        const S = [...this.H.map(h => h.z || h.z0), this.gz, this.vide].filter((z, i, A) => z && A.indexOf(z) === i);
        for (const z of S)
          if (z.k > 0.03 && see(z.p) && bmCoq.count < 7) {
            Dessin.repereEn(
              z.p,
              z.h,
              Math.max(Planete.rayonDuSol(z.p), z === this.gz && this.Q === 'echoue' ? n : 0),
              z.s * z.k * 1.15,
              0,
              z.v ? 0.5 : 0
            );
            Dessin.ajouter(bmCoq, _zM, _bmK.set(z.c));
          }
        for (const h of this.H)
          if (see(h.p)) {
            const ca = !h.nu && !h.moving && Math.sin(now * 0.4 + h.ph) > 0.75;
            Dessin.repereEn(
              h.p,
              h.h,
              Planete.rayonDuSol(h.p) + (h.nu ? 0.02 * Math.sin(Math.PI * h.u) : 0),
              h.sc * 1.15 * (ca ? 0.55 : 1),
              h.moving ? 0.06 * Math.sin(now * 15 + h.ph) : 0,
              0,
              h.moving ? 0.1 * Math.sin(now * 11 + h.ph) : 0
            );
            Dessin.ajouter(bmBer, _zM);
          }
      }
      if (loin < 24) {
        for (const u of this.U)
          if (see(u.p)) {
            const v = u.u < 1,
              re = u.st === 'rep' && !v,
              m = u.moving ? Math.sin(now * 14 + u.ph) : 0,
              pi = u.pi > 0 ? 0.55 + 0.35 * Math.max(0, Math.sin(now * 8)) : 0,
              y = re ? Math.max(u.y, this.poser(u.p)) : u.y;
            Dessin.repereEn(
              u.p,
              u.h,
              Planete.rayonDuSol(u.p) + y + 0.012 + 0.003 * Math.abs(m),
              1.45,
              pi || (re ? -0.08 : v ? 0.05 : 0.05),
              re ? 0.09 : 0.06 * m,
              0,
              re ? 0.92 : 1
            );
            _bmA.copy(_zM);
            Dessin.ajouter(bmHuC, _bmA);
            hbVole(_bmA, 0.75 * Math.sin(now * 18 + u.ph), !v, v ? '#e8e8ee' : '#1e1e26', 0.9);
          }
        for (const g of this.G)
          if (g.k > 0.04 && see(g.p)) {
            Dessin.suivreLeSol(g.vp, g.p, Math.min(1, rdt * 14), g);
            if (!g.vh) g.vh = g.h.clone();
            rvCap(g, rdt * 10);
            const m = g.moving ? Math.sin(now * 24 + g.ph) : 0,
              bl = g.bl,
              co = this.oe && g.i === 0 && this.gs === 'calme' && !g.moving;
            Dessin.repereEn(
              g.vp,
              g.vh,
              Planete.rayonDuSol(g.vp) + 0.003 * Math.abs(m) - (co ? 0.006 * g.sc : 0),
              g.sc * g.k,
              bl ? 0.18 : 0,
              bl ? 0.5 + 0.12 * Math.sin(now * 9) : 0.05 * m,
              bl ? 0.2 * Math.sin(now * 5) : 0
            );
            _bmA.copy(_zM);
            Dessin.ajouter(bmGrC, _bmA);
            if (bl) {
              for (const [j, k] of [
                [0, 1],
                [1, -1]
              ]) {
                Dessin.attacher(_bmB, _bmA, k * 0.012, 0.028, 0, 0.2, k * 0.5, k * (-0.35 + 0.3 * Math.max(0, Math.sin(now * 17 + j))));
                _bmB.scale(_bm3.setScalar(0.62));
                Dessin.ajouter(hbAi[j], _bmB, _bmK.set('#c8a878'));
              }
            }
          }
        if (this.oe && see(this.gn)) {
          Dessin.repereEn(this.gn, this.f, Planete.rayonDuSol(this.gn) + 0.001, 1.25);
          Dessin.ajouter(bmOeu, _zM);
        }
      }
      const F = this.F;
      if (F.p.dot(contemplation.vc) > 0.5 && !Regard.estCache(F.p)) {
        this.falaiseMaillage(_bmA);
        Dessin.ajouter(bmFal, _bmA, _bmK.set('#ffffff').lerp(_feL.set('#e4ecf4'), ecosysteme.snow * 0.5));
        for (const m of this.M)
          if (m.k > 0.03 && m.st !== 'fond' && see(m.p)) {
            const v = m.u < 1,
              am = m.am > 0;
            Dessin.repereEn(
              m.p,
              m.h,
              gfHaut(m, m.y) + (v ? 0 : 0.003 * Math.abs(Math.sin(now * 2 + m.ph))),
              (m.pe ? 1.05 : 1.35) * m.k,
              v ? 1.15 : am ? 0.12 : 0,
              !v ? 0.05 * Math.sin(now * 1.6 + m.ph) : 0.1 * Math.sin(now * 2 + m.ph),
              am ? 0.28 * Math.sin(now * 9) : v ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.5 + m.ph) * 2)
            );
            _bmB.copy(_zM);
            Dessin.ajouter(bmMcC, _bmB, m.pe ? _bmK.set('#b0b4c0') : _bmK.set('#ffffff'));
            if (m.po) {
              Dessin.attacher(_bmA, _bmB, 0, 0.077, 0.036, 0, 0, 0);
              Dessin.ajouter(bmPoi, _bmA);
            }
            if (v) {
              for (const [j, k] of [
                [0, 1],
                [1, -1]
              ]) {
                Dessin.attacher(_bmA, _bmB, k * 0.02, 0.055, -0.004, -1.2, 0, k * 0.9 * Math.sin(now * 34 + m.ph));
                _bmA.scale(_bm3.setScalar(0.72));
                Dessin.ajouter(hbAi[j], _bmA, _bmK.set('#22242e'));
              }
            }
          }
        for (const k of [...this.K, this.L])
          if (see(k.p)) {
            const g = k === this.L,
              v = g || k.u < 1;
            Dessin.repereEn(
              k.p,
              !v && k.C
                ? _bm2
                    .copy(k.p)
                    .sub(F.p)
                    .addScaledVector(k.p, -k.p.dot(_bm2.copy(k.p).sub(F.p)))
                    .normalize()
                : k.h,
              gfHaut(k, k.y),
              g ? 2.1 : 1.3,
              0,
              v ? 0.12 * Math.sin(now * 0.9 + k.ph) : 0,
              v ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.45 + k.ph) * 2)
            );
            _bmA.copy(_zM);
            Dessin.ajouter(bmMoC, _bmA);
            hbVole(_bmA, g ? 0.1 + 0.2 * Math.sin(now * 3) : 0.55 * Math.sin(now * 10 + k.ph), !v, '#b8c2d0', 1.15);
            if (g && k.po && bmPoi.count < BWN.mc + 1) {
              Dessin.attacher(_bmB, _bmA, 0, 0.049, 0.044, 0, 0, 0);
              Dessin.ajouter(bmPoi, _bmB);
            }
          }
      }
    }
    for (const m of bmAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      mo = bmMont();
    for (const b of this.B)
      at(
        'bassin',
        b,
        this.T > 0.7
          ? 'La mer est chez elle. Les bassins ont disparu'
          : this.T < 0.3
            ? 'Marée basse : la mer a laissé ses affaires dans un trou de rocher'
            : mo
              ? 'La mer remonte. Elle revient chercher ses affaires'
              : 'La mer se retire, sans claquer la porte'
      );
    for (const x of this.X) at('etoilemer', x, 'Une étoile de mer. Elle traverse son bassin, elle y sera ce soir');
    for (const a of this.A)
      at(
        'anemone',
        a,
        a.k > 0.5
          ? 'L’anémone de mer est ouverte. C’est un animal, et c’est sa bouche'
          : 'L’anémone s’est refermée en attendant l’eau : une goutte rouge sur le rocher'
      );
    for (const h of this.H)
      at(
        'ermite',
        h,
        h.nu
          ? 'Vite ! Il n’a rien sur le dos'
          : this.Q === 'file'
            ? 'Les bernard-l’ermite font la queue, du plus petit au plus grand'
            : this.Q === 'chaine'
              ? 'Chacun prend la coquille du voisin'
              : 'Le bernard-l’ermite habite chez quelqu’un d’autre'
      );
    if (this.gz && !this.gz.used) at('ermite', this.gz, 'Une grande coquille vide. La nouvelle va vite circuler');
    for (const u of this.U)
      at(
        'huitrier',
        u,
        u.st === 'rep'
          ? 'Les huîtriers attendent que la mer redescende, face au vent, sur une patte'
          : u.pi > 0
            ? 'L’huîtrier-pie ouvre un coquillage d’un coup de bec'
            : 'L’huîtrier-pie longe la mer qui se retire'
      );
    for (const g of this.G)
      if (g.k > 0.4)
        at(
          'gravelot',
          g,
          g.bl
            ? 'Le gravelot traîne l’aile. Elle va très bien : il éloigne quelqu’un de son nid'
            : g.i > 1
              ? 'Un poussin gravelot : un caillou avec des pattes'
              : this.oe && !g.i
                ? 'Le gravelot couve trois œufs couleur de sable'
                : 'Le gravelot court, s’arrête, court'
        );
    for (const d of this.D) at('oyat', d, 'La dune. Les oyats tiennent le sable, et le sable tient les oyats');
    for (const m of this.M)
      if (m.k > 0.5 && m.st !== 'fond')
        at(
          'macareux',
          m,
          m.pe
            ? 'Le petit du macareux est sorti de son terrier. Une nuit, il ira seul à la mer'
            : m.am > 0
              ? 'Deux macareux se frottent le bec. Ça s’appelle être rentré'
              : m.po
                ? 'Le macareux rentre, six poissons bien rangés dans le bec'
                : m.u < 1
                  ? 'Le macareux vole comme un jouet remonté'
                  : 'Un macareux devant sa porte'
        );
    for (const k of this.K)
      at('mouette', k, k.u < 1 ? 'Une mouette fait le tour de la falaise' : 'Une mouette sur sa corniche, large comme une main');
    at(
      'goeland',
      this.L,
      this.L.po
        ? 'Le goéland a trouvé du poisson. Dans le bec de quelqu’un'
        : this.L.pr
          ? 'Le goéland poursuit un macareux chargé'
          : 'Le goéland surveille les retours de pêche'
    );
    at(
      'falaise',
      this.F,
      ecosysteme.si > 1 ? 'La falaise est vide : les macareux passent l’hiver en pleine mer' : 'La falaise aux macareux'
    );
  }

  toucher(p) {
    if (!this.on) return;
    for (const a of this.A) if (Sphere.distance(a.p, p) < 0.008) a.pe = 3;
    for (const u of this.U)
      if (u.u >= 1 && Sphere.distance(u.p, p) < 0.02) {
        u.tg = null;
        u.pi = 0;
        ozVol(u, this.pointEn(rnd(-0.05, 0.1), rnd(-0.9, 0.9)), 0);
      }
    if (Sphere.distance(this.gn, p) < 0.025 && this.gs === 'calme' && (this.oe || this.pt)) this.gt = 0;
    for (const m of this.M) if (!m.pe && m.st === 'pose' && m.k > 0.8 && Sphere.distance(m.p, p) < 0.015) m.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => p && L.push({ k, p, d, w }),
      ete = this.M[0].k > 0.6;
    a('bassin', this.c, 12.8, this.T < 0.4 ? 16 : 6);
    if (['file', 'chaine'].includes(this.Q)) a('ermite', bmFile(3), 11.8, 40);
    if (ete) a('macareux', this.F.p, 13.2, 20);
    else a('falaise', this.F.p, 13.8, 4);
    if (this.gs === 'feint') a('gravelot', this.G[0].p, 12.2, 30);
  }

  encombrer(O, vc, cv) {
    if (!this.on || this.c.dot(vc) < cv - 0.1) return;
    for (const b of this.B) O.push({ p: b.p, r: 0.034 * b.s, k: 'n', o: b });
    O.push({ p: this.F.p, r: 0.062, k: 'c', o: this.F });
    if (this.oe) O.push({ p: this.gn, r: 0.006, k: 'n', o: this.gn });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  pointEn(s, l, o = new V3()) {
    return o
      .copy(this.c)
      .addScaledVector(this.e, s / R)
      .addScaledVector(this.f, l / R)
      .normalize();
  }

  nombre() {
    return R - 0.035 + 0.135 * this.T;
  }

  falaiseMaillage(o) {
    const F = this.F;
    Dessin.repereEn(F.p, F.h, F.r, F.s);
    return o.copy(_zM);
  }

  vivreBassins(dt, pr) {
    const n = this.nombre();
    for (const x of this.X) {
      x.a += x.v * dt;
      Sphere.decaler(x.b.p, (x.r * x.b.s) / R, x.a, x.p);
    }
    let ou = 0;
    for (const a of this.A) {
      const mo = !a.haut || n > bmY + 0.03;
      a.k += ((mo && !(a.pe > 0) ? 1 : 0) - a.k) * Math.min(1, dt * 1.4);
      a.pe = Math.max(0, (a.pe || 0) - dt);
      if (a.haut && a.k > 0.8) ou++;
    }
    if (ou > 1 && !this.ou) {
      this.ou = 1;
      this.noter('anemoneouvre', this.B[0].p);
    }
    if (!ou) this.ou = 0;
    if (pr && this.T > 0.35 && this.T < 0.9 && Math.random() < dt * 3) {
      const b = pick(this.B);
      lancerParticule(2, _bm1.copy(b.p).multiplyScalar(bmY + 0.04), b.p, 0.35, 0.5, 0.9, 0.028, '#ffffff', 2);
    }
  }

  vivreErmites(dt, pr) {
    this.qt -= dt;
    for (const h of this.H) h.moving = 0;
    const va = (o, q, v) => {
      const d = Sphere.distance(o.p, q);
      o.moving = 0;
      if (d < 0.0009) return true;
      Animal.tournerVers(o, q, dt * 7);
      o.p.addScaledVector(_bm1.copy(q).sub(o.p).normalize(), Math.min(d, v * dt)).normalize();
      o.moving = 1;
      return false;
    };
    if (this.Q === 'loin') {
      for (const h of this.H) {
        h.t -= dt;
        if (h.tg) {
          if (va(h, h.tg, 0.0075)) {
            h.tg = null;
            h.t = rnd(2, 7);
          }
        } else {
          h.moving = 0;
          if (h.t <= 0) h.tg = this.pointEn(rnd(-0.3, -0.05), rnd(-0.6, 0.6));
        }
      }
      if (this.qt <= 0 && this.T > 0.75) {
        const p = this.pointEn(0.1, 0.34);
        this.gz = { i: 5, s: 1.15 + 0.24 * 5, p, h: Sphere.capAuHasard(p), c: pick(['#ff9a8a', '#ffd87a', '#a8d8e8']), k: 0, v: 1 };
        this.Q = 'echoue';
      }
    } else if (this.Q === 'echoue') {
      const g = this.gz;
      g.k = Math.min(1, g.k + dt * 0.4);
      g.p.lerp(bmFile(5), Math.min(1, dt * 0.5)).normalize();
      if (this.T < 0.45) {
        this.Q = 'file';
        this.qt = 26;
        this.noter('coquilleneuve', g.p);
      }
    } else if (this.Q === 'file') {
      let n = 0;
      for (const h of this.H)
        if (va(h, bmFile(h.i), 0.011)) {
          n++;
          h.moving = 0;
          Animal.tournerVers(h, bmFile(5), dt * 5);
        }
      if (n === 5 || this.qt <= 0) {
        this.Q = 'chaine';
        this.qi = 4;
        this.qt = 1.6;
        this.noter('filecoquilles', bmFile(3));
      }
    } else if (this.Q === 'chaine') {
      const h = this.H[this.qi];
      if (h && h.u >= 1 && this.qt <= 0) {
        h.u = 0;
        h.nu = 1;
        h.z0 = h.z;
        h.z = null;
        h.cible = this.qi === 4 ? this.gz : this.H[this.qi + 1].z0;
        h.a = h.p.clone();
      }
      if (h && h.u < 1) {
        h.u = Math.min(1, h.u + dt / 0.8);
        h.p.copy(h.a).lerp(h.cible.p, h.u).normalize();
        Animal.tournerVers(h, h.cible.p, dt * 8);
        if (h.u >= 1) {
          h.nu = 0;
          h.z = h.cible;
          h.z.v = 0;
          h.z0.v = 1;
          this.qi--;
          this.qt = 0.55;
          if (this.qi < 0) {
            this.vide = this.H[0].z0;
            this.vide.v = 1;
            this.Q = 'fini';
            this.qt = 5;
            this.noter('chainecoquilles', bmFile(3));
          }
        }
      }
    } else if (this.Q === 'fini' && this.qt <= 0) {
      this.H.forEach((h, i) => {
        h.z.i = i;
        h.z.s0 = h.z.s;
        h.t = rnd(1, 6);
        h.tg = null;
      });
      this.Q = 'loin';
      this.qt = rnd(70, 120);
      this.gz = null;
    }
    if (this.vide) {
      this.vide.k = Math.max(0, this.vide.k - dt * (this.T > 0.7 ? 0.2 : 0));
      if (this.vide.k <= 0) this.vide = null;
    }
    for (const h of this.H)
      if (h.z) {
        h.z.p.copy(h.p);
        h.z.h.copy(h.h);
        if (this.Q === 'loin' && h.z.s0) h.z.s += (1.15 + 0.24 * h.i - h.z.s) * Math.min(1, dt * 0.04);
      }
  }

  vivreEnHuit(dt) {
    const basse = this.T < 0.36,
      nuit = Horloge.soleil(this.c) < -0.12;
    let rep = 0;
    for (const u of this.U) {
      if (!ozFil(u, dt, 0.22)) continue;
      u.t -= dt;
      u.moving = 0;
      if (!basse || nuit) {
        const q = Sphere.decaler(this.R0, 0.0065 * u.i, 0.8, new V3());
        if (Sphere.distance(u.p, q) > 0.003) {
          if (u.t <= 0 || u.st === 'sol') {
            u.st = 'rep';
            ozVol(u, q, this.poser(q));
            u.t = 2;
          }
        } else {
          rep++;
          u.st = 'rep';
          orages.vitesse(u.p, _bm1);
          if (_bm1.lengthSq() > 1e-9) Animal.prendreLeCap(u, _bm1.negate().normalize(), dt);
        }
      } else {
        if (u.st === 'rep') {
          u.st = 'sol';
          const q = this.pointEn(rnd(-0.05, 0.1), rnd(-0.9, 0.9));
          ozVol(u, q, 0);
          u.t = u.T + rnd(0, 1);
          continue;
        }
        if (u.pi > 0) {
          u.pi -= dt;
          if (u.pi <= 0 && Math.random() < 0.3) this.noter('huitrierouvre', u.p);
          continue;
        }
        if (u.tg) {
          const d = Sphere.distance(u.p, u.tg);
          if (d < 0.001) {
            u.tg = null;
            u.pi = rnd(1.2, 2.6);
          } else {
            Animal.tournerVers(u, u.tg, dt * 7);
            u.p.addScaledVector(_bm1.copy(u.tg).sub(u.p).normalize(), Math.min(d, dt * 0.016)).normalize();
            u.y = 0;
            u.moving = 1;
          }
        } else if (u.t <= 0) {
          u.t = rnd(0.6, 3);
          u.tg = this.pointEn(rnd(-0.1, 0.12), rnd(-1, 1));
          if (Sphere.distance(u.tg, u.p) > 0.05) u.tg.lerp(u.p, 0.6).normalize();
        }
      }
    }
    if (rep === this.U.length && !this.rp) {
      this.rp = 1;
      this.noter('huitrierdort', this.R0);
    }
    if (!rep) this.rp = 0;
  }

  poser(q) {
    const b = this.B.find(b => Sphere.distance(b.p, q) < 0.03);
    return Math.max(0, (b ? bmY + 0.04 : this.nombre()) - Planete.rayonDuSol(q)) + 0.02;
  }

  vivreGrave(dt) {
    const G = this.G,
      a = G[0],
      b = G[1],
      N = this.gn,
      la = ecosysteme.si < 2;
    for (const g of G) {
      g.moving = 0;
      if (g.i < 2) g.k = clamp(g.k + (ecosysteme.si === 3 ? -dt : dt) * 0.3, 0, 1);
    }
    if (ecosysteme.si === 0 && ecosysteme.f > 0.2 && !this.oe && this.oy !== ecosysteme.year) {
      this.oe = 1;
      this.oy = ecosysteme.year;
    }
    if (this.oe && ecosysteme.si === 1 && ecosysteme.f > 0.05) {
      this.oe = 0;
      this.pt = 1;
      for (const g of G)
        if (g.i > 1) {
          g.p.copy(N);
          g.vp.copy(N);
        }
      this.noter('graveletpoussin', N);
    }
    if (ecosysteme.si > 1) this.pt = 0;
    for (const g of G) if (g.i > 1) g.k = clamp(g.k + (this.pt ? dt : -dt), 0, 1);
    const va = (g, q, v) => {
      const d = Sphere.distance(g.p, q);
      if (d < 0.0008) return true;
      Animal.tournerVers(g, q, dt * 9);
      g.p.addScaledVector(_bm1.copy(q).sub(g.p).normalize(), Math.min(d, v * dt)).normalize();
      g.moving = 1;
      return false;
    };
    this.gt -= dt;
    if (this.gs === 'calme') {
      if (this.oe) va(a, N, 0.02);
      else if ((a.t -= dt) <= 0) {
        a.t = rnd(2, 5);
        a.tg = this.pointEn(rnd(-0.5, -0.1), rnd(-0.5, 0.7));
      }
      if (!this.oe && a.tg && va(a, a.tg, 0.022)) a.tg = null;
      if ((b.t -= dt) <= 0) {
        b.t = rnd(2, 5);
        b.tg = this.pointEn(rnd(-0.45, -0.05), rnd(-0.4, 0.7));
      }
      if (b.tg && va(b, b.tg, 0.024)) b.tg = null;
      if (la && (this.oe || this.pt)) {
        const th = Sphere.plusProcheParmi([...svPred(), ...betes.foxes.filter(f => !f.et)], N, 0.13);
        if ((th && this.gt < 15) || this.gt <= 0) {
          this.gs = 'feint';
          this.gt = 11;
          this.gd = _bm2
            .copy(th ? th.p : this.pointEn(-1.2, 0.3))
            .sub(N)
            .negate()
            .addScaledVector(N, 0)
            .normalize()
            .clone();
          a.bl = 1;
          this.noter('gravelotfeint', a.p);
        }
      }
    } else {
      const q = Sphere.decalerVers(N, this.gd, 0.045);
      va(a, q, this.gt > 2 ? 0.0085 : 0.03);
      if (this.gt <= 0) {
        a.bl = 0;
        this.gs = 'calme';
        this.gt = rnd(50, 90);
        a.t = 0;
        this.noter('gravelotgueri', a.p);
      }
    }
    if (this.pt)
      for (const g of G)
        if (g.i > 1) {
          if (this.gs === 'feint') continue;
          if ((g.t -= dt) <= 0) {
            g.t = rnd(0.6, 2.4);
            g.tg = Sphere.decaler(b.p, rnd(0.004, 0.014), rnd(0, 6), new V3());
          }
          if (g.tg && va(g, g.tg, 0.026)) g.tg = null;
        }
  }

  vivreFalaise(dt, pr) {
    const ete = (ecosysteme.si === 0 && ecosysteme.f > 0.15) || ecosysteme.si === 1,
      jour = Horloge.soleil(this.F.p) > -0.08,
      Lg = this.L;
    let pos = 0;
    for (const m of this.M) {
      if (m.pe) {
        const vu = ecosysteme.si === 1 && ecosysteme.f > 0.12 && ecosysteme.f < 0.97 && this.yp !== ecosysteme.year;
        if (m.st === 'plonge' || m.st === 'vole') {
          if (ozFil(m, dt, 0.3)) {
            if (m.st === 'vole') {
              m.st = 'plonge';
              if (pr) lancerGerbe(2, m.p, ['#ffffff'], 4, 0.3, 0.5, 0.8, 0.03, 1.5);
            }
            m.k = Math.max(0, m.k - dt * 0.3);
            if (m.k <= 0) {
              m.st = 'pose';
              m.p.copy(m.tr.p);
              m.y = m.tr.y;
            }
          }
        } else {
          m.k = clamp(m.k + (vu ? dt : -dt) * 0.4, 0, 1);
          if (
            ecosysteme.si === 1 &&
            ecosysteme.f > 0.45 &&
            this.yp !== ecosysteme.year &&
            (Horloge.soleil(m.p) < -0.12 || ecosysteme.f > 0.9) &&
            m.k > 0.9
          ) {
            this.yp = ecosysteme.year;
            m.st = 'vole';
            ozVol(m, this.pointEn(2.1, -1.2), R - Planete.rayonDuSol(this.pointEn(2.1, -1.2, _bm1)), 4);
            this.noter('petitmacareux', m.p);
          }
        }
        continue;
      }
      m.k = clamp(m.k + (ete ? dt : -dt) * 0.35, 0, 1);
      if (m.k <= 0) {
        m.u = 1;
        m.st = 'pose';
        m.p.copy(m.tr.p);
        m.y = m.tr.y;
        continue;
      }
      if (!ozFil(m, dt, m.st === 'va' ? 0.25 : 0.45)) {
        if (m.st === 'rentre' && m.po && Lg.pr === m && m.u > 0.55) {
          m.po = 0;
          Lg.pr = null;
          Lg.po = 1;
          Lg.t = 7;
          this.noter('goelandvole', m.p);
        }
        continue;
      }
      m.t -= dt;
      if (m.st === 'va') {
        m.st = 'fond';
        m.t = rnd(4, 8);
        if (pr) lancerGerbe(2, m.p, ['#ffffff', '#cdeefb'], 4, 0.3, 0.6, 0.8, 0.03, 1.5);
      } else if (m.st === 'fond') {
        if (m.t <= 0) {
          m.st = 'rentre';
          m.po = 1;
          ozVol(m, m.tr.p, m.tr.y, 3.6);
          if (Lg.st === 'plane' && Lg.t <= 0 && Math.random() < 0.5) {
            Lg.pr = m;
            Lg.t = 9;
          }
        }
      } else {
        pos++;
        if (m.st === 'rentre') {
          m.st = 'pose';
          m.t = rnd(6, 14);
          if (m.po) {
            this.noter('macareuxpoisson', m.p);
            m.man = 3;
          }
          const v = this.M.find(o => o !== m && !o.pe && o.st === 'pose' && o.u >= 1 && o.k > 0.8 && Sphere.distance(o.p, m.p) < 0.035);
          if (v) {
            m.am = v.am = 3.4;
            m.av = v;
            v.av = m;
          }
        }
        if (m.man > 0 && (m.man -= dt) <= 0) m.po = 0;
        if (m.am > 0) {
          const o = m.av;
          if (o) Animal.tournerVers(m, o.p, dt * 6);
          if ((m.am -= dt) <= 0) this.noter('macareuxbec', m.p);
        } else if (m.t <= 0 && jour) {
          const q = this.pointEn(rnd(1, 2), rnd(-2.2, -0.4));
          if (Planete.altitude(q) < -0.008) {
            m.st = 'va';
            ozVol(m, q, R - Planete.rayonDuSol(q), 3.2);
          } else m.t = 1;
        }
      }
    }
    if (ete && !this.re) {
      this.re = 1;
      this.noter('macareuxretour', this.F.p);
    }
    if (!ete) this.re = 0;
    for (const k of this.K) {
      if (!ozFil(k, dt, 0.4)) continue;
      k.t -= dt;
      if (k.t <= 0 && jour) {
        k.t = rnd(8, 26);
        if (k.st === 'pose') {
          k.st = 'tour';
          k.t = 0.1;
          const q = this.pointEn(rnd(0.8, 1.8), rnd(-2.4, 0.2));
          ozVol(k, q, rnd(0.6, 1.3), 4);
        } else {
          k.st = 'pose';
          ozVol(k, k.C.p, k.C.y, 4);
          k.t = k.T + rnd(8, 26);
        }
      }
    }
    {
      Lg.t -= dt;
      Lg.a += dt * 0.32;
      const but = Lg.pr && Lg.pr.st === 'rentre' ? Lg.pr : null;
      if (Lg.pr && !but) Lg.pr = null;
      const q = but ? but.p : Sphere.decaler(this.F.p, 0.1, Lg.a, _bm2),
        y = but ? but.y + 0.05 : 1.5 + 0.2 * Math.sin(Lg.a * 2);
      _bm1
        .copy(q)
        .sub(Lg.p)
        .addScaledVector(Lg.p, -Lg.p.dot(_bm1.copy(q).sub(Lg.p)));
      if (_bm1.lengthSq() > 1e-10) Animal.prendreLeCap(Lg, _bm1.normalize(), dt * 3);
      Lg.p.lerp(q, Math.min(1, dt * (but ? 2.4 : 0.7))).normalize();
      Lg.y += (y - (Planete.rayonDuSol(Lg.p) - R) * 0 - Lg.y) * Math.min(1, dt * (but ? 2.5 : 0.8));
      if (Lg.po && Lg.t <= 0) {
        Lg.po = 0;
        Lg.t = rnd(14, 26);
      }
    }
  }
}
const bordDeMer = new BordDeMer();
const _bmA = new THREE.Matrix4(),
  _bmB = new THREE.Matrix4(),
  _bm1 = new V3(),
  _bm2 = new V3(),
  _bm3 = new V3(),
  _bmK = new THREE.Color();

/* le repère du rivage : s vers le large, l le long de la côte, en unités du monde */
const bmY = R + 0.055;
const bmMare = scene.children.find(m => m.isMesh && m.geometry === waterGeo && m.material === waterMat),
  bmMont = () => Math.sin((heureDuMonde * TAU) / 60) > 0;

/* ---------- la pierre, l'eau, le sable ---------- */
const bmBas = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.3, 0.36, 0.1, 11), '#8a8078', Forme.place(0, -0.05, 0)],
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.5236;
      return [
        Forme.sphere(0.075, 7, 5),
        ['#a0968c', '#8a8078', '#746a62'][i % 3],
        Forme.place(Math.cos(a) * 0.27, 0.004 + 0.012 * (i % 3), Math.sin(a) * 0.27, 1.15, 0.62, 0.95, 0, i)
      ];
    }),
    ...Array.from({ length: 7 }, (_, i) => [
      Forme.sphere(0.022, 6, 4),
      i % 2 ? '#5f8a3e' : '#7a9a48',
      Forme.place(Math.cos(i * 0.9 + 0.2) * 0.3, 0.03, Math.sin(i * 0.9 + 0.2) * 0.3, 1.6, 0.5, 1.1)
    ]),
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.sphere(0.0095, 6, 4),
      i % 3 ? '#2e3a5a' : '#e8e0d0',
      Forme.place(Math.cos(i * 0.7 + 1) * 0.245, 0.038, Math.sin(i * 0.7 + 1) * 0.245, 0.7, 1, 1.2, 0, i)
    ])
  ]),
  5,
  0.008
);
const bmEau = Forme.enNombre(
    new THREE.CylinderGeometry(0.235, 0.235, 0.004, 20),
    5,
    new THREE.MeshBasicMaterial({ color: '#7fd4e4', transparent: true, opacity: 0.42, depthWrite: false })
  ),
  bmLam = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 14),
    Forme.matiereBD({ color: '#3d9be0', transparent: true, opacity: 0.8 })
  ); /* la lame s'efface sur ses bords : on ne voit que l'eau qui monte */
{
  const m = bmLam.material,
    f = m.onBeforeCompile;
  m.depthWrite = false;
  m.onBeforeCompile = sh => {
    f(sh);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vBm; void main() { vBm = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vBm; void main() {')
      .replace(/}\s*$/, ' gl_FragColor.a *= smoothstep(.12, .75, vBm); }');
  };
  m.customProgramCacheKey = () => 'bmlame';
}
bmLam.visible = false;
bmLam.renderOrder = 1;
bmLam.frustumCulled = false;
scene.add(bmLam);
const bmDun = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.4, 12, 7), '#f4dfa8', Forme.place(0, 0, 0, 1.5, 0.3, 0.85)],
      [Forme.sphere(0.26, 10, 6), '#f8e8ba', Forme.place(0.18, 0.03, 0.1, 1.4, 0.36, 0.8)],
      [Forme.sphere(0.2, 9, 6), '#ecd496', Forme.place(-0.32, 0.01, -0.08, 1.3, 0.32, 0.9)]
    ]),
    5,
    0.006
  ),
  bmOya = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          r = 0.012 + 0.002 * i,
          d = 0.035 + 0.01 * (i % 3);
        return Forme.branche(
          Forme.point(Math.cos(a) * r * 0.4, 0, Math.sin(a) * r * 0.4),
          Forme.point(Math.cos(a) * (r + d * 0.55), 0.085 + 0.02 * (i % 3), Math.sin(a) * (r + d * 0.55)),
          0.0032,
          0.0008,
          i % 2 ? '#a8b86a' : '#c8c884'
        );
      })
    ),
    BWN.oy,
    0.002
  );
const bmFal = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.42, 0.5, 0.62, 9), '#8f8a86', Forme.place(0, 0.22, 0)],
    [Forme.cylindre(0.34, 0.44, 0.4, 8), '#a39d98', Forme.place(0.05, 0.62, 0.02)],
    [Forme.cylindre(0.24, 0.3, 0.5, 7), '#7e7975', Forme.place(0.42, 0.16, 0.14)],
    [Forme.cylindre(0.18, 0.26, 0.4, 7), '#96908b', Forme.place(-0.42, 0.12, -0.1)],
    [Forme.sphere(0.36, 12, 6), '#7fae4a', Forme.place(0.05, 0.815, 0.02, 1, 0.2, 1)],
    [Forme.sphere(0.22, 9, 5), '#8cba54', Forme.place(0.42, 0.405, 0.14, 1.05, 0.2, 1.05)],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = i * 0.46 - 1.6,
        y = 0.24 + 0.13 * (i % 3);
      return [Forme.boite(0.15, 0.025, 0.09), '#b8b2ac', Forme.place(Math.sin(a) * 0.47, y, Math.cos(a) * 0.47, 1, 1, 1, 0, a)];
    }),
    ...[0, 1, 2, 3, 4, 5].map(i => {
      const a = i * 1.05;
      return [Forme.sphere(0.028, 7, 5), '#2a2422', Forme.place(0.05 + Math.cos(a) * 0.27, 0.845, 0.02 + Math.sin(a) * 0.27, 1, 0.75, 1)];
    }),
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.sphere(0.014, 5, 4),
      i % 2 ? '#ff9ac8' : '#ffc0dc',
      Forme.place(
        0.05 + Math.cos(i * 2.4) * (0.08 + 0.02 * i),
        0.885 - 0.005 * i,
        0.02 + Math.sin(i * 2.4) * (0.08 + 0.02 * i),
        1.2,
        0.6,
        1.2
      )
    ])
  ]),
  1,
  0.013
);
/* ---------- ceux des bassins ---------- */
const bmEto = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.013, 7, 5), '#ffffff', Forme.place(0, 0.004, 0, 1, 0.5, 1)],
    ...[0, 1, 2, 3, 4].flatMap(i => {
      const a = i * 1.2566;
      return [
        Forme.branche(
          Forme.point(Math.sin(a) * 0.006, 0.0035, Math.cos(a) * 0.006),
          Forme.point(Math.sin(a) * 0.044, 0.002, Math.cos(a) * 0.044),
          0.0085,
          0.0032,
          '#ffffff'
        ),
        ...[0, 1, 2].map(k => [
          Forme.sphere(0.0021, 4, 3),
          '#fff4d8',
          Forme.place(Math.sin(a) * (0.014 + 0.009 * k), 0.0105 - 0.0018 * k, Math.cos(a) * (0.014 + 0.009 * k))
        ])
      ];
    })
  ]),
  BWN.et,
  0.002
);
const bmAne = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.012, 0.015, 0.018, 9), '#c03a4a', Forme.place(0, 0.009, 0)]]),
    BWN.an,
    0.002
  ),
  bmTen = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 0.785 + (i > 7 ? 0.39 : 0),
          r = i > 7 ? 0.009 : 0.0145;
        return Forme.branche(
          Forme.point(Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5),
          Forme.point(Math.cos(a) * r * 1.7, 0.017, Math.sin(a) * r * 1.7),
          0.0026,
          0.0014,
          i % 2 ? '#ffb0c0' : '#ff8aa0'
        );
      })
    ),
    BWN.an,
    0.0015
  );
const bmCoq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 7), '#ffffff', Forme.place(0, 0.016, -0.004, 1, 0.95, 1.05)],
      [Forme.sphere(0.012, 8, 6), '#f0dcc0', Forme.place(0.004, 0.021, -0.018, 1, 0.95, 1)],
      [Forme.cone(0.0085, 0.022, 7), '#ffffff', Forme.place(0.007, 0.025, -0.034, 1, 1, 1, -Math.PI / 2 + 0.35)],
      [Forme.cylindre(0.011, 0.012, 0.003, 9), '#7a4a3a', Forme.place(0, 0.0135, 0.0125, 1, 1, 1, Math.PI / 2 - 0.2)]
    ]),
    7,
    0.0022
  ),
  bmBer = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.009, 7, 5), '#e8683a', Forme.place(0, 0.01, 0.004, 0.95, 0.8, 1.3)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(k > 0 ? 0.0072 : 0.0055, 6, 4), '#f0804a', Forme.place(k * 0.009, 0.007, 0.0175, 0.8, 0.7, 1.4)],
        [Forme.cylindre(0.0009, 0.0009, 0.011, 3), '#f0a878', Forme.place(k * 0.0035, 0.0175, 0.0125)],
        [Forme.sphere(0.0024, 5, 4), '#17110d', Forme.place(k * 0.0035, 0.0235, 0.0125)],
        ...[0, 1].map(i =>
          Forme.branche(
            Forme.point(k * 0.006, 0.009, 0.004 - i * 0.006),
            Forme.point(k * 0.021, 0.0005, 0.009 - i * 0.012),
            0.0019,
            0.0011,
            '#d85a30'
          )
        )
      ])
    ]),
    6,
    0.0018
  );
const bmHuC = hbOis('#1e1e26', '#ffffff', '#ff5a22', 0.02, BWN.hu, [
  [Forme.cone(0.0044, 0.042, 5), '#ff5a22', Forme.place(0, 0.051, 0.054, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.004, 5, 4), '#ff3a1a', Forme.place(0.0098, 0.055, 0.0262)],
  [Forme.sphere(0.004, 5, 4), '#ff3a1a', Forme.place(-0.0098, 0.055, 0.0262)],
  ...[1, -1].map(k => [Forme.cylindre(0.0017, 0.0017, 0.022, 4), '#ff9a8a', Forme.place(k * 0.007, -0.003, 0.002)])
]);
const bmGrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 8, 6), '#c8a878', Forme.place(0, 0.026, -0.002, 0.92, 0.9, 1.25)],
      [Forme.sphere(0.0145, 8, 6), '#ffffff', Forme.place(0, 0.022, 0.005, 0.92, 0.85, 1.1)],
      [Forme.sphere(0.012, 8, 6), '#c8a878', Forme.place(0, 0.044, 0.013)],
      [Forme.cylindre(0.0122, 0.0135, 0.005, 9), '#2a2226', Forme.place(0, 0.0345, 0.0105, 1, 1, 1, 0.35)],
      [Forme.sphere(0.0075, 6, 4), '#ffffff', Forme.place(0, 0.0465, 0.0205, 1.1, 0.55, 0.7)],
      [Forme.cone(0.0026, 0.01, 5), '#ff9a2e', Forme.place(0, 0.043, 0.028, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.01, 0.003, 0.016), '#a88858', Forme.place(0, 0.028, -0.026)],
      ...[1, -1].map(k => [Forme.cylindre(0.0011, 0.0011, 0.014, 3), '#ffa04a', Forme.place(k * 0.005, 0.006, 0.002)]),
      ...Forme.oeil(0.0078, 0.0455, 0.0205, 0.0025)
    ]),
    5,
    0.002
  ),
  bmOeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.019, 0.021, 0.003, 9), '#e8d090', Forme.place(0, 0.001, 0)],
      ...[0, 1, 2].map(i => [
        Forme.sphere(0.0068, 7, 5),
        '#d8c8a0',
        Forme.place(Math.cos(i * 2.1) * 0.0075, 0.006, Math.sin(i * 2.1) * 0.0075, 0.9, 0.9, 1.2, 0, i * 2.1)
      ]),
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0015, 4, 3),
        '#5a4a3a',
        Forme.place(Math.cos(i * 1.05) * 0.009, 0.0115, Math.sin(i * 1.05) * 0.009)
      ])
    ]),
    1,
    0.0015
  );
/* ---------- ceux de la falaise ---------- */
const bmMcC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#22242e', Forme.place(0, 0.044, -0.004, 0.92, 1.15, 0.95)],
      [Forme.sphere(0.026, 9, 7), '#ffffff', Forme.place(0, 0.04, 0.007, 0.88, 1.1, 0.85)],
      [Forme.sphere(0.0215, 9, 7), '#22242e', Forme.place(0, 0.083, 0.002)],
      [Forme.sphere(0.0175, 8, 6), '#f4f2ee', Forme.place(0, 0.083, 0.0065, 1.12, 0.9, 0.85)],
      [Forme.cone(0.0125, 0.026, 6), '#ff7a26', Forme.place(0, 0.08, 0.0315, 0.55, 1, 1.15, Math.PI / 2)],
      [Forme.cone(0.0128, 0.012, 6), '#4a5a7a', Forme.place(0, 0.08, 0.0245, 0.56, 1, 1.16, Math.PI / 2)],
      [Forme.boite(0.0085, 0.0022, 0.012), '#ffd84a', Forme.place(0, 0.08, 0.0225)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0095, 6, 4), '#ff8a2e', Forme.place(k * 0.011, 0.004, 0.01, 1, 0.4, 1.5)],
        [Forme.cone(0.0036, 0.008, 3), '#4a5a7a', Forme.place(k * 0.0195, 0.0905, 0.0115)]
      ]),
      ...Forme.oeil(0.0186, 0.086, 0.0125, 0.0036)
    ]),
    BWN.mc + 1,
    0.0032
  ),
  bmPoi = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.0045, 5, 4),
        i % 2 ? '#dfeaf2' : '#b8ccd8',
        Forme.place((i - 2.5) * 0.0052, -0.004 - 0.003 * (i % 2), 0, 0.7, 2.1, 0.6, 0, 0, (i - 2.5) * 0.16)
      ])
    ),
    BWN.mc + 1,
    0.001
  );
const bmMoC = hbOis('#ffffff', '#ffffff', '#e8d83a', 0.026, BWN.mo + 1, [
  [Forme.sphere(0.0195, 8, 6), '#a8b4c4', Forme.place(0, 0.036, -0.008, 0.98, 0.8, 1.25)],
  [Forme.boite(0.012, 0.0034, 0.01), '#22242e', Forme.place(0, 0.0325, -0.048)]
]);
const bmAll = [bmBas, bmEau, bmDun, bmOya, bmFal, bmEto, bmAne, bmTen, bmCoq, bmBer, bmHuC, bmGrC, bmOeu, bmMcC, bmPoi, bmMoC];

/* ---------- le lieu ---------- */

/* un point de la falaise : direction et hauteur au-dessus du sol local */
function bmPt(x, y, z) {
  _bm3.set(x, y, z).applyMatrix4(_bmA);
  const r = _bm3.length(),
    p = _bm3.clone().multiplyScalar(1 / r);
  return { p, y: r - Planete.rayonDuSol(p) };
}

/* ---------- les bassins ---------- */

/* ---------- les ermites : une coquille neuve, et tout le monde monte d'une taille ---------- */
const bmFile = i => bordDeMer.pointEn(-0.17, 0.34 - 0.075 * (5 - i) * 1.2);

/* ---------- les huîtriers à l'heure de la mer ---------- */

/* ---------- le gravelot ---------- */

/* ---------- la falaise ---------- */

/* ---------- le dessin ---------- */

bordDeMer.brancher();
