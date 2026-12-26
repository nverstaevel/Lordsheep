/* ================= v256 : l'heure des fleurs =================
   Un champ de tournesols suit le soleil d'un bord à l'autre du ciel ; la nuit, sans que personne ne regarde, il se retourne vers l'est. À côté, les belles-de-nuit s'ouvrent quand tout se ferme. */
class HeureDesFleurs extends Systeme {
  S = null;
  i = 0;
  st = {};

  constructor() { super('TSO'); }

  recommencer() { Object.assign(this, { S: null, i: 0, rn: null }); }

  vivre(dt) { if (MT.play || !isCozy() || !PLB.fait) return; if (!this.S) { const rn = this.rn || (this.rn = meGraine((ME.m && ME.m.seed || 7) + 256)); for (let j = 0; j < 6 && !this.S; j++) { const y = rn() * 1.1 - .55, r = Math.sqrt(1 - y * y), a = rn() * TAU, q = _pl1.set(Math.cos(a) * r, y, Math.sin(a) * r); if (++this.i > 900) { this.S = { p: null, I: [] }; return; } if (!plSol(q) || !plNu(q, .07) || PLB.S.some(s => angB(s.p, q) < .2) || [OZ.on && OZ.c, JG.on && JG.c, ET.c].some(c => c && angB(c, q) < .2)) continue; let ok = 0; for (let k = 0; k < 8; k++) if (plSol(offsetDir(q, .05, k * .785, _pl2))) ok++; if (ok < 8) continue; const S = this.S = { p: q.clone(), I: [], N: [], h: new V3() }, A = randTangentR(S.p, rn), B = new V3().crossVectors(S.p, A); for (let x = -4; x <= 4; x++) for (let z = -3; z <= 3; z++) { if (S.I.length >= plPi(48)) break; const p = S.p.clone().addScaledVector(A, x * .0125 + (rn() - .5) * .005).addScaledVector(B, z * .0145 + (rn() - .5) * .005).normalize(); if (plSol(p)) S.I.push({ p, s: .85 + .4 * rn(), d: rn() * .12, ph: rn() * 9 }); } for (let i = 0; i < plPi(12); i++) { const p = offsetDir(S.p, .075 + .012 * rn(), i * 2.4, new V3()); if (plSol(p)) S.N.push({ p, h: randTangentR(p, rn), s: 1 + .4 * rn(), ph: rn() * 9 }); } } return; }
  const S = this.S; if (!S.p || S.p.dot(CZ.vc) < .9) return; const el = S.p.dot(sunDir); /* la tangente vers le soleil ; la nuit, vers l'endroit où il reviendra */
  _pl1.copy(sunDir).addScaledVector(S.p, -el); if (el < -.05) { const l = Math.atan2(S.p.z, S.p.x) - 1.5708; _pl1.set(Math.cos(l), .35, Math.sin(l)); _pl1.addScaledVector(S.p, -_pl1.dot(S.p)); } if (_pl1.lengthSq() < 1e-6) return; _pl1.normalize(); if (S.h.lengthSq() < .1) S.h.copy(_pl1); S.h.lerp(_pl1, Math.min(1, dt * (el < -.05 ? .12 : .35))).addScaledVector(S.p, -S.p.dot(S.h)); if (S.h.lengthSq() < 1e-3) S.h.copy(tgFixe(S.p)); S.h.normalize(); S.el = (S.el ?? el) + (el - (S.el ?? el)) * Math.min(1, dt); if (ECO.si === 1 && el > .2) PLB.noter('tssoleil', S.p); if (el < -.1 && ECO.si === 1) PLB.noter('tsnuit', S.p); }

