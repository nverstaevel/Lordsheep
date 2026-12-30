/**
 * Une bête : un lieu sur la planète (p), un cap (h, ou head chez les plus anciennes), et ce qui l'occupe (st, t).
 * Chaque espèce en hérite et apporte ses propres gestes.
 */
class Animal {
  constructor(etat) {
    Object.assign(this, etat);
  }

  avancer(vitesse, dt) {
    Animal.faireAvancer(this, vitesse, dt);
  }
  tourner(angle) {
    Animal.faireTourner(this, angle);
  }

  avancerDansLeTroupeau(dir, spd, dt, ok) {
    return Animal.marcherVers(
      this,
      this.p.clone().multiplyScalar(Math.cos(0.03)).addScaledVector(dir, Math.sin(0.03)).normalize(),
      spd,
      dt,
      ok
    );
  }

  /* dormir, c'est être couché, immobile, et avoir les yeux fermés */
  dortVraiment() {
    const r = this.rg;
    if (!r || !this.vp || r.f < 0.85 || r.a > 0.12 || this.moving || r.rn) return false;
    if (this.cra || this.cax || this.pj || this.al > 0 || this.run > 0 || this.agT > 0 || this.adieu || this.tan) return false;
    return this.vp.dot(directionDuSoleil) < -0.1 || !!(r.oe && r.oe.d);
  }

  succomber() {
    if (this.alive !== undefined) this.alive = false;
    this.dead = true;
    const i = betes.flock.indexOf(this);
    if (i >= 0) betes.flock.splice(i, 1);
  }

  perchoirSurLeDos() {
    for (let i = 0; i < 10; i++) {
      const q = Sphere.decaler(this.p, rnd(0.055, 0.08) * Math.max(1, this.sc || 1), rnd(0, TAU), new V3());
      if (Planete.altitude(q) > NIVEAU_DES_TERRES && betes.perchoirLibre(q)) return q;
    }
    return Sphere.decaler(this.p, 0.07, rnd(0, TAU), new V3());
  }

  vivreSaMarche(dt, spd) {
    const j = this.z3;
    if (!j) return false;
    if (j.k === 'duel') return this.croiserLesBois(j, dt);
    if (j.k === 'mare') return grandEte.bete(this, j, dt);
    if (!j.on) {
      this.st = 'walk';
      if (Animal.marcherVers(this, j.p, spd, dt, Planete.convientALaMarche) || this.done || (j.go = (j.go || 0) + dt) > 60) {
        this.done = false;
        j.on = 1;
        j.t = j.k === 'drink' ? rnd(8, 13) : 0;
        if (j.lead) {
          Carnet.remarquer(j.k, this.p);
          contemplation.evenement(j.k, this.p);
        }
      }
      return true;
    }
    this.moving = 0;
    if (j.k === 'drink') {
      this.st = 'graze';
      Animal.orienter(this, j.w, 1);
      if (partageDeLEau.aLaRive(this, j, dt)) return true;
      if (this.st !== 'graze') return true;
      if (Math.random() < dt * 0.6)
        lancerParticule(2, j.w.clone().multiplyScalar(ruisseauxVivants.rayon(j.w)), j.w, 0, 0, 1.2, 0.1, '#fff');
      if ((j.t -= dt) <= 0) {
        this.z3 = null;
        this.th3 = 0;
        this.st = this.kind ? 'walk' : 'idle';
        this.t = 1;
        this.tg = null;
      }
      return true;
    }
    if (j.k === 'shelter') {
      this.st = 'stand';
      if (!Planete.pleut(this.p) || Horloge.faitNuit(this.p)) {
        this.z3 = null;
        this.st = this.kind ? 'walk' : 'idle';
        this.t = 1;
        this.tg = null;
      }
      return true;
    }
    if (j.k === 'shade') {
      this.st = 'rest';
      if (this.p.dot(directionDuSoleil) < (ecosysteme.dry > 0.4 ? 0.6 : 0.72) || Planete.pleut(this.p)) {
        this.z3 = null;
        this.st = this.kind ? 'walk' : 'idle';
        this.t = 1;
        this.tg = null;
      }
      return true;
    }
    return false;
  }

  vieillirEtPartir() {
    return this.ag > this.life * 0.85;
  }

