/* ================= v220 : la fluidité =================
   De loin, un pas de lapin fait moins d'un point à l'écran : on calcule la vie une image sur deux, avec un pas deux fois plus long. De près, rien ne change. */
const FLU = { r: 0, n: 0 };
function fluPas(dt) { if (!isCozy() || camS.d < 20.5 || CF7.fol || VOU.on || BLE.on || dt > .024 || dt <= 0) { const d = dt + FLU.r; FLU.r = 0; return d; } FLU.n ^= 1; if (FLU.n) { FLU.r += dt; return 0; } const d = dt + FLU.r; FLU.r = 0; return d; }
