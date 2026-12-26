/* ================= v151 : la neige =================
   Elle ne tombe pas partout pareil et ne part pas partout le même jour. Elle s'entasse derrière les arbres, coiffe les pierres, garde le dessin des pas et des corps ;
   au redoux, les pentes tournées vers le soleil verdissent d'abord, les branches lâchent leur paquet, les glaçons s'égouttent. Et les bruants des neiges roulent sur les champs blancs comme une vague. */
class VoleeDeBruants extends Animal {}
class NeigeEtBetes extends Systeme {
  h = 0;
  t = 0;
  ft = 0;
  T = [];
  G = [];
  P = [];
  B = null;
  V = null;
  st = {};
  c = 0;

  constructor() { super('NEI'); }

  recommencer() { this.h = 0; this.T = []; this.G = []; this.P = []; this.B = this.V = null; this.st = {}; for (const m of neAll) m.count = 0; }

  vivre(dt) { if (relief.play) return; const vc = contemplation.vc, hiv = ecosysteme.si === 3, sn = ecosysteme.snow, tombe = hiv && Planete.pleut(vc);
  const cib = hiv ? clamp(.25 + ecosysteme.f * .55, 0, .8) : 0; this.h += (cib - this.h) * Math.min(1, dt / 40) + (tombe ? dt / 26 : 0); this.h = clamp(this.h, 0, Math.min(1, sn * 1.15)); const h = this.h; if (h < .02 && !this.V && !this.G.length) { this.T.length = 0; this.B = null; this.P.length = 0; return; }
  for (const g of this.G) g.t += dt * (tombe ? 4 : 1); if (this.G.length && this.G[0].t > 90) this.G.shift(); for (const p of this.P) p.t += dt; if (this.P.length && (this.P[0].t > 80 || h < .05)) this.P.shift();
  if ((this.t -= dt) <= 0) { this.t = .8; this.T = arbres.filter(t => !t.dead && t.amt >= 1 && !t.sap && t.p.dot(vc) > .86 && !Planete.estDesert(t.p)).sort((a, b) => b.p.dot(vc) - a.p.dot(vc)).slice(0, NEC.t); const doux = ecosysteme.si === 0 || vc.dot(directionDuSoleil) > .55;
    for (const t of this.T) { t.nei = clamp((t.nei || 0) + (Planete.pleut(t.p) ? .05 : hiv ? .012 : 0) * h, 0, 1); if (t.nei > .35 && Math.random() < (doux ? .02 : .003) + (leVent > 1.4 ? .012 : 0) + ((t.shk || 0) > .2 ? .5 : 0)) this.paquet(t); }
    if (h > .5 && positionDeVue.d < 17) this.noterVu('neprofonde', vc); if (ecosysteme.si === 0 && sn < .75 && sn > .15) this.noterVu('nefonte', vc);
    if (!this.B && relief.on && h > .35 && Math.random() < .012) { for (let i = 0; i < 14; i++) { const q = Sphere.decaler(vc, rnd(.02, .28), rnd(0, TAU), new V3()); if (Planete.altitude(q) > .09 && Planete.pente(q) > .35) { this.rouler(q); break; } } }
    if (hiv && h > .3 && !this.V) { if ((this.c -= .8) <= 0) { this.c = 12; for (let i = 0; i < 24; i++) { const q = Sphere.decaler(vc, rnd(.05, .16), rnd(0, TAU), new V3()); if (Planete.altitude(q) > NIVEAU_DES_TERRES && Planete.altitude(q) < .09 && Planete.convientAuxCerfs(q) && !Planete.estDesert(q) && !arbres.some(t => t.p.dot(q) > Math.cos(.022))) { this.arriver(q); break; } } } } }
  const B = this.B; if (B) { B.t += dt; if (B.st === 'roule') { const d = neBas(B.p, _neA); if (!d || B.t > 26 || Planete.altitude(B.p) < NIVEAU_DES_TERRES + .002) { B.st = 'pose'; B.t = 0; if (B.s > .12) this.noterVu('neboule', B.p); lancerGerbe(0, B.p, neBlanc, 8, .8, 1.2, .8, .05, 3); } else { B.h.lerp(d, Math.min(1, dt * 5)).addScaledVector(B.p, -B.h.dot(B.p)).normalize(); B.v = Math.min(.03, B.v + dt * .011); B.p.addScaledVector(B.h, B.v * dt).normalize(); B.a += B.v * dt * R / Math.max(.03, B.s * .5); B.s = Math.min(.3, B.s + B.v * dt * 1.6); if ((B.tr = (B.tr || 0) - dt) <= 0) { B.tr = .12; betesDesPays.prints.push({ p: B.p.clone(), h: B.h.clone(), t: 0, life: 70, c: '#b4c6de', s: B.s * 9, g: 'rond', b: false }); } } } else { B.s = Math.max(0, B.s - dt * (h < .2 ? .02 : .001)); if (B.s <= .02 || B.t > 160) this.B = null; } }
  if (this.V) this.voler(dt); }

