class Aigle extends Animal {
  /* un grand cercle : la tangente, et un peu de rappel vers le bon rayon */
  tournerDansLeCiel(c, r, dt) {
    _gn1.crossVectors(c, this.p);
    if (_gn1.lengthSq() < 1e-6) return;
    _gn1.normalize();
    const d = Sphere.distance(this.p, c);
    _gn2.copy(this.p).addScaledVector(c, -this.p.dot(c)).normalize();
    _gn1
      .addScaledVector(_gn2, clamp((r - d) * 7, -1.2, 1.2))
      .addScaledVector(this.p, -_gn1.dot(this.p))
      .normalize();
    gfVire(this.h, _gn1, this.p, dt * 1.1);
  }

  poserSonVol(rdt, st, perch, glide, flare, pitch, roll) {
    const V = this.V || (this.V = { pi: pitch, ro: 0, ba: 0, ph: 0, w: 0, h: this.h.clone(), so: 0 }),
      dt = Math.min(rdt, 0.1),
      k = Math.min(1, dt * (perch || st === 'dive' ? 5 : 2.4));
    this.retenirSonElan(st === 'dive' || this.fl || st === 'fish' ? 11 : 6, dt);
    const v = this.vl.length(),
      h0 = _gn3.copy(V.h).clone();
    if (perch || v < 0.008) gfVire(V.h, _gn1.copy(this.h).addScaledVector(this.vp, -this.h.dot(this.vp)).normalize(), this.vp, dt * 2.4);
    else gfVire(V.h, _gn1.copy(this.vl).normalize(), this.vp, dt * (st === 'dive' ? 6 : 3));
    const w = dt > 0 ? clamp(_gn1.crossVectors(h0, V.h).dot(this.vp) / dt, -2, 2) : 0;
    V.w += (w - V.w) * Math.min(1, dt * 2);
    V.pi += (pitch - V.pi) * k;
    V.ro += ((perch ? roll : clamp(-V.w * 0.75, -0.5, 0.5)) - V.ro) * (perch ? 1 : Math.min(1, dt * 2.5));
    V.ph += dt * (flare ? 10 : 6.2);
    V.ba += ((perch || glide || st === 'dive' ? 0 : flare ? 0.45 : 0.62) - V.ba) * Math.min(1, dt * 1.8);
    V.so =
      perch || flare || st === 'dive'
        ? V.so + (Planete.rayonDuSol(this.vp) - V.so) * Math.min(1, dt * 8)
        : V.so || Planete.rayonDuSol(this.vp);
    if (!(perch || flare || st === 'dive')) {
      const g = Planete.rayonDuSol(this.vp);
      V.so += (g - V.so) * Math.min(1, dt * 0.9);
    }
    return V;
  }

  /* les ailes : une seule pose, vers laquelle on glisse */
  ajusterSesAiles(dt, aL, aR, fL, fR, perch) {
    const V = this.V,
      k = Math.min(1, dt * (perch ? 9 : 4));
    if (V.aL === undefined) Object.assign(V, { aL, aR, fL, fR });
    V.aL += (aL - V.aL) * k;
    V.aR += (aR - V.aR) * k;
    V.fL += (fL - V.fL) * k;
    V.fR += (fR - V.fR) * k;
    return V;
  }
}
