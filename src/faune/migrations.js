const VJC = SUR_TELEPHONE ? { nid: 3, mon: 34 } : { nid: 5, mon: 70 };
const _va = new V3(),
  _vb = new V3(),
  _vc = new V3(),
  _vd = new V3();
const vjNid = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.062, 0.115, 0.32, 10), '#8a6d4c', Forme.placeSimple(0, -0.06, 0)],
      [Forme.cylindre(0.066, 0.062, 0.02, 10), '#6f5539', Forme.placeSimple(0, 0.106, 0)],
      [Forme.cylindre(0.05, 0.05, 0.006, 10), '#5a432c', Forme.placeSimple(0, 0.117, 0)]
    ]),
    6,
    0.006
  ),
  vjOeuf = Forme.enNombre(Forme.assembler([[Forme.sphere(0.026, 8, 7), '#fbf6ea', Forme.placeSimple(0, 0.137, 0, 0.85, 0.8, 1.15)]]), 6);
const vjPou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.04, 9, 7), '#b9b4b0', Forme.placeSimple(0, 0.075, 0, 0.9, 0.95, 1.15)],
    [Forme.cylindre(0.012, 0.014, 0.05, 5), '#c4bfba', Forme.placeSimple(0, 0.118, 0.03, 1, 1, 1, 0.35)],
    [Forme.sphere(0.021, 8, 6), '#cfcac5', Forme.placeSimple(0, 0.148, 0.042)],
    [Forme.cone(0.008, 0.03, 5), '#55494a', Forme.placeSimple(0, 0.143, 0.07, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.005, 0.005, 0.06, 4), '#8d7f80', Forme.placeSimple(0.014, 0.025, 0)],
    [Forme.cylindre(0.005, 0.005, 0.06, 4), '#8d7f80', Forme.placeSimple(-0.014, 0.025, 0)],
    ...[1, -1].map(k => [Forme.sphere(0.0042, 5, 4), '#1a1a1a', Forme.placeSimple(k * 0.016, 0.153, 0.054)])
  ]),
  8,
  0.005
);
const vjAil = k => {
  const d = (r, sx, sz, c, x, z, h, a = 0) => [Forme.cylindre(r, r, h, 9), c, Forme.placeSimple(k * x, 0, z, sx, 1, sz, 0, k * a)];
  return Forme.enNombre(
    Forme.assembler([
      d(0.036, 1.2, 0.72, '#1d1512', 0.04, 0.014, 0.003, 0.35),
      d(0.029, 1.2, 0.68, '#ea741c', 0.038, 0.013, 0.0045, 0.35),
      d(0.028, 1, 0.95, '#1d1512', 0.026, -0.024, 0.003),
      d(0.0225, 1, 0.95, '#f39a38', 0.025, -0.023, 0.0045),
      ...[
        [0.071, 0.036],
        [0.077, 0.024],
        [0.049, -0.034]
      ].map(q => [Forme.sphere(0.0032, 5, 4), '#fff6e6', Forme.placeSimple(k * q[0], 0.001, q[1])]),
      [Forme.sphere(0.007, 6, 5), '#1d1512', Forme.placeSimple(0, 0.002, 0, 0.7, 0.7, 4.2)]
    ]),
    VJC.mon
  );
};
const vjML = [vjAil(1), vjAil(-1)],
  vjAll = [vjNid, vjOeuf, vjPou, ...vjML];

const vjJour = p => p.dot(directionDuSoleil) > 0.08;

function departDesMigrations() {
  naissances.recommencer();
  if (!savaneEtLagune.on) return;
  naissances.on = 1;
  const F = savaneEtLagune.F,
    G = savaneEtLagune.G;
  if (F) Object.assign(F, { ete: F.c.clone(), ici: 'ete', P: [], N: null, an: 0 });
  if (G) {
    Object.assign(G, { ici: 'ete', mem: [], gen: 0 });
    G.cE = G.c;
    if (G.S) G.S.app = 0;
    /* une planète sur deux : la naissance est pour ce printemps */ if (G.S && Math.random() < 0.5) {
      G.S.petit = false;
      G.S.sc = 0.98;
      G.S = null;
    }
  }
}

