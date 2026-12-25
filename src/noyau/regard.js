/** Ce que voit la personne qui contemple : où elle regarde, et de quelle distance. */
class Regard {
  static get centre() { return CZ.vc; }
  static get distance() { return camS.d; }
  /** Le lieu est-il sous les yeux ? `marge` est le cosinus de l'écart accepté. */
  static voit(lieu, marge = .95) { return lieu.dot(CZ.vc) > marge; }
  static estPres(lieu) { return Regard.distance <= 20 && Regard.voit(lieu); }
}
