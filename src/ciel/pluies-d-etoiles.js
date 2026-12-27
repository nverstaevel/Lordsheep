/* ================= v415 : les constellations et les saisons =================
   Le Bouvier au printemps, l'Aigle l'été, Pégase l'automne, les Gémeaux l'hiver : le ciel aussi a ses saisons, et on finit par les attendre.
   Quelques nuits par an, la planète traverse la poussière d'une comète. Les étoiles filantes partent alors toutes du même endroit du ciel, comme les flocons quand on marche dans la neige. */
class PluiesDEtoiles extends Systeme {
  on = 1;
  M = [];
  t = 0;
  k = 0;
  st = { pluies: 0, etoiles: 0 };

  constructor() {
    super('PDE');
  }

  recommencer() {
    this.M = [];
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* [nom, ascension, déclinaison, saison, durée, combien par seconde, couleur] */
  static AVERSES = [
    ['Les Lyrides', 18.1, 34, 0.5, 0.1, 0.35, '#e8f0ff'],
    ['Les Perséides', 3.2, 58, 1.55, 0.17, 1.1, '#fff2d8'],
    ['Les Orionides', 6.35, 16, 2.4, 0.12, 0.5, '#d8f4ff'],
    ['Les Géminides', 7.5, 33, 3.35, 0.17, 1.2, '#fff6e6']
  ];

  static celleDuMoment() {
    const s = ArbreParArbre.saison();
    return PluiesDEtoiles.AVERSES.find(a => Math.abs(s - a[3]) < a[4]);
  }

  vivre() {}

  dessiner(rdt, now) {
    pdeM.count = 0;
    if (!this.on || relief.play || plongee.on || sousLaTerre.on) return;
    const A = PluiesDEtoiles.celleDuMoment(),
      nuit = adoucirEntre(-0.12, -0.3, contemplation.vc.dot(directionDuSoleil)),
      veut = A && ciDome.visible && nuit > 0.1 && !Planete.pleut(contemplation.vc) ? nuit : 0;
    if (veut && !this.k) this.st.pluies++;
    this.k = clamp(this.k + (veut ? rdt : -rdt) * 0.4, 0, 1);
    if (!this.k) {
      this.M.length = 0;
      return;
    }
    if (A && veut && (this.t -= rdt) <= 0 && this.M.length < PDEN) {
      /* elles arrivent par petits paquets, avec des silences */
      this.t = Math.random() < 0.3 ? rnd(0.08, 0.3) : rnd(0.4, 2) / A[5];
      const r = ciP(A[1], A[2], 1).applyQuaternion(ciDome.quaternion),
        h = _peB.copy(camera.position).normalize();
      /* on la cherche au-dessus de l'horizon ; plus elle est loin du radiant, plus le trait est long */
      let d = null,
        a = 0;
      for (let i = 0; i < 8 && !d; i++) {
        _peA.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
        _peA.addScaledVector(r, -_peA.dot(r)).normalize();
        a = rnd(0.15, 1.6);
        if (_peC.copy(r).multiplyScalar(Math.cos(a)).addScaledVector(_peA, Math.sin(a)).dot(h) > -0.1) d = _peA;
      }
      if (!d) return;
      const g = Math.random() < 0.08 ? 2.2 : rnd(0.6, 1.2);
      this.M.push({ r, d: d.clone(), a, l: 0.1 + 0.32 * Math.sin(a), t: 0, v: rnd(0.5, 0.9), g, c: A[6] });
      this.st.etoiles++;
    }
    for (const m of this.M) {
      m.t += rdt / m.v;
      const u = Math.min(1, m.t),
        /* la tête file, la queue la rattrape */
        a1 = m.a + m.l * (1 - (1 - u) * (1 - u)),
        a0 = Math.max(m.a, a1 - m.l * (0.55 - 0.2 * u)),
        o = Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) * this.k;
      if (u >= 1) continue;
      _peA.copy(m.r).multiplyScalar(Math.cos(a1)).addScaledVector(m.d, Math.sin(a1));
      _peB.copy(m.r).multiplyScalar(Math.cos(a0)).addScaledVector(m.d, Math.sin(a0));
      /* derrière la planète, on ne voit rien : la profondeur s'en charge */
      _peC.copy(_peA).sub(_peB);
      const l = _peC.length() * PDED;
      _peC.normalize();
      _peD.copy(_peA).add(_peB).normalize();
      _peE.crossVectors(_peC, _peD).normalize();
      _peM.makeBasis(_peE, _peC, _peD);
      _peM.scale(_peF.set(0.3 * m.g, l, 1)).setPosition(_peA.multiplyScalar(PDED).add(camera.position));
      Dessin.ajouter(pdeM, _peM, _peK.set(m.c).multiplyScalar(o * Math.min(1, 0.65 * m.g)));
    }
    this.M = this.M.filter(m => m.t < 1);
  }

  raconter(L) {
    const A = this.k > 0.5 && PluiesDEtoiles.celleDuMoment();
    if (A) L.push({ k: 'lieu', p: contemplation.vc.clone(), o: this, t: `${A[0]}. Elles partent toutes du même endroit du ciel` });
  }
}
const pluiesDEtoiles = new PluiesDEtoiles();
const PDEN = 14,
  PDED = 64;
const _peA = new V3(),
  _peB = new V3(),
  _peC = new V3(),
  _peD = new V3(),
  _peE = new V3(),
  _peF = new V3(),
  _peM = new THREE.Matrix4(),
  _peK = new THREE.Color();
/* un trait qui s'effile : la tête en y = 0, la queue en y = -1 */
const pdeM = Forme.enNombre(
  (() => {
    const g = new THREE.BufferGeometry(),
      P = [],
      C = [],
      n = 6;
    const pt = (x, y, c) => {
      P.push(x, y, 0);
      C.push(c, c, c);
    };
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n,
        w = u => (1 - u) * 0.5 + 0.04,
        c = u => Math.pow(1 - u, 1.6);
      pt(-w(a), -a, c(a));
      pt(w(a), -a, c(a));
      pt(w(b), -b, c(b));
      pt(-w(a), -a, c(a));
      pt(w(b), -b, c(b));
      pt(-w(b), -b, c(b));
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  })(),
  PDEN,
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LUEUR })
);
pdeM.renderOrder = -4;
Z2M.push(pdeM);
pluiesDEtoiles.brancher();
