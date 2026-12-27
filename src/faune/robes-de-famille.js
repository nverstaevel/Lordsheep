/* ================= v431 : les lignées et leurs traits =================
   Une selle brune, un flanc clair, une épaule tachée : on les tient de sa mère, ou de son père, ou bien ils sautent une vie et reviennent.
   À force de regarder un troupeau, on finit par y reconnaître les familles. */
class RobesDeFamille extends Systeme {
  on = 1;
  st = { portes: 0, herites: 0 };
  /* qui est la bête numéro i, dans l'ordre où on les dessine */
  qui = { sheep: [], wolf: [], deer: [] };

  constructor() {
    super('RDF');
  }

  /* une tache par trait, posée juste au-dessus du poil : place, puis demi-axes. 1 : la selle, 2 : le flanc, 3 : l'épaule, 4 : la croupe */
  static TRAITS = {
    sheep: [
      null,
      [0, 0.383, -0.045, 0.11, 0.108, 0.115],
      [-0.122, 0.302, 0.015, 0.1, 0.1, 0.1],
      [0.122, 0.306, 0.03, 0.1, 0.1, 0.1],
      [0, 0.299, -0.193, 0.096, 0.095, 0.095]
    ],
    wolf: [
      null,
      [0, 0.314, -0.03, 0.118, 0.118, 0.17],
      [-0.015, 0.3, -0.03, 0.123, 0.11, 0.13],
      [0.015, 0.306, 0.06, 0.123, 0.116, 0.14],
      [0, 0.306, -0.077, 0.122, 0.12, 0.17]
    ],
    deer: [
      null,
      [0, 0.373, -0.02, 0.1, 0.102, 0.15],
      [-0.014, 0.36, -0.02, 0.105, 0.095, 0.12],
      [0.014, 0.366, 0.06, 0.105, 0.1, 0.13],
      [0, 0.367, -0.072, 0.104, 0.104, 0.15]
    ]
  };
  static COULEURS = {
    sheep: ['#6a564a', '#c39a6c', '#fffaf0', '#9a8c84'],
    wolf: ['#4a4e56', '#a58a70', '#d6d8dc', '#5e5248'],
    deer: ['#7a4e30', '#d8a468', '#f0dcc0', '#94623c']
  };
  static MOTS = [
    ['selle', 'flanc', 'épaule', 'croupe'],
    [
      ['sombre', 'rousse', 'claire', 'fauve'],
      ['sombre', 'roux', 'clair', 'fauve'],
      ['sombre', 'rousse', 'claire', 'fauve'],
      ['sombre', 'rousse', 'claire', 'fauve']
    ]
  ];

  /* un trait se décide une fois. Le nombre dit où, et de quelle couleur ; zéro : rien de particulier */
  static neuf(g) {
    return g() < 0.4 ? 0 : 1 + Math.floor(g() * 4) + 5 * Math.floor(g() * 4);
  }

  static deLignee(i, n = 0) {
    if (i.tr !== undefined) return i.tr;
    const g = hasardSeme(i.id * 431 + 17),
      r = g(),
      me = quiPorteLeNumero(i.me),
      gm = me && quiPorteLeNumero(me.me),
      x = n > 6 ? null : r < 0.55 ? me : r < 0.8 ? quiPorteLeNumero(i.pe) : r < 0.92 ? gm : null;
    if (x) robesDeFamille.st.herites++;
    i.tr = x ? RobesDeFamille.deLignee(x, n + 1) : RobesDeFamille.neuf(g);
    memoireDePlanete.sale = 1;
    return i.tr;
  }

  /* ceux qui n'ont pas de nom tiennent aussi de leur mère */
  static de(e) {
    if (e.me) return RobesDeFamille.deLignee(e.me);
    if (e.rdf === undefined) {
      const g = hasardSeme(Math.floor((e.ph || 0) * 9173) + 5),
        me = e.mom || e.mere;
      e.rdf = me && me !== e && g() < 0.7 ? RobesDeFamille.de(me) : RobesDeFamille.neuf(g);
    }
    return e.rdf;
  }

  static dit(t) {
    const q = (t % 5) - 1;
    return q < 0 ? '' : `${q === 1 ? 'un' : 'une'} ${RobesDeFamille.MOTS[0][q]} ${RobesDeFamille.MOTS[1][q][Math.floor(t / 5)]}`;
  }

  dessiner() {
    rdM.count = 0;
    if (!this.on || relief.play || !memoireDePlanete.on || positionDeVue.d > 17) return;
    for (const [k, m] of [
      ['sheep', z2Sheep],
      ['wolf', z2Wolf],
      ['deer', czDeerM]
    ])
      for (let i = 0; i < m.count; i++) {
        const e = this.qui[k][i];
        if (!e || !Regard.estAutour(e.p, 0.4)) continue;
        const t = RobesDeFamille.de(e),
          T = RobesDeFamille.TRAITS[k][t % 5];
        if (!T) continue;
        _rdA.fromArray(m.instanceMatrix.array, i * 16);
        _rdB.makeScale(T[3], T[4], T[5]).setPosition(T[0], T[1], T[2]).premultiply(_rdA);
        Dessin.ajouter(rdM, _rdB, _rdK.set(RobesDeFamille.COULEURS[k][Math.floor(t / 5)]));
      }
    this.st.portes = rdM.count;
  }

  /* on ne le dit que lorsque la mère portait la même */
  relire(L) {
    if (!memoireDePlanete.on || positionDeVue.d > 15) return;
    for (const o of L) {
      const i = o.o && o.o.me;
      if (!i || !i.tr || !RobesDeFamille.TRAITS[i.k]) continue;
      const me = quiPorteLeNumero(i.me),
        d = RobesDeFamille.dit(i.tr);
      if (d && me && me.tr === i.tr) o.t += ` · ${d}, comme sa mère`;
    }
  }
}
const robesDeFamille = new RobesDeFamille();
const _rdA = new THREE.Matrix4(),
  _rdB = new THREE.Matrix4(),
  _rdK = new THREE.Color();
const rdM = Forme.enNombre(Forme.sphere(1, 14, 10), SUR_TELEPHONE ? 26 : 48, Forme.matiereBD({ color: '#ffffff' }));
Z2M.push(rdM);
robesDeFamille.brancher();
