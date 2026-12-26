/**
 * Une bête : un lieu sur la planète (p), un cap (h, ou head chez les plus anciennes), et ce qui l'occupe (st, t).
 * Chaque espèce en hérite et apporte ses propres gestes.
 */
class Animal {
  constructor(etat) { Object.assign(this, etat); }

  /** Le cap, tangent au sol. */
  versOu() { return this.h || this.head; }
  distanceA(lieu) { return angB(this.p, lieu); }

  /** Un pas droit devant : on avance, puis on redresse le cap sur la sphère. */
  avancer(vitesse, dt) {
    const cap = this.versOu();
    this.p.addScaledVector(cap, vitesse * dt).normalize();
    cap.addScaledVector(this.p, -this.p.dot(cap)).normalize();
  }

  /** Tourne sur place, d'un angle en radians. */
  tourner(angle) {
    const cap = this.versOu();
    _zt.crossVectors(this.p, cap);
    cap.multiplyScalar(Math.cos(angle)).addScaledVector(_zt, Math.sin(angle)).normalize();
  }

  /** Se tourne vers un lieu ; part = 1 pour y faire face tout de suite. */
  seTournerVers(lieu, part = 1) {
    _zt.copy(lieu).addScaledVector(this.p, -this.p.dot(lieu));
    if (_zt.lengthSq() <= 1e-12) return;
    const cap = this.versOu();
    cap.lerp(_zt.normalize(), part);
    cap.addScaledVector(this.p, -this.p.dot(cap)).normalize();
  }
}
