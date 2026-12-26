class Corbeau extends Animal {
  volerVers(tp, alt, dt, sp = 0.05) {
    this.st = 'fly';
    const d = Math.acos(clamp(this.p.dot(tp), -1, 1));
    Animal.orienter(this, tp, d < 0.1 ? 1 : Math.min(1, dt * 4));
    const cruise = d > 0.05 ? 1.1 : alt + ((1.1 - alt) * d) / 0.05;
    this.alt += (Math.max(cruise, alt) - this.alt) * Math.min(1, dt * 2.5);
    if (d < 0.003) {
      this.p.copy(tp);
      this.alt += (alt - this.alt) * Math.min(1, dt * 6);
      return Math.abs(this.alt - alt) < 0.03;
    }
    Animal.faireAvancer({ p: this.p, h: this.head }, Math.min(sp, d * 4 + 0.008), dt);
    return false;
  }

  vivreEnBande(dt) {
    const c = this.cz || (this.cz = { job: 'roost', t: 3 });
    c.t -= dt;
    this.scare = 0;
    const E = betes.eagle;
    if (
      E &&
      c.job !== 'mob' &&
      c.job !== 'ride' &&
      !Horloge.faitNuit(this.p) &&
      ['soar', 'carry', 'scav', 'eat', 'perch'].includes(E.st) &&
      Math.random() < dt * (E.st === 'soar' ? 0.03 : 0.25) &&
      E.p.dot(this.p) > Math.cos(0.3)
    ) {
      c.on = 0;
      for (const o of corbeaux)
        if (o.cz && o.p.dot(this.p) > Math.cos(0.35) && o.cz.job !== 'mob') {
          o.cz.job = 'mob';
          o.cz.on = 0;
          o.cz.tgt = E;
          o.cz.t = rnd(10, 16);
          o.cz.a = rnd(0, TAU);
        }
      Sons.bruit('caw', this.p);
    }
    switch (c.job) {
      case 'roost': {
        const t = c.tree;
        if (t && z7Big(t)) {
          const n = Sphere.plusProche(arbres, this.p, 0.5, z7Tree(this));
          if (n) {
            c.tree = n;
            c.job = 'goTree';
            break;
          }
        }
        if (t) {
          this.p.copy(t.p);
          this.alt = Dessin.cime(t);
        }
        this.st = 'roost';
        if (c.t <= 0 && !Horloge.faitNuit(this.p)) betes.choisirPerchoir(this);
        else if (c.t <= 0) c.t = 5;
        break;
      }
      case 'goTree': {
        const t = c.tree;
        if (!t) {
          betes.choisirPerchoir(this);
          break;
        }
        if (this.volerVers(t.p, Dessin.cime(t), dt)) {
          c.job = 'roost';
          c.t = Horloge.faitNuit(this.p) ? 20 : rnd(6, 14);
        }
        break;
      }
      case 'forage': {
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            c.hopT = rnd(1, 3);
          }
          break;
        }
        this.st = 'peck';
        if ((c.hopT -= dt) <= 0) {
          c.hopT = rnd(1.5, 4);
          c.spot =
            c.ref && !c.ref.dead && c.ref.p.dot(this.p) < Math.cos(0.08)
              ? c.ref.perchoirSurLeDos()
              : Sphere.autourDe(this.p, 0.012, q => Planete.altitude(q) > NIVEAU_DES_TERRES && betes.perchoirLibre(q), 6) || c.spot;
          c.on = 0;
        }
        if (c.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
        }
        break;
      }
      case 'ride': {
        const s = c.s;
        if (!s || !betes.flock.includes(s) || s.st === 'flee' || Horloge.faitNuit(this.p)) {
          c.on = 0;
          betes.choisirPerchoir(this);
          break;
        }
        const top = 0.55 * s.sc;
        if (!c.on) {
          if (this.volerVers(s.vp || s.p, top, dt, 0.06)) {
            c.on = 1;
            Carnet.remarquer('ride', this.p);
            contemplation.evenement('ride', this.p);
          }
          break;
        }
        this.p
          .copy(s.vp || s.p)
          .addScaledVector(s.head, -0.004 * s.sc)
          .normalize();
        this.vp = this.p.clone();
        this.alt =
          top +
          (s.moving ? Math.abs(Math.sin(vanim * 12 + s.ph)) * 0.035 : 0) -
          (s.st === 'graze' ? 0.09 * s.sc : s.st === 'rest' ? 0.2 * s.sc : 0);
        this.va = this.alt;
        this.st = 'roost';
        this.head.copy(s.head);
        if (Math.random() < dt * 0.08) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (c.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
        }
        break;
      }
      case 'wait': {
        const t = c.tree;
        if (!c.cc || c.cc.t <= 0) {
          betes.choisirPerchoir(this);
          break;
        }
        if (t && !c.on) {
          if (this.volerVers(t.p, Dessin.cime(t), dt)) c.on = 1;
          break;
        }
        if (t) {
          this.p.copy(t.p);
          this.alt = Dessin.cime(t);
        }
        this.st = 'roost';
        if (Math.random() < dt * 0.15) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (c.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
        }
        break;
      }
      case 'scav': {
        const cc = c.cc;
        if (!cc || cc.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
          break;
        }
        if (betes.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.04))) {
          c.on = 0;
          c.job = 'wait';
          c.tree = Sphere.plusProche(arbres, cc.p, 0.12, z7Tree(this));
          break;
        }
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            Carnet.remarquer('scav', this.p);
            if (!cc.said) {
              cc.said = 1;
              contemplation.evenement('scav', this.p);
            }
          }
          break;
        }
        this.st = 'peck';
        Animal.orienter(this, cc.p, 1);
        if (c.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
        }
        break;
      }
      case 'bath': {
        const pd = c.pd;
        if (!pd || pd.t > pd.life) {
          c.on = 0;
          betes.choisirPerchoir(this);
          break;
        }
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            Carnet.remarquer('bath', this.p);
            contemplation.evenement('bath', this.p);
            Sons.bruit('splash', this.p);
          }
          break;
        }
        this.st = 'peck';
        if (Math.random() < dt * 3) lancerGerbe(0, this.p, ['#ffffff', '#bfe6ff'], 2, 0.25, 0.9, 0.5, 0.03, 3);
        if (Math.random() < dt * 0.5) this.caw = 0.4;
        if (c.t <= 0) {
          c.on = 0;
          betes.choisirPerchoir(this);
        }
        break;
      }
      case 'mob': {
        const T2 = c.tgt;
        if (!T2 || c.t <= 0 || Horloge.faitNuit(this.p) || (T2 === betes.eagle && T2.st === 'flee')) {
          c.job = 'goTree';
          c.tree = Sphere.plusProche(arbres, this.p, 0.4, z7Tree(this)) || c.tree;
          break;
        }
        c.a += dt * 2.6;
        const tp = Sphere.decaler(T2.p, 0.03, c.a, _zb).clone(),
          alt = T2 === betes.eagle ? T2.alt + 0.25 * Math.sin(c.a * 1.3) : T2.tree ? Dessin.cime(T2.tree) + 0.35 : 0.5;
        this.volerVers(tp, alt, dt, 0.07);
        this.scare = 1;
        if (Math.random() < dt * 0.9) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (T2 === betes.eagle) T2.mob += dt;
        else if (betes.owls.includes(T2)) {
          T2.ruf = 0.6;
          T2.awake = 2;
          T2.yt = (T2.yt || 0) + rnd(-1, 1) * dt * 3;
        }
        if (this.p.dot(T2.p) > Math.cos(0.06)) {
          Carnet.remarquer(T2 === betes.eagle ? 'mob' : 'mobowl', this.p);
          if (Math.random() < dt * 0.3) contemplation.evenement(T2 === betes.eagle ? 'mob' : 'mobowl', this.p);
        }
        break;
      }
    }
  }
}
