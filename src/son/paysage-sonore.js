/* ================= v118 : le paysage sonore =================
   On entend un pays avant de le voir. La mer est à gauche, la forêt derrière la colline, un coucou plus loin encore ; la neige pose sa main sur tout ; et la musique sait se taire. */
class PaysageSonore extends Systeme {
  t = 0;
  m = {};
  B = null;
  n = 0;
  si = 0;
  lo = 6;
  A = [];
  ca = 0;
  s0 = 0;
  dit = null;
  vu = 0;

  constructor() {
    super('PSG');
  }

  recommencer() {
    this.A = [];
    this.n = 0;
    this.m = {};
    this.t = 0;
    this.vu = 0;
  }

  toucher() {
    return false;
  }

  /* on tend l'oreille dans vingt directions, sur quatre distances */
  ecouter() {
    const M = {},
      vc = contemplation.vc;
    _psR.setFromMatrixColumn(camera.matrixWorld, 0);
    let N = 0;
    for (const [r, w, n] of [
      [0, 1.6, 1],
      [0.13, 0.55, 6],
      [0.27, 0.3, 7],
      [0.45, 0.14, 7]
    ])
      for (let i = 0; i < n; i++) {
        const q = r ? Sphere.decaler(vc, r, (i * TAU) / n + r * 3, _psA) : _psA.copy(vc),
          k = Planete.pays(q),
          m = M[k] || (M[k] = { g: 0, x: 0, d: 9, q: null }),
          c = r ? _psB.copy(q).addScaledVector(vc, -q.dot(vc)).normalize().dot(_psR) : 0;
        m.g += w;
        m.x += w * c;
        if (r < m.d) {
          m.d = r;
          m.q = q.clone();
        }
        if (r >= 0.27 && Math.random() < 0.4) m.l = q.clone();
      }
    for (const k in M) {
      M[k].x = clamp(M[k].x / M[k].g, -0.85, 0.85);
      M[k].g = Math.min(1, M[k].g / 3.2);
    }
    this.m = M;
    this.la = Planete.pays(vc);
  }

  dessinerFonds(now) {
    if (!this.B || this.ctx !== sortieAudio.ctx) {
      this.ctx = sortieAudio.ctx;
      this.B = {
        mer: psBed('lowpass', 620, 0.5),
        foret: psBed('bandpass', 2300, 0.5),
        jungle: psBed('bandpass', 4700, 5),
        herbe: psBed('bandpass', 1500, 0.4)
      };
      const c = sortieAudio.ctx,
        l = c.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = 1300;
      l.connect(sortieAudio.czF);
      this.F = l;
    }
    const M = this.m,
      C = contemplation.C,
      z = 1 - 0.7 * clamp((positionDeVue.d - 13) / 22, 0, 1),
      on = plongee.on || !commence || chargement.on ? 0 : 1,
      ne = 1 - 0.72 * this.n,
      V = 0.55 + orages.s * 0.6 + orages.gust * 0.5,
      G = {
        mer: 0.062 * (0.72 + 0.28 * Math.sin(now * 0.52) * Math.sin(now * 0.19 + 2)),
        foret: C.winter ? 0.005 : 0.014 * V,
        jungle: 0.012 * (C.nuit ? 1.5 : 1) * (0.75 + 0.25 * Math.sin(now * 9)),
        herbe: 0.011 * V
      };
    for (const k in this.B) {
      const b = this.B[k],
        m = M[k];
      b.g.gain.setTargetAtTime(m ? on * z * ne * G[k] * Math.pow(m.g, 0.8) * (1 + 0.5 * this.si) : 0, now, 0.9);
      if (b.p && m) b.p.pan.setTargetAtTime(m.x, now, 0.8);
      if (m && k === 'mer') b.f.frequency.setTargetAtTime(m.d > 0.2 ? 300 : 620, now, 0.8);
    }
    /* la neige boit les aigus et les échos */
    if (sndMode < 2) sortieAudio.czAs.gain.setTargetAtTime(0.5 * confortDeVue.vn * (1 - 0.65 * this.n), now, 0.8);
  }

  air() {
    return sousLaTerre && sousLaTerre.on ? 520 : 20000 * Math.pow(0.15, this.n);
  }

