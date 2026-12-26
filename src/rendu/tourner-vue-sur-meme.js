/* ---------- Tourner la vue sur elle-même, et la boussole ----------
   Deux doigts qui pivotent, clic droit ou Maj + glisser, touches A et E (ou Maj + ← →) ; la boussole ramène le nord en haut */
class PriseDeVue {
  an = 0;
  v = 0;
  to = false;
  a0 = 0;
  ac = 0;
  dec = 0;
  d = null;
  aff = null;

  nord() { this.v = 0; this.to = true; CZ.idle = 0; if (reduceMotion()) { const a = bsAngle(); if (a !== null) camTw(-a); this.to = false; } announce('Le nord est en haut'); }

  /* un geste de rotation : le monde suit le doigt (sens horaire positif) */
  geste(da, dt) { this.to = false; camTw(da); CZ.idle = 0; if (dt > 0 && dt < .12) this.v += (da / dt - this.v) * .4; this.lt = performance.now(); }

  finir() { this.v = performance.now() - (this.lt || 0) < 90 ? clamp(this.v, -3, 3) : 0; }

  deux() { this.a0 = bsPtr(); this.ac = 0; this.dec = 0; this.v = 0; }

  /* à deux doigts : la rotation ne s'enclenche qu'après 8°, pour ne pas gêner le zoom */
  pivoter() { const a = bsPtr(), da = bsD(a - this.a0); this.a0 = a; this.ac += da; if (!this.dec) { if (Math.abs(this.ac) < .14) return; this.dec = 1; return; } const t = performance.now(), dt = (t - (this.lt || 0)) / 1000; this.geste(da, dt); }

  /* clic droit, ou Maj : on tourne autour du centre de l'écran */
  tourner(p, e) { const cx = innerWidth / 2, cy = innerHeight / 2, r = Math.hypot(p.x - cx, p.y - cy), dt = (performance.now() - (this.lt || 0)) / 1000; this.geste(r < 60 ? (e.clientX - p.x) * .006 : bsD(Math.atan2(e.clientY - cy, e.clientX - cx) - Math.atan2(p.y - cy, p.x - cx)), dt); }

