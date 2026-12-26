/* ================= v92 : la jungle =================
   Une forêt chaude autour d'un bras mort : jaguar, capybaras, caïman, paresseux, sapajous, agouti, tapir, tamanoir, toucans, aras, colibris, dendrobates, jacana, morphos et fourmis coupe-feuilles.
   Chacun rend service à un autre : les singes font tomber les fruits et donnent l'alerte, l'agouti plante les noyers qu'il oublie, le tapir broute les jeunes pousses et en sème d'autres. */
class Caiman extends Animal {}
class Capybara extends Animal {}
class Jaguar extends Animal {}
class Tamanoir extends Animal {}
class Tapir extends Animal {}
class Agouti extends Animal {}
class Dendrobate extends Animal {}
var JGT;
const JGM = SUR_TELEPHONE ? { ca: 4, sa: 4, ar: 4, fo: 16, he: 4, an: 18, mo: 3 } : { ca: 6, sa: 5, ar: 6, fo: 32, he: 6, an: 30, mo: 5 },
  JGE = 0.042;
const JGV = () => ({
  on: 0,
  st: {},
  c: null,
  B: null,
  E: [],
  F: [],
  H: [],
  N: null,
  A: null,
  S: null,
  C: null,
  J: null,
  X: null,
  W: null,
  G: null,
  Z: null,
  T: null,
  R: null,
  K: [],
  D: [],
  I: null,
  V: [],
  Y: null,
  U: null,
  L: [],
  Q: [],
  P: [],
  br: null,
  en: null,
  nt: 18,
  vt: 0,
  oi: null
});
class Jungle {
  constructor() {
    Object.assign(this, JGV());
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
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
          jgOk(q) &&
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
            ozSec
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
            const x = Sphere.placeLibre(q, 0.045, jgOk, P, 0.02) || q.clone();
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
        o.y = 0.24 * m.sc;
        o.st = 'part';
        ozVol(o, nuit || o.t > 0 ? q : Sphere.autourDe(m.p, 0.02, jgOk, 9) || q, nuit || o.t > 0 ? y : 0);
      }
    } else if (ozFil(o, dt, 0.15)) {
      if (o.st === 'part') {
        o.st = 'attend';
        o.t = rnd(4, 9);
      } else if (o.st === 'attend') {
        if (o.t <= 0 && !nuit && m.eau < 0.3 && !m.moving) {
          o.st = 'monte';
          ozVol(o, m.p, 0.24 * m.sc, 0.9);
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
        ozVol(J, pied(J.E), 0, 0.75);
      }
    } else if (J.st === 'saute') {
      if (ozFil(J, dt, 0.06)) patr();
    } else if (J.st === 'grimpe') {
      if (ozFil(J, dt, 0.1)) {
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
      if (!J.tg || Animal.allerA(J, J.tg, 0.015, dt, 3, jgOk) || J.bl > 2 || J.t <= 0) {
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
      Animal.allerA(J, L.p, 0.0085, dt, 3, jgOk);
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
      } else Animal.allerA(J, b.p, 0.066, dt, 7, jgOk);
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
        if (!jgOk(J.tg)) J.tg = this.zone(0.2, J.p);
      }
    } else if (J.st === 'vapeche') {
      if (Animal.allerA(J, J.tg, 0.015, dt, 3, jgOk) || J.bl > 2 || J.t <= 0) {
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
      if (Animal.allerA(J, J.tg, 0.017, dt, 3, jgOk) || J.bl > 2.5 || J.t <= 0) {
        if (Sphere.distance(J.p, J.tg) < 0.02) {
          J.y = 0;
          J.st = 'grimpe';
          ozVol(J, jgPt(J.E, 0.3, 0), 0.672 * J.E.s, 1);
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
      if (Animal.allerA(X, X.tg, 0.0125, dt, 2.5, jgOk) || X.bl > 2) {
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
      if (Animal.allerA(m, m.tg, m.eau > 0.5 ? 0.013 : 0.0135, dt, 3, ozSec) || m.bl > 2.5 || W.t <= 0) {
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
    const q = _j1.copy(m.p).addScaledVector(m.h, -0.02).addScaledVector(_j2.crossVectors(m.p, m.h), 0.008).normalize().clone(),
      d = Sphere.distance(q, b.p);
    if (d > 0.012 || (b.ok && d > 0.004)) {
      b.ok = 1;
      if (Animal.allerA(b, q, Math.min(0.05, 0.013 + d * 0.7), dt, 5, ozSec)) b.ok = 0;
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
      if (!jgOk(A.tg)) A.tg = this.zone(0.19, A.p);
      A.no = null;
    }
    if (A.st === 'fuit') {
      if (Animal.allerA(A, A.tg, 0.07, dt, 7, jgOk) || A.t <= 0) {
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
        if (Animal.allerA(A, A.tg, 0.02, dt, 4, jgOk) || A.bl > 1.5) {
          A.tg = null;
          A.bl = 0;
          A.t = rnd(2, 5);
        }
      } else if (A.t <= 0) A.tg = Sphere.autourDe(this.E[0].p, 0.09, jgOk, 20);
    } else if (A.st === 'va') {
      if (Animal.allerA(A, A.tg, 0.032, dt, 5, jgOk) || A.bl > 3) {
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
      if (Animal.allerA(A, A.tg, 0.034, dt, 5, jgOk) || A.bl > 2) {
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
          p: Sphere.autourDe(E.p, 0.034, q => jgOk(q) && Sphere.distance(q, E.p) > 0.016, 20) || jgPt(E, 0.3, 0.2),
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
        if (P.k < 1 && !(this.W && this.W.po === P && this.W.st === 'mange')) P.k = Math.min(1, P.k + dt * (ozPl(P.p) ? 0.03 : 0.012));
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
          ozVol(o, o.nx[0], o.nx[1], clamp(Sphere.distance(o.p, o.nx[0]) * 9, 0.5, 1.6));
          o.nx = null;
        }
      } else ozFil(o, dt, 0.22);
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
      } else if (S.n % 4 === 3 && e && !ozPl(e.p)) {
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
        q = Sphere.autourDe(S.E.p, 0.04, q => jgOk(q) && Sphere.distance(q, S.E.p) > 0.013, 12);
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
      if (Z.n % 4 === 3 && !ozPl(E.p)) {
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
    const dans = q => Sphere.distance(q, this.B) < JGE + 0.024 && ozSec(q);
    if (U.st === 'flotte') {
      if (!U.tg) U.tg = this.eauProche(rnd(0.3, 0.7), U.a + rnd(-1, 1));
      if (Animal.allerA(U, U.tg, 0.006, dt, 1.4, dans) || U.bl > 3) {
        U.tg = null;
        U.bl = 0;
      }
      if (U.t <= 0) {
        if (s > 0.25 && !ozPl(U.p)) {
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
      if (U.t <= 0 || s < 0.1 || ozPl(U.p) || (J && ['guette', 'charge', 'marche'].includes(J.st) && Sphere.distance(J.p, U.p) < 0.035)) {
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
          ozVol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else ozFil(o, dt, 0.1);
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
      pl = ozPl(G.E.p),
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
          ozVol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else if (ozFil(o, dt, 0.55) && G.st === 'argile') Animal.prendreLeCap(o, _j1.copy(this.A.h).multiplyScalar(-1), dt * 5);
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
      const l = ozFil(o, dt, 0.06),
        po = (f, a) => [Sphere.decaler(f.p, 0.0062, a, new V3()), 0.285 * f.s];
      if (nuit) {
        if (o.st !== 'nuit') {
          o.st = 'nuit';
          const E = this.E[0];
          ozVol(o, jgPt(E, 0.34 + 0.05 * o.i, 0), 0.72 * E.s);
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
          ozVol(o, Sphere.decalerVers(o.p, _j1.copy(h).multiplyScalar(-1), 0.0055), o.y + 0.04, 0.7);
          o.st = 'recule';
        }
      } else if (o.st === 'recule') {
        Animal.tournerVers(o, o.f.p, dt * 12);
        if (l) {
          const V = this.H.filter(f => !this.K.some(k => k.f === f));
          o.f = pick(V.length ? V : this.H);
          const [q, y] = po(o.f, rnd(0, 6));
          ozVol(o, q, y, 0.55 + Sphere.distance(o.p, q) * 5);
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
      if (ozFil(I, dt, 0.05)) {
        if (I.t <= 0 && !nuit) {
          const V = this.L.map((l, i) => i).filter(i => i !== I.l && Sphere.distance(this.L[i].p, this.L[I.l].p) < JGE * 1.1);
          I.l = pick(V.length ? V : [0]);
          const L = this.L[I.l];
          ozVol(I, Sphere.decaler(L.p, 0.003, rnd(0, 6), new V3()), 0, 0.55 + Sphere.distance(L.p, I.p) * 9);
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
        if (!q) q = Sphere.autourDe(d.p, 0.008, q => jgOk(q) && Sphere.distance(q, b ? b.p : this.c) < 0.055, 9);
        if (q && jgOk(q)) {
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
    const pl = ozPl(N.p);
    N.k = clamp(N.k + (pl ? -1 : 1) * dt * 0.3, 0, 1);
    for (const a of N.A) a.u = (a.u + dt * 0.035 * a.v) % 2;
    if (!N.di && N.k > 0.9 && Regard.estAutour(N.p, 0.1) && positionDeVue.d < 14.5) {
      N.di = 1;
      this.noter('fourmifeuille', N.p);
    }
  }

  dessinerBetes(rdt, now, see) {
    const k8 = Math.min(1, rdt * 8),
      nage = m => m.eau * (0.034 - 0.072 * m.sc) + (m.eau > 0.5 ? 0.003 * Math.sin(now * 1.8 + m.ph) : 0),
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
        if (d && m.MB) (Dessin.attacher(_jB, m.MB, 0, 0.078, -0.02, 0, 0.7 * Math.sin(now * 0.5), 0), _jB.scale(_j3.setScalar(1.15)));
        else {
          Dessin.repereEn(o.p, o.h, gfHaut(o, o.y), 1.4, o.u < 1 ? -0.15 : 0);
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
          dy: ar ? J.y - (b === 'arbre' ? 0.1 * J.sc : 0) : 0,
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
          dy: nage(m) * 1.35,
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
          gfHaut(o, o.y) + (S.al && !v ? 0.012 * Math.abs(Math.sin(now * 9 + i)) : 0),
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
      Dessin.repereEn(Z.vp, Z.vh, Planete.rayonDuSol(E.p) + Z.vy, 1.4, Z.pi + 0.04 * bg, 0.05 * Math.sin(now * 0.8) + 0.05 * bg, 0);
      _jB.copy(_zM);
      Dessin.ajouter(jgPrC, _jB);
      Z.hd = gjVers(Z.hd, Z.st === 'dort' ? 0.5 : Z.st === 'mange' ? -0.25 + 0.06 * Math.sin(now * 4) : -0.1, 1.2);
      Z.ny = gjVers(Z.ny, Z.st === 'dort' ? 0.3 : 1.2 * Math.sin(Dessin.parPaliers(now * 0.16 + Z.ph) * 2.1), 1);
      Dessin.attacher(_jH, _jB, 0, -0.115, 0.108, Z.hd - Z.pi * 0.8, Z.ny, 0);
      Dessin.ajouter(jgPrH, _jH);
    }
    if (T)
      for (const o of T.B)
        if (see(o.p)) {
          const v = o.u < 1,
            l = o.la > 0 ? 1 - o.la / 1.8 : -1,
            dq = T.do * (v ? 0 : 1);
          Dessin.repereEn(o.p, o.h, gfHaut(o, o.y), 1.6, v ? -0.12 : l >= 0 ? -0.2 : 0, 0, 0);
          _jB.copy(_zM);
          Dessin.ajouter(jgToC, _jB);
          o.hd = gjVers(o.hd, dq > 0.5 ? 0.35 : l >= 0 ? (l < 0.25 ? 0.5 : -0.95) : 0.05, 9);
          o.ny = gjVers(o.ny, dq > 0.5 ? 2.7 : v || l >= 0 ? 0 : 1.1 * Math.sin(Dessin.parPaliers(now * 0.7 + o.ph) * 2.6), 5);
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
            gfHaut(o, o.y),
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
          gfHaut(o, o.y) + (n ? 0.016 : 0.008 * Math.sin(now * 4 + o.ph)),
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
            Dessin.attacher(_jC, _jB, k * 0.007, 0.004, 0, 0.2, k > 0 ? 0 : Math.PI, 0.75 * f * (k > 0 ? 1 : 1));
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
      Dessin.repereEn(I.p, I.h, Planete.rayonDuSol(I.p) + 0.046 + I.y, 1.35, v ? -0.1 : pi, 0, 0);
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
          gfHaut(v, v.y) + 0.09 * Math.sin(now * 1.9 + v.ph) + 0.03 * f,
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
      const a = _j1.copy(N.p),
        X = _j2.crossVectors(N.E.p, N.p).normalize();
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
        Dessin.repereEn(q.p, this.E[0].h, gfHaut(q, q.y), q.fr ? 1.25 * Math.min(1, q.t / 2) : 1.35 * Math.min(1, q.t / 3));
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
    at('jacana', this.I, 'La jacana marche sur les nénuphars. Ses doigts sont plus longs que ses soucis');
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
const _jB = new THREE.Matrix4(),
  _jC = new THREE.Matrix4(),
  _jH = new THREE.Matrix4(),
  _j1 = new V3(),
  _j2 = new V3(),
  _j3 = new V3(),
  _jK = new THREE.Color();
const jgOk = q =>
  ozSec(q) &&
  !(jungle.B && Sphere.distance(jungle.B, q) < JGE + 0.001) &&
  !(bushAustralien.on && Sphere.distance(q, bushAustralien.B) < OZE + 0.002);

/* ---------- les plantes ---------- */
const jgBr = (x0, y0, x1, y1, r, col) => {
  const d = new V3(x1 - x0, y1 - y0, 0),
    m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
  m.setPosition((x0 + x1) / 2, (y0 + y1) / 2, 0);
  return [Forme.cylindre(r * 0.6, r, d.length(), 7), col, m];
};
const jgArT = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.042, 0.07, 1.36, 9), '#8f7a62', Forme.place(0, 0.68, 0)],
    ...[0, 1, 2, 3, 4].map(i => {
      const a = i * 1.257 + 0.5;
      return [
        Forme.cone(0.085, 0.46, 4),
        i % 2 ? '#83705a' : '#9a866c',
        Forme.place(Math.cos(a) * 0.055, 0.2, Math.sin(a) * 0.055, 1, 1, 0.22, 0, -a, 0)
      ];
    }),
    jgBr(0, 0.58, 0.52, 0.735, 0.03, '#8a765e'),
    jgBr(0, 0.93, -0.54, 1.035, 0.025, '#8a765e'),
    jgBr(0, 1.2, 0.26, 1.45, 0.024, '#8a765e'),
    ...[
      [0.052, 0.5, 0.01],
      [-0.045, 0.75, 0.035],
      [0.02, 1.0, -0.045]
    ].flatMap(([x, y, z]) =>
      [0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.011, 0.075, 4),
        i % 2 ? '#e8483e' : '#5fae4c',
        Forme.place(
          x + Math.cos(i * 1.257) * 0.016,
          y + 0.02,
          z + Math.sin(i * 1.257) * 0.016,
          1,
          1,
          0.4,
          Math.sin(i * 1.257) * 0.7,
          0,
          -Math.cos(i * 1.257) * 0.7
        )
      ])
    )
  ]),
  6
);
const JGK = [
    [0, 0, 1.63, 0.36],
    [0.31, 0.1, 1.45, 0.27],
    [-0.31, -0.1, 1.43, 0.28],
    [0.06, 0.31, 1.41, 0.26],
    [-0.06, -0.31, 1.42, 0.26]
  ],
  jgCiT = x => x[2] + x[3] * 0.6;
const jgArC = Forme.enNombreAvecContour(
  Forme.assembler([
    ...JGK.map(([x, z, y, r], i) => [
      Forme.sphere(r, 10, 7),
      ['#3f9a4a', '#34884a', '#2c7a40', '#48a552', '#2f8044'][i],
      Forme.place(x, y, z, 1.08, 0.6, 1.08)
    ]),
    ...[
      [0.4, 0.12],
      [-0.42, -0.05],
      [0.12, 0.42],
      [-0.15, -0.4],
      [0.3, -0.22],
      [-0.26, 0.28],
      [0.44, 0.02]
    ].flatMap(([x, z], i) => {
      const l = 0.42 + 0.13 * (i % 3);
      return [
        [Forme.cylindre(0.0065, 0.0065, l, 4), '#6f9a3c', Forme.place(x, 1.36 - l / 2, z)],
        ...[0, 1, 2].map(j => [
          Forme.sphere(0.018, 5, 4),
          '#7fb648',
          Forme.place(x + (j % 2 ? 0.012 : -0.012), 1.36 - l * (0.3 + 0.33 * j), z, 1.2, 0.5, 0.9)
        ])
      ];
    }),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 2.4,
        r = 0.18 + (0.2 * (i % 3)) / 2;
      return [
        Forme.sphere(0.021, 6, 5),
        i % 3 ? '#ffab3d' : '#ff6f4a',
        Forme.place(Math.cos(a) * r, 1.315 + 0.012 * (i % 2), Math.sin(a) * r)
      ];
    })
  ]),
  6
);
const jgFou = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.7 + 0.2,
          k = i % 2;
        return [
          Forme.sphere(0.05, 7, 4),
          k ? '#3f9447' : '#5bb257',
          Forme.place(Math.cos(a) * 0.058, 0.055 + 0.02 * k, Math.sin(a) * 0.058, 1.5, 0.13, 0.42, 0, -a, 0.75 - 0.25 * k)
        ];
      })
    ),
    JGM.fo,
    0.006
  ),
  jgHeP = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i => {
        const a = i * 1.57 + 0.5;
        return [
          Forme.sphere(0.075, 7, 5),
          i % 2 ? '#46a04c' : '#5cb556',
          Forme.place(Math.cos(a) * 0.045, 0.13, Math.sin(a) * 0.045, 0.34, 1.5, 0.1, Math.sin(a) * 0.35, -a, -Math.cos(a) * 0.35)
        ];
      }),
      [Forme.cylindre(0.0045, 0.007, 0.3, 5), '#5f8f3c', Forme.place(0, 0.15, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.0125, 0.058 - 0.005 * i, 5),
        i % 2 ? '#ff5a3c' : '#e8322e',
        Forme.place((i % 2 ? 1 : -1) * 0.021, 0.22 + i * 0.021, 0, 1, 1, 0.55, 0, 0, (i % 2 ? -1 : 1) * 1.05)
      ]),
      ...[0, 1, 2, 3, 4].map(i => [Forme.sphere(0.006, 5, 4), '#ffd84a', Forme.place((i % 2 ? 1 : -1) * 0.045, 0.235 + i * 0.021, 0)])
    ]),
    JGM.he,
    0.005
  );
const jgNen = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.1, 0.092, 0.01, 16), '#6cb84e', Forme.place(0, 0, 0)],
      [Forme.cylindre(0.107, 0.1, 0.02, 16), '#b0547a', Forme.place(0, 0.002, 0)],
      [Forme.cylindre(0.096, 0.096, 0.006, 16), '#7cc95a', Forme.place(0, 0.011, 0)],
      ...[0, 1, 2, 3, 4].map(i => [Forme.boite(0.16, 0.003, 0.004), '#5aa544', Forme.place(0, 0.0145, 0, 1, 1, 1, 0, i * 0.628)])
    ]),
    8,
    0.004
  ),
  jgNeF = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1]
        .flatMap(k =>
          Array.from({ length: 8 }, (_, i) => {
            const a = i * 0.785 + k * 0.39;
            return [
              Forme.cone(0.011, 0.05, 4),
              k ? '#ffb8d2' : '#fff0f5',
              Forme.place(
                Math.cos(a) * (0.022 - 0.008 * k),
                0.018 + 0.008 * k,
                Math.sin(a) * (0.022 - 0.008 * k),
                1,
                1,
                0.5,
                Math.sin(a) * (0.95 - 0.4 * k),
                0,
                -Math.cos(a) * (0.95 - 0.4 * k)
              )
            ];
          })
        )
        .concat([[Forme.sphere(0.01, 6, 5), '#ffd23e', Forme.place(0, 0.02, 0)]])
    ),
    3,
    0.003
  ),
  jgBro = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 10 }, (_, i) => {
        const a = i * 0.628,
          k = i % 2;
        return [
          Forme.cone(0.013, 0.11 - 0.02 * k, 4),
          k ? '#ff5e7a' : '#62b45a',
          Forme.place(Math.cos(a) * 0.026, 0.04, Math.sin(a) * 0.026, 1, 1, 0.4, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75)
        ];
      }).concat([[Forme.cylindre(0.016, 0.012, 0.03, 8), '#7fd3ef', Forme.place(0, 0.022, 0)]])
    ),
    1,
    0.004
  ),
  jgArg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.3, 12, 8), '#c98a4e', Forme.place(0, 0.02, -0.17, 1.35, 0.98, 0.75)],
      [Forme.sphere(0.2, 10, 7), '#d89a5c', Forme.place(0.24, 0, -0.14, 1, 0.95, 0.75)],
      [Forme.sphere(0.2, 10, 7), '#bd7d44', Forme.place(-0.25, 0, -0.13, 1, 0.85, 0.75)],
      ...[0, 1, 2, 3].map(i => [
        Forme.boite(0.5 - 0.06 * i, 0.018, 0.03),
        i % 2 ? '#e8b67a' : '#b4713a',
        Forme.place(0, 0.06 + 0.055 * i, 0.045 - 0.02 * i)
      ]),
      [Forme.sphere(0.13, 9, 6), '#4f9a48', Forme.place(-0.08, 0.3, -0.17, 1.7, 0.4, 1)]
    ]),
    1,
    0.012
  ),
  jgPous = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.007, 0.13, 5), '#8a6a44', Forme.place(0, 0.065, 0)],
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 2.2;
        return [
          Forme.sphere(0.028, 6, 4),
          i % 2 ? '#7fd05a' : '#5fb94c',
          Forme.place(Math.cos(a) * 0.026, 0.07 + 0.018 * i, Math.sin(a) * 0.026, 1.3, 0.3, 0.7, 0, -a, 0.3)
        ];
      })
    ]),
    7,
    0.004
  );
