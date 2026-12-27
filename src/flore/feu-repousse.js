/* ================= v102 : le feu et la repousse =================
   Une lande à pins, à l'écart. L'été, un orage sec y met parfois le feu : le front avance avec le vent, les bêtes s'écartent, les milans chassent devant la fumée, puis la pluie arrive.
   Ensuite la cendre, les pommes de pin que seule la chaleur ouvre, le pic à dos noir, les morilles, les épilobes, et des pins hauts comme la main. Deux ans plus tard, une forêt. */
const FEN = SUR_TELEPHONE ? { pi: 9, br: 20, ep: 16, ce: 26, mo: 5, fl: 44 } : { pi: 15, br: 38, ep: 34, ce: 48, mo: 8, fl: 90 },
  FEV = () => ({
    on: 0,
    st: {},
    c: null,
    e: 'foret',
    t: 0,
    T: [],
    U: [],
    E: [],
    Z: [],
    O: [],
    M: [],
    P: null,
    R: [],
    an: -9,
    x: 0,
    s: null,
    ora: null,
    ps: 0
  });
class FeuEtRepousse extends Systeme {
  constructor() {
    super('FE');
    Object.assign(this, FEV());
  }

  centreDuPays() {
    return this.c;
  }

  recommencer() {
    Object.assign(this, FEV());
    for (const m of feAll) m.count = 0;
    if (!natureDesPays.on) return;
    const libre = q =>
        [
          natureDesPays.S && natureDesPays.S.c,
          natureDesPays.ce,
          natureDesPays.cb,
          natureDesPays.cl,
          natureDesPays.T.find(t => t.k === 'bouleau')?.p,
          natureHabitee.R && natureHabitee.R.t.p
        ].every(c => !c || Sphere.distance(c, q) > 0.17) && natureDesPays.T.every(t => Sphere.distance(t.p, q) > 0.11),
      ok = (q, r) => estSurTerreSeche(q) && ntPlat(q, 0.055) && estLibreDeTroncsEtRochers(q, r) && libre(q);
    const c =
      Sphere.chercherLieu(q => ntSeul(q) && ok(q, 0.075), 900) ||
      Sphere.chercherLieu(q => ok(q, 0.055), 900) ||
      Sphere.chercherLieu(q => estSurTerreSeche(q) && libre(q) && estLibreDeTroncsEtRochers(q, 0.04), 900);
    if (!c) return;
    this.on = 1;
    this.c = c;
    const sol = q => estSurTerreSeche(q) && estLibreDeTroncsEtRochers(q, 0.02),
      pl = (n, r, e, L = []) => {
        for (let i = 0; i < n; i++) {
          const q = Sphere.placeLibre(c, r, sol, L, e);
          if (q) L.push(q);
        }
        return L;
      };
    this.T = pl(FEN.pi, 0.078, 0.022).map(p => ({
      P: [p, Sphere.decaler(p, 0.0085, rnd(0, 6), new V3())],
      i: 0,
      h: Sphere.capAuHasard(p),
      s: rnd(1, 1.45),
      g: 1,
      br: 0,
      tr: 0,
      ph: rnd(0, 9),
      v: rnd(0.8, 1.2),
      dl: rnd(8, 30)
    }));
    this.U = pl(FEN.br, 0.088, 0.011).map(p => ({
      p,
      h: Sphere.capAuHasard(p),
      s: rnd(1.3, 2),
      g: 1,
      br: 0,
      ph: rnd(0, 9),
      v: rnd(0.8, 1.2),
      aj: Math.random() < 0.3
    }));
    this.E = pl(FEN.ep, 0.074, 0.009).map(p => ({ p, h: Sphere.capAuHasard(p), s: rnd(1.4, 2.1), d: rnd(0, 0.3), ph: rnd(0, 9), k: 0 }));
    this.Z = pl(FEN.ce, 0.08, 0.011).map(p => ({ p, h: Sphere.capAuHasard(p), r: rnd(0.09, 0.15), k: 0 }));
    this.O = [0, 1].map(i => ({ ...nouvelOiseau(Sphere.decaler(c, 0.4, i * 3, new V3()), 2), i, k: 0, az: i * Math.PI, t: 0 }));
    this.P = { ...nouvelOiseau(c, 0.4), st: 'loin', k: 0, t: 0, j: 0, ta: 0 };
    this.R = Array.from({ length: 8 }, (_, i) => {
      const q = Sphere.placeLibre(c, 0.06, sol, [], 0.01) || c.clone();
      return {
        i,
        p: q,
        vp: q.clone(),
        h: Sphere.capAuHasard(q),
        k: i < 2 ? 1 : 0,
        sc: i < 2 ? 1.15 : 0.5,
        t: rnd(1, 5),
        y: 0,
        ph: rnd(0, 9),
        moving: 0
      };
    });
    for (let i = 0; i < FEN.mo; i++) this.M.push({ t: this.T[i % Math.max(1, this.T.length)], a: rnd(0, 6), s: rnd(1.7, 2.5), k: 0 });
    /* une fois sur deux, on arrive au milieu de l'histoire */
    if (Math.random() < 0.5 && this.T.length) {
      const x = rnd(0.05, 0.6);
      this.e = 'repousse';
      this.t = 60 + x * 400;
      this.an = ecosysteme.year - 1;
      this.x = 1;
      for (const t of this.T) {
        t.i = 1;
        t.g = x * t.v;
        t.tr = clamp(1.7 - x * 2, 0, 1);
      }
      for (const u of this.U) u.g = clamp(x * 1.6 * u.v, 0, 1);
      for (const z of this.Z) z.k = clamp(0.5 - x, 0, 1);
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.t += dt;
    const c = this.c,
      pr = Regard.estAutour(c, 0.3),
      mur = this.T.length && this.T.every(t => t.g >= 1 && !t.tr);
    if (this.e === 'foret') {
      if (
        mur &&
        ecosysteme.si === 1 &&
        ecosysteme.f > 0.22 &&
        ecosysteme.f < 0.6 &&
        ecosysteme.year - this.an >= 2 &&
        !Planete.pleut(c) &&
        this.t > 25
      ) {
        this.e = 'couve';
        this.t = 0;
        this.an = ecosysteme.year;
        const t = pick(this.T);
        this.s = fePo(t).clone();
        this.w = this.venter().clone();
        fxBolt(this.s);
        if (Regard.estAutour(c, 0.5)) orages.flash = 1;
        orages.th.push({ t: 0.8, p: this.s.clone() });
        this.noter('orasec', this.s);
      }
    } else if (this.e === 'couve') {
      if (pr && Math.random() < dt * 4) lancerParticule(0, surf(this.s, 0.3), this.s, 0.1, 0.6, 2, 0.09, '#a8a4a0', -0.4);
      if (this.t > 6) {
        this.e = 'feu';
        this.t = 0;
        this.x = 0;
        this.noter('feulande', this.s);
        for (const e of contemplation.walkers)
          if (e.kind !== 'peng' && Sphere.distance(e.p, c) < 0.2) {
            e.run = rnd(3, 5);
            e.z3 = null;
            e.tg = Sphere.decalerVers(c, _fe1.copy(e.p).sub(c), 0.28);
          }
      }
    } else if (this.e === 'feu') {
      this.x += dt * 0.0031 * (0.8 + 0.3 * leVent);
      for (const o of [...this.T, ...this.U])
        if (!o.br && o.g > 0.04 && !o.sauf) {
          const p = o.P ? fePo(o) : o.p;
          if (this.distance(p) < this.x) {
            if (o.v > 1.165) o.sauf = 1;
            else o.br = 0.001;
          }
        }
      for (const z of this.Z) if (this.distance(z.p) < this.x - 0.008) z.k = Math.min(1, z.k + dt * 0.4);
      if (this.x > 0.075 && !this.ora) this.orage();
      if (
        this.x > 0.1 ||
        (this.ora && this.t > 14 && averses.some(s => s === this.ora && s.raining && Sphere.distance(s.p, c) < 0.13) && this.x > 0.085)
      ) {
        this.e = 'cendre';
        this.t = 0;
        this.noter('pluiefeu', c);
        apresLaVie.marquer('feu', this.s);
        for (const o of [...this.T, ...this.U])
          if (o.br && o.br < 0.25) {
            o.br = 0;
          }
      }
    }
    for (const o of [...this.T, ...this.U])
      if (o.br > 0) {
        o.br += (dt / (o.P ? 9 : 4)) * (this.e === 'feu' ? 1 : 2.2);
        if (pr && Math.random() < dt * (o.P ? 3 : 1)) {
          const p = o.P ? fePo(o) : o.p;
          lancerParticule(
            0,
            surf(p, o.P ? 0.45 * o.g : 0.1),
            p,
            0.25,
            1.1,
            2.2,
            0.1,
            pick(this.e === 'feu' ? ['#5a5452', '#7a7470', '#ffb13b'] : ['#e8eef2', '#d0d8dc']),
            -0.9
          );
        }
        if (o.br >= 1) {
          o.br = 0;
          o.g = 0;
          if (o.P) {
            o.tr = 1;
            o.i ^= 1;
            o.dl = rnd(10, 32);
          }
        }
      }
    if (this.e === 'cendre') {
      if (pr && Math.random() < dt * 2.5 * clamp(1 - this.t / 30, 0, 1)) {
        const z = pick(this.Z);
        if (z && z.k > 0.3) lancerParticule(0, surf(z.p, 0.03), z.p, 0.08, 0.45, 2.4, 0.07, '#b8b4b0', -0.3);
      }
      if (this.t > 14 && !this.pg) {
        this.pg = 1;
        this.noter('pommepin', c);
        if (pr) for (const t of this.T) if (t.tr) lancerGerbe(0, t.P[t.i ^ 1], ['#e8c890', '#c89a5a'], 3, 0.4, 0.3, 2, 0.02, 0.4);
      }
      if (this.t > 34) {
        this.e = 'repousse';
        this.t = 34;
        this.pg = 0;
        this.ora = null;
        for (const o of [...this.T, ...this.U]) o.sauf = 0;
      }
    }
    if (this.e === 'repousse' || this.e === 'foret') {
      const v = ecosysteme.si === 3 ? 0.15 : 1,
        g0 = this.T.reduce((a, t) => a + (t.tr ? t.g : 0), 0);
      for (const t of this.T) {
        if (t.g < 1) {
          if (t.dl > 0) t.dl -= dt * v;
          else {
            if (!t.g && !this.po) {
              this.po = 1;
              this.noter('pousse', fePo(t));
            }
            t.g = Math.min(1, t.g + (dt * v * t.v) / 330);
          }
        }
        if (t.tr && t.g > 0.5) {
          t.tr = Math.max(0, t.tr - dt / 25);
          if (!t.tr && !this.tb) {
            this.tb = 1;
            this.noter('troncmort', t.P[t.i ^ 1]);
          }
        }
      }
      for (const u of this.U) if (u.g < 1) u.g = Math.min(1, u.g + (dt * v * u.v) / 190);
      for (const z of this.Z) z.k = Math.max(0, z.k - (dt * v) / 150);
      if (this.e === 'repousse' && mur) {
        this.e = 'foret';
        this.t = 0;
        this.po = this.tb = this.dm = this.de = 0;
        this.noter('foretneuve', c);
      }
    }
    /* les épilobes : les premiers à revenir, les premiers à laisser la place */
    {
      const G = this.T.length ? this.T.reduce((a, t) => a + t.g, 0) / this.T.length : 1,
        sa =
          ecosysteme.si === 0
            ? clamp((ecosysteme.f - 0.35) * 3, 0, 1)
            : ecosysteme.si === 1
              ? 1
              : ecosysteme.si === 2
                ? clamp(1 - ecosysteme.f * 2.2, 0, 1)
                : 0,
        b = this.e === 'repousse' ? sa * clamp(1.5 - G * 1.9, 0, 1) : 0;
      let n = 0;
      for (const e of this.E) {
        e.k += (clamp(b * 1.3 - e.d, 0, 1) - e.k) * Math.min(1, dt * 0.25);
        n += e.k > 0.5;
      }
      if (n > FEN.ep * 0.6 && !this.de) {
        this.de = 1;
        this.noter('epilobe', c);
      }
      const mo = this.e === 'repousse' && ecosysteme.si === 0 && G < 0.45 ? 1 : 0;
      for (const m of this.M) m.k += (mo * (m.t && m.t.tr ? 1 : 0) - m.k) * Math.min(1, dt * 0.2);
      if (mo && this.M[0] && this.M[0].k > 0.7 && !this.dm) {
        this.dm = 1;
        this.noter('morille', c);
      }
    }
    this.vivreBetes(dt);
  }

  dessiner(rdt, now) {
    for (const m of feAll) m.count = 0;
    if (this.on && !relief.play && this.c.dot(contemplation.vc) > 0.5) {
      const see = p => p.dot(contemplation.vc) > Regard.cone(1) && !Regard.estCache(p),
        loin = positionDeVue.d,
        nei = ecosysteme.snow,
        feu = (p, y, s, i) => {
          if (feFla.count >= FEN.fl) return;
          Dessin.repereEn(
            p,
            this.w || this.T[0].h,
            Planete.rayonDuSol(p) + y,
            s * (0.8 + 0.3 * Math.sin(now * 11 + i * 2.7)),
            0.22 * leVent + 0.1 * Math.sin(now * 7 + i),
            0.15 * Math.sin(now * 9 + i * 1.7),
            i,
            1 + 0.35 * Math.sin(now * 14 + i * 3)
          );
          Dessin.ajouter(feFla, _zM);
        };
      this.T.forEach((t, i) => {
        const p = fePo(t);
        if (t.g > 0.004 && see(p)) {
          const s = t.s * (0.1 + 0.9 * Math.pow(t.g, 0.8)),
            b = t.br,
            w = 0.02 * leVent * Math.sin(now * 1.2 + t.ph);
          Dessin.repereEn(p, t.h, Planete.rayonDuSol(p) - 0.006, s, w, w * 0.7);
          Dessin.ajouter(fePiB, _zM, _feK.set('#ffffff').lerp(_feL.set('#2c2624'), clamp(b * 1.5, 0, 1)));
          const n = 1 - clamp((b - 0.55) / 0.4, 0, 1);
          if (n > 0.03) {
            _zM.scale(_fe1.set(n, 0.4 + 0.6 * n, n));
            Dessin.ajouter(
              fePiF,
              _zM,
              _feK
                .set('#a8d468')
                .lerp(_feL.set('#4a8450'), t.g)
                .lerp(_feL.set('#eef6fc'), nei * 0.8)
                .lerp(_feL.set(Math.sin(now * 13 + i) > 0 ? '#ff8a2c' : '#c04a1c'), clamp(b * 4, 0, 1) * (b < 0.5 ? 1 : 0))
                .lerp(_feL.set('#2a2422'), clamp(b * 2 - 0.8, 0, 1))
            );
          }
          if (b > 0 && b < 0.97) {
            const k = Math.sin(Math.PI * Math.min(1, b * 1.1));
            for (let j = 0; j < 4; j++)
              feu(Sphere.decaler(p, 0.0105 * s, i + j * 1.57, _fe1), 0.1 * s + 0.07 * s * (j & 1), 1.55 * s * k + 0.25, i * 4 + j);
            feu(p, 0.5 * s, 2 * s * k, i + 200);
          }
        }
        if (t.tr > 0.02) {
          const q = t.P[t.i ^ 1];
          if (see(q)) {
            Dessin.repereEn(q, t.h, Planete.rayonDuSol(q) - 0.006, t.s * 0.96, 1.5 * Math.pow(1 - t.tr, 2), 0);
            Dessin.ajouter(fePiB, _zM, _feK.set('#2c2624').lerp(_feL.set('#d8e0e6'), nei * 0.35));
          }
        }
      });
      if (loin < 24)
        this.U.forEach((u, i) => {
          if (u.g < 0.02 || !see(u.p)) return;
          const b = u.br,
            w = 0.06 * leVent * Math.sin(now * 1.8 + u.ph),
            fl = u.aj
              ? clamp(
                  ecosysteme.si === 0
                    ? ecosysteme.f * 4
                    : ecosysteme.si === 1
                      ? 1 - ecosysteme.f * 2
                      : ecosysteme.si === 3
                        ? ecosysteme.f * 2 - 1
                        : 0,
                  0,
                  1
                )
              : clamp(ecosysteme.si === 1 ? ecosysteme.f * 3 - 1 : ecosysteme.si === 2 ? 2.2 - ecosysteme.f * 2.6 : 0, 0, 1);
          Dessin.repereEn(u.p, u.h, Planete.rayonDuSol(u.p) - 0.002, u.s * Math.sqrt(u.g) * (1 - 0.8 * b), w, w * 0.5);
          Dessin.ajouter(
            feBrB,
            _zM,
            _feK
              .set('#93ad6e')
              .lerp(_feL.set(u.aj ? '#ffd52e' : '#d878c8'), fl)
              .lerp(_feL.set('#eef6fc'), nei * 0.8)
              .lerp(_feL.set('#2a2422'), clamp(b * 2, 0, 1))
          );
          if (b > 0 && b < 0.95) feu(u.p, 0.01, 0.75 * Math.sin(Math.PI * b), i + 80);
        });
      for (const z of this.Z)
        if (z.k > 0.03 && see(z.p)) {
          Dessin.repereEn(z.p, z.h, Planete.rayonDuSol(z.p) - 0.002, z.r * Math.sqrt(z.k), 0, 0, 0, 1);
          if (this.e === 'feu' && z.k < 0.85) feu(z.p, 0, 1.15 * Math.sin(Math.PI * Math.min(1, z.k + 0.15)), z.r * 900);
          Dessin.repereEn(z.p, z.h, Planete.rayonDuSol(z.p) - 0.002, z.r * Math.sqrt(z.k), 0, 0, 0, 1);
          Dessin.ajouter(
            feCen,
            _zM,
            _feK
              .set('#4a4442')
              .lerp(_feL.set('#eef4f8'), nei * 0.8)
              .lerp(
                _feL.set('#ff6a24'),
                this.e === 'feu' || (this.e === 'cendre' && this.t < 12)
                  ? Math.max(0, 0.5 * Math.sin(now * 2.2 + z.r * 300) + 0.1) * (this.e === 'feu' ? 1 : 1 - this.t / 12)
                  : 0
              )
          );
        }
      if (loin < 22) {
        for (const e of this.E)
          if (e.k > 0.03 && see(e.p)) {
            const w = 0.16 * leVent * Math.sin(now * 1.9 + e.ph);
            Dessin.repereEn(e.p, e.h, Planete.rayonDuSol(e.p) - 0.001, e.s * e.k, w, w * 0.6);
            Dessin.ajouter(feEpi, _zM, _feK.set(e.d > 0.15 ? '#e85ab8' : '#d04ac0'));
          }
        for (const m of this.M)
          if (m.k > 0.04 && m.t) {
            const p = Sphere.decaler(m.t.P[m.t.i ^ 1], 0.0085, m.a, _fe1);
            if (see(p)) {
              Dessin.repereEn(p, m.t.h, Planete.rayonDuSol(p) - 0.001, m.s * m.k, 0.1, 0.1);
              Dessin.ajouter(feMor, _zM);
            }
          }
      }
      for (const o of this.O)
        if (o.k > 0.03 && see(o.p)) {
          const pi = o.pl === 1;
          Dessin.repereEn(o.p, o.h, hauteurDesPattes(o, o.y), 2.2 * Math.min(1, o.k * 2), pi ? 0.9 : -0.04, pi ? 0 : 0.35);
          _feA.copy(_zM);
          Dessin.ajouter(feMiC, _feA);
          battreDesAilesEn(
            _feA,
            pi || o.pl === 2 ? 0.7 * Math.sin(now * 12) : 0.12 + 0.12 * Math.sin(now * 1.7 + o.i),
            false,
            '#5a4030',
            1.45
          );
        }
      const P = this.P;
      if (P && P.k > 0.03 && see(P.p) && P.st !== 'loin') {
        const po = P.u >= 1 && P.at;
        if (po) {
          _fe2.copy(P.c).sub(P.p).addScaledVector(P.p, -P.p.dot(_fe2));
          if (_fe2.lengthSq() < 1e-12) _fe2.copy(P.h);
          _fe2.normalize();
        }
        const ta = po && P.ta > 0 ? 0.28 * Math.max(0, Math.sin(now * 58)) : 0;
        Dessin.repereEn(P.p, po ? _fe2 : P.h, hauteurDesPattes(P, P.y), 1.35, po ? -1.15 + ta : 0.05);
        _feA.copy(_zM);
        Dessin.ajouter(fePcC, _feA);
        battreDesAilesEn(_feA, 0.8 * Math.sin(now * 19), po, '#26262e', 0.85);
      }
      if (loin < 21)
        for (const r of this.R)
          if (r.k > 0.05 && see(r.p)) {
            Dessin.suivreLeSol(r.vp, r.p, Math.min(1, rdt * (r.fu ? 20 : 11)), r);
            if (!r.vh) r.vh = r.h.clone();
            rvCap(r, rdt * 9);
            const v = r.fu,
              bo = r.moving ? Math.abs(Math.sin(now * (r.i < 2 ? 13 : 19) + r.ph)) : 0,
              pic = !r.moving && !v ? 0.55 * Math.max(0, Math.sin(now * 2.2 + r.ph)) * (Math.sin(now * 0.5 + r.ph) > 0 ? 1 : 0) : 0,
              dort = Horloge.soleil(r.p) < -0.05;
            Dessin.repereEn(
              r.vp,
              v ? r.h : r.vh,
              Planete.rayonDuSol(r.vp) + r.y + 0.006 * bo * r.sc,
              r.sc * r.k * 1.2,
              pic,
              r.moving ? 0.1 * Math.sin(now * 13 + r.ph) : 0,
              0,
              dort ? 0.75 : 1
            );
            _feA.copy(_zM);
            Dessin.ajouter(fePxC, _feA, _feK.set(r.i < 2 ? '#ffffff' : '#ffe8c0'));
            if (v) battreDesAilesEn(_feA, 0.9 * Math.sin(now * 31 + r.ph), false, '#9a7450', 0.8);
          }
    }
    for (const m of feAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      e = this.e;
    for (const t of this.T) {
      const p = fePo(t);
      if (t.br) at('pinlande', t, 'Le pin brûle. Ses pommes de pin attendaient ça pour s’ouvrir', p);
      else if (t.g > 0.02)
        at(
          'pinlande',
          t,
          t.g < 0.12
            ? 'Un pin haut comme le pouce. Il a toute la lumière pour lui'
            : t.g < 0.6
              ? 'Un jeune pin. Il a l’âge du feu'
              : 'Un pin de la lande',
          p
        );
      if (t.tr > 0.3) at('pinlande', t.P, 'Un tronc noir. Il est déjà plein de monde', t.P[t.i ^ 1]);
    }
    for (const u of this.U)
      if (u.g > 0.4 && !u.br)
        at(
          'bruyere',
          u,
          u.aj
            ? 'L’ajonc. Il pique, il sent la noix de coco, et il fleurit quand il veut'
            : 'La bruyère : sous la terre, sa souche a déjà vu passer trois feux'
        );
    if (e === 'feu') at('feulande', this, 'Le feu avance avec le vent. Tout le monde s’écarte', this.s);
    if (e === 'cendre')
      at('cendre', this, this.t < 14 ? 'La pluie. Tout fume' : 'La cendre est tiède. Des graines tombent dessus sans bruit', this.c);
    for (const o of this.E)
      if (o.k > 0.5) at('epilobe', o, 'L’épilobe. On l’appelle aussi l’herbe à feu : elle arrive toujours la première');
    for (const m of this.M)
      if (m.k > 0.6 && m.t) at('morille', m, 'Une morille. Le printemps d’après le feu, elles savent', m.t.P[m.t.i ^ 1]);
    for (const o of this.O)
      if (o.k > 0.6)
        at(
          'milan',
          o,
          o.pl ? 'Le milan plonge devant la fumée' : 'Le milan noir suit le feu : tout ce qui saute hors de l’herbe est à lui'
        );
    const P = this.P;
    if (P && P.st !== 'loin')
      at('picnoir', P, P.ta > 0 ? 'Le pic à dos noir cherche les larves dans le bois brûlé' : 'Le pic à dos noir, couleur de tronc brûlé');
    for (const r of this.R)
      if (r.k > 0.5)
        at(
          'perdrix',
          r,
          r.fu
            ? 'La perdrix décolle dans un bruit de moteur'
            : r.i < 2
              ? 'Une perdrix, les pieds dans la bruyère'
              : 'Un perdreau, gros comme une noix, qui court déjà très bien'
        );
  }

  toucher(p) {
    if (!this.on) return;
    for (const r of this.R)
      if (r.k > 0.5 && !r.fu && r.i < 2 && Sphere.distance(r.p, p) < 0.015) {
        r.fu = 1;
        commencerLEnvol(r, Sphere.autourDe(this.c, 0.07, estSurTerreSeche, 12) || this.c, 0, 1.6);
      }
    const P = this.P;
    if (P.st === 'tronc' && Sphere.distance(P.p, p) < 0.02) P.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => p && L.push({ k, p, d, w }),
      e = this.e;
    if (e === 'couve' || e === 'feu') a('feulande', this.c, 14.4, 60);
    else if (e === 'cendre') a('cendre', this.c, 13.8, 34);
    else if (this.E.some(o => o.k > 0.6)) a('epilobe', this.c, 13.2, 20);
    else a('pinlande', this.c, 13.6, 7);
    if (this.P && this.P.st === 'tronc') a('picnoir', this.P.p, 12.7, 12);
  }

  encombrer(O, vc, cv) {
    if (!this.on || this.c.dot(vc) < cv - 0.1) return;
    for (const t of this.T) {
      if (t.g > 0.3) O.push({ p: fePo(t), r: 0.0045, k: 'c', o: t });
      if (t.tr > 0.5) O.push({ p: t.P[t.i ^ 1], r: 0.004, k: 'c', o: t });
    }
    if (this.e === 'feu') O.push({ p: this.c, r: 0.09, k: 'n', o: this });
  }

  venter() {
    orages.vitesse(this.c, _fe1);
    return _fe1.lengthSq() < 1e-9 ? _fe1.copy(Sphere.capAuHasard(this.c)) : _fe1.normalize();
  }

  distance(p) {
    const d = Sphere.distance(p, this.s);
    if (d < 1e-4) return 0;
    _fe2.copy(p).sub(this.s).normalize();
    return d * (1 - 0.38 * _fe2.dot(this.w));
  }

  orage() {
    const c = this.c,
      st = makeStorm(Sphere.decalerVers(c, _fe1.copy(this.venter()).negate(), 0.1), { water: 1, life: 90 });
    st.m = 0;
    if (eauDuMonde.on) eauDuMonde.remplir(st, 1);
    this.ora = st;
  }

  vivreBetes(dt) {
    const c = this.c,
      feu = this.e === 'feu',
      bru = this.T.filter(t => t.tr > 0.5),
      jour = Horloge.soleil(c) > -0.05;
    /* les milans tiennent la lisière de la fumée */
    for (const o of this.O) {
      o.k = clamp(o.k + (feu || (this.e === 'couve' && this.t > 3) ? dt : -dt) * 0.22, 0, 1);
      if (!o.k) {
        o.u = 1;
        continue;
      }
      if (o.pl) {
        if (poursuivreLeVol(o, dt, 0)) {
          if (o.pl === 1) {
            o.pl = 2;
            this.noter('milanfeu', o.p);
            commencerLEnvol(o, Sphere.decaler(o.p, 0.03, rnd(0, 6), new V3()), 0.9, 1.6);
          } else {
            o.pl = 0;
            o.t = rnd(6, 11);
          }
        }
        continue;
      }
      o.t -= dt;
      o.az += dt * 0.55;
      const r = 0.035 + 0.012 * o.i,
        av = _fe3.copy(feu && this.w ? Sphere.decalerVers(this.s, this.w, Math.min(0.09, this.x * 1.25)) : c);
      Sphere.decaler(av, r, o.az, _fe1);
      o.h
        .copy(_fe1)
        .sub(o.p)
        .addScaledVector(o.p, -o.p.dot(_fe1.clone().sub(o.p)));
      if (o.h.lengthSq() > 1e-10) o.h.normalize();
      else o.h.copy(Sphere.capAuHasard(o.p));
      o.p.lerp(_fe1, Math.min(1, dt * 1.6)).normalize();
      o.y += (1 + 0.25 * o.i + 1.2 * (1 - o.k) - o.y) * Math.min(1, dt * 1.5);
      o.u = 1;
      if (feu && o.t <= 0 && o.k > 0.9) {
        o.pl = 1;
        commencerLEnvol(o, Sphere.decaler(av, 0.02, rnd(0, 6), new V3()), 0.05, 1.1);
      }
    }
    /* le pic à dos noir ne vit que là où le feu est passé */
    {
      const P = this.P,
        v = bru.length > 2 && (this.e === 'repousse' || (this.e === 'cendre' && this.t > 22));
      if (v && P.st === 'loin') {
        P.st = 'vient';
        P.k = 1;
        P.p.copy(Sphere.decaler(c, 0.3, rnd(0, 6), _fe1));
        P.y = 2;
        feSaute(P, pick(bru));
        this.noter('picnoir', c);
      } else if (P.st !== 'loin') {
        poursuivreLeVol(P, dt, 0.25);
        if (P.u >= 1) {
          P.t -= dt;
          P.ta = Math.max(0, P.ta - dt);
          if (P.st === 'part') {
            P.st = 'loin';
            P.k = 0;
          } else if (!v) {
            P.st = 'part';
            P.at = null;
            commencerLEnvol(P, Sphere.decaler(c, 0.35, rnd(0, 6), new V3()), 2.2, 5);
          } else if (P.t <= 0) {
            P.st = 'tronc';
            if (Math.random() < 0.6 && jour) {
              P.ta = 1.1;
              P.t = rnd(2.2, 4);
              if (Regard.estAutour(P.p, 0.14)) Sons.bruit('pictoc', P.p);
            } else feSaute(P, pick(bru));
          }
        }
      }
    }
    /* les perdrix : elles partent en grondant, elles reviennent en famille */
    const R = this.R,
      danger = this.e === 'feu' || (this.e === 'couve' && this.t > 4) || this.e === 'cendre',
      pou = (this.e === 'repousse' && this.t > 60) || this.e === 'foret',
      petits = pou && (ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.6));
    if (petits && !this.pp && this.e === 'repousse') {
      this.pp = 1;
      this.noter('perdreaux', R[0].p);
    }
    if (!petits) this.pp = 0;
    for (const r of R) {
      const ad = r.i < 2;
      r.t -= dt;
      r.moving = 0;
      if (r.fu) {
        if (poursuivreLeVol(r, dt, 0.5)) {
          r.fu = 0;
          if (danger) r.k = 0;
        }
        continue;
      }
      if (danger) {
        if (r.k > 0.5) {
          r.fu = 1;
          commencerLEnvol(r, Sphere.decaler(c, 0.3, r.i * 0.4 + 1, new V3()), 1, 3);
          r.t = 1;
          if (!r.i) this.noter('perdrixvole', r.p);
        } else r.k = 0;
        continue;
      }
      const vu = ad ? pou : petits;
      if (vu && r.k <= 0) {
        const q = Sphere.autourDe(c, 0.06, estSurTerreSeche, 12) || c;
        r.p.copy(ad ? q : R[0].p);
        r.vp.copy(r.p);
        r.y = 0;
        r.u = 1;
      }
      r.k = clamp(r.k + (vu ? dt : -dt) * 0.5, 0, 1);
      if (r.k < 0.1) continue;
      if (!jour) {
        r.tg = null;
        continue;
      }
      if (r.i) {
        const d = R[r.i - 1],
          w = r.i === 1 ? 0.013 : 0.0065;
        if (Sphere.distance(r.p, d.p) > w) {
          r.tg = d.p;
        } else r.tg = null;
      } else if (r.t <= 0) {
        r.t = rnd(4, 9);
        r.tg = Sphere.autourDe(c, 0.065, q => estSurTerreSeche(q) && this.T.every(t => Sphere.distance(fePo(t), q) > 0.008), 14);
      }
      if (r.tg) {
        Animal.tournerVers(r, r.tg, dt * 5);
        const d = Sphere.distance(r.p, r.tg);
        if (d < 0.003) r.tg = null;
        else {
          r.moving = 1;
          r.p.addScaledVector(_fe1.copy(r.tg).sub(r.p).normalize(), Math.min(d, dt * (r.i ? 0.017 : 0.012))).normalize();
        }
      }
    }
  }
}
const feuEtRepousse = new FeuEtRepousse();
const _feA = new THREE.Matrix4(),
  _fe1 = new V3(),
  _fe2 = new V3(),
  _fe3 = new V3(),
  _feK = new THREE.Color(),
  _feL = new THREE.Color();

const fePiB = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.3, 0), 0.03, 0.022, '#c8957a'),
    Forme.branche(Forme.point(0.012, 0.29, 0), Forme.point(0, 0.52, 0.006), 0.022, 0.009, '#e0a888'),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4,
        y = 0.2 + i * 0.034;
      return Forme.branche(
        Forme.point(0.008, y, 0.002),
        Forme.point(Math.cos(a) * (0.1 - i * 0.006), y + 0.035, Math.sin(a) * (0.1 - i * 0.006)),
        0.0065,
        0.003,
        '#c8957a'
      );
    })
  ]),
  FEN.pi * 2,
  0.008
);
const fePiF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cone(0.17, 0.16, 8), '#e8e8e8', Forme.place(0.008, 0.3, 0)],
    [Forme.cone(0.145, 0.16, 8), '#f4f4f4', Forme.place(0.006, 0.4, 0, 1, 1, 1, 0, 0.4)],
    [Forme.cone(0.11, 0.17, 8), '#ffffff', Forme.place(0.002, 0.51, 0.003, 1, 1, 1, 0, 0.8)],
    ...Array.from({ length: 5 }, (_, i) => [
      Forme.sphere(0.014, 6, 5),
      '#b87848',
      Forme.place(Math.cos(i * 1.257) * 0.125, 0.262 + 0.06 * (i % 2), Math.sin(i * 1.257) * 0.125, 0.8, 1.25, 0.8)
    ])
  ]),
  FEN.pi,
  0.009
);
const feBrB = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.032, 7, 5), '#7a9a5a', Forme.place(0, 0.014, 0, 1.2, 0.75, 1.1)],
    ...Array.from({ length: 10 }, (_, i) => {
      const a = i * 2.4,
        r = 0.009 + 0.0032 * i;
      return [Forme.sphere(0.0085, 5, 4), '#ffffff', Forme.place(Math.cos(a) * r, 0.04 - 0.0012 * i, Math.sin(a) * r, 0.85, 1.5, 0.85)];
    })
  ]),
  FEN.br,
  0.003
);
const feEpi = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0016, 0.0028, 0.11, 4), '#9a5a4a', Forme.place(0, 0.055, 0)],
    ...Array.from({ length: 6 }, (_, i) => {
      const a = i * 2.4;
      return [
        Forme.sphere(0.012, 5, 3),
        '#6f9a4a',
        Forme.place(Math.cos(a) * 0.011, 0.02 + i * 0.008, Math.sin(a) * 0.011, 1.3, 0.2, 0.45, 0, -a, 0.4)
      ];
    }),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 2.4,
        r = 0.0125 - 0.0009 * i;
      return [
        Forme.sphere(0.0072 - 0.0003 * i, 5, 4),
        '#ffffff',
        Forme.place(Math.cos(a) * r, 0.074 + i * 0.0058, Math.sin(a) * r, 1, 0.8, 1)
      ];
    })
  ]),
  FEN.ep,
  0.0022
);
const feCen = Forme.enNombre(new THREE.CylinderGeometry(1, 1.12, 0.012, 9), FEN.ce, Forme.matiere(0)),
  feMor = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.005, 0.0065, 0.02, 7), '#f0e2c4', Forme.place(0, 0.01, 0)],
      [Forme.sphere(0.0115, 8, 7), '#a87a4a', Forme.place(0, 0.029, 0, 0.9, 1.4, 0.9)],
      ...Array.from({ length: 10 }, (_, i) => {
        const a = i * 2.4;
        return [Forme.sphere(0.0034, 5, 4), '#5a3c24', Forme.place(Math.cos(a) * 0.0092, 0.019 + i * 0.0021, Math.sin(a) * 0.0092)];
      })
    ]),
    FEN.mo,
    0.002
  );
