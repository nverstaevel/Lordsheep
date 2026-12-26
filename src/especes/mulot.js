class Mulot extends Animal {
  /* le cap des plus petits, c'est leur chemin */
  changerDeCap(dt) {
    const v = this.vl ? this.vl.length() : 0;
    if (!this.hv) this.hv = this.head.clone();
    _gn2.copy(v > 0.0025 ? this.vl : this.head).addScaledVector(this.vp, -(v > 0.0025 ? this.vl : this.head).dot(this.vp));
    if (_gn2.lengthSq() > 1e-12) {
      _gn2.normalize();
      gfVire(this.hv, _gn2, this.vp, dt * 5.2);
    }
    this.hv.addScaledVector(this.vp, -this.hv.dot(this.vp)).normalize();
    return this.hv;
  }

  finirSaVie() {
    this.st = 'hide';
    this.t = rnd(70, 140);
    this.p.copy(this.home);
    this.owl = null;
    this.heard = 0;
    this.sub = false;
  }
}
