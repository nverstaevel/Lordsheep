/* ================= v253 : quatre bois =================
   Des bambous là où il fait chaud et humide ; des érables qui brûlent en automne ; des pins parasols penchés sur la mer ; une hêtraie haute et claire. Chaque climat a sa forêt. */
class QuatreBois extends Systeme {
  on = 1;
  i = 0;
  S = [];
  C = null;
  fait = 0;
  st = {};
  vu = {};
  M = {};

  constructor() {
    super('PLB');
  }

  recommencer() {
    Object.assign(this, { i: 0, S: [], C: null, fait: 0, rn: null, st: {}, vu: {} });
  }

  vivre(dt) {
    if (!this.on || relief.play || !memoireDePlanete.on) return;
    if (!this.fait) return this.chercher();
    for (const s of this.S) {
      if (!s.I && s.p.dot(contemplation.vc) > 0.6) {
        plPlante(s);
        return;
      }
      if (s.I && s.I.length && s.p.dot(contemplation.vc) > 0.994 && positionDeVue.d < 16 && (s.t = (s.t || 0) + dt) > 5) {
        s.t = -200;
        this.noter('pl' + s.k, s.p);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of plAll) m.count = 0;
    if (!this.on || relief.play || positionDeVue.d > 60) return;
    for (const s of this.vus()) {
      const D = PLD[s.k],
        loin = positionDeVue.d > 24;
      for (const o of s.I) {
        const g = Planete.rayonDuSol(o.p),
          u =
            D.w *
            (Math.sin(now * (s.k === 'bambou' ? 0.9 : 1.2) + o.ph + o.p.x * 40) + 0.5 * Math.sin(now * 2.3 + o.ph * 2)) *
            (0.6 + (orages.s || 0));
        if (Regard.estCache(o.p)) continue;
        if (loin && s.k === 'bambou' && o.ph > 5) continue;
        Dessin.repereEn(o.p, o.h, g - 0.012, o.s, u, u * 0.6);
        _plM.copy(_zM);
        D.m.forEach((m, j) => {
          if (j) {
            const v = plVol(o.d);
            if (v < 0.06) return;
            _plM.multiply(_plE.makeTranslation(0, 0.22 * (1 - v), 0)).scale(_pl2.set(v, v, v));
          }
          Dessin.ajouter(m, _plM, j ? plCou(D.c, o.d, _plC) : null);
        });
      }
    }
    for (const m of plAll)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    for (const s of this.vus())
      for (const o of s.I)
        if (s.k !== 'bambou' || o.ph < 2)
          L.push({ k: 'arbre', p: o.p, o, t: s.k === 'erable' && ecosysteme.si === 2 ? 'Un érable, au plus rouge de l’année' : PLT_[s.k] });
  }

  signaler(L) {
    for (const s of this.S) L.push({ k: 'foret', p: s.p, d: 13.8, w: s.k === 'erable' && ecosysteme.si === 2 ? 6 : 1.2 });
  }

  noter(k, p, d = 200) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.96 || positionDeVue.d > 21 || this.vu[k] > caracteres.t - d) return;
    this.vu[k] = caracteres.t;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* où : on parcourt la planète petit à petit, chaque bois note les lieux à sa façon */
  chercher() {
    const rn = this.rn || (this.rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 253)),
      C = this.C || (this.C = { bambou: [], erable: [], pin: [], hetre: [] });
    for (let j = 0; j < 24 && this.i < 1500; j++, this.i++) {
      const y = 1 - (2 * (this.i + 0.5)) / 1500,
        r = Math.sqrt(1 - y * y),
        a = this.i * 2.39996323,
        q = _pl1.set(Math.cos(a) * r, y, Math.sin(a) * r);
      if (!Planete.convientAuxArbres(q) || Math.abs(y) > 0.82) continue;
      let sec = 0,
        mer = 0,
        ok = 0;
      for (let k = 0; k < 8; k++) {
        const o = Sphere.decaler(q, 0.07, k * 0.785, _pl2),
          h = Planete.altitude(o);
        if (Planete.convientAuxArbres(o)) ok++;
        if (h < -0.012) mer++;
        if (Planete.estDesert(o)) sec++;
      }
      if (ok < 4 || sec) continue;
      if (
        [
          bushAustralien.on && bushAustralien.c,
          jungle.on && jungle.c,
          savaneEtLagune.on && savaneEtLagune.G && savaneEtLagune.G.c,
          grandEte.c
        ].some(c => c && c.dot && Sphere.distance(c, q) < 0.2)
      )
        continue;
      let na = 0;
      for (const t of arbres) if (!t.dead && t.p.dot(q) > 0.996) na++;
      const s = -na * 0.7 + rn() * 1.5,
        lat = Math.abs(y);
      if (ok > 6) {
        if (lat < 0.4) C.bambou.push([s + 1.2 - lat * 2, q.clone()]);
        if (lat > 0.3 && lat < 0.72) {
          C.erable.push([s + 0.4, q.clone()]);
          C.hetre.push([s + 0.2, q.clone()]);
        }
      }
      if (mer >= 1 && mer <= 4 && lat < 0.6) C.pin.push([s + 1, q.clone()]);
    }
    if (this.i >= 1500 && !this.fait) {
      this.fait = 1;
      for (const [k, n] of [
        ['bambou', 2],
        ['pin', 2],
        ['erable', 2],
        ['hetre', 2]
      ]) {
        let m = 0;
        for (const [, p] of C[k].sort((a, b) => b[0] - a[0])) {
          if (m >= n) break;
          if (this.S.some(s => Sphere.distance(s.p, p) < 0.3)) continue;
          this.S.push({ k, p, I: null, ph: rn() * 9 });
          m++;
        }
      }
      this.C = null;
    }
  }

  vus() {
    return this.S.filter(s => s.I && s.p.dot(contemplation.vc) > 0.72);
  }
}
const quatreBois = new QuatreBois();
const PLBK = SUR_TELEPHONE ? 0.6 : 1,
  _pl1 = new V3(),
  _pl2 = new V3(),
  _pl3 = new V3(),
  _plC = new THREE.Color(),
  _plD = new THREE.Color(),
  _plM = new THREE.Matrix4(),
  pourCeBois = n => Math.max(2, Math.round(n * PLBK));