  dessiner(rdt, now) { for (const m of neAll) if (m !== neTas && m !== neCha && m !== neGla) m.count = 0; const h = this.h, vc = contemplation.vc; if (relief.play || positionDeVue.d > 24) { neTas.count = neCha.count = neGla.count = 0; return; }
  if ((this.ft -= rdt) <= 0) { this.ft = .3; let n = 0, r = 0, g = 0; if (h > .04) { for (const t of this.T) { if (n >= NEC.t) break; if (Regard.estCache(t.p)) continue; const v = neVent(t.p), k = clamp(h * 1.3 - .25 * ((t.r * 3.1) % 1), 0, 1); if (k > .05) { const d = .1 * Dessin.hauteurDuTronc(t) + .1; _neB.copy(t.p).addScaledVector(v, d / R).normalize(); if (Planete.altitude(_neB) > NIVEAU_DES_TERRES) { Dessin.repereEn(_neB, v, Planete.rayonDuSol(_neB) - .012, 1); _neM.copy(_zM); _neM.scale(_zS.set(.3 + .16 * t.s * k, .15 * k * t.s, .42 * t.s * k + .1)); neTas.setMatrixAt(n++, _neM); } }
        /* les glaçons : au redoux, sous les branches */
        if ((ecosysteme.si === 0 || ecosysteme.freeze > .5 && (t.r * 9.1) % 1 < .5) && g < NEC.g - 3) { const T = Dessin.cime(t), n3 = 3; for (let i = 0; i < n3; i++) { const a = t.r * 5 + i * 2.1, q = Sphere.decaler(t.p, T * .21 / R, a, _neB); Dessin.repereEn(q, v, Planete.rayonDuSol(t.p) + T * .37, (.7 + .5 * ((i * .37 + t.r) % 1)) * Math.min(1, h * 2.4)); neGla.setMatrixAt(g++, _zM); } if (t.p.dot(vc) > .985 && t.p.dot(directionDuSoleil) > .2 && Math.random() < .12) contemplation.drift.push({ n: Sphere.decaler(t.p, T * .21 / R, t.r * 5, new V3()), r: Planete.rayonDuSol(t.p) + T * .28, t: 0, wind: _neA.set(0, 0, 0).clone(), ph: 0, spin: 0, fall: 1.5, size: .018, col: '#d8f0ff', life: .5 }); } }
      for (const p of this.P) { const k = Math.min(1, p.t * 3) * clamp((80 - p.t) / 20, 0, 1) * Math.min(1, h * 3); if (k < .03) continue; Dessin.repereEn(p.p, neVent(p.p), Planete.rayonDuSol(p.p) - .008, 1); _neM.copy(_zM); _neM.scale(_zS.set(p.s, p.s * .5 * k, p.s)); neTas.setMatrixAt(n++, _neM); }
      const by = neRB(); for (const o of rochers) { if (r >= NEC.r) break; if (o.dead || o.amt < 1 || o.p.dot(vc) < .88 || Regard.estCache(o.p)) continue; const k = .42 + Math.min(o.amt, 3) * .3, s = 1.6 * o.s * k, y = R * (1 + o.h) + by * s; upright(o.p, y - .3 * by * s * (1.02 - .1 * h), s * by * 1.18, s * by * (.12 + .26 * h), s * by * 1.02, o.r); neCha.setMatrixAt(r++, m4); } }
    neTas.count = n; neCha.count = r; neGla.count = g; for (const m of [neTas, neCha, neGla]) m.instanceMatrix.needsUpdate = true; }
  { let n = 0; for (const g of this.G) { const k = clamp((90 - g.t) / 25, 0, 1) * Math.min(1, ecosysteme.snow * 2); if (k < .03 || g.p.dot(vc) < .8) continue; Dessin.repereEn(g.p, Dessin.tourDeFace(g.p, g.h), Planete.rayonDuSol(g.p) + .006, 1); _zM.scale(_zS.set(g.s * .8 * k, 1, g.s * 1.25 * k)); neGit.setMatrixAt(n++, _zM); } neGit.count = n; neGit.instanceMatrix.needsUpdate = true; }
  const B = this.B; if (B && B.s > .02) { Dessin.repereEn(B.p, Dessin.tourDeFace(B.p, B.h), Planete.rayonDuSol(B.p) + B.s * .42, B.s); Dessin.attacher(_neM, _zM, 0, 0, 0, B.a, 0, 0); Dessin.ajouter(neBou, _neM); neBou.instanceMatrix.needsUpdate = true; }
  const V = this.V; if (V && V.p.dot(vc) > .85 && positionDeVue.d < 19) { const vol = V.st === 'vient' ? 1 - ss3(clamp(V.t / 4.5, 0, 1)) : V.st === 'part' ? ss3(clamp(V.t / 4, 0, 1)) : V.st === 'tourne' ? Math.sin(Math.PI * clamp(V.t / 5, 0, 1)) : 0, z = V.st === 'part' ? clamp((5 - V.t) / 1.2, .01, 1) : V.st === 'vient' ? clamp(V.t / 1, .01, 1) : 1; _neB.crossVectors(V.p, V.h).normalize(); const Bx = _neB.clone(), q = new V3();
    for (const o of V.O) { const tw = vol * (.05 + .018 * Math.sin(o.ph * 3)), an = o.ph * 2 + now * 1.9; q.copy(V.p).addScaledVector(Bx, o.x + tw * Math.cos(an)).addScaledVector(V.h, o.z + tw * Math.sin(an) + (V.st === 'part' ? V.t * V.t * .006 : V.st === 'vient' ? -.02 * vol : 0)).normalize(); const y = o.y + vol * (.75 + .3 * Math.sin(o.ph * 5 + now * 1.3)) + .035 * Math.sin(Math.PI * o.hop), air = y > .04 && o.hop < .01 || vol > .06; _neA.copy(V.h); if (vol > .06) _neA.copy(Bx).multiplyScalar(-Math.sin(an)).addScaledVector(V.h, Math.cos(an)); else _neA.applyAxisAngle(V.p, o.a * (o.sa > 0 ? 0 : 1)); _neA.addScaledVector(q, -_neA.dot(q)).normalize(); Dessin.repereEn(q, _neA, Planete.rayonDuSol(q) + y, 1.45 * z, air ? -.1 : o.hop > 0 ? 0 : .55 * Math.max(0, Math.sin(now * 5 + o.ph * 7)) * (Math.sin(now * .7 + o.ph) > 0 ? 1 : 0)); _neM.copy(_zM); Dessin.ajouter(neOis, _neM); const f = air ? .85 * Math.sin(now * 24 + o.ph * 9) : 0; for (const k of [1, -1]) { Dessin.attacher(_neN, _neM, k * .009, .024, .001, 0, k > 0 ? (air ? 0 : -1.45) : Math.PI + (air ? 0 : 1.45), air ? f : -.25); Dessin.ajouter(neAil, _neN); } }
    neOis.instanceMatrix.needsUpdate = neAil.instanceMatrix.needsUpdate = true; } }

