/* ================= v75 : naître, grandir, partir, revenir =================
   L'année commande. Au printemps on niche et on met bas ; l'été, les petits apprennent ; à l'automne on suit la chaleur, la pluie ou les autres ; au printemps on revient.
   Les plus vieux n'arrivent pas toujours. Ce qu'ils savaient, si. */
class Naissances {
  on = 0;
  m = null;
  st = {};
  stk = 1;
  c = 0;
  sem = [];
  st0 = 40;
  gu = 0;

  noter(k, p, t) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); if (t && (CZ.vc.dot(p) < .9 || camS.d > 22) && !CZ.noteQ.length) CZ.noteQ.push(t); }

  recommencer() { Object.assign(this, { on: 0, m: null, st: {}, stk: 1, c: 0, sem: [], st0: 40, gu: 0 }); for (const m of vjAll) m.count = 0; }

  /* aller : vers l'herbe et l'eau, quand le désert s'éteint ; retour : au printemps, par les puits connus */
  route(G) { if (!this.on) return false; const M0 = G.M[0], w = ECO.si === 3 || ECO.si === 2 && ECO.f > .1 ? 'hiv' : ECO.si === 0 && ECO.f < .2 ? G.ici : 'ete';
  if (w !== G.ici && !G.R && !(G.nr > this.c)) { let to = w === 'ete' ? G.c0 : G.hiv; if (!to) { let bs = -9; for (let i = 0; i < 260; i++) { const q = randAround(G.c0, 1.15, svLibre, 3); if (!q || desertAt(q) || angB(q, G.c0) < .42) continue; let n = 0; for (let k = 0; k < 8; k++) if (okEl(offsetDir(q, .1, k * TAU / 8, _va))) n++; if (n < 7) continue; const s = n + (ruWet(q, .09) ? 3 : 0) - 3 * Math.abs(angB(q, G.c0) - .7) - (Z2.herds.some(h => h.c.dot(q) > Math.cos(.2)) ? 3 : 0); if (s > bs) { const R0 = vjChemin(M0.p, q); if (R0 && R0.length < 16) { bs = s; to = q; } } } G.hiv = to || null; }
    const P = to && vjChemin(M0.p, to); if (P && P.length) { G.R = P; G.vers = w; this.noter(w === 'hiv' ? 'elephpart' : 'elephretour', M0.p, w === 'hiv' ? '🧭 Les éléphants quittent le désert' : '🧭 Les éléphants reviennent au désert'); czSfx('barrit', M0.p); M0.bar = 2; } else G.nr = this.c + 60; }
  if (!G.R) return false; while (G.R.length > 1 && angB(M0.p, G.R[0]) < .05) G.R.shift(); if (angB(M0.p, G.R[0]) > .34) { G.R = vjChemin(M0.p, G.R[G.R.length - 1]); if (!G.R) { G.nr = this.c + 40; return false; } }
  const q = G.R[0]; if (G.R.length === 1 && angB(M0.p, q) < .07 || (G.bl = G.lq === q ? (G.bl || 0) + 1 : 0) > 6) { const e = G.R[G.R.length - 1]; if (angB(M0.p, e) < .3) { G.ici = G.vers; G.c = G.ici === 'ete' ? G.cE : e.clone(); this.noter('elephla', M0.p); } else G.nr = this.c + 30; G.R = null; G.bl = 0; return false; }
  G.lq = q; G.suite = 'broute'; G.tg = q; G.st = 'marche'; G.t = 40; return true; }

  /* la mémoire des puits : sèche ou non, la place reste connue ; elle passe à la suivante */
  puits(G, M0) { if (!this.on) return null; const p = G.mem.filter(p => p.dot(M0.p) > Math.cos(.6) && okEl(p) && !SV.W.some(w => w.p.dot(p) > Math.cos(.05))).sort((a, b) => b.dot(M0.p) - a.dot(M0.p))[0]; if (!p) return null; const W = { p: p.clone(), h: randTangent(p), k: .25, t: 200, n: 0, vu: {}, su: 1 }; SV.W.push(W); if (SV.W.length > 3) SV.W.shift(); return W; }

  vivreElephants(dt) { const G = SV.G; if (!G) return; const M = G.M, M0 = M[0], S = G.S;
  for (const W of SV.W) if (W.k >= 1 && !W.m) { W.m = 1; if (!G.mem.some(p => p.dot(W.p) > Math.cos(.05))) { G.mem.push(W.p.clone()); if (G.mem.length > 6) G.mem.shift(); } if (W.su) this.noter(G.gen ? 'heritage' : 'memoire', W.p); }
  if (G.ici === 'hiv') G.soif = Math.min(G.soif, .5); /* là-bas, l'eau coule */
  for (const e of M) if (!e.petit && e.sc < (e.i ? 1.08 : 1.24)) e.sc = Math.min(1.24, e.sc + dt * .0009);
  if (S) { S.sc += dt * .00052; if (S.sc < .53) S.sc += dt * .0009; S.app = Math.min(1, (S.app || 0) + dt / 420); if (S.boit && !S.bo) { S.bo = 1; this.noter(S.app < .6 ? 'trompe' : 'trompe2', S.p); } if (!S.boit) S.bo = 0; if (S.sc > .8) { S.petit = false; S.tient = 0; S.jeu = 0; G.S = null; S.but = null; this.noter('grandi', S.p); } }
  if (G.nais) { if (G.st !== 'cercle') G.nais = 0; else if (G.t < 15 && G.nais === 1) { G.nais = 2; const e = new Elephant({ i: M.length, p: G.cc.clone(), head: randTangent(G.cc), kind: 'eleph', sc: .33, petit: true, st: 'broute', ph: rnd(0, 9), t: 3, T: [-.2, .05, .05], O: .2, dg: 90, tv: G.cc.clone(), app: 0, ne: ECO.year }); M.push(e); G.S = e; this.noter('naissel', e.p, '🐘 Un éléphanteau est né'); czSfx('barrit', e.p); for (const x of M) if (!x.petit) x.bar = rnd(.8, 2.2); } return; }
  if (!G.S && M.length <= SVC.el && (ECO.si === 0 && ECO.f > .25 || ECO.si === 1) && G.st === 'broute' && vjJour(M0.p) && !G.R && this.an !== ECO.year) { this.an = ECO.year; G.st = 'cercle'; G.t = 22; G.th = null; G.a0 = rnd(0, TAU); G.cc = (M[1] || M0).p.clone(); G.nais = 1; G.cd = 60; return; }
  /* la plus vieille s'arrête, au début de l'hiver, quand la relève est là */
  if (G.fin > 0) { G.t = Math.max(G.t, 14); M0.moving = 0; M0.but = M0.p.clone(); if ((G.fin -= dt) <= 0) { G.fin = 0; burst(0, M0.p, ['#e0a03a', '#c8642a', '#9ac05a', '#ffd98a'], 18, .8, 1.5, 2.6, .055, -.15); Z2.carcass.push({ p: M0.p.clone(), t: 165, who: 'eleph', h: M0.head.clone(), z: 1.35 }); M.shift(); M.forEach((e, i) => { e.i = i; e.but = null; }); G.gen++; for (const b of SV.E) if (!M.includes(b.ho)) { b.ho = pick(M.filter(e => !e.petit)); if (b.st === 'dos') svSaute(b, .1); } this.noter('matriarche', M[0].p, '🐘 La matriarche s’est couchée. Une autre prend la tête'); G.st = 'broute'; G.t = 24; } return; }
  if (M.length > SVC.el && (ECO.si === 3 && ECO.f > .1) && !G.R && G.st === 'broute' && vjJour(M0.p) && M.filter(e => !e.petit).length > 2) G.fin = 9;
  /* dans leurs crottes, des graines voyagent */
  if (['marche', 'broute'].includes(G.st) && (this.st0 -= dt) <= 0) { this.st0 = rnd(24, 45); const e = pick(M), q = randAround(e.p, .05, vgFree, 8); if (q && this.sem.length < 10) this.sem.push({ p: q, t: 0 }); }
  if (ECO.si === 0 && ECO.f > .1) for (const s of this.sem) if (Math.random() < dt * .04) { s.x = 1; if (trees.length < Math.min(MAXT, VIE.foret + 26) && vgFree(s.p)) { addRes(trees, MAXT, s.p, .1); const t = trees[trees.length - 1]; t.sap = true; t.age = 0; t.elef = 1; this.noter('semis', s.p); } } if (this.sem.some(s => s.x)) this.sem = this.sem.filter(s => !s.x); }

  tenu(F) { return this.on && (F.N || F.P && F.P.length); }

  flamants(F, dt) { if (!this.on) return false; if (F.st === 'migre') { vjVol(F, dt); return true; } const si = ECO.si, f = ECO.f, w = si === 3 || si === 2 && f > .5 ? 'hiv' : si === 0 && f < .03 ? F.ici : 'ete';
  if (w !== F.ici && !this.tenu(F) && F.st === 'filtre' && vjJour(F.c) && !(F.nr > this.c)) { if (w === 'hiv' && !F.hiv) F.hiv = vjLoin(F.ete); const to = w === 'hiv' ? F.hiv : F.ete; if (to && !iced(to)) { vjPart(F, to, w); return true; } F.nr = this.c + 40; }
  if (!F.N && !F.P.length && si === 0 && f > .06 && f < .95 && F.ici === 'ete' && F.an !== ECO.year && F.st === 'filtre' && (F.da === ECO.year || f > .3) && vjJour(F.c)) { F.an = ECO.year; let c = null, bs = -9; for (let i = 0; i < 120; i++) { const q = randAround(F.c, .12, q => okLag(q) && H(q) > -.0125 && H(q) < -.0005, 4); if (!q) continue; let n = 0; for (let k = 0; k < 8; k++) { const h = H(offsetDir(q, .04, k * TAU / 8, _va)); if (h > -.014 && h < .004) n++; } n -= angB(q, F.c) * 8; if (n > bs) { bs = n; c = q; } }
    if (c) { const N = [], nd = VJC.nid; for (let i = 0; i < 90 && N.length < nd; i++) { const q = randAround(c, .1, q => okLag(q) && H(q) > -.0135, 3); if (q && N.every(n => angB(n.p, q) > .042)) N.push({ p: q, h: randTangent(q), k: .02, t: 0, a: null, b: null, tr: rnd(20, 34), po: null }); } if (N.length > 1) { F.N = N; N.forEach((n, i) => { n.a = F.M[i * 2]; n.b = F.M[i * 2 + 1]; n.a.nid = n; }); F.nc = c; this.noter('nidf', c); } } }
  if (F.N) vjNids(F, dt); if (F.P.length) vjPous(F, dt); if (F.st === 'parade') F.da = ECO.year; else if (si === 0 && f > .02 && f < .3 && F.da !== ECO.year && F.st === 'filtre' && !this.tenu(F)) F.t = Math.min(F.t, 1.5); /* au printemps on danse, puis on bâtit */ if (this.tenu(F) && F.st === 'filtre' && F.t <= 1) F.t = 30; vjTri(F); return false; }

  cap(w, dt) { if (!this.on || w.mere) return 1; const si = ECO.si, f = ECO.f, wa = si === 3 || si === 2 && f > .35 ? 'chaud' : si === 1 || si === 0 && f > .35 ? 'froid' : null; if (wa && w.ou !== wa && !(w.nr > this.c)) { if (w.id && CZ.whales[0].mg) { w.mg = CZ.whales[0].mg.map(p => p.clone()); w.vers = wa; w.ou = wa; } else { const sg = CZ.whales[0].p.y < 0 ? -1 : 1; const q = find2(q => H(q) < -.045 && (wa === 'chaud' ? Math.abs(q.y) < .32 : q.y * sg > .5 && q.y * sg < .8) && !iced(q), 1200), P = q && angB(q, w.p) > .25 && ocRoute(w, q, -.036); if (P) { w.mg = []; for (let i = 2; i < P.length; i += 3) w.mg.push(ocV(P[i], new V3())); w.mg.push(q); w.vers = wa; if (!w.id) this.noter(wa === 'chaud' ? 'baleinesud' : 'baleinenord', w.p, wa === 'chaud' ? '🧭 Les baleines descendent vers les mers chaudes' : '🧭 Les baleines remontent vers les mers froides'); vxDit('whale', w.p, '', 1); w.ou = wa; } else { w.nr = this.c + 45; if (q && angB(q, w.p) <= .25) w.ou = wa; } } }
  if (w.mg) { while (w.mg.length && angB(w.p, w.mg[0]) < .07) w.mg.shift(); if (!w.mg.length || (w.mt = (w.mt || 0) + dt) > 260) { w.mg = null; w.mt = 0; return 1; } _va.copy(w.mg[0]).addScaledVector(w.p, -w.p.dot(w.mg[0])).normalize(); _vb.crossVectors(w.p, w.h); czTurn(w, clamp(Math.atan2(_va.dot(_vb), _va.dot(w.h)), -1, 1) * Math.min(1, dt * .7)); return 1.75; } return 1; }

  vivreMontagne(dt) { const si = ECO.si, f = ECO.f; let N = this.m; if (!N) { if (si !== 2 || f < .12 || f > .6 || this.mr > this.c) return; const a = find2(q => okFl(q) && q.dot(sunDir) > .35 && Math.abs(q.y) < .75, 300), t = a && vjBois(a); if (!t) { this.mr = this.c + 25; return; } N = this.m = { st: 'va', a, tr: t, p: a.clone(), L: angB(a, t.p), t: 0, B: [] }; for (let i = 0; i < VJC.mon; i++) N.B.push({ p: randAround(a, .09, okFl, 6) || a.clone(), h: randTangent(a), y: 0, u: 0, dl: 26 * (i / VJC.mon) + rnd(0, 3), ph: rnd(0, 9), ox: rnd(-1, 1), oy: rnd(-1, 1), v: rnd(.92, 1.08), k: 0, dx: rnd(0, TAU), dz: rnd(-.5, .85) }); this.noter('monpart', a, '🧭 Les monarques se rassemblent'); }
  if (N.tr.dead || N.tr.amt < 1) { const t = nearestIn(trees, N.tr.p, .3, t => !t.dead && t.amt >= 1.2); if (t) N.tr = t; else { this.m = null; return; } }
  N.t += dt; const re = N.st === 'retour', A = re ? N.tr.p : N.a, Z = re ? N.a : N.tr.p; _va.crossVectors(A, Z).normalize(); let arr = 0, mu = 0, nb = 0; const cime = alCime(N.tr), sol = czGr(N.tr.p), jour = N.p.dot(sunDir) > -.02, chaud = N.tr.p.dot(sunDir) > .45;
  for (const b of N.B) { if (N.st === 'grappe') { /* en grappe, ailes closes ; un rayon de soleil, et l'arbre s'ouvre */ b.k = Math.max(0, b.k - dt * .25); if (chaud && Math.random() < dt * .004) b.k = 1; const rr = (.036 * (cime - sol) + .003) * Math.sqrt(1 - b.dz * b.dz) * (1 + .7 * b.k), a = b.dx + b.k * 2.5 * Math.sin(N.t * .9 + b.ph); offsetDir(N.tr.p, rr + .001, a, b.p); b.y = lerp(sol, cime, .62 + .34 * b.dz) + .3 * b.k; z2Head(b, offsetDir(N.tr.p, rr + .05, a, _vb), 1); continue; }
    if (N.t < b.dl) continue; if (jour) b.u = Math.min(1, b.u + dt * .019 * b.v / N.L); const u = b.u, fl = Math.min(1, u * 9, (1 - u) * 9 + .02); _vb.copy(A).applyAxisAngle(_va, u * N.L); _vc.crossVectors(_vb, _va).normalize(); const tt = N.t * .7 + b.ph; _vb.addScaledVector(_va, (b.ox * .055 + .012 * Math.sin(tt * 1.7)) * (.25 + fl)).addScaledVector(_vc, b.oy * .03 + .01 * Math.sin(tt)).normalize(); _vd.copy(_vb).sub(b.p); _vd.addScaledVector(b.p, -b.p.dot(_vd)); const d = _vd.length(); if (d > 1e-6) { b.h.lerp(_vd.multiplyScalar(1 / d), Math.min(1, dt * 2.5)).addScaledVector(b.p, -b.p.dot(b.h)).normalize(); b.p.lerp(_vb, Math.min(1, dt * 1.6)).normalize(); }
    const ye = jour ? czGr(b.p) + .12 + (.5 + .22 * Math.sin(tt * 1.3) + .3 * b.oy) * fl : czGr(b.p) + .05; b.y += (ye - b.y) * Math.min(1, dt * 1.4); if (!b.y || b.y < R - .1) b.y = ye; if (u >= 1) arr++; if (u > 0 && u < 1) { mu += u; nb++; } }
  if (N.st === 'grappe') { N.p.copy(N.tr.p); if (chaud && !N.vu) { N.vu = 1; this.noter('mongrappe', N.p); } if (si === 0 && f > .3 && chaud || si === 1) { N.st = 'retour'; N.t = 0; for (const b of N.B) { b.u = 0; b.k = 0; } this.noter('monretour', N.p, '🧭 Les monarques reprennent la route'); } return; }
  if (nb) N.p.copy(A).applyAxisAngle(_va, mu / nb * N.L); if (nb > N.B.length * .5 && !N.mi) { N.mi = 1; this.noter('monvol', N.p); } if (arr >= N.B.length * .97 || N.t > 420) { if (re) { this.m = null; this.noter('monfin', N.a); } else { N.st = 'grappe'; N.t = 0; N.vu = 0; N.mi = 0; } } }

  pousser() { return this.on ? [2.4, 3.2, 6, 11][ECO.si] : 3; }

  fous() { const B = SV.B; if (!B || B.st !== 'croise' || B.ex > this.c || isNight(B.p)) return; const pl = S => S.F.length / BANC.n, L = Z9.S.filter(S => angB(S.p, B.p) < 1.1); if (!L.length || L.some(S => pl(S) > .78)) return; const S = Z9.S.slice().sort((a, b) => pl(b) - pl(a))[0]; if (!S || pl(S) < .85) return; B.ex = this.c + 150; B.tg = S.p.clone(); B.t = 80; B.cd = 45; this.noter('mermaigre', B.p); }

  guetter(dt) { const D = SV.D, C = ZS.C, Q = SV.Q; if (!D || !C || (this.gu -= dt) > 0) return; this.gu = .6; if (D.st !== 'perche' || D.vise || isNight(D.p) || C.al > 0 || this.gc > this.c || !C.S.some(zsOut)) return; if (Q && Q.st === 'glisse' && Q.p.dot(C.f) > Math.cos(.15)) { this.gc = this.c + 80; svCri(D, Q.p); D.cf = Math.min(1, D.cf + .3); SV.st.vrai++; CZ.evenement('drongovrai', D.p); z2See('drongovrai', D.p); return; }
  const E = Z2.eagle, th = z2Near([...Z2.foxes.filter(f => f.st !== 'sleep'), ...svPred()], C.f, .24) || (E && ['soar', 'dive', 'climb'].includes(E.st) && E.p.dot(C.f) > Math.cos(.3) ? E : null); if (th) { this.gc = this.c + 110; ZS.alarme(C, { p: th.p, k: th === E ? 'e' : 'f' }); C.calm = 24; } }

  /* ceux qui volent en V savent où est le sud */
  vitesse(f, dt) { if (!this.on || !czVee(f) || ECO.si & 1) return; const s = ECO.si === 2 ? -1 : 1; if (f.p.y * s > .62) return; _va.set(0, s, 0).addScaledVector(f.p, -f.p.y * s).normalize(); f.h.lerp(_va, Math.min(1, dt * .12)).addScaledVector(f.p, -f.p.dot(f.h)).normalize(); }

  toucher(p) { const F = SV.F; if (!this.on || !F || !F.P) return; for (const q of F.P) if (!q.n && q.p.dot(p) > Math.cos(.05)) { q.peur = 1.6; q.pf = p.clone(); } }

  estEnRoute() { const L = [], F = SV.F, G = SV.G, N = this.m, w = CZ.whales.find(w => w.mg); if (!this.on) return L; if (F && F.st === 'migre') L.push({ k: 'flamant', p: F.M[0].p, o: F.M[0], t: 'Les flamants migrent', d: 15.5 }); if (N && N.st !== 'grappe') L.push({ k: 'monarque', p: N.p, o: N, t: 'Les monarques en voyage', d: 14.2 }); if (G && G.R) L.push({ k: 'eleph', p: G.M[0].p, o: G.M[0], t: 'La longue marche', d: 14.4 }); if (w) L.push({ k: 'whale', p: w.p, o: w, t: 'La baleine en voyage', d: 16 }); return L; }

  suivre() { const L = this.estEnRoute(); if (L.length) { this.ch = ((this.ch ?? -1) + 1) % L.length; const e = L[this.ch]; czFollow(e); CF7.zd = e.d; return; } CZ.noteQ.unshift(['Au printemps, on niche. Les départs viendront à l’automne', 'C’est l’été, tout le monde est là. Les départs viendront à l’automne', 'Pas encore de départ. Bientôt', 'Chacun a gagné ses quartiers d’hiver. Le retour, au printemps'][ECO.si]); }

  signaler(L) { if (!this.on || MT.play) return; const F = SV.F, N = this.m, G = SV.G; for (const e of this.estEnRoute()) L.push({ k: e.k, p: e.p, d: e.d, w: 15 }); if (F && F.N && F.nc) L.push({ k: 'flamant', p: F.nc, d: 13.2, w: 12 }); if (F && F.P && F.P.some(p => !p.n) && F.cr) L.push({ k: 'flamant', p: F.cr, d: 13, w: 11 }); if (N && N.st === 'grappe' && vjJour(N.p)) L.push({ k: 'monarque', p: N.p, d: 13.2, w: 9 }); if (G && (G.nais || G.fin > 0)) L.push({ k: 'eleph', p: G.M[0].p, d: 13.8, w: 30 }); const v = CZ.whales.find(w => w.mere); if (v && v.st === 'surface') L.push({ k: 'whale', p: v.p, d: 15, w: 12 }); if (OC.K && OC.K.st === 'ecole') L.push({ k: 'orque', p: OC.K.p, d: 14.2, w: 11 }); }

  noterForet(F, m) { return !this.on ? '' : F.st === 'migre' ? 'En V, chacun dans l’air du précédent' : m.nid ? (m.att ? 'Il attend son tour de couver' : m.nid.k < 1 ? 'Il bâtit un nid de boue, becquée par becquée' : m.nid.po ? 'Son petit boit un lait rouge, versé du bec' : 'Il couve. L’autre prendra la relève') : ''; }

  noterEvenement(G, e) { return !this.on ? '' : G.fin > 0 && !e.i ? 'La plus vieille s’arrête. Les autres attendent' : G.nais && e.petit ? 'Un éléphanteau vient de naître' : e.petit && e.boit ? (e.app < .6 ? 'Le petit ne sait pas encore se servir de sa trompe' : 'Ça y est : le petit boit avec sa trompe') : G.R && !e.i ? (G.vers === 'hiv' ? 'La matriarche mène les siens vers l’herbe et l’eau' : 'La matriarche rentre par les puits qu’elle connaît') : ''; }

  raconter(L) { if (!this.on || MT.play) return; const F = SV.F, N = this.m; if (F && F.P) for (const p of F.P) L.push({ k: 'flamant', p: p.p, o: p, t: p.n ? 'Un petit flamant, gris et duveteux' : isNight(p.p) ? 'La crèche dort, les petits serrés' : 'La crèche : des petits gris, deux grands qui gardent' }); if (F && F.N) for (const n of F.N) if (n.k > .3 && !n.a?.cv) L.push({ k: '', p: n.p, t: n.fini ? 'Un nid de boue, vide. La pluie le rendra à la lagune' : n.oeuf ? 'Un seul œuf, sur une tour de boue' : 'Une tour de boue pour garder l’œuf au sec' });
  if (N) { L.push({ k: 'monarque', p: N.p, o: N, t: N.st === 'grappe' ? 'Un arbre couvert de monarques. Ils attendent le printemps' : N.st === 'retour' ? 'Les monarques remontent. Leurs petits finiront la route' : 'Les monarques voyagent, un pays après l’autre' }); if (N.st !== 'grappe') { let b = null, bd = .97; for (const x of N.B) { const d = x.p.dot(CZ.vc); if (d > bd) { bd = d; b = x; } } if (b) L.push({ k: 'monarque', p: b.p, o: b, t: 'Un monarque. Il n’a jamais fait ce voyage' }); } } for (const t of trees) if (t.elef && t.sap && t.p.dot(CZ.vc) > .97) L.push({ k: '', p: t.p, t: 'Un arbre semé par un éléphant' }); }

  contexte(C, vc) { if (!this.on) return; C.monarque = !!this.m && (this.m.p.dot(vc) > Math.cos(.24) || this.m.B.some((b, i) => i % 6 === 0 && b.p.dot(vc) > Math.cos(.15))); }
}
var VJ = new Naissances();
const VJC = MOBILE ? { nid: 3, mon: 34 } : { nid: 5, mon: 70 };
const _va = new V3(), _vb = new V3(), _vc = new V3(), _vd = new V3();
const vjNid = z3IM(merge([[cyl(.062, .115, .32, 10), '#8a6d4c', M(0, -.06, 0)], [cyl(.066, .062, .02, 10), '#6f5539', M(0, .106, 0)], [cyl(.05, .05, .006, 10), '#5a432c', M(0, .117, 0)]]), 6, .006), vjOeuf = mkIM(merge([[sph(.026, 8, 7), '#fbf6ea', M(0, .137, 0, .85, .8, 1.15)]]), 6);
const vjPou = z3IM(merge([[sph(.04, 9, 7), '#b9b4b0', M(0, .075, 0, .9, .95, 1.15)], [cyl(.012, .014, .05, 5), '#c4bfba', M(0, .118, .03, 1, 1, 1, .35)], [sph(.021, 8, 6), '#cfcac5', M(0, .148, .042)], [cone(.008, .03, 5), '#55494a', M(0, .143, .07, 1, 1, 1, Math.PI / 2)], [cyl(.005, .005, .06, 4), '#8d7f80', M(.014, .025, 0)], [cyl(.005, .005, .06, 4), '#8d7f80', M(-.014, .025, 0)], ...[1, -1].map(k => [sph(.0042, 5, 4), '#1a1a1a', M(k * .016, .153, .054)])]), 8, .005);
const vjAil = k => { const d = (r, sx, sz, c, x, z, h, a = 0) => [cyl(r, r, h, 9), c, M(k * x, 0, z, sx, 1, sz, 0, k * a)]; return mkIM(merge([d(.036, 1.2, .72, '#1d1512', .04, .014, .003, .35), d(.029, 1.2, .68, '#ea741c', .038, .013, .0045, .35), d(.028, 1, .95, '#1d1512', .026, -.024, .003), d(.0225, 1, .95, '#f39a38', .025, -.023, .0045), ...[[.071, .036], [.077, .024], [.049, -.034]].map(q => [sph(.0032, 5, 4), '#fff6e6', M(k * q[0], .001, q[1])]), [sph(.007, 6, 5), '#1d1512', M(0, .002, 0, .7, .7, 4.2)]]), VJC.mon); };
const vjML = [vjAil(1), vjAil(-1)], vjAll = [vjNid, vjOeuf, vjPou, ...vjML];
 
