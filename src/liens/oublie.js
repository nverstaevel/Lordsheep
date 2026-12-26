/* ================= v266 : ça ne s'oublie pas =================
   Celui qui a baissé la tête s'en souvient. Quand l'autre approche, il lève les yeux, attend, et fait un détour. Il n'y a plus besoin de se battre. */
class RivalitesOubliees extends Systeme {
  t = 3;
  st = 0;

  constructor() { super('RVL'); }

  vivre(dt) { return rvlSim(dt); }
}
const RVL = new RivalitesOubliees();
function rvlSim(dt) { if (MT.play || !isCozy() || !CAR.on || (RVL.t -= dt) > 0) return; RVL.t = 1.2; for (const [k, L] of [['sheep', Z2.flock], ['deer', CZ.walkers]]) for (const e of L) { if (!e.me || !e.me.per || k === 'deer' && e.kind !== 'deer' || e.p.dot(CZ.vc) < .85 || !caLibre(k, e) || e.cra || (e.rvc = (e.rvc || 0) - 1.2) > 0) continue; const o = L.find(x => x !== e && x.me && x.me.id === e.me.per && !x.adieu); if (!o || !o.moving || angB(o.p, e.p) > .085) continue; _gx1.copy(o.p).sub(e.p); if (o.head && _gx1.dot(o.head) > 0) continue; const ok = CAK[k].ok(e), p = offsetDirVers(e.p, o.p, .075); _gx2.copy(e.p).multiplyScalar(2 * e.p.dot(p)).sub(p).normalize(); const q = _gx2.clone(); if (!ok(q)) continue; if (caLance(k, e, 'cede', { p: q, o, d: 5 })) { e.rvc = 30; RVL.st++; PLB.noter('rvcede', e.p, 260); } } }
RVL.brancher();
