/* ================= v159 : la grande révision =================
   Relire, écouter, regarder chacun. Des voix pour ceux qui n'en avaient pas, des moineaux qui bougent toute l'année, des vols à la bonne vitesse, des troupeaux qui ne s'oublient plus debout dans un pré. */
Object.assign(VX, {
  moineau: [
    7,
    15,
    0.32,
    () =>
      vr(2 + Math.floor(Math.random() * 4), i =>
        vo('triangle', 2900 + 500 * (i % 2), 2300, 0.07, 0.022, { a: 0.004, glide: 0.05, lp: 6500 }, i * 0.16 + Math.random() * 0.03)
      ),
    'j'
  ],
  mesange: [
    8,
    18,
    0.34,
    () =>
      vr(3, i => {
        vo('sine', 4300, 4250, 0.1, 0.017, { a: 0.008 }, i * 0.3);
        vo('sine', 3300, 3260, 0.12, 0.017, { a: 0.008 }, i * 0.3 + 0.14);
      }),
    'j'
  ],
  huppe: [9, 20, 0.5, () => vr(3, i => vo('sine', 560, 520, 0.13, 0.05, { a: 0.02, lp: 1500 }, i * 0.24)), 'j'],
  courlis: [
    10,
    22,
    0.5,
    () => {
      vo('sine', 900, 1150, 0.5, 0.028, { a: 0.08, glide: 0.4 });
      vo('sine', 1150, 1900, 0.42, 0.028, { a: 0.05, glide: 0.3 }, 0.56);
      vr(5, i => vo('sine', 1900 - 60 * i, 1650 - 60 * i, 0.1, 0.022, { a: 0.012, glide: 0.08 }, 1.02 + i * 0.12));
    }
  ],
  becasseau: [6, 14, 0.3, () => vr(3, i => vo('sine', 3000, 2500, 0.07, 0.016, { a: 0.006, glide: 0.05 }, i * 0.11))],
  grebe: [
    10,
    22,
    0.45,
    () => vr(9, i => vo('triangle', 2100 + 160 * Math.sin(i), 1700, 0.06, 0.02, { a: 0.005, lp: 4200 }, i * 0.075)),
    'j'
  ],
  tetras: [
    9,
    20,
    0.42,
    () => {
      vr(7, i =>
        vo('triangle', 1250, 820, 0.035, 0.03, { a: 0.002, glide: 0.02, lp: 3000 }, 0.34 - 0.3 * Math.pow(1 - i / 7, 1.4) + i * 0.02)
      );
      vh(0.5, 0.012, 'bandpass', 3400, { a: 0.06, q: 1.3 }, 0.62);
    },
    'j'
  ],
  picnoir: [
    10,
    24,
    0.5,
    () => {
      vo('triangle', 1750, 1450, 0.2, 0.024, { a: 0.01, glide: 0.14, lp: 3800 });
      vr(11, i => vh(0.028, 0.03, 'bandpass', 1050, { a: 0.001, q: 3.2 }, 0.55 + i * 0.062));
    },
    'j'
  ],
  faucon: [
    11,
    24,
    0.55,
    () => vr(6, i => vo('sawtooth', 2300, 1900, 0.13, 0.012, { a: 0.015, glide: 0.1, lp: 4200, bp: 1, q: 1.8 }, i * 0.19)),
    'j'
  ],
  crapaud: [6, 14, 0.4, () => vr(3, i => vo('sine', 610, 600, 0.2, 0.032, { a: 0.02 }, i * 0.55)), 'n'],
  hamster: [9, 20, 0.22, () => vr(2, i => vo('sine', 3600, 3000, 0.06, 0.013, { a: 0.006, glide: 0.04 }, i * 0.13))]
});
Object.assign(VXG, {
  moineau: 6,
  mesange: 6,
  huppe: 4,
  courlis: 4,
  becasseau: 6,
  grebe: 5,
  tetras: 5,
  picnoir: 5,
  faucon: 5,
  crapaud: 4,
  hamster: 7
});
/* une bête qui attend finit par avoir envie d'ailleurs */

/* les moineaux, hors de l'été sec : d'un arbre à l'autre, ou par terre à chercher des graines */
function rvMoineaux(G, vers) {
  const x = Math.random();
  if (x < 0.45) {
    const L = arbres.filter(
      t => t !== G.tr && !t.dead && t.amt >= 1 && gnBonA(t) && Sphere.distance(t.p, G.c) < 0.22 && Sphere.distance(t.p, G.c) > 0.03
    );
    if (L.length) {
      G.tr = pick(L);
      vers('arbre');
      return rnd(12, 26);
    }
  }
  if (x < 0.9 && !Planete.estEnneige(G.c) && ecosysteme.dry < 0.8) {
    vers('sol');
    return rnd(14, 24);
  }
  return rnd(5, 10);
}
scene.onBeforeRender = (r, s, c) => {
  fondusDeVue.uCm.value.setFromMatrixPosition(c.matrixWorld);
};
