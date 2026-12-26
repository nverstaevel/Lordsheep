/* ================= v148 : les rivières vivantes =================
   Une rivière n'est pas un trait. Quand il pleut là-haut, elle sort de son lit et couvre les prés ; en se retirant, elle laisse du limon, et l'herbe repart.
   Dans les virages elle dépose du gravier, que l'eau basse découvre. Un ancien virage, coupé du courant, devient un bras mort : nénuphars, roseaux, silence. */
class RivieresVivantes extends Systeme {
  on = 0;
  src = null;
  G = [];
  M = [];
  N = [];
  O = [];
  t = 0;
  ft = 0;
  nap = 0;
  st = {};
  k = 1;
  sec = 0;

  constructor() { super('RIV'); }

  recommencer() { this.on = 0; this.src = null; this.st = {}; this.nap = 0; for (const r of RU.R || []) r.ov = 0; }

  vivre(dt) { if (!RU.on || !MT.on || MT.play) { this.on = 0; this.src = null; return; } if (this.src !== RU.P) this.batir(); if (!this.on || (this.t -= dt) > 0) return; const d = .25 - this.t; this.t = .25; let mx = 0;
  for (const r of RU.R) { const but = clamp(((r.k ?? 1) - 1.45) / .9, 0, 1) * (1 - RU.ice); const a = r.ov || 0; r.ov = a + (but - a) * Math.min(1, d * (but > a ? .22 : .055)); if (r.ov > .02) mx = Math.max(mx, r.ov); if (r.ov > .45 && !r.li) { r.li = 1; const L = this.L.find(L => L[0].r === r); if (L) this.noterVu('rideborde', L[L.length >> 1].p); }
    if (r.li && r.ov < .12) { /* ce que la rivière laisse derrière elle : du limon, et l'herbe repart */ r.li = 0; r.lm = 70; const L = this.L.filter(L => L[0].r === r); let n = 0; for (const g of grass) if (L.some(l => l.some(o => o.p.dot(g.p) > Math.cos((o.w0 * 3.6 + .1) / R)))) { g.amount = Math.min(1, g.amount + .55); g.bloom = g.bloom > 0 ? g.bloom : Math.random() < .35 ? 1 : 0; if (n++ < 12) burst(0, g.p, ['#8ccf5a', '#c9e88a'], 2, .3, .8, 1.1, .02, -.2); } if (L[0]) { const q = L[0][L[0].length >> 1]; this.noterVu('rilimon', q.p); CIC.marquer('crue', offsetDirVers(q.p, q.n, .035)); } } if (r.lm > 0) r.lm -= d; }
  this.nap = mx; this.bt = (this.bt || 0) - d; if (this.bt <= 0) { this.bt = 4; this.bras(); } for (const m of this.M) if ((m.ag ?? 0) < 4 && m.c.dot(CZ.vc) > .985 && camS.d < 15) this.noterVu('ribras', m.c); for (const g of this.G) { const v = 1 - clamp(((g.o.r.k ?? 1) - .8) / .7, 0, 1) - (g.o.r.ov || 0); g.v = (g.v ?? v) + (v - (g.v ?? v)) * Math.min(1, d * .4); if (g.v > .7 && g.p.dot(CZ.vc) > .985 && camS.d < 15) this.noterVu('rigravier', g.p); }
  for (const b of this.O) this.oiseaux(b, d); }

