/* ================= Là où l'on est né =================
   Une fois l'an, au printemps, certains quittent le troupeau un moment. Ils vont à un endroit où il n'y a rien. Ils sentent l'herbe, restent un peu, et reviennent. */
class LieuNatal extends Systeme {
  t = 8;

  constructor() {
    super('NAL');
  }

  vivre(dt) {
    if (relief.play || !caracteres.on || !memoireDePlanete.on || (this.t -= dt) > 0) return;
    this.t = 4;
    this.retenir();
    if (ecosysteme.si !== 0) return;
    this.revenir('sheep', betes.flock) || this.revenir('deer', contemplation.walkers);
  }

  /* chaque petit garde en mémoire l'endroit où il a ouvert les yeux */
  retenir() {
    for (const e of [...betes.flock, ...contemplation.walkers])
      if ((e.lamb || e.fa) && e.me && !e.me.np) {
        e.me.np = enTroisNombres(e.p);
        memoireDePlanete.sale = 1;
      }
  }

  revenir(k, L) {
    for (const e of L) {
      const i = e.me;
      if (!i || !i.np || e.lamb || e.fa || i.npa === ecosysteme.year || e.cra) continue;
      if (e.p.dot(contemplation.vc) < 0.8 || !estLibrePourUneEnvie(k, e)) continue;
      const p = new V3(...i.np).normalize(),
        d = Sphere.distance(p, e.p);
      if (d < 0.03 || d > 0.34 || !MOUVEMENTS[k].ok(e)(p)) continue;
      /* le temps du chemin, puis celui d'y rester un peu */
      if (lancerEnvie(k, e, 'natal', { p, d: 15 + d / MOUVEMENTS[k].v })) {
        i.npa = ecosysteme.year;
        return true;
      }
    }
    return false;
  }
}
const lieuNatal = new LieuNatal();

lieuNatal.brancher();