const jgBog = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 8, 6), '#7a5232', Forme.place(0, 0.02, 0, 1, 0.95, 1)],
      [Forme.cylindre(0.006, 0.008, 0.008, 5), '#4a2e1a', Forme.place(0, 0.044, 0)]
    ]),
    4,
    0.003
  ),
  jgFru = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(0.0135, 7, 5), '#ffffff', Forme.place(0, 0.012, 0)]]), 16, 0.002),
  jgEnc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 5), '#9a9488', Forme.place(0, 0.006, 0, 1.3, 0.6, 1)],
      [Forme.cylindre(0.022, 0.024, 0.006, 8), '#7e776c', Forme.place(0, 0.032, 0)]
    ]),
    1,
    0.005
  ),
  jgCai = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.013, 7, 5), '#b8b0a2', Forme.place(0, 0, 0, 1, 0.85, 1.15)]]),
    1,
    0.003
  ),
  jgFmN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 5), '#8d5230', Forme.place(0, -0.012, 0, 1.3, 0.62, 1.1)],
      [Forme.sphere(0.045, 8, 5), '#a3623c', Forme.place(0.03, 0.02, 0.02, 1.1, 0.5, 1)],
      [Forme.sphere(0.014, 6, 4), '#2c1810', Forme.place(0.03, 0.037, 0.03, 1.1, 0.5, 1)],
      [Forme.sphere(0.012, 6, 4), '#2c1810', Forme.place(-0.04, 0.025, 0.035, 1.1, 0.5, 1)]
    ]),
    1,
    0.005
  );
