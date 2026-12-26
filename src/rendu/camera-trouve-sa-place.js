/* ================= v232 : la caméra trouve sa place =================
   Elle ne part plus d'un coup : elle prend son élan, elle ralentit avant d'arriver. Et même quand on ne suit personne, si on s'est arrêté derrière un arbre, elle fait d'elle-même un pas de côté, une seule fois. */
Object.assign(vueDegagee, { v: 0, ju: 0 });
function vclTourne(rdt) {
  const v0 = vueDegagee.a
    ? Math.sign(vueDegagee.a) * Math.min(0.4 + 0.16 * Math.max(0, Math.abs(vueDegagee.a) - 0.8), 0.035 + Math.abs(vueDegagee.a) * 0.85)
    : 0;
  vueDegagee.v += (v0 - vueDegagee.v) * Math.min(1, rdt * 1.9);
  if (Math.abs(vueDegagee.v) < 0.0015 && !vueDegagee.a) {
    vueDegagee.v = 0;
    return;
  }
  let q = vueDegagee.v * rdt;
  if (vueDegagee.a && Math.sign(q) === Math.sign(vueDegagee.a) && Math.abs(q) > Math.abs(vueDegagee.a)) q = vueDegagee.a;
  nordDeLaVue.applyAxisAngle(faceAuCiel, q).addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
  Regard.relireLesAngles();
  if (vueDegagee.a) {
    vueDegagee.a -= q;
    if (Math.abs(vueDegagee.a) < 0.003) vueDegagee.a = 0;
  }
}
