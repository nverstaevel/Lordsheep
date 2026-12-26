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
