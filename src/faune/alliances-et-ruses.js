/* ================= v69 : alliances et ruses =================
   Des liens qui ne sont ni la chasse ni la fuite : prévenir, garder, partager, tromper.
   - Le geai crie, tous comprennent : les bêtes écoutent l'alarme des autres espèces (Magrath, 2015) ; la marmotte siffle, le bouquetin lève la tête ;
   - les crabes violonistes saluent en cadence : oscillateurs couplés, comme les lucioles (Backwell, 1998) ;
   - la fourmi garde le puceron contre la coccinelle, en échange du miellat ;
   - le coucou confie son œuf au merle ; le blaireau creuse, le renard s'installe ;
   - les petites tortues courent vers l'horizon le plus clair. */

class AlliancesEtRuses {
  geai = SUR_TELEPHONE ? 3 : 4;
  marm = SUR_TELEPHONE ? 5 : 7;
  crabe = SUR_TELEPHONE ? 8 : 14;
  cocc = SUR_TELEPHONE ? 4 : 6;
  petits = SUR_TELEPHONE ? 10 : 16;
  glands = 8;

  vivreGeai(dt) {
    const L = alliances.L,
      D = alliances.D,
      th0 = 0.24;
    for (const j of alliances.J) {
      j.cd = Math.max(0, (j.cd || 0) - dt);
      j.cr = Math.max(0, (j.cr || 0) - dt);
      if (j.battreEnVol(dt)) continue;
      j.t -= dt;
      const nt = Horloge.faitNuit(j.p);
      if (!nt && !(j.cd > 0)) {
        const th = D.find(e => e.p.dot(j.p) > Math.cos(th0));
        if (th && Math.random() < dt * (th === L ? 0.16 : 0.3)) {
          j.donnerLAlerte(th);
          if (j.st === 'sol') j.t = 0;
        }
      }
      if (j.st === 'arbre') {
        const t = j.tr;
        if (!t || t.dead || t.amt < 1) {
          j.tr = alliances.arbrePourSePercher(j, j.p, 0.4);
          if (j.tr) alliances.sEnvolerVers(j, j.tr.p, alliances.cimeDe(j.tr), 'arbre');
          continue;
        }
        j.y = alliances.cimeDe(t);
        if (nt || j.t > 0) continue;
        const au = ecosysteme.si === 2,
          hi = ecosysteme.si === 3;
        if (((au && alliances.G.length < this.glands) || (hi && alliances.G.length && Math.random() < 0.5)) && Math.random() < 0.75) {
          const g = !au && Sphere.plusProche(alliances.G, j.p, 0.6, () => true),
            q = g
              ? g.p
              : Sphere.autourDe(
                  j.p,
                  0.22,
                  q => Planete.estLibrePourPousser(q) && !vgBusy(q) && !betes.toutesLesBetes().some(e => e.p.dot(q) > Math.cos(0.04)),
                  20
                );
          if (q) {
            j.gl = g || null;
            j.port = au ? 1 : 0;
            alliances.sEnvolerVers(j, q, Planete.rayonDuSol(q), 'sol');
            j.pose = 1;
            continue;
          }
        }
        const suit = L && L.st !== 'dort' && Sphere.distance(L.p, j.p) < 0.8 && Math.random() < 0.4,
          n = alliances.arbrePourSePercher(j, suit ? L.p : j.p.dot(contemplation.vc) > 0.8 ? j.p : contemplation.vc, suit ? 0.2 : 0.4);
        if (n) {
          j.tr = n;
          alliances.sEnvolerVers(j, n.p, alliances.cimeDe(n), 'arbre');
        } else j.t = 8;
      } else {
        if (j.pose) {
          j.pose = 0;
          j.t = 5;
        }
        j.y = Planete.rayonDuSol(j.p);
        const th = Sphere.plusProcheParmi([...betes.foxes, ...betes.wolves, ...(L ? [L] : [])], j.p, 0.06);
        if (j.t <= 0 || th) {
          if (!th) {
            if (j.port) {
              alliances.G.push({ p: j.p.clone(), t: 0, an: ecosysteme.year });
              contemplation.evenement('gland', j.p);
              Carnet.remarquer('gland', j.p);
            } else if (j.gl) alliances.G = alliances.G.filter(g => g !== j.gl);
          }
          j.port = 0;
          j.gl = null;
          const n = alliances.arbrePourSePercher(j, j.p, 0.3);
          if (n) {
            j.tr = n;
            alliances.sEnvolerVers(j, n.p, alliances.cimeDe(n), 'arbre');
          }
        }
      }
    }
    if (ecosysteme.si === 0 && ecosysteme.f > 0.2)
      for (const g of alliances.G)
        if (Math.random() < dt * 0.03) {
          g.x = 1;
          if (
            Math.random() < 0.45 &&
            arbres.length < Math.min(MAXT, vegetationVivante.foret + 24) &&
            Planete.estLibrePourPousser(g.p) &&
            !vgBusy(g.p)
          ) {
            ajouterRessource(arbres, MAXT, g.p, 0.1);
            const t = arbres[arbres.length - 1];
            t.sap = true;
            t.age = 0;
            t.geai = 1;
            alliances.st.chene++;
            contemplation.evenement('chene', g.p);
            Carnet.remarquer('chene', g.p);
          }
        }
    if (alliances.G.some(g => g.x)) alliances.G = alliances.G.filter(g => !g.x);
  }

