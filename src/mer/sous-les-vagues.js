/* ================= v409 : sous les vagues =================
   Ce que partagent les histoires de la mer : trouver un bon endroit, savoir si quelqu'un regarde, ne pas se coller à la vitre. */
class SousLesVagues {
  /* regarde-t-on par ici, d'assez près pour voir sous l'eau ? */
  static vu(p, a) {
    return !relief.play && Regard.estAutour(p, a) && !Dessin.auLoin(plongee.k > 0.2 ? 99 : 17, distanceDeLaMer());
  }

  /* tout près de la vitre, on s'efface au lieu de boucher la vue */
  static recul(p, r, q) {
    return plongee.k > 0.6 ? clamp((_svA.copy(p).multiplyScalar(r).distanceTo(camera.position) - q) / 0.2, 0.001, 1) : 1;
  }

  /* le meilleur endroit de la mer pour note(q) ; toujours le même pour une même planète */
  static meilleur(n, graine, note) {
    const g = hasardSeme(graine);
    let b = null,
      bs = 0;
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * (i + g())) / n,
        a = i * 2.39996,
        c = Math.sqrt(1 - z * z),
        q = _svB.set(c * Math.cos(a), z, c * Math.sin(a)),
        h = Planete.altitude(q);
      if (h > -0.03 || Planete.estPolaire(q)) continue;
      const s = note(q, h);
      if (s > bs) {
        bs = s;
        b = q.clone();
      }
    }
    return b;
  }

  /* faire de la place sur le fond : les plantes et les pierres qui gêneraient */
  static degager(p, r) {
    ocean.fl = ocean.fl.filter(f => Sphere.distance(f.p, p) > r);
    ocean.key = '';
  }

  /* un point de la mer entre a et b, sans jamais couper par la terre */
  static route(a, b, n = 40) {
    const L = [a.clone()],
      p = a.clone();
    for (let i = 0; i < n * 3 && Sphere.distance(p, b) > 0.03; i++) {
      let m = null,
        ms = 9;
      for (let j = 0; j < 14; j++) {
        const q = Sphere.decaler(p, 0.022, j * 0.449, _svB);
        if (Planete.altitude(q) > -0.018 || Planete.estPolaire(q)) continue;
        const s = Sphere.distance(q, b) + (L.length > 2 && L.slice(-9, -1).some(x => Sphere.distance(x, q) < 0.016) ? 0.2 : 0);
        if (s < ms) {
          ms = s;
          m = q.clone();
        }
      }
      if (!m) break;
      p.copy(m);
      L.push(m);
    }
    return L;
  }

  static surRoute(L, u, out) {
    const f = clamp(u, 0, 0.9999) * (L.length - 1),
      i = Math.floor(f);
    return out
      .copy(L[i])
      .lerp(L[Math.min(L.length - 1, i + 1)], f - i)
      .normalize();
  }
}
const _svA = new V3(),
  _svB = new V3();
