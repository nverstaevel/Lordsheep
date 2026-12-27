/* ================= v389 : les buissons, les ronces et les baies =================
   La ronce était une boule. Elle lance maintenant de longs arceaux qui retombent, et là où le bout touche terre une nouvelle ronce prend racine. L'hiver, il ne reste que ses tiges rouges.
   Trois autres buissons bordent les bois : l'aubépine, blanche en mai et rouge en automne ; le sureau et ses ombelles, puis ses grappes noires ; l'églantier et ses fruits, qui tiennent jusqu'aux neiges. Les grives viennent les compter. */
class RoncesEtHaies extends Systeme {
  static NOMS = ['aubepine', 'sureau', 'eglantier'];
  /* floraison [début, fin], fruit vert, fruit mûr, dernier fruit : en saisons, depuis le printemps */
  static ANNEE = [
    [0.35, 0.95, 1.2, 1.95, 3.35],
    [0.8, 1.35, 1.5, 1.85, 2.5],
    [1.0, 1.5, 1.7, 2.15, 3.8]
  ];
  L = null;
  essai = 1;
  st = { mangees: 0, venues: 0 };

  constructor() {
    super('RHA');
  }

  recommencer() {
    this.L = null;
    this.essai = 1;
  }

  planter() {
    const T = arbres.filter(t => !t.dead && !t.sap && t.amt > 1.2 && ArbreParArbre.caduc(t) > 0.7);
    if (T.length < 4) return;
    const g = meGraine(Math.abs(Math.floor(T[0].p.y * 99991)) + 53);
    this.L = [];
    for (let i = 0; i < 400 && this.L.length < RHN.haies; i++) {
      const t = T[Math.floor(g() * T.length)],
        q = Sphere.decaler(t.p, 0.05 + g() * 0.05, g() * TAU, new V3());
      if (
        !Planete.convientAuxCerfs(q) ||
        Planete.estMouille(q, 0.02) ||
        arbres.some(a => !a.dead && Sphere.distance(a.p, q) < 0.034) ||
        rochers.some(r => Sphere.distance(r.p, q) < 0.03) ||
        (arbreCreux.p && Sphere.distance(arbreCreux.p, q) < 0.1) ||
        this.L.some(o => Sphere.distance(o.p, q) < 0.045)
      )
        continue;
      const k = this.L.length % 3;
      this.L.push({ k, p: q, h: Sphere.capTire(q, g), s: 0.85 + 0.35 * g(), ph: g() * 9, d: (g() - 0.5) * 0.12, pris: 0 });
    }
    this.G = Array.from({ length: RHN.grives }, (_, i) => ({ i, st: 'loin', t: 4 + i * 6, ph: g() * 9 }));
  }