  dessiner(rdt, now) { for (const m of riAll) m.count = 0; if (!this.on || MT.play || !RU.on) { riC.visible = riB.visible = false; return; } riB.visible = this.M.length > 0; const vc = CZ.vc, see = (p, c = .55) => p.dot(vc) > c && !cfHid(p), pres = camS.d < 24; if ((this.ft -= rdt) <= 0) { this.ft = .25; if (this.nap > .02) this.crue(); else riC.visible = false; }
  if (pres) { for (const g of this.G) if (see(g.p)) for (const c of g.C) { czBasis(c.p, c.h, czGr(c.p) + .008 - .03 * (1 - clamp(g.v ?? .5, 0, 1)), c.s * 1.35); svPose(riGal, _zM, _riK.set(c.c).multiplyScalar(.78 + .22 * clamp(g.v ?? .5, 0, 1))); }
    for (const g of this.N) if (see(g.o.p)) for (const s of g.S) { czBasis(s.p, s.h, czGr(s.p) + .022, s.s * 1.25); svPose(riGue, _zM, _riK.set(s.c)); }
    const hv = ECO.si === 3 ? 1 : 0, pl = this.pl || 1; for (const m of this.M) if (see(m.c)) { const jo = brJonc(m) * 1.5, ea = brEau(m); for (const r of m.R) { const u = WIND * Math.sin(now * 1.5 + r.f); czBasis(r.p, r.h, czGr(r.p), r.s * 1.5 * jo, .07 * u, .05 * u); svPose(riRo, _zM, _riK.set(hv ? '#e2cf9c' : ECO.si === 2 ? '#efdc9a' : '#ffffff')); } for (const f of m.F) { if (hv || ea < .4) continue; czBasis(f.p, f.h, czGr(f.p) + .036, f.s * 1.35, .03 * Math.sin(now * .9 + f.f), .03 * Math.cos(now * .7 + f.f)); _riM.copy(_zM); svPose(riNe, _riM, _riK.set(ECO.si === 2 ? '#e8d08a' : '#ffffff')); if (f.fl && ECO.si === 1) { const o = clamp((f.p.dot(sunDir) + .1) * 4, .25, 1); _riM.multiply(_vjT(.002, .004, 0)); _riM.scale(_zS.set(o, .6 + .4 * o, o)); svPose(riFl, _riM); } } } }
  if (camS.d < 19) for (const b of this.O) { if (!see(b.p, .7)) continue; gsVp(b.vp, b.p, Math.min(1, rdt * 14)); const vol = b.al, nu = isNight(b.vp), pic = b.pi > 0 ? .85 : 0; czBasis(b.vp, b.h, czGr(b.vp) + .012 + vol * .55 - (nu ? .012 : 0), 1.7, pic - .1 * vol + (vol || nu ? 0 : .13 * Math.max(0, Math.sin(now * 9 + b.i))), vol ? .25 * Math.sin(now * 1.3 + b.i) : 0); _riM.copy(_zM); svPose(riOi, _riM); if (vol > .03) for (const s of [1, -1]) { svLoc(_riD, _riM, s * .008, .042, 0, 0, s > 0 ? 0 : Math.PI, .75 * Math.sin(now * 24 + b.i)); svPose(riAi, _riD); } else if (!nu) for (const s of [1, -1]) { svLoc(_riD, _riM, s * .007, .024, 0, b.v ? .8 * Math.sin(now * 26 + (s > 0 ? 0 : Math.PI)) : -pic, 0, 0); svPose(riPa, _riD); } }
  for (const m of riAll) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  encombrer(O, vc, cv) { if (this.on) for (const m of this.M) if (m.c.dot(vc) > cv) for (let i = 1; i < m.Q.length; i += 2) O.push({ p: m.Q[i], r: m.W[i] * .95, k: 'n', o: m }); }

  raconter(L) { if (!this.on) return; for (const m of this.M) L.push({ k: 'bras', p: m.c, t: brDit(m) }); for (const g of this.G) if (g.v > .4) L.push({ k: 'gravier', p: g.p, t: 'Un banc de gravier, à eau basse' }); for (const g of this.N) L.push({ k: 'gue', p: g.o.p, t: g.o.r.ov > .3 ? 'Le gué a disparu sous la crue' : 'Un gué : on traverse de pierre en pierre' }); for (const b of this.O) L.push({ k: 'guignette', p: b.p, o: b, t: b.vol > 0 ? 'La guignette change de banc, au ras de l’eau' : 'Le chevalier guignette hoche la queue, sans arrêt' }); }

  signaler(L) { if (!this.on) return; for (const m of this.M) L.push({ k: 'bras', p: m.c, d: 13, w: 2.4 }); for (const g of this.G) if (g.v > .5) L.push({ k: 'gravier', p: g.p, d: 12.6, w: 1.6 }); if (this.nap > .4) for (const l of this.L) if (l[0].r.ov > .4) { L.push({ k: 'crue', p: l[l.length >> 1].p, d: 14, w: 5 }); break; } }

  noterVu(s, p) { this.st[s] = (this.st[s] || 0) + 1; if (p.dot(CZ.vc) < .95 || CAR.vus['ri' + s] > CAR.t - 90) return; CAR.vus['ri' + s] = CAR.t; CZ.evenement(s, p); z2See(s, p); }

  /* où poser tout cela : le hasard de la planète, mais dans un chapeau à part */
  batir() { this.src = RU.P; this.on = 0; this.G = []; this.M = []; this.N = []; this.O = []; this.L = []; if (!RU.on || !RU.P.length) return; const rn = meGraine((ME.m ? ME.m.seed : 7) + 148), entre = (a, b) => a + (b - a) * rn(), libre = (q, m) => H(q) > LAND + .004 && !polar(q) && !mtNo(q) && ruD(q) > m && !ruLake(q, m) && !trees.some(t => !t.dead && t.p.dot(q) > Math.cos(.016)) && !rocks.some(t => !t.dead && t.p.dot(q) > Math.cos(.022));
  /* le lit de crue : les tronçons doux et bas */
  this.L = []; for (const r of RU.R) { let cur = null; r.P.forEach((o, i) => { const ok = !o.lac && o.s < .42 && H(o.p) < .1 && H(o.p) > .001; if (ok) { (cur || (cur = [])).push(o); } if (cur && (!ok || i === r.P.length - 1)) { if (cur.length > 5) this.L.push(cur); cur = null; } }); }
  let n = 0; const I = []; for (const L of this.L) L.forEach((o, i) => { o.ri = n; if (i) for (let j = 0; j < 4; j++) { const a = n - 5 + j, b = n + j; I.push(a, b, a + 1, b, b + 1, a + 1); } n += 5; }); if (n) riGeo(riC, n, I);
  /* les virages : le courant creuse dehors, dépose dedans */
  const V = []; for (const L of this.L) for (let i = 3; i < L.length - 3; i++) { const o = L[i], c = _riA.copy(L[i + 3].d).sub(L[i - 3].d).dot(o.n); if (!V.some(v => v.o.p.dot(o.p) > Math.cos(.05) && Math.abs(v.c) >= Math.abs(c))) { for (let k = V.length - 1; k >= 0; k--) if (V[k].o.p.dot(o.p) > Math.cos(.05)) V.splice(k, 1); V.push({ o, c }); } }
  V.sort((a, b) => Math.abs(b.c) - Math.abs(a.c)); for (const v of V.slice(0, 7)) { const o = v.o, s = Math.sign(v.c) || 1, w = o.w0 / R, B = { o, s, p: o.p.clone().addScaledVector(o.n, s * w * .95).normalize(), h: o.d.clone(), l: w * 2.1 + .012, C: [] }; for (let k = 0; k < Math.floor(RIL.ga / 7); k++) { const a = rn() * TAU, d = Math.sqrt(rn()), x = Math.cos(a) * d * B.l, z = Math.sin(a) * d * (w * .62 + .004); const q = B.p.clone().addScaledVector(o.d, x).addScaledVector(o.n, z).normalize(); B.C.push({ p: q, h: _riB.set(rn() - .5, rn() - .5, rn() - .5).normalize().clone(), s: entre(.45, 1.25) * (1.2 - .5 * d), c: ['#d9cfbd', '#c2b7a6', '#a9a197', '#e6dccb', '#b59f88'][Math.floor(rn() * 5)] }); } this.G.push(B); }
  /* les gués : le plus large et le plus doux, de grosses pierres plates */
  const W = this.L.flat().filter(o => o.s < .25 && o.i > 6 && o.i < o.r.P.length - 6).sort((a, b) => b.w0 - a.w0), nG = 4; for (const o of W) { if (this.N.length >= nG) break; if (this.N.some(g => g.o.p.dot(o.p) > Math.cos(.16)) || this.G.some(g => g.o.p.dot(o.p) > Math.cos(.045))) continue; const m = Math.max(3, Math.min(8, Math.round(o.w0 * 2 / .125))), S = []; for (let k = 0; k < m; k++) S.push({ p: o.p.clone().addScaledVector(o.n, ((k + .5) / m * 2 - 1) * o.w0 * 1.02 / R).addScaledVector(o.d, entre(-.0032, .0032)).normalize(), s: entre(.75, 1.15), h: randTangentR(o.p, rn), c: ['#a7a199', '#b8afa2', '#98938d'][k % 3] }); this.N.push({ o, S }); }
  /* le bras mort : un croissant, à côté du plus beau virage, sur du plat */
  let k = 0; for (const v of V) { if (this.M.length >= 2 || k++ > 26) break; const o = v.o; let bon = null; for (const s of [-Math.sign(v.c) || 1, Math.sign(v.c) || 1]) for (const d of [.05, .062, .076]) { if (bon) continue; const c = o.p.clone().addScaledVector(o.n, s * (d + o.w0 / R)).normalize(), ra = .033, Q = []; let mn = 9, mx = -9, ok = 1; for (let i = 0; i <= 22; i++) { const a = (i / 22 - .5) * 3.9, q = c.clone().addScaledVector(o.n, s * ra * Math.cos(a)).addScaledVector(o.d, ra * 1.25 * Math.sin(a)).normalize(), h = H(q); mn = Math.min(mn, h); mx = Math.max(mx, h); if (!libre(q, .008) || this.M.some(m => m.c.dot(q) > Math.cos(.14))) { ok = 0; break; } Q.push(q); } if (ok && mx - mn < .02) bon = { c, Q, o, s, ph: rn() * 9 }; } if (bon) this.M.push(bon); }
  n = 0; const J = []; for (const m of this.M) { m.v = n; const L = m.Q.length; for (let i = 0; i < L; i++) for (let j = 0; j < 5; j++, n++) if (i && j < 4) { const a = n - 5; J.push(a, n, a + 1, n, n + 1, a + 1); } m.D = m.Q.map((q, i) => _riA.copy(m.Q[Math.min(L - 1, i + 1)]).sub(m.Q[Math.max(0, i - 1)]).normalize().clone()); m.T = m.Q.map((q, i) => new V3().crossVectors(q, m.D[i]).normalize()); m.W = m.Q.map((q, i) => .0118 * Math.pow(Math.sin(Math.PI * clamp((i + .35) / (L - .3), 0, 1)), .55) * (1 + .16 * Math.sin(i * .9 + m.ph)));
    m.R = []; for (let i = 0; i < RIL.ro / 2; i++) { const u = Math.floor(rn() * L), s = rn() < .5 ? 1 : -1; m.R.push({ p: m.Q[u].clone().addScaledVector(m.T[u], s * (m.W[u] * .92 + rn() * .004)).normalize(), h: randTangentR(m.c, rn), s: entre(.7, 1.25), f: rn() * 9 }); } m.F = []; for (let i = 0; i < RIL.ne / 2; i++) { const u = 3 + Math.floor(rn() * (L - 6)); m.F.push({ p: m.Q[u].clone().addScaledVector(m.T[u], (rn() * 2 - 1) * m.W[u] * .62).normalize(), h: randTangentR(m.c, rn), s: entre(.7, 1.2), f: rn() * 9, fl: rn() < .6 }); } }
  if (n) riGeo(riB, n, J); for (let i = 0; i < Math.min(5, this.G.length * 2); i++) { const B = this.G[i % this.G.length]; this.O.push({ i, B, p: B.C[i].p.clone(), vp: B.C[i].p.clone(), h: B.h.clone(), t: rn() * 3, al: 0, v: 0, pi: 0, vol: 0, tg: null }); } for (const m of this.M) for (const L of [grass]) for (let i = L.length - 1; i >= 0; i--) if (m.Q.some((q, j) => L[i].p.dot(q) > Math.cos(m.W[j]))) L[i].amount = 0; this.on = 1; this.bras(); }

  /* le bras mort garde son eau ; l'été le resserre, la crue le rejoint */
  bras() { if (!this.M.length) { riB.visible = false; return; } const plein = clamp(1 - .35 * (ECO.dry || 0) - .18 * (ECO.si === 1 ? ECO.f : 0) + .3 * this.nap, .55, 1.25); this.pl = plein; for (const m of this.M) m.Q.forEach((q, i) => { let h0 = H(q); for (let j = 0; j < 5; j++) { const v = (j - 2) / 2; _riA.copy(q).addScaledVector(m.T[i], v * m.W[i] * plein * brEau(m) * 1.12).normalize(); const h = H(_riA), b = 1 - Math.abs(v); riPut(riB, m.v + i * 5 + j, _riA, R * (1 + Math.max(0, h, j === 2 ? h0 : 0)) + .03, [i * .6, v, 0, i === 0 || i === m.Q.length - 1 ? .0 : 1], [.6, .16, 1 + clamp(b * 1.1, 0, .9)]); } }); riFini(riB); riB.visible = true; }

  /* la crue : elle monte vite, redescend lentement */
  crue() { let any = 0; for (const L of this.L) { const r = L[0].r, ov = r.ov || 0; if (ov > .02) any = 1; L.forEach((o, i) => { const e = Math.min(1, Math.min(i, L.length - 1 - i) / 4), lv = H(o.p) + .003 + .0075 * ov * e, w = (o.w || o.w0) / R * (1 + 2.3 * ov * e) + .004 * ov; for (let j = 0; j < 5; j++) { const v = (j - 2) / 2; _riA.copy(o.p).addScaledVector(o.n, v * w).normalize(); const h = H(_riA), y = Math.min(lv, h + .0045), on = ov > .02 ? clamp(ov * 3, 0, 1) * (e > 0 ? 1 : 0) : 0; riPut(riC, o.ri + j, _riA, R * (1 + Math.max(0, y)) + .008, [o.u, v * .92, 0, on * .93], [r.k || 1, Math.max(r.mud || 0, .5 * ov), 0]); } }); } riC.visible = !!any; if (any) riFini(riC); }

  /* courir, s'arrêter net, piquer ; quand l'eau monte, on s'envole vers un autre banc */
  oiseaux(b, dt) { const B = b.B; b.t -= dt; b.pi = Math.max(0, b.pi - dt); if (b.vol > 0) { b.vol -= dt / (b.vd || 3.2); const k = 1 - Math.max(0, b.vol); _riA.copy(b.a).lerp(b.b, k * k * (3 - 2 * k)).addScaledVector(b.c, .05 * Math.sin(Math.PI * k)).normalize(); _riB.copy(_riA).sub(b.p); if (_riB.lengthSq() > 1e-9) b.h.copy(_riB).addScaledVector(b.p, -b.p.dot(_riB)).normalize(); b.p.copy(_riA); b.al = Math.sin(Math.PI * Math.min(1, k * 1.02)); if (b.vol <= 0) { b.al = 0; b.t = 1; } return; }
  const peur = B.v < .12 || z2Near([...Z2.foxes, ...Z2.flock, ...CZ.walkers], b.p, .02); if (peur && (b.pc = (b.pc || 0) - dt) <= 0) { b.pc = 7; const L = this.G.filter(g => g !== B).sort((x, y) => (y.v || 0) - (x.v || 0)); const n = L.length ? L[Math.min(L.length - 1, Math.floor(Math.random() * 2))] : B; b.B = n; b.a = b.p.clone(); b.b = pick(n.C).p.clone(); if (angB(b.a, b.b) < .9) { b.c = new V3().crossVectors(b.a, b.b).normalize(); if (!isFinite(b.c.x)) b.c.set(0, 0, 0); b.vol = 1; b.vd = Math.max(2.4, angB(b.a, b.b) / .15); this.noterVu('riguign', b.p); czSfx('becasseau', b.p); return; } }
  if (isNight(b.p)) { b.v = 0; return; } if (b.t <= 0) { if (b.tg) { b.tg = null; b.t = rnd(.7, 2.4); if (Math.random() < .6) b.pi = .35; } else { b.tg = pick(B.C).p; b.t = 2.5; } } if (b.tg && angB(b.p, b.tg) > .0015) { const a = angB(b.p, b.tg); _riA.copy(b.tg).addScaledVector(b.p, -b.tg.dot(b.p)).normalize(); b.h.lerp(_riA, Math.min(1, dt * 9)).addScaledVector(b.p, -b.h.dot(b.p)).normalize(); b.p.lerp(b.tg, Math.min(1, .03 * dt / a)).normalize(); b.v = 1; } else { b.v = 0; if (b.tg) { b.tg = null; b.t = rnd(.7, 2.2); b.pi = .4; } } }
}
const RIV = new RivieresVivantes();
const _riA = new V3(), _riB = new V3(), _riM = new THREE.Matrix4(), _riK = new THREE.Color(), RIL = MOBILE ? { ga: 260, ro: 46, ne: 20, gu: 24 } : { ga: 420, ro: 80, ne: 34, gu: 36 };
const riGal = z3IM(merge([[new THREE.DodecahedronGeometry(.02, 0), '#ffffff', M9(0, .004, 0, 1.2, .62, .95)]]), RIL.ga, .0035), riGue = z3IM(merge([[cyl(.052, .06, .045, 7), '#ffffff', M9(0, 0, 0)], [cyl(.044, .05, .006, 7), '#ffffff', M9(0, .024, 0)]]), RIL.gu, .008),
  riRo = mkIM(merge([0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * 2.4, r = .014 + .008 * (i % 3), x = Math.cos(a) * r, z = Math.sin(a) * r, h = .15 + .03 * (i % 3); return [[cyl(.0022, .0036, h, 4), i % 2 ? '#7ba04a' : '#94b45a', M9(x, h / 2, z, 1, 1, 1, .06 * Math.cos(a), 0, .08 * Math.sin(a))], ...(i % 2 ? [[cyl(.0062, .0062, .034, 6), '#7a4a2a', M9(x * 1.2, h + .004, z * 1.2)]] : [])]; })), RIL.ro),
  riNe = mkIM(merge([[cyl(.034, .03, .004, 9), '#4f9a52', M9(0, 0, 0)], [cyl(.022, .02, .004, 8), '#68b060', M9(.046, .001, .02)], [box(.03, .006, .005), '#2f6f3a', M9(-.018, .001, 0)]]), RIL.ne), riFl = mkIM(merge([0, 1, 2, 3, 4, 5].map(i => [sph(.009, 6, 4), i % 2 ? '#ffffff' : '#ffd9e8', M9(Math.cos(i * 1.047) * .011, .009, Math.sin(i * 1.047) * .011, .8, 1, .8)]).concat([[sph(.0062, 6, 4), '#ffd45a', M9(0, .013, 0)]])), RIL.ne);
