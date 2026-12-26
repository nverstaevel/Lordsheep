/* ================= v235 : les territoires =================
   Une forêt a des frontières que personne ne voit. Les loups et les renards en font le tour : ils sentent la borne, grattent la terre, la signent, repartent. L'ours griffe toujours les mêmes troncs.
   Un renard qui trouve la signature des loups encore fraîche fait demi-tour. Et à la mare, on ne boit pas tous ensemble : on attend son tour, assis un peu plus loin. */
class Territoires extends Systeme {
  on = 1;
  B = [];
  G = [];
  n = -1;
  t = 0;
  st = {};
  cd = 14;
  vu = {};

  constructor() { super('TRI'); }

  recommencer() { this.n = -1; this.B = []; this.G = []; this.st = {}; this.vu = {}; this.cd = 14; }

  vivre(dt) { if (!this.on || !ME.on || MT.play || !isCozy()) return; if (this.n < 0) { if ((this.t += dt) > 2.5) this.poser(); return; } const pl = dt / 230; for (const b of this.B) b.f = Math.max(0, b.f - pl * (z3Rain(b.p) ? 3 : 1)); if ((this.cd -= dt) <= 0) this.cd = this.tourner() ? rnd(16, 30) : 4; }

  dessiner() { trTer.count = trGri.count = 0; if (!this.on || MT.play || !isCozy() || camS.d > 21) return; const nb = cySnow(CZ.vc); for (const b of this.B) { if (b.f < .04 || b.p.dot(CZ.vc) < .8) continue; const s = smS(0, .25, b.f); czBasis(b.p, b.h, czGr(b.p) - .003 * (1 - s), 1.15 * (.6 + .4 * s)); _zM.scale(_zS.set(1, .3 + .7 * s, 1)); svPose(trTer, _zM, _trK.setScalar(nb ? 1.15 : 1)); }
    for (const g of this.G) { const t = g.t; if (t.dead || t.amt < 1.2 || t.p.dot(CZ.vc) < .8) continue; const s = trunkS(t); _te2.copy(t.p).addScaledVector(g.h, .0665 * s / R).normalize(); czBasis(_te2, g.h, czGr(t.p) + .27 * s, .95 * s); svPose(trGri, _zM); }
    for (const m of [trTer, trGri]) if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  raconter(L) { if (camS.d > 16) return; for (const b of this.B) if (b.f > .3 && b.p.dot(CZ.vc) > .985) L.push({ k: 'lieu', p: b.p, o: b, t: b.k === 'wolf' ? 'La terre grattée : ici commence le pays des loups' : 'Un renard est passé signer ici' }); for (const g of this.G) if (!g.t.dead && g.t.p.dot(CZ.vc) > .985) L.push({ k: 'lieu', p: g.t.p, o: g, t: 'L’ours griffe toujours le même arbre' }); }

  noterVu(k, p) { this.st[k] = (this.st[k] || 0) + 1; if (p.dot(CZ.vc) < .96 || this.vu[k] > CAR.t) return; this.vu[k] = CAR.t + 150; CZ.evenement(k, p); z2See(k, p); }

  poser() { this.n = 1; this.B = []; this.G = []; const rn = meGraine((ME.m && ME.m.seed || 7) + 235), ok = q => okDeer(q) && !ruWet(q, .02) && !nearestIn(rocks, q, .03, r => !r.dead), tour = (k, c, r, n, w) => { const a0 = rn() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; let b = null; for (let j = 0; j < 14 && !b; j++) { const q = offsetDir(c, r * (.75 + .5 * rn()), a + (rn() - .5) * .6, new V3()); if (!ok(q)) continue; const t = nearestIn(trees, q, .06, t => !t.dead && t.amt >= 1.2); if (t) { const s = offsetDir(t.p, .028 + .02 * trunkS(t) / 1, rn() * TAU, new V3()); if (ok(s)) q.copy(s); } if (!this.B.some(x => angB(x.p, q) < .06)) b = q; } if (b && this.B.length < TRN_) this.B.push({ k, c, w, p: b, h: randTangentR(b, rn), f: rn(), i }); } };
  if (Z2.pack) tour('wolf', Z2.pack.home, .27, 9, 0); Z2.foxes.filter(f => !f.kit).slice(0, 5).forEach(f => tour('fox', f.hc || f.p.clone(), .15, 5, f.me ? f.me.id : 0));
  /* les arbres de l'ours */
  for (const b of Z2.bears) { if (b.mere) continue; const T = trees.filter(t => !t.dead && t.amt >= 1.2 && t.p.dot(b.p) > Math.cos(.6)).sort((x, y) => y.p.dot(b.p) - x.p.dot(b.p)); for (let i = 0; i < T.length && this.G.length < 12; i += 2 + Math.floor(rn() * 3)) if (!this.G.some(g => angB(g.t.p, T[i].p) < .05)) this.G.push({ t: T[i], h: randTangentR(T[i].p, rn), f: .5 + .5 * rn() }); } }

