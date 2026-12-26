/* ================= v112 : le grand soin =================
   Ce qui est derrière l'horizon ne se dessine plus. La limite se calcule d'après la caméra : jusqu'où l'œil passe au-dessus de la courbure, pour une cime ou un oiseau. */
class Horizon {
  d = new V3(0, 0, 1);
  c = -1;

  mettreAJour() {
    const D = camera.position.length();
    if (!(D > 1) || !enContemplation() || relief.play) {
      this.c = -1;
      return;
    }
    this.d.copy(camera.position).multiplyScalar(1 / D);
    this.c = Math.cos(Math.min(Math.PI, Math.acos(Math.min(1, (R * 0.965) / D)) + HZH));
  }

  sortir(p) {
    return p.x * this.d.x + p.y * this.d.y + p.z * this.d.z < this.c;
  }
}
const horizon = new Horizon();
const HZH = Math.acos((R * 0.965) / (R + 2.6)) + 0.07;
