/* ================= v90 : l'ambiance musicale =================
   Six timbres de plus, huit ambiances (les saisons, la pluie, le bush, deux nuits), une petite phrase pour chaque bête,
   la pluie et les lucioles qui jouent dans la tonalité, et de vrais silences pour écouter la planète. */
Object.assign(MUI, {
  marimba: {
    d: 1.5,
    f(P, f) {
      P(f, 0.8, 0.34);
      P(f * 3.93, 0.2, 0.09);
      P(f * 9.6, 0.05, 0.03);
    },
    a: 0.002,
    c: 0.025
  },
  boite: {
    d: 2.6,
    f(P, f) {
      P(f, 0.55, 1);
      P(f * 2.01, 0.12, 0.5);
      P(f * 5.4, 0.2, 0.22);
      P(f * 8.93, 0.09, 0.1);
    },
    a: 0.002,
    c: 0.012
  },
  cello: { d: 3.6, s: [1, 0.82, 0.5, 0.42, 0.3, 0.22, 0.14, 0.1, 0.07], br: 0.018, a: 0.17, vib: 5.1, vd: 0.0055 },
  choeur: { d: 4, s: [1, 0.5, 0.3, 0.2, 0.1, 0.05], br: 0.05, a: 0.55, vib: 5, vd: 0.006 },
  bourdon: { d: 3.8, s: [1, 0.28, 0.72, 0.3, 0.56, 0.2, 0.34, 0.12, 0.2, 0.08], br: 0.03, a: 0.2, vib: 0.8, vd: 0.002, tr: 3.85 },
  ocarina: { d: 2.4, s: [1, 0.08, 0.12, 0.02], br: 0.07, a: 0.06, vib: 5.4, vd: 0.006 }
});
Object.assign(MA, {
  printemps: {
    n: 'Le printemps',
    r: 55,
    m: 'maj',
    p: [0, 4, 5, 2, 3, 0, 3, 4],
    s: 0.26,
    b: 12,
    pad: [0.018, 1200],
    ac: [
      'harpe',
      [
        [0, 0, 1],
        [2, 2, 0.55],
        [4, 3, 0.6],
        [6, 1, 0.75],
        [8, 2, 0.5],
        [10, 4, 0.6]
      ],
      0,
      0.14
    ],
    me: ['ocarina', 1, 0.1],
    ba: 0.045,
    or: ['celesta', 2, 0.03]
  },
  ete: {
    n: 'L’été',
    r: 50,
    m: 'mix',
    p: [0, 0, 3, 0, 6, 3, 0, 4],
    s: 0.39,
    b: 8,
    pad: [0.018, 900],
    ac: [
      'guitare',
      [
        [0, 0, 1],
        [2, 2, 0.6],
        [3, 3, 0.5],
        [5, 1, 0.65],
        [6, 3, 0.5]
      ],
      0,
      0.15
    ],
    me: ['vibra', 1, 0.15],
    ba: 0.055
  },
  automne: {
    n: 'L’automne',
    r: 45,
    m: 'min',
    p: [0, 3, 6, 2, 5, 3, 4, 0],
    s: 0.35,
    b: 12,
    pad: [0.02, 760],
    ac: [
      'piano',
      [
        [0, 0, 1],
        [2, 1, 0.5],
        [4, 2, 0.6],
        [6, 3, 0.65],
        [8, 2, 0.5],
        [10, 1, 0.45]
      ],
      1,
      0.11
    ],
    me: ['cello', 1, 0.095],
    ba: 0.055
  },
  pluie: {
    n: 'La pluie',
    r: 53,
    m: 'maj',
    p: [0, 2, 5, 4, 3, 0, 1, 4],
    s: 0.42,
    b: 8,
    pad: [0.022, 720],
    ac: [
      'piano',
      [
        [0, 0, 0.9],
        [3, 2, 0.5],
        [5, 3, 0.45]
      ],
      0,
      0.12
    ],
    me: ['boite', 2, 0.085],
    ba: 0.05
  },
  bush: {
    n: 'Le bush',
    r: 50,
    m: 'dor',
    pe: 1,
    p: [0, 0, 6, 0, 3, 0, 6, 0],
    s: 0.26,
    b: 8,
    pad: [0.011, 700],
    bo: 1,
    ac: [
      'marimba',
      [
        [0, 0, 1],
        [2, 2, 0.6],
        [3, 3, 0.75],
        [5, 1, 0.6],
        [6, 4, 0.7]
      ],
      0,
      0.15
    ],
    me: ['ocarina', 1, 0.1],
    ba: 0.045,
    bour: 1,
    clap: 1
  },
  nuitete: {
    n: 'La nuit d’été',
    r: 48,
    m: 'lyd',
    p: [0, 4, 1, 5, 3, 0, 1, 0],
    s: 0.43,
    b: 12,
    pad: [0.022, 640],
    ac: [
      'guitare',
      [
        [0, 0, 0.9],
        [3, 2, 0.5],
        [6, 3, 0.55],
        [9, 2, 0.4]
      ],
      0,
      0.11
    ],
    me: ['vibra', 1, 0.12],
    ba: 0.05,
    or: ['boite', 2, 0.02]
  },
  nuithiv: {
    n: 'La nuit d’hiver',
    r: 47,
    m: 'dor',
    p: [0, 0, 3, 3, 5, 5, 6, 0],
    s: 0.5,
    b: 8,
    pad: [0.026, 900],
    ac: [
      'boite',
      [
        [0, 4, 0.6],
        [3, 5, 0.4],
        [6, 3, 0.35]
      ],
      1,
      0.055
    ],
    me: ['choeur', 1, 0.075],
    ba: 0.07
  },
  route: {
    n: 'La grande route',
    r: 54,
    m: 'maj',
    p: [0, 0, 4, 4, 5, 5, 3, 3],
    s: 0.3,
    b: 12,
    pad: [0.02, 680],
    ac: [
      'guitare',
      [
        [0, 0, 1],
        [2, 2, 0.6],
        [4, 4, 0.7],
        [6, 1, 0.8],
        [8, 3, 0.6],
        [10, 4, 0.55]
      ],
      0,
      0.115
    ],
    me: ['flute', 1, 0.085],
    ba: 0.055,
    or: ['kalimba', 2, 0.03]
  },
  toundra: {
    n: 'La toundra',
    r: 45,
    m: 'dor',
    p: [0, 0, 3, 0, 5, 5, 3, 0],
    s: 0.36,
    b: 8,
    pad: [0.026, 620],
    bo: 1,
    ac: [
      'harpe',
      [
        [0, 0, 1],
        [3, 2, 0.55],
        [5, 4, 0.6]
      ],
      0,
      0.11
    ],
    me: ['ney', 1, 0.075],
    ba: 0.055,
    bour: 0.5
  },
  abysses: {
    n: 'Les grands fonds',
    r: 38,
    m: 'dor',
    p: [0, 0, 0, 5, 5, 3, 3, 0],
    s: 0.5,
    b: 8,
    pad: [0.03, 420],
    bo: 1,
    ac: [
      'harpe',
      [
        [0, 0, 0.8],
        [5, 3, 0.4]
      ],
      0,
      0.09
    ],
    me: ['choeur', 1, 0.055],
    ba: 0.07,
    bour: 0.7
  },
  mangrove: {
    n: 'La mangrove',
    r: 52,
    m: 'maj',
    p: [0, 0, 3, 4, 5, 3, 1, 4],
    s: 0.28,
    b: 12,
    pad: [0.018, 720],
    ac: [
      'guitare',
      [
        [0, 0, 1],
        [3, 2, 0.6],
        [4, 4, 0.6],
        [7, 1, 0.7],
        [8, 3, 0.55],
        [10, 4, 0.5]
      ],
      0,
      0.12
    ],
    me: ['ocarina', 1, 0.075],
    ba: 0.055,
    or: ['kalimba', 2, 0.035],
    houle: 1
  },
  jungle: {
    n: 'La jungle',
    r: 48,
    m: 'mix',
    p: [0, 0, 6, 3, 0, 4, 3, 0],
    s: 0.24,
    b: 12,
    pad: [0.015, 760],
    ac: [
      'marimba',
      [
        [0, 0, 1],
        [2, 2, 0.6],
        [3, 4, 0.7],
        [5, 3, 0.5],
        [6, 1, 0.8],
        [8, 4, 0.6],
        [9, 2, 0.65],
        [11, 3, 0.45]
      ],
      0,
      0.125
    ],
    me: ['flute', 1, 0.095],
    ba: 0.05,
    or: ['kalimba', 2, 0.035]
  },
  billabong: {
    n: 'Le billabong',
    r: 50,
    m: 'dor',
    p: [0, 0, 3, 3, 6, 6, 0, 0],
    s: 0.46,
    b: 8,
    pad: [0.024, 560],
    bo: 1,
    ac: [
      'marimba',
      [
        [0, 1, 0.7],
        [3, 3, 0.5],
        [5, 4, 0.4]
      ],
      0,
      0.1
    ],
    me: ['ocarina', 1, 0.075],
    ba: 0.06,
    bour: 0.6
  }
});
/* le lieu d'abord, puis le temps qu'il fait, puis la saison et l'heure */
function muLieu1() {
  const w = muLieu0(),
    C = contemplation.C;
  if (chargement.on || !C.tod) return w;
  const ici = positionDeVue.d < 24 && bushAustralien.on && bushAustralien.c.dot(contemplation.vc) > 0.955;
  if (w === 'fond' && grandsFonds.on && grandsFonds.c.dot(contemplation.vc) > 0.97) return 'abysses';
  if (['fond', 'orage', 'aurore', 'glace'].includes(w)) return w;
  if (ici) return C.nuit ? 'billabong' : 'bush';
  if (!C.nuit && positionDeVue.d < 24 && jungle.on && jungle.c.dot(contemplation.vc) > 0.955) return 'jungle';
  if (!C.nuit && positionDeVue.d < 24 && mangrove.on && mangrove.c.dot(contemplation.vc) > 0.97) return 'mangrove';
  if (plongee.on && grandsFonds.on && grandsFonds.c.dot(contemplation.vc) > 0.97) return 'abysses';
  if (positionDeVue.d < 24 && toundra.on && toundra.c.dot(contemplation.vc) > 0.96 && !C.nuit) return 'toundra';
  if (
    !C.nuit &&
    filsDuMonde.on &&
    ((filsDuMonde.B && filsDuMonde.B.st === 'vol' && filsDuMonde.B.M[0].p.dot(contemplation.vc) > 0.985 && positionDeVue.d < 26) ||
      (filsDuMonde.vk > 0.9 && !C.rain))
  )
    return 'route';
  if (C.rain && !C.snow && !C.desert && w !== 'savane') return 'pluie';
  if (w === 'nuit') return ecosysteme.si === 1 ? 'nuitete' : ecosysteme.si === 3 ? 'nuithiv' : 'nuit';
  if (w === 'prairie' && ecosysteme.f < 0.62) return ['printemps', 'ete', 'automne', 'hiver'][ecosysteme.si];
  return w;
}
/* Pierre et le loup : à chaque famille son timbre et sa petite phrase. [instrument, degrés, pas, force, octave] */
const MUB = [
  [/^(boeufmusque|renne|lamantin|tapir|eleph|bear|wombat|boar|sanglier|blaireau|ours|bison|vautour)/, ['cor', [0, 0, 4, 2], 0.32, 0.09, 0]],
  [/^(loupblanc|jaguar|caiman|wolf|louveteau|lynx|requin|orque)/, ['cello', [0, 2, 1, 0], 0.34, 0.1, 0]],
  [
    /^(sourismoisson|macaque|renardpolaire|lemming|raton|tamanoir|agouti|fox|kit|fennec|ratel|otter|loutre|ornitho|hermine|echidne)/,
    ['bois', [7, 6, 7, 4, 2], 0.16, 0.085, 0]
  ],
  [
    /^(violoniste|periophtalme|sapajou|dendrobate|rabbit|lievre|kangourou|gerboise|squirrel|frog|crapaud|hamster|vole|moufl)/,
    ['marimba', [0, 4, 7, 4, 9], 0.15, 0.14, 1]
  ],
  [/^(emeu|suri|marmotte|castor|beaver)/, ['marimba', [0, 0, 2, 0, 4], 0.15, 0.13, 0]],
  [/^(deer|girafe|camel|ibex|bouquetin)/, ['cor', [0, 4, 7, 9], 0.28, 0.065, 1]],
  [/^(paresseux|capybara|sheep|lamb|flock|koala|hog|limace|escargot|tortue)/, ['bois', [4, 2, 4, 0], 0.3, 0.085, 0]],
  [/^(owl|coucou|hibou|grandpaon|sphinx)/, ['ney', [7, 7, 4], 0.36, 0.08, 0]],
  [/^(cachalot|requinbaleine|calmar|osedax|siphono|whale|baleine|phoque|manta)/, ['choeur', [0, 4, 2], 0.8, 0.08, 0]],
  [/^(peng)/, ['marimba', [0, 1, 2, 0, 2, 4], 0.14, 0.12, 1]],
  [/^(fish|saumon|sardine|dauphin|dolph|corail|poulpe|meduse|raie)/, ['vibra', [4, 7, 9, 11], 0.17, 0.11, 0]],
  [
    /^(morpho|colibri|coupefeuille|bf|ff|bee|ruche|ant|monarque|cigale|lucane|verluisant|chenille|araignee|pisaure|libellule|bousier|termitiere|grillon)/,
    ['celesta', [9, 11, 14, 11], 0.12, 0.06, 1]
  ],
  [/./, null]
];
function muBete(k) {
  if (!k || !sortieAudio || !sortieAudio.czM || !musique.cur || sndMode || sortieAudio.ctx.state !== 'running' || enPause) return 0;
  const t0 = sortieAudio.ctx.currentTime;
  if (t0 < (musique.bt || 0)) return 0;
  const A = thA(),
    v = vxDe(k),
    P =
      (MUB.find(([r]) => r.test(k)) || [])[1] ||
      (v === 'birds' ||
      [
        'kooka',
        'crow',
        'merle',
        'geai',
        'huppe',
        'moineau',
        'woodpecker',
        'faucon',
        'etourneau',
        'grebe',
        'tetras',
        'duck',
        'cacatoes',
        'jardinier',
        'indicateur',
        'piqueboeuf',
        'toucan',
        'aras',
        'jacana',
        'ibisrouge',
        'guepier'
      ].includes(k)
        ? ['flute', [7, 9, 11, 9, 14], 0.14, 0.075, 0]
        : ['harpe', [0, 4, 7, 11], 0.17, 0.09, 0]);
  const c = 0,
    t = Math.max(sortieAudio.czNext, t0) + 0.04,
    o = 7 * P[4] + (A.r < 47 ? 7 : 0),
    su = !!MUI[P[0]].s;
  thCellule(k, P).forEach((d, j) => {
    let q = d + c;
    if (A.pe) {
      const z = ((q % 7) + 7) % 7;
      if (z === 3) q--;
      if (z === 6) q++;
    }
    musique.nombre(
      P[0],
      muD(A, q + o),
      t + j * P[2],
      P[3],
      su ? P[2] * (j === P[1].length - 1 ? 2.6 : 0.95) : 0,
      -0.25 + (0.5 * j) / P[1].length
    );
  });
  musique.bt = t0 + 14;
  musique.tais = t + P[1].length * P[2] + 0.8;
  return P[0];
}
/* une scène vue : l'accord s'ouvre, sans bruit */
function muSourire() {
  if (
    !sortieAudio ||
    !sortieAudio.czM ||
    !musique.cur ||
    sndMode ||
    sortieAudio.ctx.state !== 'running' ||
    enPause ||
    sortieAudio.ctx.currentTime < (musique.so || 0)
  )
    return;
  const A = thA(),
    t = sortieAudio.czNext + 0.05;
  [4, 5, 7].forEach((d, j) => musique.nombre('boite', muD(A, d) + (A.r < 47 ? 12 : 0) + 12, t + j * 0.13, 0.04, 0, -0.3 + j * 0.3));
  musique.so = sortieAudio.ctx.currentTime + 25;
}
/* ce que le temps ajoute à chaque pas : gouttes, lucioles, bourdon, bâtons */
function muVivant(A, t, s, c, F) {
  musique.ac = c;
  const C = contemplation.C || {},
    M = musique.bus,
    T = A.b * A.s;
  if (chargement.on) return;
  if (C.rain && !C.snow && !plongee.on && musique.cur !== 'orage' && Math.random() < 0.3)
    musique.nombre('celesta', muAc(A, c, pick([3, 4, 5, 6])) + 12, t + rnd(0, A.s), rnd(0.012, 0.032), 0, rnd(-0.7, 0.7));
  if (
    C.nuit &&
    !plongee.on &&
    s % 4 === 2 &&
    (contemplation.ff || []).some(f => f.p && f.p.dot(contemplation.vc) > 0.96) &&
    Math.random() < 0.5
  )
    musique.nombre('boite', muAc(A, c, pick([4, 5, 6])) + 12, t, 0.016, 0, rnd(-0.6, 0.6));
  if (A.bour && s === 0) {
    let m = muD(A, c);
    while (m > 45) m -= 12;
    musique.nombre('bourdon', m, t, 0.058 * A.bour * (F[1] ? 1 : 0.6), T * 0.96, 0);
  }
  if (A.clap && F[1] > 0.5 && (s === 0 || s === 3 || s === 6)) {
    tone('triangle', 2100, 1700, t, 0.045, 0.016 * (s ? 0.7 : 1), M, { a: 0.001, glide: 0.03 });
    tone('sine', 1250, 1100, t, 0.06, 0.014, M, { a: 0.001 });
  }
}
/* --- Une voix pour chaque espèce --- */
let vT = 0,
  vF = null,
  vG = 1,
  vQ = 1,
  /* la durée et le tremblement de celui qui parle (son/voix-de-chacun.js) */
  vD = 1,
  vV = 0;
