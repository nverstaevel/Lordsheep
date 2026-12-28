/* ================= v237 : la mer s'en va =================
   Les marées ne vivaient que sur cinq grèves. Maintenant tout le rivage se découvre : la mer recule, laisse des mares, des rides, une ligne d'algues et de bois.
   Alors les huîtriers arrivent, en noir et blanc, le bec orange ; ils sondent, trottent, sondent encore. Et quand l'eau revient ils reculent d'un pas, puis d'un autre, puis s'envolent. */

const MRN = SUR_TELEPHONE ? { m: 46, l: 60, h: 6, f: 90 } : { m: 84, l: 120, h: 9, f: 150 };
class Marees extends Systeme {
  on = 1;
  i = 0;
  C = [];
  M = [];
  L = [];
  B = [];
  O = [];
  st = {};
  S = null;
  e = 'loin';
  t = 0;
  ct = 0;
  vu = {};
  u = 0;
  n0 = 0;

  constructor() {
    super('MRE');
  }

  recommencer() {
    Object.assign(this, { i: 0, C: [], L: [], B: [], S: null, e: 'loin', t: 0, st: {}, vu: {}, rn: null, n0: 0 });
  }

  vivre(dt) {
    if (!this.on || relief.play || !memoireDePlanete.on || !littoral.pret || !littoral.ch) return;
    if (this.i < 4200) return this.chercher();
    const n = littoral.n;
    this.t += dt;
    this.n0 += (n - this.n0) * Math.min(1, dt * 0.5);
    const monte = n > this.n0 + 0.0004;
    if ((this.ct -= dt) <= 0) {
      this.ct = 2.2;
      const nuit = this.S && this.S.p.dot(directionDuSoleil) < -0.02;
      if (this.e === 'loin' && this.t > 12 && n < -0.014 && !monte) {
        const m = this.poste();
        if (m) {
          this.cap = rnd(0, TAU);
          const de = Sphere.decaler(m.p, 0.62, this.cap, new V3());
          this.B = Array.from({ length: MRN.h }, (_, i) => {
            const p = Sphere.decaler(de, 0.012 * i, i * 2.4, new V3());
            return new Huitrier({
              i,
              p,
              h: Sphere.capAuHasard(p),
              y: 1.5,
              w: 0,
              st: 'vole',
              t: 0,
              ph: rnd(0, 9),
              sc: rnd(0.92, 1.08),
              hd: 0,
              fo: 0,
              v: 0,
              ai: rnd(0, 6)
            });
          });
          this.versLe('vient', m);
          Sons.bruit('pepie', m.p);
        }
      } else if (this.e === 'mange') {
        if (this.S.p.dot(contemplation.vc) < 0.3) {
          this.B = [];
          this.e = 'loin';
          this.t = 0;
        } else if (nuit || n > -0.004) {
          this.cap = rnd(0, TAU);
          if (monte) this.noterVu('mrretour', this.S.p);
          this.versLe('part', null);
          Sons.bruit('flap', this.S ? this.S.p : contemplation.vc);
        } else if (this.t > 4 && !monte) this.noterVu('mrhuitrier', this.S.p);
      }
    }
    if (n < -0.02) {
      const m = Sphere.plusProche(this.C, contemplation.vc, 0.09, m => m.y > n + 0.006);
      if (m) this.noterVu('mrmare', m.p);
    }
    let vol = 0;
    for (const b of this.B) {
      b.t -= dt;
      if (b.st === 'vole') {
        b.u += dt;
        const u = clamp(b.u / b.du, 0, 1),
          e = u * u * (3 - 2 * u);
        if (u < 1) vol++;
        else {
          if (this.e === 'part') continue;
          b.st = 'mange';
          b.t = rnd(0, 1);
          b.y = 0;
          b.p.copy(b.va);
          continue;
        }
        _me1.copy(b.p);
        b.p.copy(b.de).lerp(b.va, e).normalize();
        _me2.copy(b.p).sub(_me1).addScaledVector(b.p, -_me2.dot(b.p));
        if (_me2.lengthSq() > 1e-12) b.h.lerp(_me2.normalize(), Math.min(1, dt * 5));
        b.y =
          lerp(b.y0, this.e === 'part' ? 1.7 : 0, Sphere.adoucir(this.e === 'part' ? 0 : 0.35, this.e === 'part' ? 0.5 : 1, u)) +
          0.35 * Math.sin(Math.PI * Math.min(1, u * 1.1));
        b.pi = this.e === 'vient' ? -0.5 * Sphere.adoucir(0.86, 0.97, u) : -0.25 * (1 - Sphere.adoucir(0, 0.3, u));
        b.v = 1;
        b.h.addScaledVector(b.p, -b.p.dot(b.h)).normalize();
        continue;
      }
      b.pi = 0;
      const noie = hauteurParRapportALaMer(b.p) < n + 0.0035;
      if (noie || (!b.tg && b.t <= 0)) {
        const q = mrPas(this.S, n, b);
        if (q) {
          b.tg = q;
          b.st = 'mange';
          b.pique = 0;
        }
        b.t = rnd(1.4, 3);
        if (noie && !b.tg) b.p.addScaledVector(_me1.copy(this.S.g), dt * 0.02).normalize();
      }
      let v = 0;
      if (b.tg) {
        _me1.copy(b.tg).addScaledVector(b.p, -b.p.dot(b.tg));
        const d = _me1.length();
        if (d < 0.0025) {
          b.tg = null;
          b.t = rnd(1.6, 4.2);
          b.pique = 1;
        } else {
          _me1.divideScalar(d);
          b.h
            .lerp(_me1, Math.min(1, dt * 7))
            .addScaledVector(b.p, -b.p.dot(b.h))
            .normalize();
          v = Math.min(0.02 + (noie ? 0.014 : 0), d * 4);
          b.p.addScaledVector(b.h, v * dt).normalize();
        }
      }
      b.v += (v / 0.02 - b.v) * Math.min(1, dt * 8);
      b.w += v * dt * 820;
    }
    for (let i = 0; i < this.B.length; i++)
      for (let j = i + 1; j < this.B.length; j++) {
        const a = this.B[i],
          b = this.B[j];
        if (a.st !== 'mange' || b.st !== 'mange') continue;
        const d = Sphere.distance(a.p, b.p);
        if (d > 1e-5 && d < Huitrier.ECART) {
          _me1
            .copy(a.p)
            .sub(b.p)
            .multiplyScalar(((Huitrier.ECART - d) / d) * Math.min(0.5, dt * 4));
          a.p.add(_me1).normalize();
          b.p.sub(_me1).normalize();
        }
      }
    if (this.e === 'vient' && !vol) {
      this.e = 'mange';
      this.t = 0;
    } else if (this.e === 'part' && !vol) {
      this.e = 'loin';
      this.t = 0;
      this.B = [];
      this.S = null;
    }
  }

