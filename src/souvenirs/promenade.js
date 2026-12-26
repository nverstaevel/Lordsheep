/* ================= v154 : la promenade =================
   Quand on pose les mains, la planète se montre toute seule. La caméra marche au pas de la ballade : un plan dure une phrase de musique, elle change de pas sur le premier temps.
   Marcher d'un lieu au voisin, s'approcher, tourner autour, monter voir de haut, redescendre. Elle se souvient d'où elle est passée et préfère les chemins neufs. */
class Promenade extends Systeme {
  on = 0;
  pl = null;
  n = 0;
  H = [];
  T = 2.2;
  bar = -1;
  ph = 0;
  vu = 0;
  st = {};
  tg = null;
  w = 0;
  gir = 0;
  cl = 0;
  im = 0;

  constructor() {
    super('PMD');
  }

  recommencer() {
    this.arreter();
    this.H = [];
    this.st = {};
    this.n = 0;
  }

  dessiner() {
    if (this.on && (contemplation.idle < 12 || !contemplation.balade)) this.arreter();
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (caracteres.vus['pm' + k] > caracteres.t - 200) return;
    caracteres.vus['pm' + k] = caracteres.t;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* la musique donne la mesure ; sans musique, la promenade compte dans sa tête */
  battement(bar, T) {
    this.bar = bar;
    this.im = 0;
    if (T > 0.8 && T < 6) this.T += (T - this.T) * 0.5;
    const x = this.ph - Math.round(this.ph);
    this.rec = -x;
  }

  /* où aller : pas trop loin, pas deux fois de suite, et ce qui vit d'abord */
  lieu() {
    const L = contemplation.signaler();
    let b = null,
      bs = -1;
    for (const o of L) {
      if (!o.p || !(o.w > 0)) continue;
      const a = Sphere.distance(faceAuCiel, o.p);
      if (a < 0.02 && L.length > 3) continue;
      const v = this.H.filter(h => h.k === o.k).length,
        lieu = this.H.some(h => h.p.dot(o.p) > 0.99),
        s = Math.pow(o.w, 0.6) * Math.exp(-Math.abs(a - 0.35) / 0.75) * Math.pow(0.35, v) * (lieu ? 0.3 : 1) * rnd(0.6, 1.4);
      if (s > bs) {
        bs = s;
        b = o;
      }
    }
    return b;
  }

  /* une phrase, un plan */
  plan() {
    const o = this,
      was = o.pl && o.pl.k;
    let k;
    o.n++;
    if (!was || (was === 'ronde' && o.n % 7 !== 6) || was === 'envol') k = 'marche';
    else if (was === 'marche') k = Math.random() < 0.5 ? 'approche' : 'ronde';
    else if (was === 'approche') k = 'ronde';
    else k = 'envol';
    const P = {
      k,
      u: 0,
      a0: 0,
      d0: positionDeVue.d,
      s: Math.random() < 0.5 ? 1 : -1,
      q0: faceAuCiel.clone(),
      n0: nordDeLaVue.clone(),
      mes: 8
    };
    if (k === 'marche') {
      const g = this.lieu();
      if (!g) {
        P.k = k = 'envol';
      } else {
        o.tg = contemplation.camTg = g;
        contemplation.poiK = g.k;
        contemplation.camD = g.d;
        g.fixed = ['village', 'sunset', 'aurora', 'desert'].includes(g.k);
        if (g.fixed) g.p = g.p.clone();
        o.H.push({ k: g.k, p: g.p.clone() });
        if (o.H.length > 14) o.H.shift();
        const a = Sphere.distance(faceAuCiel, g.p);
        P.mes = clamp(Math.ceil(a / (0.036 * o.T) / 4) * 4, 4, 32);
        P.a0 = a;
        P.haut = clamp(12.8 + a * 5.5, 13.6, 18.5);
      }
    }
    if (k === 'ronde') {
      P.arc = rnd(0.7, 1.35) * P.s;
      P.d1 = clamp(((o.tg && o.tg.d) || 13) - 0.1, 12.3, 15.5);
    }
    if (k === 'approche') {
      P.mes = 4;
      P.d1 = clamp(((o.tg && o.tg.d) || 13) - 1, 12.1, 14.4);
      P.arc = 0.22 * P.s;
    }
    if (k === 'envol') {
      P.d1 = rnd(20, 23.5);
      P.arc = 0.5 * P.s;
      P.mes = 8;
    }
    o.pl = P;
    if (k === 'envol') this.noterVu('pmenvol', faceAuCiel);
    if (k === 'ronde' && o.tg) this.noterVu('pmronde', o.tg.p);
  }

  /* les scènes ne coupent pas un plan : elles prennent leur tour, une fois deux plans finis */
  garder() {
    return this.on && !!this.pl && this.nf < 2;
  }

  arreter() {
    if (!this.on) return;
    this.on = 0;
    this.pl = null;
    this.tg = null;
    this.w = 0;
  }

  cadrer(rdt) {
    const o = this;
    if (enPause || rdt <= 0) return true;
    if (rdt > 0.2) rdt = 0.2;
    if (!o.on) {
      o.on = 1;
      o.w = 0;
      o.pl = null;
      o.t = 0;
      this.noterVu('pmdepart', faceAuCiel);
    }
    o.t += rdt;
    o.im += rdt;
    /* la mesure : on glisse vers celle de la musique, jamais d'à-coup */
    o.ph += rdt / o.T;
    if (o.rec) {
      const c = clamp(o.rec, -rdt * 0.25, rdt * 0.25);
      o.ph += c;
      o.rec -= c;
      if (Math.abs(o.rec) < 0.01) o.rec = 0;
    }
    if (o.pl && o.pl.k !== 'envol' && contemplation.camTg !== o.tg) o.pl = null;
    if (!o.pl) {
      o.nf = 0;
      o.vd = o.w > 0.5 ? clamp(regardPose.dv || 0, -0.75, 0.75) : 0;
      regardPose.dv = 0;
      this.plan();
    }
    const P = o.pl;
    o.w = Math.min(1, o.w + rdt / 3.5);
    P.u = Math.min(1, P.u + rdt / (P.mes * o.T));
    const v = Math.sin(Math.PI * P.u),
      el = v * v * 2; /* départ et arrivée en douceur : l'aire vaut 1 */
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;
    follow = false;
    const tg = o.tg && o.tg.p;
    let gir = 0,
      dv = positionDeVue.d,
      vk = 0.5;
    if (P.k === 'marche' && tg) {
      const a = Sphere.distance(faceAuCiel, tg),
        reste = Math.max(rdt, (1 - P.u) * P.mes * o.T),
        pas = Math.min(a, 0.075 * rdt, P.u < 0.5 ? (P.a0 * el * rdt) / (P.mes * o.T) : a * Math.min(1, (rdt * 2.4) / reste));
      if (a > 1e-4) {
        _ca.crossVectors(faceAuCiel, tg);
        if (_ca.lengthSq() > 1e-10) {
          _ca.normalize();
          _cqq.setFromAxisAngle(_ca, pas);
          faceAuCiel.applyQuaternion(_cqq).normalize();
          nordDeLaVue.applyQuaternion(_cqq);
        }
        if (a > 0.08) {
          /* on regarde où l'on va */ _pmA.copy(tg).addScaledVector(faceAuCiel, -faceAuCiel.dot(tg)).normalize();
          const s = _pmB.crossVectors(nordDeLaVue, _pmA).dot(faceAuCiel),
            c = nordDeLaVue.dot(_pmA),
            an = Math.atan2(s, c);
          gir = clamp(an * 0.22, -0.13, 0.13);
        }
      }
      dv = P.u < 0.55 ? P.haut : o.tg.d + 0.6;
      vk = 0.32;
      if (P.u >= 1 && a > 0.05) P.u = 0.8;
    } else {
      const c = P.k === 'envol' ? null : tg;
      if (c) {
        const a = Sphere.distance(faceAuCiel, c);
        if (a > 1e-4) {
          _ca.crossVectors(faceAuCiel, c);
          if (_ca.lengthSq() > 1e-10) {
            _ca.normalize();
            _cqq.setFromAxisAngle(_ca, Math.min(a, Math.max(0.004, a * 0.7) * rdt, 0.06 * rdt));
            faceAuCiel.applyQuaternion(_cqq).normalize();
            nordDeLaVue.applyQuaternion(_cqq);
          }
        }
      }
      gir = (P.arc * el) / (P.mes * o.T);
      dv = P.d1;
      vk = P.k === 'envol' ? 0.28 : 0.42;
    }
    /* le balancement : un pas à chaque mesure, à peine */
    const m = o.ph * Math.PI;
    gir += 0.009 * Math.cos(m);
    o.gir += (gir - o.gir) * Math.min(1, rdt * 1.4);
    nordDeLaVue.applyAxisAngle(faceAuCiel, o.gir * rdt * o.w);
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    o.vd = (o.vd || 0) + (clamp((dv - positionDeVue.d) * vk, -0.75, 0.75) - (o.vd || 0)) * Math.min(1, rdt * 1.1);
    positionDeVue.d += (o.vd + 0.022 * Math.sin(m * 2)) * rdt * o.w;
    /* le plan est fini : on attend le premier temps d'une phrase pour changer */
    if (P.u >= 1) {
      const f = o.ph % 4;
      if (f < 0.12 || (P.at = (P.at || 0) + rdt) > o.T * 4) {
        if (P.k === 'marche') this.noterVu('pmarrive', faceAuCiel);
        o.nf++;
        this.plan();
      }
    }
    return true;
  }
}
const promenade = new Promenade();

const _pmA = new V3(),
  _pmB = new V3();
promenade.brancher();
