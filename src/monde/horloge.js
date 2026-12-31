/** L'heure et la saison, dites avec les mots du monde plutôt qu'avec des calculs d'angle. */
class Horloge {
  static DUREE_JOUR = DAY;
  static SAISONS = ['printemps', 'été', 'automne', 'hiver'];

  static get saison() {
    return Horloge.SAISONS[ecosysteme.si];
  }
  static get annee() {
    return ecosysteme.year;
  }

  /** Hauteur du soleil au-dessus d'un lieu : 1 au zénith, 0 à l'horizon, négative la nuit. */
  static soleil(lieu) {
    return lieu.dot(directionDuSoleil);
  }
  static estMatin(lieu) {
    return Horloge.montee({ p: lieu }) > 0;
  }
  /** Le soleil monte, et sa hauteur est entre ces deux bornes. */
  static matinEntre(lieu, basse, haute) {
    const h = Horloge.soleil(lieu);
    return h > basse && h < haute && Horloge.estMatin(lieu);
  }

  /** La lune cette nuit : 1 pleine, 0 nouvelle ; huit nuits pour un tour. */
  static lune() {
    return 0.5 + 0.5 * Math.cos((heureDuMonde / Horloge.DUREE_JOUR / 8) * TAU);
  }

  static faitNuit(p) {
    return p.dot(directionDuSoleil) < -0.05;
  }

  /** La même pente que l'ombre peinte sur la planète (nt, dans scene-rendu-bd.js). */
  static partDeNuit(p) {
    return clamp((0.18 - p.dot(directionDuSoleil)) / 0.54, 0, 1);
  }

  static montee(e) {
    const a = (heureDuMonde / DAY) * TAU;
    return Math.cos(a) * e.p.z - Math.sin(a) * e.p.x;
  }
}
