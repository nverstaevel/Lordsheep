/* ================= v82 : la grande nuit d'hiver =================
   L'aurore du nord et son reflet sur la glace, les terriers ouverts en coupe, les bêtes qui se serrent, le renard qui plonge dans la neige, puis le dégel. */
class GrandeNuitDHiver {
  on = 0;
  st = {};
  D = [];
  o = null;
  k = 0;
  au = 0;
  T = null;
  F = [];
  tas = [];
  gt = 0;
  ch = -1;
  coeur = 0;

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); }

  auroreIci(p) { return this.au * clamp(1 - Math.abs(GNC.couleur(p, AUU.value.y)) * 1.5, 0, 1) * clamp((-.05 - p.dot(sunDir)) * 5, 0, 1); }

  aurore(rdt, now) { const w = ECO.si === 3 ? clamp(ECO.f * 9, 0, 1) * clamp((1 - ECO.f) * 9, 0, 1) : 0, c = w * (.62 + .38 * Math.sin(now * .11)); this.au += (c - this.au) * Math.min(1, rdt * .4); AUU.value.set(this.au, now); czBor.visible = this.au > .01; }

  site(c, r0, r1, rad) { let b = null, bs = 1e9; const a = rad / R, near = L => L.filter(t => !t.dead && t.p.dot(c) > Math.cos(r1 + .24)), T = near(trees), K = near(rocks), S = near(MT.S), B = near(MT.B); for (let i = 0; i < 160; i++) { const q = offsetDir(c, rnd(r0, r1), rnd(0, TAU), new V3()), h = H(q); if (h < .018 || h > .32 || polar(q) || desertAt(q) || ruWet(q, a + .012)) continue; let lo = 9, hi = -9, k = 0; for (let j = 0; j < 8; j++) { const g = H(offsetDir(q, a, j * TAU / 8, _na)); lo = Math.min(lo, g); hi = Math.max(hi, g); } k = (hi - lo) * 30; for (const L of [T, K, S, B]) for (const t of L) { const d = t.p.dot(q); if (d > Math.cos(a + .02)) k += 3; else if (L !== B && d > .9755) { /* rien devant, vu du sud */ _na.copy(t.p).sub(q).addScaledVector(q, 1 - d); _nb.set(0, -1, 0).addScaledVector(q, q.y).normalize(); if (_na.normalize().dot(_nb) > .72) k += 2.2; else if (d > Math.cos(a + .06)) k += .3; } } for (const D of this.D) if (D.p.dot(q) > Math.cos(a + D.r / R + .02)) k += 9; if (k < bs) { bs = k; b = q; } } return b; }

  creuser(k, c, r0, r1, o) { const g = GND[k], p = this.site(c, r0, r1, g.r); if (!p) return null; const D = { k, p, h: randTangent(p), r: g.r, d: g.d, ph: rnd(0, 9), o, vu: 0 }; if (r0 > .01) z2Head(D.ent = { p, head: D.h }, c, 1); this.D.push(D); return D; }

  /* --- entrer dans la tanière, en sortir --- */
  ours(b, dt) { const D = this.D.find(D => D.k === 'ours'); if (!D) return false; const W = gnDodo() && !(b.ea && ECO.si !== 3); if (b.tan) { b.moving = 0; b.p.copy(D.p); if (W) { b.st = 'sleep'; b.ea = null; return true; } b.tan = 0; b.st = 'stand'; b.t = 5; b.p.copy(offsetDir(D.p, .001, 0, _na)); if (b.mere) b.p.copy(offsetDir(D.p, .03, 2, _na)); b.vp && b.vp.copy(b.p); burst(0, D.p, ['#ffffff', '#8a6442'], 10, .8, 1.2, .9, .06, 3); this.noter('reveil', D.p); return true; }
  if (!W) { b.rt = 0; return false; } b.ea = null; b.rt = (b.rt || 0) + dt; b.st = 'walk'; const q = q => H(q) > -.012 && !polar(q); if (angB(b.p, D.p) < .014 || b.rt > 45 && b.p.dot(CZ.vc) < .8 || b.rt > 110) { b.tan = 1; b.rt = 0; b.p.copy(D.p); b.moving = 0; b.st = 'sleep'; this.noter('taniere', D.p); return true; } if (stepToward(b, D.p, .014, dt, q)) b.moving = 0; b.done = false; return true; }

  herisson(g, dt) { const D = this.D.find(D => D.o === g); if (!D) return false; const W = gnDodo(); if (g.tan) { g.moving = 0; g.p.copy(D.p); g.st = 'sleep'; if (W) return true; g.tan = 0; g.st = 'walk'; g.tg = null; g.home.copy(D.p); this.noter('reveil', D.p); return true; } if (!W) { g.rt = 0; return false; } g.rt = (g.rt || 0) + dt; g.st = 'walk'; g.ant = null; if (angB(g.p, D.p) < .008 || g.rt > 40 && g.p.dot(CZ.vc) < .8 || g.rt > 90) { g.tan = 1; g.p.copy(D.p); g.moving = 0; g.st = 'sleep'; this.noter('feuilles', D.p); return true; } stepToward(g, D.p, .0065, dt, okDeer); g.done = false; return true; }

  recommencerMesures() { const T = trees.filter(gnBonA).sort((a, b) => b.p.dot(CZ.vc) - a.p.dot(CZ.vc)), t = T[Math.min(3, T.length - 1)]; this.T = null; if (!t) return; const G = this.T = { tr: t, t: 8, nuit: 0, sh: 5, ax: randTangent(t.p), B: [] }; for (let i = 0; i < GNC.mes; i++) { const b = { i, a: rnd(0, TAU), v: rnd(.55, .92), p: new V3(), h: randTangent(t.p), y: 0, t: rnd(1, 5), k: 1, ph: rnd(0, 9) }; b.y = gnPlace(G, b, b.p); b.p0 = b.p.clone(); b.p1 = b.p.clone(); b.y0 = b.y1 = b.y; G.B.push(b); } }

  mesurer(dt) { const G = this.T; if (!G) return; if (!gnBonA(G.tr)) { this.recommencerMesures(); return; } const nuit = isNight(G.tr.p) ? 1 : 0; G.t -= dt; if (nuit !== G.nuit) { G.nuit = nuit; G.ax = plAxeLibre(G.tr); G.B.forEach((b, i) => gnVole(G, b, i * .5)); G.t = 9; G.vu = 0; }
  if (!nuit && G.t <= 0) { G.t = rnd(11, 20); const c = trees.filter(t => t !== G.tr && gnBonA(t) && t.p.dot(G.tr.p) > Math.cos(.24)), t = c.length ? pick(c) : null; if (t) { G.tr = t; G.B.forEach((b, i) => { b.a = rnd(0, TAU); b.v = rnd(.55, .92); gnVole(G, b, i * .38 + rnd(0, .15)); }); this.noter('ficelle', t.p); czSfx('mesange', t.p); } }
  if (nuit && G.B.every(b => b.k >= 1)) { if (!G.vu) { G.vu = 1; this.noter('boule', G.tr.p); } if ((G.sh -= dt) <= 0) { G.sh = rnd(7, 12); const b = G.B.pop(); G.B.splice(3, 0, b); for (const x of G.B) if (x === b) gnVole(G, x); else { x.gl = 1; } this.noter('milieu', G.tr.p); czSfx('mesange', G.tr.p); } }
  for (const b of G.B) { if (b.k < 1) { if (b.w > 0) { b.w -= dt; continue; } b.k = Math.min(1, b.k + dt / b.d); const u = b.k; b.p.copy(b.p0).lerp(b.p1, u).normalize(); b.y = b.y0 + (b.y1 - b.y0) * u + Math.sin(Math.PI * u) * Math.min(.3, .1 + b.d * .08) + .03 * Math.sin(u * b.d * 9) * Math.sin(Math.PI * u); if (angB(b.p0, b.p1) > .002) { _na.copy(b.p1).sub(b.p0).addScaledVector(b.p, -b.p.dot(_na.copy(b.p1).sub(b.p0))); if (_na.lengthSq() > 1e-10) b.h.lerp(_na.normalize(), Math.min(1, dt * 9)).normalize(); } continue; }
    if (G.nuit) { const y = gnPlace(G, b, _na); b.p.lerp(_na, Math.min(1, dt * 2.5)).normalize(); b.y = y; _nb.crossVectors(G.tr.p, G.ax); b.h.lerp(_nb, Math.min(1, dt * 4)).addScaledVector(b.p, -b.p.dot(b.h)).normalize(); } else if ((b.t -= dt) <= 0) { b.t = rnd(1.2, 4.5); b.a += rnd(-1.4, 1.4); b.v = clamp(b.v + rnd(-.2, .2), .5, .95); gnVole(G, b); } } }

  fleurs() { this.F = []; for (let i = 0; i < GNC.fleurs; i++) { const c = i % 6 && this.F[this.F.length - 1], q = c ? randAround(c.p, .035, vgFree, 12) : find2(q => okDeer(q) && vgFree(q) && forestN(q) > -.05, 60, CZ.vc, i < 18 ? .4 : 2.5); if (q) this.F.push({ p: q, h: randTangent(q), z: rnd(1.1, 1.7), k: 0, d: rnd(0, .16), ph: rnd(0, 9) }); } }

  degeler(dt) { const vc = CZ.vc, de = ECO.si === 0 && ECO.f < .2, fr = ECO.si === 3 && ECO.snow > .7; for (const F of this.F) { const w = ECO.si === 3 && ECO.f > .8 + F.d || ECO.si === 0 && ECO.f < .4 + F.d ? 1 : 0; const k0 = F.k; F.k = clamp(F.k + (w ? 1 : -1) * dt / 9, 0, 1); if (k0 < .5 && F.k >= .5) this.noter('perceneige', F.p); }
  if ((this.gt -= dt) <= 0) { this.gt = .25; if (de || fr) { const L = trees.filter(t => !t.dead && t.amt > .8 && t.p.dot(vc) > Math.cos(.22)); if (L.length) { const t = pick(L), q = offsetDir(t.p, .22 * trunkS(t) / R, rnd(0, TAU), new V3()), y = czGr(t.p) + treeTop(t) * .55; if (de && Math.random() < .85) { gnGout(q, y); if (Math.random() < .12) { czSfx('plip', q); this.noter('goutte', q); } } if (Math.random() < (de ? .03 : .007)) { const w = _na.copy(q).multiplyScalar(y); for (let i = 0; i < 9; i++) spawnPart(0, w, q, .35, .1, 1.1, rnd(.05, .09), i % 2 ? '#ffffff' : '#eaf4ff', 3); czSfx('pouf', q); this.noter('paquet', q); t.shk = 1; } } } } }

  dessiner(rdt, now) { this.aurore(rdt, now); const vc = CZ.vc, on = this.on && !MT.play; let D = this.o; const pres = RS.on || camS.d < 15.6; let but = null; if (on && pres) { let bd = .075; for (const x of this.D) { const d = angB(x.p, vc); if (d < bd && gnQui(x)) { bd = d; but = x; } } }
  if (but !== D) { this.k = Math.max(0, this.k - rdt * 1.8); if (this.k <= 0) { this.o = D = but; if (D) gnBatir(D); } } else if (D) this.k = Math.min(1, this.k + rdt * .9);
  const k = D ? this.k * this.k * (3 - 2 * this.k) : 0, vis = k > .02; gnBol.visible = gnBord.visible = vis; if (vis) { TRU.value.set(D.p.x, D.p.y, D.p.z, D.r * k); for (const m of [gnBol, gnBord]) { m.position.copy(D.p).multiplyScalar(czGr(D.p) * (1 - k)); m.scale.setScalar(k); } } else TRU.value.w = 0;
  for (const c in gnDM) gnDM[c].count = 0; gnPai.count = 0; this.ct0 = Math.max(0, (this.ct0 || 0) - rdt * 1.6);
  if (vis) { const n = Math.min(8, gnQui(D)), m = gnDM[D.k], s = gnTaille[D.k], so = D.sol + (1 - k) * D.d; for (let i = 0; i < n; i++) { const seul = n === 1, c = D.k === 'marmotte', a = i * 2.4 + D.ph, rr = seul ? 0 : c ? .055 + .115 * Math.sqrt(i / 1.2) : i ? .4 : .08, z = s * (c ? .85 + .3 * ((i * .37) % 1) : i ? .5 : 1) * k; offsetDir(D.p, rr * k / R, a, _na); _nb.copy(D.h).applyAxisAngle(D.p, a * 1.7); const res = Math.sin(now * (D.k === 'blaireau' ? 1.1 : .62) + i * .5 + D.ph); czBasis(_na, _nb, so + (c && i > 4 ? .06 : 0), z, 0, 0, .05 * Math.sin(now * .13 + i), 1 + .035 * res + .02 * this.ct0); m.setMatrixAt(i, _zM); _nC.setScalar(1 + .06 * res); m.setColorAt(i, _nC); } m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
    for (let i = 0; i < 64; i++) { const a = i * 2.4, r = D.r * .72 * Math.sqrt((i + 1) / 64) * k; offsetDir(D.p, r / R, a, _na); _nb.copy(D.h).applyAxisAngle(D.p, i * 1.93); czBasis(_na, _nb, so + .008 + .012 * ((i * .37) % 1), (D.k === 'herisson' ? .7 : 1.15) * k, 0, .12 * Math.sin(i)); gnPai.setMatrixAt(i, _zM); if (D.pt !== 1) { _nC.set(D.k === 'herisson' ? ['#c9762e', '#a8552a', '#d9a04a'][i % 3] : ['#e8c878', '#d3ac58', '#f2dc9a'][i % 3]); gnPai.setColorAt(i, _nC); } } gnPai.count = 64; gnPai.instanceMatrix.needsUpdate = true; gnPai.instanceColor.needsUpdate = true; }
  let t = 0, h = 0, s = 0, f = 0, cv = Math.cos(.8); const see = p => p.dot(vc) > cv && !cfHid(p); if (on) for (const x of this.D) { if (!see(x.p) || !gnQui(x)) continue; const kk = x === D ? k : 0; if (x.k === 'ours') { offsetDir(x.p, 0, 0, _na).addScaledVector(x.h, (x.r * 1.45) / R).normalize(); czBasis(_na, _nb.copy(x.h), czGr(_na), 1.15); gnTan.setMatrixAt(t++, _zM); if (Math.random() < rdt * .5) spawnPart(0, _nc.copy(_na).multiplyScalar(czGr(_na) + .12), _na, .05, .22, 2.2, .06, '#ffffff', -.05); } else if (x.k === 'herisson' && kk < .5) { czBasis(x.p, x.h, czGr(x.p), 1.1 * (1 - kk * 2)); gnFeu.setMatrixAt(h++, _zM); } }
  if (on) for (const x of this.tas) if (s < 5 && see(x.p)) { czBasis(x.p, x.h, czGr(x.p), .95 * Math.min(1, x.t * 6) * clamp((40 - x.t) / 8, 0, 1) * clamp(ECO.snow * 2, .01, 1)); gnTasM.setMatrixAt(s++, _zM); }
  if (on) for (const x of this.F) if (x.k > .02 && see(x.p)) for (let j = 0; j < 3; j++) { offsetDir(x.p, .0035 * j, x.ph + j * 2.2, _na); const w = .12 * WIND * Math.sin(now * 2 + x.ph + j); czBasis(_na, _nb.copy(x.h).applyAxisAngle(x.p, j * 2), czGr(_na) - .004, x.z * x.k * (1 - .15 * j), w, w * .6); gnPnM.setMatrixAt(f++, _zM); }
  gnTan.count = t; gnFeu.count = h; gnTasM.count = s; gnPnM.count = f; for (const m of [gnTan, gnFeu, gnTasM, gnPnM, gnCapM]) m.instanceMatrix.needsUpdate = true;
  let i = 0; const G = this.T; gnBrM.count = 0; if (on && G && see(G.tr.p)) { if (G.nuit) { czBasis(G.tr.p, G.ax, czGr(G.tr.p) + .5 * trunkS(G.tr), 1); _zM.scale(_nc.set(1, 1, .34 * trunkS(G.tr) + .09 + GNC.mes * .056)); gnBrM.setMatrixAt(0, _zM); gnBrM.count = 1; gnBrM.instanceMatrix.needsUpdate = true; } for (const b of G.B) { const v = b.k < 1 && !(b.w > 0), z = G.nuit && !v ? 1.42 + .03 * Math.sin(now * 2.2 + b.ph) : 1.2; b.fv = (b.fv || 0) + ((v ? 1 : 0) - (b.fv || 0)) * Math.min(1, rdt * 12); czBasis(b.p, czTour(b.p, b.h), b.y, z, v ? -.15 + .2 * Math.cos(b.k * b.d * 9) : G.nuit ? 0 : .12 * Math.sin(now * 3 + b.ph), 0, G.nuit || v ? 0 : .7 * Math.sin(czPal(now * .9 + b.ph) * 2.1)); gnMeM.setMatrixAt(i, _zM); const a = b.fv * (.2 + 1.05 * Math.sin(now * 34 + b.ph)) - (1 - b.fv) * 1.3; czWing(gnMeL, i, 1, a, .042, false); czWing(gnMeR, i, -1, a, .042, false); i++; } } for (const m of [gnMeM, gnMeL, gnMeR]) { m.count = i; m.instanceMatrix.needsUpdate = true; } }

  ouvrables() { return this.D.filter(gnQui); }

  signaler(L) { if (!this.on || MT.play) return; for (const D of this.ouvrables()) L.push({ k: 'terrier', p: D.p, d: 13.4, w: D.dit ? 6 : 15 }); if (this.au > .4) { const m = Math.atan2(-sunDir.z, -sunDir.x) + rnd(-.7, .7); L.push({ k: 'aurora', p: new V3(Math.sin(1.12) * Math.cos(m), Math.cos(1.12), Math.sin(1.12) * Math.sin(m)), d: 24, w: 9 }); } if (this.T) L.push({ k: 'mesange', p: this.T.tr.p, d: 13, w: this.T.nuit ? 9 : 3 }); for (const f of Z2.foxes) if (f.st === 'oreille' || f.st === 'plonge') L.push({ k: 'fox', p: f.p, d: 13, w: 26 }); const s = CZ.walkers.find(e => e.gnP === 2 && e.st === 'rest'); if (s && gnFroid()) L.push({ k: 'deer', p: s.p, d: 13.6, w: 8 }); for (const F of this.F) if (F.k > .8) { L.push({ k: 'fleur', p: F.p, d: 12.8, w: 6 }); break; } }

  raconter(L) { if (!this.on || MT.play) return; for (const D of this.ouvrables()) L.push({ k: 'terrier', p: D.p, o: D, t: GND[D.k].t }); if (this.T) L.push({ k: 'mesange', p: this.T.tr.p, o: this.T, t: this.T.nuit ? 'Huit mésanges serrées sur une branche. Chacune son tour au milieu' : 'Des mésanges à longue queue, jamais l’une sans l’autre' }); for (const f of Z2.foxes) if (f.st === 'oreille') L.push({ k: 'fox', p: f.p, o: f, t: f.nne ? 'Le renard écoute sous la neige, tourné vers le nord' : 'Le renard écoute sous la neige' }); else if (f.st === 'plonge') L.push({ k: 'fox', p: f.p, o: f, t: 'Le renard a plongé, la tête sous la neige' }); if (gnFroid()) for (const e of CZ.walkers) if (e.gnP === 2 && e.st === 'rest' && !e.fa) L.push({ k: 'deer', p: e.p, o: e, t: 'Les biches se serrent en cercle pour garder leur chaleur' }); for (const F of this.F) if (F.k > .6) L.push({ k: 'perceneige', p: F.p, t: 'Un perce-neige. L’hiver touche à sa fin' }); }
}
const GN = new GrandeNuitDHiver();
class CielDeGrandeNuit {
  mes = 8;
  fleurs = MOBILE ? 26 : 46;
  col = .92;
  nne = .73;
  autre = .18;

