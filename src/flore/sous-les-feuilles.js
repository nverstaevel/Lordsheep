/* ================= v325 : la lumière dans les feuillages =================
   Sous les arbres l'ombre n'est pas pleine : le soleil passe entre les feuilles et pose au sol des taches qui bougent avec le vent.
   À contre-jour les feuilles s'allument. À l'aube, une brume basse dort entre les troncs ; le premier soleil la dore, puis la boit. */
const SBU = { value: new THREE.Vector4(0, 0.5, 1, 0) };
class SousFeuilles extends Systeme {
  t = 0;
  tb = 0;
  /* les nappes de brume */
  N = Array.from({ length: SUR_TELEPHONE ? 8 : 14 }, () => ({ p: new V3(), k: 0, on: 0, ph: rnd(0, 9), l: 1 }));
  st = { taches: 0, brumes: 0 };

  constructor() {
    super('SBO');
  }

  recommencer() {
    this.t = 0;
    for (const n of this.N) n.k = n.on = 0;
  }

  /* tout ce qui porte des feuilles, et combien il en porte encore */
  feuillages() {
    const nu =
        ecosysteme.si === 3
          ? 0.3
          : ecosysteme.si === 2
            ? 1 - 0.5 * ecosysteme.f
            : ecosysteme.si === 0
              ? 0.5 + 0.5 * Math.min(1, ecosysteme.f * 2)
              : 1,
      L = [];
    for (const t of arbres) if (!t.dead && t.amt >= 1) L.push([t.p, 0.036 * t.s, nu * Math.min(1, t.amt / 2)]);
    for (const [E, r] of [
      [savane.A, 0.05],
      [jungle.E, 0.05],
      [bushAustralien.E, 0.036]
    ])
      for (const t of E || []) if (t.p) L.push([t.p, r * (t.s || 1), 0.85]);
    return L;
  }

  /* la couverture des feuilles, rangée dans la quatrième case de la carte des traces */
  couvrir() {
    const B = tracesDesSaisons.B;
    for (let i = 3; i < B.length; i += 4) B[i] = 0;
    const L = this.feuillages();
    for (const [p, r, k] of L) {
      if (Math.abs(p.y) > 0.95) continue;
      const cy = Math.sqrt(1 - p.y * p.y),
        fx = (Math.atan2(p.z, p.x) / TAU + 0.5) * TRW,
        fy = (Math.asin(p.y) / Math.PI + 0.5) * TRH,
        ty = Math.PI / TRH,
        tx = (TAU / TRW) * cy,
        ry = Math.ceil((r * 1.4) / ty),
        rx = Math.ceil((r * 1.4) / tx);
      for (let y = Math.max(0, Math.floor(fy) - ry); y <= Math.min(TRH - 1, Math.floor(fy) + ry); y++)
        for (let x = Math.floor(fx) - rx; x <= Math.floor(fx) + rx; x++) {
          const d = Math.hypot((x + 0.5 - fx) * tx, (y + 0.5 - fy) * ty) / r,
            i = (y * TRW + ((x + TRW) % TRW)) * 4 + 3;
          B[i] = Math.max(B[i], 255 * k * Sphere.adoucir(1.4, 0.55, d));
        }
    }
    this.st.taches = L.length;
    trTex.needsUpdate = true;
  }

  /* une nappe se pose là où au moins trois troncs se serrent */
  poserUneNappe(n) {
    const t = pick(arbres);
    if (!t || t.dead || t.p.dot(contemplation.vc) < 0.955) return false;
    let v = 0;
    for (const o of arbres) if (o !== t && !o.dead && o.p.dot(t.p) > 0.9965) v++;
    if (v < 2) return false;
    const q = Sphere.autourDe(
      t.p,
      0.04,
      q => Planete.altitude(q) > NIVEAU_DES_TERRES && !this.N.some(o => o !== n && o.on && Sphere.distance(o.p, q) < 0.045),
      6
    );
    if (!q) return false;
    n.p.copy(q);
    n.on = 1;
    n.l = rnd(1.1, 1.8);
    this.st.brumes++;
    return true;
  }

  vivre(dt) {
    if (relief.play) return;
    if ((this.t -= dt) > 0) return;
    this.t = 9;
    this.couvrir();
  }

  /* ce que l'aube, l'humidité et la saison laissent de brume ici */
  fraicheur(p) {
    const e = p.dot(directionDuSoleil),
      sai = ecosysteme.si === 2 ? 1 : ecosysteme.si === 0 ? 0.8 : ecosysteme.si === 1 ? 0.45 : 0.55;
    if (Horloge.montee({ p }) <= 0) return 0;
    return (
      sai *
      Sphere.adoucir(-0.2, -0.04, e) *
      Sphere.adoucir(0.4, 0.16, e) *
      (1 - 0.9 * Math.min(1, orages.s || 0)) *
      (Planete.pleut(p) ? 0.2 : 1)
    );
  }

