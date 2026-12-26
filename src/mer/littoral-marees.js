/* ================= v128 : le littoral et les marées =================
   Toute la mer monte et descend, avec la lune : à la pleine et à la nouvelle, elle va plus loin. Elle découvre du sable mouillé, des mares, des algues, des étoiles ;
   les crabes sortent, les bécasseaux courent devant la vague, le courlis sonde la vase. Quand elle revient, chacun remonte d'un cran. */
class Crabe extends Animal {}
class Courlis extends Animal {}
const LTN = SUR_TELEPHONE ? { be: 9, cr: 9, al: 16, et: 7, co: 14, ou: 6 } : { be: 14, cr: 14, al: 28, et: 11, co: 26, ou: 10 };
class Littoral extends Systeme {
  on = 0;
  st = {};
  E = [];
  S = null;
  n = 0;
  T = 0.5;
  viv = 1;
  an = 0;
  U = MEU;

  constructor() {
    super('LTO');
  }

  recommencer() {
    this.ch = 0;
    this.recommencerLt();
  }

  vivre(dt) {
    if (relief.play) return;
    this.niveau();
    if (!this.pret) {
      this.pret = 1;
    }
    if (!this.E.length && !this.ch && natureDesPays.on) {
      this.ch = 1;
      this.lieux();
    }
    if (!this.on) return;
    if ((this.ct = (this.ct || 0) - dt) <= 0) {
      this.ct = 0.8;
      const S = this.E.slice().sort((a, b) => b.c.dot(contemplation.vc) - a.c.dot(contemplation.vc))[0];
      this.S = S && S.c.dot(contemplation.vc) > 0.55 ? S : null;
      if (this.S && !this.S.ok) this.peupler(this.S);
    }
    const S = this.S;
    if (!S) return;
    const nuit = S.c.dot(directionDuSoleil) < -0.12,
      n = this.n,
      T = this.T,
      bas = T < 0.4,
      pr = S.c.dot(contemplation.vc) > 0.97 && positionDeVue.d < 18;
    S.t = (S.t || 0) + dt;
    const t = S.t;
    if (pr) {
      if (T < 0.04 && this.h !== -1) {
        this.h = -1;
        this.noter(this.viv > 0.93 ? 'ltvives' : 'ltbasse', S.c);
      } else if (T > 0.96) this.h = 1;
    }
    /* les anémones s'ouvrent dans l'eau, se ferment à l'air */
    for (const a of S.A) a.k += ((a.dans || R + n > ltSol(a.p) + 0.02 ? 1 : 0) - a.k) * Math.min(1, dt * 0.8);
    /* les crabes : de côté, par à-coups ; une ombre, et tout le monde rentre */
    for (const c of S.C) {
      const sec = ltSol(c.t0) > R + n + 0.004;
      c.peur = Math.max(0, c.peur - dt);
      c.sa = Math.max(0, c.sa - dt);
      c.moving = 0;
      if (c.st === 'trou') {
        c.k = Math.max(0, c.k - dt * 3);
        if (sec && !c.peur && (c.t -= dt) <= 0) {
          c.st = 'sort';
          c.p.copy(c.t0);
          c.t = rnd(1, 3);
        }
        continue;
      }
      c.k = Math.min(1, c.k + dt * 2);
      if (!sec || c.peur > 0) {
        const d = Sphere.distance(c.p, c.t0);
        if (d < 0.0016) {
          c.st = 'trou';
          c.t = rnd(2, 9);
          continue;
        }
        _ltA.copy(c.t0).addScaledVector(c.p, -c.t0.dot(c.p)).normalize();
        c.p.addScaledVector(_ltA, Math.min(d, dt * (c.peur ? 0.035 : 0.015))).normalize();
        c.dir.copy(_ltA);
        c.moving = 1;
      } else if ((c.t -= dt) <= 0) {
        if (c.st === 'court') {
          c.st = 'sort';
          c.t = rnd(1, 4.5);
          if (Math.random() < 0.4) c.sa = 2.4;
        } else {
          c.st = 'court';
          c.t = rnd(0.5, 1.4);
          c.dir.copy(Sphere.capAuHasard(c.p));
          if (Sphere.distance(c.p, c.t0) > 0.02) c.dir.copy(_ltA.copy(c.t0).addScaledVector(c.p, -c.t0.dot(c.p)).normalize());
        }
      } else if (c.st === 'court') {
        _ltB
          .copy(c.p)
          .addScaledVector(c.dir, dt * 0.017)
          .normalize();
        if (ltSol(_ltB) > R + n + 0.004 && R * Planete.altitude(_ltB) < 0.05) {
          c.p.copy(_ltB);
          c.moving = 1;
        } else c.t = 0;
      }
      if (c.moving) {
        _ltC.crossVectors(c.p, c.dir).normalize();
        if (_ltC.dot(c.h) < 0) _ltC.negate();
        c.h.lerp(_ltC, Math.min(1, dt * 7));
        c.w = (c.w || 0) + dt;
        if (pr && !this.vu.cr) {
          this.vu.cr = 1;
          this.noter('ltcrabe', c.p);
        }
      }
      c.h.addScaledVector(c.p, -c.p.dot(c.h)).normalize();
    }
    /* les bécasseaux : la bande suit le bord, monte devant la vague, redescend derrière elle */
    const B = S.B,
      rep = T > 0.8 || nuit;
    if ((S.ft -= dt) <= 0 && !S.fly && !rep) {
      S.ft = rnd(28, 55);
      ltEnvole(S);
    }
    if (S.fly > 0) S.fly = Math.max(0, S.fly - dt);
    S.bl += S.dir * dt * (rep || S.fly ? 0 : 0.045);
    if (S.bl > 0.75) S.dir = -1;
    if (S.bl < -0.35) S.dir = 1;
    let cour = 0;
    for (const b of B) {
      const l1 = b.l0 + S.bl,
        e = ltBord(S, rep ? 0.024 : n, l1),
        va = ltVague(l1, t),
        dv = ltVague(l1, t + 0.12) - va,
        but = rep ? e - 0.2 - 0.035 * (b.i % 3) : e + va - b.m - 0.02 + (dv > 0 ? 0.012 : -0.03),
        ol = b.l;
      if (S.fly > 0) {
        b.al = Math.min(1, b.al + dt * 2.2);
      } else b.al = Math.max(0, b.al - dt * 1.3);
      b.pi = Math.max(0, b.pi - dt);
      const ds = but - b.s,
        dl = l1 - b.l,
        vm = b.al > 0.2 ? 0.9 : b.pi > 0 ? 0 : 0.34,
        d = Math.hypot(ds, dl),
        v = Math.min(vm * dt, d * Math.min(1, dt * 7));
      if (d > 0.004 && v > 0) {
        b.s += (ds / d) * v;
        b.l += (dl / d) * v;
      }
      b.v += (v / Math.max(dt, 1e-4) - b.v) * Math.min(1, dt * 10);
      if (b.v > 0.12) cour++;
      ltQ(S, b.s, b.l, b.p);
      b.w += b.v * dt * 95;
      if (d > 0.006 && b.v > 0.02) {
        _ltA
          .copy(S.e)
          .multiplyScalar(ds)
          .addScaledVector(S.f, dl + 0.3 * S.dir * Math.abs(ds));
        _ltA.addScaledVector(b.p, -_ltA.dot(b.p));
        if (_ltA.lengthSq() > 1e-9) b.h.lerp(_ltA.normalize(), Math.min(1, dt * 6.5));
      }
      b.h.addScaledVector(b.p, -b.p.dot(b.h)).normalize();
      if (!rep && !b.al && !b.pi && dv > 0.001 && (b.t -= dt) <= 0) {
        b.t = rnd(0.5, 1.6);
        b.pi = rnd(0.4, 0.9);
      }
    }
    if (pr && cour > B.length * 0.6 && !S.fly && !this.vu.be) {
      this.vu.be = 1;
      this.noter('ltbecasseau', B[0].p);
    }
    if (pr && !S.fly && cour > 4 && Math.random() < dt * 0.25) Sons.bruit('plip', B[0].p);
    /* le courlis : trois pas, on écoute, on plonge le bec entier */
    for (const u of S.U) {
      u.t -= dt;
      u.moving = 0;
      const e = ltBord(S, n, u.l);
      if (u.st === 'sonde') {
        u.hd = Math.min(1, u.hd + dt * 2.4);
        if (u.t <= 0) {
          u.st = 'leve';
          u.t = 1.4;
          if (pr) this.noter('ltcourlis', u.p);
        }
        continue;
      }
      u.hd = Math.max(0, u.hd - dt * 2.4);
      if (u.st === 'leve') {
        if (u.t <= 0) {
          u.st = 'marche';
          u.t = rnd(2, 4);
          u.tg = null;
        }
        continue;
      }
      if (nuit) continue;
      if (!u.tg) {
        u.l = clamp(u.l + rnd(-0.25, 0.25), u.i ? 0.75 : -1.4, u.i ? 1.4 : -0.75);
        u.tg = ltQ(S, ltBord(S, Math.max(n, -0.05), u.l) - rnd(0.03, 0.16), u.l);
      }
      const d = Sphere.distance(u.p, u.tg);
      if (d < 0.0015 || u.t <= -6) {
        u.st = bas || Math.random() < 0.4 ? 'sonde' : 'leve';
        u.t = 2.2;
      } else {
        Animal.tournerVers(u, u.tg, dt * 4);
        u.p.addScaledVector(_ltA.copy(u.tg).sub(u.p).normalize(), Math.min(d, dt * 0.0062)).normalize();
        u.moving = 1;
        u.w += dt * 6;
      }
    }
    if (pr && !this.vu.et && bas && S.X.some(x => x.p.dot(faceAuCiel) > 0.9998)) {
      this.vu.et = 1;
      this.noter('ltetoile', S.X[0].p);
    }
  }

