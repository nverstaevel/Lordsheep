/* ================= v123 : le ciel =================
   De vraies étoiles, à leur vraie place : Orion les nuits d'hiver, le Cygne les nuits d'été. Une fois tous les deux ans, la lune passe devant le soleil
   et son ombre traverse la planète. Et sous les nuages qui naissent, on voit la mer monter. */
const ciAst = {
  ourse: [
    'La Grande Ourse',
    [
      [11.06, 61.75, 1.8],
      [11.03, 56.38, 2.4],
      [11.9, 53.69, 2.4],
      [12.26, 57.03, 3.3],
      [12.9, 55.96, 1.8],
      [13.4, 54.93, 2.2],
      [13.79, 49.31, 1.9]
    ],
    [0, 1, 1, 2, 2, 3, 3, 0, 3, 4, 4, 5, 5, 6]
  ],
  petiteourse: [
    'La Petite Ourse',
    [
      [2.53, 89.26, 2],
      [17.54, 86.59, 4.3],
      [16.77, 82.04, 4.2],
      [15.73, 77.79, 4.3],
      [16.29, 75.76, 4.9],
      [15.35, 71.83, 3],
      [14.85, 74.16, 2.1]
    ],
    [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3]
  ],
  cassiopee: [
    'Cassiopée',
    [
      [0.15, 59.15, 2.3],
      [0.68, 56.54, 2.2],
      [0.95, 60.72, 2.4],
      [1.43, 60.24, 2.7],
      [1.91, 63.67, 3.4]
    ],
    [0, 1, 1, 2, 2, 3, 3, 4]
  ],
  orion: [
    'Orion',
    [
      [5.92, 7.41, 0.5, '#ffb890'],
      [5.42, 6.35, 1.6],
      [5.53, -0.3, 2.2],
      [5.6, -1.2, 1.7],
      [5.68, -1.94, 1.8],
      [5.8, -9.67, 2.1],
      [5.24, -8.2, 0.1, '#c4d8ff']
    ],
    [0, 1, 1, 2, 2, 3, 3, 4, 4, 0, 4, 5, 5, 6, 6, 2]
  ],
  cygne: [
    'Le Cygne',
    [
      [20.69, 45.28, 1.2],
      [20.37, 40.26, 2.2],
      [20.77, 33.97, 2.5],
      [19.75, 45.13, 2.9],
      [19.94, 35.08, 3.9],
      [19.51, 27.96, 3]
    ],
    [0, 1, 1, 4, 4, 5, 3, 1, 1, 2]
  ],
  lyre: [
    'La Lyre',
    [
      [18.62, 38.78, 0, '#d4e2ff'],
      [18.75, 37.6, 4],
      [18.83, 33.36, 3.5],
      [18.98, 32.69, 3.2],
      [18.91, 36.9, 4.2]
    ],
    [0, 1, 1, 2, 2, 3, 3, 4, 4, 1]
  ],
  lion: [
    'Le Lion',
    [
      [10.14, 11.97, 1.4],
      [10.12, 16.76, 3.5],
      [10.33, 19.84, 2],
      [10.28, 23.42, 3.4],
      [9.88, 26, 3.9],
      [9.76, 23.77, 3],
      [11.82, 14.57, 2.1],
      [11.24, 20.52, 2.6],
      [11.24, 15.43, 3.3]
    ],
    [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 2, 7, 7, 6, 6, 8, 8, 0, 7, 8]
  ],
  scorpion: [
    'Le Scorpion',
    [
      [16.49, -26.43, 1, '#ffa080'],
      [16.35, -25.59, 2.9],
      [16, -22.62, 2.3],
      [16.09, -19.8, 2.6],
      [15.98, -26.11, 2.9],
      [16.6, -28.2, 2.8],
      [16.84, -34.29, 2.3],
      [16.87, -38.05, 3],
      [16.91, -42.36, 3.6],
      [17.2, -43.24, 3.3],
      [17.62, -43, 1.9],
      [17.71, -39.03, 2.4],
      [17.56, -37.1, 1.6]
    ],
    [3, 2, 2, 4, 2, 1, 1, 0, 0, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12]
  ],
  taureau: [
    'Le Taureau',
    [
      [4.6, 16.5, 0.9, '#ffc090'],
      [4.48, 15.87, 3.4],
      [4.33, 15.63, 3.6],
      [4.38, 17.54, 3.8],
      [4.48, 19.18, 3.5],
      [5.44, 28.6, 1.7],
      [5.63, 21.14, 3]
    ],
    [5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 6]
  ],
  gemeaux: [
    'Les Gémeaux',
    [
      [7.58, 31.9, 1.6],
      [7.76, 28, 1.1, '#ffd8b0'],
      [6.73, 25.1, 3],
      [6.38, 22.5, 2.9],
      [6.63, 16.4, 1.9],
      [7.34, 22, 3.5],
      [7.07, 20.6, 3.9]
    ],
    [0, 1, 0, 2, 2, 3, 1, 5, 5, 6, 6, 4]
  ],
  pegase: [
    'Pégase',
    [
      [23.08, 15.2, 2.5],
      [23.06, 28.1, 2.4],
      [0.14, 29.1, 2.1],
      [0.22, 15.2, 2.8],
      [22.69, 10.8, 3.4],
      [21.74, 9.9, 2.4]
    ],
    [0, 1, 1, 2, 2, 3, 3, 0, 0, 4, 4, 5]
  ],
  persee: [
    'Persée',
    [
      [3.41, 49.9, 1.8],
      [3.14, 40.96, 2.1],
      [3.08, 53.5, 2.9],
      [3.72, 47.8, 3],
      [3.96, 40, 2.9],
      [3.9, 31.9, 2.8]
    ],
    [2, 0, 0, 3, 3, 4, 4, 5, 0, 1]
  ],
  aigle: [
    'L’Aigle',
    [
      [19.85, 8.87, 0.8],
      [19.77, 10.6, 2.7],
      [19.92, 6.4, 3.7],
      [19.09, 13.9, 3],
      [19.43, 3.1, 3.4],
      [20.19, -0.8, 3.2]
    ],
    [1, 0, 0, 2, 1, 3, 0, 4, 2, 5]
  ],
  bouvier: [
    'Le Bouvier',
    [
      [14.26, 19.2, 0, '#ffd0a0'],
      [14.75, 27.1, 2.4],
      [15.26, 33.3, 3.5],
      [15.03, 40.4, 3.5],
      [14.53, 38.3, 3],
      [14.53, 30.4, 3.6]
    ],
    [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 0]
  ],
  croixsud: [
    'La Croix du Sud',
    [
      [12.44, -63.1, 0.8],
      [12.8, -59.7, 1.3],
      [12.52, -57.1, 1.6, '#ffc8a0'],
      [12.25, -58.75, 2.8]
    ],
    [0, 2, 1, 3]
  ]
};
class Ciel extends Systeme {
  on = 0;
  k = 0;
  pt = 0;
  pn = 0;
  b = null;
  nt = 0;
  v = 0;
  w = 0;
  u = -1;
  q = new V3();
  a = new V3();
  h = new V3();
  y = 0;
  A = [];
  c = null;
  t = 6;
  lv = 0;
  st = {};
  V = [];

