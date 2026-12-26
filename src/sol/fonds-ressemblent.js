/* ================= v238 : des fonds qui ne se ressemblent pas =================
   Chaque mer a son paysage. Ici un canyon et ses éventails ; là un grand arbre venu d'une rivière, couché au fond depuis cent ans, et tout un village dedans ;
   ailleurs des cheminées qui fument et des vers à plumes rouges ; un jardin d'éponges de verre ; une plaine où des concombres marchent sans se presser. */
const FDN = SUR_TELEPHONE ? 0.6 : 1;
class FondsDuMonde extends Systeme {
  on = 1;
  i = 0;
  S = [];
  st = {};
  vu = {};
  t = 0;

  constructor() {
    super('FDS');
  }

  recommencer() {
    Object.assign(this, { i: 0, S: [], C: null, fait: 0, rn: null, p: null, st: {}, vu: {} });
  }

  vivre(dt) {
    if (!this.on || relief.play || !enContemplation() || !memoireDePlanete.on || !ocean.on) return;
    if (!this.fait) return this.chercher();
    const s = (this.p = this.estPres());
    if (!s) return;
    if (!s.ok) fdPlante(s);
    const pr = s.c.dot(contemplation.vc) > Math.cos(0.085);
    if (pr && plongee.k > 0.9 && (s.t0 = (s.t0 || 0) + dt) > 3) this.noterVu('fd' + s.t, s.c);
    for (const o of s.po) {
      o.a += (o.d * dt * 0.16) / (o.r * 9);
      Sphere.decaler(s.c, o.r, o.a, _fd1);
      _fd2.copy(_fd1).sub(o.p).addScaledVector(o.p, -o.p.dot(_fd2));
      if (_fd2.lengthSq() > 1e-12)
        o.h
          .lerp(_fd2.normalize(), Math.min(1, dt * 1.6))
          .addScaledVector(o.p, -o.p.dot(o.h))
          .normalize();
      o.p.lerp(_fd1, Math.min(1, dt * 0.8)).normalize();
      const b = fdSol(o.p) + o.al + 0.03 * Math.sin(this.t * 0.5 + o.ph);
      o.y = o.y ? o.y + (b - o.y) * Math.min(1, dt * 0.9) : b;
    }
    this.t += dt;
    if (s.co)
      for (const c of s.co) {
        c.h.applyAxisAngle(c.p, 0.16 * dt * Math.sin(this.t * 0.21 + c.ph));
        if (Sphere.distance(c.p, s.c) > 0.06) {
          _fd1.copy(s.c).addScaledVector(c.p, -c.p.dot(s.c)).normalize();
          c.h.lerp(_fd1, dt * 0.4);
        }
        c.p.addScaledVector(c.h, dt * 0.0011).normalize();
        c.h.addScaledVector(c.p, -c.p.dot(c.h)).normalize();
      }
    if (s.cr)
      for (const c of s.cr) {
        c.t -= dt;
        if (c.t <= 0) {
          c.m = c.m ? 0 : 1;
          c.t = c.m ? rnd(0.8, 2.2) : rnd(1.5, 5);
          if (c.m) {
            c.d = Sphere.capAuHasard(c.p);
            if (Sphere.distance(c.p, c.c) > 0.024) c.d.copy(c.c).addScaledVector(c.p, -c.p.dot(c.c)).normalize();
          }
        }
        if (c.m) {
          c.p.addScaledVector(c.d, dt * 0.0035).normalize();
          _fd1.crossVectors(c.p, c.d).normalize();
          if (_fd1.dot(c.h) < 0) _fd1.negate();
          c.h
            .lerp(_fd1, Math.min(1, dt * 3))
            .addScaledVector(c.p, -c.p.dot(c.h))
            .normalize();
        }
      }
    if (s.ch)
      for (const q of s.ch)
        if (Math.random() < dt * (SUR_TELEPHONE ? 1.6 : 3))
          ocean.bulles(
            q.p,
            q.y + 0.36 * q.s,
            0.02,
            Math.random() < 0.6 ? '#4a4450' : '#77707e',
            rnd(2.6, 4.2),
            0.1,
            Sphere.capAuHasard(q.p),
            0.0004
          );
  }