/* un chemin à pied sec, de proche en proche sur le maillage */
function vjChemin(a, b) {
  mtGraph();
  const pa = new Int32Array(NU).fill(-1),
    Q = new Int32Array(NU),
    s = ocean.caseDuRelief(a),
    z = ocean.caseDuRelief(b);
  let h = 0,
    n = 0;
  pa[z] = z;
  Q[n++] = z;
  while (h < n) {
    const u = Q[h++];
    if (u === s) break;
    for (let k = 0; k < 6; k++) {
      const j = mtNb[u * 6 + k];
      if (j < 0 || pa[j] >= 0) continue;
      if (j !== s && !Planete.convientAuxElephants(Planete.directionDuPoint(j, _vd))) continue;
      pa[j] = u;
      Q[n++] = j;
    }
  }
  if (pa[s] < 0) return null;
  const P = [];
  let l = a.clone(),
    t = 0;
  for (let u = pa[s], g = 0; g < 4000; g++) {
    const v = Planete.directionDuPoint(u, new V3());
    if (Sphere.distance(l, v) > 0.12 || u === z) {
      P.push(v);
      l = v;
    }
    if (u === z) break;
    u = pa[u];
  }
  return P;
}

/* ---------- les éléphants ---------- */

/* ---------- les flamants ---------- */

function vjLoin(c) {
  let b = null,
    bs = -9;
  for (let i = 0; i < 6; i++) {
    const q = svLagune(null);
    if (!q) continue;
    const d = Sphere.distance(q, c),
      s = Math.min(d, 1.8) - Math.abs(q.y) * 0.6;
    if (d > 0.5 && s > bs) {
      bs = s;
      b = q;
    }
  }
  return b;
}
/* le grand vol : chacun décolle à son tour, trouve sa place dans le V, et la rend à l'arrivée */
function vjPart(F, to, w) {
  F.st = 'migre';
  F.t = 0;
  F.u = 0;
  F.a = F.c.clone();
  F.b = to.clone();
  F.L = Sphere.distance(F.a, F.b);
  F.vers = w;
  const o = pick(F.M).p;
  F.M.forEach((m, i) => {
    m.f = m.p.clone();
    m.dl = Sphere.distance(m.p, o) * 16 + rnd(0, 0.5);
    m.st = 'vole';
    m.k9 = 0;
    m.y0 = m.y;
    m.dest = Sphere.autourDe(F.b, 0.1, convientALaLagune, 40) || F.b.clone();
    m.y1 = svEau(m.dest);
    m.sol = 1;
    m.kf = 0;
  });
  Sons.bruit('flamant', F.c);
  naissances.noter(
    w === 'hiv' ? 'flampart' : 'flamretour',
    F.c,
    w === 'hiv' ? '🧭 Les flamants partent vers des eaux plus douces' : '🧭 Les flamants rentrent à la lagune'
  );
}
function vjVol(F, dt) {
  F.t += 2 * dt;
  /* svFlam décompte */ const M = F.M,
    L = F.L,
    dec = Math.max(0, F.t - 2.5);
  F.u = Math.min(1, F.u + ((dt * 0.034) / L) * Math.min(1, dec / 6));
  _va.crossVectors(F.a, F.b).normalize();
  const pos = (u, o) => o.copy(F.a).applyAxisAngle(_va, clamp(u, -0.2, 1.2) * L);
  let fini = 0;
  const nc = Math.ceil(M.length / 11);
  M.forEach((m, i) => {
    if (F.t < m.dl) return;
    if (m.sol) {
      m.sol = 0;
      if (i % 4 === 0) Sons.bruit('flap', m.p);
    }
    m.k9 = Math.min(1, m.k9 + dt / 6);
    const j = i % 11,
      c = Math.floor(i / 11),
      r = Math.ceil(j / 2),
      g = j % 2 ? 1 : -1,
      bk = (r * 0.028 + c * 0.2) / L;
    pos(F.u * (1 + ((nc - 1) * 0.2) / L) - bk, _vb);
    _vc.crossVectors(_vb, _va).normalize();
    _vb.addScaledVector(_va, g * r * 0.034 + 0.004 * Math.sin(F.t * 0.9 + i)).normalize();
    const reste = (1 - F.u) * L;
    if (reste < 0.16 + c * 0.02) m.kf = Math.min(1, m.kf + dt / 7);
    const k = enDouceur(m.k9),
      q = enDouceur(m.kf);
    _vd.copy(m.f).lerp(_vb, k).lerp(m.dest, q).normalize();
    _oa.copy(_vd).sub(m.p);
    _oa.addScaledVector(m.p, -m.p.dot(_oa));
    if (_oa.lengthSq() > 1e-12)
      m.h
        .lerp(_oa.normalize(), Math.min(1, dt * 4))
        .addScaledVector(m.p, -m.p.dot(m.h))
        .normalize();
    m.p.copy(_vd);
    const cr = Math.max(R + 1.15, Planete.rayonDuSol(m.p) + 0.55) + 0.05 * Math.sin(F.t * 0.8 + i),
      y = lerp(lerp(m.y0, cr, k), m.y1, q);
    m.y = Math.max(m.y + (y - m.y) * Math.min(1, dt * 3), Planete.rayonDuSol(m.p) + 0.03);
    if (m.kf >= 1 && F.u >= 1) fini++;
  });
  if (F.u > 0.5 && !F.vv) {
    F.vv = 1;
    naissances.noter('envolee', M[0].p);
  }
  if (Math.random() < dt * 0.25) Sons.bruit('flamant', M[0].p);
  F.c.copy(M[0].p);
  if (fini === M.length || F.t > L / 0.034 + 60) {
    F.c.copy(F.b);
    F.vv = 0;
    F.ici = F.vers;
    F.st = 'filtre';
    F.t = rnd(25, 40);
    F.n = 0;
    for (const m of M) {
      m.st = 'eau';
      m.p.copy(m.dest);
      m.y = m.y1;
      m.tg = null;
      m.t = rnd(2, 9);
      m.dl = null;
    }
    /* tous n'arrivent pas */ vjTri(F, 1);
  }
}
function vjTri(F, fo) {
  if (F.M.length > SVC.fl && (fo || F.c.dot(contemplation.vc) < 0.8)) {
    F.M.splice(0, F.M.length - SVC.fl);
    F.M.forEach((m, i) => {
      m.i = i;
    });
  }
}

