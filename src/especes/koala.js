class Koala extends Animal {
  poserSurLArbre() {
    this.p = Sphere.decaler(this.E.p, 0.0078 * this.E.s, this.a, this.p || new V3());
    this.h
      .copy(this.E.p)
      .sub(this.p)
      .addScaledVector(this.p, -this.p.dot(this.E.p) + 1)
      .normalize();
  }
}
