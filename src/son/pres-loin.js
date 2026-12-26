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

  constructor() { super('PLN'); }

  recommencer() { this.st = {}; }

  monter() { const c = sortieAudio.ctx, d = c.createDelay(1.5), f = c.createBiquadFilter(), g = c.createGain(), r = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); d.delayTime.value = .47; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0; r.gain.value = .36; sortieAudio.czF.connect(g); g.connect(d); d.connect(f); f.connect(p); f.connect(r); r.connect(d); p.connect(sortieAudio.amb); this.e = { g, d, f, p }; this.v = psBed('bandpass', 760, 11); this.ctx = c; }

  sonner(d, now) { if (!this.on || !sortieAudio || !sortieAudio.czF || !sortieAudio.amb) return; if (this.ctx !== sortieAudio.ctx) this.monter(); const vc = contemplation.vc, E = this.e, m = paysageSonore.m.mont, dv = plongee.on || sousLaTerre.on || chargement.on || enPause ? 0 : 1;
  if ((this.t -= d) <= 0) { this.t = .4; const k = m ? clamp(m.g * (m.d < .3 ? 1 : .5) * 1.5, 0, .55) : 0; E.g.gain.setTargetAtTime(dv * k * (1 - .8 * paysageSonore.n), now, .8); E.d.delayTime.setTargetAtTime(m && m.d > .1 ? .72 : .47, now, .5); if (m && E.p.pan) E.p.pan.setTargetAtTime(clamp(-m.x * .9 || .4, -.9, .9), now, 1); this.g = k;
    const h = Planete.altitude(vc), y = dv * clamp((h - .1) / .06, 0, 1) * clamp((19 - positionDeVue.d) / 5, 0, 1) * clamp((leVent - .5) / 1.3, 0, 1); this.v.g.gain.setTargetAtTime(.02 * y, now, 1); this.v.f.frequency.setTargetAtTime(560 + 420 * leVent * (.6 + .4 * Math.sin(now * .7)), now, .9); if (this.v.p) this.v.p.pan.setTargetAtTime(.5 * Math.sin(now * .13), now, 1); }
  if (!dv || sndMode === 2) return; const pr = clamp((14.6 - positionDeVue.d) / 1.6, 0, 1);
  if (pr > 0 && (this.pas -= d) <= 0) { this.pas = .3; const e = plQui(); if (e) { const s = clamp((e.sc || 1), .7, 1.6), F = muPan(e.p, sortieAudio.czF), t = now + .02, ne = Planete.estEnneige(e.p); this.pas = rnd(.3, .38) * (e.run > 0 ? .55 : 1) * (.7 + .4 * s); this.st[ne ? 'neige' : 'herbe'] = (this.st[ne ? 'neige' : 'herbe'] || 0) + 1; if (ne) { hiss(t, .1, .02 * pr, 'bandpass', rnd(2300, 3100), F, { a: .012, q: 1.4, f1: 1500 }); hiss(t + .05, .05, .011 * pr, 'bandpass', 4200, F, { a: .004, q: 2 }); } else if (Planete.estDesert(e.p)) hiss(t, .13, .008 * pr, 'lowpass', 900, F, { a: .03 }); else { hiss(t, .07, .008 * pr, 'bandpass', rnd(1500, 2400), F, { a: .01, q: .9 }); tone('sine', 92, 60, t, .06, .012 * pr * s, F, { a: .003, glide: .05 }); } } }
  /* les branches s'égouttent */
  if (cielsDeNuages.ap > .08 && paysageSonore.la === 'foret' && positionDeVue.d < 18 && Math.random() < d * 5 * cielsDeNuages.ap) { const F = muPan(Sphere.decaler(vc, .08, rnd(0, TAU), plA), sortieAudio.czF), f = rnd(900, 2100); tone('sine', f, f * 1.7, now + .02, .05, .009, F, { a: .002, glide: .04 }); this.st.goutte = (this.st.goutte || 0) + 1; } }
}
const ecoutePresEtLoin = new EcoutePresEtLoin();
const plA = new V3();
 
/* qui marche, tout près ? */
function plQui() { let b = null, bd = Math.cos(.085); for (const L of [contemplation.walkers, betes.flock, betes.foxes, betes.wolves]) for (const e of L) if (e.moving && e.p) { const d = e.p.dot(contemplation.vc); if (d > bd) { bd = d; b = e; } } return b; }
 
ecoutePresEtLoin.brancher();
