/* ================= v153 : les profondeurs =================
   Des algues géantes montent du fond jusqu'à la surface et s'y couchent ; la lumière descend entre elles comme dans une nef. Dans les rochers, des grottes ouvertes des deux côtés,
   un nuage de poissons de verre, une rascasse volante qui déplie ses voiles. Et des chemins relient tout cela : un banc les suit, d'un monde à l'autre, en passant par les grottes. */
const PRN = SUR_TELEPHONE ? { a: 9, g: 5, v: 16, b: 18, r: 5 } : { a: 17, g: 9, v: 34, b: 34, r: 8 };
class Profondeurs extends Systeme {
  on = 0;
  F = [];
  G = [];
  W = [];
  B = null;
  st = {};
  vt = 0;

  constructor() {
    super('PRO');
  }

  recommencer() {
    this.on = 0;
    this.F = [];
    this.G = [];
    this.W = [];
    this.B = null;
    this.st = {};
    for (const m of prAll) m.count = 0;
    if (!ocean.on || !sousLaSurface.on) return;
    this.on = 1;
    for (const F of sousLaSurface.F) {
      const A = [];
      for (let i = 0; i < PRN.a * 30 && A.length < PRN.a; i++) {
        const k = pick(F.K),
          p = Sphere.decaler(k.p, rnd(0.004, 0.05), rnd(0, TAU), new V3()),
          h = Planete.altitude(p);
        if (h > -0.03 || A.some(a => Sphere.distance(a.p, p) < 0.0125)) continue;
        A.push({ p, r: R * (1 + h), d: -h * R, a: rnd(0, TAU), ph: rnd(0, 9), n: Sphere.capAuHasard(p) });
      }
      if (A.length < 5) continue;
      const c = new V3();
      A.forEach(a => c.add(a.p));
      c.normalize();
      this.F.push({
        c,
        A,
        P: Array.from({ length: PRN.g }, (_, i) => ({
          i,
          k: i % A.length,
          u: rnd(0, TAU),
          y: rnd(0.25, 0.8),
          t: rnd(2, 9),
          p: null,
          r: 0,
          h: Sphere.capAuHasard(c)
        })),
        R: Array.from({ length: PRN.r }, (_, i) => ({
          p: Sphere.decaler(A[(i * 3) % A.length].p, rnd(0.008, 0.02), i * 2, new V3()),
          ph: i * 1.7,
          s: rnd(0.07, 0.13)
        }))
      });
    }
    /* deux grottes, au fond, pas trop loin d'une forêt */
    const libre = q =>
      Planete.altitude(q) < -0.056 &&
      Planete.altitude(q) > -0.096 &&
      !Planete.estPolaire(q) &&
      this.G.every(g => Sphere.distance(g.p, q) > 0.5) &&
      this.F.every(F => Sphere.distance(F.c, q) > 0.12) &&
      !(ileVolcan.on && Sphere.distance(ileVolcan.c, q) < 0.24) &&
      iles.L.every(I => Sphere.distance(I.c, q) > 0.15) &&
      !(grandsFonds.on && Sphere.distance(grandsFonds.c, q) < 0.2) &&
      ocean.sm.every(s => Sphere.distance(s.p, q) > 0.1) &&
      recif.S.every(S => Sphere.distance(S.p, q) > 0.14) &&
      [0, 1, 2, 3, 4, 5].every(i => {
        const h = Planete.altitude(Sphere.decaler(q, 0.055, i * 1.05, _pr1));
        return h < -0.045 && Math.abs(h - Planete.altitude(q)) < 0.022;
      });
    for (let i = 0; i < 2; i++) {
      const q =
        (this.F[i] && Sphere.chercherLieu(q => libre(q) && Sphere.distance(q, this.F[i].c) < 0.7, 900)) || Sphere.chercherLieu(libre, 1500);
      if (!q) continue;
      const h = Sphere.capAuHasard(q);
      Dessin.repereEn(q, h, prFond(q) - 0.012, 1.05);
      const G = {
        p: q,
        h,
        m: _zM.clone(),
        ou: 0,
        pe: 0,
        V: Array.from({ length: PRN.v }, (_, j) => ({ a: j * 2.4, r: Math.sqrt((j + 0.5) / PRN.v), z: rnd(-1, 1), ph: rnd(0, 9) })),
        L: { st: 'repos', t: rnd(6, 14), x: 0.14, y: 0.1, z: 0, ry: 0, ou: 0.25, vi: null }
      };
      this.G.push(G);
      ocean.fl = ocean.fl.filter(f => f.p.dot(q) < Math.cos(0.052));
    }
    for (const F of this.F) {
      const A = F.A.filter(a => this.G.every(g => Sphere.distance(g.p, a.p) > 0.085));
      if (A.length > 2) {
        F.A = A;
        for (const f of F.P) f.k %= A.length;
        F.R.forEach((o, i) => Sphere.decaler(A[(i * 3) % A.length].p, 0.014, i * 2, o.p));
      }
    }
    this.chemins();
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const vc = contemplation.vc,
      B = this.B;
    for (const F of this.F) {
      F.pr = F.c.dot(vc) > 0.9;
      if (!F.pr) continue;
      for (const f of F.P) {
        f.t -= dt;
        f.u += dt * (0.5 + 0.1 * (f.i % 3)) * (f.i % 2 ? 1 : -1);
        if (f.t <= 0) {
          f.t = rnd(4, 10);
          const a = F.A[f.k];
          let b = -1,
            m = 9;
          for (let i = 0; i < 6; i++) {
            const k = Math.floor(rnd(0, F.A.length));
            if (k === f.k) continue;
            const d = Sphere.distance(F.A[k].p, a.p);
            if (d < m) {
              m = d;
              b = k;
            }
          }
          if (b >= 0) f.k = b;
          f.y = rnd(0.2, 0.85);
        }
        const a = F.A[f.k],
          q = Sphere.decaler(a.p, 0.0085, f.u, _pr1),
          rv = a.r + a.d * f.y;
        if (!f.p) {
          f.p = q.clone();
          f.r = rv;
        }
        _pr2.copy(q).sub(f.p);
        const d = _pr2.length(),
          v = Math.min(d, dt * (0.009 + d * 0.4));
        if (d > 1e-6) {
          _pr2.divideScalar(d);
          f.p.addScaledVector(_pr2, v).normalize();
          f.h
            .lerp(_pr2, Math.min(1, dt * 3))
            .addScaledVector(f.p, -f.h.dot(f.p))
            .normalize();
        }
        f.r += (rv - f.r) * Math.min(1, dt * 0.6);
      }
    }
    for (const G of this.G) {
      G.pr = G.p.dot(vc) > 0.93;
      if (!G.pr && !(B && B.st === 'route')) continue;
      const L = G.L;
      L.t -= dt; /* la rascasse ouvre ses voiles, pousse le nuage contre la paroi, et le nuage s'ouvre */
      if (L.st === 'repos') {
        L.ou += (0.25 - L.ou) * dt;
        if (L.t <= 0) {
          L.st = 'chasse';
          L.t = 9;
          L.dit = 0;
        }
      } else if (L.st === 'chasse') {
        L.ou += (1 - L.ou) * Math.min(1, dt * 1.2);
        const a = L.t * 0.5,
          tx = Math.sin(a) * 0.06,
          tz = Math.cos(a) * 0.12;
        L.ry += (Math.atan2(tx - L.x, tz - L.z) - L.ry) * Math.min(1, dt);
        L.x += (tx - L.x) * dt * 0.5;
        L.z += (tz - L.z) * dt * 0.5;
        L.y += (0.14 - L.y) * dt * 0.5;
        if (!L.dit && L.ou > 0.8) {
          L.dit = 1;
          this.noterVu('prvoiles', G.p);
        }
        if (L.t < 1.2) G.pe = 1;
        if (L.t <= 0) {
          L.st = 'rentre';
          L.t = 6;
          this.noterVu('prverre', G.p);
        }
      } else {
        L.ou += (0.25 - L.ou) * dt * 0.6;
        L.x += (0.15 - L.x) * dt * 0.5;
        L.y += (0.085 - L.y) * dt * 0.5;
        L.z += (-0.04 - L.z) * dt * 0.5;
        L.ry += (-1.2 - L.ry) * dt * 0.5;
        if (L.t <= 0) {
          L.st = 'repos';
          L.t = rnd(12, 26);
        }
      }
      G.pe = Math.max(0, G.pe - dt * 0.35);
    }
    if (B) {
      const pres = B.c.dot(vc) > 0.6;
      if (B.st === 'lieu') {
        B.t -= dt;
        if (B.t <= 0) this.tracer(B);
      } else {
        B.s += dt * 0.021;
        const n = B.D[B.D.length - 1];
        prPoint(B, B.s - 0.02, B.c);
        if (B.gr > 0.8) {
          B.g1 = 1;
          const G = this.G.find(g => Sphere.distance(g.p, B.c) < 0.07);
          if (G) {
            G.pe = Math.max(G.pe, 0.8);
            this.noterVu('prtunnel', G.p);
          }
        }
        if (B.s > n + 0.06) {
          B.st = 'lieu';
          B.t = rnd(9, 16);
          const l = B.L[B.L.length - 1];
          B.c.copy(l.p);
          this.noterVu('prroute', B.c);
        }
      }
      if (pres)
        for (const m of B.M) {
          let r;
          if (B.st === 'route') {
            r = prPoint(B, B.s - m.lag, _pr1);
            const g = 1 - 0.72 * B.gr;
            _pr3.crossVectors(_pr1, m.h).normalize();
            _pr1.addScaledVector(_pr3, m.x * 0.0125 * g).normalize();
            r += m.y * 0.075 * g;
          } else {
            const a = m.ph * 3 + caracteres.t * 0.5,
              q = 0.016 + 0.009 * m.x;
            Sphere.decaler(B.c, q, a, _pr1);
            const f = prFond(_pr1);
            r = clamp(f + 0.2 + m.y * 0.09, f + 0.05, R - 0.06);
          }
          _pr2.copy(_pr1).sub(m.p);
          const d = _pr2.length();
          if (d > 0.3) {
            m.p.copy(_pr1);
            m.r = r;
            continue;
          }
          if (d > 1e-6) {
            const v = Math.min(d, dt * (0.012 + d * 1.4));
            _pr2.divideScalar(d);
            m.h
              .lerp(_pr2, Math.min(1, dt * 3.5))
              .addScaledVector(m.p, -m.h.dot(m.p))
              .normalize();
            m.p.addScaledVector(_pr2, v).normalize();
          }
          m.r += (Math.min(R - 0.05, r) - m.r) * Math.min(1, dt * 1.8);
        }
    }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 15.5) {
        for (const F of this.F)
          if (F.c.dot(vc) > 0.993) {
            Carnet.inscrire('kelpgeant');
            this.noterVu('prkelp', F.c);
            if (plongee.k > 0.5 && F.c.dot(directionDuSoleil) > 0.5) this.noterVu('prnef', F.c);
            if (F.P[0].p) Carnet.inscrire('garibaldi');
          }
        for (const G of this.G)
          if (G.p.dot(vc) > 0.995) {
            this.noterVu('prgrotte', G.p);
            Carnet.inscrire('rascasse');
            Carnet.inscrire('poissonverre');
          }
        if (B && B.c.dot(vc) > 0.995) Carnet.inscrire('fusilier');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of prAll) m.count = 0;
    if (!this.on || relief.play || positionDeVue.d > 20) return;
    const vc = contemplation.vc;
    for (const F of this.F) {
      if (F.c.dot(vc) < 0.84) continue;
      const jour = clamp((F.c.dot(directionDuSoleil) - 0.1) * 2, 0, 1);
      for (const a of F.A) {
        Dessin.repereEn(a.p, a.n, a.r - 0.004, 1);
        Dessin.ajouter(prCra, _zM);
        _prA.copy(_zM);
        const D = a.d - 0.012,
          l = D / PRS;
        let x = 0,
          z = 0;
        const hx = i => Math.sin(now * 0.55 + a.ph + i * 0.75) * 0.035 * i + 0.012 * i * leVent,
          hz = i => Math.cos(now * 0.43 + a.ph * 1.7 + i * 0.6) * 0.03 * i;
        for (let i = 0; i < PRS + 2; i++) {
          let x1,
            z1,
            y0 = l * Math.min(i, PRS),
            dy,
            L;
          if (i < PRS) {
            x1 = hx(i + 1);
            z1 = hz(i + 1);
            dy = l;
          } else {
            /* arrivée en haut, elle se couche sur l'eau */ const w = a.ph + 0.25 * Math.sin(now * 0.3 + a.ph);
            x1 = x + Math.cos(w) * 0.17;
            z1 = z + Math.sin(w) * 0.17;
            dy = 0.004 + 0.004 * Math.sin(now * 1.1 + a.ph + i);
          }
          const dx = x1 - x,
            dz = z1 - z;
          L = Math.hypot(dx, dy, dz);
          _prP.set(dx / L, dy / L, dz / L);
          _prQ.setFromUnitVectors(UP, _prP);
          _prB.compose(_pr1.set(x, y0, z), _prQ, _pr2.set(1, L * 1.02, 1));
          _prC.multiplyMatrices(_prA, _prB);
          Dessin.ajouter(prAlg, _prC);
          x = x1;
          z = z1;
        }
      }
      for (const f of F.P)
        if (f.p) {
          Dessin.repereEn(f.p, f.h, f.r, 1.35, 0, 0, 0.1 * Math.sin(now * 7 + f.i));
          Dessin.ajouter(prGar, _zM);
        }
      if (jour > 0.05)
        for (const r of F.R) {
          const fo = prFond(r.p),
            k = (R - fo) * 1.02;
          Dessin.repereEn(
            r.p,
            _pr1.copy(directionDuSoleil).addScaledVector(r.p, -directionDuSoleil.dot(r.p)).normalize(),
            fo,
            1,
            -0.16 + 0.05 * Math.sin(now * 0.3 + r.ph)
          );
          const s = r.s * jour * (0.75 + 0.25 * Math.sin(now * 0.7 + r.ph));
          _zM.scale(_zS.set(s, k, s));
          Dessin.ajouter(prRay, _zM);
        }
    }
    for (const G of this.G) {
      if (G.p.dot(vc) < 0.84) continue;
      _pr1.copy(camera.position).applyMatrix4(_prA.copy(G.m).invert());
      {
        const c = Math.hypot(_pr1.x, _pr1.y / 1.08),
          dans = Math.abs(_pr1.z) < 0.42 && c > 0.22 && c < 0.45;
        if (!dans) Dessin.ajouter(prRoc, G.m);
      }
      const s = Math.max(0, G.p.dot(directionDuSoleil));
      if (s > 0.1) {
        Dessin.attacher(_prA, G.m, 0.01, 0, 0.09, 0, 0, 0.05 * Math.sin(now * 0.4));
        _prA.scale(_zS.set(0.1, 0.62, 0.1));
        Dessin.ajouter(prRay, _prA);
      }
      if (G.p.dot(vc) < 0.93) continue;
      const L = G.L;
      Dessin.attacher(_prA, G.m, L.x, L.y + 0.008 * Math.sin(now * 0.8), L.z, 0.06 * Math.sin(now * 0.6), L.ry, 0.05 * Math.sin(now * 0.9));
      _prA.scale(_zS.set(1.25, 1.25, 1.25));
      Dessin.ajouter(prRaC, _prA);
      for (const k of [1, -1]) {
        Dessin.attacher(
          _prB,
          _prA,
          k * 0.013,
          0,
          0.008,
          0,
          k > 0 ? (1 - L.ou) * 1.15 : Math.PI - (1 - L.ou) * 1.15,
          0.08 * Math.sin(now * 1.4 + k)
        );
        Dessin.ajouter(prRaV, _prB);
      }
      /* les poissons de verre : un seul nuage, qui s'ouvre autour de ce qui passe */
      for (const v of G.V) {
        const e = 1 + 0.12 * Math.sin(now * 0.7 + v.ph),
          a = v.a + now * 0.16;
        let x = Math.cos(a) * v.r * 0.13 * e,
          y = 0.15 + Math.sin(a) * v.r * 0.075 * e,
          z = v.z * 0.17 + 0.02 * Math.sin(now * 0.5 + v.ph);
        const dx = x - L.x,
          dy = y - L.y,
          dz = z - L.z,
          d = Math.hypot(dx, dy, dz),
          pou = Math.max(0, 0.15 * (0.6 + 0.6 * L.ou) - d) / Math.max(0.02, d);
        x += dx * pou;
        y = Math.max(0.03, y + dy * pou);
        z += dz * pou;
        if (G.pe > 0) {
          const g = G.pe * 0.5;
          x *= 1 + g * 0.8;
          y = 0.15 + (y - 0.15) * (1 + g * 0.7);
        }
        const m = Math.hypot(x / 0.225, (y - 0.02) / 0.24);
        if (m > 1) {
          x /= m;
          y = 0.02 + (y - 0.02) / m;
        }
        Dessin.attacher(
          _prB,
          G.m,
          x,
          y,
          z,
          0.1 * Math.sin(now * 2 + v.ph),
          a * 0.1 + 2.6 * Math.sin(now * 0.11 + G.p.x * 9) + 0.3 * Math.sin(now * 1.3 + v.ph),
          0
        );
        Dessin.ajouter(prVer, _prB);
      }
    }
    /* sous l'eau, quand on ne touche à rien, le regard se tourne vers l'entrée de la grotte */
    if (plongee.on && plongee.k > 0.9 && contemplation.idle > 3 && !enPause)
      for (const G of this.G)
        if (G.p.dot(faceAuCiel) > Math.cos(0.03)) {
          const s = nordDeLaVue.dot(G.h) < 0 ? -1 : 1;
          nordDeLaVue
            .addScaledVector(G.h, s * rdt * 0.5)
            .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
            .normalize();
          Regard.relireLesAngles();
        }
    const B = this.B;
    if (B && B.c.dot(vc) > 0.84)
      for (const m of B.M) {
        Dessin.repereEn(m.p, m.h, m.r, 1.2, 0, 0, 0.13 * Math.sin(now * 9 + m.ph));
        Dessin.ajouter(prBan, _zM);
      }
    for (const m of prAll) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    if (!this.on || positionDeVue.d > 15.5) return;
    for (const F of this.F) {
      if (F.c.dot(contemplation.vc) > 0.985) {
        L.push({
          k: 'kelpgeant',
          p: F.c,
          t: plongee.k > 0.5 ? 'Des algues hautes comme des clochers, et la lumière au milieu' : 'Les algues géantes se couchent sur l’eau'
        });
        for (const f of F.P)
          if (f.p) L.push({ k: 'garibaldi', p: f.p, r: f.r, o: f, t: 'Une demoiselle orange fait le tour de son algue' });
      }
    }
    for (const G of this.G)
      if (G.p.dot(contemplation.vc) > 0.985)
        L.push({
          k: 'rascasse',
          p: G.p,
          o: G,
          t:
            G.L.st === 'chasse'
              ? 'La rascasse déplie ses voiles. Le nuage recule'
              : 'Une grotte. Quelqu’un y habite, avec beaucoup d’épines'
        });
    const B = this.B;
    if (B && B.c.dot(contemplation.vc) > 0.985)
      L.push({
        k: 'fusilier',
        p: B.c,
        o: B,
        t: B.st === 'route' ? 'Le banc suit son chemin, d’un fond à l’autre' : 'Le banc fait halte, avant de repartir'
      });
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const F of this.F) L.push({ k: 'kelpgeant', p: F.c, d: 12.4, w: 4, dv: 1 });
    for (const G of this.G) L.push({ k: 'rascasse', p: G.p, d: 12.1, w: G.L.st === 'chasse' ? 9 : 4, dv: 1 });
    if (this.B && this.B.st === 'route') L.push({ k: 'fusilier', p: this.B.c, d: 12.6, w: 4, dv: 1 });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.965 || caracteres.vus['pr' + k] > caracteres.t - 110) return;
    caracteres.vus['pr' + k] = caracteres.t;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* les passages : un réseau de points en pleine eau, et le plus court chemin de l'un à l'autre */
  chemins() {
    const S = [
      ...this.G.map(g => ({ p: g.p, g })),
      ...this.F.map(F => ({ p: F.c, f: F })),
      ...recif.S.slice(0, 1).map(s => ({ p: Sphere.decaler(s.p, 0.12, 1, new V3()), rc: 1 }))
    ].filter(s => Planete.altitude(s.p) < -0.028);
    if (S.length < 2) return;
    const N = S.map(s => s.p);
    for (let i = 0; i < 2600 && N.length < (SUR_TELEPHONE ? 150 : 210); i++) {
      const q = Sphere.lieuAuHasard();
      if (Planete.altitude(q) < -0.034 && !Planete.estPolaire(q) && N.every(n => n.dot(q) < 0.9925)) N.push(q);
    }
    const E = N.map(() => []),
      clair = (a, b) => {
        for (let k = 1; k < 5; k++)
          if (
            Planete.altitude(
              _pr1
                .copy(a)
                .lerp(b, k / 5)
                .normalize()
            ) > -0.026
          )
            return false;
        return true;
      };
    for (let i = 0; i < N.length; i++)
      for (let j = i + 1; j < N.length; j++) {
        const d = N[i].dot(N[j]);
        if (d > 0.95 && clair(N[i], N[j])) {
          const w = Math.acos(Math.min(1, d));
          E[i].push([j, w]);
          E[j].push([i, w]);
        }
      }
    const via = (a, b) => {
      const D = N.map(() => 1e9),
        P = N.map(() => -1),
        V = N.map(() => 0);
      D[a] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < N.length; i++) if (!V[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i;
        if (u < 0 || u === b) break;
        V[u] = 1;
        for (const [v, w] of E[u])
          if (D[u] + w < D[v]) {
            D[v] = D[u] + w;
            P[v] = u;
          }
      }
      if (D[b] > 1e8) return null;
      const L = [];
      for (let i = b; i >= 0; i = P[i]) L.unshift(i);
      return { L, d: D[b] };
    };
    /* on visite chaque lieu qu'on peut atteindre, toujours le plus proche */
    let c = 0;
    const vus = new Set([0]);
    const T = [{ i: 0, s: S[0], p: [N[0]] }];
    for (;;) {
      let b = null;
      for (let i = 0; i < S.length; i++) {
        if (vus.has(i)) continue;
        const v = via(c, i);
        if (v && (!b || v.d < b.v.d)) b = { i, v };
      }
      if (!b) break;
      vus.add(b.i);
      T.push({ i: b.i, s: S[b.i], p: b.v.L.slice(1).map(k => N[k]) });
      c = b.i;
    }
    if (T.length < 2) return;
    this.W = T;
    this.B = {
      et: 0,
      sens: 1,
      L: null,
      s: 0,
      st: 'lieu',
      t: rnd(4, 9),
      c: S[0].p.clone(),
      M: Array.from({ length: PRN.b }, (_, i) => ({
        i,
        lag: rnd(0, 0.055),
        x: rnd(-1, 1),
        y: rnd(-1, 1),
        ph: rnd(0, 9),
        p: S[0].p.clone(),
        r: R - 0.3,
        h: Sphere.capAuHasard(S[0].p)
      }))
    };
  }

  tracer(B) {
    /* l'étape suivante : la suite des points, avec l'entrée et la sortie des grottes */ const W = this.W;
    let n = B.et + B.sens;
    if (n < 0 || n >= W.length) {
      B.sens *= -1;
      n = B.et + B.sens;
    }
    const pts = B.sens > 0 ? W[n].p.slice() : [...W[B.et].p.slice(0, -1).reverse(), W[n].s.p],
      de = W[B.et].s,
      vers = W[n].s,
      L = [B.c.clone()];
    const trou = (g, a) => {
      const k = _pr1.copy(a).sub(g.p).dot(g.h) > 0 ? 1 : -1,
        e = [0.62, 0.2, -0.2, -0.62].map(z => {
          const v = new V3(0, 0.13, z * k).applyMatrix4(g.m);
          return { p: v.clone().normalize(), r: v.length(), g };
        });
      return e;
    };
    if (vers.g) {
      pts.pop();
      L.push(...pts);
      const e = trou(vers.g, L[L.length - 1]);
      L.push(...e);
    } else L.push(...pts);
    B.L = L.map(q => (q.p ? q : { p: q, r: 0 }));
    B.D = [0];
    for (let i = 1; i < B.L.length; i++) B.D.push(B.D[i - 1] + Math.max(1e-5, Sphere.distance(B.L[i - 1].p, B.L[i].p)));
    B.s = 0;
    B.st = 'route';
    B.et = n;
    void de;
  }
}
const profondeurs = new Profondeurs();
const _pr1 = new V3(),
  _pr2 = new V3(),
  _pr3 = new V3(),
  _prA = new THREE.Matrix4(),
  _prB = new THREE.Matrix4(),
  _prC = new THREE.Matrix4(),
  _prP = new V3(),
  _prQ = new THREE.Quaternion(),
  PRS = 6;

