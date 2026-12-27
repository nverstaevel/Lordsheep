/* ================= v383 : les poignets des ailes =================
   Une aile battait comme une planche. Elle a maintenant un poignet : quand elle remonte, la main se referme et recule ; quand elle descend, elle s'ouvre et pousse l'air ; quand l'oiseau plane, elle retombe un peu.
   Rien à calculer ici : le nuanceur lit la pente de l'aile par rapport au sol, et plie. */
class Poignets {
  /* le poignet se trouve un peu avant la moitié de l'aile */
  static donner(geo, souplesse = 1, ou = 0.42) {
    geo.computeBoundingBox();
    const b = geo.boundingBox,
      cote = b.max.x + b.min.x > 0 ? 1 : -1,
      bout = cote > 0 ? b.max.x : -b.min.x;
    return Genoux.marquer(geo, Object.fromEntries(geo.userData.n.map((_, j) => [j, [cote * bout * ou, -12, souplesse]])));
  }
}
