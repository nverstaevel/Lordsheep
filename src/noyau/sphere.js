/** Se repérer et bouger sur une sphère. Les lieux sont des vecteurs unitaires, les distances des angles. */
class Sphere {
  static distance(a, b) {
    return Math.acos(clamp(a.dot(b), -1, 1));
  }

  static decaler(p, a, b, out) {
    Sphere.repere(p);
    return out
      .copy(p)
      .multiplyScalar(Math.cos(a))
      .addScaledVector(_b1, Math.sin(a) * Math.cos(b))
      .addScaledVector(_b2, Math.sin(a) * Math.sin(b))
      .normalize();
  }

  /* le point à la distance a de c, dans la direction d (tangente) */
  static decalerVers(c, d, a) {
    _k3.copy(d).addScaledVector(c, -d.dot(c));
    if (_k3.lengthSq() < 1e-10) _k3.copy(Sphere.capAuHasard(c));
    return new V3().copy(c).multiplyScalar(Math.cos(a)).addScaledVector(_k3.normalize(), Math.sin(a)).normalize();
  }

  static lieuAuHasard() {
    return new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
  }

  static capAuHasard(p) {
    Sphere.repere(p);
    const b = Math.random() * TAU;
    return new V3().copy(_b1).multiplyScalar(Math.cos(b)).addScaledVector(_b2, Math.sin(b));
  }

  static capTire(p, rn) {
    return new V3(rn() - 0.5, rn() - 0.5, rn() - 0.5).addScaledVector(p, 0).cross(p).normalize();
  }

  /* tout droit d'ici à là, sans rien qui arrête ? */
  static cheminLibre(p, q, ok) {
    const v = new V3();
    for (let i = 1; i < 7; i++)
      if (
        !ok(
          v
            .copy(p)
            .lerp(q, i / 7)
            .normalize()
        )
      )
        return false;
    return true;
  }

  static autourDe(p, maxA, pred, tries = 20) {
    for (let i = 0; i < tries; i++) {
      const q = Sphere.decaler(p, Math.sqrt(Math.random()) * maxA, Math.random() * TAU, new V3());
      if (pred(q)) return q;
    }
    return null;
  }

  static repere(p) {
    if (Math.abs(p.y) < 0.9) _b1.set(0, 1, 0);
    else _b1.set(1, 0, 0);
    _b1.cross(p).normalize();
    _b2.crossVectors(p, _b1);
  }

  static plusProche(list, p, maxA, ok) {
    let best = null,
      bd = Math.cos(maxA);
    for (const x of list)
      if (ok(x)) {
        const d = p.dot(x.p);
        if (d > bd) {
          bd = d;
          best = x;
        }
      }
    return best;
  }

  static plusProcheParmi(L, p, a) {
    let best = null,
      bd = Math.cos(a);
    for (const x of L) {
      if (!x || x.dead || x.alive === false) continue;
      const d = x.p.dot(p);
      if (d > bd) {
        bd = d;
        best = x;
      }
    }
    return best;
  }

  /* un point libre : au moins minA de tous les points déjà pris (sinon le plus dégagé trouvé) */
  static placeLibre(c, r, ok, taken, minA, tries = 60) {
    let best = null,
      bd = -1;
    for (let i = 0; i < tries; i++) {
      const q = Sphere.autourDe(c, r, ok, 1);
      if (!q) continue;
      let m = 9;
      for (const t of taken) {
        const a = Math.acos(clamp(q.dot(t), -1, 1));
        if (a < m) m = a;
      }
      if (m >= minA) return q;
      if (m > bd) {
        bd = m;
        best = q;
      }
    }
    return best;
  }

  static chercherLieu(ok, tries = 6000, near, r) {
    for (let i = 0; i < tries; i++) {
      const q = near ? Sphere.autourDe(near, r, ok, 1) : Sphere.lieuAuHasard();
      if (q && ok(q)) return q;
    }
    return null;
  }

  static adoucir(a, b, x) {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }
}
