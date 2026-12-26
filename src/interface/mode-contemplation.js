/* ================= Mode Contemplation : regarder vivre la planète ================= */
class Marcheur extends Animal {
  poserDromadaire(now, rdt) {
    const rest = this.st === 'rest',
      mv = this.moving;
    this.kn = (this.kn || 0) + ((rest ? 1 : 0) - (this.kn || 0)) * Math.min(1, rdt * 0.9);
    const k = this.kn;
    if (mv && this.rg) this.lp = this.rg.ph;
    const sw = mv ? Math.sin(this.lp) : 0,
      ph = this.lp || 0;
    /* l'amble : les deux pattes d'un même côté avancent ensemble ; le corps roule d'un côté à l'autre */
    const gz = this.st === 'graze',
      S = this.sc * TAILLES.camel,
      rr = gestes.etape(
        this,
        rdt,
        0.42 * S,
        {
          h: gz ? 1.22 + 0.04 * Math.sin(now * 5 + this.ph) : rest ? 0.12 + 0.06 * Math.sin(now * 0.5 + this.ph) : 0.04 * Math.sin(ph * 2),
          y: mv ? 0 : Dessin.regardVague(now, this.ph, 0.8)
        },
        3
      );
    this.rgi = rr;
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.head),
      Planete.rayonDuSol(this.vp) - k * 0.3 * S + (mv ? Math.abs(Math.cos(ph)) * 0.012 : 0),
      S,
      (gz ? 0.05 : 0) * (1 - k) + k * (0.06 + 0.02 * Math.sin(now * 0.9 + this.ph)),
      mv ? Math.sin(ph) * 0.06 : k * 0.05,
      0,
      1 + (rest ? 0.015 * Math.sin(now * 1.2 + this.ph) : 0)
    );
    return [k, sw];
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

  /* la biche fait face */
  defendreSonFaon(dt) {
    const L = alliances.L,
      d = this.def;
    if (!L || (d.t += dt) > 13 || this.adieu > 0 || this.al > 0) {
      this.def = null;
      return false;
    }
    this.st = 'walk';
    this.z3 = null;
    if (L.st === 'fuite') {
      this.moving = 0;
      Animal.orienter(this, L.p, Math.min(1, dt * 5));
      if ((d.w = (d.w || 0) + dt) > 3) this.def = null;
      return true;
    }
    this.run = 0.3;
    Animal.marcherVers(this, L.p, 0.042, dt, this.ok || Planete.convientALaCourse);
    if (this.done) {
      this.done = false;
      d.t += 0.3;
    }
    if (Sphere.distance(this.p, L.p) < 0.042) {
      L.st = 'fuite';
      L.t = 7;
      L.tg = z2Away(L, this, 0.2);
      this.run = 0;
      contemplation.evenement('mere', this.p);
      Carnet.remarquer('mere', this.p);
    }
    return true;
  }

  trembler(now) {
    return this.nais === undefined ? 0 : (1 - pfPli(this.nais)) * 0.085 * Math.sin(now * 23 + this.ph) * clamp((24 - this.nais) / 8, 0, 1);
  }

  apprendreAMarcher(dt) {
    if (this.pfg) {
      const f = this.pfg;
      if (
        f.nais === undefined ||
        f.nais > 17 ||
        f.dead ||
        this.run > 0 ||
        this.al > 0 ||
        this.adieu ||
        !contemplation.walkers.includes(f)
      ) {
        this.pfg = null;
        return false;
      }
      const d = Sphere.distance(this.p, f.p);
      if (d > 0.054) {
        this.st = 'walk';
        Animal.marcherVers(this, f.p, 0.012, dt, this.ok);
      } else {
        this.moving = 0;
        this.st = 'veille';
        pfTour(this, f.p, dt);
      }
      return true;
    }
    if (!this.fa || !this.mom) return false;
    const m = this.mom;
    if (m.dead || !contemplation.walkers.includes(m)) {
      this.mom = null;
      this.nais = undefined;
      return false;
    }
    if (this.nais !== undefined) {
      const t0 = this.nais;
      this.nais += dt;
      if (this.run > 0 || this.al > 0) {
        this.nais = undefined;
        return false;
      }
      if (!m.pfg && this.nais < 15) m.pfg = this;
      for (const t of [5.1, 9.3])
        if (t0 < t && this.nais >= t) {
          pfPoudre(this.p);
          petitesFamilles.noter('faontombe', this.p);
        }
      if (t0 < 14 && this.nais >= 14) {
        lancerGerbe(0, this.p, ['#ffe9a0', '#ffd0e0', '#ffffff'], 7, 0.4, 1.2, 1.1, 0.035, -0.2);
        petitesFamilles.noter('faondebout', this.p);
      }
      this.moving = 0;
      this.st = 'veille';
      if (this.nais > 16 && Sphere.distance(this.p, m.p) > 0.05) {
        this.st = 'walk';
        Animal.marcherVers(this, m.p, 0.006, dt, this.ok);
      }
      if (this.nais > 24) {
        this.nais = undefined;
        this.cT = rnd(8, 16);
      }
      return true;
    }
    if (Horloge.faitNuit(this.p) || this.run > 0 || this.al > 0 || m.run > 0 || m.st === 'rest' || m.duel) {
      this.cap = 0;
      return false;
    }
    /* des cabrioles autour de la mère */
    this.cT = (this.cT ?? rnd(8, 20)) - dt;
    const d = Sphere.distance(this.p, m.p);
    if (this.cap > 0) {
      this.cap -= dt;
      this.ca = (this.ca || 0) + dt * 1.15 * (this.cs || 1);
      _va.crossVectors(m.p, m.head);
      _vb
        .copy(m.p)
        .addScaledVector(m.head, 0.055 * Math.cos(this.ca))
        .addScaledVector(_va, 0.055 * Math.sin(this.ca))
        .normalize();
      this.st = 'walk';
      if (!this.ok(_vb) && this.cap > 0 && (this.cr = (this.cr || 0) + 1) < 12) {
        this.cs = -(this.cs || 1);
        this.ca += 0.5 * this.cs;
        this.moving = 0;
        return true;
      }
      if (!this.ok(_vb) || this.cap <= 0) {
        this.cap = 0;
        this.cT = rnd(16, 34);
        this.st = 'graze';
        this.t = 3;
        return true;
      }
      Animal.marcherVers(this, _pfT.copy(_vb), 0.05, dt, this.ok);
      return true;
    }
    if (d > 0.11) {
      this.st = 'walk';
      Animal.marcherVers(this, m.p, 0.017, dt, this.ok);
      return true;
    }
    if (this.cT <= 0 && d < 0.1 && !m.moving) {
      this.cap = rnd(5, 8);
      this.cr = 0;
      this.cs = Math.random() < 0.5 ? 1 : -1;
      _va.crossVectors(m.p, m.head);
      this.ca = Math.atan2(this.p.dot(_va), this.p.dot(m.head));
      petitesFamilles.noter('cabriole', this.p);
      return true;
    }
    return false;
  }

  seSerrer(dt) {
    if (!gnFroid() || this.def || this.adieu) return false;
    const G = this.hc.G;
    if (!G || !G.M || G.M.length < 3) return false;
    const j = Math.floor(clk() / DAY + 0.5 + Math.atan2(this.hc.z, this.hc.x) / TAU);
    if (G.gj !== j || !G.gc || G.M[0].p.dot(G.gc) < 0.87) {
      G.gj = j;
      const M0 = G.M.find(x => !x.fa && !x.adieu) || this;
      G.gc = Sphere.autourDe(M0.p, 0.05, q => Planete.convientAuxCerfs(q) && Planete.estLibrePourPousser(q), 30) || M0.p.clone();
      G.gh = Sphere.capAuHasard(G.gc);
      G.gv = 0;
    }
    const A = G.M.filter(x => !x.fa && !x.adieu && !x.def),
      i = A.indexOf(this);
    if (i < 0 && !this.fa) return false;
    const n = Math.max(3, A.length),
      r = i < 0 ? 0.004 : 0.026 + n * 0.0042,
      a = i < 0 ? 0 : (i * TAU) / n;
    if (Sphere.distance(this.p, G.gc) > 0.5) return false;
    Sphere.repere(G.gc);
    _na
      .copy(G.gc)
      .addScaledVector(_b1, Math.cos(a) * r)
      .addScaledVector(_b2, Math.sin(a) * r)
      .normalize();
    const d = Sphere.distance(this.p, _na);
    if (this.gnT === undefined || this.gnJ !== j) {
      this.gnT = 0;
      this.gnJ = j;
      this.gnP = 0;
    }
    if (!this.gnP && (this.gnT += dt) < 45 && d > 0.006) {
      this.st = 'walk';
      if (Animal.marcherVers(this, _na, 0.013, dt, q => Planete.altitude(q) > 0.012) || this.done) {
        this.done = false;
        if (this.gnT > 6) this.gnP = 1;
      }
      return true;
    }
    if (d < 0.012) {
      this.gnP = 2;
      _nb
        .copy(this.p)
        .sub(G.gc)
        .addScaledVector(this.p, -this.p.dot(_nb.copy(this.p).sub(G.gc)));
      if (_nb.lengthSq() > 1e-9)
        this.head
          .lerp(_nb.normalize(), Math.min(1, dt * 2))
          .addScaledVector(this.p, -this.p.dot(this.head))
          .normalize();
    } else this.gnP = this.gnP || 1;
    this.st = 'rest';
    this.moving = 0;
    if (!G.gv && A.filter(x => x.gnP === 2 && x.gnJ === j).length >= 3) {
      G.gv = 1;
      grandeNuitDHiver.noter('serres', G.gc);
    }
    return true;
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
}
class Baleine extends Animal {
  /* la baleine tourne sous les sardines en soufflant un rideau de bulles, puis monte au milieu, la gueule ouverte */
  soufflerSonFilet(dt) {
    const f = this.fi,
      S = f.S;
    f.t += dt;
    const d = Sphere.distance(this.p, S.p),
      go = (tx, sp, tn) => {
        _oa.copy(tx).addScaledVector(this.p, -this.p.dot(tx));
        if (_oa.lengthSq() > 1e-10) {
          _oa.normalize();
          const a = Math.atan2(_ob.crossVectors(this.p, this.h).dot(_oa), this.h.dot(_oa));
          Animal.faireTourner(this, clamp(a, -tn * dt, tn * dt));
          this.ro = (this.ro || 0) + (clamp(-a * 0.5, -0.5, 0.5) - (this.ro || 0)) * Math.min(1, dt * 2);
        }
        Animal.faireAvancer(this, sp, dt);
      };
    const fin = () => {
      this.fi = null;
      this.fcd = rnd(110, 170);
      this.pitch = Math.min(this.pitch, 0.3);
      this.st = 'surface';
      this.t = 6.5;
    };
    if (f.k === 'va') {
      this.r += (R - 0.62 - this.r) * dt;
      this.pitch *= 1 - Math.min(1, dt);
      go(S.p, 0.024, 1);
      if (Planete.altitude(_oa.copy(this.p).addScaledVector(this.h, 0.1).normalize()) > -0.03 || f.t > 45) {
        this.fi = null;
        this.fcd = 40;
        this.st = 'swim';
        this.t = 20;
        return;
      }
      if (d < 0.1) {
        f.k = 'filet';
        f.t = 0;
        f.a = 0;
        S.home = S.p.clone();
        f.c = S.p.clone();
        f.s = _oa.crossVectors(this.p, this.h).dot(_ob.copy(S.p).sub(this.p)) > 0 ? 1 : -1;
        ocean.st.filet++;
        contemplation.evenement('filet', S.p);
        Carnet.remarquer('filet', S.p);
        Sons.bruit('bulles', S.p);
      }
      return;
    }
    S.fear = Math.max(S.fear || 0, 1.5);
    if (f.k === 'filet') {
      f.c.lerp(S.p, dt * 0.5).normalize();
      const o = 0.088 - 0.026 * clamp(f.t / 13, 0, 1);
      Sphere.repere(f.c);
      _oc.copy(this.p).sub(f.c);
      const a = Math.atan2(_oc.dot(_b2), _oc.dot(_b1));
      go(Sphere.decaler(f.c, o, a + 0.55 * f.s, new V3()), 0.042, 2.2);
      this.r += (R - 0.5 - this.r) * dt * 1.5;
      this.pitch += (0 - this.pitch) * dt * 2;
      if ((f.b = (f.b || 0) - dt) <= 0) {
        f.b = SUR_TELEPHONE ? 0.13 : 0.075;
        ocBul(this.p, this.r + rnd(-0.05, 0.08), rnd(0.028, 0.06), '#eefaff', rnd(2.6, 3.6), 0.17, Sphere.capAuHasard(this.p), 0.0006);
        if (Math.random() < 0.3) lancerParticule(2, this.p.clone().multiplyScalar(R + 0.012), this.p, 0, 0, 1.6, 0.12, '#fff');
        if (Math.random() < 0.07) Sons.bruit('bulles', this.p);
      }
      if (f.t > 14) {
        f.k = 'monte';
        f.t = 0;
      }
      return;
    }
    /* la montée */ const k = clamp(f.t / 2.6, 0, 1.6);
    if (f.t < 1.2) go(f.c, clamp(d * 1.2, 0.01, 0.07), 5);
    this.ro *= 1 - Math.min(1, dt * 3);
    this.pitch += (-1.25 - this.pitch) * Math.min(1, dt * 2.6);
    this.r += ((k < 1 ? R - 0.75 + 0.8 * k * k : R + 0.12) - this.r) * Math.min(1, dt * 3.2);
    if (f.t > 1.7 && !f.m) {
      f.m = 1;
      let n = 0;
      while (n < 9 && bancsDePoissons.manger(f.c, 0.09)) n++;
      lancerGerbe(0, f.c, ['#ffffff', '#dff4ff', '#bfe6ff'], 26, 1, 2.6, 1.3, 0.1, 2.6);
      Sons.bruit('splash', f.c);
      Sons.bruit('spout', f.c);
      lancerParticule(2, f.c.clone().multiplyScalar(R + 0.02), f.c, 0, 0, 2.2, 0.9, '#fff');
      contemplation.evenement('filetgueule', f.c);
    }
    if (f.t > 4.2) fin();
  }