const jgFmi = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0042, 5, 3), '#8a3418', Forme.place(0, 0.004, -0.005, 0.9, 0.8, 1.2)],
      [Forme.sphere(0.003, 4, 3), '#a8431f', Forme.place(0, 0.004, 0.001)],
      [Forme.sphere(0.0038, 5, 3), '#8a3418', Forme.place(0, 0.0045, 0.006)],
      [Forme.boite(0.012, 0.001, 0.007), '#5a2010', Forme.place(0, 0.002, 0.001)]
    ]),
    JGM.an
  ),
  jgFmF = Forme.enNombre(Forme.assembler([[Forme.sphere(0.01, 6, 3), '#6fcf4a', Forme.place(0, 0.014, 0, 0.16, 0.75, 1)]]), JGM.an);
const jgEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.9 })),
  jgBou = new THREE.Mesh(etGeo(), Forme.matiere(1));
for (const m of [jgEau, jgBou]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
jgEau.renderOrder = 1;

/* ---------- les quatre pattes ---------- */
const jgOr = (x, y, z, r, c, d) =>
    [1, -1].flatMap(k => [
      [Forme.sphere(r, 7, 5), c, Forme.place(k * x, y, z, 1, 1, 0.5)],
      [Forme.sphere(r * 0.62, 6, 4), d, Forme.place(k * x, y, z + r * 0.28, 1, 1, 0.5)]
    ]),
  jgPa = (r, l, c, d, w = 1.3) =>
    Forme.assembler([
      [Forme.cylindre(r * 0.85, r, l, 6), c, Forme.place(0, -l / 2, 0)],
      [Forme.sphere(r * 1.15, 6, 4), d, Forme.place(0, -l, r * 0.3, 1, 0.6, w)]
    ]);
const JGO = { j: '#eba43a', v: '#fcebc8', t: '#40260f', c: '#a86f42', d: '#7d4f2c', g: '#b0602c', w: '#5e4a40', x: '#665a50' };
const jgQd = {
  jag: {
    y: 0.185,
    hy: 0.04,
    hz: 0.17,
    lx: 0.046,
    ly: 0.03,
    lf: 0.095,
    lb: -0.1,
    qy: 0.025,
    qz: -0.15,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.085, 11, 8), JGO.j, Forme.place(0, 0, 0, 0.84, 0.86, 1.72)],
        [Forme.sphere(0.074, 10, 7), JGO.j, Forme.place(0, 0.006, 0.1, 0.92, 0.98, 1)],
        [Forme.sphere(0.07, 9, 7), JGO.v, Forme.place(0, -0.028, 0, 0.8, 0.74, 1.75)],
        [Forme.sphere(0.05, 8, 6), JGO.j, Forme.place(0, 0.028, 0.145, 0.95, 1, 1.1)],
        ...knTa(26, 0, 0.002, 0, 0.0705, 0.0725, 0.142, 0.0165, JGO.t)
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 10, 8), JGO.j, Forme.place(0, 0.01, 0.016, 1.02, 0.92, 1)],
        [Forme.sphere(0.029, 8, 6), JGO.v, Forme.place(0, -0.012, 0.058, 1.1, 0.8, 0.95)],
        [Forme.sphere(0.0095, 6, 4), '#c8566a', Forme.place(0, 0.002, 0.085, 1.2, 0.75, 0.7)],
        [Forme.sphere(0.02, 7, 5), JGO.v, Forme.place(0, -0.03, 0.034, 1.2, 0.6, 1)],
        ...jgOr(0.038, 0.05, 0.004, 0.018, JGO.j, '#40260f'),
        ...Forme.oeil(0.022, 0.021, 0.057, 0.0072, '#ffe08a'),
        ...[
          [0, 0.052, 0.03],
          [0.016, 0.048, 0.034],
          [-0.016, 0.048, 0.034],
          [0.044, 0.012, 0.02],
          [-0.044, 0.012, 0.02],
          [0.04, -0.012, 0.03],
          [-0.04, -0.012, 0.03]
        ].map(([x, y, z]) => [Forme.sphere(0.0065, 5, 4), JGO.t, Forme.place(x, y, z)])
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.15, JGO.j, JGO.v), 4),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.011, 0.015, 0.15, 6), JGO.j, Forme.place(0, -0.012, -0.07, 1, 1, 1, Math.PI / 2 - 0.2)],
        [Forme.cylindre(0.011, 0.011, 0.1, 6), JGO.j, Forme.place(0, -0.018, -0.182, 1, 1, 1, Math.PI / 2 + 0.22)],
        [Forme.sphere(0.0145, 6, 5), JGO.t, Forme.place(0, -0.005, -0.235, 1, 1, 1.5)],
        ...[-0.05, -0.1, -0.16].map(z => [
          Forme.sphere(0.0145, 6, 4),
          JGO.t,
          Forme.place(0, z > -0.14 ? 0.003 + z * 0.22 : -0.022, z, 1, 1, 0.35)
        ])
      ]),
      1
    )
  },
  cap: {
    y: 0.125,
    hy: 0.038,
    hz: 0.125,
    lx: 0.05,
    ly: 0.045,
    lf: 0.075,
    lb: -0.08,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.095, 10, 8), JGO.c, Forme.place(0, 0, -0.008, 0.86, 0.82, 1.46)],
        [Forme.sphere(0.07, 9, 7), JGO.c, Forme.place(0, 0.02, 0.09, 0.85, 0.9, 0.95)],
        [Forme.sphere(0.07, 8, 6), '#c08a5a', Forme.place(0, -0.03, 0, 0.85, 0.7, 1.6)]
      ]),
      7
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.05, 9, 7), JGO.c, Forme.place(0, 0.014, 0.02, 0.92, 0.95, 1.15)],
        [Forme.sphere(0.042, 9, 6), '#99633a', Forme.place(0, 0.004, 0.078, 0.92, 0.98, 0.95)],
        [Forme.sphere(0.02, 7, 5), '#4a2e1c', Forme.place(0, 0.012, 0.112, 1.25, 0.75, 0.5)],
        [Forme.boite(0.026, 0.003, 0.004), '#4a2e1c', Forme.place(0, -0.012, 0.117)],
        ...jgOr(0.034, 0.058, -0.002, 0.012, JGO.d, '#5a3820'),
        ...Forme.oeil(0.04, 0.036, 0.036, 0.0072)
      ]),
      7
    ),
    P: Forme.enNombreAvecContour(jgPa(0.019, 0.078, JGO.d, '#5a3820'), 28, 0.008)
  },
  ago: {
    y: 0.09,
    hy: 0.03,
    hz: 0.062,
    lx: 0.024,
    ly: 0.03,
    lf: 0.036,
    lb: -0.034,
    f: 17,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 9, 7), JGO.g, Forme.place(0, 0, -0.006, 0.8, 0.88, 1.3)],
        [Forme.sphere(0.043, 8, 6), '#e07a30', Forme.place(0, 0.008, -0.036, 0.88, 0.92, 0.95)],
        [Forme.sphere(0.03, 7, 5), '#ecc596', Forme.place(0, -0.018, 0.02, 0.85, 0.7, 1.2)]
      ]),
      1,
      0.007
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.029, 8, 6), JGO.g, Forme.place(0, 0.008, 0.008, 0.86, 0.92, 1.2)],
        [Forme.sphere(0.017, 7, 5), '#8a4820', Forme.place(0, -0.001, 0.036, 0.85, 0.85, 1.1)],
        [Forme.sphere(0.0055, 5, 4), '#2a1a12', Forme.place(0, 0.004, 0.054)],
        ...jgOr(0.018, 0.035, -0.006, 0.0115, '#c9774a', '#f0b4a0'),
        ...Forme.oeil(0.0205, 0.016, 0.02, 0.0058)
      ]),
      1,
      0.006
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0085, 0.058, '#7a4022', '#4a2a1a', 1.5), 4, 0.005)
  },
  tap: {
    y: 0.175,
    hy: 0.045,
    hz: 0.165,
    lx: 0.052,
    ly: 0.04,
    lf: 0.1,
    lb: -0.105,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.108, 10, 8), JGO.w, Forme.place(0, 0, -0.008, 0.85, 0.84, 1.6)],
        [Forme.sphere(0.078, 9, 7), JGO.w, Forme.place(0, 0.025, 0.11, 0.85, 1, 1)],
        [Forme.boite(0.012, 0.03, 0.15), '#3a2c26', Forme.place(0, 0.092, 0.1, 1, 1, 1, 0.12)]
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.052, 9, 7), JGO.w, Forme.place(0, 0.012, 0.02, 0.85, 0.95, 1.25)],
        [Forme.sphere(0.034, 8, 6), '#4e3d35', Forme.place(0, -0.004, 0.078, 0.85, 0.85, 1.2)],
        [Forme.cylindre(0.013, 0.019, 0.056, 7), '#4e3d35', Forme.place(0, -0.024, 0.118, 1, 1, 1, 0.5)],
        [Forme.sphere(0.028, 7, 5), '#8f7c6e', Forme.place(0, -0.028, 0.05, 0.9, 0.6, 1.4)],
        ...jgOr(0.034, 0.066, -0.012, 0.018, JGO.w, '#f4ece0'),
        ...Forme.oeil(0.036, 0.026, 0.054, 0.0072)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.023, 0.135, '#4e3d35', '#2e2420'), 4)
  },
  tab: {
    y: 0.175,
    hy: 0.045,
    hz: 0.165,
    lx: 0.052,
    ly: 0.04,
    lf: 0.1,
    lb: -0.105,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.108, 10, 8), '#7a5238', Forme.place(0, 0, -0.008, 0.85, 0.84, 1.5)],
        [Forme.sphere(0.078, 9, 7), '#7a5238', Forme.place(0, 0.02, 0.1, 0.85, 0.95, 1)],
        ...[-1, 1].flatMap(k =>
          [0.02, 0.055, -0.02].map((y, i) => [
            Forme.boite(0.004, 0.014, 0.24 - 0.03 * i),
            '#ffe9c4',
            Forme.place(k * [0.0885, 0.073, 0.09][i], y, -0.01, 1, 1, 1, 0, 0, k * [0.25, 0.7, -0.2][i])
          ])
        )
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.056, 9, 7), '#7a5238', Forme.place(0, 0.012, 0.02, 0.9, 0.98, 1.15)],
        [Forme.sphere(0.034, 8, 6), '#6a4630', Forme.place(0, -0.004, 0.072, 0.9, 0.85, 1.1)],
        [Forme.cylindre(0.013, 0.019, 0.045, 7), '#6a4630', Forme.place(0, -0.02, 0.106, 1, 1, 1, 0.5)],
        ...jgOr(0.036, 0.07, -0.012, 0.02, '#7a5238', '#f4ece0'),
        ...Forme.oeil(0.038, 0.026, 0.052, 0.0088)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(jgPa(0.023, 0.135, '#6a4630', '#3a2820'), 4)
  },
  tam: {
    y: 0.16,
    hy: 0.018,
    hz: 0.15,
    lx: 0.044,
    ly: 0.035,
    lf: 0.09,
    lb: -0.09,
    qy: 0.01,
    qz: -0.13,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.085, 10, 8), JGO.x, Forme.place(0, 0, 0, 0.78, 0.92, 1.75)],
        [Forme.sphere(0.074, 9, 6), '#1e1a1a', Forme.place(0, -0.004, 0.075, 0.87, 0.97, 0.62, 0.5)],
        [Forme.boite(0.004, 0.02, 0.15), '#f4ecdc', Forme.place(0.066, 0.024, 0.05, 1, 1, 1, -0.55)],
        [Forme.boite(0.004, 0.02, 0.15), '#f4ecdc', Forme.place(-0.066, 0.024, 0.05, 1, 1, 1, -0.55)],
        [Forme.boite(0.014, 0.03, 0.24), '#3a322e', Forme.place(0, 0.076, -0.03)]
      ]),
      1
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 8, 6), JGO.x, Forme.place(0, 0.004, 0.004, 0.85, 0.95, 1.2)],
        [Forme.cylindre(0.011, 0.027, 0.15, 8), '#8a7c6e', Forme.place(0, -0.012, 0.1, 1, 1, 1, Math.PI / 2 + 0.1)],
        [Forme.sphere(0.0115, 6, 4), '#2a2220', Forme.place(0, -0.02, 0.176)],
        ...jgOr(0.024, 0.034, -0.014, 0.012, JGO.x, '#3a322e'),
        ...Forme.oeil(0.024, 0.012, 0.035, 0.0052)
      ]),
      1
    ),
    P: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.cylindre(0.021, 0.024, 0.12, 6), '#d8ccba', Forme.place(0, -0.06, 0)],
        [Forme.sphere(0.026, 6, 4), '#2a2422', Forme.place(0, -0.122, 0.008, 1, 0.55, 1.3)],
        [Forme.cone(0.007, 0.03, 4), '#efe6d2', Forme.place(0, -0.12, 0.042, 1, 1, 1, Math.PI / 2)]
      ]),
      4
    ),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.075, 9, 7), '#4a403a', Forme.place(0, 0, -0.13, 0.42, 1.05, 2)],
        [Forme.sphere(0.06, 8, 6), '#5c5048', Forme.place(0, -0.02, -0.19, 0.55, 1.15, 1.5)],
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.cone(0.011, 0.1, 4),
          i % 2 ? '#6e6156' : '#3a322e',
          Forme.place(((i % 3) - 1) * 0.015, -0.075, -0.05 - 0.025 * i, 1, 1, 0.5, 0.3)
        ])
      ]),
      1
    )
  }
};
const jgTaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 8, 6), '#7a6c60', Forme.place(0, 0.02, 0, 0.8, 0.8, 1.7)],
      [Forme.cylindre(0.005, 0.012, 0.055, 6), '#968878', Forme.place(0, 0.016, 0.07, 1, 1, 1, Math.PI / 2 + 0.2)],
      [Forme.sphere(0.026, 7, 5), '#584c44', Forme.place(0, 0.014, -0.065, 0.5, 0.8, 1.7)],
      ...Forme.oeil(0.012, 0.03, 0.048, 0.003)
    ]),
    1,
    0.004
  ),
  jgPoi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 7, 5), '#f4a24a', Forme.place(0, 0, 0, 0.5, 0.9, 1.7)],
      [Forme.cone(0.014, 0.02, 4), '#e8702e', Forme.place(0, 0, -0.036, 0.4, 1, 1, Math.PI / 2)]
    ]),
    1,
    0.003
  );
