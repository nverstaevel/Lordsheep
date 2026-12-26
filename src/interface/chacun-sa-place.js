/* ================= Chacun sa place =================
   Une abeille par fleur (les autres patientent), des oiseaux au coude à coude sur une branche, des traces de pas propres à chaque espèce */
class PlacesDeChacun {
  st = {};
  T = 0;
  Q = 0;
  bT = 0;

  noterVu(k, p) { if (this.st[k] || positionDeVue.d > 17 && !(vieNocturne.k > .3)) return; this.st[k] = 1; petitsMondesDeNuit.noter(k, p); }
}
var placesDeChacun = new PlacesDeChacun();
 
/* la fleur retient qui la butine ; la place se libère d'elle-même dès que l'abeille n'y est plus */
const plLibre = (f, b) => !f.oc || f.oc === b || T - f.ocT > .7 || T < f.ocT;
function plPrend(f, b) { if (!plLibre(f, b)) return false; f.oc = b; f.ocT = T; return true; }
/* une fleur ouverte et libre ; sinon, une fleur occupée où faire la queue */
function plFleur(g, last, b) { let q = null; for (let i = 0; i < 16; i++) { const f = pick(g.fl); if (!f || f === last || f.b <= .5) continue; if (plLibre(f, b)) return f; q = q || f; } return q && Math.random() < .75 && plAutre(q.p, .07, b, last) || q; }
function plAutre(p, r, b, exc) { let best = null, bd = Math.cos(r); for (const f of reveries.fl) { if (f === exc || f.b < .6 || f.o < .5 || !plLibre(f, b)) continue; const d = f.p.dot(p); if (d < Math.cos(r)) continue; const s = d - Math.random() * .0012; if (s > bd || !best) { bd = s; best = f; } } return best; }
/* celle qui attend tourne lentement au-dessus, à distance polie ; au bout d'un moment, elle va voir ailleurs */
function plAttend(b, dt) { b.att = (b.att || 0) + dt; b.t = 9; const w = b.ph + T * .9 * (b.i % 2 ? 1 : -1); Sphere.decaler(b.f.p, .013 + .003 * (b.i % 3), w, _v5); zaFly(b, _v5, flTop(b.f) + .1 + .035 * (b.i % 4), .035, dt); if (b.att > 1.5 && b.att < 1.7 && b.p.dot(contemplation.vc) > .985) placesDeChacun.noterVu('filedattente', b.p); if (b.att > 5) { b.att = 0; b.lf = b.f; b.f = null; } }
/* en vol, les abeilles s'évitent */
function plAbeilles(dt) { const A = [], c = Math.cos(.35); for (const b of betes.bees) if (!b.angry && b.a.dot(contemplation.vc) > c) A.push(b.a, 0, b, .0125); for (const h of vieDesAbeilles.H) { if (h.p.dot(contemplation.vc) < c || h.kind === 'essaim') continue; for (const b of h.B) if (b.st === 'go' || b.st === 'back' || b.st === 'for' && !b.on) if (Sphere.distance(b.p, h.p) > .03) A.push(b.p, b.alt, b, .0125); }
  for (let i = 0; i < A.length; i += 4) for (let j = i + 4; j < A.length; j += 4) { const p = A[i], q = A[j], m = A[i + 3], d = p.dot(q); if (d < 1 - m * m * .5) continue; if (A[i + 1] && A[j + 1] && Math.abs(A[i + 1] - A[j + 1]) > .13) continue; const a = Math.acos(clamp(d, -1, 1)), k = (m - a) * .5 * Math.min(1, dt * 6); _zt.copy(p).sub(q); if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(p)); _zt.addScaledVector(p, -p.dot(_zt)).normalize(); if (!(A[i + 2].ft > 0)) p.addScaledVector(_zt, k).normalize(); if (!(A[j + 2].ft > 0)) q.addScaledVector(_zt, -k).normalize(); } }
/* la branche aux oiseaux : deux rameaux dépassent du feuillage, on s'y range, on se pousse un peu */
const plBr = Forme.enNombreAvecContour(Forme.assembler([[Forme.cylindre(.012, .02, 1, 6), '#7a5030', MR(0, 0, .5, 1, 1, 1, Math.PI / 2, 0)]]), 12, .008);
const plRang = i => i >> 1;
 
const plEsp = .125, _plA = new V3(), _plB = new V3();
 
