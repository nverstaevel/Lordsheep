/* ================= v370 : le pas selon le sol =================
   Qui passe, et sur quoi : le sabot claque sur la roche et s'étouffe dans l'herbe, la patte ne s'entend que sur les feuilles mortes. La boue retient, le gué éclabousse, la neige crisse,
   et quand elle a gelé, la croûte casse sous le poids. */
const PSS = {
  /* [bruit, bande, largeur, durée, force, note basse] */
  herbe: [['bandpass', 1900, 0.9, 0.07, 0.008], 92],
  hautes: [['bandpass', 3000, 0.8, 0.16, 0.009], 84],
  sable: [['lowpass', 900, 0.6, 0.13, 0.009], 0],
  terre: [['lowpass', 1100, 0.7, 0.05, 0.012], 105],
  boue: [['bandpass', 620, 2.4, 0.13, 0.013], 72],
  eau: [['bandpass', 1500, 0.8, 0.17, 0.014], 0],
  feuilles: [['bandpass', 3800, 0.8, 0.11, 0.012], 80],
  roche: [['bandpass', 2300, 3.5, 0.025, 0.016], 190],
  neige: [['bandpass', 2700, 1.4, 0.1, 0.019], 0],
  croute: [['bandpass', 3400, 2.2, 0.045, 0.02], 120],
  glace: [['bandpass', 4300, 5, 0.02, 0.012], 260]
};
class PasSurLeSol {
  st = {};

  /* ce qu'il y a sous le pied */
  static matiere(p) {
    const h = Planete.altitude(p);
    if (Planete.estGelee(p)) return 'glace';
    if (h < NIVEAU_DES_TERRES - 0.002) return 'eau';
    if (Planete.estEnneige(p) && (ecosysteme.snow > 0.3 || Planete.estPolaire(p))) return troisNeiges.croute > 0.5 ? 'croute' : 'neige';
    if (Planete.estMouille(p, 0.001)) return 'eau';
    if (Planete.estDesert(p)) return 'sable';
    if (Planete.estMouille(p, 0.008) || Planete.pleut(p)) return 'boue';
    if (h > 0.13 || Planete.pente(p) > 0.8) return 'roche';
    if (arbres.some(t => !t.dead && t.li > 0.25 && t.p.dot(p) > Math.cos(0.02 * (t.s || 1) + 0.008))) return 'feuilles';
    if (herbesHautes.L.some(o => o.p.dot(p) > 0.9975)) return 'hautes';
    if (tracesDesSaisons.lireEn(p, TRA.boue) > 0.35) return 'terre';
    return 'herbe';
  }

  /* une patte ou un sabot : le sabot a deux temps, l'avant puis l'arrière */
  static sabot(e) {
    return !(
      betes.foxes.includes(e) ||
      betes.wolves.includes(e) ||
      ['bear', 'peng', 'lynx', 'lion', 'hog', 'suri'].includes(e.kind || e.k)
    );
  }

  jouer(e, s, pr, F) {
    const m = PasSurLeSol.matiere(e.p),
      [[ty, f, q, d, v], n] = PSS[m],
      sa = PasSurLeSol.sabot(e),
      t = sortieAudio.ctx.currentTime + 0.02,
      g = pr * (sa ? 1 : m === 'feuilles' || m === 'neige' || m === 'croute' ? 0.75 : 0.4) * (0.75 + 0.25 * s);
    this.st[m] = (this.st[m] || 0) + 1;
    this.m = m;
    for (let i = 0; i < (sa ? 2 : 1); i++) {
      const u = t + i * rnd(0.05, 0.075) * s,
        w = i ? 0.6 : 1;
      hiss(u, d * rnd(0.85, 1.2), v * g * w, ty, (f * rnd(0.88, 1.15)) / Math.sqrt(s), F, { a: d * 0.15, q, f1: f * 0.7 });
      if (n && (sa || m === 'glace'))
        tone(
          'sine',
          (n / Math.sqrt(s)) * rnd(0.95, 1.05),
          (n * 0.62) / s,
          u,
          m === 'roche' || m === 'glace' ? 0.045 : 0.06,
          0.012 * g * w,
          F,
          {
            a: 0.003,
            glide: 0.05
          }
        );
    }
    if (m === 'croute') hiss(t + 0.05, 0.09, 0.012 * g, 'bandpass', 1700, F, { a: 0.01, q: 1.2 });
    else if (m === 'eau') tone('sine', rnd(480, 620), 980, t + 0.03, 0.06, 0.009 * g, F, { a: 0.004, glide: 0.05 });
    else if (m === 'boue') tone('sine', 210, 330, t + d, 0.06, 0.007 * g, F, { a: 0.01, glide: 0.05 });
    else if (m === 'feuilles')
      for (let i = 0; i < 3; i++) hiss(t + rnd(0.02, 0.13), 0.02, 0.008 * g, 'highpass', rnd(3500, 6000), F, { a: 0.002, q: 1 });
  }
}
const pasSurLeSol = new PasSurLeSol();
