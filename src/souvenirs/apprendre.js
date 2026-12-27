/* ================= v223 : apprendre =================
   Le grand s'arrête et regarde le petit essayer. Quand c'est raté, il vient, nez contre nez, et l'on recommence. Quand c'est réussi, les autres petits l'ont vu : ils sauront plus vite. */
class LeconsDuMonde extends Systeme {
  st = {};
  L = [];

  constructor() {
    super('LEC');
  }

  recommencer() {
    this.L = [];
    this.st = {};
  }

  vivre(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const l = this.L[i];
      if ((l.t -= dt) > 0) continue;
      this.L.splice(i, 1);
      const { e, m, k } = l;
      if (e.dead || m.dead || m.cra || m.cax || m.run > 0 || Sphere.distance(e.p, m.p) > 0.14) continue;
      const s = MOUVEMENTS_DE_TOUS[k].es || k;
      let ok = 0;
      if (MOUVEMENTS[s]) {
        if (estLibrePourUneEnvie(s, m)) {
          lancerEnvie(s, m, 'ami', { o: e, d: 9 });
          ok = !!m.cra;
        }
      } else if (MOUVEMENTS_DE_TOUS[s] && estLibrePourUnMouvement(s, m)) {
        lancerMouvement(s, m, 'ami', { o: e, d: 9 });
        ok = !!m.cax;
      }
      if (ok) {
        this.st.console = (this.st.console || 0) + 1;
        noterMouvementVu('leccalin', e);
      }
    }
  }

  essayer(k, e, m) {
    if (!m || !m.p) return;
    if (m.vp && m.rg) echangerUnRegard(e.vp || e.p, 0.6, m, 4.4, { pour: m });
    this.st.essai = (this.st.essai || 0) + 1;
  }

  finir(k, e, m, ok) {
    if (ok) {
      let n = 0;
      const K = MOUVEMENTS_DE_TOUS[k];
      for (const o of K.L())
        if (o !== e && Sphere.distance(o.p, e.p) < 0.16 && (o.petit || K.j || o.mom || o.mere) && ptSait(o) < 1) {
          lesPetits.plus(o, 0.06);
          if (o.rg) echangerUnRegard(e.vp || e.p, 0.5, o, 2.2, { pour: o });
          n++;
        }
      if (n) {
        this.st.vu = (this.st.vu || 0) + 1;
        if (n > 1) noterMouvementVu('lecvu', e);
      }
      return;
    }
    if (Math.random() < 0.55) this.L.push({ k, e, m, t: 2.2 });
  }
}
const leconsDuMonde = new LeconsDuMonde();

leconsDuMonde.brancher();
Systeme.garderLaPlace('DES');
