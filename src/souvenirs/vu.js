/** Ce que l'on a vu : en silence, sans message à l'écran. */
class Carnet {
  static remarquer(k, p) { RGD.noter(k, p); if (p && p.dot(CZ.vc) < Math.cos(.42)) return; Carnet.inscrire('s_' + k); if (p && !dsNon(k, p) && !DSN.D['s_' + k] && DSN.Q.length < 12 && !DSN.Q.some(q => q.k === 's_' + k)) DSN.Q.push({ k: 's_' + k, p, t: 2.6 }); muSourire(); }

  static inscrire(k) {
  if (!isCozy() || !BOOKK[k] || CZ.book[k]) return; CZ.book[k] = Date.now(); store.set('carnet', CZ.book); ME.page(BOOKK[k][2]);
  CLM.page(BOOKK[k][2]);
}
}
