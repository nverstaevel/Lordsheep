/* ================= v165 : les démarches =================
   On reconnaît une bête de loin à sa façon de marcher : l'ours roule des épaules, le cerf rebondit, le renard glisse, la laie trottine, le loup avance la tête basse.
   a : longueur du pas ; n : la tête qui salue ; s : le roulis ; t : le tangage ; b : le rebond ; bas : tête portée basse ; gt, gb : tangage et envol au galop ; ar : comment on s'arrête */
class Demarches {
  on = 1;
  st = { departs: 0, arrets: 0 };

  /* après le poids du corps : la signature de l'espèce, puis les départs et les arrêts */
  avancer(e, r, rdt, leg) { const P = r.dm_P; if (!this.on || !P || !(rdt > 0) || rdt > .3) return; const sp = r.sp0 || 0, k = clamp(r.a / .45, 0, 1) * (1 - Math.min(1, r.f * 1.5)), w = k * (1 - r.g), g = r.g * k, ph = r.ph;
  _roul += P.s * Math.sin(ph) * w; _tilt += P.t * Math.sin(2 * ph + .8) * w + P.gt * Math.sin(ph) * g; r.dm_n = P.n * Math.sin(2 * ph) * w + P.bas * w + .5 * P.gt * Math.sin(ph + 2.4) * g; let l = leg * (P.b * Math.abs(Math.sin(ph)) * w + P.gb * Math.max(0, Math.sin(ph + 1.1)) * g);
  /* on s'élance d'un ressort ; on s'arrête comme on est fait */
  const vite = r.dm_v || 0; r.dm_v = Math.max(sp, vite - rdt * 1.6); if (sp < .02) r.dm_r = (r.dm_r || 0) + rdt; else { if (r.dm_r > 1.2 && sp > .12 && !(r.dm_t > 0)) { r.dm_t = .34; this.st.departs++; } r.dm_r = 0; }
  if (P.ar && vite > .5 && sp < .1 && !(r.dm_i > 0) && !r.dm_z) { r.dm_i = P.ar === 'guet' ? 1.6 : .7; r.dm_z = 1; this.st.arrets++; } if (sp > .3) r.dm_z = 0;
  if (r.dm_t > 0) { r.dm_t -= rdt; const u = Math.sin(Math.PI * clamp(r.dm_t / .34, 0, 1)); l -= leg * .09 * u; _tilt -= .07 * u; }
  if (r.dm_i > 0) { const T = P.ar === 'guet' ? 1.6 : .7, x = clamp(1 - r.dm_i / T, 0, 1); r.dm_i -= rdt; if (sp > .15) r.dm_i = 0; if (P.ar === 'guet') { const u = x < .15 ? x / .15 : 1 - THREE.MathUtils.smoothstep(x, .7, 1); r.dm_n -= .42 * u; _tilt -= .05 * u; } else { const u = Math.exp(-x * 3) * Math.sin(x * 11); _tilt += (P.ar === 'lourd' ? .13 : .08) * u; if (P.ar === 'butte') l += leg * .12 * Math.abs(u); } }
  r.dm_l = l; }
}
const demarches = new Demarches();
for (const [m, a, n, s, t, b, bas, gt, gb, ar] of [[z2Sheep, .8, .06, .025, .02, .08, .02, .1, .3, 'butte'], [z2Wolf, 1.12, .03, .02, .008, .03, .2, .1, .22, 'glisse'], [czDeerM, 1.05, .1, .012, .018, .05, -.06, .08, 0, 'guet'], [z2Fox, .92, .02, .012, .006, .02, .16, .12, .16, 'glisse'], [z2Bear, 1.15, .11, .085, .02, .02, .12, .1, .12, 'lourd'], [z3Sow, .72, .07, .035, .025, .07, .1, .1, .2, 'lourd'], [z3Piglet, .78, .05, .03, .03, .14, 0, .14, .2, 'butte'], [czCamelM, 1, .09, 0, .02, 0, 0, 0, 0, 'lourd'], [alLyM, 1.15, .02, .05, .006, .015, .14, .13, .25, 'guet'], [eaIbM, .9, .04, .015, .02, .08, 0, .12, .25, 'guet'], [z2Hog, .7, .03, .05, .01, .05, .1, 0, 0, '']]) m.dmar = { a, n, s, t, b, bas, gt, gb, ar };
 
function dmPut(m, r) { r.dm_P = m.dmar; const l = r.dm_l; if (!l) return; const E = _zM.elements; _gjV.set(E[12], E[13], E[14]).normalize(); E[12] += _gjV.x * l; E[13] += _gjV.y * l; E[14] += _gjV.z * l; }
