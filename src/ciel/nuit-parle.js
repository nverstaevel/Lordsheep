/* ================= v328 : la nuit =================
   La nuit a son propre pas. Au crépuscule on s'appelle encore ; au cœur de la nuit, de longs silences, puis une voix, très loin, et une autre qui lui répond.
   Avant l'aube, les premières notes reviennent. La lune change tout : pleine, on y voit et les loups chantent ; nouvelle, il ne reste que les étoiles et des yeux. */
class NuitQuiParle extends Systeme {
  t = 6;
  st = { appels: 0, reponses: 0, choeurs: 0 };
  Q = [];

  constructor() {
    super('NQP');
  }

  recommencer() {
    this.t = 6;
    this.Q = [];
  }

  /* 0 au coucher, 1 au plus noir, puis on redescend vers l'aube (négatif) */
  static heure(p) {
    const e = p.dot(directionDuSoleil),
      k = clamp((-0.05 - e) / 0.6, 0, 1);
    return Horloge.montee({ p }) > 0 ? -k : k;
  }

  /* qui peut parler cette nuit, ici */
  voixDIci(vc) {
    const L = [],
      pres = (E, a) => E.filter(e => e && e.p && e.p.dot(vc) > Math.cos(a));
    for (const o of pres(betes.owls, 1.1)) L.push(['owl', o, 3]);
    if (Horloge.lune() > 0.75 || ecosysteme.si === 3) for (const w of pres(betes.wolves, 1.2)) L.push(['wolf', w, 0.7]);
    for (const f of pres(betes.foxes, 0.9)) if (f.st !== 'sleep') L.push(['fox', f, ecosysteme.si === 3 ? 1.6 : 0.6]);
    if (ecosysteme.si < 2) for (const f of pres(betes.frogs, 0.7)) L.push(['frog', f, 0.5]);
    if (ecosysteme.si === 2) for (const d of pres(contemplation.walkers, 0.9)) if (d.kind === 'deer') L.push(['deer', d, 0.4]);
    return L;
  }

  /* une voix lointaine : jamais au-dessus de nous, toujours de quelque part */
  loin(vc, p, a, b) {
    const d = Sphere.distance(vc, p);
    if (d > a) return p.clone();
    const c = _pl1.copy(p).addScaledVector(vc, -p.dot(vc));
    if (c.lengthSq() < 1e-8) c.copy(Sphere.capAuHasard(vc));
    return vc.clone().multiplyScalar(Math.cos(b)).addScaledVector(c.normalize(), Math.sin(b)).normalize();
  }

  appeler(vc, h) {
    const L = this.voixDIci(vc);
    if (!L.length) return;
    let s = 0;
    for (const x of L) s += x[2];
    let r = Math.random() * s,
      x = L[0];
    for (const y of L)
      if ((r -= y[2]) <= 0) {
        x = y;
        break;
      }
    const [k, e] = x,
      v = 0.3 - 0.1 * Math.abs(h);
    this.st.appels++;
    this.Q.push([0, k, this.loin(vc, e.p, 0.25, 0.32), v]);
    /* quelqu'un d'autre, ailleurs, l'a entendu */
    const autre = L.filter(y => y[0] === k && y[1] !== e)[0];
    if (k === 'wolf') {
      this.st.choeurs++;
      for (let i = 0; i < 2; i++)
        this.Q.push([1.4 + i * 1.2 + rnd(0, 0.6), k, this.loin(vc, autre ? autre[1].p : e.p, 0.3, 0.38 + i * 0.05), v * 0.8]);
    } else if (Math.random() < 0.75) {
      this.st.reponses++;
      const q = autre ? this.loin(vc, autre[1].p, 0.35, 0.42) : Sphere.decaler(vc, 0.42, rnd(0, TAU), new V3());
      this.Q.push([rnd(2.4, 4.5), k, q, v * 0.55]);
    }
  }

  vivre(dt) {
    if (relief.play) return;
    const vc = contemplation.vc;
    for (const q of this.Q)
      if ((q[0] -= dt) <= 0) {
        q.x = 1;
        Sons.voix(q[1], q[2], q[1] === 'deer' ? 'cerf' : '', q[3]);
      }
    if (this.Q.some(q => q.x)) this.Q = this.Q.filter(q => !q.x);
    if ((this.t -= dt) > 0) return;
    this.t = 4;
    if (!Horloge.faitNuit(vc) || Planete.pleut(vc) || positionDeVue.d > 24 || plongee.on) return;
    const h = NuitQuiParle.heure(vc);
    /* plus la nuit est profonde, plus on attend */
    this.t = rnd(8, 14) + 24 * Math.max(0, h) + 10 * Math.max(0, -h);
    this.appeler(vc, h);
  }
}
const nuitQuiParle = new NuitQuiParle();
nuitQuiParle.brancher();