  dessiner(rdt, now) {
    for (const m of mrAll) m.count = 0;
    if (!this.on || relief.play || Dessin.auLoin(23) || vieNocturne.k > 0.5) return;
    const n = littoral.n,
      cv = Math.cos(clamp(0.18 + (positionDeVue.d - 12) * 0.05, 0.3, 0.62));
    for (const m of this.C) {
      const vu = m.p.dot(contemplation.vc) > cv,
        v = vu && !Planete.estGelee(m.p) ? Sphere.adoucir(0.0015, 0.008, m.y - n) : 0;
      m.k += (v - m.k) * Math.min(1, rdt * 1.6);
      if (m.k < 0.02 || !vu) continue;
      const y = R + m.y + 0.004;
      Dessin.repereEn(m.p, m.h, y - 0.046 * m.s - 0.004, m.s * (0.82 + 0.18 * m.k), 0, 0, 0, 0.9);
      Dessin.ajouter(mrVase, _zM, _meK.set(Planete.estDesert(m.p) ? '#b98a5c' : '#b99a70'));
      Dessin.repereEn(m.p, m.h, y + 0.0045 * m.k, m.s * m.k);
      Dessin.ajouter(mrEau, _zM);
      for (let i = 0; i < m.b; i++) {
        Sphere.decaler(m.p, (m.s * 1.02) / R, m.a + i * 2.5, _me1);
        Dessin.repereEn(_me1, m.h, Math.max(y, R + hauteurParRapportALaMer(_me1)) - 0.002, 0.75 + 0.5 * m.s * 8 * 0.5);
        Dessin.ajouter(mrCai, _zM);
      }
    }
    for (const b of this.B) {
      if (!b.vp) b.vp = b.p.clone();
      Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 12));
      if (b.vp.dot(contemplation.vc) < 0.55) continue;
      const sol = b.st === 'mange',
        f = b.pique && sol && !b.tg ? Math.max(0, Math.sin(now * 5.2 + b.ph)) ** 2 : 0;
      b.fo += ((sol ? 1 : 0) - b.fo) * Math.min(1, rdt * 6);
      b.hd += ((sol ? (b.tg ? 0.25 : 0.55 + 0.75 * f) : -0.05) - b.hd) * Math.min(1, rdt * 14);
      b.ry = b.ry === undefined ? Planete.rayonDuSol(b.vp) : b.ry + (Planete.rayonDuSol(b.vp) - b.ry) * Math.min(1, rdt * (sol ? 12 : 2.5));
      Dessin.repereEn(
        b.vp,
        b.h,
        b.ry + b.y + 0.004 * Math.abs(Math.sin(b.w)) * b.v * (sol ? 1 : 0),
        TAILLES.huitrier * b.sc,
        (sol ? 0.22 * f : 0) + (b.pi || 0),
        sol ? 0.05 * Math.sin(b.w) * b.v : 0
      );
      _meA.copy(_zM);
      Dessin.ajouter(mrCo, _meA);
      Dessin.attacher(_meB, _meA, 0, 0.078, 0.026, b.hd, 0, 0);
      Dessin.ajouter(mrTe, _meB);
      b.ai += rdt * (b.pi ? 17 : 12);
      const a = lerp(0.15 + 0.75 * Math.sin(b.ai), -0.1, b.fo);
      for (const k of [1, -1]) {
        Dessin.attacher(
          _meB,
          _meA,
          k * 0.018,
          0.072 - 0.008 * b.fo,
          -0.004,
          0,
          (k > 0 ? 0 : Math.PI) + k * 1.42 * b.fo,
          a * (1 - b.fo) + (b.fo > 0.5 ? -0.12 : 0)
        );
        Dessin.ajouter(mrAi, _meB);
      }
    }
    for (const m of mrAll)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    if (positionDeVue.d > 18) return;
    if (this.e === 'mange' && this.B[0])
      L.push({ k: 'huitrier', p: this.B[0].p, o: this.B[0], t: 'Des huîtriers. Le bec orange sait où chercher' });
    const m = Sphere.plusProche(this.C, contemplation.vc, 0.05, m => m.k > 0.6);
    if (m) L.push({ k: 'lieu', p: m.p, o: m, t: 'Une mare laissée par la mer. Elle reviendra la chercher' });
  }

  signaler(L) {
    if (this.e === 'mange' && this.B[0]) L.push({ k: 'huitrier', p: this.B[0].p, d: 12.8, w: 14 });
  }

  toucher(p) {
    if (this.e === 'mange' && this.S && Sphere.distance(p, this.S.p) < 0.1 && this.t > 2) {
      this.cap = rnd(0, TAU);
      this.versLe('part', null);
      Sons.bruit('flap', p);
    }
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.965 || positionDeVue.d > 19 || this.vu[k] > caracteres.t) return;
    this.vu[k] = caracteres.t + 170;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* chercher le rivage, un peu à chaque pas : rien ne bloque, et la planète ne change pas */
  chercher() {
    const N = 4200,
      rn = this.rn || (this.rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 237)),
      ex = [mangrove.on && mangrove.c, grandsFonds.on && grandsFonds.c].filter(Boolean);
    for (let j = 0; j < 70 && this.i < N; j++, this.i++) {
      const i = this.i,
        y = 1 - (2 * (i + 0.5)) / N,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996323;
      if (Math.abs(y) > 0.84) continue;
      _me1.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const h = Planete.altitude(_me1);
      if (h > 0.012 || h < -0.016) continue;
      if (
        Planete.estMouille(_me1, 0.035) ||
        ex.some(c => Sphere.distance(c, _me1) < 0.22) ||
        littoral.E.some(S => Sphere.distance(S.c, _me1) < 0.17)
      )
        continue;
      const g = _me2.set(0, 0, 0);
      for (let k = 0; k < 8; k++) {
        Sphere.decaler(_me1, 0.035, k * 0.7854, _me3);
        g.addScaledVector(_me3.sub(_me1), clamp(Planete.altitude(Sphere.decaler(_me1, 0.035, k * 0.7854, new V3())), -0.03, 0.03));
      }
      g.addScaledVector(_me1, -g.dot(_me1));
      if (g.lengthSq() < 1e-14) continue;
      g.normalize();
      const G = g.clone(),
        q = _me1.clone(),
        va = (c, w) => {
          const p = q.clone();
          for (let k = 0; k < 26; k++) {
            const x = hauteurParRapportALaMer(p);
            if (Math.abs(x - c) < w) return p;
            p.addScaledVector(G, clamp((c - x) * 0.12, -0.012, 0.012)).normalize();
          }
          return null;
        };
      const p1 = va(-0.012 - 0.02 * rn(), 0.003);
      if (p1 && this.C.length < 420 && !this.C.some(m => Sphere.distance(m.p, p1) < 0.024 + 0.05 * ((i * 0.618) % 1)))
        this.C.push({
          p: p1,
          h: Sphere.capTire(p1, rn),
          y: hauteurParRapportALaMer(p1),
          s: 0.045 + 0.085 * rn() * rn(),
          k: 0,
          b: rn() < 0.5 ? 1 : 2,
          a: rn() * TAU,
          g: G
        });
      if (i % 2 === 0) {
        const p2 = va(0.026 + 0.008 * rn(), 0.003);
        if (p2 && this.L.length < 700) this.L.push({ p: p2, h: new V3().crossVectors(G, p2).normalize(), s: 0.8 + 0.8 * rn() });
      }
    }
  }

  poste() {
    let b = null,
      bs = 0;
    for (const m of this.C) {
      const d = m.p.dot(contemplation.vc);
      if (d < 0.86 || m.p.dot(directionDuSoleil) < 0.06 || m.y < littoral.n + 0.003) continue;
      let v = 0;
      for (const o of this.C) if (o !== m && Sphere.distance(o.p, m.p) < 0.11 && o.y > littoral.n + 0.003) v++;
      const s = (v + 1) * (d - 0.84);
      if (s > bs) {
        bs = s;
        b = m;
      }
    }
    return b;
  }

  versLe(st, m) {
    this.e = st;
    this.t = 0;
    this.S = m;
    for (const b of this.B) {
      b.de = b.p.clone();
      b.y0 = b.y;
      b.va = m ? mrPas(m, littoral.n) || m.p.clone() : Sphere.decaler(b.p, 0.75, this.cap + rnd(-0.03, 0.03), new V3());
      b.u = -b.i * 0.05 - rnd(0, 0.05);
      b.du = Math.max(2.6, Sphere.distance(b.de, b.va) * 7.5);
      b.st = 'vole';
      b.tg = null;
    }
  }
}
const marees = new Marees();
const _me1 = new V3(),
  _me2 = new V3(),
  _me3 = new V3(),
  _meK = new THREE.Color(),
  _meA = new THREE.Matrix4(),
  _meB = new THREE.Matrix4();

