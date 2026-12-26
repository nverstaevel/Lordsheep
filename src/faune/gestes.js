/* ================= v116 : les gestes =================
   Le corps a un poids. Il s'élance et se retient, il penche dans le virage, la tête part avant lui, et l'on piétine pour se retourner. Un éléphant ne pivote pas comme un lapin. */
class GestesDuQuotidien extends Systeme {
  on = 1;
  t = 0;

  constructor() {
    super('GSG');
  }

  vivre(dt) {
    this.t += dt;
    /* qui n'avance pas ne marche pas */ for (const L of [betes.hogs, bordDeMer.H, savane.G ? savane.G.M : null, betes.flock])
      if (L)
        for (const o of L) {
          if (!o.gsP) {
            o.gsP = o.p.clone();
            o.gsI = 0;
          }
          if (o.gsP.distanceToSquared(o.p) > 1e-11) {
            o.gsP.copy(o.p);
            o.gsI = 0;
          } else if ((o.gsI += dt) > 0.3 && o.moving) o.moving = 0;
        }
  }

  toucher() {
    return false;
  }

  /* un pas vers un but : on se tourne d'abord, on prend de l'élan, on ralentit en arrivant */
  avancer(m, dir, d, v, dt) {
    if (m.vag > 0) v = m.pasDuVieux(v);
    v = LePoids.cote(m, v);
    if (!this.on || !m.h) return v;
    if (this.t - (m.gsT ?? -9) > 0.3) m.gsA = 0.15;
    m.gsT = this.t;
    m.gsA = Math.min(1, m.gsA + dt * LePoids.elan(m));
    const c = m.h.dot(dir);
    return v * m.gsA * (c < 0.2 ? 0.16 : 0.16 + 0.84 * Math.min(1, (c - 0.2) / 0.6)) * clamp(0.35 + d / (v * 0.8), 0, 1);
  }

  /* par-dessus la foulée : élan, virage, regard, piétinement, et le poids qui passe d'une patte à l'autre */
  corps(e, r, rdt, leg, q) {
    if (!this.on || !(rdt > 0) || rdt > 0.2) return;
    const now = this.t,
      h = e.head && e.head._s ? e.head._s.v : e.vh || e.head || e.h;
    if (e.head && !e.head.tv) e.head.tv = clamp(1.5 / Math.sqrt(Math.max(0.02, leg)), 2, 8);
    const v = r.sp0 / Math.max(0.05, leg),
      s1 = (r.v1 = (r.v1 ?? v) + (v - (r.v1 ?? v)) * Math.min(1, rdt * 7)),
      s2 = (r.v2 = (r.v2 ?? v) + (v - (r.v2 ?? v)) * Math.min(1, rdt * 2.2));
    if (!(r.eb > 0)) _roul = 0;
    let w = 0;
    if (h) {
      if (!r.hv) r.hv = h.clone();
      _gsA.crossVectors(r.hv, h);
      w = clamp(Math.asin(clamp(_gsA.dot(e.vp), -1, 1)) / rdt, -5, 5);
      r.hv.copy(h);
    }
    r.w = (r.w || 0) + (w - (r.w || 0)) * Math.min(1, rdt * 8);
    const deb = 1 - Math.min(1, r.f * 1.6),
      pf = r.f - (r.pf ?? r.f);
    r.pf = r.f;
    r.vf = (r.vf || 0) + (pf / rdt - (r.vf || 0)) * Math.min(1, rdt * 6);
    /* l'élan se lit dans l'assiette : on se cabre à peine en partant, on pique du nez en s'arrêtant */
    _tilt += clamp((s2 - s1) * 0.085, -0.11, 0.13) * deb;
    /* se coucher : l'avant d'abord ; se lever : l'arrière d'abord */
    _tilt += clamp(Math.abs(r.vf) * 0.3, 0, 0.22) * (q.as ? 0 : 1);
    /* dans le virage on penche, et la tête regarde déjà où l'on va */
    _roul += clamp(-r.w * Math.min(1.4, s1) * 0.055, -0.16, 0.16) * deb;
    r.y = clamp(r.y + clamp(r.w * 0.5, -0.7, 0.7) * rdt * 7, -1.4, 1.4);
    /* tourner sur place, c'est faire des petits pas */
    const pv = Math.min(1, Math.abs(r.w) * 0.5) * deb;
    if (pv > 0.06 && r.a < 0.34) {
      r.a += (0.34 * pv - r.a) * Math.min(1, rdt * 9) * (r.a < 0.34 * pv ? 1 : 0);
      r.ph += Math.abs(r.w) * rdt * 2.4;
    }
    /* debout, immobile : le poids change de côté, sans hâte */
    if (r.a < 0.06 && r.f < 0.1 && !r.et && !(r.eb > 0)) {
      const x = now * 0.23 + (r.ps ?? (r.ps = Math.random() * 9)),
        n = Math.floor(x),
        k = x - n,
        a = Math.sin(n * 12.9) * 0.022,
        b = Math.sin((n + 1) * 12.9) * 0.022,
        m = clamp((k - 0.75) * 4, 0, 1);
      _roul += a + (b - a) * m * m * (3 - 2 * m);
    }
  }
}
var gestesDuQuotidien = new GestesDuQuotidien();
const _gsA = new V3(),
  _gsB = new V3();

gestesDuQuotidien.brancher();
