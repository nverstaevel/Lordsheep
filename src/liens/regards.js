/* ================= v143 : les regards =================
   Quelqu'un court, crie ou passe au-dessus : les têtes se tournent, les plus proches d'abord, chacune à son heure, puis on reprend ce qu'on faisait. Et qui marche regarde où il va avant d'y tourner. */
class Regards extends Systeme {
  L = [];
  n = 0;
  st = { vus: 0, tetes: 0 };

  constructor() {
    super('RGA');
  }

  recommencer() {
    this.L = [];
  }

  vivre() {
    const E = betes.eagle;
    if (E && E.p && E.p.isVector3 && positionDeVue.d < 21) this.poserEn(E.p, 0.75, E, 2);
  }

  /* un sujet d'attention : où (vecteur vivant), de quel poids, par qui */
  poserEn(p, w, src, dur = 1.6) {
    if (!p || !enContemplation() || relief.play || positionDeVue.d > 21 || p.dot(contemplation.vc) < 0.86) return;
    const t = souffleVivant.value;
    for (const f of this.L)
      if (f.src && f.src === src && t < f.t + f.d) {
        if (t > f.t + f.d * 0.6) f.d += 0.7;
        f.w = Math.max(f.w, w);
        return;
      }
    this.L = this.L.filter(f => t < f.t + f.d + 2.5);
    if (this.L.length > 15) this.L.shift();
    this.L.push({ p, w, src, t, d: dur, n: ++this.n });
    this.st.vus++;
  }

  /* ce qu'une bête regarde, revu quatre fois par seconde : angle du cou, ou rien */
  voit(e, r, p, h) {
    const t = souffleVivant.value;
    if (!this.L.length || !h) {
      r.ra = null;
      return null;
    }
    if (t > (r.raT || 0)) {
      r.raT = t + 0.22 + 0.1 * Math.random();
      let b = 0,
        o = null;
      for (const f of this.L) {
        if (f.pour ? f.pour !== e : f.src === e || f.p === p) continue;
        const a = Math.acos(clamp(f.p.dot(p), -1, 1)),
          po = 0.1 + 0.17 * f.w;
        if (a > po || a < 0.004) continue;
        const k = (Math.sin(f.n * 12.9 + (r.ph || e.ph || 0) * 7.3) + 1) / 2;
        /* les sons vont vite, l'attention moins : on réagit de proche en proche */ const t0 = f.t + 0.12 + a * 5 + 0.55 * k;
        if (t < t0 || t > f.t + f.d + 0.5 + 1.4 * k) continue;
        if (k > 0.5 + f.w * 0.7) continue;
        const s = f.w * (1 - (0.6 * a) / po);
        if (s > b) {
          b = s;
          o = f;
        }
      }
      if (o && (!r.ra || r.ra.f !== o)) {
        this.st.tetes++;
        r.ra = { f: o };
      } else if (!o) r.ra = null;
    }
    if (!r.ra) return null;
    _raA.copy(r.ra.f.p).addScaledVector(p, -r.ra.f.p.dot(p));
    if (_raA.lengthSq() < 1e-7) return null;
    _raB.crossVectors(p, h);
    const a = Math.atan2(_raA.dot(_raB), _raA.dot(h));
    if (Math.abs(a) > 2.5) return null;
    return clamp(a, -1.2, 1.2);
  }
}
const regards = new Regards();
const _raA = new V3(),
  _raB = new V3();

/* le cou devance le virage */
function rgaTour(r, p, h, rdt) {
  const o = r.hh || (r.hh = h.clone());
  _raB.crossVectors(p, o);
  const a = Math.atan2(h.dot(_raB), h.dot(o));
  o.copy(h);
  r.tv = (r.tv || 0) + ((rdt > 0 && Math.abs(a) < 0.6 ? a / rdt : 0) - (r.tv || 0)) * Math.min(1, rdt * 5);
  return clamp(r.tv * 0.3, -0.55, 0.55);
}
regards.brancher();