  couleur(d, t) { const a = Math.atan2(d.z, d.x); return Math.acos(clamp(d.y, -1, 1)) - this.col - .07 * Math.sin(a * 3 + t * .25) - .03 * Math.sin(a * 8 - t * .6); }

  renard(f, dt) { if (f.st === 'plonge') { const u0 = f.pl; f.moving = 0; f.pl += dt / 3.8; if (f.pl < .16) { czMove({ p: f.p, h: f.head }, .02, dt); } if (u0 < .16 && f.pl >= .16) { GN.tas.push({ p: offsetDir(f.p, 0, 0, new V3()).addScaledVector(f.head, .013).normalize(), h: f.head.clone(), t: 0 }); burst(0, f.p, ['#ffffff', '#eaf4ff'], 14, .9, 1.5, .9, .06, 3); czSfx('pouf', f.p); }
    if (u0 < .74 && f.pl >= .74) { burst(0, f.p, ['#ffffff', '#eaf4ff'], 8, .6, 1.2, .8, .05, 3); if (Math.random() < (f.nne ? this.nne : this.autre)) { f.meal = 1; f.en = Math.min(1, (f.en ?? .5) + VIE.souris); GN.noter('mulote', f.p); } else GN.noter('muloterate', f.p); } if (f.pl >= 1) { f.pl = 0; f.st = f.meal ? 'eat' : 'sit'; f.t = f.meal ? 7 : rnd(2, 4); f.meal = 0; f.cd = rnd(14, 26); } return true; }
  if (f.st === 'oreille') { f.moving = 0; gnNNE(f.p, _na); if (f.nne) f.head.lerp(_na, Math.min(1, dt * 1.6)).addScaledVector(f.p, -f.p.dot(f.head)).normalize(); if ((f.t -= dt) <= 0) { f.st = 'plonge'; f.pl = 0; f.nne = f.head.dot(gnNNE(f.p, _na)) > .8 ? 1 : 0; } return true; }
  if (ECO.snow > .6 && !f.mom && ['sit', 'walk'].includes(f.st) && !(f.cd > 0) && f.p.dot(sunDir) < .25 && !polar(f.p) && Math.random() < dt * .24) { f.st = 'oreille'; f.t = rnd(2.5, 4); f.nne = Math.random() < .65 ? 1 : 0; f.tg = null; z2See('oreille', f.p); return true; } return false; }
}
const GNC = new CielDeGrandeNuit();
const _na = new V3(), _nb = new V3(), _nc = new V3(), _nQ = new V3();
 
