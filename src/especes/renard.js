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
        tournerLeCorps(this, m.p, 1);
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
      tournerLeCorps(this, m.p, dt, 2);
      return true;
    }
    if (this.t <= 0) {
      const q = Sphere.autourDe(this.p, 0.03, Planete.convientAuxCerfs, 8);
      if (q) Animal.orienter(this, q, 1);
      this.st = 'pounce';
      this.jump = 0;
      this.mouse = 1;
      if (m.st === 'sit') tournerLeCorps(m, this.p, 1);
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

  /* un repas, et la part des petits qui la suivent encore */
  manger(q) {
    this.en = Math.min(1, (this.en ?? 0.5) + q);
    for (const f of betes.foxes) if (f.mom === this && f.sc < 1.35) f.en = Math.min(1, (f.en ?? 0.5) + q * 0.7);
  }

  /* le renard qui mulote : il écoute, la tête penchée, puis bondit très haut et plonge le museau (même sous la neige) */
  muloter(dt) {
    const v = this.vole;
    /* rentré sous l'herbe tout près de lui, le mulot s'entend encore */
    if (!v || (v.st === 'hide' && Sphere.distance(this.p, v.p) > 0.08)) {
      this.st = 'sit';
      this.t = rnd(1, 2);
      this.vole = null;
      this.cd = rnd(15, 25) * (0.25 + 0.75 * (this.en ?? 1));
      return;
    }
    if (this.st === 'stalk') {
      /* il trotte de loin, et ne se fait petit que tout près */
      const pas = Sphere.distance(this.p, v.p) > 0.05 ? 0.016 : 0.007;
      if (Animal.marcherVers(this, v.p, pas, dt, Planete.convientAuxCerfs) || this.p.dot(v.p) > Math.cos(0.016) || this.done) {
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
      /* le ventre vide, il n'attend pas : il écoute déjà un peu plus loin */
      const faim = 1 - (this.en ?? 0.5);
      this.cd = rnd(30, 50) - 28 * faim;
      this.vole = null;
      this.mouse = 1;
      if (Math.random() < (v.sub ? 0.5 : 0.4) + 0.2 * faim) {
        v.finirSaVie();
        this.meal = 1;
        this.manger(vegetationVivante.souris);
        contemplation.evenement('foxmouse', this.p);
      } else {
        if (!v.sub) v.st = 'flee';
        contemplation.evenement('foxmiss', this.p);
      }
    }
  }
}
