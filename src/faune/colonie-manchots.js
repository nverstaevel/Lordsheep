/* ================= v63 : la colonie de manchots =================
   La faim commande. À trois ou quatre affamés, une file se forme et marche vers le bord de la banquise. Là, personne ne veut plonger le premier (un phoque ?) :
   chacun attend que d'autres sautent, puis tout le monde saute (seuil de Granovetter). Ils pêchent, jaillissent sur la glace, rentrent, et nourrissent les petits.
   La nuit et dans le blizzard, ils font la tortue : ceux qui prennent le vent font le tour pour s'abriter derrière les autres (Zitterbart, Gerum). */
class Manchot extends Animal {
  sauterALEau(to, st, dur) {
    this.st = st;
    this.k = 0;
    this.dur = dur;
    this.from = this.p.clone();
    this.to = to;
    Animal.orienter(this, to, 1);
  }

  nourrirLePetit(c) {
    this.act = 'feed';
    this.ch = c;
    this.t = 3.2;
    c.act = 'fed';
    c.fed = 3.2;
  }

  raconterSonHistoire() {
    return this.kid
      ? this.act === 'beg'
        ? 'Le petit réclame, le bec en l’air'
        : this.act === 'fed'
          ? 'Le petit mange, enfin'
          : 'Un petit manchot, tout en duvet'
      : {
          file: 'En file indienne vers la mer',
          bord: 'Au bord de la glace : qui saute le premier ?',
          saut: 'Il s’est lancé !',
          nage: 'Sous l’eau, le manchot vole',
          sort: 'Il jaillit sur la glace',
          retour: 'Il rentre, le ventre plein'
        }[this.st] ||
          {
            spirale: 'Dans la spirale : chacun passe au chaud, puis reprend sa part de vent',
            tortue: 'Serrés les uns contre les autres, chacun son tour au vent',
            feed: 'Il partage sa pêche avec le petit',
            preen: 'Il lisse ses plumes',
            call: 'Il salue son voisin'
          }[this.act] ||
          'Un manchot, très digne';
  }

  /* le coin de glace de chacun, pour un moment */
  allerVersSonBut(C) {
    if (this.kid) return Sphere.autourDe(C.home, 0.05, pgIce, 12) || C.home.clone();
    if (!this.coin || (this.cn = (this.cn || 0) - 1) < 0) {
      this.cn = Math.floor(rnd(3, 8));
      const g = this.id >> 1,
        seul = Math.random() < 0.28;
      let q = null;
      for (let i = 0; i < 14 && !q; i++) {
        const a = seul ? rnd(0, TAU) : g * 2.4 + C.home.x * 9 + Math.floor(heureDuMonde / 40) * 0.9 + (i ? rnd(-0.8, 0.8) : 0),
          d = seul ? rnd(0.12, 0.24) : 0.055 + 0.1 * ((g * 0.618) % 1) + (i ? rnd(-0.03, 0.03) : 0),
          x = Sphere.decaler(C.home, d, a, new V3());
        if (pgIce(x)) q = x;
      }
      this.coin = q || C.home.clone();
    }
    return Sphere.autourDe(this.coin, 0.022, pgIce, 10) || this.coin.clone();
  }
}
class Phoque extends Animal {}
class ColonieDeManchots {
  n = SUR_TELEPHONE ? 15 : 22;
  petits = SUR_TELEPHONE ? 3 : 4;
  faim = 520;
  appel = 0.5;
  quorum = 3;
  marche = 0.0085;
  glisse = 0.017;
  nage = 0.036;
  prise = 0.34;
  courage = 0.02;
  suivre = 0.55;
  banc = 16;
  serre = 0.0245;

