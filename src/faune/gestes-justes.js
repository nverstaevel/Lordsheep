/* ================= Les gestes justes =================
   Après la pose, on regarde le sol sous chaque patte et sous le museau : le corps se soulève si une patte s'enfonce, la tête s'arrête à la surface.
   Assis, l'arrière-train se replie seul et le poitrail se redresse. */
class GestesJustes {
  on = 1;
  as = 0.6;

  sol(m, r) {
    const E = _zM.elements,
      as = r.as || 0;
    const A = r.aa || this.as;
    let h = r.h + as * A * 0.75;
    r.hc = h;
    if (as > 0.01) _zM.multiply(_gjM.makeRotationX(-A * as));
    if (m.sol) coucherEtLever.poser(m, m.sol, r, as);
    const dx = E[12] - camera.position.x,
      dy = E[13] - camera.position.y,
      dz = E[14] - camera.position.z;
    if (dx * dx + dy * dy + dz * dz > 64 && as < 0.01) return;
    const S = m.sol,
      k = Math.min(1, czImDt * 10);
    let bas = 9;
    let av = 9,
      ar = 9;
    const ph = A * as,
      c = Math.cos(ph),
      s = Math.sin(ph);
    for (const [x, y, z] of S.pieds) {
      const f = z < 0 ? Math.max(lvFo(S.lv, r.f, 1), as) : lvFo(S.lv, r.f, 0) * (1 - as),
        l = (y - S.hip) * (1 - 0.8 * f);
      /* patte arrière repliée : le pied reste sous la croupe */ const q = gjAlt(x, S.hip + c * l, z + s * l);
      if (z < 0) ar = Math.min(ar, q);
      else av = Math.min(av, q);
    }
    bas = Math.min(av, ar);
    if (as > 0.5) r.aa = clamp(A + clamp((ar - av) * 6, -1, 1) * Math.min(0.05, czImDt * 1.5), 0.35, 1.05);
    const veut = !S.pieds.length
      ? 0
      : as > 0.05 && r.g < 0.2
        ? clamp(-bas, -0.4, 0.4)
        : bas < -0.015
          ? Math.min(0.35, -0.015 - bas)
          : bas > 0.03 && r.g < 0.05 && !r.haut
            ? Math.max(-0.1, 0.03 - bas)
            : 0;
    r.so = r.so === undefined ? veut : r.so + (veut - r.so) * k;
    if (Math.abs(r.so) > 1e-4) {
      _gjV.set(E[12], E[13], E[14]).normalize();
      E[12] += _gjV.x * r.so;
      E[13] += _gjV.y * r.so;
      E[14] += _gjV.z * r.so;
    }
    /* qui mange cherche le sol : la tête descend jusqu'à le toucher, et le mâchonnement reste */
    {
      let but = 0;
      if ((h > 0.95 || r.mg) && as < 0.05 && S.n[2]) {
        const d = h + (r.dh || 0);
        if (gjBas(S, d, r.y) > 0.014) but = Math.min(0.95, (r.dh || 0) + 0.12);
        else but = r.dh || 0;
      }
      r.dh = (r.dh || 0) + (but - (r.dh || 0)) * Math.min(1, czImDt * 6);
      h += r.dh;
    }
    if (h > 0.12 && gjBas(S, h, r.y) < -0.006) {
      let a = -0.35,
        b = h;
      for (let i = 0; i < 6; i++) {
        const q = (a + b) / 2;
        if (gjBas(S, q, r.y) < -0.006) b = q;
        else a = q;
      }
      h = a;
    }
    r.hc = h;
  }

  poserEn(m, i, r, t = 0) {
    if (this.on && m.gj) {
      if (!m.sol) gjPoints(m);
      this.sol(m, r);
      r.hf = czIm;
      if (r.ybh) {
        const E = _zM.elements;
        _gjV.set(E[12], E[13], E[14]).normalize().multiplyScalar(r.ybh);
        E[12] += _gjV.x;
        E[13] += _gjV.y;
        E[14] += _gjV.z;
      }
    }
    r.vu = czIm;
    if (r.rn) rnPut(m, r);
    if (m.dmar) dmPut(m, r);
    poserLeSquelette(
      m,
      i,
      r.ph,
      r.a,
      (r.hf === czIm ? r.hc : r.h) + ((m.dmar || m === czAntM) && r.h < 0.9 ? r.dm_n || 0 : 0),
      t + (r.hm_qv || 0),
      r.y,
      (r.as || 0) > 0.02 && r.f < 0.1 ? -r.as : r.f,
      Enfances.serrer(r.g, r),
      r.tp + (r.hm_ql || 0)
    );
    hmPut(m, i, r);
  }
}
const gestesJustes = new GestesJustes();
const _gjV = new V3(),
  _gjM = new THREE.Matrix4();

