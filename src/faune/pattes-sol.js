/* ================= v120 : les pattes au sol =================
   Ce qui avance pousse sur le sol ; ce qui se pose, freine d'abord. */
/* l'image suit la bête ; si elle a trop de retard (on regardait ailleurs), elle la rejoint d'un coup, sans glisser */
function gsVp(vp, p, k, m) { const d = vp.dot(p); if (d < .9992) vp.copy(p); else { vp.lerp(p, k).normalize(); if (m && m.moving === 0 && !(m.u < 1) && d < 1 - 3e-7) m.moving = 1; } return vp; }
/* ---------- le vol : on se jette, on plane, on freine ---------- */
var _osV = null;
function osTag(o) { o.p._v = o; if (o.vp) o.vp._v = o; if (o.u >= 1) o.uT = GSG.t; }
function osPiq(V) { if (V.u < 1) { const T = V.T || 1, a = Math.min(.3, .32 / T), b = 1 - Math.min(.34, .42 / T), u = V.u; return u < a ? -.42 * Math.sin(Math.PI * Math.min(1, u / a * .75 + .25)) : u > b ? -.6 * Math.sin(Math.PI * Math.min(1, (u - b) / (1 - b) * .8)) : clamp((V.ya || 0) - (V.yb || 0), -1, 1) * .12; } const t = GSG.t - (V.uT ?? -9); return t < .7 ? .2 * Math.exp(-t * 6) * Math.cos(t * 17) : 0; }
/* le battement : fort au départ et à l'arrivée, des ailes tendues au milieu des longs trajets */
function osBat(V, bat) { if (!V || !(V.u < 1)) return bat; const T = V.T || 1, a = .5 / T, b = 1 - .5 / T, u = V.u; if (u < a || u > b) return clamp(bat * 1.35, -1.2, 1.2); if (T < 1.3) return bat; const g = clamp(Math.sin((u - a) / (b - a) * Math.PI * Math.max(1, Math.round(T * .7)) * 2) * 2.2 + .5, 0, 1); return bat * (1 - .85 * g) + .14 * g; }
/* ---------- le bond du lapin ---------- */
function lpBond(b, dt) { const c = b.job === 4 ? 2.6 : 1.9; let v = 0; if (b.lp0 && dt > 0) { const d = Math.acos(clamp(b.lp0.dot(b.vp), -1, 1)); if (d < .02) v = d / dt; } (b.lp0 || (b.lp0 = new V3())).copy(b.vp); b.lv = (b.lv || 0) + (v - (b.lv || 0)) * Math.min(1, dt * 9); const ph = b.hp || 0, k = Math.min(1, ph / .72), s = Math.min(.03, b.lv / c); return s * (k * k * (3 - 2 * k) - ph); }
/* ---------- les textes restent à l'écran ----------
   Tout ce qui s'écrit est ramené dans la zone visible, et passe sous la barre du haut, quelle que soit sa hauteur. */
const TXG = ['czNote', 'poem', 'his', 'hisB', 'amB', 'czTip', 'czDrop', 'czDive', 'czFol', 'czVieB', 'czMus', 'ua', 'uaT', 'gu', 'cyc', 'czBar'];
function txGarde() { if (!isCozy()) return; const V = window.visualViewport, x0 = V ? V.offsetLeft : 0, y0 = V ? V.offsetTop : 0, W = V ? V.width : innerWidth, HH = V ? V.height : innerHeight, b = $('czBar'); if (b && !b.hidden) { const r = b.getBoundingClientRect(); if (r.height) { const v = Math.round(r.bottom + 8) + 'px'; if (TXG.h !== v) { TXG.h = v; document.documentElement.style.setProperty('--czh', v); } } }
  { const f = $('czFol'), v = $('czVieB'); if (f && v && !v.hidden && !f.hidden) { const y = Math.round(f.offsetTop + f.offsetHeight + 8) + 'px'; if (v.style.top !== y) v.style.top = y; } }
  for (const id of TXG) { const e = $(id); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; const o = e._tx || (e._tx = [0, 0]), l = r.left - o[0], t = r.top - o[1], m = 6; let dx = 0, dy = 0; if (l + r.width > x0 + W - m) dx = x0 + W - m - l - r.width; if (l + dx < x0 + m) dx = x0 + m - l; if (t + r.height > y0 + HH - m) dy = y0 + HH - m - t - r.height; if (t + dy < y0 + m) dy = y0 + m - t; if (Math.abs(dx - o[0]) > .5 || Math.abs(dy - o[1]) > .5) { e._tx = [dx, dy]; e.style.translate = dx || dy ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : ''; } } }
setInterval(txGarde, 250); addEventListener('resize', () => setTimeout(txGarde, 60)); if (window.visualViewport) visualViewport.addEventListener('resize', txGarde);