function plBranches() { let i = 0; for (const f of contemplation.flocks) { if (f.st !== 'roost' || !f.tree || f.murm || i > 10 || f.tree.p.dot(contemplation.vc) < Math.cos(.6)) continue; const S = Dessin.hauteurDuTronc(f.tree), n = f.birds.length, r = Planete.rayonDuSol(f.tree.p) + .43 * S; f.axeDuVol(_plA); for (const sd of [1, -1]) { const m = sd > 0 ? Math.ceil(n / 2) : n >> 1; Dessin.repereEn(f.tree.p, _plB.copy(_plA).multiplyScalar(sd), r, 1); _zM.scale(_v5.set(1, 1, .3 * S + .06 + m * plEsp)); plBr.setMatrixAt(i++, _zM); } } plBr.count = i; }
/* les traces : à chacun son pied */
const plDisq = (r, x, z, sx, sz) => [Forme.cylindre(r, r, .005, 9), '#ffffff', Forme.placeSimple(x, 0, z, sx || 1, 1, sz || 1)], plTrait = (x, z, l, a, w) => [Forme.boite(w || .006, .005, l), '#ffffff', MR(x, 0, z, 1, 1, 1, 0, a)];
const PLT = {
  sabot: Forme.enNombreAvecContour(Forme.assembler([plDisq(.012, -.0085, .002, .62, 1.5), plDisq(.012, .0085, .002, .62, 1.5)]), 130, 0),
  patte: Forme.enNombreAvecContour(Forme.assembler([plDisq(.014, 0, -.008, 1.1, .85), plDisq(.0062, -.0165, .008), plDisq(.0066, -.006, .0165), plDisq(.0066, .006, .0165), plDisq(.0062, .0165, .008)]), 110, 0),
  rond: Forme.enNombreAvecContour(Forme.assembler([plDisq(.03, 0, 0, .92, 1.05), ...[-.8, -.27, .27, .8].map(a => plDisq(.0065, Math.sin(a) * .036, Math.cos(a) * .038))]), 80, 0),
  oiseau: Forme.enNombreAvecContour(Forme.assembler([plTrait(0, .012, .028, 0), plTrait(-.009, .009, .025, -.65), plTrait(.009, .009, .025, .65), plTrait(0, -.008, .014, 0)]), 110, 0),
  lapin: Forme.enNombreAvecContour(Forme.assembler([plDisq(.0075, -.013, .012, .8, 2.1), plDisq(.0075, .013, .012, .8, 2.1), plDisq(.0065, -.004, -.018), plDisq(.0065, .005, -.03)]), 90, 0) };
/* genre, écart entre deux pas (rad), taille, largeur de la voie */
const PLK = { sheep: ['sabot', .0042, .95, .0022], deer: ['sabot', .005, 1.1, .002], camel: ['rond', .0075, .8, .0036], eleph: ['rond', .0095, 1.35, .0062], wolf: ['patte', .0045, 1, .0018], fox: ['patte', .0036, .72, .0012], bear: ['patte', .0068, 1.9, .0042], hog: ['patte', .0026, .5, .0016], boar: ['sabot', .0042, 1.05, .0026], kid: ['sabot', .0026, .55, .0015], peng: ['oiseau', .0032, 1.15, .0022], crow: ['oiseau', .003, .9, .0016], rab: ['lapin', .0072, .8, 0] };
function plPas(e, K, vc, cv) { if (e.p.dot(vc) < cv) return; if (!e.moving && K !== 'crow') return; const h = Planete.altitude(e.p); const pol = Planete.estPolaire(e.p); if (h < NIVEAU_DES_TERRES && !(pol && K === 'peng' && e.st !== 'nage') || (e.alt || 0) > .06 && K === 'crow') { e._fp = null; return; } const D = PLK[K];
  if (!e._fp) { e._fp = e.p.clone(); return; } const d = e._fp.dot(e.p); if (d > Math.cos(D[1] * (e.petit || e.lamb ? .6 : 1))) return; if (d < Math.cos(.05)) { e._fp.copy(e.p); return; }
  const des = Planete.estDesert(e.p), nei = !des && (pol || ecosysteme.snow > .35 && climats.aleatoire(e.p) < .5), pl = !des && !nei && Planete.pleut(e.p); if (pl) e._bo = 26; const bo = !des && !nei && (e._bo || 0) > 0, sab = !nei && !bo && !des && h < .014;
  if (!nei && !des && !bo && !sab) { e._fp.copy(e.p); return; }
  e._fs = -(e._fs || 1); _zt.copy(e.p).sub(e._fp).addScaledVector(e.p, -_zt.dot(e.p)); _zt.addScaledVector(e.p, -_zt.dot(e.p)).normalize(); const hd = _zt.clone(); _zt.crossVectors(e.p, hd).normalize(); if (bo) e._bo -= 1;
  betesDesPays.prints.push({ p: e.p.clone().addScaledVector(_zt, D[3] * e._fs).normalize(), h: hd, t: 0, life: nei ? 85 + 190 * neigeEtBetes.h :  bo ? 40 : 55, c: nei ? '#a3b7d2' : bo ? '#5d4629' : '#a07a42', s: D[2] * (e.lamb || e.petit ? .58 : 1), g: D[0], b: bo }); e._fp.copy(e.p); if (bo && e.p.dot(vc) > .985) placesDeChacun.noterVu('boue', e.p); }