const glisserVers = (a, b, v) => (a === undefined ? b : a + (b - a) * Math.min(1, czImDt * v));
function gjPoints(m) {
  const g = m.userData.lo || m.geometry,
    P = g.attributes.position,
    A = g.attributes.aRig,
    J = m.rigT.J,
    L = {},
    T = [];
  for (let i = 0; i < P.count; i++) {
    const k = A.getX(i),
      x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i);
    if (k === 1) {
      const c = A.getW(i).toFixed(3) + (x > 0 ? 'd' : 'g');
      (L[c] = L[c] || []).push([x, y, z]);
    } else if (k === 3) T.push([x, y, z]);
  }
  const pieds = Object.values(L).map(l => {
    const b = Math.min(...l.map(v => v[1])),
      q = l.filter(v => v[1] < b + 0.01),
      n = q.length;
    return [q.reduce((a, v) => a + v[0], 0) / n, b, q.reduce((a, v) => a + v[2], 0) / n];
  });
  /* le museau, le menton et le point le plus bas du crâne ; ni les oreilles ni les cornes */
  const nez = [
    [0, 1],
    [-1, 0],
    [-0.7, 0.7]
  ]
    .map(([a, b]) => T.reduce((u, v) => (a * v[1] + b * v[2] > a * u[1] + b * u[2] ? v : u), T[0]))
    .filter(Boolean);
  return (m.sol = {
    pieds,
    nez,
    n: [...(J.n || [0, 0]), ...(J.h || J.n || [0, 0])],
    hip: J.hip || 0.2,
    k: J.k ?? 0.45,
    l: J.l || 0,
    lv: J.lv || 0
  });
}
function gjAlt(x, y, z) {
  _gjV.set(x, y, z).applyMatrix4(_zM);
  const l = _gjV.length();
  return l - Planete.rayonDuSol(_gjV.divideScalar(l));
}
/* le bout du museau pour une inclinaison h et un regard yaw : la formule du nuanceur, côté calcul */
function gjNez(S, v, h, yaw) {
  let [x, y, z] = v;
  const [n0, n1, h0, h1] = S.n;
  let c, s, a, b;
  const hp = h > 0 ? -h * S.k : h * 0.25;
  c = Math.cos(hp);
  s = Math.sin(hp);
  a = y - h0;
  b = z - h1;
  y = h0 + c * a - s * b;
  z = h1 + s * a + c * b;
  c = Math.cos(-yaw * 0.7);
  s = Math.sin(-yaw * 0.7);
  b = z - h1;
  a = x;
  x = c * a - s * b;
  z = h1 + s * a + c * b;
  const dy = h0 - n0 + 1e-4,
    dz = h1 - n1 + 1e-4,
    L = Math.hypot(dy, dz);
  c = Math.cos(h);
  s = Math.sin(h);
  a = y - n0 + (dy / L) * Math.max(0, h) * S.l;
  b = z - n1 + (dz / L) * Math.max(0, h) * S.l;
  y = n0 + c * a - s * b;
  z = n1 + s * a + c * b;
  c = Math.cos(-yaw * 0.4);
  s = Math.sin(-yaw * 0.4);
  b = z - n1;
  a = x;
  x = c * a - s * b;
  z = n1 + s * a + c * b;
  return gjAlt(x, y, z);
}
function gjBas(S, h, yaw) {
  let m = 9;
  for (const v of S.nez) m = Math.min(m, gjNez(S, v, h, yaw));
  return m;
}

/* on ne s'assoit pas le nez dans la descente : on se met en travers de la pente */
const _gfA = new V3(),
  _gfB = new V3();
function gjFace(p, h) {
  const d = 0.012;
  _gfA.copy(p).addScaledVector(h, d).normalize();
  _gfB.crossVectors(p, h).normalize();
  const a = (Planete.rayonDuSol(_gfA) - Planete.rayonDuSol(p)) / (d * R);
  if (a > -0.12) return;
  _gfA.copy(p).addScaledVector(_gfB, d).normalize();
  const c =
    (Planete.rayonDuSol(_gfA) - Planete.rayonDuSol(p)) /
    (d * R); /* pente (a devant, c à gauche) : on tourne vers le côté qui monte, jusqu'à la ligne de niveau */
  const t = (c >= 0 ? 1 : -1) * Math.min(1, czImDt * 3) * Math.min(1, -a * 3);
  h.addScaledVector(_gfB, t).addScaledVector(p, -h.dot(p)).normalize();
}

/* les tailles : la longueur à l'écran suit la taille réelle à la puissance 0,6 (un mètre d'animal fait environ 0,6), pour garder les petites bêtes lisibles sans qu'un corbeau vaille un cygne */
const TAILLES = {
  deer: 0.82,
  camel: 0.86,
  sheep: 1.02,
  wolf: 0.8,
  fox: 0.98,
  bear: 1.72,
  frog: 1.35,
  duck: 1.75,
  swan: 2.05,
  heron: 1.12,
  squirrel: 1.45,
  hog: 1.45,
  boar: 1.42,
  piglet: 0.58,
  otter: 1.6,
  lizard: 1.3,
  crow: 1.22,
  eagle: 1.85,
  whale: 1.3,
  castor: 1.24,
  bird: 1.15,
  goose: 1.6,
  owl: 1.9,
  tree: 1.32,
  /* les autres pays : même loi, même table */
  lievre: 1,
  lievreVariable: 6.2,
  flamant: 1.95,
  autruche: 1.5,
  grue: 4.1,
  cigogne: 4.6,
  marabout: 4.2,
  oieDesNeiges: 4,
  pelican: 4,
  dauphinRose: 4,
  mangouste: 4.4,
  drongo: 1.45,
  koala: 1.8,
  kooka: 2.5,
  cacatoes: 1.75,
  jardinier: 2.1,
  toucan: 2.2,
  tyran: 1.9,
  jacana: 1.9,
  paresseux: 1.9,
  ibisRouge: 1.8,
  harfang: 2.5,
  lagopede: 1.75,
  sterne: 2.3,
  chocard: 2.1,
  tichodrome: 1.8,
  otarie: 2.5,
  maki: 2.7,
  fouBleu: 3,
  tortueGeante: 2.3,
  iguane: 2.4,
  fregate: 2.7,
  huitrier: 2.7,
  becasseau: 2.2,
  courlis: 1.8,
  guillemot: 2,
  mouette: 1.9,
  choucador: 1.8
};
