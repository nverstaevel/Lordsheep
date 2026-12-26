/* ================= v83 : la grande scène du printemps =================
   Se plaire, chacun à sa façon : la danse des grèbes, la boxe des lièvres, l'arène des tétras-lyres, le concert alterné des grenouilles, le cadeau de la pisaure. */
class Lievre extends Animal {}
class Pisaure extends Animal {}
class GrandPrintemps {
  on = 0;
  st = {};
  G = null;
  L = null;
  T = null;
  P = [];
  ch = -1;
  vt = 0;
  tp = null;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  grebesAuDepart() {
    const libre = (q, r) => {
      for (let j = 0; j < 8; j++) if (!okPond(Sphere.decaler(q, r, (j * TAU) / 8, _eaP))) return false;
      return okPond(q);
    };
    const loin = q => !betes.ducks.some(f => (f.home && f.home.dot(q) > Math.cos(0.1)) || f.mom.home.dot(q) > Math.cos(0.1));
    const c =
      Sphere.chercherLieu(q => libre(q, 0.05) && loin(q), 5000, contemplation.vc, 0.8) ||
      Sphere.chercherLieu(q => libre(q, 0.045) && loin(q), 9000) ||
      Sphere.chercherLieu(q => libre(q, 0.035), 9000);
    if (!c) {
      this.G = null;
      return;
    }
    this.G = {
      c,
      ax: Sphere.capAuHasard(c),
      st: 'nage',
      t: 5,
      n: 0,
      an: -1,
      ok: libre,
      M: [0, 1].map(i => ({
        p: Sphere.decaler(c, 0.018, i * 3, new V3()),
        h: Sphere.capAuHasard(c),
        i,
        y: 0,
        dr: 0,
        wd: 0,
        nk: 0,
        ny: 0,
        tg: null,
        ph: rnd(0, 9),
        sc: TAILLES.duck * 1.12,
        dt: rnd(6, 15)
      })),
      nid: null,
      ch: 0
    };
    for (let i = 0; i < 40 && !this.G.nid; i++) {
      const q = Sphere.decaler(c, rnd(0.03, 0.042), rnd(0, TAU), new V3());
      if (okPond(q)) this.G.nid = q;
    }
  }

  vivreGrebes(dt) {
    const G = this.G;
    if (!G) return;
    const [a, b] = G.M;
    G.t -= dt;
    const gel = Planete.estGelee(G.c),
      P = epPrin(),
      nuit = epEl(G.c) < -0.35;
    if (G.an !== ecosysteme.year && ecosysteme.si === 0) {
      G.an = ecosysteme.year;
      G.n = 0;
      G.ch = 0;
    }
    if (gel !== !!G.parti && G.st === 'nage') G.parti = gel;
    if (G.parti) return;
    for (const m of G.M) {
      m.moving = 0;
    }
    const cible = (m, s, r) =>
      _eaP
        .copy(G.c)
        .addScaledVector(G.ax, s * r)
        .normalize();
    if (G.st === 'nage') {
      const couve = ecosysteme.si === 0 && ecosysteme.f > 0.5 && G.n >= 2 && G.nid,
        pere = ecosysteme.si === 1;
      if (couve && !G.niv) {
        G.niv = 1;
        this.noter('grebenid', G.nid);
      }
      if (!couve) G.niv = 0;
      if (ecosysteme.si === 1 && ecosysteme.f > 0.04 && G.n >= 2 && !G.ch) {
        G.ch = 3;
        this.noter('grebepous', a.p);
      }
      if (ecosysteme.si > 1) G.ch = 0;
      for (const m of G.M) {
        m.dr += (0 - m.dr) * Math.min(1, dt * 3);
        m.wd = 0;
        if (couve && m.i && Sphere.distance(m.p, G.nid) < 0.024) {
          _eaP.copy(m.p).sub(G.nid);
          if (_eaP.lengthSq() < 1e-10) _eaP.copy(m.h);
          _ed
            .copy(m.p)
            .addScaledVector(_eaP.normalize(), dt * 0.008)
            .normalize();
          if (okPond(_ed)) m.p.copy(_ed);
        }
        if (couve && m.i === 0) {
          if (epVers(m, G.nid, 0.008, dt)) {
            m.couve = 1;
          }
          continue;
        }
        m.couve = 0;
        if (m.sous > 0) {
          m.sous -= dt;
          m.y += (-0.16 - m.y) * Math.min(1, dt * 5);
          m.p.addScaledVector(m.h, 0.012 * dt).normalize();
          if (!G.ok(m.p, 0.008)) Animal.tournerVers(m, G.c, 1);
          if (m.sous <= 0) {
            epRond(m.p);
          }
          continue;
        }
        m.y += (0 - m.y) * Math.min(1, dt * 5);
        if (nuit) continue;
        if ((m.dt -= dt) <= 0 && !(m.i === 0 && G.ch)) {
          m.dt = rnd(12, 26);
          m.sous = rnd(2, 3.5);
          epRond(m.p);
          continue;
        }
        if (!m.tg || epVers(m, m.tg, 0.0062, dt, 1.6)) {
          const o = m.i && Math.random() < 0.6 ? a.p : G.c;
          m.tg =
            Sphere.autourDe(
              o,
              m.i ? 0.02 : 0.035,
              q => okPond(q) && q.dot(G.c) > Math.cos(0.045) && !(couve && q.dot(G.nid) > Math.cos(0.026)),
              12
            ) || G.c.clone();
        }
      }
      if (Sphere.distance(a.p, b.p) < 0.012 && !(a.sous > 0) && !(b.sous > 0)) {
        _eaP.copy(b.p).sub(a.p);
        if (_eaP.lengthSq() > 1e-10) b.p.addScaledVector(_eaP.normalize(), dt * 0.004).normalize();
      }
      if (P && !nuit && !couve && G.t <= 0) {
        G.st = 'viens';
        G.t = 14;
        G.ax = Sphere.capAuHasard(G.c);
        a.sous = b.sous = 0;
      }
      return;
    }
    if (G.st === 'viens') {
      let n = 0;
      for (const m of G.M) {
        m.y += (0 - m.y) * Math.min(1, dt * 5);
        const s = m.i ? 1 : -1;
        if (epVers(m, cible(m, s, 0.0068), 0.011, dt)) n++;
      }
      if (n === 2 || G.t <= 0) {
        G.st = 'face';
        G.t = 9;
        this.noter('grebesalut', G.c);
      }
      return;
    }
    Animal.tournerVers(a, b.p, dt * 5);
    Animal.tournerVers(b, a.p, dt * 5);
    if (G.st === 'face') {
      for (const m of G.M) {
        m.dr += (0.12 - m.dr) * Math.min(1, dt * 3);
      }
      if ((G.sf = (G.sf || 0) - dt) <= 0) {
        G.sf = rnd(1.4, 2.4);
        Sons.bruit('grebe', G.c);
      }
      if (G.t <= 0) {
        G.st = 'sous';
        G.t = 3.6;
        for (const m of G.M) epRond(m.p);
        Sons.bruit('drop', G.c);
      }
      return;
    }
    if (G.st === 'sous') {
      for (const m of G.M) {
        m.y += ((G.t > 0.7 ? -0.2 : 0) - m.y) * Math.min(1, dt * 6);
        m.dr += (0 - m.dr) * Math.min(1, dt * 4);
        m.wd = 1;
        epVers(m, cible(m, m.i ? 1 : -1, 0.0044), 0.004, dt);
        Animal.tournerVers(m, G.M[1 - m.i].p, 1);
        m.moving = 0;
      }
      if (G.t <= 0) {
        G.st = 'danse';
        G.t = 8.5;
        for (const m of G.M) epRond(m.p);
        Sons.bruit('drop', G.c);
      }
      return;
    }
    if (G.st === 'danse') {
      for (const m of G.M) {
        m.y += (0 - m.y) * Math.min(1, dt * 6);
        m.dr += ((G.t > 1.2 ? 1 : 0) - m.dr) * Math.min(1, dt * 3.5);
        if (Math.random() < dt * 5 && m.dr > 0.5)
          lancerParticule(0, _eaP.copy(m.p).multiplyScalar(R + 0.02), m.p, 0.5, 0.5, 0.6, 0.03, '#e8f6ff', 3);
      }
      if (G.t < 7 && !G.vu) {
        G.vu = 1;
        this.noter('grebedanse', G.c);
      }
      if (G.t <= 1) for (const m of G.M) m.wd = Math.max(0, m.wd - dt);
      if (G.t <= 0) {
        G.vu = 0;
        G.n++;
        G.st = 'nage';
        G.t = rnd(14, 24);
        a.tg = b.tg = null;
      }
    }
  }

