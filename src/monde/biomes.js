const POLE = 0.88;
class Biomes {
  des = null;

  dessin(q) {
    return !!this.des && q.dot(this.des.p) > this.des.cr;
  }
}
const biomes = new Biomes();
