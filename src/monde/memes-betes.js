/* ================= v195 : les mêmes bêtes =================
   Le terrier qu'on ouvre est celui de quelqu'un. Si le blaireau est dehors, son lit est vide ; s'il rentre, on le voit descendre.
   Et ceux qui sont sortis passent au-dessus de la coupe, à leur vraie place. */
class BetesDeChaqueMonde {
  t = -9;
  L = [];
  st = { rentre: 0, sort: 0 };

  /* toutes les vraies maisons : genre de coupe, bête, lieu, habitants, « dedans ? », chambres, taille */
  les() {
    const t = souffleVivant.value;
    if (t - this.t < 2 && t >= this.t) return this.L;
    this.t = t;
    const L = (this.L = []),
      a = (k, q, p, E, d, u, s) => {
        if (p && E && E.length) L.push({ k, q, p, E, d, u, s });
      };
    if (vieDesSuricates.C) a('suri', 'suricate', vieDesSuricates.C.p, vieDesSuricates.C.S, e => e.st === 'in', [4, 6], 0.8);
    if (alliances.on && alliances.M && alliances.M.T.length)
      a('marmotte', 'marmotte', alliances.M.T[0].p, alliances.M.S, e => e.st === 'in', [3], 1.05);
    if (alliances.on && alliances.B) a('blaireau', 'blaireau', alliances.B.home, [alliances.B], e => e.st === 'in', [3], 1.9);
    if (savane.on) {
      if (savane.F) a('sable', 'fennec', savane.F.nid, [savane.F], e => e.st === 'dort', [1], 1.25);
      for (const j of savane.J) a('sable', 'gerboise', j.nid, [j], e => e.st === 'trou', [3], 0.55);
    }
    if (bushAustralien.on && bushAustralien.W)
      a('wombat', 'wombat', bushAustralien.W.nid, [bushAustralien.W], e => e.st === 'dort', [2], 2.1);
    if (grandAutomne.H) for (const b of grandAutomne.H.B) a('mulot', 'hamster', b.tr, [b], e => e.st === 'trou', [3], 0.62);
    return L;
  }
}
const betesDeChaqueMonde = new BetesDeChaqueMonde();
const MAQ = { suricate: 1, marmotte: 1, wombat: 1, fennec: 1 },
  MAN = { blaireau: 1, fennec: 1, gerboise: 1, wombat: 1, hamster: 1 };
Object.assign(SSQ, { hamster: ['#d8a058', '#fff4e0', 0.8, 0], blaireau: ['#8a8680', '#f8f4ec', 0.55, 0.3] });
Object.assign(UTTX, {
  ss_hamster: 'Le hamster dort sur ses provisions',
  ss_blaireau: 'Le blaireau dort sur son foin. Il le change souvent',
  ss_vide: 'Personne. Une famille a souvent plusieurs maisons'
});
const MADH = {
  suricate: 'Un suricate prend l’air',
  marmotte: 'Une marmotte, dehors',
  blaireau: 'Le blaireau est de sortie',
  fennec: 'Le fennec est sorti',
  gerboise: 'La gerboise est dehors',
  wombat: 'Le wombat est allé brouter',
  hamster: 'Le hamster court après ses provisions'
};