const mrVase = Forme.enNombreAvecContour(
  (() => {
    const g = Forme.assembler([[Forme.cylindre(1, 1.14, 0.1, 17), '#ffffff', Forme.place(0, 0, 0)]]),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        r = Math.hypot(p.getX(i), p.getZ(i));
      if (r > 0.2) {
        const k = 1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
    }
    return g;
  })(),
  MRN.m,
  0.0001
);
const mrEau = Forme.enNombre(
  (() => {
    const g = new THREE.CircleGeometry(0.84, 22).rotateX(-Math.PI / 2),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        k = 1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    return g;
  })(),
  MRN.m,
  Forme.matiereBD({
    color: '#7fd3ea',
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  })
);
const mrCai = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 7, 5), '#8d8379', Forme.place(0, 0.004, 0, 1.2, 0.6, 0.9)],
    [Forme.sphere(0.02, 6, 4), '#a59a8d', Forme.place(0.034, 0.002, 0.014, 1, 0.6, 1)],
    [Forme.sphere(0.016, 6, 4), '#5f8a3e', Forme.place(-0.008, 0.017, 0.008, 1.3, 0.45, 1.1)],
    [Forme.sphere(0.012, 6, 4), '#6f665e', Forme.place(-0.036, 0.002, -0.012, 1, 0.7, 1)]
  ]),
  MRN.m * 2,
  0.003
);
/* la laisse de mer : ses algues (posées par mer/laisse-de-mer.js, au plus haut de la dernière marée) */
const mrLai = Forme.enNombreAvecContour(
  Forme.assembler([
    /* des lanières plates, emmêlées, avec leurs petites vessies d'air */
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4,
        x = -0.042 + 0.0105 * i,
        z = 0.011 * Math.sin(i * 2.1);
      return [
        [
          Forme.sphere(0.5, 7, 4),
          ['#6d6a2a', '#857634', '#565a26'][i % 3],
          Forme.placeSimple(x, 0.004 + 0.0014 * (i % 3), z, 0.036, 0.0045, 0.009, a)
        ],
        [
          Forme.sphere(0.5, 6, 4),
          ['#7c7430', '#94823c', '#636829'][i % 3],
          Forme.placeSimple(x + 0.019 * Math.cos(a + 0.5), 0.0045, z - 0.019 * Math.sin(a + 0.5), 0.024, 0.004, 0.0065, a + 0.9)
        ],
        [Forme.sphere(0.0034, 6, 4), '#a8a04a', Forme.place(x + 0.008 * Math.cos(a), 0.0075, z - 0.008 * Math.sin(a))]
      ];
    }).flat(),
    [Forme.sphere(0.0085, 7, 4), '#fff0e2', Forme.place(0.024, 0.005, 0.022, 1, 0.45, 0.85)],
    [Forme.sphere(0.0065, 6, 4), '#f3c9b4', Forme.place(-0.036, 0.004, 0.024, 1, 0.45, 0.85)]
  ]),
  MRN.l,
  0.0013
);
/* l'huîtrier-pie */
const mrCo = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.027, 11, 8), '#1f1d24', Forme.place(0, 0.058, -0.006, 0.86, 0.88, 1.42)],
    [Forme.sphere(0.0245, 10, 7), '#ffffff', Forme.place(0, 0.049, 0.001, 0.87, 0.78, 1.26)],
    [Forme.cone(0.0125, 0.034, 5), '#1f1d24', Forme.place(0, 0.06, -0.048, 1, 1, 0.4, -1.72)],
    ...[1, -1].flatMap(k => [
      Forme.branche(Forme.point(k * 0.009, 0.034, -0.002), Forme.point(k * 0.009, 0.019, -0.006), 0.0026, 0.0024, '#f08a94'),
      Forme.branche(Forme.point(k * 0.009, 0.019, -0.006), Forme.point(k * 0.009, 0.002, 0.001), 0.0024, 0.002, '#f08a94'),
      Forme.branche(Forme.point(k * 0.009, 0.002, 0), Forme.point(k * 0.009, 0.001, 0.013), 0.002, 0.001, '#f08a94')
    ])
  ]),
  MRN.h,
  0.0027
);
const mrTe = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0165, 9, 7), '#1f1d24', Forme.place(0, 0.008, 0.008)],
    Forme.branche(Forme.point(0, -0.012, -0.004), Forme.point(0, 0.006, 0.006), 0.0135, 0.012, '#1f1d24'),
    Forme.branche(Forme.point(0, 0.008, 0.02), Forme.point(0, 0.003, 0.056), 0.0042, 0.0019, '#ff7a1e'),
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0044, 6, 5), '#ff4a3a', Forme.place(k * 0.0128, 0.012, 0.015)],
      [Forme.sphere(0.0024, 5, 4), '#17151a', Forme.place(k * 0.0158, 0.012, 0.0165)]
    ])
  ]),
  MRN.h,
  0.0024
);
const mrAi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.075, 0.0045, 0.03), '#1f1d24', Forme.place(0.04, 0, 0)],
      [Forme.boite(0.056, 0.0052, 0.009), '#ffffff', Forme.place(0.036, 0, -0.009)]
    ]),
    MRN.h * 2,
    0.0018
  ),
  mrAll = [mrVase, mrEau, mrCai, mrCo, mrTe, mrAi];
const hauteurParRapportALaMer = p => R * Planete.altitude(p);

/* le meilleur endroit pour manger : là où ça vient de se découvrir, près de nous */
const mrSec = (p, n) => {
  const h = hauteurParRapportALaMer(p);
  return h > n + 0.004 && h < 0.02;
};

/* un endroit au sec où picorer, que personne n'a déjà choisi */
const mrPas = (m, n, moi) => {
  const pris = q => marees.B.some(b => b !== moi && Sphere.distance(b.tg || (b.st === 'vole' && b.va) || b.p, q) < Huitrier.ECART);
  for (let i = 0; i < 14; i++) {
    const q = Sphere.decaler(m.p, rnd(0.006, i < 9 ? 0.085 : 0.13), rnd(0, TAU), new V3());
    if (mrSec(q, n) && !pris(q) && !Sphere.plusProche(rochers, q, 0.03, r => !r.dead)) return q;
  }
  return null;
};

marees.brancher();
