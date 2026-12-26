/* ================= v97 : les grands fonds =================
   Tout en bas, chacun fabrique sa lumière. Les poissons-lanternes montent la nuit et redescendent le jour, la baudroie pêche à la lampe, le cachalot descend chercher le calmar géant.
   Et quand une vieille baleine s'endort, elle nourrit le fond pendant des années : d'abord un festin, puis des os, puis un jardin. */
const DPN = SUR_TELEPHONE
    ? { la: 13, cte: 5, si: 18, my: 5, cr: 6, ve: 16, ja: 12 }
    : { la: 30, cte: 9, si: 26, my: 8, cr: 9, ve: 28, ja: 20 },
  DPV = () => ({ on: 0, st: {}, c: null, L: null, B: null, C: null, K: null, D: [], T: [], S: null, R: null, F: null, vt: 0 });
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
    if (dpVa(L, L.but, L.pe > 0 ? 0.05 : 0.016, dt, 0.8) || !dpEau(L.p)) L.but = this.estLoin(L.p, 0.06);
    L.pe = Math.max(0, (L.pe || 0) - dt);
    if (nuit !== L.nu) {
      if (L.nu !== undefined) this.noter(nuit ? 'lanternemonte' : 'lanternedescend', L.p);
      L.nu = nuit;
    }
    dpPlonge(L, nuit ? R - 0.16 : 0, dt, 0.12);
    /* la baudroie */
    B.t -= dt;
    B.gu = Math.max(0, B.gu - dt * 2);
    const pr = Sphere.distance(B.p, L.p) < 0.03 && Math.abs(B.r - L.r) < 0.25;
    if (B.st === 'peche') {
      if (!B.but || dpVa(B, B.but, 0.0035, dt, 0.5) || !dpEau(B.p)) B.but = this.estLoin(B.p, 0.03);
      dpPlonge(B, dpSol(B.p) + 0.16, dt, 0.3);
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
      if (!W.but || dpVa(W, W.but, 0.02, dt, 0.6) || !dpEau(W.p)) W.but = this.estLoin(W.p, 0.1);
    };
    if (W.st === 'haut') {
      vh();
      dpPlonge(W, R - 0.1, dt, 0.9);
      if (W.t < 6 && W.r > R - 0.16 && !W.so) {
        W.so = 1;
        const q = Sphere.decalerVers(W.p, W.h, 0.035);
        lancerGerbe(0, q, ['#ffffff', '#dff4ff'], 9, 0.22, 1.7, 1.2, 0.055, 1.1);
        this.noter('cachalotsouffle', W.p);
      }
      if (W.t <= 0) {
        W.st = 'sonde';
        W.t = 26;
        W.so = 0;
        W.n++;
        this.noter('cachalotsonde', W.p);
      }
    } else if (W.st === 'sonde') {
      const d = Sphere.distance(W.p, K.p);
      dpVa(W, K.p, d < 0.06 ? 0.034 : 0.026, dt, 1.1);
      dpPlonge(W, K.r, dt, 1.1);
      if (d < 0.042 && Math.abs(W.r - K.r) < 0.22 && K.st === 'derive') {
        K.st = 'fuit';
        K.t = 5;
        K.ec = 1;
        K.but = Sphere.decalerVers(K.p, _d1.copy(K.p).sub(W.p), 0.12);
        if (!dpEau(K.but)) K.but = this.estLoin(K.p, 0.1);
        for (let i = 0; i < 9; i++)
          ocBul(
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
      dpPlonge(W, K.r, dt, 0.5);
      if (W.t <= 0) {
        W.st = 'remonte';
        W.t = 12;
      }
    } else {
      vh();
      dpPlonge(W, R - 0.1, dt, 1.1);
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
      dpPlonge(W, R - 0.42, dt, 0.6);
      W.de = Math.min(1, (W.de || 0) + dt * 0.3);
      if (W.t <= 0) {
        W.st = 'haut';
        W.t = 14;
      }
    } else W.de = Math.max(0, (W.de || 0) - dt * 0.4);
    K.t -= dt;
    if (K.st === 'fuit') {
      dpVa(K, K.but, 0.055 * clamp(K.t / 4, 0.2, 1), dt, 5);
      dpPlonge(K, 0, dt, 0.5);
      K.c = Math.min(1, K.c + dt * 2);
      if (K.t <= 0) {
        K.st = 'derive';
        K.but = null;
      }
    } else {
      K.c = Math.max(0, K.c - dt * 0.3);
      if (!K.but || dpVa(K, K.but, 0.006, dt, 0.5) || !dpEau(K.p)) K.but = this.estLoin(K.p, 0.07);
      dpPlonge(K, R - 0.5, dt, 0.3);
    }
    for (const o of this.D) {
      o.t -= dt;
      if (!o.but || dpVa(o, o.but, 0.0042, dt, 0.8) || !dpEau(o.p)) o.but = Sphere.autourDe(o.p, 0.06, dpEau, 10) || this.estLoin(o.p);
      dpPlonge(o, dpSol(o.p) + (Math.sin(heureDuMonde * 0.13 + o.ph) > 0.3 ? 0.28 : 0.1), dt, 0.25);
      if (o.t <= 0) {
        o.t = 30;
        if (Regard.estAutour(o.p, 0.1)) this.noter('dumbovole', o.p);
      }
    }
    for (const o of this.T) {
      o.p.addScaledVector(o.h, 0.0011 * dt).normalize();
      o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
      if (!dpEau(o.p)) o.h.negate();
      const s = dpSol(o.p) + 0.1;
      o.r += (clamp(s + (R - 0.1 - s) * (o.q + 0.15 * Math.sin(heureDuMonde * 0.09 + o.ph)), s, R - 0.06) - o.r) * Math.min(1, dt * 0.4);
    }
    {
      const S = this.S;
      if (dpVa(S, S.but, 0.007, dt, 0.35) || !dpEau(S.p)) S.but = this.estLoin(S.p, 0.1);
      dpPlonge(S, R - 0.38 + 0.12 * Math.sin(heureDuMonde * 0.1), dt, 0.2);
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
      dpVa(X, Planete.altitude(q) < -0.02 ? q.clone() : X.S.p, 0.012, dt, 0.9);
      X.g = 0.2;
      dpPlonge(X, R - 0.17, dt, 0.5);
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
      if (plongee.on || positionDeVue.d < 14.5) {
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
      if (this.c.dot(contemplation.vc) > 0.5 && (pl || positionDeVue.d < 17)) {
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
      if (X.st !== 'loin' && (pl || positionDeVue.d < 18)) {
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
    if (!this.on || relief.play || !(plongee.k > 0.3 || positionDeVue.d < 16)) return;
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
    if (!this.on || !(plongee.k > 0.3 || positionDeVue.d < 15)) return;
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

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  estLoin(a, m = 0.1) {
    for (let i = 0; i < 24; i++) {
      const q = Sphere.decaler(this.c, rnd(0, 0.19), rnd(0, TAU), _d3);
      if (dpEau(q) && Sphere.distance(q, a) > m) return q.clone();
    }
    return this.c.clone();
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
        for (let i = 0; i < 12; i++) ocBul(F.p, s + 0.03, rnd(0.04, 0.08), '#8a8478', rnd(3, 5), 0.02, Sphere.capAuHasard(F.p), 0.006);
        this.noter('baleinepose', F.p);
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
      F.t = 230;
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
        v.k = clamp(v.k + (off ? -0.1 : F.st === 'os' || F.t > 150 ? 0.15 : -0.02) * dt, F.st === 'jardin' && !off ? 0.25 : 0, 1);
    for (const j of F.J) if (F.st === 'jardin' && (j.w -= dt) < 0) j.k = clamp(j.k + (off ? -0.1 : 0.06) * dt, 0, 1);
  }
}
const grandsFonds = new GrandsFonds();
const _dA = new THREE.Matrix4(),
  _dB = new THREE.Matrix4(),
  _dC = new THREE.Matrix4(),
  _d1 = new V3(),
  _d2 = new V3(),
  _d3 = new V3(),
  _dK = new THREE.Color();
const dpEau = q => Planete.altitude(q) < -0.03 && !Planete.estPolaire(q),
  dpSol = q => R * (1 + Planete.altitude(q)),
  dpNuit = p => p.dot(directionDuSoleil) < -0.02;
/* nager : on tourne la tête, puis on avance ; o.r suit la profondeur voulue o.rv */
function dpVa(o, q, v, dt, tour = 1.5) {
  _d1.copy(q).addScaledVector(o.p, -o.p.dot(q));
  const d = _d1.length();
  if (d > 1e-5) {
    _d1.divideScalar(d);
    const a = Math.min(1, dt * tour),
      s = o.h.dot(_d1);
    if (s < -0.96) _d1.addScaledVector(_d2.crossVectors(o.p, o.h), 0.5);
    o.h.lerp(_d1, a);
  }
  o.p.addScaledVector(o.h, v * dt).normalize();
  o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
  o.vv = v;
  return d < Math.max(0.006, v * 1.2);
}
const dpPlonge = (o, r, dt, k = 0.5) => {
  const lo = dpSol(o.p) + (o.g || 0.05),
    c = clamp(r, lo, Math.max(lo, R - (o.gh || 0.05))),
    d = c - o.r,
    m = Math.min(Math.abs(d), dt * k * 0.3);
  o.r += Math.sign(d) * m;
  if (o.r < lo) o.r += (lo - o.r) * Math.min(1, dt * 4);
  o.pi = (o.pi || 0) + (clamp(-Math.sign(d) * Math.min(1, Math.abs(d) * 6) * 0.7, -0.8, 0.8) - (o.pi || 0)) * Math.min(1, dt * 1.5);
};

/* ---------- les bêtes ---------- */
const dpLum = (n, g, o = 0.95) =>
  Forme.enNombre(g, n, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
const dpLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 8, 6), '#4a6a86', Forme.place(0, 0, 0, 0.5, 0.9, 1.7)],
      [Forme.cone(0.012, 0.02, 4), '#6a8aa6', Forme.place(0, 0, -0.036, 0.3, 1, 1, Math.PI / 2)],
      ...Forme.oeil(0.0082, 0.004, 0.02, 0.0052, '#d8f0ff')
    ]),
    DPN.la,
    0.003
  ),
  dpLaL = dpLum(
    DPN.la,
    Forme.assembler(
      Array.from({ length: 10 }, (_, i) => [
        Forme.sphere(0.0034, 5, 4),
        '#8ae8ff',
        Forme.place((i % 2 ? 1 : -1) * 0.0085, -0.006 + 0.002 * (i % 3), -0.02 + 0.009 * (i >> 1))
      ])
    )
  );
const dpBaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 11, 9), '#4a3a44', Forme.place(0, 0, 0, 0.95, 0.9, 1.1)],
      [Forme.sphere(0.045, 8, 6), '#5a4652', Forme.place(0, 0.004, -0.075, 0.6, 0.8, 1.2)],
      [Forme.cone(0.045, 0.06, 5), '#6a5462', Forme.place(0, 0.004, -0.135, 0.25, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.056, 9, 6), '#1c1016', Forme.place(0, -0.012, 0.045, 1, 0.5, 0.8, 0.25)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.cone(0.0045, 0.026, 4),
        '#f0ece0',
        Forme.place(Math.sin((i - 4) * 0.3) * 0.052, -0.028, 0.045 + Math.cos((i - 4) * 0.3) * 0.042, 1, 1, 1, -0.25)
      ]),
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.cone(0.0045, 0.022, 4),
        '#f0ece0',
        Forme.place(Math.sin((i - 3) * 0.34) * 0.05, 0.016, 0.042 + Math.cos((i - 3) * 0.34) * 0.042, 1, 1, 1, Math.PI + 0.2)
      ]),
      Forme.branche(new V3(0, 0.062, 0.03), new V3(0, 0.13, 0.06), 0.004, 0.003, '#6a5462'),
      Forme.branche(new V3(0, 0.129, 0.06), new V3(0, 0.125, 0.118), 0.003, 0.0022, '#6a5462'),
      ...[1, -1].map(k => [Forme.sphere(0.022, 6, 4), '#6a5462', Forme.place(k * 0.072, -0.02, -0.02, 0.35, 0.7, 1, 0, k * 0.7)]),
      ...Forme.oeil(0.036, 0.042, 0.048, 0.0075, '#c8e8d0')
    ]),
    2,
    0.006
  ),
  dpBaL = dpLum(2, new THREE.SphereGeometry(0.016, 8, 6));
const dpCaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.135, 13, 10), '#5c5f68', Forme.place(0, 0, -0.05, 0.85, 0.82, 2.5)],
      [Forme.sphere(0.128, 12, 9), '#666a74', Forme.place(0, 0.022, 0.23, 0.88, 0.92, 1.5)],
      [Forme.sphere(0.05, 8, 6), '#8a8e98', Forme.place(0, -0.082, 0.22, 0.5, 0.4, 3.2)],
      [Forme.sphere(0.07, 8, 6), '#5c5f68', Forme.place(0, 0.01, -0.36, 0.55, 0.7, 1.9)],
      [Forme.sphere(0.03, 6, 5), '#5c5f68', Forme.place(0, 0.1, -0.17, 0.5, 0.8, 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.05, 7, 5), '#50535c', Forme.place(k * 0.12, -0.05, 0.08, 1.3, 0.2, 0.7, 0, k * 0.5, k * -0.35)],
        [Forme.sphere(0.0075, 6, 5), '#14141a', Forme.place(k * 0.108, -0.012, 0.15)],
        [Forme.sphere(0.0025, 4, 3), '#ffffff', Forme.place(k * 0.114, -0.009, 0.153)]
      ]),
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.cylindre(0.02, 0.02, 0.003, 9),
        '#878b95',
        Forme.place((i % 2 ? 1 : -1) * 0.098, 0.04 + 0.012 * (i % 3), 0.16 + 0.05 * i, 0.7, 1, 0.7, 0, 0, (i % 2 ? -1 : 1) * 1.2)
      ])
    ]),
    1,
    0.011
  ),
  dpCaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 6), '#5c5f68', Forme.place(0, 0, -0.05, 0.5, 0.5, 2)],
      ...[1, -1].map(k => [Forme.sphere(0.1, 8, 5), '#50535c', Forme.place(k * 0.075, 0, -0.14, 1.05, 0.14, 0.55, 0, k * -0.45)])
    ]),
    1,
    0.008
  );
const dpKaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.048, 10, 8), '#c8485a', Forme.place(0, 0, -0.1, 0.85, 0.85, 2.6)],
      [Forme.cone(0.045, 0.08, 8), '#c8485a', Forme.place(0, 0, -0.24, 1, 1, 0.9, -Math.PI / 2)],
      ...[1, -1].map(k => [Forme.sphere(0.045, 6, 4), '#d8606e', Forme.place(k * 0.045, 0, -0.22, 0.9, 0.14, 0.9, 0, k * 0.6)]),
      [Forme.sphere(0.036, 9, 7), '#d8606e', Forme.place(0, 0, 0.03, 0.95, 0.9, 1.1)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.018, 8, 6), '#f8f0d8', Forme.place(k * 0.031, 0.006, 0.03)],
        [Forme.sphere(0.011, 7, 5), '#141018', Forme.place(k * 0.042, 0.006, 0.032)],
        [Forme.sphere(0.0035, 4, 3), '#ffffff', Forme.place(k * 0.05, 0.011, 0.035)]
      ])
    ]),
    1,
    0.006
  ),
  dpKaB = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.004, 0.009, 0.2, 5), '#d8606e', Forme.place(0, -0.1, 0)],
        [Forme.sphere(0.008, 5, 4), '#f0a8a8', Forme.place(0, -0.2, 0)]
      ]),
      10,
      0.004
    ),
    0.001
  );
