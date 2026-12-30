/* ================= v403 : à chaque pays ses papillons =================
   Le paon-du-jour ferme ses ailes et devient une écorce ; le machaon plane au-dessus des haies ; l'azuré ne quitte pas l'eau ; l'apollon vit là-haut, près de la neige ;
   le morpho est bleu une fois sur deux. Le matin ils ouvrent leurs ailes au soleil avant de voler. Quand deux semblables se croisent, ils montent en tournant l'un autour de l'autre, très haut, puis se quittent. */
class PapillonsDesPays extends Systeme {
  on = 1;
  essai = 5;
  L = null;
  tours = 6;
  st = { fleurs: 0, spirales: 0, bains: 0 };

  constructor() {
    super('PDP');
  }

  recommencer() {
    this.L = null;
    this.essai = 5;
    this.tours = 6;
    for (const k in this.st) this.st[k] = 0;
  }

  /* v : allure ; flou : zigzag ; b : battements ; plane : part du temps à planer ; sec : saison [début, fin] */
  static ESPECES = [
    { n: 'machaon', v: 0.075, flou: 0.5, b: 9, plane: 0.45, de: 0.35, a: 1.95, ou: () => PapillonsDesPays.haie(0) },
    { n: 'paon', v: 0.06, flou: 0.9, b: 13, plane: 0.3, de: 0.05, a: 2.35, ou: () => PapillonsDesPays.haie(1) },
    {
      n: 'azure',
      v: 0.04,
      flou: 1.3,
      b: 17,
      plane: 0,
      de: 0.55,
      a: 1.9,
      ou: () => ruisseaux.R[0] && ruisseaux.R[0].P[Math.floor(ruisseaux.R[0].P.length / 2)].p
    },
    {
      n: 'morpho',
      v: 0.07,
      flou: 1.1,
      b: 5.5,
      plane: 0.2,
      de: -1,
      a: 9,
      ou: () => jungle.on && jungle.c && Sphere.decaler(jungle.c, 0.075, 2, new V3())
    },
    { n: 'apollon', v: 0.05, flou: 0.6, b: 7, plane: 0.5, de: 0.8, a: 1.85, ou: () => deLaNeigeAuxAlpages.X && deLaNeigeAuxAlpages.X.p }
  ];

  static haie(i) {
    const L = roncesEtHaies.L;
    return L && L.length ? L[(i * 3) % L.length].p : null;
  }

  peupler() {
    if (!roncesEtHaies.L || !ruisseaux.R || !ruisseaux.R.length) return;
    this.L = this.L || [];
    PapillonsDesPays.ESPECES.forEach((E, e) => {
      const c = this.L.some(o => o.e === e) ? null : E.ou();
      if (!c) return;
      for (let i = 0; i < PDN; i++) {
        const o = PetitesAiles.naitre(Sphere.decaler(c, 0.03 + 0.05 * i, i * 2.4, new V3()), this.L.length);
        this.L.push(Object.assign(o, { E, e, c, a: 1, but: null, s: 0.9 + 0.2 * Math.random() }));
      }
    });
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    /* certains pays se font attendre : on repasse les voir */
    if (this.essai > 0 && (this.essai -= dt) <= 0) {
      this.peupler();
      this.essai = !this.L || (this.L.length < 5 * PDN && --this.tours > 0) ? 7 : 0;
    }
    if (!this.L) return;
    const s = ArbreParArbre.saison(),
      now = (this.n = (this.n || 0) + dt);
    for (const o of this.L) {
      o.la = s > o.E.de && s < o.E.a && Regard.estAutour(o.c, 0.5);
      if (o.la) this.mener(o, dt, now);
    }
  }

  choisir(o) {
    const x = PetitesAiles.fleur(o.p.dot(o.c) > Math.cos(0.16) ? o.p : o.c, 0.12);
    o.nect = 0;
    /* l'un des siens s'est posé là-bas : il va voir de plus près */
    const a =
      Math.random() < 0.3 && this.L.find(x => x !== o && x.e === o.e && x.la && x.st === 'pose' && Sphere.distance(x.p, o.p) < 0.16);
    if (a) {
      o.q.copy(a.p);
      o.yq = a.y + 0.02;
    } else if (x && Math.random() < 0.75) {
      o.q.copy(x.p);
      o.yq = x.y;
      o.nect = 1;
    } else {
      const q =
        Sphere.autourDe(o.c, 0.13, q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 && !Planete.estMouille(q, 0.004), 10) || o.p;
      o.q.copy(q);
      o.yq = Planete.rayonDuSol(q) + 0.006;
    }
    o.st = 'vole';
  }

