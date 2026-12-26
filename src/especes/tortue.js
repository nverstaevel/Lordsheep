class Tortue extends Animal {
  /* la tortue de mer aussi connaît l'adresse */
  visiterLeRecif(dt) {
    this.sale = (this.sale ?? rnd(0.2, 0.8)) + dt / 75;
    if (this.rs) {
      const S = this.rs;
      this.rt += dt;
      if (this.rt > 75 || this.sale <= 0 || S.nd < -0.05) {
        this.rs = null;
        this.sale = Math.min(this.sale, 0);
        if (S.to && S.to.t === this) S.to = null;
        return false;
      }
      const d = Sphere.distance(this.p, S.p),
        o = _xc.copy(S.p);
      this.br += (0.15 - this.br) * Math.min(1, dt);
      if (d > 0.02) {
        Animal.orienter(this, o, Math.min(1, dt * 1.6));
        Animal.faireAvancer(this, Math.min(0.014, d * 0.4), dt);
        if (Planete.altitude(_xa.copy(this.p).addScaledVector(this.h, 0.03).normalize()) > -0.012) this.rt += dt * 6;
      } else {
        if (!S.to) {
          S.to = { t: this, to: 1, S, sv: 1, k: 'tor' };
          recif.st.tortue++;
          contemplation.evenement('tortuesoin', S.p);
          Carnet.remarquer('tortuesoin', S.p);
        }
        this.sale -= dt * 0.055;
        Animal.faireTourner(this, dt * 0.12);
      }
      if (S.to && S.to.t === this) {
        _xa.copy(this.p).sub(S.p);
        S.to.x = _xa.dot(S.u) * R;
        S.to.y = _xa.dot(S.v) * R;
        S.to.r = R - 0.1;
        S.to.a = Math.atan2(this.h.dot(S.v), this.h.dot(S.u));
      }
      return true;
    }
    if (this.sale > 1) {
      const S = recif.S.find(s => s.nd > 0.1 && !s.to && Sphere.distance(s.p, this.p) < 0.75 && !alliances.T.some(o => o.rs === s));
      if (S) {
        this.rs = S;
        this.rt = 0;
        return true;
      }
      this.sale = 0.8;
    }
    return false;
  }
}