const plBam = Forme.enNombreAvecContour(
  Forme.assembler([
    ...Array.from({ length: 7 }, (_, i) => [
      Forme.cylindre(0.0135 - 0.001 * i, 0.0145 - 0.001 * i, 0.2, 7),
      i % 2 ? '#8fbf4e' : '#9ccb58',
      Forme.place(0.002 * i * i * 0.5, 0.1 + 0.2 * i, 0, 1, 1, 1, 0, 0, -0.012 * i)
    ]),
    ...Array.from({ length: 6 }, (_, i) => [
      Forme.cylindre(0.017 - 0.001 * i, 0.017 - 0.001 * i, 0.012, 7),
      '#6d9a3a',
      Forme.place(0.001 * i * i, 0.2 + 0.2 * i, 0)
    ]),
    ...Array.from({ length: 16 }, (_, i) => {
      const y = 0.62 + 0.05 * i,
        a = i * 2.4,
        l = 0.13;
      return [
        Forme.cone(0.016, l * 1.25, 4),
        i % 3 ? '#79b545' : '#a5d765',
        Forme.place(
          Math.cos(a) * l * 0.62 + 0.002 * i,
          y - 0.02,
          Math.sin(a) * l * 0.62,
          0.5,
          1,
          1,
          Math.sin(a) * 1.95,
          0,
          -Math.cos(a) * 1.95
        )
      ];
    })
  ]),
  pourCeBois(46),
  0.0035
);
const plEraT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.036, 0.058, 0.52, 8), '#7a5c4c', Forme.place(0, 0.26, 0)],
      Forme.branche(Forme.point(0, 0.42, 0), Forme.point(0.17, 0.68, 0.05), 0.022, 0.011, '#7a5c4c'),
      Forme.branche(Forme.point(0, 0.4, 0), Forme.point(-0.15, 0.66, -0.07), 0.02, 0.01, '#7a5c4c'),
      Forme.branche(Forme.point(0, 0.48, 0), Forme.point(0.01, 0.8, -0.02), 0.026, 0.01, '#7a5c4c')
    ]),
    pourCeBois(16),
    0.008
  ),
  plEraC = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.IcosahedronGeometry(0.23, 1), '#ffffff', Forme.place(0, 0.94, 0, 1.05, 0.86, 1.05)],
      [new THREE.IcosahedronGeometry(0.17, 1), '#f1f1f1', Forme.place(0.21, 0.76, 0.06, 1, 0.8, 1)],
      [new THREE.IcosahedronGeometry(0.165, 1), '#e8e8e8', Forme.place(-0.19, 0.75, -0.09, 1, 0.8, 1)],
      [new THREE.IcosahedronGeometry(0.14, 1), '#f6f6f6', Forme.place(-0.03, 0.73, 0.2, 1, 0.8, 1)],
      [new THREE.IcosahedronGeometry(0.13, 1), '#e4e4e4', Forme.place(0.06, 0.72, -0.2, 1, 0.8, 1)]
    ]),
    pourCeBois(16),
    0.009
  );