  dessiner(rdt, now) {
    for (const m of ltAll) m.count = 0;
    this.niveau();
    const S = this.S;
    if (!this.on || !S || !S.ok || relief.play || positionDeVue.d > 22) {
      for (const m of ltAll) m.instanceMatrix.needsUpdate = true;
      return;
    }
    const see = p => p.dot(contemplation.vc) > 0.6 && !Regard.estCache(p),
      n = this.n,
      det = positionDeVue.d < 18.5,
      gel = Planete.estGelee(S.c),
      eau = R + n;
    const po = (o, y, s, a = 0, b = 0, sy) => {
      Dessin.repereEn(o.p, o.h, y, s, a, b, 0, sy);
      return _zM;
    };
    for (const m of S.M)
      if (see(m.p)) {
        m.r = ltSol(m.p) + 0.01;
        Dessin.ajouter(ltMar, po(m, m.r, m.s));
        _zM.multiply(_ltM.makeTranslation(0, 0.012, 0));
        Dessin.ajouter(ltEau, _zM);
        if (det && eau < m.r + 0.02)
          for (const f of m.P) {
            const a = f.a + now * f.v * 0.5 + 0.5 * Math.sin(now * f.v + f.ph);
            Dessin.attacher(_ltM, _zM, Math.cos(a) * 0.07, -0.004, Math.sin(a) * 0.07, 0, -a, 0);
            Dessin.ajouter(ltPoi, _ltM);
          }
      }
    for (const g of S.G)
      if (see(g.p)) {
        const r = ltSol(g.p),
          k = clamp((eau - r - 0.008) / (0.075 * g.s), 0, 1),
          w = Math.sin(now * 0.8 + g.ph);
        g.k += (k - g.k) * Math.min(1, rdt * 2);
        Dessin.ajouter(ltAlg, po(g, r, g.s, 0.25 * w * g.k, 0.2 * Math.cos(now * 0.7 + g.ph) * g.k, Math.min(0.26 + 0.85 * g.k, 1.1)));
      }
    if (!det) return ltFin();
    for (const x of S.X)
      if (see(x.p)) {
        po(x, ltSol(x.p) + x.y + 0.002, x.s);
        _zM.multiply(_ltM.makeRotationY(0.05 * Math.sin(now * 0.12 + x.ph)));
        Dessin.ajouter(ltEto, _zM, _ltK.set(x.c));
      }
    for (const o of S.O) if (see(o.p)) Dessin.ajouter(ltOur, po(o, ltSol(o.p) + o.y, o.s));
    for (const c of S.K) if (see(c.p)) Dessin.ajouter(ltCoq, po(c, ltSol(c.p), c.s), _ltK.set(c.c));
    for (const a of S.A)
      if (see(a.p)) {
        Dessin.ajouter(ltAne, po(a, ltSol(a.p) + a.y, a.s, 0, 0, 0.7 + 0.3 * a.k));
        if (a.k > 0.08) {
          _zM
            .multiply(_ltM.makeTranslation(0, 0.016, 0))
            .multiply(_ltM.makeRotationX(0.12 * Math.sin(now * 1.1 + a.ph)))
            .scale(_ltC.set(0.35 + 0.65 * a.k, a.k, 0.35 + 0.65 * a.k));
          Dessin.ajouter(ltTen, _zM, _ltK.set(a.c));
        }
      }
    for (const c of S.C)
      if (c.k > 0.03 && see(c.p)) {
        Dessin.suivreLeSol(c.vp, c.p, Math.min(1, rdt * 14));
        const b = c.moving ? Math.abs(Math.sin(now * 17 + c.ph)) * 0.003 : 0,
          sa = c.sa > 0 ? -0.45 * Math.sin(Math.PI * clamp(c.sa / 2.4, 0, 1)) * (0.75 + 0.25 * Math.sin(now * 9)) : 0;
        Dessin.repereEn(c.vp, c.h, ltSol(c.vp) - 0.02 * (1 - c.k) + b, c.sc * c.k, sa, c.moving ? 0.1 * Math.sin(now * 17 + c.ph) : 0);
        Dessin.ajouter(ltCra, _zM, _ltK.set(['#ffffff', '#ffe0c0', '#d8e8c8'][c.i % 3]));
      }
    for (const b of S.B)
      if (see(b.p)) {
        Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 16));
        const vol = b.al,
          rep = !vol && b.v < 0.03 && this.T > 0.8,
          y = Math.max(ltSol(b.vp), eau - 0.012) + vol * (0.32 + 0.05 * Math.sin(now * 2 + b.i)),
          pic = b.pi > 0 ? 0.75 + 0.2 * Math.sin(now * 22) : 0;
        Dessin.repereEn(b.vp, b.h, y, 1.55, vol > 0.1 ? -0.12 : pic, vol > 0.1 ? 0.25 * Math.sin(now * 1.3) : 0);
        _ltM.copy(_zM);
        if (pic) {
          _ltM.multiply(_vjT(0, 0.008, -0.004));
        }
        Dessin.ajouter(ltBec, _ltM);
        const run = Math.min(1, b.v / 0.1);
        if (vol > 0.1) {
          const f = Math.sin(now * 26 + b.ph) * 0.9;
          Dessin.ajouter(ltVol, Dessin.attacher(_zb2, _zM, 0.008, 0.04, -0.002, 0, 0, f));
          Dessin.ajouter(ltVog, Dessin.attacher(_zb2, _zM, -0.008, 0.04, -0.002, 0, 0, -f));
        } else
          for (const k of [1, -1]) {
            if (rep && k < 0) continue;
            Dessin.ajouter(
              ltJam,
              Dessin.attacher(
                _zb2,
                _zM,
                rep ? 0 : k * 0.0065,
                0.0005,
                -0.001,
                run * 0.85 * Math.sin(b.w + (k > 0 ? 0 : Math.PI)) - pic,
                0,
                0
              )
            );
          }
      }
    for (const u of S.U)
      if (see(u.p)) {
        Dessin.suivreLeSol(u.vp, u.p, Math.min(1, rdt * 10));
        const k = u.hd * u.hd * (3 - 2 * u.hd);
        Dessin.repereEn(u.vp, u.h, Math.max(ltSol(u.vp), eau - 0.03), 1.7, 0.5 * k, u.moving ? 0.04 * Math.sin(u.w) : 0);
        _ltM.copy(_zM);
        Dessin.ajouter(ltCou, _ltM);
        Dessin.ajouter(
          ltCot,
          Dessin.attacher(
            _zb2,
            _ltM,
            0,
            0.088,
            0.024,
            1.35 * k + (u.moving ? 0.1 * Math.sin(u.w * 2) : 0.05 * Math.sin(now + u.i)) + (k > 0.9 ? 0.08 * Math.sin(now * 14) : 0),
            k ? 0 : 0.5 * Math.sin(Dessin.parPaliers(now * 0.4 + u.i) * 2),
            0
          )
        );
      }
    ltFin();
  }

  toucher(p) {
    const S = this.S;
    if (!S || !S.ok) return;
    for (const c of S.C) if (Sphere.distance(c.p, p) < 0.03) c.peur = rnd(3, 7);
    if (!S.fly && S.B.some(b => Sphere.distance(b.p, p) < 0.025)) ltEnvole(S);
  }

  raconter(L) {
    const S = this.S;
    if (!S || !S.ok || positionDeVue.d > 18 || S.c.dot(contemplation.vc) < 0.95) return;
    const at = (k, o, t) => L.push({ k, p: o.p, o, t });
    for (const m of S.M) at('maree', m, 'Une mare : tout un monde que la mer a oublié');
    for (const c of S.C)
      if (c.k > 0.6)
        at(
          'crabe',
          c,
          c.sa > 0 ? 'Le crabe salue, ou menace. Lui seul le sait' : c.peur > 0 ? 'Au trou, vite' : 'Le crabe va droit au but, de côté'
        );
    for (const x of S.X.slice(0, 6)) at('etoilemer', x, 'Une étoile de mer. Elle marche, mais il faut du temps pour le voir');
    for (const b of S.B)
      at(
        'becasseau',
        b,
        S.fly
          ? 'La bande s’envole d’un seul coup d’aile'
          : this.T > 0.8
            ? 'Le bécasseau attend la mer basse sur une patte'
            : 'Les bécasseaux courent devant la vague, et reviennent derrière elle'
      );
    for (const u of S.U)
      at('courlis', u, u.st === 'sonde' ? 'Le courlis plonge son bec entier dans le sable' : 'Le courlis écoute sous ses pieds');
    at('mer', { p: ltQ(S, ltBord(S, this.n, 0) + 0.15, 0, _ltB).clone() }, this.mot());
  }

  signaler(L) {
    const S = this.S;
    if (S && S.ok && this.T < 0.5) {
      L.push({ k: 'becasseau', p: S.B[0].p, d: 13.6, w: 4 });
      L.push({ k: 'maree', p: S.M[0].p, d: 13.2, w: 3 });
    }
  }

  compterVies(a) {
    const S = this.S;
    if (!S || !S.ok || S.c.dot(contemplation.vc) < 0.5) return;
    a('becasseau', S.B[3].p, this.T < 0.5 ? 9 : 4, S.B[3]);
    a('courlis', S.U[0].p, S.U[0].st === 'sonde' ? 8 : 4, S.U[0]);
    const c = S.C.find(c => c.k > 0.8);
    if (c) a('crabe', c.p, c.sa > 0 ? 7 : 4, c);
    if (this.T < 0.4) a('maree', S.M[0].p, 6, S.M[0]);
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  niveau() {
    this.T = mgMaree();
    this.viv = ltViv();
    const x = this.T * 2 - 1;
    this.n = (x < 0 ? x * 0.052 : x * 0.022) * this.viv;
    this.U.value = this.n / R;
  }

  lieux() {
    this.E = [];
    const C = [],
      ex = [
        bordDeMer.on && bordDeMer.c,
        mangrove.on && mangrove.c,
        grandsFonds.on && grandsFonds.c,
        feuEtRepousse.on && feuEtRepousse.c
      ].filter(Boolean);
    for (let i = 0; i < 2600; i++) {
      const y = 1 - (2 * (i + 0.5)) / 2600,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996323;
      if (Math.abs(y) > 0.8) continue;
      const q = new V3(Math.cos(a) * r, y, Math.sin(a) * r),
        h = Planete.altitude(q);
      if (
        h > 0.003 ||
        h < -0.003 ||
        Planete.estPolaire(q) ||
        Planete.estGelee(q) ||
        Planete.estMouille(q, 0.03) ||
        ex.some(c => c && Sphere.distance(c, q) < 0.24)
      )
        continue;
      const g = new V3();
      for (let k = 0; k < 12; k++) {
        const x = Sphere.decaler(q, 0.06, k * 0.5236, _ltA);
        g.addScaledVector(_ltB.copy(x).sub(q), -clamp(Planete.altitude(x), -0.03, 0.03));
      }
      g.addScaledVector(q, -g.dot(q));
      if (g.lengthSq() < 1e-12) continue;
      g.normalize();
      const S = { c: q, e: g, f: new V3().crossVectors(q, g).normalize() };
      if (
        Planete.altitude(ltQ(S, 1.1, 0, _ltA)) > -0.012 ||
        Planete.altitude(ltQ(S, -0.6, 0, _ltA)) < 0.003 ||
        Planete.altitude(ltQ(S, 2, 0, _ltA)) > -0.012
      )
        continue;
      /* la largeur que la mer découvre */
      let w = 0;
      for (let s = -0.3; s < 1.3; s += 0.1) {
        const h = Planete.altitude(ltQ(S, s, 0, _ltA));
        if (h < 0.001 && h > -0.0052) w += 0.1;
      }
      if (w > 0.15) C.push([w - (Planete.estDesert(q) ? 0.2 : 0), S]);
    }
    C.sort((a, b) => b[0] - a[0]);
    for (const [, S] of C) if (this.E.length < 5 && this.E.every(o => Sphere.distance(o.c, S.c) > 0.45)) this.E.push(S);
    this.on = this.E.length > 0;
  }

  /* où est l'eau, le long de la grève, pour chaque niveau */
  peupler(S) {
    S.D = [];
    for (let j = 0; j < LTL; j++) {
      const l = ((j / (LTL - 1)) * 2 - 1) * LTW,
        row = [];
      for (const v of LTV) {
        let s = -0.8;
        for (; s < 1.7; s += 0.03) if (R * Planete.altitude(ltQ(S, s, l, _ltA)) < v) break;
        row.push(s);
      }
      S.D.push(row);
    }
    const at = (n, l) => ltBord(S, n, l),
      an = R / R;
    S.M = [-0.55, 0.5].map((l, i) => {
      const p = ltQ(S, at(-0.02, l), l);
      return {
        p,
        h: Sphere.capAuHasard(p),
        s: rnd(0.9, 1.2),
        i,
        P: Array.from({ length: 3 }, (_, k) => ({ a: k * 2, v: rnd(0.4, 0.9), ph: rnd(0, 9) }))
      };
    });
    S.X = Array.from({ length: LTN.et }, (_, i) => {
      const l = rnd(-1.3, 1.3),
        m = i < 4 && S.M[i % 2],
        p = m ? Sphere.decaler(m.p, 0.009 * m.s, i * 2.2, new V3()) : ltQ(S, at(rnd(-0.05, -0.016), l), l);
      return {
        p,
        h: Sphere.capAuHasard(p),
        s: rnd(0.7, 1.25),
        c: pick(['#ff7a2e', '#e8503a', '#a05ac8', '#ffa83e', '#ff9ab0']),
        y: m ? 0.008 : 0,
        ph: rnd(0, 9)
      };
    });
    S.A = Array.from({ length: 6 }, (_, i) => {
      const m = S.M[i % 2],
        p = Sphere.decaler(m.p, (i < 4 ? 0.0085 : 0.0155) * m.s, i * 1.9 + 1, new V3());
      return {
        p,
        h: Sphere.capAuHasard(p),
        s: rnd(1, 1.35),
        k: 0,
        y: i < 4 ? 0.003 : 0.012,
        dans: i < 4,
        c: pick(['#ffb0c0', '#c8f0a0', '#ffd0a0']),
        ph: rnd(0, 9)
      };
    });
    S.G = Array.from({ length: LTN.al }, (_, i) => {
      const l = i < 6 ? 0 : rnd(-1.45, 1.45),
        m = S.M[i % 2],
        p = i < 6 ? Sphere.decaler(m.p, 0.0165 * m.s, i * 1.1, new V3()) : ltQ(S, at(rnd(-0.055, -0.02), l), l);
      return { p, h: Sphere.capAuHasard(p), s: rnd(0.8, 1.5), k: 0, ph: rnd(0, 9) };
    });
    S.O = Array.from({ length: LTN.ou }, (_, i) => {
      const l = rnd(-1.3, 1.3),
        m = i < 3 && S.M[i % 2],
        p = m ? Sphere.decaler(m.p, 0.0125 * m.s, i * 2.6 + 0.8, new V3()) : ltQ(S, at(rnd(-0.056, -0.04), l), l);
      return { p, h: Sphere.capAuHasard(p), s: rnd(0.8, 1.2), y: m ? 0.01 : 0 };
    });
    S.K = Array.from({ length: LTN.co }, () => {
      const l = rnd(-1.5, 1.5),
        p = ltQ(S, at(rnd(-0.03, 0.02), l) + rnd(-0.03, 0.03), l);
      return { p, h: Sphere.capAuHasard(p), s: rnd(0.7, 1.4), c: pick(['#ffffff', '#ffe0d0', '#f8d8e8', '#e8e0d0']) };
    });
    S.C = Array.from({ length: LTN.cr }, (_, i) => {
      const l = rnd(-1.3, 1.3),
        p = ltQ(S, at(rnd(-0.04, -0.006), l), l);
      return new Crabe({
        i,
        t0: p.clone(),
        p: p.clone(),
        vp: p.clone(),
        h: Sphere.capAuHasard(p),
        dir: Sphere.capAuHasard(p),
        k: 0,
        t: rnd(0, 5),
        st: 'trou',
        sc: rnd(0.85, 1.35),
        ph: rnd(0, 9),
        sa: 0,
        peur: 0,
        moving: 0
      });
    });
    S.B = Array.from({ length: LTN.be }, (_, i) => {
      const l = -0.5 + i * 0.075 + rnd(-0.02, 0.02);
      const p = ltQ(S, at(this.n, l) - 0.06, l);
      return {
        i,
        l,
        l0: l,
        s: at(this.n, l) - 0.06,
        m: rnd(0.015, 0.075),
        p,
        vp: p.clone(),
        h: S.f.clone(),
        y: 0,
        w: 0,
        v: 0,
        pi: 0,
        t: rnd(0, 2),
        ph: rnd(0, 9),
        al: 0
      };
    });
    S.dir = 1;
    S.bl = 0;
    S.fly = 0;
    S.ft = rnd(20, 40);
    S.U = [0, 1].map(i => {
      const l = i ? 1.05 : -1.1,
        p = ltQ(S, at(-0.02, l), l);
      return new Courlis({ i, l, p, vp: p.clone(), h: Sphere.capAuHasard(p), t: rnd(1, 4), tg: null, st: 'marche', w: 0, hd: 0 });
    });
    S.ok = 1;
  }

  recommencerLt() {
    Object.assign(this, { on: 0, E: [], S: null, st: {}, vu: {}, h: 0 });
    for (const m of ltAll) m.count = 0;
    this.niveau();
  }

  mot() {
    const b = this.T < 0.35,
      m = bmMont();
    return (
      (b ? 'La mer est basse' : this.T > 0.65 ? 'La mer est haute' : m ? 'La mer monte' : 'La mer descend') +
      (this.viv > 0.9
        ? '. Grande marée : la lune tire de toutes ses forces'
        : this.viv < 0.65
          ? '. Petite marée : la lune est à moitié'
          : '')
    );
  }
}
const littoral = new Littoral();
const _ltA = new V3(),
  _ltB = new V3(),
  _ltC = new V3(),
  _ltM = new THREE.Matrix4(),
  _ltK = new THREE.Color();

