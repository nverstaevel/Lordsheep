class Baleine extends Animal {
  /* la queue comprise, elle reste dans l'eau libre : au bord de la glace elle glisse vers le large et fait demi-tour */
  static LIMITE = 0.74;
  /* du museau à la queue, et les deux nageoires : [vers l'avant, vers le côté] */
  static CORPS = [
    [0.16, 0],
    [0.115, 0],
    [0.06, 0.06],
    [0.06, -0.06],
    [0, 0.055],
    [0, -0.055],
    [-0.09, 0],
    [-0.16, 0]
  ];
  static FOND = -0.018;
  /* quand elle respire, seul son dos sort de l'eau */
  static DOS = 0.24;

  garderLeLarge(dt) {
    this.eviterLaBanquise(dt);
    if (!this.sEcarterDeLaRive(dt)) this.chercherLeCreux(dt);
    this.serree = this.touche ? (this.serree || 0) + dt : Math.max(0, (this.serree || 0) - dt * 2);
    if (this.serree > 6) this.gagnerLeLarge();
  }

  static estAuLarge(q) {
    if (Planete.altitude(q) > -0.045 || Math.abs(q.y) > Baleine.LIMITE - 0.06) return false;
    for (let i = 0; i < 8; i++) if (Planete.altitude(Sphere.decaler(q, 0.18, i * 0.785, _vb)) > -0.02) return false;
    return true;
  }

  /* prise dans un détroit trop étroit pour elle : elle prend la route du large ; si personne ne la regarde, elle y est déjà */
  gagnerLeLarge() {
    this.serree = 0;
    const q = Sphere.chercherLieu(Baleine.estAuLarge, 600);
    if (!q) return;
    if (this.p.dot(contemplation.vc) < 0.5 && q.dot(contemplation.vc) < 0.5) {
      this.p.copy(q);
      this.h.copy(Sphere.capAuHasard(q));
      this.mg = null;
      return;
    }
    const route = ocean.eviterLaCote(this, q, -0.036);
    if (!route) return;
    this.mg = [];
    this.mt = 0;
    for (let i = 2; i < route.length; i += 3) this.mg.push(Planete.directionDuPoint(route[i], new V3()));
    this.mg.push(q);
  }

  /* tout ce qui, de son corps, touche la rive ou une île la repousse vers le large */
  sEcarterDeLaRive(dt) {
    const k = this.sc || 1;
    let touche = 0;
    _vb.crossVectors(this.p, this.h);
    _vc.set(0, 0, 0);
    for (const [a, c] of Baleine.CORPS) {
      _va
        .copy(this.p)
        .addScaledVector(this.h, a * k)
        .addScaledVector(_vb, c * k)
        .normalize();
      const h = Planete.altitude(_va);
      if (h < Baleine.FOND) continue;
      touche++;
      _vc.addScaledVector(_va.sub(this.p).normalize(), -1);
    }
    this.touche = touche;
    if (!touche) return false;
    _vc.addScaledVector(this.p, -this.p.dot(_vc));
    /* coincée des deux côtés : le creux le plus proche décidera */
    if (_vc.length() < 0.3) return false;
    _vc.normalize();
    this.p.addScaledVector(_vc, dt * 0.05);
    this.p.normalize();
    Animal.prendreLeCap(this, _vc, dt * 0.7);
    return true;
  }

  /* assez d'eau devant pour prendre son élan et retomber */
  peutSauter() {
    return [0, 0.12, 0.2, 0.28, 0.34].every(a => Planete.altitude(_va.copy(this.p).addScaledVector(this.h, a).normalize()) < -0.03);
  }

  chercherLeCreux(dt) {
    for (const s of [0.13, 0, -0.11]) {
      _va
        .copy(this.p)
        .addScaledVector(this.h, s * 1.15)
        .normalize();
      if (Planete.altitude(_va) < (Planete.merDuFroid(_va) ? -0.042 : -0.034)) continue;
      /* le fond remonte : elle cherche autour d'elle l'eau la plus profonde */
      let creux = 1;
      for (let i = 0; i < 10; i++) {
        const z = Planete.altitude(Sphere.decaler(this.p, 0.13, i * 0.628, _vb));
        if (z < creux && Math.abs(_vb.y) < Baleine.LIMITE + 0.02) {
          creux = z;
          _vc.copy(_vb);
        }
      }
      if (creux > -0.02) return;
      if (s >= 0) Animal.tournerVers(this, _vc, dt * 0.9);
      this.p.addScaledVector(_vc.sub(this.p), Math.min(1, dt * 0.17)).normalize();
      return;
    }
  }

  eviterLaBanquise(dt) {
    const trop = Math.abs(this.p.y) - Baleine.LIMITE;
    if (trop < -0.02) return;
    Animal.tournerVers(this, _va.set(this.p.x, 0, this.p.z).normalize(), dt * 0.6);
    if (trop <= 0) return;
    this.p.y -= Math.sign(this.p.y) * Math.min(trop, dt * 0.05);
    this.p.normalize();
  }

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
    if (this.sEcarterDeLaRive(dt) && f.k === 'va') f.t = 99;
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
        ocean.bulles(
          this.p,
          this.r + rnd(-0.05, 0.08),
          rnd(0.028, 0.06),
          '#eefaff',
          rnd(2.6, 3.6),
          0.17,
          Sphere.capAuHasard(this.p),
          0.0006
        );
        if (Math.random() < 0.3) lancerParticule(2, this.p.clone().multiplyScalar(R + 0.012), this.p, 0, 0, 1.6, 0.12, '#fff');
        if (Math.random() < 0.07) Sons.bruit('bulles', this.p);
      }
      if (f.t > 14) {
        f.k = 'monte';
        f.t = 0;
      }
      return;
    }
    this.garderLeLarge(dt);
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
    this.sEcarterDeLaRive(dt);
    const haut = m.st === 'surface' || m.st === 'rise' || m.fi;
    const p2 = this.r;
    this.st = m.st === 'surface' ? 'surface' : 'swim';
    this.r +=
      ((haut ? R - Baleine.DOS * this.sc : m.st === 'saut' ? R - 0.3 : Math.max(m.r + 0.22, R - 0.5)) - this.r) * Math.min(1, dt * 0.8);
    this.pitch += (clamp(((p2 - this.r) / Math.max(dt, 0.01)) * 0.8, -0.4, 0.4) - this.pitch) * Math.min(1, dt * 1.5);
    if (this.st === 'surface' && (this.so = (this.so || 1.5) - dt) <= 0) {
      this.so = 3.2;
      lancerGerbe(0, _vb.copy(this.p).addScaledVector(this.h, 0.03).normalize(), ['#ffffff', '#dff4ff'], 7, 0.14, 1.4, 1, 0.045, 1.1);
    }
  }
}
