/* ================= v241 : la vue dégagée =================
   Les grosses bêtes qui passent devant comptent maintenant comme les arbres : la caméra les contourne. Et trois grandes plantes oubliées deviennent transparentes elles aussi. */
class FeuillagesEcartes {
  on = 1;
  n = 0;

  betes(L) { if (!this.on || !CF7.fol) return; const o = CF7.fol.o; let n = 0; for (const [M, r, h] of [[Z2.flock, .021, .5], [CZ.walkers, .026, .8], [Z2.wolves, .02, .5]]) for (const e of M) { if (e === o || e.lamb || e.fa || e.moving) continue; const d = e.p.dot(CF); if (d < Math.cos(.3) || d > Math.cos(.022)) continue; L.push({ p: e.p, h, r }); if (++n > 24) return; } }
}
const VGE = new FeuillagesEcartes();
 