  dessinerGrebes(now, see) {
    const G = this.G;
    if (!G || G.parti || !see(G.c)) return;
    if (G.niv) {
      Dessin.repereEn(G.nid, G.ax, R - 0.004 + 0.004 * Math.sin(now), 1.3);
      Dessin.ajouter(gbN, _zM);
    }
    for (const m of G.M) {
      const an = Math.sin(now * 3.1),
        d = m.dr,
        haut = Math.max(0, d - 0.15) / 0.85;
      Dessin.repereEn(
        m.p,
        Dessin.tourDeFace(m.p, m.h),
        R + m.y + 0.008 * Math.sin(now * 2 + m.ph) + haut * 0.085 + (m.couve ? 0.03 : 0),
        m.sc,
        -1.05 * haut,
        haut * 0.16 * an * (m.i ? 1 : -1)
      );
      _eM.copy(_zM);
      if (m.y < -0.15) continue;
      Dessin.ajouter(gbC, _eM);
      const face = G.st === 'face',
        sec = face
          ? 1.1 * Math.sin(now * 5.2) * Math.max(0, Math.sin(now * 1.1 + m.i * 0.2))
          : haut > 0.3
            ? 0.55 * Math.sin(now * 6.3)
            : m.moving
              ? 0
              : 0.5 * Math.sin(Dessin.parPaliers(now * 0.5 + m.ph) * 2.2);
      m.ny += (sec - m.ny) * 0.35;
      Dessin.attacher(
        _eAP,
        _eM,
        0,
        0.03,
        0.062,
        haut * 1.05 + (m.moving ? 0.22 + 0.08 * Math.sin(now * 7 + m.ph) : face ? -0.02 : 0.12),
        m.ny,
        0
      );
      if (m.couve) Dessin.attacher(_eAP, _eM, 0, 0.02, 0.055, 0.55, m.ny * 0.5, 0);
      Dessin.ajouter(gbT, _eAP);
      if (m.wd > 0.05 && m.y > -0.1) {
        Dessin.attacher(_eBP, _eAP, 0, 0.11, 0.075, 0, 0, 0.25 * Math.sin(now * 5 + m.i));
        _eBP.scale(_ecP.setScalar(m.wd));
        Dessin.ajouter(gbA, _eBP);
      }
      if (m.i === 0 && G.ch && !(m.y < -0.02)) {
        const z = 0.8 + 0.5 * ecosysteme.f;
        for (let i = 0; i < G.ch; i++) {
          Dessin.attacher(
            _eBP,
            _eM,
            (i - 1) * 0.024,
            0.05 + 0.004 * Math.sin(now * 2 + i * 2),
            -0.022 - 0.02 * (i % 2),
            0,
            0.5 * Math.sin(Dessin.parPaliers(now * 0.6 + i) * 2.3),
            0
          );
          _eBP.scale(_ecP.setScalar(z));
          Dessin.ajouter(gbP, _eBP);
        }
      }
    }
  }

  lievresAuDepart() {
    const ok = q => okGraze(q) && Planete.estLibrePourPousser(q) && Planete.pente(q) < 0.5 && Planete.bruitDeForet(q) < 0.08;
    let c = null,
      bs = -9;
    for (let i = 0; i < 60; i++) {
      const q = i < 30 ? Sphere.autourDe(contemplation.vc, 0.7, ok, 20) : Sphere.chercherLieu(ok, 200);
      if (!q) continue;
      let s = 0;
      for (let j = 0; j < 12; j++) if (ok(Sphere.decaler(q, 0.03 + (0.06 * (j % 3)) / 2, (j * TAU) / 12, _eaP))) s++;
      if (s > bs) {
        bs = s;
        c = q;
      }
      if (s > 11) break;
    }
    if (!c) {
      this.L = null;
      return;
    }
    this.L = {
      c,
      st: 'calme',
      t: 8,
      n: 0,
      M: Array.from({ length: EPC.lievres }, (_, i) => {
        const p = Sphere.autourDe(c, 0.05, ok, 20) || c.clone();
        return new Lievre({
          p,
          head: Sphere.capAuHasard(p),
          i,
          st: 'broute',
          t: rnd(1, 6),
          up: 0,
          hp: 0,
          ph: rnd(0, 9),
          sc: i ? rnd(0.98, 1.06) : 1.1,
          cran: Math.random(),
          tg: null,
          moving: 0
        });
      })
    };
  }

  vivreLievres(dt) {
    const L = this.L;
    if (!L) return;
    const F = L.M[0];
    L.t -= dt;
    const peur = Sphere.plusProcheParmi(
      [
        ...betes.foxes.filter(f => f.st !== 'sleep' && !f.tan),
        ...(z2Hunting() ? betes.wolves : []),
        ...(alliances.L && alliances.L.moving ? [alliances.L] : [])
      ],
      F.p,
      0.1
    );
    const court = (m, q, v) => {
      m.moving = 1;
      if (Animal.marcherVers(m, q, v, dt, lvOk) || m.done) {
        m.done = false;
        m.moving = 0;
        return true;
      }
      return false;
    };
    for (const m of L.M) {
      m.moving = 0;
      m.t -= dt;
      m.up += ((m.st === 'boxe' ? 1 : m.st === 'guet' ? 0.55 : 0) - m.up) * Math.min(1, dt * 6);
    }
    if (peur) {
      L.st = 'calme';
      L.t = 14;
      for (const m of L.M) {
        m.st = 'file';
        const q = (m.fq = m.fq && m.t > 0 ? m.fq : z2Away2(m.p, peur.p, 0.14));
        if (m.t <= 0) m.t = 2;
        court(m, q, 0.07);
      }
      if (!(L.fu > 0)) this.noter('zigzag', F.p);
      L.fu = 25;
      return;
    }
    L.fu = Math.max(0, (L.fu || 0) - dt);
    for (const m of L.M)
      for (const o of L.M)
        if (o.i > m.i && !(L.st === 'boxe' && (o === L.B || m === L.B) && m.i === 0)) {
          const d = Sphere.distance(m.p, o.p);
          if (d < 0.026) {
            _ecP.copy(m.p).sub(o.p);
            if (_ecP.lengthSq() < 1e-10) _ecP.copy(m.head);
            _ecP.normalize().multiplyScalar(dt * 0.02);
            for (const [x, k] of [
              [m, 1],
              [o, -1]
            ]) {
              _ed.copy(x.p).addScaledVector(_ecP, k).normalize();
              if (lvOk(_ed)) x.p.copy(_ed);
            }
          }
        }
    if (L.st === 'calme') {
      for (const m of L.M) {
        if (m.st === 'file' || m.st === 'boxe') {
          m.st = 'guet';
          m.t = rnd(1, 3);
        }
        if (m.p.dot(L.c) < Math.cos(0.12)) {
          court(m, L.c, 0.03);
          m.st = 'va';
          continue;
        }
        if (m.st === 'va') {
          if (!m.tg || court(m, m.tg, 0.02) || m.t < -6) {
            m.tg = null;
            m.st = Math.random() < 0.3 ? 'guet' : 'broute';
            m.t = rnd(2, 7);
          }
          continue;
        }
        if (m.t <= 0) {
          if (Math.random() < 0.55) {
            m.st = 'va';
            m.tg = Sphere.autourDe(L.c, 0.07, q => lvOk(q) && !L.M.some(o => o !== m && o.p.dot(q) > Math.cos(0.034)), 14);
            m.t = 2;
          } else {
            m.st = Math.random() < 0.3 ? 'guet' : 'broute';
            m.t = rnd(2, 6);
          }
        }
      }
      if (epPrin() && L.t <= 0) {
        L.st = 'ronde';
        L.t = rnd(5, 8);
        L.n = 0;
        L.need = 3 + ((Math.random() * 3) | 0);
        L.sg = Math.random() < 0.5 ? 1 : -1;
        for (const m of L.M) {
          m.tg = null;
          m.st = 'file';
        }
        this.noter('ronde', L.c);
      }
      return;
    }
    if (L.st === 'ronde') {
      F.st = 'file';
      if (!F.tg || court(F, F.tg, 0.045) || (F.gt = (F.gt || 0) - dt) <= 0) {
        Sphere.repere(L.c);
        _eaP.copy(F.p).addScaledVector(L.c, -F.p.dot(L.c));
        const a = Math.atan2(_eaP.dot(_b2), _eaP.dot(_b1)) + L.sg * rnd(0.7, 1.3);
        let q = null;
        for (let i = 0; i < 6 && !q; i++) {
          const x = Sphere.decaler(L.c, rnd(0.035, 0.08), a + i * 0.5 * L.sg, new V3());
          if (lvOk(x)) q = x;
        }
        F.tg = q || L.c.clone();
        F.gt = 3;
      }
      for (const m of L.M)
        if (m !== F) {
          const o = L.M[m.i - 1];
          m.st = 'file';
          if (Sphere.distance(m.p, o.p) > 0.031) court(m, o.p, 0.043 + 0.008 * m.cran);
        }
      if (L.t <= 0) {
        const m = L.M.slice(1).sort((x, y) => Sphere.distance(x.p, F.p) - Sphere.distance(y.p, F.p))[0];
        if (Sphere.distance(m.p, F.p) < 0.05) {
          L.st = 'boxe';
          L.t = rnd(3.6, 5.2);
          L.B = m;
          L.n++;
        }
      }
      return;
    }
    if (L.st === 'boxe') {
      const m = L.B,
        d = Sphere.distance(m.p, F.p);
      for (const o of L.M)
        if (o !== m && o !== F) {
          o.st = o.t > 0 && o.st === 'broute' ? 'broute' : 'guet';
          if (Sphere.distance(o.p, F.p) < 0.048) court(o, z2Away2(o.p, F.p, 0.05), 0.03);
          else Animal.orienter(o, F.p, Math.min(1, dt * 3));
        }
      if (d > 0.0185) {
        court(m, F.p, 0.04);
        L.t += dt;
        m.st = F.st = 'guet';
      } else {
        if (d < 0.015) {
          _eaP.copy(m.p).sub(F.p);
          if (_eaP.lengthSq() < 1e-10) _eaP.copy(F.head);
          m.p.addScaledVector(_eaP.normalize(), dt * 0.01).normalize();
        }
        m.st = F.st = 'boxe';
        if (!L.vb) {
          L.vb = 1;
          this.noter('lievreboxe', F.p);
        }
        if (Math.random() < dt * 6) {
          lancerParticule(
            0,
            _ecP
              .copy(F.p)
              .lerp(m.p, 0.5)
              .normalize()
              .multiplyScalar(Planete.rayonDuSol(F.p) + 0.42),
            F.p,
            0.5,
            0.5,
            1.5,
            rnd(0.03, 0.05),
            pick(['#f6eddd', '#d8b98c', '#ffffff']),
            0.5
          );
        }
        if ((L.sb = (L.sb || 0) - dt) <= 0) {
          L.sb = rnd(0.18, 0.34);
          Sons.bruit('patte', F.p);
        }
      }
      Animal.orienter(m, F.p, Math.min(1, dt * 8));
      Animal.orienter(F, m.p, Math.min(1, dt * 8));
      if (L.t <= 0) {
        L.vb = 0;
        m.cran = Math.min(1, m.cran + 0.12);
        if (L.n >= L.need) {
          L.st = 'choix';
          L.t = 9;
          L.B = L.M.slice(1).sort((x, y) => y.cran - x.cran)[0];
          F.tg = null;
        } else {
          L.st = 'ronde';
          L.t = rnd(4, 7);
          L.sg *= -1;
          F.tg = null;
        }
      }
      return;
    }
    if (L.st === 'choix') {
      const m = L.B;
      if (L.t > 3.5) {
        F.st = m.st = 'file';
        if (!F.tg || court(F, F.tg, 0.05)) F.tg = Sphere.autourDe(L.c, 0.09, lvOk, 14) || L.c.clone();
        if (Sphere.distance(m.p, F.p) > 0.016) court(m, F.p, 0.054);
        for (const o of L.M) if (o !== m && o !== F) o.st = 'guet';
      } else {
        F.st = 'broute';
        m.st = 'broute';
        if (Sphere.distance(m.p, F.p) > 0.0145) court(m, F.p, 0.02);
        else if (!L.vc) {
          L.vc = 1;
          this.noter('lievrecouple', F.p);
        }
      }
      if (L.t <= 0) {
        L.vc = 0;
        L.st = 'calme';
        L.t = rnd(20, 34);
        for (const o of L.M) o.cran *= 0.6;
      }
    }
  }

