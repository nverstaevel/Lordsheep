/* ================= v311 : le partage d'un point d'eau =================
   La soif grandit avec la chaleur : c'est elle, et non plus l'été seul, qui mène à la mare. Pendant que les uns boivent, un des leurs garde la tête haute ;
   au bout d'un moment quelqu'un le relaie, et il boit à son tour. Seul, on relève la tête bien plus souvent. Et quand la soif est trop forte, l'ordre des tailles ne compte plus. */
class PartageDeLEau extends Systeme {
  st = { gardes: 0, relais: 0, visites: 0, passe: 0, attentes: 0 };
  t = 0;
  G = new Map();

  constructor() {
    super('PEA');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
    this.G.clear();
  }

  vivre(dt) {
    this.t += dt;
    if ((this.mt = (this.mt || 0) - dt) > 0) return;
    this.mt = 8;
    for (const [c, g] of this.G) if (this.t > g.t + 20) this.G.delete(c);
  }

  /* une grosse bête tient plus longtemps ; en été il fait soif deux fois plus vite, et la neige désaltère */
  static vitesse(p) {
    return ecosysteme.si === 1 ? 1.9 + ecosysteme.dry : ecosysteme.si === 3 ? 0.45 : Planete.pleut(p) ? 0.2 : 1;
  }

  soif(e) {
    const s = e.soif || (e.soif = { v: Math.random() * 0.7, t: this.t });
    if (this.t > s.t) {
      s.v = Math.min(1, s.v + ((this.t - s.t) * PartageDeLEau.vitesse(e.p)) / 260);
      s.t = this.t;
    }
    return s.v;
  }

  boire(e, dt) {
    this.soif(e);
    e.soif.v = Math.max(0, e.soif.v - dt / 11);
    e.buvT = this.t;
  }

  /* peut-on venir : l'été, à toute heure du jour ; le reste de l'année, quand on a soif et que l'eau n'est pas prise */
  saison() {
    if (ecosysteme.si === 1) return ecosysteme.f > 0.03 && ecosysteme.f < 0.86 ? 1 : 0.5;
    return ecosysteme.si === 3 && ecosysteme.snow > 0.2 ? 0 : 0.5;
  }

  veut(e) {
    return this.soif(e) > (ecosysteme.si === 1 ? 0.12 : 0.6);
  }

  /* la soif passe devant l'usage */
  passeOutre(J) {
    if (this.soif(J.e) < 0.93) return false;
    if (!J.pas) {
      J.pas = 1;
      this.st.passe++;
    }
    return true;
  }

  /* un groupe, une sentinelle : elle change toutes les cinq secondes, et ce n'est jamais celle qui vient d'arriver */
  garde(cle, e, L) {
    if (L.length < 2) return Math.sin(this.t * 1.15 + ((e.me && e.me.id) || 0) * 1.7) > 0.25;
    let g = this.G.get(cle);
    if (!g) this.G.set(cle, (g = { e: null, t: 0 }));
    if (!g.e || !L.includes(g.e) || this.t > g.t) {
      const av = g.e,
        reste = L.filter(x => x !== av);
      /* celle qui a le moins soif se dévoue */
      let b = reste[0];
      for (const x of reste) if (this.soif(x) < this.soif(b)) b = x;
      g.e = b;
      g.t = this.t + rnd(4.5, 7);
      this.st[av ? 'relais' : 'gardes']++;
    }
    return g.e === e;
  }

  /* la tête haute, d'un horizon à l'autre */
  regarder(e, q) {
    const g = e.guet;
    if (!g || this.t - g > 0.4) return q;
    const u = this.t * 0.55 + ((e.me && e.me.id) || 0);
    return Object.assign({}, q, { h: -0.42, y: 1.05 * Math.sin(u + 0.6 * Math.sin(u * 1.7)), f: 0 });
  }

  /* au bord de la mare : vrai si l'on garde la tête haute */
  aLaMare(J, dt) {
    const L = [];
    for (const j of grandEte.J) if (j.st === 'boit' && j.kd === J.kd) L.push(j.e);
    const v = this.garde(J.kd, J.e, L);
    if (v) {
      J.e.guet = this.t;
      /* le temps de garde n'est pas pris sur le temps de boire */
      if (L.length > 1 && (J.gt = (J.gt || 0) + dt) < 14) J.t += dt;
    } else this.boire(J.e, dt);
    return v;
  }

  /* à la rivière, toute la harde */
  aLaRive(e, j, dt) {
    const L = [];
    for (const m of j.gr || []) if (m.z3 && m.z3.gr === j.gr && m.z3.on) L.push(m);
    const v = this.garde(j.gr, e, L);
    if (v) {
      e.guet = this.t;
      e.st = e.kind ? 'stand' : 'idle';
      if (L.length < 2) return false;
      return (j.gt = (j.gt || 0) + dt) < 16;
    }
    this.boire(e, dt);
    return false;
  }
}
const partageDeLEau = new PartageDeLEau();
partageDeLEau.brancher();