/* le niveau de la mer, en unités du monde : vives-eaux quand la lune est pleine ou nouvelle */
const ltViv = () => 0.55 + 0.45 * Math.abs(Math.cos((heureDuMonde / 90 / 8) * TAU));

waterMat.needsUpdate = true;
/* ---------- ceux de l'estran ---------- */
const ltPatte = (k, i) => {
  const z = 0.012 - i * 0.011,
    a = Forme.branche(Forme.point(k * 0.016, 0.015, z * 0.7), Forme.point(k * 0.033, 0.021, z * 1.5), 0.0026, 0.0022, '#d0663a'),
    b = Forme.branche(Forme.point(k * 0.033, 0.021, z * 1.5), Forme.point(k * 0.044, 0.001, z * 2), 0.0021, 0.0009, '#a84a2a');
  return [a, b];
};
const ltCra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.021, 10, 7), '#e0703e', Forme.place(0, 0.016, 0, 1.15, 0.55, 0.82)],
    [Forme.sphere(0.015, 8, 5), '#f0906a', Forme.place(0, 0.021, -0.001, 1.05, 0.5, 0.75)],
    ...[1, -1].flatMap(k => [
      ...[0, 1, 2].flatMap(i => ltPatte(k, i)),
      Forme.branche(Forme.point(k * 0.015, 0.016, 0.012), Forme.point(k * 0.024, 0.017, 0.026), 0.0034, 0.0032, '#d0663a'),
      [Forme.sphere(0.0088, 7, 5), '#f08a56', Forme.place(k * 0.021, 0.019, 0.033, 0.8, 0.72, 1.2)],
      [Forme.cone(0.0034, 0.011, 5), '#ffd8c0', Forme.place(k * 0.0235, 0.021, 0.043, 1, 1, 1, 1.5)],
      [Forme.cone(0.003, 0.01, 5), '#ffd8c0', Forme.place(k * 0.0185, 0.0185, 0.043, 1, 1, 1, 1.5)],
      [Forme.cylindre(0.0011, 0.0011, 0.008, 4), '#a84a2a', Forme.place(k * 0.007, 0.028, 0.014)],
      [Forme.sphere(0.0027, 6, 4), '#1d1a20', Forme.place(k * 0.007, 0.033, 0.014)]
    ])
  ]),
  LTN.cr,
  0.0018
);
/* le goémon : couché quand la mer est partie, debout dans l'eau */
const ltAlg = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4,
        l = 0.05 + 0.012 * (i % 4),
        c = ['#6d7a2e', '#8a8a34', '#566b2a'][i % 3];
      return [
        Forme.branche(
          Forme.point(Math.cos(a) * 0.006, 0, Math.sin(a) * 0.006),
          Forme.point(Math.cos(a) * l * 0.55, l * 0.7, Math.sin(a) * l * 0.55),
          0.0048,
          0.0055,
          c
        ),
        Forme.branche(
          Forme.point(Math.cos(a) * l * 0.55, l * 0.7, Math.sin(a) * l * 0.55),
          Forme.point(Math.cos(a + 0.3) * l, l * 1.05, Math.sin(a + 0.3) * l),
          0.0055,
          0.0008,
          c
        ),
        [Forme.sphere(0.0052, 6, 4), '#98943c', Forme.place(Math.cos(a) * l * 0.5, l * 0.66, Math.sin(a) * l * 0.5, 1, 0.8, 1)]
      ];
    }).flat()
  ),
  LTN.al,
  0.0018
);
const ltEto = Forme.enNombreAvecContour(Forme.assembler(bmEto.geometry.userData.parts), LTN.et, 0.002),
  ltAne = Forme.enNombreAvecContour(Forme.assembler(bmAne.geometry.userData.parts), 6, 0.002),
  ltTen = Forme.enNombreAvecContour(Forme.assembler(bmTen.geometry.userData.parts), 6, 0.0015);
