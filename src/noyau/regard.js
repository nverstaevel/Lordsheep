/** Ce que voit la personne qui contemple : où elle regarde, et de quelle distance. */
class Regard {
  static get centre() { return CZ.vc; }
  static get distance() { return camS.d; }
  /** Le lieu est-il sous les yeux ? `marge` est le cosinus de l'écart accepté. */
  static voit(lieu, marge = .95) { return lieu.dot(CZ.vc) > marge; }
  static estPres(lieu) { return Regard.distance <= 20 && Regard.voit(lieu); }

  static estAutour(p, a) { return p.dot(CZ.vc) > Math.cos(a); }

  static estCache(p) { return hidC > -1 && p.dot(_hcm) < hidC; }

  static viser(p) { camS.tp = (camS.tp || new V3()).copy(p).normalize(); camS.tph = Math.acos(clamp(camS.tp.y, -1, 1)); camS.tth = Math.atan2(camS.tp.z, camS.tp.x); }

  static suivre(e) { if (e && UT.on) UT.sortir(); CF7.fol = e; CF7.lost = 0; $('czFol').hidden = !e; if (e && RS.on) RS.D = Math.min(RS.D, rsPres(e.k)); if (e) { $('czFolT').textContent = e.t; if (camS.d > 15) CF7.zd = 14; muBete(e.k); } }

  static relireLesAngles() { camS.th = camS._th = Math.atan2(CF.z, CF.x); camS.ph = camS._ph = Math.acos(clamp(CF.y, -1, 1)); }

  static appliquerLesAngles() { const { th, ph } = camS; CF.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); CN.set(-Math.cos(ph) * Math.cos(th), Math.sin(ph), -Math.cos(ph) * Math.sin(th)).normalize(); camS._th = th; camS._ph = ph; }
}