  mener(o, dt, now) {
    const el = Horloge.soleil(o.p),
      abri = el < 0.02 || Planete.pleut(o.p) || rafaleEn(o.p) > 0.75;
    o.t -= dt;
    if (o.st === 'pose') {
      o.abri = abri;
      if (abri) {
        o.t = Math.max(o.t, 2);
        return;
      }
      if (o.t > 0) return;
      this.choisir(o);
      return;
    }
    if (o.st === 'spirale') {
      const x = o.avec;
      o.an += dt * 5.2;
      o.y += dt * 0.05;
      Sphere.decaler(o.cs, 0.0036, o.an, _pdA);
      _pdB.copy(_pdA).sub(o.p).addScaledVector(o.p, -o.p.dot(_pdA));
      if (_pdB.lengthSq() > 1e-13) o.h.lerp(_pdB.normalize(), Math.min(1, dt * 9)).normalize();
      o.p.copy(_pdA);
      if (o.t <= 0 || !x || !x.la) this.choisir(o);
      return;
    }
    if (PetitesAiles.voler(o, dt, now, o.E.v, o.E.flou, 0.05)) {
      o.st = 'pose';
      /* le matin, les ailes ouvertes face au soleil */
      o.bain = !o.nect && el > 0 && el < 0.4;
      o.t = o.nect ? rnd(5, 12) : o.bain ? rnd(9, 16) : rnd(3, 8);
      if (o.nect) this.st.fleurs++;
      else if (o.bain) this.st.bains++;
      return;
    }
    if (abri || o.t > -1.2 || Math.random() > dt * 4) return;
    /* tiens, un autre comme moi */
    for (const x of this.L)
      if (x !== o && x.e === o.e && x.la && x.st !== 'spirale' && Sphere.distance(x.p, o.p) < (x.st === 'pose' ? 0.014 : 0.05)) {
        const cs = o.p.clone().add(x.p).normalize();
        [o, x].forEach((b, i) => {
          b.st = 'spirale';
          b.t = 6;
          b.an = i * Math.PI;
          b.cs = cs;
          b.y = Math.max(o.y, x.y);
          b.avec = i ? o : x;
        });
        this.st.spirales++;
        break;
      }
    if (o.t < -4) o.t = -4;
  }

  dessiner(rdt, now) {
    for (const m of pdpTous) m.count = 0;
    if (!this.L || relief.play || Dessin.auLoin(17)) return;
    for (const o of this.L) {
      if (!o.la || !Regard.estAutour(o.p, 0.4) || Regard.estCache(o.p)) continue;
      const vol = o.st !== 'pose',
        E = o.E;
      /* 0 : ailes à plat, 1.45 : fermées au-dessus du dos */
      let a;
      if (vol) {
        const pl = E.plane && o.st === 'vole' ? adoucirEntre(1 - 2 * E.plane, 1.1 - 2 * E.plane, Math.sin(now * 0.9 + o.ph)) : 0;
        a = (0.35 + 0.95 * Math.sin(now * E.b * 2 + o.ph)) * (1 - pl) + 0.12 * pl;
      } else if (o.abri || (E.n === 'morpho' && !o.bain)) a = 1.45;
      else if (o.bain) a = 0.05 + 0.05 * Math.sin(now * 1.3);
      else a = 0.75 + 0.7 * Math.sin(now * 1.15 + o.ph);
      o.a += (a - o.a) * Math.min(1, rdt * (vol ? 40 : 6));
      const s = 2.5 * o.s * (E.n === 'azure' ? 0.62 : E.n === 'morpho' ? 1.35 : 1);
      if (!vol && o.bain) {
        _pdA.copy(directionDuSoleil).addScaledVector(o.p, -o.p.dot(directionDuSoleil));
        if (_pdA.lengthSq() > 1e-4) o.h.lerp(_pdA.normalize().negate(), Math.min(1, rdt)).normalize();
      }
      Dessin.repereEn(o.p, o.h, o.y + 0.002 * s, s, vol ? -0.25 : 0, 0);
      _pdM.copy(_zM);
      Dessin.ajouter(pdpCorps, _pdM);
      const [D, G] = pdpAiles[o.e];
      Dessin.ajouter(D, Dessin.attacher(_pdN, _pdM, 0.0006, 0.0008, 0, 0, 0, o.a));
      Dessin.ajouter(G, Dessin.attacher(_pdN, _pdM, -0.0006, 0.0008, 0, 0, 0, -o.a));
    }
  }

