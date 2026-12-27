/* ============ v78 : LE GRAND JARDIN ============ */
/* écorces, feuilles, aiguilles, brins : des plantes faites à la main, montrées de près seulement (mêmes jumeaux que pour les bêtes) */
class GrandJardin {
  on = 0;
  M = [];
  hum = 0.4;
  n = 0;
  st = {};

  /* --- la vie du jardin --- */
  recommencer() {
    this.on = 0;
    this.M = [];
    this.st = {};
    jdMouM.count = 0;
  }

  noterVu(k, p) {
    if (this.st[k]) return;
    if (positionDeVue.d > 17 && !(vieNocturne.k > 0.3)) return;
    this.st[k] = 1;
    petitsMondesDeNuit.noter(k, p);
  }

  dessiner(rdt, now) {
    VENT.value = leVent;
    if (!this.on || relief.play) {
      jdMouM.count = 0;
      return;
    }
    const cv = Math.cos(vieNocturne.k > 0.5 ? 0.3 : 0.55);
    let i = 0;
    for (const m of this.M) {
      if (i >= 60 || m.p.dot(contemplation.vc) < cv || Regard.estCache(m.p)) continue;
      m.v = m.v === undefined ? m.w : m.v + (m.w - m.v) * Math.min(1, rdt);
      Dessin.repereEn(m.p, m.h, Planete.rayonDuSol(m.p) - 0.004, m.s * (1 + 0.2 * m.v), 0, 0, 0, 0.7 + 0.75 * m.v);
      jdMouM.setMatrixAt(i, _zM);
      _zc
        .copy(_jdS)
        .lerp(m.v > 0.5 ? _jdF : _jdV, m.v > 0.5 ? 0.55 + 0.45 * m.v : clamp(m.v * 2.2, 0, 1))
        .multiplyScalar(0.92 + 0.16 * m.c)
        .lerp(_snowC, ecosysteme.snow * 0.8);
      jdMouM.setColorAt(i++, _zc);
    }
    jdMouM.count = i;
    jdMouM.instanceMatrix.needsUpdate = true;
    if (jdMouM.instanceColor) jdMouM.instanceColor.needsUpdate = true;
  }
}
const grandJardin = new GrandJardin();
const jdH = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const jdN = (x, y, z) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z),
    f = t => t * t * (3 - 2 * t),
    u = f(x - i),
    v = f(y - j),
    w = f(z - k),
    l = (a, b, t) => a + (b - a) * t,
    h = (a, b, c) => jdH(i + a, j + b, k + c);
  return (
    l(
      l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v),
      l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v),
      w
    ) *
      2 -
    1
  );
};
function jdAtelier(graine) {
  const P = [],
    N = [],
    C = [],
    O = [];
  let g = graine;
  const al = () => {
      g = (g * 16807) % 2147483647;
      return g / 2147483647;
    },
    _c = new THREE.Color();
  const pt = (p, n, c, o) => {
      P.push(p[0], p[1], p[2]);
      N.push(n[0], n[1], n[2]);
      C.push(c[0], c[1], c[2]);
      O.push(o[0], o[1], o[2]);
    },
    rgb = (h, k = 1) => {
      _c.set(h);
      return [_c.r * k, _c.g * k, _c.b * k];
    };
  const tri = (a, b, c) => {
    const ux = b.p[0] - a.p[0],
      uy = b.p[1] - a.p[1],
      uz = b.p[2] - a.p[2],
      vx = c.p[0] - a.p[0],
      vy = c.p[1] - a.p[1],
      vz = c.p[2] - a.p[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      d = nx * (a.n[0] + b.n[0] + c.n[0]) + ny * (a.n[1] + b.n[1] + c.n[1]) + nz * (a.n[2] + b.n[2] + c.n[2]);
    if (nx * nx + ny * ny + nz * nz < 1e-18) return;
    for (const q of d < 0 ? [a, c, b] : [a, b, c]) pt(q.p, q.n, q.c, q.o);
  };
  const nrm = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    },
    sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* une peau : u fait le tour, v monte ; axe(v) dit où est le dedans */
  const peau = (nu, nv, f, axe, col, o0 = [0, 0, 0]) => {
    const G = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = (i % nu) / nu,
          v = j / nv,
          e = 1e-3,
          p = f(u, v),
          a = f(u + e, v),
          b = f(u - e, v),
          c = f(u, Math.min(1, v + e)),
          d = f(u, Math.max(0, v - e));
        let n = crs(sub(a, b), sub(c, d));
        const dedans = sub(p, axe(v));
        if (dot(n, n) < 1e-16) n = dedans;
        n = nrm(n);
        if (dot(n, dedans) < 0) n = [-n[0], -n[1], -n[2]];
        G.push({ p, n, c: col(u, v, p, n), o: o0 });
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = G[j * (nu + 1) + i],
          b = G[j * (nu + 1) + i + 1],
          c = G[(j + 1) * (nu + 1) + i + 1],
          d = G[(j + 1) * (nu + 1) + i];
        tri(a, b, c);
        tri(a, c, d);
      }
  };
  const tuyau = (L, r, nu, nv, col, o) => {
    const at = v => {
      const k = Math.min(L.length - 1.0001, v * (L.length - 1)),
        i = Math.floor(k),
        t = k - i,
        a = L[i],
        b = L[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    };
    peau(
      nu,
      nv,
      (u, v) => {
        const c = at(v),
          d = nrm(sub(at(Math.min(1, v + 0.02)), at(Math.max(0, v - 0.02)))),
          x = nrm(crs(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])),
          z = crs(x, d),
          a = u * TAU,
          q = r(u, v);
        return [
          c[0] + (x[0] * Math.cos(a) + z[0] * Math.sin(a)) * q,
          c[1] + (x[1] * Math.cos(a) + z[1] * Math.sin(a)) * q,
          c[2] + (x[2] * Math.cos(a) + z[2] * Math.sin(a)) * q
        ];
      },
      at,
      col,
      o
    );
  };
  const boule = (c, r, nu, nv, dep, col, o) =>
    peau(
      nu,
      nv,
      (u, v) => {
        const a = u * TAU,
          b = (v - 0.5) * Math.PI,
          d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)],
          k = 1 + dep(d);
        return [c[0] + d[0] * r[0] * k, c[1] + d[1] * r[1] * k, c[2] + d[2] * r[2] * k];
      },
      () => c,
      col,
      o
    );
  /* une feuille : pliée le long de sa nervure ; la pointe bouge, l'attache tient */
  const feuille = (p, d, n, l, w, c, amp = 0.006, creux = 0.3) => {
    d = nrm(d);
    let s = nrm(crs(d, n));
    const m = nrm(crs(s, d)),
      f = al() * 6.28,
      at = (a, b, h) => [
        p[0] + d[0] * a + s[0] * b + m[0] * h,
        p[1] + d[1] * a + s[1] * b + m[1] * h,
        p[2] + d[2] * a + s[2] * b + m[2] * h
      ],
      o = k => [f, -2, amp * k],
      cl = c,
      cd = [c[0] * 0.86, c[1] * 0.86, c[2] * 0.86],
      nl = nrm([n[0] + s[0] * 0.35, n[1] + s[1] * 0.35, n[2] + s[2] * 0.35]),
      nr = nrm([n[0] - s[0] * 0.35, n[1] - s[1] * 0.35, n[2] - s[2] * 0.35]),
      B = at(0, 0, 0),
      T = at(l, 0, -l * 0.12),
      K = at(l * 0.45, 0, 0),
      L = at(l * 0.4, w / 2, w * creux),
      R2 = at(l * 0.4, -w / 2, w * creux);
    const v = (p, n, c, k) => ({ p, n, c, o: o(k) });
    tri(v(B, nl, cl, 0), v(L, nl, cl, 0.5), v(K, nl, cl, 0.4));
    tri(v(K, nl, cl, 0.4), v(L, nl, cl, 0.5), v(T, nl, cl, 1));
    tri(v(B, nr, cd, 0), v(K, nr, cd, 0.4), v(R2, nr, cd, 0.5));
    tri(v(K, nr, cd, 0.4), v(T, nr, cd, 1), v(R2, nr, cd, 0.5));
  };
  /* un brin : un ruban courbé, vu des deux côtés */
  const brin = (x, z, h, w, a, cb, c0, c1, amp, n = 5) => {
    const f = al() * 6.28,
      dx = Math.cos(a),
      dz = Math.sin(a),
      row = t => {
        const e = cb * t * t,
          y = h * (t - ((0.18 * cb) / h) * t * t),
          ww = w * (1 - Math.pow(t, 2.2)) * (t < 0.15 ? 0.7 + t * 2 : 1) + 1e-4,
          c = [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
        return [-1, 0, 1].map(s => ({
          p: [x + dx * e - dz * ww * s, y, z + dz * e + dx * ww * s],
          c: s ? c : [c[0] * 0.9, c[1] * 0.9, c[2] * 0.9],
          o: [f, -3, amp * t * t],
          s
        }));
      };
    for (const face of [1, -1]) {
      const N0 = s => nrm([-dx * face * 0.8 - dz * s * 0.5, 0.45, -dz * face * 0.8 + dx * s * 0.5]);
      for (let i = 0; i < n; i++) {
        const A = row(i / n),
          B = row((i + 1) / n);
        for (let j = 0; j < 2; j++) {
          const q = [A[j], A[j + 1], B[j + 1], B[j]].map(k => ({
              ...k,
              n: N0(k.s),
              p: [k.p[0] - dx * face * 2e-4, k.p[1], k.p[2] - dz * face * 2e-4]
            })),
            fc = [-dx * face, 0.01, -dz * face],
            fix = q.map(k => ({ ...k, n0: k.n, n: fc }));
          for (const T of [
            [0, 1, 2],
            [0, 2, 3]
          ]) {
            const i0 = N.length;
            tri(fix[T[0]], fix[T[1]], fix[T[2]]);
            for (let k = i0; k < N.length; k += 3) {
              const nn = q[T[0]].n;
              N[k] = nn[0];
              N[k + 1] = nn[1];
              N[k + 2] = nn[2];
            }
          }
        }
      }
    }
  };
  const fini = (max = 1) => {
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    G.setAttribute('aO', new THREE.Float32BufferAttribute(O, 3));
    G.userData.bete = false;
    return G;
  };
  return { al, rgb, tri, peau, tuyau, boule, feuille, brin, fini, nrm, crs, sub, dot, compter: () => P.length / 3 };
}
const jdEco =
  (A, clair, sombre, mousse, k = 7) =>
  (u, v, p) => {
    const s = Math.sin(u * TAU * k + Math.sin(p[1] * 34) * 0.9 + jdN(p[0] * 30, p[1] * 14, p[2] * 30) * 1.6),
      n = jdN(p[0] * 55, p[1] * 22, p[2] * 55);
    let c = s < -0.35 ? A.rgb(sombre, 0.9 + n * 0.08) : A.rgb(clair, 0.95 + n * 0.13);
    if (mousse && p[1] < 0.15 && jdN(p[0] * 13 + 5, p[1] * 9, p[2] * 13) * 0.5 + Math.cos(u * TAU) * 0.6 - p[1] * 4 > 0.1)
      c = A.rgb(n > 0.1 ? '#86b84a' : '#6fa03e');
    return c;
  };
