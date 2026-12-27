/* ================= v379 : les genoux =================
   Les pattes posées pièce par pièce (girafe, zèbre, gnou, renne, jaguar…) étaient des bâtons. Elles plient maintenant : un peu quand le pied quitte le sol, tout à fait quand on se couche.
   Le pli n'a pas d'attribut à lui : il se cache dans la largeur de la patte (une largeur de plus de 12 % vaut un radian), et le nuanceur rend la largeur en pliant. Copies, contours et ombres suivent sans rien savoir. */
class Genoux {
  static PAR_RADIAN = 0.12;

  static marque(g) {
    return [g.y, -9, g.d];
  }

  /* y : la hauteur du genou, la hanche étant à zéro */
  static articuler(geo, y, mesure) {
    const n = geo.attributes.position.count,
      a = new Float32Array(n * 3),
      g = { y, d: Math.abs(y) * 0.16 },
      t = Genoux.marque(g);
    for (let i = 0; i < n; i++) a.set(t, i * 3);
    geo.setAttribute('aO', new THREE.BufferAttribute(a, 3));
    geo.userData.genou = g;
    geo.userData.mesure = mesure;
    return geo;
  }

  /* les tout petits, d'une seule pièce (lapin, castor) : leurs pattes balancent autour de la hanche. sens : 1 ou -1, selon le côté de la foulée.
     Le corps entier porte alors le signal : pas plus de 5 % de largeur, personne ne le voit. */
  static pivot(y, z, sens = 1) {
    return [y, sens > 0 ? -10 : -11, z];
  }

  static marquer(geo, marques) {
    const a = new Float32Array(geo.attributes.position.count * 3);
    let v = 0;
    geo.userData.n.forEach((c, j) => {
      if (marques[j]) for (let i = v; i < v + c; i++) a.set(marques[j], i * 3);
      v += c;
    });
    geo.setAttribute('aO', new THREE.BufferAttribute(a, 3));
    geo.userData.marques = marques;
    return geo;
  }

  static balancer(M, a) {
    const k = 1 + 0.04 * clamp(a, -1.6, 1.6),
      E = M.elements;
    E[0] *= k;
    E[1] *= k;
    E[2] *= k;
  }

  /* en vol, les deux pattes ensemble vers l'arrière ; le corps s'amincit un peu */
  static ranger(M, k) {
    const f = 1 / (0.9 - 0.04 * clamp(k, 0, 1)),
      E = M.elements;
    for (let i = 4; i < 11; i++) if (i !== 7) E[i] *= Math.sqrt(f);
    for (let i = 0; i < 3; i++) E[i] /= Math.sqrt(f);
  }

  /* le pied se lève quand la patte revient vers l'avant */
  static pli(phase, ampleur) {
    return 2.1 * ampleur * Math.max(0, -Math.cos(phase)) ** 0.8;
  }

  static plier(M, mesh, a) {
    if (!(a > 0.01) || !mesh.geometry.userData.genou) return;
    const k = 1 + Genoux.PAR_RADIAN * Math.min(a, 2.7),
      E = M.elements;
    E[0] *= k;
    E[1] *= k;
    E[2] *= k;
  }

  /* le corps apprend où sont ses pattes : de près, il aura des épaules (carrures.js) */
  static connaitre(S) {
    S.vu = 1;
    const m = S.P.geometry.userData.mesure;
    if (m && S.C.geometry.userData.parts) S.C.geometry.userData.membres = { x: S.lx, y: S.ly, avant: S.lf, arriere: S.lb, r: m.r, l: m.l };
  }
}
