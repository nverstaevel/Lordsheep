/* ================= v190 : le dessous de tout =================
   Sous la mer, sous la glace, sous le volcan, sous la montagne : partout où l'on peut se pencher, il y a quelque chose dessous.
   Le fond de la mer s'ouvre en plongée, comme l'herbe s'ouvre dans un pré : on insiste. */
const ssAuBord = p => {
  for (let i = 0; i < 12; i++) if (Planete.pays(Sphere.decaler(p, 0.045, (i * TAU) / 12, _ssQ)) === 'mer') return true;
  return false;
};
/* les endroits qui ont leur propre dessous, avant les bêtes et les arbres */
function ssLieu(p) {
  if (tourbiere.entrer(p, 0.98) && Planete.altitude(p) > NIVEAU_DES_TERRES) return 'tourbe';
  const y = Planete.pays(p),
    h = Planete.altitude(p);
  if (y === 'mer' && plongee.on && grandsFonds.on && h < -0.045 && Sphere.distance(p, grandsFonds.c) < 0.2) return 'fosse';
  if (Planete.estPolaire(p)) return h < 0 ? 'banquise' : 'glacier';
  if (ileVolcan.on && ileVolcan.c && Sphere.distance(p, ileVolcan.c) < 0.14 * ileVolcan.largeur()) return 'volcan';
  if (y === 'mer') {
    const W = smPoids(p.x, p.y, p.z, h);
    if (ocean.sm.some(o => Sphere.distance(o.p, p) < 0.05)) return 'fabysse';
    let b = 0;
    for (let i = 1; i < 7; i++) if (W[i] > W[b]) b = i;
    return ['fsable', 'fsable', 'froche', 'froche', 'fcorail', 'froche', 'fabysse'][b];
  }
  if (y === 'eau') return 'lacgel';
  if (natureDesPays.S && natureDesPays.S.g && Sphere.distance(p, natureDesPays.S.g) < 0.05) return 'geyser';
  return null;
}
const ssOuvre = p => {
  if (!p) return false;
  if (Planete.estPolaire(p)) return true;
  const y = Planete.pays(p);
  return y === 'mer'
    ? plongee.on || (ileVolcan.on && Sphere.distance(p, ileVolcan.c) < 0.1 && Planete.altitude(p) > NIVEAU_DES_TERRES)
    : Planete.altitude(p) > NIVEAU_DES_TERRES;
};
Object.assign(SSG, {
  fcorail: {
    N: [[], ['murene', 0.4, 0.6, 0.19, 0.1], [], ['poulpe', 0.45, 0.8, 0.16, 0.11], [], ['gobie', 0.28, 0.42, 0.13, 0.06]],
    E: [
      [0, 1, 0.05],
      [2, 3, 0.06],
      [4, 5, 0.03]
    ]
  },
  froche: {
    N: [[], ['langouste', 0.35, 0.55, 0.19, 0.1], [], ['murene', 0.5, 0.85, 0.19, 0.1], ['poulpe', 0.85, 1.2, 0.16, 0.11]],
    E: [
      [0, 1, 0.07],
      [2, 3, 0.05],
      [3, 4, 0.04]
    ]
  },
  fabysse: {
    N: [
      ['', 0, 0, 0, 0, -0.28],
      ['', 0, 0, 0, 0, 0.5],
      ['melange', 0.95, 1.1, 0.16, 0.08, 0],
      ['magma', 1.72, 1.8, 0.62, 0.16, 0]
    ],
    E: [
      [0, 2, 0.022],
      [1, 2, 0.018]
    ]
  },
  volcan: {
    N: [
      ['', 0, 0, 0, 0, 0],
      ['magma', 1.45, 1.55, 0.5, 0.2, 0],
      ['magma', 0.72, 0.85, 0.15, 0.09, 0],
      ['tunnel', 0.4, 0.6, 0.2, 0.09, 0.62],
      ['', 0, 0, 0, 0, 0.95],
      ['ponte', 0.24, 0.3, 0.09, 0.05, -0.8]
    ],
    E: [
      [0, 2, 0.045],
      [2, 1, 0.05],
      [4, 3, 0.06]
    ]
  },
  geyser: {
    N: [
      ['', 0, 0, 0, 0, 0],
      ['cuve', 0.42, 0.52, 0.11, 0.08, 0.05],
      ['cuve', 0.85, 0.98, 0.24, 0.12, -0.1],
      ['cuve', 0.7, 0.85, 0.13, 0.08, 0.6],
      ['magma', 1.75, 1.8, 0.7, 0.14, 0]
    ],
    E: [
      [0, 1, 0.022],
      [1, 2, 0.025],
      [3, 2, 0.016]
    ]
  },
  grotte: {
    N: [[], ['grotte', 0.62, 0.85, 0.5, 0.26], ['grotte', 1.2, 1.4, 0.3, 0.15], ['geode', 0.4, 1.2, 0.12, 0.1]],
    E: [
      [0, 1, 0.06],
      [1, 2, 0.06]
    ]
  },
  plage: {
    N: [[], ['crabe', 0.28, 0.42, 0.1, 0.065], [], ['crabe', 0.34, 0.5, 0.1, 0.065], ['ponte', 0.3, 0.4, 0.11, 0.075]],
    E: [
      [0, 1, 0.034],
      [2, 3, 0.034]
    ]
  },
  glacier: {
    N: [
      [],
      ['ours', 0.35, 0.5, 0.29, 0.16],
      ['', 1.72, 1.74, 0, 0, -1.3],
      ['', 1.68, 1.76, 0, 0, 1.3],
      ['', 0.02, 0.02, 0, 0, -0.85],
      ['', 0.9, 1.2, 0, 0, -0.75]
    ],
    E: [
      [0, 1, 0.075],
      [2, 3, 0.07],
      [4, 5, 0.035]
    ]
  }
});
const SSX = {
  fsable: { mer: 1, c: ['#e8d4a0', '#d8bc84', '#b8a078', '#8a8078'], y: [0.42, 0.95, 1.55], tr: ['#7a6444', '#927a56'] },
  fcorail: { mer: 1, c: ['#f0dcc4', '#e0c4ac', '#c8a894', '#a88c80'], y: [0.5, 1.05, 1.6], tr: ['#4a3848', '#5c4858'] },
  froche: { mer: 1, c: ['#8a8c90', '#76787e', '#62646c', '#50525c'], y: [0.5, 1, 1.6], tr: ['#262a38', '#343a4a'] },
  fabysse: { mer: 2, c: ['#6a6478', '#4c4658', '#3a3444', '#302834'], y: [0.14, 0.7, 1.3], tr: ['#2a2430', '#3a3040'] },
  volcan: { c: ['#4a4444', '#5c5250', '#6c4a42', '#7a3a2c'], y: [0.3, 0.8, 1.35], tr: ['#221c1e', '#342a2a'] },
  glacier: { c: ['#f0f8fe', '#cfe8f8', '#a4d0ee', '#7cb4de'], y: [0.28, 0.8, 1.3], tr: ['#4a7ea8', '#6a9ec4'] },
  banquise: { c: ['#eaf6fe'], y: [], tr: ['#2a6a94', '#3478a4'], ep: 0.34 },
  lacgel: { c: ['#dff2fc'], y: [], tr: ['#2a6a94', '#3478a4'], ep: 0.13, vase: 1.35 }
};
function ssPlanX(P, n, r) {
  if (P.k === 'fosse') return merProfonde.plan(P, n, r);
  const k = P.k,
    K = SSX[k],
    T = SSG[k],
    B = P.B;
  sousLaTerre.rv = null;
  P.eau = 0;
  P.nap = 0;
  P.fo = hauteurDuDessous - 0.3;
  P.inc = n(-0.06, 0.06);
  if (T) ssGal(P, T, n);
  if (k === 'volcan') sousLaTerre.ph = 0;
  P.dans = (x, y, m) =>
    P.N.some(o => o.rx && Math.hypot((x - o.x) / (o.rx + m), (y - o.y) / (o.ry + m)) < 1) ||
    P.E.some(e => {
      for (let t = 0; t <= 1; t += 0.1) {
        const [a, b] = utLe(P, e, t);
        if (Math.hypot(a - x, b - y) < m + e.w) return true;
      }
      return false;
    });
  const mets = (q, c, y0, y1, m, o = {}) => {
      for (let i = 0; i < c; i++)
        for (let j = 0; j < 40; j++) {
          const x = n(-1.1, 1.1),
            y = n(y0, y1);
          if (P.dans(x, y, m) || B.some(b => b.x !== undefined && Math.hypot(b.x - x, (b.y || 0) - y) < m * 1.9)) continue;
          B.push({ k: q, x, y, ph: n(0, 9), s: r(), ...o });
          break;
        }
    },
    ch = u => P.N.map((o, i) => (o.u === u ? i : -1)).filter(i => i >= 0);
  if (!K.ep)
    for (let i = 0; i < (K.mer ? 46 : k === 'glacier' ? 0 : 50); i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        y = 0.16 + 1.95 * Math.pow(r(), 0.75),
        s = n(0.012, 0.03) * (0.7 + y * 0.9);
      if (y > sousLaTerre.sol(x) + s && !P.dans(x, y, s + 0.012)) P.pi.push([x, y, s, n(0, 3), r()]);
    }
  for (const u of ['murene', 'poulpe', 'gobie', 'langouste', 'crabe', 'magma'])
    for (const i of ch(u)) B.push({ k: 'x' + u, u: i, ph: n(0, 9), s: r() });
  if (k === 'fsable') {
    mets('xjardin', 7, 0.2, 0.24, 0.09);
    mets('xarene', 3, 0.3, 0.4, 0.14);
    mets('xpalourde', 4, 0.2, 0.42, 0.08);
    mets('xcouteau', 3, 0.16, 0.3, 0.07);
    mets('coquille', 7, 0.5, 1.6, 0.04);
    B.push({ k: 'xraie', x: n(-0.4, 0.4), y: 0, ph: 0 });
  }
  if (k === 'fcorail') {
    mets('xbanc', 1, -0.4, -0.3, 0.1);
    mets('coquille', 5, 0.6, 1.6, 0.04);
  }
  if (k === 'froche') {
    mets('xbanc', 1, -0.4, -0.3, 0.1);
    mets('cristal', 1, 1, 1.6, 0.08);
  }
  if (k === 'tourbe') tbPlan(P, B, n, mets);
  if (k === 'fabysse') B.push({ k: 'xfumee', ph: 0 });
  if (K.mer && r() < 0.5) mets('fossile', 1, 0.8, 1.5, 0.15);
  if (k === 'volcan') {
    mets('cristal', 2, 0.5, 1.3, 0.08);
    B.push({ k: 'xponte', u: 5, q: 'ig' });
  }
  if (k === 'glacier') {
    for (let i = 0; i < 3; i++)
      B.push({ k: 'dodo', u: 1, x: [-0.05, 0.07, 0.11][i], s: i ? 0.8 : 2, q: i ? 'ourson' : 'ours', ph: i, f: 0, tj: 1 });
    mets('xmammouth', 1, 0.95, 1.3, 0.24);
    B.push({ k: 'xtorrent', e: 1, ph: 0 });
  }
  if (k === 'banquise') {
    B.push({ k: 'xphoque', ph: n(0, 9) }, { k: 'xkrill', ph: n(0, 9), x: n(-0.4, 0.4), y: n(1, 1.4) }, { k: 'xbeluga', ph: n(0, 9) });
    for (let i = 0; i < 6; i++)
      B.push({ k: 'xpoisson', x: n(-0.8, 0.8), y: n(0.6, 1.7), ph: n(0, 9), s: n(0.8, 1.3), q: i % 2 ? '#a8b0a0' : '#c8c0a4' });
    for (let i = 0; i < 3; i++) B.push({ k: 'xmeduse', x: n(-0.9, 0.9), y: n(0.7, 1.6), ph: n(0, 9), s: n(0.7, 1.2) });
  }
  if (k === 'lacgel') {
    for (let i = 0; i < 5; i++)
      B.push({ k: 'xpoisson', x: n(-0.8, 0.8), y: n(0.75, 1.2), ph: n(0, 9), s: n(1, 1.7), q: i % 2 ? '#c89a4c' : '#8a9a6a', l: 0.3 });
    B.push(
      { k: 'xtortue', x: n(-0.4, 0.4), y: 1.45, ph: 0 },
      { k: 'xgrenv', x: n(-0.8, 0.8), y: 1.42, ph: 1 },
      { k: 'xgrenv', x: n(-0.8, 0.8), y: 1.46, ph: 3 }
    );
  }
  if (P.N.length === 0) P.N.push({ x: 0, y: 0.5, rx: 0, ry: 0, u: '' });
  return P;
}
const ssTrous = (P, g, C, F = () => 1) => {
  for (const [w, c] of [
    [0.03, ENCRE],
    [0, C[0]],
    [-0.022, C[1]]
  ]) {
    g.strokeStyle = g.fillStyle = c;
    for (const e of P.E)
      if (F(e)) {
        const a = P.N[e.a];
        g.lineWidth = Math.max(0.004, e.w * 2 + w);
        g.beginPath();
        g.moveTo(a.x, a.y);
        for (let t = 0.08; t < 1.01; t += 0.08) {
          const [x, y] = utLe(P, e, Math.min(1, t));
          g.lineTo(x, y);
        }
        g.stroke();
      }
    for (const o of P.N)
      if (o.rx) {
        g.beginPath();
        g.ellipse(o.x, o.y, o.rx + w / 2, o.ry + w / 2, 0, 0, TAU);
        g.fill();
      }
  }
};
const remplirALEncre = (g, c, w = 0.006) => {
  g.fillStyle = c;
  g.fill();
  if (w) {
    g.lineWidth = w;
    g.strokeStyle = ENCRE;
    g.stroke();
  }
};
/* un corail, une algue : ce qui pousse sur le fond */
function ssCorail(g, x, b, s, t, c, n) {
  if (t === 0) {
    const br = (x, y, a, l, w) => {
      const X = x + Math.cos(a) * l,
        Y = y + Math.sin(a) * l;
      for (const [q, k] of [
        [w + 0.012, ENCRE],
        [w, c]
      ]) {
        g.strokeStyle = k;
        g.lineWidth = q;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
      }
      if (l > 0.035 * s) {
        br(X, Y, a - n(0.25, 0.6), l * 0.72, w * 0.78);
        br(X, Y, a + n(0.25, 0.6), l * 0.72, w * 0.78);
      }
    };
    br(x, b + 0.01, -1.57, 0.085 * s, 0.026 * s);
  } else if (t === 1) {
    g.beginPath();
    g.ellipse(x, b + 0.01, 0.1 * s, 0.085 * s, 0, Math.PI, TAU);
    g.closePath();
    remplirALEncre(g, c, 0.009);
    g.lineWidth = 0.004;
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.ellipse(x, b, (0.1 * s * i) / 5, (0.08 * s * i) / 5, 0, Math.PI, TAU);
      g.stroke();
    }
  } else if (t === 2) {
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(x + n(-0.02, 0.02), b - 0.035 * s - i * 0.04 * s, (0.13 - i * 0.03) * s, 0.014 * s, n(-0.08, 0.08), 0, TAU);
      remplirALEncre(g, c, 0.006);
    }
  } else {
    for (let i = -2; i < 3; i++) {
      g.beginPath();
      g.moveTo(x + i * 0.012, b + 0.01);
      g.quadraticCurveTo(x + i * 0.03 * s, b - 0.09 * s, x + i * 0.035 * s + 0.012, b - n(0.12, 0.19) * s);
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.026 * s;
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = 0.015 * s;
      g.stroke();
    }
  }
}
function ssPeint(P, g, n, si) {
  const k = P.k,
    K = SSX[k],
    gele = k !== 'lacgel' || ruisseaux.ice > 0.4,
    C = gele ? K.c : ['#8ad4dc'],
    L = (c, f) => {
      for (let i = 0; i < c; i++) f(n(-largeurDuDessous, largeurDuDessous), i);
    },
    porte = x => P.N.some(o => !o.rx && o.y < 0.12 && Math.abs(o.x - x) < 0.1),
    cou = (y0, c, f) => {
      g.beginPath();
      g.moveTo(-largeurDuDessous, hauteurDuDessous + 0.1);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.07)
        g.lineTo(x, y0 + x * P.inc + 0.04 * Math.sin(x * f + y0 * 9) + 0.02 * Math.sin(x * f * 2.6 + y0 * 4));
      g.lineTo(largeurDuDessous, hauteurDuDessous + 0.1);
      g.closePath();
      g.fillStyle = c;
      g.fill();
    },
    blocs = (c, y0, y1, a, b, t) => {
      for (let i = 0; i < c; i++) {
        const x = n(-largeurDuDessous, largeurDuDessous),
          v = n(y0, y1),
          s = n(a, b);
        g.beginPath();
        for (let j = 0; j < 7; j++) {
          const w = (j * TAU) / 7 + n(-0.2, 0.2),
            q = s * n(0.75, 1.1);
          g[j ? 'lineTo' : 'moveTo'](x + Math.cos(w) * q * 1.3, v + Math.sin(w) * q * 0.8);
        }
        g.closePath();
        remplirALEncre(g, t[i % t.length], 0.009);
      }
    };
  sousLaTerre.nape = hauteurDuDessous;
  if (k === 'volcan') {
    g.beginPath();
    g.moveTo(-largeurDuDessous, 0.1);
    g.lineTo(-0.75, 0.03);
    g.quadraticCurveTo(-0.3, -0.1, -0.17, -0.44);
    g.quadraticCurveTo(0, -0.36, 0.17, -0.44);
    g.quadraticCurveTo(0.3, -0.1, 0.75, 0.03);
    g.lineTo(largeurDuDessous, 0.1);
    g.closePath();
    remplirALEncre(g, '#544a4a', 0.012);
    g.strokeStyle = '#3a323288';
    g.lineWidth = 0.009;
    for (let i = 0; i < 16; i++) {
      const s = i & 1 ? 1 : -1,
        t = n(0.18, 0.6);
      g.beginPath();
      g.moveTo(s * t, 0.02);
      g.quadraticCurveTo(s * t * 0.6, -0.1, s * (0.1 + t * 0.16), -0.32 + t * 0.3);
      g.stroke();
    }
    for (const [w, c] of [
      [0.115, ENCRE],
      [0.09, '#2a2022']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, -0.38);
      g.lineTo(0, 0.1);
      g.stroke();
    }
  }
  if (k === 'glacier' || k === 'banquise') {
    const a = n(0, 6);
    for (const [c, y, m] of [
      ['#b8d4ea90', -0.1, 0.2],
      ['#d4e6f4b0', -0.03, 0.12]
    ]) {
      g.beginPath();
      g.moveTo(-largeurDuDessous, 0.1);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05)
        g.lineTo(x, y - m * Math.abs(((x * (k === 'banquise' ? 0.5 : 1.1) + a) % 1) - 0.5) * (k === 'banquise' ? 0.7 : 2));
      g.lineTo(largeurDuDessous, 0.1);
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
  }
  g.save();
  g.beginPath();
  g.moveTo(-largeurDuDessous, hauteurDuDessous);
  for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05) g.lineTo(x, sousLaTerre.sol(x));
  g.lineTo(largeurDuDessous, hauteurDuDessous);
  g.closePath();
  g.fillStyle = C[0];
  g.fill();
  g.clip();
  C.slice(1).forEach((c, i) => cou(K.y[i] + n(-0.08, 0.08), c, 1.5 + i * 0.4));
  if (k === 'fsable') {
    L(70, x => {
      const v = n(0.08, 1.9),
        l = n(0.1, 0.3);
      g.strokeStyle = '#9a7e5040';
      g.lineWidth = 0.006;
      g.beginPath();
      g.moveTo(x, v);
      g.quadraticCurveTo(x + l / 2, v - 0.02, x + l, v);
      g.stroke();
    });
  }
  if (k === 'fcorail') {
    L(150, (x, i) => {
      const v = n(0.08, 2);
      g.save();
      g.translate(x, v);
      g.rotate(n(0, 6));
      g.strokeStyle = i % 3 ? '#fff4e480' : '#a8807070';
      g.lineWidth = n(0.012, 0.024);
      const s = n(0.04, 0.09);
      g.beginPath();
      g.moveTo(-s, 0);
      g.lineTo(0, 0);
      g.lineTo(s * 0.7, -s * 0.6);
      g.moveTo(0, 0);
      g.lineTo(s * 0.7, s * 0.5);
      g.stroke();
      g.restore();
    });
  }
  if (k === 'froche') blocs(60, 0.12, 2.1, 0.1, 0.26, ['#8a8c94', '#7a7c86', '#9a9ca2', '#6c6e7a']);
  if (k === 'fabysse' || k === 'geyser') {
    L(34, (x, i) => {
      let y = n(0.1, 1.2);
      const X = [x, y];
      g.strokeStyle = i & 1 ? '#5a90c050' : '#e87a4a50';
      g.lineWidth = 0.006;
      g.beginPath();
      g.moveTo(...X);
      for (let j = 0; j < 5; j++) g.lineTo((X[0] += n(-0.05, 0.05)), (X[1] += n(0.05, 0.1)));
      g.stroke();
    });
  }
  if (k === 'fabysse') {
    L(9, x => {
      g.beginPath();
      g.ellipse(x, n(0.25, 0.9), n(0.12, 0.22), n(0.06, 0.1), 0, 0, TAU);
      remplirALEncre(g, ['#6e6680', '#5c5470'][(x > 0) | 0], 0.008);
    });
  }
  if (k === 'volcan') {
    /* les orgues de basalte, les couches de cendre, les filons */ for (let x = -largeurDuDessous; x < largeurDuDessous; x += 0.085) {
      if (Math.abs(x) < 0.22) continue;
      const a = 1 + 0.04 * Math.sin(x * 9),
        b = 1.34 + 0.05 * Math.sin(x * 13);
      g.beginPath();
      g.moveTo(x, a);
      g.lineTo(x + 0.042, a - 0.02);
      g.lineTo(x + 0.085, a);
      g.lineTo(x + 0.085, b);
      g.lineTo(x, b);
      g.closePath();
      remplirALEncre(g, ['#5a5254', '#6a6062', '#4e4648'][Math.abs(Math.round(x * 40)) % 3], 0.007);
    }
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = i & 1 ? '#8a7a7460' : '#2a222460';
      g.lineWidth = n(0.01, 0.026);
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous; x += 0.08)
        g.lineTo(x, 0.12 + i * 0.095 + Math.abs(x) * 0.07 + 0.012 * Math.sin(x * 5 + i));
      g.stroke();
    }
    for (const s of [-1, 1]) {
      g.strokeStyle = '#a8482c';
      g.lineWidth = 0.02;
      g.beginPath();
      g.moveTo(s * 0.3, 1.5);
      g.quadraticCurveTo(s * 0.7, 1, s * n(0.85, 1.3), 0.5);
      g.stroke();
    }
  }
  if (k === 'glacier') {
    for (let i = 0; i < 13; i++) {
      g.strokeStyle = i % 4 ? '#ffffff60' : '#8a9aa870';
      g.lineWidth = n(0.004, 0.012);
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous; x += 0.08)
        g.lineTo(x, 0.16 + i * 0.105 + x * P.inc + 0.02 * Math.sin(x * 2.4 + i * 0.7));
      g.stroke();
    }
    L(120, () => {
      g.fillStyle = '#ffffff90';
      g.beginPath();
      g.arc(n(-largeurDuDessous, largeurDuDessous), n(0.5, 1.6), n(0.003, 0.01), 0, TAU);
      g.fill();
    });
    cou(1.78, '#7a726a', 2);
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.ellipse(n(-largeurDuDessous, largeurDuDessous), n(1.84, 2.1), n(0.03, 0.08), n(0.02, 0.05), n(-0.3, 0.3), 0, TAU);
      remplirALEncre(g, ['#8f887e', '#a39c92', '#6d675f'][i % 3], 0.007);
    }
  }
  if (K.ep) {
    const e = gele ? K.ep : 0.03,
      bas = x => e + (k === 'banquise' ? 0.05 * Math.sin(x * 4 + sousLaTerre.ph) + 0.03 * Math.sin(x * 11) : 0.008 * Math.sin(x * 6));
    P.bas = bas;
    if (gele)
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = '#a8d4ee70';
        g.lineWidth = 0.008;
        g.beginPath();
        for (let x = -largeurDuDessous; x <= largeurDuDessous; x += 0.08) g.lineTo(x, 0.05 + (i * e) / 5 + 0.008 * Math.sin(x * 5 + i));
        g.stroke();
      }
    const G = g.createLinearGradient(0, e, 0, K.vase || hauteurDuDessous);
    G.addColorStop(0, k === 'banquise' ? '#4ab0d4' : '#5ab0c0');
    G.addColorStop(0.35, k === 'banquise' ? '#2c7cb0' : '#3a8a9c');
    G.addColorStop(1, k === 'banquise' ? '#153a68' : '#2a6470');
    g.beginPath();
    g.moveTo(-largeurDuDessous, hauteurDuDessous);
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.03) g.lineTo(x, bas(x));
    g.lineTo(largeurDuDessous, hauteurDuDessous);
    g.closePath();
    g.fillStyle = G;
    g.fill();
    if (k === 'banquise') {
      g.save();
      g.clip();
      g.strokeStyle = '#8ac04a90';
      g.lineWidth = 0.035;
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.03) g.lineTo(x, bas(x) + 0.006);
      g.stroke();
      g.restore();
    }
    if (gele) {
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.009;
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.03) g.lineTo(x, bas(x));
      g.stroke();
    }
    L(7, (x, i) => {
      const w = n(0.05, 0.13);
      g.fillStyle = '#d8f4ff1e';
      g.beginPath();
      g.moveTo(x, bas(x));
      g.lineTo(x + w, bas(x));
      g.lineTo(x + w * 2.2 + 0.15, 1.5);
      g.lineTo(x + 0.1, 1.5);
      g.closePath();
      g.fill();
    });
    if (K.vase) {
      cou(K.vase, '#5a4a38', 2);
      cou(K.vase + 0.22, '#6e5a42', 1.6);
      g.strokeStyle = ENCRE;
      L(26, x => {
        const b = K.vase + 0.02,
          h = n(0.08, 0.26);
        g.strokeStyle = '#4a7a4a';
        g.lineWidth = 0.009;
        g.beginPath();
        g.moveTo(x, b);
        g.quadraticCurveTo(x + n(-0.05, 0.05), b - h * 0.6, x + n(-0.06, 0.06), b - h);
        g.stroke();
      });
      L(20, x => {
        g.beginPath();
        g.ellipse(x, n(K.vase + 0.1, hauteurDuDessous), n(0.02, 0.05), n(0.015, 0.03), 0, 0, TAU);
        remplirALEncre(g, '#8a8478', 0.005);
      });
    }
    if (k === 'banquise') {
      P.tx = n(-0.25, 0.25);
      g.lineCap = 'butt';
      for (const [w, c, d] of [
        [0.15, ENCRE, 0],
        [0.125, '#46a4cc', 0.03]
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(P.tx, -0.05);
        g.lineTo(P.tx, bas(P.tx) + d);
        g.stroke();
      }
      g.lineCap = 'round';
    }
  }
  if (k === 'tourbe') tbPeint(P, g, n);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i & 1 ? '#0000001a' : '#ffffff1c';
    const s = n(0.002, 0.006);
    if (K.ep || k === 'glacier') break;
    g.fillRect(n(-largeurDuDessous, largeurDuDessous), n(0.05, hauteurDuDessous), s * 1.6, s);
  }
  for (const [x, y, s, a, q] of P.pi) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.ellipse(0, 0, s * 1.25, s * 0.85, 0, 0, TAU);
    remplirALEncre(
      g,
      (k === 'volcan'
        ? ['#3a3436', '#6a5a56', '#8a5040']
        : k === 'fsable' || k === 'fcorail'
          ? ['#f4ead4', '#d0bca0', '#b8aca0']
          : ['#8a8890', '#6a6872', '#a4a2aa'])[Math.floor(q * 3)],
      0.006
    );
    g.restore();
  }
  if (P.E.length) ssTrous(P, g, K.tr);
  ssChambres(P, g, n);
  {
    const G = g.createLinearGradient(0, 0.3, 0, hauteurDuDessous);
    G.addColorStop(0, '#0a0e2000');
    G.addColorStop(1, K.mer ? '#0a0e2090' : k === 'glacier' ? '#1a305030' : '#0a0e2058');
    g.fillStyle = G;
    g.fillRect(-largeurDuDessous, 0, largeurDuDessous * 2, hauteurDuDessous);
  }
  g.restore();
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.011;
  {
    let dn = 0;
    g.beginPath();
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.02) {
      if (
        P.N.some(o => !o.rx && o.y < 0.12 && Math.abs(o.x - x) < 0.055) ||
        (k === 'volcan' && Math.abs(x) < 0.06) ||
        (k === 'banquise' && Math.abs(x - P.tx) < 0.07)
      ) {
        dn = 0;
        continue;
      }
      dn ? g.lineTo(x, sousLaTerre.sol(x)) : g.moveTo(x, sousLaTerre.sol(x));
      dn = 1;
    }
    g.stroke();
  }
  if (k === 'tourbe') tbHaut(P, g, n);
  if (k === 'fcorail')
    L(30, (x, i) => {
      if (!porte(x))
        ssCorail(
          g,
          x,
          sousLaTerre.sol(x),
          n(0.8, 1.5),
          i % 4,
          ['#ff8a9a', '#ffb84a', '#b88ae0', '#5ac8b8', '#ff7a5a', '#f0e06a'][i % 6],
          n
        );
    });
  if (k === 'froche') {
    L(13, x => {
      if (porte(x)) return;
      const b = sousLaTerre.sol(x),
        h = n(0.3, 0.55);
      for (const [w, c] of [
        [0.026, ENCRE],
        [0.015, '#8a7a2c']
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, b + 0.01);
        g.quadraticCurveTo(x + 0.04, b - h * 0.5, x, b - h);
        g.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const y = b - h * (0.25 + i * 0.13),
          s = i & 1 ? 1 : -1;
        g.beginPath();
        g.ellipse(x + s * 0.045 + 0.015, y, 0.045, 0.013, s * -0.5, 0, TAU);
        remplirALEncre(g, '#a8983a', 0.005);
      }
    });
    L(12, (x, i) => {
      if (!porte(x)) {
        const s = n(0.03, 0.07);
        g.beginPath();
        g.ellipse(x, sousLaTerre.sol(x), s, s * 0.7, 0, Math.PI, TAU);
        g.closePath();
        remplirALEncre(g, ['#8a8c94', '#c85a6a', '#6c6e7a'][i % 3], 0.008);
      }
    });
  }
  if (k === 'fsable' && (P.p.x * 50) % 2 > 0)
    L(90, x => {
      if (Math.sin(x * 3 + sousLaTerre.ph) < 0.1) return;
      const b = sousLaTerre.sol(x) + 0.01,
        h = n(0.1, 0.26);
      g.strokeStyle = ['#4a9a4a', '#6ab04a', '#3a8048'][Math.abs((x * 30) | 0) % 3];
      g.lineWidth = 0.009;
      g.beginPath();
      g.moveTo(x, b);
      g.quadraticCurveTo(x, b - h * 0.6, x + n(0.01, 0.06), b - h);
      g.stroke();
      g.strokeStyle = '#f0e4c070';
      g.lineWidth = 0.004;
      g.beginPath();
      g.moveTo(x, b);
      g.lineTo(x + n(-0.03, 0.03), b + n(0.05, 0.14));
      g.stroke();
    });
  if (k === 'fabysse') {
    for (const i of [0, 1]) {
      const o = P.N[i],
        h = i ? 0.26 : 0.42;
      g.beginPath();
      g.moveTo(o.x - 0.1, sousLaTerre.sol(o.x) + 0.03);
      g.lineTo(o.x - 0.055, -h * 0.5);
      g.lineTo(o.x - 0.04, -h);
      g.lineTo(o.x + 0.035, -h - 0.02);
      g.lineTo(o.x + 0.06, -h * 0.45);
      g.lineTo(o.x + 0.1, sousLaTerre.sol(o.x) + 0.03);
      g.closePath();
      remplirALEncre(g, '#4a424c', 0.011);
      g.strokeStyle = '#2a2226';
      g.lineWidth = 0.03;
      g.beginPath();
      g.moveTo(o.x, 0.06);
      g.lineTo(o.x, -h);
      g.stroke();
    }
    L(34, x => {
      const d = Math.min(Math.abs(x - P.N[0].x), Math.abs(x - P.N[1].x));
      if (d < 0.11 || d > 0.36) return;
      const b = sousLaTerre.sol(x),
        h = n(0.06, 0.17);
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.02;
      g.beginPath();
      g.moveTo(x, b);
      g.lineTo(x, b - h);
      g.stroke();
      g.strokeStyle = '#f0ece0';
      g.lineWidth = 0.012;
      g.stroke();
      g.beginPath();
      g.ellipse(x, b - h - 0.012, 0.009, 0.02, 0, 0, TAU);
      remplirALEncre(g, '#d84040', 0.004);
    });
  }
  if (k === 'volcan') {
    L(12, x => {
      if (Math.abs(x) < 0.6 || porte(x)) return;
      const b = sousLaTerre.sol(x),
        s = n(0.06, 0.13);
      g.strokeStyle = '#4a9a50';
      g.lineWidth = 0.009;
      for (let i = -2; i < 3; i++) {
        g.beginPath();
        g.moveTo(x, b);
        g.quadraticCurveTo(x + i * s * 0.3, b - s, x + i * s * 0.65, b - s * (0.8 - Math.abs(i) * 0.2));
        g.stroke();
      }
    });
  }
  if (k === 'lacgel' && !gele)
    L(11, (x, i) => {
      const b = sousLaTerre.sol(x),
        w = n(0.05, 0.09);
      g.strokeStyle = '#4a7a4a';
      g.lineWidth = 0.006;
      g.beginPath();
      g.moveTo(x, b);
      g.quadraticCurveTo(x + n(-0.1, 0.1), b + 0.6, x + n(-0.08, 0.08), K.vase);
      g.stroke();
      if (i % 3 === 0 && si < 2)
        for (let j = -2; j < 3; j++) {
          g.beginPath();
          g.ellipse(x + j * 0.012, b - 0.026 + Math.abs(j) * 0.005, 0.008, 0.024, j * 0.38, 0, TAU);
          remplirALEncre(g, j ? '#ffb8d8' : '#fff0f6', 0.004);
        }
      g.beginPath();
      g.ellipse(x, b, w, 0.013, 0, 0, TAU);
      remplirALEncre(g, i & 1 ? '#5aa850' : '#7cc060', 0.006);
    });
  if (k === 'glacier' || (K.ep && gele)) {
    const hh = k === 'lacgel' ? 0.02 : 0.05;
    g.beginPath();
    g.moveTo(-largeurDuDessous, sousLaTerre.sol(-largeurDuDessous) + 0.02);
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.04)
      g.lineTo(
        x,
        sousLaTerre.sol(x) - hh * (0.75 + 0.25 * Math.sin(x * 9)) * (porte(x) || (k === 'banquise' && Math.abs(x - P.tx) < 0.1) ? 0.1 : 1)
      );
    for (let x = largeurDuDessous; x >= -largeurDuDessous; x -= 0.04) g.lineTo(x, sousLaTerre.sol(x) + 0.012);
    g.closePath();
    remplirALEncre(g, '#fbfeff', 0.007);
  }
}
/* au-dessus du fond, c'est encore de l'eau */
function ssMerCiel(g, P, now) {
  const ab = SSX[P.k].mer > 1,
    j = clamp((P.p.dot(directionDuSoleil) + 0.1) / 0.4, 0, 1),
    mx = (a, b, k) => '#' + _zc.set(a).lerp(_liL.set(b), k).getHexString(),
    G = g.createLinearGradient(0, -echelleDuDessous, 0, 0.05);
  G.addColorStop(0, ab ? '#0e1c3c' : mx('#123056', '#58c0e0', j));
  G.addColorStop(1, ab ? '#1c2a4c' : mx('#1a3c60', '#3a9cc8', j));
  g.fillStyle = G;
  g.fillRect(-largeurDuDessous * 2, -4, largeurDuDessous * 4, 4.1);
  if (!ab && j > 0.2)
    for (let i = 0; i < 6; i++) {
      const x = -1.5 + i * 0.55 + 0.06 * Math.sin(now * 0.3 + i * 2);
      g.fillStyle = `rgba(230,250,255,${0.07 * j * (1 + 0.5 * Math.sin(now * 0.6 + i))})`;
      g.beginPath();
      g.moveTo(x, -echelleDuDessous - 0.3);
      g.lineTo(x + 0.16, -echelleDuDessous - 0.3);
      g.lineTo(x + 0.02, 0.05);
      g.lineTo(x - 0.22, 0.05);
      g.closePath();
      g.fill();
    }
  g.fillStyle = ab ? '#c8d8f080' : '#ffffff80';
  for (let i = 0; i < 34; i++) {
    const x = (((i * 0.618 + 0.004 * now) % 1) - 0.5) * largeurDuDessous * 2 + 0.02 * Math.sin(now * 0.5 + i),
      y = -echelleDuDessous + ((i * 0.377 + now * 0.012) % 1) * 0.62,
      s = 0.0025 + (0.0025 * (i % 3)) / 2;
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.fill();
  }
}
/* ---------- des poissons, des bêtes ---------- */
function ssFish(g, x, y, s, d, c, now, ph) {
  g.save();
  g.translate(x, y);
  g.scale(d * s, s);
  const q = 0.012 * Math.sin(now * 5 + ph);
  g.beginPath();
  g.moveTo(-0.03, 0);
  g.lineTo(-0.062, -0.02 + q);
  g.lineTo(-0.056, 0.02 + q);
  g.closePath();
  remplirALEncre(g, c, 0.005);
  g.beginPath();
  g.moveTo(-0.012, -0.016);
  g.lineTo(0.004, -0.032);
  g.lineTo(0.016, -0.016);
  g.closePath();
  remplirALEncre(g, c, 0.004);
  ovaleALEncre(g, 0, 0, 0.038, 0.02, 0, c, 0.006);
  ovaleALEncre(g, 0.004, 0.007, 0.024, 0.008, 0, '#ffffff50', 0);
  ovaleALEncre(g, 0.022, -0.004, 0.004, 0.004, 0, ENCRE, 0);
  g.restore();
}
Object.assign(SSQ, { ours: ['#f8f4e8', '#ffffff', 0.55, 0], ourson: ['#fffaf0', '#ffffff', 0.6, 0] });
Object.assign(SSH, {
  xpoisson(b, P, g, dt, now, h) {
    const t = now * 0.12 + b.ph,
      m = b.l || 0.7,
      x = clamp(b.x + m * Math.sin(t), -1.6, 1.6),
      y = b.y + 0.03 * Math.sin(now * 0.5 + b.ph);
    ssFish(g, x, y, b.s, Math.cos(t) > 0 ? 1 : -1, b.q, now * (b.l ? 0.35 : 1), b.ph);
    h(b.l ? 'x_carpe' : 'x_morue', x, y, 0.06 * b.s);
  },
  xbanc(b, P, g, dt, now, h) {
    for (let i = 0; i < 16; i++) {
      const t = now * 0.1 + b.ph,
        x = 1.1 * Math.sin(t) + 0.09 * (((i * 7) % 5) - 2) + 0.02 * Math.sin(now + i),
        y = -0.33 + 0.045 * (((i * 3) % 5) - 2) + 0.012 * Math.sin(now * 1.3 + i * 2);
      ssFish(g, x, y, 0.42, Math.cos(t) > 0 ? 1 : -1, i % 5 ? '#ffd05a' : '#ff9a5a', now * 1.6, i);
      if (!i) h('x_banc', x, y, 0.2);
    }
  },
  xjardin(b, P, g, dt, now, h) {
    b.m = b.m ?? 1;
    b.w = (b.w || 0) - dt;
    if (b.w < 0) {
      b.w = rnd(3, 11);
      b.but = Math.random() < 0.2 ? 0.15 : rnd(0.75, 1);
    }
    b.m += ((b.but ?? 1) - b.m) * Math.min(1, dt * 1.6);
    const s = sousLaTerre.sol(b.x),
      l = 0.24 * b.m,
      w = 0.03 * Math.sin(now * 1.1 + b.ph);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.026;
    g.beginPath();
    g.moveTo(b.x, s + 0.2);
    g.lineTo(b.x, s);
    g.stroke();
    g.strokeStyle = '#927a56';
    g.lineWidth = 0.017;
    g.stroke();
    for (const [q, c] of [
      [0.021, ENCRE],
      [0.012, '#f4ecd0']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = q;
      g.beginPath();
      g.moveTo(b.x, s + 0.16);
      g.lineTo(b.x, s);
      g.bezierCurveTo(b.x, s - l * 0.5, b.x + w, s - l * 0.6, b.x + w + 0.012, s - l);
      g.lineTo(b.x + w + 0.034, s - l + 0.004);
      g.stroke();
    }
    g.fillStyle = '#5a4a3a';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(b.x + (w * i) / 4, s - (l * i) / 4.5, 0.003, 0, TAU);
      g.fill();
    }
    ovaleALEncre(g, b.x + w + 0.024, s - l - 0.001, 0.0036, 0.0036, 0, ENCRE, 0);
    h('x_jardin', b.x + w / 2, s - l / 2, 0.1);
  },
  xarene(b, P, g, dt, now, h) {
    const s = sousLaTerre.sol(b.x),
      w = 0.09,
      y = b.y + 0.06;
    for (const [q, c] of [
      [0.036, ENCRE],
      [0.024, '#927a56']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = q;
      g.beginPath();
      g.moveTo(b.x - w, s);
      g.bezierCurveTo(b.x - w, y + 0.06, b.x + w, y + 0.06, b.x + w, s);
      g.stroke();
    }
    g.strokeStyle = ENCRE;
    for (const [q, c] of [
      [0.024, ENCRE],
      [0.016, '#a84a3a']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = q;
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const t = 0.32 + (0.4 * i) / 14 + 0.05 * Math.sin(now * 0.6 + b.ph),
          u = 1 - t,
          x = (b.x - w) * (u * u * u + 3 * u * u * t) + (b.x + w) * (3 * u * t * t + t * t * t),
          Y = s * (u * u * u + t * t * t) + (y + 0.06) * 3 * u * t;
        g[i ? 'lineTo' : 'moveTo'](x, Y);
      }
      g.stroke();
    }
    g.strokeStyle = '#c8a870';
    g.lineWidth = 0.008;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(b.x + w + 0.012 * (i % 2 ? 1 : -1), s - 0.008 - i * 0.008, 0.022 - i * 0.004, 0.006, 0.2 * (i % 2 ? 1 : -1), 0, TAU);
      g.stroke();
    }
    h('x_arene', b.x, y, 0.09);
  },
  xpalourde(b, P, g, dt, now, h) {
    const s = sousLaTerre.sol(b.x),
      o = 0.5 + 0.5 * Math.sin(now * 0.5 + b.ph);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.011;
    for (const k of [-0.008, 0.01]) {
      g.beginPath();
      g.moveTo(b.x + k, b.y - 0.02);
      g.lineTo(b.x + k * 1.6, s - 0.012 * o);
      g.stroke();
    }
    g.strokeStyle = '#ffd8c0';
    g.lineWidth = 0.006;
    for (const k of [-0.008, 0.01]) {
      g.beginPath();
      g.moveTo(b.x + k, b.y - 0.02);
      g.lineTo(b.x + k * 1.6, s - 0.012 * o);
      g.stroke();
    }
    ovaleALEncre(g, b.x, b.y, 0.043, 0.032, 0, '#e8d4b4', 0.007);
    g.lineWidth = 0.003;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.ellipse(b.x, b.y - 0.024 + i * 0.004, 0.01 * i, 0.011 * i, 0, 0, Math.PI);
      g.stroke();
    }
    h('x_palourde', b.x, b.y, 0.06);
  },
  xcouteau(b, P, g, dt, now, h) {
    const s = sousLaTerre.sol(b.x),
      y = s + 0.05 + 0.07 * (0.5 + 0.5 * Math.sin(now * 0.35 + b.ph));
    g.save();
    g.translate(b.x, y);
    g.beginPath();
    g.rect(-0.016, -0.02, 0.032, 0.17);
    remplirALEncre(g, '#c8a874', 0.007);
    g.lineWidth = 0.003;
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.moveTo(-0.016, i * 0.03);
      g.lineTo(0.016, i * 0.03 - 0.01);
      g.stroke();
    }
    ovaleALEncre(g, 0, -0.026, 0.012, 0.012, 0, '#fff0dc', 0.004);
    ovaleALEncre(g, 0, 0.16, 0.012, 0.016, 0, '#fff0dc', 0.004);
    g.restore();
    h('x_couteau', b.x, y + 0.06, 0.08);
  },
  xraie(b, P, g, dt, now, h) {
    const s = sousLaTerre.sol(b.x) - 0.012,
      q = 0.01 * Math.sin(now * 1.2);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.009;
    g.beginPath();
    g.moveTo(b.x - 0.12, s);
    g.quadraticCurveTo(b.x - 0.22, s - 0.02 + q, b.x - 0.3, s + 0.004);
    g.stroke();
    g.beginPath();
    g.moveTo(b.x - 0.15, s + 0.014 + q);
    g.quadraticCurveTo(b.x - 0.03, s - 0.05, b.x + 0.07, s - 0.03);
    g.quadraticCurveTo(b.x + 0.13, s - 0.006, b.x + 0.17, s + 0.014 - q);
    g.closePath();
    remplirALEncre(g, '#c8b080', 0.008);
    ovaleALEncre(g, b.x + 0.06, s - 0.034, 0.011, 0.009, 0, '#c8b080', 0.004);
    ovaleALEncre(g, b.x + 0.063, s - 0.036, 0.005, 0.004, 0, ENCRE, 0);
    g.fillStyle = '#e8d4a0';
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(b.x - 0.1 + i * 0.027, s + 0.006 - 0.012 * Math.sin(i), 0.006, 0, TAU);
      g.fill();
    }
    h('x_raie', b.x, s, 0.13);
  },
  xmurene(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      e = P.E.find(e => e.b === b.u),
      [px, py] = e ? utLe(P, e, 0.6) : [o.x, o.y - 0.1],
      d = px > o.x ? 1 : -1,
      co = P.k === 'froche',
      c = co ? '#7a8494' : '#d8c040',
      x = o.x + d * o.rx * 0.55,
      y = o.y - 0.02 + 0.008 * Math.sin(now * 0.7 + b.ph),
      a = 0.012 + 0.01 * Math.sin(now * 1.8 + b.ph);
    for (const [q, k] of [
      [0.082, ENCRE],
      [0.066, c]
    ]) {
      g.strokeStyle = k;
      g.lineWidth = q;
      g.beginPath();
      g.moveTo(o.x - d * o.rx * 0.7, o.y + 0.03);
      g.bezierCurveTo(o.x - d * 0.02, o.y + 0.09, o.x - d * 0.08, o.y - 0.06, x, y);
      g.stroke();
    }
    if (!co) {
      g.fillStyle = '#7a5a2090';
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(o.x + d * (-0.1 + i * 0.016), o.y + 0.014 * Math.sin(i * 2.3), 0.006, 0, TAU);
        g.fill();
      }
    }
    g.save();
    g.translate(x, y);
    g.scale(d, 1);
    g.beginPath();
    g.moveTo(-0.02, -0.036);
    g.quadraticCurveTo(0.05, -0.04, 0.08, -0.004 - a);
    g.lineTo(0.03, 0);
    g.lineTo(0.072, 0.008 + a);
    g.quadraticCurveTo(0.03, 0.04, -0.02, 0.034);
    g.closePath();
    remplirALEncre(g, c, 0.007);
    ovaleALEncre(g, 0.034, -0.018, 0.008, 0.008, 0, '#fff', 0.004);
    ovaleALEncre(g, 0.036, -0.018, 0.004, 0.004, 0, ENCRE, 0);
    g.restore();
    h(co ? 'x_congre' : 'x_murene', o.x, o.y, 0.15);
  },
  xpoulpe(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      k = 0.5 + 0.5 * Math.sin(now * 0.3 + b.ph),
      c =
        '#' +
        _zc
          .set('#d86a4a')
          .lerp(_liL.set(P.k === 'froche' ? '#8a8494' : '#c89a7a'), k)
          .getHexString(),
      x = o.x,
      y = o.y + o.ry * 0.25;
    for (const [q, w] of [
      [0.024, ENCRE],
      [0.015, c]
    ]) {
      g.strokeStyle = w;
      g.lineWidth = q;
      for (let i = 0; i < 6; i++) {
        const s = i - 2.5;
        g.beginPath();
        g.moveTo(x + s * 0.012, y + 0.01);
        g.bezierCurveTo(
          x + s * 0.03,
          y + 0.05,
          x + s * 0.045,
          y + 0.045,
          x + s * 0.05 + 0.008 * Math.sin(now * 1.1 + i),
          y + 0.02 + 0.01 * Math.sin(now * 0.9 + i * 2)
        );
        g.stroke();
      }
    }
    ovaleALEncre(g, x, y - 0.035, 0.042, 0.05 + 0.003 * Math.sin(now * 1.5), 0, c, 0.007);
    for (const s of [-1, 1]) {
      ovaleALEncre(g, x + s * 0.02, y - 0.008, 0.012, 0.01, 0, '#fff4d0', 0.005);
      g.lineWidth = 0.005;
      g.beginPath();
      g.moveTo(x + s * 0.02 - 0.006, y - 0.008);
      g.lineTo(x + s * 0.02 + 0.006, y - 0.008);
      g.stroke();
    }
    h('x_poulpe', x, y, 0.1);
  },
  xlangouste(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      x = o.x,
      y = o.y + 0.035,
      a = 0.06 * Math.sin(now * 0.9 + b.ph);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.006;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + 0.06, y - 0.02);
      g.quadraticCurveTo(x + 0.12, y - 0.09 + s * 0.02, x + 0.17 + a * 0.2, y - 0.1 + s * 0.04 + a * 0.4);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(x + 0.04 - i * 0.02, y + 0.01);
      g.lineTo(x + 0.055 - i * 0.026, y + 0.045 + 0.004 * Math.sin(now * 2 + i));
      g.stroke();
    }
    for (let i = 4; i >= 0; i--)
      ovaleALEncre(g, x - 0.03 - i * 0.022, y + i * i * 0.0018, 0.02, 0.022 - i * 0.002, 0, i & 1 ? '#c8503a' : '#e06a48', 0.005);
    ovaleALEncre(g, x + 0.025, y - 0.004, 0.046, 0.027, -0.1, '#d85a40', 0.007);
    ovaleALEncre(g, x + 0.06, y - 0.018, 0.006, 0.006, 0, ENCRE, 0);
    h('x_langouste', x, y, 0.12);
  },
  xgobie(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      e = P.E.find(e => e.b === b.u),
      t = 0.5 + 0.5 * Math.sin(now * 0.25 + b.ph),
      [x, y] = utLe(P, e, t);
    g.save();
    g.translate(x, y);
    for (let i = 0; i < 4; i++) ovaleALEncre(g, -0.016 * i, 0.002 * i * i, 0.011, 0.009, 0, i & 1 ? '#fff' : '#e87a4a', 0.003);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.003;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(0.01, 0);
      g.lineTo(0.034, s * 0.012 - 0.006);
      g.stroke();
    }
    g.restore();
    const p = P.N[e.a],
      s = sousLaTerre.sol(p.x);
    ssFish(g, p.x + 0.045, s - 0.016, 0.62, p.x > 0 ? -1 : 1, '#f0e0a8', now * 0.5, 0);
    h('x_gobie', p.x + 0.03, s, 0.08);
    h('x_gobie', x, y, 0.05);
  },
  xcrabe(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      e = P.E.find(e => e.b === b.u),
      t = 1 - 0.85 * Sphere.adoucir(0.55, 0.95, Math.sin(now * 0.22 + b.ph)),
      [x, y0] = utLe(P, e, t),
      y = y0 + (t > 0.95 ? 0.02 : 0),
      p = 0.004 * Math.sin(now * 9) * (t > 0.16 && t < 0.98 ? 1 : 0);
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.006;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(x + s * 0.02, y);
        g.lineTo(x + s * (0.034 + i * 0.003), y - 0.008 + i * 0.009 + p * s);
        g.lineTo(x + s * 0.038, y + 0.02 + i * 0.003);
        g.stroke();
      }
    ovaleALEncre(g, x, y, 0.029, 0.019, 0, '#f0884a', 0.006);
    for (const s of [-1, 1]) {
      ovaleALEncre(g, x + s * 0.036, y - 0.013, 0.013 + (s > 0 ? 0.004 : 0), 0.01, s * -0.5, '#ffb070', 0.005);
      g.beginPath();
      g.moveTo(x + s * 0.008, y - 0.015);
      g.lineTo(x + s * 0.01, y - 0.03);
      g.stroke();
      ovaleALEncre(g, x + s * 0.01, y - 0.032, 0.005, 0.005, 0, ENCRE, 0);
    }
    h('x_crabe', x, y, 0.06);
  },
  xmagma(b, P, g, dt, now, h) {
    const o = P.N[b.u],
      vif = P.k !== 'volcan' || !ileVolcan.co,
      x = o.x,
      y = o.y;
    g.save();
    g.beginPath();
    g.ellipse(x, y, o.rx, o.ry, 0, 0, TAU);
    g.clip();
    const G = g.createRadialGradient(x, y + o.ry * 0.4, 0, x, y, o.rx);
    G.addColorStop(0, vif ? '#fff0a0' : '#f0a050');
    G.addColorStop(0.45, vif ? '#ff9a30' : '#c85a30');
    G.addColorStop(1, vif ? '#d83a18' : '#6a2a20');
    g.fillStyle = G;
    g.fillRect(x - o.rx, y - o.ry, o.rx * 2, o.ry * 2);
    for (let i = 0; i < 9; i++) {
      const t = (now * (0.05 + 0.01 * (i % 3)) + i * 0.37) % 1;
      g.fillStyle = i % 3 ? '#ffd86080' : '#a8301860';
      g.beginPath();
      g.ellipse(
        x + o.rx * 0.8 * Math.sin(i * 2.4 + now * 0.05),
        y + o.ry * (1 - 2 * t),
        o.rx * 0.13 * Math.sin(t * Math.PI),
        o.ry * 0.16 * Math.sin(t * Math.PI),
        0,
        0,
        TAU
      );
      g.fill();
    }
    g.restore();
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.01;
    g.beginPath();
    g.ellipse(x, y, o.rx, o.ry, 0, 0, TAU);
    g.stroke();
    if (P.k === 'volcan')
      for (const e of P.E)
        if (e.b === b.u || (e.a === b.u && P.N[e.b].u === 'magma')) {
          const L = vif
            ? [
                [0.07, '#d83a18'],
                [0.045, '#ff9a30'],
                [0.018, '#fff0a0']
              ]
            : [
                [0.07, '#5a2a24'],
                [0.03, '#8a3a2a']
              ];
          for (const [w, c] of L) {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            let d0 = 0;
            for (let t = 0.0; t <= 1.01; t += 0.04) {
              const [X, Y] = utLe(P, e, Math.min(1, t));
              if (P.N.some(o => o.rx && Math.hypot((X - o.x) / o.rx, (Y - o.y) / o.ry) < 0.97)) continue;
              g[d0 ? 'lineTo' : 'moveTo'](X, Y);
              d0 = 1;
            }
            g.stroke();
          }
          if (!P.N[e.a].rx && vif) {
            g.strokeStyle = '#ff9a30';
            g.lineWidth = 0.05;
            g.beginPath();
            g.moveTo(P.N[e.a].x, 0.06);
            g.lineTo(0, -0.34 + 0.015 * Math.sin(now * 1.3));
            g.stroke();
            for (let i = 0; i < 5; i++) {
              const t = (now * 0.12 + i * 0.2) % 1;
              g.fillStyle = `rgba(150,140,150,${0.4 * (1 - t)})`;
              g.beginPath();
              g.arc(0.08 * Math.sin(i + t * 3) + t * 0.16, -0.42 - t * 0.3, 0.04 + t * 0.1, 0, TAU);
              g.fill();
            }
          }
        }
    h('x_magma', x, y, o.rx);
  },
  xponte(b, P, g, dt, now, h) {
    const o = P.N[b.u];
    for (let i = 0; i < 9; i++)
      ovaleALEncre(
        g,
        o.x + ((i % 5) - 2 + (i > 4 ? 0.5 : 0)) * 0.023,
        o.y + 0.018 - (i > 4 ? 0.02 : 0),
        0.0125,
        0.0135,
        0,
        '#fffaf0',
        0.004
      );
    h('x_ponte', o.x, o.y, 0.1);
  },
  xfumee(b, P, g, dt, now, h) {
    for (const j of [0, 1]) {
      const o = P.N[j],
        H0 = j ? 0.26 : 0.42;
      for (let i = 0; i < 9; i++) {
        const t = (now * 0.16 + i / 9 + j * 0.3) % 1;
        g.fillStyle = `rgba(${j ? '210,210,220' : '40,34,44'},${0.6 * (1 - t)})`;
        g.beginPath();
        g.arc(o.x + 0.05 * Math.sin(i * 1.7 + t * 4) * t, -H0 - t * 0.34, 0.018 + t * 0.07, 0, TAU);
        g.fill();
      }
      h('x_fumeur', o.x, -H0 / 2, 0.12);
    }
    for (const e of P.E)
      for (let i = 0; i < 5; i++) {
        const [x, y] = utLe(P, e, 1 - ((now * 0.13 + i / 5) % 1));
        g.fillStyle = '#ff9a5a';
        g.beginPath();
        g.arc(x, y, 0.008, 0, TAU);
        g.fill();
      }
    g.fillStyle = '#7ac0f0';
    for (let i = 0; i < 14; i++) {
      const t = (now * 0.05 + i * 0.137) % 1,
        s = i & 1 ? 1 : -1,
        x = s * (1.25 - t * 0.55) + 0.03 * Math.sin(i * 3 + t * 9),
        y = 0.1 + t * 1.45;
      g.beginPath();
      g.arc(x, y, 0.0065, 0, TAU);
      g.fill();
    }
    h('x_perce', 0.9, 0.8, 0.16);
    h('x_perce', -0.9, 0.8, 0.16);
    const a = P.N[0];
    for (let i = 0; i < 6; i++) {
      const x = a.x + (i - 2.5) * 0.055,
        y = -0.03 - 0.09 * Math.abs(Math.sin(i * 2 + now * 0.3));
      ovaleALEncre(g, x, y, 0.013, 0.007, 0.3, '#f4e4dc', 0.003);
    }
  },
  xphoque(b, P, g, dt, now, h) {
    const t = (now * 0.05 + b.ph) % 1,
      u = t < 0.5 ? Sphere.adoucir(0, 0.36, t) : 1 - Sphere.adoucir(0.62, 0.98, t),
      x = P.tx + (1 - u) * 0.55 * Math.sin(now * 0.2 + b.ph),
      y = 1.05 - u * 1.02,
      a = u > 0.3 && u < 0.97 ? (t < 0.5 ? -1.25 : 1.1) : u >= 0.97 ? -1.45 : 0;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(-0.13, 0);
    g.quadraticCurveTo(-0.2, -0.03 + 0.016 * Math.sin(now * 3), -0.21, -0.012);
    g.lineTo(-0.21, 0.022);
    g.closePath();
    remplirALEncre(g, '#8a96a8', 0.006);
    ovaleALEncre(g, -0.03, 0, 0.12, 0.046, 0, '#a4b0c0', 0.008);
    ovaleALEncre(g, -0.02, 0.016, 0.085, 0.022, 0, '#d8e0e8', 0);
    ovaleALEncre(g, 0.085, -0.008, 0.038, 0.034, 0, '#a4b0c0', 0.007);
    ovaleALEncre(g, 0.005, 0.042, 0.034, 0.012, 0.7 + 0.3 * Math.sin(now * 2.2), '#8a96a8', 0.005);
    ovaleALEncre(g, 0.1, -0.018, 0.006, 0.006, 0, ENCRE, 0);
    ovaleALEncre(g, 0.122, -0.004, 0.006, 0.005, 0, ENCRE, 0);
    for (let i = 0; i < 5; i++) ovaleALEncre(g, -0.08 + i * 0.03, -0.02 + 0.008 * (i % 2), 0.007, 0.005, 0, '#7a8698', 0);
    g.restore();
    if (u < 0.9)
      for (let i = 0; i < 4; i++) {
        const q = (now * 0.4 + i * 0.25) % 1;
        g.strokeStyle = '#d8f4ff90';
        g.lineWidth = 0.003;
        g.beginPath();
        g.arc(x + 0.06 + 0.02 * Math.sin(i), y - 0.06 - q * 0.22, 0.006 + 0.005 * q, 0, TAU);
        g.stroke();
      }
    h('x_phoque', x, y, 0.13);
  },
  xkrill(b, P, g, dt, now, h) {
    const x = b.x + 0.25 * Math.sin(now * 0.11 + b.ph),
      y = b.y + 0.1 * Math.sin(now * 0.17);
    g.fillStyle = '#ff9a86';
    for (let i = 0; i < 110; i++) {
      const a = i * 2.4 + 1.7 * Math.sin(i * 7.31) + now * 0.12 * (1 + 0.3 * Math.sin(i)),
        q = 0.02 + 0.021 * Math.sqrt(i) * (1 + 0.3 * Math.sin(i * 3.7 + now * 0.3)),
        X = x + Math.cos(a) * q * 1.5,
        Y = y + Math.sin(a) * q;
      g.beginPath();
      g.ellipse(X, Y, 0.0085, 0.003, a + 1.6 + 0.4 * Math.sin(now * 4 + i), 0, TAU);
      g.fill();
    }
    h('x_krill', x, y, 0.2);
  },
  xbeluga(b, P, g, dt, now, h) {
    const t = now * 0.06 + b.ph,
      x = 1.7 * Math.sin(t),
      y = 1.62 + 0.05 * Math.sin(now * 0.3),
      d = Math.cos(t) > 0 ? 1 : -1;
    g.save();
    g.translate(x, y);
    g.scale(d, 1);
    const q = 0.02 * Math.sin(now * 1.6);
    g.beginPath();
    g.moveTo(-0.2, 0);
    g.lineTo(-0.29, -0.045 + q);
    g.lineTo(-0.265, q);
    g.lineTo(-0.29, 0.045 + q);
    g.closePath();
    remplirALEncre(g, '#f0f6fa', 0.007);
    ovaleALEncre(g, -0.02, 0, 0.2, 0.062, 0, '#f8fcff', 0.009);
    ovaleALEncre(g, 0.16, -0.018, 0.05, 0.046, 0, '#f8fcff', 0.008);
    ovaleALEncre(g, 0.16, -0.018, 0.042, 0.04, 0, '#f8fcff', 0);
    ovaleALEncre(g, 0.02, 0.052, 0.035, 0.014, 0.6, '#e0ecf4', 0.006);
    ovaleALEncre(g, 0.165, -0.008, 0.005, 0.005, 0, ENCRE, 0);
    g.lineWidth = 0.005;
    g.beginPath();
    g.arc(0.19, 0, 0.02, 0.5, 2);
    g.stroke();
    g.restore();
    h('x_beluga', x, y, 0.2);
  },
  xmeduse(b, P, g, dt, now, h) {
    const q = Math.sin(now * 1.1 + b.ph),
      y = b.y - 0.06 * ((now * 0.05 + b.ph) % 1) * 2,
      x = b.x + 0.03 * Math.sin(now * 0.2 + b.ph);
    g.strokeStyle = '#ffe0f090';
    g.lineWidth = 0.004;
    for (let i = -3; i < 4; i++) {
      g.beginPath();
      g.moveTo(x + i * 0.009, y);
      g.quadraticCurveTo(
        x + i * 0.012 + 0.01 * Math.sin(now + i),
        y + 0.05 * b.s,
        x + i * 0.01 + 0.016 * Math.sin(now * 0.8 + i),
        y + 0.11 * b.s
      );
      g.stroke();
    }
    g.beginPath();
    g.ellipse(x, y, (0.042 + 0.006 * q) * b.s, (0.036 - 0.005 * q) * b.s, 0, Math.PI, TAU);
    g.closePath();
    g.fillStyle = '#ffc8e4b0';
    g.fill();
    g.lineWidth = 0.004;
    g.strokeStyle = '#ffffffc0';
    g.stroke();
    h('x_meduse', x, y, 0.07);
  },
  xtortue(b, P, g, dt, now, h) {
    const x = b.x,
      y = b.y,
      hv = ecosysteme.si === 3;
    ovaleALEncre(g, x, y + 0.01, 0.1, 0.055, 0, '#4a3c2c', 0.006);
    ovaleALEncre(g, x + 0.066, y + 0.012, hv ? 0.012 : 0.022, 0.013, 0, '#8a9a5a', 0.005);
    g.beginPath();
    g.ellipse(x, y + 0.016, 0.066, 0.05, 0, Math.PI, TAU);
    g.closePath();
    remplirALEncre(g, '#6a7a4a', 0.008);
    g.lineWidth = 0.004;
    for (const k of [-0.03, 0, 0.03]) {
      g.beginPath();
      g.moveTo(x + k, y + 0.014);
      g.lineTo(x + k * 0.6, y - 0.03);
      g.stroke();
    }
    h('x_tortue', x, y, 0.09);
  },
  xgrenv(b, P, g, dt, now, h) {
    if (ecosysteme.si !== 3) return;
    ovaleALEncre(g, b.x, b.y + 0.006, 0.05, 0.03, 0, '#4a3c2c', 0.005);
    ovaleALEncre(g, b.x, b.y, 0.032, 0.02 * (1 + 0.03 * Math.sin(now * 0.5 + b.ph)), 0, '#7aa04a', 0.005);
    for (const s of [-1, 1]) ovaleALEncre(g, b.x + s * 0.014, b.y - 0.016, 0.008, 0.007, 0, '#7aa04a', 0.004);
    h('x_grenv', b.x, b.y, 0.05);
  },
  xmammouth(b, P, g, dt, now, h) {
    g.save();
    g.translate(b.x, b.y);
    for (const [w, c] of [
      [0.012, ENCRE],
      [0, '#efe2c4']
    ]) {
      g.strokeStyle = g.fillStyle = c;
      g.lineWidth = 0.03 + w;
      for (const s of [0, 0.035]) {
        g.beginPath();
        g.moveTo(0.05, 0.02 + s);
        g.bezierCurveTo(0.2, 0.14 + s, 0.32, 0.03 + s, 0.25, -0.1 + s);
        g.stroke();
      }
      g.beginPath();
      g.ellipse(-0.01, -0.02, 0.085 + w / 2, 0.1 + w / 2, 0.2, 0, TAU);
      g.fill();
      g.lineWidth = 0.018 + w;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(-0.12 - i * 0.045, -0.05 + i * 0.01);
        g.quadraticCurveTo(-0.17 - i * 0.045, 0.03, -0.12 - i * 0.045, 0.1 - i * 0.008);
        g.stroke();
      }
      g.lineWidth = 0.02 + w;
      g.beginPath();
      g.moveTo(-0.07, -0.06);
      g.lineTo(-0.37, 0.005);
      g.stroke();
    }
    ovaleALEncre(g, 0.02, -0.02, 0.018, 0.022, 0, '#6a5a48', 0.004);
    g.restore();
    h('x_mammouth', b.x, b.y, 0.24);
  },
  xtorrent(b, P, g, dt, now, h) {
    const e = P.E[b.e];
    for (const [w, c] of [
      [0.1, '#4aa0d0'],
      [0.05, '#7cc8ec']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let t = 0; t <= 1.01; t += 0.05) g[t ? 'lineTo' : 'moveTo'](...utLe(P, e, Math.min(1, t)));
      g.stroke();
    }
    g.strokeStyle = '#ffffffb0';
    g.lineWidth = 0.006;
    for (let i = 0; i < 9; i++) {
      const t = (now * 0.09 + i / 9) % 0.96,
        [x, y] = utLe(P, e, t),
        [X, Y] = utLe(P, e, t + 0.03),
        o = 0.03 * Math.sin(i * 2.3);
      g.beginPath();
      g.moveTo(x, y + o);
      g.lineTo(X, Y + o);
      g.stroke();
    }
    const [x, y] = utLe(P, e, 0.5);
    h('x_torrent', x, y, 0.2);
  },
  /* le geyser : ce qui se passe dessous est ce qui se passe dessus */
  xgeyser(b, P, g, dt, now, h) {
    const S = natureDesPays.S,
      st = S ? S.st : 'calme',
      gr = st === 'gronde' ? 1 : st === 'jaillit' ? 2 : 0,
      ni = gr ? 1 : 0.55;
    for (const e of P.E) {
      g.strokeStyle = gr ? '#8ae0ec' : '#5ab8d8';
      g.lineWidth = e.w * 1.5;
      const t0 = P.N[e.a].rx || gr ? 0 : 0.5;
      g.beginPath();
      for (let t = t0; t <= 1.01; t += 0.1) g[t === t0 ? 'moveTo' : 'lineTo'](...utLe(P, e, Math.min(1, t)));
      g.stroke();
    }
    for (const [i, o] of P.N.entries())
      if (o.u === 'cuve') {
        g.save();
        g.beginPath();
        g.ellipse(o.x, o.y, o.rx - 0.008, o.ry - 0.008, 0, 0, TAU);
        g.clip();
        const y = o.y + o.ry - 2 * o.ry * (i === 2 || gr ? 0.95 : ni),
          G = g.createLinearGradient(0, o.y - o.ry, 0, o.y + o.ry);
        G.addColorStop(0, '#8ae4f0');
        G.addColorStop(1, '#2a88b8');
        g.fillStyle = G;
        g.beginPath();
        g.moveTo(o.x - o.rx, o.y + o.ry);
        for (let x = -1; x <= 1.01; x += 0.1) g.lineTo(o.x + x * o.rx, y + 0.005 * Math.sin(now * 3 + x * 7));
        g.lineTo(o.x + o.rx, o.y + o.ry);
        g.closePath();
        g.fill();
        g.strokeStyle = '#ffffffc0';
        g.lineWidth = 0.004;
        for (let j = 0; j < 4 + gr * 7; j++) {
          const t = (now * (0.25 + gr * 0.4) + j * 0.29) % 1;
          g.beginPath();
          g.arc(o.x + o.rx * 0.7 * Math.sin(j * 2.4), o.y + o.ry * (1 - 1.9 * t), 0.005 + 0.008 * t, 0, TAU);
          g.stroke();
        }
        g.restore();
        h('x_cuve', o.x, o.y, o.rx);
      }
    if (gr === 2) {
      const x = P.N[0].x;
      for (let i = 0; i < 26; i++) {
        const t = (now * 1.1 + i / 26) % 1;
        g.fillStyle = `rgba(225,246,255,${0.85 * (1 - t * 0.7)})`;
        g.beginPath();
        g.arc(x + 0.07 * Math.sin(i * 2.7) * t, 0.02 - Math.sin(t * 1.9) * 0.56, 0.016 + 0.022 * t, 0, TAU);
        g.fill();
      }
    } else if (gr) {
      const x = P.N[0].x;
      for (let i = 0; i < 5; i++) {
        const t = (now * 0.5 + i / 5) % 1;
        g.fillStyle = `rgba(255,255,255,${0.5 * (1 - t)})`;
        g.beginPath();
        g.arc(x + 0.02 * Math.sin(i * 3), -0.02 - t * 0.2, 0.02 + 0.04 * t, 0, TAU);
        g.fill();
      }
    }
  },
  /* la grotte : des gouttes, une rivière, des dormeuses au plafond, et un protée */
  xgrotte(b, P, g, dt, now, h) {
    for (const [i, o] of P.N.entries()) {
      if (o.u !== 'grotte') continue;
      const y = o.y + o.ry * 0.62,
        w = o.rx * 0.78;
      g.save();
      g.beginPath();
      g.ellipse(o.x, o.y, o.rx - 0.008, o.ry - 0.008, 0, 0, TAU);
      g.clip();
      g.fillStyle = '#4aa4c8';
      g.fillRect(o.x - o.rx, y, o.rx * 2, o.ry);
      g.strokeStyle = '#d8f4ffb0';
      g.lineWidth = 0.005;
      for (let j = 0; j < 5; j++) {
        const x = o.x + w * Math.sin(j * 2.1 + now * 0.1),
          l = 0.03;
        g.beginPath();
        g.moveTo(x - l, y + 0.012 + 0.014 * (j % 3));
        g.lineTo(x + l, y + 0.012 + 0.014 * (j % 3));
        g.stroke();
      }
      const t = (now * 0.45 + i * 0.4) % 1,
        x = o.x + o.rx * (i & 1 ? 0.12 : -0.2),
        y0 = o.y - o.ry * 0.5;
      if (t < 0.6) ovaleALEncre(g, x, y0 + (y - y0) * t * t * 2.7, 0.005, 0.009, 0, '#bfe8f8', 0);
      else {
        g.strokeStyle = `rgba(255,255,255,${(1 - t) * 2})`;
        g.beginPath();
        g.ellipse(x, y + 0.01, (t - 0.6) * 0.16, (t - 0.6) * 0.04, 0, 0, TAU);
        g.stroke();
      }
      if (i === 2) {
        const X = o.x + 0.1 * Math.sin(now * 0.15),
          Y = y + 0.03;
        for (const [q, c] of [
          [0.021, ENCRE],
          [0.013, '#ffdcd4']
        ]) {
          g.strokeStyle = c;
          g.lineWidth = q;
          g.beginPath();
          for (let j = 0; j < 12; j++) g[j ? 'lineTo' : 'moveTo'](X - j * 0.011, Y + 0.006 * Math.sin(j * 0.9 - now * 2));
          g.stroke();
        }
        ovaleALEncre(g, X + 0.008, Y, 0.012, 0.009, 0, '#ffdcd4', 0.003);
        g.strokeStyle = '#f06a6a';
        g.lineWidth = 0.004;
        g.beginPath();
        g.moveTo(X - 0.004, Y - 0.006);
        g.lineTo(X - 0.012, Y - 0.016);
        g.stroke();
        h('x_protee', X, Y, 0.06);
      }
      g.restore();
      h('x_grotte', o.x, y, 0.1);
      if (i === 1)
        for (let j = 0; j < 7; j++) {
          if (P.p.dot(directionDuSoleil) < 0 && ecosysteme.si < 3 && j % 3) continue;
          const u = -0.42 + j * 0.13,
            X = o.x + u * o.rx,
            Y = o.y - o.ry * Math.sqrt(1 - u * u) + 0.012,
            s = 0.9 + 0.02 * Math.sin(now * 1.2 + j);
          g.strokeStyle = ENCRE;
          g.lineWidth = 0.004;
          g.beginPath();
          g.moveTo(X, Y - 0.01);
          g.lineTo(X, Y + 0.01);
          g.stroke();
          ovaleALEncre(g, X, Y + 0.034, 0.0135 * s, 0.027 * s, 0, '#5a4650', 0.005);
          ovaleALEncre(g, X - 0.007, Y + 0.034, 0.0065, 0.025, 0.08, '#6e5862', 0.003);
          ovaleALEncre(g, X + 0.007, Y + 0.034, 0.0065, 0.025, -0.08, '#6e5862', 0.003);
          ovaleALEncre(g, X, Y + 0.064, 0.01, 0.009, 0, '#8a6a5a', 0.004);
          for (const q of [-1, 1]) {
            g.beginPath();
            g.moveTo(X + q * 0.003, Y + 0.07);
            g.lineTo(X + q * 0.009, Y + 0.082);
            g.lineTo(X + q * 0.009, Y + 0.067);
            g.closePath();
            remplirALEncre(g, '#8a6a5a', 0.003);
          }
          h('x_chauve', X, Y + 0.04, 0.05);
        }
    }
  }
});
Object.assign(UTTX, {
  ss_ours: 'L’ourse et ses petits. Ils sont nés ici, sous la neige, au milieu de l’hiver',
  ss_ourson: 'Un ourson. Il ne sait pas encore qu’il fait froid',
  x_morue: 'Une morue. Elle a de l’antigel dans le sang',
  x_carpe: 'L’eau du fond reste à quatre degrés. Il suffit d’attendre',
  x_banc: 'Un banc passe',
  x_jardin: 'Des anguilles jardinières. Elles ne quittent jamais leur trou tout entières',
  x_arene: 'Un ver arénicole. Il avale du sable, il rend du sable propre',
  x_palourde: 'Une palourde. Deux pailles vers la surface, et c’est tout',
  x_couteau: 'Un couteau. Le plus rapide des creuseurs',
  x_raie: 'Une raie, sous un peu de sable. Elle pense qu’on ne la voit pas',
  x_murene: 'Une murène. Elle ouvre la bouche pour respirer',
  x_congre: 'Un congre, dans sa fente',
  x_poulpe: 'Un poulpe. Il change de couleur en rêvant',
  x_langouste: 'Une langouste. Ses antennes voient pour elle',
  x_gobie: 'La crevette creuse, le gobie veille. Elle garde toujours une antenne sur lui',
  x_crabe: 'Un crabe, entre deux marées',
  x_magma: 'De la roche si chaude qu’elle coule. Toute la planète en vient',
  x_ponte: 'Des œufs. Le soleil, là-haut, les couve',
  x_fumeur: 'L’eau sort à trois cents degrés, noire de métal. Autour, on vit sans soleil',
  x_perce: 'L’eau froide descend par les fentes, jusqu’au feu',
  x_phoque: 'Un phoque. Il entretient son trou tout l’hiver',
  x_krill: 'Du krill. Il broute l’algue verte collée sous la glace',
  x_beluga: 'Un béluga. Il écoute la glace pour trouver l’air',
  x_meduse: 'Une méduse. Elle va où va l’eau',
  x_tortue: 'Une tortue sur la vase. L’hiver, elle respire par la peau',
  x_grenv: 'Une grenouille attend le dégel',
  x_mammouth: 'Un mammouth. La glace n’oublie rien',
  x_torrent: 'Le torrent sous le glacier. Il ne gèle pas',
  x_cuve: 'L’eau chauffe, pressée par toute celle du dessus. Quand elle bout, tout part',
  x_protee: 'Un protée. Aveugle, pâle, et centenaire',
  x_grotte: 'Goutte à goutte, la montagne se creuse',
  x_chauve: 'Des chauves-souris, le jour rangé sous les ailes'
});
Object.assign(SSE, {
  fsable: 'utmer',
  fcorail: 'utrecif',
  froche: 'utmer',
  fabysse: 'utabysse',
  volcan: 'utvolcan',
  geyser: 'utgeyser',
  grotte: 'utgrotte',
  plage: 'utplage',
  glacier: 'utglacier',
  banquise: 'utbanquise',
  lacgel: 'utlac'
});
SSF.plage = [['graine', 0.05, 0.1, 0.03, 2, 0.5]];
/* les stalactites, les dépôts de la source chaude */
function ssPierre(P, g, n) {
  for (const o of P.N) {
    if (o.u === 'grotte') {
      g.save();
      g.beginPath();
      g.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, TAU);
      g.clip();
      for (let i = 0; i < 22; i++) {
        const u = n(-0.92, 0.92),
          x = o.x + u * o.rx,
          t = o.y - o.ry * Math.sqrt(1 - u * u),
          l = ((n(0.05, 0.2) * (1 - Math.abs(u) * 0.4) * o.ry) / 0.26) * (P.ltl || 1),
          w = n(0.012, 0.024),
          bas = i % 3 === 0;
        g.beginPath();
        const Y = bas ? o.y + o.ry * Math.sqrt(1 - u * u) + 0.01 : t - 0.01,
          s = bas ? -1 : 1;
        g.moveTo(x - w, Y);
        g.quadraticCurveTo(x - w * 0.3, Y + s * l * 0.5, x, Y + s * l);
        g.quadraticCurveTo(x + w * 0.3, Y + s * l * 0.5, x + w, Y);
        g.closePath();
        remplirALEncre(g, ['#d8ccb4', '#c4b498', '#e8dec8'][i % 3], 0.005);
      }
      g.restore();
    }
    if (o.u === 'cuve') {
      for (const [w, c] of [
        [0.05, '#f0c04a60'],
        [0.028, '#f08a3a70'],
        [0.012, '#fff0c0b0']
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(o.x, o.y, o.rx + 0.03, o.ry + 0.03, 0, 0, TAU);
        g.stroke();
      }
    }
  }
}
