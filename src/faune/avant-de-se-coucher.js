/* ================= v332 : avant de se coucher =================
   On ne se laisse pas tomber n'importe où. Le loup et le renard tournent sur eux-mêmes et tassent l'herbe ; le mouton et le cerf flairent, grattent, puis se mettent en travers de la pente, dos au vent.
   Dans la neige on se roule en boule ; quand il fait chaud on s'allonge sur le flanc. En se relevant, on secoue ce qui est tombé pendant le sommeil. */
class AvantDeSeCoucher {
  on = 1;
  st = { ronds: 0, flaires: 0, boules: 0, flancs: 0, secoues: 0 };
  static TOURNEURS = new Set(['wolf', 'fox']);

  static espece(e) {
    return e.kind || (betes.wolves.includes(e) ? 'wolf' : betes.foxes.includes(e) ? 'fox' : '');
  }

  /* le cap qui convient : en travers de la pente, et le vent dans le dos s'il souffle */
  static cap(e) {
    const p = e.vp,
      w = 0.016,
      c = _acA.copy(e.h || e.head);
    let m = -9,
      b = null;
    for (let i = 0; i < 8; i++) {
      _acB.copy(c).applyAxisAngle(p, (i * TAU) / 8);
      const a = Planete.altitude(_acC.copy(p).addScaledVector(_acB, w).normalize()),
        z = Planete.altitude(_acC.copy(p).addScaledVector(_acB, -w).normalize()),
        n = -Math.abs(a - z) * 60 + 0.12 * _acB.dot(c);
      if (n > m) {
        m = n;
        b = (b || _acD).copy(_acB);
      }
    }
    return b;
  }

  /* l'angle qui sépare la bête de ce cap */
  static ecart(e, c) {
    const h = e.h || e.head;
    return Math.atan2(e.vp.dot(_acB.crossVectors(h, c)), h.dot(c));
  }

  static tourner(e, a) {
    for (const h of e.h && e.h !== e.head ? [e.h, e.head] : [e.head]) {
      _acB.crossVectors(e.vp, h);
      h.multiplyScalar(Math.cos(a)).addScaledVector(_acB, Math.sin(a)).normalize();
    }
  }

  nuancer(e, r, rdt, q, sp) {
    if (!this.on || r.rn || e.cra || e.cax || !e.head) return q;
    const veut = (q.f || 0) > 0.9;
    if (!veut) {
      if (r.ac && r.ac.dort > 6 && r.f > 0.4 && !r.ac.leve) this.lever(e, r);
      if (r.f < 0.1) r.ac = null;
      return q;
    }
    let o = r.ac;
    if (!o) {
      const loin = positionDeVue.d > 20 || e.vp.dot(contemplation.vc) < 0.93;
      o = r.ac = { t: 0, T: 0, dort: 0, k: '', s: Math.random() < 0.5 ? 1 : -1 };
      if (r.f < 0.1 && !loin && sp < 0.05) {
        const tourne = AvantDeSeCoucher.TOURNEURS.has(AvantDeSeCoucher.espece(e));
        o.k = tourne ? 'rond' : 'flaire';
        o.T = tourne ? rnd(2.6, 4.2) : rnd(1.4, 2.6);
        o.cap = tourne ? null : AvantDeSeCoucher.cap(e).clone();
        this.st[tourne ? 'ronds' : 'flaires']++;
      }
    }
    if (o.t < o.T) {
      o.t += rdt;
      const x = o.t / o.T,
        n = Object.assign({}, q, { f: 0 });
      if (o.k === 'rond') {
        /* deux tours, le nez dans l'herbe, de plus en plus bas */
        AvantDeSeCoucher.tourner(e, o.s * rdt * 3.4 * Math.min(1, (1 - x) * 4));
        n.h = 0.75;
        n.y = 0.45 * o.s;
        n.f = 0.25 * x;
      } else {
        n.h = x < 0.7 ? 1.05 : 0.3;
        n.y = 0.3 * Math.sin(o.t * 3);
        AvantDeSeCoucher.tourner(e, clamp(AvantDeSeCoucher.ecart(e, o.cap), -1, 1) * Math.min(1, rdt * 1.8));
        if (Math.random() < rdt * 1.2 && x > 0.3) lePoids.soulever(e, 0.12, 1);
      }
      return n;
    }
    o.dort += rdt;
    if (r.f < 0.9) return q;
    return this.dormir(e, r, o, q);
  }

  /* couché : en boule dans le froid, sur le flanc dans la chaleur */
  dormir(e, r, o, q) {
    if (o.pose === undefined) {
      const froid = Planete.estEnneige(e.vp) || Planete.estPolaire(e.vp),
        chaud = ecosysteme.si === 1 && !Planete.pleut(e.vp),
        roule = AvantDeSeCoucher.TOURNEURS.has(AvantDeSeCoucher.espece(e));
      o.pose = froid && roule ? 'boule' : chaud && (roule || Math.random() < 0.3) ? 'flanc' : '';
      if (o.pose) this.st[o.pose + 's']++;
    }
    if (!o.pose) return q;
    if (o.pose === 'boule') return Object.assign({}, q, { h: 0.55, y: 1.25 * o.s, tp: -0.5 });
    o.fl = (o.fl || 0) + (0.42 - (o.fl || 0)) * 0.03;
    _roul += o.fl * o.s;
    return Object.assign({}, q, { h: Math.max(q.h || 0, 0.5) });
  }

  lever(e, r) {
    r.ac.leve = 1;
    if (!Planete.estEnneige(e.vp) && !Planete.pleut(e.vp)) return;
    r.eb = 1.3;
    this.st.secoues++;
    if (e.vp.dot(contemplation.vc) > 0.93) lancerGerbe(0, e.vp, LePoids.cequiVole(e.vp), 6, 0.9, 1, 0.7, 0.03, 2.4);
  }
}
const avantDeSeCoucher = new AvantDeSeCoucher();
const _acA = new V3(),
  _acB = new V3(),
  _acC = new V3(),
  _acD = new V3();
