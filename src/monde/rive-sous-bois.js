/* ================= v63 : la rive et le sous-bois =================
   Des roseaux au bord des mares, des nénuphars qui s'ouvrent le jour, des libellules que les grenouilles guettent, et des champignons après les pluies d'automne. */
class Libellule extends Animal {}
const RIVE = { touffes: MOBILE ? 60 : 110, pads: MOBILE ? 26 : 44, bugs: MOBILE ? 6 : 9, champi: MOBILE ? 24 : 42 };
class SousBois {
  R = [];
  P = [];
  D = [];
  C = [];
  st = { gulp: 0, pad: 0, champi: 0 };

  nenupharEn(p) { return this.P.find(o => o.p.dot(p) > Math.cos(.0065)); }

  /* la grenouille choisit : une libellule à portée, sinon un nénuphar, sinon la berge */
  grenouille(f) { f.bug = null; if (ECO.si !== 3) { const d = this.D.find(d => !d.gone && d.a < .3 && d.p.dot(f.p) > Math.cos(.022) && d.p.dot(f.p) < Math.cos(.004)); if (d && Math.random() < .5) { f.bug = d; return d.p.clone(); } } if (Math.random() < .55) { const L = this.P.filter(o => o.p.dot(f.p) > Math.cos(.045) && o.p.dot(f.home) > Math.cos(.075) && o.p.dot(f.p) < Math.cos(.008) && !Z2.frogs.some(g => g !== f && g.p.dot(o.p) > Math.cos(.01))); if (L.length) { const o = pick(L); o.dip = 1; this.st.pad++; if (Math.random() < .2) CZ.evenement('nenuphar', o.p); z2See('nenuphar', o.p); return o.p.clone(); } } return null; }

  avaler(f) { const d = f.bug; f.bug = null; if (!d || d.gone) return; if (Math.random() < .5) { d.gone = rnd(30, 60); this.st.gulp++; burst(0, f.p, ['#7fe0c0', '#dff6ff'], 3, .3, .8, .4, .025, 2); czSfx('plip', f.p); CZ.evenement('gobe', f.p); z2See('gobe', f.p); } else { d.st = 'vole'; d.tg = null; d.ta = .55; d.t = 2; } }

  convient(q) { return !this.C.some(c => c.p.dot(q) > Math.cos(.008)) && !rocks.some(r => !r.dead && r.p.dot(q) > Math.cos(.028)); }

