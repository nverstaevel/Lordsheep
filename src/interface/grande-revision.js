/* ================= v159 : la grande révision =================
   Relire, écouter, regarder chacun. Des voix pour ceux qui n'en avaient pas, des moineaux qui bougent toute l'année, des vols à la bonne vitesse, des troupeaux qui ne s'oublient plus debout dans un pré. */
Object.assign(VX, {
  moineau: [7, 15, .32, () => vr(2 + Math.floor(Math.random() * 4), i => vo('triangle', 2900 + 500 * (i % 2), 2300, .07, .022, { a: .004, glide: .05, lp: 6500 }, i * .16 + Math.random() * .03)), 'j'],
  mesange: [8, 18, .34, () => vr(3, i => { vo('sine', 4300, 4250, .1, .017, { a: .008 }, i * .3); vo('sine', 3300, 3260, .12, .017, { a: .008 }, i * .3 + .14); }), 'j'],
  huppe: [9, 20, .5, () => vr(3, i => vo('sine', 560, 520, .13, .05, { a: .02, lp: 1500 }, i * .24)), 'j'],
  courlis: [10, 22, .5, () => { vo('sine', 900, 1150, .5, .028, { a: .08, glide: .4 }); vo('sine', 1150, 1900, .42, .028, { a: .05, glide: .3 }, .56); vr(5, i => vo('sine', 1900 - 60 * i, 1650 - 60 * i, .1, .022, { a: .012, glide: .08 }, 1.02 + i * .12)); }],
  becasseau: [6, 14, .3, () => vr(3, i => vo('sine', 3000, 2500, .07, .016, { a: .006, glide: .05 }, i * .11))],
  grebe: [10, 22, .45, () => vr(9, i => vo('triangle', 2100 + 160 * Math.sin(i), 1700, .06, .02, { a: .005, lp: 4200 }, i * .075)), 'j'],
  tetras: [9, 20, .42, () => { vr(7, i => vo('triangle', 1250, 820, .035, .03, { a: .002, glide: .02, lp: 3000 }, .34 - .3 * Math.pow(1 - i / 7, 1.4) + i * .02)); vh(.5, .012, 'bandpass', 3400, { a: .06, q: 1.3 }, .62); }, 'j'],
  picnoir: [10, 24, .5, () => { vo('triangle', 1750, 1450, .2, .024, { a: .01, glide: .14, lp: 3800 }); vr(11, i => vh(.028, .03, 'bandpass', 1050, { a: .001, q: 3.2 }, .55 + i * .062)); }, 'j'],
  faucon: [11, 24, .55, () => vr(6, i => vo('sawtooth', 2300, 1900, .13, .012, { a: .015, glide: .1, lp: 4200, bp: 1, q: 1.8 }, i * .19)), 'j'],
  crapaud: [6, 14, .4, () => vr(3, i => vo('sine', 610, 600, .2, .032, { a: .02 }, i * .55)), 'n'],
  hamster: [9, 20, .22, () => vr(2, i => vo('sine', 3600, 3000, .06, .013, { a: .006, glide: .04 }, i * .13))] });
Object.assign(VXG, { moineau: 6, mesange: 6, huppe: 4, courlis: 4, becasseau: 6, grebe: 5, tetras: 5, picnoir: 5, faucon: 5, crapaud: 4, hamster: 7 });
/* une bête qui attend finit par avoir envie d'ailleurs */
const rvEnvie = e => 1 + Math.max(0, -(e.t || 0) - 5) / 7;
/* les moineaux, hors de l'été sec : d'un arbre à l'autre, ou par terre à chercher des graines */
function rvMoineaux(G, vers) { const x = Math.random(); if (x < .45) { const L = trees.filter(t => t !== G.tr && !t.dead && t.amt >= 1 && gnBonA(t) && angB(t.p, G.c) < .22 && angB(t.p, G.c) > .03); if (L.length) { G.tr = pick(L); vers('arbre'); return rnd(12, 26); } } if (x < .9 && !cySnow(G.c) && ECO.dry < .8) { vers('sol'); return rnd(14, 24); } return rnd(5, 10); }
scene.onBeforeRender = (r, s, c) => { FADE.uCm.value.setFromMatrixPosition(c.matrixWorld); };
