class Oisillon extends Animal {
  prendreSonVol(q, y, du, arc) {
    this.st = 'vole';
    this.a = this.p.clone();
    this.b = q.clone();
    this.ya = this.y;
    this.yb = y;
    this.u = 0;
    this.du = du;
    this.arc = arc;
  }
}
