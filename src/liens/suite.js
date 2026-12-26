/* ================= v268 : là où l'on est né =================
   Une fois l'an, au printemps, certains quittent le troupeau un moment. Ils vont à un endroit où il n'y a rien. Ils sentent l'herbe, restent un peu, et reviennent. */
class Heritage extends Systeme {
  t = 8;
  n = 0;

  constructor() { super('NAL'); }

  vivre(dt) { return naSim(dt); }
}
const NAL = new Heritage();
function naSim(dt) { if (MT.play || !isCozy() || !CAR.on || !ME.on || (NAL.t -= dt) > 0) return; NAL.t = 4; for (const e of Z2.flock) if (e.lamb && e.me && !e.me.np) { e.me.np = tl3(e.p); ME.sale = 1; } for (const e of CZ.walkers) if (e.fa && e.me && !e.me.np) { e.me.np = tl3(e.p); ME.sale = 1; } if (ECO.si !== 0) return; for (const [k, L] of [['sheep', Z2.flock], ['deer', CZ.walkers]]) for (const e of L) { const i = e.me; if (!i || !i.np || e.lamb || e.fa || i.npa === ECO.year || e.cra || e.p.dot(CZ.vc) < .8 || !caLibre(k, e)) continue; const p = tlV(i.np), d = angB(p, e.p); if (d < .03 || d > .34 || !CAK[k].ok(e)(p)) continue; if (caLance(k, e, 'natal', { p, d: 15 })) { i.npa = ECO.year; NAL.n++; return; } } }
NAL.brancher();