  dessiner(rdt, now) { const vc = CZ.vc, cv = Math.cos(.95), wk = WIND; let i = 0, j = 0, l = 0, b = 0, c = 0; const win = ECO.si === 3 ? clamp(1 - ECO.f * 4, 0, 1) : ECO.si === 0 ? clamp(.45 + ECO.f * 2, 0, 1) : 1;
  for (const r of this.R) { if (r.p.dot(vc) < cv || H(r.p) < -.03 || H(r.p) > .03) continue; czBasis(r.p, czTour(r.p, r.h), Math.max(czGr(r.p) - .01, R - .03), r.s * (.6 + .4 * win) * 1.15, .06 * wk * Math.sin(now * 1.7 + r.ph + r.p.x * 20), .09 * wk * Math.sin(now * 1.25 + r.p.z * 24)); rvReed.setMatrixAt(i, _zM); rvReed.setColorAt(i++, _zc.set(ECO.si === 2 ? '#ffd890' : ECO.si === 3 ? '#e8d2b0' : '#ffffff')); }
  if (win > .03) for (const o of this.P) { if (o.p.dot(vc) < cv || iced(o.p) || !rvCalm(o.p)) continue; const y = R + .008 + .005 * Math.sin(now * 1.6 + o.ph) - .012 * o.dip * Math.sin(o.dip * 9); czBasis(o.p, czTour(o.p, o.h), y, 1.25 * o.s * win, .05 * o.dip, .04 * Math.sin(now * 1.1 + o.ph)); rvPad.setMatrixAt(j++, _zM); if (o.fl && ECO.si < 2) { o.o += ((rvNight(o.p) ? .28 : 1) - o.o) * Math.min(1, rdt * .7); czBasis(o.p, czTour(o.p, o.h), y + .006, 1.3 * o.s * win * (.55 + .45 * o.o), 0, 0, 0, 1.9 - .9 * o.o); rvLot.setMatrixAt(l++, _zM); } }
  for (const d of this.D) { if (d.gone || d.hid || d.p.dot(vc) < cv) continue; if (!d.vp || d.vp.dot(d.p) < .999) d.vp = d.p.clone(); else gsVp(d.vp, d.p, Math.min(1, rdt * 12)); const ps = d.st === 'pose'; czBasis(d.vp, czTour(d.vp, d.head), Math.max(R, czGr(d.vp)) + d.a + (ps ? 0 : .012 * Math.sin(now * 6 + d.ph)), 1.35, ps ? .15 : 0, ps ? 0 : .1 * Math.sin(now * 5 + d.ph)); rvBug.setMatrixAt(b, _zM); rvBug.setColorAt(b, _zc.set(b % 3 === 1 ? '#ff9a7a' : b % 3 === 2 ? '#a8ff9a' : '#ffffff')); czBasis(d.vp, czTour(d.vp, d.head), Math.max(R, czGr(d.vp)) + d.a + (ps ? 0 : .012 * Math.sin(now * 6 + d.ph)), 1.35, ps ? .15 : 0, ps ? 0 : .42 * Math.sin(now * 70 + d.ph)); rvWing.setMatrixAt(b++, _zM); }
  for (const m of this.C) if (m.p.dot(vc) > cv && c < RIVE.champi) { czBasis(m.p, czTour(m.p, m.h), czGr(m.p) - .004, 1.5 * m.s * m.k, 0, 0, 0, .6 + .4 * m.k); rvMush.setMatrixAt(c, _zM); rvMush.setColorAt(c++, _zc.set(m.life > 205 ? '#ffffff' : '#ffe2b8')); }
  rvReed.count = i; rvPad.count = j; rvLot.count = l; rvBug.count = rvWing.count = b; rvMush.count = c; }
}
var RV = new SousBois();
const rvReed = z3IM(merge([...[[0, 0, .5, .05], [.04, .02, .42, -.12], [-.035, .03, .45, .14], [.01, -.04, .36, .02], [-.02, -.03, .3, -.2]].map(([x, z, h, r]) => [cone(.011, h, 4), h > .4 ? '#6f9a3a' : '#86b048', M(x, h / 2, z, 1, 1, 1, r, r)]), [cyl(.017, .017, .085, 7), '#7a4a26', M(.012, .5, .012)], [cyl(.014, .014, .07, 7), '#8a5630', M(.052, .43, -.02)]]), RIVE.touffes, .006);
const rvPad = z3IM(merge([[new THREE.CylinderGeometry(.075, .07, .008, 14, 1, false, .25, TAU - .5), '#4f9a4a', M(0, 0, 0)], [new THREE.CylinderGeometry(.05, .05, .009, 12, 1, false, .3, TAU - .6), '#6ab55c', M(0, .001, 0)]]), RIVE.pads, .006);
const rvLot = z3IM(merge([...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * TAU / 7; return [sph(.02, 6, 4), '#ffb7d2', M(Math.cos(a) * .021, .016, Math.sin(a) * .021, .75, .55, .75)]; }), ...[0, 1, 2, 3].map(i => { const a = i * TAU / 4 + .4; return [sph(.015, 6, 4), '#ffe1ec', M(Math.cos(a) * .01, .026, Math.sin(a) * .01, .7, .8, .7)]; }), [sph(.008, 6, 4), '#ffd23f', M(0, .036, 0)]]), RIVE.pads, .004);
const rvBug = z3IM(merge([[cyl(.006, .004, .1, 6), '#2f9fd0', M(0, 0, -.045, 1, 1, 1, Math.PI / 2)], [sph(.013, 7, 5), '#1f7fae', M(0, 0, .012, 1, 1, 1.3)], [sph(.012, 7, 5), '#1c5f7a', M(0, .002, .034)], [sph(.007, 5, 4), '#7fe0c0', M(.009, .006, .038)], [sph(.007, 5, 4), '#7fe0c0', M(-.009, .006, .038)]]), RIVE.bugs, .003);
const rvWing = mkIM(merge([[box(.09, .001, .02), '#dff6ff', M(.052, .008, .016)], [box(.08, .001, .022), '#dff6ff', M(.048, .008, -.008)], [box(.09, .001, .02), '#dff6ff', M(-.052, .008, .016)], [box(.08, .001, .022), '#dff6ff', M(-.048, .008, -.008)]]), RIVE.bugs, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false })); Z2M.push(rvWing);
const rvMush = z3IM(merge([[cyl(.014, .02, .06, 7), '#f3ead8', M(0, .03, 0)], [new THREE.SphereGeometry(.045, 10, 6, 0, TAU, 0, Math.PI / 2), '#d8402f', M(0, .052, 0, 1, .85, 1)], ...[[0, .09, 0], [.024, .08, .012], [-.02, .08, .018], [.002, .08, -.028], [-.03, .068, -.012], [.032, .066, -.014]].map(([x, y, z]) => [sph(.0075, 5, 4), '#fff8ec', M(x, y, z, 1, .6, 1)]), [cyl(.009, .012, .035, 6), '#f3ead8', M(.05, .017, .02)], [new THREE.SphereGeometry(.027, 8, 5, 0, TAU, 0, Math.PI / 2), '#c98a4a', M(.05, .032, .02, 1, .8, 1)]]), RIVE.champi, .006);
const rvCalm = q => { const h = H(q); return h < -.004 && h > -.035 && Math.abs(q.y) < .8; };
const rvNight = p => p.dot(sunDir) < .02;
function rvStart() { RV.R = []; RV.P = []; RV.D = []; RV.C = []; RV.st = { gulp: 0, pad: 0, champi: 0 }; const S = []; for (const f of Z2.frogs) if (!S.some(q => q.dot(f.home) > Math.cos(.05))) S.push(f.home); for (let k = 0; k < 40 && S.length < 10; k++) { const q = find2(q => { const h = H(q); return h > -.004 && h < .008 && Math.abs(q.y) < .78; }, 60); if (q && !S.some(o => o.dot(q) > Math.cos(.16))) S.push(q); }
  for (const c of S) { const ang = rnd(0, TAU); for (let i = 0; i < RIVE.touffes / S.length; i++) { const q = randAround(offsetDir(c, .02, ang + rnd(-1, 1), _zb), .035, q => { const h = H(q); return h > -.014 && h < .007; }, 14); if (q && RV.R.length < RIVE.touffes && !RV.R.some(o => o.p.dot(q) > Math.cos(.0075))) RV.R.push({ p: q, h: randTangent(q), s: rnd(.75, 1.25), ph: rnd(0, 9), c }); }
    for (let i = 0; i < RIVE.pads / S.length; i++) { const q = randAround(c, .055, q => rvCalm(q) && !RV.P.some(o => o.p.dot(q) > Math.cos(.0185)), 24); if (q && RV.P.length < RIVE.pads) RV.P.push({ p: q, h: randTangent(q), s: rnd(.8, 1.25), fl: Math.random() < .55, o: 0, ph: rnd(0, 9), dip: 0 }); } }
  if (S.length) for (let i = 0; i < RIVE.bugs; i++) { const c = S[i % S.length], p = offsetDir(c, rnd(.005, .03), rnd(0, TAU), new V3()); RV.D.push(new Libellule({ p, head: randTangent(p), c, st: 'vole', t: rnd(1, 3), a: .3, ta: .3, tg: null, ph: rnd(0, 9), gone: 0 })); } }
 
 
 