const vjJour = p => p.dot(sunDir) > .08;
 
function vjStart() { VJ.recommencer(); if (!SV.on) return; VJ.on = 1; const F = SV.F, G = SV.G; if (F) Object.assign(F, { ete: F.c.clone(), ici: 'ete', P: [], N: null, an: 0 }); if (G) { Object.assign(G, { ici: 'ete', mem: [], gen: 0 }); G.cE = G.c; if (G.S) G.S.app = 0; /* une planète sur deux : la naissance est pour ce printemps */ if (G.S && Math.random() < .5) { G.S.petit = false; G.S.sc = .98; G.S = null; } } }

/* un chemin à pied sec, de proche en proche sur le maillage */
function vjChemin(a, b) { mtGraph(); const pa = new Int32Array(NU).fill(-1), Q = new Int32Array(NU), s = ocNo(a), z = ocNo(b); let h = 0, n = 0; pa[z] = z; Q[n++] = z; while (h < n) { const u = Q[h++]; if (u === s) break; for (let k = 0; k < 6; k++) { const j = mtNb[u * 6 + k]; if (j < 0 || pa[j] >= 0) continue; if (j !== s && !okEl(ocV(j, _vd))) continue; pa[j] = u; Q[n++] = j; } } if (pa[s] < 0) return null;
  const P = []; let l = a.clone(), t = 0; for (let u = pa[s], g = 0; g < 4000; g++) { const v = ocV(u, new V3()); if (angB(l, v) > .12 || u === z) { P.push(v); l = v; } if (u === z) break; u = pa[u]; } return P; }

