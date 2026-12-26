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
