/* ================= v140 : l'arrivée =================
   La planète entière d'abord, seule dans l'espace, avec son nom. On descend vers elle en tournant un peu, puis les boutons se posent. Un geste, et l'on est arrivé. */
class Arrivee {
  on = 0;
  t = 0;
  d0 = 34;
  D = 9;

  partir() {
    const e = $('ouN');
    if (pourTous.mouvementsDoux() || anneeEntiere.on || relief.play) return;
    const a = innerWidth / innerHeight,
      w = Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, a) * 0.8;
    this.on = 1;
    this.t = 0;
    this.d0 = clamp((R * 1.18) / Math.sin(Math.atan(w)), 36, 78);
    this.d1 = positionDeVue.d;
    positionDeVue.d = this.d0;
    contemplation.idle = 0;
    confortDeVue.zd = null;
    Regard.appliquerLesAngles();
    this.q = faceAuCiel.clone();
    camRot(-0.27, 0);
    document.body.classList.add('ouv');
    const nom = memoireDePlanete.m && memoireDePlanete.m.nom;
    e.textContent = nom || 'Lordsheep';
    if (nom) {
      const s = document.createElement('small');
      s.textContent = 'une petite planète';
      e.appendChild(s);
    }
    e.className = 'on';
  }

  finir() {
    if (!this.on) return;
    this.on = 0;
    document.body.classList.remove('ouv');
    $('ouN').className = '';
    contemplation.camT = 5;
  }

  cadrer(rdt) {
    if (!this.on) return;
    if (!commence || anneeEntiere.on || relief.play || confortDeVue.fol || plongee.on || vieNocturne.on) return this.finir();
    if (chargement.on || enPause) return;
    contemplation.idle = 0;
    const t = (this.t += Math.min(0.05, rdt)),
      x = clamp((t - 1.6) / (this.D - 1.6), 0, 1),
      k = x * x * x * (x * (x * 6 - 15) + 10);
    positionDeVue.d = this.d0 + (this.d1 - this.d0) * k;
    camRot((1 - k) * rdt * 0.052, 0);
    if (t > 5.2) $('ouN').className = '';
    if (x >= 1) {
      this.finir();
      contemplation.idle = 99;
    }
  }
}
const arrivee = new Arrivee();

for (const k of ['pointerdown', 'wheel', 'keydown'])
  addEventListener(
    k,
    () => {
      if (arrivee.on && arrivee.t > 0.3) {
        arrivee.on && (contemplation.camT = 4);
        if (positionDeVue.d > arrivee.d1 + 1) confortDeVue.zd = arrivee.d1;
        arrivee.finir();
      }
    },
    { passive: true, capture: true }
  );
