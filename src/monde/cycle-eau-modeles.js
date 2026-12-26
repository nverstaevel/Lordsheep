/* ================= v66 : le cycle de l'eau =================
   Mille unités d'eau, jamais une de plus ni de moins. Six réservoirs : la mer, les nuages (avec la vapeur), la neige, le sol, les ruisseaux et les lacs. Le soleil évapore la mer,
   le vent pousse les nuages, la montagne les soulève et les fait pleuvoir (pluie orographique, puis versant sec), la neige fond, le sol nourrit les sources, les plantes transpirent.
   Les proportions et les vitesses sont arrangées pour qu'on voie tout cela en quelques minutes ; les échanges, eux, sont exacts. */
class CycleDeLEau {
  tot = 1000;
  n = 8;
  cap = 16;
  evap = 1.15;
  prise = 0.42;
  ref = 0.2;
  nappe = 0.0042;
  sol = 85;
  fonte = 0.03;
  lac = 5;
  alt = 2.7;

  altitude(c) {
    return R * (1 + (c.hs || 0) * 0.8) + this.alt;
  }
}
const cycleDeLEau = new CycleDeLEau();
