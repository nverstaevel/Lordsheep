/* ================= v161 : les longues contemplations =================
   Personne ne touche ? Trente images par seconde suffisent, et le téléphone reste froid. Un doigt posé, et tout redevient vif à l'image suivante. */
class ReposDeLEcran {
  on = 1;
  t = 0;
  k = 0;
  bas = 0;
  w = null;
  veut = 0;

  /* combien de millisecondes attendre entre deux images */
  avancer(now) {
    if (!enContemplation() || fluidite.on || chargement.on) return (this.k = 0);
    if (douceurDuDoigt.fin) return (this.k = 900);
    if (!$('czPanel').hidden || !$('czBook').hidden) return (this.k = 62);
    if (document.body.classList.contains('photo') || albumDePhotos.on) return (this.k = 0);
    const n = performance.now() - this.t;
    return (this.k = this.on && confortDeVue.q === 'auto' && n > (this.bas ? 6000 : SUR_TELEPHONE ? 45000 : 150000) ? 31 : 0);
  }

  noter() {
    $('czpArV').textContent = this.on ? '30 i/s' : '60 i/s';
  }
}
const reposDeLEcran = new ReposDeLEcran();
const repVif = () => {
  reposDeLEcran.t = performance.now();
  if (reposDeLEcran.k && reposDeLEcran.k < 200) {
    reposDeLEcran.k = 0;
    performances.acc = performances.n = 0;
  }
};
for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'])
  addEventListener(e, repVif, { capture: true, passive: true });

/* l'écran ne s'éteint pas pendant une balade, une visite ou un endormissement */
async function repVerrou() {
  const v =
    !document.hidden &&
    enContemplation() &&
    !enPause &&
    !douceurDuDoigt.fin &&
    (contemplation.balade || guideDiscret.on || douceurDuDoigt.m > 0) &&
    !reposDeLEcran.bas;
  if (!navigator.wakeLock || v === !!reposDeLEcran.w || reposDeLEcran.veut) return;
  if (!v) {
    const w = reposDeLEcran.w;
    reposDeLEcran.w = null;
    w.release().catch(() => {});
    return;
  }
  reposDeLEcran.veut = 1;
  try {
    const w = await navigator.wakeLock.request('screen');
    reposDeLEcran.w = w;
    w.addEventListener('release', () => {
      if (reposDeLEcran.w === w) reposDeLEcran.w = null;
    });
  } catch (e) {
    reposDeLEcran.non = (reposDeLEcran.non || 0) + 1;
  }
  reposDeLEcran.veut = 0;
}
setInterval(() => {
  if ((reposDeLEcran.non || 0) < 4) repVerrou();
}, 5000);
if (navigator.getBattery)
  navigator
    .getBattery()
    .then(b => {
      const f = () => {
        const x = !b.charging && b.level <= 0.2 ? 1 : 0;
        if (x && !reposDeLEcran.bas && enContemplation() && !chargement.on)
          contemplation.noteQ.push('Batterie basse : la planète respire plus lentement');
        reposDeLEcran.bas = x;
      };
      f();
      b.addEventListener('levelchange', f);
      b.addEventListener('chargingchange', f);
    })
    .catch(() => {});
$('czpAr').addEventListener('click', () => {
  reposDeLEcran.on = reposDeLEcran.on ? 0 : 1;
  store.set('czRep', reposDeLEcran.on);
  reposDeLEcran.noter();
});