  raconter(L) {
    if (!this.L || positionDeVue.d > 16) return;
    const T = {
      machaon: ['Un machaon. Il plane comme s’il avait tout l’été', 'Le machaon boit sans cesser de battre des ailes'],
      paon: ['Un paon-du-jour', 'Le paon-du-jour ouvre ses yeux, puis redevient une écorce'],
      azure: ['Un azuré, pas plus grand qu’une fleur de lin', 'Un azuré posé au bord de l’eau'],
      morpho: ['Un morpho. Bleu, plus rien, bleu', 'Fermé, le morpho est une feuille morte avec des yeux'],
      apollon: ['Un apollon. Il ne descend jamais', 'L’apollon se chauffe près de la neige']
    };
    for (const o of this.L)
      if (o.la && Regard.estAutour(o.p, 0.12))
        L.push({
          k: 'lieu',
          p: o.p,
          o,
          t: o.st === 'spirale' ? 'Deux papillons montent en tournant, sans jamais se toucher' : T[o.E.n][o.st === 'pose' ? 1 : 0]
        });
  }
}
const papillonsDesPays = new PapillonsDesPays();
const PDN = SUR_TELEPHONE ? 3 : 4;
const _pdA = new V3(),
  _pdB = new V3(),
  _pdM = new THREE.Matrix4(),
  _pdN = new THREE.Matrix4();
