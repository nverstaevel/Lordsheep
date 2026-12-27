/* ================= v359 : une baleine tombe, un village naît =================
   La chute ne s'efface plus : la planète se souvient de l'endroit et du temps passé. Un requin dormeur vient du noir, mord, secoue, repart ;
   puis un voile blanc de bactéries couvre les os, une pieuvre s'installe dans le crâne pour couver, et ses petites montent une nuit vers la surface. */
const SDB = SUR_TELEPHONE ? { v: 10, o: 7 } : { v: 18, o: 14 };
class SuiteDeLaBaleine extends Systeme {
  st = { bouchees: 0, eclos: 0, retrouvee: 0 };

  constructor() {
    super('SDB');
  }

  recommencer() {
    Object.assign(this, { st: { bouchees: 0, eclos: 0, retrouvee: 0 }, D: null, V: null, P: null, su: 0, lu: 0 });
    for (const m of sdbTous) m.count = 0;
  }

  /* retrouver la baleine là où on l'avait laissée, avec le temps qui a passé */
  relire() {
    const s = memoireDePlanete.m.CHB,
      F = grandsFonds.F;
    if (!s || F.st !== 'attend') return;
    const p = new V3(s.p[0], s.p[1], s.p[2]).normalize();
    if (!estEnEauProfonde(p)) return;
    Object.assign(F, { p, h: Sphere.capAuHasard(p), r: dpSol(p), st: s.st, t: s.t, k: s.st === 'festin' ? 1 : 0, os: 1, d1: 1 });
    grandsFonds.inviter(F);
    if (F.st === 'jardin') for (const j of F.J) j.k = 1;
    this.st.retrouvee = 1;
  }

  vivre(dt) {
    if (relief.play || !grandsFonds.on || !memoireDePlanete.on || !memoireDePlanete.m) return;
    if (!this.lu) {
      this.lu = 1;
      this.relire();
    }
    const F = grandsFonds.F;
    if ((this.su -= dt) <= 0) {
      this.su = 12;
      const g = F.st === 'attend' || F.st === 'coule' ? null : { p: F.p.toArray().map(x => +x.toFixed(5)), st: F.st, t: Math.round(F.t) };
      if (JSON.stringify(g) !== JSON.stringify(memoireDePlanete.m.CHB || null)) {
        memoireDePlanete.m.CHB = g;
        memoireDePlanete.sale = 1;
      }
    }
    if (F.st === 'attend' || F.st === 'coule') {
      this.D = this.V = this.P = null;
      return;
    }
    if (!this.V) this.installer(F);
    this.vivreDormeur(F, this.D, dt);
    /* le voile blanc gagne les os, puis se retire quand le jardin prend */
    const but = F.st === 'os' ? 1 : F.st === 'jardin' ? (F.t > 420 ? 0.85 : 0.35) : 0;
    for (const v of this.V) v.k += (but * v.m - v.k) * Math.min(1, dt * 0.05);
    this.vivrePieuvre(F, this.P, dt);
  }

  installer(F) {
    this.V = Array.from({ length: SDB.v }, (_, i) => {
      const a = i * 2.4,
        d = Math.sqrt((i + 0.5) / SDB.v);
      return {
        x: 0.13 * d * Math.cos(a),
        z: 0.42 * d * Math.sin(a),
        a,
        m: 0.6 + 0.4 * ((i * 0.618) % 1),
        k: F.st === 'jardin' ? 0.5 : 0,
        s: 0.75 + 0.6 * ((i * 0.37) % 1),
        c: i % 4 === 1
      };
    });
    this.D = { st: 'loin', t: rnd(8, 16), x: 0, z: 0, a: 0, w: 0, k: 0, y: 0.1, mord: 0 };
    this.P = { k: 0, o: 0, t: 0, st: 'absente', j: [] };
  }

