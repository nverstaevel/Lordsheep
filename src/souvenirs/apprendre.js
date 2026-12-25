/* ================= v223 : apprendre =================
   Le grand s'arrête et regarde le petit essayer. Quand c'est raté, il vient, nez contre nez, et l'on recommence. Quand c'est réussi, les autres petits l'ont vu : ils sauront plus vite. */
const LEC = { st: {}, L: [] };
function lecEssai(k, e, m) { if (!m || !m.p) return; if (m.vp && m.rg) regMet(e.vp || e.p, .6, m, 4.4, { pour: m }); LEC.st.essai = (LEC.st.essai || 0) + 1; }
function lecFin(k, e, m, ok) { if (ok) { let n = 0; const K = CXK[k]; for (const o of K.L()) if (o !== e && angB(o.p, e.p) < .16 && (o.petit || K.j || o.mom || o.mere) && ptSait(o) < 1) { ptPlus(o, .06); if (o.rg) regMet(e.vp || e.p, .5, o, 2.2, { pour: o }); n++; } if (n) { LEC.st.vu = (LEC.st.vu || 0) + 1; if (n > 1) cxVu('lecvu', e); } return; }
  if (Math.random() < .55) LEC.L.push({ k, e, m, t: 2.2 }); }
function lecSim(dt) { for (let i = LEC.L.length - 1; i >= 0; i--) { const l = LEC.L[i]; if ((l.t -= dt) > 0) continue; LEC.L.splice(i, 1); const { e, m, k } = l; if (e.dead || m.dead || m.cra || m.cax || m.run > 0 || angB(e.p, m.p) > .14) continue; const s = CXK[k].es || k; let ok = 0; if (CAK[s]) { if (caLibre(s, m)) { caLance(s, m, 'ami', { o: e, d: 9 }); ok = !!m.cra; } } else if (CXK[s] && cxLib(s, m)) { cxLance(s, m, 'ami', { o: e, d: 9 }); ok = !!m.cax; } if (ok) { LEC.st.console = (LEC.st.console || 0) + 1; cxVu('leccalin', e); } } }
RG.push({ k: 'LEC', reset() { LEC.L = []; LEC.st = {}; }, sim: lecSim, frame() {} });