  dessinerLievres(rdt, now, see) {
    const L = this.L;
    if (!L) return;
    for (const m of L.M) {
      if (!see(m.p)) {
        m.vp = null;
        continue;
      }
      if (!m.vp) m.vp = m.p.clone();
      else Dessin.suivreLeSol(m.vp, m.p, Math.min(1, rdt * 11));
      const vite = m.st === 'file';
      if (m.moving) m.hp = (m.hp + rdt * (vite ? 2.7 : 1.7)) % 1;
      else m.hp *= Math.max(0, 1 - rdt * 8);
      const u = m.hp,
        sa = m.moving ? Math.sin(Math.min(1, u / 0.78) * Math.PI) : 0,
        bx = m.st === 'boxe' ? 1 : 0,
        bal = bx * 0.13 * Math.sin(now * 8 + m.i * 2);
      _tilt = _roul = 0;
      const pi = m.moving ? -0.3 * Math.sin(u * TAU) * (vite ? 1 : 0.6) : m.st === 'broute' ? 0.42 + 0.04 * Math.sin(now * 9 + m.i) : 0;
      Dessin.repereEn(
        m.vp,
        Dessin.tourDeFace(m.vp, m.head),
        Planete.rayonDuSol(m.vp) + sa * (vite ? 0.13 : 0.07) + m.up * 0.075 + bx * 0.025 * Math.abs(Math.sin(now * 6 + m.i)),
        1.32 * m.sc,
        -1.12 * m.up + pi * (1 - m.up) + bal,
        bx * 0.1 * Math.sin(now * 5 + m.i * 3),
        0,
        1 + (m.moving ? 0.06 * Math.sin(u * TAU) : 0.012 * Math.sin(now * 3 + m.ph))
      );
      _eM.copy(_zM);
      Dessin.ajouter(lvC, _eM);
      for (const k of [1, -1]) {
        Dessin.attacher(
          _eAP,
          _eM,
          k * 0.06,
          0.014 + 0.134 * m.up,
          -0.1 - 0.05 * m.up,
          1.12 * m.up - bal + (m.moving ? 1.1 * Math.max(0, -Math.sin(u * TAU)) : 0),
          0,
          0
        );
        Dessin.ajouter(lvF, _eAP);
        const box = bx
          ? -1.5 + 0.95 * Math.sin(now * 17 + (k > 0 ? 0 : Math.PI) + m.i)
          : m.up > 0.2
            ? 0.55
            : m.moving
              ? 1.15 * Math.sin(u * TAU + 0.6)
              : m.st === 'broute'
                ? -0.4
                : 0;
        Dessin.attacher(_eAP, _eM, k * 0.036, 0.135, 0.095, box, 0, k * 0.06);
        Dessin.ajouter(lvP, _eAP);
      }
    }
  }