/* un tronçon d'algue : la tige, quatre lames, quatre flotteurs */
const prAlg = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0036, 0.0042, 1, 5), '#7c7a2e', Forme.place(0, 0.5, 0)],
      ...Array.from({ length: 5 }, (_, i) => {
        const a = i * 2.4,
          y = 0.1 + 0.19 * i;
        return [
          [Forme.sphere(0.0085, 6, 5), '#c9b24a', Forme.place(Math.cos(a) * 0.012, y, Math.sin(a) * 0.012, 1, 0.11, 1)],
          [
            Forme.sphere(0.5, 6, 4),
            i % 2 ? '#8f9a34' : '#a5a63c',
            Forme.place(Math.cos(a) * 0.072, y + 0.03, Math.sin(a) * 0.072, 0.125, 0.055, 0.034, 0, -a, 0.42)
          ]
        ];
      }).flat()
    ]),
    3 * PRN.a * (PRS + 2)
  ),
  prCra = Forme.enNombre(Forme.assembler([[Forme.sphere(0.03, 7, 5), '#6e6428', Forme.place(0, 0.006, 0, 1.2, 0.5, 1.2)]]), 3 * PRN.a);
const prPoi = (c1, c2, c3) =>
  Forme.assembler([
    [Forme.sphere(0.5, 9, 7), c1, Forme.place(0, 0, 0, 0.018, 0.036, 0.062)],
    [Forme.sphere(0.5, 8, 6), c2, Forme.place(0, -0.004, 0.006, 0.0186, 0.02, 0.05)],
    [Forme.cone(0.015, 0.022, 4), c3, Forme.place(0, 0, -0.036, 0.3, 1, 1, Math.PI / 2)],
    [Forme.cone(0.012, 0.026, 4), c3, Forme.place(0, 0.019, -0.004, 0.25, 1, 1, -0.9)],
    ...[1, -1].map(k => [Forme.sphere(0.0032, 6, 4), '#17151a', Forme.place(k * 0.0078, 0.004, 0.021)])
  ]);