const ltOur = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.013, 9, 6), '#5a3a6a', Forme.place(0, 0.008, 0, 1, 0.75, 1)],
    ...Array.from({ length: 22 }, (_, i) => {
      const y = 1 - i / 24,
        r = Math.sqrt(1 - Math.min(1, y * y)),
        a = i * 2.4;
      return Forme.branche(
        Forme.point(Math.cos(a) * r * 0.01, 0.008 + y * 0.007, Math.sin(a) * r * 0.01),
        Forme.point(Math.cos(a) * r * 0.026, 0.008 + y * 0.024, Math.sin(a) * r * 0.026),
        0.0013,
        0.0004,
        '#7a5490'
      );
    })
  ]),
  LTN.ou,
  0.0012
);
const ltCoq = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.011, 9, 5), '#fff2e0', Forme.place(0, 0.003, 0, 1, 0.42, 0.86)],
    ...[-2, -1, 0, 1, 2].map(i =>
      Forme.branche(Forme.point(i * 0.001, 0.0062, -0.007), Forme.point(i * 0.0042, 0.0042, 0.0078), 0.0011, 0.0009, '#f0c8a8')
    )
  ]),
  LTN.co,
  0.0012
);
const ltMar = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.15, 0.17, 0.03, 13), '#a89a84', Forme.place(0, -0.013, 0)],
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 0.571;
      return [
        Forme.sphere(0.034 + 0.008 * (i % 3), 7, 5),
        ['#a0968c', '#8a8078', '#746a62'][i % 3],
        Forme.place(Math.cos(a) * 0.15, 0.008, Math.sin(a) * 0.15, 1.1, 0.6, 0.95, 0, i)
      ];
    }),
    ...Array.from({ length: 6 }, (_, i) => [
      Forme.sphere(0.016, 6, 4),
      i % 2 ? '#5f8a3e' : '#7a9a48',
      Forme.place(Math.cos(i * 1.05 + 0.3) * 0.152, 0.026, Math.sin(i * 1.05 + 0.3) * 0.152, 1.3, 0.4, 1.1)
    ])
  ]),
  3,
  0.004
);
const ltEau = Forme.enNombre(
    new THREE.CylinderGeometry(0.135, 0.135, 0.003, 20),
    3,
    new THREE.MeshBasicMaterial({ color: '#8adbe8', transparent: true, opacity: 0.45, depthWrite: false })
  ),
  ltPoi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.006, 7, 5), '#ffb04a', Forme.place(0, 0, 0, 0.6, 0.8, 1.7)],
      [Forme.cone(0.005, 0.008, 4), '#ff8a3a', Forme.place(0, 0, -0.0125, 0.4, 1, 1, 1.57)]
    ]),
    6,
    0.001
  );
