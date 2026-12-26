/* ================= v251 : un peu de laine =================
   Au printemps, le mouton se frotte au tronc et y laisse un flocon de laine. Plus tard un oiseau passe, le prend, et s'en va avec. */
class PeuDeLaine extends Systeme {
  L = [];
  st = {};
  B = null;
  t = 12;

  constructor() {
    super('LNT');
  }

  recommencer() {
    this.L = [];
    this.B = null;
  }

  vivre(dt) {
    if (relief.play || !enContemplation()) return;
    for (const L of [betes.flock])
      for (const e of L)
        if (e.cra && e.cra.k === 'frotte' && e.cra.ph && e.cra.t > 5 && !e.cra.ln) {
          e.cra.ln = 1;
          this.laisse(
            e,
            Sphere.plusProche(arbres, e.p, 0.07, t => !t.dead && t.amt >= 1)
          );
        }
    this.L = this.L.filter(l => (l.v += dt) < 260 && !l.t.dead && !l.pris);
    const B = this.B;
    if (!B) {
      if ((this.t -= dt) > 0) return;
      this.t = rnd(9, 20);
      const l = this.L.find(l => l.v > 14 && l.t.p.dot(contemplation.vc) > 0.9 && l.t.p.dot(directionDuSoleil) > 0.05);
      if (!l) return;
      const d = Sphere.capAuHasard(l.t.p);
      this.B = { l, st: 'vient', k: 0, d, p: new V3(), r: 0 };
      return;
    }
    B.k += dt / (B.st === 'pose' ? 2.4 : 2.8);
    if (B.k >= 1) {
      B.k = 0;
      if (B.st === 'vient') B.st = 'pose';
      else if (B.st === 'pose') {
        B.st = 'part';
        B.l.pris = 1;
        B.d = Sphere.capAuHasard(B.l.t.p);
        regarderEnsemble.noterVu('lnoiseau', B.l.t.p);
        Sons.bruit('flap', B.l.t.p);
      } else this.B = null;
    }
  }

  dessiner(rdt, now) {
    lnM.count = lnO.count = lneA.count = 0;
    if (relief.play || positionDeVue.d > 20) return;
    const cote = (l, d, y, s, m) => {
      _gx1
        .copy(l.t.p)
        .addScaledVector(l.a, Dessin.rayonDuTronc(l.t, l.y) + d)
        .normalize();
      Dessin.repereEn(_gx1, l.a, y, s);
      Dessin.ajouter(m, _zM);
    };
    for (const l of this.L)
      if (l.t.p.dot(contemplation.vc) > 0.85) cote(l, 0.0012, Planete.rayonDuSol(l.t.p) + l.y, 1.1 * l.s * Math.min(1, l.v), lnM);
    const B = this.B;
    if (B) {
      const l = B.l,
        y0 = Planete.rayonDuSol(l.t.p) + l.y;
      let u = B.st === 'pose' ? 0 : B.st === 'vient' ? 1 - B.k : B.k;
      u = u * u * (3 - 2 * u);
      _gx1.copy(l.t.p).addScaledVector(l.a, Dessin.rayonDuTronc(l.t, l.y) + 0.0065);
      _gx1.addScaledVector(B.d, 0.16 * u).normalize();
      const y = y0 + 1.5 * u + 0.02 * Math.sin(now * 7) * (u > 0.02 ? 1 : 0),
        h = _gx2.copy(B.d).multiplyScalar(B.st === 'part' ? 1 : -1);
      if (B.st === 'pose') h.copy(l.a).negate();
      h.addScaledVector(_gx1, -h.dot(_gx1)).normalize();
      Dessin.repereEn(_gx1, h, y, 1.35, B.st === 'pose' ? 0.5 * Math.max(0, Math.sin(now * 6)) : -0.25);
      const M = _fdA.copy(_zM);
      Dessin.ajouter(lnO, M);
      for (const e of [1, -1]) {
        Dessin.attacher(_fdB, M, e * 0.016, 0.012, 0, 0, e > 0 ? 0 : Math.PI, u > 0.02 ? 1.1 * Math.sin(now * 26) : -1.15);
        Dessin.ajouter(lneA, _fdB);
      }
      if (B.st === 'part') {
        Dessin.attacher(_fdB, M, 0, 0.012, 0.07, 0, 0, 0);
        Dessin.ajouter(lnM, _fdB);
      }
    }
    for (const m of [lnM, lnO, lneA]) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    for (const l of this.L) L.push({ k: 'lieu', p: l.t.p, o: l, t: 'Un peu de laine, accrochée à l’écorce' });
  }

  /* e se frotte à l'arbre t */
  laisse(e, t) {
    if (!t || ecosysteme.si > 1 || !e.hd || this.L.length >= 14 || this.L.some(l => l.t === t)) return;
    _gx1.copy(e.p).sub(t.p);
    const a = Sphere.distance(e.p, t.p) > 1e-5 ? _gx1.addScaledVector(t.p, -_gx1.dot(t.p)).normalize().clone() : Sphere.capAuHasard(t.p);
    this.L.push({ t, a, y: rnd(0.24, 0.34), s: rnd(0.8, 1.2), v: 0 });
    regarderEnsemble.noterVu('lnlaine', e.p);
  }
}
const peuDeLaine = new PeuDeLaine();
const lnM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 7, 5), '#fbf7ee', Forme.place(0, 0, 0, 1, 0.8, 0.5)],
    [Forme.sphere(0.02, 6, 4), '#f1ead9', Forme.place(0.018, 0.014, 0.003, 1, 0.8, 0.6)],
    [Forme.sphere(0.017, 6, 4), '#ffffff', Forme.place(-0.017, -0.012, 0.004, 1, 0.8, 0.6)],
    Forme.branche(Forme.point(0, -0.01, 0), Forme.point(0.008, -0.05, 0.004), 0.003, 0.001, '#fbf7ee')
  ]),
  14,
  0.003
);
const lnO = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#5f8fc4', Forme.place(0, 0, 0, 0.85, 0.85, 1.3)],
      [Forme.sphere(0.022, 8, 6), '#2e4a74', Forme.place(0, 0.02, 0.034)],
      [Forme.sphere(0.02, 7, 5), '#f4d868', Forme.place(0, -0.009, 0.008, 0.9, 0.8, 1.3)],
      [Forme.cone(0.006, 0.018, 5), '#2a2a30', Forme.place(0, 0.018, 0.06, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.018, 0.004, 0.045), '#46689c', Forme.place(0, 0.004, -0.05)],
      [Forme.sphere(0.004, 4, 3), '#101014', Forme.place(0.014, 0.026, 0.046)],
      [Forme.sphere(0.004, 4, 3), '#101014', Forme.place(-0.014, 0.026, 0.046)]
    ]),
    2,
    0.003
  ),
  lneA = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.026, 7, 4), '#4d76ac', Forme.place(0.026, 0, 0, 1.2, 0.12, 0.7)]]),
    4,
    0.002
  );

peuDeLaine.brancher();