function vjNids(F, dt) {
  const ecl = ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.7);
  for (const n of F.N) {
    n.t += dt;
    if (n.fini) {
      n.k -= dt * 0.006;
      continue;
    }
    const s = n.a;
    if (!s) continue;
    if (n.k < 1) {
      if (s.la) n.k = Math.min(1, n.k + dt / 24);
    } else if (!n.oeuf && !n.po) {
      n.oeuf = 1;
      naissances.noter('oeuf', n.p);
    }
    /* la relève : l'autre parent vient, attend, prend la place */
    if (n.oeuf && !Horloge.faitNuit(n.p) && (n.tr -= dt) <= 0 && !n.b.nid) {
      n.b.nid = n;
      n.b.att = 1;
      n.b.la = 0;
    }
    if (n.b.nid && n.b.la) {
      const x = n.a;
      n.a = n.b;
      n.b = x;
      n.a.att = 0;
      n.a.la = 0;
      x.nid = null;
      x.cv = 0;
      x.tg = null;
      x.t = 0;
      n.tr = rnd(30, 50);
      naissances.noter('releveflam', n.p);
    }
    if (n.oeuf && ecl && Math.random() < dt * 0.07 && F.P.length < 8) {
      n.oeuf = 0;
      n.po = { p: n.p.clone(), h: Sphere.capAuHasard(n.p), n, t: 0, g: 0, ph: rnd(0, 9), i: F.P.length };
      F.P.push(n.po);
      naissances.noter('eclosion', n.p);
      Sons.bruit('pepie', n.p);
    }
    if (n.po && n.po.n === n) {
      if ((n.po.t += dt) > 34 && !Horloge.faitNuit(n.p)) {
        n.po.n = null;
        n.fini = 1;
        for (const x of [n.a, n.b]) {
          x.nid = null;
          x.cv = 0;
          x.tg = null;
          x.t = 0;
          x.att = 0;
        }
      } else if (n.po.t > 9 && !n.lait) {
        n.lait = 1;
        naissances.noter('lait', n.p);
      }
    }
  }
  if (F.st === 'filtre') for (const m of F.M) if (!m.nid && m.tg && F.N.some(n => !n.fini && n.p.dot(m.tg) > Math.cos(0.034))) m.tg = null;
  if (F.N.every(n => n.fini) && !F.cre) {
    F.cre = 1;
    naissances.noter('creche', F.nc);
  }
  if (F.N.every(n => n.k <= 0)) {
    F.N = null;
    F.cre = 0;
  }
}