  dessiner(rdt, now) {
    for (const m of fdAll) m.count = 0;
    const s = this.p;
    if (!s || !s.ok || relief.play || !(plongee.k > 0.02)) return;
    const cp = camera.position,
      k = clamp(plongee.k * 1.4, 0, 1);
    for (const q of s.I) {
      if (q.m.count >= q.m.instanceMatrix.count) continue;
      const d = _fd1.copy(q.p).multiplyScalar(q.y).distanceTo(cp),
        z = q.m === fdRoc || q.m === fdArb || q.m === fdChe ? Sphere.adoucir(0.42, 0.95, d) : Sphere.adoucir(0.16, 0.55, d);
      if (z < 0.03) continue;
      const u = q.w ? q.w * Math.sin(now * 0.75 + q.ph + q.p.x * 30) : 0;
      Dessin.repereEn(q.p, q.h, q.y - 0.006, q.s * (0.3 + 0.7 * k), u * 0.6, u);
      _zM.scale(_zS.set(z, z, z));
      Dessin.ajouter(q.m, _zM, q.c ? _fdK.set(q.c) : _fdK.setRGB(1, 1, 1));
    }
    if (s.co)
      for (const c of s.co) {
        const z = Sphere.adoucir(0.34, 0.7, _fd1.copy(c.p).multiplyScalar(fdSol(c.p)).distanceTo(cp));
        if (z < 0.03) continue;
        Dessin.repereEn(
          c.p,
          c.h,
          fdSol(c.p),
          c.s * 1.25 * z,
          0,
          0.05 * Math.sin(now * 1.6 + c.ph),
          0,
          1 + 0.05 * Math.sin(now * 3.2 + c.ph)
        );
        Dessin.ajouter(fdCon, _zM);
      }
    if (s.cr)
      for (const c of s.cr) {
        const z = Sphere.adoucir(0.3, 0.62, _fd1.copy(c.p).multiplyScalar(fdSol(c.p)).distanceTo(cp));
        if (z < 0.03) continue;
        Dessin.repereEn(
          c.p,
          c.h,
          fdSol(c.p) + (c.m ? 0.002 * Math.abs(Math.sin(now * 14)) : 0),
          1.3 * z,
          0,
          c.m ? 0.06 * Math.sin(now * 14) : 0
        );
        Dessin.ajouter(fdCra, _zM);
      }
    for (const o of s.po) {
      if (!o.y) continue;
      const d = _fd1.copy(o.p).multiplyScalar(o.y).distanceTo(cp),
        z = Sphere.adoucir(0.38, 0.8, d);
      if (z < 0.03) continue;
      Dessin.repereEn(
        o.p,
        Dessin.tourDeFace(o.p, o.h),
        o.y,
        o.s * 1.45 * z,
        0.06 * Math.sin(now * 0.6 + o.ph),
        0.08 * Math.sin(now * 0.8 + o.ph),
        0.1 * Math.sin(now * 2.4 + o.ph)
      );
      _fdA.copy(_zM);
      if (o.k === 'chi') {
        Dessin.ajouter(fdChi, _fdA);
        for (const e of [1, -1]) {
          Dessin.attacher(_fdB, _fdA, e * 0.022, -0.004, 0.024, 0, e > 0 ? 0 : Math.PI, 0.15 + 0.62 * Math.sin(now * 3.1 + o.ph));
          Dessin.ajouter(fdAil, _fdB);
        }
      } else Dessin.ajouter(fdGre, _fdA);
    }
    for (const m of fdAll)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    const s = this.p;
    if (!s || !s.ok || plongee.k < 0.5) return;
    L.push({ k: 'lieu', p: s.c, o: s, t: FDL[s.t] });
    for (const o of s.po)
      L.push({ k: 'lieu', p: o.p, o, t: o.k === 'chi' ? 'Une chimère vole au ras du fond' : 'Un grenadier, et sa très longue queue' });
  }

