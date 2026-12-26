/* ================= v209 : les traces =================
   On ne voit pas toujours celui qui est passé, mais il a laissé quelque chose : une plume, une touffe de poils au tronc, une noisette ouverte. Touchez-la : on va voir qui c'était. */
class Pistes extends Systeme {
  L = [];
  t = 2;
  f = 9;
  va = null;
  st = {};

  constructor() { super('PIS'); }

  recommencer() { this.L = []; this.va = null; }

  vivre(dt) { if (MT.play || !isCozy()) return; for (const x of this.L) x.a += dt; if (this.va && (this.va.t -= dt) <= 0) { const e = this.va.e; this.va = null; if (e && !e.dead && e.p && !CF7.fol) { const o = CZ.lookAll().find(o => o.p === e.p); aim(e.p); if (o) czFollow(o); this.noter('pissuivre', e.p); } } if ((this.t -= dt) > 0) return; this.t = 2.4; this.L = this.L.filter(x => x.a < x.v);
  if (this.L.length < PIN * 2) { const S = pisSrc().filter(x => x[2].p.dot(CZ.vc) > .8); if (S.length) { const x = pick(S), e = x[2]; if (!this.L.some(y => y.e === e && y.a < 60) && !this.L.some(y => angB(y.p, e.p) < .03)) { if (x[0] === 'poil') { const t = nearestIn(trees, e.p, .06, t => !t.dead && t.amt >= 1); if (t) this.poser('poil', x[1], e, x[3], offsetDirVers(t.p, _ps1.copy(e.p).addScaledVector(t.p, -e.p.dot(t.p)).normalize().clone(), (.07 * trunkS(t) + .03) / R).clone(), x[4]); } else { const t = nearestIn(trees, e.p, .02, t => !t.dead && t.amt >= 1); this.poser(x[0], x[1], e, x[3], offsetDir(e.p, t ? .016 : .004, rnd(0, TAU), new V3())); } } } else if (ECO.si === 2 && ECO.f > .4 && Math.random() < .1) { const t = nearestIn(trees, randAround(CZ.vc, .3, q => H(q) > LAND, 8) || CZ.vc, .3, t => !t.dead && t.amt >= 1.4); if (t) this.poser('nid', '#ffffff', null, '', offsetDir(t.p, .018, rnd(0, TAU), new V3())); } }
  /* le nez au sol : renards et loups lisent ce que nous ne faisons que regarder */
  if ((this.f -= 2.4) <= 0) { this.f = 6; for (const [k, M] of [['fox', Z2.foxes], ['wolf', Z2.wolves]]) for (const e of M) { if (e.kit || e.pup || e.cra || !e.me || !caLibre(k, e)) continue; const x = this.L.find(x => x.e !== e && x.a > 4 && !x.lu && angB(x.p, e.p) < .14 && angB(x.p, e.p) > .03); if (x && caLance(k, e, 'approche', { o: { p: x.p }, d: 9 })) { x.lu = 1; this.f = 32; if (e.p.dot(CZ.vc) > .97) this.noter('pisflair', e.p); return; } } } }