const prGar = Forme.enNombreAvecContour(prPoi('#ff7a1e', '#ff9a3c', '#ff6410'), 3 * PRN.g, 0.0024),
  prBan = Forme.enNombreAvecContour(prPoi('#3a86d8', '#f4d94a', '#f0c930'), PRN.b, 0.0021),
  prVer = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 7, 5), '#ffd9c0', Forme.place(0, 0, 0, 0.008, 0.016, 0.032)],
      [Forme.cone(0.007, 0.011, 4), '#ffc9a4', Forme.place(0, 0, -0.019, 0.3, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0034, 6, 4), '#2a2430', Forme.place(0, 0.001, 0.011)],
      [Forme.sphere(0.0045, 6, 4), '#dff4ff', Forme.place(0, -0.002, 0.002, 0.7, 1, 1.5)]
    ]),
    2 * PRN.v
  );
/* la rascasse volante : le corps rayé ; ses voiles, à part, pour s'ouvrir */
const prRaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 10, 7), '#c8432e', Forme.place(0, 0, 0, 0.034, 0.044, 0.092)],
      ...[-0.026, -0.012, 0.002, 0.015, 0.027].map((z, i) => [
        Forme.cylindre(0.5, 0.5, 0.0045, 9),
        '#fff0e0',
        Forme.place(0, 0, z, 0.0355 * Math.sqrt(1 - (z * z) / 0.0021), 1, 0.0455 * Math.sqrt(1 - (z * z) / 0.0021), Math.PI / 2)
      ]),
      [Forme.cone(0.017, 0.03, 4), '#f0c8a8', Forme.place(0, 0, -0.056, 0.3, 1, 1, Math.PI / 2)],
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.cone(0.0024, 0.05 + 0.006 * Math.sin(i), 4),
        i % 2 ? '#fff0e0' : '#a83222',
        Forme.place(0, 0.036, 0.026 - 0.0085 * i, 1, 1, 1, -0.35 - 0.06 * i)
      ]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0052, 7, 5), '#fff6e6', Forme.place(k * 0.0125, 0.008, 0.033)],
        [Forme.sphere(0.003, 6, 4), '#17151a', Forme.place(k * 0.0158, 0.008, 0.0355)],
        [Forme.cone(0.002, 0.014, 4), '#a83222', Forme.place(k * 0.008, 0.022, 0.034, 1, 1, 1, 0.3, 0, -k * 0.3)]
      ])
    ]),
    2,
    0.0026
  ),
  prRaV = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const a = -0.95 + i * 0.3,
          l = 0.078 - 0.004 * Math.abs(i - 2),
          e = Forme.point(Math.cos(a) * l, Math.sin(a) * l * 0.8, -0.012 - 0.006 * i);
        return [
          Forme.branche(Forme.point(0, 0, 0), e, 0.0026, 0.001, i % 2 ? '#fff0e0' : '#b83a28'),
          [
            Forme.sphere(0.5, 6, 4),
            i % 2 ? '#d8604a' : '#f2d2bc',
            Forme.place(e.x * 0.6, e.y * 0.6, e.z * 0.6, l * 0.62, 0.009, 0.005, 0, 0, a * 0.82)
          ]
        ];
      }).flat()
    ),
    4
  );
