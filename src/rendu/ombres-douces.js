/* ================= v421 : des ombres douces =================
   Sans ombre, une bête flotte. Chacune a maintenant la sienne, posée sur le sol, sans bord dur : ronde et courte à midi, longue et pâle le soir, bleue sous la lune.
   Quand un oiseau s'envole, son ombre le quitte et pâlit. */
class OmbresDouces extends Systeme {
  on = 1;
  B = null;
  st = { ombres: 0 };

  constructor() {
    super('OMD');
  }

  /* tous les corps qui marchent : leur largeur, leur longueur, leur hauteur, et la couleur qu'on en voit de loin */
  static corps() {
    const L = OmbresDouces.C;
    /* deux silhouettes par image : au bout d'une seconde, tout le monde a son ombre */
    for (let n = 0; n < 2 && OmbresDouces.vues < hulls.length; OmbresDouces.vues++) {
      const m = hulls[OmbresDouces.vues][0];
      if (!m.rig && !OmbresDouces.AUSSI().includes(m)) continue;
      L.push(OmbresDouces.mesurer(m));
      n++;
    }
    return L;
  }

  static C = [];
  static vues = 0;

  static AUSSI() {
    return [cnOrycte];
  }

  static mesurer(m) {
    const g = m.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox,
      C = g.attributes.color,
      P = g.attributes.position,
      c = new THREE.Color(0, 0, 0);
    /* chaque facette compte selon sa taille : le corps pèse plus que le bec */
    let n = 0;
    if (C && !g.index)
      for (let i = 0; i < C.count; i += 3) {
        _omdP.fromBufferAttribute(P, i);
        const a = _omdS
          .fromBufferAttribute(P, i + 1)
          .sub(_omdP)
          .cross(_omdT.fromBufferAttribute(P, i + 2).sub(_omdP))
          .length();
        c.r += a * C.getX(i);
        c.g += a * C.getY(i);
        c.b += a * C.getZ(i);
        n += a;
      }
    if (n) c.multiplyScalar(1 / n);
    return { m, l: 0.4 * (b.max.x - b.min.x), z: 0.42 * (b.max.z - b.min.z), cz: 0.5 * (b.max.z + b.min.z), h: b.max.y, c };
  }

  dessiner() {
    omdM.count = 0;
    if (!this.on || relief.play || plongee.on || positionDeVue.d > 18 || !hulls.length) return;
    const vc = contemplation.vc,
      nuit = vc.dot(directionDuSoleil) < -0.06,
      force = nuit ? 0.42 * Horloge.lune() : 0.86,
      a0 = Math.cos(0.12 + 0.03 * positionDeVue.d);
    for (const C of OmbresDouces.corps()) {
      const M = C.m.instanceMatrix.array;
      for (let i = 0; i < C.m.count && omdM.count < OMDN; i++) {
        const o = i * 16;
        _omdP.set(M[o + 12], M[o + 13], M[o + 14]);
        const r = _omdP.length();
        if (r < R) continue;
        _omdP.multiplyScalar(1 / r);
        if (_omdP.dot(vc) < a0) continue;
        this.poser(C, M, o, r, nuit, force);
      }
    }
    this.st.ombres = omdM.count;
  }

