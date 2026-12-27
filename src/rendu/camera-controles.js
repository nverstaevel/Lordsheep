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
}
/* ---------- aller d'un lieu à l'autre : on s'élève un peu, on voit le chemin, on redescend ---------- */
class VoyageDeVue {
  pas = new Amorti();
  vol = new Amorti();
  haut = 0;
  loin = 0;

  avancer(rdt) {
    if (positionDeVue.tth === null) {
      this.loin = 0;
      this.pas.arreter();
    }
    const but = positionDeVue.d < 22 && !plongee.on && !vieNocturne.on ? clamp((this.loin - 0.3) * 6, 0, 6) : 0;
    if (but || this.haut) {
      this.haut = this.vol.vers(this.haut, but, but > this.haut ? 1.1 : 1.6, rdt);
      if (!but && this.haut < 0.005) {
        this.haut = 0;
        this.vol.arreter();
      }
    }
  }
}
const voyageDeVue = new VoyageDeVue();

function avancerLaCamera(rdt) {
  if (window.__camHook) return window.__camHook(camera);

  priseDeVue.dessiner(rdt);

  if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
  if (positionDeVue.tth !== null) {
    if (!positionDeVue.tp)
      positionDeVue.tp = new V3(
        Math.sin(positionDeVue.tph) * Math.cos(positionDeVue.tth),
        Math.cos(positionDeVue.tph),
        Math.sin(positionDeVue.tph) * Math.sin(positionDeVue.tth)
      );
    const a = Math.acos(clamp(faceAuCiel.dot(positionDeVue.tp), -1, 1));
    voyageDeVue.loin = a;
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, positionDeVue.tp);
      if (_ca.lengthSq() < 1e-10) _ca.copy(nordDeLaVue);
      _ca.normalize();
      _cqq.setFromAxisAngle(_ca, a - voyageDeVue.pas.vers(a, 0, 0.75 + 0.55 * Math.min(1.6, a), rdt));
      faceAuCiel.applyQuaternion(_cqq).normalize();
      nordDeLaVue.applyQuaternion(_cqq);
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    }
    Regard.relireLesAngles();
    if (a < 0.002) {
      positionDeVue.tth = null;
      positionDeVue.tp = null;
    }
  }
  voyageDeVue.avancer(rdt);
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
  const d = positionDeVue.d + relief.lift + voyageDeVue.haut,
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
function surveillerLaCadence(ms) {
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
    }
    if (avg > 40) performances.lowFx = performances.lent = true;
    if (performances.slowT >= 1) performances.demi = true;
  } else if (avg < 18) {
    performances.slowT = 0;
    if (++performances.fastT >= 8 && performances.pr < performances.max) {
      performances.pr = Math.min(performances.max, performances.pr + 0.25);
      performances.fastT = 0;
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
  pinch = 0;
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
    priseDeVue.deux();
  }
});
canvas.addEventListener('pointermove', e => {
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
  const thr = e.pointerType === 'mouse' ? 6 : 10;
  if (drag > thr && (e.buttons & 2 || (e.shiftKey && e.pointerType === 'mouse'))) {
    priseDeVue.tourner(p, e);
    p.x = e.clientX;
    p.y = e.clientY;
    return;
  }
  if (drag > thr) {
    const k = (0.004 * positionDeVue.d) / 26;
    camRot(dx * k, dy * k);
    {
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
  if (e.button === 2 && e.pointerType === 'mouse') return;
  if (!had || drag > (e.pointerType === 'mouse' ? 6 : 10) || e.type === 'pointercancel') return;
  act(pickDir(e.clientX, e.clientY), e.pointerType !== 'mouse', e.clientX, e.clientY);
};
