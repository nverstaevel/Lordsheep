/* ================= v279 : le chemin de lune =================
   Les nuits de pleine lune, elle pose sur la mer une route qui tremble. Elle part toujours de sous nos pieds, et personne n'est jamais allé au bout. */
class CheminDeLune extends Systeme {
  k = 0;
  n = SUR_TELEPHONE ? 90 : 150;
  P = null;
  G = null;
  t = 0;

  constructor() {
    super('CLU');
  }

  recommencer() {
    this.k = 0;
  }

  dessiner(rdt, now) {
    const vc = contemplation.vc,
      ok =
        vc &&
        enContemplation() &&
        !relief.play &&
        !plongee.on &&
        !sousLaTerre.on &&
        positionDeVue.d < 21 &&
        amPleine() &&
        lune.visible &&
        !Planete.pleut(vc) &&
        !(leCiel.v > 0.3);
    _cu1.copy(lune.position).normalize();
    const e = ok ? vc.dot(_cu1) : 0,
      f = ok ? Sphere.adoucir(-0.02, 0.12, e) * Sphere.adoucir(0.985, 0.9, e) * Sphere.adoucir(0.02, -0.12, vc.dot(directionDuSoleil)) : 0;
    this.k += (f - this.k) * Math.min(1, rdt * 0.8);
    if (this.k < 0.02) {
      if (this.G) this.G.visible = false;
      return;
    }
    const G = this.G || (this.G = this.fait());
    _cu2.copy(_cu1).addScaledVector(vc, -vc.dot(_cu1)).normalize();
    _cu3.crossVectors(vc, _cu2);
    let n = 0,
      la = 0;
    for (const P of this.P) {
      const u = P.u,
        a = -0.03 + 0.36 * u * (0.35 + 0.65 * u),
        w = (0.006 + 0.026 * u) * P.s;
      _pl1.copy(vc).multiplyScalar(Math.cos(a)).addScaledVector(_cu2, Math.sin(a)).addScaledVector(_cu3, w).normalize();
      if (Planete.altitude(_pl1) > -0.006 || Planete.estGelee(_pl1)) continue;
      la++;
      const tw = Math.sin(now * P.v + P.ph);
      if (tw < -0.45) continue;
      const s = (0.026 + 0.05 * u) * (0.45 + 0.55 * tw);
      Dessin.repereEn(_pl1, _cu3, R + 0.012, 1);
      _zM.scale(_pl2.set(s * 0.55, 1, s * 2.1));
      G.setMatrixAt(n++, _zM);
    }
    G.count = n;
    G.visible = n > 0;
    G.material.opacity = 0.85 * this.k;
    if (n) G.instanceMatrix.needsUpdate = true;
    if (la > 26 && this.k > 0.7 && positionDeVue.d < 17) quatreBois.noter('cheminlune', vc, 400);
  }

  fait() {
    const g = new THREE.CircleGeometry(1, 8);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.InstancedMesh(
      g,
      new THREE.MeshBasicMaterial({ color: '#dfe9ff', transparent: true, opacity: 0, depthWrite: false, fog: false, ...LUEUR }),
      this.n
    );
    m.frustumCulled = false;
    m.count = 0;
    m.visible = false;
    scene.add(m);
    this.P = Array.from({ length: this.n }, (_, i) => ({
      u: (i + 0.5) / this.n,
      s: (((i * 0.618) % 1) - 0.5) * 2,
      ph: i * 2.39,
      v: 1.1 + (i % 7) * 0.23
    }));
    return m;
  }
}
const cheminDeLune = new CheminDeLune();
const _cu1 = new V3(),
  _cu2 = new V3(),
  _cu3 = new V3();

cheminDeLune.brancher();
