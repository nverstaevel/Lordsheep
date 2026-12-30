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

  /** Se préparer quand son tour vient (this.essai compte les secondes) : jamais deux parts du monde à la même image. */
  monTour(dt) {
    if ((this.essai -= dt) > 0 || Systeme.occupe > 0) return false;
    Systeme.occupe = 5;
    return true;
  }
  /** Pendant l'écran d'attente, chacun prépare d'avance ce qui ferait un à-coup plus tard. */
  static *preparer() {
    for (const s of Systeme.quiAttendent) {
      if (!(s.essai > 0)) continue;
      /* un rien de temps, et non zéro : pour certains, zéro veut dire « plus rien à préparer » */
      s.essai = 0.0005;
      Systeme.occupe = 0;
      s.vivre(0.001);
      yield s;
    }
    Systeme.occupe = 0;
  }
  /** Ceux qui ne se peuplent pas dès la genèse. */
  static quiAttendent = [];
  /** Le nombre d'images à laisser passer avant qu'une autre part du monde se prépare. */
  static occupe = 0;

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

  /** Un système retiré laisse sa place vide : chacun a son tirage au sort, dans l'ordre, et les planètes déjà gardées ne doivent pas changer. */
  static garderLaPlace(nom) {
    return new Systeme(nom).brancher();
  }

  brancher() {
    const crochets = {
      k: this.nom,
      reset: () => this.recommencer(),
      sim: dt => this.vivre(dt),
      frame: (dt, t) => ((Dessin.fondu = 1), this.dessiner(dt, t), (Dessin.fondu = 1))
    };
    for (const [ancien, methode] of Object.entries(Systeme.CROCHETS))
      if (this[methode] !== Systeme.prototype[methode]) crochets[ancien] = (a, b, c) => this[methode](a, b, c);
    REGISTRE.push(crochets);
    if (this.essai !== undefined) Systeme.quiAttendent.push(this);
    return this;
  }
}
