/* ================= v267 : de mère en petit =================
   Le meilleur coin du pré ne s'invente pas. On l'a connu petit, en suivant sa mère ; plus tard, on y revient, et l'on y amène les siens. */
class MereEtPetit extends Systeme {
  n = 0;

  constructor() { super('TRS'); }
}
const TRS = new MereEtPetit();
function trsCoin(k, i, ok, e) { if (i.me === undefined || i.coi) return null; const m = lnQ(i.me); if (!m || !m.coi) return null; const q = tlV(m.coi), p = offsetDir(q, .018, (i.id * 2.4) % TAU, new V3()), z = ok(p) ? p : ok(q) ? q : null; if (!z || angB(z, e.p) > .5) return null; i.coi = tl3(z); i.cm = m.n; ME.sale = 1; TRS.n++; ME.noter('🌿', `${i.n} va se coucher là où allait ${m.n}, sa mère.`, i); return z; }
TRS.brancher();
