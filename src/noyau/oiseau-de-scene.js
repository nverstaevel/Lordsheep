/**
 * Un oiseau qui a sa scène : un petit coin choisi une fois pour toutes, où il vient à son heure.
 * Le paradisier et l'oiseau-lyre en sont.
 */
class OiseauDeScene extends Systeme {
  static ECHELLE = 1.5;

  /** @param modeles les maillages, par nom ; chacun est dessiné au plus quelques fois par image */
  constructor(nom, { modeles, repos, essais }) {
    super(nom);
    Object.assign(this, { modeles, repos, essais });
    this.recommencer();
  }

  recommencer() {
    this.scene = null;
    this.recherches = 0;
    this.etat = new Etat(this.repos);
    this.ouverture = 0;
  }

  /* À dire par chaque oiseau */
  get paysPret() {
    return false;
  }
  chercherScene() {
    return null;
  }
  estSonHeure() {
    return false;
  }
  jouer(dt) {}
  poser(dtReel, maintenant) {}

  vivre(dt) {
    if (relief.play || !enContemplation() || !this.paysPret) return;
    if (!this.scene) return this.sInstaller();
    this.etat.vieillir(dt);
    this.jouer(dt);
  }

  sInstaller() {
    if (this.recherches++ > this.essais) return;
    const lieu = this.chercherScene();
    if (lieu) this.scene = { lieu, cap: Sphere.capAuHasard(lieu) };
  }

  dessiner(dtReel, maintenant) {
    const M = Object.values(this.modeles);
    for (const m of M) m.count = 0;
    if (!this.scene || relief.play || !Regard.estPres(this.scene.lieu)) return;
    this.poser(dtReel, maintenant);
    for (const m of M) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  /** La parure s'ouvre et se ferme doucement, jamais d'un coup. */
  ouvrirVers(cible, vitesse, dtReel) {
    this.ouverture += (cible - this.ouverture) * Math.min(1, dtReel * vitesse);
  }

  signaler(liste) {
    if (this.scene) liste.push({ k: 'bete', p: this.scene.lieu, d: 12.6, w: this.interet });
  }
}