const plPin = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, -0.02, 0), Forme.point(0.07, 0.38, 0), 0.05, 0.036, '#a0694a'),
    Forme.branche(Forme.point(0.07, 0.38, 0), Forme.point(0.1, 0.86, 0.01), 0.036, 0.026, '#b07452'),
    Forme.branche(Forme.point(0.09, 0.66, 0), Forme.point(0.29, 0.9, 0.05), 0.018, 0.01, '#a0694a'),
    Forme.branche(Forme.point(0.09, 0.7, 0), Forme.point(-0.12, 0.92, -0.06), 0.018, 0.01, '#a0694a'),
    [Forme.sphere(0.29, 12, 7), '#3f7d4d', Forme.place(0.1, 0.97, 0, 1.15, 0.3, 1.05)],
    [Forme.sphere(0.18, 10, 6), '#4f9259', Forme.place(0.3, 0.94, 0.06, 1, 0.36, 1)],
    [Forme.sphere(0.17, 10, 6), '#37704a', Forme.place(-0.13, 0.95, -0.07, 1, 0.36, 1)],
    [Forme.sphere(0.2, 10, 6), '#5aa064', Forme.place(0.08, 1.03, 0.03, 1, 0.3, 0.9)]
  ]),
  pourCeBois(14),
  0.009
);
const plHeT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.032, 0.056, 0.86, 9), '#b3aca4', Forme.place(0, 0.43, 0)],
      ...[
        [0.13, 0.98, 0.05],
        [-0.12, 1, -0.05],
        [0.02, 1.04, -0.12],
        [-0.03, 1.02, 0.12]
      ].map(([x, y, z]) => Forme.branche(Forme.point(0, 0.74, 0), Forme.point(x, y, z), 0.019, 0.009, '#a69f98')),
      [Forme.sphere(0.02, 6, 4), '#8d867f', Forme.place(0.044, 0.42, 0.012, 0.5, 1, 1)]
    ]),
    pourCeBois(18),
    0.008
  ),
  plHeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.IcosahedronGeometry(0.25, 1), '#ffffff', Forme.place(0, 1.2, 0, 1, 0.9, 1)],
      [new THREE.IcosahedronGeometry(0.17, 1), '#eeeeee', Forme.place(0.18, 1.05, 0.07, 1, 0.75, 1)],
      [new THREE.IcosahedronGeometry(0.17, 1), '#e6e6e6', Forme.place(-0.17, 1.07, -0.07, 1, 0.75, 1)],
      [new THREE.IcosahedronGeometry(0.14, 1), '#f4f4f4', Forme.place(0.02, 1.03, -0.18, 1, 0.75, 1)]
    ]),
    pourCeBois(18),
    0.009
  );
