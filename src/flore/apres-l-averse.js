/* ================= v352 : les champignons après la pluie =================
   Il a plu, il fait doux : pendant un moment il ne se passe rien. Puis la terre se bombe, une tête pousse, un chapeau s'ouvre.
   Chacun son heure : le coprin est fondu avant le soir, la girolle dure. Dans l'herbe les rosés font un arc ; au bois, un cèpe attend qu'on le trouve. */
class ApresLAverse extends Systeme {
  L = [];
  /* les coins qui ont bu */
  bu = 0;
  t = 0;
  st = { pousses: 0, encre: 0, goutes: 0 };

  constructor() {
    super('ALA');
  }

  recommencer() {
    this.L = [];
    this.bu = this.t = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  static saison() {
    return ecosysteme.si === 2 || ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.45);
  }

  vivre(dt) {
    if (relief.play || !foretsEnMarche.pose) return;
    for (const g of this.L) this.grandir(g, dt);
    if (this.L.some(g => g.k <= 0)) this.L = this.L.filter(g => g.k > 0);
    if ((this.t -= dt) > 0) return;
    this.t = 1;
    const vc = contemplation.vc,
      pl = Planete.pleut(vc);
    if (pl) this.bu = Math.min(30, this.bu + 1);
    else if (this.bu > 5 && ApresLAverse.saison()) {
      /* l'averse est passée : trois ou quatre ronds, l'un après l'autre */
      this.bu -= 6;
      if (this.L.length < AVSN) this.semer(vc);
    } else this.bu = Math.max(0, this.bu - 0.3);
  }

  semer(vc) {
    const bois = Math.random() < 0.7,
      sp = bois
        ? pick(ecosysteme.si === 2 ? ['cepe', 'girolle', 'amanite', 'cepe', 'coprin'] : ['girolle', 'coprin', 'cepe'])
        : pick(['rose', 'coprin']);
    let q = null;
    if (bois) {
      const T = arbres.filter(t => !t.dead && t.amt >= 1.5 && humeurDuClimat(t) < 0.6 && t.p.dot(vc) > 0.965);
      for (let i = 0; i < 8 && !q && T.length; i++)
        q = Sphere.autourDe(pick(T).p, 0.04, z => sousBois.convient(z) && Planete.convientAuxCerfs(z), 4);
    } else q = Sphere.autourDe(vc, 0.16, z => convientAuPaturage(z) && Planete.bruitDeForet(z) < 0.3 && Planete.estLibrePourPousser(z), 20);
    if (!q || humeurDuClimat({ p: q }) > 0.5 || Planete.altitude(q) < 0.024 || this.L.some(g => Sphere.distance(g.p, q) < 0.03)) return;
    const E = AVSE[sp],
      n = E.n + Math.floor(Math.random() * 3),
      g = { sp, p: q, h: Sphere.capAuHasard(q), t: -rnd(6, 16), k: 1, C: [] };
    for (let i = 0; i < n; i++) {
      /* les rosés en arc, les autres en famille */
      const a = sp === 'rose' ? i * 0.42 : i * 2.4,
        r = sp === 'rose' ? 0.021 : E.e * Math.sqrt(i + 0.3),
        p = Sphere.decaler(q, r, a + rnd(-0.15, 0.15), new V3());
      if (Planete.convientAuxCerfs(p))
        g.C.push({ p, h: Sphere.capAuHasard(p), d: rnd(0, 12), s: E.s * rnd(0.65, 1.2), pe: rnd(-0.16, 0.16) });
    }
    this.L.push(g);
    this.st.pousses++;
  }