const feFla = Forme.enNombre(
  Forme.assembler([
    [Forme.cone(0.05, 0.19, 6), '#ff6a1c', Forme.place(0, 0.08, 0)],
    [Forme.cone(0.034, 0.14, 6), '#ffb02a', Forme.place(0.012, 0.062, 0.022)],
    [Forme.cone(0.02, 0.09, 5), '#fff0a0', Forme.place(0.014, 0.045, 0.036)]
  ]),
  FEN.fl,
  new THREE.MeshBasicMaterial({ vertexColors: true })
);
const feMiC = oiseauDesHaies('#6a4a36', '#a8745a', '#3a3230', 0.05, 2, [
    [Forme.boite(0.008, 0.0032, 0.026), '#6a4a36', Forme.place(0.009, 0.032, -0.078, 1, 1, 1, 0.18, 0.3)],
    [Forme.boite(0.008, 0.0032, 0.026), '#6a4a36', Forme.place(-0.009, 0.032, -0.078, 1, 1, 1, 0.18, -0.3)],
    [Forme.sphere(0.0155, 7, 5), '#a89a8c', Forme.place(0, 0.055, 0.0165)]
  ]),
  fePcC = oiseauDesHaies('#26262e', '#e8e6e0', '#6a6e78', 0.026, 1, [
    [Forme.sphere(0.0085, 6, 4), '#ffd22e', Forme.place(0, 0.0655, 0.018, 1, 0.5, 1.2)],
    [Forme.boite(0.004, 0.012, 0.02), '#e8e6e0', Forme.place(0.0145, 0.05, 0.02)],
    [Forme.boite(0.004, 0.012, 0.02), '#e8e6e0', Forme.place(-0.0145, 0.05, 0.02)]
  ]);