  dessiner(rdt, now) { const A = [tsT, tsF, tsN, tsB]; for (const m of A) m.count = 0; const S = this.S; if (!S || !S.p || MT.play || camS.d > 26 || S.p.dot(CZ.vc) < .85 || S.h.lengthSq() < .5) return; const f = ECO.f, v = ECO.si === 0 ? smS(.35, 1, f) : ECO.si === 1 ? 1 : ECO.si === 2 ? 1 - smS(.45, .85, f) : 0, fl = ECO.si === 0 ? 0 : ECO.si === 1 ? smS(0, .2, f) : 1 - smS(.25, .5, f), el = S.el ?? 0; if (v > .02) for (const o of S.I) { const k = clamp(v * 1.12 - o.d, 0, 1); if (k < .03) continue; const w = .05 * Math.sin(now * 1.3 + o.ph + o.p.x * 30) * (.6 + (WX.s || 0)); czBasis(o.p, S.h, czGr(o.p) - .004, o.s * k * 1.35, w, w * .6); _plM.copy(_zM); svPose(tsT, _plM); const b = ECO.si === 2 ? .95 : el < -.05 ? .55 : lerp(.05, -1.05, smS(.1, 1, el)); /* tête haute à midi, vers l'horizon matin et soir */ svLoc(_fdB, _plM, 0, .35, .012, b, 0, 0); if (fl > .03) _fdB.scale(_pl2.set(fl, fl, fl)); else _fdB.scale(_pl2.set(.3, .3, .3)); svPose(tsF, _fdB); }
  const n = ECO.si === 3 ? 0 : ECO.si === 0 ? smS(.5, 1, f) : ECO.si === 2 ? 1 - smS(.5, .9, f) : 1, ou = smS(.12, -.12, el); if (n > .02) for (const o of S.N) { czBasis(o.p, o.h, czGr(o.p) - .004, o.s * n * 1.5); _plM.copy(_zM); svPose(tsN, _plM); for (let i = 0; i < 5; i++) { const a = i * 2.4 + o.ph; svLoc(_fdB, _plM, .034 * Math.cos(a), .048 - .01 * (i % 2), .034 * Math.sin(a), .4 * Math.sin(a), 0, -.4 * Math.cos(a)); const z = .28 + .72 * ou; _fdB.scale(_pl2.set(z, .55 + .45 * ou, z)); svPose(tsB, _fdB, _plC.set(['#f06aa8', '#ffd45c', '#f7a0c8'][(i + (o.ph | 0)) % 3])); } }
  for (const m of A) if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  raconter(L) { const S = this.S; if (S && S.p && S.p.dot(CZ.vc) > .9 && ECO.si !== 3) { const n = isNight(S.p); L.push({ k: 'lieu', p: S.p, o: S, t: n ? 'Les tournesols se retournent vers l’est, sans bruit' : 'Les tournesols regardent tous au même endroit' }); for (const o of S.N) L.push({ k: 'lieu', p: o.p, o, t: n ? 'Les belles-de-nuit sont ouvertes' : 'Des belles-de-nuit, fermées jusqu’au soir' }); } }

  signaler(L) { const S = this.S; if (S && S.p && ECO.si === 1) L.push({ k: 'foret', p: S.p, d: 13.2, w: 5 }); }
}
const TSO = new HeureDesFleurs();
const tsT = z3IM(merge([mgSeg(ntV(0, 0, 0), ntV(0, .34, 0), .009, .007, '#6a9a3c'), [sph(.05, 7, 4), '#7db04a', M9(.05, .14, .01, 1, .16, .6, 0, 0, .4)], [sph(.05, 7, 4), '#74a644', M9(-.048, .2, -.01, 1, .16, .6, 0, 0, -.4)], [sph(.04, 7, 4), '#86ba50', M9(.01, .09, .045, .6, .16, 1, -.4)]]), plPi(48), .003);
const tsF = z3IM(merge([[cyl(.036, .04, .016, 12), '#6b4326', M9(0, 0, .004, 1, 1, 1, Math.PI / 2)], [cyl(.022, .022, .02, 10), '#4c2e1b', M9(0, 0, .007, 1, 1, 1, Math.PI / 2)], ...Array.from({ length: 13 }, (_, i) => { const a = i * TAU / 13; return [sph(.024, 6, 4), i % 2 ? '#ffd23c' : '#ffbe28', M9(Math.cos(a) * .056, Math.sin(a) * .056, 0, 1.15, .5, .2, 0, 0, a)]; })]), plPi(48), .003);
const tsN = z3IM(merge([[sph(.05, 7, 5), '#4f8a44', M9(0, .022, 0, 1, .6, 1)], [sph(.036, 7, 5), '#5e9c50', M9(.045, .018, .02, 1, .6, 1)]]), plPi(12), .003), tsB = z3IM(merge([[cone(.02, .034, 7), '#ffffff', M9(0, .008, 0, 1, 1, 1, Math.PI)], [sph(.005, 5, 4), '#fff2a8', M9(0, .024, 0)]]), plPi(60), .0016);
 
 
TSO.brancher();
