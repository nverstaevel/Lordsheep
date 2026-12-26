/* ================= v362 : la brume des vallées =================
   Une vraie nappe : elle remplit le creux jusqu'à une hauteur, comme de l'eau, et les collines, les arbres, le dos des bêtes en dépassent.
   Elle monte avant l'aube, coule lentement vers le bas ; quand le soleil la touche elle se troue, se soulève en lambeaux, et la vallée reparaît. */
const NDB = SUR_TELEPHONE ? { v: 2, n: 17 } : { v: 3, n: 25 };
class NappeDeBrume extends Systeme {
  st = { matins: 0 };
  S = [];

  constructor() {
    super('NDB');
  }

  recommencer() {
    this.S = [];
    this.st.matins = 0;
    ndbM.visible = false;
  }

  /* le creux : son niveau, et le terrain sous chaque point de la nappe */
  poser(V) {
    const N = NDB.n,
      c = V.p,
      H = new Float32Array(N * N),
      P = [],
      ra = 0.115;
    Sphere.repere(c);
    const u = _b1.clone(),
      v = _b2.clone();
    let bas = 9;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * 2 - 1,
          y = (j / (N - 1)) * 2 - 1,
          p = c
            .clone()
            .addScaledVector(u, x * ra)
            .addScaledVector(v, y * ra)
            .normalize(),
          h = Planete.rayonDuSol(p) - R;
        P.push(p);
        H[j * N + i] = h;
        if (x * x + y * y < 0.3) bas = Math.min(bas, h);
      }
    return { V, P, H, bas, k: 0, ph: V.ph };
  }

  vivre(dt) {
    if (relief.play || !cielDesClimats.on) return;
    if ((this.ct = (this.ct || 0) - dt) > 0) return;
    this.ct = 1;
    const vc = contemplation.vc,
      L = cielDesClimats.V.filter(V => V.k > 0.05 && V.p.dot(vc) > 0.93).sort((a, b) => b.p.dot(vc) - a.p.dot(vc));
    this.S = this.S.filter(s => s.k > 0.01 || L.includes(s.V));
    for (const V of L) {
      if (this.S.length >= NDB.v) break;
      if (!this.S.some(s => s.V === V)) this.S.push(this.poser(V));
    }
  }

  dessiner(rdt, now) {
    let n = 0;
    const N = NDB.n,
      A = ndbA.array,
      K = ndbK.array,
      vu = !relief.play && positionDeVue.d < 19 && plongee.k < 0.3 && vieNocturne.k < 0.5;
    if (vu)
      for (const s of this.S) {
        const so = s.V.p.dot(directionDuSoleil),
          k = s.V.k * clamp((19 - positionDeVue.d) / 2, 0, 1);
        if (s.k < 0.1 && s.V.k > 0.1) this.st.matins++;
        s.k += (k - s.k) * Math.min(1, rdt * 0.7);
        if (s.k < 0.02) continue;
        /* le soleil la troue et la soulève */
        const troue = Sphere.adoucir(0.1, 0.34, so),
          niv = s.bas + 0.05 + 0.1 * s.k + 0.09 * troue,
          lum = clamp(0.8 + (so + 0.02) * 4, 0.36, 1.12),
          ro = clamp(1 - Math.abs(so - 0.06) / 0.2, 0, 1);
        for (let e = 0; e < 2; e++) {
          const y = niv - 0.035 * e;
          for (let j = 0; j < N; j++)
            for (let i = 0; i < N; i++, n++) {
              const o = j * N + i,
                p = s.P[o],
                x = (i / (N - 1)) * 2 - 1,
                z = (j / (N - 1)) * 2 - 1,
                q = Math.sqrt(x * x + z * z),
                w =
                  0.5 +
                  0.28 * Math.sin(x * 5.1 + now * 0.11 + s.ph + 1.3 * Math.sin(z * 3.3 - now * 0.07)) +
                  0.24 * Math.sin(z * 7.3 - now * 0.09 + 1.7 * Math.sin(x * 4.1 + e * 2 + now * 0.05)),
                r = R + Math.max(y + 0.012 * Math.sin(x * 6 + z * 5 + now * 0.25 + e), s.H[o] - 0.06),
                a =
                  s.k *
                  Sphere.adoucir(1, 0.62, q) *
                  Sphere.adoucir(-0.004, 0.055, y - s.H[o]) *
                  Sphere.adoucir(troue * 1.05 - 0.25, troue * 1.05 + 0.2, w);
              A[n * 3] = p.x * r;
              A[n * 3 + 1] = p.y * r;
              A[n * 3 + 2] = p.z * r;
              K[n * 4] = (0.9 + 0.1 * ro) * lum;
              K[n * 4 + 1] = (0.94 - 0.03 * ro) * lum;
              K[n * 4 + 2] = (1 - 0.08 * ro) * lum;
              K[n * 4 + 3] = 0.62 * a;
            }
        }
      }
    ndbM.visible = n > 0;
    if (!n) return;
    ndbM.geometry.setDrawRange(0, (n / (N * N)) * (N - 1) * (N - 1) * 6);
    ndbA.needsUpdate = ndbK.needsUpdate = true;
  }
}
const nappeDeBrume = new NappeDeBrume();
const ndbA = new THREE.BufferAttribute(new Float32Array(NDB.v * 2 * NDB.n * NDB.n * 3), 3),
  ndbK = new THREE.BufferAttribute(new Float32Array(NDB.v * 2 * NDB.n * NDB.n * 4), 4),
  ndbM = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
{
  const N = NDB.n,
    I = [];
  for (let s = 0; s < NDB.v * 2; s++)
    for (let j = 0; j < N - 1; j++)
      for (let i = 0; i < N - 1; i++) {
        const a = s * N * N + j * N + i;
        I.push(a, a + 1, a + N, a + 1, a + N + 1, a + N);
      }
  ndbM.geometry.setIndex(I);
  ndbM.geometry.setAttribute('position', ndbA).setAttribute('color', ndbK);
}
ndbM.frustumCulled = false;
ndbM.renderOrder = 4;
ndbM.visible = false;
scene.add(ndbM);
nappeDeBrume.brancher();
