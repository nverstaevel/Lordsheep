class BushAustralien extends Chronique {
  constructor() {
    super();
    Object.assign(this, OZV());
  }

  /* le billabong : une boue rousse, une eau de thé, un reflet */
  mare() {
    const pt = (r, a, h, o) => {
        Sphere.decaler(this.B, Math.max(r, 1e-5), a, o);
        return o.multiplyScalar(Planete.rayonDuSol(o) + h);
      },
      [p, q, r, s] = etQ,
      w = a => 1 + 0.1 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 5),
      T0 = (g, F, col, h) =>
        etMaille(g, T => {
          for (let k = 0; k < 30; k++) {
            const a = (k / 30) * TAU,
              b = ((k + 1) / 30) * TAU;
            for (let f = 0; f < F.length - 1; f++) {
              pt(F[f] * OZE * w(a), a, h[f], p);
              pt(F[f] * OZE * w(b), b, h[f], q);
              pt(F[f + 1] * OZE * w(a), a, h[f + 1], r);
              pt(F[f + 1] * OZE * w(b), b, h[f + 1], s);
              T(f ? [p, r, q, q, r, s] : [p, r, s], _wK.set(col[f]));
            }
          }
        });
    T0(ozBou.geometry, [0, 0.8, 1, 1.22], ['#8f4526', '#a24f2b', '#b65d34'], [0.02, 0.02, 0.03, 0.002]);
    T0(ozEau.geometry, [0, 0.35, 0.65, 0.86, 0.98], ['#2f7f86', '#3d959a', '#58adac', '#a4d8cf'], [0.034, 0.034, 0.034, 0.034, 0.03]);
  }

  vivreCasoar(dt) {
    const K = this.K;
    if (!K) return;
    const L = K.M[0],
      s = Horloge.soleil(L.p),
      nuit = s < -0.12;
    K.t -= dt;
    K.cd -= dt;
    if ((K.pt = (K.pt || 0) - dt) <= 0) {
      K.pt = 0.6;
      const w = K.cd <= 0 && ozPeur(L.p);
      if (w) {
        K.cd = 30;
        this.fuite(K, w.p, 1);
      }
    }
    const zone = r =>
        Sphere.autourDe(this.c, r, q => convientAuBush(q) && !(this.R && Sphere.distance(this.R.p, q) < 0.062), 60) || L.p.clone(),
      va = (st, t, q, e = 0.045) => {
        K.st = st;
        K.t = t;
        const P = [];
        for (const m of K.M) {
          const x =
            Sphere.placeLibre(q, e, q => convientAuBush(q) && !this.E.some(E => Sphere.distance(E.p, q) < 0.012), P, 0.042) || q.clone();
          P.push(x);
          m.tg = x;
          m.la = 0;
        }
      };
    for (const m of K.M) {
      m.saut = 0;
      m.moving = 0;
      if (K.st === 'bond') {
        if (m.la || Animal.allerA(m, m.tg, 0.062, dt, 6, convientAuBush) || m.bl > 1.5) {
          m.la = 1;
          m.bl = 0;
          m.but = 'guet';
        } else {
          m.saut = 1;
          m.but = 'bond';
        }
      } else if (K.st === 'broute') {
        if ((m.t -= dt) <= 0) {
          m.but = Math.random() < 0.3 ? 'guet' : 'mange';
          m.t = rnd(2.5, 6);
          if (m.but === 'mange' && Math.random() < 0.6) {
            const q = Sphere.autourDe(m.p, 0.016, convientAuBush, 8);
            if (q) {
              m.tg = q;
              m.la = 0;
            }
          }
        }
        if (!m.la && m.tg && m.but === 'mange') {
          m.moving = 1;
          if (Animal.allerA(m, m.tg, 0.007, dt, 2, convientAuBush) || m.bl > 1) {
            m.la = 1;
            m.bl = 0;
            m.moving = 0;
          }
        }
      }
    }
    if (K.st === 'bond') {
      if (K.M.every(m => m.la) || K.t <= 0) {
        const n = K.nx;
        K.nx = 0;
        if (n === 'sieste') {
          K.st = 'sieste';
          K.t = rnd(20, 28);
          this.noter('kangsieste', L.p);
        } else if (n === 'boit') {
          K.st = 'boit';
          K.t = 9;
        } else if (n === 'dort') {
          K.st = 'dort';
        } else {
          K.st = 'broute';
          K.t = rnd(12, 20);
          for (const m of K.M) m.t = 0;
        }
      }
    } else if (K.st === 'broute') {
      if (nuit && K.t < 6) {
        K.nx = 'dort';
        va('bond', 14, L.p, 0.035);
      } else if (K.t <= 0) {
        K.n++;
        if (s > 0.72 && K.n % 2) {
          K.nx = 'sieste';
          va('bond', 16, Sphere.decaler(pick(this.E).p, 0.02, rnd(0, 6), new V3()), 0.034);
        } else if (K.n % 4 === 1) {
          const [a, b] = [K.M[1], K.M[2]];
          K.st = 'boxe';
          K.t = 24;
          K.du = 0;
          const q = zone(0.15);
          a.tg = q;
          b.tg = q;
          a.la = b.la = 0;
        } else if (K.n % 4 === 3) {
          K.nx = 'boit';
          va('bond', 16, this.B, 0.05);
          K.M.forEach((m, i) => {
            m.tg = Sphere.decaler(this.B, OZE + 0.012, i * 1.4 + K.n, new V3());
          });
        } else {
          va('bond', 18, zone(0.19));
          Sons.bruit('kbond', L.p);
        }
      }
    } else if (K.st === 'boit') {
      for (const m of K.M) {
        m.but = 'boit';
        Animal.tournerVers(m, this.B, dt * 4);
      }
      if (K.t <= 0) {
        K.st = 'broute';
        K.t = 6;
      }
    } else if (K.st === 'sieste') {
      for (const m of K.M) m.but = m === K.M[0] && K.M.length > 3 ? 'guet2' : 'couche';
      if (K.t <= 0 || s < 0.45) {
        K.st = 'broute';
        K.t = 10;
      }
    } else if (K.st === 'dort') {
      for (const m of K.M) m.but = 'couche';
      if (s > 0.02) {
        K.st = 'broute';
        K.t = 8;
      }
    } else if (K.st === 'guet') {
      for (const m of K.M) {
        m.but = 'guet';
      }
      if (K.t <= 0) {
        va('bond', 16, K.fu, 0.05);
        Sons.bruit('kbond', L.p);
      }
    } else if (K.st === 'boxe') {
      const [a, b] = [K.M[1], K.M[2]];
      for (const m of K.M)
        if (m !== a && m !== b) {
          m.but = 'mange';
          if (m === L && K.du) {
            m.but = 'guet';
            Animal.tournerVers(m, a.p, dt * 3);
          }
        }
      if (!K.du) {
        a.but = b.but = 'bond';
        if (!a.la) {
          a.saut = 1;
          if (Animal.allerA(a, a.tg, 0.05, dt, 6, convientAuBush) || a.bl > 1.5) a.la = 1;
        } else a.but = 'guet';
        if (a.la) {
          b.tg = a.p;
          const d = Sphere.distance(a.p, b.p);
          if (d > 0.031) {
            b.saut = 1;
            Animal.allerA(b, b.tg, 0.045, dt, 7, convientAuBush);
            b.bl = 0;
          } else {
            K.du = 1;
            K.t = 13;
            this.noter('kangboxe', a.p);
          }
        } else b.but = 'guet';
        if (K.t <= 0) {
          K.st = 'broute';
          K.t = 10;
        }
      } else {
        a.but = b.but = 'boxe';
        Animal.tournerVers(a, b.p, dt * 6);
        Animal.tournerVers(b, a.p, dt * 6);
        if ((K.kt = (K.kt || 0) - dt) <= 0) {
          K.kt = rnd(1.4, 2.4);
          K.kq = K.kq === a ? b : a;
          K.kq.kk = 1;
          Sons.bruit('ktape', a.p);
        }
        if (K.t <= 0) {
          K.st = 'broute';
          K.t = 10;
        }
      }
    }
    /* le petit : dans la poche, dehors, et le plongeon */
    const j = K.j;
    j.t -= dt;
    j.saut = 0;
    j.moving = 0;
    if (j.st === 'poche') {
      j.k = Math.max(0, j.k - dt * 2.5);
      j.p.copy(L.p);
      if (j.t <= 0 && K.st === 'broute' && !nuit && !pleutIlSur(L.p)) {
        j.st = 'dehors';
        j.t = rnd(16, 26);
        j.p.copy(Sphere.decalerVers(L.p, L.h, 0.016));
        j.vp.copy(j.p);
        j.h.copy(L.h);
      }
    } else {
      j.k = Math.min(1, j.k + dt * 2.5);
      if (j.st === 'dehors') {
        if (j.t <= 0 || K.st === 'guet' || (K.st === 'bond' && K.nx !== 'sieste') || nuit || pleutIlSur(L.p)) j.st = 'rentre';
        else if (!j.tg || Animal.allerA(j, j.tg, 0.06, dt, 9, convientAuBush) || j.bl > 1) {
          j.bl = 0;
          j.but = 'guet';
          if (Math.random() < dt * 0.8) j.tg = Sphere.autourDe(L.p, 0.05, q => convientAuBush(q) && Sphere.distance(q, L.p) > 0.012, 12);
        } else {
          j.saut = 1;
          j.but = 'bond';
        }
      } else {
        const q = Sphere.decalerVers(L.p, L.h, 0.014);
        j.tg = null;
        j.saut = 1;
        j.but = 'bond';
        if (Animal.allerA(j, q, 0.12, dt, 12, convientAuBush) || Sphere.distance(j.p, q) < 0.006 || j.bl > 2) {
          j.bl = 0;
          j.st = 'poche';
          j.t = rnd(12, 20);
          this.noter('kangpoche', L.p);
        }
      }
    }
  }

  fuite(K, w, dit) {
    const L = K.M[0],
      v = _w1.copy(L.p).sub(w);
    K.fu = null;
    for (const a of [0.1, 0.15, 0.07]) {
      const q = Sphere.decalerVers(L.p, v, a);
      if (convientAuBush(q) && Sphere.distance(q, this.c) < 0.27) {
        K.fu = q;
        break;
      }
    }
    if (!K.fu) K.fu = Sphere.autourDe(this.c, 0.16, convientAuBush, 40) || L.p.clone();
    K.st = 'guet';
    K.t = 1.8;
    K.nx = 0;
    for (const m of K.M) Animal.tournerVers(m, w, 1);
    Sons.bruit('ktamb', L.p);
    if (dit) this.noter('kangtambour', L.p);
  }

  dessinerKangourous(rdt, now, see) {
    const K = this.K;
    if (!K) return;
    for (const m of K.M) {
      m.suivreEnDouceur(Math.min(1, rdt * 10));
      if (see(m.vp)) {
        m.dresserLeCorps(rdt, now);
        if (m === K.M[0] && K.j.k < 0.5) {
          Dessin.attacher(_wC, m.MB, 0, -0.082, 0.035, 0.35 + m.up * 0.4, 0.4 * Math.sin(Dessin.parPaliers(now * 0.5) * 2.1), 0);
          _wC.scale(_w3.setScalar(0.6));
          Dessin.ajouter(ozKaH, _wC);
        }
      }
    }
    const j = K.j;
    if (j.k >= 0.5) {
      j.suivreEnDouceur(Math.min(1, rdt * 12));
      if (see(j.vp)) j.dresserLeCorps(rdt, now);
    }
  }

  vivreEmeus(dt) {
    const m = this.M;
    if (!m) return;
    const s = Horloge.soleil(m.p),
      nuit = s < -0.08;
    m.t -= dt;
    m.moving = 0;
    m.soif += dt * 0.006;
    const tir = () =>
      Sphere.autourDe(
        this.c,
        0.22,
        q => convientAuBush(q) && Sphere.distance(q, m.p) > 0.05 && !(this.R && Sphere.distance(this.R.p, q) < 0.065),
        40
      );
    let v = 0.016;
    if (nuit && m.st !== 'couve') {
      m.st = 'couve';
      m.t = 5;
      m.dn = 0;
    }
    if (m.st === 'couve') {
      m.as = Math.min(1, m.as + dt * 0.5);
      if (m.as > 0.9 && !m.dn && m.P.every(p => Sphere.distance(p.p, m.p) < 0.016)) {
        m.dn = 1;
        this.noter('emeupapa', m.p);
      }
      if (!nuit) {
        m.st = 'picore';
        m.t = 4;
      }
    } else {
      m.as = Math.max(0, m.as - dt * 0.6);
      if (m.st === 'marche' || m.st === 'course' || m.st === 'vaboire') {
        v = m.st === 'course' ? 0.068 : 0.016;
        if (!m.tg) m.tg = tir();
        if (!m.tg || Animal.allerA(m, m.tg, v, dt, m.st === 'course' ? 6 : 3, convientAuBush) || m.bl > 1.5) {
          m.bl = 0;
          m.tg = null;
          if (m.st === 'course' && (m.nc = (m.nc || 0) + 1) < 3) {
            m.tg = tir();
          } else {
            const bo = m.st === 'vaboire';
            m.nc = 0;
            m.st = bo ? 'boit' : 'picore';
            m.t = bo ? 8 : rnd(5, 10);
            if (bo) m.soif = 0;
          }
        }
      } else if (m.st === 'boit') {
        Animal.tournerVers(m, this.B, dt * 4);
        if (m.t <= 0) {
          m.st = 'picore';
          m.t = 3;
        }
      } else if (m.st === 'curieux') {
        const k = this.K && this.K.M[0];
        if (!k || m.t <= 0) {
          m.st = 'marche';
          m.tg = null;
        } else if (Sphere.distance(k.p, m.p) > 0.044) Animal.allerA(m, k.p, 0.02, dt, 3, convientAuBush);
        else {
          Animal.tournerVers(m, k.p, dt * 5);
          if (!m.cu) {
            m.cu = 1;
            this.noter('emeucurieux', m.p);
          }
        }
      } else if (m.t <= 0) {
        const x = Math.random();
        if (m.soif > 0.7) {
          m.st = 'vaboire';
          m.tg = Sphere.decaler(this.B, OZE + 0.011, rnd(0, 6), new V3());
        } else if (x < 0.24) {
          m.st = 'course';
          m.tg = null;
          this.noter('emeucourse', m.p);
          Sons.bruit('ktamb', m.p);
        } else if (x < 0.5) {
          m.st = 'curieux';
          m.t = 16;
          m.cu = 0;
        } else {
          m.st = 'marche';
          m.tg = null;
        }
      }
    }
    m.P.forEach((p, i) => {
      const a = m.st === 'couve' ? i * 1.3 : 0;
      const q =
          m.st === 'couve'
            ? Sphere.decaler(m.p, 0.006, a, _w1)
            : _w1
                .copy(m.p)
                .addScaledVector(m.h, -0.017 - 0.0085 * i)
                .addScaledVector(_w2.crossVectors(m.p, m.h), (i % 2 ? 1 : -1) * 0.005)
                .normalize(),
        d = Sphere.distance(p.p, q);
      p.moving = 0;
      if (d > 0.007 || (p.ok && d > 0.002)) {
        p.ok = 1;
        const o = q.clone();
        if (Animal.allerA(p, o, Math.min(0.085, 0.015 + d * 1.2), dt, 8, Planete.convientALaCourse) || d < 0.003) p.ok = 0;
      }
    });
  }

  dessinerEmeus(rdt, now, see) {
    const m = this.M;
    if (!m) return;
    m.suivreEnDouceur(Math.min(1, rdt * 8));
    if (see(m.vp)) {
      const co = m.st === 'course' && m.moving;
      m.g += ((m.moving ? 1 : 0) - m.g) * Math.min(1, rdt * 6);
      m.pas += m.poserLesPattes(0.32 * m.sc, rdt, 0.22, 0.95);
      const pi = m.st === 'picore' && Math.sin(now * 0.9 + m.ph) > -0.3,
        k = Math.min(1, rdt * 5),
        nk =
          m.st === 'boit'
            ? 2.15
            : pi
              ? 2.2 + 0.12 * Math.sin(now * 8)
              : m.as > 0.5
                ? 0.5
                : co
                  ? 0.75
                  : 0.18 + 0.07 * Math.sin(m.pas * 2) * m.g;
      m.nk += (nk - m.nk) * k;
      m.ny += ((m.moving || pi ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.6 + m.ph) * 2.2)) - m.ny) * k;
      const s = m.sc,
        y = 0.36 - 0.25 * m.as;
      Dessin.repereEn(
        m.vp,
        Dessin.tourDeFace(m.vp, m.h),
        Planete.rayonDuSol(m.vp) + (co ? 0.035 * Math.abs(Math.sin(m.pas)) : 0.008 * Math.abs(Math.sin(m.pas)) * m.g),
        s,
        0,
        0.03 * Math.sin(m.pas) * m.g,
        0
      );
      _wB.copy(_zM);
      Dessin.attacher(_wC, _wB, 0, y, 0, pi || m.st === 'boit' ? 0.22 : 0, 0, 0);
      Dessin.ajouter(ozEmC, _wC);
      Dessin.attacher(_wH, _wC, 0, 0.035, 0.14, m.nk, m.ny, 0);
      Dessin.ajouter(ozEmN, _wH);
      if (m.as < 0.85)
        for (const x of [1, -1]) {
          Dessin.attacher(_wC, _wB, x * 0.045, y - 0.04, -0.012, m.am * m.g * pasW(m.pas + (x > 0 ? 0 : Math.PI)) - 0.9 * m.as, 0, 0);
          Dessin.ajouter(ozEmP, _wC);
        }
    }
    for (const p of m.P) {
      p.suivreEnDouceur(Math.min(1, rdt * 10));
      if (!see(p.vp)) continue;
      p.g = (p.g || 0) + ((p.moving ? 1 : 0) - (p.g || 0)) * Math.min(1, rdt * 8);
      p.pas += p.poserLesPattes(0.048 * p.sc, rdt, 0.3, 0.85);
      const as = m.as > 0.6 ? 1 : 0,
        pc = !p.moving && !as ? 0.7 * Math.max(0, Math.sin(now * 6 + p.ph)) * (Math.sin(now * 0.8 + p.ph) > 0 ? 1 : 0) : 0;
      Dessin.repereEn(
        p.vp,
        Dessin.tourDeFace(p.vp, p.h),
        Planete.rayonDuSol(p.vp) - 0.03 * as + 0.012 * Math.abs(Math.sin(p.pas)) * p.g,
        1.15 * p.sc,
        pc * 0.6,
        0,
        0
      );
      _wB.copy(_zM);
      Dessin.ajouter(ozPou, _wB);
      if (!as)
        for (const x of [1, -1]) {
          Dessin.attacher(_wC, _wB, x * 0.013, 0.042, 0, p.am * p.g * pasW(p.pas + (x > 0 ? 0 : Math.PI)) - pc * 0.6, 0, 0);
          Dessin.ajouter(ozPoP, _wC);
        }
    }
  }

  vivreKoala(dt) {
    const C = this.C;
    if (!C) return;
    C.t -= dt;
    if (C.st === 'sol') {
      const m = C.m;
      if (C.t <= 0 || Animal.allerA(m, C.pied, 0.011, dt, 3, () => true) || m.bl > 6) {
        C.E = C.nE;
        C.a = C.na;
        C.st = 'grimpe';
        C.y = 0.06;
        C.yt = rnd(0.6, 0.92);
        C.m = null;
        C.poserSurLArbre();
      } else {
        C.p.copy(m.p);
        C.h.copy(m.h);
      }
      return;
    }
    if (C.st === 'grimpe' || C.st === 'descend') {
      const d = C.yt - C.y,
        v = 0.075 * dt;
      if (Math.abs(d) <= v) {
        C.y = C.yt;
        if (C.st === 'descend') {
          C.st = 'sol';
          C.t = 40;
          C.m = Animal.naitre(C.p, { h: C.h.clone().multiplyScalar(-1) }, Koala);
          C.m.head = C.m.h;
          C.na = 0;
          C.pied = Sphere.decalerVers(C.nE.p, _w1.copy(C.p).sub(C.nE.p), 0.0085 * C.nE.s);
          let b = 9;
          for (let i = 0; i < 24; i++) {
            const d2 = Sphere.distance(Sphere.decaler(C.nE.p, 0.0078, (i * TAU) / 24, _w2), C.pied);
            if (d2 < b) {
              b = d2;
              C.na = (i * TAU) / 24;
            }
          }
          this.noter('koalaterre', C.p);
        } else {
          C.st = 'mange';
          C.t = rnd(9, 14);
          C.n++;
        }
      } else C.y += Math.sign(d) * v;
      return;
    }
    if (C.st === 'dort' && C.t <= 0) {
      if (C.n % 3 === 2 && Horloge.soleil(C.p) < 0.5 && !pleutIlSur(C.p)) {
        const V = this.E.filter(e => e !== C.E && e !== this.L.E).sort((a, b) => Sphere.distance(a.p, C.p) - Sphere.distance(b.p, C.p));
        if (V[0] && knLigne(C.E.p, V[0].p)) {
          C.nE = V[0];
          C.st = 'descend';
          C.yt = 0.02;
          C.n++;
          return;
        }
      }
      C.st = 'grimpe';
      C.yt = clamp(C.y + (C.y > 0.75 ? -1 : 1) * rnd(0.12, 0.25), 0.5, 0.95);
    } else if (C.st === 'mange' && C.t <= 0) {
      this.noter('koalafeuille', C.p);
      C.st = 'dort';
      C.t = rnd(24, 40);
    }
  }

  dessinerKoalas(rdt, now, see) {
    const C = this.C;
    if (!C || !see(C.p)) return;
    const so = C.st === 'sol',
      gr = C.st === 'grimpe' || C.st === 'descend' || so,
      u = gr ? Math.sin(now * (so ? 6 : 5)) : 0;
    C.hd = glisserVers(C.hd, C.st === 'dort' ? 0.55 : C.st === 'mange' ? 0.1 + 0.06 * Math.sin(now * 8) : -0.1, 3);
    C.ny = glisserVers(C.ny, C.st === 'dort' ? 0.5 : gr ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.35 + C.ph) * 2), 3);
    Dessin.repereEn(
      C.p,
      C.h,
      Planete.rayonDuSol(C.p) + (so ? 0.01 * Math.abs(u) : C.y * C.E.s + 0.02 * u),
      TAILLES.koala,
      so ? 0.95 : 0,
      0.08 * u,
      0,
      C.st === 'dort' ? 1 + 0.02 * Math.sin(now * 1.3) : 1
    );
    _wB.copy(_zM);
    Dessin.ajouter(ozKoC, _wB);
    Dessin.attacher(_wH, _wB, 0, 0.14, 0.012, C.hd - (so ? 0.95 : 0), C.ny + (so ? 0 : 0), C.st === 'dort' ? 0.18 : 0);
    Dessin.ajouter(ozKoH, _wH);
    if (C.st !== 'dort') Dessin.ajouter(ozKoY, _wH);
    Dessin.attacher(_wC, _wB, 0, 0.045, -0.062, 0, 0.2 * Math.sin(Dessin.parPaliers(now * 0.3) * 2), 0);
    Dessin.ajouter(ozKoB, _wC);
  }

  vivreWombat(dt) {
    const W = this.W;
    if (!W) return;
    const nuit = Horloge.soleil(W.p) < 0.16,
      pl = pleutIlSur(W.p);
    W.t -= dt;
    W.moving = 0;
    W.k = clamp(W.k + (W.st === 'dort' ? -1 : 1) * dt * 1.4, 0, 1);
    for (const c of W.cu) c.t -= dt;
    W.cu = W.cu.filter(c => c.t > 0);
    if (W.st === 'dort') {
      W.p.copy(W.nid);
      W.h.copy(W.hn);
      if (nuit && !pl && W.t <= 0) {
        W.st = 'broute';
        W.t = 3;
      }
    } else if (!nuit || pl) {
      if (W.st !== 'rentre') {
        W.st = 'rentre';
        W.tg = Sphere.decalerVers(W.nid, W.hn, 0.012);
      }
      if (Animal.allerA(W, W.tg, pl ? 0.034 : 0.016, dt, 4, convientAuBush) || W.bl > 5) {
        W.bl = 0;
        W.st = 'dort';
        W.t = 6;
      }
    } else if (W.st === 'va') {
      if (!W.tg || Animal.allerA(W, W.tg, 0.013, dt, 3, convientAuBush) || W.bl > 2) {
        W.bl = 0;
        if (++W.n % 3 === 2) {
          W.st = 'cubes';
          W.t = 4;
        } else {
          W.st = 'broute';
          W.t = rnd(4, 9);
        }
      }
    } else if (W.st === 'cubes') {
      if (W.t < 2 && !W.po) {
        W.po = 1;
        const b = Sphere.decalerVers(W.p, _w1.copy(W.h).multiplyScalar(-1), 0.013).clone();
        for (let i = 0; i < 4; i++)
          W.cu.push({
            p: Sphere.decaler(b, 0.0024 * (i ? 1 : 0), i * 2.1, new V3()),
            y: i === 3 ? 0.024 : 0,
            h: Sphere.capAuHasard(b),
            t: 90
          });
        if (W.cu.length > 10) W.cu.splice(0, W.cu.length - 10);
        this.noter('wombatcube', W.p);
      }
      if (W.t <= 0) {
        W.po = 0;
        W.st = 'broute';
        W.t = 5;
      }
    } else if (W.t <= 0) {
      W.st = 'va';
      W.tg = Sphere.autourDe(W.nid, 0.09, convientAuBush, 30);
    }
  }

  vivreEchidnes(dt) {
    const [H0, ...V] = this.H;
    if (!H0) return;
    H0.t -= dt;
    H0.moving = 0;
    const W = this.W,
      pl = pleutIlSur(H0.p),
      pr =
        (H0.pt = (H0.pt || 0) - dt) <= 0
          ? ((H0.pt = 0.7), ozPeur(H0.p) || (this.M && this.M.st === 'course' && Sphere.distance(this.M.p, H0.p) < 0.03 ? 1 : 0))
          : 0;
    if (pr && H0.st !== 'boule' && H0.st !== 'abri') {
      H0.st = 'boule';
      H0.t = 7;
      this.noter('ozboule', H0.p);
    }
    H0.bo = clamp(H0.bo + (H0.st === 'boule' ? 1 : -1) * dt * 2.2, 0, 1);
    const tr = ecosysteme.si === 3 && !pl;
    if (H0.st === 'boule') {
      if (H0.t <= 0) {
        H0.st = 'marche';
        H0.tg = null;
      }
    } else if (pl && W && H0.st !== 'abri') {
      H0.tg = H0.ab = H0.ab || Sphere.decalerVers(W.nid, W.hn, 0.011);
      if (Animal.allerA(H0, H0.ab, 0.026, dt, 4, convientAuBush) || H0.bl > 4) {
        H0.bl = 0;
        H0.st = 'abri';
        if (W.st === 'dort' || W.st === 'rentre') this.noter('wombatabri', H0.p);
      }
    } else if (H0.st === 'abri') {
      Animal.prendreLeCap(H0, W.hn, dt * 3);
      if (!pl) {
        H0.st = 'marche';
        H0.tg = null;
        H0.ab = null;
      }
    } else if (H0.st === 'marche') {
      if (!H0.tg) {
        const T = this.T.length && Math.random() < 0.6 ? pick(this.T) : null;
        H0.te = T;
        H0.tg = T ? Sphere.decaler(T.p, 0.0125 * T.s, rnd(0, 6), new V3()) : Sphere.autourDe(this.c, 0.18, convientAuBush, 30);
      }
      if (!H0.tg || Animal.allerA(H0, H0.tg, 0.011, dt, 2.5, convientAuBush) || H0.bl > 2) {
        H0.bl = 0;
        H0.st = H0.te && Sphere.distance(H0.te.p, H0.p) < 0.02 ? 'lape' : 'fouille';
        H0.t = H0.st === 'lape' ? 11 : rnd(3, 6);
        H0.tg = null;
        if (H0.st === 'lape') this.noter('echidlape', H0.p);
      }
    } else {
      if (H0.te && H0.st === 'lape') Animal.tournerVers(H0, H0.te.p, dt * 4);
      if (H0.t <= 0) H0.st = 'marche';
    }
    let P = H0;
    for (const m of V) {
      m.k = clamp(m.k + (tr ? 1 : -1) * dt * 0.5, 0, 1);
      m.bo = H0.bo;
      m.moving = 0;
      if (m.k > 0) {
        const q = _w1.copy(P.p).addScaledVector(P.h, -0.0145).normalize().clone(),
          d = Sphere.distance(q, m.p);
        if (d > 0.05 && m.k < 0.1) m.p.copy(q);
        else if (d > 0.0025) Animal.allerA(m, q, Math.min(0.03, 0.012 + d * 0.6), dt, 5, convientAuBush);
      }
      P = m;
    }
    if (tr && V.every(m => m.k > 0.9 && Sphere.distance(m.p, H0.p) < 0.045) && H0.moving && (this.tt = (this.tt || 0) - dt) <= 0) {
      this.tt = 40;
      this.noter('echidtrain', H0.p);
    }
  }

  dessinerSols(rdt, now, see) {
    const W = this.W;
    if (W && see(W.nid)) {
      Dessin.repereEn(W.nid, W.hn, Planete.rayonDuSol(W.nid), 1.7);
      Dessin.ajouter(ozTro, _zM);
    }
    if (W) {
      for (const c of W.cu)
        if (see(c.p)) {
          Dessin.repereEn(c.p, c.h, Planete.rayonDuSol(c.p) + 0.002 + c.y, 1.25);
          Dessin.ajouter(ozCub, _zM);
        }
      if (W.k > 0.03) {
        W.suivreEnDouceur(Math.min(1, rdt * 8));
        if (see(W.vp)) {
          W.g += ((W.moving ? 1 : 0) - W.g) * Math.min(1, rdt * 6);
          W.pas += W.poserLesPattes(0.046 * W.sc, rdt, 0.3, 0.75);
          Dessin.repereEn(
            W.vp,
            Dessin.tourDeFace(W.vp, W.h),
            Planete.rayonDuSol(W.vp) - 0.24 * (1 - W.k),
            W.sc,
            W.st === 'broute' ? 0.1 + 0.03 * Math.sin(now * 7) : W.st === 'cubes' ? -0.12 : 0,
            0.06 * Math.sin(W.pas) * W.g + (W.st === 'cubes' ? 0.05 * Math.sin(now * 12) : 0),
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozWoC, _wB);
          for (const [x, z] of [
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1]
          ]) {
            Dessin.attacher(_wC, _wB, x * 0.042, 0.046, z * 0.062, W.am * W.g * pasW(W.pas + (x * z > 0 ? 0 : Math.PI)), 0, 0);
            Dessin.ajouter(ozWoP, _wC);
          }
        }
      }
    }
    for (const m of this.H)
      if (m.k > 0.03) {
        m.suivreEnDouceur(Math.min(1, rdt * 8));
        if (!see(m.vp)) continue;
        m.pas += m.poserLesPattes(0.045 * m.sc, rdt, 0.3, 0.6);
        Dessin.repereEn(
          m.vp,
          Dessin.tourDeFace(m.vp, m.h),
          Planete.rayonDuSol(m.vp) - 0.016 * m.bo + 0.003,
          m.sc * (0.3 + 0.7 * m.k),
          0,
          m.moving ? 0.14 * Math.sin(m.pas) : 0,
          0,
          1 + 0.2 * m.bo + (m.st === 'boule' ? 0.02 * Math.sin(now * 9) : 0)
        );
        _wB.copy(_zM);
        Dessin.ajouter(ozEcC, _wB);
        if (m.bo < 0.85) {
          const l = m.st === 'lape' ? 0.25 * Math.sin(now * 11) : m.st === 'fouille' ? 0.3 + 0.2 * Math.sin(now * 6) : 0.1;
          Dessin.attacher(_wC, _wB, 0, 0.036, 0.068 * (1 - m.bo * 0.8), l, 0.25 * Math.sin(now * 1.7 + m.ph), 0);
          Dessin.ajouter(ozEcN, _wC);
        }
      }
  }

  vivreOrnithorynque(dt) {
    const O = this.O;
    if (!O) return;
    const ac = Horloge.soleil(this.B) < 0.3;
    O.t -= dt;
    O.k = clamp(O.k + (O.st === 'cache' || O.st === 'fond' ? -1 : 1) * dt * 1.6, 0, 1);
    if (O.st === 'nage' || O.st === 'fond') {
      O.a += dt * (O.st === 'fond' ? 0.5 : 0.75);
      O.r += (0.0165 + 0.006 * Math.sin(O.a * 1.7) - O.r) * Math.min(1, dt);
    }
    const p1 = Sphere.decaler(this.B, O.r, O.a + 0.15, _w1);
    Sphere.decaler(this.B, O.r, O.a, O.p);
    O.h
      .copy(p1)
      .sub(O.p)
      .addScaledVector(O.p, -O.p.dot(_w2.copy(p1).sub(O.p)))
      .normalize();
    if (O.st === 'cache') {
      if (ac && O.t <= 0) {
        O.st = 'nage';
        O.t = rnd(6, 10);
      }
    } else if (O.st === 'nage') {
      if (O.t <= 0) {
        if (!ac) {
          O.st = 'cache';
          O.t = 8;
        } else {
          O.st = 'fond';
          O.t = 6;
          lancerGerbe(2, O.p, ['#dff6ff'], 1, 0, 0, 0.9, 0.1, 0);
          Sons.bruit('orplouf', O.p);
        }
      }
    } else if (O.st === 'fond') {
      if (Math.random() < dt * 3)
        lancerParticule(
          2,
          _w3
            .copy(O.p)
            .multiplyScalar(Planete.rayonDuSol(O.p) + 0.045)
            .clone(),
          O.p,
          0,
          0,
          0.8,
          0.05,
          '#e8fbff',
          0
        );
      if (O.t <= 0) {
        O.st = 'mache';
        O.t = 4;
        this.noter('ornibulle', O.p);
      }
    } else if (O.t <= 0) {
      O.st = 'nage';
      O.t = rnd(6, 10);
    }
  }

  dessinerOrages(now, see) {
    const O = this.O;
    if (!O || O.k < 0.03 || !see(O.p)) return;
    Dessin.repereEn(
      O.p,
      O.h,
      Planete.rayonDuSol(O.p) + 0.036 - 0.07 * (1 - O.k) + 0.004 * Math.sin(now * 2.2),
      1.2,
      O.st === 'fond' ? 0.5 * (1 - O.k) : O.st === 'mache' ? -0.1 : 0,
      0.06 * Math.sin(now * 4),
      0
    );
    _wB.copy(_zM);
    Dessin.ajouter(ozOrC, _wB);
    Dessin.attacher(_wC, _wB, 0, 0.006, -0.062, 0.22 * Math.sin(now * 4), 0.18 * Math.sin(now * 2.6), 0);
    Dessin.ajouter(ozOrQ, _wC);
  }

  /* le martin-chasseur : il rit à l'aube et au couchant */
  vivreRieurs(dt) {
    const L = this.L;
    if (!L) return;
    const s = Horloge.soleil(L.E.p),
      jour = s > 0.03;
    L.cd -= dt;
    L.ri = Math.max(0, (L.ri || 0) - dt);
    if (L.cd <= 0 && s > -0.04 && s < 0.17 && L.B.every(b => b.st === 'perche')) {
      L.cd = 55;
      L.ri = 6.4;
      Sons.bruit('kooka', L.E.p);
      this.noter('kookarire', L.E.p);
    }
    if (L.ri > 0 && L.ri < 3.4 && !L.r2) {
      L.r2 = 1;
      Sons.bruit('kooka', L.E.p);
    }
    if (!L.ri) L.r2 = 0;
    for (const b of L.B) {
      const l = poursuivreLeVol(b, dt, 0.12),
        x = 0.19 + 0.1 * b.i;
      b.t -= dt;
      if (b.st === 'perche') {
        if (b.t <= 0 && jour && !L.ri && !pleutIlSur(b.p)) {
          const q = Sphere.autourDe(
            L.E.p,
            0.07,
            q => convientAuBush(q) && Sphere.distance(q, L.E.p) > 0.025 && !this.S.some(z => Sphere.distance(z.p, q) < 0.008),
            20
          );
          if (q && L.B[1 - b.i].st === 'perche') {
            b.st = 'plonge';
            commencerLEnvol(b, q, 0, 1.1);
          } else b.t = 5;
        }
      } else if (b.st === 'plonge') {
        if (l) {
          b.st = 'prise';
          b.t = 1.6;
          lancerGerbe(0, b.p, ['#c9774a'], 4, 0.5, 0.6, 0.5, 0.03, 2);
          this.noter('kookaplonge', b.p);
        }
      } else if (b.st === 'prise') {
        if (b.t <= 0) {
          b.st = 'remonte';
          commencerLEnvol(b, ozPerche(L.E, x), ozPy(L.E, x), 1.7);
        }
      } else if (l) {
        b.st = 'perche';
        b.t = rnd(14, 26);
        b.y = ozPy(L.E, x);
      }
    }
  }

  /* les cacatoès rosalbins : une bande bruyante */
  vivreCrottes(dt) {
    const G = this.G;
    if (!G) return;
    G.t -= dt;
    const s = Horloge.soleil(G.E.p),
      nuit = s < -0.05,
      pl = pleutIlSur(G.E.p),
      va = (st, t, F) => {
        G.st = st;
        G.t = t;
        G.O.forEach((o, i) => {
          const [q, y] = F(o, i);
          o.dl = rnd(0, 1.1);
          o.nx = [q, y];
        });
        if (!nuit) Sons.bruit('galah', G.O[0].p);
      };
    for (const o of G.O) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          commencerLEnvol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else poursuivreLeVol(o, dt, 0.4);
      o.pl += ((pl && G.st === 'perche' && o.i % 2 === 0 && !nuit ? 1 : 0) - o.pl) * Math.min(1, dt * 2);
    }
    if (pl && !nuit && G.st === 'perche' && G.O[0].pl > 0.8 && !G.bd) {
      G.bd = 1;
      this.noter('cacabain', G.E.p);
    }
    if (!pl) G.bd = 0;
    const pe =
      (G.pt = (G.pt || 0) - dt) <= 0 && G.st !== 'perche'
        ? ((G.pt = 0.5),
          Sphere.plusProcheParmi(
            [
              ...(betes.eagle && betes.eagle.alt < 2 ? [betes.eagle] : []),
              ...svPred(),
              ...(this.M && this.M.st === 'course' ? [this.M] : [])
            ],
            G.O[0].p,
            0.05
          ))
        : 0;
    if (pe || (nuit && G.st !== 'perche') || (pl && G.st !== 'perche')) {
      G.E = pick(this.E.filter(e => e !== this.L.E)) || G.E;
      va('perche', rnd(14, 22), (o, i) => ozCime(G.E, i));
      if (pe) this.noter('cacaenvol', G.E.p);
      return;
    }
    if (G.t <= 0) {
      if (nuit || pl) {
        G.t = 5;
        return;
      }
      G.n = (G.n || 0) + 1;
      if (G.st !== 'perche') {
        G.E = pick(this.E.filter(e => e !== this.L.E)) || G.E;
        va('perche', rnd(12, 20), (o, i) => ozCime(G.E, i));
      } else if (G.n % 2) {
        const a0 = rnd(0, 6);
        va('boit', 12, (o, i) => [Sphere.decaler(this.B, OZE * 1.1 + 0.004, a0 + i * 0.28, new V3()), 0.02]);
      } else {
        const c = Sphere.autourDe(this.c, 0.17, q => convientAuBush(q) && !this.E.some(e => Sphere.distance(e.p, q) < 0.03), 40) || this.c;
        va('sol', rnd(12, 18), () => [Sphere.autourDe(c, 0.03, convientAuBush, 8) || c.clone(), 0]);
      }
    }
  }

  vivreJardin(dt) {
    const J = this.J;
    if (!J) return;
    const s = Horloge.soleil(J.nid),
      jour = s > 0.06 && !pleutIlSur(J.nid),
      O = J.O,
      F = J.F,
      V = J.V,
      dev = Sphere.decalerVers(J.nid, J.h, 0.0145);
    J.t -= dt;
    const l = poursuivreLeVol(O, dt, 0.25),
      lf = poursuivreLeVol(F, dt, 0.3),
      lv = poursuivreLeVol(V, dt, 0.3),
      va = (st, t) => {
        J.st = st;
        J.t = t;
      };
    if (!jour) {
      if (J.st !== 'nuit') {
        va('nuit', 0);
        J.it = null;
        commencerLEnvol(O, ozCime(this.E[0], 5)[0], ozCime(this.E[0], 5)[1]);
        if (F.y < 0.4) commencerLEnvol(F, ozCime(this.E[0], 3)[0], ozCime(this.E[0], 3)[1]);
        V.st = 0;
      }
      return;
    }
    if (J.st === 'nuit') {
      va('retour', 0);
      commencerLEnvol(O, dev, 0);
    } else if (J.st === 'range') {
      if (l) {
        Animal.tournerVers(O, Sphere.decalerVers(J.nid, J.h, 0.0135), dt * 5);
        if (J.t <= 0) {
          if (J.n >= 6 && J.cy >= 2) {
            J.cy = 0;
            va('visite', 5);
            commencerLEnvol(F, Sphere.decalerVers(J.nid, J.h, -0.004), 0.006, 2.4);
          } else {
            va('cherche', 0);
            const X = this.F.length && Math.random() < 0.6 ? pick(this.F).p : null,
              q = Sphere.autourDe(X || J.nid, X ? 0.006 : 0.15, q => convientAuBush(q) && Sphere.distance(q, J.nid) > 0.04, 30) || dev;
            commencerLEnvol(O, q, 0);
          }
        }
      }
    } else if (J.st === 'cherche') {
      if (l) va('ramasse', 2);
    } else if (J.st === 'ramasse') {
      if (J.t <= 0) {
        J.it = pick(OZB);
        va('retour', 0);
        commencerLEnvol(O, dev, 0);
        Sons.bruit('jardin', O.p);
      }
    } else if (J.st === 'retour') {
      if (l) {
        if (J.it) {
          J.n = Math.min(9, J.n + 1);
          J.it = null;
          J.cy++;
          this.noter('jardinbleu', O.p);
        }
        va('range', rnd(5, 9));
      }
    } else if (J.st === 'visite') {
      Animal.tournerVers(O, J.nid, dt * 5);
      if (lf) {
        Animal.prendreLeCap(F, J.h, dt * 5);
        if (J.t <= 0) {
          va('danse', 11);
          J.it = '#2f6fe0';
          this.noter('jardindanse', O.p);
          Sons.bruit('jardin', O.p);
        }
      }
    } else if (J.st === 'danse') {
      Animal.tournerVers(O, F.p, dt * 6);
      if (Math.random() < dt * 0.5) Sons.bruit('jardin', O.p);
      if (J.t <= 0) {
        J.it = null;
        commencerLEnvol(F, ozCime(this.E[0], 3)[0], ozCime(this.E[0], 3)[1]);
        va('range', 6);
      }
    }
    J.vt -= dt;
    if (!V.st && J.vt <= 0 && J.n > 3 && J.st === 'cherche') {
      V.st = 1;
      commencerLEnvol(V, dev, 0);
    } else if (V.st === 1 && lv) {
      V.st = 2;
      V.w = 1.6;
    } else if (V.st === 2 && (V.w -= dt) <= 0) {
      V.st = 3;
      J.n--;
      V.it = pick(OZB);
      this.noter('jardinvol', V.p);
      commencerLEnvol(V, ozCime(this.E[this.E.length - 1], 4)[0], ozCime(this.E[this.E.length - 1], 4)[1]);
    } else if (V.st === 3 && lv) {
      V.st = 0;
      V.it = null;
      J.vt = rnd(70, 110);
    }
  }

  dessinerOiseaux(rdt, now, see) {
    const L = this.L;
    if (L)
      for (const b of L.B)
        if (see(b.p)) {
          const v = b.u < 1,
            ri = L.ri > 0 && b.st === 'perche';
          Dessin.repereEn(
            b.p,
            b.st === 'perche' ? L.E.h : b.h,
            hauteurDesPattes(b, b.y),
            TAILLES.kooka,
            v ? (b.st === 'plonge' ? 0.7 : -0.2) : b.st === 'prise' ? 0.35 : ri ? -0.35 : -0.12,
            0,
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozKoo, _wB);
          const re = ri ? Math.abs(Math.sin(now * 11 + b.i)) : 0;
          b.hd = glisserVers(b.hd, ri ? -0.75 : b.st === 'prise' ? 0.5 * Math.sin(now * 16) : v ? 0.2 : 0.1, 7);
          Dessin.attacher(_wH, _wB, 0, 0.073, 0.02, b.hd, ri || v ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.5 + b.ph) * 2.4), 0);
          Dessin.ajouter(ozKoT, _wH);
          Dessin.attacher(_wC, _wH, 0, -0.006, 0.028, 0.12 + 0.4 * re, 0, 0);
          Dessin.ajouter(ozKoM, _wC);
          ozVole(_wB, 0.9 * Math.sin(now * 17 + b.ph), !v, '#7a5a42', 0, 1.1);
        }
    const G = this.G;
    if (G)
      for (const o of G.O)
        if (see(o.p)) {
          const v = o.u < 1,
            pi = !v && (G.st === 'sol' || G.st === 'boit') ? 0.75 * Math.max(0, Math.sin(now * 5 + o.ph)) : 0;
          Dessin.repereEn(
            o.p,
            G.st === 'boit' && !v
              ? _w2
                  .copy(this.B)
                  .sub(o.p)
                  .addScaledVector(o.p, 1 - o.p.dot(this.B))
                  .normalize()
              : o.h,
            hauteurDesPattes(o, o.y) + (o.pl > 0.02 ? -0.036 * o.pl : 0),
            TAILLES.cacatoes,
            v ? -0.15 : pi,
            v ? 0.2 * Math.sin(now * 2 + o.ph) : Math.PI * o.pl,
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozCaC, _wB);
          ozVole(_wB, o.pl > 0.3 ? 0.5 * Math.sin(now * 9 + o.ph) : 0.95 * Math.sin(now * 15 + o.ph), !v && o.pl < 0.3, '#b8bcc6');
        }
    const J = this.J;
    if (J && see(J.nid)) {
      Dessin.repereEn(J.nid, J.h, Planete.rayonDuSol(J.nid), 1.35);
      Dessin.ajouter(ozTon, _zM);
      for (let i = 0; i < J.n; i++) {
        const q = ozTre(J, i);
        Dessin.repereEn(q, J.h, Planete.rayonDuSol(q) + 0.008, 1.35);
        Dessin.ajouter(ozBle, _zM, _wK.set(OZB[i % 6]));
      }
    }
    if (J)
      for (const [o, c, it] of [
        [J.O, '#2b3f8c', J.it],
        [J.F, '#8a9a4e', null],
        [J.V, '#2b3f8c', J.V.it]
      ])
        if (see(o.p)) {
          const v = o.u < 1,
            da = J.st === 'danse' && o === J.O,
            ra = (o === J.O && J.st === 'range') || (o === J.V && J.V.st === 2) || (o === J.O && J.st === 'ramasse'),
            sa = da ? Math.abs(Math.sin(now * 7)) : 0;
          Dessin.repereEn(
            o.p,
            o.h,
            hauteurDesPattes(o, o.y) + 0.05 * sa,
            TAILLES.jardinier,
            v ? -0.12 : ra ? 0.55 * Math.max(0, Math.sin(now * 5)) : da ? -0.25 : 0,
            da ? 0.22 * Math.sin(now * 14) : 0,
            da ? 0.5 * Math.sin(now * 3) : 0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozJaC, _wB, _wK.set(c));
          Dessin.ajouter(ozJaY, _wB);
          ozVole(_wB, da ? 0.35 + 0.5 * Math.sin(now * 20) : 0.95 * Math.sin(now * 19), !v && !da, c);
          if (it) {
            Dessin.attacher(_wC, _wB, 0, 0.048, 0.058, 0, 0, 0);
            Dessin.ajouter(ozBle, _wC, _wK.set(it));
          }
        }
  }

  dessiner(rdt, now) {
    for (const m of ozAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Regard.cone(0.85),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
      ozEau.visible = ozBou.visible = this.B.dot(contemplation.vc) > 0.3;
      if (this.c.dot(contemplation.vc) > 0.3) {
        for (const E of this.E)
          if (see(E.p)) {
            Dessin.repereEn(E.p, E.h, Planete.rayonDuSol(E.p) - 0.012, E.s);
            _wB.copy(_zM);
            Dessin.ajouter(ozEuT, _wB);
            const w = 0.016 * leVent * Math.sin(now * 1.2 + E.ph);
            Dessin.attacher(_wC, _wB, 0, 0, 0, w, 0, w * 0.8);
            Dessin.ajouter(ozEuC, _wC);
          }
        for (const T of this.T)
          if (see(T.p)) {
            Dessin.repereEn(T.p, T.h, Planete.rayonDuSol(T.p) - 0.01, T.s);
            Dessin.ajouter(ozTer, _zM);
          }
        for (const N of this.N)
          if (see(N.p)) {
            Dessin.repereEn(N.p, N.h, Planete.rayonDuSol(N.p) - 0.008, N.s);
            Dessin.ajouter(ozBaT, _zM);
            if (N.k > 0.1) {
              _wC
                .copy(_zM)
                .multiply(_wH.makeTranslation(0, 0.29 * (1 - N.k), 0))
                .scale(_w3.setScalar(Math.max(0.05, N.k)));
              Dessin.ajouter(ozBaF, _wC);
            }
          }
        for (const S of this.S)
          if (see(S.p)) {
            Dessin.repereEn(S.p, S.h, Planete.rayonDuSol(S.p) - 0.006, S.s);
            Dessin.ajouter(ozSpi, _zM);
          }
        for (const f of this.F)
          if (see(f.p)) {
            const w = 0.12 * leVent * Math.sin(now * 2 + f.ph);
            Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.004, f.s, w, w * 0.6);
            Dessin.ajouter(ozPaF, _zM);
          }
        if (this.R && see(this.R.p)) {
          Dessin.repereEn(this.R.p, this.R.h, Planete.rayonDuSol(this.R.p) - 0.05, this.R.s);
          Dessin.ajouter(ozRoc, _zM);
        }
        this.dessinerKangourous(rdt, now, see);
        this.dessinerEmeus(rdt, now, see);
        this.dessinerKoalas(rdt, now, see);
        this.dessinerSols(rdt, now, see);
        this.dessinerOrages(now, see);
        this.dessinerOiseaux(rdt, now, see);
      }
    } else ozEau.visible = ozBou.visible = false;
    for (const m of ozAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  toucher(p) {
    if (!this.on) return;
    const H0 = this.H[0];
    if (H0 && Sphere.distance(H0.p, p) < 0.025 && H0.st !== 'abri') {
      H0.st = 'boule';
      H0.t = 6;
      this.noter('ozboule', H0.p);
    }
    const K = this.K;
    if (K && !['guet', 'bond'].includes(K.st) && Sphere.distance(K.M[0].p, p) < 0.06) this.fuite(K, p);
    if (this.L && Sphere.distance(this.L.E.p, p) < 0.03 && !this.L.ri) {
      this.L.ri = 6.4;
      Sons.bruit('kooka', this.L.E.p);
    }
    const O = this.O;
    if (O && O.st === 'nage' && Sphere.distance(O.p, p) < 0.03) O.t = 0;
    if (this.G && this.G.st !== 'perche' && Sphere.distance(this.G.O[0].p, p) < 0.05) this.G.t = 0;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => L.push({ k, p: p || o.p, o, t }),
      M0 = this.M,
      C = this.C,
      W = this.W,
      H0 = this.H[0],
      O = this.O,
      G = this.G,
      J = this.J;
    for (const m of this.K.M) at('kangourou', m, ozTK(this.K, m));
    if (this.K.j.k > 0.5) at('kangourou', this.K.j, 'Le petit s’entraîne à bondir. Il tombe parfois');
    at(
      'emeu',
      M0,
      {
        marche: 'Le père promène ses petits rayés',
        picore: 'L’émeu picore, les petits l’imitent',
        course: 'L’émeu court. Personne ne sait pourquoi, lui non plus',
        couve: 'Les petits dorment sous le père',
        boit: 'L’émeu boit au billabong',
        vaboire: 'L’émeu a soif',
        curieux: 'L’émeu veut voir ça de plus près'
      }[M0.st]
    );
    at(
      'koala',
      C,
      {
        dort: 'Le koala dort. Il dort vingt heures par jour',
        mange: 'Le koala choisit sa feuille, longuement',
        grimpe: 'Le koala change d’étage',
        descend: 'Le koala descend à reculons',
        sol: 'Le koala change d’arbre. C’est toute une expédition'
      }[C.st]
    );
    if (W && W.k > 0.5)
      at(
        'wombat',
        W,
        {
          broute: 'Le wombat tond l’herbe, la nuit',
          va: 'Un wombat, pressé lentement',
          cubes: 'Le wombat marque son domaine. Avec des cubes',
          rentre: 'Le wombat rentre au terrier'
        }[W.st] || 'Le wombat'
      );
    if (W) at('wombat', W, H0.st === 'abri' ? 'Le terrier du wombat est ouvert à tous, les jours de pluie' : 'Le terrier du wombat', W.nid);
    at(
      'echidne',
      H0,
      {
        boule: 'L’échidné s’est mis en boule. Revenez plus tard',
        lape: 'L’échidné lape des termites, cent coups de langue par minute',
        abri: 'L’échidné attend la fin de l’averse, chez le wombat',
        fouille: 'L’échidné fouille la terre'
      }[H0.st] || (this.H[1].k > 0.5 ? 'Le petit train des échidnés : les mâles suivent la femelle' : 'L’échidné se dandine')
    );
    if (O.k > 0.4)
      at('ornitho', O, O.st === 'mache' ? 'L’ornithorynque mâche ce qu’il a trouvé au fond' : 'L’ornithorynque nage, sans faire de bruit');
    for (const b of this.L.B)
      at(
        'kooka',
        b,
        this.L.ri
          ? 'Les martins-chasseurs éclatent de rire'
          : b.st === 'prise'
            ? 'Le martin-chasseur a attrapé quelque chose'
            : 'Le martin-chasseur surveille le sol'
      );
    at(
      'cacatoes',
      G.O[0],
      G.O[0].pl > 0.5
        ? 'Sous la pluie, les cacatoès se pendent la tête en bas'
        : {
            perche: 'Les cacatoès rosalbins bavardent tout en haut',
            boit: 'La bande rose boit au billabong',
            sol: 'Les cacatoès cherchent des graines'
          }[G.st]
    );
    if (J) {
      at(
        'jardinier',
        J.O,
        {
          cherche: 'Le jardinier cherche du bleu',
          ramasse: 'Quelque chose de bleu !',
          retour: J.it ? 'Le jardinier rapporte un trésor bleu' : 'Le jardinier rentre à son allée',
          range: 'Le jardinier arrange sa collection',
          visite: 'Une femelle vient voir l’allée',
          danse: 'Le jardinier danse, son plus beau bleu au bec'
        }[J.st] || 'Le jardinier satiné'
      );
      at('jardinier', J, J.V.st === 2 ? 'Un rival vole un trésor bleu' : 'L’allée du jardinier : ' + J.n + ' trésors bleus', J.nid);
    }
    for (const E of this.E)
      at('eucalyptus', E, ecosysteme.si === 1 ? 'L’eucalyptus perd son écorce, pas ses feuilles' : 'Un eucalyptus au tronc blanc');
    for (const N of this.N) at('banksia', N, N.k > 0.6 ? 'Le banksia allume ses bougies' : 'Un banksia');
    for (const f of this.F.slice(0, 6)) at('pattekang', f, 'Des pattes-de-kangourou, rouges et vertes');
    for (const T of this.T) at('termitiere', T, 'Une termitière, plus dure que la brique');
    if (this.R)
      at(
        'rocrouge',
        this.R,
        Horloge.soleil(this.R.p) < 0.3 && Horloge.soleil(this.R.p) > -0.05 ? 'Le grand rocher s’embrase' : 'Le grand rocher rouge'
      );
    at('billabong', this, 'Le billabong : une eau qui reste quand la rivière s’en va', this.B);
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const K = this.K,
      J = this.J,
      a = (k, p, d, w) => L.push({ k, p, d, w });
    a('kangourou', K.M[K.st === 'boxe' ? 1 : 0].p, 13.6, { boxe: 22, sieste: 11, bond: 12 }[K.st] || 8);
    a('emeu', this.M.p, 13.6, this.M.st === 'course' ? 16 : 8);
    a('koala', this.C.p, 13.4, this.C.st === 'sol' ? 20 : 6);
    if (this.W && this.W.k > 0.8) a('wombat', this.W.p, 12.9, 9);
    a('echidne', this.H[0].p, 12.8, this.H[1].k > 0.8 ? 15 : 6);
    if (this.O.k > 0.8) a('ornitho', this.O.p, 12.9, 12);
    if (this.L.ri) a('kooka', this.L.E.p, 13.6, 22);
    a('cacatoes', this.G.O[0].p, 13.7, 6);
    if (J) a('jardinier', J.nid, 12.8, J.st === 'danse' || J.st === 'visite' ? 24 : 8);
  }

  compterVies(a) {
    if (!this.on) return;
    a('kangourou', this.K.M[0].p, 8, this.K.M[0]);
    a('emeu', this.M.p, 7, this.M);
    if (this.W && this.W.k > 0.8) a('wombat', this.W.p, 7, this.W);
    a('echidne', this.H[0].p, 6, this.H[0]);
    if (this.J) a('jardinier', this.J.O.p, 7, this.J.O);
  }
}
const bushAustralien = new BushAustralien();
