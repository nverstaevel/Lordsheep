/* ================= v254 : la graine qui tourne =================
   L'automne, l'érable lâche ses graines à une aile. Elles tournent sur elles-mêmes, dérivent, se posent. L'année d'après, au bord du bois, il y a de petits érables. */
class SamaresEtSemis extends Systeme {
  L = [];
  t = 0;
  vu = 0;

  constructor() { super('SMA'); }

  recommencer() { this.L = []; }

  vivre(dt) { if (MT.play || !isCozy()) return; const B = PLB.vus().filter(s => s.k === 'erable' && s.p.dot(CZ.vc) > .95); for (const s of B) if (!s.J) { const rn = meGraine(Math.floor(s.p.z * 9999)), n = Math.min(plPi(9), 2 + (ME.m && ME.m.an || 1)); s.J = []; for (let g = 0; g < 60 && s.J.length < n; g++) { const p = offsetDir(s.p, .08 + .045 * rn(), rn() * TAU, new V3()); if (plSol(p) && s.I.every(o => angB(o.p, p) > .018)) s.J.push({ p, h: randTangentR(p, rn), s: .7 + rn() * 1.1, d: rn() * .1 }); } }
  if (B.length && ECO.si === 2 && ECO.f > .25 && ECO.f < .9 && (this.t -= dt * (1 + (WX.s || 0))) <= 0 && this.L.length < smM.instanceMatrix.count) { this.t = rnd(.35, 1.3); const s = pick(B), o = pick(s.I); if (o) { const p = offsetDir(o.p, rnd(0, .02), rnd(0, TAU), new V3()); this.L.push({ p, y: rnd(.7, .95) * o.s, v: rnd(.1, .16), d: randTangent(p), a: rnd(0, 6), w: rnd(13, 19) * (Math.random() < .5 ? -1 : 1), t: 0 }); if (this.L.length > 4) PLB.noter('smgraine', s.p); } }
  this.L = this.L.filter(g => { if (g.y > .012) { g.y -= g.v * dt; g.a += g.w * dt; g.p.addScaledVector(g.d, dt * (.0035 + .008 * (WX.s || 0))).normalize(); } else g.t += dt; return g.t < 9; }); }

  dessiner(rdt, now) { smM.count = smP.count = 0; if (MT.play || camS.d > 20) return; for (const g of this.L) { const vol = g.y > .012; czBasis(g.p, g.d, czGr(g.p) + Math.max(.006, g.y), 1.5 * clamp(9 - g.t, 0, 1), vol ? .25 : 0, vol ? .2 : 0, 0); _plM.copy(_zM).multiply(_plE.makeRotationY(g.a)); svPose(smM, _plM); } for (const s of PLB.vus()) if (s.J) for (const o of s.J) { czBasis(o.p, o.h, czGr(o.p) - .004, o.s * 1.3, .03 * Math.sin(now * 1.6 + o.s * 9), 0); svPose(smP, _zM, plCou(PLD.erable.c, o.d, _plC)); } for (const m of [smM, smP]) if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  raconter(L) { for (const s of PLB.vus()) if (s.J) for (const o of s.J) L.push({ k: 'arbre', p: o.p, o, t: 'Un petit érable. Il est tombé du ciel en tournant' }); }
}
const SMA = new SamaresEtSemis();
const smM = z3IM(merge([[sph(.009, 7, 5), '#a0622e', M9(0, 0, 0)], [sph(.02, 8, 4), '#d99a58', M9(.024, 0, .004, 1.25, .08, .5)], mgSeg(ntV(.004, .001, -.004), ntV(.046, .001, -.003), .0018, .001, '#8a5428')]), plPi(22), .0014);
const smP = z3IM(merge([mgSeg(ntV(0, 0, 0), ntV(.004, .09, 0), .005, .003, '#8a6a50'), ...[0, 1, 2, 3, 4].map(i => [sph(.024, 6, 4), '#ffffff', M9(.03 * Math.cos(i * 1.26), .09 + .02 * (i % 2), .03 * Math.sin(i * 1.26), 1, .35, 1)])]), plPi(18), .0024);
 
 
SMA.brancher();
