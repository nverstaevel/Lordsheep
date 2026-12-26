/* ================= v124 : le rendez-vous =================
   Une chose rare par vrai jour, la même toute la journée, annoncée à demi-mot : une fleur qui ne s'ouvre qu'une nuit, un géant de passage, une pluie d'étoiles, un arbre à papillons.
   Rien à gagner, rien à perdre : si on la manque, elle reviendra un autre jour. */
const RDK = [['fleur', 'rdfleur', 'nuit', 'Cette nuit, quelque chose s’ouvrira, une seule fois', '🌙', 'La fleur d’une nuit s’est ouverte. Au matin, il n’en restait rien.'], ['geant', 'rdgeant', 'jour', 'Aujourd’hui, la mer attend quelqu’un de très grand', '🐋', 'Une baleine bleue est passée, avec son petit.'], ['pluie', 'rdpluie', 'nuit', 'Cette nuit, levez les yeux', '🌠', 'Il a plu des étoiles.'], ['papillons', 'rdpapillons', 'jour', 'Aujourd’hui, un arbre aura des ailes', '🦋', 'Des milliers de monarques se sont posés sur le même arbre.']];
class RendezVous extends Systeme {
  on = 0;
  d = 0;
  i = 0;
  t = 0;
  st = 'attend';
  p = null;
  k = 0;
  vu = 0;
  e = 0;
  w = 0;
  lu = 0;
  st2 = {};
  W = [];
  S = [];
  ch = 0;

  constructor() { super('RDV'); }

  recommencer() { this.st = 'attend'; this.t = 0; this.k = 0; this.w = 0; this.ch = 0; this.fait = 0; this.tr = null; this.fh = null; }

  vivre(dt) { if (!enContemplation() || relief.play) return; const j = this.ou ?? rdJour(); if (j !== this.d) { this.d = j; this.i = ((j % RDK.length) + RDK.length) % RDK.length; this.st = 'attend'; this.t = 0; this.k = 0; this.ch = 0; this.w = 0; this.fait = 0; } this.t += dt; const L = this.liste(), nu = L[2] === 'nuit';
  if (!this.ch && this.t > 26 && !sousLaTerre.on) { this.ch = 1; contemplation.noteQ.push(L[3]); }
  if (this.st === 'attend') { if ((this.w -= dt) > 0 || this.t < 40 || this.fait || sousLaTerre.on || plongee.on) return; this.w = 2; if (nu ? Horloge.faitNuit(contemplation.vc) : contemplation.vc.dot(directionDuSoleil) > .3) this.commencer(); return; }
  this.e += dt; const p = this.p, k = L[0], d = Sphere.distance(p, contemplation.vc); let fini = 0;
  if (k === 'fleur') { const n = Horloge.faitNuit(p) && this.e < 80; this.k = clamp(this.k + (n ? dt / 16 : -dt / 12), 0, 1); fini = !n && this.k <= 0; }
  if (k === 'pluie') { p.copy(contemplation.vc); this.k = clamp(this.k + (Horloge.faitNuit(contemplation.vc) && this.e < 70 ? dt / 6 : -dt / 6), 0, 1); fini = this.e > 6 && this.k <= 0; }
  if (k === 'papillons') { this.k = this.e < 66 ? 1 : 1 - (this.e - 66) / 16; if (!this.tr || this.tr.dead) this.e = Math.max(this.e, 66); fini = this.k <= 0; }
  if (k === 'geant') { const a = Math.min(this.e * .0095, this.L); _rd1.copy(p).multiplyScalar(Math.cos(a)).addScaledVector(this.h, Math.sin(a)); this.q = (this.q || new V3()).copy(_rd1); this.g = (this.g || new V3()).copy(this.h).multiplyScalar(Math.cos(a)).addScaledVector(p, -Math.sin(a)); const go = a >= this.L && this.e > 24; for (const w of this.W) { rdDecal(_rd1, this.g, w.o, w.l, w); w.b -= dt; if (w.b <= -9) w.b = 9; const up = !go && w.b < 0; w.r += ((up ? R + .012 * w.s : go ? R - 1.5 : R - .12 * w.s) - w.r) * Math.min(1, dt * .7); w.pi += ((up ? -.03 : go ? .3 : .03) - w.pi) * Math.min(1, dt * .8); if (up && !w.f) { w.f = 1; const hd = w.p.clone().addScaledVector(this.g, .05 * w.s).normalize(); lancerGerbe(0, hd, ['#ffffff', '#e6f6ff', '#d4ecfa'], w.s > 1 ? 46 : 16, .35, w.s > 1 ? 4.6 : 2.6, 2, .11, 1.6); Sons.bruit('souffle', w.p); if (w.s > 1) Sons.bruit('whale', w.p); } if (!up) w.f = 0; } fini = go && this.e > 26 && this.W[0].r < R - 1.3; }
  if (d < (k === 'geant' ? .4 : .3) && this.k > .4 || k === 'geant' && this.q && Sphere.distance(this.q, contemplation.vc) < .4) { this.vu += dt; if (this.vu > 4 && !this.lu) { this.lu = 1; const q = contemplation.vc.clone(); this.st2[k] = 1; contemplation.evenement(L[1], q); Carnet.remarquer(L[1], q); if (store.get('czRdv') !== this.d) { store.set('czRdv', this.d); memoireDePlanete.noter(L[4], L[5]); } Sons.bruit('chime', q); } } if (fini) this.finir(); }