  suivreSaMere(dt) {
    const m = this.mere;
    this.sc = Math.min(0.86, this.sc + dt * 0.00055);
    if (!contemplation.whales.includes(m) || (this.sc >= 0.84 && this.p.dot(contemplation.vc) < 0.6)) {
      this.fini = 1;
      return;
    }
    this.t += dt;
    _va.crossVectors(m.p, m.h);
    const cot = Math.floor(this.t / 26) % 2 ? 1 : -1;
    this.cx = (this.cx || 0) + (cot - (this.cx || 0)) * Math.min(1, dt * 0.35);
    _vb
      .copy(m.p)
      .addScaledVector(_va, 0.062 * this.cx)
      .addScaledVector(m.h, -0.018 - 0.03 * (1 - Math.abs(this.cx)))
      .normalize();
    if (Planete.altitude(_vb) > -0.02) _vb.copy(m.p).addScaledVector(m.h, -0.075).normalize();
    const d = Sphere.distance(this.p, _vb);
    if (d > 0.4) this.p.copy(_vb);
    else if (d > 1e-5) {
      this.p.addScaledVector(_vc.copy(_vb).sub(this.p).normalize(), Math.min(d, (0.012 + d * 0.8) * dt)).normalize();
    }
    this.h
      .lerp(m.h, Math.min(1, dt * 1.2))
      .addScaledVector(this.p, -this.p.dot(this.h))
      .normalize();
    const haut = m.st === 'surface' || m.st === 'rise' || m.fi;
    const p2 = this.r;
    this.st = m.st === 'surface' ? 'surface' : 'swim';
    this.r += ((haut ? R - 0.03 : m.st === 'saut' ? R - 0.3 : Math.max(m.r + 0.22, R - 0.5)) - this.r) * Math.min(1, dt * 0.8);
    this.pitch += (clamp(((p2 - this.r) / Math.max(dt, 0.01)) * 0.8, -0.4, 0.4) - this.pitch) * Math.min(1, dt * 1.5);
    if (this.st === 'surface' && (this.so = (this.so || 1.5) - dt) <= 0) {
      this.so = 3.2;
      lancerGerbe(0, _vb.copy(this.p).addScaledVector(this.h, 0.03).normalize(), ['#ffffff', '#dff4ff'], 7, 0.14, 1.4, 1, 0.045, 1.1);
    }
  }
}
class VolDOiseaux extends Animal {
  formerLeV() {
    return !this.murm && (this.k.n === 'oies sauvages' || ecosysteme.si === 0 || ecosysteme.si === 2);
  }

  choisirSonCote(i) {
    return i % 2 ? -1 : 1;
  }

  axeDuVol(out) {
    const p = this.tree.p,
      a = (this.ph || 0) * 2.3;
    out.set(p.y, -p.x, 0.3);
    out.addScaledVector(p, -out.dot(p)).normalize();
    return out.applyAxisAngle(p, a);
  }

  /* la place d'un oiseau perché : position dans _plB, retourne l'altitude */
  chercherOuSePercher(b, rdt, now) {
    const S = Dessin.hauteurDuTronc(this.tree),
      n = this.birds.length,
      sd = this.choisirSonCote(b.i),
      k = plRang(b.i),
      m = Math.ceil(n / 2);
    this.axeDuVol(_plA);
    /* de temps en temps, le premier de la rangée se décale, et tout le monde suit */
    const c = (now * 0.11 + this.ph) % 1,
      pouss = c < 0.3 ? Math.sin(Math.min(1, Math.max(0, c * 6 - k * 0.16)) * Math.PI) * 0.028 : 0,
      L = 0.3 * S + 0.045 + k * plEsp + pouss * (sd > 0 ? 1 : 0);
    b.pl = b.pl === undefined ? L : b.pl + (L - b.pl) * Math.min(1, (rdt || 0) * 5);
    const d = Math.abs(L - b.pl);
    if (c > 0.02 && c < 0.1 && !k && n > 5 && this.tree.p.dot(contemplation.vc) > 0.98) placesDeChacun.noterVu('pousse', this.tree.p);
    _plB
      .copy(this.tree.p)
      .addScaledVector(_plA, (sd * b.pl) / R)
      .normalize();
    return Planete.rayonDuSol(this.tree.p) + 0.43 * S + 0.062 + Math.min(0.03, d * 1.4);
  }

