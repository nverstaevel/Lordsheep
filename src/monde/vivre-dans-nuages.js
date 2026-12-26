/* ================= v212 : vivre dans les nuages =================
   Touchez un nuage : on monte à travers le blanc, et l'on ressort au-dessus. La mer de nuages glisse dessous, les martinets passent, les oies tirent leur trait. Un doigt posé, et l'on redescend. */
class DansLesNuages extends Systeme {
  on = 0;
  k = 0;
  auto = 0;
  t = 0;
  L = null;
  r = 0;
  vx = 0;
  cd = 240;
  st = {};
  O = null;
  v0 = 0;

  constructor() { super('VOU'); }

  recommencer() { this.on = 0; this.k = 0; this.cd = 240; }

  vivre(dt) { if (!enContemplation() || relief.play) return; if (!this.on) { this.cd -= dt; if (this.cd <= 0 && contemplation.balade && contemplation.idle > 40 && this.estLibre() && !Planete.pleut(contemplation.vc) && !(BLEon())) { this.cd = rnd(420, 700); this.entrer(null, rnd(38, 55)); } return; } this.t += dt; if (this.auto && this.t > this.auto) this.sortir(); }

  dessiner(rdt, now) { this.cacher(this.k >= .5); for (const m of vouTout) m.count = 0; if (this.k < .4) return; if (!this.L) { this.L = []; for (let i = 0; i < vouN; i++) this.L.push(this.naitre({ i }, 0)); for (const c of this.L) c.k = 1; const s = ecosysteme.si, oie = s === 2 || s === 0 && ecosysteme.f < .5; this.O = { oie, L: Array.from({ length: oie ? 9 : 8 }, (_, i) => ({ i, ph: rnd(0, 9), a: rnd(0, TAU) })) }; this.noter(oie ? 'vouoies' : 'voumart', faceAuCiel); this.noter('vounuage', faceAuCiel); }
  const e = faceAuCiel.dot(directionDuSoleil), j = Sphere.adoucir(-.18, .22, e), or = Sphere.adoucir(-.2, .02, e) * Sphere.adoucir(.45, .1, e); _vuK.setRGB(lerp(.2, 1, j) + .1 * or, lerp(.25, 1, j) - .13 * or, lerp(.42, 1.02, j) - .24 * or); const dt = enPause ? 0 : rdt;
  for (const c of this.L) { const d = _vu1.copy(c.p).sub(faceAuCiel).dot(nordDeLaVue); if (d < -.28 || Sphere.distance(c.p, faceAuCiel) > 1) this.naitre(c, 1); c.k = Math.min(1, c.k + dt / 3); orages.vitesse(c.p, _vu2); c.p.addScaledVector(_vu2, dt * .0025).normalize(); const rr = vouR + Math.max(0, (this.g || 0) - vouR - 1.35) + c.y + .05 * Math.sin(now * .2 + c.i), a = c.p.dot(faceAuCiel), s = c.s * (.15 + .85 * c.k) * Sphere.adoucir(.02, .16, Math.acos(Math.min(1, a))); Dessin.repereEn(c.p, Dessin.tourDeFace(c.p, c.h), rr, s * 1.25); _vuM.copy(_zM); Dessin.ajouter(vouP[c.i % 3], _vuM, _vuK); }
  /* les compagnons */
  const O = this.O, si = _vu3.crossVectors(faceAuCiel, nordDeLaVue).normalize().clone(); for (const o of O.L) { let x, z, y, h = nordDeLaVue, bat, rl = 0, pi = 0; if (O.oie) { const g = o.i % 2 ? 1 : -1, n = Math.ceil(o.i / 2); x = .8 + g * n * .17 + .5 * Math.sin(now * .07); z = 2.9 - n * .2 + .6 * Math.sin(now * .05 + 1); y = -.12 + .05 * Math.sin(now * .8 + o.ph) + .15 * Math.sin(now * .06); bat = .55 * Math.sin(now * 5.2 + o.i * .55); } else { const a = o.a + now * (.55 + .08 * (o.i % 3)) * (o.i % 2 ? 1 : -1), r = 1 + .35 * Math.sin(now * .3 + o.ph); x = Math.cos(a) * r * 1.35; z = 2.7 + Math.sin(a) * r; y = -.15 + .3 * Math.sin(now * .7 + o.ph); h = _vu1.copy(si).multiplyScalar(-Math.sin(a)).addScaledVector(nordDeLaVue, Math.cos(a)).multiplyScalar(o.i % 2 ? 1 : -1).clone(); rl = (o.i % 2 ? 1 : -1) * .5; pi = -.2 * Math.cos(now * .7 + o.ph); bat = Math.sin(now * 1.1 + o.ph) > .1 ? .8 * Math.sin(now * 24 + o.ph) : -.08; }
    const p = _vu2.copy(faceAuCiel).multiplyScalar(Math.max(this.r, this.g || 0)).addScaledVector(si, -x).addScaledVector(nordDeLaVue, z), rr = p.length() + y; p.normalize(); const q = p.clone(); Dessin.repereEn(q, Dessin.tourDeFace(q, h), rr - .55, O.oie ? .95 : 1.15, pi, rl); _vuM.copy(_zM); Dessin.ajouter(O.oie ? vouG : vouC, _vuM, _vuK); [1, -1].forEach((k, i) => { Dessin.attacher(_zM, _vuM, 0, .008, .01, 0, 0, k * bat); Dessin.ajouter((O.oie ? vouB : vouA)[i], _zM, _vuK); }); }
  for (const m of vouTout) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; contemplation.evenement(k, p); Carnet.remarquer(k, p); }

