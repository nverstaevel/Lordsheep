/* ================= v250 : la branche du dessus =================
   Le cerf se dresse sur ses pattes arrière pour les feuilles que les autres n'atteignent pas. Ce qui tombe, quelqu'un d'autre le mange. */
class DeboutSurLaBranche extends Systeme {
  t = 6;
  n = 0;

  constructor() { super('DBT'); }

  recommencer() { this.t = 6; }

  vivre(dt) { if (MT.play || !isCozy() || (this.t -= dt) > 0) return; this.t = rnd(5, 9); if (ECO.si === 3) return; const L = CZ.walkers.filter(e => e.kind === 'deer' && !e.fa && !e.cra && e.p.dot(CZ.vc) > .86 && caLibre('deer', e)); if (!L.length) return; const e = pick(L), t = nearestIn(trees, e.p, .16, t => !t.dead && t.amt >= 1 && !t.sap); if (!t) return; const a = _gx1.copy(e.p).sub(t.p); a.addScaledVector(t.p, -a.dot(t.p)).normalize(); const p = new V3().copy(t.p).addScaledVector(a, .034).normalize(); if (!CAK.deer.ok(e)(p)) return; if (caLance('deer', e, 'debout', { p, lieu: t.p })) this.n++; }
}
const DBT = new DeboutSurLaBranche();
 
function dbQ(e, c, dt, q, tourne) { const t = c.t; tourne(c.lieu); c.db = t > .6 && t < c.d - 1.4 && Math.sin(t * .8 + .4) > -.55 ? 1 : 0; q.h = c.db ? -.32 + .1 * Math.sin(t * 8) : -.1; q.y = c.db ? .18 * Math.sin(t * 2.1) : 0; if (c.db && Math.random() < dt * 5) { _gx1.copy(e.p).addScaledVector(e.head, .02).normalize(); spawnPart(0, _gx2.copy(_gx1).multiplyScalar(czGr(_gx1) + .85), _gx1, rnd(-.1, .1), -.05, 2.2, .035, ECO.si === 2 ? pick(['#e0a040', '#c8602c']) : pick(['#7fc24a', '#a4d86a']), .25); } if (t > 3) GXC.noterVu('dbbranche', e.p); }
DBT.brancher();
/* le corps, vu de l'image : se dresser, bondir, glisser, culbuter */
function gxCorps(e, r, rdt, leg) { const w = e.cra && e.cra.k === 'debout' && e.cra.db ? 1 : 0; if (w || r.db > .01) { r.db = (r.db || 0) + (w - (r.db || 0)) * Math.min(1, rdt * 2.6); _tilt -= .92 * r.db; } if (gxPlus) gxPlus(e, r, rdt, leg); }
var gxPlus = null;
