/* ================= v336 : les visages =================
   L'alerte passe d'une tête à l'autre : l'un se redresse, son voisin l'imite, puis le suivant. Qui est curieux hoche la tête pour mieux voir.
   Après la course on souffle, tête basse ; dans la chaleur ou le soir on somnole debout, la tête tombe par petits bouts, et l'on se réveille d'un coup. */
class Visages {
  on = 1;
  st = { alertes: 0, relayees: 0, curieux: 0, souffles: 0, sommes: 0, sursauts: 0 };
  static DORMEURS = new Set(['sheep', 'deer', 'camel', 'ibex', 'zebre']);

  nuancer(e, r, rdt, q, sp) {
    if (
      !this.on ||
      r.rn ||
      e.cra ||
      e.cax ||
      e.wings ||
      positionDeVue.d > 19 ||
      (q.f || 0) > 0.5 ||
      q.as ||
      e.vp.dot(contemplation.vc) < 0.92
    ) {
      r.vs = null;
      return q;
    }
    const o = r.vs || (r.vs = { al: 0, a0: 0, at: 0, ay: 0, cu: 0, so: 0, p: 0, calme: 0, dodo: 0, dt: rnd(6, 30) });
    o.p = 0;
    const attentif = !!(r.ra && r.ra.f && r.ra.f.w > 0.45);
    if (attentif && !o.a0) this.avertir(e, r, o);
    o.a0 = attentif;
    /* un voisin s'est redressé */
    if (o.at > 0) {
      o.at -= rdt;
      if (o.at <= 0) {
        o.al = rnd(1.1, 2.2);
        this.st.relayees++;
      }
    }
    if (o.al > 0) {
      o.al -= rdt;
      o.calme = 0;
      if (sp < 0.03) {
        o.p = -0.24;
        return Object.assign({}, q, { h: -0.4, y: clamp(o.ay, -1, 1) });
      }
    }
    if (attentif) {
      o.calme = 0;
      /* mieux voir : la tête monte, descend, remonte */
      if (!r.ra.f.peur && sp < 0.02) {
        if (!o.cu) this.st.curieux++;
        o.cu += rdt;
        const u = o.cu % 3.4;
        if (u < 1.3) return Object.assign({}, q, { h: (q.h || 0) + 0.2 * Math.sin((u / 1.3) * TAU) });
      }
      return q;
    }
    o.cu = 0;
    /* reprendre son souffle */
    if ((r.hm_ef || 0) > 0.45 && sp < 0.05 && (q.h || 0) < 0.6) {
      if (!o.so) this.st.souffles++;
      o.so = 1;
      const k = clamp((r.hm_ef - 0.45) * 3, 0, 1);
      _tilt += 0.018 * k * Math.sin(r.hm_bp || 0);
      o.p = 0.2 * k;
      return Object.assign({}, q, { h: lerp(q.h || 0, 0.34 + 0.05 * Math.sin(r.hm_bp || 0), k), y: (q.y || 0) * (1 - 0.7 * k) });
    }
    o.so = 0;
    return this.somnoler(e, r, o, rdt, q, sp);
  }

  /* celui qui voit le premier : les siens l'apprennent par la vue, de proche en proche */
  avertir(e, r, o) {
    this.st.alertes++;
    const k = (MangerPourDeVrai.maniere(e), e.mmk);
    if (!k || k === 'wolf' || k === 'fox' || k === 'bear') return;
    const L = k === 'sheep' ? betes.flock : k === 'boar' ? betesDesPays.boars : contemplation.walkers;
    for (const x of L) {
      if (x === e || !x.rg || !x.rg.vs || x.moving || (x.kind || '') !== (e.kind || '')) continue;
      const d = Sphere.distance(x.p, e.p),
        v = x.rg.vs;
      if (d > 0.14 || v.at > 0 || v.al > 0 || Math.random() < d * 3) continue;
      v.at = 0.18 + d * 7 + rnd(0, 0.25);
      v.ay = yeuxVivants.angle(x, e.vp) * 0.6;
    }
  }

  somnoler(e, r, o, rdt, q, sp) {
    MangerPourDeVrai.maniere(e);
    if (sp > 0.01 || (q.h || 0) > 0.5 || !Visages.DORMEURS.has(e.mmk)) {
      o.calme = 0;
      o.dodo = 0;
      return q;
    }
    o.calme += rdt;
    const s = directionDuSoleil.dot(e.vp),
      lourd = s < 0.25 || (ecosysteme.si === 1 && s > 0.6);
    if (!o.dodo) {
      if (o.calme > 4 && lourd && (o.dt -= rdt) <= 0) {
        o.dodo = 0.001;
        o.dl = rnd(6, 12);
        this.st.sommes++;
      }
      return q;
    }
    o.dodo += rdt;
    const x = o.dodo / o.dl;
    if (x < 1) {
      /* la tête tombe, se rattrape un peu, retombe plus bas */
      const n = Math.floor(x * 4),
        u = x * 4 - n,
        h = (n + Sphere.adoucir(0.1, 0.9, u) - 0.35 * Math.max(0, Math.sin((u - 0.9) * 31))) * 0.17;
      o.p = clamp(x * 1.6, 0, 1);
      return Object.assign({}, q, { h, y: 0.12 * Math.sin(o.dodo * 0.4) });
    }
    /* et le réveil, d'un coup : personne n'a rien vu */
    if (!o.sur) {
      o.sur = 1;
      this.st.sursauts++;
    }
    if (o.dodo > o.dl + 1.6) {
      o.dodo = o.sur = 0;
      o.dt = rnd(20, 60);
    }
    o.p = -0.22;
    return Object.assign({}, q, { h: -0.3, y: 0.7 * Math.sin((o.dodo - o.dl) * 4) });
  }
}
const visages = new Visages();
