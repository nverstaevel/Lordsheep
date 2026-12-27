/** Ce que l'on a vu : en silence, sans message à l'écran. */
class Carnet {
  static remarquer(k, p) {
    if (modeEnfants.tait(k)) return;
    regardPose.noter(k, p);
    if (p && p.dot(contemplation.vc) < Math.cos(0.42)) return;
    Carnet.inscrire('s_' + k);
    if (p && !dsNon(k, p) && !carnetDessine.D['s_' + k] && carnetDessine.Q.length < 12 && !carnetDessine.Q.some(q => q.k === 's_' + k))
      carnetDessine.Q.push({ k: 's_' + k, p, t: 2.6 });
    muSourire();
  }

  static inscrire(k) {
    if (!PAGES_DU_CARNET[k] || contemplation.book[k]) return;
    contemplation.book[k] = Date.now();
    store.set('carnet', contemplation.book);
    memoireDePlanete.page(PAGES_DU_CARNET[k][2]);
    calmeDesMots.page(PAGES_DU_CARNET[k][2]);
  }
}
