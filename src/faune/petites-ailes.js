/* ================= v403 : de petites ailes =================
   Ce que partagent un papillon, une cétoine, une libellule : aller d'un point à un autre dans l'air, chacun avec sa façon d'hésiter. */
class PetitesAiles {
  /* o : {p, y, h, q, yq}. Avance vers (q, yq) ; vrai quand on y est.
     v : la vitesse ; flou : de combien on s'écarte du droit chemin ; hop : de combien on tressaute en hauteur */
  static voler(o, dt, now, v, flou, hop) {
    const d = Sphere.distance(o.p, o.q),
      dy = o.yq - o.y;
    if (d < 0.0035 && Math.abs(dy) < 0.006) {
      o.p.copy(o.q);
      o.y = o.yq;
      return true;
    }
    _pa1.copy(o.q).addScaledVector(o.p, -o.p.dot(o.q));
    if (_pa1.lengthSq() < 1e-12) _pa1.copy(o.h);
    _pa1.normalize();
    _pa2.crossVectors(o.p, _pa1);
    const n = flou * Math.min(1, d * 14),
      a = n * (Math.sin(now * 2.1 + o.ph) + 0.6 * Math.sin(now * 5.3 + o.ph * 3));
    _pa1.addScaledVector(_pa2, a).normalize();
    o.h
      .lerp(_pa1, Math.min(1, dt * 7))
      .addScaledVector(o.p, -o.h.dot(o.p))
      .normalize();
    const pas = Math.min(d, v * dt);
    o.p.addScaledVector(d < 0.012 ? _pa1 : o.h, pas).normalize();
    /* on reste au-dessus du sol tant qu'on est loin */
    const but = d > 0.03 ? Math.max(o.yq, Planete.rayonDuSol(o.p) + 0.1) : o.yq;
    o.y += clamp(but - o.y, -0.25 * dt, 0.25 * dt) + hop * Math.min(1, d * 18) * Math.sin(now * 9 + o.ph) * dt;
    return false;
  }

  static naitre(p, i, g = Math.random) {
    const y = Planete.rayonDuSol(p) + 0.1;
    return {
      i,
      p: p.clone(),
      y,
      h: Sphere.capTire(p, g),
      q: p.clone(),
      yq: y,
      ph: g() * 9,
      st: 'vole',
      t: 0,
      k: 1
    };
  }

  /* une fleur ouverte par ici, et le haut de son cœur */
  static fleur(c, r) {
    const f = reveries.plusProche(c, r);
    return f ? { p: f.p, y: Planete.rayonDuSol(f.p) + 0.1 * f.sc * Math.min(1, f.b * 1.2), f } : null;
  }
}
const _pa1 = new V3(),
  _pa2 = new V3();
