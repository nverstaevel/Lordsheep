/* ================= v198 : le temps long =================
   Dessous, rien ne presse, mais rien ne reste pareil. À chaque saison les racines gagnent un peu, les galeries s'élargissent ; tous les deux ans, une chambre de plus. Et la grotte s'allonge, goutte après goutte. */
class VieSurLeTempsLong {
  V = null;
  G = {
    lapin: 'chambre',
    blaireau: 'chambre',
    suri: 'chambre',
    marmotte: 'chambre',
    mulot: 'chambre',
    renard: 'chambre',
    fourmi: 0,
    termite: 0,
    feuilles: 0
  };

  piece(P, i) {
    const r = hasardSeme((Math.abs(P.p.x * 9173 + P.p.y * 5381 + P.p.z * 7717) * 100 + i * 977) | 0),
      t = this.G[P.k],
      S = P.N.map((o, j) => [o, j]).filter(([o]) => o.rx),
      w = sousLaTerre.rv;
    if (!S.length) return;
    let b = null,
      bs = 1e9;
    for (let k = 0; k < 90; k++) {
      const [o, j] = S[Math.floor(r() * S.length)],
        rx = 0.1 + r() * 0.05,
        ry = rx * 0.62,
        x = clamp(o.x + (r() - 0.5) * 1.1, -1.25, 1.25),
        y = o.y + (r() - 0.35) * 0.6;
      if (y < sousLaTerre.sol(x) + 0.2 + ry || y > P.fo || (w && x * w.s > w.x0 - 0.16)) continue;
      if (P.dans(x, y, rx + 0.05) || P.B.some(q => q.x !== undefined && q.y !== undefined && Math.hypot(q.x - x, q.y - y) < rx + 0.07))
        continue;
      const d = Math.hypot(o.x - x, o.y - y);
      let g = d;
      for (let u = 0.3; u < 0.8; u += 0.1)
        if (
          P.N.some(
            q => q !== o && q.rx && Math.hypot((o.x + (x - o.x) * u - q.x) / (q.rx + 0.05), (o.y + (y - o.y) * u - q.y) / (q.ry + 0.05)) < 1
          )
        )
          g += 2;
      if (g < bs) {
        bs = g;
        b = { x, y, rx, ry, u: t || o.u, j };
      }
    }
    if (!b || bs > 1.2) return;
    const { j, ...o } = b;
    P.N.push(o);
    P.n0.push([o.rx, o.ry]);
    P.E.push({ a: j, b: P.N.length - 1, w: P.E.length ? P.E[0].w : 0.045, c: (r() - 0.5) * 0.1, n: 1 });
    P.e0.push(P.E[P.E.length - 1].w);
    P.pi = P.pi.filter(q => !P.dans(q[0], q[1], q[2] + 0.01));
  }