/* --- le feuillu : tronc à côtes, racines, branches, et plusieurs centaines de feuilles --- */
function jdTronc() {
  const A = jdAtelier(11),
    E = jdEco(A, '#96632f', '#6d431f', 1),
    cote = (u, p, k) => 1 + 0.07 * Math.sin(u * TAU * 7 + Math.sin(p * 34) * 0.9) * k;
  A.tuyau(
    [
      [0, -0.05, 0],
      [0.004, 0.1, 0.003],
      [-0.004, 0.24, 0],
      [0, 0.44, 0.004]
    ],
    (u, v) => {
      const y = -0.05 + v * 0.49,
        r = 0.062 - 0.022 * clamp(y / 0.4, 0, 1),
        rac = Math.exp(-Math.max(0, y) * 26) * (0.35 + 0.75 * Math.pow(Math.max(0, Math.cos(u * TAU * 2.5 + 0.6)), 2));
      return r * cote(u, y, 1) * (1 + rac);
    },
    28,
    16,
    E
  );
  for (const [a, y0, l, h] of [
    [0, 0.27, 0.15, 0.13],
    [2.4, 0.3, 0.13, 0.12],
    [4.1, 0.33, 0.11, 0.13]
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a);
    A.tuyau(
      [
        [c * 0.02, y0, s * 0.02],
        [c * l * 0.5, y0 + h * 0.35, s * l * 0.5],
        [c * l * 0.85, y0 + h * 0.75, s * l * 0.85],
        [c * l, y0 + h, s * l]
      ],
      (u, v) => 0.021 * (1 - v * 0.65) * cote(u, v, 0.7),
      9,
      5,
      E
    );
  }
  for (const [a, b, r0, r1] of RAMEAUX)
    A.tuyau(
      [
        [a.x, a.y, a.z],
        [lerp(a.x, b.x, 0.5), lerp(a.y, b.y, 0.44), lerp(a.z, b.z, 0.5)],
        [b.x, b.y, b.z]
      ],
      (u, v) => lerp(r0, r1, v),
      r0 > 0.012 ? 8 : 5,
      4,
      E
    );
  /* un nœud dans le bois */
  A.boule(
    [0.053, 0.17, 0.02],
    [0.012, 0.017, 0.014],
    10,
    6,
    () => 0,
    (u, v) => A.rgb(v > 0.3 && v < 0.7 ? '#5a3517' : '#7d4f26')
  );
  return A.fini();
}
const JDB = [
  [0, 0.45, 0, 0.2],
  [0.13, 0.38, 0.06, 0.15],
  [-0.12, 0.4, -0.05, 0.14],
  [0.02, 0.58, 0.04, 0.12]
];
function jdFeuillage() {
  const A = jdAtelier(23),
    G = Math.PI * (3 - Math.sqrt(5)),
    fins = [];
  JDB.forEach(([x, y, z, r], b) => {
    A.boule(
      [x, y, z],
      [r * 0.96, r * 0.96, r * 0.96],
      18,
      13,
      d => 0.035 * jdN(d[0] * 4 + b * 7, d[1] * 4, d[2] * 4),
      (u, v, p) => {
        const k = 0.7 + 0.16 * v + 0.05 * jdN(p[0] * 40, p[1] * 40, p[2] * 40);
        return [k, k, k];
      }
    );
    const n = Math.round(r * r * 10500);
    for (let i = 0; i < n; i++) {
      const t = 1 - (2 * (i + 0.5)) / n,
        q = Math.sqrt(1 - t * t),
        a = i * G,
        d = [Math.cos(a) * q, t, Math.sin(a) * q],
        p = [x + d[0] * r * 0.95, y + d[1] * r * 0.95, z + d[2] * r * 0.95];
      if (JDB.some(([X, Y, Z, R], c) => c !== b && Math.hypot(p[0] - X, p[1] - Y, p[2] - Z) < R * 0.7)) continue;
      const w = A.al() * 6.28,
        tg = A.nrm(A.crs(d, [Math.cos(w), 0.3, Math.sin(w)])),
        bas = [tg[0] * 0.6 + d[0] * 0.42, tg[1] * 0.6 + d[1] * 0.42 - 0.55, tg[2] * 0.6 + d[2] * 0.42],
        k = 0.84 + 0.2 * A.al() + 0.05 * d[1];
      A.feuille(
        p,
        bas,
        A.nrm([d[0] + tg[0] * 0.3, d[1] + 0.25, d[2] + tg[2] * 0.3]),
        0.031 + 0.014 * A.al(),
        0.021 + 0.006 * A.al(),
        [k, k, k * 0.96],
        0.005
      );
    }
    fins.push(A.compter());
  });
  return Houppes.numeroter(A.fini(), fins);
}
/* --- le sapin : des étages de rameaux, des aiguilles, des cônes --- */
function jdSapin() {
  const A = jdAtelier(37);
  A.tuyau(
    [
      [0, -0.05, 0],
      [0, 0.12, 0],
      [0, 0.3, 0]
    ],
    (u, v) => (0.05 - 0.018 * v) * (1 + 0.08 * Math.sin(u * TAU * 8 + v * 9)) * (1 + Math.exp(-v * 9) * 0.4),
    20,
    8,
    jdEco(A, '#83562f', '#5b3820', 1, 8)
  );
  [
    [0.28, 0.17, 0.59, 11, '#3f8a55'],
    [0.225, 0.43, 0.81, 9, '#469760'],
    [0.158, 0.68, 1.02, 7, '#52a86c']
  ].forEach(([R0, y0, y1, nb, c], e) => {
    const bras = u => Math.pow(Math.abs(Math.cos((u + e * 0.13) * Math.PI * nb)), 0.7);
    A.peau(
      nb * 4,
      5,
      (u, v) => {
        const a = u * TAU,
          r = R0 * Math.pow(1 - v, 0.85) * (0.8 + 0.2 * bras(u) * (1 - v));
        return [Math.cos(a) * r, y0 + (y1 - y0) * v - 0.035 * bras(u) * Math.pow(1 - v, 4), Math.sin(a) * r];
      },
      v => [0, y0 + (y1 - y0) * v - 0.1, 0],
      (u, v) => A.rgb(c, 0.74 + 0.12 * bras(u) + 0.12 * v)
    );
    A.peau(
      nb * 4,
      1,
      (u, v) => {
        const a = u * TAU,
          r = R0 * (0.8 + 0.2 * bras(u)) * (1 - v) + 0.001;
        return [Math.cos(a) * r, y0 - 0.035 * bras(u) * (1 - v) + 0.05 * v, Math.sin(a) * r];
      },
      () => [0, y0 + 0.3, 0],
      () => A.rgb(c, 0.52)
    );
    for (let q = 0; q < 4; q++) {
      const v = [0.02, 0.24, 0.48, 0.72][q],
        n = Math.round(nb * [4, 3, 2.3, 1.4][q]);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5 * (q % 2) + A.al() * 0.3) / n,
          a = u * TAU,
          r = R0 * Math.pow(1 - v, 0.85) * (0.8 + 0.2 * bras(u) * (1 - v)) * 0.97,
          y = y0 + (y1 - y0) * v - 0.035 * bras(u) * Math.pow(1 - v, 4),
          o = [Math.cos(a), 0, Math.sin(a)];
        for (const g of [-0.35, 0.35])
          A.feuille(
            [o[0] * r, y + 0.008, o[2] * r],
            [Math.cos(a + g), -0.55 - 0.2 * A.al(), Math.sin(a + g)],
            [o[0] * 0.6, 0.8, o[2] * 0.6],
            0.058 * (1 - e * 0.13) * (0.85 + 0.3 * A.al()),
            0.02,
            A.rgb(c, 0.95 + 0.22 * A.al()),
            0.003,
            -0.2
          );
      }
    }
  });
  for (const [a, r, y] of [
    [0.5, 0.19, 0.2],
    [2.2, 0.2, 0.19],
    [4, 0.19, 0.21],
    [1.3, 0.15, 0.46],
    [3.4, 0.15, 0.45]
  ])
    A.boule(
      [Math.cos(a) * r, y - 0.03, Math.sin(a) * r],
      [0.013, 0.027, 0.013],
      9,
      7,
      d => 0.12 * Math.sin(d[1] * 14 + Math.atan2(d[2], d[0]) * 3),
      (u, v) => A.rgb('#8a5a30', 0.8 + 0.3 * v)
    );
  return A.fini();
}
/* --- la pierre : bosses, fissures, lichens --- */
function jdPierre(L, graine) {
  const A = jdAtelier(graine);
  L.forEach(([x, y, z, rx, ry, rz, c], b) => {
    const o = b * 11 + graine;
    A.boule(
      [x, y, z],
      [rx, ry, rz],
      b ? 18 : 30,
      b ? 12 : 20,
      d => {
        const n = jdN(d[0] * 1.9 + o, d[1] * 1.9, d[2] * 1.9),
          m = jdN(d[0] * 5 + o, d[1] * 5, d[2] * 5);
        return 0.16 * n + 0.05 * m - 0.05 * Math.max(0, 1 - Math.abs(jdN(d[0] * 2.4, d[1] * 2.4 + o, d[2] * 2.4)) * 14);
      },
      (u, v, p, n) => {
        const s = 60 / (1 + rx * 9),
          f = Math.abs(jdN(((p[0] - x) / rx) * 2.4, ((p[1] - y) / ry) * 2.4 + o, ((p[2] - z) / rz) * 2.4)),
          g = jdN(p[0] * s, p[1] * s + 3, p[2] * s),
          h = jdN(p[0] * s * 0.55 + 9, p[1] * s * 0.55, p[2] * s * 0.55);
        if (f < 0.05) return A.rgb(c, 0.72);
        if (h > 0.32 && n[1] > 0.1) return A.rgb(h > 0.5 ? '#d9c86a' : '#c3cfa6', 0.96 + g * 0.06);
        return A.rgb(c, 0.97 + g * 0.09 + n[1] * 0.05);
      }
    );
  });
  return A.fini();
}
/* --- roseaux, herbes, cactus, souche --- */
function jdRoseau() {
  const A = jdAtelier(41);
  for (let i = 0; i < 15; i++) {
    const a = A.al() * TAU,
      r = 0.055 * Math.sqrt(A.al()),
      h = 0.3 + 0.26 * A.al();
    A.brin(
      Math.cos(a) * r,
      Math.sin(a) * r,
      h,
      0.0085,
      a + (A.al() - 0.5),
      0.05 + (0.13 * A.al() * h) / 0.5,
      A.rgb('#5f8a34'),
      A.rgb(i % 3 ? '#9cc258' : '#b7bf62'),
      0.05,
      6
    );
  }
  for (const [x, z, h, a] of [
    [0.012, 0.012, 0.56, 0.4],
    [0.045, -0.02, 0.48, 5.6],
    [-0.03, 0.02, 0.43, 2.4]
  ]) {
    const e = 0.02;
    const at = t => [x + Math.cos(a) * e * t * t, h * t, z + Math.sin(a) * e * t * t],
      L = [0, 0.4, 0.7, 1].map(at);
    A.tuyau(
      L,
      () => 0.0042,
      6,
      4,
      () => A.rgb('#7f9a48')
    );
    A.tuyau(
      [[...at(0.76)], [...at(0.8)], [...at(0.92)], [...at(0.95)]],
      (u, v) => 0.0165 * Math.pow(Math.sin(Math.PI * clamp(0.06 + v * 0.88, 0, 1)), 0.3) * (1 + 0.03 * Math.sin(u * 40 + v * 60)),
      14,
      9,
      (u, v, p) => A.rgb(jdN(p[0] * 180, p[1] * 180, p[2] * 180) > 0.25 ? '#94633a' : '#744523')
    );
  }
  return A.fini();
}
function jdHerbe() {
  const A = jdAtelier(53),
    c0 = [0.72, 0.72, 0.72],
    c1 = [1.08, 1.08, 1.04];
  tuftGeo.computeBoundingBox();
  const b = tuftGeo.boundingBox,
    H0 = b.max.y;
  for (let i = 0; i < 22; i++) {
    const a = A.al() * TAU,
      r = b.max.x * 0.85 * Math.sqrt(A.al()),
      h = H0 * (0.45 + 0.65 * A.al());
    A.brin(Math.cos(a) * r, Math.sin(a) * r, h, H0 * 0.024, a + A.al() - 0.5, h * (0.25 + 0.5 * A.al()), c0, c1, H0 * 0.16, 4);
  }
  return A.fini();
}
function jdCactus() {
  const A = jdAtelier(61),
    v0 = new V3(),
    n0 = new V3();
  const cote = (u, k) => 1 + 0.1 * Math.cos(u * TAU * k);
  const pousse = (L, r, k, nv) => {
    const c = u => Math.cos(u * TAU * k);
    A.tuyau(
      L,
      (u, v) => r * cote(u, k) * Math.sqrt(Math.max(1e-4, 1 - Math.pow(clamp((v - 0.8) / 0.2, 0, 1), 2))),
      k * 4,
      nv,
      (u, v) => A.rgb(CAC, c(u) < -0.3 ? 0.78 : 1 + 0.06 * v)
    );
    const a = L[0],
      b = L[L.length - 1];
    for (let i = 0; i < k; i++)
      for (let j = 1; j < nv; j++) {
        const t = (j / nv) * 0.82,
          m = t * (L.length - 1),
          q = Math.min(L.length - 2, Math.floor(m)),
          f = m - q,
          P = [0, 1, 2].map(w => L[q][w] + (L[q + 1][w] - L[q][w]) * f),
          an = (i / k) * TAU,
          d = [Math.cos(an), 0, Math.sin(an)];
        for (const g of [-0.5, 0.5])
          A.feuille(
            [P[0] + d[0] * r * 1.06, P[1], P[2] + d[2] * r * 1.06],
            [Math.cos(an + g), 0.35 * (j % 2 ? 1 : -1), Math.sin(an + g)],
            [0, 1, 0.2],
            0.022,
            0.0028,
            A.rgb('#f6efd2'),
            0
          );
      }
  };
  pousse(
    [
      [0, -0.03, 0],
      [0, 0.15, 0],
      [0, 0.32, 0],
      [0, 0.47, 0]
    ],
    0.054,
    11,
    12
  );
  pousse(
    [
      [0.03, 0.2, 0],
      [0.085, 0.2, 0],
      [0.1, 0.25, 0],
      [0.1, 0.375, 0]
    ],
    0.031,
    8,
    9
  );
  pousse(
    [
      [-0.03, 0.15, 0],
      [-0.085, 0.15, 0],
      [-0.1, 0.19, 0],
      [-0.1, 0.28, 0]
    ],
    0.029,
    8,
    8
  );
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 7 + (i > 6 ? 0.45 : 0),
      h = i > 6 ? 0.9 : 0.35;
    A.feuille(
      [0, 0.465, 0],
      [Math.cos(a), h, Math.sin(a)],
      [-Math.cos(a) * 0.4, 1, -Math.sin(a) * 0.4],
      0.036,
      0.02,
      A.rgb(i > 6 ? '#ff9cc4' : '#ff7fb0'),
      0.001
    );
  }
  A.boule(
    [0, 0.474, 0],
    [0.007, 0.009, 0.007],
    8,
    6,
    () => 0,
    () => A.rgb('#ffe27a')
  );
  return A.fini();
}
function jdSouche() {
  const A = jdAtelier(71),
    E = jdEco(A, '#96632f', '#6d431f', 1);
  A.tuyau(
    [
      [0, -0.04, 0],
      [0, 0.05, 0],
      [0, 0.125, 0]
    ],
    (u, v) => {
      const y = -0.04 + v * 0.165;
      return (
        (0.066 + Math.exp(-Math.max(0, y) * 24) * 0.05 * Math.pow(Math.max(0, Math.cos(u * TAU * 2.5)), 2)) *
        (1 + 0.06 * Math.sin(u * TAU * 7 + y * 30))
      );
    },
    28,
    8,
    E
  );
  A.peau(
    28,
    9,
    (u, v) => {
      const r = 0.066 * (1 + 0.06 * Math.sin(u * TAU * 7 + 3.75)) * (1 - v) + 1e-4;
      return [Math.cos(u * TAU) * r, 0.125 + 0.002 * Math.sin(v * 40), Math.sin(u * TAU) * r];
    },
    () => [0, 0, 0],
    (u, v) => (Math.round(v * 9) % 2 ? A.rgb('#dfb878') : A.rgb('#f3d8a2')),
    [0, -1, 0]
  );
  for (const [x, y, z, r] of [
    [-0.06, 0.03, 0.06, 0.03],
    [-0.075, 0.015, 0.035, 0.022],
    [0.05, 0.09, 0.045, 0.014]
  ])
    A.boule(
      [x, y, z],
      [r, r * 0.7, r],
      14,
      9,
      d => 0.12 * jdN(d[0] * 6, d[1] * 6, d[2] * 6),
      (u, v, p) => A.rgb(jdN(p[0] * 120, p[1] * 120, p[2] * 120) > 0 ? '#6fb748' : '#5a9e3c')
    );
  return A.fini();
}
/* --- la fleur : tige, feuilles ; pétales qui se referment pour de bon ; cœur grenu --- */
function jdTige() {
  const A = jdAtelier(83),
    v = A.rgb('#4e9a3a'),
    w = A.rgb('#6cc052');
  A.tuyau(
    [
      [0, 0, 0],
      [0.003, 0.035, 0.001],
      [-0.002, 0.07, 0],
      [0, 0.1, 0]
    ],
    (u, t) => 0.0044 - 0.0014 * t + 0.003 * Math.max(0, t - 0.93) * 14,
    7,
    7,
    (u, t) => A.rgb('#4e9a3a', 0.9 + 0.2 * t)
  );
  for (const [a, y, l] of [
    [0, 0.02, 0.04],
    [2.6, 0.034, 0.036],
    [4.6, 0.052, 0.028]
  ])
    A.feuille(
      [Math.cos(a) * 0.003, y, Math.sin(a) * 0.003],
      [Math.cos(a), 0.55, Math.sin(a)],
      [-Math.cos(a) * 0.5, 1, -Math.sin(a) * 0.5],
      l,
      0.017,
      y > 0.04 ? w : v,
      0.002,
      0.4
    );
  return A.fini();
}
function jdPetales() {
  const A = jdAtelier(89),
    blanc = t => {
      const k = 0.8 + 0.22 * Math.min(1, t * 1.6);
      return [k, k, k];
    };
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9,
      c = Math.cos(a),
      s = Math.sin(a),
      l = 0.031 * (i % 2 ? 0.94 : 1),
      y0 = i % 2 ? 0.0012 : 0.0026,
      G = [];
    for (let t = 0; t <= 4; t++) {
      const v = t / 4,
        r = 0.005 + l * v,
        w = 0.0125 * Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.8)) * (t === 4 ? 0.75 : 1);
      G.push(
        [-1, 0, 1].map(k => {
          const rr = r - (t === 4 && !k ? 0.0022 : 0),
            x = c * rr - s * w * k,
            z = s * rr + c * w * k,
            y = y0 + 0.004 * Math.sin(v * 2.6) + (k ? 0.0016 : 0);
          return {
            p: [x, y, z],
            n: A.nrm([-s * k * 0.35 - c * 0.15, 1, c * k * 0.35 - s * 0.15]),
            c: blanc(v).map(q => q * (k ? 1 : 0.9)),
            o: [a, -4, 0]
          };
        })
      );
    }
    for (let t = 0; t < 4; t++)
      for (let k = 0; k < 2; k++) {
        const q = [G[t][k], G[t][k + 1], G[t + 1][k + 1], G[t + 1][k]];
        A.tri(q[0], q[1], q[2]);
        A.tri(q[0], q[2], q[3]);
        const d = q.map(e => ({ ...e, p: [e.p[0], e.p[1] - 0.0008, e.p[2]], n: [-e.n[0], -e.n[1], -e.n[2]], c: e.c.map(z => z * 0.88) }));
        A.tri(d[0], d[1], d[2]);
        A.tri(d[0], d[2], d[3]);
      }
  }
  return A.fini();
}
function jdCoeur() {
  const A = jdAtelier(97);
  A.boule(
    [0, 0.004, 0],
    [0.0088, 0.0056, 0.0088],
    14,
    8,
    () => 0,
    (u, v) => {
      const k = 0.82 + 0.1 * v;
      return [k, k, k];
    }
  );
  for (let i = 0; i < 34; i++) {
    const r = 0.0085 * Math.sqrt((i + 0.5) / 34),
      a = i * 2.39996,
      y = 0.004 + 0.0056 * Math.sqrt(Math.max(0, 1 - (r / 0.0088) ** 2));
    A.boule(
      [Math.cos(a) * r, y, Math.sin(a) * r],
      [0.0011, 0.0013, 0.0011],
      5,
      3,
      () => 0,
      () => (i % 3 ? [1, 1, 1] : [1.1, 1.06, 0.9])
    );
  }
  return A.fini();
}
/* --- la mousse : des coussins à l'ombre, qui gonflent sous la pluie --- */
const jdMouM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 8, 5), '#ffffff', Forme.placeSimple(0, 0.004, 0, 1, 0.5, 1)],
    [Forme.sphere(0.034, 7, 5), '#e9efe0', Forme.placeSimple(0.046, 0.002, 0.02, 1, 0.5, 1)],
    [Forme.sphere(0.028, 7, 5), '#f6fbea', Forme.placeSimple(-0.038, 0.002, 0.03, 1, 0.55, 1)]
  ]),
  60,
  0
);
function jdCoussin() {
  const A = jdAtelier(103);
  for (const [x, z, r] of [
    [0, 0, 0.05],
    [0.046, 0.02, 0.034],
    [-0.038, 0.03, 0.028],
    [0.01, -0.045, 0.024]
  ]) {
    A.boule(
      [x, 0.002, z],
      [r, r * 0.52, r],
      18,
      10,
      d => 0.06 * jdN(d[0] * 9, d[1] * 9, d[2] * 9),
      () => [0.74, 0.76, 0.7]
    );
    const n = Math.round(r * r * 62000);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        q = Math.sqrt(1 - t * t),
        a = i * 2.39996,
        d = [Math.cos(a) * q, t, Math.sin(a) * q],
        k = 0.9 + 0.22 * A.al();
      A.feuille(
        [x + d[0] * r * 0.97, 0.002 + d[1] * r * 0.5, z + d[2] * r * 0.97],
        [d[0] + A.al() * 0.5 - 0.25, d[1] + 0.5, d[2] + A.al() * 0.5 - 0.25],
        [-d[2], 0.4, d[0]],
        0.0095,
        0.005,
        [k, k, k * 0.92],
        0.0008
      );
    }
  }
  for (let i = 0; i < 11; i++) {
    const a = A.al() * TAU,
      r = 0.035 * Math.sqrt(A.al()),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = 0.034 + 0.014 * A.al();
    A.tuyau(
      [
        [x, 0.015, z],
        [x, h * 0.7, z],
        [x + 0.003, h, z]
      ],
      () => 0.0009,
      4,
      2,
      () => [1.25, 0.72, 0.42]
    );
    A.boule(
      [x + 0.004, h, z],
      [0.0024, 0.0036, 0.0024],
      6,
      4,
      () => 0,
      () => [1.3, 0.62, 0.34]
    );
  }
  return A.fini();
}
function jdRanger() {
  const f = (m, g, k, suite = []) => {
    if (!m) return;
    m.geometry.userData.parts = m.geometry.userData.parts || [];
    m.geometry.userData.finG = g;
    m.userData.kmax = k;
    m.userData.suite = suite;
    for (const s of suite) s.userData.mene = m;
  };
  f(treeMesh, jdTronc, 6, [leafMesh]);
  f(leafMesh, jdFeuillage, 6);
  leafMesh.userData.mene = treeMesh;
  f(mtSap, jdSapin, 6);
  f(
    rockMesh,
    () =>
      jdPierre(
        [
          [0, 0.05, 0, 0.143, 0.098, 0.13, '#aaa398'],
          [0.12, 0.03, 0.05, 0.08, 0.056, 0.08, '#938c82'],
          [-0.13, 0.008, 0.06, 0.03, 0.022, 0.034, '#a19a8f'],
          [0.05, 0.005, 0.15, 0.022, 0.016, 0.02, '#8c857b']
        ],
        5
      ),
    8
  );
  f(
    mtBloc,
    () =>
      jdPierre(
        [
          [0, 0.07, 0, 0.175, 0.13, 0.155, '#a59a92'],
          [0.17, 0.03, 0.06, 0.086, 0.08, 0.086, '#948a83'],
          [-0.15, 0.015, 0.09, 0.04, 0.035, 0.045, '#9a9089']
        ],
        19
      ),
    6
  );
  f(rvReed, jdRoseau, 6);
  f(grassMesh, jdHerbe, 30);
  f(cactMesh, jdCactus, 5);
  f(stumpMesh, jdSouche, 6);
  f(flStemM, jdTige, 24, [flPetM, flCenM]);
  f(flPetM, jdPetales, 24);
  f(flCenM, jdCoeur, 24);
  flPetM.userData.mene = flCenM.userData.mene = flStemM;
  f(jdMouM, jdCoussin, 8);
}
/* de près, la plante et tout ce qui la compose passent ensemble en version fine */
function hdPlante(m, seuil) {
  const u = m.userData,
    G = [m, ...u.suite],
    c = camera.position,
    E = m.instanceMatrix.array;
  let q = 1e9,
    s = 0;
  for (let i = 0; i < m.count; i++) {
    const o = i * 16,
      d = (E[o + 12] - c.x) ** 2 + (E[o + 13] - c.y) ** 2 + (E[o + 14] - c.z) ** 2;
    if (d < q) {
      q = d;
      s = E[o] * E[o] + E[o + 1] * E[o + 1] + E[o + 2] * E[o + 2];
    }
  }
  const lim = Math.min(3.4, 1.1 + u.r * Math.sqrt(s) * 6.5) * seuil;
  if (!m.count || q > lim * lim) {
    if (u.J && u.J.L.length) {
      u.J.L.length = 0;
      grandSoin.rendre(m);
    }
    return 0;
  }
  for (const g of G)
    if (!g.userData.hi) {
      g.userData.hi = hdPour(g);
      grandSoin.faits++;
      return 1;
    }
  let t3 = 0;
  for (const g of G) t3 += g.userData.hi.attributes.position.count / 3;
  const plein = grandSoin.tot * (performances.lowFx ? 0.5 : 1) * 0.6,
    libre = plein - grandSoin.tri + (u.cout || 0),
    nb = clamp(Math.floor(Math.min(libre, plein * 0.2) / t3), Math.min(2, u.kmax), u.kmax);
  grandSoin.rendre(m);
  const v = nb || u.J ? hdChoix(m, lim * lim, nb) : 0;
  if (u.J) for (const g of u.suite) (g.userData.J || grandSoin.jumeau(g)).L = u.J.L;
  u.cout = v * t3;
  grandSoin.tri += u.cout;
  return 0;
}

