/* ================= v77 : le grand soin =================
   De près, chaque bête change de peau : les mêmes morceaux, recalculés plus ronds, avec des ailes profilées, un éclat dans l'œil et quelques détails.
   De loin, le modèle simple suffit. Personne ne doit voir le passage. */
class GrandSoin {
  L = null;
  i = 0;
  on = 0;
  faits = 0;
  max = SUR_TELEPHONE ? 110000 : 200000;
  off = 0;
  tri = 0;
  tot = SUR_TELEPHONE ? 170000 : 330000;

  mettre(m, on) {
    const g = on ? m.userData.hi : m.userData.lo;
    if (m.geometry === g) return;
    m.geometry = g;
    for (const h of m.userData.ho) h.geometry = g;
    this.on += on ? 1 : -1;
    if (!on) {
      this.tri -= m.userData.cout || 0;
      m.userData.cout = 0;
    }
  }

  jumeau(m) {
    const u = m.userData,
      g0 = u.hi,
      g = new THREE.BufferGeometry();
    for (const k in g0.attributes) if (k !== 'iA' && k !== 'iB' && k !== 'iC' && k !== 'aId') g.setAttribute(k, g0.attributes[k]);
    const K = u.kmax || HDK,
      J = { m, L: [], sv: new Float32Array(K * 16) };
    if (m.rig) {
      J.rig = m.rig.map(() => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(K * 4), 4);
        a.setUsage(THREE.DynamicDrawUsage);
        return a;
      });
      g.setAttribute('iA', J.rig[0]);
      g.setAttribute('iB', J.rig[1]);
      g.setAttribute('iC', J.rig[2]);
    }
    const mk = b => {
      const x = new THREE.InstancedMesh(g, b.material, K);
      x.frustumCulled = false;
      x.count = 0;
      x.userData.jumeau = 1;
      x.renderOrder = b.renderOrder;
      scene.add(x);
      return x;
    };
    J.x = mk(m);
    J.x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (m.instanceColor) {
      J.x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K * 3), 3);
      for (let i = 0; i < K; i++) J.x.setColorAt(i, WHITE);
      J.x.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    J.h = u.ho.map(h => {
      const y = mk(h);
      y.instanceMatrix = J.x.instanceMatrix;
      if (h.instanceColor) y.instanceColor = J.x.instanceColor;
      y.b = h;
      return y;
    });
    this.J.push(J);
    return (u.J = J);
  }

  /* juste avant de dessiner, les proches changent de maillage ; juste après, tout reprend sa place */
  auparavant() {
    for (const J of this.J) {
      const m = J.m,
        E = m.instanceMatrix.array,
        F = J.x.instanceMatrix.array,
        L = J.L;
      let n = 0;
      J.n = 0;
      if (!m.visible || this.off) L.length = 0;
      for (const i of L) {
        if (i >= m.count) continue;
        const o = i * 16;
        for (let q = 0; q < 16; q++) {
          F[n * 16 + q] = J.sv[n * 16 + q] = E[o + q];
        }
        if (m.instanceColor && J.x.instanceColor) {
          const A = m.instanceColor.array,
            B = J.x.instanceColor.array;
          for (let q = 0; q < 3; q++) B[n * 3 + q] = A[i * 3 + q];
        }
        if (J.rig) for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) J.rig[r].array[n * 4 + q] = m.rig[r].array[i * 4 + q];
        n++;
      }
      J.n = n;
      J.x.count = n;
      J.x.visible = n > 0;
      for (const h of J.h) {
        h.count = n;
        h.visible = n > 0 && h.b.visible;
        if (h.material !== h.b.material) h.material = h.b.material;
      }
      if (J.x.material !== m.material) J.x.material = m.material;
      if (n || J.av) m.instanceMatrix.needsUpdate = true;
      J.av = n;
      if (n) {
        J.x.instanceMatrix.needsUpdate = true;
        if (J.x.instanceColor) J.x.instanceColor.needsUpdate = true;
        if (J.rig) J.rig[0].needsUpdate = J.rig[1].needsUpdate = J.rig[2].needsUpdate = true;
      }
    }
  }

  cacher() {
    for (const J of this.J) {
      const E = J.m.instanceMatrix.array;
      for (const i of J.L) if (i < J.m.count) E.fill(0, i * 16, i * 16 + 12);
    }
  }

  ensuite() {
    for (const J of this.J) {
      const E = J.m.instanceMatrix.array;
      let n = 0;
      for (const i of J.L) {
        if (i >= J.m.count) continue;
        for (let q = 0; q < 12; q++) E[i * 16 + q] = J.sv[n * 16 + q];
        n++;
      }
    }
  }

  lister() {
    const H = new Set(hulls.map(h => h[1]));
    if (!this.det) {
      this.det = 1;
      hdDetails();
    }
    jdRanger();
    this.L = [];
    this.dit = 0;
    scene.traverse(m => {
      if (!m.isInstancedMesh || m.userData.lo || m.userData.jumeau || H.has(m)) return;
      const p = m.rigT ? m.rigT.g0.userData.parts : m.geometry.userData.parts;
      if (!p || p.length > 64) return;
      m.userData.lo = m.geometry;
      m.userData.ho = hulls.filter(h => h[0] === m).map(h => h[1]);
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      m.userData.r = m.geometry.boundingSphere.radius;
      this.L.push(m);
    });
    scene.traverse(m => {
      if (m.isInstancedMesh && m.userData.lo && !this.L.includes(m)) this.L.push(m);
    });
  }

  rendre(m) {
    this.tri -= m.userData.cout || 0;
    m.userData.cout = 0;
  }

  battre(rdt) {
    souffleVivant.value += rdt;
    if (this.off) return;
    if (!this.L || this.nh !== hulls.length) {
      this.nh = hulls.length;
      this.lister();
    }
    const N = this.L.length,
      c = camera.position,
      n = Math.max(6, Math.ceil(N / 14));
    let bati = 0;
    const seuil = performances.lowFx ? 0.65 : 1;
    for (let j = 0; j < n; j++) {
      const m = this.L[this.i++ % N];
      if (!m) return;
      if (m.userData.mene) continue;
      if (m.userData.lo.userData.finG) {
        if (!bati) bati = hdPlante(m, seuil);
        continue;
      }
      const E = m.instanceMatrix.array,
        k = m.count;
      let q = 1e9,
        s = 0;
      for (let i = 0; i < k; i++) {
        const o = i * 16,
          d = (E[o + 12] - c.x) ** 2 + (E[o + 13] - c.y) ** 2 + (E[o + 14] - c.z) ** 2;
        if (d < q) {
          q = d;
          s = E[o] * E[o] + E[o + 1] * E[o + 1] + E[o + 2] * E[o + 2];
        }
      }
      const D = Math.sqrt(q),
        sz = m.userData.r * Math.sqrt(s),
        lim = Math.min(4, 1.2 + sz * 6.5) * seuil * (m.geometry === m.userData.hi ? 1.2 : 1),
        pres = k > 0 && D < lim;
      if (!pres) {
        if (m.geometry !== m.userData.lo) this.mettre(m, 0);
        if (m.userData.J && m.userData.J.L.length) {
          m.userData.J.L.length = 0;
          this.rendre(m);
        }
        continue;
      }
      if (!m.userData.hi) {
        if (bati) continue;
        bati = 1;
        m.userData.hi = hdPour(m);
        this.faits++;
      }
      if (m.userData.bete === undefined) m.userData.bete = m.userData.hi.userData.bete || k < 24 ? 1 : 0;
      if (m.userData.bete && k > HDK) {
        if (m.geometry !== m.userData.lo) this.mettre(m, 0);
        const t3 = m.userData.hi.attributes.position.count / 3,
          libre = this.tot * (performances.lowFx ? 0.5 : 1) - this.tri + (m.userData.cout || 0),
          nb = clamp(Math.floor(Math.min(libre, this.max * 0.35) / t3), 0, HDK),
          v = nb || m.userData.J ? hdChoix(m, Math.min(4, 1.2 + sz * 6.5) ** 2 * seuil * seuil, nb) : 0;
        this.rendre(m);
        m.userData.cout = v * t3;
        this.tri += v * t3;
        continue;
      }
      if (m.userData.J && m.userData.J.L.length) {
        m.userData.J.L.length = 0;
        this.rendre(m);
      }
      const cout = (m.userData.hi.attributes.position.count / 3) * k,
        reste = this.tri - (m.userData.cout || 0) + cout,
        plein = this.tot * (performances.lowFx ? 0.5 : 1);
      /* un budget : les bêtes d'abord, les plantes avec ce qui reste */
      const ok = cout < this.max * (m.userData.bete ? 1 : 0.35) && reste < plein * (m.userData.bete ? 1 : 0.5);
      this.mettre(m, ok ? 1 : 0);
      if (ok) {
        this.tri = reste;
        m.userData.cout = cout;
      }
    }
  }

  /* de près, au repos, on vous a vu : la tête se tourne, puis on reprend ses affaires */
  regarder(e, r, q) {
    const y = q.y || 0;
    if (
      e.cra ||
      !(vieNocturne.k > 0.5 || positionDeVue.d < 13.6) ||
      !e.head ||
      r.a > 0.1 ||
      (q.f > 0.5 && Horloge.faitNuit(e.vp)) ||
      (q.h || 0) > 0.7
    )
      return y;
    if (Math.sin(Math.floor(souffleVivant.value * 0.17 + r.ph * 3) * 2.7 + r.ph) < 0.15) return y;
    _hdA.copy(camera.position).addScaledVector(e.vp, -camera.position.dot(e.vp));
    const d = _hdA.length();
    if (d > 3.2 || d < 1e-3 || e.vp.dot(contemplation.vc) < 0.9) return y;
    _hdA.normalize();
    _hdB.crossVectors(e.vp, e.head).normalize();
    const a = Math.atan2(_hdA.dot(_hdB), _hdA.dot(e.head));
    if (Math.abs(a) > 2) return y;
    this.vus = (this.vus || 0) + 1;
    if (this.vus > 40 && !this.dit) {
      this.dit = 1;
      petitsMondesDeNuit.noter('regard', e.vp);
    }
    return clamp(a / 1.1, -1.15, 1.15);
  }
}
const grandSoin = new GrandSoin();
const HDG = new WeakMap();
const hdSombre = c => {
    _hdC.set(c);
    return _hdC.r + _hdC.g + _hdC.b < 0.42;
  },
  hdClair = c => {
    _hdC.set(c);
    return _hdC.r + _hdC.g + _hdC.b > 2;
  },
  _hdC = new THREE.Color(),
  _hdA = new V3(),
  _hdB = new V3(),
  _hdQ = new THREE.Quaternion(),
  _hdS = new V3();
