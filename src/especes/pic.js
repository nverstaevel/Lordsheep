class Pic extends Animal {
  cueillirDesFourmis(dt) {
    /* le pic vert descend au nid, pioche, puis remonte ; true tant qu'il s'en occupe */
    const t = this.tree;
    if (this.st === 'gfly' || this.st === 'gback') {
      this.k += dt / this.dur;
      const k = Math.min(1, this.k),
        a = this.st === 'gfly' ? t.p : this.g,
        b = this.st === 'gfly' ? this.g : t.p;
      this.p.copy(a).lerp(b, k).normalize();
      Animal.orienter(this, b, 1);
      if (k >= 1) {
        if (this.st === 'gfly') {
          this.st = 'ant';
          this.t = rnd(12, 18);
          contemplation.evenement('antpic', this.g);
          Carnet.remarquer('antpic', this.g);
        } else {
          this.st = 'peck';
          this.t = rnd(18, 35);
        }
      }
      return true;
    }
    if (this.st === 'ant') {
      this.p.copy(this.g);
      Animal.orienter(this, this.nest.p, 1);
      z8Eat(this.nest, this.g, dt, 1.1);
      if ((this.t -= dt) <= 0 || this.nest.home) {
        this.st = 'gback';
        this.k = 0;
      }
      return true;
    }
    this.antCd = (this.antCd ?? rnd(5, 25)) - dt;
    if (this.st !== 'peck' || this.antCd > 0 || Horloge.faitNuit(this.p)) return false;
    this.antCd = 8;
    const N = vieDesFourmis.foret(this.p, 0.5, false);
    if (!N) return false;
    this.antCd = rnd(70, 120);
    this.nest = N;
    N.busy = 60;
    this.g = Sphere.decaler(N.p, 0.023, rnd(0, TAU), new V3());
    this.drum = 0;
    this.st = 'gfly';
    this.k = 0;
    this.dur = Sphere.distance(t.p, this.g) / 0.05 + 1;
    return true;
  }
}