/* ---------- les éléphants ---------- */
 
 
 

/* ---------- les flamants ---------- */
 
function vjLoin(c) { let b = null, bs = -9; for (let i = 0; i < 6; i++) { const q = svLagune(null); if (!q) continue; const d = angB(q, c), s = Math.min(d, 1.8) - Math.abs(q.y) * .6; if (d > .5 && s > bs) { bs = s; b = q; } } return b; }
/* le grand vol : chacun décolle à son tour, trouve sa place dans le V, et la rend à l'arrivée */
function vjPart(F, to, w) { F.st = 'migre'; F.t = 0; F.u = 0; F.a = F.c.clone(); F.b = to.clone(); F.L = angB(F.a, F.b); F.vers = w; const o = pick(F.M).p; F.M.forEach((m, i) => { m.f = m.p.clone(); m.dl = angB(m.p, o) * 16 + rnd(0, .5); m.st = 'vole'; m.k9 = 0; m.y0 = m.y; m.dest = randAround(F.b, .1, okLag, 40) || F.b.clone(); m.y1 = svEau(m.dest); m.sol = 1; m.kf = 0; }); czSfx('flamant', F.c); VJ.noter(w === 'hiv' ? 'flampart' : 'flamretour', F.c, w === 'hiv' ? '🧭 Les flamants partent vers des eaux plus douces' : '🧭 Les flamants rentrent à la lagune'); }
function vjVol(F, dt) { F.t += 2 * dt; /* svFlam décompte */ const M = F.M, L = F.L, dec = Math.max(0, F.t - 2.5); F.u = Math.min(1, F.u + dt * .034 / L * Math.min(1, dec / 6)); _va.crossVectors(F.a, F.b).normalize(); const pos = (u, o) => o.copy(F.a).applyAxisAngle(_va, clamp(u, -.2, 1.2) * L); let fini = 0; const nc = Math.ceil(M.length / 11);
  M.forEach((m, i) => { if (F.t < m.dl) return; if (m.sol) { m.sol = 0; if (i % 4 === 0) czSfx('flap', m.p); } m.k9 = Math.min(1, m.k9 + dt / 6); const j = i % 11, c = Math.floor(i / 11), r = Math.ceil(j / 2), g = j % 2 ? 1 : -1, bk = (r * .028 + c * .2) / L; pos(F.u * (1 + (nc - 1) * .2 / L) - bk, _vb); _vc.crossVectors(_vb, _va).normalize(); _vb.addScaledVector(_va, g * r * .034 + .004 * Math.sin(F.t * .9 + i)).normalize();
    const reste = (1 - F.u) * L; if (reste < .16 + c * .02) m.kf = Math.min(1, m.kf + dt / 7); const k = ss3(m.k9), q = ss3(m.kf); _vd.copy(m.f).lerp(_vb, k).lerp(m.dest, q).normalize(); _oa.copy(_vd).sub(m.p); _oa.addScaledVector(m.p, -m.p.dot(_oa)); if (_oa.lengthSq() > 1e-12) m.h.lerp(_oa.normalize(), Math.min(1, dt * 4)).addScaledVector(m.p, -m.p.dot(m.h)).normalize(); m.p.copy(_vd);
    const cr = Math.max(R + 1.15, czGr(m.p) + .55) + .05 * Math.sin(F.t * .8 + i), y = lerp(lerp(m.y0, cr, k), m.y1, q); m.y = Math.max(m.y + (y - m.y) * Math.min(1, dt * 3), czGr(m.p) + .03); if (m.kf >= 1 && F.u >= 1) fini++; });
  if (F.u > .5 && !F.vv) { F.vv = 1; VJ.noter('envolee', M[0].p); } if (Math.random() < dt * .25) czSfx('flamant', M[0].p); F.c.copy(M[0].p);
  if (fini === M.length || F.t > L / .034 + 60) { F.c.copy(F.b); F.vv = 0; F.ici = F.vers; F.st = 'filtre'; F.t = rnd(25, 40); F.n = 0; for (const m of M) { m.st = 'eau'; m.p.copy(m.dest); m.y = m.y1; m.tg = null; m.t = rnd(2, 9); m.dl = null; } /* tous n'arrivent pas */ vjTri(F, 1); } }
