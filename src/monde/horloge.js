/** L'heure et la saison, dites avec les mots du monde plutôt qu'avec des calculs d'angle. */
class Horloge {
  static DUREE_JOUR = 90;
  static DUREE_SAISON = 72;
  static SAISONS = ['printemps', 'été', 'automne', 'hiver'];

  static get saison() { return Horloge.SAISONS[ECO.si]; }
  static get annee() { return ECO.year; }

  /** Hauteur du soleil au-dessus d'un lieu : 1 au zénith, 0 à l'horizon, négative la nuit. */
  static soleil(lieu) { return lieu.dot(sunDir); }
  static estMatin(lieu) { return jrMonte({ p: lieu }) > 0; }
  /** Le soleil monte, et sa hauteur est entre ces deux bornes. */
  static matinEntre(lieu, basse, haute) { const h = Horloge.soleil(lieu); return h > basse && h < haute && Horloge.estMatin(lieu); }
}
