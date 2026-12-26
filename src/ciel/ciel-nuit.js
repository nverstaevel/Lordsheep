/* ================= v211 : le ciel de nuit =================
   L'étoile du berger s'allume la première, une moitié de l'année au couchant, l'autre au levant. Tous les quatre ans une comète traverse l'automne et l'hiver.
   Et si l'on garde longtemps les yeux levés, les étoiles laissent leur trace : on voit la planète tourner. */
class CielDeNuit extends Systeme {
  k = 0;
  c = 0;
  a = 0;
  fi = 0;
  vu = {};
  st = {};
  on = 0;

  constructor() {
    super('ETO');
  }

  recommencer() {
    this.a = 0;
    this.vu = {};
  }

  dessiner(rdt, now) {
    const co = enContemplation() && !relief.play && !plongee.on && !sousLaTerre.on;
    const e = contemplation.vc.dot(directionDuSoleil),
      sol = vieNocturne.k > 0.5;
    /* l'étoile du berger : jamais loin du soleil */
    const bk =
      co && leCiel.u < 0
        ? Sphere.adoucir(0.12, -0.04, e) *
          Sphere.adoucir(-0.72, -0.45, e) *
          (1 - Math.min(1, cielsDeNuages.pl || 0) * 0.8) *
          (Planete.pleut(contemplation.vc) ? 0 : 1)
        : 0;
    this.k += (bk - this.k) * Math.min(1, rdt);
    const v = this.k > 0.02;
    etoB.visible = etoN.visible = v;
    if (v) {
      _et1.copy(directionDuSoleil).applyAxisAngle(_et2.set(0, 1, 0), (ecosysteme.si + ecosysteme.f) % 2 < 1 ? 0.62 : -0.62);
      _et1.y += 0.16;
      _et1.normalize().multiplyScalar(ciD).add(camera.position);
      etoN.position.copy(_et1);
      etoB.position.copy(_et1);
      const s = 4.6 * (1 + 0.1 * Math.sin(now * 2.3));
      etoB.scale.set(s, s, 1);
      etoB.material.opacity = 0.85 * this.k;
      etoN.material.opacity = this.k;
      if (this.k > 0.7) this.noter('etberger', contemplation.vc);
    }
    const c = co ? etoAn() : 0;
    this.c += (c - this.c) * Math.min(1, rdt * 0.5);
    etoC.m.visible = ciDome.visible && this.c > 0.02;
    if (etoC.m.visible) {
      etoC.m.material.uniforms.uK.value = this.c * leCiel.k;
      if (this.c * leCiel.k > 0.5 && _et1.copy(etoC.n).applyQuaternion(ciDome.quaternion).dot(camera.getWorldDirection(_et2)) > 0.75) {
        if (!this.vu.etcomete) memoireDePlanete.noter('☄️', 'Une comète est là, tout l’hiver. Elle reviendra dans quatre ans.');
        this.noter('etcomete', contemplation.vc);
      }
    }
    /* les yeux levés, longtemps */
    const lv =
      (ciDome.visible && sol && leCiel.k > 0.7 && Math.max(leCiel.lv, leCiel.pt) > 0.6 && contemplation.idle > 14) ||
      (this.on && ciDome.visible && leCiel.k > 0.4);
    this.a = lv ? Math.min(1, this.a + rdt / 75) : Math.max(0, this.a - rdt / 2.5);
    etoF.visible = this.a > 0.003;
    if (etoF.visible) {
      etoF.material.uniforms.uA.value = this.a * 1.15;
      etoF.material.uniforms.uK.value = leCiel.k * Math.min(1, this.a * 12) * 0.8;
      if (this.a > 0.35) this.noter('etfile', contemplation.vc);
    }
  }

