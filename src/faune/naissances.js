/* ================= v75 : naître, grandir, partir, revenir =================
   L'année commande. Au printemps on niche et on met bas ; l'été, les petits apprennent ; à l'automne on suit la chaleur, la pluie ou les autres ; au printemps on revient.
   Les plus vieux n'arrivent pas toujours. Ce qu'ils savaient, si. */
class Naissances {
  on = 0;
  m = null;
  st = {};
  stk = 1;
  c = 0;
  sem = [];
  st0 = 40;
  gu = 0;

  noter(k, p, t) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
    if (t && (contemplation.vc.dot(p) < 0.9 || positionDeVue.d > 22) && !contemplation.noteQ.length) contemplation.noteQ.push(t);
  }

  recommencer() {
    Object.assign(this, { on: 0, m: null, st: {}, stk: 1, c: 0, sem: [], st0: 40, gu: 0 });
    for (const m of vjAll) m.count = 0;
  }

  /* aller : vers l'herbe et l'eau, quand le désert s'éteint ; retour : au printemps, par les puits connus */
  route(G) {
    if (!this.on) return false;
    const M0 = G.M[0],
      w =
        ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.1)
          ? 'hiv'
          : ecosysteme.si === 0 && ecosysteme.f < 0.2
            ? G.ici
            : 'ete';
    if (w !== G.ici && !G.R && !(G.nr > this.c)) {
      let to = w === 'ete' ? G.c0 : G.hiv;
      if (!to) {
        let bs = -9;
        for (let i = 0; i < 260; i++) {
          const q = Sphere.autourDe(G.c0, 1.15, svLibre, 3);
          if (!q || Planete.estDesert(q) || Sphere.distance(q, G.c0) < 0.42) continue;
          let n = 0;
          for (let k = 0; k < 8; k++) if (Planete.convientAuxElephants(Sphere.decaler(q, 0.1, (k * TAU) / 8, _va))) n++;
          if (n < 7) continue;
          const s =
            n +
            (Planete.estMouille(q, 0.09) ? 3 : 0) -
            3 * Math.abs(Sphere.distance(q, G.c0) - 0.7) -
            (betes.herds.some(h => h.c.dot(q) > Math.cos(0.2)) ? 3 : 0);
          if (s > bs) {
            const R0 = vjChemin(M0.p, q);
            if (R0 && R0.length < 16) {
              bs = s;
              to = q;
            }
          }
        }
        G.hiv = to || null;
      }
      const P = to && vjChemin(M0.p, to);
      if (P && P.length) {
        G.R = P;
        G.vers = w;
        this.noter(
          w === 'hiv' ? 'elephpart' : 'elephretour',
          M0.p,
          w === 'hiv' ? '🧭 Les éléphants quittent le désert' : '🧭 Les éléphants reviennent au désert'
        );
        Sons.bruit('barrit', M0.p);
        M0.bar = 2;
      } else G.nr = this.c + 60;
    }
    if (!G.R) return false;
    while (G.R.length > 1 && Sphere.distance(M0.p, G.R[0]) < 0.05) G.R.shift();
    if (Sphere.distance(M0.p, G.R[0]) > 0.34) {
      G.R = vjChemin(M0.p, G.R[G.R.length - 1]);
      if (!G.R) {
        G.nr = this.c + 40;
        return false;
      }
    }
    const q = G.R[0];
    if ((G.R.length === 1 && Sphere.distance(M0.p, q) < 0.07) || (G.bl = G.lq === q ? (G.bl || 0) + 1 : 0) > 6) {
      const e = G.R[G.R.length - 1];
      if (Sphere.distance(M0.p, e) < 0.3) {
        G.ici = G.vers;
        G.c = G.ici === 'ete' ? G.cE : e.clone();
        this.noter('elephla', M0.p);
      } else G.nr = this.c + 30;
      G.R = null;
      G.bl = 0;
      return false;
    }
    G.lq = q;
    G.suite = 'broute';
    G.tg = q;
    G.st = 'marche';
    G.t = 40;
    return true;
  }

  /* la mémoire des puits : sèche ou non, la place reste connue ; elle passe à la suivante */
  puits(G, M0) {
    if (!this.on) return null;
    const p = G.mem
      .filter(
        p => p.dot(M0.p) > Math.cos(0.6) && Planete.convientAuxElephants(p) && !savaneEtLagune.W.some(w => w.p.dot(p) > Math.cos(0.05))
      )
      .sort((a, b) => b.dot(M0.p) - a.dot(M0.p))[0];
    if (!p) return null;
    const W = { p: p.clone(), h: Sphere.capAuHasard(p), k: 0.25, t: 200, n: 0, vu: {}, su: 1 };
    savaneEtLagune.W.push(W);
    if (savaneEtLagune.W.length > 3) savaneEtLagune.W.shift();
    return W;
  }

  vivreElephants(dt) {
    const G = savaneEtLagune.G;
    if (!G) return;
    const M = G.M,
      M0 = M[0],
      S = G.S;
    for (const W of savaneEtLagune.W)
      if (W.k >= 1 && !W.m) {
        W.m = 1;
        if (!G.mem.some(p => p.dot(W.p) > Math.cos(0.05))) {
          G.mem.push(W.p.clone());
          if (G.mem.length > 6) G.mem.shift();
        }
        if (W.su) this.noter(G.gen ? 'heritage' : 'memoire', W.p);
      }
    if (G.ici === 'hiv') G.soif = Math.min(G.soif, 0.5); /* là-bas, l'eau coule */
    for (const e of M) if (!e.petit && e.sc < (e.i ? 1.08 : 1.24)) e.sc = Math.min(1.24, e.sc + dt * 0.0009);
    if (S) {
      S.sc += dt * 0.00052;
      if (S.sc < 0.53) S.sc += dt * 0.0009;
      S.app = Math.min(1, (S.app || 0) + dt / 420);
      if (S.boit && !S.bo) {
        S.bo = 1;
        this.noter(S.app < 0.6 ? 'trompe' : 'trompe2', S.p);
      }
      if (!S.boit) S.bo = 0;
      if (S.sc > 0.8) {
        S.petit = false;
        S.tient = 0;
        S.jeu = 0;
        G.S = null;
        S.but = null;
        this.noter('grandi', S.p);
      }
    }
    if (G.nais) {
      if (G.st !== 'cercle') G.nais = 0;
      else if (G.t < 15 && G.nais === 1) {
        G.nais = 2;
        const e = new Elephant({
          i: M.length,
          p: G.cc.clone(),
          head: Sphere.capAuHasard(G.cc),
          kind: 'eleph',
          sc: 0.33,
          petit: true,
          st: 'broute',
          ph: rnd(0, 9),
          t: 3,
          T: [-0.2, 0.05, 0.05],
          O: 0.2,
          dg: 90,
          tv: G.cc.clone(),
          app: 0,
          ne: ecosysteme.year
        });
        M.push(e);
        G.S = e;
        this.noter('naissel', e.p, '🐘 Un éléphanteau est né');
        Sons.bruit('barrit', e.p);
        for (const x of M) if (!x.petit) x.bar = rnd(0.8, 2.2);
      }
      return;
    }
    if (
      !G.S &&
      M.length <= SVC.el &&
      ((ecosysteme.si === 0 && ecosysteme.f > 0.25) || ecosysteme.si === 1) &&
      G.st === 'broute' &&
      vjJour(M0.p) &&
      !G.R &&
      this.an !== ecosysteme.year
    ) {
      this.an = ecosysteme.year;
      G.st = 'cercle';
      G.t = 22;
      G.th = null;
      G.a0 = rnd(0, TAU);
      G.cc = (M[1] || M0).p.clone();
      G.nais = 1;
      G.cd = 60;
      return;
    }
    /* la plus vieille s'arrête, au début de l'hiver, quand la relève est là */
    if (G.fin > 0) {
      G.t = Math.max(G.t, 14);
      M0.moving = 0;
      M0.but = M0.p.clone();
      if ((G.fin -= dt) <= 0) {
        G.fin = 0;
        lancerGerbe(0, M0.p, ['#e0a03a', '#c8642a', '#9ac05a', '#ffd98a'], 18, 0.8, 1.5, 2.6, 0.055, -0.15);
        betes.carcass.push({ p: M0.p.clone(), t: 165, who: 'eleph', h: M0.head.clone(), z: 1.35 });
        M.shift();
        M.forEach((e, i) => {
          e.i = i;
          e.but = null;
        });
        G.gen++;
        for (const b of savaneEtLagune.E)
          if (!M.includes(b.ho)) {
            b.ho = pick(M.filter(e => !e.petit));
            if (b.st === 'dos') svSaute(b, 0.1);
          }
        this.noter('matriarche', M[0].p, '🐘 La matriarche s’est couchée. Une autre prend la tête');
        G.st = 'broute';
        G.t = 24;
      }
      return;
    }
    if (
      M.length > SVC.el &&
      ecosysteme.si === 3 &&
      ecosysteme.f > 0.1 &&
      !G.R &&
      G.st === 'broute' &&
      vjJour(M0.p) &&
      M.filter(e => !e.petit).length > 2
    )
      G.fin = 9;
    /* dans leurs crottes, des graines voyagent */
    if (['marche', 'broute'].includes(G.st) && (this.st0 -= dt) <= 0) {
      this.st0 = rnd(24, 45);
      const e = pick(M),
        q = Sphere.autourDe(e.p, 0.05, Planete.estLibrePourPousser, 8);
      if (q && this.sem.length < 10) this.sem.push({ p: q, t: 0 });
    }
    if (ecosysteme.si === 0 && ecosysteme.f > 0.1)
      for (const s of this.sem)
        if (Math.random() < dt * 0.04) {
          s.x = 1;
          if (arbres.length < Math.min(MAXT, vegetationVivante.foret + 26) && Planete.estLibrePourPousser(s.p)) {
            ajouterRessource(arbres, MAXT, s.p, 0.1);
            const t = arbres[arbres.length - 1];
            t.sap = true;
            t.age = 0;
            t.elef = 1;
            this.noter('semis', s.p);
          }
        }
    if (this.sem.some(s => s.x)) this.sem = this.sem.filter(s => !s.x);
  }

  tenu(F) {
    return this.on && (F.N || (F.P && F.P.length));
  }

  flamants(F, dt) {
    if (!this.on) return false;
    if (F.st === 'migre') {
      vjVol(F, dt);
      return true;
    }
    const si = ecosysteme.si,
      f = ecosysteme.f,
      w = si === 3 || (si === 2 && f > 0.5) ? 'hiv' : si === 0 && f < 0.03 ? F.ici : 'ete';
    if (w !== F.ici && !this.tenu(F) && F.st === 'filtre' && vjJour(F.c) && !(F.nr > this.c)) {
      if (w === 'hiv' && !F.hiv) F.hiv = vjLoin(F.ete);
      const to = w === 'hiv' ? F.hiv : F.ete;
      if (to && !Planete.estGelee(to)) {
        vjPart(F, to, w);
        return true;
      }
      F.nr = this.c + 40;
    }
    if (
      !F.N &&
      !F.P.length &&
      si === 0 &&
      f > 0.06 &&
      f < 0.95 &&
      F.ici === 'ete' &&
      F.an !== ecosysteme.year &&
      F.st === 'filtre' &&
      (F.da === ecosysteme.year || f > 0.3) &&
      vjJour(F.c)
    ) {
      F.an = ecosysteme.year;
      let c = null,
        bs = -9;
      for (let i = 0; i < 120; i++) {
        const q = Sphere.autourDe(
          F.c,
          0.12,
          q => convientALaLagune(q) && Planete.altitude(q) > -0.0125 && Planete.altitude(q) < -0.0005,
          4
        );
        if (!q) continue;
        let n = 0;
        for (let k = 0; k < 8; k++) {
          const h = Planete.altitude(Sphere.decaler(q, 0.04, (k * TAU) / 8, _va));
          if (h > -0.014 && h < 0.004) n++;
        }
        n -= Sphere.distance(q, F.c) * 8;
        if (n > bs) {
          bs = n;
          c = q;
        }
      }
      if (c) {
        const N = [],
          nd = VJC.nid;
        for (let i = 0; i < 90 && N.length < nd; i++) {
          const q = Sphere.autourDe(c, 0.1, q => convientALaLagune(q) && Planete.altitude(q) > -0.0135, 3);
          if (q && N.every(n => Sphere.distance(n.p, q) > 0.042))
            N.push({ p: q, h: Sphere.capAuHasard(q), k: 0.02, t: 0, a: null, b: null, tr: rnd(20, 34), po: null });
        }
        if (N.length > 1) {
          F.N = N;
          N.forEach((n, i) => {
            n.a = F.M[i * 2];
            n.b = F.M[i * 2 + 1];
            n.a.nid = n;
          });
          F.nc = c;
          this.noter('nidf', c);
        }
      }
    }
    if (F.N) vjNids(F, dt);
    if (F.P.length) vjPous(F, dt);
    if (F.st === 'parade') F.da = ecosysteme.year;
    else if (si === 0 && f > 0.02 && f < 0.3 && F.da !== ecosysteme.year && F.st === 'filtre' && !this.tenu(F)) F.t = Math.min(F.t, 1.5);
    /* au printemps on danse, puis on bâtit */ if (this.tenu(F) && F.st === 'filtre' && F.t <= 1) F.t = 30;
    vjTri(F);
    return false;
  }

  cap(w, dt) {
    if (!this.on || w.mere) return 1;
    const si = ecosysteme.si,
      f = ecosysteme.f,
      wa = si === 3 || (si === 2 && f > 0.35) ? 'chaud' : si === 1 || (si === 0 && f > 0.35) ? 'froid' : null;
    if (wa && w.ou !== wa && !(w.nr > this.c)) {
      if (w.id && contemplation.whales[0].mg) {
        w.mg = contemplation.whales[0].mg.map(p => p.clone());
        w.vers = wa;
        w.ou = wa;
      } else {
        const sg = contemplation.whales[0].p.y < 0 ? -1 : 1;
        const q = Sphere.chercherLieu(
            q =>
              Planete.altitude(q) < -0.045 &&
              (wa === 'chaud' ? Math.abs(q.y) < 0.32 : q.y * sg > 0.5 && q.y * sg < 0.7) &&
              !Planete.estGelee(q),
            1200
          ),
          P = q && Sphere.distance(q, w.p) > 0.25 && ocean.eviterLaCote(w, q, -0.036);
        if (P) {
          w.mg = [];
          for (let i = 2; i < P.length; i += 3) w.mg.push(Planete.directionDuPoint(P[i], new V3()));
          w.mg.push(q);
          w.vers = wa;
          if (!w.id)
            this.noter(
              wa === 'chaud' ? 'baleinesud' : 'baleinenord',
              w.p,
              wa === 'chaud' ? '🧭 Les baleines descendent vers les mers chaudes' : '🧭 Les baleines remontent vers les mers froides'
            );
          Sons.voix('whale', w.p, '', 1);
          w.ou = wa;
        } else {
          w.nr = this.c + 45;
          if (q && Sphere.distance(q, w.p) <= 0.25) w.ou = wa;
        }
      }
    }
    if (w.mg) {
      while (w.mg.length && Sphere.distance(w.p, w.mg[0]) < 0.07) w.mg.shift();
      if (!w.mg.length || (w.mt = (w.mt || 0) + dt) > 260) {
        w.mg = null;
        w.mt = 0;
        return 1;
      }
      _va.copy(w.mg[0]).addScaledVector(w.p, -w.p.dot(w.mg[0])).normalize();
      _vb.crossVectors(w.p, w.h);
      Animal.faireTourner(w, clamp(Math.atan2(_va.dot(_vb), _va.dot(w.h)), -1, 1) * Math.min(1, dt * 0.7));
      return 1.75;
    }
    return 1;
  }

  vivreMontagne(dt) {
    const si = ecosysteme.si,
      f = ecosysteme.f;
    let N = this.m;
    if (!N) {
      if (si !== 2 || f < 0.12 || f > 0.6 || this.mr > this.c) return;
      const a = Sphere.chercherLieu(q => Planete.convientAuxFleurs(q) && q.dot(directionDuSoleil) > 0.35 && Math.abs(q.y) < 0.75, 300),
        t = a && vjBois(a);
      if (!t) {
        this.mr = this.c + 25;
        return;
      }
      N = this.m = { st: 'va', a, tr: t, p: a.clone(), L: Sphere.distance(a, t.p), t: 0, B: [] };
      for (let i = 0; i < VJC.mon; i++)
        N.B.push({
          p: Sphere.autourDe(a, 0.09, Planete.convientAuxFleurs, 6) || a.clone(),
          h: Sphere.capAuHasard(a),
          y: 0,
          u: 0,
          dl: 26 * (i / VJC.mon) + rnd(0, 3),
          ph: rnd(0, 9),
          ox: rnd(-1, 1),
          oy: rnd(-1, 1),
          v: rnd(0.92, 1.08),
          k: 0,
          dx: rnd(0, TAU),
          dz: rnd(-0.5, 0.85)
        });
      this.noter('monpart', a, '🧭 Les monarques se rassemblent');
    }
    if (N.tr.dead || N.tr.amt < 1) {
      const t = Sphere.plusProche(arbres, N.tr.p, 0.3, t => !t.dead && t.amt >= 1.2);
      if (t) N.tr = t;
      else {
        this.m = null;
        return;
      }
    }
    N.t += dt;
    const re = N.st === 'retour',
      A = re ? N.tr.p : N.a,
      Z = re ? N.a : N.tr.p;
    _va.crossVectors(A, Z).normalize();
    let arr = 0,
      mu = 0,
      nb = 0;
    const cime = alliances.cimeDe(N.tr),
      sol = Planete.rayonDuSol(N.tr.p),
      jour = N.p.dot(directionDuSoleil) > -0.02,
      chaud = N.tr.p.dot(directionDuSoleil) > 0.45;
    for (const b of N.B) {
      if (N.st === 'grappe') {
        /* en grappe, ailes closes ; un rayon de soleil, et l'arbre s'ouvre */ b.k = Math.max(0, b.k - dt * 0.25);
        if (chaud && Math.random() < dt * 0.004) b.k = 1;
        const rr = (0.036 * (cime - sol) + 0.003) * Math.sqrt(1 - b.dz * b.dz) * (1 + 0.7 * b.k),
          a = b.dx + b.k * 2.5 * Math.sin(N.t * 0.9 + b.ph);
        Sphere.decaler(N.tr.p, rr + 0.001, a, b.p);
        b.y = lerp(sol, cime, 0.62 + 0.34 * b.dz) + 0.3 * b.k;
        Animal.orienter(b, Sphere.decaler(N.tr.p, rr + 0.05, a, _vb), 1);
        continue;
      }
      if (N.t < b.dl) continue;
      if (jour) b.u = Math.min(1, b.u + (dt * 0.019 * b.v) / N.L);
      const u = b.u,
        fl = Math.min(1, u * 9, (1 - u) * 9 + 0.02);
      _vb.copy(A).applyAxisAngle(_va, u * N.L);
      _vc.crossVectors(_vb, _va).normalize();
      const tt = N.t * 0.7 + b.ph;
      _vb
        .addScaledVector(_va, (b.ox * 0.055 + 0.012 * Math.sin(tt * 1.7)) * (0.25 + fl))
        .addScaledVector(_vc, b.oy * 0.03 + 0.01 * Math.sin(tt))
        .normalize();
      _vd.copy(_vb).sub(b.p);
      _vd.addScaledVector(b.p, -b.p.dot(_vd));
      const d = _vd.length();
      if (d > 1e-6) {
        b.h
          .lerp(_vd.multiplyScalar(1 / d), Math.min(1, dt * 2.5))
          .addScaledVector(b.p, -b.p.dot(b.h))
          .normalize();
        b.p.lerp(_vb, Math.min(1, dt * 1.6)).normalize();
      }
      const ye = jour
        ? Planete.rayonDuSol(b.p) + 0.12 + (0.5 + 0.22 * Math.sin(tt * 1.3) + 0.3 * b.oy) * fl
        : Planete.rayonDuSol(b.p) + 0.05;
      b.y += (ye - b.y) * Math.min(1, dt * 1.4);
      if (!b.y || b.y < R - 0.1) b.y = ye;
      if (u >= 1) arr++;
      if (u > 0 && u < 1) {
        mu += u;
        nb++;
      }
    }
    if (N.st === 'grappe') {
      N.p.copy(N.tr.p);
      if (chaud && !N.vu) {
        N.vu = 1;
        this.noter('mongrappe', N.p);
      }
      if ((si === 0 && f > 0.3 && chaud) || si === 1) {
        N.st = 'retour';
        N.t = 0;
        for (const b of N.B) {
          b.u = 0;
          b.k = 0;
        }
        this.noter('monretour', N.p, '🧭 Les monarques reprennent la route');
      }
      return;
    }
    if (nb) N.p.copy(A).applyAxisAngle(_va, (mu / nb) * N.L);
    if (nb > N.B.length * 0.5 && !N.mi) {
      N.mi = 1;
      this.noter('monvol', N.p);
    }
    if (arr >= N.B.length * 0.97 || N.t > 420) {
      if (re) {
        this.m = null;
        this.noter('monfin', N.a);
      } else {
        N.st = 'grappe';
        N.t = 0;
        N.vu = 0;
        N.mi = 0;
      }
    }
  }

  pousser() {
    return this.on ? [2.4, 3.2, 6, 11][ecosysteme.si] : 3;
  }

  fous() {
    const B = savaneEtLagune.B;
    if (!B || B.st !== 'croise' || B.ex > this.c || Horloge.faitNuit(B.p)) return;
    const pl = S => S.F.length / bancsDePoissons.n,
      L = vieDesBancs.S.filter(S => Sphere.distance(S.p, B.p) < 1.1);
    if (!L.length || L.some(S => pl(S) > 0.78)) return;
    const S = vieDesBancs.S.slice().sort((a, b) => pl(b) - pl(a))[0];
    if (!S || pl(S) < 0.85) return;
    B.ex = this.c + 150;
    B.tg = S.p.clone();
    B.t = 80;
    B.cd = 45;
    this.noter('mermaigre', B.p);
  }

  guetter(dt) {
    const D = savaneEtLagune.D,
      C = vieDesSuricates.C,
      Q = savaneEtLagune.Q;
    if (!D || !C || (this.gu -= dt) > 0) return;
    this.gu = 0.6;
    if (D.st !== 'perche' || D.vise || Horloge.faitNuit(D.p) || C.al > 0 || this.gc > this.c || !C.S.some(zsOut)) return;
    if (Q && Q.st === 'glisse' && Q.p.dot(C.f) > Math.cos(0.15)) {
      this.gc = this.c + 80;
      svCri(D, Q.p);
      D.cf = Math.min(1, D.cf + 0.3);
      savaneEtLagune.st.vrai++;
      contemplation.evenement('drongovrai', D.p);
      Carnet.remarquer('drongovrai', D.p);
      return;
    }
    const E = betes.eagle,
      th =
        Sphere.plusProcheParmi([...betes.foxes.filter(f => f.st !== 'sleep'), ...svPred()], C.f, 0.24) ||
        (E && ['soar', 'dive', 'climb'].includes(E.st) && E.p.dot(C.f) > Math.cos(0.3) ? E : null);
    if (th) {
      this.gc = this.c + 110;
      vieDesSuricates.alarme(C, { p: th.p, k: th === E ? 'e' : 'f' });
      C.calm = 24;
    }
  }

  /* ceux qui volent en V savent où est le sud */
  vitesse(f, dt) {
    if (!this.on || !f.formerLeV() || ecosysteme.si & 1) return;
    const s = ecosysteme.si === 2 ? -1 : 1;
    if (f.p.y * s > 0.62) return;
    _va
      .set(0, s, 0)
      .addScaledVector(f.p, -f.p.y * s)
      .normalize();
    f.h
      .lerp(_va, Math.min(1, dt * 0.12))
      .addScaledVector(f.p, -f.p.dot(f.h))
      .normalize();
  }

  toucher(p) {
    const F = savaneEtLagune.F;
    if (!this.on || !F || !F.P) return;
    for (const q of F.P)
      if (!q.n && q.p.dot(p) > Math.cos(0.05)) {
        q.peur = 1.6;
        q.pf = p.clone();
      }
  }

  estEnRoute() {
    const L = [],
      F = savaneEtLagune.F,
      G = savaneEtLagune.G,
      N = this.m,
      w = contemplation.whales.find(w => w.mg);
    if (!this.on) return L;
    if (F && F.st === 'migre') L.push({ k: 'flamant', p: F.M[0].p, o: F.M[0], t: 'Les flamants migrent', d: 15.5 });
    if (N && N.st !== 'grappe') L.push({ k: 'monarque', p: N.p, o: N, t: 'Les monarques en voyage', d: 14.2 });
    if (G && G.R) L.push({ k: 'eleph', p: G.M[0].p, o: G.M[0], t: 'La longue marche', d: 14.4 });
    if (w) L.push({ k: 'whale', p: w.p, o: w, t: 'La baleine en voyage', d: 16 });
    return L;
  }

  suivre() {
    const L = this.estEnRoute();
    if (L.length) {
      this.ch = ((this.ch ?? -1) + 1) % L.length;
      const e = L[this.ch];
      Regard.suivre(e);
      confortDeVue.zd = e.d;
      return;
    }
    contemplation.noteQ.unshift(
      [
        'Au printemps, on niche. Les départs viendront à l’automne',
        'C’est l’été, tout le monde est là. Les départs viendront à l’automne',
        'Pas encore de départ. Bientôt',
        'Chacun a gagné ses quartiers d’hiver. Le retour, au printemps'
      ][ecosysteme.si]
    );
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const F = savaneEtLagune.F,
      N = this.m,
      G = savaneEtLagune.G;
    for (const e of this.estEnRoute()) L.push({ k: e.k, p: e.p, d: e.d, w: 15 });
    if (F && F.N && F.nc) L.push({ k: 'flamant', p: F.nc, d: 13.2, w: 12 });
    if (F && F.P && F.P.some(p => !p.n) && F.cr) L.push({ k: 'flamant', p: F.cr, d: 13, w: 11 });
    if (N && N.st === 'grappe' && vjJour(N.p)) L.push({ k: 'monarque', p: N.p, d: 13.2, w: 9 });
    if (G && (G.nais || G.fin > 0)) L.push({ k: 'eleph', p: G.M[0].p, d: 13.8, w: 30 });
    const v = contemplation.whales.find(w => w.mere);
    if (v && v.st === 'surface') L.push({ k: 'whale', p: v.p, d: 15, w: 12 });
    if (ocean.K && ocean.K.st === 'ecole') L.push({ k: 'orque', p: ocean.K.p, d: 14.2, w: 11 });
  }

  noterForet(F, m) {
    return !this.on
      ? ''
      : F.st === 'migre'
        ? 'En V, chacun dans l’air du précédent'
        : m.nid
          ? m.att
            ? 'Il attend son tour de couver'
            : m.nid.k < 1
              ? 'Il bâtit un nid de boue, becquée par becquée'
              : m.nid.po
                ? 'Son petit boit un lait rouge, versé du bec'
                : 'Il couve. L’autre prendra la relève'
          : '';
  }

  noterEvenement(G, e) {
    return !this.on
      ? ''
      : G.fin > 0 && !e.i
        ? 'La plus vieille s’arrête. Les autres attendent'
        : G.nais && e.petit
          ? 'Un éléphanteau vient de naître'
          : e.petit && e.boit
            ? e.app < 0.6
              ? 'Le petit ne sait pas encore se servir de sa trompe'
              : 'Ça y est : le petit boit avec sa trompe'
            : G.R && !e.i
              ? G.vers === 'hiv'
                ? 'La matriarche mène les siens vers l’herbe et l’eau'
                : 'La matriarche rentre par les puits qu’elle connaît'
              : '';
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const F = savaneEtLagune.F,
      N = this.m;
    if (F && F.P)
      for (const p of F.P)
        L.push({
          k: 'flamant',
          p: p.p,
          o: p,
          t: p.n
            ? 'Un petit flamant, gris et duveteux'
            : Horloge.faitNuit(p.p)
              ? 'La crèche dort, les petits serrés'
              : 'La crèche : des petits gris, deux grands qui gardent'
        });
    if (F && F.N)
      for (const n of F.N)
        if (n.k > 0.3 && !n.a?.cv)
          L.push({
            k: '',
            p: n.p,
            t: n.fini
              ? 'Un nid de boue, vide. La pluie le rendra à la lagune'
              : n.oeuf
                ? 'Un seul œuf, sur une tour de boue'
                : 'Une tour de boue pour garder l’œuf au sec'
          });
    if (N) {
      L.push({
        k: 'monarque',
        p: N.p,
        o: N,
        t:
          N.st === 'grappe'
            ? 'Un arbre couvert de monarques. Ils attendent le printemps'
            : N.st === 'retour'
              ? 'Les monarques remontent. Leurs petits finiront la route'
              : 'Les monarques voyagent, un pays après l’autre'
      });
      if (N.st !== 'grappe') {
        let b = null,
          bd = 0.97;
        for (const x of N.B) {
          const d = x.p.dot(contemplation.vc);
          if (d > bd) {
            bd = d;
            b = x;
          }
        }
        if (b) L.push({ k: 'monarque', p: b.p, o: b, t: 'Un monarque. Il n’a jamais fait ce voyage' });
      }
    }
    for (const t of arbres)
      if (t.elef && t.sap && t.p.dot(contemplation.vc) > 0.97) L.push({ k: '', p: t.p, t: 'Un arbre semé par un éléphant' });
  }

  contexte(C, vc) {
    if (!this.on) return;
    C.monarque = !!this.m && (this.m.p.dot(vc) > Math.cos(0.24) || this.m.B.some((b, i) => i % 6 === 0 && b.p.dot(vc) > Math.cos(0.15)));
  }
}
var naissances = new Naissances();