/* dessine une bête à quatre pattes : co = couchée, hd = tête, br = pattes ballantes */
function jgQF(S, m, rdt, now, o = {}) {
  const L = [S.C, S.H, S.P, S.Q],
    c = L.map(x => (x ? x.count : 0));
  jgQF0(S, m, rdt, now, o);
  const t = m.te || WHITE;
  L.forEach((x, j) => {
    if (x) for (let k = c[j]; k < x.count; k++) x.setColorAt(k, t);
  });
}
function jgQF0(S, m, rdt, now, o = {}) {
  if (m.cax) o = m.orienterLeCorps(o);
  else if (m.vag > 0.1 && !o.co && (o.hd ?? 0.1) < 0.5) o = Object.assign({}, o, { hd: (o.hd ?? 0.1) + 0.16 * m.vag });
  const k5 = Math.min(1, rdt * 5),
    ga = o.ga ? 1 : 0,
    co = (m.co = (m.co || 0) + ((o.co ? 1 : 0) - (m.co || 0)) * Math.min(1, rdt * 2.5)),
    ta = (m.ta = (m.ta || 0) + ((o.ta ? 1 : 0) - (m.ta || 0)) * k5),
    up = (m.up = (m.up || 0) + ((o.up || 0) - (m.up || 0)) * k5);
  m.g = (m.g || 0) + ((m.moving ? 1 : 0) - (m.g || 0)) * Math.min(1, rdt * 7);
  m.pas += m.poserLesPattes(Math.max(0.02, S.y - S.ly) * m.sc, rdt, 0.22, 0.85);
  if (m.vi > 0.5) regards.poserEn(m.vp, 0.7, m);
  let vo = null;
  if (m.h && positionDeVue.d < 21 && !m.cax) {
    const r = m.rv || (m.rv = { ph: m.ph });
    if (!o.co || !Horloge.faitNuit(m.vp)) {
      if (m.g < 0.4) vo = regards.voit(m, r, m.vp, m.h);
      else {
        const tv = rgaTour(r, m.vp, m.h, rdt);
        if (Math.abs(tv) > 0.03) vo = tv + (o.ny ?? 0);
      }
    }
  }
  m.hd = (m.hd || 0) + ((vo !== null && m.g < 0.4 && (o.hd ?? 0.1) > 0.35 ? 0.02 : (o.hd ?? 0.1)) - (m.hd || 0)) * k5;
  m.ny = (m.ny || 0) + ((vo ?? o.ny ?? (m.moving ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.4 + m.ph) * 2.3))) - (m.ny || 0)) * k5;
  const u = Math.sin(m.pas),
    y = S.y * (1 - 0.58 * co * (o.br ? 0 : 1) - 0.3 * ta);
  Dessin.repereEn(
    m.vp,
    Dessin.tourDeFace(m.vp, m.h),
    Planete.rayonDuSol(m.vp) + (o.dy || 0) + (ga ? 0.05 : 0.01) * Math.abs(Math.sin(m.pas * (ga ? 0.5 : 1))) * m.g * m.sc,
    m.sc,
    ga ? 0.13 * Math.sin(m.pas) * m.g : 0,
    0.03 * u * m.g,
    0,
    1 + 0.012 * Math.sin(now * 1.7 + m.ph)
  );
  _jB.copy(_zM);
  Dessin.attacher((m.MB = m.MB || new THREE.Matrix4()), _jB, 0, y + 0.06 * up, -0.06 * up, -up, 0, 0);
  Dessin.ajouter(S.C, m.MB);
  Dessin.attacher((m.MH = m.MH || new THREE.Matrix4()), m.MB, 0, S.hy, S.hz, m.hd + up * 0.7, m.ny, 0);
  Dessin.ajouter(S.H, m.MH);
  for (const [x, z, f] of [
    [1, 1, 0],
    [-1, 1, Math.PI],
    [1, -1, ga ? 2.6 : Math.PI],
    [-1, -1, ga ? 2.6 + Math.PI : 0]
  ]) {
    const a = m.am * m.g * pasW(m.pas + (ga ? f * 0.25 + (z < 0 ? 2.2 : 0) : f));
    if (z > 0) {
      Dessin.attacher(
        _jC,
        m.MB,
        x * S.lx,
        -S.ly,
        S.lf,
        a + (co > 0.02 ? (o.br ? 0.1 * x : -1.35) * co : 0) + up * 0.35 + (o.gr ? 0.5 * Math.sin(now * 13 + x) - 0.8 : 0) - 0.5 * ta,
        0,
        o.br ? x * 0.35 * co : 0
      );
    } else
      Dessin.attacher(
        _jC,
        _jB,
        x * S.lx,
        y - S.ly,
        S.lb,
        a + (co > 0.02 ? (o.br ? 0.1 * x : 1.3) * co : 0) + 0.5 * ta,
        0,
        o.br ? x * 0.35 * co : 0
      );
    Dessin.ajouter(S.P, _jC);
  }
  if (S.Q) {
    Dessin.attacher(_jC, m.MB, 0, S.qy, S.qz, o.qx ?? 0.1 + 0.1 * Math.sin(now * 1.3 + m.ph), o.qy ?? 0.35 * Math.sin(now * 1.6 + m.ph), 0);
    Dessin.ajouter(S.Q, _jC);
  }
}

