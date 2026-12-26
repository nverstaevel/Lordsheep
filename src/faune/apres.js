/* ================= v226 : après =================
   Le feu, la crue, l'avalanche passent en une heure. Leur trace reste dix ans, et chaque année elle change : d'abord la cendre ou le limon, puis une fleur, puis un arbre jeune, puis plus rien qu'un endroit comme les autres. */
class ApresLaVie extends Systeme {
  L = [];
  src = null;
  t = 0;
  st = {};

  constructor() { super('CIC'); }

  recommencer() { this.src = null; this.L = []; this.st = {}; }

  dessiner(rdt, now) { for (const m of [cicP, cicS, cicF, cicA, cicT]) m.count = 0; if (!enContemplation() || relief.play || !memoireDePlanete.on || !memoireDePlanete.m || !relief.on || chargement.on && !arbres.length) return; if (this.src !== memoireDePlanete.m.CI || !this.src || this.n !== memoireDePlanete.m.CI.length) this.batir(); if (positionDeVue.d > 25) return; const an = cicAn(), hv = ecosysteme.si === 3, fl = ecosysteme.si === 0 ? Sphere.adoucir(.3, .8, ecosysteme.f) : ecosysteme.si === 1 ? 1 : ecosysteme.si === 2 ? 1 - Sphere.adoucir(.2, .6, ecosysteme.f) : 0;
  for (const o of this.L) { const y = an - o.a; if (y > CID || y < 0 || o.c.dot(contemplation.vc) < .55 || Regard.estCache(o.c)) continue; const K = CIK_[o.k], t = o.k === 'avalanche' ? 1 - Sphere.adoucir(.4, .8, y) : 1 - Sphere.adoucir(1.2, 3, y);
    if (t > .02) o.P.forEach((q, i) => { Dessin.repereEn(q.p, q.h, Planete.rayonDuSol(q.p) + .004, q.s * 1.5 * (.4 + .6 * t)); Dessin.ajouter(cicP, _zM, _ciK2.set(K.p[i & 1])); });
    const st = 1 - Sphere.adoucir(5, 7.5, y); if (st > .02 && o.k !== 'crue') o.S.forEach(q => { Dessin.repereEn(q.p, q.h, Planete.rayonDuSol(q.p) - .03 * (1 - st), q.s * 1.5 * (.6 + .4 * st), .1 * Math.sin(q.f), (o.k === 'avalanche' ? .5 : .12) * Math.cos(q.f)); Dessin.ajouter(cicS, _zM, _ciK2.set(K.s)); });
    if (o.k !== 'feu' && st > .02) o.T.forEach(q => { Dessin.repereEn(q.p, q.h, Planete.rayonDuSol(q.p) - .01 * (1 - st), q.s * 1.5 * (.5 + .5 * st)); Dessin.ajouter(cicT, _zM, _ciK2.set(o.k === 'crue' ? '#b9a88e' : '#8a6a4c')); });
    const f = fl * Sphere.adoucir(.15, .9, y) * (1 - Sphere.adoucir(3.2, 5.5, y)); if (f > .02) o.F.forEach((q, i) => { const k = clamp(f * 1.5 - q.d * .5, 0, 1); if (!k) return; Dessin.repereEn(q.p, q.h, Planete.rayonDuSol(q.p), q.s * 1.6 * k, .06 * leVent * Math.sin(now * 1.7 + q.f), .04 * Math.sin(now * 1.2 + q.f)); Dessin.ajouter(cicF, _zM, _ciK2.set(K.f[i & 1])); });
    const a = Sphere.adoucir(1.2, 6.5, y) * (1 - Sphere.adoucir(CID - .6, CID, y)); if (a > .03) o.A.forEach(q => { const k = clamp(a * 1.35 - q.d * .35, 0, 1); if (!k) return; Dessin.repereEn(q.p, q.h, Planete.rayonDuSol(q.p), q.s * (.5 + 1.5 * k) * Math.min(1, k * 6), .025 * leVent * Math.sin(now * 1.3 + q.f), .02 * Math.sin(now + q.f)); Dessin.ajouter(cicA, _zM, _ciK2.set(hv ? '#c9b59c' : ecosysteme.si === 2 ? '#f0c04a' : K.a)); });
    if (positionDeVue.d < 15.5 && o.c.dot(contemplation.vc) > .985) cicVu(y < .8 ? 'ciapres' : y < 3 ? 'cifleurs' : 'cijeunes', o.c); } }

