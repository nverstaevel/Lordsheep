/* ================= v237 : la mer s'en va =================
   Les marées ne vivaient que sur cinq grèves. Maintenant tout le rivage se découvre : la mer recule, laisse des mares, des rides, une ligne d'algues et de bois.
   Alors les huîtriers arrivent, en noir et blanc, le bec orange ; ils sondent, trottent, sondent encore. Et quand l'eau revient ils reculent d'un pas, puis d'un autre, puis s'envolent. */
class Huitrier extends Animal {}
const MRN = SUR_TELEPHONE ? { m: 46, l: 60, h: 6, f: 90 } : { m: 84, l: 120, h: 9, f: 150 };
class Marees extends Systeme {
  on = 1;
  i = 0;
  C = [];
  M = [];
  L = [];
  B = [];
  O = [];
  st = {};
  S = null;
  e = 'loin';
  t = 0;
  ct = 0;
  vu = {};
  u = 0;
  n0 = 0;

  constructor() { super('MRE'); }

  recommencer() { Object.assign(this, { i: 0, C: [], L: [], B: [], S: null, e: 'loin', t: 0, st: {}, vu: {}, rn: null, n0: 0 }); }

  vivre(dt) { if (!this.on || relief.play || !enContemplation() || !memoireDePlanete.on || !littoral.pret || !littoral.ch) return; if (this.i < 4200) return this.chercher(); const n = littoral.n; this.t += dt; this.n0 += (n - this.n0) * Math.min(1, dt * .5); const monte = n > this.n0 + .0004;
  if ((this.ct -= dt) <= 0) { this.ct = 2.2; const nuit = this.S && this.S.p.dot(directionDuSoleil) < -.02; if (this.e === 'loin' && this.t > 12 && n < -.014 && !monte) { const m = this.poste(); if (m) { this.cap = rnd(0, TAU); const de = Sphere.decaler(m.p, .62, this.cap, new V3()); this.B = Array.from({ length: MRN.h }, (_, i) => { const p = Sphere.decaler(de, .012 * i, i * 2.4, new V3()); return new Huitrier({ i, p, h: Sphere.capAuHasard(p), y: 1.5, w: 0, st: 'vole', t: 0, ph: rnd(0, 9), sc: rnd(.92, 1.08), hd: 0, fo: 0, v: 0, ai: rnd(0, 6) }); }); this.versLe('vient', m); Sons.bruit('pepie', m.p); } }
    else if (this.e === 'mange') { if (this.S.p.dot(contemplation.vc) < .3) { this.B = []; this.e = 'loin'; this.t = 0; } else if (nuit || n > -.004) { this.cap = rnd(0, TAU); if (monte) this.noterVu('mrretour', this.S.p); this.versLe('part', null); Sons.bruit('flap', this.S ? this.S.p : contemplation.vc); } else if (this.t > 4 && !monte) this.noterVu('mrhuitrier', this.S.p); } }
  if (n < -.02) { const m = Sphere.plusProche(this.C, contemplation.vc, .09, m => m.y > n + .006); if (m) this.noterVu('mrmare', m.p); }
  let vol = 0; for (const b of this.B) { b.t -= dt; if (b.st === 'vole') { b.u += dt; const u = clamp(b.u / b.du, 0, 1), e = u * u * (3 - 2 * u); if (u < 1) vol++; else { if (this.e === 'part') continue; b.st = 'mange'; b.t = rnd(0, 1); b.y = 0; b.p.copy(b.va); continue; } _me1.copy(b.p); b.p.copy(b.de).lerp(b.va, e).normalize(); _me2.copy(b.p).sub(_me1).addScaledVector(b.p, -_me2.dot(b.p)); if (_me2.lengthSq() > 1e-12) b.h.lerp(_me2.normalize(), Math.min(1, dt * 5)); b.y = lerp(b.y0, this.e === 'part' ? 1.7 : 0, Sphere.adoucir(this.e === 'part' ? 0 : .35, this.e === 'part' ? .5 : 1, u)) + .35 * Math.sin(Math.PI * Math.min(1, u * 1.1)); b.pi = this.e === 'vient' ? -.5 * Sphere.adoucir(.86, .97, u) : -.25 * (1 - Sphere.adoucir(0, .3, u)); b.v = 1; b.h.addScaledVector(b.p, -b.p.dot(b.h)).normalize(); continue; }
    b.pi = 0; const noie = mrH(b.p) < n + .0035; if (noie || !b.tg && b.t <= 0) { const q = mrPas(this.S, n); if (q) { b.tg = q; b.st = 'mange'; b.pique = 0; } b.t = rnd(1.4, 3); if (noie && !b.tg) b.p.addScaledVector(_me1.copy(this.S.g), dt * .02).normalize(); }
    let v = 0; if (b.tg) { _me1.copy(b.tg).addScaledVector(b.p, -b.p.dot(b.tg)); const d = _me1.length(); if (d < .0025) { b.tg = null; b.t = rnd(1.6, 4.2); b.pique = 1; } else { _me1.divideScalar(d); b.h.lerp(_me1, Math.min(1, dt * 7)).addScaledVector(b.p, -b.p.dot(b.h)).normalize(); v = Math.min(.02 + (noie ? .014 : 0), d * 4); b.p.addScaledVector(b.h, v * dt).normalize(); } } b.v += (v / .02 - b.v) * Math.min(1, dt * 8); b.w += v * dt * 820; }
  for (let i = 0; i < this.B.length; i++) for (let j = i + 1; j < this.B.length; j++) { const a = this.B[i], b = this.B[j]; if (a.st !== 'mange' || b.st !== 'mange') continue; const d = Sphere.distance(a.p, b.p); if (d > 1e-5 && d < .021) { _me1.copy(a.p).sub(b.p).multiplyScalar((.021 - d) / d * Math.min(.5, dt * 4)); a.p.add(_me1).normalize(); b.p.sub(_me1).normalize(); } }
  if (this.e === 'vient' && !vol) { this.e = 'mange'; this.t = 0; } else if (this.e === 'part' && !vol) { this.e = 'loin'; this.t = 0; this.B = []; this.S = null; } }

