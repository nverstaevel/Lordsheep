/* ---------- Caméra et contrôles ---------- */
const positionDeVue = { th: 0, ph: 1.2, d: 20, tth: null, tph: null };

/* Orbite libre : un point visé F et un « haut d'écran » N tangent, sans pôle bloquant */
const faceAuCiel = new V3(),
  nordDeLaVue = new V3(),
  _ca = new V3(),
  _cqq = new THREE.Quaternion();

function camRot(sx, sy) {
  vueDegagee.toucher();
  if (dansLesNuages.on) return dansLesNuages.tournerDe(sx, sy);
  if (sousLaTerre && sousLaTerre.on) return sousLaTerre.panneau(sx, sy);
  if (plongee.on) return plongee.tournerDe(sx, sy);
  if (vieNocturne.on) return vieNocturne.tournerDe(sx, sy);
  if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
  if (sx) {
    _ca.crossVectors(faceAuCiel, nordDeLaVue);
    faceAuCiel.multiplyScalar(Math.cos(sx)).addScaledVector(_ca, Math.sin(sx)).normalize();
  }
  if (sy) {
    const f = faceAuCiel.clone();
    faceAuCiel.multiplyScalar(Math.cos(sy)).addScaledVector(nordDeLaVue, Math.sin(sy)).normalize();
    nordDeLaVue.multiplyScalar(Math.cos(sy)).addScaledVector(f, -Math.sin(sy));
  }
  nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
  Regard.relireLesAngles();
  positionDeVue.tth = null;
  follow = false;
}
function updCam(rdt) {
  if (window.__camHook) return window.__camHook(camera);
  if (cine) return cineCam(rdt);
  priseDeVue.dessiner(rdt);
  if (follow && choisi) Regard.viser(choisi.p);
  if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
  if (positionDeVue.tth !== null) {
    if (!positionDeVue.tp)
      positionDeVue.tp = new V3(
        Math.sin(positionDeVue.tph) * Math.cos(positionDeVue.tth),
        Math.cos(positionDeVue.tph),
        Math.sin(positionDeVue.tph) * Math.sin(positionDeVue.tth)
      );
    const a = Math.acos(clamp(faceAuCiel.dot(positionDeVue.tp), -1, 1)),
      k = Math.min(1, rdt * 3);
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, positionDeVue.tp);
      if (_ca.lengthSq() < 1e-10) _ca.copy(nordDeLaVue);
      _ca.normalize();
      _cqq.setFromAxisAngle(_ca, a * k);
      faceAuCiel.applyQuaternion(_cqq).normalize();
      nordDeLaVue.applyQuaternion(_cqq);
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    }
    Regard.relireLesAngles();
    if (!follow && a < 0.002) {
      positionDeVue.tth = null;
      positionDeVue.tp = null;
    }
  }
  {
    const e = faceAuCiel.dot(nordDeLaVue);
    if (Math.abs(e) > 1e-5) {
      nordDeLaVue.addScaledVector(faceAuCiel, -e);
      if (nordDeLaVue.lengthSq() < 1e-6) nordDeLaVue.set(faceAuCiel.y, -faceAuCiel.x, 0);
      nordDeLaVue.normalize();
    }
  }
  const k = clamp((34 - positionDeVue.d) / 19, 0, 1),
    al = 0.42 * k;
  mtCam(rdt, al, k);
  const d = positionDeVue.d + relief.lift,
    tilt = (R * (0.95 + 0.065 * fondusDeVue.uFk.value) + relief.lt * 1.02) * k;
  camera.position.copy(faceAuCiel).multiplyScalar(Math.cos(al)).addScaledVector(nordDeLaVue, -Math.sin(al)).multiplyScalar(d);
  camera.up.copy(faceAuCiel).multiplyScalar(Math.sin(al)).addScaledVector(nordDeLaVue, Math.cos(al));
  camera.lookAt(faceAuCiel.x * tilt, faceAuCiel.y * tilt, faceAuCiel.z * tilt);
  plongee.cadrer(rdt);
  vieNocturne.cadrer(rdt);
  dansLesNuages.cadrer(rdt);
  if (window.__camOv) window.__camOv(camera, Planete.altitude); // tests : gros plans
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
function perfTick(ms) {
  performances.acc += ms;
  performances.n++;
  if (performances.acc < 1000) return;
  const avg = performances.acc / performances.n;
  performances.fps = Math.round(1000 / avg);
  performances.acc = performances.n = 0;
  if (document.hidden || confortDeVue.q !== 'auto' || fluidite.on || reposDeLEcran.k) return;
  if (avg > 26) {
    performances.fastT = 0;
    if (++performances.slowT >= 2 && performances.pr > 1) {
      performances.pr = Math.max(1, +(performances.pr - 0.25).toFixed(2));
      performances.slowT = 0;
      renderer.setPixelRatio(performances.pr);
      resize();
    }
    if (avg > 40) performances.lowFx = performances.lent = true;
    if (performances.slowT >= 1) performances.demi = true;
  } else if (avg < 18) {
    performances.slowT = 0;
    if (++performances.fastT >= 8 && performances.pr < performances.max) {
      performances.pr = Math.min(performances.max, performances.pr + 0.25);
      performances.fastT = 0;
      renderer.setPixelRatio(performances.pr);
      resize();
    }
  } else {
    performances.slowT = 0;
    performances.fastT = 0;
  }
}
addEventListener('resize', resize);
resize();
const ray = new THREE.Raycaster(),
  ndc = new THREE.Vector2(),
  hitSphere = new THREE.Sphere(new V3(), R * 1.03);