  /* le requin dormeur : lent comme un tronc qui dérive, et soudain il mord */
  vivreDormeur(F, D, dt) {
    D.t -= dt;
    D.w += dt * (1.6 + (D.v || 0) * 30);
    if (D.st === 'loin') {
      if (D.t <= 0 && F.st === 'festin' && F.t > 14) {
        const a = rnd(0, TAU);
        Object.assign(D, {
          st: 'vient',
          x: 1.7 * Math.cos(a),
          z: 1.7 * Math.sin(a),
          a: a + Math.PI,
          t: 60,
          n: 2 + ((Math.random() * 3) | 0)
        });
      }
      return;
    }
    const part = D.st === 'part',
      bx = part ? 3 * Math.cos(D.va) : 0.16 * (D.x > 0 ? 1 : -1),
      bz = part ? 3 * Math.sin(D.va) : 0.12,
      dx = bx - D.x,
      dz = bz - D.z,
      d = Math.hypot(dx, dz);
    if (D.st === 'mord') {
      D.mord = Math.max(0, D.mord - dt * 0.45);
      D.v = 0;
      if (D.mord <= 0) {
        this.st.bouchees++;
        D.n--;
        for (let i = 0; i < 6; i++)
          ocean.bulles(F.p, F.r + rnd(0.06, 0.14), rnd(0.012, 0.03), '#b9aea2', rnd(2, 4), 0.01, Sphere.capAuHasard(F.p), 0.005);
        if (D.n <= 0 || F.st !== 'festin') {
          D.st = 'part';
          D.va = D.a + rnd(1.6, 2.4);
          D.t = 40;
        } else D.mord = 1;
      }
      return;
    }
    D.a += clamp(recif.angle(Math.atan2(dz, dx) - D.a), -0.35 * dt, 0.35 * dt);
    D.v = 0.075 * Math.min(1, d * 2 + 0.15);
    D.x += Math.cos(D.a) * D.v * dt;
    D.z += Math.sin(D.a) * D.v * dt;
    if (D.st === 'vient' && d < 0.3) {
      D.st = 'mord';
      D.mord = 1;
    }
    if (part && (Math.hypot(D.x, D.z) > 1.8 || D.t < 0)) {
      D.st = 'loin';
      D.t = rnd(14, 26);
    }
  }

  /* la pieuvre du crâne : elle s'installe, couve, souffle de l'eau fraîche sur ses œufs ; puis un soir ils partent tous */
  vivrePieuvre(F, P, dt) {
    P.t += dt;
    const la = F.st === 'os' ? F.t < 45 : F.st === 'jardin' && F.t > 260;
    P.k = clamp(P.k + (la ? 0.12 : -0.08) * dt, 0, 1);
    if (la && P.k > 0.9) P.o = Math.min(1, P.o + dt * 0.012);
    if (P.o >= 1 && !P.fait) {
      P.fait = 1;
      this.st.eclos++;
      P.j = Array.from({ length: SDB.o }, (_, i) => ({ x: 0, z: 0.34, y: 0.09, t: -i * 0.7, a: i * 2.4 }));
    }
    for (const j of P.j) {
      j.t += dt;
      if (j.t < 0) continue;
      j.y += dt * 0.022 * (0.7 + 0.5 * Math.max(0, Math.sin(j.t * 3 + j.a)));
      j.x += dt * 0.006 * Math.cos(j.a + j.t * 0.2);
      j.z += dt * 0.006 * Math.sin(j.a + j.t * 0.2);
    }
    if (P.fait) {
      P.o = Math.max(0, P.o - dt * 0.06) || 0;
      P.j = P.j.filter(j => F.r + j.y < R - 0.12 && j.t < 70);
    }
  }

