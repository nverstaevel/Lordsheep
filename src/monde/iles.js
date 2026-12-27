class Iles extends Systeme {
  on = 0;
  L = [];
  F = [];
  O = [];
  M = [];
  st = {};
  vt = 0;
  ft = 0;

  constructor() {
    super('ISL');
  }

  recommencer() {
    this.on = 0;
    this.L = [];
    this.F = [];
    this.O = [];
    this.M = [];
    this.st = {};
    for (const m of isAll) m.count = 0;
    if (!memoireDePlanete.m) return;
    const loin = q =>
        [ileVolcan.on && ileVolcan.c, mangrove.c, bordDeMer.c, bordDeMer.F && bordDeMer.F.p, bushAustralien.c].every(
          o => !o || Sphere.distance(o, q) > 0.27
        ) &&
        !(recif.on && recif.S.some(S => Sphere.distance(S.p, q) < 0.24)) &&
        !(vieDesManchots.C && Sphere.distance(vieDesManchots.C.home, q) < 0.24),
      eau = (q, h) => {
        if (Planete.altitude(q) > h) return false;
        for (const r of [0.055, 0.1])
          for (let i = 0; i < 12; i++) if (Planete.altitude(Sphere.decaler(q, r, i * 0.5236, _is1)) > (r > 0.06 ? -0.006 : h)) return false;
        return true;
      };
    const L = [];
    for (let k = 0; k < 3; k++) {
      const ok = d => q =>
          Math.abs(q.y) < 0.72 &&
          !Planete.estPolaire(q) &&
          loin(q) &&
          L.every(I => Sphere.distance(I.c, q) > d) &&
          !Planete.estGelee(q) &&
          eau(q, -0.012),
        c = Sphere.chercherLieu(ok(0.5), 1600) || Sphere.chercherLieu(ok(0.26), 2000);
      if (!c) continue;
      const h = Sphere.capAuHasard(c);
      Dessin.repereEn(c, h, R, 1);
      const e = _zM.elements,
        I = { k, c, h: new V3(e[8], e[9], e[10]).normalize(), x: new V3(e[0], e[1], e[2]).normalize(), V: [] };
      L.push(I);
    }
    if (!L.length) return;
    this.L = L;
    this.on = 1;
    ocean.fl = ocean.fl.filter(f => L.every(I => f.p.dot(I.c) < 0.996));
    for (const I of L) {
      const pl = (n, r0, r1, e) => {
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 20; j++) {
            const a = rnd(0, TAU),
              r = isBord(I, a) * rnd(r0, r1),
              p = isQ(I, r, a);
            if (I.V.some(o => Sphere.distance(o.p, p) < e + (o.e || 0))) continue;
            I.V.push({ p, h: Sphere.capAuHasard(p), s: rnd(0.8, 1.2), ph: rnd(0, 9), e });
            break;
          }
      };
      if (I.k === 0) {
        pl(5, 0.3, 0.72, 0.011);
        I.n0 = I.V.length;
        pl(Math.floor(ISN.p / 2), 0.15, 0.8, 0.0035);
        for (let i = 0; i < ISN.f; i++) {
          const a = i * 1.05 + 0.4,
            p = isQ(I, isBord(I, a) * 0.86, a);
          this.F.push(
            new FouAPiedsBleus({ i, I, p, vp: p.clone(), h: Sphere.capAuHasard(p), y: 0, st: 'pose', t: rnd(4, 24), hd: 0, az: i, k: 1 })
          );
        }
      }
      if (I.k === 1) {
        pl(ISN.a, 0.1, 0.78, 0.0045);
        for (let i = 0; i < ISN.o; i++) {
          const a = 1 + i * 0.62,
            p = isQ(I, isBord(I, a) * 0.95, a);
          this.O.push(
            new Otarie({
              i,
              I,
              p,
              vp: p.clone(),
              h: Sphere.capAuHasard(p),
              y: 0,
              a,
              st: 'soleil',
              t: rnd(5, 26),
              pas: 0,
              tg: null,
              v: 0,
              ab: 0
            })
          );
        }
      }
      if (I.k === 2) {
        I.V.push({ p: isQ(I, 0.06, 0.4), h: I.h.clone(), s: 1.15, ph: 0, e: 0.02 });
        pl(ISN.p - Math.floor(ISN.p / 2), 0.3, 0.85, 0.0035);
        for (let i = 0; i < ISN.l; i++) {
          const a = i * 0.3 + 0.6,
            p = isQ(I, 0.3, a);
          this.M.push(
            new Maki({
              i,
              I,
              p,
              vp: p.clone(),
              h: Sphere.capAuHasard(p),
              a,
              st: 'assis',
              t: rnd(2, 8),
              v: 0,
              pas: 0,
              br: 0,
              ph: rnd(0, 9),
              s: i === ISN.l - 1 ? 0.62 : 1
            })
          );
        }
        I.fi = 0;
        I.ft = rnd(10, 20);
      }
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const vc = contemplation.vc;
    for (const I of this.L) {
      I.pr = I.c.dot(vc) > 0.8;
      I.jr = Horloge.soleil(I.c);
    }
    if (!this.L.some(I => I.pr)) return;
    /* ---- les fous : la danse, puis le grand plongeon ---- */
    for (const f of this.F) {
      const I = f.I;
      if (!I.pr && !f.vi) continue;
      f.t -= dt;
      f.v = 0;
      const jour = I.jr > 0.02 && !Planete.pleut(I.c);
      if (f.st === 'pose') {
        if (f.t <= 0) {
          const g = this.F.find(g => g !== f && g.I === I && g.st === 'pose' && g.t > 1);
          if (jour && g && ecosysteme.si < 2 && Math.random() < 0.55) {
            f.st = g.st = 'appr';
            f.pa = g;
            g.pa = f;
            f.mene = 1;
            g.mene = 0;
            f.t = g.t = 9;
          } else if (jour && Math.random() < 0.16 && this.L.length > 1 && !this.F.some(g => g.vi)) {
            /* rendre visite à l'île d'à côté */ const J = pick(this.L.filter(J => J !== I)),
              a = rnd(0, TAU);
            f.vi = 1;
            f.tg = isQ(J, isBord(J, a) * 0.8, a);
            f.d0 = Sphere.distance(f.p, f.tg);
            f.st = 'rentre';
            f.t = 60;
          } else if (jour) {
            f.st = 'vol';
            f.t = rnd(9, 16);
            f.az = Math.atan2(f.p.dot(I.x), f.p.dot(I.h));
            f.y0 = 0;
            f.te = 0;
          } else f.t = rnd(6, 14);
        }
      } else if (f.st === 'appr') {
        const g = f.pa;
        if (!g || g.pa !== f || f.t <= 0) {
          f.st = 'pose';
          f.pa = null;
          f.t = rnd(4, 9);
        } else if (Sphere.distance(f.p, g.p) > 0.0105) {
          const tg = Sphere.decaler(g.p, 0.0095, 0, _is3);
          f.marcherSurLIle(g.p, f.mene ? 0.0055 : 0.001, dt);
          void tg;
        } else {
          f.st = g.st = 'danse';
          f.t = g.t = rnd(9, 13);
          f.dt = g.dt = 0;
          this.noter('isdanse', f.p);
        }
      } else if (f.st === 'danse') {
        const g = f.pa;
        if (!g || g.st !== 'danse') {
          f.st = 'pose';
          f.pa = null;
          f.t = 6;
          continue;
        }
        f.dt += dt;
        _is1.copy(g.p).addScaledVector(f.p, -g.p.dot(f.p));
        if (_is1.lengthSq() > 1e-12)
          f.h
            .lerp(_is1.normalize(), Math.min(1, dt * 4))
            .addScaledVector(f.p, -f.h.dot(f.p))
            .normalize();
        if (f.t <= 0) {
          f.st = 'pose';
          f.pa = null;
          f.t = rnd(8, 18);
        }
      } else if (f.st === 'vol') {
        f.te += dt;
        const y = Math.min(1.15, f.te * 0.5),
          r = Math.min(1.25, 0.5 + f.te * 0.3);
        f.az += dt * 0.75;
        isQ(I, r, f.az, _is3);
        _is2.copy(_is3).sub(f.p);
        f.p.lerp(_is3, Math.min(1, dt * 2)).normalize();
        _is2.addScaledVector(f.p, -_is2.dot(f.p));
        if (_is2.lengthSq() > 1e-12)
          f.h
            .lerp(_is2.normalize(), Math.min(1, dt * 4))
            .addScaledVector(f.p, -f.h.dot(f.p))
            .normalize();
        f.y += (y - f.y) * Math.min(1, dt * 1.5);
        if (f.t <= 0 && f.y > 0.9 && Planete.altitude(f.p) < -0.004) {
          f.st = 'plonge';
          f.vy = 0;
        }
      } else if (f.st === 'plonge') {
        f.vy += dt * 3.4;
        f.y -= f.vy * dt;
        if (f.y <= -0.05) {
          isPlouf(f.p, 12);
          this.noter('isplongeon', f.p);
          f.st = 'dessous';
          f.t = 1.6;
          f.y = -0.15;
        }
      } else if (f.st === 'dessous') {
        if (f.t <= 0) {
          f.st = 'flotte';
          f.y = 0;
          f.t = rnd(3, 6);
          isPlouf(f.p, 4);
        }
      } else if (f.st === 'hote') {
        if (f.t <= 0) {
          const a = f.i * 1.05;
          f.tg = isQ(I, isBord(I, a) * 0.84, a);
          f.d0 = Sphere.distance(f.p, f.tg);
          f.st = 'rentre';
          f.t = 60;
        }
      } else if (f.st === 'flotte') {
        if (f.t <= 0) {
          f.st = 'rentre';
          f.t = 20;
          const a = f.i * 1.05 + rnd(-0.3, 0.3);
          f.tg = isQ(I, isBord(I, a) * 0.84, a);
          f.d0 = Math.max(0.01, Sphere.distance(f.p, f.tg));
        }
      } else if (f.st === 'rentre') {
        const ok = f.marcherSurLIle(f.tg, 0.036, dt),
          d = Sphere.distance(f.p, f.tg) / f.d0;
        f.y = Math.min(1.2, 0.42 + f.d0 * 2.2) * Math.sin(Math.PI * clamp(d, 0, 1));
        if (ok || f.t <= 0) {
          if (!ok) f.p.copy(f.tg);
          f.y = 0;
          if (f.vi === 1) {
            f.vi = 2;
            f.st = 'hote';
            f.t = rnd(18, 30);
            this.noter('isvisite', f.p);
          } else {
            f.vi = 0;
            f.st = 'pose';
            f.t = rnd(8, 22);
          }
        }
      }
    }
    /* ---- les otaries : le soleil, la dispute pour le rocher, la vague ---- */
    for (const o of this.O) {
      const I = o.I;
      if (!I.pr) continue;
      o.t -= dt;
      o.v = 0;
      o.ab = Math.max(0, o.ab - dt);
      const nuit = I.jr < -0.05,
        terre = isQ(I, isBord(I, o.a) * 0.93, o.a, _is3);
      if (o.st === 'soleil') {
        if (Math.random() < dt * 0.05 && !nuit) {
          o.ab = 1.6;
          const v = this.O[(o.i + 1) % this.O.length];
          if (v.st === 'soleil' && v.ab <= 0) v.ab = 2.6;
          this.noter('isaboie', o.p);
          if (o.p.dot(vc) > 0.98) Sons.bruit('seal', o.p);
        }
        if (o.t <= 0) {
          if (nuit || Math.random() < 0.3) o.t = rnd(8, 18);
          else {
            o.st = 'va';
            o.t = 30;
            o.tg = isQ(I, isBord(I, o.a) * 1.32, o.a);
          }
        }
      } else if (o.st === 'va') {
        const mer = Planete.altitude(o.p) < -0.0005;
        if (o.marcherSurLIle(o.tg, mer ? 0.016 : 0.0062, dt) || o.t <= 0) {
          o.st = 'nage';
          o.t = rnd(14, 26);
          o.az = o.a;
          o.sg = o.i % 2 ? 1 : -1;
          this.noter('isnage', o.p);
        }
      } else if (o.st === 'nage') {
        o.az += o.sg * dt * 0.28;
        const tg = isQ(I, isBord(I, o.az) * 1.12 + 0.3 + 0.12 * Math.sin(o.az * 3 + o.i), o.az, _is3);
        o.marcherSurLIle(tg, 0.021, dt);
        const u = o.pas * 0.22;
        if (Math.sin(u) > 0.8 && !o.saut) {
          o.saut = 1;
        }
        if (o.saut && Math.sin(u) < 0.05) {
          o.saut = 0;
          if (o.p.dot(vc) > 0.97) isPlouf(o.p, 5);
        }
        if (o.t <= 0) {
          const ec = Math.abs(Math.atan2(Math.sin(o.az - o.a), Math.cos(o.az - o.a)));
          if (ec < 0.3 || o.t < -30) {
            o.st = 'rentre';
            o.t = 30;
          }
        }
      } else if (o.st === 'rentre') {
        const mer = Planete.altitude(o.p) < -0.0005;
        if (o.marcherSurLIle(terre, mer ? 0.017 : 0.0055, dt) || o.t <= 0) {
          o.st = 'soleil';
          o.t = rnd(18, 40);
          o.h.copy(_is1.copy(o.p).addScaledVector(I.c, -o.p.dot(I.c)).normalize()).applyAxisAngle(o.p, rnd(-0.8, 0.8));
        }
      }
      if (o.v) o.pas += dt * 9;
    }
    /* ---- les makis : le salut au soleil, la file aux queues levées, la boule du soir ---- */
    for (const I of this.L)
      if (I.k === 2 && I.pr) {
        I.ft -= dt;
        const mat = I.jr > 0.02 && I.jr < 0.42 && _is1.copy(I.c).cross(directionDuSoleil).y !== 0,
          nuit = I.jr < -0.02 || Planete.pleut(I.c);
        if (nuit) I.md = 'boule';
        else if (I.md === 'boule') {
          I.md = 'soleil';
          I.ft = 24;
        } else if (I.ft <= 0) {
          I.md = I.md === 'file' ? (mat || ecosysteme.si === 3 ? 'soleil' : 'assis') : 'file';
          I.ft = I.md === 'file' ? rnd(16, 26) : rnd(14, 26);
          if (I.md === 'file') I.sg = Math.random() < 0.5 ? 1 : -1;
        }
        if (I.md === 'file') {
          I.fi += I.sg * dt * 0.2;
          this.noter('isfile', I.c);
        }
        for (const m of this.M) {
          if (m.I !== I) continue;
          m.v = 0;
          m.t -= dt;
          let a, r;
          if (I.md === 'file') {
            a = I.fi - I.sg * m.i * 0.2;
            r = isBord(I, a) * 0.7;
          } else if (I.md === 'boule') {
            a = 0.4 + m.i * 0.5;
            r = 0.235;
          } else {
            a = m.a + 0.25;
            r = isBord(I, a) * (0.52 + 0.16 * (m.i % 2));
          }
          const tg = isQ(I, r, a, _is3),
            d = Sphere.distance(m.p, tg);
          if (d > (I.md === 'file' ? 0.0003 : m.v0 ? 0.0012 : 0.0035)) {
            m.v0 = !m.marcherSurLIle(tg, 0.0055 + Math.min(0.006, d * 0.3), dt);
            m.pas += dt * 11;
          } else m.v0 = 0;
          if (I.md === 'file') {
            if (!m.v0) m.pas += dt * 11;
            m.v0 = 1;
          }
          const sol = I.md === 'soleil' && !m.v0;
          if (sol) {
            _is1.copy(directionDuSoleil).addScaledVector(m.p, -directionDuSoleil.dot(m.p)).normalize();
            m.h
              .lerp(_is1, Math.min(1, dt * 2))
              .addScaledVector(m.p, -m.h.dot(m.p))
              .normalize();
            if (m.br > 0.9) this.noter('issalut', m.p);
          }
          m.br += ((sol ? 1 : 0) - m.br) * Math.min(1, dt * 1.6);
          m.bo = (m.bo || 0) + ((I.md === 'boule' && !m.v0 ? 1 : 0) - (m.bo || 0)) * Math.min(1, dt);
        }
      }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 17) {
        const v = (k, L) => L.some(e => e.p.dot(vc) > 0.985) && Carnet.inscrire(k);
        v('foubleu', this.F);
        v('otarie', this.O);
        v('maki', this.M);
        for (const I of this.L) if (I.c.dot(vc) > 0.994) this.noter('isile' + I.k, I.c);
        if (this.L.length === 3 && this.L.every((I, i) => this.st['isile' + I.k])) this.noter('isarchipel', vc);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of isAll) m.count = 0;
    if (!this.on || relief.play) return;
    const vc = contemplation.vc,
      T = isAll;
    for (const I of this.L) {
      if (I.c.dot(vc) < 0.2) continue;
      Dessin.repereEn(I.c, I.h, R, 1);
      Dessin.ajouter(isSol[I.k], _zM);
      if (I.c.dot(vc) < 0.55 || positionDeVue.d > 26) continue;
      const v = 0.03 * leVent;
      I.V.forEach((o, i) => {
        if (Regard.estCache(o.p)) return;
        const w = v * Math.sin(now * 1.3 + o.ph),
          gr = R * (1 + Planete.altitude(o.p)) - 0.004;
        if (I.k === 0 && i < I.n0) {
          Dessin.repereEn(o.p, o.h, gr, o.s * 1.05, w * 0.5, 0, w);
          Dessin.ajouter(isPal, _zM);
        } else if (I.k === 1) {
          Dessin.repereEn(o.p, o.h, gr, o.s * (ecosysteme.si === 3 ? 0.62 : 1) * 1.05, w, 0, w);
          if (isPim.count < ISN.a) Dessin.ajouter(isPim, _zM);
        } else if (I.k === 2 && !i) {
          Dessin.repereEn(o.p, o.h, gr, o.s, 0, 0, w * 0.15);
          Dessin.ajouter(isBao, _zM);
        } else if (isHer.count < ISN.p) {
          Dessin.repereEn(o.p, o.h, gr, o.s * 1.15, w * 2, 0, w * 2);
          Dessin.ajouter(isHer, _zM);
        }
      });
    }
    if (positionDeVue.d < 21) {
      const see = e => (e.I.pr || e.vi) && e.p.dot(vc) > Regard.cone(0.64),
        S = Math.min(1, rdt * 9);
      for (const f of this.F) {
        if (!see(f) || f.st === 'dessous') continue;
        Dessin.suivreLeSol(f.vp, f.p, S);
        const air = ['vol', 'plonge', 'rentre'].includes(f.st) && f.y > 0.02,
          d = f.st === 'danse',
          u = d ? f.dt * 3.1 : 0,
          ciel = d && Math.sin(f.dt * 0.85) > 0.55 ? 1 : 0;
        f.ci = glisserVers(f.ci || 0, ciel, 5);
        f.ou = glisserVers(f.ou || 0, air ? 1 : f.ci * 0.75, 7);
        f.pi = glisserVers(f.pi || 0, f.st === 'plonge' ? 1.5 : air ? 0.95 : 0, 7);
        const bal = d ? 0.16 * Math.sin(u) : f.v ? 0.16 * Math.sin(now * 9) : 0,
          r0 =
            air || f.st === 'flotte'
              ? R + (f.st === 'flotte' ? -0.02 : 0) + Math.max(0, Planete.altitude(f.p)) * R
              : Planete.rayonDuSol(f.vp);
        Dessin.repereEn(f.vp, f.h, r0 + f.y + 0.038, TAILLES.fouBleu, f.pi, 0, bal);
        _isA.copy(_zM);
        Dessin.ajouter(isFoC, _isA);
        Dessin.attacher(
          _isB,
          _isA,
          0,
          0.07,
          0.012,
          -f.ci * 1.05 - (air ? 0.15 : 0) + 0.1 * Math.sin(now * 1.1 + f.i * 3),
          d || air ? 0 : 0.7 * Math.sin(now * 0.45 + f.i * 2),
          0
        );
        Dessin.ajouter(isFoT, _isB);
        for (const k of [1, -1]) {
          const pl = f.st === 'plonge',
            bat = air && !pl ? 0.5 * Math.sin(now * 8 + f.i * 2) : f.ci * 0.5;
          Dessin.attacher(
            _isB,
            _isA,
            k * 0.02,
            0.06,
            -0.006,
            0,
            k > 0 ? (1 - f.ou) * 1.35 + (pl ? 1.1 : 0) : Math.PI - (1 - f.ou) * 1.35 - (pl ? 1.1 : 0),
            (1 - f.ou) * -1.05 + bat * f.ou
          );
          Dessin.ajouter(isFoA, _isB);
          if (f.st === 'flotte' || (air && f.y > 0.06)) continue;
          const le = d ? Math.max(0, Math.sin(u) * k) : f.v ? Math.max(0, Math.sin(now * 9) * k) : 0;
          Dessin.attacher(_isB, _isA, k * 0.0125, 0.009 + 0.021 * le, 0.004 + 0.012 * le, -0.5 * le, k * 0.35, k * 0.3 * le);
          Dessin.ajouter(isFoP, _isB);
        }
      }
      for (const o of this.O) {
        if (!see(o)) continue;
        Dessin.suivreLeSol(o.vp, o.p, S);
        const mer = Planete.altitude(o.vp) < -0.0008,
          u = o.pas * 0.22,
          na = mer && o.st !== 'soleil',
          bond = na ? Math.sin(u) : 0,
          gal = !na && o.v ? Math.sin(o.pas) : 0;
        o.te = glisserVers(
          o.te || 0,
          o.st === 'soleil' ? (o.ab > 0 ? 0.5 : (o.i + Math.floor(now / 13)) % 3 ? -0.95 : 0.15) : na ? -1.1 : 0.1,
          3
        );
        Dessin.repereEn(
          o.vp,
          o.h,
          na ? R - 0.063 + 0.14 * Math.max(-0.25, bond) : Planete.rayonDuSol(o.vp) + 0.012 * Math.max(0, gal),
          TAILLES.otarie,
          na ? -0.62 * Math.cos(u) : -0.14 * gal + (o.st === 'soleil' && o.te < -0.4 ? 0 : -0.12),
          0,
          0
        );
        _isA.copy(_zM);
        Dessin.ajouter(isOtC, _isA);
        Dessin.attacher(
          _isB,
          _isA,
          0,
          0.042,
          0.043,
          -o.te * 0.55 + (o.te < -0.3 ? 0.75 : 0) + (o.ab > 0 ? 0.12 * Math.sin(now * 17) : 0) + 0.05 * Math.sin(now * 0.9 + o.i),
          0.35 * Math.sin(now * 0.5 + o.i * 2) * (na ? 0 : 1),
          0
        );
        Dessin.ajouter(isOtT, _isB);
        for (const k of [1, -1]) {
          Dessin.attacher(
            _isB,
            _isA,
            k * 0.03,
            0.018,
            0.022,
            0,
            k > 0 ? 0.5 + 0.4 * gal : Math.PI - 0.5 - 0.4 * gal,
            na ? -0.5 + 0.5 * Math.sin(u * 2) : -0.32
          );
          Dessin.ajouter(isOtN, _isB);
        }
      }
      for (const m of this.M) {
        if (!see(m)) continue;
        Dessin.suivreLeSol(m.vp, m.p, S);
        const va = m.v0 ? 1 : 0,
          bo = m.bo || 0,
          s = Math.sin(m.pas);
        m.w = glisserVers(m.w || 0, va, 7);
        Dessin.repereEn(
          m.vp,
          m.h,
          Planete.rayonDuSol(m.vp) - 0.004 + 0.012 * m.w * Math.abs(s),
          TAILLES.maki * m.s,
          0.85 * m.w + 0.35 * bo - 0.12 * m.br,
          0,
          0.05 * s * m.w
        );
        _isA.copy(_zM);
        Dessin.ajouter(isLeC, _isA);
        Dessin.attacher(
          _isB,
          _isA,
          0,
          0.052,
          0.004,
          -0.8 * m.w + 0.5 * bo - 0.28 * m.br + 0.06 * Math.sin(now * 1.1 + m.ph),
          (1 - m.w) * (1 - m.br) * 0.7 * Math.sin(now * 0.6 + m.ph),
          0
        );
        Dessin.ajouter(isLeT, _isB);
        for (const k of [1, -1]) {
          const ba = m.br * 0.15 + (1 - m.br) * -1.25;
          Dessin.attacher(
            _isB,
            _isA,
            k * 0.013,
            0.041,
            0.006,
            0,
            k > 0 ? -0.75 * (1 - m.br) - 0.25 : Math.PI + 0.75 * (1 - m.br) + 0.25,
            ba + 0.35 * m.w * s * k
          );
          Dessin.ajouter(isLeB, _isB);
        }
        Dessin.attacher(
          _isB,
          _isA,
          0,
          0.013,
          -0.017,
          -1.9 * (1 - m.w) * (1 - bo * 0.2) - 0.85 * m.w + 0.12 * Math.sin(now * 1.7 + m.ph),
          0,
          0.28 * Math.sin(now * 1.5 + m.ph + m.i * 0.8) * (0.4 + m.w)
        );
        Dessin.ajouter(isLeQ, _isB);
      }
    }
    for (const m of T) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  /* au soleil, chaque otarie a sa dalle ; dans l'eau, chacune sa vague */
  espacer(add) {
    if (this.on) for (const o of this.O) if (o.I.pr) add(o, 0.0125, () => true, 0, 'trcn', 0.02);
  }

  raconter(L) {
    if (!this.on || positionDeVue.d > 18) return;
    for (const f of this.F)
      if (f.st !== 'dessous')
        L.push({
          k: 'foubleu',
          p: f.p,
          o: f,
          t:
            f.st === 'danse'
              ? 'Regarde mes pieds. Non, vraiment, regarde'
              : f.st === 'vol'
                ? 'Le fou tourne au-dessus de l’eau, et il compte les poissons'
                : f.st === 'flotte'
                  ? 'Le fou a mangé. Il fait la sieste sur l’eau'
                  : 'Un fou à pieds bleus. Il en est très fier'
        });
    for (const o of this.O)
      L.push({
        k: 'otarie',
        p: o.p,
        o,
        t:
          o.st === 'soleil'
            ? o.ab > 0
              ? 'Les otaries se disputent la meilleure place, qui est la même pour toutes'
              : 'Une otarie fait sécher son après-midi'
            : 'Une otarie joue avec la vague'
      });
    for (const m of this.M)
      L.push({
        k: 'maki',
        p: m.p,
        o: m,
        t:
          m.br > 0.5
            ? 'Les bras ouverts, le maki remercie le soleil'
            : m.v0
              ? 'Les makis passent en file, les queues en points d’interrogation'
              : m.bo > 0.5
                ? 'Une seule boule, beaucoup de queues'
                : 'Un maki réfléchit, ou fait semblant'
      });
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const f of this.F) if (f.st === 'danse' && f.mene) L.push({ k: 'foubleu', p: f.p, d: 12.1, w: 8 });
    for (const I of this.L) L.push({ k: ['foubleu', 'otarie', 'maki'][I.k], p: I.c, d: 13.2, w: 5 });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.96 || caracteres.vus['is' + k] > caracteres.t - 90) return;
    caracteres.vus['is' + k] = caracteres.t;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const iles = new Iles();
