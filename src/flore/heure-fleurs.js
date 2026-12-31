/* ================= v256 : l'heure des fleurs =================
   Un champ de tournesols suit le soleil d'un bord à l'autre du ciel ; la nuit, sans que personne ne regarde, il se retourne vers l'est. À côté, les belles-de-nuit s'ouvrent quand tout se ferme. */
class HeureDesFleurs extends Systeme {
  S = null;
  i = 0;
  st = {};

  constructor() {
    super('TSO');
  }

  recommencer() {
    Object.assign(this, { S: null, i: 0, rn: null });
  }

  vivre(dt) {
    if (relief.play || !quatreBois.fait) return;
    if (!this.S) {
      const rn = this.rn || (this.rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 256));
      for (let j = 0; j < 6 && !this.S; j++) {
        const y = rn() * 1.1 - 0.55,
          r = Math.sqrt(1 - y * y),
          a = rn() * TAU,
          q = _pl1.set(Math.cos(a) * r, y, Math.sin(a) * r);
        if (++this.i > 900) {
          this.S = { p: null, I: [] };
          return;
        }
        if (
          !Planete.convientAuxArbres(q) ||
          !Planete.estDegage(q, 0.07) ||
          quatreBois.S.some(s => Sphere.distance(s.p, q) < 0.2) ||
          [bushAustralien.on && bushAustralien.c, jungle.on && jungle.c, grandEte.c].some(c => c && Sphere.distance(c, q) < 0.2)
        )
          continue;
        let ok = 0;
        for (let k = 0; k < 8; k++) if (Planete.convientAuxArbres(Sphere.decaler(q, 0.05, k * 0.785, _pl2))) ok++;
        if (ok < 8) continue;
        const S = (this.S = { p: q.clone(), I: [], N: [], h: new V3() }),
          A = Sphere.capTire(S.p, rn),
          B = new V3().crossVectors(S.p, A);
        for (let x = -4; x <= 4; x++)
          for (let z = -3; z <= 3; z++) {
            if (S.I.length >= pourCeBois(48)) break;
            const p = S.p
              .clone()
              .addScaledVector(A, x * 0.0125 + (rn() - 0.5) * 0.005)
              .addScaledVector(B, z * 0.0145 + (rn() - 0.5) * 0.005)
              .normalize();
            if (Planete.convientAuxArbres(p)) S.I.push({ p, s: 0.85 + 0.4 * rn(), d: rn() * 0.12, ph: rn() * 9 });
          }
        for (let i = 0; i < pourCeBois(12); i++) {
          const p = Sphere.decaler(S.p, 0.075 + 0.012 * rn(), i * 2.4, new V3());
          if (Planete.convientAuxArbres(p)) S.N.push({ p, h: Sphere.capTire(p, rn), s: 1 + 0.4 * rn(), ph: rn() * 9 });
        }
      }
      return;
    }
    const S = this.S;
    if (!S.p || S.p.dot(contemplation.vc) < 0.9) return;
    const el = S.p.dot(directionDuSoleil); /* la tangente vers le soleil ; la nuit, vers l'endroit où il reviendra */
    _pl1.copy(directionDuSoleil).addScaledVector(S.p, -el);
    if (el < -0.05) {
      const l = Math.atan2(S.p.z, S.p.x) - 1.5708;
      _pl1.set(Math.cos(l), 0.35, Math.sin(l));
      _pl1.addScaledVector(S.p, -_pl1.dot(S.p));
    }
    if (_pl1.lengthSq() < 1e-6) return;
    _pl1.normalize();
    if (S.h.lengthSq() < 0.1) S.h.copy(_pl1);
    S.h.lerp(_pl1, Math.min(1, dt * (el < -0.05 ? 0.12 : 0.35))).addScaledVector(S.p, -S.p.dot(S.h));
    if (S.h.lengthSq() < 1e-3) S.h.copy(directionStable(S.p));
    S.h.normalize();
    S.el = (S.el ?? el) + (el - (S.el ?? el)) * Math.min(1, dt);
    if (ecosysteme.si === 1 && el > 0.2) quatreBois.noter('tssoleil', S.p);
    if (el < -0.1 && ecosysteme.si === 1) quatreBois.noter('tsnuit', S.p);
  }

  dessiner(rdt, now) {
    const A = [tsT, tsF, tsN, tsB];
    for (const m of A) m.count = 0;
    const S = this.S;
    if (!S || !S.p || relief.play || positionDeVue.d > 26 || S.p.dot(contemplation.vc) < 0.85 || S.h.lengthSq() < 0.5) return;
    const f = ecosysteme.f,
      v =
        ecosysteme.si === 0
          ? Sphere.adoucir(0.35, 1, f)
          : ecosysteme.si === 1
            ? 1
            : ecosysteme.si === 2
              ? 1 - Sphere.adoucir(0.45, 0.85, f)
              : 0,
      fl = ecosysteme.si === 0 ? 0 : ecosysteme.si === 1 ? Sphere.adoucir(0, 0.2, f) : 1 - Sphere.adoucir(0.25, 0.5, f),
      el = S.el ?? 0;
    if (v > 0.02)
      for (const o of S.I) {
        const k = clamp(v * 1.12 - o.d, 0, 1);
        if (k < 0.03) continue;
        const w = 0.05 * Math.sin(now * 1.3 + o.ph + o.p.x * 30) * (0.6 + (orages.s || 0));
        Dessin.repereEn(o.p, S.h, Planete.rayonDuSol(o.p) - 0.004, o.s * k * 1.35, w, w * 0.6);
        _plM.copy(_zM);
        Dessin.ajouter(tsT, _plM);
        const b = ecosysteme.si === 2 ? 0.95 : el < -0.05 ? 0.55 : lerp(0.05, -1.05, Sphere.adoucir(0.1, 1, el));
        /* tête haute à midi, vers l'horizon matin et soir */ Dessin.attacher(_fdB, _plM, 0, 0.35, 0.012, b, 0, 0);
        if (fl > 0.03) _fdB.scale(_pl2.set(fl, fl, fl));
        else _fdB.scale(_pl2.set(0.3, 0.3, 0.3));
        Dessin.ajouter(tsF, _fdB);
      }
    const n =
        ecosysteme.si === 3
          ? 0
          : ecosysteme.si === 0
            ? Sphere.adoucir(0.5, 1, f)
            : ecosysteme.si === 2
              ? 1 - Sphere.adoucir(0.5, 0.9, f)
              : 1,
      ou = Sphere.adoucir(0.12, -0.12, el);
    if (n > 0.02)
      for (const o of S.N) {
        Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.004, o.s * n * 1.5);
        _plM.copy(_zM);
        Dessin.ajouter(tsN, _plM);
        for (let i = 0; i < 5; i++) {
          const a = i * 2.4 + o.ph;
          Dessin.attacher(
            _fdB,
            _plM,
            0.034 * Math.cos(a),
            0.048 - 0.01 * (i % 2),
            0.034 * Math.sin(a),
            0.4 * Math.sin(a),
            0,
            -0.4 * Math.cos(a)
          );
          const z = 0.28 + 0.72 * ou;
          _fdB.scale(_pl2.set(z, 0.55 + 0.45 * ou, z));
          Dessin.ajouter(tsB, _fdB, _plC.set(['#f06aa8', '#ffd45c', '#f7a0c8'][(i + (o.ph | 0)) % 3]));
        }
      }
    for (const m of A)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    const S = this.S;
    if (S && S.p && S.p.dot(contemplation.vc) > 0.9 && ecosysteme.si !== 3) {
      const n = Horloge.faitNuit(S.p);
      L.push({
        k: 'lieu',
        p: S.p,
        o: S,
        t: n ? 'Les tournesols se retournent vers l’est, sans bruit' : 'Les tournesols regardent tous au même endroit'
      });
      for (const o of S.N)
        L.push({ k: 'lieu', p: o.p, o, t: n ? 'Les belles-de-nuit sont ouvertes' : 'Des belles-de-nuit, fermées jusqu’au soir' });
    }
  }

  signaler(L) {
    const S = this.S;
    if (S && S.p && ecosysteme.si === 1) L.push({ k: 'foret', p: S.p, d: 13.2, w: 5 });
  }
}
const heureDesFleurs = new HeureDesFleurs();
const tsT = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.34, 0), 0.009, 0.007, '#6a9a3c'),
    [Forme.sphere(0.05, 7, 4), '#7db04a', Forme.place(0.05, 0.14, 0.01, 1, 0.16, 0.6, 0, 0, 0.4)],
    [Forme.sphere(0.05, 7, 4), '#74a644', Forme.place(-0.048, 0.2, -0.01, 1, 0.16, 0.6, 0, 0, -0.4)],
    [Forme.sphere(0.04, 7, 4), '#86ba50', Forme.place(0.01, 0.09, 0.045, 0.6, 0.16, 1, -0.4)]
  ]),
  pourCeBois(48),
  0.003
);
const tsF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.036, 0.04, 0.016, 12), '#6b4326', Forme.place(0, 0, 0.004, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.022, 0.022, 0.02, 10), '#4c2e1b', Forme.place(0, 0, 0.007, 1, 1, 1, Math.PI / 2)],
    ...Array.from({ length: 13 }, (_, i) => {
      const a = (i * TAU) / 13;
      return [
        Forme.sphere(0.024, 6, 4),
        i % 2 ? '#ffd23c' : '#ffbe28',
        Forme.place(Math.cos(a) * 0.056, Math.sin(a) * 0.056, 0, 1.15, 0.5, 0.2, 0, 0, a)
      ];
    })
  ]),
  pourCeBois(48),
  0.003
);
const tsN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 7, 5), '#4f8a44', Forme.place(0, 0.022, 0, 1, 0.6, 1)],
      [Forme.sphere(0.036, 7, 5), '#5e9c50', Forme.place(0.045, 0.018, 0.02, 1, 0.6, 1)]
    ]),
    pourCeBois(12),
    0.003
  ),
  tsB = Forme.enNombreAvecContour(
    Forme.assembler([
      /* un liseron : l'entonnoir s'évase, son cœur est clair */
      [Modelage.clochette(0.02, 0.036, 8), '#ffffff', Forme.place(0, 0.008, 0, 1, 1, 1, Math.PI)],
      [Forme.sphere(0.0052, 6, 5), '#fff2a8', Forme.place(0, 0.0185, 0, 0.8, 1.5, 0.8)]
    ]),
    pourCeBois(60),
    0.0016
  );

heureDesFleurs.brancher();