/* une plaque devient une aile (attachée par un bord) ou une palette aux coins ronds */
function hdPlaque(w, h, d, side) {
  const g = new THREE.BoxGeometry(w, h, d, 14, 1, 8),
    P = g.attributes.position,
    W = w / 2,
    D = d / 2,
    plume = w > 0.1;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i);
    if (side) {
      const t = clamp((side * x + W) / w, 0, 1),
        v = z / D,
        bord = 0.72 + 0.32 * Math.sin(Math.PI * Math.min(1, t * 1.15)),
        bout = t > 0.55 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.55) / 0.45, 2.6))) : 1;
      let dz = v * D * Math.max(0.06, bord * bout);
      if (plume && v < 0) dz *= 1 - 0.2 * v * v * Math.abs(Math.sin(t * 5 * Math.PI)) * clamp(t * 1.6, 0, 1);
      z = dz + D * (0.12 * Math.sin(Math.PI * t) - 0.3 * t * t);
      y = y * (1 - 0.55 * t) + w * 0.055 * Math.sin(Math.PI * t * 0.9);
    } else {
      const r = Math.min(W, D) * 0.8,
        ix = W - r,
        iz = D - r,
        qx = Math.abs(x) - ix,
        qz = Math.abs(z) - iz;
      if (qx > 0 && qz > 0) {
        const k = Math.max(qx, qz) / Math.hypot(qx, qz);
        x = Math.sign(x) * (ix + qx * k);
        z = Math.sign(z) * (iz + qz * k);
      }
    }
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}
/* un pavé devient un galet */
function hdPave(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 5, 5, 5),
    P = g.attributes.position,
    N = g.attributes.normal,
    r = Math.min(w, h, d) * 0.42,
    a = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < P.count; i++) {
    _hdA.fromBufferAttribute(P, i);
    _hdB.set(clamp(_hdA.x, -a[0], a[0]), clamp(_hdA.y, -a[1], a[1]), clamp(_hdA.z, -a[2], a[2]));
    _hdA.sub(_hdB).normalize();
    N.setXYZ(i, _hdA.x, _hdA.y, _hdA.z);
    _hdB.addScaledVector(_hdA, r);
    P.setXYZ(i, _hdB.x, _hdB.y, _hdB.z);
  }
  return g;
}
/* la laine : des boucles */
function hdLaine(r, w, h) {
  const g = new THREE.SphereGeometry(r, w, h),
    P = g.attributes.position,
    n = Math.round(26 + r * 260);
  const B = Array.from({ length: n }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / n,
        q = Math.sqrt(1 - y * y),
        a = i * 2.39996;
      return new V3(Math.cos(a) * q, y, Math.sin(a) * q);
    }),
    c = 2 / Math.sqrt(n);
  for (let i = 0; i < P.count; i++) {
    _hdA.fromBufferAttribute(P, i).normalize();
    let m = 9;
    for (const b of B) m = Math.min(m, _hdA.distanceTo(b));
    const k = r * (0.95 + 0.12 * Math.sqrt(Math.max(0, 1 - (m / c) * (m / c))));
    P.setXYZ(i, _hdA.x * k, _hdA.y * k, _hdA.z * k);
  }
  g.computeVertexNormals();
  return g;
}
/* une patte : fine au milieu, le pied arrondi */
function hdPatte(a, b, h) {
  const n = 10,
    g = new THREE.CylinderGeometry(a, b, h, 12, n, true),
    P = g.attributes.position,
    rr = Math.min(h * 0.12, b * 0.7);
  for (let i = 0; i < P.count; i++) {
    const l = Math.floor(i / 13),
      t = Math.min(1, l / 8),
      k = (1 - 0.15 * Math.sin(Math.PI * t) + 0.1 * clamp((t - 0.75) * 4, 0, 1)) * [1, 0.78, 0.001][Math.max(0, l - 8)],
      y = l < 9 ? h / 2 - (h - rr) * t : l === 9 ? -h / 2 + rr * 0.22 : -h / 2;
    P.setXYZ(i, P.getX(i) * k, y, P.getZ(i) * k + b * 0.12 * clamp((t - 0.75) * 4, 0, 1));
  }
  g.computeVertexNormals();
  const N = g.attributes.normal;
  for (let l = 0; l <= n; l++) {
    const p = l * 13,
      q = p + 12,
      x = N.getX(p) + N.getX(q),
      y = N.getY(p) + N.getY(q),
      z = N.getZ(p) + N.getZ(q),
      L = Math.hypot(x, y, z) || 1;
    for (const o of [p, q]) N.setXYZ(o, x / L, y / L, z / L);
  }
  for (let i = n * 13; i < P.count; i++) N.setXYZ(i, 0, -1, 0);
  return g;
}
function hdForme(g, m, seul, u, c, bete, rel) {
  if (g.userData.patte) return Carrures.patteFine(g.userData.patte, u.pied);
  if (g.userData.fine) return g.userData.fine();
  const p = g.parameters,
    T = g.type;
  if (!p) return g;
  let n = g;
  if (T === 'SphereGeometry')
    n =
      u.laine && c === WOOL && p.radius > 0.04
        ? hdLaine(p.radius, 24, 17)
        : new THREE.SphereGeometry(
            p.radius,
            rel < 0.35 ? Math.max(9, p.widthSegments) : Math.min(24, p.widthSegments * 2),
            rel < 0.35 ? Math.max(7, p.heightSegments) : Math.min(17, p.heightSegments * 2),
            p.phiStart,
            p.phiLength,
            p.thetaStart,
            p.thetaLength
          );
  else if (T === 'CylinderGeometry' || T === 'ConeGeometry') {
    const a = T === 'ConeGeometry' ? 0 : p.radiusTop,
      b = T === 'ConeGeometry' ? p.radius : p.radiusBottom;
    if (p.radialSegments < 5 && Math.max(a, b) > 0.02) return g;
    n =
      bete &&
      a > 0.003 &&
      b > 0.003 &&
      p.height > Math.max(a, b) * 2.2 &&
      !p.openEnded &&
      Math.abs(m.elements[5]) > 0.9 * Math.hypot(m.elements[4], m.elements[5], m.elements[6])
        ? hdPatte(a, b, p.height)
        : new THREE.CylinderGeometry(
            a,
            b,
            p.height,
            Math.max(10, Math.min(18, p.radialSegments * 2)),
            p.heightSegments,
            p.openEnded,
            p.thetaStart,
            p.thetaLength
          );
  } else if (T === 'TorusGeometry')
    n = new THREE.TorusGeometry(p.radius, p.tube, Math.min(12, p.radialSegments * 2), Math.min(30, p.tubularSegments * 2), p.arc);
  else if (T === 'BoxGeometry') {
    const L = [p.width, p.height, p.depth].sort((a, b) => a - b),
      x = m.elements[12],
      w2 = (p.width / 2) * Math.hypot(m.elements[0], m.elements[1], m.elements[2]),
      aile = seul && p.height === L[0] && Math.abs(Math.abs(x) - w2) < w2 * 0.35;
    n =
      p.height === L[0] && L[0] < L[1] * 0.35
        ? hdPlaque(p.width, p.height, p.depth, aile ? Math.sign(x) : 0)
        : L[0] < L[1] * 0.2
          ? g
          : hdPave(p.width, p.height, p.depth);
  }
  if (n === g) return g; /* un morceau déjà tourné à la main ne se refait pas : on compare les encombrements */
  g.computeBoundingBox();
  n.computeBoundingBox();
  const A = g.boundingBox,
    B = n.boundingBox,
    t = Math.max(A.max.x - A.min.x, A.max.y - A.min.y, A.max.z - A.min.z) * 0.24;
  return A.min.distanceTo(B.min) > t * 1.8 || A.max.distanceTo(B.max) > t * 1.8 ? g : n;
}
/* où sont les yeux ? deux petites sphères sombres, l'une en face de l'autre */
function hdYeux(parts) {
  const S = parts
      .map(([g, c, m], i) => {
        if (g.type !== 'SphereGeometry') return null;
        m.decompose(_hdA, _hdQ, _hdS);
        return { i, c, p: _hdA.clone(), r: g.parameters.radius * Math.max(_hdS.x, _hdS.y, _hdS.z) };
      })
      .filter(Boolean),
    T = Math.max(...S.map(s => s.r), 0),
    Y = [];
  for (const a of S)
    if (a.p.x > a.r * 0.3 && a.r < T * 0.42 && hdSombre(a.c)) {
      const b = S.find(
        b =>
          b !== a &&
          b.c === a.c &&
          Math.abs(b.p.x + a.p.x) < a.r * 0.3 &&
          Math.abs(b.p.y - a.p.y) < a.r * 0.3 &&
          Math.abs(b.p.z - a.p.z) < a.r * 0.3 &&
          Math.abs(b.r - a.r) < a.r * 0.2
      );
      if (b) Y.push([a, b]);
    }
  if (!Y.length) return null;
  Y.sort((u, v) => v[0].p.z + v[0].p.y * 0.6 - u[0].p.z - u[0].p.y * 0.6);
  const y = Y[0],
    R0 = [];
  for (const e of y)
    for (const s of S)
      if (
        s !== e &&
        s.r < T * 0.5 &&
        s.r >= e.r * 0.25 &&
        s.r < e.r * 3.2 &&
        s.p.distanceTo(e.p) < Math.max(s.r, e.r) * 1.25 &&
        (hdClair(s.c) || s.r < e.r)
      )
        R0.push([s, e]);
  return { y, R0 };
}
/* recompose les morceaux ; rend aussi, pour chacun, le morceau d'origine (le squelette en a besoin) */
function hdParts(g0) {
  const u = g0.userData,
    L = u.fin || u.parts,
    P = [],
    src = [],
    O = [],
    ye = u.aveugle ? null : hdYeux(L),
    add = (p, s, o) => {
      if (u.genou) o = Genoux.marque(u.genou);
      else if (u.marques && u.marques[s]) o = u.marques[s];
      P.push(p);
      src.push(s);
      O.push(o || [0, 0, 0]);
    };
  const plaques = L.every(([g, , m]) => g.type === 'BoxGeometry' || (g.type === 'SphereGeometry' && Math.abs(m.elements[12]) > 0.001));
  let gros = -1,
    gv = 0;
  const vol = ([g, , m]) => (g.type === 'SphereGeometry' ? Math.pow(g.parameters.radius, 3) * Math.abs(m.determinant()) : 0);
  L.forEach((p, i) => {
    const v = vol(p);
    if (v > gv) {
      gv = v;
      gros = i;
    }
  });
  const cous = Carrures.cous(L),
    nuque = ye && !g0.rig ? Carrures.nuque(L, ye.y) : null;
  L.forEach((p, i) => {
    if (cous.has(i)) {
      const t = cous.get(i);
      if (t) add(t, i, null);
      return;
    }
    const e = ye && ye.y.find(e => e.i === i),
      s = ye && ye.R0.find(r => r[0].i === i),
      o = e
        ? [e.p.y, 1, e.r]
        : s
          ? [s[1].p.y, s[0].r > s[1].r ? 2 : 3, s[1].r]
          : ye && gros >= 0 && vol(p) > gv * 0.3
            ? [0, 0, Math.cbrt(vol(p)) * 0.022]
            : null;
    add([hdForme(p[0], p[2], plaques, u, p[1], ye, gv > 0 ? Math.cbrt(vol(p) / gv) : 1), p[1], p[2]], i, o);
  });
  if (ye)
    for (const e of ye.y)
      if (!ye.R0.some(r => r[1] === e && r[0].r < e.r * 0.6)) {
        const s = Math.sign(e.p.x),
          k = e.r;
        add(
          [
            new THREE.SphereGeometry(k * 0.34, 8, 6),
            '#ffffff',
            new THREE.Matrix4().makeTranslation(e.p.x + s * k * 0.42, e.p.y + k * 0.5, e.p.z + k * 0.62)
          ],
          e.i,
          [e.p.y, 3, k]
        );
      }
  /* le blanc de l'œil : caché dessous, il ne se voit que quand on regarde de côté */
  if (ye)
    for (const e of ye.y.filter(e => !ye.R0.some(r => r[1] === e && r[0].r > e.r)))
      add(
        [
          new THREE.SphereGeometry(e.r * 0.99, 10, 7),
          '#e9dcc8',
          new THREE.Matrix4().makeTranslation(e.p.x - Math.sign(e.p.x) * e.r * 0.1, e.p.y, e.p.z - e.r * 0.08)
        ],
        e.i,
        [e.p.y, 2, e.r]
      );
  /* deux pattes en allumette : un oiseau, on lui rend ses doigts */
  if (ye && u !== rabbitGeo.userData && u !== beavGeo.userData) {
    const J = L.map(([g, c, m], i) => ({ g, c, m, i, p: g.parameters })).filter(
        o =>
          o.g.type === 'CylinderGeometry' &&
          o.p.height > o.p.radiusBottom * 5 &&
          Math.abs(o.m.elements[5]) > 0.97 &&
          Math.abs(o.m.elements[12]) > 0.004
      ),
      bas = o => o.m.elements[13] - o.p.height / 2;
    if (J.length === 2 && Math.abs(bas(J[0]) - bas(J[1])) < 1e-3 && bas(J[0]) < 0.03)
      for (const o of J) {
        const r = o.p.radiusBottom,
          l = r * 5.5,
          y = bas(o) + r * 0.6;
        for (const a of [-0.55, 0, 0.55, Math.PI]) {
          const q = a === Math.PI ? l * 0.6 : l;
          add(
            [
              new THREE.CylinderGeometry(r * 0.35, r * 0.8, q, 6),
              o.c,
              placerEnMatrice(
                o.m.elements[12] + (Math.sin(a) * q) / 2,
                y,
                o.m.elements[14] + (Math.cos(a) * q) / 2,
                1,
                1,
                1,
                Math.PI / 2,
                0,
                -a
              )
            ],
            o.i
          );
        }
      }
  }
  for (const q of Carrures.muscles(L, u)) add(q, 0);
  if (nuque) add(nuque[0], nuque[1]);
  for (const [g, c, m, s] of u.plus || [])
    add(
      [g, c, m],
      s,
      (g.type === 'CylinderGeometry' && g.parameters.radiusBottom < 0.003) || g.type === 'TorusGeometry' ? [0, -1, 0] : null
    );
  return { P, src, O };
}
function hdMerge(g0) {
  const { P, src, O } = hdParts(g0),
    g = Forme.assembler(P),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  let v = 0;
  g.userData.n.forEach((c, j) => {
    for (let i = v; i < v + c; i++) {
      a[i * 3] = O[j][0];
      a[i * 3 + 1] = O[j][1];
      a[i * 3 + 2] = O[j][2];
    }
    v += c;
  });
  if (g0 === rabbitGeo) g.userData.n.forEach(hmLapin(a, src));
  g.setAttribute('aO', new THREE.BufferAttribute(a, 3));
  g.userData.src = src;
  g.userData.bete = !!hdYeux(g0.userData.fin || g0.userData.parts);
  g.userData.parts = null;
  return g;
}
function hdPour(m) {
  const lo = m.userData.lo;
  if (m.rigT) m.rigT.g0.rig = 1;
  if (lo.userData.finG) {
    let g = HDG.get(lo);
    if (!g) HDG.set(lo, (g = lo.userData.finG()));
    return g;
  }
  if (m.rigT) {
    const g = hdMerge(m.rigT.g0),
      t = m.rigT.tags,
      r = rigGeo(g, g.userData.src.map(i => t[i]).join(''), m.rigT.J, m.rig[0], m.rig[1], m.rigC);
    r.setAttribute('aO', g.attributes.aO);
    r.userData.bete = true;
    return r;
  }
  let g = HDG.get(lo);
  if (!g) HDG.set(lo, (g = hdMerge(lo)));
  return g;
}

