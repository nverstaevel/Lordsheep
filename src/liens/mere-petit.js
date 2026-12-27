/* ================= v267 : de mère en petit =================
   Le meilleur coin du pré ne s'invente pas. On l'a connu petit, en suivant sa mère ; plus tard, on y revient, et l'on y amène les siens. */
class MereEtPetit extends Systeme {
  n = 0;

  constructor() {
    super('TRS');
  }

  coin(k, i, ok, e) {
    if (i.me === undefined || i.coi) return null;
    const m = quiPorteLeNumero(i.me);
    if (!m || !m.coi) return null;
    const q = depuisTroisNombres(m.coi),
      p = Sphere.decaler(q, 0.018, (i.id * 2.4) % TAU, new V3()),
      z = ok(p) ? p : ok(q) ? q : null;
    if (!z || Sphere.distance(z, e.p) > 0.5) return null;
    i.coi = enTroisNombres(z);
    i.cm = m.n;
    memoireDePlanete.sale = 1;
    this.n++;
    memoireDePlanete.noter('🌿', `${i.n} va se coucher là où allait ${m.n}, sa mère.`, i);
    return z;
  }
}
const mereEtPetit = new MereEtPetit();

mereEtPetit.brancher();
