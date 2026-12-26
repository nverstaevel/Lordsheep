/* ================= v327 : avant et après l'orage =================
   Juste avant, le vent tombe : plus une feuille ne bouge. Puis la première rafale arrive d'un coup, et l'orage derrière elle.
   Après, la pluie continue sous les arbres : les feuilles s'égouttent, de moins en moins vite. Un souffle, et tout retombe d'un coup. */
class ApresLaPluie extends Systeme {
  t = 0;
  ts = 0;
  /* les arbres mouillés près de nous */
  M = [];
  st = { calmes: 0, fronts: 0, gouttes: 0, secousses: 0 };

  constructor() {
    super('APL');
  }

  recommencer() {
    this.M = [];
    this.t = this.ts = 0;
    this.av = null;
  }

  /* le vent que veut le ciel, corrigé par l'attente : dix secondes sans un souffle */
  souffle(v) {
    const E = orages.ev;
    if (!E || E.k !== 'orage') {
      this.av = null;
      return v;
    }
    if (E.t < 9) {
      if (this.av !== E) {
        this.av = E;
        this.st.calmes++;
      }
      orages.gust = 0;
      return 0.06;
    }
    if (this.av === E) {
      this.av = null;
      orages.gust = 1.3;
      this.st.fronts++;
      contemplation.evenement('gust', contemplation.vc);
    }
    return v;
  }

  mouiller() {
    const vc = contemplation.vc;
    for (const t of arbres) {
      if (t.dead || t.amt < 1) t.eg = 0;
      else if (ecosysteme.snow < 0.3 && Planete.pleut(t.p)) t.eg = Math.min(1, (t.eg || 0) + 0.12);
      else if (t.eg) t.eg = t.eg < 0.02 ? 0 : t.eg * 0.975;
    }
    this.M = positionDeVue.d < 17 ? arbres.filter(t => t.eg > 0.03 && t.p.dot(vc) > 0.972) : [];
  }

  vivre(dt) {
    if (relief.play || (this.t -= dt) > 0) return;
    this.t = 0.8;
    this.mouiller();
  }

  goutter(t) {
    const q = Sphere.decaler(t.p, 0.034 * t.s * Math.sqrt(Math.random()), rnd(0, TAU), _pl1),
      h = Planete.rayonDuSol(t.p) + Dessin.cime(t) * rnd(0.55, 0.75);
    lancerParticule(0, _pl2.copy(q).multiplyScalar(h), q, 0.01, 0, 1.1, 0.017, '#bfe6ff', 2.6);
    this.st.gouttes++;
    if (this.ts <= 0) {
      this.ts = rnd(0.12, 0.7);
      Sons.bruit('goutte', q);
    }
  }

  dessiner(rdt) {
    this.ts -= rdt;
    if (relief.play || !this.M.length || !(rdt < 0.2)) return;
    for (const t of this.M) {
      /* la feuille s'ébroue quand le vent la prend */
      const g = czGustAt(t.p);
      if (g > 0.55 && t.eg > 0.15 && !(t.sec > 0)) {
        t.sec = 4;
        t.eg *= 0.75;
        this.st.secousses++;
        for (let i = 0; i < 7; i++) this.goutter(t);
      }
      t.sec = Math.max(0, (t.sec || 0) - rdt);
      if (Math.random() < rdt * (0.15 + 2.2 * t.eg * t.eg)) this.goutter(t);
    }
  }
}
const apresLaPluie = new ApresLaPluie();
apresLaPluie.brancher();