  dessiner(rdt, now) {
    for (const m of sdbTous) m.count = 0;
    const F = grandsFonds.on && grandsFonds.F;
    if (relief.play || !F || !this.V || !F.p || F.st === 'attend' || F.st === 'coule') return;
    if (F.p.dot(contemplation.vc) < 0.97 || (plongee.k < 0.2 && Dessin.auLoin(16, distanceDeLaMer()))) return;
    const pl = plongee.k > 0.6,
      u = _sd1.crossVectors(F.p, F.h).normalize(),
      ici = (x, z) =>
        _sd2
          .copy(F.p)
          .addScaledVector(u, x / R)
          .addScaledVector(F.h, z / R)
          .normalize(),
      cap = a => _sd3.set(0, 0, 0).addScaledVector(u, Math.cos(a)).addScaledVector(F.h, Math.sin(a)),
      pres = (r, q) => (pl ? clamp((_sd4.copy(_sd2).multiplyScalar(r).distanceTo(camera.position) - q) / 0.2, 0.001, 1) : 1);
    for (const v of this.V) {
      if (v.k < 0.04) continue;
      ici(v.x, v.z);
      Dessin.repereEn(_sd2, cap(v.a), dpSol(_sd2) + 0.002, v.s * (0.3 + 0.7 * v.k), 0, 0, 0, 0.6 + 0.1 * Math.sin(now * 0.4 + v.a));
      Dessin.ajouter(sdbV, _zM, _sdK.set(v.c ? '#ffd9a0' : '#ffffff'));
    }
    const D = this.D;
    if (D.st !== 'loin') {
      ici(D.x, D.z);
      const m = D.st === 'mord' ? D.mord : 0,
        r = Math.max(dpSol(_sd2) + 0.1, F.r + 0.1) + 0.01 * Math.sin(now * 0.5),
        i = sdbD.count++;
      Dessin.repereEn(
        _sd2,
        cap(D.a + (m ? 0.16 * Math.sin(now * 13) * Math.sin(Math.PI * m) : 0)),
        r,
        1.25 * pres(r, 0.35) * clamp((1.85 - Math.hypot(D.x, D.z)) * 5, 0.01, 1),
        m ? 0.22 : 0.02,
        0.05 * Math.sin(now * 0.6)
      );
      sdbD.setMatrixAt(i, _zM);
      poserLeSquelette(sdbD, i, -D.w, 0.02 + (m ? 0.05 * Math.sin(Math.PI * m) : 0.02), 0, 0);
    }
    const P = this.P;
    if (P.k > 0.03) {
      ici(0.012, 0.31);
      const re = 1 + 0.06 * Math.sin(now * 1.1);
      Dessin.repereEn(_sd2, cap(Math.PI / 2 + 0.25), F.r + 0.082, 0.95 * P.k * re, 0.1, 0, 0, 1 / re);
      _sdA.copy(_zM);
      Dessin.ajouter(sdbP, _sdA);
      for (let i = 0; i < 6; i++) {
        /* les bras enveloppent la couvée, et l'un d'eux la caresse */
        const a = -1.5 + i * 0.6;
        Dessin.attacher(
          _sdB,
          _sdA,
          0.018 * Math.sin(a),
          0.004,
          0.02 * Math.cos(a),
          0.25 + 0.16 * Math.sin(now * (i === 2 ? 1.6 : 0.5) + i),
          a,
          0
        );
        Dessin.ajouter(sdbB, _sdB);
      }
      if (P.o > 0.03) {
        Dessin.attacher(_sdB, _sdA, 0, 0.006, 0.036, 0.1 * Math.sin(now * 1.1), 0, 0);
        _sdB.scale(_sd3.setScalar(0.45 + 0.55 * P.o));
        Dessin.ajouter(sdbO, _sdB);
      }
    }
    for (const j of P.j) {
      if (j.t < 0) continue;
      ici(j.x, j.z);
      const c = Math.max(0, Math.sin(j.t * 3 + j.a));
      Dessin.repereEn(_sd2, cap(j.a), F.r + j.y, 0.9 * Math.min(1, j.t), 0, 0, 0, 0.8 + 0.4 * c);
      Dessin.ajouter(sdbJ, _zM);
    }
    for (const m of sdbTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    const F = grandsFonds.F;
    if (!this.V || !F.p || plongee.k < 0.5) return;
    if (this.D.st !== 'loin')
      L.push({
        k: 'lieu',
        p: Sphere.decaler(F.p, 0.012, 1, new V3()),
        o: this.D,
        t: 'Un requin dormeur. Il a quatre cents ans et tout son temps'
      });
    if (this.P.k > 0.6)
      L.push({
        k: 'lieu',
        p: F.p.clone().addScaledVector(F.h, 0.031).normalize(),
        o: this.P,
        t: this.P.j.length
          ? 'Les petites pieuvres montent vers la lumière'
          : 'Une pieuvre couve dans le crâne. Elle souffle doucement sur ses œufs'
      });
    if (this.V[0].k > 0.4)
      L.push({ k: 'lieu', p: F.p, o: this.V, t: 'Un voile blanc sur les os : la vie la plus petite, la plus patiente' });
  }
}
const suiteDeLaBaleine = new SuiteDeLaBaleine();
const _sd1 = new V3(),
  _sd2 = new V3(),
  _sd3 = new V3(),
  _sd4 = new V3(),
  _sdK = new THREE.Color(),
  _sdA = new THREE.Matrix4(),
  _sdB = new THREE.Matrix4();
const sdbV = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          d = 0.046 * Math.sqrt(i / 9);
        return [
          Forme.sphere(0.02, 7, 4),
          i % 3 ? '#f4f6f2' : '#dfe8e4',
          Forme.place(d * Math.cos(a), 0.001, d * Math.sin(a), 1, 0.2, 0.8, 0, a)
        ];
      })
    ),
    SDB.v
  ),
  sdbD = recif.formeDePoisson(
    0.62,
    0.15,
    0.13,
    '#77706c',
    '#5e5854',
    [[Forme.sphere(0.5, 9, 6), '#8a837e', Forme.placeSimple(0, -0.006, 0.26, 0.11, 0.105, 0.2)]],
    0.008,
    1
  ),
  sdbP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 12, 9), '#b58ac0', Forme.place(0, 0.03, -0.012, 0.92, 1.05, 1.1)],
      [Forme.sphere(0.019, 10, 7), '#c79ad0', Forme.place(0, 0.013, 0.013, 1.1, 0.8, 1)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0062, 8, 6), '#fff2dc', Forme.place(k * 0.0145, 0.021, 0.019)],
        [Forme.sphere(0.0036, 7, 5), '#1b1822', Forme.place(k * 0.0178, 0.021, 0.0222, 1, 0.5, 1)]
      ])
    ]),
    1,
    0.0024
  ),
  sdbB = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.004, 0), Forme.point(0.003, -0.006, 0.026), 0.0062, 0.0046, '#b58ac0'),
      Forme.branche(Forme.point(0.003, -0.006, 0.026), Forme.point(-0.002, -0.008, 0.046), 0.0046, 0.0028, '#c79ad0'),
      Forme.branche(Forme.point(-0.002, -0.008, 0.046), Forme.point(-0.013, -0.002, 0.056), 0.0028, 0.001, '#d6aede')
    ]),
    6,
    0.0018
  ),
  sdbO = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 18 }, (_, i) => [
        Forme.sphere(0.0042, 6, 5),
        i % 2 ? '#fff2e0' : '#ffe0c8',
        Forme.place(
          0.013 * Math.sin(i * 2.4) * Math.sqrt(i / 18),
          0.004 * Math.cos(i * 1.7),
          0.013 * Math.cos(i * 2.4) * Math.sqrt(i / 18),
          0.8,
          1.5,
          0.8
        )
      ])
    ),
    1
  ),
  sdbJ = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0075, 8, 6), '#f0c8e4', Forme.place(0, 0.004, 0, 0.9, 1.15, 0.9)],
      ...[0, 1, 2, 3, 4].map(i =>
        Forme.branche(
          Forme.point(0.003 * Math.cos(i * 1.26), 0, 0.003 * Math.sin(i * 1.26)),
          Forme.point(0.0065 * Math.cos(i * 1.26), -0.012, 0.0065 * Math.sin(i * 1.26)),
          0.0018,
          0.0006,
          '#e0aed4'
        )
      )
    ]),
    SDB.o
  );
Z2M.push(sdbV, sdbO, sdbJ);
const sdbTous = [sdbV, sdbD, sdbP, sdbB, sdbO, sdbJ];
suiteDeLaBaleine.brancher();
