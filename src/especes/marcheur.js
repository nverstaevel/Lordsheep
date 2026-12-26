class Marcheur extends Animal {
  poserDromadaire(now, rdt) {
    const rest = this.st === 'rest',
      mv = this.moving;
    this.kn = (this.kn || 0) + ((rest ? 1 : 0) - (this.kn || 0)) * Math.min(1, rdt * 0.9);
    const k = this.kn;
    if (mv && this.rg) this.lp = this.rg.ph;
    const sw = mv ? Math.sin(this.lp) : 0,
      ph = this.lp || 0;
    /* l'amble : les deux pattes d'un même côté avancent ensemble ; le corps roule d'un côté à l'autre */
    const gz = this.st === 'graze',
      S = this.sc * TAILLES.camel,
      rr = gestes.etape(
        this,
        rdt,
        0.42 * S,
        {
          h: gz ? 1.22 + 0.04 * Math.sin(now * 5 + this.ph) : rest ? 0.12 + 0.06 * Math.sin(now * 0.5 + this.ph) : 0.04 * Math.sin(ph * 2),
          y: mv ? 0 : Dessin.regardVague(now, this.ph, 0.8)
        },
        3
      );
    this.rgi = rr;
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.head),
      Planete.rayonDuSol(this.vp) - k * 0.3 * S + (mv ? Math.abs(Math.cos(ph)) * 0.012 : 0),
      S,
      (gz ? 0.05 : 0) * (1 - k) + k * (0.06 + 0.02 * Math.sin(now * 0.9 + this.ph)),
      mv ? Math.sin(ph) * 0.06 : k * 0.05,
      0,
      1 + (rest ? 0.015 * Math.sin(now * 1.2 + this.ph) : 0)
    );
    return [k, sw];
  }

  croiserLesBois(j, dt) {
    const D = j.D,
      me = this === D.a ? 0 : 1,
      o = me ? D.a : D.b;
    if (D.st === 'go') {
      this.st = 'walk';
      if (Animal.marcherVers(this, D.sp[me], 0.009, dt, Planete.convientALaMarche) || this.done || (D.go += dt) > 50) {
        this.done = false;
        this.rdy = 1;
        this.p.copy(D.sp[me]);
      }
      if (this.rdy) {
        this.moving = 0;
        Animal.orienter(this, o.p, Math.min(1, dt * 3));
      }
      return true;
    }
    this.st = 'duel';
    this.moving = 0;
    this.rdy = 0;
    if (D.st === 'face') {
      this.lw += (0.12 - this.lw) * Math.min(1, dt * 2);
      Animal.orienter(this, D.m, Math.min(1, dt * 4));
      return true;
    }
    const gap = D.gap || 0.03;
    this.p.copy(Sphere.decaler(D.m, Math.max(0.004, gap + (me ? -1 : 1) * (D.sh || 0)), D.ang + me * Math.PI, _v5b));
    Animal.orienter(this, D.m, 1);
    this.lw += (0.42 - this.lw) * Math.min(1, dt * 5);
    return true;
  }

  /* la biche fait face */
  defendreSonFaon(dt) {
    const L = alliances.L,
      d = this.def;
    if (!L || (d.t += dt) > 13 || this.adieu > 0 || this.al > 0) {
      this.def = null;
      return false;
    }
    this.st = 'walk';
    this.z3 = null;
    if (L.st === 'fuite') {
      this.moving = 0;
      Animal.orienter(this, L.p, Math.min(1, dt * 5));
      if ((d.w = (d.w || 0) + dt) > 3) this.def = null;
      return true;
    }
    this.run = 0.3;
    Animal.marcherVers(this, L.p, 0.042, dt, this.ok || Planete.convientALaCourse);
    if (this.done) {
      this.done = false;
      d.t += 0.3;
    }
    if (Sphere.distance(this.p, L.p) < 0.042) {
      L.st = 'fuite';
      L.t = 7;
      L.tg = betes.fuirLoinDe(L, this, 0.2);
      this.run = 0;
      contemplation.evenement('mere', this.p);
      Carnet.remarquer('mere', this.p);
    }
    return true;
  }

  trembler(now) {
    return this.nais === undefined ? 0 : (1 - pfPli(this.nais)) * 0.085 * Math.sin(now * 23 + this.ph) * clamp((24 - this.nais) / 8, 0, 1);
  }

  apprendreAMarcher(dt) {
    if (this.pfg) {
      const f = this.pfg;
      if (
        f.nais === undefined ||
        f.nais > 17 ||
        f.dead ||
        this.run > 0 ||
        this.al > 0 ||
        this.adieu ||
        !contemplation.walkers.includes(f)
      ) {
        this.pfg = null;
        return false;
      }
      const d = Sphere.distance(this.p, f.p);
      if (d > 0.054) {
        this.st = 'walk';
        Animal.marcherVers(this, f.p, 0.012, dt, this.ok);
      } else {
        this.moving = 0;
        this.st = 'veille';
        pfTour(this, f.p, dt);
      }
      return true;
    }
    if (!this.fa || !this.mom) return false;
    const m = this.mom;
    if (m.dead || !contemplation.walkers.includes(m)) {
      this.mom = null;
      this.nais = undefined;
      return false;
    }
    if (this.nais !== undefined) {
      const t0 = this.nais;
      this.nais += dt;
      if (this.run > 0 || this.al > 0) {
        this.nais = undefined;
        return false;
      }
      if (!m.pfg && this.nais < 15) m.pfg = this;
      for (const t of [5.1, 9.3])
        if (t0 < t && this.nais >= t) {
          pfPoudre(this.p);
          petitesFamilles.noter('faontombe', this.p);
        }
      if (t0 < 14 && this.nais >= 14) {
        lancerGerbe(0, this.p, ['#ffe9a0', '#ffd0e0', '#ffffff'], 7, 0.4, 1.2, 1.1, 0.035, -0.2);
        petitesFamilles.noter('faondebout', this.p);
      }
      this.moving = 0;
      this.st = 'veille';
      if (this.nais > 16 && Sphere.distance(this.p, m.p) > 0.05) {
        this.st = 'walk';
        Animal.marcherVers(this, m.p, 0.006, dt, this.ok);
      }
      if (this.nais > 24) {
        this.nais = undefined;
        this.cT = rnd(8, 16);
      }
      return true;
    }
    if (Horloge.faitNuit(this.p) || this.run > 0 || this.al > 0 || m.run > 0 || m.st === 'rest' || m.duel) {
      this.cap = 0;
      return false;
    }
    /* des cabrioles autour de la mère */
    this.cT = (this.cT ?? rnd(8, 20)) - dt;
    const d = Sphere.distance(this.p, m.p);
    if (this.cap > 0) {
      this.cap -= dt;
      this.ca = (this.ca || 0) + dt * 1.15 * (this.cs || 1);
      _va.crossVectors(m.p, m.head);
      _vb
        .copy(m.p)
        .addScaledVector(m.head, 0.055 * Math.cos(this.ca))
        .addScaledVector(_va, 0.055 * Math.sin(this.ca))
        .normalize();
      this.st = 'walk';
      if (!this.ok(_vb) && this.cap > 0 && (this.cr = (this.cr || 0) + 1) < 12) {
        this.cs = -(this.cs || 1);
        this.ca += 0.5 * this.cs;
        this.moving = 0;
        return true;
      }
      if (!this.ok(_vb) || this.cap <= 0) {
        this.cap = 0;
        this.cT = rnd(16, 34);
        this.st = 'graze';
        this.t = 3;
        return true;
      }
      Animal.marcherVers(this, _pfT.copy(_vb), 0.05, dt, this.ok);
      return true;
    }
    if (d > 0.11) {
      this.st = 'walk';
      Animal.marcherVers(this, m.p, 0.017, dt, this.ok);
      return true;
    }
    if (this.cT <= 0 && d < 0.1 && !m.moving) {
      this.cap = rnd(5, 8);
      this.cr = 0;
      this.cs = Math.random() < 0.5 ? 1 : -1;
      _va.crossVectors(m.p, m.head);
      this.ca = Math.atan2(this.p.dot(_va), this.p.dot(m.head));
      petitesFamilles.noter('cabriole', this.p);
      return true;
    }
    return false;
  }

  seSerrer(dt) {
    if (!gnFroid() || this.def || this.adieu) return false;
    const G = this.hc.G;
    if (!G || !G.M || G.M.length < 3) return false;
    const j = Math.floor(clk() / DAY + 0.5 + Math.atan2(this.hc.z, this.hc.x) / TAU);
    if (G.gj !== j || !G.gc || G.M[0].p.dot(G.gc) < 0.87) {
      G.gj = j;
      const M0 = G.M.find(x => !x.fa && !x.adieu) || this;
      G.gc = Sphere.autourDe(M0.p, 0.05, q => Planete.convientAuxCerfs(q) && Planete.estLibrePourPousser(q), 30) || M0.p.clone();
      G.gh = Sphere.capAuHasard(G.gc);
      G.gv = 0;
    }
    const A = G.M.filter(x => !x.fa && !x.adieu && !x.def),
      i = A.indexOf(this);
    if (i < 0 && !this.fa) return false;
    const n = Math.max(3, A.length),
      r = i < 0 ? 0.004 : 0.026 + n * 0.0042,
      a = i < 0 ? 0 : (i * TAU) / n;
    if (Sphere.distance(this.p, G.gc) > 0.5) return false;
    Sphere.repere(G.gc);
    _na
      .copy(G.gc)
      .addScaledVector(_b1, Math.cos(a) * r)
      .addScaledVector(_b2, Math.sin(a) * r)
      .normalize();
    const d = Sphere.distance(this.p, _na);
    if (this.gnT === undefined || this.gnJ !== j) {
      this.gnT = 0;
      this.gnJ = j;
      this.gnP = 0;
    }
    if (!this.gnP && (this.gnT += dt) < 45 && d > 0.006) {
      this.st = 'walk';
      if (Animal.marcherVers(this, _na, 0.013, dt, q => Planete.altitude(q) > 0.012) || this.done) {
        this.done = false;
        if (this.gnT > 6) this.gnP = 1;
      }
      return true;
    }
    if (d < 0.012) {
      this.gnP = 2;
      _nb
        .copy(this.p)
        .sub(G.gc)
        .addScaledVector(this.p, -this.p.dot(_nb.copy(this.p).sub(G.gc)));
      if (_nb.lengthSq() > 1e-9)
        this.head
          .lerp(_nb.normalize(), Math.min(1, dt * 2))
          .addScaledVector(this.p, -this.p.dot(this.head))
          .normalize();
    } else this.gnP = this.gnP || 1;
    this.st = 'rest';
    this.moving = 0;
    if (!G.gv && A.filter(x => x.gnP === 2 && x.gnJ === j).length >= 3) {
      G.gv = 1;
      grandeNuitDHiver.noter('serres', G.gc);
    }
    return true;
  }

  ecouterLaQuestion(c, q, face) {
    const t = c.t;
    if (t < 0.5) {
      q.h = -0.2;
      return false;
    }
    if (!c.haut) face(c.lieu);
    q.h = c.haut ? -0.75 + 0.05 * Math.sin(t * 2) : -0.4;
    q.y = c.haut ? 0.5 * Math.sin(t * 1.5) : 0.12 * Math.sin(t * 2.2);
    if (this.rg) this.rg.a = Math.max(this.rg.a, 0.5);
    return t > 4.2;
  }

  mesurerLaBranche(c, dt, q, tourne) {
    const t = c.t;
    tourne(c.lieu);
    c.db = t > 0.6 && t < c.d - 1.4 && Math.sin(t * 0.8 + 0.4) > -0.55 ? 1 : 0;
    q.h = c.db ? -0.32 + 0.1 * Math.sin(t * 8) : -0.1;
    q.y = c.db ? 0.18 * Math.sin(t * 2.1) : 0;
    if (c.db && Math.random() < dt * 5) {
      _gx1.copy(this.p).addScaledVector(this.head, 0.02).normalize();
      lancerParticule(
        0,
        _gx2.copy(_gx1).multiplyScalar(Planete.rayonDuSol(_gx1) + 0.85),
        _gx1,
        rnd(-0.1, 0.1),
        -0.05,
        2.2,
        0.035,
        ecosysteme.si === 2 ? pick(['#e0a040', '#c8602c']) : pick(['#7fc24a', '#a4d86a']),
        0.25
      );
    }
    if (t > 3) regarderEnsemble.noterVu('dbbranche', this.p);
  }
}
