/* ================= v113 : la légèreté =================
   Juste avant de dessiner, on ne garde que ce que l'objectif peut voir : ni derrière lui, ni hors du cadre, ni derrière la courbure. Juste après, tout reprend sa place : les bêtes n'en savent rien. */
class VuesAllegees {
  off = 0;
  G = [];
  src = null;
  act = [];
  sw = [];
  fr = new THREE.Frustum();
  pv = new THREE.Matrix4();
  ro = R * 0.965;
  n = 0;
  k = 0;
  ids = new Map();
  S = [];
  /* d'où l'on regardait au dernier tri complet */
  ou = new V3();
  sens = new THREE.Quaternion();

  /* une image sans gestes, et l'objectif presque au même endroit : le tri d'avant vaut encore */
  triEncoreBon() {
    if (
      cadenceAlternee.gestesAuRepos &&
      this.ou.distanceToSquared(camera.position) < 0.02 &&
      Math.abs(this.sens.dot(camera.quaternion)) > 0.99998
    )
      return true;
    this.ou.copy(camera.position);
    this.sens.copy(camera.quaternion);
    return false;
  }

  /* la carte graphique a déjà la bonne liste : on la garde, sans rien recopier. Faux si quelqu'un a bougé. */
  reprendre(g, n) {
    if (g.nt !== n) return false;
    const v = g.vt;
    if (v && v < n) for (const a of g.A) if (a._ver !== a.version || a._haut !== 0) return false;
    this.n += n;
    this.k += v;
    if (v) detailSelonDistance.mettre(g);
    else for (const m of g.M) m._cache = this.tour;
    if (v === n) return true;
    g.n = 0;
    this.noterLesComptes(g);
    this.act[this.nAct++] = g;
    for (const m of g.M) {
      if (m.count) m.count = v;
      m._rang = g.V;
      m._rangTour = this.tour;
    }
    return true;
  }

  /* pour qui lit la liste juste avant l'image : quand la carte graphique garde son tri, le tableau, lui, n'est pas trié.
     Rend le rang de chaque exemplaire montré, ou rien si les premiers sont les bons */
  rangs(m) {
    return m._rangTour === this.tour ? m._rang : null;
  }

  noterLesComptes(g) {
    const C = g.C || (g.C = []);
    for (let i = 0; i < g.M.length; i++) C[i] = g.M[i].count;
  }

  /* la carte n'avait qu'une liste triée, et il faut maintenant tout le monde */
  renvoyer(g, n) {
    for (const a of g.A) {
      if (a._haut !== 0 || a.version !== a._ver) continue;
      a._haut = Math.min(n, a.count);
      a.needsUpdate = true;
      a._ver = a.version;
      a.updateRange.offset = 0;
      a.updateRange.count = a._haut * a.itemSize;
    }
  }

  groupes() {
    this.src = carteGraphique.L;
    this.G = [];
    const P = new Map(),
      geo = new Map();
    for (const [m] of carteGraphique.L) {
      const k = m.instanceMatrix;
      m.updateMatrix();
      if (m.parent !== scene || !m.matrix.equals(_vuI) || m.material.isShaderMaterial) k._vuNon = 1;
      let g = P.get(k);
      if (!g) P.set(k, (g = { k, M: [], A: [], gs: [] }));
      g.M.push(m);
    }
    for (const g of P.values())
      if (!g.k._vuNon) {
        for (const m of g.M) {
          /* la troupe ne bouge pas, ses bêtes oui : inutile de recalculer sa place à chaque image */
          m.matrixAutoUpdate = false;
          const o = geo.get(m.geometry);
          if (o && o !== g) g.dbl = o.dbl = 1;
          geo.set(m.geometry, g);
        }
        this.G.push(g);
      }
    /* une couleur ou une pose partagée entre deux troupes différentes : on n'y touche pas */
    const own = new Map();
    for (const g of this.G) {
      this.attribut(g);
      for (const a of g.A) {
        const o = own.get(a);
        if (o && o !== g) g.non = o.non = 1;
        own.set(a, g);
      }
    }
  }