/* ---------- le caïman, le paresseux, les singes ---------- */
const jgCmC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.07, 10, 7), '#5f7d48', Forme.place(0, 0.035, 0, 1, 0.52, 2.1)],
      [Forme.sphere(0.06, 9, 6), '#e6dfae', Forme.place(0, 0.022, 0.0, 0.95, 0.4, 2.1)],
      ...Array.from({ length: 14 }, (_, i) => [
        Forme.cone(0.011, 0.024, 4),
        i % 2 ? '#48633a' : '#3f5732',
        Forme.place((i % 2 ? 1 : -1) * 0.02, 0.071 - 0.00002 * i, 0.11 - 0.017 * i, 1, 1, 1.3)
      ]),
      ...[
        [1, 0.085],
        [-1, 0.085],
        [1, -0.085],
        [-1, -0.085]
      ].flatMap(([k, z]) => [
        [Forme.cylindre(0.012, 0.015, 0.06, 5), '#546f40', Forme.place(k * 0.075, 0.022, z, 1, 1, 1, 0, 0, k * 1.05)],
        [Forme.sphere(0.017, 6, 4), '#48633a', Forme.place(k * 0.1, 0.008, z + 0.008, 1, 0.45, 1.4)]
      ])
    ]),
    1,
    0.008
  ),
  jgCmH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 6), '#5f7d48', Forme.place(0, 0.012, 0.02, 1, 0.55, 1.2)],
      [Forme.sphere(0.034, 9, 5), '#6a8a50', Forme.place(0, 0.008, 0.095, 0.85, 0.35, 2)],
      [Forme.sphere(0.012, 6, 4), '#48633a', Forme.place(0, 0.018, 0.155, 1.3, 0.7, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0145, 7, 5), '#6f9052', Forme.place(k * 0.024, 0.035, 0.03)],
        ...[0, 1, 2, 3].map(i => [
          Forme.cone(0.003, 0.012, 4),
          '#ffffff',
          Forme.place(k * (0.027 - 0.003 * i), -0.003, 0.07 + 0.022 * i, 1, 1, 1, Math.PI)
        ])
      ]),
      ...Forme.oeil(0.029, 0.039, 0.038, 0.0065, '#ffd84a')
    ]),
    1,
    0.007
  ),
  jgCmJ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 9, 5), '#e6dfae', Forme.place(0, 0, 0.08, 0.82, 0.22, 2.1)],
      [Forme.sphere(0.028, 8, 4), '#f29a9a', Forme.place(0, 0.006, 0.07, 0.75, 0.12, 2)]
    ]),
    1,
    0.005
  ),
  jgCmQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.045, 0.26, 7), '#5f7d48', Forme.place(0, 0, -0.12, 0.95, 1, 0.7, -Math.PI / 2)],
      ...[0, 1, 2, 3, 4].map(i => [Forme.cone(0.009, 0.026 - 0.003 * i, 4), '#3f5732', Forme.place(0, 0.03 - 0.005 * i, -0.04 - 0.035 * i)])
    ]),
    1,
    0.006
  );
const jgPrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.066, 10, 8), '#b39c78', Forme.place(0, -0.115, 0, 0.86, 0.84, 1.35)],
      [Forme.sphere(0.05, 8, 6), '#c9b592', Forme.place(0, -0.093, 0.01, 0.85, 0.7, 1.25)],
      [Forme.sphere(0.04, 7, 5), '#8fa568', Forme.place(0, -0.15, -0.02, 1.1, 0.5, 1.5)],
      ...[
        [1, 0.075],
        [-1, 0.075],
        [1, -0.07],
        [-1, -0.07]
      ].flatMap(([k, z]) => [
        [Forme.cylindre(0.0135, 0.018, 0.1, 6), '#a58e6a', Forme.place(k * 0.026, -0.052, z * 1.05, 1, 1, 1, 0, 0, k * 0.3)],
        ...[-1, 0, 1].map(j => [
          Forme.cylindre(0.0025, 0.0035, 0.03, 4),
          '#f0e6cc',
          Forme.place(k * 0.01, 0.004, z * 1.05 + j * 0.008, 1, 1, 1, 0, 0, k * 0.7)
        ])
      ])
    ]),
    1,
    0.007
  ),
  jgPrH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.044, 9, 7), '#b39c78', Forme.place(0, 0, 0, 1, 0.92, 0.95)],
      [Forme.sphere(0.035, 9, 7), '#f1e4c6', Forme.place(0, -0.002, 0.018, 0.98, 0.88, 0.8)],
      ...[1, -1].map(k => [Forme.sphere(0.0135, 7, 5), '#6e553c', Forme.place(k * 0.019, 0.004, 0.037, 1.45, 0.7, 0.55, 0, 0, -k * 0.35)]),
      [Forme.sphere(0.0085, 6, 4), '#2e221c', Forme.place(0, -0.005, 0.048, 1.2, 0.8, 0.7)],
      ...Forme.oeil(0.0165, 0.005, 0.0435, 0.005),
      ...[-2, -1, 0, 1, 2].map(i => [Forme.sphere(0.0025, 4, 3), '#6e553c', Forme.place(i * 0.005, -0.0185 + Math.abs(i) * 0.0022, 0.0445)])
    ]),
    1,
    0.006
  );
const jgSaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), '#7a5434', Forme.place(0, 0.05, -0.004, 0.85, 1.2, 0.85)],
      [Forme.sphere(0.036, 8, 6), '#ead0a2', Forme.place(0, 0.073, 0.006, 0.95, 0.7, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.021, 7, 5), '#6a462a', Forme.place(k * 0.028, 0.022, 0.018, 0.85, 0.85, 1.5)],
        [Forme.sphere(0.0125, 6, 4), '#3a2618', Forme.place(k * 0.03, 0.009, 0.046, 0.9, 0.55, 1.6)]
      ])
    ]),
    JGM.sa,
    0.005
  ),
  jgSaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.033, 9, 7), '#ead0a2', Forme.place(0, 0.006, 0, 1, 1, 0.95)],
      [Forme.sphere(0.031, 8, 6), '#3a2618', Forme.place(0, 0.018, -0.007, 1.02, 0.82, 0.95)],
      [Forme.sphere(0.021, 8, 6), '#f6dcb8', Forme.place(0, -0.001, 0.019, 1, 0.95, 0.7)],
      [Forme.sphere(0.012, 7, 5), '#dcb088', Forme.place(0, -0.01, 0.028, 1.1, 0.75, 0.8)],
      ...[1, -1].map(k => [Forme.sphere(0.0105, 6, 5), '#dcb088', Forme.place(k * 0.033, 0.004, 0, 0.5, 1, 0.9)]),
      ...Forme.oeil(0.0115, 0.006, 0.031, 0.0055)
    ]),
    JGM.sa,
    0.005
  ),
  jgSaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.0105, 0.062, 5), '#6a462a', Forme.place(0, -0.03, 0)],
      [Forme.sphere(0.011, 6, 4), '#3a2618', Forme.place(0, -0.063, 0.002)]
    ]),
    JGM.sa * 2,
    0.004
  ),
  jgSaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0075, 0.009, 0.08, 5), '#6a462a', Forme.place(0, 0.004, -0.04, 1, 1, 1, Math.PI / 2 - 0.2)],
      [Forme.cylindre(0.0065, 0.0075, 0.055, 5), '#543620', Forme.place(0, 0.036, -0.083, 1, 1, 1, 0.15)],
      [Forme.cylindre(0.0055, 0.0065, 0.032, 5), '#3a2618', Forme.place(0, 0.062, -0.068, 1, 1, 1, -1.35)]
    ]),
    JGM.sa,
    0.004
  );

/* ---------- les oiseaux, les grenouilles, les papillons ---------- */
const jgToC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 9, 7), '#1c1a20', Forme.place(0, 0.042, -0.004, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.024, 8, 6), '#ffffff', Forme.place(0, 0.06, 0.018, 0.92, 1, 0.8)],
      [Forme.boite(0.02, 0.005, 0.056), '#1c1a20', Forme.place(0, 0.028, -0.062, 1, 1, 1, 0.5)],
      [Forme.sphere(0.012, 6, 4), '#e8382e', Forme.place(0, 0.028, -0.03)]
    ]),
    2,
    0.005
  ),
  jgToT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.025, 9, 7), '#1c1a20', Forme.place(0, 0.004, 0, 0.95, 0.95, 1.05)],
      [Forme.sphere(0.019, 8, 6), '#ffffff', Forme.place(0, -0.01, 0.009, 1, 0.85, 0.9)],
      [Forme.sphere(0.021, 9, 6), '#ff9a24', Forme.place(0, 0.006, 0.048, 0.62, 0.82, 1.75)],
      [Forme.sphere(0.017, 8, 5), '#ffd23e', Forme.place(0, 0.0125, 0.046, 0.62, 0.7, 1.8)],
      [Forme.sphere(0.0105, 6, 5), '#17110d', Forme.place(0, -0.001, 0.082, 0.7, 0.95, 0.85)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0088, 6, 5), '#3f9ae8', Forme.place(k * 0.0175, 0.008, 0.009, 0.6, 1, 1)],
        [Forme.sphere(0.0052, 5, 4), '#17110d', Forme.place(k * 0.021, 0.008, 0.0105)]
      ])
    ]),
    2,
    0.005
  );
const jgArg0 = (a, b, c, f) =>
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), a, Forme.place(0, 0.04, 0, 0.85, 1, 1.25)],
      [Forme.sphere(0.023, 8, 6), a, Forme.place(0, 0.074, 0.016)],
      [Forme.sphere(0.0165, 7, 5), f, Forme.place(0, 0.07, 0.026, 0.95, 0.85, 0.8)],
      [Forme.cone(0.0105, 0.026, 6), '#2a2224', Forme.place(0, 0.067, 0.045, 1, 1, 0.8, Math.PI / 2 + 0.75)],
      [Forme.cone(0.012, 0.11, 5), a, Forme.place(0, 0.012, -0.075, 1, 1, 0.4, -Math.PI / 2 - 0.4)],
      [Forme.cone(0.009, 0.09, 5), c, Forme.place(0, 0.02, -0.068, 1, 1, 0.4, -Math.PI / 2 - 0.4)],
      [Forme.sphere(0.022, 7, 5), b, Forme.place(0, 0.046, -0.012, 1.05, 0.7, 1.15)],
      ...Forme.oeil(0.0165, 0.078, 0.024, 0.0035)
    ]),
  jgArR = Forme.enNombreAvecContour(jgArg0('#e8312a', '#ffc83a', '#2f6fe0', '#fff0ea'), 3, 0.005),
  jgArB = Forme.enNombreAvecContour(jgArg0('#2f8fe8', '#ffc83a', '#1f5fc4', '#ffffff'), 3, 0.005);
const jgTyr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 8, 6), '#ffd83e', Forme.place(0, 0.022, 0, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.0165, 7, 5), '#7a6a3a', Forme.place(0, 0.029, -0.007, 0.9, 0.75, 1.2)],
      [Forme.sphere(0.0135, 7, 5), '#ffffff', Forme.place(0, 0.043, 0.014)],
      [Forme.sphere(0.0125, 7, 5), '#2a2a2e', Forme.place(0, 0.047, 0.012, 1.05, 0.5, 1.05)],
      [Forme.cone(0.0045, 0.016, 5), '#2a2a2e', Forme.place(0, 0.042, 0.031, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.012, 0.003, 0.03), '#7a6a3a', Forme.place(0, 0.02, -0.033, 1, 1, 1, 0.3)],
      ...Forme.oeil(0.0105, 0.043, 0.02, 0.0024)
    ]),
    1,
    0.003
  ),
  jgJac = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 8, 6), '#a34a2a', Forme.place(0, 0.062, -0.004, 0.82, 0.85, 1.35)],
      [Forme.sphere(0.013, 7, 5), '#1c1a1e', Forme.place(0, 0.086, 0.02, 0.9, 1.5, 0.9)],
      [Forme.cone(0.0052, 0.025, 5), '#ffd23e', Forme.place(0, 0.096, 0.042, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0062, 5, 4), '#e8382e', Forme.place(0, 0.101, 0.032)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.0024, 0.0024, 0.05, 4), '#8a9a7a', Forme.place(k * 0.009, 0.026, -0.004)],
        [Forme.boite(0.003, 0.002, 0.046), '#8a9a7a', Forme.place(k * 0.009, 0.002, 0.004)],
        [Forme.boite(0.036, 0.002, 0.003), '#8a9a7a', Forme.place(k * 0.012, 0.002, 0.004)]
      ]),
      ...Forme.oeil(0.0095, 0.096, 0.027, 0.0024)
    ]),
    1,
    0.003
  );
const jgCoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0125, 8, 6), '#28b070', Forme.place(0, 0, -0.002, 0.85, 0.9, 1.4)],
      [Forme.sphere(0.0105, 7, 5), '#28b070', Forme.place(0, 0.013, 0.011)],
      [Forme.sphere(0.0085, 7, 5), '#ff3f7a', Forme.place(0, 0.0055, 0.0125)],
      [Forme.cone(0.0022, 0.036, 4), '#1c1a1e', Forme.place(0, 0.0125, 0.034, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.006, 0.026, 4), '#2464a8', Forme.place(0, -0.005, -0.024, 1.3, 1, 0.4, -Math.PI / 2 - 0.3)],
      ...Forme.oeil(0.0085, 0.015, 0.0165, 0.002)
    ]),
    2,
    0.002
  ),
  jgCoA = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.013, 6, 3), '#d6fff0', Forme.place(0.014, 0, 0, 1.2, 0.1, 0.45)]]),
    4,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false })
  );
const jgDeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 6), '#ffffff', Forme.place(0, 0.011, 0, 0.9, 0.72, 1.25)],
      [Forme.sphere(0.0092, 7, 5), '#ffffff', Forme.place(0, 0.0145, 0.012, 1, 0.8, 0.9)],
      ...[
        [0.004, 0.0195, 0],
        [-0.005, 0.0185, -0.005],
        [0, 0.0185, -0.01],
        [0.0065, 0.0165, -0.007],
        [-0.007, 0.016, 0.003],
        [0.003, 0.0205, 0.011]
      ].map(([x, y, z]) => [Forme.sphere(0.0026, 5, 3), '#101018', Forme.place(x, y, z)]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0065, 5, 4), '#2a2a4a', Forme.place(k * 0.0105, 0.0055, -0.006, 0.7, 0.7, 1.6, 0, k * 0.4)],
        [Forme.cylindre(0.0022, 0.0022, 0.013, 4), '#2a2a4a', Forme.place(k * 0.009, 0.005, 0.01, 1, 1, 1, 0, 0, k * 0.5)],
        [Forme.sphere(0.0034, 5, 4), '#101018', Forme.place(k * 0.0062, 0.0205, 0.0145)]
      ])
    ]),
    3,
    0.002
  ),
  jgTet = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0052, 6, 4), '#2a2420', Forme.place(0, 0.023, -0.003, 1, 0.7, 1)],
      [Forme.cone(0.0028, 0.012, 4), '#2a2420', Forme.place(0, 0.022, -0.012, 1, 1, 0.5, -Math.PI / 2)]
    ]),
    2
  );
const jgAi = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.032, 7, 4), '#ffffff', Forme.place(k * 0.031, 0, -0.004, 1.15, 0.13, 0.62)],
        [Forme.sphere(0.023, 6, 4), '#dfe6ee', Forme.place(k * 0.052, -0.001, -0.014, 1.1, 0.12, 0.6)]
      ]),
      10,
      0.003
    )
  ),
  jgPaA = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.018, 7, 4), '#ffffff', Forme.place(k * 0.016, 0, 0.006, 1, 0.06, 0.85)],
        [Forme.sphere(0.013, 6, 4), '#d8d8e8', Forme.place(k * 0.012, 0, -0.011, 1, 0.06, 0.9)],
        [Forme.sphere(0.0052, 5, 3), '#1c1a24', Forme.place(k * 0.03, 0.0006, 0.012, 0.8, 0.1, 1.4)]
      ]),
      JGM.mo + 4
    )
  );
