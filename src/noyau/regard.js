/** Ce que voit la personne qui contemple : où elle regarde, et de quelle distance. */
class Regard {
  static get centre() {
    return contemplation.vc;
  }
  static get distance() {
    return positionDeVue.d;
  }
  /** Le lieu est-il sous les yeux ? `marge` est le cosinus de l'écart accepté. */
  static voit(lieu, marge = 0.95) {
    return lieu.dot(contemplation.vc) > marge;
  }
  static estPres(lieu) {
    return Regard.distance <= 20 && Regard.voit(lieu);
  }

  static estAutour(p, a) {
    return p.dot(contemplation.vc) > Math.cos(a);
  }

  static estCache(p) {
    return hidC > -1 && p.dot(_hcm) < hidC;
  }

  static viser(p) {
    positionDeVue.tp = (positionDeVue.tp || new V3()).copy(p).normalize();
    positionDeVue.tph = Math.acos(clamp(positionDeVue.tp.y, -1, 1));
    positionDeVue.tth = Math.atan2(positionDeVue.tp.z, positionDeVue.tp.x);
  }

  static suivre(e) {
    if (e && sousLaTerre.on) sousLaTerre.sortir();
    confortDeVue.fol = e;
    confortDeVue.lost = 0;
    $('czFol').hidden = !e;
    if (e && vieNocturne.on) vieNocturne.D = Math.min(vieNocturne.D, rsPres(e.k));
    if (e) {
      $('czFolT').textContent = e.t;
      if (positionDeVue.d > 15) confortDeVue.zd = 14;
      muBete(e.k);
    }
  }

  static relireLesAngles() {
    positionDeVue.th = positionDeVue._th = Math.atan2(faceAuCiel.z, faceAuCiel.x);
    positionDeVue.ph = positionDeVue._ph = Math.acos(clamp(faceAuCiel.y, -1, 1));
  }

  static appliquerLesAngles() {
    const { th, ph } = positionDeVue;
    faceAuCiel.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
    nordDeLaVue.set(-Math.cos(ph) * Math.cos(th), Math.sin(ph), -Math.cos(ph) * Math.sin(th)).normalize();
    positionDeVue._th = th;
    positionDeVue._ph = ph;
  }
}
