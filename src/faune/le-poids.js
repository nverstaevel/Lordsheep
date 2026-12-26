/* ================= v331 : le poids se sent =================
   Freiner, c'est s'asseoir un peu, pattes tendues, et le sol vole. Virer court, c'est planter une patte. Monter pèse, descendre retient.
   Plus une bête est lourde, plus il lui faut de temps pour partir et pour s'arrêter. */
class LePoids {
  on = 1;
  st = { freinages: 0, virages: 0, poussieres: 0 };

  /* ce que le pied soulève : la neige, le sable, la terre ou l'eau */
  static cequiVole(p) {
    if (Planete.estMouille(p)) return ['#dff4ff', '#a9d8f5'];
    if (Planete.estEnneige(p) || Planete.estPolaire(p)) return ['#ffffff', '#e6f1fb'];
    if (Planete.estDesert(p)) return ['#ecd09a', '#d9b678'];
    return ['#b89a6e', '#a8b56a'];
  }

  soulever(e, leg, n) {
    if (positionDeVue.d > 19 || e.vp.dot(contemplation.vc) < 0.93) return;
    this.st.poussieres++;
    lancerGerbe(0, e.vp, LePoids.cequiVole(e.vp), n, 0.5 + leg, 0.5 + leg * 0.7, 0.55, 0.018 + leg * 0.03, 2.2);
  }

  avancer(e, r, rdt, leg) {
    if (!this.on || !(rdt > 0) || rdt > 0.2 || r.v2 === undefined || r.rn || !r.dm_P) return;
    const lourd = clamp((leg - 0.12) / 0.5, 0, 1),
      debout = 1 - Math.min(1, r.f * 1.6),
      frein = r.v2 - r.v1;
    let w = 0,
      tete = 0;
    /* un vrai freinage : on allait vite, et l'on n'avance presque plus */
    if (r.v2 > 2.2 && frein > 1.1 && !(r.fr > 0) && !r.frz) {
      r.fr = r.fr0 = 0.55 + 0.5 * lourd;
      r.frz = 1;
      this.st.freinages++;
      this.soulever(e, leg, 4);
    }
    if (r.v1 > 1.2 && frein < 0.2) r.frz = 0;
    if (r.fr > 0) {
      r.fr -= rdt;
      const x = clamp(1 - r.fr / r.fr0, 0, 1),
        u = x < 0.2 ? x / 0.2 : 1 - Sphere.adoucir(0.35, 1, x);
      /* la croupe descend, la tête remonte ; puis tout le poids revient vers l'avant */
      w -= (0.2 - 0.06 * lourd) * u;
      if (x > 0.45) w += 0.09 * Math.sin((x - 0.45) * 11.4) * (1 - x);
      tete -= 0.24 * u;
      r.dm_l = (r.dm_l || 0) - leg * 0.1 * u;
      r.a += (0.3 * u - r.a) * Math.min(1, rdt * 10) * (r.a > 0.3 ? 1 : 0);
    }
    /* virer court */
    const vire = Math.abs(r.w || 0) * Math.min(1.6, r.v1);
    if (vire > 4.2 && !(r.vz > 0)) {
      r.vz = 0.5;
      this.st.virages++;
      this.soulever(e, leg, 2);
    }
    if (r.vz > 0) r.vz -= rdt;
    r.vi = (r.vi || 0) + (clamp(-(r.w || 0) * Math.min(1.6, r.v1) * 0.045, -0.13, 0.13) - (r.vi || 0)) * Math.min(1, rdt * (7 - 4 * lourd));
    /* la pente : la tête va devant quand on monte, elle reste en arrière quand on descend */
    const marche = Math.min(1, r.v1 * 2) * debout,
      p = clamp(r.sl || 0, -0.5, 0.5) * marche;
    tete += p < 0 ? -p * 0.5 : -p * 0.35;
    if (p > 0.08) w -= p * 0.22;
    _tilt += w * debout;
    _roul += r.vi * debout;
    r.dm_n = (r.dm_n || 0) + tete * debout;
  }

  /* une grosse bête prend son temps : l'élan met plus longtemps à venir */
  static elan(m) {
    const k = m.kind === 'camel' || m.kind === 'bear' ? 0.55 : m.i !== undefined && m.lamb ? 1.3 : 1;
    return 2.6 * k;
  }

  /* la pente ralentit qui monte */
  static cote(m, v) {
    const s = m.rg ? m.rg.sl || 0 : 0;
    return s < -0.06 ? v * (1 - Math.min(0.35, (-s - 0.06) * 0.9)) : v;
  }
}
const lePoids = new LePoids();
