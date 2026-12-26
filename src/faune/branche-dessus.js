/* ================= v250 : la branche du dessus =================
   Le cerf se dresse sur ses pattes arrière pour les feuilles que les autres n'atteignent pas. Ce qui tombe, quelqu'un d'autre le mange. */
class DeboutSurLaBranche extends Systeme {
  t = 6;
  n = 0;

  constructor() {
    super('DBT');
  }

  recommencer() {
    this.t = 6;
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || (this.t -= dt) > 0) return;
    this.t = rnd(5, 9);
    if (ecosysteme.si === 3) return;
    const L = contemplation.walkers.filter(
      e => e.kind === 'deer' && !e.fa && !e.cra && e.p.dot(contemplation.vc) > 0.86 && caLibre('deer', e)
    );
    if (!L.length) return;
    const e = pick(L),
      t = Sphere.plusProche(arbres, e.p, 0.16, t => !t.dead && t.amt >= 1 && !t.sap);
    if (!t) return;
    const a = _gx1.copy(e.p).sub(t.p);
    a.addScaledVector(t.p, -a.dot(t.p)).normalize();
    const p = new V3().copy(t.p).addScaledVector(a, 0.034).normalize();
    if (!MOUVEMENTS.deer.ok(e)(p)) return;
    if (caLance('deer', e, 'debout', { p, lieu: t.p })) this.n++;
  }
}
const deboutSurLaBranche = new DeboutSurLaBranche();

deboutSurLaBranche.brancher();

var gxPlus = null;
