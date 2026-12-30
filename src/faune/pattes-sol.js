/* ================= v120 : les pattes au sol =================
   Ce qui avance pousse sur le sol ; ce qui se pose, freine d'abord. */

/* ---------- le vol : on se jette, on plane, on freine ---------- */
var _osV = null;
function osTag(o) {
  o.p._v = o;
  if (o.vp) o.vp._v = o;
  if (o.u >= 1) o.uT = gestesDuQuotidien.t;
}
function osPiq(V) {
  if (V.u < 1) {
    const T = V.T || 1,
      a = Math.min(0.3, 0.32 / T),
      b = 1 - Math.min(0.34, 0.42 / T),
      u = V.u;
    return u < a
      ? -0.42 * Math.sin(Math.PI * Math.min(1, (u / a) * 0.75 + 0.25))
      : u > b
        ? -0.6 * Math.sin(Math.PI * Math.min(1, ((u - b) / (1 - b)) * 0.8))
        : clamp((V.ya || 0) - (V.yb || 0), -1, 1) * 0.12;
  }
  const t = gestesDuQuotidien.t - (V.uT ?? -9);
  return t < 0.7 ? 0.2 * Math.exp(-t * 6) * Math.cos(t * 17) : 0;
}
/* le battement : fort au départ et à l'arrivée, des ailes tendues au milieu des longs trajets */
function osBat(V, bat) {
  if (!V || !(V.u < 1)) return bat;
  const T = V.T || 1,
    a = 0.5 / T,
    b = 1 - 0.5 / T,
    u = V.u;
  if (u < a || u > b) return clamp(bat * 1.35, -1.2, 1.2);
  if (T < 1.3) return bat;
  const g = clamp(Math.sin(((u - a) / (b - a)) * Math.PI * Math.max(1, Math.round(T * 0.7)) * 2) * 2.2 + 0.5, 0, 1);
  return bat * (1 - 0.85 * g) + 0.14 * g;
}
/* ---------- le bond du lapin ---------- */

/* ---------- les textes restent à l'écran ----------
   Tout ce qui s'écrit est ramené dans la zone visible, et passe sous la barre du haut, quelle que soit sa hauteur. */
const TXG = [
  'czNote',
  'poem',
  'his',
  'hisB',
  'amB',
  'czTip',
  'czDrop',
  'czDive',
  'czFol',
  'czVieB',
  'czMus',
  'ua',
  'uaT',
  'gu',
  'cyc',
  'czBar'
];
function txGarde() {
  const V = window.visualViewport,
    x0 = V ? V.offsetLeft : 0,
    y0 = V ? V.offsetTop : 0,
    W = V ? V.width : innerWidth,
    HH = V ? V.height : innerHeight,
    b = $('czBar');
  if (b && !b.hidden) {
    const r = b.getBoundingClientRect();
    if (r.height) {
      const v = Math.round(r.bottom + 8) + 'px';
      if (TXG.h !== v) {
        TXG.h = v;
        document.documentElement.style.setProperty('--czh', v);
      }
    }
  }
  {
    const f = $('czFol'),
      v = $('czVieB');
    if (f && v && !v.hidden && !f.hidden) {
      const y = Math.round(f.offsetTop + f.offsetHeight + 8) + 'px';
      if (v.style.top !== y) v.style.top = y;
    }
    /* et le petit mot du moment se range dessous, au lieu de s'écrire par-dessus */
    const d = [v, f].find(e => e && !e.hidden && e.offsetHeight),
      n = d ? Math.round(d.offsetTop + d.offsetHeight + 8) + 'px' : '';
    if (TXG.n !== n) {
      TXG.n = n;
      const s = document.documentElement.style;
      n ? s.setProperty('--czn', n) : s.removeProperty('--czn');
    }
  }
  for (const id of TXG) {
    const e = $(id);
    if (!e || e.hidden) continue;
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    const o = e._tx || (e._tx = [0, 0]),
      l = r.left - o[0],
      t = r.top - o[1],
      m = 6;
    let dx = 0,
      dy = 0;
    if (l + r.width > x0 + W - m) dx = x0 + W - m - l - r.width;
    if (l + dx < x0 + m) dx = x0 + m - l;
    if (t + r.height > y0 + HH - m) dy = y0 + HH - m - t - r.height;
    if (t + dy < y0 + m) dy = y0 + m - t;
    if (Math.abs(dx - o[0]) > 0.5 || Math.abs(dy - o[1]) > 0.5) {
      e._tx = [dx, dy];
      e.style.translate = dx || dy ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : '';
    }
  }
}
setInterval(txGarde, 250);
addEventListener('resize', () => setTimeout(txGarde, 60));
if (window.visualViewport) visualViewport.addEventListener('resize', txGarde);
