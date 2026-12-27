/* ================= v262 : le chapeau de la montagne =================
   Certains matins, un nuage lisse comme un galet se pose au-dessus du plus haut sommet et n'en bouge plus. Les autres passent. Le soir, il prend la couleur du feu. */
class ChapeauDeMontagne extends Systeme {
  k = 0;
  on = 0;
  p = null;
  y = 0;
  t = 0;
  src = 0;

  constructor() {
    super('NCH');
  }

  recommencer() {
    this.k = 0;
    this.p = null;
    this.j = -1;
  }

  vivre(dt) {
    if (relief.play || !relief.on) return;
    if ((this.t -= dt) <= 0) {
      this.t = 5;
      let b = null,
        bh = -9;
      for (const m of relief.L) {
        const q = m.c;
        let h = Planete.altitude(q),
          p = q;
        for (let i = 0; i < 18; i++) {
          const o = Sphere.decaler(q, 0.02 + 0.012 * i, i * 2.4, _pl1),
            z = Planete.altitude(o);
          if (z > h) {
            h = z;
            p = o.clone();
          }
        }
        if (h > bh) {
          bh = h;
          b = p;
        }
      }
      if (b && bh > 0.1) {
        this.p = b.clone ? b.clone() : b;
        this.y = R * (1 + bh) + 0.75;
      }
      const j = Math.floor(heureDuMonde / 90);
      if (j !== this.j) {
        this.j = j;
        const s = Math.sin((j + (((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) % 97)) * 91.7) * 43758.5;
        this.on = s - Math.floor(s) < 0.4 ? 1 : 0;
      }
    }
    this.k = clamp(this.k + (this.on && this.p && !(orages.ev && orages.vis > 0.3) ? dt : -dt) / 14, 0, 1);
    if (this.k > 0.9 && this.p.dot(contemplation.vc) > 0.97) quatreBois.noter('nuchapeau', this.p, 500);
  }

  dessiner(rdt, now) {
    ncM.count = 0;
    if (this.k < 0.02 || !this.p || relief.play || plongee.on || sousLaTerre.k > 0.3) return;
    const p = this.p,
      e = p.dot(directionDuSoleil),
      k = Sphere.adoucir(0, 1, this.k);
    Dessin.repereEn(
      p,
      directionStable(p),
      this.y + 0.02 * Math.sin(now * 0.15),
      0.95 * k,
      0.03 * Math.sin(now * 0.11),
      0.02 * Math.sin(now * 0.09)
    );
    const c = _plC.set('#ffffff'),
      so = Sphere.adoucir(0.34, 0.1, e) * Sphere.adoucir(-0.2, 0.02, e);
    c.lerp(_plD.set('#ff9a6a'), 0.75 * so).multiplyScalar(1 - 0.55 * Sphere.adoucir(0.02, -0.2, e));
    _zM.scale(_pl2.set(1, 1, 1));
    Dessin.ajouter(ncM, _zM, c);
    ncM.material.emissiveIntensity = clamp(0.35 + e, 0.08, 0.8);
    ncM.instanceMatrix.needsUpdate = true;
    if (ncM.instanceColor) ncM.instanceColor.needsUpdate = true;
  }
}
const chapeauDeMontagne = new ChapeauDeMontagne();
const ncM = Forme.enNombre(
  (() => {
    const L = [];
    for (const [r, y, x, z, h, sx, sz] of [
      [1, 0, 0, 0, 0.075, 1.5, 0.8],
      [0.8, 0.075, 0.16, 0.04, 0.06, 1.5, 0.78],
      [0.52, 0.13, -0.1, -0.03, 0.05, 1.6, 0.8],
      [0.5, -0.03, -0.95, 0.1, 0.05, 1.5, 0.6]
    ])
      L.push([Forme.sphere(r, 30, 12), '#ffffff', Forme.place(x, y, z, sx, h / r, sz)]);
    const g = Forme.assembler(L),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        k = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5);
      p.setXYZ(i, x * k, p.getY(i) - 0.05 * x * x * 0.5, z * k);
    }
    g.computeVertexNormals();
    return g;
  })(),
  1,
  new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#8f98a8', transparent: true, opacity: 0.8, depthWrite: false })
);

chapeauDeMontagne.brancher();
