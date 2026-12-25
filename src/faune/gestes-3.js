/* ================= v221 : les gestes =================
   On ne glisse pas de côté : on se tourne vers où l'on va. Les tout petits virent en courbe, les manchots avancent sans secousse. Et quand quelque chose bouge au loin, on s'arrête net, une patte encore en l'air. */
const GFN = { st: { sus: 0, vire: 0 } }, _gn1 = new V3(), _gn2 = new V3();
/* suivre comme un corps qui a un poids : on accélère, on ralentit, on ne saute pas */
function gfRes(e, w, dt) { const p = e.p; if (!e.vp || e.vp.dot(p) < .9992) { e.vp = p.clone(); e.vl = new V3(); return e.vp; } if (!(dt > 0)) return e.vp; if (!e.vl) e.vl = new V3(); const n = Math.max(1, Math.ceil(dt * w / .5)), h = dt / n; for (let i = 0; i < n; i++) { _gn1.copy(p).sub(e.vp).multiplyScalar(w * w).addScaledVector(e.vl, -2 * w); e.vl.addScaledVector(_gn1, h); e.vp.addScaledVector(e.vl, h); } e.vp.normalize(); e.vl.addScaledVector(e.vp, -e.vl.dot(e.vp)); return e.vp; }
const _gn3 = new V3();
/* tourner h vers d, sans jamais aller plus vite que m radians */
function gfVire(h, d, p, m) { h.addScaledVector(p, -h.dot(p)).normalize(); const c = clamp(h.dot(d), -1, 1), a = Math.acos(c); if (a <= m) h.copy(d); else { _gn3.copy(d).addScaledVector(h, -c); if (_gn3.lengthSq() < 1e-5) _gn3.crossVectors(p, h); h.multiplyScalar(Math.cos(m)).addScaledVector(_gn3.normalize(), Math.sin(m)); } h.addScaledVector(p, -h.dot(p)).normalize(); }
/* le cap des plus petits, c'est leur chemin */
function gfCap(e, dt) { const v = e.vl ? e.vl.length() : 0; if (!e.hv) e.hv = e.head.clone(); _gn2.copy(v > .0025 ? e.vl : e.head).addScaledVector(e.vp, -(v > .0025 ? e.vl : e.head).dot(e.vp)); if (_gn2.lengthSq() > 1e-12) { _gn2.normalize(); gfVire(e.hv, _gn2, e.vp, dt * 5.2); } e.hv.addScaledVector(e.vp, -e.hv.dot(e.vp)).normalize(); return e.hv; }
function gfPas(e, r, rdt, leg, q, sp) { if (!(rdt > 0) || rdt > .2 || !e.head || e.wings || r.rn) return;
  /* poussé de côté : on pivote vers son chemin */
  if (!r.gp) r.gp = e.vp.clone(); if (sp > .3 * leg && r.f < .3 && !e.cax && !e.cra && !e.duel && !(e.ram > 0) && !(e.k >= 0)) { _gn1.copy(e.vp).sub(r.gp); _gn1.addScaledVector(e.vp, -_gn1.dot(e.vp)); if (_gn1.lengthSq() > 1e-12 && _gn1.normalize().dot(e.head) < .55) { gfVire(e.head, _gn1, e.p, rdt * 2.6); GFN.st.vire++; } } r.gp.copy(e.vp);
  /* une patte en suspens */
  if (r.sus > 0) { r.sus -= rdt; if (sp > .006) r.sus = 0; } else if (sp < .006 && r.gfs > .006 && r.a > .2 && r.f < .2 && leg > .1 && leg < .45 && !e.cax && !e.cra && !(e.run > 0)) { const w = r.ra && r.ra.f ? r.ra.f.w : 0; if (Math.random() < (w > .3 ? .8 : .16)) { r.sus = rnd(.9, 2.2); GFN.st.sus++; if (e.vp.dot(CZ.vc) > .985 && camS.d < 15 && !(CAR.vus.gfsus > CAR.t - 150)) { CAR.vus.gfsus = CAR.t; czEvent('gfsus', e.vp); z2See('gfsus', e.vp); } } } r.gfs = sp; }
