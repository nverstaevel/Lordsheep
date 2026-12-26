/* ================= Contemplation, deuxième souffle : plus d'animaux, plus de vie ================= */
class Renard extends Animal {
  /* le renard flaire les marcassins ; la laie n'est jamais loin */
  jouerAuRuisseau() {
    if (!betesDesPays.kids.length || Math.random() > 0.07) return null;
    const k = Sphere.plusProche(betesDesPays.kids, this.p, 0.6, () => true);
    if (!k || !Planete.convientAuxCerfs(k.p)) return null;
    return Sphere.decaler(k.p, 0.02, rnd(0, TAU), new V3());
  }

  apprendreLeBond(dt) {
    if (!this.mom) return false;
    const m = this.mom;
    if (this.sc >= 1.32 || m.dead || this.leave || !betes.foxes.includes(m)) {
      if (this.sc >= 1.32) {
        petitesFamilles.noter('grandit', this.p);
        if (!m.dead && !this.leave && betes.foxes.includes(m) && grandir.partir(this, m, 'fox')) return true;
      }
      this.mom = null;
      if (['roule', 'pounce'].includes(this.st)) {
        this.st = 'sit';
        this.t = 2;
        this.jump = this.mouse = 0;
      }
      return false;
    }
    this.en = Math.max(this.en ?? 0.6, 0.5);
    this.t -= dt;
    const d = Sphere.distance(this.p, m.p);
    if (this.st === 'roule') {
      this.moving = 0;
      if ((this.ro += dt / 1.15) >= 1) {
        this.st = 'sit';
        this.t = rnd(2.2, 4);
      }
      return true;
    }
    if (this.st === 'pounce') {
      this.jump += dt / 0.7;
      if (!Planete.convientAuxCerfs(_zt.copy(this.p).addScaledVector(this.head, 0.01).normalize())) this.jump = Math.max(this.jump, 0.98);
      else Animal.faireAvancer({ p: this.p, h: this.head }, 0.024, dt);
      if (this.jump >= 1) {
        this.jump = 0;
        this.mouse = 0;
        pfPoudre(this.p);
        if (carnetDeFamille.reussir(this)) {
          this.st = 'eat';
          this.t = 3;
          petitesFamilles.noter('kitbond', this.p);
        } else {
          this.faireUneCulbute();
          petitesFamilles.noter('kitrate', this.p);
        }
      }
      return true;
    }
    if (this.st === 'eat') {
      this.moving = 0;
      if (this.t <= 0) {
        this.st = 'sit';
        this.t = rnd(4, 9);
      }
      return true;
    }
    if (m.st === 'eat' && m.t > 2 && d < 0.2) {
      if (d > 0.026) {
        this.st = 'walk';
        Animal.marcherVers(this, m.p, 0.024, dt, Planete.convientAuxCerfs);
      } else {
        this.st = 'eat';
        this.t = Math.max(1, m.t - 0.5);
        pfTour(this, m.p, 1);
      }
      return true;
    }
    if (d > (m.moving ? 0.055 : 0.06)) {
      this.st = 'walk';
      this.moving = 1;
      if (Animal.marcherVers(this, m.p, d > 0.12 ? 0.036 : 0.022, dt, Planete.convientAuxCerfs) || this.done) this.done = false;
      return true;
    }
    /* le jour, la mère dort : le petit s'endort contre elle, puis s'ennuie */
    if (m.st === 'sleep') {
      this.pj = (this.pj ?? rnd(3, 8)) - dt;
      if (this.pj > 14) {
        this.st = 'sleep';
        this.moving = 0;
        return true;
      }
      if (this.pj <= 0) this.pj = rnd(24, 34);
      if (this.st === 'sleep') {
        this.st = 'sit';
        this.t = 1.5;
      }
    }
    if (!['sit', 'walk'].includes(this.st)) this.st = 'sit';
    if (this.st === 'walk') {
      this.st = 'sit';
      this.t = rnd(1, 2.4);
    }
    this.moving = 0;
    if (this.t > 0.8) {
      pfTour(this, m.p, dt, 2);
      return true;
    }
    if (this.t <= 0) {
      const q = Sphere.autourDe(this.p, 0.03, Planete.convientAuxCerfs, 8);
      if (q) Animal.orienter(this, q, 1);
      this.st = 'pounce';
      this.jump = 0;
      this.mouse = 1;
      if (m.st === 'sit') pfTour(m, this.p, 1);
    }
    return true;
  }

  ecouterSousLaNeige() {
    return this.pl || 0;
  }

  inclinaisonDuPlongeon() {
    const u = this.ecouterSousLaNeige();
    return u < 0.16
      ? -0.8 + 2.35 * Math.pow(u / 0.16, 1.6)
      : u < 0.74
        ? 1.55 + 0.07 * Math.sin(u * 60)
        : 1.55 * (1 - Math.min(1, (u - 0.74) / 0.1));
  }

  hauteurDuPlongeon() {
    const u = this.ecouterSousLaNeige();
    return u < 0.16 ? Math.sin(((Math.PI * u) / 0.16) * 0.85) * 0.42 : u < 0.74 ? 0.035 : 0.035 * (1 - Math.min(1, (u - 0.74) / 0.1));
  }

  /* où aller ? souvent, là où est l'autre */
  allerJouer() {
    const o = rencontres.moitie('fox', this);
    if (!o || Math.random() > 0.45) return null;
    const d = Sphere.distance(o.p, this.p);
    return d > 0.09 && d < 0.7 ? Sphere.autourDe(o.p, 0.05, Planete.convientAuxCerfs, 12) : null;
  }

  /* le jour, les renards dorment à deux */
  dormirAuTerrier(dt) {
    if (this.st === 'sleep' || this.jump > 0) return false;
    const o = rencontres.moitie('fox', this);
    if (!o || o.leave || this.leave || (this.me.id < o.me.id && o.st !== 'sleep') || o.st !== 'sleep') return false;
    const d = Sphere.distance(o.p, this.p);
    if (d > 0.5 || d < 0.042 || (this.lz_d = (this.lz_d || 0) + dt) > 50) {
      if (d < 0.05) {
        Animal.orienter(this, o.p, 1);
        rencontres.noterVu('lzdort', this);
      }
      this.lz_d = 0;
      this.st = 'sleep';
      this.moving = 0;
      return true;
    }
    this.st = 'walk';
    if (Animal.marcherVers(this, o.p, 0.015, dt, Planete.convientAuxCerfs) || this.done) {
      this.done = false;
      this.lz_d += dt * 6;
    }
    return true;
  }

  /* le renard qui mulote : il écoute, la tête penchée, puis bondit très haut et plonge le museau (même sous la neige) */
  muloter(dt) {
    const v = this.vole;
    if (!v || v.st === 'hide') {
      this.st = 'sit';
      this.t = rnd(1, 2);
      this.vole = null;
      this.cd = rnd(15, 25);
      return;
    }
    if (this.st === 'stalk') {
      if (Animal.marcherVers(this, v.p, 0.007, dt, Planete.convientAuxCerfs) || this.p.dot(v.p) > Math.cos(0.016) || this.done) {
        this.done = false;
        this.st = 'listen';
        this.t = rnd(2, 3.5);
        this.moving = 0;
        Carnet.remarquer('mouse', this.p);
      } else this.moving = 1;
      return;
    }
    this.moving = 0;
    Animal.orienter(this, v.p, 0.3);
    if ((this.t -= dt) <= 0) {
      this.st = 'pounce';
      this.jump = 0;
      this.cd = rnd(30, 50);
      this.vole = null;
      this.mouse = 1;
      if (Math.random() < (v.sub ? 0.5 : 0.4)) {
        v.finirSaVie();
        this.meal = 1;
        ((this.en = Math.min(1, (this.en ?? 0.5) + vegetationVivante.souris)), contemplation.evenement('foxmouse', this.p));
      } else {
        if (!v.sub) v.st = 'flee';
        contemplation.evenement('foxmiss', this.p);
      }
    }
  }
}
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
    if (this.wn !== nx || this.p.distanceTo(ruV(this.wv, _ec)) > 0.12) {
      let bu = -1,
        bd = 9;
      for (let v = 0; v < NU; v++)
        if (nx[v] >= 0) {
          const e = this.p.distanceTo(ruV(v, _eb));
          if (e < bd) {
            bd = e;
            bu = v;
          }
        }
      if (bu < 0) return true;
      this.wn = nx;
      this.wv = nx[bu];
    }
    while (nx[this.wv] !== this.wv && this.p.distanceTo(ruV(this.wv, _ec)) < 0.012) this.wv = nx[this.wv];
    if (nx[this.wv] === this.wv && this.p.distanceTo(ruV(this.wv, _ec)) < 0.03) _ec.copy(p);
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
class Grenouille extends Animal {
  dormirDansLaVase(rdt, now) {
    const h = this.hop >= 0,
      k = h ? Math.min(1, this.hop) : 0;
    if (h) this.la = 0.26;
    else this.la = Math.max(0, (this.la || 0) - rdt);
    let y = uaSol(this.p),
      sy = 1 + 0.05 * Math.sin(now * 5 + this.t),
      pi = 0;
    if (h) {
      const d = this.p0.distanceTo(this.p1) * R,
        a = this.bug ? 0.24 : clamp(0.06 + 0.3 * d, 0.08, 0.24);
      y = Math.max(y, uaSol(this.p0) + (uaSol(this.p1) - uaSol(this.p0)) * k) + a * 4 * k * (1 - k);
      pi = k < 0.5 ? -0.6 * (1 - k * 1.6) : -0.12 + 0.5 * (k - 0.5);
      sy = 1.12 - 0.1 * k;
    } else if (this.la > 0) sy = 1 - 0.26 * Math.sin((Math.PI * this.la) / 0.26);
    else if (this.t < 0.24) sy = 1 - 0.2 * Math.sin(Math.PI * 0.5 * (1 - Math.max(0, this.t) / 0.24));
    Dessin.repereEn(this.p, Dessin.tourDeFace(this.p, this.head), y, this.sc, pi, 0, 0, sy);
  }
}
class Cane extends Animal {}
class Caneton extends Animal {}
class Cygne extends Animal {}
class Cygneau extends Animal {}
class Chouette extends Animal {
  volerVersLArbre(t, arc) {
    this.from = this.tree;
    this.tree = t;
    this.st = 'fly';
    this.k = 0;
    this.r0 = this.r ?? owlTop(t);
    this.arc = arc;
    this.d0 = Math.max(0.004, Sphere.distance(this.p, t.p));
    Sons.bruit('flap', this.p);
  }

  /* angle (lacet) vers l'autre chouette, pour qu'elle tourne la tête en répondant */
  angleDeLaTete() {
    const m = betes.owls.find(q => q !== this);
    if (!m) return 0;
    _zt.copy(m.p).addScaledVector(this.p, -this.p.dot(m.p));
    if (_zt.lengthSq() < 1e-10) return 0;
    _zt.normalize();
    _zb.crossVectors(this.p, this.h);
    return Math.atan2(_zt.dot(_zb), _zt.dot(this.h));
  }
}
var betes = {
  zz: [],
  flock: [],
  herds: [],
  wolves: [],
  pack: null,
  bees: [],
  fog: [],
  foxes: [],
  bears: [],
  frogs: [],
  ducks: [],
  dolph: [],
  bats: [],
  owls: [],
  bio: [],
  glint: [],
  smoke: [],
  smT: 0,
  eagle: null,
  herons: [],
  squirrels: [],
  hogs: [],
  carcass: [],
  evN: {}
};
const FOX = '#e0782e',
  BRC = '#7a4f2e',
  BRD = '#4f3220',
  FRC = '#5fb84a';
/* un cou, une patte : un tube qui suit des points [y, z] */
const tubYZ = (P, r0, r1, c, x = 0, n = 6) =>
  P.slice(1).map((b, i) => {
    const a = P[i],
      dy = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dy, dz),
      k = P.length - 1,
      u = i / k,
      w = (i + 1) / k;
    return [
      Forme.cylindre(lerp(r0, r1, w), lerp(r0, r1, u), l * 1.12, n),
      c,
      Forme.placeSimple(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1, 1, 1, Math.atan2(dz, dy))
    ];
  });
