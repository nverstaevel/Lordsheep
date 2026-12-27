/* ================= v198 : le temps long =================
   Dessous, rien ne presse, mais rien ne reste pareil. Quand on revient sous le même sol une année après, le carnet le dit. */
class VieSurLeTempsLong {
  V = null;

  /* revenir quelque part, des années après */
  revenir(P) {
    if (P.age === undefined) return;
    if (!this.V) {
      const v = store.get('sousvu');
      this.V = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    }
    const k = [P.k, ...['x', 'y', 'z'].map(c => Math.round(P.p[c] * 40))].join(),
      o = this.V[k];
    if (typeof o === 'number' && P.age - o >= 1) {
      loupe.noter(P.k === 'grotte' ? 'utgoutteap' : 'utlent', P.p);
    }
    if (typeof o !== 'number' || P.age > o) {
      delete this.V[k];
      this.V[k] = P.age;
      const K = Object.keys(this.V);
      while (K.length > 60) delete this.V[K.shift()];
      store.set('sousvu', this.V);
    }
  }
}
const vieSurLeTempsLong = new VieSurLeTempsLong();