  /* --- les marmottes --- */
  commencerMarmottes() {
    let c = null;
    for (const m of relief.L.filter(m => m.top).sort((a, b) => b.h - a.h)) {
      let bs = 9;
      for (let i = 0; i < 500; i++) {
        const q = Sphere.decaler(m.top, rnd(0.07, 0.3), rnd(0, TAU), new V3()),
          h = Planete.altitude(q);
        if (
          h < 0.075 ||
          h > 0.27 ||
          Planete.pente(q) > 0.95 ||
          Planete.estMouille(q, 0.02) ||
          relief.S.some(t => t.p.dot(q) > Math.cos(0.014))
        )
          continue;
        let k = 0;
        for (let j = 0; j < 8; j++) if (!alliances.estEnMontagne(Sphere.decaler(q, 0.035, (j * TAU) / 8, _ia))) k++;
        for (const L of [relief.S, arbres])
          for (const t of L) if (!t.dead && t.p.dot(q) > Math.cos(0.06)) k += t.p.dot(q) > Math.cos(0.035) ? 2 : 0.7;
        const s = Planete.pente(q) + k * 0.4 + Math.random() * 0.2;
        if (s < bs) {
          bs = s;
          c = q;
        }
      }
      if (c) break;
    }
    if (!c) return;
    const M = (alliances.M = { c, T: [], S: [], al: 0, cd: 0, gt: 0 });
    const lib = q =>
      alliances.estEnMontagne(q) && !relief.S.some(t => t.p.dot(q) > Math.cos(0.013)) && !relief.B.some(t => t.p.dot(q) > Math.cos(0.018));
    for (let i = 0; i < 4; i++) {
      const q = Sphere.placeLibre(
        c,
        i ? 0.06 : 0.004,
        lib,
        M.T.map(t => t.p),
        0.035,
        60
      );
      if (q) M.T.push({ p: q, h: Sphere.capAuHasard(q) });
    }
    if (!M.T.length) {
      alliances.M = null;
      return;
    }
    for (let i = 0; i < this.marm; i++) {
      const t = M.T[i % M.T.length];
      M.S.push(
        new Marmotte({
          p: t.p.clone(),
          head: Sphere.capAuHasard(t.p),
          st: 'in',
          t: rnd(1, 12),
          tr: t,
          sc: i > this.marm - 3 ? 0.62 : rnd(0.92, 1.08),
          id: i,
          ph: rnd(0, 9),
          up: 0
        })
      );
    }
    M.ok = lib;
  }

