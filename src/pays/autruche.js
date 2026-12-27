/* ================= v271 : l'autruche =================
   Une grande dame et un monsieur en noir, et derrière, une file de petits rayés. À midi, quand le sol brûle, le père ouvre ses ailes : tout le monde dessous. */
class Autruches extends Systeme {
  F = null;
  t = 0;
  i = 0;
  st = {};

  constructor() {
    super('ATR');
  }

  recommencer() {
    this.F = null;
    this.i = 0;
  }

  vivre(dt) {
    if (relief.play || !savane.on || !savane.c) return;
    if (!this.F) {
      if (this.i++ > 80) return;
      const c = Sphere.autourDe(savane.c, 0.2, q => atOk(q) && Sphere.distance(q, savane.c) > 0.05, 30);
      if (!c) return;
      const o = (s, d) => ({
        s,
        p: c.clone().addScaledVector(Sphere.capAuHasard(c), d).normalize(),
        h: Sphere.capAuHasard(c),
        ph: rnd(0, 9),
        v: 0,
        a: 0,
        hd: 0
      });
      this.F = {
        c: c.clone(),
        A: [o('m', 0.01), o('f', 0.03), o('f', 0.035)],
        P: Array.from({ length: SUR_TELEPHONE ? 5 : 8 }, () => ({ p: c.clone(), h: Sphere.capAuHasard(c), v: 0, ph: rnd(0, 9) })),
        st: 'va',
        t: 3,
        but: null
      };
      this.F.A.forEach(e => (e.vp = e.p));
      return;
    }
    const F = this.F,
      m = F.A[0];
    if (m.p.dot(contemplation.vc) < 0.7) return;
    F.t -= dt;
    const el = m.p.dot(directionDuSoleil),
      chaud = el > 0.78 && ecosysteme.si !== 3 && !Planete.pleut(m.p);
    if (F.st !== 'nuit' && el < -0.12) F.st = 'nuit';
    else if (F.st === 'nuit' && el > -0.02) {
      F.st = 'va';
      F.t = 0;
    } else if (chaud && F.st !== 'ombre' && F.t <= 0) {
      F.st = 'ombre';
      F.t = rnd(14, 22);
    } else if (F.st !== 'nuit' && F.t <= 0) {
      if (F.st === 'va' && Math.random() < 0.6) {
        F.st = 'mange';
        F.t = rnd(6, 12);
      } else {
        const co = el < 0.5 && Math.random() < 0.35,
          b = Sphere.autourDe(F.c, co ? 0.19 : 0.12, atOk, 20);
        if (b) {
          F.st = co ? 'court' : 'va';
          F.but = b;
          F.t = co ? 9 : 14;
          if (co) quatreBois.noter('atcourt', m.p, 220);
        } else F.t = 4;
      }
    }
    if (F.st === 'ombre') {
      if (F.t < 12) quatreBois.noter('atombre', m.p, 260);
      if (!chaud) F.t = Math.min(F.t, 2);
    }
    F.A.forEach((e, i) => {
      let g = null,
        v = 0;
      if (F.st === 'va' || F.st === 'court') {
        g = i
          ? _pl2
              .copy(m.p)
              .addScaledVector(_pl3.crossVectors(m.p, m.h), i === 1 ? 0.046 : -0.048)
              .addScaledVector(m.h, -0.03)
              .normalize()
          : F.but;
        v = F.st === 'court' ? 0.075 : 0.016;
      } else if (i && Sphere.distance(e.p, m.p) > 0.065) {
        g = m.p;
        v = 0.015;
      }
      e.vb = 0;
      if (g) {
        const d = Sphere.distance(e.p, g);
        if (d > 0.008) {
          _pl1.copy(g).sub(e.p);
          gfVire(e.h, _pl1.normalize(), e.p, dt * (v > 0.03 ? 3 : 1.8));
          offsetDirVersV(e.p, e.h, v * dt * Math.min(1.35, 0.4 + d * 22), e.h, 0, _pl1);
          if (atOk(_pl1) || !atOk(e.p)) {
            e.p.copy(_pl1);
            e.vb = v;
          } else if (!i) {
            F.t = 0;
          }
        } else if (!i) F.t = Math.min(F.t, 0);
      }
      e.v += (e.vb - e.v) * Math.min(1, dt * 4);
      e.h.addScaledVector(e.p, -e.h.dot(e.p)).normalize();
    });
    F.P.forEach((e, i) => {
      let g;
      const S = F.st === 'ombre' || F.st === 'nuit';
      if (S)
        g = _pl2
          .copy(m.p)
          .addScaledVector(m.h, 0.012 * Math.cos(i * 2.4))
          .addScaledVector(_pl3.crossVectors(m.p, m.h), 0.013 * Math.sin(i * 2.4))
          .normalize();
      else {
        const w = i ? F.P[i - 1] : F.A[1];
        g =
          F.st === 'mange'
            ? _pl2
                .copy(m.p)
                .addScaledVector(m.h, 0.045 * Math.cos(i * 1.7 + F.A[1].ph))
                .addScaledVector(_pl3.crossVectors(m.p, m.h), 0.045 * Math.sin(i * 1.7 + F.A[1].ph))
                .normalize()
            : _pl2
                .copy(w.p)
                .addScaledVector(w.h, i ? -0.012 : -0.026)
                .normalize();
      }
      const d = Sphere.distance(e.p, g);
      let v = 0;
      if (d > 0.004) {
        v = Math.min(F.st === 'court' ? 0.1 : 0.035, d * 1.6 + 0.004);
        _pl1.copy(g).sub(e.p);
        gfVire(e.h, _pl1.normalize(), e.p, dt * 6);
        e.p.addScaledVector(_pl1, v * dt).normalize();
      }
      e.v += (v - e.v) * Math.min(1, dt * 5);
      e.h.addScaledVector(e.p, -e.h.dot(e.p)).normalize();
    });
  }

