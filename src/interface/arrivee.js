/* ================= v140 : l'arrivée =================
   La planète entière d'abord, seule dans l'espace, avec son nom. On descend vers elle en tournant un peu, puis les boutons se posent. Un geste, et l'on est arrivé. */
class Arrivee {
  on = 0;
  t = 0;
  d0 = 34;
  D = 9;

  partir() { const e = $('ouN'); if (matchMedia('(prefers-reduced-motion:reduce)').matches || UA.on || MT.play) return; const a = innerWidth / innerHeight, w = Math.tan(cam.fov * Math.PI / 360) * Math.min(1, a) * .8; this.on = 1; this.t = 0; this.d0 = clamp(R * 1.18 / Math.sin(Math.atan(w)), 36, 78); this.d1 = camS.d; camS.d = this.d0; CZ.idle = 0; CF7.zd = null; Regard.appliquerLesAngles(); this.q = CF.clone(); camRot(-.27, 0); document.body.classList.add('ouv'); e.textContent = ME.m && ME.m.nom || 'Contemplation'; e.className = 'on'; }

  finir() { if (!this.on) return; this.on = 0; document.body.classList.remove('ouv'); $('ouN').className = ''; CZ.camT = 5; }

  cadrer(rdt) { if (!this.on) return; if (!isCozy() || !started || UA.on || MT.play || CF7.fol || DV.on || RS.on) return this.finir(); if (LOAD.on || paused) return; CZ.idle = 0; const t = this.t += Math.min(.05, rdt), x = clamp((t - 1.6) / (this.D - 1.6), 0, 1), k = x * x * x * (x * (x * 6 - 15) + 10); camS.d = this.d0 + (this.d1 - this.d0) * k; camRot((1 - k) * rdt * .052, 0); if (t > 5.2) $('ouN').className = ''; if (x >= 1) { this.finir(); CZ.idle = 99; } }
}
const OUV = new Arrivee();
 
 
 
for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, () => { if (OUV.on && OUV.t > .3) { OUV.on && (CZ.camT = 4); if (camS.d > OUV.d1 + 1) CF7.zd = OUV.d1; OUV.finir(); } }, { passive: true, capture: true });
