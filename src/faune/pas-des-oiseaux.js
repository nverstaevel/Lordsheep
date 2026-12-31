/* ================= v382 : les pas des oiseaux =================
   L'ibis, le courlis, le jacana, le corbeau glissaient, les pattes raides. Leurs deux pattes marchent maintenant à la vitesse du déplacement.
   Le modèle est d'un seul tenant : c'est le balancier des petites bêtes (genoux.js) qui sert, et la foulée se mesure à la distance vraiment parcourue. */
class PasDesOiseaux {
  on = 1;
  st = { pas: 0, vol: 0 };

  /* tout ce qui pend sous la hanche, à gauche ou à droite, devient une patte */
  chausser(mesh, hanche, z = 0) {
    const M = {};
    mesh.geometry.userData.parts.forEach(([g, , m], j) => {
      g.computeBoundingBox();
      const b = g.boundingBox.clone().applyMatrix4(m),
        x = (b.min.x + b.max.x) / 2;
      if (b.max.y < hanche * 1.25 && Math.abs(x) > hanche * 0.06) M[j] = Genoux.pivot(hanche, z, Math.sign(x));
    });
    Genoux.marquer(mesh.geometry, M);
    mesh.pas = { hanche, L: [] };
  }

  /* i : la place dans la liste. Un saut de place, un envol : on repart du pied */
  marcher(mesh, i, M) {
    const { hanche, L } = mesh.pas,
      E = M.elements,
      o = L[i] || (L[i] = { x: E[12], y: E[13], z: E[14], ph: i * 1.7, a: 0, t: 0, vol: 0 }),
      dt = clamp(souffleVivant.value - o.t, 0, 0.2),
      d = Math.hypot(E[12] - o.x, E[13] - o.y, E[14] - o.z),
      l = hanche * Math.hypot(E[0], E[1], E[2]);
    o.x = E[12];
    o.y = E[13];
    o.z = E[14];
    o.t = souffleVivant.value;
    if (!this.on || !(dt > 0)) return;
    const v = d / dt,
      r = Math.hypot(E[12], E[13], E[14]),
      haut = r - R * (1 + Math.max(0, Planete.altitude(_poP.set(E[12] / r, E[13] / r, E[14] / r)))) > l * 1.3,
      marche = !haut && d < l * 1.5 && v > l * 0.15 && v < l * 14;
    o.a += ((marche ? clamp(0.3 + (v / l) * 0.06, 0.3, 0.75) : 0) - o.a) * Math.min(1, dt * 9);
    if (marche) o.ph += Math.min(dt * 26, (d * TAU) / (4 * l * Math.sin(Math.max(0.3, o.a))));
    /* perché dans un arbre, il est haut mais ne vole pas : il se tient sur ses pattes */
    o.vol += ((haut && v > l * 0.8 ? 1 : 0) - o.vol) * Math.min(1, dt * 5);
    if (o.vol > 0.03) {
      this.st.vol++;
      Genoux.ranger(M, o.vol);
    } else if (o.a > 0.02) {
      this.st.pas++;
      Genoux.balancer(M, o.a * pasW(o.ph));
    }
  }
}
const _poP = new V3();
const pasDesOiseaux = new PasDesOiseaux();
for (const [m, h, z] of [
  [jgJac, 0.05, -0.004],
  [mgIbC, 0.1, 0.002],
  [ltCou, 0.058, -0.002],
  [tuLaC, 0.018, 0.002],
  [svGaM, 0.06, 0],
  [vjPou, 0.055, 0],
  [bmGrC, 0.013, 0.002],
  [crowMesh, 0.07, 0]
])
  pasDesOiseaux.chausser(m, h, z);
