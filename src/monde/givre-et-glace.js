/* ================= v364 : le givre, et la glace qui commence par le bord =================
   Les nuits claires d'automne et de fin d'hiver blanchissent l'herbe ; le soleil efface tout ligne par ligne et l'ombre des arbres garde la sienne un peu plus longtemps.
   Le lac, lui, gèle par la rive : une dentelle mince, des aiguilles qui s'avancent, puis des plaques. Au dégel, c'est par là aussi que l'eau revient. */
const GIG = SUR_TELEPHONE ? { l: 2, n: 72, f: 40 } : { l: 3, n: 110, f: 90 };
class GivreEtGlace extends Systeme {
  st = { givres: 0, bords: 0 };
  givre = 0;
  L = [];
  ct = 0;

  constructor() {
    super('GIG');
  }

  recommencer() {
    this.st = { givres: 0, bords: 0 };
    this.givre = this.ct = 0;
    this.L = [];
    NEIU.value.w = 0;
    gigM.visible = false;
    gigF.count = 0;
  }

  /* le froid de la saison : rien en été, un peu dès le milieu de l'automne, encore aux premiers jours du printemps */
  static froid() {
    const s = ecosysteme.si + ecosysteme.f;
    return s < 0.55 ? 1 - Sphere.adoucir(0.25, 0.55, s) : Sphere.adoucir(2.25, 2.7, s);
  }

  vivre(dt) {
    if (relief.play) return;
    const vc = contemplation.vc,
      f = GivreEtGlace.froid(),
      g = f * (1 - 0.7 * clamp(orages.s - 0.5, 0, 1)) * (Planete.pleut(vc) ? 0 : 1);
    if (this.givre < 0.5 && g > 0.5 && this.givre + dt * 0.05 >= 0.5) this.st.givres++;
    this.givre += clamp(g - this.givre, -dt * 0.05, dt * 0.05);
    NEIU.value.w = this.givre;
    if ((this.ct -= dt) > 0) return;
    this.ct = 1;
    this.L = ruisseaux.on
      ? ruisseaux.L.filter(l => l.c.dot(vc) > 0.93 && climats.aleatoire(l.c) < 0.5)
          .sort((a, b) => b.c.dot(vc) - a.c.dot(vc))
          .slice(0, GIG.l)
      : [];
    for (const l of this.L) {
      const e = l.c.dot(directionDuSoleil),
        b = f * (0.62 + 0.38 * Sphere.adoucir(0.3, -0.2, e));
      if ((l.gib || 0) < 0.3 && b > 0.3) this.st.bords++;
      l.gib = (l.gib || 0) + clamp(b - (l.gib || 0), -0.03, 0.03);
    }
  }

  /* le point du lac à la distance d (1 = la rive) dans la direction a */
  static rive(l, a, d, out) {
    const k =
      (d * l.r * lcK(l)) / ((1 + 0.09 * Math.sin(a * 3 + l.ph)) * Math.hypot(Math.cos(a) * (1 - l.el), Math.sin(a) * (1 + l.el * 0.6)));
    _gi1.crossVectors(l.c, l.ax);
    return out
      .copy(l.c)
      .addScaledVector(l.ax, Math.cos(a) * k)
      .addScaledVector(_gi1, Math.sin(a) * k)
      .normalize();
  }

