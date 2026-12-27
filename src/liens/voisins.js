/* ================= v341 : les voisins =================
   À force de se croiser on finit par se connaître, d'une espèce à l'autre. Avec certains on broute côte à côte sans même lever la tête ; avec d'autres on s'arrête, on se toise, et l'on fait un détour.
   Un matin tranquille rapproche un peu, une dispute éloigne pour longtemps. La planète garde ces comptes d'une année à l'autre. */
class Voisins extends Systeme {
  t = 4;
  cd = 10;
  st = { paix: 0, toises: 0, rancunes: 0 };
  /* ce que chacun pense de l'autre avant de se connaître, de -1 à 1 */
  static AVANT = {
    'bear|wolf': -0.7,
    'fox|wolf': -0.6,
    'bear|deer': -0.35,
    'bear|sheep': -0.35,
    'deer|sheep': 0.2,
    'eleph|girafe': 0.3,
    'boeufmusque|loupblanc': -0.6
  };
  static CHASSEURS = new Set(['wolf', 'fox', 'bear', 'loupblanc']);

  constructor() {
    super('VSN');
  }

  recommencer() {
    this.t = 4;
    this.cd = 10;
    for (const k in this.st) this.st[k] = 0;
  }

  static cle(a, b) {
    return a < b ? a + '|' + b : b + '|' + a;
  }

  avis(a, b) {
    const c = Voisins.cle(a, b),
      V = memoireDePlanete.m.vs || {};
    return V[c] ?? Voisins.AVANT[c] ?? 0;
  }

  noterAvis(a, b, d) {
    const V = memoireDePlanete.m.vs || (memoireDePlanete.m.vs = {});
    V[Voisins.cle(a, b)] = Math.round(1000 * clamp(this.avis(a, b) + d, -1, 1)) / 1000;
    memoireDePlanete.sale = 1;
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on) return;
    this.cd -= dt;
    if ((this.t -= dt) > 0) return;
    this.t = 2.5;
    /* tous ceux que l'on voit, une seule fois */
    const L = [];
    for (const e of betes.toutesLesBetes()) {
      if (!e || !e.p || e.dead || e.p.dot(contemplation.vc) < 0.93 || e.lamb || e.fa || e.petit || e.pup) continue;
      const k = Retrouvailles.espece(e);
      if (k) L.push([k, e]);
    }
    const vus = new Set();
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const [a, x] = L[i],
          [b, y] = L[j];
        if (a === b) continue;
        const c = Voisins.cle(a, b);
        if (vus.has(c) || Sphere.distance(x.p, y.p) > 0.13) continue;
        vus.add(c);
        this.croiser(a, x, b, y);
      }
  }

  croiser(a, x, b, y) {
    const alerte = x.al > 0 || y.al > 0 || x.run > 0 || y.run > 0,
      n = this.avis(a, b);
    if (alerte) {
      /* qui chasse n'est pas pardonné */
      if (Voisins.CHASSEURS.has(a) !== Voisins.CHASSEURS.has(b)) this.noterAvis(a, b, -0.03);
      return;
    }
    /* le temps passé en paix ; les vieilles rancunes s'usent moins vite */
    this.noterAvis(a, b, n < 0 ? 0.0015 : 0.004);
    if (this.cd > 0) return;
    if (!Retrouvailles.libre(a, x) || !Retrouvailles.libre(b, y) || x.cra || x.cax || y.cra || y.cax) return;
    const hu = n > 0.3 ? 'paix' : n < -0.25 ? 'rancune' : 'toise';
    if (this.lancer(a, x, y, hu, 0) && this.lancer(b, y, x, hu, 1)) {
      this.cd = rnd(26, 50);
      this.st[hu === 'paix' ? 'paix' : hu === 'toise' ? 'toises' : 'rancunes']++;
    }
  }

  lancer(k, e, o, hu, sec) {
    const c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, 'voisin', { o, hu, sec, te: 0, d: 40 });
    if (c) {
      c.d = 40;
      /* le plus léger des deux s'écarte */
      c.cede = Voisins.poids(e, k) < Voisins.poids(o, Retrouvailles.espece(o)) + (sec ? 0.001 : 0);
    }
    return c;
  }

  static poids(e, k) {
    return (
      ({ fox: 0.2, sheep: 0.4, wolf: 0.7, loupblanc: 0.6, deer: 0.8, bear: 2, boeufmusque: 2.2, girafe: 3, eleph: 5 }[k] ?? 0.5) *
      (e.sc || 1)
    );
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    const o = c.o;
    if (!o || o.dead || o.adieu) return false;
    c.ph = 1;
    c.te += dt;
    const t = c.te,
      d = Sphere.distance(e.p, o.p);
    if (d > 0.3) return false;
    if (c.hu === 'paix') {
      /* un regard, et l'on se remet à manger, un pas plus près */
      if (t < 1.4) {
        tourner(o.p);
        poser(-0.15, 0, 0);
      } else if (c.sec || d < 0.075 || t > 9) poser(Voisins.CHASSEURS.has(k) ? 0.1 : 0.98, 0.15 * Math.sin(t * 0.8), 0);
      else {
        poser(0.4, 0, 0);
        aller(o.p, v * 0.6);
      }
      return t < 15;
    }
    if (t < (c.hu === 'rancune' ? 5 : 3)) {
      tourner(o.p);
      /* la rancune tient la tête basse et le corps raide ; la méfiance la tient haute */
      poser(c.hu === 'rancune' ? 0.22 + 0.03 * Math.sin(t * 9) : -0.36, 0, 0);
      if (c.hu === 'rancune' && !c.cri && t > 1.2 && !c.sec) {
        c.cri = 1;
        Retrouvailles.crier(k, e, 0.45);
      }
      return true;
    }
    if (!c.cede) {
      tourner(o.p);
      poser(-0.2, 0, 0);
      return t < 9;
    }
    /* le détour : on s'en va de côté, sans quitter l'autre des yeux */
    if (!c.p) {
      const ok = MOUVEMENTS[k] ? MOUVEMENTS[k].ok(e) : MOUVEMENTS_DE_TOUS[k].ok;
      c.p = Sphere.autourDe(e.p, 0.13, q => ok(q) && Sphere.distance(q, o.p) > d + 0.04, 25);
      if (!c.p) return false;
    }
    poser(-0.12, 0.6 * c.s, 0);
    return !aller(c.p, v * 1.1) && t < 20;
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && (o.o.cra || o.o.cax);
      if (!c || c.k !== 'voisin') continue;
      o.t =
        c.hu === 'paix'
          ? 'Se connaissent. Chacun mange de son côté'
          : c.hu === 'toise'
            ? 'Se regardent, sans savoir encore'
            : c.cede && c.te > 5
              ? 'Préfère faire le tour'
              : 'Vieille rancune. Personne n’a oublié';
    }
  }
}
const voisins = new Voisins();
Object.assign(CAD_, { voisin: 40 });
Object.assign(CXD, { voisin: 40 });
Object.assign(CADIT, { voisin: 'croise un voisin' });
voisins.brancher();