  tenirSaPlace(dt) {
    if (this.adieu > 0) {
      this.adieu -= dt;
      this.moving = 0;
      this.st = 'rest';
      this.run = 0;
      this.tg = null;
      if (Math.random() < dt * 1.6) lancerGerbe(0, this.p, ['#e0a03a', '#c8642a', '#9ac05a'], 1, 0.5, 0.8, 2.2, 0.05, -0.12);
      if (this.adieu <= 0) this.seCoucher();
      return true;
    }
    const v = this.veil;
    if (!v) return false;
    if (!v.on || this.al > 0 || this.run > 0 || Horloge.faitNuit(this.p) || (v.t += dt) > 60) {
      this.veil = null;
      return false;
    }
    if (v.ok || this.p.dot(v.sp) > Math.cos(0.01) || this.done || v.t > 22) {
      v.ok = 1;
      this.done = false;
      this.moving = 0;
      this.st = 'idle';
      _ka.copy(v.a.p).addScaledVector(this.p, -this.p.dot(v.a.p));
      if (_ka.lengthSq() > 1e-12) this.head.lerp(_ka.normalize(), Math.min(1, dt * 2)).normalize();
    } else {
      this.st = 'walk';
      Animal.marcherVers(this, v.sp, 0.0085, dt, this.ok || Planete.convientALaCourse);
    }
    return true;
  }

  battreEnVol(dt) {
    if (this.st !== 'vole') return false;
    this.k = Math.min(1, this.k + dt / this.dur);
    _ia.copy(this.p);
    {
      const w = Sphere.distance(this.f, this.to),
        s = Math.sin(w);
      if (w > 0.02 && s > 0.02)
        this.p
          .copy(this.f)
          .multiplyScalar(Math.sin((1 - this.k) * w) / s)
          .addScaledVector(this.to, Math.sin(this.k * w) / s)
          .normalize();
      else this.p.copy(this.f).lerp(this.to, this.k).normalize();
    }
    _ib.copy(this.p).sub(_ia);
    _ib.addScaledVector(this.p, -this.p.dot(_ib));
    if (_ib.lengthSq() > 1e-14) this.h.lerp(_ib.normalize(), Math.min(1, dt * 9)).normalize();
    this.y = Math.max(lerp(this.y0, this.y1, this.k) + 0.55 * Math.sin(Math.PI * this.k), Planete.rayonDuSol(this.p) + 0.02);
    if (this.k >= 1) {
      this.st = this.nx;
      this.y = this.y1;
      this.t = rnd(6, 15);
    }
    return true;
  }

  hauteurDeSaBranche(on, a, rdt) {
    this.br = (this.br || 0) + ((on ? 1 : 0) - (this.br || 0)) * Math.min(1, (rdt || 0) * 3);
    if (this.br < 0.01) return this.p;
    _hdU.set(this.p.y, -this.p.x, 0.3);
    _hdU.addScaledVector(this.p, -_hdU.dot(this.p)).normalize();
    _hdT.crossVectors(this.p, _hdU);
    return _hdP
      .copy(this.p)
      .addScaledVector(_hdU, Math.cos(a) * 0.0125 * this.br)
      .addScaledVector(_hdT, Math.sin(a) * 0.0125 * this.br)
      .normalize();
  }

  roulerParTerre() {
    return this.st === 'roule' ? (this.rs || 1) * TAU * (this.ro < 0.85 ? this.ro / 0.85 : 1) * (2 - Math.min(1, this.ro / 0.85)) : 0;
  }

  hauteurDeLaCulbute() {
    return this.st === 'roule' ? 0.2 * this.sc * (1 - Math.cos(this.roulerParTerre())) : 0;
  }

  faireUneCulbute() {
    this.st = 'roule';
    this.ro = 0;
    this.rs = Math.random() < 0.5 ? 1 : -1;
    this.moving = 0;
    this.jump = 0;
    this.mouse = 0;
  }

  plongerLaTete(now) {
    if (!(this.dip > 0)) return 0;
    const u = 1 - this.dip / 1.4;
    return this.rt ? 0.55 * Math.sin(u * Math.PI) * Math.abs(Math.sin(u * 14)) : 1.5 * Math.sin(Math.PI * u) + 0.12 * Math.sin(now * 26);
  }

  porterLaNeige(y, k = 1) {
    const n = gnCapM.count;
    if (!(this.nb > 0.12) || n >= 26) return;
    _nM
      .copy(_zM)
      .multiply(_nT.makeTranslation(0, y, -0.01))
      .multiply(_nT.makeScale(k * (0.55 + 0.45 * this.nb), this.nb * k, k * (0.5 + 0.5 * this.nb)));
    gnCapM.setMatrixAt(n, _nM);
    gnCapM.count = n + 1;
  }

