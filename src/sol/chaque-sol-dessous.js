/* ================= v189 : chaque sol a son dessous =================
   Ce qu'on voit sous terre dépend de l'endroit : le pays donne la roche, les plantes et les bêtes ; l'eau et les arbres voisins sont ceux d'au-dessus ; et le plan des galeries est tiré au sort, une fois pour toutes, pour chaque lieu. */

const _ssR = new V3(),
  _ssQ = new V3();
/* l'eau la plus proche : [distance, côté de l'image] */
function ssEau(p) {
  _ssR.crossVectors(nordDeLaVue, p);
  if (_ssR.lengthSq() < 1e-4) _ssR.copy(Sphere.capAuHasard(p));
  _ssR.normalize();
  for (let o = 0.015; o <= 0.1; o += 0.015)
    for (let i = 0; i < 12; i++) {
      const q = Sphere.decaler(p, o, (i * TAU) / 12, _ssQ),
        k = Planete.pays(q);
      if (k === 'mer' || k === 'eau') return [o, voyageDeLEau.on ? voyageDeLEau.d : q.dot(_ssR) >= 0 ? 1 : -1];
    }
  return null;
}
const ssHas = p => hasardSeme((Math.round(p.x * 220) * 7919 + Math.round(p.y * 220) * 104729 + Math.round(p.z * 220) * 31) | 0);
function ssGenre(p) {
  const e = ssEau(p),
    y = Planete.paysDuSousSol(p),
    h = ssHas(p)();
  if (ssAuBord(p)) return 'plage';
  if (e && e[0] < 0.05) return 'rive';
  return (
    {
      sable: 'sable',
      savane: h < 0.55 ? 'termite' : 'suri',
      jungle: 'feuilles',
      rouge: 'wombat',
      mont: h < 0.5 ? 'marmotte' : 'grotte',
      foret: h < 0.42 ? 'renard' : h < 0.72 ? 'mulot' : 'terre'
    }[y] || (h < 0.38 ? 'terre' : h < 0.68 ? 'mulot' : 'lapin')
  );
}
/* les galeries : [rôle, haut, bas, largeur, hauteur] ; sans largeur, c'est une porte */
const SSG = {
  lapin: {
    N: [
      [],
      [],
      ['salle', 0.34, 0.5, 0.13, 0.085],
      ['nid', 0.5, 0.85, 0.19, 0.12],
      ['dort', 0.7, 1.05, 0.16, 0.1],
      ['dort2', 0.75, 1.2, 0.15, 0.095]
    ],
    E: [
      [0, 2],
      [2, 3],
      [2, 4],
      [3, 1, 0.042],
      [3, 5]
    ]
  },
  blaireau: {
    N: [[], [], ['salle', 0.4, 0.62, 0.15, 0.1], ['chambre', 0.72, 1.05, 0.25, 0.15], ['foin', 0.75, 1.15, 0.17, 0.11]],
    E: [
      [0, 2, 0.07],
      [2, 3, 0.07],
      [2, 4, 0.065],
      [3, 1, 0.062]
    ]
  },
  fourmi: {
    N: [
      ['', -0.13, -0.13, 0, 0, 0],
      ['', 0.14, 0.16, 0, 0, 0.02],
      ['oeufs', 0.3, 0.42, 0.115, 0.055],
      ['graines', 0.36, 0.52, 0.13, 0.06],
      ['larves', 0.52, 0.72, 0.125, 0.06],
      ['reine', 0.8, 1.05, 0.16, 0.075],
      ['repos', 0.7, 0.95, 0.11, 0.05],
      ['hiver', 1.08, 1.3, 0.18, 0.07],
      ['graines', 0.62, 0.9, 0.1, 0.05]
    ],
    E: [
      [0, 1, 0.02],
      [1, 2, 0.02],
      [1, 3, 0.02],
      [2, 4, 0.02],
      [3, 4, 0.02],
      [4, 5, 0.02],
      [2, 6, 0.02],
      [6, 7, 0.02],
      [5, 7, 0.02],
      [3, 8, 0.02],
      [8, 5, 0.02]
    ]
  },
  terre: {
    N: [
      ['', 0.24, 0.42, 0, 0, -1],
      ['', 0.26, 0.5, 0, 0, -0.35],
      ['', 0.26, 0.5, 0, 0, 0.35],
      ['', 0.24, 0.42, 0, 0, 1],
      ['taupe', 0.62, 0.95, 0.13, 0.085],
      ['garde', 0.7, 1.1, 0.11, 0.075]
    ],
    E: [
      [0, 1, 0.04],
      [1, 2, 0.04],
      [2, 3, 0.04],
      [2, 4, 0.04],
      [1, 5, 0.036]
    ]
  },
  mulot: {
    N: [
      [],
      [],
      ['salle', 0.2, 0.32, 0.07, 0.05],
      ['nidm', 0.38, 0.7, 0.12, 0.08],
      ['graines', 0.4, 0.85, 0.11, 0.065],
      ['graines', 0.5, 1, 0.09, 0.055]
    ],
    E: [
      [0, 2, 0.026],
      [2, 3, 0.026],
      [2, 4, 0.026],
      [3, 1, 0.026],
      [4, 5, 0.026]
    ]
  },
  renard: {
    N: [[], [], ['salle', 0.42, 0.6, 0.15, 0.1], ['chambre', 0.75, 1.1, 0.27, 0.16]],
    E: [
      [0, 2, 0.085],
      [2, 3, 0.08],
      [3, 1, 0.07]
    ]
  },
  sable: {
    N: [[], ['chambre', 0.75, 1.2, 0.23, 0.13], [], ['nidm', 0.5, 0.85, 0.1, 0.07], ['graines', 0.7, 1.25, 0.08, 0.05]],
    E: [
      [0, 1, 0.062],
      [2, 3, 0.026],
      [3, 4, 0.024]
    ]
  },
  termite: {
    N: [
      ['', -0.1, -0.1, 0, 0, 0],
      ['reinet', 0.42, 0.6, 0.15, 0.06, 0],
      ['champi', 0.22, 0.4, 0.13, 0.085],
      ['champi', 0.3, 0.55, 0.12, 0.08],
      ['champi', 0.55, 0.85, 0.14, 0.09],
      ['champi', 0.62, 0.95, 0.12, 0.08],
      ['', 1.3, 1.55, 0, 0]
    ],
    E: [
      [0, 1, 0.03],
      [1, 2, 0.018],
      [1, 3, 0.018],
      [1, 4, 0.018],
      [1, 5, 0.018],
      [4, 6, 0.02],
      [2, 4, 0.016]
    ]
  },
  suri: {
    N: [
      [],
      [],
      [],
      ['salle', 0.3, 0.5, 0.13, 0.08],
      ['chambre', 0.6, 0.95, 0.21, 0.12],
      ['salle', 0.4, 0.7, 0.11, 0.07],
      ['nid', 0.8, 1.2, 0.16, 0.1]
    ],
    E: [
      [0, 3, 0.046],
      [3, 4, 0.046],
      [4, 1, 0.044],
      [3, 5, 0.044],
      [5, 2, 0.044],
      [4, 6, 0.044]
    ]
  },
  feuilles: {
    N: [
      [],
      [],
      ['jardin', 0.3, 0.5, 0.16, 0.11],
      ['jardin', 0.42, 0.7, 0.14, 0.1],
      ['reinet', 0.66, 0.95, 0.17, 0.085],
      ['jardin', 0.75, 1.1, 0.15, 0.1],
      ['jardin', 0.7, 1.15, 0.13, 0.09]
    ],
    E: [
      [0, 2, 0.024],
      [1, 3, 0.024],
      [2, 4, 0.022],
      [3, 4, 0.022],
      [4, 5, 0.022],
      [3, 6, 0.022],
      [2, 3, 0.022]
    ]
  },
  wombat: {
    N: [[], ['salle', 0.45, 0.65, 0.16, 0.11], ['chambre', 0.8, 1.15, 0.27, 0.17], ['miel', 0.45, 1, 0.15, 0.1], []],
    E: [
      [0, 1, 0.095],
      [1, 2, 0.09],
      [4, 3, 0.02]
    ]
  },
  marmotte: {
    N: [[], [], ['salle', 0.35, 0.55, 0.13, 0.09], ['chambre', 0.8, 1.15, 0.27, 0.15], ['geode', 0.55, 1.35, 0.15, 0.12]],
    E: [
      [0, 2, 0.055],
      [2, 3, 0.055],
      [2, 1, 0.05]
    ]
  },
  rive: {
    N: [[], ['', 0, 0, 0, 0, 9], ['nidm', 0.26, 0.4, 0.13, 0.08], ['graines', 0.3, 0.48, 0.1, 0.06]],
    E: [
      [0, 2, 0.034],
      [1, 2, 0.034],
      [2, 3, 0.03]
    ]
  }
};
/* soixante plans possibles ; on garde le plus aéré */
function ssGal(P, T, n) {
  const w = sousLaTerre.rv,
    lo = w && w.s < 0 ? Math.max(-0.95, -w.x0 + 0.12) : -0.95,
    hi = w && w.s > 0 ? Math.min(0.95, w.x0 - 0.12) : 0.95,
    m = Math.min(1, P.fo / 1.3);
  let B = null,
    bs = 1e9;
  P.E = T.E.map(([a, b, l = 0.045]) => ({ a, b, w: l, c: T.N[a][1] < 0 ? 0 : n(-0.1, 0.1) }));
  for (let c = 0; c < 60; c++) {
    const N = (P.N = T.N.map(o => {
      const q = n(0.86, 1.18),
        rx = (o[3] || 0) * q,
        ry = (o[4] || 0) * q;
      let x =
          o[5] === 9
            ? w
              ? w.s * (w.x0 + 0.14)
              : hi
            : o[5] !== undefined
              ? clamp(o[5] + (o[5] ? n(-0.12, 0.12) : 0), lo, hi)
              : n(lo + rx, hi - rx),
        y =
          o[1] === undefined || o[2] === 0
            ? sousLaTerre.sol(x)
            : o[1] < 0
              ? o[1]
              : Math.max(0.2 + ry, n(o[1], o[2]) * m) + sousLaTerre.sol(x) * 0.5;
      return { x, y, rx, ry, u: o[0] || '' };
    }));
    let s = 0;
    for (let i = 0; i < N.length; i++)
      for (let j = 0; j < i; j++) {
        const a = N[i],
          b = N[j];
        if (a.rx && b.rx) {
          const d = Math.hypot((a.x - b.x) / (a.rx + b.rx + 0.08), (a.y - b.y) / (a.ry + b.ry + 0.07));
          if (d < 1) s += 4 + (1 - d) * 9;
        } else if (!a.rx && !b.rx && Math.abs(a.x - b.x) < 0.4 && a.y < 0.12 && b.y < 0.12) s += 3;
        else if (Math.hypot(a.x - b.x, a.y - b.y) < a.rx + b.rx + 0.05) s += 3;
      }
    if (s < bs)
      for (const e of P.E) {
        s += 0.35 * Math.hypot(N[e.a].x - N[e.b].x, N[e.a].y - N[e.b].y);
        for (let t = 0.15; t < 0.9; t += 0.14) {
          const [x, y] = utLe(P, e, t);
          if (y < sousLaTerre.sol(x) + 0.1 && t > 0.3 && t < 0.7 && N[e.a].y > -0.05) s += 0.6;
          for (let i = 0; i < N.length; i++)
            if (i !== e.a && i !== e.b && N[i].rx && Math.hypot((x - N[i].x) / (N[i].rx + e.w), (y - N[i].y) / (N[i].ry + e.w)) < 1)
              s += 1.2;
        }
      }
    for (let i = 0; i < P.E.length && s < bs; i++)
      for (let j = 0; j < i; j++) {
        const a = P.E[i],
          b = P.E[j];
        if (a.a === b.a || a.a === b.b || a.b === b.a || a.b === b.b) continue;
        const c = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x),
          A = N[a.a],
          Z = N[a.b],
          D = N[b.a],
          F = N[b.b];
        if (c(A, Z, D) * c(A, Z, F) < 0 && c(D, F, A) * c(D, F, Z) < 0) s += 4;
      }
    if (s < bs) {
      bs = s;
      B = N;
    }
  }
  P.N = B;
  P.note = bs;
}
/* qui vit dans quelle terre : [genre, haut, bas, place, combien, chance] */
const SSF = {
  herbe: [
    ['hanneton', 0.3, 0.6, 0.05, 1, 0.7],
    ['cigale', 0.5, 1, 0.05, 1, 0.4],
    ['bulbe', 0.09, 0.13, 0.045, 5, 0.75],
    ['crapaudt', 0.3, 0.5, 0.08, 1, 0.6],
    ['graine', 0.05, 0.1, 0.03, 3, 0.8]
  ],
  foret: [
    ['hanneton', 0.3, 0.6, 0.05, 2, 0.6],
    ['loir', 0.5, 0.8, 0.1, 1, 0.6],
    ['bulbe', 0.09, 0.13, 0.045, 3, 0.5],
    ['truffe', 0.2, 0.34, 0.05, 3, 0.6],
    ['crapaudt', 0.3, 0.5, 0.08, 1, 0.5],
    ['graine', 0.05, 0.1, 0.03, 3, 0.8]
  ],
  sable: [
    ['scorpion', 0.24, 0.45, 0.09, 1, 0.9],
    ['scinque', 0.16, 0.3, 0.05, 2, 0.9],
    ['graine', 0.05, 0.16, 0.03, 7, 0.8]
  ],
  savane: [
    ['bousier', 0.22, 0.5, 0.08, 3, 0.8],
    ['cigale', 0.5, 1, 0.05, 1, 0.5],
    ['graine', 0.05, 0.1, 0.03, 5, 0.8],
    ['bulbe', 0.09, 0.13, 0.045, 2, 0.5]
  ],
  jungle: [
    ['mygale', 0.16, 0.34, 0.09, 1, 0.8],
    ['cigale', 0.4, 1, 0.05, 2, 0.6],
    ['hanneton', 0.3, 0.7, 0.05, 2, 0.6],
    ['graine', 0.05, 0.1, 0.03, 3, 0.6]
  ],
  rouge: [
    ['grenouille', 0.5, 0.95, 0.09, 1, 0.95],
    ['hanneton', 0.3, 0.8, 0.05, 2, 0.7],
    ['cigale', 0.5, 1, 0.05, 1, 0.7],
    ['bulbe', 0.09, 0.13, 0.045, 2, 0.5]
  ],
  mont: [
    ['bulbe', 0.08, 0.12, 0.045, 3, 0.8],
    ['cristal', 0.5, 1.5, 0.08, 3, 0.8]
  ]
};
const SSV = { herbe: 6, foret: 5, jungle: 6, savane: 1, mont: 1 },
  SSP = { herbe: 70, foret: 55, sable: 14, savane: 60, jungle: 22, rouge: 46, mont: 60 },
  SSN = { herbe: 0, foret: -0.04, sable: -0.4, savane: -0.12, jungle: 0.26, rouge: -0.24, mont: -0.05 };