  attribut(g) {
    const S = new Set([g.k]);
    g.gs = g.M.map(m => m.geometry);
    g.r = 0;
    g.t = 0;
    for (const m of g.M) {
      const q = m.geometry;
      if (!q.boundingSphere) q.computeBoundingSphere();
      g.r = Math.max(g.r, (q.boundingSphere.center.length() + q.boundingSphere.radius) * (m.rig || m.rigT || q.attributes.iA ? 1.6 : 1.2));
      g.t += (q.index ? q.index.count : q.attributes.position.count) / 3;
      if (q.attributes.aO && !g.dbl) {
        /* le souffle et les yeux suivent la bête, pas sa place dans la liste */ let a = q.attributes.aId;
        if (!a || a.count < g.k.count) {
          a = this.ids.get(g.k);
          if (!a) {
            a = new THREE.InstancedBufferAttribute(new Float32Array(g.k.count), 1);
            for (let i = 0; i < a.count; i++) a.array[i] = i + 1;
            a.setUsage(THREE.DynamicDrawUsage);
            this.ids.set(g.k, a);
          }
          q.setAttribute('aId', a);
        }
      }
      if (m.instanceColor) S.add(m.instanceColor);
      for (const k in q.attributes) if (q.attributes[k].isInstancedBufferAttribute) S.add(q.attributes[k]);
    }
    g.A = [...S];
  }

  auparavant() {
    this.tour = (this.tour || 0) + 1;
    /* ces deux listes gardent leur place d'une image à l'autre : seul leur compte repart de zéro */
    this.nAct = this.nSw = 0;
    this.n = this.k = 0;
    detailSelonDistance.b = detailSelonDistance.n = 0;
    if (this.off || relief.play) return;
    if (this.src !== carteGraphique.L) this.groupes();
    camera.updateMatrixWorld();
    this.pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.fr.setFromProjectionMatrix(this.pv);
    this.sols();
    const C = camera.position,
      D = C.length(),
      hz = D > this.ro + 0.1,
      aD = hz ? Math.acos(this.ro / D) : 0,
      dx = C.x / D,
      dy = C.y / D,
      dz = C.z / D,
      PL = this.fr.planes,
      ro = this.ro,
      pk = (innerHeight / 2 / Math.tan((camera.fov * Math.PI) / 360)) * Math.min(1.5, renderer.getPixelRatio()),
      cX = C.x,
      cY = C.y,
      cZ = C.z,
      /* de très loin, un détail de trois points ne se voit plus : on ne l'envoie pas */
      pmin = detailSelonDistance.off ? 0 : 0.62 + 1.7 * Sphere.adoucir(17, 25, D);
    for (let q = 0; q < 5; q++) {
      const p = PL[q];
      _pF[q * 4] = p.normal.x;
      _pF[q * 4 + 1] = p.normal.y;
      _pF[q * 4 + 2] = p.normal.z;
      _pF[q * 4 + 3] = p.constant;
    }
    const garder = this.triEncoreBon(),
      loin = hz ? Math.cos(Math.min(Math.PI, aD + 0.72)) : -2;
    for (let k = 0; k < this.G.length; k++) {
      const g = this.G[k];
      if (g.non) continue;
      const M = g.M;
      let n = 0,
        ok = 1;
      for (let i = 0; i < M.length; i++) {
        const c = M[i].count;
        if (!c) continue;
        if (n && c !== n) ok = 0;
        n = c;
      }
      if (!n) continue;
      if (!ok || g.t * n < 24) {
        this.renvoyer(g, n);
        continue;
      }
      for (let i = 0; i < M.length; i++)
        if (M[i].geometry !== g.gs[i]) {
          this.attribut(g);
          break;
        }
      if (garder && this.reprendre(g, n)) continue;
      g.nt = -1;
      const E = g.k.array,
        V = g.V && g.V.length >= n ? g.V : (g.V = new Uint16Array(g.k.count));
      let v = 0;
      g.pm = 0;
      for (let i = 0, o = 0; i < n; i++, o += 16) {
        const s = Math.max(
          E[o] * E[o] + E[o + 1] * E[o + 1] + E[o + 2] * E[o + 2],
          E[o + 4] * E[o + 4] + E[o + 5] * E[o + 5] + E[o + 6] * E[o + 6],
          E[o + 8] * E[o + 8] + E[o + 9] * E[o + 9] + E[o + 10] * E[o + 10]
        );
        if (s < 1e-10) continue;
        const r = g.r * Math.sqrt(s) + 0.06,
          x = E[o + 12],
          y = E[o + 13],
          z = E[o + 14];
        if (r < 0.5) {
          const u = x * dx + y * dy + z * dz;
          if (u < 0 && loin > 0) {
            const w = x * x + y * y + z * z;
            if (w < 121 && w > 4) continue;
          }
        }
        if (
          _pF[0] * x + _pF[1] * y + _pF[2] * z + _pF[3] < -r ||
          _pF[4] * x + _pF[5] * y + _pF[6] * z + _pF[7] < -r ||
          _pF[8] * x + _pF[9] * y + _pF[10] * z + _pF[11] < -r ||
          _pF[12] * x + _pF[13] * y + _pF[14] * z + _pF[15] < -r ||
          _pF[16] * x + _pF[17] * y + _pF[18] * z + _pF[19] < -r
        )
          continue;
        const ech = pk / (Math.sqrt((x - cX) * (x - cX) + (y - cY) * (y - cY) + (z - cZ) * (z - cZ)) + 0.01),
          px = ech * r;
        if (px < pmin || (ech < ECHELLE_DE_LOIN && px - ech * 0.06 < pmin)) continue;
        if (hz) {
          const L = Math.sqrt(x * x + y * y + z * z),
            h = L + r;
          if (h > ro && L > 1) {
            const lim = aD + Math.acos(ro / h) + r / L;
            if (lim < Math.PI && (x * dx + y * dy + z * dz) / L < Math.cos(lim)) continue;
          }
        }
        if (px > g.pm) {
          g.pm = px;
          g.ech = ech;
        }
        V[v++] = i;
      }
      if (v) detailSelonDistance.mettre(g);
      else for (const m of M) m._cache = this.tour;
      this.n += n;
      this.k += v;
      if (v === n) {
        this.renvoyer(g, n);
        g.nt = n;
        g.vt = v;
        continue;
      }
      let vu = 0;
      for (const a of g.A) if (a.count < n) vu = 1;
      if (vu) {
        this.renvoyer(g, n);
        continue;
      }
      /* personne à montrer : rien à ranger, rien à remettre */
      g.n = v ? n : 0;
      g.nt = n;
      g.vt = v;
      this.noterLesComptes(g);
      this.act[this.nAct++] = g;
      if (!g.S) g.S = new Map();
      for (const a of g.A) {
        a._ver = a.version;
        a._haut = 0;
        if (!v) continue;
        const w = a.itemSize,
          F = a.array;
        let S = g.S.get(a);
        if (!S || S.length < n * w) g.S.set(a, (S = new Float32Array(Math.min(a.count, n + 16) * w)));
        S.set(F.length === n * w ? F : F.subarray(0, n * w));
        for (let j = 0; j < v; j++) {
          const i = V[j];
          if (i !== j) for (let q = 0; q < w; q++) F[j * w + q] = F[i * w + q];
        }
        a.needsUpdate = true;
        a.updateRange.offset = 0;
        a.updateRange.count = v * w;
        a._ver = a.version;
      }
      for (const m of M) if (m.count) m.count = v;
    }
  }

