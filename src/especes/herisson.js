class Herisson extends Animal {
  dormirEnBoule(rdt, now, curl) {
    this.bl = (this.bl ?? (curl ? 1 : 0)) + ((curl ? 1 : 0) - (this.bl ?? 0)) * Math.min(1, rdt * 5);
    if (this.bl < 0.5) return false;
    const s = TAILLES.hog * (0.8 + 0.4 * (this.bl - 0.5)),
      p = this.st === 'curl';
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.head),
      Planete.rayonDuSol(this.vp) - 0.004,
      s,
      0.1,
      p ? 0.05 * Math.sin(now * 9 + this.ph) * Math.max(0, Math.sin(now * 0.9 + this.ph)) : 0,
      0,
      0.96 + (p ? 0.015 : 0.04) * Math.sin(now * (p ? 5 : 1.4) + this.ph)
    );
    Dessin.ajouter(uaBou, _zM);
    return true;
  }
}
