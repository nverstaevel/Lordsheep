/* ================= La chouette hulotte : guet, chasse au mulot, duo nocturne, sommeil du jour ================= */
const owlTop = t => czGr(t.p) + treeTop(t), angB = (a, b) => Math.acos(clamp(a.dot(b), -1, 1));
function z2OwlFly(o, t, arc) { o.from = o.tree; o.tree = t; o.st = 'fly'; o.k = 0; o.r0 = o.r ?? owlTop(t); o.arc = arc; o.d0 = Math.max(.004, angB(o.p, t.p)); czSfx('flap', o.p); }
function z2Owls(dt) {
  for (const o of Z2.owls) {
    const night = isNight(o.p), t = o.tree; if (!t) continue;
    o.hoot = Math.max(0, (o.hoot || 0) - dt); o.kew = Math.max(0, (o.kew || 0) - dt); o.awake = Math.max(0, (o.awake || 0) - dt);
    if (o.st === 'perch') {
      o.p.copy(t.p); o.r = owlTop(t);
      if (o.reply > 0 && (o.reply -= dt) <= 0) { o.kew = .7; o.yt = clamp(angS(o), -1.7, 1.7); czSfx('kewick', o.p); z2See('duet', o.p); CZ.evenement('duet', o.p); }
      if (o.eat > 0) { if ((o.eat -= dt) <= 0) { o.prey = 0; o.gulp = .5; CZ.evenement('owlgulp', o.p); } continue; }
      if (night) {
        if ((o.hootT = (o.hootT ?? rnd(4, 12)) - dt) <= 0 && !o.hoot) { o.hoot = 2.6; o.hootT = rnd(28, 55); czSfx('hoot', o.p); CZ.evenement('hoot', o.p);
          const m = Z2.owls.find(q => q !== o && q.st !== 'swoop' && q.st !== 'pounce'); if (m && Math.random() < .85) m.reply = rnd(2.8, 3.6); }
        if (!o.hoot && (o.huntCd = (o.huntCd ?? rnd(6, 14)) - dt) <= 0) { o.huntCd = rnd(4, 8);
          const v = nearestIn(Z3.voles || [], o.p, .3, v => (v.st === 'out' || v.st === 'up') && !v.sub);
          if (v) { o.look = v; o.lookT = rnd(1.6, 2.6); } }
        if (o.look) { if (!(o.look.st === 'out' || o.look.st === 'up')) o.look = null; else if ((o.lookT -= dt) <= 0) { const v = o.look; o.look = null;
          o.st = 'swoop'; o.tgt = v; o.from = t; o.r0 = o.r; o.k = 0; o.d0 = Math.max(.004, angB(o.p, v.p)); o.h.copy(_zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p)).normalize()); v.owl = o; CZ.evenement('owlswoop', o.p); continue; } }
      }
      if ((o.t -= dt * (night ? 1 : .15)) <= 0) { const n = nearestIn(trees, o.p, .35, q => q !== t && q.amt >= 1.5 && q.p.dot(o.p) < Math.cos(.06)); if (n) z2OwlFly(o, n, .7); else o.t = 5; }
      continue;
    }
    if (o.st === 'swoop') { const v = o.tgt;
      if (!v || v.st === 'hide') { o.tgt = null; if (v) CZ.evenement('owlmiss', o.p); z2OwlFly(o, t, .3); continue; }
      _zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p)); if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
      const left = angB(o.p, v.p); czMove(o, Math.min(.07, left / dt), dt); o.k = clamp(1 - left / o.d0, 0, 1);
      const g = czGr(o.p) + .015; o.r = g + (o.r0 - g) * Math.pow(1 - o.k, 1.7);
      if (o.k > .7 && !v.heard) { v.heard = 1; if (Math.random() < .4) { v.st = 'flee'; v.mv = 0; } }
      if (left < .004 || o.k >= 1) { o.st = 'pounce'; o.t = 1.6; o.r = g; const got = v.st !== 'flee' && Math.random() < .55; o.got = got; burst(0, o.p, ECO.si === 3 ? ['#ffffff', '#e8f2ff'] : ['#8fbf5a', '#c9d98a'], 7, .5, .9, .7, .04, 3);
        if (got) { z3VoleDie(v); CZ.evenement('owlhunt', o.p); z2See('owlhunt', o.p); } else { v.owl = null; CZ.evenement('owlmiss', o.p); } }
      continue; }
    if (o.st === 'pounce') { o.r = czGr(o.p) + .012; if ((o.t -= dt) <= 0) { o.prey = o.got ? 1 : 0; z2OwlFly(o, t, .25); } continue; }
    /* vol d'arbre en arbre (ou retour au perchoir) */
    const tp = t.p; _zt.copy(tp).addScaledVector(o.p, -o.p.dot(tp)); if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
    const left = angB(o.p, tp); czMove(o, Math.min(.045, left / dt), dt); o.k = clamp(1 - left / o.d0, 0, 1);
    o.r = (o.r0 ?? owlTop(t)) * (1 - o.k) + owlTop(t) * o.k + Math.sin(Math.PI * o.k) * (o.arc ?? .7);
    if (left < .004) { o.st = 'perch'; o.t = rnd(12, 26); o.from = t; if (o.prey) { o.eat = rnd(6, 9); o.huntCd = rnd(40, 80); CZ.evenement('owleat', o.p); } }
  }
}
/* angle (lacet) vers l'autre chouette, pour qu'elle tourne la tête en répondant */
function angS(o) { const m = Z2.owls.find(q => q !== o); if (!m) return 0; _zt.copy(m.p).addScaledVector(o.p, -o.p.dot(m.p)); if (_zt.lengthSq() < 1e-10) return 0; _zt.normalize(); _zb.crossVectors(o.p, o.h); return Math.atan2(_zt.dot(_zb), _zt.dot(o.h)); }
function z2OwlFrame(rdt, now) {
  let i = 0;
  for (const o of Z2.owls) { const t = o.tree; if (!t || i >= 3) continue; const perch = o.st === 'perch', nt = isNight(o.p), tr = o.r ?? owlTop(t);
    o.vr = o.vr == null ? tr : o.vr + (tr - o.vr) * Math.min(1, rdt * 12);
    /* regard : la tête tourne, le corps presque pas */
    if (perch) { if ((o.lt = (o.lt ?? 0) - rdt) <= 0) { o.lt = nt ? rnd(1, 2.8) : rnd(4, 9); const x = Math.random();
        if (o.look) o.yt = 0; else o.yt = clamp((nt ? rnd(-2.3, 2.3) : rnd(-.5, .5)), -2.3, 2.3);
        if (x < .18) o.ruf = .7; else if (x < .32) { o.str = 1.5; o.sd = Math.random() < .5 ? 1 : -1; } else if (x < .5 && nt) o.bob = 1.4; else if (x < .6 && !nt) o.peek = 1.5; }
    } else o.yt = 0;
    o.yw = (o.yw || 0) + ((o.yt || 0) - (o.yw || 0)) * Math.min(1, rdt * (perch ? 9 : 4));
    for (const k of ['ruf', 'str', 'bob', 'peek', 'gulp']) o[k] = Math.max(0, (o[k] || 0) - rdt);
    if (nt && perch && (o.bt = (o.bt ?? 2) - rdt) <= 0) { o.bt = rnd(2.5, 6); o.blk = .16; } o.blk = Math.max(0, (o.blk || 0) - rdt);
    const rf = o.ruf > 0 ? Math.sin(o.ruf / .7 * Math.PI) : 0, sleep = perch && !nt && !(o.awake > 0);
    /* hululement : la gorge gonfle à chaque note, la tête plonge un peu */
    let note = 0; if (o.hoot > 0) { const h = 2.6 - o.hoot; note = h < .55 ? Math.sin(h / .55 * Math.PI) : h > 1.05 && h < 1.25 ? Math.sin((h - 1.05) / .2 * Math.PI) * .6 : h > 1.4 && h < 2.4 ? (.5 + .5 * Math.sin((h - 1.4) * 40)) * Math.sin((h - 1.4) * Math.PI) : 0; }
    const kw = o.kew > 0 ? Math.sin(o.kew / .7 * Math.PI) : 0, bob = o.bob > 0 ? Math.sin(o.bob / 1.4 * Math.PI) : 0;
    let pitch = 0, roll = 0, sy = 1, sc = 1.8;
    if (perch) { sy = (sleep ? .93 : 1) + .025 * Math.sin(now * 1.5 + o.id * 2) + rf * .12 + note * .06; sc *= 1 + rf * .1 + (sleep ? .04 : 0); pitch = o.eat > 0 ? .25 : sleep ? .06 : -.04; roll = rf * .07 * Math.sin(now * 30) + bob * .18 * Math.sin(o.bob * 9); }
    else if (o.st === 'swoop') { pitch = o.k > .75 ? -.15 - (o.k - .75) * 3 : .25; }
    else if (o.st === 'pounce') { pitch = .5 + .08 * Math.sin(now * 9); sy = .9; }
    else pitch = -.08;
    czBasis(o.p, czTour(o.p, o.h), o.vr, sc, pitch, roll, perch ? o.yw * .12 : 0, sy); z2Owl.setMatrixAt(i, _zM);
    /* ailes */
    const sk = o.str > 0 ? Math.sin(o.str / 1.5 * Math.PI) : 0;
    let aL, aR, fL = 1, fR = 1;
    if (perch) { aL = aR = -.3; fL = fR = 1 - rf * .25; if (sk > 0) { if (o.sd === 1) { aL = -.75; fL = 1 - sk * .9; } else { aR = -.75; fR = 1 - sk * .9; } } }
    else if (o.st === 'pounce') { aL = aR = -.35 + .06 * Math.sin(now * 7); fL = fR = 0; }
    else if (o.st === 'swoop') { aL = aR = o.k > .75 ? .5 + Math.sin(now * 14) * .25 : .18; fL = fR = 0; }
    else { const glide = Math.sin(now * 1.1 + o.id) > .25, f = glide ? .1 + .04 * Math.sin(now * 2) : Math.sin(now * 7 + o.id) * .8; aL = aR = f; fL = fR = o.k > .9 ? (o.k - .9) * 6 : 0; }
    z2OwlWing(z2OwlL, i, 1, aL, clamp(fL, 0, 1)); z2OwlWing(z2OwlR, i, -1, aR, clamp(fR, 0, 1));
    /* tête */
    const hy = perch ? o.yw * .88 : 0, hp = (o.eat > 0 ? .55 + .25 * Math.max(0, Math.sin(now * 5)) : o.look && perch ? .35 + .04 * Math.sin(now * 3) : sleep ? .22 : o.st === 'swoop' ? .5 : o.st === 'pounce' ? .6 : 0) + note * .28 - kw * .3 - (o.gulp > 0 ? Math.sin(o.gulp / .5 * Math.PI) * .5 : 0),
      ht = bob * .4 * Math.sin(o.bob * 7) + (o.look && perch ? .25 * Math.sin(now * 2.2) : 0) + (perch && nt && !o.look && !o.hoot ? .18 * Math.sin(czPal(now * .5 + o.id) * 2.1) : 0);
    _zE.set(hp, hy, ht, 'YXZ'); _oA.makeTranslation(0, .14 + bob * .012 * Math.sin(o.bob * 14), .006).multiply(_oB.makeRotationFromEuler(_zE)); _oB.multiplyMatrices(_zM, _oA); z2OwlH.setMatrixAt(i, _oB);
    /* paupières : fermées le jour, clignent la nuit, s'ouvrent à moitié pour lorgner */
    let lid = sleep ? (o.peek > 0 ? .45 : 1) : o.blk > 0 ? 1 : o.eat > 0 ? .3 : o.hoot > 0 ? .25 : 0; if (o.st !== 'perch') lid = o.st === 'pounce' ? .5 : 0;
    if (lid < .03) _oA.makeScale(0, 0, 0); else _oA.makeTranslation(0, .039 + .0145 * (1 - lid), 0).multiply(_zR.makeScale(1, lid, 1)); z2OwlLid.setMatrixAt(i, _zR.multiplyMatrices(_oB, _oA));
    /* la proie dans les serres */
    if (!o.hm) o.hm = new THREE.Matrix4(); o.hmOn = false;
    if (o.prey && !perch) { _oA.makeTranslation(0, -.02, .02).multiply(_zR.makeScale(.85, .85, .85)); o.hm.multiplyMatrices(_zM, _oA); o.hmOn = true; }
    else if (o.prey && o.eat > 0) { _oA.makeTranslation(0, -.02, .05).multiply(_zR.makeRotationX(.9)).multiply(_zW.makeScale(.8, .8, .8 * clamp(o.eat / 6, .3, 1))); o.hm.multiplyMatrices(_oB, _oA); o.hmOn = true; }
    i++; }
  z2Owl.count = z2OwlL.count = z2OwlR.count = z2OwlH.count = z2OwlLid.count = i;
}

