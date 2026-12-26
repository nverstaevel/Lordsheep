/* ================= v247 : les cygnes côte à côte, les manchots au large =================
   Les deux cygnes nagent de front, à une aile l'un de l'autre. Et par beau temps les manchots se dispersent sur la glace, par deux ou trois, ou seuls ; ils ne se serrent que la nuit et dans le blizzard. */
class CygnesCoteACote {
  on = 1;
  ec = 0.064;

  avancer(fam, dt) {
    const m = fam.mom;
    for (const k of fam.kids) {
      _swA.crossVectors(m.p, m.head).normalize();
      _swB.copy(k.p).sub(m.p);
      if (!k.cote) k.cote = _swB.dot(_swA) < 0 ? -1 : 1;
      const but = s => offsetDirVersV(m.p, _swA, s * this.ec, m.head, -0.014, _swB);
      but(k.cote);
      if (!okPond(_swB)) {
        but(-k.cote);
        if (okPond(_swB)) {
          if ((k.ct = (k.ct || 0) + dt) > 4) {
            k.ct = 0;
            k.cote *= -1;
          }
        }
        but(k.cote);
        if (!okPond(_swB)) offsetDirVersV(m.p, m.head, -this.ec * 1.1, _swA, 0, _swB);
      } else k.ct = 0;
      const d = Sphere.distance(k.p, _swB),
        dm = Sphere.distance(k.p, m.p);
      k.v = (k.v || 0) + (clamp(d * 0.55, 0, 0.0105) * (d > 0.01 ? 1 : 0) - (k.v || 0)) * Math.min(1, dt * 1.6);
      k.moving = k.v > 0.0012;
      if (k.moving) {
        _swB.addScaledVector(k.p, -k.p.dot(_swB));
        if (_swB.lengthSq() > 1e-10) _swB.normalize();
        /* il contourne, il ne passe pas dessous */ if (dm < this.ec * 0.92) {
          _cvC
            .copy(k.p)
            .sub(m.p)
            .addScaledVector(k.p, -k.p.dot(m.p) * 0)
            .normalize();
          _swB
            .addScaledVector(_cvC, 1.6 * (1 - dm / (this.ec * 0.92)) + 0.3)
            .addScaledVector(k.p, -k.p.dot(_swB))
            .normalize();
        }
        _cvC
          .copy(k.p)
          .addScaledVector(_swB, k.v * dt)
          .normalize();
        if (Planete.altitude(_cvC) < NIVEAU_DES_TERRES) k.p.copy(_cvC);
        k.head.lerp(_swB, Math.min(1, dt * 1.5));
      } else k.head.lerp(m.head, Math.min(1, dt * 0.8));
      k.head.addScaledVector(k.p, -k.p.dot(k.head)).normalize();
    }
  }
}
const cygnesCoteACote = new CygnesCoteACote();
const _swA = new V3(),
  _swB = new V3();

const _cvC = new V3();
function offsetDirVersV(p, a, x, b, y, out) {
  return out.copy(p).addScaledVector(a, x).addScaledVector(b, y).normalize();
}
