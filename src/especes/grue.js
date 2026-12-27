class Grue extends Animal {
  /* debout, elle marche à longs pas ; elle danse en saluant, puis saute ailes ouvertes */
  danserEtSePoser(rdt, now) {
    const vole = this.y > 0.02 || this.st === 'part' || this.st === 'vient',
      da = this.st === 'danse',
      T = da ? (now * 0.62 + this.t0) % 3 : 0,
      dort = this.st === 'dort';
    let pi = 0,
      ai = 0,
      sa = 0,
      co = 0,
      ro = 0;
    if (vole) {
      pi = 0.1;
      ai = 1;
      co = 1.25;
    } else if (da) {
      if (T < 1) {
        pi = 0.55 * Math.sin(Math.PI * T);
        co = 0.9 * Math.sin(Math.PI * T);
        ai = 0.35 * Math.sin(Math.PI * T);
      } else if (T < 2) {
        const u = T - 1;
        sa = 0.085 * Math.abs(Math.sin(TAU * u));
        ai = 1;
        pi = -0.3 * Math.sin(Math.PI * u);
        co = -0.25;
      } else {
        ro = 1;
        ai = 0.6 * Math.sin(Math.PI * (T - 2));
        co = -0.55 * Math.sin(Math.PI * (T - 2));
      }
    } else if (this.st === 'fouille') {
      const u = Math.sin(now * 0.9 + this.ph);
      pi = 0.42;
      co = 1.5 + 0.28 * clamp(u * 3, -1, 1);
    } else if (dort) {
      co = -0.3;
      pi = -0.05;
    } else co = 0.06 * Math.sin(now * 3.5);
    const L = (k, v, r) => (this[k] = (this[k] || 0) + (v - (this[k] || 0)) * Math.min(1, rdt * r));
    L('pi', pi, 6);
    L('ai', ai, 7);
    L('co', co, 5);
    L('wl', vole ? 1 : 0, 3);
    const S = TAILLES.grue * this.sc,
      mare = tourbiere.orientation(this.vp),
      y0 = (mare ? mare.y - 0.022 : Planete.rayonDuSol(this.vp) + 0.004) + 0.081 * S * (1 - 0.06 * (dort ? 1 : 0)) + sa * S;
    this.vy = vole ? Planete.rayonDuSol(this.vp) + 0.08 + this.y : y0;
    if (ro) this.tr = (this.tr || 0) + rdt * 2.4;
    else this.tr = 0;
    Dessin.repereEn(this.vp, Dessin.tourDeFace(this.vp, rvCap(this, rdt * 5)), this.vy, S, 0, 0, this.tr || 0);
    _tbA.copy(_zM);
    Dessin.attacher(_tbB, _tbA, 0, 0, 0, this.pi, 0, 0.03 * Math.sin(now * 1.3 + this.ph));
    const c = this.pe ? _tbK.set('#f0c89a') : _tbK.set('#ffffff');
    Dessin.ajouter(tbCor, _tbB, c);
    Dessin.attacher(
      _tbC,
      _tbB,
      0,
      0.012,
      0.036,
      this.co - this.pi * 0.55,
      dort ? 2.7 : this.st === 'marche' || this.st === 'fouille' ? 0.35 * Math.sin(now * 0.5 + this.ph) : 0,
      0
    );
    Dessin.ajouter(tbCou, _tbC, c);
    for (const k of [0, 1]) {
      const x = k ? 0.011 : -0.011,
        f = this.pas + k * Math.PI,
        a = this.moving && !vole ? 0.5 * Math.sin(f) : 0,
        pl = this.moving && !vole ? 0.8 * Math.max(0, Math.cos(f)) : dort && k ? 1.9 : 0,
        cu = lerp(a - pl * 0.55, 1.5, this.wl);
      Dessin.attacher(_tbB, _tbA, x, -0.004, -0.004, cu, 0, 0);
      Dessin.ajouter(tbCui, _tbB);
      Dessin.attacher(_tbC, _tbB, 0, -0.04, 0, lerp(pl, 0, this.wl), 0, 0);
      Dessin.ajouter(tbTib, _tbC);
    }
    if (this.ai > 0.03)
      for (const k of [1, -1]) {
        const f = vole ? 0.5 * Math.sin(now * 5.4 + this.ph) : da && T > 1 && T < 2 ? 0.35 + 0.5 * Math.sin(now * 9) : 0.5;
        Dessin.attacher(_tbB, _tbA, k * 0.014, 0.016, 0.004, this.pi * 0.4, k > 0 ? 0 : Math.PI, f);
        _tbB.scale(_tb1.set(0.42 + 0.28 * this.ai, 1, 1).multiplyScalar(this.ai));
        Dessin.ajouter(tbAil, _tbB, c);
      }
  }
}
