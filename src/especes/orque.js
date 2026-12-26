class Orque extends Animal {
  apprendreAChasser(m, dt) {
    m.b = -9;
    m.et = (m.et ?? 3) - dt;
    const a = this.app || 0;
    if (m.et <= 0 && !(m.ch > 0)) {
      m.ch = 1.7;
      m.et = 5.4;
    }
    if (m.ch > 0) {
      m.ch -= dt;
      _va.copy(m.p).addScaledVector(m.h, 0.1).normalize();
      ocean.nager(m, _va, 0.03 + 0.02 * a, 1, dt, -0.012);
      ocean.profondeurVisee(m, R - 0.08, dt, 2.4, 0.1);
      if (Math.random() < dt * 12)
        lancerParticule(
          2,
          _vb
            .copy(m.p)
            .multiplyScalar(R + 0.012)
            .clone(),
          m.p,
          0,
          0,
          0.7,
          0.08 + 0.12 * a,
          '#fff'
        );
      if (m.ch <= 0) {
        this.app = Math.min(1, a + 0.07);
        this.ne++;
        const ok = this.app > 0.6;
        lancerGerbe(0, m.p, ['#ffffff', '#dff4ff'], ok ? 22 : 7, ok ? 0.7 : 0.3, ok ? 2 : 1.1, 0.9, 0.06, 3);
        Sons.bruit(ok ? 'splash' : 'plip', m.p);
        if (this.ne === 2) naissances.noter(ok ? 'ecole2' : 'ecole', m.p);
      }
    } else {
      const t = m.et * 0.5;
      offsetTo(this.p, this.h, t, 0.062, _vb);
      ocean.nager(m, _vb, 0.02, 2, dt, -0.02);
      ocean.profondeurVisee(m, R - 0.16, dt, 1.4, 0.12);
    }
  }
}