  raconter(L) { if (positionDeVue.d > 18) return; if (this.V) L.push({ k: 'bruant', p: this.V.p, t: this.V.st === 'sol' ? 'Les derniers passent devant, et la bande roule sur la neige' : 'Des flocons qui remontent : ce sont des bruants des neiges' }); if (this.B) L.push({ k: 'boule', p: this.B.p, t: this.B.st === 'roule' ? 'Une boule de neige descend, et grossit en chemin' : 'La boule s’est arrêtée là. Elle attendra le printemps' }); for (const g of this.G) L.push({ k: 'gite', p: g.p, t: 'Quelqu’un a dormi ici. L’herbe est encore tiède' }); }

  signaler(L) { if (this.V && this.V.st === 'sol') L.push({ k: 'bruant', p: this.V.p, d: 12.6, w: 5 }); if (this.B && this.B.st === 'roule') L.push({ k: 'boule', p: this.B.p, d: 13.4, w: 5 }); }

  noterVu(s, p) { this.st[s] = (this.st[s] || 0) + 1; if (p.dot(contemplation.vc) < .955 || caracteres.vus['ne' + s] > caracteres.t - 100) return; caracteres.vus['ne' + s] = caracteres.t; contemplation.evenement(s, p); Carnet.remarquer(s, p); }

