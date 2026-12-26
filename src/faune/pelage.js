/* ================= v307 : le pelage et la plume =================
   La bête porte le temps qu'il fait. Trempée, sa toison fonce et colle au corps ; le vent la rebrousse ; la neige se pose sur son dos, le sable aussi, la boue monte aux pattes.
   Rien ne s'efface d'un coup : on sèche au soleil, on secoue le plus gros, le reste s'en va en marchant. */
class Pelages {
  on = 1;
  st = { trempes: 0, enneiges: 0, sables: 0, boueux: 0, secoues: 0 };

  /* r.pe = { m : mouillé, d : dépôt, k : sa sorte, h : hérissé, t : prochain relevé, v... : ce qu'on vise } */
  avancer(e, r, rdt) {
    if (!this.on || !(rdt > 0) || rdt > 0.3) return;
    if (positionDeVue.d > 21 && !r.pe) return;
    const o = r.pe || (r.pe = this.naitre(e));
    if ((o.t -= rdt) <= 0) this.relever(e, r, o);
    const bouge = r.a > 0.15 ? 1 : 0;
    o.m = clamp(o.m + (o.eau ? 0.16 : -0.011 * (1 + 1.6 * o.soleil + 0.6 * leVent)) * rdt, 0, 1);
    if (o.vers !== o.k && o.vers >= 0) {
      /* une sorte chasse l'autre */
      o.d -= rdt * 0.25;
      if (o.d <= 0) o.k = o.vers;
    } else if (o.vers === o.k) o.d += rdt * o.vite;
    else o.d -= rdt * (o.k === 0 ? 0.006 + 0.03 * o.soleil + (Planete.estEnneige(e.p) ? 0 : 0.03) : 0.008) * (1 + 2 * bouge);
    if (o.k !== 0 && o.eau > (o.k === 2 ? 1 : 0)) o.d -= rdt * 0.12;
    o.d = clamp(o.d, 0, o.vers === o.k ? o.haut : 1);
    /* on s'ébroue : une bouffée, et le poil reste en épis un moment */
    if ((r.eb > 0 || (r.rn && r.rn.k === 'ebroue' && r.rn.t > 0.4)) && (o.m > 0.05 || o.d > 0.05 || o.h < 1)) {
      if (!o.se) {
        o.se = 1;
        this.st.secoues++;
        if (o.d > 0.25 && e.vp.dot(contemplation.vc) > 0.92) lancerGerbe(0, e.p, PLG_C[o.k], 7, 0.6, 0.9, 0.5, 0.028, 3);
      }
      o.m = Math.max(o.m - rdt * 0.6, Math.min(o.m, 0.22));
      o.d = Math.max(0, o.d - rdt * 0.7);
      o.h = Math.min(1, o.h + rdt * 2);
    } else {
      if (!(r.eb > 0)) o.se = 0;
      const vise = clamp((leVent - 0.55) * 0.8, 0, 0.8) + (r.ra && r.ra.f && r.ra.f.peur ? 0.6 : 0);
      o.h += (clamp(vise, 0, 1) - o.h) * Math.min(1, rdt * (vise > o.h ? 2 : 0.25));
    }
  }

  /* une bête qu'on découvre porte déjà le temps qu'il a fait */
  naitre(e) {
    const o = { m: 0, d: 0, k: 0, h: 0, t: 0, eau: 0, soleil: 0, vers: -1, vite: 0, haut: 1, se: 0 };
    if (Planete.pleut(e.p) && ecosysteme.si < 3) o.m = rnd(0.5, 0.9);
    else if (ecosysteme.si === 3 && Planete.pleut(e.p)) o.d = rnd(0.3, 0.7);
    return o;
  }

  relever(e, r, o) {
    o.t = rnd(0.5, 0.9);
    const p = e.p,
      pluie = Planete.pleut(p),
      neige = orages.entrer(p, 'neige') || orages.entrer(p, 'blizzard') || (pluie && (ecosysteme.si === 3 || Planete.estPolaire(p))),
      dans = Planete.altitude(p) < NIVEAU_DES_TERRES,
      d0 = o.d;
    o.soleil = clamp(directionDuSoleil.dot(p) * 1.5, 0, 1);
    o.eau = dans ? 2 : pluie && !neige ? 1 : 0;
    o.vers = -1;
    if (neige) {
      o.vers = 0;
      o.vite = orages.entrer(p, 'blizzard') ? 0.05 : 0.022 * (r.a > 0.15 ? 0.5 : 1);
      o.haut = 1;
    } else if (orages.entrer(p, 'sable')) {
      o.vers = 1;
      o.vite = 0.05;
      o.haut = 0.9;
    } else if (r.rn && r.rn.k === 'roulade' && !dans) {
      const n = Planete.estEnneige(p) && ecosysteme.si === 3;
      o.vers = n ? 0 : Planete.estDesert(p) ? 1 : -1;
      o.vite = 0.25;
      o.haut = 0.8;
    } else if (e.st === 'wallow' || (r.a > 0.12 && !dans && pluie && !Planete.estDesert(p) && !Planete.estPolaire(p))) {
      o.vers = 2;
      o.vite = e.st === 'wallow' ? 0.2 : 0.012;
      o.haut = e.st === 'wallow' ? 1 : 0.55;
    }
    if (o.m >= 0.5 && !o.mu) {
      o.mu = 1;
      this.st.trempes++;
    } else if (o.m < 0.2) o.mu = 0;
    if (d0 >= 0.3 && !o.vu) {
      o.vu = 1;
      this.st[['enneiges', 'sables', 'boueux'][o.k]]++;
    } else if (d0 < 0.1) o.vu = 0;
  }

  /* le souffle, et le pelage dans la partie entière du même nombre : mouillé 16, dépôt 16, sorte 3, hérissé 8 */
  serrer(r, souffle) {
    const o = r.pe,
      /* le duvet des petits */
      h = o && Math.max(o.h, 0.55 * (r.jn || 0));
    if (!o || (o.m < 0.03 && o.d < 0.03 && h < 0.06)) return souffle;
    const n = Math.round(o.m * 15) + 16 * (Math.round(o.d * 15) + 16 * (o.k + 3 * Math.round(h * 7)));
    return 1 + n + clamp(souffle * 5 + 0.5, 0, 0.995);
  }
}
const pelages = new Pelages();
const PLG_C = [
  ['#ffffff', '#eaf4ff'],
  ['#e0b87a', '#c99a5c'],
  ['#6b4e36', '#8a6a4a']
];