/* les racines n'ont pas toutes la même idée */
const SSR = {
  herbe: [
    [2.75, 0.95],
    [2.2, 1.05],
    [1.6, 1.25],
    [1.05, 1.1],
    [0.4, 0.95]
  ],
  mont: [
    [2.95, 1.2],
    [2.6, 0.8],
    [1.5, 0.4],
    [0.5, 0.8],
    [0.2, 1.2]
  ],
  savane: [
    [1.57, 1.9],
    [2.8, 0.9],
    [0.35, 0.9]
  ],
  jungle: [
    [3, 1.1],
    [2.6, 0.8],
    [2, 0.55],
    [1.2, 0.55],
    [0.6, 0.8],
    [0.12, 1.1]
  ]
};
SSR.foret = SSR.herbe;
SSR.rouge = SSR.sable = SSR.savane;
function utPlan(k, p) {
  const r = ssHas(p),
    n = (a, b) => a + (b - a) * r(),
    P = { k, p: p.clone(), N: [], E: [], B: [], pi: [], ra: [], my: [], tv: [], pays: Planete.paysDuSousSol(p) };
  if (!SSF[P.pays]) P.pays = 'herbe';
  if (k === 'plage') P.pays = 'sable';
  r();
  sousLaTerre.ph = n(0, 6);
  sousLaTerre.r = r;
  if (SSX[k]) return ssPlanX(P, n, r);
  const w = ssEau(p);
  sousLaTerre.rv = w && w[0] < 0.075 ? { s: w[1], x0: clamp(w[0] / 0.05, 0.5, 1.45) } : null;
  P.eau = w ? 1 - w[0] / 0.1 : 0;
  P.nap = SSN[P.pays] + P.eau * 0.6;
  if (k === 'geyser') {
    sousLaTerre.rv = null;
    P.eau = 0;
    P.nap = -0.5;
  }
  if (k === 'grotte') P.nap = -0.4;
  P.fo = hauteurDuDessous - 0.46 - Math.max(P.nap, -0.2) - 0.16;
  P.inc = n(-0.1, 0.1);
  P.ge = [n(0.5, 0.95), n(1.15, 1.6)];
  const pose = (k, y0, y1, m) => {
    for (let i = 0; i < 40; i++) {
      const x = n(-0.95, 0.95),
        y = Math.min(P.fo, n(y0, y1));
      if (ssMouille(x) || (y < sousLaTerre.sol(x) * 0.8 + 0.04 && k !== 'bulbe' && k !== 'graine')) continue;
      if (!P.dans(x, y, m) && !P.B.some(b => b.x !== undefined && b.y !== undefined && !b.H && Math.hypot(b.x - x, b.y - y) < m * 2.2))
        return P.B.push({ k, x, y, ph: n(0, 9), s: r() });
    }
  };
  const T = SSG[k === 'racine' ? (P.pays === 'herbe' || P.pays === 'foret' ? 'terre' : '') : k];
  if (T) ssGal(P, T, n);
  const br = (x, y, a, l, w, g) => {
    const Q = [[x, y, w]],
      m = 7;
    for (let i = 0; i < m; i++) {
      a += n(-0.28, 0.28) + (Math.PI / 2 - a) * 0.05;
      x += (Math.cos(a) * l) / m;
      y = Math.max(0.03 + sousLaTerre.sol(x), y + (Math.sin(a) * l) / m);
      Q.push([x, y, w * (1 - (i + 1) / (m + 1))]);
      if (g && i > 1 && r() < 0.55) br(x, y, a + (r() < 0.5 ? 1 : -1) * n(0.45, 0.95), l * n(0.35, 0.6), w * (1 - i / m) * 0.6, g - 1);
    }
    P.ra.push(Q);
  };
  if (k === 'racine') {
    for (const [a, l] of SSR[P.pays]) br((1.57 - a) * 0.06, 0.02, a + n(-0.14, 0.14), l * n(0.75, 1.2), 0.062, 2);
    P.tr = 1;
  }
  /* les arbres voisins : ceux qui sont vraiment là-haut */
  {
    _ssR.crossVectors(nordDeLaVue, p);
    if (_ssR.lengthSq() > 1e-4) {
      _ssR.normalize();
      for (const t of arbres) {
        if (t.dead || t.sap || P.tv.length > 2) continue;
        const a = Sphere.distance(t.p, p);
        if (a > 0.11 || (a < 0.012 && P.tr)) continue;
        const x = t.p.dot(_ssR) / 0.06;
        if (
          Math.abs(x) > 1.65 ||
          Math.abs(x) < (P.tr ? 0.6 : 0.3) ||
          ssMouille(x) ||
          P.tv.some(o => Math.abs(o - x) < 0.45) ||
          P.N.some(o => !o.rx && o.y < 0.12 && Math.abs(o.x - x) < 0.16)
        )
          continue;
        P.tv.push(x);
        for (const [b, l] of SSR[P.pays]) br(x, sousLaTerre.sol(x) + 0.02, b + n(-0.15, 0.15), l * n(0.4, 0.65), 0.036, 1);
      }
    }
  }
  if (P.ra.length > 6 && ['foret', 'herbe', 'jungle'].includes(P.pays))
    for (let i = 0; i < 16; i++) {
      const A = P.ra[Math.floor(r() * P.ra.length)],
        B = P.ra[Math.floor(r() * P.ra.length)],
        u = A[A.length - 1],
        v = B[B.length - 1],
        d = Math.hypot(u[0] - v[0], u[1] - v[1]);
      if (d > 0.1 && d < 0.8)
        P.my.push([u[0], u[1], (u[0] + v[0]) / 2 + n(-0.12, 0.12), (u[1] + v[1]) / 2 + n(-0.12, 0.12), v[0], v[1], r()]);
    }
  const dans = (x, y, m) =>
    P.N.some(o => o.rx && Math.hypot((x - o.x) / (o.rx + m), (y - o.y) / (o.ry + m)) < 1) ||
    P.E.some(e => {
      for (let t = 0; t <= 1; t += 0.1) {
        const [a, b] = utLe(P, e, t);
        if (Math.hypot(a - x, b - y) < m + e.w) return true;
      }
      return false;
    });
  P.dans = dans;
  const gros = P.pays === 'mont' ? 2.1 : P.pays === 'rouge' ? 1.3 : 1;
  for (let i = 0; i < SSP[P.pays] * (P.eau > 0.4 ? 1.4 : 1); i++) {
    const x = n(-largeurDuDessous, largeurDuDessous),
      y = 0.16 + 1.95 * Math.pow(r(), 0.75),
      s = n(0.012, 0.03) * (0.7 + y * 0.9) * gros;
    if (y > sousLaTerre.sol(x) + s && !dans(x, y, s + 0.012) && !P.pi.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + s + 0.015))
      P.pi.push([x, y, s, n(0, 3), r()]);
  }
  const nv = SSV[P.pays] || 0;
  for (let i = 0; i < nv; i++) {
    const b = { k: 'ver', x: n(-1.1, 1.1), y: n(0.2, 0.6), y0: n(0.16, 0.5), a: n(0, 6), ph: n(0, 9), l: n(0.09, 0.15), H: [] };
    for (let j = 0; j < 20 && (dans(b.x, b.y, 0.05) || ssMouille(b.x)); j++) {
      b.x = n(-1.1, 1.1);
      b.y = n(0.2, 0.6);
    }
    P.B.push(b);
  }
  for (const [q, a, b, m, c, ch] of SSF[P.k === 'plage' ? 'plage' : P.pays]) for (let i = 0; i < c; i++) if (r() < ch) pose(q, a, b, m);
  if (P.eau > 0.3) for (let i = 0; i < 6; i++) pose('coquille', 0.3, 1.2, 0.04);
  if (r() < 0.34) {
    pose('fossile', 0.75, 1.6, 0.15);
  }
  const B = P.B,
    ex = {
      fourmi() {
        for (let i = 0; i < 34; i++)
          B.push({
            k: 'fo',
            e: Math.floor(r() * P.E.length),
            t: r(),
            d: r() < 0.5 ? 1 : -1,
            v: n(0.12, 0.22),
            c: Math.floor(r() * 4),
            ph: n(0, 9),
            s: r()
          });
      },
      lapin() {
        B.push(
          { k: 'lap', u: 3, x: -0.03, c: 0 },
          { k: 'lap', u: 4, x: -0.03, c: 1 },
          { k: 'lap', u: 4, x: 0.07, c: 0, f: 1 },
          { k: 'lap', u: 5, x: 0, c: 2 },
          { k: 'lapm', e: 0, t: 0, d: 1, w: 2, c: 1 }
        );
      },
      blaireau() {
        B.push({ k: 'blai', u: 3, x: 0 });
      },
      terre() {
        B.push({ k: 'taupe', e: 0, t: 0.3, d: 1, w: 0, ph: 0 });
      },
      racine() {
        if (T) ex.terre();
      },
      mulot() {
        B.push(
          { k: 'dodo', u: 3, x: -0.03, s: 0.5, q: 'mulot' },
          { k: 'dodo', u: 3, x: 0.045, s: 0.46, q: 'mulot', f: 1 },
          { k: 'court', e: 0, t: 0.4, d: 1, w: 0, v: 0.2, s: 0.55, q: 'mulot' }
        );
      },
      renard() {
        B.push({ k: 'dodo', u: 3, x: -0.06, s: 1.6, q: 'renard' });
        if (r() < 0.7) for (let i = 0; i < 3; i++) B.push({ k: 'dodo', u: 3, x: 0.06 + i * 0.036, s: 0.62, q: 'renardeau', ph: i });
      },
      sable() {
        B.push(
          { k: 'dodo', u: 1, x: -0.04, s: 1.25, q: 'fennec' },
          { k: 'dodo', u: 1, x: 0.1, s: 1.1, q: 'fennec', f: 1 },
          { k: 'dodo', u: 3, x: 0, s: 0.55, q: 'gerboise' }
        );
      },
      termite() {
        for (let i = 0; i < 40; i++) B.push({ k: 'te', e: Math.floor(r() * P.E.length), t: r(), d: 1, v: n(0.08, 0.16), s: r(), q: 0 });
      },
      suri() {
        for (let i = 0; i < 5; i++) B.push({ k: 'dodo', u: 4, x: -0.12 + i * 0.06, s: 0.8, q: 'suricate', f: i & 1, ph: i });
        for (let i = 0; i < 3; i++) B.push({ k: 'dodo', u: 6, x: -0.06 + i * 0.055, s: 0.5, q: 'suricate', ph: i });
        B.push({ k: 'court', e: 0, t: 0.4, d: 1, w: 0, v: 0.2, s: 0.95, q: 'suricate' });
      },
      feuilles() {
        for (let i = 0; i < 44; i++) B.push({ k: 'te', e: Math.floor(r() * P.E.length), t: r(), d: 1, v: n(0.1, 0.18), s: r(), q: 1 });
      },
      wombat() {
        B.push({ k: 'dodo', u: 2, x: 0, s: 2.1, q: 'wombat' }, { k: 'miel', u: 3 });
      },
      marmotte() {
        for (let i = 0; i < 5; i++) B.push({ k: 'dodo', u: 3, x: -0.12 + i * 0.06, s: 1.05, q: 'marmotte', f: i & 1, ph: i, hiv: i > 1 });
        B.push({ k: 'court', e: 0, t: 0.4, d: 1, w: 0, v: 0.16, s: 1.15, q: 'marmotte' }, { k: 'geo', u: 4 });
      },
      rive() {
        B.push(
          { k: 'dodo', u: 2, x: -0.02, s: 0.75, q: 'campagnol' },
          { k: 'court', e: 1, t: 0.4, d: 1, w: 0, v: 0.18, s: 0.8, q: 'campagnol' }
        );
      },
      geyser() {
        B.push({ k: 'xmagma', u: 4 }, { k: 'xgeyser' });
      },
      grotte() {
        B.push({ k: 'xgrotte' }, { k: 'geo', u: 3 });
      },
      plage() {
        B.push({ k: 'xcrabe', u: 1, ph: 0 }, { k: 'xcrabe', u: 3, ph: 3 }, { k: 'xponte', u: 4 });
        for (let i = 0; i < 3; i++) pose('xpalourde', 0.2, 0.45, 0.08);
        pose('xarene', 0.3, 0.4, 0.14);
      }
    };
  if (ex[k]) ex[k]();
  if (sousLaTerre.rv) B.push({ k: 'poisson', ph: n(0, 9) });
  maPlan(P);
  P.B.push({ k: 'ltTrace' });
  return P;
}
/* le bord de l'eau, vu de profil */
const ssRive = x => {
    const w = sousLaTerre.rv;
    if (!w) return 0;
    const u = clamp((x * w.s - w.x0) / 0.42, 0, 1);
    return 0.46 * u * u * (3 - 2 * u);
  },
  ssMouille = x => !!sousLaTerre.rv && x * sousLaTerre.rv.s > sousLaTerre.rv.x0 - 0.02;