  /* la place d'une bête qui a dormi sous la neige : un ovale d'herbe, encore tiède */
  giter(e) { if (this.G.length > 12) this.G.shift(); this.G.push({ p: e.p.clone(), h: (e.h || e.head || Sphere.capAuHasard(e.p)).clone(), s: e.kind === 'deer' ? .2 : .17, t: 0 }); this.noterVu('negite', e.p); }

  paquet(t) { t.nei = 0; t.shk = Math.max(t.shk || 0, .55); const h = Dessin.cime(t), q = Sphere.decaler(t.p, rnd(.012, .022), rnd(0, TAU), new V3()); for (let i = 0; i < (SUR_TELEPHONE ? 6 : 11); i++) contemplation.drift.push({ n: Sphere.decaler(q, rnd(0, .008), rnd(0, TAU), new V3()), r: Planete.rayonDuSol(q) + h * rnd(.45, .75), t: 0, wind: _neA.set(0, 0, 0).clone(), ph: rnd(0, 9), spin: 1, fall: rnd(.9, 1.5), size: rnd(.05, .1), col: '#ffffff', life: 1.1 }); this.P.push({ p: q, t: 0, s: rnd(.13, .2), d: h * .4 }); if (this.P.length > 16) this.P.shift(); this.noterVu('nepaquet', t.p); if (!this.B && relief.on && Planete.pente(q) > .3) this.rouler(q); }

  /* la boule : elle ne sait pas qu'elle grossit */
  rouler(p) { this.B = { p: p.clone(), h: Sphere.capAuHasard(p), s: .05, v: .004, a: 0, st: 'roule', t: 0 }; }

  arriver(q) { const h = Sphere.capAuHasard(q); this.V = new VoleeDeBruants({ p: q.clone(), h, st: 'vient', t: 0, vie: rnd(60, 95), peur: 0, O: Array.from({ length: NEC.v }, (_, i) => ({ x: rnd(-.02, .02), z: rnd(-.022, .022), y: 0, u: 1, ph: rnd(0, 9), t: rnd(0, 2), hop: 0, a: rnd(0, TAU) })) }); }

