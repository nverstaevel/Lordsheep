/* ---------- Caméra et contrôles ---------- */
const camS = { th: 0, ph: 1.2, d: 20, tth: null, tph: null };
function aim(p) { camS.tp = (camS.tp || new V3()).copy(p).normalize(); camS.tph = Math.acos(clamp(camS.tp.y, -1, 1)); camS.tth = Math.atan2(camS.tp.z, camS.tp.x); }
/* Orbite libre : un point visé F et un « haut d'écran » N tangent, sans pôle bloquant */
const CF = new V3(), CN = new V3(), _ca = new V3(), _cqq = new THREE.Quaternion();
function camFromAngles() { const { th, ph } = camS; CF.set(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); CN.set(-Math.cos(ph) * Math.cos(th), Math.sin(ph), -Math.cos(ph) * Math.sin(th)).normalize(); camS._th = th; camS._ph = ph; }
function camToAngles() { camS.th = camS._th = Math.atan2(CF.z, CF.x); camS.ph = camS._ph = Math.acos(clamp(CF.y, -1, 1)); }
function camRot(sx, sy) {
  VCM.toucher();
  if (VOU.on) return VOU.tournerDe(sx, sy); if (UT && UT.on) return UT.panneau(sx, sy); if (DV.on) return dvRot(sx, sy); if (RS.on) return RS.tournerDe(sx, sy);
  if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles();
  if (sx) { _ca.crossVectors(CF, CN); CF.multiplyScalar(Math.cos(sx)).addScaledVector(_ca, Math.sin(sx)).normalize(); }
  if (sy) { const f = CF.clone(); CF.multiplyScalar(Math.cos(sy)).addScaledVector(CN, Math.sin(sy)).normalize(); CN.multiplyScalar(Math.cos(sy)).addScaledVector(f, -Math.sin(sy)); }
  CN.addScaledVector(CF, -CF.dot(CN)).normalize(); camToAngles(); camS.tth = null; follow = false;
}
function updCam(rdt) {
  if (window.__camHook) return window.__camHook(cam);
  if (cine) return cineCam(rdt);
  BS.dessiner(rdt); if (follow && selected) aim(selected.p);
  if (camS._th !== camS.th || camS._ph !== camS.ph) camFromAngles();
  if (camS.tth !== null) {
    if (!camS.tp) camS.tp = new V3(Math.sin(camS.tph) * Math.cos(camS.tth), Math.cos(camS.tph), Math.sin(camS.tph) * Math.sin(camS.tth));
    const a = Math.acos(clamp(CF.dot(camS.tp), -1, 1)), k = Math.min(1, rdt * 3);
    if (a > 1e-4) { _ca.crossVectors(CF, camS.tp); if (_ca.lengthSq() < 1e-10) _ca.copy(CN); _ca.normalize(); _cqq.setFromAxisAngle(_ca, a * k); CF.applyQuaternion(_cqq).normalize(); CN.applyQuaternion(_cqq); CN.addScaledVector(CF, -CF.dot(CN)).normalize(); }
    camToAngles();
    if (!follow && a < .002) { camS.tth = null; camS.tp = null; }
  }
  { const e = CF.dot(CN); if (Math.abs(e) > 1e-5) { CN.addScaledVector(CF, -e); if (CN.lengthSq() < 1e-6) CN.set(CF.y, -CF.x, 0); CN.normalize(); } }
  const k = clamp((34 - camS.d) / 19, 0, 1), al = .42 * k; mtCam(rdt, al, k); const d = camS.d + MT.lift, tilt = (R * (.95 + .065 * FADE.uFk.value) + MT.lt * 1.02) * k;
  cam.position.copy(CF).multiplyScalar(Math.cos(al)).addScaledVector(CN, -Math.sin(al)).multiplyScalar(d);
  cam.up.copy(CF).multiplyScalar(Math.sin(al)).addScaledVector(CN, Math.cos(al));
  cam.lookAt(CF.x * tilt, CF.y * tilt, CF.z * tilt);
  dvCam(rdt); RS.cadrer(rdt); VOU.cadrer(rdt); if (window.__camOv) window.__camOv(cam, H); // tests : gros plans
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function perfTick(ms) {
  PERF.acc += ms; PERF.n++;
  if (PERF.acc < 1000) return;
  const avg = PERF.acc / PERF.n; PERF.fps = Math.round(1000 / avg); PERF.acc = PERF.n = 0;
  if (document.hidden || CF7.q !== 'auto' || FU.on || REP.k) return;
  if (avg > 26) { PERF.fastT = 0; if (++PERF.slowT >= 2 && PERF.pr > 1) { PERF.pr = Math.max(1, +(PERF.pr - .25).toFixed(2)); PERF.slowT = 0; renderer.setPixelRatio(PERF.pr); resize(); } if (avg > 40) PERF.lowFx = PERF.lent = true; if (PERF.slowT >= 1) PERF.demi = true; }
  else if (avg < 18) { PERF.slowT = 0; if (++PERF.fastT >= 8 && PERF.pr < PERF.max) { PERF.pr = Math.min(PERF.max, PERF.pr + .25); PERF.fastT = 0; renderer.setPixelRatio(PERF.pr); resize(); } }
  else { PERF.slowT = 0; PERF.fastT = 0; }
}
addEventListener('resize', resize); resize();
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitSphere = new THREE.Sphere(new V3(), R * 1.03);
function pickDir(x, y) { ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam); if (DV.on && DV.k > .6) return dvPick(); if (RS.on && RS.k > .6) return rsPick(); const hit = ray.ray.intersectSphere(hitSphere, new V3()); if (MT.on) { const m = mtPick(); if (m) return m; } return hit ? hit.normalize() : null; }
const ptrs = new Map(); let drag = 0, pinch = 0, touchAim = false;
/* v34 : maintenir le clic ou le doigt règle la taille du cercle (et ralentit le temps) */
let charge = null, gestR = null; const CH_DELAY = .18, CH_GROW = 1.8, R_MIN = .014, R_MAX = .46, R_SNAP = .045;
const chargeOn = () => !!(charge && (performance.now() - charge.t0) / 1000 > CH_DELAY);
const chargeR = () => { const h = (performance.now() - charge.t0) / 1000 - CH_DELAY, k = clamp(h / CH_GROW, 0, 1); return R_MIN + (R_MAX - R_MIN) * Math.pow(k, 1.8); };
/* petit cercle de bénédiction : il se cale sur l'animal le plus proche */
function snapP(p, r) { let best = null, bd = Math.cos(r + .025); for (const e of [...sheep, ...wolves, ...dogs]) { if (isDead(e) || e.gone) continue; const d = e.p.dot(p); if (d > bd) { bd = d; best = e; } } return best; }
const killK = r => Math.min(1, r / .12);
const gestTool = id => id === 'bless' || id === 'bolt';
const gestCost = (t, r) => gestTool(t.id) ? Math.max(1, Math.round(t.c * (.3 + .7 * Math.pow(r / t.r, 1.5)))) : t.c;
const curR = t => gestTool(t.id) && chargeOn() ? chargeR() : t.quick || t.r;
const slowNow = () => slowmo || chargeOn();
let autoSlow = false; /* ralenti divin allumé par le maintien : on l'éteint au relâchement */
function endAutoSlow() { if (autoSlow) { autoSlow = false; if (slowmo) setSlow(false); } }
canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = 0; CF7.vx = CF7.vy = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); touchAim = false; hoverP = null; BS.deux(); }
  else if (e.pointerType !== 'mouse') { touchAim = true; hoverP = pickDir(e.clientX, e.clientY); mouseX = e.clientX; mouseY = e.clientY; }
  charge = ptrs.size === 1 && gestTool(tool) && (e.pointerType !== 'mouse' || e.button === 0) && started ? { t0: performance.now(), pid: e.pointerId } : null; });
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { hoverP = pickDir(e.clientX, e.clientY); mouseX = e.clientX; mouseY = e.clientY; if (kbdMode) setKbd(false); }
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (ptrs.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); DV.mx = (a.x + b.x) / 2; DV.my = (a.y + b.y) / 2; if (pinch) zoomBy(pinch / d); pinch = d; drag = 99; BS.pivoter(); return; }
  drag += Math.abs(dx) + Math.abs(dy);
  const thr = charge ? 16 : e.pointerType === 'mouse' ? 6 : 10;
  if (drag > thr && charge) { charge = null; endAutoSlow(); }
  if (touchAim && drag > thr) { touchAim = false; hoverP = null; }
  if (drag > thr && (e.buttons & 2 || e.shiftKey && e.pointerType === 'mouse')) { BS.tourner(p, e); p.x = e.clientX; p.y = e.clientY; return; }
  if (drag > thr) { const k = .004 * camS.d / 26; camRot(dx * k, dy * k); if (isCozy()) { const t = performance.now(), h = Math.max(.008, (t - (CF7.lt || 0)) / 1000); CF7.lt = t; CF7.drag = 1; UA.main(); if (CF7.fol) czFollow(null); if (h < .12) { CF7.vx += (dx * k / h - CF7.vx) * .4; CF7.vy += (dy * k / h - CF7.vy) * .4; } else CF7.vx = CF7.vy = 0; } p.x = e.clientX; p.y = e.clientY; }
});
const up = e => {
  const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); CF7.drag = 0; if (performance.now() - (CF7.lt || 0) > 90 || e.type === 'pointercancel' || pinch) CF7.vx = CF7.vy = 0; else { CF7.vx = clamp(CF7.vx, -2.2, 2.2); CF7.vy = clamp(CF7.vy, -2.2, 2.2); } if (ptrs.size < 2) pinch = 0; BS.finir();
  if (e.button === 2 && e.pointerType === 'mouse') { charge = null; return; }
  const wasTouch = touchAim; if (e.pointerType !== 'mouse') { touchAim = false; hoverP = null; }
  const ch = charge && charge.pid === e.pointerId ? charge : null; charge = null;
  if (!had || drag > (ch ? 16 : e.pointerType === 'mouse' ? 6 : 10) || e.type === 'pointercancel') { if (ch) endAutoSlow(); return; }
  if (ch && (performance.now() - ch.t0) / 1000 > CH_DELAY) { charge = ch; gestR = chargeR(); charge = null; }
  try { act(pickDir(e.clientX, e.clientY), wasTouch || e.pointerType !== 'mouse', e.clientX, e.clientY); } finally { gestR = null; if (ch) endAutoSlow(); }
};
let aimLast = null;
