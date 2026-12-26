/* ================= v214 : l'heure bleue =================
   Un mode très lent, sans un mot. La vue suit le soir autour de la planète : le soleil vient de passer, il ne finit pas de se coucher. On touche l'écran, et le monde reprend. */
class HeureBleue extends Systeme {
  on = 0;
  t = 0;
  k = 0;
  vu = 0;
  st = {};

  constructor() { super('BLE'); }

  recommencer() { this.finir(); }

  noter() { this.st.ble = (this.st.ble || 0) + 1; Carnet.remarquer('blheure', CZ.vc); }

  finir() { if (!this.on) return; this.on = 0; document.body.classList.remove('ble'); $('bleX').hidden = true; CZ.idle = 0; CZ.camTg = null; CF7.zd = 15; }

  /* la vue glisse avec la lumière : elle garde le soleil juste sous l'horizon, et regarde vers lui */
  cadrer(rdt) { if (!this.on) return false; if (!isCozy() || MT.play) { this.finir(); return false; } const dt = Math.min(.1, rdt); this.t += dt; CZ.idle = 1; CZ.noteQ.length = 0; CZ.evQ.length = 0; if (this.t > 4) $('bleX').style.opacity = 0; if (camS._th !== camS.th || camS._ph !== camS.ph) Regard.appliquerLesAngles(); camS.tth = null;
  _bl1.copy(sunDir).addScaledVector(CF, -CF.dot(sunDir)); if (_bl1.lengthSq() > 1e-5) { _bl1.normalize(); const e = Math.asin(clamp(CF.dot(sunDir), -1, 1)), but = -.03 + .05 * Math.sin(this.t * .021), v = clamp((but - e) * .5, -.12, .12) * Math.min(1, this.t / 5); CF.addScaledVector(_bl1, v * dt).normalize(); /* et un peu de travers, pour ne jamais repasser au même endroit ; on évite les pôles */ _bl2.crossVectors(CF, _bl1); const l = CF.y, w = .0042 * (this.s = Math.abs(l) > .62 ? -Math.sign(l) * Math.sign(_bl2.y || 1) : this.s || 1); CF.addScaledVector(_bl2, w * dt).normalize(); _bl1.applyAxisAngle(CF, .35 * Math.sin(this.t * .033)); CN.lerp(_bl1, Math.min(1, dt * .16)).addScaledVector(CF, -CF.dot(CN)).normalize(); }
  const d = 19.6 + 2.2 * Math.sin(this.t * .027 - .6); camS.d += clamp(d - camS.d, -.45, .45) * dt; Regard.relireLesAngles(); return true; }
}
const BLE = new HeureBleue();
const _bl1 = new V3(), _bl2 = new V3();
document.head.insertAdjacentHTML('beforeend', '<style>body.ble>*:not(canvas):not(script):not(style):not(#sky):not(#czFlash):not(#czWx):not(#vouV):not(#bleX):not(:has(canvas)){opacity:0!important;pointer-events:none!important;transition:opacity 1.6s}#bleX{position:fixed;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));transform:translateX(-50%);z-index:60;max-width:88vw;padding:10px 18px;border-radius:999px;background:rgba(16,20,44,.62);color:#eef2ff;font:calc(15px*var(--czt,1))/1.35 Georgia,serif;text-align:center;pointer-events:none;transition:opacity 2.4s}</style>');
document.body.insertAdjacentHTML('beforeend', '<div id="bleX" role="status" hidden></div>');
function bleVa() { if (BLE.on || !isCozy()) return; czPanel(false); Regard.suivre(null); if (GU.on) GU.aller(0); if (UA.on) uaStop(); if (VOU.on) VOU.sortir(); if (UT.on) UT.sortir(); if (DV.on) dvOut(); if (RS.on) RS.sortir(); if (!$('czJou').hidden) ME.ouvrir(false); BLE.on = 1; BLE.t = 0; BLE.n0 = CZ.poems; document.body.classList.add('ble'); CZ.noteQ.length = 0; CZ.evQ.length = 0; CF7.zd = null; camS.tth = null; const x = $('bleX'); x.textContent = 'Touchez l’écran pour revenir'; x.hidden = false; x.style.opacity = 1; BLE.noter(); }
 
 
 
for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, e => { if (!BLE.on || BLE.t < .6) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); BLE.finir(); }, { capture: true, passive: false });
{ const b = $('czpPe'); if (b) { const n = document.createElement('button'); n.id = 'czpBl'; n.innerHTML = '🌆 L’heure bleue <span>très lent, sans un mot</span>'; n.addEventListener('click', bleVa); b.before(n); } }
BLE.brancher();