  prendreSonEnvol(p, y, w) {
    this.p0 = this.p.clone();
    this.p1 = p.clone();
    this.y0 = this.y;
    this.y1 = y;
    this.k = 0;
    this.d = clamp(Sphere.distance(this.p, p) / 0.11, 0.45, 3);
    this.st = 'vole';
    this.w = w;
    _t3.copy(p).sub(this.p).addScaledVector(this.p, -this.p.dot(_t3));
    if (_t3.lengthSq() > 1e-10) this.h.copy(_t3.normalize());
  }

  suivreSonEnvol(dt) {
    this.k += dt / this.d;
    const k = Math.min(1, this.k),
      s = enDouceur(k);
    this.p.copy(this.p0).lerp(this.p1, s).normalize();

    this.y = this.y0 + (this.y1 - this.y0) * s + Math.sin(Math.PI * k) * (0.12 + 0.16 * Math.min(1.5, this.d));
    this.h.addScaledVector(this.p, -this.p.dot(this.h)).normalize();
    if (this.k >= 1) {
      this.y = this.y1;
      this.st = this.w;
      return true;
    }
    return false;
  }

  planer(q, y, dt) {
    _o4.copy(q).sub(this.p);
    _o4.addScaledVector(q, -q.dot(_o4));
    const d = _o4.length();
    if (d > 1e-6)
      this.h
        .lerp(_o4.multiplyScalar(1 / d), Math.min(1, dt * 6))
        .addScaledVector(q, -q.dot(this.h))
        .normalize();
    this.v = (y - this.y) / Math.max(dt, 0.001);
    this.p.copy(q);
    this.y = y;
  }

  /* le pas : la phase avance avec le chemin parcouru, pour que la patte posée reste où elle est. m.am : l'ampleur, courte quand on flâne, longue quand on file */
  poserLesPattes(leg, rdt, a0 = 0.22, a1 = 0.72) {
    const q = this.pq || (this.pq = this.vp.clone());
    let d = q.distanceTo(this.vp) * R;
    q.copy(this.vp);
    if (d > 0.5 || !(rdt > 0)) d = 0;
    const vi = (this.vi = (this.vi || 0) + ((rdt > 0 ? d / rdt : 0) - (this.vi || 0)) * Math.min(1, rdt * 6));
    this.am = (this.am || a0) + (clamp(0.17 + (vi / leg) * 0.17, a0, a1) - (this.am || a0)) * Math.min(1, rdt * 5);
    return Math.min(rdt * 34, (d * TAU) / (4 * leg * Math.sin(this.am)));
  }

  suivreEnDouceur(k) {
    if (this.vp.dot(this.p) < 0.9994) this.vp.copy(this.p);
    else Dessin.suivreLeSol(this.vp, this.p, k, this);
  }

  monterSurLaGlace(out, seal) {
    const b = this.b,
      a = (this.i * TAU) / 5 + 0.5,
      r = (seal ? 0.027 : 0.026) * largeurDeLIceberg(b);
    return Sphere.decaler(b.p, r, a, out);
  }

  /* les derniers centimètres : un pas de côté, sans hâte */
  seBlottir(p, dt, ok) {
    const a = Sphere.distance(this.p, p);
    if (a < 0.0006) return 1;
    if (!ok(p)) return 1;
    _caB
      .copy(this.p)
      .lerp(p, Math.min(1, Math.min(0.011 * dt, a) / a))
      .normalize();
    this.head.addScaledVector(_caB, -this.head.dot(_caB)).normalize();
    this.p.copy(_caB);
    return a < 0.002;
  }

  /* le flanc contre un tronc */
  sAppuyerALArbre() {
    return Sphere.plusProche(
      arbres.filter(t => !t.dead && t.amt >= 1 && t.p.dot(this.p) > Math.cos(0.17)),
      this.p,
      0.17,
      () => true
    );
  }

  marcherVers(c, q, v, dt) {
    const a = Sphere.distance(this.p, q);
    if (a < 0.0012) return true;
    const h = cxTete(this),
      D = new V3().copy(q).addScaledVector(this.p, -q.dot(this.p)).normalize(),
      S = new V3().crossVectors(this.p, D),
      P = new V3();
    let ok = 0;
    for (const w of [0, 0.7 * c.s, -0.7 * c.s, 1.4 * c.s, -1.4 * c.s]) {
      _cxB.copy(D).multiplyScalar(Math.cos(w)).addScaledVector(S, Math.sin(w));
      P.copy(this.p).addScaledVector(_cxB, Math.min(0.012, a)).normalize();
      if (!cxPris(this, c, P)) {
        ok = 1;
        break;
      }
    }
    if (!ok) {
      c.mur = 1;
      return true;
    }
    D.copy(_cxB);
    const u = h.dot(D);
    tournerLaTeteVers(this, D, dt * 3.2);
    if (u < 0.2 && a > 0.004) return false;
    this.p.addScaledVector(D, Math.min(a, v * dt * Math.max(0.35, u))).normalize();
    h.addScaledVector(this.p, -h.dot(this.p)).normalize();
    this.moving = 1;
    return a < 0.003;
  }

