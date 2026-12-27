/* ================= v453 : les petits de l'herbe =================
   Au bord de la coupe, tout près du verre : les brins, et ceux qui y vivent. Chacun a sa place dans le paysage et n'en change pas.
   Sous les arbres, la cigale d'en bas dans sa loge, et les fils des champignons d'une racine à l'autre. */
Object.assign(HabitantsDeLaLoupe.MODELES, {
  brin: () => PetitsDeLHerbe.touffe(),
  coccinelle: () =>
    Forme.assembler([
      [Forme.sphere(0.05, 12, 8), '#e0382e', Forme.placeSimple(0, 0.028, 0, 1.1, 0.85, 1)],
      [Forme.sphere(0.028, 8, 6), '#241c1c', Forme.placeSimple(0.055, 0.024, 0)],
      [Forme.boite(0.1, 0.012, 0.006), '#241c1c', Forme.placeSimple(-0.004, 0.067, 0)],
      ...[1, -1].flatMap(s => [
        [Forme.sphere(0.011, 6, 5), '#241c1c', Forme.placeSimple(0.018, 0.058, s * 0.026)],
        [Forme.sphere(0.012, 6, 5), '#241c1c', Forme.placeSimple(-0.022, 0.05, s * 0.034)],
        [Forme.sphere(0.007, 5, 4), '#ffffff', Forme.placeSimple(0.072, 0.034, s * 0.014)],
        ...[-0.03, 0, 0.03].map(x => [Forme.boite(0.008, 0.03, 0.02), '#241c1c', Forme.placeSimple(x, 0.008, s * 0.046)])
      ])
    ]),
  escargot: () => PetitsDeLHerbe.escargot(),
  chenille: () =>
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#fff', Forme.placeSimple(0, 0.03, 0)],
      ...[1, -1].map(s => [Forme.sphere(0.008, 5, 4), '#5a4030', Forme.placeSimple(0, 0.004, s * 0.014)])
    ]),
  sauterelle: () =>
    Forme.assembler([
      [Forme.sphere(0.035, 9, 7), '#8ac04a', Forme.placeSimple(0, 0.06, 0, 2.2, 0.8, 0.75)],
      [Forme.sphere(0.028, 9, 7), '#9ace58', Forme.placeSimple(0.085, 0.072, 0, 0.95, 1.15, 0.9)],
      [Forme.sphere(0.03, 8, 6), '#6aa038', Forme.placeSimple(-0.035, 0.078, 0, 2.3, 0.45, 0.6)],
      ...[1, -1].flatMap(s => [
        [Forme.sphere(0.008, 5, 4), '#17110d', Forme.placeSimple(0.098, 0.084, s * 0.021)],
        Forme.branche(Forme.point(-0.01, 0.06, s * 0.03), Forme.point(-0.07, 0.135, s * 0.045), 0.013, 0.007, '#7ab040'),
        Forme.branche(Forme.point(-0.07, 0.135, s * 0.045), Forme.point(-0.1, 0.0, s * 0.05), 0.006, 0.004, '#6aa038'),
        Forme.branche(Forme.point(0.05, 0.05, s * 0.02), Forme.point(0.07, 0, s * 0.045), 0.005, 0.004, '#6aa038'),
        Forme.branche(Forme.point(0.1, 0.095, s * 0.01), Forme.point(0.19, 0.15, s * 0.04), 0.0035, 0.002, '#4a6a28')
      ])
    ]),
  scarabee: () =>
    Forme.assembler([
      [Forme.sphere(0.055, 11, 8), '#2c3450', Forme.placeSimple(0, 0.045, 0, 1.25, 0.8, 0.95)],
      [Forme.sphere(0.036, 9, 7), '#3c4870', Forme.placeSimple(0.068, 0.04, 0, 0.9, 0.85, 1.1)],
      [Forme.cone(0.01, 0.05, 5), '#1c2238', Forme.placeSimple(0.095, 0.07, 0)],
      ...[1, -1].flatMap(s =>
        [-0.04, 0.005, 0.05].map(x =>
          Forme.branche(Forme.point(x, 0.035, s * 0.04), Forme.point(x + (x > 0 ? 0.02 : -0.02), 0, s * 0.078), 0.007, 0.005, '#1c2238')
        )
      )
    ]),
  aile: () => {
    const g = Forme.sphere(0.06, 10, 7);
    return Forme.assembler([
      [g, '#ffffff', Forme.placeSimple(0.022, 0, 0.055, 0.85, 0.06, 1)],
      [g, '#f4e8f4', Forme.placeSimple(-0.035, 0, 0.045, 0.65, 0.06, 0.8)]
    ]);
  },
  corps: () => Forme.assembler([[Forme.sphere(0.014, 7, 5), '#3a2c28', Forme.placeSimple(0, 0, 0, 4, 1, 1)]]),
  champignon: () =>
    Forme.assembler([
      [Forme.cylindre(0.022, 0.03, 0.11, 8), '#f6ecd8', Forme.placeSimple(0, 0.05, 0)],
      [Forme.sphere(0.07, 12, 8), '#ffffff', Forme.placeSimple(0, 0.11, 0, 1, 0.6, 1)]
    ]),
  perceneige: () =>
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.15, 0), 0.007, 0.005, '#4c9a48'),
      Forme.branche(Forme.point(0.012, 0.15, 0), Forme.point(0.05, 0.165, 0), 0.005, 0.004, '#4c9a48'),
      ...[-1, 0, 1].map(i => [
        Forme.sphere(0.022, 8, 6),
        '#ffffff',
        matriceTournee(0.055 + i * 0.016, 0.135, 0.004, 0.62, 1.4, 0.7, 0, i * 0.35)
      ]),
      [Forme.cone(0.013, 0.1, 5), '#3f8a40', matriceTournee(-0.02, 0.045, 0, 1, 1, 0.4, 0, 0.3)]
    ]),
  petitCrabe: () =>
    Forme.assembler([
      [Forme.sphere(0.05, 11, 8), '#e8683a', Forme.placeSimple(0, 0.05, 0, 1.35, 0.7, 0.9)],
      ...[1, -1].flatMap(s => [
        [Forme.cylindre(0.005, 0.005, 0.035, 5), '#e8683a', Forme.placeSimple(s * 0.022, 0.09, 0.025)],
        [Forme.sphere(0.011, 6, 5), '#17110d', Forme.placeSimple(s * 0.022, 0.112, 0.025)],
        [Forme.sphere(s > 0 ? 0.03 : 0.02, 8, 6), '#f4925a', Forme.placeSimple(s * 0.085, 0.07, 0.03, 0.9, 1.1, 0.7)],
        ...[0, 1, 2].map(i =>
          Forme.branche(
            Forme.point(s * 0.05, 0.045, -0.02 + i * 0.01),
            Forme.point(s * (0.105 + i * 0.008), 0, -0.03 + i * 0.022),
            0.008,
            0.004,
            '#c8502a'
          )
        )
      ])
    ]),
  loge: () => new THREE.SphereGeometry(0.17, 14, 9),
  cigale: () =>
    Forme.assembler([
      [Forme.sphere(0.06, 10, 8), '#c89058', Forme.placeSimple(-0.03, 0.05, 0, 1.5, 0.95, 0.9)],
      [Forme.sphere(0.046, 10, 8), '#d8a468', Forme.placeSimple(0.07, 0.055, 0)],
      ...[-0.09, -0.06, -0.03].map(x => [Forme.boite(0.006, 0.09, 0.08), '#a06c3c', Forme.placeSimple(x, 0.05, 0)]),
      ...[1, -1].flatMap(s => [
        [Forme.sphere(0.013, 6, 5), '#17110d', Forme.placeSimple(0.1, 0.075, s * 0.028)],
        Forme.branche(Forme.point(0.06, 0.03, s * 0.03), Forme.point(0.13, 0.0, s * 0.05), 0.014, 0.008, '#a06c3c'),
        Forme.branche(Forme.point(-0.03, 0.02, s * 0.04), Forme.point(-0.05, -0.02, s * 0.06), 0.009, 0.005, '#a06c3c')
      ])
    ]),
  mycel: () => PetitsDeLHerbe.fils()
});

