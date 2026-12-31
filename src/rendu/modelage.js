/* ================= v497 : le modelage =================
   Les petites formes qu'une boule, un cône ou une planche rendent mal : une clochette, une patte coudée, une nageoire, un pied d'anémone, une éponge creuse.
   Chacune existe en deux finesses : légère de loin, plus ronde de près (`fine`, que lit hdForme). */
class Modelage {
  static #geometrie(pos, fine) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    if (fine) g.userData.fine = fine;
    return g;
  }

  /* une forme tournée : `profil` = [[rayon, hauteur], …] de bas en haut, par l'extérieur ; `cote` ondule le tour */
  static tour(profil, n, fin = n * 2, cote = null) {
    const pos = [],
      P = (k, j) => {
        const a = (j / n) * TAU,
          r = profil[k][0] * (cote ? cote(a, k / (profil.length - 1)) : 1);
        return [Math.sin(a) * r, profil[k][1], Math.cos(a) * r];
      };
    for (let k = 0; k < profil.length - 1; k++)
      for (let j = 0; j < n; j++) {
        const a = P(k, j),
          b = P(k, j + 1),
          c = P(k + 1, j),
          d = P(k + 1, j + 1);
        if (profil[k][0] > 0) pos.push(...a, ...b, ...d);
        if (profil[k + 1][0] > 0) pos.push(...a, ...d, ...c);
      }
    return Modelage.#lisser(Modelage.#geometrie(pos, fin > n ? () => Modelage.tour(profil, fin, fin, cote) : null));
  }

  /* des normales partagées entre facettes voisines : la forme paraît ronde */
  static #lisser(g) {
    const P = g.attributes.position,
      N = g.attributes.normal,
      M = new Map(),
      clef = i => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 1e6)).join();
    for (let i = 0; i < P.count; i++) {
      const c = clef(i),
        n = M.get(c) || new V3();
      n.x += N.getX(i);
      n.y += N.getY(i);
      n.z += N.getZ(i);
      M.set(c, n);
    }
    for (const n of M.values()) n.normalize();
    for (let i = 0; i < P.count; i++) {
      const n = M.get(clef(i));
      N.setXYZ(i, n.x, n.y, n.z);
    }
    return g;
  }

  /* une clochette, la bouche en bas : épaules rondes, taille, bord qui s'ouvre */
  static clochette(r, h, n = 5) {
    return Modelage.tour(
      [
        [0, -h * 0.12],
        [r, -h / 2],
        [r * 0.68, -h * 0.05],
        [r * 0.55, h * 0.32],
        [0, h / 2]
      ],
      n,
      10,
      (a, k) => (k > 0.2 && k < 0.3 ? 1 + 0.12 * Math.cos(5 * a) : 1) /* cinq pointes au bord */
    );
  }

  /* un pied d'anémone : l'assise large, le tronc, la couronne */
  static pied(r, h, n = 7) {
    return Modelage.tour(
      [
        [r * 1.28, 0],
        [r * 1.02, h * 0.16],
        [r * 0.86, h * 0.55],
        [r, h * 0.88],
        [r * 0.8, h],
        [0, h * 0.9]
      ],
      n
    );
  }

  /* une anémone refermée : un dôme mouillé, à peine creusé au milieu */
  static anemoneFermee(r, h, n = 8) {
    return Modelage.tour(
      [
        [r * 1.12, 0],
        [r, h * 0.14],
        [r * 0.98, h * 0.5],
        [r * 0.78, h * 0.84],
        [r * 0.42, h],
        [r * 0.18, h * 0.96],
        [0, h * 0.8]
      ],
      n
    );
  }

  /* une éponge en vase : la lèvre ronde, le creux dedans */
  static eponge(haut, bas, h, n = 8) {
    return Modelage.tour(
      [
        [bas * 1.25, 0],
        [bas, h * 0.1],
        [haut * 0.86, h * 0.55],
        [haut, h * 0.9],
        [haut * 0.9, h],
        [haut * 0.74, h * 0.975],
        [haut * 0.66, h * 0.9]
      ],
      n,
      14,
      (a, k) => 1 + 0.05 * Math.sin(3 * a + 5 * k)
    );
  }

  /* une nageoire, une crête, une élytre plate : un contour [[z, y], …] vu des deux côtés ; le premier point voit tous les autres */
  static nageoire(contour, e = 0.001) {
    const pos = [];
    for (const s of [1, -1])
      for (let i = 1; i < contour.length - 1; i++) {
        const [a, b, c] = [contour[0], contour[i], contour[i + 1]].map(([z, y], j) => [j ? (s * e) / 2 : s * e, y, z]),
          aire = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
        pos.push(...a, ...(aire * s > 0 ? [...b, ...c] : [...c, ...b]));
      }
    return Modelage.#geometrie(pos);
  }

  /* une patte coudée, d'articulation en articulation : trois faces suffisent à cette taille */
  static patte(points, r0, r1, c, n = 3) {
    const L = points.length - 1;
    return points.slice(1).map((b, i) => {
      const [g, , m] = Forme.branche(points[i], b, r0 + ((r1 - r0) * i) / L, r0 + ((r1 - r0) * (i + 1)) / L, c),
        q = g.parameters;
      return [Forme.cylindre(q.radiusTop, q.radiusBottom, q.height * 1.05, n), c, m];
    });
  }

  /* les pattes d'une petite bête, par paires, de l'avant vers l'arrière : la cuisse monte, le tibia descend au sol
     { z0, dz : place et écart des paires ; x, y : l'attache ; X : la portée ; h : la hauteur du genou ; e : l'éventail } */
  static pattes(n, { z0, dz, x, y, X, h, e = 0.6, sol = 0, r = X * 0.055, c, faces = 3 }) {
    return [1, -1].flatMap(k =>
      Array.from({ length: n }, (_, i) => {
        const z = z0 - i * dz,
          s = (n > 1 ? 1 - (2 * i) / (n - 1) : 0) * e * X;
        return Modelage.patte(
          [Forme.point(k * x, y, z), Forme.point(k * (x + (X - x) * 0.52), h, z + s * 0.55), Forme.point(k * X, sol, z + s)],
          r,
          r * 0.5,
          c,
          faces
        );
      }).flat()
    );
  }

  /* des tentacules en couronne, qui s'ouvrent puis se courbent */
  static tentacules(n, { r, y, R, h, e, c, alterne = 0.12, faces = 4 }) {
    return Array.from({ length: n }, (_, i) => {
      const a = (i * TAU) / n,
        H = h * (1 - alterne * (i % 2)),
        q = R * (1 - alterne * (i % 2)),
        P = (d, b, v) => Forme.point(Math.sin(b) * d, v, Math.cos(b) * d);
      return Modelage.patte(
        [P(r, a, y), P(r + (q - r) * 0.42, a + 0.1, y + (H - y) * 0.62), P(q, a + 0.3, H)],
        e,
        e * 0.45,
        Array.isArray(c) ? c[i % c.length] : c,
        faces
      );
    }).flat();
  }

  /* deux ailes de mouche, posées en V sur le dos */
  static ailettes(l, w, x, y, z, c = '#dfe9f2', ouvre = 0.95) {
    return [1, -1].map(k => [
      Forme.sphere(0.5, 7, 4),
      c,
      Forme.place(k * (x + l * 0.4 * Math.sin(ouvre)), y, z - l * 0.4 * Math.cos(ouvre), w, l * 0.06, l, 0, -k * ouvre, k * 0.12)
    ]);
  }

  /* deux antennes */
  static antennes(x, y, z, l, r, c, { leve = 0.5, ouvre = 0.45 } = {}) {
    return [1, -1].flatMap(k =>
      Modelage.patte(
        [
          Forme.point(k * x, y, z),
          Forme.point(k * (x + l * 0.5 * Math.sin(ouvre)), y + l * leve * 0.75, z + l * 0.45),
          Forme.point(k * (x + l * Math.sin(ouvre)), y + l * leve * 0.8, z + l)
        ],
        r,
        r * 0.6,
        c
      )
    );
  }
}