  /* rend l'angle de l'aile ; range dans b : vf aile fermée, vu montée et descente, vt tangage */
  battreDesAiles(b, rdt, serre, sol) {
    const S = VOS[this.k.n] || VOS.hirondelles,
      sys = this.k.n === 'oies sauvages',
      dt = Math.min(0.05, rdt),
      k = (t, v) => 1 - Math.exp(-dt / t) || 0;
    if (b.vo === undefined) {
      b.vo = rnd(0, 9);
      b.vp = rnd(0, 9);
      b.va = 0.3;
      b.vf = serre ? 1 : 0;
      b.vu = b.vt = 0;
      b.vz0 = this.a || 0;
      b.vm = 0;
    }
    const ha = (this.a || 0) + (b.z || 0),
      mo = dt > 0 ? clamp((ha - b.vz0) / dt, -2, 2) : 0;
    b.vz0 = ha;
    b.vm += (mo - b.vm) * k(0.25);
    const pose = sol && !serre,
      frein = pose ? Sphere.adoucir(0.75, 0.15, this.a) : 0,
      monte = clamp(b.vm * 2.2, 0, 1),
      pres = !sol && this.a < this.alt * 0.55;
    /* le rythme : une phrase de battements, puis on laisse filer */
    b.vo += (dt / S.T) * (1 + 0.25 * Math.sin(b.ph));
    const u = b.vo % 1,
      rame =
        pres || monte > 0.35 || frein > 0.2 || (this.st === 'home' && S.pl < 0.3)
          ? 1
          : S.pl
            ? Sphere.adoucir(0, 0.1, u) * (1 - Sphere.adoucir(1 - S.pl - 0.12, 1 - S.pl, u))
            : 1;
    const cad = S.w * (1 + 0.35 * monte + 0.5 * (pres ? 1 : 0) + 0.7 * frein);
    if (sys && !pres && !frein) {
      this.vp = this.vp || 0;
      b.vp += (cad + clamp(Math.sin(this.vq - Math.ceil(b.i / 2) * 0.55 - b.vp), -1, 1) * 1.6) * dt;
    } else b.vp += cad * dt;
    const am = serre ? 0 : Math.min(0.98, S.a * (0.12 + 0.88 * rame) * (1 + 0.4 * (pres ? 1 : 0) + 0.3 * frein));
    b.va += (am - b.va) * k(0.09);
    b.vf += ((serre ? 1 : S.fe && rame < 0.3 && !pres ? 0.92 : 0) - b.vf) * k(serre ? 0.16 : 0.06);
    /* on monte quand on rame, on descend quand on file */
    const cu =
      S.fe || S.pl ? (sol ? 0 : S.fe ? 0.075 * Math.sin(TAU * (u - 0.12)) : 0.035 * Math.sin(TAU * (u - 0.1))) : 0.012 * Math.sin(b.vp + 1);
    b.vu += (cu - b.vu) * k(0.1);
    b.vt += (-0.55 * frein - (S.fe && !sol ? 0.32 * Math.cos(TAU * (u - 0.12)) : 0) - 0.25 * monte - b.vt) * k(0.14);
    const di = S.fe ? 0 : this.k.n === 'mouettes' ? 0.16 : 0.1;
    return serre ? lerp(di, -0.2, b.vf) : di * (1 - rame) + b.va * Math.sin(b.vp) + 0.22 * frein;
  }
}
const PAGE = document.documentElement.dataset.page === 'cozy' ? 'cozy' : 'game';
const chargement = { on: 0, q: null, chaud: 0, ms: 0 };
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
    setTool('look', true);
    for (const c of colonies) c.prayT = 1e9;
    for (let i = 0; i < 5; i++) this.flocks.push(czFlock(Sphere.lieuAuHasard()));
    for (let i = 0; i < CZWH; i++) {
      let q = null;
      for (let k = 0; k < 4000 && !q; k++) {
        const d = Sphere.lieuAuHasard();
        if (Planete.altitude(d) < -0.055 && !Planete.estPolaire(d)) q = d;
      }
      if (!q)
        for (let k = 0; k < 4000 && !q; k++) {
          const d = Sphere.lieuAuHasard();
          if (Planete.altitude(d) < -0.03) q = d;
        }
      if (q)
        this.whales.push(new Baleine({ p: q, h: Sphere.capAuHasard(q), st: 'swim', t: rnd(6, 20), r: R - 0.45, pitch: 0, roll: 0, id: i }));
    }
    this.troupeau('deer', Planete.convientAuxCerfs, 4, ruPre(Planete.convientAuxCerfs));
    this.troupeau('deer', Planete.convientAuxCerfs, 3);
    if (biomes.des) this.troupeau('camel', okCamel, 3, biomes.des.p);
    vieDesManchots.commencer();
    czStart2();
    this.idle = 99;
    this.poemT = 5;
    this.camT = 3;
    this.camD = 24;
    this.rbT = 25;
    this.shootT = 8;
    this.lastPoems = [];
    czBarSync();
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
    czEnd2();
    if (!keep) {
      $('czBar').hidden = true;
      $('poem').classList.remove('on');
      czApplySnd();
    }
  }

  /* --- Simulation (temps de jeu) --- */
  vivre(dt) {
    const vc = this.vc,
      day = vc.dot(directionDuSoleil) > 0.05;
    for (const f of this.flocks) {
      const night = f.murm ? f.p.dot(directionDuSoleil) < -0.3 : Horloge.faitNuit(f.p);
      if (f.st === 'fly' && night) {
        f.tree = Sphere.plusProche(
          arbres,
          f.p,
          1.2,
          t => t.amt >= 1 && !(t.fire > 0) && !z7Big(t) && !this.flocks.some(o => o !== f && o.tree === t && o.st !== 'fly')
        );
        f.st = f.tree ? 'home' : 'fly';
      }
      if (f.st === 'roost') {
        if (!f.tree || f.tree.dead || (!night && (f.rt = (f.rt || 0) - dt) <= 0)) {
          f.st = 'fly';
          for (const b of f.birds) b.pl = undefined;
          if (!night) Sons.bruit('flap', f.p);
        }
        continue;
      }
      if (f.st === 'fly' && !night && !f.murm && f.k.n !== 'oies sauvages' && f.k.n !== 'mouettes' && Math.random() < dt * 0.02) {
        const t = Sphere.plusProche(
          arbres,
          f.p,
          0.4,
          t =>
            t.amt >= 1.5 &&
            !t.sap &&
            !t.dead &&
            !(t.fire > 0) &&
            !z7Big(t) &&
            !this.flocks.some(o => o !== f && o.tree === t && o.st !== 'fly')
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
        if (_zt.lengthSq() > 1e-10)
          f.h
            .lerp(_zt.normalize(), Math.min(1, dt * 1.5))
            .addScaledVector(f.p, -f.p.dot(f.h))
            .normalize();
        Animal.faireAvancer(f, f.sp * 1.2, dt);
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
    for (const f of this.flocks) volGroupe.volGroupe(f, dt);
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
      const vk = naissances.cap(w, dt);
      w.t -= dt;
      const ahead = _zt.copy(w.p).addScaledVector(w.h, 0.12).normalize();
      if (
        w.mg
          ? Planete.altitude(ahead) > -0.018
          : Planete.altitude(ahead) > -0.035 ||
            Planete.estPolaire(ahead) ||
            (recif.on && recif.S.some(S => S.p.dot(ahead) > Math.cos(0.27))) ||
            (plongee.on && faceAuCiel.dot(ahead) > Math.cos(0.16) && confortDeVue.fol?.o !== w)
      )
        Animal.faireTourner(w, dt * 0.9);
      else Animal.faireTourner(w, Math.sin(T * 0.05 + w.id * 3) * dt * 0.08);
      Animal.faireAvancer(w, (w.st === 'surface' ? 0.006 : 0.012) * vk, dt);
      const tgR =
        w.st === 'swim'
          ? R - 0.62
          : w.st === 'rise'
            ? R - 0.1
            : w.st === 'surface'
              ? R - 0.02
              : w.st === 'dive' && w.t > 2.3
                ? R + 0.02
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
      w.r += (tgR - w.r) * Math.min(1, dt * (w.st === 'dive' ? 0.6 : 0.5));
      const tgP = w.st === 'rise' ? -0.12 : w.st === 'dive' ? (w.t > 2.3 ? 0.85 : 0.5) : w.st === 'surface' ? 0.02 * Math.sin(T * 0.8) : 0;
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
          swim: Planete.altitude(w.p) < -0.05 && Math.random() < 0.3 ? 'saut' : 'rise',
          rise: 'surface',
          surface: 'dive',
          dive: 'swim'
        }[w.st];
        w.st = n;
        w.t = { saut: 3.4, rise: 4, surface: 8, dive: 4.5, swim: rnd(22, 40) }[n];
      }
    }
    for (const e of this.walkers) {
      const night = Horloge.faitNuit(e.p);
      if (e.kind === 'peng') continue; /* la colonie a sa propre vie : pgSim */
      if (cercleDeVie.on && e.tenirSaPlace(dt)) continue;
      if (e.kind === 'deer' && !e.fa && !e.def && caracteres.tenir('deer', e, dt)) continue;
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
    czSim2(dt);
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
  dessiner(rdt) {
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
        vee = !gnd && (f.k.n === 'oies sauvages' || ecosysteme.si === 0 || ecosysteme.si === 2),
        roost = f.st === 'roost';
      f.a = f.a == null ? f.alt : f.a + ((gnd ? 0 : f.alt) - f.a) * Math.min(1, rdt * (gnd ? 0.9 : 0.6));
      const sit = gnd && f.a < 0.06;
      f.vq = (f.vq || 0) + rdt * 6.4;
      _zt.crossVectors(f.p, f.h);
      for (const b of f.birds) {
        if (bi >= MAXBI) break;
        const X = (b.x || 0) / R,
          Y = (b.y || 0) / R,
          sB = f.murm ? 0.72 : f.k.n === 'oies sauvages' ? TAILLES.goose : TAILLES.bird;
        const pos = _zb.copy(f.p).addScaledVector(f.h, X).addScaledVector(_zt, Y).normalize(),
          dv = b.dk !== undefined && b.dp ? Math.sin(Math.PI * clamp(b.dk, 0, 1)) : 0;
        if (dv) pos.lerp(b.dp, Math.min(1, dv * 1.05)).normalize();
        if (horizon.sortir(pos) && !(roost && f.tree)) continue;
        const pch = roost && f.tree && !f.murm ? f.chercherOuSePercher(b, rdt, now) : 0;
        if (pch) pos.copy(_plB);
        const r = pch
          ? pch
          : roost && f.tree
            ? Planete.rayonDuSol(f.tree.p) + Dessin.cime(f.tree) * 0.82 + (b.i % 3) * 0.05
            : (gnd ? Planete.rayonDuSol(pos) : volSol(b, czAir(pos), rdt)) +
              (sit ? 0.04 : Math.max(0.12, f.a + ((b.z || 0) + (f.murm ? 0 : b.vu || 0)) * Math.min(1, f.a / 0.5))) * (1 - dv * dv) +
              (dv ? 0.02 : 0);
        const ferme = roost || sit || (dv > 0.3 && b.dk < 0.5),
          flap = f.murm ? (ferme ? -0.2 : Math.sin(now * 13 + b.ph * 3) * 0.85) : f.battreDesAiles(b, rdt, ferme, gnd),
          fold = f.murm ? +ferme : b.vf,
          peck = sit ? Math.pow(Math.max(0, Math.sin(now * 2.2 + b.ph * 3)), 3) * 0.7 : 0;
        Dessin.repereEn(
          pos,
          pch
            ? _zh.crossVectors(f.tree.p, _plA).applyAxisAngle(f.tree.p, 0.3 * Math.sin(now * 0.5 + b.ph))
            : sit
              ? _zh.copy(f.h).addScaledVector(_zt, Math.sin(b.ph * 5) * 1.2)
              : _zh
                  .copy(f.h)
                  .multiplyScalar(f.sp * R + 0.12)
                  .addScaledVector(f.h, roost ? 0 : b.vx || 0)
                  .addScaledVector(_zt, roost ? 0 : b.vy || 0),
          r,
          sB,
          roost ? 0 : sit ? peck : dv ? (b.dk < 0.5 ? 1.1 * dv : -0.5 * dv) : -0.05 - (b.vz || 0) * 0.9 + (f.murm ? 0 : b.vt),
          roost || sit ? 0 : b.roll || 0
        );
        czBird.setMatrixAt(bi, _zM);
        czBird.setColorAt(bi, _zc.set(f.k.c));
        Dessin.aile(czBWL, bi, 1, flap, 0, fold);
        Dessin.aile(czBWR, bi, -1, flap, 0, fold);
        czBWL.setColorAt(bi, _zc.set(f.k.w));
        czBWR.setColorAt(bi, _zc);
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
      rgSet(czWhaleM, wi, -now * 1.5 + w.id * 2, w.st === 'surface' ? 0.07 : w.st === 'saut' ? 0.16 : 0.1, 0, 0);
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
      const ph = va * 9 + e.ph,
        mv = e.moving;
      if (e.kind === 'peng') continue;
      if (e.kind === 'camel') {
        if (ci >= 6) continue;
        const [k, sw] = e.poserDromadaire(now, rdt);
        gestesJustes.poserEn(czCamelM, ci, e.rgi, Math.sin(now * 2.6 + e.ph) * 0.5);
        czCamelM.setMatrixAt(ci, _zM);
        czCamelLegs(ci, k, sw);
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
    if (this.bf.length < bfWant && Math.random() < rdt * 4) {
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
      if (b.land > 0) b.land -= rdt;
      else if (b.go) fl3Seek(b, rdt);
      else {
        if (b.la < 0.1) b.fl = null;
        b.turn = (b.turn || 0) + (rnd(-1, 1) * 6 - (b.turn || 0)) * rdt;
        Animal.faireTourner(b, b.turn * rdt);
        Animal.faireAvancer(b, 0.02, rdt);
        if (Math.random() < rdt * 0.09 && Planete.altitude(b.p) > NIVEAU_DES_TERRES && !ilChaud(b.p)) {
          const f = reveries.plusProche(b.p, 0.08, 1);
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
        fl = b.la > 0.6 ? 0.35 + 0.55 * Math.max(0, Math.sin(now * 1.6 + b.ph)) : Math.sin(now * 24 + b.ph) * 1.05 + 0.25;
      Dessin.repereEn(b.p, Dessin.tourDeFace(b.p, b.h), r, (2.6 - 1.2 * vieNocturne.k) * b.k, 0, Math.sin(now * 3 + b.ph) * 0.2);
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
      czRain.children.forEach(m => (m.material.opacity = 0.55 * clamp(k, 0, 1)));
    } else czRain.visible = false;
    /* aurore australe */
    {
      const ak = czAurK();
      czAur.visible = true;
      czAur.material.opacity = 0.85;
      const P = czAur.geometry.attributes.position.array,
        Cc = czAur.geometry.attributes.color.array;
      for (let i = 0; i <= AUN; i++) {
        const a = (i / AUN) * TAU,
          cl = 0.42 + 0.05 * Math.sin(a * 3 + now * 0.25) + 0.025 * Math.sin(a * 8 - now * 0.6),
          br = ak * (0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(a * 5 + now * 0.7), 2)),
          x = Math.sin(cl) * Math.cos(a),
          y = -Math.cos(cl),
          z = Math.sin(cl) * Math.sin(a);
        for (const [j, rr, c] of [
          [0, R * 1.1, [0.15, 1, 0.45]],
          [1, R * 1.1 + 3.2 + 0.8 * Math.sin(a * 4 + now * 0.4), [0.6, 0.2, 1]]
        ]) {
          const o = (i * 2 + j) * 3,
            kk = j ? br * 0.35 : br;
          P[o] = x * rr;
          P[o + 1] = y * rr;
          P[o + 2] = z * rr;
          Cc[o] = c[0] * kk;
          Cc[o + 1] = c[1] * kk;
          Cc[o + 2] = c[2] * kk;
        }
      }
      czAur.geometry.attributes.position.needsUpdate = czAur.geometry.attributes.color.needsUpdate = true;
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
      czShoot();
    }
    czFrame2(rdt, now, vc, day);
    this.cadrer(rdt);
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
      this.nearT = arbres.filter(t => t.amt >= 1 && !t.sap && t.p.dot(vc) > Math.cos(0.35) && clW1(t) < 0.5);
    }
    const add = (n, p, r, o) => {
      if (o.snow && climats.aleatoire(p) > 0.35) return;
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
    for (const c of colonies) L.push({ k: 'village', p: c.p, d: 18, w: 1 });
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
    czPOIs2(L);
    return L.filter(o => o.k !== this.poiK);
  }

  cadrer(rdt) {
    if (heureBleue.cadrer(rdt)) return;
    cfCam(rdt);
    if (filmDeLAnnee.cadrer(rdt)) return;
    if (guideDiscret.cadrer(rdt)) return;
    if (anneeEntiere.cadrer(rdt)) return;
    regardPose.avancer(rdt);
    if (confortDeVue.fol) return;
    this.idle += rdt;
    if (!this.balade || this.idle < 12) {
      if (regardPose.o) {
        regardPose.o = null;
        this.camTg = null;
        regardPose.pause = 6;
      }
      return;
    }
    if (dansLesNuages.on || dansLesNuages.k > 0 || plongee.on || plongee.k > 0 || vieNocturne.on || vieNocturne.k > 0) return;
    if (this.camTg && this.camTg.gr && !this.camTg.vu && faceAuCiel.dot(this.camTg.p) > Math.cos(0.012) && positionDeVue.d < 13.4) {
      this.camTg.vu = 1;
      if (rsOk(faceAuCiel) && vieNocturne.entrer(rnd(26, 40), this.camTg.p.clone())) return;
    }
    if (
      this.camTg &&
      (this.camTg.k === 'recif' || this.camTg.dv) &&
      !this.camTg.vu &&
      faceAuCiel.dot(this.camTg.p) > Math.cos(0.03) &&
      positionDeVue.d < 14.5
    ) {
      this.camTg.vu = 1;
      if (Math.random() < (this.camTg.dv ? 1 : 0.75) && dvIn(rnd(28, 42), dvEau(this.camTg.p))) return;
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
        pk.fixed = ['village', 'sunset', 'aurora', 'desert'].includes(pk.k);
        if (pk.fixed) pk.p = pk.p.clone();
      }
      this.camT = rnd(26, 42);
    }
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    const tg = this.camTg && this.camTg.p;
    positionDeVue.tth = null;
    follow = false;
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
    if (!enContemplation()) return;
    regardPose.noter(k, p);
    memoireDePlanete.evenement(k);
    reconnaissanceAnimaux.evenement(k, p);
    betes.evN[k] = (betes.evN[k] || 0) + 1;
    if (p && p.dot(this.vc) < Math.cos(0.6)) return;
    if (p) regards.poserEn(p, 0.6, p, 1.8);
    this.evQ.push(k);
    balladeIrlandaise.evenement(k);
  }

  poem(txt) {
    const el = $('poem');
    el.classList.remove('on');
    setTimeout(() => {
      el.textContent = txt;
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
        $('czInfo').textContent = txt;
      }
      czBarSync();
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
    return memoireDePlanete.lire(L);
  }

  toutRaconter() {
    return petitsRiens.lire([
      ...moutons.filter(s => s.alive).map(s => ({ k: 'sheep', p: s.p, t: `${s.name} ${NOW[s.act] || 'rêvasse'}` })),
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
      ...czLook2()
    ]);
  }

  toucher(p, touch, sx, sy) {
    if (dansLesNuages.on) {
      dansLesNuages.taper(sx, sy);
      return;
    }
    const sol = Planete.altitude(p) > NIVEAU_DES_TERRES || Planete.estGelee(p);
    czPoke();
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
        czTip(b.t, sx, sy);
        if (!Sons.voix(vxDe(b.k), b.p, b.t, 1.15)) Sons.bruit('soin', p);
        if (b.k) Carnet.inscrire(b.k);
        Regard.suivre(b);
      }
      return;
    }
    if (vieNocturne.on) best = null;
    if (cielDeNuit.k > 0.35 && sgCiel(sx, sy)) return;
    if (best) {
      czTip(best.t, sx, sy);
      if (!Sons.voix(vxDe(best.k), best.p, best.t, 1.15)) Sons.bruit('chime', p);
      else musique.n[vxDe(best.k)] = sortieAudio.ctx.currentTime + 4;
      if (best.k) Carnet.inscrire(best.k);
      Regard.suivre(best);
      return;
    }
    Regard.suivre(null);
    if (dansLesNuages.taper(sx, sy)) return;
    if (Planete.estMouille(p, 0.008)) {
      ruTap(p);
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
const enContemplation = () => mode === 'cozy';
const _air = new V3();
/* en vol, on survole les crêtes au lieu d'épouser la falaise */
const czAir = p => {
  let h = Math.max(Planete.altitude(p), 0);
  if (!relief.on) return R * (1 + h);
  let m = h;
  for (let k = 0; k < 4; k++) {
    _air.copy(p);
    if (k < 2) _air.x += k ? 0.07 : -0.07;
    else _air.z += k > 2 ? 0.07 : -0.07;
    m += Math.max(0, Planete.altitude(_air.normalize()));
  }
  return R * (1 + Math.max(h, m / 5));
};
const _zM = new THREE.Matrix4(),
  _zR = new THREE.Matrix4(),
  _zW = new THREE.Matrix4(),
  _zE = new THREE.Euler(),
  _zx = new V3(),
  _zy = new V3(),
  _zz = new V3(),
  _zp = new V3(),
  _zS = new V3(),
  _zt = new V3(),
  _zb = new V3(),
  _zh = new V3(),
  _zc = new THREE.Color();
/* le corps suit le cap à une vitesse de bête : un demi-tour prend une demi-seconde, il ne saute plus d'une image à l'autre */
let czIm = 0,
  czImDt = 0;
const TOUR = 7,
  _tr = new V3();

let _tilt = 0;

/* --- Modèles --- */
const czBirdGeo = Forme.assembler([
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 0.8, 0.7, 1.7)],
  [Forme.sphere(0.036, 8, 6), '#ffffff', Forme.placeSimple(0, 0.02, 0.08)],
  [Forme.cone(0.012, 0.04, 5), '#f2a922', Forme.placeSimple(0, 0.018, 0.125, 1, 1, 1, Math.PI / 2)],
  [Forme.boite(0.05, 0.008, 0.07), '#ffffff', Forme.placeSimple(0, 0, -0.1)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(0.024, 0.03, 0.1)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(-0.024, 0.03, 0.1)]
]);
const czFishGeo = Forme.assembler([
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 0.45, 0.6, 1.25)],
  [Forme.cone(0.035, 0.06, 4), '#ffffff', Forme.placeSimple(0, 0, -0.085, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(0.018, 0.01, 0.04)],
  [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(-0.018, 0.01, 0.04)]
]);
const WHC = '#4d6680';
const czWhaleGeo = Forme.assembler([
  [Forme.sphere(0.5, 16, 12), WHC, Forme.placeSimple(0, 0, 0.08, 0.98, 0.64, 1.75)],
  [Forme.sphere(0.42, 14, 10), '#c9d6df', Forme.placeSimple(0, -0.13, 0.2, 0.9, 0.44, 1.7)],
  [Forme.cone(0.3, 0.95, 10), WHC, Forme.placeSimple(0, 0.02, -0.78, 1, 1, 0.62, -Math.PI / 2)],
  ...[1, -1].map(k => [Forme.sphere(0.26, 10, 6), WHC, Forme.placeSimple(k * 0.25, 0.03, -1.27, 1.12, 0.13, 0.5, 0, k * 0.5)]),
  ...[1, -1].map(k => [Forme.sphere(0.24, 9, 6), WHC, Forme.placeSimple(k * 0.56, -0.15, 0.3, 1.25, 0.13, 0.46, 0, k * 0.5)]),
  [Forme.cone(0.07, 0.15, 5), WHC, Forme.placeSimple(0, 0.3, -0.38, 0.5, 1, 1.5, -0.5)],
  ...[-0.16, -0.055, 0.055, 0.16].map(x => [
    Forme.boite(0.012, 0.012, 0.62),
    '#9fb2bf',
    Forme.placeSimple(x, -0.305 + Math.abs(x) * 0.16, 0.46)
  ]),
  [Forme.sphere(0.05, 6, 5), '#111111', Forme.placeSimple(0.385, 0.02, 0.56)],
  [Forme.sphere(0.05, 6, 5), '#111111', Forme.placeSimple(-0.385, 0.02, 0.56)]
]);
const DEC = '#b07a45',
  DEB = '#f3e4cc',
  DED = '#5a3a20';
const czDeerGeo = Forme.assembler([
  [Forme.sphere(0.13, 10, 8), DEC, Forme.placeSimple(0, 0.36, 0, 0.85, 0.8, 1.6)],
  [Forme.sphere(0.08, 8, 6), DEB, Forme.placeSimple(0, 0.33, -0.17, 0.8, 0.7, 0.5)],
  [Forme.cylindre(0.035, 0.05, 0.24, 6), DEC, Forme.placeSimple(0, 0.5, 0.17, 1, 1, 1, 0.55)],
  [Forme.sphere(0.06, 8, 6), DEC, Forme.placeSimple(0, 0.61, 0.25, 0.8, 0.85, 1.35)],
  [Forme.sphere(0.018, 5, 4), '#222222', Forme.placeSimple(0, 0.6, 0.33)],
  [Forme.cone(0.025, 0.07, 5), DEC, Forme.placeSimple(0.045, 0.68, 0.22)],
  [Forme.cone(0.025, 0.07, 5), DEC, Forme.placeSimple(-0.045, 0.68, 0.22)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.placeSimple(0.038, 0.63, 0.29)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.placeSimple(-0.038, 0.63, 0.29)],
  [Forme.sphere(0.025, 5, 4), DEB, Forme.placeSimple(0, 0.42, -0.23)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(0.06, 0.15, 0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(-0.06, 0.15, 0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(0.06, 0.15, -0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(-0.06, 0.15, -0.13)]
]);
const ANT = '#efe1bf';
const czAntGeo = Forme.assembler([
  [Forme.cylindre(0.009, 0.009, 0.16, 4), ANT, Forme.placeSimple(0.05, 0.74, 0.2, 1, 1, 1, -0.35)],
  [Forme.cylindre(0.009, 0.009, 0.16, 4), ANT, Forme.placeSimple(-0.05, 0.74, 0.2, 1, 1, 1, -0.35)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(0.05, 0.76, 0.26, 1, 1, 1, 0.6)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(-0.05, 0.76, 0.26, 1, 1, 1, 0.6)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(0.05, 0.81, 0.16, 1, 1, 1, -0.9)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(-0.05, 0.81, 0.16, 1, 1, 1, -0.9)]
]);
const CAM = '#d9a95f';
const CAMD = '#c4904c',
  CAML = '#ecc98f',
  CAMK = '#8a6232';
/* le dromadaire : une bosse, un long cou en S, des genoux calleux, de larges pieds ; les pattes sont à part pour l'amble */
const czCamelGeo = Forme.assembler([
  [Forme.sphere(0.15, 12, 9), CAM, Forme.placeSimple(0, 0.5, 0, 0.82, 0.72, 1.55)],
  [Forme.sphere(0.13, 10, 8), CAML, Forme.placeSimple(0, 0.45, 0.01, 0.74, 0.5, 1.35)],
  [Forme.sphere(0.12, 12, 9), CAM, Forme.placeSimple(0, 0.63, -0.03, 0.95, 1.05, 1.25)],
  [Forme.sphere(0.07, 10, 8), CAMD, Forme.placeSimple(0, 0.73, -0.03, 1, 0.7, 1.3)],
  [Forme.sphere(0.075, 8, 6), CAM, Forme.placeSimple(0, 0.5, 0.19, 1, 1, 1.1)],
  [Forme.cylindre(0.04, 0.05, 0.2, 7), CAM, Forme.placeSimple(0, 0.52, 0.29, 1, 1, 1, 1.15)],
  [Forme.cylindre(0.032, 0.04, 0.26, 7), CAM, Forme.placeSimple(0, 0.66, 0.4, 1, 1, 1, -0.25)],
  [Forme.sphere(0.03, 6, 5), CAML, Forme.placeSimple(0, 0.5, 0.34, 1.2, 1.4, 1)],
  [Forme.sphere(0.06, 10, 8), CAM, Forme.placeSimple(0, 0.81, 0.45, 0.85, 0.8, 1.35)],
  [Forme.sphere(0.042, 8, 6), CAML, Forme.placeSimple(0, 0.785, 0.53, 0.95, 0.85, 1.1)],
  [Forme.boite(0.05, 0.012, 0.03), CAMK, Forme.placeSimple(0, 0.762, 0.555)],
  [Forme.sphere(0.008, 5, 4), '#3a2a1a', Forme.placeSimple(0.016, 0.8, 0.565)],
  [Forme.sphere(0.008, 5, 4), '#3a2a1a', Forme.placeSimple(-0.016, 0.8, 0.565)],
  [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.placeSimple(0.04, 0.835, 0.475)],
  [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.placeSimple(-0.04, 0.835, 0.475)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(0.047, 0.836, 0.484)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(-0.047, 0.836, 0.484)],
  [Forme.boite(0.03, 0.008, 0.025), CAMD, Forme.placeSimple(0.042, 0.85, 0.476, 1, 1, 1, 0.2)],
  [Forme.boite(0.03, 0.008, 0.025), CAMD, Forme.placeSimple(-0.042, 0.85, 0.476, 1, 1, 1, 0.2)],
  [Forme.cone(0.014, 0.035, 5), CAMD, Forme.placeSimple(0.04, 0.87, 0.42, 1, 1, 1, -0.4)],
  [Forme.cone(0.014, 0.035, 5), CAMD, Forme.placeSimple(-0.04, 0.87, 0.42, 1, 1, 1, -0.4)],
  [Forme.sphere(0.035, 8, 6), CAMD, Forme.placeSimple(0, 0.855, 0.43, 1, 0.6, 1)],
  [Forme.cylindre(0.009, 0.006, 0.2, 4), CAM, Forme.placeSimple(0, 0.44, -0.25, 1, 1, 1, -0.35)],
  [Forme.sphere(0.02, 6, 5), CAMK, Forme.placeSimple(0, 0.335, -0.212, 1, 1.6, 1)]
]);
/* une patte : la hanche à l'origine, le pied en bas */
const czCamelLegGeo = Forme.assembler([
  [Forme.cylindre(0.036, 0.028, 0.22, 6), CAM, Forme.placeSimple(0, -0.1, 0)],
  [Forme.sphere(0.03, 6, 5), CAMD, Forme.placeSimple(0, -0.215, 0.006, 1, 1, 1)],
  [Forme.cylindre(0.023, 0.02, 0.18, 6), CAML, Forme.placeSimple(0, -0.31, 0)],
  [Forme.sphere(0.036, 8, 6), CAMK, Forme.placeSimple(0, -0.4, 0.01, 1.1, 0.4, 1.35)]
]);
const PGB = '#22252e',
  PGO = '#f2a922';
const czPengGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), PGB, Forme.placeSimple(0, 0.14, 0, 0.9, 1.4, 0.85)],
  [Forme.sphere(0.075, 10, 8), '#ffffff', Forme.placeSimple(0, 0.13, 0.028, 0.85, 1.25, 0.75)],
  [Forme.sphere(0.06, 8, 6), PGB, Forme.placeSimple(0, 0.29, 0)],
  [Forme.cone(0.015, 0.05, 5), PGO, Forme.placeSimple(0, 0.285, 0.075, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.011, 5, 4), '#ffffff', Forme.placeSimple(0.026, 0.31, 0.045)],
  [Forme.sphere(0.011, 5, 4), '#ffffff', Forme.placeSimple(-0.026, 0.31, 0.045)],
  [Forme.boite(0.04, 0.01, 0.05), PGO, Forme.placeSimple(0.032, 0.005, 0.03)],
  [Forme.boite(0.04, 0.01, 0.05), PGO, Forme.placeSimple(-0.032, 0.005, 0.03)],
  [Forme.boite(0.015, 0.11, 0.05), PGB, Forme.placeSimple(0.083, 0.16, 0)],
  [Forme.boite(0.015, 0.11, 0.05), PGB, Forme.placeSimple(-0.083, 0.16, 0)]
]);
const czBfBody = Forme.assembler([
  [Forme.cylindre(0.0045, 0.006, 0.062, 6), '#2b2320', Forme.placeSimple(0, 0, 0, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.008, 6, 5), '#2b2320', Forme.placeSimple(0, 0.001, 0.034)],
  [Forme.cylindre(0.0012, 0.0012, 0.034, 3), '#2b2320', Forme.placeSimple(0.005, 0.011, 0.05, 1, 1, 1, 0.95)],
  [Forme.cylindre(0.0012, 0.0012, 0.034, 3), '#2b2320', Forme.placeSimple(-0.005, 0.011, 0.05, 1, 1, 1, 0.95)]
]);
const MAXBI = 100,
  MAXFI = 10,
  CZWH = 2,
  MAXWK = 14,
  MAXBF = 26,
  MAXFF = 60,
  MAXDP = 220,
  MAXMI = 40;

const czBird = Forme.enNombre(czBirdGeo, MAXBI),
  czBWL = Forme.enNombre(Forme.assembler([[Forme.boite(0.16, 0.008, 0.065), '#ffffff', Forme.placeSimple(0.08, 0, 0)]]), MAXBI),
  czBWR = Forme.enNombre(Forme.assembler([[Forme.boite(0.16, 0.008, 0.065), '#ffffff', Forme.placeSimple(-0.08, 0, 0)]]), MAXBI);
const czFishM = Forme.enNombre(czFishGeo, MAXFI),
  czWhaleM = Forme.enNombre(czWhaleGeo, CZWH + 1),
  czDeerM = Forme.enNombre(czDeerGeo, MAXWK),
  czAntM = Forme.enNombre(czAntGeo, MAXWK),
  czCamelM = Forme.enNombre(czCamelGeo, 6),
  czPengM = Forme.enNombre(czPengGeo, 12);
const czBfM = Forme.enNombre(czBfBody, MAXBF),
  bfWing = side =>
    Forme.assembler([
      [Forme.cylindre(0.034, 0.034, 0.002, 10), '#3a2620', Forme.placeSimple(side * 0.035, 0, 0.014, 1.05, 1, 0.86)],
      [Forme.cylindre(0.028, 0.028, 0.0034, 10), '#ffffff', Forme.placeSimple(side * 0.033, 0, 0.013, 1.05, 1, 0.82)],
      [Forme.cylindre(0.006, 0.006, 0.0044, 6), '#3a2620', Forme.placeSimple(side * 0.044, 0, 0.018)],
      [Forme.cylindre(0.025, 0.025, 0.002, 10), '#3a2620', Forme.placeSimple(side * 0.023, 0, -0.026)],
      [Forme.cylindre(0.02, 0.02, 0.0034, 10), '#ffffff', Forme.placeSimple(side * 0.022, 0, -0.025)]
    ]);
const czBfL = Forme.enNombre(bfWing(1), MAXBF, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide })),
  czBfR = Forme.enNombre(bfWing(-1), MAXBF, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide }));
