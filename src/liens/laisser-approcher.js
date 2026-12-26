/* ================= v208 : se laisser approcher =================
   Chacun a son caractère envers vous aussi. Restez tranquille : le curieux vient voir, le timide s'écarte si l'on arrive trop vite. Revenez souvent, et l'on finira par vous connaître. */
class Apprivoisement extends Systeme {
  t = 0;
  d = 99;
  ca = 0;
  cd = 6;
  st = {};

  constructor() {
    super('PRI');
  }

  recommencer() {
    this.cd = 6;
    this.ca = 0;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || !enContemplation()) return;
    this.cd -= dt;
    if ((this.t -= dt) > 0) return;
    this.t = 0.5;
    const d = vieNocturne.on ? 12 + vieNocturne.d : positionDeVue.d,
      vif = this.d - d > 0.9 || Math.abs(confortDeVue.vx) + Math.abs(confortDeVue.vy) > 1.1;
    this.d = d;
    this.ca = vif ? 0 : this.ca + 0.5;
    if (d > 14.8 || plongee.on || sousLaTerre.on) return;
    let e = null,
      bd = 0.07;
    for (const x of memoireDePlanete.P.values()) {
      if (!x.me || x.me.mo !== undefined) continue;
      const a = Sphere.distance(x.p, contemplation.vc);
      if (a < bd) {
        bd = a;
        e = x;
      }
    }
    if (!e) return;
    const i = e.me,
      k = i.k,
      n = CAN[i.c],
      v = PRV[n] || 1,
      c = i.cf || 0;
    if (vif) {
      if (v < 1 && c < 0.7 && priOk(k, e)) {
        const x = MOUVEMENTS[k] ? caLance(k, e, 'ecart', {}) || caLance(k, e, 'guette', {}) : cxLance(k, e, 'guette', {});
        if (x) this.noter('priecart', e.p);
      }
      i.cf = Math.max(0, c - 0.02);
      return;
    }
    i.cf = Math.min(1, c + (0.5 * v) / 150);
    if (Math.floor(i.cf * 10) !== Math.floor(c * 10)) memoireDePlanete.sale = 1;
    if (i.cf >= 1 && !i.cv) {
      i.cv = 1;
      memoireDePlanete.sale = 1;
      memoireDePlanete.noter('🤲', `${i.n} vous connaît, maintenant.`, i);
      this.noter('priconnu', e.p);
    }
    if (this.ca > 7 && this.cd <= 0 && v * (0.5 + i.cf) > 0.95 && priOk(k, e)) {
      /* quelques pas vers nous, et ce regard */ const cp = _pi1.copy(camera.position).normalize();
      if (Sphere.distance(cp, e.p) < 0.02) return;
      _pi2.copy(cp).addScaledVector(e.p, -cp.dot(e.p)).normalize();
      const K = MOUVEMENTS[k];
      let x = null;
      if (K) {
        const a = K.d + 0.05,
          q = e.p.clone().multiplyScalar(Math.cos(a)).addScaledVector(_pi2, Math.sin(a)).normalize();
        x = K.ok(e)(q) ? caLance(k, e, 'approche', { o: { p: q }, d: 14 }) : null;
      } else {
        cxTour(e, _pi2.clone(), 0.5);
        x = cxLance(k, e, 'guette', {});
      }
      this.cd = x ? 45 : 8;
      if (x) this.noter('privient', e.p);
    }
  }

  relire(L) {
    for (const o of L) {
      const e = memoireDePlanete.P.get(o.p);
      if (e && e.me && e.me.cv && !o.t.endsWith('vous connaît')) o.t += ' · vous connaît';
    }
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const apprivoisement = new Apprivoisement();
const PRV = {
    curieux: 2,
    joueur: 1.8,
    tendre: 1.6,
    bavard: 1.5,
    gourmand: 1.4,
    distrait: 1.3,
    calme: 1.1,
    patient: 1.1,
    matinal: 1,
    reveur: 1,
    frileux: 0.8,
    tetu: 0.7,
    solitaire: 0.5,
    prudent: 0.4
  },
  _pi1 = new V3(),
  _pi2 = new V3();
const priOk = (k, e) => (MOUVEMENTS[k] ? !e.cra && caLibre(k, e) : MOUVEMENTS_DE_TOUS[k] ? cxLib(k, e) : false);

apprivoisement.brancher();
