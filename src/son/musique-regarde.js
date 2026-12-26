/* ================= v240 : la musique de ce qu'on regarde =================
   L'air ne change pas, c'est toujours la ballade. Mais elle regarde avec nous : de loin tout l'orchestre, de près un seul instrument ; quand la bête dort, une berceuse, plus lente et plus basse ;
   quand elle court, le pas s'allonge. Et si l'on suit quelqu'un assez longtemps, c'est son instrument à lui qui prend l'air. */
class MusiqueDuRegard extends Systeme {
  on = 1;
  t = 1;
  do = 0;
  pr = 0;
  vi = 0;
  i = null;
  fi = 0;
  z = 0;
  k = null;
  p = null;
  x = 1;

  constructor() {
    super('LMU');
  }

  recommencer() {
    Object.assign(this, { do: 0, pr: 0, vi: 0, t: 1, i: null, k: null, fi: 0 });
  }

  dessiner(rdt) {
    this.vivreRegarde(rdt);
  }

  vivreRegarde(dt) {
    if (!this.on || !enContemplation()) {
      this.do = this.pr = this.vi = 0;
      this.t = 1;
      this.i = null;
      return;
    }
    if ((this.z -= dt) > 0) return;
    this.z = 0.4;
    const f = confortDeVue.fol,
      e = f && (f.o && f.o.p ? f.o : null),
      pres = 1 - Sphere.adoucir(13.4, 19, positionDeVue.d),
      sous = plongee.on || sousLaTerre.on || vieNocturne.on;
    let dort = 0,
      vite = 0;
    if (e) {
      const n = Horloge.faitNuit(e.p);
      dort = e.st === 'sleep' || (n && (e.st === 'rest' || (e.rg && e.rg.f > 0.7))) ? 1 : 0;
      vite = e.run > 0 || e.al > 0 || e.st === 'flee' || e.st === 'chase' ? 1 : 0;
      if (e.rg && e.rg.sp0 > 0.42) vite = Math.max(vite, 0.7);
    } else if (nuitVivante.p && nuitVivante.p.e && positionDeVue.d < 17) dort = 0.8;
    const g = (a, b, v) => a + clamp(b - a, -v, v);
    this.do = g(this.do, dort, 0.05);
    this.pr = g(this.pr, sous ? 0.5 : pres, 0.06);
    this.vi = g(this.vi, vite, vite > this.vi ? 0.16 : 0.05);
    this.t = balladeDesSaisons.p[ecosysteme.si] * (1 - 0.13 * this.do) * (1 + 0.09 * this.vi) * (1 - 0.035 * this.pr);
    if (f) {
      if (this.k !== f.k) {
        this.k = f.k;
        this.fi = 0;
      }
      this.fi += 0.4;
      this.i = this.fi > 12 ? lmVoixDe(f.k) : null;
    } else {
      this.k = null;
      this.fi = 0;
      this.i = null;
    }
  }

  /* l'orchestre, vu d'ici : [main gauche, accompagnement, chant] */
  force(F) {
    if (!this.on) return F;
    F[0] *= 1 - 0.22 * this.do;
    F[1] *= (1 - 0.42 * this.pr) * (1 - 0.3 * this.do) * (1 + 0.15 * this.vi);
    F[2] *= 1 - 0.24 * this.do;
    return F;
  }

  /* les voix du chant : de près, la première seule ; la nuit, la boîte à musique ou la harpe */
  voix(L, cy) {
    if (!this.on || !L[0]) return L;
    const V = L.map(v => (v ? v.slice() : v));
    if (this.do > 0.6) {
      V[0][0] = cy === 1 ? 'harpe' : 'boite';
      V[0][1] = 1.15;
      V[1] = this.i && this.i !== 'cor' ? [this.i, 0.34, 0, -0.2] : 0;
    } else if (this.i && cy !== 1) V[0][0] = this.i;
    const s = 1 - 0.85 * this.pr;
    for (let j = 1; j < V.length; j++) if (V[j]) V[j][1] *= this.do > 0.6 ? 1 : s;
    return V.map((v, j) => (j && v && v[1] < 0.09 ? 0 : v));
  }

  percussion() {
    return !this.on || (this.do < 0.4 && this.pr < 0.75) || this.vi > 0.5;
  }
}
const musiqueDuRegard = new MusiqueDuRegard();
/* qui porte l'air : seulement des voix qui savent chanter */
const LMV = { cor: 1, cello: 1, bois: 1, ney: 1, choeur: 1, flute: 1, vibra: 1, celesta: 1 },
  lmVoixDe = k => {
    const P = (MUB.find(([r]) => r.test(k)) || [])[1];
    return P && LMV[P[0]] ? P[0] : P && P[0] === 'marimba' ? 'kalimba' : vxDe(k) === 'birds' ? 'flute' : null;
  };

musiqueDuRegard.brancher();
