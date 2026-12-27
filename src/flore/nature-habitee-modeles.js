/* ================= v101 : la nature habitée =================
   Les lieux de la v100 trouvent leurs habitants. Les abeilles se partagent la lavande, une fleur chacune ; les merles vident le cerisier et replantent sans le savoir ;
   les manchots prennent l'iceberg comme on prend le bac ; la rémiz tisse un nid qui pend du saule ; les souris montent aux épis sous la crécerelle ;
   et les belles-dames, nées du désert en fleurs, traversent la planète jusqu'à la lavande. */

/* il fond, et son rebord avec lui */
const largeurDeLIceberg = b => b.s * (0.25 + 0.75 * Math.cbrt(Math.max(0, b.k)));
const HBN = SUR_TELEPHONE ? { ab: 5, me: 2, ma: 3, so: 3, bd: 7, ce: 7 } : { ab: 10, me: 3, ma: 5, so: 5, bd: 14, ce: 12 },
  HBV = () => ({ on: 0, st: {}, A: [], M: [], C: [], P: [], Q: null, R: null, S: [], K: null, D: [], ds: 'dort', dt: 0, vt: 0, nj: 0 });
