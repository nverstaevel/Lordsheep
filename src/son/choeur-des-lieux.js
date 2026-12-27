/* ================= v368 : le chœur de l'aube, lieu par lieu =================
   La lumière fait le tour du monde et réveille chaque pays dans sa langue : les kookaburras rient dans le bush, les singes hurleurs grondent sous la canopée,
   les francolins raclent dans la savane, la mer a ses huîtriers, et sur la neige il n'y a que le lagopède. Les plus proches du soleil commencent. */
const CHL = {
  foret: PSO6,
  herbe: [
    [-0.36, 'alouette'],
    [-0.27, 'merle'],
    [-0.2, 'caille'],
    [-0.12, 'mesange'],
    [-0.03, 'pinson']
  ],
  eau: [
    [-0.36, 'rousserolle'],
    [-0.27, 'rougegorge'],
    [-0.18, 'foulque'],
    [-0.08, 'mesange'],
    [0, 'rousserolle']
  ],
  jungle: [
    [-0.38, 'hurleur'],
    [-0.28, 'tinamou'],
    [-0.2, 'oropendola'],
    [-0.12, 'hurleur'],
    [-0.05, 'tinamou'],
    [0.03, 'oropendola']
  ],
  savane: [
    [-0.34, 'tourterelle'],
    [-0.25, 'francolin'],
    [-0.16, 'barbican'],
    [-0.08, 'tourterelle'],
    [0, 'barbican']
  ],
  rouge: [
    [-0.37, 'cassican'],
    [-0.26, 'kookaburra'],
    [-0.16, 'cassican'],
    [-0.06, 'meliphage'],
    [0.02, 'kookaburra']
  ],
  sable: [
    [-0.28, 'traquet'],
    [-0.14, 'ganga'],
    [0, 'traquet']
  ],
  mer: [
    [-0.34, 'courlis'],
    [-0.22, 'huitrier'],
    [-0.12, 'mouettes'],
    [0, 'huitrier']
  ],
  mont: [
    [-0.32, 'accenteur'],
    [-0.2, 'merle'],
    [-0.1, 'chocards'],
    [0, 'accenteur']
  ],
  glace: [
    [-0.22, 'lagopede'],
    [-0.06, 'bruantneige'],
    [0.04, 'lagopede']
  ]
};
Object.assign(PSCH, {
  /* elle monte en chantant et n'arrête pas de respirer */
  alouette(F, t, o) {
    for (let i = 0; i < 22; i++) {
      const f = o.f * (1.5 + 0.35 * Math.sin(i * 1.7) + 0.2 * Math.random());
      noteDePaysage(F, f, f * rnd(0.9, 1.18), t + i * 0.085, 0.06, 0.0055);
    }
  },
  /* trois petits coups : « paye tes dettes » */
  caille(F, t) {
    for (let k = 0; k < 2; k++)
      for (const [x, d] of [
        [0, 0.07],
        [0.24, 0.05],
        [0.36, 0.09]
      ])
        noteDePaysage(F, 1750, 1900, t + k * 0.95 + x, d, 0.012);
  },
  rousserolle(F, t, o) {
    for (let i = 0; i < 9; i++) {
      const r = i % 3 === 2;
      tone(r ? 'sine' : 'sawtooth', r ? o.f * 1.7 : 620, r ? o.f * 1.4 : 520, t + i * 0.17, 0.12, r ? 0.007 : 0.005, F, {
        a: 0.01,
        lp: 2600,
        vib: r ? 0 : 42,
        vd: r ? 0 : 60
      });
    }
  },
  foulque(F, t) {
    for (let i = 0; i < 2; i++) tone('square', 930, 860, t + i * 0.6, 0.07, 0.006, F, { a: 0.004, lp: 2400 });
  },
  /* un grondement qui s'enfle, venu de très loin sous les arbres */
  hurleur(F, t) {
    for (let i = 0; i < 4; i++) {
      hiss(t + i * 0.85, 0.95, 0.012 + 0.003 * i, 'bandpass', 430, F, { a: 0.35, q: 2.2, f1: 620 });
      tone('sawtooth', 96, 128, t + i * 0.85, 0.9, 0.012, F, { a: 0.3, lp: 520, vib: 23, vd: 9, glide: 0.5 });
    }
  },
  tinamou(F, t, o) {
    const f = o.f * 0.5;
    tone('sine', f, f * 1.02, t, 0.8, 0.013, F, { a: 0.25 });
    tone('sine', f * 1.12, f * 0.98, t + 1, 1.1, 0.013, F, { a: 0.25, vib: 5, vd: 10, glide: 0.9 });
  },
  /* de l'eau qui tombe dans un vase, puis une note de verre */
  oropendola(F, t, o) {
    for (let i = 0; i < 7; i++) tone('sine', 380 + 95 * i, 620 + 150 * i, t + i * 0.06, 0.07, 0.008, F, { a: 0.006, glide: 0.05 });
    tone('sine', o.f * 0.9, o.f * 0.42, t + 0.46, 0.8, 0.01, F, { a: 0.02, glide: 0.6 });
  },
  tourterelle(F, t) {
    for (const [x, f, d] of [
      [0, 480, 0.16],
      [0.26, 560, 0.42],
      [0.82, 480, 0.3],
      [1.7, 480, 0.16],
      [1.96, 560, 0.42],
      [2.52, 480, 0.3]
    ])
      tone('sine', f, f * 0.95, t + x, d, 0.014, F, { a: 0.05, vib: 21, vd: 14 });
  },
  francolin(F, t) {
    for (let i = 0; i < 5; i++) {
      tone('sawtooth', 760, 980, t + i * 0.33, 0.11, 0.008, F, { a: 0.01, lp: 2600, bp: 1, q: 2.4, vib: 48, vd: 70 });
      tone('sawtooth', 640, 560, t + i * 0.33 + 0.13, 0.12, 0.007, F, { a: 0.01, lp: 2200, bp: 1, q: 2.4, vib: 48, vd: 60 });
    }
  },
  /* un duo si serré qu'on croit entendre un seul oiseau */
  barbican(F, t, o) {
    for (let i = 0; i < 9; i++) noteDePaysage(F, o.f * (i % 2 ? 0.52 : 0.78), o.f * (i % 2 ? 0.5 : 0.8), t + i * 0.16, 0.12, 0.01);
  },
  /* la flûte du bush : quelques notes graves, claires, posées comme on réfléchit */
  cassican(F, t, o) {
    let x = 0;
    const b = o.f * 0.42;
    for (const [r, d] of o.m) {
      tone('sine', b * r, b * r * 0.99, t + x, d * 1.7, 0.016, F, { a: 0.03, vib: 5, vd: 4 });
      tone('sine', b * r * 2, b * r * 1.98, t + x, d * 1.4, 0.004, F, { a: 0.03 });
      x += d * 1.6 + 0.08;
    }
    if (Math.random() < 0.4) o.m = psMotif();
  },
  /* il commence tout bas, et finit par rire pour de bon */
  kookaburra(F, t) {
    let x = 0;
    for (let i = 0; i < 16; i++) {
      const e = Math.sin((Math.PI * i) / 15),
        f = 480 + 420 * e;
      tone('sawtooth', f, f * 1.25, t + x, 0.09, 0.004 + 0.009 * e, F, { a: 0.008, lp: 2100, bp: 1, q: 1.8, glide: 0.07 });
      x += 0.15 - 0.045 * e;
    }
  },
  meliphage(F, t, o) {
    for (let i = 0; i < 4; i++) noteDePaysage(F, o.f * 1.15, o.f * (i % 2 ? 1.5 : 0.92), t + i * 0.2, 0.14, 0.009);
  },
  traquet(F, t, o) {
    for (let i = 0; i < 4; i++) noteDePaysage(F, o.f * rnd(1.1, 1.5), o.f * rnd(1, 1.5), t + i * 0.13, 0.09, 0.007);
    for (let i = 0; i < 3; i++) hiss(t + 0.7 + i * 0.13, 0.03, 0.006, 'bandpass', 3100, F, { q: 4, a: 0.002 });
  },
  ganga(F, t) {
    for (let i = 0; i < 3; i++) tone('triangle', 720, 610, t + i * 0.31, 0.2, 0.009, F, { a: 0.02, vib: 27, vd: 40 });
  },
  courlis(F, t) {
    for (let i = 0; i < 2; i++) tone('sine', 900, 1650, t + i * 0.7, 0.55, 0.011, F, { a: 0.08, glide: 0.45 });
    for (let i = 0; i < 8; i++) tone('sine', 1650, 1780, t + 1.45 + i * 0.09, 0.07, 0.009, F, { a: 0.01 });
  },
  huitrier(F, t) {
    let x = 0;
    for (let i = 0; i < 11; i++) {
      noteDePaysage(F, 2500, 2900, t + x, 0.055, 0.007);
      x += 0.24 - i * 0.015;
    }
  },
  mouettes(F, t) {
    for (let i = 0; i < 5; i++)
      tone('sawtooth', 1250 + 40 * i, 820, t + i * 0.3, 0.26, 0.006, F, { a: 0.02, lp: 2600, bp: 1, q: 2.6, glide: 0.2, vib: 12, vd: 30 });
  },
  accenteur(F, t, o) {
    for (let i = 0; i < 12; i++) {
      const f = o.f * (1.3 + 0.5 * (((i * 5) % 7) / 7));
      noteDePaysage(F, f, f * 1.06, t + i * 0.1, 0.07, 0.006);
    }
  },
  chocards(F, t) {
    for (let i = 0; i < 4; i++) tone('sine', 2400, 1500, t + i * 0.36 + rnd(0, 0.1), 0.24, 0.007, F, { a: 0.02, glide: 0.2 });
  },
  lagopede(F, t) {
    let x = 0;
    for (let i = 0; i < 10; i++) {
      tone('sawtooth', 300, 230, t + x, 0.06, 0.012, F, { a: 0.004, lp: 950, bp: 1, q: 1.6 });
      x += i < 6 ? 0.11 - i * 0.008 : 0.19;
    }
  },
  bruantneige(F, t, o) {
    for (let i = 0; i < 6; i++) noteDePaysage(F, o.f * (i % 2 ? 1.55 : 1.9), o.f * 1.7, t + i * 0.14, 0.09, 0.006);
  }
});
class ChoeurDesLieux {
  st = {};

