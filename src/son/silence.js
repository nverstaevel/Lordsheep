/* ================= v281 : le silence =================
   L'aigle pique, le loup court : tout le monde se tait. Puis le plus petit essaie une note. Rien ne se passe. Alors les autres reprennent. */
class Silence extends Systeme {
  t = 0;
  c = 0;
  p = 0;
  r = 0;
  st = {};

  constructor() { super('SIL'); }

  recommencer() { this.t = this.c = this.r = 0; this.st = {}; }

  vivre(dt) { return siSim(dt); }
}
const SIL = new Silence();
const siLoin = () => { const v = CZ.vc, E = Z2.eagle; if (E && E.st === 'dive' && E.p.dot(v) > .95) return 1; return Z2.wolves.some(w => w.p.dot(v) > .96 && (w.st === 'chase' || w.run > 0 && w.st !== 'flee')) ? 1 : 0; };
function siSim(dt) { if (!isCozy() || MT.play || !CZ.vc) return; SIL.c = Math.max(0, SIL.c - dt); if (SIL.t > 0) { SIL.t -= dt; if (SIL.t <= 0) { SIL.t = 0; SIL.r = 3; } return; } if (SIL.r > 0) { SIL.r -= dt; if (SIL.r <= 1 && !SIL.p) { SIL.p = 1; if (!isNight(CZ.vc) && VX.fauvettelisiere) vxDit('fauvettelisiere', offsetDir(CZ.vc, .07, rnd(0, TAU), _pl1), '', .3); } return; } if (SIL.c > 0 || camS.d > 19 || !siLoin()) return; SIL.t = rnd(5, 8); SIL.c = 60; SIL.p = 0; SIL.st.n = (SIL.st.n || 0) + 1; PLB.noter('grandsilence', CZ.vc, 500); }
SIL.brancher();
