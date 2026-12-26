/* ---------- Saisons et écosystème ---------- */
const SEASON = 180,
  CZSEASON = 72 /* en Contemplation : une saison ≈ 3 min, une année ≈ 13 min (journée de 4 min) */,
  SEAS = ['Printemps', 'Été', 'Automne', 'Hiver'];
const ecosysteme = { si: 0, f: 0, year: 1, grow: 1.6, snow: 0, aut: 0, dry: 0, freeze: 0, spring: 1, last: -1, frozen: false };
let zones = [],
  flood = null;
const zoneAt = (k, q) => {
  for (const z of zones) if (z.k === k && z.p.dot(q) > z.cr) return z;
  return null;
};
const POLE = 0.88;
class Biomes {
  des = null;
  aurT = 0;

  dessin(q) {
    return !!this.des && q.dot(this.des.p) > this.des.cr;
  }
}
const biomes = new Biomes();

const inFlood = q => !!flood && flood.lvl > 0.002 && q.dot(flood.p) > flood.cr && Planete.altitude(q) < flood.lvl;
const floodNear = q =>
  flood && flood.lvl > 0.004 && q.dot(flood.p) > Math.cos(flood.r + 0.05) && Planete.altitude(q) < flood.lvl + 0.015 ? flood : null;
const SUMMIT = 0.14;
