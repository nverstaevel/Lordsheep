/** Ce qu'un être est en train de faire, et depuis combien de temps. */
class Etat {
  constructor(nom) {
    this.passer(nom);
  }
  passer(nom) {
    this.nom = nom;
    this.duree = 0;
  }
  vieillir(dt) {
    this.duree += dt;
  }
  est(...noms) {
    return noms.includes(this.nom);
  }
}
