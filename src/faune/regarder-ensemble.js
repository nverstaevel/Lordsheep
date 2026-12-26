/* ================= v249 : regarder ensemble =================
   Quand l'un s'arrête pour regarder le soir, un autre vient à côté et regarde aussi. Parfois un troisième. Personne ne dit rien. */
class RegarderEnsemble extends Systeme {
  t = 0;
  st = {};
  vu = 0;

  constructor() {
    super('GXC');
  }

  recommencer() {
    this.st = {};
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !caracteres.on || (this.t -= dt) > 0) return;
    this.t = 1;
    for (const [k, L] of [
      ['sheep', betes.flock],
      ['deer', contemplation.walkers],
      ['wolf', betes.wolves]
    ])
      for (const e of L) {
        const c = e.cra;
        if (!c || c.k !== 'contemple' || c.t < 2 || (c.nb || 0) >= 2 || e.p.dot(contemplation.vc) < 0.8 || Math.random() > 0.45) continue;
        let b = null,
          bd = 0.22;
        for (const o of L) {
          if (o === e || (k === 'deer' && o.kind !== 'deer') || o.cra || !caLibre(k, o)) continue;
          const d = Sphere.distance(o.p, e.p);
          if (d < bd) {
            bd = d;
            b = o;
          }
        }
        if (!b) {
          c.nb = 9;
          continue;
        }
        const s = c.nb ? -1 : 1;
        _gx1.crossVectors(e.p, e.head).normalize();
        const p = new V3()
          .copy(e.p)
          .addScaledVector(_gx1, s * 0.042)
          .normalize();
        if (!MOUVEMENTS[k].ok(b)(p)) {
          c.nb = (c.nb || 0) + 1;
          continue;
        }
        const n = caLance(k, b, 'soiree', { p, av: e, d: 17 });
        if (n) {
          c.nb = (c.nb || 0) + 1;
          c.d = Math.max(c.d, c.t + 15);
        }
      }
  }

  noterVu(s, p, d = 160) {
    this.st[s] = (this.st[s] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.95 || caracteres.vus[s] > caracteres.t - d) return;
    caracteres.vus[s] = caracteres.t;
    contemplation.evenement(s, p);
    Carnet.remarquer(s, p);
  }
}
const regarderEnsemble = new RegarderEnsemble();
const _gx1 = new V3(),
  _gx2 = new V3();

regarderEnsemble.brancher();