  noter(k, p) {
    if (this.vu[k]) return;
    this.vu[k] = 1;
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const cielDeNuit = new CielDeNuit();
const _et1 = new V3(),
  _et2 = new V3();
const etoB = glowSprite('#fff4dc'),
  etoN = new THREE.Mesh(Forme.sphere(0.34, 10, 8), new THREE.MeshBasicMaterial({ color: '#fffdf4', transparent: true, depthWrite: false }));
for (const m of [etoB, etoN]) {
  m.visible = false;
  m.renderOrder = -3;
  if (!m.parent) scene.add(m);
}
/* la comète : une tête, deux queues ; la poussière s'attarde, le gaz file droit */
const etoC = (() => {
  const P = [],
    C = [],
    S = [],
    r = meGraine(1986),
    h = ciP(12.6, 44),
    n = h.clone().normalize(),
    up = new V3(0.35, 1, -0.2).addScaledVector(n, -new V3(0.35, 1, -0.2).dot(n)).normalize(),
    sd = new V3().crossVectors(n, up),
    a = (p, s, c, k) => {
      P.push(p.x, p.y, p.z);
      C.push(c[0] * k, c[1] * k, c[2] * k);
      S.push(s);
    };
  a(h, 13, [1, 0.98, 0.9], 1);
  a(h, 7.5, [1, 1, 1], 1);
  for (let i = 0; i < 760; i++) {
    const u = Math.pow(r(), 0.75),
      g = i % 4 === 0,
      w = (g ? 0.35 : 0.7 + 3.1 * u) * (r() + r() + r() - 1.5),
      l = (g ? 25 : 19) * u,
      x = h
        .clone()
        .addScaledVector(up, l)
        .addScaledVector(sd, w + (g ? 0 : 5.2 * u * u));
    a(x, 2.2 + 3.6 * (1 - u), g ? [0.55, 0.76, 1] : [1, 0.92, 0.74], 0.95 - 0.55 * u);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  G.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3));
  G.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
  const m = new THREE.Points(
    G,
    new THREE.ShaderMaterial({
      uniforms: { uK: { value: 0 }, uR: ciU.uR },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'attribute vec3 aC; attribute float aS; uniform float uK, uR; varying vec4 vC; void main() { vC = vec4(aC, uK * (aS > 6. ? .9 : .3)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = aS * uR * 1.5; }',
      fragmentShader:
        'varying vec4 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 1.6); gl_FragColor = vec4(vC.rgb, a * vC.a); }'
    })
  );
  m.frustumCulled = false;
  m.renderOrder = -4;
  m.visible = false;
  ciDome.add(m);
  return { m, n };
})();
/* les filés : chaque étoile tire derrière elle un arc autour du pôle */
const etoF = (() => {
  const src = ciDome.children.find(m => m.isPoints && m !== etoC.m).geometry,
    A = src.attributes.position.array,
    K = src.attributes.aC.array,
    Z = src.attributes.aS.array,
    P = [],
    C = [],
    U = [],
    O = [];
  for (let i = 0; i < Z.length; i++) if (Z[i] > 2.3) O.push(i);
  O.sort((a, b) => Z[b] - Z[a]);
  const N = Math.min(SUR_TELEPHONE ? 260 : 420, O.length),
    E = 14;
  for (let q = 0; q < N; q++) {
    const i = O[q],
      k = clamp(Z[i] / 6, 0.28, 0.9);
    for (let j = 0; j < E; j++)
      for (const e of [0, 1]) {
        P.push(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]);
        C.push(K[i * 3], K[i * 3 + 1], K[i * 3 + 2], k * (1 - ((j + e) / E) * 0.75));
        U.push((j + e) / E);
      }
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  G.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4));
  G.setAttribute('aU', new THREE.Float32BufferAttribute(U, 1));
  const m = new THREE.LineSegments(
    G,
    new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uK: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute vec4 aC; attribute float aU; uniform float uA, uK; varying vec4 vC; void main() { float a = aU * uA, c = cos(a), s = sin(a); vec3 p = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c); vC = vec4(aC.rgb, aC.a * uK); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'varying vec4 vC; void main() { gl_FragColor = vC; }'
    })
  );
  m.frustumCulled = false;
  m.renderOrder = -6;
  m.visible = false;
  ciDome.add(m);
  return m;
})();
const etoAn = () =>
  ecosysteme.year % 4 === 1 && (ecosysteme.si === 2 || ecosysteme.si === 3)
    ? Sphere.adoucir(0, 0.3, ecosysteme.si === 2 ? ecosysteme.f : 1) *
      (ecosysteme.si === 3 ? 1 - Sphere.adoucir(0.65, 0.95, ecosysteme.f) : 1)
    : 0;

cielDeNuit.brancher();
