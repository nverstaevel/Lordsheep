/* ================= v287 : l'année en une promenade =================
   L'année entière passait au hasard des rencontres. Elle suit maintenant un chemin : le printemps sous les hêtres et les cerisiers, l'été vers la mer et la savane, l'automne chez les érables, l'hiver du côté de la neige. */
class PromenadeDeLAnnee {
  an = -1;
  E = [];
  n = 0;

  lieux() {
    if (this.an === anneeEntiere.n && this.E.length) return this.E;
    this.an = anneeEntiere.n;
    const b = k => quatreBois.S.filter(s => s.k === k).map(s => s.p),
      ok = L => L.filter(p => p && isFinite(p.x));
    this.E = [
      ok([...b('hetre'), ...b('bambou')]),
      ok([...b('pin'), autruches.F && autruches.F.A[0].p, jungle.c]),
      ok(b('erable')),
      ok([ruisseauxVivants.m && ruisseauxVivants.m.top, chapeauDeMontagne.p, vieDesManchots.C && vieDesManchots.C.home])
    ];
    return this.E;
  }

  /* plus on est près du pays de la saison, plus la scène compte */
  poids(p) {
    let v = 1;
    for (const q of this.lieux()[ecosysteme.si]) v = Math.max(v, 1 + 3.2 * Sphere.adoucir(0.5, 0.12, Sphere.distance(p, q)));
    if (v > 2) this.n++;
    return v;
  }
}
const promenadeDeLAnnee = new PromenadeDeLAnnee();