  /* une voix d'au-delà de la colline */
  estLoin() {
    const L = Object.keys(this.m).filter(k => k !== this.la && PSV[k] && (this.m[k].l || this.m[k].q) && this.m[k].d > 0.1);
    if (!L.length || !this.F) return 0;
    const k = pick(L),
      m = this.m[k],
      q = m.l || m.q,
      n = Horloge.faitNuit(q) ? 1 : 0;
    let v = pick(PSV[k][n]);
    if ((v === 'coucou' && ecosysteme.si !== 0) || (v === 'merle' && ecosysteme.si > 1)) v = 'woodpecker';
    if (ecosysteme.si === 3 && ['frog', 'dendrobate', 'marmotte', 'hog'].includes(v) && k !== 'jungle') return 0;
    if (!VX[v]) return 0;
    const o = sortieAudio.czF,
      d = Sphere.distance(q, contemplation.vc);
    this.F.frequency.value = clamp(2600 - d * 3600, 750, 2600);
    sortieAudio.czF = this.F;
    try {
      Sons.voix(v, q, '', (0.3 + 0.25 * this.si) * clamp(1.25 - d * 1.4, 0.4, 1));
    } finally {
      sortieAudio.czF = o;
    }
    this.dit = v;
    this.nl = (this.nl || 0) + 1;
    return 1;
  }

  aube(d, now) {
    const s = contemplation.vc.dot(directionDuSoleil),
      m = s > this.s0;
    this.s0 = s;
    const C = contemplation.C,
      ok =
        m &&
        s > -0.42 &&
        s < 0.34 &&
        ecosysteme.si < 2 &&
        !C.rain &&
        !plongee.on &&
        ['foret', 'herbe', 'eau'].includes(this.la) &&
        !chargement.on;
    if (!ok) {
      this.ca = Math.max(0, this.ca - d * 0.4);
      if (this.ca <= 0) this.A = [];
      return;
    }
    this.ca = Math.min(1, this.ca + d * 0.3);
    if (!this.A.length) {
      this.vu = 0;
      this.A = PSO6.map(([h, k], i) => ({
        h: h + rnd(-0.02, 0.02),
        k,
        p: Sphere.decaler(contemplation.vc, rnd(0.05, 0.24), i * 2.4 + rnd(0, 1), new V3()),
        f: rnd(1750, 2250),
        m: psMotif(),
        t: rnd(0, 0.8),
        n: 0
      }));
    }
    const fin = s > 0.14 ? 1 + (s - 0.14) * 16 : 1;
    for (const o of this.A) {
      if (s < o.h || (o.t -= d) > 0) continue;
      o.t = rnd(2.2, 4.6) * fin;
      o.n++;
      const a = Sphere.distance(o.p, contemplation.vc);
      if (a > 0.5) {
        o.p = Sphere.decaler(contemplation.vc, rnd(0.05, 0.24), rnd(0, TAU), new V3());
      }
      const c = sortieAudio.ctx,
        g = c.createGain();
      g.gain.value = clamp(1.15 - a * 3, 0.3, 1) * (1 - 0.5 * clamp((positionDeVue.d - 14) / 20, 0, 1)) * (1 - 0.6 * this.n);
      g.connect(muPan(o.p, sortieAudio.czF));
      PSCH[o.k](g, now + 0.03, o);
      setTimeout(() => g.disconnect(), 5000);
    }
    musique.tais = Math.max(musique.tais || 0, now + 1.5);
    if (!this.vu && this.A.filter(o => o.n).length >= 5) {
      this.vu = 1;
      contemplation.evenement('choeuraube', this.A[1].p);
      Carnet.remarquer('choeuraube', this.A[1].p);
    }
  }

  /* la musique se retire : dix mesures sur quarante-huit, on n'entend plus que la planète */
  taire(bar) {
    const b = bar % 48,
      q = musique.ch === 'auto' && !chargement.on && !plongee.on && bar > 48 && b >= 40;
    this.sq = q;
    return q;
  }

  sonner(d, now) {
    if ((this.t -= d) <= 0) {
      this.t = 0.8;
      this.ecouter();
    }
    const C = contemplation.C,
      nv = ['mer', 'jungle', 'sable'].includes(this.la) ? 0 : this.la === 'glace' ? 0.7 : clamp((ecosysteme.snow - 0.25) / 0.4, 0, 1);
    this.n += ((plongee.on ? 0 : nv) - this.n) * Math.min(1, d * 0.35);
    this.si += (((this.sq && sndMode === 0) || sndMode === 1 ? 1 : 0) - this.si) * Math.min(1, d * 0.4);
    if ((this.tb = (this.tb || 0) - d) <= 0) {
      this.tb = 0.12;
      this.dessinerFonds(now);
    }
    ecoutePresEtLoin.sonner(d, now);
    if (plongee.on) return;
    this.aube(d, now);
    if ((this.lo -= d) <= 0) this.lo = this.estLoin() ? rnd(9, 19) * (1 - 0.4 * this.si) * (1 + this.n * 0.8) : 3;
  }
}
const paysageSonore = new PaysageSonore();
const _psA = new V3(),
  _psB = new V3(),
  _psR = new V3();