function vjTri(F, fo) { if (F.M.length > SVC.fl && (fo || F.c.dot(CZ.vc) < .8)) { F.M.splice(0, F.M.length - SVC.fl); F.M.forEach((m, i) => { m.i = i; }); } }
 
function vjNids(F, dt) { const ecl = ECO.si === 1 || ECO.si === 0 && ECO.f > .7; for (const n of F.N) { n.t += dt; if (n.fini) { n.k -= dt * .006; continue; } const s = n.a; if (!s) continue;
    if (n.k < 1) { if (s.la) n.k = Math.min(1, n.k + dt / 24); } else if (!n.oeuf && !n.po) { n.oeuf = 1; VJ.noter('oeuf', n.p); }
    /* la relève : l'autre parent vient, attend, prend la place */
    if (n.oeuf && !isNight(n.p) && (n.tr -= dt) <= 0 && !n.b.nid) { n.b.nid = n; n.b.att = 1; n.b.la = 0; } if (n.b.nid && n.b.la) { const x = n.a; n.a = n.b; n.b = x; n.a.att = 0; n.a.la = 0; x.nid = null; x.cv = 0; x.tg = null; x.t = 0; n.tr = rnd(30, 50); VJ.noter('releveflam', n.p); }
    if (n.oeuf && ecl && Math.random() < dt * .07 && F.P.length < 8) { n.oeuf = 0; n.po = { p: n.p.clone(), h: randTangent(n.p), n, t: 0, g: 0, ph: rnd(0, 9), i: F.P.length }; F.P.push(n.po); VJ.noter('eclosion', n.p); czSfx('pepie', n.p); }
    if (n.po && n.po.n === n) { if ((n.po.t += dt) > 34 && !isNight(n.p)) { n.po.n = null; n.fini = 1; for (const x of [n.a, n.b]) { x.nid = null; x.cv = 0; x.tg = null; x.t = 0; x.att = 0; } } else if (n.po.t > 9 && !n.lait) { n.lait = 1; VJ.noter('lait', n.p); } } }
  if (F.st === 'filtre') for (const m of F.M) if (!m.nid && m.tg && F.N.some(n => !n.fini && n.p.dot(m.tg) > Math.cos(.034))) m.tg = null;
  if (F.N.every(n => n.fini) && !F.cre) { F.cre = 1; VJ.noter('creche', F.nc); } if (F.N.every(n => n.k <= 0)) { F.N = null; F.cre = 0; } }