const czDriftM = Forme.enNombre(
  new THREE.PlaneGeometry(1, 0.72),
  MAXDP,
  new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })
);
for (const [m, n, th] of [
  [czBird, MAXBI, 0.01],
  [czWhaleM, CZWH, 0.03],
  [czDeerM, MAXWK, 0.016],
  [czCamelM, 6, 0.016],
  [czPengM, 12, 0.014],
  [czFishM, MAXFI, 0.01]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const czCamLeg = [0, 1, 2, 3].map(() => Forme.enNombre(czCamelLegGeo, 6));
for (const m of czCamLeg) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(0.012), 6);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const CAMHIP = [
  [0.075, 0.14],
  [-0.075, 0.14],
  [0.075, -0.15],
  [-0.075, -0.15]
];

function czCamelLegs(ci, k, sw) {
  for (let l = 0; l < 4; l++) {
    const [x, z] = CAMHIP[l],
      side = x > 0 ? 1 : -1,
      a = sw * 0.42 * side * (1 - k);
    _zW.makeTranslation(x, 0.42, z).multiply(_zR.makeRotationX(a + k * (l < 2 ? 1.5 : -1.5)));
    if (k > 0.01) _zW.multiply(_zR.makeScale(1, 1 - k * 0.45, 1));
    czCamLeg[l].setMatrixAt(ci, _zR.multiplyMatrices(_zM, _zW));
  }
}
function czPoints(n, size, blend) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setDrawRange(0, 0);
  const p = new THREE.Points(
    g,
    new THREE.PointsMaterial({
      size,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      ...(blend ? { blending: blend } : LUEUR)
    })
  );
  p.frustumCulled = false;
  scene.add(p);
  return p;
}
const czFF = czPoints(MAXFF, 0.62),
  czMist = czPoints(MAXMI, 2.2);