  voler(dt) { const V = this.V, L = V.O; V.t += dt; V.vie -= dt; const fin = V.vie < 0 || Horloge.faitNuit(V.p) || this.h < .12 || V.p.dot(contemplation.vc) < .8;
  if (V.st === 'vient') { if (V.t > 4.5) { V.st = 'sol'; V.t = 0; } } else if (V.st === 'part') { if (V.t > 5) this.V = null; return; }
  else { /* un prédateur, un gros animal : toute la bande se lève et se repose plus loin */ let P = null; for (const X of [betes.foxes, betes.wolves, contemplation.walkers, betes.flock]) for (const e of X) if (e.p.dot(V.p) > Math.cos(.032)) { P = e; break; } if (P && V.t > 3 || fin) { V.st = fin ? 'part' : 'tourne'; V.t = 0; this.noterVu('neflocons', V.p); } }
  if (V.st === 'tourne') { if (!V.tg) for (let i = 0; i < 12 && !V.tg; i++) { const q = Sphere.decaler(V.p, rnd(.05, .1), rnd(0, TAU), new V3()); if (Planete.altitude(q) > NIVEAU_DES_TERRES && Planete.convientAuxCerfs(q)) V.tg = q; } if (V.tg) { _neA.copy(V.tg).addScaledVector(V.p, -V.tg.dot(V.p)); if (_neA.length() > .003) { V.h.lerp(_neA.normalize(), Math.min(1, dt * 2)).addScaledVector(V.p, -V.h.dot(V.p)).normalize(); V.p.addScaledVector(V.h, .024 * dt).normalize(); } } if (V.t > 5) { V.st = 'sol'; V.t = 0; V.tg = null; } return; }
  if (V.st !== 'sol') return; _neB.copy(V.p).addScaledVector(V.h, .03).normalize(); if (!Planete.convientAuxCerfs(_neB) || Planete.altitude(_neB) < NIVEAU_DES_TERRES) V.h.applyAxisAngle(V.p, dt * 1.4); else V.p.addScaledVector(V.h, .0016 * dt).normalize();
  let zm = 9, w = null, zM = -9, vole = 0; for (const o of L) { zM = Math.max(zM, o.z); if (o.sa > 0) vole++; else if (o.z < zm) { zm = o.z; w = o; } }
  if (w && vole < 3 && (V.sa = (V.sa || 0) - dt) <= 0) { V.sa = rnd(.3, .8); w.sa = 1; w.z0 = w.z; w.z1 = Math.min(.03, zM + rnd(.004, .009)); }
  for (const o of L) { if (o.sa > 0) { o.sa -= dt / 1.15; const k = 1 - Math.max(0, o.sa); o.z = o.z0 + (o.z1 - o.z0) * ss3(k); o.y = .19 * Math.sin(Math.PI * k); if (o.sa <= 0) { o.sa = 0; o.y = 0; this.noterVu('nevague', V.p); } continue; } o.z -= .0016 * dt; if (o.z < -.034) o.z = -.034; o.t -= dt; if (o.t <= 0) { o.t = rnd(.5, 2.4); o.hop = 1; o.a = rnd(-.7, .7); } o.hop = Math.max(0, o.hop - dt * 4); } }
}
const neigeEtBetes = new NeigeEtBetes();
const NEC = SUR_TELEPHONE ? { t: 50, r: 30, g: 60, v: 10 } : { t: 90, r: 50, g: 110, v: 16 }, _neA = new V3(), _neB = new V3(), _neM = new THREE.Matrix4(), _neN = new THREE.Matrix4();
const neTas = Forme.enNombre(Forme.assembler([[new THREE.SphereGeometry(.5, 12, 5, 0, TAU, 0, Math.PI / 2), '#f7faff', Forme.place(0, 0, 0, 1, 1, 1)], [new THREE.SphereGeometry(.36, 10, 4, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.place(.05, .01, -.34, 1, .8, 1.15)]]), NEC.t + 20);
const neCha = Forme.enNombre(Forme.assembler([[new THREE.SphereGeometry(.5, 11, 5, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.place(0, 0, 0)], [new THREE.SphereGeometry(.3, 8, 4, 0, TAU, 0, Math.PI / 2), '#eef5ff', Forme.place(.26, -.06, .1, 1, .7, 1)]]), NEC.r);
const neGla = Forme.enNombre(Forme.assembler([[Forme.cone(.0075, .062, 5), '#d5ecff', Forme.place(0, -.031, 0, 1, 1, 1, Math.PI)], [Forme.cone(.0055, .036, 5), '#f0f9ff', Forme.place(.013, -.018, .004, 1, 1, 1, Math.PI)]]), NEC.g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .86 }));
const neGit = Forme.enNombre(Forme.assembler([[new THREE.CircleGeometry(.5, 14), '#b9cbe2', Forme.place(0, 0, 0, 1, 1, 1, -Math.PI / 2)], [new THREE.CircleGeometry(.34, 12), '#9fbf7d', Forme.place(0, .004, 0, 1, 1, 1, -Math.PI / 2)]]), 14), neBou = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.5, 12, 9), '#ffffff', Forme.place(0, 0, 0)], [Forme.sphere(.12, 6, 5), '#dfeaf8', Forme.place(.32, .28, .12)], [Forme.sphere(.1, 6, 5), '#dfeaf8', Forme.place(-.3, -.1, .33)]]), 4, .012);
/* le bruant des neiges : blanc dessous, roux sur la tête, le bout des ailes noir */
const neOis = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.0165, 9, 6), '#ffffff', Forme.place(0, .02, 0, .82, .82, 1.35)], [Forme.sphere(.0115, 8, 6), '#e9c49a', Forme.place(0, .031, .0165)], [Forme.cone(.0036, .0095, 5), '#e8a53a', Forme.place(0, .03, .0295, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.0021, 5, 4), '#17151a', Forme.place(.0072, .0335, .0235)], [Forme.sphere(.0021, 5, 4), '#17151a', Forme.place(-.0072, .0335, .0235)], [Forme.boite(.009, .0025, .02), '#2a2730', Forme.place(0, .02, -.0275)], [Forme.sphere(.012, 7, 5), '#b98a5e', Forme.place(0, .0265, -.004, .8, .5, 1.3)], [Forme.cylindre(.0012, .0012, .012, 4), '#2a2730', Forme.place(.005, .006, .002)], [Forme.cylindre(.0012, .0012, .012, 4), '#2a2730', Forme.place(-.005, .006, .002)]]), NEC.v, .0018), neAil = Forme.enNombre(Forme.assembler([[Forme.boite(.021, .0022, .017), '#ffffff', Forme.place(.0105, 0, 0)], [Forme.boite(.012, .0023, .013), '#22202a', Forme.place(.026, 0, -.002)]]), NEC.v * 2);
const neAll = [neTas, neCha, neGla, neGit, neBou, neOis, neAil], neBlanc = ['#ffffff', '#eaf4ff', '#dbe9fb'];
 
const neVent = p => _neA.copy(cielDesClimats.ax || _neA.set(0, 1, 0)).cross(p).normalize();
 
 
 
function neBas(p, out) { let b = null, m = Planete.altitude(p) - .0002; for (let i = 0; i < 10; i++) { const q = Sphere.decaler(p, .006, i * .628, _neB), h = Planete.altitude(q); if (h < m) { m = h; b = (b || new V3()).copy(q); } } return b && out.copy(b).addScaledVector(p, -b.dot(p)).normalize(); }
 
/* ---------- les bruants : ceux de derrière passent devant, et toute la bande roule ---------- */
 
 
 
let _neRB = 0; function neRB() { if (!_neRB) { const g = rockMesh.geometry; g.computeBoundingBox(); _neRB = g.boundingBox.max.y; } return _neRB; }
neigeEtBetes.brancher();
