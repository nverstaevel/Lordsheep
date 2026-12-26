/* ================= v184 : près et loin =================
   La montagne rend les cris qu'on lui donne. De tout près, la neige crisse sous les sabots, l'herbe froisse, et après l'averse les branches s'égouttent encore longtemps.
   Là-haut, le vent siffle entre les pierres. */
class EcoutePresEtLoin extends Systeme {
  on = 1;
  k = 0;
  t = 0;
  g = 0;
  pas = 0;
  st = {};
  v = null;

  constructor() {
    super('PLN');
  }

  recommencer() {
    this.st = {};
  }

  monter() {
    const c = sortieAudio.ctx,
      d = c.createDelay(1.5),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      r = c.createGain(),
      p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    d.delayTime.value = 0.47;
    f.type = 'lowpass';
    f.frequency.value = 1500;
    g.gain.value = 0;
    r.gain.value = 0.36;
    sortieAudio.czF.connect(g);
    g.connect(d);
    d.connect(f);
    f.connect(p);
    f.connect(r);
    r.connect(d);
    p.connect(sortieAudio.amb);
    this.e = { g, d, f, p };
    this.v = psBed('bandpass', 760, 11);
    this.ctx = c;
  }

  sonner(d, now) {
    if (!this.on || !sortieAudio || !sortieAudio.czF || !sortieAudio.amb) return;
    if (this.ctx !== sortieAudio.ctx) this.monter();
    const vc = contemplation.vc,
      E = this.e,
      m = paysageSonore.m.mont,
      dv = plongee.on || sousLaTerre.on || chargement.on || enPause ? 0 : 1;
    if ((this.t -= d) <= 0) {
      this.t = 0.4;
      const k = m ? clamp(m.g * (m.d < 0.3 ? 1 : 0.5) * 1.5, 0, 0.55) : 0;
      E.g.gain.setTargetAtTime(dv * k * (1 - 0.8 * paysageSonore.n), now, 0.8);
      E.d.delayTime.setTargetAtTime(m && m.d > 0.1 ? 0.72 : 0.47, now, 0.5);
      if (m && E.p.pan) E.p.pan.setTargetAtTime(clamp(-m.x * 0.9 || 0.4, -0.9, 0.9), now, 1);
      this.g = k;
      const h = Planete.altitude(vc),
        y = dv * clamp((h - 0.1) / 0.06, 0, 1) * clamp((19 - positionDeVue.d) / 5, 0, 1) * clamp((leVent - 0.5) / 1.3, 0, 1);
      this.v.g.gain.setTargetAtTime(0.02 * y, now, 1);
      this.v.f.frequency.setTargetAtTime(560 + 420 * leVent * (0.6 + 0.4 * Math.sin(now * 0.7)), now, 0.9);
      if (this.v.p) this.v.p.pan.setTargetAtTime(0.5 * Math.sin(now * 0.13), now, 1);
    }
    if (!dv || sndMode === 2) return;
    const pr = clamp((14.6 - positionDeVue.d) / 1.6, 0, 1);
    if (pr > 0 && (this.pas -= d) <= 0) {
      this.pas = 0.3;
      const e = plQui();
      if (e) {
        const s = clamp(e.sc || 1, 0.7, 1.6),
          F = muPan(e.p, sortieAudio.czF),
          t = now + 0.02,
          ne = Planete.estEnneige(e.p);
        this.pas = rnd(0.3, 0.38) * (e.run > 0 ? 0.55 : 1) * (0.7 + 0.4 * s);
        this.st[ne ? 'neige' : 'herbe'] = (this.st[ne ? 'neige' : 'herbe'] || 0) + 1;
        if (ne) {
          hiss(t, 0.1, 0.02 * pr, 'bandpass', rnd(2300, 3100), F, { a: 0.012, q: 1.4, f1: 1500 });
          hiss(t + 0.05, 0.05, 0.011 * pr, 'bandpass', 4200, F, { a: 0.004, q: 2 });
        } else if (Planete.estDesert(e.p)) hiss(t, 0.13, 0.008 * pr, 'lowpass', 900, F, { a: 0.03 });
        else {
          hiss(t, 0.07, 0.008 * pr, 'bandpass', rnd(1500, 2400), F, { a: 0.01, q: 0.9 });
          tone('sine', 92, 60, t, 0.06, 0.012 * pr * s, F, { a: 0.003, glide: 0.05 });
        }
      }
    }
    /* les branches s'égouttent */
    if (cielsDeNuages.ap > 0.08 && paysageSonore.la === 'foret' && positionDeVue.d < 18 && Math.random() < d * 5 * cielsDeNuages.ap) {
      const F = muPan(Sphere.decaler(vc, 0.08, rnd(0, TAU), plA), sortieAudio.czF),
        f = rnd(900, 2100);
      tone('sine', f, f * 1.7, now + 0.02, 0.05, 0.009, F, { a: 0.002, glide: 0.04 });
      this.st.goutte = (this.st.goutte || 0) + 1;
    }
  }
}
const ecoutePresEtLoin = new EcoutePresEtLoin();
const plA = new V3();

/* qui marche, tout près ? */
function plQui() {
  let b = null,
    bd = Math.cos(0.085);
  for (const L of [contemplation.walkers, betes.flock, betes.foxes, betes.wolves])
    for (const e of L)
      if (e.moving && e.p) {
        const d = e.p.dot(contemplation.vc);
        if (d > bd) {
          bd = d;
          b = e;
        }
      }
  return b;
}

ecoutePresEtLoin.brancher();
