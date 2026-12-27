/* ================= v222 : les regards =================
   On regarde ce que l'autre regarde. Un oiseau passe et les têtes se lèvent ; un petit cherche sa mère des yeux ; deux inconnus se croisent et se suivent un moment. Et quand un loup approche, tout le pré le sait avant de courir. */
class RegardsEchanges extends Systeme {
  t = 0;
  A = [];
  B = [];
  st = {};

  constructor() {
    super('REG');
  }

  recommencer() {
    this.A = [];
    this.B = [];
    this.st = {};
  }

  dessiner(rdt) {
    const A = this.A;
    this.A = this.B;
    this.B = A;
    A.length = 0;
    if ((this.t -= rdt) > 0 || relief.play || positionDeVue.d > 19 || this.A.length < 4) return;
    this.t = rnd(0.7, 1.3);
    const L = this.A,
      n = L.length / 2,
      i = 2 * Math.floor(Math.random() * n),
      e = L[i],
      r = L[i + 1],
      c = Math.random();
    if (!e.vp) return;
    /* l'inquiétude d'abord */
    for (const w of betes.wolves)
      if (!w.dead && w.moving && w.p.dot(contemplation.vc) > 0.92 && !(w.regT > souffleVivant.value)) {
        const pr =
          L.some((x, j) => !(j & 1) && x.kind === 'deer' && Sphere.distance(x.p, w.p) < 0.15) ||
          betes.flock.some(s => Sphere.distance(s.p, w.p) < 0.15);
        if (pr) {
          w.regT = souffleVivant.value + 7;
          if (echangerUnRegard(w.p, 0.95, w, 4, { peur: 1 })) this.st.peur = (this.st.peur || 0) + 1;
          return;
        }
      }
    /* regarder ce que l'autre regarde */
    if (c < 0.3) {
      const f = r.ra && r.ra.f;
      if (f && !f.co && !f.pour && f.w < 0.8) {
        f.co = 1;
        f.w += 0.22;
        f.d += 1;
        this.st.co = (this.st.co || 0) + 1;
        regVu(f.ht ? 'regpasse' : 'regsuit', e.vp);
      }
      return;
    }
    if (c < 0.55) {
      let b = null,
        bd = Math.cos(0.13);
      for (const f of contemplation.flocks)
        if (f.st === 'fly' && f.p && f.p.dot(e.vp) > bd) {
          bd = f.p.dot(e.vp);
          b = f;
        }
      if (!b)
        for (const f of contemplation.bf)
          if (f.p && f.p.dot(e.vp) > Math.cos(0.05)) {
            b = f;
            break;
          }
      if (b && echangerUnRegard(b.p, 0.4, b, 2.6, { ht: -0.34 })) this.st.oiseau = (this.st.oiseau || 0) + 1;
      return;
    }
    if (c < 0.8) {
      const m = e.mom && e.mom.p ? e.mom : e.mere && e.mere.p ? e.mere : null;
      if (m && regOk(r) && Sphere.distance(m.p, e.p) < 0.15 && echangerUnRegard(m.vp || m.p, 0.5, e, 2.4, { pour: e, ht: -0.16 })) {
        this.st.mere = (this.st.mere || 0) + 1;
        if (m.rg) echangerUnRegard(e.vp, 0.5, m, 2, { pour: m });
      }
      return;
    }
    /* deux qui se croisent */
    for (let j = 0; j < L.length; j += 2) {
      const o = L[j];
      if (o === e || (o.kind === e.kind && !!o.lamb === !!e.lamb)) continue;
      if (!(L[j + 1].a > 0.2) || Sphere.distance(o.p, e.p) > 0.06) continue;
      if (echangerUnRegard(o.vp, 0.38, o, 2.6, { pour: e })) {
        this.st.croise = (this.st.croise || 0) + 1;
        echangerUnRegard(e.vp, 0.38, e, 1.6, { pour: o });
      }
      return;
    }
  }
}
const regardsEchanges = new RegardsEchanges();
function echangerUnRegard(p, w, src, d, o) {
  const n0 = regards.n;
  regards.poserEn(p, w, src, d);
  if (regards.n > n0) Object.assign(regards.L[regards.L.length - 1], o || {});
  return regards.n > n0;
}
const regOk = r => r.a < 0.4 && r.f < 0.5;

function regVu(k, p) {
  if (p.dot(contemplation.vc) < 0.96) return;
  contemplation.evenement(k, p);
  Carnet.remarquer(k, p);
}
regardsEchanges.brancher();
