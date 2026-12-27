/* ================= v428 : les rivières qui se déplacent =================
   Dans un virage, l'eau pousse. Elle ronge la berge du dehors, où des mottes tombent et des racines pendent ; elle laisse ses galets sur la berge du dedans.
   Chaque année la plage de galets s'élargit, les osiers s'y installent, et la rivière a bougé d'un pas sans que personne la voie bouger. */
class BergesQuiAvancent extends Systeme {
  on = 1;
  essai = 7;
  V = null;
  st = { virages: 0, mottes: 0 };

  constructor() {
    super('BQA');
  }

  recommencer() {
    this.V = null;
    this.essai = 7;
    this.st.mottes = 0;
  }

  /* les virages les plus serrés, là où le terrain est doux */
  peupler() {
    const C = [];
    ruisseaux.R.forEach((r, ri) => {
      for (let i = 4; i < r.P.length - 4; i++) {
        const o = r.P[i];
        if (o.lac || !o.p) continue;
        _bvA
          .copy(o.p)
          .sub(r.P[i - 4].p)
          .normalize();
        _bvB
          .copy(r.P[i + 4].p)
          .sub(o.p)
          .normalize();
        const v = _bvC.crossVectors(_bvA, _bvB).dot(o.p);
        if (Math.abs(v) < 0.3 || Planete.altitude(o.p) < 0.012 || Planete.altitude(o.p) > 0.1) continue;
        C.push({ r, ri, i, v, o });
      }
    });
    C.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
    const V = [];
    for (const c of C) {
      if (V.length >= (SUR_TELEPHONE ? 4 : 6)) break;
      if (V.some(x => Sphere.distance(x.o.p, c.o.p) < 0.1)) continue;
      V.push(this.garnir(c, V.length));
    }
    this.V = V;
    this.st.virages = V.length;
  }

  garnir(c, n) {
    const g = hasardSeme(4280 + n * 7),
      /* v > 0 : on tourne à gauche ; le dedans du virage est de ce côté */
      s = Math.sign(c.v),
      G = [],
      M = [];
    for (let j = -3; j <= 3; j++) {
      const q = c.r.P[c.i + j],
        h = c.r.P[c.i + j + 1].p.clone().sub(c.r.P[c.i + j - 1].p);
      h.addScaledVector(q.p, -h.dot(q.p)).normalize();
      const x = new V3().crossVectors(q.p, h),
        w = (q.w0 || 0.03) / R,
        pli = 1 - Math.abs(j) / 4.2;
      for (let k = 0; k < 5; k++) {
        const u = (k + g()) / 5,
          p = q.p
            .clone()
            .addScaledVector(x, s * (w * 0.75 + (0.003 + 0.017 * u) * (0.4 + pli)))
            .addScaledVector(h, (g() - 0.5) * 0.01)
            .normalize();
        G.push({
          p,
          h: Sphere.capTire(p, g),
          u,
          e: 0.6 + 0.8 * g(),
          c: Math.floor(g() * 4),
          y: Planete.rayonDuSol(p),
          os: k === 3 && j % 2 === 0
        });
      }
      if (Math.abs(j) < 3) {
        const p = q.p
          .clone()
          .addScaledVector(x, -s * (w * 1.02 + 0.002))
          .normalize();
        M.push({ p, h: x.clone().multiplyScalar(-s), y: Planete.rayonDuSol(p), ph: g() * 9, e: 0.8 + 0.4 * g(), t: g() * 60, k: 0 });
      }
    }
    return { ...c, G, M, p: c.o.p, s0: Math.floor(g() * 5) };
  }

  /* de zéro à un, puis une crue emporte tout et cela recommence */
  static age(v) {
    const an = memoireDePlanete.m ? memoireDePlanete.m.an : 1;
    return (((an + v.s0) % 9) + (ecosysteme.si + ecosysteme.f) / 4) / 9;
  }