  /* le pays où l'on se tient, dans la langue du chœur */
  static pays(p) {
    const k = Planete.paysDuSousSol(p);
    return CHL[k] ? k : 'herbe';
  }

  /* au printemps tout le monde ; l'hiver, ceux qui n'ont pas de saison */
  static chante(k) {
    return ecosysteme.si < 2 || (k !== 'glace' && ['jungle', 'savane', 'rouge', 'mer', 'sable'].includes(k));
  }

  /* la vague de lumière : les voix du côté du soleil entrent d'abord, les autres attendent leur tour */
  former(vc) {
    const k = ChoeurDesLieux.pays(vc),
      l = _ch1.copy(directionDuSoleil).addScaledVector(vc, -directionDuSoleil.dot(vc)).normalize();
    this.st[k] = (this.st[k] || 0) + 1;
    this.k = k;
    return CHL[k].map(([h, c], i) => {
      const d = rnd(0.05, 0.24),
        a = (i % 2 ? 1 : -1) * (0.3 + 0.45 * i) + rnd(-0.3, 0.3),
        p = Sphere.decalerVers(vc, _ch2.copy(l).applyAxisAngle(vc, a), d);
      return { h: h - 0.12 * Math.cos(a) * d * 4 + rnd(-0.02, 0.02), k: c, p, f: rnd(1750, 2250), m: psMotif(), t: rnd(0, 0.8), n: 0 };
    });
  }
}
const choeurDesLieux = new ChoeurDesLieux();
const _ch1 = new V3(),
  _ch2 = new V3();
