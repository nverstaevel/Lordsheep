/* ================= L'aigle à l'image : posé, il se tient droit et tourne la tête ; il se lisse les plumes, s'ébroue, s'étire, couvre sa proie de ses ailes ================= */
function z2EagleFrame(rdt, now) {
  const E = betes.eagle; let i = 0;
  if (E) { const st = E.st, perch = st === 'roost' || st === 'eat' || st === 'perch' || (st === 'scav' && E.landed && E.alt < .1), glide = st === 'soar' || st === 'flee' && Math.sin(now * 2) > 0, night = Horloge.faitNuit(E.p);
    if (E.va === undefined) E.va = E.alt; E.va += (E.alt - E.va) * Math.min(1, rdt * (perch || st === 'dive' ? 6 : 3));
    /* petits gestes au perchoir */
    for (const k of ['pr', 'rs', 'ws']) E[k] = Math.max(0, (E[k] || 0) - rdt);
    if (perch && st !== 'eat' && !(st === 'scav') && (E.lt = (E.lt ?? 1) - rdt) <= 0) { E.lt = night ? rnd(6, 12) : rnd(1.5, 4); const x = Math.random();
      if (night) E.hy = rnd(-.3, .3); else if (x < .15) { E.pr = 2.6; E.ps = Math.random() < .5 ? 1 : -1; } else if (x < .25) E.rs = .9; else if (x < .33) { E.ws = 1.8; E.wsd = Math.random() < .5 ? 1 : -1; } else E.hy = rnd(-1.6, 1.6); }
    if (!perch) E.hy = 0;
    E.hyv = (E.hyv || 0) + ((E.hy || 0) - (E.hyv || 0)) * Math.min(1, rdt * (perch ? 10 : 3));
    const pr = E.pr > 0 ? Math.sin(Math.min(1, E.pr / 2.6) * Math.PI) : 0, rs = E.rs > 0 ? Math.sin(E.rs / .9 * Math.PI) : 0, ws = E.ws > 0 ? Math.sin(E.ws / 1.8 * Math.PI) : 0, mantle = st === 'eat' || (st === 'scav' && perch);
    const flare = E.fl || E.low || (st === 'dive' && E.alt < .5);
    const pitc_ = perch ? (night ? -.7 : -.8) + (mantle ? .45 + .12 * Math.max(0, Math.sin(now * 3)) : 0) : st === 'dive' ? (flare ? -.5 : .75) : flare ? -.55 : st === 'climb' ? -.25 : -.05;
    const V = E.poserSonVol(rdt, st, perch, glide, flare, pitc_, perch ? rs * .12 * Math.sin(now * 34) : 0), pitch = V.pi, roll = V.ro;
    Dessin.repereEn(E.vp, V.h, Math.max(V.so, Planete.rayonDuSol(E.vp) - E.va * .7) + E.va + (perch ? .08 : 0), TAILLES.eagle, pitch, roll, perch ? Math.sin(now * .25 + E.ph) * .25 : 0, perch ? (night ? .94 : 1) + rs * .12 : 1);
    z2Eagle.setMatrixAt(0, _zM);
    /* ailes */
    let aL, aR, fL, fR, fx = 0;
    if (perch) { fL = fR = mantle ? .3 : 1 - rs * .3; aL = aR = mantle ? -.5 + .05 * Math.sin(now * 2) : -.2; if (ws > 0) { if (E.wsd === 1) { fL = 1 - ws * .95; aL = -.85; } else { fR = 1 - ws * .95; aR = -.85; } } }
    else if (flare) { fL = fR = 0; aL = aR = .5; }
    else if (st === 'dive') { fL = fR = .55; aL = aR = .2; }
    else if (glide) { fL = fR = 0; aL = aR = .1 + .03 * Math.sin(now * 1.5); fx = .06 * Math.sin(now * .9 + E.ph); }
    else { fL = fR = 0; aL = aR = .08; }
    E.ajusterSesAiles(rdt, aL, aR, fL, fR, perch); { const b = V.ba * Math.sin(V.ph); z2EagleWing(z2EagleL, 0, 1, V.aL + b, V.fL, fx); z2EagleWing(z2EagleR, 0, -1, V.aR + b, V.fR, -fx); }
    /* tête : elle compense l'inclinaison du corps, regarde autour, se lisse les plumes, arrache la nourriture */
    const hy = perch ? E.hyv * (1 - pr) + (pr ? pr * (E.ps || 1) * 2.1 : 0) : 0, hn = (perch ? (mantle ? .85 + .35 * Math.max(0, Math.sin(now * 4.5)) : pr * .9 + (night ? .2 : 0)) : st === 'dive' ? -.35 : flare ? .2 : .15), ht = perch ? pr * .3 * Math.sin(now * 9) : 0;
    _eA.makeTranslation(0, .05, .135).multiply(_eB.makeRotationX(-pitch)); _eE.set(hn, hy, ht, 'YXZ'); _eA.multiply(_eB.makeRotationFromEuler(_eE)); _eB.multiplyMatrices(_zM, _eA); z2EagleH.setMatrixAt(0, _eB);
    /* la proie dans les serres, puis sur la branche */
    let rc = 0, fc = 0;
    if (E.cargo && (st === 'carry' || st === 'eat')) { if (st === 'carry') _eA.makeTranslation(0, -.13, .04).multiply(_eB.makeScale(.95, .95, .95)); else { const k = clamp(E.t / 14, .3, 1); _eA.makeTranslation(0, -.1, .1).multiply(_eB.makeRotationX(.8)).multiply(_eB.makeScale(.95, .95 * k, .95)); }
      _eB.multiplyMatrices(_zM, _eA); if (E.cargo === 'f') { z2CargoFM.setMatrixAt(0, _eB); fc = 1; } else { z2CargoRM.setMatrixAt(0, _eB); rc = 1; } }
    z2CargoRM.count = rc; z2CargoFM.count = fc; i = 1;
  } else z2CargoRM.count = z2CargoFM.count = 0;
  z2Eagle.count = z2EagleL.count = z2EagleR.count = z2EagleH.count = i;
}

