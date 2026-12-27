/* ================= v265 : deux qui ne se ressemblent pas =================
   Un mouton et un cerf. Personne ne sait comment ça a commencé. Ils se retrouvent chaque jour, broutent flanc à flanc, et l'un attend l'autre. La planète s'en souvient d'une année à l'autre. */
class Amities extends Systeme {
  t = 6;
  st = {};
  C = {};

  constructor() {
    super('AMI');
  }

  recommencer() {
    this.t = 6;
    this.P = null;
  }

  vivre(dt) {
    if (relief.play || !caracteres.on || (this.t -= dt) > 0) return;
    this.t = rnd(5, 9);
    const P = this.paire();
    if (!P) return;
    const [a, b] = P;
    if (a.p.dot(contemplation.vc) < 0.7 || a.cra || b.cra) return;
    const d = Sphere.distance(a.p, b.p);
    if (d > 0.42 || !estLibrePourUneEnvie('sheep', a) || !estLibrePourUneEnvie('deer', b)) return;
    const f =
        Math.random() < 0.6
          ? [
              ['sheep', a],
              ['deer', b]
            ]
          : [
              ['deer', b],
              ['sheep', a]
            ],
      [k, e] = f[0],
      [k2, o] = f[1];
    if (lancerEnvie(k, e, 'compagnon', { o, d: 24 })) {
      const c = lancerEnvie(k2, o, 'compagnon', { o: e, att: 1, d: 24 + d * 90 });
      if (c) c.ph = 1;
    }
  }

  noterVu(s, p, d) {
    this.st[s] = (this.st[s] || 0) + 1;
    quatreBois.noter(s, p, d);
  }

  /* les deux, quand ils sont là ; on choisit une fois pour toutes, et l'on remplace celui qui n'est plus */
  paire() {
    if (!memoireDePlanete.on || !memoireDePlanete.m) return null;
    const m = memoireDePlanete.m,
      S = betes.flock.filter(e => !e.lamb && !e.adieu),
      D = contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa && !e.adieu);
    if (this.P && S.includes(this.P[0]) && D.includes(this.P[1])) return this.P;
    const A = m.am2 || [],
      a = S.find(e => e.me && e.me.id === A[0]),
      b = D.find(e => e.me && e.me.id === A[1]);
    let best = null,
      bd = 0.6;
    for (const x of a ? [a] : S)
      for (const y of b ? [b] : D) {
        const d = Sphere.distance(x.p, y.p) + (x.me ? 0 : 0.06) + (y.me ? 0 : 0.06);
        if (d < bd) {
          bd = d;
          best = [x, y];
        }
      }
    if (!best) return null;
    this.P = best;
    const n = best.map(e => (e.me ? e.me.id : null));
    if (n[0] !== A[0] || n[1] !== A[1]) {
      m.am2 = n;
      memoireDePlanete.sale = 1;
    }
    return best;
  }
}
const amities = new Amities();

function amiQ(k, e, c, dt, q, va, tourne, pose, K) {
  const o = c.o,
    t = c.t;
  if (c.att) {
    tourne(o.p);
    const pr = Sphere.distance(e.p, o.p) < 0.075;
    pose(pr && t > 3 ? 'graze' : 'idle');
    q.h = pr ? (t > 3 ? 1.35 : 0.2) : -0.3;
    q.y = pr ? 0.3 * Math.sin(t * 0.6) : 0.12 * Math.sin(t * 0.8);
    return true;
  }
  _gx1.crossVectors(o.p, o.head).normalize();
  c.p = (c.p || new V3())
    .copy(o.p)
    .addScaledVector(_gx1, 0.056 * c.s)
    .normalize();
  if (!va(c.p, 0.016, K.v * 1.25)) {
    q.h = -0.15;
    return true;
  }
  if (!e.cra) return false;
  if (t < 2.4) {
    tourne(o.p);
    pose('idle');
    q.h = 0.15 + 0.15 * Math.sin(t * 3);
    amities.noterVu('amicompagnon', e.p, 240);
  } else {
    _caA.copy(e.p).add(o.head);
    tourne(_caA);
    pose('graze');
    q.h = 1.35 + 0.1 * Math.sin(t * 7);
    q.y = 0.15 * Math.sin(t * 0.7);
    if (Math.sin(t * 0.5) > 0.9) {
      q.h = 0.1;
      q.y = 0.9 * c.s;
    }
  }
  return true;
}
amities.brancher();
