/* ================= v367 : la voix de chacun =================
   Un vieux loup ne hurle pas comme un jeune. L'âge descend la voix et la fait trembler un peu ; la course la presse et la monte ; la fatigue l'étire ; le froid et la pluie la referment.
   Et chacun garde la sienne : on finit par reconnaître qui a parlé. */
class VoixDeChacun extends Systeme {
  st = { vieux: 0, pressees: 0, lasses: 0, transies: 0 };
  dernier = null;

  constructor() {
    super('VDC');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
    this.dernier = null;
  }

  /* la bête qui parle : on ne connaît que l'endroit d'où vient le cri */
  static qui(p) {
    if (!p) return null;
    const e = memoireDePlanete.on && memoireDePlanete.P ? memoireDePlanete.P.get(p) : null;
    if (e) return e;
    for (const L of [betes.flock, contemplation.walkers, betes.wolves, betes.foxes]) for (const b of L) if (b.p === p) return b;
    return null;
  }

  /* [hauteur, durée, tremblement, force] */
  static teinter(e) {
    let h = 1,
      d = 1,
      v = 0,
      f = 1;
    const r = e.rg || {},
      ef = r.hm_ef || 0,
      court = e.run > 0 || e.al > 0 || e.st === 'flee' || e.st === 'chase',
      vieux = e.vag || 0;
    if (vieux > 0.05) {
      h *= 1 - 0.13 * vieux;
      d *= 1 + 0.28 * vieux;
      v = 0.028 * vieux;
      f *= 1 - 0.12 * vieux;
    }
    if (court) {
      h *= 1.09;
      d *= 0.78;
      f *= 1.1;
    } else if (ef > 0.3) {
      /* hors d'haleine : des cris courts, qui retombent */
      h *= 1 - 0.05 * ef;
      d *= 1 - 0.2 * ef;
      f *= 1 - 0.25 * ef;
    } else if (e.st === 'rest' || r.f > 0.5) {
      h *= 0.95;
      d *= 1.18;
      f *= 0.8;
    }
    return [h, d, v, f];
  }

  accorder(k, p) {
    vD = 1;
    vV = 0;
    const e = VoixDeChacun.qui(p);
    if (!e) return 1;
    let [h, d, v, f] = VoixDeChacun.teinter(e);
    if (Planete.pleut(p) && !plongee.on) {
      f *= 0.85;
      d *= 0.92;
      this.st.transies++;
    }
    if (v > 0.01) this.st.vieux++;
    if (d < 0.85) this.st.pressees++;
    else if (d > 1.12) this.st.lasses++;
    this.dernier = [k, h, d, v, f];
    vD = d;
    vV = v;
    vG *= f;
    return h;
  }
}
const voixDeChacun = new VoixDeChacun();
voixDeChacun.brancher();
