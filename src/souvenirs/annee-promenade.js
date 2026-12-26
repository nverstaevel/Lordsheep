/* ================= v287 : l'année en une promenade =================
   L'année entière passait au hasard des rencontres. Elle suit maintenant un chemin : le printemps sous les hêtres et les cerisiers, l'été vers la mer et la savane, l'automne chez les érables, l'hiver du côté de la neige. */
class PromenadeDeLAnnee {
  an = -1;
  E = [];
  n = 0;

  /* plus on est près du pays de la saison, plus la scène compte */
  poids(p) { let v = 1; for (const q of prLieux()[ECO.si]) v = Math.max(v, 1 + 3.2 * smS(.5, .12, angB(p, q))); if (v > 2) this.n++; return v; }
}
const PRM = new PromenadeDeLAnnee();
function prLieux() { if (PRM.an === UA.n && PRM.E.length) return PRM.E; PRM.an = UA.n; const b = k => PLB.S.filter(s => s.k === k).map(s => s.p), ok = L => L.filter(p => p && isFinite(p.x)); PRM.E = [ok([...b('hetre'), ...b('bambou')]), ok([...b('pin'), ATR.F && ATR.F.A[0].p, JG.c]), ok(b('erable')), ok([EA.m && EA.m.top, NCH.p, ZM.C && ZM.C.home])]; return PRM.E; }
 