  vivreTortues(dt) {
    const fen = (ecosysteme.si === 0 && ecosysteme.f > 0.5) || ecosysteme.si === 1 || (ecosysteme.si === 2 && ecosysteme.f < 0.25);
    for (const t of alliances.T) {
      const b = t.b;
      t.t -= dt;
      const go = (p, sp) => {
          Animal.orienter(t, p, Math.min(1, dt * 1.6));
          Animal.faireAvancer(t, sp, dt);
          return Sphere.distance(t.p, p) < 0.006;
        },
        nage = Planete.altitude(t.p) < -0.004;
      if (t.st === 'mer' && recif.on && t.visiterLeRecif(dt)) continue;
      if (t.st === 'mer') {
        if (!t.tg || t.t <= 0) {
          t.t = rnd(8, 18);
          t.tg = Sphere.autourDe(b.mer, 0.16, q => Planete.altitude(q) < -0.022, 14) || b.mer.clone();
        }
        if (go(t.tg, 0.011) || Planete.altitude(_ia.copy(t.p).addScaledVector(t.h, 0.03).normalize()) > -0.012) {
          t.tg = null;
          if (Planete.altitude(t.p) > -0.012) Animal.orienter(t, b.mer, 1);
        }
        t.br = 0.5 + 0.5 * Math.sin(T * 0.35 + t.ph);
        if (fen && Horloge.faitNuit(b.p) && b.an !== ecosysteme.year && !(b.t2 && b.t2 !== t) && !Planete.estGelee(b.mer)) {
          b.t2 = t;
          t.st = 'monte';
          t.t = 90;
          t.but = Sphere.autourDe(b.p, 0.018, q => Planete.altitude(q) > 0.005 && okSable(q), 20) || b.p.clone();
        }
      } else if (t.st === 'monte') {
        if (go(t.but, nage ? 0.014 : 0.0048) || t.t <= 0) {
          t.st = 'pond';
          t.t = 13;
          t.h.negate();
        }
      } else if (t.st === 'pond') {
        if (Math.random() < dt * 3)
          lancerGerbe(0, _ia.copy(t.p).addScaledVector(t.h, -0.012).normalize(), ['#e8d29a', '#d8bd80'], 2, 0.4, 1, 0.7, 0.035, 3);
        if (t.t <= 0) {
          b.an = ecosysteme.year;
          b.t2 = null;
          alliances.O.push({ p: t.p.clone(), h: t.h.clone(), b, t: 0, n: this.petits, l: rnd(55, 80) });
          alliances.st.ponte++;
          contemplation.evenement('ponte', t.p);
          Carnet.remarquer('ponte', t.p);
          t.st = 'retour';
          t.t = 90;
        }
      } else {
        if (go(b.mer, nage ? 0.014 : 0.0055) || t.t <= 0 || Planete.altitude(t.p) < -0.022) {
          t.st = 'mer';
          t.tg = null;
        }
      }
    }
    for (const o of alliances.O) {
      o.t += dt;
      if (o.t > o.l && (o.p.dot(directionDuSoleil) < 0.35 || o.t > o.l + 60)) {
        if ((o.k = (o.k || 0) - dt) <= 0 && o.n > 0) {
          o.k = rnd(0.25, 0.9);
          o.n--;
          const p = Sphere.decaler(o.p, rnd(0, 0.004), rnd(0, TAU), new V3());
          alliances.H.push(
            new BebeTortue({ p, h: Sphere.capAuHasard(p), t: 0, ph: rnd(0, 9), v: rnd(0.0042, 0.0062), b: o.b, st: 'court' })
          );
          if (o.n === this.petits - 4) {
            contemplation.evenement('course', o.p);
            Carnet.remarquer('course', o.p);
          }
        }
        if (o.n <= 0) o.x = 1;
      }
    }
    if (alliances.O.some(o => o.x)) alliances.O = alliances.O.filter(o => !o.x);
    for (const x of alliances.H) {
      x.t += dt;
      if (x.st === 'court') {
        if (x.t > 1) Animal.orienter(x, x.b.mer, Math.min(1, dt * 1.4));
        Animal.faireTourner(x, Math.sin(x.t * 2.1 + x.ph) * dt * 0.8);
        Animal.faireAvancer(x, x.v * (Math.sin(x.t * 1.3 + x.ph) > -0.75 ? 1 : 0.1), dt);
        if (Planete.altitude(x.p) < -0.005) {
          x.st = 'nage';
          x.t = 0;
          alliances.st.mer++;
          if (Math.random() < 0.4) lancerParticule(2, x.p.clone().multiplyScalar(R + 0.01), x.p, 0, 0, 0.7, 0.06, '#fff');
        } else if (x.t > 90) x.x = 1;
      } else if (x.st === 'nage') {
        Animal.orienter(x, x.b.mer, Math.min(1, dt));
        Animal.faireAvancer(x, 0.009, dt);
        if (x.t > 12) x.x = 1;
      } else if (x.st === 'pris') {
        const c = x.by;
        if (!c || c.st !== 'butin') x.x = 1;
        else x.p.copy(c.p);
      }
    }
    if (alliances.H.some(x => x.st === 'court')) {
      const x = pick(alliances.H.filter(x => x.st === 'court'));
      if (!Horloge.faitNuit(x.p))
        for (const f of contemplation.flocks)
          if (f.k.n === 'mouettes' && f.st === 'fly' && Sphere.distance(f.p, x.p) < 1.1) {
            Animal.orienter(f, x.p, Math.min(1, dt * 2));
            f.dcd = 3;
            if (Sphere.distance(f.p, x.p) < 0.12 && Math.random() < dt * 0.16) {
              const b = f.birds.find(b => b.dk === undefined && !(b.fish > 0));
              if (b) {
                b.dk = 0;
                b.dp = x.p.clone();
                x.mo = 0.75;
              }
            }
          }
    }
    for (const x of alliances.H)
      if (x.mo > 0 && (x.mo -= dt) <= 0) {
        x.x = 1;
        alliances.st.pris++;
      }
    if (alliances.H.some(x => x.x)) alliances.H = alliances.H.filter(x => !x.x);
  }

