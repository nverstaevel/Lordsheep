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

  /* un tube lisse le long de points [centre, rayon, couleur] ; il s'assemble comme une pièce ordinaire */
  static tube(Q, N = 12, pas = 5) {
    const P = [],
      C = [],
      I = [],
      n = Q.length,
      cr = (f, k, u) => {
        const a = f(Q[Math.max(0, k - 1)]),
          b = f(Q[k]),
          c = f(Q[k + 1]),
          d = f(Q[Math.min(n - 1, k + 2)]);
        return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
      },
      R = [];
    for (let k = 0; k < n - 1; k++)
      for (let i = 0; i < pas + (k === n - 2 ? 1 : 0); i++) {
        const u = i / pas;
        R.push([
          new V3(
            cr(q => q[0].x, k, u),
            cr(q => q[0].y, k, u),
            cr(q => q[0].z, k, u)
          ),
          Math.max(
            1e-4,
            cr(q => q[1], k, u)
          ),
          new THREE.Color(Q[k][2]).lerp(new THREE.Color(Q[k + 1][2]), u)
        ]);
      }
    const t = new V3(),
      x = new V3(1, 0, 0),
      y = new V3();
    R.forEach(([p, r, c], k) => {
      t.subVectors(R[Math.min(R.length - 1, k + 1)][0], R[Math.max(0, k - 1)][0]).normalize();
      y.crossVectors(t, x).normalize();
      for (let j = 0; j < N; j++) {
        const a = (j / N) * TAU,
          ca = Math.cos(a) * r,
          sa = Math.sin(a) * r;
        P.push(p.x + ca, p.y + y.y * sa, p.z + y.z * sa);
        C.push(c.r, c.g, c.b);
      }
    });
    for (let k = 0; k < R.length - 1; k++)
      for (let j = 0; j < N; j++) {
        const a = k * N + j,
          b = k * N + ((j + 1) % N);
        I.push(a, b, a + N, b, b + N, a + N);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const s = g.toNonIndexed();
    s.userData.mrc = 1;
    return [s, Q[0][2], new THREE.Matrix4()];
  }

  /* un cou fait de tronçons (héron, cygne) devient un seul cou */
  static cous(L) {
    const S = new Map(),
      bout = ([g, , m], s) => new V3(0, (s * g.parameters.height) / 2, 0).applyMatrix4(m),
      dans = p =>
        p[0].type === 'CylinderGeometry' &&
        !p[0].userData.patte &&
        Math.abs(p[2].elements[12]) < 1e-3 &&
        p[0].parameters.height > p[0].parameters.radiusTop;
    for (let i = 0; i < L.length; i++) {
      if (!dans(L[i])) continue;
      let j = i;
      while (j + 1 < L.length && dans(L[j + 1]) && L[j + 1][1] === L[i][1]) {
        const r = L[j][0].parameters.radiusBottom * 1.6,
          A = [bout(L[j], 1), bout(L[j], -1)],
          B = [bout(L[j + 1], 1), bout(L[j + 1], -1)];
        if (!A.some(a => B.some(b => a.distanceTo(b) < r))) break;
        j++;
      }
      if (j - i >= 2) {
        const Q = [];
        for (let k = i; k <= j; k++) {
          const p = L[k][0].parameters,
            prec = Q.length ? Q[Q.length - 1][0] : null,
            suiv =
              k < j
                ? bout(L[k + 1], 1)
                    .add(bout(L[k + 1], -1))
                    .multiplyScalar(0.5)
                : null,
            h = bout(L[k], 1),
            b = bout(L[k], -1),
            monte = prec ? b.distanceTo(prec) < h.distanceTo(prec) : h.distanceTo(suiv) < b.distanceTo(suiv),
            d = monte ? [b, p.radiusBottom] : [h, p.radiusTop],
            f = monte ? [h, p.radiusTop] : [b, p.radiusBottom];
          if (!prec) Q.push([d[0], d[1], L[k][1]]);
          else {
            Q[Q.length - 1][0].add(d[0]).multiplyScalar(0.5);
            Q[Q.length - 1][1] = (Q[Q.length - 1][1] + d[1]) / 2;
          }
          Q.push([f[0], f[1], L[k][1]]);
          S.set(k, null);
        }
        S.set(i, Carrures.tube(Q, 12, 4));
      }
      i = j;
    }
    return S;
  }

  /* la nuque : entre deux boules posées l'une contre l'autre, une ligne qui coule */
  static nuque(L, yeux) {
    const B = L.map(([g, c, m], i) => {
      if (g.type !== 'SphereGeometry') return null;
      const e = m.elements,
        R = g.parameters.radius;
      return {
        i,
        c,
        p: new V3(e[12], e[13], e[14]),
        rx: R * Math.hypot(e[0], e[1], e[2]),
        ry: R * Math.hypot(e[4], e[5], e[6]),
        rz: R * Math.hypot(e[8], e[9], e[10])
      };
    }).filter(b => b && Math.abs(b.p.x) < 1e-3);
    if (B.length < 2) return null;
    const vol = b => b.rx * b.ry * b.rz,
      corps = B.reduce((a, b) => (vol(b) > vol(a) ? b : a)),
      o = yeux[0].p,
      tete = B.filter(
        b => b !== corps && b.rx > yeux[0].r * 1.7 && b.rx < corps.rx * 1.3 && b.p.distanceTo(o) < Math.max(b.rx, b.rz) * 1.35
      ).sort((a, b) => vol(b) - vol(a))[0];
    if (!tete) return null;
    const d = tete.p.distanceTo(corps.p),
      rt = Math.min(tete.rx, tete.ry, tete.rz),
      rc = Math.min(corps.rx, corps.ry);
    if (d < rc * 0.6 || d > corps.rz + rt * 1.6) return null;
    const a = corps.p.clone().lerp(tete.p, 0.12),
      m = corps.p.clone().lerp(tete.p, 0.55);
    a.z += (tete.p.z - corps.p.z) * 0.12;
    return [
      Carrures.tube(
        [
          [a, rc * 0.7, corps.c],
          [m, lerp(rc * 0.74, rt * 0.86, 0.6), corps.c],
          [tete.p.clone(), rt * 0.8, tete.c]
        ],
        14,
        4
      ),
      corps.i
    ];
  }
}
