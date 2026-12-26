/* ================= v243 : les pattes dans la pente =================
   Quand le sol penche en travers, le corps penche aussi, un peu : les pattes d'amont ne s'enfoncent plus, celles d'aval ne flottent plus. Couché, on épouse la pente. */
class PattesDansLaPente {
  on = 1;
  k = 0.8;

  avancer(e, r, rdt) {
    if (!this.on || !e.head || (positionDeVue.d > 22 && !vieNocturne.on) || e.vp.dot(contemplation.vc) < 0.9) {
      r.gt = 0;
      return;
    }
    if ((r.gn = (r.gn || 0) - 1) < 0) {
      r.gn = 2;
      r.gw = 0;
      if (Planete.rayonDuSol(e.vp) > R + NIVEAU_DES_TERRES * R) {
        _gtB.crossVectors(e.vp, e.head).normalize();
        const w = 0.0085,
          a = Planete.rayonDuSol(_gtA.copy(e.vp).addScaledVector(_gtB, w).normalize()),
          b = Planete.rayonDuSol(_gtA.copy(e.vp).addScaledVector(_gtB, -w).normalize());
        r.gw = clamp(Math.atan((a - b) / (2 * w * R)) * this.k, -0.42, 0.42);
      }
    }
    r.gt = (r.gt || 0) + ((r.gw || 0) - (r.gt || 0)) * Math.min(1, rdt * 5);
    _roul += r.gt;
  }
}
const pattesDansLaPente = new PattesDansLaPente();
const _gtA = new V3(),
  _gtB = new V3();
