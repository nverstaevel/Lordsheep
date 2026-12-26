class Merle extends Animal {
  garderSonNid() {
    const c = batisseurs.chantier(this);
    if (c && !c.tr.dead && this.brin) return c.tr;
    const n = alliances.N.find(n => n.m === this);
    return n && !n.tr.dead && n.tr.amt >= 1 && Math.random() < (n.st === 'petits' ? 0.85 : 0.5) ? n.tr : null;
  }
}
