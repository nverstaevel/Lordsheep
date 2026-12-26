/* ================= Les mulots : petites vies du pré, proies de la chouette et du renard ================= */
class Mulot extends Animal {}
const VLC = '#8a6a50';
const z3VoleGeo = merge([[sph(.02, 8, 6), VLC, M(0, .016, 0, .9, .8, 1.4)], [sph(.016, 6, 5), '#cdb69a', M(0, .01, .004, .8, .5, 1.2)], [sph(.013, 8, 6), VLC, M(0, .022, .027, 1, .95, 1.1)], [sph(.0035, 4, 3), '#e5a0a0', M(0, .02, .041)],
  [sph(.007, 5, 4), '#a8826a', M(.009, .035, .022, 1, 1, .5)], [sph(.007, 5, 4), '#a8826a', M(-.009, .035, .022, 1, 1, .5)], ...eyes2(.008, .027, .035, .0032), [cyl(.0025, .0012, .04, 4), '#b08a70', M(0, .012, -.045, 1, 1, 1, -Math.PI / 2 + .25)], ...[[.01, .018], [-.01, .018], [.011, -.014], [-.011, -.014]].map(([x, z]) => [cyl(.0036, .003, .014, 4), '#e0b0a0', M(x, .005, z)])]);
const z3VolM = z3IM(z3VoleGeo, 14, .006), z3Vol0 = rigUp(z3VolM, 'BBHHHHHHTLLLL', { n: [.018, .012], h: [.02, .02], hip: .012, t: [.012, -.026], tl: .035, k: .2 }), z3Hole = z3IM(merge([[cyl(.014, .018, .006, 8), '#3a2a1e', M(0, 0, 0)], [sph(.012, 5, 4), '#6b5440', M(.02, .002, .004, 1, .5, 1)]]), 10, 0);
Z3.volM = z3VolM;
const okVole = q => !ruWet(q, .006) && okDeer(q) && !desertAt(q) && forestN(q) < .5;
function z3VoleStart() {
  const cs = []; for (let j = 0; j < 30 && cs.length < 2; j++) { const c = find2(q => okVole(q) && forestN(q) > .02, 40) || find2(okVole, 40); if (c && cs.every(d => d.dot(c) < Math.cos(.3))) cs.push(c); }
  /* une colonie près des perchoirs de la chouette, si possible */
  const ow = Z2.owls[0]; if (ow && ow.tree) { const c = randAround(ow.tree.p, .12, okVole, 40); if (c) cs[0] = c; }
  const fx = Z2.foxes[0]; if (fx && fx.hc) { const c = randAround(fx.hc, .08, okVole, 40); if (c) cs[1] = c; }
  for (const c of cs) for (let i = 0; i < 4; i++) { const h = randAround(c, .03, okVole, 20) || c.clone(); Z3.holes.push(h);
    Z3.voles.push(new Mulot({ p: h.clone(), head: randTangent(h), home: h, st: 'hide', t: rnd(2, 20), ph: rnd(0, 9), mv: 0, pz: 0 })); }
}
function z3VoleDie(v) { v.st = 'hide'; v.t = rnd(70, 140); v.p.copy(v.home); v.owl = null; v.heard = 0; v.sub = false; }
function z3Voles(dt) {
  const win = ECO.si === 3 && ECO.f > .2;
  for (const v of Z3.voles) {
    const act = v.p.dot(sunDir) < .3 || (ECO.si === 0 && Math.random() < .5 && v.p.dot(sunDir) < .6);
    v.sub = win && v.st !== 'hide';
    if (v.st === 'hide') { v.p.copy(v.home); if ((v.t -= dt) <= 0 && act) { v.st = 'out'; v.t = rnd(25, 50); v.mv = 0; v.pz = rnd(.5, 1.5); v.heard = 0; } continue; }
    /* danger : un renard qui bouge tout près, ou la chouette entendue trop tard */
    const fx = Z2.foxes.find(f => f.moving && f.st !== 'stalk' && f.p.dot(v.p) > Math.cos(.025));
    if (fx && v.st !== 'flee' && !v.sub) { v.st = 'flee'; z2See('vole', v.p); }
    const E = Z2.eagle; if (E && E.alt < 1.2 && v.st !== 'flee' && !v.sub && E.p.dot(v.p) > Math.cos(.06) && !['roost', 'perch', 'eat'].includes(E.st)) v.st = 'flee';
    if (v.st === 'flee') { v.moving = 1; if (stepToward(v, v.home, .05, dt, isLand) || v.done) { v.done = false; v.st = 'hide'; v.t = rnd(12, 25); v.owl = null; } continue; }
    if ((v.t -= dt) <= 0 || !act) { v.st = 'flee'; continue; }
    if (v.st === 'up') { v.moving = 0; if ((v.pz -= dt) <= 0) { v.st = 'out'; v.pz = rnd(.4, 1.2); } continue; }
    if (v.mv > 0) { v.mv -= dt; v.moving = 1; if (!v.tg) v.tg = randAround(v.home, .035, okVole, 10) || v.home; if (stepToward(v, v.tg, .03, dt, isLand) || v.done) { v.done = false; v.tg = null; v.mv = 0; } }
    else { v.moving = 0; if ((v.pz -= dt) <= 0) { if (Math.random() < .2) { v.st = 'up'; v.pz = rnd(1, 2.2); } else { v.mv = rnd(.25, .7); v.pz = rnd(.6, 2); v.tg = null; } } }
  }
}
function z3VoleFrame(rdt, now) {
  let i = 0; const va = vanim;
  for (const v of Z3.voles) { if (v.st === 'hide' || v.sub || i >= 11) continue; gfRes(v, 13, Math.min(rdt, .1)); gfCap(v, rdt);
    const up = v.st === 'up', ph = va * 30 + v.ph, nib = !v.moving && !up;
    czBasis(v.vp, v.hv, czGr(v.vp) + (v.moving ? Math.abs(Math.sin(ph)) * .006 : 0), 1.6, v.pi = gjVers(v.pi, up ? -1.05 : nib ? .25 + .1 * Math.max(0, Math.sin(now * 16 + v.ph)) : 0, 9), v.moving ? Math.sin(ph) * .1 : 0, nib ? Math.sin(czPal(now * 1.3 + v.ph) * 2.7) * .5 : up ? Math.sin(now * 2 + v.ph) * .6 : 0, up ? 1.08 : 1); const r = GESTE.etape(v, rdt, .021, { h: nib ? .3 : 0, y: 0 }); _tilt = _roul = 0; rgSet(z3VolM, i, r.ph, r.a, r.h, .4 * Math.sin(now * 3 + v.ph) * (v.moving ? 1 : .3)); z3VolM.setMatrixAt(i++, _zM); }
  for (const o of Z2.owls) if (o.hmOn && i < 14) { rgSet(z3VolM, i, now * 9, .25, .2, .5 * Math.sin(now * 5)); z3VolM.setMatrixAt(i++, o.hm); }
  z3VolM.count = i; i = 0;
  for (const h of Z3.holes) { if (i >= 10) break; czBasis(h, tgFixe(h), czGr(h) + .002, ECO.si === 3 && ECO.f > .2 ? 0 : 1); z3Hole.setMatrixAt(i++, _zM); }
  z3Hole.count = i;
}
/* le renard qui mulote : il écoute, la tête penchée, puis bondit très haut et plonge le museau (même sous la neige) */
function z3FoxMouse(f, dt) {
  const v = f.vole; if (!v || v.st === 'hide') { f.st = 'sit'; f.t = rnd(1, 2); f.vole = null; f.cd = rnd(15, 25); return; }
  if (f.st === 'stalk') { if (stepToward(f, v.p, .007, dt, okDeer) || f.p.dot(v.p) > Math.cos(.016) || f.done) { f.done = false; f.st = 'listen'; f.t = rnd(2, 3.5); f.moving = 0; z2See('mouse', f.p); } else f.moving = 1; return; }
  f.moving = 0; z2Head(f, v.p, .3);
  if ((f.t -= dt) <= 0) { f.st = 'pounce'; f.jump = 0; f.cd = rnd(30, 50); f.vole = null; f.mouse = 1;
    if (Math.random() < (v.sub ? .5 : .4)) { z3VoleDie(v); f.meal = 1; f.en = Math.min(1, (f.en ?? .5) + VIE.souris), CZ.evenement('foxmouse', f.p); } else { if (!v.sub) v.st = 'flee'; CZ.evenement('foxmiss', f.p); } }
}