const jgAll = [
  jgArT,
  jgArC,
  jgFou,
  jgHeP,
  jgNen,
  jgNeF,
  jgBro,
  jgArg,
  jgPous,
  jgBog,
  jgFru,
  jgEnc,
  jgCai,
  jgFmN,
  jgFmi,
  jgFmF,
  jgTaB,
  jgPoi,
  ...Object.values(jgQd).flatMap(S => [S.C, S.H, S.P, ...(S.Q ? [S.Q] : [])]),
  jgCmC,
  jgCmH,
  jgCmJ,
  jgCmQ,
  jgPrC,
  jgPrH,
  jgSaC,
  jgSaH,
  jgSaB,
  jgSaQ,
  jgToC,
  jgToT,
  jgArR,
  jgArB,
  jgTyr,
  jgJac,
  jgCoC,
  jgCoA,
  jgDeC,
  jgTet,
  ...jgAi,
  ...jgPaA
];

/* ---------- la place de chacun ---------- */
const jgPt = (E, x, z) =>
    new V3()
      .copy(E.p)
      .addScaledVector(_j3.crossVectors(E.p, E.h), (x * E.s) / R)
      .addScaledVector(E.h, (z * E.s) / R)
      .normalize(),
  jgAx = (E, k = 1) => new V3().crossVectors(E.p, E.h).multiplyScalar(k).normalize(),
  jgCime = (E, i) => {
    const c = JGK[i % 5];
    return [jgPt(E, c[0], c[1]), (jgCiT(c) - 0.012) * E.s];
  },
  jgLig = (a, b) => {
    for (let i = 1; i < 12; i++)
      if (
        !jgOk(
          _j3
            .copy(a)
            .lerp(b, i / 12)
            .normalize()
        )
      )
        return false;
    return true;
  };
function jgReset() {
  const t0 = !!JGT;
  Object.assign(jungle, JGV());
  JGT = null;
  for (const m of jgAll) m.count = 0;
  jgEau.visible = jgBou.visible = false;
  if (!petitsMondesDeNuit.on && !cercleDeVie.on) {
    if (t0) refresh();
    return;
  }
  const loin = q =>
      (savane.c ? Math.min(1, Sphere.distance(q, savane.c) / 0.5) : 1) *
      (bushAustralien.c ? Math.min(1, Sphere.distance(q, bushAustralien.c) / 0.52) : 1) *
      (biomes.des ? clamp((Sphere.distance(q, biomes.des.p) - biomes.des.r) / 0.14, 0, 1) : 1) *
      (grandEte.c ? Math.min(1, Sphere.distance(q, grandEte.c) / 0.3) : 1) *
      (grandPrintemps.L && grandPrintemps.L.c ? Math.min(1, Sphere.distance(q, grandPrintemps.L.c) / 0.36) : 1),
    base = q =>
      ozSec(q) &&
      !Planete.estDesert(q) &&
      !Planete.estPolaire(q) &&
      Planete.altitude(q) > 0.012 &&
      Planete.altitude(q) < 0.11 &&
      Math.abs(q.y) < 0.74 &&
      !(bushAustralien.c && Sphere.distance(q, bushAustralien.c) < 0.3);
  let c = null,
    bs = 5;
  for (let i = 0; i < 240; i++) {
    const q = Sphere.chercherLieu(base, 20);
    if (!q) continue;
    let n = 0,
      lo = 9,
      hi = -9;
    for (let k = 0; k < 30; k++) {
      const x = Sphere.decaler(q, [0.055, 0.1, 0.15, 0.2, 0.04][k % 5], ((k * TAU) / 30) * 1.1, _j1),
        h = Planete.altitude(x);
      if (base(x)) n += 1;
      if (k % 5 === 4 || k % 5 === 0) {
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
      }
    }
    n -= (hi - lo) * 260;
    for (const t of arbres)
      if (!t.dead) {
        const a = Sphere.distance(t.p, q);
        if (a < 0.062) n -= 8;
        else if (a < 0.2) n -= 0.22;
      }
    for (const r of rochers) if (!r.dead && Sphere.distance(r.p, q) < 0.06) n -= 5;
    n -= 22 * (1 - loin(q)) + 5 * Math.abs(q.y);
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) {
    if (t0) refresh();
    return;
  }
  jungle.c = jungle.B = c.clone();
  const pris = [[c, 0.064]],
    lib = (q, a) =>
      jgOk(q) &&
      !Planete.estDesert(q) &&
      pris.every(([p, r]) => Sphere.distance(p, q) > r + a) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.03 + a * 0.4) &&
      !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03 + a * 0.4),
    met = (r, a, n = 140, m = 0) => {
      const q = Sphere.autourDe(c, r, q => Sphere.distance(q, c) > m && lib(q, a), n);
      if (q) pris.push([q, a]);
      return q;
    };
  for (let i = 0; i < 6; i++) {
    const q = met(i < 2 ? 0.125 : 0.215, 0.038);
    if (q) jungle.E.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.94, 1.14), ph: rnd(0, 9), i });
  }
  if (jungle.E.length < 3) {
    Object.assign(jungle, JGV());
    if (t0) refresh();
    return;
  }
  const ar = met(0.2, 0.036, 200, 0.1);
  if (ar)
    jungle.A = {
      p: ar,
      h: _j1
        .copy(c)
        .sub(ar)
        .addScaledVector(ar, -ar.dot(_j1.copy(c).sub(ar)))
        .normalize()
        .clone()
    };
  const nf = met(0.19, 0.024),
    en = met(0.17, 0.014),
    br = met(0.13, 0.012),
    ta = met(0.2, 0.03);
  if (en) jungle.en = { p: en, h: Sphere.capAuHasard(en) };
  if (br) jungle.br = { p: br, h: Sphere.capAuHasard(br), n: 0 };
  for (let i = 0; i < JGM.he; i++) {
    const q = met(0.17, 0.009);
    if (q) jungle.H.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(1.05, 1.4), ph: rnd(0, 9) });
  }
  for (let i = 0; i < JGM.fo; i++) {
    const q = Sphere.autourDe(c, 0.235, q => lib(q, 0.004), 24);
    if (q) jungle.F.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.5), ph: rnd(0, 9) });
  }
  JGT = { p: c, r: 0.235 };
  refresh();
  jungle.mare();
  jungle.on = 1;
  const pl = (r, m = 0.055) =>
    Sphere.autourDe(c, r, q => jgOk(q) && Sphere.distance(q, c) > m && !jungle.E.some(E => Sphere.distance(E.p, q) < 0.012), 60) ||
    Sphere.decaler(c, 0.062, rnd(0, 6), new V3());
  if (nf) {
    const V = jungle.E.filter(E => jgLig(nf, E.p)).sort((a, b) => Sphere.distance(a.p, nf) - Sphere.distance(b.p, nf));
    jungle.N = {
      p: nf,
      h: Sphere.capAuHasard(nf),
      E: V[0] || null,
      k: 1,
      pa: 0,
      A: Array.from({ length: V[0] ? JGM.an : 0 }, (_, i) => ({ u: (i / JGM.an) * 2, v: rnd(0.9, 1.1), d: rnd(-1, 1), ph: rnd(0, 9) }))
    };
  }
  const a0 = rnd(0, TAU);
  jungle.a0 = a0;
  for (let i = 0; i < 7; i++)
    jungle.L.push({
      p: Sphere.decaler(c, JGE * [0.42, 0.72, 0.7, 0.74, 0.46, 0.74, 0.16][i], a0 + [0.2, -0.2, 0.42, 1.02, 0.95, 1.6, 0.7][i], new V3()),
      s: [1, 0.82, 0.95, 0.8, 0.78, 0.86, 0.7][i],
      ph: rnd(0, 9)
    });
  const k0 = pl(0.12),
    M0 = [];
  for (let i = 0; i < JGM.ca; i++)
    M0.push(
      Animal.naitre(
        Sphere.placeLibre(
          k0,
          0.05,
          jgOk,
          M0.map(m => m.p),
          0.017
        ) || k0,
        { i, petit: i > JGM.ca - 3, sc: i > JGM.ca - 3 ? 0.52 : [1.22, 1.12, 1.08, 1.15][i % 4], eau: 0 },
        Capybara
      )
    );
  jungle.C = { M: M0, st: 'broute', t: rnd(10, 16), n: 0, cd: 0 };
  jungle.oi = { ...ozOis(M0[0].p), st: 'dos', t: 9, y: 0.2 };
  const Ej = jungle.E[1];
  jungle.J = Animal.naitre(
    jgPt(Ej, 0.3, 0),
    { E: Ej, sc: 0.95, st: 'arbre', t: rnd(10, 18), y: 0.672 * Ej.s, h: jgAx(Ej), u: 1, T: 1, n: 0 },
    Jaguar
  );
  jungle.J.head = jungle.J.h;
  jungle.X = Animal.naitre(pl(0.18), { sc: 1.2, st: 'marche', t: 4, cd: 0, n: 0 }, Tamanoir);
  if (ta)
    jungle.W = {
      M: Animal.naitre(ta, { sc: 1.25, nid: ta, eau: 0 }, Tapir),
      B: Animal.naitre(Sphere.decaler(ta, 0.02, 1, new V3()), { sc: 0.62, eau: 0 }, Tapir),
      st: 'dort',
      t: 5,
      n: 0
    };
  const Ea = jungle.E[0];
  jungle.G = Animal.naitre(Sphere.autourDe(Ea.p, 0.06, jgOk, 40) || pl(0.15), { sc: 1.25, st: 'cherche', t: 3, g2: 0 }, Agouti);
  jungle.Z = { E: jungle.E[2], x: 0.32, st: 'dort', t: rnd(8, 14), n: 0, y: 0, vp: null, vh: new V3(), pi: 0, hd: 0, ny: 0, ph: rnd(0, 9) };
  const Es = jungle.E[jungle.E.length - 1];
  jungle.S = {
    E: Es,
    st: 'perche',
    t: rnd(8, 14),
    n: 0,
    al: 0,
    M: Array.from({ length: JGM.sa }, (_, i) => ({ i, sc: i === JGM.sa - 1 ? 0.8 : 1.15, ...ozOis(c), ta: 0 }))
  };
  for (const o of jungle.S.M) {
    const [q, y] = jgCime(Es, o.i);
    o.p.copy(q);
    o.y = y;
  }
  jungle.T = { E: Ea, st: 'perche', t: rnd(7, 12), n: 0, B: [0, 1].map(i => ({ i, ...ozOis(Ea.p), la: 0, hd: 0, ny: 0 })) };
  for (const o of jungle.T.B) {
    const [q, y] = jgCime(Ea, o.i + 1);
    o.p.copy(q);
    o.y = y;
  }
  jungle.R = {
    E: jungle.E[Math.min(3, jungle.E.length - 1)],
    st: 'perche',
    t: rnd(12, 20),
    n: 0,
    O: Array.from({ length: JGM.ar }, (_, i) => ({ i, ...ozOis(c) }))
  };
  for (const o of jungle.R.O) {
    const [q, y] = jgCime(jungle.R.E, o.i);
    o.p.copy(Sphere.decaler(q, o.i > 4 ? 0.006 : 0, o.i, new V3()));
    o.y = y;
  }
  if (jungle.H.length > 1) jungle.K = [0, 1].map(i => ({ i, ...ozOis(jungle.H[i].p, 0.3), f: jungle.H[i], st: 'vol', t: i, n: 0 }));
  jungle.D = [0, 1, 2].map(i =>
    Animal.naitre(
      Sphere.autourDe(br || c, 0.035, jgOk, 40) || pl(0.1),
      { i, sc: 1.35, st: 'pose', t: rnd(1, 4), te: 0, u: 1, n: 0 },
      Dendrobate
    )
  );
  jungle.U = new Caiman({
    p: Sphere.decaler(c, JGE * 0.5, a0 + 3.6, new V3()),
    vp: c.clone(),
    h: Sphere.capAuHasard(c),
    st: 'flotte',
    t: rnd(6, 12),
    a: a0 + 3.6,
    go: 0,
    pas: 0,
    la: 0,
    y: 0,
    ph: 1
  });
  jungle.I = { ...ozOis(jungle.L[0].p), l: 0, t: 3, n: 0 };
  jungle.V = Array.from({ length: JGM.mo }, (_, i) => ({
    i,
    p: pl(0.15).clone(),
    h: Sphere.capAuHasard(c),
    y: rnd(0.3, 0.8),
    ph: rnd(0, 9),
    t: 0
  }));
}

