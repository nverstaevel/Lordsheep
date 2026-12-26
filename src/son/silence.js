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

  vivre(dt) { if (!isCozy() || MT.play || !CZ.vc) return; this.c = Math.max(0, this.c - dt); if (this.t > 0) { this.t -= dt; if (this.t <= 0) { this.t = 0; this.r = 3; } return; } if (this.r > 0) { this.r -= dt; if (this.r <= 1 && !this.p) { this.p = 1; if (!Horloge.faitNuit(CZ.vc) && VX.fauvettelisiere) Sons.voix('fauvettelisiere', Sphere.decaler(CZ.vc, .07, rnd(0, TAU), _pl1), '', .3); } return; } if (this.c > 0 || camS.d > 19 || !siLoin()) return; this.t = rnd(5, 8); this.c = 60; this.p = 0; this.st.n = (this.st.n || 0) + 1; PLB.noter('grandsilence', CZ.vc, 500); }
}
const SIL = new Silence();
const siLoin = () => { const v = CZ.vc, E = Z2.eagle; if (E && E.st === 'dive' && E.p.dot(v) > .95) return 1; return Z2.wolves.some(w => w.p.dot(v) > .96 && (w.st === 'chase' || w.run > 0 && w.st !== 'flee')) ? 1 : 0; };
 
SIL.brancher();