  nager(e, C, seal, cold, dt) {
    if (e.leap >= 0) {
      e.leap += dt / 0.7;
      if (e.leap >= 1) {
        e.leap = -1;
        pgPlouf(e.p, 0.5);
      }
    }
    let tx = null,
      fast = 1;
    const near = seal && Sphere.distance(seal.p, e.p) < 0.06;
    if (near) {
      e.pan = 2.5;
      if (C.fear <= 0) {
        C.fear = 40;
        contemplation.evenement('pengseal', e.p);
        Carnet.remarquer('pengseal', e.p);
      }
    }
    e.pan = Math.max(0, (e.pan || 0) - dt);
    const go = e.e > 0.93 || cold || e.pan > 0 || (e.nb || 0) >= 4;
    if (go) {
      const q = _v5b
        .copy(C.edge)
        .addScaledVector(C.tan, ((e.id % 7) - 3) * 0.025)
        .addScaledVector(C.out, 0.026)
        .normalize();
      tx = q;
      fast = e.pan > 0 ? 1.7 : 1.15;
      if (Sphere.distance(e.p, q) < 0.009) {
        const to = q.clone().addScaledVector(C.out, -0.047).normalize();
        if (pgIce(to)) {
          pgPlouf(e.p, 0.8);
          e.sauterALEau(to, 'sort', 0.85);
          contemplation.evenement('pengout', e.p);
          Carnet.remarquer('pengout', e.p);
          e.pan = 0;
          return;
        }
      }
    } else {
      if (!e.f || e.f.t > 0) {
        let b = null,
          bd = -1;
        for (const f of vieDesManchots.F) {
          if (f.t > 0) continue;
          const d = f.p.dot(e.p) + rnd(0, 0.0006);
          if (d > bd) {
            bd = d;
            b = f;
          }
        }
        e.f = b;
      }
      if (e.f) {
        tx = e.f.p;
        if (Sphere.distance(e.p, e.f.p) < 0.009) {
          e.f.t = rnd(14, 26);
          e.f = null;
          e.e = Math.min(1, e.e + this.prise);
          e.nb++;
          e.gulp = 1;
          vieDesManchots.st.fish++;
          lancerGerbe(0, e.p, ['#dff4ff', '#ffffff'], 3, 0.2, 0.6, 0.5, 0.03, 2);
          contemplation.evenement('pengfish', e.p);
          Carnet.remarquer('pengfish', e.p);
        }
      }
    }
    e.gulp = Math.max(0, (e.gulp || 0) - dt);
    if (tx) {
      _zt.copy(tx).addScaledVector(e.p, -e.p.dot(tx));
      if (_zt.lengthSq() > 1e-12) e.head.lerp(_zt.normalize(), Math.min(1, dt * (go ? 4 : 3.2)));
    }
    for (const o of C.S)
      if (o !== e && o.st === 'nage') {
        const d = Sphere.distance(o.p, e.p);
        if (d < 0.038) {
          _zt.copy(e.p).sub(o.p).normalize();
          e.head.addScaledVector(_zt, dt * 7 * (1 - d / 0.038));
          if (d < 0.027) {
            _zb
              .copy(e.p)
              .addScaledVector(_zt, (0.027 - d) * Math.min(1, dt * 3))
              .normalize();
            if (Planete.altitude(_zb) < -0.005) e.p.copy(_zb);
          }
        }
      }
    const ah = _zt.copy(e.p).addScaledVector(e.head, 0.02).normalize();
    if (!pgSea(ah) && !go) {
      _zt.copy(C.sea).sub(e.p);
      e.head.addScaledVector(_zt.normalize(), dt * 6);
    }
    e.head.addScaledVector(e.p, -e.p.dot(e.head));
    if (e.head.lengthSq() < 1e-8) e.head.copy(Sphere.capAuHasard(e.p));
    e.head.normalize();
    const v = this.nage * fast * (e.leap >= 0 ? 1.15 : 1);
    _zb
      .copy(e.p)
      .addScaledVector(e.head, v * dt)
      .normalize();
    if (Planete.altitude(_zb) < 0.002) e.p.copy(_zb);
    else e.head.lerp(_zt.copy(C.sea).sub(e.p).normalize(), 0.2).normalize();
    e.moving = 1;
    if (e.leap < 0 && Math.random() < dt * (go ? 0.55 : 0.14) && Sphere.distance(e.p, C.edge) > 0.045) {
      e.leap = 0;
      pgPlouf(e.p, 0.4);
    }
  }
}
const colonieDeManchots = new ColonieDeManchots();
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
        p = Sphere.autourDe(C.home, 0.05, pgIce, 20) || C.home.clone();
      const e = new Manchot({
        kind: 'peng',
        p,
        head: Sphere.capAuHasard(p),
        hc: C.home,
        ok: pgIce,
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
        z2Turn(s, C.sea, dt * 5);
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
const PGW = '#f7f5ee',
  PGY = '#f5b52e';
const pgHead = (y, z) => [
  [Forme.sphere(0.05, 10, 8), PGB, Forme.placeSimple(0, y, z, 0.92, 1.02, 1.05)],
  [Forme.sphere(0.022, 8, 6), PGY, Forme.placeSimple(0.034, y - 0.016, z + 0.01, 0.7, 1.25, 1)],
  [Forme.sphere(0.022, 8, 6), PGY, Forme.placeSimple(-0.034, y - 0.016, z + 0.01, 0.7, 1.25, 1)],
  [Forme.cone(0.012, 0.062, 6), '#2a2622', Forme.placeSimple(0, y - 0.002, z + 0.072, 1, 1, 0.8, Math.PI / 2 + 0.12)],
  [Forme.cone(0.0085, 0.045, 5), '#e8853a', Forme.placeSimple(0, y - 0.012, z + 0.064, 1, 1, 0.7, Math.PI / 2 + 0.12)],
  [Forme.sphere(0.0085, 6, 5), '#ffffff', Forme.placeSimple(0.03, y + 0.014, z + 0.036)],
  [Forme.sphere(0.0085, 6, 5), '#ffffff', Forme.placeSimple(-0.03, y + 0.014, z + 0.036)],
  [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(0.033, y + 0.014, z + 0.041)],
  [Forme.sphere(0.006, 5, 4), '#111111', Forme.placeSimple(-0.033, y + 0.014, z + 0.041)]
];
const pgM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.088, 12, 10), PGB, Forme.placeSimple(0, 0.15, 0, 0.92, 1.5, 0.88)],
    [Forme.sphere(0.077, 12, 9), PGW, Forme.placeSimple(0, 0.14, 0.024, 0.86, 1.42, 0.78)],
    [Forme.sphere(0.036, 8, 6), PGY, Forme.placeSimple(0, 0.245, 0.04, 1, 0.6, 0.6)],
    ...pgHead(0.315, 0.008),
    [Forme.boite(0.034, 0.012, 0.055), '#3a3632', Forme.placeSimple(0.034, 0.008, 0.026)],
    [Forme.boite(0.034, 0.012, 0.055), '#3a3632', Forme.placeSimple(-0.034, 0.008, 0.026)],
    [Forme.sphere(0.045, 8, 6), PGB, Forme.placeSimple(0.084, 0.165, -0.004, 0.22, 1.55, 0.62)],
    [Forme.sphere(0.045, 8, 6), PGB, Forme.placeSimple(-0.084, 0.165, -0.004, 0.22, 1.55, 0.62)],
    [Forme.cone(0.026, 0.05, 4), PGB, Forme.placeSimple(0, 0.035, -0.075, 1, 1, 0.5, -2.3)]
  ]),
  colonieDeManchots.n,
  0.009
);
rigUp(pgM, 'BBBHHHHHHHHHLLWWT', { n: [0.25, 0.005], h: [0.29, 0.008], hip: 0.045, t: [0.05, -0.06], tl: 0.04, k: 0.3, w: [0.076, 0.215] });
const pgK = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.088, 11, 9), '#a9adb4', Forme.placeSimple(0, 0.115, 0, 1, 1.2, 0.95)],
    [Forme.sphere(0.07, 9, 7), '#c9ccd2', Forme.placeSimple(0, 0.105, 0.028, 0.9, 1.15, 0.75)],
    [Forme.sphere(0.054, 10, 8), '#23262e', Forme.placeSimple(0, 0.245, 0.008)],
    [Forme.sphere(0.043, 9, 7), PGW, Forme.placeSimple(0, 0.242, 0.022, 0.98, 0.86, 0.82)],
    [Forme.cone(0.01, 0.035, 5), '#2a2622', Forme.placeSimple(0, 0.238, 0.064, 1, 1, 1, Math.PI / 2 + 0.15)],
    ...Forme.yeux(0.022, 0.256, 0.053, 0.007),
    [Forme.boite(0.03, 0.01, 0.045), '#3a3632', Forme.placeSimple(0.03, 0.006, 0.02)],
    [Forme.boite(0.03, 0.01, 0.045), '#3a3632', Forme.placeSimple(-0.03, 0.006, 0.02)],
    [Forme.sphere(0.04, 7, 6), '#9296a0', Forme.placeSimple(0.086, 0.13, 0, 0.3, 1.2, 0.6)],
    [Forme.sphere(0.04, 7, 6), '#9296a0', Forme.placeSimple(-0.086, 0.13, 0, 0.3, 1.2, 0.6)]
  ]),
  colonieDeManchots.petits,
  0.009
);
rigUp(pgK, 'BBHHHHHLLWW', { n: [0.19, 0.005], h: [0.225, 0.008], hip: 0.035, k: 0.2, w: [0.078, 0.175] });
const SEC = '#7f8a96',
  SED = '#5a646f',
  SEL = '#c3cad1';