const PSV = {
  mer: [['mouette', 'goeland'], ['whale']],
  foret: [
    ['coucou', 'woodpecker', 'merle', 'geai'],
    ['owl', 'fox']
  ],
  jungle: [
    ['toucan', 'aras', 'sapajou'],
    ['dendrobate', 'frog']
  ],
  savane: [['eleph', 'zebre', 'gnou'], ['eleph']],
  glace: [
    ['peng', 'seal'],
    ['loupblanc', 'seal']
  ],
  herbe: [
    ['sheep', 'birds'],
    ['wolf', 'hog']
  ],
  mont: [['marmotte', 'choucas', 'ibex'], ['wolf']],
  eau: [['duck', 'heron'], ['frog']]
};

/* un fond qui vient d'un côté */
function psBed(ty, f, q) {
  const c = sortieAudio.ctx,
    b = bed(ty, f, q),
    p = c.createStereoPanner ? c.createStereoPanner() : null;
  if (p) {
    b.g.disconnect();
    b.g.connect(p);
    p.connect(sortieAudio.amb);
    b.p = p;
  }
  return b;
}

/* ---------- le chœur de l'aube : chacun entre à sa lumière ---------- */
const PSO6 = [
  [-0.4, 'rougequeue'],
  [-0.34, 'merle'],
  [-0.27, 'grive'],
  [-0.2, 'rougegorge'],
  [-0.12, 'mesange'],
  [-0.04, 'pinson']
];
function psNote(F, a, b, t, d, v, o) {
  tone('sine', a, b, t, d, v, F, { a: Math.min(0.03, d * 0.3), glide: d * 0.8, ...(o || {}) });
}
const PSCH = {
  rougequeue(F, t, o) {
    for (let i = 0; i < 5; i++) psNote(F, o.f * 1.5, o.f * 1.56, t + i * 0.11, 0.07, 0.008);
    hiss(t + 0.75, 0.3, 0.004, 'bandpass', 5200, F, { a: 0.05, q: 2 });
    for (let i = 0; i < 3; i++) psNote(F, o.f * 1.3, o.f * 1.42, t + 1.1 + i * 0.13, 0.09, 0.009);
  },
  merle(F, t, o) {
    let x = 0;
    for (const [r, d] of o.m) {
      psNote(F, o.f * r, o.f * r * rnd(0.94, 1.08), t + x, d, 0.016);
      x += d + 0.06;
    }
    psNote(F, o.f * 2.1, o.f * 2.6, t + x + 0.05, 0.09, 0.005);
  },
  grive(F, t, o) {
    const m = o.m.slice(0, 3);
    let x = 0;
    for (let k = 0; k < 3; k++) {
      for (const [r, d] of m) {
        psNote(F, o.f * r * 1.25, o.f * r * 1.4, t + x, d * 0.55, 0.012);
        x += d * 0.55 + 0.03;
      }
      x += 0.16;
    }
    o.m = psMotif();
  },
  rougegorge(F, t, o) {
    let x = 0,
      f = o.f * 1.9;
    for (let i = 0; i < 9; i++) {
      const d = rnd(0.05, 0.17);
      psNote(F, f, f * rnd(0.78, 1.2), t + x, d, 0.007);
      x += d + 0.02;
      f = clamp(f * rnd(0.86, 1.14), 2600, 5200);
    }
  },
  mesange(F, t, o) {
    for (let i = 0; i < 4; i++) {
      psNote(F, o.f * 1.95, o.f * 1.93, t + i * 0.34, 0.11, 0.01);
      psNote(F, o.f * 1.5, o.f * 1.48, t + i * 0.34 + 0.15, 0.13, 0.01);
    }
  },
  pinson(F, t, o) {
    let x = 0,
      f = o.f * 2.1;
    for (let i = 0; i < 11; i++) {
      psNote(F, f, f * 0.86, t + x, 0.07, 0.008);
      x += 0.15 - i * 0.008;
      f *= 0.955;
    }
    psNote(F, f * 0.9, f * 1.7, t + x, 0.16, 0.011);
  }
};
function psMotif() {
  return Array.from({ length: 5 }, () => [pick([0.8, 0.89, 1, 1.12, 1.19, 1.33]), rnd(0.12, 0.32)]);
}

paysageSonore.brancher();