  constructor() {
    super('CIE');
  }

  recommencer() {
    this.u = -1;
    this.w = this.v = 0;
    this.y = 0;
    this.c = null;
    this.pn = this.pt = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    const y = ecosysteme.year;
    if (this.u < 0) {
      if (
        y % 2 === 0 &&
        this.y !== y &&
        ecosysteme.si === 1 + ((y >> 1) % 2) &&
        ecosysteme.f > 0.2 &&
        ecosysteme.f < 0.85 &&
        contemplation.vc.dot(directionDuSoleil) > 0.55 &&
        !plongee.on &&
        !Planete.pleut(contemplation.vc)
      ) {
        this.y = y;
        this.ecart();
      }
      return;
    }
    this.u += dt / 52;
    const u = this.u;
    if (u >= 1) {
      this.u = -1;
      this.w = 0;
      return;
    }
    this.w = Math.sin(Math.PI * clamp(u * 1.04 - 0.02, 0, 1)) > 0 ? clamp(Math.min(u, 1 - u) * 9, 0, 1) : 0;
    const a = (u - 0.5) * 2.5;
    this.q.copy(this.a).multiplyScalar(Math.cos(a)).addScaledVector(this.h, Math.sin(a)).normalize();
    if (this.v > 0.8 && !this.dt) {
      this.dt = 1;
      this.noter('eclipse', contemplation.vc.clone());
      memoireDePlanete.noter('🌑', 'La lune est passée devant le soleil. Tout s’est tu, puis tout a recommencé.');
      Sons.voix('owl', contemplation.vc, '', 1);
      Sons.bruit('chime', contemplation.vc);
    }
    if (u > 0.9) this.dt = 0;
  }