/* celui qui bâtit, couve ou attend son tour */
function vjCouve(m, dt) { const n = m.nid; m.y = svEau(m.p); m.moving = 0; const r = n.k < 1 ? .013 : m.att ? .02 : n.po && n.po.t > 7 && !isNight(n.p) ? .021 : 0; if (r) { _va.crossVectors(n.p, n.h); _vb.copy(n.p).addScaledVector(_va, r).normalize(); if (!okLag(_vb)) _vb.copy(n.p).addScaledVector(_va, -r).normalize(); } else _vb.copy(n.p); const d = angB(m.p, _vb); if (d > .002) { const v = Math.min(d, .0085 * dt); m.p.addScaledVector(_vc.copy(_vb).sub(m.p).normalize(), v).normalize(); z2Head(m, _vb, Math.min(1, dt * 4)); m.moving = d > .003 ? 1 : 0; m.cv = !r && d < .006 ? 1 : 0; m.la = d < .004 ? 1 : 0; } else { m.la = 1; m.cv = r ? 0 : 1; if (r) z2Head(m, n.p, Math.min(1, dt * 3)); } }
/* la crèche : des petits qui se serrent, deux grands qui gardent (cohésion, écart, alignement sur les gardiennes) */
function vjPous(F, dt) { const P = F.P, L = P.filter(p => !p.n), nuit = isNight(F.c), M = F.M; for (const p of P) p.g = Math.min(1, p.g + dt / 230); if (!L.length) return; if (!F.cr) F.cr = F.nc.clone(); if (!nuit && (!F.crt || (F.crw = (F.crw || 0) - dt) <= 0)) { F.crw = rnd(12, 24); F.crt = randAround(F.c, .085, okLag, 20) || F.c.clone(); } if (F.crt && !nuit) { const d = angB(F.cr, F.crt); if (d > .003) { _va.copy(F.crt).sub(F.cr).normalize(); _vb.copy(F.cr).addScaledVector(_va, .0045 * dt).normalize(); if (okLag(_vb)) F.cr.copy(_vb); else F.crt = null; } }
  const g = M.filter(m => !m.nid).slice(-2); g.forEach((m, i) => { if (F.st === 'filtre' && angB(m.p, F.cr) > .035) { m.tg = offsetDir(F.cr, .026, i * Math.PI + 1, new V3()); m.t = 5; } });
  if (F.st === 'filtre') for (const m of M) if (!m.nid && !g.includes(m) && m.tg && m.tg.dot(F.cr) > Math.cos(.05)) m.tg = null; /* on leur laisse de la place */
  for (const p of L) { p.moving = 0; _va.set(0, 0, 0); let n = 0; for (const o of L) { if (o === p) continue; const d = p.p.distanceTo(o.p); if (d < .017 && d > 1e-6) _va.addScaledVector(_vb.copy(p.p).sub(o.p), (.017 - d) / d * 60); } const d = angB(p.p, F.cr); if (d > (nuit ? .012 : .022)) _va.addScaledVector(_vb.copy(F.cr).sub(p.p).normalize(), .9 + d * 6); else if (!nuit) { p.a = (p.a ?? rnd(0, TAU)) + rnd(-2, 2) * dt; _va.addScaledVector(offsetDir(p.p, .01, p.a, _vb).sub(p.p).normalize(), .35); } if (p.peur > 0) { p.peur -= dt; _va.addScaledVector(_vb.copy(p.p).sub(p.pf).normalize(), 3); }
    const l = _va.length(); if (l > .15) { const v = Math.min(l, 1.2) * .0085 * (p.peur > 0 ? 3 : 1) * dt; _vb.copy(p.p).addScaledVector(_va.multiplyScalar(1 / l), v).normalize(); if (okLag(_vb)) { z2Head(p, _vc.copy(p.p).addScaledVector(_va, .1), Math.min(1, dt * 5)); p.p.copy(_vb); p.moving = 1; } } }
  /* à l'automne, ils volent : les voilà flamants, encore gris */
  if (P.every(p => p.g > .85) && ECO.si >= 2 && !nuit && F.st === 'filtre' && !F.N) { for (const p of P) M.push(svOis(p.p, 0, { i: M.length, st: 'eau', k: .05, s: .82, th: rnd(0, TAU), om: rnd(.9, 1.12) * 2.1, nk: 0, w: 0, tg: null, t: rnd(1, 6) }, Flamant)); VJ.noter('envoljeune', F.cr); F.P = []; F.cr = F.crt = null; } }

