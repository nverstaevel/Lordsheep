class MenagerieDesPays {
  prints = [];
  puds = [];
  digs = [];
  boars = [];
  kids = [];
  wps = [];
  otters = [];
  lizards = [];
  voles = [];
  holes = [];
  pudT = 0;

  commencer() {
    betes.installerTroupeau();
    betes.installerTroupeau();
    betes.installerMeute();
    betes.immT = 120;
    czStart4();
  }

  dessiner(rdt, now) {
    betes.dessinerSommeil(rdt, contemplation.vc);
    const va = vanim;
    let i = 0;
    for (const s of betes.flock) {
      if (i >= 44) break;
      if (!s.vp) s.vp = s.p.clone();
      else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 6));
      const fl = s.st === 'flee',
        rest = s.st === 'rest',
        gz = s.st === 'graze' && !s.moving,
        chew = Math.sin(now * 6 + s.ph),
        S = TAILLES.sheep * s.sc;
      let lift = 0,
        pitch = 0,
        roll = 0,
        sy = 1,
        yaw = 0;
      const r = gestes.etape(s, rdt, 0.17 * S, {
        g: fl ? 1 : 0,
        f: rest ? 1 : 0,
        h: gz ? 1.5 + 0.06 * chew : rest ? (Horloge.faitNuit(s.p) ? 0.75 : 0.1 + 0.03 * chew) : fl ? -0.15 : 0.05,
        y: gz ? 0.35 * Math.sin(now * 0.8 + s.ph) : fl ? 0 : s.moving ? 0.1 : Dessin.regardVague(now, s.ph, 0.8)
      });
      lift = (fl ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : Math.abs(Math.sin(r.ph)) * 0.035 * r.a) - r.f * 0.125 * S;
      roll = Math.sin(r.ph) * 0.06 * r.a;
      pitch = (gz ? 0.1 : 0) + (fl ? 0.1 * Math.sin(r.ph + 1) : 0);
      if (rest) sy = 1 + 0.022 * Math.sin(now * 1.6 + s.ph);
      r.haut = s.hop > 0;
      if (s.hop > 0) {
        const k = Math.abs(Math.sin(s.hop * 7.5));
        lift += k * 0.16;
        pitch -= k * 0.3;
      }
      Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.head), Planete.rayonDuSol(s.vp) + lift, S, pitch, roll, yaw, sy);
      if (horizon.sortir(s.vp)) continue;
      gestesJustes.poserEn(z2Sheep, i, r);
      z2Sheep.setMatrixAt(i, _zM);
      z2Sheep.setColorAt(i, _zc.set(s.col));
      robesDeFamille.qui.sheep[i] = s;
      i++;
    }
    z2Sheep.count = i;
    i = 0;
    const st = betes.pack ? (betes.pack.st === 'hunt' && betes.pack.ph === 'stalk' ? 'stalk' : betes.pack.st) : 'rest';
    for (const w of betes.wolves) {
      if (!w.vp) w.vp = w.p.clone();
      else Dessin.suivreLeSol(w.vp, w.p, Math.min(1, rdt * 6));
      const S = TAILLES.wolf * w.sc,
        hunt = st === 'hunt' && w.moving,
        slk = st === 'stalk',
        rest = st === 'rest' && !w.moving && !w.pj,
        eat = (st === 'feast' || st === 'drink') && !w.moving,
        howl = st === 'howl' && !w.moving && !(w.pup && !(w.hu > 0)),
        sa = w.bondirSurLaQueue();
      if (howl) gjFace(w.p, w.head);
      const r = gestes.etape(w, rdt, 0.2 * S, {
        as: howl || (st === 'roam' && betes.pack.souf > 0 && w.id % 2) ? 1 : 0,
        g: hunt ? 1 : 0,
        f: rest ? 1 : slk || w.pj === 'guette' ? 0.3 : 0,
        h:
          rest && w.agT > 0
            ? -0.05
            : w.pj === 'guette'
              ? 0.5
              : rest
                ? 0.75
                : eat
                  ? 1.45 + 0.12 * Math.sin(now * 5 + w.ph)
                  : howl
                    ? -1.05 + 0.06 * Math.sin(now * 2 + w.id)
                    : slk
                      ? 0.55
                      : hunt
                        ? 0.25
                        : st === 'roam' && betes.pack.souf > 0
                          ? 0.42 + 0.05 * Math.sin(now * 9 + w.ph)
                          : 0.2,
        y: rest
          ? (w.agT > 0 ? 1.3 : 0.9) * Math.sin(w.id * 2 + 1)
          : eat
            ? 0.25 * Math.sin(now * 2.3 + w.ph)
            : howl || hunt || slk || w.moving
              ? 0
              : Dessin.regardVague(now, w.ph, 0.7),
        tp: hunt ? 0.3 : slk ? -0.5 : rest ? -0.6 : w.id ? -0.35 : 0.5
      });
      const lift =
        (hunt ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : Math.abs(Math.sin(r.ph)) * 0.03 * r.a) -
        r.f * 0.155 * S +
        sa * 0.13 +
        (w.pup && w.hu > 0 ? 0.012 * Math.abs(Math.sin(now * 11)) : 0);
      Dessin.repereEn(
        w.vp,
        Dessin.tourDeFace(w.vp, w.head),
        Planete.rayonDuSol(w.vp) + lift,
        S,
        hunt ? 0.1 * Math.sin(r.ph + 1) : eat ? 0.1 : w.pj === 'saut' ? (w.sa - 0.5) * 1.5 : 0,
        Math.sin(r.ph) * 0.04 * r.a,
        0,
        rest ? 1 + 0.025 * Math.sin(now * 1.3 + w.ph) : 1
      );
      if (horizon.sortir(w.vp)) continue;
      gestesJustes.poserEn(
        z2Wolf,
        i,
        r,
        w.agT > 0
          ? 1.1 * Math.sin(now * 13)
          : w.pj === 'guette'
            ? 0.9 * Math.sin(now * 17)
            : rest
              ? 1.3
              : eat
                ? 0.5 * Math.sin(now * 7 + w.ph)
                : 0.25 * Math.sin(now * 2 + w.ph)
      );
      robesDeFamille.qui.wolf[i] = w;
      z2Wolf.setMatrixAt(i++, _zM);
      w.porterLaNeige(0.425, 1.05);
    }
    z2Wolf.count = i;
    czFrame4(rdt, now);
  }

  formeDeSanglier(c1, c2, stripes) {
    return Forme.assembler([
      [Forme.sphere(0.13, 10, 8), c1, Forme.placeSimple(0, 0.2, 0, 0.85, 0.85, 1.45)],
      [Forme.sphere(0.1, 8, 6), c2, Forme.placeSimple(0, 0.25, 0.1, 0.9, 1, 1)],
      [Forme.boite(0.03, 0.06, 0.26), c2, Forme.placeSimple(0, 0.31, 0.02)],
      [Forme.cone(0.075, 0.16, 7), c1, Forme.placeSimple(0, 0.19, 0.24, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.026, 0.028, 0.02, 9), '#b5877f', Forme.placeSimple(0, 0.19, 0.322, 1, 1, 1, Math.PI / 2)],
      ...Forme.yeux(0.035, 0.23, 0.24, 0.009),
      [Forme.cone(0.025, 0.05, 4), c2, Forme.placeSimple(0.045, 0.28, 0.17)],
      [Forme.cone(0.025, 0.05, 4), c2, Forme.placeSimple(-0.045, 0.28, 0.17)],
      ...(stripes
        ? [-0.05, -0.017, 0.017, 0.05].map(x => [
            Forme.boite(0.012, 0.006, 0.26),
            '#e2cfa3',
            Forme.placeSimple(x, 0.285 - Math.abs(x) * 0.6, 0)
          ])
        : [
            [Forme.cone(0.008, 0.04, 4), '#f2ede2', Forme.placeSimple(0.03, 0.17, 0.3, 1, 1, 1, -0.6)],
            [Forme.cone(0.008, 0.04, 4), '#f2ede2', Forme.placeSimple(-0.03, 0.17, 0.3, 1, 1, 1, -0.6)]
          ]),
      ...[
        [0.06, 0.1],
        [-0.06, 0.1],
        [0.06, -0.1],
        [-0.06, -0.1]
      ].map(([x, z]) => [Forme.cylindre(0.0165, 0.0165, 0.14, 6), c2, Forme.placeSimple(x, 0.07, z)]),
      [Forme.cylindre(0.006, 0.004, 0.08, 4), c2, Forme.placeSimple(0, 0.24, -0.19, 1, 1, 1, -0.6)]
    ]);
  }

  modeleAileDePic(side) {
    return Forme.assembler([[Forme.boite(0.07, 0.006, 0.05), '#577f2e', Forme.placeSimple(side * 0.035, 0, 0)]]);
  }

  rive(c, r) {
    for (let i = 0; i < 300; i++) {
      const q = Sphere.autourDe(
        c,
        r,
        q => {
          const h = Planete.altitude(q);
          return h > 0.0 && h < 0.014 && !Planete.estPolaire(q) && !Planete.estDesert(q);
        },
        1
      );
      if (!q) continue;
      for (let a = 0; a < 8; a++) {
        const w = Sphere.decaler(q, 0.016, (a * TAU) / 8, new V3());
        if (Planete.altitude(w) < -0.006 && !Planete.estGelee(w)) return { p: q, w };
      }
    }
    return null;
  }

  commencerLaSuite() {
    {
      const c =
        Sphere.chercherLieu(
          q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.05 && (!betes.pack || betes.pack.home.dot(q) < Math.cos(0.3))
        ) || Sphere.chercherLieu(Planete.convientAuxCerfs);
      if (c) {
        const S = new Laie({
          p: c.clone(),
          head: Sphere.capAuHasard(c),
          home: c.clone(),
          st: 'forage',
          t: 2,
          ph: rnd(0, 9),
          sc: TAILLES.boar
        });
        this.boars.push(S);
        for (let i = 0; i < 4; i++)
          this.kids.push(
            new Marcassin({
              p: Sphere.autourDe(c, 0.01, Planete.convientAuxCerfs, 10) || c.clone(),
              head: Sphere.capAuHasard(c),
              mom: S,
              i,
              ph: rnd(0, 9),
              sc: TAILLES.piglet
            })
          );
      }
    }
    for (let i = 0; i < 2; i++) {
      const t = pick(arbres.filter(t => t.amt >= 1.5 && Planete.bruitDeForet(t.p) > 0.05 && !Planete.estPolaire(t.p)));
      if (t)
        this.wps.push(
          new Pic({
            tree: t,
            ang: rnd(0, TAU),
            st: 'peck',
            t: rnd(15, 30),
            drum: 0,
            dT: rnd(2, 5),
            ph: rnd(0, 9),
            p: t.p.clone(),
            head: Sphere.capAuHasard(t.p),
            k: 0
          })
        );
    }
    {
      const c = Sphere.chercherLieu(q => okOt(q) && Planete.altitude(q) > -0.02);
      if (c)
        for (let i = 0; i < 2; i++) {
          const p = Sphere.autourDe(c, 0.02, okOt, 20) || c.clone();
          this.otters.push(
            new Loutre({ p, h: Sphere.capAuHasard(p), head: null, st: 'swim', t: rnd(4, 9), home: c.clone(), id: i, ph: rnd(0, 9), k: 0 })
          );
        }
    }
    if (biomes.des) {
      const rk = rochers.filter(r => Planete.estDesert(r.p));
      for (let i = 0; i < 3; i++) {
        const r = pick(rk),
          c = r ? r.p : Sphere.chercherLieu(Planete.estUnDesertASec);
        if (!c) break;
        const p = Sphere.autourDe(c, 0.02, Planete.estUnDesertASec, 20) || c.clone();
        this.lizards.push(new Lezard({ p, head: Sphere.capAuHasard(p), rock: c.clone(), st: 'bask', t: rnd(3, 8), ph: rnd(0, 9), pu: 0 }));
      }
    }
    for (const o of this.otters) o.head = o.h;
    const L = [
      z3VoleStart,
      fl3Start,
      z8Start,
      z9Start,
      departDesAbeilles,
      departDeLaVegetation,
      departDesSuricates,
      departDesGrillons,
      departDeLaRive,
      cfFade,
      () => Regard.suivre(null),
      departDeLaGoutte,
      wvBake,
      departDesGensDeLEtang,
      departDuCercleDeVie,
      departDesAlliances,
      departDuRecif,
      departDeLOcean,
      departDeLaLagune,
      departDesMigrations,
      departDesBetesDeNuit,
      () => {
        reveries.duelT = rnd(30, 70);
      }
    ];
    if (chargement.on) chargement.q = L;
    else for (const f of L) f();
  }

  recommencer() {
    if (vieDesManchots && !contemplation.walkers.some(e => e.kind === 'peng')) vieDesManchots.C = null;
    if (vieDesSuricates) vieDesSuricates.C = null;
    if (grillons) {
      grillons.P = [];
      grillons.rings = [];
    }
    vieDesPlantes.arreter();
    if (vieDesFourmis) vieDesFourmis.nests = [];
    if (vieDesAbeilles) vieDesAbeilles.H = [];
    if (vieDesBancs) vieDesBancs.S = [];
    for (const p of betes.dolph) p.hunt = null;
    reveries.duel = null;
    reveries.jelly = [];
    reveries.motes = [];
    reveries.fl = [];
    for (const w of contemplation.walkers) {
      w.duel = null;
    }
    if (typeof z5Mote !== 'undefined') z5Mote.geometry.setDrawRange(0, 0);
    if (grEl)
      for (const e of grEl) {
        e.style.opacity = 0;
        e.dataset.o = 0;
      }
    orages.ev = null;
    orages.lines = [];
    orages.vis = 0;
    if (wxEl) wxEl.style.opacity = wxFl.style.opacity = 0;
    wxPts.visible = wxWhirl.visible = wxLine.visible = false;
    for (const k of ['prints', 'puds', 'digs', 'boars', 'kids', 'wps', 'otters', 'lizards', 'voles', 'holes']) this[k] = [];
  }

  suivreLeTroupeau(members, lead, dt) {
    if (!lead || members.some(m => m.z3) || Horloge.faitNuit(lead.p) || members.some(m => m.st === 'flee' || m.run > 0)) return;
    lead.th3 = (lead.th3 || rnd(0, 120)) + dt * (ecosysteme.si === 1 ? 1.7 : 1);
    let k = null,
      base = null;
    if (Planete.pleut(lead.p) && ecosysteme.si !== 3) {
      const t = memoireDesLieux.arbre(lead, 0.2);
      if (t) {
        k = 'shelter';
        base = t;
      }
    } else if (ecosysteme.si === 1 && lead.p.dot(directionDuSoleil) > (ecosysteme.dry > 0.4 ? 0.76 : 0.9) && Math.random() < dt * 0.1) {
      const t = memoireDesLieux.arbre(lead, 0.12);
      if (t) {
        k = 'shade';
        base = t;
      }
    } else if (lead.th3 > 170 && Math.random() < dt * 0.2) {
      const sp = vieDesPlantes.on ? vieDesPlantes.gue(lead.p) : ruisseaux.gue(lead.p) || this.rive(lead.p, 0.3);
      if (sp) {
        k = 'drink';
        base = sp;
      } else lead.th3 = 100;
    }
    if (!k) return;
    const libre = q => !Sphere.plusProche(arbres, q, 0.03, t => !t.dead) && !Sphere.plusProche(rochers, q, 0.055, t => !t.dead);
    const taken = [];
    members.forEach((m, i) => {
      const p =
        k === 'drink'
          ? i
            ? Sphere.placeLibre(
                base.p,
                base.ru ? 0.16 : 0.07,
                q =>
                  base.ru
                    ? Planete.distanceAuRuisseau(q) > 0.002 && Planete.distanceAuRuisseau(q) < 0.019 && !Planete.estTropRaide(q) && libre(q)
                    : Planete.altitude(q) > -0.002 && Planete.altitude(q) < 0.03 && libre(q),
                taken,
                base.ru ? 0.062 : 0.05,
                base.ru ? 220 : 60
              ) || base.p.clone()
            : base.p.clone()
          : Sphere.placeLibre(
              base.p,
              0.13,
              q =>
                q.dot(base.p) < Math.cos(0.026) &&
                Planete.altitude(q) > NIVEAU_DES_TERRES &&
                !Planete.estTropRaide(q) &&
                !Planete.estMouille(q, 0.012) &&
                libre(q),
              taken,
              0.062,
              160
            ) || m.p.clone();
      taken.push(p);
      m.z3 = {
        k,
        p,
        w: k === 'drink' ? (base.ru ? ruisseaux.fermer(p) || base.w : Sphere.decaler(base.w, 0.004 * (i % 3), i * 2, new V3())) : null,
        lead: i === 0,
        gr: members
      };
    });
  }

  /* les bêtes de chaque pays, à part : quand la vie et les gestes alternent, elles bougent dans l'image la moins chargée */
  dessinerLesPays(rdt) {
    const now = performance.now() / 1000;
    /* la jungle d'abord : elle vide le modèle d'oiseau que d'autres pays remplissent après elle */
    sommeilDuCalcul.mesurerSysteme(dessinDeLaJungle, rdt, now);
    for (const g of REGISTRE)
      if (sommeilDuCalcul.ok.has(g.k)) sommeilDuCalcul.mesurerSysteme(g.frame, rdt, now);
      else g.frame(rdt, now);
  }

  dessinerLaSuite(rdt, now) {
    sommeilDuCalcul.mesurerSysteme(z3VoleFrame, rdt, now);
    orages.dessiner(rdt, now);
    reveries.dessiner(rdt, now);
    sommeilDuCalcul.mesurerSysteme(z5Frame, rdt, now);
    sommeilDuCalcul.mesurerSysteme(z8Frame, rdt, now);
    sommeilDuCalcul.mesurerSysteme(z9Frame, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesAbeilles, rdt, now);
    vieDesPlantes.dessiner();
    sommeilDuCalcul.mesurerSysteme(dessinDesSuricates, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesManchots, rdt, now);
    sousBois.dessiner(rdt, now);
    dessinDesMontagnes(rdt, now);
    ruisseaux.dessiner(rdt, now);
    eauDuMonde.dessiner(rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesGensDeLEtang, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDuCercleDeVie, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesAlliances, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDuRecif, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDeLOcean, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDeLaLagune, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesMigrations, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDesBetesDeNuit, rdt, now);
    grandJardin.dessiner(rdt, now);
    dessinDesPlaces();
    sommeilDuCalcul.mesurerSysteme(dessinDesPetitesFamilles, rdt, now);
    grandeNuitDHiver.dessiner(rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDuPrintemps, rdt, now);
    grandEte.dessiner(rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDeLAutomne, rdt, now);
    sommeilDuCalcul.mesurerSysteme(dessinDeLaSavane, rdt, now);
    bushAustralien.dessiner(rdt, now);
    sommeilDuCalcul.n++;
    sommeilDuCalcul.tour = vuesAllegees.tour;
    ambianceLumineuse.dessiner(rdt, now);
    petitsRiens.dessiner(rdt, now);
    grandSoin.battre(rdt);
    grillons.dessiner(rdt, now);
    let i = 0;
    const va = vanim;
    for (const S of this.boars) {
      if (!S.vp) S.vp = S.p.clone();
      else Dessin.suivreLeSol(S.vp, S.p, Math.min(1, rdt * 6));
      const root = S.st === 'root',
        r = gestes.etape(S, rdt, 0.12 * S.sc, {
          f: S.st === 'sleep' ? 1 : 0,
          h: root ? 0.75 + 0.2 * Math.sin(now * 9) : S.st === 'charge' ? 0.35 : S.st === 'sleep' ? 0.3 : 0.12,
          y: root ? 0.45 * Math.sin(now * 4) : S.moving ? 0 : Dessin.regardVague(now, S.ph, 0.5),
          g: S.st === 'charge' ? 1 : 0,
          tp: S.st === 'charge' ? 1.2 : 0
        }),
        sl = S.st === 'sleep',
        wal = S.st === 'wallow';
      r.mg = root;
      Dessin.repereEn(
        S.vp,
        Dessin.tourDeFace(S.vp, S.head),
        Planete.rayonDuSol(S.vp) + Math.abs(Math.sin(r.ph)) * 0.03 * r.a - (wal ? 0.05 : 0) - r.f * 0.09 * S.sc,
        S.sc,
        root ? 0.12 : S.st === 'charge' ? 0.06 * Math.sin(r.ph) : 0,
        wal ? Math.sin(now * 2.2 + S.ph) * 1.2 : sl ? 0.35 : Math.sin(r.ph) * 0.05 * r.a,
        0,
        sl ? 1 + 0.03 * Math.sin(now * 1.3 + S.ph) : 1
      );
      gestesJustes.poserEn(z3Sow, i, r, 0.6 * Math.sin(now * 6 + S.ph));
      z3Sow.setMatrixAt(i++, _zM);
    }
    z3Sow.count = i;
    i = 0;
    for (const k of this.kids) {
      if (!k.vp) k.vp = k.p.clone();
      else Dessin.suivreLeSol(k.vp, k.p, Math.min(1, rdt * 7));
      const r = gestes.etape(k, rdt, 0.12 * k.sc, {
          f: k.st === 'sleep' ? 1 : 0,
          h: k.st === 'root' ? 0.7 + 0.2 * Math.sin(now * 10 + k.ph) : 0.1,
          y: k.moving ? 0 : Dessin.regardVague(now, k.ph, 0.7),
          g: k.hop > 0 ? 1 : 0,
          tp: k.hop > 0 ? 1.3 : 0.3
        }),
        hp = k.hop > 0 ? Math.abs(Math.sin(k.hop * 9)) * 0.09 : 0;
      Dessin.repereEn(
        k.vp,
        Dessin.tourDeFace(k.vp, k.head),
        Planete.rayonDuSol(k.vp) + Math.abs(Math.sin(r.ph)) * 0.02 * r.a + hp - r.f * 0.09 * k.sc,
        k.sc,
        -hp * 2,
        k.st === 'sleep' ? 0.5 : k.st === 'play' ? Math.sin(now * 3 + k.ph) * 0.5 : 0,
        0,
        1
      );
      gestesJustes.poserEn(z3Piglet, i, r, 0.9 * Math.sin(now * 9 + k.ph));
      z3Piglet.setMatrixAt(i++, _zM);
    }
    z3Piglet.count = i;
    i = 0;
    for (const w of this.wps) {
      const t = w.tree;
      if (!t) continue;
      const fl = w.st === 'fly';
      if (w.st === 'gfly' || w.st === 'gback') {
        const k = Math.min(1, w.k),
          d = w.st === 'gfly' ? 1 - k : k,
          alt = Dessin.cime(t) * 0.5 * d + Math.sin(Math.PI * k) * 0.4;
        Dessin.repereEn(w.p, Dessin.tourDeFace(w.p, w.head), Planete.rayonDuSol(w.p) + alt, 1.7, 1.2 - 0.6 * (1 - d) * (1 - d), 0, 0);
        z3Wp.setMatrixAt(i, _zM);
        const a = Math.sin(now * 30) * 0.8;
        Dessin.aile(z3WpL, i, 1, a, 0, false);
        Dessin.aile(z3WpR, i, -1, a, 0, false);
        i++;
        continue;
      }
      if (w.st === 'ant') {
        const c = (now * 0.55 + w.ph) % 1,
          pk = c < 0.7 ? Math.max(0, Math.sin(now * 13)) : -0.25;
        Dessin.repereEn(
          w.p,
          Dessin.tourDeFace(w.p, w.head),
          Planete.rayonDuSol(w.p) + 0.02,
          1.5,
          0.55 + 0.55 * pk,
          0,
          c < 0.7 ? 0 : Math.sin(now * 2) * 0.5
        );
        z3Wp.setMatrixAt(i, _zM);
        _zW.makeScale(0, 0, 0);
        z3WpL.setMatrixAt(i, _zW);
        z3WpR.setMatrixAt(i, _zW);
        i++;
        continue;
      }
      if (fl) {
        const k = Math.min(1, w.k),
          alt = Dessin.cime(t) * 0.5 + Math.sin(Math.PI * k) * 0.5 + Math.abs(Math.sin(k * 14)) * 0.08;
        Dessin.repereEn(w.p, Dessin.tourDeFace(w.p, w.head), Planete.rayonDuSol(w.p) + alt, 1.7, 1.2, 0, 0);
        z3Wp.setMatrixAt(i, _zM);
        const a = Math.sin(k * 14) > 0 ? Math.sin(now * 30) * 0.8 : -0.2;
        Dessin.aile(z3WpL, i, 1, a, 0, false);
        Dessin.aile(z3WpR, i, -1, a, 0, false);
        i++;
        continue;
      }
      const wy = 0.2 * Dessin.hauteurDuTronc(t),
        p = (w.wp = Sphere.decaler(t.p, Dessin.rayonDuTronc(t, wy), w.ang, _zb).clone());
      _zt.copy(t.p).addScaledVector(p, -p.dot(t.p)).normalize();
      w.head.copy(_zt);
      const drum = w.drum > 0 ? Math.max(0, Math.sin(now * 55)) * 0.45 : 0,
        sleep = Horloge.faitNuit(t.p);
      Dessin.repereEn(
        p,
        w.head,
        Planete.rayonDuSol(t.p) + wy + Math.sin(now * 0.3 + w.ph) * 0.02,
        1.4,
        drum + (sleep ? 0.15 : 0),
        0,
        w.drum > 0 ? 0 : Math.sin(Dessin.parPaliers(now * 0.8 + w.ph) * 2.3) * 0.35,
        sleep ? 0.9 : 1
      );
      z3Wp.setMatrixAt(i, _zM);
      _zW.makeScale(0, 0, 0);
      z3WpL.setMatrixAt(i, _zW);
      z3WpR.setMatrixAt(i, _zW);
      i++;
    }
    z3Wp.count = z3WpL.count = z3WpR.count = i;
    i = 0;
    for (const o of this.otters) {
      if (o.st === 'dive') continue;
      if (!o.vp) o.vp = o.p.clone();
      else Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 8));
      const fl = o.st === 'float',
        land = o.st === 'bank' || o.st === 'slide',
        ice = Planete.estGelee(o.vp);
      const r =
        land || ice
          ? Math.max(Planete.rayonDuSol(o.vp), ice ? R + 0.022 : 0) + (o.st === 'slide' ? 0.01 : 0)
          : R - (fl ? 0.01 : 0.028) + Math.sin(now * 2 + o.ph) * 0.006;
      poserLeSquelette(z3Otter, i, now * (o.st === 'float' ? 1 : 7) + o.ph, o.st === 'float' ? 0.012 : 0.035, 0, 0);
      Dessin.repereEn(
        o.vp,
        Dessin.tourDeFace(o.vp, o.h),
        r,
        TAILLES.otter,
        o.st === 'slide' ? 0.25 : fl ? 0 : o.st === 'bank' ? -0.2 : -0.08,
        fl ? Math.PI + Math.sin(now * 0.8 + o.ph) * 0.15 : ice ? Math.sin(now * 3) * 0.1 : Math.sin(now * 3 + o.ph) * 0.08,
        fl && o.fish ? Math.sin(now * 6) * 0.15 : 0
      );
      z3Otter.setMatrixAt(i++, _zM);
    }
    z3Otter.count = i;
    i = 0;
    for (const l of this.lizards) {
      if (l.st === 'hide') continue;
      if (!l.vp || l.st === 'run' || l.st === 'dart') l.vp = l.p.clone();
      else Dessin.suivreLeSol(l.vp, l.p, Math.min(1, rdt * 10));
      poserLeSquelette(z3Liz, i, now * 22, l.moving ? 0.022 : 0.003, 0, 0);
      Dessin.repereEn(
        l.vp,
        Dessin.tourDeFace(l.vp, l.head),
        Planete.rayonDuSol(l.vp) + (l.pu > 0 ? Math.abs(Math.sin(l.pu * 12)) * 0.012 : 0),
        TAILLES.lizard,
        l.st === 'bask' ? -0.2 : 0,
        l.moving ? Math.sin(now * 40) * 0.2 : 0,
        l.st === 'bask' ? Math.sin(Dessin.parPaliers(now * 0.6 + l.ph) * 1.7) * 0.4 : 0
      );
      z3Liz.setMatrixAt(i++, _zM);
    }
    z3Liz.count = i;
    i = 0;
    i = 0;
    z3Print.count = i;
    i = 0;
    for (const p of this.puds) {
      const k = p.t / p.life,
        s = p.s * Math.min(1, p.t / 4 + 0.3) * (k > 0.6 ? 1 - ((k - 0.6) / 0.4) * 0.9 : 1);
      _zt.copy(p.p).cross(UP);
      Dessin.repereEn(p.p, _zt.lengthSq() > 1e-6 ? _zt.normalize() : directionStable(p.p), Planete.rayonDuSol(p.p) + 0.002, s);
      z3Pud.setMatrixAt(i, _zM);
      z3Pud.setColorAt(i, _zc.set(ecosysteme.si === 3 ? '#dff1ff' : '#7fc4ef'));
      i++;
    }
    z3Pud.count = i;
    i = 0;
    for (const d of this.digs) {
      const k = d.t / d.life;
      Dessin.repereEn(d.p, Dessin.tourDeFace(d.p, d.h), Planete.rayonDuSol(d.p) + 0.002, k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1);
      z3Dig.setMatrixAt(i, _zM);
      z3Dig.setColorAt(i, _zc.set('#5a4030'));
      i++;
    }
    z3Dig.count = i;
  }

  contexte(C, vc) {
    const nr = (L, a) => L.some(e => e.p.dot(vc) > Math.cos(a));
    Object.assign(C, {
      boar: nr(this.boars, 0.3),
      woodpecker: this.wps.some(w => w.tree && w.tree.p.dot(vc) > Math.cos(0.25) && !Horloge.faitNuit(w.tree.p)),
      otter: nr(
        this.otters.filter(o => o.st !== 'dive'),
        0.3
      ),
      lizard: nr(
        this.lizards.filter(l => l.st !== 'hide'),
        0.25
      ),
      vole: nr(
        this.voles.filter(v => v.st !== 'hide' && !v.sub),
        0.22
      ),
      owl: C.owl || betes.owls.some(o => o.p.dot(vc) > Math.cos(0.3) && Horloge.faitNuit(o.p)),
      camelK: contemplation.walkers.some(e => e.kind === 'camel' && e.st === 'rest' && e.p.dot(vc) > Math.cos(0.3))
    });
    if (C.camelK) Carnet.inscrire('s_kneel');
    orages.contexteVoisin(C, vc);
  }

  signaler(L) {
    orages.signaler(L);
    for (const S of this.boars) L.push({ k: 'boar', p: S.p, d: 15, w: { charge: 8, wallow: 6, root: 2.5, sleep: 0.5 }[S.st] || 1.8 });
    for (const w of this.wps) if (w.tree) L.push({ k: 'woodpecker', p: w.p, d: 14.5, w: w.drum > 0 ? 2.5 : 1 });
    for (const o of this.otters) L.push({ k: 'otter', p: o.p, d: 14.5, w: o.st === 'bank' || o.st === 'slide' ? 7 : o.fish ? 4 : 1.6 });
    for (const l of this.lizards) if (l.st !== 'hide') L.push({ k: 'lizard', p: l.p, d: 14, w: 1.2 });
    for (const o of betes.owls)
      if (o.st === 'perch' && Horloge.faitNuit(o.p))
        L.push({ k: 'owl', p: o.p, d: 14.5, w: o.look ? 8 : o.hoot > 0 || o.reply > 0 ? 5 : o.eat > 0 ? 4 : 1.2 });
      else if (o.st === 'swoop' || o.st === 'pounce') L.push({ k: 'owl', p: o.p, d: 14.5, w: 12 });
    for (const f of betes.foxes) if (f.st === 'stalk' || f.st === 'listen' || f.mouse) L.push({ k: 'fox', p: f.p, d: 14.5, w: 7 });
    for (const v of this.voles) if (v.st === 'out' || v.st === 'up') L.push({ k: 'vole', p: v.p, d: 14, w: 0.7 });
    for (const e of [...contemplation.walkers, ...betes.flock])
      if (e.z3 && e.z3.on && e.z3.lead) L.push({ k: e.z3.k, p: e.p, d: 15, w: e.z3.k === 'drink' ? 4.5 : 3.5 });
    for (const b of betes.bears) if (b.st === 'scratch') L.push({ k: 'scratch', p: b.p, d: 14.5, w: 6 });
    for (const k of corbeaux) if (k.cz && k.cz.job === 'bath' && k.cz.on) L.push({ k: 'bath', p: k.p, d: 14, w: 5 });
  }

  raconter() {
    const OST = {
      swim: 'Une loutre nage, le nez hors de l’eau',
      float: 'Une loutre flotte sur le dos',
      bank: 'Une loutre remonte la berge… pour mieux redescendre',
      slide: 'Une loutre fait du toboggan !'
    };
    return [
      ...this.boars.map(S => ({
        k: 'boar',
        p: S.p,
        t:
          {
            root: ecosysteme.si === 2 ? 'Une laie cherche des glands' : 'Une laie retourne la terre',
            wallow: 'Une laie se roule dans la boue, ravie',
            charge: 'La laie charge : on ne touche pas à ses petits !',
            sleep: 'Une laie dort, ses petits contre elle'
          }[S.st] || 'Une laie et ses marcassins'
      })),
      ...this.kids.map(k => ({
        k: 'boar',
        p: k.p,
        t: k.st === 'sleep' ? 'Un marcassin dort, en pyjama rayé' : 'Un marcassin, en pyjama rayé'
      })),
      ...this.wps
        .filter(w => w.tree)
        .map(w => ({
          k: 'woodpecker',
          p: w.p,
          t:
            w.st === 'ant'
              ? 'Le pic vert pioche dans la fourmilière'
              : w.st === 'gfly'
                ? 'Le pic vert a repéré une fourmilière'
                : w.st === 'fly'
                  ? 'Un pic vert vole en festons'
                  : w.drum > 0
                    ? 'Un pic vert tambourine'
                    : 'Un pic vert colle son oreille à l’écorce'
        })),
      ...this.otters
        .filter(o => o.st !== 'dive')
        .map(o => ({
          k: 'otter',
          p: o.p,
          t: o.fish
            ? 'Une loutre déguste son poisson, sur le dos'
            : Planete.estGelee(o.p)
              ? 'Une loutre glisse sur la glace'
              : OST[o.st] || 'Une loutre'
        })),
      ...this.voles
        .filter(v => v.st !== 'hide' && !v.sub)
        .map(v => ({
          k: 'vole',
          p: v.p,
          t:
            v.st === 'up'
              ? 'Un mulot se dresse, aux aguets'
              : v.st === 'flee'
                ? 'Un mulot file à son trou !'
                : 'Un mulot grignote des graines'
        })),
      ...this.lizards
        .filter(l => l.st !== 'hide')
        .map(l => ({ k: 'lizard', p: l.p, t: l.st === 'bask' ? 'Un lézard prend le soleil' : 'Un lézard file' })),
      ...[...contemplation.walkers, ...betes.flock]
        .filter(e => e.z3 && e.z3.on)
        .map(e => ({
          k: e.kind || 'sheep',
          p: e.p,
          t: { drink: 'Il boit, tranquille', shelter: 'Il attend sous l’arbre que la pluie passe', shade: 'Il fait la sieste à l’ombre' }[
            e.z3.k
          ]
        })),
      ...reveries.raconter()
    ];
  }
}
var betesDesPays = new MenagerieDesPays();
