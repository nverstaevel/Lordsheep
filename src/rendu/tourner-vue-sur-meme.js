/* ---------- Tourner la vue sur elle-même, et la boussole ----------
   Deux doigts qui pivotent, clic droit ou Maj + glisser, touches A et E (ou Maj + ← →) ; la boussole ramène le nord en haut */
class PriseDeVue {
  an = 0;
  v = 0;
  to = false;
  a0 = 0;
  ac = 0;
  e0 = 1;
  ecart = 1;
  zoome = false;
  pivote = false;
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

  /* deux doigts viennent de se poser : on ne sait pas encore ce qu'ils veulent */
  deux() {
    this.a0 = bsPtr();
    this.ac = 0;
    this.v = 0;
    this.e0 = this.ecart = bsEcart();
    this.zoome = this.pivote = false;
  }

  /* v469 : une main qui écarte les doigts penche toujours un peu, une main qui pivote les écarte un peu. Le premier mouvement franc décide :
     zoom ou rotation, jamais les deux par mégarde. L'autre ne s'ajoute que si on insiste. */
  static FRANC = 12;
  static INSISTE = { angle: 0.6, zoom: 0.4 };

  aDeuxDoigts() {
    const a = bsPtr(),
      e = Math.max(1, bsEcart()),
      da = bsD(a - this.a0),
      f = this.ecart / e;
    this.a0 = a;
    this.ecart = e;
    this.ac += da;
    const ouvre = Math.abs(e - this.e0),
      arc = (Math.abs(this.ac) * e) / 2;
    if (!this.zoome && !this.pivote) {
      if (Math.max(ouvre, arc) < PriseDeVue.FRANC) return;
      if (arc > ouvre) this.pivote = true;
      else this.zoome = true;
      return;
    }
    if (!this.pivote && Math.abs(this.ac) > PriseDeVue.INSISTE.angle) this.pivote = true;
    else if (this.pivote) this.geste(da, (performance.now() - (this.lt || 0)) / 1000);
    if (!this.zoome && Math.abs(Math.log(e / this.e0)) > PriseDeVue.INSISTE.zoom) this.zoome = true;
    else if (this.zoome) confortDeVue.rapprocher(f);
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

const reduceMotion = () => pourTous.mouvementsDoux(),
  bsD = a => Math.atan2(Math.sin(a), Math.cos(a));

const bsPtr = () => {
  const [a, b] = [...ptrs.values()];
  return Math.atan2(b.y - a.y, b.x - a.x);
};

const bsEcart = () => {
  const [a, b] = [...ptrs.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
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
    if (sh || k === 'a' || k === 'e') {
      e.preventDefault();
      e.stopImmediatePropagation();
      priseDeVue.to = false;
      priseDeVue.v = clamp(priseDeVue.v + (k === 'a' || k === 'arrowleft' ? -0.9 : 0.9), -1.8, 1.8);
      contemplation.idle = 0;
    } else if (k === 'n') priseDeVue.nord();
  },
  true
);
function act(p, touch, sx = innerWidth / 2, sy = innerHeight / 2) {
  if (!p) {
    if (toucherLeCiel(sx, sy)) return;
    if (vieNocturne.on && vieNocturne.k >= 1 && !plongee.on) leCiel.ciel();
    return;
  }

  contemplation.toucher(p, touch, sx, sy);
}

canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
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
