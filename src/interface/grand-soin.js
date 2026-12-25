/* ================= v112 : le grand soin =================
   Ce qui est derrière l'horizon ne se dessine plus. La limite se calcule d'après la caméra : jusqu'où l'œil passe au-dessus de la courbure, pour une cime ou un oiseau. */
const HRZ = { d: new V3(0, 0, 1), c: -1 }, HZH = Math.acos(R * .965 / (R + 2.6)) + .07;
function hzMaj() { const D = cam.position.length(); if (!(D > 1) || !isCozy() || MT.play) { HRZ.c = -1; return; } HRZ.d.copy(cam.position).multiplyScalar(1 / D); HRZ.c = Math.cos(Math.min(Math.PI, Math.acos(Math.min(1, R * .965 / D)) + HZH)); }
const hzOut = p => p.x * HRZ.d.x + p.y * HRZ.d.y + p.z * HRZ.d.z < HRZ.c;