  dessiner(rdt, now) { for (const m of mrAll) m.count = 0; if (!this.on || relief.play || !enContemplation() || positionDeVue.d > 23 || vieNocturne.k > .5) return; const n = littoral.n, cv = Math.cos(clamp(.18 + (positionDeVue.d - 12) * .05, .3, .62));
  for (const m of this.C) { const vu = m.p.dot(contemplation.vc) > cv, v = vu && !Planete.estGelee(m.p) ? Sphere.adoucir(.0015, .008, m.y - n) : 0; m.k += (v - m.k) * Math.min(1, rdt * 1.6); if (m.k < .02 || !vu) continue; const y = R + m.y + .004; Dessin.repereEn(m.p, m.h, y - .046 * m.s - .004, m.s * (.82 + .18 * m.k), 0, 0, 0, .9); Dessin.ajouter(mrVase, _zM, _meK.set(Planete.estDesert(m.p) ? '#b98a5c' : '#b99a70')); Dessin.repereEn(m.p, m.h, y + .0045 * m.k, m.s * m.k); Dessin.ajouter(mrEau, _zM); for (let i = 0; i < m.b; i++) { Sphere.decaler(m.p, m.s * 1.02 / R, m.a + i * 2.5, _me1); Dessin.repereEn(_me1, m.h, Math.max(y, R + mrH(_me1)) - .002, .75 + .5 * m.s * 8 * .5); Dessin.ajouter(mrCai, _zM); } }
  if (positionDeVue.d < 19) for (const l of this.L) { if (l.p.dot(contemplation.vc) < cv || Planete.estGelee(l.p) || Planete.estEnneige(l.p)) continue; Dessin.repereEn(l.p, l.h, Planete.rayonDuSol(l.p) + .001, l.s * 1.25); Dessin.ajouter(mrLai, _zM); }
  for (const b of this.B) { if (!b.vp) b.vp = b.p.clone(); Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 12)); if (b.vp.dot(contemplation.vc) < .55) continue; const sol = b.st === 'mange', f = b.pique && sol && !b.tg ? Math.max(0, Math.sin(now * 5.2 + b.ph)) ** 2 : 0; b.fo += ((sol ? 1 : 0) - b.fo) * Math.min(1, rdt * 6); b.hd += ((sol ? b.tg ? .25 : .55 + .75 * f : -.05) - b.hd) * Math.min(1, rdt * 14); b.ry = b.ry === undefined ? Planete.rayonDuSol(b.vp) : b.ry + (Planete.rayonDuSol(b.vp) - b.ry) * Math.min(1, rdt * (sol ? 12 : 2.5));
    Dessin.repereEn(b.vp, b.h, b.ry + b.y + .004 * Math.abs(Math.sin(b.w)) * b.v * (sol ? 1 : 0), 1.62 * b.sc, (sol ? .22 * f : 0) + (b.pi || 0), sol ? .05 * Math.sin(b.w) * b.v : 0); _meA.copy(_zM); Dessin.ajouter(mrCo, _meA); Dessin.attacher(_meB, _meA, 0, .078, .026, b.hd, 0, 0); Dessin.ajouter(mrTe, _meB); b.ai += rdt * (b.pi ? 17 : 12); const a = lerp(.15 + .75 * Math.sin(b.ai), -.1, b.fo); for (const k of [1, -1]) { Dessin.attacher(_meB, _meA, k * .018, .072 - .008 * b.fo, -.004, 0, (k > 0 ? 0 : Math.PI) + k * 1.42 * b.fo, a * (1 - b.fo) + (b.fo > .5 ? -.12 : 0)); Dessin.ajouter(mrAi, _meB); } }
  for (const m of mrAll) if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  raconter(L) { if (positionDeVue.d > 18) return; if (this.e === 'mange' && this.B[0]) L.push({ k: 'huitrier', p: this.B[0].p, o: this.B[0], t: 'Des huîtriers. Le bec orange sait où chercher' }); const m = Sphere.plusProche(this.C, contemplation.vc, .05, m => m.k > .6); if (m) L.push({ k: 'lieu', p: m.p, o: m, t: 'Une mare laissée par la mer. Elle reviendra la chercher' }); }

  signaler(L) { if (this.e === 'mange' && this.B[0]) L.push({ k: 'huitrier', p: this.B[0].p, d: 12.8, w: 14 }); }

  toucher(p) { if (this.e === 'mange' && this.S && Sphere.distance(p, this.S.p) < .1 && this.t > 2) { this.cap = rnd(0, TAU); this.versLe('part', null); Sons.bruit('flap', p); } }

  noterVu(k, p) { this.st[k] = (this.st[k] || 0) + 1; if (p.dot(contemplation.vc) < .965 || positionDeVue.d > 19 || this.vu[k] > caracteres.t) return; this.vu[k] = caracteres.t + 170; contemplation.evenement(k, p); Carnet.remarquer(k, p); }

  /* chercher le rivage, un peu à chaque pas : rien ne bloque, et la planète ne change pas */
  chercher() { const N = 4200, rn = this.rn || (this.rn = meGraine((memoireDePlanete.m && memoireDePlanete.m.seed || 7) + 237)), ex = [mangrove.on && mangrove.c, grandsFonds.on && grandsFonds.c].filter(Boolean); for (let j = 0; j < 70 && this.i < N; j++, this.i++) { const i = this.i, y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996323; if (Math.abs(y) > .84) continue; _me1.set(Math.cos(a) * r, y, Math.sin(a) * r); const h = Planete.altitude(_me1); if (h > .012 || h < -.016) continue; if (Planete.estMouille(_me1, .035) || ex.some(c => Sphere.distance(c, _me1) < .22) || littoral.E.some(S => Sphere.distance(S.c, _me1) < .17)) continue;
    const g = _me2.set(0, 0, 0); for (let k = 0; k < 8; k++) { Sphere.decaler(_me1, .035, k * .7854, _me3); g.addScaledVector(_me3.sub(_me1), clamp(Planete.altitude(Sphere.decaler(_me1, .035, k * .7854, new V3())), -.03, .03)); } g.addScaledVector(_me1, -g.dot(_me1)); if (g.lengthSq() < 1e-14) continue; g.normalize(); const G = g.clone(), q = _me1.clone(), va = (c, w) => { const p = q.clone(); for (let k = 0; k < 26; k++) { const x = mrH(p); if (Math.abs(x - c) < w) return p; p.addScaledVector(G, clamp((c - x) * .12, -.012, .012)).normalize(); } return null; };
    const p1 = va(-.012 - .02 * rn(), .003); if (p1 && this.C.length < 420 && !this.C.some(m => Sphere.distance(m.p, p1) < .024 + .05 * ((i * .618) % 1))) this.C.push({ p: p1, h: Sphere.capTire(p1, rn), y: mrH(p1), s: .045 + .085 * rn() * rn(), k: 0, b: rn() < .5 ? 1 : 2, a: rn() * TAU, g: G }); if (i % 2 === 0) { const p2 = va(.026 + .008 * rn(), .003); if (p2 && this.L.length < 700) this.L.push({ p: p2, h: new V3().crossVectors(G, p2).normalize(), s: .8 + .8 * rn() }); } } }

  poste() { let b = null, bs = 0; for (const m of this.C) { const d = m.p.dot(contemplation.vc); if (d < .86 || m.p.dot(directionDuSoleil) < .06 || m.y < littoral.n + .003) continue; let v = 0; for (const o of this.C) if (o !== m && Sphere.distance(o.p, m.p) < .11 && o.y > littoral.n + .003) v++; const s = (v + 1) * (d - .84); if (s > bs) { bs = s; b = m; } } return b; }

  versLe(st, m) { this.e = st; this.t = 0; this.S = m; for (const b of this.B) { b.de = b.p.clone(); b.y0 = b.y; b.va = m ? mrPas(m, littoral.n) || m.p.clone() : Sphere.decaler(b.p, .75, this.cap + rnd(-.03, .03), new V3()); b.u = -b.i * .05 - rnd(0, .05); b.du = Math.max(2.6, Sphere.distance(b.de, b.va) * 7.5); b.st = 'vole'; b.tg = null; } }
}
const marees = new Marees();
const _me1 = new V3(), _me2 = new V3(), _me3 = new V3(), _meK = new THREE.Color(), _meA = new THREE.Matrix4(), _meB = new THREE.Matrix4();
 