/* ---------- les capybaras : l'amitié avec tout le monde ---------- */

/* ---------- le jaguar ---------- */

/* ---------- le tamanoir, le tapir, l'agouti ---------- */

/* ---------- les sapajous ---------- */

/* ---------- le paresseux ---------- */

/* ---------- le caïman, et ses papillons ---------- */

/* ---------- les oiseaux ---------- */

/* ---------- la boucle ---------- */
function jgSim(dt) {
  if (!jungle.on || relief.play) return;
  jungle.vivreCapybaras(dt);
  jungle.vivreCherTaxi(dt);
  jungle.vivreJaguar(dt);
  jungle.vivreTamarins(dt);
  jungle.tapir(dt);
  jungle.vivreAgoutis(dt);
  jungle.vivreChute(dt);
  jungle.vivreSinges(dt);
  jungle.vivreParesseux(dt);
  jungle.vivreCaimans(dt);
  jungle.vivreToucans(dt);
  jungle.vivreAras(dt);
  jungle.vivreColibris(dt);
  jungle.vivrePetits(dt);
  jungle.fourmilier(dt);
  if ((jungle.vt -= dt) <= 0) {
    jungle.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('jaguar', jungle.J.p, 0.12);
      v('capybara', jungle.C.M[0].p, 0.13);
      v('caiman', jungle.U.p, 0.09);
      v('paresseux', jungle.Z.E.p, 0.08);
      v('sapajou', jungle.S.M[0].p, 0.09);
      if (jungle.G) v('agouti', jungle.G.p, 0.08);
      v('toucan', jungle.T.B[0].p, 0.08);
      v('aras', jungle.R.O[0].p, 0.1);
      if (jungle.K[0]) v('colibri', jungle.K[0].p, 0.06);
      if (jungle.W && Horloge.soleil(jungle.c) < 0.2) v('tapir', jungle.W.M.p, 0.1);
      v('tamanoir', jungle.X.p, 0.11);
      v('dendrobate', jungle.D[0].p, 0.06);
      if (jungle.N && jungle.N.E) v('coupefeuille', jungle.N.p, 0.07);
      if (jungle.V[0]) v('morpho', jungle.V[0].p, 0.08);
      v('jacana', jungle.I.p, 0.07);
      v('fromager', jungle.E[0].p, 0.12);
      if (jungle.H[0]) v('heliconia', jungle.H[0].p, 0.07);
      v('nenugeant', jungle.L[0].p, 0.08);
      if (jungle.A) v('argile', jungle.A.p, 0.08);
    }
  }
  /* la forêt respire : une vapeur tiède après la pluie et au petit matin */
  if (Regard.estAutour(jungle.c, 0.3)) {
    const s = Horloge.soleil(jungle.c);
    if (
      ((jungle.hu = clamp((jungle.hu || 0) + (ozPl(jungle.c) ? 0.05 : -0.012) * dt, 0, 1)) > 0.15 && Math.random() < dt * 2) ||
      (s > -0.05 && s < 0.2 && Math.random() < dt * 1.1)
    ) {
      const E = pick(jungle.E);
      lancerParticule(
        0,
        Sphere.decaler(E.p, rnd(0, 0.035), rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(0.9, 1.7) * E.s),
        E.p,
        0.06,
        0.05,
        4,
        0.2,
        '#e4f4ea',
        0
      );
    }
  }
}

/* ---------- le dessin ---------- */
const jgVole = (M4, bat, plie, c, sz = 1) => {
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    plie
      ? Dessin.attacher(_jC, M4, k * 0.017, 0.044, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_jC, M4, k * 0.014, 0.05, 0, 0, 0, k * bat);
    if (sz !== 1) _jC.scale(_j3.setScalar(sz));
    Dessin.ajouter(jgAi[j], _jC, _jK.set(c));
  }
};

const _jH2 = new THREE.Matrix4();

function jgFrame(rdt, now) {
  for (const m of jgAll) m.count = 0;
  if (jungle.on && !relief.play) {
    const cv = Math.cos(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    jgEau.visible = jgBou.visible = jungle.B.dot(contemplation.vc) > 0.3;
    if (jungle.c.dot(contemplation.vc) > 0.3) {
      for (const E of jungle.E)
        if (see(E.p)) {
          Dessin.repereEn(E.p, E.h, grF(E.p) - 0.015, E.s);
          _jB.copy(_zM);
          Dessin.ajouter(jgArT, _jB);
          const w = 0.009 * leVent * Math.sin(now * 1.1 + E.ph);
          Dessin.attacher(_jC, _jB, 0, 0, 0, w, 0, w * 0.8);
          Dessin.ajouter(jgArC, _jC);
        }
      for (const [L, g] of [
        [jungle.F, jgFou],
        [jungle.H, jgHeP]
      ])
        for (const f of L)
          if (see(f.p)) {
            const w = 0.09 * leVent * Math.sin(now * 1.8 + f.ph);
            Dessin.repereEn(f.p, f.h, grF(f.p) - 0.004, f.s, w, w * 0.6);
            Dessin.ajouter(g, _zM);
          }
      jungle.L.forEach((l, i) => {
        if (!see(l.p)) return;
        const y = grF(l.p) + 0.036 + 0.0025 * Math.sin(now * 1.2 + l.ph);
        Dessin.repereEn(l.p, randTan0(l), y, l.s, 0.02 * Math.sin(now + l.ph), 0.02 * Math.cos(now * 0.8 + l.ph));
        Dessin.ajouter(jgNen, _zM);
        if (i % 3 === 1) {
          const p = Sphere.decaler(l.p, 0.0115 * l.s, 2 + i, _j1),
            o = 0.35 + 0.65 * clamp(0.5 - Horloge.soleil(l.p) * 1.4, 0, 1);
          Dessin.repereEn(p, randTan0(l), Planete.rayonDuSol(p) + 0.035, 1.35 * o);
          Dessin.ajouter(jgNeF, _zM);
        }
      });
      if (jungle.A && see(jungle.A.p)) {
        Dessin.repereEn(jungle.A.p, jungle.A.h, Planete.rayonDuSol(jungle.A.p) - 0.02, 1.05);
        Dessin.ajouter(jgArg, _zM);
      }
      if (jungle.br && see(jungle.br.p)) {
        Dessin.repereEn(jungle.br.p, jungle.br.h, Planete.rayonDuSol(jungle.br.p), 1.45);
        Dessin.ajouter(jgBro, _zM);
      }
      if (jungle.en && see(jungle.en.p)) {
        Dessin.repereEn(jungle.en.p, jungle.en.h, Planete.rayonDuSol(jungle.en.p), 1.25);
        Dessin.ajouter(jgEnc, _zM);
      }
      jungle.dessinerBetes(rdt, now, see);
      jungle.arborer(rdt, now, see);
      jungle.dessinerMenus(rdt, now, see);
    }
  } else jgEau.visible = jgBou.visible = false;
  for (const m of jgAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
const randTan0 = l => l.h || (l.h = Sphere.capAuHasard(l.p));

/* ---------- la légende ---------- */