const oeil3 = (x, y, z, r, iris = '#1a1613') =>
  [1, -1].flatMap(k => [
    [Forme.sphere(r, 7, 5), iris, Forme.placeSimple(k * x, y, z)],
    [Forme.sphere(r * 0.55, 5, 4), '#0c0a09', Forme.placeSimple(k * (x + r * 0.55), y, z + r * 0.25)],
    [Forme.sphere(r * 0.32, 4, 3), '#ffffff', Forme.placeSimple(k * (x + r * 0.85), y + r * 0.5, z + r * 0.5)]
  ]);

const legs4 = (r, h, x, z, c) => [
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.placeSimple(x, h / 2, z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.placeSimple(-x, h / 2, z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.placeSimple(x, h / 2, -z)],
  [Forme.cylindre(r, r * 0.85, h, 5), c, Forme.placeSimple(-x, h / 2, -z)]
];
const z2FoxGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), FOX, Forme.placeSimple(0, 0.2, 0, 0.8, 0.75, 1.6)],
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0.19, 0.09, 0.8, 0.8, 1)],
  [Forme.sphere(0.06, 8, 6), FOX, Forme.placeSimple(0, 0.27, 0.16, 1, 0.9, 1.1)],
  [Forme.cone(0.035, 0.09, 6), FOX, Forme.placeSimple(0, 0.25, 0.24, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.placeSimple(0, 0.25, 0.285)],
  [Forme.cone(0.026, 0.065, 4), FOX, Forme.placeSimple(0.036, 0.34, 0.15)],
  [Forme.cone(0.026, 0.065, 4), FOX, Forme.placeSimple(-0.036, 0.34, 0.15)],
  ...Forme.yeux(0.03, 0.29, 0.21, 0.01),
  ...legs4(0.014, 0.15, 0.045, 0.08, '#2b2320'),
  [Forme.sphere(0.06, 8, 6), FOX, Forme.placeSimple(0, 0.23, -0.2, 0.7, 0.7, 1.8)],
  [Forme.sphere(0.035, 6, 5), '#ffffff', Forme.placeSimple(0, 0.24, -0.31)]
]);
const z2BearGeo = Forme.assembler([
  [Forme.sphere(0.16, 10, 8), BRC, Forme.placeSimple(0, 0.29, 0, 0.9, 0.85, 1.4)],
  [Forme.sphere(0.1, 8, 6), BRC, Forme.placeSimple(0, 0.37, 0.2)],
  [Forme.sphere(0.05, 6, 5), '#c9a27a', Forme.placeSimple(0, 0.34, 0.29, 1, 0.8, 1)],
  [Forme.sphere(0.017, 5, 4), '#111111', Forme.placeSimple(0, 0.36, 0.33)],
  [Forme.sphere(0.032, 6, 5), BRC, Forme.placeSimple(0.065, 0.46, 0.18)],
  [Forme.sphere(0.032, 6, 5), BRC, Forme.placeSimple(-0.065, 0.46, 0.18)],
  ...Forme.yeux(0.04, 0.4, 0.28, 0.012),
  ...legs4(0.042, 0.2, 0.085, 0.13, BRD)
]);
const z2FrogGeo = Forme.assembler([
  [Forme.sphere(0.04, 10, 7), FRC, Forme.placeSimple(0, 0.032, -0.004, 1.02, 0.62, 1.2, -0.18)],
  [Forme.sphere(0.034, 9, 6), '#d8f0a0', Forme.placeSimple(0, 0.024, 0.006, 0.95, 0.5, 1.15)],
  [Forme.sphere(0.012, 6, 4), '#3f8a34', Forme.placeSimple(0.014, 0.054, -0.016, 1, 0.35, 1.3)],
  [Forme.sphere(0.011, 6, 4), '#3f8a34', Forme.placeSimple(-0.016, 0.053, -0.006, 1.1, 0.35, 1)],
  [Forme.sphere(0.008, 6, 4), '#3f8a34', Forme.placeSimple(0.002, 0.052, -0.034, 1.2, 0.4, 1)],
  [Forme.sphere(0.031, 9, 7), FRC, Forme.placeSimple(0, 0.046, 0.032, 1.12, 0.62, 0.95)],
  [Forme.sphere(0.029, 9, 5), '#e4f5b4', Forme.placeSimple(0, 0.038, 0.035, 1.1, 0.4, 0.95)],
  [Forme.boite(0.05, 0.0025, 0.008), '#2f6b28', Forme.placeSimple(0, 0.0445, 0.0585)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.0125, 7, 6), FRC, Forme.placeSimple(k * 0.0195, 0.063, 0.031)],
    [Forme.sphere(0.0088, 7, 6), '#f2c93a', Forme.placeSimple(k * 0.0235, 0.0655, 0.0365)],
    [Forme.sphere(0.0055, 6, 5), '#141210', Forme.placeSimple(k * 0.0265, 0.066, 0.0405, 1.2, 0.8, 0.8)]
  ]),
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.021, 8, 6), '#4fa53e', Forme.placeSimple(k * 0.036, 0.02, -0.02, 0.62, 0.72, 1.25, 0.25, k * 0.35)],
    [Forme.sphere(0.012, 6, 5), '#4fa53e', Forme.placeSimple(k * 0.044, 0.009, -0.004, 0.7, 0.5, 1.5, 0, k * -0.35)],
    [Forme.sphere(0.013, 6, 4), '#7cc85e', Forme.placeSimple(k * 0.046, 0.003, -0.026, 1.15, 0.22, 1.3, 0, k * 0.5)],
    [Forme.cylindre(0.0065, 0.0055, 0.03, 6), '#4fa53e', Forme.placeSimple(k * 0.029, 0.016, 0.03, 1, 1, 1, 0.15, 0, k * -0.25)],
    [Forme.sphere(0.0095, 6, 4), '#7cc85e', Forme.placeSimple(k * 0.034, 0.003, 0.038, 1.1, 0.25, 1)]
  ])
]);
const z2DuckGeo = Forme.assembler([
  [Forme.sphere(0.06, 11, 8), '#b9b0a4', Forme.placeSimple(0, 0.03, -0.006, 0.92, 0.66, 1.42)],
  [Forme.sphere(0.045, 9, 7), '#6d4128', Forme.placeSimple(0, 0.04, 0.044, 0.95, 0.82, 0.9)],
  [Forme.sphere(0.03, 7, 5), '#22201f', Forme.placeSimple(0, 0.043, -0.072, 0.95, 0.62, 1.1)],
  [Forme.sphere(0.02, 7, 5), '#f4f2ee', Forme.placeSimple(0, 0.047, -0.094, 1, 0.45, 1.4, 0.3)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.045, 9, 6), '#94867a', Forme.placeSimple(k * 0.042, 0.047, -0.014, 0.38, 0.66, 1.42, 0.1)],
    [Forme.boite(0.004, 0.009, 0.028), '#3a62c8', Forme.placeSimple(k * 0.0565, 0.041, -0.034, 1, 1, 1, 0.1)],
    [Forme.cone(0.012, 0.05, 5), '#6a5e54', Forme.placeSimple(k * 0.026, 0.063, -0.074, 0.6, 1, 1, -1.75)]
  ]),
  [Forme.cone(0.006, 0.022, 5), '#22201f', Forme.placeSimple(0, 0.068, -0.086, 1, 1, 1, 0.5)],
  ...tubYZ(
    [
      [0.05, 0.05],
      [0.075, 0.056]
    ],
    0.024,
    0.021,
    '#2f7d4a'
  ),
  [Forme.cylindre(0.0235, 0.0245, 0.007, 9), '#ffffff', Forme.placeSimple(0, 0.064, 0.054, 1, 1, 1, 0.2)],
  [Forme.sphere(0.033, 10, 8), '#2f8a50', Forme.placeSimple(0, 0.095, 0.062, 0.92, 0.95, 1.08)],
  [Forme.sphere(0.02, 8, 5), '#e8b52a', Forme.placeSimple(0, 0.087, 0.097, 0.95, 0.34, 1.25, 0.12)],
  [Forme.sphere(0.014, 7, 5), '#e8b52a', Forme.placeSimple(0, 0.094, 0.089, 0.8, 0.5, 1)],
  ...oeil3(0.0265, 0.102, 0.075, 0.0062)
]);
const z2KidGeo = Forme.assembler([
  [Forme.sphere(0.035, 8, 6), '#ffe060', Forme.placeSimple(0, 0.02, 0, 0.9, 0.7, 1.2)],
  [Forme.sphere(0.022, 6, 5), '#ffe060', Forme.placeSimple(0, 0.055, 0.035)],
  [Forme.boite(0.018, 0.007, 0.022), PGO, Forme.placeSimple(0, 0.052, 0.06)],
  ...Forme.yeux(0.012, 0.062, 0.05, 0.004)
]);
const z2SwanGeo = Forme.assembler([
  [Forme.sphere(0.08, 12, 9), '#ffffff', Forme.placeSimple(0, 0.042, -0.004, 0.92, 0.62, 1.5)],
  [Forme.sphere(0.055, 9, 7), '#ffffff', Forme.placeSimple(0, 0.052, 0.062, 0.95, 0.85, 0.95)],
  [Forme.sphere(0.028, 8, 5), '#f4f7fa', Forme.placeSimple(0, 0.066, -0.115, 1, 0.6, 1.6, 0.45)],
  ...[1, -1].flatMap(k => [
    [Forme.sphere(0.062, 10, 7), '#ffffff', Forme.placeSimple(k * 0.05, 0.073, -0.012, 0.4, 0.72, 1.45, 0.16, k * -0.06, k * 0.12)],
    [Forme.sphere(0.045, 8, 6), '#eef3f8', Forme.placeSimple(k * 0.047, 0.086, -0.05, 0.34, 0.62, 1.55, 0.3, k * -0.12, k * 0.2)],
    [Forme.cone(0.017, 0.07, 5), '#e2eaf2', Forme.placeSimple(k * 0.03, 0.098, -0.108, 0.6, 1, 1, -1.3)]
  ]),
  ...tubYZ(
    [
      [0.06, 0.078],
      [0.096, 0.104],
      [0.135, 0.106],
      [0.172, 0.088],
      [0.208, 0.079],
      [0.236, 0.088]
    ],
    0.024,
    0.0155,
    '#ffffff',
    0,
    8
  ),
  [Forme.sphere(0.0265, 10, 8), '#ffffff', Forme.placeSimple(0, 0.246, 0.104, 0.88, 0.88, 1.25, 0.1)],
  [Forme.sphere(0.0135, 7, 5), '#1c1a1c', Forme.placeSimple(0, 0.247, 0.131, 0.95, 0.8, 1)],
  [Forme.sphere(0.0065, 6, 5), '#1c1a1c', Forme.placeSimple(0, 0.258, 0.134)],
  [Forme.sphere(0.012, 8, 5), '#f08a24', Forme.placeSimple(0, 0.239, 0.152, 0.85, 0.5, 1.75, 0.18)],
  ...oeil3(0.0195, 0.252, 0.117, 0.0048)
]);
const DLC = '#7d93a8';
const z2DolphGeo = Forme.assembler([
  [Forme.sphere(0.12, 12, 8), DLC, Forme.placeSimple(0, 0, 0, 0.8, 0.7, 2.4)],
  [Forme.sphere(0.1, 10, 8), '#dfe8ef', Forme.placeSimple(0, -0.03, 0.03, 0.7, 0.5, 2)],
  [Forme.cone(0.03, 0.1, 5), DLC, Forme.placeSimple(0, 0, 0.32, 1, 1, 1, Math.PI / 2)],
  [Forme.cone(0.04, 0.11, 4), DLC, Forme.placeSimple(0, 0.1, -0.02, 0.5, 1, 1, -0.4)],
  [Forme.boite(0.2, 0.02, 0.07), DLC, Forme.placeSimple(0, 0, -0.31)],
  [Forme.boite(0.12, 0.015, 0.05), DLC, Forme.placeSimple(0.09, -0.05, 0.06)],
  [Forme.boite(0.12, 0.015, 0.05), DLC, Forme.placeSimple(-0.09, -0.05, 0.06)],
  ...Forme.yeux(0.06, 0.02, 0.2, 0.01)
]);
const z2BatGeo = Forme.assembler([
  [Forme.sphere(0.03, 6, 5), '#3a2f3a', Forme.placeSimple(0, 0, 0, 0.8, 0.8, 1.3)],
  [Forme.cone(0.012, 0.03, 4), '#3a2f3a', Forme.placeSimple(0.014, 0.03, 0.02)],
  [Forme.cone(0.012, 0.03, 4), '#3a2f3a', Forme.placeSimple(-0.014, 0.03, 0.02)]
]);
const z2BatW = side =>
  Forme.assembler([
    [Forme.boite(0.13, 0.004, 0.06), '#4a3a4a', Forme.placeSimple(side * 0.065, 0, 0)],
    [Forme.boite(0.07, 0.004, 0.05), '#4a3a4a', Forme.placeSimple(side * 0.1, 0, -0.035)]
  ]);
