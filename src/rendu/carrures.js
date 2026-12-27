/* ================= v379 : la carrure =================
   Une bête n'est pas un tonneau sur quatre bâtons. L'épaule et la cuisse sortent du corps, la patte s'affine au genou, et le pied dit comment on vit :
   sabot fendu, coussinets, large pied d'éléphant. */
class Carrures {
  /* une patte, de bas en haut : [hauteur, épaisseur, recul] */
  static ARRIERE = [
    [-0.5, 1.25, 0.1],
    [-0.43, 1.15, 0.02],
    [-0.4, 0.82, 0],
    [-0.12, 0.78, -0.35],
    [0.03, 1.02, -0.95],
    [0.12, 0.95, -0.75],
    [0.34, 1.75, 0],
    [0.52, 1.8, 0.3],
    [0.64, 0.7, 0.3]
  ];
  static AVANT = [
    [-0.5, 1.25, 0.1],
    [-0.43, 1.15, 0.05],
    [-0.4, 0.82, 0],
    [-0.05, 0.8, 0],
    [0.06, 1.05, 0.12],
    [0.14, 0.95, 0],
    [0.36, 1.4, 0],
    [0.52, 1.5, 0],
    [0.64, 0.6, 0]
  ];
  /* les très lourds : une colonne, à peine creusée au genou */
  static COLONNE = [
    [-0.5, 1.12, 0.06],
    [-0.44, 1.1, 0.06],
    [-0.38, 0.96, 0],
    [-0.1, 0.88, 0],
    [0.05, 0.95, 0.04],
    [0.18, 0.95, 0],
    [0.4, 1.2, 0],
    [0.55, 1.2, 0],
    [0.7, 0.6, 0]
  ];

  static profil(h, r, arriere) {
    return r > h * 0.14 ? Carrures.COLONNE : arriere ? Carrures.ARRIERE : Carrures.AVANT;
  }

  /* la même patte, vue de près : ronde, lisse, et le pied qui convient */
  static patteFine({ h, r, S, colonne, pied, bas, corps }, forme = 'fendu') {
    const N = 12,
      R = [],
      sabot = !colonne && forme !== 'coussinets';
    const point = t => {
      const k = Math.min(S.length - 2, Math.floor(t)),
        u = t - k,
        A = S[Math.max(0, k - 1)],
        B = S[k],
        C = S[k + 1],
        D = S[Math.min(S.length - 1, k + 2)];
      return [0, 1, 2].map(i =>
        i
          ? 0.5 *
            (2 * B[i] + (C[i] - A[i]) * u + (2 * A[i] - 5 * B[i] + 4 * C[i] - D[i]) * u * u + (3 * B[i] - A[i] - 3 * C[i] + D[i]) * u ** 3)
          : lerp(B[0], C[0], u)
      );
    };
    const teinte = y => {
      if (y < -0.42) return sabot || colonne ? pied : bas;
      return new THREE.Color(bas).lerp(corps, THREE.MathUtils.smoothstep(y, 0.02, 0.3));
    };
    const pas = [0, 1, 1.02, 2, 2.6, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.6, 7, 7.5, 8];
    for (const t of pas) R.push(point(t));
    const g = new THREE.BufferGeometry(),
      P = [],
      C = [],
      I = [];
    R.forEach(([y, q, z], k) => {
      const large = y > 0.25 && !colonne ? 0.8 : 1,
        c = k === 1 ? pied : k === 2 ? teinte(-0.41) : teinte(y);
      for (let j = 0; j < N; j++) {
        const a = (j / N) * TAU,
          fente = sabot && k < 2 && j === 3 ? 0.62 : 1,
          bout = !sabot && !colonne && k < 3 ? 1.12 : 1;
        P.push(Math.cos(a) * r * q * large * bout, y * h, (Math.sin(a) * r * q * bout + z * r * 0.9) * fente + (bout > 1 ? r * 0.25 : 0));
        const x = !sabot && !colonne && k < 3 ? bas : c;
        C.push(x.r, x.g, x.b);
      }
    });
    for (let k = 0; k < R.length - 1; k++)
      for (let j = 0; j < N; j++) {
        const a = k * N + j,
          b = k * N + ((j + 1) % N);
        I.push(a, a + N, b, b, a + N, b + N);
      }
    const f = P.length / 3;
    P.push(0, -0.5 * h, 0);
    C.push(pied.r, pied.g, pied.b);
    for (let j = 0; j < N; j++) I.push(f, j, (j + 1) % N);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const n = g.toNonIndexed();
    n.userData.mrc = 1;
    return n;
  }

