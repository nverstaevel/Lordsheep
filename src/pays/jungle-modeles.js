/* ================= v92 : la jungle =================
   Une forêt chaude autour d'un bras mort : jaguar, capybaras, caïman, paresseux, sapajous, agouti, tapir, tamanoir, toucans, aras, colibris, dendrobates, jacana, morphos et fourmis coupe-feuilles.
   Chacun rend service à un autre : les singes font tomber les fruits et donnent l'alerte, l'agouti plante les noyers qu'il oublie, le tapir broute les jeunes pousses et en sème d'autres. */

var JGT;
const JGM = SUR_TELEPHONE ? { ca: 4, sa: 4, ar: 4, fo: 16, he: 4, an: 18, mo: 3 } : { ca: 6, sa: 5, ar: 6, fo: 32, he: 6, an: 30, mo: 5 },
  JGE = 0.042;
const JGV = () => ({
  on: 0,
  st: {},
  c: null,
  B: null,
  E: [],
  F: [],
  H: [],
  N: null,
  A: null,
  S: null,
  C: null,
  J: null,
  X: null,
  W: null,
  G: null,
  Z: null,
  T: null,
  R: null,
  K: [],
  D: [],
  I: null,
  V: [],
  Y: null,
  U: null,
  L: [],
  Q: [],
  P: [],
  br: null,
  en: null,
  nt: 18,
  vt: 0,
  oi: null
});