/* ---------- les baleines : l'hiver au chaud pour naître, l'été au froid pour manger ---------- */
 
function vjVeau(w, dt) { const m = w.mere; w.sc = Math.min(.86, w.sc + dt * .00055); if (!CZ.whales.includes(m) || w.sc >= .84 && w.p.dot(CZ.vc) < .6) { w.fini = 1; return; } w.t += dt; _va.crossVectors(m.p, m.h); const cot = Math.floor(w.t / 26) % 2 ? 1 : -1; w.cx = (w.cx || 0) + (cot - (w.cx || 0)) * Math.min(1, dt * .35); _vb.copy(m.p).addScaledVector(_va, .062 * w.cx).addScaledVector(m.h, -.018 - .03 * (1 - Math.abs(w.cx))).normalize(); if (H(_vb) > -.02) _vb.copy(m.p).addScaledVector(m.h, -.075).normalize(); const d = angB(w.p, _vb); if (d > .4) w.p.copy(_vb); else if (d > 1e-5) { w.p.addScaledVector(_vc.copy(_vb).sub(w.p).normalize(), Math.min(d, (.012 + d * .8) * dt)).normalize(); } w.h.lerp(m.h, Math.min(1, dt * 1.2)).addScaledVector(w.p, -w.p.dot(w.h)).normalize();
  const haut = m.st === 'surface' || m.st === 'rise' || m.fi; const p2 = w.r; w.st = m.st === 'surface' ? 'surface' : 'swim'; w.r += ((haut ? R - .03 : m.st === 'saut' ? R - .3 : Math.max(m.r + .22, R - .5)) - w.r) * Math.min(1, dt * .8); w.pitch += (clamp((p2 - w.r) / Math.max(dt, .01) * .8, -.4, .4) - w.pitch) * Math.min(1, dt * 1.5); if (w.st === 'surface' && (w.so = (w.so || 1.5) - dt) <= 0) { w.so = 3.2; burst(0, _vb.copy(w.p).addScaledVector(w.h, .03).normalize(), ['#ffffff', '#dff4ff'], 7, .14, 1.4, 1, .045, 1.1); } }