/* arc-en-ciel : sept demi-anneaux */
const czRain = new THREE.Group();
czRain.visible = false;
scene.add(czRain);
['#ff5a5a', '#ff9f43', '#ffe35a', '#6fdc6f', '#5ab4ff', '#6a6aff', '#b07aff'].forEach((c, i) => {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(2.6 - i * 0.09, 0.05, 5, 56, Math.PI),
    new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })
  );
  czRain.add(m);
});
/* aurore australe : un ruban ondulant autour du pôle Sud, toujours dans la nuit */
const AUN = 110,
  czAur = (() => {
    const g = new THREE.BufferGeometry(),
      pos = new Float32Array((AUN + 1) * 2 * 3),
      colA = new Float32Array((AUN + 1) * 2 * 3),
      idx = [];
    for (let i = 0; i < AUN; i++) {
      const a = i * 2,
        b = a + 1,
        c = a + 2,
        d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
    g.setIndex(idx);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        ...LUEUR
      })
    );
    m.frustumCulled = false;
    m.visible = false;
    scene.add(m);
    return m;
  })();

/* --- Peuplement --- */
const BIRDK = [
  { n: 'hirondelles', c: '#3a4a7a', w: '#2c3a66' },
  { n: 'mouettes', c: '#f4f4f4', w: '#d9dde4' },
  { n: 'moineaux', c: '#a5754a', w: '#7f5634' },
  { n: 'oies sauvages', c: '#9a958a', w: '#6f6a60' },
  { n: 'flamants', c: '#f59ab5', w: '#e07090' }
];
function czFlock(p) {
  const k = pick(BIRDK),
    n = k.n === 'oies sauvages' ? 9 : Math.floor(rnd(5, 9));
  return new VolDOiseaux({
    p: p.clone(),
    h: Sphere.capAuHasard(p),
    alt: rnd(1.3, 2.1),
    sp: rnd(0.035, 0.05),
    n,
    k,
    st: 'fly',
    tree: null,
    ph: rnd(0, 9),
    turn: 0,
    birds: Array.from({ length: n }, (_, i) => {
      const r = 0.0135 * Math.sqrt(i + 0.4),
        a = i * 2.4 + rnd(-0.25, 0.25);
      return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, ph: rnd(0, 9), i };
    })
  });
}
/* ---- Vol en groupe, d'après les « boids » de Craig Reynolds (1987) ----
   Chaque oiseau ne regarde que ses voisins (rayon rN) et additionne quelques règles pondérées :
   sep = s'écarter des trop proches (rayon rS), ali = prendre leur vitesse, coh = aller vers leur centre,
   goal = rejoindre le vol (ou sa place dans le V), noise = fantaisie, flee = fuir l'aigle. */