  dessiner(rdt, now) { const la = enContemplation() && !relief.play && this.st === 'la' && !(sousLaTerre.k >= 1), k = la ? this.liste()[0] : '', p = this.p; let n = 0, m = 0; rdTi.count = rdCo.count = rdBM.count = 0; rdHa.visible = false; rdEt.visible = false;
  if (k === 'fleur') { const o = this.k * this.k * (3 - 2 * this.k), g = Planete.rayonDuSol(p), S = 1.35, he = this.fh || (this.fh = Sphere.capAuHasard(p)), w = .05 * leVent * Math.sin(now * 1.5); Dessin.repereEn(p, he, g - .004, S, w, w * .6); rdTi.setMatrixAt(0, _zM); rdTi.count = 1; const bx = _rd1.setFromMatrixColumn(_zM, 0).normalize().clone(), by = _rd2.setFromMatrixColumn(_zM, 1).normalize().clone(), bz = _rd3.setFromMatrixColumn(_zM, 2).normalize().clone(), c = new V3().copy(p).multiplyScalar(g - .004).addScaledVector(by, .205 * S);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r * .19, op = clamp(o * 1.5 - r * .22, 0, 1), an = 1.45 - op * [1.62, 1.12, .62][r] + .02 * Math.sin(now * 1.1 + i), l = S * [.105, .092, .072][r] * (.55 + .45 * op); _rd1.copy(bx).multiplyScalar(Math.cos(a)).addScaledVector(bz, Math.sin(a)); _rd2.copy(_rd1).multiplyScalar(Math.cos(an)).addScaledVector(by, Math.sin(an)); _rd1.crossVectors(by, _rd2).normalize(); _rd3.crossVectors(_rd2, _rd1); _zM.makeBasis(_rd1, _rd3, _rd2).scale(_rd3.set(l, l, l)).setPosition(c); rdPet.setMatrixAt(n++, _zM); }
    _zM.makeScale(S * (.4 + .9 * o), S * (.4 + .9 * o), S * (.4 + .9 * o)).setPosition(_rd1.copy(c).addScaledVector(by, .014)); rdCo.setMatrixAt(0, _zM); rdCo.count = 1; rdCo.instanceMatrix.needsUpdate = rdTi.instanceMatrix.needsUpdate = true; rdHa.visible = o > .05; rdHa.position.copy(c).addScaledVector(by, .02); const s = (.55 + .06 * Math.sin(now * 1.4)) * o * (positionDeVue.d > 15 ? 2.4 : 1); rdHa.scale.set(s, s, 1); rdHa.material.opacity = .6 * o; if (o > .8 && Math.random() < rdt * 1.3) lancerParticule(2, _rd1.copy(c).addScaledVector(by, .03), p, .12, .25, 2.6, .018, '#fff2b8', -.05); }
  if (k === 'geant') for (const w of this.W) if (w.p) { Dessin.repereEn(w.p, this.g, w.r, w.s, w.pi + .02 * Math.sin(now * .7 + w.o * 40)); rdBM.setMatrixAt(rdBM.count++, _zM); rdBM.instanceMatrix.needsUpdate = true; }
  if (k === 'papillons' && this.tr) { const T = this.tr, h0 = Planete.rayonDuSol(T.p), top = Dessin.cime(T), ra = .3 * T.s, ce = h0 + top * .58, pa = this.e - 66, pt = _rd1.copy(T.p).applyAxisAngle(_rd2.set(0, 1, 0), 0).clone(), hx = this.B[0].h, hz = new V3().crossVectors(pt, hx); for (const b of this.B) { const u = clamp((this.e - b.d) / 9, 0, 1); if (u <= 0) continue; const f = pa > b.u * 7 ? clamp((pa - b.u * 7) / 8, 0, 1) : 0; if (f >= 1) continue; const v = f > 0 ? 1 - f : u, e = 1 - v * v * (3 - 2 * v), vo = e > .004, x = ra * 1.04 * b.q * Math.cos(b.a), z = ra * 1.04 * b.q * Math.sin(b.a), y = ce + ra * 1.06 * b.y, si = f > 0 ? 1 : -1;
      const L = si * e * 3.4 * (1 + .25 * b.v), X = x + L + e * .55 * Math.sin(now * .9 + b.w * 3), Z = z + e * 1.3 * Math.sin(now * .55 + b.w * 2 + e * 4) * (.4 + b.v), Y = y + e * (.35 + .5 * b.u) + e * .16 * Math.sin(now * 5 + b.w * 5); _rd1.copy(pt).multiplyScalar(Y).addScaledVector(hx, X).addScaledVector(hz, Z); _rd2.copy(_rd1).normalize(); if (vo) _rd3.copy(hx).multiplyScalar(1).addScaledVector(hz, Math.cos(now * .55 + b.w * 2)); else { _rd2.set(0, 0, 0).addScaledVector(hx, x).addScaledVector(hz, z).addScaledVector(pt, ra * b.y + .05).normalize(); _rd3.copy(pt); } const bat = vo ? .25 + .95 * Math.abs(Math.sin(now * 9 + b.w * 7)) : .15 + 1.15 * Math.pow(.5 + .5 * Math.sin(now * 1.2 + b.a * .5), 2), l = _rd1.length(); _rd3.addScaledVector(_rd2, -_rd3.dot(_rd2)).normalize(); const S = 1.25 + .4 * b.v; for (const s of [1, -1]) { const c = Math.cos(bat), q = Math.sin(bat) * s; _zx.crossVectors(_rd2, _rd3); _zy.copy(_rd2).multiplyScalar(c).addScaledVector(_zx, -q); _zx.multiplyScalar(c).addScaledVector(_rd2, q); _zM.makeBasis(_zx, _zy, _rd3).scale(_zS.set(S, S, S)).setPosition(_rd1); (s > 0 ? rdA1 : rdA2).setMatrixAt(m, _zM); } m++; } rdA1.instanceMatrix.needsUpdate = rdA2.instanceMatrix.needsUpdate = true; }
  rdPet.count = n; if (n) rdPet.instanceMatrix.needsUpdate = true; rdA1.count = rdA2.count = m;
  if (k === 'pluie' && this.k > 0 && !plongee.on) { const P = rdEG.attributes.position.array, C = rdEG.attributes.color.array; camera.getWorldDirection(_rd1); _rd2.copy(camera.position).normalize(); const ra = _rd3.copy(_rd2).multiplyScalar(.9).addScaledVector(vieNocturne.k > .5 ? nordDeLaVue : camera.up, .5).normalize().clone(); let vis = 0; for (const [i, o] of rdTraits.entries()) { if ((o.t += rdt) > o.d) { o.on = Math.random() < this.k; o.t = -rnd(0, 2.2); o.d = rnd(.5, 1.1); o.l = rnd(2.5, 7); o.v = rnd(12, 26); o.a.copy(_rd1).multiplyScalar(48).add(_ci1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(26)); o.h.copy(o.a).normalize().sub(ra); o.h.addScaledVector(_ci1.copy(o.a).normalize(), -o.h.dot(_ci1)).normalize(); } const j = i * 6, u = o.t / o.d; if (!o.on || o.t < 0) { P.fill(0, j, j + 6); C.fill(0, j, j + 6); continue; } vis++; _ci1.copy(o.a).addScaledVector(o.h, o.v * o.t).add(camera.position); _ci2.copy(_ci1).addScaledVector(o.h, -o.l * Math.min(1, u * 3)); P[j] = _ci1.x; P[j + 1] = _ci1.y; P[j + 2] = _ci1.z; P[j + 3] = _ci2.x; P[j + 4] = _ci2.y; P[j + 5] = _ci2.z; const a = Math.sin(Math.PI * u) * this.k; C[j] = a; C[j + 1] = a * .97; C[j + 2] = a * .88; C[j + 3] = C[j + 4] = 0; C[j + 5] = a * .06; } rdEG.attributes.position.needsUpdate = rdEG.attributes.color.needsUpdate = true; rdEt.visible = vis > 0 && Horloge.partDeNuit(_rd2) > .3; } }

  raconter(L) { if (this.st !== 'la' || this.liste()[0] === 'pluie') return; const k = this.liste()[0]; L.push({ k: 'rendezvous', p: k === 'geant' ? this.q || this.p : this.p, o: k === 'geant' ? this.W[0] : this, t: this.texte() }); }

  signaler(L) { if (this.st !== 'la') return; const k = this.liste()[0]; if (k !== 'pluie') L.push({ k: 'rendezvous', p: k === 'geant' ? this.q || this.p : this.p, d: { fleur: 12.7, geant: 16, papillons: 14 }[k], w: 60 }); }

  liste() { return RDK[this.i]; }

  lieu() { const k = this.liste()[0], vc = contemplation.vc, nu = this.liste()[2] === 'nuit', ici = q => nu ? Horloge.faitNuit(q) && q.dot(directionDuSoleil) > -.75 && _rd3.copy(directionDuSoleil).cross(q).y < 9 : q.dot(directionDuSoleil) > .4;
  if (k === 'pluie') return Horloge.faitNuit(vc) ? vc.clone() : null;
  if (k === 'fleur') { const ok = q => ici(q) && Planete.altitude(q) > NIVEAU_DES_TERRES + .004 && !Planete.estEnneige(q) && ['foret', 'jungle', 'herbe', 'savane'].includes(Planete.pays(q)) && rsOk(q) && !Sphere.plusProche(rochers, q, .03, () => 1) && !Sphere.plusProche(arbres, q, .045, t => !t.dead); return Sphere.autourDe(vc, .5, ok, 200) || Sphere.chercherLieu(ok, 1200); }
  if (k === 'papillons') { const L = arbres.filter(t => !t.dead && !t.sap && t.amt >= 1.6 && ici(t.p) && !Planete.estEnneige(t.p) && Planete.pays(t.p) !== 'mangrove'); L.sort((a, b) => b.p.dot(vc) + b.s * .08 - a.p.dot(vc) - a.s * .08); if (!L[0]) return null; this.tr = L[0]; return L[0].p.clone(); }
  const es = this.es = (this.es || 0) + 1, la = es > 6 ? .05 : es > 3 ? .08 : .13, pf = es > 3 ? -.03 : -.045; let b = null, bs = es > 3 ? 0 : 4; for (let i = 0; i < 260; i++) { const q = i < 160 ? Sphere.decaler(vc, rnd(.1, 1.1), rnd(0, TAU), _rd1) : _rd1.copy(Sphere.lieuAuHasard()); if (Planete.altitude(q) > pf - .012 || Planete.estGelee(q) || !ici(q)) continue; const h = Sphere.capAuHasard(q); let n = 0; for (; n < 12; n++) { _rd2.copy(q).multiplyScalar(Math.cos(n * .07)).addScaledVector(h, Math.sin(n * .07)); if (Planete.altitude(_rd2) > pf || Planete.estGelee(_rd2) || Planete.altitude(Sphere.decaler(_rd2, la, n * 2.1, _rd3)) > -.02 || Planete.altitude(Sphere.decaler(_rd2, la, n * 2.1 + 3, _rd3)) > -.02) break; } const s = n + q.dot(vc) * 3; if (n > (es > 6 ? 2 : 4) && s > bs) { bs = s; b = q.clone(); this.h = h.clone(); this.L = n * .07; } } return b; }

  commencer() { const p = this.lieu(); if (!p) { this.w = 4; return; } Object.assign(this, { st: 'la', p, e: 0, k: 0, vu: 0, lu: 0 }); const k = this.liste()[0];
  if (k === 'geant') this.W = [{ s: 1.9, o: 0, l: 0, r: R - .8, pi: 0, b: 3 }, { s: .95, o: -.055, l: .06, r: R - .75, pi: 0, b: 5 }];
  if (k === 'papillons') { const h = Sphere.capAuHasard(p), r = meGraine(Math.round(p.x * 9e3) | 0); this.B = Array.from({ length: rdNP }, (_, i) => { const a = r() * TAU, y = r() * 1.5 - .45; return { a, y, q: Math.sqrt(Math.max(.05, 1 - y * y)), d: i * 34 / rdNP + r() * 3, u: r(), v: r(), w: r() * 6, h }; }); }
  contemplation.noteQ.push({ fleur: 'Une fleur s’ouvre, quelque part dans la nuit', geant: 'Quelqu’un de très grand remonte respirer', pluie: 'Les étoiles tombent. Touchez le ciel, au ras de l’herbe', papillons: 'Un arbre se couvre d’ailes' }[k]); }

  finir() { this.st = 'attend'; this.k = 0; this.w = this.vu > 4 ? 1e9 : 25; if (this.vu > 4) this.fait = 1; }

  texte() { return ({ fleur: this.k > .8 ? 'Elle ne s’ouvre que cette nuit' : 'Un bouton blanc se défait lentement', geant: 'Une baleine bleue, le plus grand animal qui ait jamais vécu, et son petit', papillons: 'Des monarques, posés par centaines sur le même arbre' })[this.liste()[0]]; }
}
var rendezVous = new RendezVous();
const _rd1 = new V3(), _rd2 = new V3(), _rd3 = new V3(), rdJour = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const rdPet = Forme.enNombre((() => { const g = Forme.sphere(1, 6, 4); g.scale(.2, .035, .5); g.translate(0, 0, .5); return Forme.assembler([[g, '#fffdf4', Forme.place(0, 0, 0)]]); })(), 34), rdTi = Forme.enNombre(Forme.assembler([[Forme.cylindre(.006, .009, .2, 6), '#4f8a48', Forme.place(0, .1, 0)], [Forme.sphere(.05, 6, 4), '#5c9c50', Forme.place(.045, .05, 0, 1.1, .16, .45, 0, 0, .5)], [Forme.sphere(.05, 6, 4), '#67a858', Forme.place(-.045, .085, .01, 1.1, .16, .45, 0, .4, -.5)], [Forme.sphere(.045, 6, 4), '#5c9c50', Forme.place(0, .03, .045, .45, .16, 1.1, -.4, 0, 0)], [Forme.sphere(.014, 7, 5), '#7cb46a', Forme.place(0, .2, 0)]]), 1), rdCo = Forme.enNombre(Forme.sphere(.011, 8, 6), 1, new THREE.MeshBasicMaterial({ color: '#ffe9a0' })), rdHa = glowSprite('#fff4d0'); if (!rdHa.parent) scene.add(rdHa); rdHa.visible = false;
/* la baleine bleue : longue, plate, mouchetée, la queue large */
const rdBG = Forme.assembler([[Forme.sphere(.1, 18, 12), '#5f86a8', Forme.place(0, 0, .12, 1, .82, 3.1)], [Forme.sphere(.093, 16, 10), '#b9cedc', Forme.place(0, -.018, .19, .98, .74, 2.3)], [Forme.sphere(.062, 12, 9), '#5f86a8', Forme.place(0, .006, -.2, .9, .8, 2.9)], [Forme.sphere(.05, 10, 6), '#54789a', Forme.place(.075, .004, -.4, 1.7, .17, .75, 0, .5, 0)], [Forme.sphere(.05, 10, 6), '#54789a', Forme.place(-.075, .004, -.4, 1.7, .17, .75, 0, -.5, 0)], [Forme.sphere(.02, 8, 6), '#54789a', Forme.place(0, .055, -.2, .3, 1, 1.2, .5, 0, 0)], [Forme.sphere(.04, 9, 6), '#54789a', Forme.place(.12, -.035, .2, 1.7, .2, .7, 0, .6, -.3)], [Forme.sphere(.04, 9, 6), '#54789a', Forme.place(-.12, -.035, .2, 1.7, .2, .7, 0, -.6, .3)], [Forme.sphere(.016, 8, 5), '#48698a', Forme.place(0, .083, .27, 1, .5, 1.4)], [Forme.sphere(.009, 7, 5), '#17120e', Forme.place(.079, -.004, .3)], [Forme.sphere(.009, 7, 5), '#17120e', Forme.place(-.079, -.004, .3)], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [Forme.sphere(.012, 6, 4), '#8fb0c8', Forme.place(.05 * Math.sin(i * 2.4), .066 + .012 * Math.cos(i * 2.4), .24 - i * .035, 1.1, .4, 1.3)])]), rdBM = Forme.enNombre(rdBG, 2);
/* les monarques : deux ailes qui battent */
const rdNP = SUR_TELEPHONE ? 150 : 260, rdAG = s => Forme.assembler([[Forme.sphere(.02, 6, 3), '#f08a24', Forme.place(s * .019, 0, .007, 1, .08, .85, 0, s * .4, 0)], [Forme.sphere(.016, 6, 3), '#f5a03c', Forme.place(s * .015, 0, -.014, 1, .08, .8, 0, -s * .3, 0)], [Forme.sphere(.007, 5, 3), '#2a1812', Forme.place(s * .036, .0005, .015, 1, .3, 1.3)], [Forme.sphere(.0032, 5, 3), '#1c1210', Forme.place(0, 0, 0, 1, 1, 5)]]), rdA1 = Forme.enNombre(rdAG(1), rdNP), rdA2 = Forme.enNombre(rdAG(-1), rdNP);
for (const m of [rdPet, rdTi, rdBM, rdA1, rdA2]) Z2M.push(m);
/* la pluie d'étoiles : des traits qui partent tous du même point du ciel */
const rdEG = new THREE.BufferGeometry(), rdEN = 26; rdEG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rdEN * 6), 3)); rdEG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rdEN * 6), 3)); const rdEt = new THREE.LineSegments(rdEG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthWrite: false, ...LUEUR })); rdEt.frustumCulled = false; rdEt.visible = false; scene.add(rdEt);
const rdTraits = Array.from({ length: rdEN }, () => ({ t: 9, a: new V3(), h: new V3(), v: 1, l: 1, d: 1 }));