const dpDuC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.042, 10, 8), '#f0a07a', Forme.place(0, 0.02, 0, 1, 0.95, 1)],
      [Forme.sphere(0.05, 9, 5), '#e88a68', Forme.place(0, -0.01, 0, 1.1, 0.5, 1.1)],
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.cone(0.0075, 0.034, 4),
        '#e88a68',
        Forme.place(Math.cos(i * 0.785) * 0.042, -0.028, Math.sin(i * 0.785) * 0.042, 1, 1, 1, Math.PI)
      ]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.009, 7, 5), '#1a1418', Forme.place(k * 0.022, 0.02, 0.036)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.025, 0.024, 0.043)]
      ])
    ]),
    3,
    0.004
  ),
  dpDuO = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.026, 7, 5), '#f6b492', Forme.place(0.024, 0, 0, 1.1, 0.2, 0.75)]]),
    6,
    0.003
  );
const dpCtC = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.03, 9, 8), '#e8f4ff', Forme.place(0, 0, 0, 0.85, 1.25, 0.85)]]),
    DPN.cte,
    new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.3, depthWrite: false })
  ),
  dpCtL = dpLum(DPN.cte * 8, Forme.assembler([[Forme.sphere(0.004, 5, 4), '#ffffff', Forme.place(0, 0, 0, 0.8, 5, 0.8)]]));