class VolGroupe {
  libre = { sep: 1.6, ali: 1.0, coh: 0.8, goal: 0.5, noise: 0.35, flee: 2, rN: 0.6, rS: 0.17, vmax: 0.32 };
  vee = { sep: 0.8, ali: 1.0, coh: 0, goal: 2.4, noise: 0.05, flee: 2, rN: 0.5, rS: 0.12, vmax: 0.4 };
  murm = { sep: 5, ali: 1.6, coh: 0.7, goal: 0.45, noise: 0.6, flee: 6, rN: 0.75, rS: 0.36, vmax: 0.9 };
  pose = { sep: 0.6, ali: 0.2, coh: 0, goal: 2.6, noise: 0, flee: 0, rN: 0.3, rS: 0.13, vmax: 0.4 };

  volGroupe(f, dt) {
    const air = f.st === 'fly' || f.st === 'home',
      W = !air ? this.pose : f.murm ? this.murm : f.formerLeV() ? this.vee : this.libre,
      B = f.birds,
      n = B.length,
      rN2 = W.rN * W.rN,
      damp = Math.max(0, 1 - dt * 0.5);
    f.bt = (f.bt || rnd(0, 50)) + dt;
    let E = null;
    if (air && betes.eagle && W.flee && betes.eagle.p.dot(f.p) > Math.cos(0.14)) {
      _bo.crossVectors(f.p, f.h);
      const d = betes.eagle.p;
      E = [d.dot(f.h) * R, d.dot(_bo) * R, (betes.eagle.alt || 0) - f.alt];
    }
    if (air && f.fc) {
      _bo.crossVectors(f.p, f.h);
      E = [f.fc.p.dot(f.h) * R, f.fc.p.dot(_bo) * R, f.fc.y - czAir(f.p) - f.alt];
    }
    /* le point que la murmuration poursuit : une boucle qui ne se répète jamais tout à fait */
    const lx = Math.sin(f.bt * 0.43) * 1.1 + Math.sin(f.bt * 0.17) * 0.4,
      ly = Math.sin(f.bt * 0.31 + 1) * 1.1,
      lz = Math.sin(f.bt * 0.53 + 2) * 0.35;
    for (const b of B)
      if (b.x === undefined) {
        b.x = b.dx * R;
        b.y = b.dy * R;
        b.z = 0;
        b.vx = b.vy = b.vz = b.nx = b.ny = b.nz = b.roll = 0;
      }
    for (let i = 0; i < n; i++) {
      const b = B[i];
      let sx = 0,
        sy = 0,
        sz = 0,
        ax = 0,
        ay = 0,
        az = 0,
        cx = 0,
        cy = 0,
        cz = 0,
        m = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const o = B[j],
          dx = o.x - b.x,
          dy = o.y - b.y,
          dz = o.z - b.z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > rN2) continue;
        m++;
        ax += o.vx;
        ay += o.vy;
        az += o.vz;
        cx += dx;
        cy += dy;
        cz += dz;
        if (d2 < W.rS * W.rS) {
          const d = Math.sqrt(d2) + 1e-4,
            k = (W.rS - d) / (W.rS * d);
          sx -= dx * k;
          sy -= dy * k;
          sz -= dz * k;
        }
      }
      let fx = sx * W.sep,
        fy = sy * W.sep,
        fz = sz * W.sep;
      if (m) {
        fx += (ax / m - b.vx) * W.ali + (cx / m) * W.coh;
        fy += (ay / m - b.vy) * W.ali + (cy / m) * W.coh;
        fz += (az / m - b.vz) * W.ali + (cz / m) * W.coh;
      }
      let gx = 0,
        gy = 0,
        gz = 0;
      if (!air) {
        const q = f.st === 'roost' ? 0.5 : 1;
        gx = b.dx * R * q;
        gy = b.dy * R * q;
      } else if (f.murm) {
        gx = lx;
        gy = ly;
        gz = lz;
      } else if (W === this.vee) {
        const k = Math.ceil(b.i / 2),
          sg = b.i % 2 ? 1 : -1;
        gx = -k * 0.18;
        gy = sg * k * 0.16;
      }
      fx += (gx - b.x) * W.goal;
      fy += (gy - b.y) * W.goal;
      fz += (gz - b.z) * W.goal * 1.6;
      b.nx += (rnd(-1, 1) * 2.2 - b.nx) * Math.min(1, dt * 2);
      b.ny += (rnd(-1, 1) * 2.2 - b.ny) * Math.min(1, dt * 2);
      b.nz += (rnd(-1, 1) - b.nz) * Math.min(1, dt * 2);
      fx += b.nx * W.noise;
      fy += b.ny * W.noise;
      fz += b.nz * W.noise * 0.5;
      if (E) {
        const dx = b.x - E[0],
          dy = b.y - E[1],
          dz = b.z - E[2],
          d = Math.hypot(dx, dy, dz) + 1e-3;
        if (d < 0.9) {
          const k = (W.flee * (1 - d / 0.9)) / d;
          fx += dx * k;
          fy += dy * k;
          fz += dz * k * 0.5;
        }
      }
      b.vx = (b.vx + fx * dt) * damp;
      b.vy = (b.vy + fy * dt) * damp;
      b.vz = (b.vz + fz * dt) * damp;
      const v = Math.hypot(b.vx, b.vy, b.vz);
      if (v > W.vmax) {
        const k = W.vmax / v;
        b.vx *= k;
        b.vy *= k;
        b.vz *= k;
      }
      b.fy = fy;
    }
    for (const b of B) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.roll += (clamp(-b.fy * 0.9, -0.75, 0.75) - b.roll) * Math.min(1, dt * 4);
    }
  }
}
const volGroupe = new VolGroupe();

