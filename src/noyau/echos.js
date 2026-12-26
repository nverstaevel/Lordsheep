/**
 * Ce que la vie du monde fait entendre et jaillir. Pendant un pas de temps, le monde ne joue aucun son
 * et ne lance aucune particule : il dit seulement ce qui vient d'arriver, et où. Quand le pas est fini, on le donne à entendre et à voir.
 * Un son qui échoue ne peut donc plus interrompre la vie d'une bête.
 */
class Echos {
  file = [];
  pas = 0;

  /** Le monde commence à vivre : ce qui sort de lui attendra. */
  ouvrir() {
    this.pas++;
  }

  /** Vrai si l'effet est mis de côté ; faux s'il peut avoir lieu tout de suite. */
  retenir(effet, ...details) {
    if (!this.pas) return false;
    /* les lieux bougent encore : on garde celui de maintenant */
    this.file.push([effet, details.map(d => (d && d.isVector3 ? d.clone() : d))]);
    return true;
  }

  fermer() {
    if (--this.pas) return;
    const aDire = this.file;
    if (!aDire.length) return;
    this.file = [];
    for (const [effet, details] of aDire) effet(...details);
  }
}
const echos = new Echos();