/* une aile droite, à plat : le contour, puis les dessins par-dessus. [couleur, x, z, longueur, largeur, angle] ; d : le revers */
const pdpAile = (k, dessus, revers) => {
  const pose = ([c, x, z, l, w, a = 0], y) => [
    Forme.sphere(0.001, l > 5 ? 11 : 7, 4),
    c,
    Forme.place(k * x * 0.001, y, z * 0.001, l, 0.16, w, 0, -k * a)
  ];
  return Forme.assembler([
    ...dessus.map((d, i) => pose(d, 0.00004 + i * 0.00007)),
    ...revers.map((d, i) => pose(d, -0.00012 - i * 0.00007))
  ]);
};
const PDDESSINS = [
  /* machaon : jaune, nervures noires, une queue, une tache rouge */
  [
    [
      ['#241e1c', 5.6, 2.6, 6, 3.6, 0.42],
      ['#f6d64a', 4.9, 2.2, 4.6, 2.6, 0.42],
      ['#241e1c', 5.1, 2.7, 4.4, 0.32, 0.6],
      ['#241e1c', 5.2, 1.7, 4.2, 0.3, 0.3],
      ['#241e1c', 3.9, -3.3, 4, 3.3, -0.55],
      ['#f6d64a', 3.4, -2.8, 3, 2.4, -0.55],
      ['#241e1c', 4.4, -7.4, 0.55, 2.4, 0.1],
      ['#5a86c8', 5, -4.6, 1.5, 0.6, -0.5],
      ['#d8432c', 2.7, -5.2, 0.8, 0.7]
    ],
    [
      ['#f0dc84', 5.6, 2.6, 6, 3.5, 0.42],
      ['#f0dc84', 3.9, -3.3, 3.9, 3.2, -0.55]
    ]
  ],
  /* paon-du-jour : rouille, quatre yeux */
  [
    [
      ['#6e3022', 5.2, 2.6, 5.4, 3.7, 0.42],
      ['#c8472c', 4.7, 2.3, 4.6, 3, 0.42],
      ['#241c22', 4.2, 4.1, 1.7, 0.8, 0.5],
      ['#f4d27a', 7.6, 4.2, 1.7, 1.6],
      ['#33294a', 7.8, 4.3, 1.15, 1.1],
      ['#86a8e8', 8.1, 4.5, 0.5, 0.6],
      ['#6e3022', 4, -3.2, 4.2, 3.5, -0.5],
      ['#c8472c', 3.4, -2.6, 3, 2.5, -0.5],
      ['#e8dcc0', 5.4, -4.2, 1.7, 1.6],
      ['#23202e', 5.4, -4.2, 1.25, 1.2],
      ['#6f9ae6', 5.6, -4.1, 0.65, 0.65]
    ],
    [
      ['#33281f', 5.2, 2.6, 5.4, 3.6, 0.42],
      ['#2c231d', 4, -3.2, 4.1, 3.4, -0.5],
      ['#584736', 5.4, 2.4, 0.5, 3, 0.1]
    ]
  ],
  /* azuré */
  [
    [
      ['#f2f6ff', 5, 2.3, 5.2, 3.6, 0.4],
      ['#6fa0ee', 4.7, 2.1, 4.7, 3.1, 0.4],
      ['#f2f6ff', 3.7, -2.9, 3.9, 3.2, -0.5],
      ['#7faaf2', 3.4, -2.6, 3.4, 2.7, -0.5]
    ],
    [
      ['#cfcbc2', 5, 2.3, 5.1, 3.5, 0.4],
      ['#c6c0b4', 3.7, -2.9, 3.8, 3.1, -0.5],
      ...[
        [6.4, 3.4],
        [5, 1.2],
        [4.6, -3.4],
        [2.8, -4.4]
      ].map(([x, z]) => ['#3a3430', x, z, 0.5, 0.5])
    ]
  ],
  /* morpho : du ciel dessus, une feuille dessous */
  [
    [
      ['#15182a', 5.8, 2.6, 6.2, 3.9, 0.42],
      ['#2f86f0', 5, 2.2, 5.1, 3.2, 0.42],
      ['#7cc4ff', 3.9, 1.8, 3.3, 2, 0.42],
      ['#15182a', 4.3, -3.4, 4.7, 4, -0.5],
      ['#2f86f0', 3.7, -2.9, 3.8, 3.2, -0.5],
      ['#7cc4ff', 2.9, -2.2, 2.4, 2, -0.5]
    ],
    [
      ['#7d6044', 5.8, 2.6, 6.2, 3.8, 0.42],
      ['#6f543b', 4.3, -3.4, 4.7, 3.9, -0.5],
      ...[
        [6.6, 3.4],
        [5.6, -3.4],
        [3.2, -5]
      ].flatMap(([x, z]) => [
        ['#e8c878', x, z, 1.15, 1.15],
        ['#241c18', x, z, 0.75, 0.75]
      ])
    ]
  ],
  /* apollon : du papier, des points rouges */
  [
    [
      ['#cfd2cc', 5.6, 2.5, 5.9, 3.8, 0.4],
      ['#fbfaf4', 5, 2.2, 5.1, 3.3, 0.4],
      ['#2b2a2e', 4.6, 3.7, 1, 0.8],
      ['#2b2a2e', 6.6, 3.6, 0.8, 0.8],
      ['#2b2a2e', 6.4, 1, 0.7, 0.6],
      ['#fbfaf4', 4.2, -3.2, 4.4, 3.8, -0.5],
      ['#2b2a2e', 5.2, -2.8, 1.15, 1.15],
      ['#e03c2c', 5.2, -2.8, 0.8, 0.8],
      ['#2b2a2e', 3.6, -4.9, 1.1, 1.1],
      ['#e03c2c', 3.6, -4.9, 0.75, 0.75]
    ],
    [
      ['#eceadf', 5.6, 2.5, 5.8, 3.7, 0.4],
      ['#eceadf', 4.2, -3.2, 4.3, 3.7, -0.5],
      ['#e03c2c', 5.2, -2.8, 0.9, 0.9],
      ['#e03c2c', 3.6, -4.9, 0.8, 0.8]
    ]
  ]
];
const pdpAiles = PDDESSINS.map(([d, r]) => [Forme.enNombre(pdpAile(1, d, r), PDN), Forme.enNombre(pdpAile(-1, d, r), PDN)]),
  pdpCorps = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0009, 6, 5), '#2a2320', Forme.place(0, 0.0004, 0.0008, 1, 1, 2)],
      [Forme.sphere(0.0007, 6, 5), '#3a302a', Forme.place(0, 0.0003, -0.0034, 0.9, 0.9, 4)],
      [Forme.sphere(0.0008, 6, 5), '#2a2320', Forme.place(0, 0.0006, 0.0032)],
      ...[1, -1].map(k =>
        Forme.branche(Forme.point(k * 0.0004, 0.0009, 0.0036), Forme.point(k * 0.0026, 0.0022, 0.0078), 0.00016, 0.00026, '#2a2320')
      )
    ]),
    PDN * 5
  );
const pdpTous = [pdpCorps, ...pdpAiles.flat()];
Z2M.push(...pdpTous);
papillonsDesPays.brancher();