/* le bécasseau : le dos perle, le ventre blanc, un bec et des pattes noirs ; le courlis : un bec long comme un sourire à l'envers */
const ltBec = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.018, 9, 7), '#c8c0b4', Forme.place(0, 0.034, -0.003, 0.9, 0.88, 1.35)],
    [Forme.sphere(0.0165, 8, 6), '#ffffff', Forme.place(0, 0.03, 0.001, 0.92, 0.86, 1.25)],
    [Forme.sphere(0.0125, 8, 6), '#d4ccc0', Forme.place(0, 0.05, 0.017)],
    [Forme.sphere(0.0105, 7, 5), '#ffffff', Forme.place(0, 0.047, 0.0205)],
    Forme.branche(Forme.point(0, 0.048, 0.028), Forme.point(0, 0.045, 0.046), 0.0021, 0.001, '#1d1a20'),
    [Forme.cone(0.009, 0.024, 5), '#8a8078', Forme.place(0, 0.036, -0.031, 1, 1, 0.4, -1.75)],
    ...[1, -1].map(k => [Forme.sphere(0.0022, 5, 4), '#1d1a20', Forme.place(k * 0.0095, 0.0525, 0.0225)]),
    ...[1, -1].map(k => [Forme.sphere(0.0135, 7, 5), '#a8a092', Forme.place(k * 0.0125, 0.037, -0.007, 0.34, 0.62, 1.35)])
  ]),
  LTN.be,
  0.0022
);
const ltJam = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0.022, 0), Forme.point(0, 0.002, 0.001), 0.0014, 0.0011, '#1d1a20'),
    Forme.branche(Forme.point(0, 0.002, 0), Forme.point(0, 0.001, 0.008), 0.0011, 0.0007, '#1d1a20')
  ]),
  LTN.be * 2,
  0.0009
);
const ltVol = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.06, 0.004, 0.026), '#a8a092', Forme.place(0.032, 0, 0)]]),
    LTN.be,
    0.0016
  ),
  ltVog = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.06, 0.004, 0.026), '#a8a092', Forme.place(-0.032, 0, 0)]]),
    LTN.be,
    0.0016
  );