const dpSiL = dpLum(
  DPN.si,
  Forme.assembler([
    [Forme.sphere(0.013, 7, 5), '#ffffff', Forme.place(0, 0, 0)],
    [Forme.cylindre(0.0015, 0.0008, 0.075, 3), '#8ab8ff', Forme.place(0, -0.04, 0)]
  ]),
  0.8
);
const dpRbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 13, 9), '#4f6f8c', Forme.place(0, 0.004, 0, 1, 0.8, 3)],
      [Forme.sphere(0.095, 11, 7), '#eef4f6', Forme.place(0, -0.018, 0.01, 0.95, 0.72, 2.9)],
      [Forme.sphere(0.09, 11, 7), '#4f6f8c', Forme.place(0, 0.006, 0.21, 1.18, 0.62, 0.9)],
      [Forme.boite(0.15, 0.012, 0.012), '#1c2832', Forme.place(0, -0.006, 0.29)],
      [Forme.sphere(0.05, 8, 6), '#4f6f8c', Forme.place(0, 0.01, -0.27, 0.6, 0.7, 2.2)],
      ocFin(0, 0.07, -0.05, 0, 1, -0.6, 0.1, 0.05, '#456480'),
      ...[1, -1].flatMap(k => [
        ocFin(k * 0.08, -0.03, 0.1, k, -0.15, -0.6, 0.17, 0.05, '#456480', 'y', 0.2),
        [Forme.sphere(0.006, 5, 4), '#12161c', Forme.place(k * 0.1, 0.004, 0.22)]
      ]),
      ...Array.from({ length: 44 }, (_, i) => {
        const z = -0.22 + (i >> 2) * 0.042,
          a = [-0.95, -0.35, 0.35, 0.95][i % 4] + ((i >> 2) & 1 ? 0.2 : -0.1),
          w = Math.sqrt(Math.max(0.05, 1 - (z / 0.3) ** 2));
        return [
          Forme.sphere(0.0075, 5, 3),
          '#f4fafc',
          Forme.place(Math.sin(a) * 0.1 * w, 0.004 + Math.cos(a) * 0.08 * w, z, 1, 0.5, 1, 0, 0, -a)
        ];
      })
    ]),
    1,
    0.009
  ),
  dpRbQ = Forme.enNombreAvecContour(
    Forme.assembler([ocFin(0, 0, 0, 0, 1, -0.7, 0.17, 0.05, '#456480'), ocFin(0, 0, 0, 0, -1, -0.7, 0.11, 0.04, '#456480')]),
    1,
    0.006
  );