  estLibre() { return enContemplation() && commence && !chargement.on && !this.on && this.k <= 0 && !plongee.on && plongee.k <= 0 && !vieNocturne.on && vieNocturne.k <= 0 && !sousLaTerre.on && !relief.play && !guideDiscret.on && !anneeEntiere.on && !confortDeVue.fol && !document.body.classList.contains('photo'); }

  entrer(p, auto) { if (!this.estLibre()) return false; Object.assign(this, { on: 1, auto: auto || 0, t: 0, L: null, O: null, vx: 0, dit: 0, r: vouR + 1.35 }); if (p) { Regard.viser(p); } Regard.suivre(null); confortDeVue.zd = null; contemplation.idle = 0; Sons.bruit('flap', faceAuCiel); return true; }

  sortir() { if (!this.on) return false; this.on = 0; contemplation.idle = 0; confortDeVue.zd = 15.5; return true; }

  /* le doigt a-t-il touché un nuage ? */
  taper(x, y) { if (this.on) return this.t > 1 && this.sortir(); if (!this.estLibre() || positionDeVue.d < 13.2 || x === undefined) return false; for (const s of averses) { if (s.dead || !s.g || !s.g.visible || s.p.dot(contemplation.vc) < .3) continue; s.g.getWorldPosition(_vu1); const d = _vu1.distanceTo(camera.position), q = _vu1.project(camera); if (q.z > 1) continue; const r = .85 * (s.g.scale.x || 1) * innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360) * d); if (Math.hypot((q.x * .5 + .5) * innerWidth - x, (.5 - q.y * .5) * innerHeight - y) < r * .85) return this.entrer(s.p.clone(), 0); } return false; }

  tournerDe(sx, sy) { contemplation.idle = 0; nordDeLaVue.applyAxisAngle(faceAuCiel, sx * .9).addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize(); this.r = clamp(this.r + sy * 1.4, vouR + 1, vouR + 2.4); }

  naitre(c, n) { for (let i = 0; i < 12; i++) { const a = n ? rnd(-1.15, 1.15) : rnd(0, TAU), d = n ? rnd(.62, .95) : Math.sqrt(Math.random()) * .9, w = _vu3.copy(nordDeLaVue).applyAxisAngle(faceAuCiel, a); c.p = faceAuCiel.clone().multiplyScalar(Math.cos(d)).addScaledVector(w, Math.sin(d)).normalize(); if (!this.L || !this.L.some(o => o !== c && Sphere.distance(o.p, c.p) < .045)) break; } c.y = rnd(-.3, .02); c.s = rnd(.6, 1.1) * (Math.random() < .15 ? 1.4 : 1); c.h = Sphere.capAuHasard(c.p); c.k = 0; return c; }

  cadrer(rdt) { if (!enContemplation() || relief.play) { this.on = 0; this.k = 0; } this.k = clamp(this.k + (this.on ? 1 : -1) * rdt / 3.4, 0, 1); const el = $('vouV'), b = Math.pow(Math.sin(Math.PI * clamp((this.k - .12) / .76, 0, 1)), 2); if (this.k <= 0) { if (this.b) { this.b = 0; el.style.display = 'none'; document.body.classList.remove('vou'); } return; } if (!this.b) { this.b = 1; this.g = 0; el.style.display = 'block'; document.body.classList.add('vou'); } const nu = Horloge.faitNuit(faceAuCiel) ? .45 : 1; el.style.opacity = (b * .96).toFixed(3); el.style.filter = nu < 1 ? 'brightness(.45)' : '';
  const v = .0085; if (this.on && !enPause) { _vu1.copy(faceAuCiel); faceAuCiel.addScaledVector(nordDeLaVue, v * rdt).normalize(); nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize(); nordDeLaVue.applyAxisAngle(faceAuCiel, .012 * Math.sin(this.t * .13) * rdt); Regard.relireLesAngles(); positionDeVue.tth = null; }
  const k = this.k < .5 ? 0 : 1; /* la bascule se fait au plus blanc */ this.vu = k; if (!k) { const up = this.k * 2; camera.position.multiplyScalar(1 - .1 * up * up); return; } const mo = 1 - Sphere.adoucir(.5, 1, this.k), so = Math.max(Planete.rayonDuSol(faceAuCiel), Planete.rayonDuSol(_vu3.copy(faceAuCiel).addScaledVector(nordDeLaVue, .14).normalize()), Planete.rayonDuSol(_vu3.copy(faceAuCiel).addScaledVector(nordDeLaVue, .28).normalize())) + 2.5; this.g = this.g ? this.g + (so - this.g) * Math.min(1, rdt * .7) : so; const r = Math.max(this.r, this.g) - 1.2 * mo; camera.position.copy(faceAuCiel).multiplyScalar(r); const p = .4 - .15 * mo; _vu1.copy(nordDeLaVue).multiplyScalar(Math.cos(p)).addScaledVector(faceAuCiel, -Math.sin(p)); camera.up.copy(faceAuCiel); camera.lookAt(_vu2.copy(camera.position).add(_vu1)); contemplation.vc.copy(faceAuCiel); }

  /* les nuages d'en bas s'effacent quand on est parmi ceux d'en haut */
  cacher(v) { if (!!this.ca === v && !v) return; this.ca = v; for (const s of averses) if (s.body) s.body.visible = !v; if (v) { klCap.visible = czRain.visible = mtoLG.visible = mtoVo.visible = mtoIm.visible = mtoMu.visible = mtoTr.visible = false; czDriftM.count = 0; for (const s of averses) if (s.rain) s.rain.visible = s.snow.visible = false; } }
}
const dansLesNuages = new DansLesNuages();
const _vu1 = new V3(), _vu2 = new V3(), _vu3 = new V3(), _vuK = new THREE.Color(), _vuM = new THREE.Matrix4();
const vouN = SUR_TELEPHONE ? 141 : 210, vouR = R + 1.95, vouP = [0, 1, 2].map(s => { const L = [], r = meGraine(77 + s * 13); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r(), d = i ? .3 + r() * .38 : 0, q = i ? .22 + r() * .2 : .42; L.push([Forme.sphere(q, 9, 7), '#ffffff', Forme.place(Math.cos(a) * d * 1.35, q * .28 + r() * .06, Math.sin(a) * d, 1.15, .62, 1)]); } const g = Forme.assembler(L), P = g.attributes.position, C = g.attributes.color; if (C) for (let i = 0; i < P.count; i++) { const y = clamp((P.getY(i) + .12) / .42, 0, 1), k = .7 + .3 * y; C.setXYZ(i, k * .97, k * .985, k + .02); } return Forme.enNombre(g, Math.ceil(vouN / 3), Forme.matiereBD({ color: '#ffffff', vertexColors: true })); });
const vouC = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.034, 9, 7), '#3a3d4c', Forme.place(0, 0, 0, .8, .72, 2.3)], [Forme.sphere(.022, 7, 6), '#3a3d4c', Forme.place(0, .004, .062, .9, .85, 1)], [Forme.boite(.012, .005, .07), '#3a3d4c', Forme.place(.012, 0, -.1, 1, 1, 1, 0, -.2)], [Forme.boite(.012, .005, .07), '#3a3d4c', Forme.place(-.012, 0, -.1, 1, 1, 1, 0, .2)], [Forme.sphere(.015, 6, 5), '#ece6da', Forme.place(0, -.01, .06)]]), 9, .003), vouA = [1, -1].map(k => Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.05, 8, 5), '#343746', Forme.place(k * .06, 0, .008, 1.5, .1, .55, 0, k * .3)], [Forme.sphere(.05, 8, 5), '#2b2e3b', Forme.place(k * .155, 0, -.032, 1.7, .08, .36, 0, k * .62)]]), 9, .003));
const vouG = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.05, 9, 7), '#a8987f', Forme.place(0, 0, 0, .8, .75, 1.9)], [Forme.cylindre(.011, .014, .1, 6), '#5a4a3c', Forme.place(0, .012, .125, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.018, 7, 6), '#5a4a3c', Forme.place(0, .016, .18, .9, .9, 1.25)], [Forme.cone(.008, .028, 5), '#e0913a', Forme.place(0, .013, .21, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.032, 7, 5), '#f4f0e8', Forme.place(0, -.004, -.075, .8, .6, 1)]]), 9, .004), vouB = [1, -1].map(k => Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.09, 9, 5), '#9a8a74', Forme.place(k * .1, 0, 0, 1.25, .09, .55)], [Forme.sphere(.07, 8, 5), '#5a4c42', Forme.place(k * .23, 0, -.018, 1.4, .08, .45, 0, k * .25)]]), 9, .004));
const vouTout = [...vouP, vouC, ...vouA, vouG, ...vouB]; for (const m of vouTout) Z2M.push(m);
document.body.insertAdjacentHTML('beforeend', '<div id="vouV" aria-hidden="true" style="position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle,#fff,#eef4fb);opacity:0;z-index:3;display:none"></div>');
 
 
 
 
 
/* la mer de nuages : un tapis roulant, ce qui passe derrière renaît devant */
 
 
const BLEon = () => typeof heureBleue === 'object' && !!heureBleue.on;
 
 
 
dansLesNuages.brancher();
addEventListener('keydown', e => { if (e.key === 'Escape' && dansLesNuages.on && !document.querySelector('.czov:not([hidden])')) { e.stopImmediatePropagation(); e.preventDefault(); dansLesNuages.sortir(); } }, true);