const slM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.13, 12, 9), SEC, Forme.placeSimple(0, 0.1, 0, 0.95, 0.76, 2)],
    [Forme.sphere(0.115, 10, 8), SEL, Forme.placeSimple(0, 0.075, 0.03, 0.88, 0.62, 1.85)],
    [Forme.sphere(0.078, 10, 8), SEC, Forme.placeSimple(0, 0.15, 0.265, 0.95, 0.95, 1.05)],
    [Forme.sphere(0.05, 9, 7), SEL, Forme.placeSimple(0, 0.13, 0.325, 1, 0.75, 0.8)],
    [Forme.sphere(0.013, 6, 5), '#1c1a1a', Forme.placeSimple(0, 0.147, 0.362, 1.2, 0.8, 0.8)],
    ...Forme.yeux(0.042, 0.172, 0.322, 0.014),
    [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(0.046, 0.178, 0.334)],
    [Forme.sphere(0.004, 4, 3), '#ffffff', Forme.placeSimple(-0.038, 0.178, 0.334)],
    ...[
      [0.05, 0.17, -0.05],
      [-0.06, 0.165, 0.02],
      [0.02, 0.195, 0.06],
      [-0.03, 0.19, -0.12],
      [0.07, 0.14, 0.1]
    ].map(([x, y, z]) => [Forme.sphere(0.019, 6, 4), SED, Forme.placeSimple(x, y, z, 1, 0.3, 1.2)]),
    [Forme.sphere(0.06, 7, 5), SED, Forme.placeSimple(0.13, 0.05, 0.1, 1.1, 0.22, 0.65)],
    [Forme.sphere(0.06, 7, 5), SED, Forme.placeSimple(-0.13, 0.05, 0.1, 1.1, 0.22, 0.65)],
    [Forme.sphere(0.05, 7, 5), SED, Forme.placeSimple(0.04, 0.07, -0.29, 0.8, 0.25, 1.3)],
    [Forme.sphere(0.05, 7, 5), SED, Forme.placeSimple(-0.04, 0.07, -0.29, 0.8, 0.25, 1.3)]
  ]),
  3,
  0.01
);
rigUp(slM, 'S', { hip: 0.3 });
const pgF = Forme.enNombreAvecContour(czFishGeo, colonieDeManchots.banc + 12, 0);
const pgIce = q => Planete.estPolaire(q) && Math.abs(q.y) > POLE + 0.003,
  pgSea = q => Planete.altitude(q) < -0.012 && !Planete.estGelee(q),
  pgDay = p => p.dot(directionDuSoleil) > 0.1;