  signaler(L) {
    for (const s of this.S) L.push({ k: 'recif', p: s.c, d: 12.6, w: 0.8, dv: 1 });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (this.vu[k]) return;
    this.vu[k] = 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* les lieux : assez profonds, loin les uns des autres, et pas là où la mer a déjà son histoire */
  chercher() {
    const rn = this.rn || (this.rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 238)),
      ex = [grandsFonds.on && grandsFonds.c, bordDeMer.on && bordDeMer.c, mangrove.on && mangrove.c].filter(Boolean),
      sm = ocean.sm || [];
    for (let j = 0; j < 40 && this.i < 1400; j++, this.i++) {
      const y = 1 - (2 * (this.i + 0.5)) / 1400,
        r = Math.sqrt(1 - y * y),
        a = this.i * 2.39996323;
      _fd1.set(Math.cos(a) * r, y, Math.sin(a) * r);
      if (Math.abs(y) > 0.84 || Planete.altitude(_fd1) > -0.03) continue;
      let m = 0,
        k = 0;
      for (let i = 0; i < 10; i++) {
        const h = Planete.altitude(Sphere.decaler(_fd1, 0.075, i * 0.628, _fd2));
        m += h;
        if (h > -0.022) k++;
      }
      if (k > 2 || ex.some(c => Sphere.distance(c, _fd1) < 0.17) || recif.S.some(S => Sphere.distance(S.p, _fd1) < 0.14)) continue;
      (this.C = this.C || []).push([m / 10, _fd1.clone(), rn()]);
    }
    if (this.i >= 1400 && !this.fait) {
      this.fait = 1;
      const C = (this.C || []).sort((a, b) => a[0] + 0.012 * a[2] - b[0] - 0.012 * b[2]);
      for (const [, p] of C) if (this.S.length < 15 && this.S.every(s => Sphere.distance(s.c, p) > 0.27)) this.S.push({ c: p, ok: 0 });
      const o = Math.floor(rn() * 5);
      this.S.forEach((s, i) => {
        s.k = sm.some(f => Sphere.distance(f.p, s.c) < 0.11) ? 2 : (i + o) % 5;
        s.t = FDT[s.k];
      });
      this.C = null;
    }
  }

  estPres() {
    if (!(plongee.on || plongee.k > 0.02)) return null;
    let b = null,
      bd = Math.cos(0.24);
    for (const s of this.S) {
      const d = s.c.dot(contemplation.vc);
      if (d > bd) {
        bd = d;
        b = s;
      }
    }
    return b;
  }
}
const fondsDuMonde = new FondsDuMonde();
const _fd1 = new V3(),
  _fd2 = new V3(),
  _fd3 = new V3(),
  _fdA = new THREE.Matrix4(),
  _fdB = new THREE.Matrix4(),
  _fdK = new THREE.Color();
const FDT = ['canyon', 'arbre', 'cheminees', 'eponges', 'plaine'],
  fdSol = p => R * (1 + Planete.altitude(p)),
  fdN = n => Math.max(2, Math.round(n * FDN));

