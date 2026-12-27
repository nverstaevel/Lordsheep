/* ================= v382 : les pas des oiseaux =================
   L'ibis, le courlis, la jacana, le corbeau glissaient, les pattes raides. Leurs deux pattes marchent maintenant à la vitesse du déplacement.
   Le modèle est d'un seul tenant : c'est le balancier des petites bêtes (genoux.js) qui sert, et la foulée se mesure à la distance vraiment parcourue. */
class PasDesOiseaux {
  on = 1;
  st = { pas: 0 };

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
      o = L[i] || (L[i] = { x: E[12], y: E[13], z: E[14], ph: i * 1.7, a: 0, t: 0 }),
      dt = clamp(souffleVivant.value - o.t, 0, 0.2),
      d = Math.hypot(E[12] - o.x, E[13] - o.y, E[14] - o.z),
      l = hanche * Math.hypot(E[0], E[1], E[2]);
    o.x = E[12];
    o.y = E[13];
    o.z = E[14];
    o.t = souffleVivant.value;
    if (!this.on || !(dt > 0)) return;
    const v = d / dt,
      marche = d < l * 1.5 && v > l * 0.15 && v < l * 14;
    o.a += ((marche ? clamp(0.3 + (v / l) * 0.06, 0.3, 0.75) : 0) - o.a) * Math.min(1, dt * 9);
    if (marche) o.ph += Math.min(dt * 26, (d * TAU) / (4 * l * Math.sin(Math.max(0.3, o.a))));
    if (o.a > 0.02) {
      this.st.pas++;
      Genoux.balancer(M, o.a * pasW(o.ph));
    }
  }
}
const pasDesOiseaux = new PasDesOiseaux();
for (const [m, h, z] of [
  [jgJac, 0.05, -0.004],
  [mgIbC, 0.1, 0.002],
  [ltCou, 0.058, -0.002],
  [tuLaC, 0.018, 0.002],
  [vjPou, 0.055, 0],
  [bmGrC, 0.013, 0.002],
  [crowMesh, 0.07, 0]
])
  pasDesOiseaux.chausser(m, h, z);