  poser(C, M, o, r, nuit, force) {
    const p = _omdP,
      g = Planete.rayonDuSol(p);
    if (g < R + 0.012) return;
    const haut = Math.max(0, r - g - 0.03),
      a = force * clamp(1 - haut / 1.3, 0, 1);
    if (a < 0.03) return;
    /* le sens de la lumière, à plat sur le sol */
    _omdS.copy(directionDuSoleil);
    if (nuit) _omdS.negate();
    const e = _omdS.dot(p);
    _omdS.addScaledVector(p, -e);
    if (_omdS.lengthSq() < 1e-6) _omdS.copy(Sphere.capAuHasard(p));
    _omdS.normalize();
    _omdT.crossVectors(p, _omdS);
    const ech = Math.hypot(M[o + 4], M[o + 5], M[o + 6]),
      jour = adoucirEntre(0.0, 0.16, e),
      pente = Math.min(2, Math.sqrt(Math.max(0, 1 - e * e)) / Math.max(0.2, e)) * jour,
      d = C.h * ech * 0.62 * pente;
    /* le corps et sa traînée se fondent en une seule ellipse */
    const xs = (M[o] * _omdS.x + M[o + 1] * _omdS.y + M[o + 2] * _omdS.z) * C.l,
      xt = (M[o] * _omdT.x + M[o + 1] * _omdT.y + M[o + 2] * _omdT.z) * C.l,
      zs = (M[o + 8] * _omdS.x + M[o + 9] * _omdS.y + M[o + 10] * _omdS.z) * C.z,
      zt = (M[o + 8] * _omdT.x + M[o + 9] * _omdT.y + M[o + 10] * _omdT.z) * C.z,
      ss = xs * xs + zs * zs + d * d * 0.22,
      tt = xt * xt + zt * zt,
      st = xs * xt + zs * zt,
      k = Math.sqrt((ss - tt) * (ss - tt) * 0.25 + st * st),
      m = (ss + tt) / 2,
      an = 0.5 * Math.atan2(2 * st, ss - tt),
      flou = 1.25 + haut * 0.8,
      u = Math.sqrt(m + k) * flou,
      v = Math.sqrt(Math.max(1e-6, m - k)) * flou,
      loin = -(d * 0.36 + haut * pente);
    _omdC
      .copy(p)
      .addScaledVector(_omdS, loin / R)
      .addScaledVector(_omdU.set(M[o + 8], M[o + 9], M[o + 10]), C.cz / R)
      .normalize();
    const y = Planete.rayonDuSol(_omdC) + 0.007;
    if (y < R + 0.018) return;
    _omdU
      .copy(_omdS)
      .multiplyScalar(Math.cos(an) * u)
      .addScaledVector(_omdT, Math.sin(an) * u);
    _omdV
      .copy(_omdS)
      .multiplyScalar(-Math.sin(an) * v)
      .addScaledVector(_omdT, Math.cos(an) * v);
    this.coucher(_omdU, y);
    this.coucher(_omdV, y);
    _omdM.makeBasis(_omdU, _omdC, _omdV).setPosition(_omdP.copy(_omdC).multiplyScalar(y));
    /* plus elle s'étire, plus elle pâlit */
    omdK.setRGB(a * (0.55 + 0.45 / (1 + 0.6 * pente)) * (nuit ? 1 : 0.55 + 0.45 * jour), 0, 0);
    Dessin.ajouter(omdM, _omdM, omdK);
  }

  /* l'axe de l'ombre suit la pente */
  coucher(a, y) {
    _omdQ
      .copy(_omdC)
      .addScaledVector(a, 0.7 / R)
      .normalize();
    const y2 = Math.min(y + 0.6 * a.length(), Math.max(y - 0.6 * a.length(), Planete.rayonDuSol(_omdQ) + 0.007));
    a.copy(_omdQ)
      .multiplyScalar(y2)
      .addScaledVector(_omdC, -y)
      .multiplyScalar(1 / 0.7);
  }
}
const ombresDouces = new OmbresDouces();
const OMDN = SUR_TELEPHONE ? 48 : 90;
const _omdP = new V3(),
  _omdS = new V3(),
  _omdT = new V3(),
  _omdU = new V3(),
  _omdV = new V3(),
  _omdC = new V3(),
  _omdQ = new V3(),
  _omdM = new THREE.Matrix4(),
  omdK = new THREE.Color();
/* elles assombrissent ce qui est dessous, elles ne le recouvrent pas */
const omdM = Forme.enNombre(
  new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2),
  OMDN,
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    vertexShader:
      'varying vec2 vO; varying float vA; void main() { vO = position.xz; vA = instanceColor.r; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader:
      'varying vec2 vO; varying float vA; void main() { float d = 1. - length(vO); float a = d * d * (3. - 2. * d) * vA * 1.25; gl_FragColor = vec4(mix(vec3(1.), vec3(.24, .27, .46), min(a, .9)), 1.); }'
  })
);
omdM.renderOrder = -3;
Z2M.push(omdM);
ombresDouces.brancher();
