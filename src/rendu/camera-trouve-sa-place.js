/* ================= v232 : la caméra trouve sa place =================
   Elle ne part plus d'un coup : elle prend son élan, elle ralentit avant d'arriver. Et même quand on ne suit personne, si on s'est arrêté derrière un arbre, elle fait d'elle-même un pas de côté, une seule fois. */
Object.assign(VCM, { v: 0, ju: 0 });
function vclTourne(rdt) { const v0 = VCM.a ? Math.sign(VCM.a) * Math.min(.4 + .16 * Math.max(0, Math.abs(VCM.a) - .8), .035 + Math.abs(VCM.a) * .85) : 0; VCM.v += (v0 - VCM.v) * Math.min(1, rdt * 1.9); if (Math.abs(VCM.v) < .0015 && !VCM.a) { VCM.v = 0; return; }
  let q = VCM.v * rdt; if (VCM.a && Math.sign(q) === Math.sign(VCM.a) && Math.abs(q) > Math.abs(VCM.a)) q = VCM.a; CN.applyAxisAngle(CF, q).addScaledVector(CF, -CF.dot(CN)).normalize(); Regard.relireLesAngles(); if (VCM.a) { VCM.a -= q; if (Math.abs(VCM.a) < .003) VCM.a = 0; } }
