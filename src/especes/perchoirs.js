/* ================= v462 : où se percher =================
   Les places d'un arbre, prises sur sa vraie forme : le dessus des houppes qu'il porte ce jour-là, le bout des branches quand elles sont tombées.
   Le calcul suit pas à pas celui du nuanceur (houppes.js et arbre-par-arbre.js), une fois par essence et par degré de nudité. */
class Perchoirs {
  static NOMBRE = 10;
  static RAYONS = [0.2, 0.15, 0.14, 0.12];
  static connues = {};

  static de(t) {
    const p = ArbreParArbre.port(t),
      nu = Math.floor(ArbreParArbre.nudite(t) * 20) / 20,
      cle = p + '/' + nu;
    return Perchoirs.connues[cle] || (Perchoirs.connues[cle] = Perchoirs.chercher(p, nu));
  }

  /* du modèle de l'arbre à la planète */
  static placer(t, q, out) {
    const k = Dessin.hauteurDuTronc(t);
    return out
      .copy(q)
      .applyAxisAngle(UP, t.r)
      .applyQuaternion(_peQ.setFromUnitVectors(UP, t.p))
      .multiplyScalar(k)
      .addScaledVector(t.p, R * (1 + t.h));
  }

  static reste(b, nu) {
    const [d, f] = [
      [0.5, 0.98],
      [0.2, 0.66],
      [0.36, 0.82],
      [0.02, 0.46]
    ][b];
    return 1 - Sphere.adoucir(d, f, nu);
  }

  /* l'allure de l'essence : s'étaler, monter, s'ouvrir, s'arrondir, pencher */
  static allure(v, p) {
    const a = Sphere.adoucir(0.2, 0.42, v.y),
      h = Math.max(0, v.y - 0.3),
      [l, m] = [
        [1 + 0.2 * a, -0.1 * a * h],
        [1 - 0.3 * a, 0.42 * h],
        [0.92 + 1.1 * h, 0.1 * h],
        [1 + 0.06 * a, 0.16 * h],
        [1, 0]
      ][p];
    v.x *= l;
    v.z *= l;
    v.y += m;
    if (p === 4) v.x += 0.3 * a * h + 0.04 * a;
    return v;
  }

  static chercher(p, nu) {
    const F = Houppes.FORMES[p],
      boules = F.b.map(([x, y, z, k], b) => ({ x, y, z, r: Perchoirs.RAYONS[b] * k * Perchoirs.reste(b, nu) })).filter(b => b.r > 0.05),
      dedans = v => boules.some(b => Math.hypot(v.x - b.x, (v.y - b.y) / F.a, v.z - b.z) < b.r * 0.97),
      C = [];
    for (const b of boules)
      for (let i = 0; i < 40; i++) {
        /* rien que le dessus : on ne se pose pas sur une pente */
        const y = 1 - 0.38 * ((i + 0.5) / 40),
          s = Math.sqrt(1 - y * y),
          v = new V3(b.x + b.r * s * Math.cos(i * 2.4), b.y + b.r * y * F.a, b.z + b.r * s * Math.sin(i * 2.4));
        if (!dedans(v)) C.push(v);
      }
    const etire = lerp(0.66, 1, Sphere.adoucir(0.3, 0.9, nu));
    RAMEAUX.forEach(([, bout], i) => {
      if (i % 4 === 0) return;
      const v = new V3(0, 0.4, 0).lerp(bout, etire);
      if (v.y > 0.42 && !dedans(v)) C.push(v);
    });
    C.sort((a, b) => b.y - a.y);
    /* la plus haute d'abord, puis chaque fois la plus éloignée des places prises */
    const P = [C[0]];
    while (P.length < Math.min(Perchoirs.NOMBRE, C.length)) {
      let m = null,
        md = -1;
      for (const c of C) {
        const d = Math.min(...P.map(q => q.distanceTo(c)));
        if (d > md) {
          md = d;
          m = c;
        }
      }
      P.push(m);
    }
    /* rangées en tournant, pour que le voisin de liste soit un voisin d'arbre */
    return P.sort((a, b) => Math.atan2(a.z, a.x) - Math.atan2(b.z, b.x)).map(v => Perchoirs.allure(v, p));
  }
}
const _peQ = new THREE.Quaternion();