  dessiner(rdt, now) { for (const k in pisG) pisG[k].count = 0; if (MT.play || !isCozy() || camS.d > 19 || DV.k > .5) return; for (const x of this.L) { if (x.p.dot(CZ.vc) < .72 || cfHid(x.p) || cySnow(x.p)) continue; const u = Math.min(1, x.a * .8, (x.v - x.a) / 12); if (u <= .02) continue; czBasis(x.p, x.h, czGr(x.p) + (x.a < 1.5 && x.k === 'plume' ? (1.5 - x.a) * .16 : 0), 1.25 * x.s * u, x.a < 1.5 && x.k === 'plume' ? .5 * Math.sin(x.a * 6) : 0, x.k === 'plume' ? .1 * WIND * Math.sin(now * 2 + x.v) : 0); svPose(pisG[x.k], _zM, _psK.set(x.c)); } for (const k in pisG) { const m = pisG[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

  raconter(L) { for (const x of this.L) if (!cySnow(x.p)) L.push({ k: 'piste', p: x.p, o: x, t: pisT(x) }); }

  toucher(p) { let b = null, bd = .011; for (const x of this.L) { const d = angB(x.p, p); if (d < bd && !cySnow(x.p)) { bd = d; b = x; } } if (!b) return; this.noter('pistrace', b.p); if (b.e) this.va = { e: b.e, t: 2.6 }; }

  noter(k, p) { this.st[k] = (this.st[k] || 0) + 1; CZ.evenement(k, p); z2See(k, p); }

  poser(k, c, e, qui, q, det) { if (H(q) < LAND + .004 || iced(q) || ruWet(q, .004)) return 0; const P = this.L, m = P.filter(x => x.k === k); if (m.length >= PIN) P.splice(P.indexOf(m[0]), 1); P.push({ k, c, e, qui, det, p: q, h: randTangent(q), a: 0, v: rnd(260, 380), s: rnd(.9, 1.15) }); return 1; }
}
const PIS = new Pistes();
const PIN = MOBILE ? 14 : 24, _ps1 = new V3(), _psK = new THREE.Color();
const pisG = { plume: z3IM(merge([[sph(.03, 9, 6), '#ffffff', M9(.007, .009, .008, .42, .1, 1.2, -.08, .12)], [sph(.028, 9, 6), '#dcdce2', M9(-.008, .009, .002, .34, .1, 1.1, -.08, -.14)], [sph(.015, 7, 5), '#8a8a94', M9(.002, .0125, .032, .75, .12, .8, -.08)], [cyl(.0018, .0024, .1, 5), '#fff6e0', M9(0, .013, -.012, 1, 1, 1, Math.PI / 2 - .05)], [cyl(.0014, .0022, .032, 5), '#fff6e0', M9(0, .009, -.05, 1, 1, 1, Math.PI / 2)]]), PIN, .003),
  poil: z3IM(merge([0, 1, 2, 3, 4, 5].map(i => [sph(.012, 6, 4), i % 2 ? '#ffffff' : '#e2dcd4', M9(Math.cos(i * 2.2) * .011, .006 + .003 * (i % 3), Math.sin(i * 2.2) * .011, 1.15, .42, .6, 0, i * 1.3, .3)])), PIN, .003),
  noix: z3IM(merge([[new THREE.SphereGeometry(.013, 9, 6, 0, TAU, 0, Math.PI * .56), '#a5682f', M9(0, .003, 0, 1, 1, 1, Math.PI * .86)], [new THREE.SphereGeometry(.013, 9, 6, 0, TAU, 0, Math.PI * .5), '#c98a4a', M9(.026, .009, .008, 1, .9, 1, .5, 0, 1.2)], [sph(.004, 5, 4), '#f0dcb0', M9(.012, .003, .02)], [sph(.003, 5, 4), '#f0dcb0', M9(-.015, .002, .014)], [sph(.0035, 5, 4), '#8a5426', M9(.004, .002, -.02)]]), PIN, .0025),
  nid: z3IM(merge([[new THREE.TorusGeometry(.026, .0095, 6, 14), '#8a6a42', M9(0, .012, 0, 1, 1, .9, Math.PI / 2)], [new THREE.TorusGeometry(.023, .006, 5, 12), '#a98a58', M9(0, .019, 0, 1, 1, .8, Math.PI / 2, .12)], [sph(.02, 8, 5), '#6e5232', M9(0, .006, 0, 1, .3, 1)], [sph(.007, 6, 5), '#cfe6e4', M9(.006, .013, .004, 1, .5, 1)], ...[0, 1, 2, 3].map(i => [cyl(.0011, .0014, .03, 4), '#8a6a42', M9(Math.cos(i * 1.7) * .03, .012, Math.sin(i * 1.7) * .03, 1, 1, 1, 1.2, i * 1.9, .5)])]), PIN, .003) };
for (const k in pisG) for (const m of [pisG[k]]) Z2M.push(m);
const pisSrc = () => [...Z2.foxes.filter(f => !f.kit).map(e => ['poil', '#e0823a', e, 'un renard', 'roux']), ...Z2.wolves.filter(w => !w.pup).map(e => ['poil', '#9aa0a8', e, 'un loup', 'gris']), ...CZ.walkers.filter(e => e.kind === 'deer' && !e.fa).map(e => ['poil', '#b98a58', e, 'un cerf', 'bruns']), ...Z2.flock.filter(e => !e.lamb).map(e => ['poil', '#f6f0e4', e, 'un mouton', 'de laine']), ...Z2.bears.map(e => ['poil', '#7a4f2e', e, 'un ours', 'bruns']), ...Z2.squirrels.map(e => ['noix', '#ffffff', e, 'un écureuil']), ...Z2.owls.map(e => ['plume', '#c9a878', e, 'une chouette']), ...(KL.O || []).map(e => ['plume', '#3a3a48', e, 'un choucas']), ...(TBR.on ? TBR.G : []).map(e => ['plume', '#c8ccd4', e, 'une grue']), ...(EP.T ? EP.T.M : []).map(e => ['plume', '#2c3860', e, 'un tétras'])].filter(x => x[2].p && isFinite(x[2].p.x));
 
 
 
const pisT = x => x.k === 'nid' ? 'Un nid vide, tombé avec les feuilles. Il a servi' : (x.k === 'plume' ? 'Une plume' : x.k === 'noix' ? 'Une noisette ouverte en deux' : `Une touffe de poils ${x.det}`).replace('poils de laine', 'laine') + `. ${cap(x.e && x.e.me && x.e.me.mo === undefined ? x.e.me.n : x.qui)} est passé${x.e && x.e.me ? meE(x.e.me) : /^une/.test(x.qui) ? 'e' : ''} par ici`;
PIS.brancher();
