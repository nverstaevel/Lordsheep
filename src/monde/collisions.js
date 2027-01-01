/* collisions : les bêtes au sol se repoussent entre elles et contournent troncs, rochers et cactus.
   Le prédateur et sa proie ne se repoussent pas (sinon plus de chasse) ; l'ours qui se gratte, l'écureuil, le lézard sous sa pierre ont leurs exceptions */
class Collisions {
  static LONG = [-1, 0, 1];
  static ROND = [0];
  static VIFS = new Set(['flee', 'fuite', 'chase', 'chasse', 'hunt', 'course', 'bond', 'jeu', 'joue', 'duel']);
  static COUCHES = new Set(['rest', 'sleep', 'dort', 'couche', 'couve', 'repos', 'sieste']);
  static ANGLES = [0, 0.35, 0.7, 1.05, 1.4, 1.75];
  /* contre un tronc ou un buisson, seul compte le corps ; entre bêtes, on garde un peu plus de large */
  static CORPS = 0.62;
  /* on cherche d'abord un vrai passage ; faute de mieux, on se faufile */
  static MARGES = [1, 0.62];
  static BIAIS = [0, 0.9, -0.9, 1.4, -1.4];
  O = [];
  genants = [];
  nombres = new Float64Array(0);
  oT = 0;
  tour = 0;
  presents = [];
  fiches = [];

  obstacles() {
    const vc = contemplation.vc,
      cv = Regard.cone(0.9),
      O = [];
    for (const t of arbres) {
      if (t.dead || !(t.amt >= 1 || t.sap) || t.p.dot(vc) < cv) continue;
      O.push({ p: t.p, r: (0.07 * Dessin.hauteurDuTronc(t) + 0.006) / R, k: 't', o: t });
    }
    for (const t of rochers) {
      if (t.dead || t.p.dot(vc) < cv) continue;
      const k = t.amt < 1 ? 0.55 * 1.3 : 0.42 + Math.min(t.amt, 3) * 0.3;
      O.push({ p: t.p, r: (0.15 * 1.6 * t.s * k) / R, k: 'r', o: t });
    }
    for (const c of CACTI) if (c.p.dot(vc) > cv) O.push({ p: c.p, r: c.r, k: 'c', o: c });
    for (const c of relief.S) if (c.p.dot(vc) > cv) O.push({ p: c.p, r: 0.009 * c.s, k: 'c', o: c });
    if (vieDesSuricates.C && vieDesSuricates.C.p.dot(vc) > cv) {
      O.push({ p: vieDesSuricates.C.perch, r: 0.014, k: 'n', o: vieDesSuricates.C });
      for (const h of vieDesSuricates.C.holes) O.push({ p: h.p, r: 0.013, k: 'n', o: h });
    }
    if (cercleDeVie.on) {
      for (const b of cercleDeVie.R) if (b.p.dot(vc) > cv) O.push({ p: b.p, r: 0.021 * b.k, k: 'c', o: b });
      for (const l of cercleDeVie.L) if (l.on && l.p.dot(vc) > cv) for (const a of l.q) O.push({ p: a, r: 0.009, k: 'c', o: l });
      for (const c of betes.carcass)
        if (c.who && c.p.dot(vc) > cv)
          O.push({ p: c.p, r: cercleDeVie.V.some(v => v.cc === c && (v.st === 'sol' || v.st === 'desc')) ? 0.078 : 0.024, k: 'c', o: c });
    }
    if (savaneEtLagune.on) for (const W of savaneEtLagune.W) if (W.p.dot(vc) > cv) O.push({ p: W.p, r: 0.021 * W.k, k: 'n', o: W });
    if (alliances.on) {
      if (alliances.B && alliances.B.home.dot(vc) > cv) O.push({ p: alliances.B.home, r: 0.012, k: 'n', o: alliances.B });
    }
    if (savane.on) {
      for (const A of savane.A) if (A.p.dot(vc) > cv) O.push({ p: A.p, r: 0.0065, k: 'c', o: A });
      if (savane.F) O.push({ p: savane.F.nid, r: 0.024, k: 'n', o: savane.F });
    }
    for (const g of REGISTRE) if (g.obs) g.obs(O, vc, cv);
    if (jungle.on && jungle.c.dot(vc) > cv - 0.2) {
      for (const E of jungle.E) O.push({ p: E.p, r: 0.0092 * E.s, k: 'c', o: E });
      for (const f of jungle.H) O.push({ p: f.p, r: 0.0045, k: 'c', o: f });
      if (jungle.A) O.push({ p: Sphere.decalerVers(jungle.A.p, jungle.A.h, -0.016), r: 0.034, k: 'c', o: jungle.A });
      if (jungle.N) O.push({ p: jungle.N.p, r: 0.011, k: 'c', o: jungle.N });
      if (jungle.en) O.push({ p: jungle.en.p, r: 0.0055, k: 'c', o: jungle.en });
      if (jungle.br) O.push({ p: jungle.br.p, r: 0.004, k: 'c', o: jungle.br });
      O.push({ p: jungle.B, r: JGE - 0.004, k: 'n', o: jungle });
    }
    if (bushAustralien.on && bushAustralien.c.dot(vc) > cv - 0.2) {
      for (const E of bushAustralien.E) O.push({ p: E.p, r: 0.006 * E.s, k: 'c', o: E });
      for (const T of bushAustralien.T) O.push({ p: T.p, r: 0.0075 * T.s, k: 'c', o: T });
      for (const N of bushAustralien.N) O.push({ p: N.p, r: 0.012 * N.s, k: 'c', o: N });
      if (bushAustralien.R) O.push({ p: bushAustralien.R.p, r: 0.05 * bushAustralien.R.s, k: 'c', o: bushAustralien.R });
      if (bushAustralien.J) O.push({ p: bushAustralien.J.nid, r: 0.019, k: 'c', o: bushAustralien.J });
      O.push({ p: bushAustralien.B, r: OZE - 0.004, k: 'n', o: bushAustralien });
    }
    for (const n of vieDesFourmis.nests) if (n.p.dot(vc) > cv) O.push({ p: n.p, r: 0.012, k: 'n', o: n });
    this.O = O;
    this.v = (this.v || 0) + 1;
  }

