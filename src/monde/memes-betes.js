/* ================= v195 : les mêmes bêtes =================
   Le terrier qu'on ouvre est celui de quelqu'un. Si le blaireau est dehors, son lit est vide ; s'il rentre, on le voit descendre.
   Et ceux qui sont sortis passent au-dessus de la coupe, à leur vraie place. */
class BetesDeChaqueMonde {
  t = -9;
  L = [];
  st = { rentre: 0, sort: 0 };

  /* toutes les vraies maisons : genre de coupe, bête, lieu, habitants, « dedans ? », chambres, taille */
  les() {
    const t = souffleVivant.value;
    if (t - this.t < 2 && t >= this.t) return this.L;
    this.t = t;
    const L = (this.L = []),
      a = (k, q, p, E, d, u, s) => {
        if (p && E && E.length) L.push({ k, q, p, E, d, u, s });
      };
    if (vieDesSuricates.C) a('suri', 'suricate', vieDesSuricates.C.p, vieDesSuricates.C.S, e => e.st === 'in', [4, 6], 0.8);
    if (alliances.on && alliances.M && alliances.M.T.length)
      a('marmotte', 'marmotte', alliances.M.T[0].p, alliances.M.S, e => e.st === 'in', [3], 1.05);
    if (alliances.on && alliances.B) a('blaireau', 'blaireau', alliances.B.home, [alliances.B], e => e.st === 'in', [3], 1.9);
    if (savane.on) {
      if (savane.F) a('sable', 'fennec', savane.F.nid, [savane.F], e => e.st === 'dort', [1], 1.25);
      for (const j of savane.J) a('sable', 'gerboise', j.nid, [j], e => e.st === 'trou', [3], 0.55);
    }
    if (bushAustralien.on && bushAustralien.W)
      a('wombat', 'wombat', bushAustralien.W.nid, [bushAustralien.W], e => e.st === 'dort', [2], 2.1);
    if (grandAutomne.H) for (const b of grandAutomne.H.B) a('mulot', 'hamster', b.tr, [b], e => e.st === 'trou', [3], 0.62);
    return L;
  }
}
const betesDeChaqueMonde = new BetesDeChaqueMonde();