  dessiner(rdt, now) {
    for (const k in atM) atM[k].count = 0;
    const F = this.F;
    if (!F || relief.play || Dessin.auLoin(22) || F.A[0].p.dot(contemplation.vc) < 0.93) return;
    F.A.forEach((e, i) => {
      const nuit = F.st === 'nuit',
        om = F.st === 'ombre' && !i,
        mg = F.st === 'mange' && e.v < 0.004;
      e.a += ((om ? 1 : F.st === 'court' ? 0.35 : 0) - e.a) * Math.min(1, rdt * 2);
      e.hd += ((nuit ? 0.75 : mg ? (Math.sin(now * 0.5 + e.ph) > -0.3 ? 1 : 0) : 0) - e.hd) * Math.min(1, rdt * 1.8);
      e.bs = (e.bs || 0) + ((nuit ? 1 : 0) - (e.bs || 0)) * Math.min(1, rdt);
      const S = (i ? 0.91 : 1) * TAILLES.autruche,
        ph = (e.f = (e.f || 0) + rdt * (4 + e.v * 160) * (e.v > 0.003 ? 1 : 0)),
        w = Math.min(1, e.v * 60),
        dy = -0.19 * e.bs + 0.014 * w * Math.abs(Math.sin(ph));
      Dessin.repereEn(e.p, e.h, Planete.rayonDuSol(e.p) + dy * S, S);
      const M = _fdA.copy(_zM);
      Dessin.ajouter(atM.c, M, _plC.set(i ? '#a08a72' : '#33302f'));
      Dessin.attacher(
        _fdB,
        M,
        0,
        0.36,
        0.14,
        0.5 * w * (F.st === 'court' ? 0.6 : 0.2) + 2.15 * e.hd + 0.05 * Math.sin(ph * 2),
        nuit ? 0.5 : 0.5 * Math.sin(now * 0.45 + e.ph) * (1 - w),
        0
      );
      Dessin.ajouter(atM.n, _fdB);
      for (const c of [1, -1]) {
        const u = ph + (c > 0 ? 0 : Math.PI);
        Dessin.attacher(_fdB, M, c * 0.048, 0.285, -0.01, w * (F.st === 'court' ? 0.85 : 0.5) * Math.sin(u) + 1.35 * e.bs, 0, 0);
        if (e.bs < 0.6) Dessin.ajouter(atM.l, _fdB);
        Dessin.attacher(_fdB, M, c * 0.085, 0.36, 0, 0.1, c > 0 ? 0 : Math.PI, -1.25 + 1.15 * e.a + 0.06 * Math.sin(now * 2 + e.ph) * e.a);
        Dessin.ajouter(atM.a, _fdB, _plC.set(i ? '#96806a' : '#3a3634'));
      }
    });
    for (const e of F.P) {
      const w = Math.min(1, e.v * 60);
      e.f = (e.f || 0) + rdt * (6 + e.v * 300);
      Dessin.repereEn(
        e.p,
        e.h,
        Planete.rayonDuSol(e.p) + 0.012 * w * Math.abs(Math.sin(e.f)),
        1.25,
        w ? 0 : Math.sin(now * 2.1 + e.ph) > 0.75 ? 0.6 : 0,
        0.1 * w * Math.sin(e.f)
      );
      Dessin.ajouter(atM.p, _zM);
    }
    for (const k in atM)
      if (atM[k].count) {
        atM[k].instanceMatrix.needsUpdate = true;
        if (atM[k].instanceColor) atM[k].instanceColor.needsUpdate = true;
      }
  }