  regarderVers(o) {
    _cxA
      .copy(o.vp || o.p)
      .addScaledVector(this.p, -(o.vp || o.p).dot(this.p))
      .normalize();
    const h = cxTete(this);
    return clamp(Math.atan2(_cxA.dot(_cxB.crossVectors(this.p, h)), _cxA.dot(h)), -1.2, 1.2);
  }

  /* la pose, par-dessus ce que l'espèce sait déjà faire */
  orienterLeCorps(o) {
    const q = this.cax.q;
    if (q.rl) _roul += q.rl;
    if (q.pi) _tilt += q.pi;
    return Object.assign({}, o, { hd: 0.1 + (q.hd || 0), ny: q.ny, co: q.co ? 1 : 0, ga: q.g ? 1 : 0, ta: 0, up: 0, br: 0, gr: 0 });
  }

  /* ce que fait le grand, maintenant : la leçon change avec lui */
  teinterLePetit() {
    if (this.cax && this.cax.ph)
      return this.cax.k === 'frotte'
        ? 'frotte'
        : this.cax.k === 'contemple' || this.cax.k === 'guette'
          ? 'regarde'
          : this.cax.k === 'repos'
            ? 'couche'
            : 'broute';
    if (this.cra && this.cra.ph) return this.cra.k === 'guette' || this.cra.k === 'contemple' ? 'regarde' : 'broute';
    return this.but === 'guet' ? 'regarde' : 'broute';
  }

  /* le pas des vieux ; devant le danger on retrouve ses jambes */
  pasDuVieux(v) {
    return this.vag > 0 && !(this.al > 0) && !(this.run > 0) && this.st !== 'flee' && v < 0.024 ? v * (1 - 0.34 * this.vag) : v;
  }

  sEndormir() {
    return this.adieu || this.veil || this.duel || this.broute;
  }

  direSonAge(b) {
    ancienDuGroupe.noterVu('vgpasse', this);
    if (this.me && b.me)
      memoireDePlanete.noter('👑', `${this.me.n} a laissé sa place à ${b.me.n}. Personne n’a rien dit, tout le monde a compris`, this.me);
    lancerGerbe(0, this.p, ['#ffe9a0', '#fff6dc'], 9, 0.4, 1, 1.4, 0.02, -0.1);
  }

  marcherSurLIle(tg, v, dt) {
    const d = Sphere.distance(this.p, tg);
    _is1.copy(tg).addScaledVector(this.p, -tg.dot(this.p));
    if (_is1.lengthSq() > 1e-12)
      this.h
        .lerp(_is1.normalize(), Math.min(1, dt * 5))
        .addScaledVector(this.p, -this.h.dot(this.p))
        .normalize();
    if (d < Math.max(0.0008, v * dt)) return true;
    this.p.addScaledVector(_is1, v * dt).normalize();
    this.v = 1;
    return false;
  }

  avoirSoif() {
    return 1 + Math.max(0, -(this.t || 0) - 5) / 7;
  }

  /* suivre comme un corps qui a un poids : on accélère, on ralentit, on ne saute pas */
  retenirSonElan(w, dt) {
    const p = this.p;
    if (!this.vp || this.vp.dot(p) < 0.9992) {
      this.vp = p.clone();
      this.vl = new V3();
      return this.vp;
    }
    if (!(dt > 0)) return this.vp;
    if (!this.vl) this.vl = new V3();
    const n = Math.max(1, Math.ceil((dt * w) / 0.5)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      _gn1
        .copy(p)
        .sub(this.vp)
        .multiplyScalar(w * w)
        .addScaledVector(this.vl, -2 * w);
      this.vl.addScaledVector(_gn1, h);
      this.vp.addScaledVector(this.vl, h);
    }
    this.vp.normalize();
    this.vl.addScaledVector(this.vp, -this.vl.dot(this.vp));
    return this.vp;
  }

  placeAutourDeLui() {
    const n = caracteres.on && motDeCaractere(this);
    return n ? CRV[n][3] : 1;
  }