function pgEdge() {
  let best = null,
    bs = -1;
  for (const sg of [1, -1])
    for (let k = 0; k < 90; k++) {
      const a = (k * TAU) / 90,
        at = (y, d = 0) => {
          const r = Math.sqrt(1 - y * y);
          return new V3(Math.cos(a + d) * r, y * sg, Math.sin(a + d) * r);
        };
      let w = 0,
        ic = 0;
      for (const d of [-0.12, 0, 0.12]) {
        for (const y of [0.868, 0.85, 0.83, 0.81]) if (Planete.altitude(at(y, d)) < -0.02) w++;
        for (const y of [0.89, 0.9, 0.915]) if (Planete.altitude(at(y, d)) <= NIVEAU_DES_TERRES) ic++;
      }
      const sc = w * 2 + ic + (sg > 0 ? 0.2 : 0) + (w >= 9 && ic >= 5 ? 20 : 0);
      if (sc > bs) {
        bs = sc;
        best = { a, sg, at, w, ic };
      }
    }
  return best;
}

function pgSim(dt) {
  const C = vieDesManchots.C;
  if (!C) return;
  const S = C.S,
    day = pgDay(C.home),
    bliz = orages.entrer(C.home, 'blizzard') || orages.entrer(C.edge, 'blizzard'),
    cold = !day || bliz,
    st = vieDesManchots.st;
  C.fear = Math.max(0, C.fear - dt);
  const sealW = vieDesManchots.seals.find(s => s.st === 'nage' || s.st === 'chasse'),
    inW = S.filter(e => e.st === 'nage').length;
  /* l'appel de la mer */
  const hungry = S.filter(e => !e.kid && e.st === 'col' && e.e < colonieDeManchots.appel);
  C.gT = (C.gT || 0) - dt;
  if (!cold && C.gT <= 0 && hungry.length >= colonieDeManchots.quorum) {
    hungry.sort((a, b) => (a.p.dot(C.edge) < b.p.dot(C.edge) ? 1 : -1));
    hungry.slice(0, 8).forEach((e, i) => {
      e.st = 'file';
      e.i = i;
      e.fr = i ? hungry[i - 1] : null;
      e.tg = null;
      e.ft = 0;
      e.slide = 0;
      e.done = false;
      e.slot = C.edge
        .clone()
        .addScaledVector(C.tan, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.0245)
        .normalize();
    });
    C.gT = 30;
    st.trips++;
    contemplation.evenement('pengfile', C.home);
    Carnet.remarquer('pengfile', C.home);
  }
  if (bliz) spSim(C, S, dt);
  else C.spi = null;
  /* la tortue : le plus exposé au vent passe derrière */
  if (cold) {
    const H0 = S.filter(e => e.st === 'col');
    C.hud = Math.min(1, C.hud + dt * 0.1);
    if (!C.wind || (C.wT = (C.wT || 0) - dt) <= 0) {
      C.wT = rnd(60, 100);
      C.wind = Sphere.capAuHasard(C.home);
    }
    if (!C.spi && (C.relT -= dt) <= 0 && C.hud > 0.8 && H0.length > 4) {
      C.relT = rnd(5, 9);
      let b = null,
        bd = -9;
      for (const e of H0) {
        if (e.kid || e.tour) continue;
        const d = _zt.copy(e.p).sub(C.home).dot(C.wind);
        if (d > bd) {
          bd = d;
          b = e;
        }
      }
      if (b) {
        b.tour = 1;
        b.ta = 0;
        st.relay++;
        if (st.relay % 4 === 1) {
          contemplation.evenement('tortue', C.home);
        }
        Carnet.remarquer('tortue', C.home);
      }
    }
  } else C.hud = Math.max(0, C.hud - dt * 0.15);
  for (const e of S) {
    e.moving = 0;
    e.t -= dt;
    e.e = clamp(e.e - (dt / (e.kid ? 260 : colonieDeManchots.faim)) * (cold && e.st === 'col' ? 0.25 : 1), 0, 1);
    switch (e.st) {
      case 'col':
        if (cold && C.spi) break;
        if (cold) {
          e.slide = 0;
          e.act = 'tortue'; /* serrés, sans se marcher dessus */
          if (e.tour) {
            const b = 2.6;
            e.ta += dt * 0.28;
            const a0 = Math.atan2(C.wind.dot(_v5b.copy(C.home).cross(C.wind).normalize()), 1),
              an = e.ta * (e.id % 2 ? 1 : -1);
            _v5.copy(C.home).cross(C.wind).normalize();
            const rr = colonieDeManchots.serre * Math.sqrt(S.length) * 0.68;
            _zb
              .copy(C.home)
              .multiplyScalar(Math.cos(rr))
              .addScaledVector(C.wind, Math.cos(an) * Math.sin(rr))
              .addScaledVector(_v5, Math.sin(an) * Math.sin(rr))
              .normalize();
            if (_zb.dot(e.p) < Math.cos(0.004)) pgGo(e, _zb, 0.007, dt);
            if (e.ta > b) e.tour = 0;
          } else {
            const d = Sphere.distance(e.p, C.home);
            if (d > 0.006 * (e.kid ? 1 : 1.6)) {
              let free = 1;
              for (const o of S)
                if (
                  o !== e &&
                  o.st === 'col' &&
                  Sphere.distance(o.p, e.p) < colonieDeManchots.serre * 1.04 &&
                  o.p.dot(C.home) > e.p.dot(C.home)
                ) {
                  free = 0;
                  break;
                }
              if (free || d > 0.05) pgGo(e, C.home, 0.006, dt);
            }
            if (!e.moving) {
              _zt.copy(C.home).sub(C.wind);
              z2Turn(e, _v5b.copy(e.p).addScaledVector(C.wind, -0.1), dt * 0.8);
            }
          }
          break;
        }
        e.tour = 0;
        if (e.kid) {
          if (e.e < 0.45) {
            if (!e.beg) e.beg = 1;
            e.act = 'beg';
            const pa = S.filter(o => !o.kid && o.st === 'col').sort((a, b) => b.e - a.e)[0];
            if (pa && Sphere.distance(pa.p, e.p) > 0.0215) pgGo(e, pa.p, 0.008, dt);
            else if (pa) {
              z2Turn(e, pa.p, dt * 3);
              if (pa.e > 0.55 && !(pa.fd > 0) && pa.act !== 'feed') pa.nourrirLePetit(e);
            }
            break;
          }
          e.beg = 0;
        }
        if (e.act === 'feed') {
          if (e.t <= 0) {
            e.act = 'idle';
            e.t = rnd(2, 5);
            const c = e.ch;
            if (c) {
              c.e = 1;
              c.act = 'idle';
              c.fed = 0;
              e.e = Math.max(0, e.e - 0.16);
              st.feed++;
              contemplation.evenement('pengfeed', e.p);
              Carnet.remarquer('pengfeed', e.p);
            }
          } else if (e.ch) z2Turn(e, e.ch.p, dt * 4);
          break;
        }
        if (e.act === 'walk') {
          if (
            Animal.marcherVers(e, e.tg, e.slide ? colonieDeManchots.glisse : colonieDeManchots.marche * (e.kid ? 0.9 : 0.7), dt, pgIce) ||
            e.done
          ) {
            e.done = false;
            e.act = 'idle';
            e.slide = 0;
            e.t = rnd(2, 6);
          }
          break;
        }
        if (e.t <= 0) {
          const x = Math.random();
          if (x < 0.45) {
            e.act = 'walk';
            e.tg = e.allerVersSonBut(C);
            e.slide = !e.kid && Math.random() < 0.3 ? 1 : 0;
            if (e.slide) {
              contemplation.evenement('pengslide', e.p);
            }
          } else {
            e.act = x < 0.6 ? 'preen' : x < 0.75 ? 'call' : x < 0.85 ? 'flap' : 'idle';
            e.t = e.act === 'idle' ? rnd(2, 6) : rnd(1.6, 3);
            if (e.act === 'call') {
              Sons.bruit('peng', e.p);
              const v = S.find(o => o !== e && !o.kid && o.st === 'col' && o.act === 'idle' && Sphere.distance(o.p, e.p) < 0.045);
              if (v) {
                v.act = 'call';
                v.t = e.t;
                Animal.orienter(e, v.p, 1);
                Animal.orienter(v, e.p, 1);
                contemplation.evenement('pengbow', e.p);
              }
            }
          }
        }
        break;
      case 'file': {
        if (cold) {
          e.st = 'col';
          break;
        }
        const lead = e.fr && e.fr.st === 'file' ? e.fr : null;
        let tp = e.slot;
        if (lead && Sphere.distance(e.p, C.edge) > 0.05) tp = _zb.copy(lead.p).addScaledVector(lead.head, -0.027).normalize();
        e.ft = (e.ft || 0) + dt;
        const ne = Sphere.distance(e.p, C.edge);
        if (lead && Sphere.distance(e.p, lead.p) < 0.025 && ne > 0.035) break;
        if (!e.slide && !lead && Math.random() < dt * 0.05 && Sphere.distance(e.p, C.edge) > 0.05) e.slide = 1;
        if (Sphere.distance(e.p, C.edge) < 0.03) e.slide = 0;
        if (Sphere.distance(e.p, e.slot) < 0.008 || (ne < 0.05 && e.ft > 12)) {
          e.ft = 0;
          e.st = 'bord';
          e.t = 0;
          e.w = 0;
          break;
        }
        pgGo(e, tp, (e.slide ? colonieDeManchots.glisse : colonieDeManchots.marche) * (lead ? 1.12 : 1), dt);
        break;
      }
      case 'bord': {
        if (cold) {
          e.st = 'col';
          e.act = 'idle';
          break;
        }
        z2Turn(e, C.sea, dt * 3);
        e.w = (e.w || 0) + dt;
        const ed = S.filter(o => o.st === 'bord').length,
          wait = e.w < 14 && S.some(o => o.st === 'file'); /* personne ne veut être le premier ; dès qu'un ose, les autres suivent */
        const pr =
          (sealW && Sphere.distance(sealW.p, C.edge) < 0.08) || (ocean.K && ocean.K.p.dot(C.edge) > Math.cos(0.16))
            ? 0.004
            : inW || S.some(o => o.st === 'saut')
              ? colonieDeManchots.suivre
              : wait
                ? 0.002
                : colonieDeManchots.courage * (1 + e.w * 0.06) * (ed > 1 ? 1 : 2.5);
        if (Math.random() < dt * pr) {
          if (!inW && ed > 2) {
            contemplation.evenement('pengjump', e.p);
            Carnet.remarquer('pengjump', e.p);
          }
          const to = e.p.clone().addScaledVector(C.out, 0.034).addScaledVector(C.tan, rnd(-0.006, 0.006)).normalize();
          e.sauterALEau(to, 'saut', 0.75);
          st.jump++;
        }
        break;
      }
      case 'saut':
        e.k += dt / e.dur;
        e.p.copy(e.from).lerp(e.to, Math.min(1, e.k)).normalize();
        if (e.k >= 1) {
          e.st = 'nage';
          e.t = rnd(3, 6);
          e.h = e.head;
          e.leap = -1;
          e.nb = 0;
          e.out = 0;
          pgPlouf(e.p, 1);
        }
        break;
      case 'nage':
        colonieDeManchots.nager(e, C, sealW, cold, dt);
        break;
      case 'sort':
        e.k += dt / e.dur;
        e.p.copy(e.from).lerp(e.to, Math.min(1, e.k)).normalize();
        if (e.k >= 1) {
          e.st = 'retour';
          e.slide = 1;
          e.sl = rnd(2, 4);
          e.tg = e.allerVersSonBut(C);
          e.done = false;
        }
        break;
      case 'retour':
        if (e.slide && (e.sl -= dt) <= 0) e.slide = 0;
        if (Animal.marcherVers(e, e.tg, e.slide ? colonieDeManchots.glisse * 0.9 : colonieDeManchots.marche, dt, pgIce) || e.done) {
          e.done = false;
          e.st = 'col';
          e.act = 'idle';
          e.slide = 0;
          e.t = rnd(1, 3);
        }
        break;
    }
  }
  /* chacun sa place sur la glace */
  const L = S.filter(e => !['nage', 'saut', 'sort'].includes(e.st));
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) {
      const a = L[i],
        b = L[j];
      if (C.spi && (a.sok || b.sok)) continue;
      const m =
          (C.spi ? 0.6 : 1) *
          colonieDeManchots.serre *
          (a.kid && b.kid ? 0.74 : a.kid || b.kid ? 0.86 : 1) *
          (a.act === 'feed' || b.act === 'feed' ? 0.85 : 1),
        d = Sphere.distance(a.p, b.p);
      if (d >= m) continue;
      _zt.copy(a.p).sub(b.p);
      if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(a.p));
      _zt.normalize().multiplyScalar((m - d) * Math.min(1, dt * 11) * 0.5);
      _zb.copy(a.p).add(_zt).normalize();
      if (pgIce(_zb)) a.p.copy(_zb);
      _zb.copy(b.p).sub(_zt).normalize();
      if (pgIce(_zb)) b.p.copy(_zb);
    }
  vieDesManchots.vivrePoissons(dt, C);
  vieDesManchots.vivrePhoques(dt, C);
}
function pgGo(e, to, spd, dt) {
  const d = Sphere.distance(e.p, to);
  if (d < 1e-5) return;
  z2Turn(e, to, dt * 6);
  _zt.copy(to).addScaledVector(e.p, -e.p.dot(to)).normalize();
  const q = _v5
    .copy(e.p)
    .addScaledVector(_zt, Math.min(d, spd * dt))
    .normalize();
  if (!pgIce(q) && !e.seal) return;
  e.p.copy(q);
  e.moving = 1;
}
function pgPlouf(p, k) {
  for (let i = 0; i < 2; i++) lancerParticule(2, p.clone().multiplyScalar(R + 0.01), p, 0, 0, 1.1 * k, 0.12 + i * 0.06, '#fff');
  lancerGerbe(0, p, ['#ffffff', '#cfe8ff', '#a9d8ff'], Math.round(9 * k), 0.35, 1.5, 0.7, 0.05, 3);
  Sons.bruit('plip', p);
}