const fdBosse = (g, a, f) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + a * Math.sin(x * f + y * f * 0.7 + 1) * Math.cos(z * f + y * f * 0.5);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
};
/* le canyon : des pans de roche en couches, un éventail de gorgone */
const fdRoc = Forme.enNombreAvecContour(
  Forme.assembler([
    [fdBosse(new THREE.CylinderGeometry(0.1, 0.17, 0.34, 9, 4), 0.2, 17), '#8c86a4', Forme.place(0, 0.15, 0, 1, 1, 0.72)],
    [fdBosse(new THREE.CylinderGeometry(0.115, 0.125, 0.05, 9, 1), 0.2, 17), '#aaa3bd', Forme.place(0.005, 0.25, 0, 1, 1, 0.74)],
    [fdBosse(new THREE.CylinderGeometry(0.075, 0.1, 0.07, 8, 1), 0.2, 15), '#b7b0c8', Forme.place(-0.01, 0.34, 0, 1, 1, 0.76)],
    [Forme.sphere(0.05, 7, 5), '#7d7796', Forme.place(0.14, 0.02, 0.05, 1.2, 0.8, 1)]
  ]),
  fdN(34),
  0.006
);
const fdGor = Forme.enNombreAvecContour(
  Forme.assembler(
    (() => {
      const L = [],
        b = (x, y, a, l, r, n) => {
          const X = x + Math.sin(a) * l,
            Y = y + Math.cos(a) * l;
          L.push(
            Forme.branche(Forme.point(x, y, 0), Forme.point(X, Y, 0.004 * n), r, r * 0.7, n > 2 ? '#e0567e' : n > 1 ? '#ea7190' : '#f59ab0')
          );
          if (n > 0) for (const d of n > 2 ? [-0.55, 0, 0.55] : [-0.42, 0.42]) b(X, Y, a + d, l * 0.74, r * 0.7, n - 1);
        };
      b(0, 0, 0, 0.05, 0.0068, 3);
      return L;
    })()
  ),
  fdN(26),
  0.0018
);
/* le grand arbre couché : le tronc, les racines en l'air, des branches, des anémones et des éponges dessus */
const fdArb = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.07, 0.1, 1.05, 11), '#7d5d44', Forme.place(0, 0.08, 0, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.072, 0.072, 0.012, 11), '#c4a27c', Forme.place(0, 0.08, 0.528, 1, 1, 1, Math.PI / 2)],
    ...Array.from({ length: 7 }, (_, i) =>
      Forme.branche(
        Forme.point(0.05 * Math.cos(i * 0.9), 0.08 + 0.05 * Math.sin(i * 0.9), -0.5),
        Forme.point(0.2 * Math.cos(i * 0.9), 0.1 + 0.17 * Math.sin(i * 0.9), -0.62 - 0.03 * (i % 3)),
        0.022,
        0.005,
        '#6a4e39'
      )
    ),
    Forme.branche(Forme.point(0.03, 0.13, 0.12), Forme.point(0.2, 0.34, 0.22), 0.026, 0.009, '#6f523c'),
    Forme.branche(Forme.point(0.14, 0.265, 0.185), Forme.point(0.12, 0.37, 0.27), 0.013, 0.004, '#6f523c'),
    Forme.branche(Forme.point(-0.03, 0.13, 0.3), Forme.point(-0.2, 0.27, 0.4), 0.02, 0.006, '#6f523c'),
    [Forme.sphere(0.03, 8, 6), '#1d1512', Forme.place(0.079, 0.085, -0.12, 0.5, 1, 1)],
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.sphere(0.021 + 0.006 * (i % 3), 8, 6),
      ['#f2a25a', '#f6d16a', '#e97a8c'][i % 3],
      Forme.place(0.045 * Math.sin(i * 2.4), 0.168 + 0.008 * (i % 2), -0.42 + 0.1 * i, 1, 0.62, 1)
    ])
  ]),
  3,
  0.006
);
const fdAne = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.011, 0.015, 0.026, 8), '#f4e6da', Forme.place(0, 0.012, 0)],
    ...Array.from({ length: 11 }, (_, i) => {
      const a = (i * TAU) / 11;
      return Forme.branche(
        Forme.point(Math.cos(a) * 0.009, 0.025, Math.sin(a) * 0.009),
        Forme.point(Math.cos(a) * 0.026, 0.045 - 0.006 * (i % 2), Math.sin(a) * 0.026),
        0.0036,
        0.0014,
        '#ffffff'
      );
    })
  ]),
  fdN(30),
  0.0014
);
/* les cheminées, les vers à plumes, les crabes blancs */
const fdChe = Forme.enNombreAvecContour(
  Forme.assembler([
    [fdBosse(new THREE.CylinderGeometry(0.03, 0.085, 0.34, 9, 5), 0.24, 26), '#5f5563', Forme.place(0, 0.16, 0)],
    [
      fdBosse(new THREE.CylinderGeometry(0.018, 0.046, 0.22, 8, 3), 0.24, 26),
      '#77697a',
      Forme.place(0.085, 0.1, 0.02, 1, 1, 1, 0.08, 0, -0.12)
    ],
    [
      fdBosse(new THREE.CylinderGeometry(0.016, 0.036, 0.15, 7, 3), 0.24, 26),
      '#6b5e6e',
      Forme.place(-0.07, 0.07, -0.04, 1, 1, 1, 0, 0, 0.16)
    ],
    [Forme.cylindre(0.022, 0.03, 0.02, 8), '#e8a05c', Forme.place(0, 0.335, 0)],
    [Forme.cylindre(0.013, 0.018, 0.014, 7), '#e8a05c', Forme.place(0.098, 0.213, 0.035)],
    ...[0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.03, 6, 4),
      i % 2 ? '#d8b25c' : '#c98a4a',
      Forme.place(0.09 * Math.cos(i * 1.3), 0.004, 0.09 * Math.sin(i * 1.3), 1.3, 0.35, 1)
    ])
  ]),
  fdN(12),
  0.005
);
const fdVer = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 8 }, (_, i) => {
      const a = i * 2.4,
        r = 0.009 * Math.sqrt(i + 0.3),
        h = 0.07 + (0.025 * ((i * 7) % 5)) / 4,
        X = Math.cos(a) * (r + 0.016),
        Z = Math.sin(a) * (r + 0.016);
      return [
        Forme.branche(Forme.point(Math.cos(a) * r, 0, Math.sin(a) * r), Forme.point(X, h, Z), 0.0046, 0.005, '#f6f0e4'),
        [Forme.sphere(0.0085, 7, 5), '#e2324a', Forme.place(X * 1.05, h + 0.013, Z * 1.05, 0.8, 1.7, 0.8)]
      ];
    }).flat()
  ),
  fdN(28),
  0.0016
);
const fdCra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.016, 9, 6), '#fbf4ea', Forme.place(0, 0.013, 0, 1.15, 0.6, 0.95)],
    ...[1, -1].flatMap(k => [
      ...[0, 1, 2].map(i =>
        Forme.branche(
          Forme.point(k * 0.012, 0.012, 0.008 - i * 0.009),
          Forme.point(k * 0.031, 0.001, 0.014 - i * 0.015),
          0.0023,
          0.001,
          '#efe2d2'
        )
      ),
      Forme.branche(Forme.point(k * 0.01, 0.012, 0.012), Forme.point(k * 0.016, 0.014, 0.033), 0.0034, 0.004, '#fbf4ea'),
      [Forme.sphere(0.0055, 6, 4), '#f0d9c2', Forme.place(k * 0.015, 0.015, 0.037, 0.8, 0.8, 1.4)],
      [Forme.sphere(0.0022, 4, 3), '#1d1a20', Forme.place(k * 0.006, 0.022, 0.012)]
    ])
  ]),
  fdN(10),
  0.0014
);
/* le jardin : des vases de verre, des lis de mer */
const fdEpo = Forme.enNombreAvecContour(
  Forme.assembler([
    [
      new THREE.LatheGeometry(
        [
          [0.012, 0],
          [0.018, 0.03],
          [0.036, 0.075],
          [0.05, 0.13],
          [0.047, 0.165],
          [0.04, 0.163],
          [0.041, 0.13],
          [0.026, 0.07],
          [0.001, 0.05]
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        11
      ),
      '#e6f4f8',
      Forme.place(0, 0, 0)
    ],
    ...Array.from({ length: 6 }, (_, i) =>
      Forme.branche(
        Forme.point(0.035 * Math.cos(i * 1.05), 0.07, 0.035 * Math.sin(i * 1.05)),
        Forme.point(0.053 * Math.cos(i * 1.05), 0.14, 0.053 * Math.sin(i * 1.05)),
        0.0026,
        0.0026,
        '#a8cfe0'
      )
    )
  ]),
  fdN(26),
  0.0024
);
const fdLis = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.13, 0), 0.0034, 0.003, '#e8c08a'),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * TAU) / 10,
        c = i % 2 ? '#f0a848' : '#f6c668';
      return [
        Forme.branche(Forme.point(0, 0.13, 0), Forme.point(Math.cos(a) * 0.03, 0.152, Math.sin(a) * 0.03), 0.0034, 0.003, c),
        Forme.branche(
          Forme.point(Math.cos(a) * 0.03, 0.152, Math.sin(a) * 0.03),
          Forme.point(Math.cos(a) * 0.043, 0.192, Math.sin(a) * 0.043),
          0.003,
          0.0012,
          c
        )
      ];
    }).flat()
  ]),
  fdN(26),
  0.0016
);
/* la plaine : des galets de métal, des ophiures, des plumes de mer, un concombre qui marche */
const fdNod = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.022, 7, 5), '#4a4350', Forme.place(0, 0.008, 0, 1.1, 0.75, 1)],
    [Forme.sphere(0.014, 6, 4), '#5a5262', Forme.place(0.036, 0.005, 0.012, 1, 0.75, 1)],
    [Forme.sphere(0.011, 6, 4), '#3f3946', Forme.place(-0.028, 0.004, 0.024, 1, 0.75, 1)]
  ]),
  fdN(40),
  0.0024
);
const fdOph = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0105, 0.0105, 0.007, 10), '#f2b27a', Forme.place(0, 0.005, 0)],
    ...Array.from({ length: 5 }, (_, i) => {
      const a = (i * TAU) / 5,
        P = [0, 1, 2, 3].map(j =>
          Forme.point(
            Math.cos(a + 0.3 * Math.sin(j * 1.8 + i)) * (0.008 + 0.017 * j),
            0.0045,
            Math.sin(a + 0.3 * Math.sin(j * 1.8 + i)) * (0.008 + 0.017 * j)
          )
        );
      return [0, 1, 2].map(j => Forme.branche(P[j], P[j + 1], 0.0034 - 0.0008 * j, 0.0026 - 0.0008 * j, j % 2 ? '#d8744a' : '#ee9a62'));
    }).flat()
  ]),
  fdN(16),
  0.0013
);
const fdPlu = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.16, 0.012), 0.0044, 0.0022, '#f6d8c0'),
    ...Array.from({ length: 12 }, (_, i) => {
      const y = 0.055 + 0.0085 * i,
        k = i % 2 ? 1 : -1,
        l = 0.036 * Math.sin((Math.PI * (i + 2)) / 15);
      return Forme.branche(Forme.point(0, y, 0.004), Forme.point(k * l, y + 0.02, 0.004), 0.0036, 0.0012, '#ee7f5e');
    })
  ]),
  fdN(22),
  0.0014
);
const fdCon = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.04, 11, 8), '#f3b0b8', Forme.place(0, 0.04, 0, 0.82, 0.72, 1.7)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2, 3].map(i =>
        Forme.branche(
          Forme.point(k * 0.024, 0.026, -0.042 + i * 0.028),
          Forme.point(k * 0.034, 0.001, -0.042 + i * 0.028),
          0.0062,
          0.0042,
          '#eaa0aa'
        )
      )
    ),
    ...[1, -1].map(k => Forme.branche(Forme.point(k * 0.012, 0.062, 0.02), Forme.point(k * 0.024, 0.1, 0.008), 0.0046, 0.0016, '#f6c4ca')),
    ...Array.from({ length: 6 }, (_, i) => [
      Forme.sphere(0.006, 5, 4),
      '#fbe0e2',
      Forme.place(0.02 * Math.cos(i * 1.05), 0.026 + 0.012 * Math.sin(i * 1.05), 0.067)
    ])
  ]),
  4,
  0.003
);
/* ceux qui passent : la chimère, qui bat des ailes, et le grenadier à longue queue */
const fdChi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 11, 8), '#b9c2cc', Forme.place(0, 0, 0.03, 0.8, 0.95, 1.4)],
      [Forme.cone(0.028, 0.2, 8), '#a9b4c0', Forme.place(0, 0.002, -0.095, 0.8, 1, 1, -Math.PI / 2)],
      [Forme.cone(0.008, 0.1, 5), '#a9b4c0', Forme.place(0, 0.003, -0.22, 0.5, 1, 1, -Math.PI / 2)],
      [Forme.cone(0.012, 0.05, 4), '#8f9cab', Forme.place(0, 0.045, 0.012, 0.3, 1, 1, -0.35)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.012, 8, 6), '#7fe6c0', Forme.place(k * 0.023, 0.009, 0.052, 0.5, 1, 1)],
        [Forme.sphere(0.006, 6, 5), '#121a20', Forme.place(k * 0.0285, 0.009, 0.053, 0.5, 1, 1)]
      ])
    ]),
    4,
    0.003
  ),
  fdAil = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.04, 8, 5), '#98a5b4', Forme.place(0.036, 0, -0.006, 1, 0.09, 0.55)]]),
    8,
    0.002
  );