  dessiner(rdt) { if (cine) return; if (this.to) { const a = bsAngle(); if (a === null || Math.abs(a) < .002) { if (a !== null) camTw(-a); this.to = false; } else { camTw(-Math.sign(a) * Math.min(Math.abs(a), Math.max(Math.abs(a) * Math.min(1, rdt * 6), rdt * .25))); CZ.idle = 0; } }
  else if (Math.abs(this.v) > .003 && !this.d && ptrs.size < 1) { camTw(this.v * rdt); this.v *= Math.exp(-rdt * 3.6); }
  const a = bsAngle(); if (a !== null && (this.aff === null || Math.abs(bsD(a - this.aff)) > .004)) { this.aff = a; $('czCmpR').setAttribute('transform', `rotate(${(a * 180 / Math.PI).toFixed(1)})`); const n = Math.abs(a) < .03; if (n !== this.n) { this.n = n; $('czCmp').classList.toggle('nord', n); } } }
}
const BS = new PriseDeVue();
const _bsA = new V3(), _bsB = new V3();
function camTw(a) { if (camS._th !== camS.th || camS._ph !== camS.ph) Regard.appliquerLesAngles(); CN.applyAxisAngle(CF, a).addScaledVector(CF, -CF.dot(CN)).normalize(); }
/* l'angle du nord à l'écran, dans le sens des aiguilles d'une montre depuis le haut ; null juste au-dessus d'un pôle */
function bsAngle() { if (camS._th !== camS.th || camS._ph !== camS.ph) Regard.appliquerLesAngles(); _bsA.set(0, 1, 0).addScaledVector(CF, -CF.y); if (_bsA.lengthSq() < 1e-6) return null; _bsB.crossVectors(CN, CF); return Math.atan2(_bsA.dot(_bsB), _bsA.dot(CN)); }
 
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches, bsD = a => Math.atan2(Math.sin(a), Math.cos(a));
 
 
const bsPtr = () => { const [a, b] = [...ptrs.values()]; return Math.atan2(b.y - a.y, b.x - a.x); };
 
 
 
 
{ const c = $('czCmp'), ang = e => { const b = c.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
  c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (err) {} BS.d = { a: ang(e), x: e.clientX, y: e.clientY, m: 0 }; BS.v = 0; });
  c.addEventListener('pointermove', e => { const D = BS.d; if (!D) return; if (!D.m && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 7) return; const a = ang(e); if (!D.m) { D.m = 1; D.a = a; return; } BS.geste(bsD(a - D.a), (performance.now() - (BS.lt || 0)) / 1000); D.a = a; });
  const fin = e => { const D = BS.d; BS.d = null; if (!D) return; if (D.m) { BS.saute = performance.now(); BS.finir(); } else if (e.type === 'pointercancel') BS.saute = performance.now(); }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
  c.addEventListener('click', () => { if (performance.now() - (BS.saute || -1e4) < 300) return; BS.nord(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault()); }
addEventListener('keydown', e => { if (DO.fin || cine || !started || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[role=dialog]') || document.querySelector('.czov:not([hidden])')) return; const k = e.key.toLowerCase(), sh = e.shiftKey && (k === 'arrowleft' || k === 'arrowright');
  if (sh || isCozy() && (k === 'a' || k === 'e')) { e.preventDefault(); e.stopImmediatePropagation(); BS.to = false; BS.v = clamp(BS.v + (k === 'a' || k === 'arrowleft' ? -.9 : .9), -1.8, 1.8); CZ.idle = 0; } else if (k === 'n' && isCozy()) BS.nord(); }, true);
function pickEnt(sx, sy, list, px) {
  camN.copy(cam.position).normalize(); let best = null, bd = px * px;
  for (const e of list) { if (e.alive === false || e.gone) continue; const q = e.vp || e.p; if (q.dot(camN) < .15) continue;
    pv.copy(q).multiplyScalar(R * (1 + Math.max(Planete.altitude(q), 0)) + .12 + (e.va || 0)).project(cam); if (pv.z > 1) continue;
    const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight, d = (x - sx) ** 2 + (y - sy) ** 2; if (d < bd) { bd = d; best = e; } }
  return best;
}
const pickPx = touch => touch ? 50 : 32;
function aimTarget(hp, sx, sy, touch) {
  if (tool === 'look') return pickEnt(sx, sy, lookables(), pickPx(touch));
  if (tool === 'prophet') return pickEnt(sx, sy, sheep, pickPx(touch));
  return null;
}
function toast(txt, x, y, cls = 'ko') {
  uiSnd(/foi/.test(txt) ? 'poor' : 'ko');
  const el = document.createElement('div'); el.className = 'toast ' + cls; el.textContent = txt;
  el.style.left = clamp(x, 110, innerWidth - 110) + 'px'; el.style.top = clamp(y - 30, 70, innerHeight - 60) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
}
function act(p, touch, sx = innerWidth / 2, sy = innerHeight / 2) {
  if (!p) { if (isCozy() && sgCiel(sx, sy)) return; if (isCozy() && RS.on && RS.k >= 1 && !UT.on && !DV.on) CIE.ciel(); return; }
  if (mode === 'cozy') { if (UT.on) return UT.taper(sx, sy); CZ.toucher(p, touch, sx, sy); return; }
  const tg = aimTarget(p, sx, sy, touch);
  if (tool === 'prophet' && tg) p = tg.p.clone();
  if (tool === 'look' && tg) { if (tg.wolf) uiSnd('wolf'); else if (!tg.dog && !tg.kind && !tg.house && AU && sndMode < 2 && AU.ctx.state === 'running') bleat(AU.ctx.currentTime + .01, .4, tg.grow < .8 ? 1.4 : 1); else uiSnd('lock'); selected = tg; achLook(tg); announce(`${tg.name} : ${lookLine(tg)}`); uiTick(); return; }
  if (tool === 'look') { let best = null, bd = Math.cos(touch ? .085 : .05); for (const s of lookables()) { const d = s.p.dot(p); if (d > bd) { bd = d; best = s; } } selected = best; achLook(best); if (!best) follow = false; else announce(`${best.name} : ${lookLine(best)}`); uiTick(); }
  else { const m0 = mana, t0 = tool, l0 = logs[0]; apply(tool, p); if (mana < m0 && !keepTool && tool === t0) setTool('look', true); else if (mana >= m0 && logs[0] && logs[0] !== l0) toast(logs[0].txt, sx, sy); }
}
function setKbd(on) { kbdMode = on; document.body.classList.toggle('kbd', on); if (!on) hoverP = null; setHint(); }
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('pointerleave', () => { hoverP = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); DV.mx = e.clientX; DV.my = e.clientY; zoomBy(1 + Math.sign(e.deltaY) * .08); }, { passive: false });