/* on arrive devant la plus belle chambre */
const ssCentre = P => {
  if (P.fosse) return [0, ColonneDEau.RACCORD];
  if (P.k === 'rive' && sousLaTerre.rv) return [sousLaTerre.rv.s * (sousLaTerre.rv.x0 - 0.1), 0.42];
  const o = P.N.filter(o => o.rx).sort((a, b) => b.rx * b.ry - a.rx * a.ry)[0];
  return o ? [o.x * 0.75, clamp(o.y * 0.55 + 0.12, 0.4, 0.62)] : [0, 0.5];
};
/* ---------- la roche ---------- */
function ssCouches(P, g, couche, C, n) {
  const [a, b] = P.ge,
    y = P.pays,
    L = (k, c, w, f) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      for (let i = 0; i < k; i++) f();
    };
  if (y === 'sable') {
    for (let i = 0; i < 5; i++) couche(0.3 + i * 0.38 + n(-0.06, 0.06), 0.05, i & 1 ? C[2] : C[3], 1.4 + i * 0.3);
    L(90, '#8a5f2a40', 0.006, () => {
      const x = n(-largeurDuDessous, largeurDuDessous),
        v = n(0.12, 2),
        l = n(0.18, 0.5),
        s = Math.floor(v * 2.6) & 1 ? 1 : -1;
      g.beginPath();
      g.moveTo(x, v);
      g.quadraticCurveTo(x + l * 0.5, v + 0.02, x + l, v + s * l * 0.32);
      g.stroke();
    });
  } else if (y === 'mont') {
    couche(0.2, 0.05, '#7c756c', 3);
    couche(b, 0.06, '#696460', 1.6);
    for (let i = 0; i < 46; i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        v = n(0.34, 2.1),
        s = n(0.1, 0.24);
      g.beginPath();
      for (let j = 0; j < 6; j++) {
        const t = j * 1.047 + n(-0.25, 0.25),
          q = s * n(0.75, 1.1);
        g[j ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q * 1.3, v + Math.sin(t) * q * 0.8);
      }
      g.closePath();
      g.fillStyle = ['#8f887e', '#a39c92', '#7d776f', '#97938f'][i % 4];
      g.fill();
      g.strokeStyle = '#2a2a3588';
      g.lineWidth = 0.008;
      g.stroke();
    }
  } else if (y === 'savane') {
    couche(a * 0.55, 0.04, C[2], 2.1);
    couche(b, 0.05, C[3], 1.5);
    for (let i = 0; i < 190; i++) {
      const v = a * 0.55 + Math.abs(n(-1, 1)) * 0.34;
      g.fillStyle = i % 3 ? '#7a3a1c90' : '#a8501f90';
      g.beginPath();
      g.ellipse(n(-largeurDuDessous, largeurDuDessous), v + 0.03, n(0.008, 0.022), n(0.007, 0.015), n(0, 3), 0, TAU);
      g.fill();
    }
  } else if (y === 'jungle') {
    couche(0.15, 0.03, C[2], 3.1);
    couche(a, 0.07, '#c06a44', 1.8);
    couche(b, 0.05, '#d0906c', 1.5);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = i & 1 ? '#e0a88458' : '#7a301c50';
      g.beginPath();
      g.ellipse(n(-largeurDuDessous, largeurDuDessous), n(0.4, 2), n(0.04, 0.13), n(0.02, 0.05), n(-0.4, 0.4), 0, TAU);
      g.fill();
    }
  } else if (y === 'rouge') {
    couche(a * 0.6, 0.04, C[2], 1.9);
    couche(b, 0.05, C[3], 1.4);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = '#f0d8c0a0';
      g.beginPath();
      g.ellipse(n(-largeurDuDessous, largeurDuDessous), b + n(-0.12, 0.2), n(0.08, 0.24), n(0.014, 0.035), P.inc, 0, TAU);
      g.fill();
    }
  } else if (y === 'foret') {
    couche(0.34, 0.035, C[1], 2.7);
    couche(a, 0.04, C[2], 2.2);
    couche(b, 0.06, C[3], 1.6);
    for (let i = 0; i < 170; i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        v = sousLaTerre.sol(x) + n(0.01, 0.12);
      g.fillStyle = ['#a8602c', '#8a4a24', '#c08a40', '#5a3a20'][i % 4];
      g.beginPath();
      g.ellipse(x, v, 0.02, 0.006, n(-0.4, 0.4), 0, TAU);
      g.fill();
    }
  } else {
    couche(a, 0.035, C[2], 2.3);
    couche(b, 0.05, C[3], 1.7);
  }
  if (P.eau > 0.3)
    for (let i = 0; i < 7; i++) {
      const v = 0.4 + i * 0.15;
      g.strokeStyle = i & 1 ? '#e8d8b070' : '#5a6a7a55';
      g.lineWidth = 0.022;
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous; x += 0.08) g.lineTo(x, v + x * P.inc + 0.02 * Math.sin(x * 3 + i));
      g.stroke();
    }
}
const ssTronc = P => (P.pays === 'rouge' ? '#d8c8b0' : P.pays === 'jungle' ? '#8a7458' : P.pays === 'savane' ? '#8a6a48' : '#94683f');
const SSB = {
  sable: [16, 0.5, ['#c8b060', '#b89a50', '#d8c078']],
  savane: [420, 1.75, null],
  jungle: [260, 1.25, ['#3fa04a', '#2f8a44', '#58b850']],
  rouge: [70, 1.2, ['#b8b070', '#a8a868', '#ccbc7c']],
  mont: [170, 0.55, null],
  foret: [150, 0.8, null],
  herbe: [420, 1, null]
};
/* au loin, derrière la coupe */
function ssLoin(P, g, n) {
  const y = P.pays,
    S = (c, f) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-largeurDuDessous, 0.1);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05) g.lineTo(x, f(x));
      g.lineTo(largeurDuDessous, 0.1);
      g.closePath();
      g.fill();
    },
    a = n(0, 6);
  if (y === 'sable') {
    S('#d8a86070', x => -0.2 - 0.1 * Math.abs(Math.sin(x * 1.1 + a)));
    S('#c8924c80', x => -0.08 - 0.09 * Math.abs(Math.sin(x * 1.7 + a * 2)));
  } else if (y === 'mont') {
    S('#8090a878', x => -0.24 - 0.24 * Math.abs(((x * 0.9 + a) % 1) - 0.5) * 2);
    S('#64708a80', x => -0.08 - 0.2 * Math.abs(((x * 1.4 + a * 2) % 1) - 0.5) * 2);
  } else {
    S('#5f8a7a50', x => -0.1 - 0.05 * Math.sin(x * 1.6 + a) - 0.03 * Math.sin(x * 4 + a));
    g.fillStyle = y === 'rouge' ? '#7a604c70' : '#3f6a5a78';
    const k = { foret: 15, jungle: 12, savane: 3, rouge: 3, herbe: 3 }[y] || 3;
    for (let i = 0; i < k; i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        h = n(0.2, 0.42);
      g.beginPath();
      if (y === 'savane') {
        g.rect(x - 0.01, -h, 0.02, h);
        g.ellipse(x, -h, 0.2, 0.05, 0, 0, TAU);
      } else if (y === 'foret') {
        g.moveTo(x, -h - 0.1);
        g.lineTo(x + 0.1, 0.02);
        g.lineTo(x - 0.1, 0.02);
      } else {
        g.rect(x - 0.012, -h, 0.024, h);
        g.ellipse(x, -h, 0.1, 0.11, 0, 0, TAU);
      }
      g.fill();
    }
  }
}
/* ce qui pousse au bord de la coupe */
function ssDecor(P, g, n, si) {
  const y = P.pays,
    ink = (c, w = 0.006) => {
      g.fillStyle = c;
      g.fill();
      g.lineWidth = w;
      g.strokeStyle = ENCRE;
      g.stroke();
    },
    libre = (x, m = 0.1) =>
      !ssMouille(x) &&
      !P.N.some(o => !o.rx && o.y < 0.12 && Math.abs(o.x - x) < m) &&
      !(P.tr && Math.abs(x) < 0.2) &&
      !P.tv.some(o => Math.abs(o - x) < 0.1) &&
      !((P.k === 'termite' || P.k === 'fourmi') && Math.abs(x) < 0.42),
    L = (k, m, f) => {
      for (let i = 0; i < k; i++) {
        const x = n(-largeurDuDessous + 0.1, largeurDuDessous - 0.1);
        if (libre(x, m)) f(x, sousLaTerre.sol(x), i);
      }
    };
  if (sousLaTerre.rv) {
    const s = sousLaTerre.rv.s,
      x0 = sousLaTerre.rv.x0,
      gel = ecosysteme.si === 3 && ecosysteme.freeze > 0.5;
    g.beginPath();
    g.moveTo(s * largeurDuDessous, 0.07);
    let x = largeurDuDessous;
    for (; x > x0 - 0.3 && sousLaTerre.sol(s * x) > 0.07; x -= 0.015) g.lineTo(s * x, sousLaTerre.sol(s * x) + 0.004);
    g.lineTo(s * x, 0.07);
    g.closePath();
    g.fillStyle = '#4aa8d8';
    g.fill();
    g.strokeStyle = gel ? '#f4fbff' : '#d8f4ff';
    g.lineWidth = gel ? 0.03 : 0.01;
    g.beginPath();
    g.moveTo(s * largeurDuDessous, 0.07);
    g.lineTo(s * x, 0.07);
    g.stroke();
    if (P.k !== 'plage')
      for (let i = 0; i < 13; i++) {
        const X = s * (x0 + n(-0.12, 0.3)),
          b = sousLaTerre.sol(X),
          h = n(0.22, 0.4),
          t = b - h,
          l = n(-0.03, 0.03);
        g.strokeStyle = ENCRE;
        g.lineWidth = 0.013;
        g.beginPath();
        g.moveTo(X, b);
        g.quadraticCurveTo(X, b - h * 0.5, X + l, t);
        g.stroke();
        g.strokeStyle = si > 1 ? '#c8a860' : '#5aa850';
        g.lineWidth = 0.007;
        g.stroke();
        if (i % 3 === 0) {
          g.beginPath();
          g.ellipse(X + l, t, 0.012, 0.036, 0, 0, TAU);
          ink('#7a4a2a', 0.004);
        }
      }
  }
  for (const x of P.tv) {
    const b = sousLaTerre.sol(x);
    g.beginPath();
    g.moveTo(x - 0.085, b + 0.03);
    g.quadraticCurveTo(x - 0.045, b - 0.05, x - 0.042, -echelleDuDessous - 0.1);
    g.lineTo(x + 0.042, -echelleDuDessous - 0.1);
    g.quadraticCurveTo(x + 0.045, b - 0.05, x + 0.085, b + 0.03);
    g.closePath();
    ink(ssTronc(P), 0.011);
  }
  if (P.k === 'plage') {
    L(9, 0.1, (x, b) => {
      const s = n(0.09, 0.16);
      for (let i = 0; i < 9; i++) {
        const a = n(-0.5, 0.5);
        g.strokeStyle = i & 1 ? '#8aa868' : '#b8b878';
        g.lineWidth = 0.006;
        g.beginPath();
        g.moveTo(x, b);
        g.quadraticCurveTo(x + a * s * 0.5, b - s * 0.7, x + a * s * 1.6, b - s);
        g.stroke();
      }
    });
    L(9, 0.06, (x, b, i) => {
      if (i % 3) {
        g.beginPath();
        g.ellipse(x, b - 0.006, 0.016, 0.011, 0, Math.PI, TAU);
        g.closePath();
        ink(i & 1 ? '#fff0e4' : '#f4c8b8', 0.004);
      } else {
        g.beginPath();
        for (let j = 0; j < 10; j++) {
          const a = j * 0.6283,
            q = j & 1 ? 0.011 : 0.027;
          g[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, b - 0.012 + Math.sin(a) * q * 0.5);
        }
        g.closePath();
        ink('#f08a4a', 0.004);
      }
    });
  } else if (y === 'sable')
    L(3, 0.2, (x, b, i) => {
      const h = n(0.16, 0.3);
      for (const [w, c] of [
        [0.085, ENCRE],
        [0.066, '#5aa858']
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, b);
        g.lineTo(x, b - h);
        if (i) {
          g.moveTo(x, b - h * 0.4);
          g.quadraticCurveTo(x + 0.1, b - h * 0.4, x + 0.1, b - h * 0.8);
        }
        g.stroke();
      }
      g.strokeStyle = '#2f7a4a';
      g.lineWidth = 0.004;
      for (const q of [-0.014, 0.014]) {
        g.beginPath();
        g.moveTo(x + q, b);
        g.lineTo(x + q, b - h);
        g.stroke();
      }
    });
  if (y === 'mont')
    L(9, 0.14, (x, b) => {
      const s = n(0.05, 0.12);
      g.beginPath();
      g.moveTo(x - s, b + 0.02);
      g.lineTo(x - s * 0.7, b - s * 0.7);
      g.lineTo(x + s * 0.1, b - s);
      g.lineTo(x + s * 0.8, b - s * 0.5);
      g.lineTo(x + s, b + 0.02);
      g.closePath();
      ink('#a8a298', 0.009);
    });
  if (y === 'foret')
    L(12, 0.12, (x, b) => {
      const s = n(0.08, 0.15);
      g.strokeStyle = si > 1 ? '#a8803c' : '#3f9048';
      for (let i = -2; i < 3; i++) {
        g.lineWidth = 0.009;
        g.beginPath();
        g.moveTo(x, b);
        g.quadraticCurveTo(x + i * s * 0.3, b - s, x + i * s * 0.62, b - s * (0.8 - Math.abs(i) * 0.2));
        g.stroke();
      }
    });
  if (y === 'jungle')
    L(12, 0.12, (x, b, i) => {
      const s = n(0.1, 0.2);
      for (let j = -1; j < 2; j++) {
        g.save();
        g.translate(x, b);
        g.rotate(j * 0.75 + n(-0.15, 0.15));
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-s * 0.42, -s * 0.7, 0, -s * 1.25);
        g.quadraticCurveTo(s * 0.42, -s * 0.7, 0, 0);
        ink(i & 1 ? '#2f8a4a' : '#46a850', 0.006);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -s);
        g.stroke();
        g.restore();
      }
    });
  if (y === 'rouge')
    L(8, 0.14, (x, b) => {
      const s = n(0.07, 0.12);
      g.lineWidth = 0.006;
      for (let i = 0; i < 17; i++) {
        const a = (-Math.PI * (i + 0.5)) / 17;
        g.strokeStyle = i % 2 ? '#c8b870' : '#9aa060';
        g.beginPath();
        g.moveTo(x, b);
        g.lineTo(x + Math.cos(a) * s, b + Math.sin(a) * s);
        g.stroke();
      }
    });
  if (P.k === 'termite') {
    g.beginPath();
    g.moveTo(-0.4, 0.06);
    g.quadraticCurveTo(-0.24, -0.02, -0.2, -0.2);
    g.quadraticCurveTo(-0.17, -0.4, -0.09, -0.38);
    g.quadraticCurveTo(-0.05, -0.56, 0.02, -0.54);
    g.quadraticCurveTo(0.09, -0.5, 0.1, -0.3);
    g.quadraticCurveTo(0.2, -0.3, 0.22, -0.14);
    g.quadraticCurveTo(0.28, 0, 0.4, 0.06);
    g.quadraticCurveTo(0, 0.12, -0.4, 0.06);
    g.closePath();
    ink('#b87848', 0.013);
    for (const [w, c] of [
      [0.058, ENCRE],
      [0.042, '#4c3422']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0.02, -0.47);
      g.quadraticCurveTo(-0.02, -0.2, 0, 0.1);
      g.moveTo(0, -0.12);
      g.quadraticCurveTo(-0.09, -0.16, -0.12, -0.3);
      g.moveTo(0, -0.05);
      g.quadraticCurveTo(0.12, -0.06, 0.14, -0.2);
      g.stroke();
    }
    g.fillStyle = '#7a482860';
    for (let i = 0; i < 40; i++) {
      g.beginPath();
      g.ellipse(n(-0.26, 0.26), n(-0.12, 0.04), 0.009, 0.006, 0, 0, TAU);
      g.fill();
    }
  }
}
/* les chambres particulières */
function ssChambres(P, g, n) {
  for (const o of P.N) {
    if (!o.rx) continue;
    if (o.u === 'champi' || o.u === 'jardin') {
      const c = o.u === 'champi' ? ['#d8b890', '#c8a478', '#e8d0ac'] : ['#dfe4d4', '#c8d0c0', '#eef0e4'];
      for (let i = 0; i < 26; i++) {
        const a = n(0, TAU),
          q = Math.sqrt(n(0, 1)) * 0.72;
        g.beginPath();
        g.ellipse(o.x + Math.cos(a) * o.rx * q, o.y + o.ry * 0.15 + Math.sin(a) * o.ry * q * 0.8, o.rx * 0.2, o.ry * 0.2, 0, 0, TAU);
        g.fillStyle = c[i % 3];
        g.fill();
        g.lineWidth = 0.003;
        g.strokeStyle = '#2a2a3570';
        g.stroke();
      }
      g.fillStyle = '#fff';
      for (let i = 0; i < 16; i++) {
        g.beginPath();
        g.arc(o.x + n(-0.6, 0.6) * o.rx, o.y + n(-0.4, 0.7) * o.ry, 0.005, 0, TAU);
        g.fill();
      }
    }
    if (o.u === 'nidm' || (o.u === 'chambre' && P.k !== 'blaireau' && P.k !== 'renard' && P.k !== 'sable')) {
      const c = P.k === 'rive' ? ['#8aa858', '#b8b068', '#6a8a48'] : ['#d8c890', '#b8a060', '#e8dcb0'];
      for (let i = 0; i < 70; i++) {
        const a = n(0.1, Math.PI - 0.1),
          q = n(0.7, 0.97);
        g.strokeStyle = c[i % 3];
        g.lineWidth = 0.005;
        g.beginPath();
        const x = o.x + Math.cos(a) * o.rx * q,
          y = o.y + Math.sin(a) * o.ry * q;
        g.moveTo(x - 0.02, y + n(-0.01, 0.01));
        g.lineTo(x + 0.02, y + n(-0.01, 0.01));
        g.stroke();
      }
    }
    if (o.u === 'geode') {
      g.save();
      g.beginPath();
      g.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, TAU);
      g.fillStyle = '#4a3a6a';
      g.fill();
      g.clip();
      for (let i = 0; i < 30; i++) {
        const a = (i * TAU) / 30 + n(-0.08, 0.08),
          l = n(0.25, 0.6),
          x = o.x + Math.cos(a) * o.rx,
          y = o.y + Math.sin(a) * o.ry,
          X = o.x + Math.cos(a) * o.rx * (1 - l),
          Y = o.y + Math.sin(a) * o.ry * (1 - l),
          t = 0.13;
        g.beginPath();
        g.moveTo(o.x + Math.cos(a - t) * o.rx, o.y + Math.sin(a - t) * o.ry);
        g.lineTo(X, Y);
        g.lineTo(o.x + Math.cos(a + t) * o.rx, o.y + Math.sin(a + t) * o.ry);
        g.closePath();
        g.fillStyle = ['#c8a8f0', '#a884dc', '#e4d0ff'][i % 3];
        g.fill();
        g.lineWidth = 0.004;
        g.strokeStyle = ENCRE;
        g.stroke();
      }
      g.restore();
    }
  }
}
/* ---------- les habitants ---------- */
const SSQ = {
  renard: ['#e0783a', '#fff6e8', 1, 1],
  renardeau: ['#a87850', '#e8d8c0', 0.8, 0.7],
  fennec: ['#f0d09a', '#fffaf0', 1.75, 0.9],
  suricate: ['#d0b088', '#f0e4cc', 0.5, 0.35],
  marmotte: ['#a8824c', '#e0c890', 0.45, 0.4],
  wombat: ['#8a7660', '#a8947c', 0.6, 0],
  mulot: ['#b8845a', '#fff0e0', 1.1, 0],
  campagnol: ['#7a5a44', '#c8b09c', 0.55, 0],
  gerboise: ['#e0b880', '#fffaf0', 1.5, 0]
};
/* en boule, le nez sous la queue */
function ssBoule(g, x, y, s, q, now, f, ph = 0) {
  const [c, d, or, qu] = SSQ[q],
    b = 1 + 0.03 * Math.sin(now * 1.3 + ph * 2);
  g.save();
  g.translate(x, y);
  g.scale(f ? -s : s, s);
  if (!qu && (q === 'mulot' || q === 'gerboise' || q === 'campagnol')) {
    g.lineCap = 'round';
    for (const [w, k] of [
      [0.011, ENCRE],
      [0.006, '#d8a898']
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-0.045, 0.02);
      g.quadraticCurveTo(-0.02, 0.046, 0.05, 0.036);
      g.stroke();
    }
    if (q === 'gerboise') ovaleALEncre(g, 0.058, 0.035, 0.012, 0.008, 0, d, 0.003);
  }
  ovaleALEncre(g, 0, 0, 0.062, 0.04 * b, 0, c, 0.006);
  ovaleALEncre(g, -0.012, -0.012, 0.034, 0.014, -0.1, '#ffffff28', 0);
  if (qu) {
    for (const [w, k] of [
      [0.032 * qu + 0.011, ENCRE],
      [0.032 * qu, c]
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-0.055, 0.008);
      g.quadraticCurveTo(-0.03, 0.044, 0.03, 0.034);
      g.stroke();
    }
    ovaleALEncre(g, 0.04, 0.032, 0.017 * qu + 0.003, 0.014 * qu + 0.002, 0, q === 'marmotte' || q === 'suricate' ? '#3a2a20' : d, 0.004);
  }
  for (const k of [0, 0.02]) {
    g.save();
    g.translate(0.03 + k, -0.022);
    g.rotate(-0.15 + k * 14);
    g.beginPath();
    if (or > 0.9) {
      g.moveTo(-0.011 * Math.min(1.3, or), 0.004);
      g.quadraticCurveTo(-0.006, -0.03 * or, 0.001, -0.034 * or);
      g.quadraticCurveTo(0.012, -0.016 * or, 0.012, 0.005);
    } else g.ellipse(0, -0.004, 0.009, 0.012 * or + 0.003, 0, 0, TAU);
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 0.0045;
    g.strokeStyle = ENCRE;
    g.stroke();
    g.restore();
  }
  ovaleALEncre(g, 0.042, -0.001, 0.025, 0.0205, 0.25, c, 0.005);
  ovaleALEncre(g, 0.058, 0.009, 0.013, 0.009, 0.35, d, q === 'renard' || q === 'fennec' ? 0 : 0.003);
  ovaleALEncre(g, 0.069, 0.012, 0.0042, 0.0036, 0, ENCRE, 0);
  if (q === 'suricate') ovaleALEncre(g, 0.044, -0.004, 0.009, 0.007, 0, '#4a3828', 0);
  g.lineWidth = 0.004;
  g.strokeStyle = ENCRE;
  g.beginPath();
  g.arc(0.044, -0.005, 0.0055, 0.1, Math.PI - 0.1);
  g.stroke();
  g.restore();
}
/* debout, qui trottine dans la galerie */
function ssTrotte(g, x, y, a, s, q, now, va) {
  const [c, d, or] = SSQ[q],
    m = va ? Math.sin(now * 15) : 0;
  g.save();
  g.translate(x, y);
  if (Math.cos(a) < 0) {
    g.scale(-1, 1);
    a = Math.PI - a;
  }
  g.rotate(clamp(a, -0.9, 0.9));
  g.scale(s, s);
  for (const [w, k] of [
    [0.012, ENCRE],
    [0.007, q === 'marmotte' || q === 'suricate' ? c : '#d8a898']
  ]) {
    g.strokeStyle = k;
    g.lineWidth = q === 'marmotte' ? w * 1.7 : w;
    g.beginPath();
    g.moveTo(-0.05, 0.006);
    g.quadraticCurveTo(-0.085, 0.02 + 0.006 * m, -0.115, 0.004);
    g.stroke();
  }
  for (const [X, e] of [
    [-0.03, m],
    [0.026, -m]
  ])
    ovaleALEncre(g, X + e * 0.008, 0.03, 0.012, 0.0065, 0, d, 0.004);
  ovaleALEncre(g, 0, 0.002, 0.056, 0.029, 0, c);
  ovaleALEncre(g, 0.055, -0.012, 0.024, 0.02, 0.12, c, 0.005);
  ovaleALEncre(g, 0.07, -0.004, 0.011, 0.008, 0.2, d, 0.003);
  ovaleALEncre(g, 0.044, -0.032, 0.009, 0.008 + 0.006 * or, 0, c, 0.004);
  ovaleALEncre(g, 0.061, -0.017, 0.0042, 0.005, 0, ENCRE, 0);
  ovaleALEncre(g, 0.08, -0.007, 0.0035, 0.003, 0, '#d88a8a', 0);
  g.restore();
}
const SSNU = ['renard', 'fennec', 'gerboise', 'wombat', 'mulot'],
  SSH = {
    dodo(b, P, g, dt, now, h) {
      const o = P.N[b.u],
        j = P.p.dot(directionDuSoleil) > 0,
        hv = ecosysteme.si === 3;
      if (b.hiv && !hv) return;
      if (!hv && !b.tj && (SSNU.includes(b.q) ? !j : j && b.s > 0.7 && ((b.x * 100) | 0) % 2)) {
        if (!(b.s < 0.7)) return;
      }
      const X = clamp((b.x * o.rx) / 0.2, -o.rx + 0.07 * b.s, o.rx - 0.07 * b.s),
        y =
          o.y +
          o.ry * Math.sqrt(Math.max(0.3, 1 - Math.pow(X / o.rx, 2) * 0.8)) -
          0.05 * b.s -
          0.012 -
          (b.q === 'suricate' || b.q === 'marmotte' ? 0.012 * ((b.ph || 0) % 2) : 0);
      ssBoule(g, o.x + X, y, b.s, b.q, now, b.f, b.ph);
      h('ss_' + b.q, o.x + X, y, 0.07 * b.s);
    },
    court(b, P, g, dt, now, h, pas) {
      if (ecosysteme.si === 3 && b.q === 'marmotte') return;
      b.w -= dt;
      const va = b.w <= 0;
      if (va && pas(b) >= 0 && Math.random() < 0.55) b.w = rnd(1, 5);
      const e = P.E[b.e],
        [x, y, a] = utLe(P, e, clamp(b.t, 0, 1)),
        k = Math.max(0, e.w - 0.033 * b.s) * 0.8;
      ssTrotte(g, x, y + k, a + (b.d < 0 ? Math.PI : 0), b.s, b.q, now, va);
      h('ss_' + b.q, x, y, 0.07 * b.s);
    },
    te(b, P, g, dt, now, h, pas) {
      if ((b.w = (b.w || 0) - dt) <= 0 && pas(b) >= 0) b.w = b.s < 0.5 ? rnd(0, 1.6) : 0;
      const [x, y, a] = utLe(P, P.E[b.e], clamp(b.t, 0, 1)),
        o = (b.s - 0.5) * 0.016;
      if (b.q) {
        utFourmi(g, x - Math.sin(a) * o, y + Math.cos(a) * o, a + (b.d < 0 ? Math.PI : 0), 1.35, b.w > 0 ? 0 : now, b.s > 0.45 ? 3 : 0, 1);
        h('ss_coupe', x, y, 0.024);
        return;
      }
      g.save();
      g.translate(x - Math.sin(a) * o, y + Math.cos(a) * o);
      g.rotate(a + (b.d < 0 ? Math.PI : 0));
      g.strokeStyle = '#8a6040';
      g.lineWidth = 0.002;
      for (let i = -1; i < 2; i++)
        for (const k of [1, -1]) {
          g.beginPath();
          g.moveTo(i * 0.005, 0);
          g.lineTo(i * 0.009 + 0.003 * Math.sin(now * 14 + i * 2 + k), k * 0.01);
          g.stroke();
        }
      ovaleALEncre(g, -0.01, 0, 0.014, 0.008, 0, '#fff2d8', 0.0025);
      ovaleALEncre(g, 0.009, 0, 0.008, 0.0068, 0, b.s > 0.85 ? '#c06a2c' : '#f0c890', 0.0025);
      g.restore();
      h('ss_termite', x, y, 0.024);
    },
    miel(b, P, g, dt, now, h) {
      const o = P.N[b.u];
      for (let i = 0; i < 9; i++) {
        const x = o.x + (i - 4) * o.rx * 0.19,
          y = o.y - o.ry * Math.sqrt(1 - Math.pow((i - 4) * 0.19, 2)) + 0.02,
          s = 0.7 + 0.3 * Math.sin(i * 2.7) + 0.02 * Math.sin(now * 1.1 + i);
        ovaleALEncre(g, x, y, 0.007, 0.006, 0, '#5a2c1c', 0.003);
        ovaleALEncre(g, x, y + 0.024 * s, 0.019 * s, 0.021 * s, 0, '#f0a830', 0.004);
        ovaleALEncre(g, x - 0.006 * s, y + 0.016 * s, 0.006 * s, 0.005 * s, 0, '#fff4c0', 0);
      }
      h('ss_miel', o.x, o.y, o.rx);
    },
    geo(b, P, g, dt, now, h) {
      const o = P.N[b.u];
      for (let i = 0; i < 5; i++) {
        const k = Math.max(0, Math.sin(now * 0.9 + i * 2.1));
        if (k < 0.5) continue;
        const x = o.x + Math.cos(i * 2.4) * o.rx * 0.6,
          y = o.y + Math.sin(i * 2.4) * o.ry * 0.6,
          s = 0.018 * k;
        g.strokeStyle = '#fff';
        g.lineWidth = 0.003;
        g.beginPath();
        g.moveTo(x - s, y);
        g.lineTo(x + s, y);
        g.moveTo(x, y - s);
        g.lineTo(x, y + s);
        g.stroke();
      }
      h('ss_geode', o.x, o.y, o.rx);
    },
    cristal(b, P, g, dt, now, h) {
      for (let i = 0; i < 4; i++) {
        const a = -1.57 + (i - 1.5) * 0.42,
          l = 0.05 + 0.03 * Math.sin(b.ph + i * 2);
        g.save();
        g.translate(b.x, b.y);
        g.rotate(a);
        g.beginPath();
        g.moveTo(0, -0.011);
        g.lineTo(l, -0.011);
        g.lineTo(l + 0.014, 0);
        g.lineTo(l, 0.011);
        g.lineTo(0, 0.011);
        g.closePath();
        g.fillStyle = b.s < 0.5 ? '#d8ecf8' : '#e8c0d8';
        g.fill();
        g.lineWidth = 0.0045;
        g.strokeStyle = ENCRE;
        g.stroke();
        g.restore();
      }
      h('ss_cristal', b.x, b.y - 0.02, 0.06);
    },
    coquille(b, P, g, dt, now, h) {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.ph);
      g.beginPath();
      g.moveTo(0, 0.016);
      g.quadraticCurveTo(-0.034, -0.004, -0.016, -0.022);
      g.quadraticCurveTo(0, -0.032, 0.016, -0.022);
      g.quadraticCurveTo(0.034, -0.004, 0, 0.016);
      g.fillStyle = b.s < 0.5 ? '#fff0e4' : '#f4d0c0';
      g.fill();
      g.lineWidth = 0.0045;
      g.strokeStyle = ENCRE;
      g.stroke();
      g.lineWidth = 0.0025;
      for (const k of [-0.5, 0, 0.5]) {
        g.beginPath();
        g.moveTo(0, 0.012);
        g.lineTo(k * 0.026, -0.022);
        g.stroke();
      }
      g.restore();
      h('ss_coquille', b.x, b.y, 0.04);
    },
    fossile(b, P, g, dt, now, h) {
      g.save();
      g.translate(b.x, b.y);
      g.rotate((b.ph - 4.5) * 0.12);
      g.lineJoin = 'round';
      if (b.s < 0.55) {
        ovaleALEncre(g, 0, 0, 0.085, 0.078, 0, '#d8c8a8', 0.009);
        g.strokeStyle = ENCRE;
        g.lineWidth = 0.006;
        g.beginPath();
        for (let i = 0; i < 60; i++) {
          const a = i * 0.24,
            q = 0.078 * (1 - i / 66);
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 0.92);
        }
        g.stroke();
        g.lineWidth = 0.003;
        for (let i = 0; i < 22; i++) {
          const a = i * 0.286;
          g.beginPath();
          g.moveTo(Math.cos(a) * 0.056, Math.sin(a) * 0.051);
          g.lineTo(Math.cos(a) * 0.08, Math.sin(a) * 0.073);
          g.stroke();
        }
      } else {
        for (const [w, c] of [
          [0.012, ENCRE],
          [0, '#f0e6cc']
        ]) {
          g.strokeStyle = g.fillStyle = c;
          g.lineWidth = 0.017 + w;
          g.beginPath();
          g.moveTo(-0.13, 0.01);
          g.quadraticCurveTo(0, -0.03, 0.13, 0.012);
          g.stroke();
          g.lineWidth = 0.009 + w;
          for (let i = -4; i < 5; i++) {
            const x = i * 0.024,
              l = 0.055 - Math.abs(i) * 0.005;
            g.beginPath();
            g.moveTo(x, -0.01);
            g.lineTo(x - 0.012, -0.01 - l);
            g.moveTo(x, -0.01);
            g.lineTo(x - 0.012, -0.01 + l);
            g.stroke();
          }
          g.beginPath();
          g.moveTo(0.125, -0.024 - w / 2);
          g.lineTo(0.2 + w / 2, 0.01);
          g.lineTo(0.125, 0.044 + w / 2);
          g.closePath();
          g.fill();
        }
        ovaleALEncre(g, 0.147, 0.004, 0.006, 0.006, 0, ENCRE, 0);
      }
      g.restore();
      h('ss_fossile', b.x, b.y, 0.1);
    },
    scorpion(b, P, g, dt, now, h) {
      ovaleALEncre(g, b.x, b.y, 0.085, 0.05, 0, '#7a5428', 0.009);
      const nuit = P.p.dot(directionDuSoleil) < 0,
        m = nuit ? Math.sin(now * 3) : 0;
      g.save();
      g.translate(b.x - 0.01, b.y + 0.018);
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.004;
      for (let i = -1; i < 3; i++) {
        g.beginPath();
        g.moveTo(i * 0.009, 0);
        g.lineTo(i * 0.012 + 0.002 * m, 0.017);
        g.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const a = 3.3 + i * 0.42 + 0.06 * m;
        ovaleALEncre(
          g,
          -0.036 + 0.026 * Math.cos(a) + 0.008,
          -0.018 + 0.026 * Math.sin(a) * -1 - 0.004,
          0.0075 - i * 0.0005,
          0.0065,
          a,
          '#c88a3a',
          0.003
        );
      }
      ovaleALEncre(g, 0, 0, 0.028, 0.0115, 0, '#d89a48', 0.004);
      g.lineWidth = 0.006;
      g.strokeStyle = ENCRE;
      g.beginPath();
      g.moveTo(0.024, 0);
      g.lineTo(0.04, -0.012);
      g.stroke();
      ovaleALEncre(g, 0.046, -0.015 + 0.002 * m, 0.011, 0.007, -0.4, '#d89a48', 0.0035);
      g.restore();
      h('ss_scorpion', b.x, b.y, 0.08);
    },
    scinque(b, P, g, dt, now, h) {
      b.x0 = b.x0 ?? b.x;
      const t = now * 0.22 + b.ph,
        x = b.x0 + 0.4 * Math.sin(t),
        v = Math.cos(t),
        s = v < 0 ? -1 : 1,
        y = b.y + sousLaTerre.sol(x) * 0.5 + 0.02;
      if (ssMouille(x)) return;
      for (const [w, c] of [
        [0.031, ENCRE],
        [0.021, '#f0c070']
      ])
        for (let i = 0; i < 16; i++) {
          const X = x - s * i * 0.0085,
            q = Math.sin(i * 0.55 - now * 7 * Math.abs(v)) * 0.011 * (i / 16 + 0.2);
          ovaleALEncre(g, X, y + q, w * 0.5 * (1 - i / 19), w * 0.5 * (1 - i / 19), 0, c, 0);
        }
      ovaleALEncre(g, x + s * 0.003, y - 0.003, 0.0025, 0.0025, 0, ENCRE, 0);
      g.strokeStyle = '#a8783080';
      g.lineWidth = 0.004;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.arc(x - s * (0.12 + i * 0.03), y, 0.012 + i * 0.005, -1, 1);
        g.stroke();
      }
      h('ss_scinque', x, y, 0.06);
    },
    bousier(b, P, g, dt, now, h) {
      ovaleALEncre(g, b.x, b.y, 0.06, 0.05, 0, '#4c3422', 0.008);
      ovaleALEncre(g, b.x, b.y + 0.006, 0.038, 0.036, 0, '#7a5830', 0.006);
      if (ecosysteme.si === 1 || ecosysteme.si === 2) {
        g.strokeStyle = ENCRE;
        g.lineWidth = 0.02;
        g.beginPath();
        g.arc(b.x, b.y + 0.006, 0.013, 0.5 + 0.2 * Math.sin(now + b.ph), 4.4);
        g.stroke();
        g.strokeStyle = '#fff0d0';
        g.lineWidth = 0.013;
        g.stroke();
      }
      h('ss_bousier', b.x, b.y, 0.06);
    },
    mygale(b, P, g, dt, now, h) {
      const s = sousLaTerre.sol(b.x);
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.056;
      g.beginPath();
      g.moveTo(b.x, s + 0.01);
      g.lineTo(b.x, b.y);
      g.stroke();
      g.strokeStyle = '#4c3422';
      g.lineWidth = 0.042;
      g.stroke();
      ovaleALEncre(g, b.x, b.y, 0.07, 0.046, 0, '#4c3422', 0.008);
      g.strokeStyle = '#ffffff50';
      g.lineWidth = 0.002;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(b.x - 0.018 + i * 0.007, s + 0.02);
        g.lineTo(b.x - 0.05 + i * 0.02, b.y);
        g.stroke();
      }
      const m = 0.003 * Math.sin(now * 1.4);
      g.strokeStyle = '#3a2420';
      g.lineWidth = 0.0075;
      for (const k of [-1, 1])
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.moveTo(b.x, b.y + 0.01);
          g.quadraticCurveTo(b.x + k * (0.018 + i * 0.006), b.y - 0.022 + i * 0.006 + m, b.x + k * (0.026 + i * 0.009), b.y + 0.032);
          g.stroke();
        }
      ovaleALEncre(g, b.x - 0.012, b.y + 0.008, 0.021, 0.017, 0, '#7a4a38', 0.005);
      ovaleALEncre(g, b.x + 0.014, b.y + 0.012, 0.012, 0.01, 0, '#5a3428', 0.004);
      h('ss_mygale', b.x, b.y, 0.07);
    },
    grenouille(b, P, g, dt, now, h) {
      if (sousLaTerre.pluie) {
        ovaleALEncre(g, b.x, b.y, 0.075, 0.055, 0, '#5a2a18', 0.008);
        h('ss_grenvide', b.x, b.y, 0.07);
        return;
      }
      ovaleALEncre(g, b.x, b.y, 0.075, 0.055, 0, '#5a2a18', 0.008);
      const s = 1 + 0.03 * Math.sin(now * 0.7);
      ovaleALEncre(g, b.x, b.y + 0.007, 0.056 * s, 0.038 * s, 0, '#9ab85a', 0.006);
      ovaleALEncre(g, b.x, b.y + 0.02, 0.04, 0.02, 0, '#e8ecc0', 0);
      for (const k of [-1, 1]) {
        ovaleALEncre(g, b.x + k * 0.024, b.y - 0.024, 0.012, 0.01, 0, '#9ab85a', 0.0045);
        g.lineWidth = 0.004;
        g.beginPath();
        g.moveTo(b.x + k * 0.024 - 0.007, b.y - 0.023);
        g.lineTo(b.x + k * 0.024 + 0.007, b.y - 0.023);
        g.stroke();
      }
      g.strokeStyle = '#ffffff70';
      g.lineWidth = 0.004;
      g.beginPath();
      g.ellipse(b.x, b.y, 0.068, 0.049, 0, 0, TAU);
      g.stroke();
      h('ss_grenouille', b.x, b.y, 0.08);
    },
    poisson(b, P, g, dt, now, h) {
      const w = sousLaTerre.rv;
      if (!w) return;
      const x = w.s * (w.x0 + 0.62 + 0.22 * Math.sin(now * 0.3 + b.ph)),
        d = Math.cos(now * 0.3 + b.ph) * w.s > 0 ? 1 : -1,
        y = 0.25 + 0.02 * Math.sin(now * 0.8);
      if (Math.abs(x) > largeurDuDessous + 0.1) return;
      g.save();
      g.translate(x, y);
      g.scale(d, 1);
      const q = 0.012 * Math.sin(now * 5);
      g.beginPath();
      g.moveTo(-0.03, 0);
      g.lineTo(-0.062, -0.02 + q);
      g.lineTo(-0.056, 0.02 + q);
      g.closePath();
      g.fillStyle = '#e8a05a';
      g.fill();
      g.lineWidth = 0.005;
      g.strokeStyle = ENCRE;
      g.stroke();
      ovaleALEncre(g, 0, 0, 0.038, 0.02, 0, '#f0b068', 0.006);
      ovaleALEncre(g, 0.022, -0.004, 0.004, 0.004, 0, ENCRE, 0);
      g.restore();
      h('ss_poisson', x, y, 0.06);
    }
  };
