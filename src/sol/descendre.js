/* ================= v175 : remonter à la planète =================
   Allongé dans l'herbe ou sous la mer, un seul bouton ramène là-haut. */
class RemonterALaPlanete extends Systeme {
  but = null;
  t = 0;
  tt = 0;

  constructor() {
    super('ECH');
  }

  recommencer() {
    this.but = null;
  }

  dessiner(rdt) {
    if (this.but) {
      if ((this.tt -= rdt) <= 0) this.but = null;
      else this.avancer();
    }
    if ((this.t -= rdt) <= 0) {
      this.t = 0.4;
      this.accorder();
    }
  }

  aller() {
    this.but = 'p';
    this.tt = 9;
    contemplation.idle = 0;
    if (confortDeVue.fol) Regard.suivre(null);
    this.avancer();
  }

  avancer() {
    if (!vieNocturne.on && !plongee.on) {
      this.but = null;
      confortDeVue.zd = 24;
      return;
    }
    /* on attend d'être arrivé en bas avant de remonter */
    if ((vieNocturne.k > 0 && vieNocturne.k <= 0.97) || (plongee.k > 0 && plongee.k <= 0.97)) return;
    contemplation.idle = 0;
    if (plongee.on) plongee.sortir();
    else vieNocturne.sortir();
  }

  accorder() {
    const on = commence && !chargement.on && !relief.play && echEt() !== 'p',
      el = $('ech');
    if (el._on === on) return;
    el._on = on;
    el.classList.toggle('on', on);
    el.inert = !on;
  }
}
const remonterALaPlanete = new RemonterALaPlanete();

document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#ech{position:fixed;left:max(10px,env(safe-area-inset-left));top:50%;transform:translateY(-50%);z-index:27;opacity:0;pointer-events:none;transition:opacity .9s}#ech.on{opacity:1;pointer-events:auto}body.czquiet #ech.on:not(:focus-within){opacity:.3}
#ech button{border:0;padding:0;width:46px;height:46px;display:grid;place-items:center;font-size:20px;border-radius:50%;background:#fffaf0d0;box-shadow:0 2px 0 #2a2a3540;cursor:pointer}#ech button:focus-visible{outline:3px solid #e0452f;outline-offset:3px}
body.ouv #ech,body.ua #ech,body.gu #ech,body.photo #ech,body.phs #ech,body.cyc #ech,body.his #ech{display:none}@media (max-height:480px){#ech{top:58%}}@media (prefers-reduced-motion:reduce){#ech{transition:none}}</style>`
);
document.body.insertAdjacentHTML('beforeend', '<div id="ech"><button data-e="p" aria-label="Revenir à la planète">🌍</button></div>');
/* où l'on est : dans la mer, dans l'herbe, ou au-dessus de la planète */
const echEt = () => (plongee.on || plongee.k > 0.5 ? 'm' : vieNocturne.on || vieNocturne.k > 0.5 ? 'h' : 'p');

$('ech').addEventListener('click', e => {
  if (!e.target.closest('[data-e]')) return;
  remonterALaPlanete.aller();
  Sons.bruit('soin', faceAuCiel);
});
remonterALaPlanete.brancher();
