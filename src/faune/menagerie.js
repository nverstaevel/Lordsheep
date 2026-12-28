class Menagerie {
  zz = [];
  flock = [];
  herds = [];
  wolves = [];
  pack = null;
  bees = [];
  fog = [];
  foxes = [];
  bears = [];
  frogs = [];
  ducks = [];
  dolph = [];
  bats = [];
  owls = [];
  bio = [];
  glint = [];
  smoke = [];
  smT = 0;
  eagle = null;
  herons = [];
  squirrels = [];
  hogs = [];
  carcass = [];
  evN = {};

  modeleAileDeChauveSouris(side) {
    return Forme.assembler([
      [Forme.boite(0.13, 0.004, 0.06), '#4a3a4a', Forme.placeSimple(side * 0.065, 0, 0)],
      [Forme.boite(0.07, 0.004, 0.05), '#4a3a4a', Forme.placeSimple(side * 0.1, 0, -0.035)]
    ]);
  }

  modeleAileDeChouette(side) {
    return Forme.assembler([
      [Forme.sphere(0.075, 10, 6), OWC, Forme.placeSimple(side * 0.072, 0, 0, 1, 0.09, 0.55)],
      [Forme.sphere(0.05, 8, 5), OWD, Forme.placeSimple(side * 0.115, -0.003, -0.018, 1, 0.08, 0.5)],
      ...[0, 1, 2].map(j => [
        Forme.sphere(0.007, 4, 3),
        '#b39468',
        Forme.placeSimple(side * (0.04 + j * 0.03), 0.006, 0.012 - j * 0.004, 1, 0.5, 1.6)
      ])
    ]);
  }

  /* aile de chouette : fold = 0 déployée (angle a), 1 repliée le long du flanc */
  poserAileDeChouette(mesh, i, side, a, fold) {
    const ang = a + (-1.42 - a) * fold,
      sx = 1 - 0.3 * fold;
    _oA
      .makeTranslation(side * (0.03 + 0.03 * fold), 0.115 - 0.01 * fold, -0.008 * fold)
      .multiply(_oB.makeRotationX(0.32 * fold))
      .multiply(_oB.makeRotationZ(side * ang))
      .multiply(_oB.makeScale(sx, 1, 1));
    mesh.setMatrixAt(i, _oB.multiplyMatrices(_zM, _oA));
  }

  modeleAileDAbeille(side) {
    return Forme.assembler([[Forme.boite(0.03, 0.002, 0.016), '#ffffff', Forme.placeSimple(side * 0.016, 0.012, 0.002)]]);
  }

  commencer() {
    this.terminer();
    for (let i = 0; i < 2; i++) {
      const c =
        Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.05) ||
        Sphere.chercherLieu(Planete.convientAuxCerfs);
      if (c)
        this.foxes.push(
          new Renard({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLES.fox, ph: rnd(0, 9), jump: 0 })
        );
    }
    {
      const c =
        Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.altitude(q) > 0.06) ||
        Sphere.chercherLieu(Planete.convientAuxCerfs);
      if (c)
        this.bears.push(
          new Ours({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLES.bear, ph: rnd(0, 9), up: 0 })
        );
    }
    for (let g = 0; g < 3; g++) {
      const c = Sphere.chercherLieu(okShore);
      if (!c) continue;
      for (let i = 0; i < 4; i++) {
        const p = Sphere.autourDe(c, 0.03, okShore, 20) || c.clone();
        this.frogs.push(
          new Grenouille({ p, p0: p.clone(), p1: p.clone(), head: Sphere.capAuHasard(p), home: c, t: rnd(0, 4), hop: -1, sc: TAILLES.frog })
        );
      }
    }
    for (let f = 0; f < 2; f++) {
      const c = Sphere.chercherLieu(okPond);
      if (!c) continue;
      const mom = new Cane({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLES.duck, dip: 0, ph: rnd(0, 9) });
      this.ducks.push({
        kind: 'duck',
        mom,
        kids: Array.from(
          { length: f ? 3 : 4 },
          (_, i) =>
            new Caneton({
              p: Sphere.decaler(c, 0.012 * (i + 1), rnd(0, TAU), new V3()),
              head: Sphere.capAuHasard(c),
              sc: 1.5,
              ph: rnd(0, 9)
            })
        )
      });
    }
    {
      const c = Sphere.chercherLieu(okPond);
      if (c) {
        const a = new Cygne({ p: c, head: Sphere.capAuHasard(c), home: c.clone(), sc: TAILLES.swan, dip: 0, ph: 0 });
        this.ducks.push({
          kind: 'swan',
          mom: a,
          kids: [new Cygneau({ p: Sphere.decaler(c, 0.02, 1, new V3()), head: a.head.clone(), sc: TAILLES.swan * 0.95, ph: 2 })]
        });
      }
    }
    {
      const c = Sphere.chercherLieu(okDeep);
      if (c)
        this.dolph.push({
          p: c,
          h: Sphere.capAuHasard(c),
          m: [0, 1, 2].map(i => ({ dx: (i - 1) * 0.055, dy: i === 1 ? 0.04 : -0.01, t: rnd(1, 6), dur: rnd(1, 1.3), p: c.clone() }))
        });
    }
    {
      const ok = t => t.amt >= 1.5 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p),
        t0 = pick(arbres.filter(t => ok(t) && Planete.bruitDeForet(t.p) > 0.03)) || pick(arbres.filter(ok));
      const t1 =
        t0 && (Sphere.plusProche(arbres, t0.p, 0.2, t => t !== t0 && ok(t) && t.p.dot(t0.p) < Math.cos(0.05)) || pick(arbres.filter(ok)));
      [t0, t1].forEach((t, i) => {
        if (t)
          this.owls.push(
            new Chouette({ p: t.p.clone(), h: Sphere.capAuHasard(t.p), tree: t, from: t, st: 'perch', t: rnd(4, 12), k: 0, id: i })
          );
      });
    }
    betesDesPays.commencer();
  }

  terminer() {
    if (!Z2M) return;
    this.pack = null;
    if (zSpr) for (const z of zSpr) z.visible = false;
    for (const k of [
      'zz',
      'flock',
      'herds',
      'wolves',
      'bees',
      'fog',
      'foxes',
      'bears',
      'frogs',
      'ducks',
      'dolph',
      'bats',
      'owls',
      'bio',
      'glint',
      'smoke',
      'herons',
      'squirrels',
      'hogs',
      'carcass'
    ])
      this[k] = [];
    this.eagle = null;
    betesDesPays.recommencer();
    for (const m of Z2M) m.count = 0;
    z2Bio.geometry.setDrawRange(0, 0);
    z2Glint.geometry.setDrawRange(0, 0);
    z2Fog.geometry.setDrawRange(0, 0);
  }

  vivre(dt) {
    const C = contemplation.C;
    for (const f of this.foxes) {
      if ((f.gr_g || f.gr_l) && grTient(f, dt)) continue;
      if (f.et && grandEte.bete(f, f.et, dt)) continue;
      if (f.ot && grandAutomne.renard(f, dt)) continue;
      if (f.rnj && petitsRiens.renard(f, dt)) continue;
      if (f.cra && caracteres.tenir('fox', f, dt)) continue;
      if (f.rg && f.rg.rn && f.rg.rn.k !== 'reve' && petitsRiens.on) {
        f.moving = 0;
        continue;
      }
      if (f.apprendreLeBond(dt)) continue;
      if (grandeNuitDHiver.on && cielDeGrandeNuit.renard(f, dt)) continue;
      const day = !Horloge.faitNuit(f.p) && f.p.dot(directionDuSoleil) > 0.25;
      if (f.st === 'pounce') {
        if (f.mouse && f.jump < 0.9 && f.jump + dt / 0.7 >= 0.9)
          lancerGerbe(0, f.p, ecosysteme.si === 3 ? ['#ffffff', '#eaf4ff'] : ['#8fbf5a', '#6f5a40'], 8, 0.6, 1.1, 0.8, 0.05, 3);
        f.jump += dt / 0.7;
        Animal.faireAvancer({ p: f.p, h: f.head }, 0.03, dt);
        if (f.jump >= 1) {
          f.mouse = 0;
          f.st = f.meal ? 'eat' : 'sit';
          f.t = f.meal ? 9 : rnd(1.5, 3);
          f.jump = 0;
          f.meal = 0;
        }
        continue;
      }
      if (f.st === 'eat') {
        f.moving = 0;
        if ((f.t -= dt) <= 0) f.st = 'sit';
        continue;
      }
      if (day && f.dormirAuTerrier(dt)) continue;
      if (day) {
        f.st = 'sleep';
        f.moving = 0;
        continue;
      }
      if (f.st === 'sleep') {
        f.st = 'sit';
        f.t = rnd(1, 3);
      }
      if (!f.kit && !f.mere && caracteres.tenir('fox', f, dt)) continue;
      f.cd = (f.cd || 0) - dt;
      if (f.st === 'hogSniff') continue;
      if (f.st === 'stalk' || f.st === 'listen') {
        if (f.gibier) chasses.approcher(f, dt);
        else f.muloter(dt);
        continue;
      }
      if (f.cd <= 0 && f.st !== 'chase' && Math.random() < dt * 0.4) {
        const v = Sphere.plusProche(betesDesPays.voles, f.p, 0.2, v => v.st === 'out' || v.st === 'up' || v.sub);
        if (v && (!vieDesPlantes.on || f.en < 0.9)) {
          f.st = 'stalk';
          f.vole = v;
          continue;
        }
      }
      if (f.st === 'chase') {
        const r = f.prey;
        f.t -= dt;
        if (!r || !r.alive || r.ss || f.t <= 0) {
          f.st = 'sit';
          f.t = rnd(2, 4);
          f.cd = vieDesPlantes.on ? 8 + 25 * (f.en ?? 0.5) : rnd(25, 40);
          continue;
        }
        if (f.p.dot(r.p) > Math.cos(0.02)) {
          f.st = 'pounce';
          f.jump = 0;
          f.cd = vieDesPlantes.on ? 8 + 40 * (f.en ?? 0.5) : rnd(25, 40);
          r.stam = 2;
          if (Math.random() < (vieDesPlantes.on ? (lapins.length < 7 ? 0.05 : 0.33) : 0.35)) {
            r.alive = false;
            f.meal = 1;
            if (vieDesPlantes.on) {
              f.en = Math.min(1, (f.en ?? 0.5) + vegetationVivante.repas);
              vieDesPlantes.st.meal++;
            }
            contemplation.evenement('foxmeal', f.p);
          } else contemplation.evenement('chase', f.p);
          continue;
        }
        Animal.marcherVers(f, r.p, vieDesPlantes.on ? 0.056 : 0.036, dt, Planete.estTerre);
        continue;
      }
      if (f.cd <= 0 && Math.random() < dt * 0.5) {
        const r = Sphere.plusProche(lapins, f.p, vieDesPlantes.on ? 0.17 : 0.17, r => r.alive && !r.ss);
        if (r && (!vieDesPlantes.on || ((f.en ?? 0) < 0.92 && !f.leave))) {
          f.st = 'stalk';
          f.gibier = r;
          f.gt = f.fige = f.vu = 0;
          continue;
        }
      }
      if (f.st === 'sit') {
        f.moving = 0;
        if ((f.t -= dt) <= 0) {
          f.st = 'walk';
          f.tg = null;
        }
        continue;
      }
      if (!f.tg)
        f.tg =
          f.jouerAuRuisseau() ||
          f.allerJouer() ||
          vieDesPlantes.roder(f) ||
          Sphere.autourDe(f.hc, 0.14, Planete.convientAuxCerfs, 15) ||
          f.hc.clone();
      if (Animal.marcherVers(f, f.tg, 0.014, dt, Planete.convientAuxCerfs) || f.done) {
        f.done = false;
        f.tg = null;
        if (Math.random() < 0.4) {
          f.st = 'pounce';
          f.jump = 0;
        } else {
          f.st = 'sit';
          f.t = rnd(2, 6);
        }
      }
    }
    for (const b of this.bears) {
      if (b.gr_g && grTient(b, dt)) continue;
      if (grandeNuitDHiver.on && grandeNuitDHiver.ours(b, dt)) continue;
      if (b.copierSaMere(dt)) continue;
      if ((ecosysteme.si === 3 && ecosysteme.f > 0.1) || (Horloge.faitNuit(b.p) && !b.ea && !eaMonte())) {
        b.st = 'sleep';
        b.moving = 0;
        b.ea = null;
        continue;
      }
      if (b.st === 'sleep') {
        b.st = 'walk';
        b.tg = null;
      }
      if (b.pecher(dt)) continue;
      if (b.st === 'stand') {
        b.moving = 0;
        if ((b.t -= dt) <= 0) b.st = 'walk';
        continue;
      }
      if (b.st === 'sniff') {
        b.moving = 0;
        if ((b.t -= dt) <= 0) {
          b.st = 'walk';
          b.tg = null;
        }
        continue;
      }
      if (b.st === 'toTree') {
        if (Animal.marcherVers(b, b.tg, 0.007, dt, q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q)) || b.done) {
          b.done = false;
          b.st = 'scratch';
          b.t = rnd(7, 11);
          contemplation.evenement('scratch', b.p);
          Carnet.remarquer('scratch', b.p);
          b.trouverDuMiel();
        }
        continue;
      }
      if (b.st === 'scratch') {
        const tr = b.tree;
        b.moving = 0;
        if (tr) {
          _zt.copy(b.p).sub(tr.p).addScaledVector(b.p, -b.p.dot(_zt));
          if (b.hive) _zt.negate();
          if (_zt.lengthSq() > 1e-12)
            b.head
              .lerp(_zt.normalize(), Math.min(1, dt * 3))
              .addScaledVector(b.p, -b.p.dot(b.head))
              .normalize();
          if (ecosysteme.si !== 3 && Math.random() < dt * 2.5)
            contemplation.drift.push({
              n: Sphere.decaler(tr.p, rnd(0, 0.012), rnd(0, TAU), new V3()),
              r: Planete.rayonDuSol(tr.p) + Dessin.cime(tr) * rnd(0.6, 1),
              t: 0,
              wind: Sphere.capAuHasard(tr.p).multiplyScalar(rnd(0.002, 0.006)),
              ph: rnd(0, 9),
              spin: rnd(2, 4),
              fall: -rnd(0.15, 0.3),
              size: 0.05,
              col: ecosysteme.si === 2 ? pick(['#e0892e', '#c9562a', '#f2c14e']) : pick(['#5aa83a', '#7cc24a', '#3f8a2e']),
              life: rnd(3, 5)
            });
        }
        if ((b.t -= dt) <= 0) {
          b.st = 'walk';
          b.tg = null;
          if (b.hive) {
            b.tg = Sphere.autourDe(b.p, 0.2, q => Planete.convientAuxCerfs(q) && q.dot(b.p) < Math.cos(0.12), 20);
            b.hive = null;
            b.hcd = rnd(140, 220);
          }
        }
        continue;
      }
      const bok = q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q) && !Planete.estDesert(q);
      if (b.st === 'toFish') {
        if (Animal.marcherVers(b, b.tg, 0.008, dt, bok) || b.done) {
          b.done = false;
          b.st = 'fish';
          b.t = rnd(12, 18);
          b.ft = 1.5;
        }
        continue;
      }
      if (b.st === 'fish') {
        b.moving = 0;
        b.swipe = Math.max(0, (b.swipe || 0) - dt);
        b.eatT = Math.max(0, (b.eatT || 0) - dt);
        if (!(b.eatT > 0) && (b.ft -= dt) <= 0) {
          b.ft = rnd(2, 4);
          const sea = Sphere.autourDe(b.p, 0.065, q => Planete.altitude(q) < -0.004, 26);
          if (sea) {
            const h = _zt.copy(b.p).sub(sea).addScaledVector(sea, -sea.dot(_zt)).normalize().clone();
            contemplation.fish.push({ p: sea, h, t: 0.35, dur: 1, hi: 0.35, c: pick(['#c9d6e3', '#ff9a3c']) });
            b.swipe = 0.6;
            if (Math.random() < 0.4) {
              b.eatT = 5;
              b.t = Math.max(b.t, 6);
              contemplation.evenement('bearfish', b.p);
              Carnet.remarquer('bearfish', b.p);
            }
          }
        }
        if ((b.t -= dt) <= 0) {
          b.st = 'walk';
          b.tg = b.hc.clone();
        }
        continue;
      }
      if (!b.tg) b.tg = Sphere.autourDe(b.hc, 0.13, Planete.convientAuxCerfs, 15) || b.hc.clone();
      if (Animal.marcherVers(b, b.tg, b.chase > 0 ? 0.017 : 0.007, dt, bok) || b.done) {
        b.done = false;
        b.tg = null;
        const hv = vieDesAbeilles.foret(b);
        if (hv) {
          b.st = 'toTree';
          b.tree = hv.tree;
          b.hive = hv;
          b.tg = hv.p.clone().addScaledVector(hv.o, 0.024).normalize();
          b.hcd = 60;
          continue;
        }
        const sh =
          !modeEnfants.on && ecosysteme.si !== 3 && Math.random() < (ecosysteme.si ? 0.4 : 0.28) && Sphere.autourDe(b.hc, 0.3, okShore, 40);
        const tr = !sh && Math.random() < 0.5 && Sphere.plusProche(arbres, b.p, 0.12, t => t.amt >= 1.5);
        if (sh) {
          b.st = 'toFish';
          b.tg = sh;
        } else if (tr) {
          b.st = 'toTree';
          b.tree = tr;
          b.tg = Sphere.decaler(tr.p, 0.007, rnd(0, TAU), new V3());
        } else if (Math.random() < 0.45) {
          b.st = 'stand';
          b.t = rnd(2.5, 4);
        } else {
          b.st = 'sniff';
          b.t = rnd(3, 7);
        }
      }
    }
    for (const f of this.frogs) {
      if (grandPrintemps.on && grandPrintemps.chanter(f, dt)) continue;
      if (f.hop >= 0) {
        f.hop += dt / 0.45;
        const k = Math.min(1, f.hop);
        f.p.copy(f.p0).lerp(f.p1, k).normalize();
        if (f.bug && f.hop > 0.5) {
          sousBois.avaler(f);
        }
        if (f.hop >= 1) {
          f.hop = -1;
          if (Planete.altitude(f.p) < 0 && Math.random() < 0.7)
            lancerParticule(2, f.p.clone().multiplyScalar(R + 0.01), f.p, 0, 0, 0.8, 0.1, '#fff');
        }
        continue;
      }
      if ((f.t -= dt) <= 0) {
        f.t = rnd(1.5, 6);
        const q =
          sousBois.grenouille(f) || Sphere.autourDe(f.home, 0.035, q => Planete.altitude(q) > -0.012 && Planete.altitude(q) < 0.03, 10);
        if (q) {
          f.p0.copy(f.p);
          f.p1.copy(q);
          _zt.copy(q).addScaledVector(f.p, -f.p.dot(q));
          if (_zt.lengthSq() > 1e-12) f.head.copy(_zt.normalize());
          f.hop = 0;
        }
      }
    }
    for (const fam of this.ducks) {
      const m = fam.mom;
      m.dip = Math.max(0, m.dip - dt);
      if (!m.tg || Animal.marcherVers(m, m.tg, fam.kind === 'swan' ? 0.005 : 0.006, dt, okPond) || m.done) {
        m.done = false;
        m.tg = Sphere.autourDe(m.home, 0.09, okPond, 15) || m.home.clone();
        if (fam.kind === 'duck' && Math.random() < 0.3) m.dip = 2;
      }
      pfCane(fam, dt);
      if (fam.kind === 'swan' && cygnesCoteACote.on) cygnesCoteACote.avancer(fam, dt);
      else
        fam.kids.forEach((k, i) => {
          const lead = fam.kind === 'swan' ? m : i ? fam.kids[i - 1] : m,
            want = fam.kind === 'swan' ? 0.04 : ecosysteme.si > 1 ? 0.034 : i ? 0.023 : 0.029;
          if (k.p.dot(lead.p) < Math.cos(want)) Animal.marcherVers(k, lead.p, fam.kind === 'swan' ? 0.006 : 0.0075, dt, () => true);
          else {
            k.moving = 0;
            if (fam.kind === 'swan') k.head.lerp(m.head, Math.min(1, dt)).addScaledVector(k.p, -k.p.dot(k.head)).normalize();
          }
        });
      if (Math.random() < dt * 0.5 && m.moving) lancerParticule(2, m.p.clone().multiplyScalar(R + 0.01), m.p, 0, 0, 1.4, 0.1, '#fff');
    }
    for (const pod of this.dolph) {
      const ahead = _zt.copy(pod.p).addScaledVector(pod.h, 0.15).normalize();
      if (!okDeep(ahead) && (!(pod.hunt && !(pod.out > 0)) || Planete.estGelee(ahead)))
        Animal.faireTourner(pod, dt * (pod.hunt ? 1.8 : 1.1));
      else Animal.faireTourner(pod, Math.sin(T * 0.07) * dt * 0.1);
      const fond = Planete.altitude(pod.p);
      _zz.copy(pod.p);
      Animal.faireAvancer(pod, 0.02, dt);
      /* au bord de la glace, on tourne sur place plutôt que de passer dessous */
      if (Planete.merDuFroid(pod.p) && Planete.altitude(pod.p) > Math.max(-0.045, fond)) pod.p.copy(_zz);
      _zx.crossVectors(pod.p, pod.h);
      for (const d of pod.m) {
        d.se = (d.se ?? 1) + ((d.pris ? 0.1 : 1) - (d.se ?? 1)) * Math.min(1, dt * 0.8);
        d.p
          .copy(pod.p)
          .addScaledVector(pod.h, d.dy * d.se)
          .addScaledVector(_zx, d.dx * d.se)
          .normalize();
        d.pris = Planete.estGelee(d.p) || (d.pris && d.se > 0.2);
        const t0 = d.t;
        d.t -= dt;
        if (t0 > 0 && d.t <= 0) {
          lancerParticule(2, d.p.clone().multiplyScalar(R + 0.01), d.p, 0, 0, 1, 0.16, '#fff');
          Sons.bruit('plip', d.p);
        }
        if (d.t <= -d.dur) {
          d.t = rnd(2.5, 6.5);
          lancerGerbe(0, d.p.clone().addScaledVector(pod.h, 0.03).normalize(), ['#ffffff', '#cfe8ff'], 6, 0.3, 1.1, 0.6, 0.05, 3);
          lancerParticule(
            2,
            d.p
              .clone()
              .addScaledVector(pod.h, 0.03)
              .normalize()
              .multiplyScalar(R + 0.01),
            d.p,
            0,
            0,
            1.1,
            0.18,
            '#fff'
          );
          if (Math.random() < 0.07) contemplation.evenement('dolph', d.p);
        }
      }
    }
    this.vivreChouettes(dt);
    alarmes.vivre(dt);
  }

  /* le cygne : le cou se courbe, la tête plonge chercher les herbes, et le couple se salue */
  poserCygne(i, m, now) {
    const c = Math.sin(now * 0.21 + m.ph * 2),
      dip = m.moving ? 0 : clamp((c - 0.55) * 4, 0, 1),
      sal = clamp((-c - 0.8) * 6, 0, 1);
    poserLeSquelette(
      z2Swan,
      i,
      0,
      0,
      dip * 2.1 + sal * 0.35 * Math.sin(now * 5) + 0.05 * Math.sin(now * 0.9 + m.ph),
      Math.sin(now * 8) * (dip > 0.5 ? 0.6 : 0),
      (1 - dip) * 0.6 * Math.sin(now * 0.37 + m.ph)
    );
  }

  dessiner(rdt, now, vc, day) {
    const va = vanim,
      nightV = vc.dot(directionDuSoleil) < -0.08;
    let i = 0;
    for (const f of this.foxes) {
      if (!f.vp) f.vp = f.p.clone();
      else Dessin.suivreLeSol(f.vp, f.p, Math.min(1, rdt * 6));
      const ph = va * 11 + f.ph,
        k = f.jump;
      if (f.st === 'sit') gjFace(f.p, f.head);
      const run = f.st === 'chase',
        slp = f.st === 'sleep',
        q = {
          g: run || f.st === 'pounce' || f.st === 'roule' || (f.st === 'plonge' && f.pl < 0.8) ? 1 : 0,
          as: f.st === 'sit' ? 1 : 0,
          f: slp ? 1 : f.st === 'stalk' ? 0.35 : 0,
          h: slp
            ? 0.5
            : f.st === 'eat'
              ? 1.25 + 0.12 * Math.sin(now * 6)
              : f.sniff
                ? 1.1 + 0.08 * Math.sin(now * 13)
                : f.st === 'stalk'
                  ? 0.35
                  : f.st === 'listen'
                    ? 0.25
                    : f.st === 'oreille'
                      ? 0.55 + 0.12 * Math.sin(now * 2.6)
                      : f.st === 'sit'
                        ? 0.28
                        : 0.1,
          y: slp
            ? 1.5
            : f.moving || f.st === 'eat'
              ? 0
              : f.st === 'listen' || f.st === 'oreille'
                ? 0.5 * Math.sin(now * 1.3 + f.ph)
                : Dessin.regardVague(now, f.ph, 0.8),
          tp: run ? 0.15 : f.st === 'sit' ? -0.5 : slp ? 0 : -0.15
        },
        r = gestes.etape(f, rdt, 0.16 * f.sc, q);
      const lift =
          (f.st === 'pounce'
            ? Math.sin(Math.PI * k) * 0.28
            : run
              ? Math.abs(Math.sin(r.ph * 0.5)) * 0.05
              : Math.abs(Math.sin(r.ph)) * 0.02 * r.a) -
          r.f * 0.115 * f.sc,
        pitch =
          f.st === 'plonge'
            ? f.inclinaisonDuPlongeon()
            : f.st === 'pounce'
              ? f.mouse
                ? k < 0.5
                  ? -0.9 * (1 - k * 2)
                  : (k - 0.5) * 3.4
                : (k - 0.5) * 1.6
              : 0;
      Dessin.repereEn(
        f.vp,
        Dessin.tourDeFace(f.vp, f.head),
        Planete.rayonDuSol(f.vp) + lift * (f.mouse ? 1.5 : 1) + f.hauteurDeLaCulbute() + (f.st === 'plonge' ? f.hauteurDuPlongeon() : 0),
        f.sc,
        pitch,
        f.roulerParTerre() + (f.st === 'plonge' && f.pl > 0.16 && f.pl < 0.74 ? 0.16 * Math.sin(now * 11) : 0),
        0,
        slp ? 1 + 0.03 * Math.sin(now * 1.4 + f.ph) : 1
      );
      gestesJustes.poserEn(
        z2Fox,
        i,
        r,
        slp
          ? -2.1
          : f.st === 'plonge'
            ? 0.7 * Math.sin(now * 15)
            : f.st === 'stalk'
              ? 0.35 * Math.sin(now * 5)
              : f.moving
                ? 0.15 * Math.sin(r.ph)
                : 0.3 * Math.sin(now * 1.1 + f.ph)
      );
      z2Fox.setMatrixAt(i++, _zM);
    }
    z2Fox.count = i;
    i = 0;
    for (const b of this.bears) {
      if (b.tan) {
        b.vp = b.p.clone();
        continue;
      }
      if (!b.vp) b.vp = b.p.clone();
      else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 6));
      b.up += ((b.st === 'stand' || b.st === 'scratch' ? 1 : 0) - b.up) * Math.min(1, rdt * 2.5);
      const slp = b.st === 'sleep',
        r = gestes.etape(b, rdt, 0.21 * b.sc, {
          f: slp ? 1 : 0,
          h: slp
            ? 0.6
            : b.st === 'sniff'
              ? 0.95 + 0.1 * Math.sin(now * 5)
              : b.st === 'fish'
                ? b.eatT > 0
                  ? 1.1 + 0.1 * Math.sin(now * 7)
                  : 0.5 - (b.swipe || 0) * 0.5
                : b.up > 0.3
                  ? 0.5
                  : 0.15,
          y: slp ? 0.8 : b.moving ? 0.12 * Math.sin(b.rg ? b.rg.ph : 0) : Dessin.regardVague(now, b.ph, 0.6),
          g: b.chase > 0 || b.st === 'roule' ? 1 : 0
        });
      r.mg = b.st === 'sniff';
      Dessin.repereEn(
        b.vp,
        Dessin.tourDeFace(b.vp, b.head),
        Planete.rayonDuSol(b.vp) - r.f * 0.13 * b.sc + b.hauteurDeLaCulbute() * 1.4,
        b.sc,
        -1.05 * b.up + (b.st === 'fish' ? 0.1 - (b.swipe || 0) * 0.3 : 0),
        b.moving
          ? Math.sin(r.ph) * 0.07
          : b.st === 'fish'
            ? Math.sin((b.swipe || 0) * 10) * 0.2
            : b.st === 'scratch'
              ? Math.sin(now * 6 + b.ph) * 0.2
              : b.st === 'roule'
                ? b.roulerParTerre()
                : b.up * Math.sin(now * 1.5) * 0.08,
        0,
        slp ? 0.97 + 0.04 * Math.sin(now * 1.1 + b.ph) : 1
      );
      gestesJustes.poserEn(z2Bear, i, r);
      z2Bear.setMatrixAt(i++, _zM);
    }
    z2Bear.count = i;
    i = 0;
    if (ecosysteme.si !== 3)
      for (const f of this.frogs) {
        const k = f.hop >= 0 ? Math.min(1, f.hop) : 0,
          land = Planete.altitude(f.p) > 0;
        f.dormirDansLaVase(rdt, now);
        {
          const ng = !land && f.hop < 0,
            d = f.hop >= 0 ? Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0;
          poserLeSquelette(
            z2Frog,
            i,
            f.hop >= 0 ? -0.9 : -0.9 + (ng ? Math.sin(now * 3 + f.t) : 0),
            f.hop >= 0 ? 0.3 + 1.1 * d : ng ? 0.5 : 0,
            f.hop >= 0 ? -0.4 * d : 0,
            0,
            f.hop >= 0 ? 0 : Dessin.regardVague(now, f.t || 0, 0.5),
            f.hop >= 0 || ng ? 0 : 0.75,
            1
          );
        }
        z2Frog.setMatrixAt(i++, _zM);
      }
    z2Frog.count = i;
    let di = 0,
      ki = 0,
      si = 0;
    for (const fam of this.ducks) {
      const m = fam.mom,
        glace = Planete.estGelee(m.p),
        bob = glace ? R + 0.022 : R + 0.012 * Math.sin(now * 2 + m.ph);
      if (fam.kind === 'swan') {
        Dessin.repereEn(m.p, Dessin.tourDeFace(m.p, m.head), bob, m.sc, 0, Math.sin(now + 1) * 0.04);
        if (si < 4) {
          this.poserCygne(si, m, now);
          z2Swan.setMatrixAt(si++, _zM);
        }
      } else {
        Dessin.repereEn(
          m.p,
          Dessin.tourDeFace(m.p, m.head),
          bob,
          m.sc,
          m.dip > 0 ? 1.15 * Math.sin(Math.PI * Math.min(1, (2 - m.dip) / 2)) : 0,
          Math.sin(now * 1.3) * 0.05
        );
        if (di < 6) {
          poserLeSquelette(
            z2Duck,
            di,
            0,
            0,
            0.15 * Math.max(0, Math.sin(now * 5 + m.ph)) * (m.moving ? 1 : 0.2),
            Math.sin(now * 9) * (Math.sin(now * 0.5 + m.ph) > 0.8 ? 0.8 : 0),
            m.moving ? 0 : Dessin.regardVague(now, m.ph, 1)
          );
          z2Duck.setMatrixAt(di++, _zM);
        }
      }
      for (const k of fam.kids) {
        Dessin.repereEn(
          k.p,
          Dessin.tourDeFace(k.p, k.head),
          glace ? R + 0.022 : R + 0.01 * Math.sin(now * 2.6 + k.ph),
          fam.kind === 'swan' ? k.sc : ecosysteme.si === 0 ? 1.05 + ecosysteme.f * 0.4 : 1.5,
          k.plongerLaTete(now),
          Math.sin(now * 2 + k.ph) * 0.08
        );
        if (fam.kind === 'swan') {
          if (si < 4) {
            this.poserCygne(si, k, now);
            z2Swan.setMatrixAt(si++, _zM);
          }
        } else if (ki < 12) {
          if (ecosysteme.si <= 1) z2Kid.setMatrixAt(ki++, _zM);
          else if (di < 6) {
            Dessin.repereEn(k.p, Dessin.tourDeFace(k.p, k.head), glace ? R + 0.022 : R + 0.01 * Math.sin(now * 2.6 + k.ph), 1.4, 0, 0);
            poserLeSquelette(z2Duck, di, 0, 0, 0, 0, Dessin.regardVague(now, k.ph, 0.7));
            z2Duck.setMatrixAt(di++, _zM);
          }
        }
      }
    }
    z2Duck.count = di;
    z2Kid.count = ki;
    z2Swan.count = si;
    i = 0;
    for (const pod of this.dolph)
      for (const d of pod.m) {
        const k = d.t < 0 ? clamp(-d.t / d.dur, 0, 1) : -1,
          r = k >= 0 ? R - 0.12 + Math.sin(Math.PI * k) * 0.85 : R - (pod.hunt ? 0.1 : 0.22);
        Dessin.repereEn(
          d.p,
          Dessin.tourDeFace(d.p, pod.h),
          r,
          1.4,
          k >= 0 ? (k - 0.5) * 2.4 : 0.02 * Math.sin(now + d.dx * 40),
          k >= 0 ? Math.sin(k * 6) * 0.15 : 0
        );
        poserLeSquelette(z2Dolph, i, -now * (pod.hunt ? 11 : 7) + d.dx * 60, 0.07, 0, 0);
        z2Dolph.setMatrixAt(i++, _zM);
      }
    z2Dolph.count = i;
    /* chauves-souris au crépuscule */
    const batWant = (contemplation.C.crep || (nightV && contemplation.C.nuit)) && ecosysteme.si !== 3 ? (SUR_TELEPHONE ? 6 : 10) : 0;
    if (this.bats.length < batWant && Math.random() < rdt * 3) {
      const q = Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) > 0.01 && !Planete.estPolaire(q), 8);
      if (q) this.bats.push({ p: q, h: Sphere.capAuHasard(q), t: 0, life: rnd(20, 40), alt: rnd(0.4, 1.1), ph: rnd(0, 9), k: 0 });
    }
    i = 0;
    for (const b of this.bats) {
      b.t += rdt;
      b.turn = (b.turn || 0) + (rnd(-1, 1) * 14 - (b.turn || 0)) * rdt * 2;
      Animal.faireTourner(b, b.turn * rdt);
      Animal.faireAvancer(b, 0.035, rdt);
      const gone = b.t > b.life || !batWant || b.p.dot(vc) < Math.cos(0.5);
      b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1);
      if (gone && b.k <= 0) b.dead = true;
      if (i >= 10) continue;
      const fl = Math.sin(now * 26 + b.ph) * 1.1;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        hauteurDesPattes(b, b.alt) + 0.1 * Math.sin(now * 3 + b.ph),
        1.4 * b.k,
        0,
        Math.sin(now * 5 + b.ph) * 0.3
      );
      z2Bat.setMatrixAt(i, _zM);
      Dessin.aile(z2BatL, i, 1, fl, 0);
      Dessin.aile(z2BatR, i, -1, fl, 0);
      i++;
    }
    this.bats = this.bats.filter(b => !b.dead);
    z2Bat.count = z2BatL.count = z2BatR.count = i;
    i = 0;
    this.dessinerChouettes(rdt, now);
    /* fumée des cheminées : le soir, la nuit, l'hiver */
    const smokeOn = ecosysteme.si === 3 || ecosysteme.si === 2 || contemplation.C.crep || contemplation.C.nuit || contemplation.C.aube;
    if (smokeOn && (this.smT -= rdt) <= 0) {
      this.smT = 0.35;
    }
    i = 0;
    for (const s of this.smoke) {
      s.t += rdt;
      if (s.t > s.life) continue;
      const k = s.t / s.life;
      s.r += rdt * 0.22;
      s.p.addScaledVector(s.w, rdt).normalize();
      const sc = s.s * (1 + k * 2.4) * (k > 0.8 ? (1 - k) / 0.2 : 1);
      _zR.makeScale(sc, sc, sc).setPosition(_zp.copy(s.p).multiplyScalar(s.r));
      z2Smoke.setMatrixAt(i++, _zR);
    }
    this.smoke = this.smoke.filter(s => s.t <= s.life);
    z2Smoke.count = i;
    /* plancton lumineux (nuit) et reflets du soleil (jour) sur la mer */
    const pts = (arr, mesh, want, spawn, upd) => {
      if (arr.length < want && Math.random() < rdt * 20) {
        const o = spawn();
        if (o) arr.push(o);
      }
      const P = mesh.geometry.attributes.position.array,
        Cc = mesh.geometry.attributes.color.array;
      let n = 0;
      for (const o of arr) {
        o.t += rdt;
        if (o.t > o.life || n >= want + 10) {
          o.dead = true;
          continue;
        }
        const [r, b, cr, cg, cb] = upd(o);
        P[n * 3] = o.p.x * r;
        P[n * 3 + 1] = o.p.y * r;
        P[n * 3 + 2] = o.p.z * r;
        Cc[n * 3] = cr * b;
        Cc[n * 3 + 1] = cg * b;
        Cc[n * 3 + 2] = cb * b;
        n++;
      }
      mesh.geometry.setDrawRange(0, n);
      mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.color.needsUpdate = true;
      return arr.filter(o => !o.dead);
    };
    this.bio = pts(
      this.bio,
      z2Bio,
      nightV ? (SUR_TELEPHONE ? 36 : 60) : 0,
      () => {
        const q = Sphere.autourDe(
          vc,
          0.35,
          q => {
            const h = Planete.altitude(q);
            return h < -0.003 && h > -0.06 && !Planete.estGelee(q);
          },
          6
        );
        return q && { p: q, t: 0, life: rnd(4, 8), ph: rnd(0, 9) };
      },
      o => [R + 0.015, Math.sin((Math.PI * o.t) / o.life) * (0.55 + 0.45 * Math.sin(now * 3 + o.ph)), 0.25, 0.9, 1]
    );
    this.glint = pts(
      this.glint,
      z2Glint,
      day ? (SUR_TELEPHONE ? 25 : 45) : 0,
      () => {
        const q = Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) < -0.01 && !Planete.estGelee(q) && q.dot(directionDuSoleil) > 0.35, 6);
        return q && { p: q, t: 0, life: rnd(0.4, 1.2), ph: rnd(0, 9) };
      },
      o => [R + 0.02, Math.sin((Math.PI * o.t) / o.life) * 0.9, 1, 1, 0.9]
    );
    /* abeilles : les jours de printemps et d'été, autour des fleurs */
    const beeWant = day && ecosysteme.si <= 1 && !contemplation.C.rain ? (SUR_TELEPHONE ? 8 : 16) : 0;
    if (this.bees.length < beeWant && Math.random() < rdt * 3) {
      const g = Sphere.plusProche(herbes, vc, 0.3, g => g.bloom > 0 && g.amount > 0.2 && Math.random() < 0.3),
        f5 = reveries.plusProche(vc, 0.28),
        a = f5
          ? f5.p.clone()
          : g
            ? g.p.clone()
            : Sphere.autourDe(
                vc,
                0.28,
                q => {
                  const h = Planete.altitude(q);
                  return h > NIVEAU_DES_TERRES && h < 0.1 && !Planete.estPolaire(q) && !Planete.estDesert(q);
                },
                8
              );
      if (a)
        for (let n = Math.floor(rnd(1, 4)); n > 0 && this.bees.length < beeWant; n--) {
          const fx = plAutre(a, 0.1),
            a2 = fx ? fx.p.clone() : Sphere.decaler(a, rnd(0.012, 0.04), rnd(0, TAU), new V3());
          this.bees.push({
            a: a2,
            fl: fx,
            ft: fx ? flTop(fx) : 0,
            q: a2.clone(),
            h: Sphere.capAuHasard(a2),
            ph: rnd(0, 9),
            w: rnd(0.9, 1.6) * (Math.random() < 0.5 ? 1 : -1),
            t: 0,
            life: rnd(18, 35),
            k: 0,
            hop: rnd(2, 5)
          });
          if (fx) plPrend(fx, this.bees[this.bees.length - 1]);
        }
    }
    i = 0;
    for (const b of this.bees) {
      b.t += rdt;
      const gone = b.t > b.life || !beeWant || b.a.dot(vc) < Math.cos(0.5);
      b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1);
      if (gone && b.k <= 0) {
        b.dead = true;
        continue;
      }
      if (b.angry) {
        b.a.copy(b.angry.p);
        if (b.angry.st !== 'scratch' && b.life - b.t > 2) b.life = b.t + 2;
      } else if ((b.hop -= rdt) <= 0 || (b.fl && !plPrend(b.fl, b))) {
        b.hop = rnd(2, 5);
        const f = plAutre(b.a, 0.09, b, b.fl);
        if (f) {
          plPrend(f, b);
          b.fl = f;
          b.a = f.p.clone();
          b.ft = flTop(f);
        } else {
          b.ft = 0;
          b.fl = null;
          const g = Sphere.plusProche(herbes, b.a, 0.05, g => g.amount > 0.1 && g.p.dot(b.a) < 0.99999);
          if (g) b.a = g.p.clone();
        }
      }
      const ang = now * b.w * 2.2 + b.ph,
        rr = b.angry
          ? 0.016 + 0.008 * Math.sin(now * 2.3 + b.ph)
          : b.ft
            ? 0.0045 + 0.003 * Math.sin(now * 1.7 + b.ph)
            : 0.008 + 0.004 * Math.sin(now * 1.7 + b.ph);
      Sphere.repere(b.a);
      const np = _zp
        .copy(b.a)
        .addScaledVector(_b1, Math.cos(ang) * rr)
        .addScaledVector(_b2, Math.sin(ang) * rr)
        .normalize();
      _zt.copy(np).sub(b.q);
      if (_zt.lengthSq() > 1e-12) b.h.copy(_zt).normalize();
      b.q.lerp(np, Math.min(1, rdt * 4)).normalize();
      if (i >= 16) continue;
      Dessin.repereEn(
        b.q,
        b.h,
        Planete.rayonDuSol(b.q) +
          (b.angry
            ? 0.22 + 0.07 * Math.sin(now * 3.1 + b.ph * 3)
            : b.ft
              ? b.ft + 0.02 + 0.02 * Math.sin(now * 2.3 + b.ph * 3)
              : 0.09 + 0.04 * Math.sin(now * 2.3 + b.ph * 3)),
        2.6 * b.k,
        0,
        Math.sin(now * 9 + b.ph) * 0.15
      );
      z2Bee.setMatrixAt(i, _zM);
      const fl = Math.sin(now * 60 + b.ph) * 0.8;
      Dessin.aile(z2BeeL, i, 1, fl, 0);
      Dessin.aile(z2BeeR, i, -1, fl, 0);
      i++;
    }
    this.bees = this.bees.filter(b => !b.dead);
    z2Bee.count = z2BeeL.count = z2BeeR.count = i;
    /* la pluie ride la mer */
    for (const st of averses)
      if (st.raining && st.p.dot(vc) > Math.cos(0.55)) {
        let n = rdt * (performances.lowFx ? 3 : 8);
        while (n > 1 || Math.random() < n) {
          n--;
          const q = Sphere.autourDe(st.p, 0.13, q => Planete.altitude(q) < -0.004 && !Planete.estGelee(q), 2);
          if (q) lancerParticule(2, q.clone().multiplyScalar(R + 0.01), q, 0, 0, 0.7, 0.06, '#fff');
        }
      }
    /* brume du matin, couchée dans les vallées */
    this.fog = pts(
      this.fog,
      z2Fog,
      contemplation.C.aube && ecosysteme.si !== 1 ? (SUR_TELEPHONE ? 22 : 34) : 0,
      () => {
        const q = Sphere.autourDe(
          vc,
          0.32,
          q => {
            const h = Planete.altitude(q);
            return h > NIVEAU_DES_TERRES && h < 0.045 && !Planete.estPolaire(q) && !Planete.estDesert(q);
          },
          6
        );
        return q && { p: q, t: 0, life: rnd(8, 14), ph: rnd(0, 9), w: Sphere.capAuHasard(q).multiplyScalar(0.004) };
      },
      o => {
        o.p.addScaledVector(o.w, rdt).normalize();
        const b = Math.sin((Math.PI * o.t) / o.life) * 0.13;
        return [Planete.rayonDuSol(o.p) + 0.12 + o.t * 0.006, b, 1, 1, 1.05];
      }
    );
    betesDesPays.dessiner(rdt, now);
    for (const m of Z2M) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  contexte(C, vc) {
    const near = (L, a) => L.some(e => e.p.dot(vc) > Math.cos(a));
    Object.assign(C, {
      fox: near(this.foxes, 0.35),
      bear: near(this.bears, 0.35) && ecosysteme.si !== 3,
      frog: ecosysteme.si !== 3 && near(this.frogs, 0.3),
      duck: this.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(0.35)),
      swan: this.ducks.some(f => f.kind === 'swan' && f.mom.p.dot(vc) > Math.cos(0.35)),
      dolph: near(this.dolph, 0.45),
      bat: this.bats.length > 2,
      owl: this.owls.some(o => o.st === 'fly' && o.p.dot(vc) > Math.cos(0.4)),
      bio: this.bio.length > 10,
      glint: this.glint.length > 10,
      smoke: this.smoke.length > 6,
      bee: this.bees.length > 3,
      fog: this.fog.length > 10,
      sheep: this.flock.some(s => s.p.dot(vc) > Math.cos(0.3)),
      lamb: this.flock.some(s => s.lamb && s.p.dot(vc) > Math.cos(0.3)),
      wolf: this.wolves.some(w => w.p.dot(vc) > Math.cos(0.35)),
      hunt: this.meuteEnChasse() && this.pack.st === 'hunt' && this.wolves.some(w => w.p.dot(vc) > Math.cos(0.45)),
      rainsea: C.rain && C.sea,
      rabbit: lapins.some(r => r.alive && r.p.dot(vc) > Math.cos(0.3)),
      crow: corbeaux.some(k => k.p.dot(vc) > Math.cos(0.35)),
      beaver: castors.some(b => b.p.dot(vc) > Math.cos(0.35)),
      eagle: !!this.eagle && this.eagle.p.dot(vc) > Math.cos(0.4),
      heron: this.herons.some(h => h.p.dot(vc) > Math.cos(0.3)),
      squirrel: this.squirrels.some(q => q.p.dot(vc) > Math.cos(0.3)),
      hog: this.hogs.some(g => g.st !== 'sleep' && g.p.dot(vc) > Math.cos(0.3)),
      carcass: this.carcass.some(c => c.p.dot(vc) > Math.cos(0.3)),
      bf: contemplation.bf.length > 3,
      kids: ecosysteme.si <= 1 && this.ducks.some(f => f.kind === 'duck' && f.mom.p.dot(vc) > Math.cos(0.35))
    });
    betesDesPays.contexte(C, vc);
  }

  signaler(L) {
    for (const pod of this.dolph) L.push({ k: 'dolph', p: pod.p, d: 17, w: 3 });
    for (const h of this.herds) if (h.lead) L.push({ k: 'flock', p: h.lead.p, d: 16, w: 1.8 });
    if (this.pack && this.wolves[0]) {
      const st = this.pack.st;
      L.push({ k: 'wolf', p: this.wolves[0].p, d: st === 'hunt' ? 17.5 : 16, w: { hunt: 9, feast: 3, howl: 5, roam: 1.6, rest: 0.6 }[st] });
    }
    for (const f of this.ducks) L.push({ k: f.kind, p: f.mom.p, d: 15, w: 2 });
    for (const f of this.foxes) if (f.st !== 'sleep') L.push({ k: 'fox', p: f.p, d: 15, w: f.st === 'chase' ? 6 : 2 });
    for (const b of this.bears) if (b.st !== 'sleep') L.push({ k: 'bear', p: b.p, d: 15.5, w: b.st === 'fish' ? 4 : 2 });
    for (const o of this.owls) if (o.st === 'fly') L.push({ k: 'owl', p: o.p, d: 16, w: 3 });
    const E = this.eagle;
    if (E)
      L.push({
        k: 'eagle',
        p: E.p,
        d: 17.5,
        w: { dive: 8, carry: 4, scav: 6, flee: 5, fish: 9, steal: 10, eat: 4, perch: 2 }[E.st] || (E.mob > 0.5 ? 8 : 1.2)
      });
    for (const h of this.herons) L.push({ k: 'heron', p: h.p, d: 15, w: h.st === 'fly' ? 3 : 1.4 });
    for (const q of this.squirrels)
      L.push({ k: 'squirrel', p: q.p, d: 14.5, w: q.st === 'ground' || q.st === 'run' || q.chat > 0 ? 2.5 : 0.6 });
    for (const g of this.hogs) if (g.st !== 'sleep') L.push({ k: 'hog', p: g.p, d: 14.5, w: g.st === 'curl' ? 7 : 1.6 });
    for (const c of this.carcass)
      L.push({
        k: 'carcass',
        p: c.p,
        d: 15.5,
        w: corbeaux.some(k => k.cz && k.cz.job === 'scav' && k.cz.on) || (E && E.st === 'scav') ? 6 : 1
      });
    for (const k of corbeaux) if (k.cz && k.cz.on && k.cz.job === 'ride') L.push({ k: 'ride', p: k.p, d: 14.5, w: 5 });
    if (corbeaux.some(k => k.cz && k.cz.job === 'mob')) {
      const k = corbeaux.find(k => k.cz && k.cz.job === 'mob');
      L.push({ k: 'mob', p: k.p, d: 17.5, w: 8 });
    }
    betesDesPays.signaler(L);
  }

  raconter() {
    const SST = {
        graze: 'broute',
        walk: 'suit le troupeau',
        idle: 'regarde passer le temps',
        rest: 'dort, serré contre les autres',
        flee: 'détale !'
      },
      WST = {
        drink: 'boit à la rivière',
        rest: 'somnole avec la meute',
        roam: 'suit la meute',
        hunt: 'chasse',
        feast: 'mange',
        howl: 'chante à la lune'
      };
    return [
      ...this.flock.map(x => ({
        k: 'sheep',
        p: x.p,
        t: x.lamb
          ? x.st === 'rest'
            ? 'Un agneau dort contre sa mère'
            : 'Un agneau, tout neuf'
          : x.goal && x.st === 'walk'
            ? 'Ce mouton a une idée de pré. Les autres suivront peut-être'
            : x.al > 0 && x.gen > 0
              ? 'Il n’a pas vu le loup : il a vu les autres courir'
              : `Un mouton ${SST[x.st] || 'broute'}`
      })),
      ...this.wolves.map(w => ({
        k: 'wolf',
        p: w.p,
        t:
          this.pack && this.pack.st === 'hunt' && this.pack.ph === 'stalk'
            ? this.pack.ring
              ? 'Les loups ont fermé le cercle'
              : 'Un loup s’approche, ventre au sol'
            : `Un loup ${WST[this.pack ? this.pack.st : 'rest']}`
      })),
      ...this.foxes.map(f => ({
        k: 'fox',
        p: f.p,
        t:
          f.st === 'sleep'
            ? 'Un renard dort, roulé en boule'
            : f.st === 'pounce'
              ? f.mouse
                ? 'Le renard plonge le museau dans l’herbe'
                : 'Un renard bondit sur une souris imaginaire'
              : f.st === 'listen'
                ? 'Le renard écoute, la tête penchée : un mulot ?'
                : f.st === 'stalk'
                  ? 'Le renard avance à pas de velours'
                  : 'Un renard, museau au vent'
      })),
      ...this.bears.map(b => ({
        k: 'bear',
        p: b.p,
        t: b.ea
          ? b.raconterSaPeche()
          : b.st === 'sleep'
            ? ecosysteme.si === 3
              ? 'Un ours hiberne. Chut.'
              : 'Un ours ronfle doucement'
            : b.st === 'stand'
              ? 'Un ours se dresse pour humer l’air'
              : 'Un ours flâne'
      })),
      ...this.frogs.map(f => ({
        k: 'frog',
        p: f.p,
        t: f.chT > 1 ? 'Une rainette chante, puis laisse chanter l’autre' : 'Une grenouille, très sérieuse'
      })),
      ...this.ducks.flatMap(f => [
        {
          k: f.kind,
          p: f.mom.p,
          t:
            f.kind === 'swan'
              ? 'Un cygne glisse sans effort'
              : f.mom.dip > 0
                ? 'Une cane plonge la tête : on ne voit plus que sa queue'
                : 'Une cane et ses petits'
        },
        ...f.kids.map(k => ({
          k: f.kind,
          p: k.p,
          t: f.kind === 'swan' ? 'Son compagnon, jamais loin' : ecosysteme.si <= 1 ? 'Un caneton suit le mouvement' : 'Un jeune canard'
        }))
      ]),
      ...this.dolph.flatMap(p =>
        p.m.map(d => ({ k: 'dolph', p: d.p, t: p.hunt ? 'Un dauphin charge le banc de sardines' : 'Un dauphin joue avec les vagues' }))
      ),
      ...this.owls.map(o => ({
        k: 'owl',
        p: o.p,
        t:
          o.st === 'swoop'
            ? 'La chouette fond sur un mulot, sans un bruit'
            : o.st === 'pounce'
              ? o.got
                ? 'La chouette couvre sa proie de ses ailes'
                : 'Raté ! Le mulot a filé'
              : o.st === 'fly'
                ? o.prey
                  ? 'La chouette rapporte un mulot au perchoir'
                  : 'Une chouette vole sans un bruit'
                : o.eat > 0
                  ? 'La chouette avale son mulot, tout rond'
                  : o.hoot > 0
                    ? 'Hou… hou-hou-houuu : la chouette chante'
                    : o.look
                      ? 'La chouette fixe quelque chose dans l’herbe'
                      : Horloge.faitNuit(o.p)
                        ? 'Une chouette guette, la tête qui tourne'
                        : 'Une chouette dort, les yeux fermés'
      })),
      ...this.bats.map(b => ({ k: 'bat', p: b.p, t: 'Une chauve-souris zigzague' })),
      ...this.bees.map(b => ({ k: 'bee', p: b.q || b.a, t: 'Une abeille butine' })),
      ...contemplation.bf.map(b => ({ k: 'bf', p: b.p, t: b.land > 0 ? 'Un papillon se repose sur une fleur' : 'Un papillon vagabonde' })),
      ...betesDesPays.raconter(),
      ...corbeaux.map(k => ({
        k: 'crow',
        p: k.p,
        t:
          {
            ride: k.cz && k.cz.on ? 'Un corbeau voyage sur le dos d’un mouton' : 'Un corbeau vise un dos de mouton',
            forage: 'Un corbeau picore derrière le troupeau',
            scav: 'Un corbeau se sert dans les restes',
            wait: 'Un corbeau attend que les loups s’en aillent',
            mob: 'Un corbeau houspille un plus gros que lui',
            goTree: 'Un corbeau rentre à son arbre'
          }[k.cz && k.cz.job] || 'Un corbeau, l’œil vif'
      })),
      ...(this.eagle
        ? [
            {
              k: 'eagle',
              p: this.eagle.p,
              t:
                {
                  soar: 'Un aigle tourne en silence, très haut',
                  dive: 'L’aigle pique !',
                  carry: this.eagle.cargo === 'f' ? 'L’aigle emporte un poisson dans ses serres' : 'L’aigle emporte sa proie',
                  eat: 'L’aigle mange, ailes déployées sur sa proie',
                  perch: this.eagle.pr > 0 ? 'L’aigle se lisse les plumes' : 'L’aigle se repose et surveille son domaine',
                  toPerch: 'L’aigle descend se poser',
                  fish: 'L’aigle fond sur l’eau, serres en avant',
                  steal: 'L’aigle fonce sur la loutre et son poisson',
                  climb: 'L’aigle reprend de la hauteur',
                  flee: 'L’aigle s’enfuit, poursuivi par les corbeaux',
                  scav: 'L’aigle s’invite au festin',
                  roost: 'L’aigle dort en haut d’un arbre'
                }[this.eagle.st] || 'Un aigle'
            }
          ]
        : []),
      ...this.herons.map(h => ({
        k: 'heron',
        p: h.p,
        t:
          h.st === 'fly'
            ? 'Un héron s’envole, cou replié'
            : h.sleep
              ? 'Un héron dort sur une patte'
              : h.st === 'strike' || h.st === 'swallow'
                ? 'Le héron harponne un poisson'
                : 'Un héron, immobile, guette'
      })),
      ...this.squirrels.map(q => ({
        k: 'squirrel',
        p: q.p,
        t:
          q.chat > 0
            ? 'Un écureuil peste du haut de son arbre'
            : q.st === 'ground'
              ? q.dig > 0
                ? ecosysteme.si === 2
                  ? 'Un écureuil enterre une noisette'
                  : 'Un écureuil fouille la mousse'
                : 'Un écureuil furète'
              : q.st === 'top'
                ? 'Un écureuil, la queue en panache'
                : 'Un écureuil file le long du tronc'
      })),
      ...this.hogs.map(g => ({
        k: 'hog',
        p: g.p,
        t:
          g.st === 'curl'
            ? 'Un hérisson s’est mis en boule'
            : g.st === 'sleep'
              ? 'Un hérisson dort sous les feuilles'
              : g.ant && g.near
                ? 'Un hérisson lèche les fourmis, une par une'
                : g.st === 'sniff'
                  ? 'Un hérisson renifle un ver de terre'
                  : 'Un hérisson trottine'
      }))
    ];
  }

  faireNaitreMouton(hd, p, lamb, mom) {
    const s = new MoutonSauvage({
      p: p.clone(),
      head: Sphere.capAuHasard(p),
      hd,
      lamb: lamb ? 1 : 0,
      mom,
      sc: lamb ? 0.5 : rnd(0.92, 1.08),
      st: 'graze',
      t: rnd(0, 6),
      ph: rnd(0, 9),
      stam: 3,
      col: mom ? mom.col : pick(SHC),
      hop: 0
    });
    this.flock.push(s);
    return s;
  }

  installerTroupeau() {
    const far = q => this.herds.every(h => h.c.dot(q) < Math.cos(0.6)) && (!this.pack || this.pack.home.dot(q) < Math.cos(0.35));
    const c =
      (!this.herds.length &&
        ruisseaux.chercherUnPre(q => convientAuPaturage(q) && far(q) && Sphere.plusProche(herbes, q, 0.14, g => g.amount > 0.2))) ||
      Sphere.chercherLieu(q => convientAuPaturage(q) && far(q) && Sphere.plusProche(herbes, q, 0.12, g => g.amount > 0.2), 5000) ||
      Sphere.chercherLieu(q => convientAuPaturage(q) && far(q));
    if (!c) return;
    const hd = { c, lead: null };
    this.herds.push(hd);
    const taken = [];
    for (let i = 0; i < 7; i++) {
      const q = Sphere.placeLibre(c, 0.1, convientAuPaturage, taken, 0.055) || c.clone();
      taken.push(q);
      this.faireNaitreMouton(hd, q, false, null);
    }
    const ad = this.flock.filter(s => s.hd === hd);
    for (const s of ad.slice(5)) {
      s.lamb = 1;
      s.mom = pick(ad.slice(0, 5));
      s.col = s.mom.col;
      s.sc = rnd(0.55, 0.7);
    }
  }

  installerMeute() {
    const loin = q => this.herds.every(h => h.c.dot(q) < Math.cos(0.4)),
      c =
        Sphere.chercherLieu(
          q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.06 && loin(q) && this.herds.some(h => h.c.dot(q) > Math.cos(0.8)),
          5000
        ) ||
        Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.06 && loin(q), 5000) ||
        Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (!c) return;
    this.pack = { home: c, st: 'rest', t: 0, full: 30, cd: 10, howlT: rnd(15, 30), prey: null, tg: null, at: null };
    const taken = [];
    for (let i = 0; i < 3; i++)
      this.wolves.push(
        new LoupSauvage({
          p: (() => {
            const q = Sphere.placeLibre(c, 0.07, Planete.convientAuxCerfs, taken, 0.055) || c.clone();
            taken.push(q);
            return q;
          })(),
          head: Sphere.capAuHasard(c),
          id: i,
          ph: rnd(0, 9),
          sc: i ? rnd(0.95, 1) : 1.08
        })
      );
  }

  meuteEnChasse() {
    return this.pack && (this.pack.st === 'hunt' || this.pack.st === 'roam');
  }

  menacePres(p, r) {
    if (!this.meuteEnChasse()) return null;
    let best = null,
      bd = Math.cos(r);
    for (const w of this.wolves) {
      const d = w.p.dot(p);
      if (d > bd) {
        bd = d;
        best = w;
      }
    }
    return best;
  }

  fuirLoinDe(e, th, a) {
    _zt.copy(e.p).sub(th.p).addScaledVector(e.p, -e.p.dot(_zt));
    if (_zt.lengthSq() < 1e-12) _zt.copy(e.head);
    _zt.normalize();
    return e.p.clone().multiplyScalar(Math.cos(a)).addScaledVector(_zt, Math.sin(a)).normalize();
  }

  vivreLoups(dt) {
    const P = this.pack,
      W = this.wolves;
    if (!P || !W.length) return;
    const A = W[0];
    const dark = Horloge.faitNuit(A.p) || A.p.dot(directionDuSoleil) < 0.12;
    P.full = Math.max(0, P.full - dt);
    P.cd = Math.max(0, P.cd - dt);
    if (chasses.souffler(P, W, dt)) return;
    if (P.st === 'feast') {
      for (const w of W) {
        const sp = w.eatP || (w.eatP = Sphere.decaler(P.at, 0.03, w.id * 2.1, new V3()));
        if (w.p.dot(sp) > Math.cos(0.01)) {
          w.moving = 0;
          _zt.copy(P.at).addScaledVector(w.p, -w.p.dot(P.at));
          if (_zt.lengthSq() > 1e-12) w.head.copy(_zt.normalize());
        } else Animal.marcherVers(w, sp, 0.02, dt, Planete.convientALaCourse);
      }
      if ((P.t -= dt) <= 0) {
        this.carcass.push({ p: P.at.clone(), t: 160 });
        P.st = dark ? 'roam' : 'rest';
        if (Sphere.distance(A.p, P.home) > 0.6) {
          const q = Sphere.autourDe(A.p, 0.55, q => Planete.convientAuxCerfs(q) && this.herds.every(h => h.c.dot(q) < Math.cos(0.38)), 60);
          if (q) {
            P.home = q;
            for (const w of W) w.rs = null;
          }
        }
        P.full = rnd(130, 210);
        P.tg = null;
        for (const w of W) w.eatP = null;
      }
      return;
    }
    if (P.st === 'howl') {
      for (const w of W) {
        w.moving = 0;
        w.hurler(dt);
      }
      if ((P.t -= dt) <= 0) P.st = 'roam';
      return;
    }
    if (P.st === 'drink') {
      const D = P.drink;
      for (const w of W) {
        const sp = w.dP || (w.dP = Sphere.decaler(D.p, 0.03 * Math.min(1, w.id), w.id * 2.1, new V3()));
        if (w.p.dot(sp) > Math.cos(0.01)) {
          w.moving = 0;
          Animal.orienter(w, D.w, 1);
          if (Math.random() < dt * 0.5)
            lancerParticule(2, D.w.clone().multiplyScalar(ruisseauxVivants.rayon(D.w)), D.w, 0, 0, 1.1, 0.1, '#fff');
        } else Animal.marcherVers(w, sp, 0.012, dt, Planete.convientALaMarche);
      }
      if ((P.t -= dt) <= 0) {
        P.st = 'roam';
        P.drink = null;
        for (const w of W) w.dP = null;
      }
      return;
    }
    if (P.st === 'hunt') {
      const pr = P.prey;
      if (P.ph !== 'stalk') P.t -= dt;
      if (!pr || pr.dead || pr.alive === false || P.t <= 0) {
        chasses.manquer(P);
        P.st = 'roam';
        P.cd = rnd(25, 45);
        P.prey = null;
        P.tg = null;
        return;
      }
      if (meute.chasser(P, W, dt)) {
        P.at = pr.p.clone();
        memoireDesLieux.danger(P.at);
        pr.succomber();
        P.st = 'feast';
        P.t = rnd(20, 30);
        P.prey = null;
        contemplation.evenement('feast', P.at);
      }
      return;
    }
    if (!dark) {
      P.st = 'rest';
      for (const w of W.slice()) {
        if ((w.gr_g || w.gr_l) && grTient(w, dt)) continue;
        if (w.pup && w.jouerAvecPapa(W, dt)) continue;
        if (!w.pup && caracteres.tenir('wolf', w, dt)) continue;
        const spot = w.rs || (w.rs = Sphere.decaler(P.home, 0.035, w.id * 2.1 + 0.5, new V3()));
        w.aPerduSaProie(spot, dt);
        if (w.p.dot(spot) > Math.cos(0.012)) w.moving = 0;
        else Animal.marcherVers(w, spot, 0.012, dt, w.peutAller());
      }
      return;
    }
    if (P.st === 'rest') {
      P.st = 'roam';
      P.tg = null;
      for (const w of W) w.pj = null;
    }
    /* la meute rôde, en file derrière le chef */
    if (!P.tg && !P.drinkTo && (P.thirst = (P.thirst || 0) + 1) > 2 && Math.random() < 0.3) {
      const sp = betesDesPays.rive(A.p, 0.3);
      if (sp) {
        P.drinkTo = sp;
        P.tg = sp.p;
        P.thirst = 0;
      }
    }
    if (!P.tg) {
      const hs = this.herds
          .filter(h => h.lead && this.flock.includes(h.lead))
          .sort((a, b) => Sphere.distance(a.lead.p, A.p) - Sphere.distance(b.lead.p, A.p)),
        h = Math.random() < (P.full <= 0 ? 0.85 : 0.4) && (Math.random() < 0.75 ? hs[0] : pick(hs));
      P.tg =
        (h && Sphere.autourDe(h.lead.p, 0.14, Planete.convientALaCourse, 20)) ||
        Sphere.autourDe(P.home, 0.4, Planete.convientAuxCerfs, 20) ||
        P.home.clone();
    }
    if (Animal.marcherVers(A, P.tg, 0.017, dt, P.drinkTo ? Planete.convientALaMarche : Planete.convientALaCourse) || A.done) {
      A.done = false;
      P.tg = null;
      if (P.drinkTo) {
        P.st = 'drink';
        P.drink = P.drinkTo;
        P.drinkTo = null;
        P.t = rnd(8, 12);
        contemplation.evenement('wolfdrink', A.p);
        Carnet.remarquer('drink', A.p);
        return;
      }
    }
    for (const w of W)
      if (w.id) {
        const lead = W[w.id - 1];
        w.aPerduSaProie(lead.p, dt);
        if (w.p.dot(lead.p) < Math.cos(0.06))
          Animal.marcherVers(w, lead.p, w.p.dot(lead.p) < Math.cos(0.15) ? 0.025 : 0.019, dt, w.peutAller());
        else w.moving = 0;
      }
    if ((P.howlT -= dt) <= 0 && Horloge.faitNuit(A.p)) {
      P.howlT = rnd(60, 110);
      P.st = 'howl';
      P.t = 5.5;
      contemplation.evenement('howl', A.p);
      this.hurler(A.p);
      return;
    }
    if (P.full <= 0 && P.cd <= 0 && W.every(w => w.p.dot(A.p) > Math.cos(0.3)) && Math.random() < dt * 0.3) {
      let best = null,
        bd;
      /* la proie : proche, et à l'écart des siens (au milieu du troupeau, on est à l'abri) */
      bd = 9;
      const score = (e, G) => {
        const a = Sphere.distance(A.p, e.p);
        if (a > 0.42 || e.al > 0) return;
        const x = a - Math.min(0.12, G && G.m ? Sphere.distance(e.p, G.m) : 0) * 1.5 - (e.lamb ? 0.03 : 0);
        if (x < bd) {
          bd = x;
          best = e;
        }
      };
      if (this.flock.length > 8) for (const s of this.flock) score(s, s.hd);
      const de = contemplation.walkers.filter(e => e.kind === 'deer');
      if (de.length > 4) for (const e of de) score(e, e.hc.G);
      if (best) {
        P.st = 'hunt';
        P.prey = best;
        P.ph = 'stalk';
        P.t = 1;
        P.wt = P.hold = P.ring = 0;
        chasses.oublier(P);
      } else P.cd = 6;
    }
  }

  hurler(p) {
    if (!sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
    const v = 0.02 * (0.35 + 0.65 * Math.max(0, p.dot(_zt.copy(camera.position).normalize()))),
      t = sortieAudio.ctx.currentTime + 0.05;
    [0, 1.2, 2.1].forEach((d, k) => {
      const f = [330, 290, 370][k];
      tone('sine', f, f * 1.6, t + d, 1.4, v, sortieAudio.czF, { a: 0.35, glide: 1.1, vib: 5, vd: 6 });
      tone('sine', f * 1.6, f * 1.15, t + d + 1.35, 1.7, v * 0.9, sortieAudio.czF, { a: 0.1, glide: 1.5, vib: 5, vd: 6 });
    });
  }

  dessinerSommeil(rdt, vc) {
    if (!zSpr) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      g.font = 'italic bold 50px Fraunces,Georgia,serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 7;
      g.strokeStyle = '#1b1410';
      g.strokeText('z', 32, 32);
      g.fillStyle = '#ffffff';
      g.fillText('z', 32, 32);
      const tx = new THREE.CanvasTexture(c);
      zSpr = Array.from({ length: 14 }, () => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 }));
        sp.visible = false;
        scene.add(sp);
        return sp;
      });
    }
    if ((this.zT2 = (this.zT2 ?? 1) - rdt) <= 0) {
      this.zT2 = rnd(0.45, 1);
      const S = [];
      for (const [M, h] of [
        [this.foxes, 0.22],
        [this.bears, 0.42],
        [this.flock, 0.32],
        [this.wolves, 0.28],
        [contemplation.walkers, 0.45]
      ])
        for (const e of M) if (e.dortVraiment()) S.push([e.vp || e.p, h, e]);
      if (grandeNuitDHiver.k > 0.9 && grandeNuitDHiver.o) S.push([grandeNuitDHiver.o.p, 0.05]);
      for (const o of this.owls) if (o.st === 'perch' && o.tree && !Horloge.faitNuit(o.p)) S.push([o.p, Dessin.cime(o.tree) + 0.42]);
      const near = S.filter(x => x[0].dot(vc) > Math.cos(0.3)),
        sp = near.length && zSpr.find(z => !z.visible);
      if (sp) {
        const [p, h, e] = pick(near);
        sp.visible = true;
        this.zz.push({
          p: p.clone(),
          r: Planete.rayonDuSol(p) + h,
          t: 0,
          life: 2.8,
          ph: rnd(0, 9),
          sp,
          e,
          w: Sphere.capAuHasard(p).multiplyScalar(0.008)
        });
      }
    }
    for (const z of this.zz) {
      /* réveillée, la bête ne ronfle plus */
      z.t += z.e && !z.e.dortVraiment() ? rdt * 8 : rdt;
      const k = z.t / z.life;
      if (k >= 1) {
        z.sp.visible = false;
        z.dead = true;
        continue;
      }
      z.p.addScaledVector(z.w, rdt).normalize();
      Sphere.repere(z.p);
      z.sp.position
        .copy(z.p)
        .multiplyScalar(z.r + k * 0.5)
        .addScaledVector(_b1, Math.sin(k * 5 + z.ph) * 0.06);
      const sc = 0.17 + k * 0.2;
      z.sp.scale.set(sc, sc, 1);
      z.sp.material.opacity = Math.min(1, k * 4, (1 - k) * 2.5) * 0.9;
    }
    this.zz = this.zz.filter(z => !z.dead);
  }

  modeleAileDAigle(side) {
    return Forme.assembler([
      [Forme.sphere(0.1, 10, 6), EGB, Forme.placeSimple(side * 0.09, 0, -0.005, 0.95, 0.08, 0.68)],
      [Forme.sphere(0.07, 8, 6), EGL, Forme.placeSimple(side * 0.08, 0.004, 0.025, 1, 0.08, 0.45)],
      [Forme.sphere(0.08, 8, 6), '#4a3220', Forme.placeSimple(side * 0.2, 0, -0.008, 1, 0.07, 0.7)],
      ...[0, 1, 2, 3, 4].map(j => [
        Forme.boite(0.085, 0.008, 0.017),
        EGD,
        Forme.placeSimple(side * (0.285 - j * 0.006), 0, 0.03 - j * 0.022)
      ])
    ]);
  }

  /* aile d'aigle : fold = 0 déployée selon l'angle a, 1 repliée le long du flanc (rémiges vers la queue) */
  poserAileDAigle(mesh, i, side, a, fold, flex = 0) {
    _eA
      .makeTranslation(side * (0.04 + 0.012 * fold), 0.022 + 0.01 * fold, 0.05 * fold)
      .multiply(_eB.makeRotationY(side * (1.42 * fold + flex)));
    _eA
      .multiply(_eB.makeRotationZ(side * (a * (1 - fold) - 0.32 * fold)))
      .multiply(_eB.makeRotationX(-1.25 * fold))
      .multiply(_eB.makeScale(1 - 0.27 * fold, 1, 1));
    mesh.setMatrixAt(i, _eB.multiplyMatrices(_zM, _eA));
  }

  modeleAileDeHeron(side) {
    return Forme.assembler([
      [Forme.sphere(0.05, 9, 5), '#9aa7b6', Forme.placeSimple(side * 0.075, 0, 0.012, 1.75, 0.16, 1)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.boite(0.026 + (i > 5 ? 0.004 : 0), 0.005, 0.1 + 0.006 * (i % 2) - (i > 6 ? 0.012 * (i - 6) : 0)),
        i > 3 ? '#2f3640' : '#8b96a3',
        Forme.placeSimple(side * (0.02 + 0.029 * i), -0.001 * i, -0.03 + 0.003 * i, 1, 1, 1, 0, side * (i > 4 ? -0.16 * (i - 4) : 0))
      ])
    ]);
  }

  toutesLesBetes() {
    return [...this.flock, ...contemplation.walkers, ...betesDesPays.boars, ...this.wolves, ...this.bears];
  }

  perchoirLibre(q) {
    return !this.toutesLesBetes().some(e => e.p.dot(q) > Math.cos(0.05 * (e.sc || 1)));
  }

  choisirPerchoir(k) {
    const c = k.cz,
      P = this.pack,
      E = this.eagle;
    c.t = rnd(8, 16);
    if (Horloge.faitNuit(k.p)) {
      c.job = 'goTree';
      c.tree = Sphere.plusProche(arbres, k.p, 0.5, z7Tree(k)) || c.tree;
      return;
    }
    const cc = Sphere.plusProcheParmi(this.carcass, k.p, 1);
    if (cc) {
      const busy =
        this.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.05)) ||
        (E && E.st === 'scav' && E.p.dot(cc.p) > Math.cos(0.02) && Math.random() < 0.5);
      if (busy) {
        c.job = 'wait';
        c.tree = Sphere.plusProche(arbres, cc.p, 0.12, z7Tree(k)) || c.tree;
        c.cc = cc;
        return;
      }
      c.job = 'scav';
      c.cc = cc;
      c.spot = Sphere.decaler(cc.p, rnd(0.006, 0.014), rnd(0, TAU), new V3());
      return;
    }
    if (E && E.st !== 'flee' && E.p.dot(k.p) > Math.cos(0.45) && !Horloge.faitNuit(E.p) && Math.random() < 0.45) {
      for (const o of corbeaux)
        if (o.p.dot(k.p) > Math.cos(0.3) && o.cz) {
          o.cz.job = 'mob';
          o.cz.tgt = E;
          o.cz.t = rnd(10, 16);
          o.cz.a = rnd(0, TAU);
        }
      return;
    }
    const ow = this.owls.find(o => o.st === 'perch' && o.p.dot(k.p) > Math.cos(0.4));
    if (ow && Math.random() < 0.2) {
      c.job = 'mob';
      c.tgt = ow;
      c.a = rnd(0, TAU);
      c.t = rnd(8, 12);
      return;
    }
    const x = Math.random(),
      sh = Sphere.plusProcheParmi(
        this.flock.filter(s => !s.lamb && s.st !== 'flee'),
        k.p,
        0.45
      );
    if (sh && x < 0.3 && !corbeaux.some(o => o !== k && o.cz && o.cz.job === 'ride' && o.cz.s === sh)) {
      c.job = 'ride';
      c.s = sh;
      c.t = rnd(15, 30);
      return;
    }
    const hd = Sphere.plusProcheParmi(
      [...this.flock, ...contemplation.walkers.filter(e => e.kind === 'deer'), ...betesDesPays.boars],
      k.p,
      0.5
    );
    if (hd && x < 0.75) {
      c.job = 'forage';
      c.spot = hd.perchoirSurLeDos();
      c.ref = hd;
      return;
    }
    c.job = 'goTree';
    c.tree = Sphere.plusProche(arbres, k.p, 0.4, z7Tree(k)) || c.tree;
  }

  /* --- Aigle --- */
  vivreAigle(dt) {
    const E = this.eagle;
    if (!E) return;
    const night = Horloge.faitNuit(E.p) && E.st !== 'carry';
    const move = sp => Animal.faireAvancer(E, sp, dt);
    if (night && !['roost', 'toRoost'].includes(E.st)) {
      if (E.st === 'perch' || E.st === 'eat') {
        E.st = 'roost';
        E.cargo = null;
      } else {
        E.st = 'toRoost';
        E.tree = Sphere.plusProche(arbres, E.p, 0.6, t => t.amt >= 1.5) || pick(arbres);
      }
    }
    E.fl = 0;
    E.low = 0;
    switch (E.st) {
      case 'toRoost':
      case 'carry':
      case 'toPerch': {
        const t = E.tree;
        if (!t) {
          E.st = 'soar';
          break;
        }
        const d = Math.acos(clamp(E.p.dot(t.p), -1, 1));
        E.fl = d < 0.03;
        Animal.orienter(E, t.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
        E.alt += ((d > 0.06 ? 1.6 : Dessin.cime(t) + 0.07 + (d / 0.06) * 1.2) - E.alt) * Math.min(1, dt * 2);
        if (d < 0.004) {
          E.p.copy(t.p);
          E.alt = Dessin.cime(t);
          E.t = E.st === 'carry' ? 14 : rnd(25, 45);
          E.st = E.st === 'carry' ? 'eat' : E.st === 'toPerch' ? 'perch' : 'roost';
        } else move(Math.min(0.06, d * 1.5 + 0.006));
        break;
      }
      case 'roost':
        if (!night) E.st = 'climb';
        break;
      case 'eat':
        if ((E.t -= dt) <= 0) {
          E.cargo = null;
          E.st = 'perch';
          E.t = rnd(15, 30);
        }
        if (E.mob > 2.5) {
          E.st = 'climb';
        }
        break;
      case 'perch':
        if ((E.t -= dt) <= 0 || E.mob > 2.5) {
          E.st = 'climb';
          if (E.mob > 2.5) Sons.bruit('eagle', E.p);
        }
        break;
      case 'fish': {
        const fp = E.fp,
          d = Math.acos(clamp(E.p.dot(fp), -1, 1));
        Animal.orienter(E, fp, d < 0.12 ? 1 : Math.min(1, dt * 3));
        E.alt += (Math.min(2.6, (d / 0.1) * 2.4 + 0.02) - E.alt) * Math.min(1, dt * 2.5);
        E.low = E.alt < 0.45;
        move(Math.min(0.06, d * 1.5 + 0.008));
        if (d < 0.006) {
          lancerParticule(2, fp.clone().multiplyScalar(R + 0.01), fp, 0, 0, 1.3, 0.16, '#fff');
          lancerGerbe(0, fp, ['#ffffff', '#cfeaff'], 9, 0.4, 1.5, 0.7, 0.05, 3);
          Sons.bruit('splash', fp);
          if (E.sure || Math.random() < 0.5) {
            E.cargo = 'f';
            E.st = 'carry';
            E.tree = Sphere.plusProche(arbres, E.p, 0.4, t => t.amt >= 1.5) || pick(arbres);
            contemplation.evenement(E.sure ? 'steal' : 'eaglefish', E.p);
            Carnet.remarquer(E.sure ? 'steal' : 'eaglefish', E.p);
          } else {
            E.st = 'climb';
            contemplation.evenement('eaglemiss', E.p);
          }
          E.sure = 0;
        }
        break;
      }
      case 'steal': {
        const o = E.ot;
        if (!o || !o.fish || o.st !== 'float') {
          E.st = 'climb';
          break;
        }
        const d = Math.acos(clamp(E.p.dot(o.p), -1, 1));
        Animal.orienter(E, o.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
        E.alt += (Math.min(2.6, (d / 0.1) * 2.4 + 0.1) - E.alt) * Math.min(1, dt * 2.5);
        move(Math.min(0.06, d * 1.5 + 0.008));
        if (d < 0.05) {
          const drop = Math.random() < 0.6;
          o.fish = 0;
          o.st = 'dive';
          o.t = rnd(3, 5);
          lancerParticule(2, o.p.clone().multiplyScalar(R + 0.01), o.p, 0, 0, 1, 0.12, '#fff');
          Sons.bruit('splash', o.p);
          if (drop) {
            E.st = 'fish';
            E.fp = o.p.clone();
            E.sure = 1;
          } else {
            E.st = 'climb';
            contemplation.evenement('stealmiss', E.p);
          }
        }
        break;
      }
      case 'climb':
        E.alt += (2.6 - E.alt) * Math.min(1, dt * 0.8);
        move(0.04);
        Animal.faireTourner(E, dt * 0.6);
        if (E.alt > 2.4) {
          E.st = 'soar';
          E.c.copy(E.p);
        }
        break;
      case 'flee':
        E.t -= dt;
        E.alt += (3.2 - E.alt) * Math.min(1, dt);
        Animal.orienter(E, E.c, Math.min(1, dt * 2));
        move(0.09);
        if (E.t <= 0 || E.p.dot(E.c) > Math.cos(0.02)) {
          E.st = 'soar';
          E.mob = 0;
        }
        break;
      case 'dive': {
        const r = E.prey;
        if (!r || r.alive === false || r.ss) {
          E.st = 'climb';
          break;
        }
        Animal.orienter(E, r.p, 1);
        const d = Math.acos(clamp(E.p.dot(r.p), -1, 1));
        E.alt = Math.max(0.05, Math.min(E.alt, (d / 0.12) * 2.6));
        move(0.075);
        if (d < 0.008) {
          if (Math.random() < 0.35) {
            r.alive = false;
            E.cargo = 'r';
            E.st = 'carry';
            E.tree = Sphere.plusProche(arbres, E.p, 0.3, t => t.amt >= 1) || pick(arbres);
            contemplation.evenement('eaglecatch', E.p);
          } else {
            E.st = 'climb';
            contemplation.evenement('eaglemiss', E.p);
          }
        }
        break;
      }
      case 'scav': {
        const cc = E.cc;
        if (!cc || cc.t <= 0 || this.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.04))) {
          E.st = 'climb';
          break;
        }
        const d = Math.acos(clamp(E.p.dot(cc.p), -1, 1));
        Animal.orienter(E, cc.p, d < 0.12 ? 1 : Math.min(1, dt * 3));
        if (d > 0.006) {
          E.alt += (Math.min(2.6, (d / 0.1) * 2.6) - E.alt) * Math.min(1, dt * 2);
          move(Math.min(0.05, d * 1.5 + 0.004));
        } else {
          E.alt += (0 - E.alt) * Math.min(1, dt * 3);
          E.landed = 1;
        }
        if (E.mob > 3) {
          E.st = 'flee';
          E.t = 10;
          E.c = Sphere.autourDe(E.p, 0.8, q => Planete.altitude(q) > 0, 20) || Sphere.lieuAuHasard();
        }
        break;
      }
      default: {
        /* soar */ if ((E.rt = (E.rt || 0) - dt) <= 0) {
          E.rt = rnd(35, 60);
          const tg = pick([
            ...(typeof lapins !== 'undefined' ? lapins.filter(r => r.alive !== false) : []),
            ...this.flock,
            ...this.carcass
          ]);
          if (tg) E.go = tg.p.clone();
        }
        if (E.go) {
          E.c.lerp(E.go, Math.min(1, dt * 0.05)).normalize();
        }
        E.a += dt * 0.4;
        E.c.addScaledVector(Sphere.capAuHasard(E.c), dt * 0.002).normalize();
        E.tournerDansLeCiel(E.c, 0.13, dt);
        move(0.05);
        E.alt += (2.6 + 0.25 * Math.sin(T * 0.3) - E.alt) * Math.min(1, dt);
        if (E.mob > 2.5) {
          E.st = 'flee';
          E.t = 12;
          E.c = Sphere.autourDe(E.p, 0.8, q => Planete.altitude(q) > 0, 20) || Sphere.lieuAuHasard();
          Sons.bruit('eagle', E.p);
          break;
        }
        if (!modeEnfants.on && Math.random() < dt * 0.25) {
          const r = Sphere.plusProcheParmi(lapins, E.p, 0.25);
          if (r) {
            E.st = 'dive';
            E.prey = r;
            Sons.bruit('eagle', E.p);
            Carnet.remarquer('eagle', E.p);
            break;
          }
        }
        if (!modeEnfants.on && Math.random() < dt * 0.03) {
          const fp = Sphere.chercherLieu(
            q => Planete.altitude(q) < -0.008 && Planete.altitude(q) > -0.06 && !Planete.estGelee(q) && !Planete.estPolaire(q),
            120,
            E.p,
            0.35
          );
          if (fp) {
            E.st = 'fish';
            E.fp = fp;
            E.sure = 0;
            Sons.bruit('eagle', E.p);
            break;
          }
        }
        if (Math.random() < dt * 0.6 && !(E.scd > T)) {
          const o = betesDesPays.otters.find(o => o.fish && o.st === 'float' && !Horloge.faitNuit(o.p) && o.p.dot(E.p) > Math.cos(2));
          if (o) {
            E.st = 'steal';
            E.ot = o;
            E.scd = T + rnd(150, 260);
            o.t = Math.max(o.t, 60);
            break;
          }
        }
        if (Math.random() < dt * 0.006) {
          const t = Sphere.plusProche(arbres, E.p, 0.4, t => t.amt >= 1.5 && !Planete.estPolaire(t.p));
          if (t) {
            E.st = 'toPerch';
            E.tree = t;
            break;
          }
        }
        if (Math.random() < dt * 0.05) {
          const cc = Sphere.plusProcheParmi(this.carcass, E.p, 0.6);
          if (cc && !this.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.05))) {
            E.st = 'scav';
            E.cc = cc;
            E.landed = 0;
          }
        }
      }
    }
    if (E.cargo && E.st !== 'carry' && E.st !== 'eat') E.cargo = null;
    E.mob = Math.max(0, E.mob - dt * 0.3);
  }

  /* --- Héron, écureuils, hérissons --- */
  estGrosseBete(p, a) {
    return Sphere.plusProcheParmi(
      [...this.bears, ...this.wolves, ...contemplation.walkers.filter(e => e.run > 0), ...this.foxes.filter(f => f.st !== 'sleep')],
      p,
      a
    );
  }

  vivreHeron(dt) {
    for (const h of this.herons) {
      if (h.st === 'stand') h.moving = 0;
      if (h.st === 'fly') {
        h.k += dt / h.dur;
        h.p.copy(h.from).lerp(h.to, Math.min(1, h.k)).normalize();
        Animal.orienter(h, h.to, 1);
        if (h.k >= 1) {
          h.st = 'stand';
          h.t = rnd(3, 6);
        }
        continue;
      }
      const th =
        this.estGrosseBete(h.p, 0.1) ||
        Sphere.plusProcheParmi(
          contemplation.walkers.filter(e => e.moving && e.kind !== 'peng'),
          h.p,
          0.045
        );
      if (th) {
        const q = Sphere.autourDe(h.p, 0.3, q => okShallow(q) && q.dot(th.p) < Math.cos(0.12), 30);
        if (q) {
          h.st = 'fly';
          h.from = h.p.clone();
          h.to = q;
          h.k = 0;
          h.dur = Math.acos(clamp(h.p.dot(q), -1, 1)) / 0.05 + 1;
          Sons.bruit('heron', h.p);
          contemplation.evenement('heronfly', h.p);
          Carnet.remarquer('heronfly', h.p);
          continue;
        }
      }
      if (Horloge.faitNuit(h.p)) {
        h.st = 'stand';
        h.sleep = 1;
        continue;
      }
      h.sleep = 0;
      if (h.st === 'strike') {
        h.k += dt / 0.7;
        if (h.k >= 0.5 && !h.hit) {
          h.hit = 1;
          const q = h.p.clone().addScaledVector(h.h, 0.012).normalize();
          lancerParticule(2, q.multiplyScalar(R + 0.01), h.p, 0, 0, 0.8, 0.08, '#fff');
          h.fish = h.sard ? Math.random() < 0.75 : Math.random() < 0.4;
          if (h.sard) {
            h.sard = 0;
            if (h.fish && bancsDePoissons.manger(h.p, 0.06)) {
              contemplation.evenement('heronsard', h.p);
            }
          }
          if (h.fish) {
            Carnet.remarquer('heron', h.p);
            contemplation.evenement('heron', h.p);
          }
        }
        if (h.k >= 1) {
          h.st = h.fish ? 'swallow' : 'stand';
          h.t = h.fish ? 1.2 : rnd(3, 7);
        }
        continue;
      }
      if (h.st === 'swallow') {
        if ((h.t -= dt) <= 0) {
          h.st = 'stand';
          h.t = rnd(3, 7);
        }
        continue;
      }
      if (h.st === 'stalk') {
        if (Animal.marcherVers(h, h.tg, 0.0025, dt, okShallow) || h.done || (h.t -= dt) <= 0) {
          h.done = false;
          h.st = 'stand';
          h.t = rnd(2, 5);
        }
        continue;
      }
      if ((h.t -= dt) <= 0) {
        if (!modeEnfants.on && Math.random() < 0.55) {
          h.st = 'strike';
          h.k = 0;
          h.hit = 0;
        } else {
          h.st = 'stalk';
          h.tg = Sphere.autourDe(h.p, 0.02, okShallow, 10) || h.p.clone();
          h.t = 6;
        }
      }
    }
  }

  vivreEcureuils(dt) {
    for (const s of this.squirrels) {
      const t = s.tree;
      if (!t || t.amt < 1) {
        s.tree = Sphere.plusProche(arbres, s.p, 0.3, t => t.amt >= 1);
        continue;
      }
      const th = Sphere.plusProcheParmi(
        [
          ...this.foxes.filter(f => f.st !== 'sleep'),
          ...this.wolves,
          ...this.bears.filter(b => b.st !== 'sleep'),
          ...(alliances.L ? [alliances.L] : [])
        ],
        s.p,
        0.05
      );
      if (th && (s.st === 'ground' || s.st === 'down')) {
        s.st = 'run';
        s.flee = 1;
      }
      switch (s.st) {
        case 'top':
          s.k = 1;
          s.moving = 0;
          s.p.copy(t.p);
          if (s.chat > 0) s.chat -= dt;
          if ((s.t -= dt) <= 0 && !Horloge.faitNuit(s.p) && !th) {
            s.st = 'down';
          } else if (s.t <= 0) s.t = 4;
          break;
        case 'down':
          s.fresh = 0;
          s.k -= dt / 1.4;
          s.p.copy(t.p);
          if (s.k <= 0) {
            s.k = 0;
            s.st = 'ground';
            s.t = rnd(6, 12);
            s.hopT = 0.3;
          }
          break;
        case 'up':
          s.k += dt / (s.flee ? 0.7 : 1.2);
          s.p.copy(t.p);
          if (s.k >= 1) {
            s.k = 1;
            s.st = 'top';
            s.t = rnd(5, 12);
            if (s.flee) {
              s.chat = 3;
              s.flee = 0;
              Sons.bruit('squeak', s.p);
              Carnet.remarquer('squirrel', s.p);
              contemplation.evenement('squirrel', s.p);
            }
          }
          break;
        case 'run':
          if (Animal.marcherVers(s, s.tree.p, s.flee ? 0.03 : 0.014, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES) || s.done) {
            s.done = false;
            s.st = 'up';
          }
          break;
        case 'ground': {
          if (vieDesPlantes.on && vieDesPlantes.ecureuils(s, dt)) break;
          if ((s.hopT -= dt) <= 0) {
            s.hopT = rnd(0.8, 2);
            s.tg = Math.random() < 0.6 ? Sphere.autourDe(t.p, 0.025, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 8) : null;
            s.dig = s.tg ? 0 : ecosysteme.si === 2 ? 1.2 : 0.6;
          }
          if (s.dig > 0) {
            s.dig -= dt;
            s.moving = 0;
          } else if (s.tg && Animal.marcherVers(s, s.tg, 0.012, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES)) s.tg = null;
          if ((s.t -= dt) <= 0 || Horloge.faitNuit(s.p)) {
            const nt = Math.random() < 0.5 && Sphere.plusProche(arbres, s.p, 0.07, x => x !== t && x.amt >= 1.5);
            if (nt) s.tree = nt;
            s.st = 'run';
          }
          break;
        }
      }
    }
  }

  vivreHerissons(dt) {
    for (const g of this.hogs) {
      if (grandeNuitDHiver.on && grandeNuitDHiver.herisson(g, dt)) continue;
      const night = Horloge.faitNuit(g.p);
      const th = Sphere.plusProcheParmi(
        [
          ...this.foxes,
          ...this.wolves,
          ...(alliances.L ? [alliances.L] : []),
          ...(alliances.B && alliances.B.st !== 'in' ? [alliances.B] : [])
        ],
        g.p,
        0.03
      );
      if (th && g.st !== 'sleep') {
        if (g.st !== 'curl') {
          g.st = 'curl';
          contemplation.evenement('hog', g.p);
          Carnet.remarquer('hog', g.p);
        }
        g.t = 5;
        g.moving = 0;
        continue;
      }
      if (g.st === 'curl') {
        if ((g.t -= dt) <= 0) g.st = night ? 'walk' : 'sleep';
        continue;
      }
      if (!night) {
        if (g.p.dot(g.home) < Math.cos(0.01)) Animal.marcherVers(g, g.home, 0.005, dt, Planete.convientAuxCerfs);
        else {
          g.st = 'sleep';
          g.moving = 0;
        }
        if (g.st === 'sleep') g.moving = 0;
        continue;
      }
      if (g.st === 'sleep') g.st = 'walk';
      g.antCd = (g.antCd ?? rnd(5, 20)) - dt;
      if (g.st === 'sniff') {
        g.moving = 0;
        if (g.ant && g.near) {
          Animal.orienter(g, g.ant.p, 1);
          z8Eat(g.ant, g.p, dt, 0.8);
        }
        if ((g.t -= dt) <= 0) {
          g.st = 'walk';
          if (g.near) {
            g.ant = null;
            g.near = 0;
            g.antCd = rnd(80, 130);
          }
        }
        continue;
      }
      if (!g.ant && g.antCd <= 0) {
        g.antCd = 6;
        const N = vieDesFourmis.foret(g.p, 0.3, true);
        if (N) {
          g.ant = N;
          g.antT = 0;
          N.busy = 60;
          g.tg = Sphere.decaler(N.p, 0.026, rnd(0, TAU), new V3());
        }
      }
      if (g.ant && (g.antT += dt) > 70) {
        g.ant = null;
        g.tg = null;
        g.antCd = 60;
      }
      if (!g.tg) g.tg = Sphere.autourDe(g.home, 0.06, Planete.convientAuxCerfs, 10) || g.home.clone();
      if (Animal.marcherVers(g, g.tg, g.ant ? 0.0065 : 0.0045, dt, Planete.convientAuxCerfs) || g.done) {
        g.done = false;
        g.tg = null;
        g.st = 'sniff';
        g.t = rnd(2, 5);
        if (g.ant) {
          if (g.p.dot(g.ant.p) > Math.cos(0.05)) {
            g.near = 1;
            g.t = rnd(10, 15);
            contemplation.evenement('anthog', g.p);
            Carnet.remarquer('anthog', g.p);
          } else g.ant = null;
        }
      }
    }
  }

  tournerVers(s, to, k) {
    _v5.copy(to).addScaledVector(s.p, -s.p.dot(to));
    if (_v5.lengthSq() < 1e-9) return;
    s.head.lerp(_v5.normalize(), Math.min(1, k)).addScaledVector(s.p, -s.p.dot(s.head));
    if (s.head.lengthSq() < 1e-6) s.head.copy(Sphere.capAuHasard(s.p));
    s.head.normalize();
  }

  tournerDoucementVers(e, to, k) {
    _oa.copy(to).addScaledVector(e.p, -e.p.dot(to));
    if (_oa.lengthSq() < 1e-12) return;
    e.h.lerp(_oa.normalize(), Math.min(1, k)).addScaledVector(e.p, -e.p.dot(e.h));
    if (e.h.lengthSq() < 1e-8) e.h.copy(Sphere.capAuHasard(e.p));
    e.h.normalize();
  }

  sEloignerDe(p, q, a) {
    _ecP
      .copy(p)
      .sub(q)
      .addScaledVector(p, -p.dot(_ecP.copy(p).sub(q)));
    if (_ecP.lengthSq() < 1e-10) _ecP.copy(Sphere.capAuHasard(p));
    return p.clone().multiplyScalar(Math.cos(a)).addScaledVector(_ecP.normalize(), Math.sin(a)).normalize();
  }

  dessinerAigle(rdt, now) {
    const E = this.eagle;
    let i = 0;
    if (E) {
      const st = E.st,
        perch = st === 'roost' || st === 'eat' || st === 'perch' || (st === 'scav' && E.landed && E.alt < 0.1),
        glide = st === 'soar' || (st === 'flee' && Math.sin(now * 2) > 0),
        night = Horloge.faitNuit(E.p);
      if (E.va === undefined) E.va = E.alt;
      E.va += (E.alt - E.va) * Math.min(1, rdt * (perch || st === 'dive' ? 6 : 3));
      /* petits gestes au perchoir */
      for (const k of ['pr', 'rs', 'ws']) E[k] = Math.max(0, (E[k] || 0) - rdt);
      if (perch && st !== 'eat' && !(st === 'scav') && (E.lt = (E.lt ?? 1) - rdt) <= 0) {
        E.lt = night ? rnd(6, 12) : rnd(1.5, 4);
        const x = Math.random();
        if (night) E.hy = rnd(-0.3, 0.3);
        else if (x < 0.15) {
          E.pr = 2.6;
          E.ps = Math.random() < 0.5 ? 1 : -1;
        } else if (x < 0.25) E.rs = 0.9;
        else if (x < 0.33) {
          E.ws = 1.8;
          E.wsd = Math.random() < 0.5 ? 1 : -1;
        } else E.hy = rnd(-1.6, 1.6);
      }
      if (!perch) E.hy = 0;
      E.hyv = (E.hyv || 0) + ((E.hy || 0) - (E.hyv || 0)) * Math.min(1, rdt * (perch ? 10 : 3));
      const pr = E.pr > 0 ? Math.sin(Math.min(1, E.pr / 2.6) * Math.PI) : 0,
        rs = E.rs > 0 ? Math.sin((E.rs / 0.9) * Math.PI) : 0,
        ws = E.ws > 0 ? Math.sin((E.ws / 1.8) * Math.PI) : 0,
        mantle = st === 'eat' || (st === 'scav' && perch);
      const flare = E.fl || E.low || (st === 'dive' && E.alt < 0.5);
      const pitc_ = perch
        ? (night ? -0.7 : -0.8) + (mantle ? 0.45 + 0.12 * Math.max(0, Math.sin(now * 3)) : 0)
        : st === 'dive'
          ? flare
            ? -0.5
            : 0.75
          : flare
            ? -0.55
            : st === 'climb'
              ? -0.25
              : -0.05;
      const V = E.poserSonVol(rdt, st, perch, glide, flare, pitc_, perch ? rs * 0.12 * Math.sin(now * 34) : 0),
        pitch = V.pi,
        roll = V.ro;
      Dessin.repereEn(
        E.vp,
        V.h,
        Math.max(V.so, Planete.rayonDuSol(E.vp) - E.va * 0.7) + E.va + (perch ? 0.08 : 0),
        TAILLES.eagle,
        pitch,
        roll,
        perch ? Math.sin(now * 0.25 + E.ph) * 0.25 : 0,
        perch ? (night ? 0.94 : 1) + rs * 0.12 : 1
      );
      z2Eagle.setMatrixAt(0, _zM);
      /* ailes */
      let aL,
        aR,
        fL,
        fR,
        fx = 0;
      if (perch) {
        fL = fR = mantle ? 0.3 : 1 - rs * 0.3;
        aL = aR = mantle ? -0.5 + 0.05 * Math.sin(now * 2) : -0.2;
        if (ws > 0) {
          if (E.wsd === 1) {
            fL = 1 - ws * 0.95;
            aL = -0.85;
          } else {
            fR = 1 - ws * 0.95;
            aR = -0.85;
          }
        }
      } else if (flare) {
        fL = fR = 0;
        aL = aR = 0.5;
      } else if (st === 'dive') {
        fL = fR = 0.55;
        aL = aR = 0.2;
      } else if (glide) {
        fL = fR = 0;
        aL = aR = 0.1 + 0.03 * Math.sin(now * 1.5);
        fx = 0.06 * Math.sin(now * 0.9 + E.ph);
      } else {
        fL = fR = 0;
        aL = aR = 0.08;
      }
      E.ajusterSesAiles(rdt, aL, aR, fL, fR, perch);
      {
        const b = V.ba * Math.sin(V.ph);
        this.poserAileDAigle(z2EagleL, 0, 1, V.aL + b, V.fL, fx);
        this.poserAileDAigle(z2EagleR, 0, -1, V.aR + b, V.fR, -fx);
      }
      /* tête : elle compense l'inclinaison du corps, regarde autour, se lisse les plumes, arrache la nourriture */
      const hy = perch ? E.hyv * (1 - pr) + (pr ? pr * (E.ps || 1) * 2.1 : 0) : 0,
        hn = perch
          ? mantle
            ? 0.85 + 0.35 * Math.max(0, Math.sin(now * 4.5))
            : pr * 0.9 + (night ? 0.2 : 0)
          : st === 'dive'
            ? -0.35
            : flare
              ? 0.2
              : 0.15,
        ht = perch ? pr * 0.3 * Math.sin(now * 9) : 0;
      _eA.makeTranslation(0, 0.05, 0.135).multiply(_eB.makeRotationX(-pitch));
      _eE.set(hn, hy, ht, 'YXZ');
      _eA.multiply(_eB.makeRotationFromEuler(_eE));
      _eB.multiplyMatrices(_zM, _eA);
      z2EagleH.setMatrixAt(0, _eB);
      /* la proie dans les serres, puis sur la branche */
      let rc = 0,
        fc = 0;
      if (E.cargo && (st === 'carry' || st === 'eat')) {
        if (st === 'carry') _eA.makeTranslation(0, -0.13, 0.04).multiply(_eB.makeScale(0.95, 0.95, 0.95));
        else {
          const k = clamp(E.t / 14, 0.3, 1);
          _eA
            .makeTranslation(0, -0.1, 0.1)
            .multiply(_eB.makeRotationX(0.8))
            .multiply(_eB.makeScale(0.95, 0.95 * k, 0.95));
        }
        _eB.multiplyMatrices(_zM, _eA);
        if (E.cargo === 'f') {
          z2CargoFM.setMatrixAt(0, _eB);
          fc = 1;
        } else {
          z2CargoRM.setMatrixAt(0, _eB);
          rc = 1;
        }
      }
      z2CargoRM.count = rc;
      z2CargoFM.count = fc;
      i = 1;
    } else z2CargoRM.count = z2CargoFM.count = 0;
    z2Eagle.count = z2EagleL.count = z2EagleR.count = z2EagleH.count = i;
  }

  vivreChouettes(dt) {
    for (const o of this.owls) {
      const night = Horloge.faitNuit(o.p),
        t = o.tree;
      if (!t) continue;
      o.hoot = Math.max(0, (o.hoot || 0) - dt);
      o.kew = Math.max(0, (o.kew || 0) - dt);
      o.awake = Math.max(0, (o.awake || 0) - dt);
      if (o.st === 'perch') {
        o.p.copy(t.p);
        o.r = owlTop(t);
        if (o.reply > 0 && (o.reply -= dt) <= 0) {
          o.kew = 0.7;
          o.yt = clamp(o.angleDeLaTete(), -1.7, 1.7);
          Sons.bruit('kewick', o.p);
          Carnet.remarquer('duet', o.p);
          contemplation.evenement('duet', o.p);
        }
        if (o.eat > 0) {
          if ((o.eat -= dt) <= 0) {
            o.prey = 0;
            o.gulp = 0.5;
            contemplation.evenement('owlgulp', o.p);
          }
          continue;
        }
        if (night) {
          if ((o.hootT = (o.hootT ?? rnd(4, 12)) - dt) <= 0 && !o.hoot) {
            o.hoot = 2.6;
            o.hootT = rnd(28, 55);
            Sons.bruit('hoot', o.p);
            contemplation.evenement('hoot', o.p);
            const m = this.owls.find(q => q !== o && q.st !== 'swoop' && q.st !== 'pounce');
            if (m && Math.random() < 0.85) m.reply = rnd(2.8, 3.6);
          }
          if (!o.hoot && (o.huntCd = (o.huntCd ?? rnd(6, 14)) - dt) <= 0) {
            o.huntCd = rnd(4, 8);
            const v = Sphere.plusProche(betesDesPays.voles || [], o.p, 0.3, v => (v.st === 'out' || v.st === 'up') && !v.sub);
            if (v) {
              o.look = v;
              o.lookT = rnd(1.6, 2.6);
            }
          }
          if (o.look) {
            if (!(o.look.st === 'out' || o.look.st === 'up')) o.look = null;
            else if ((o.lookT -= dt) <= 0) {
              const v = o.look;
              o.look = null;
              o.st = 'swoop';
              o.tgt = v;
              o.from = t;
              o.r0 = o.r;
              o.k = 0;
              o.d0 = Math.max(0.004, Sphere.distance(o.p, v.p));
              o.h.copy(_zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p)).normalize());
              v.owl = o;
              contemplation.evenement('owlswoop', o.p);
              continue;
            }
          }
        }
        if ((o.t -= dt * (night ? 1 : 0.15)) <= 0) {
          const n = Sphere.plusProche(arbres, o.p, 0.35, q => q !== t && q.amt >= 1.5 && q.p.dot(o.p) < Math.cos(0.06));
          if (n) o.volerVersLArbre(n, 0.7);
          else o.t = 5;
        }
        continue;
      }
      if (o.st === 'swoop') {
        const v = o.tgt;
        if (!v || v.st === 'hide') {
          o.tgt = null;
          if (v) contemplation.evenement('owlmiss', o.p);
          o.volerVersLArbre(t, 0.3);
          continue;
        }
        _zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p));
        if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
        const left = Sphere.distance(o.p, v.p);
        Animal.faireAvancer(o, Math.min(0.07, left / dt), dt);
        o.k = clamp(1 - left / o.d0, 0, 1);
        const g = Planete.rayonDuSol(o.p) + 0.015;
        o.r = g + (o.r0 - g) * Math.pow(1 - o.k, 1.7);
        if (o.k > 0.7 && !v.heard) {
          v.heard = 1;
          if (Math.random() < 0.4) {
            v.st = 'flee';
            v.mv = 0;
          }
        }
        if (left < 0.004 || o.k >= 1) {
          o.st = 'pounce';
          o.t = 1.6;
          o.r = g;
          const got = v.st !== 'flee' && Math.random() < 0.55;
          o.got = got;
          lancerGerbe(0, o.p, ecosysteme.si === 3 ? ['#ffffff', '#e8f2ff'] : ['#8fbf5a', '#c9d98a'], 7, 0.5, 0.9, 0.7, 0.04, 3);
          if (got) {
            v.finirSaVie();
            contemplation.evenement('owlhunt', o.p);
            Carnet.remarquer('owlhunt', o.p);
          } else {
            v.owl = null;
            contemplation.evenement('owlmiss', o.p);
          }
        }
        continue;
      }
      if (o.st === 'pounce') {
        o.r = Planete.rayonDuSol(o.p) + 0.012;
        if ((o.t -= dt) <= 0) {
          o.prey = o.got ? 1 : 0;
          o.volerVersLArbre(t, 0.25);
        }
        continue;
      }
      /* vol d'arbre en arbre (ou retour au perchoir) */
      const tp = t.p;
      _zt.copy(tp).addScaledVector(o.p, -o.p.dot(tp));
      if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
      const left = Sphere.distance(o.p, tp);
      Animal.faireAvancer(o, Math.min(0.045, left / dt), dt);
      o.k = clamp(1 - left / o.d0, 0, 1);
      o.r = (o.r0 ?? owlTop(t)) * (1 - o.k) + owlTop(t) * o.k + Math.sin(Math.PI * o.k) * (o.arc ?? 0.7);
      if (left < 0.004) {
        o.st = 'perch';
        o.t = rnd(12, 26);
        o.from = t;
        if (o.prey) {
          o.eat = rnd(6, 9);
          o.huntCd = rnd(40, 80);
          contemplation.evenement('owleat', o.p);
        }
      }
    }
  }

  dessinerChouettes(rdt, now) {
    let i = 0;
    for (const o of this.owls) {
      const t = o.tree;
      if (!t || i >= 3) continue;
      const perch = o.st === 'perch',
        nt = Horloge.faitNuit(o.p),
        tr = o.r ?? owlTop(t);
      o.vr = o.vr == null ? tr : o.vr + (tr - o.vr) * Math.min(1, rdt * 12);
      /* regard : la tête tourne, le corps presque pas */
      if (perch) {
        if ((o.lt = (o.lt ?? 0) - rdt) <= 0) {
          o.lt = nt ? rnd(1, 2.8) : rnd(4, 9);
          const x = Math.random();
          if (o.look) o.yt = 0;
          else o.yt = clamp(nt ? rnd(-2.3, 2.3) : rnd(-0.5, 0.5), -2.3, 2.3);
          if (x < 0.18) o.ruf = 0.7;
          else if (x < 0.32) {
            o.str = 1.5;
            o.sd = Math.random() < 0.5 ? 1 : -1;
          } else if (x < 0.5 && nt) o.bob = 1.4;
          else if (x < 0.6 && !nt) o.peek = 1.5;
        }
      } else o.yt = 0;
      o.yw = (o.yw || 0) + ((o.yt || 0) - (o.yw || 0)) * Math.min(1, rdt * (perch ? 9 : 4));
      for (const k of ['ruf', 'str', 'bob', 'peek', 'gulp']) o[k] = Math.max(0, (o[k] || 0) - rdt);
      if (nt && perch && (o.bt = (o.bt ?? 2) - rdt) <= 0) {
        o.bt = rnd(2.5, 6);
        o.blk = 0.16;
      }
      o.blk = Math.max(0, (o.blk || 0) - rdt);
      const rf = o.ruf > 0 ? Math.sin((o.ruf / 0.7) * Math.PI) : 0,
        sleep = perch && !nt && !(o.awake > 0);
      /* hululement : la gorge gonfle à chaque note, la tête plonge un peu */
      let note = 0;
      if (o.hoot > 0) {
        const h = 2.6 - o.hoot;
        note =
          h < 0.55
            ? Math.sin((h / 0.55) * Math.PI)
            : h > 1.05 && h < 1.25
              ? Math.sin(((h - 1.05) / 0.2) * Math.PI) * 0.6
              : h > 1.4 && h < 2.4
                ? (0.5 + 0.5 * Math.sin((h - 1.4) * 40)) * Math.sin((h - 1.4) * Math.PI)
                : 0;
      }
      const kw = o.kew > 0 ? Math.sin((o.kew / 0.7) * Math.PI) : 0,
        bob = o.bob > 0 ? Math.sin((o.bob / 1.4) * Math.PI) : 0;
      let pitch = 0,
        roll = 0,
        sy = 1,
        sc = 1.8;
      if (perch) {
        sy = (sleep ? 0.93 : 1) + 0.025 * Math.sin(now * 1.5 + o.id * 2) + rf * 0.12 + note * 0.06;
        sc *= 1 + rf * 0.1 + (sleep ? 0.04 : 0);
        pitch = o.eat > 0 ? 0.25 : sleep ? 0.06 : -0.04;
        roll = rf * 0.07 * Math.sin(now * 30) + bob * 0.18 * Math.sin(o.bob * 9);
      } else if (o.st === 'swoop') {
        pitch = o.k > 0.75 ? -0.15 - (o.k - 0.75) * 3 : 0.25;
      } else if (o.st === 'pounce') {
        pitch = 0.5 + 0.08 * Math.sin(now * 9);
        sy = 0.9;
      } else pitch = -0.08;
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), o.vr, sc, pitch, roll, perch ? o.yw * 0.12 : 0, sy);
      z2Owl.setMatrixAt(i, _zM);
      /* ailes */
      const sk = o.str > 0 ? Math.sin((o.str / 1.5) * Math.PI) : 0;
      let aL,
        aR,
        fL = 1,
        fR = 1;
      if (perch) {
        aL = aR = -0.3;
        fL = fR = 1 - rf * 0.25;
        if (sk > 0) {
          if (o.sd === 1) {
            aL = -0.75;
            fL = 1 - sk * 0.9;
          } else {
            aR = -0.75;
            fR = 1 - sk * 0.9;
          }
        }
      } else if (o.st === 'pounce') {
        aL = aR = -0.35 + 0.06 * Math.sin(now * 7);
        fL = fR = 0;
      } else if (o.st === 'swoop') {
        aL = aR = o.k > 0.75 ? 0.5 + Math.sin(now * 14) * 0.25 : 0.18;
        fL = fR = 0;
      } else {
        const glide = Math.sin(now * 1.1 + o.id) > 0.25,
          f = glide ? 0.1 + 0.04 * Math.sin(now * 2) : Math.sin(now * 7 + o.id) * 0.8;
        aL = aR = f;
        fL = fR = o.k > 0.9 ? (o.k - 0.9) * 6 : 0;
      }
      this.poserAileDeChouette(z2OwlL, i, 1, aL, clamp(fL, 0, 1));
      this.poserAileDeChouette(z2OwlR, i, -1, aR, clamp(fR, 0, 1));
      /* tête */
      const hy = perch ? o.yw * 0.88 : 0,
        hp =
          (o.eat > 0
            ? 0.55 + 0.25 * Math.max(0, Math.sin(now * 5))
            : o.look && perch
              ? 0.35 + 0.04 * Math.sin(now * 3)
              : sleep
                ? 0.22
                : o.st === 'swoop'
                  ? 0.5
                  : o.st === 'pounce'
                    ? 0.6
                    : 0) +
          note * 0.28 -
          kw * 0.3 -
          (o.gulp > 0 ? Math.sin((o.gulp / 0.5) * Math.PI) * 0.5 : 0),
        ht =
          bob * 0.4 * Math.sin(o.bob * 7) +
          (o.look && perch ? 0.25 * Math.sin(now * 2.2) : 0) +
          (perch && nt && !o.look && !o.hoot ? 0.18 * Math.sin(Dessin.parPaliers(now * 0.5 + o.id) * 2.1) : 0);
      _zE.set(hp, hy, ht, 'YXZ');
      _oA.makeTranslation(0, 0.14 + bob * 0.012 * Math.sin(o.bob * 14), 0.006).multiply(_oB.makeRotationFromEuler(_zE));
      _oB.multiplyMatrices(_zM, _oA);
      z2OwlH.setMatrixAt(i, _oB);
      /* paupières : fermées le jour, clignent la nuit, s'ouvrent à moitié pour lorgner */
      let lid = sleep ? (o.peek > 0 ? 0.45 : 1) : o.blk > 0 ? 1 : o.eat > 0 ? 0.3 : o.hoot > 0 ? 0.25 : 0;
      if (o.st !== 'perch') lid = o.st === 'pounce' ? 0.5 : 0;
      if (lid < 0.03) _oA.makeScale(0, 0, 0);
      else _oA.makeTranslation(0, 0.039 + 0.0145 * (1 - lid), 0).multiply(_zR.makeScale(1, lid, 1));
      z2OwlLid.setMatrixAt(i, _zR.multiplyMatrices(_oB, _oA));
      /* la proie dans les serres */
      if (!o.hm) o.hm = new THREE.Matrix4();
      o.hmOn = false;
      if (o.prey && !perch) {
        _oA.makeTranslation(0, -0.02, 0.02).multiply(_zR.makeScale(0.85, 0.85, 0.85));
        o.hm.multiplyMatrices(_zM, _oA);
        o.hmOn = true;
      } else if (o.prey && o.eat > 0) {
        _oA
          .makeTranslation(0, -0.02, 0.05)
          .multiply(_zR.makeRotationX(0.9))
          .multiply(_zW.makeScale(0.8, 0.8, 0.8 * clamp(o.eat / 6, 0.3, 1)));
        o.hm.multiplyMatrices(_oB, _oA);
        o.hmOn = true;
      }
      i++;
    }
    z2Owl.count = z2OwlL.count = z2OwlR.count = z2OwlH.count = z2OwlLid.count = i;
  }
}
var betes = new Menagerie();