const gnFroid = () => ECO.si === 3 && ECO.f > .1, gnDodo = () => ECO.si === 3 || ECO.si === 2 && ECO.f > .84 || ECO.si === 0 && ECO.f < .07;
/* --- l'aurore du nord : trois rideaux sur l'ovale auroral, et leur lumière sur la neige et sur la glace --- */
 
const czBor = (() => { const N = 420, K = 3, pos = [], idx = []; for (let k = 0; k < K; k++) for (let i = 0; i <= N; i++) for (let j = 0; j < 5; j++) pos.push(i / N * TAU, j / 4, k); for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = (k * (N + 1) + i) * 5 + j, b = a + 5; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uAu: AUU, uSun: NIGHT_U }, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LUEUR,
    vertexShader: `uniform vec2 uAu; uniform vec3 uSun; varying float vA, vJ, vN, vK, vD; void main() { float a = position.x, t = uAu.y, k = position.z; vA = a; vJ = position.y; vK = k;
      float c = ${GNC.col.toFixed(2)} + .07 * sin(a * 3. + t * .25) + .03 * sin(a * 8. - t * .6) + (k - 1.) * .085 + .02 * k * sin(a * 5. - t * .3); c += .011 * sin(a * 34. + t * .8 + k) + .006 * sin(a * 71. - t * 1.1); vec3 d = vec3(sin(c) * cos(a), cos(c), sin(c) * sin(a)); vN = smoothstep(.02, -.3, dot(d, uSun));
      vec3 wp = d * (${(R * 1.13).toFixed(2)} + .5 * k + position.y * (2.3 + .9 * sin(a * 4. + t * .4 + k * 2.))); vD = smoothstep(7., 15., distance(wp, cameraPosition)) * mix(.3, 1., smoothstep(.12, -.12, dot(normalize(cameraPosition), uSun))); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`,
    fragmentShader: `uniform vec2 uAu; varying float vA, vJ, vN, vK, vD; void main() { float t = uAu.y, s = sin(vA * 23. + t * .7 + vK) * 3.; float r = .5 + .3 * sin(vA * 130. + s + t * .9) + .2 * sin(vA * 211. - s * 1.7 - t * 1.4); float o = .35 + .65 * pow(.5 + .5 * sin(vA * 5. + t * .5 + vK * 2.1), 2.);
      float v = smoothstep(0., .1, vJ) * pow(1. - vJ, 1.35); vec3 c = mix(vec3(.12, 1., .5), vec3(.5, .22, 1.), smoothstep(.15, .85, vJ + .15 * r)); c = mix(vec3(.9, .3, .7), c, smoothstep(.02, .16, vJ)); gl_FragColor = vec4(c, clamp(v * (.3 + .9 * r) * o * vN * vD * uAu.x * (vK == 1. ? .95 : .55), 0., 1.)); }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return m; })();
 
 
/* --- les terriers : qui dort là-dessous ? --- */
const GND = {
  marmotte: { r: .46, d: .3, t: 'Les marmottes dorment en boule : cinq battements de cœur par minute', bpm: 5 },
  ours: { r: .74, d: .5, t: 'L’ours dort dans sa tanière. Il ne mangera rien avant le printemps', bpm: 9 },
  blaireau: { r: .38, d: .26, t: 'Le blaireau dort sur son foin, au fond du terrier', bpm: 30 },
  herisson: { r: .24, d: .16, t: 'Le hérisson hiberne sous les feuilles. Il respire à peine', bpm: 18 } };
 
 
/* combien de dormeurs, et chez qui */
function gnQui(D) { if (D.k === 'marmotte') return AL.M && (ECO.si === 3 || ECO.snow > .5) ? AL.M.S.filter(m => m.st === 'in').length : 0; if (D.k === 'blaireau') return AL.B && AL.B.st === 'in' && (ECO.si === 3 || ECO.snow > .5) ? 1 : 0; if (D.k === 'ours') return Z2.bears.filter(b => b.tan).length; return D.o.tan ? 1 : 0; }
/* la coupe : une cuvette de terre, couche par couche, dont le bord épouse le terrain */
const gnBol = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), gnBord = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide })); for (const m of [gnBol, gnBord]) { m.visible = false; m.frustumCulled = false; scene.add(m); }
const GNS = 48, gnPt = (D, rr, b, r, out) => { offsetDir(D.p, Math.asin(Math.min(.9, rr / r)), b, out); return out.multiplyScalar(r); };
function gnBatir(D) { const pos = [], col = [], idx = [], c = new THREE.Color(), g0 = czGr(D.p), sol = D.sol = g0 - D.d, prof = [[1.025, 0], [1.005, .05], [.985, .14], [.97, .3], [.955, .5], [.93, .72], [.84, .92], [.6, 1], [.3, 1.02], [0, 1.02]], bh = D.h;
  for (let i = 0; i <= GNS; i++) { const b = i % GNS * TAU / GNS; offsetDir(D.p, D.r * 1.02 / R, b, _na); const top = czGr(_na) - .003, ent = Math.max(0, _nb.copy(_na).sub(D.p).normalize().dot(bh)); prof.forEach(([k, z], j) => { const bruit = Math.sin(i * 5.1 + j * 7.7) * .5 + Math.sin(i * 2.3 - j * 3.1) * .5, e = Math.min(1, z), y = top + (sol - top) * e; gnPt(D, D.r * k * (j > 1 && j < 7 ? 1 + .018 * bruit : 1), b, y, _nc); pos.push(_nc.x, _nc.y, _nc.z);
      c.set(j < 2 ? '#f4f8ff' : j < 3 ? '#4e3a28' : j < 4 ? '#6d4e33' : j < 6 ? '#8f6a45' : j < 7 ? '#a57c50' : '#d8b468'); c.multiplyScalar(1 + .1 * bruit - (j > 2 && j < 7 ? .1 : 0)); if (j > 2 && j < 6 && Math.sin(i * 12.9 + j * 78.2) > .82) c.set('#b9a88f'); if (j > 2 && j < 7 && ent > .95) c.set('#1d140d'); if (j >= 7) c.multiplyScalar(.78 + .22 * (1 - k)); col.push(c.r, c.g, c.b); }); }
  const n = prof.length; for (let i = 0; i < GNS; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); gnBol.geometry.dispose(); gnBol.geometry = g;
  const P = [], I = []; for (let i = 0; i <= GNS; i++) { const b = i % GNS * TAU / GNS; for (const k of [.985, 1.035]) { offsetDir(D.p, D.r * k / R, b, _na); gnPt(D, D.r * k, b, czGr(_na) + .006, _nc); P.push(_nc.x, _nc.y, _nc.z); } if (i < GNS) { const a = i * 2; I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); gnBord.geometry.dispose(); gnBord.geometry = e; }
/* un dormeur roulé en boule : le nez dans le ventre, la queue par-dessus */
function gnBoule(o) { const L = [], N = 9; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = -2.5 + u * 3.9, e = .2 + .15 * Math.sin(Math.PI * Math.min(1, u * 1.15)); L.push([sph(e, 11, 8), o.c, M(Math.cos(a) * .3, e * .86, Math.sin(a) * .3)]); } L.push([sph(.3, 10, 7), o.v || o.c, M(0, .2, 0, 1, .8, 1)]);
  const a = 1.75, hx = Math.cos(a) * .33, hz = Math.sin(a) * .33; L.push([sph(.17, 11, 9), o.t || o.c, M(hx - .06, .2, hz - .02, 1.05, .9, 1)], [sph(.09, 9, 7), o.m || o.c, MR(hx - .2, .15, hz - .09, .8, .75, 1.25, 0, -2.1)], [sph(.028, 6, 5), '#15100c', M(hx - .3, .165, hz - .14)]);
  for (const s of [1, -1]) L.push([sph(.055, 7, 6), o.e || o.c, M(hx + .03 + (s > 0 ? .06 : -.05), .335, hz + s * .085, .8, 1, .8)]); L.push([box(.05, .012, .016), '#1b1410', MR(hx - .145, .25, hz + .055, 1, 1, 1, 0, .5)], [box(.05, .012, .016), '#1b1410', MR(hx - .1, .27, hz - .12, 1, 1, 1, 0, .5)]);
  if (o.q) for (let i = 0; i < 5; i++) { const b = 3.5 - i * .33; L.push([sph(.085 - i * .008, 7, 6), o.q, M(Math.cos(b) * (.44 - i * .02), .09, Math.sin(b) * (.44 - i * .02))]); } if (o.x) L.push(...o.x(hx, hz));
  const g = merge(L), P = g.attributes.normal, C = g.attributes.color; for (let i = 0; i < C.count; i++) { const k = .66 + .34 * clamp(P.getY(i) * .75 + P.getX(i) * .2 + .45, 0, 1); C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); } return g; }
const gnDor = (g, n, th) => { const m = mkIM(g, n, new THREE.MeshBasicMaterial({ vertexColors: true })), h = new THREE.InstancedMesh(m.geometry, hullMat(th), n); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; h.count = 0; scene.add(h); hulls.push([m, h]); Z2M.push(m); return m; };
const gnDM = { marmotte: gnDor(gnBoule({ c: '#b5834f', v: '#dcb47e', m: '#e6d3b0', e: '#5a3f2a', q: '#6d4c33' }), 8, .03), ours: gnDor(gnBoule({ c: '#8a5a35', v: '#6f4628', m: '#d9ac7a', e: '#6a4327' }), 2, .028), blaireau: gnDor(gnBoule({ c: '#a0a2a8', v: '#33343a', t: '#f4f1e8', m: '#f4f1e8', e: '#f4f1e8', q: '#cfd1d6', x: (x, z) => [[box(.2, .03, .05), '#232428', MR(x - .1, .335, z + .035, 1, 1, 1, 0, .5)], [box(.2, .03, .05), '#232428', MR(x - .05, .335, z - .1, 1, 1, 1, 0, .5)]] }), 1, .03),
  herisson: gnDor(gnBoule({ c: '#8b6a48', v: '#dcc19a', t: '#dcc19a', m: '#e8d2ae', e: '#b98f62', x: () => Array.from({ length: 46 }, (_, i) => { const a = -2.7 + (i * .618 % 1) * 3.7, f = (i * .37 % 1) * 1.5 + .1, e = .33; return [cone(.022, .13, 4), i % 3 ? '#5f4630' : '#c9a878', new THREE.Matrix4().makeTranslation(Math.cos(a) * .3, .24, Math.sin(a) * .3).multiply(new THREE.Matrix4().makeRotationY(-a)).multiply(new THREE.Matrix4().makeRotationZ(-1.57 + f)).multiply(new THREE.Matrix4().makeTranslation(0, e, 0))]; }) }), 1, .02) };
const gnTaille = { marmotte: .27, ours: .82, blaireau: .4, herisson: .24 };
const gnPai = z3IM(merge([[box(.1, .006, .007), '#ffffff', M(0, 0, 0)]]), 64, 0), gnTan = z3IM(merge([[sph(.3, 14, 8), '#f2f7ff', M(0, -.05, 0, 1.15, .72, 1)], [sph(.2, 10, 7), '#8a6a4a', M(0, -.03, .13, 1.05, .85, .9)], [sph(.135, 10, 8), '#1c130c', M(0, .015, .215, 1.05, .95, .85)], [sph(.05, 6, 5), '#9a9388', M(.2, .01, .2)], [sph(.035, 6, 5), '#b0a898', M(-.2, .01, .21)]]), 2, .014);
const gnFeu = z3IM(merge([[sph(.17, 10, 7), '#8a5a30', M(0, -.03, 0, 1, .62, 1)], ...Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = .05 + .145 * Math.sqrt(i / 34), y = .085 * Math.cos(r / .2 * 1.45); return [cyl(.034, .034, .006, 6), ['#c9762e', '#a8552a', '#d9a04a', '#7d4a2a'][i % 4], MR(Math.cos(a) * r, y, Math.sin(a) * r, 1, 1, .72, .3 + r * 3 * Math.sin(a), a)]; })]), 4, .01);
const gnTasM = z3IM(merge([[sph(.17, 14, 8), '#ffffff', M(0, -.05, 0, 1, .62, 1)], [sph(.05, 7, 5), '#ffffff', M(.15, 0, .05)], [sph(.04, 7, 5), '#eaf3ff', M(-.13, 0, .1)], [sph(.045, 7, 5), '#ffffff', M(-.03, 0, -.16)]]), 5, .01), gnCapM = z3IM(merge([[sph(.1, 10, 7), '#ffffff', M(0, 0, 0, .95, .34, 1.5)], [sph(.05, 8, 5), '#f2f8ff', M(.02, .022, .06, 1, .5, 1.2)]]), 26, .005);
function gnCape(e, y, k = 1) { const n = gnCapM.count; if (!(e.nb > .12) || n >= 26) return; _nM.copy(_zM).multiply(_nT.makeTranslation(0, y, -.01)).multiply(_nT.makeScale(k * (.55 + .45 * e.nb), e.nb * k, k * (.5 + .5 * e.nb))); gnCapM.setMatrixAt(n, _nM); gnCapM.count = n + 1; }
const _nM = new THREE.Matrix4(), _nT = new THREE.Matrix4();
function gnNeige(dt) { const s = ECO.si === 3 && ECO.snow > .5; for (const L of [CZ.walkers, Z2.wolves]) for (const e of L) { if (e.kind && e.kind !== 'deer') continue; const dort = s && !e.moving && (e.kind ? e.st === 'rest' : Z2.pack && Z2.pack.st === 'rest' && !e.pj); if (dort) e.nb = Math.min(1, (e.nb || 0) + dt / 22); else if (e.nb > 0) { if (e.nb > .4) { burst(0, e.p, ['#ffffff', '#eaf4ff'], 7, .7, .9, .8, .05, 3); GN.noter('ebroue', e.p); NEI.giter(e); } e.nb = 0; } } }
 
 
/* --- les biches en cercle, serrées, les têtes dehors, le faon au milieu --- */
function gnSerre(e, dt) { if (!gnFroid() || e.def || e.adieu) return false; const G = e.hc.G; if (!G || !G.M || G.M.length < 3) return false; const j = Math.floor(clk() / DAY + .5 + Math.atan2(e.hc.z, e.hc.x) / TAU); if (G.gj !== j || !G.gc || G.M[0].p.dot(G.gc) < .87) { G.gj = j; const M0 = G.M.find(x => !x.fa && !x.adieu) || e; G.gc = randAround(M0.p, .05, q => okDeer(q) && vgFree(q), 30) || M0.p.clone(); G.gh = randTangent(G.gc); G.gv = 0; }
  const A = G.M.filter(x => !x.fa && !x.adieu && !x.def), i = A.indexOf(e); if (i < 0 && !e.fa) return false; const n = Math.max(3, A.length), r = i < 0 ? .004 : .026 + n * .0042, a = i < 0 ? 0 : i * TAU / n; if (angB(e.p, G.gc) > .5) return false; basis(G.gc); _na.copy(G.gc).addScaledVector(_b1, Math.cos(a) * r).addScaledVector(_b2, Math.sin(a) * r).normalize(); const d = angB(e.p, _na);
  if (e.gnT === undefined || e.gnJ !== j) { e.gnT = 0; e.gnJ = j; e.gnP = 0; } if (!e.gnP && (e.gnT += dt) < 45 && d > .006) { e.st = 'walk'; if (stepToward(e, _na, .013, dt, q => H(q) > .012) || e.done) { e.done = false; if (e.gnT > 6) e.gnP = 1; } return true; }
  if (d < .012) { e.gnP = 2; _nb.copy(e.p).sub(G.gc).addScaledVector(e.p, -e.p.dot(_nb.copy(e.p).sub(G.gc))); if (_nb.lengthSq() > 1e-9) e.head.lerp(_nb.normalize(), Math.min(1, dt * 2)).addScaledVector(e.p, -e.p.dot(e.head)).normalize(); } else e.gnP = e.gnP || 1; e.st = 'rest'; e.moving = 0; if (!G.gv && A.filter(x => x.gnP === 2 && x.gnJ === j).length >= 3) { G.gv = 1; GN.noter('serres', G.gc); } return true; }
/* --- le renard dans la neige : il écoute, s'oriente au nord-nord-est, et plonge ---
   Červený et ses collègues (2011) : 73 % de réussite dans cette direction, 18 % ailleurs. Un compas dans la tête, peut-être. */
const gnNNE = (p, out) => { out.set(0, 1, 0).addScaledVector(p, -p.y).normalize(); _nc.crossVectors(out, p); return out.multiplyScalar(.94).addScaledVector(_nc, .34).normalize(); };
 
const gnU = f => f.pl || 0, gnTang = f => { const u = gnU(f); return u < .16 ? -.8 + 2.35 * Math.pow(u / .16, 1.6) : u < .74 ? 1.55 + .07 * Math.sin(u * 60) : 1.55 * (1 - Math.min(1, (u - .74) / .1)); }, gnSaut = f => { const u = gnU(f); return u < .16 ? Math.sin(Math.PI * u / .16 * .85) * .42 : u < .74 ? .035 : .035 * (1 - Math.min(1, (u - .74) / .1)); };
/* --- les mésanges à longue queue : une ficelle de plumes le jour, une boule sur la branche la nuit --- */
const gnMeM = z3IM(merge([[sph(.03, 10, 8), '#f3e6e2', M(0, .034, 0)], [sph(.026, 9, 7), '#d9a59c', M(0, .038, -.012, 1, .9, 1)], [sph(.022, 9, 7), '#ffffff', M(0, .062, .012)], [box(.008, .006, .034), '#2a2628', M(.013, .079, .004)], [box(.008, .006, .034), '#2a2628', M(-.013, .079, .004)], [cone(.004, .009, 4), '#2a2628', M(0, .06, .036, 1, 1, 1, Math.PI / 2)], [sph(.0034, 5, 4), '#111111', M(.012, .066, .029)], [sph(.0034, 5, 4), '#111111', M(-.012, .066, .029)], [box(.009, .004, .075), '#2a2628', M(0, .03, -.062, 1, 1, 1, -.25)], [box(.016, .003, .05), '#ffffff', M(0, .027, -.05, 1, 1, 1, -.25)]]), GNC.mes, .005), gnMeL = z3IM(merge([[box(.034, .004, .024), '#4a4044', M(.03, 0, 0)]]), GNC.mes, .003), gnMeR = z3IM(merge([[box(.034, .004, .024), '#4a4044', M(-.03, 0, 0)]]), GNC.mes, .003), gnBrM = z3IM(merge([[cyl(.008, .015, 1, 6), '#7a5030', MR(0, 0, .5, 1, 1, 1, Math.PI / 2, 0)]]), 1, .006);
const gnBonA = t => !t.dead && !t.sap && t.amt >= 1.2 && !polar(t.p) && !desertAt(t.p) && !(t.fire > 0);
function gnPlace(T, b, out) { const t = T.tr; if (T.nuit) { const s = T.B.indexOf(b); out.copy(t.p).addScaledVector(T.ax, (.34 * trunkS(t) + .06 + s * .056) / R).normalize(); return czGr(t.p) + .5 * trunkS(t) + .008; } offsetDir(t.p, .2 * trunkS(t) / R, b.a, out); return czGr(t.p) + treeTop(t) * b.v; }
 
function gnVole(G, b, w = 0) { b.p0.copy(b.p); b.y0 = b.y; b.y1 = gnPlace(G, b, b.p1); b.w = w; b.k = 0; b.d = clamp(angB(b.p0, b.p1) / .075, .3, 3.2); }
 
function plAxeLibre(t) { let b = null, bs = -9; for (let i = 0; i < 10; i++) { const a = randTangent(t.p); let m = .3; _nQ.copy(t.p).addScaledVector(a, .06).normalize(); for (const o of trees) if (o !== t && !o.dead) m = Math.min(m, o.p.distanceTo(_nQ)); if (m > bs) { bs = m; b = a; } } return b; }
/* --- le dégel : les gouttes, la neige qui glisse des branches, les perce-neige --- */
const gnPnM = z3IM(merge([[cyl(.0035, .0045, .075, 5), '#5f9a4a', MR(0, .0375, 0, 1, 1, 1, .12, 0)], [box(.007, .06, .004), '#6fae58', MR(.013, .03, 0, 1, 1, 1, .1, .6)], [box(.007, .052, .004), '#6fae58', MR(-.012, .026, .004, 1, 1, 1, -.2, -.5)], [cyl(.002, .002, .02, 4), '#5f9a4a', MR(0, .077, .01, 1, 1, 1, 1.2, 0)], [sph(.0065, 6, 5), '#7fb562', M(0, .073, .019)], ...[0, 1, 2].map(i => [sph(.0085, 6, 5), '#ffffff', MR(Math.cos(i * 2.09) * .006, .06, .019 + Math.sin(i * 2.09) * .006, .8, 1.75, .8, 0, 0)])]), GNC.fleurs * 3, .003);
 
 
function gnGout(q, y) { spawnPart(0, _nb.copy(q).multiplyScalar(y), q, .02, 0, .9, .035, '#9fd8ff', 3.4); }
/* --- la boucle --- */
function gnReset() { GN.on = 0; GN.st = {}; GN.D = []; GN.o = null; GN.k = 0; GN.au = 0; GN.tas = []; GN.ch = -1; TRU.value.set(0, 0, 0, 0); for (const m of [gnBol, gnBord]) m.visible = false; for (const m of [gnPai, gnTan, gnFeu, gnTasM, gnCapM, gnMeM, gnMeL, gnMeR, gnBrM, gnPnM, ...Object.values(gnDM)]) m.count = 0;
  if (AL.M && AL.M.T.length) GN.creuser('marmotte', AL.M.T[0].p, .062, .12); if (AL.B) GN.creuser('blaireau', AL.B.home, .05, .13); const b = Z2.bears.find(b => !b.mere); if (b) GN.creuser('ours', b.hc, 0, .24); for (const g of Z2.hogs) GN.creuser('herisson', g.home, 0, .08, g); GN.recommencerMesures(); GN.fleurs(); GN.on = 1; }
function gnSim(dt) { if (!GN.on || MT.play) return; GN.mesurer(dt); GN.degeler(dt); gnNeige(dt); for (const t of GN.tas) t.t += dt; if (GN.tas.length && GN.tas[0].t > 40) GN.tas.shift();
  if (GN.auroreIci(CZ.vc) > .3) { if ((GN.bt = (GN.bt || 0) + dt) > 4 && !GN.bv) { GN.bv = 1; GN.noter('boreale', CZ.vc); } } else { GN.bt = 0; GN.bv = 0; }
  if (ECO.freeze > .8 && isNight(CZ.vc) && (GN.ct = (GN.ct ?? rnd(8, 20)) - dt) <= 0) { GN.ct = rnd(22, 50); const q = randAround(CZ.vc, .35, q => iced(q), 20); if (q) { czSfx('glacechante', q); GN.noter('glacechante', q); } }
  if (GN.o && GN.k > 0) { const D = GN.o, m = (D.r + .16) / R; for (const L of [Z2.foxes, Z2.flock, Z2.wolves, CZ.walkers, Z2.hogs, Z3.boars, Z3.kids, rabbits]) for (const e of L) { if (e.tan) continue; const d = angB(e.p, D.p); if (d < m) { _na.copy(e.p).sub(D.p); if (_na.lengthSq() < 1e-9) _na.copy(D.h); e.p.addScaledVector(_na.normalize(), dt * .035).normalize(); } } }
  const D = GN.o; if (D && GN.k > .9) { D.vu += dt; if (D.vu > 1.2 && !D.dit) { D.dit = 1; GN.noter('terrier' + D.k, D.p); } if ((GN.coeur -= dt) <= 0) { GN.coeur = Math.min(8, 60 / GND[D.k].bpm); GN.ct0 = 1; czSfx('coeur', D.p); } } else if (D) D.vu = 0; }
 
const _nC = new THREE.Color();
/* --- où la balade s'arrête, ce qu'on lit, et le bouton du menu --- */
 
 
 
function gnVoir() { const L = GN.ouvrables(); if (L.length) { GN.ch = (GN.ch + 1) % L.length; const D = L[GN.ch]; czFollow({ k: 'terrier', p: D.p, o: D, t: GND[D.k].t }); CF7.zd = 15.1; return; } CZ.noteQ.unshift(ECO.si === 3 ? 'L’hiver commence. Chacun rejoint son terrier' : 'Personne ne dort encore. Revenez en hiver'); }
