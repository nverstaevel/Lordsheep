/* ================= v97 : les grands fonds =================
   Tout en bas, chacun fabrique sa lumière. Les poissons-lanternes montent la nuit et redescendent le jour, la baudroie pêche à la lampe, le cachalot descend chercher le calmar géant.
   Et quand une vieille baleine s'endort, elle nourrit le fond pendant des années : d'abord un festin, puis des os, puis un jardin. */
const DPN = SUR_TELEPHONE
    ? { la: 13, cte: 5, si: 18, my: 5, cr: 6, ve: 16, ja: 12 }
    : { la: 30, cte: 9, si: 26, my: 8, cr: 9, ve: 28, ja: 20 },
  DPV = () => ({ on: 0, st: {}, c: null, L: null, B: null, C: null, K: null, D: [], T: [], S: null, R: null, F: null, vt: 0 });
