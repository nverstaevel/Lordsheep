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

  nord() {
    this.v = 0;
    this.to = true;
    contemplation.idle = 0;
    if (reduceMotion()) {
      const a = bsAngle();
      if (a !== null) camTw(-a);
      this.to = false;
    }
    announce('Le nord est en haut');
  }

  /* un geste de rotation : le monde suit le doigt (sens horaire positif) */
  geste(da, dt) {
    this.to = false;
    camTw(da);
    contemplation.idle = 0;
    if (dt > 0 && dt < 0.12) this.v += (da / dt - this.v) * 0.4;
    this.lt = performance.now();
  }

  finir() {
    this.v = performance.now() - (this.lt || 0) < 90 ? clamp(this.v, -3, 3) : 0;
  }

  deux() {
    this.a0 = bsPtr();
    this.ac = 0;
    this.dec = 0;
    this.v = 0;
  }

  /* à deux doigts : la rotation ne s'enclenche qu'après 8°, pour ne pas gêner le zoom */
  pivoter() {
    const a = bsPtr(),
      da = bsD(a - this.a0);
    this.a0 = a;
    this.ac += da;
    if (!this.dec) {
      if (Math.abs(this.ac) < 0.14) return;
      this.dec = 1;
      return;
    }
    const t = performance.now(),
      dt = (t - (this.lt || 0)) / 1000;
    this.geste(da, dt);
  }

  /* clic droit, ou Maj : on tourne autour du centre de l'écran */
  tourner(p, e) {
    const cx = innerWidth / 2,
      cy = innerHeight / 2,
      r = Math.hypot(p.x - cx, p.y - cy),
      dt = (performance.now() - (this.lt || 0)) / 1000;
    this.geste(r < 60 ? (e.clientX - p.x) * 0.006 : bsD(Math.atan2(e.clientY - cy, e.clientX - cx) - Math.atan2(p.y - cy, p.x - cx)), dt);
  }

  dessiner(rdt) {
    if (cine) return;
    if (this.to) {
      const a = bsAngle();
      if (a === null || Math.abs(a) < 0.002) {
        if (a !== null) camTw(-a);
        this.to = false;
      } else {
        camTw(-Math.sign(a) * Math.min(Math.abs(a), Math.max(Math.abs(a) * Math.min(1, rdt * 6), rdt * 0.25)));
        contemplation.idle = 0;
      }
    } else if (Math.abs(this.v) > 0.003 && !this.d && ptrs.size < 1) {
      camTw(this.v * rdt);
      this.v *= Math.exp(-rdt * 3.6);
    }
    const a = bsAngle();
    if (a !== null && (this.aff === null || Math.abs(bsD(a - this.aff)) > 0.004)) {
      this.aff = a;
      $('czCmpR').setAttribute('transform', `rotate(${((a * 180) / Math.PI).toFixed(1)})`);
      const n = Math.abs(a) < 0.03;
      if (n !== this.n) {
        this.n = n;
        $('czCmp').classList.toggle('nord', n);
      }
    }
  }
}
const priseDeVue = new PriseDeVue();
const _bsA = new V3(),
  _bsB = new V3();
