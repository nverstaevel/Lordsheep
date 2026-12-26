/* ================= v226 : après =================
   Le feu, la crue, l'avalanche passent en une heure. Leur trace reste dix ans, et chaque année elle change : d'abord la cendre ou le limon, puis une fleur, puis un arbre jeune, puis plus rien qu'un endroit comme les autres. */
class ApresLaVie extends Systeme {
  L = [];
  src = null;
  t = 0;
  st = {};

  constructor() { super('CIC'); }

  recommencer() { this.src = null; this.L = []; this.st = {}; }

  dessiner(rdt, now) { for (const m of [cicP, cicS, cicF, cicA, cicT]) m.count = 0; if (!isCozy() || MT.play || !ME.on || !ME.m || !MT.on || LOAD.on && !trees.length) return; if (this.src !== ME.m.CI || !this.src || this.n !== ME.m.CI.length) this.batir(); if (camS.d > 25) return; const an = cicAn(), hv = ECO.si === 3, fl = ECO.si === 0 ? smS(.3, .8, ECO.f) : ECO.si === 1 ? 1 : ECO.si === 2 ? 1 - smS(.2, .6, ECO.f) : 0;
  for (const o of this.L) { const y = an - o.a; if (y > CID || y < 0 || o.c.dot(CZ.vc) < .55 || cfHid(o.c)) continue; const K = CIK_[o.k], t = o.k === 'avalanche' ? 1 - smS(.4, .8, y) : 1 - smS(1.2, 3, y);
    if (t > .02) o.P.forEach((q, i) => { czBasis(q.p, q.h, czGr(q.p) + .004, q.s * 1.5 * (.4 + .6 * t)); svPose(cicP, _zM, _ciK2.set(K.p[i & 1])); });
    const st = 1 - smS(5, 7.5, y); if (st > .02 && o.k !== 'crue') o.S.forEach(q => { czBasis(q.p, q.h, czGr(q.p) - .03 * (1 - st), q.s * 1.5 * (.6 + .4 * st), .1 * Math.sin(q.f), (o.k === 'avalanche' ? .5 : .12) * Math.cos(q.f)); svPose(cicS, _zM, _ciK2.set(K.s)); });
    if (o.k !== 'feu' && st > .02) o.T.forEach(q => { czBasis(q.p, q.h, czGr(q.p) - .01 * (1 - st), q.s * 1.5 * (.5 + .5 * st)); svPose(cicT, _zM, _ciK2.set(o.k === 'crue' ? '#b9a88e' : '#8a6a4c')); });
    const f = fl * smS(.15, .9, y) * (1 - smS(3.2, 5.5, y)); if (f > .02) o.F.forEach((q, i) => { const k = clamp(f * 1.5 - q.d * .5, 0, 1); if (!k) return; czBasis(q.p, q.h, czGr(q.p), q.s * 1.6 * k, .06 * WIND * Math.sin(now * 1.7 + q.f), .04 * Math.sin(now * 1.2 + q.f)); svPose(cicF, _zM, _ciK2.set(K.f[i & 1])); });
    const a = smS(1.2, 6.5, y) * (1 - smS(CID - .6, CID, y)); if (a > .03) o.A.forEach(q => { const k = clamp(a * 1.35 - q.d * .35, 0, 1); if (!k) return; czBasis(q.p, q.h, czGr(q.p), q.s * (.5 + 1.5 * k) * Math.min(1, k * 6), .025 * WIND * Math.sin(now * 1.3 + q.f), .02 * Math.sin(now + q.f)); svPose(cicA, _zM, _ciK2.set(hv ? '#c9b59c' : ECO.si === 2 ? '#f0c04a' : K.a)); });
    if (camS.d < 15.5 && o.c.dot(CZ.vc) > .985) cicVu(y < .8 ? 'ciapres' : y < 3 ? 'cifleurs' : 'cijeunes', o.c); } }

  raconter(L) { const an = cicAn(); for (const o of this.L) { const y = an - o.a; if (y < CID && y >= 0) L.push({ k: 'marque', p: o.c, t: cicDit(o, y) }); } }

  signaler(L) { const an = cicAn(); for (const o of this.L) { const y = an - o.a; if (y < 6) L.push({ k: 'marque', p: o.c, d: 13.4, w: 2.4 }); } }