  ecarterLesAutres(o, m, k, eau) {
    _cvA.copy(this.p).sub(o);
    _cvA.addScaledVector(this.p, -this.p.dot(_cvA));
    let l = _cvA.length();
    if (l < 1e-5) {
      _cvA.copy(directionStable(this.p));
      l = 1;
    }
    _cvA
      .multiplyScalar((Math.min(m, 0.0011) * k) / l)
      .add(this.p)
      .normalize();
    if (Planete.altitude(_cvA) > NIVEAU_DES_TERRES) this.p.copy(_cvA);
  }

  /* le corps, vu de l'image : se dresser, bondir, glisser, culbuter */
  poserLeCorps(r, rdt, leg) {
    const w = this.cra && this.cra.k === 'debout' && this.cra.db ? 1 : 0;
    if (w || r.db > 0.01) {
      r.db = (r.db || 0) + (w - (r.db || 0)) * Math.min(1, rdt * 2.6);
      _tilt -= 0.92 * r.db;
    }
    if (gxPlus) gxPlus(this, r, rdt, leg);
  }

  static faireAvancer(e, sp, dt) {
    e.p.addScaledVector(e.h, sp * dt).normalize();
    e.h.addScaledVector(e.p, -e.p.dot(e.h)).normalize();
  }

  static faireTourner(e, a) {
    _zt.crossVectors(e.p, e.h);
    e.h.multiplyScalar(Math.cos(a)).addScaledVector(_zt, Math.sin(a)).normalize();
  }

  static orienter(e, tp, k = 1) {
    _zt.copy(tp).addScaledVector(e.p, -e.p.dot(tp));
    if (_zt.lengthSq() > 1e-12) {
      (e.h || e.head).lerp(_zt.normalize(), k);
      const h = e.h || e.head;
      h.addScaledVector(e.p, -e.p.dot(h)).normalize();
    }
  }

  static tournerVers(m, q, k) {
    _ed
      .copy(q)
      .sub(m.p)
      .addScaledVector(m.p, -m.p.dot(_ed.copy(q).sub(m.p)));
    if (_ed.lengthSq() > 1e-10) Animal.prendreLeCap(m, _ed.normalize(), k);
  }

  static prendreLeCap(m, d, k) {
    m.h.lerp(d, Math.min(1, k)).addScaledVector(m.p, -m.p.dot(m.h));
    if (m.h.lengthSq() < 1e-8) m.h.copy(Sphere.capAuHasard(m.p));
    m.h.normalize();
  }

  /* entre deux obstacles, le chemin peut passer d'un côté à l'autre plusieurs fois par seconde : le corps, lui, ne bat pas de la tête.
     Plus la consigne se retourne, moins il s'empresse de la suivre */
  static vivacite(e, cap, dt) {
    e.hesite = Math.max(0, (e.hesite || 0) - dt * 0.7);
    const ecart = _q.crossVectors(e.h || e.head, cap).dot(e.p);
    if (Math.abs(ecart) > 0.3) {
      if (ecart * e.dernierVirage < 0) e.hesite = Math.min(3, e.hesite + 1);
      e.dernierVirage = ecart;
    }
    return 1 / (1 + 2 * e.hesite);
  }

  /* y va-t-on à pied ? D'une rive à l'autre, non : on ne vise pas l'herbe d'en face */
  static aPied(p, q, ok) {
    let non = 0;
    for (let i = 1; i < 8; i++)
      if (
        !ok(
          _q
            .copy(p)
            .lerp(q, i / 8)
            .normalize()
        ) &&
        ++non > 1
      )
        return false;
    return true;
  }