/* la baleine tombée : le corps, les os, et ceux qui viennent */
const dpFoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.14, 12, 9), '#3f5878', Forme.place(0, 0.08, 0, 0.95, 0.8, 2.7)],
      [Forme.sphere(0.12, 10, 7), '#c8d4dc', Forme.place(0, 0.055, 0.08, 0.92, 0.65, 2.2)],
      [Forme.sphere(0.05, 8, 6), '#3f5878', Forme.place(0, 0.06, -0.4, 0.6, 0.5, 2)],
      ...[1, -1].map(k => [Forme.sphere(0.1, 7, 4), '#36506e', Forme.place(k * 0.08, 0.055, -0.5, 1, 0.12, 0.5, 0, k * -0.4)])
    ]),
    1,
    0.01
  ),
  dpOsC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 8, 6), '#ece4d0', Forme.place(0, 0.045, 0.3, 0.8, 0.55, 1.2)],
      [Forme.cone(0.06, 0.22, 6), '#e4dac2', Forme.place(0, 0.035, 0.46, 0.8, 1, 0.4, Math.PI / 2)],
      ...[1, -1].map(k => Forme.branche(new V3(k * 0.07, 0.02, 0.28), new V3(k * 0.015, 0.012, 0.58), 0.012, 0.007, '#ddd2b8')),
      ...Array.from({ length: 15 }, (_, i) => [
        Forme.sphere(0.019, 6, 4),
        i % 2 ? '#ece4d0' : '#ddd2b8',
        Forme.place(0, 0.045 - 0.0012 * i, 0.19 - i * 0.05, 1, 0.8, 0.9)
      ]),
      ...Array.from({ length: 7 }, (_, i) =>
        [1, -1].flatMap(k => {
          const z = 0.16 - i * 0.05,
            w = 0.1 - Math.abs(i - 2) * 0.008;
          return [
            Forme.branche(new V3(0, 0.05, z), new V3(k * w, 0.1, z - 0.01), 0.009, 0.007, '#ece4d0'),
            Forme.branche(new V3(k * w, 0.099, z - 0.01), new V3(k * w * 1.15, 0.0, z - 0.03), 0.007, 0.004, '#ddd2b8')
          ];
        })
      ).flat()
    ]),
    1,
    0.006
  );
const dpMyC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.0075, 0.0035, 0.1, 6), '#c89a9a', Forme.place(0, 0.05, 0)],
        [Forme.sphere(0.008, 6, 4), '#e0b4b0', Forme.place(0, 0.1, 0)]
      ]),
      DPN.my,
      0.003
    ),
    6
  ),
  dpCrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 8, 5), '#f0d8cc', Forme.place(0, 0.02, 0, 1.15, 0.6, 1)],
      ...Array.from({ length: 8 }, (_, i) => {
        const k = i % 2 ? 1 : -1,
          z = (0.5 - (i >> 1) / 3) * 0.03;
        return [Forme.cylindre(0.0022, 0.0016, 0.036, 3), '#e8c4b4', Forme.place(k * 0.029, 0.014, z, 1, 1, 1, 0, 0, k * 0.95)];
      }),
      ...[1, -1].map(k => [Forme.sphere(0.0075, 5, 4), '#f8e8e0', Forme.place(k * 0.017, 0.018, 0.024, 0.8, 0.8, 1.3)])
    ]),
    DPN.cr,
    0.003
  );
const dpVeC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.0022, 0.003, 0.03, 4), '#f0c8c0', Forme.place(0, 0.014, 0)],
        ...[0, 1, 2, 3].map(i => [
          Forme.cone(0.0045, 0.026, 4),
          '#e8303e',
          Forme.place(
            Math.cos(i * 1.57) * 0.005,
            0.038,
            Math.sin(i * 1.57) * 0.005,
            1,
            1,
            1,
            Math.sin(i * 1.57) * 0.4,
            0,
            -Math.cos(i * 1.57) * 0.4
          )
        ])
      ]),
      DPN.ve,
      0.002
    ),
    4
  ),
  dpJaC = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.012, 0.016, 0.03, 7), '#ffffff', Forme.place(0, 0.013, 0)],
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.cone(0.004, 0.03, 4),
          '#ffffff',
          Forme.place(
            Math.cos(i * 0.698) * 0.013,
            0.04,
            Math.sin(i * 0.698) * 0.013,
            1,
            1,
            1,
            Math.sin(i * 0.698) * 0.5,
            0,
            -Math.cos(i * 0.698) * 0.5
          )
        ])
      ]),
      DPN.ja,
      0.003
    ),
    3
  );
const dpAll = [
  dpLaC,
  dpLaL,
  dpBaC,
  dpBaL,
  dpCaC,
  dpCaQ,
  dpKaC,
  dpKaB,
  dpDuC,
  dpDuO,
  dpCtC,
  dpCtL,
  dpSiL,
  dpRbC,
  dpRbQ,
  dpFoC,
  dpOsC,
  dpMyC,
  dpCrC,
  dpVeC,
  dpJaC
];

/* ---------- la vie d'en bas ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

grandsFonds.brancher();