function camTw(a) {
  if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
  nordDeLaVue.applyAxisAngle(faceAuCiel, a).addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
}
/* l'angle du nord à l'écran, dans le sens des aiguilles d'une montre depuis le haut ; null juste au-dessus d'un pôle */
function bsAngle() {
  if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
  _bsA.set(0, 1, 0).addScaledVector(faceAuCiel, -faceAuCiel.y);
  if (_bsA.lengthSq() < 1e-6) return null;
  _bsB.crossVectors(nordDeLaVue, faceAuCiel);
  return Math.atan2(_bsA.dot(_bsB), _bsA.dot(nordDeLaVue));
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  bsD = a => Math.atan2(Math.sin(a), Math.cos(a));

const bsPtr = () => {
  const [a, b] = [...ptrs.values()];
  return Math.atan2(b.y - a.y, b.x - a.x);
};

{
  const c = $('czCmp'),
    ang = e => {
      const b = c.getBoundingClientRect();
      return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2);
    };
  c.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      c.setPointerCapture(e.pointerId);
    } catch (err) {}
    priseDeVue.d = { a: ang(e), x: e.clientX, y: e.clientY, m: 0 };
    priseDeVue.v = 0;
  });
  c.addEventListener('pointermove', e => {
    const D = priseDeVue.d;
    if (!D) return;
    if (!D.m && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 7) return;
    const a = ang(e);
    if (!D.m) {
      D.m = 1;
      D.a = a;
      return;
    }
    priseDeVue.geste(bsD(a - D.a), (performance.now() - (priseDeVue.lt || 0)) / 1000);
    D.a = a;
  });
  const fin = e => {
    const D = priseDeVue.d;
    priseDeVue.d = null;
    if (!D) return;
    if (D.m) {
      priseDeVue.saute = performance.now();
      priseDeVue.finir();
    } else if (e.type === 'pointercancel') priseDeVue.saute = performance.now();
  };
  c.addEventListener('pointerup', fin);
  c.addEventListener('pointercancel', fin);
  c.addEventListener('click', () => {
    if (performance.now() - (priseDeVue.saute || -1e4) < 300) return;
    priseDeVue.nord();
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
}
addEventListener(
  'keydown',
  e => {
    if (
      douceurDuDoigt.fin ||
      cine ||
      !commence ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest('input,textarea,select,[role=dialog]') ||
      document.querySelector('.czov:not([hidden])')
    )
      return;
    const k = e.key.toLowerCase(),
      sh = e.shiftKey && (k === 'arrowleft' || k === 'arrowright');
    if (sh || (enContemplation() && (k === 'a' || k === 'e'))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      priseDeVue.to = false;
      priseDeVue.v = clamp(priseDeVue.v + (k === 'a' || k === 'arrowleft' ? -0.9 : 0.9), -1.8, 1.8);
      contemplation.idle = 0;
    } else if (k === 'n' && enContemplation()) priseDeVue.nord();
  },
  true
);
function pickEnt(sx, sy, list, px) {
  camN.copy(camera.position).normalize();
  let best = null,
    bd = px * px;
  for (const e of list) {
    if (e.alive === false || e.gone) continue;
    const q = e.vp || e.p;
    if (q.dot(camN) < 0.15) continue;
    pv.copy(q)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(q), 0)) + 0.12 + (e.va || 0))
      .project(camera);
    if (pv.z > 1) continue;
    const x = ((pv.x + 1) / 2) * innerWidth,
      y = ((1 - pv.y) / 2) * innerHeight,
      d = (x - sx) ** 2 + (y - sy) ** 2;
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
const pickPx = touch => (touch ? 50 : 32);
function aimTarget(hp, sx, sy, touch) {
  if (outil === 'look') return pickEnt(sx, sy, lookables(), pickPx(touch));
  if (outil === 'prophet') return pickEnt(sx, sy, moutons, pickPx(touch));
  return null;
}
function toast(txt, x, y, cls = 'ko') {
  uiSnd(/foi/.test(txt) ? 'poor' : 'ko');
  const el = document.createElement('div');
  el.className = 'toast ' + cls;
  el.textContent = txt;
  el.style.left = clamp(x, 110, innerWidth - 110) + 'px';
  el.style.top = clamp(y - 30, 70, innerHeight - 60) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function act(p, touch, sx = innerWidth / 2, sy = innerHeight / 2) {
  if (!p) {
    if (enContemplation() && sgCiel(sx, sy)) return;
    if (enContemplation() && vieNocturne.on && vieNocturne.k >= 1 && !sousLaTerre.on && !plongee.on) leCiel.ciel();
    return;
  }
  if (mode === 'cozy') {
    if (sousLaTerre.on) return sousLaTerre.taper(sx, sy);
    contemplation.toucher(p, touch, sx, sy);
    return;
  }
  const tg = aimTarget(p, sx, sy, touch);
  if (outil === 'prophet' && tg) p = tg.p.clone();
  if (outil === 'look' && tg) {
    if (tg.wolf) uiSnd('wolf');
    else if (!tg.dog && !tg.kind && !tg.house && sortieAudio && sndMode < 2 && sortieAudio.ctx.state === 'running')
      bleat(sortieAudio.ctx.currentTime + 0.01, 0.4, tg.grow < 0.8 ? 1.4 : 1);
    else uiSnd('lock');
    choisi = tg;
    achLook(tg);
    announce(`${tg.name} : ${lookLine(tg)}`);
    uiTick();
    return;
  }
  if (outil === 'look') {
    let best = null,
      bd = Math.cos(touch ? 0.085 : 0.05);
    for (const s of lookables()) {
      const d = s.p.dot(p);
      if (d > bd) {
        bd = d;
        best = s;
      }
    }
    choisi = best;
    achLook(best);
    if (!best) follow = false;
    else announce(`${best.name} : ${lookLine(best)}`);
    uiTick();
  } else {
    const m0 = foi,
      t0 = outil,
      l0 = logs[0];
    apply(outil, p);
    if (foi < m0 && !keepTool && outil === t0) setTool('look', true);
    else if (foi >= m0 && logs[0] && logs[0] !== l0) toast(logs[0].txt, sx, sy);
  }
}
function setKbd(on) {
  kbdMode = on;
  document.body.classList.toggle('kbd', on);
  if (!on) hoverP = null;
  setHint();
}
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('pointerleave', () => {
  hoverP = null;
});
canvas.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    plongee.mx = e.clientX;
    plongee.my = e.clientY;
    confortDeVue.rapprocher(1 + Math.sign(e.deltaY) * 0.08);
  },
  { passive: false }
);
