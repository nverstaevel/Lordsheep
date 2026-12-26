/* ================= v214 : l'heure bleue =================
   Un mode très lent, sans un mot. La vue suit le soir autour de la planète : le soleil vient de passer, il ne finit pas de se coucher. On touche l'écran, et le monde reprend. */
class HeureBleue extends Systeme {
  on = 0;
  t = 0;
  k = 0;
  vu = 0;
  st = {};

  constructor() {
    super('BLE');
  }

  recommencer() {
    this.finir();
  }

  noter() {
    this.st.ble = (this.st.ble || 0) + 1;
    Carnet.remarquer('blheure', contemplation.vc);
  }

  finir() {
    if (!this.on) return;
    this.on = 0;
    document.body.classList.remove('ble');
    $('bleX').hidden = true;
    contemplation.idle = 0;
    contemplation.camTg = null;
    confortDeVue.zd = 15;
  }

  /* la vue glisse avec la lumière : elle garde le soleil juste sous l'horizon, et regarde vers lui */
  cadrer(rdt) {
    if (!this.on) return false;
    if (!enContemplation() || relief.play) {
      this.finir();
      return false;
    }
    const dt = Math.min(0.1, rdt);
    this.t += dt;
    contemplation.idle = 1;
    contemplation.noteQ.length = 0;
    contemplation.evQ.length = 0;
    if (this.t > 4) $('bleX').style.opacity = 0;
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;
    _bl1.copy(directionDuSoleil).addScaledVector(faceAuCiel, -faceAuCiel.dot(directionDuSoleil));
    if (_bl1.lengthSq() > 1e-5) {
      _bl1.normalize();
      const e = Math.asin(clamp(faceAuCiel.dot(directionDuSoleil), -1, 1)),
        but = -0.03 + 0.05 * Math.sin(this.t * 0.021),
        v = clamp((but - e) * 0.5, -0.12, 0.12) * Math.min(1, this.t / 5);
      faceAuCiel.addScaledVector(_bl1, v * dt).normalize();
      /* et un peu de travers, pour ne jamais repasser au même endroit ; on évite les pôles */ _bl2.crossVectors(faceAuCiel, _bl1);
      const l = faceAuCiel.y,
        w = 0.0042 * (this.s = Math.abs(l) > 0.62 ? -Math.sign(l) * Math.sign(_bl2.y || 1) : this.s || 1);
      faceAuCiel.addScaledVector(_bl2, w * dt).normalize();
      _bl1.applyAxisAngle(faceAuCiel, 0.35 * Math.sin(this.t * 0.033));
      nordDeLaVue
        .lerp(_bl1, Math.min(1, dt * 0.16))
        .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
        .normalize();
    }
    const d = 19.6 + 2.2 * Math.sin(this.t * 0.027 - 0.6);
    positionDeVue.d += clamp(d - positionDeVue.d, -0.45, 0.45) * dt;
    Regard.relireLesAngles();
    return true;
  }
}
const heureBleue = new HeureBleue();
const _bl1 = new V3(),
  _bl2 = new V3();
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>body.ble>*:not(canvas):not(script):not(style):not(#sky):not(#czFlash):not(#czWx):not(#vouV):not(#bleX):not(:has(canvas)){opacity:0!important;pointer-events:none!important;transition:opacity 1.6s}#bleX{position:fixed;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));transform:translateX(-50%);z-index:60;max-width:88vw;padding:10px 18px;border-radius:999px;background:rgba(16,20,44,.62);color:#eef2ff;font:calc(15px*var(--czt,1))/1.35 Georgia,serif;text-align:center;pointer-events:none;transition:opacity 2.4s}</style>'
);
document.body.insertAdjacentHTML('beforeend', '<div id="bleX" role="status" hidden></div>');
function bleVa() {
  if (heureBleue.on || !enContemplation()) return;
  czPanel(false);
  Regard.suivre(null);
  if (guideDiscret.on) guideDiscret.aller(0);
  if (anneeEntiere.on) uaStop();
  if (dansLesNuages.on) dansLesNuages.sortir();
  if (sousLaTerre.on) sousLaTerre.sortir();
  if (plongee.on) plongee.sortir();
  if (vieNocturne.on) vieNocturne.sortir();
  if (!$('czJou').hidden) memoireDePlanete.ouvrir(false);
  heureBleue.on = 1;
  heureBleue.t = 0;
  heureBleue.n0 = contemplation.poems;
  document.body.classList.add('ble');
  contemplation.noteQ.length = 0;
  contemplation.evQ.length = 0;
  confortDeVue.zd = null;
  positionDeVue.tth = null;
  const x = $('bleX');
  x.textContent = 'Touchez l’écran pour revenir';
  x.hidden = false;
  x.style.opacity = 1;
  heureBleue.noter();
}

for (const k of ['pointerdown', 'wheel', 'keydown'])
  addEventListener(
    k,
    e => {
      if (!heureBleue.on || heureBleue.t < 0.6) return;
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
      heureBleue.finir();
    },
    { capture: true, passive: false }
  );
{
  const b = $('czpPe');
  if (b) {
    const n = document.createElement('button');
    n.id = 'czpBl';
    n.innerHTML = '🌆 L’heure bleue <span>très lent, sans un mot</span>';
    n.addEventListener('click', bleVa);
    b.before(n);
  }
}
heureBleue.brancher();