  dessiner(rdt, now) {
    const co = !relief.play;
    this.v += ((this.u >= 0 ? this.ombre(contemplation.vc) : 0) - this.v) * Math.min(1, rdt * 3);
    if (this.v < 0.002) this.v = 0;
    LUEC.value.set(this.q.x, this.q.y, this.q.z, this.u >= 0 ? this.w : 0);
    _ci3.copy(camera.position).normalize();
    const ni = co ? Math.max(Horloge.partDeNuit(_ci3), this.v > 0.6 ? (this.v - 0.6) * 2 : 0) : 0,
      sol = vieNocturne.k > 0.5 ? 1 : 0;
    this.k += (ni - this.k) * Math.min(1, rdt * 1.5);
    document.body.classList.toggle('ciel', co);
    const ev = (this.v * 0.88).toFixed(2);
    if (ev !== this.ev) {
      this.ev = ev;
      $('sky').style.setProperty('--ecl', ev);
    }
    ciDome.visible = this.k > 0.02 && !plongee.on;
    if (lune.material.color) lune.material.color.set(this.u >= 0 ? '#1a1e30' : '#eef1fb');
    ciCour.visible = this.v > 0.3;
    if (ciCour.visible) {
      ciCour.position.copy(sunBall.position).multiplyScalar(1.02);
      const s = 34 * this.v * (1 + 0.05 * Math.sin(now * 1.3));
      ciCour.scale.set(s, s, 1);
      ciCour.material.opacity = (0.85 * (this.v - 0.3)) / 0.7;
    }
    if (ciDome.visible) {
      ciDome.position.copy(camera.position);
      const as = ((ecosysteme.si + ecosysteme.f) / 4) * TAU;
      ciDome.rotation.y = -(Math.atan2(directionDuSoleil.z, directionDuSoleil.x) + as);
      ciDome.updateMatrixWorld();
      ciU.uT.value = now;
      /* la pleine lune efface les petites étoiles */
      ciU.uK.value = this.k * (sol ? 1 : 0.8) * (1.1 - 0.5 * Horloge.lune());
      ciU.uR.value = renderer.getPixelRatio() * (innerHeight > 900 ? 1.6 : 1.45);
      for (const A of this.A) A.d.copy(A.c).applyQuaternion(ciDome.quaternion);
    }
    /* de temps en temps, une constellation se dessine */
    this.t -= rdt;
    if (ciDome.visible && sol && this.k > 0.7 && this.t <= 0) {
      if (this.c) {
        this.c = null;
        this.t = 9;
      } else {
        let b = null,
          bs = 0.6;
        for (const A of this.A) {
          const s = ciVu(A) - (this.st['cst_' + A.k] ? 0.06 : 0);
          if (s > bs) {
            bs = s;
            b = A;
          }
        }
        this.t = b ? 9 : 3;
        if (b) this.nommer(b);
      }
    }
    if (!sol || this.k < 0.5) this.c = null;
    if (this.nt > 0 && this.c && (this.nt -= rdt) <= 0) this.nommerCi();
    for (const A of this.A) {
      A.o += ((A === this.c ? 0.62 : 0) - A.o) * Math.min(1, rdt * 1.6);
      A.l.visible = A.o > 0.01;
      A.l.material.opacity = A.o * this.k;
    }
    {
      const ec = this.u >= 0 && this.v > 0.15,
        b = ec ? _ci2.copy(sunBall.position).sub(camera.position).normalize() : this.c ? this.c.d : null;
      if (b) (this.b = this.b || new V3()).copy(b);
      this.lv +=
        ((b && sol && contemplation.idle > 3 && contemplation.balade && !confortDeVue.fol ? 0.92 : 0) - this.lv) * Math.min(1, rdt * 0.7);
      if (!sol || confortDeVue.fol) this.pn = 0;
      else if (this.voulu) {
        this.voulu = 0;
        this.pn = 1;
      }
      this.pt += (this.pn - this.pt) * Math.min(1, rdt * 2.2);
      if (sol && this.k > 0.7 && !this.av) {
        this.av = 1;
        contemplation.noteQ.push('Touchez le ciel pour lever les yeux');
      }
    }
    /* la mer qui monte : un souffle blanc sous les nuages qui boivent */
    let n = 0;
    if (co && positionDeVue.d < 24)
      for (const c of averses) {
        if (n >= 16) break;
        if (c.raining || Planete.altitude(c.p) > -0.01 || c.p.dot(directionDuSoleil) < 0.1 || c.p.dot(contemplation.vc) < 0.6) continue;
        for (let i = 0; i < 4 && n < 16; i++) {
          const u = (now * 0.11 + i * 0.25 + (c.t0 || (c.t0 = Math.random()))) % 1;
          Sphere.decaler(c.p, 0.05 * (1 - 0.5 * u), i * 1.9 + now * 0.1, _ci1);
          Dessin.repereEn(_ci1, directionStable(_ci1), R + 0.06 + u * 1.7, (0.5 + 1.1 * u) * Math.sin(Math.PI * u));
          ciVap.setMatrixAt(n++, _zM);
        }
      }
    ciVap.count = n;
    ciVap.instanceMatrix.needsUpdate = true;
    if (n && positionDeVue.d < 17 && !this.vp) {
      this.vp = 1;
      this.noter('vapeurmer', contemplation.vc.clone());
    }
  }