  /* la part de baies encore là, sans compter celles que l'on a mangées */
  static annee(o) {
    const s = ArbreParArbre.saison(),
      [a, b, v, m, z] = RoncesEtHaies.ANNEE[o.k],
      A = Sphere.adoucir,
      x = s + o.d;
    return {
      fleur: A(a, a + 0.18, x) * (1 - A(b - 0.15, b + 0.1, x)),
      baie: A(v, v + 0.35, x) * (1 - A(z - 0.35, z, x)),
      mur: A(m - 0.2, m + 0.15, x),
      feuille: A(0.05, 0.4, x) * (1 - A(2.45, 2.85, x)),
      roux: A(2, 2.5, x)
    };
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.L) {
      if ((this.essai -= dt) > 0) return;
      this.essai = 4;
      return this.planter();
    }
    const s = ArbreParArbre.saison();
    if (s < 1) for (const o of this.L) o.pris = 0;
    for (const b of this.G) this.grive(b, dt, s);
  }

  /* une grive : elle vient, elle picore une baie, elle regarde, elle repart */
  grive(b, dt, s) {
    b.t -= dt;
    if (b.st === 'loin') {
      if (b.t > 0) return;
      b.t = 6;
      if (s < 1.9 || positionDeVue.d > 20) return;
      const L = this.L.filter(
        o =>
          o.p.dot(contemplation.vc) > 0.965 &&
          !Horloge.faitNuit(o.p) &&
          !this.G.some(x => x.o === o && x.st !== 'loin') &&
          RoncesEtHaies.annee(o).baie * (1 - o.pris) > 0.15 &&
          RoncesEtHaies.annee(o).mur > 0.7
      );
      if (!L.length) return;
      b.o = pick(L);
      b.st = 'arrive';
      b.t = b.T = 2.6;
      b.a = rnd(0, TAU);
      b.b = rnd(0.3, 1.1);
      this.st.venues++;
    } else if (b.st === 'arrive') {
      if (b.t > 0) return;
      b.st = 'mange';
      b.t = b.T = rnd(9, 17);
    } else if (b.st === 'mange') {
      const n = Math.floor((b.T - b.t) / 2.3);
      if (n !== b.n && b.t > 0.5) {
        b.n = n;
        b.o.pris = Math.min(0.9, b.o.pris + 0.035);
        this.st.mangees++;
      }
      if (b.t > 0) return;
      b.st = 'part';
      b.t = b.T = 2.6;
    } else if (b.t <= 0) {
      b.st = 'loin';
      b.t = rnd(12, 30);
      b.o = null;
    }
  }

  /* jusqu'où va le feuillage dans cette direction, pour des bosses [x, y, z, rayon] */
  static peau(B, dx, dy, dz) {
    let t = 0.1;
    for (const [x, y, z, r] of B) {
      const b = dx * x + dy * y + dz * z,
        q = b * b - (x * x + y * y + z * z - r * r);
      if (q > 0) t = Math.max(t, b + Math.sqrt(q));
    }
    return t;
  }

  /* un point de la couronne : direction a, hauteur e ; on suit la bosse la plus en avant */
  static surLeBuisson(o, a, e) {
    const f = RHF[o.k],
      c = Math.cos(e),
      dx = Math.sin(a) * c,
      dy = Math.sin(e),
      dz = Math.cos(a) * c;
    const t = f.r * o.s * 0.97 * RoncesEtHaies.peau(RHB, dx, dy, dz);
    return _rhV.set(dx * t, f.y * o.s + dy * t * 0.93, dz * t);
  }

  dessiner(rdt, now) {
    for (const m of rhTous) m.count = 0;
    if (relief.play || positionDeVue.d > 24) return;
    this.arceaux(now);
    if (!this.L) return;
    const nei = ecosysteme.snow,
      pres = positionDeVue.d < 18;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.8 || Regard.estCache(o.p)) continue;
      const N = RoncesEtHaies.annee(o),
        f = RHF[o.k],
        v = leVent * (0.02 + 0.05 * czGustAt(o.p)) * Math.sin(now * 1.6 + o.ph);
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.004, 1, v, v * 0.5);
      _rhM.copy(_zM);
      Dessin.ajouter(rhBois, _rhN.copy(_rhM).scale(_rhS.setScalar(o.s * f.r * 7)), _rhC.set(f.bois).lerp(_snowC, nei * 0.35));
      if (N.feuille > 0.04) {
        _rhC
          .set(f.vert)
          .lerp(_rhD.set(f.roux), N.roux * 0.85)
          .lerp(_snowC, nei * 0.5);
        for (const [x, y, z, r] of RHB) {
          const e = o.s * f.r * r * (0.3 + 0.7 * N.feuille);
          Dessin.attacher(_rhN, _rhM, x * f.r * o.s, (f.y + y * f.r) * o.s, z * f.r * o.s, 0, x * 5 + o.ph);
          Dessin.ajouter(rhFeuille, _rhN.scale(_rhS.set(e, e * 0.86, e)), _rhC);
        }
      }
      if (!pres) continue;
      const nf = Math.round(N.fleur * RHN.points),
        nb = Math.round(N.baie * (1 - o.pris) * RHN.points);
      for (let i = 0; i < Math.max(nf, nb); i++) {
        const a = i * 2.4 + o.ph,
          e = -0.3 + 1.6 * ((i * 0.7549 + 0.2) % 1) ** 1.3;
        RoncesEtHaies.surLeBuisson(o, a, e);
        Dessin.attacher(_rhN, _rhM, _rhV.x, _rhV.y, _rhV.z, 1.35 - e, a);
        if (i < nf)
          Dessin.ajouter(o.k === 1 ? rhOmbelle : rhFleur, _rhO.copy(_rhN).scale(_rhS.setScalar(0.6 + 0.4 * N.fleur)), _rhC.set(f.fleur));
        if (i < nb) {
          /* elles ne mûrissent pas toutes le même jour */
          const m = clamp(N.mur * 1.8 - ((i * 0.37) % 0.8), 0, 1);
          Dessin.ajouter(
            o.k === 1 ? rhGrappe : rhBaie,
            _rhO.copy(_rhN).scale(_rhS.set(1, o.k === 2 ? 1.5 : 1, 1)),
            _rhC.set('#8fb05a').lerp(_rhD.set(f.baie), m)
          );
        }
      }
    }
    for (const b of this.G) if (b.o) this.peindreGrive(b, now);
    for (const m of rhTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  peindreGrive(b, now) {
    const o = b.o;
    RoncesEtHaies.surLeBuisson(o, b.a, b.b);
    const k = b.st === 'mange' ? 0 : b.st === 'arrive' ? Sphere.adoucir(0, 1, b.t / b.T) : Sphere.adoucir(1, 0, b.t / b.T),
      x = Math.hypot(_rhV.x, _rhV.z),
      y = _rhV.y;
    Sphere.decaler(o.p, (x + k * 1.3) / R, b.a, _rhP);
    _rhQ.copy(o.p).sub(_rhP);
    if (b.st === 'part') _rhQ.negate();
    _rhQ.addScaledVector(_rhP, -_rhQ.dot(_rhP)).normalize();
    const picore = b.st === 'mange' ? Math.max(0, Math.sin(((b.T - b.t) % 2.3) * 6)) * ((b.T - b.t) % 2.3 < 0.55 ? 1 : 0) : 0,
      vole = b.st !== 'mange';
    Dessin.repereEn(
      _rhP,
      _rhQ,
      Planete.rayonDuSol(o.p) + y + 0.75 * k + (vole ? 0.02 : 0.004),
      1.25,
      vole ? -0.25 : -0.35 + 1.15 * picore,
      0,
      vole ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.7 + b.ph) * 2.4)
    );
    _rhN.copy(_zM);
    Dessin.ajouter(rhGrive, _rhN);
    for (const c of [1, -1])
      Dessin.ajouter(
        rhAile[c > 0 ? 0 : 1],
        vole
          ? Dessin.attacher(_rhO, _rhN, c * 0.009, 0.026, 0, 0, 0, c * 0.95 * Math.sin(now * 27 + b.ph))
          : Dessin.attacher(_rhO, _rhN, c * 0.0125, 0.024, 0.008, 0, c * 1.3, -c * 0.7)
      );
  }

  /* les longs bras de la ronce ; ils sortent de la boule et reviennent toucher terre */
  arceaux(now) {
    for (const r of cercleDeVie.R) {
      if (r.k < 0.3 || r.p.dot(contemplation.vc) < 0.8 || Regard.estCache(r.p)) continue;
      const roux = ecosysteme.si === 2 ? ecosysteme.f : ecosysteme.si === 3 ? 1 : 0;
      Dessin.repereEn(
        r.p,
        Dessin.tourDeFace(r.p, r.h),
        Planete.rayonDuSol(r.p),
        1.5 * r.sc * r.k,
        0.02 * leVent * Math.sin(now * 1.5 + r.ag)
      );
      _rhM.copy(_zM);
      _rhC
        .set('#ffffff')
        .lerp(_rhD.set('#d8683a'), roux * 0.55)
        .lerp(_snowC, ecosysteme.snow * 0.4);
      for (let i = 0; i < 5; i++) {
        const k = Math.min(1, (r.k - 0.3) * 1.6) * (0.8 + 0.12 * ((i * 2) % 5) * 0.5);
        Dessin.attacher(_rhN, _rhM, 0, 0.02, 0, 0.03 * Math.sin(now * 1.2 + i * 2) * leVent, i * 1.257 + r.sc * 9);
        Dessin.ajouter(rhArceau, _rhN.scale(_rhS.set(1, k, k)), _rhC);
      }
    }
  }

  encombrer(O, vc, cv) {
    if (this.L) for (const o of this.L) if (o.p.dot(vc) > cv) O.push({ p: o.p, r: RHF[o.k].r * o.s * 0.07, k: 'c', o });
  }

  raconter(L) {
    if (!this.L) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.95) continue;
      const N = RoncesEtHaies.annee(o),
        e = N.fleur > 0.4 ? 0 : N.baie > 0.3 && N.mur > 0.5 ? (o.pris > 0.4 ? 3 : 1) : N.feuille < 0.2 ? 4 : 2;
      L.push({ k: 'lieu', p: o.p, o, t: RHT[o.k][e] });
    }
  }
}
const roncesEtHaies = new RoncesEtHaies();
const RHN = SUR_TELEPHONE ? { haies: 9, points: 16, grives: 2 } : { haies: 15, points: 24, grives: 3 };
const RHT = [
  [
    'L’aubépine est toute blanche. On dit que c’est la fin des gelées',
    'Des baies rouges par centaines. L’aubépine attend les grives',
    'Une aubépine. Ses épines gardent les nids',
    'Les grives ont presque vidé l’aubépine. Elles sèmeront les noyaux plus loin',
    'L’aubépine sans feuilles : on voit enfin les épines'
  ],
  [
    'Le sureau en fleurs, de grandes ombelles couleur de crème',
    'Le sureau plie sous ses grappes noires',
    'Un sureau, au bord du bois',
    'Il reste quelques grappes au sureau. Les oiseaux ont fait le reste',
    'Le sureau dort. Ses tiges sont pleines de moelle, légères comme rien'
  ],
  [
    'L’églantier : des roses toutes simples, cinq pétales',
    'Les fruits de l’églantier. Ils tiendront jusqu’aux neiges',
    'Un églantier, qui s’appuie sur l’air',
    'L’églantier garde ses derniers fruits, ridés, plus doux depuis le gel',
    'L’églantier a gardé ses épines, c’est tout'
  ]
];
/* rayon, hauteur du cœur, couleurs */
const RHF = [
  { r: 0.135, y: 0.145, bois: '#7a6450', vert: '#5c9a44', roux: '#c8743a', fleur: '#ffffff', baie: '#c8242a' },
  { r: 0.155, y: 0.18, bois: '#a08c70', vert: '#6fae4c', roux: '#d8b84a', fleur: '#fbf3d8', baie: '#2a1a34' },
  { r: 0.12, y: 0.11, bois: '#6f8a4a', vert: '#7ab25a', roux: '#e0a040', fleur: '#ffc4d6', baie: '#e0452a' }
];
const RHB = [
  [0, 0.1, 0, 0.82],
  [0.5, -0.1, 0.12, 0.62],
  [-0.46, -0.06, 0.2, 0.6],
  [0.05, -0.12, -0.5, 0.6],
  [-0.1, 0.5, 0.05, 0.52]
];
const _rhM = new THREE.Matrix4(),
  _rhN = new THREE.Matrix4(),
  _rhO = new THREE.Matrix4(),
  _rhV = new V3(),
  _rhS = new V3(),
  _rhP = new V3(),
  _rhQ = new V3(),
  _rhC = new THREE.Color(),
  _rhD = new THREE.Color();
