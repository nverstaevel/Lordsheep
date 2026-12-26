class Kangourou extends Animal {
  /* dessine un kangourou : up = redressé (0 à quatre pattes, 1 debout) */
  dresserLeCorps(rdt, now, tete) {
    const b = this.but,
      s = this.sc,
      k5 = Math.min(1, rdt * 5),
      bo = b === 'bond',
      up = { mange: -0.32, boit: -0.5, guet: 0.95, guet2: 0.8, couche: 0.05, boxe: 1.12, bond: 0.18 }[b] ?? 0.3,
      al = b === 'couche' ? 1 : 0;
    this.up += (up - this.up) * k5;
    this.al += (al - this.al) * Math.min(1, rdt * 3);
    this.g += ((this.saut ? 1 : 0) - this.g) * Math.min(1, rdt * 9);
    this.pas += rdt * (this.saut ? 8.4 : 0);
    this.kk = Math.max(0, (this.kk || 0) - rdt * 1.6);
    const u = Math.sin(this.pas),
      air = Math.max(0, u) * this.g,
      kk = Math.sin(Math.PI * Math.min(1, this.kk)),
      y = 0.165 * (1 - 0.56 * this.al) + (kk > 0 ? 0.03 * kk : 0);
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.h),
      Planete.rayonDuSol(this.vp) + air * 0.2 * Math.sqrt(s) + 0.004,
      s,
      0,
      0,
      0
    );
    _wB.copy(_zM);
    if (this.al > 0.02) {
      Dessin.attacher(_wC, _wB, 0, 0, 0, 0, 0, 0.95 * this.al);
      _wB.copy(_wC);
    }
    const ba = -this.up + 0.2 * this.g * Math.cos(this.pas) + (b === 'boxe' ? 0.06 * Math.sin(now * 5 + this.ph) : 0),
      M1 = (this.MB = this.MB || new THREE.Matrix4());
    Dessin.attacher(M1, _wB, 0, y, 0, ba, 0, 0);
    Dessin.ajouter(ozKaC, M1);
    const ny = this.cax
      ? this.cax.q.ny || 0
      : b === 'guet' || b === 'guet2'
        ? 0.6 * Math.sin(Dessin.parPaliers(now * 0.45 + this.ph) * 2.3)
        : 0;
    this.yw += (ny - this.yw) * k5;
    Dessin.attacher(
      _wH,
      M1,
      0,
      0.042,
      0.245,
      -ba + (b === 'mange' || b === 'boit' ? 0.75 + 0.08 * Math.sin(now * 7 + this.ph) : b === 'couche' ? 0.25 : 0.06),
      this.yw,
      0
    );
    Dessin.ajouter(ozKaH, _wH);
    for (const x of [1, -1]) {
      Dessin.attacher(
        _wC,
        _wB,
        x * 0.062,
        y - 0.012,
        0.0,
        this.g * (0.2 - 1.05 * Math.cos(this.pas)) * (u > -0.3 ? 1 : 0.3) - 1.35 * kk + (this.al ? -0.9 * this.al : 0),
        0,
        0
      );
      Dessin.ajouter(ozKaL, _wC);
      Dessin.attacher(
        _wC,
        M1,
        x * 0.046,
        -0.022,
        0.155,
        -ba * 0.55 +
          (b === 'boxe'
            ? -1.15 + 0.6 * Math.sin(now * 9 + x * 1.4 + this.ph)
            : b === 'couche'
              ? -0.8 + (this.i === 1 ? 0.35 * Math.sin(now * 5) : 0)
              : this.g
                ? 0.5
                : -0.1),
        0,
        0
      );
      Dessin.ajouter(ozKaB, _wC);
    }
    Dessin.attacher(
      _wC,
      _wB,
      0,
      y - 0.012,
      -0.07,
      -0.42 * (1 - this.al) * (1 - this.g) + this.g * (0.12 + 0.32 * Math.cos(this.pas + 0.7)) - (kk > 0 ? 0.15 * kk : 0),
      0.12 * Math.sin(now * 0.7 + this.ph) * (1 - this.g),
      0
    );
    Dessin.ajouter(ozKaQ, _wC);
  }
}