  ecart(p) {
    this.u = 0;
    this.a.copy(p || contemplation.vc);
    this.h.copy(directionDuSoleil).cross(_ci1.set(0, 1, 0));
    if (this.h.lengthSq() < 0.01) this.h.copy(Sphere.capAuHasard(this.a));
    this.h.addScaledVector(this.a, -this.h.dot(this.a)).normalize();
    contemplation.noteQ.unshift('La lumière change. Regardez le soleil');
  }

  ombre(p) {
    return this.w * (1 - clamp((Sphere.distance(p, this.q) - 0.14) / 0.3, 0, 1));
  }

  /* la lune, posée entre l'œil et le soleil */
  lune() {
    const s = _ci1.copy(sunBall.position).sub(camera.position).normalize(),
      a = Sphere.distance(contemplation.vc, this.q) * Math.sign(this.u - 0.5 || 1),
      o = clamp(a / 0.3, -3, 3) * 0.062;
    _ci2.copy(this.h).addScaledVector(s, -this.h.dot(s)).normalize();
    lune.position
      .copy(camera.position)
      .addScaledVector(s, 70 * Math.cos(o))
      .addScaledVector(_ci2, -70 * Math.sin(o));
  }

  nommer(A) {
    this.c = A;
    this.nt = 1.9;
  }

  nommerCi() {
    const A = this.c;
    _ci1.copy(A.d).multiplyScalar(60).add(camera.position).project(camera);
    direSousLeDoigt(A.n, (_ci1.x * 0.5 + 0.5) * innerWidth, clamp((0.5 - _ci1.y * 0.5) * innerHeight, 130, innerHeight * 0.7));
    this.noter('cst_' + A.k, contemplation.vc.clone());
  }

  /* au ras du sol, le regard se lève : vers la constellation, vers l'éclipse, ou du bout du doigt */
  lever() {
    const al = almanach.niveau(),
      a0 = Math.max(this.lv, this.pt),
      a = Math.max(a0, al);
    if (a < 0.01 || vieNocturne.k < 0.9) return;
    const c = al > a0 ? almanach.b : this.lv > this.pt && this.b;
    rsU.copy(rsP).normalize();
    _ci1.copy(rsL).sub(rsP).normalize();
    if (c) {
      _ci2.copy(c);
      if (_ci2.dot(rsU) > 0.82) _ci2.addScaledVector(nordDeLaVue, 0.5).normalize();
    } else _ci2.copy(nordDeLaVue).multiplyScalar(0.75).addScaledVector(rsU, 0.66).normalize();
    _ci1.lerp(_ci2, a * a * (3 - 2 * a)).normalize();
    rsA.copy(rsP).add(_ci1);
    camera.lookAt(rsA);
  }