  /* une vieille planète a déjà des cicatrices */
  batir() { const m = ME.m; if (!m || !trees.length) return; const rn = meGraine(m.seed + 226); if (!m.CI) { m.CI = []; const ks = ['feu', 'crue', 'feu', 'avalanche']; let t = 0; while (m.CI.length < 4 && t++ < 900) { const k = ks[m.CI.length], y = rn() * 1.5 - .75, a = rn() * TAU, q = new V3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)), h = H(q); if (!cicSol(q) || !['foret', 'herbe', 'mont'].includes(psPays(q)) || ssPays(q) === 'rouge' || (k === 'avalanche' ? CLX.aleatoire(q) > .45 || h < (t > 350 ? .07 : .1) || h > .24 : h > .1) || k === 'crue' && !(RU.on && ruD(q) < .05) || k === 'feu' && (psPays(q) !== 'foret' || trees.some(t => !t.dead && angB(t.p, q) < .02)) || m.CI.some(c => angB(tlV(c.p), q) < .25)) continue; m.CI.push({ k, p: tl3(q), a: +(cicAn() - [.6, 1.6, 4.2, 2.6][m.CI.length]).toFixed(2) }); } ME.sale = 1; }
  this.L = m.CI.map(c => { const p = tlV(c.p), r = meGraine(Math.round((c.p[0] + 2) * 9e3 + c.a * 100)), en = c.k === 'crue' ? 1.7 : 1.15, D = randTangentR(p, r), G = _gsA.crossVectors(p, D).normalize().clone(), po = (n, R0) => { const L = []; for (let i = 0; i < n * 4 && L.length < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R0, q = p.clone().addScaledVector(D, Math.cos(a) * d * en).addScaledVector(G, Math.sin(a) * d / en).normalize(); if (cicSol(q)) L.push({ p: q, h: randTangentR(q, r), s: .75 + r() * .6, d: r(), f: r() * 9 }); } return L; }; return { ...c, c: p, P: po(9, .05), S: po(3, .04), F: po(26, .056), A: po(8, .052), T: po(2, .03) }; }); this.src = m.CI; this.n = m.CI.length; }
}
const CIC = new ApresLaVie();
const _ciK2 = new THREE.Color(), CID = 9;
const cicP = z3IM(merge([[sph(.05, 9, 6), '#ffffff', M9(0, -.004, 0, 1, .16, .8)], [sph(.034, 8, 5), '#ffffff', M9(.04, -.003, .02, 1, .16, 1.1)]]), 40, 0), cicS = z3IM(merge([[cyl(.009, .017, .26, 6), '#ffffff', M9(0, .13, 0)], [cyl(.004, .007, .1, 5), '#ffffff', M9(.03, .19, 0, 1, 1, 1, 0, 0, -.9)], [cyl(.003, .006, .08, 5), '#ffffff', M9(-.024, .15, .008, 1, 1, 1, .2, 0, .9)]]), 16, .005), cicF = mkIM(merge([[cyl(.0018, .0026, .1, 4), '#5f8f48', M9(0, .05, 0)], ...[0, 1, 2, 3, 4].map(i => [sph(.0125 - .0016 * i, 6, 4), '#ffffff', M9(Math.cos(i * 2.4) * .008, .062 + i * .013, Math.sin(i * 2.4) * .008)]), [sph(.02, 6, 4), '#74a858', M9(.013, .024, 0, 1.4, .22, .5, 0, .4)], [sph(.018, 6, 4), '#6a9c50', M9(-.012, .034, .004, 1.3, .22, .5, 0, -.5)]]), 110), cicA = z3IM(merge([[cyl(.006, .011, .16, 6), '#e8e0d2', M9(0, .08, 0)], [sph(.058, 9, 7), '#ffffff', M9(0, .2, 0, .8, 1.25, .8)], [sph(.038, 8, 6), '#ffffff', M9(.028, .155, .012, .8, 1, .8)], [sph(.034, 8, 6), '#ffffff', M9(-.026, .17, -.008, .8, 1, .8)]]), 44, .006), cicT = z3IM(merge([[cyl(.016, .022, .3, 7), '#ffffff', M9(0, .018, 0, 1, 1, 1, Math.PI / 2)], [cyl(.004, .007, .07, 5), '#ffffff', M9(.026, .034, .05, 1, 1, 1, 0, 0, -1)]]), 12, .006);
const CIK_ = { feu: { n: 'le feu', p: ['#2e2a2c', '#4a4242'], f: ['#e05aa8', '#c94a96'], a: '#a9cf6a', s: '#33292a' }, crue: { n: 'la crue', p: ['#cbb48c', '#b89c72'], f: ['#ffd23f', '#ffe27a'], a: '#a8c47a', s: '#a59378' }, avalanche: { n: 'l’avalanche', p: ['#eef6fc', '#d8e8f4'], f: ['#ffffff', '#ffd9ec'], a: '#8fbf5e', s: '#8a7460' } };
const cicAn = () => ME.m ? ME.m.an + (ECO.si + ECO.f) / 4 : 0;
function ciMarque(k, p) { const m = ME.m; if (!m || !p || H(p) < LAND) return; const C = m.CI || (m.CI = []), v = [p.x, p.y, p.z].map(x => +x.toFixed(4)), i = C.findIndex(c => angB(tlV(c.p), p) < .07); if (i >= 0) { if (cicAn() - C[i].a < .8) return; C.splice(i, 1); } C.push({ k, p: v, a: +cicAn().toFixed(2) }); while (C.length > 7) C.shift(); ME.sale = 1; CIC.src = null; CIC.st[k] = (CIC.st[k] || 0) + 1; }
const cicSol = q => H(q) > LAND + .004 && !polar(q) && !ruWet(q, .012) && !desertAt(q) && !iced(q);
 
function cicDit(o, y) { const K = CIK_[o.k]; return y < .7 ? (o.k === 'feu' ? 'La terre est noire et tiède. Rien ne bouge, et tout commence' : o.k === 'crue' ? 'La crue a posé ici une terre neuve, fine comme de la farine' : 'L’avalanche s’est arrêtée là, avec ses troncs') : y < 2.6 ? `Là où ${K.n} est passé${o.k === 'feu' ? '' : 'e'}, les premières fleurs` : y < 6.5 ? `De jeunes arbres, là où ${K.n} est passé${o.k === 'feu' ? '' : 'e'} il y a ${Math.round(y)} ans` : 'On ne dirait plus qu’il s’est passé quelque chose ici'; }
 
function cicVu(k, p) { if (CAR.vus[k] > CAR.t - 120) return; CAR.vus[k] = CAR.t; CZ.evenement(k, p); z2See(k, p); }
CIC.brancher();
