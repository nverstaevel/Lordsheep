class GrandsFonds extends Systeme {
  constructor() {
    super('DP');
    Object.assign(this, DPV());
  }

  recommencer() {
    Object.assign(this, DPV());
    for (const m of dpAll) m.count = 0;
    if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
    let c = null,
      bs = -9;
    for (let i = 0; i < 260; i++) {
      const q = Sphere.lieuAuHasard();
      if (Math.abs(q.y) > 0.78 || Planete.altitude(q) > -0.045) continue;
      let s = 0;
      for (let k = 0; k < 14; k++) s -= clamp(Planete.altitude(Sphere.decaler(q, k < 7 ? 0.08 : 0.16, k * 0.9, _d1)), -0.08, 0.02);
      if (recif.on) for (const S of recif.S) if (Sphere.distance(S.p, q) < 0.3) s -= 0.5;
      if (s > bs) {
        bs = s;
        c = q.clone();
      }
    }
    if (!c) return;
    this.c = c;
    this.on = 1;
    const N = (p, o = {}) => ({ p: p.clone(), h: Sphere.capAuHasard(p), r: dpSol(p) + 0.12, rv: 0, ph: rnd(0, 9), pi: 0, ...o });
    this.L = {
      ...N(c),
      but: this.estLoin(c),
      F: Array.from({ length: DPN.la }, (_, i) => ({
        i,
        x: 0,
        a: i * 2.4,
        d: 0.012 + 0.006 * Math.sqrt(i) * 1.5,
        z: rnd(-0.09, 0.09),
        ph: rnd(0, 9),
        s: rnd(0.9, 1.25)
      }))
    };
    this.B = N(this.estLoin(c, 0.03), { g: 0.09, but: null, st: 'peche', t: 6, gu: 0, sc: 1.15 });
    this.C = N(this.estLoin(c, 0.12), { st: 'haut', t: rnd(12, 20), n: 0, g: 0.15, gh: 0.1, r: R - 0.1, but: null });
    this.K = N(this.estLoin(c, 0.06), { st: 'derive', t: 5, g: 0.09, but: null, c: 0 });
    this.D = [0, 1, 2].map(i => N(this.estLoin(c, 0.02), { i, g: 0.08, but: null, t: rnd(2, 8) }));
    this.T = Array.from({ length: DPN.cte }, (_, i) => N(this.estLoin(c, 0.01), { i, g: 0.1, q: rnd(0.15, 0.6) }));
    this.S = { ...N(this.estLoin(c, 0.05)), g: 0.12, but: this.estLoin(c, 0.1), H: [] };
    this.R = N(c, { st: 'loin', t: 0, g: 0.16, gh: 0.1, but: null });
    this.F = { st: 'attend', t: rnd(50, 80), p: null, k: 0, os: 0, M: [], C: [], V: [], J: [] };
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const c = this.c,
      nuit = dpNuit(c),
      L = this.L,
      B = this.B,
      W = this.C,
      K = this.K,
      X = this.R,
      F = this.F;
    /* les lanternes : en bas le jour, en haut la nuit */
    if (nagerVers(L, L.but, L.pe > 0 ? 0.05 : 0.016, dt, 0.8) || !estEnEauProfonde(L.p)) L.but = this.estLoin(L.p, 0.06);
    L.pe = Math.max(0, (L.pe || 0) - dt);
    if (nuit !== L.nu) {
      if (L.nu !== undefined) this.noter(nuit ? 'lanternemonte' : 'lanternedescend', L.p);
      L.nu = nuit;
    }
    changerDeProfondeur(L, nuit ? R - 0.16 : 0, dt, 0.12);
    /* la baudroie */
    B.t -= dt;
    B.gu = Math.max(0, B.gu - dt * 2);
    const pr = Sphere.distance(B.p, L.p) < 0.03 && Math.abs(B.r - L.r) < 0.25;
    if (B.st === 'peche') {
      if (!B.but || nagerVers(B, B.but, 0.0035, dt, 0.5) || !estEnEauProfonde(B.p)) B.but = this.estLoin(B.p, 0.03);
      changerDeProfondeur(B, dpSol(B.p) + 0.16, dt, 0.3);
      if (B.t <= 0) {
        B.t = rnd(10, 18);
        this.noter('baudroielampe', B.p);
        if (pr || Math.random() < 0.5) {
          B.st = 'happe';
          B.t = 0.7;
        }
      }
    } else if (B.t <= 0) {
      B.gu = 1;
      B.st = 'peche';
      B.t = rnd(12, 24);
      L.pe = pr ? 3 : L.pe;
      this.noter('baudroiehappe', B.p);
    }
    /* le cachalot et le calmar */
    W.t -= dt;
    const vh = () => {
      if (!W.but || nagerVers(W, W.but, 0.02, dt, 0.6) || !estEnEauProfonde(W.p)) W.but = this.estLoin(W.p, 0.1);
    };
    if (W.st === 'haut') {
      vh();
      changerDeProfondeur(W, R - 0.1, dt, 0.9);
      if (W.t < 6 && W.r > R - 0.16 && !W.so) {
        W.so = 1;
        const q = Sphere.decalerVers(W.p, W.h, 0.035);
        lancerGerbe(0, q, ['#ffffff', '#dff4ff'], 9, 0.22, 1.7, 1.2, 0.055, 1.1);
        this.noter('cachalotsouffle', W.p);
      }
      if (W.t <= 0) {
        /* en mode enfants, il descend se promener ; le calmar reste tranquille */
        W.st = modeEnfants.on ? 'cherche' : 'sonde';
        W.t = 26;
        W.so = 0;
        W.n++;
        this.noter('cachalotsonde', W.p);
      }
    } else if (W.st === 'sonde') {
      const d = Sphere.distance(W.p, K.p);
      nagerVers(W, K.p, d < 0.06 ? 0.034 : 0.026, dt, 1.1);
      changerDeProfondeur(W, K.r, dt, 1.1);
      if (d < 0.042 && Math.abs(W.r - K.r) < 0.22 && K.st === 'derive') {
        K.st = 'fuit';
        K.t = 5;
        K.ec = 1;
        K.but = Sphere.decalerVers(K.p, _d1.copy(K.p).sub(W.p), 0.12);
        if (!estEnEauProfonde(K.but)) K.but = this.estLoin(K.p, 0.1);
        for (let i = 0; i < 9; i++)
          ocean.bulles(
            K.p,
            K.r + rnd(-0.05, 0.05),
            rnd(0.03, 0.07),
            i % 2 ? '#2a2030' : '#3c3044',
            rnd(3, 5),
            0.012,
            Sphere.capAuHasard(K.p),
            0.004
          );
        this.noter('calmarencre', K.p);
        W.st = 'cherche';
        W.t = 8;
      } else if (W.t <= 0) {
        W.st = 'remonte';
        W.t = 12;
      }
    } else if (W.st === 'cherche') {
      vh();
      changerDeProfondeur(W, K.r, dt, 0.5);
      if (W.t <= 0) {
        W.st = 'remonte';
        W.t = 12;
      }
    } else {
      vh();
      changerDeProfondeur(W, R - 0.1, dt, 1.1);
      if (W.t <= 0) {
        W.st = 'haut';
        W.t = rnd(20, 32);
        if (W.n % 3 === 0) {
          W.st = 'debout';
          W.t = 16;
          this.noter('cachalotdort', W.p);
        }
      }
    }
    if (W.st === 'debout') {
      changerDeProfondeur(W, R - 0.42, dt, 0.6);
      W.de = Math.min(1, (W.de || 0) + dt * 0.3);
      if (W.t <= 0) {
        W.st = 'haut';
        W.t = 14;
      }
    } else W.de = Math.max(0, (W.de || 0) - dt * 0.4);
    K.t -= dt;
    if (K.st === 'fuit') {
      nagerVers(K, K.but, 0.055 * clamp(K.t / 4, 0.2, 1), dt, 5);
      changerDeProfondeur(K, 0, dt, 0.5);
      K.c = Math.min(1, K.c + dt * 2);
      if (K.t <= 0) {
        K.st = 'derive';
        K.but = null;
      }
    } else {
      K.c = Math.max(0, K.c - dt * 0.3);
      if (!K.but || nagerVers(K, K.but, 0.006, dt, 0.5) || !estEnEauProfonde(K.p)) K.but = this.estLoin(K.p, 0.07);
      changerDeProfondeur(K, R - (nuit ? 0.3 : 0.55), dt, 0.3);
    }
    for (const o of this.D) {
      o.t -= dt;
      if (!o.but || nagerVers(o, o.but, 0.0042, dt, 0.8) || !estEnEauProfonde(o.p))
        o.but = Sphere.autourDe(o.p, 0.06, estEnEauProfonde, 10) || this.estLoin(o.p);
      changerDeProfondeur(o, dpSol(o.p) + (Math.sin(heureDuMonde * 0.13 + o.ph) > 0.3 ? 0.28 : 0.1), dt, 0.25);
      if (o.t <= 0) {
        o.t = 30;
        if (Regard.estAutour(o.p, 0.1)) this.noter('dumbovole', o.p);
      }
    }
    for (const o of this.T) {
      o.p.addScaledVector(o.h, 0.0011 * dt).normalize();
      o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
      if (!estEnEauProfonde(o.p)) o.h.negate();
      const s = dpSol(o.p) + 0.1;
      o.r +=
        (clamp(s + (R - 0.1 - s) * (o.q + (nuit ? 0.35 : 0) + 0.15 * Math.sin(heureDuMonde * 0.09 + o.ph)), s, R - 0.06) - o.r) *
        Math.min(1, dt * 0.4);
    }
    {
      const S = this.S;
      if (nagerVers(S, S.but, 0.007, dt, 0.35) || !estEnEauProfonde(S.p)) S.but = this.estLoin(S.p, 0.1);
      changerDeProfondeur(S, R - (nuit ? 0.26 : 0.46) + 0.12 * Math.sin(heureDuMonde * 0.1), dt, 0.2);
      if (!S.H.length || Sphere.distance(S.H[0].p, S.p) > 0.0042) {
        S.H.unshift({ p: S.p.clone(), r: S.r });
        if (S.H.length > DPN.si) S.H.pop();
      }
    }
    /* le requin-baleine vient quand le corail pond */
    X.t -= dt;
    if (X.st === 'loin') {
      const S = recif.on && recif.S.find(S => S.fr > 0);
      if (S) {
        let q = null;
        for (let i = 0; i < 20 && !q; i++) {
          const x = Sphere.decaler(S.p, 0.13, rnd(0, TAU), _d3);
          if (Planete.altitude(x) < -0.03) q = x.clone();
        }
        if (q) {
          X.p.copy(q);
          X.h.copy(_d1.copy(S.p).addScaledVector(q, -q.dot(S.p)).normalize());
          X.S = S;
          X.r = R - 0.2;
          X.k = 0;
          X.st = 'mange';
          X.t = 50;
          X.a = 0;
          this.noter('requinbaleine', X.p);
        }
      }
    } else {
      X.k = clamp(X.k + (X.t > 4 ? 0.5 : -0.4) * dt, 0, 1);
      X.a += dt * 0.16;
      const q = Sphere.decaler(X.S.p, 0.045 + 0.02 * Math.sin(X.a * 0.7), X.a, _d3);
      nagerVers(X, Planete.altitude(q) < -0.02 ? q.clone() : X.S.p, 0.012, dt, 0.9);
      X.g = 0.2;
      changerDeProfondeur(X, R - 0.17, dt, 0.5);
      if (X.t < 30 && !X.d1) {
        X.d1 = 1;
        this.noter('requinbaleinemange', X.p);
      }
      if (X.t <= 0) {
        X.st = 'loin';
        X.d1 = 0;
      }
    }
    this.vivreChute(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (plongee.on || distanceDeLaMer() < 14.5) {
        const v = (k, p, a = 0.08) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
        v('lanterne', L.p);
        v('baudroie', B.p, 0.06);
        v('cachalot', W.p, 0.11);
        v('calmar', K.p, 0.07);
        for (const o of this.D) v('dumbo', o.p, 0.05);
        for (const o of this.T) v('cteno', o.p, 0.05);
        v('siphono', this.S.p);
        if (F.st === 'os' || F.st === 'jardin') v('osedax', F.p, 0.06);
        if (F.M.length) v('myxine', F.p, 0.06);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of dpAll) m.count = 0;
    if (this.on && !relief.play) {
      const pl = plongee.k > 0.5,
        cv = Math.cos(0.6),
        k9 = Math.min(1, rdt * 6),
        pose = (o, s, pit = 0, rol = 0, yaw = 0, sy = 1) => {
          if (!o.vp || Sphere.distance(o.vp, o.p) > 0.06) {
            o.vp = o.p.clone();
            o.vh = o.h.clone();
            o.vr = o.r;
          }
          Dessin.suivreLeSol(o.vp, o.p, k9);
          o.vh.lerp(o.h, k9).normalize();
          o.vr += (o.r - o.vr) * k9;
          if (o.vp.dot(contemplation.vc) < cv) return 0;
          if (pl) s *= clamp((_d1.copy(o.vp).multiplyScalar(o.vr).distanceTo(camera.position) - 0.1 * (o.gr || 1)) / 0.15, 0.001, 1);
          Dessin.repereEn(o.vp, o.vh, o.vr, s, pit, rol, yaw, sy);
          _dA.copy(_zM);
          return s;
        };
      if (this.c.dot(contemplation.vc) > 0.5 && !Dessin.auLoin(pl ? 99 : 17, distanceDeLaMer())) {
        const nk = clamp(0.45 - this.c.dot(directionDuSoleil) * 1.4, 0.35, 1);
        const L = this.L,
          bx = _d2.crossVectors(L.p, L.h).normalize().clone();
        for (const f of L.F) {
          const a = f.a + now * 0.16,
            e = L.pe > 0 ? 1.8 : 1;
          if (!f.o) f.o = { p: L.p.clone(), h: L.h.clone(), r: L.r };
          f.o.p
            .copy(L.p)
            .addScaledVector(L.h, Math.cos(a) * f.d * e * 1.5)
            .addScaledVector(bx, Math.sin(a) * f.d * e)
            .normalize();
          f.o.h.copy(L.h);
          f.o.r = clamp(L.r + f.z + 0.015 * Math.sin(now * 0.8 + f.ph), dpSol(f.o.p) + 0.03, R - 0.04);
          if (pose(f.o, f.s, 0, 0, 0.16 * Math.sin(now * 7 + f.ph))) {
            Dessin.ajouter(dpLaC, _dA);
            _dK.set('#ffffff').multiplyScalar(nk * (0.55 + 0.45 * Math.sin(now * 1.8 - f.d * 90)));
            Dessin.ajouter(dpLaL, _dA, _dK);
          }
        }
        const B = this.B,
          ha = B.st === 'happe' ? 1 : 0;
        if (pose(B, B.sc * (1 + 0.12 * B.gu), ha ? -0.2 : 0.04 * Math.sin(now * 0.8), 0, 0.05 * Math.sin(now * 1.6))) {
          Dessin.ajouter(dpBaC, _dA);
          Dessin.attacher(_dB, _dA, 0, 0.122, 0.124 - 0.03 * ha, 0, 0, 0);
          _dB.scale(_d1.setScalar(1 + 0.25 * Math.sin(now * 2.3) + B.gu));
          Dessin.ajouter(dpBaL, _dB, _dK.set('#9affd0').multiplyScalar(0.8 + 0.2 * Math.sin(now * 5)));
        }
        const W = this.C,
          de = W.de || 0;
        W.gr = 4;
        if (pose(W, 1, (W.pi || 0) * (1 - de) - 1.45 * de)) {
          Dessin.ajouter(dpCaC, _dA);
          Dessin.attacher(_dB, _dA, 0, 0.01, -0.46, 0.28 * (1 - de * 0.8) * Math.sin(now * 1.7), 0, 0);
          Dessin.ajouter(dpCaQ, _dB);
        }
        const K = this.K,
          f = K.st === 'fuit';
        K.gr = 2;
        if (pose(K, 0.95, 0.06 * Math.sin(now * 0.7), 0, f ? Math.PI : 0)) {
          _dK.set('#ffffff').lerp(_lK.set('#ffd0c8'), 0.5 + 0.5 * Math.sin(now * 3));
          if (K.c > 0) _dK.lerp(_lK.set('#c8b8c0'), K.c * 0.7);
          Dessin.ajouter(dpKaC, _dA, _dK);
          for (let i = 0; i < 10; i++) {
            const a = i * 0.628,
              w = f ? 0.06 : 0.24 + 0.1 * Math.sin(now * 1.3 + i * 1.7);
            Dessin.attacher(_dB, _dA, Math.cos(a) * 0.02, Math.sin(a) * 0.018, 0.058, -Math.PI / 2 - Math.sin(a) * w, 0, 0);
            _dC.makeRotationZ(Math.cos(a) * w);
            _dB.multiply(_dC);
            if (i % 5 === 0) _dB.scale(_d1.set(0.7, 1.6, 0.7));
            Dessin.ajouter(dpKaB, _dB, _dK);
          }
        }
        for (const o of this.D)
          if (pose(o, 1.25, 0.12, 0.06 * Math.sin(now + o.ph), 0, 1 + 0.07 * Math.sin(now * 2.2 + o.ph))) {
            Dessin.ajouter(dpDuC, _dA);
            for (const k of [1, -1]) {
              Dessin.attacher(_dB, _dA, k * 0.032, 0.042, -0.004, 0, k < 0 ? Math.PI : 0, 0.2 + 0.65 * Math.sin(now * 2.2 + o.ph));
              Dessin.ajouter(dpDuO, _dB);
            }
          }
        for (const o of this.T) {
          if (!pose(o, 1.2, 0.3 * Math.sin(now * 0.3 + o.ph), 0.3 * Math.cos(now * 0.26 + o.ph), now * 0.1)) continue;
          Dessin.ajouter(dpCtC, _dA);
          for (let i = 0; i < 8; i++) {
            const a = i * 0.785,
              y = (((now * 0.4 + o.ph + i * 0.125) % 1) - 0.5) * 0.045;
            Dessin.attacher(
              _dB,
              _dA,
              Math.cos(a) * 0.0255 * Math.sqrt(1 - y * y * 500),
              y,
              Math.sin(a) * 0.0255 * Math.sqrt(1 - y * y * 500),
              0,
              0,
              0
            );
            _dK.setHSL((now * 0.12 + i * 0.06 + o.ph) % 1, 0.9, 0.55).multiplyScalar(nk);
            Dessin.ajouter(dpCtL, _dB, _dK);
          }
        }
        this.S.H.forEach((h, i) => {
          if (h.p.dot(contemplation.vc) < cv || i >= DPN.si) return;
          Dessin.repereEn(
            h.p,
            this.S.h,
            h.r + 0.02 * Math.sin(now * 0.7 - i * 0.5),
            1.25 * (1 - (0.5 * i) / DPN.si),
            0.15 * Math.sin(now - i * 0.4),
            0.15 * Math.cos(now * 0.8 - i * 0.4)
          );
          _dK.set(i ? '#6a9aff' : '#ff9ad0').multiplyScalar(nk * (0.55 + 0.45 * Math.sin(now * 2.2 - i * 0.55)));
          Dessin.ajouter(dpSiL, _zM, _dK);
        });
        const F = this.F;
        if (F.p && F.st !== 'attend' && F.p.dot(contemplation.vc) > cv) {
          const pe = F.st === 'coule';
          Dessin.repereEn(F.p, F.h, F.r, 1, pe ? 0.12 * Math.sin(now * 0.25) : 0, pe ? 0.3 * Math.sin(now * 0.18) : 0);
          _dA.copy(_zM);
          if (F.k > 0.02 && (pe || F.st === 'festin')) {
            _dB.copy(_dA);
            _dB.scale(_d1.set(0.35 + 0.65 * F.k, 0.15 + 0.85 * F.k, 0.75 + 0.25 * F.k));
            Dessin.ajouter(dpFoC, _dB, _dK.set('#ffffff').lerp(_lK.set('#9a8f86'), 1 - F.k));
          }
          if (!pe) {
            _dB.copy(_dA);
            _dB.scale(_d1.setScalar(Math.max(0.05, F.os)));
            Dessin.ajouter(dpOsC, _dB);
            for (const v of F.V)
              if (v.k > 0.03) {
                Dessin.attacher(_dB, _dA, v.x, v.y, v.z, 0, v.d, 0);
                _dB.scale(_d1.setScalar(v.s * v.k));
                Dessin.ajouter(dpVeC, _dB);
              }
            Sphere.repere(F.p);
            const u = _b1.clone(),
              w = _b2.clone(),
              au = (a, d) =>
                _d3
                  .copy(F.p)
                  .addScaledVector(u, Math.cos(a) * d)
                  .addScaledVector(w, Math.sin(a) * d)
                  .normalize(),
              ve = (q, o) => o.copy(F.p).addScaledVector(q, -q.dot(F.p)).normalize();
            for (const m of F.M)
              if (m.k > 0.03) {
                const q = au(m.a, m.d);
                Dessin.repereEn(
                  q,
                  ve(q, _d2),
                  dpSol(q) + 0.03,
                  1.3 * m.k,
                  0.9 + 0.2 * Math.sin(now + m.ph),
                  0,
                  0.3 * Math.sin(now * 1.2 + m.ph)
                );
                Dessin.ajouter(dpMyC, _zM);
              }
            for (const m of F.C)
              if (m.k > 0.03) {
                const q = au(m.a, m.d);
                ve(q, _d2);
                Dessin.repereEn(
                  q,
                  _d2,
                  dpSol(q) + 0.002 * Math.abs(Math.sin(now * 9 + m.ph)) * (Math.abs(m.av || 0) > 0.03 ? 1 : 0),
                  1.25 * m.k,
                  0,
                  0,
                  0.1 * Math.sin(now * 2 + m.ph)
                );
                Dessin.ajouter(dpCrC, _zM);
              }
            for (const j of F.J)
              if (j.k > 0.03) {
                const q = au(j.a, j.d);
                Dessin.repereEn(q, u, dpSol(q) - 0.004, j.s * j.k);
                Dessin.ajouter(dpJaC, _zM, _dK.set(j.c));
              }
          }
        }
      }
      const X = this.R;
      if (X.st !== 'loin' && !Dessin.auLoin(pl ? 99 : 18, distanceDeLaMer())) {
        X.gr = 4;
        if (pose(X, 1.15 * Math.max(0.02, X.k), (X.pi || 0) * 0.5, 0.05 * Math.sin(now * 0.5), 0.05 * Math.sin(now * 1.1))) {
          Dessin.ajouter(dpRbC, _dA);
          Dessin.attacher(_dB, _dA, 0, 0.01, -0.4, 0, 0.35 * Math.sin(now * 1.1 - 0.8), 0);
          Dessin.ajouter(dpRbQ, _dB);
        }
      }
    }
    for (const m of dpAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play || !(plongee.k > 0.3 || distanceDeLaMer() < 16)) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, r: o.r, t }),
      W = this.C,
      F = this.F,
      B = this.B;
    at(
      'lanterne',
      this.L,
      this.L.nu ? 'Les poissons-lanternes montent dîner, à la faveur de la nuit' : 'Les poissons-lanternes attendent la nuit, tout en bas'
    );
    at(
      'baudroie',
      B,
      B.st === 'happe' ? 'La baudroie retient son souffle' : 'La baudroie porte sa propre lampe. Il ne faut pas s’en approcher'
    );
    at(
      'cachalot',
      W,
      {
        haut: 'Le cachalot respire une heure de plongée d’avance',
        sonde: 'Le cachalot descend en claquant de la langue : il voit avec ses oreilles',
        cherche: 'Le cachalot cherche dans l’encre',
        remonte: 'Le cachalot remonte respirer',
        debout: 'Le cachalot dort debout, la tête vers le haut'
      }[W.st]
    );
    at(
      'calmar',
      this.K,
      this.K.st === 'fuit' ? 'Le calmar géant laisse un nuage à sa place' : 'Le calmar géant a les plus grands yeux du monde'
    );
    for (const o of this.D) at('dumbo', o, 'Le poulpe dumbo vole avec ses oreilles');
    for (const o of this.T) at('cteno', o, 'Un cténophore : ses peignes découpent la lumière en arc-en-ciel');
    at('siphono', this.S, 'Le siphonophore : une file de petits animaux qui ont décidé de n’en faire qu’un');
    if (this.R.st !== 'loin') at('requinbaleine', this.R, 'Le plus grand poisson du monde est venu manger la neige du corail');
    if (F.p && F.st !== 'attend')
      at(
        'osedax',
        F,
        {
          coule: 'Une vieille baleine s’est endormie. Elle descend, très doucement',
          festin: 'Tout le fond est venu. On mange pour des mois',
          os: 'Des vers rouges s’enracinent dans les os',
          jardin: 'La baleine est devenue un jardin'
        }[F.st]
      );
  }

  toucher(p) {
    if (!this.on || !(plongee.k > 0.3 || distanceDeLaMer() < 15)) return;
    const n = (o, a) => Sphere.distance(o.p, p) < a;
    if (n(this.K, 0.03) && this.K.st === 'derive') {
      this.K.st = 'fuit';
      this.K.t = 4;
      this.K.but = this.estLoin(this.K.p, 0.1);
    }
    if (n(this.L, 0.04)) this.L.pe = 3;
    if (n(this.B, 0.02)) this.B.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const F = this.F,
      a = (k, o, w) => L.push({ k, p: o.p, d: 12.4, w, dv: 1 });
    a('lanterne', this.L, 6);
    a('cachalot', this.C, this.C.st === 'sonde' ? 9 : 5);
    a('dumbo', this.D[0], 5);
    a('siphono', this.S, 4);
    a('baudroie', this.B, 4);
    if (F.p && F.st !== 'attend') a('osedax', F, F.st === 'coule' ? 12 : 8);
    if (this.R.st !== 'loin') a('requinbaleine', this.R, 18);
  }

  estLoin(a, m = 0.1) {
    for (let i = 0; i < 24; i++) {
      const q = Sphere.decaler(this.c, rnd(0, 0.19), rnd(0, TAU), _d3);
      if (estEnEauProfonde(q) && Sphere.distance(q, a) > m) return q.clone();
    }
    return this.c.clone();
  }

  /* ceux que la chute fait venir : myxines, crabes, vers rouges, et plus tard les anémones */
  inviter(F) {
    F.M = Array.from({ length: DPN.my }, (_, i) => ({ a: (i * TAU) / DPN.my + rnd(-0.2, 0.2), d: 0.05, k: 0, ph: rnd(0, 9) }));
    F.C = Array.from({ length: DPN.cr }, (_, i) => ({ a: i * 2.4, d: 0.1, dv: rnd(0.02, 0.034), k: 0, ph: rnd(0, 9) }));
    F.V = Array.from({ length: DPN.ve }, (_, i) => ({
      z: rnd(-0.45, 0.5),
      x: rnd(-0.06, 0.06),
      y: rnd(0.035, 0.075),
      k: 0,
      d: rnd(0, 20),
      s: rnd(0.9, 1.5)
    }));
    F.J = Array.from({ length: DPN.ja }, (_, i) => ({
      a: rnd(0, TAU),
      d: rnd(0.016, 0.055),
      k: 0,
      w: rnd(0, 40),
      s: rnd(0.9, 1.9),
      c: pick(['#ff8a9a', '#ffd07a', '#b48aff', '#8ad8ff', '#ffffff', '#ff9a5a'])
    }));
  }

  /* la baleine qui devient un jardin */
  vivreChute(dt) {
    const F = this.F;
    F.t -= dt;
    if (F.st === 'attend') {
      if (F.t <= 0) {
        const q = Sphere.placeLibre(this.c, 0.12, q => Planete.altitude(q) < -0.05, [], 0) || this.c.clone();
        Object.assign(F, { p: q.clone(), h: Sphere.capAuHasard(q), r: R - 0.12, st: 'coule', t: 60, k: 1, os: 0 });
        Sphere.repere(q);
        this.noter('baleinetombe', q);
      }
      return;
    }
    const s = dpSol(F.p);
    F.r += (F.st === 'coule' ? F.r - 0.014 * dt : s) - F.r;
    if (F.st === 'coule') {
      F.r = Math.max(s, F.r);
      if (F.r <= s + 0.002) {
        F.st = 'festin';
        F.t = 80;
        for (let i = 0; i < 12; i++)
          ocean.bulles(F.p, s + 0.03, rnd(0.04, 0.08), '#8a8478', rnd(3, 5), 0.02, Sphere.capAuHasard(F.p), 0.006);
        this.noter('baleinepose', F.p);
        this.inviter(F);
      }
      return;
    }
    const fe = F.st === 'festin';
    if (fe) {
      F.k = clamp(F.t / 70, 0, 1);
      F.os = Math.min(1, F.os + dt * 0.1);
      if (F.t < 60 && !F.d1) {
        F.d1 = 1;
        this.noter('baleinefestin', F.p);
      }
      if (F.t <= 0) {
        F.st = 'os';
        F.t = 70;
        F.d1 = 0;
        this.noter('baleineos', F.p);
      }
    } else if (F.st === 'os' && F.t <= 0) {
      F.st = 'jardin';
      F.t = 700;
      this.noter('baleinejardin', F.p);
    } else if (F.st === 'jardin' && F.t <= 0) {
      F.os -= dt * 0.05;
      if (F.os <= 0) {
        Object.assign(F, { st: 'attend', t: 60, M: [], C: [], V: [], J: [] });
        return;
      }
    }
    for (const m of F.M) {
      m.k = clamp(m.k + (fe ? 0.4 : -0.12) * dt, 0, 1);
      m.d += (0.008 + 0.008 * Math.sin(heureDuMonde * 0.4 + m.ph) - m.d + 0.004) * Math.min(1, dt * 0.8);
      m.a += dt * 0.12 * Math.sin(heureDuMonde * 0.2 + m.ph);
    }
    for (const m of F.C) {
      m.k = clamp(m.k + (F.st !== 'jardin' ? 0.3 : -0.06) * dt, 0, 1);
      m.d += (m.dv - m.d) * Math.min(1, dt * 0.15);
      m.av = 0.1 * Math.sin(heureDuMonde * 0.15 + m.ph);
      m.a += dt * m.av;
    }
    const off = F.st === 'jardin' && F.t <= 0;
    for (const v of F.V)
      if (!fe && (v.d -= dt) < 0)
        v.k = clamp(v.k + (off ? -0.1 : F.st === 'os' || F.t > 560 ? 0.15 : -0.02) * dt, F.st === 'jardin' && !off ? 0.25 : 0, 1);
    for (const j of F.J) if (F.st === 'jardin' && (j.w -= dt) < 0) j.k = clamp(j.k + (off ? -0.1 : 0.06) * dt, 0, 1);
  }
}
const grandsFonds = new GrandsFonds();
