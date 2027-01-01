/* ================= v447 : l'ordre de dessin =================
   Changer de pinceau (de programme graphique) est ce qui coûte le plus cher à un téléphone. Three.js r128 veut regrouper les dessins
   par pinceau, mais il le cherche là où cette version ne le range plus : corps et contours alternaient, un pinceau pour chacun. */
class OrdreDeDessin {
  /* de temps en temps, on relit le pinceau de chaque matière : elle peut en avoir changé. Un rang périmé range moins bien, sans rien fausser */
  relecture = 0;
  image = 0;
  prepares = new WeakSet();
  static COMMUNES = new Set(['uNu', 'uPt', 'uPc']);

  brancher() {
    renderer.setOpaqueSort((a, b) => this.comparer(a, b));
  }

  avancer() {
    if (++this.image % 90 === 0) this.relecture++;
    for (const p of renderer.info.programs)
      if (!this.prepares.has(p)) {
        this.prepares.add(p);
        this.envoyerUneFois(p);
      }
  }

  /* Les listes communes à toute la planète, comme les lumières de la nuit, ne changent pas au cours d'une image :
     un pinceau qui les a déjà reçues les garde. Three.js les renvoie sinon à chaque matière. */
  envoyerUneFois(programme) {
    for (const u of programme.getUniforms().seq) {
      if (!OrdreDeDessin.COMMUNES.has(u.id)) continue;
      const envoyer = u.setValue;
      let quand = -1,
        quoi = null;
      u.setValue = (gl, valeur, textures) => {
        if (quand === this.image && quoi === valeur) return;
        quand = this.image;
        quoi = valeur;
        envoyer.call(u, gl, valeur, textures);
      };
    }
  }

  rang(matiere) {
    if (matiere._relu !== this.relecture || matiere._rang < 0) {
      const reglages = renderer.properties.get(matiere),
        programme = reglages.currentProgram;
      matiere._relu = this.relecture;
      matiere._rang = programme ? programme.id : -1;
      matieresJumelles.famille(matiere, reglages);
    }
    return matiere._rang;
  }

  comparer(a, b) {
    return (
      a.groupOrder - b.groupOrder ||
      a.renderOrder - b.renderOrder ||
      this.rang(a.material) - this.rang(b.material) ||
      a.material._famille - b.material._famille ||
      a.material.id - b.material.id ||
      a.z - b.z ||
      a.id - b.id
    );
  }
}
const ordreDeDessin = new OrdreDeDessin();
ordreDeDessin.brancher();
