/* ================= v125 : le grand ménage =================
   Les modèles se corrigent à la source, au moment où leurs morceaux sont assemblés : une planche devient une aile à plumes, un bâton devient une patte avec cuisse, jarret et sabot. */
function mrPieces(parts) {
  const n = parts.length;
  if (!n) return parts;
  if (n < 9 && parts.every(p => p[0].type === 'BoxGeometry')) {
    const a = mrAile(parts);
    if (a) return a;
  }
  parts = mrQueue(parts);
  const L = [];
  parts.forEach((p, i) => {
    const g = p[0].parameters,
      e = p[2].elements;
    if (p[0].type !== 'CylinderGeometry' || Math.abs(e[5]) < 0.97 * Math.hypot(e[4], e[5], e[6]) || Math.abs(e[12]) < 1e-3) return;
    const h = g.height * Math.abs(e[5]),
      r = Math.max(g.radiusTop, g.radiusBottom);
    if (h / r > 5 && e[13] - h / 2 < h * 0.12 && e[13] - h / 2 > -h * 0.15) L.push(i);
  });
  if (L.length !== 4) return parts;
  const Q = L.map(i => parts[i]),
    h0 = Q[0][0].parameters.height;
  if (
    !Q.every(p => Math.abs(p[0].parameters.height - h0) < 0.2 * h0) ||
    new Set(Q.map(p => (p[2].elements[12] > 0 ? 1 : 0) + (p[2].elements[14] > (Q[0][2].elements[14] + Q[3][2].elements[14]) / 2 ? 2 : 0)))
      .size !== 4
  )
    return parts;
  const o = parts.slice(),
    zm = Q.reduce((s, p) => s + p[2].elements[14], 0) / 4;
  for (const i of L) o[i] = mrPatte(parts[i], parts[0][1], parts[i][2].elements[14] < zm);
  return o;
}
/* une patte : la cuisse sort du corps, se resserre au genou, puis le canon, le boulet et le sabot */
function mrPatte(P, corps, ar) {
  const g = P[0].parameters,
    h = g.height,
    r = (g.radiusTop + g.radiusBottom) / 2,
    S = ar
      ? [
          [-0.5, 1.25, 0.1],
          [-0.43, 1.15, 0.02],
          [-0.4, 0.82, 0],
          [-0.12, 0.78, -0.35],
          [0.03, 1.02, -0.95],
          [0.12, 0.95, -0.75],
          [0.34, 1.75, 0],
          [0.6, 1.9, 0.3]
        ]
      : [
          [-0.5, 1.25, 0.1],
          [-0.43, 1.15, 0.05],
          [-0.4, 0.82, 0],
          [-0.05, 0.8, 0],
          [0.06, 1.05, 0.12],
          [0.14, 0.95, 0],
          [0.36, 1.4, 0],
          [0.6, 1.6, 0]
        ],
    N = 6,
    pos = [],
    col = [],
    c0 = new THREE.Color(P[1]),
    cb = new THREE.Color(corps),
    sa = new THREE.Color(P[1]).multiplyScalar(0.42),
    t = new THREE.Color();
  const pt = (k, j) => {
      const [y, q, z] = S[k],
        a = ((j + 0.5) / N) * TAU;
      return [Math.cos(a) * r * q * (k > 5 ? 0.8 : 1), y * h, Math.sin(a) * r * q + z * r * 0.9];
    },
    tri = (a, b, c, u) => {
      for (const p of [a, b, c]) {
        pos.push(...p);
        col.push(u.r, u.g, u.b);
      }
    };
  for (let k = 0; k < S.length - 1; k++) {
    const m = (S[k][0] + S[k + 1][0]) / 2;
    t.copy(m < -0.42 ? sa : m > 0.2 ? cb : m > 0.08 ? _mrM(c0, cb) : c0);
    for (let j = 0; j < N; j++) {
      const a = pt(k, j),
        b = pt(k, j + 1),
        c = pt(k + 1, j),
        d = pt(k + 1, j + 1);
      tri(a, c, b, t);
      tri(b, c, d, t);
    }
  }
  for (let j = 1; j < N - 1; j++) tri(pt(0, 0), pt(0, j), pt(0, j + 1), sa);
  return [mrGeo(pos, col), P[1], P[2]];
}
/* une queue d'oiseau : la planche devient un éventail de plumes */
function mrQueue(parts) {
  if (parts.length < 5 || !parts.some(p => p[0].type === 'ConeGeometry')) return parts;
  return parts.map(p => {
    const g = p[0].parameters,
      e = p[2].elements;
    if (
      p[0].type !== 'BoxGeometry' ||
      g.height > 0.3 * g.width ||
      g.depth < g.width * 1.05 ||
      g.depth > g.width * 6 ||
      e[14] > -g.depth * 0.3 ||
      Math.abs(e[12]) > g.width * 0.2 ||
      e[10] < 0.5
    )
      return p;
    const w = g.width,
      h = g.height,
      d = g.depth,
      N = 6,
      pos = [],
      col = [],
      c = new THREE.Color(p[1]),
      t = new THREE.Color(),
      tri = (a, b, q, k) => {
        t.copy(c).multiplyScalar(k);
        for (const x of [a, b, q]) {
          pos.push(...x);
          col.push(t.r, t.g, t.b);
        }
      },
      bo = i => {
        const u = (i / N) * 2 - 1;
        return [u * w * 0.8, h * (1 - Math.abs(u)) * 0.7, -d * (0.5 + 0.1 * (1 - u * u)) + (i % 2 ? 0 : d * 0.07)];
      },
      ra = i => [((i / N) * 2 - 1) * w * 0.32, h * (1 - Math.abs((i / N) * 2 - 1)), d * 0.5];
    for (let i = 0; i < N; i++) {
      const a = ra(i),
        b = ra(i + 1),
        q = bo(i),
        r = bo(i + 1),
        k = i % 2 ? 0.86 : 1;
      tri(a, b, q, k);
      tri(b, r, q, k);
      const z = v => [v[0], -h * 0.4, v[2]];
      tri(z(a), z(q), z(b), 0.75);
      tri(z(b), z(q), z(r), 0.75);
      tri(q, r, z(q), 0.8);
      tri(r, z(r), z(q), 0.8);
    }
    return [mrGeo(pos, col), p[1], p[2]];
  });
}
function _mrM(a, b) {
  return new THREE.Color(a).lerp(b, 0.5);
}
function mrGeo(pos, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.mrc = 1;
  return g;
}
/* une aile : épaule ronde, bord d'attaque qui recule, plumes en dents au bord de fuite. Les couleurs viennent de la planche d'origine */
function mrAile(parts) {
  const B = parts.map(p => {
    p[0].computeBoundingBox();
    const b = p[0].boundingBox.clone().applyMatrix4(p[2]);
    return [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y, p[1], b.min.y];
  });
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9,
    y1 = -1e9,
    y0 = 1e9;
  for (const b of B) {
    x0 = Math.min(x0, b[0]);
    x1 = Math.max(x1, b[1]);
    z0 = Math.min(z0, b[2]);
    z1 = Math.max(z1, b[3]);
    y1 = Math.max(y1, b[4]);
    y0 = Math.min(y0, b[6]);
  }
  const w = x1 - x0,
    d = z1 - z0,
    s = x0 + x1 > 0 ? 1 : -1,
    near = Math.min(Math.abs(x0), Math.abs(x1));
  if (y1 - y0 > 0.03 || near > w * 0.5 || w < d * 0.95 || w > 0.6 || Math.abs((z0 + z1) / 2) > d * 0.9 || (x0 * x1 < 0 && near > 0.004))
    return null;
  const root = s > 0 ? x0 : -x1;
  if (w < 0.036 && B.length === 1) {
    const g = new THREE.SphereGeometry(0.5, 9, 4);
    return [
      [
        g,
        B[0][5],
        new THREE.Matrix4().compose(
          new V3(s * (root + w * 0.52), (y0 + y1) / 2, (z0 + z1) / 2),
          new THREE.Quaternion(),
          new V3(w * 1.05, 0.0022, d * 1.15)
        )
      ]
    ];
  }
  const N = 9,
    zc = z0 + d * 0.5,
    U = u => s * (root + u * w),
    lead = u => zc + d * (0.5 + 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.5)) - 0.75 * Math.pow(u, 2.4)),
    trail = (u, i) =>
      zc - d * (0.5 + 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.25)) - 0.1 * Math.pow(u, 3)) + (i % 2 ? d * 0.15 * (0.4 + u) : 0),
    cam = d * 0.11,
    C = new THREE.Color(),
    pos = [],
    col = [];
  const cl = (x, z, k) => {
    let b = null,
      bd = 1e9;
    for (const q of B) {
      const e = Math.hypot(Math.max(q[0] - x, 0, x - q[1]), Math.max(q[2] - z, 0, z - q[3])) - (q[4] - y0) * 0.01;
      if (e <= bd + 1e-7) {
        bd = e;
        b = q;
      }
    }
    return C.set(b[5]).multiplyScalar(k);
  };
  const tri = (a, b, c, k) => {
      const x = (a[0] + b[0] + c[0]) / 3,
        z = (a[2] + b[2] + c[2]) / 3;
      cl(x, z, k);
      for (const p of s > 0 ? [a, b, c] : [a, c, b]) {
        pos.push(...p);
        col.push(C.r, C.g, C.b);
      }
    },
    y = (y0 + y1) / 2 - 0.001,
    P = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N,
        l = lead(u),
        t = trail(u, i),
        f = i === N ? 0.55 : 1,
        m = l + (t - l) * 0.42;
      return [
        [U(u), y, l],
        [U(u), y + cam * (1 - u * 0.75), l + (t - l) * 0.22],
        [U(u), y + cam * 0.55 * (1 - u * 0.75), m],
        [U(u), y, l + (t - l) * f]
      ];
    });
  for (let i = 0; i < N; i++) {
    const a = P[i],
      b = P[i + 1];
    for (let j = 0; j < 3; j++) {
      const k = j === 2 ? (i % 2 ? 0.82 : 0.92) : 1;
      tri(a[j], b[j], b[j + 1], k);
      tri(a[j], b[j + 1], a[j + 1], k);
    }
    tri(a[0], a[3], b[3], 0.8);
    tri(a[0], b[3], b[0], 0.8);
  }
  const e = P[0];
  tri(e[0], e[1], e[2], 0.9);
  tri(e[0], e[2], e[3], 0.9);
  return [[mrGeo(pos, col), B[0][5], new THREE.Matrix4()]];
}

/* la neige des nuages : des flocons ronds, plus des carrés */
snowMat.map = wxDot;
snowMat.transparent = true;
snowMat.depthWrite = false;
snowMat.needsUpdate = true;