  pousser(P) {
    if (SSX[P.k] || P.k === 'geyser') return;
    const a = (P.age = ltAge(P.p)),
      g = (P.g = 1 - Math.exp(-(a + 0.5) / 2.6)),
      r = Math.round;
    if (!P.n0) {
      P.n0 = P.N.map(o => [o.rx, o.ry]);
      P.e0 = P.E.map(e => e.w);
      P.r0 = P.ra;
      P.m0 = P.my;
      P.np = 0;
      ltArbre(P);
    }
    if (this.G[P.k] !== undefined) while (P.np < Math.min(3, Math.floor(a / 2))) this.piece(P, P.np++);
    const s = P.k === 'grotte' ? 0.72 + 0.3 * g : 0.84 + 0.16 * g;
    P.N.forEach((o, i) => {
      [o.rx, o.ry] = P.n0[i].map(v => v * s);
    });
    P.E.forEach((e, i) => {
      e.w = P.e0[i] * (0.88 + 0.12 * g);
    });
    P.ltl = 0.4 + 0.8 * g;
    const L = P.rM * (0.42 + 0.58 * g),
      W = 0.62 + 0.38 * g;
    P.ra = [];
    P.r0.forEach((Q, i) => {
      let s = P.rT[i];
      if (s >= L) return;
      const O = [[Q[0][0], Q[0][1], Q[0][2] * W * Math.min(1, 0.2 + (L - s) / (0.3 * P.rM))]];
      for (let j = 1; j < Q.length; j++) {
        const d = Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]),
          k = Math.min(1, (L - s) / Math.max(d, 1e-4));
        s += d;
        O.push([
          lerp(Q[j - 1][0], Q[j][0], k),
          lerp(Q[j - 1][1], Q[j][1], k),
          Math.max(k < 1 ? 0 : 0.004, Q[j][2] * W * Math.min(1, 0.2 + (L - s) / (0.3 * P.rM)))
        ]);
        if (k < 1) break;
      }
      if (O.length > 1) P.ra.push(O);
    });
    P.my = P.m0.filter(m =>
      [
        [m[0], m[1]],
        [m[4], m[5]]
      ].every(([x, y]) =>
        P.ra.some(Q => {
          const e = Q[Q.length - 1];
          return Math.hypot(e[0] - x, e[1] - y) < 0.06;
        })
      )
    );
  }

  /* revenir quelque part, des années après : un trait pâle marque où la terre s'arrêtait */
  revenir(P) {
    if (P.age === undefined) return;
    if (!this.V) {
      const v = store.get('sousvu');
      this.V = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    }
    const k = [P.k, ...['x', 'y', 'z'].map(c => Math.round(P.p[c] * 40))].join(),
      o = this.V[k];
    if (typeof o === 'number' && P.age - o >= 1) {
      P.av = 1 - Math.exp(-(o + 0.5) / 2.6);
      P.nav = Math.min(3, Math.floor(o / 2));
      sousLaTerre.noter(P.k === 'grotte' ? 'utgoutteap' : 'utlent', P.p);
    }
    if (typeof o !== 'number' || P.age > o) {
      delete this.V[k];
      this.V[k] = P.age;
      const K = Object.keys(this.V);
      while (K.length > 60) delete this.V[K.shift()];
      store.set('sousvu', this.V);
    }
  }
}
const vieSurLeTempsLong = new VieSurLeTempsLong();
/* l'âge d'un lieu, en années : certains étaient là avant nous */
const ltAge = p => {
  const r = ssHas(p);
  r();
  r();
  return Math.floor(heureDuMonde / 288) + ecosysteme.si / 4 + r() * 4;
};

/* à quelle distance du tronc commence chaque racine */
function ltArbre(P) {
  const R = P.r0,
    T = (P.rT = new Array(R.length));
  P.rM = 0.01;
  for (let i = R.length - 1; i >= 0; i--) {
    T[i] = 0;
    const [x, y] = R[i][0];
    for (let j = i + 1; j < R.length; j++) {
      let s = T[j],
        ok = 0;
      for (let k = 1; k < R[j].length; k++) {
        s += Math.hypot(R[j][k][0] - R[j][k - 1][0], R[j][k][1] - R[j][k - 1][1]);
        if (R[j][k][0] === x && R[j][k][1] === y) {
          ok = 1;
          break;
        }
      }
      if (ok) {
        T[i] = s;
        break;
      }
    }
    let s = T[i];
    for (let k = 1; k < R[i].length; k++) s += Math.hypot(R[i][k][0] - R[i][k - 1][0], R[i][k][1] - R[i][k - 1][1]);
    P.rM = Math.max(P.rM, s);
  }
}

SSH.ltTrace = (b, P, g, dt, now) => {
  if (P.av === undefined) return;
  const f = P.k === 'grotte' ? 0.72 + 0.3 * P.av : 0.84 + 0.16 * P.av;
  g.save();
  g.setLineDash([0.014, 0.016]);
  g.lineWidth = 0.005;
  g.strokeStyle = '#fff4d8b0';
  P.N.forEach((o, i) => {
    if (!o.rx || P.n0[i][0] * f > o.rx * 0.985 || i >= P.n0.length - (P.np - P.nav)) return;
    g.beginPath();
    g.ellipse(o.x, o.y, P.n0[i][0] * f, P.n0[i][1] * f, 0, 0, TAU);
    g.stroke();
  });
  g.restore();
};
