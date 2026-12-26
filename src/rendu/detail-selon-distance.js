/* ================= v139 : la légèreté, suite =================
   Vue de loin, une bête de deux mille faces tient sur dix points. On lui garde les mêmes sommets, mais on ne dessine que les faces qui comptent : seule la liste change, ni la pose ni la couleur. */
class DetailSelonDistance {
  W = [new WeakMap(), new WeakMap(), new WeakMap()];
  sw = [];
  hd = [];
  b = 0;
  n = 0;
  off = 0;
  px = 0;

  /* deux tailles : lointaine (dix points), moyenne (trente points) */
  index(q, u) {
    const W = this.W[u];
    if (W.has(q)) return W.get(q);
    if (this.b > 0) return null;
    this.b = 1;
    const p = q.attributes.position,
      n = p.count,
      ix = q.index,
      nt = (ix ? ix.count : n) / 3;
    let r = null;
    if (nt >= 120 && !p.isInterleavedBufferAttribute) {
      if (!q.boundingSphere) q.computeBoundingSphere();
      const c = q.boundingSphere.radius / [6, 10.5, 15][u],
        K = new Map(),
        rep = new Uint32Array(n),
        O = [];
      for (const k in q.attributes) {
        const a = q.attributes[k];
        if (k !== 'position' && k !== 'uv' && k !== 'normal' && !a.isInstancedBufferAttribute && a.array)
          O.push([a, k === 'color' ? 5 : 8]);
      }
      for (let i = 0; i < n; i++) {
        let s = Math.round(p.getX(i) / c) + ',' + Math.round(p.getY(i) / c) + ',' + Math.round(p.getZ(i) / c);
        for (const [a, f] of O) for (let j = 0; j < a.itemSize; j++) s += ',' + Math.round(a.array[i * a.itemSize + j] * f);
        let v = K.get(s);
        if (v === undefined) K.set(s, (v = i));
        rep[i] = v;
      }
      const L = [],
        S = new Set();
      for (let t = 0; t < nt; t++) {
        const a = rep[ix ? ix.getX(t * 3) : t * 3],
          b = rep[ix ? ix.getX(t * 3 + 1) : t * 3 + 1],
          d = rep[ix ? ix.getX(t * 3 + 2) : t * 3 + 2];
        if (a === b || b === d || a === d) continue;
        const k = Math.min(a, b, d) + '_' + (a + b + d) + '_' + Math.max(a, b, d);
        if (S.has(k)) continue;
        S.add(k);
        L.push(a, b, d);
      }
      if (L.length / 3 < nt * 0.78 && L.length > 12) r = new THREE.BufferAttribute(n > 65535 ? new Uint32Array(L) : new Uint16Array(L), 1);
    }
    W.set(q, r);
    return r;
  }

  /* la même liste allégée pour tout le groupe, le temps d'un dessin ; et plus de contour quand il serait plus épais que la bête */
  mettre(g) {
    const px = g.pm;
    if (this.off || g.dbl) return;
    const lo =
      px <= (g.lo === 2 ? 16 : 14)
        ? 2
        : px <= (g.lo ? 34 : 30)
          ? 1
          : px <= (g.lo ? 100 : 92) && positionDeVue.d > 21 && g.t * g.k.count > 2e4
            ? 0.5
            : 0;
    g.lo = lo;
    if (!lo) return;
    const minuscule = g.ech < ECHELLE_DE_LOIN && px - g.ech * 0.06 < 11;
    if (px < 6.5 || minuscule)
      for (const m of g.M)
        if (m.count && m.visible && m.material.side === THREE.BackSide && (px < 6.5 || m.material.userData.th * g.ech < 0.75)) {
          this.hd.push(m);
          m.visible = false;
        }
    if (g.t < 200) return;
    for (const m of g.M) {
      if (!m.count || !m.visible) continue;
      const q = m.geometry;
      if (q.drawRange.start || q.drawRange.count !== Infinity || q._lod) continue;
      const r = this.index(q, lo === 0.5 ? 2 : 2 - lo);
      if (!r) continue;
      this.sw.push([q, q.index]);
      q.index = r;
      q._lod = 1;
      this.n++;
    }
  }

  rendre() {
    for (const [q, ix] of this.sw) {
      q.index = ix;
      q._lod = 0;
    }
    this.sw.length = 0;
    for (const m of this.hd) m.visible = true;
    this.hd.length = 0;
  }
}
const detailSelonDistance = new DetailSelonDistance();