const plAll = [plBam, plEraT, plEraC, plPin, plHeT, plHeC];
const PLD = {
  bambou: { n: 46, r: 0.062, e: 0.0058, s: [0.75, 1.25], m: [plBam], w: 0.05 },
  erable: {
    n: 11,
    r: 0.085,
    e: 0.034,
    s: [0.85, 1.35],
    m: [plEraT, plEraC],
    w: 0.012,
    c: ['#8ecb4c', '#5fa03a', '#e8542c', '#8a5a40'],
    t: 0.005
  },
  pin: { n: 8, r: 0.08, e: 0.042, s: [0.9, 1.35], m: [plPin], w: 0.008, t: 0.005 },
  hetre: {
    n: 13,
    r: 0.088,
    e: 0.032,
    s: [0.95, 1.4],
    m: [plHeT, plHeC],
    w: 0.012,
    c: ['#b2e06a', '#5c9f46', '#d99a3e', '#94643e'],
    t: 0.005
  }
};

function plPlante(s) {
  const D = PLD[s.k],
    rn = hasardSeme(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + Math.floor(s.p.x * 9999)),
    I = (s.I = []),
    N = pourCeBois(D.n),
    an = Math.min(1, 0.55 + 0.05 * ((memoireDePlanete.m && memoireDePlanete.m.an) || 1));
  for (let g = 0; g < N * 9 && I.length < N * an; g++) {
    const p = Sphere.decaler(s.p, D.r * Math.sqrt(rn()), rn() * TAU, new V3());
    if (!Planete.convientAuxArbres(p) || I.some(o => Sphere.distance(o.p, p) < D.e) || !Planete.estDegage(p, D.e * 0.9 + 0.01)) continue;
    I.push({
      p,
      h: s.k === 'pin' ? plMer(p, rn) : Sphere.capTire(p, rn),
      s: D.s[0] + (D.s[1] - D.s[0]) * rn(),
      ph: rn() * 9,
      d: rn() * 0.16 - 0.08
    });
  }
}
/* le pin se penche vers le large */
function plMer(p, rn) {
  let b = null,
    m = 9;
  for (let i = 0; i < 12; i++) {
    const h = Planete.altitude(Sphere.decaler(p, 0.06, i * 0.524, _pl2));
    if (h < m) {
      m = h;
      b = i;
    }
  }
  const d = _pl2.copy(Sphere.decaler(p, 0.06, b * 0.524, _pl3)).sub(p);
  const x = new V3().crossVectors(d, p).normalize();
  return x.applyAxisAngle(p, (rn() - 0.5) * 0.5);
}
const plCou = (c, d, out) => {
  const s = ecosysteme.si,
    f = clamp(ecosysteme.f + d, 0, 1);
  out.set(c[0]);
  if (s === 0) out.lerp(_plD.set(c[1]), Sphere.adoucir(0.5, 1, f));
  else if (s === 1) out.set(c[1]);
  else if (s === 2) {
    out.set(c[1]).lerp(_plD.set(c[2]), Sphere.adoucir(0.05, 0.4, f));
    out.lerp(_plD.set(c[3]), Sphere.adoucir(0.75, 1, f));
  } else out.set(c[3]);
  return Planete.estEnneige && ecosysteme.snow > 0.1 ? out.lerp(_plD.set('#f2f7fb'), Math.min(0.75, ecosysteme.snow)) : out;
};
/* l'hiver, la couronne maigrit ; au printemps elle revient */
const plVol = d => {
  const f = clamp(ecosysteme.f + d, 0, 1);
  return ecosysteme.si === 3
    ? 0
    : ecosysteme.si === 2
      ? 1 - Sphere.adoucir(0.62, 0.95, f)
      : ecosysteme.si === 0
        ? Sphere.adoucir(0.02, 0.5, f)
        : 1;
};

const _plE = new THREE.Matrix4(),
  PLT_ = {
    bambou: 'Des bambous. Ils parlent dès qu’il y a du vent',
    erable: 'Un bois d’érables',
    pin: 'Des pins parasols, penchés vers la mer',
    hetre: 'Une hêtraie. Les troncs sont lisses comme des piliers'
  };
quatreBois.brancher();
