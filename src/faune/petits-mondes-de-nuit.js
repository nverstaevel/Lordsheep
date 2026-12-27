class PetitsMondesDeNuit extends Chronique {
  on = 0;
  W = [];
  S = [];
  P = [];
  L = [];
  V = [];
  B = [];
  G = null;
  C = null;
  R = [];
  tr = [];
  st = {};
  c = 0;

  vivreToiles(dt) {
    for (const W of this.W) {
      if (!pmPres(0.8)(W.p)) continue;
      const hiv = ecosysteme.si === 3,
        el = pmEl(W.p),
        pl = Planete.pleut(W.p);
      W.sec = Math.max(0, (W.sec || 0) - dt);
      if (hiv) {
        W.u = Math.max(0, W.u - dt * 0.02);
        W.st = 'nid';
        continue;
      }
      if (W.st === 'nid') {
        W.st = 'tisse';
        W.u = 0;
      }
      if (W.st === 'guet' && W.u > 0.9 && el < -0.12 && !pmLeve(W.p) && W.nu !== ToilesDesHeures.jour()) {
        /* chaque soir elle mange sa vieille toile et la refait */ W.nu = ToilesDesHeures.jour();
        W.st = 'mange';
      }
      if (W.st === 'mange') {
        W.u -= dt * 0.12;
        if (W.u <= 0) {
          W.u = 0;
          W.st = 'tisse';
          toilesDesHeures.refaire(W);
        }
        W.x += -W.x * dt;
        W.y += -W.y * dt;
        continue;
      }
      if (W.st === 'tisse' || (W.u < 1 && W.st === 'guet')) {
        if (pl) continue;
        W.st = 'tisse';
        W.u = Math.min(1, W.u + dt / 44);
        const s = PMT[Math.min(PMT.length - 1, Math.floor(W.u * PMT.length))],
          k = Math.min(1, dt * 6);
        W.a = Math.atan2(s.ey - W.y, s.ex - W.x);
        W.x += (s.ex - W.x) * k;
        W.y += (s.ey - W.y) * k;
        if (W.u >= 1) {
          W.st = 'guet';
          W.pt = rnd(20, 50);
          this.noter('toile', W.p);
        }
        continue;
      }
      if (W.st === 'guet') {
        const k = Math.min(1, dt * 0.8),
          [ax, ay] = toilesDesHeures.abri(W);
        W.x += (ax - W.x) * k;
        W.y += (ay - W.y) * k;
        W.a += ((ax ? 0.8 : -1.57) - W.a) * k;
        if (pmRosee(W.p) > 0.6 && !W.vr) {
          W.vr = 1;
          this.noter('rosee', W.p);
        }
        if (el > 0.4) W.vr = 0;
        if ((W.pt -= dt) <= 0 && !W.m) {
          const a = rnd(0, TAU),
            r = rnd(0.04, 0.1);
          W.m = { x: Math.cos(a) * r, y: Math.sin(a) * r, k: 0 };
          W.sec = 3;
          W.st = 'sent';
          W.t = 1.4;
        }
      } else if (W.st === 'sent') {
        W.sec = 1;
        if ((W.t -= dt) <= 0) W.st = 'court';
      } else if (W.st === 'court') {
        const m = W.m,
          dx = m.x - W.x,
          dy = m.y - W.y,
          d = Math.hypot(dx, dy);
        W.a = Math.atan2(dy, dx);
        if (d > 0.014) {
          const v = Math.min(d, 0.09 * dt);
          W.x += (dx / d) * v;
          W.y += (dy / d) * v;
        } else {
          W.st = 'emballe';
          W.t = 5;
          this.noter('prise', W.p);
        }
      } else if (W.st === 'emballe') {
        W.m.k = Math.min(1, W.m.k + dt / 4);
        W.sec = 0.4;
        if ((W.t -= dt) <= 0) {
          W.st = 'porte';
          W.t = 14;
        }
      } else if (W.st === 'porte') {
        const k = Math.min(1, dt * 1.4);
        W.x += -W.x * k;
        W.y += -W.y * k;
        W.m.x += (W.x + 0.004 - W.m.x) * k * 2;
        W.m.y += (W.y - 0.016 - W.m.y) * k * 2;
        W.a += (-1.57 - W.a) * k;
        if ((W.t -= dt) <= 0) {
          W.m = null;
          W.st = 'guet';
          W.pt = rnd(45, 90);
        }
      }
    }
  }

  vivreEscargots(dt) {
    for (const s of this.S) {
      if (!pmPres(0.8)(s.p)) continue;
      const hum = Planete.pleut(s.p) || pmRosee(s.p) > 0.3 || pmEl(s.p) < -0.1,
        peur = s.pe > 0 || [...betes.hogs, ...betesDesPays.boars, ...betes.foxes].some(e => e.moving && e.p.dot(s.p) > Math.cos(0.022));
      s.pe = Math.max(0, (s.pe || 0) - dt);
      const w = ecosysteme.si !== 3 && hum && !peur ? 1 : 0;
      s.k += (w - s.k) * Math.min(1, dt * (peur ? 4 : 0.5));
      s.moving = 0;
      if (!convientEnPlaine(s.p)) {
        /* l'eau monte : il s'en va, sans attendre la pluie */ if (!s.fu || Sphere.distance(s.p, s.fu) < 0.002)
          s.fu = Sphere.autourDe(s.p, 0.06, convientEnPlaine, 20);
        if (s.fu) {
          Animal.orienter(s, s.fu, Math.min(1, dt * 2));
          s.k += (1 - s.k) * Math.min(1, dt);
          s.p.addScaledVector(_g7a.copy(s.fu).sub(s.p).normalize(), 0.0022 * dt).normalize();
          s.moving = 1;
        }
        continue;
      }
      s.fu = null;
      if (s.k < 0.8) continue;
      if (Planete.pleut(s.p) && !s.vu) {
        s.vu = 1;
        this.noter('escpluie', s.p);
      }
      const o = this.S.find(o => o !== s && o.k > 0.8 && o.p.dot(s.p) > Math.cos(0.03));
      if (o && !(s.am > this.c)) {
        const d = Sphere.distance(s.p, o.p);
        if (d > 0.0088) {
          s.tg = o.p;
        } else {
          s.am = o.am = this.c + 110;
          s.bi = o.bi = 12;
          s.oo = o;
          o.oo = s;
          this.noter('escdeux', s.p);
        }
      }
      if (s.bi > 0) {
        s.bi -= dt;
        Animal.orienter(s, s.oo.p, Math.min(1, dt * 2));
        if (s.bi <= 0) s.tg = null;
        continue;
      }
      if (!s.tg || (s.t -= dt) <= 0 || Sphere.distance(s.p, s.tg) < 0.002) {
        s.t = rnd(15, 35);
        s.tg = Sphere.autourDe(s.p, 0.03, convientEnPlaine, 10) || s.p.clone();
      }
      Animal.orienter(s, s.tg, Math.min(1, dt * 0.8));
      const v = 0.00085 * (0.7 + 0.3 * Math.sin(this.c * 2 + s.i));
      _g7a
        .copy(s.p)
        .addScaledVector(s.h, v * dt)
        .normalize();
      if (convientEnPlaine(_g7a)) {
        s.p.copy(_g7a);
        s.moving = 1;
        s.d += v * dt;
        if (s.d > 0.0011) {
          s.d = 0;
          this.tr.push({ p: s.p.clone(), t: 0 });
          if (this.tr.length > 170) this.tr.shift();
        }
      } else s.tg = null;
    }
    for (const t of this.tr) t.t += dt;
    if (this.tr.length && this.tr[0].t > 90) this.tr.shift();
  }

  vivreChenilles(dt) {
    const si = ecosysteme.si,
      beau = si < 2;
    for (const P of this.P) {
      if (!pmPres(0.9)(P.p)) continue;
      const jour = pmEl(P.p) > 0.05;
      P.t += dt;
      if (P.st === 'oeuf') {
        P.f = P.f.map(f => Math.min(1, f + dt * 0.02));
        if (!P.oe) P.oe = 1;
        if (beau && P.t > 25 && (si || ecosysteme.f > 0.2)) {
          P.st = 'mange';
          P.t = 0;
          P.g = 0.3;
          P.y = 0.08;
          P.nf = P.mu = 0;
          P.oe = P.peau = 0;
        }
      } else if (P.st === 'vide') {
        /* la plante refait ses feuilles ; par un beau jour quelqu'un vient la goûter */
        P.f = P.f.map(f => Math.min(1, f + dt * 0.02));
        if (si === 3) P.st = 'oeuf';
        else if (beau && jour && P.t > 30 && P.f[0] > 0.8 && !Planete.pleut(P.p)) {
          P.st = 'pond';
          P.t = 0;
          P.v = null;
        }
      } else if (P.st === 'pond') {
        if (deLaChenilleAuPapillon.pondre(P, dt)) {
          P.st = 'oeuf';
          P.t = 0;
        }
      } else if (P.st === 'envol') {
        if (deLaChenilleAuPapillon.envol(P, dt)) {
          P.st = 'vide';
          P.t = 0;
        }
      } else if (P.st === 'mange') {
        if (si === 3) {
          P.st = 'oeuf';
          P.t = P.oe = 0;
          continue;
        }
        if (deLaChenilleAuPapillon.muer(P, dt)) continue;
        const nf = P.nf || 0,
          by = 0.07 + nf * 0.055;
        P.moving = Math.abs(P.y - by) > 0.003;
        if (P.moving) P.y += Math.sign(by - P.y) * 0.007 * dt;
        else {
          P.f[nf] = Math.max(0.12, P.f[nf] - dt / 17);
          P.g = Math.min(1, P.g + dt / 62);
          if (P.f[nf] <= 0.13) {
            if (nf < 3) P.nf = nf + 1;
            else {
              P.st = 'pend';
              P.t = 0;
            }
          }
        }
      } else if (P.st === 'pend') {
        if (P.t > 9) {
          P.st = 'chrys';
          P.t = 0;
          this.noter('chrysalide', P.p);
        }
      } else if (P.st === 'chrys') {
        P.mur = clamp((P.t - 34) / 16, 0, 1);
        if (P.t > 55 && beau && jour && !Planete.pleut(P.p)) {
          P.st = 'eclot';
          P.t = 0;
          this.noter('eclopap', P.p);
        }
      } else if (P.st === 'eclot') {
        if (P.t > 24) {
          P.st = 'envol';
          P.t = P.mur = 0;
          P.v = null;
          this.noter('envolpap', P.p);
        }
      }
    }
  }

  vivreLucanes(dt) {
    for (const L of this.L) {
      if (!pmPres(0.8)(L.c)) continue;
      const [A, B, F] = L.M,
        soir = (ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.5)) && pmEl(L.c) < 0.12 && !Planete.pleut(L.c);
      L.t -= dt;
      for (const m of L.M) {
        m.moving = 0;
        m.k = clamp((m.k || 0) + (soir ? 1 : -1) * dt * 0.5, 0, 1);
      }
      if (!soir) {
        if (L.st !== 'lutte' && L.st !== 'jete') L.st = 'jour';
        if (L.st === 'jour') continue;
      }
      const va = (m, to, v, tol) => {
        const d = Sphere.distance(m.p, to);
        Animal.orienter(m, to, Math.min(1, dt * 4));
        if (d < tol) return 1;
        m.p.addScaledVector(_g7a.copy(to).sub(m.p).normalize(), Math.min(d, v * dt)).normalize();
        m.moving = 1;
        return 0;
      };
      if (L.st === 'jour') {
        L.st = 'rode';
        L.t = rnd(5, 12);
      }
      if (L.st === 'rode') {
        for (const m of L.M)
          if (!m.tg || va(m, m.tg, 0.0035, 0.002)) {
            if (Math.random() < dt * 0.3 || !m.tg) m.tg = Sphere.autourDe(L.c, 0.035, convientEnPlaine, 10) || L.c.clone();
          }
        if (L.t <= 0) {
          L.st = 'vient';
          L.t = 25;
        }
      } else if (L.st === 'vient') {
        _g7b.copy(A.p).add(B.p).normalize();
        const a = va(A, _g7b, 0.006, 0.0056),
          b = va(B, _g7b, 0.006, 0.0056);
        if (F.tg) va(F, F.tg, 0.003, 0.002);
        if ((a && b) || L.t <= 0) {
          L.st = 'lutte';
          L.t = 16;
          L.o = 0;
          L.v = 0;
          L.ax = _g7c.copy(B.p).sub(A.p).normalize().clone();
          L.m = _g7b.clone();
          L.fo = rnd(-0.6, 0.6);
          this.noter('lucanes', L.m);
        }
      } else if (L.st === 'lutte') {
        /* une poussée, une reprise : le plus fort finit par passer dessous */ L.v +=
          (rnd(-1, 1) * 9 + L.fo * (16 - L.t) * 0.12 - L.v * 1.6 - L.o * 2) * dt;
        L.o += L.v * dt;
        const o = clamp(L.o, -1, 1) * 0.004;
        L.ax.addScaledVector(L.m, -L.ax.dot(L.m)).normalize();
        L.ax.applyAxisAngle(L.m, dt * 0.22 * Math.sin(this.c * 0.6));
        A.p
          .copy(L.m)
          .addScaledVector(L.ax, o - 0.0056)
          .normalize();
        B.p
          .copy(L.m)
          .addScaledVector(L.ax, o + 0.0056)
          .normalize();
        Animal.orienter(A, B.p, 1);
        Animal.orienter(B, A.p, 1);
        A.pt = -0.12 + 0.1 * Math.sin(this.c * 7);
        B.pt = -0.12 + 0.1 * Math.sin(this.c * 7 + 2);
        A.moving = B.moving = 1;
        if (L.t <= 0) {
          const g = L.o + L.fo > 0 ? A : B,
            p = g === A ? B : A;
          L.g = g;
          L.pe = p;
          L.st = 'jete';
          L.t = 6;
          p.vol = 0;
          p.f0 = p.p.clone();
          p.to = _g7d.copy(p.p).addScaledVector(g.h, 0.0075).normalize().clone();
          this.noter('lucanejet', L.m);
        }
      } else if (L.st === 'jete') {
        const p = L.pe,
          g = L.g;
        p.vol = Math.min(1, p.vol + dt / 0.55);
        g.pt = -0.6 * Math.max(0, 1 - p.vol);
        p.p.copy(p.f0).lerp(p.to, p.vol).normalize();
        p.y = 0.045 * Math.sin(Math.PI * p.vol);
        p.rl = L.t > 1.2 ? Math.PI * Math.min(1, p.vol * 1.1) : Math.PI * Math.max(0, L.t / 1.2);
        p.pt = 0;
        if (L.t < 4 && F) va(g, F.p, 0.006, 0.006);
        if (L.t <= 0) {
          p.rl = 0;
          L.st = 'part';
          L.t = 14;
          p.tg = Sphere.decaler(L.c, 0.04, rnd(0, TAU), new V3());
          A.pt = B.pt = 0;
        }
      } else if (L.st === 'part') {
        va(L.pe, L.pe.tg, 0.006, 0.002);
        va(L.g, F.p, 0.005, 0.0062);
        if (L.t <= 0) {
          L.st = 'rode';
          L.t = rnd(40, 80);
        }
      }
    }
  }

  vivreLanternes(dt) {
    for (const V of this.V) {
      const on = (ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.55)) && pmEl(V.c) < -0.1 && !Planete.pleut(V.c);
      if (!pmPres(0.7)(V.c)) continue;
      for (const f of V.F) {
        f.off = Math.max(0, f.off - dt);
        f.k += ((on && !(f.off > 0) ? 1 : 0) - f.k) * Math.min(1, dt * 0.8);
      }
      if (!on) {
        V.m = null;
        continue;
      }
      if (!V.vu && V.F[0].k > 0.8) {
        V.vu = 1;
        this.noter('verluisants', V.c);
      }
      if (!V.m) {
        if ((V.t -= dt) <= 0) {
          const f = pick(V.F.filter(f => f.k > 0.7));
          if (f) {
            const p = Sphere.decaler(f.p, 0.12, rnd(0, TAU), new V3());
            V.m = { p, h: Sphere.capAuHasard(p), y: 0.5, f, t: 0 };
          }
          V.t = 5;
        }
      } else {
        const m = V.m,
          f = m.f,
          d = Sphere.distance(m.p, f.p);
        m.t += dt;
        if (m.t < 40 && d > 0.0015) {
          _g7a.copy(f.p).sub(m.p).normalize();
          _g7b.crossVectors(m.p, _g7a);
          _g7a.addScaledVector(_g7b, 0.8 * Math.sin(m.t * 2.2) * Math.min(1, d * 20));
          m.p.addScaledVector(_g7a, Math.min(d, 0.011 * dt)).normalize();
          m.y += (f.y + Math.min(0.4, d * 6) - m.y) * Math.min(1, dt * 1.5);
        } else {
          if (!m.la) {
            m.la = 1;
            f.off = 45;
            this.noter('lanterne', f.p);
          }
          if ((m.at = (m.at || 0) + dt) > 14 || m.t > 60) {
            V.m = null;
            V.t = rnd(15, 30);
          }
        }
      }
    }
  }

  vivreNuit(dt) {
    for (const B of this.B) {
      if (!pmPres(0.7)(B.c)) {
        B.S = [];
        continue;
      }
      const ok = ecosysteme.si < 2 || (ecosysteme.si === 2 && ecosysteme.f < 0.4),
        on = ok && pmEl(B.c) < -0.02;
      B.ok = ok;
      for (const f of B.F) f.o += ((on ? 1 : 0) - f.o) * Math.min(1, dt * 0.22);
      if (on && B.F[0].o > 0.8 && !B.vu) {
        B.vu = 1;
        this.noter('belledenuit', B.c);
      }
      if (!on) B.vu = 0;
      const nuit = ok && pmEl(B.c) < -0.12;
      if (nuit && B.S.length < 3 && Math.random() < dt * 0.15) {
        const p = Sphere.decaler(B.c, 0.13, rnd(0, TAU), new V3());
        B.S.push(new Sphinx({ p, h: Sphere.capAuHasard(p), y: 0.4, st: 'va', f: pick(B.F), t: 0, ph: rnd(0, 9), pmy: 0.2 }));
      }
      for (const m of B.S) {
        m.t += dt;
        if (m.st === 'tombe') {
          m.vy = (m.vy || 0) - 1.2 * dt;
          m.y = Math.max(0.01, m.y + m.vy * dt);
          if (m.y <= 0.011 && m.t > 5) {
            m.st = 'va';
            m.f = pick(B.F);
            m.t = 0;
            m.vy = 0;
            m.im = 8;
          }
          continue;
        }
        m.im = Math.max(0, (m.im || 0) - dt);
        if (!nuit) {
          m.y += dt * 0.25;
          Animal.faireAvancer(m, 0.03, dt);
          if (m.y > 1.5) m.x = 1;
          continue;
        }
        const f = m.f,
          d = Sphere.distance(m.p, f.p);
        if (d > 0.5) {
          m.x = 1;
          continue;
        }
        if (m.st === 'va') {
          _g7a.copy(f.p).sub(m.p).normalize();
          _g7b.crossVectors(m.p, _g7a);
          _g7a.addScaledVector(_g7b, 0.9 * Math.sin(m.t * 3 + m.ph) * Math.min(1, d * 14));
          m.p.addScaledVector(_g7a, Math.min(d, 0.024 * dt)).normalize();
          Animal.orienter(m, f.p, Math.min(1, dt * 6));
          m.y += (0.175 * f.s + 0.022 + Math.min(0.25, d * 5) - m.y) * Math.min(1, dt * 3);
          if (d < 0.0058) {
            m.st = 'boit';
            m.t = 0;
            m.d = rnd(5, 10);
            if (!B.vs) {
              B.vs = 1;
              this.noter('sphinx', m.p);
            }
          }
        } else if (m.t > m.d) {
          m.st = 'va';
          m.t = 0;
          m.f = pick(B.F);
        }
        /* la chauve-souris crie, le papillon entend, et se laisse tomber */
        const c = m.im > 0 ? null : betes.bats.find(b => b.p.dot(m.p) > Math.cos(0.16) && !(b.pmc > this.c));
        if (c) {
          Animal.orienter(c, m.p, Math.min(1, dt * 3));
          c.turn = 0;
          c.alt += (m.y - c.alt) * Math.min(1, dt);
          if (c.p.dot(m.p) > Math.cos(0.02)) {
            c.pmc = this.c + 26;
            Sons.bruit('plip', m.p);
            if (Math.random() < 0.68) {
              m.st = 'tombe';
              m.t = 0;
              m.vy = 0.1;
              this.noter('chutenoct', m.p);
            } else {
              m.x = 1;
              c.alt = 0.7;
              this.noter('chassenoct', m.p);
            }
          }
        }
      }
      if (B.S.some(m => m.x)) B.S = B.S.filter(m => !m.x);
    }
  }

  vivrePaon(dt) {
    const N = ecosysteme.year * 4 + ecosysteme.si;
    let G = this.G;
    if (!G) {
      if ((ecosysteme.si !== 0 && !(ecosysteme.si === 1 && ecosysteme.f < 0.5)) || this.gn === N || (this.gt -= dt) > 0) return;
      this.gt = 4;
      const t = arbres.filter(t => t.amt > 1.3 && !t.dead && pmEl(t.p) < -0.18 && pmLeve(t.p) === false && t.p.dot(contemplation.vc) > 0.3);
      if (!t.length) return;
      const o = t.sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc))[0],
        v = Sphere.capAuHasard(o.p);
      this.gn = N;
      G = this.G = { tr: o, p: Sphere.decaler(o.p, 0.0055, 1, new V3()), v, t: 0, M: [], Q: [], pmy: 0.2 };
      for (let i = 0; i < 5; i++) {
        const q = _g7a
          .copy(o.p)
          .addScaledVector(v, rnd(0.24, 0.36))
          .addScaledVector(_g7b.crossVectors(o.p, v), rnd(-0.12, 0.12))
          .normalize()
          .clone();
        G.M.push({ p: q, h: Sphere.capAuHasard(q), y: rnd(0.25, 0.5), i, su: 0, ct: 0, s: i % 2 ? 1 : -1, amp: 0.8, pmy: 0.3 });
      }
      this.noter('paon', G.p);
    }
    G.t += dt;
    if (pmEl(G.p) > 0 || G.tr.dead || G.t > 170) {
      G.fin = (G.fin || 0) + dt;
      if (G.fin > 4) this.G = null;
    }
    _g7d.crossVectors(G.p, G.v).normalize();
    /* le vent porte l'odeur par bouffées */ if (Math.random() < dt * 7 && G.Q.length < 60 && !G.la)
      G.Q.push({ d: 0.004, y: 0, w: rnd(-1, 1), t: 0 });
    for (const q of G.Q) {
      q.t += dt;
      q.d += 0.021 * dt;
      q.y = q.w * (0.004 + 0.13 * q.d) * 1.1;
    }
    if (G.Q.length && G.Q[0].d > 0.34) G.Q.shift();
    for (const m of G.M) {
      if (m.st === 'pose') continue;
      const x = _g7a.copy(m.p).sub(G.p).dot(G.v),
        y = _g7a.dot(_g7d);
      if (G.la && !m.fui) {
        m.fui = 1;
      }
      if (m.fui) {
        Animal.faireAvancer(m, 0.02, dt);
        m.y += dt * 0.05;
        continue;
      }
      if (x * x + y * y < 0.0085 * 0.0085) {
        m.st = 'pose';
        m.y = 0.2;
        m.p.copy(Sphere.decaler(G.tr.p, 0.0055, 1.7, _g7a));
        G.la = 1;
        this.noter('paondeux', G.p);
        continue;
      }
      if (G.Q.some(q => (q.d - x) ** 2 + (q.y - y) ** 2 < 0.012 * 0.012)) {
        m.su = 1;
        m.amp = 0.7;
        m.ct = 0;
      }
      m.su = Math.max(0, m.su - dt);
      if (m.su > 0)
        _g7b
          .copy(G.v)
          .multiplyScalar(-1)
          .addScaledVector(_g7d, -0.5 * clamp(y * 30, -1, 1));
      else {
        m.ct += dt;
        if (m.ct > m.amp) {
          m.ct = 0;
          m.amp = Math.min(3.2, m.amp + 0.35);
          m.s *= -1;
        }
        _g7b
          .copy(_g7d)
          .multiplyScalar(m.s)
          .addScaledVector(G.v, x < 0.02 ? 0.5 : -0.12);
        if (Math.abs(y) > 0.16) m.s = -Math.sign(y);
        if (x > 0.4) _g7b.addScaledVector(G.v, -1);
      }
      _g7b.addScaledVector(m.p, -m.p.dot(_g7b)).normalize();
      m.h
        .lerp(_g7b, Math.min(1, dt * 5))
        .addScaledVector(m.p, -m.p.dot(m.h))
        .normalize();
      Animal.faireAvancer(m, 0.021, dt);
      m.y += (0.2 + 0.12 * Math.sin(this.c * 1.3 + m.i) + Math.min(0.2, x * 0.6) - m.y) * Math.min(1, dt * 2);
    }
  }

  vivreCrapauds(dt) {
    let C = this.C;
    const N = ecosysteme.year;
    if (!C) {
      if (ecosysteme.si !== 0 || this.cn === N || (this.ct = (this.ct || 0) - dt) > 0) return;
      this.ct = 3;
      const M = betes.frogs.map(f => f.home).filter(h => pmEl(h) < -0.08);
      if (!M.length) return;
      const m = M.sort((a, b) => b.dot(contemplation.vc) - a.dot(contemplation.vc))[0],
        T = [],
        ok = q => Planete.convientAuxFleurs(q) && q.dot(m) < Math.cos(0.11);
      let c = null,
        bs = -9;
      for (let i = 0; i < 40; i++) {
        const q = Sphere.autourDe(m, 0.24, ok, 4);
        if (q) {
          const s = Planete.bruitDeForet(q) - Math.abs(Sphere.distance(q, m) - 0.17) * 4;
          if (s > bs) {
            bs = s;
            c = q;
          }
        }
      }
      if (!c) return;
      this.cn = N;
      for (let i = 0; i < PMC.crap; i++) {
        const p = Sphere.placeLibre(c, 0.05, Planete.convientAuxFleurs, T, 0.01) || c.clone();
        T.push(p);
      }
      C = this.C = {
        m: m.clone(),
        c,
        t: 0,
        K: T.map(
          (p, i) =>
            new Crapaud({
              p,
              h: Sphere.capAuHasard(p),
              head: null,
              i,
              k: 0,
              w: rnd(0, 2),
              sa: 0,
              y: 0,
              st: 'va',
              z: rnd(0.85, 1.2),
              pmy: 0.04
            })
        )
      };
      for (const k of C.K) k.head = k.h;
      this.noter('crapauds', c);
    }
    C.t += dt;
    const jour = pmEl(C.m) > 0.1;
    let ar = 0;
    for (const k of C.K) {
      k.moving = 0;
      k.k = clamp(k.k + (C.fin ? -1 : 1) * dt * 0.5, 0, 1);
      if (k.st === 'mare') {
        ar++;
        k.w -= dt;
        if (k.w <= 0) {
          k.w = rnd(3, 8);
          k.co = 1.2;
          if (Math.random() < 0.5) Sons.voix('frog', k.p, '', 1);
        }
        k.co = Math.max(0, (k.co || 0) - dt);
        continue;
      }
      if (k.sa > 0) {
        k.sa -= dt;
        const o = offsetTo(C.m, _g7a.set(1, 0, 0).addScaledVector(C.m, -C.m.x).normalize(), k.i * 2.4, 0.006 + 0.0062 * (k.i % 4), _g7b);
        Animal.marcherVers(k, k.but || (k.but = o.clone()), 0.03, dt, q => Planete.altitude(q) > -0.012);
        k.done = false;
        k.moving = 1;
        k.y = 0.035 * Math.sin(Math.PI * clamp(k.sa / 0.42, 0, 1));
        const h = Planete.altitude(k.p);
        if (h < -0.002 || k.p.dot(k.but) > Math.cos(0.013)) {
          k.st = 'mare';
          k.y = 0;
          k.w = rnd(1, 5);
          if (!C.vu) {
            C.vu = 1;
            this.noter('crapmare', k.p);
          }
        }
      } else {
        k.y = 0;
        if ((k.w -= dt) <= 0) {
          k.w = rnd(0.5, 1.5);
          k.sa = 0.42;
        }
      }
    }
    if (jour || C.t > 200) C.fin = (C.fin || 0) + dt;
    if (C.fin > 4) this.C = null;
  }

  vivreRonds(dt) {
    for (const r of this.R) {
      const w = (ecosysteme.si === 2 && ecosysteme.f > 0.12) || (ecosysteme.si === 3 && ecosysteme.f < 0.06) ? 1 : 0;
      r.k = clamp(r.k + ((w ? 1 : -1) * dt) / 26, 0, 1);
      if (r.k > 0.95 && !r.vu) {
        r.vu = 1;
        this.noter('rond', r.p);
      }
      if (r.k <= 0) r.vu = 0;
      if (r.k > 0.9 && pmEl(r.p) < -0.15) Carnet.remarquer('champluit', r.p);
    }
  }

  toucher(p) {
    if (!this.on) return;
    for (const s of this.S) if (s.p.dot(p) > Math.cos(0.02)) s.pe = 5;
    for (const W of this.W) if (W.st === 'guet' && W.u >= 1 && W.p.dot(p) > Math.cos(0.016)) W.pt = 0;
    for (const V of this.V) for (const f of V.F) if (f.p.dot(p) > Math.cos(0.02)) f.off = 6;
  }

  compterVies() {
    const L = [],
      a = (k, p, w, o) => L.push({ k, p, w, d: 12.7, gr: 1, o });
    if (!this.on || relief.play) return L;
    grandPrintemps.compterVies(a);
    grandEte.compterVies(a);
    grandAutomne.compterVies(a);
    savane.compterVies(a);
    bushAustralien.compterVies(a);
    jungle.compterVies(a);
    for (const g of REGISTRE) if (g.vies) g.vies(a);
    for (const W of this.W) if (W.st !== 'nid') a('araignee', W.p, W.st === 'guet' ? (pmRosee(W.p) > 0.5 ? 6 : 1.2) : 4, W);
    const s = this.S.filter(s => s.k > 0.8);
    for (const e of s.slice(0, 3)) a('escargot', e.p, e.bi > 0 ? 4 : 1.2, e);
    for (const P of this.P) if (P.st !== 'oeuf' && ecosysteme.si < 3) a('chenille', P.p, P.st === 'eclot' ? 14 : 1.6, P);
    for (const l of this.L)
      if (l.st !== 'jour' && l.M[0].k > 0.5) a('lucane', l.M[0].p, l.st === 'lutte' || l.st === 'jete' ? 12 : 3, l.M[0]);
    for (const V of this.V) if (V.F[0].k > 0.5) a('verluisant', V.c, 5, V.F[0]);
    for (const B of this.B) if (B.S.length) a('sphinx', B.c, 5, B.S[0]);
    if (this.G) a('grandpaon', this.G.p, 11, this.G);
    if (this.C && !this.C.fin) a('crapaud', this.C.K[0].p, 10, this.C.K[0]);
    for (const r of this.R) if (r.k > 0.8) a('rondsorciere', r.p, 3, r);
    return L;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t) => L.push({ k, p: o.p, o, t });
    for (const W of this.W)
      if (W.st !== 'nid')
        at(
          'araignee',
          W,
          W.st === 'tisse'
            ? 'Une épeire tisse, un fil après l’autre'
            : W.st === 'mange'
              ? 'Elle mange sa vieille toile. Rien ne se perd'
              : W.st === 'sent'
                ? 'Un fil a bougé. Elle écoute avec ses pattes'
                : W.st === 'court'
                  ? 'Elle court vers ce qui tremble'
                  : W.st === 'emballe'
                    ? 'Elle emballe sa prise dans la soie'
                    : W.st === 'porte'
                      ? 'Le repas, au milieu de la toile'
                      : pmRosee(W.p) > 0.5
                        ? 'La rosée a compté tous les fils'
                        : W.cas
                          ? 'Quelqu’un est passé au travers. Elle refera tout ce soir'
                          : W.fe
                            ? 'Une feuille s’est prise dans la toile. Elle attend qu’elle bouge toute seule'
                            : W.x > 0.09
                              ? 'L’épeire s’est mise à l’abri, un fil dans la patte'
                              : 'Une épeire attend au centre de sa toile'
        );
    for (const s of this.S)
      at(
        'escargot',
        s,
        s.bi > 0
          ? 'Deux escargots se saluent, du bout des cornes'
          : s.k < 0.4
            ? ecosysteme.si === 3
              ? 'Un escargot, porte fermée jusqu’au printemps'
              : 'Un escargot attend la pluie, bien fermé'
            : 'Un escargot. Il laisse son chemin derrière lui'
      );
    for (const P of this.P)
      if (P.st !== 'oeuf')
        at(
          'chenille',
          P,
          P.st === 'mange'
            ? P.mue > 0
              ? 'Sa peau est devenue trop petite. Elle en change'
              : 'Une chenille mange, mange, et mange encore'
            : P.st === 'vide'
              ? 'La plante refait ses feuilles. Quelqu’un viendra'
              : P.st === 'pond'
                ? P.v && P.v.pose
                  ? 'Elle goûte la feuille avec ses pattes, puis elle y colle un œuf'
                  : 'Un papillon cherche la bonne plante, et pas une autre'
                : P.st === 'envol'
                  ? 'Le premier vol. Il fait le tour de sa plante'
                  : P.st === 'pend'
                    ? 'La chenille s’est accrochée, la tête en bas'
                    : P.st === 'chrys'
                      ? P.mur > 0.7
                        ? 'On voit déjà les ailes à travers'
                        : 'Une chrysalide. Dedans, tout recommence'
                      : 'Il attend que ses ailes sèchent'
        );
    for (const l of this.L)
      for (const m of l.M)
        if (m.k > 0.4)
          at(
            'lucane',
            m,
            l.st === 'lutte'
              ? m.j === 2
                ? 'Elle regarde, ou fait semblant de ne pas regarder'
                : 'Deux lucanes, mandibules mêlées'
              : l.st === 'jete' && m === l.pe
                ? 'Sur le dos ! Il pédale dans le vide'
                : m.j === 2
                  ? 'Une femelle lucane'
                  : 'Un lucane, le cerf-volant du soir'
          );
    for (const V of this.V) for (const f of V.F) if (f.k > 0.4) at('verluisant', f, 'Un ver luisant : elle allume sa lampe et attend');
    for (const B of this.B) {
      if (B.ok)
        for (const f of B.F)
          at('belledenuit', f, f.o > 0.6 ? 'Une belle-de-nuit, ouverte pour les papillons' : 'Une belle-de-nuit, fermée jusqu’au soir');
      for (const m of B.S)
        at(
          'sphinx',
          m,
          m.st === 'tombe'
            ? 'Il a entendu la chauve-souris, et s’est laissé tomber'
            : m.st === 'boit'
              ? 'Un sphinx boit sans se poser'
              : 'Un sphinx cherche les fleurs blanches'
        );
    }
    const G = this.G;
    if (G) {
      at('grandpaon', G, G.la ? 'Ils se sont trouvés' : 'Une femelle grand paon appelle, sans un son');
      for (const m of G.M)
        at(
          'grandpaon',
          m,
          m.st === 'pose'
            ? 'Le premier arrivé'
            : m.su > 0
              ? 'Il tient l’odeur, et remonte le vent'
              : 'Il a perdu l’odeur : il zigzague pour la retrouver'
        );
    }
    if (this.C)
      for (const k of this.C.K)
        at('crapaud', k, k.st === 'mare' ? 'Un crapaud chante dans la mare où il est né' : 'Un crapaud en route vers sa mare');
    for (const r of this.R)
      if (r.k > 0.5) at('rondsorciere', r, Horloge.faitNuit(r.p) ? 'Le rond de sorcière luit doucement' : 'Un rond de sorcière');
  }

  contexte(C, vc) {
    if (!this.on) return;
    const pr = positionDeVue.d < 14.5 || vieNocturne.k > 0,
      n = (p, a = 0.09) => pr && p.dot(vc) > Math.cos(a);
    Object.assign(C, {
      araignee: this.W.some(W => W.st !== 'nid' && n(W.p)),
      escargot: this.S.some(s => s.k > 0.7 && n(s.p)),
      chenille: this.P.some(P => P.st !== 'oeuf' && n(P.p)),
      lucane: this.L.some(l => l.M[0].k > 0.6 && n(l.c)),
      verluisant: this.V.some(V => V.F[0].k > 0.6 && n(V.c, 0.16)),
      belledenuit: this.B.some(B => B.F[0].o > 0.7 && n(B.c)),
      sphinx: this.B.some(B => B.S.some(m => n(m.p))),
      grandpaon: !!this.G && n(this.G.p, 0.2),
      crapaud: !!this.C && this.C.K.some(k => n(k.p, 0.14)),
      rondsorciere: this.R.some(r => r.k > 0.8 && n(r.p))
    });
  }
}
var petitsMondesDeNuit = new PetitsMondesDeNuit();