/* la chouette hulotte : corps, tête séparée (elle tourne !), paupières, ailes qui se replient le long des flancs */
const OWC = '#7d5f42',
  OWD = '#5a412b',
  OWF = '#c7a97f';
const z2OwlGeo = Forme.assembler([
  [Forme.sphere(0.07, 12, 10), OWC, Forme.placeSimple(0, 0.08, 0, 0.95, 1.15, 0.88)],
  [Forme.sphere(0.056, 10, 8), '#cdb185', Forme.placeSimple(0, 0.07, 0.028, 0.86, 1.05, 0.74)],
  ...[
    [0.016, 0.1],
    [-0.016, 0.085],
    [0, 0.062],
    [0.022, 0.05],
    [-0.02, 0.112],
    [0.008, 0.035],
    [-0.012, 0.045]
  ].map(([x, y]) => [Forme.sphere(0.005, 4, 3), '#94724f', Forme.placeSimple(x, y, 0.066 - Math.abs(x) * 0.5, 0.8, 2.2, 0.5)]),
  [Forme.sphere(0.018, 6, 5), OWD, Forme.placeSimple(0.03, 0.12, -0.048)],
  [Forme.sphere(0.016, 6, 5), OWD, Forme.placeSimple(-0.028, 0.1, -0.054)],
  [Forme.sphere(0.014, 6, 5), OWD, Forme.placeSimple(0, 0.07, -0.06)],
  [Forme.boite(0.055, 0.01, 0.07), '#6b4e33', Forme.placeSimple(0, 0.022, -0.065, 1, 1, 1, -0.5)],
  [Forme.sphere(0.013, 6, 5), '#b8a274', Forme.placeSimple(0.02, 0.004, 0.032, 1, 0.5, 1.5)],
  [Forme.sphere(0.013, 6, 5), '#b8a274', Forme.placeSimple(-0.02, 0.004, 0.032, 1, 0.5, 1.5)]
]);
const z2OwlHeadGeo = Forme.assembler([
  [Forme.sphere(0.06, 12, 10), OWC, Forme.placeSimple(0, 0.035, 0, 1.12, 0.95, 0.98)],
  [Forme.sphere(0.034, 10, 8), OWD, Forme.placeSimple(0.022, 0.036, 0.036, 1, 1.1, 0.42)],
  [Forme.sphere(0.034, 10, 8), OWD, Forme.placeSimple(-0.022, 0.036, 0.036, 1, 1.1, 0.42)],
  [Forme.sphere(0.03, 10, 8), OWF, Forme.placeSimple(0.022, 0.036, 0.041, 1, 1.04, 0.42)],
  [Forme.sphere(0.03, 10, 8), OWF, Forme.placeSimple(-0.022, 0.036, 0.041, 1, 1.04, 0.42)],
  [Forme.boite(0.01, 0.045, 0.012), '#8a6c4c', Forme.placeSimple(0, 0.045, 0.05)],
  [Forme.sphere(0.0115, 8, 6), '#141010', Forme.placeSimple(0.022, 0.039, 0.051)],
  [Forme.sphere(0.0115, 8, 6), '#141010', Forme.placeSimple(-0.022, 0.039, 0.051)],
  [Forme.sphere(0.0033, 4, 3), '#ffffff', Forme.placeSimple(0.018, 0.043, 0.061)],
  [Forme.sphere(0.0033, 4, 3), '#ffffff', Forme.placeSimple(-0.026, 0.043, 0.061)],
  [Forme.cone(0.007, 0.02, 4), '#c9b07a', Forme.placeSimple(0, 0.02, 0.058, 1, 1, 1, 2.35)]
]);
const z2OwlLidGeo = Forme.assembler([
  [Forme.sphere(0.0145, 8, 6), '#b8986c', Forme.placeSimple(0.022, 0, 0.0535)],
  [Forme.sphere(0.0145, 8, 6), '#b8986c', Forme.placeSimple(-0.022, 0, 0.0535)]
]);
const z2OwlW = side =>
  Forme.assembler([
    [Forme.sphere(0.075, 10, 6), OWC, Forme.placeSimple(side * 0.072, 0, 0, 1, 0.09, 0.55)],
    [Forme.sphere(0.05, 8, 5), OWD, Forme.placeSimple(side * 0.115, -0.003, -0.018, 1, 0.08, 0.5)],
    ...[0, 1, 2].map(j => [
      Forme.sphere(0.007, 4, 3),
      '#b39468',
      Forme.placeSimple(side * (0.04 + j * 0.03), 0.006, 0.012 - j * 0.004, 1, 0.5, 1.6)
    ])
  ]);
const _oA = new THREE.Matrix4(),
  _oB = new THREE.Matrix4();
/* aile de chouette : fold = 0 déployée (angle a), 1 repliée le long du flanc */
function z2OwlWing(mesh, i, side, a, fold) {
  const ang = a + (-1.42 - a) * fold,
    sx = 1 - 0.3 * fold;
  _oA
    .makeTranslation(side * (0.03 + 0.03 * fold), 0.115 - 0.01 * fold, -0.008 * fold)
    .multiply(_oB.makeRotationX(0.32 * fold))
    .multiply(_oB.makeRotationZ(side * ang))
    .multiply(_oB.makeScale(sx, 1, 1));
  mesh.setMatrixAt(i, _oB.multiplyMatrices(_zM, _oA));
}
const z2PuffGeo = Forme.sphere(1, 8, 6);
const z2Fox = Forme.enNombre(z2FoxGeo, 7),
  z2Bear = Forme.enNombre(z2BearGeo, 3),
  z2Frog = Forme.enNombre(z2FrogGeo, 14),
  z2Duck = Forme.enNombre(z2DuckGeo, 6),
  z2Kid = Forme.enNombre(z2KidGeo, 12),
  z2Swan = Forme.enNombre(z2SwanGeo, 4),
  z2Dolph = Forme.enNombre(z2DolphGeo, 6);
const z2Bat = Forme.enNombre(z2BatGeo, 10),
  z2BatL = Forme.enNombre(z2BatW(1), 10),
  z2BatR = Forme.enNombre(z2BatW(-1), 10),
  z2Owl = Forme.enNombre(z2OwlGeo, 3),
  z2OwlL = Forme.enNombre(z2OwlW(1), 3),
  z2OwlR = Forme.enNombre(z2OwlW(-1), 3),
  z2OwlH = Forme.enNombre(z2OwlHeadGeo, 3),
  z2OwlLid = Forme.enNombre(z2OwlLidGeo, 3);
const z2Smoke = Forme.enNombre(z2PuffGeo, 60, Forme.matiereBD({ color: '#d9d5cf', transparent: true, opacity: 0.6, depthWrite: false }));
for (const [m, n, th] of [
  [z2Fox, 4, 0.014],
  [z2Bear, 3, 0.02],
  [z2Duck, 6, 0.01],
  [z2Swan, 4, 0.012],
  [z2Dolph, 6, 0.016],
  [z2Owl, 3, 0.012],
  [z2Frog, 14, 0.008],
  [z2Kid, 12, 0.008]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const z2Bio = czPoints(70, 0.38),
  z2Glint = czPoints(50, 0.3),
  z2Fog = czPoints(40, 2.6);
const z2BeeGeo = Forme.assembler([
  [Forme.sphere(0.016, 8, 6), '#ffc92e', Forme.placeSimple(0, 0, -0.004, 0.95, 0.9, 1.4)],
  [Forme.sphere(0.0162, 8, 5), '#3a2a1c', Forme.placeSimple(0, 0, -0.001, 1, 0.95, 0.22)],
  [Forme.sphere(0.0148, 8, 5), '#3a2a1c', Forme.placeSimple(0, 0, -0.013, 1, 0.95, 0.22)],
  [Forme.sphere(0.0115, 7, 5), '#ffe08a', Forme.placeSimple(0, 0.002, 0.017)],
  [Forme.sphere(0.0085, 6, 5), '#3a2a1c', Forme.placeSimple(0, 0.001, 0.026)]
]);
const z2BeeW = side => Forme.assembler([[Forme.boite(0.03, 0.002, 0.016), '#ffffff', Forme.placeSimple(side * 0.016, 0.012, 0.002)]]);
const z2Bee = Forme.enNombre(z2BeeGeo, 16),
  z2BeeL = Forme.enNombre(z2BeeW(1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.75 })),
  z2BeeR = Forme.enNombre(z2BeeW(-1), 16, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.75 }));
var Z2M = [
  z2Bee,
  z2BeeL,
  z2BeeR,
  z2Fox,
  z2Bear,
  z2Frog,
  z2Duck,
  z2Kid,
  z2Swan,
  z2Dolph,
  z2Bat,
  z2BatL,
  z2BatR,
  z2Owl,
  z2OwlL,
  z2OwlR,
  z2OwlH,
  z2OwlLid,
  z2Smoke
];
const okShore = q => {
  const h = Planete.altitude(q);
  return h > -0.006 && h < 0.03 && !Planete.estPolaire(q);
};
const okPond = q => {
  const h = Planete.altitude(q);
  return h < -0.005 && h > -0.05 && !Planete.estGelee(q) && !Planete.estPolaire(q);
};
const okDeep = q => Planete.altitude(q) < -0.04 && !Planete.estPolaire(q);

