class VolDOiseaux extends Animal {
  /* les oies toujours ; les grands oiseaux quand ils voyagent. Hirondelles et moineaux volent en bande, et pour se poser on rompt le V */
  formerLeV() {
    const n = this.k.n;
    if (this.murm || this.st === 'home') return false;
    return n === 'oies sauvages' || ((n === 'mouettes' || n === 'flamants') && (ecosysteme.si === 0 || ecosysteme.si === 2));
  }

  envergure() {
    return this.k.n === 'oies sauvages' ? TAILLES.goose : TAILLES.bird;
  }

  /* rejoindre l'arbre : on ralentit d'autant plus qu'on en est près ou qu'on lui tourne le dos. À pleine vitesse, le vol tournait autour sans jamais l'atteindre */
  rentrer(vers, dt) {
    const d = vers.length();
    if (d < 1e-5) return;
    vers.divideScalar(d);
    const face = vers.dot(this.h),
      v = this.sp * 1.2 * clamp(d / 0.12, 0.25, 1) * (0.3 + 0.7 * Math.max(0, face));
    if (face < -0.96) vers.addScaledVector(_plCap.crossVectors(this.p, this.h), 0.5);
    this.h
      .lerp(vers, Math.min(1, dt * 1.1))
      .addScaledVector(this.p, -this.p.dot(this.h))
      .normalize();
    Animal.faireAvancer(this, v, dt);
  }

  axeDuVol(out) {
    const p = this.tree.p,
      a = (this.ph || 0) * 2.3;
    out.set(p.y, -p.x, 0.3);
    out.addScaledVector(p, -out.dot(p)).normalize();
    return out.applyAxisAngle(p, a);
  }

  /* la place d'un oiseau perché : position dans _plB, retourne l'altitude.
     On se pose sur le feuillage, ou au bout des vraies branches quand l'arbre est nu */
  chercherOuSePercher(b, rdt, now) {
    const t = this.tree,
      places = Perchoirs.de(t),
      n = places.length,
      /* de temps en temps, le premier se décale, et tout le monde suit */
      c = now * 0.05 + this.ph,
      pas = Math.floor(c - b.i * 0.012),
      L = places[(((b.i + pas) % n) + n) % n];
    this.axeDuVol(_plA);
    if (!b.pl) b.pl = new V3().copy(L);
    const d = b.pl.distanceTo(L);
    b.pl.lerp(L, Math.min(1, (rdt || 0) * 5));
    if (c % 1 < 0.1 && !b.i && this.birds.length > 5 && t.p.dot(contemplation.vc) > 0.98) placesDeChacun.noterVu('pousse', t.p);
    Perchoirs.placer(t, b.pl, _plB);
    const r = _plB.length();
    _plB.divideScalar(r);
    return r + 0.04 + Math.min(0.05, d * 0.4);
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
