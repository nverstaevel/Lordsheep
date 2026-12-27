/* ================= v165 : les démarches =================
   On reconnaît une bête de loin à sa façon de marcher : l'ours roule des épaules, le cerf rebondit, le renard glisse, la laie trottine, le loup avance la tête basse.
   a : longueur du pas ; n : la tête qui salue ; s : le roulis ; t : le tangage ; b : le rebond ; bas : tête portée basse ; gt, gb : tangage et envol au galop ; ar : comment on s'arrête */
class Demarches {
  on = 1;
  st = { departs: 0, arrets: 0 };

  /* après le poids du corps : la signature de l'espèce, puis les départs et les arrêts */
  avancer(e, r, rdt, leg) {
    const P = r.dm_P;
    if (!this.on || !P || !(rdt > 0) || rdt > 0.3) return;
    const sp = r.sp0 || 0,
      k = clamp(r.a / 0.45, 0, 1) * (1 - Math.min(1, r.f * 1.5)),
      w = k * (1 - r.g),
      g = r.g * k,
      ph = r.ph;
    _roul += P.s * Math.sin(ph) * w;
    _tilt += P.t * Math.sin(2 * ph + 0.8) * w + P.gt * Math.sin(ph) * g;
    /* à l'affût, le ventre au ras de l'herbe : une épaule monte quand l'autre descend, la tête ne bouge pas */
    if (r.f > 0.2 && r.f < 0.7 && r.a > 0.02) {
      const u = Math.min(1, r.a * 4);
      _roul += 0.075 * Math.sin(ph) * u;
      _tilt += 0.05 * u;
      this.st.affuts = (this.st.affuts || 0) + rdt;
    }
    r.dm_n = P.n * Math.sin(2 * ph) * w + P.bas * w + 0.5 * P.gt * Math.sin(ph + 2.4) * g;
    let l = leg * (P.b * Math.abs(Math.sin(ph)) * w + P.gb * Math.max(0, Math.sin(ph + 1.1)) * g);
    /* on s'élance d'un ressort ; on s'arrête comme on est fait */
    const vite = r.dm_v || 0;
    r.dm_v = Math.max(sp, vite - rdt * 1.6);
    if (sp < 0.02) r.dm_r = (r.dm_r || 0) + rdt;
    else {
      if (r.dm_r > 1.2 && sp > 0.12 && !(r.dm_t > 0)) {
        r.dm_t = 0.34;
        this.st.departs++;
      }
      r.dm_r = 0;
    }
    if (P.ar && vite > 0.5 && sp < 0.1 && !(r.dm_i > 0) && !r.dm_z) {
      r.dm_i = P.ar === 'guet' ? 1.6 : 0.7;
      r.dm_z = 1;
      this.st.arrets++;
    }
    if (sp > 0.3) r.dm_z = 0;
    if (r.dm_t > 0) {
      r.dm_t -= rdt;
      const u = Math.sin(Math.PI * clamp(r.dm_t / 0.34, 0, 1));
      l -= leg * 0.09 * u;
      _tilt -= 0.07 * u;
    }
    if (r.dm_i > 0) {
      const T = P.ar === 'guet' ? 1.6 : 0.7,
        x = clamp(1 - r.dm_i / T, 0, 1);
      r.dm_i -= rdt;
      if (sp > 0.15) r.dm_i = 0;
      if (P.ar === 'guet') {
        const u = x < 0.15 ? x / 0.15 : 1 - THREE.MathUtils.smoothstep(x, 0.7, 1);
        r.dm_n -= 0.42 * u;
        _tilt -= 0.05 * u;
      } else {
        const u = Math.exp(-x * 3) * Math.sin(x * 11);
        _tilt += (P.ar === 'lourd' ? 0.13 : 0.08) * u;
        if (P.ar === 'butte') l += leg * 0.12 * Math.abs(u);
      }
    }
    r.dm_l = l;
  }
}
const demarches = new Demarches();
for (const [m, a, n, s, t, b, bas, gt, gb, ar] of [
  [z2Sheep, 0.8, 0.06, 0.025, 0.02, 0.08, 0.02, 0.1, 0.3, 'butte'],
  [z2Wolf, 1.12, 0.03, 0.02, 0.008, 0.03, 0.2, 0.1, 0.22, 'glisse'],
  [czDeerM, 1.05, 0.1, 0.012, 0.018, 0.05, -0.06, 0.08, 0, 'guet'],
  [z2Fox, 0.92, 0.02, 0.012, 0.006, 0.02, 0.16, 0.12, 0.16, 'glisse'],
  [z2Bear, 1.15, 0.11, 0.085, 0.02, 0.02, 0.12, 0.1, 0.12, 'lourd'],
  [z3Sow, 0.72, 0.07, 0.035, 0.025, 0.07, 0.1, 0.1, 0.2, 'lourd'],
  [z3Piglet, 0.78, 0.05, 0.03, 0.03, 0.14, 0, 0.14, 0.2, 'butte'],
  [czCamelM, 1, 0.09, 0, 0.02, 0, 0, 0, 0, 'lourd'],
  [alLyM, 1.15, 0.02, 0.05, 0.006, 0.015, 0.14, 0.13, 0.25, 'guet'],
  [eaIbM, 0.9, 0.04, 0.015, 0.02, 0.08, 0, 0.12, 0.25, 'guet'],
  [z2Hog, 0.7, 0.03, 0.05, 0.01, 0.05, 0.1, 0, 0, '']
])
  m.dmar = { a, n, s, t, b, bas, gt, gb, ar };

function dmPut(m, r) {
  r.dm_P = m.dmar;
  const l = r.dm_l;
  if (!l) return;
  const E = _zM.elements;
  _gjV.set(E[12], E[13], E[14]).normalize();
  E[12] += _gjV.x * l;
  E[13] += _gjV.y * l;
  E[14] += _gjV.z * l;
}