/* le chevalier guignette : brun dessus, blanc dessous, et la queue qui ne tient pas en place */
const riOi = z3IM(merge([[sph(.0175, 9, 7), '#8d7a60', M9(0, .036, -.004, .9, .82, 1.5)], [sph(.0166, 8, 6), '#ffffff', M9(0, .031, .001, .9, .84, 1.35)], [sph(.0125, 8, 6), '#8d7a60', M9(0, .054, .017)], [sph(.0108, 7, 5), '#ffffff', M9(0, .049, .0195)], [sph(.0062, 6, 5), '#ffffff', M9(0, .04, .0195, 2.3, 1, .7)], [box(.021, .0028, .006), '#5e503f', M9(0, .0565, .0235)], [cone(.0024, .024, 4), '#5a4a3a', M9(0, .051, .041, 1, 1, 1, 1.6)], [cone(.0085, .036, 5), '#7a6850', M9(0, .036, -.038, 1, 1, .4, -1.7)], ...[1, -1].flatMap(k => [[sph(.0026, 5, 4), '#1d1a20', M9(k * .0102, .0555, .0225)], [sph(.0135, 7, 5), '#7d6b53', M9(k * .0125, .038, -.008, .34, .6, 1.5)]])]), 5, .0022), riPa = mkIM(merge([[cyl(.0016, .0016, .024, 4), '#e0862e', M9(0, -.012, 0)], [box(.006, .0014, .009), '#e0862e', M9(0, -.024, .003)]]), 10), riAi = mkIM(merge([[sph(.016, 7, 4), '#a58b68', M9(.017, 0, -.002, 1.15, .14, .62)], [sph(.012, 6, 4), '#f4efe6', M9(.024, .0006, -.006, 1.1, .1, .3)]]), 10);
const riAll = [riGal, riGue, riRo, riNe, riFl, riOi, riPa, riAi];
/* deux nappes : la crue (ruban large et plat, le terrain la découpe) et les bras morts */
const riNap = (() => { const g = new THREE.BufferGeometry(), m = new THREE.Mesh(g, RU.m.material); m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); return m; }), riC = riNap(), riB = riNap();
const riGeo = (m, n, I) => { const g = new THREE.BufferGeometry(); for (const [k, d] of [['position', 3], ['normal', 3], ['aF', 4], ['aK', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); m.geometry.dispose(); m.geometry = g; };
const riPut = (m, v, p, r, F, K) => { const A = m.geometry.attributes, P = A.position.array, N = A.normal.array; P[v * 3] = p.x * r; P[v * 3 + 1] = p.y * r; P[v * 3 + 2] = p.z * r; N[v * 3] = p.x; N[v * 3 + 1] = p.y; N[v * 3 + 2] = p.z; A.aF.array.set(F, v * 4); A.aK.array.set(K, v * 3); };
const riFini = m => { for (const k of ['position', 'normal', 'aF', 'aK']) m.geometry.attributes[k].needsUpdate = true; };
 
 
const randTangentR = (p, rn) => new V3(rn() - .5, rn() - .5, rn() - .5).addScaledVector(p, 0).cross(p).normalize();
 
 
 
 
 
const _riD = new THREE.Matrix4();
RIV.brancher();