  /* toucher le ciel lève les yeux ; toucher encore les baisse */
  ciel() {
    this.pn = this.pn ? 0 : 1;
    contemplation.idle = 0;
    if (this.pn) this.t = Math.min(this.t, 1.5);
  }

  pente(sy) {
    if (!this.pn) return false;
    this.pn = clamp(this.pn + sy * 0.9, 0.02, 1);
    if (this.pn < 0.15) this.pn = 0;
    return true;
  }
}
var leCiel = new Ciel();
const ciD = 70,
  ciP = (ra, de, r = ciD) => {
    const a = (ra * Math.PI) / 12,
      d = (de * Math.PI) / 180;
    return new V3(Math.cos(d) * Math.cos(a), Math.sin(d), -Math.cos(d) * Math.sin(a)).multiplyScalar(r);
  };
const ciDome = new THREE.Group(),
  _ci1 = new V3(),
  _ci2 = new V3(),
  _ci3 = new V3(),
  ciU = { uT: { value: 0 }, uK: { value: 0 }, uR: { value: 1 } };
ciDome.visible = false;
scene.add(ciDome);
{
  const P = [],
    C = [],
    S = [],
    c = new THREE.Color(),
    r = hasardSeme(1610),
    add = (p, s, h) => {
      P.push(p.x, p.y, p.z);
      c.set(h);
      C.push(c.r, c.g, c.b);
      S.push(s);
    },
    T = m => clamp(7.6 - m * 1.25, 1.7, 7.6),
    co = ['#ffffff', '#dfe8ff', '#fff0d8', '#ffffff', '#ffe0c0'];
  for (const k in ciAst) for (const [ra, de, m, h] of ciAst[k][1]) add(ciP(ra, de), T(m), h || '#f4f7ff');
  for (const [ra, de, m, h] of [
    [6.75, -16.7, -1.4, '#d8e6ff'],
    [6.4, -52.7, -0.7],
    [5.28, 46, 0.1, '#fff0c8'],
    [7.66, 5.2, 0.4],
    [13.42, -11.16, 1, '#c8dcff'],
    [22.96, -29.6, 1.2],
    [1.63, -57.2, 0.5],
    [2.12, 23.5, 2]
  ])
    add(ciP(ra, de), T(m), h || '#ffffff');
  for (const [a, d] of [
    [0, 0],
    [0.03, 0.25],
    [-0.03, 0.3],
    [0.055, -0.05],
    [-0.05, 0.02],
    [0.015, -0.3],
    [-0.015, 0.55]
  ])
    add(ciP(3.79 + a, 24.1 + d * 1.6), 2.6, '#cfe0ff');
  const n = SUR_TELEPHONE ? 1700 : 2400;
  for (let i = 0; i < n; i++) {
    const y = r() * 2 - 1,
      a = r() * TAU,
      q = Math.sqrt(1 - y * y);
    add(_ci1.set(q * Math.cos(a), y, q * Math.sin(a)).multiplyScalar(ciD), 1.3 + 1.7 * Math.pow(r(), 4), co[Math.floor(r() * 5)]);
  }
  /* la Voie lactée : le long du plan de la galaxie, plus dense vers son centre */
  const N = ciP(12.857, 27.13, 1),
    G = ciP(17.76, -28.94, 1),
    E = new V3().crossVectors(N, G);
  for (let i = 0; i < n * 1.8; i++) {
    const l = r() < 0.4 ? (r() + r() - 1) * 0.9 : r() * TAU,
      b = (r() + r() + r() - 1.5) * 0.17;
    _ci1.copy(G).multiplyScalar(Math.cos(l)).addScaledVector(E, Math.sin(l)).addScaledVector(N, b).normalize().multiplyScalar(ciD);
    add(_ci1, 0.9 + 0.9 * r(), i % 5 ? '#c8d0ff' : '#ffe8d0');
  }
  /* v463 : sa lueur, derrière les étoiles : un ruban de lait le long du même plan, plus large vers le centre, fendu par ses nuages sombres */
  {
    const NL = 180,
      NB = 18,
      Q = [],
      A = [],
      I = [],
      bruit = (l, b) =>
        0.5 +
        0.22 * Math.sin(l * 5 + 2.1 * Math.sin(b * 9 + l * 2)) +
        0.16 * Math.sin(l * 13 + b * 31 + 1.7) +
        0.12 * Math.sin(l * 29 - b * 47 + 0.6);
    for (let i = 0; i <= NL; i++)
      for (let j = 0; j <= NB; j++) {
        const l = (i / NL) * TAU,
          b = (j / NB - 0.5) * 0.92,
          coeur = Math.exp(-(((l > Math.PI ? l - TAU : l) / 0.75) ** 2)),
          x = (b + 0.05 * Math.sin(l * 3)) / (0.13 + 0.1 * coeur),
          faille =
            0.72 * Math.exp(-(((b - 0.02 - 0.05 * Math.sin(l * 4 + 1)) / 0.035) ** 2)) * clamp(bruit(l * 1.3 + 4, b) * 1.6 - 0.25, 0, 1);
        _ci1
          .copy(G)
          .multiplyScalar(Math.cos(l))
          .addScaledVector(E, Math.sin(l))
          .addScaledVector(N, b)
          .normalize()
          .multiplyScalar(ciD * 1.01);
        Q.push(_ci1.x, _ci1.y, _ci1.z);
        A.push(j && j < NB ? Math.exp(-x * x) * (0.42 + 0.58 * coeur) * (0.45 + 0.75 * bruit(l, b)) * (1 - faille) : 0, coeur);
        if (i < NL && j < NB) {
          const o = i * (NB + 1) + j;
          I.push(o, o + 1, o + NB + 1, o + 1, o + NB + 2, o + NB + 1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
    g.setAttribute('aL', new THREE.Float32BufferAttribute(A, 2));
    g.setIndex(I);
    const lait = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: ciU,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader:
          'attribute vec2 aL; varying vec2 vL; void main() { vL = aL; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform float uK; varying vec2 vL; void main() { gl_FragColor = vec4(mix(vec3(.66, .72, 1.), vec3(1., .86, .76), vL.y * .75), vL.x * uK * .5); }'
      })
    );
    lait.frustumCulled = false;
    lait.renderOrder = -6;
    ciDome.add(lait);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: ciU,
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute vec3 aC; attribute float aS; uniform float uT, uK, uR; varying vec4 vC; void main() { float t = .78 + .22 * sin(uT * (1.4 + fract(aS * 7.3) * 2.2) + position.x * 3.7 + position.z * 5.1); vC = vec4(aC, uK * t * clamp(aS * .45, .5, 1.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = aS * uR; }',
      fragmentShader:
        'varying vec4 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .25, d); if (a * vC.a < .01) discard; gl_FragColor = vec4(vC.rgb, a * vC.a); }'
    })
  );
  m.frustumCulled = false;
  m.renderOrder = -5;
  ciDome.add(m);
  for (const k in ciAst) {
    const [n, E, L] = ciAst[k],
      g = new THREE.BufferGeometry(),
      Q = [],
      c = new V3();
    for (const i of L) {
      const p = ciP(E[i][0], E[i][1]);
      Q.push(p.x, p.y, p.z);
    }
    for (const e of E) c.add(ciP(e[0], e[1], 1));
    g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
    const l = new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ color: '#bcd4ff', transparent: true, opacity: 0, depthWrite: false })
    );
    l.frustumCulled = false;
    l.renderOrder = -4;
    l.visible = false;
    ciDome.add(l);
    leCiel.A.push({ k, n, l, c: c.normalize(), o: 0, d: new V3() });
  }
}
const ciCour = glowSprite('#fff0d0');
ciCour.visible = false;
if (!ciCour.parent) scene.add(ciCour);
const ciVap = Forme.enNombre(
  Forme.sphere(0.05, 7, 5),
  16,
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false })
);

/* ---------- l'éclipse ---------- */

/* ---------- le dessin ---------- */
function ciVu(A) {
  return A.d.dot(_ci3) > 0.12 ? A.d.dot(camera.getWorldDirection(_ci2)) : -1;
}

leCiel.brancher();
