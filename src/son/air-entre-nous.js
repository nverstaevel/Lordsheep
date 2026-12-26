/* ================= v280 : l'air entre nous =================
   Un son qui vient de loin a laissé ses aigus en route. Trois épaisseurs d'air, partagées par toutes les voix : on entend à quelle distance chacun se trouve. */
class AirEntreNous extends Systeme {
  ctx = null;
  L = null;
  n = [0, 0, 0];

  constructor() {
    super('AIR');
  }

  recommencer() {
    this.n = [0, 0, 0];
  }

  parent(p, F) {
    if (!p || !sortieAudio || F !== sortieAudio.czF || !contemplation.vc || plongee.on || sousLaTerre.on) return F;
    if (this.ctx !== sortieAudio.ctx) {
      this.ctx = sortieAudio.ctx;
      this.L = [
        [5200, 0.95],
        [2100, 0.85]
      ].map(([f, g]) => {
        const b = sortieAudio.ctx.createBiquadFilter(),
          k = sortieAudio.ctx.createGain();
        b.type = 'lowpass';
        b.frequency.value = f;
        b.Q.value = 0.4;
        k.gain.value = g;
        b.connect(k);
        k.connect(F);
        return b;
      });
      this.F = F;
    }
    if (this.F !== F) return F;
    const d = Sphere.distance(p, contemplation.vc) + 0.005 * Math.max(0, positionDeVue.d - 16),
      i = d < 0.13 ? 0 : d < 0.28 ? 1 : 2;
    this.n[i]++;
    return i ? this.L[i - 1] : F;
  }
}
const airEntreNous = new AirEntreNous();

airEntreNous.brancher();