const ltCou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.027, 9, 7), '#b89a72', Forme.place(0, 0.078, -0.004, 0.86, 0.9, 1.4)],
    [Forme.sphere(0.02, 8, 6), '#efe2c8', Forme.place(0, 0.07, 0.002, 0.86, 0.8, 1.25)],
    [Forme.cone(0.012, 0.034, 5), '#9a7c58', Forme.place(0, 0.08, -0.046, 1, 1, 0.4, -1.7)],
    ...[1, -1].map(k => [Forme.sphere(0.019, 7, 5), '#8f7450', Forme.place(k * 0.016, 0.082, -0.01, 0.32, 0.62, 1.45)]),
    ...[1, -1].flatMap(k => [
      Forme.branche(Forme.point(k * 0.009, 0.058, -0.002), Forme.point(k * 0.009, 0.03, -0.006), 0.0022, 0.002, '#8a94a4'),
      Forme.branche(Forme.point(k * 0.009, 0.03, -0.006), Forme.point(k * 0.009, 0.001, 0.002), 0.002, 0.0016, '#8a94a4'),
      Forme.branche(Forme.point(k * 0.009, 0.001, 0), Forme.point(k * 0.009, 0.001, 0.014), 0.0016, 0.0009, '#8a94a4')
    ])
  ]),
  2,
  0.0028
);
const ltCot = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.034, 0.012), 0.0085, 0.0068, '#c4a880'),
    [Forme.sphere(0.0122, 8, 6), '#b89a72', Forme.place(0, 0.042, 0.017, 0.92, 0.95, 1.1)],
    Forme.branche(Forme.point(0, 0.042, 0.027), Forme.point(0, 0.037, 0.05), 0.0026, 0.0021, '#5a4634'),
    Forme.branche(Forme.point(0, 0.037, 0.05), Forme.point(0, 0.024, 0.068), 0.0021, 0.0009, '#5a4634'),
    ...[1, -1].map(k => [Forme.sphere(0.0023, 5, 4), '#1d1a20', Forme.place(k * 0.0098, 0.045, 0.0215)])
  ]),
  2,
  0.0024
);
const ltAll = [ltCra, ltAlg, ltEto, ltAne, ltTen, ltOur, ltCoq, ltMar, ltEau, ltPoi, ltBec, ltJam, ltVol, ltVog, ltCou, ltCot];
/* ---------- les lieux : les grèves les plus douces, trouvées sans rien changer à la planète ---------- */
const ltQ = (S, s, l, o = new V3()) =>
    o
      .copy(S.c)
      .addScaledVector(S.e, s / R)
      .addScaledVector(S.f, l / R)
      .normalize(),
  ltSol = p => R * (1 + Planete.altitude(p));

