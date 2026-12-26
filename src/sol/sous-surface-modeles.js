/* ================= v110 : sous la surface =================
   Plus de marches au fond de la mer. Chaque endroit a une part de chaque milieu (sable, herbier, laminaires, roche, corail, tombant, abysse) :
   les plantes, la couleur du fond et la teinte de l'eau se mélangent selon ces parts. Du rivage au large, on passe de l'un à l'autre sans s'en apercevoir.
   Et les milieux se parlent : les oursins broutent la forêt, les loutres de mer mangent les oursins, les gorettes vont le soir du récif à l'herbier. */

const SMN = SUR_TELEPHONE ? { lo: 3, our: 16, hip: 5, gor: 9 } : { lo: 5, our: 30, hip: 8, gor: 16 },
  SMV = () => ({ on: 0, st: {}, F: [], L: [], O: [], H: [], G: null, t: 0, ti: 0, rad: 0 });
