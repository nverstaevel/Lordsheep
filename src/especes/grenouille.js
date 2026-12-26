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