  vivreArene(dt) {
    let T = this.T;
    if (!T) {
      if (!epPrin() || ecosysteme.f > 0.8 || this.ta === ecosysteme.year || (this.tt = (this.tt || 0) - dt) > 0) return;
      this.tt = 3;
      const ok = q => {
        const h = Planete.altitude(q),
          e = epEl(q);
        return (
          h > 0.05 &&
          h < 0.2 &&
          e > -0.2 &&
          e < 0.3 &&
          pmLeve(q) &&
          Planete.pente(q) < 0.55 &&
          !Planete.estPolaire(q) &&
          !Planete.estDesert(q) &&
          !Planete.estMouille(q, 0.03) &&
          !vgBusy(q)
        );
      };
      let c = null,
        bs = -9;
      for (let i = 0; i < 70; i++) {
        const q = i < 40 ? Sphere.autourDe(contemplation.vc, 0.8, ok, 8) : Sphere.chercherLieu(ok, 60);
        if (!q) continue;
        let s = Planete.altitude(q) * 6;
        for (let j = 0; j < 10; j++) {
          const x = Sphere.decaler(q, 0.05 + 0.04 * (j % 2), (j * TAU) / 10, _eaP);
          if (Planete.altitude(x) > 0.02 && !Planete.estDesert(x) && !vgBusy(x) && Planete.pente(x) < 0.7 && !Planete.estMouille(x, 0.01))
            s += 0.2;
        }
        for (const t of arbres) if (!t.dead && t.p.dot(q) > Math.cos(0.095)) s -= 0.25;
        for (const t of rochers) if (!t.dead && t.p.dot(q) > Math.cos(0.1)) s -= 0.5;
        if ([...(savaneEtLagune.G ? savaneEtLagune.G.M : []), ...contemplation.walkers].some(b => b.p.dot(q) > Math.cos(0.19))) s -= 1.2;
        if (this.L && this.L.c.dot(q) > Math.cos(0.16)) s -= 2;
        if (s > bs) {
          bs = s;
          c = q;
        }
      }
      if (!c || bs < 1.4) return;
      this.ta = ecosysteme.year;
      T = this.T = {
        c,
        t: 0,
        ch: 0,
        M: Array.from({ length: EPC.coqs }, (_, i) => ({
          i,
          s: i ? Sphere.decaler(c, 0.058, (i * TAU) / (EPC.coqs - 1), new V3()) : c.clone(),
          a: 'roue',
          t: rnd(1, 4),
          k: 0,
          w: 0.5 + i * 1.1,
          q: 0,
          y: 0,
          ph: rnd(0, 9),
          sg: i % 2 ? 1 : -1
        })),
        F: Array.from({ length: EPC.poules }, (_, i) => ({ i, k: 0, w: 6 + i * 7, y: 0, n: 0, t: 0, ph: rnd(0, 9), st: 'entre' }))
      };
      for (const m of T.M) {
        m.p = m.s.clone();
        m.h = Sphere.capAuHasard(m.p);
      }
      T.F.forEach((f, i) => {
        f.p = Sphere.decaler(c, 0.1, i * 2.3 + 1, new V3());
        f.h = Sphere.capAuHasard(f.p);
      });
      this.noter('arene', c);
      return;
    }
    T.t += dt;
    const fin = T.t > 55 && (epEl(T.c) > 0.72 || epEl(T.c) < -0.3 || ecosysteme.si !== 0 || T.t > 150);
    let reste = 0;
    for (const m of [...T.M, ...T.F]) {
      if (m.w > 0) {
        m.w -= dt;
        reste++;
        continue;
      }
      const k0 = m.k;
      m.k = clamp(m.k + ((fin ? -1 : 1) * dt) / 2.6, 0, 1);
      if (k0 < 1 && m.k >= 1) Sons.bruit('flap', m.p);
      if (m.k > 0) reste++;
    }
    if (fin && !reste) {
      this.T = null;
      return;
    }
    const v = T.F.find(f => f.k >= 1 && f.st !== 'entre');
    for (const m of T.M) {
      m.moving = 0;
      if (m.k < 1) continue;
      m.t -= dt;
      m.q += ((m.a === 'saut' ? 0.5 : 1) - m.q) * Math.min(1, dt * 3);
      m.y = 0;
      const o = T.M.filter(o => o !== m && o.k >= 1).sort((x, y) => Sphere.distance(x.p, m.p) - Sphere.distance(y.p, m.p))[0];
      if (m.a === 'roue') {
        _ebP.crossVectors(m.p, m.h);
        Animal.prendreLeCap(m, _ecP.copy(m.h).addScaledVector(_ebP, m.sg * 0.8), dt * 1.2);
        m.p.addScaledVector(m.h, dt * (Sphere.distance(m.p, m.s) > 0.012 ? 0.011 : 0.0035)).normalize();
        m.moving = 1;
        if (Sphere.distance(m.p, m.s) > 0.009) Animal.tournerVers(m, m.s, dt * 5);
        if (v && Sphere.distance(m.p, m.s) < 0.012) Animal.tournerVers(m, v.p, dt * 2);
        if (Math.random() < dt * 0.35) Sons.bruit('roucou', m.p);
        if (m.t <= 0) {
          const r = Math.random();
          m.t = r < 0.4 ? 1.1 : r < 0.75 && o ? 4 : rnd(3, 6);
          m.a = r < 0.4 ? 'saut' : r < 0.75 && o ? 'defi' : 'roue';
          m.sg *= -1;
          if (m.a === 'saut') {
            Sons.bruit('tchouich', m.p);
            this.noter('tetrasaut', m.p);
          }
          if (m.a === 'defi') {
            m.o = o;
            if (o.a === 'roue') {
              o.a = 'defi';
              o.o = m;
              o.t = 4;
            }
            this.noter('defi', m.p);
          }
        }
      } else if (m.a === 'saut') {
        m.y = Math.sin(Math.PI * clamp(1 - m.t / 1.1, 0, 1)) * 0.32;
        if (m.t <= 0) {
          m.a = 'roue';
          m.t = rnd(2, 5);
        }
      } else if (m.a === 'defi') {
        const x = m.o;
        if (!x || m.t <= 0) {
          m.a = 'roue';
          m.t = rnd(3, 6);
          continue;
        }
        Animal.tournerVers(m, x.p, dt * 5);
        const d = Sphere.distance(m.p, x.p);
        m.p
          .addScaledVector(m.h, (d > 0.03 && Sphere.distance(m.p, m.s) < 0.022 ? 0.012 : 0.004 * Math.sin(T.t * 5 + m.i)) * dt)
          .normalize();
        m.moving = 1;
      }
    }
    for (const f of T.F) {
      f.moving = 0;
      if (f.k < 1) continue;
      f.t -= dt;
      if (f.st === 'entre') {
        f.st = 'va';
        f.v = T.M[1 + ((f.i * 2) % (EPC.coqs - 1))];
      }
      if (f.st === 'va') {
        const q = _ebP.copy(f.v.p);
        if (Sphere.distance(f.p, q) < 0.027 || epVers(f, q, 0.0085, dt)) {
          f.st = 'juge';
          f.t = rnd(3, 5);
          f.n++;
        }
      } else if (f.st === 'juge') {
        Animal.tournerVers(f, f.v.p, dt * 3);
        if (f.t <= 0) {
          if (f.v.i === 0) {
            f.st = 'choisi';
            if (!T.ch) {
              T.ch = 1;
              this.noter('choixpoule', f.p);
            }
          } else {
            f.st = 'va';
            f.v = f.n >= 1 + f.i ? T.M[0] : T.M[1 + (f.v.i % (EPC.coqs - 1))];
          }
        }
      } else Animal.tournerVers(f, f.v.p, dt);
    }
  }