const _bo = new V3();

const okCamel = q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES;

function czCtx() {
  const vc = contemplation.vc,
    d = vc.dot(directionDuSoleil),
    d2 = vc.dot(_zt.copy(sunAt(T + 3))),
    rising = d2 > d;
  const tod = d > 0.2 ? 'jour' : d < -0.2 ? 'nuit' : rising ? 'aube' : 'crépuscule',
    h = Planete.altitude(vc);
  const C = {
    tod,
    aube: tod === 'aube',
    jour: tod === 'jour',
    crep: tod === 'crépuscule',
    nuit: tod === 'nuit',
    si: ecosysteme.si,
    spring: ecosysteme.si === 0,
    summer: ecosysteme.si === 1,
    autumn: ecosysteme.si === 2,
    winter: ecosysteme.si === 3,
    rain: averses.some(s => s.raining && s.p.dot(vc) > Math.cos(0.5)),
    snow: ecosysteme.snow > 0.3 && climats.aleatoire(vc) < 0.5,
    sea: h < 0,
    desert: Planete.estDesert(vc),
    polar: Planete.estPolaire(vc),
    mountain: h > 0.12,
    forest: h > 0.02 && h < 0.12 && Planete.bruitDeForet(vc) > 0.08,
    village: colonies.some(c => c.p.dot(vc) > Math.cos(0.3)),
    mist: contemplation.mist.length > 8,
    rainbow: !!contemplation.rb,
    aurora: Math.max(czAurK() * (vc.y < -0.6 ? 1 : 0), grandeNuitDHiver.on ? grandeNuitDHiver.auroreIci(vc) : 0),
    ff: contemplation.ff.length > 6,
    bf: contemplation.bf.length > 3,
    whale: contemplation.whales.some(w => w.p.dot(vc) > Math.cos(0.45)),
    birds: contemplation.flocks.some(f => f.st === 'fly' && f.p.dot(vc) > Math.cos(0.5)),
    vee: contemplation.flocks.some(f => f.p.dot(vc) > Math.cos(0.5) && (ecosysteme.si === 0 || ecosysteme.si === 2)),
    deer: contemplation.walkers.some(e => e.kind === 'deer' && e.p.dot(vc) > Math.cos(0.35)),
    peng: contemplation.walkers.some(e => e.kind === 'peng' && e.p.dot(vc) > Math.cos(0.4)),
    camel: contemplation.walkers.some(e => e.kind === 'camel' && e.p.dot(vc) > Math.cos(0.4)),
    sheep: moutons.some(s => s.alive && s.p.dot(vc) > Math.cos(0.3)),
    stormy: averses.some(s => s.p.dot(vc) > Math.cos(0.5))
  };
  if (climats.aleatoire(vc) > 0.5) C.winter = C.autumn = C.spring = C.summer = false;
  czCtx2(C, vc);
  contemplation.C = C;
  return C;
}
const czAurK = () => (0.5 + 0.5 * Math.sin(performance.now() / 9000)) * (ecosysteme.si === 3 ? 1 : ecosysteme.si === 1 ? 0.55 : 0.8);

