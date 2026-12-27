/* ================= v449 : les maisons sous la terre =================
   Qui habite près d'ici ? Les vraies maisons d'abord : la fourmilière, le terrier du blaireau, la tanière de l'ours...
   Entre elles, des maisons semées une fois pour toutes, toujours au même endroit : la terre n'est jamais vide.
   Une maison : un lieu, un genre, des chambres et des galeries. Une chambre : x, y, largeur, hauteur. */
const PLANS = {
  terrier: {
    chambres: [
      [0, -1.15, 0.6, 0.34],
      [-0.95, -1.75, 0.34, 0.22]
    ],
    galeries: [
      [0.45, -1.02, 0.85, -0.5],
      [0.85, -0.5, 0.7, 0.1],
      [-0.45, -1.3, -0.8, -1.65]
    ]
  },
  nid: {
    chambres: [
      [0, -0.95, 0.42, 0.27],
      [0.8, -1.35, 0.3, 0.2]
    ],
    galeries: [
      [-0.3, -0.85, -0.7, -0.4],
      [-0.7, -0.4, -0.6, 0.1],
      [0.3, -1.05, 0.62, -1.25]
    ]
  },
  fourmiliere: {
    chambres: [
      [-0.1, -0.55, 0.36, 0.15],
      [0.55, -0.95, 0.34, 0.16],
      [-0.6, -1.15, 0.34, 0.17],
      [0.2, -1.6, 0.42, 0.22],
      [-0.45, -2.1, 0.34, 0.16]
    ],
    galeries: [
      [0.05, 0.1, -0.05, -0.5],
      [0.1, -0.6, 0.45, -0.88],
      [-0.25, -0.65, -0.5, -1.05],
      [0.5, -1.05, 0.3, -1.5],
      [0.05, -1.7, -0.35, -2.02]
    ]
  },
  taupiniere: {
    chambres: [
      [0, -1.2, 0.34, 0.22],
      [0.95, -1.05, 0.2, 0.14]
    ],
    galeries: [
      [-1.5, -0.8, -0.7, -0.72],
      [-0.7, -0.72, 0, -0.85],
      [0, -0.85, 1.5, -0.7],
      [0, -0.85, 0, -1.1],
      [0.55, -0.79, 0.9, -0.98],
      [-0.7, -0.72, -0.75, 0.1]
    ]
  },
  cheminee: {
    chambres: [
      [0, -2.3, 1.05, 0.62],
      [0.75, -1.35, 0.3, 0.16]
    ],
    galeries: [
      [0, -1.8, -0.06, -0.9],
      [-0.06, -0.9, 0.02, 0.1],
      [-0.03, -1.3, 0.6, -1.35]
    ]
  },
  trou: { chambres: [[0, -0.5, 0.46, 0.3]], galeries: [[0.25, -0.35, 0.5, 0.05]] },
  coquilles: {
    chambres: [
      [-0.65, -0.42, 0.17, 0.13],
      [0.05, -0.62, 0.2, 0.15],
      [0.7, -0.38, 0.16, 0.12]
    ],
    galeries: []
  },
  grotte: { chambres: [[0, -1.7, 0.95, 0.62]], galeries: [[0.6, -1.3, 0.95, -0.7]] }
};

