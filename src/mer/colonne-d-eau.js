/* ================= v313 : la colonne d'eau =================
   De la surface au grand fond, d'un seul geste : on entre juste sous les vagues, on descend en zoomant.
   La lumière baisse avec les mètres. Et chaque soir la moitié de la mer monte : des bêtes grosses comme un grain de riz, et derrière elles tous ceux qui les mangent. À l'aube, tout redescend. */
const COE_N = SUR_TELEPHONE ? 90 : 170;
class ColonneDEau extends Systeme {
  nuit = 0;

  constructor() {
    super('COE');
  }

  recommencer() {
    this.nuit = 0;
    coePl.visible = false;
  }

  /* 0 en plein jour, 1 en pleine nuit ; la montée prend son temps */
  heure(p) {
    return Sphere.adoucir(0.16, -0.16, p.dot(directionDuSoleil));
  }

  vivre(dt) {
    const p = contemplation.vc;
    this.nuit += (this.heure(p) - this.nuit) * Math.min(1, dt * 0.25);
  }

  /* --- la plongée --- */
  /* ce que regarde la caméra : sous les vagues quand on vient d'entrer, près du fond quand on a tout zoomé */
  viser(sol, D) {
    const u = Sphere.adoucir(0.38, 1.3, D),
      bas = sol + 0.07 + 0.09 * Math.min(1, D);
    return bas + Math.max(0, R - 0.17 - bas) * u;
  }

  /* quand on ne touche à rien, on coule doucement */
  couler(rdt) {
    if (contemplation.idle > 3 && plongee.on && plongee.D > 0.72 && !confortDeVue.fol) plongee.D = Math.max(0.72, plongee.D - rdt * 0.045);
  }

  /* la couleur de l'eau, du bleu clair au bleu de nuit */
  teinter(couleur, metres) {
    return couleur.lerp(coeC, 0.85 * Sphere.adoucir(0.3, 0.95, metres));
  }

  /* le nuage qui monte : au fond le jour, à la surface la nuit, et chaque grain s'y allume un instant */
  dessiner(rdt, now) {
    const vu = plongee.k > 0.4 && !relief.play;
    coePl.visible = vu;
    if (!vu) return;
    const c = camera.position,
      up = _coA.copy(c).normalize(),
      sol = ocean.sol(up),
      haut = R - 0.03,
      H = Math.max(0.1, haut - sol),
      milieu = lerp(0.2, 0.78, this.nuit),
      ep = 0.16 + 0.1 * Math.sin(Math.PI * this.nuit),
      a = coePl.geometry.attributes.position;
    Dessin.repereEn(up, _coB.copy(nordDeLaVue).addScaledVector(up, -nordDeLaVue.dot(up)).normalize(), sol, 1);
    coePl.matrix.copy(_zM);
    /* les grains restent dans l'eau : on les fait défiler à l'envers de la caméra */
    if (this.pos) {
      _coC.copy(c).sub(this.pos);
      this.dx = (this.dx || 0) + _coC.dot(_coD.setFromMatrixColumn(_zM, 0));
      this.dz = (this.dz || 0) + _coC.dot(_coD.setFromMatrixColumn(_zM, 2));
    }
    (this.pos = this.pos || new V3()).copy(c);
    const L = 1.5,
      m = v => v - L * Math.floor(v / L) - L / 2;
    for (let i = 0; i < COE_N; i++) {
      const g = coeG[i],
        y = clamp(milieu + g.y * ep + 0.02 * Math.sin(now * g.v + g.p), 0.02, 0.98);
      a.setXYZ(
        i,
        m(g.x + 0.05 * Math.sin(now * 0.2 + g.p) - (this.dx || 0)),
        y * H,
        m(g.z + 0.05 * Math.cos(now * 0.17 + g.p) - (this.dz || 0))
      );
    }
    a.needsUpdate = true;
    coePl.material.color.set('#e8f6ff').lerp(coeL, this.nuit);
    coePl.material.opacity = 0.4 + 0.45 * this.nuit * (0.7 + 0.3 * Math.sin(now * 1.3));
    coePl.material.size = 0.007 + 0.006 * this.nuit;
  }
}
const colonneDEau = new ColonneDEau();
const coeC = new THREE.Color('#0f3f6e'),
  coeL = new THREE.Color('#7af0e0'),
  _coA = new V3(),
  _coB = new V3(),
  _coC = new V3(),
  _coD = new V3(),
  coeG = Array.from({ length: COE_N }, (_, i) => ({
    x: ((i * 0.618) % 1) * 1.5,
    z: ((i * 0.7549) % 1) * 1.5,
    y: ((i * 0.5698) % 1) * 2 - 1,
    v: 0.4 + ((i * 0.31) % 0.7),
    p: i * 2.4
  }));
const coePl = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(COE_N * 3), 3)),
  new THREE.PointsMaterial({ size: 0.009, transparent: true, depthWrite: false, opacity: 0.6 })
);
/* des grains ronds */
coePl.material.onBeforeCompile = sh => {
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <color_fragment>',
    '#include <color_fragment>\ndiffuseColor.a *= 1.0 - smoothstep(.22, .5, length(gl_PointCoord - .5));'
  );
};
coePl.matrixAutoUpdate = false;
coePl.frustumCulled = false;
coePl.visible = false;
coePl.renderOrder = 26;
scene.add(coePl);
colonneDEau.brancher();