const fePxC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 9, 7), '#a8825c', Forme.place(0, 0.031, -0.003, 0.95, 0.92, 1.25)],
    [Forme.sphere(0.02, 8, 6), '#b8b4b0', Forme.place(0, 0.031, 0.011, 0.95, 0.95, 0.95)],
    [Forme.sphere(0.0145, 8, 6), '#c07a4a', Forme.place(0, 0.061, 0.02)],
    [Forme.cone(0.0036, 0.01, 5), '#c8b8a0', Forme.place(0, 0.059, 0.036, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.01, 6, 5), '#7a3a22', Forme.place(0, 0.021, 0.017, 1.2, 0.9, 0.8)],
    [Forme.boite(0.018, 0.004, 0.014), '#8a5a3a', Forme.place(0, 0.036, -0.035, 1, 1, 1, 0.3)],
    ...[1, -1].flatMap(k => [
      [Forme.cylindre(0.0015, 0.0015, 0.014, 4), '#c87a5a', Forme.place(k * 0.008, 0.006, 0)],
      ...[0, 1, 2].map(i => [Forme.boite(0.002, 0.014, 0.003), '#5a3a2a', Forme.place(k * 0.0245, 0.032, -0.012 + i * 0.009)])
    ]),
    ...Forme.oeil(0.0098, 0.064, 0.0275, 0.0027)
  ]),
  8,
  0.003
);
const feAll = [fePiB, fePiF, feBrB, feEpi, feCen, feMor, feFla, feMiC, fePcC, fePxC];

const fePo = t => t.P[t.i];
/* à quel moment le front passe ici : plus vite sous le vent */

function feSaute(P, t) {
  P.at = t;
  const p = t.P[t.i ^ 1],
    q = Sphere.decaler(p, 0.0032 * t.s, rnd(0, 6), new V3());
  commencerLEnvol(P, q, rnd(0.2, 0.34) * t.s, 1.4);
  P.t = P.T + rnd(1, 2.5);
  P.c = p;
}

/* ---------- le dessin ---------- */

feuEtRepousse.brancher();