/* la grotte : une voûte de pierres, ouverte devant et derrière, un trou au plafond */
const prRoc = Forme.enNombreAvecContour(
  Forme.assembler(
    (() => {
      const L = [],
        C = ['#7d7684', '#8d8590', '#6d6877', '#9a8f96'];
      for (let j = 0; j < 4; j++) {
        const z = -0.27 + 0.18 * j;
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (i / 8) + 0.06 * Math.sin(j * 3 + i),
            r = 0.325 + 0.022 * Math.sin(i * 2.3 + j * 1.7);
          if (i === 4 && j === 2) continue;
          L.push([
            new THREE.IcosahedronGeometry(0.082 + 0.014 * Math.sin(i * 5 + j * 3), 0),
            C[(i + j * 2) % 4],
            Forme.place(Math.cos(a) * r, Math.sin(a) * r * 1.08 - 0.02, z, 1.05, 0.95, 1.25, i, j, i * j)
          ]);
        }
      }
      for (let i = 0; i < 7; i++) {
        const a = i * 1.1;
        L.push([
          new THREE.IcosahedronGeometry(0.055, 0),
          C[i % 4],
          Forme.place(Math.cos(a) * 0.47, 0.005, Math.sin(a) * 0.5, 1.2, 0.7, 1, a)
        ]);
      }
      for (const [x, y, z, c, s] of [
        [0.31, 0.24, 0.3, '#ff8fb0', 1],
        [-0.34, 0.2, 0.26, '#ffb04a', 1.2],
        [0.12, 0.4, -0.27, '#b07ae8', 1.1],
        [-0.2, 0.37, 0.12, '#ff6f6f', 0.8],
        [0.41, 0.04, -0.1, '#ffd45e', 1],
        [-0.42, 0.05, -0.2, '#ff8fb0', 1.1]
      ])
        for (let k = 0; k < 5; k++)
          L.push([
            Forme.cylindre(0.009 * s, 0.013 * s, 0.06 * s, 6),
            c,
            Forme.place(
              x + 0.022 * Math.cos(k * 1.26),
              y + 0.02,
              z + 0.022 * Math.sin(k * 1.26),
              1,
              1,
              1,
              0.3 * Math.sin(k),
              0,
              0.35 * Math.cos(k * 1.26)
            )
          ]);
      return L;
    })()
  ),
  2,
  0.009
);
const prRay = Forme.enNombre(
  (() => {
    const g = new THREE.CylinderGeometry(0.35, 1, 1, 10, 1, true);
    g.translate(0, 0.5, 0);
    const p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const k = 0.15 + 0.85 * p.getY(i);
      c.push(k, k, k);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return g;
  })(),
  3 * PRN.r + 2,
  new THREE.MeshBasicMaterial({
    vertexColors: true,
    color: '#fff3c0',
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  })
);
const prAll = [prAlg, prCra, prGar, prBan, prVer, prRaC, prRaV, prRoc, prRay],
  prFond = p => R * (1 + Planete.altitude(p));

