/* ================= v280 : l'air entre nous =================
   Un son qui vient de loin a laissé ses aigus en route. Trois épaisseurs d'air, partagées par toutes les voix : on entend à quelle distance chacun se trouve. */
const AIR = { ctx: null, L: null, n: [0, 0, 0] };
function aiPar(p, F) { if (!p || !AU || F !== AU.czF || !CZ.vc || DV.on || UT.on) return F; if (AIR.ctx !== AU.ctx) { AIR.ctx = AU.ctx; AIR.L = [[5200, .95], [2100, .85]].map(([f, g]) => { const b = AU.ctx.createBiquadFilter(), k = AU.ctx.createGain(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = .4; k.gain.value = g; b.connect(k); k.connect(F); return b; }); AIR.F = F; } if (AIR.F !== F) return F; const d = angB(p, CZ.vc) + .005 * Math.max(0, camS.d - 16), i = d < .13 ? 0 : d < .28 ? 1 : 2; AIR.n[i]++; return i ? AIR.L[i - 1] : F; }
RG.push({ k: 'AIR', reset() { AIR.n = [0, 0, 0]; }, sim() {}, frame() {} });