  static marcherVers(e, target, spd, dt, ok) {
    if (!target) return true;
    if (e.me && typeof crPas === 'function') spd = crPas(e, spd);
    if (e.vag > 0) spd = e.pasDuVieux(spd);
    const p = e.p,
      dot = clamp(p.dot(target), -1, 1),
      dist = Math.acos(dot);
    if (dist < 0.012) {
      e.stall = 0;
      return true;
    }
    if (e._tg === target && dist > e._d - spd * dt * 0.3) e.stall = (e.stall || 0) + dt;
    else e.stall = Math.max(0, (e.stall || 0) - dt * 2);
    e._tg = target;
    e._d = dist;
    if (e.stall > 2.5) {
      e.stall = 0;
      e.done = true;
      e.tg = null;
      return false;
    }
    _d.copy(target).addScaledVector(p, -dot);
    if (_d.lengthSq() < 1e-12) _d.copy(e.head);
    _d.normalize();
    const detour = collisions.devier(e, _d, dist);
    if (detour === 'contact') {
      e.stall = 0;
      e.moving = 0;
      return false;
    }
    if (detour === 'arrive') {
      e.stall = 0;
      return true;
    }
    if (detour) e.stall = Math.max(0, (e.stall || 0) - dt * 0.7);
    if (vieDesPlantes && vieDesPlantes.on && spd < 0.032 && dist > 0.024 && Math.abs(p.y) < 0.94) vegetationVivante.courber(p, _d);
    const s = Math.min(spd * dt, dist),
      free = !ok(p);
    /* on regarde un peu devant soi : l'eau ou la falaise se contourne avant d'y toucher, d'un seul côté, au lieu d'hésiter à chaque pas */
    if (e.rT > 0) e.rT -= dt;
    if (e.rM > 0 && (e.rM -= dt) <= 0) e.rS = 0;
    const sd = e.rS || (_k.crossVectors(p, _d).dot(e.head) < 0 ? -1 : 1),
      vue = Math.min(0.016, dist);
    for (let n = e.rT > 0 ? -1 : 0; n < 22; n++) {
      if (n < 0) {
        _k.copy(e.rD).addScaledVector(p, -p.dot(e.rD));
        if (_k.lengthSq() < 1e-6) continue;
        _k.normalize();
      } else {
        const r = ROTC[n % 11] * sd;
        _k.crossVectors(p, _d).multiplyScalar(Math.sin(r)).addScaledVector(_d, Math.cos(r));
      }
      _q.copy(p).addScaledVector(_k, s).normalize();
      if (
        free ||
        (ok(_q) &&
          (n > 10 ||
            vue <= s ||
            ((_q.copy(p).addScaledVector(_k, vue).normalize(), ok(_q)) && (_q.copy(p).addScaledVector(_k, s).normalize(), true))))
      ) {
        p.copy(_q);
        e.head.lerp(_k, Math.min(1, dt * 8 * Animal.vivacite(e, _k, dt)));
        e.head.addScaledVector(p, -p.dot(e.head));
        if (e.head.lengthSq() < 1e-6) e.head.copy(_k).addScaledVector(p, -p.dot(_k));
        e.head.normalize();
        e.blocked = 0;
        e.moving = 1;
        if (n % 11 > 0) {
          e.rS = n % 11 > 5 ? -sd : sd;
          e.rT = Math.min(0.35, (dist / spd) * 0.4);
          e.rM = 3;
          if (n % 11 > 5) {
            if (e.rF > T) e.stall = (e.stall || 0) + 1.2;
            e.rF = T + 3;
          }
          e.rD = (e.rD || new V3()).copy(_k);
        }
        return false;
      }
    }
    e.blocked = (e.blocked || 0) + dt;
    if (e.blocked > 1.5) e.done = true;
    return false;
  }

  /* avancer sans entrer dans l'eau ; vrai quand on y est */
  static allerA(m, q, v, dt, tour = 3, ok = knOk) {
    m.moving = 0;
    /* aucune place trouvée où aller : elle est déjà arrivée */
    if (!q) return true;
    const d = Sphere.distance(m.p, q);
    if (m.kq !== q) {
      m.kq = q;
      m.kd = d;
      m.kt = 0;
    }
    if ((m.kt += dt) > 2.5) {
      if (m.kd - d < v * 0.6 && d < 0.05) m.bl = 9;
      else if (m.kd - d < v * 0.4) m.bl = (m.bl || 0) + 1.5;
      m.kd = d;
      m.kt = 0;
    }
    if (d < 0.0015) return true;
    _k3.copy(q).addScaledVector(m.p, -m.p.dot(q));
    if (_k3.lengthSq() < 1e-14) return true;
    const detour = collisions.devier(m, _k3.normalize(), d);
    if (detour === 'arrive') return true;
    if (detour === 'contact') return false;
    tour *= Animal.vivacite(m, _k3, dt);
    if (detour) Animal.prendreLeCap(m, _k3, dt * tour);
    else Animal.tournerVers(m, q, dt * tour);
    v = gestesDuQuotidien.avancer(m, _k3, d, v, dt);
    _k3
      .multiplyScalar(Math.min(d, v * dt))
      .add(m.p)
      .normalize();
    if (!ok(_k3)) {
      m.bl = (m.bl || 0) + dt;
      return false;
    }
    m.bl = Math.max(0, (m.bl || 0) - dt * 0.5);
    m.p.copy(_k3);
    m.moving = 1;
    return d < 0.003;
  }