  espacer(add) {
    if (this.F) for (const e of this.F.A) add(e, 0.019, atOk);
  }

  raconter(L) {
    const F = this.F;
    if (F && F.A[0].p.dot(contemplation.vc) > 0.95) {
      F.A.forEach((e, i) =>
        L.push({
          k: 'autruche',
          p: e.p,
          o: e,
          t:
            F.st === 'ombre' && !i
              ? 'Le père fait de l’ombre avec ses ailes'
              : F.st === 'court'
                ? 'L’autruche court. Elle ne sait plus pourquoi'
                : 'Une autruche'
        })
      );
      if (F.P[0]) L.push({ k: 'autruche', p: F.P[0].p, o: F.P[0], t: 'Les petits de l’autruche, en file' });
    }
  }

  signaler(L) {
    const F = this.F;
    if (F) L.push({ k: 'bete', p: F.A[0].p, d: 13, w: F.st === 'court' || F.st === 'ombre' ? 5 : 2 });
  }
}
const autruches = new Autruches();
const atM = {
  c: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.12, 13, 9), '#ffffff', Forme.place(0, 0.3, 0, 0.92, 0.86, 1.3)],
      [Forme.sphere(0.07, 9, 7), '#f4ecdc', Forme.place(0, 0.33, -0.15, 0.9, 0.9, 1.05)],
      [Forme.sphere(0.085, 10, 7), '#e9e9e9', Forme.place(0, 0.335, 0.02, 1.12, 0.8, 1.25)]
    ]),
    8,
    0.006
  ),
  n: Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.13, 0.035), 0.027, 0.018, '#d9a48c'),
      Forme.branche(Forme.point(0, 0.13, 0.035), Forme.point(0, 0.3, 0.035), 0.018, 0.014, '#dcae98'),
      [Forme.sphere(0.029, 9, 7), '#cfa48e', Forme.place(0, 0.315, 0.045, 0.9, 0.8, 1.1)],
      [Forme.cone(0.017, 0.048, 6), '#b9785a', Forme.place(0, 0.308, 0.086, 1.3, 1, 0.6, Math.PI / 2)],
      [Forme.sphere(0.009, 6, 5), '#17120e', Forme.place(0.024, 0.322, 0.052)],
      [Forme.sphere(0.009, 6, 5), '#17120e', Forme.place(-0.024, 0.322, 0.052)],
      [Forme.sphere(0.003, 4, 3), '#fff', Forme.place(0.032, 0.326, 0.055)],
      [Forme.sphere(0.003, 4, 3), '#fff', Forme.place(-0.032, 0.326, 0.055)]
    ]),
    8,
    0.0045
  ),
  l: Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, -0.13, 0.018), 0.023, 0.013, '#dcae98'),
      Forme.branche(Forme.point(0, -0.13, 0.018), Forme.point(0, -0.27, -0.008), 0.0115, 0.0095, '#d2a08a'),
      [Forme.boite(0.026, 0.013, 0.056), '#b98a74', Forme.place(0, -0.272, 0.012)]
    ]),
    16,
    0.004
  ),
  a: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.09, 9, 5), '#ffffff', Forme.place(0.062, 0, -0.01, 1.15, 0.16, 0.95)],
      [Forme.sphere(0.05, 8, 4), '#f6efe0', Forme.place(0.15, -0.004, -0.02, 0.95, 0.14, 1.15)]
    ]),
    16,
    0.005
  ),
  p: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.042, 9, 7), '#b99a68', Forme.place(0, 0.075, 0, 0.9, 0.95, 1.15)],
      [Forme.boite(0.008, 0.004, 0.06), '#5a4228', Forme.place(0.014, 0.115, 0)],
      [Forme.boite(0.008, 0.004, 0.06), '#5a4228', Forme.place(-0.014, 0.115, 0)],
      Forme.branche(Forme.point(0, 0.1, 0.034), Forme.point(0, 0.155, 0.05), 0.012, 0.01, '#cbb084'),
      [Forme.sphere(0.018, 7, 6), '#cbb084', Forme.place(0, 0.165, 0.054)],
      [Forme.cone(0.007, 0.018, 5), '#8a6a4a', Forme.place(0, 0.163, 0.076, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.004, 0.004, 0.05, 4), '#c49a7a', Forme.place(0.016, 0.025, 0)],
      [Forme.cylindre(0.004, 0.004, 0.05, 4), '#c49a7a', Forme.place(-0.016, 0.025, 0)]
    ]),
    10,
    0.003
  )
};
const atOk = q => Planete.convientAuxArbres(q) && Planete.estDegage(q, 0.02);

autruches.brancher();
