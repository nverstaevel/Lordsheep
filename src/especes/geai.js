class Geai extends Animal {
  donnerLAlerte(th) {
    this.cd = rnd(16, 26);
    this.cr = 1.6;
    alliances.st.cri++;
    Sons.bruit('geai', this.p);
    Animal.orienter(this, th.p, 1);
    contemplation.evenement('geaicri', this.p);
    Carnet.remarquer('geaicri', this.p);
    alliances.on2 = 1;
    alliances.onde = { p: this.p.clone(), y: this.y, t: 0 };
    let n = 0;
    for (const r of lapins)
      if (r.alive && r.p.dot(this.p) > Math.cos(0.17)) {
        r.jay = rnd(1.6, 2.6);
        r.jth = th;
        n++;
      }
    for (const e of contemplation.walkers)
      if (e.kind === 'deer' && !e.adieu && !e.duel && !(e.run > 0) && e.p.dot(this.p) > Math.cos(0.2)) {
        e.run = rnd(2, 3.2);
        e.z3 = null;
        e.st = 'walk';
        e.tg = betes.fuirLoinDe(e, th, 0.13);
        n++;
      }
    for (const v of betesDesPays.voles) if (v.st === 'out' && v.p.dot(this.p) > Math.cos(0.15)) v.st = 'flee';
    const L = alliances.L;
    if (th === L && ['rampe', 'affut'].includes(L.st)) {
      L.st = 'rode';
      L.tg = null;
      L.prey = null;
      L.cd = rnd(25, 45);
      L.vexe = 4;
    }
    return n;
  }
}
