/* ================= v310 : la journée d'une bête =================
   Les envies venaient au hasard ; elles viennent maintenant à leur heure. Le matin on va à son herbe, à midi à son ombre, le soir à l'endroit d'où l'on voit loin.
   Ces lieux sont les siens et le restent. En chemin on s'arrête, chacun à sa façon : c'est à cela qu'on la reconnaît quand on la suit. */
const MOMENTS = {
  matin: { quoi: 'herbe', d: 17, mot: 'est à son herbe du matin' },
  midi: { quoi: 'ombre', d: 24, mot: 'fait la sieste à sa place' },
  tantot: { quoi: 'tour', d: 9, mot: 'fait son petit tour' },
  soir: { quoi: 'vue', d: 18, mot: 'regarde le soir depuis sa place' }
};
/* le même moment, pour celles qui n'ont pas de lieu à elles à portée */
const RYTHME_GESTES = {
  matin: ['frotte', 'gambade'],
  midi: ['repos', 'repos', 'blotti'],
  tantot: ['ami', 'guette', 'frotte'],
  soir: ['contemple', 'blotti']
};
class Rythmes extends Systeme {
  st = { haltes: 0, arrets: 0, lieux: 0, retours: 0 };

  constructor() {
    super('RYT');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  /* le moment de la journée ; les matinaux sont en avance, les rêveurs en retard */
  moment(e) {
    const h = Horloge.soleil(e.p),
      n = motDeCaractere(e),
      s =
        (Horloge.montee(e) > 0 ? h : 2 - h) +
        (n === 'matinal' ? 0.12 : n === 'reveur' || n === 'patient' ? -0.1 : 0) +
        (((e.me.id * 7) % 10) - 4.5) * 0.012;
    return s < 0.62 ? 'matin' : s < 1.22 ? 'midi' : s < 1.6 ? 'tantot' : 'soir';
  }

  jour() {
    return Math.floor(heureDuMonde / Horloge.DUREE_JOUR);
  }

  /* une seule fois par moment et par jour */
  aFaire(e) {
    if (!e.me || e.me.id === undefined || Planete.pleut(e.p)) return null;
    const m = this.moment(e),
      c = this.jour() + m;
    if (e.rym === c) return null;
    return [m, c];
  }

  convient(quoi, q) {
    if (quoi === 'herbe') return !!Sphere.plusProche(herbes, q, 0.03, g => g.amount > 0.3);
    if (quoi === 'ombre')
      return !!(Sphere.plusProche(arbres, q, 0.07, t => t.amt > 1.2 && !t.dead) || Sphere.plusProche(rochers, q, 0.07, x => !x.dead));
    return true;
  }

  chercher(quoi, e, ok, r) {
    const loin = q => ok(q) && Sphere.distance(q, e.p) > 0.03;
    if (quoi === 'herbe') {
      const g = Sphere.plusProche(herbes, e.p, r, g => g.amount > 0.5 && loin(g.p));
      return g && g.p.clone();
    }
    if (quoi === 'ombre') {
      const pres = (L, bon) => Sphere.plusProche(L, e.p, r, x => !x.dead && bon(x) && Sphere.distance(x.p, e.p) > 0.03),
        t = pres(arbres, x => x.amt > 1.2) || pres(rochers, () => true);
      if (!t) return null;
      for (let i = 0; i < 8; i++) {
        const q = Sphere.decaler(t.p, 0.05, e.me.id + i * 0.785, new V3());
        if (ok(q)) return q;
      }
      return null;
    }
    if (quoi === 'tour') return Sphere.autourDe(e.p, r, loin, 12);
    /* voir loin : le plus haut d'une poignée d'endroits */
    let b = null;
    for (let i = 0; i < 9; i++) {
      const q = Sphere.autourDe(e.p, r, loin, 3);
      if (q && (!b || Planete.altitude(q) > Planete.altitude(b))) b = q;
    }
    return b;
  }

  /* ses lieux, gardés avec elle ; trois au plus de chaque sorte, car les troupeaux voyagent */
  lieu(quoi, e, ok, r) {
    const i = e.me,
      H = i.hb || (i.hb = {}),
      L = H[quoi] || (H[quoi] = []);
    if (quoi !== 'tour')
      for (const a of L) {
        const q = depuisTroisNombres(a);
        if (Sphere.distance(q, e.p) < r * 1.3 && ok(q) && this.convient(quoi, q)) {
          this.st.retours++;
          return q;
        }
      }
    const q = this.chercher(quoi, e, ok, r);
    if (q && quoi !== 'tour') {
      L.push(enTroisNombres(q));
      if (L.length > 3) L.shift();
      memoireDePlanete.sale = 1;
      this.st.lieux++;
    }
    return q;
  }

  /* les petits arrêts : ce qui vaut un coup de museau, pas trop loin du chemin */
  detours(e, p, ok) {
    const A = [];
    for (const s of [0.36, 0.7]) {
      const m = new V3().copy(e.p).lerp(p, s).normalize(),
        o = Sphere.plusProche([...herbes, ...rochers], m, 0.05, x => !x.dead && !(x.amount < 0.2)),
        q = o ? Sphere.decaler(o.p, 0.028, rnd(0, TAU), new V3()) : Sphere.decaler(m, 0.02, rnd(0, TAU), new V3());
      if (ok(q) && Sphere.distance(q, e.p) > 0.02) A.push(q);
    }
    return A;
  }

  halte(e, ok, r) {
    const f = this.aFaire(e);
    if (!f) return null;
    const [m, c] = f,
      M = MOMENTS[m],
      p = this.lieu(M.quoi, e, ok, r);
    if (!p) return null;
    e.rym = c;
    this.st.haltes++;
    return { p, quoi: M.quoi, mot: M.mot, E: this.detours(e, p, ok), d: M.d * rnd(0.85, 1.15), ar: 0 };
  }

  /* pour les quatre familles du début */
  lancer(k, e) {
    if (k === 'fox' || k === 'wolf') return false;
    const o = this.halte(e, MOUVEMENTS[k].ok(e), 0.17);
    return !!o && !!lancerEnvie(k, e, 'halte', o);
  }

  /* sa manie, toujours la même */
  static manie(e, t, q) {
    const s = e.me.id % 2 ? 1 : -1;
    switch (e.me.id % 5) {
      case 0 /* se retourne d'où elle vient */:
        q.h = -0.3;
        q.y = 1.25 * s * Math.min(1, t * 1.5);
        break;
      case 1 /* renifle à petits coups */:
        q.h = 0.85 + 0.14 * Math.sin(t * 9);
        q.y = 0.3 * Math.sin(t * 1.4) * s;
        break;
      case 2 /* hoche la tête */:
        q.h = -0.15 + 0.4 * Math.max(0, Math.sin(t * 5));
        q.y = 0;
        break;
      case 3 /* regarde d'un côté, puis de l'autre */:
        q.h = -0.25;
        q.y = (Math.sin(t * 2) > 0 ? 0.9 : -0.9) * s;
        break;
      default:
        /* une bouchée au passage */ q.h = 1.4;
        q.y = 0.1 * Math.sin(t * 5);
    }
  }

  /* arrivée : le corps de chaque moment */
  static tenue(c, t, q) {
    if (c.quoi === 'herbe') {
      q.h = 1.45 + 0.07 * Math.sin(t * 7);
      q.y = 0.3 * Math.sin(t * 0.6);
    } else if (c.quoi === 'ombre') {
      q.f = 1;
      q.h = t < 4 ? -0.05 : 0.3 + 0.03 * Math.sin(t);
      q.y = t < 4 ? 0.5 * Math.sin(t) : 0.1;
    } else if (c.quoi === 'vue') {
      q.h = -0.3 - 0.05 * Math.sin(t * 0.6);
      q.y = 0.35 * Math.sin(t * 0.3);
    } else {
      q.h = -0.1;
      q.y = 0.9 * Math.sin(t * 0.9);
    }
  }

  /* un instant de halte ; faux quand c'est fini */
  tenir(k, e, c, dt, q, K, ok, tourne) {
    c.lg = (c.lg || 0) + dt;
    if (c.lg > 95) return false;
    if (c.ar > 0) {
      c.ar -= dt;
      e.st = 'idle';
      Rythmes.manie(e, 2.6 - c.ar, q);
      return true;
    }
    if (!c.ph) {
      const p = c.E[0] || c.p,
        a = Sphere.distance(e.p, p);
      if (a > 0.014) {
        e.st = 'walk';
        e.stall = Math.min(e.stall || 0, 2);
        const fini = Animal.marcherVers(e, p, K.v * (c.quoi === 'ombre' ? 0.85 : 1), dt, ok) || e.done;
        q.h = 0.02;
        q.y = 0;
        if (!fini) return true;
        e.done = false;
        if (Sphere.distance(e.p, p) > 0.05) {
          if (!c.E.length) return false;
          c.E.shift();
          return true;
        }
      }
      if (c.E.length) {
        c.E.shift();
        c.ar = 2.6;
        this.st.arrets++;
        return true;
      }
      c.ph = 1;
      c.t = 0;
    }
    e.st = c.quoi === 'ombre' ? 'rest' : c.quoi === 'herbe' ? 'graze' : 'idle';
    if (c.quoi === 'vue' || c.quoi === 'ombre') tourne(directionDuSoleil);
    Rythmes.tenue(c, c.t, q);
    return c.t < c.d;
  }

  /* pour toutes les autres : leur pas, leur corps */
  lancerAutre(k, e) {
    if (MOUVEMENTS_DE_TOUS[k].j || e.petit) return false;
    const f = this.aFaire(e);
    if (!f) return false;
    if (f[0] !== 'matin') {
      const o = this.halte(e, q => cxSol(k, e, q), 0.1);
      if (o && lancerMouvement(k, e, 'halte', o)) return true;
    }
    e.rym = f[1];
    return !!lancerMouvement(k, e, pick(RYTHME_GESTES[f[0]]));
  }

  tenirAutre(k, e, c, dt, q) {
    c.lg = (c.lg || 0) + dt;
    if (c.lg > 80) return false;
    const o = {};
    if (c.ar > 0) {
      c.ar -= dt;
      Rythmes.manie(e, 2.6 - c.ar, o);
    } else if (!c.ph) {
      if (!e.marcherVers(c, c.E[0] || c.p, MOUVEMENTS_DE_TOUS[k].v, dt)) return c.t < 45;
      e.moving = 0;
      if (c.E.length) {
        c.E.shift();
        c.ar = 2.6;
        this.st.arrets++;
      } else {
        c.ph = 1;
        c.t = 0;
      }
      return true;
    } else {
      Rythmes.tenue(c, c.t, o);
      if (c.quoi === 'vue') tournerLaTeteVers(e, directionDuSoleil, dt * 2);
    }
    q.hd = clamp((o.h || 0) * 0.7, -0.35, 0.75);
    q.ny = clamp((o.y || 0) * 0.6, -0.6, 0.6);
    q.co = o.f && !(MOUVEMENTS_DE_TOUS[k].non || []).includes('repos') ? Math.min(1, c.t * 0.7) : 0;
    return c.t < c.d + (c.ph ? 0 : 60);
  }
}
const rythmes = new Rythmes();
rythmes.brancher();