const vo = (ty, a, b, d, v, o, at = 0) =>
    tone(
      ty,
      a * vQ,
      (b || a) * vQ,
      vT + at * vD,
      d * vD,
      Math.max(0.0002, v * vG),
      vF,
      vV && !(o && o.vib) ? { ...o, vib: 6.3, vd: a * vQ * vV } : o || {}
    ),
  vh = (d, v, ty, f, o, at = 0) => hiss(vT + at * vD, d * vD, Math.max(0.0002, v * vG), ty, f, vF, o || {}),
  vr = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
/* [attente mini, maxi, portée 0..1, cri, drapeaux : j le jour, n la nuit, m sous la mer, i minuscule] */
const VX = {
  sheep: [
    7,
    16,
    0.5,
    () => {
      const f = rnd(330, 450);
      vo('sawtooth', f, f * 0.88, 0.7, 0.03, { lp: 1150, bp: 1, q: 2.2, vib: 8, vd: f * 0.07, a: 0.05 });
      vo('sawtooth', f * 2, f * 1.8, 0.6, 0.013, { lp: 2500, bp: 1, q: 3, vib: 8, vd: f * 0.1, a: 0.05 });
    }
  ],
  rabbit: [5, 12, 0.1, () => vr(5, i => vh(0.03, 0.012, 'bandpass', 2600, { q: 3 }, i * 0.09)), 'i'],
  deer: [
    14,
    30,
    0.55,
    t =>
      /cerf/i.test(t) && ecosysteme.si === 2
        ? (vo('sawtooth', 130, 165, 1.7, 0.035, { lp: 620, bp: 1, q: 1.6, vib: 13, vd: 9, a: 0.3, glide: 0.8 }),
          vo('sawtooth', 160, 105, 1, 0.025, { lp: 520, bp: 1, q: 1.6, a: 0.08 }, 1.75))
        : vo('triangle', 520, 640, 0.32, 0.022, { a: 0.05, glide: 0.15, lp: 1700 })
  ],
  fox: [
    12,
    26,
    0.5,
    () =>
      vr(3, i => {
        vo('sawtooth', 820, 520, 0.13, 0.024, { lp: 1700, bp: 1, q: 1.3, glide: 0.1 }, i * 0.24);
        vh(0.1, 0.008, 'bandpass', 1500, {}, i * 0.24);
      })
  ],
  wolf: [
    16,
    34,
    0.9,
    t =>
      Horloge.faitNuit(contemplation.vc) || /chante|hurle/.test(t)
        ? (vo('sine', 310, 470, 2.4, 0.04, { a: 0.5, glide: 0.9, vib: 4.5, vd: 6 }),
          vo('triangle', 470, 330, 1.6, 0.02, { a: 0.3, glide: 1.4, lp: 1300 }, 1.7))
        : vo('sawtooth', 105, 82, 0.7, 0.03, { lp: 420, vib: 21, vd: 9, a: 0.1 })
  ],
  bear: [
    14,
    30,
    0.6,
    () => {
      vo('sawtooth', 92, 66, 1, 0.045, { lp: 340, vib: 11, vd: 8, a: 0.12 });
      vh(0.8, 0.014, 'lowpass', 500, { a: 0.2 });
    }
  ],
  camel: [
    12,
    28,
    0.5,
    () => {
      vo('sawtooth', 150, 115, 1.3, 0.03, { lp: 480, bp: 1, q: 1.4, vib: 17, vd: 14, a: 0.15 });
      vo('sawtooth', 190, 125, 0.7, 0.02, { lp: 700, bp: 1, q: 2, vib: 14, vd: 10, a: 0.1 }, 1.1);
    }
  ],
  peng: [
    6,
    14,
    0.5,
    () => vr(4, i => vo('sawtooth', 330 + 20 * (i % 2), 270, 0.19, 0.022, { lp: 1050, bp: 1, q: 2.6, vib: 36, vd: 40, a: 0.02 }, i * 0.23))
  ],
  frog: [
    3,
    8,
    0.4,
    () => {
      const f = rnd(150, 230);
      vr(3, i => vo('sawtooth', f, f * 0.82, 0.08, 0.035, { lp: 760, bp: 1, q: 5 }, i * 0.14));
    }
  ],
  duck: [
    5,
    12,
    0.4,
    () =>
      vr(pick([2, 3, 4]), i => vo('sawtooth', 510, 390, 0.11, 0.028 * (1 - i * 0.15), { lp: 1250, bp: 1, q: 2.6, glide: 0.08 }, i * 0.17))
  ],
  swan: [
    14,
    28,
    0.55,
    () => {
      vo('sawtooth', 390, 520, 0.32, 0.02, { lp: 1200, bp: 1, q: 1.8, glide: 0.14, a: 0.03 });
      vo('sawtooth', 470, 380, 0.4, 0.018, { lp: 1100, bp: 1, q: 1.8, a: 0.03 }, 0.42);
    }
  ],
  whale: [
    11,
    22,
    1,
    () => {
      vo('sine', 190, 390, 3.4, 0.045, { a: 0.9, glide: 2.3, vib: 4, vd: 7 });
      vo('sine', 400, 150, 3.4, 0.038, { a: 0.6, glide: 2.7, vib: 3, vd: 6 }, 3.1);
      vo('triangle', 95, 78, 3, 0.02, { a: 0.8 }, 0.4);
    }
  ],
  dolph: [
    5,
    12,
    0.7,
    () => {
      vo('sine', 1900, 3500, 0.5, 0.018, { glide: 0.34, vib: 8, vd: 90, a: 0.03 });
      vo('sine', 3300, 2300, 0.3, 0.012, { glide: 0.25, a: 0.02 }, 0.5);
      vr(12, i => vh(0.025, 0.024, 'bandpass', 5600, { a: 0.002, q: 2 }, 0.9 + i * 0.042));
    }
  ],
  birds: [
    4,
    10,
    0.7,
    () =>
      vr(5, () => {
        const f = rnd(1900, 3100);
        vo('sine', f, f * rnd(0.8, 1.3), 0.1, 0.012, { glide: 0.07 }, rnd(0, 0.9));
      }),
    'j'
  ],
  murm: [
    4,
    8,
    0.6,
    () => {
      vh(1.5, 0.02, 'bandpass', 1500, { a: 0.6, f1: 700, q: 0.7 });
      vr(9, () => vo('sine', rnd(2600, 3900), rnd(2200, 3600), 0.05, 0.006, {}, rnd(0, 1.3)));
    }
  ],
  owl: [
    12,
    24,
    0.7,
    () => {
      vo('sine', 405, 375, 0.55, 0.045, { a: 0.06, glide: 0.4 });
      vo('sine', 395, 375, 0.18, 0.028, { a: 0.03 }, 1.05);
      vo('sine', 415, 355, 1, 0.04, { a: 0.06, glide: 0.9, vib: 21, vd: 16 }, 1.35);
    },
    'n'
  ],
  vole: [6, 14, 0.1, () => vr(3, i => vo('sine', 4600, 3900, 0.04, 0.008, {}, i * 0.09)), 'i'],
  bat: [2, 6, 0.3, () => vr(6, i => vo('sine', 6900, 4700, 0.02, 0.006, {}, i * 0.055)), 'n'],
  crow: [
    8,
    18,
    0.7,
    () =>
      vr(3, i => {
        vo('sawtooth', 610, 450, 0.2, 0.026, { lp: 1400, bp: 1, q: 1.7, vib: 60, vd: 60, glide: 0.16, a: 0.015 }, i * 0.34);
        vh(0.16, 0.012, 'bandpass', 1500, { q: 1 }, i * 0.34);
      }),
    'j'
  ],
  eagle: [
    14,
    28,
    0.8,
    () => {
      vr(3, i => vo('sine', 2500 - i * 120, 1900, 0.22, 0.018, { glide: 0.18, vib: 14, vd: 70 }, i * 0.27));
      vo('sine', 2350, 1500, 0.7, 0.016, { glide: 0.6, vib: 12, vd: 60 }, 0.85);
    },
    'j'
  ],
  heron: [
    18,
    36,
    0.5,
    () => {
      vo('sawtooth', 250, 165, 0.42, 0.034, { lp: 850, bp: 1, q: 1.2, vib: 32, vd: 30 });
      vh(0.3, 0.012, 'bandpass', 1100);
    }
  ],
  squirrel: [7, 16, 0.3, () => vr(7, i => vo('square', 1500, 850, 0.045, 0.012, { lp: 2800 }, i * 0.1 + (i > 3 ? 0.12 : 0)))],
  hog: [6, 14, 0.15, () => vr(6, i => vh(0.06, 0.013, 'bandpass', 850 + 300 * (i % 2), { q: 2.5, a: 0.02 }, i * 0.14)), 'i'],
  boar: [
    6,
    15,
    0.5,
    () =>
      vr(4, i => {
        vo('sawtooth', 118, 78, 0.15, 0.035, { lp: 430, vib: 24, vd: 14 }, i * 0.24);
        vh(0.1, 0.008, 'bandpass', 700, {}, i * 0.24);
      })
  ],
  woodpecker: [10, 22, 0.7, () => vr(9, i => vo('sine', 1700 - i * 45, 1250 - i * 40, 0.1, 0.02, { glide: 0.08 }, i * 0.125)), 'j'],
  otter: [
    6,
    15,
    0.35,
    () => {
      vo('sine', 1500, 2300, 0.13, 0.018, { glide: 0.1 });
      vo('sine', 1700, 2500, 0.13, 0.016, { glide: 0.1 }, 0.2);
      vo('sine', 2100, 1500, 0.16, 0.012, { glide: 0.13 }, 0.4);
    }
  ],
  lizard: [6, 15, 0.08, () => vh(0.35, 0.012, 'highpass', 3800, { a: 0.1, q: 0.8 }), 'ij'],
  beaver: [
    9,
    20,
    0.4,
    () => {
      vr(6, i => vh(0.05, 0.02, 'bandpass', 1500, { q: 4 }, i * 0.13));
      vo('sine', 260, 90, 0.16, 0.05, { glide: 0.1 }, 1.05);
      vh(0.35, 0.035, 'lowpass', 1500, {}, 1.05);
    }
  ],
  bf: [4, 9, 0.05, () => vr(6, i => vh(0.05, 0.006, 'bandpass', 500, { q: 1, a: 0.02 }, i * 0.1)), 'i'],
  ff: [4, 9, 0.1, () => vr(3, i => vo('sine', pick([2093, 2349, 2637, 3136]), 0, 0.9, 0.006, { a: 0.02 }, i * rnd(0.2, 0.4))), 'n'],
  bee: [4, 9, 0.25, () => vo('sawtooth', 215, 235, 1.8, 0.009, { a: 0.4, vib: 26, vd: 10, lp: 900 }), 'ij'],
  jelly: [
    7,
    15,
    0.3,
    () => {
      vo('sine', 520, 610, 1.6, 0.012, { a: 0.6 });
      vo('sine', 784, 700, 1.5, 0.008, { a: 0.7 }, 0.5);
    }
  ],
  saumon: [
    5,
    12,
    0.35,
    () => {
      vh(0.35, 0.035, 'bandpass', 1600, { q: 0.7, a: 0.015 });
      vo('sine', 330, 760, 0.09, 0.02, { glide: 0.07 }, 0.05);
    }
  ],
  truite: [
    6,
    14,
    0.2,
    () => {
      vo('sine', 420, 900, 0.08, 0.022, { glide: 0.06 });
      vo('sine', 360, 700, 0.07, 0.012, { glide: 0.05 }, 0.16);
    }
  ],
  martin: [8, 18, 0.55, () => vr(4, i => vo('sine', 4300, 3700, 0.09, 0.014, { glide: 0.07 }, i * 0.13)), 'j'],
  ibex: [
    10,
    24,
    0.5,
    () => {
      vh(0.25, 0.024, 'highpass', 2200, { a: 0.02 });
      vo('sawtooth', 560, 470, 0.4, 0.018, { lp: 1500, bp: 1, q: 2, vib: 10, vd: 34, a: 0.03 }, 0.45);
    }
  ],
  vautour: [
    14,
    30,
    0.5,
    () => {
      vh(1.1, 0.02, 'bandpass', 1300, { q: 1.6, a: 0.2 });
      vr(4, i => vo('sawtooth', 190, 150, 0.14, 0.012, { lp: 900, vib: 40, vd: 30 }, 0.2 + i * 0.2));
    },
    'j'
  ],
  gypaete: [
    14,
    30,
    0.6,
    () => {
      vo('sine', 1700, 2300, 0.5, 0.014, { glide: 0.3, a: 0.05 });
      vo('sine', 2250, 1600, 0.6, 0.012, { glide: 0.5 }, 0.55);
    },
    'j'
  ],
  bousier: [5, 12, 0.08, () => vr(4, i => vh(0.09, 0.01, 'bandpass', 480 + i * 60, { q: 2, a: 0.03 }, i * 0.16)), 'i'],
  necro: [6, 14, 0.08, () => vr(5, i => vh(0.03, 0.008, 'bandpass', 3300, { q: 5 }, i * 0.06)), 'i'],
  merle: [
    6,
    15,
    0.6,
    () => {
      let x = 0;
      vr(7, () => {
        const f = pick([1560, 1750, 1960, 2100, 2340, 2620]),
          d = rnd(0.11, 0.28);
        vo('sine', f, f * rnd(0.84, 1.18), d, 0.02, { a: 0.02, vib: 6, vd: 12 }, x);
        x += d + rnd(0.02, 0.09);
      });
      vr(4, i => vo('sine', rnd(3800, 5200), 4300, 0.035, 0.006, {}, x + i * 0.05));
    },
    'j'
  ],
  ver: [6, 14, 0.05, () => vr(3, i => vo('sine', 170, 240, 0.09, 0.014, { glide: 0.07, a: 0.02 }, i * 0.15)), 'i'],
  geai: [
    9,
    20,
    0.7,
    () =>
      vr(2, i => {
        vo('sawtooth', 1450, 1000, 0.22, 0.02, { lp: 2700, bp: 1, q: 1.4, vib: 58, vd: 180, a: 0.01 }, i * 0.32);
        vh(0.2, 0.02, 'bandpass', 2200, { q: 1.1 }, i * 0.32);
      }),
    'j'
  ],
  lynx: [
    14,
    30,
    0.5,
    () => {
      vo('sawtooth', 260, 420, 0.45, 0.022, { lp: 1000, bp: 1, q: 1.5, glide: 0.3, a: 0.08, vib: 26, vd: 18 });
      vo('sawtooth', 420, 210, 0.7, 0.022, { lp: 900, bp: 1, q: 1.5, a: 0.04, vib: 28, vd: 20 }, 0.42);
    }
  ],
  marmotte: [10, 22, 0.7, () => vo('sine', 2850, 2550, 0.24, 0.024, { glide: 0.18, a: 0.008 }), 'j'],
  blaireau: [8, 18, 0.3, () => vr(5, i => vo('sawtooth', 205, 160, 0.11, 0.022, { lp: 620, bp: 1, q: 1.6, vib: 30, vd: 20 }, i * 0.16))],
  coucou: [
    9,
    20,
    0.85,
    () =>
      vr(2, i => {
        vo('sine', 660, 652, 0.22, 0.036, { a: 0.03 }, i * 1.15);
        vo('sine', 524, 518, 0.36, 0.036, { a: 0.03 }, i * 1.15 + 0.34);
      }),
    'j'
  ],
  tortue: [
    9,
    20,
    0.25,
    () => {
      vh(1, 0.02, 'bandpass', 620, { a: 0.35, q: 0.9 });
      vr(4, i => vo('sine', rnd(300, 480), 700, 0.08, 0.01, {}, 0.8 + i * 0.1));
    }
  ],
  crabe: [5, 12, 0.12, () => vr(6, i => vo('triangle', 1500 + 500 * (i % 2), 900, 0.025, 0.02, {}, i * 0.085)), 'i'],
  coccinelle: [
    6,
    14,
    0.05,
    () => {
      vo('sawtooth', 330, 370, 0.5, 0.005, { lp: 1500, a: 0.1, vib: 32, vd: 14 });
    },
    'i'
  ],
  puceron: [6, 14, 0.05, () => vr(4, i => vo('sine', 2300 + i * 200, 0, 0.05, 0.005, { a: 0.01 }, i * 0.12)), 'i'],
  ant: [5, 12, 0.06, () => vr(14, () => vh(0.025, 0.009, 'highpass', 4200, {}, rnd(0, 0.9))), 'i'],
  libel: [5, 11, 0.15, () => vo('sawtooth', 128, 142, 0.9, 0.011, { lp: 1500, a: 0.12, vib: 19, vd: 16 }), 'ij'],
  seal: [8, 18, 0.6, () => vr(3, i => vo('sawtooth', 215, 150, 0.34, 0.035, { lp: 640, bp: 1, q: 2, vib: 11, vd: 20, a: 0.05 }, i * 0.45))],
  suri: [5, 12, 0.35, () => vr(4, i => vo('sine', 940 + 60 * (i % 2), 820, 0.1, 0.016, { glide: 0.08, a: 0.015 }, i * 0.17)), 'j'],
  eleph: [
    12,
    26,
    0.85,
    () => {
      if (Math.random() < 0.55) {
        vo('sine', 46, 40, 2.4, 0.12, { a: 0.6, vib: 6, vd: 3 });
        vo('sawtooth', 62, 54, 2.2, 0.1, { a: 0.5, lp: 420, vib: 14, vd: 5 });
      } else {
        vo('sawtooth', 300, 530, 0.3, 0.028, { a: 0.03, glide: 0.2, lp: 1900, vib: 24, vd: 22 });
        vo('sawtooth', 545, 390, 0.8, 0.032, { a: 0.03, glide: 0.65, lp: 2100, vib: 29, vd: 30 }, 0.25);
      }
    }
  ],
  gardeboeuf: [
    8,
    18,
    0.3,
    () => vr(2, i => vo('sawtooth', 300, 240, 0.16, 0.018, { lp: 900, bp: 1, q: 1.7, vib: 34, vd: 26 }, i * 0.3)),
    'j'
  ],
  drongo: [
    6,
    14,
    0.5,
    () => {
      vr(5, i => vo('square', 1500 + 380 * (i % 3), 1300, 0.09, 0.01, { lp: 3400, glide: 0.07 }, i * 0.13));
      vo('sine', 2300, 1500, 0.2, 0.016, { glide: 0.16 }, 0.72);
    },
    'j'
  ],
  cobra: [6, 14, 0.3, () => vh(1.2, 0.03, 'highpass', 3400, { q: 0.7, a: 0.2 })],
  flamant: [
    4,
    10,
    0.6,
    () =>
      vr(8, () => {
        const f = rnd(290, 400);
        vo('sawtooth', f, f * 0.75, 0.14, 0.015, { lp: 1200, bp: 1, q: 1.5, vib: 38, vd: 26 }, rnd(0, 0.9));
      })
  ],
  fou: [6, 14, 0.6, () => vr(6, i => vo('sawtooth', 440, 330, 0.1, 0.018, { lp: 1500, bp: 1, q: 1.6, vib: 44, vd: 36 }, i * 0.14)), 'j'],
  orque: [
    8,
    18,
    0.9,
    () => {
      vo('sine', 680, 1450, 0.5, 0.024, { a: 0.05, glide: 0.3 });
      vo('triangle', 1250, 780, 0.7, 0.016, { a: 0.05, glide: 0.5 }, 0.55);
      vo('sine', 900, 2000, 0.3, 0.013, { a: 0.03, glide: 0.22 }, 1.3);
    }
  ],
  requin: [
    9,
    20,
    0.5,
    () => {
      vo('sine', 52, 44, 1.1, 0.1, { a: 0.3 });
      vo('sine', 55, 46, 1.2, 0.1, { a: 0.3 }, 1.4);
    }
  ],
  thon: [6, 14, 0.4, () => vr(5, i => vh(0.14, 0.022, 'bandpass', 900 + i * 90, { q: 0.9, a: 0.03, f1: 400 }, i * 0.11))],
  barracuda: [
    7,
    16,
    0.4,
    () => {
      vh(1.3, 0.022, 'bandpass', 700, { q: 1.6, a: 0.5, f1: 1900 });
      vr(4, i => vo('sine', 2500, 2100, 0.05, 0.006, {}, 0.5 + i * 0.16));
    }
  ],
  poulpe: [8, 18, 0.3, () => vr(4, i => vo('sine', 210 - i * 14, 420, 0.13, 0.03, { glide: 0.1, a: 0.02 }, i * 0.2))],
  anguille: [6, 14, 0.2, () => vr(4, i => vh(0.2, 0.014, 'bandpass', 1500 - i * 200, { q: 2.4, a: 0.08 }, i * 0.18)), 'mi'],
  langouste: [7, 16, 0.3, () => vr(3, i => vo('sawtooth', 82, 118, 0.22, 0.03, { lp: 820, vib: 46, vd: 34 }, i * 0.3)), 'm'],
  manta: [
    9,
    20,
    0.5,
    () => {
      vh(2, 0.028, 'lowpass', 420, { a: 0.9, f1: 160 });
      vo('sine', 150, 118, 2, 0.03, { a: 0.8 }, 0.3);
    }
  ],
  sardine: [5, 12, 0.4, () => vr(18, () => vh(0.03, 0.016, 'bandpass', rnd(2000, 4200), { q: 4 }, rnd(0, 1)))],
  clown: [5, 12, 0.2, () => vr(4, i => vo('triangle', 540, 380, 0.05, 0.035, { glide: 0.04 }, i * 0.1)), 'm'],
  labre: [6, 14, 0.2, () => [1180, 1480, 1760, 1480].forEach((f, i) => vo('sine', f, f * 1.1, 0.1, 0.014, { a: 0.01 }, i * 0.11)), 'm'],
  perroquet: [
    5,
    12,
    0.3,
    () =>
      vr(4, i => {
        vh(0.09, 0.035, 'bandpass', 1900, { q: 2.5 }, i * 0.27);
        vh(0.05, 0.02, 'highpass', 3500, {}, i * 0.27 + 0.05);
      }),
    'm'
  ],
  merou: [8, 18, 0.5, () => vr(3, i => vo('sine', 88, 58, 0.3, 0.08, { a: 0.02, glide: 0.2 }, i * 0.36)), 'm'],
  papillonp: [7, 16, 0.15, () => vr(3, i => vo('sine', 820, 1050, 0.05, 0.013, {}, i * 0.12)), 'm'],
  gobie: [
    5,
    12,
    0.15,
    () => {
      vo('triangle', 2600, 500, 0.025, 0.045);
      vr(3, i => vo('sine', 420, 380, 0.06, 0.015, {}, 0.3 + i * 0.1));
    },
    'm'
  ],
  pagure: [
    6,
    14,
    0.15,
    () =>
      vr(4, i => {
        vo('triangle', 950, 620, 0.04, 0.028, {}, i * 0.15);
        vh(0.05, 0.012, 'bandpass', 2300, { q: 3 }, i * 0.15);
      }),
    'm'
  ]
};
const VXM = new Set('cachalot calmar whale dolph orque requin thon barracuda poulpe manta sardine jelly tortue seal otter'.split(' ')),
  VXG = {
    ff: 3,
    sheep: 3.7,
    rabbit: 14,
    deer: 2.4,
    fox: 6.2,
    wolf: 6.6,
    bear: 3.3,
    camel: 3.7,
    peng: 9.5,
    frog: 9.2,
    duck: 7.8,
    swan: 6.2,
    whale: 1.7,
    dolph: 1.9,
    birds: 3.6,
    murm: 2.9,
    owl: 1.2,
    vole: 4.6,
    bat: 7.7,
    crow: 6.4,
    eagle: 2.2,
    heron: 3.9,
    squirrel: 3.2,
    hog: 13.8,
    boar: 5.4,
    woodpecker: 2.7,
    otter: 2.6,
    lizard: 2.1,
    beaver: 2.3,
    bf: 14,
    bee: 3.8,
    jelly: 1.6,
    saumon: 2.3,
    truite: 3.6,
    martin: 3.4,
    ibex: 2.4,
    vautour: 4.1,
    gypaete: 2.0,
    bousier: 14,
    necro: 14,
    merle: 1.9,
    ver: 6.2,
    geai: 5.4,
    lynx: 4.1,
    marmotte: 2.1,
    blaireau: 7.8,
    coucou: 2.1,
    tortue: 3.7,
    crabe: 2.3,
    coccinelle: 5.9,
    puceron: 5.3,
    ant: 6.6,
    libel: 4.2,
    seal: 5.6,
    suri: 2.3,
    eleph: 1.25,
    gardeboeuf: 9.6,
    drongo: 2.7,
    cobra: 0.8,
    flamant: 8.1,
    fou: 10.7,
    orque: 2.1,
    requin: 1.7,
    thon: 5.2,
    barracuda: 3.4,
    poulpe: 3.8,
    anguille: 7.1,
    langouste: 5.5,
    manta: 2.9,
    sardine: 11.8,
    clown: 2.3,
    labre: 2.0,
    perroquet: 4.1,
    merou: 2.5,
    papillonp: 3.4,
    gobie: 1.9,
    pagure: 2.6
  };