/* un troupeau : seules les bêtes les plus proches passent en version fine, par un maillage jumeau */
const HDK = 8;
grandSoin.J = [];

function hdChoix(m, lim2, nb) {
  const c = camera.position,
    E = m.instanceMatrix.array,
    J = m.userData.J || grandSoin.jumeau(m),
    V = [];
  for (let i = 0; i < m.count; i++) {
    const o = i * 16;
    if (!E[o] && !E[o + 1] && !E[o + 2]) continue;
    let d = (E[o + 12] - c.x) ** 2 + (E[o + 13] - c.y) ** 2 + (E[o + 14] - c.z) ** 2;
    if (J.L.includes(i)) d *= 0.8;
    if (d < lim2) V.push([d, i]);
  }
  V.sort((a, b) => a[0] - b[0]);
  J.L = V.slice(0, nb)
    .map(v => v[1])
    .sort((a, b) => a - b);
  return J.L.length;
}

/* un peu à chaque image : qui est près ? */

/* --- les détails posés à la main --- */
const hdMous = (x, y, z, l, src, n = 3, c = '#f7f2ea') =>
  [1, -1].flatMap(k =>
    Array.from({ length: n }, (_, i) => [
      Forme.cylindre(l * 0.009, l * 0.014, l, 4),
      c,
      placerEnMatrice(
        k * (x + l * 0.46),
        y + (i - (n - 1) / 2) * l * 0.16,
        z,
        1,
        1,
        1,
        0,
        k * 0.25,
        -k * (Math.PI / 2 - (i - (n - 1) / 2) * 0.22)
      ),
      src
    ])
  );