  dessinerAreneF(rdt, now, see) {
    const T = this.T;
    if (!T || !see(T.c)) return;
    const pose = (m, mesh, z, tg) => {
      if (!(m.k > 0)) return;
      const u = 1 - m.k,
        vole = u > 0.01 || (m.a === 'saut' && m.y > 0.02);
      _eaP.copy(m.p).sub(T.c).addScaledVector(m.p, -m.p.dot(_eaP));
      if (_eaP.lengthSq() < 1e-8) _eaP.copy(m.h);
      _ecP
        .copy(m.p)
        .addScaledVector(_eaP.normalize(), u * 0.16)
        .normalize();
      Dessin.repereEn(
        _ecP,
        Dessin.tourDeFace(_ecP, u > 0.01 ? _eaP.multiplyScalar(-1) : m.h),
        Planete.rayonDuSol(_ecP) + u * (2 - u) * 1.1 + m.y + (m.moving ? 0.008 * Math.abs(Math.sin(now * 8 + m.ph)) : 0),
        z * Math.min(1, m.k * 5),
        u > 0.01 ? -0.1 : tg,
        0
      );
      _eM.copy(_zM);
      Dessin.ajouter(mesh, _eM);
      m.fv = (m.fv || 0) + ((vole ? 1 : 0) - (m.fv || 0)) * Math.min(1, rdt * 12);
      const a = m.fv * (0.25 + 0.95 * Math.sin(now * 29 + m.ph)) - (1 - m.fv) * 1.32;
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_eAP, _eM, k * 0.07, 0.155, 0, 0, 0, k * a);
        if (m.fv < 0.3) _eAP.scale(_ed.set(0.62, 1, 1));
        Dessin.ajouter((mesh === tlF ? tlB : tlA)[j], _eAP);
      }
    };
    for (const m of T.M) {
      const bas = m.a === 'defi' ? 0.28 : m.a === 'roue' ? 0.2 + 0.05 * Math.sin(now * 3 + m.ph) : -0.15;
      const n = tlC.count;
      pose(m, tlC, 0.74 * (m.i ? 1 : 1.07), bas);
      if (tlC.count > n) {
        Dessin.attacher(_eAP, _eM, 0, 0.13, -0.115, m.k < 1 ? -1.4 : -0.15 + (1 - m.q) * -0.9, 0, 0.05 * Math.sin(now * 11 + m.ph) * m.q);
        _eAP.scale(_ed.set(0.35 + 0.65 * m.q, 1, 1));
        Dessin.ajouter(tlQ, _eAP);
      }
    }
    for (const f of T.F) pose(f, tlF, 0.7, f.moving ? 0.05 : -0.05 + 0.06 * Math.sin(now * 2 + f.ph));
  }

  chanter(f, dt) {
    f.cri = Math.max(0, (f.cri || 0) - dt);
    if (f.hop >= 0 || !epSoir(f.home) || Planete.altitude(f.p) < -0.03) {
      f.chT = 0;
      return false;
    }
    const T = (f.tais = Math.max(0, (f.tais || 0) - dt)),
      G = betes.frogs.filter(o => o.home === f.home);
    if (f.om === undefined) {
      f.om = TAU / rnd(1.75, 2);
      f.th = rnd(0, TAU);
      f.fq = rnd(0.85, 1.2);
    }
    if (
      !T &&
      Sphere.plusProcheParmi(
        [...betes.foxes.filter(x => x.moving), ...betes.herons, ...(alliances.B && alliances.B.st !== 'in' ? [alliances.B] : [])],
        f.p,
        0.035
      )
    ) {
      for (const o of G) o.tais = rnd(4, 9);
      if (!(this.sl > 0)) {
        this.sl = 12;
        this.noter('silence', f.p);
      }
    }
    if (f.tais > 0) {
      f.chT = 0;
      return true;
    }
    f.chT = (f.chT || 0) + dt;
    let s = 0,
      n = 0;
    for (const o of G)
      if (o !== f && o.chT > 0) {
        s += Math.sin(f.th - o.th) + 0.55 * Math.sin(2 * (f.th - o.th));
        n++;
      }
    f.th += dt * (f.om + EPC.K * (n ? (s / n) * Math.min(n, 2) : 0));
    if (f.th >= TAU) {
      f.th -= TAU;
      f.cri = 0.62;
      Sons.bruit(f.fq > 1.02 ? 'coasseh' : 'coasseb', f.p);
      if (Planete.altitude(f.p) < 0) lancerParticule(2, _ecP.copy(f.p).multiplyScalar(R + 0.01), f.p, 0, 0, 0.9, 0.09, '#fff');
      if (n && f.chT > 9 && !(this.cc > 0)) {
        this.cc = 40;
        this.noter('concert', f.p);
      }
    } else if (f.th < 0) f.th += TAU;
    if (f.chT > 60 && Math.random() < dt * 0.02) return false;
    return true;
  }

  pisauresAuDepart() {
    this.P = [];
    for (let i = 0; i < EPC.feuilles; i++) {
      const q =
        Sphere.autourDe(contemplation.vc, i ? 0.5 : 0.16, q => pmBas(q) && Planete.estLibrePourPousser(q), 60) ||
        Sphere.chercherLieu(q => pmBas(q) && Planete.estLibrePourPousser(q), 600);
      if (q)
        this.P.push(
          new Pisaure({
            p: q,
            h: Sphere.capAuHasard(q),
            st: 'attend',
            t: 4 + i * 9,
            m: { x: -0.05, y: -0.05, a: 0, r: 0, u: 0 },
            f: { x: 0.035, y: 0.04, a: -2, u: 0 },
            g: { k: 0, v: 0, x: 0, y: 0 },
            n: 0,
            ph: rnd(0, 9)
          })
        );
    }
  }

  vivrePisaures(dt) {
    const pr = epPrin() || (ecosysteme.si === 1 && ecosysteme.f < 0.35);
    for (const P of this.P) {
      P.k = clamp((P.k ?? 0) + ((ecosysteme.si < 3 && pr ? 1 : -1) * dt) / 5, 0, 1);
      if (P.k < 0.9 || P.p.dot(contemplation.vc) < 0.6 || (P.st === 'attend' && (Horloge.faitNuit(P.p) || Planete.pleut(P.p)))) continue;
      P.t -= dt;
      const m = P.m,
        f = P.f,
        g = P.g,
        va = (o, x, y, v) => {
          const dx = x - o.x,
            dy = y - o.y,
            d = Math.hypot(dx, dy);
          if (d < 0.002) return true;
          let da = Math.atan2(dx, dy) - o.a;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          o.a += da * Math.min(1, dt * 6);
          const s = Math.min(d, v * dt);
          o.x += (dx / d) * s;
          o.y += (dy / d) * s;
          o.mv = 1;
          return false;
        },
        vers = (o, q) => {
          let da = Math.atan2(q.x - o.x, q.y - o.y) - o.a;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          o.a += da * Math.min(1, dt * 5);
          return Math.hypot(q.x - o.x, q.y - o.y);
        };
      m.mv = f.mv = 0;
      m.r += ((P.st === 'mort' ? 1 : 0) - m.r) * Math.min(1, dt * 7);
      m.u += ((P.st === 'tend' ? 1 : 0) - m.u) * Math.min(1, dt * 4);
      const tient = () => {
        g.x = m.x + Math.sin(m.a) * 0.017;
        g.y = m.y + Math.cos(m.a) * 0.017;
      };
      if (P.st === 'attend') {
        va(f, f.tx ?? 0.03, f.ty ?? 0.04, 0.008);
        if (P.t <= 0) {
          P.st = 'cherche';
          m.x = -0.052;
          m.y = -0.06;
          P.faux = Math.random() < 0.28;
          P.mort = !P.faux && Math.random() < 0.35;
          g.k = 0;
          g.v = P.faux ? 0 : 1;
          g.x = -0.012;
          g.y = -0.05;
          P.t = 9;
        }
      } else if (P.st === 'cherche') {
        if (va(m, g.x - 0.012, g.y, 0.02) || P.t <= 0) {
          P.st = 'emballe';
          P.t = 6.5;
        }
      } else if (P.st === 'emballe') {
        const a = P.t * 2.6;
        m.x = g.x + Math.cos(a) * 0.014;
        m.y = g.y + Math.sin(a) * 0.014;
        m.mv = 1;
        vers(m, g);
        g.k = Math.min(1, g.k + dt / 5.5);
        if (g.k > 0.5) g.v = 0;
        if (P.t <= 0) {
          P.st = 'va';
          P.t = 12;
          if (Math.random() < 0.5) this.noter('emballe', P.p);
        }
      } else if (P.st === 'va') {
        vers(f, m);
        const d = Math.hypot(f.x - m.x, f.y - m.y);
        if (d > 0.056) va(m, f.x, f.y, 0.014);
        else {
          P.st = 'tend';
          P.t = rnd(3.5, 5);
        }
        tient();
      } else if (P.st === 'tend') {
        vers(m, f);
        const d = vers(f, m);
        tient();
        if (d > 0.05) va(f, m.x, m.y, 0.005);
        if (P.t <= 0) {
          P.st = P.faux ? 'vide' : P.mort ? 'mort' : 'mange';
          P.t = P.faux ? 3.2 : P.mort ? 6 : 11;
          this.noter(P.faux ? 'cadeauvide' : P.mort ? 'faitlemort' : 'cadeau', P.p);
        }
      } else if (P.st === 'mange') {
        g.x += (f.x + Math.sin(f.a) * 0.016 - g.x) * Math.min(1, dt * 4);
        g.y += (f.y + Math.cos(f.a) * 0.016 - g.y) * Math.min(1, dt * 4);
        if (P.t < 5) g.k = Math.max(0.25, g.k - dt * 0.12);
        const d = vers(m, f);
        if (d > 0.042) va(m, f.x, f.y, 0.006);
        if (P.t <= 0) P.st = 'part';
      } else if (P.st === 'vide') {
        if (P.t > 1.8) {
          g.x += (f.x + Math.sin(f.a) * 0.016 - g.x) * Math.min(1, dt * 5);
          g.y += (f.y + Math.cos(f.a) * 0.016 - g.y) * Math.min(1, dt * 5);
          g.k = Math.max(0.4, g.k - dt * 0.5);
        } else {
          g.k = Math.max(0, g.k - dt);
          va(f, m.x, m.y, 0.03);
          va(m, -0.062, -0.08, 0.055);
        }
        if (P.t <= 0) P.st = 'part';
      } else if (P.st === 'mort') {
        f.tx = undefined;
        if (P.t > 1.4) {
          va(f, 0.05, 0.07, 0.006);
          g.x = f.x + Math.sin(f.a + 3.14) * 0.02;
          g.y = f.y + Math.cos(f.a + 3.14) * 0.02;
          const dx = g.x - m.x,
            dy = g.y - m.y,
            d = Math.hypot(dx, dy);
          if (d > 0.012) {
            m.x += (dx / d) * (d - 0.012);
            m.y += (dy / d) * (d - 0.012);
          }
        }
        if (P.t <= 0) {
          P.st = 'mange';
          P.t = 8;
          this.noter('ressuscite', P.p);
        }
      } else if (P.st === 'part') {
        g.k = Math.max(0, g.k - dt * 0.5);
        if (va(m, -0.06, -0.075, 0.018)) {
          P.st = 'attend';
          P.t = rnd(10, 18);
          P.n++;
          f.tx = rnd(0.0, 0.045);
          f.ty = rnd(0.0, 0.06);
          g.k = 0;
        }
      }
    }
  }

  dessinerPisaures(now, see) {
    for (const P of this.P) {
      if (!(P.k > 0.02) || !see(P.p)) continue;
      const v = 0.035 * leVent * Math.sin(now * 1.4 + P.ph);
      Dessin.repereEn(P.p, P.h, Planete.rayonDuSol(P.p) + 0.092 * P.k, 1.5 * P.k, v - 0.12, v);
      _eM.copy(_zM);
      Dessin.ajouter(psL, _eM);
      if (P.k < 0.9) continue;
      const pose = (mesh, o, y, r, u, z) => {
        Dessin.attacher(
          _eAP,
          _eM,
          o.x,
          0.0065 + y + (o.mv ? 0.0008 * Math.sin(now * 31) : 0),
          o.y,
          -0.5 * (u || 0),
          o.a || 0,
          (r || 0) * Math.PI
        );
        _eAP.scale(_ed.setScalar(z));
        Dessin.ajouter(mesh, _eAP);
      };
      const cache = P.st === 'attend';
      pose(psF, P.f, 0, 0, 0, 1.18);
      if (!cache) pose(psM, P.m, P.m.r * 0.009, P.m.r, P.m.u, 1);
      if (P.g.v > 0 && P.g.k < 0.6) pose(psV, P.g, 0, 0, 0, 1);
      if (P.g.k > 0.05 && !cache) pose(psC, P.g, 0.003 + 0.006 * P.m.u, 0, 0, P.g.k);
    }
  }

  toucher(p) {
    if (!this.on) return;
    let n = 0;
    for (const f of betes.frogs)
      if (f.chT > 0 && f.p.dot(p) > Math.cos(0.07)) {
        f.tais = rnd(3, 7);
        n++;
      }
    if (n) this.noter('silence', p);
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const G = this.G;
    if (G && !G.parti)
      L.push({ k: 'grebe', p: G.c, d: 12.9, w: G.st === 'danse' || G.st === 'face' ? 30 : G.st !== 'nage' ? 20 : epPrin() ? 7 : 2 });
    if (this.L) L.push({ k: 'lievre', p: this.L.M[0].p, d: 13.3, w: this.L.st !== 'calme' ? 26 : 2.5 });
    if (this.T) L.push({ k: 'tetras', p: this.T.c, d: 13, w: 26 });
    for (const h of epGren()) L.push({ k: 'frog', p: h, d: 12.8, w: 14 });
  }

  compterVies(a) {
    if (!this.on) return;
    for (const P of this.P) if (P.k > 0.9 && !Horloge.faitNuit(P.p)) a('pisaure', P.p, P.st === 'attend' ? 1 : 14, P);
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const G = this.G;
    if (G && !G.parti)
      for (const m of G.M)
        L.push({
          k: 'grebe',
          p: m.p,
          o: m,
          t:
            G.st === 'nage' && m.couve
              ? 'Le grèbe couve sur son nid flottant'
              : G.st === 'nage' && m.i === 0 && G.ch
                ? 'Les petits grèbes voyagent sur le dos'
                : G.st === 'nage' && m.sous > 0
                  ? 'Il a plongé. Il ressortira ailleurs'
                  : epTG[G.st]
        });
    if (this.L) for (const m of this.L.M) L.push({ k: 'lievre', p: m.p, o: m, t: epTL(this.L) });
    if (this.T) {
      for (const m of this.T.M)
        if (m.k >= 1)
          L.push({
            k: 'tetras',
            p: m.p,
            o: m,
            t: m.i
              ? m.a === 'defi'
                ? 'Deux coqs se défient, sans se toucher'
                : 'Un tétras-lyre parade sur sa petite place'
              : 'Celui du milieu a la meilleure place'
          });
      for (const f of this.T.F)
        if (f.k >= 1)
          L.push({
            k: 'tetras',
            p: f.p,
            o: f,
            t: f.st === 'choisi' ? 'Elle a choisi' : 'Une poule tétras passe devant chacun, sans se presser'
          });
    }
    for (const P of this.P) if (P.k > 0.9) L.push({ k: 'pisaure', p: P.p, o: P, t: epTP[P.st] });
  }
}
const grandPrintemps = new GrandPrintemps();
const EPC = { K: 1.5, lievres: 4, coqs: 5, poules: 3, feuilles: 2 };
const _eaP = new V3(),
  _ebP = new V3(),
  _ecP = new V3(),
  _ed = new V3(),
  _eAP = new THREE.Matrix4(),
  _eBP = new THREE.Matrix4(),
  _eM = new THREE.Matrix4();