  oiseaux(c, v, t, extra) {
    return Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 9, 7), c, Forme.placeSimple(0, 0.05, 0, 0.85, 0.88, 1.35)],
        [Forme.sphere(0.028, 8, 6), v, Forme.placeSimple(0, 0.043, 0.012, 0.82, 0.8, 1.25)],
        [Forme.sphere(0.025, 8, 6), c, Forme.placeSimple(0, 0.088, 0.036)],
        [Forme.boite(0.026, 0.007, t), extra ? '#1f2128' : '#4a5260', Forme.placeSimple(0, 0.052, -0.045 - t / 2)],
        [Forme.cone(0.007, 0.03, 5), '#2b2b30', Forme.placeSimple(0, 0.085, 0.071, 1, 1, 1, Math.PI / 2)],
        [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(0.017, 0.093, 0.048)],
        [Forme.sphere(0.0058, 5, 4), '#111111', Forme.placeSimple(-0.017, 0.093, 0.048)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(0.011, 0.014, 0.004)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(-0.011, 0.014, 0.004)],
        ...(extra || [])
      ]),
      extra ? this.geai : 1,
      0.006
    );
  }

  ondeGravite(s) {
    return Forme.enNombre(
      Forme.assembler([
        [Forme.boite(0.045, 0.006, 0.044), '#cf9a86', Forme.placeSimple(s * 0.022, 0, 0)],
        [Forme.boite(0.02, 0.0075, 0.018), '#3f8fe0', Forme.placeSimple(s * 0.045, 0.0005, 0.016)],
        [Forme.boite(0.036, 0.006, 0.036), '#1f2128', Forme.placeSimple(s * 0.06, 0, -0.004)],
        [Forme.boite(0.014, 0.007, 0.014), '#ffffff', Forme.placeSimple(s * 0.045, 0.0005, -0.012)]
      ]),
      this.geai
    );
  }
}
const alliancesEtRuses = new AlliancesEtRuses();