  /* suivre sans marcher sur les talons : on s'arrête à la bonne distance, on ne repart que lorsqu'elle s'est vraiment ouverte */
  garderLaDistance(d, e) {
    if (d < e) this.suit = 0;
    else if (d > e * 1.12) this.suit = 1;
    return !!this.suit;
  }

  static naitre(p, o, Espece = Animal) {
    const h = Sphere.capAuHasard(p);
    return new Espece({ p: p.clone(), vp: p.clone(), h, head: h, st: 'x', t: rnd(0, 3), ph: rnd(0, 9), moving: 0, pas: 0, ...o });
  }

  static naitreOiseau(p, y, o, Espece = Animal) {
    const h = Sphere.capAuHasard(p);
    return new Espece({ p: p.clone(), h, head: h, y, st: 'sol', t: rnd(1, 9), ph: rnd(0, 9), wings: 1, ...o });
  }

  seCoucher() {
    const k = cercleDeVie.especeDe(this),
      L = cercleDeVie.groupeDe(this).filter(x => x !== this);
    lancerGerbe(0, this.p, ['#e0a03a', '#c8642a', '#9ac05a', '#ffd98a'], 16, 0.8, 1.5, 2.6, 0.055, -0.15);
    cercleDeVie.st.mort++;
    cercleDeVie.fa.mort = (cercleDeVie.fa.mort || 0) + 1;
    this.mort = 1;
    const c = { p: this.p.clone(), t: 165, who: k, h: this.head.clone(), z: this.sc };
    betes.carcass.push(c);
    this.car = c;
    contemplation.evenement('adieu', this.p);
    Carnet.remarquer('adieu', this.p);
    const o = this.von;
    setTimeout(() => {
      o.on = 0;
    }, 7000);
    if (this.kind) this.dead = true;
    else this.succomber();
    if (k === 'stag') {
      const n = L.filter(x => x.sc > 1.1 && !x.stag).sort((a, b) => (b.male ? 1 : 0) - (a.male ? 1 : 0) || b.ag - a.ag)[0];
      if (n) {
        n.stag = true;
        n.youngT = 0;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
        mnVacant(
          'deer',
          L.filter(x => !x.fa && x.me && !x.cra && estLibrePourUneEnvie('deer', x))
            .sort((a, b) => b.ag - a.ag)
            .slice(0, 2)
        );
      }
    } else if (k === 'sheep' && this.hd.lead === this) {
      const n = L.find(x => !x.lamb);
      if (n) {
        this.hd.lead = n;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
      }
    }
  }

  ecouterLaQuestion(c, q, face) {
    const t = c.t;
    if (t < 0.5) {
      q.h = -0.2;
      return false;
    }
    if (!c.haut) face(c.lieu);
    q.h = c.haut ? -0.75 + 0.05 * Math.sin(t * 2) : -0.4;
    q.y = c.haut ? 0.5 * Math.sin(t * 1.5) : 0.12 * Math.sin(t * 2.2);
    if (this.rg) this.rg.a = Math.max(this.rg.a, 0.5);
    return t > 4.2;
  }

  mesurerLaBranche(c, dt, q, tourne) {
    const t = c.t;
    tourne(c.lieu);
    c.db = t > 0.6 && t < c.d - 1.4 && Math.sin(t * 0.8 + 0.4) > -0.55 ? 1 : 0;
    q.h = c.db ? -0.32 + 0.1 * Math.sin(t * 8) : -0.1;
    q.y = c.db ? 0.18 * Math.sin(t * 2.1) : 0;
    if (c.db && Math.random() < dt * 5) {
      _gx1.copy(this.p).addScaledVector(this.head, 0.02).normalize();
      lancerParticule(
        0,
        _gx2.copy(_gx1).multiplyScalar(Planete.rayonDuSol(_gx1) + 0.85),
        _gx1,
        rnd(-0.1, 0.1),
        -0.05,
        2.2,
        0.035,
        ecosysteme.si === 2 ? pick(['#e0a040', '#c8602c']) : pick(['#7fc24a', '#a4d86a']),
        0.25
      );
    }
    if (t > 3) regarderEnsemble.noterVu('dbbranche', this.p);
  }