function plTraces(dt) { const vc = contemplation.vc, cv = Math.cos(.45), P = (L, k) => { for (const e of L) plPas(e, typeof k === 'string' ? k : k(e), vc, cv); };
  P(contemplation.walkers.filter(e => e.kind !== 'peng' || e.st !== 'col' || e.act === 'walk' || e.slide), e => PLK[e.kind] ? e.kind : 'deer'); P(betes.flock, 'sheep'); P(betes.wolves, 'wolf'); P(betes.foxes.filter(f => f.st !== 'pounce'), 'fox'); P(betes.bears, 'bear'); P(betes.hogs, 'hog'); P(betesDesPays.boars, 'boar'); P(betesDesPays.kids, 'kid'); P(lapins.filter(r => r.alive && !r.held), 'rab'); if (savaneEtLagune.on && savaneEtLagune.G) P(savaneEtLagune.G.M, 'eleph'); P(corbeaux.filter(c => c.cz && c.cz.on && c.cz.job === 'forage'), 'crow');
  for (const p of betesDesPays.prints) p.t += dt * (Planete.pleut(p.p) ? (p.life > 90 ? 7 : 3) : 1); if (betesDesPays.prints.length > 380) betesDesPays.prints.splice(0, betesDesPays.prints.length - 380); if (betesDesPays.prints.some(p => p.t > p.life)) betesDesPays.prints = betesDesPays.prints.filter(p => p.t <= p.life);
  { const N = {}; let trop = 0; for (let i = betesDesPays.prints.length - 1; i >= 0; i--) { const p = betesDesPays.prints[i]; if ((N[p.g] = (N[p.g] || 0) + 1) > PLT[p.g].instanceMatrix.count) { p.t = 1e9; trop = 1; } } if (trop) betesDesPays.prints = betesDesPays.prints.filter(p => p.t < 1e9); }
  const G = {}; let n = 0; for (const p of betesDesPays.prints) if (p.p.dot(vc) > Math.cos(.3)) { n++; G[p.g] = 1; } if (n > 14) Carnet.remarquer('prints'); if (Object.keys(G).length > 2 && n > 20 && !placesDeChacun.st.pisteur) placesDeChacun.noterVu('pisteur', vc); }
function plTracesFrame() { const N = {}; for (const k in PLT) N[k] = 0; for (const p of betesDesPays.prints) { const m = PLT[p.g]; if (!m || N[p.g] >= m.instanceMatrix.count) continue; const k = p.t / p.life, s = 1.25 * p.s * (k > .7 ? 1 - (k - .7) / .3 : 1); if (s < .02) continue; Dessin.repereEn(p.p, Dessin.tourDeFace(p.p, p.h), Planete.rayonDuSol(p.p) + .003, s); m.setMatrixAt(N[p.g], _zM); m.setColorAt(N[p.g]++, _zc.set(p.c)); } for (const k in PLT) { const m = PLT[k]; m.count = N[k]; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } } }
function plReset() { for (const m of [z2Fox, z2Wolf, z2Sheep, czDeerM, z2Bear, z3Sow, z3Piglet, z2Hog, alLyM, alBlM, eaIbM, svElM, czCamelM]) if (m.rigT) m.gj = 1; placesDeChacun.st = {}; for (const k in PLT) PLT[k].count = 0; plBr.count = 0; }
function plSim(dt) { plAbeilles(dt); }
function plFrame() { SOLF.value = confortDeVue.q === 'eco' || performances.lent && confortDeVue.q !== 'belle' ? 0 : 1; plTracesFrame(); if (relief.play) { plBr.count = 0; return; } plBranches(); plBr.instanceMatrix.needsUpdate = true; }