const LTL = 11,
  LTV = [-0.056, -0.036, -0.018, 0, 0.024],
  LTW = 1.5;

function ltBord(S, n, l) {
  const x = clamp((l / LTW + 1) / 2, 0, 1) * (LTL - 1),
    j = Math.min(LTL - 2, Math.floor(x)),
    f = x - j;
  let v = 0;
  while (v < LTV.length - 2 && n > LTV[v + 1]) v++;
  const u = clamp((n - LTV[v]) / (LTV[v + 1] - LTV[v]), 0, 1),
    g = r => r[v] + (r[v + 1] - r[v]) * u;
  return g(S.D[j]) * (1 - f) + g(S.D[j + 1]) * f;
}
/* la vague qui monte et se retire : une longue respiration, jamais tout à fait la même */
const ltVague = (l, t) => 0.05 * Math.sin(t * 0.95 + l * 1.3) + 0.022 * Math.sin(t * 1.9 - l * 2.1);

function ltEnvole(S, f = 3.4) {
  S.fly = f;
  Sons.bruit('flap', S.B[0].p);
  S.bl += S.dir * 0.3;
  S.bl = clamp(S.bl, -0.5, 0.9);
  if (S.c.dot(contemplation.vc) > 0.97) littoral.noter('ltenvol', S.B[0].p);
}

const _zb2 = new THREE.Matrix4(),
  _vjM = new THREE.Matrix4(),
  _vjT = (x, y, z) => _vjM.makeTranslation(x, y, z);
function ltFin() {
  for (const m of ltAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

littoral.brancher();
