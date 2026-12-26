/* ================= v181 : les équilibres =================
   L'herbe nourrit les lapins, les lapins nourrissent les renards. Beaucoup de lapins une année, davantage de renards la suivante ; trop de renards, et les lapins se font rares.
   Alors les fleurs reviennent, parce que plus personne ne les croque. Personne ne commande, et ça tourne. */
class Equilibres extends Systeme {
  on = 1;
  st = {};
  t = 0;
  an = null;
  L = [];

  constructor() {
    super('EQL');
  }

  recommencer() {
    this.st = {};
    this.an = null;
    this.n = null;
    this.b = 0;
  }

  /* une fois l'an, à l'automne : les renards comptent ce qu'il y a à manger */
  vivre(dt) {
    if (!this.on || !enContemplation() || !memoireDePlanete.on || !memoireDePlanete.m) return;
    if ((this.t -= dt) > 0) return;
    this.t = 4;
    const E = lkE();
    if (!E) return;
    const n = eqN();
    if (ecosysteme.si === 2 && ecosysteme.f > 0.3 && this.an !== memoireDePlanete.m.an) {
      this.an = memoireDePlanete.m.an;
      const F = betes.foxes.filter(f => !f.mom && !f.fa),
        b = eqBut(n);
      E.F = F.length;
      if (F.length < b && betes.foxes.length < 6) {
        const c = Sphere.chercherLieu(
          q =>
            Planete.convientAuxCerfs(q) &&
            q.dot(contemplation.vc) < 0.6 &&
            betes.foxes.every(f => Sphere.distance(f.p, q) > 0.3) &&
            climats.aleatoire(q) < 0.3,
          500
        );
        if (c) {
          betes.foxes.push(
            new Renard({
              p: c,
              head: Sphere.capAuHasard(c),
              hc: c.clone(),
              st: 'walk',
              t: 0,
              sc: TAILLES.fox,
              ph: rnd(0, 9),
              jump: 0,
              eq_n: 1
            })
          );
          if (MEI.fox) MEI.fox.cap = Math.max(MEI.fox.cap || 0, betes.foxes.length);
          memoireDePlanete.relier();
          const f = betes.foxes[betes.foxes.length - 1];
          memoireDePlanete.noter(
            '🦊',
            `${f.me ? f.me.n : 'Un renard'} s’est installé${f.me ? meE(f.me) : ''} ici. Il y avait des lapins partout.`,
            f.me
          );
          this.n = f;
        }
      } else if (F.length > b && F.length > 1) {
        const f = F.find(f => f.eq_n && !f.moving && f.p.dot(contemplation.vc) < 0.5 && !(f.me && (f.me.fav || f.me.co !== undefined)));
        if (f) {
          betes.foxes.splice(betes.foxes.indexOf(f), 1);
          if (f.me) {
            f.me.mo = memoireDePlanete.m.an;
            memoireDePlanete.noter('🦊', `${f.me.n} est parti${meE(f.me)}. Plus assez de lapins pour tout le monde.`, f.me);
          }
          if (MEI.fox) MEI.fox.cap = betes.foxes.length;
        }
      }
    }
    const f = this.n;
    if (f && f.p.dot(contemplation.vc) > 0.95) {
      this.n = null;
      this.noterVu('eqrenard', f.p);
    }
    /* l'herbe garde la trace : rase là où ils sont nombreux, en fleurs là où ils manquent */
    if (ecosysteme.si < 2) {
      const k = n / 24;
      for (const g of herbes) {
        if (Planete.estDesert(g.p)) continue;
        const r = Sphere.plusProcheParmi(lapins, g.p, 0.05);
        if (r && k > 1.1 && g.amount > 0.45) g.amount -= 0.02 * k;
        else if (!r && k < 0.55 && !(g.bloom > 0) && g.amount > 0.5 && Math.random() < 0.035) {
          g.bloom = 60;
          if (g.p.dot(contemplation.vc) > 0.96) this.noterVu('eqfleurs', g.p);
        }
      }
    }
    if (n > 28 && !this.b && ecosysteme.si === 1) {
      const r = lapins.find(r => r.alive && r.p.dot(contemplation.vc) > 0.96);
      if (r) {
        this.b = 1;
        this.noterVu('eqlapins', r.p);
      }
    } else if (n < 18) this.b = 0;
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const equilibres = new Equilibres();
const eqN = () => lapins.filter(r => r.alive).length,
  eqBut = L => (L > 30 ? 4 : L > 20 ? 3 : L > 9 ? 2 : 1);

equilibres.brancher();