const hdPaire = (g, c, x, y, z, src, ...a) => [1, -1].map(k => [g, c, placerEnMatrice(k * x, y, z, ...a), src]);
function hdDetails() {
  sheepGeo.userData.laine = 1;
  sheepGeo.userData.plus = [
    ...hdPaire(Forme.sphere(0.007, 8, 6), '#6b5a52', 0.017, 0.288, 0.342, 6, 1, 0.7, 0.7),
    ...hdPaire(Forme.sphere(0.026, 10, 8), '#a8706c', 0.092, 0.335, 0.238, 7, 1.25, 0.35, 0.5),
    [new THREE.TorusGeometry(0.018, 0.0028, 5, 12, Math.PI), '#6b5a52', placerEnMatrice(0, 0.272, 0.338, 1, 0.6, 1, Math.PI + 0.25), 6],
    [Forme.sphere(0.05, 14, 10), WOOL, placerEnMatrice(0, 0.25, -0.235, 0.8, 1.1, 0.8), 0]
  ];
  rabbitGeo.userData.plus = [
    ...hdMous(0.012, 0.16, 0.165, 0.06, 1),
    [Forme.sphere(0.05, 12, 9), '#f1e6d6', placerEnMatrice(0, 0.105, 0.075, 0.8, 0.95, 0.6), 0]
  ];
  z2FoxGeo.userData.plus = [
    [Forme.sphere(0.042, 12, 9), '#ffffff', placerEnMatrice(0, 0.215, 0.115, 0.85, 1.15, 0.7, -0.35), 0],
    ...hdMous(0.01, 0.243, 0.262, 0.055, 2, 3, '#2b2320'),
    ...hdPaire(Forme.sphere(0.03, 12, 9), '#ffffff', 0.022, 0.238, 0.2, 2, 1, 0.7, 1.1),
    ...hdPaire(Forme.cone(0.015, 0.045, 8), '#2b2320', 0.036, 0.337, 0.158, 5)
  ];
  /* le loup : une collerette, le ventre clair, la queue sombre au bout */
  wolfGeo.userData.plus = [
    [Forme.sphere(0.105, 14, 10), WG, placerEnMatrice(0, 0.355, 0.15, 1, 1.05, 0.9, -0.5), 0],
    [Forme.sphere(0.07, 12, 9), '#cfd2d8', placerEnMatrice(0, 0.3, 0.2, 0.9, 1.15, 0.7, -0.3), 0],
    ...hdPaire(Forme.sphere(0.045, 11, 8), '#cfd2d8', 0.062, 0.41, 0.27, 2, 0.75, 1, 1),
    ...hdPaire(Forme.cone(0.026, 0.09, 8), '#b9a8a6', 0.067, 0.555, 0.268, 5),
    [Forme.sphere(0.036, 10, 8), WD, placerEnMatrice(0, 0.225, -0.405, 0.8, 0.8, 1.5, -0.62), 12],
    [new THREE.TorusGeometry(0.022, 0.003, 5, 12, Math.PI), '#4a4d55', placerEnMatrice(0, 0.398, 0.468, 1, 0.5, 1, Math.PI + 0.25), 3]
  ];
  z2BearGeo.userData.plus = [
    /* l'ours : la bosse des épaules, et les griffes */
    [Forme.sphere(0.1, 14, 10), BRC, placerEnMatrice(0, 0.4, 0.09, 1, 0.75, 1.1), 0],
    ...[8, 9, 10, 11].flatMap(i =>
      [-1, 0, 1].map(j => [
        Forme.cone(0.006, 0.026, 6),
        '#2a2018',
        placerEnMatrice((i % 2 ? -1 : 1) * 0.085 + j * 0.018, 0.011, (i < 10 ? 0.13 : -0.13) + 0.052, 1, 1, 1, Math.PI / 2 + 0.25),
        i
      ])
    ),
    ...hdPaire(Forme.sphere(0.02, 10, 8), '#d9b48a', 0.065, 0.46, 0.2, 1, 1, 1, 0.6),
    [new THREE.TorusGeometry(0.018, 0.003, 5, 12, Math.PI), '#3a2418', placerEnMatrice(0, 0.328, 0.335, 1, 0.6, 1, Math.PI + 0.2), 1]
  ];
  z3VoleGeo.userData.plus = hdMous(0.003, 0.02, 0.038, 0.018, 2, 3, '#f0e6da');
  z2SquirGeo.userData.plus = [
    ...hdMous(0.006, 0.09, 0.066, 0.03, 2),
    [Forme.sphere(0.004, 8, 6), '#3a2018', placerEnMatrice(0, 0.093, 0.068), 2],
    ...hdPaire(Forme.sphere(0.01, 9, 7), SQC, 0.017, 0.055, 0.04, 0, 0.8, 0.8, 1.6),
    ...hdPaire(Forme.sphere(0.021, 11, 8), SQC, 0.02, 0.04, -0.014, 0, 0.75, 1.1, 1)
  ];
  beavGeo.userData.plus = [
    ...hdMous(0.014, 0.135, 0.215, 0.06, 1, 3, '#3a2414'),
    ...hdPaire(Forme.sphere(0.055, 12, 9), BVC, 0.065, 0.085, -0.07, 0, 0.7, 1, 1.15),
    [Forme.sphere(0.075, 13, 9), '#a8743f', placerEnMatrice(0, 0.085, 0.045, 0.95, 0.75, 1.2), 0]
  ];
  z2BeeGeo.userData.plus = [
    [hdLaineG(0.0125), '#f2c25a', placerEnMatrice(0, 0.001, 0.009, 1, 1, 0.8), 0],
    ...hdPaire(Forme.sphere(0.0048, 10, 8), '#120d08', 0.0062, 0.0025, 0.0285, 0, 0.7, 1.2, 1),
    ...hdPaire(Forme.sphere(0.0014, 6, 5), '#ffffff', 0.0082, 0.0048, 0.0318, 0),
    ...hdPaire(Forme.cylindre(0.0005, 0.0007, 0.013, 5), '#2a1c10', 0.004, 0.0095, 0.035, 0, 1, 1, 1, 0.85),
    ...hdPaire(Forme.sphere(0.0011, 6, 5), '#2a1c10', 0.004, 0.0142, 0.0402, 0),
    ...[1, -1].flatMap(k =>
      [-1, 0, 1].map(i => [
        Forme.cylindre(0.0006, 0.0009, 0.015, 5),
        '#2a1c10',
        placerEnMatrice(k * 0.0125, -0.0125, 0.008 + i * 0.008, 1, 1, 1, i * 0.35, 0, k * 0.5),
        0
      ])
    )
  ];
  z2BatGeo.userData.plus = [
    [Forme.sphere(0.02, 14, 10), '#4a3a48', placerEnMatrice(0, 0.008, 0.036), 0],
    [Forme.sphere(0.008, 10, 8), '#8a6a6a', placerEnMatrice(0, 0.003, 0.054, 1.2, 0.8, 0.7), 0],
    ...hdPaire(Forme.sphere(0.0045, 10, 8), '#120d14', 0.0095, 0.0135, 0.0525, 0),
    ...hdPaire(Forme.sphere(0.0015, 6, 5), '#ffffff', 0.0105, 0.0155, 0.0562, 0),
    ...hdPaire(Forme.cone(0.007, 0.024, 10), '#a87a80', 0.014, 0.03, 0.0245, 0, 1, 1, 0.6),
    [hdLaineG(0.026), '#5a4756', placerEnMatrice(0, -0.002, 0.012, 0.85, 0.8, 0.8), 0]
  ];
  for (const m of [z2Wolf, z2Fox, z2Bear, alLyM, alBlM, alMaM, z2Hog, z3VolM, zsFourM])
    (m.rigT ? m.rigT.g0 : m.geometry).userData.pied = 'coussinets';
  z2BatL.geometry.userData.fin = hdChiro(1);
  z2BatR.geometry.userData.fin = hdChiro(-1);
  alCoM.geometry.userData.aveugle = schC.geometry.userData.aveugle = 1; /* leurs points ne sont pas des yeux */
}
function hdLaineG(r) {
  return hdLaine(r, 18, 13);
}
/* l'aile de la chauve-souris : une main, et la peau tendue entre les doigts */
function hdChiro(k) {
  const S = new THREE.Shape(),
    B = [
      [0.142, 0.004],
      [0.108, -0.058],
      [0.06, -0.055],
      [0, -0.036]
    ];
  S.moveTo(0, 0.022);
  S.quadraticCurveTo(0.03, 0.03, 0.058, 0.05);
  S.quadraticCurveTo(0.105, 0.045, B[0][0], B[0][1]);
  for (let i = 1; i < 4; i++) S.quadraticCurveTo((B[i - 1][0] + B[i][0]) / 2 - 0.012, (B[i - 1][1] + B[i][1]) / 2 + 0.02, B[i][0], B[i][1]);
  const g = new THREE.ExtrudeGeometry(S, { depth: 0.0016, bevelEnabled: false, curveSegments: 7 }),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      z = P.getY(i),
      y = P.getZ(i);
    P.setXYZ(i, k * x, -y + 0.012 * Math.sin((x / 0.142) * Math.PI), z);
  }
  if (k > 0) {
    const A = P.array;
    for (let i = 0; i < A.length; i += 9)
      for (let j = 0; j < 3; j++) {
        const t = A[i + 3 + j];
        A[i + 3 + j] = A[i + 6 + j];
        A[i + 6 + j] = t;
      }
  }
  g.computeVertexNormals();
  g.parameters = null;
  const doigt = (x, z) => {
    const a = new V3(k * 0.058, 0.011, 0.048),
      b = new V3(k * x, 0.012 * Math.sin((x / 0.142) * Math.PI) + 0.0005, z),
      d = b.clone().sub(a),
      l = d.length();
    return [
      Forme.cylindre(0.0011, 0.0017, l, 5),
      '#2c212c',
      new THREE.Matrix4().compose(
        a.add(b).multiplyScalar(0.5),
        new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()),
        new V3(1, 1, 1)
      )
    ];
  };
  return [[g, '#5c4858', new THREE.Matrix4()], ...B.slice(0, 3).map(b => doigt(b[0], b[1])), doigt(0, 0.021)];
}
/* un sommet d'arbre se partage : chacun sa branche, le corbeau garde la cime */
const _hdP = new V3(),
  _hdT = new V3(),
  _hdU = new V3();
