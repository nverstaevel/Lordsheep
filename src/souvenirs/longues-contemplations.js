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
  avancer(now) { if (!isCozy() || FU.on || LOAD.on) return this.k = 0; if (DO.fin) return this.k = 900; if (!$('czPanel').hidden || !$('czBook').hidden) return this.k = 62; if (document.body.classList.contains('photo') || PHS.on) return this.k = 0; const n = performance.now() - this.t; return this.k = this.on && CF7.q === 'auto' && n > (this.bas ? 6000 : MOBILE ? 45000 : 150000) ? 31 : 0; }

  noter() { $('czpArV').textContent = this.on ? '30 i/s' : '60 i/s'; }
}
const REP = new ReposDeLEcran();
const repVif = () => { REP.t = performance.now(); if (REP.k && REP.k < 200) { REP.k = 0; PERF.acc = PERF.n = 0; } };
for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(e, repVif, { capture: true, passive: true });
 
 
/* l'écran ne s'éteint pas pendant une balade, une visite ou un endormissement */
async function repVerrou() { const v = !document.hidden && isCozy() && !paused && !DO.fin && (CZ.balade || GU.on || DO.m > 0) && !REP.bas; if (!navigator.wakeLock || v === !!REP.w || REP.veut) return; if (!v) { const w = REP.w; REP.w = null; w.release().catch(() => {}); return; } REP.veut = 1; try { const w = await navigator.wakeLock.request('screen'); REP.w = w; w.addEventListener('release', () => { if (REP.w === w) REP.w = null; }); } catch (e) { REP.non = (REP.non || 0) + 1; } REP.veut = 0; }
setInterval(() => { if ((REP.non || 0) < 4) repVerrou(); }, 5000);
if (navigator.getBattery) navigator.getBattery().then(b => { const f = () => { const x = !b.charging && b.level <= .2 ? 1 : 0; if (x && !REP.bas && isCozy() && !LOAD.on) CZ.noteQ.push('Batterie basse : la planète respire plus lentement'); REP.bas = x; }; f(); b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); }).catch(() => {});
$('czpAr').addEventListener('click', () => { REP.on = REP.on ? 0 : 1; store.set('czRep', REP.on); REP.noter(); });
