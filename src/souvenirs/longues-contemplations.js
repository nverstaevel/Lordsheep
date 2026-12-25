/* ================= v161 : les longues contemplations =================
   Personne ne touche ? Trente images par seconde suffisent, et le téléphone reste froid. Un doigt posé, et tout redevient vif à l'image suivante. */
const REP = { on: 1, t: 0, k: 0, bas: 0, w: null, veut: 0 };
const repVif = () => { REP.t = performance.now(); if (REP.k && REP.k < 200) { REP.k = 0; PERF.acc = PERF.n = 0; } };
for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(e, repVif, { capture: true, passive: true });
/* combien de millisecondes attendre entre deux images */
function repPas(now) { if (!isCozy() || FU.on || LOAD.on) return REP.k = 0; if (DO.fin) return REP.k = 900; if (!$('czPanel').hidden || !$('czBook').hidden) return REP.k = 62; if (document.body.classList.contains('photo') || PHS.on) return REP.k = 0; const n = performance.now() - REP.t; return REP.k = REP.on && CF7.q === 'auto' && n > (REP.bas ? 6000 : MOBILE ? 45000 : 150000) ? 31 : 0; }
function repDit() { $('czpArV').textContent = REP.on ? '30 i/s' : '60 i/s'; }
/* l'écran ne s'éteint pas pendant une balade, une visite ou un endormissement */
async function repVerrou() { const v = !document.hidden && isCozy() && !paused && !DO.fin && (CZ.balade || GU.on || DO.m > 0) && !REP.bas; if (!navigator.wakeLock || v === !!REP.w || REP.veut) return; if (!v) { const w = REP.w; REP.w = null; w.release().catch(() => {}); return; } REP.veut = 1; try { const w = await navigator.wakeLock.request('screen'); REP.w = w; w.addEventListener('release', () => { if (REP.w === w) REP.w = null; }); } catch (e) { REP.non = (REP.non || 0) + 1; } REP.veut = 0; }
setInterval(() => { if ((REP.non || 0) < 4) repVerrou(); }, 5000);
if (navigator.getBattery) navigator.getBattery().then(b => { const f = () => { const x = !b.charging && b.level <= .2 ? 1 : 0; if (x && !REP.bas && isCozy() && !LOAD.on) CZ.noteQ.push('Batterie basse : la planète respire plus lentement'); REP.bas = x; }; f(); b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); }).catch(() => {});
$('czpAr').addEventListener('click', () => { REP.on = REP.on ? 0 : 1; store.set('czRep', REP.on); repDit(); });
