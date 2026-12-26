/* ---------- Saisons et écosystème ---------- */
const SEASON = 180, CZSEASON = 72 /* en Contemplation : une saison ≈ 3 min, une année ≈ 13 min (journée de 4 min) */, SEAS = ['Printemps', 'Été', 'Automne', 'Hiver'];
const ECO = { si: 0, f: 0, year: 1, grow: 1.6, snow: 0, aut: 0, dry: 0, freeze: 0, spring: 1, last: -1, frozen: false };
let zones = [], flood = null;
const zoneAt = (k, q) => { for (const z of zones) if (z.k === k && z.p.dot(q) > z.cr) return z; return null; };
const POLE = .88, polar = q => Math.abs(q.y) > POLE;
class Biomes {
  des = null;
  aurT = 0;

  dessin(q) { return !!this.des && q.dot(this.des.p) > this.des.cr; }
}
const BIO = new Biomes();
 
const desertAt = q => (BIO.dessin(q) || (zones.length > 0 && !!zoneAt('desert', q))) && !(zones.length && zoneAt('oasis', q));
const iced = q => { const h = H(q); if (h > LAND) return false; if (zones.length && zoneAt('crack', q)) return false; if (polar(q)) return true; if (h <= -.035) return false; return ECO.frozen || (zones.length > 0 && !!zoneAt('bridge', q)); };
const inFlood = q => !!flood && flood.lvl > .002 && q.dot(flood.p) > flood.cr && H(q) < flood.lvl;
const floodNear = q => flood && flood.lvl > .004 && q.dot(flood.p) > Math.cos(flood.r + .05) && H(q) < flood.lvl + .015 ? flood : null;
const SUMMIT = .14;
const isLand = q => (H(q) > LAND || iced(q)) && !(MT.on && mtNo(q));
const forestN = p => noise(p.x * 3 + 40, p.y * 3 + 2, p.z * 3 + 17);

