/* ================= v111 : les petits mondes =================
   Tout en bas, à hauteur d'herbe. Des tapis de mousse qui boivent et sèchent, des champignons d'une nuit, des gouttes qui pendent et tombent.
   Et ceux qui y vivent : cloportes, sauterelles, mantes, ténébrions du désert, et l'ours d'eau, qui sait mourir de soif et revenir. */

const MOC = SUR_TELEPHONE ? { t: 9, c: 7, f: 4, l: 3, x: 3, p: 4, s: 3, d: 3 } : { t: 18, c: 10, f: 6, l: 4, x: 5, p: 7, s: 5, d: 5 },
  MOV = () => ({ on: 0, st: {}, T: [], P: [], D: null, B: [], ti: 0, t: 0 });