const fdGre = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 10, 7), '#8d8494', Forme.place(0, 0, 0.02, 0.7, 1, 1.35)],
    [Forme.cone(0.023, 0.19, 7), '#7d7486', Forme.place(0, -0.001, -0.085, 0.6, 1, 1, -Math.PI / 2)],
    [Forme.cone(0.012, 0.035, 4), '#6d6476', Forme.place(0, 0.03, 0.012, 0.3, 1, 1, -0.3)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0095, 7, 5), '#dfeaf0', Forme.place(k * 0.0165, 0.006, 0.036, 0.5, 1, 1)],
      [Forme.sphere(0.005, 6, 4), '#141218', Forme.place(k * 0.0208, 0.006, 0.0365, 0.5, 1, 1)]
    ])
  ]),
  6,
  0.0024
);
const fdAll = [fdRoc, fdGor, fdArb, fdAne, fdChe, fdVer, fdCra, fdEpo, fdLis, fdNod, fdOph, fdPlu, fdCon, fdChi, fdAil, fdGre];

function fdPlante(s) {
  s.ok = 1;
  const rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 238 + Math.floor(s.c.x * 999) + Math.floor(s.c.z * 777)),
    I = (s.I = []),
    pris = [],
    pose = (m, n, r0, r1, z0, z1, d, o = {}) => {
      for (let i = 0, g = 0; i < fdN(n) && g < n * 9; g++) {
        const p = o.p ? o.p(i, rn) : Sphere.decaler(s.c, r0 + (r1 - r0) * Math.sqrt(rn()), rn() * TAU, new V3());
        const y = Planete.altitude(p);
        if (y > -0.021 || pris.some(q => Sphere.distance(q.p, p) < (q.d + d) / R)) {
          if (o.p) i++;
          continue;
        }
        pris.push({ p, d });
        I.push({
          m,
          p,
          h: o.h ? o.h(p, i) : Sphere.capTire(p, rn),
          y: fdSol(p),
          s: Math.min(z0 + (z1 - z0) * rn(), o.ht ? (-y * R - 0.1) / o.ht : 9),
          c: o.c ? o.c[Math.floor(rn() * o.c.length)] : null,
          ph: rn() * 9,
          w: o.w || 0
        });
        i++;
      }
    };
  const A = Sphere.capTire(s.c, rn),
    B = new V3().crossVectors(s.c, A);
  if (s.k === 0) {
    for (const k of [1, -1])
      pose(fdRoc, 14, 0, 0, 1.1, 1.75, 0.1, {
        ht: 0.38,
        p: (i, r) => {
          const u = (i / fdN(14) - 0.5) * 0.24;
          return s.c
            .clone()
            .addScaledVector(A, u)
            .addScaledVector(B, k * (0.05 + 0.012 * r()) + 0.018 * Math.sin(u * 22))
            .normalize();
        },
        h: () => A.clone()
      });
    for (const q of I.slice())
      if (rn() < 0.75) {
        const v = Sphere.decalerVers(q.p, _fd3.copy(s.c).addScaledVector(A, A.dot(q.p)).normalize(), 0.0115 * q.s);
        I.push({
          m: fdGor,
          p: v,
          h: A.clone(),
          y: fdSol(v),
          s: 0.8 + 0.6 * rn(),
          c: pick(['#ffffff', '#ffe0a0', '#e8c8ff']),
          ph: rn() * 9,
          w: 0.16
        });
      }
    pose(fdAne, 12, 0.01, 0.1, 0.9, 1.5, 0.03, { c: ['#ffd0a0', '#ffb0c4', '#d8f0b0'], w: 0.08 });
  }
  if (s.k === 1) {
    pose(fdArb, 2, 0, 0.012, 1.05, 1.25, 0.32);
    s.ar = I[0];
    pose(fdAne, 26, 0.02, 0.1, 0.8, 1.6, 0.035, { c: ['#ffd0a0', '#ffb0c4', '#fff0c0', '#c8f0e0'], w: 0.08 });
    pose(fdOph, 8, 0.03, 0.09, 1, 1.5, 0.05);
    pose(fdPlu, 8, 0.05, 0.11, 0.9, 1.4, 0.04, { w: 0.14 });
  }
  if (s.k === 2) {
    pose(fdChe, 9, 0.008, 0.085, 0.85, 1.6, 0.11, { ht: 0.37 });
    s.ch = I.slice();
    for (const q of s.ch)
      for (let i = 0; i < 2; i++) {
        const p = Sphere.decaler(q.p, 0.013 * q.s + 0.003 * rn(), rn() * TAU, new V3());
        I.push({ m: fdVer, p, h: Sphere.capTire(p, rn), y: fdSol(p), s: 1 + 0.7 * rn(), c: null, ph: rn() * 9, w: 0.1 });
      }
    s.cr = Array.from({ length: fdN(8) }, (_, i) => {
      const q = s.ch[i % Math.max(1, s.ch.length)],
        p = Sphere.decaler(q ? q.p : s.c, 0.018, i * 2.2, new V3());
      return { p, c: (q ? q.p : s.c).clone(), h: Sphere.capTire(p, rn), t: rn() * 4, m: 0 };
    });
    pose(fdAne, 8, 0.03, 0.11, 0.8, 1.3, 0.04, { c: ['#fff0f0'], w: 0.08 });
  }
  if (s.k === 3) {
    pose(fdEpo, 24, 0.004, 0.095, 0.9, 1.9, 0.06, { c: ['#ffffff', '#d8f0ff', '#ffe8f4', '#f4ffe0'] });
    pose(fdLis, 24, 0.004, 0.1, 0.8, 1.45, 0.045, { c: ['#ffffff', '#ffd8e8', '#e0d0ff'], w: 0.2 });
  }
  if (s.k === 4) {
    pose(fdNod, 38, 0.003, 0.12, 0.7, 1.5, 0.03);
    pose(fdOph, 14, 0.004, 0.1, 1, 1.8, 0.045);
    pose(fdPlu, 20, 0.01, 0.11, 0.9, 1.6, 0.05, { w: 0.16 });
    s.co = [0, 1, 2].map(i => {
      const p = Sphere.decaler(s.c, 0.02 + 0.02 * i, i * 2.1, new V3());
      return { p, h: Sphere.capTire(p, rn), ph: rn() * 9, s: 0.9 + 0.4 * rn() };
    });
  }
  s.po = Array.from({ length: s.k === 0 || s.k === 3 ? 2 : 3 }, (_, i) => {
    const p = Sphere.decaler(s.c, 0.05, i * 2.1, new V3());
    return {
      k: s.k === 3 || s.k === 4 || i === 0 ? 'chi' : 'gre',
      p,
      h: Sphere.capTire(p, rn),
      y: 0,
      al: 0.1 + 0.09 * rn(),
      ph: rn() * 9,
      s: 1 + 0.35 * rn(),
      a: rn() * TAU,
      r: 0.035 + 0.035 * rn(),
      d: rn() < 0.5 ? 1 : -1
    };
  });
}

const FDL = {
  canyon: 'Un canyon sous la mer. Les éventails attendent le courant',
  arbre: 'Un grand arbre, descendu d’une rivière. Tout un village vit dedans',
  cheminees: 'Des cheminées chaudes, et des vers à plumes rouges',
  eponges: 'Un jardin d’éponges de verre et de lis de mer',
  plaine: 'Une plaine. Un concombre y marche, sans se presser'
};
fondsDuMonde.brancher();