/* le renard flaire les marcassins ; la laie n'est jamais loin */
function rvKid(f) { if (!Z3.kids.length || Math.random() > .07) return null; const k = nearestIn(Z3.kids, f.p, .6, () => true); if (!k || !okDeer(k.p)) return null; return offsetDir(k.p, .02, rnd(0, TAU), new V3()); }
function rvSim(dt) { const S = Z2.frogs;
  for (const d of RV.D) { if (d.gone > 0) { if ((d.gone -= dt) <= 0) { d.gone = 0; d.p.copy(d.c); d.a = d.ta = .4; } continue; } const cold = ECO.si === 3 || ECO.snow > .2 || rvNight(d.p) || z3Rain(d.p); d.hid = cold; if (cold) continue;
    d.t -= dt; if (d.st === 'pose') { d.a += ((d.rd ? .5 * d.rd.s : .1) - d.a) * Math.min(1, dt * 5); if (d.t <= 0) { d.st = 'vole'; d.tg = null; } continue; }
    if (!d.tg || d.t <= 0) { const r = Math.random() < .3 && pick(RV.R.filter(r => r.c === d.c)); if (r) { d.rd = r; d.tg = r.p; d.st = 'go'; d.t = 6; } else { d.tg = offsetDir(d.c, rnd(.004, .04), rnd(0, TAU), new V3()); d.st = 'vole'; d.t = rnd(1, 2.6); } d.ta = rnd(.14, .5); const o = RV.D.find(o => o !== d && !o.gone && o.c === d.c && o.p.dot(d.p) > Math.cos(.015)); if (o && Math.random() < .4) { d.tg = o.p; d.ta = o.a; d.t = 3; } }
    const a = angB(d.p, d.tg); z2Turn(d, d.tg, dt * 8); if (a > .0015) { _zt.copy(d.tg).addScaledVector(d.p, -d.p.dot(d.tg)).normalize(); d.p.addScaledVector(_zt, Math.min(a, dt * (.006 + a * 2.6))).normalize(); } else if (d.st === 'go') { d.st = 'pose'; d.t = rnd(3, 7); } d.a += (d.ta - d.a) * Math.min(1, dt * 2.5); }
  for (const o of RV.P) o.dip = Math.max(0, o.dip - dt * .7);
  /* champignons : ils poussent après la pluie d'automne, au pied des arbres */
  RV.cT = (RV.cT || 0) - dt; if (RV.cT <= 0) { RV.cT = 2.2; if (ECO.si === 2 && RV.C.length < RIVE.champi) { const t = pick(trees.filter(t => t.amt >= 1.5 && !t.dead)); if (t && (z3Rain(t.p) || Math.random() < .6)) { const q = offsetDir(t.p, rnd(.017, .034), rnd(0, TAU), new V3()); if (okDeer(q) && RV.convient(q)) { RV.C.push({ p: q, h: randTangent(q), t: 0, life: rnd(150, 260), s: rnd(.8, 1.35), k: 0 }); if (++RV.st.champi % 8 === 1) CZ.evenement('champi', q); z2See('champi', q); } } } }
  for (let i = RV.C.length - 1; i >= 0; i--) { const c = RV.C[i]; c.t += dt; const bad = c.t > c.life || ECO.si === 3 && ECO.f > .1 || ECO.si === 0 || c.eat; c.k += ((bad ? 0 : 1) - c.k) * Math.min(1, dt * (c.eat ? 3 : .35)); if (!c.eat && !bad && c.k > .6) { const e = [...Z3.boars, ...Z3.kids, ...CZ.walkers.filter(e => e.kind === 'deer')].find(e => (e.st === 'root' || e.st === 'graze') && e.p.dot(c.p) > Math.cos(.016)); if (e) { c.eat = 1; CZ.evenement('champimiam', c.p); z2See('champimiam', c.p); } } if (bad && c.k < .03) RV.C.splice(i, 1); } }
 
 

