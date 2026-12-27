/* ================= v369 : le vent selon ce qu'il traverse =================
   Le vent n'a pas de voix. Il prend celle de ce qu'il touche : un souffle long dans les sapins, des milliers de petites feuilles, le cliquetis sec des roseaux,
   une plainte dans les branches nues, un sifflement fin quand il emporte le sable. Et chaque rafale vient d'un côté et s'en va de l'autre. */
class VentDansLesChoses extends Systeme {
  st = { rafales: 0 };
  /* ce qui nous entoure, de 0 à 1 */
  a = { sapins: 0, feuilles: 0, roseaux: 0, branches: 0, sable: 0 };
  B = null;
  t = 0;
  ft = 0;
  /* la rafale en route : -1 elle arrive, +1 elle est passée */
  r = 2;
  f = 0;

  constructor() {
    super('VLC');
  }

  recommencer() {
    this.st.rafales = 0;
    this.r = 2;
    this.t = 0;
  }

  monter() {
    this.ctx = sortieAudio.ctx;
    this.B = {
      sapins: nappeDePaysage('bandpass', 640, 0.9),
      feuilles: nappeDePaysage('bandpass', 3300, 0.7),
      roseaux: nappeDePaysage('bandpass', 4700, 2.2),
      branches: nappeDePaysage('bandpass', 390, 6),
      sable: nappeDePaysage('highpass', 6200, 0.6)
    };
  }

  ecouter() {
    const vc = contemplation.vc,
      A = { sapins: 0, feuilles: 0, roseaux: 0, branches: 0, sable: 0 },
      c = Math.cos(0.12),
      pres = p => {
        const d = p.dot(vc);
        return d < c ? 0 : (d - c) / (1 - c);
      };
    for (const s of relief.S || []) A.sapins += pres(s.p);
    for (const t of arbres) {
      if (t.dead || t.amt < 1) continue;
      const w = pres(t.p);
      if (!w) continue;
      const nu = ArbreParArbre.nudite(t);
      A.feuilles += w * (1 - nu);
      A.branches += w * nu;
    }
    for (const o of sousBois.R || []) A.roseaux += pres(o.p);
    if (Planete.pays(vc) === 'sable') A.sable = 3;
    for (const k in A) this.a[k] = Math.min(1, A[k] / 2.6);
  }

  dessiner(rdt) {
    if (!sortieAudio || !sortieAudio.czF || !sortieAudio.amb || sortieAudio.ctx.state !== 'running') return;
    if (!this.B || this.ctx !== sortieAudio.ctx) this.monter();
    if ((this.t -= rdt) <= 0) {
      this.t = 1.2;
      this.ecouter();
    }
    /* une rafale commence quand le vent se lève d'un coup */
    if (orages.gust > (this.g0 || 0) + 0.25) {
      this.r = -1;
      this.f = orages.gust;
      this.c = _vl1.setFromMatrixColumn(camera.matrixWorld, 0).dot(_vl2.crossVectors(orages.ax, contemplation.vc)) > 0 ? 1 : -1;
      this.st.rafales++;
    }
    this.g0 = orages.gust;
    if (this.r < 2) this.r += rdt * (0.35 + 0.25 * leVent);
    if ((this.ft -= rdt) > 0) return;
    this.ft = 0.12;
    const now = sortieAudio.ctx.currentTime,
      on = plongee.on || sousLaTerre.on || !commence || chargement.on || enPause || sndMode === 2 ? 0 : 1,
      z = on * clamp((21 - positionDeVue.d) / 6, 0, 1) * (1 - 0.6 * paysageSonore.n) * (leSilence.t > 0 ? 1.5 : 1),
      v = clamp((leVent - 0.35) / 1.4, 0, 1.2),
      ra = this.r < 1.6 ? this.f * Math.exp(-((this.r / 0.55) ** 2)) : 0,
      s = 0.5 + 0.5 * Math.sin(now * 0.43) * Math.sin(now * 0.17 + 1),
      G = {
        /* la même houle passe partout, chacun la prend avec son retard */
        sapins: 0.03 * v * (0.45 + 0.55 * s) + 0.03 * ra,
        feuilles: 0.012 * v * (0.5 + 0.5 * Math.sin(now * 1.1) * s) + 0.017 * ra,
        roseaux: 0.009 * v * (0.35 + 0.65 * Math.abs(Math.sin(now * 5.3) * Math.sin(now * 1.9))) + 0.009 * ra,
        branches: 0.017 * v * v * s + 0.013 * ra,
        sable: 0.006 * Math.max(0, v - 0.35) + 0.007 * ra
      },
      F = { sapins: 520 + 420 * v + 380 * ra, feuilles: 2900 + 900 * v, branches: 330 + 190 * v * s + 150 * ra };
    for (const k in this.B) {
      const b = this.B[k];
      b.g.gain.setTargetAtTime(z * this.a[k] * G[k], now, 0.35);
      if (F[k]) b.f.frequency.setTargetAtTime(F[k], now, 0.5);
      if (b.p) b.p.pan.setTargetAtTime(this.r < 1.6 ? clamp(this.c * this.r, -0.85, 0.85) * ra : 0, now, 0.25);
    }
  }
}
const ventDansLesChoses = new VentDansLesChoses();
const _vl1 = new V3(),
  _vl2 = new V3();
ventDansLesChoses.brancher();
