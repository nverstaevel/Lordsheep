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

  constructor() { super('LMU'); }

  recommencer() { Object.assign(this, { do: 0, pr: 0, vi: 0, t: 1, i: null, k: null, fi: 0 }); }

  dessiner(rdt) { lmRegarde(rdt); }

  /* l'orchestre, vu d'ici : [main gauche, accompagnement, chant] */
  force(F) { if (!this.on) return F; F[0] *= 1 - .22 * this.do; F[1] *= (1 - .42 * this.pr) * (1 - .3 * this.do) * (1 + .15 * this.vi); F[2] *= 1 - .24 * this.do; return F; }

  percussion() { return !this.on || this.do < .4 && this.pr < .75 || this.vi > .5; }
}
const LMU = new MusiqueDuRegard();
/* qui porte l'air : seulement des voix qui savent chanter */
const LMV = { cor: 1, cello: 1, bois: 1, ney: 1, choeur: 1, flute: 1, vibra: 1, celesta: 1 }, lmVoixDe = k => { const P = (MUB.find(([r]) => r.test(k)) || [])[1]; return P && LMV[P[0]] ? P[0] : P && P[0] === 'marimba' ? 'kalimba' : vxDe(k) === 'birds' ? 'flute' : null; };
function lmRegarde(dt) { if (!LMU.on || !isCozy()) { LMU.do = LMU.pr = LMU.vi = 0; LMU.t = 1; LMU.i = null; return; } if ((LMU.z -= dt) > 0) return; LMU.z = .4; const f = CF7.fol, e = f && (f.o && f.o.p ? f.o : null), pres = 1 - smS(13.4, 19, camS.d), sous = DV.on || UT.on || RS.on;
  let dort = 0, vite = 0; if (e) { const n = isNight(e.p); dort = e.st === 'sleep' || n && (e.st === 'rest' || e.rg && e.rg.f > .7) ? 1 : 0; vite = e.run > 0 || e.al > 0 || e.st === 'flee' || e.st === 'chase' ? 1 : 0; if (e.rg && e.rg.sp0 > .42) vite = Math.max(vite, .7); } else if (NVT.p && NVT.p.e && camS.d < 17) dort = .8;
  const g = (a, b, v) => a + clamp(b - a, -v, v); LMU.do = g(LMU.do, dort, .05); LMU.pr = g(LMU.pr, sous ? .5 : pres, .06); LMU.vi = g(LMU.vi, vite, vite > LMU.vi ? .16 : .05); LMU.t = SAI.p[ECO.si] * (1 - .13 * LMU.do) * (1 + .09 * LMU.vi) * (1 - .035 * LMU.pr);
  if (f) { if (LMU.k !== f.k) { LMU.k = f.k; LMU.fi = 0; } LMU.fi += .4; LMU.i = LMU.fi > 12 ? lmVoixDe(f.k) : null; } else { LMU.k = null; LMU.fi = 0; LMU.i = null; } }
 
/* les voix du chant : de près, la première seule ; la nuit, la boîte à musique ou la harpe */
function lmVoix(L, cy) { if (!LMU.on || !L[0]) return L; const V = L.map(v => v ? v.slice() : v); if (LMU.do > .6) { V[0][0] = cy === 1 ? 'harpe' : 'boite'; V[0][1] = 1.15; V[1] = LMU.i && LMU.i !== 'cor' ? [LMU.i, .34, 0, -.2] : 0; } else if (LMU.i && cy !== 1) V[0][0] = LMU.i; const s = (1 - .85 * LMU.pr); for (let j = 1; j < V.length; j++) if (V[j]) V[j][1] *= LMU.do > .6 ? 1 : s; return V.map((v, j) => j && v && v[1] < .09 ? 0 : v); }
 
LMU.brancher();
