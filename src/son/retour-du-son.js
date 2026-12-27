/* ================= v458 : le retour du son =================
   Quand on quitte le navigateur puis qu'on revient, certains (iPhone, iPad) rendent un son « en marche » dont l'horloge reste arrêtée,
   ou refusent de le reprendre. On regarde donc si l'horloge avance vraiment ; sinon on insiste, puis on refait la sortie au prochain geste. */
class RetourDuSon {
  static PATIENCE = 500;
  static ESSAIS = 4;
  fige = false;
  attente = 0;
  refaits = 0;

  partir() {
    clearTimeout(this.attente);
    if (sortieAudio) RetourDuSon.sansBruit(() => sortieAudio.ctx.suspend());
  }

  revenir() {
    this.essayer(1);
  }

  /* la minuterie du soir a éteint la musique : on ne la rallume pas */
  attendu() {
    return !!sortieAudio && !document.hidden && !douceurDuDoigt.fin;
  }

  essayer(n) {
    clearTimeout(this.attente);
    if (!this.attendu()) return;
    const { ctx } = sortieAudio,
      depart = ctx.currentTime;
    RetourDuSon.sansBruit(() => ctx.resume());
    this.attente = setTimeout(() => {
      if (!this.attendu() || sortieAudio.ctx !== ctx) return;
      this.fige = ctx.state !== 'running' || ctx.currentTime <= depart;
      muPret();
      if (!this.fige || n >= RetourDuSon.ESSAIS) return;
      /* « en marche » mais arrêté : on l'endort avant de le réveiller */
      if (ctx.state === 'running') RetourDuSon.sansBruit(() => ctx.suspend());
      this.essayer(n + 1);
    }, RetourDuSon.PATIENCE);
  }

  /* une sortie toute neuve : son horloge repart de zéro, et tout ce qui attendait une heure de l'ancienne aussi */
  refaire() {
    clearTimeout(this.attente);
    clearInterval(sortieAudio.iv);
    const { ctx } = sortieAudio;
    ctx.onstatechange = null;
    RetourDuSon.sansBruit(() => ctx.close());
    sortieAudio = window.__lsAU = null;
    this.fige = false;
    this.refaits++;
    Object.assign(musique, { cur: null, bus: null, want: null, t0: 0, wt: 0, vt: 0, n: {}, ef: 0, so: 0, bt: 0, tais: 0 });
    balladeIrlandaise.t = 0;
    musiqueDesLieux.z = 0;
    chantsQuiSeRepondent.recommencer();
    audioInit();
    if (sortieAudio) sortieAudio.ctx.onstatechange = muPret;
  }

  static sansBruit(f) {
    try {
      const r = f();
      if (r && r.catch) r.catch(() => {});
    } catch (e) {}
  }
}
const retourDuSon = new RetourDuSon();
addEventListener('pageshow', e => e.persisted && retourDuSon.revenir());
