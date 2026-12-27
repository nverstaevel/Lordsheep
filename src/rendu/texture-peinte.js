/* ================= v458 : les halos calculés =================
   Un halo peint sur une toile (canvas) revient tacheté de rose et de vert sur iPhone et iPad : pour empêcher le pistage, le navigateur
   y brouille les points. On calcule donc nous-mêmes chaque point, sans passer par une toile. */
class TexturePeinte {
  constructor(l, h = l) {
    this.l = l;
    this.h = h;
    /* couleur déjà multipliée par l'opacité, puis l'opacité */
    this.points = new Float32Array(l * h * 4);
    this.fond = [255, 255, 255];
  }

  /* poser une couleur par-dessus ce qui est déjà peint */
  poser(i, j, [r, v, b, a]) {
    const o = (j * this.l + i) * 4,
      P = this.points,
      reste = 1 - a;
    P[o] = r * a + P[o] * reste;
    P[o + 1] = v * a + P[o + 1] * reste;
    P[o + 2] = b * a + P[o + 2] * reste;
    P[o + 3] = a + P[o + 3] * reste;
  }

  /* chaque point dit sa couleur : [rouge, vert, bleu, opacité] */
  remplir(couleur) {
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.l; i++) this.poser(i, j, couleur(i, j));
    return this;
  }

  /* un dégradé rond, du rayon r0 au rayon r1. arrets : [place de 0 à 1, rouge, vert, bleu, opacité] ; aplati : 0,5 pour une ellipse couchée */
  halo(x, y, r0, r1, arrets, aplati = 1) {
    const dernier = arrets[arrets.length - 1],
      c = [0, 0, 0, 0];
    this.fond = dernier.slice(1, 4);
    return this.remplir((i, j) => {
      const u = clamp((Math.hypot(i + 0.5 - x, (j + 0.5) / aplati - y) - r0) / (r1 - r0), 0, 1);
      let n = 1;
      while (n < arrets.length - 1 && u > arrets[n][0]) n++;
      const a = arrets[n - 1],
        b = arrets[n],
        k = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
      for (let q = 0; q < 4; q++) c[q] = a[q + 1] + (b[q + 1] - a[q + 1]) * k;
      return c;
    });
  }

  /* un halo blanc : [place, opacité] */
  haloBlanc(x, y, r0, r1, arrets, aplati) {
    return this.halo(
      x,
      y,
      r0,
      r1,
      arrets.map(([u, a]) => [u, 255, 255, 255, a]),
      aplati
    );
  }

  texture() {
    const { l, h, points, fond } = this,
      D = new Uint8Array(l * h * 4);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < l; i++) {
        /* la première ligne d'une texture est celle du bas */
        const o = (j * l + i) * 4,
          d = ((h - 1 - j) * l + i) * 4,
          a = points[o + 3];
        for (let q = 0; q < 3; q++) D[d + q] = Math.min(255, Math.round(a > 0.001 ? points[o + q] / a : fond[q]));
        D[d + 3] = Math.round(255 * Math.min(1, a));
      }
    const t = new THREE.DataTexture(D, l, h, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.unpackAlignment = 4;
    t.needsUpdate = true;
    return t;
  }
}
