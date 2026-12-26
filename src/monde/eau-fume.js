/* ================= v263 : l'eau qui fume =================
   Quand la nuit a été froide, le lac est plus chaud que l'air : à l'aube il fume. De minces colonnes tournent, se penchent, se défont. Le premier rayon les emporte. */
class BrumesDEau extends Systeme {
  k = 0;

  constructor() {
    super('BRS');
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !ruisseaux.on) return;
  }

  dessiner(rdt, now) {
    brsM.count = 0;
    if (relief.play || !ruisseaux.on || positionDeVue.d > 22 || !ruisseaux.L.length) return;
    for (const l of ruisseaux.L) {
      const e = l.c.dot(directionDuSoleil);
      if (l.c.dot(contemplation.vc) < 0.94) continue;
      const m = Horloge.montee({ p: l.c }) > 0 ? 1 : 0,
        fr = ecosysteme.si === 2 ? 0.9 : ecosysteme.si === 0 ? 0.7 : ecosysteme.si === 1 ? 0.3 : ruisseaux.ice > 0.5 ? 0 : 1,
        w = m * Sphere.adoucir(-0.16, -0.02, e) * Sphere.adoucir(0.42, 0.2, e) * fr * (1 - 0.8 * Math.min(1, orages.s || 0));
      l.fu = (l.fu || 0) + (w - (l.fu || 0)) * Math.min(1, rdt);
      if (l.fu < 0.03) continue;
      if (l.fu > 0.4 && l.c.dot(contemplation.vc) > 0.99) quatreBois.noter('brfume', l.c);
      const N = SUR_TELEPHONE ? 8 : 15;
      for (let i = 0; i < N && brsM.count < brsM.instanceMatrix.count; i++) {
        const v = now * 0.045 + i * 0.618,
          c = Math.floor(v),
          u = v - c,
          x = Math.sin((c * 13 + i) * 78.2) * 4375.5,
          y = Math.sin((c * 7 + i) * 31.7) * 9341.1,
          a = (x - Math.floor(x)) * TAU,
          r = l.r * 0.8 * Math.sqrt(y - Math.floor(y));
        Sphere.decaler(l.c, r, a + now * 0.01, _pl1);
        _pl2.copy(camera.position).normalize().sub(_pl1);
        _pl2.addScaledVector(_pl1, -_pl2.dot(_pl1));
        if (_pl2.lengthSq() < 1e-8) continue;
        const s = Math.sin(Math.PI * u) * l.fu,
          h = 0.22 + 0.4 * u;
        Dessin.repereEn(_pl1, _pl2.normalize(), R * (1 + l.lv) + 0.01 + 0.06 * u, 1, 0, 0.16 * Math.sin(now * 0.4 + i * 2) + 0.2 * u);
        _zM.scale(_pl3.set(0.13 + 0.16 * u, h * (0.5 + 0.5 * s), 1));
        const b = s * (0.62 + 0.38 * Sphere.adoucir(-0.1, 0.2, e));
        Dessin.ajouter(brsM, _zM, _plC.setRGB(b, b * 0.97, b * 0.95));
      }
    }
    if (brsM.count) {
      brsM.instanceMatrix.needsUpdate = true;
      brsM.instanceColor.needsUpdate = true;
    }
  }
}
const brumesDEau = new BrumesDEau();
const brsM = Forme.enNombre(
  (() => {
    const g = new THREE.PlaneGeometry(1, 1, 1, 4);
    g.translate(0, 0.5, 0);
    return g;
  })(),
  SUR_TELEPHONE ? 16 : 30,
  new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
    ...LUEUR,
    map: (() => {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 64;
      const x = c.getContext('2d'),
        I = x.createImageData(32, 64);
      for (let j = 0; j < 64; j++)
        for (let i = 0; i < 32; i++) {
          const u = (i - 15.5) / 15.5,
            w = j / 63,
            a =
              Math.max(0, 1 - u * u) ** 2 *
              Math.sin(Math.PI * Math.min(1, w * 0.97 + 0.02)) ** 0.8 *
              (0.7 + 0.3 * Math.sin(w * 11 + u * 3));
          I.data.set([255, 255, 255, 255 * a], (j * 32 + i) * 4);
        }
      x.putImageData(I, 0, 0);
      return new THREE.CanvasTexture(c);
    })()
  })
);

brumesDEau.brancher();