class PetitsDeLHerbe {
  /* sur la largeur de la paroi, chacun sa place : quoi, où, sur quelles terres */
  static PLACES = [
    { quoi: 'coccinelle', x: 0.3, sols: ['herbe', 'foret', 'savane', 'mont', 'rouge'], nom: 'La coccinelle' },
    { quoi: 'escargot', x: 0.85, sols: ['herbe', 'foret', 'jungle', 'tourbe'], nom: 'L’escargot' },
    { quoi: 'chenille', x: 1.4, sols: ['herbe', 'foret', 'jungle', 'mont'], nom: 'La chenille' },
    { quoi: 'champignon', x: 1.85, sols: ['foret', 'jungle', 'herbe'], nom: 'Les champignons' },
    { quoi: 'perceneige', x: 1.9, sols: ['herbe', 'foret', 'mont'], nom: 'Les perce-neige' },
    { quoi: 'sauterelle', x: 2.35, sols: ['herbe', 'savane', 'rouge', 'mont'], nom: 'La sauterelle' },
    { quoi: 'scarabee', x: 2.85, sols: ['foret', 'savane', 'sable', 'rouge', 'jungle'], nom: 'Le scarabée' },
    { quoi: 'papillon', x: 3.1, sols: ['herbe', 'jungle', 'savane', 'mont'], nom: 'Le papillon' },
    { quoi: 'petitCrabe', x: 0.7, sols: ['plage'], nom: 'Le petit crabe' },
    { quoi: 'petitCrabe', x: 2.4, sols: ['plage'], nom: 'Le petit crabe' }
  ];

