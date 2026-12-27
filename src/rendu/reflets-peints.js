/* ================= v423 : des reflets dans l'eau calme =================
   Un cygne, sur un lac sans vent, a toujours quelqu'un sous lui. Le reflet n'est pas une copie : quelques touches de la même couleur, qui tremblent et se défont en s'éloignant.
   Que le vent se lève, et il n'y a plus personne. */
class RefletsPeints extends Systeme {
  on = 1;
  k = 0;
  st = { reflets: 0 };

  constructor() {
    super('RFP');
  }

  dessiner(rdt, now) {
    rpxM.count = 0;
    const calme =
      this.on && !relief.play && !plongee.on && positionDeVue.d < 17 && ruisseaux.on && ruisseaux.L && ruisseaux.ice < 0.2 && hulls.length
        ? adoucirEntre(1.7, 1.05, leVent) * (Planete.pleut(contemplation.vc) ? 0 : 1)
        : 0;
    this.k += (calme - this.k) * Math.min(1, rdt * 0.8);
    if (this.k < 0.03) return;
    rpxM.material.uniforms.uT.value = now;
    const L = ruisseaux.L.filter(l => l.c.dot(contemplation.vc) > 0.96);
    for (const C of OmbresDouces.corps()) {
      const M = C.m.instanceMatrix.array;
      for (let i = 0; i < C.m.count && rpxM.count < RPN; i++) {
        const o = i * 16;
        _rpxP.set(M[o + 12], M[o + 13], M[o + 14]);
        const r = _rpxP.length();
        if (r < R) continue;
        _rpxP.multiplyScalar(1 / r);
        if (_rpxP.dot(contemplation.vc) < 0.965) continue;
        const l = L.find(l => Sphere.distance(_rpxP, l.c) < l.r + 0.012);
        /* sur un lac ; ou sur une anse, là où la mer est basse et tranquille */
        if (l) this.refleter(C, M, o, r, R * (1 + l.lv) + 0.0205);
        else if (r < R + 0.2 && Planete.altitude(_rpxP) < 0.001) this.refleter(C, M, o, r, R + 0.024);
      }
    }
    this.st.reflets = rpxM.count;
  }

  refleter(C, M, o, r, y) {
    const jour = adoucirEntre(-0.15, 0.2, _rpxP.dot(directionDuSoleil)),
      haut = r - y;
    if (haut < -0.12 || haut > 0.35) return;
    /* le reflet descend toujours vers celui qui regarde */
    _rpxD.copy(_rpxP).multiplyScalar(-y).add(camera.position).normalize();
    const s = _rpxD.dot(_rpxP);
    _rpxD.addScaledVector(_rpxP, -s).normalize();
    _rpxX.crossVectors(_rpxP, _rpxD);
    const ech = Math.hypot(M[o + 4], M[o + 5], M[o + 6]),
      h = C.h * ech * 0.85,
      cot = Math.min(1.7, Math.sqrt(Math.max(0, 1 - s * s)) / Math.max(0.25, s)),
      z = Math.abs(M[o + 8] * _rpxX.x + M[o + 9] * _rpxX.y + M[o + 10] * _rpxX.z) * C.z,
      x = Math.abs(M[o] * _rpxX.x + M[o + 1] * _rpxX.y + M[o + 2] * _rpxX.z) * C.l,
      w = Math.max(x, z) * 0.95,
      lon = Math.max(0.03, h * cot + Math.max(0, haut) * cot);
    _rpxM.makeBasis(_rpxX.multiplyScalar(w), _rpxP, _rpxD.multiplyScalar(lon));
    _rpxM.setPosition(_rpxP.multiplyScalar(y));
    Dessin.ajouter(rpxM, _rpxM, rpxK.copy(C.c).multiplyScalar(0.28 + 0.72 * jour));
    rpxM.material.uniforms.uK.value = this.k;
  }
}
const refletsPeints = new RefletsPeints();
const RPN = SUR_TELEPHONE ? 16 : 30;
const _rpxP = new V3(),
  _rpxD = new V3(),
  _rpxX = new V3(),
  _rpxM = new THREE.Matrix4(),
  rpxK = new THREE.Color();
const rpxM = Forme.enNombre(
  new THREE.PlaneGeometry(2, 1, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5),
  RPN,
  new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    vertexShader:
      'varying vec2 vO; varying vec3 vC; varying float vI; void main() { vO = position.xz; vC = instanceColor; vI = dot(instanceMatrix[3].xyz, vec3(3.1, 1.7, 2.3)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, uK; varying vec2 vO; varying vec3 vC; varying float vI; void main() {
      float y = vO.y, x = vO.x + (.07 + .3 * y) * sin(y * 19. - uT * 2.1 + vI) + .08 * sin(y * 41. + uT * 1.3);
      float w = .92 * sqrt(max(0., 1. - y * y * .85)), a = smoothstep(w, w * .72, abs(x));
      a *= mix(1., smoothstep(-.15, .35, sin(y * 46. - uT * 1.6 + 2. * sin(vO.x * 2. + vI))), smoothstep(.12, .6, y)) * (1. - smoothstep(.55, 1., y));
      gl_FragColor = vec4(vC * .92, a * .72 * uK); }`
  })
);
rpxM.renderOrder = 3;
Z2M.push(rpxM);
refletsPeints.brancher();
