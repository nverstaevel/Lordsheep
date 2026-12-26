/* ================= v204 : de l'air entre les troupeaux =================
   Quand deux troupes se croisent, chacune fait un détour. On ne pousse que ceux qui marchent déjà : personne ne glisse, personne ne se réveille. */
class AirEntreTroupeaux extends Systeme {
  n = 0;
  k = 0;

  constructor() {
    super('TRV');
  }

  vivre(dt) {
    if (relief.play || positionDeVue.d > 24) return;
    this.k += dt;
    if (this.k < 0.1) return;
    dt = Math.min(0.25, this.k);
    this.k = 0;
    const A = [];
    trvG.forEach((f, g) => {
      const L = f();
      if (L) for (const x of L) if (x.p && !x.dead && x.p.dot(contemplation.vc) > 0.86) A.push([x, g]);
    });
    for (const [x, g] of A) {
      const w = x._tr || (x._tr = x.p.clone()),
        v = Sphere.distance(w, x.p) / dt;
      w.copy(x.p);
      if (v < 0.0012 || v > 0.06 || x.run > 0 || x.lamb || x.fa || x.petit || x.mom || x.pe) continue;
      let px = 0,
        py = 0,
        pz = 0;
      for (const [y, k] of A) {
        if (k === g) continue;
        const m = trvR[g] + trvR[k],
          d = Sphere.distance(x.p, y.p);
        if (d > m || d < 1e-5) continue;
        const q = (m - d) / m / d;
        px += (x.p.x - y.p.x) * q;
        py += (x.p.y - y.p.y) * q;
        pz += (x.p.z - y.p.z) * q;
      }
      if (!px && !py && !pz) continue;
      const r = px * x.p.x + py * x.p.y + pz * x.p.z;
      _tr1.set(px - r * x.p.x, py - r * x.p.y, pz - r * x.p.z);
      const l = _tr1.length();
      if (l < 1e-6) continue;
      _tr2
        .copy(x.p)
        .addScaledVector(_tr1, (Math.min(v * 0.9, 0.009) * dt * Math.min(1, l)) / l)
        .normalize();
      if ((x.ok || Planete.convientALaCourse)(_tr2) && !Planete.estMouille(_tr2, 0.004)) {
        x.p.copy(_tr2);
        w.copy(_tr2);
        this.n++;
      }
    }
  }
}
const airEntreTroupeaux = new AirEntreTroupeaux();
const _tr1 = new V3(),
  _tr2 = new V3(),
  trvG = [
    () => betes.flock,
    () => contemplation.walkers.filter(e => e.kind === 'deer'),
    () => contemplation.walkers.filter(e => e.kind === 'camel'),
    () => betesDesPays.boars,
    () => savaneEtLagune.on && savaneEtLagune.G && savaneEtLagune.G.M,
    () => savane.on && savane.G && savane.G.M,
    () => bushAustralien.on && bushAustralien.K && bushAustralien.K.M,
    () => toundra.on && toundra.M && toundra.M.L,
    () => cheminsDesBetes.on && cheminsDesBetes.C && cheminsDesBetes.C.M,
    () => tourbiere.on && tourbiere.G.filter(g => g.y < 0.05 && g.st !== 'loin')
  ],
  trvR = [0.034, 0.04, 0.05, 0.034, 0.06, 0.055, 0.036, 0.04, 0.042, 0.03];

airEntreTroupeaux.brancher();