/* ---- Lucioles synchrones, d'après Mirollo et Strogatz (1990) ----
   Chaque luciole est une petite horloge (phase phi, de 0 à 1). Arrivée à 1, elle luit et repart à 0 ; ses voisines qui voient
   l'éclair avancent un peu la leur (eps), et leur rythme glisse vers le sien (adapt). Personne ne dirige, et tout le pré finit par clignoter ensemble. */
const FFS = { period: [1.9, 2.3], eps: 0.08, see: 0.15, refr: 0.5, adapt: 0.1 };

function czShoot() {
  const el = $('shoot'),
    x0 = rnd(0.1, 0.7) * innerWidth,
    y0 = rnd(0.05, 0.35) * innerHeight,
    a = rnd(15, 40),
    L = rnd(180, 320),
    rad = (a * Math.PI) / 180;
  el.animate(
    [
      { transform: `translate(${x0}px,${y0}px) rotate(${a}deg)`, opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: `translate(${x0 + Math.cos(rad) * L}px,${y0 + Math.sin(rad) * L}px) rotate(${a}deg)`, opacity: 0 }
    ],
    { duration: 1300, easing: 'ease-out' }
  );
  Sons.bruit('shoot');
  Carnet.inscrire('shoot');
  if (Math.random() < 0.5) contemplation.evenement('shoot');
}

function czPoke() {
  contemplation.idle = 0;
}
/* --- Poèmes --- */
const HAIKUS = [
  ['spring', 'Le printemps dénoue les bourgeons, un à un, sans se presser.'],
  ['spring', 'Une odeur d’herbe neuve monte de la vallée.'],
  ['spring', 'Les agneaux découvrent que le monde est grand.'],
  ['spring', 'Tout recommence, comme si c’était la première fois.'],
  ['summer', 'L’été s’étire. Même les nuages prennent leur temps.'],
  ['summer', 'Le soleil chauffe les pierres ; les moutons cherchent l’ombre.'],
  ['summer', 'Un bourdonnement doux : la planète ronronne.'],
  ['autumn', 'Les feuilles tombent sans bruit, et c’est très bien ainsi.'],
  ['autumn', 'L’automne repeint les forêts avec ce qu’il lui reste d’or.'],
  ['autumn', 'Le vent emporte une feuille, puis une autre. Il collectionne.'],
  ['winter', 'La neige efface les chemins. On en tracera d’autres.'],
  ['winter', 'L’hiver retient son souffle. Tout attend, tranquille.'],
  ['winter', 'Sous la neige, l’herbe rêve déjà du printemps.'],
  ['aube', 'L’aube pose une lumière rose sur les collines.'],
  ['aube', 'Le jour se lève doucement, sans réveiller personne.'],
  ['aube', 'Les premiers oiseaux essaient leur voix.'],
  ['jour', 'Rien ne presse. La planète tourne toute seule.'],
  ['jour', 'Un nuage passe. On le regarde passer.'],
  ['crep', 'Le soleil s’en va et laisse le ciel tout orange derrière lui.'],
  ['crep', 'À l’heure où les ombres s’allongent, les moutons se serrent les uns contre les autres.'],
  ['crep', 'Le soir tombe comme une couverture.'],
  ['nuit', 'La nuit allume ses étoiles une à une.'],
  ['nuit', 'Tout dort. Sauf la lune, qui veille.'],
  ['nuit', 'Dans le noir, la planète respire lentement.'],
  ['rain', 'La pluie tambourine doucement sur les feuilles.'],
  ['rain', 'Les nuages ont bu la mer ; ils la rendent aux montagnes.'],
  ['rain', 'Chaque goutte retourne à la mer, par un long détour.'],
  ['mist', 'La mer s’évapore en silence et devient nuage.'],
  ['stormy', 'Un nuage gonflé d’eau cherche une montagne où se poser.'],
  ['snow', 'Les flocons tombent comme des pensées légères.'],
  ['rainbow', 'Un arc-en-ciel : la pluie dit merci au soleil.'],
  ['rainbow', 'Sept couleurs, juste le temps d’un soupir.'],
  ['aurora', 'Au pôle, le ciel danse en vert et en violet.'],
  ['aurora', 'Une aurore ondule, comme un rideau que personne ne tire.'],
  ['whale', 'Une baleine remonte respirer. Elle a tout son temps.'],
  ['whale', 'Le chant des baleines traverse la mer comme une berceuse.'],
  ['vee', 'Les oiseaux dessinent un V dans le ciel : ils savent où aller.'],
  ['birds', 'Un vol d’oiseaux passe, et le ciel paraît plus grand.'],
  ['ff', 'Les lucioles s’allument comme de petites lanternes.'],
  ['bf', 'Un papillon hésite entre deux fleurs. Il a raison : elles sont belles.'],
  ['deer', 'Une biche lève la tête, écoute, puis se remet à brouter.'],
  ['peng', 'Sur la banquise, les manchots se dandinent sans but précis.'],
  ['camel', 'Dans le désert, les dromadaires marchent au rythme du sable.'],
  ['sea', 'La mer berce la planète, vague après vague.'],
  ['desert', 'Le désert garde la chaleur du jour comme un secret.'],
  ['forest', 'La forêt chuchote. Personne ne sait ce qu’elle dit.'],
  ['mountain', 'Les montagnes attrapent les nuages au passage.'],
  ['village', 'Au village, quelqu’un bêle une chanson.'],
  ['polar', 'Le froid du pôle a une lumière très pure.'],
  ['sheep', 'Un mouton mâchonne, les yeux mi-clos. Il a compris quelque chose.'],
  ['shoot', 'Une étoile file. Le vœu, on le garde pour soi.'],
  ['fish', 'Un poisson saute, juste pour voir le ciel.'],
  ['*', 'Respirez. La planète fait pareil.'],
  ['*', 'Le temps passe, et c’est très bien comme ça.'],
  ['*', 'Tout est cycle : la pluie, l’herbe, les moutons, la pluie.'],
  ['*', 'Ici, personne n’attend rien de vous.']
];
const SEASON_POEM = [
  'Le printemps arrive sur la pointe des pieds.',
  'Voici l’été, long et doré.',
  'L’automne entre sans frapper.',
  'L’hiver s’installe, en chaussons de neige.'
];

/* v215 : un évènement ne prend la place d'un haïku que s'il en a un à dire */
function hkA(k) {
  return HAIKUS.some(p => p[0] === k && p[1].includes('\n') && !contemplation.lastPoems.includes(p[1]));
}

function czTip(t, x, y) {
  const el = $('czTip');
  el.textContent = t;
  const w = Math.min(innerWidth - 16, el.offsetWidth) / 2 + 8;
  el.style.left = clamp(x, w, innerWidth - w) + 'px';
  el.style.top = clamp(y - 40, 70, innerHeight - el.offsetHeight - 12) + 'px';
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
}
/* --- Sons : réverbération, musique générative, ambiances --- */
function czAudioInit() {
  if (!sortieAudio || sortieAudio.czM) return;
  const c = sortieAudio.ctx,
    len = Math.floor(c.sampleRate * 3.4),
    ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
  }
  const rv = c.createConvolver();
  rv.buffer = ir;
  const wet = c.createGain();
  wet.gain.value = 0.6;
  rv.connect(wet);
  wet.connect(sortieAudio.master);
  const m = c.createGain();
  m.gain.value = 0;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4800;
  m.connect(lp);
  lp.connect(sortieAudio.master);
  const ms = c.createGain();
  ms.gain.value = 0.9;
  lp.connect(ms);
  ms.connect(rv);
  const as = c.createGain();
  as.gain.value = 0;
  sortieAudio.amb.connect(as);
  as.connect(rv);
  const fs = c.createGain();
  fs.gain.value = 0.7;
  fs.connect(sortieAudio.amb);
  Object.assign(sortieAudio, {
    czM: m,
    czAs: as,
    czF: fs,
    czNext: 0,
    czStep: 0,
    czIdx: 6,
    czOwl: 10,
    czFrog: 2,
    czWh: 8,
    czGull: 5,
    czCk: 14,
    czBb: 3,
    czTod: ''
  });
  czApplySnd();
}
function czApplySnd() {
  if (!sortieAudio || !sortieAudio.czM) return;
  const t = sortieAudio.ctx.currentTime;
  sortieAudio.czM.gain.setTargetAtTime(enContemplation() && sndMode === 0 ? 0.55 * confortDeVue.vm : 0, t, 0.8);
  sortieAudio.czAs.gain.setTargetAtTime(enContemplation() && sndMode < 2 ? 0.5 * confortDeVue.vn : 0, t, 0.5);
}
const CZS = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88];