function czStart2() {
  czEnd2();
  for (let i = 0; i < 2; i++) {
    const c =
      Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.05) ||
      Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (c)
      betes.foxes.push(
        new Renard({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLES.fox, ph: rnd(0, 9), jump: 0 })
      );
  }
  {
    const c =
      Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.altitude(q) > 0.06) || Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (c)
      betes.bears.push(
        new Ours({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLES.bear, ph: rnd(0, 9), up: 0 })
      );
  }
  for (let g = 0; g < 3; g++) {
    const c = Sphere.chercherLieu(okShore);
    if (!c) continue;
    for (let i = 0; i < 4; i++) {
      const p = Sphere.autourDe(c, 0.03, okShore, 20) || c.clone();
      betes.frogs.push(
        new Grenouille({ p, p0: p.clone(), p1: p.clone(), head: Sphere.capAuHasard(p), home: c, t: rnd(0, 4), hop: -1, sc: TAILLES.frog })
      );
    }
  }
  for (let f = 0; f < 2; f++) {
    const c = Sphere.chercherLieu(okPond);
    if (!c) continue;
    const mom = new Cane({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLES.duck, dip: 0, ph: rnd(0, 9) });
    betes.ducks.push({
      kind: 'duck',
      mom,
      kids: Array.from(
        { length: f ? 3 : 4 },
        (_, i) =>
          new Caneton({ p: Sphere.decaler(c, 0.012 * (i + 1), rnd(0, TAU), new V3()), head: Sphere.capAuHasard(c), sc: 1.5, ph: rnd(0, 9) })
      )
    });
  }
  {
    const c = Sphere.chercherLieu(okPond);
    if (c) {
      const a = new Cygne({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLES.swan, dip: 0, ph: 0 });
      betes.ducks.push({
        kind: 'swan',
        mom: a,
        kids: [new Cygneau({ p: Sphere.decaler(c, 0.02, 1, new V3()), head: a.head.clone(), sc: TAILLES.swan * 0.95, ph: 2 })]
      });
    }
  }
  {
    const c = Sphere.chercherLieu(okDeep);
    if (c)
      betes.dolph.push({
        p: c,
        h: Sphere.capAuHasard(c),
        m: [0, 1, 2].map(i => ({ dx: (i - 1) * 0.055, dy: i === 1 ? 0.04 : -0.01, t: rnd(1, 6), dur: rnd(1, 1.3), p: c.clone() }))
      });
  }
  {
    const ok = t => t.amt >= 1.5 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p),
      t0 = pick(arbres.filter(t => ok(t) && Planete.bruitDeForet(t.p) > 0.03)) || pick(arbres.filter(ok));
    const t1 =
      t0 && (Sphere.plusProche(arbres, t0.p, 0.2, t => t !== t0 && ok(t) && t.p.dot(t0.p) < Math.cos(0.05)) || pick(arbres.filter(ok)));
    [t0, t1].forEach((t, i) => {
      if (t)
        betes.owls.push(
          new Chouette({ p: t.p.clone(), h: Sphere.capAuHasard(t.p), tree: t, from: t, st: 'perch', t: rnd(4, 12), k: 0, id: i })
        );
    });
  }
  czStart3();
}
function czEnd2() {
  if (!Z2M) return;
  betes.pack = null;
  if (zSpr) for (const z of zSpr) z.visible = false;
  for (const k of [
    'zz',
    'flock',
    'herds',
    'wolves',
    'bees',
    'fog',
    'foxes',
    'bears',
    'frogs',
    'ducks',
    'dolph',
    'bats',
    'owls',
    'bio',
    'glint',
    'smoke',
    'herons',
    'squirrels',
    'hogs',
    'carcass'
  ])
    betes[k] = [];
  betes.eagle = null;
  z3Reset();
  for (const m of Z2M) m.count = 0;
  z2Bio.geometry.setDrawRange(0, 0);
  z2Glint.geometry.setDrawRange(0, 0);
  z2Fog.geometry.setDrawRange(0, 0);
}
function czSim2(dt) {
  const C = contemplation.C;
  for (const f of betes.foxes) {
    if ((f.gr_g || f.gr_l) && grTient(f, dt)) continue;
    if (f.et && grandEte.bete(f, f.et, dt)) continue;
    if (f.ot && grandAutomne.renard(f, dt)) continue;
    if (f.rnj && petitsRiens.renard(f, dt)) continue;
    if (f.cra && caracteres.tenir('fox', f, dt)) continue;
    if (f.rg && f.rg.rn && f.rg.rn.k !== 'reve' && petitsRiens.on) {
      f.moving = 0;
      continue;
    }
    if (f.apprendreLeBond(dt)) continue;
    if (grandeNuitDHiver.on && cielDeGrandeNuit.renard(f, dt)) continue;
    const day = !Horloge.faitNuit(f.p) && f.p.dot(directionDuSoleil) > 0.25;
    if (f.st === 'pounce') {
      if (f.mouse && f.jump < 0.9 && f.jump + dt / 0.7 >= 0.9)
        lancerGerbe(0, f.p, ecosysteme.si === 3 ? ['#ffffff', '#eaf4ff'] : ['#8fbf5a', '#6f5a40'], 8, 0.6, 1.1, 0.8, 0.05, 3);
      f.jump += dt / 0.7;
      Animal.faireAvancer({ p: f.p, h: f.head }, 0.03, dt);
      if (f.jump >= 1) {
        f.mouse = 0;
        f.st = f.meal ? 'eat' : 'sit';
        f.t = f.meal ? 9 : rnd(1.5, 3);
        f.jump = 0;
        f.meal = 0;
      }
      continue;
    }
    if (f.st === 'eat') {
      f.moving = 0;
      if ((f.t -= dt) <= 0) f.st = 'sit';
      continue;
    }
    if (day && f.dormirAuTerrier(dt)) continue;
    if (day) {
      f.st = 'sleep';
      f.moving = 0;
      continue;
    }
    if (f.st === 'sleep') {
      f.st = 'sit';
      f.t = rnd(1, 3);
    }
    if (!f.kit && !f.mere && caracteres.tenir('fox', f, dt)) continue;
    f.cd = (f.cd || 0) - dt;
    if (f.st === 'hogSniff') continue;
    if (f.st === 'stalk' || f.st === 'listen') {
      f.muloter(dt);
      continue;
    }
    if (f.cd <= 0 && f.st !== 'chase' && Math.random() < dt * 0.4) {
      const v = Sphere.plusProche(betesDesPays.voles, f.p, 0.2, v => v.st === 'out' || v.st === 'up' || v.sub);
      if (v && (!vieDesPlantes.on || f.en < 0.9)) {
        f.st = 'stalk';
        f.vole = v;
        continue;
      }
    }
    if (f.st === 'chase') {
      const r = f.prey;
      f.t -= dt;
      if (!r || !r.alive || f.t <= 0) {
        f.st = 'sit';
        f.t = rnd(2, 4);
        f.cd = vieDesPlantes.on ? 8 + 25 * (f.en ?? 0.5) : rnd(25, 40);
        continue;
      }
      if (f.p.dot(r.p) > Math.cos(0.02)) {
        f.st = 'pounce';
        f.jump = 0;
        f.cd = vieDesPlantes.on ? 8 + 40 * (f.en ?? 0.5) : rnd(25, 40);
        r.stam = 2;
        if (Math.random() < (vieDesPlantes.on ? (lapins.length < 7 ? 0.06 : 0.75) : 0.35)) {
          r.alive = false;
          f.meal = 1;
          if (vieDesPlantes.on) {
            f.en = Math.min(1, (f.en ?? 0.5) + vegetationVivante.repas);
            vieDesPlantes.st.meal++;
          }
          contemplation.evenement('foxmeal', f.p);
        } else contemplation.evenement('chase', f.p);
        continue;
      }
      Animal.marcherVers(f, r.p, vieDesPlantes.on ? 0.056 : 0.036, dt, Planete.estTerre);
      continue;
    }
    if (f.cd <= 0 && Math.random() < dt * 0.5) {
      const r = Sphere.plusProche(lapins, f.p, vieDesPlantes.on ? 0.125 : 0.14, r => r.alive);
      if (r && (!vieDesPlantes.on || ((f.en ?? 0) < 0.92 && !f.leave))) {
        f.st = 'chase';
        f.prey = r;
        f.t = rnd(3.5, 5.5) + (vieDesPlantes.on ? 1.5 : 0);
        continue;
      }
    }
    if (f.st === 'sit') {
      f.moving = 0;
      if ((f.t -= dt) <= 0) {
        f.st = 'walk';
        f.tg = null;
      }
      continue;
    }
    if (!f.tg)
      f.tg =
        f.jouerAuRuisseau() ||
        f.allerJouer() ||
        vieDesPlantes.roder(f) ||
        Sphere.autourDe(f.hc, 0.14, Planete.convientAuxCerfs, 15) ||
        f.hc.clone();
    if (Animal.marcherVers(f, f.tg, 0.014, dt, Planete.convientAuxCerfs) || f.done) {
      f.done = false;
      f.tg = null;
      if (Math.random() < 0.4) {
        f.st = 'pounce';
        f.jump = 0;
      } else {
        f.st = 'sit';
        f.t = rnd(2, 6);
      }
    }
  }
  for (const b of betes.bears) {
    if (b.gr_g && grTient(b, dt)) continue;
    if (grandeNuitDHiver.on && grandeNuitDHiver.ours(b, dt)) continue;
    if (b.copierSaMere(dt)) continue;
    if ((ecosysteme.si === 3 && ecosysteme.f > 0.1) || (Horloge.faitNuit(b.p) && !b.ea && !eaMonte())) {
      b.st = 'sleep';
      b.moving = 0;
      b.ea = null;
      continue;
    }
    if (b.st === 'sleep') {
      b.st = 'walk';
      b.tg = null;
    }
    if (b.pecher(dt)) continue;
    if (b.st === 'stand') {
      b.moving = 0;
      if ((b.t -= dt) <= 0) b.st = 'walk';
      continue;
    }
    if (b.st === 'sniff') {
      b.moving = 0;
      if ((b.t -= dt) <= 0) {
        b.st = 'walk';
        b.tg = null;
      }
      continue;
    }
    if (b.st === 'toTree') {
      if (Animal.marcherVers(b, b.tg, 0.007, dt, q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q)) || b.done) {
        b.done = false;
        b.st = 'scratch';
        b.t = rnd(7, 11);
        contemplation.evenement('scratch', b.p);
        Carnet.remarquer('scratch', b.p);
        b.trouverDuMiel();
      }
      continue;
    }
    if (b.st === 'scratch') {
      const tr = b.tree;
      b.moving = 0;
      if (tr) {
        _zt.copy(b.p).sub(tr.p).addScaledVector(b.p, -b.p.dot(_zt));
        if (b.hive) _zt.negate();
        if (_zt.lengthSq() > 1e-12)
          b.head
            .lerp(_zt.normalize(), Math.min(1, dt * 3))
            .addScaledVector(b.p, -b.p.dot(b.head))
            .normalize();
        if (ecosysteme.si !== 3 && Math.random() < dt * 2.5)
          contemplation.drift.push({
            n: Sphere.decaler(tr.p, rnd(0, 0.012), rnd(0, TAU), new V3()),
            r: Planete.rayonDuSol(tr.p) + Dessin.cime(tr) * rnd(0.6, 1),
            t: 0,
            wind: Sphere.capAuHasard(tr.p).multiplyScalar(rnd(0.002, 0.006)),
            ph: rnd(0, 9),
            spin: rnd(2, 4),
            fall: -rnd(0.15, 0.3),
            size: 0.05,
            col: ecosysteme.si === 2 ? pick(['#e0892e', '#c9562a', '#f2c14e']) : pick(['#5aa83a', '#7cc24a', '#3f8a2e']),
            life: rnd(3, 5)
          });
      }
      if ((b.t -= dt) <= 0) {
        b.st = 'walk';
        b.tg = null;
        if (b.hive) {
          b.tg = Sphere.autourDe(b.p, 0.2, q => Planete.convientAuxCerfs(q) && q.dot(b.p) < Math.cos(0.12), 20);
          b.hive = null;
          b.hcd = rnd(140, 220);
        }
      }
      continue;
    }
    const bok = q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q) && !Planete.estDesert(q);
    if (b.st === 'toFish') {
      if (Animal.marcherVers(b, b.tg, 0.008, dt, bok) || b.done) {
        b.done = false;
        b.st = 'fish';
        b.t = rnd(12, 18);
        b.ft = 1.5;
      }
      continue;
    }
    if (b.st === 'fish') {
      b.moving = 0;
      b.swipe = Math.max(0, (b.swipe || 0) - dt);
      b.eatT = Math.max(0, (b.eatT || 0) - dt);
      if (!(b.eatT > 0) && (b.ft -= dt) <= 0) {
        b.ft = rnd(2, 4);
        const sea = Sphere.autourDe(b.p, 0.065, q => Planete.altitude(q) < -0.004, 26);
        if (sea) {
          const h = _zt.copy(b.p).sub(sea).addScaledVector(sea, -sea.dot(_zt)).normalize().clone();
          contemplation.fish.push({ p: sea, h, t: 0.35, dur: 1, hi: 0.35, c: pick(['#c9d6e3', '#ff9a3c']) });
          b.swipe = 0.6;
          if (Math.random() < 0.4) {
            b.eatT = 5;
            b.t = Math.max(b.t, 6);
            contemplation.evenement('bearfish', b.p);
            Carnet.remarquer('bearfish', b.p);
          }
        }
      }
      if ((b.t -= dt) <= 0) {
        b.st = 'walk';
        b.tg = b.hc.clone();
      }
      continue;
    }
    if (!b.tg) b.tg = Sphere.autourDe(b.hc, 0.13, Planete.convientAuxCerfs, 15) || b.hc.clone();
    if (Animal.marcherVers(b, b.tg, b.chase > 0 ? 0.017 : 0.007, dt, bok) || b.done) {
      b.done = false;
      b.tg = null;
      const hv = vieDesAbeilles.foret(b);
      if (hv) {
        b.st = 'toTree';
        b.tree = hv.tree;
        b.hive = hv;
        b.tg = hv.p.clone().addScaledVector(hv.o, 0.024).normalize();
        b.hcd = 60;
        continue;
      }
      const sh = ecosysteme.si !== 3 && Math.random() < (ecosysteme.si ? 0.4 : 0.28) && Sphere.autourDe(b.hc, 0.3, okShore, 40);
      const tr = !sh && Math.random() < 0.5 && Sphere.plusProche(arbres, b.p, 0.12, t => t.amt >= 1.5);
      if (sh) {
        b.st = 'toFish';
        b.tg = sh;
      } else if (tr) {
        b.st = 'toTree';
        b.tree = tr;
        b.tg = Sphere.decaler(tr.p, 0.007, rnd(0, TAU), new V3());
      } else if (Math.random() < 0.45) {
        b.st = 'stand';
        b.t = rnd(2.5, 4);
      } else {
        b.st = 'sniff';
        b.t = rnd(3, 7);
      }
    }
  }
  for (const f of betes.frogs) {
    if (grandPrintemps.on && grandPrintemps.chanter(f, dt)) continue;
    if (f.hop >= 0) {
      f.hop += dt / 0.45;
      const k = Math.min(1, f.hop);
      f.p.copy(f.p0).lerp(f.p1, k).normalize();
      if (f.bug && f.hop > 0.5) {
        sousBois.avaler(f);
      }
      if (f.hop >= 1) {
        f.hop = -1;
        if (Planete.altitude(f.p) < 0 && Math.random() < 0.7)
          lancerParticule(2, f.p.clone().multiplyScalar(R + 0.01), f.p, 0, 0, 0.8, 0.1, '#fff');
      }
      continue;
    }
    if ((f.t -= dt) <= 0) {
      f.t = rnd(1.5, 6);
      const q =
        sousBois.grenouille(f) || Sphere.autourDe(f.home, 0.035, q => Planete.altitude(q) > -0.012 && Planete.altitude(q) < 0.03, 10);
      if (q) {
        f.p0.copy(f.p);
        f.p1.copy(q);
        _zt.copy(q).addScaledVector(f.p, -f.p.dot(q));
        if (_zt.lengthSq() > 1e-12) f.head.copy(_zt.normalize());
        f.hop = 0;
      }
    }
  }
  for (const fam of betes.ducks) {
    const m = fam.mom;
    m.dip = Math.max(0, m.dip - dt);
    if (!m.tg || Animal.marcherVers(m, m.tg, fam.kind === 'swan' ? 0.005 : 0.006, dt, okPond) || m.done) {
      m.done = false;
      m.tg = Sphere.autourDe(m.home, 0.09, okPond, 15) || m.home.clone();
      if (fam.kind === 'duck' && Math.random() < 0.3) m.dip = 2;
    }
    pfCane(fam, dt);
    if (fam.kind === 'swan' && cygnesCoteACote.on) cygnesCoteACote.avancer(fam, dt);
    else
      fam.kids.forEach((k, i) => {
        const lead = fam.kind === 'swan' ? m : i ? fam.kids[i - 1] : m,
          want = fam.kind === 'swan' ? 0.04 : ecosysteme.si > 1 ? 0.034 : i ? 0.023 : 0.029;
        if (k.p.dot(lead.p) < Math.cos(want)) Animal.marcherVers(k, lead.p, fam.kind === 'swan' ? 0.006 : 0.0075, dt, () => true);
        else {
          k.moving = 0;
          if (fam.kind === 'swan') k.head.lerp(m.head, Math.min(1, dt)).addScaledVector(k.p, -k.p.dot(k.head)).normalize();
        }
      });
    if (Math.random() < dt * 0.5 && m.moving) lancerParticule(2, m.p.clone().multiplyScalar(R + 0.01), m.p, 0, 0, 1.4, 0.1, '#fff');
  }
  for (const pod of betes.dolph) {
    const ahead = _zt.copy(pod.p).addScaledVector(pod.h, 0.15).normalize();
    if (!okDeep(ahead) && !(pod.hunt && !(pod.out > 0))) Animal.faireTourner(pod, dt * (pod.hunt ? 1.8 : 1.1));
    else Animal.faireTourner(pod, Math.sin(T * 0.07) * dt * 0.1);
    Animal.faireAvancer(pod, 0.02, dt);
    _zx.crossVectors(pod.p, pod.h);
    for (const d of pod.m) {
      d.p.copy(pod.p).addScaledVector(pod.h, d.dy).addScaledVector(_zx, d.dx).normalize();
      const t0 = d.t;
      d.t -= dt;
      if (t0 > 0 && d.t <= 0) {
        lancerParticule(2, d.p.clone().multiplyScalar(R + 0.01), d.p, 0, 0, 1, 0.16, '#fff');
        Sons.bruit('plip', d.p);
      }
      if (d.t <= -d.dur) {
        d.t = rnd(2.5, 6.5);
        lancerGerbe(0, d.p.clone().addScaledVector(pod.h, 0.03).normalize(), ['#ffffff', '#cfe8ff'], 6, 0.3, 1.1, 0.6, 0.05, 3);
        lancerParticule(
          2,
          d.p
            .clone()
            .addScaledVector(pod.h, 0.03)
            .normalize()
            .multiplyScalar(R + 0.01),
          d.p,
          0,
          0,
          1.1,
          0.18,
          '#fff'
        );
        if (Math.random() < 0.07) contemplation.evenement('dolph', d.p);
      }
    }
  }
  z2Owls(dt);
  alarmes.vivre(dt);
}
/* le cygne : le cou se courbe, la tête plonge chercher les herbes, et le couple se salue */
function z2SwanPose(i, m, now) {
  const c = Math.sin(now * 0.21 + m.ph * 2),
    dip = m.moving ? 0 : clamp((c - 0.55) * 4, 0, 1),
    sal = clamp((-c - 0.8) * 6, 0, 1);
  rgSet(
    z2Swan,
    i,
    0,
    0,
    dip * 2.1 + sal * 0.35 * Math.sin(now * 5) + 0.05 * Math.sin(now * 0.9 + m.ph),
    Math.sin(now * 8) * (dip > 0.5 ? 0.6 : 0),
    (1 - dip) * 0.6 * Math.sin(now * 0.37 + m.ph)
  );
}
function czFrame2(rdt, now, vc, day) {
  const va = vanim,
    nightV = vc.dot(directionDuSoleil) < -0.08;
  let i = 0;
  for (const f of betes.foxes) {
    if (!f.vp) f.vp = f.p.clone();
    else Dessin.suivreLeSol(f.vp, f.p, Math.min(1, rdt * 6));
    const ph = va * 11 + f.ph,
      k = f.jump;
    if (f.st === 'sit') gjFace(f.p, f.head);
    const run = f.st === 'chase',
      slp = f.st === 'sleep',
      q = {
        g: run || f.st === 'pounce' || f.st === 'roule' || (f.st === 'plonge' && f.pl < 0.8) ? 1 : 0,
        as: f.st === 'sit' ? 1 : 0,
        f: slp ? 1 : f.st === 'stalk' ? 0.35 : 0,
        h: slp
          ? 0.5
          : f.st === 'eat'
            ? 1.25 + 0.12 * Math.sin(now * 6)
            : f.sniff
              ? 1.1 + 0.08 * Math.sin(now * 13)
              : f.st === 'stalk'
                ? 0.35
                : f.st === 'listen'
                  ? 0.25
                  : f.st === 'oreille'
                    ? 0.55 + 0.12 * Math.sin(now * 2.6)
                    : f.st === 'sit'
                      ? 0.28
                      : 0.1,
        y: slp
          ? 1.5
          : f.moving || f.st === 'eat'
            ? 0
            : f.st === 'listen' || f.st === 'oreille'
              ? 0.5 * Math.sin(now * 1.3 + f.ph)
              : Dessin.regardVague(now, f.ph, 0.8),
        tp: run ? 0.15 : f.st === 'sit' ? -0.5 : slp ? 0 : -0.15
      },
      r = gestes.etape(f, rdt, 0.16 * f.sc, q);
    const lift =
        (f.st === 'pounce'
          ? Math.sin(Math.PI * k) * 0.28
          : run
            ? Math.abs(Math.sin(r.ph * 0.5)) * 0.05
            : Math.abs(Math.sin(r.ph)) * 0.02 * r.a) -
        r.f * 0.115 * f.sc,
      pitch =
        f.st === 'plonge'
          ? f.inclinaisonDuPlongeon()
          : f.st === 'pounce'
            ? f.mouse
              ? k < 0.5
                ? -0.9 * (1 - k * 2)
                : (k - 0.5) * 3.4
              : (k - 0.5) * 1.6
            : 0;
    Dessin.repereEn(
      f.vp,
      Dessin.tourDeFace(f.vp, f.head),
      Planete.rayonDuSol(f.vp) + lift * (f.mouse ? 1.5 : 1) + f.hauteurDeLaCulbute() + (f.st === 'plonge' ? f.hauteurDuPlongeon() : 0),
      f.sc,
      pitch,
      f.roulerParTerre() + (f.st === 'plonge' && f.pl > 0.16 && f.pl < 0.74 ? 0.16 * Math.sin(now * 11) : 0),
      0,
      slp ? 1 + 0.03 * Math.sin(now * 1.4 + f.ph) : 1
    );
    gestesJustes.poserEn(
      z2Fox,
      i,
      r,
      slp
        ? -2.1
        : f.st === 'plonge'
          ? 0.7 * Math.sin(now * 15)
          : f.st === 'stalk'
            ? 0.35 * Math.sin(now * 5)
            : f.moving
              ? 0.15 * Math.sin(r.ph)
              : 0.3 * Math.sin(now * 1.1 + f.ph)
    );
    z2Fox.setMatrixAt(i++, _zM);
  }
  z2Fox.count = i;
  i = 0;
  for (const b of betes.bears) {
    if (b.tan) {
      b.vp = b.p.clone();
      continue;
    }
    if (!b.vp) b.vp = b.p.clone();
    else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 6));
    b.up += ((b.st === 'stand' || b.st === 'scratch' ? 1 : 0) - b.up) * Math.min(1, rdt * 2.5);
    const slp = b.st === 'sleep',
      r = gestes.etape(b, rdt, 0.21 * b.sc, {
        f: slp ? 1 : 0,
        h: slp
          ? 0.6
          : b.st === 'sniff'
            ? 0.95 + 0.1 * Math.sin(now * 5)
            : b.st === 'fish'
              ? b.eatT > 0
                ? 1.1 + 0.1 * Math.sin(now * 7)
                : 0.5 - (b.swipe || 0) * 0.5
              : b.up > 0.3
                ? 0.5
                : 0.15,
        y: slp ? 0.8 : b.moving ? 0.12 * Math.sin(b.rg ? b.rg.ph : 0) : Dessin.regardVague(now, b.ph, 0.6),
        g: b.chase > 0 || b.st === 'roule' ? 1 : 0
      });
    r.mg = b.st === 'sniff';
    Dessin.repereEn(
      b.vp,
      Dessin.tourDeFace(b.vp, b.head),
      Planete.rayonDuSol(b.vp) - r.f * 0.13 * b.sc + b.hauteurDeLaCulbute() * 1.4,
      b.sc,
      -1.05 * b.up + (b.st === 'fish' ? 0.1 - (b.swipe || 0) * 0.3 : 0),
      b.moving
        ? Math.sin(r.ph) * 0.07
        : b.st === 'fish'
          ? Math.sin((b.swipe || 0) * 10) * 0.2
          : b.st === 'scratch'
            ? Math.sin(now * 6 + b.ph) * 0.2
            : b.st === 'roule'
              ? b.roulerParTerre()
              : b.up * Math.sin(now * 1.5) * 0.08,
      0,
      slp ? 0.97 + 0.04 * Math.sin(now * 1.1 + b.ph) : 1
    );
    gestesJustes.poserEn(z2Bear, i, r);
    z2Bear.setMatrixAt(i++, _zM);
  }
  z2Bear.count = i;
  i = 0;
  if (ecosysteme.si !== 3)
    for (const f of betes.frogs) {
      const k = f.hop >= 0 ? Math.min(1, f.hop) : 0,
        land = Planete.altitude(f.p) > 0;
      f.dormirDansLaVase(rdt, now);
      {
        const ng = !land && f.hop < 0,
          d = f.hop >= 0 ? Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0;
        rgSet(
          z2Frog,
          i,
          f.hop >= 0 ? -0.9 : -0.9 + (ng ? Math.sin(now * 3 + f.t) : 0),
          f.hop >= 0 ? 0.3 + 1.1 * d : ng ? 0.5 : 0,
          f.hop >= 0 ? -0.4 * d : 0,
          0,
          f.hop >= 0 ? 0 : Dessin.regardVague(now, f.t || 0, 0.5),
          f.hop >= 0 || ng ? 0 : 0.75,
          1
        );
      }
      z2Frog.setMatrixAt(i++, _zM);
    }
  z2Frog.count = i;
  let di = 0,
    ki = 0,
    si = 0;
  for (const fam of betes.ducks) {
    const m = fam.mom,
      bob = R + 0.012 * Math.sin(now * 2 + m.ph);
    if (fam.kind === 'swan') {
      Dessin.repereEn(m.p, Dessin.tourDeFace(m.p, m.head), bob, m.sc, 0, Math.sin(now + 1) * 0.04);
      if (si < 4) {
        z2SwanPose(si, m, now);
        z2Swan.setMatrixAt(si++, _zM);
      }
    } else {
      Dessin.repereEn(
        m.p,
        Dessin.tourDeFace(m.p, m.head),
        bob,
        m.sc,
        m.dip > 0 ? 1.15 * Math.sin(Math.PI * Math.min(1, (2 - m.dip) / 2)) : 0,
        Math.sin(now * 1.3) * 0.05
      );
      if (di < 6) {
        rgSet(
          z2Duck,
          di,
          0,
          0,
          0.15 * Math.max(0, Math.sin(now * 5 + m.ph)) * (m.moving ? 1 : 0.2),
          Math.sin(now * 9) * (Math.sin(now * 0.5 + m.ph) > 0.8 ? 0.8 : 0),
          m.moving ? 0 : Dessin.regardVague(now, m.ph, 1)
        );
        z2Duck.setMatrixAt(di++, _zM);
      }
    }
    for (const k of fam.kids) {
      Dessin.repereEn(
        k.p,
        Dessin.tourDeFace(k.p, k.head),
        R + 0.01 * Math.sin(now * 2.6 + k.ph),
        fam.kind === 'swan' ? k.sc : ecosysteme.si === 0 ? 1.05 + ecosysteme.f * 0.4 : 1.5,
        k.plongerLaTete(now),
        Math.sin(now * 2 + k.ph) * 0.08
      );
      if (fam.kind === 'swan') {
        if (si < 4) {
          z2SwanPose(si, k, now);
          z2Swan.setMatrixAt(si++, _zM);
        }
      } else if (ki < 12) {
        if (ecosysteme.si <= 1) z2Kid.setMatrixAt(ki++, _zM);
        else if (di < 6) {
          Dessin.repereEn(k.p, Dessin.tourDeFace(k.p, k.head), R + 0.01 * Math.sin(now * 2.6 + k.ph), 1.4, 0, 0);
          rgSet(z2Duck, di, 0, 0, 0, 0, Dessin.regardVague(now, k.ph, 0.7));
          z2Duck.setMatrixAt(di++, _zM);
        }
      }
    }
  }
  z2Duck.count = di;
  z2Kid.count = ki;
  z2Swan.count = si;
  i = 0;
  for (const pod of betes.dolph)
    for (const d of pod.m) {
      const k = d.t < 0 ? clamp(-d.t / d.dur, 0, 1) : -1,
        r = k >= 0 ? R - 0.12 + Math.sin(Math.PI * k) * 0.85 : R - (pod.hunt ? 0.1 : 0.22);
      Dessin.repereEn(
        d.p,
        Dessin.tourDeFace(d.p, pod.h),
        r,
        1.4,
        k >= 0 ? (k - 0.5) * 2.4 : 0.02 * Math.sin(now + d.dx * 40),
        k >= 0 ? Math.sin(k * 6) * 0.15 : 0
      );
      rgSet(z2Dolph, i, -now * (pod.hunt ? 11 : 7) + d.dx * 60, 0.07, 0, 0);
      z2Dolph.setMatrixAt(i++, _zM);
    }
  z2Dolph.count = i;
  /* chauves-souris au crépuscule */
  const batWant = (contemplation.C.crep || (nightV && contemplation.C.nuit)) && ecosysteme.si !== 3 ? (SUR_TELEPHONE ? 6 : 10) : 0;
  if (betes.bats.length < batWant && Math.random() < rdt * 3) {
    const q = Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) > 0.01 && !Planete.estPolaire(q), 8);
    if (q) betes.bats.push({ p: q, h: Sphere.capAuHasard(q), t: 0, life: rnd(20, 40), alt: rnd(0.4, 1.1), ph: rnd(0, 9), k: 0 });
  }
  i = 0;
  for (const b of betes.bats) {
    b.t += rdt;
    b.turn = (b.turn || 0) + (rnd(-1, 1) * 14 - (b.turn || 0)) * rdt * 2;
    Animal.faireTourner(b, b.turn * rdt);
    Animal.faireAvancer(b, 0.035, rdt);
    const gone = b.t > b.life || !batWant || b.p.dot(vc) < Math.cos(0.5);
    b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1);
    if (gone && b.k <= 0) b.dead = true;
    if (i >= 10) continue;
    const fl = Math.sin(now * 26 + b.ph) * 1.1;
    Dessin.repereEn(
      b.p,
      Dessin.tourDeFace(b.p, b.h),
      gfHaut(b, b.alt) + 0.1 * Math.sin(now * 3 + b.ph),
      1.4 * b.k,
      0,
      Math.sin(now * 5 + b.ph) * 0.3
    );
    z2Bat.setMatrixAt(i, _zM);
    Dessin.aile(z2BatL, i, 1, fl, 0);
    Dessin.aile(z2BatR, i, -1, fl, 0);
    i++;
  }
  betes.bats = betes.bats.filter(b => !b.dead);
  z2Bat.count = z2BatL.count = z2BatR.count = i;
  i = 0;
  z2OwlFrame(rdt, now);
  /* fumée des cheminées : le soir, la nuit, l'hiver */
  const smokeOn = ecosysteme.si === 3 || ecosysteme.si === 2 || contemplation.C.crep || contemplation.C.nuit || contemplation.C.aube;
  if (smokeOn && (betes.smT -= rdt) <= 0) {
    betes.smT = 0.35;
    for (const c of colonies) {
      if (c.p.dot(vc) < Math.cos(0.6) || betes.smoke.length >= 60) continue;
      const hs = c.blds.filter(b => b.t === 'maison');
      if (!hs.length) continue;
      const src = pick(hs).p,
        top = 0.55;
      betes.smoke.push({
        p: src.clone(),
        r: Planete.rayonDuSol(src) + top,
        t: 0,
        life: rnd(3.5, 5),
        w: Sphere.capAuHasard(src).multiplyScalar(0.006),
        s: rnd(0.035, 0.05)
      });
    }
  }
  i = 0;
  for (const s of betes.smoke) {
    s.t += rdt;
    if (s.t > s.life) continue;
    const k = s.t / s.life;
    s.r += rdt * 0.22;
    s.p.addScaledVector(s.w, rdt).normalize();
    const sc = s.s * (1 + k * 2.4) * (k > 0.8 ? (1 - k) / 0.2 : 1);
    _zR.makeScale(sc, sc, sc).setPosition(_zp.copy(s.p).multiplyScalar(s.r));
    z2Smoke.setMatrixAt(i++, _zR);
  }
  betes.smoke = betes.smoke.filter(s => s.t <= s.life);
  z2Smoke.count = i;
  /* plancton lumineux (nuit) et reflets du soleil (jour) sur la mer */
  const pts = (arr, mesh, want, spawn, upd) => {
    if (arr.length < want && Math.random() < rdt * 20) {
      const o = spawn();
      if (o) arr.push(o);
    }
    const P = mesh.geometry.attributes.position.array,
      Cc = mesh.geometry.attributes.color.array;
    let n = 0;
    for (const o of arr) {
      o.t += rdt;
      if (o.t > o.life || n >= want + 10) {
        o.dead = true;
        continue;
      }
      const [r, b, cr, cg, cb] = upd(o);
      P[n * 3] = o.p.x * r;
      P[n * 3 + 1] = o.p.y * r;
      P[n * 3 + 2] = o.p.z * r;
      Cc[n * 3] = cr * b;
      Cc[n * 3 + 1] = cg * b;
      Cc[n * 3 + 2] = cb * b;
      n++;
    }
    mesh.geometry.setDrawRange(0, n);
    mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.color.needsUpdate = true;
    return arr.filter(o => !o.dead);
  };
  betes.bio = pts(
    betes.bio,
    z2Bio,
    nightV ? (SUR_TELEPHONE ? 36 : 60) : 0,
    () => {
      const q = Sphere.autourDe(
        vc,
        0.35,
        q => {
          const h = Planete.altitude(q);
          return h < -0.003 && h > -0.06 && !Planete.estGelee(q);
        },
        6
      );
      return q && { p: q, t: 0, life: rnd(4, 8), ph: rnd(0, 9) };
    },
    o => [R + 0.015, Math.sin((Math.PI * o.t) / o.life) * (0.55 + 0.45 * Math.sin(now * 3 + o.ph)), 0.25, 0.9, 1]
  );
  betes.glint = pts(
    betes.glint,
    z2Glint,
    day ? (SUR_TELEPHONE ? 25 : 45) : 0,
    () => {
      const q = Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) < -0.01 && !Planete.estGelee(q) && q.dot(directionDuSoleil) > 0.35, 6);
      return q && { p: q, t: 0, life: rnd(0.4, 1.2), ph: rnd(0, 9) };
    },
    o => [R + 0.02, Math.sin((Math.PI * o.t) / o.life) * 0.9, 1, 1, 0.9]
  );
  /* abeilles : les jours de printemps et d'été, autour des fleurs */
  const beeWant = day && ecosysteme.si <= 1 && !contemplation.C.rain ? (SUR_TELEPHONE ? 8 : 16) : 0;
  if (betes.bees.length < beeWant && Math.random() < rdt * 3) {
    const g = Sphere.plusProche(herbes, vc, 0.3, g => g.bloom > 0 && g.amount > 0.2 && Math.random() < 0.3),
      f5 = reveries.plusProche(vc, 0.28),
      a = f5
        ? f5.p.clone()
        : g
          ? g.p.clone()
          : Sphere.autourDe(
              vc,
              0.28,
              q => {
                const h = Planete.altitude(q);
                return h > NIVEAU_DES_TERRES && h < 0.1 && !Planete.estPolaire(q) && !Planete.estDesert(q);
              },
              8
            );
    if (a)
      for (let n = Math.floor(rnd(1, 4)); n > 0 && betes.bees.length < beeWant; n--) {
        const fx = plAutre(a, 0.1),
          a2 = fx ? fx.p.clone() : Sphere.decaler(a, rnd(0.012, 0.04), rnd(0, TAU), new V3());
        betes.bees.push({
          a: a2,
          fl: fx,
          ft: fx ? flTop(fx) : 0,
          q: a2.clone(),
          h: Sphere.capAuHasard(a2),
          ph: rnd(0, 9),
          w: rnd(0.9, 1.6) * (Math.random() < 0.5 ? 1 : -1),
          t: 0,
          life: rnd(18, 35),
          k: 0,
          hop: rnd(2, 5)
        });
        if (fx) plPrend(fx, betes.bees[betes.bees.length - 1]);
      }
  }
  i = 0;
  for (const b of betes.bees) {
    b.t += rdt;
    const gone = b.t > b.life || !beeWant || b.a.dot(vc) < Math.cos(0.5);
    b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1);
    if (gone && b.k <= 0) {
      b.dead = true;
      continue;
    }
    if (b.angry) {
      b.a.copy(b.angry.p);
      if (b.angry.st !== 'scratch' && b.life - b.t > 2) b.life = b.t + 2;
    } else if ((b.hop -= rdt) <= 0 || (b.fl && !plPrend(b.fl, b))) {
      b.hop = rnd(2, 5);
      const f = plAutre(b.a, 0.09, b, b.fl);
      if (f) {
        plPrend(f, b);
        b.fl = f;
        b.a = f.p.clone();
        b.ft = flTop(f);
      } else {
        b.ft = 0;
        b.fl = null;
        const g = Sphere.plusProche(herbes, b.a, 0.05, g => g.amount > 0.1 && g.p.dot(b.a) < 0.99999);
        if (g) b.a = g.p.clone();
      }
    }
    const ang = now * b.w * 2.2 + b.ph,
      rr = b.angry
        ? 0.016 + 0.008 * Math.sin(now * 2.3 + b.ph)
        : b.ft
          ? 0.0045 + 0.003 * Math.sin(now * 1.7 + b.ph)
          : 0.008 + 0.004 * Math.sin(now * 1.7 + b.ph);
    Sphere.repere(b.a);
    const np = _zp
      .copy(b.a)
      .addScaledVector(_b1, Math.cos(ang) * rr)
      .addScaledVector(_b2, Math.sin(ang) * rr)
      .normalize();
    _zt.copy(np).sub(b.q);
    if (_zt.lengthSq() > 1e-12) b.h.copy(_zt).normalize();
    b.q.lerp(np, Math.min(1, rdt * 4)).normalize();
    if (i >= 16) continue;
    Dessin.repereEn(
      b.q,
      b.h,
      Planete.rayonDuSol(b.q) +
        (b.angry
          ? 0.22 + 0.07 * Math.sin(now * 3.1 + b.ph * 3)
          : b.ft
            ? b.ft + 0.02 + 0.02 * Math.sin(now * 2.3 + b.ph * 3)
            : 0.09 + 0.04 * Math.sin(now * 2.3 + b.ph * 3)),
      2.6 * b.k,
      0,
      Math.sin(now * 9 + b.ph) * 0.15
    );
    z2Bee.setMatrixAt(i, _zM);
    const fl = Math.sin(now * 60 + b.ph) * 0.8;
    Dessin.aile(z2BeeL, i, 1, fl, 0);
    Dessin.aile(z2BeeR, i, -1, fl, 0);
    i++;
  }
  betes.bees = betes.bees.filter(b => !b.dead);
  z2Bee.count = z2BeeL.count = z2BeeR.count = i;
  /* la pluie ride la mer */
  for (const st of averses)
    if (st.raining && st.p.dot(vc) > Math.cos(0.55)) {
      let n = rdt * (performances.lowFx ? 3 : 8);
      while (n > 1 || Math.random() < n) {
        n--;
        const q = Sphere.autourDe(st.p, 0.13, q => Planete.altitude(q) < -0.004 && !Planete.estGelee(q), 2);
        if (q) lancerParticule(2, q.clone().multiplyScalar(R + 0.01), q, 0, 0, 0.7, 0.06, '#fff');
      }
    }
  /* brume du matin, couchée dans les vallées */
  betes.fog = pts(
    betes.fog,
    z2Fog,
    contemplation.C.aube && ecosysteme.si !== 1 ? (SUR_TELEPHONE ? 22 : 34) : 0,
    () => {
      const q = Sphere.autourDe(
        vc,
        0.32,
        q => {
          const h = Planete.altitude(q);
          return h > NIVEAU_DES_TERRES && h < 0.045 && !Planete.estPolaire(q) && !Planete.estDesert(q);
        },
        6
      );
      return q && { p: q, t: 0, life: rnd(8, 14), ph: rnd(0, 9), w: Sphere.capAuHasard(q).multiplyScalar(0.004) };
    },
    o => {
      o.p.addScaledVector(o.w, rdt).normalize();
      const b = Math.sin((Math.PI * o.t) / o.life) * 0.13;
      return [Planete.rayonDuSol(o.p) + 0.12 + o.t * 0.006, b, 1, 1, 1.05];
    }
  );
  czFrame3(rdt, now);
  for (const m of Z2M) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
