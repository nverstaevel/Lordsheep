class VueContemplation {
  idle = 99;
  balade = true;
  poems = true;
  poemT = 7;
  poemGap = 0;
  lastPoems = [];
  camTg = null;
  camD = 24;
  camT = 4;
  poiK = '';
  flocks = [];
  fish = [];
  whales = [];
  walkers = [];
  bf = [];
  ff = [];
  drift = [];
  mist = [];
  rb = null;
  rbT = 30;
  shootT = 12;
  t1 = 0;
  C = {};
  info = '';
  tod = '';
  evQ = [];
  vc = new V3(1, 0, 0);
  sec = 0;

  /* la murmuration : à l'automne et en hiver, une nuée d'étourneaux danse au crépuscule */
  vivreMurmuration(dt) {
    if (reveries.mT === undefined) reveries.mT = 6;
    const M = this.flocks.find(f => f.murm),
      vc = this.vc,
      nd = vc.dot(directionDuSoleil);
    if (M) {
      M.life -= dt;
      M.p.addScaledVector(vc, dt * 0.012).normalize();
      M.h.addScaledVector(M.p, -M.p.dot(M.h)).normalize();
      if (M.st === 'ground') M.st = 'fly';
      if (M.st === 'fly' && M.p.dot(vc) > Math.cos(0.35)) {
        if (!M.seen) {
          M.seen = 1;
          this.evenement('murm', M.p);
        }
        Carnet.inscrire('murm');
      }
      if (M.life <= 0 && (M.st === 'roost' || M.p.dot(vc) < Math.cos(0.7))) this.flocks.splice(this.flocks.indexOf(M), 1);
      return;
    }
    if (ecosysteme.si < 2 || nd < 0.05 || nd > 0.62 || (reveries.mT -= dt) > 0) return;
    reveries.mT = rnd(60, 110);
    const F = czFlock(Sphere.decaler(vc, 0.16, rnd(0, TAU), new V3()));
    F.murm = 1;
    F.k = { n: 'étourneaux', c: '#2c2833', w: '#201c26' };
    F.sp = 0.012;
    F.alt = 1.9;
    F.life = 90;
    F.n = SUR_TELEPHONE ? 32 : 52;
    F.birds = Array.from({ length: F.n }, (_, i) => ({ dx: rnd(-0.09, 0.09), dy: rnd(-0.09, 0.09), ph: rnd(0, 9), i }));
    this.flocks.push(F);
  }

  troupeau(kind, ok, n, near) {
    let c = null;
    for (let i = 0; i < 3000 && !c; i++) {
      const q = near ? Sphere.autourDe(near, 0.25, ok, 1) : Sphere.lieuAuHasard();
      if (q && ok(q) && (kind !== 'deer' || Planete.bruitDeForet(q) > 0.05 || i > 1500)) c = q;
    }
    if (!c) return;
    const taken = [];
    for (let i = 0; i < n; i++) {
      const p =
        Sphere.placeLibre(
          c,
          kind === 'peng' ? 0.1 : kind === 'camel' ? 0.12 : 0.09,
          ok,
          taken,
          kind === 'peng' ? 0.035 : kind === 'camel' ? 0.09 : 0.065
        ) || c.clone();
      taken.push(p);
      this.walkers.push(
        new Marcheur({
          kind,
          p,
          head: Sphere.capAuHasard(p),
          hc: c,
          ok,
          tg: null,
          st: 'walk',
          t: rnd(0, 4),
          sc:
            kind === 'deer'
              ? i === n - 1
                ? 0.9
                : rnd(1.35, 1.5)
              : kind === 'camel'
                ? i === n - 1
                  ? 1.05
                  : rnd(1.45, 1.6)
                : rnd(1.4, 1.6),
          stag: kind === 'deer' && i === 0,
          id: i,
          ph: rnd(0, 9)
        })
      );
    }
  }

  commencer() {
    this.terminer(true);
    document.body.classList.add('cozy');

    for (let i = 0; i < 5; i++) this.flocks.push(czFlock(Sphere.lieuAuHasard()));
    for (let i = 0; i < CZWH; i++) {
      let q = null;
      for (let k = 0; k < 4000 && !q; k++) {
        const d = Sphere.lieuAuHasard();
        if (Baleine.estAuLarge(d)) q = d;
      }
      /* pas de grand bassin : l'eau la plus profonde qu'on trouve */
      if (!q)
        for (let k = 0; k < 900; k++) {
          const d = Sphere.lieuAuHasard();
          if (Math.abs(d.y) < Baleine.LIMITE - 0.06 && (!q || Planete.altitude(d) < Planete.altitude(q))) q = d;
        }
      if (q)
        this.whales.push(new Baleine({ p: q, h: Sphere.capAuHasard(q), st: 'swim', t: rnd(6, 20), r: R - 0.45, pitch: 0, roll: 0, id: i }));
    }
    this.troupeau('deer', Planete.convientAuxCerfs, 4, ruisseaux.chercherUnPre(Planete.convientAuxCerfs));
    this.troupeau('deer', Planete.convientAuxCerfs, 3);
    if (biomes.des) this.troupeau('camel', okCamel, 3, biomes.des.p);
    vieDesManchots.commencer();
    betes.commencer();
    this.idle = 99;
    this.poemT = 5;
    this.camT = 3;
    this.camD = 24;
    this.rbT = 25;
    this.shootT = 8;
    this.lastPoems = [];
    relireLaBarre();
    czApplySnd();
    $('czBar').hidden = false;
    $('poem').classList.remove('on');
  }

  terminer(keep) {
    if (!keep) document.body.classList.remove('cozy');
    this.flocks = [];
    this.fish = [];
    this.whales = [];
    this.walkers = [];
    this.bf = [];
    this.ff = [];
    this.drift = [];
    this.mist = [];
    this.rb = null;
    this.camTg = null;
    for (const m of [
      czBird,
      czBWL,
      czBWR,
      czFishM,
      czWhaleM,
      czDeerM,
      czAntM,
      czCamelM,
      czPengM,
      czBfM,
      czBfL,
      czBfR,
      czDriftM,
      ...czCamLeg
    ])
      m.count = 0;
    czFF.geometry.setDrawRange(0, 0);
    czMist.geometry.setDrawRange(0, 0);
    czRain.visible = false;
    czAur.visible = false;
    betes.terminer();
    if (!keep) {
      $('czBar').hidden = true;
      $('poem').classList.remove('on');
      czApplySnd();
    }
  }

  /* --- Simulation (temps de jeu) --- */
  vivre(dt) {
    const vc = this.vc;
    for (const f of this.flocks) {
      const night = f.murm ? f.p.dot(directionDuSoleil) < -0.3 : Horloge.faitNuit(f.p);
      if (f.st === 'fly' && night) {
        f.tree = Sphere.plusProche(
          arbres,
          f.p,
          1.2,
          t => t.amt >= 1 && !z7Big(t) && !this.flocks.some(o => o !== f && o.tree === t && o.st !== 'fly')
        );
        f.st = f.tree ? 'home' : 'fly';
      }
      if (f.st === 'roost') {
        if (!night && Planete.pleut(f.p)) f.rt = Math.max(f.rt || 0, rnd(3, 9));
        if (!f.tree || f.tree.dead || (!night && (f.rt = (f.rt || 0) - dt) <= 0)) {
          f.st = 'fly';
          for (const b of f.birds) b.pl = null;
          if (!night) Sons.bruit('flap', f.p);
        }
        continue;
      }
      /* sous l'averse, on ne vole pas : tout le monde aux branches */
      const averse = !night && f.st !== 'home' && Planete.pleut(f.p);
      if (
        f.st === 'fly' &&
        !night &&
        !f.murm &&
        f.k.n !== 'oies sauvages' &&
        f.k.n !== 'mouettes' &&
        Math.random() < dt * (averse ? 0.7 : 0.02)
      ) {
        const t = Sphere.plusProche(
          arbres,
          f.p,
          0.4,
          t => t.amt >= 1.5 && !t.sap && !t.dead && !z7Big(t) && !this.flocks.some(o => o !== f && o.tree === t && o.st !== 'fly')
        );
        if (t) {
          f.tree = t;
          f.st = 'home';
          f.rt = rnd(16, 30);
        }
      }
      if (f.st === 'home') {
        if (!f.tree) {
          f.st = 'fly';
          continue;
        }
        _zt.copy(f.tree.p).addScaledVector(f.p, -f.p.dot(f.tree.p));
        f.rentrer(_zt, dt);
        if (f.p.dot(f.tree.p) > Math.cos(0.012)) {
          f.st = 'roost';
          f.p.copy(f.tree.p);
        }
        continue;
      }
      if (f.st === 'ground') {
        if ((f.gt -= dt) <= 0 || night) {
          f.st = 'fly';
          if (!night) Sons.bruit('flap', f.p);
        }
        continue;
      }
      if (
        !night &&
        Math.random() < dt * 0.012 &&
        f.k.n !== 'oies sauvages' &&
        Planete.altitude(f.p) > NIVEAU_DES_TERRES &&
        Planete.altitude(f.p) < 0.1 &&
        !Planete.estPolaire(f.p) &&
        !Planete.estDesert(f.p)
      ) {
        f.st = 'ground';
        f.gt = rnd(9, 15);
        continue;
      }
      f.turn += (rnd(-1, 1) * 0.6 - f.turn * 0.5) * dt;
      Animal.faireTourner(f, f.turn * dt);
      naissances.vitesse(f, dt);
      Animal.faireAvancer(f, f.sp, dt);
    }
    for (const f of this.flocks) {
      volGroupe.volGroupe(f, dt);
      sePoser.faceAuVent(f, dt);
    }
    this.vivreMurmuration(dt);
    for (const w of this.whales) {
      if (w.mere) {
        w.suivreSaMere(dt);
        continue;
      }
      if (w.fi) {
        w.soufflerSonFilet(dt);
        continue;
      }
      const vk = naissances.cap(w, dt),
        enChemin = w.mg || w.flaner(dt);
      w.t -= dt;
      const ahead = _zt.copy(w.p).addScaledVector(w.h, 0.12).normalize();
      if (enChemin) {
        /* son chemin évite déjà les hauts-fonds : un seul cap à la fois */
      } else if (Planete.altitude(ahead) > Baleine.TIRANT || Planete.estPolaire(ahead)) Animal.faireTourner(w, dt * 0.9);
      else Animal.faireTourner(w, Math.sin(T * 0.05 + w.id * 3) * dt * 0.08);
      Animal.faireAvancer(w, (w.st === 'surface' ? 0.006 : 0.012) * vk, dt);
      w.garderLeLarge(dt, enChemin);
      const tgR =
        w.st === 'swim'
          ? R - 0.62
          : w.st === 'rise'
            ? R - Baleine.DOS - 0.06
            : w.st === 'surface'
              ? R - Baleine.DOS
              : w.st === 'dive' && w.t > 2.3
                ? R - 0.12
                : R - 0.78;
      if (w.st === 'saut') {
        const k = 1 - w.t / 3.4,
          q = Math.sin(Math.PI * k);
        w.r = R - 0.75 + q * 1.75;
        w.pitch = -1.05 * Math.cos(Math.PI * k) - 0.1;
        w.ro = clamp((k - 0.3) * 2.6, 0, 1.3);
        Animal.faireAvancer(w, 0.035, dt);
        for (const [a, n] of [
          [0.2, 18],
          [0.8, 34]
        ])
          if (k > a && (w.pk || 0) <= a) {
            lancerGerbe(0, w.p, ['#ffffff', '#dff4ff', '#bfe6ff'], n, 1.5, 3, 1.4, 0.11, 2.6);
            Sons.bruit(a > 0.5 ? 'surf' : 'splash', w.p);
            if (a > 0.5) {
              Sons.bruit('splash', w.p);
              lancerParticule(2, _zt.copy(w.p).multiplyScalar(R + 0.02), w.p, 0, 0, 2.4, 1.1, '#fff');
            } else {
              this.evenement('baleinesaut', w.p);
              Carnet.remarquer('baleinesaut', w.p);
            }
          }
        w.pk = k;
        if (w.t <= 0) {
          w.st = 'swim';
          w.t = rnd(24, 40);
          w.pk = 0;
          w.saute = 0;
        }
        continue;
      }
      w.ro = (w.ro || 0) * (1 - Math.min(1, dt * 1.5));
      w.r += (w.auDessusDuFond(tgR) - w.r) * Math.min(1, dt * (w.st === 'dive' ? 0.6 : 0.5));
      const tgP =
        w.st === 'rise'
          ? -0.12
          : w.st === 'dive'
            ? (w.t > 2.3 ? 0.85 : 0.5) * w.aisance()
            : w.st === 'surface'
              ? 0.02 * Math.sin(T * 0.8)
              : 0;
      w.pitch += (tgP - w.pitch) * Math.min(1, dt * 1.2);
      if (w.st === 'surface') {
        const was = w.t + dt;
        for (const k of [5.5, 2.5])
          if (was > k && w.t <= k) {
            const hd = w.p.clone().addScaledVector(w.h, 0.075).normalize();
            lancerGerbe(0, hd, ['#ffffff', '#dff4ff', '#bfe6ff'], 16, 0.22, 2.4, 1.5, 0.07, 1.1);
            Sons.bruit('spout', hd);
            if (k === 5.5) this.evenement('whale', hd);
          }
      }
      if (w.t <= 0) {
        const n = {
          swim: Math.random() < 0.3 && w.peutSauter() ? 'saut' : 'rise',
          rise: 'surface',
          surface: 'dive',
          dive: 'swim'
        }[w.st];
        /* trop près d'une rive, elle attend l'eau libre pour remonter */
        if (n === 'rise' && w.touche) {
          w.t = 3;
          continue;
        }
        w.st = n;
        w.t = { saut: 3.4, rise: 4, surface: 8, dive: 4.5, swim: rnd(22, 40) }[n];
      }
    }
    for (const e of this.walkers) {
      const night = Horloge.faitNuit(e.p);
      if (e.kind === 'peng') continue; /* la colonie a sa propre vie : pgSim */
      if (cercleDeVie.on && e.tenirSaPlace(dt)) continue;
      if (e.kind === 'deer' && (!e.fa || e.cra) && !e.def && caracteres.tenir('deer', e, dt)) continue;
      if (e.def && e.defendreSonFaon(dt)) continue;
      if (e.kind === 'deer' && e.apprendreAMarcher(dt)) continue;
      if (e.kind === 'deer' && !(e.run > 0) && nuitVivante.dort(e)) {
        if (grandeNuitDHiver.on && e.seSerrer(dt)) continue;
        e.st = 'rest';
        e.moving = 0;
        continue;
      }
      if (e.z3 && !(e.run > 0) && e.vivreSaMarche(dt, 0.009)) continue;
      if (e.kind === 'camel') {
        const hot = e.p.dot(directionDuSoleil) > 0.93 || orages.entrer(e.p, 'sable');
        if (night || hot) {
          if (e.st !== 'rest' && !e.kneelT) {
            e.kneelT = rnd(0.5, 4);
          }
          if (e.kneelT > 0 && (e.kneelT -= dt) <= 0) {
            e.st = 'rest';
            e.kneelT = 0;
            e.moving = 0;
            if (!e.restSeen) {
              e.restSeen = 1;
              this.evenement('kneel', e.p);
            }
          }
          if (e.st === 'rest') {
            e.moving = 0;
            continue;
          }
        } else {
          e.kneelT = 0;
          e.restSeen = 0;
        }
      }
      if (e.st === 'rest') {
        e.st = 'graze';
        e.t = rnd(2, 4);
        e.moving = 0;
        continue;
      }
      if (e.kind === 'deer') {
        const G = e.hc.G || (e.hc.G = {});
        if (!G.M || !G.M.includes(e))
          z7Group(
            G,
            this.walkers.filter(x => x.hc === e.hc)
          );
        else if (e === G.M[0])
          z7Group(
            G,
            this.walkers.filter(x => x.hc === e.hc)
          );
        if (e.run > 0) {
          e.run -= dt;
          e.st = 'walk';
          if (e.tg && e.p.dot(e.tg) > Math.cos(0.03)) e.tg = null;
          troupeaux.fuir(e, G, dt, e.ok, 0.032);
          if (e.run <= 0) {
            e.st = 'graze';
            e.t = rnd(2, 5);
            e.tg = null;
          }
          continue;
        }
        /* une envie de courir, sans raison ; les voisins suivent */
        if (Math.random() < dt * 0.006) {
          e.run = rnd(3, 5);
          e.tg = Sphere.autourDe(e.hc, 0.16, e.ok, 15);
          continue;
        }
        const r = G.M.find(x => x !== e && x.run > 1 && !(x.al > 0) && x.p.dot(e.p) > Math.cos(0.15));
        if (r && Math.random() < dt * 3) {
          e.run = r.run + rnd(-0.3, 0.3);
          e.tg = r.tg;
          continue;
        }
        z7Graze(e, G, troupeaux.deer, dt, e.ok, () => Sphere.autourDe(e.hc, 0.13, e.ok, 15));
        continue;
      }
      if ((e.t -= dt) > 0 && e.st === 'graze') {
        e.moving = 0;
        continue;
      }
      if (e.st === 'graze') {
        e.st = 'walk';
        e.tg = null;
      }
      if (e.run > 0) e.run -= dt;
      if (e.kind === 'camel' && e.id > 0) {
        const lead = this.walkers.find(x => x.hc === e.hc && x.id === e.id - 1);
        if (lead && !e.tg) e.tg = lead.p.clone().addScaledVector(lead.head, -0.075).normalize();
      }
      if (!e.tg) e.tg = Sphere.autourDe(e.hc, 0.11, e.ok, 15) || e.hc.clone();
      if (Animal.marcherVers(e, e.tg, (e.kind === 'camel' ? 0.007 : 0.009) * (e.run > 0 ? 3.6 : 1), dt, e.ok) || e.done) {
        e.done = false;
        e.tg = null;
        e.st = 'graze';
        e.t = rnd(3, 9);
      }
    }
    /* poissons qui sautent, près du regard */
    if ((this.fishT = (this.fishT || 2) - dt * (ecosysteme.si === 1 ? 1.4 : ecosysteme.si === 3 ? 0.4 : 1)) <= 0) {
      this.fishT = rnd(1.5, 4.5);
      const q = Sphere.autourDe(vc, 0.32, q => Planete.altitude(q) < -0.012 && !Planete.estGelee(q), 12);
      if (q && this.fish.length < MAXFI - 3) {
        const h = Sphere.capAuHasard(q),
          n = Math.random() < 0.3 ? 3 : 1,
          c = pick(['#ff9a3c', '#c9d6e3', '#5ab4ff', '#ffd23f']);
        for (let i = 0; i < n; i++)
          this.fish.push({
            p: Sphere.decaler(q, i * 0.012, rnd(0, TAU), new V3()),
            h: h.clone(),
            t: -i * 0.35,
            dur: rnd(0.8, 1.1),
            hi: rnd(0.25, 0.45),
            c
          });
      }
    }
    for (const f of this.fish) {
      const t0 = f.t;
      f.t += dt;
      if (t0 < 0 && f.t >= 0) {
        lancerParticule(2, f.p.clone().multiplyScalar(R + 0.01), f.p, 0, 0, 0.9, 0.14, '#fff');
      }
      if (f.t >= f.dur && !f.done) {
        f.done = true;
        const q = f.p.clone().addScaledVector(f.h, 0.02).normalize();
        lancerParticule(2, q.clone().multiplyScalar(R + 0.01), q, 0, 0, 1.1, 0.17, '#fff');
        lancerGerbe(0, q, ['#ffffff', '#cfe8ff'], 5, 0.3, 1, 0.5, 0.04, 3);
        Sons.bruit('plip', q);
        if (q.dot(this.vc) > Math.cos(0.25)) Carnet.inscrire('fish');
      }
    }
    this.fish = this.fish.filter(f => f.t < f.dur + 0.1);
    betes.vivre(dt);
    if ((this.sec -= dt) <= 0) {
      this.sec = 1;
      this.battreUneFois();
    }
  }

  battreUneFois() {
    const vc = this.vc,
      C = czCtx();
    /* arc-en-ciel : une averse au soleil, sous les yeux */
    if (this.rb) {
      if ((this.rb.t += 1) > this.rb.life) this.rb = null;
    } else if ((this.rbT -= 1) <= 0) {
      const st = averses.find(s => s.raining && s.p.dot(vc) > Math.cos(0.55) && s.p.dot(directionDuSoleil) > 0.15);
      if (st) {
        this.rbT = rnd(50, 80);
        this.rb = { p: Sphere.decaler(st.p, 0.12, rnd(0, TAU), new V3()), t: 0, life: 22 };
        Sons.bruit('rainbow', st.p);
        this.evenement('rainbow');
      }
    }
    /* les saisons gouvernent les oiseaux : peu en hiver, en V au printemps et à l'automne */
    const want = ecosysteme.si === 3 ? 2 : 5,
      nm = this.flocks.filter(f => !f.murm);
    while (nm.length > want) {
      const f = nm.pop();
      this.flocks.splice(this.flocks.indexOf(f), 1);
    }
    for (let i = nm.length; i < want; i++) this.flocks.push(czFlock(Sphere.lieuAuHasard()));
    if (C.aurora > 0.45 && this.vc.y < 0 && Math.random() < 0.03) this.evenement('aurora');
    czBookTick(C);
  }

  /* --- Rendu (temps réel) --- */
  /* rdtVue : le temps de la caméra, qui avance à chaque image même quand les gestes n'en ont qu'une sur deux */
  dessiner(rdt, rdtVue = rdt) {
    czIm++;
    czImDt = rdt;
    const now = performance.now() / 1000,
      va = vanim,
      fx = !performances.lowFx;
    {
      const p = pickDir(innerWidth / 2, innerHeight / 2);
      if (camera.position.lengthSq() < 1) this.vc.copy(faceAuCiel);
      else if (p) this.vc.copy(p);
      else this.vc.copy(camera.position).normalize();
    }
    const vc = this.vc;
    /* oiseaux */
    let bi = 0;
    for (const f of this.flocks) {
      const gnd = f.st === 'ground',
        roost = f.st === 'roost';
      f.a = f.a == null ? f.alt : f.a + ((gnd ? 0 : f.alt) - f.a) * Math.min(1, rdt * (gnd ? 0.9 : 0.6));
      f.vq = (f.vq || 0) + rdt * 6.4;
      _zt.crossVectors(f.p, f.h);
      for (const b of f.birds) {
        if (bi >= MAXBI) break;
        const a0 = f.a;
        f.a = nuees.hauteur(f, b, rdt);
        const bas = gnd && (f.murm || nuees.auSol(f, b)),
          sit = bas && f.a < 0.06,
          onde = f.murm && b.onde > 0 ? Math.sin(Math.PI * b.onde) : 0;
        const X = (b.x || 0) / R,
          Y = (b.y || 0) / R,
          sB = f.murm ? 0.72 : f.k.n === 'oies sauvages' ? TAILLES.goose : TAILLES.bird;
        const pos = _zb.copy(f.p).addScaledVector(f.h, X).addScaledVector(_zt, Y).normalize(),
          dv = b.dk !== undefined && b.dp ? Math.sin(Math.PI * clamp(b.dk, 0, 1)) : 0;
        if (dv) pos.lerp(b.dp, Math.min(1, dv * 1.05)).normalize();
        if (horizon.sortir(pos) && !(roost && f.tree)) {
          f.a = a0;
          continue;
        }
        const pch = roost && f.tree && !f.murm ? f.chercherOuSePercher(b, rdt, now) : 0;
        if (pch) pos.copy(_plB);
        let r = pch
          ? pch
          : roost && f.tree
            ? Planete.rayonDuSol(f.tree.p) + Dessin.cime(f.tree) * 0.82 + (b.i % 3) * 0.05
            : (gnd ? Planete.rayonDuSol(pos) : volSol(b, czAir(pos), rdt)) +
              (sit ? 0.04 : Math.max(0.12, f.a + ((b.z || 0) + (f.murm ? 0 : b.vu || 0)) * Math.min(1, f.a / 0.5))) * (1 - dv * dv) +
              (dv ? 0.02 : 0);
        r = sePoser.passer(f, b, !!pch, pos, r, rdt) + sePoser.sautiller(f, b, sit, rdt, pos);
        const route = SePoser.enRoute(b),
          ferme = (roost && !route) || sit || (dv > 0.3 && b.dk < 0.5),
          flap = f.murm ? (ferme ? -0.2 : Math.sin(now * 13 + b.ph * 3) * 0.85) : f.battreDesAiles(b, rdt, ferme, bas),
          fold = f.murm ? +ferme : b.vf,
          peck = sit && !(b === f.ngu && f.nts < 4.5) ? Math.pow(Math.max(0, Math.sin(now * 2.2 + b.ph * 3)), 3) * 0.7 : 0;
        Dessin.repereEn(
          pos,
          pch && !route
            ? _zh.crossVectors(f.tree.p, _plA).applyAxisAngle(f.tree.p, 0.3 * Math.sin(now * 0.5 + b.ph))
            : sit
              ? _zh.copy(f.h).addScaledVector(_zt, Math.sin(b.ph * 5) * 1.2)
              : sePoser.corriger(
                  f,
                  pos,
                  _zh
                    .copy(f.h)
                    .multiplyScalar(f.sp * R + 0.12)
                    .addScaledVector(f.h, roost ? 0 : b.vx || 0)
                    .addScaledVector(_zt, roost ? 0 : b.vy || 0)
                ),
          r,
          sB,
          roost ? 0 : sit ? peck : dv ? (b.dk < 0.5 ? 1.1 * dv : -0.5 * dv) : -0.05 - (b.vz || 0) * 0.9 + (f.murm ? 0 : b.vt),
          roost || sit ? 0 : (b.roll || 0) + 1.05 * onde * (b.cap && b.cap.y > b.y ? -1 : 1)
        );
        czBird.setMatrixAt(bi, _zM);
        czBird.setColorAt(bi, _zc.set(f.k.c).multiplyScalar(1 - 0.45 * onde));
        Dessin.aile(czBWL, bi, 1, flap, 0, fold);
        Dessin.aile(czBWR, bi, -1, flap, 0, fold);
        czBWL.setColorAt(bi, _zc.set(f.k.w));
        czBWR.setColorAt(bi, _zc);
        f.a = a0;
        bi++;
      }
    }
    czBird.count = czBWL.count = czBWR.count = bi;
    /* poissons */
    let fi = 0;
    for (const f of this.fish) {
      if (f.t < 0 || f.t > f.dur || fi >= MAXFI) continue;
      const k = f.t / f.dur,
        q = _zp
          .copy(f.p)
          .addScaledVector(f.h, 0.02 * k)
          .normalize()
          .clone();
      Dessin.repereEn(q, f.h, R + Math.sin(Math.PI * k) * f.hi, 2, (k - 0.5) * 2.4, Math.sin(k * 9) * 0.2);
      czFishM.setMatrixAt(fi, _zM);
      czFishM.setColorAt(fi, _zc.set(f.c));
      fi++;
    }
    czFishM.count = fi;
    /* baleines */
    let wi = 0;
    for (const w of this.whales) {
      Dessin.repereEn(
        w.p,
        Dessin.tourDeFace(w.p, w.h),
        w.r,
        TAILLES.whale * (w.sc || 1),
        w.pitch,
        Math.sin(now * 0.4 + w.id) * 0.06 + (w.ro || 0)
      );
      poserLeSquelette(czWhaleM, wi, -now * 1.5 + w.id * 2, w.st === 'surface' ? 0.07 : w.st === 'saut' ? 0.16 : 0.1, 0, 0);
      czWhaleM.setMatrixAt(wi++, _zM);
    }
    czWhaleM.count = wi;
    /* marcheurs : cerfs, dromadaires, manchots */
    let di = 0,
      ai = 0,
      ci = 0,
      pi = 0;
    for (const e of this.walkers) {
      if (!e.vp) e.vp = e.p.clone();
      else Dessin.suivreLeSol(e.vp, e.p, Math.min(1, rdt * 6));
      const mv = e.moving;
      if (e.kind === 'peng') continue;
      if (e.kind === 'camel') {
        if (ci >= 6) continue;
        const [k, sw] = e.poserDromadaire(now, rdt);
        gestesJustes.poserEn(czCamelM, ci, e.rgi, Math.sin(now * 2.6 + e.ph) * 0.5);
        czCamelM.setMatrixAt(ci, _zM);
        czCamelLegs(ci, k, sw, e);
        ci++;
        continue;
      }
      const rest = e.st === 'rest',
        graze = e.st === 'graze',
        run = mv && (e.run > 0 || e.cap > 0),
        q = { g: run ? 1 : 0, f: rest ? 1 : 0 },
        nt = Horloge.faitNuit(e.p);
      if (e.roarT > 0) e.roarT -= rdt;
      e.lk = e.lk ?? rnd(0, 9);
      const drink = e.z3 && e.z3.on && e.z3.k === 'drink',
        up = graze && !drink && Math.sin(now * 0.23 + e.ph * 3) > 0.62;
      q.h =
        e.st === 'duel'
          ? 0.75 + e.lw * 0.6
          : e.roarT > 0
            ? -0.75 * Math.min(1, e.roarT)
            : graze && !up
              ? 1.72 + 0.05 * Math.sin(now * 5 + e.ph)
              : run
                ? 0.3
                : rest
                  ? nt
                    ? 0.55
                    : 0.1
                  : 0.05;
      q.y =
        graze && !up
          ? 0.25 * Math.sin(now * 0.5 + e.ph)
          : run || e.st === 'duel'
            ? 0
            : Dessin.regardVague(now, e.ph, rest && nt ? 0.3 : 0.9);
      q.tp = e.al > 0 || run ? 1.3 : 0;
      if (e.nais !== undefined) {
        q.f = pfPli(e.nais);
        q.h = e.nais < 14 ? 0.1 : 0.05;
        q.y = 0.3 * Math.sin(now * 0.9 + e.ph);
      } else if (e.st === 'veille') {
        q.h = 0.8 + 0.12 * Math.sin(now * 2.2);
        q.y = 0;
      } else if (e.cap > 0) {
        q.g = 1;
        q.tp = 1.4;
        q.h = -0.1;
      }
      const r = gestes.etape(e, rdt, 0.3 * e.sc * TAILLES.deer, q),
        lift = run ? Math.abs(Math.sin(r.ph * 0.5 + 0.6)) * 0.1 : Math.abs(Math.sin(r.ph)) * 0.035 * r.a;
      Dessin.repereEn(
        e.vp,
        Dessin.tourDeFace(e.vp, e.head),
        Planete.rayonDuSol(e.vp) + lift - r.f * 0.235 * e.sc * TAILLES.deer,
        e.sc * TAILLES.deer,
        e.st === 'duel' ? e.lw * 0.5 : r.h > 0.8 ? 0.1 * (r.h - 0.8) : run ? 0.12 * Math.sin(r.ph + 1.2) : 0,
        Math.sin(r.ph) * 0.04 * r.a + e.trembler(now),
        0,
        1 + (rest ? 0.018 * Math.sin(now * 1.5 + e.ph) : 0)
      );
      if (di < MAXWK && !horizon.sortir(e.vp)) {
        gestesJustes.poserEn(czDeerM, di, r, Math.sin(now * 14 + e.ph) * (Math.sin(now * 0.6 + e.ph * 2) > 0.7 ? 0.8 : 0));
        if (e.stag) {
          gestesJustes.poserEn(czAntM, ai, r);
          czAntM.setMatrixAt(ai++, _zM);
        }
        robesDeFamille.qui.deer[di] = e;
        czDeerM.setMatrixAt(di++, _zM);
        e.porterLaNeige(0.465);
      }
    }
    czDeerM.count = di;
    czAntM.count = ai;
    czCamelM.count = ci;
    for (const m of czCamLeg) m.count = ci;
    czPengM.count = pi;
    /* papillons (jour, printemps-été) */
    const day = vc.dot(directionDuSoleil) > 0.1,
      bfWant = day && (ecosysteme.si <= 1 || (ecosysteme.si === 2 && ecosysteme.f < 0.4)) ? (SUR_TELEPHONE ? 14 : MAXBF) : 0;
    if (this.bf.length < bfWant && Math.random() < rdt * 4 && !Planete.pleut(vc)) {
      const q = Sphere.autourDe(
        vc,
        0.3,
        q => {
          const h = Planete.altitude(q);
          return h > NIVEAU_DES_TERRES && h < 0.12 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !ilChaud(q);
        },
        8
      );
      if (q)
        this.bf.push({
          p: q,
          h: Sphere.capAuHasard(q),
          t: 0,
          life: rnd(25, 45),
          ph: rnd(0, 9),
          c: pick(['#ffd23f', '#ffffff', '#ff9a3c', '#7ab8ff', '#ff9ad0', '#b98cff']),
          k: 0
        });
    }
    let bfi = 0;
    for (const b of this.bf) {
      b.t += rdt;
      if (ilChaud(b.p)) {
        b.land = 0;
        b.go = null;
        _zp.copy(b.p).sub(ileVolcan.c);
        b.h.lerp(_zp.normalize(), Math.min(1, rdt * 3));
        b.h.addScaledVector(b.p, -b.h.dot(b.p)).normalize();
      }
      /* une goutte pèse autant qu'eux : posés, les ailes fermées, jusqu'à la fin */
      if ((b.pt = (b.pt ?? rnd(0, 1)) - rdt) <= 0) {
        b.pt = 1;
        b.averse = Planete.pleut(b.p);
      }
      if (b.averse && !b.go) b.land = Math.max(b.land || 0, 1.5 + (b.ph % 3));
      if (b.land > 0) b.land -= rdt;
      else if (b.go) fl3Seek(b, rdt);
      else {
        if (b.la < 0.1) b.fl = null;
        b.turn = (b.turn || 0) + (rnd(-1, 1) * 6 - (b.turn || 0)) * rdt;
        Animal.faireTourner(b, b.turn * rdt);
        Animal.faireAvancer(b, 0.02, rdt);
        if (Math.random() < rdt * 0.09 && Planete.altitude(b.p) > NIVEAU_DES_TERRES && !ilChaud(b.p)) {
          const f = chacunSaFleur.duPapillon(b);
          if (f && !(b.fl === f)) b.go = f;
          else b.land = rnd(3, 7);
        }
      }
      b.la = (b.la || 0) + ((b.land > 0 ? 1 : 0) - (b.la || 0)) * Math.min(1, rdt * 3);
      const gone = b.t > b.life || !bfWant || b.p.dot(vc) < Math.cos(0.5) || Planete.altitude(b.p) < 0;
      b.k = clamp(b.k + (gone ? -rdt : rdt), 0, 1);
      if (gone && b.k <= 0) b.dead = true;
      if (bfi >= MAXBF) continue;
      const r = Planete.rayonDuSol(b.p) + (0.14 + 0.09 * Math.sin(now * 1.7 + b.ph)) * (1 - b.la) + (b.fl ? flTop(b.fl) : 0.025) * b.la,
        fl =
          b.averse && b.la > 0.6
            ? 1.35
            : b.la > 0.6
              ? 0.35 + 0.55 * Math.max(0, Math.sin(now * 1.6 + b.ph))
              : Math.sin(now * 24 + b.ph) * 1.05 + 0.25;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        r,
        (1.75 - 0.6 * vieNocturne.k) * b.k * ileVolcan.mesure(b.p),
        0,
        Math.sin(now * 3 + b.ph) * 0.2
      );
      czBfM.setMatrixAt(bfi, _zM);
      Dessin.aile(czBfL, bfi, 1, fl, 0);
      Dessin.aile(czBfR, bfi, -1, fl, 0);
      _zc.set(b.c);
      czBfL.setColorAt(bfi, _zc);
      czBfR.setColorAt(bfi, _zc);
      bfi++;
    }
    this.bf = this.bf.filter(b => !b.dead);
    czBfM.count = czBfL.count = czBfR.count = bfi;
    /* lucioles (nuits douces) */
    const nightV = vc.dot(directionDuSoleil) < -0.08,
      ffWant =
        nightV && ((ecosysteme.si === 0 && ecosysteme.f > 0.3) || ecosysteme.si === 1 || (ecosysteme.si === 2 && ecosysteme.f < 0.35))
          ? SUR_TELEPHONE
            ? 34
            : MAXFF
          : 0;
    if (this.ff.length < ffWant && Math.random() < rdt * 12) {
      const q = Sphere.autourDe(
        vc,
        0.3,
        q => {
          const h = Planete.altitude(q);
          return h > NIVEAU_DES_TERRES && h < 0.12 && !Planete.estPolaire(q);
        },
        8
      );
      if (q) this.ff.push({ p: q, h: Sphere.capAuHasard(q), t: 0, life: rnd(70, 130), ph: rnd(0, 9), alt: rnd(0.08, 0.45), k: 0 });
    }
    {
      const P = czFF.geometry.attributes.position.array,
        Cc = czFF.geometry.attributes.color.array;
      let n = 0;
      this.accorder(rdt);
      for (const f of this.ff) {
        f.t += rdt;
        Animal.faireTourner(f, rnd(-1, 1) * rdt * 3);
        Animal.faireAvancer(f, 0.004, rdt);
        const gone = f.t > f.life || !ffWant || f.p.dot(vc) < Math.cos(0.5);
        f.k = clamp(f.k + (gone ? -rdt : rdt * 0.5), 0, 1);
        if (gone && f.k <= 0) f.dead = true;
        if (n >= MAXFF) continue;
        const r = Planete.rayonDuSol(f.p) + f.alt + 0.05 * Math.sin(now + f.ph),
          b = (0.05 + Math.pow(f.fl || 0, 1.6)) * f.k;
        P[n * 3] = f.p.x * r;
        P[n * 3 + 1] = f.p.y * r;
        P[n * 3 + 2] = f.p.z * r;
        Cc[n * 3] = b * 1.4;
        Cc[n * 3 + 1] = b * 1.3;
        Cc[n * 3 + 2] = b * 0.4;
        n++;
      }
      this.ff = this.ff.filter(f => !f.dead);
      czFF.geometry.setDrawRange(0, n);
      czFF.geometry.attributes.position.needsUpdate = czFF.geometry.attributes.color.needsUpdate = true;
    }
    /* brume : la mer s'évapore au soleil (le début du cycle de l'eau) */
    if (day && this.mist.length < (fx ? MAXMI : MAXMI / 2) && Math.random() < rdt * (ecosysteme.si === 1 ? 6 : 4) * (this.C.aube ? 2 : 1)) {
      const q = Sphere.autourDe(vc, 0.4, q => Planete.altitude(q) < -0.005 && !Planete.estGelee(q), 6);
      if (q) this.mist.push({ p: q, t: 0, life: rnd(5, 9), h0: rnd(0, 0.15) });
    }
    {
      const P = czMist.geometry.attributes.position.array,
        Cc = czMist.geometry.attributes.color.array;
      let n = 0;
      for (const m of this.mist) {
        m.t += rdt;
        if (m.t > m.life) continue;
        const k = m.t / m.life,
          r = R + m.h0 + m.t * 0.16,
          b =
            Math.sin(Math.PI * k) *
            0.16 *
            (vieNocturne.k > 0
              ? lerp(1, clamp((_zp.copy(m.p).multiplyScalar(r).distanceTo(camera.position) - 0.5) / 2, 0, 1), vieNocturne.k)
              : 1);
        P[n * 3] = m.p.x * r;
        P[n * 3 + 1] = m.p.y * r;
        P[n * 3 + 2] = m.p.z * r;
        Cc[n * 3] = Cc[n * 3 + 1] = Cc[n * 3 + 2] = b;
        n++;
      }
      this.mist = this.mist.filter(m => m.t <= m.life);
      czMist.geometry.setDrawRange(0, n);
      czMist.geometry.attributes.position.needsUpdate = czMist.geometry.attributes.color.needsUpdate = true;
    }
    /* feuilles, pétales, flocons, pollen */
    this.deriver(rdt, vc, day);
    /* arc-en-ciel */
    if (this.rb) {
      const rb = this.rb,
        k = Math.min(1, rb.t / 3, (rb.life - rb.t) / 4),
        up = rb.p,
        side = _zx.copy(camera.position).normalize().cross(up).normalize(),
        fw = _zz.crossVectors(side, up);
      czRain.matrix.makeBasis(side, up, fw);
      czRain.matrix.setPosition(_zp.copy(up).multiplyScalar(Planete.rayonDuSol(up) - 0.2));
      czRain.matrixAutoUpdate = false;
      czRain.matrixWorldNeedsUpdate = true;
      czRain.visible = k > 0;
      czRain.children.forEach(m => (m.material.opacity = (rb.blanc ? 0.5 * rb.blanc : 0.6) * clamp(k, 0, 1)));
    } else czRain.visible = false;
    /* aurore australe */
    {
      const ak = czAurK(),
        /* on ne voit pas d'aurore sur un ciel bleu : elle vient avec le soir de celui qui regarde */
        soir = Sphere.adoucir(0.22, -0.12, this.vc.dot(directionDuSoleil));
      czAur.visible = soir > 0.01;
      czAur.material.opacity = 0.85 * soir;
      /* en plein jour, personne ne la voit : inutile de la tisser */
      if (czAur.visible) {
        const P = czAur.geometry.attributes.position.array,
          Cc = czAur.geometry.attributes.color.array;
        const ou = (a, v) => {
          const cl = 0.42 + 0.05 * Math.sin(a * 3 + now * 0.25) + 0.01 * Math.sin(a * 8 - now * 0.6);
          return v.set(Math.sin(cl) * Math.cos(a), -Math.cos(cl), Math.sin(cl) * Math.sin(a));
        };
        for (let i = 0; i <= AUN; i++) {
          const a = (i / AUN) * TAU,
            d = ou(a, _auD),
            /* elle pâlit là où le soleil est levé */
            nuit = clamp((0.12 - d.dot(directionDuSoleil)) / 0.3, 0, 1),
            br = ak * nuit * (0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(a * 5 + now * 0.7), 2)),
            haut = 3.4 + 0.8 * Math.sin(a * 4 + now * 0.4);
          /* la face du voile à cet endroit */
          ou(a + 0.03, _auN)
            .sub(ou(a - 0.03, _auV))
            .cross(d)
            .normalize();
          for (let j = 0; j < AURANGS.length; j++) {
            const h = AURANGS[j][0],
              eclat = AURANGS[j][1];
            const o = (i * AURANGS.length + j) * 3;
            _auV.copy(d).multiplyScalar(R * 1.08 + haut * h);
            _auV.toArray(P, o);
            _auV.sub(camera.position);
            const loin = _auV.length(),
              /* vu par la tranche ou tout contre l'œil, le voile s'efface : jamais de bord net */
              e = br * eclat * Sphere.adoucir(0, 0.75, Math.abs(_auV.dot(_auN)) / loin) * Sphere.adoucir(1, 4.5, loin);
            Cc[o] = 0.18 * e;
            Cc[o + 1] = e;
            Cc[o + 2] = (0.5 + 0.3 * h) * e;
          }
        }
        czAur.geometry.attributes.position.needsUpdate = czAur.geometry.attributes.color.needsUpdate = true;
      }
    }
    for (const m of [
      czBird,
      czBWL,
      czBWR,
      czFishM,
      czWhaleM,
      czDeerM,
      czAntM,
      czCamelM,
      czPengM,
      czBfM,
      czBfL,
      czBfR,
      czDriftM,
      ...czCamLeg
    ]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    /* étoiles filantes */
    if (skyCls === 'night' && (this.shootT -= rdt) <= 0) {
      this.shootT = rnd(9, 22);
      etoileFilante();
    }
    Dessin.fondu = 1;
    betes.dessiner(rdt, now, vc, day);
    this.cadrer(rdtVue);
    this.dessinerInterface(rdt);
  }

  deriver(rdt, vc, day) {
    const D = this.drift,
      cap = SUR_TELEPHONE ? 140 : MAXDP,
      snowing =
        ecosysteme.snow > 0.25 ||
        averses.some(s => s.raining && s.p.dot(vc) > Math.cos(0.4) && (ecosysteme.si === 3 || Planete.estPolaire(s.p)));
    const near = this.nearT && this.nearT.length ? this.nearT : null;
    if ((this.nearK = (this.nearK || 0) - rdt) <= 0) {
      this.nearK = 1;
      this.nearT = arbres.filter(t => t.amt >= 1 && !t.sap && t.p.dot(vc) > Math.cos(0.35) && humeurDuClimat(t) < 0.5);
    }
    const add = (n, p, r, o) => {
      if (o.snow && climats.emprise(p) > 0.35) return;
      if (D.length < cap)
        D.push(
          Object.assign(
            { n: p.clone(), r, t: 0, wind: Sphere.capAuHasard(p).multiplyScalar(rnd(0.004, 0.012)), ph: rnd(0, 9), spin: rnd(1.5, 4) },
            o
          )
        );
    };
    const rate = (k, f) => {
      let n = k * rdt;
      while (n > 1 || Math.random() < n) {
        n--;
        f();
      }
    };
    if (near && ecosysteme.aut > 0.05 && ecosysteme.si !== 3)
      rate(ecosysteme.aut * 9, () => {
        const t = pick(near);
        add(1, Sphere.decaler(t.p, rnd(0, 0.012), rnd(0, TAU), new V3()), Planete.rayonDuSol(t.p) + rnd(0.45, 0.8), {
          fall: rnd(0.16, 0.26),
          size: 0.13,
          col: pick(['#e8822e', '#e0b030', '#c8552a', '#d9682a']),
          life: 12
        });
      });
    if (near && ecosysteme.si === 0)
      rate((ecosysteme.spring + 0.3) * 6, () => {
        const t = pick(near);
        add(1, Sphere.decaler(t.p, rnd(0, 0.014), rnd(0, TAU), new V3()), Planete.rayonDuSol(t.p) + rnd(0.45, 0.8), {
          fall: rnd(0.1, 0.16),
          size: 0.09,
          col: pick(['#ffc4dd', '#ffffff', '#ffb3d6']),
          life: 12
        });
      });
    if (snowing)
      rate(SUR_TELEPHONE ? 14 : 24, () => {
        const q = Sphere.autourDe(vc, 0.4, () => true, 1) || vc;
        add(1, q, Planete.rayonDuSol(q) + rnd(1.6, 3), { fall: rnd(0.22, 0.32), size: 0.075, col: '#ffffff', life: 14, snow: 1 });
      });
    if (day && ecosysteme.si === 1)
      rate(4, () => {
        const q = Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 4);
        if (q) add(1, q, Planete.rayonDuSol(q) + rnd(0.05, 0.5), { fall: -0.015, size: 0.045, col: '#ffe680', life: 7, pol: 1 });
      });
    let k = 0;
    for (const d of D) {
      d.t += rdt;
      const g = Planete.rayonDuSol(d.n) + 0.015;
      if (d.r > g) {
        d.r -= d.fall * rdt;
        d.n.addScaledVector(d.wind, rdt);
        d.n.addScaledVector(orages.vitesse(d.n, _wv), rdt * orages.s * 0.012);
        Sphere.repere(d.n);
        d.n.addScaledVector(_b1, Math.sin(d.t * 1.7 + d.ph) * 0.006 * rdt * 10).normalize();
      } else {
        d.r = g;
        d.rest = (d.rest || 0) + rdt;
      }
      if (d.pol) d.n.addScaledVector(Sphere.capAuHasard(d.n), 0.003 * rdt * 10).normalize();
      const left = d.life - d.t,
        sc = d.size * clamp(Math.min(left / 1.5, d.t / 0.4, d.rest > 3 ? Math.max(0, 1 - (d.rest - 3) / 1.5) : 1), 0, 1);
      if (left <= 0 || d.rest > 4.5) {
        d.dead = true;
        continue;
      }
      if (k >= MAXDP) continue;
      _zE.set(d.rest ? Math.PI / 2 : d.t * d.spin, d.t * d.spin * 0.7, d.ph);
      _zR.makeRotationFromEuler(_zE);
      if (d.rest) {
        _qt.setFromUnitVectors(UP, d.n);
        _zW.makeRotationFromQuaternion(_qt).multiply(_zR);
        _zR.copy(_zW);
      }
      _zp.copy(d.n).multiplyScalar(d.r);
      const sz = vieNocturne.k > 0 ? sc * lerp(1, clamp(_zp.distanceTo(camera.position) * 0.45, 0.12, 1), vieNocturne.k) : sc;
      _zR.scale(_zS.set(sz, sz, sz));
      _zR.setPosition(_zp);
      czDriftM.setMatrixAt(k, _zR);
      czDriftM.setColorAt(k, _zc.set(d.col));
      k++;
    }
    this.drift = D.filter(d => !d.dead);
    czDriftM.count = k;
  }

  accorder(dt) {
    const F = this.ff,
      cs = Math.cos(FFS.see);
    let fire = [];
    for (const f of F) {
      if (f.phi === undefined) {
        f.phi = Math.random();
        f.w = 1 / rnd(...FFS.period);
      }
      f.fl = Math.max(0, (f.fl || 0) - dt * 2.6);
      f.phi += f.w * dt;
      if (f.phi >= 1) fire.push(f);
    }
    while (fire.length) {
      const next = [];
      for (const f of fire) {
        f.phi = 0;
        f.fl = 1;
      }
      for (const f of fire)
        for (const o of F) {
          if (o.phi <= FFS.refr || o.phi >= 1 || o.p.dot(f.p) < cs) continue;
          o.w += (f.w - o.w) * FFS.adapt;
          o.phi += FFS.eps * (0.3 + o.phi);
          if (o.phi >= 1) {
            o.phi = 1;
            next.push(o);
          }
        }
      fire = next;
    }
    /* paramètre d'ordre de Kuramoto : 0 = chacun pour soi, 1 = à l'unisson */
    let a = 0,
      b = 0;
    for (const f of F) {
      a += Math.cos(f.phi * TAU);
      b += Math.sin(f.phi * TAU);
    }
    this.ffR = F.length ? Math.hypot(a, b) / F.length : 0;
    if (F.length < 6) this.ffS = 0;
    else if (F.length > 14 && this.ffR > 0.85) {
      this.ffS = (this.ffS || 0) + dt;
      if (this.ffS > 4 && this.ffS < 900) {
        this.ffS = 1000;
        Carnet.inscrire('ffsync');
        this.evenement('ffsync');
      }
    }
  }

  /* --- Caméra « balade » : elle flâne d'elle-même, d'une merveille à l'autre --- */
  signaler() {
    const L = [];
    for (const w of this.whales)
      if (w.st === 'rise' || w.st === 'surface' || w.st === 'saut') L.push({ k: 'whale', p: w.p, d: 17, w: w.st === 'saut' ? 14 : 6 });
    if (this.rb) L.push({ k: 'rainbow', p: this.rb.p, d: 24, w: 6 });
    for (const f of this.flocks) if (f.st === 'fly') L.push({ k: 'birds', p: f.p, d: 20, w: 1.2 });
    for (const e of this.walkers) if (e.id === 0 && e.kind !== 'peng') L.push({ k: e.kind, p: e.p, d: 16.5, w: 1.6 });
    if (vieDesManchots.C) {
      const S = vieDesManchots.C.S,
        w = S.filter(e => e.st === 'nage' || e.st === 'bord').length,
        fl = S.find(e => e.st === 'file' && !e.fr);
      L.push(
        w > 1
          ? { k: 'pengsea', p: vieDesManchots.C.edge, d: 14.2, w: 7 }
          : fl
            ? { k: 'pengfile', p: fl.p, d: 14.2, w: 5 }
            : { k: 'peng', p: vieDesManchots.C.home, d: 14.2, w: vieDesManchots.C.hud > 0.5 ? 3 : 2.4 }
      );
      if (vieDesManchots.seals[0]) L.push({ k: 'seal', p: vieDesManchots.seals[0].p, d: 14, w: 1.6 });
    }

    for (const s of averses) if (s.raining && Planete.altitude(s.p) > 0) L.push({ k: 'rain', p: s.p, d: 23, w: 1.5 });
    {
      const t = _zt.copy(directionDuSoleil).cross(UP).normalize();
      L.push({
        k: 'sunset',
        p: t
          .clone()
          .multiplyScalar(Math.random() < 0.5 ? 1 : -1)
          .addScaledVector(UP, rnd(-0.3, 0.5))
          .normalize(),
        d: 27,
        w: 1.6
      });
    }
    {
      const a = Math.atan2(-directionDuSoleil.z, -directionDuSoleil.x) + rnd(-0.6, 0.6);
      if (grandeNuitDHiver.au < 0.5)
        L.push({
          k: 'aurora',
          p: new V3(Math.sin(0.8) * Math.cos(a), -Math.cos(0.8), Math.sin(0.8) * Math.sin(a)),
          d: 27,
          w: czAurK() > 0.5 ? 1.2 : 0.3
        });
    }
    if (biomes.des) L.push({ k: 'desert', p: biomes.des.p, d: 22, w: 0.8 });
    betes.signaler(L);
    return L.filter(o => o.k !== this.poiK);
  }

  cadrer(rdt) {
    if (heureBleue.cadrer(rdt)) return;
    confortDeVue.cadrer(rdt);
    if (filmDeLAnnee.cadrer(rdt)) return;
    if (guideDiscret.cadrer(rdt)) return;
    if (anneeEntiere.cadrer(rdt)) return;
    regardPose.avancer(rdt);
    if (confortDeVue.fol) return;
    this.idle += rdt;
    if (!this.balade || this.idle < 12 || pourTous.mouvementsDoux()) {
      if (regardPose.o) {
        regardPose.o = null;
        this.camTg = null;
        regardPose.pause = 6;
      }
      return;
    }
    if (dansLesNuages.on || dansLesNuages.k > 0 || plongee.on || plongee.k > 0 || vieNocturne.on || vieNocturne.k > 0) return;
    if (
      this.camTg &&
      (this.camTg.k === 'recif' || this.camTg.dv) &&
      !this.camTg.vu &&
      faceAuCiel.dot(this.camTg.p) > Math.cos(0.03) &&
      positionDeVue.d < 14.5
    ) {
      this.camTg.vu = 1;
      if (Math.random() < (this.camTg.dv ? 1 : 0.75) && plongee.entrer(rnd(28, 42), plongee.eau(this.camTg.p))) return;
    }
    if (regardPose.cadrer(rdt)) return;
    if (promenade.cadrer(rdt)) return;
    if (
      (this.camT -= rdt) <= 0 ||
      (this.camTg &&
        this.camTg.k !== 'whale' &&
        this.camTg.k !== 'rainbow' &&
        this.whales.some(w => w.st === 'rise' && w.t > 2.5) &&
        Math.random() < rdt * 0.3)
    ) {
      const L = this.signaler();
      let tot = 0;
      for (const o of L) tot += o.w;
      let x = Math.random() * tot;
      let pk = L[0];
      for (const o of L) {
        x -= o.w;
        if (x <= 0) {
          pk = o;
          break;
        }
      }
      if (pk) {
        this.camTg = pk;
        this.poiK = pk.k;
        this.camD = pk.d;
        pk.fixed = ['sunset', 'aurora', 'desert'].includes(pk.k);
        if (pk.fixed) pk.p = pk.p.clone();
      }
      this.camT = rnd(26, 42);
    }
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    const tg = this.camTg && this.camTg.p;
    positionDeVue.tth = null;

    if (tg) {
      const a = Math.acos(clamp(faceAuCiel.dot(tg), -1, 1));
      if (a > 1e-4) {
        _ca.crossVectors(faceAuCiel, tg);
        if (_ca.lengthSq() > 1e-10) {
          _ca.normalize();
          regardPose.v += clamp(0.02 + Math.min(1.6, a) * 0.085 - regardPose.v, -rdt * 0.3, rdt * 0.05);
          const st = Math.min(a, rdt * regardPose.v);
          _cqq.setFromAxisAngle(_ca, st);
          faceAuCiel.applyQuaternion(_cqq).normalize();
          nordDeLaVue.applyQuaternion(_cqq);
        }
      }
      if (a < 0.03 && this.camTg.fixed) this.camTg = null;
    } else {
      _ca.crossVectors(faceAuCiel, nordDeLaVue).normalize();
      const s = rdt * 0.014;
      faceAuCiel.multiplyScalar(Math.cos(s)).addScaledVector(_ca, Math.sin(s)).normalize();
    }
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    positionDeVue.d += (this.camD - positionDeVue.d) * Math.min(1, rdt * 0.12);
  }

  evenement(k, p) {
    if (modeEnfants.tait(k)) return;
    regardPose.noter(k, p);
    memoireDePlanete.evenement(k);
    reconnaissanceAnimaux.evenement(k, p);
    myosotis.retenir(k, p);
    betes.evN[k] = (betes.evN[k] || 0) + 1;
    if (p && p.dot(this.vc) < Math.cos(0.6)) return;
    if (p) regards.poserEn(p, 0.6, p, 1.8);
    this.evQ.push(k);
    balladeIrlandaise.evenement(k);
  }

  poem(txt) {
    if (!modeEnfants.convient(txt)) return;
    const el = $('poem');
    el.classList.remove('on');
    setTimeout(() => {
      el.textContent = insecable(txt);
      el.classList.add('on');
    }, 600);
    betesAuCalme.noter(txt);
    this.poemGap = 0;
    this.lastPoems.unshift(txt);
    this.lastPoems.length = Math.min(this.lastPoems.length, 60);
  }

  dessinerInterface(rdt) {
    if ((this.t1 -= rdt) <= 0) {
      this.t1 = 1;
      const C = this.C.tod ? this.C : czCtx();
      const txt =
        climats.ligne({ aube: 'l’aube', jour: 'le jour', crépuscule: 'le crépuscule', nuit: 'la nuit' }[C.tod]) ||
        `${SEAS[ecosysteme.si]} · ${{ aube: 'l’aube', jour: 'le jour', crépuscule: 'le crépuscule', nuit: 'la nuit' }[C.tod]} · année ${memoireDePlanete.on ? memoireDePlanete.m.an : ecosysteme.year}`;
      if (C.tod !== musique.tod) {
        if (musique.tod && (C.aube || C.nuit)) musique.signer(C.aube ? 'jour' : 'nuit');
        musique.tod = C.tod;
      }
      if (txt !== this.info) {
        this.info = txt;
        DessinsDesBoutons.situer(txt);
      }
      relireLaBarre();
      if (this.lastSi !== ecosysteme.si) {
        if (this.lastSi != null) {
          this.evQ.unshift('season');
          musique.signer('saison');
        }
        this.lastSi = ecosysteme.si;
      }
    }
    this.poemGap += rdt;
    const el = $('poem');
    if (el.classList.contains('on') && this.poemGap > (el.textContent.includes('\n') ? 16 : 11)) el.classList.remove('on');
    if (!this.poems) {
      this.evQ.length = 0;
      return;
    }
    if (calmeDesMots.peu) {
      if ($('czNote').classList.contains('on')) {
        this.poemT = Math.max(3, this.poemT - rdt);
        return;
      }
      if (this.evQ.length) this.evQ = this.evQ.includes('season') ? ['season'] : this.evQ.filter(hkA).slice(-1);
    }
    if (this.evQ.length && this.poemGap > (calmeDesMots.peu && this.evQ[0] !== 'season' ? calmeDesMots.gap : 14)) {
      const k = this.evQ.shift();
      if (k === 'season') return this.poem(SEASON_POEM[ecosysteme.si]);
      const L = HAIKUS.filter(p => p[0] === k && !this.lastPoems.includes(p[1]));
      this.evQ.length = 0;
      if (L.length) {
        const h = L.filter(p => p[1].includes('\n'));
        return this.poem(pick(h.length ? h : L)[1]);
      }
    }
    if ((this.poemT -= rdt) <= 0) {
      this.poemT = calmeDesMots.peu ? rnd(48, 72) : rnd(30, 48);
      if (calmeDesMots.peu && this.poemGap < 34) {
        this.poemT = 36 - this.poemGap;
        return;
      }
      if (Math.random() < 0.8 && hkPlace()) return;
      const C = this.C;
      const L = HAIKUS.filter(p => (p[0] === '*' || C[p[0]]) && !this.lastPoems.includes(p[1]));
      const W = L.map(
        p =>
          (p[0] === '*' ? 0.4 : ['spring', 'summer', 'autumn', 'winter', 'jour', 'nuit'].includes(p[0]) ? 1 : 2.2) *
          (p[1].includes('\n') ? 1 : 0.2)
      );
      let x = Math.random() * W.reduce((a, b) => a + b, 0);
      for (let i = 0; i < L.length; i++) {
        x -= W[i];
        if (x <= 0) return this.poem(L[i][1]);
      }
    }
  }

  /* le même inventaire, pour qui n'est pas pressé (les voix, les haïku) : refait au plus toutes les trois secondes */
  inventaire() {
    const I = this.inv;
    if (I && I.m === memoireDePlanete.m && anim - I.t < 2.7 && anim >= I.t) return I.L;
    const L = this.lookAll();
    this.inv = { L, t: anim, m: memoireDePlanete.m };
    return L;
  }

  /* --- Toucher : effleurer le monde --- */
  lookAll() {
    const L = this.toutRaconter();
    let P = null;
    const qui = p => {
      if (!P) {
        P = new Map();
        for (const M of [betes.flock, this.walkers, betes.foxes, betes.wolves, betes.bears, betesDesPays.boars, lapins])
          for (const e of M) P.set(e.p, e);
        for (const [q, e] of memoireDePlanete.P) P.set(q, e);
      }
      return P.get(p);
    };
    for (const o of L)
      if (!o.o && o.p) {
        const e = qui(o.p);
        if (e) o.o = e;
      }
    for (const g of REGISTRE) if (g.relit) g.relit(L);
    return modeEnfants.trier(memoireDePlanete.lire(L));
  }

  toutRaconter() {
    return petitsRiens.lire([
      ...lapins.filter(r => r.alive).map(r => ({ k: 'rabbit', p: r.p, t: 'Un lapin grignote, l’oreille aux aguets' })),
      ...this.walkers.map(e => ({
        k: e.kind,
        p: e.p,
        t:
          e.kind === 'peng'
            ? e.raconterSonHistoire()
            : e.kind === 'camel'
              ? e.pb && e.pt
                ? 'Un dromadaire boit au puits creusé par les éléphants'
                : e.st === 'rest'
                  ? 'Un dromadaire couché, pattes repliées, rumine'
                  : e.sc < 1.2
                    ? 'Un chamelon suit sa mère'
                    : 'Un dromadaire, patient comme le sable'
              : e.stag
                ? 'Un cerf, couronné de bois'
                : e.sc < 1
                  ? 'Un faon, encore tout tacheté de curiosité'
                  : e.st === 'rest'
                    ? 'Une biche endormie'
                    : 'Une biche ' + (e.st === 'graze' ? 'broute' : 'se promène')
      })),
      ...this.whales.map(w => ({
        k: 'whale',
        p: w.p,
        o: w,
        t: w.fi
          ? w.fi.k === 'monte'
            ? 'Elle monte au milieu, la gueule ouverte'
            : w.fi.k === 'filet'
              ? 'La baleine tisse un filet de bulles'
              : 'La baleine suit les sardines'
          : w.st === 'saut'
            ? 'La baleine s’envole !'
            : w.st === 'surface'
              ? 'Une baleine respire'
              : 'Une baleine, sous la mer'
      })),
      ...corbeaux.map(k => ({ k: 'crow', p: k.p, t: 'Un corbeau, l’œil vif' })),
      ...castors.map(b => ({ k: 'beaver', p: b.p, t: 'Un castor affairé' })),
      ...betes.raconter()
    ]);
  }

  toucher(p, touch, sx, sy) {
    if (dansLesNuages.on) {
      dansLesNuages.taper(sx, sy);
      return;
    }
    const sol = Planete.altitude(p) > NIVEAU_DES_TERRES || Planete.estGelee(p);
    reveillerLaVue();
    anneeEntiere.main();
    if (savaneEtLagune.on) savaneEtLagune.toucher(p);
    naissances.toucher(p);
    petitsMondesDeNuit.toucher(p);
    grandPrintemps.toucher(p);
    grandEte.toucher(p);
    grandAutomne.toucher(p);
    savane.toucher(p);
    bushAustralien.toucher(p);
    jungle.toucher(p);
    for (const g of REGISTRE) if (g.touch) g.touch(p);
    petitsRiens.toucher(p);
    if (sol) {
      vieDesSuricates.taps.push({ p: p.clone(), t: 0.6 });
      if (grillons.faireTaire(p, GRIL.tait * 1.6, 6) > 3 && Horloge.faitNuit(p)) {
        this.evenement('hush', p);
        Carnet.remarquer('hush', p);
      }
    }
    if (!sol) vieDesBancs.taps.push({ p: p.clone(), t: 0.9 });
    const a = touch ? 0.07 : 0.045;
    let best = null,
      bd = Math.cos(a);
    const look = this.lookAll();
    for (const e of look) {
      const d = e.p.dot(p);
      if (d > bd) {
        bd = d;
        best = e;
      }
    }
    if (plongee.on || (vieNocturne.on && plongee.pk)) {
      const b = plongee.pk;
      if (b) {
        direSousLeDoigt(b.t, sx, sy);
        if (b.muet || !Sons.voix(vxDe(b.k), b.p, b.t, 1.15)) Sons.bruit('soin', p);
        if (b.k) Carnet.inscrire(b.k);
        if (!b.muet) Regard.suivre(b);
      }
      return;
    }
    if (vieNocturne.on) best = null;
    if (cielDeNuit.k > 0.35 && toucherLeCiel(sx, sy)) return;
    const muet = ceQuiSeTait.sousLeDoigt(p, a * 0.6, best ? best.p.angleTo(p) : 9);
    if (muet) best = null;
    if (best) {
      direSousLeDoigt(best.t, sx, sy);
      if (!Sons.voix(vxDe(best.k), best.p, best.t, 1.15)) Sons.bruit('chime', p);
      else musique.n[vxDe(best.k)] = sortieAudio.ctx.currentTime + 4;
      if (best.k) Carnet.inscrire(best.k);
      Regard.suivre(best);
      return;
    }
    Regard.suivre(null);
    if (dansLesNuages.taper(sx, sy)) return;
    if (muet) direSousLeDoigt(muet, sx, sy);
    if (Planete.estMouille(p, 0.008)) {
      ruisseaux.taper(p);
      eauDuMonde.puce(p, sx, sy);
      return;
    }
    if (!sol) eauDuMonde.puce(p, sx, sy);
    if (sol) {
      for (const g of herbes) if (g.p.dot(p) > Math.cos(0.06)) g.bloom = Math.max(g.bloom || 0, 30);
      for (let i = 0; i < 14; i++)
        this.drift.push({
          n: Sphere.decaler(p, rnd(0, 0.02), rnd(0, TAU), new V3()),
          r: Planete.rayonDuSol(p) + rnd(0.05, 0.25),
          t: 0,
          wind: Sphere.capAuHasard(p).multiplyScalar(rnd(0.004, 0.01)),
          ph: rnd(0, 9),
          spin: rnd(2, 4),
          fall: -rnd(0.08, 0.2),
          size: 0.05,
          col: pick(['#ffc4dd', '#ffffff', '#fff4a8', '#ffb3d6']),
          life: rnd(2.5, 4)
        });
      Sons.bruit('chime', p);
    } else {
      for (let i = 0; i < 3; i++)
        setTimeout(() => lancerParticule(2, p.clone().multiplyScalar(R + 0.01), p, 0, 0, 1.6, 0.16 + i * 0.08, '#fff'), i * 260);
      Sons.bruit('drop', p);
      if (Math.random() < 0.6)
        setTimeout(() => {
          const h = Sphere.capAuHasard(p);
          this.fish.push({
            p: Sphere.decaler(p, 0.02, rnd(0, TAU), new V3()),
            h,
            t: 0,
            dur: 1,
            hi: 0.4,
            c: pick(['#ff9a3c', '#c9d6e3', '#ffd23f'])
          });
        }, 700);
    }
  }
}
const contemplation = new VueContemplation();
