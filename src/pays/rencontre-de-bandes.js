/* ================= v402 : quand deux groupes se croisent =================
   Deux bandes de mangoustes se trouvent nez à nez. Chacune se serre, poil hérissé, et avance d'un seul bloc, puis recule. À trois reprises on se mesure ainsi, sans se toucher.
   La plus petite bande finit par céder le terrain. On ne se bat presque jamais. */
class RencontresDeBandes {
  X = null;
  cd = 12;
  st = { face: 0, cedes: 0 };

  vivre2(B, dt) {
    this.cd -= dt;
    if (this.X) return this.mesurer(dt);
    if (this.cd > 0) return;
    this.cd = 1;
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i],
          b = B[j],
          ok = x => ['va', 'fouille', 'erre'].includes(x.st) && x.cd < 0 && x.M.length > 2;
        if (ok(a) && ok(b) && Sphere.distance(a.c, b.c) < 0.14) return this.commencer(a, b);
      }
    /* les territoires se touchent : de temps en temps, l'une va voir au bord */
    if (B.length > 1 && Math.random() < 0.02) {
      const [a, b] = B;
      if (a.st === 'fouille' && b.st === 'fouille' && a.den && b.den) {
        const m = _mgrB.copy(a.den.p).add(b.den.p).normalize();
        if (BandesDeMangoustes.ok(m)) {
          a.st = b.st = 'va';
          a.tg = m.clone();
          b.tg = m.clone();
          a.t = b.t = 60;
        }
      }
    }
  }

  commencer(a, b) {
    const m = a.c.clone().add(b.c).normalize();
    this.X = { a, b, m, t: 0, dir: Sphere.decalerVers(m, b.c, 0.1).sub(m).normalize(), n: 0 };
    a.st0 = a.den ? 'fouille' : 'erre';
    b.st0 = b.den ? 'fouille' : 'erre';
    a.st = b.st = 'face';
    this.st.face++;
    if (Regard.estAutour(m, 0.2)) Sons.bruit('grunt', m);
  }

  mesurer(dt) {
    const X = this.X;
    X.t += dt;
    /* 5 s pour se ranger, puis trois avancées de chaque côté, de 4 s */
    const u = X.t - 5,
      tour = Math.floor(u / 4),
      f = u < 0 ? 0 : Math.sin(((u % 4) / 4) * Math.PI);
    if (tour >= 6) return this.finir();
    [X.a, X.b].forEach((b, s) => {
      const sg = s ? 1 : -1,
        moi = u >= 0 && tour % 2 === s;
      b.elan = moi ? f : 0;
      const rec = 0.036 - (moi ? 0.018 * f : 0) + (u >= 0 && !moi ? 0.011 * f : 0),
        n = b.M.length,
        l = Math.ceil(n / 2);
      _mgrA.crossVectors(X.m, X.dir).normalize();
      b.M.forEach((m, i) => {
        const r = Math.floor(i / l),
          x = (i % l) - (l - 1) / 2 + (r ? 0.5 : 0);
        m.but = m.but || new V3();
        m.but
          .copy(X.m)
          .addScaledVector(X.dir, sg * (rec + 0.016 * r))
          .addScaledVector(_mgrA, x * 0.0145)
          .normalize();
        m.dr = !moi && (r || (i + tour) % 2);
        if (!m.v) {
          _mgrC.copy(X.dir).multiplyScalar(-sg);
          m.h
            .lerp(_mgrC, Math.min(1, dt * 5))
            .addScaledVector(m.p, -m.h.dot(m.p))
            .normalize();
        }
      });
      b.c
        .copy(X.m)
        .addScaledVector(X.dir, sg * 0.05)
        .normalize();
    });
  }

  finir() {
    const { a, b, m } = this.X,
      p = a.M.length === b.M.length ? (Math.random() < 0.5 ? a : b) : a.M.length < b.M.length ? a : b;
    for (const x of [a, b]) {
      x.st = x.st0;
      x.t = rnd(8, 14);
      x.cd = rnd(90, 150);
      x.elan = 0;
      for (const e of x.M) e.dr = 0;
    }
    /* la plus petite s'en retourne chez elle */
    if (p.den) {
      p.st = 'va';
      p.tg = p.den.p;
      p.t = 40;
    } else p.tg = Sphere.decalerVers(m, _mgrA.copy(p.c), 0.18);
    this.st.cedes++;
    this.X = null;
    this.cd = 20;
  }
}
const rencontresDeBandes = new RencontresDeBandes();
const _mgrC = new V3();