  ensuite() {
    detailSelonDistance.rendre();
    for (let q = 0; q < this.nAct; q++) {
      const g = this.act[q];
      if (g.n) for (const a of g.A) a.array.set(g.S.get(a).subarray(0, g.n * a.itemSize));
      for (let i = 0; i < g.M.length; i++) g.M[i].count = g.C[i];
    }
    for (let q = 0; q < this.nSw; q++) this.sw[q].m.geometry = this.sw[q].geo;
  }

  hauteur(S) {
    const A = S.geo.attributes.position.array;
    S.v = S.geo.attributes.position.version;
    for (const b of S.B) {
      let lo = 1e9,
        hi = 0;
      for (let i = 0; i < b.I.length; i++) {
        const o = b.I[i] * 3,
          l = A[o] * A[o] + A[o + 1] * A[o + 1] + A[o + 2] * A[o + 2];
        if (l < lo) lo = l;
        if (l > hi) hi = l;
      }
      b.lo = Math.sqrt(lo);
      b.hi = Math.sqrt(hi) + 0.12;
      const m = (b.lo + b.hi) / 2;
      b.p = b.d.clone().multiplyScalar(m);
      b.r = m * b.a + (b.hi - b.lo) / 2 + 0.15;
    }
    if (S.geo === pgeo) this.ro = Math.min(R * 0.965, Math.min(...S.B.map(b => b.lo)) - 0.02);
    S.on.fill(0);
  }

