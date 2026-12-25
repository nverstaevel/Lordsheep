/* ---------- Tourner la vue sur elle-même, et la boussole ----------
   Deux doigts qui pivotent, clic droit ou Maj + glisser, touches A et E (ou Maj + ← →) ; la boussole ramène le nord en haut */
const BS = { an: 0, v: 0, to: false, a0: 0, ac: 0, dec: 0, d: null, aff: null }, _bsA = new V3(), _bsB = new V3();
function camTw(a) { if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles(); CN.applyAxisAngle(CF, a).addScaledVector(CF, -CF.dot(CN)).normalize(); }
/* l'angle du nord à l'écran, dans le sens des aiguilles d'une montre depuis le haut ; null juste au-dessus d'un pôle */
function bsAngle() { if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles(); _bsA.set(0, 1, 0).addScaledVector(CF, -CF.y); if (_bsA.lengthSq() < 1e-6) return null; _bsB.crossVectors(CN, CF); return Math.atan2(_bsA.dot(_bsB), _bsA.dot(CN)); }
function bsNord() { BS.v = 0; BS.to = true; CZ.idle = 0; if (reduceMotion()) { const a = bsAngle(); if (a !== null) camTw(-a); BS.to = false; } announce('Le nord est en haut'); }
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches, bsD = a => Math.atan2(Math.sin(a), Math.cos(a));
/* un geste de rotation : le monde suit le doigt (sens horaire positif) */
function bsGeste(da, dt) { BS.to = false; camTw(da); CZ.idle = 0; if (dt > 0 && dt < .12) BS.v += (da / dt - BS.v) * .4; BS.lt = performance.now(); }
function bsFin() { BS.v = performance.now() - (BS.lt || 0) < 90 ? clamp(BS.v, -3, 3) : 0; }
const bsPtr = () => { const [a, b] = [...ptrs.values()]; return Math.atan2(b.y - a.y, b.x - a.x); };
function bsDeux() { BS.a0 = bsPtr(); BS.ac = 0; BS.dec = 0; BS.v = 0; }
/* à deux doigts : la rotation ne s'enclenche qu'après 8°, pour ne pas gêner le zoom */
function bsPivote() { const a = bsPtr(), da = bsD(a - BS.a0); BS.a0 = a; BS.ac += da; if (!BS.dec) { if (Math.abs(BS.ac) < .14) return; BS.dec = 1; return; } const t = performance.now(), dt = (t - (BS.lt || 0)) / 1000; bsGeste(da, dt); }
/* clic droit, ou Maj : on tourne autour du centre de l'écran */
function bsTour(p, e) { const cx = innerWidth / 2, cy = innerHeight / 2, r = Math.hypot(p.x - cx, p.y - cy), dt = (performance.now() - (BS.lt || 0)) / 1000; bsGeste(r < 60 ? (e.clientX - p.x) * .006 : bsD(Math.atan2(e.clientY - cy, e.clientX - cx) - Math.atan2(p.y - cy, p.x - cx)), dt); }
function bsFrame(rdt) { if (cine) return; if (BS.to) { const a = bsAngle(); if (a === null || Math.abs(a) < .002) { if (a !== null) camTw(-a); BS.to = false; } else { camTw(-Math.sign(a) * Math.min(Math.abs(a), Math.max(Math.abs(a) * Math.min(1, rdt * 6), rdt * .25))); CZ.idle = 0; } }
  else if (Math.abs(BS.v) > .003 && !BS.d && ptrs.size < 1) { camTw(BS.v * rdt); BS.v *= Math.exp(-rdt * 3.6); }
  const a = bsAngle(); if (a !== null && (BS.aff === null || Math.abs(bsD(a - BS.aff)) > .004)) { BS.aff = a; $('czCmpR').setAttribute('transform', `rotate(${(a * 180 / Math.PI).toFixed(1)})`); const n = Math.abs(a) < .03; if (n !== BS.n) { BS.n = n; $('czCmp').classList.toggle('nord', n); } } }
{ const c = $('czCmp'), ang = e => { const b = c.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
  c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (err) {} BS.d = { a: ang(e), x: e.clientX, y: e.clientY, m: 0 }; BS.v = 0; });
  c.addEventListener('pointermove', e => { const D = BS.d; if (!D) return; if (!D.m && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 7) return; const a = ang(e); if (!D.m) { D.m = 1; D.a = a; return; } bsGeste(bsD(a - D.a), (performance.now() - (BS.lt || 0)) / 1000); D.a = a; });
  const fin = e => { const D = BS.d; BS.d = null; if (!D) return; if (D.m) { BS.saute = performance.now(); bsFin(); } else if (e.type === 'pointercancel') BS.saute = performance.now(); }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
  c.addEventListener('click', () => { if (performance.now() - (BS.saute || -1e4) < 300) return; bsNord(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault()); }
addEventListener('keydown', e => { if (DO.fin || cine || !started || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[role=dialog]') || document.querySelector('.czov:not([hidden])')) return; const k = e.key.toLowerCase(), sh = e.shiftKey && (k === 'arrowleft' || k === 'arrowright');
  if (sh || isCozy() && (k === 'a' || k === 'e')) { e.preventDefault(); e.stopImmediatePropagation(); BS.to = false; BS.v = clamp(BS.v + (k === 'a' || k === 'arrowleft' ? -.9 : .9), -1.8, 1.8); CZ.idle = 0; } else if (k === 'n' && isCozy()) bsNord(); }, true);
function pickEnt(sx, sy, list, px) {
  camN.copy(cam.position).normalize(); let best = null, bd = px * px;
  for (const e of list) { if (e.alive === false || e.gone) continue; const q = e.vp || e.p; if (q.dot(camN) < .15) continue;
    pv.copy(q).multiplyScalar(R * (1 + Math.max(H(q), 0)) + .12 + (e.va || 0)).project(cam); if (pv.z > 1) continue;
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
  if (!p) { if (isCozy() && sgCiel(sx, sy)) return; if (isCozy() && RS.on && RS.k >= 1 && !UT.on && !DV.on) ciCiel(); return; }
  if (mode === 'cozy') { if (UT.on) return utTap(sx, sy); czTouch(p, touch, sx, sy); return; }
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