  grandir(g, dt) {
    g.t += dt;
    const E = AVSE[g.sp];
    if (g.t > E.vie || (ecosysteme.si === 3 && ecosysteme.f > 0.15)) {
      if (g.sp === 'coprin' && g.k === 1) this.st.encre++;
      g.k -= dt / (g.sp === 'coprin' ? 14 : 24);
    }
    /* qui passe avec faim en prend un */
    if (g.t > 20 && (g.v = (g.v || rnd(2, 5)) - dt) <= 0) {
      g.v = 3;
      if (g.sp === 'amanite' || g.sp === 'coprin') return;
      const e = [...betesDesPays.boars, ...contemplation.walkers].find(
          e => (e.st === 'root' || e.st === 'graze') && Sphere.distance(e.p, g.p) < 0.022
        ),
        c = e && g.C.find(c => !c.mg && Sphere.distance(c.p, e.p) < 0.03);
      if (c) {
        c.mg = 1;
        this.st.goutes++;
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of avsAll) m.count = 0;
    if (relief.play || positionDeVue.d > 17) return;
    for (const g of this.L) {
      if (g.p.dot(contemplation.vc) < 0.93) continue;
      const E = AVSE[g.sp],
        fin = 1 - g.k;
      for (const c of g.C) {
        const t = g.t - c.d;
        if (t < 0) continue;
        c.k = clamp((c.k ?? 1) - (c.mg ? rdt * 1.5 : 0), 0, 1);
        if (c.k <= 0) continue;
        /* la terre se bombe, la tête sort, le pied s'allonge, le chapeau s'ouvre */
        const u = Sphere.adoucir(0, E.d, t),
          bo = Sphere.adoucir(0, 0.18, u) * (1 - Sphere.adoucir(0.3, 0.6, u)),
          ha = Sphere.adoucir(0.12, 0.75, u) * c.k,
          ou = Sphere.adoucir(0.45, 1, u),
          enc = g.sp === 'coprin' ? fin : 0,
          s = c.s * (1 - 0.25 * (g.sp === 'coprin' ? 0 : fin)),
          r = Planete.rayonDuSol(c.p);
        if (bo > 0.03) {
          Dessin.repereEn(c.p, c.h, r - 0.004, s * bo * 1.2);
          Dessin.ajouter(avsB, _zM);
        }
        if (ha < 0.04) continue;
        const y = E.y * (0.35 + 0.65 * ha) * (1 - 0.35 * (g.sp === 'coprin' ? enc : fin));
        Dessin.repereEn(c.p, c.h, r - 0.004, s, c.pe + 0.5 * fin * (c.pe > 0 ? 1 : -1), 0);
        _avsM.copy(_zM);
        _avsN.copy(_avsM).scale(_zS.set(E.p * (0.7 + 0.3 * ha), y / 0.04, E.p * (0.7 + 0.3 * ha)));
        Dessin.ajouter(avsP, _avsN, _souK.set(E.cp).lerp(_avsC.set('#6e5a44'), fin * 0.7));
        /* fermé il est rond ; ouvert il est large */
        const lx = (0.5 + 0.5 * ou) * E.l * (0.5 + 0.5 * ha) * (1 - 0.35 * enc),
          ly = (1.25 - 0.4 * ou) * E.h * (0.5 + 0.5 * ha) * (1 - 0.72 * enc);
        _avsN
          .copy(_avsM)
          .multiply(_avsO.makeTranslation(0, y, 0))
          .scale(_zS.set(lx, ly, lx));
        _souK.set(E.c).lerp(_avsC.set(g.sp === 'coprin' ? '#16130f' : '#7a5c3e'), g.sp === 'coprin' ? Math.min(1, enc * 1.6) : fin * 0.75);
        Dessin.ajouter({ girolle: avsG, amanite: avsA, coprin: avsK }[g.sp] || avsC, _avsN, _souK);
        /* l'encre goutte */
        if (enc > 0.25 && enc < 0.95) {
          const v = (now * 0.6 + c.d) % 1;
          _avsN.copy(_avsM).multiply(_avsO.makeTranslation(0.012 * lx, y * (1 - v), 0.006));
          Dessin.ajouter(avsE, _avsN);
        }
      }
    }
    for (const m of avsAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (positionDeVue.d > 16.5) return;
    for (const g of this.L) {
      if (g.t < 1 || g.p.dot(contemplation.vc) < 0.97) continue;
      L.push({
        k: 'champignon',
        p: g.p,
        o: g,
        t:
          g.t < 9
            ? 'La terre se bombe. Quelqu’un pousse par-dessous'
            : g.k < 1
              ? g.sp === 'coprin'
                ? 'Un coprin. Il fond en encre, comme prévu'
                : 'Ils ont fait leur temps'
              : AVSE[g.sp].t
      });
    }
  }
}
const apresLAverse = new ApresLAverse();
/* n combien, e écart, s taille, y hauteur, p pied, l largeur, h bombé, d durée de la pousse, vie */
const AVSE = {
    cepe: {
      n: 2,
      e: 0.0045,
      s: 1.15,
      y: 0.034,
      p: 1.9,
      l: 1.15,
      h: 1.15,
      d: 26,
      vie: 150,
      c: '#9a6236',
      cp: '#efe2c6',
      t: 'Un cèpe. Il était là avant qu’on regarde'
    },
    girolle: {
      n: 6,
      e: 0.0036,
      s: 0.85,
      y: 0.022,
      p: 0.9,
      l: 1,
      h: 1,
      d: 24,
      vie: 170,
      c: '#f2ae32',
      cp: '#f0b848',
      t: 'Des girolles, en petites trompettes. Elles sentent l’abricot'
    },
    amanite: {
      n: 3,
      e: 0.006,
      s: 1.15,
      y: 0.048,
      p: 1.05,
      l: 1.05,
      h: 1,
      d: 24,
      vie: 130,
      c: '#ffffff',
      cp: '#fbf6ea',
      t: 'Une amanite. On la regarde, c’est tout'
    },
    coprin: {
      n: 5,
      e: 0.0035,
      s: 0.95,
      y: 0.044,
      p: 0.75,
      l: 0.72,
      h: 1.5,
      d: 16,
      vie: 46,
      c: '#f3ede0',
      cp: '#fbf8f0',
      t: 'Des coprins chevelus. Ce soir ils auront fondu'
    },
    rose: {
      n: 8,
      e: 0.004,
      s: 0.9,
      y: 0.026,
      p: 1,
      l: 1,
      h: 0.95,
      d: 20,
      vie: 110,
      c: '#fbf3ec',
      cp: '#ffffff',
      t: 'Des rosés des prés, en arc. Le rond est sous la terre'
    }
  },
  AVSN = SUR_TELEPHONE ? 8 : 12,
  _avsM = new THREE.Matrix4(),
  _avsN = new THREE.Matrix4(),
  _avsO = new THREE.Matrix4(),
  _avsC = new THREE.Color();
const avsDome = (p0, dessous) => {
  /* un chapeau : le dessus bombé, le bord roulé, des lames dessous */
  const g = new THREE.LatheGeometry(
    p0.map(([x, y]) => new THREE.Vector2(x, y)),
    14
  );
  return [
    [g, '#ffffff', Forme.place(0, 0, 0)],
    ...(dessous ? [[Forme.cylindre(p0[0][0] * 0.96, 0.004, 0.006, 14), dessous, Forme.place(0, p0[0][1] - 0.001, 0)]] : [])
  ];
};
const avsP = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.0042, 0.0058, 0.042, 9), '#ffffff', Forme.place(0, 0.021, 0)]]),
    AVSN * 11,
    0.002
  ),
  avsC = Forme.enNombreAvecContour(
    Forme.assembler(
      avsDome(
        [
          [0.022, -0.001],
          [0.0235, 0.002],
          [0.021, 0.0085],
          [0.0145, 0.0145],
          [0.007, 0.0172],
          [0.0001, 0.018]
        ],
        '#e9d9b0'
      )
    ),
    AVSN * 11,
    0.002
  ),
  avsA = Forme.enNombreAvecContour(
    Forme.assembler([
      ...avsDome(
        [
          [0.022, -0.001],
          [0.0235, 0.002],
          [0.021, 0.0085],
          [0.0145, 0.0145],
          [0.007, 0.0172],
          [0.0001, 0.018]
        ],
        '#fdf6e6'
      ).map((x, i) => (i ? x : [x[0], '#d8321f', x[2]])),
      ...Array.from({ length: 11 }, (_, i) => {
        const r = 0.0195 * Math.sqrt((i + 0.4) / 11),
          a = i * 2.4;
        return [
          Forme.sphere(0.0026, 5, 4),
          '#fffaf0',
          Forme.place(Math.cos(a) * r, 0.018 * Math.sqrt(1 - (r / 0.0238) ** 2) + 0.0005, Math.sin(a) * r, 1, 0.55, 1)
        ];
      })
    ]),
    AVSN * 11,
    0.002
  ),
  avsG = Forme.enNombreAvecContour(
    Forme.assembler(
      avsDome([
        [0.004, -0.014],
        [0.0095, -0.004],
        [0.0185, 0.004],
        [0.0215, 0.0062],
        [0.0185, 0.0078],
        [0.0085, 0.0035],
        [0.0001, 0.0005]
      ])
    ),
    AVSN * 11,
    0.002
  ),
  avsK = Forme.enNombreAvecContour(
    Forme.assembler([
      ...avsDome([
        [0.0165, -0.012],
        [0.0178, -0.009],
        [0.0168, 0.004],
        [0.0125, 0.0135],
        [0.006, 0.0182],
        [0.0001, 0.0195]
      ]),
      ...Array.from({ length: 12 }, (_, i) => [
        Forme.cone(0.0026, 0.006, 4),
        '#c9b598',
        Forme.place(
          0.0168 * Math.cos(i * 2.4),
          -0.007 + i * 0.0014,
          0.0168 * Math.sin(i * 2.4),
          1,
          1,
          1,
          0.9 * Math.sin(i * 2.4),
          0,
          -0.9 * Math.cos(i * 2.4)
        )
      ])
    ]),
    AVSN * 11,
    0.002
  ),
  avsB = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.022, 8, 5), '#6a4a30', Forme.place(0, 0, 0, 1, 0.55, 1)],
      [Forme.boite(0.012, 0.002, 0.007), '#a4602f', Forme.place(0.008, 0.0115, 0.004, 1, 1, 1, 0.2, 0.5, -0.3)],
      [Forme.boite(0.011, 0.002, 0.006), '#8a6236', Forme.place(-0.008, 0.0115, -0.003, 1, 1, 1, -0.1, 1.2, 0.35)]
    ]),
    AVSN * 11
  ),
  avsE = Forme.enNombre(new THREE.SphereGeometry(0.0016, 5, 4), 60, new THREE.MeshBasicMaterial({ color: '#0f0c0a' })),
  avsAll = [avsP, avsC, avsA, avsG, avsK, avsB, avsE];
Z2M.push(avsB, avsE);
apresLAverse.brancher();
