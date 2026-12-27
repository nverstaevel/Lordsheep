class VieDesManchots {
  C = null;
  F = [];
  seals = [];
  st = { jump: 0, fish: 0, feed: 0, trips: 0, relay: 0 };

  commencer() {
    this.C = null;
    this.F = [];
    this.seals = [];
    this.st = { jump: 0, fish: 0, feed: 0, trips: 0, relay: 0 };
    let E = pgEdge();
    if (!E) return;
    /* pas de mer au bord de la glace : on creuse une petite baie */
    for (let k = 0; k < 14 && !(E.w >= 9 && E.ic >= 5); k++) {
      for (const [y, d] of [
        [0.83, 0],
        [0.86, 0.1],
        [0.86, -0.1],
        [0.895, 0]
      ]) {
        const q = E.at(y, d);
        if (Planete.altitude(q) > (y > 0.88 ? -0.004 : -0.035)) terraform(q, -0.03);
      }
      let w = 0,
        ic = 0;
      for (const d of [-0.12, 0, 0.12]) {
        for (const y of [0.868, 0.85, 0.83, 0.81]) if (Planete.altitude(E.at(y, d)) < -0.02) w++;
        for (const y of [0.89, 0.9, 0.915]) if (Planete.altitude(E.at(y, d)) <= NIVEAU_DES_TERRES) ic++;
      }
      E.w = w;
      E.ic = ic;
    }
    const C = (this.C = {
      edge: E.at(0.8875),
      sea: E.at(0.838),
      home: E.at(0.938),
      E,
      S: [],
      want: 0,
      st: 'col',
      t: 0,
      ph: 0,
      wind: null,
      hud: 0,
      relT: 4,
      fear: 0
    });
    C.out = C.sea.clone().addScaledVector(C.edge, -C.sea.dot(C.edge)).normalize();
    C.tan = C.edge.clone().cross(C.out).normalize();
    for (let i = 0; i < colonieDeManchots.n + colonieDeManchots.petits; i++) {
      const kid = i >= colonieDeManchots.n,
        p = Sphere.autourDe(C.home, 0.05, estSurLaBanquise, 20) || C.home.clone();
      const e = new Manchot({
        kind: 'peng',
        p,
        head: Sphere.capAuHasard(p),
        hc: C.home,
        ok: estSurLaBanquise,
        kid,
        st: 'col',
        t: rnd(0, 6),
        e: kid ? rnd(0.3, 0.7) : i < 4 ? rnd(0.3, 0.45) : rnd(0.45, 1),
        id: i,
        ph: rnd(0, 9),
        sc: kid ? 1.05 : rnd(1.48, 1.62),
        al: 0,
        k: 0,
        thr: Math.random()
      });
      C.S.push(e);
      contemplation.walkers.push(e);
    }
    for (let i = 0; i < colonieDeManchots.banc; i++)
      this.F.push({ p: Sphere.autourDe(C.sea, 0.05, pgSea, 20) || C.sea.clone(), h: Sphere.capAuHasard(C.sea), ph: rnd(0, 9), t: 0 });
    for (let i = 0; i < 2; i++) {
      const p = Sphere.decaler(C.edge, 0.012, 0, new V3());
      p.copy(C.edge)
        .addScaledVector(C.tan, (i ? 1 : -1) * (0.165 + i * 0.02))
        .addScaledVector(C.out, -0.022)
        .normalize();
      this.seals.push(
        new Phoque({
          p,
          home: p.clone(),
          head: C.tan.clone().multiplyScalar(i ? -1 : 1),
          st: 'ice',
          t: rnd(12, 40),
          ph: rnd(0, 9),
          k: 0,
          id: i,
          r: 0
        })
      );
    }
  }

  vivrePoissons(dt, C) {
    this.fc = this.fc || C.sea.clone();
    if ((this.fT = (this.fT || 0) - dt) <= 0) {
      this.fT = rnd(9, 16);
      this.ft = Sphere.autourDe(C.sea, 0.045, pgSea, 20) || C.sea.clone();
    }
    if (this.fc.dot(C.sea) < 0.98) this.fc.copy(C.sea);
    this.fc.lerp(this.ft, dt * 0.12).normalize();
    const W = [...C.S.filter(e => e.st === 'nage'), ...this.seals.filter(s => s.st !== 'ice')];
    for (const f of this.F) {
      if (f.t > 0) {
        if ((f.t -= dt) <= 0) f.p.copy(Sphere.autourDe(this.fc, 0.02, pgSea, 10) || this.fc);
        continue;
      }
      _v5.copy(this.fc).sub(f.p);
      const d = _v5.length();
      _v5.multiplyScalar(d > 0.012 ? 14 : 2).addScaledVector(_zt.copy(f.p).cross(this.fc).normalize(), 0.16);
      let sp = 0.011;
      for (const w of W) {
        const a = Sphere.distance(w.p, f.p);
        if (a < 0.032) {
          _v5.addScaledVector(_zt.copy(f.p).sub(w.p).normalize(), 1.6 * (1 - a / 0.032));
          sp = 0.0245;
        }
      }
      f.h
        .addScaledVector(_v5, dt * 9)
        .addScaledVector(Sphere.capAuHasard(f.p), dt * 1.2)
        .addScaledVector(f.p, -f.p.dot(f.h))
        .normalize();
      _zb
        .copy(f.p)
        .addScaledVector(f.h, sp * dt)
        .normalize();
      if (pgSea(_zb)) f.p.copy(_zb);
      else f.h.copy(_zt.copy(C.sea).sub(f.p).addScaledVector(f.p, -f.p.dot(_zt)).normalize());
    }
  }

  /* --- les phoques : la sieste, la baignade, la chasse aux poissons (et une frousse pour les manchots) --- */
  vivrePhoques(dt, C) {
    for (const s of this.seals) {
      s.seal = 1;
      s.moving = 0;
      s.t -= dt;
      const night = !pgDay(s.p);
      if (s.st === 'ice') {
        s.g = Math.max(0, (s.g || 0) - dt);
        if (!night && s.g <= 0 && Math.random() < dt * 0.12) {
          s.g = 2.4;
          s.gk = Math.random() < 0.5 ? 'up' : 'scr';
          if (Math.random() < 0.3) Sons.bruit('seal', s.p);
        }
        if (s.t <= 0 && !night) {
          s.st = 'rampe';
          s.tg = C.edge.clone().addScaledVector(C.tan, _zt.copy(s.home).sub(C.edge).dot(C.tan)).addScaledVector(C.out, 0.004).normalize();
        }
        continue;
      }
      if (s.st === 'rampe') {
        if (Sphere.distance(s.p, s.tg) < 0.004) {
          s.st = 'saut';
          s.k = 0;
          s.from = s.p.clone();
          s.to = s.p.clone().addScaledVector(C.out, 0.04).normalize();
        } else pgGo(s, s.tg, 0.007, dt);
        continue;
      }
      if (s.st === 'saut' || s.st === 'sort') {
        s.k += dt / (s.st === 'saut' ? 0.7 : 1.1);
        Animal.orienter(s, s.to, 1);
        s.p.copy(s.from).lerp(s.to, Math.min(1, s.k)).normalize();
        if (s.k >= 1) {
          if (s.st === 'saut') {
            s.st = 'nage';
            s.t = rnd(28, 45);
            s.eat = 0;
            pgPlouf(s.p, 1.4);
          } else {
            s.st = 'monte';
          }
        }
        continue;
      }
      if (s.st === 'monte') {
        if (Sphere.distance(s.p, s.home) < 0.004) {
          s.st = 'ice';
          s.t = rnd(50, 95);
          s.fishy = 0;
        } else pgGo(s, s.home, 0.006, dt);
        continue;
      }
      /* dans l'eau */
      const pg = C.S.filter(e => e.st === 'nage'),
        hunt = s.st === 'chasse';
      if (!hunt && pg.length > 1 && !s.hd && Math.random() < dt * 0.1) {
        s.st = 'chasse';
        s.hT = rnd(5, 8);
        s.hd = 1;
      }
      if (hunt && ((s.hT -= dt) <= 0 || !pg.length)) s.st = 'nage';
      let tx = null,
        v = 0.02;
      if (s.st === 'chasse') {
        tx = Sphere.plusProcheParmi(pg, s.p, 1.2);
        tx = tx && tx.p;
        v = 0.034;
      } else if (s.t <= 0 || night) {
        tx = _v5b.copy(C.edge).addScaledVector(C.tan, _zt.copy(s.home).sub(C.edge).dot(C.tan)).addScaledVector(C.out, 0.03).normalize();
        if (Sphere.distance(s.p, tx) < 0.011) {
          s.st = 'sort';
          s.k = 0;
          s.from = s.p.clone();
          s.to = tx.clone().addScaledVector(C.out, -0.048).normalize();
          s.hd = 0;
          pgPlouf(s.p, 1.2);
          continue;
        }
      } else {
        const f = Sphere.plusProcheParmi(
          this.F.filter(f => !(f.t > 0)),
          s.p,
          0.5
        );
        if (f && s.eat < 2) {
          tx = f.p;
          v = 0.03;
          if (Sphere.distance(f.p, s.p) < 0.012) {
            f.t = rnd(16, 28);
            s.eat++;
            contemplation.evenement('sealfish', s.p);
            Carnet.remarquer('sealfish', s.p);
          }
        } else {
          s.w = (s.w || 0) + dt * 0.35;
          tx = Sphere.decaler(C.sea, 0.04, s.w + s.id * 3, _v5b);
          v = 0.016;
        }
      }
      if (s.ev > 0) {
        s.ev -= dt;
        tx = C.sea;
      }
      if (tx) {
        _zt.copy(tx).addScaledVector(s.p, -s.p.dot(tx));
        if (_zt.lengthSq() > 1e-12) s.head.lerp(_zt.normalize(), Math.min(1, dt * 2));
      }
      s.head.addScaledVector(s.p, -s.p.dot(s.head)).normalize();
      _zb
        .copy(s.p)
        .addScaledVector(s.head, v * dt)
        .normalize();
      if (Planete.altitude(_zb) < 0) s.p.copy(_zb);
      else {
        s.ev = 2.5;
        betes.tournerVers(s, C.sea, dt * 5);
        let ok = 0;
        for (const a of [0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) {
          offsetTo(s.p, s.head, a, v * dt, _zb);
          if (Planete.altitude(_zb) < 0) {
            ok = 1;
            break;
          }
        }
        if (!ok)
          _zb
            .copy(s.p)
            .addScaledVector(s.head, v * dt)
            .normalize();
        s.p.copy(_zb);
      }
      s.moving = 1;
    }
  }
}
var vieDesManchots = new VieDesManchots();