const epPrin = () => ecosysteme.si === 0 && ecosysteme.f > 0.06,
  epEl = p => p.dot(directionDuSoleil);

function epVers(m, q, v, dt, tour = 3) {
  const d = Sphere.distance(m.p, q);
  m.moving = 0;
  if (d < 0.0012) return true;
  Animal.tournerVers(m, q, dt * tour);
  _ed.copy(q).sub(m.p).normalize();
  v = gestesDuQuotidien.avancer(m, _ed, d, v, dt);
  m.p.addScaledVector(_ed, Math.min(d, v * dt)).normalize();
  m.moving = 1;
  return d < 0.003;
}

/* ---------- les grèbes huppés : se saluer, plonger, revenir une herbe au bec, danser debout ---------- */
const GRB = '#6b4a36',
  GRW = '#f7f4ee',
  gbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.062, 10, 8), GRB, Forme.placeSimple(0, 0.022, -0.01, 0.82, 0.6, 1.5)],
      [Forme.sphere(0.05, 9, 7), GRW, Forme.placeSimple(0, 0.016, 0.04, 0.84, 0.74, 1.2)],
      [Forme.sphere(0.03, 7, 5), '#d9b9a0', Forme.placeSimple(0.026, 0.014, -0.02, 0.7, 0.6, 1.8)],
      [Forme.sphere(0.03, 7, 5), '#d9b9a0', Forme.placeSimple(-0.026, 0.014, -0.02, 0.7, 0.6, 1.8)],
      [Forme.sphere(0.02, 6, 5), GRW, Forme.placeSimple(0, 0.034, -0.092, 0.9, 0.9, 0.8)],
      [Forme.boite(0.026, 0.006, 0.03), '#5a6a4a', Forme.placeSimple(0.018, -0.012, -0.1)],
      [Forme.boite(0.026, 0.006, 0.03), '#5a6a4a', Forme.placeSimple(-0.018, -0.012, -0.1)]
    ]),
    2,
    0.008
  );
const gbT = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0115, 0.018, 0.115, 7), GRW, Forme.placeSimple(0, 0.05, 0.002)],
    [Forme.cylindre(0.008, 0.012, 0.1, 6), '#4a3a34', Forme.placeSimple(0, 0.054, -0.007)],
    [Forme.sphere(0.02, 9, 7), GRW, Forme.placeSimple(0, 0.116, 0.008, 0.9, 0.95, 1.15)],
    [Forme.sphere(0.0165, 8, 6), '#1e1a1e', Forme.placeSimple(0, 0.127, 0.002, 0.95, 0.72, 1.25)],
    [Forme.cone(0.0095, 0.034, 5), '#1e1a1e', Forme.placeSimple(0.013, 0.143, -0.01, 1, 1, 0.7, -0.45)],
    [Forme.cone(0.0095, 0.034, 5), '#1e1a1e', Forme.placeSimple(-0.013, 0.143, -0.01, 1, 1, 0.7, -0.45)],
    [Forme.cylindre(0.031, 0.024, 0.017, 10), '#c4622a', Forme.placeSimple(0, 0.101, -0.003, 1, 1, 0.72)],
    [Forme.cylindre(0.0325, 0.031, 0.007, 10), '#2a1c18', Forme.placeSimple(0, 0.092, -0.004, 1, 1, 0.72)],
    [Forme.cone(0.0065, 0.046, 5), '#e88a94', Forme.placeSimple(0, 0.115, 0.049, 1, 1, 0.8, Math.PI / 2)],
    [Forme.sphere(0.0046, 5, 4), '#d8262a', Forme.placeSimple(0.0155, 0.12, 0.017)],
    [Forme.sphere(0.0046, 5, 4), '#d8262a', Forme.placeSimple(-0.0155, 0.12, 0.017)]
  ]),
  2,
  0.006
);
const gbA = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 6 }, (_, i) => [
      Forme.boite(0.0065, 0.05 + 0.012 * (i % 3), 0.004),
      i % 2 ? '#4f8a3c' : '#6fae4a',
      new THREE.Matrix4().makeRotationZ((i - 2.5) * 0.42).multiply(new THREE.Matrix4().makeTranslation(0, -0.022, 0.002 * i))
    ])
  ),
  2,
  0.004
);
const gbP = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 8, 6), '#8f8478', Forme.placeSimple(0, 0.012, 0, 0.9, 0.8, 1.2)],
    [Forme.sphere(0.012, 8, 6), '#f0e8dc', Forme.placeSimple(0, 0.03, 0.013)],
    [Forme.boite(0.0028, 0.003, 0.022), '#4a3f38', Forme.placeSimple(0.005, 0.041, 0.011)],
    [Forme.boite(0.0028, 0.003, 0.022), '#4a3f38', Forme.placeSimple(-0.005, 0.041, 0.011)],
    [Forme.cone(0.003, 0.012, 4), '#f0b0a8', Forme.placeSimple(0, 0.028, 0.03, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0026, 4, 3), '#111111', Forme.placeSimple(0.0085, 0.033, 0.021)],
    [Forme.sphere(0.0026, 4, 3), '#111111', Forme.placeSimple(-0.0085, 0.033, 0.021)]
  ]),
  3,
  0.004
);
const gbN = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.095, 0.115, 0.022, 11), '#7a6a3e', Forme.placeSimple(0, 0.004, 0)],
    ...Array.from({ length: 16 }, (_, i) => [
      Forme.boite(0.09, 0.009, 0.012),
      ['#8f9a4a', '#6b5a34', '#a08c50', '#55703a'][i % 4],
      MR(Math.cos(i * 1.7) * 0.062, 0.015 + (i % 3) * 0.004, Math.sin(i * 1.7) * 0.062, 1, 1, 1, 0, i * 1.13)
    ]),
    [Forme.sphere(0.019, 7, 6), '#eef2ea', Forme.placeSimple(0.022, 0.022, 0, 0.85, 0.8, 1.15)],
    [Forme.sphere(0.019, 7, 6), '#e4e6d6', Forme.placeSimple(-0.018, 0.022, 0.012, 0.85, 0.8, 1.15)],
    [Forme.sphere(0.019, 7, 6), '#eef2ea', Forme.placeSimple(-0.004, 0.022, -0.022, 0.85, 0.8, 1.15)]
  ]),
  1,
  0.008
);

const epRond = p => {
  for (let i = 0; i < 2; i++) lancerParticule(2, _ecP.copy(p).multiplyScalar(R + 0.012), p, 0, 0, 1 + i * 0.5, 0.1, '#fff');
};

