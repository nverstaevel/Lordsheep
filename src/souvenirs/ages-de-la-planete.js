/* ================= v432 : les âges de la planète =================
   Quand on relit le journal, les années se ressemblent d'abord, puis des époques apparaissent : l'âge des naissances, celui des grandes pluies, celui où la forêt est partie.
   Le carnet les raconte, une phrase chacune. On ne sait qu'on a changé d'âge qu'une fois dans le suivant : alors son nom ne bouge plus, même quand le journal a oublié les détails. */
class AgesDeLaPlanete extends Systeme {
  static DUREE = 6;
  an = null;

  constructor() {
    super('AGP');
  }

  recommencer() {
    this.an = null;
  }

  vivre() {
    const m = memoireDePlanete.m;
    if (!m || !memoireDePlanete.on || this.an === m.an) return;
    this.an = m.an;
    this.lister(m);
  }

  /* ce qui donne son nom à une époque : un titre, une phrase, et combien elle pèse d'après ses années */
  static NOMS = [
    [
      'L’âge des grandes eaux',
      'Les lacs sont montés dans l’herbe, et les canards ont trouvé cela très bien.',
      o => 4 * Math.max(0, o.c - 0.15)
    ],
    ['L’âge sec', 'On marchait longtemps pour boire. On buvait ensemble.', o => 4 * Math.max(0, -0.15 - o.c)],
    [
      'L’âge des cerfs',
      'On en voyait partout, et les jeunes arbres n’avaient pas le temps de grandir.',
      o => (o.D > 9 ? 0.25 * (o.D - 9) : 0)
    ],
    ['L’âge des loups', 'On les entendait chaque soir. Les prés étaient calmes.', o => (o.W > 5 ? 0.4 * (o.W - 5) : 0)],
    ['L’âge des lapins', 'Les renards ne s’en sont pas plaints.', o => (o.L > 16 ? 0.12 * (o.L - 16) : 0)],
    ['L’âge des jeunes arbres', 'Il en poussait là où l’on ne les attendait pas.', o => (o.J > 7 ? 0.14 * (o.J - 7) : 0)],
    ['L’âge des naissances', 'Il y avait des petits dans tous les prés, et on ne s’entendait plus.', o => 0.13 * (o.n('🌱') - 5)],
    ['L’âge des adieux', 'Beaucoup d’anciens se sont endormis. Les autres connaissaient le chemin.', o => 0.15 * (o.n('🍂') - 5)],
    ['L’âge des sentiers perdus', 'On ne passait plus aux mêmes endroits, et l’herbe est revenue.', o => 0.9 * o.n('🌿')],
    ['L’âge où la forêt marchait', 'Elle a pris d’un côté et laissé de l’autre, sans se presser.', o => 0.55 * o.n('🌲')],
    ['L’âge des grands arbres', 'Ils avaient l’air de ne rien faire. Ils tenaient le ciel.', o => 0.4 * o.n('🌳')],
    ['L’âge des amitiés', 'On ne se quittait plus, et cela se voyait de loin.', o => 0.35 * (o.n('💞') + o.n('🤝'))],
    ['L’âge du feu', 'Tout a été noir, puis tout a été vert.', o => 1.2 * o.n('🔥')],
    ['L’âge de l’île', 'Une terre a grandi au bout de la mer, et les oiseaux l’ont trouvée les premiers.', o => 1.5 * o.n('🌋')],
    ['L’âge de la comète', 'Tout un hiver, on a levé la tête.', o => 0.9 * o.n('☄️')]
  ];

  /* les âges finis restent écrits dans la mémoire ; celui qui dure encore se devine */
  lister(m) {
    const D = AgesDeLaPlanete.DUREE,
      G = m.AG || (m.AG = []),
      fini = Math.floor((m.an - 1) / D);
    let k = G.length ? G[G.length - 1].k + 1 : 0;
    for (; k < fini; k++) {
      const x = this.deviner(m, k, G);
      if (!x) continue;
      G.push({ k, ...x });
      memoireDePlanete.sale = 1;
    }
    while (G.length > 30) G.shift();
    const A = G.map(x => ({ ...x, de: x.k * D + 1, a: (x.k + 1) * D, fini: 1 })),
      x = this.deviner(m, fini, G);
    if (x && m.an % D !== 1) A.push({ ...x, de: fini * D + 1 });
    return A;
  }

  deviner(m, k, G) {
    const de = k * AgesDeLaPlanete.DUREE + 1,
      dans = x => x.a >= de && x.a < de + AgesDeLaPlanete.DUREE,
      J = m.J.filter(dans),
      H = ((m.E && m.E.h) || []).filter(dans);
    if (!J.length && !H.length) return null;
    const moy = q => (H.length ? H.reduce((s, h) => s + (h[q] || 0), 0) / H.length : 0),
      o = { c: moy('c'), D: moy('D'), W: moy('W'), J: moy('J'), L: moy('L'), n: e => J.filter(j => j.e === e).length },
      /* on ne donne pas deux fois de suite le même nom */
      pris = G.slice(-3).map(g => g.t);
    const N = AgesDeLaPlanete.NOMS.map(([t, d, f]) => ({ t, d, w: f(o) * (pris.includes(t) ? 0.3 : 1) })).sort((a, b) => b.w - a.w);
    return N[0].w > 0.35 ? { t: N[0].t, d: N[0].d } : { t: 'Un âge tranquille', d: 'Il n’est presque rien arrivé. C’était très bien.' };
  }

  enHtml() {
    const m = memoireDePlanete.m;
    if (!m) return '';
    const A = this.lister(m).reverse();
    if (!A.length) return '';
    return (
      '<h4 class="bkh">Les âges de la planète</h4>' +
      A.map(
        x =>
          `<p><b>${enTexteSur(x.t)}</b> <small>${x.fini ? `années ${x.de} à ${x.a}` : `depuis l’année ${x.de}`}</small><br>${x.fini ? enTexteSur(x.d) : 'Il dure encore. On ne sait pas comment il finira.'}</p>`
      ).join('')
    );
  }
}
const agesDeLaPlanete = new AgesDeLaPlanete();
agesDeLaPlanete.brancher();