const mrVase = Forme.enNombreAvecContour((() => { const g = Forme.assembler([[Forme.cylindre(1, 1.14, .1, 17), '#ffffff', Forme.place(0, 0, 0)]]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); if (r > .2) { const k = 1 + .16 * Math.sin(a * 2 + 1) + .09 * Math.sin(a * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } return g; })(), MRN.m, .0001);
const mrEau = Forme.enNombre((() => { const g = new THREE.CircleGeometry(.84, 22).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .16 * Math.sin(a * 2 + 1) + .09 * Math.sin(a * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } return g; })(), MRN.m, Forme.matiereBD({ color: '#7fd3ea', transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
const mrCai = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.03, 7, 5), '#8d8379', Forme.place(0, .004, 0, 1.2, .6, .9)], [Forme.sphere(.02, 6, 4), '#a59a8d', Forme.place(.034, .002, .014, 1, .6, 1)], [Forme.sphere(.016, 6, 4), '#5f8a3e', Forme.place(-.008, .017, .008, 1.3, .45, 1.1)], [Forme.sphere(.012, 6, 4), '#6f665e', Forme.place(-.036, .002, -.012, 1, .7, 1)]]), MRN.m * 2, .003);
/* la laisse de mer : algues, bois, coquilles, au plus haut de la dernière marée */
const mrLai = Forme.enNombreAvecContour(Forme.assembler([...Array.from({ length: 7 }, (_, i) => Forme.branche(Forme.point(-.055 + .016 * i, .004, .012 * Math.sin(i * 2.1)), Forme.point(-.036 + .016 * i, .006, .014 * Math.sin(i * 2.1 + 1.7)), .0052, .0032, ['#5b5a24', '#74682c', '#474a20'][i % 3])), Forme.branche(Forme.point(-.03, .008, -.016), Forme.point(.05, .011, -.004), .0056, .0036, '#b49a78'), [Forme.sphere(.0085, 7, 4), '#fff0e2', Forme.place(.024, .005, .02, 1, .45, .85)], [Forme.sphere(.0065, 6, 4), '#f3c9b4', Forme.place(-.036, .004, .024, 1, .45, .85)]]), MRN.l, .0016);
/* l'huîtrier-pie */
const mrCo = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.027, 11, 8), '#1f1d24', Forme.place(0, .058, -.006, .86, .88, 1.42)], [Forme.sphere(.0245, 10, 7), '#ffffff', Forme.place(0, .049, .001, .87, .78, 1.26)], [Forme.cone(.0125, .034, 5), '#1f1d24', Forme.place(0, .06, -.048, 1, 1, .4, -1.72)], ...[1, -1].flatMap(k => [Forme.branche(Forme.point(k * .009, .034, -.002), Forme.point(k * .009, .019, -.006), .0026, .0024, '#f08a94'), Forme.branche(Forme.point(k * .009, .019, -.006), Forme.point(k * .009, .002, .001), .0024, .002, '#f08a94'), Forme.branche(Forme.point(k * .009, .002, 0), Forme.point(k * .009, .001, .013), .002, .001, '#f08a94')])]), MRN.h, .0027);
const mrTe = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.0165, 9, 7), '#1f1d24', Forme.place(0, .008, .008)], Forme.branche(Forme.point(0, -.012, -.004), Forme.point(0, .006, .006), .0135, .012, '#1f1d24'), Forme.branche(Forme.point(0, .008, .02), Forme.point(0, .003, .056), .0042, .0019, '#ff7a1e'), ...[1, -1].flatMap(k => [[Forme.sphere(.0044, 6, 5), '#ff4a3a', Forme.place(k * .0128, .012, .015)], [Forme.sphere(.0024, 5, 4), '#17151a', Forme.place(k * .0158, .012, .0165)]])]), MRN.h, .0024);
const mrAi = Forme.enNombreAvecContour(Forme.assembler([[Forme.boite(.075, .0045, .03), '#1f1d24', Forme.place(.04, 0, 0)], [Forme.boite(.056, .0052, .009), '#ffffff', Forme.place(.036, 0, -.009)]]), MRN.h * 2, .0018), mrAll = [mrVase, mrEau, mrCai, mrLai, mrCo, mrTe, mrAi];
const mrH = p => R * Planete.altitude(p);
 
/* le meilleur endroit pour manger : là où ça vient de se découvrir, près de nous */
const mrSec = (p, n) => { const h = mrH(p); return h > n + .004 && h < .02; };
 
const mrPas = (m, n) => { for (let i = 0; i < 9; i++) { const q = Sphere.decaler(m.p, rnd(.006, .085), rnd(0, TAU), new V3()); if (mrSec(q, n) && !Sphere.plusProche(rochers, q, .03, r => !r.dead)) return q; } return null; };
 
 
 
marees.brancher();