  /* faire le tour : la borne la plus oubliée, pas trop loin */
  tourner() { const L = []; const P = Z2.pack; if (P && P.st === 'rest') for (const w of Z2.wolves.slice(0, 2)) if (!w.pup && !w.cra && caLibre('wolf', w)) L.push(['wolf', w]); for (const f of Z2.foxes) if (!f.kit && !f.cra && !f.et && caLibre('fox', f)) L.push(['fox', f]);
  for (const [k, e] of L.sort(() => Math.random() - .5)) { if (e.p.dot(CZ.vc) < .55) continue; let b = null, bs = .72; for (const x of this.B) { const a = angB(x.p, e.p); if (a > .19 || x.k === 'wolf' && k === 'fox' && x.f < .55) continue; const s = x.f + a * 1.2 + (x.k !== k ? .1 : 0); if (s < bs) { bs = s; b = x; } } if (!b) continue; if (caLance(k, e, 'borne', { lieu: b.p, bo: b })) return 1; } return 0; }

  /* chacun son tour à la mare : pas plus de deux familles à la fois */
  tourDeau(e, J, dt) { if (J.st !== 'va' || J.at > 15 || !this.on) return false; const d = angB(e.p, ET.c); if (!trFaim(J) || d > ET.reveiller() + .115 || d < ET.reveiller() + .05) return false; J.at = (J.at || 0) + dt; e.moving = 0; if (J.kd === 'rabbit') e.job = 0; e.st = J.kd === 'fox' ? 'sit' : J.kd === 'boar' ? 'root' : 'stand'; z2Head(e, ET.c, Math.min(1, dt * 3)); if (J.at > 3 && !J.dit) { J.dit = 1; this.noterVu('trtour', e.p); } return true; }
}
const TRI = new Territoires();
const _trK = new THREE.Color(), _te1 = new V3(), _te2 = new V3(), TRN_ = MOBILE ? 26 : 44;
/* une borne : la terre grattée, une tache sombre ; un tronc griffé */
const trTer = z3IM(merge([[sph(.05, 10, 4), '#5d4129', M9(0, -.003, 0, 1, .12, .72)], ...[-1, 0, 1].flatMap(i => [[box(.007, .006, .062), '#3c281a', M9(i * .017, .004, -.012, 1, 1, 1, 0, i * .16)], [sph(.011, 6, 4), '#7a5a3a', M9(i * .02, .004, -.052 - .006 * (i & 1), 1.2, .6, 1)]])]), TRN_, .002);
const trGri = mkIM(merge([-1.5, -.5, .5, 1.5].flatMap(i => [[box(.0085, .17 + .03 * (1 - Math.abs(i)), .006), '#f0d3a4', M9(i * .02 + .006, -.004 * Math.abs(i), 0, 1, 1, 1, 0, 0, .1)], [box(.0035, .15, .0075), '#8a5a34', M9(i * .02, -.004 * Math.abs(i), 0, 1, 1, 1, 0, 0, .1)]])), 12);
 
 
 
/* sentir, se retourner, gratter, signer. Le renard devant une borne de loup, lui, s'en va */
function triBorneQ(k, e, c, dt, q, va, face) { const b = c.bo, t = c.t; if (!va(b.p, .02)) { q.h = .5 + .15 * Math.sin(t * 5); q.y = .25 * Math.sin(t * 2.6); return false; } if (!e.cra) return true; if (t < 3) { face(b.p); q.h = 1.25 + .09 * Math.sin(t * 11); return false; }
  if (k === 'fox' && b.k === 'wolf') { if (!c.pe) { c.pe = 1; TRI.noterVu('trdemi', e.p); e.cra = null; caLance(k, e, 'mefie', { lieu: b.p }) || caFin(e); } return true; }
  if (t < 4.6) { _te1.copy(e.p).multiplyScalar(2).sub(b.p).normalize(); face(_te1); q.h = -.1; return false; } if (t < 6.2) { q.h = -.15; q.tp = 1.1; q.y = .4 * Math.sin(t * 1.3); return false; }
  if (t < 8.4) { q.h = -.05; q.y = .2; if (e.rg) e.rg.a = Math.max(e.rg.a, .55), e.rg.ph += dt * 13; if (Math.random() < dt * 12) burst(0, b.p, ['#7a5a3a', '#5d4129'], 1, .5, .9, .6, .018, 3); return false; } b.f = 1; b.h.copy(e.head).addScaledVector(b.p, -e.head.dot(b.p)).normalize(); TRI.noterVu('trborne', b.p); return true; }
Object.assign(CAD_, { borne: 17 }); Object.assign(CADIT, { borne: 'fait le tour de son territoire' });
 
TRI.brancher();
