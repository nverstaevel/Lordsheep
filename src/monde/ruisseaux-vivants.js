/* ================= v65 : les ruisseaux vivants =================
   Les sources naissent dans les creux des montagnes, suivent la plus forte pente, se rejoignent et vont à la mer. Le débit est simulé tronçon par tronçon
   (réservoirs linéaires en cascade) : l'orage là-haut gonfle d'abord la source, la crue descend, et n'arrive à la mer qu'un peu plus tard. */
const RUI = { tetes: SUR_TELEPHONE ? 3 : 4, pas: 0.0075, vit: 0.011, chute: 0.115, lacR: [0.042, 0.062] };
class RuisseauxVivants {
  v = 0;
  lv = 0;
  c = null;
  S = [];
  T = [];
  K = [];
  X = [];
  E = [];
  perch = [];
  Q = null;
  eggs = 0;
  n0 = 8;
  yr = -1;
  ob = [];
  poly = null;
  V = [];

  rayon(p) {
    if (this.v > 0.05 && eaIn(p)) return R * (1 + this.lv) + 0.03;
    const l = Planete.lacEn(p);
    return l ? R * (1 + l.lv) + 0.03 : Planete.rayonDuSol(p) + 0.03;
  }
}
var ruisseauxVivants = new RuisseauxVivants();
