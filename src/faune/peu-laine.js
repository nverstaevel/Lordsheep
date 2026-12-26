/* ================= v251 : un peu de laine =================
   Au printemps, le mouton se frotte au tronc et y laisse un flocon de laine. Plus tard un oiseau passe, le prend, et s'en va avec. */
class PeuDeLaine extends Systeme {
  L = [];
  st = {};
  B = null;
  t = 12;

  constructor() { super('LNT'); }

  recommencer() { this.L = []; this.B = null; }

  vivre(dt) { if (MT.play || !isCozy()) return; for (const L of [Z2.flock]) for (const e of L) if (e.cra && e.cra.k === 'frotte' && e.cra.ph && e.cra.t > 5 && !e.cra.ln) { e.cra.ln = 1; this.laisse(e, nearestIn(trees, e.p, .07, t => !t.dead && t.amt >= 1)); }
  this.L = this.L.filter(l => (l.v += dt) < 260 && !l.t.dead && !l.pris); const B = this.B; if (!B) { if ((this.t -= dt) > 0) return; this.t = rnd(9, 20); const l = this.L.find(l => l.v > 14 && l.t.p.dot(CZ.vc) > .9 && l.t.p.dot(sunDir) > .05); if (!l) return; const d = randTangent(l.t.p); this.B = { l, st: 'vient', k: 0, d, p: new V3(), r: 0 }; return; }
  B.k += dt / (B.st === 'pose' ? 2.4 : 2.8); if (B.k >= 1) { B.k = 0; if (B.st === 'vient') B.st = 'pose'; else if (B.st === 'pose') { B.st = 'part'; B.l.pris = 1; B.d = randTangent(B.l.t.p); GXC.noterVu('lnoiseau', B.l.t.p); czSfx('flap', B.l.t.p); } else this.B = null; } }

  dessiner(rdt, now) { lnM.count = lnO.count = lneA.count = 0; if (MT.play || camS.d > 20) return; const cote = (l, d, y, s, m) => { _gx1.copy(l.t.p).addScaledVector(l.a, trunkOff(l.t, l.y) + d).normalize(); czBasis(_gx1, l.a, y, s); svPose(m, _zM); };
  for (const l of this.L) if (l.t.p.dot(CZ.vc) > .85) cote(l, .0012, czGr(l.t.p) + l.y, 1.1 * l.s * Math.min(1, l.v), lnM);
  const B = this.B; if (B) { const l = B.l, y0 = czGr(l.t.p) + l.y; let u = B.st === 'pose' ? 0 : B.st === 'vient' ? 1 - B.k : B.k; u = u * u * (3 - 2 * u); _gx1.copy(l.t.p).addScaledVector(l.a, trunkOff(l.t, l.y) + .0065); _gx1.addScaledVector(B.d, .16 * u).normalize(); const y = y0 + 1.5 * u + .02 * Math.sin(now * 7) * (u > .02 ? 1 : 0), h = _gx2.copy(B.d).multiplyScalar(B.st === 'part' ? 1 : -1); if (B.st === 'pose') h.copy(l.a).negate(); h.addScaledVector(_gx1, -h.dot(_gx1)).normalize(); czBasis(_gx1, h, y, 1.35, B.st === 'pose' ? .5 * Math.max(0, Math.sin(now * 6)) : -.25); const M = _fdA.copy(_zM); svPose(lnO, M); for (const e of [1, -1]) { svLoc(_fdB, M, e * .016, .012, 0, 0, e > 0 ? 0 : Math.PI, u > .02 ? 1.1 * Math.sin(now * 26) : -1.15); svPose(lneA, _fdB); } if (B.st === 'part') { svLoc(_fdB, M, 0, .012, .07, 0, 0, 0); svPose(lnM, _fdB); } }
  for (const m of [lnM, lnO, lneA]) if (m.count) m.instanceMatrix.needsUpdate = true; }

  raconter(L) { for (const l of this.L) L.push({ k: 'lieu', p: l.t.p, o: l, t: 'Un peu de laine, accrochée à l’écorce' }); }

  /* e se frotte à l'arbre t */
  laisse(e, t) { if (!t || ECO.si > 1 || !e.hd || this.L.length >= 14 || this.L.some(l => l.t === t)) return; _gx1.copy(e.p).sub(t.p); const a = angB(e.p, t.p) > 1e-5 ? _gx1.addScaledVector(t.p, -_gx1.dot(t.p)).normalize().clone() : randTangent(t.p); this.L.push({ t, a, y: rnd(.24, .34), s: rnd(.8, 1.2), v: 0 }); GXC.noterVu('lnlaine', e.p); }
}
const LNT = new PeuDeLaine();
const lnM = z3IM(merge([[sph(.03, 7, 5), '#fbf7ee', M9(0, 0, 0, 1, .8, .5)], [sph(.02, 6, 4), '#f1ead9', M9(.018, .014, .003, 1, .8, .6)], [sph(.017, 6, 4), '#ffffff', M9(-.017, -.012, .004, 1, .8, .6)], mgSeg(ntV(0, -.01, 0), ntV(.008, -.05, .004), .003, .001, '#fbf7ee')]), 14, .003);
const lnO = z3IM(merge([[sph(.03, 9, 7), '#5f8fc4', M9(0, 0, 0, .85, .85, 1.3)], [sph(.022, 8, 6), '#2e4a74', M9(0, .02, .034)], [sph(.02, 7, 5), '#f4d868', M9(0, -.009, .008, .9, .8, 1.3)], [cone(.006, .018, 5), '#2a2a30', M9(0, .018, .06, 1, 1, 1, Math.PI / 2)], [box(.018, .004, .045), '#46689c', M9(0, .004, -.05)], [sph(.004, 4, 3), '#101014', M9(.014, .026, .046)], [sph(.004, 4, 3), '#101014', M9(-.014, .026, .046)]]), 2, .003), lneA = z3IM(merge([[sph(.026, 7, 4), '#4d76ac', M9(.026, 0, 0, 1.2, .12, .7)]]), 4, .002);
 
 
 
LNT.brancher();
