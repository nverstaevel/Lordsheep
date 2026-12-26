/* ================= v268 : là où l'on est né =================
   Une fois l'an, au printemps, certains quittent le troupeau un moment. Ils vont à un endroit où il n'y a rien. Ils sentent l'herbe, restent un peu, et reviennent. */
class Heritage extends Systeme {
  t = 8;
  n = 0;

  constructor() {
    super('NAL');
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !caracteres.on || !memoireDePlanete.on || (this.t -= dt) > 0) return;
    this.t = 4;
    for (const e of betes.flock)
      if (e.lamb && e.me && !e.me.np) {
        e.me.np = tl3(e.p);
        memoireDePlanete.sale = 1;
      }
    for (const e of contemplation.walkers)
      if (e.fa && e.me && !e.me.np) {
        e.me.np = tl3(e.p);
        memoireDePlanete.sale = 1;
      }
    if (ecosysteme.si !== 0) return;
    for (const [k, L] of [
      ['sheep', betes.flock],
      ['deer', contemplation.walkers]
    ])
      for (const e of L) {
        const i = e.me;
        if (!i || !i.np || e.lamb || e.fa || i.npa === ecosysteme.year || e.cra || e.p.dot(contemplation.vc) < 0.8 || !caLibre(k, e))
          continue;
        const p = tlV(i.np),
          d = Sphere.distance(p, e.p);
        if (d < 0.03 || d > 0.34 || !MOUVEMENTS[k].ok(e)(p)) continue;
        if (caLance(k, e, 'natal', { p, d: 15 })) {
          i.npa = ecosysteme.year;
          this.n++;
          return;
        }
      }
  }
}
const heritage = new Heritage();

heritage.brancher();