function maPres(p, r = 0.036) {
  let b = null;
  for (const m of betesDeChaqueMonde.les()) {
    const d = Sphere.distance(m.p, p);
    if (d < r) {
      r = d;
      b = m;
    }
  }
  return b;
}
/* le plan reçoit ses vrais habitants ; ailleurs, les grandes familles laissent un lit vide */
function maPlan(P) {
  const m = maPres(P.p, 0.008);
  P.V = [];
  if (!m || m.k !== P.k) {
    const v = P.B.find(b => MAQ[b.q] && b.k === 'dodo');
    if (v) {
      P.B = P.B.filter(b => !MAQ[b.q]);
      P.B.push({ k: 'vide', u: v.u });
    }
    return;
  }
  P.mai = m;
  P.ax = randT0(P.p).clone();
  P.B = P.B.filter(b => !(b.q && ['dodo', 'court'].includes(b.k)));
  const bl = P.B.find(b => b.k === 'blai');
  if (bl) bl.no = 1;
  const n = m.E.length;
  m.E.slice(0, 9).forEach((e, i) => {
    const u = m.u[i % m.u.length],
      c = P.N[u],
      k = Math.floor(i / m.u.length),
      N = Math.ceil(n / m.u.length),
      jeune = (e.sc || 1) < 0.85 && n > 1;
    const b = {
      k: 'vrai',
      e,
      i,
      u,
      x: N > 1 ? (k / (N - 1) - 0.5) * 0.24 : 0,
      s: m.s * (jeune ? 0.66 : 1),
      f: i & 1,
      ph: i,
      st: m.d(e) ? 'in' : 'out',
      bl
    };
    P.V.push(b);
    P.B.push(b);
  });
  if (m.q === 'fennec' || m.q === 'gerboise') P.B.push({ k: 'vide', u: m.q === 'fennec' ? 3 : 1 });
}
/* le chemin, de la porte à la chambre */
function maVoie(P, u, x) {
  const S = P.N.map((o, i) => i)
    .filter(i => !P.N[i].rx && P.N[i].y < sousLaTerre.sol(P.N[i].x) + 0.08)
    .sort((a, b) => Math.abs(P.N[a].x - x) - Math.abs(P.N[b].x - x));
  for (const s of S) {
    const F = new Map([[s, null]]),
      Q = [s];
    while (Q.length && !F.has(u)) {
      const a = Q.shift();
      P.E.forEach((e, i) => {
        for (const [p, q, d] of [
          [e.a, e.b, 1],
          [e.b, e.a, -1]
        ])
          if (p === a && !F.has(q)) {
            F.set(q, [i, d, p]);
            Q.push(q);
          }
      });
    }
    if (!F.get(u)) continue;
    const V = [];
    for (let c = u; F.get(c); c = F.get(c)[2]) V.unshift(F.get(c));
    return V;
  }
  return [];
}
const maX = (P, e) => {
  const d = _mt2.copy(e.p).sub(P.p);
  return d.dot(P.ax) / 0.05;
};
SSH.vide = (b, P, g, dt, now, h) => {
  const o = P.N[b.u];
  if (!o || !o.rx) return;
  g.strokeStyle = '#c8b060';
  g.lineWidth = 0.005;
  g.beginPath();
  for (let i = 0; i < 13; i++) {
    const x = o.x + (i - 6) * o.rx * 0.1,
      y = o.y + o.ry * 0.72 - (i % 3) * 0.006;
    g.moveTo(x - 0.022, y + 0.004 * (i % 2));
    g.quadraticCurveTo(x, y - 0.012, x + 0.022, y - 0.003 * (i % 3));
  }
  g.stroke();
  h('ss_vide', o.x, o.y, o.rx);
};
SSH.vrai = (b, P, g, dt, now, h) => {
  const m = P.mai,
    e = b.e,
    q = m.q,
    cle = 'vrai' + b.i,
    ded = m.d(e);
  if (b.bl) b.bl.no = 1;
  if ((b.st === 'in' && !ded) || (b.st === 'out' && ded)) {
    const v = maVoie(P, b.u, clamp(maX(P, e), -1.2, 1.2));
    b.V = ded ? v : v.map(([i, d]) => [i, -d]).reverse();
    b.j = 0;
    b.t = 0;
    b.va = ded ? 1 : -1;
    b.st = v.length ? 'va' : ded ? 'in' : 'out';
    if (v.length) betesDeChaqueMonde.st[ded ? 'rentre' : 'sort']++;
  }
  if (b.st === 'va' && b.va > 0 !== ded) {
    b.V = b.V.map(([i, d]) => [i, -d]).reverse();
    b.j = b.V.length - 1 - b.j;
    b.t = 1 - b.t;
    b.va = -b.va;
  }
  if (b.st === 'va') {
    const [i, d] = b.V[b.j],
      E = P.E[i],
      A = P.N[E.a],
      B = P.N[E.b];
    b.t += (dt * 0.24) / Math.max(0.12, Math.hypot(A.x - B.x, A.y - B.y));
    if (b.t >= 1) {
      b.t = 0;
      if (++b.j >= b.V.length) {
        b.st = b.va > 0 ? 'in' : 'out';
        if (b.va > 0 && sousLaTerre.on) sousLaTerre.noter('utretour', P.p);
      }
    }
    if (b.st === 'va') {
      const [x, y, a] = utLe(P, E, clamp(d > 0 ? b.t : 1 - b.t, 0, 1)),
        s = Math.min(b.s, 1.25),
        k = Math.max(0, E.w - 0.033 * s) * 0.8;
      ssTrotte(g, x, y + k, a + (d < 0 ? Math.PI : 0), s, q, now, 1);
      return h(cle, x, y, 0.08 * s);
    }
  }
  if (b.st === 'in') {
    const o = P.N[b.u],
      j = P.p.dot(directionDuSoleil) > 0,
      dort = ecosysteme.si === 3 || e.st === 'dort' || (MAN[q] ? j : !j);
    if (sousLaTerre.on && !P.vu) {
      P.vu = 1;
      sousLaTerre.noter('utmaison', P.p);
    }
    if (b.bl && dort) {
      b.bl.no = 0;
      return h(cle, o.x, o.y, 0.16);
    }
    const X = clamp((b.x * o.rx) / 0.2, -o.rx + 0.07 * b.s, o.rx - 0.07 * b.s),
      y =
        o.y +
        o.ry * Math.sqrt(Math.max(0.3, 1 - Math.pow(X / o.rx, 2) * 0.8)) -
        0.05 * b.s -
        0.012 -
        (n => (n > 2 ? 0.012 * (b.ph % 2) : 0))(P.V.length);
    if (dort) ssBoule(g, o.x + X, y, b.s, q, now, b.f, b.ph);
    else {
      const r = Math.sin(now * 0.35 + b.ph * 2.3);
      ssTrotte(
        g,
        o.x + X + 0.02 * r,
        y + 0.014 * b.s,
        b.f ? Math.PI : 0,
        Math.min(b.s, 1.6) * 0.86,
        q,
        now,
        Math.abs(Math.cos(now * 0.35 + b.ph * 2.3)) > 0.85
      );
    }
    return h(cle, o.x + X, y, 0.08 * b.s);
  }
  /* dehors : il passe au-dessus */
  const x = maX(P, e);
  if (Math.abs(x) > largeurDuDessous + 0.1 || Sphere.distance(e.p, P.p) > 0.1) return;
  b.xo = b.xo ?? x;
  const v = (x - b.xo) / Math.max(dt, 0.001);
  b.xo += (x - b.xo) * Math.min(1, dt * 6);
  b.d = Math.abs(v) > 0.01 ? Math.sign(v) : b.d || 1;
  const s = Math.min(b.s, 1.5);
  ssTrotte(g, b.xo, sousLaTerre.sol(b.xo) - 0.037 * s, b.d < 0 ? Math.PI : 0, s, q, now, Math.abs(v) > 0.02);
  h(cle, b.xo, sousLaTerre.sol(b.xo) - 0.04, 0.08 * s);
};
/* qui est-ce ? */
function maDit(k) {
  if (!k.startsWith('vrai')) return UTTX[k];
  const P = sousLaTerre.K,
    b = P.V[+k.slice(4)],
    q = P.mai.q,
    i = memoireDePlanete.on && memoireDePlanete.P.get(b.e.p),
    n = i && i.me && i.me.n;
  return (
    (n ? n + '. ' : '') +
    (b.st === 'va'
      ? b.va > 0
        ? 'Quelqu’un rentre à la maison'
        : 'Quelqu’un sort prendre l’air'
      : b.st === 'out'
        ? MADH[q]
        : UTTX['ss_' + q])
  );
}