/* ---------- choisir le lieu ---------- */
 
 
 
 
function rdDecal(p, g, av, la, w) { _rd2.crossVectors(p, g).normalize(); w.p = (w.p || new V3()).copy(p).addScaledVector(g, av).addScaledVector(_rd2, la).normalize(); }

/* ---------- les fils des voyages : seulement si on les demande, et avec leur nom ---------- */
const RDF = { guepierroute: ['orange', 'la route des guêpiers'], poussiere: ['sable', 'la poussière du désert, qui nourrit la jungle'], cocovoyage: ['vert', 'le voyage d’une noix de coco'], arbresaumon: ['rose', 'la remontée des saumons'], sternetour: ['bleu', 'le tour du monde des sternes'] };
$('czpFi').addEventListener('click', () => { const v = rendezVous.fil = !rendezVous.fil; $('czpFi').setAttribute('aria-pressed', v ? 'true' : 'false'); $('czpFiV').textContent = v ? 'visible' : 'caché'; if (!v) return; const L = filsDuMonde.L.filter(l => filsDuMonde.su(l) && RDF[l.k]); if (!L.length) { contemplation.noteQ.unshift('Aucun fil encore : ils apparaissent quand on a croisé des voyageurs'); return; } if (sousLaTerre.on) sousLaTerre.sortir(); if (vieNocturne.on) vieNocturne.sortir(); Regard.suivre(null); confortDeVue.zd = 30; contemplation.idle = 0; contemplation.noteQ.unshift(...L.map(l => 'Fil ' + RDF[l.k][0] + ' : ' + RDF[l.k][1])); });

/* ---------- dessiner ---------- */
 
 
rendezVous.brancher();
