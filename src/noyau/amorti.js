/** Un mouvement qui prend son élan et se pose : jamais de départ brusque, jamais de dépassement. Le même à 20 ou à 60 images par seconde. */
class Amorti {
  v = 0;

  /** Rapproche `x` de `but` en `duree` secondes environ. La vitesse est gardée d'un appel à l'autre. */
  vers(x, but, duree, dt) {
    const w = 2 / Math.max(0.05, duree),
      e = Math.exp(-w * dt),
      d = x - but,
      t = (this.v + w * d) * dt;
    this.v = (this.v - w * t) * e;
    const y = but + (d + t) * e;
    /* arrivé : on ne passe pas de l'autre côté */
    if (d > 0 === y < but) {
      this.v = 0;
      return but;
    }
    return y;
  }

  arreter() {
    this.v = 0;
  }
}