Object.assign(UTTX, {
  ss_renard: 'Une renarde, en boule. Le nez reste au chaud sous la queue',
  ss_renardeau: 'Des renardeaux. Le roux viendra plus tard',
  ss_fennec: 'Les fennecs attendent la nuit. Ici, le sable est resté frais',
  ss_gerboise: 'Une gerboise. Elle a bouché sa porte pour garder la fraîcheur',
  ss_suricate: 'Des suricates en tas. Le tas change de place, le sommeil non',
  ss_marmotte: 'Les marmottes. L’hiver, toute la famille respire au même rythme',
  ss_wombat: 'Un wombat, dans une galerie longue comme une rue',
  ss_mulot: 'Un mulot, et ses provisions',
  ss_campagnol: 'Un campagnol d’eau. Une porte sur le pré, une porte sous l’eau',
  ss_termite: 'Des termites. L’air monte par la cheminée et la maison respire',
  ss_coupe: 'Des fourmis champignonnistes. Elles ne mangent pas les feuilles : elles les cultivent',
  ss_miel: 'Des fourmis pots-de-miel. Elles gardent le nectar pour les jours secs',
  ss_geode: 'Une géode. Elle a poussé dans le noir, goutte après goutte',
  ss_cristal: 'Un quartz. Il a l’âge de la montagne',
  ss_coquille: 'Une coquille. L’eau est venue jusqu’ici, il y a longtemps',
  ss_fossile: 'Quelqu’un a vécu là, bien avant les moutons',
  ss_scorpion: 'Un scorpion attend le soir',
  ss_scinque: 'Un scinque. Il nage dans le sable',
  ss_bousier: 'Une boule de bouse, et quelqu’un qui grandit dedans',
  ss_mygale: 'Une mygale, au bout de son puits de soie',
  ss_grenouille: 'Une grenouille, dans un cocon plein d’eau. Elle attend la pluie',
  ss_grenvide: 'Il pleut : la grenouille est montée',
  ss_poisson: 'De l’autre côté de la berge'
});
const SSE = {
  sable: 'utsable',
  termite: 'utsavane',
  suri: 'utsavane',
  feuilles: 'utjungle',
  wombat: 'utrouge',
  marmotte: 'utmont',
  rive: 'utrive',
  renard: 'utrenard',
  mulot: 'utterre'
};
