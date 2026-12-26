/* ================= v258 : les graines voyageuses =================
   La bardane s'accroche à qui la frôle. Le mouton, le cerf, le renard repartent avec une ou deux boules dans le poil, sans le savoir, et les perdent plus loin. Là, l'année suivante, une autre bardane. */
class GrainesVoyageuses extends Systeme {
  P = [];
  C = [];
  S = [];
  t = 0;
  fait = 0;
  i = 0;

  constructor() { super('BDN'); }

  recommencer() { Object.assign(this, { P: [], C: [], fait: 0, i: 0, rn: null }); }

  vivre(dt) { return bdSim(dt); }

  dessiner(rdt, now) { bdM.count = bdB.count = 0; if (MT.play || camS.d > 21) return; const vv = ECO.si === 3 ? .55 : ECO.si === 0 ? .55 + .45 * ECO.f : 1; for (const b of this.P) { if (b.p.dot(CZ.vc) < .9) continue; if (b.v < .05) { czBasis(b.p, b.h, czGr(b.p) + .008, 1); svPose(bdB, _zM); continue; } czBasis(b.p, b.h, czGr(b.p) - .004, b.s * vv * b.v * 1.15, .03 * Math.sin(now * 1.5 + b.s * 20), 0); svPose(bdM, _zM); } for (const c of this.C) { const e = c.e, p = e.vp || e.p; if (!e.head || p.dot(CZ.vc) < .9) continue; czBasis(p, czTour(p, e.head), czGr(p), 1); svLoc(_fdB, _zM, c.k * c.l, c.h * (1 - .35 * (e.rg ? e.rg.f : 0)), c.z, 0, 0, 0); svPose(bdB, _fdB); } for (const m of [bdM, bdB]) if (m.count) m.instanceMatrix.needsUpdate = true; }

  raconter(L) { for (const b of this.P) if (b.p.dot(CZ.vc) > .95) L.push({ k: 'lieu', p: b.p, o: b, t: b.v < .05 ? 'Une graine de bardane, tombée là. À l’année prochaine' : 'Une bardane. Elle attend qu’on la frôle' }); }
}
const BDN = new GrainesVoyageuses();
const BDNN = MOBILE ? 14 : 24, bdM = z3IM(merge([mgSeg(ntV(0, 0, 0), ntV(.004, .24, 0), .009, .006, '#7a9a4a'), mgSeg(ntV(.002, .13, 0), ntV(.075, .22, .01), .005, .003, '#7a9a4a'), mgSeg(ntV(.002, .16, 0), ntV(-.06, .25, -.02), .005, .003, '#7a9a4a'), ...[0, 1, 2, 3].map(i => [sph(.055, 7, 4), i % 2 ? '#6c9c4c' : '#7fae58', M9(.055 * Math.cos(i * 1.6), .02 + .012 * i, .055 * Math.sin(i * 1.6), 1.1, .16, .8, 0, -i * 1.6)]), ...[[.004, .255, 0], [.08, .235, .01], [-.065, .265, -.02]].flatMap(([x, y, z]) => [[new THREE.IcosahedronGeometry(.017, 0), '#8a6a4a', M9(x, y, z)], [sph(.011, 6, 4), '#b45cc0', M9(x, y + .013, z, 1, .8, 1)]])]), BDNN, .0024), bdB = z3IM(merge([[new THREE.IcosahedronGeometry(.013, 0), '#8a6a4a', M9(0, 0, 0)], [new THREE.IcosahedronGeometry(.013, 0), '#a07e58', M9(0, 0, 0, 1, 1, 1, .6, .6, .3)]]), 30, .0014);
function bdSim(dt) { if (MT.play || !isCozy() || !ME.on || !PLB.fait) return; if (!BDN.fait) { const rn = BDN.rn || (BDN.rn = meGraine((ME.m && ME.m.seed || 7) + 258)); for (let j = 0; j < 8 && BDN.P.length < BDNN - 6 && BDN.i < 700; j++, BDN.i++) { const y = rn() * 1.5 - .75, r = Math.sqrt(1 - y * y), a = rn() * TAU, q = new V3(Math.cos(a) * r, y, Math.sin(a) * r); if (plSol(q) && plNu(q, .03) && BDN.P.every(b => angB(b.p, q) > .09)) BDN.P.push({ p: q, h: randTangentR(q, rn), s: .85 + .4 * rn(), n: 3, v: 1 }); } if (BDN.P.length >= BDNN - 6 || BDN.i >= 700) BDN.fait = 1; return; }
  if ((BDN.t -= dt) <= 0) { BDN.t = .5; const mur = ECO.si === 2 || ECO.si === 1 && ECO.f > .4, A = [...Z2.flock.map(e => [e, .3, .13]), ...CZ.walkers.filter(e => e.kind === 'deer').map(e => [e, .42, .1]), ...Z2.foxes.map(e => [e, .24, .07]), ...Z2.wolves.map(e => [e, .32, .09])]; if (mur) for (const b of BDN.P) { if (b.v < 1 || b.n < 1 || b.p.dot(CZ.vc) < .9) continue; for (const [e, h, l] of A) if (e.moving && e.p.dot(b.p) > Math.cos(.022) && !BDN.C.some(c => c.e === e)) { b.n--; BDN.C.push({ e, h, l, k: Math.random() < .5 ? -1 : 1, z: rnd(-.09, .06), t: rnd(35, 80), p0: b.p.clone() }); PLB.noter('bdaccroche', b.p); break; } } if (ECO.si === 0) for (const b of BDN.P) b.n = 3; }
  BDN.C = BDN.C.filter(c => { const e = c.e; if (e.dead || e.adieu > 0) return false; if ((c.t -= dt) > 0) return true; if (plSol(e.p) && angB(e.p, c.p0) > .1 && BDN.P.length < BDNN && BDN.P.every(b => angB(b.p, e.p) > .06)) { BDN.P.push({ p: e.p.clone(), h: randTangent(e.p), s: rnd(.85, 1.2), n: 3, v: 0, an: ECO.year }); PLB.noter('bdtombe', e.p); } return false; }); for (const b of BDN.P) if (b.v < 1 && (ECO.year !== b.an || b.an === undefined) && ECO.si < 2) b.v = Math.min(1, b.v + dt / 30); }
 
BDN.brancher();