  /* les quatre pattes d'un modèle, ou rien */
  static pattes(L) {
    const Q = L.filter(([g, , m]) => {
      const p = g.userData.patte;
      if (p) return true;
      const e = m.elements,
        k = g.parameters;
      if (g.type !== 'CylinderGeometry' || Math.abs(e[5]) < 0.97 || Math.abs(e[12]) < 0.004) return false;
      const b = e[13] - k.height / 2;
      return k.height > k.radiusTop * 2.5 && b < k.height * 0.12 && b > -k.height * 0.15;
    });
    return Q.length === 4 ? Q : [];
  }

  /* les épaules et les cuisses : du corps, pas de la patte ; la foulée glisse dessous */
  static muscles(L, u) {
    if (u.membres) return Carrures.muscleDuCorps(L, u.membres);
    const Q = Carrures.pattes(L);
    if (!Q.length || u.maigre || L[0][0].type !== 'SphereGeometry') return [];
    const e = L[0][2].elements,
      R = L[0][0].parameters.radius,
      bx = R * Math.hypot(e[0], e[1], e[2]),
      by = R * Math.hypot(e[4], e[5], e[6]),
      bz = R * Math.hypot(e[8], e[9], e[10]),
      zm = Q.reduce((s, q) => s + q[2].elements[14], 0) / 4;
    return Q.map(([g, , m]) => {
      const p = g.userData.patte || g.parameters,
        h = p.h || p.height,
        r = p.r || p.radiusTop,
        x = m.elements[12],
        z = m.elements[14],
        ar = z < zm,
        haut = m.elements[13] + h * 0.5,
        bas = haut - h * (p.colonne ? 0.1 : 0.2),
        sommet = e[13] + by * (ar ? 0.55 : 0.4),
        ry = Math.max(r * 1.4, (sommet - bas) / 2),
        rx = Math.max(r * 1.35, bx * 0.4),
        rz = Math.max(r * 1.9, bz * (ar ? 0.3 : 0.23));
      const G = u.laine ? hdLaine(rx, 14, 10) : new THREE.SphereGeometry(rx, 14, 10);
      return [
        G,
        L[0][1],
        Forme.placeSimple(Math.sign(x) * Math.max(0, Math.abs(x) - r * 0.35), bas + ry, z, 1, ry / rx, rz / rx, ar ? 0.22 : -0.12)
      ];
    });
  }

  /* un corps dont les pattes sont des pièces à part : S dit où elles s'attachent */
  static muscleDuCorps(L, { x, y, avant, arriere, r, l }) {
    const [g, c, m] = L[0],
      e = m.elements;
    if (g.type !== 'SphereGeometry') return [];
    const R = g.parameters.radius,
      bx = R * Math.hypot(e[0], e[1], e[2]),
      by = R * Math.hypot(e[4], e[5], e[6]),
      bz = R * Math.hypot(e[8], e[9], e[10]);
    return [avant, arriere].flatMap((z, i) =>
      [1, -1].map(k => {
        const bas = -y - l * 0.2,
          sommet = e[13] + by * (i ? 0.55 : 0.4),
          rx = Math.max(r * 1.45, bx * 0.42),
          ry = Math.max(r * 1.5, (sommet - bas) / 2),
          rz = Math.max(r * 2, bz * (i ? 0.3 : 0.23));
        return [
          new THREE.SphereGeometry(rx, 14, 10),
          c,
          Forme.placeSimple(k * (x - r * 0.3), bas + ry, z, 1, ry / rx, rz / rx, i ? 0.2 : -0.12)
        ];
      })
    );
  }

  /* une patte seule, la hanche à l'origine */
  static patteSeule(r, l, c, pied, large = 1.3) {
    return [
      mrPatte([Forme.cylindre(r * 0.88, r * 0.88, l, 6), c, Forme.place(0, -l / 2, 0)], c, false),
      [Forme.sphere(r * 1.15, 6, 4), pied, Forme.place(0, -l, r * 0.3, 1, 0.6, large)]
    ];
  }
}
