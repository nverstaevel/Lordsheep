/* ================= v494 : le répit du téléphone =================
   Un téléphone qui chauffe ralentit, et des images irrégulières se voient plus que des images moins nombreuses.
   En « Image : auto », quand il ne tient plus quarante images par seconde, la planète se pose à trente, régulières : il refroidit.
   Au bout de quelques minutes on réessaie ; s'il fatigue encore, on attend deux fois plus longtemps avant l'essai suivant. */
class RepitDuTelephone {
  static TROP_LENT = 25; /* millisecondes entre deux images */
  static PATIENCE = 20; /* secondes de peine avant de se poser */
  static PAUSE = 180; /* secondes de répit, la première fois */
  static PAUSE_MAX = 1440;
  static TIENT = 300; /* secondes sans peine pour oublier les répits passés */

  pose = false;
  peine = 0;
  bien = 0;
  pause = RepitDuTelephone.PAUSE;
  jusque = 0;

  permis() {
    return SUR_TELEPHONE && confortDeVue.q === 'auto' && !fluidite.on;
  }

  /* combien de millisecondes attendre entre deux images */
  attente(now) {
    if (this.pose && now > this.jusque) this.reprendre();
    return this.pose && this.permis() ? 31 : 0;
  }

  /* une fois par seconde, avec le temps moyen d'une image */
  noter(moyenne, now) {
    if (this.pose || !this.permis()) return;
    if (moyenne > RepitDuTelephone.TROP_LENT) {
      this.bien = 0;
      if (++this.peine >= RepitDuTelephone.PATIENCE) this.poser(now);
    } else {
      this.peine = Math.max(0, this.peine - 1);
      if (++this.bien >= RepitDuTelephone.TIENT) this.pause = RepitDuTelephone.PAUSE;
    }
  }

  poser(now) {
    this.pose = true;
    this.jusque = now + this.pause * 1000;
    this.pause = Math.min(RepitDuTelephone.PAUSE_MAX, this.pause * 2);
  }

  reprendre() {
    this.pose = false;
    this.peine = this.bien = 0;
  }
}
const repitDuTelephone = new RepitDuTelephone();
