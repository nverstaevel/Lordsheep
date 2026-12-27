class Flamant extends Animal {
  /* celui qui bâtit, couve ou attend son tour */
  couver(dt) {
    const n = this.nid;
    this.y = svEau(this.p);
    this.moving = 0;
    const r = n.k < 1 ? 0.013 : this.att ? 0.02 : n.po && n.po.t > 7 && !Horloge.faitNuit(n.p) ? 0.021 : 0;
    if (r) {
      _va.crossVectors(n.p, n.h);
      _vb.copy(n.p).addScaledVector(_va, r).normalize();
      if (!convientALaLagune(_vb)) _vb.copy(n.p).addScaledVector(_va, -r).normalize();
    } else _vb.copy(n.p);
    const d = Sphere.distance(this.p, _vb);
    if (d > 0.002) {
      const v = Math.min(d, 0.0085 * dt);
      this.p.addScaledVector(_vc.copy(_vb).sub(this.p).normalize(), v).normalize();
      Animal.orienter(this, _vb, Math.min(1, dt * 4));
      this.moving = d > 0.003 ? 1 : 0;
      this.cv = !r && d < 0.006 ? 1 : 0;
      this.la = d < 0.004 ? 1 : 0;
    } else {
      this.la = 1;
      this.cv = r ? 0 : 1;
      if (r) Animal.orienter(this, n.p, Math.min(1, dt * 3));
    }
  }
}
