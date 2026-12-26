/* ================= v241 : la vue dégagée =================
   Les grosses bêtes qui passent devant comptent maintenant comme les arbres : la caméra les contourne. Et trois grandes plantes oubliées deviennent transparentes elles aussi. */
class FeuillagesEcartes {
  on = 1;
  n = 0;

  betes(L) {
    if (!this.on || !confortDeVue.fol) return;
    const o = confortDeVue.fol.o;
    let n = 0;
    for (const [M, r, h] of [
      [betes.flock, 0.021, 0.5],
      [contemplation.walkers, 0.026, 0.8],
      [betes.wolves, 0.02, 0.5]
    ])
      for (const e of M) {
        if (e === o || e.lamb || e.fa || e.moving) continue;
        const d = e.p.dot(faceAuCiel);
        if (d < Math.cos(0.3) || d > Math.cos(0.022)) continue;
        L.push({ p: e.p, h, r });
        if (++n > 24) return;
      }
  }
}
const feuillagesEcartes = new FeuillagesEcartes();
