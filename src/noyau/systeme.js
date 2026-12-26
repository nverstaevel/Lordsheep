/**
 * Une part du monde qui vit sa vie : elle recommence avec chaque planète, avance dans le temps,
 * se dessine et se raconte. On hérite, on redéfinit ce dont on a besoin, on branche.
 * Seules les méthodes redéfinies sont appelées : ne rien faire ne coûte rien.
 */
class Systeme extends Chronique {
  constructor(nom) {
    super();
    this.nom = nom;
  }

  recommencer() {}
  vivre(dt) {}
  dessiner(dtReel, maintenant) {}
  /** Ajoute ce que l'on peut toucher : { k, p, o, t }. */
  raconter(liste) {}
  /** Ajoute les lieux où la promenade peut mener : { k, p, d, w }. */
  signaler(liste) {}
  /** Un doigt s'est posé là. */
  toucher(lieu) {}

  /** Ce qui gêne le passage, autour d'un centre. */
  encombrer(obstacles, centre, marge) {}
  /** Ajoute les bêtes qui doivent garder leurs distances. */
  espacer(ajouter) {}
  compterVies(ajouter) {}
  /** Corrige ou complète ce que les autres ont raconté. */
  relire(liste) {}
  /** Le cœur du pays, s'il y en a un. */
  centreDuPays() {}

  static CROCHETS = {
    look: 'raconter',
    poi: 'signaler',
    touch: 'toucher',
    obs: 'encombrer',
    spread: 'espacer',
    vies: 'compterVies',
    relit: 'relire',
    lieu: 'centreDuPays'
  };

  brancher() {
    const crochets = { k: this.nom, reset: () => this.recommencer(), sim: dt => this.vivre(dt), frame: (dt, t) => this.dessiner(dt, t) };
    for (const [ancien, methode] of Object.entries(Systeme.CROCHETS))
      if (this[methode] !== Systeme.prototype[methode]) crochets[ancien] = (a, b, c) => this[methode](a, b, c);
    REGISTRE.push(crochets);
    return this;
  }
}
