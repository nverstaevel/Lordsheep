class Merle extends Animal {
  garderSonNid() {
    const n = alliances.N.find(n => n.m === this);
    return n && !n.tr.dead && n.tr.amt >= 1 && Math.random() < (n.st === 'petits' ? 0.85 : 0.5) ? n.tr : null;
  }
}