  raconter(L) { const an = cicAn(); for (const o of this.L) { const y = an - o.a; if (y < CID && y >= 0) L.push({ k: 'marque', p: o.c, t: cicDit(o, y) }); } }

  signaler(L) { const an = cicAn(); for (const o of this.L) { const y = an - o.a; if (y < 6) L.push({ k: 'marque', p: o.c, d: 13.4, w: 2.4 }); } }

  marquer(k, p) { const m = memoireDePlanete.m; if (!m || !p || Planete.altitude(p) < NIVEAU_DES_TERRES) return; const C = m.CI || (m.CI = []), v = [p.x, p.y, p.z].map(x => +x.toFixed(4)), i = C.findIndex(c => Sphere.distance(tlV(c.p), p) < .07); if (i >= 0) { if (cicAn() - C[i].a < .8) return; C.splice(i, 1); } C.push({ k, p: v, a: +cicAn().toFixed(2) }); while (C.length > 7) C.shift(); memoireDePlanete.sale = 1; this.src = null; this.st[k] = (this.st[k] || 0) + 1; }

  /* une vieille planète a déjà des cicatrices */
  batir() { const m = memoireDePlanete.m; if (!m || !arbres.length) return; const rn = meGraine(m.seed + 226); if (!m.CI) { m.CI = []; const ks = ['feu', 'crue', 'feu', 'avalanche']; let t = 0; while (m.CI.length < 4 && t++ < 900) { const k = ks[m.CI.length], y = rn() * 1.5 - .75, a = rn() * TAU, q = new V3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)), h = Planete.altitude(q); if (!cicSol(q) || !['foret', 'herbe', 'mont'].includes(Planete.pays(q)) || Planete.paysDuSousSol(q) === 'rouge' || (k === 'avalanche' ? climats.aleatoire(q) > .45 || h < (t > 350 ? .07 : .1) || h > .24 : h > .1) || k === 'crue' && !(ruisseaux.on && Planete.distanceAuRuisseau(q) < .05) || k === 'feu' && (Planete.pays(q) !== 'foret' || arbres.some(t => !t.dead && Sphere.distance(t.p, q) < .02)) || m.CI.some(c => Sphere.distance(tlV(c.p), q) < .25)) continue; m.CI.push({ k, p: tl3(q), a: +(cicAn() - [.6, 1.6, 4.2, 2.6][m.CI.length]).toFixed(2) }); } memoireDePlanete.sale = 1; }
  this.L = m.CI.map(c => { const p = tlV(c.p), r = meGraine(Math.round((c.p[0] + 2) * 9e3 + c.a * 100)), en = c.k === 'crue' ? 1.7 : 1.15, D = Sphere.capTire(p, r), G = _gsA.crossVectors(p, D).normalize().clone(), po = (n, R0) => { const L = []; for (let i = 0; i < n * 4 && L.length < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R0, q = p.clone().addScaledVector(D, Math.cos(a) * d * en).addScaledVector(G, Math.sin(a) * d / en).normalize(); if (cicSol(q)) L.push({ p: q, h: Sphere.capTire(q, r), s: .75 + r() * .6, d: r(), f: r() * 9 }); } return L; }; return { ...c, c: p, P: po(9, .05), S: po(3, .04), F: po(26, .056), A: po(8, .052), T: po(2, .03) }; }); this.src = m.CI; this.n = m.CI.length; }
}
const apresLaVie = new ApresLaVie();
const _ciK2 = new THREE.Color(), CID = 9;
const cicP = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.05, 9, 6), '#ffffff', Forme.place(0, -.004, 0, 1, .16, .8)], [Forme.sphere(.034, 8, 5), '#ffffff', Forme.place(.04, -.003, .02, 1, .16, 1.1)]]), 40, 0), cicS = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(.009, .017, .26, 6), '#ffffff', Forme.place(0, .13, 0)], [Forme.cylindre(.004, .007, .1, 5), '#ffffff', Forme.place(.03, .19, 0, 1, 1, 1, 0, 0, -.9)], [Forme.cylindre(.003, .006, .08, 5), '#ffffff', Forme.place(-.024, .15, .008, 1, 1, 1, .2, 0, .9)]]), 16, .005), cicF = Forme.enNombre(Forme.assembler([[Forme.cylindre(.0018, .0026, .1, 4), '#5f8f48', Forme.place(0, .05, 0)], ...[0, 1, 2, 3, 4].map(i => [Forme.sphere(.0125 - .0016 * i, 6, 4), '#ffffff', Forme.place(Math.cos(i * 2.4) * .008, .062 + i * .013, Math.sin(i * 2.4) * .008)]), [Forme.sphere(.02, 6, 4), '#74a858', Forme.place(.013, .024, 0, 1.4, .22, .5, 0, .4)], [Forme.sphere(.018, 6, 4), '#6a9c50', Forme.place(-.012, .034, .004, 1.3, .22, .5, 0, -.5)]]), 110), cicA = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(.006, .011, .16, 6), '#e8e0d2', Forme.place(0, .08, 0)], [Forme.sphere(.058, 9, 7), '#ffffff', Forme.place(0, .2, 0, .8, 1.25, .8)], [Forme.sphere(.038, 8, 6), '#ffffff', Forme.place(.028, .155, .012, .8, 1, .8)], [Forme.sphere(.034, 8, 6), '#ffffff', Forme.place(-.026, .17, -.008, .8, 1, .8)]]), 44, .006), cicT = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(.016, .022, .3, 7), '#ffffff', Forme.place(0, .018, 0, 1, 1, 1, Math.PI / 2)], [Forme.cylindre(.004, .007, .07, 5), '#ffffff', Forme.place(.026, .034, .05, 1, 1, 1, 0, 0, -1)]]), 12, .006);
const CIK_ = { feu: { n: 'le feu', p: ['#2e2a2c', '#4a4242'], f: ['#e05aa8', '#c94a96'], a: '#a9cf6a', s: '#33292a' }, crue: { n: 'la crue', p: ['#cbb48c', '#b89c72'], f: ['#ffd23f', '#ffe27a'], a: '#a8c47a', s: '#a59378' }, avalanche: { n: 'l’avalanche', p: ['#eef6fc', '#d8e8f4'], f: ['#ffffff', '#ffd9ec'], a: '#8fbf5e', s: '#8a7460' } };
const cicAn = () => memoireDePlanete.m ? memoireDePlanete.m.an + (ecosysteme.si + ecosysteme.f) / 4 : 0;
 
const cicSol = q => Planete.altitude(q) > NIVEAU_DES_TERRES + .004 && !Planete.estPolaire(q) && !Planete.estMouille(q, .012) && !Planete.estDesert(q) && !Planete.estGelee(q);
 
function cicDit(o, y) { const K = CIK_[o.k]; return y < .7 ? (o.k === 'feu' ? 'La terre est noire et tiède. Rien ne bouge, et tout commence' : o.k === 'crue' ? 'La crue a posé ici une terre neuve, fine comme de la farine' : 'L’avalanche s’est arrêtée là, avec ses troncs') : y < 2.6 ? `Là où ${K.n} est passé${o.k === 'feu' ? '' : 'e'}, les premières fleurs` : y < 6.5 ? `De jeunes arbres, là où ${K.n} est passé${o.k === 'feu' ? '' : 'e'} il y a ${Math.round(y)} ans` : 'On ne dirait plus qu’il s’est passé quelque chose ici'; }
 
function cicVu(k, p) { if (caracteres.vus[k] > caracteres.t - 120) return; caracteres.vus[k] = caracteres.t; contemplation.evenement(k, p); Carnet.remarquer(k, p); }
apresLaVie.brancher();
