/* ================= v210 : les grandes rencontres =================
   Rarement, deux qui n'ont rien à se dire s'arrêtent l'un devant l'autre. Ils s'approchent, se regardent longtemps, puis chacun reprend son chemin. Personne ne l'annonce. */
class GrandesRencontres extends Systeme {
  t = 20;
  cd = 60;
  c = null;
  st = {};
  vu = {};

  constructor() {
    super('GRE');
  }

  recommencer() {
    this.c = null;
    this.cd = 60;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || !enContemplation()) return;
    const c = this.c;
    this.cd -= dt;
    if (c) {
      c.t += dt;
      const d = Sphere.distance(c.x.p, c.y.p);
      if (!c.dit && c.t > 5 && d < (c.k === 'grgeants' ? 0.18 : 0.13) && (c.x.cra || c.x.cax) && (c.y.cra || c.y.cax)) {
        c.pr = (c.pr || 0) + dt;
        if (c.pr > 4) {
          c.dit = 1;
          if (c.x.p.dot(contemplation.vc) > 0.95) this.noter(c.k, c.x.p);
        }
      }
      if (c.t > 48 || (!(c.x.cra || c.x.cax) && !(c.y.cra || c.y.cax))) {
        this.cd = c.dit ? rnd(260, 420) : 25;
        this.fin = c;
        this.c = null;
      }
      return;
    }
    if (this.cd > 0 || (this.t -= dt) > 0) return;
    this.t = 3;
    if (Planete.pleut(contemplation.vc)) return;
    const Q = [];
    for (const [k, a, b] of GRQ4) {
      const A = greL(a).filter(e => e.p.dot(contemplation.vc) > 0.93 && greOk(a, e));
      if (!A.length) continue;
      const B = greL(b).filter(e => e.p.dot(contemplation.vc) > 0.9 && greOk(b, e));
      for (const x of A)
        for (const y of B) {
          const d = Sphere.distance(x.p, y.p);
          if (x !== y && d < 0.21 && d > 0.05) Q.push([d + (this.vu[k] || 0) * 0.1, k, a, b, x, y]);
        }
    }
    if (!Q.length) return;
    Q.sort((x, y) => x[0] - y[0]);
    const q = Q[0];
    if (this.lancer(...q.slice(1))) this.vu[q[1]] = (this.vu[q[1]] || 0) + 1;
    else this.t = 8;
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  lancer(k, a, b, x, y) {
    const P = [
        [a, x, y, b],
        [b, y, x, a]
      ],
      C = [];
    for (const [s, e, o, so] of P)
      C.push(
        MOUVEMENTS[s]
          ? caLance(s, e, 'approche', { o, d: 30 })
          : cxLance(s, e, 'rencontre', { o, gap: cxW(s, e, 1) + (MOUVEMENTS[so] ? MOUVEMENTS[so].d * 0.6 : cxW(so, o, 1)) + 0.012 })
      );
    if (!C[0] || !C[1]) {
      if (C[0]) MOUVEMENTS[a] ? caFin(x) : cxFin(x);
      if (C[1]) MOUVEMENTS[b] ? caFin(y) : cxFin(y);
      return 0;
    }
    this.c = { k, a, b, x, y, t: 0, dit: 0 };
    return 1;
  }
}
const grandesRencontres = new GrandesRencontres();
const GRQ4 = [
  ['grcerfrenard', 'deer', 'fox'],
  ['grmoutoncerf', 'sheep', 'deer'],
  ['grgeants', 'eleph', 'girafe'],
  ['grblancs', 'boeufmusque', 'loupblanc'],
  ['grours', 'deer', 'bear'],
  ['grloupours', 'wolf', 'bear']
];
const greL = k =>
    k === 'sheep'
      ? betes.flock.filter(e => !e.lamb)
      : k === 'deer'
        ? contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa)
        : k === 'fox'
          ? betes.foxes.filter(e => !e.kit)
          : k === 'wolf'
            ? betes.wolves.filter(e => !e.pup)
            : MOUVEMENTS_DE_TOUS[k].L().filter(e => !e.petit),
  greOk = (k, e) => (MOUVEMENTS[k] ? !e.cra && caLibre(k, e) : cxLib(k, e, 2));
Object.assign(CXD, { rencontre: 30 });
Object.assign(CADIT, { rencontre: 'regarde l’autre, longtemps' });
/* le grand s'approche, baisse la tête, souffle, attend */
function greTient(k, e, c, dt, q) {
  const o = c.o,
    K = MOUVEMENTS_DE_TOUS[k];
  if (!o || o.dead) return true;
  const d = Sphere.distance(e.p, o.p),
    g = c.gap;
  if (!c.ph) {
    if (d > g && c.t < 16 && !e.marcherVers(c, o.p, K.v * 0.75, dt)) {
      q.hd = -0.05;
      return false;
    }
    if (d > g + 0.05) return true;
    c.ph = 1;
    c.t = 0;
    e.moving = 0;
    return false;
  }
  cxTour(e, o.p, dt * 1.6);
  const t = c.t;
  q.hd = t < 3 ? -0.1 : t < 16 ? 0.12 + 0.22 * Sphere.adoucir(3, 7, t) + 0.05 * Math.sin(t * 1.3) : 0.1 * Math.sin(t * 0.6) - 0.06;
  q.ny = t > 18 ? 0.3 * Math.sin(t * 0.5) : 0;
  return false;
}

grandesRencontres.brancher();