function pickDir(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (plongee.on && plongee.k > 0.6) return plongee.choisir();
  if (vieNocturne.on && vieNocturne.k > 0.6) return rsPick();
  const hit = ray.ray.intersectSphere(hitSphere, new V3());
  if (relief.on) {
    const m = mtPick();
    if (m) return m;
  }
  return hit ? hit.normalize() : null;
}
const ptrs = new Map();
let drag = 0,
  pinch = 0,
  touchAim = false;
/* v34 : maintenir le clic ou le doigt règle la taille du cercle (et ralentit le temps) */
let charge = null,
  gestR = null;
const CH_DELAY = 0.18,
  CH_GROW = 1.8,
  R_MIN = 0.014,
  R_MAX = 0.46,
  R_SNAP = 0.045;
const chargeOn = () => !!(charge && (performance.now() - charge.t0) / 1000 > CH_DELAY);
const chargeR = () => {
  const h = (performance.now() - charge.t0) / 1000 - CH_DELAY,
    k = clamp(h / CH_GROW, 0, 1);
  return R_MIN + (R_MAX - R_MIN) * Math.pow(k, 1.8);
};
/* petit cercle de bénédiction : il se cale sur l'animal le plus proche */
function snapP(p, r) {
  let best = null,
    bd = Math.cos(r + 0.025);
  for (const e of [...moutons, ...loups, ...chiens]) {
    if (Animal.estMort(e) || e.gone) continue;
    const d = e.p.dot(p);
    if (d > bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
const killK = r => Math.min(1, r / 0.12);
const gestTool = id => id === 'bless' || id === 'bolt';
const gestCost = (t, r) => (gestTool(t.id) ? Math.max(1, Math.round(t.c * (0.3 + 0.7 * Math.pow(r / t.r, 1.5)))) : t.c);
const curR = t => (gestTool(t.id) && chargeOn() ? chargeR() : t.quick || t.r);
const slowNow = () => slowmo || chargeOn();
let autoSlow = false; /* ralenti divin allumé par le maintien : on l'éteint au relâchement */
function endAutoSlow() {
  if (autoSlow) {
    autoSlow = false;
    if (slowmo) setSlow(false);
  }
}
canvas.addEventListener('pointerdown', e => {
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (err) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drag = 0;
  confortDeVue.vx = confortDeVue.vy = 0;
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch = Math.hypot(a.x - b.x, a.y - b.y);
    touchAim = false;
    hoverP = null;
    priseDeVue.deux();
  } else if (e.pointerType !== 'mouse') {
    touchAim = true;
    hoverP = pickDir(e.clientX, e.clientY);
    mouseX = e.clientX;
    mouseY = e.clientY;
  }
  charge =
    ptrs.size === 1 && gestTool(outil) && (e.pointerType !== 'mouse' || e.button === 0) && commence
      ? { t0: performance.now(), pid: e.pointerId }
      : null;
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') {
    hoverP = pickDir(e.clientX, e.clientY);
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (kbdMode) setKbd(false);
  }
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  if (ptrs.size === 2) {
    p.x = e.clientX;
    p.y = e.clientY;
    const [a, b] = [...ptrs.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y);
    plongee.mx = (a.x + b.x) / 2;
    plongee.my = (a.y + b.y) / 2;
    if (pinch) confortDeVue.rapprocher(pinch / d);
    pinch = d;
    drag = 99;
    priseDeVue.pivoter();
    return;
  }
  drag += Math.abs(dx) + Math.abs(dy);
  const thr = charge ? 16 : e.pointerType === 'mouse' ? 6 : 10;
  if (drag > thr && charge) {
    charge = null;
    endAutoSlow();
  }
  if (touchAim && drag > thr) {
    touchAim = false;
    hoverP = null;
  }
  if (drag > thr && (e.buttons & 2 || (e.shiftKey && e.pointerType === 'mouse'))) {
    priseDeVue.tourner(p, e);
    p.x = e.clientX;
    p.y = e.clientY;
    return;
  }
  if (drag > thr) {
    const k = (0.004 * positionDeVue.d) / 26;
    camRot(dx * k, dy * k);
    if (enContemplation()) {
      const t = performance.now(),
        h = Math.max(0.008, (t - (confortDeVue.lt || 0)) / 1000);
      confortDeVue.lt = t;
      confortDeVue.drag = 1;
      anneeEntiere.main();
      if (confortDeVue.fol) Regard.suivre(null);
      if (h < 0.12) {
        confortDeVue.vx += ((dx * k) / h - confortDeVue.vx) * 0.4;
        confortDeVue.vy += ((dy * k) / h - confortDeVue.vy) * 0.4;
      } else confortDeVue.vx = confortDeVue.vy = 0;
    }
    p.x = e.clientX;
    p.y = e.clientY;
  }
});
const up = e => {
  const had = ptrs.has(e.pointerId);
  ptrs.delete(e.pointerId);
  confortDeVue.drag = 0;
  if (performance.now() - (confortDeVue.lt || 0) > 90 || e.type === 'pointercancel' || pinch) confortDeVue.vx = confortDeVue.vy = 0;
  else {
    confortDeVue.vx = clamp(confortDeVue.vx, -2.2, 2.2);
    confortDeVue.vy = clamp(confortDeVue.vy, -2.2, 2.2);
  }
  if (ptrs.size < 2) pinch = 0;
  priseDeVue.finir();
  if (e.button === 2 && e.pointerType === 'mouse') {
    charge = null;
    return;
  }
  const wasTouch = touchAim;
  if (e.pointerType !== 'mouse') {
    touchAim = false;
    hoverP = null;
  }
  const ch = charge && charge.pid === e.pointerId ? charge : null;
  charge = null;
  if (!had || drag > (ch ? 16 : e.pointerType === 'mouse' ? 6 : 10) || e.type === 'pointercancel') {
    if (ch) endAutoSlow();
    return;
  }
  if (ch && (performance.now() - ch.t0) / 1000 > CH_DELAY) {
    charge = ch;
    gestR = chargeR();
    charge = null;
  }
  try {
    act(pickDir(e.clientX, e.clientY), wasTouch || e.pointerType !== 'mouse', e.clientX, e.clientY);
  } finally {
    gestR = null;
    if (ch) endAutoSlow();
  }
};
let aimLast = null;