function departDuJardin() {
  grandJardin.recommencer();
  if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
  grandJardin.on = 1;
  const T = arbres.filter(t => !t.dead && t.amt >= 1),
    K = [...rochers, ...T],
    nord = q => _ka.set(0, 1, 0).addScaledVector(q, -q.y).normalize();
  let ga = 0;
  while (grandJardin.M.length < (SUR_TELEPHONE ? 60 : 110) && ga++ < 900) {
    const o = pick(K);
    if (!o) break;
    const roc = rochers.includes(o),
      q = o.p
        .clone()
        .addScaledVector(nord(o.p).applyAxisAngle(o.p, rnd(-1.1, 1.1)), (roc ? 0.019 : 0.0135) * (o.s || 1) + rnd(0, 0.004))
        .normalize(),
      h = Planete.altitude(q);
    if (
      h < NIVEAU_DES_TERRES + 0.002 ||
      h > 0.16 ||
      Planete.estPolaire(q) ||
      Planete.estDesert(q) ||
      Planete.estMouille(q, 0.004) ||
      q.distanceTo(o.p) < 0.008
    )
      continue;
    if (Planete.bruitDeForet(q) < 0.1 && !(ruisseaux.on && Planete.distanceAuRuisseau(q) < 0.12) && Math.random() < 0.75) continue;
    if (grandJardin.M.some(m => m.p.dot(q) > Math.cos(0.008))) continue;
    grandJardin.M.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.7), w: rnd(0.2, 0.5), c: Math.random() });
  }
}
function vieDuJardin(dt) {
  if (!grandJardin.on) return;
  for (const m of grandJardin.M) {
    const pl = Planete.pleut(m.p) && ecosysteme.si !== 3,
      sol = m.p.dot(directionDuSoleil) > 0.1;
    m.w = clamp(m.w + (pl ? 0.06 : ecosysteme.si === 1 && sol ? -0.0035 : Horloge.faitNuit(m.p) ? 0.0022 : -0.0012) * dt, 0.08, 1);
    if (pl && m.w > 0.8 && m.p.dot(contemplation.vc) > 0.985) grandJardin.noterVu('mousse', m.p);
  }
}

const _jdS = new THREE.Color('#a39a4e'),
  _jdV = new THREE.Color('#5fae3a'),
  _jdF = new THREE.Color('#74bd42');

/* l'horloge de Flore : chaque espèce a son heure ; la primevère se lève tôt, le coquelicot attend le grand jour */