const VXA = {
    morpho: 'bf',
    lambs: 'sheep',
    flock: 'sheep',
    louveteau: 'wolf',
    kit: 'fox',
    pengfile: 'peng',
    pengsea: 'peng',
    ruche: 'bee',
    ants: 'ant',
    adieu: 'eleph',
    monarque: 'bf',
    crapaud: 'frog',
    sphinx: 'bf',
    grandpaon: 'bf',
    canard: 'duck',
    moineau: 'birds',
    etourneau: 'birds',
    piqueboeuf: 'birds',
    indicateur: 'birds',
    fennec: 'fox',
    cacatoes: 'birds',
    jardinier: 'birds'
  },
  vxDe = k => (VX[k] ? k : VXA[k]);
/* les voix de la savane et du bush */
Object.assign(VX, {
  guepier: [9, 20, 0.3, () => vr(4, i => vo('sine', 2050, 2500, 0.07, 0.011, { glide: 0.04, vib: 30, vd: 60 }, i * 0.13)), 'j'],
  boeufmusque: [
    14,
    30,
    0.5,
    () => {
      vo('sawtooth', 88, 70, 1.1, 0.02, { lp: 420, a: 0.12, glide: 0.8 });
      vh(0.5, 0.01, 'lowpass', 600, { a: 0.1 }, 0.9);
    }
  ],
  loupblanc: [
    16,
    34,
    0.7,
    () => {
      vo('sine', 330, 520, 2.6, 0.016, { a: 0.5, glide: 0.9, vib: 4, vd: 6 });
      vo('sine', 392, 590, 2.2, 0.01, { a: 0.5, glide: 0.8, vib: 4, vd: 6 }, 0.7);
    },
    'n'
  ],
  renardpolaire: [14, 30, 0.3, () => vr(3, i => vo('triangle', 620, 430, 0.11, 0.014, { glide: 0.07 }, i * 0.2))],
  harfang: [16, 34, 0.5, () => vr(2, i => vo('sine', 270, 235, 0.5, 0.018, { a: 0.08, glide: 0.3 }, i * 0.8))],
  lemming: [10, 22, 0.15, () => vr(3, i => vo('sine', 3100, 2700, 0.05, 0.007, { glide: 0.03 }, i * 0.09))],
  lagopede: [12, 28, 0.3, () => vr(6, i => vh(0.03, 0.036, 'bandpass', 900, { q: 3 }, i * 0.07))],
  renne: [9, 20, 0.3, () => vr(5, i => vh(0.016, 0.048, 'bandpass', 1900, { q: 5 }, i * 0.24))],
  sterne: [10, 22, 0.3, () => vr(3, i => vo('square', 2500, 2050, 0.1, 0.006, { lp: 4200, glide: 0.07 }, i * 0.17))],
  cachalot: [
    10,
    20,
    0.8,
    () => {
      vr(9, i => vh(0.012, 0.03, 'bandpass', 1500 + 200 * (i % 2), { q: 3 }, i * 0.19));
      vo('sine', 62, 52, 1.6, 0.02, { a: 0.4 }, 0.3);
    }
  ],
  calmar: [16, 34, 0.4, () => vo('sine', 130, 84, 1.8, 0.018, { a: 0.5, glide: 1.4 })],
  macaque: [16, 34, 0.4, () => vr(2, i => vo('triangle', 520, 700, 0.2, 0.013, { a: 0.03, glide: 0.12 }, i * 0.34))],
  remiz: [9, 20, 0.4, () => vr(2, i => vo('sine', 6200, 5100, 0.32, 0.008, { a: 0.05, glide: 0.3 }, i * 0.42))],
  sourismoisson: [12, 26, 0.12, () => vr(3, i => vo('sine', 4200, 3600, 0.04, 0.006, { glide: 0.03 }, i * 0.1))],
  crecerelle: [10, 22, 0.8, () => vr(6, i => vo('square', 2100, 2500, 0.07, 0.006, { lp: 3800, glide: 0.05 }, i * 0.12))],
  feulande: [
    0.5,
    1.3,
    1,
    () => vr(5, i => vo('square', rnd(900, 2600), 240, 0.014, 0.012, { lp: 4200, glide: 0.01 }, i * rnd(0.05, 0.13)))
  ],
  milan: [10, 22, 0.8, () => vo('sine', 2100, 1500, 0.9, 0.008, { a: 0.08, glide: 0.8, vib: 26, vr: 9 })],
  perdrix: [10, 24, 0.4, () => vr(3, i => vo('square', 620, 520, 0.13, 0.009, { lp: 1500, a: 0.02, glide: 0.1 }, i * 0.24))],
  huitrier: [8, 20, 0.6, () => vr(4, i => vo('square', 2700, 2300, 0.11, 0.007, { lp: 4200, glide: 0.06 }, i * 0.2))],
  gravelot: [8, 18, 0.3, () => vr(2, i => vo('sine', 2500, 3100, 0.16, 0.008, { a: 0.02, glide: 0.12 }, i * 0.3))],
  macareux: [9, 20, 0.4, () => vo('sawtooth', 175, 130, 0.8, 0.02, { lp: 620, a: 0.1, vib: 12, vr: 7, glide: 0.6 })],
  mouette: [7, 16, 0.6, () => vr(3, i => vo('sawtooth', i ? 1250 : 1000, 860, 0.24, 0.008, { lp: 2800, a: 0.03, glide: 0.2 }, i * 0.26))],
  goeland: [9, 20, 1, () => vr(5, i => vo('sawtooth', 900 - i * 40, 620, 0.22, 0.009, { lp: 2300, a: 0.03, glide: 0.18 }, i * 0.28))],
  volcan: [
    3,
    7,
    1.6,
    () => {
      vh(1.8, 0.06, 'lowpass', 160, { a: 0.5, f1: 90 });
      vr(3, i => vo('sine', rnd(70, 110), 52, 0.22, 0.03, { glide: 0.18 }, 0.3 + i * 0.35));
    }
  ],
  iguanemarin: [12, 28, 0.25, () => vh(0.12, 0.03, 'highpass', 3200, { a: 0.004, f1: 1800 })],
  fregate: [8, 18, 0.6, () => vr(9, i => vo('square', 300, 260, 0.03, 0.01, { lp: 900 }, i * 0.07))],
  tortuegeante: [16, 34, 0.4, () => vh(1.1, 0.02, 'lowpass', 520, { a: 0.35, f1: 260 })],
  fauvettelisiere: [7, 16, 0.3, () => vr(7, i => vo('sine', rnd(2600, 4300), rnd(2400, 4600), 0.07, 0.012, { glide: 0.06 }, i * 0.085))],
  zebre: [
    14,
    30,
    0.4,
    () =>
      [0, 0.16, 0.3, 0.5].forEach((d, i) =>
        vo('sawtooth', i % 2 ? 620 : 980, i % 2 ? 980 : 540, i === 3 ? 0.3 : 0.11, 0.03, { glide: 0.1, lp: 1900 }, d)
      )
  ],
  gnou: [12, 28, 0.4, () => [0, 0.34].forEach((d, i) => vo('sawtooth', 128 - i * 10, 92 - i * 6, 0.26, 0.045, { glide: 0.2, lp: 620 }, d))],
  choucas: [
    12,
    26,
    0.3,
    () => [0, 0.22, 0.5].forEach((d, i) => vo('triangle', 2100 - i * 160, 1350, 0.1, 0.022, { glide: 0.09, lp: 3800 }, d + rnd(0, 0.05)))
  ],
  pierreloutre: [
    2,
    6,
    0.16,
    () => {
      vo('triangle', rnd(1150, 1350), 620, 0.035, 0.05);
      vh(0.03, 0.05, 'bandpass', 2400);
    }
  ],
  loutremer: [
    16,
    30,
    0.4,
    () => {
      vo('triangle', 1500, 2300, 0.2, 0.035, { glide: 0.09, lp: 4200 });
      vo('triangle', 2100, 1250, 0.26, 0.03, { glide: 0.16, lp: 3800 }, 0.26);
    }
  ],
  gouttelette: [
    0.3,
    0.7,
    0.1,
    () => {
      vo('sine', rnd(1500, 2100), 760, 0.07, 0.035);
    }
  ],
  pouf: [
    2,
    5,
    0.2,
    () => {
      vh(0.28, 0.05, 'lowpass', 700, { a: 0.02 });
    }
  ],
  sauterelle: [
    5,
    11,
    0.22,
    () => {
      for (let i = 0; i < 9; i++) vh(0.03, 0.03, 'bandpass', 6200, { a: 0.004 }, i * 0.075);
    }
  ],
  grue: [
    16,
    34,
    0.7,
    () => {
      for (let i = 0; i < 3; i++) vo('sawtooth', 560, 690, 0.34, 0.02, { lp: 1900, bp: 1, q: 2.2, vib: 26, vd: 34, a: 0.03 }, i * 0.42);
      vo('sawtooth', 700, 520, 0.5, 0.015, { lp: 1800, bp: 1, q: 2, vib: 26, vd: 30 }, 1.26);
    }
  ],
  chocard: [
    12,
    26,
    0.5,
    () => {
      for (let i = 0; i < 3; i++) vo('sine', 2900, 2100, 0.16, 0.011, { a: 0.02, glide: 0.12 }, i * 0.24);
    }
  ],
  autruche: [
    14,
    30,
    0.55,
    () => {
      vo('sine', 92, 84, 0.32, 0.1, { a: 0.06 });
      vo('sine', 92, 84, 0.32, 0.1, { a: 0.06 }, 0.5);
      vo('sine', 88, 62, 1.3, 0.13, { a: 0.18 }, 1);
    },
    'j'
  ],
  paradisier: [
    9,
    20,
    0.5,
    () => vr(4, i => vo('sawtooth', 1900 - i * 90, 1250, 0.13, 0.02, { lp: 3600, bp: 1, q: 3, vib: 46, vd: 160, a: 0.008 }, i * 0.24)),
    'j'
  ],
  oiseaulyre: [
    10,
    22,
    0.55,
    () => {
      vr(5, i => vo('sine', 1500 + 260 * (i % 3), 2300 - 180 * i, 0.12, 0.035, { a: 0.01, glide: 0.06 }, i * 0.17));
      vr(7, i => vh(0.03, 0.02, 'bandpass', 2600, { q: 4 }, 0.95 + i * 0.055));
    },
    'j'
  ],
  cincle: [8, 18, 0.35, () => vr(3, i => vo('sine', 5200, 4700, 0.05, 0.02, { a: 0.004 }, i * 0.13)), 'j'],
  violoniste: [7, 16, 0.12, () => vr(6, i => vh(0.018, 0.011, 'bandpass', 2300 + 300 * (i % 2), { q: 4 }, i * 0.09)), 'i'],
  periophtalme: [8, 18, 0.2, () => vr(3, i => vo('sine', 260, 420, 0.06, 0.016, { glide: 0.05 }, i * 0.14))],
  ibisrouge: [
    12,
    26,
    0.4,
    () => vr(3, i => vo('sawtooth', 330, 260, 0.14, 0.014, { lp: 1100, bp: 1, q: 1.2, glide: 0.1, a: 0.01 }, i * 0.24)),
    'j'
  ],
  lamantin: [
    14,
    30,
    0.4,
    () => {
      vh(1.1, 0.014, 'lowpass', 900, { a: 0.25 });
      vo('sine', 1500, 1900, 0.28, 0.009, { a: 0.05, glide: 0.2 }, 1.1);
    }
  ],
  raton: [12, 26, 0.3, () => vr(5, i => vo('triangle', 640 + 90 * (i % 2), 500, 0.08, 0.016, { glide: 0.06 }, i * 0.1)), 'n'],
  jaguar: [
    16,
    34,
    0.6,
    () =>
      vr(5, i => {
        vo('sawtooth', 96, 64, 0.2, 0.028, { lp: 420, a: 0.03, glide: 0.16 }, i * 0.3);
        vh(0.16, 0.014, 'lowpass', 560, { a: 0.04 }, i * 0.3);
      })
  ],
  capybara: [
    8,
    18,
    0.4,
    () => {
      vr(4, i => vo('sine', 640 + 60 * (i % 2), 820, 0.07, 0.014, { glide: 0.05 }, i * 0.1));
      vo('sine', 700, 520, 0.3, 0.012, { glide: 0.25, a: 0.04 }, 0.5);
    }
  ],
  caiman: [
    22,
    44,
    0.4,
    () => {
      vo('sawtooth', 58, 46, 1.1, 0.036, { lp: 240, a: 0.2, vib: 19, vd: 8 });
      vh(0.9, 0.01, 'lowpass', 380, { a: 0.3 });
    }
  ],
  paresseux: [20, 42, 0.3, () => vo('sine', 1050, 720, 0.8, 0.014, { a: 0.15, glide: 0.7 })],
  sapajou: [
    7,
    16,
    0.55,
    () => vr(4, i => vo('sawtooth', 1250 + 200 * (i % 3), 980, 0.08, 0.01, { lp: 3000, bp: 1, q: 1.3, glide: 0.06 }, i * 0.13)),
    'j'
  ],
  agouti: [12, 26, 0.25, () => vr(3, i => vo('sawtooth', 900, 620, 0.07, 0.012, { lp: 2200, bp: 1, q: 1.4, glide: 0.05 }, i * 0.12)), 'j'],
  toucan: [
    9,
    20,
    0.7,
    () => vr(5, i => vo('sawtooth', 560, 400, 0.13, 0.016, { lp: 1500, bp: 1, q: 1.6, glide: 0.1, a: 0.01 }, i * 0.25)),
    'j'
  ],
  aras: [
    9,
    20,
    0.75,
    () =>
      vr(3, i => {
        vo('sawtooth', 1050, 780, 0.2, 0.013, { lp: 2800, bp: 1, q: 1.1, glide: 0.16, a: 0.02, vib: 37, vd: 60 }, i * 0.3);
      }),
    'j'
  ],
  colibri: [
    7,
    15,
    0.15,
    () => {
      vh(0.5, 0.008, 'bandpass', 420, { q: 4, a: 0.1 });
      vr(4, i => vo('sine', 4200, 3500, 0.03, 0.008, { glide: 0.02 }, 0.1 + i * 0.09));
    },
    'j'
  ],
  tapir: [16, 34, 0.4, () => vr(2, i => vo('sine', 1500, 2100, 0.32, 0.014, { a: 0.04, glide: 0.3 }, i * 0.5)), 'n'],
  tamanoir: [
    16,
    34,
    0.3,
    () => {
      vh(0.6, 0.014, 'bandpass', 700, { a: 0.15, q: 1.2 });
      vo('sawtooth', 120, 85, 0.5, 0.014, { lp: 460, a: 0.1 }, 0.5);
    }
  ],
  dendrobate: [6, 13, 0.3, () => vr(9, i => vo('sine', 3100, 3300, 0.035, 0.009, {}, i * 0.075)), 'j'],
  coupefeuille: [8, 18, 0.08, () => vr(8, i => vh(0.02, 0.008, 'bandpass', 3400, { q: 3 }, i * 0.06)), 'i'],
  jacana: [9, 20, 0.35, () => vr(5, i => vo('sawtooth', 1900, 1500, 0.05, 0.009, { lp: 3600, bp: 1, q: 1.4, glide: 0.04 }, i * 0.1)), 'j'],
  girafe: [
    16,
    34,
    0.5,
    () => {
      vo('sine', 88, 76, 2.4, 0.05, { a: 0.7, glide: 2 });
      vo('triangle', 176, 152, 2.2, 0.012, { a: 0.7, glide: 2, lp: 420 });
    }
  ],
  fennec: [10, 22, 0.4, () => vr(4, i => vo('sawtooth', 1250, 820, 0.07, 0.02, { lp: 2600, bp: 1, q: 1.6, glide: 0.05 }, i * 0.16)), 'n'],
  gerboise: [8, 18, 0.1, () => vr(3, i => vo('sine', 3300, 3700, 0.05, 0.012, { glide: 0.04 }, i * 0.1)), 'ni'],
  ratel: [
    12,
    26,
    0.4,
    () => {
      vo('sawtooth', 135, 95, 0.7, 0.03, { lp: 520, bp: 1, q: 1.3, vib: 34, vd: 24, a: 0.05 });
      vh(0.5, 0.012, 'bandpass', 900, { a: 0.1 });
    }
  ],
  indicateur: [
    7,
    15,
    0.5,
    () =>
      vr(6, i => {
        vh(0.035, 0.02, 'bandpass', 2700, { q: 3 }, i * 0.085);
        vo('square', 1500, 1150, 0.03, 0.004, {}, i * 0.085);
      }),
    'j'
  ],
  kangourou: [
    12,
    26,
    0.4,
    () =>
      vr(3, i => {
        vo('sawtooth', 210, 150, 0.1, 0.02, { lp: 700, bp: 1, q: 1.4 }, i * 0.24);
        vh(0.09, 0.014, 'bandpass', 800, { q: 1 }, i * 0.24);
      })
  ],
  koala: [
    16,
    34,
    0.5,
    () =>
      vr(4, i => {
        vo('sawtooth', 78, 52, 0.42, 0.032, { lp: 380, vib: 23, vd: 12, a: 0.06 }, i * 0.62);
        vh(0.3, 0.012, 'bandpass', 620, { a: 0.12, q: 1.4 }, i * 0.62 + 0.34);
      })
  ],
  emeu: [12, 26, 0.6, () => vr(4, i => vo('sine', 92, 70, 0.3, 0.05, { a: 0.015, glide: 0.2 }, i * 0.34))],
  wombat: [
    12,
    26,
    0.25,
    () =>
      vr(2, i => {
        vo('sawtooth', 160, 120, 0.2, 0.024, { lp: 520, bp: 1, q: 1.4, a: 0.03 }, i * 0.34);
        vh(0.16, 0.012, 'lowpass', 600, { a: 0.04 }, i * 0.34);
      }),
    'n'
  ],
  echidne: [9, 20, 0.12, () => vr(5, i => vh(0.06, 0.012, 'bandpass', 1500 + 300 * (i % 2), { q: 2 }, i * 0.13)), 'i'],
  ornitho: [
    10,
    22,
    0.2,
    () => {
      vo('sawtooth', 300, 220, 0.35, 0.016, { lp: 900, bp: 1, q: 2, vib: 27, vd: 40, a: 0.05 });
      vh(0.12, 0.01, 'bandpass', 1300, { q: 1 }, 0.42);
    }
  ],
  kooka: [
    16,
    34,
    0.6,
    () => vr(4, i => vo('sawtooth', 620 + 60 * i, 470, 0.09, 0.016, { lp: 1700, bp: 1, q: 1.2, glide: 0.07 }, i * 0.15)),
    'j'
  ],
  cacatoes: [
    7,
    15,
    0.6,
    () =>
      vr(3, i => {
        const f = rnd(1500, 1900);
        vo('sawtooth', f, f * 0.8, 0.12, 0.012, { lp: 3400, bp: 1, q: 1.2, glide: 0.09, a: 0.01 }, i * 0.19);
        vo('sine', f * 0.5, f * 0.45, 0.1, 0.006, {}, i * 0.19);
      }),
    'j'
  ],
  jardinier: [
    9,
    20,
    0.3,
    () => {
      vh(0.35, 0.016, 'bandpass', 2300, { q: 7, a: 0.12 });
      vr(3, i => vo('triangle', 1850 - i * 170, 1500, 0.05, 0.012, {}, 0.42 + i * 0.08));
    },
    'j'
  ],
  piqueboeuf: [
    7,
    15,
    0.3,
    () =>
      vr(2, i => {
        vh(0.16, 0.02, 'bandpass', 3300, { q: 5, a: 0.02 }, i * 0.24);
        vo('triangle', 2450, 2080, 0.13, 0.006, { a: 0.02 }, i * 0.24);
      }),
    'j'
  ]
});
Object.assign(VXG, {
  guepier: 5,
  boeufmusque: 4,
  loupblanc: 5,
  renardpolaire: 5,
  harfang: 5,
  lemming: 7,
  lagopede: 5,
  renne: 8,
  sterne: 6,
  cachalot: 4,
  calmar: 5,
  macaque: 5,
  remiz: 5,
  sourismoisson: 7,
  crecerelle: 5,
  milan: 4,
  perdrix: 5,
  huitrier: 5,
  gravelot: 6,
  macareux: 5,
  mouette: 4,
  goeland: 4,
  volcan: 3,
  iguanemarin: 1,
  fregate: 5,
  tortuegeante: 5,
  fauvettelisiere: 4,
  zebre: 4,
  gnou: 4,
  choucas: 4,
  pierreloutre: 4,
  loutremer: 4,
  gouttelette: 4,
  pouf: 4,
  sauterelle: 4,
  grue: 6,
  chocard: 5,
  autruche: 3,
  paradisier: 4,
  oiseaulyre: 4,
  cincle: 5,
  violoniste: 14,
  periophtalme: 5,
  ibisrouge: 4.5,
  lamantin: 5,
  raton: 4,
  jaguar: 3,
  capybara: 5,
  caiman: 3,
  paresseux: 4,
  sapajou: 8,
  agouti: 10,
  toucan: 4.5,
  aras: 4,
  colibri: 6,
  tapir: 4,
  tamanoir: 6,
  dendrobate: 6,
  coupefeuille: 14,
  jacana: 10,
  girafe: 1.6,
  fennec: 5,
  gerboise: 6,
  ratel: 6,
  indicateur: 5,
  kangourou: 6,
  koala: 3.4,
  emeu: 1.6,
  wombat: 6.5,
  echidne: 10,
  ornitho: 7,
  kooka: 5,
  cacatoes: 3.6,
  jardinier: 6,
  piqueboeuf: 2.9
});
for (const k of ['piqueboeuf', 'indicateur', 'fennec', 'cacatoes', 'jardinier']) delete VXA[k];
/* un bus par cri : à gauche ou à droite selon l'écran, plus doux au loin */
function muPan(p, F) {
  const c = sortieAudio.ctx;
  if (!p || !c.createStereoPanner) return F;
  _zt
    .copy(p)
    .multiplyScalar(R * (1 + Math.max(0, Planete.altitude(p))))
    .project(camera);
  const g = c.createStereoPanner();
  g.pan.value = clamp(_zt.x * 0.75 || 0, -0.8, 0.8);
  g.connect(F);
  return g;
}
/* chaque voix mesurée, puis ramenée vers la même place : les géants un peu devant, les petits un peu derrière */
const VXN = {
  deer: 0.79,
  wolf: 0.53,
  hog: 1.43,
  lizard: 0.8,
  bf: 1.64,
  bee: 0.67,
  coucou: 0.57,
  requin: 0.43,
  barracuda: 1.26,
  anguille: 1.41,
  manta: 0.44,
  papillonp: 1.32,
  lemming: 1.25,
  renne: 1.57,
  cachalot: 0.72,
  macaque: 0.75,
  sourismoisson: 1.45,
  feulande: 2.59,
  mouette: 1.26,
  volcan: 0.66,
  gnou: 0.52,
  pierreloutre: 0.62,
  gouttelette: 0.42,
  sauterelle: 1.31,
  lamantin: 0.79,
  jaguar: 0.7,
  caiman: 0.47,
  sapajou: 1.58,
  toucan: 1.96,
  colibri: 1.4,
  tamanoir: 0.59,
  coupefeuille: 1.5,
  girafe: 0.46,
  indicateur: 1.68,
  koala: 0.52,
  wombat: 0.8,
  cacatoes: 1.44,
  piqueboeuf: 1.39,
  bear: 0.61,
  whale: 0.7,
  owl: 0.69,
  squirrel: 1.29,
  boar: 0.53,
  beaver: 0.64,
  ff: 0.78,
  necro: 1.49,
  ver: 0.46,
  tortue: 1.27,
  ant: 1.3,
  seal: 0.72,
  eleph: 1.5,
  orque: 0.73,
  poulpe: 0.54,
  langouste: 0.65,
  sardine: 1.37,
  labre: 1.41,
  merou: 0.32,
  loupblanc: 0.69,
  harfang: 0.46,
  lagopede: 1.78,
  calmar: 0.42,
  crecerelle: 1.33,
  macareux: 0.55,
  iguanemarin: 1.77,
  tortuegeante: 1.26,
  zebre: 0.68,
  choucas: 0.77,
  loutremer: 0.5,
  pouf: 0.55,
  violoniste: 1.31,
  ibisrouge: 1.73,
  capybara: 0.65,
  paresseux: 0.61,
  agouti: 1.34,
  aras: 1.59,
  tapir: 0.68,
  dendrobate: 1.25,
  jacana: 1.66,
  fennec: 1.53,
  ratel: 0.72,
  emeu: 0.6,
  echidne: 1.79,
  kooka: 1.59
};
/* quand une bête parle, la musique s'efface un instant */
function muEfface(v) {
  if (!sortieAudio || !sortieAudio.czM || sndMode || v < 0.25) return;
  const t = sortieAudio.ctx.currentTime,
    b = 0.55 * confortDeVue.vm,
    g = sortieAudio.czM.gain;
  if (t < (musique.ef || 0)) return;
  musique.ef = t + 2.2;
  g.setTargetAtTime(b * (1 - 0.26 * Math.min(1, v)), t, 0.12);
  g.setTargetAtTime(b, t + 1.2, 0.5);
}