  sols() {
    if (!this.S.length) {
      this.S = [vueSol(pgeo), vueSol(waterGeo)];
      for (const S of this.S)
        scene.traverse(m => {
          if (m.isMesh && m.geometry === S.geo) S.M.push(m);
        });
    }
    const D = camera.position.length(),
      hz = D > this.ro + 0.1,
      aD = hz ? Math.acos(this.ro / D) : 0,
      vu = (b, k) => {
        _vuS.center.copy(b.p);
        _vuS.radius = b.r + k;
        if (!this.fr.intersectsSphere(_vuS)) return false;
        if (!hz) return true;
        const l = aD + Math.acos(Math.min(1, this.ro / b.hi)) + b.a + k * 0.1;
        return l >= Math.PI || b.d.dot(camera.position) / D > Math.cos(l);
      };
    for (const S of this.S) {
      if (S.v !== S.geo.attributes.position.version) this.hauteur(S);
      let re = 0;
      for (let i = 0; i < S.B.length && !re; i++) if (!S.on[i] && vu(S.B[i], 0)) re = 1;
      if (re || S.t++ > 240) {
        S.t = 0;
        let n = 0;
        S.on.fill(0);
        for (let i = 0; i < S.B.length; i++)
          if (vu(S.B[i], 0.7)) {
            S.on[i] = 1;
            S.X.array.set(S.B[i].I, n);
            n += S.B[i].I.length;
          }
        S.X.needsUpdate = true;
        S.X.updateRange.count = n;
        S.g.setDrawRange(0, n);
      }
      S.g.boundingSphere = S.geo.boundingSphere || S.bs || (S.bs = new THREE.Sphere(new V3(), R * 1.6));
      for (const k in S.geo.attributes) if (S.g.attributes[k] !== S.geo.attributes[k]) S.g.setAttribute(k, S.geo.attributes[k]);
      for (const m of S.M)
        if (m.geometry === S.geo) {
          const e = this.sw[this.nSw] || (this.sw[this.nSw] = {});
          e.m = m;
          e.geo = S.geo;
          this.nSw++;
          m.geometry = S.g;
        }
    }
  }
}
const vuesAllegees = new VuesAllegees();
const _vuS = new THREE.Sphere(),
  _vuI = new THREE.Matrix4();

const _pF = new Float64Array(20);
/* en points d'écran par unité du monde : au-dessous, on regarde la planète entière et le trait noir fait moins d'un demi-point */
const ECHELLE_DE_LOIN = 58;

/* le sol et l'eau, par morceaux : la face cachée de la planète ne se dessine pas */
function vueSol(geo) {
  const P = geo.attributes.position,
    I = geo.index ? geo.index.array : null,
    N = (I ? I.length : P.count) / 3,
    NB = 300,
    B = [],
    q = new V3(),
    T = new Uint16Array(N),
    at = (t, j) => (I ? I[t * 3 + j] : t * 3 + j);
  for (let i = 0; i < NB; i++) {
    const y = 1 - (2 * (i + 0.5)) / NB,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996323;
    B.push({ d: new V3(Math.cos(a) * r, y, Math.sin(a) * r), n: 0, a: 0 });
  }
  for (let t = 0; t < N; t++) {
    const a = at(t, 0) * 3,
      b = at(t, 1) * 3,
      c = at(t, 2) * 3,
      A = P.array;
    q.set(A[a] + A[b] + A[c], A[a + 1] + A[b + 1] + A[c + 1], A[a + 2] + A[b + 2] + A[c + 2]).normalize();
    let k = 0,
      m = -2;
    for (let i = Math.max(0, (((1 - q.y - 0.24) * NB) / 2) | 0), z = Math.min(NB, ((1 - q.y + 0.24) * NB) / 2 + 1); i < z; i++) {
      const u = B[i].d,
        d = u.x * q.x + u.y * q.y + u.z * q.z;
      if (d > m) {
        m = d;
        k = i;
      }
    }
    T[t] = k;
    B[k].n++;
    if (m < B[k].c || B[k].c === undefined) B[k].c = m;
  }
  for (const b of B) {
    b.I = new Uint32Array(b.n * 3);
    b.a = Math.acos(clamp(b.c === undefined ? 1 : b.c, -1, 1)) + 0.03;
    b.n = 0;
  }
  for (let t = 0; t < N; t++) {
    const b = B[T[t]];
    for (let j = 0; j < 3; j++) b.I[b.n++] = at(t, j);
  }
  const g = new THREE.BufferGeometry();
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  const X = new THREE.BufferAttribute(new Uint32Array(N * 3), 1);
  X.setUsage(THREE.DynamicDrawUsage);
  g.setIndex(X);
  return { geo, g, B, X, v: -1, on: new Uint8Array(NB), M: [], t: 0 };
}