function czCtx2(C, vc) {
  const near = (L, a) => L.some(e => e.p.dot(vc) > Math.cos(a));
  Object.assign(C, {
    fox: near(betes.foxes, 0.35),
    bear: near(betes.bears, 0.35) && ecosysteme.si !== 3,
    frog: ecosysteme.si !== 3 && near(betes.frogs, 0.3),
    duck: betes.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(0.35)),
    swan: betes.ducks.some(f => f.kind === 'swan' && f.mom.p.dot(vc) > Math.cos(0.35)),
    dolph: near(betes.dolph, 0.45),
    bat: betes.bats.length > 2,
    owl: betes.owls.some(o => o.st === 'fly' && o.p.dot(vc) > Math.cos(0.4)),
    bio: betes.bio.length > 10,
    glint: betes.glint.length > 10,
    smoke: betes.smoke.length > 6,
    bee: betes.bees.length > 3,
    fog: betes.fog.length > 10,
    sheep: betes.flock.some(s => s.p.dot(vc) > Math.cos(0.3)),
    lamb: betes.flock.some(s => s.lamb && s.p.dot(vc) > Math.cos(0.3)),
    wolf: betes.wolves.some(w => w.p.dot(vc) > Math.cos(0.35)),
    hunt: z2Hunting() && betes.pack.st === 'hunt' && betes.wolves.some(w => w.p.dot(vc) > Math.cos(0.45)),
    rainsea: C.rain && C.sea,
    rabbit: lapins.some(r => r.alive && r.p.dot(vc) > Math.cos(0.3)),
    crow: corbeaux.some(k => k.p.dot(vc) > Math.cos(0.35)),
    beaver: castors.some(b => b.p.dot(vc) > Math.cos(0.35)),
    eagle: !!betes.eagle && betes.eagle.p.dot(vc) > Math.cos(0.4),
    heron: betes.herons.some(h => h.p.dot(vc) > Math.cos(0.3)),
    squirrel: betes.squirrels.some(q => q.p.dot(vc) > Math.cos(0.3)),
    hog: betes.hogs.some(g => g.st !== 'sleep' && g.p.dot(vc) > Math.cos(0.3)),
    carcass: betes.carcass.some(c => c.p.dot(vc) > Math.cos(0.3)),
    bf: contemplation.bf.length > 3,
    kids: ecosysteme.si <= 1 && betes.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(0.35))
  });
  czCtx5(C, vc);
}
function czPOIs2(L) {
  for (const pod of betes.dolph) L.push({ k: 'dolph', p: pod.p, d: 17, w: 3 });
  for (const h of betes.herds) if (h.lead) L.push({ k: 'flock', p: h.lead.p, d: 16, w: 1.8 });
  if (betes.pack && betes.wolves[0]) {
    const st = betes.pack.st;
    L.push({ k: 'wolf', p: betes.wolves[0].p, d: st === 'hunt' ? 17.5 : 16, w: { hunt: 9, feast: 3, howl: 5, roam: 1.6, rest: 0.6 }[st] });
  }
  for (const f of betes.ducks) L.push({ k: f.kind, p: f.mom.p, d: 15, w: 2 });
  for (const f of betes.foxes) if (f.st !== 'sleep') L.push({ k: 'fox', p: f.p, d: 15, w: f.st === 'chase' ? 6 : 2 });
  for (const b of betes.bears) if (b.st !== 'sleep') L.push({ k: 'bear', p: b.p, d: 15.5, w: b.st === 'fish' ? 4 : 2 });
  for (const o of betes.owls) if (o.st === 'fly') L.push({ k: 'owl', p: o.p, d: 16, w: 3 });
  const E = betes.eagle;
  if (E)
    L.push({
      k: 'eagle',
      p: E.p,
      d: 17.5,
      w: { dive: 8, carry: 4, scav: 6, flee: 5, fish: 9, steal: 10, eat: 4, perch: 2 }[E.st] || (E.mob > 0.5 ? 8 : 1.2)
    });
  for (const h of betes.herons) L.push({ k: 'heron', p: h.p, d: 15, w: h.st === 'fly' ? 3 : 1.4 });
  for (const q of betes.squirrels)
    L.push({ k: 'squirrel', p: q.p, d: 14.5, w: q.st === 'ground' || q.st === 'run' || q.chat > 0 ? 2.5 : 0.6 });
  for (const g of betes.hogs) if (g.st !== 'sleep') L.push({ k: 'hog', p: g.p, d: 14.5, w: g.st === 'curl' ? 7 : 1.6 });
  for (const c of betes.carcass)
    L.push({
      k: 'carcass',
      p: c.p,
      d: 15.5,
      w: corbeaux.some(k => k.cz && k.cz.job === 'scav' && k.cz.on) || (E && E.st === 'scav') ? 6 : 1
    });
  for (const k of corbeaux) if (k.cz && k.cz.on && k.cz.job === 'ride') L.push({ k: 'ride', p: k.p, d: 14.5, w: 5 });
  if (corbeaux.some(k => k.cz && k.cz.job === 'mob')) {
    const k = corbeaux.find(k => k.cz && k.cz.job === 'mob');
    L.push({ k: 'mob', p: k.p, d: 17.5, w: 8 });
  }
  czPOIs5(L);
}
function czLook2() {
  const SST = {
      graze: 'broute',
      walk: 'suit le troupeau',
      idle: 'regarde passer le temps',
      rest: 'dort, serré contre les autres',
      flee: 'détale !'
    },
    WST = {
      drink: 'boit à la rivière',
      rest: 'somnole avec la meute',
      roam: 'suit la meute',
      hunt: 'chasse',
      feast: 'mange',
      howl: 'chante à la lune'
    };
  return [
    ...betes.flock.map(x => ({
      k: 'sheep',
      p: x.p,
      t: x.lamb
        ? x.st === 'rest'
          ? 'Un agneau dort contre sa mère'
          : 'Un agneau, tout neuf'
        : x.goal && x.st === 'walk'
          ? 'Ce mouton a une idée de pré. Les autres suivront peut-être'
          : x.al > 0 && x.gen > 0
            ? 'Il n’a pas vu le loup : il a vu les autres courir'
            : `Un mouton ${SST[x.st] || 'broute'}`
    })),
    ...betes.wolves.map(w => ({
      k: 'wolf',
      p: w.p,
      t:
        betes.pack && betes.pack.st === 'hunt' && betes.pack.ph === 'stalk'
          ? betes.pack.ring
            ? 'Les loups ont fermé le cercle'
            : 'Un loup s’approche, ventre au sol'
          : `Un loup ${WST[betes.pack ? betes.pack.st : 'rest']}`
    })),
    ...betes.foxes.map(f => ({
      k: 'fox',
      p: f.p,
      t:
        f.st === 'sleep'
          ? 'Un renard dort, roulé en boule'
          : f.st === 'pounce'
            ? f.mouse
              ? 'Le renard plonge le museau dans l’herbe'
              : 'Un renard bondit sur une souris imaginaire'
            : f.st === 'listen'
              ? 'Le renard écoute, la tête penchée : un mulot ?'
              : f.st === 'stalk'
                ? 'Le renard avance à pas de velours'
                : 'Un renard, museau au vent'
    })),
    ...betes.bears.map(b => ({
      k: 'bear',
      p: b.p,
      t: b.ea
        ? b.raconterSaPeche()
        : b.st === 'sleep'
          ? ecosysteme.si === 3
            ? 'Un ours hiberne. Chut.'
            : 'Un ours ronfle doucement'
          : b.st === 'stand'
            ? 'Un ours se dresse pour humer l’air'
            : 'Un ours flâne'
    })),
    ...betes.frogs.map(f => ({
      k: 'frog',
      p: f.p,
      t: f.chT > 1 ? 'Une rainette chante, puis laisse chanter l’autre' : 'Une grenouille, très sérieuse'
    })),
    ...betes.ducks.flatMap(f => [
      {
        k: f.kind,
        p: f.mom.p,
        t:
          f.kind === 'swan'
            ? 'Un cygne glisse sans effort'
            : f.mom.dip > 0
              ? 'Une cane plonge la tête : on ne voit plus que sa queue'
              : 'Une cane et ses petits'
      },
      ...f.kids.map(k => ({
        k: f.kind,
        p: k.p,
        t: f.kind === 'swan' ? 'Son compagnon, jamais loin' : ecosysteme.si <= 1 ? 'Un caneton suit le mouvement' : 'Un jeune canard'
      }))
    ]),
    ...betes.dolph.flatMap(p =>
      p.m.map(d => ({ k: 'dolph', p: d.p, t: p.hunt ? 'Un dauphin charge le banc de sardines' : 'Un dauphin joue avec les vagues' }))
    ),
    ...betes.owls.map(o => ({
      k: 'owl',
      p: o.p,
      t:
        o.st === 'swoop'
          ? 'La chouette fond sur un mulot, sans un bruit'
          : o.st === 'pounce'
            ? o.got
              ? 'La chouette couvre sa proie de ses ailes'
              : 'Raté ! Le mulot a filé'
            : o.st === 'fly'
              ? o.prey
                ? 'La chouette rapporte un mulot au perchoir'
                : 'Une chouette vole sans un bruit'
              : o.eat > 0
                ? 'La chouette avale son mulot, tout rond'
                : o.hoot > 0
                  ? 'Hou… hou-hou-houuu : la chouette chante'
                  : o.look
                    ? 'La chouette fixe quelque chose dans l’herbe'
                    : Horloge.faitNuit(o.p)
                      ? 'Une chouette guette, la tête qui tourne'
                      : 'Une chouette dort, les yeux fermés'
    })),
    ...betes.bats.map(b => ({ k: 'bat', p: b.p, t: 'Une chauve-souris zigzague' })),
    ...betes.bees.map(b => ({ k: 'bee', p: b.q || b.a, t: 'Une abeille butine' })),
    ...contemplation.bf.map(b => ({ k: 'bf', p: b.p, t: b.land > 0 ? 'Un papillon se repose sur une fleur' : 'Un papillon vagabonde' })),
    ...czLook5(),
    ...corbeaux.map(k => ({
      k: 'crow',
      p: k.p,
      t:
        {
          ride: k.cz && k.cz.on ? 'Un corbeau voyage sur le dos d’un mouton' : 'Un corbeau vise un dos de mouton',
          forage: 'Un corbeau picore derrière le troupeau',
          scav: 'Un corbeau se sert dans les restes',
          wait: 'Un corbeau attend que les loups s’en aillent',
          mob: 'Un corbeau houspille un plus gros que lui',
          goTree: 'Un corbeau rentre à son arbre'
        }[k.cz && k.cz.job] || 'Un corbeau, l’œil vif'
    })),
    ...(betes.eagle
      ? [
          {
            k: 'eagle',
            p: betes.eagle.p,
            t:
              {
                soar: 'Un aigle tourne en silence, très haut',
                dive: 'L’aigle pique !',
                carry: betes.eagle.cargo === 'f' ? 'L’aigle emporte un poisson dans ses serres' : 'L’aigle emporte sa proie',
                eat: 'L’aigle mange, ailes déployées sur sa proie',
                perch: betes.eagle.pr > 0 ? 'L’aigle se lisse les plumes' : 'L’aigle se repose et surveille son domaine',
                toPerch: 'L’aigle descend se poser',
                fish: 'L’aigle fond sur l’eau, serres en avant',
                steal: 'L’aigle fonce sur la loutre et son poisson',
                climb: 'L’aigle reprend de la hauteur',
                flee: 'L’aigle s’enfuit, poursuivi par les corbeaux',
                scav: 'L’aigle s’invite au festin',
                roost: 'L’aigle dort en haut d’un arbre'
              }[betes.eagle.st] || 'Un aigle'
          }
        ]
      : []),
    ...betes.herons.map(h => ({
      k: 'heron',
      p: h.p,
      t:
        h.st === 'fly'
          ? 'Un héron s’envole, cou replié'
          : h.sleep
            ? 'Un héron dort sur une patte'
            : h.st === 'strike' || h.st === 'swallow'
              ? 'Le héron harponne un poisson'
              : 'Un héron, immobile, guette'
    })),
    ...betes.squirrels.map(q => ({
      k: 'squirrel',
      p: q.p,
      t:
        q.chat > 0
          ? 'Un écureuil peste du haut de son arbre'
          : q.st === 'ground'
            ? q.dig > 0
              ? ecosysteme.si === 2
                ? 'Un écureuil enterre une noisette'
                : 'Un écureuil fouille la mousse'
              : 'Un écureuil furète'
            : q.st === 'top'
              ? 'Un écureuil, la queue en panache'
              : 'Un écureuil file le long du tronc'
    })),
    ...betes.hogs.map(g => ({
      k: 'hog',
      p: g.p,
      t:
        g.st === 'curl'
          ? 'Un hérisson s’est mis en boule'
          : g.st === 'sleep'
            ? 'Un hérisson dort sous les feuilles'
            : g.ant && g.near
              ? 'Un hérisson lèche les fourmis, une par une'
              : g.st === 'sniff'
                ? 'Un hérisson renifle un ver de terre'
                : 'Un hérisson trottine'
    }))
  ];
}
HAIKUS.push(
  ['fox', 'Un renard traverse la clairière, pressé d’aller nulle part.'],
  ['fox', 'Le renard bondit dans l’herbe. Il a raté. Il fait semblant que non.'],
  ['bear', 'Un ours se gratte le dos contre un arbre. Rien ne presse.'],
  ['bear', 'L’ours renifle le vent : il sent le miel, ou peut-être l’été.'],
  ['frog', 'Plouf. Une grenouille a changé d’avis.'],
  ['duck', 'Une cane passe, ses petits en file derrière elle.'],
  ['kids', 'Les canetons suivent leur mère, un, deux, trois, quatre.'],
  ['swan', 'Deux cygnes glissent sur le lac, sans se presser.'],
  ['dolph', 'Les dauphins sautent, juste parce que c’est possible.'],
  ['dolph', 'La mer rit : ce sont les dauphins.'],
  ['bat', 'Les chauves-souris dessinent des zigzags au crépuscule.'],
  ['owl', 'Une chouette traverse la nuit sans un bruit.'],
  ['bio', 'La nuit, la mer s’allume de petites étoiles bleues.'],
  ['glint', 'Le soleil éparpille des paillettes sur la mer.'],
  ['smoke', 'Une fumée monte des cheminées : quelqu’un a fait du feu.'],
  ['lamb', 'Un agneau est né. Il tient à peine sur ses pattes.'],
  ['lamb', 'Les agneaux sautent sur place, pour rien, pour la joie.'],
  ['sheep', 'Le troupeau broute, tête basse, sans penser à demain.'],
  ['sheep', 'Le meneur lève la tête : tout le troupeau le suit.'],
  ['wolf', 'La meute traverse la nuit, en file.'],
  ['howl', 'Les loups chantent. La lune écoute.'],
  ['hunt', 'La meute s’élance. Le troupeau fuit.'],
  ['feast', 'Ce soir, les loups mangeront. Ainsi tourne le monde.'],
  ['foxmeal', 'Le renard a attrapé un lapin. La nuit gardera le secret.'],
  ['newherd', 'Un nouveau troupeau descend des collines.'],
  ['chase', 'Le renard court après un lapin. Le lapin gagne, cette fois.'],
  ['chase', 'Un bond, une pirouette : le lapin a filé. Le renard fait mine de rien.'],
  ['bearfish', 'L’ours pêche. Il est très patient ; les poissons aussi.'],
  ['bearfish', 'Un poisson saute, la patte de l’ours le manque de peu.'],
  ['bee', 'Les abeilles bourdonnent de fleur en fleur.'],
  ['bee', 'Une abeille fait sa tournée, sans jamais se presser.'],
  ['fog', 'À l’aube, la brume dort encore dans les vallées.'],
  ['rainsea', 'La pluie dessine des ronds sur la mer.'],
  ['kids', 'Les canetons ont grandi : on les distingue à peine de leur mère.'],
  ['ride', 'Un corbeau voyage sur le dos d’un mouton. Le mouton fait comme si de rien n’était.'],
  ['ride', 'Un corbeau s’est trouvé une monture laineuse.'],
  ['scav', 'Les loups partis, les corbeaux se mettent à table.'],
  ['scav', 'Rien ne se perd : les corbeaux nettoient ce que la meute a laissé.'],
  ['mob', 'Trois corbeaux chassent l’aigle de leur ciel. Il fait semblant d’avoir eu une autre idée.'],
  ['mob', 'Les corbeaux crient sur l’aigle ; l’aigle s’en va, très digne.'],
  ['mobowl', 'Les corbeaux ont trouvé la chouette endormie. Elle n’apprécie pas.'],
  ['eaglecatch', 'L’aigle remonte, un lapin entre les serres. Ainsi tourne le monde.'],
  ['eaglefish', 'Un éclat d’eau, et l’aigle repart, un poisson dans les serres.'],
  ['steal', 'La loutre plonge, le poisson reste : l’aigle n’a pas de scrupules.'],
  ['stealmiss', 'La loutre a plongé avec son poisson. L’aigle fait semblant de passer par là.'],
  ['eaglemiss', 'L’aigle pique… et repart bredouille. Le lapin s’en souviendra.'],
  ['heron', 'Le héron attend longtemps, puis plus rien n’attend : un poisson de moins.'],
  ['heronfly', 'Le héron n’aime pas être dérangé. Il s’envole en grognant.'],
  ['squirrel', 'L’écureuil a filé en haut de son arbre et gronde le renard.'],
  ['drink', 'La harde descend boire. L’eau tremble un peu, puis se calme.'],
  ['drink', 'Tout le monde a soif à la même heure : la rivière est un rendez-vous.'],
  ['wolfdrink', 'Les loups boivent sans bruit, sous la lune.'],
  ['shelter', 'Il pleut : les bêtes se serrent sous l’arbre et attendent.'],
  ['shade', 'Il fait chaud. Sous l’arbre, l’ombre est une couverture fraîche.'],
  ['wallow', 'La laie se roule dans la flaque. Le bonheur, c’est la boue.'],
  ['bath', 'Un corbeau prend son bain dans une flaque et éclabousse tout le monde.'],
  ['scratch', 'L’ours se gratte le dos contre un arbre. Les feuilles applaudissent.'],
  ['drum', 'Toc toc toc : le pic vert frappe à la porte de l’arbre.'],
  ['otter', 'La loutre mange son poisson sur le ventre, en faisant la planche.'],
  ['slide', 'La loutre remonte la berge rien que pour la redescendre.'],
  ['lizard', 'Une ombre passe : le lézard file sous sa pierre.'],
  ['charge', 'La laie charge. Le renard se rappelle soudain un rendez-vous ailleurs.'],
  ['kneel', 'Le soir, les dromadaires plient les genoux et se couchent dans le sable tiède.'],
  ['hoot', 'Hou… hou-hou-houuu. La chouette signe la nuit.'],
  ['hoot', 'Dans le noir, une chouette demande : « qui, qui ? »'],
  ['duet', '« Hou-houuu ? » « Kiwitt ! » Les chouettes se parlent d’un arbre à l’autre.'],
  ['owlswoop', 'La chouette se laisse tomber de sa branche. Ses plumes ne font aucun bruit.'],
  ['owlhunt', 'Des ailes de velours, et le pré compte un mulot de moins.'],
  ['owlmiss', 'Raté : le mulot a entendu le silence.'],
  ['owleat', 'Sur sa branche, la chouette avale son mulot tout rond.'],
  ['foxmouse', 'Le renard écoute, bondit, plonge : il a mulot. Le mot existe.'],
  ['foxmiss', 'Le renard plonge le museau dans l’herbe… et le ressort, bredouille, plein de terre.'],
  ['hog', 'Le hérisson se roule en boule. Le renard renifle, se pique le nez, et s’en va.'],
  ['gulls', 'Les mouettes suivent les dauphins : là où ils sautent, il y a du poisson.']
);
