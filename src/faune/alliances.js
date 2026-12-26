class Alliances {
  on = 0;
  J = [];
  L = null;
  M = null;
  B = null;
  K = null;
  N = [];
  T = [];
  O = [];
  H = [];
  C = [];
  X = [];
  G = [];
  P = [];

  recommencer() {
    Object.assign(this, {
      on: 0,
      J: [],
      L: null,
      M: null,
      B: null,
      K: null,
      N: [],
      T: [],
      O: [],
      H: [],
      C: [],
      X: [],
      G: [],
      P: [],
      tk: 0,
      ny: -1,
      st: { cri: 0, bond: 0, rate: 0, chene: 0, ponte: 0, mer: 0, pris: 0, coucou: 0 }
    });
  }

  estEnMontagne(q) {
    const h = Planete.altitude(q);
    return h > 0.055 && h < 0.3 && Planete.pente(q) < 1.45 && !Planete.estMouille(q, 0.006);
  }

  sEnvolerVers(m, to, y, nx) {
    m.st = 'vole';
    m.f = m.p.clone();
    m.to = to.clone();
    m.y0 = m.y;
    m.y1 = y;
    m.k = 0;
    m.nx = nx;
    m.dur = 0.7 + Sphere.distance(m.p, to) / 0.07;
  }

  cimeDe(t) {
    return Planete.rayonDuSol(t.p) + Dessin.cime(t) - 0.03;
  }

  /* --- le geai : la sentinelle, et le planteur --- */
  arbrePourSePercher(m, c, r) {
    const L = arbres.filter(
      t =>
        t.amt >= 1.2 &&
        !t.dead &&
        !t.sap &&
        Sphere.distance(t.p, c) < r &&
        !this.J.some(o => o !== m && o.tr === t) &&
        !cercleDeVie.M.some(o => o.tr === t) &&
        !z7Big(t)
    );
    return pick(L) || Sphere.plusProche(arbres, c, 3, t => t.amt >= 1 && !t.dead && !t.sap);
  }

  vivreLynx(dt) {
    const L = this.L;
    if (!L) return;
    L.t -= dt;
    L.cd = Math.max(0, (L.cd || 0) - dt);
    L.vexe = Math.max(0, (L.vexe || 0) - dt);
    L.moving = 0;
    const nd = L.p.dot(directionDuSoleil),
      act = nd < 0.45 && nd > -0.75;
    if (L.st === 'dort') {
      if (act && L.t <= 0) {
        L.st = 'rode';
        L.tg = null;
      }
      return;
    }
    if (L.st === 'mange') {
      if (L.t <= 0) {
        cercleDeLaVie.humusCe(L.p, 0.25, 'lapin');
        L.st = 'toilette';
        L.t = 8;
      }
      return;
    }
    if (L.st === 'toilette' || L.st === 'affut0') {
      if (L.t <= 0) {
        L.st = 'rode';
        L.tg = null;
      }
      return;
    }
    if (L.st === 'fuite') {
      if (Animal.marcherVers(L, L.tg, 0.05, dt, okLyn) || L.done || L.t <= 0) {
        L.done = false;
        L.st = 'affut0';
        L.t = rnd(3, 6);
      }
      return;
    }
    if (betes.meuteEnChasse() && Sphere.plusProcheParmi(betes.wolves, L.p, 0.14) && L.st !== 'bond') {
      L.tg = betes.fuirLoinDe(L, Sphere.plusProcheParmi(betes.wolves, L.p, 0.2), 0.2);
      L.st = 'fuite';
      L.t = 7;
      return;
    }
    if (L.st === 'bond') {
      const r = L.prey;
      if (!r || !r.alive || L.t <= 0) {
        L.st = 'affut0';
        L.t = rnd(4, 7);
        L.cd = rnd(20, 40);
        L.lap = 1;
        this.st.rate++;
        contemplation.evenement('bondrate', L.p);
        return;
      }
      Animal.marcherVers(L, r.p, 0.081, dt, okLyn);
      L.done = false;
      if (Sphere.distance(L.p, r.p) < 0.011) {
        r.alive = false;
        L.st = 'mange';
        L.t = 14;
        L.cd = rnd(110, 190);
        L.lap = 0;
        this.st.bond++;
        cercleDeVie.fa.chasse = (cercleDeVie.fa.chasse || 0) + 1.6;
        contemplation.evenement('bond', L.p);
        Carnet.remarquer('bond', L.p);
      }
      return;
    }
    if (L.st === 'rampe') {
      const r = L.prey,
        a = r && Sphere.distance(L.p, r.p);
      if (!r || !r.alive || a > 0.32 || L.t <= 0) {
        L.st = 'rode';
        L.tg = null;
        L.cd = 12;
        return;
      }
      /* un dernier instant, sans bouger un poil */
      if (a < 0.052 && !r.moving && (L.hes = (L.hes ?? rnd(1, 2.6)) - dt) > 0) return Animal.orienter(L, r.p, Math.min(1, dt * 4));
      if (a < 0.052) {
        L.hes = undefined;
        L.st = 'bond';
        L.t = 2;
        return;
      }
      if (r.job === 1 || r.job === 6 || !r.moving || a > 0.12) {
        Animal.marcherVers(L, r.p, a > 0.12 ? 0.015 : 0.0085, dt, okLyn);
        if (L.done) {
          L.done = false;
          L.t -= 3;
        }
      } else Animal.orienter(L, r.p, Math.min(1, dt * 4));
      return;
    }
    if (!act) {
      if (Animal.marcherVers(L, L.home, 0.012, dt, okLyn) || L.done || (L.rt = (L.rt || 0) + dt) > 60) {
        L.done = false;
        L.rt = 0;
        L.st = 'dort';
        L.t = 10;
      }
      return;
    }
    if (!(L.cd > 0) && Math.random() < dt * 0.7 && lapins.length > 5) {
      const r = Sphere.plusProche(lapins, L.p, 0.3, r => r.alive && okLyn(r.p));
      if (r) {
        L.st = 'rampe';
        L.prey = r;
        L.t = 38;
        return;
      }
    }
    if (!(L.mc > 0)) {
      const f = contemplation.walkers.find(e => e.fa && e.sc < 1.2 && !e.adieu && e.p.dot(L.p) > Math.cos(0.17));
      if (f) {
        const m = Sphere.plusProcheParmi(
          contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa && !e.stag && !e.adieu && !e.duel && e.hc === f.hc),
          f.p,
          0.3
        );
        if (m) {
          m.def = { t: 0 };
          L.mc = 90;
          L.st = 'affut1';
          L.t = 14;
          L.fa = f;
        }
      }
    } else L.mc -= dt;
    if (L.st === 'affut1') {
      if (L.fa) Animal.orienter(L, L.fa.p, Math.min(1, dt * 3));
      if (L.t <= 0) {
        L.st = 'rode';
        L.tg = null;
      }
      return;
    }
    if (!L.tg || L.done || (L.rt = (L.rt || 0) + dt) > 30) {
      L.done = false;
      L.rt = 0;
      const f =
          !(L.mc > 0) && Math.random() < 0.65 && contemplation.walkers.find(e => e.fa && e.sc < 1.2 && Sphere.distance(e.p, L.p) < 1.6),
        r = !f && Math.random() < 0.6 && Sphere.plusProche(lapins, L.p, 1.2, r => r.alive && Sphere.distance(r.p, L.p) > 0.15),
        c = f ? f.p : r ? r.p : L.p.dot(contemplation.vc) > 0.3 ? L.p : contemplation.vc;
      L.tg =
        Sphere.autourDe(
          Sphere.decaler(L.p, Math.min(0.22, Sphere.distance(L.p, c)), 0, _ia)
            .copy(L.p)
            .lerp(c, Math.min(1, 0.22 / Math.max(0.01, Sphere.distance(L.p, c))))
            .normalize(),
          0.08,
          okLyn,
          20
        ) || L.home;
      if (Math.random() < 0.3) {
        L.st = 'affut0';
        L.t = rnd(3, 8);
        return;
      }
    }
    if (Animal.marcherVers(L, L.tg, 0.0135, dt, okLyn)) L.tg = null;
  }

  vivreMarmottes(dt) {
    const M = this.M;
    if (!M) return;
    const nd = M.c.dot(directionDuSoleil),
      hiv = ecosysteme.si === 3 || ecosysteme.snow > 0.5,
      jour = nd > 0.08 && !hiv;
    M.al = Math.max(0, M.al - dt);
    M.cd = Math.max(0, M.cd - dt);
    const S = M.S,
      dh = S.filter(m => m.st !== 'in');
    if (jour && dh.length > 1 && !(M.cd > 0)) {
      const E = betes.eagle,
        air =
          E && !['roost', 'perch', 'eat', 'toRoost'].includes(E.st) && E.p.dot(M.c) > Math.cos(0.2)
            ? E
            : cercleDeVie.J && ['bas', 'vol'].includes(cercleDeVie.J.st) && cercleDeVie.J.p.dot(M.c) > Math.cos(0.1)
              ? cercleDeVie.J
              : null,
        sol = Sphere.plusProcheParmi(
          [
            ...betes.foxes.filter(f => f.moving),
            ...betes.wolves,
            ...betes.bears.filter(b => b.moving),
            ...(this.L && this.L.moving ? [this.L] : [])
          ],
          M.c,
          0.15
        );
      if (air || sol) {
        M.al = rnd(7, 12);
        M.cd = M.al + rnd(25, 45);
        M.air = !!air && !sol;
        const g = dh.find(m => m.st === 'garde') || dh[0];
        g.cri = 1.4;
        Sons.bruit(M.air ? 'sifflet' : 'sifflets', g.p);
        contemplation.evenement('sifflet', g.p);
        Carnet.remarquer('sifflet', g.p);
        this.onde = { p: g.p.clone(), y: Planete.rayonDuSol(g.p) + 0.2, t: 0 };
        for (const m of dh) {
          m.st = 'fuite';
          m.w = m === g ? 0.9 : rnd(0, 0.25);
          let b = null,
            bd = -1;
          for (const t of M.T) {
            const d = t.p.dot(m.p);
            if (d > bd) {
              bd = d;
              b = t;
            }
          }
          m.tr = b;
          m.duo = null;
        }
        for (const x of ruisseauxVivants.X)
          if (x.p.dot(g.p) > Math.cos(0.4) && !ruisseauxVivants.duel) {
            if (M.air) {
              x.st = 'look';
              x.t = rnd(4, 8);
            } else {
              x.st = 'fuite';
              x.g = ruisseauxVivants.m.top;
              x.gn = 0;
            }
            x.sif = 5;
          }
      }
    }
    for (const m of S) {
      m.moving = 0;
      m.t -= dt;
      m.cri = Math.max(0, (m.cri || 0) - dt);
      m.up += ((m.st === 'garde' || m.st === 'boxe' ? 1 : 0) - m.up) * Math.min(1, dt * 5);
      if (m.st === 'in') {
        m.p.copy(m.tr.p);
        if (jour && !M.al && m.t <= 0) {
          m.st = 'broute';
          m.t = rnd(5, 12);
          m.tg = null;
        } else if (m.t <= 0) m.t = rnd(2, 9);
        continue;
      }
      if (m.st === 'fuite') {
        if ((m.w -= dt) > 0) continue;
        if (Animal.marcherVers(m, m.tr.p, 0.036, dt, M.ok) || m.done || (m.ft = (m.ft || 0) + dt) > 6) {
          m.done = false;
          m.ft = 0;
          m.st = 'in';
          m.t = rnd(2, 8);
        }
        continue;
      }
      if (!jour || m.p.dot(M.c) < Math.cos(0.12)) {
        m.st = 'fuite';
        m.w = rnd(0, 3);
        m.duo = null;
        continue;
      }
      if (m.st === 'garde') {
        if (m.t <= 0) {
          m.st = 'broute';
          m.t = 6;
        }
        continue;
      }
      if (m.st === 'boxe') {
        const o = m.duo;
        if (!o || (o.st !== 'boxe' && o.st !== 'versboxe') || m.t <= 0) {
          m.duo = null;
          m.st = 'broute';
          m.t = rnd(4, 9);
        } else Animal.orienter(m, o.p, Math.min(1, dt * 6));
        continue;
      }
      if (m.st === 'versboxe') {
        const o = m.duo;
        if (!o || o.duo !== m || m.t < -8) {
          m.duo = null;
          m.st = 'broute';
          m.t = 3;
          continue;
        }
        if (Sphere.distance(m.p, o.p) < (0.0125 * (m.sc + o.sc)) / 2 + 0.001) {
          m.st = o.st = 'boxe';
          m.t = o.t = rnd(5, 9);
          contemplation.evenement('boxe', m.p);
          Carnet.remarquer('boxe', m.p);
        } else Animal.marcherVers(m, o.p, 0.01, dt, M.ok);
        continue;
      }
      if (m.tg) {
        if (Animal.marcherVers(m, m.tg, 0.012, dt, M.ok) || m.done) {
          m.done = false;
          m.tg = null;
        }
      } else if (m.t <= 0) {
        const g = S.some(o => o.st === 'garde');
        if (!g && m.sc > 0.8) {
          m.st = 'garde';
          m.t = rnd(14, 26);
          continue;
        }
        const o = Math.random() < 0.25 && S.find(o => o !== m && o.st === 'broute' && !o.duo && Sphere.distance(o.p, m.p) < 0.09);
        if (o) {
          m.duo = o;
          o.duo = m;
          m.st = 'versboxe';
          m.t = 6;
          o.tg = null;
          o.t = 20;
          continue;
        }
        m.tg = Sphere.autourDe(M.c, 0.065, q => M.ok(q) && !S.some(o => o !== m && o.st !== 'in' && o.p.dot(q) > Math.cos(0.016)), 12);
        m.t = rnd(4, 11);
      }
      for (const o of S)
        if (o !== m && o.st !== 'in' && o !== m.duo && o.p.dot(m.p) > Math.cos(0.012)) {
          _ia
            .copy(m.p)
            .addScaledVector(_ib.copy(m.p).sub(o.p), dt * 1.5)
            .normalize();
          if (M.ok(_ia)) m.p.copy(_ia);
        }
    }
  }

  /* --- le blaireau et son locataire --- */
  vivreBlaireau(dt) {
    const b = this.B;
    if (!b) return;
    b.t -= dt;
    b.moving = 0;
    const nt = b.p.dot(directionDuSoleil) < -0.05,
      gel = ecosysteme.snow > 0.75;
    if (b.grn > 0 && (b.grn -= dt) <= 0) cercleDeLaVie.crotte(b, 1);
    if (b.st === 'in') {
      b.p.copy(b.home);
      if (nt && !gel && b.t <= 0) {
        b.st = 'seuil';
        b.t = 5;
        b.head.copy(b.hh);
        b.p.copy(b.home).addScaledVector(b.hh, 0.015).normalize();
        const f = betes.foxes.find(f => f.p.dot(b.home) > Math.cos(0.09));
        if (f) {
          contemplation.evenement('coloc', b.p);
          Carnet.remarquer('coloc', b.p);
          b.fx = f;
        }
      }
      return;
    }
    if (b.st === 'seuil') {
      if (b.fx) Animal.orienter(b, b.fx.p, Math.min(1, dt * 2));
      if (b.t <= 0) {
        b.st = 'va';
        b.tg = null;
        b.fx = null;
      }
      return;
    }
    if (!nt && b.st !== 'rentre') {
      b.st = 'rentre';
      b.t = 90;
    }
    if (b.st === 'rentre') {
      if (Animal.marcherVers(b, b.home, 0.02, dt, Planete.convientALaCourse) || b.p.dot(b.home) > Math.cos(0.016) || b.t <= 0) {
        b.done = false;
        b.st = 'in';
        b.t = rnd(3, 12);
      }
      return;
    }
    if (b.st === 'fouille') {
      if (Math.random() < dt * 3) lancerGerbe(0, b.p, ['#6b4a30', '#8a6442', '#5a3d26'], 2, 0.3, 0.9, 0.6, 0.04, 3);
      if (b.t <= 0) {
        if (b.w) {
          b.w.x = 1;
          b.w = null;
        }
        cercleDeLaVie.humusCe(b.p, 0.14);
        if (Math.random() < 0.25) {
          const q = Sphere.autourDe(b.p, 0.02, Planete.convientAuxFleurs, 6);
          if (q && cercleDeVie.P.length < cercleDeLaVie.piss) cercleDeVie.pissenlit(q);
        }
        b.nf = (b.nf || 0) + 1;
        b.st = 'va';
        b.tg = null;
        for (const v of betesDesPays.voles) if (v.st === 'out' && v.p.dot(b.p) > Math.cos(0.05)) v.st = 'flee';
      }
      return;
    }
    if (!b.tg) {
      const w = Sphere.plusProcheParmi(
          cercleDeVie.W.filter(w => !w.by && w.k > 0.4),
          b.p,
          0.2
        ),
        r = !w && cercleDeVie.R.find(r => r.b > 0.3 && r.mu > 0.8 && Sphere.distance(r.p, b.p) < 0.35);
      b.w = w || null;
      b.ro = r || null;
      b.tg = w
        ? w.p.clone()
        : r
          ? Sphere.autourDe(r.p, 0.045, Planete.convientAuxCerfs, 12)
          : Sphere.autourDe(
              b.p.dot(b.home) > Math.cos(0.35) ? b.p : b.home,
              0.1,
              q => Planete.convientAuxCerfs(q) && !Planete.estMouille(q, 0.012),
              20
            );
      b.tt = 0;
      if (!b.tg) {
        b.tg = b.home.clone();
      }
    }
    b.tt += dt;
    if (Animal.marcherVers(b, b.tg, 0.0085, dt, Planete.convientALaCourse) || b.done || b.tt > 25) {
      b.done = false;
      const lib = Planete.convientAuxFleurs(b.p);
      b.tg = null;
      if (b.ro || !lib) {
        b.t = 6;
        b.st = 'pause';
        b.ro = null;
      } else {
        b.st = 'fouille';
        b.t = rnd(3.5, 6);
        contemplation.evenement('fouille', b.p);
        Carnet.remarquer('fouille', b.p);
      }
    } else if (b.st === 'pause') {
      b.st = 'va';
    }
  }

  nourrit(m) {
    const n = this.N.find(n => n.m === m && n.tr === m.tr);
    if (!n || n.st !== 'petits') return;
    n.fed = (n.fed || 0) + 1;
    n.bq = 2.5;
    m.t = Math.min(m.t, rnd(3, 5));
    Animal.orienter(m, n.p, 1);
    Sons.bruit('pepie', n.p);
    if (n.cou && n.t > 25) {
      contemplation.evenement('geant', n.p);
      Carnet.remarquer('geant', n.p);
    }
  }

  vivreNids(dt) {
    if (ecosysteme.si === 0 && ecosysteme.f > 0.04 && ecosysteme.f < 0.4 && this.ny !== ecosysteme.year) {
      this.ny = ecosysteme.year;
      const L = cercleDeVie.M.slice().sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc));
      for (const m of L.slice(0, 2)) {
        const t =
          m.tr && !m.tr.dead && m.tr.amt >= 1.2 && !m.tr.sap
            ? m.tr
            : Sphere.plusProche(arbres, m.p, 0.5, t => t.amt >= 1.2 && !t.dead && !t.sap);
        if (!t || this.N.some(n => n.tr === t)) continue;
        const p = Sphere.decaler(t.p, 0.017 * t.s, rnd(0, TAU), new V3());
        this.N.push({ m, tr: t, p, h: Sphere.capAuHasard(p), st: 'oeufs', t: 0, n: 4, cou: 0, bq: 0 });
      }
    }
    for (const n of this.N) {
      n.t += dt * (n.st === 'petits' && Horloge.faitNuit(n.p) ? 0.25 : 1);
      if (n.st === 'petits' && ['sol', 'baies'].includes(n.m.st) && n.m.t > 7) n.m.t = 7;
      n.bq = Math.max(0, n.bq - dt);
      if (n.tr.dead || n.tr.amt < 1) n.x = 1;
      if (n.st === 'oeufs' && n.t > 55) {
        n.st = 'petits';
        n.t = 0;
        if (n.cou) n.n = 1;
        Sons.bruit('pepie', n.p);
      } else if (n.st === 'petits' && n.t > 105) {
        n.x = 1;
        lancerGerbe(0, n.p, ['#c9b48a', '#efe6d2'], 6, 0.5, 1.2, 1.2, 0.035, 0);
        if (n.cou) {
          this.st.coucou++;
          if (this.K && this.K.st === 'loin') {
            this.K.st = 'arbre';
            this.K.tr = n.tr;
            this.K.p.copy(n.p);
            this.K.y = this.cimeDe(n.tr);
            this.K.t = 4;
          }
        } else if (cercleDeVie.M.length < cercleDeLaVie.merle + 2)
          cercleDeVie.M.push(
            new Merle({
              p: n.tr.p.clone(),
              h: Sphere.capAuHasard(n.tr.p),
              tr: n.tr,
              st: 'arbre',
              t: rnd(1, 4),
              y: 0,
              id: cercleDeVie.M.length,
              fe: cercleDeVie.M.length % 2,
              ph: rnd(0, 9)
            })
          );
        else {
          const v = cercleDeVie.M.findIndex(o => o !== n.m && !o.w && o.p.dot(contemplation.vc) < 0.6);
          if (v >= 0)
            cercleDeVie.M[v] = new Merle({
              p: n.tr.p.clone(),
              h: Sphere.capAuHasard(n.tr.p),
              tr: n.tr,
              st: 'arbre',
              t: rnd(1, 4),
              y: 0,
              id: v,
              fe: v % 2,
              ph: rnd(0, 9)
            });
        }
      }
    }
    if (this.N.some(n => n.x)) this.N = this.N.filter(n => !n.x);
    const k = this.K;
    if (!k) return;
    const la = ecosysteme.si === 0 || (ecosysteme.si === 1 && ecosysteme.f < 0.55);
    k.ch = Math.max(0, (k.ch || 0) - dt);
    if (k.st === 'loin') {
      if (la && ecosysteme.f < 0.5 && ecosysteme.si === 0) {
        const t = this.arbrePourSePercher(k, contemplation.vc, 0.5);
        if (t) {
          k.p.copy(Sphere.decaler(t.p, 0.4, rnd(0, TAU), _ia));
          k.y = Planete.rayonDuSol(k.p) + 2.5;
          k.tr = t;
          this.sEnvolerVers(k, t.p, this.cimeDe(t), 'arbre');
        }
      }
      return;
    }
    if (k.battreEnVol(dt)) return;
    k.t -= dt;
    const nt = Horloge.faitNuit(k.p);
    if (k.st === 'nid') {
      const n = k.nid;
      if (!n || n.x || n.st !== 'oeufs') {
        k.st = 'arbre';
        k.t = 0;
        return;
      }
      const m = n.m;
      if (m.st === 'arbre' && m.tr === n.tr) {
        k.st = 'arbre';
        k.t = 0;
        k.tr = null;
        k.cd = 9;
        contemplation.evenement('chassecoucou', n.p);
        return;
      }
      if ((k.po = (k.po || 0) + dt) > 3) {
        k.po = 0;
        n.cou = 1;
        n.n = 4;
        k.fait = ecosysteme.year;
        k.st = 'arbre';
        k.t = 0;
        k.tr = null;
        contemplation.evenement('ruse', n.p);
        Carnet.remarquer('ruse', n.p);
      }
      return;
    }
    k.cd = Math.max(0, (k.cd || 0) - 0);
    if (!k.tr || k.tr.dead || k.tr.amt < 1 || (k.t <= 0 && !nt)) {
      k.cd = Math.max(0, k.cd - 1);
      if (!la) {
        k.st = 'loin';
        return;
      }
      const n =
        k.fait !== ecosysteme.year &&
        this.N.find(n => n.st === 'oeufs' && !n.cou && n.t > 6 && (Math.random() < 0.35 || !(n.m.st === 'arbre' && n.m.tr === n.tr)));
      if (n) {
        k.nid = n;
        k.po = 0;
        k.tr = n.tr;
        this.sEnvolerVers(k, n.p, Planete.rayonDuSol(n.tr.p) + Dessin.cime(n.tr) + 0.03, 'nid');
        return;
      }
      const o = k.fait !== ecosysteme.year && this.N.find(n => n.st === 'oeufs' && !n.cou),
        t = this.arbrePourSePercher(k, o ? o.tr.p : k.p.dot(contemplation.vc) > 0.75 ? k.p : contemplation.vc, o ? 0.2 : 0.45);
      if (t) {
        k.tr = t;
        this.sEnvolerVers(k, t.p, this.cimeDe(t), 'arbre');
        if (o) k.court = 1;
      }
      return;
    }
    if (k.court) {
      k.court = 0;
      k.t = rnd(3, 6);
    }
    k.y = this.cimeDe(k.tr);
    if (!nt && (k.sT = (k.sT ?? 3) - dt) <= 0) {
      k.sT = rnd(9, 16);
      k.ch = 3.2;
      Sons.bruit('coucou', k.p);
      contemplation.evenement('coucou', k.p);
    }
  }

  /* --- la plage : tortues et crabes --- */
  choisirLaPlage(near) {
    for (let k = 0; k < 500; k++) {
      const q = k < 160 && near ? Sphere.decaler(near, rnd(0.05, 0.9), rnd(0, TAU), new V3()) : Sphere.lieuAuHasard();
      const h = Planete.altitude(q);
      if (
        h < 0.006 ||
        h > 0.02 ||
        Math.abs(q.y) > 0.72 ||
        Planete.estMouille(q, 0.03) ||
        this.P.some(o => o.p.dot(q) > Math.cos(0.35)) ||
        castors.some(b => b.p.dot(q) > Math.cos(0.1))
      )
        continue;
      let b = -1,
        bs = 0;
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          u = Planete.altitude(Sphere.decaler(q, 0.035, a, _ia)),
          v = Planete.altitude(Sphere.decaler(q, 0.075, a, _ia)),
          w = Planete.altitude(Sphere.decaler(q, 0.13, a, _ia));
        if (u < 0.004 && v < -0.02 && w < -0.03 && u + v < bs) {
          bs = u + v;
          b = a;
        }
      }
      if (b >= 0) return { p: q.clone(), mer: Sphere.decaler(q, 0.11, b, new V3()), an: -1 };
    }
    return null;
  }

  vivreCrabes(dt) {
    const hiv = ecosysteme.si === 3,
      C = this.C,
      peur = betes.toutesLesBetes().concat(
        betes.foxes,
        this.T.filter(t => t.st !== 'mer')
      );
    for (const c of C) {
      c.t -= dt;
      c.moving = 0;
      const nt = c.p.dot(directionDuSoleil) < -0.25 && !this.H.length;
      if (c.st === 'trou') {
        c.p.copy(c.tr);
        if (c.t <= 0 && !hiv && !nt && Planete.altitude(c.tr) > 0) {
          c.st = 'marche';
          c.t = rnd(1, 3);
          c.d = null;
        }
        continue;
      }
      if (c.st !== 'fuite' && (hiv || nt || Sphere.plusProcheParmi(peur, c.p, 0.035))) {
        c.st = 'fuite';
        c.t = 8;
        c.hal = 0;
      }
      const pas = (d, sp) => {
          c.d = c.d || Sphere.capAuHasard(c.p);
          c.d.lerp(d, Math.min(1, dt * 9));
          c.d.addScaledVector(c.p, -c.p.dot(c.d)).normalize();
          _ib
            .copy(c.p)
            .addScaledVector(c.d, sp * dt)
            .normalize();
          if (Planete.altitude(_ib) > -0.004) {
            c.p.copy(_ib);
            c.moving = 1;
            return true;
          }
          return false;
        },
        vers = (p, sp) => {
          _ia.copy(p).addScaledVector(c.p, -p.dot(c.p));
          return _ia.lengthSq() < 1e-10 || pas(_ia.normalize(), sp);
        };
      if (c.st !== 'fuite')
        for (const o of C)
          if (o !== c && o.st !== 'trou' && o.p.dot(c.p) > Math.cos(0.0125)) {
            _ia.copy(c.p).sub(o.p);
            if (_ia.lengthSq() < 1e-12) _ia.copy(Sphere.capAuHasard(c.p));
            _ib
              .copy(c.p)
              .addScaledVector(_ia.normalize(), dt * 0.012)
              .normalize();
            if (okSable(_ib)) c.p.copy(_ib);
          }
      if (c.st === 'fuite') {
        if (Sphere.distance(c.p, c.tr) < 0.002 || c.t <= 0) {
          c.st = 'trou';
          c.t = rnd(4, 14);
        } else vers(c.tr, 0.034);
        continue;
      }
      if (c.st === 'butin') {
        vers(c.tr, 0.012);
        if (Sphere.distance(c.p, c.tr) < 0.003 || c.t <= 0) {
          c.st = 'trou';
          c.t = rnd(25, 40);
        }
        continue;
      }
      const x =
        this.H.length &&
        Sphere.plusProche(
          this.H,
          c.p,
          0.03,
          x => x.st === 'court' && !(x.mo > 0) && !C.some(o => o !== c && o.vis === x && o.st === 'marche')
        );
      c.vis = x || null;
      if (x && !(c.hal > 0)) {
        vers(x.p, 0.0075);
        if (Sphere.distance(c.p, x.p) < 0.0045) {
          if (Math.random() < 0.3) {
            x.st = 'pris';
            x.by = c;
            c.st = 'butin';
            c.t = 14;
            this.st.pris++;
          } else {
            c.hal = rnd(8, 16);
            Animal.faireTourner(x, rnd(-1, 1));
          }
        }
        continue;
      }
      c.hal = Math.max(0, (c.hal || 0) - dt);
      if (c.st === 'signe') {
        let s = 0,
          n = 0;
        for (const o of C)
          if (o !== c && o.st === 'signe' && o.b === c.b) {
            s += Math.sin((o.w - c.w) * TAU);
            n++;
          }
        c.w += dt * (0.42 * c.f + (n ? (0.22 * s) / n : 0));
        if (c.t <= 0) {
          c.st = 'marche';
          c.t = rnd(3, 8);
        }
        continue;
      }
      if (!c.tg || c.t <= 0) {
        if (Math.random() < 0.55 && Sphere.distance(c.p, c.tr) < 0.03) {
          c.st = 'signe';
          c.t = rnd(12, 26);
          c.w = Math.random();
          continue;
        }
        c.tg = Sphere.autourDe(c.tr, 0.024, okSable, 8) || c.tr;
        c.t = rnd(3, 7);
      }
      if (!vers(c.tg, 0.0095) || Sphere.distance(c.p, c.tg) < 0.0025) {
        c.tg = null;
        c.t = Math.min(c.t, rnd(0.3, 1));
        if (Math.random() < 0.5) {
          c.st = 'pince';
          c.st = 'marche';
        }
      }
    }
    if ((this.sy = (this.sy || 0) - dt) <= 0) {
      this.sy = 1;
      for (const b of this.P) {
        const S = C.filter(c => c.b === b && c.st === 'signe');
        if (S.length < 4) continue;
        const x = S.reduce((s, c) => s + Math.cos(c.w * TAU), 0),
          y = S.reduce((s, c) => s + Math.sin(c.w * TAU), 0);
        b.r = Math.hypot(x, y) / S.length;
        if (b.r > 0.88 && !(b.sc > T)) {
          b.sc = T + 45;
          contemplation.evenement('salut', b.p);
          Carnet.remarquer('salut', b.p);
        }
      }
    }
  }

  /* --- pucerons, fourmis et coccinelles, sur les ronces --- */
  vivrePucerons(dt) {
    for (const r of cercleDeVie.R) {
      if (r.k < 0.5) {
        r.pu = 0;
        continue;
      }
      const ok = ecosysteme.si < 2 || (ecosysteme.si === 2 && ecosysteme.f < 0.4);
      r.pu = clamp((r.pu ?? Math.random() * 0.6) + (ok ? 0.012 : -0.05) * dt * (r.ga > 0.5 ? 1.6 : 1), 0, 1);
      r.gT = (r.gT || 0) - dt;
      if (r.gT <= 0) {
        r.gT = 6;
        r.nid = Sphere.plusProche(vieDesFourmis.nests, r.p, 0.55, () => true);
      }
      const g = r.nid && r.pu > 0.25 && !Horloge.faitNuit(r.p) ? 1 : 0;
      r.ga = (r.ga || 0) + (g - (r.ga || 0)) * Math.min(1, dt * 0.12);
    }
    const hiv = ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.75);
    for (const x of this.X) {
      x.t -= dt;
      if (x.st === 'vole') {
        x.k = Math.min(1, x.k + dt / x.dur);
        x.p.copy(x.f).lerp(x.to, x.k).normalize();
        x.y = lerp(x.y0, x.y1, x.k) + 0.35 * Math.sin(Math.PI * x.k);
        if (x.k >= 1) {
          x.st = x.nx;
          x.t = rnd(12, 28);
        }
        continue;
      }
      const va = (to, y, nx) => {
        x.f = x.p.clone();
        x.to = to.clone();
        x.y0 = x.y;
        x.y1 = y;
        x.k = 0;
        x.nx = nx;
        x.st = 'vole';
        x.dur = 1 + Sphere.distance(x.p, to) / 0.1;
      };
      if (hiv) {
        if (x.st !== 'hiver') {
          const l = cercleDeVie.L.find(l => l.on),
            t = l ? l.q[1] : this.hb || (this.hb = (Sphere.plusProche(arbres, x.p, 1, t => t.amt >= 2 && !t.dead) || x).p.clone());
          this.hv = l ? null : 1;
          va(
            Sphere.decaler(t, l ? 0.003 : 0.0085, x.id * 1.05, _ia),
            Planete.rayonDuSol(t) + (l ? 0.13 : 0.1 + 0.03 * (x.id % 3)),
            'hiver'
          );
          x.r = null;
        }
        continue;
      }
      if (x.st === 'hiver') {
        x.st = 'ronce';
        x.t = rnd(0, 20);
        x.r = null;
      }
      const r = x.r;
      if (!r || r.x || !cercleDeVie.R.includes(r) || r.pu < 0.06 || x.t <= 0) {
        const n = cercleDeVie.R.filter(o => o !== r && o.k > 0.6 && o.pu > 0.15 && Sphere.distance(o.p, x.p) < 1.4).sort(
          (a, b) => Sphere.distance(a.p, x.p) - Sphere.distance(b.p, x.p)
        )[Math.random() < 0.7 ? 0 : 1];
        if (n) {
          x.r = n;
          x.a = rnd(0, TAU);
          x.e = 0.7;
          va(n.p, Planete.rayonDuSol(n.p) + 0.2, 'ronce');
        } else x.t = 9;
        continue;
      }
      x.a += dt * 0.35 * Math.sin(T * 0.3 + x.id * 2);
      x.e = 0.62 + 0.35 * Math.sin(T * 0.17 + x.id);
      if (r.ga > 0.55) {
        x.gu = (x.gu || 0) + dt;
        if (x.gu > 4) {
          x.gu = 0;
          x.t = 0;
          r.fur = 2;
          if (!(r.gc > T)) {
            r.gc = T + 30;
            contemplation.evenement('garde', r.p);
            Carnet.remarquer('garde', r.p);
          }
        }
      } else {
        x.gu = 0;
        r.pu = Math.max(0, r.pu - dt * 0.022);
        if (Math.random() < dt * 0.02) contemplation.evenement('coccinelle', r.p);
      }
    }
    for (const r of cercleDeVie.R) if (r.fur > 0) r.fur -= dt;
  }

  modeleAile(s) {
    return Forme.enNombre(Forme.assembler([[Forme.boite(0.08, 0.006, 0.04), '#76828f', Forme.placeSimple(s * 0.04, 0, -0.004)]]), 1);
  }

  /* --- balade, étiquettes, carnet --- */
  signaler(L) {
    if (!this.on || relief.play) return;
    const y = this.L;
    if (y) L.push({ k: 'lynx', p: y.p, d: 13.6, w: { bond: 14, rampe: 9, affut1: 10, fuite: 8, mange: 5, rode: 3 }[y.st] || 1 });
    const j = this.J.find(j => j.cr > 0) || this.J.find(j => j.st === 'sol');
    if (j) L.push({ k: 'geai', p: j.p, d: 13, w: j.cr > 0 ? 7 : 4 });
    const M2 = this.M;
    if (M2 && M2.S.some(m => m.st !== 'in'))
      L.push({ k: 'marmotte', p: M2.c, d: 14, w: M2.al > 0 ? 9 : M2.S.some(m => m.st === 'boxe') ? 7 : 4 });
    const b = this.B;
    if (b && b.st !== 'in') L.push({ k: 'blaireau', p: b.p, d: 13, w: b.st === 'seuil' ? 7 : 3.5 });
    const n = this.N.find(n => n.cou || n.bq > 0) || this.N[0];
    if (n) L.push({ k: 'nid', p: n.p, d: 12.8, w: n.cou ? 8 : 4 });
    if (this.H.length) L.push({ k: 'tortue', p: this.H[0].p, d: 12.6, w: 16 });
    else {
      const t = this.T.find(t => t.st !== 'mer');
      if (t) L.push({ k: 'tortue', p: t.p, d: 13, w: 12 });
    }
    for (const p of this.P) if (this.C.filter(c => c.b === p && c.st === 'signe').length > 2) L.push({ k: 'crabe', p: p.p, d: 12.4, w: 4 });
    const r = cercleDeVie.R.find(r => r.fur > 0);
    if (r) L.push({ k: 'coccinelle', p: r.p, d: 11.8, w: 5 });
  }

  raconter(L) {
    if (relief.play) return;
    const y = this.L;
    if (y)
      L.push({
        k: 'lynx',
        p: y.p,
        t:
          y.vexe > 0
            ? 'Repéré ! Le lynx fait comme si de rien n’était'
            : {
                dort: 'Le lynx dort, une oreille ouverte',
                rode: 'Un lynx passe sans un bruit',
                rampe: 'Le lynx rampe, ventre contre terre',
                bond: 'Le lynx bondit !',
                mange: 'Le lynx mange, seul',
                toilette: 'Le lynx fait sa toilette',
                affut0: 'Le lynx attend, immobile',
                affut1: 'Le lynx regarde le faon. La biche regarde le lynx',
                fuite: 'Le lynx préfère s’en aller'
              }[y.st]
      });
    for (const j of this.J)
      L.push({
        k: 'geai',
        p: j.p,
        t:
          j.cr > 0
            ? 'Le geai donne l’alarme : toute la forêt écoute'
            : j.st === 'sol'
              ? j.port
                ? 'Un geai cache un gland pour l’hiver'
                : 'Un geai cherche un gland… où était-ce, déjà ?'
              : 'Un geai surveille la forêt'
      });
    const M2 = this.M;
    if (M2) {
      for (const m of M2.S)
        if (m.st !== 'in')
          L.push({
            k: 'marmotte',
            p: m.p,
            t:
              m.cri > 0
                ? M2.air
                  ? 'Un sifflement : danger dans le ciel !'
                  : 'Plusieurs sifflements : danger au sol !'
                : m.st === 'garde'
                  ? 'Une marmotte monte la garde'
                  : m.st === 'boxe'
                    ? 'Deux marmottes se poussent des pattes'
                    : m.st === 'fuite'
                      ? 'Vite, au terrier'
                      : m.sc < 0.8
                        ? 'Un marmotton découvre l’alpage'
                        : 'Une marmotte broute'
          });
      for (const t of M2.T)
        L.push({
          k: 'marmotte',
          p: t.p,
          t: ecosysteme.si === 3 ? 'Sous la neige, toutes les marmottes dorment' : 'Un terrier de marmottes'
        });
    }
    for (const x of ruisseauxVivants.X) if (x.sif > 0) L.push({ k: 'ibex', p: x.p, t: 'Le bouquetin a compris le sifflet des marmottes' });
    const b = this.B;
    if (b) {
      if (b.st !== 'in')
        L.push({
          k: 'blaireau',
          p: b.p,
          t:
            b.st === 'fouille'
              ? 'Un blaireau laboure la terre du bout du nez'
              : b.st === 'seuil'
                ? b.fx
                  ? 'Le blaireau salue son locataire, le renard'
                  : 'Le blaireau hume la nuit'
                : b.st === 'rentre'
                  ? 'Le blaireau rentre avant le jour'
                  : 'Un blaireau trottine dans le noir'
        });
      L.push({
        k: 'blaireau',
        p: b.home,
        t: b.st === 'in' ? 'Le blaireau dort là-dessous. Le renard n’est pas loin' : 'Un terrier, deux locataires'
      });
    }
    const K = this.K;
    if (K && K.st !== 'loin')
      L.push({
        k: 'coucou',
        p: K.p,
        t:
          K.st === 'nid'
            ? 'Le coucou se penche sur un nid qui n’est pas le sien'
            : K.ch > 0
              ? 'Coucou… coucou…'
              : 'Le coucou observe les nids'
      });
    for (const n of this.N)
      L.push({
        k: 'nid',
        p: n.p,
        t:
          n.st === 'oeufs'
            ? n.cou
              ? 'Un des œufs est un peu plus gros que les autres'
              : 'Quatre œufs bleus, un nid de merle'
            : n.cou
              ? 'Le merle nourrit un petit coucou plus grand que lui'
              : 'Quatre becs grands ouverts'
      });
    for (const t of this.T)
      L.push({
        k: 'tortue',
        p: t.p,
        t: {
          mer: 'Une tortue marine nage sans se presser',
          monte: 'La tortue remonte la plage où elle est née',
          pond: 'Elle creuse, et confie ses œufs au sable',
          retour: 'La tortue retourne à la mer'
        }[t.st]
      });
    for (const o of this.O) L.push({ k: 'tortue', p: o.p, t: 'Des œufs de tortue dorment sous le sable' });
    for (const x of this.H)
      L.push({
        k: 'tortue',
        p: x.p,
        t:
          x.st === 'nage'
            ? 'Il a réussi : le voilà en mer'
            : x.st === 'pris'
              ? 'Celui-ci n’atteindra pas la mer'
              : 'Une petite tortue court vers l’horizon'
      });
    for (const c of this.C)
      if (c.st !== 'trou')
        L.push({
          k: 'crabe',
          p: c.p,
          t:
            c.st === 'signe'
              ? 'Un crabe salue de sa grande pince'
              : c.st === 'fuite'
                ? 'Le crabe file dans son trou'
                : c.st === 'butin'
                  ? 'Le crabe emporte son repas'
                  : 'Un crabe marche de côté'
        });
    for (const x of this.X)
      L.push({
        k: 'coccinelle',
        p: x.p,
        t:
          x.st === 'hiver'
            ? 'Les coccinelles passent l’hiver serrées les unes contre les autres'
            : x.st === 'vole'
              ? 'Une coccinelle s’envole'
              : x.r && x.r.ga > 0.5
                ? 'Les fourmis chassent la coccinelle'
                : 'Une coccinelle croque les pucerons'
      });
    for (const r of cercleDeVie.R)
      if (r.pu > 0.3 && r.k > 0.5)
        L.push({
          k: 'puceron',
          p: r.p,
          t: r.ga > 0.5 ? 'Des fourmis gardent leur troupeau de pucerons' : 'Des pucerons boivent la sève de la ronce'
        });
    for (const t of arbres) if (t.geai && !t.dead) L.push({ k: 'chene', p: t.p, t: 'Cet arbre est né d’un gland oublié par un geai' });
  }

  contexte(C, vc) {
    if (!this.on) return;
    const n = (L, a) => L.some(x => x.p.dot(vc) > Math.cos(a));
    Object.assign(C, {
      geai: n(this.J, 0.25),
      lynx: !!this.L && n([this.L], 0.22),
      marmotte:
        !!this.M &&
        n(
          this.M.S.filter(m => m.st !== 'in'),
          0.22
        ),
      blaireau: !!this.B && this.B.st !== 'in' && n([this.B], 0.2),
      coucou: !!this.K && this.K.st !== 'loin' && n([this.K], 0.25),
      tortue: n(this.T, 0.22) || n(this.H, 0.2),
      crabe: n(
        this.C.filter(c => c.st !== 'trou'),
        0.18
      ),
      coccinelle: n(this.X, 0.18),
      puceron: n(
        cercleDeVie.R.filter(r => r.pu > 0.3),
        0.18
      )
    });
  }
}
var alliances = new Alliances();