  croiserLesBois(j, dt) {
    const D = j.D,
      me = this === D.a ? 0 : 1,
      o = me ? D.a : D.b;
    if (D.st === 'go') {
      this.st = 'walk';
      if (Animal.marcherVers(this, D.sp[me], 0.009, dt, Planete.convientALaMarche) || this.done || (D.go += dt) > 50) {
        this.done = false;
        this.rdy = 1;
        this.p.copy(D.sp[me]);
      }
      if (this.rdy) {
        this.moving = 0;
        Animal.orienter(this, o.p, Math.min(1, dt * 3));
      }
      return true;
    }
    this.st = 'duel';
    this.moving = 0;
    this.rdy = 0;
    if (D.st === 'face') {
      this.lw += (0.12 - this.lw) * Math.min(1, dt * 2);
      Animal.orienter(this, D.m, Math.min(1, dt * 4));
      return true;
    }
    const gap = D.gap || 0.03;
    this.p.copy(Sphere.decaler(D.m, Math.max(0.004, gap + (me ? -1 : 1) * (D.sh || 0)), D.ang + me * Math.PI, _v5b));
    Animal.orienter(this, D.m, 1);
    this.lw += (0.42 - this.lw) * Math.min(1, dt * 5);
    return true;
  }

  quitterSaMere(dt) {
    const g = this.gr_g,
      m = g.m;
    g.t += dt;
    g.tot += dt;
    if (m.dead || (g.k === 'fox' && !betes.foxes.includes(m)) || g.tot > 120) {
      grFinDepart(this);
      return false;
    }
    if (grPart(this)) {
      grLache(this);
      return false;
    }
    const V = s => {
        g.ph = s;
        g.t = 0;
      },
      marche = (q, v) => {
        this.st = 'walk';
        const r = Animal.marcherVers(this, q, v, dt, grOk);
        const f = r || this.done;
        this.done = false;
        return f;
      },
      pas = g.k === 'bear' ? 0.012 : 0.016;
    if (g.ph === 'museau') {
      if (Sphere.distance(this.p, m.p) > (g.k === 'bear' ? 0.06 : 0.034) && g.t < 14 && !g.pr) {
        marche(m.p, pas);
        return true;
      }
      if (!g.pr) {
        g.pr = 1;
        g.t = 0;
      }
      this.moving = 0;
      this.st = g.k === 'fox' ? 'sit' : 'walk';
      if (this.t !== undefined) this.t = 2;
      tournerLeCorps(this, m.p, dt, 3);
      regards.poserEn(this.p, 1, this, 2);
      grPose(this, g.k, { h: 0.1 + 0.08 * Math.sin(g.t * 2.2), y: 0.15 * Math.sin(g.t * 1.4) });
      if (g.t > 4) {
        grLache(this);
        g.q = null;
        for (let i = 0; i < 40 && !g.q; i++) {
          const q = Sphere.autourDe(this.p, 0.5, grOk, 6);
          if (q && Sphere.distance(q, m.p) > 0.3) {
            let ok = 1;
            for (let j = 1; j < 9 && ok; j++)
              if (
                !grOk(
                  _gr2
                    .copy(this.p)
                    .lerp(q, j / 9)
                    .normalize()
                )
              )
                ok = 0;
            if (ok || i > 30) g.q = q;
          }
        }
        if (!g.q) {
          grFinDepart(this);
          return false;
        }
        V('part');
      }
      return true;
    }
    if (g.ph === 'part') {
      const f = marche(g.q, pas * 0.8);
      if (Sphere.distance(this.p, m.p) > 0.15 || f || g.t > 16) {
        V('regarde');
        grandir.noter('departregard', this.p);
      }
      return true;
    }
    if (g.ph === 'regarde') {
      this.moving = 0;
      this.st = g.k === 'fox' ? 'sit' : 'walk';
      if (this.t !== undefined) this.t = 2;
      tournerLeCorps(this, m.p, dt, 2.4);
      regards.poserEn(this.p, 1, this, 2);
      grPose(this, g.k, { h: -0.2, y: 0.08 * Math.sin(g.t) });
      if (g.t > 4.2) {
        grLache(this);
        V('loin');
      }
      return true;
    }
    let f = marche(g.q, pas);
    if (f && Sphere.distance(this.p, m.p) < 0.28 && (g.nq = (g.nq || 0) + 1) < 8) {
      const q = Sphere.autourDe(this.p, 0.3, q => grOk(q) && Sphere.distance(q, m.p) > Sphere.distance(this.p, m.p) + 0.06, 30);
      if (q) {
        g.q = q;
        f = false;
      }
    }
    if (f || g.t > 45 || this.p.dot(contemplation.vc) < 0.7) {
      if (this.p.dot(contemplation.vc) < 0.8 || f) {
        grandir.noter('departloin', this.p);
        grFinDepart(this);
        return false;
      }
      if (g.t > 45) {
        grFinDepart(this);
        return false;
      }
    }
    return true;
  }
}
