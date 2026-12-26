/* ================= v320 : grandir =================
   Un petit n'est pas un grand en réduction. Il naît avec une grosse tête, un corps court, du duvet et des pattes qui ne savent pas encore.
   Tout cela change un peu chaque jour ; sa voix descend, et il s'éloigne de plus en plus loin de sa mère. */
class Enfances extends Systeme {
  st = { escapades: 0, retours: 0, grandis: 0, faux: 0 };
  /* de la naissance à l'âge adulte, en taille */
  static TAILLES = { sheep: [0.5, 1], deer: [0.66, 1.34], wolf: [0.5, 1], fox: [0.5, 1.02], bear: [0.7, 1.5] };

  constructor() {
    super('ENF');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  static sorte(e) {
    return e.lamb !== undefined
      ? 'sheep'
      : e.kind === 'deer'
        ? 'deer'
        : e.pup !== undefined
          ? 'wolf'
          : e.kit || (e.mom && !e.kind)
            ? 'fox'
            : e.mere
              ? 'bear'
              : '';
  }

  /* 1 : vient de naître ; 0 : adulte */
  de(e) {
    const petit = e.lamb || e.fa || e.pup || e.kit || e.petit || e.mere || e.mom;
    if (!petit && !e.enf) return 0;
    if (petit) e.enf = 1;
    const T = Enfances.TAILLES[Enfances.sorte(e)];
    if (!T) return petit ? 0.7 : 0;
    return 1 - Sphere.adoucir(T[0], T[1], e.sc);
  }

  /* à l'image : la silhouette suit, sans jamais sauter */
  avancer(e, r, rdt) {
    const j = this.de(e);
    if (!j && !r.jn) return;
    if (r.jn === undefined) r.jn = j;
    r.jn += (j - r.jn) * Math.min(1, rdt * 0.3);
    if (r.jn < 0.01 && !j) {
      r.jn = 0;
      e.enf = 0;
      this.st.grandis++;
    }
    /* les premiers jours, les pattes hésitent : le corps tangue, et parfois on trébuche */
    if (r.jn > 0.45 && r.a > 0.15 && !r.rn) {
      const k = (r.jn - 0.45) * 1.8;
      _roul += k * 0.11 * Math.sin(r.ph * 0.5 + 1.3 * Math.sin(r.ph * 0.23));
      if ((r.fx = (r.fx || 0) - rdt) < -3 && Math.random() < rdt * 0.12 * k) {
        r.fx = 0.7;
        this.st.faux++;
      }
      if (r.fx > 0) _tilt += 0.3 * Math.sin(Math.PI * clamp(r.fx / 0.7, 0, 1));
    }
  }

  /* la silhouette part au nuanceur avec le galop : la partie paire est l'enfance, le reste le galop */
  static serrer(g, r) {
    return r.jn > 0.02 ? 2 * Math.round(r.jn * 20) + clamp(g, 0, 1) : g;
  }

  /* jusqu'où il ose aller */
  laisse(e) {
    return 0.028 + 0.075 * Math.pow(1 - this.de(e), 1.2);
  }

  /* une petite exploration : on part, on regarde, on s'aperçoit qu'on est loin, on revient au galop */
  escapade(e, dt, ok, v) {
    const M = e.mom;
    let E = e.esc;
    if (!E) {
      if (!(M && M.p) || M.moving || e.play || Horloge.faitNuit(e.p) || Planete.pleut(e.p) || Math.random() > dt * 0.035) return false;
      const l = this.laisse(e),
        q = Sphere.decaler(M.p, l * rnd(0.9, 1.5), rnd(0, TAU), new V3());
      if (!ok(q)) return false;
      E = e.esc = { q, ph: 'part', t: 0 };
      this.st.escapades++;
    }
    E.t += dt;
    if (E.t > 24 || Horloge.faitNuit(e.p)) {
      e.esc = null;
      return false;
    }
    if (E.ph === 'part') {
      e.st = 'walk';
      if (Animal.marcherVers(e, E.q, v * 0.75, dt, ok) || e.done || Sphere.distance(e.p, E.q) < 0.008) {
        e.done = false;
        E.ph = 'regarde';
        E.t = 0;
      } else if (e.stall > 2) e.esc = null;
    } else if (E.ph === 'regarde') {
      e.moving = 0;
      e.st = 'idle';
      if (E.t > 2.5 + 3 * (1 - this.de(e))) {
        E.ph = 'revient';
        E.t = 0;
        if (e.hop !== undefined) e.hop = 1.2;
      }
    } else {
      e.st = 'walk';
      Animal.marcherVers(e, M.p, v * 2.4, dt, ok);
      if (Sphere.distance(e.p, M.p) < 0.03 || e.done || !(M && M.p)) {
        e.done = false;
        e.esc = null;
        this.st.retours++;
      }
    }
    return true;
  }

  /* une voix de petit descend en même temps qu'il grandit */
  voix(k, p) {
    const L =
      k === 'sheep' ? betes.flock : k === 'deer' ? contemplation.walkers : k === 'wolf' ? betes.wolves : k === 'fox' ? betes.foxes : null;
    if (!L || !p) return 0;
    const e = Sphere.plusProche(L, p, 0.004, () => true);
    return e ? this.de(e) : 0;
  }

  relire(L) {
    for (const o of L) {
      const e = o.o;
      if (!e || !(e.lamb || e.fa || e.pup)) continue;
      const j = this.de(e),
        n = e.lamb ? 'agneau' : e.fa ? 'faon' : 'louveteau';
      if (e.esc) o.t = e.esc.ph === 'revient' ? 'Trop loin ! Vite, retourner près d’elle' : 'Un ' + n + ' s’éloigne un peu, pour voir';
      else if (j > 0.8) o.t = 'Un ' + n + ' tout neuf. Ses pattes hésitent encore';
      else if (j < 0.2) o.t = 'Ce ' + n + ' n’en est presque plus un';
    }
  }
}
const enfances = new Enfances();
enfances.brancher();