/* la crèche : des petits qui se serrent, deux grands qui gardent (cohésion, écart, alignement sur les gardiennes) */
function vjPous(F, dt) {
  const P = F.P,
    L = P.filter(p => !p.n),
    nuit = Horloge.faitNuit(F.c),
    M = F.M;
  for (const p of P) p.g = Math.min(1, p.g + dt / 230);
  if (!L.length) return;
  if (!F.cr) F.cr = F.nc.clone();
  if (!nuit && (!F.crt || (F.crw = (F.crw || 0) - dt) <= 0)) {
    F.crw = rnd(12, 24);
    F.crt = Sphere.autourDe(F.c, 0.085, convientALaLagune, 20) || F.c.clone();
  }
  if (F.crt && !nuit) {
    const d = Sphere.distance(F.cr, F.crt);
    if (d > 0.003) {
      _va.copy(F.crt).sub(F.cr).normalize();
      _vb
        .copy(F.cr)
        .addScaledVector(_va, 0.0045 * dt)
        .normalize();
      if (convientALaLagune(_vb)) F.cr.copy(_vb);
      else F.crt = null;
    }
  }
  const g = M.filter(m => !m.nid).slice(-2);
  g.forEach((m, i) => {
    if (F.st === 'filtre' && Sphere.distance(m.p, F.cr) > 0.035) {
      m.tg = Sphere.decaler(F.cr, 0.026, i * Math.PI + 1, new V3());
      m.t = 5;
    }
  });
  if (F.st === 'filtre')
    for (const m of M)
      if (!m.nid && !g.includes(m) && m.tg && m.tg.dot(F.cr) > Math.cos(0.05)) m.tg = null; /* on leur laisse de la place */
  for (const p of L) {
    p.moving = 0;
    _va.set(0, 0, 0);
    let n = 0;
    for (const o of L) {
      if (o === p) continue;
      const d = p.p.distanceTo(o.p);
      if (d < 0.017 && d > 1e-6) _va.addScaledVector(_vb.copy(p.p).sub(o.p), ((0.017 - d) / d) * 60);
    }
    const d = Sphere.distance(p.p, F.cr);
    if (d > (nuit ? 0.012 : 0.022)) _va.addScaledVector(_vb.copy(F.cr).sub(p.p).normalize(), 0.9 + d * 6);
    else if (!nuit) {
      p.a = (p.a ?? rnd(0, TAU)) + rnd(-2, 2) * dt;
      _va.addScaledVector(Sphere.decaler(p.p, 0.01, p.a, _vb).sub(p.p).normalize(), 0.35);
    }
    if (p.peur > 0) {
      p.peur -= dt;
      _va.addScaledVector(_vb.copy(p.p).sub(p.pf).normalize(), 3);
    }
    const l = _va.length();
    if (l > 0.15) {
      const v = Math.min(l, 1.2) * 0.0085 * (p.peur > 0 ? 3 : 1) * dt;
      _vb
        .copy(p.p)
        .addScaledVector(_va.multiplyScalar(1 / l), v)
        .normalize();
      if (convientALaLagune(_vb)) {
        Animal.orienter(p, _vc.copy(p.p).addScaledVector(_va, 0.1), Math.min(1, dt * 5));
        p.p.copy(_vb);
        p.moving = 1;
      }
    }
  }
  /* à l'automne, ils volent : les voilà flamants, encore gris */
  if (P.every(p => p.g > 0.85) && ecosysteme.si >= 2 && !nuit && F.st === 'filtre' && !F.N) {
    for (const p of P)
      M.push(
        Animal.naitreOiseau(
          p.p,
          0,
          { i: M.length, st: 'eau', k: 0.05, s: 0.82, th: rnd(0, TAU), om: rnd(0.9, 1.12) * 2.1, nk: 0, w: 0, tg: null, t: rnd(1, 6) },
          Flamant
        )
      );
    naissances.noter('envoljeune', F.cr);
    F.P = [];
    F.cr = F.crt = null;
  }
}

/* ---------- les baleines : l'hiver au chaud pour naître, l'été au froid pour manger ---------- */

function vjBaleines() {
  for (const w of contemplation.whales)
    if (
      !w.mere &&
      w.id === 0 &&
      ecosysteme.si === 3 &&
      ecosysteme.f > 0.3 &&
      w.ou === 'chaud' &&
      !w.mg &&
      !w.fi &&
      w.st === 'swim' &&
      w.an !== ecosysteme.year &&
      contemplation.whales.length < 3
    ) {
      w.an = ecosysteme.year;
      contemplation.whales.push(
        new Baleine({ p: w.p.clone(), h: w.h.clone(), st: 'swim', t: 0, r: R - 0.5, pitch: 0, roll: 0, id: 2, mere: w, sc: 0.36 })
      );
      naissances.noter('veau', w.p, '🐋 Un baleineau est né');
    }
  if (contemplation.whales.some(w => w.fini)) {
    const w = contemplation.whales.find(w => w.fini);
    contemplation.whales = contemplation.whales.filter(w => !w.fini);
    naissances.noter('aularge', w.p);
  }
}