  /* couchée pour de bon : la pose dessinée fait foi, l'état la devance d'un instant */
  static estCouche(x) {
    return !x.moving && ((x.rg && x.rg.f > 0.5) || Collisions.COUCHES.has(x.st));
  }

  /* à taille égale, qui cède la place ? Celle qui marche, bien avant celle qui est arrêtée, et jamais celle qui dort : elle glisserait dans l'herbe */
  static assise(x) {
    return x.moving ? 1 : Collisions.estCouche(x) ? 400 : 6;
  }

  /* reculer tout droit, ou de biais si la place manque derrière */
  reculer(p, sens, pas, ok) {
    for (const a of Collisions.BIAIS) {
      _zb
        .crossVectors(p, sens)
        .multiplyScalar(Math.sin(a) * pas)
        .addScaledVector(sens, Math.cos(a) * pas)
        .add(p)
        .normalize();
      if (!ok(_zb)) continue;
      p.copy(_zb);
      return true;
    }
    return false;
  }

  /* v462 : on ne pousse plus l'autre de front, on le contourne, chacun par sa droite s'ils se font face */
  contourner(x, sens, pas, ok) {
    const h = x.head || x.h;
    if (!x.moving || !h) return;
    const face = h.dot(sens);
    if (face < 0.3) return;
    _zb.crossVectors(x.p, h);
    const cote = _zb.dot(sens);
    _zb
      .multiplyScalar((cote > 0.25 ? -1 : cote < -0.25 ? 1 : -1) * pas * face)
      .add(x.p)
      .normalize();
    if (ok(_zb)) x.p.copy(_zb);
  }