function vjBaleines() { for (const w of CZ.whales) if (!w.mere && w.id === 0 && ECO.si === 3 && ECO.f > .3 && w.ou === 'chaud' && !w.mg && !w.fi && w.st === 'swim' && w.an !== ECO.year && CZ.whales.length < 3) { w.an = ECO.year; CZ.whales.push(new Baleine({ p: w.p.clone(), h: w.h.clone(), st: 'swim', t: 0, r: R - .5, pitch: 0, roll: 0, id: 2, mere: w, sc: .36 })); VJ.noter('veau', w.p, '🐋 Un baleineau est né'); } if (CZ.whales.some(w => w.fini)) { const w = CZ.whales.find(w => w.fini); CZ.whales = CZ.whales.filter(w => !w.fini); VJ.noter('aularge', w.p); } }

/* ---------- les monarques : aucun ne fait tout le voyage, et tous connaissent la route ---------- */
const vjBois = c => { let b = null, bs = -9; for (const t of trees) { if (t.dead || t.amt < 1.8 || t.fire > 0 || z7Big(t)) continue; const d = angB(t.p, c); if (d < .55 || d > 1.6) continue; const n = trees.filter(o => o !== t && !o.dead && o.p.dot(t.p) > Math.cos(.12)).length, s = Math.min(n, 6) - 2 * trees.filter(o => o !== t && !o.dead && o.p.dot(t.p) > Math.cos(.05)).length + Math.random() * 2 - Math.abs(t.p.y) * 3; if (s > bs) { bs = s; b = t; } } return b; };
 

