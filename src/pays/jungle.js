class Jungle extends Chronique {
  constructor() {
    super();
    Object.assign(this, JGV());
  }

  /* le bras mort : une berge d'argile, une eau d'ambre verte */
  mare() {
    const pt = (r, a, h, o) => {
        Sphere.decaler(this.B, Math.max(r, 1e-5), a, o);
        return o.multiplyScalar(Planete.rayonDuSol(o) + h);
      },
      [p, q, r, s] = etQ,
      w = a => 1 + 0.09 * Math.sin(a * 2 + 2) + 0.05 * Math.sin(a * 5 + 1),
      T0 = (g, F, col, h) =>
        etMaille(g, T => {
          for (let k = 0; k < 32; k++) {
            const a = (k / 32) * TAU,
              b = ((k + 1) / 32) * TAU;
            for (let f = 0; f < F.length - 1; f++) {
              pt(F[f] * JGE * w(a), a, h[f], p);
              pt(F[f] * JGE * w(b), b, h[f], q);
              pt(F[f + 1] * JGE * w(a), a, h[f + 1], r);
              pt(F[f + 1] * JGE * w(b), b, h[f + 1], s);
              T(f ? [p, r, q, q, r, s] : [p, r, s], _jK.set(col[f]));
            }
          }
        });
    T0(
      jgBou.geometry,
      [0, 0.8, 0.98, 1.08, 1.17, 1.24],
      ['#5a4a2c', '#7a6238', '#8f7446', '#8a7a48', '#7d8a48'],
      [0.02, 0.02, 0.036, 0.03, 0.018, 0.001]
    );
    T0(jgEau.geometry, [0, 0.35, 0.65, 0.86, 0.98], ['#2c6b5a', '#378069', '#4e9a7c', '#8cc4a0'], [0.04, 0.04, 0.04, 0.04, 0.036]);
  }

  eauProche(r, a) {
    return Sphere.decaler(this.B, JGE * r, a, new V3());
  }

  rive(a, d = 0.008) {
    return Sphere.decaler(this.B, JGE + d, a, new V3());
  }

  grossir() {
    return [this.J, this.X, this.W && this.W.M, this.C && this.C.M[0]];
  }

  zone(r, p) {
    return (
      Sphere.autourDe(
        this.c,
        r,
        q =>
          convientALaJungle(q) &&
          !this.grossir().some(o => o && o.p !== p && Sphere.distance(o.p, q) < 0.058) &&
          !this.E.some(E => Sphere.distance(E.p, q) < 0.013) &&
          !(this.A && Sphere.distance(this.A.p, q) < 0.03),
        60
      ) || p.clone()
    );
  }

  angle(p) {
    let b = 0,
      bd = 9;
    for (let i = 0; i < 36; i++) {
      const d = Sphere.distance(Sphere.decaler(this.B, JGE, (i * TAU) / 36, _j3), p);
      if (d < bd) {
        bd = d;
        b = (i * TAU) / 36;
      }
    }
    return b;
  }

  vivreCapybaras(dt) {
    const G = this.C;
    if (!G) return;
    const L = G.M[0],
      s = Horloge.soleil(L.p),
      nuit = s < -0.12,
      U = this.U;
    G.t -= dt;
    G.cd -= dt;
    const va = (st, t, F) => {
        G.st = st;
        G.t = t;
        G.n0 = 0;
        G.M.forEach((m, i) => {
          m.tg = F(m, i);
          m.la = 0;
          m.bl = 0;
        });
      },
      a1 = (this.a0 || 0) + 3.4,
      tous = () => G.M.every(m => m.la);
    for (const m of G.M) {
      m.eau = clamp(m.eau + (Sphere.distance(m.p, this.B) < JGE * 0.93 ? 1 : -1) * dt * 3, 0, 1);
      m.moving = 0;
      if (!m.la && m.tg) {
        if (
          Animal.allerA(
            m,
            m.tg,
            G.st === 'plonge' ? 0.085 : m.eau > 0.5 ? 0.012 : m.petit ? 0.018 : 0.014,
            dt,
            G.st === 'plonge' ? 8 : 4,
            estAuSecLoinDesCotes
          ) ||
          m.bl > 2.5
        ) {
          m.la = 1;
          m.bl = 0;
          if (G.st === 'plonge') {
            Sons.bruit('orplouf', m.p);
            lancerGerbe(2, m.p, ['#dff6e8'], 2, 0, 0, 0.9, 0.14, 0);
          }
        }
      } else if (m.eau > 0.5 && G.st === 'bain' && G.n0) {
        m.a = m.a ?? this.angle(m.p);
        if (Math.random() < dt * 0.06) {
          m.tg = this.eauProche(rnd(0.2, 0.72), a1 + rnd(-1.1, 1.1));
          m.la = 0;
        }
      }
    }
    if (G.st === 'broute') {
      if (G.t <= 0) {
        G.n++;
        if (nuit) va('dort', 30, (m, i) => this.rive(a1 + 0.3 + i * 0.28, 0.012));
        else if (this.Q.filter(f => f.fr && f.y <= 0).length > 2) {
          const f = this.Q.filter(f => f.fr);
          va('festin', 14, (m, i) => Sphere.decaler(f[i % f.length].p, 0.004, i, new V3()));
          this.noter('singefruit', f[0].p);
        } else if (s > 0.35 && G.n % 3 === 1) va('bain', rnd(24, 32), (m, i) => this.eauProche(0.35 + 0.12 * (i % 4), a1 - 0.8 + i * 0.32));
        else if (G.n % 3 === 2 && s > 0.15) va('sieste', rnd(20, 26), (m, i) => this.rive(U.a + 0.35 + i * 0.3, 0.011 + 0.012 * (i % 2)));
        else {
          const q = this.zone(0.16, L.p),
            P = [];
          va('broute', rnd(12, 18), () => {
            const x = Sphere.placeLibre(q, 0.045, convientALaJungle, P, 0.02) || q.clone();
            P.push(x);
            return x;
          });
        }
      }
    } else if (G.st === 'bain') {
      if (!G.n0 && tous()) {
        G.n0 = 1;
        this.noter('capybain', L.p);
      }
      if (G.t <= 0) {
        G.t = 0;
        G.st = 'broute';
      }
    } else if (G.st === 'sieste') {
      if (!G.n0 && tous() && U.st === 'soleil' && Sphere.distance(U.p, L.p) < 0.05) {
        G.n0 = 1;
        this.noter('capyami', L.p);
      }
      if (G.t <= 0) {
        G.st = 'broute';
        G.t = 0;
      }
    } else if (G.st === 'festin') {
      if (G.t <= 0) {
        G.st = 'broute';
        G.t = 5;
      }
    } else if (G.st === 'dort') {
      if (!nuit && G.t <= 0) {
        G.st = 'broute';
        G.t = 5;
      }
    } else if (G.st === 'guet') {
      if (G.t <= 0) {
        va('plonge', 6, (m, i) => this.eauProche(0.3 + 0.1 * (i % 5), a1 - 1 + i * 0.36));
        this.noter('capyplonge', L.p);
      }
    } else if (G.st === 'plonge') {
      if (tous() || G.t <= 0) {
        G.st = 'cache';
        G.t = 11;
      }
    } else if (G.st === 'cache') {
      if (G.t <= 0) {
        G.st = 'broute';
        G.t = 0;
        G.n = 2;
      }
    }
  }

  alerter(p) {
    const G = this.C;
    if (!G || ['guet', 'plonge', 'cache', 'bain'].includes(G.st) || G.cd > 0) return;
    G.st = 'guet';
    G.t = 1.6;
    G.cd = 25;
    for (const m of G.M) {
      m.moving = 0;
      m.la = 1;
      if (p) Animal.tournerVers(m, p, 1);
    }
    Sons.bruit('capcri', G.M[0].p);
  }

  /* l'oiseau-taxi */
  vivreCherTaxi(dt) {
    const o = this.oi,
      G = this.C;
    if (!o || !G) return;
    const m = G.M[0],
      nuit = Horloge.soleil(m.p) < -0.05;
    o.t -= dt;
    if (o.st === 'dos') {
      o.p.copy(m.p);
      o.h.copy(m.h);
      if ((m.eau > 0.85 && G.st !== 'bain') || nuit || o.t <= 0) {
        const E = this.E[0],
          [q, y] = jgCime(E, 3);
        o.y = 0.24 * m.sc * jgQd.cap.ech;
        o.st = 'part';
        commencerLEnvol(o, nuit || o.t > 0 ? q : Sphere.autourDe(m.p, 0.02, convientALaJungle, 9) || q, nuit || o.t > 0 ? y : 0);
      }
    } else if (poursuivreLeVol(o, dt, 0.15)) {
      if (o.st === 'part') {
        o.st = 'attend';
        o.t = rnd(4, 9);
      } else if (o.st === 'attend') {
        if (o.t <= 0 && !nuit && m.eau < 0.3 && !m.moving) {
          o.st = 'monte';
          commencerLEnvol(o, m.p, 0.24 * m.sc * jgQd.cap.ech, 0.9);
        }
      } else if (o.st === 'monte') {
        o.st = 'dos';
        o.t = rnd(20, 40);
        this.noter('capyoiseau', m.p);
      }
    }
  }

  vivreJaguar(dt) {
    const J = this.J;
    if (!J) return;
    const G = this.C,
      L = G.M[0],
      s = Horloge.soleil(J.p),
      X = this.X;
    J.t -= dt;
    J.moving = 0;
    J.cd = (J.cd || 0) - dt;
    const pied = E => jgPt(E, 0.5, 0.09),
      patr = () => {
        J.st = 'marche';
        J.tg = this.zone(0.2, J.p);
        J.t = 26;
      };
    if (J.st === 'arbre') {
      J.p.copy(jgPt(J.E, 0.3, 0));
      J.h.copy(jgAx(J.E));
      J.y = 0.672 * J.E.s;
      if (!J.dit && s > 0.3) {
        J.dit = 1;
        this.noter('jagarbre', J.p);
      }
      if (J.t <= 0 && s < 0.55) {
        J.st = 'saute';
        commencerLEnvol(J, pied(J.E), 0, 0.75);
      }
    } else if (J.st === 'saute') {
      if (poursuivreLeVol(J, dt, 0.06)) patr();
    } else if (J.st === 'grimpe') {
      if (poursuivreLeVol(J, dt, 0.1)) {
        J.st = 'arbre';
        J.t = rnd(20, 32);
        J.dit = 0;
      }
    } else if (J.st === 'marche') {
      if (X && X.st !== 'debout' && X.co < 0.5 && X.cd <= 0 && Sphere.distance(X.p, J.p) < 0.064) {
        X.st = 'debout';
        X.t = 5.5;
        X.cd = 70;
        J.st = 'face';
        J.t = 4.5;
        Sons.bruit('jagr', J.p);
        this.noter('jagtamanoir', J.p);
        return;
      }
      if (!J.tg || Animal.allerA(J, J.tg, 0.015, dt, 3, convientALaJungle) || J.bl > 2 || J.t <= 0) {
        J.bl = 0;
        J.n++;
        if (J.n % 5 === 0 && s > -0.2) {
          J.E = this.E[1 + (J.n % Math.min(2, this.E.length - 1))];
          J.st = 'varbre';
          J.tg = pied(J.E);
          J.t = 40;
        } else if (J.n % 5 === 2) {
          J.st = 'vapeche';
          J.tg = this.rive((this.a0 || 0) + 4.9, 0.012);
          J.t = 40;
        } else if ((J.n % 5) % 3 === 1 && !['bain', 'cache', 'plonge'].includes(G.st) && s > -0.3) {
          J.st = 'guette';
          J.t = 26;
          J.al = 0;
          this.noter('jagguette', J.p);
        } else patr();
      }
    } else if (J.st === 'guette') {
      const d = Sphere.distance(J.p, L.p);
      Animal.allerA(J, L.p, 0.0085, dt, 3, convientALaJungle);
      const S = this.S;
      if (!J.al && S && S.st !== 'dort' && Sphere.distance(S.M[0].p, J.p) < 0.15 && J.t < 20 && J.n % 2) {
        J.al = 1;
        S.al = 6;
        Sons.bruit('sapcri', S.M[0].p);
        this.noter('singealerte', S.M[0].p);
        this.alerter(J.p);
        J.t = Math.min(J.t, 4);
      }
      if (d < 0.055 && G.st !== 'guet' && !J.al) {
        J.st = 'charge';
        J.t = 3;
        Sons.bruit('jagr', J.p);
        G.cd = 0;
        this.alerter(J.p);
        G.t = 0.25;
      } else if (J.t <= 0 || J.bl > 3) {
        J.bl = 0;
        J.st = 'assis';
        J.t = 6;
      }
    } else if (J.st === 'charge') {
      let b = null,
        bd = 9;
      for (const m of G.M)
        if (m.eau < 0.5) {
          const d = Sphere.distance(m.p, J.p);
          if (d < bd) {
            bd = d;
            b = m;
          }
        }
      if (!b || J.t <= 0 || bd < 0.012) {
        J.st = 'assis';
        J.t = 7;
        J.rate = 1;
      } else Animal.allerA(J, b.p, 0.066, dt, 7, convientALaJungle);
    } else if (J.st === 'assis') {
      if (J.rate) Animal.tournerVers(J, this.B, dt * 3);
      if (J.t <= 0) {
        J.rate = 0;
        patr();
      }
    } else if (J.st === 'face') {
      if (X) Animal.tournerVers(J, X.p, dt * 5);
      if (J.t <= 0) {
        J.st = 'marche';
        J.t = 14;
        J.tg = Sphere.decalerVers(J.p, _j1.copy(J.p).sub(X.p), 0.1);
        if (!convientALaJungle(J.tg)) J.tg = this.zone(0.2, J.p);
      }
    } else if (J.st === 'vapeche') {
      if (Animal.allerA(J, J.tg, 0.015, dt, 3, convientALaJungle) || J.bl > 2 || J.t <= 0) {
        J.bl = 0;
        J.st = 'peche';
        J.t = 9;
        J.poi = 0;
      }
    } else if (J.st === 'peche') {
      Animal.prendreLeCap(
        J,
        _j1
          .copy(J.p)
          .sub(this.B)
          .addScaledVector(J.p, -J.p.dot(_j2.copy(J.p).sub(this.B)))
          .normalize(),
        dt * 4
      );
      if (!J.ta1 && J.t < 6.5) {
        J.ta1 = 1;
        lancerGerbe(2, Sphere.decalerVers(J.p, this.B, 0.017), ['#dff6e8'], 1, 0, 0, 1, 0.1, 0);
      }
      if (J.t <= 0) {
        J.ta1 = 0;
        J.st = 'croque';
        J.t = 6;
        J.poi = 1;
        Sons.bruit('orplouf', J.p);
        lancerGerbe(0, Sphere.decalerVers(J.p, this.B, 0.014), ['#bfeadb'], 7, 0.5, 1, 0.6, 0.035, 2.4);
        this.noter('jagpeche', J.p);
      }
    } else if (J.st === 'croque') {
      if (J.t <= 0) {
        J.poi = 0;
        patr();
      }
    } else if (J.st === 'varbre') {
      if (Animal.allerA(J, J.tg, 0.017, dt, 3, convientALaJungle) || J.bl > 2.5 || J.t <= 0) {
        if (Sphere.distance(J.p, J.tg) < 0.02) {
          J.y = 0;
          J.st = 'grimpe';
          commencerLEnvol(J, jgPt(J.E, 0.3, 0), 0.672 * J.E.s, 1);
        } else patr();
        J.bl = 0;
      }
    }
  }

  vivreTamarins(dt) {
    const X = this.X;
    if (!X) return;
    const nuit = Horloge.soleil(X.p) < -0.1,
      N = this.N;
    X.t -= dt;
    X.cd -= dt;
    X.moving = 0;
    X.dq = clamp((X.dq || 0) + (X.st === 'dort' ? 1 : -1) * dt, 0, 1);
    if (X.st === 'debout') {
      if (this.J) Animal.tournerVers(X, this.J.p, dt * 6);
      if (X.t <= 0) {
        X.st = 'marche';
        X.tg = null;
      }
      return;
    }
    if (nuit) {
      if (X.st !== 'dort') {
        X.st = 'dort';
        X.t = 8;
        X.di = 0;
      } else if (!X.di && X.dq >= 1) {
        X.di = 1;
        this.noter('tamanoirdort', X.p);
      }
      return;
    }
    if (X.st === 'dort') {
      X.st = 'marche';
      X.tg = null;
    }
    if (X.st === 'marche') {
      if (!X.tg) {
        X.fo = N && X.n % 3 === 1;
        X.tg = X.fo ? Sphere.decaler(N.p, 0.024, rnd(0, 6), new V3()) : this.zone(0.19, X.p);
      }
      if (Animal.allerA(X, X.tg, 0.0125, dt, 2.5, convientALaJungle) || X.bl > 2) {
        X.bl = 0;
        X.n++;
        X.st = 'leche';
        X.t = X.fo ? 9 : 4;
        X.tg = null;
        if (X.fo) {
          N.pa = 1;
          this.noter('tamanoirfourmi', X.p);
        }
      }
    } else if (X.st === 'leche') {
      if (X.fo) Animal.tournerVers(X, N.p, dt * 4);
      if (X.t <= 0) {
        X.st = 'marche';
        X.fo = 0;
      }
    }
  }

  tapir(dt) {
    const W = this.W;
    if (!W) return;
    const m = W.M,
      b = W.B,
      nuit = Horloge.soleil(m.p) < 0.14;
    W.t -= dt;
    for (const x of [m, b]) {
      x.moving = 0;
      x.eau = clamp(x.eau + (Sphere.distance(x.p, this.B) < JGE * 0.93 ? 1 : -1) * dt * 3, 0, 1);
    }
    const go = (q, st, t) => {
      W.st = st;
      W.t = t;
      m.tg = q;
      m.bl = 0;
    };
    if (W.st === 'dort') {
      if (nuit && W.t <= 0) go(this.zone(0.18, m.p), 'marche', 40);
    } else if (!nuit && W.st !== 'rentre') go(m.nid, 'rentre', 60);
    else if (W.st === 'marche' || W.st === 'nage' || W.st === 'rentre' || W.st === 'vapousse') {
      if (Animal.allerA(m, m.tg, m.eau > 0.5 ? 0.013 : 0.0135, dt, 3, estAuSecLoinDesCotes) || m.bl > 2.5 || W.t <= 0) {
        m.bl = 0;
        if (W.st === 'rentre') {
          W.st = 'dort';
          W.t = 8;
        } else if (W.st === 'vapousse' && W.po && Sphere.distance(W.po.p, m.p) < 0.03) {
          W.st = 'mange';
          W.t = 5;
        } else {
          W.st = 'broute';
          W.t = rnd(4, 7);
        }
      }
      if (W.st === 'nage' && m.eau > 0.9 && !W.dn) {
        W.dn = 1;
        this.noter('tapirnuit', m.p);
      }
    } else if (W.st === 'mange') {
      Animal.tournerVers(m, W.po.p, dt * 4);
      W.po.k = Math.max(0.02, W.po.k - dt * 0.2);
      if (W.t <= 0) {
        this.P = this.P.filter(p => p !== W.po);
        W.po = null;
        W.gr = 1;
        W.st = 'broute';
        W.t = 3;
      }
    } else if (W.t <= 0) {
      W.n++;
      if (W.gr && W.n % 2) {
        W.gr = 0;
        if (this.P.length < 7) {
          this.P.push({
            p: Sphere.decalerVers(m.p, _j1.copy(m.h).multiplyScalar(-1), 0.016),
            h: Sphere.capAuHasard(m.p),
            k: 0,
            t: rnd(15, 30),
            ta: 1
          });
          this.noter('tapirgraine', m.p);
        }
      }
      const P = this.P.filter(p => p.k > 0.85);
      if (P.length > 2) {
        W.po = P[0];
        go(Sphere.decalerVers(W.po.p, m.p, 0.017), 'vapousse', 40);
      } else if (W.n % 3 === 1) {
        W.dn = 0;
        const a = this.angle(m.p);
        go(this.rive(a + Math.PI + rnd(-0.4, 0.4), 0.015), 'nage', 45);
      } else go(this.zone(0.19, m.p), 'marche', 40);
    }
    const q = _j1.copy(m.p).addScaledVector(m.h, -0.026).addScaledVector(_j2.crossVectors(m.p, m.h), 0.02).normalize().clone(),
      d = Sphere.distance(q, b.p);
    if (d > 0.012 || (b.ok && d > 0.004)) {
      b.ok = 1;
      if (Animal.allerA(b, q, Math.min(0.05, 0.013 + d * 0.7), dt, 5, estAuSecLoinDesCotes)) b.ok = 0;
    } else b.ok = 0;
    if (b.moving && !W.dp && m.moving && Regard.estAutour(m.p, 0.12)) {
      W.dp = 1;
      this.noter('tapirpetit', b.p);
    }
  }

  vivreAgoutis(dt) {
    const A = this.G;
    if (!A) return;
    const nuit = Horloge.soleil(A.p) < -0.08,
      J = this.J;
    A.t -= dt;
    A.moving = 0;
    const pr = J && !['arbre', 'grimpe', 'saute', 'assis', 'peche', 'croque'].includes(J.st) && Sphere.distance(J.p, A.p) < 0.05;
    if (pr && A.st !== 'fuit') {
      A.st = 'fuit';
      A.t = 3;
      A.tg = Sphere.decalerVers(A.p, _j1.copy(A.p).sub(J.p), 0.09);
      if (!convientALaJungle(A.tg)) A.tg = this.zone(0.19, A.p);
      A.no = null;
    }
    if (A.st === 'fuit') {
      if (Animal.allerA(A, A.tg, 0.07, dt, 7, convientALaJungle) || A.t <= 0) {
        A.st = 'cherche';
        A.t = 2;
        A.tg = null;
      }
      return;
    }
    if (nuit) {
      A.st = 'dort';
      return;
    }
    if (A.st === 'dort') {
      A.st = 'cherche';
      A.t = 2;
    }
    if (A.st === 'cherche') {
      const n = !A.g2 && this.Q.find(q => !q.fr && q.y <= 0);
      if (n) {
        A.st = 'va';
        A.no = n;
        A.tg = Sphere.decalerVers(n.p, A.p, 0.009);
        A.bl = 0;
      } else if (A.tg) {
        if (Animal.allerA(A, A.tg, 0.02, dt, 4, convientALaJungle) || A.bl > 1.5) {
          A.tg = null;
          A.bl = 0;
          A.t = rnd(2, 5);
        }
      } else if (A.t <= 0) A.tg = Sphere.autourDe(this.E[0].p, 0.09, convientALaJungle, 20);
    } else if (A.st === 'va') {
      if (Animal.allerA(A, A.tg, 0.032, dt, 5, convientALaJungle) || A.bl > 3) {
        A.bl = 0;
        A.st = 'ouvre';
        A.t = 7;
      }
    } else if (A.st === 'ouvre') {
      Animal.tournerVers(A, A.no.p, dt * 5);
      if (A.t <= 0) {
        this.Q = this.Q.filter(q => q !== A.no);
        A.no = null;
        A.g2 = 2;
        A.st = 'emporte';
        A.tg = this.zone(0.17, A.p);
        this.noter('agoutinoix', A.p);
      }
    } else if (A.st === 'emporte') {
      if (Animal.allerA(A, A.tg, 0.034, dt, 5, convientALaJungle) || A.bl > 2) {
        A.bl = 0;
        A.st = 'creuse';
        A.t = 3.4;
      }
    } else if (A.st === 'creuse') {
      if (Math.random() < dt * 5)
        lancerParticule(
          0,
          Sphere.decalerVers(A.p, A.h, 0.008).multiplyScalar(Planete.rayonDuSol(A.p) + 0.02),
          A.p,
          0.35,
          0.5,
          0.5,
          0.02,
          '#7a5232',
          2.4
        );
      if (A.t <= 0) {
        if (this.P.length < 7) this.P.push({ p: Sphere.decalerVers(A.p, A.h, 0.008), h: Sphere.capAuHasard(A.p), k: 0, t: rnd(18, 34) });
        if (--A.g2 > 0) {
          A.st = 'emporte';
          A.tg = this.zone(0.17, A.p);
        } else {
          A.st = 'cherche';
          A.t = 3;
          A.tg = null;
        }
      }
    }
  }

  /* ce qui tombe, ce qui pousse */
  vivreChute(dt) {
    const E = this.E[0],
      jour = Horloge.soleil(E.p) > -0.05;
    if ((this.nt -= dt) <= 0) {
      this.nt = rnd(34, 52);
      if (jour && this.Q.filter(q => !q.fr).length < 3)
        this.Q.push({
          p: Sphere.autourDe(E.p, 0.034, q => convientALaJungle(q) && Sphere.distance(q, E.p) > 0.016, 20) || jgPt(E, 0.3, 0.2),
          y: 1.28 * E.s,
          v: 0,
          t: 90
        });
    }
    for (const q of this.Q) {
      if (q.y > 0) {
        q.v += dt * 2.6;
        q.y -= q.v * dt;
        if (q.y <= 0) {
          q.y = 0;
          Sons.bruit(q.fr ? 'jgpof' : 'jgtoc', q.p);
          if (!q.fr) lancerGerbe(0, q.p, ['#8a6a44'], 3, 0.4, 0.4, 0.5, 0.03, 2);
        }
      } else q.t -= dt;
      if (q.fr && q.y <= 0 && this.C && this.C.M.some(m => !m.moving && Sphere.distance(m.p, q.p) < 0.013)) q.t -= dt * 3;
    }
    this.Q = this.Q.filter(q => q.t > 0);
    for (const P of this.P) {
      if ((P.t -= dt) <= 0) {
        if (!P.d) {
          P.d = 1;
          if (!P.ta) this.noter('agoutioubli', P.p);
        }
        if (P.k < 1 && !(this.W && this.W.po === P && this.W.st === 'mange'))
          P.k = Math.min(1, P.k + dt * (pleutIlSur(P.p) ? 0.03 : 0.012));
      }
    }
  }

  deplacerSinges(E) {
    const S = this.S;
    S.E = E;
    S.st = 'voyage';
    S.t = 12;
    S.M.forEach((o, i) => {
      o.dl = i * 0.7 + rnd(0, 0.3);
      o.nx = jgCime(E, i);
    });
  }

  vivreSinges(dt) {
    const S = this.S;
    if (!S) return;
    const s = Horloge.soleil(S.E.p),
      nuit = s < -0.06,
      e = this.en;
    S.t -= dt;
    S.al = Math.max(0, S.al - dt);
    if (S.al > 0 && (S.ct = (S.ct || 0) - dt) <= 0) {
      S.ct = 1.9;
      Sons.bruit('sapcri', S.M[0].p);
    }
    for (const o of S.M) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          commencerLEnvol(o, o.nx[0], o.nx[1], clamp(Sphere.distance(o.p, o.nx[0]) * 9, 0.5, 1.6));
          o.nx = null;
        }
      } else poursuivreLeVol(o, dt, 0.22);
    }
    const pose = S.M.every(o => o.u >= 1 && !o.nx);
    if (S.st === 'voyage') {
      if (pose) {
        S.st = 'perche';
        S.t = rnd(9, 15);
      }
    } else if (S.st === 'casse') {
      const o = S.M[1];
      if (o.u >= 1 && !o.nx) {
        Animal.tournerVers(o, e.p, dt * 6);
        const c = S.co0 || 0;
        S.co0 = c + dt;
        if (Math.floor(c / 1.5) !== Math.floor(S.co0 / 1.5) && S.co0 > 1) {
          Sons.bruit('jgtoc', o.p);
          lancerGerbe(0, e.p, ['#c9a06a'], 2, 0.4, 0.7, 0.4, 0.02, 2.4);
        }
        if (S.co0 > 10.5) {
          this.noter('singenoix', o.p);
          S.st = 'voyage';
          o.dl = 0.5;
          o.nx = jgCime(S.E, 1);
        }
      } else S.co0 = 0;
      if (S.al || nuit) {
        S.st = 'voyage';
        o.dl = 0;
        o.nx = jgCime(S.E, 1);
      }
    } else if (S.t <= 0) {
      if (nuit) {
        S.st = 'dort';
        S.t = 5;
        return;
      }
      S.n++;
      S.st = 'perche';
      S.t = rnd(10, 15);
      if (S.n % 4 === 1) {
        const V = this.E.filter(E => E !== S.E).sort((a, b) => Sphere.distance(a.p, S.E.p) - Sphere.distance(b.p, S.E.p));
        this.deplacerSinges(V[S.n % 8 === 1 || V.length < 2 ? 0 : 1]);
      } else if (S.n % 4 === 2) {
        S.fr = 7;
      } else if (S.n % 4 === 3 && e && !pleutIlSur(e.p)) {
        S.st = 'casse';
        S.co0 = 0;
        S.M[1].dl = 0;
        S.M[1].nx = [Sphere.decalerVers(e.p, S.E.p, 0.0088), 0];
      } else {
        S.ep = 9;
        this.noter('singepoux', S.M[2].p);
      }
    }
    if (S.ep > 0) S.ep -= dt;
    if (S.fr > 0 && (S.ft = (S.ft || 0) - dt) <= 0) {
      S.ft = rnd(0.5, 1.1);
      S.fr--;
      const o = pick(S.M),
        q = Sphere.autourDe(S.E.p, 0.04, q => convientALaJungle(q) && Sphere.distance(q, S.E.p) > 0.013, 12);
      o.ta = 0.5;
      if (q) this.Q.push({ p: q, y: 1.25 * S.E.s, v: 0, t: rnd(22, 34), fr: 1, c: pick(['#ffab3d', '#ff6f4a', '#ffd04a']) });
    }
    for (const o of S.M) o.ta = Math.max(0, (o.ta || 0) - dt);
    if (S.st === 'dort' && s > 0.02) {
      S.st = 'perche';
      S.t = 3;
    }
  }

  vivreParesseux(dt) {
    const Z = this.Z;
    if (!Z) return;
    Z.t -= dt;
    const E = Z.E,
      v = 0.007 * dt;
    if (Z.st === 'dort' && Z.t <= 0) {
      Z.n++;
      if (Z.n % 4 === 3 && !pleutIlSur(E.p)) {
        Z.st = 'va0';
      } else {
        Z.st = 'bouge';
        Z.x1 = clamp(Z.x + (Z.x > 0.32 ? -1 : 1) * rnd(0.08, 0.16), 0.17, 0.46);
      }
    } else if (Z.st === 'bouge') {
      const d = Z.x1 - Z.x;
      if (Math.abs(d) < v) {
        Z.st = 'mange';
        Z.t = rnd(9, 14);
        this.noter('paressefeuille', E.p);
      } else Z.x += Math.sign(d) * v;
    } else if (Z.st === 'mange') {
      if (Z.t <= 0) {
        Z.st = 'dort';
        Z.t = rnd(20, 34);
      }
    } else if (Z.st === 'va0') {
      if ((Z.x -= v * 1.6) < 0.1) {
        Z.st = 'descend';
        Z.y = 0.9;
        this.noter('paressedesc', E.p);
      }
    } else if (Z.st === 'descend') {
      if ((Z.y -= dt * 0.045) < 0.13) {
        Z.st = 'sol';
        Z.t = 9;
      }
    } else if (Z.st === 'sol') {
      if (Z.t <= 0) Z.st = 'monte';
    } else if (Z.st === 'monte') {
      if ((Z.y += dt * 0.04) > 0.9) {
        Z.st = 'bouge';
        Z.x = 0.1;
        Z.x1 = 0.34;
      }
    }
  }

  vivreCaimans(dt) {
    const U = this.U;
    if (!U) return;
    const s = Horloge.soleil(this.B);
    U.t -= dt;
    U.go = 0;
    const dans = q => Sphere.distance(q, this.B) < JGE + 0.024 && estAuSecLoinDesCotes(q);
    if (U.st === 'flotte') {
      /* il dérive un peu, puis se laisse flotter */
      if (!U.tg && (U.pause = (U.pause || 0) - dt) <= 0) U.tg = this.eauProche(rnd(0.3, 0.7), U.a + rnd(-1, 1));
      if (!U.tg) U.moving = 0;
      else if (Animal.allerA(U, U.tg, 0.006, dt, 1.4, dans) || U.bl > 3) {
        U.tg = null;
        U.pause = rnd(3, 7);
        U.bl = 0;
      }
      if (U.t <= 0) {
        if (s > 0.25 && !pleutIlSur(U.p)) {
          U.st = 'sort';
          U.tg = this.rive(U.a, 0.012);
          U.t = 25;
        } else U.t = 6;
      }
    } else if (U.st === 'sort') {
      if (Animal.allerA(U, U.tg, 0.01, dt, 2.4, dans) || U.t <= 0) {
        U.st = 'soleil';
        U.t = rnd(34, 50);
        U.la = 0;
        U.tg = null;
      }
    } else if (U.st === 'soleil') {
      Animal.prendreLeCap(
        U,
        _j1
          .copy(U.p)
          .sub(this.B)
          .addScaledVector(U.p, -U.p.dot(_j2.copy(U.p).sub(this.B)))
          .cross(U.p)
          .normalize(),
        dt * 0.8
      );
      U.moving = 0;
      if (this.Y && this.Y >= 0.95 && !U.la) {
        U.la = 1;
        this.noter('caimanlarme', U.p);
      }
      const J = this.J;
      if (
        U.t <= 0 ||
        s < 0.1 ||
        pleutIlSur(U.p) ||
        (J && ['guette', 'charge', 'marche'].includes(J.st) && Sphere.distance(J.p, U.p) < 0.035)
      ) {
        U.st = 'rentre';
        U.tg = this.eauProche(0.55, U.a);
        U.t = 20;
      }
    } else if (Animal.allerA(U, U.tg, 0.024, dt, 4, dans) || U.t <= 0) {
      Sons.bruit('orplouf', U.p);
      U.st = 'flotte';
      U.t = rnd(14, 24);
      U.tg = null;
    }
    U.go = U.moving;
    U.ph = clamp(U.ph + (Sphere.distance(U.p, this.B) < JGE * 0.92 ? 1 : -1) * dt * 2, 0, 1);
    this.Y = clamp((this.Y || 0) + (U.st === 'soleil' && U.t < 38 ? 1 : -1) * dt * 0.4, 0, 1);
  }

  vivreToucans(dt) {
    const T = this.T;
    if (!T) return;
    const s = Horloge.soleil(T.E.p),
      nuit = s < -0.04;
    T.t -= dt;
    T.do = clamp((T.do || 0) + (nuit ? 1 : -1) * dt * 0.5, 0, 1);
    if (T.do >= 1 && !T.dd) {
      T.dd = 1;
      this.noter('toucandort', T.E.p);
    }
    if (!nuit) T.dd = 0;
    for (const o of T.B) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          commencerLEnvol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else poursuivreLeVol(o, dt, 0.1);
      o.la = Math.max(0, o.la - dt);
    }
    if (T.t <= 0 && !nuit) {
      T.n++;
      T.t = rnd(8, 14);
      if (T.n % 4 === 3) {
        const V = this.E.filter(E => E !== T.E && E !== this.S.E);
        T.E = pick(V.length ? V : this.E);
        T.B.forEach((o, i) => {
          o.dl = i * 0.9;
          o.nx = jgCime(T.E, i + 1);
        });
        Sons.bruit('toucri', T.B[0].p);
      } else {
        const o = T.B[T.n % 2];
        if (o.u >= 1) {
          o.la = 1.8;
          if (T.n % 4 === 2) this.noter('toucanlance', o.p);
        }
      }
    }
  }

  vivreAras(dt) {
    const G = this.R;
    if (!G) return;
    G.t -= dt;
    const s = Horloge.soleil(G.E.p),
      nuit = s < -0.06,
      pl = pleutIlSur(G.E.p),
      va = (st, t, F) => {
        G.st = st;
        G.t = t;
        G.O.forEach((o, i) => {
          o.dl = rnd(0, 1.3);
          o.nx = F(o, i);
        });
        if (!nuit) Sons.bruit('aracri', G.O[0].p);
      },
      per = () =>
        va('perche', rnd(16, 24), (o, i) => {
          const [q, y] = jgCime(G.E, i);
          return [i > 4 ? Sphere.decaler(q, 0.006, i, new V3()) : q, y];
        });
    for (const o of G.O) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          commencerLEnvol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else if (poursuivreLeVol(o, dt, 0.55) && G.st === 'argile') Animal.prendreLeCap(o, _j1.copy(this.A.h).multiplyScalar(-1), dt * 5);
    }
    if (G.st === 'argile') {
      if (!G.di && G.O.every(o => o.u >= 1 && !o.nx)) {
        G.di = 1;
        this.noter('arasargile', this.A.p);
      }
      if (G.t <= 0 || nuit || pl || (this.J && this.J.moving && Sphere.distance(this.J.p, this.A.p) < 0.05)) per();
    } else if (G.t <= 0) {
      if (nuit || pl) {
        G.t = 5;
        return;
      }
      G.n++;
      if (this.A && G.n % 2 && s < 0.75) {
        G.di = 0;
        const X = _j2.crossVectors(this.A.p, this.A.h).normalize().clone();
        va('argile', rnd(18, 26), (o, i) => [
          new V3()
            .copy(this.A.p)
            .addScaledVector(X, (i - (JGM.ar - 1) / 2) * 0.0074)
            .addScaledVector(this.A.h, 0.0062 - 0.001 * (i % 2))
            .normalize(),
          0.07 + 0.075 * (i % 3)
        ]);
      } else {
        G.E = pick(this.E.filter(E => E !== G.E));
        per();
        this.noter('arasvol', G.O[0].p);
      }
    }
  }

  vivreColibris(dt) {
    const nuit = Horloge.soleil(this.c) < -0.06;
    for (const o of this.K) {
      o.t -= dt;
      const l = poursuivreLeVol(o, dt, 0.06),
        po = (f, a) => [Sphere.decaler(f.p, 0.0062, a, new V3()), 0.285 * f.s];
      if (nuit) {
        if (o.st !== 'nuit') {
          o.st = 'nuit';
          const E = this.E[0];
          commencerLEnvol(o, jgPt(E, 0.34 + 0.05 * o.i, 0), 0.72 * E.s);
        }
        continue;
      }
      if (o.st === 'nuit') {
        o.st = 'vol';
        o.t = 0;
      }
      if (o.st === 'vol') {
        if (l) {
          o.st = 'butine';
          o.t = rnd(1.8, 3.4);
          o.rc = 0;
        }
      } else if (o.st === 'butine') {
        Animal.tournerVers(o, o.f.p, dt * 9);
        if (o.t < 0.8 && !o.rc) {
          o.rc = 1;
          if (++o.n % 5 === 0) this.noter('colibrirecul', o.p);
          const h = o.h.clone();
          commencerLEnvol(o, Sphere.decalerVers(o.p, _j1.copy(h).multiplyScalar(-1), 0.0055), o.y + 0.04, 0.7);
          o.st = 'recule';
        }
      } else if (o.st === 'recule') {
        Animal.tournerVers(o, o.f.p, dt * 12);
        if (l) {
          const V = this.H.filter(f => !this.K.some(k => k.f === f));
          o.f = pick(V.length ? V : this.H);
          const [q, y] = po(o.f, rnd(0, 6));
          commencerLEnvol(o, q, y, 0.55 + Sphere.distance(o.p, q) * 5);
          o.st = 'vol';
        }
      }
    }
  }

  /* la jacana, de feuille en feuille ; les grenouilles ; les morphos */
  vivrePetits(dt) {
    const I = this.I;
    if (I) {
      const nuit = Horloge.soleil(this.B) < -0.1;
      I.t -= dt;
      if (poursuivreLeVol(I, dt, 0.05)) {
        if (I.t <= 0 && !nuit) {
          const V = this.L.map((l, i) => i).filter(i => i !== I.l && Sphere.distance(this.L[i].p, this.L[I.l].p) < JGE * 1.1);
          I.l = pick(V.length ? V : [0]);
          const L = this.L[I.l];
          commencerLEnvol(I, Sphere.decaler(L.p, 0.003, rnd(0, 6), new V3()), 0, 0.55 + Sphere.distance(L.p, I.p) * 9);
          I.t = rnd(2.5, 6);
          if (++I.n % 5 === 2) this.noter('jacana', I.p);
        }
      }
    }
    for (const d of this.D) {
      d.t -= dt;
      const b = this.br;
      if (d.u < 1) {
        d.u = Math.min(1, d.u + dt / 0.32);
        d.p.copy(d.a0).lerp(d.a1, knD(d.u)).normalize();
      } else if (d.t <= 0) {
        d.t = rnd(0.5, 1.3);
        if (Math.random() < 0.3) d.t = rnd(3, 7);
        let q = null;
        if (d.i === 0 && b) {
          if (!d.te && Sphere.distance(d.p, b.p) > 0.03) {
            d.te = 1;
          }
          if (d.te) {
            if (Sphere.distance(d.p, b.p) < 0.009) {
              d.te = 0;
              b.n = 1;
              d.t = 5;
              this.noter('dendropere', d.p);
              d.w = 14;
            } else if (!d.w) {
              q = Sphere.decalerVers(d.p, _j1.copy(b.p).sub(d.p), Math.min(0.0072, Sphere.distance(d.p, b.p) - 0.004));
              d.t = Math.min(d.t, 1.4);
            }
          }
          if (d.w && --d.w <= 0) d.w = 0;
        }
        if (!q) q = Sphere.autourDe(d.p, 0.008, q => convientALaJungle(q) && Sphere.distance(q, b ? b.p : this.c) < 0.055, 9);
        if (q && convientALaJungle(q)) {
          d.a0 = d.p.clone();
          d.a1 = q;
          d.u = 0;
          Animal.tournerVers(d, q, 1);
        }
      }
    }
    for (const v of this.V) {
      if ((v.t -= dt) <= 0) {
        v.t = rnd(2, 5);
        v.w = rnd(-1.4, 1.4);
        if (Sphere.distance(v.p, this.c) > 0.17) ((v.w = 0), Animal.tournerVers(v, this.c, 1));
      }
      v.p.addScaledVector(v.h, dt * 0.012).normalize();
      v.h
        .addScaledVector(_j1.crossVectors(v.p, v.h), v.w * dt)
        .addScaledVector(v.p, -v.p.dot(v.h))
        .normalize();
      if (!this.md && v.i === 0 && Regard.estAutour(v.p, 0.06) && positionDeVue.d < 15) {
        this.md = 1;
        this.noter('morphoeclat', v.p);
      }
    }
  }

  fourmilier(dt) {
    const N = this.N;
    if (!N) return;
    N.pa = Math.max(0, N.pa - dt * (this.X && this.X.st === 'leche' && this.X.fo ? 0 : 0.12));
    if (!N.E) return;
    const pl = pleutIlSur(N.p);
    N.k = clamp(N.k + (pl ? -1 : 1) * dt * 0.3, 0, 1);
    for (const a of N.A) a.u = (a.u + dt * 0.035 * a.v) % 2;
    if (!N.di && N.k > 0.9 && Regard.estAutour(N.p, 0.1) && positionDeVue.d < 14.5) {
      N.di = 1;
      this.noter('fourmifeuille', N.p);
    }
  }

  dessinerBetes(rdt, now, see) {
    const k8 = Math.min(1, rdt * 8),
      nage = m => m.eau * (0.034 - 0.072 * m.sc * jgQd.cap.ech) + (m.eau > 0.5 ? 0.003 * Math.sin(now * 1.8 + m.ph) : 0),
      G = this.C,
      J = this.J,
      X = this.X,
      W = this.W,
      A = this.G;
    if (G)
      for (const m of G.M) {
        m.suivreEnDouceur(k8);
        if (!see(m.vp)) continue;
        const b = G.st,
          r = !m.moving;
        jgQF(jgQd.cap, m, rdt, now, {
          dy: nage(m),
          ga: b === 'plonge',
          co: r && (b === 'sieste' || b === 'dort'),
          hd:
            r && (b === 'broute' || b === 'festin') && m.eau < 0.3
              ? 0.75 + 0.07 * Math.sin(now * 9 + m.ph)
              : b === 'guet'
                ? -0.25
                : m.eau > 0.5
                  ? -0.22
                  : 0.12,
          ny: b === 'guet' ? 0 : undefined
        });
      }
    const o = this.oi;
    if (o && G) {
      const m = G.M[0],
        d = o.st === 'dos';
      if (see(d ? m.vp : o.p)) {
        if (d && m.MB) (Dessin.attacher(_jB, m.MB, 0, 0.078, -0.02, 0, 0.7 * Math.sin(now * 0.5), 0), _jB.scale(_j3.setScalar(1.2)));
        else {
          Dessin.repereEn(o.p, o.h, hauteurDesPattes(o, o.y), TAILLES.tyran, o.u < 1 ? -0.15 : 0);
          _jB.copy(_zM);
        }
        Dessin.ajouter(jgTyr, _jB);
        jgVole(_jB, 0.9 * Math.sin(now * 19), o.u >= 1 || d, '#7a6a3a', 0.62);
      }
    }
    if (J) {
      const ar = ['arbre', 'saute', 'grimpe'].includes(J.st);
      if (ar) {
        J.vp.copy(J.p);
        J.head = J.h;
      } else J.suivreEnDouceur(k8);
      if (see(J.vp)) {
        const b = J.st;
        jgQF(jgQd.jag, J, rdt, now, {
          dy: ar ? J.y - (b === 'arbre' ? 0.1 * J.sc * jgQd.jag.ech : 0) : 0,
          br: b === 'arbre',
          co: b === 'arbre' || (b === 'assis' && !J.rate),
          ga: b === 'charge',
          ta: b === 'guette',
          up: b === 'saute' ? -0.5 : b === 'grimpe' ? 0.7 : b === 'assis' && J.rate ? 0.38 : 0,
          hd:
            b === 'arbre'
              ? 0.35 + 0.1 * Math.sin(now * 0.7)
              : b === 'guette'
                ? 0.12
                : b === 'croque'
                  ? 0.55 + 0.1 * Math.sin(now * 8)
                  : b === 'face'
                    ? 0.3
                    : 0.1,
          ny: b === 'guette' || b === 'charge' || b === 'face' ? 0 : b === 'peche' ? 1.1 : undefined,
          qx: b === 'peche' ? -0.55 + 0.3 * Math.max(0, Math.sin(now * 2.6)) : b === 'arbre' ? -0.7 : undefined,
          qy: b === 'guette' ? 0.5 * Math.sin(now * 7) : undefined,
          f: b === 'guette' ? 0.7 : 1
        });
        if (J.poi) {
          Dessin.attacher(_jC, J.MH, 0, -0.02, 0.088, 0, Math.PI / 2, 0.25 * Math.sin(now * 17));
          Dessin.ajouter(jgPoi, _jC);
        }
      }
    }
    if (X) {
      X.suivreEnDouceur(k8);
      if (see(X.vp)) {
        const b = X.st,
          d = b === 'debout';
        jgQF(jgQd.tam, X, rdt, now, {
          co: b === 'dort',
          up: d ? 1.15 : 0,
          hd: b === 'leche' ? 0.42 + 0.06 * Math.sin(now * 12) : d ? -0.1 : b === 'dort' ? 0.5 : 0.16,
          ny: d ? 0 : b === 'dort' ? 1.1 : undefined,
          qx: b === 'dort' ? 0.9 : d ? -0.4 : undefined,
          qy: b === 'dort' ? 1.2 : undefined,
          gr: b === 'leche' && X.t > 5
        });
        if (!d && b !== 'dort') {
          Dessin.attacher(_jC, X.MB, 0, 0.082, -0.04, 0.08 * Math.sin(X.pas), 0, 0);
          _jC.scale(_j3.setScalar(1.1));
          Dessin.ajouter(jgTaB, _jC);
        }
      }
    }
    if (W)
      for (const [m, S] of [
        [W.M, jgQd.tap],
        [W.B, jgQd.tab]
      ]) {
        m.suivreEnDouceur(k8);
        if (!see(m.vp)) continue;
        const b = W.st,
          r = !m.moving;
        jgQF(S, m, rdt, now, {
          dy: nage(m) * 1.45,
          co: r && b === 'dort',
          hd: m.eau > 0.5 ? -0.5 : r && (b === 'broute' || b === 'mange') ? 0.72 + 0.08 * Math.sin(now * 7 + m.ph) : 0.12
        });
      }
    if (A) {
      A.suivreEnDouceur(Math.min(1, rdt * 11));
      if (see(A.vp)) {
        const b = A.st,
          r = !A.moving;
        jgQF(jgQd.ago, A, rdt, now, {
          ga: A.moving && b === 'fuit',
          co: b === 'dort',
          up: b === 'ouvre' ? 0.62 : 0,
          gr: r && (b === 'ouvre' || b === 'creuse'),
          hd:
            b === 'ouvre'
              ? 0.55 + 0.12 * Math.sin(now * 15)
              : b === 'creuse'
                ? 0.5
                : b === 'cherche' && r
                  ? 0.55 + 0.1 * Math.sin(now * 8)
                  : 0.08,
          ny: b === 'ouvre' || b === 'creuse' ? 0 : undefined
        });
      }
    }
    /* le caïman */
    const U = this.U;
    if (U) {
      U.suivreEnDouceur(k8);
      if (see(U.vp)) {
        U.pas += rdt * (U.go ? 6 : 0.7);
        const bo = U.st === 'soleil' ? 0.55 * this.Y + 0.3 * Math.min(1, Math.max(0, 40 - U.t) / 3) : 0;
        Dessin.repereEn(
          U.vp,
          Dessin.tourDeFace(U.vp, U.h),
          Planete.rayonDuSol(U.vp) - U.ph * 0.012 + (1 - U.ph) * 0.004,
          1.4,
          0,
          0.02 * Math.sin(U.pas) * U.go,
          0
        );
        _jB.copy(_zM);
        Dessin.ajouter(jgCmC, _jB);
        Dessin.attacher(_jH, _jB, 0, 0.035, 0.135, -bo * 0.5, 0.1 * Math.sin(now * 0.4), 0);
        Dessin.ajouter(jgCmH, _jH);
        Dessin.attacher(_jC, _jB, 0, 0.034, 0.14, bo * 0.22, 0.1 * Math.sin(now * 0.4), 0);
        Dessin.ajouter(jgCmJ, _jC);
        Dessin.attacher(_jC, _jB, 0, 0.036, -0.12, 0, (0.12 + 0.3 * U.go) * Math.sin(U.pas), 0);
        Dessin.ajouter(jgCmQ, _jC);
        if (this.Y > 0.02)
          for (let i = 0; i < 4; i++) {
            const y = this.Y,
              w = Math.sin(now * (y > 0.95 ? 2.2 : 17) + i * 2),
              e = 1 - y;
            Dessin.attacher(
              _jC,
              _jH,
              (i % 2 ? 1 : -1) * (0.024 + e * 0.15),
              0.054 + e * (0.2 + 0.05 * i) + (i > 1 ? 0.004 : 0),
              0.03 + (i > 1 ? 0.05 : 0) + e * 0.1 * Math.sin(now + i),
              0,
              i * 1.3,
              0
            );
            _jC.scale(_j3.setScalar(0.62));
            for (const [j, k] of [
              [0, 1],
              [1, -1]
            ]) {
              Dessin.attacher(_jH2, _jC, 0, 0, 0, 0, 0, k * (0.75 + 0.5 * w));
              Dessin.ajouter(jgPaA[j], _jH2, _jK.set(i % 2 ? '#ff9a2e' : '#ffd23e'));
            }
          }
      }
    }
  }

  arborer(rdt, now, see) {
    const S = this.S,
      Z = this.Z,
      T = this.T,
      R0 = this.R;
    if (S)
      S.M.forEach((o, i) => {
        if (!see(o.p)) return;
        const v = o.u < 1,
          ca = S.st === 'casse' && i === 1 && !v && o.y < 0.1,
          ep = S.ep > 0 && i === 2 && !v,
          c = ca ? ((S.co0 || 0) / 1.5) % 1 : 0,
          bra = ca ? (c < 0.7 ? -2.7 * knD(c / 0.7) : -2.7 + (2.2 * (c - 0.7)) / 0.3) : 0,
          dort = S.st === 'dort';
        Dessin.repereEn(
          o.p,
          o.h,
          hauteurDesPattes(o, o.y) + (S.al && !v ? 0.012 * Math.abs(Math.sin(now * 9 + i)) : 0),
          1.5 * o.sc,
          v ? -0.55 : dort ? 0.4 : ca ? 0.16 : 0,
          0,
          ep ? Math.sin(now * 0.3) * 0.3 : 0,
          1 + 0.015 * Math.sin(now * 2 + o.ph)
        );
        _jB.copy(_zM);
        Dessin.ajouter(jgSaC, _jB);
        Dessin.attacher(
          _jH,
          _jB,
          0,
          0.112,
          0.01,
          dort ? 0.5 : ca ? 0.3 : ep ? 0.45 : S.al ? 0.35 : 0.05,
          v || ca || S.al ? 0 : 0.9 * Math.sin(Dessin.parPaliers(now * 0.6 + o.ph) * 2.3),
          dort ? 0.2 : 0
        );
        Dessin.ajouter(jgSaH, _jH);
        for (const k of [1, -1]) {
          Dessin.attacher(
            _jC,
            _jB,
            k * 0.029,
            0.084,
            0.012,
            v ? -2.4 + 0.5 * k * Math.sin(now * 9) : ca ? bra : ep ? -1.1 + 0.25 * Math.sin(now * 10 + k) : o.ta > 0 ? -1.9 : -0.45,
            0,
            ca ? -k * 0.22 : k * 0.12
          );
          Dessin.ajouter(jgSaB, _jC);
        }
        if (ca) {
          Dessin.attacher(_jC, _jB, 0, 0.084 - 0.066 * Math.cos(bra), 0.012 - 0.066 * Math.sin(bra) + 0.012, 0, 0, 0);
          Dessin.ajouter(jgCai, _jC);
        }
        Dessin.attacher(_jC, _jB, 0, 0.03, -0.032, v ? 0.35 : -0.15, 0.25 * Math.sin(now * 1.4 + o.ph), 0);
        Dessin.ajouter(jgSaQ, _jC);
      });
    if (Z && see(Z.E.p)) {
      const E = Z.E,
        tr = ['descend', 'sol', 'monte'].includes(Z.st),
        p = tr ? jgPt(E, 0, 0.052 + 0.022 * (1 - Z.y)) : jgPt(E, -Z.x, 0),
        h = tr ? E.h : jgAx(E, Z.st === 'va0' ? 1 : -1),
        y = (tr ? Z.y : 0.93 + (0.105 * Z.x) / 0.54 - 0.022) * E.s,
        k = Math.min(1, rdt * 2);
      if (!Z.vp || Z.vp.dot(p) < 0.99) {
        Z.vp = p.clone();
        Z.vh.copy(h);
        Z.vy = y;
        Z.pi = tr ? -Math.PI / 2 : 0;
      }
      Z.vp.lerp(p, k).normalize();
      Z.vh.lerp(h, k);
      Z.vy += (y - Z.vy) * k;
      Z.pi += ((tr ? -Math.PI / 2 : 0) - Z.pi) * k;
      Z.vh.addScaledVector(Z.vp, -Z.vp.dot(Z.vh));
      if (Z.vh.lengthSq() < 1e-4) Z.vh.copy(E.h);
      Z.vh.normalize();
      const bg = ['bouge', 'va0', 'descend', 'monte'].includes(Z.st) ? Math.sin(now * 1.4) : 0;
      Dessin.repereEn(
        Z.vp,
        Z.vh,
        Planete.rayonDuSol(E.p) + Z.vy,
        TAILLES.paresseux,
        Z.pi + 0.04 * bg,
        0.05 * Math.sin(now * 0.8) + 0.05 * bg,
        0
      );
      _jB.copy(_zM);
      Dessin.ajouter(jgPrC, _jB);
      Z.hd = glisserVers(Z.hd, Z.st === 'dort' ? 0.5 : Z.st === 'mange' ? -0.25 + 0.06 * Math.sin(now * 4) : -0.1, 1.2);
      Z.ny = glisserVers(Z.ny, Z.st === 'dort' ? 0.3 : 1.2 * Math.sin(Dessin.parPaliers(now * 0.16 + Z.ph) * 2.1), 1);
      Dessin.attacher(_jH, _jB, 0, -0.115, 0.108, Z.hd - Z.pi * 0.8, Z.ny, 0);
      Dessin.ajouter(jgPrH, _jH);
    }
    if (T)
      for (const o of T.B)
        if (see(o.p)) {
          const v = o.u < 1,
            l = o.la > 0 ? 1 - o.la / 1.8 : -1,
            dq = T.do * (v ? 0 : 1);
          Dessin.repereEn(o.p, o.h, hauteurDesPattes(o, o.y), TAILLES.toucan, v ? -0.12 : l >= 0 ? -0.2 : 0, 0, 0);
          _jB.copy(_zM);
          Dessin.ajouter(jgToC, _jB);
          o.hd = glisserVers(o.hd, dq > 0.5 ? 0.35 : l >= 0 ? (l < 0.25 ? 0.5 : -0.95) : 0.05, 9);
          o.ny = glisserVers(o.ny, dq > 0.5 ? 2.7 : v || l >= 0 ? 0 : 1.1 * Math.sin(Dessin.parPaliers(now * 0.7 + o.ph) * 2.6), 5);
          Dessin.attacher(_jH, _jB, 0, 0.083, 0.022, o.hd, o.ny, 0);
          Dessin.ajouter(jgToT, _jH);
          if (l >= 0 && l < 0.8) {
            const f = Math.max(0, (l - 0.25) / 0.55);
            Dessin.attacher(_jC, _jB, 0, 0.083 + (l < 0.25 ? -0.02 : 0.06 + 0.5 * f * (1 - f)), 0.1 - 0.04 * f, 0, 0, 0);
            Dessin.ajouter(jgFru, _jC, _jK.set('#ff5a4a'));
          }
          jgVole(_jB, 0.85 * Math.sin(now * 14 + o.ph), !v, '#1c1a20', 1.1);
        }
    if (R0)
      for (const o of R0.O)
        if (see(o.p)) {
          const v = o.u < 1,
            ar = R0.st === 'argile' && !v && !o.nx;
          Dessin.repereEn(
            o.p,
            o.h,
            hauteurDesPattes(o, o.y),
            1.55,
            v ? -0.1 : ar ? -0.75 + 0.3 * Math.max(0, Math.sin(now * 5 + o.ph)) : 0.06 * Math.sin(now * 1.5 + o.ph),
            v ? 0.18 * Math.sin(now * 1.7 + o.ph) : 0,
            0
          );
          _jB.copy(_zM);
          Dessin.ajouter(o.i % 2 ? jgArB : jgArR, _jB);
          jgVole(
            _jB,
            ar && Math.sin(now * 0.9 + o.ph) > 0.8 ? 0.4 + 0.5 * Math.sin(now * 18) : 0.95 * Math.sin(now * 12 + o.ph),
            !v && !(ar && Math.sin(now * 0.9 + o.ph) > 0.8),
            o.i % 2 ? '#2f8fe8' : '#2f6fe0',
            1.12
          );
        }
  }

  dessinerMenus(rdt, now, see) {
    for (const o of this.K)
      if (see(o.p)) {
        const n = o.st === 'nuit' && o.u >= 1;
        Dessin.repereEn(
          o.p,
          o.h,
          hauteurDesPattes(o, o.y) + (n ? 0.016 : 0.008 * Math.sin(now * 4 + o.ph)),
          1.75,
          n ? -0.5 : o.st === 'vol' ? 0.25 : -0.12,
          0,
          0,
          n ? 1.15 : 1
        );
        _jB.copy(_zM);
        Dessin.ajouter(jgCoC, _jB);
        if (!n)
          for (const k of [1, -1]) {
            const f = Math.sin(now * 61 + k);
            Dessin.attacher(_jC, _jB, k * 0.007, 0.004, 0, 0.2, k > 0 ? 0 : Math.PI, 0.75 * f);
            Dessin.ajouter(jgCoA, _jC);
          }
      }
    for (const d of this.D) {
      d.suivreEnDouceur(Math.min(1, rdt * 11));
      d.vp.copy(d.p);
      if (!see(d.p)) continue;
      const f = Math.sin(Math.PI * d.u);
      Dessin.repereEn(
        d.p,
        rvCap(d, rdt * 12),
        Planete.rayonDuSol(d.p) + 0.04 * f,
        d.sc,
        -0.4 * f * (d.u < 0.5 ? 1 : -1),
        0,
        0,
        1 + (d.u >= 1 ? 0.03 * Math.sin(now * 7 + d.i) : 0)
      );
      Dessin.ajouter(jgDeC, _zM, _jK.set(['#2f7bff', '#ffd42e', '#ff5230'][d.i]));
      if (d.te) Dessin.ajouter(jgTet, _zM);
    }
    const I = this.I;
    if (I && see(I.p)) {
      const v = I.u < 1,
        pi = !v ? 0.7 * Math.max(0, Math.sin(now * 3.4)) * (Math.sin(now * 0.7) > 0 ? 1 : 0) : 0;
      Dessin.repereEn(I.p, I.h, Planete.rayonDuSol(I.p) + 0.065 + I.y, TAILLES.jacana, v ? -0.1 : pi, 0, 0);
      _jB.copy(_zM);
      Dessin.ajouter(jgJac, _jB);
      if (v || Math.sin(now * 0.45) > 0.9) {
        Dessin.attacher(_jH, _jB, 0, 0.018, 0, 0, 0, 0);
        jgVole(_jH, 0.4 + 0.7 * Math.sin(now * 15), false, '#e8e24a', 0.68);
      }
    }
    for (const v of this.V)
      if (see(v.p)) {
        const f = Math.sin(now * 8.5 + v.ph) * 0.5 + 0.5;
        Dessin.repereEn(
          v.p,
          v.h,
          hauteurDesPattes(v, v.y) + 0.09 * Math.sin(now * 1.9 + v.ph) + 0.03 * f,
          1.7,
          -0.15,
          0.2 * Math.sin(now * 1.3 + v.ph),
          0
        );
        _jB.copy(_zM);
        for (const [j, k] of [
          [0, 1],
          [1, -1]
        ]) {
          Dessin.attacher(_jC, _jB, 0, 0, 0, 0, 0, k * (1.35 - 1.6 * f));
          Dessin.ajouter(jgPaA[j], _jC, _jK.set(f > 0.35 ? '#2f8cff' : '#5a4636'));
        }
      }
    const N = this.N;
    if (N && see(N.p)) {
      Dessin.repereEn(N.p, N.h, Planete.rayonDuSol(N.p), 1.3);
      Dessin.ajouter(jgFmN, _zM);
    }
    if (N && N.E && N.k > 0.02 && Regard.estAutour(N.p, 0.3) && positionDeVue.d < 17) {
      const X = _j2.crossVectors(N.E.p, N.p).normalize();
      for (const f of N.A) {
        const re = f.u > 1,
          u = re ? 2 - f.u : f.u,
          q = new V3()
            .copy(N.p)
            .lerp(Sphere.decalerVers(N.E.p, N.p, 0.0085), u)
            .normalize();
        q.addScaledVector(
          X,
          (re ? 0.0011 : -0.0011) + 0.0016 * Math.sin(u * 17) + 0.0003 * f.d + N.pa * 0.006 * Math.sin(now * 5 + f.ph * 3) * (1 - u)
        ).normalize();
        const h = _v5.copy(re ? N.p : N.E.p).sub(q);
        h.addScaledVector(q, -q.dot(h)).normalize();
        Dessin.repereEn(q, h, Planete.rayonDuSol(q) + 0.001, 1.75 * N.k, 0, 0, 0.25 * Math.sin(now * 9 + f.ph));
        Dessin.ajouter(jgFmi, _zM);
        if (re) Dessin.ajouter(jgFmF, _zM);
      }
    }
    for (const q of this.Q)
      if (see(q.p)) {
        Dessin.repereEn(q.p, this.E[0].h, hauteurDesPattes(q, q.y), q.fr ? 1.25 * Math.min(1, q.t / 2) : 1.35 * Math.min(1, q.t / 3));
        if (q.fr) Dessin.ajouter(jgFru, _zM, _jK.set(q.c));
        else Dessin.ajouter(jgBog, _zM);
      }
    for (const P of this.P)
      if (P.k > 0.02 && see(P.p)) {
        const w = 0.05 * leVent * Math.sin(now * 2 + P.k * 9);
        Dessin.repereEn(P.p, P.h, Planete.rayonDuSol(P.p) - 0.003, (0.35 + 1.15 * P.k) * Math.min(1, P.k * 8), w, w);
        Dessin.ajouter(jgPous, _zM);
      }
  }

  toucher(p) {
    if (!this.on) return;
    const n = (q, a) => q && Sphere.distance(q, p) < a,
      J = this.J,
      S = this.S;
    if (this.C.M.some(m => n(m.p, 0.03)) && this.C.M[0].eau < 0.5) {
      this.C.cd = 0;
      this.alerter(p);
    }
    if (n(this.U.p, 0.03) && this.U.st === 'soleil') this.U.t = 0;
    if (n(S.E.p, 0.03) && S.st !== 'dort') {
      S.al = 4;
      S.fr = 4;
    }
    if (n(this.T.E.p, 0.03)) this.T.t = 0;
    if (n(this.R.O[0].p, 0.04)) this.R.t = 0;
    if (n(this.X.p, 0.025) && this.X.st !== 'dort') {
      this.X.st = 'debout';
      this.X.t = 4;
    }
    if (this.N && n(this.N.p, 0.02)) this.N.pa = 1;
    if (this.G && n(this.G.p, 0.03) && this.G.st !== 'dort') {
      this.G.st = 'fuit';
      this.G.t = 3;
      this.G.tg = this.zone(0.17, this.G.p);
    }
    if (J.st === 'arbre' && n(J.E.p, 0.025)) J.dit = 1;
    for (const d of this.D) if (n(d.p, 0.015)) d.t = 0;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      G = this.C,
      J = this.J,
      U = this.U,
      Z = this.Z,
      S = this.S,
      X = this.X,
      W = this.W,
      A = this.G,
      R0 = this.R;
    for (const m of G.M)
      at(
        'capybara',
        m,
        m.petit && !m.moving && m.eau < 0.5
          ? 'Le petit capybara fait tout comme les grands, en moins rond'
          : {
              broute: 'Le capybara broute. C’est le plus gros rongeur du monde',
              bain: 'Les capybaras prennent leur bain, le nez dehors',
              sieste: 'Les capybaras font la sieste à côté du caïman. Personne n’a l’air inquiet',
              dort: 'Les capybaras dorment au bord de l’eau, prêts à plonger',
              festin: 'Les capybaras ramassent les fruits que les singes laissent tomber',
              guet: 'Un aboiement : alerte !',
              plonge: 'Tout le monde à l’eau !',
              cache: 'Il ne reste que des narines et des yeux. Ils attendent'
            }[G.st]
      );
    if (this.oi)
      at(
        'capybara',
        this.oi,
        'Un tyran jaune voyage sur le dos d’un capybara, et mange ses mouches',
        this.oi.st === 'dos' ? G.M[0].p : this.oi.p
      );
    at(
      'jaguar',
      J,
      {
        arbre: 'Le jaguar dort sur sa branche, les quatre pattes dans le vide',
        saute: 'Le jaguar descend',
        grimpe: 'Le jaguar remonte sur sa branche',
        marche: 'Le jaguar fait le tour de son domaine',
        guette: 'Le jaguar rampe, une patte après l’autre',
        charge: 'Le jaguar s’élance !',
        assis: J.rate ? 'Raté. Le jaguar regarde l’eau, l’air de rien' : 'Le jaguar renonce, et se repose',
        face: 'Le jaguar hésite : le tamanoir a de très grandes griffes',
        vapeche: 'Le jaguar va pêcher',
        peche: 'Le jaguar tape l’eau du bout de la queue. Les poissons croient qu’un fruit tombe',
        croque: 'Le jaguar a pris un poisson',
        varbre: 'Le jaguar rentre à son arbre'
      }[J.st]
    );
    at(
      'caiman',
      U,
      {
        flotte: 'Le caïman flotte. Une bûche, avec des yeux',
        sort: 'Le caïman sort prendre le soleil',
        soleil: this.Y > 0.8 ? 'Des papillons boivent les larmes du caïman : elles sont salées' : 'Le caïman se chauffe, la gueule ouverte',
        rentre: 'Le caïman glisse à l’eau'
      }[U.st]
    );
    at(
      'paresseux',
      Z,
      {
        dort: 'Le paresseux dort. De petites algues vertes poussent dans son pelage',
        bouge: 'Le paresseux se déplace. Si, si, regardez bien',
        mange: 'Le paresseux mâche une feuille. Il la digérera dans un mois',
        va0: 'Le paresseux se dirige vers le tronc',
        descend: 'Le paresseux descend. Cela n’arrive qu’une fois par semaine',
        sol: 'Le paresseux, tout en bas. Il ne reste pas longtemps',
        monte: 'Le paresseux remonte'
      }[Z.st],
      Z.E.p
    );
    for (const o of S.M)
      at(
        'sapajou',
        o,
        S.al
          ? 'Les sapajous crient : le jaguar est là ! Toute la forêt a compris'
          : S.st === 'casse' && o.i === 1
            ? 'Le sapajou casse une noix avec un caillou. Il a appris en regardant sa mère'
            : S.fr > 0
              ? 'Les sapajous mangent des fruits, et en font tomber la moitié'
              : S.ep > 0
                ? 'Les sapajous s’épouillent, le temps qu’il faut'
                : { voyage: 'Les sapajous passent d’arbre en arbre', dort: 'Les sapajous dorment, serrés dans la cime' }[S.st] ||
                  'Les sapajous regardent tout ce qui bouge'
      );
    if (A)
      at(
        'agouti',
        A,
        {
          cherche: 'L’agouti écoute : une noix qui tombe, ça s’entend',
          va: 'L’agouti a entendu tomber une noix',
          ouvre: 'L’agouti ronge la bogue. Lui seul sait l’ouvrir',
          emporte: 'L’agouti emporte une noix pour plus tard',
          creuse: 'L’agouti enterre sa réserve. Il en oubliera, et un arbre poussera',
          dort: 'L’agouti dort dans un creux',
          fuit: 'L’agouti file entre les racines'
        }[A.st]
      );
    if (W) {
      at(
        'tapir',
        W.M,
        {
          dort: 'Le tapir dort dans les fougères jusqu’au soir',
          nage: 'Le tapir nage, sa petite trompe hors de l’eau',
          mange: 'Le tapir broute une jeune pousse. Il en sèmera d’autres',
          vapousse: 'Le tapir a senti une jeune pousse'
        }[W.st] || 'Le tapir marche dans la nuit, toujours par le même chemin'
      );
      at('tapir', W.B, 'Le petit tapir est rayé comme une pastèque. Cela ne dure qu’un été');
    }
    at(
      'tamanoir',
      X,
      {
        marche: 'Le tamanoir marche sur le côté des pattes, pour garder ses griffes pointues. Le petit voyage sur son dos',
        leche: X.fo
          ? 'Le tamanoir visite la fourmilière une minute, puis s’en va : il en laisse toujours'
          : 'Le tamanoir sent quelque chose sous la terre',
        debout: 'Le tamanoir se dresse, bras ouverts. Ce n’est pas un câlin',
        dort: 'Le tamanoir dort sous sa queue, comme sous une couverture'
      }[X.st]
    );
    for (const o of this.T.B)
      at(
        'toucan',
        o,
        this.T.do > 0.5
          ? 'Le toucan dort, le bec posé sur le dos'
          : o.la > 0
            ? 'Le toucan lance son fruit en l’air, et le rattrape'
            : 'Le toucan. Son grand bec est presque vide, et lui sert de radiateur'
      );
    for (const o of R0.O)
      at('aras', o, R0.st === 'argile' ? 'Les aras croquent l’argile : elle soigne leur ventre' : 'Les aras vont par deux, toute la vie');
    for (const o of this.K)
      at(
        'colibri',
        o,
        o.st === 'nuit'
          ? 'Le colibri dort si profondément que son cœur ralentit'
          : o.st === 'recule'
            ? 'Le colibri est le seul oiseau qui vole en arrière'
            : 'Le colibri boit dans l’héliconia, sans se poser'
      );
    this.D.forEach((d, i) =>
      at(
        'dendrobate',
        d,
        d.te
          ? 'Le père porte son têtard sur le dos, jusqu’à une fleur pleine d’eau'
          : 'Une dendrobate. Ses couleurs disent : ne me mange pas'
      )
    );
    at('jacana', this.I, 'Le jacana marche sur les nénuphars. Ses doigts sont plus longs que ses soucis');
    for (const v of this.V) at('morpho', v, 'Le morpho : bleu dessus, brun dessous. Il clignote dans la forêt');
    const N = this.N;
    if (N && N.E)
      at(
        'coupefeuille',
        N,
        N.pa > 0.3
          ? 'Panique chez les fourmis : une langue de soixante centimètres !'
          : 'Les fourmis coupe-feuilles rapportent des feuilles. Elles y cultivent un champignon'
      );
    for (const E of this.E) at('fromager', E, 'Un fromager. Ses racines font des murs');
    for (const f of this.H) at('heliconia', f, 'L’héliconia tend ses becs rouges aux colibris');
    at(
      'nenugeant',
      this.L[0],
      Horloge.soleil(this.B) < 0.1 ? 'Le nénuphar géant ouvre sa fleur le soir' : 'Des nénuphars géants. Un enfant tiendrait dessus'
    );
    if (this.A) at('argile', this.A, 'La falaise d’argile, où les perroquets se donnent rendez-vous');
    for (const P of this.P)
      if (P.k > 0.2) at('fromager', P, P.ta ? 'Un jeune arbre, semé par le tapir' : 'Un jeune arbre : l’agouti a oublié une noix');
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => L.push({ k, p, d, w }),
      J = this.J,
      G = this.C,
      S = this.S;
    a('capybara', G.M[0].p, 13.4, { bain: 13, sieste: 14, guet: 24, plonge: 24, festin: 16 }[G.st] || 8);
    a('jaguar', J.p, 13.4, { guette: 20, charge: 26, peche: 20, face: 24, arbre: 9 }[J.st] || 11);
    a('caiman', this.U.p, 13, this.Y > 0.8 ? 18 : 6);
    a('paresseux', this.Z.E.p, 13.7, ['descend', 'sol'].includes(this.Z.st) ? 18 : 6);
    a('sapajou', S.st === 'casse' ? S.M[1].p : S.E.p, S.st === 'casse' ? 12.9 : 13.9, S.st === 'casse' ? 22 : 7);
    if (this.G) a('agouti', this.G.p, 12.8, ['ouvre', 'creuse'].includes(this.G.st) ? 16 : 6);
    a('toucan', this.T.E.p, 13.9, 6);
    a('aras', this.R.O[0].p, 13.6, this.R.st === 'argile' ? 20 : 6);
    if (this.K[0] && this.K[0].st !== 'nuit') a('colibri', this.K[0].p, 12.6, 8);
    if (this.W && this.W.st !== 'dort') a('tapir', this.W.M.p, 13.2, 14);
    a('tamanoir', this.X.p, 13.3, { leche: 14, debout: 24 }[this.X.st] || 7);
    a('dendrobate', this.D[0].p, 12.4, this.D[0].te ? 9 : 4);
    if (this.N && this.N.E) a('coupefeuille', this.N.p, 12.6, 7);
    a('jacana', this.I.p, 12.9, 6);
  }

  compterVies(a) {
    if (!this.on) return;
    a('capybara', this.C.M[0].p, 8, this.C.M[0]);
    if (!['arbre', 'saute', 'grimpe'].includes(this.J.st)) a('jaguar', this.J.p, 9, this.J);
    a('tamanoir', this.X.p, 7, this.X);
    if (this.G) a('agouti', this.G.p, 7, this.G);
    if (this.W && this.W.st !== 'dort') a('tapir', this.W.M.p, 8, this.W.M);
    a('dendrobate', this.D[0].p, 5, this.D[0]);
    if (this.K[0]) a('colibri', this.K[0].p, 5, this.K[0]);
  }
}
const jungle = new Jungle();