function muVoix(d) {
  chantsQuiSeRepondent.jouer(sortieAudio.ctx.currentTime);
  if ((musique.vt -= d) <= 0) {
    musique.vt = 1.4;
    const z = clamp((positionDeVue.d - 13) / 20, 0, 1),
      L = [],
      aj = (S, k) => {
        let b = null,
          bd = 0.9;
        for (const e of S) {
          const d = e.p.dot(contemplation.vc);
          if (d > bd) {
            bd = d;
            b = e;
          }
        }
        return b ? [{ k, p: b.p, t: '' }] : [];
      };
    for (const e of [
      ...contemplation.inventaire(),
      ...aj(
        contemplation.flocks.filter(f => f.st === 'fly' && !f.murm),
        'birds'
      ),
      ...aj(
        contemplation.flocks.filter(f => f.murm),
        'murm'
      ),
      ...aj(betes.bats, 'bat'),
      ...aj(contemplation.bf, 'bf'),
      ...aj(contemplation.ff, 'ff'),
      ...aj(reveries.jelly, 'jelly')
    ]) {
      const k = vxDe(e.k),
        X = VX[k];
      if (!X || !e.p) continue;
      const a = Math.acos(clamp(e.p.dot(contemplation.vc), -1, 1)),
        r = 0.1 + 0.34 * X[2],
        f = X[4] || '';
      if (!(a <= r) || (f.includes('m') && !plongee.on) || (plongee.on && !f.includes('m') && !VXM.has(k))) continue;
      if (z * 1.15 > 0.25 + X[2]) continue;
      const n = Horloge.faitNuit(e.p);
      if ((n && f.includes('j')) || (!n && f.includes('n'))) continue;
      L.push([k, e.p, e.t, (1 - (0.75 * a) / r) * (1 - z * (1.05 - X[2]) * 0.85), confortDeVue.fol && confortDeVue.fol.p === e.p]);
    }
    musique.V = L;
  }
  if (leSilence.t > 0 || leSilence.r > 0) {
    musique.vg = Math.max(musique.vg, 0.6);
    return;
  }
  if ((musique.vg -= d) > 0 || !musique.V.length) return;
  const now = sortieAudio.ctx.currentTime,
    P = musique.V.filter(v => (musique.n[v[0]] || 0) < now);
  if (!P.length) {
    musique.vg = 0.5;
    return;
  }
  const v = P.find(v => v[4]) || pick([...new Set(P.map(v => v[0]))].map(k => P.filter(v => v[0] === k)).map(pick)),
    X = VX[v[0]];
  Sons.voix(v[0], v[1], v[2], v[3]);
  musique.n[v[0]] = now + rnd(X[0], X[1]) * (v[4] ? 0.6 : 1);
  musique.vg = (concertDuMonde.on ? 2.6 : 1) * (contemplation.C.aube ? rnd(0.7, 1.8) : rnd(1.1, 3));
}
/* les fonds : feuillage, cigales, grondement sous la mer */
function muFonds(now) {
  if (!sortieAudio.muL) {
    sortieAudio.muA = sortieAudio.ctx.createBiquadFilter();
    sortieAudio.muA.type = 'lowpass';
    sortieAudio.muA.frequency.value = 20000;
    sortieAudio.amb.disconnect(sortieAudio.master);
    sortieAudio.amb.connect(sortieAudio.muA);
    sortieAudio.muA.connect(sortieAudio.master);
    sortieAudio.muS = sortieAudio.ctx.createGain();
    sortieAudio.muS.gain.value = 0.8;
    sortieAudio.muS.connect(sortieAudio.master);
    sortieAudio.muL = { f: bed('bandpass', 3400, 0.5), c: bed('bandpass', 5200, 7), o: bed('lowpass', 190, 0.6) };
    sortieAudio.muL.o.g.disconnect();
    sortieAudio.muL.o.g.connect(sortieAudio.muS);
  }
  const C = contemplation.C,
    L = sortieAudio.muL,
    z = 1 - clamp((positionDeVue.d - 13) / 16, 0, 1),
    dv = plongee.on ? 1 : 0,
    S = (g, v, k = 0.7) => g.gain.setTargetAtTime(v, now, k);
  sortieAudio.muA.frequency.setTargetAtTime(dv ? 600 : paysageSonore.air(), now, 0.4);
  sortieAudio.muS.gain.setTargetAtTime(sndMode < 2 ? 0.8 * confortDeVue.vn : 0, now, 0.3);
  const g = 0.5 + 0.5 * Math.sin(now * 0.55) * Math.sin(now * 0.23 + 1);
  S(L.f.g, C.forest && !C.winter ? 0.02 * z * (0.35 + g + orages.gust * 0.8) : 0, 0.9);
  const ci = C.jour && C.summer && (C.forest || C.desert || C.sheep) && !C.rain ? z : 0;
  S(L.c.g, ci * 0.024 * grandEte.sonner(now), 0.06);
  S(L.o.g, dv * (0.22 + 0.06 * Math.sin(now * 0.5)), 0.8);
}
/* le son attend un geste, n'importe lequel ; les écrans tactiles ne le donnent qu'au moment où le doigt se lève */
function muGeste() {
  if (sortieAudio && sortieAudio.ctx.state === 'running') return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) {}
  audioInit();
  if (sortieAudio && sortieAudio.ctx.state !== 'running') {
    const r = sortieAudio.ctx.resume();
    if (r && r.then) r.then(muPret, () => {});
  }
  muPret();
}
function muPret() {
  const b = $('czMus'),
    ok = !!sortieAudio && sortieAudio.ctx.state === 'running';
  b.hidden = ok || sndMode === 2;
  $('ldM').hidden = ok;
  return ok;
}
function muEcoute() {
  for (const k of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown', 'pointerdown']) addEventListener(k, muGeste, true);
}

/* --- Plein écran. Là où le navigateur le refuse (iPhone, page intégrée), on efface au moins tout ce qui dépasse --- */
class SonsDAmbiance {
  on = 0;
  imm = 0;
  w = null;

  demarrer() {
    const cz = true;
    const s = $('czpMu');
    s.innerHTML =
      '<option value="auto">auto</option><option value="concert">Le concert</option>' +
      Object.keys(MA)
        .map(k => `<option value="${k}">${MA[k].n}</option>`)
        .join('');
    s.addEventListener('change', () => musique.choisir(s.value, 1));
    $('czpVa').addEventListener('input', e => {
      musique.va = e.target.value / 100;
      store.set('czVa', musique.va);
    });
    $('czpLu').addEventListener('input', e => ambianceLumineuse.choisir(e.target.value / 100, 1));
    store.get('czLu').then(x => {
      if (typeof x === 'number') ambianceLumineuse.choisir(x);
    });
    store.get('czMu').then(k => {
      if (k) musique.choisir(k);
    });
    store.get('czVa').then(x => {
      if (typeof x === 'number') {
        musique.va = clamp(x, 0, 1.5);
        $('czpVa').value = musique.va * 100;
      }
    });
    addEventListener('visibilitychange', () => {
      if (!sortieAudio) return;
      if (document.hidden) sortieAudio.ctx.suspend();
      else sortieAudio.ctx.resume().then(muPret, () => {});
      if (!document.hidden && this.on) this.veiller();
    });
    for (const k of ['fullscreenchange', 'webkitfullscreenchange'])
      document.addEventListener(k, () => {
        const d = document,
          on = !!(d.fullscreenElement || d.webkitFullscreenElement);
        if (this.imm && !on) return;
        this.mettre(on);
      });
    $('czFs').addEventListener('click', basculerPleinEcran);
    $('czpFs').addEventListener('click', basculerPleinEcran);
    $('czMus').addEventListener('click', muGeste);
    /* certains navigateurs laissent la musique partir seule : on essaie */
    if (cz) {
      audioInit();
      if (sortieAudio) sortieAudio.ctx.onstatechange = muPret;
      muPret();
    }
  }

  veiller() {
    if (this.on && navigator.wakeLock)
      navigator.wakeLock.request('screen').then(
        w => {
          this.w = w;
          if (!this.on) w.release();
        },
        () => {}
      );
  }

  mettre(v) {
    this.on = v ? 1 : 0;
    if (!v) this.imm = 0;
    document.body.classList.toggle('czfs', !!v);
    $('czFs').setAttribute('aria-pressed', v ? 'true' : 'false');
    $('czFs').title = $('czpFs').querySelector('i').textContent = v ? 'Quitter le plein écran' : 'Plein écran';
    if (v) this.veiller();
    else if (this.w) {
      this.w.release().catch(() => {});
      this.w = null;
    }
  }
}
var sonsDAmbiance = new SonsDAmbiance();

function basculerPleinEcran() {
  const d = document,
    e = d.documentElement;
  if (sonsDAmbiance.on) {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    sonsDAmbiance.mettre(0);
    return;
  }
  if (!$('czPanel').hidden) ouvrirLaPause(false);
  const non = () => {
      sonsDAmbiance.imm = 1;
      sonsDAmbiance.mettre(1);
      contemplation.noteQ.unshift('Le navigateur garde sa barre : tout le reste s’efface. Échap ou ⛶ pour revenir');
    },
    f = e.requestFullscreen || e.webkitRequestFullscreen;
  if (!f) return non();
  try {
    const r = f.call(e, { navigationUI: 'hide' });
    if (r && r.then) r.then(() => sonsDAmbiance.mettre(1), non);
  } catch (x) {
    non();
  }
}
function czAudio(now) {
  if (!sortieAudio.czM) czAudioInit();
  musique.dessinerMusique(now);
  if (chargement.on || !commence) return;
  if (enPause || sndMode === 2) return;
  const C = contemplation.C,
    A = sortieAudio.amb,
    d = 0.04,
    sea = (sortieAudio.st || {}).sea;
  if ((musique.st2 -= d) <= 0) {
    musique.st2 = 0.12;
    muFonds(now);
  }
  muVoix(d);
  paysageSonore.sonner(d, now);
  if (plongee.on) return;
  if ((C.jour || C.aube) && sea && !C.winter && (sortieAudio.czGull -= d) <= 0) {
    sortieAudio.czGull = rnd(9, 20);
    const t = now + 0.03;
    for (let k = 0; k < 3; k++)
      tone('sawtooth', 1500, 950, t + k * 0.28, 0.26, 0.015, A, { lp: 2600, bp: 1, q: 3, glide: 0.22, vib: 11, vd: 35 });
  }
  if ((C.aube || C.jour) && !C.winter && !C.rain && !sea && !C.desert && !C.polar && (sortieAudio.czBb -= d) <= 0) {
    sortieAudio.czBb = rnd(4, 9) / (C.aube ? 2.5 : 1);
    const t = now + 0.03,
      F = muPan(Sphere.decaler(contemplation.vc, rnd(0.05, 0.3), rnd(0, TAU), new V3()), A);
    let f = rnd(1700, 2600);
    for (let k = 0; k < Math.floor(rnd(4, 7)); k++) {
      const f1 = f * rnd(0.8, 1.3);
      tone('sine', f, f1, t + k * rnd(0.12, 0.2), 0.11, 0.02, F, { glide: 0.09 });
      f = clamp(f1, 1500, 3400);
    }
  }
}