/* ---------- les lièvres : elle court, elle se retourne, elle boxe ---------- */
const LVA = '#b98a56',
  LVB = '#8f6338',
  LVC = '#f6eddd',
  lvC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.088, 11, 8), LVA, Forme.placeSimple(0, 0.155, -0.03, 0.86, 0.92, 1.5)],
      [Forme.sphere(0.066, 9, 7), LVA, Forme.placeSimple(0, 0.165, 0.07, 0.82, 0.95, 1.1)],
      [Forme.sphere(0.06, 8, 6), LVC, Forme.placeSimple(0, 0.115, 0.0, 0.8, 0.6, 1.7)],
      [Forme.sphere(0.05, 10, 8), LVA, Forme.placeSimple(0, 0.247, 0.145, 0.84, 0.92, 1.2)],
      [Forme.sphere(0.026, 7, 6), LVC, Forme.placeSimple(0, 0.228, 0.19, 1, 0.8, 0.8)],
      [Forme.sphere(0.0085, 5, 4), '#3a2620', Forme.placeSimple(0, 0.238, 0.212)],
      [Forme.sphere(0.0115, 6, 5), '#2a1a10', Forme.placeSimple(0.036, 0.258, 0.168)],
      [Forme.sphere(0.0115, 6, 5), '#2a1a10', Forme.placeSimple(-0.036, 0.258, 0.168)],
      [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(0.042, 0.263, 0.174)],
      [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(-0.042, 0.263, 0.174)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.02, 7, 6), LVA, MR(k * 0.024, 0.35, 0.115, 0.85, 3.9, 0.5, -0.2, 0)],
        [Forme.sphere(0.012, 6, 5), '#eab9a4', MR(k * 0.025, 0.35, 0.123, 0.85, 5, 0.4, -0.2, 0)],
        [Forme.sphere(0.0165, 6, 5), '#22201f', MR(k * 0.024, 0.42, 0.1, 0.8, 1.4, 0.55, -0.2, 0)],
        [Forme.sphere(0.052, 8, 6), LVB, Forme.placeSimple(k * 0.058, 0.12, -0.09, 0.6, 1.15, 1.2)]
      ]),
      [Forme.sphere(0.03, 7, 5), LVC, Forme.placeSimple(0, 0.2, -0.17, 0.8, 0.9, 1)],
      [Forme.sphere(0.02, 6, 5), '#22201f', Forme.placeSimple(0, 0.217, -0.172, 0.8, 0.9, 0.9)]
    ]),
    6,
    0.013
  );
const lvP = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.015, 0.012, 0.13, 6), LVA, Forme.placeSimple(0, -0.06, 0)],
    [Forme.sphere(0.018, 6, 5), LVC, Forme.placeSimple(0, -0.125, 0.008, 1, 0.8, 1.3)]
  ]),
  12,
  0.008
);
const lvF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.boite(0.03, 0.024, 0.125), LVB, Forme.placeSimple(0, 0, 0.045)],
    [Forme.sphere(0.017, 6, 5), LVC, Forme.placeSimple(0, 0, 0.105, 1, 0.75, 1)]
  ]),
  8,
  0.008
);

const lvOk = q =>
  Planete.altitude(q) > 0.012 && !Planete.estPolaire(q) && !(relief.on && Planete.estTropRaide(q)) && !Planete.estMouille(q, 0.004);

const z2Away2 = (p, q, a) => {
  _ecP
    .copy(p)
    .sub(q)
    .addScaledVector(p, -p.dot(_ecP.copy(p).sub(q)));
  if (_ecP.lengthSq() < 1e-10) _ecP.copy(Sphere.capAuHasard(p));
  return p.clone().multiplyScalar(Math.cos(a)).addScaledVector(_ecP.normalize(), Math.sin(a)).normalize();
};

/* ---------- les tétras-lyres : l'arène. Le meilleur emplacement est au milieu, et tout le monde le sait ---------- */
const TLN = '#1f2740',
  tlC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 11, 8), TLN, Forme.placeSimple(0, 0.125, 0, 0.9, 0.85, 1.3)],
      [Forme.sphere(0.062, 9, 7), '#26345c', Forme.placeSimple(0, 0.165, 0.1, 0.9, 1.1, 0.9)],
      [Forme.sphere(0.041, 9, 7), '#26345c', Forme.placeSimple(0, 0.235, 0.135, 0.9, 1, 1.1)],
      [Forme.sphere(0.017, 7, 5), '#e2312c', Forme.placeSimple(0.026, 0.266, 0.142, 0.7, 0.9, 1.3)],
      [Forme.sphere(0.017, 7, 5), '#e2312c', Forme.placeSimple(-0.026, 0.266, 0.142, 0.7, 0.9, 1.3)],
      [Forme.cone(0.012, 0.034, 5), '#2a2420', Forme.placeSimple(0, 0.23, 0.188, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(0.033, 0.246, 0.158)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.placeSimple(-0.033, 0.246, 0.158)],
      [Forme.sphere(0.0042, 4, 3), '#111111', Forme.placeSimple(0.037, 0.247, 0.162)],
      [Forme.sphere(0.0042, 4, 3), '#111111', Forme.placeSimple(-0.037, 0.247, 0.162)],
      [Forme.cylindre(0.009, 0.009, 0.06, 5), '#8a7a68', Forme.placeSimple(0.034, 0.03, 0.01)],
      [Forme.cylindre(0.009, 0.009, 0.06, 5), '#8a7a68', Forme.placeSimple(-0.034, 0.03, 0.01)]
    ]),
    5,
    0.011
  );
const tlQ = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.062, 9, 7), '#ffffff', Forme.placeSimple(0, 0.02, -0.025, 1, 1.05, 0.6)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2, 3].map(i => [
        Forme.boite(0.026, 0.13 + 0.012 * i, 0.008),
        i > 2 ? '#141a2c' : TLN,
        new THREE.Matrix4()
          .makeRotationZ(-k * (0.16 + i * 0.3))
          .multiply(new THREE.Matrix4().makeTranslation(0, 0.1 + 0.006 * i, -0.05 + 0.004 * i))
      ])
    ),
    ...[1, -1].flatMap(k =>
      [0, 1, 2].map(i => [
        Forme.boite(0.024, 0.05, 0.008),
        '#141a2c',
        new THREE.Matrix4()
          .makeRotationZ(-k * 1.06)
          .multiply(new THREE.Matrix4().makeTranslation(0, 0.17, -0.038))
          .multiply(new THREE.Matrix4().makeRotationZ(-k * (0.4 + i * 0.5)))
          .multiply(new THREE.Matrix4().makeTranslation(-k * 0.008 * i, 0.03 + 0.022 * i, 0))
      ])
    )
  ]),
  5,
  0.009
);
const tlF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.085, 10, 8), '#a5764a', Forme.placeSimple(0, 0.11, 0, 0.88, 0.85, 1.35)],
    [Forme.sphere(0.05, 8, 6), '#c79a68', Forme.placeSimple(0, 0.13, 0.075, 0.9, 1, 0.9)],
    [Forme.sphere(0.034, 8, 6), '#b08050', Forme.placeSimple(0, 0.19, 0.11, 0.9, 1, 1.1)],
    ...Array.from({ length: 9 }, (_, i) => [
      Forme.boite(0.03, 0.008, 0.014),
      '#5e3f28',
      MR(Math.sin(i * 2.4) * 0.055, 0.165 - 0.004 * i, 0.05 - i * 0.02, 1, 1, 1, 0, i)
    ]),
    [Forme.boite(0.07, 0.012, 0.09), '#7d5637', Forme.placeSimple(0, 0.12, -0.13, 1, 1, 1, 0.15)],
    [Forme.cone(0.01, 0.028, 5), '#4a3a30', Forme.placeSimple(0, 0.186, 0.152, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(0.028, 0.2, 0.13)],
    [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(-0.028, 0.2, 0.13)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8a7a68', Forme.placeSimple(0.028, 0.025, 0.01)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8a7a68', Forme.placeSimple(-0.028, 0.025, 0.01)]
  ]),
  3,
  0.01
);
const tlA = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.17, 0.01, 0.1), '#2a3048', Forme.placeSimple(k * 0.085, 0, 0)],
      [Forme.boite(0.14, 0.012, 0.024), '#ffffff', Forme.placeSimple(k * 0.08, 0, -0.012)]
    ]),
    8,
    0.007
  )
);
const tlB = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.14, 0.01, 0.085), '#8a5f3c', Forme.placeSimple(k * 0.07, 0, 0)],
      [Forme.boite(0.12, 0.012, 0.02), '#d9b888', Forme.placeSimple(k * 0.07, 0, -0.02)]
    ]),
    3,
    0.006
  )
);

/* ---------- le concert des grenouilles : chacune attend que l'autre ait fini ----------
   Des horloges qui se repoussent (Aihara et ses collègues, 2011) : à deux, elles alternent ; à trois ou quatre, elles se partagent le tour. */
const gnSacM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 12, 9), '#e9f2c4', Forme.placeSimple(0, 0, 0)],
    [Forme.sphere(0.012, 6, 5), '#ffffff', Forme.placeSimple(0.012, 0.017, 0.018)]
  ]),
  12,
  0.005
);
const epSoir = p =>
  ((ecosysteme.si === 0 && ecosysteme.f > 0.1) || (ecosysteme.si === 1 && ecosysteme.f < 0.6)) && epEl(p) < 0.12 && !Planete.pleut(p);