function prPoint(B, s, o) {
  const D = B.D,
    n = D.length;
  s = clamp(s, 0, D[n - 1]);
  let i = 1;
  while (i < n - 1 && D[i] < s) i++;
  const k = (s - D[i - 1]) / (D[i] - D[i - 1]),
    a = B.L[i - 1],
    b = B.L[i];
  o.copy(a.p).lerp(b.p, k).normalize();
  const f = prFond(o),
    li = clamp(f + 0.24, f + 0.06, R - 0.07),
    ra = a.r || li,
    rb = b.r || li;
  B.gr = (a.g ? 1 - k : 0) + (b.g ? k : 0);
  return ra + (rb - ra) * k;
}

profondeurs.brancher();
Object.assign(VX, {
  garibaldi: [9, 20, 0.1, () => vr(3, i => vo('square', 190, 150, 0.04, 0.008, { lp: 500 }, i * 0.09)), 'j'],
  rascasse: [11, 24, 0.2, () => vr(2, i => vo('sine', 120, 82, 0.3, 0.03, { a: 0.03 }, i * 0.42))],
  poissonverre: [8, 18, 0.05, () => vr(7, i => vo('sine', 1900 + rnd(0, 900), 0, 0.03, 0.005, {}, i * 0.06))],
  fusilier: [7, 16, 0.15, () => vh(0.5, 0.012, 'bandpass', 700, { a: 0.2, q: 0.8 })]
});
Object.assign(VXG, { garibaldi: 7, rascasse: 5, poissonverre: 8, fusilier: 6 });
