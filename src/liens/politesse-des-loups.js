/* ================= v398 : chacun sa place dans la meute =================
   Une meute est une famille : les parents devant, puis les grands enfants, et un dernier, celui que tout le monde bouscule un peu et avec qui tout le monde joue.
   Dans la journée, l'un d'eux se lève et va saluer les parents, tête basse, un coup de langue au coin de la gueule. Les autres suivent, par ordre d'âge.
   Le dernier se couche devant eux, ventre au ciel, et c'est lui qui les fait se lever pour jouer. */
class PolitesseDesLoups extends Systeme {
  on = 1;
  t = 14;
  X = null;
  st = { saluts: 0, ceremonies: 0, jeux: 0 };

  constructor() {
    super('PLO');
  }

  recommencer() {
    this.t = 14;
    this.X = null;
    for (const k in this.st) this.st[k] = 0;
  }

  /* les parents d'abord, puis du plus vieux au plus jeune */
  static rangs() {
    const W = betes.wolves.filter(w => !w.pup && !w.adieu),
      n = w => (w.me && w.me.nee !== undefined ? w.me.nee : w.me ? w.me.id : 999);
    return [...W.slice(0, 2), ...W.slice(2).sort((a, b) => n(a) - n(b))];
  }

  static rang(w) {
    return PolitesseDesLoups.rangs().indexOf(w);
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on || !betes.pack) return;
    if (this.X) return this.mener(dt);
    if ((this.t -= dt) > 0) return;
    this.t = 9;
    const L = PolitesseDesLoups.rangs();
    if (
      betes.pack.st !== 'rest' ||
      L.length < 3 ||
      L[0].p.dot(contemplation.vc) < 0.75 ||
      L.filter(w => estLibrePourUneEnvie('wolf', w)).length < Math.min(3, L.length)
    )
      return;
    const c = estLibrePourUneEnvie('wolf', L[0]) && lancerEnvie('wolf', L[0], 'rang', { d: 60, et: 'recoit' });
    if (!c) return;
    this.X = { a: L[0], L: L.slice(1), t: 1.5, n: 0 };
    this.st.ceremonies++;
  }

  /* l'un après l'autre, sans se presser */
  mener(dt) {
    const X = this.X;
    if (betes.pack.st !== 'rest' || !X.a.cra || X.a.cra.k !== 'rang') return this.finir(betes.pack.st + (X.a.cra ? X.a.cra.k : ''));
    if ((X.t -= dt) > 0) return;
    if (!X.L.length) {
      if (!betes.wolves.some(w => w !== X.a && w.cra && w.cra.k === 'rang')) this.finir();
      return;
    }
    const w = X.L.shift();
    X.t = 3.4;
    if (!estLibrePourUneEnvie('wolf', w)) {
      /* il a mieux à faire : on repassera par lui */
      X.L.push(w);
      X.t = 1.5;
      if ((X.e = (X.e || 0) + 1) > 14) this.finir('attente');
      return;
    }
    const der = !X.L.length && X.n > 0;
    X.n++;
    if (lancerEnvie('wolf', w, 'rang', { o: X.a, d: 40, et: 'salue', der })) this.st.saluts++;
  }

  finir(r) {
    this.fin = r;
    const a = this.X.a;
    if (a.cra && a.cra.k === 'rang') finirEnvie(a);
    this.X = null;
    this.t = rnd(75, 140);
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    c.te = (c.te || 0) + dt;
    if (c.et === 'recoit') {
      /* il se tient droit, et regarde ailleurs, comme il convient */
      c.ph = 1;
      const x = betes.wolves.find(w => w !== e && w.cra && w.cra.k === 'rang' && Sphere.distance(w.p, e.p) < 0.11);
      if (x) tourner(x.p);
      poser(x ? -0.16 : -0.28, x ? 0.35 * Math.sin(c.te * 1.3) : 0.5 * Math.sin(c.te * 0.5), 0);
      return c.te < 55;
    }
    const o = c.o;
    if (!o || !o.cra || o.cra.k !== 'rang') return false;
    if (!c.la) {
      /* tête basse, un peu de côté */
      poser(0.5, 0, 0);
      const d = Sphere.distance(e.p, o.p),
        q = Sphere.decalerVers(o.p, _loA.copy(e.p).sub(o.p), 0.08);
      if (Math.abs(d - 0.08) < 0.008 || aller(q, v * (d > 0.12 ? 1 : 0.6)) || c.te > 15) {
        c.la = 1;
        c.te = 0;
      }
      return c.te < 16;
    }
    c.ph = 1;
    tourner(o.p);
    if (c.te < 3.2) poser(-0.3 + 0.12 * Math.sin(c.te * 11), 0.12 * Math.sin(c.te * 6), 0);
    else if (!c.der) return false;
    else if (c.te < 8.5) poser(-0.25, 0.7 * Math.sin(c.te * 2.4), 0, 1);
    else {
      /* debout d'un coup : qui veut jouer ? */
      if (!c.jeu) {
        c.jeu = 1;
        this.st.jeux++;
        e.hop = 1;
      }
      poser(0.45, 0.3 * Math.sin(c.te * 9), 0.9);
      return c.te < 10.5;
    }
    return true;
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && o.o.cra;
      if (!c || c.k !== 'rang') continue;
      o.t =
        c.et === 'recoit'
          ? 'Les siens viennent le saluer, chacun son tour'
          : !c.la
            ? 'S’approche tête basse. C’est la politesse des loups'
            : c.der && c.te > 3.2
              ? c.jeu
                ? 'Et maintenant, qui veut jouer ?'
                : 'Le dernier de la meute, ventre au ciel'
              : 'Un coup de langue au coin de la gueule';
    }
  }
}
const politesseDesLoups = new PolitesseDesLoups();
const _loA = new V3();
Membres.ENVIES.rang = () => politesseDesLoups;
Object.assign(CAD_, { rang: 60 });
Object.assign(CXD, { rang: 60 });
Object.assign(CADIT, { rang: 'tient sa place dans la meute' });
politesseDesLoups.brancher();