  dessiner(rdt, now) {
    SBU.value.set(now, clamp(leVent, 0.3, 1.6), relief.play ? 0 : 1, 0);
    sbBru.count = 0;
    if (relief.play || positionDeVue.d > 19) return;
    if ((this.tb -= rdt) <= 0) {
      this.tb = 0.4;
      if (this.fraicheur(contemplation.vc) > 0.05) {
        const n = this.N.find(n => !n.on);
        if (n) for (let i = 0; i < 6 && !this.poserUneNappe(n); i++);
      }
    }
    for (const n of this.N) {
      if (!n.on) continue;
      const w = n.p.dot(contemplation.vc) > 0.94 ? this.fraicheur(n.p) : 0;
      n.k += (w - n.k) * Math.min(1, rdt * 0.7);
      if (n.k < 0.02 && w < 0.02) {
        n.on = n.k = 0;
        continue;
      }
      /* elle glisse, à peine */
      Sphere.decaler(n.p, 0.008 * Math.sin(now * 0.05 + n.ph), n.ph, _pl1);
      _pl2.copy(camera.position).normalize().sub(_pl1);
      _pl2.addScaledVector(_pl1, -_pl2.dot(_pl1));
      if (_pl2.lengthSq() < 1e-8) continue;
      Dessin.repereEn(_pl1, _pl2.normalize(), Planete.rayonDuSol(_pl1) - 0.03, 1);
      _zM.scale(_pl3.set(n.l * (1 + 0.08 * Math.sin(now * 0.13 + n.ph)), 0.44 + 0.06 * Math.sin(now * 0.2 + n.ph * 2), 1));
      const e = _pl1.dot(directionDuSoleil),
        o = Sphere.adoucir(-0.04, 0.12, e),
        b = n.k * (0.5 + 0.45 * o);
      Dessin.ajouter(sbBru, _zM, _plC.setRGB(b, b * (0.98 - 0.14 * o), b * (1.05 - 0.38 * o)));
    }
    if (sbBru.count) {
      sbBru.instanceMatrix.needsUpdate = true;
      sbBru.instanceColor.needsUpdate = true;
    }
  }
}
const sousFeuilles = new SousFeuilles();
/* la brume : un voile large et bas, sans bord */
const sbBru = Forme.enNombre(
  (() => {
    const g = new THREE.PlaneGeometry(1, 1, 1, 1);
    g.translate(0, 0.5, 0);
    return g;
  })(),
  SUR_TELEPHONE ? 8 : 14,
  new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    side: THREE.DoubleSide,
    ...LUEUR,
    map: (() => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 32;
      const x = c.getContext('2d'),
        I = x.createImageData(128, 32);
      for (let j = 0; j < 32; j++)
        for (let i = 0; i < 128; i++) {
          const u = (i - 63.5) / 63.5,
            w = 1 - j / 31,
            a =
              Math.max(0, 1 - u * u) ** 1.7 *
              Sphere.adoucir(0, 0.25, w) *
              Sphere.adoucir(1, 0.3 + 0.12 * Math.sin(u * 7 + 1) + 0.08 * Math.sin(u * 13), w);
          I.data.set([255, 255, 255, 255 * a], (j * 128 + i) * 4);
        }
      x.putImageData(I, 0, 0);
      return new THREE.CanvasTexture(c);
    })()
  })
);
/* les feuilles à contre-jour : la lumière les traverse quand on regarde vers le soleil */
const sbContreJour = m => {
  const avant = m.onBeforeCompile;
  m.onBeforeCompile = sh => {
    avant(sh);
    sh.fragmentShader = sh.fragmentShader.replace(
      '/*LUEAU*/',
      `{ float tj = smoothstep(.1, .92, dot(normalize(vWP - cameraPosition), uSun)) * smoothstep(-.06, .1, nd) * (1. - .7 * om); gl_FragColor.rgb += (lb * vec3(1.25, 1.1, .25) + vec3(.05, .045, 0.)) * tj * .55 * lk; }`
    );
  };
  const cle = m.customProgramCacheKey;
  m.customProgramCacheKey = () => cle() + 'contrejour';
  m.needsUpdate = true;
};
for (const m of [leafMesh, mtSap, knCim, jgArC]) sbContreJour(m.material);
sousFeuilles.brancher();