const RHP = RHN.haies * RHN.points,
  rhBois = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9,
          c = Math.cos(a),
          s = Math.sin(a),
          l = 0.8 + 0.3 * ((i * 0.618) % 1);
        return [
          Forme.branche(Forme.point(c * 0.018, 0, s * 0.018), Forme.point(c * 0.06 * l, 0.11 * l, s * 0.06 * l), 0.0075, 0.005, '#ffffff'),
          Forme.branche(
            Forme.point(c * 0.06 * l, 0.11 * l, s * 0.06 * l),
            Forme.point(c * 0.1 * l + s * 0.02, 0.22 * l, s * 0.1 * l - c * 0.02),
            0.005,
            0.0018,
            '#ffffff'
          ),
          Forme.branche(
            Forme.point(c * 0.06 * l, 0.11 * l, s * 0.06 * l),
            Forme.point(c * 0.125 * l - s * 0.03, 0.16 * l, s * 0.125 * l + c * 0.03),
            0.004,
            0.0014,
            '#e8e0d4'
          )
        ];
      }).flat()
    ),
    RHN.haies
  ),
  rhFeuille = Forme.enNombreAvecContour(
    Forme.assembler([[new THREE.IcosahedronGeometry(1, 2), '#ffffff', new THREE.Matrix4()]]),
    RHN.haies * RHB.length,
    0.008
  ),
  rhFleur = Forme.enNombre(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.0072, 6, 4),
        '#ffffff',
        Forme.place(Math.cos(i * 1.257) * 0.0072, 0.003, Math.sin(i * 1.257) * 0.0072, 1.1, 0.35, 0.8, 0, -i * 1.257)
      ]),
      [Forme.sphere(0.0036, 5, 4), '#f2cf5a', Forme.place(0, 0.0045, 0)]
    ]),
    RHP
  ),
  rhOmbelle = Forme.enNombre(
    Forme.assembler([
      ...Array.from({ length: 13 }, (_, i) => {
        const r = 0.0058 * Math.sqrt(i),
          a = i * 2.4;
        return [
          Forme.sphere(0.0048, 5, 3),
          i % 3 ? '#ffffff' : '#f3e6bc',
          Forme.place(Math.cos(a) * r, 0.012 - r * 0.16, Math.sin(a) * r, 1, 0.6, 1)
        ];
      }),
      [Forme.cone(0.012, 0.012, 5), '#8aa860', Forme.place(0, 0.004, 0, 1, 1, 1, Math.PI)]
    ]),
    RHP
  ),
  rhBaie = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0072, 7, 5), '#ffffff', Forme.place(0, 0.004, 0)],
      [Forme.sphere(0.0022, 5, 3), '#4a3222', Forme.place(0, 0.0112, 0, 1, 0.6, 1)],
      [Forme.sphere(0.0062, 7, 5), '#ffffff', Forme.place(0.0095, 0.002, 0.004)]
    ]),
    RHP
  ),
  rhGrappe = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 10 }, (_, i) => {
        const r = 0.0056 * Math.sqrt(i),
          a = i * 2.4;
        return [Forme.sphere(0.0042, 5, 4), i % 4 ? '#ffffff' : '#d8c8e8', Forme.place(Math.cos(a) * r, 0.006 - r * 0.35, Math.sin(a) * r)];
      })
    ),
    RHP
  ),
  rhArceau = Forme.enNombre(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, 0, 0.02), 0.0052, '#8a5a48'],
          [new V3(0.004, 0.125, 0.09), 0.0046, '#9a5a50'],
          [new V3(-0.004, 0.13, 0.17), 0.0038, '#a86054'],
          [new V3(0.002, 0.055, 0.235), 0.003, '#a86a54'],
          [new V3(0, -0.018, 0.25), 0.002, '#b8786a']
        ],
        5,
        3
      ),
      ...[
        [0.075, 0.06, 1],
        [0.128, 0.1, -1],
        [0.137, 0.14, 1],
        [0.122, 0.178, -1],
        [0.085, 0.21, 1],
        [0.04, 0.237, -1]
      ].flatMap(([y, z, k], i) =>
        [0, 1, 2].map(j => [
          Forme.sphere(0.0135, 6, 3),
          j ? '#5f9a48' : '#74b058',
          Forme.place(
            k * (0.012 + (j ? 0 : 0.012)),
            y + 0.004,
            z + (j === 1 ? 0.012 : j === 2 ? -0.012 : 0),
            1.15,
            0.18,
            0.75,
            0,
            j === 1 ? -0.7 * k : j === 2 ? 0.7 * k : 0,
            k * 0.25
          )
        ])
      ),
      ...[0.05, 0.1, 0.13, 0.13, 0.1, 0.06].map((y, i) => [
        Forme.cone(0.0018, 0.008, 3),
        '#c8806a',
        Forme.place((i % 2 ? -1 : 1) * 0.005, y + 0.02, 0.05 + i * 0.034, 1, 1, 1, 0, 0, (i % 2 ? 1 : -1) * 1.3)
      ])
    ]),
    70
  ),
  rhGrive = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0145, 9, 7), '#8a6a4a', Forme.place(0, 0.021, -0.002, 0.95, 0.95, 1.45)],
      [Forme.sphere(0.0135, 9, 6), '#f3e6cc', Forme.place(0, 0.0175, 0.003, 0.92, 0.85, 1.35)],
      [Forme.sphere(0.0105, 8, 6), '#8f7050', Forme.place(0, 0.0335, 0.0165)],
      [Forme.sphere(0.0072, 7, 5), '#f3e6cc', Forme.place(0, 0.0295, 0.0195)],
      [Forme.cone(0.0024, 0.0095, 5), '#4a3a2e', Forme.place(0, 0.033, 0.03, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.0105, 0.0026, 0.024), '#7a5c40', Forme.place(0, 0.02, -0.029, 1, 1, 1, 0.15)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0019, 5, 4), '#120e0c', Forme.place(k * 0.0086, 0.0352, 0.0215)],
        [Forme.cylindre(0.0009, 0.0009, 0.0095, 3), '#b8906a', Forme.place(k * 0.0045, 0.0045, 0.002)]
      ]),
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.sphere(0.0017, 4, 3),
        '#5a3f2a',
        Forme.place(((i % 3) - 1) * 0.0062, 0.0145 + 0.0045 * Math.floor(i / 3), 0.0205 - 0.0008 * i, 1, 1.4, 0.6)
      ])
    ]),
    RHN.grives
  ),
  rhAile = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.boite(0.02, 0.0024, 0.017), '#8a6a4a', Forme.place(k * 0.01, 0, 0)],
        [Forme.boite(0.017, 0.0024, 0.0135), '#6f5238', Forme.place(k * 0.027, 0, -0.002)]
      ]),
      RHN.grives
    )
  );
const rhTous = [rhBois, rhFeuille, rhFleur, rhOmbelle, rhBaie, rhGrappe, rhArceau, rhGrive, ...rhAile];
Z2M.push(...rhTous.filter(m => m !== rhFeuille));
roncesEtHaies.brancher();