RG.push({ k: 'GFN', reset() { GFN.st = { sus: 0, vire: 0 }; }, sim() {}, frame() {} });
/* v221 : le vol plané. L'air porte : on ne suit pas les bosses du sol, on penche dans le virage, les battements naissent et s'éteignent. */
function gfSol(o, p, dt, k = 1.1) { const g = czGr(p); if (o.gs === undefined || Math.abs(o.gs - g) > 4) o.gs = g; return o.gs += (g - o.gs) * Math.min(1, dt * k); }
/* un grand cercle : la tangente, et un peu de rappel vers le bon rayon */
function gfCercle(E, c, r, dt) { _gn1.crossVectors(c, E.p); if (_gn1.lengthSq() < 1e-6) return; _gn1.normalize(); const d = angB(E.p, c); _gn2.copy(E.p).addScaledVector(c, -E.p.dot(c)).normalize(); _gn1.addScaledVector(_gn2, clamp((r - d) * 7, -1.2, 1.2)).addScaledVector(E.p, -_gn1.dot(E.p)).normalize(); gfVire(E.h, _gn1, E.p, dt * 1.1); }
function gfAigle(E, rdt, st, perch, glide, flare, pitch, roll) { const V = E.V || (E.V = { pi: pitch, ro: 0, ba: 0, ph: 0, w: 0, h: E.h.clone(), so: 0 }), dt = Math.min(rdt, .1), k = Math.min(1, dt * (perch || st === 'dive' ? 5 : 2.4));
  gfRes(E, st === 'dive' || E.fl || st === 'fish' ? 11 : 6, dt); const v = E.vl.length(), h0 = _gn3.copy(V.h).clone(); if (perch || v < .008) gfVire(V.h, _gn1.copy(E.h).addScaledVector(E.vp, -E.h.dot(E.vp)).normalize(), E.vp, dt * 2.4); else gfVire(V.h, _gn1.copy(E.vl).normalize(), E.vp, dt * (st === 'dive' ? 6 : 3));
  const w = dt > 0 ? clamp(_gn1.crossVectors(h0, V.h).dot(E.vp) / dt, -2, 2) : 0; V.w += (w - V.w) * Math.min(1, dt * 2); V.pi += (pitch - V.pi) * k; V.ro += ((perch ? roll : clamp(-V.w * .75, -.5, .5)) - V.ro) * (perch ? 1 : Math.min(1, dt * 2.5));
  V.ph += dt * (flare ? 10 : 6.2); V.ba += ((perch || glide || st === 'dive' ? 0 : flare ? .45 : .62) - V.ba) * Math.min(1, dt * 1.8); V.so = perch || flare || st === 'dive' ? (V.so + ((czGr(E.vp)) - V.so) * Math.min(1, dt * 8)) : V.so || czGr(E.vp); if (!(perch || flare || st === 'dive')) { const g = czGr(E.vp); V.so += (g - V.so) * Math.min(1, dt * .9); } return V; }
/* les ailes : une seule pose, vers laquelle on glisse */
function gfAiles(E, dt, aL, aR, fL, fR, perch) { const V = E.V, k = Math.min(1, dt * (perch ? 9 : 4)); if (V.aL === undefined) Object.assign(V, { aL, aR, fL, fR }); V.aL += (aL - V.aL) * k; V.aR += (aR - V.aR) * k; V.fL += (fL - V.fL) * k; V.fR += (fR - V.fR) * k; return V; }
/* pour tout ce qui vole : près du sol, le vrai sol ; plus haut, un sol adouci */
function gfHaut(o, y) { const g = czGr(o.p); if (!(y > .15)) { o.gs = undefined; return g + y; } if (o.gs === undefined || Math.abs(o.gs - g) > 3) { o.gs = g; o.gf = czIm; } if (o.gf !== czIm) { const n = czIm - o.gf; o.gf = czIm; if (n > 30) o.gs = g; else o.gs += (g - o.gs) * Math.min(1, czImDt * n * 1.4); } return Math.max(g + (o.gs - g) * smS(.15, .55, y), g - y * .6) + y; }
