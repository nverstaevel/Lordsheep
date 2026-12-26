class Ours extends Animal {
  trouverDuMiel() {
    if (this.hive) return zaRaid(this);
    if (!enContemplation() || ecosysteme.si > 1 || Horloge.faitNuit(this.p) || contemplation.C.rain || Math.random() > 0.55 || !this.tree)
      return;
    this.honey = 1;
    for (let n = 0; n < 7; n++)
      betes.bees.push({
        a: this.p.clone(),
        q: Sphere.decaler(this.tree.p, rnd(0.002, 0.01), rnd(0, TAU), new V3()),
        h: Sphere.capAuHasard(this.p),
        ph: rnd(0, 9),
        w: rnd(2.4, 3.6) * (Math.random() < 0.5 ? 1 : -1),
        t: 0,
        life: rnd(11, 15),
        k: 0,
        hop: 99,
        angry: this
      });
    Sons.bruit('buzz', this.p);
    contemplation.evenement('honey', this.p);
    Carnet.remarquer('honey', this.p);
  }

  allerPecher(nx, p, sp, dt) {
    if (this.p.distanceTo(p) < 0.013) {
      this.wn = null;
      return true;
    }
    /* on garde l'étape en cours : au départ, la case praticable la plus proche, puis de case en case */
    if (this.wn !== nx || this.p.distanceTo(ruisseaux.vitesse(this.wv, _ec)) > 0.12) {
      let bu = -1,
        bd = 9;
      for (let v = 0; v < NU; v++)
        if (nx[v] >= 0) {
          const e = this.p.distanceTo(ruisseaux.vitesse(v, _eb));
          if (e < bd) {
            bd = e;
            bu = v;
          }
        }
      if (bu < 0) return true;
      this.wn = nx;
      this.wv = nx[bu];
    }
    while (nx[this.wv] !== this.wv && this.p.distanceTo(ruisseaux.vitesse(this.wv, _ec)) < 0.012) this.wv = nx[this.wv];
    if (nx[this.wv] === this.wv && this.p.distanceTo(ruisseaux.vitesse(this.wv, _ec)) < 0.03) _ec.copy(p);
    _ea.copy(_ec).addScaledVector(this.p, -this.p.dot(_ec));
    if (_ea.lengthSq() < 1e-12) return true;
    _ea.normalize();
    this.head
      .lerp(_ea, Math.min(1, dt * 3))
      .addScaledVector(this.p, -this.p.dot(this.head))
      .normalize();
    this.p.addScaledVector(_ea, sp * dt).normalize();
    this.moving = 1;
    return false;
  }

  attraperUnSaumon(x) {
    x.held = this;
    this.ea.f = x;
    this.eatT = 6;
    ruisseauxVivants.got++;
    ruisseauxVivants.gotN = (ruisseauxVivants.gotN || 0) + 1;
    filsDuMonde.ours(this);
    contemplation.evenement('oursaumon', this.p);
    Carnet.remarquer('oursaumon', this.p);
  }

  pecher(dt) {
    const S = ruisseauxVivants.spot;
    if (!S) return false;
    this.eac = (this.eac || 0) - dt;
    const bok = q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !Planete.estTropRaide(q);
    if (!this.ea) {
      if (this.eac > 0 || !['walk', 'sniff', 'stand'].includes(this.st) || this.hive || !eaMonte()) return false;
      this.ea = { t: 0 };
      this.st = 'toFall';
      this.tg = S.p.clone();
    }
    const E = this.ea;
    E.t += dt;
    if (this.st === 'toFall') {
      if (this.allerPecher(ruisseauxVivants.nx, S.p, 0.0135, dt) || (E.t > 70 && this.p.distanceTo(S.p) < 0.04)) {
        this.st = 'fish';
        E.t = 0;
        this.swipe = 0;
      } else if (E.t > 150) {
        this.st = 'retour';
        E.t = 0;
        this.eac = 60;
      }
      return true;
    }
    if (this.st === 'retour') {
      if (this.allerPecher(ruisseauxVivants.hx, this.hc, 0.009, dt) || E.t > 160) {
        this.ea = null;
        this.st = 'walk';
        this.tg = null;
      }
      return true;
    }
    this.moving = 0;
    this.swipe = Math.max(0, (this.swipe || 0) - dt);
    _ea.copy(ruisseauxVivants.foot.p).addScaledVector(this.p, -this.p.dot(ruisseauxVivants.foot.p));
    if (S.p.distanceTo(ruisseauxVivants.foot.p) < 0.008) _ea.copy(S.o.p).addScaledVector(this.p, -this.p.dot(S.o.p));
    if (_ea.lengthSq() > 1e-10)
      this.head
        .lerp(_ea.normalize(), Math.min(1, dt * 2))
        .addScaledVector(this.p, -this.p.dot(this.head))
        .normalize();
    if (E.f) {
      this.eatT -= dt;
      if (this.eatT <= 0) {
        grandAutomne.rester(this.p);
        E.f.dead = 1;
        E.f = null;
        E.k = (E.k || 0) + 1;
        const t = Sphere.plusProche(arbres, this.p, 0.3, t => !t.dead && t.amt >= 0.5) || null;
        if (t) {
          t.amt = Math.min(3, t.amt + 0.3);
          t.wet = Math.max(t.wet || 0, 60);
          lancerGerbe(0, t.p, ['#9be07a', '#ffe9a0'], 5, 0.3, 1.2, 1.2, 0.035, -0.2);
          contemplation.evenement('foretnourrie', t.p);
        } else {
          const f = relief.S.slice().sort((x, y) => x.p.distanceTo(this.p) - y.p.distanceTo(this.p))[0];
          if (f) {
            f.s = Math.min(1.45, f.s + 0.1);
            contemplation.evenement('foretnourrie', f.p);
          }
        }
      }
    }
    if (!E.f && (E.k >= 3 || (E.t > 12 && !eaMonte()) || E.t > 200)) {
      this.st = 'retour';
      E.t = 0;
      this.eac = 45;
    }
    return true;
  }

  raconterSaPeche() {
    return this.st === 'retour'
      ? 'L’ours rentre, le ventre plein'
      : this.ea.f
        ? 'L’ours savoure un saumon'
        : this.st === 'toFall'
          ? 'L’ours sait que les saumons remontent'
          : ruisseauxVivants.F
            ? 'L’ours attend au pied de la cascade'
            : 'L’ours guette les saumons';
  }

  copierSaMere(dt) {
    const m = this.mere;
    if (!m) return false;
    this.t -= dt;
    this.sc = Math.min(TAILLES.bear * 0.8, this.sc + TAILLES.bear * dt * 0.0014);
    this.chase = 0;
    const d = Sphere.distance(this.p, m.p),
      ok = q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q);
    if (this.an !== ecosysteme.year && ecosysteme.si === 0 && ecosysteme.f > 0.04) {
      if (this.p.dot(contemplation.vc) < 0.72) {
        this.fini = 1;
        return true;
      }
      if (m.st !== 'sleep' && !Horloge.faitNuit(this.p) && this.st !== 'roule') {
        this.im = null;
        this.swipe = this.eatT = 0;
        grandir.partir(this, m, 'bear');
        return true;
      }
    }
    if (this.st === 'roule') {
      this.moving = 0;
      if ((this.ro += dt / 1.5) >= 1) {
        this.st = 'walk';
        this.im = null;
        this.t = rnd(1.5, 3);
      }
      return true;
    }
    const va = (p, v, r) => {
      if (Sphere.distance(this.p, p) < r) {
        this.moving = 0;
        return true;
      }
      this.st = 'walk';
      if (Animal.marcherVers(this, p, v, dt, ok) || this.done) this.done = false;
      return false;
    };
    if (d > 0.2) {
      this.im = null;
      va(m.p, m.moving ? 0.024 : 0.018, 0.05);
      return true;
    }
    if (m.st === 'sleep') {
      if (this.st === 'sleep' || va(m.p, 0.012, 0.044)) {
        this.st = 'sleep';
        this.moving = 0;
      }
      return true;
    }
    if (this.st === 'sleep') {
      this.st = 'walk';
      this.t = 1;
    }
    if (this.im && this.im !== m.st) {
      this.im = null;
      this.st = 'walk';
      this.t = rnd(0.3, 1);
      this.swipe = 0;
      this.eatT = 0;
    }
    if (['scratch', 'fish', 'sniff', 'stand'].includes(m.st)) {
      if (!this.im) {
        if (this.t > 0) {
          this.moving = 0;
          return true;
        }
        if (!this.but || this.bs !== m.st) {
          this.bs = m.st;
          const t = m.st === 'scratch' && m.tree;
          this.but = t
            ? Sphere.decaler(t.p, 0.011, Math.atan2(1, 1) + rnd(0, TAU), new V3())
            : m.p.clone().addScaledVector(_va.crossVectors(m.p, m.head), 0.042).normalize();
          if (!ok(this.but)) this.but = m.p.clone().addScaledVector(_va, -0.042).normalize();
          if (!ok(this.but)) this.but = this.p.clone();
          this.bt = 9;
        }
        if (va(this.but, 0.013, 0.008) || (this.bt -= dt) <= 0) {
          this.im = m.st;
          this.st = m.st;
          this.moving = 0;
          this.t = rnd(1.8, 3.4);
          this.but = null;
          petitesFamilles.noter('imite', this.p);
          if (m.st === 'fish') this.head.copy(m.head).addScaledVector(this.p, -this.p.dot(m.head)).normalize();
        }
        return true;
      }
      this.moving = 0;
      this.st = m.st;
      this.swipe = Math.max(0, (this.swipe || 0) - dt);
      if (m.st === 'scratch' && m.tree) pfTour(this, m.tree.p, dt);
      if (m.st === 'fish') this.eatT = m.eatT > 0 ? m.eatT : 0;
      if (this.t <= 0) {
        this.t = rnd(2.4, 4.5);
        if (m.st === 'fish' && !(this.eatT > 0)) this.swipe = 0.6;
        if (m.st !== 'sniff' && !(this.eatT > 0) && !carnetDeFamille.reussir(this)) {
          this.faireUneCulbute();
          pfPoudre(this.p);
          petitesFamilles.noter('oursculb', this.p);
          if (m.st === 'fish') {
            lancerParticule(
              2,
              this.p
                .clone()
                .addScaledVector(this.head, 0.02)
                .normalize()
                .multiplyScalar(R + 0.02),
              this.p,
              0,
              0,
              1,
              0.12,
              '#fff'
            );
            Sons.bruit('plip', this.p);
          }
        }
      }
      return true;
    }
    this.im = null;
    this.but = null;
    _vb.copy(m.p).addScaledVector(m.head, -0.05).normalize();
    if (d > (m.moving ? 0.058 : 0.05)) {
      va(m.moving && ok(_vb) ? _vb : m.p, d > 0.1 ? 0.02 : 0.0095, 0.02);
      if (!this.moving) this.moving = d > 0.06 ? 1 : 0;
      this.t = Math.max(this.t, 1);
      return true;
    }
    this.moving = 0;
    this.st = 'walk';
    if (this.t <= -4 && Math.random() < dt * 0.4) {
      this.faireUneCulbute();
      this.t = 3;
    }
    return true;
  }

  quitterSaMere(dt) {
    const g = this.gr_g,
      m = g.m;
    g.t += dt;
    g.tot += dt;
    if (m.dead || (g.k === 'fox' && !betes.foxes.includes(m)) || g.tot > 120) {
      grFinDepart(this);
      return false;
    }
    if (grPart(this)) {
      grLache(this);
      return false;
    }
    const V = s => {
        g.ph = s;
        g.t = 0;
      },
      marche = (q, v) => {
        this.st = 'walk';
        const r = Animal.marcherVers(this, q, v, dt, grOk);
        const f = r || this.done;
        this.done = false;
        return f;
      },
      pas = g.k === 'bear' ? 0.012 : 0.016;
    if (g.ph === 'museau') {
      if (Sphere.distance(this.p, m.p) > (g.k === 'bear' ? 0.06 : 0.034) && g.t < 14 && !g.pr) {
        marche(m.p, pas);
        return true;
      }
      if (!g.pr) {
        g.pr = 1;
        g.t = 0;
      }
      this.moving = 0;
      this.st = g.k === 'fox' ? 'sit' : 'walk';
      if (this.t !== undefined) this.t = 2;
      pfTour(this, m.p, dt, 3);
      regards.poserEn(this.p, 1, this, 2);
      grPose(this, g.k, { h: 0.1 + 0.08 * Math.sin(g.t * 2.2), y: 0.15 * Math.sin(g.t * 1.4) });
      if (g.t > 4) {
        grLache(this);
        g.q = null;
        for (let i = 0; i < 40 && !g.q; i++) {
          const q = Sphere.autourDe(this.p, 0.5, grOk, 6);
          if (q && Sphere.distance(q, m.p) > 0.3) {
            let ok = 1;
            for (let j = 1; j < 9 && ok; j++)
              if (
                !grOk(
                  _gr2
                    .copy(this.p)
                    .lerp(q, j / 9)
                    .normalize()
                )
              )
                ok = 0;
            if (ok || i > 30) g.q = q;
          }
        }
        if (!g.q) {
          grFinDepart(this);
          return false;
        }
        V('part');
      }
      return true;
    }
    if (g.ph === 'part') {
      const f = marche(g.q, pas * 0.8);
      if (Sphere.distance(this.p, m.p) > 0.15 || f || g.t > 16) {
        V('regarde');
        grandir.noter('departregard', this.p);
      }
      return true;
    }
    if (g.ph === 'regarde') {
      this.moving = 0;
      this.st = g.k === 'fox' ? 'sit' : 'walk';
      if (this.t !== undefined) this.t = 2;
      pfTour(this, m.p, dt, 2.4);
      regards.poserEn(this.p, 1, this, 2);
      grPose(this, g.k, { h: -0.2, y: 0.08 * Math.sin(g.t) });
      if (g.t > 4.2) {
        grLache(this);
        V('loin');
      }
      return true;
    }
    let f = marche(g.q, pas);
    if (f && Sphere.distance(this.p, m.p) < 0.28 && (g.nq = (g.nq || 0) + 1) < 8) {
      const q = Sphere.autourDe(this.p, 0.3, q => grOk(q) && Sphere.distance(q, m.p) > Sphere.distance(this.p, m.p) + 0.06, 30);
      if (q) {
        g.q = q;
        f = false;
      }
    }
    if (f || g.t > 45 || this.p.dot(contemplation.vc) < 0.7) {
      if (this.p.dot(contemplation.vc) < 0.8 || f) {
        grandir.noter('departloin', this.p);
        grFinDepart(this);
        return false;
      }
      if (g.t > 45) {
        grFinDepart(this);
        return false;
      }
    }
    return true;
  }
}