/* un pas de côté : depuis p, à l'angle a du cap h */
function offsetTo(p, h, a, d, out) {
  _zt.crossVectors(p, h).multiplyScalar(Math.sin(a)).addScaledVector(h, Math.cos(a));
  return out.copy(p).addScaledVector(_zt, d).normalize();
}
function pgFrame(rdt, now) {
  const C = vieDesManchots.C;
  let a = 0,
    b = 0,
    f = 0,
    n = 0;
  if (C && C.edge.dot(contemplation.vc) > Math.cos(0.95)) {
    for (const e of C.S) {
      e.retenirSonElan(11, Math.min(rdt, 0.1));
      const m = e.kid ? pgK : pgM,
        i = e.kid ? b++ : a++,
        sc = e.sc * (e.kid ? [0.72, 0.88, 1.05, 1.15][ecosysteme.si] : 1),
        wat = e.st === 'nage',
        act = e.st === 'col' ? e.act : '';
      let r = Planete.rayonDuSol(e.vp),
        pit = 0,
        rol = 0,
        hd = 0.05,
        yw = 0,
        fl = 0.12,
        q = {};
      const belly = e.slide && e.moving && !wat;
      e.bl =
        (e.bl || 0) + ((belly || wat || e.st === 'saut' || e.st === 'sort' ? 1 : 0) - (e.bl || 0)) * Math.min(1, rdt * (belly ? 5 : 7));
      const rs = gestes.etape(
        e,
        rdt,
        (e.kid ? 0.035 : 0.0455) * sc,
        {
          h:
            act === 'tortue' || act === 'spirale'
              ? 0.55
              : act === 'preen'
                ? 0.75 + 0.2 * Math.sin(now * 9)
                : act === 'call'
                  ? -0.75
                  : act === 'feed'
                    ? 1.05 + 0.12 * Math.sin(now * 7)
                    : act === 'fed'
                      ? -0.6 + 0.12 * Math.sin(now * 7)
                      : act === 'beg'
                        ? -0.35 + 0.15 * Math.sin(now * 8 + e.ph)
                        : e.st === 'bord'
                          ? 0.45 + 0.3 * Math.sin(now * 1.7 + e.ph)
                          : 0.04,
          y:
            act === 'preen'
              ? 1.3
              : e.st === 'col' && act !== 'tortue' && act !== 'spirale' && act !== 'feed' && act !== 'fed'
                ? Dessin.regardVague(now, e.ph, 0.9)
                : 0
        },
        7
      );
      if (wat) {
        const up = e.leap >= 0 ? Math.sin(Math.PI * e.leap) : 0;
        r = R - 0.045 + up * 0.42 + 0.008 * Math.sin(now * 3 + e.ph);
        pit = 1.45 + (e.leap >= 0 ? (e.leap - 0.5) * 1.5 : 0);
        fl = 0.5 + 0.45 * Math.sin(now * 13 + e.ph);
        hd = -1.05;
      } else if (e.st === 'saut') {
        const k = Math.min(1, e.k);
        r = Planete.rayonDuSol(e.from) * (1 - k) + (R - 0.04) * k + Math.sin(Math.PI * k) * 0.22;
        pit = 0.4 + k * 1.75;
        fl = 0.9 * Math.sin(Math.PI * k) + 0.1;
        hd = -0.5;
      } else if (e.st === 'sort') {
        const k = Math.min(1, e.k);
        r = (R - 0.06) * (1 - k) + Planete.rayonDuSol(e.to) * k + Math.sin(Math.PI * k) * 0.3;
        pit = k < 0.5 ? 0.25 + k * 0.5 : 0.5 + (k - 0.5) * 1.9;
        fl = 0.8;
        hd = -0.6;
      } else {
        hd = rs.h;
        yw = rs.y;
        pit = e.bl * 1.42;
        r += e.bl * 0.1 * sc;
        rol = (1 - e.bl) * Math.sin(rs.ph) * 0.3 * Math.min(1, rs.a * 2.2);
        if (belly) {
          fl = 0.7 + 0.4 * Math.sin(now * 6 + e.ph);
          hd = -1;
          if (Math.random() < rdt * 5) lancerGerbe(0, e.vp, ['#ffffff', '#e8f4ff'], 1, 0.2, 0.4, 0.5, 0.035, 2);
        } else if (act === 'flap') fl = 1 + 0.5 * Math.sin(now * 15);
        else if (act === 'call') fl = 0.55;
        else if (act === 'beg') fl = 0.4 + 0.25 * Math.sin(now * 10 + e.ph);
        else if (rs.a > 0.1) fl = 0.32;
        if (act === 'tortue') r += Math.abs(Math.sin(now * 1.1 + e.ph)) * 0.008;
        if (act === 'feed') pit = 0.22;
      }
      e.fl = (e.fl || 0) + (fl - (e.fl || 0)) * Math.min(1, rdt * 14);
      Dessin.repereEn(e.vp, Dessin.tourDeFace(e.vp, e.head), r, sc, pit, rol, 0, 1 + 0.015 * Math.sin(now * 2 + e.ph));
      rgSet(m, i, rs.ph, wat || e.bl > 0.4 ? 0 : rs.a, hd, e.fl, yw, wat ? 0 : e.bl * 0.6);
      m.setMatrixAt(i, _zM);
      if (e.gulp > 0 && wat) {
        Dessin.repereEn(e.vp, Dessin.tourDeFace(e.vp, e.head), r + 0.03, 1.1, 0, 0, 1.4 * Math.sin(now * 20));
        _zM.setPosition(
          _zp
            .copy(e.vp)
            .addScaledVector(e.head, 0.058)
            .normalize()
            .multiplyScalar(r + 0.02)
        );
        pgF.setMatrixAt(f, _zM);
        pgF.setColorAt(f++, _zc.set('#dfe9f0'));
      }
    }
    for (const o of vieDesManchots.F) {
      if (o.t > 0 || f >= colonieDeManchots.banc + 12) continue;
      if (!o.vp || o.vp.dot(o.p) < 0.9995) o.vp = o.p.clone();
      else Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 9));
      Dessin.repereEn(o.vp, Dessin.tourDeFace(o.vp, o.h), R - 0.03, 1.15, 0, 0, 0.3 * Math.sin(now * 12 + o.ph));
      pgF.setMatrixAt(f, _zM);
      pgF.setColorAt(f++, _zc.set('#b9d0e0'));
    }
    for (const s of vieDesManchots.seals) {
      if (!s.vp || s.vp.dot(s.p) < 0.999) s.vp = s.p.clone();
      else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 8));
      const wat = s.st === 'nage' || s.st === 'chasse',
        cr = s.st === 'rampe' || s.st === 'monte',
        ice = s.st === 'ice';
      let r = Planete.rayonDuSol(s.vp) - 0.015,
        pit = 0,
        rol = 0,
        am = 0;
      if (wat) {
        r = R - 0.13 + 0.03 * Math.sin(now * 1.4 + s.ph);
        am = 0.06;
      } else if (s.st === 'saut' || s.st === 'sort') {
        const k = Math.min(1, s.k),
          up = s.st === 'sort';
        r =
          (up ? R - 0.12 : Planete.rayonDuSol(s.from)) * (1 - k) +
          (up ? Planete.rayonDuSol(s.to) : R - 0.12) * k +
          Math.sin(Math.PI * k) * (up ? 0.22 : 0.1);
        pit = up ? -0.45 * Math.sin(Math.PI * k) : 0.5 * Math.sin(Math.PI * k);
      } else if (cr) {
        am = 0.07;
        pit = -0.06 + 0.08 * Math.sin(now * 6);
        r += 0.02 * Math.abs(Math.sin(now * 3));
      } else {
        rol = s.g > 0 && s.gk === 'scr' ? 0.35 + 0.08 * Math.sin(now * 12) : 0.12;
        pit = s.g > 0 && s.gk === 'up' ? -0.28 * Math.sin((Math.PI * s.g) / 2.4) : 0;
        am = s.g > 0 ? 0.05 : 0.006;
      }
      s.rl = (s.rl || 0) + (rol - (s.rl || 0)) * Math.min(1, rdt * 3);
      Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.head), r, 1.42, pit, s.rl, 0, ice ? 1 + 0.025 * Math.sin(now * 1.2 + s.ph) : 1);
      rgSet(slM, n, -now * (wat ? 7 : cr ? 6 : 3), am, 0, 0);
      slM.setMatrixAt(n++, _zM);
    }
  }
  pgM.count = a;
  pgK.count = b;
  pgF.count = f;
  slM.count = n;
}
