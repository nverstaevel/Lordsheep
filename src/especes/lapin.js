class Lapin extends Animal {
  /* à deux autour d'une touffe, chacun broute son bord : inutile de pousser le premier arrivé */
  aTable(touffe) {
    return lapins.some(r => r !== this && r.alive && r.p.dot(touffe.p) > 0.99968);
  }

  vivreSaJournee(dt) {
    if (vieDesPlantes.on && this.hunger > 1.5 && lapins.length < 8) this.hunger = 0.9; /* les derniers trouvent toujours un brin d'herbe */
    this.age += dt;
    this.hunger += (dt / 70) * (vieDesPlantes.on ? 1 - 0.5 * ecosysteme.snow : 1 + 0.4 * ecosysteme.snow);
    this.moving = 0;
    this.job = 0;
    if (this.fert > 0) this.fert -= dt;
    if (
      (this.hunger > 1.6 && !modeEnfants.on) ||
      (!modeEnfants.on && this.age > this.life * (vieDesPlantes.on ? 2.6 : 1) && !(vieDesPlantes.on && lapins.length < 7)) ||
      (Planete.altitude(this.p) < 0 && !Planete.estGelee(this.p))
    ) {
      this.alive = false;
      if (cercleDeVie.on && Planete.altitude(this.p) > NIVEAU_DES_TERRES) cercleDeVie.faireNaitrePetit(this.p, 'lapin');
      return;
    }
    const ok = Planete.estTerre;
    if (this.et && grandEte.bete(this, this.et, dt)) return;
    if (batisseurs.sousTerre(this, dt)) return;
    let th = null,
      bd = Math.cos(0.1);

    {
      for (const f of betes.foxes)
        if (f.st === 'chase' && f.p.dot(this.p) > bd) {
          bd = f.p.dot(this.p);
          th = f;
        }
      if (betes.meuteEnChasse())
        for (const f of betes.wolves)
          if (f.p.dot(this.p) > bd) {
            bd = f.p.dot(this.p);
            th = f;
          }
      const E = betes.eagle;
      if (E && E.st === 'dive' && E.alt < 1.6 && E.p.dot(this.p) > Math.cos(0.06)) th = E;
    }
    if (alliances.on) th = this.craindreLeLynx(th, dt);
    /* la peur retombe doucement : on court encore un peu après avoir perdu l'ennemi de vue */
    if (th) {
      this.thp = th;
      this.thT = 1.1;
    } else if (this.thT > 0) {
      this.thT -= dt;
      if (this.thp && !this.thp.gone && this.thp.p.dot(this.p) > Math.cos(0.22)) th = this.thp;
    }
    if (th) {
      this.job = 4;
      this.rest = 0;
      this.stam -= dt;
      _a.copy(this.p).sub(th.p);
      _a.addScaledVector(this.p, -this.p.dot(_a));
      if (_a.lengthSq() < 1e-9) _a.copy(this.head);
      _a.normalize();
      this.ftg = (this.ftg || new V3()).copy(this.p).multiplyScalar(Math.cos(0.15)).addScaledVector(_a, Math.sin(0.15)).normalize();
      this._tg = null;
      /* le terrier, s'il est là, et pas derrière l'ennemi */
      const g = batisseurs.refuge(this.p, 0.11);
      if (g && Sphere.distance(g.p, th.p) > Sphere.distance(g.p, this.p)) {
        this.ftg.copy(g.p);
        if (Sphere.distance(g.p, this.p) < 0.012) return batisseurs.rentrer(this, g, rnd(9, 18));
      }
      Animal.marcherVers(this, this.ftg, this.stam > 0 ? 0.06 : 0.034, dt, ok);
      return;
    }
    this.stam = Math.min(2, this.stam + dt * 0.5);
    if (intemperies.lapin(this, dt, ok)) return;
    if (batisseurs.creuser(this, dt, ok)) return;
    if (this.rest > 0) {
      this.rest -= dt;
      this.job = 6;
    } else if ((this.faim = this.hunger > (this.faim ? 0.06 : 0.35))) {
      if (
        !this.patch ||
        this.patch.dead ||
        this.patch.amount < 0.02 ||
        (!(this.patch.bloom > 0) && Math.random() < dt * 0.5 && herbes.some(g => g.bloom > 0)) ||
        vieDesPlantes.perdu(this, dt)
      )
        this.patch =
          Sphere.plusProche(herbes, this.p, 0.7, g => g.bloom > 0 && g.amount > 0.12 && !(this.no && this.no.includes(g))) ||
          (vieDesPlantes.on && Sphere.plusProche(herbes, this.p, 0.3, g => g.amount > 0.4 && !(this.no && this.no.includes(g)))) ||
          Sphere.plusProche(herbes, this.p, 0.5, g => g.amount > 0.12 && !(this.no && this.no.includes(g)));
      /* la touffe est prise, on n'y arrive pas : on en cherche une autre */
      if (this.patch && (this.bute || (this.patch !== this.vu && !Animal.aPied(this.p, this.patch.p, ok)))) {
        this.no = [...(this.no || []).slice(-11), this.patch];
        this.patch = null;
      }
      this.bute = 0;
      this.vu = this.patch;
      if (!this.patch) {
        if (!this.tg || Animal.marcherVers(this, this.tg, 0.03, dt, ok)) this.tg = this.promenade(0.2, ok);
      } else if (this.p.dot(this.patch.p) > Math.cos(this.aTable(this.patch) ? 0.046 : 0.02)) {
        this.job = 1;
        const a = Math.min(this.patch.amount, (vieDesPlantes.on ? 0.1 : 0.13) * dt);
        if (Math.random() < dt * 1.2) lancerGerbe(0, this.patch.p, ['#6cc24a', '#9be07a'], 1, 0.25, 0.5, 0.5, 0.035, 2.5);
        this.patch.amount -= a;
        this.hunger = Math.max(0, this.hunger - (a * 2.5) / (vieDesPlantes.on ? vegetationVivante.faim : 1));
        if (vieDesPlantes.on) this.fq = this.patch.amount;
        if (this.hunger < 0.05) this.rest = rnd(2, 6);
      } else Animal.marcherVers(this, this.patch.p, 0.04, dt, ok);
    } else if (!this.tg || Animal.marcherVers(this, this.tg, 0.028, dt, ok)) {
      this.tg = this.promenade(0.1, ok);
      this.rest = rnd(1, 4);
    }
    if (
      this.hunger < 0.4 &&
      this.age > 40 &&
      ecosysteme.grow > 0.6 &&
      lapins.length < (modeEnfants.on ? RCAP / 2 : RCAP) &&
      Math.random() <
        dt *
          (this.fert > 0 ? 1 / 15 : 1 / 110) *
          ecosysteme.grow *
          (vieDesPlantes.on ? 1.3 * clamp((this.fq ?? 0.6) * 1.7 - 0.3, 0.05, 1.1) : 1)
    ) {
      const k = makeRabbit(Sphere.autourDe(this.p, 0.03, ok, 6) || this.p);
      if (k) k.hunger = 0.3;
    }
  }

  /* un lieu où aller à pied sec */
  promenade(r, ok) {
    return Sphere.autourDe(this.p, r, q => ok(q) && Animal.aPied(this.p, q, ok), 8);
  }

  craindreLeLynx(th, dt) {
    if (this.jay > 0) {
      this.jay -= dt;
      if (!th && this.jth) return this.jth;
    }
    const L = alliances.L;
    return !th &&
      L &&
      (L.st === 'bond' || (L.st === 'rampe' && this.job !== 1 && this.p.dot(L.p) > Math.cos(0.02))) &&
      this.p.dot(L.p) > Math.cos(0.09)
      ? L
      : th;
  }

  bondir(dt) {
    const c = this.job === 4 ? 2.6 : 1.9;
    let v = 0;
    if (this.lp0 && dt > 0) {
      const d = Math.acos(clamp(this.lp0.dot(this.vp), -1, 1));
      if (d < 0.02) v = d / dt;
    }
    (this.lp0 || (this.lp0 = new V3())).copy(this.vp);
    this.lv = (this.lv || 0) + (v - (this.lv || 0)) * Math.min(1, dt * 9);
    const ph = this.hp || 0,
      k = Math.min(1, ph / 0.72),
      s = Math.min(0.03, this.lv / c);
    return s * (k * k * (3 - 2 * k) - ph);
  }
}