/* genre : le plan, qui y dort, ses goûts. nuit : il dort le jour. petits : la saison des petits. */
const HABITANTS = {
  lapin: { plan: 'terrier', qui: 'lapin', taille: 0.62, nuit: 1, petits: 1, lit: 'paille' },
  renard: { plan: 'terrier', qui: 'renard', taille: 0.85, nuit: 1, petits: 1, lit: '' },
  blaireau: { plan: 'terrier', qui: 'blaireau', taille: 0.9, nuit: 1, lit: 'paille' },
  marmotte: { plan: 'terrier', qui: 'marmotte', taille: 0.5, foule: 5, hiver: 1, lit: 'paille' },
  suri: { plan: 'terrier', qui: 'suricate', taille: 0.46, foule: 4, petits: 1, lit: '' },
  wombat: { plan: 'terrier', qui: 'wombat', taille: 0.9, nuit: 1, lit: '' },
  ours: { plan: 'terrier', qui: 'ours', taille: 1.05, hiver: 1, lit: 'paille' },
  herisson: { plan: 'nid', qui: 'herisson', taille: 0.62, nuit: 1, hiver: 1, lit: 'feuilles' },
  mulot: { plan: 'nid', qui: 'mulot', taille: 0.42, nuit: 1, petits: 1, lit: 'paille', graines: 1 },
  sable: { plan: 'terrier', qui: 'fennec', taille: 0.66, nuit: 1, petits: 1, lit: '' },
  gerboise: { plan: 'nid', qui: 'gerboise', taille: 0.42, nuit: 1, lit: 'paille' },
  hamster: { plan: 'nid', qui: 'hamster', taille: 0.46, nuit: 1, hiver: 1, lit: 'paille', graines: 1 },
  fourmi: { plan: 'fourmiliere', fourmis: '#5a2a18' },
  termite: { plan: 'fourmiliere', fourmis: '#e8c48a' },
  feuilles: { plan: 'fourmiliere', fourmis: '#a8432a', verts: 1 },
  terre: { plan: 'taupiniere', taupe: 1 },
  grotte: { plan: 'grotte', pierres: 1 },
  volcan: { plan: 'cheminee', chaud: ['#ff7a2a', '#ffb03a', '#ffe07a'] },
  geyser: { plan: 'cheminee', chaud: ['#4aaed0', '#7fd0e8', '#d8f4fc'] },
  poulpe: { plan: 'trou', poulpe: 1 },
  palourde: { plan: 'coquilles', palourdes: 1 }
};
const NOMS_DES_MAISONS = {
  volcan: 'La cheminée du volcan',
  geyser: 'La marmite du geyser',
  poulpe: 'La maison du poulpe',
  palourde: 'Les palourdes',
  ours: 'La tanière de l’ours',
  herisson: 'Le nid du hérisson',
  sable: 'Le terrier du fennec',
  gerboise: 'Le terrier de la gerboise',
  hamster: 'Le terrier du hamster',
  terre: 'La taupinière',
  lapin: 'Le terrier du lapin'
};

class MaisonsSousLaTerre {
  static SEMEES = 420;
  graines = null;

  recommencer() {
    this.graines = null;
  }

  /* des lieux bien répartis, choisis une fois ; leur habitant se décide quand on passe */
  semer() {
    this.graines = Array.from({ length: MaisonsSousLaTerre.SEMEES }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / MaisonsSousLaTerre.SEMEES,
        r = Math.sqrt(1 - y * y),
        a = i * 2.399963;
      return { p: new V3(r * Math.cos(a), y, r * Math.sin(a)), k: undefined, graine: i };
    });
  }

  static genre(p) {
    const mer = { froche: 'poulpe', fcorail: 'poulpe', fsable: 'palourde' }[ssLieu(p)];
    if (mer) return mer;
    if (ssLieu(p) || ssAuBord(p) || Planete.altitude(p) < NIVEAU_DES_TERRES) return null;
    const k = ssGenre(p);
    return HABITANTS[k] ? k : null;
  }

  /* les vraies maisons, celles dont on voit l'habitant dehors */
  vraies() {
    const t = souffleVivant.value;
    if (this.liste && t - this.quand < 2 && t >= this.quand) return this.liste;
    this.quand = t;
    const L = (this.liste = []);
    for (const m of betesDeChaqueMonde.les()) {
      const k = m.k === 'sable' ? (m.q === 'gerboise' ? 'gerboise' : 'sable') : m.q === 'hamster' ? 'hamster' : m.k;
      if (HABITANTS[k]) L.push({ p: m.p, k, dedans: () => m.E.filter(m.d).length });
    }
    for (const n of vieDesFourmis.nests) L.push({ p: n.p, k: 'fourmi' });
    if (ileVolcan.on && ileVolcan.c) L.push({ p: ileVolcan.c, k: 'volcan' });
    if (natureDesPays.S && natureDesPays.S.g) L.push({ p: natureDesPays.S.g, k: 'geyser' });
    if (grandeNuitDHiver.on)
      for (const D of grandeNuitDHiver.D) if (D.k === 'ours' || D.k === 'herisson') L.push({ p: D.p, k: D.k, dedans: () => gnQui(D) });
    return L;
  }

  /* la maison la plus proche, à moins de loin */
  pres(p, loin) {
    let b = null,
      d = loin;
    for (const m of this.vraies()) {
      const a = Sphere.distance(m.p, p) * 0.7;
      if (a < d) {
        d = a;
        b = m;
      }
    }
    if (!this.graines) this.semer();
    for (const g of this.graines) {
      if (g.k === null || g.p.dot(p) < 0.9) continue;
      const a = Sphere.distance(g.p, p);
      if (a >= d) continue;
      if (g.k === undefined) g.k = MaisonsSousLaTerre.genre(g.p);
      if (!g.k) continue;
      d = a;
      b = g;
    }
    return b;
  }

  static nom(k) {
    if (NOMS_DES_MAISONS[k]) return NOMS_DES_MAISONS[k];
    const n = SOLT[k] || '';
    return n.charAt(0).toUpperCase() + n.slice(1);
  }
}