  /* la glace bouge à peine : deux fois par seconde suffisent */
  dessiner(rdt) {
    if (relief.play || positionDeVue.d > 18 || !this.L.length) {
      gigF.count = 0;
      gigM.visible = false;
      this.ft = 0;
      return;
    }
    if ((this.ft = (this.ft || 0) - rdt) > 0) return;
    this.ft = 0.5;
    let n = 0;
    gigF.count = 0;
    gigM.visible = false;
    const A = gigA.array,
      K = gigK.array;
    for (const l of this.L) {
      const g = l.gib || 0,
        e = l.c.dot(directionDuSoleil),
        lum = clamp(0.75 + e * 2.2, 0.32, 1.06),
        /* quand tout le lac est pris, la dentelle se confond avec la glace */
        k = Math.min(1, g * 2.2) * (1 - 0.75 * ruisseaux.ice);
      if (g < 0.04 || k < 0.03) continue;
      const w = 0.07 + 0.34 * g;
      /* là où l'eau s'en va (le seuil d'une cascade), pas de glace dans le vide */
      if (!l.gih)
        l.gih = Array.from({ length: GIG.n }, (_, i) =>
          Planete.altitude(GivreEtGlace.rive(l, (i / GIG.n) * TAU, 1.04, _gi2)) > l.lv - 0.002 ? 1 : 0
        );
      for (let i = 0; i <= GIG.n; i++) {
        const a = (i / GIG.n) * TAU,
          ai = i % GIG.n,
          tenu = l.gih[ai] * l.gih[(ai + 1) % GIG.n] * l.gih[(ai + GIG.n - 1) % GIG.n],
          h = Math.abs(Math.sin(ai * 12.9 + l.ph * 7) * 43758.5) % 1,
          /* des aiguilles, et entre elles des baies d'eau noire */
          p = w * (0.35 + 0.65 * h * (ai % 2 ? 1 : 0.45) + 0.25 * Math.sin(a * 5 + l.ph));
        for (const [j, d, c, al] of [
          [0, 1.05, 1, 0.92],
          [1, 1 - p * 0.45, 0.93, 0.8],
          [2, 1 - Math.max(0.02, p), 1.08, 0.5]
        ]) {
          GivreEtGlace.rive(l, a, d, _gi2);
          const r = R * (1 + l.lv) + 0.012 - 0.002 * j,
            o = n * 3 + j;
          A[o * 3] = _gi2.x * r;
          A[o * 3 + 1] = _gi2.y * r;
          A[o * 3 + 2] = _gi2.z * r;
          K[o * 4] = 0.86 * c * lum;
          K[o * 4 + 1] = 0.95 * c * lum;
          K[o * 4 + 2] = Math.min(1.1, 1.03 * c * lum + 0.04);
          K[o * 4 + 3] = al * k * tenu;
        }
        n++;
      }
      /* les fleurs de givre, sur la rive et sur la jeune glace */
      if (positionDeVue.d < 15.5 && this.givre > 0.25)
        for (let i = 0; i < GIG.f / this.L.length; i++) {
          const a = i * 2.39996 + l.ph,
            h = (i * 0.618) % 1;
          GivreEtGlace.rive(l, a, i % 3 ? 1.06 + 0.22 * h : 1 - 0.18 * h * g, _gi2);
          _gi3.crossVectors(_gi2, l.ax).normalize();
          Dessin.repereEn(
            _gi2,
            _gi3,
            i % 3 ? Planete.rayonDuSol(_gi2) : R * (1 + l.lv) + 0.012,
            this.givre * (0.6 + 0.8 * h) * (1 - Sphere.adoucir(0.12, 0.4, e)),
            0,
            0,
            a * 3
          );
          Dessin.ajouter(gigF, _zM);
        }
    }
    if (gigF.count) gigF.instanceMatrix.needsUpdate = true;
    if (!n) return;
    gigM.visible = true;
    gigM.geometry.setDrawRange(0, (n / (GIG.n + 1)) * GIG.n * 12);
    gigA.needsUpdate = gigK.needsUpdate = true;
  }
}
const givreEtGlace = new GivreEtGlace();
const _gi1 = new V3(),
  _gi2 = new V3(),
  _gi3 = new V3();
const gigA = new THREE.BufferAttribute(new Float32Array(GIG.l * (GIG.n + 1) * 9), 3),
  gigK = new THREE.BufferAttribute(new Float32Array(GIG.l * (GIG.n + 1) * 12), 4),
  gigM = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
{
  const I = [];
  for (let l = 0; l < GIG.l; l++)
    for (let i = 0; i < GIG.n; i++)
      for (let j = 0; j < 2; j++) {
        const a = (l * (GIG.n + 1) + i) * 3 + j;
        I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
      }
  gigM.geometry.setIndex(I);
  gigM.geometry.setAttribute('position', gigA).setAttribute('color', gigK);
}
gigM.frustumCulled = false;
gigM.renderOrder = 3;
gigM.visible = false;
scene.add(gigM);
/* une fleur de givre : des plumes de cristal en étoile */
const gigF = Forme.enNombre(
  (() => {
    const L = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU,
        i = 0.5 + 0.25 * (k % 2),
        x = Math.sin(a) * i,
        z = Math.cos(a) * i;
      L.push(Forme.branche(Forme.point(0, 0, 0), Forme.point(x * 0.036, 0.03, z * 0.036), 0.0022, 0.0004, '#eef8ff'));
      for (const s of [1, -1])
        L.push(
          Forme.branche(
            Forme.point(x * 0.018, 0.015, z * 0.018),
            Forme.point(x * 0.028 + s * z * 0.012, 0.026, z * 0.028 - s * x * 0.012),
            0.0014,
            0.0003,
            '#ffffff'
          )
        );
    }
    return Forme.assembler(L);
  })(),
  GIG.f + 4,
  Forme.matiereBD({ vertexColors: true })
);
Z2M.push(gigF);
givreEtGlace.brancher();