function epGrenF(now, see) {
  for (const f of betes.frogs) {
    if ((!(f.cri > 0) && !(f.chT > 0)) || f.hop >= 0 || !see(f.p)) continue;
    const u = f.cri > 0 ? Math.sin(Math.PI * clamp(f.cri / 0.62, 0, 1)) : 0,
      z = 0.32 + 0.95 * Math.pow(u, 0.7);
    const land = Planete.altitude(f.p) > 0;
    Dessin.repereEn(
      f.p,
      Dessin.tourDeFace(f.p, f.head),
      land ? Planete.rayonDuSol(f.p) : R - (sousBois.nenupharEn(f.p) ? -0.012 : 0.015),
      f.sc
    );
    Dessin.attacher(_eAP, _zM, 0, 0.026, 0.046);
    _eAP.scale(_ed.set(z * 1.08, z, z));
    Dessin.ajouter(gnSacM, _eAP);
  }
}

/* ---------- la pisaure : un cadeau bien emballé. Quelquefois, il est vide ---------- */
const psG = c =>
    Forme.assembler(pmAra.geometry.userData.parts.map(([g, k, m]) => [g, k === '#a5622c' ? c : k === '#f7e8c8' ? '#fff3d8' : k, m])),
  psM = Forme.enNombreAvecContour(psG('#8a7a5c'), EPC.feuilles, 0.0018),
  psF = Forme.enNombreAvecContour(psG('#b8854a'), EPC.feuilles, 0.0018),
  psC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0098, 9, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.85, 1.2)],
      [Forme.boite(0.021, 0.0012, 0.0012), '#d8dde6', MR(0, 0.006, 0, 1, 1, 1, 0, 0.5)],
      [Forme.boite(0.021, 0.0012, 0.0012), '#d8dde6', MR(0, 0.0055, 0.004, 1, 1, 1, 0, -0.6)]
    ]),
    EPC.feuilles,
    0.0012
  ),
  psV = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0062, 7, 5), '#3a4048', Forme.placeSimple(0, 0, 0, 0.9, 0.9, 1.4)],
      [Forme.boite(0.013, 0.001, 0.007), '#dfe9f2', Forme.placeSimple(0.007, 0.004, -0.002)],
      [Forme.boite(0.013, 0.001, 0.007), '#dfe9f2', Forme.placeSimple(-0.007, 0.004, -0.002)]
    ]),
    EPC.feuilles,
    0.0012
  );
const psL = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.1, 0.1, 0.004, 18), '#5fa548', Forme.placeSimple(0, 0, 0, 0.74, 1, 1.12)],
    [Forme.cone(0.045, 0.06, 8), '#5fa548', pmM(0, 0, 0.128, 1.1, 1, 0.05, Math.PI / 2)],
    [Forme.boite(0.004, 0.006, 0.22), '#8fcf6c', Forme.placeSimple(0, 0.001, 0)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2].map(i => [Forme.boite(0.06, 0.005, 0.003), '#8fcf6c', MR(k * 0.03, 0.001, -0.05 + i * 0.042, 1, 1, 1, 0, k * 0.55)])
    ),
    [Forme.cylindre(0.005, 0.007, 0.1, 5), '#4c8a3a', Forme.placeSimple(0, -0.05, -0.1)]
  ]),
  EPC.feuilles,
  0.004
);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const epAll = [gbC, gbT, gbA, gbP, gbN, lvC, lvP, lvF, tlC, tlQ, tlF, ...tlA, ...tlB, gnSacM, psM, psF, psC, psV, psL];
function epReset() {
  Object.assign(grandPrintemps, { on: 0, st: {}, T: null, ta: -1, tt: 0, ch: -1, cc: 0, sl: 0 });
  for (const m of epAll) m.count = 0;
  for (const f of betes.frogs) f.om = undefined;
  grandPrintemps.grebesAuDepart();
  grandPrintemps.lievresAuDepart();
  grandPrintemps.pisauresAuDepart();
  grandPrintemps.on = 1;
}
function epSim(dt) {
  if (!grandPrintemps.on || relief.play) return;
  grandPrintemps.cc = Math.max(0, grandPrintemps.cc - dt);
  grandPrintemps.sl = Math.max(0, grandPrintemps.sl - dt);
  grandPrintemps.vivreGrebes(dt);
  grandPrintemps.vivreLievres(dt);
  grandPrintemps.vivreArene(dt);
  grandPrintemps.vivrePisaures(dt);
  if ((grandPrintemps.vt -= dt) <= 0) {
    grandPrintemps.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      const n = (p, a) => p.dot(contemplation.vc) > Math.cos(a);
      if (grandPrintemps.G && !grandPrintemps.G.parti && n(grandPrintemps.G.c, 0.12)) Carnet.inscrire('grebe');
      if (grandPrintemps.L && n(grandPrintemps.L.M[0].p, 0.13)) Carnet.inscrire('lievre');
      if (grandPrintemps.T && n(grandPrintemps.T.c, 0.13)) Carnet.inscrire('tetras');
      if (grandPrintemps.P.some(P => P.k > 0.9 && n(P.p, 0.05))) Carnet.inscrire('pisaure');
    }
  }
}
function epFrame(rdt, now) {
  for (const m of epAll) m.count = 0;
  if (grandPrintemps.on && !relief.play) {
    const cv = Math.cos(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    grandPrintemps.dessinerGrebes(now, see);
    grandPrintemps.dessinerLievres(rdt, now, see);
    grandPrintemps.dessinerAreneF(rdt, now, see);
    if (ecosysteme.si < 2) epGrenF(now, see);
    grandPrintemps.dessinerPisaures(now, see);
  }
  for (const m of epAll) m.instanceMatrix.needsUpdate = true;
}

const epGren = () => {
  const L = new Map();
  for (const f of betes.frogs) if (f.chT > 1) L.set(f.home, (L.get(f.home) || 0) + 1);
  return [...L].filter(x => x[1] > 1).map(x => x[0]);
};
const epTG = {
    nage: 'Deux grèbes huppés, jamais loin l’un de l’autre',
    viens: 'Les grèbes se rejoignent, sans un bruit',
    face: 'Les grèbes se saluent en secouant la tête',
    sous: 'Ils ont plongé ensemble',
    danse: 'Debout sur l’eau, une herbe au bec : les grèbes dansent'
  },
  epTP = {
    cherche: 'La pisaure a trouvé un cadeau',
    emballe: 'Il emballe une mouche dans la soie',
    va: 'Il s’approche, le cadeau devant lui',
    tend: 'Il tend son cadeau, et il attend',
    mange: 'Elle a accepté le cadeau',
    vide: 'Le paquet était vide. Elle n’a pas ri',
    mort: 'Il fait le mort, sans lâcher le cadeau',
    part: 'La visite est finie',
    attend: 'Une pisaure se chauffe sur sa feuille'
  };
const epTL = L =>
  L.st === 'boxe'
    ? 'La hase boxe : « pas maintenant »'
    : L.st === 'ronde'
      ? 'La hase court, les lièvres la suivent'
      : L.st === 'choix'
        ? 'Un seul a tenu la distance'
        : 'Un lièvre, les oreilles hautes';

function epVoir(l) {
  const C = [],
    G = grandPrintemps.G;
  if (epPrin()) {
    if (grandPrintemps.T) C.push({ k: 'tetras', p: grandPrintemps.T.c, z: 13.2, t: 'L’arène des tétras-lyres' });
    if (G && !G.parti && epEl(G.c) > -0.35 && !G.niv) C.push({ k: 'grebe', p: G.M[0].p, o: G.M[0], z: 13, t: epTG[G.st] });
    if (grandPrintemps.L) C.push({ k: 'lievre', p: grandPrintemps.L.M[0].p, o: grandPrintemps.L.M[0], z: 13.4, t: epTL(grandPrintemps.L) });
    if (petitsMondesDeNuit.G)
      C.push({
        k: 'grandpaon',
        p: petitsMondesDeNuit.G.p,
        o: petitsMondesDeNuit.G,
        z: 13,
        t: 'Une femelle grand paon appelle, sans un son'
      });
    const P = grandPrintemps.P.find(P => P.k > 0.9 && !Horloge.faitNuit(P.p));
    if (P) C.push({ k: 'pisaure', p: P.p, o: P, z: 12.4, t: epTP[P.st] });
  }
  const h = epGren()[0],
    f = h && betes.frogs.find(f => f.home === h && f.chT > 1);
  if (f) C.push({ k: 'frog', p: f.p, o: f, z: 12.7, t: 'Une rainette chante, puis laisse chanter l’autre' });
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift(
      ecosysteme.si === 0 ? 'Le printemps commence à peine. Encore un peu de patience' : 'Les parades reviendront au printemps'
    );
    return;
  }
  grandPrintemps.ch = (grandPrintemps.ch + 1) % C.length;
  const c = C[grandPrintemps.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