  /* regarder devant soi : si un tronc, un cactus ou une bête arrêtée barre la route, le cap s'écarte juste assez, et l'on garde le même côté jusqu'à l'avoir passé.
     dir est corrigé sur place ; vrai s'il a changé. Quand la place visée est prise et qu'on est déjà tout contre, inutile de pousser :
     « contact » d'abord (on s'arrête là), puis « arrive » (on s'en contente) */
  devier(x, dir, dist) {
    if (!x.obl || x.obv !== this.v || !(x.larg > 0)) return false;
    const vue = Math.min(dist, 0.03 + x.larg * 2),
      G = this.genants;
    let occupe = false;
    G.length = 0;
    const noter = (o, r, large) => {
      const m = r + large,
        d = _corpsC.copy(o).sub(x.p).length();
      /* la destination est au pied de l'obstacle : rien à contourner. Un long corps le touche du front bien avant que son ventre y soit */
      if (dist <= d + m * 0.5 && d < m * 1.2 + x.avance) occupe = true;
      if (d < vue + m && d > m * 0.5 && dist > d - m * 0.5) G.push(o, Math.min(m, d * 0.97)); /* déjà contre : on longe */
    };
    for (const o of x.obl) if (!(x.nob && x.nob.includes(o.k))) noter(o.p, o.r, x.larD);
    for (let i = 0; i < x.arrets.length; i += 2) noter(x.arrets[i], x.arrets[i + 1], x.larg);
    if (occupe) {
      if (!(T - x.appuiFin < 0.5)) x.appui = T;
      x.appuiFin = T;
      return T - x.appui > 1.2 ? 'arrive' : 'contact';
    }
    if (!G.length) return false;
    _corpsD.crossVectors(x.p, dir);
    const passe = (a, marge) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      for (let i = 0; i < G.length; i += 2) {
        _corpsC.copy(G[i]).sub(x.p);
        const u = _corpsC.dot(dir),
          w = _corpsC.dot(_corpsD);
        if (u * c + w * s > 0 && Math.abs(w * c - u * s) < G[i + 1] * marge) return false;
      }
      return true;
    };
    const cote = x.devT > T ? x.devS : 0;
    for (const marge of Collisions.MARGES)
      for (const a of Collisions.ANGLES)
        for (const s of cote ? [cote] : [1, -1]) {
          if (!passe(a * s, marge)) continue;
          if (!a) return false;
          x.devS = s;
          x.devT = T + 2.5;
          dir
            .multiplyScalar(Math.cos(a))
            .addScaledVector(_corpsD, Math.sin(a) * s)
            .normalize();
          return true;
        }
    x.devT = 0;
    return false;
  }

  /* un corps allongé compte pour trois : la tête, le ventre, la croupe */
  noterArret(x, y, r, l) {
    const cap = x.h || x.head;
    if (cap && (y.p.x - x.p.x) * cap.x + (y.p.y - x.p.y) * cap.y + (y.p.z - x.p.z) * cap.z < -0.02) return; /* il est derrière */
    x.arrets.push(y.p, r);
    const h = y.h || y.head;
    if (l && h) for (const k of [-l, l]) x.arrets.push(y.p.clone().addScaledVector(h, k), r);
  }

  /* celui qui marche sans avancer depuis quatre secondes renonce : il ira ailleurs */
  renoncer(x, dt) {
    if (!x.moving || !x.p) {
      x.bqT = 0;
      x.bqN = 0;
      return;
    }
    if (!x.bqP) x.bqP = x.p.clone();
    if (!x.bqT) x.bqP.copy(x.p);
    if ((x.bqT = (x.bqT || 0) + dt) < 2) return;
    x.bqN = Sphere.distance(x.p, x.bqP) < 0.0035 ? (x.bqN || 0) + 1 : 0;
    x.bqT = 0;
    if (x.bqN < 2) return;
    x.bqN = 0;
    x.bute = 1;
    if (x.tg) x.done = true;
    x.bl = Math.max(x.bl || 0, 2.6);
  }

  /* v464 : qui piétine sans avancer (poussé d'un côté, tiré de l'autre) s'arrête pour de bon, souffle un moment, puis réessaie.
     tenir : avant les poussées, on rend sa place à celui qui patiente */
  tenir(x) {
    if (!(x.halte > 0)) return;
    if (this.presse(x) || x.haltP.distanceToSquared(x.p) > 0.0004 || x.haltN !== this.tour - 1) {
      x.halte = 0;
      return;
    }
    x.p.copy(x.haltP);
    x.moving = 0;
  }

  /* un grand corps ne se traverse pas : du pas qu'on vient de faire, on retire la part qui entre dans l'autre. Reste le pas de côté.
     vers : de l'autre à soi */
  heurter(x, vers) {
    if (!x.moving || !x.pasFait) return;
    const entre = x.pasFait.dot(vers);
    if (entre < 0) x.pasFait.addScaledVector(vers, -entre);
  }

  /* le pas de cette bête depuis la dernière fois ; un saut trop grand n'est pas un pas */
  mesurerLePas(x) {
    x.pasFait = x.pasFait || new V3();
    x.pasVu = x.pasVu || new V3();
    if (x.finP && !x.arrive && x.finP.distanceToSquared(x.p) < 0.0001) x.pasFait.copy(x.p).sub(x.finP);
    else x.pasFait.set(0, 0, 0);
    x.pasVu.copy(x.pasFait);
  }

  retenir(x) {
    x.pasFait.sub(x.pasVu);
    if (x.pasFait.lengthSq() > 1e-14) {
      _corpsC.copy(x.p).add(x.pasFait).normalize();
      if (!x.pousO || x.pousO(_corpsC)) x.p.copy(_corpsC);
    }
    x.finP = (x.finP || new V3()).copy(x.p);
  }

  /* prise entre deux obstacles, une bête était renvoyée de l'un à l'autre à chaque pas : une poussée qui se retourne perd de sa force,
     et l'on ne dépasse jamais l'allure d'un pas de côté */
  amortir(x, dt) {
    const c = _corpsC.copy(x.p).sub(x.pousP),
      l = c.length(),
      der = (x.pousD = x.pousD || new V3());
    if (x.pousG === undefined) x.pousG = 1;
    if (l < 1e-6) {
      x.pousG = Math.min(1, x.pousG + dt * 0.3);
      der.multiplyScalar(0.8);
      return;
    }
    const sens = c.dot(der);
    x.pousG = clamp(sens < 0 ? x.pousG * 0.55 : x.pousG * (1 + dt * 2.5), 0.04, 1);
    der.copy(c);
    const g = Math.min(x.pousG, (0.07 * dt) / l);
    x.p.copy(x.pousP).addScaledVector(c, g).normalize();
    /* coincée pour de bon : elle se dégage, à petits pas, vers la première place libre */
    if (x.pousG < 0.15 && l > 0.0008) this.degager(x, dt);
  }

  degager(x, dt) {
    if (!(x.degT > T)) {
      x.degT = T + 4;
      x.degQ = this.placeAutour(x);
    }
    if (!x.degQ) return;
    _corpsD.copy(x.degQ).sub(x.p);
    const d = _corpsD.length();
    if (d < 0.002) return;
    x.p.addScaledVector(_corpsD, Math.min(1, (0.014 * dt) / d)).normalize();
  }

  /* hors de vue, personne ne se pousse, et les troupeaux s'empilent : on leur rend leur place à l'horizon, avant qu'on les voie */
  installer(x, r) {
    if (x.cax || x.cra || x.duel || Collisions.estCouche(x) || !(x.head || x.h)) return;
    const pris =
      x.obl.some(o => !(x.nob && x.nob.includes(o.k)) && o.p.distanceTo(x.p) < o.r) ||
      this.presents.some(([y, ry, , , , ly]) => y !== x && y.p.distanceToSquared(x.p) < ((r + ry + ly * 0.7) * 0.6) ** 2);
    const q = pris && this.placeAutour(x);
    if (!q) return;
    x.p.copy(q);
    x.pousP.copy(q);
  }

  placeAutour(x) {
    const ok = x.pousO,
      q = new V3();
    let mieux = null,
      large = 0;
    for (const r of [0.018, 0.032, 0.05, 0.07, 0.1])
      for (let i = 0; i < 10; i++) {
        Sphere.decaler(x.p, r, i * 0.6283 + r * 40, q);
        if (ok && !ok(q)) continue;
        if (x.obl.some(o => !(x.nob && x.nob.includes(o.k)) && o.p.distanceTo(q) < o.r + x.larD * 1.25)) continue;
        /* la première place libre, ou la moins serrée */
        let jeu = 9;
        for (const [y, r, , , , l] of this.presents) if (y !== x) jeu = Math.min(jeu, y.p.distanceTo(q) / (r + l * 0.7 + x.larg));
        if (jeu >= 1) return q;
        if (jeu <= large) continue;
        large = jeu;
        mieux = q.clone();
      }
    return large > 0.6 ? mieux : null;
  }

  /* ceux-là ont une raison de bouger comme ils bougent */
  presse(x) {
    if (x.run > 0 || x.al > 0 || x.cra || x.cax || x.duel || x.cap > 0 || x.adieu > 0 || x.job === 4 || x.thT > 0) return true;
    return Collisions.VIFS.has(x.st) || (x.halV > 0.06 && !(x.halte > 0));
  }

  /* patienter : après les poussées, on compare le chemin parcouru à celui qui a servi */
  patienter(x, dt) {
    if (!x.haltP) {
      x.haltP = x.p.clone();
      x.haltD = new V3();
      x.halV = x.haltT = x.halte = 0;
      x.haltN = this.tour;
      return;
    }
    _corpsC.copy(x.p).sub(x.haltP);
    x.haltP.copy(x.p);
    /* un nouveau but, et l'on fait demi-tour : ce n'est pas piétiner */
    if ((x.kq !== x.haltB || x._tg !== x.haltC) && T - (x.haltR || -9) > 3) {
      x.haltR = T;
      x.haltD.set(0, 0, 0);
      x.halV = x.haltT = 0;
    }
    x.haltB = x.kq;
    x.haltC = x._tg;
    const suite = x.haltN === this.tour - 1,
      pas = _corpsC.length();
    x.haltN = this.tour;
    if (x.halte > 0) {
      x.halte -= dt;
      return;
    }
    if (!suite || pas > 0.03) {
      x.haltD.set(0, 0, 0);
      x.halV = x.haltT = 0;
      return;
    }
    /* des pas qui se suivent dans le même sens sont une marche, même après un demi-tour */
    const der = (x.haltS = x.haltS || new V3()),
      file = _corpsC.dot(der) > 0.6 * pas * der.length();
    der.copy(_corpsC);
    const k = Math.min(1, dt / 2.2);
    x.haltD.lerp(_corpsC.divideScalar(Math.max(dt, 1e-3)), k);
    x.halV += (pas / Math.max(dt, 1e-3) - x.halV) * k;
    const vain = !file && x.halV > 0.0015 && x.haltD.length() < x.halV * 0.38;
    x.haltT = clamp(x.haltT + (vain && !this.presse(x) ? dt : -dt), 0, 2);
    if (x.haltT < 1.1) return;
    x.haltT = 0;
    x.halV = 0;
    x.haltD.set(0, 0, 0);
    /* s'il rebute au même endroit, il attend un peu plus à chaque fois */
    x.haltK = T - (x.haltQ || -99) < 14 ? Math.min(2, (x.haltK || 1) * 1.4) : 1;
    x.halte = rnd(2, 4) * x.haltK;
    x.haltQ = T + x.halte;
    x.bute = 1;
    x.moving = 0;
    if (x.tg) x.done = true;
    x.bl = Math.max(x.bl || 0, 2.6);
  }

  /* les deux points les plus serrés de deux corps allongés, dans _corpsA et _corpsB ; rend leur écart */
  auPlusPres(x, lx, y, ly) {
    let pire = 9;
    const a = x.h || x.head,
      b = y.h || y.head;
    for (const i of lx ? Collisions.LONG : Collisions.ROND)
      for (const j of ly ? Collisions.LONG : Collisions.ROND) {
        _corpsC.copy(x.p);
        if (i) _corpsC.addScaledVector(a, i * lx);
        _corpsD.copy(y.p);
        if (j) _corpsD.addScaledVector(b, j * ly);
        const d = _corpsC.distanceTo(_corpsD);
        if (d >= pire) continue;
        pire = d;
        _corpsA.copy(_corpsC);
        _corpsB.copy(_corpsD);
      }
    return pire;
  }

  /* les obstacles du coin : le décor compte des centaines d'arbres et de rochers, on les lit donc en nombres seuls */
  aPortee(p, marge) {
    const O = this.O,
      n = O.length,
      px = p.x,
      py = p.y,
      pz = p.z,
      pres = [];
    if (this.decorDe !== O || this.decor.length !== n * 4) {
      this.decorDe = O;
      const D = (this.decor = new Float64Array(n * 4));
      for (let i = 0; i < n; i++) {
        const o = O[i];
        D[i * 4] = o.p.x;
        D[i * 4 + 1] = o.p.y;
        D[i * 4 + 2] = o.p.z;
        D[i * 4 + 3] = o.r;
      }
    }
    const D = this.decor;
    for (let i = 0, k = 0; i < n; i++, k += 4) {
      const m = D[k + 3] + marge;
      if (px * D[k] + py * D[k + 1] + pz * D[k + 2] > 1 - m * m * 0.5) pres.push(O[i]);
    }
    return pres;
  }

  propager(dt) {
    const A = this.presents,
      /* une fiche par bête présente, resservie d'une fois sur l'autre */
      fiches = this.fiches,
      vc = contemplation.vc,
      cv = Regard.cone(1);
    A.length = 0;
    /* r : la demi-largeur du corps ; l : pour les bêtes longues, ce qui dépasse devant et derrière */
    const add = (x, r, ok, cls, no, l) => {
      if (x.p.dot(vc) <= cv) return;
      const f = fiches[A.length] || (fiches[A.length] = []);
      f[0] = x;
      f[1] = r;
      f[2] = ok;
      f[3] = cls;
      f[4] = no;
      f[5] = l || 0;
      A.push(f);
    };
    const fr = x => (x.cra && x.cra.k === 'frotte' ? 't' : 0);
    for (const x of betes.flock) {
      const k = 0.25 + 0.75 * x.sc;
      add(x, 0.021 * k, Planete.convientALaCourse, 0, fr(x), 0.014 * k);
    }
    for (const w of betes.wolves) add(w, 0.0155 * (w.sc || 1), Planete.convientALaCourse, 'wolf', fr(w), 0.017 * (w.sc || 1));
    /* deux girafes en joute se tiennent flanc à flanc ; les autres leur laissent la place */
    const joute = savane.on && savane.G && savane.G.st === 'duel' ? savane.G.D : [];
    const pr =
      betes.pack && betes.pack.st === 'hunt' ? betes.pack.prey : null; /* la proie, elle, ne repousse pas les loups qui la chassent */
    for (const e of contemplation.walkers)
      if (e.kind !== 'peng') {
        const k = Math.min(1, (e.sc || 1.45) / 1.45 + 0.2);
        add(e, (SPR[e.kind] || 0.02) * k, e.ok || Planete.convientALaCourse, 0, fr(e), (SPL[e.kind] || 0) * k);
      }
    if (savaneEtLagune.on && savaneEtLagune.G)
      for (const e of savaneEtLagune.G.M) add(e, 0.024 * e.sc, Planete.convientAuxElephants, 0, 0, 0.025 * e.sc);
    for (const g of REGISTRE) if (g.spread) g.spread(add);
    grandPrintemps.espacer(add);
    /* les phoques, sauf en plein saut : ni l'un sur l'autre dans l'eau, ni sur la glace */
    for (const s of [...vieDesManchots.seals, natureHabitee.Q])
      if (s && s.p && !['saut', 'sort', 'pose', 'monte'].includes(s.st)) add(s, 0.02, () => true, 0, 'trcn', 0.024);
    if (jungle.on) {
      for (const m of jungle.C.M)
        if (m.eau < 0.1 && !['bain', 'plonge', 'cache'].includes(jungle.C.st))
          add(m, m.petit ? 0.0085 : 0.0135, convientALaJungle, 0, 'n', m.petit ? 0.006 : 0.013);
        else if (m.eau >= 0.1 && !['plonge', 'cache'].includes(jungle.C.st))
          add(m, m.petit ? 0.0082 : 0.013, q => Planete.altitude(q) < NIVEAU_DES_TERRES + 0.02, 0, 'trcn');
      if (['marche', 'guette', 'assis', 'face'].includes(jungle.J.st)) add(jungle.J, 0.017, convientALaJungle, 0, 'n', 0.02);
      if (jungle.U && ['flotte', 'soleil'].includes(jungle.U.st)) add(jungle.U, 0.014, () => true, 0, 'trcn', 0.03);
      add(jungle.X, 0.015, convientALaJungle, 0, 'nc', 0.02);
      if (jungle.G) add(jungle.G, 0.011, convientALaJungle, 0, 'nc');
      if (jungle.W && jungle.W.M.eau < 0.1 && jungle.W.st !== 'nage') add(jungle.W.M, 0.022, convientALaJungle, 0, 'n', 0.018);
    }
    if (bushAustralien.on) {
      for (const m of bushAustralien.K.M) add(m, 0.0125, convientAuBush, 0, 'n', 0.012);
      add(bushAustralien.M, 0.014, convientAuBush, 0, 'n', 0.015);
      if (bushAustralien.W && bushAustralien.W.st !== 'dort') add(bushAustralien.W, 0.015, convientAuBush, 0, 'n');
      if (bushAustralien.H[0].st !== 'abri') add(bushAustralien.H[0], 0.01, convientAuBush, 0, 'nc');
    }
    /* les flamants debout, sauf ceux qui bâtissent ou couvent côte à côte */
    if (savaneEtLagune.on && savaneEtLagune.F)
      for (const m of savaneEtLagune.F.M) if (m.st === 'sol' && !m.nid) add(m, 0.0095, convientALaLagune, 0, 'trcn');
    for (const b of savaneEtLagune.on ? savaneEtLagune.E : []) if (b.st === 'sol') add(b, 0.0085, Planete.convientAuxElephants);
    if (savane.on) {
      for (const m of savane.G.M) add(m, m.petit ? 0.014 : 0.022, Planete.convientAuxElephants, 0, 'n', m.petit ? 0.008 : 0.014);
      if (savane.F && savane.F.st !== 'dort') add(savane.F, 0.009, Planete.convientAuxElephants, 'pred', 'n');
      if (savane.M && !['ruche', 'festin'].includes(savane.M.st)) add(savane.M.R, 0.013, Planete.convientAuxElephants, 0, 0, 0.009);
    }
    if (alliances.on) {
      if (alliances.M)
        for (const m of alliances.M.S) if (m.st !== 'in') add(m, 0.0125 * m.sc, alliances.M.ok || Planete.convientALaCourse, 'prey', 'n');
      if (alliances.L && alliances.L.st !== 'bond') add(alliances.L, 0.013, Planete.convientALaCourse, 'pred', 0, 0.013);
      if (alliances.B && alliances.B.st !== 'in') add(alliances.B, 0.012, Planete.convientALaCourse, 'pred', 0, 0.012);
    }
    for (const f of betes.foxes) if (f.st !== 'pounce' && !f.mouse) add(f, 0.011, Planete.convientALaCourse, 'pred', fr(f), 0.01);
    for (const b of betes.bears)
      add(b, 0.03, Planete.convientALaCourse, 0, b.ea ? 'trcn' : b.st === 'scratch' || b.st === 'toTree' ? 't' : 0, 0.018);
    for (const b of betesDesPays.boars) add(b, 0.02, Planete.convientALaCourse, 0, 0, 0.018);
    for (const k of betesDesPays.kids) add(k, 0.009, Planete.convientALaCourse, 0, 0, 0.008);
    for (const r of lapins) if (r.alive && !r.held) add(r, 0.0125, Planete.convientALaCourse, 'prey');
    for (const g of betes.hogs) add(g, 0.0105, Planete.convientALaCourse, 'prey');
    for (const q of betes.squirrels) if (q.st === 'ground' || q.st === 'run') add(q, 0.011, Planete.convientALaCourse, 'prey', 't');
    for (const h of betes.herons) add(h, 0.025, () => true, 0, 'trc');
    for (const f of betes.frogs) add(f, 0.0085, () => true, 'prey', 'trc');
    for (const l of betesDesPays.lizards) if (l.st !== 'hide') add(l, 0.0075, Planete.convientALaCourse, 'prey', 'r');
    for (const v of betesDesPays.voles) if (v.st !== 'hide' && !v.sub) add(v, 0.0065, Planete.convientALaCourse, 'prey');
    for (const f of betes.ducks)
      for (const e of [f.mom, ...f.kids])
        add(e, f.kind === 'swan' ? 0.026 : e === f.mom ? 0.0165 : ecosysteme.si > 1 ? 0.0155 : 0.0105, () => true, 0, 'trcn');
    this.tour++;
    for (let i = 0; i < A.length; i++) {
      const f = A[i],
        x = f[0],
        l = f[5];
      this.tenir(x);
      x.pousP = (x.pousP || new V3()).copy(x.p);
      x.pousO = f[2];
      x.larg = f[1] * 0.95 + l * 0.25;
      x.larD = f[1] * Collisions.CORPS + l * 0.12;
      x.arrive = x.venu !== this.tour - 1;
      x.venu = this.tour;
      x.avance = l * 0.75;
      this.mesurerLePas(x);
      x.nob = f[4];
      if (x.arrets) x.arrets.length = 0;
      else x.arrets = [];
    }
    const k = Math.min(1, dt * 5);
    /* un premier tri, sur des nombres seuls : la plupart des paires sont bien trop loin l'une de l'autre */
    const n = A.length,
      N = this.nombres.length < n * 4 ? (this.nombres = new Float64Array(n * 8)) : this.nombres;
    for (let i = 0; i < n; i++) {
      const f = A[i],
        p = f[0].p;
      N[i * 4] = p.x;
      N[i * 4 + 1] = p.y;
      N[i * 4 + 2] = p.z;
      N[i * 4 + 3] = f[1] + f[5];
    }
    for (let i = 0; i < n; i++) {
      const [x, rx, okx, cx, , lx] = A[i],
        nx = N[i * 4],
        ny = N[i * 4 + 1],
        nz = N[i * 4 + 2],
        nr = N[i * 4 + 3];
      for (let j = i + 1; j < n; j++) {
        /* on ne regarde plus loin que s'il y a quelqu'un à contourner */
        const e = nr + N[j * 4 + 3] + (x.moving || A[j][0].moving ? 0.05 : 0.004);
        if (nx * N[j * 4] + ny * N[j * 4 + 1] + nz * N[j * 4 + 2] < 1 - e * e * 0.5) continue;
        const [y, ry, oky, cy, , ly] = A[j],
          d = x.p.dot(y.p),
          long = lx + ly,
          mm = rx + ry + long;
        if (pr && ((x === pr && cy === 'wolf') || (y === pr && cx === 'wolf'))) continue;
        if (x.duel && x.duel === y.duel) continue;
        if (((cx === 'pred' || cx === 'wolf') && cy === 'prey') || ((cy === 'pred' || cy === 'wolf') && cx === 'prey')) continue;
        /* celui qui ne bouge pas se contourne, comme un rocher */
        if (!y.moving && (x.moving || T - x.appuiFin < 0.5)) this.noterArret(x, y, ry, ly);
        if (!x.moving && (y.moving || T - y.appuiFin < 0.5)) this.noterArret(y, x, rx, lx);
        if (d < 1 - mm * mm * 0.85) continue;
        let m = rx + ry;
        if (joute.includes(x) && joute.includes(y)) m *= 0.5;
        if (!long && x.st === 'rest' && y.st === 'rest') m *= 0.94;
        if ((x.lamb && x.mom === y) || (y.lamb && y.mom === x)) m *= 0.8;
        if ((x.cax && (x.cax.o === y || x.cax.o2)) || (y.cax && (y.cax.o === x || y.cax.o2))) m *= 0.2;
        else if ((x.cra && x.cra.o === y) || (y.cra && y.cra.o === x)) m *= x.cra && x.cra.ph && y.cra && y.cra.ph ? 0.2 : 0.5;
        else if ((x.cra && !x.cra.ph) || (y.cra && !y.cra.ph)) m *= 0.62;
        /* deux grands corps qui se saluent se touchent, sans entrer l'un dans l'autre */
        if (lx && ly) m = Math.max(m, (rx + ry) * 0.85);
        const a = long ? this.auPlusPres(x, lx, y, ly) : Math.acos(clamp(d, -1, 1));
        if (a > m * 1.3) continue;
        /* l'une dans l'autre, le point le plus proche change à chaque pas : on s'écarte de cœur à cœur */
        if (long && d < 1 - m * m * 0.4) _zt.copy(_corpsA).sub(_corpsB);
        else _zt.copy(x.p).sub(y.p);
        if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(x.p));
        _zt.addScaledVector(x.p, -x.p.dot(_zt)).normalize();
        const cote = dt * 0.012 * clamp((1.3 * m - a) / (0.3 * m), 0, 1);
        this.contourner(y, _zt, cote, oky);
        this.contourner(x, _zn.copy(_zt).negate(), cote, okx);
        if (a > m) continue;
        /* deux corps dont l'un au moins est grand : au contact, on n'entre pas */
        if (nr + N[j * 4 + 3] > 0.045 && a < m * 0.86) {
          this.heurter(x, _zt);
          this.heurter(y, _zn);
        }
        /* couchées flanc contre flanc, elles se tiennent chaud : on ne les écarte que si l'une est dans l'autre */
        if (a > m * 0.72 && Collisions.estCouche(x) && Collisions.estCouche(y)) continue;
        /* le plus petit fait le plus grand pas de côté : une grue ne déplace pas un éléphant */
        const push = (m - a) * k,
          px = nr * nr * Collisions.assise(x),
          py = N[j * 4 + 3] * N[j * 4 + 3] * Collisions.assise(y),
          deX = (push * py) / (px + py),
          deY = push - deX;
        const cede = this.reculer(x.p, _zt, deX, okx),
          cedeAussi = this.reculer(y.p, _zt, -deY, oky);
        /* l'un des deux est contre l'eau ou la falaise : l'autre fait tout le chemin */
        if (!cede && cedeAussi) this.reculer(y.p, _zt, -deX, oky);
        if (cede && !cedeAussi) this.reculer(x.p, _zt, deY, okx);
      }
    }
    /* les corbeaux au sol s'écartent des bêtes (c'est le corbeau qui bouge) */
    for (const c of corbeaux) {
      const j = c.cz;
      if (!j || !j.on || !['forage', 'scav', 'bath'].includes(j.job) || c.p.dot(vc) < cv) continue;
      for (const [x, rx] of A) {
        const m = rx * 0.8 + 0.01,
          d = c.p.dot(x.p);
        if (d > Math.cos(m)) {
          _zt.copy(c.p).sub(x.p).addScaledVector(c.p, -c.p.dot(_zt));
          if (_zt.lengthSq() < 1e-12) _zt.copy(Sphere.capAuHasard(c.p));
          _zt.normalize();
          _zb
            .copy(c.p)
            .addScaledVector(_zt, m - Math.acos(clamp(d, -1, 1)))
            .normalize();
          if (Planete.altitude(_zb) > NIVEAU_DES_TERRES) c.p.copy(_zb);
        }
      }
    }
    /* le décor : on ne traverse plus les troncs, les rochers ni les cactus */
    if ((this.oT -= dt) <= 0) {
      this.oT = 0.5;
      this.obstacles();
    }
    const O = this.O,
      ko = Math.min(1, dt * 8);
    for (const [x, rx, okx, , no, lx] of A) {
      this.renoncer(x, dt);
      const ra = rx * Collisions.CORPS;
      if (x.obv !== this.v) {
        x.obv = this.v;
        x.obl = this.aPortee(x.p, ra + lx + 0.05);
      }
      if (x.arrive) this.installer(x, rx + lx * 0.7);
      for (const o of x.obl) {
        if (no && no.includes(o.k)) continue;
        const m = o.r + ra,
          d = x.p.dot(o.p),
          /* un long corps contourne de la tête à la queue */
          a = lx ? this.auPlusPres(x, lx * 0.85, o, 0) : d < 1 - m * m * 0.5 ? 9 : Math.acos(clamp(d, -1, 1));
        if (a >= m) continue;
        if (lx) _zt.copy(_corpsA).sub(o.p);
        else _zt.copy(x.p).sub(o.p);
        if (_zt.lengthSq() < 1e-12) _zt.copy(x.head || x.h || Sphere.capAuHasard(x.p));
        _zt.addScaledVector(x.p, -x.p.dot(_zt)).normalize();
        if (lx && a < m * 0.92) this.heurter(x, _zt);
        _zb
          .copy(x.p)
          .addScaledVector(_zt, (m - a) * ko)
          .normalize();
        if (okx(_zb)) x.p.copy(_zb);
        /* une destination dans l'obstacle : on la tient pour atteinte */
        if (x.tg && x.tg.dot(o.p) > Math.cos(m)) x.done = true;
      }
      this.amortir(x, dt);
      this.retenir(x);
      this.patienter(x, dt);
    }
  }
}
const _corpsA = new V3(),
  _corpsB = new V3(),
  _corpsC = new V3(),
  _corpsD = new V3(),
  _zn = new V3();
const collisions = new Collisions();