  static VERT = new THREE.Color();
  dehors = {};

  constructor(habitants) {
    this.hab = habitants;
    this.monde = habitants.monde;
  }

  static touffe() {
    const L = [];
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.2,
        h = 0.3 - 0.045 * Math.abs(i - 2) - 0.03 * (i % 2),
        z = 0.02 * Math.cos(i * 2.3);
      let x = (i - 2) * 0.014,
        y = -0.03;
      for (let k = 0; k < 4; k++) {
        const x1 = x + (h / 4) * Math.sin(a * (0.6 + k * 0.7)),
          y1 = y + (h / 4) * Math.cos(a * (0.6 + k * 0.7));
        L.push(Forme.branche(Forme.point(x, y, z), Forme.point(x1, y1, z), 0.012 * (1 - k * 0.24), 0.012 * (0.76 - k * 0.24), '#ffffff'));
        x = x1;
        y = y1;
      }
    }
    return Forme.assembler(L);
  }

  static escargot() {
    const L = [
      [Forme.sphere(0.03, 9, 7), '#e0c49a', Forme.placeSimple(0, 0.022, 0, 3, 0.7, 0.95)],
      [Forme.sphere(0.028, 9, 7), '#e8d0a8', Forme.placeSimple(0.09, 0.045, 0, 0.9, 1.2, 0.85)]
    ];
    for (let i = 0; i < 13; i++) {
      const a = i * 0.72,
        r = 0.052 * (1 - i / 15);
      L.push([
        Forme.sphere(0.036 * (1 - i / 20), 9, 7),
        i % 2 ? '#b8743c' : '#d8985a',
        Forme.placeSimple(-0.012 - r * Math.cos(a), 0.085 + r * Math.sin(a), 0.003 * i, 1, 1, 0.95)
      ]);
    }
    for (const s of [1, -1])
      L.push(Forme.branche(Forme.point(0.1, 0.07, s * 0.01), Forme.point(0.125, 0.125, s * 0.024), 0.005, 0.004, '#e8d0a8'), [
        Forme.sphere(0.009, 6, 5),
        '#3a2c28',
        Forme.placeSimple(0.126, 0.128, s * 0.024)
      ]);
    return Forme.assembler(L);
  }

  /* des fils très fins, qui se partagent en allant de part et d'autre */
  static fils() {
    const L = [],
      suite = (x, y, a, n, r) => {
        for (let i = 0; i < n; i++) {
          a += 0.28 * Math.sin(i * 1.3 + y * 7 + x * 4);
          const x1 = x + 0.05 * Math.cos(a),
            y1 = y + 0.05 * Math.sin(a);
          L.push(Forme.branche(Forme.point(x, y, 0), Forme.point(x1, y1, 0), r, r * 0.9, '#ffffff'));
          if (i % 3 === 2 && n > 3) suite(x1, y1, a + (i % 2 ? 0.8 : -0.8), n >> 1, r * 0.8);
          x = x1;
          y = y1;
        }
      };
    for (const s of [0, Math.PI]) {
      suite(0, 0, s - 0.15, 12, 0.0042);
      suite(0, -0.08, s + (s ? 0.5 : -0.5), 10, 0.0036);
    }
    return Forme.assembler(L);
  }

  /* qui est dehors, selon la saison, l'heure et la pluie ? On n'en change pas pendant que la loupe file. */
  sortir() {
    const s = ecosysteme.si,
      jour = this.monde.jour > 0.4,
      pluie = !!loupe.lieu && Planete.pleut(loupe.lieu);
    this.dehors = {
      coccinelle: s !== 3 && jour && !pluie,
      escargot: s !== 3 && (pluie || !jour || s !== 1),
      chenille: s < 2,
      champignon: s === 2,
      perceneige: s === 3,
      sauterelle: s === 1 && jour,
      scarabee: s !== 3,
      papillon: s < 2 && jour && !pluie,
      petitCrabe: 1,
      luciole: s === 1 && !jour
    };
    this.vert = ['#5cb83e', '#6cae3e', '#a89a48', '#8a9468'][s];
  }

  vivre(now) {
    const M = this.monde,
      H = this.hab;
    this.vus = [];
    if (H.pose || !this.vert) this.sortir();
    if (M.eau > 0.05 || M.fondu > 1.6) return;
    this.brins(now);
    for (const o of PetitsDeLHerbe.PLACES) {
      if (!this.dehors[o.quoi]) continue;
      const x = M.enroule(o.x, ParoiDesCouches.LARGE);
      if (Math.abs(x) > 1.3 || !o.sols.includes(M.paysEn(x)) || M.estCreuse(x, M.sommet(x) - 0.05, 0.05)) continue;
      this[o.quoi](x, now);
      this.vus.push({ x, nom: o.nom });
    }
  }

  /* posé sur le sol, un peu en avant */
  poser(quoi, x, y, z, taille, tour = 0, penche = 0, couleur, max = 24, trait = 0.005) {
    this.hab.poser(
      quoi,
      max,
      trait,
      x,
      this.monde.sommet(x) + 0.012 + y,
      MondeDeLaLoupe.creusement(x) + z,
      taille,
      tour,
      penche,
      0,
      couleur
    );
  }

  pente(x) {
    const M = this.monde;
    return Math.atan2(M.sommet(x + 0.06) - M.sommet(x - 0.06), 0.12);
  }

  brins(now) {
    const M = this.monde;
    for (let i = 0; i < 13; i++) {
      const x = M.enroule(((i * 0.618034) % 1) * ParoiDesCouches.LARGE, ParoiDesCouches.LARGE),
        pays = M.paysEn(x);
      if (Math.abs(x) > 1.4 || !MondeDeLaLoupe.HERBEUX.includes(pays) || M.estCreuse(x, M.sommet(x) - 0.05, 0.05)) continue;
      _nC
        .set(this.vert)
        .lerp(
          PetitsDeLHerbe.VERT.set(pays === 'savane' ? '#d0b050' : pays === 'foret' ? '#3f8a44' : '#7ac84e'),
          pays === 'herbe' ? 0.3 * ((i * 0.37) % 1) : 0.5
        )
        .multiplyScalar(0.45 + 0.55 * M.jour);
      this.poser(
        'brin',
        x,
        0,
        -0.14 - 0.1 * (i % 3),
        0.75 + 0.4 * ((i * 0.77) % 1),
        i,
        0.06 * Math.sin(now * 1.1 + i * 1.7) * leVent,
        _nC,
        16,
        0.004
      );
    }
  }

  coccinelle(x, now) {
    /* elle monte le long d'un brin, réfléchit en haut, redescend */
    const u = 0.5 - 0.5 * Math.cos(now * 0.22),
      monte = Math.sin(now * 0.22) > 0;
    _nC.set(this.vert).multiplyScalar(0.45 + 0.55 * this.monde.jour);
    this.poser('brin', x, 0, -0.06, 1.15, 0.4, 0, _nC, 16, 0.004);
    this.poser('coccinelle', x + 0.018, 0.02 + 0.24 * u, -0.045, 0.8, 0, monte ? Math.PI / 2 : -Math.PI / 2, WHITE);
  }

  escargot(x, now) {
    const a = x + 0.16 * Math.sin(now * 0.05);
    this.poser('escargot', a, 0, 0.0, 1.05 + 0.03 * Math.sin(now * 0.9), Math.cos(now * 0.05) > 0 ? 0.25 : Math.PI - 0.25, 0, WHITE);
  }

  chenille(x, now) {
    /* une vague passe de la queue à la tête */
    const a = x + 0.12 * Math.sin(now * 0.07),
      M = this.monde;
    /* ses anneaux se touchent toujours, même quand la pente est raide */
    let px = a - 0.13;
    for (let i = 0; i < 9; i++) {
      _nC.set(i === 8 ? '#f0c040' : i % 2 ? '#7cc850' : '#a4dc68');
      this.poser('chenille', px, 0.024 * Math.max(0, Math.sin(now * 2.6 - i * 0.8)), 0, i === 8 ? 1.12 : 0.95, 0, 0, _nC, 20);
      px += 0.036 / Math.hypot(1, (M.sommet(px + 0.03) - M.sommet(px)) / 0.03);
    }
  }

  champignon(x) {
    for (let i = 0; i < 4; i++) {
      _nC.set(['#c8402e', '#d8954a', '#c8402e', '#b87840'][i]);
      this.poser('champignon', x - 0.13 + i * 0.09, 0, -0.03 - 0.05 * (i % 2), [1.15, 0.7, 0.85, 0.5][i], i, 0.1 * Math.sin(i * 2), _nC);
    }
  }

  perceneige(x, now) {
    for (let i = 0; i < 5; i++)
      this.poser(
        'perceneige',
        x - 0.16 + i * 0.08,
        0,
        -0.03 - 0.04 * (i % 2),
        0.95 + 0.25 * Math.sin(i * 2.2),
        i % 2 ? 0.3 : 2.9,
        0.05 * Math.sin(now * 1.2 + i),
        WHITE
      );
  }

  sauterelle(x, now) {
    /* elle attend, puis d'un bond passe de l'autre côté */
    const c = now / 7,
      n = Math.floor(c),
      u = clamp((c - n) * 7 - 6.2, 0, 0.8) / 0.8,
      s = n % 2 ? -1 : 1;
    this.poser(
      'sauterelle',
      x + s * lerp(-0.14, 0.14, u),
      0.34 * Math.sin(Math.PI * u),
      -0.02,
      1,
      s > 0 ? 0.2 : Math.PI - 0.2,
      0.5 * Math.cos(Math.PI * u) * (u > 0 && u < 1 ? 1 : 0),
      WHITE
    );
  }

  scarabee(x, now) {
    const t = now * 0.09,
      a = x + 0.2 * Math.sin(t),
      s = Math.cos(t) > 0 ? 1 : -1;
    this.poser('scarabee', a, 0.003 * Math.abs(Math.sin(now * 9)), 0, 0.95, s > 0 ? 0.15 : Math.PI - 0.15, this.pente(a), WHITE);
    if (this.monde.paysEn(x) !== 'savane') return;
    _nC.set('#8a6440');
    this.poser('goutte', a + s * 0.13, 0.055, 0, 0.62, 0, -now * 0.6 * s, _nC, 90, 0.02);
  }

  papillon(x, now) {
    const b = 0.35 + 0.95 * Math.abs(Math.sin(now * 5.5)),
      px = x + 0.16 * Math.sin(now * 0.5),
      y = 0.36 + 0.07 * Math.sin(now * 1.3),
      m = this.hab.peuple('aile', 4, 0.004),
      z = -0.02,
      sol = this.monde.sommet(x) + y;
    _nC.set('#f0a03a');
    for (const s of [1, -1]) {
      if (m.n >= 4) return;
      const o = MondeDeLaLoupe.O;
      o.position.set(px, sol, z);
      o.rotation.set(s > 0 ? -b : Math.PI + b, 0, 0.35, 'ZYX');
      o.scale.setScalar(1);
      o.updateMatrix();
      m.setMatrixAt(m.n, o.matrix);
      m.setColorAt(m.n++, _nC);
      o.rotation.order = 'XYZ';
    }
    this.hab.poser('corps', 4, 0.004, px, sol, z, 1, 0, 0.35, 0);
  }

  petitCrabe(x, now) {
    /* toujours de côté, par petites courses */
    const u = now * 0.35 + x * 0,
      f = Math.floor(u),
      a = (n => 0.13 * Math.sin(n * 2.4))(f),
      b = 0.13 * Math.sin((f + 1) * 2.4),
      k = clamp((u - f) * 4 - 3, 0, 1);
    this.poser('petitCrabe', x + lerp(a, b, k), k > 0 && k < 1 ? 0.006 * Math.abs(Math.sin(now * 20)) : 0, 0, 0.9, 0, 0, WHITE);
  }

  /* --- sous les arbres --- */
  autourDesRacines(t, y, now) {
    const M = this.monde,
      pays = M.paysEn(t.x),
      s = t.sens ? 1 : -1;
    if (pays === 'foret' || pays === 'jungle') {
      _nC.set('#b8a890').lerp(PetitsDeLHerbe.VERT.set('#f0dc9a'), 0.5 + 0.5 * Math.sin(now * 0.8 + t.x));
      t.fils = 1;
      this.hab.poser('mycel', 6, 0, t.x, y - 0.42, MondeDeLaLoupe.creusement(t.x) + 0.05, 1.1, 0, 0, 0, _nC);
    } else if (['herbe', 'savane', 'rouge'].includes(pays)) {
      const x = t.x + s * 0.42,
        b = y - 0.95;
      if (M.estCreuse(x, b, 0.2)) return;
      t.cigale = x;
      _nC.set('#1c1410');
      const z = MondeDeLaLoupe.creusement(x);
      this.loge(x, b, z);
      this.hab.poser('cigale', 6, 0.007, x, b - 0.07 + 0.004 * Math.sin(now * 1.2), z + 0.03, 1.05, s > 0 ? Math.PI : 0, 0, 0);
    }
  }

  /* un creux tout rond, juste à sa taille */
  loge(x, y, z) {
    const m = this.hab.peuple('loge', 6, 0),
      o = MondeDeLaLoupe.O;
    if (m.n >= 6) return;
    o.position.set(x, y, z);
    o.rotation.set(0, 0, 0);
    o.scale.set(1.25, 0.95, 0.06);
    o.updateMatrix();
    m.setMatrixAt(m.n, o.matrix);
    m.setColorAt(m.n++, _nC);
  }

  /* le nom de celui que l'on a sous les yeux, à la surface */
  nom(profondeur) {
    if (profondeur > 0.12 || profondeur < -0.4) return '';
    const v = this.vus.filter(v => Math.abs(v.x) < 0.3).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0];
    return v ? v.nom : '';
  }

  pages(profondeur) {
    const L = [];
    for (const t of this.hab.troncs || []) {
      if (t.fils && Math.abs(t.x) < 0.8 && profondeur > 0.2 && profondeur < 1.2) L.push('utmycel');
      if (t.cigale !== undefined && Math.abs(t.cigale) < 0.8 && Math.abs(profondeur - 1) < 0.7) L.push('utcigale');
    }
    return L;
  }
}