/* ---------- le petit de l'orque s'entraîne ---------- */
function vjEcole(K, m, dt) { m.b = -9; m.et = (m.et ?? 3) - dt; const a = K.app || 0; if (m.et <= 0 && !(m.ch > 0)) { m.ch = 1.7; m.et = 5.4; } if (m.ch > 0) { m.ch -= dt; _va.copy(m.p).addScaledVector(m.h, .1).normalize(); ocGo(m, _va, .03 + .02 * a, 1, dt, -.012); ocProf(m, R - .08, dt, 2.4, .1); if (Math.random() < dt * 12) spawnPart(2, _vb.copy(m.p).multiplyScalar(R + .012).clone(), m.p, 0, 0, .7, .08 + .12 * a, '#fff'); if (m.ch <= 0) { K.app = Math.min(1, a + .07); K.ne++; const ok = K.app > .6; burst(0, m.p, ['#ffffff', '#dff4ff'], ok ? 22 : 7, ok ? .7 : .3, ok ? 2 : 1.1, .9, .06, 3); czSfx(ok ? 'splash' : 'plip', m.p); if (K.ne === 2) VJ.noter(ok ? 'ecole2' : 'ecole', m.p); } } else { const t = m.et * .5; offsetTo(K.p, K.h, t, .062, _vb); ocGo(m, _vb, .02, 2, dt, -.02); ocProf(m, R - .16, dt, 1.4, .12); } }

/* ---------- la mer se vide, la mer se remplit ---------- */
 
 

/* ---------- le drongo, quand le danger est vrai ---------- */
 

function vjSim(dt) { if (!VJ.on || MT.play) return; VJ.c += dt; VJ.vivreElephants(dt); vjBaleines(); VJ.vivreMontagne(dt); VJ.fous(); VJ.guetter(dt); const K = OC.K; if (K && K.M[3]) K.M[3].z = Math.min(.74, .5 + VJ.c / 4200); }
 
 

/* ---------- le dessin ---------- */
function vjFrame(rdt, now) { for (const m of vjAll) m.count = 0; if (!VJ.on || MT.play) return; const vc = CZ.vc, cv = Math.cos(.85), see = p => p.dot(vc) > cv, F = SV.F;
  if (F && F.N) for (const n of F.N) if (see(n.p) && n.k > .02) { czBasis(n.p, n.h, R - .04 - .13 * (1 - Math.min(1, n.k)), 1.25); svPose(vjNid, _zM); if (n.oeuf && !(n.a && n.a.cv)) svPose(vjOeuf, _zM); }
  if (F && F.P) for (const p of F.P) { if (!see(p.p)) { p.vp = null; continue; } if (!p.vp) p.vp = p.p.clone(); else gsVp(p.vp, p.p, Math.min(1, rdt * 8)); const s = (p.n ? .8 * Math.min(1, .5 + p.t / 12) : 1) * (1.35 + 1.15 * p.g), nu = isNight(p.p), y = p.n ? R + .115 : Math.max(svEau(p.p), R - .035 * s) - .01; /* dans l'eau trop profonde, ils nagent */ p.w = (p.w || 0) + (p.moving ? rdt * 11 : 0); czBasis(p.vp, czTour(p.vp, p.h), y + (p.moving ? .012 * Math.abs(Math.sin(p.w)) : nu ? -.03 * s : 0), s, p.moving ? .06 * Math.sin(p.w) : Math.sin(now * .6 + p.ph) > .55 && !nu ? .45 : 0, p.moving ? .1 * Math.sin(p.w) : 0); svPose(vjPou, _zM); }
  const N = VJ.m; if (N) for (const b of N.B) { if (!see(b.p) || !b.y) continue; const gr = N.st === 'grappe', at = !gr && N.t < b.dl, fa = gr ? b.k > .02 ? .2 + .9 * Math.sin(now * 12 + b.ph) : N.p.dot(sunDir) > .45 ? 1.15 - .75 * Math.max(0, Math.sin(now * .7 + b.ph + b.dx)) : 1.38 : at ? 1 - .7 * Math.sin(now * 1.3 + b.ph) : Math.sin(now * .9 + b.ph) > .5 ? .25 : .25 + .95 * Math.sin(now * 13 + b.ph), s = 1.45; czBasis(b.p, czTour(b.p, b.h), b.y || czGr(b.p) + .05, s, gr && b.k < .02 ? -.9 : 0, .15 * Math.sin(now * 2 + b.ph)); _sH.copy(_zM); for (const i of [0, 1]) { svLoc(_sW, _sH, 0, 0, 0, 0, 0, (i ? -1 : 1) * fa); svPose(vjML[i], _sW); } }
  for (const m of vjAll) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

/* ---------- la balade, les mots, le menu ---------- */
 
 
 
 
 
 
 