  vivre(dt) {
    if (!this.on || relief.play || !ruisseaux.on) return;
    if (!this.V) {
      if (this.monTour(dt)) this.peupler();
      return;
    }
    for (const v of this.V) {
      if (!Regard.estAutour(v.p, 0.4)) continue;
      const fort = v.o.r ? (v.o.r.k ?? 1) : 1;
      for (const m of v.M) {
        /* la motte penche, longtemps, puis se laisse aller */
        m.t += dt * (0.4 + Math.max(0, fort - 0.7));
        const c = m.t % 90;
        if (c < (m.c0 || 0)) this.st.mottes++;
        if (c > 84 && !(m.c0 > 84) && Regard.estPres(m.p))
          lancerParticule(2, _bvA.copy(m.p).multiplyScalar(m.y + 0.02), m.p, 0, 0, 1.1, 0.07, '#fff');
        m.c0 = c;
        m.k = c > 84 ? (90 - c) / 6 : adoucirEntre(0, 8, c);
        m.a = adoucirEntre(30, 84, c) * 0.55 + adoucirEntre(84, 87, c) * 1.1;
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of bqTous) m.count = 0;
    if (!this.V || !ruisseaux.on || relief.play || positionDeVue.d > 18) return;
    for (const v of this.V) {
      if (!Regard.estAutour(v.p, 0.4) || Regard.estCache(v.p)) continue;
      const a = BergesQuiAvancent.age(v),
        k = 0.25 + 0.75 * Math.min(1, a * 1.4);
      for (const o of v.G) {
        const q = clamp((k - o.u * 0.8) * 5, 0, 1);
        if (q < 0.02) continue;
        Dessin.repereEn(o.p, o.h, o.y - 0.001, o.e * 1.35 * q);
        Dessin.ajouter(bqGalet, _zM, _bvK.set(['#d8d0c0', '#b8b4ac', '#c8b8a0', '#a8a49c'][o.c]));
        if (o.os && a > 0.45) {
          const f = ecosysteme.si;
          Dessin.repereEn(o.p, o.h, o.y, 1.5 * clamp((a - 0.45) * 2.4, 0, 1) * o.e, 0.05 * leVent * Math.sin(now * 1.5 + o.u * 9));
          Dessin.ajouter(bqOsier, _zM, _bvK.set(f === 3 ? '#c89058' : f === 2 ? '#f0d070' : '#ffffff'));
        }
      }
      for (const m of v.M) {
        if (m.k < 0.02) continue;
        Dessin.repereEn(m.p, m.h, m.y + 0.002, m.e * 1.25 * m.k, -m.a);
        Dessin.ajouter(bqMotte, _zM, _bvK.set(ecosysteme.si === 2 ? '#f0dca0' : '#ffffff'));
      }
    }
  }

  raconter(L) {
    if (!this.V || positionDeVue.d > 16) return;
    for (const v of this.V)
      if (v.p.dot(contemplation.vc) > 0.997)
        L.push({
          k: 'lieu',
          p: v.p,
          o: v,
          t:
            BergesQuiAvancent.age(v) > 0.45
              ? 'La rivière s’est écartée d’un pas. Les osiers ont pris sa place'
              : 'D’un côté elle prend, de l’autre elle donne. La rivière bouge'
        });
  }
}
const bergesQuiAvancent = new BergesQuiAvancent();
const _bvA = new V3(),
  _bvB = new V3(),
  _bvC = new V3(),
  _bvK = new THREE.Color();
const bqGalet = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0125, 8, 5), '#ffffff', Forme.place(0, 0.002, 0, 1.2, 0.45, 0.9)],
      [Forme.sphere(0.0085, 7, 5), '#e8e4dc', Forme.place(0.0165, 0.001, 0.007, 1, 0.5, 1.25)],
      [Forme.sphere(0.0065, 7, 4), '#d4cec4', Forme.place(-0.012, 0.001, 0.012, 1.2, 0.5, 0.9)]
    ]),
    SUR_TELEPHONE ? 80 : 160
  ),
  bqOsier = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => {
        const a = i * 1.05,
          h = 0.075 + 0.02 * (i % 3),
          b = Forme.point(0.018 * Math.sin(a), h, 0.018 * Math.cos(a));
        return [
          Forme.branche(Forme.point(0.003 * Math.sin(a), 0, 0.003 * Math.cos(a)), b, 0.0016, 0.0008, '#b8703c'),
          ...[0.45, 0.7, 0.95].map(u => [
            Forme.sphere(0.0058, 6, 4),
            u > 0.6 ? '#a4c46c' : '#8ab05a',
            Forme.place(0.021 * u * Math.sin(a) + 0.004, h * u, 0.021 * u * Math.cos(a), 0.5, 1.9, 0.5, 0.3, a)
          ])
        ];
      }).flat()
    ),
    SUR_TELEPHONE ? 10 : 24
  ),
  bqMotte = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.036, 0.014, 0.02), '#7a5a40', Forme.place(0, -0.004, 0.002, 1, 1, 1, 0.1, 0.08)],
      [Forme.sphere(0.0165, 8, 4), '#7fb84e', Forme.place(-0.006, 0.0045, 0.001, 1.1, 0.3, 0.72)],
      [Forme.sphere(0.013, 8, 4), '#6fa844', Forme.place(0.011, 0.0045, 0.002, 1, 0.3, 0.8)],
      ...[-1, 0, 1].map(i =>
        Forme.branche(Forme.point(i * 0.011, -0.008, 0.01), Forme.point(i * 0.013, -0.026, 0.016), 0.0011, 0.0004, '#c8a880')
      )
    ]),
    SUR_TELEPHONE ? 20 : 32,
    0.0015
  );
const bqTous = [bqGalet, bqOsier, bqMotte];
Z2M.push(bqGalet, bqOsier);
bergesQuiAvancent.brancher();
