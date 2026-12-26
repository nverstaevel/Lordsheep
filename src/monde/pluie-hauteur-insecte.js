/* ================= v180 : la pluie, à hauteur d'insecte =================
   Vue d'en bas, une averse n'est plus un rideau : c'est une suite de grosses billes d'eau. Chacune tombe, s'écrase, fait une couronne et trois ronds.
   Puis le soleil revient, et chaque brin garde une goutte au bout, comme au petit matin. */
class PluieVueDePres extends Systeme {
  on = 1;
  L = [];
  w = 0;
  st = {};
  r = 0;
  o = 0;
  t = 0;

  constructor() {
    super('GTT');
  }

  recommencer() {
    this.L = [];
    this.w = 0;
    this.st = {};
  }

  vivre(dt) {
    const pl = Planete.pleut(faceAuCiel) && !Planete.estEnneige(faceAuCiel);
    this.r = pl ? 1 : 0;
    this.w = clamp(this.w + (pl ? dt / 5 : -dt / 38), 0, 1);
    if (pl) this.o = 1;
    else if (this.o && this.w < 0.9 && vieNocturne.on && vieNocturne.k > 0.9) {
      this.o = 0;
      if (faceAuCiel.dot(directionDuSoleil) > 0.1) {
        this.st.gtapres = (this.st.gtapres || 0) + 1;
        contemplation.evenement('gtapres', faceAuCiel);
        Carnet.remarquer('gtapres', faceAuCiel);
      }
    }
  }

  dessiner(rdt) {
    gtG.count = gtP.count = gtC.count = 0;
    if (!this.on || !enContemplation() || relief.play || vieNocturne.k < 0.5 || sousLaTerre.k > 0.9) {
      this.L.length = 0;
      return;
    }
    const dt = enPause ? 0 : Math.min(0.05, rdt),
      L = this.L;
    if (this.r && !enPause) {
      this.t += dt * 26 * vieNocturne.k;
      while (this.t > 1) {
        this.t--;
        if (L.length > 38) continue;
        const q = Sphere.decaler(faceAuCiel, 0.05 * Math.sqrt(Math.random()) + 0.002, rnd(0, TAU), new V3());
        L.push({
          p: q,
          t: 0,
          g: Planete.rayonDuSol(q),
          s: rnd(0.7, 1.5),
          a: rnd(0, TAU),
          n: 4 + ((Math.random() * 2) | 0),
          eau: Planete.estMouille(q, 0) || Planete.altitude(q) < 0
        });
      }
      if (L.length > 12 && !this.v) {
        this.v = 1;
        this.st.gtbille = (this.st.gtbille || 0) + 1;
        contemplation.evenement('gtbille', faceAuCiel);
        Carnet.remarquer('gtbille', faceAuCiel);
      }
    } else if (!this.r) this.v = 0;
    let a = 0,
      b = 0,
      c = 0;
    for (const d of L) {
      d.t += dt;
      const tb = 0.34;
      if (d.t < tb) {
        if (a >= 40) continue;
        const u = d.t / tb,
          y = d.g + 0.75 * (1 - u);
        Dessin.repereEn(d.p, randT0(d.p), y, d.s, 0, 0, 0, 1.7);
        gtG.setMatrixAt(a++, _zM);
        continue;
      }
      const u = (d.t - tb) / 0.55;
      if (u >= 1) {
        d.x = 1;
        continue;
      }
      const k = 1 - u;
      if (c < 40) {
        Dessin.repereEn(d.p, randT0(d.p), d.g + 0.004, (0.012 + 0.05 * Math.sqrt(u)) * d.s * (d.eau ? 1.8 : 1), 0, 0, 0);
        gtC.setMatrixAt(c, _zM);
        gtC.setColorAt(c++, _zc.setRGB(k, k, k));
      }
      for (let i = 0; i < d.n && b < 130; i++) {
        const an = d.a + (i * TAU) / d.n,
          r = (((0.006 + 0.034 * u) * d.s) / R) * 1.1,
          h = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.045 * d.s;
        if (h <= 0) continue;
        Sphere.decaler(d.p, r, an, gtA);
        Dessin.repereEn(gtA, randT0(gtA), d.g + 0.003 + h, d.s * (0.6 + 0.6 * k));
        gtP.setMatrixAt(b++, _zM);
      }
    }
    if (L.length && L[0].x) this.L = L.filter(d => !d.x);
    gtG.count = a;
    gtP.count = b;
    gtC.count = c;
    if (a) gtG.instanceMatrix.needsUpdate = true;
    if (b) gtP.instanceMatrix.needsUpdate = true;
    if (c) {
      gtC.instanceMatrix.needsUpdate = true;
      if (gtC.instanceColor) gtC.instanceColor.needsUpdate = true;
    }
    const j = clamp(0.4 + faceAuCiel.dot(directionDuSoleil) * 2, 0.3, 1);
    gtM.color.setRGB(0.89 * j, 0.95 * j, j);
  }

  aleatoire() {
    return Math.max(pmRosee(faceAuCiel), this.w * 0.85);
  }
}
const pluieVueDePres = new PluieVueDePres();
const gtA = new V3();
const gtM = new THREE.MeshBasicMaterial({ color: '#e4f3ff', transparent: true, opacity: 0.82, depthWrite: false }),
  gtG = Forme.enNombre(Forme.sphere(0.012, 8, 6), 40, gtM),
  gtP = Forme.enNombre(Forme.sphere(0.0042, 6, 4), 130, gtM),
  gtC = Forme.enNombre(
    new THREE.RingGeometry(0.82, 1, 26).rotateX(-Math.PI / 2),
    40,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, ...LUEUR })
  );
for (const m of [gtG, gtP, gtC]) m.renderOrder = 3;
/* ce qu'il reste d'eau sur l'herbe : 1 pendant l'averse, puis une petite minute de gouttes */

pluieVueDePres.brancher();