/* ---------- les monarques : aucun ne fait tout le voyage, et tous connaissent la route ---------- */
const vjBois = c => {
  let b = null,
    bs = -9;
  for (const t of arbres) {
    if (t.dead || t.amt < 1.8 || z7Big(t)) continue;
    const d = Sphere.distance(t.p, c);
    if (d < 0.55 || d > 1.6) continue;
    const n = arbres.filter(o => o !== t && !o.dead && o.p.dot(t.p) > Math.cos(0.12)).length,
      s =
        Math.min(n, 6) -
        2 * arbres.filter(o => o !== t && !o.dead && o.p.dot(t.p) > Math.cos(0.05)).length +
        Math.random() * 2 -
        Math.abs(t.p.y) * 3;
    if (s > bs) {
      bs = s;
      b = t;
    }
  }
  return b;
};

/* ---------- le petit de l'orque s'entraîne ---------- */

/* ---------- la mer se vide, la mer se remplit ---------- */

/* ---------- le drongo, quand le danger est vrai ---------- */

function vieDesMigrations(dt) {
  if (!naissances.on || relief.play) return;
  naissances.c += dt;
  naissances.vivreElephants(dt);
  vjBaleines();
  naissances.vivreMontagne(dt);
  naissances.fous();
  naissances.guetter(dt);
  const K = ocean.K;
  if (K && K.M[3]) K.M[3].z = Math.min(0.74, 0.5 + naissances.c / 4200);
}

/* ---------- le dessin ---------- */
function dessinDesMigrations(rdt, now) {
  for (const m of vjAll) m.count = 0;
  if (!naissances.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Regard.cone(0.85),
    see = p => p.dot(vc) > cv,
    F = savaneEtLagune.F;
  if (F && F.N)
    for (const n of F.N)
      if (see(n.p) && n.k > 0.02) {
        Dessin.repereEn(n.p, n.h, R - 0.04 - 0.13 * (1 - Math.min(1, n.k)), 1.25);
        Dessin.ajouter(vjNid, _zM);
        if (n.oeuf && !(n.a && n.a.cv)) Dessin.ajouter(vjOeuf, _zM);
      }
  if (F && F.P)
    for (const p of F.P) {
      if (!see(p.p)) {
        p.vp = null;
        continue;
      }
      if (!p.vp) p.vp = p.p.clone();
      else Dessin.suivreLeSol(p.vp, p.p, Math.min(1, rdt * 8));
      const s = (p.n ? 0.8 * Math.min(1, 0.5 + p.t / 12) : 1) * (1.35 + 1.15 * p.g),
        nu = Horloge.faitNuit(p.p),
        y = p.n ? R + 0.115 : Math.max(svEau(p.p), R - 0.035 * s) - 0.01;
      /* dans l'eau trop profonde, ils nagent */ p.w = (p.w || 0) + (p.moving ? rdt * 11 : 0);
      Dessin.repereEn(
        p.vp,
        Dessin.tourDeFace(p.vp, p.h),
        y + (p.moving ? 0.012 * Math.abs(Math.sin(p.w)) : nu ? -0.03 * s : 0),
        s,
        p.moving ? 0.06 * Math.sin(p.w) : Math.sin(now * 0.6 + p.ph) > 0.55 && !nu ? 0.45 : 0,
        p.moving ? 0.1 * Math.sin(p.w) : 0
      );
      Dessin.ajouter(vjPou, _zM);
    }
  const N = naissances.m;
  if (N)
    for (const b of N.B) {
      if (!see(b.p) || !b.y) continue;
      const gr = N.st === 'grappe',
        at = !gr && N.t < b.dl,
        fa = gr
          ? b.k > 0.02
            ? 0.2 + 0.9 * Math.sin(now * 12 + b.ph)
            : N.p.dot(directionDuSoleil) > 0.45
              ? 1.15 - 0.75 * Math.max(0, Math.sin(now * 0.7 + b.ph + b.dx))
              : 1.38
          : at
            ? 1 - 0.7 * Math.sin(now * 1.3 + b.ph)
            : Math.sin(now * 0.9 + b.ph) > 0.5
              ? 0.25
              : 0.25 + 0.95 * Math.sin(now * 13 + b.ph),
        s = 1.45;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        b.y || Planete.rayonDuSol(b.p) + 0.05,
        s,
        gr && b.k < 0.02 ? -0.9 : 0,
        0.15 * Math.sin(now * 2 + b.ph)
      );
      _sH.copy(_zM);
      for (const i of [0, 1]) {
        Dessin.attacher(_sW, _sH, 0, 0, 0, 0, 0, (i ? -1 : 1) * fa);
        Dessin.ajouter(vjML[i], _sW);
      }
    }
  for (const m of vjAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

/* ---------- la balade, les mots, le menu ---------- */
