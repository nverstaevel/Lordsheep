/* ================= v463 : les ombres portées =================
   Un arbre sans ombre a l'air posé sur une photo. On regarde donc le monde depuis le soleil : la silhouette des arbres, des rochers et des plantes
   se dessine dans une petite image, et le sol y lit s'il est à l'ombre. La nuit, c'est la lune qui regarde.
   L'image se refait par petits morceaux, quelques plantes à la fois, et ne change qu'une fois complète : aucune image n'attend. */
class OmbresPortees extends Systeme {
  static COTE = SUR_TELEPHONE ? 768 : 1280;
  /* en combien d'images on refait le tour des plantes */
  static MORCEAUX = SUR_TELEPHONE ? 10 : 5;
  on = 1;
  sources = [];
  scene = new THREE.Scene();
  oeil = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 16);
  morceau = 0;
  image = 0;
  st = { plantes: 0, tours: 0 };

  constructor() {
    super('OMP');
    const toile = () => {
      const t = new THREE.WebGLRenderTarget(OmbresPortees.COTE, OmbresPortees.COTE, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        stencilBuffer: false
      });
      t.texture.generateMipmaps = false;
      return t;
    };
    this.montree = toile();
    this.enCours = toile();
  }

  recommencer() {
    OMBP.force.value.w = 0;
  }

  /* une plante de plus qui fait de l'ombre : on reprend la forme de son contour, qui suit déjà tous ses mouvements */
  fairePorter(m) {
    const paire = hulls.find(h => h[0] === m);
    if (!paire) return;
    const contour = paire[1].material,
      avant = contour.onBeforeCompile,
      cle = contour.customProgramCacheKey(),
      matiere = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    matiere.onBeforeCompile = sh => {
      avant.call(contour, sh);
      /* un arbre devenu de verre garde son ombre */
      if (sh.uniforms.uFv) sh.uniforms.uFv.value = new THREE.Vector2(1, 0);
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <dithering_fragment>',
        'float oz = clamp(gl_FragCoord.z, 0., .9999) * 255.; gl_FragColor = vec4(floor(oz) / 255., fract(oz), 0., 1.);'
      );
    };
    matiere.customProgramCacheKey = () => cle + 'ombre';
    const n = m.instanceMatrix.count,
      x = new THREE.InstancedMesh(m.geometry, matiere, n);
    x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (m.instanceColor) {
      x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
      x.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    x.frustumCulled = false;
    x.count = 0;
    this.scene.add(x);
    this.sources.push({ m, x });
  }

  /* recopier les plantes proches : elles ne bougent pas, une fois par seconde suffit */
  recopier(s) {
    const M = s.m.instanceMatrix.array,
      C = s.m.instanceColor && s.m.instanceColor.array,
      X = s.x.instanceMatrix.array,
      K = s.x.instanceColor && s.x.instanceColor.array,
      c = this.centre,
      r2 = (this.demi * 1.6) ** 2;
    let n = 0;
    for (let i = 0; i < s.m.count; i++) {
      const o = i * 16;
      if ((M[o + 12] - c.x) ** 2 + (M[o + 13] - c.y) ** 2 + (M[o + 14] - c.z) ** 2 > r2) continue;
      for (let j = 0; j < 16; j++) X[n * 16 + j] = M[o + j];
      if (K && C) for (let j = 0; j < 3; j++) K[n * 3 + j] = C[i * 3 + j];
      n++;
    }
    s.x.count = n;
    s.x.visible = n > 0;
    s.x.instanceMatrix.updateRange.count = n * 16;
    s.x.instanceMatrix.needsUpdate = true;
    if (K) {
      s.x.instanceColor.updateRange.count = n * 3;
      s.x.instanceColor.needsUpdate = true;
    }
  }

  centre = new V3();
  lumiere = new V3();
  demi = 5;

  /* un nouveau tour : où est la lumière, et ce qu'elle doit voir */
  viser() {
    const vc = contemplation.vc,
      d = positionDeVue.d,
      jour = vc.dot(directionDuSoleil) > -0.03;
    this.lumiere.copy(directionDuSoleil);
    if (!jour) this.lumiere.negate();
    /* de près, l'horizon ; de loin, toute la face éclairée */
    this.demi = clamp(2.6 + (d - R) * 0.95, 4.2, 11.4);
    this.centre.copy(vc).multiplyScalar(R * lerp(1, 0.25, Sphere.adoucir(15, 24, d)));
    const o = this.oeil;
    o.left = o.bottom = -this.demi;
    o.right = o.top = this.demi;
    o.far = 2 * this.demi + 6;
    o.position.copy(this.centre).addScaledVector(this.lumiere, o.far / 2);
    o.up.set(0, 1, 0);
    o.lookAt(this.centre);
    o.updateMatrixWorld();
    o.updateProjectionMatrix();
    this.force = jour ? 1 : 0.5 * Horloge.lune();
    this.plantes = 0;
  }

  /* appelé après l'image : un morceau de la suivante */
  avancer() {
    if (!this.on || relief.play || plongee.on || chargement.on) {
      OMBP.force.value.w = 0;
      return;
    }
    /* une image sur deux suffit : entre deux tours, le soleil n'avance que d'un cheveu */
    if ((this.image ^= 1)) return;
    const n = this.sources.length,
      M = OmbresPortees.MORCEAUX;
    if (this.morceau === 0) this.viser();
    const a = Math.floor((this.morceau * n) / M),
      b = Math.floor(((this.morceau + 1) * n) / M);
    for (let i = 0; i < n; i++) {
      const s = this.sources[i],
        dedans = i >= a && i < b;
      if (dedans) {
        this.recopier(s);
        this.plantes += s.x.count;
      } else s.x.visible = false;
    }
    const cible = renderer.getRenderTarget(),
      vider = renderer.autoClear;
    renderer.setRenderTarget(this.enCours);
    renderer.autoClear = false;
    if (this.morceau === 0) {
      renderer.setClearColor(0xffffff, 1);
      renderer.clear(true, true, false);
      renderer.setClearColor(0x000000, 0);
    }
    renderer.render(this.scene, this.oeil);
    renderer.setRenderTarget(cible);
    renderer.autoClear = vider;
    if (++this.morceau < M) return;
    /* complète : on la montre */
    this.morceau = 0;
    [this.montree, this.enCours] = [this.enCours, this.montree];
    OMBP.image.value = this.montree.texture;
    OMBP.repere.value.multiplyMatrices(this.oeil.projectionMatrix, this.oeil.matrixWorldInverse);
    OMBP.force.value.set(this.lumiere.x, this.lumiere.y, this.lumiere.z, this.force);
    OMBP.epaisseur.value = 0.05 / this.oeil.far;
    this.st.plantes = this.plantes;
    this.st.tours++;
  }
}
const ombresPortees = new OmbresPortees();
for (const m of [
  leafMesh,
  treeMesh,
  jgArC,
  jgArT,
  knCim,
  knTro,
  ozEuC,
  ozEuT,
  ozBaF,
  ozBaT,
  mgTc,
  mgTr,
  plEraC,
  plEraT,
  plHeC,
  plHeT,
  plPin,
  plBam,
  ...['saule', 'bouleau', 'cerisier'].flatMap(k => [NTA[k].f, NTA[k].b]),
  mtSap,
  rockMesh,
  mtBloc,
  cactMesh,
  rhFeuille,
  cxFeuil,
  ozRoc,
  liG[2],
  liG[3],
  liG[4],
  liG[5]
])
  ombresPortees.fairePorter(m);
ombresPortees.brancher();
