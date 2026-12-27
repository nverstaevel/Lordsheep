/* ================= v441 : la cadence alternée =================
   Sur un téléphone qui peine, la vie du monde et les gestes ne tiennent pas dans la même image : ils passent à tour de rôle.
   La caméra et l'image, elles, avancent toujours. C'est la cadence du dessin animé.
   v457 : l'image des gestes était bien plus lourde que l'autre, et c'est elle qui sautait. Les bêtes des pays, qui n'ont aucun
   modèle en commun avec les autres (essai « cadence-alternee »), bougent donc avec la vie : même cadence, deux images de poids voisin. */
class CadenceAlternee {
  on = false;
  /* 1 : la vie, 2 : les gestes */
  tour = 1;
  vie = 0;
  gestes = 0;
  pays = 0;
  /* cette image n'a pas de gestes : presque rien n'a changé de place */
  gestesAuRepos = false;

  /* faut-il alterner ? On s'y met quand le calcul déborde, on arrête quand il tient largement */
  decider() {
    if (!SUR_TELEPHONE || confortDeVue.q === 'belle') this.on = false;
    else if (fluidite.jm > 12) this.on = true;
    else if (fluidite.jm < 5) this.on = false;
    return this.on && !CadenceAlternee.toutCompte();
  }

  /* là où l'on suit quelqu'un de près, ou quand la vue a son propre mouvement, chaque image compte */
  static toutCompte() {
    return (
      !commence ||
      enPause ||
      relief.play ||
      !!confortDeVue.fol ||
      plongee.k > 0 ||
      vieNocturne.k > 0 ||
      dansLesNuages.k > 0 ||
      heureBleue.on ||
      anneeEntiere.on
    );
  }

  /* le temps à donner à chacun pour cette image ; zéro : ce n'est pas son tour */
  partager(rdt) {
    this.vie += rdt;
    this.gestes += rdt;
    this.pays += rdt;
    const alterne = this.decider(),
      P = { vie: 0, gestes: 0, pays: 0 };
    if (alterne) this.tour = 3 - this.tour;
    if (!alterne || this.tour === 1) {
      P.vie = this.vie;
      this.vie = 0;
      P.pays = this.pays;
      this.pays = 0;
    }
    if (!alterne || this.tour === 2) {
      P.gestes = this.gestes;
      this.gestes = 0;
    }
    this.gestesAuRepos = !P.gestes;
    return P;
  }
}
const cadenceAlternee = new CadenceAlternee();
