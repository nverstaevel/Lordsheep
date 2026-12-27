class Castor extends Animal {
  static PARTOUT = () => true;
  attente = 0;
  libre = 0;

  /* par où il peut passer. S'il piétine depuis quatre secondes devant une berge, il grimpe */
  passage(dt) {
    if (this.libre > 0) {
      this.libre -= dt;
      return Castor.PARTOUT;
    }
    if (!this.repere || this.st === 2 || this.repere.distanceTo(this.p) > 0.012) {
      this.repere = this.p.clone();
      this.attente = 0;
    } else if ((this.attente += dt) > 4) {
      this.attente = 0;
      this.libre = 8;
    }
    return beavOk;
  }

  batirSonBarrage(dt) {
    const S = lesBarrages;
    if (!ruisseauxVivants.o) return false;
    this.moving = 0;
    if (ruisseaux.ice > 0.55) {
      this.st = 0;
      this.tree = null;
      this.carry = 0;
      if (!this.cz) {
        if (this.p.distanceTo(lesBarrages.lodge) < 0.012 || Animal.marcherVers(this, lesBarrages.lodge, 0.02, dt, () => true)) {
          this.cz = 1;
          this.moving = 0;
        }
      }
      return true;
    }
    this.cz = 0;
    if (!S.done && !(S.flee > 0)) {
      /* pas d'arbre à portée : une branche fera l'affaire */ this.wt = this.st === this.ws ? (this.wt || 0) + dt : 0;
      this.ws = this.st;
      if (this.st < 2 && this.wt > 26) {
        this.wt = 0;
        this.tree = null;
        this.done = false;
        this.carry = 1;
        this.st = 3;
      } else if (this.st === 3 && this.wt > 24) {
        Animal.marcherVers(this, S.site, 0.02, dt, () => true);
        if (this.wt < 60) return true;
        this.st = 0;
        this.carry = 0;
        this.wt = 0;
      }
    }
    const th = Sphere.plusProcheParmi([...betes.wolves, ...betes.bears.filter(x => x.st !== 'sleep')], this.p, 0.06);
    if (th && !(S.flee > 0)) {
      S.flee = 7;
      contemplation.evenement('plaf', this.p);
      Sons.bruit('splash', this.p);
    }
    return false;
  }
}
