/* ================= v70 : le récif, ou l'art de vivre ensemble =================
   Un lagon où l'eau s'éclaircit. Le corail et ses algues, l'anémone et ses clowns, la station de nettoyage et sa file d'attente (Bshary : le labre triche moins quand on le regarde),
   le gobie qui voit pour la crevette qui creuse, le mérou qui invite la murène à chasser, la raie manta et ses rémoras, le pagure et l'anémone qu'il porte.
   Chaque récif a son repère à plat : x, y en unités du monde, r = distance au centre de la planète. */
class VieDuRecif {
  max = SUR_TELEPHONE ? 1 : 2;
  cor = SUR_TELEPHONE ? 28 : 36;
  dem = SUR_TELEPHONE ? 10 : 14;
  rad = 0.135;

  nombre(n) {
    return n * this.max;
  }

  /* --- demoiselles : elles nourrissent le corail qui les cache --- */
  demandes(S, dt) {
    const h = S.dh,
      U = S.U,
      fo = U.st === 'fouille';
    for (const f of S.D) {
      const men = S.m.some(m => rcD2(m, f) < 0.32);
      if (men) f.hid = 2.5;
      f.hid -= dt;
      const a = f.ph * 7 + T * 0.23 * (f.ph > 4.5 ? 1 : -1);
      if (fo && rcD2(U, h) < 0.12)
        rcNage(f, h.x + Math.cos(f.ph * 7) * 0.5, h.y + Math.sin(f.ph * 7) * 0.5, h.r + 0.28, 0.34, dt, { tn: 9 });
      else if (f.hid > 0 || S.nd < -0.06)
        rcNage(
          f,
          h.x + 0.07 * Math.cos(f.ph * 7),
          h.y + 0.07 * Math.sin(f.ph * 7),
          h.r + 0.08 + (f.ph % 1) * 0.1,
          f.hid > 0 ? 0.36 : 0.07,
          dt,
          { ras: 1, tn: 7 }
        );
      else
        rcNage(
          f,
          h.x + (0.1 + (f.ph % 1) * 0.13) * Math.cos(a),
          h.y + (0.1 + (f.ph % 1) * 0.13) * Math.sin(a),
          h.r + 0.33 + 0.05 * Math.sin(T * 0.6 + f.ph),
          0.1,
          dt,
          { ras: 1 }
        );
    }
    if (S.D.length < this.dem && (S.dn += dt) > 22) {
      S.dn = 0;
      S.D.push(rcPois(S, 'dem', h.x, h.y, { r: h.r + 0.1, z: 0.4, hid: 0 }));
    }
    for (const f of S.D) if (f.z < 1) f.z += dt * 0.004;
  }

  /* le mérou secoue la tête devant le trou : « tu viens ? » */
  merou(S, f, dt) {
    const U = S.U,
      h = S.dh,
      o = S.mu;
    if (S.nd < -0.02 && f.st !== 'erre') {
      f.st = 'erre';
      if (U.st !== 'trou') U.st = 'retour';
      return false;
    }
    if (f.st === 'erre') {
      if ((S.hc -= dt) > 0 || S.nd < 0.12 || S.Q.includes(f) || S.D.length < this.dem * 0.5) return false;
      f.st = 'va';
      f.t = 14;
    }
    if (f.st === 'va') {
      const a = S.ent,
        d = rcNage(f, o.x + Math.cos(a) * 0.3, o.y + Math.sin(a) * 0.3, o.r + 0.2, 0.16, dt);
      if (d < 0.07) {
        f.st = 'invite';
        f.t = 4.5;
      } else if (f.t <= 0) {
        f.st = 'erre';
        S.hc = 20;
      }
      return true;
    }
    if (f.st === 'invite') {
      f.a += rcAng(Math.atan2(o.y - f.y, o.x - f.x) - f.a) * Math.min(1, dt * 5);
      f.sp *= 0.9;
      f.w += dt * 5;
      if (f.t <= 0) {
        if (Math.random() < 0.82) {
          U.st = 'sort';
          U.t = 14;
          f.st = 'chasse';
          f.t = 20;
          recif.st.duo++;
          contemplation.evenement('duo', S.p);
          Carnet.remarquer('duo', S.p);
        } else {
          f.st = 'erre';
          f.t = 0;
          S.hc = rnd(25, 45);
        }
      }
      return true;
    }
    if (f.st === 'chasse') {
      const a = Math.atan2(h.y - o.y, h.x - o.x);
      if (U.st === 'fouille' && U.t < 3.4 && !U.ess) {
        U.ess = 1;
        const x = Math.random(),
          v = S.D.length > 3 && S.D.reduce((a, b) => (rcD2(b, x < 0.5 ? f : U) < rcD2(a, x < 0.5 ? f : U) ? b : a));
        if (v && x < 0.72) {
          (x < 0.46 ? f : U).gob = 1.2;
          f.vis = v;
          recif.st.prise++;
          if (x < 0.46) f.pr = v;
          else {
            S.D.splice(S.D.indexOf(v), 1);
            contemplation.evenement('duoprise', S.p);
          }
        }
      }
      if (f.pr) {
        const v = f.pr;
        if (rcNage(f, v.x, v.y, v.r, 0.5, dt, { tn: 9 }) < 0.15 || f.t < 6) {
          const i = S.D.indexOf(v);
          if (i >= 0) S.D.splice(i, 1);
          rcSable(S, v.x, v.y, v.r, 3);
          f.pr = null;
          contemplation.evenement('duoprise', S.p);
        }
      } else {
        rcNage(f, h.x + Math.cos(a) * 0.3, h.y + Math.sin(a) * 0.3, h.r + 0.3, 0.17, dt);
        if (U.st === 'fouille') f.a += rcAng(Math.atan2(h.y - f.y, h.x - f.x) - f.a) * Math.min(1, dt * 3);
      }
      if (f.t <= 0 || U.st === 'retour' || U.st === 'trou') {
        f.st = 'erre';
        f.t = 0;
        f.pr = null;
        S.hc = rnd(24, 45);
      }
      return true;
    }
    return false;
  }

  /* --- le corail : ses algues le nourrissent, la chaleur les chasse, les perroquets font le ménage --- */
  vie(S, dt) {
    const chaud = (ecosysteme.si === 1 && ecosysteme.f > 0.3) || (ecosysteme.si === 2 && ecosysteme.f < 0.15) ? recif.ch : 0;
    let mb = 0;
    for (const c of S.C) {
      const b = clamp(chaud * c.sen * 1.15, 0, 1);
      c.bl += clamp(b - c.bl, -dt / 90, dt / 45);
      c.al = clamp(c.al + dt * (0.0022 + (c.bl > 0.7 ? 0.004 : 0)), 0, 1);
      c.s = clamp(c.s + dt * (c.bl > 0.8 ? -0.001 : 0.0009 * (1 - c.al) * (c === S.dh ? 1.5 : 1)), 0.3, 1);
      mb += c.bl / S.C.length;
    }
    if (mb > 0.5 && !S.bv) {
      S.bv = 1;
      recif.st.blanc++;
      contemplation.evenement('blanchi', S.p);
      Carnet.remarquer('blanchi', S.p);
    }
    if (S.bv && mb < 0.12) {
      S.bv = 0;
      contemplation.evenement('couleurs', S.p);
    }
    S.mb = mb;
    if (S.fr > 0) {
      S.fr -= dt;
      if (S.fr <= 0 && S.C.length < this.cor + 4) {
        const q = rcPlace(S, 0.2, 1.1, 0.03);
        if (q) rcCor(S, pick([0, 1, 2, 3]), q[0], q[1], q[2], rnd(0.8, 1.3), 0.3);
      }
    }
  }
}
const vieDuRecif = new VieDuRecif();
const _xa = new V3(),
  _xb = new V3(),
  _xc = new V3(),
  _xM = new THREE.Matrix4(),
  _xN = new THREE.Matrix4(),
  rcC = new THREE.Color(),
  rcD = new THREE.Color(),
  rcBl = new THREE.Color('#fbf6ee'),
  rcAl = new THREE.Color('#7d8b45');
const rcAng = a => Math.atan2(Math.sin(a), Math.cos(a)),
  rcV = (S, x, y, o) =>
    o
      .copy(S.p)
      .addScaledVector(S.u, x / R)
      .addScaledVector(S.v, y / R)
      .normalize();
/* un bâton de longueur l qui part de (x,y,z) vers (dx,dy,dz) */
const rcB = (x, y, z, dx, dy, dz, l, r0, r1, c, n = 5) => {
  const d = new V3(dx, dy, dz).normalize();
  return [
    Forme.cylindre(r1, r0, l, n),
    c,
    new THREE.Matrix4().compose(
      new V3(x, y, z).addScaledVector(d, l / 2),
      new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d),
      new V3(1, 1, 1)
    )
  ];
};
/* ce qui plie dans le courant : la houle pousse le haut, le pied tient */
class TeintesDuRecif {
  value = 0;

  balancer(m, k) {
    const gl = RCGL.replace('SWK', k.toFixed(2)),
      add = (sh, g) => {
        sh.uniforms.uRt = this;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\n' + gl)
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nrcS(transformed, instanceMatrix);' + g);
      };
    const mat = Forme.matiereBD({ vertexColors: true });
    mat.onBeforeCompile = sh => {
      nightPatch(sh);
      add(sh, '');
    };
    mat.customProgramCacheKey = () => 'rcs' + k;
    m.material = mat;
    for (const [a, h] of hulls)
      if (a === m) {
        const th = h.material.userData.th || 0.01,
          hm = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide });
        hm.onBeforeCompile = sh => add(sh, '\ntransformed += normalize(normal) * ' + th.toFixed(4) + ';');
        hm.customProgramCacheKey = () => 'rch' + k + '_' + th;
        h.material = hm;
      }
    return m;
  }
}
const teintesDuRecif = new TeintesDuRecif();
const RCGL = `uniform float uRt; void rcS(inout vec3 p, mat4 m) { float k = p.y * p.y * SWK, f = m[3].x * 5. + m[3].z * 4.; p.x += k * (sin(uRt * 1.3 + f + p.z * 14.) + .45 * sin(uRt * 2.9 + f + p.x * 30.)); p.z += k * (cos(uRt * 1.05 + f + p.x * 14.) + .45 * sin(uRt * 2.5 + p.y * 40. + f)); }`;

/* un poisson : l long, h haut, w large ; la queue bat de côté */
const rcF = (l, h, w, c, cq, plus = [], th = 0.006, n = 8, tags = '') => {
  const P = [
    [Forme.sphere(0.5, 10, 8), c, Forme.placeSimple(0, 0, 0, w, h, l)],
    [Forme.cone(0.5, 1, 5), cq, Forme.placeSimple(0, 0, -l * 0.6, w * 0.3, l * 0.36, h * 0.95, Math.PI / 2)],
    [Forme.sphere(0.5, 8, 5), cq, Forme.placeSimple(0, h * 0.42, -l * 0.06, w * 0.22, h * 0.5, l * 0.6)],
    [Forme.sphere(0.5, 6, 5), cq, Forme.placeSimple(0, -h * 0.38, -l * 0.12, w * 0.2, h * 0.42, l * 0.34)],
    [Forme.sphere(0.5, 6, 4), cq, Forme.placeSimple(w * 0.5, -h * 0.08, l * 0.1, w * 0.5, h * 0.1, l * 0.16)],
    [Forme.sphere(0.5, 6, 4), cq, Forme.placeSimple(-w * 0.5, -h * 0.08, l * 0.1, w * 0.5, h * 0.1, l * 0.16)],
    ...Forme.yeux(w * 0.4, h * 0.12, l * 0.33, l * 0.045 + 0.0015),
    ...plus
  ];
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), n, th), 'Q'.repeat(P.length - tags.length) + tags, {
    hip: l * 0.7,
    t: [-h * 0.06, l * 0.2],
    tl: l * 0.22
  });
};
const rcBan = (l, h, w, z, c, e = 0.1, k = 1.05) => {
  const q = Math.sqrt(1 - ((2 * z) / l) ** 2) * k;
  return [Forme.sphere(0.5, 10, 6), c, Forme.placeSimple(0, 0, z, w * q, h * q, l * e)];
};
/* --- le corail, blanc de base : la couleur vient de ses algues --- */
const rcK = [
  (() => {
    const P = [rcB(0, -0.03, 0, 0, 1, 0, 0.1, 0.026, 0.02, '#cfcac4', 6)];
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9,
        o = 0.35 + (i % 3) * 0.22,
        x = Math.cos(a) * o,
        z = Math.sin(a) * o,
        l = 0.1 + (i % 2) * 0.03;
      P.push(rcB(0, 0.05, 0, x, 1, z, l, 0.016, 0.012, '#e2ddd6'));
      const n = new V3(x, 1, z).normalize();
      for (let j = 0; j < 2; j++)
        P.push(rcB(n.x * l, 0.05 + n.y * l, n.z * l, x + (j - 0.5) * 1.1, 1.1, z + (j - 0.5) * 0.7, 0.055, 0.011, 0.007, '#ffffff', 5));
    }
    return Forme.enNombreAvecContour(Forme.assembler(P), vieDuRecif.nombre(16), 0.006);
  })(),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 14, 10), '#e6e1da', Forme.placeSimple(0, 0.035, 0, 1, 0.8, 1)],
      ...[-0.055, -0.02, 0.02, 0.055].map(x => [
        new THREE.TorusGeometry(Math.sqrt(0.0104 - x * x), 0.008, 5, 14, Math.PI),
        '#ffffff',
        new THREE.Matrix4().makeRotationY(Math.PI / 2).premultiply(Forme.placeSimple(x, 0.035, 0, 1, 0.8, 1))
      ])
    ]),
    vieDuRecif.nombre(12),
    0.006
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      rcB(0, -0.03, 0, 0.1, 1, 0, 0.12, 0.03, 0.035, '#cfcac4', 6),
      [Forme.cylindre(0.15, 0.1, 0.022, 11), '#e6e1da', Forme.placeSimple(0.01, 0.095, 0)],
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
        Forme.sphere(0.017, 6, 4),
        '#ffffff',
        Forme.placeSimple(0.01 + Math.cos(i * 2.4) * 0.045 * Math.sqrt(i), 0.108, Math.sin(i * 2.4) * 0.045 * Math.sqrt(i))
      ])
    ]),
    vieDuRecif.nombre(12),
    0.006
  ),
  teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler(
        (() => {
          const P = [rcB(0, -0.03, 0, 0, 1, 0, 0.09, 0.012, 0.01, '#d0cac4')];
          for (let i = -3; i <= 3; i++) {
            const a = i * 0.3;
            P.push(rcB(0, 0.04, 0, Math.sin(a), Math.cos(a), 0, 0.17 - Math.abs(i) * 0.012, 0.007, 0.004, '#ffffff'));
            P.push(
              rcB(Math.sin(a) * 0.08, 0.04 + Math.cos(a) * 0.08, 0, Math.sin(a + 0.5), Math.cos(a + 0.5), 0, 0.06, 0.005, 0.003, '#f0ebe4')
            );
          }
          for (const r of [0.07, 0.11, 0.15])
            P.push([
              new THREE.TorusGeometry(r, 0.003, 4, 12, 1.9),
              '#f0ebe4',
              new THREE.Matrix4().makeRotationZ(Math.PI / 2 - 0.95).premultiply(Forme.placeSimple(0, 0.04, 0))
            ]);
          return P;
        })()
      ),
      vieDuRecif.nombre(12),
      0.005
    ),
    0.7
  ),
  Forme.enNombreAvecContour(
    Forme.assembler(
      [
        [-0.035, 0, 0.1],
        [0.03, 0.02, 0.15],
        [0.01, -0.04, 0.12],
        [-0.01, 0.045, 0.07]
      ].flatMap(([x, z, h]) => [
        [Forme.cylindre(0.026, 0.019, h, 8), '#ffffff', Forme.placeSimple(x, h / 2 - 0.02, z)],
        [Forme.cylindre(0.017, 0.017, 0.006, 8), '#4a3550', Forme.placeSimple(x, h - 0.019, z)]
      ])
    ),
    vieDuRecif.nombre(8),
    0.007
  )
];
const rcKC = [
    ['#ff8fb0', '#b98cff', '#ffb35c', '#7fd6c8'],
    ['#ffcf5e', '#8fd66a', '#f59a7a'],
    ['#7cc4ff', '#ffa3c7', '#c7e07a'],
    ['#c65bd6', '#ff6b7e', '#ffb02e'],
    ['#ffd447', '#ff8a5c', '#a58bff']
  ],
  rcKH = [0.2, 0.12, 0.13, 0.2, 0.14],
  rcKR = [0.1, 0.11, 0.15, 0.06, 0.07];
const rcAnG = () =>
  Forme.assembler([
    [Forme.cylindre(0.05, 0.036, 0.05, 10), '#b9527a', Forme.placeSimple(0, 0.02, 0)],
    [Forme.sphere(0.05, 10, 6), '#e6a0b8', Forme.placeSimple(0, 0.045, 0, 1, 0.4, 1)],
    ...Array.from({ length: 30 }, (_, i) => {
      const a = i * 2.4,
        q = Math.sqrt((i + 1) / 30),
        o = q * 1.15;
      return rcB(
        Math.cos(a) * 0.044 * q,
        0.045,
        Math.sin(a) * 0.044 * q,
        Math.cos(a) * o,
        1,
        Math.sin(a) * o,
        0.085 + 0.02 * (1 - q),
        0.0085,
        0.0065,
        '#e8c79a',
        5
      );
    }),
    ...Array.from({ length: 30 }, (_, i) => {
      const a = i * 2.4,
        q = Math.sqrt((i + 1) / 30),
        o = q * 1.15,
        n = new V3(Math.cos(a) * o, 1, Math.sin(a) * o).normalize(),
        l = 0.088 + 0.02 * (1 - q);
      return [
        Forme.sphere(0.0095, 6, 5),
        '#ff8fc0',
        Forme.placeSimple(Math.cos(a) * 0.044 * q + n.x * l, 0.045 + n.y * l, Math.sin(a) * 0.044 * q + n.z * l)
      ];
    })
  ]);
const rcAnM = teintesDuRecif.balancer(Forme.enNombreAvecContour(rcAnG(), vieDuRecif.nombre(3) + vieDuRecif.nombre(4), 0.005), 1.5);
/* --- les poissons --- */
const rcClM = rcF(
  0.075,
  0.042,
  0.024,
  '#ff7a1c',
  '#ff9a3a',
  [
    rcBan(0.075, 0.042, 0.024, 0.017, '#ffffff', 0.15),
    rcBan(0.075, 0.042, 0.024, -0.008, '#ffffff', 0.15),
    rcBan(0.075, 0.042, 0.024, -0.03, '#ffffff', 0.1, 1.15)
  ],
  0.004,
  vieDuRecif.nombre(12)
);
const rcLaM = rcF(
  0.085,
  0.02,
  0.014,
  '#2f7bff',
  '#7cc8ff',
  [[Forme.sphere(0.5, 8, 5), '#12182c', Forme.placeSimple(0, 0.001, 0, 0.0152, 0.008, 0.087)]],
  0.0035,
  vieDuRecif.nombre(2)
);
const rcDeM = rcF(0.05, 0.03, 0.014, '#5bc8ff', '#2f8fe0', [], 0.0035, vieDuRecif.nombre(vieDuRecif.dem + 2));
const rcPaM = rcF(
  0.1,
  0.088,
  0.022,
  '#ffd52e',
  '#fff3c0',
  [
    rcBan(0.1, 0.088, 0.022, 0.032, '#26222c', 0.08),
    [Forme.cone(0.011, 0.032, 6), '#fff3c0', Forme.placeSimple(0, -0.004, 0.058, 0.8, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.012, 7, 5), '#26222c', Forme.placeSimple(0.005, 0.022, -0.03, 0.6, 1, 1)],
    [Forme.sphere(0.012, 7, 5), '#26222c', Forme.placeSimple(-0.005, 0.022, -0.03, 0.6, 1, 1)]
  ],
  0.005,
  vieDuRecif.nombre(3)
);
const rcPeM = rcF(
  0.19,
  0.078,
  0.045,
  '#25b8a6',
  '#ff7fae',
  [
    rcBan(0.19, 0.078, 0.045, 0.03, '#8be04e', 0.1),
    rcBan(0.19, 0.078, 0.045, -0.045, '#3f8fe8', 0.16),
    [Forme.sphere(0.017, 7, 6), '#fff2cf', Forme.placeSimple(0, -0.004, 0.09, 0.9, 0.75, 0.8)],
    [Forme.sphere(0.014, 7, 5), '#ffe3b0', Forme.placeSimple(0, -0.018, 0.08, 1, 0.5, 1.1)]
  ],
  0.007,
  vieDuRecif.nombre(3),
  'T'
);
const rcMeM = rcF(
  0.36,
  0.15,
  0.1,
  '#b5563c',
  '#8f3f2e',
  [
    ...[
      [0.1, 0.03],
      [0.02, 0.05],
      [-0.06, 0.02],
      [-0.12, 0.04],
      [0.06, -0.03],
      [-0.03, -0.04]
    ].flatMap(([z, y]) => [
      [Forme.sphere(0.009, 6, 4), '#8fd0ff', Forme.placeSimple(0.047, y, z, 0.5, 1, 1)],
      [Forme.sphere(0.009, 6, 4), '#8fd0ff', Forme.placeSimple(-0.047, y, z, 0.5, 1, 1)]
    ]),
    [Forme.sphere(0.05, 9, 6), '#d98a6a', Forme.placeSimple(0, -0.038, 0.125, 0.86, 0.42, 1.15)]
  ],
  0.009,
  vieDuRecif.nombre(1),
  'T'
);
const rcMuM = (() => {
  const P = [];
  for (let i = 0; i < 11; i++) {
    const z = 0.3 - i * 0.075,
      r = (i < 2 ? 0.036 : 0.04) * (i > 6 ? 1 - (i - 6) * 0.19 : 1);
    P.push([Forme.sphere(r, 8, 6), i % 2 ? '#c9b23a' : '#b39a2c', Forme.placeSimple(0, 0, z, 0.75, 1.05, 1.4)]);
  }
  P.push(
    [Forme.sphere(0.5, 6, 4), '#8d7a22', Forme.placeSimple(0, 0.035, -0.08, 0.01, 0.05, 0.62)],
    [Forme.sphere(0.034, 8, 6), '#c9b23a', Forme.placeSimple(0, 0.006, 0.35, 0.75, 0.75, 1.35)],
    ...Forme.yeux(0.022, 0.02, 0.365, 0.006),
    [Forme.sphere(0.03, 8, 5), '#e8d874', Forme.placeSimple(0, -0.018, 0.345, 0.72, 0.4, 1.4)]
  );
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), vieDuRecif.nombre(1), 0.007), 'Q'.repeat(P.length - 1) + 'T', {
    hip: 0.34,
    t: [-0.012, 0.3],
    tl: 0.06
  });
})();
const rcReM = rcF(
  0.13,
  0.024,
  0.022,
  '#7f95a3',
  '#5e7482',
  [
    [Forme.sphere(0.5, 7, 4), '#d6dde0', Forme.placeSimple(0, 0.01, 0.035, 0.016, 0.008, 0.045)],
    [Forme.sphere(0.5, 8, 5), '#3d4f5c', Forme.placeSimple(0, 0, 0, 0.0232, 0.007, 0.132)]
  ],
  0.004,
  4
);
const rcGoM = rcF(
  0.07,
  0.019,
  0.015,
  '#ffe27a',
  '#fff6cf',
  [
    rcBan(0.07, 0.019, 0.015, 0.008, '#d9782e', 0.1),
    rcBan(0.07, 0.019, 0.015, -0.012, '#d9782e', 0.1),
    [Forme.sphere(0.004, 5, 4), '#fff6cf', Forme.placeSimple(0.004, 0.011, 0.024)],
    [Forme.sphere(0.004, 5, 4), '#fff6cf', Forme.placeSimple(-0.004, 0.011, 0.024)]
  ],
  0.0035,
  vieDuRecif.nombre(2)
);
const rcCrM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 8, 6), '#e8503a', Forme.placeSimple(0, 0.01, 0.008, 0.016, 0.017, 0.03)],
    [Forme.sphere(0.5, 7, 5), '#fff0dc', Forme.placeSimple(0, 0.011, -0.012, 0.014, 0.015, 0.018)],
    [Forme.sphere(0.5, 7, 5), '#e8503a', Forme.placeSimple(0, 0.009, -0.026, 0.012, 0.012, 0.018)],
    [Forme.cone(0.009, 0.014, 5), '#fff0dc', Forme.placeSimple(0, 0.006, -0.04, 1.2, 1, 0.5, -Math.PI / 2)],
    [Forme.sphere(0.5, 7, 5), '#e8503a', Forme.placeSimple(0.011, 0.007, 0.03, 0.011, 0.011, 0.026)],
    [Forme.sphere(0.5, 6, 5), '#fff0dc', Forme.placeSimple(-0.01, 0.006, 0.026, 0.007, 0.007, 0.016)],
    rcB(0.003, 0.014, 0.022, 0.5, 0.5, 1, 0.06, 0.0012, 0.0006, '#ffffff', 3),
    rcB(-0.003, 0.014, 0.022, -0.4, 0.7, 1, 0.06, 0.0012, 0.0006, '#ffffff', 3),
    ...Forme.yeux(0.005, 0.018, 0.02, 0.0028)
  ]),
  vieDuRecif.nombre(2),
  0.0035
);
const rcTrM = Forme.enNombreAvecContour(
  Forme.assembler([
    [new THREE.TorusGeometry(0.02, 0.009, 5, 10), '#e9d9a8', Forme.placeSimple(0, 0.003, 0, 1, 1, 0.7, Math.PI / 2)],
    [Forme.cylindre(0.017, 0.013, 0.006, 9), '#3b3328', Forme.placeSimple(0, 0.004, 0)],
    [Forme.sphere(0.012, 6, 4), '#d9c78e', Forme.placeSimple(0.026, 0.003, 0.012, 1, 0.6, 1)]
  ]),
  vieDuRecif.nombre(2),
  0.004
);
/* le pagure : pattes et pinces d'un côté, coquille de l'autre */
const rcPgM = (() => {
  const P = [
    [Forme.sphere(0.5, 8, 6), '#e8643a', Forme.placeSimple(0, 0.02, 0.022, 0.024, 0.02, 0.034)],
    rcB(0.006, 0.026, 0.036, 0.2, 1, 0.3, 0.018, 0.002, 0.002, '#e8643a', 4),
    rcB(-0.006, 0.026, 0.036, -0.2, 1, 0.3, 0.018, 0.002, 0.002, '#e8643a', 4),
    ...Forme.yeux(0.01, 0.046, 0.042, 0.0042),
    [Forme.sphere(0.5, 7, 5), '#ff8a5c', Forme.placeSimple(0.018, 0.014, 0.05, 0.018, 0.015, 0.026)],
    [Forme.sphere(0.5, 7, 5), '#ff8a5c', Forme.placeSimple(-0.016, 0.013, 0.048, 0.013, 0.012, 0.02)],
    ...[
      [0.018, 0.03],
      [-0.018, 0.03],
      [0.02, 0.012],
      [-0.02, 0.012]
    ].map(([x, z]) => [Forme.cylindre(0.0035, 0.002, 0.022, 4), '#c94a2a', Forme.placeSimple(x, 0.011, z)])
  ];
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), vieDuRecif.nombre(2), 0.004), 'B'.repeat(P.length - 4) + 'LLLL', {
    hip: 0.022
  });
})();
const rcCqM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 9, 7), '#ffffff', Forme.placeSimple(0, 0.03, 0, 0.052, 0.052, 0.056)],
    [Forme.sphere(0.5, 8, 6), '#e9d6c0', Forme.placeSimple(0.006, 0.042, -0.024, 0.038, 0.038, 0.04)],
    [Forme.cone(0.014, 0.034, 7), '#ffffff', Forme.placeSimple(0.01, 0.052, -0.048, 1, 1, 1, -1.1)],
    [new THREE.TorusGeometry(0.024, 0.005, 5, 10), '#d99a6a', Forme.placeSimple(0, 0.027, 0.022)]
  ]),
  vieDuRecif.nombre(5),
  0.005
);
/* la raie : deux ailes qui battent lentement, deux cornes qui guident le plancton */
const rcMaM = (() => {
  const P = [
    [Forme.sphere(0.5, 12, 8), '#27324a', Forme.placeSimple(0, 0.008, 0, 0.34, 0.075, 0.46)],
    [Forme.sphere(0.5, 12, 7), '#f2f5f7', Forme.placeSimple(0, -0.012, 0.01, 0.32, 0.055, 0.43)],
    [Forme.sphere(0.5, 6, 4), '#e6ecf0', Forme.placeSimple(0.075, 0.034, 0.08, 0.05, 0.02, 0.12)],
    [Forme.sphere(0.5, 6, 4), '#e6ecf0', Forme.placeSimple(-0.075, 0.034, 0.08, 0.05, 0.02, 0.12)],
    [Forme.cylindre(0.002, 0.009, 0.42, 5), '#27324a', Forme.placeSimple(0, 0.006, -0.4, 1, 1, 1, -Math.PI / 2)],
    [Forme.sphere(0.5, 6, 5), '#27324a', Forme.placeSimple(0.075, -0.006, 0.24, 0.024, 0.028, 0.1)],
    [Forme.sphere(0.5, 6, 5), '#27324a', Forme.placeSimple(-0.075, -0.006, 0.24, 0.024, 0.028, 0.1)],
    [Forme.sphere(0.012, 6, 5), '#0f141f', Forme.placeSimple(0.112, 0.004, 0.185)],
    [Forme.sphere(0.012, 6, 5), '#0f141f', Forme.placeSimple(-0.112, 0.004, 0.185)],
    [Forme.cone(0.02, 0.05, 4), '#27324a', Forme.placeSimple(0, 0.038, -0.19, 0.4, 1, 1, -0.5)]
  ];
  for (const s of [1, -1])
    P.push(
      [
        Forme.sphere(0.5, 10, 6),
        '#27324a',
        new THREE.Matrix4().compose(
          new V3(s * 0.26, 0.006, 0.005),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.32, 0)),
          new V3(0.46, 0.034, 0.25)
        )
      ],
      [
        Forme.sphere(0.5, 9, 5),
        '#f2f5f7',
        new THREE.Matrix4().compose(
          new V3(s * 0.25, -0.006, 0.01),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.32, 0)),
          new V3(0.42, 0.026, 0.22)
        )
      ],
      [
        Forme.cone(0.05, 0.2, 5),
        '#27324a',
        new THREE.Matrix4().compose(
          new V3(s * 0.47, 0.006, -0.09),
          new THREE.Quaternion()
            .setFromEuler(new THREE.Euler(0, 0, -s * 1.57))
            .premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.55, 0))),
          new V3(1, 1, 0.22)
        )
      ]
    );
  return rigUp(Forme.enNombreAvecContour(Forme.assembler(P), 1, 0.01), 'B'.repeat(10) + 'WWWWWW', { hip: 0.2, w: [0.1, 0] });
})();
const rcOeM = Forme.enNombreAvecContour(
  Forme.assembler(
    Array.from({ length: 12 }, (_, i) => [
      Forme.sphere(0.006, 5, 4),
      '#ff9a4a',
      Forme.placeSimple(Math.cos(i * 2.4) * 0.007 * Math.sqrt(i), 0.006, Math.sin(i * 2.4) * 0.007 * Math.sqrt(i))
    ])
  ),
  vieDuRecif.nombre(3),
  0.002
);
const rcGrM = Forme.enNombre(Forme.assembler([[Forme.sphere(0.5, 6, 5), '#ffffff', Forme.placeSimple(0, 0, 0)]]), vieDuRecif.nombre(90)),
  rcCoM = Forme.enNombre(
    Forme.sphere(0.5, 12, 9),
    vieDuRecif.nombre(3),
    new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.3, depthWrite: false })
  );
Z2M.push(rcGrM, rcCoM);
const rcTous = [
  ...rcK,
  rcAnM,
  rcClM,
  rcLaM,
  rcDeM,
  rcPaM,
  rcPeM,
  rcMeM,
  rcMuM,
  rcReM,
  rcGoM,
  rcCrM,
  rcTrM,
  rcPgM,
  rcCqM,
  rcMaM,
  rcOeM,
  rcGrM,
  rcCoM
];

function rcReset() {
  Object.assign(recif, {
    on: 0,
    S: [],
    M: null,
    cy: -1,
    ch: 0,
    py: -1,
    fr: 0,
    tk: 0,
    st: {
      soin: 0,
      triche: 0,
      charge: 0,
      duo: 0,
      prise: 0,
      ponte: 0,
      pagure: 0,
      alerte: 0,
      blanc: 0,
      boucle: 0,
      saut: 0,
      tortue: 0,
      eclos: 0
    }
  });
  for (const v of vagues.r.value) v.set(0, 1, 0, 0);
}
/* le fond, relevé sur une grille puis lu entre les mailles */
const RCG = 21,
  RCE = 1.7;
function rcFond(S) {
  S.g = S.g || new Float32Array(RCG * RCG);
  for (let j = 0; j < RCG; j++)
    for (let i = 0; i < RCG; i++)
      S.g[j * RCG + i] = R * (1 + Planete.altitude(rcV(S, ((i / (RCG - 1)) * 2 - 1) * RCE, ((j / (RCG - 1)) * 2 - 1) * RCE, _xa)));
}
function rcSol(S, x, y) {
  const u = clamp(((x / RCE + 1) / 2) * (RCG - 1), 0, RCG - 1.001),
    v = clamp(((y / RCE + 1) / 2) * (RCG - 1), 0, RCG - 1.001),
    i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    g = S.g,
    k = j * RCG + i;
  return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + RCG] * (1 - a) + g[k + RCG + 1] * a) * b;
}
function rcHaut(S, x, y) {
  let h = rcSol(S, x, y);
  for (const c of S.C) {
    const d = (c.x - x) ** 2 + (c.y - y) ** 2,
      q = rcKR[c.k] * c.z * c.s;
    if (d < q * q) h = Math.max(h, c.r + rcKH[c.k] * c.z * c.s * 0.85);
  }
  return h;
}
function rcSite() {
  let best = null,
    bs = -9;
  for (let k = 0; k < 2600; k++) {
    const q = Sphere.lieuAuHasard(),
      h = Planete.altitude(q);
    if (h > -0.042 || h < -0.08 || Math.abs(q.y) > 0.7 || recif.S.some(s => s.p.dot(q) > Math.cos(0.6))) continue;
    let mi = 9,
      ma = -9,
      sd = 0;
    for (let i = 0; i < 8; i++) {
      const a = Planete.altitude(Sphere.decaler(q, 0.08, i * 0.785, _xa)),
        b = Planete.altitude(Sphere.decaler(q, 0.13, i * 0.785, _xa));
      ma = Math.max(ma, a);
      mi = Math.min(mi, a, b);
      sd += b > -0.012 ? 1 : 0;
    }
    if (ma > -0.034) continue;
    const s = -Sphere.distance(q, contemplation.vc) * 0.8 - Math.abs(h + 0.056) * 14 - sd * 0.3 + (ruisseaux.L || []).length * 0;
    if (s > bs) {
      bs = s;
      best = q;
    }
  }
  return best;
}
function rcPlace(S, r0, r1, m, n = 60) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      d = Math.sqrt(rnd(r0 * r0, r1 * r1)),
      x = d * Math.cos(a),
      y = d * Math.sin(a),
      s = rcSol(S, x, y);
    if (
      s > R - 0.24 ||
      S.C.some(c => Math.hypot(c.x - x, c.y - y) < m + rcKR[c.k] * c.z) ||
      S.T.some(t => Math.hypot(t.x - x, t.y - y) < m + 0.05) ||
      S.A.some(t => Math.hypot(t.x - x, t.y - y) < m + 0.07)
    )
      continue;
    return [x, y, s];
  }
  return null;
}
function rcCor(S, k, x, y, r, z, s = 1) {
  const c = {
    k,
    x,
    y,
    r,
    z: Math.min(z, (R - 0.1 - r) / rcKH[k]),
    s,
    a: rnd(0, TAU),
    c: pick(rcKC[k]),
    al: rnd(0, 0.35),
    bl: 0,
    sen: rnd(0.5, 1.1),
    ph: rnd(0, 9)
  };
  S.C.push(c);
  return c;
}
const rcPois = (S, k, x, y, o) =>
  Object.assign(
    { S, k, x, y, r: R - 0.25, a: rnd(0, TAU), sp: 0, w: rnd(0, 9), st: 'erre', t: rnd(1, 6), ph: rnd(0, 9), sale: rnd(0, 1), po: 0, z: 1 },
    o
  );
function rcStart() {
  rcReset();
  if (!alliances.on) return;
  recif.on = 1;
  recif.cy = ecosysteme.year;
  recif.ch = 0;
  for (let n = 0; n < vieDuRecif.max; n++) {
    const p = rcSite();
    if (!p) break;
    Sphere.repere(p);
    const S = {
      p: p.clone(),
      u: _b1.clone(),
      v: _b2.clone(),
      C: [],
      A: [],
      T: [],
      F: [],
      D: [],
      W: [],
      Q: [],
      H: [],
      Z: [],
      P: [],
      n,
      hc: rnd(25, 45),
      dn: 0,
      m: []
    };
    rcFond(S);
    /* l'entrée du large : là où l'eau est profonde */
    {
      let b = 0,
        bh = 9;
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          h = Math.max(
            Planete.altitude(rcV(S, Math.cos(a) * 1.5, Math.sin(a) * 1.5, _xa)),
            Planete.altitude(rcV(S, Math.cos(a) * 2.4, Math.sin(a) * 2.4, _xa))
          );
        if (h < bh) {
          bh = h;
          b = a;
        }
      }
      S.ent = b;
      S.prof = bh;
    }
    S.st = rcCor(S, 1, 0, 0, rcSol(S, 0, 0), 1.7);
    S.st.c = '#ffcf5e';
    {
      const q = rcPlace(S, 0.3, 0.55, 0.16) || [0.4, 0, rcSol(S, 0.4, 0)];
      S.dh = rcCor(S, 0, q[0], q[1], q[2], 1.7);
      S.dh.c = '#7fd6c8';
    }
    {
      const q = rcPlace(S, 0.35, 0.7, 0.14) || [-0.4, 0, rcSol(S, -0.4, 0)];
      S.mu = rcCor(S, 1, q[0], q[1], q[2], 1.5);
      S.mu.c = '#f59a7a';
    }
    for (let i = 0; i < 3; i++) {
      const q = rcPlace(S, 0.25, 0.8, 0.14);
      if (q) S.A.push({ x: q[0], y: q[1], r: q[2], z: rnd(1.25, 1.5), fed: 0, oe: 0, ph: rnd(0, 9), F: [] });
    }
    for (let i = 0; i < 2; i++) {
      const q = rcPlace(S, 0.3, 0.9, 0.12);
      if (q) S.T.push({ x: q[0], y: q[1], r: q[2], a: rnd(0, TAU), al: 0, k: 1, g: 1, t: rnd(0, 5), fl: 0 });
    }
    for (let i = 0; i < vieDuRecif.cor * 2 && S.C.length < vieDuRecif.cor; i++) {
      const k = [0, 0, 1, 2, 3, 3, 4][i % 7],
        q = rcPlace(S, 0.12, 1.15, 0.02);
      if (q) rcCor(S, k, q[0], q[1], q[2], rnd(0.95, 1.75), rnd(0.6, 1));
    }
    for (const A of S.A)
      for (let i = 0; i < 3; i++) A.F.push(rcPois(S, 'clown', A.x, A.y, { r: A.r + 0.12, A, i, z: [1.25, 1, 0.65][i], st: 'nid' }));
    for (let i = 0; i < 2; i++) S.W.push(rcPois(S, 'labre', 0.05 * i, 0.05, { r: S.st.r + 0.28, i, st: 'danse' }));
    for (let i = 0; i < vieDuRecif.dem; i++)
      S.D.push(rcPois(S, 'dem', S.dh.x + rnd(-0.1, 0.1), S.dh.y + rnd(-0.1, 0.1), { r: S.dh.r + 0.3, z: rnd(0.8, 1.15), hid: 0 }));
    for (let i = 0; i < 2; i++) S.F.push(rcPois(S, 'pap', rnd(-0.6, 0.6), rnd(-0.6, 0.6)));
    for (let i = 0; i < 3; i++) S.F.push(rcPois(S, 'per', rnd(-0.7, 0.7), rnd(-0.7, 0.7), { z: rnd(0.85, 1.15), ven: 0 }));
    S.G = rcPois(S, 'mer', 0.7, 0.3, { r: R - 0.3 });
    S.F.push(S.G);
    S.U = rcPois(S, 'mur', S.mu.x, S.mu.y, { r: S.mu.r + 0.05, st: 'trou' });
    for (let i = 0; i < 5; i++) {
      const q = rcPlace(S, 0.2, 1, 0.05);
      if (!q) continue;
      S.Z.push({
        x: q[0],
        y: q[1],
        a: rnd(0, TAU),
        z: 0.8 + i * 0.14,
        c: ['#ffb98a', '#d8c2ff', '#ffd9a0', '#a8dcd2', '#ffb0c0'][i],
        h: null,
        ph: 0
      });
    }
    for (let i = 0; i < 2 && S.Z[i]; i++) {
      const z = S.Z[i];
      S.H.push({
        S,
        x: z.x,
        y: z.y,
        a: rnd(0, TAU),
        st: 'marche',
        t: rnd(4, 9),
        z,
        an: 1,
        gr: rnd(0, 0.7),
        w: 0,
        vit: 0,
        ph: rnd(0, 9),
        rk: 0
      });
      z.h = S.H[i];
    }
    recif.S.push(S);
    vagues.r.value[n].set(p.x, p.y, p.z, vieDuRecif.rad);
  }
  recif.M = {
    st: 'loin',
    t: rnd(12, 25),
    S: null,
    x: 0,
    y: 0,
    r: R - 0.6,
    a: 0,
    w: 0,
    sale: 0.8,
    bk: 0,
    lp: -1,
    sp: 0,
    E: [0, 1, 2].map(i => ({ i, k: 0, t: rnd(4, 14), ph: rnd(0, 9) }))
  };
  if (recif.S.length) refresh();
}

/* nager vers un point : on tourne d'abord, on accélère ensuite, on passe au-dessus du corail */
function rcNage(f, x, y, r, sp, dt, o = {}) {
  const dx = x - f.x,
    dy = y - f.y,
    d = Math.hypot(dx, dy),
    da = d > 0.004 ? rcAng(Math.atan2(dy, dx) - f.a) : 0,
    tn = (o.tn || 3.2) * dt;
  f.a += clamp(da, -tn, tn);
  f.vir = (f.vir || 0) + (clamp(da, -1, 1) - (f.vir || 0)) * Math.min(1, dt * 4);
  const v = sp * Math.min(1, d / 0.1) * Math.max(0.12, Math.cos(da));
  f.sp += (v - f.sp) * Math.min(1, dt * 4);
  f.x += Math.cos(f.a) * f.sp * dt;
  f.y += Math.sin(f.a) * f.sp * dt;
  f.w += (3 + f.sp * 70) * dt;
  if (!o.ras) r = Math.max(r, rcHaut(f.S, f.x + Math.cos(f.a) * 0.05, f.y + Math.sin(f.a) * 0.05) + (o.e || 0.05));
  r = Math.min(r, R - 0.06);
  const vr = clamp((r - f.r) * 2.5, -0.24, 0.24);
  f.r += vr * dt;
  f.pit = (f.pit || 0) + (clamp(-vr * 2.4, -0.6, 0.6) - (f.pit || 0)) * Math.min(1, dt * 4);
  return d;
}
const rcD2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  rcRi = (S, r0, r1) => {
    const a = rnd(0, TAU),
      d = rnd(r0, r1);
    return [d * Math.cos(a), d * Math.sin(a)];
  };
function rcGrain(S, x, y, r, c, s, l, vx, vy, vr) {
  if (S.P.length < 88) S.P.push({ x, y, r, c, s, l, t: 0, vx, vy, vr });
}
const rcSable = (S, x, y, r, n) => {
  for (let i = 0; i < n; i++)
    rcGrain(
      S,
      x,
      y,
      r,
      i % 2 ? '#fff4d0' : '#ecdba2',
      rnd(0.01, 0.02),
      rnd(1.2, 2.4),
      rnd(-0.05, 0.05),
      rnd(-0.05, 0.05),
      rnd(-0.03, 0.05)
    );
};

/* --- la station de nettoyage : on attend son tour, on se tient tranquille --- */
function rcSoin(f, dt) {
  const S = f.S,
    Q = S.Q,
    i = Q.indexOf(f);
  f.sale += dt / (f.k === 'mer' ? 60 : 85);
  if (i < 0) {
    if (f.sale > 1 && S.nd > 0.05 && f.st === 'erre' && Q.length < 3) {
      Q.push(f);
      f.at = 0;
      f.sv = 0;
    } else return false;
  }
  const j = Q.indexOf(f),
    st = S.st;
  f.at += dt;
  if (f.sec > 0) {
    f.sec -= dt;
    const w = S.W[f.sw || 0];
    rcNage(f, w.x, w.y, w.r, 0.3, dt, { tn: 6 });
    f.po = 0;
    if (f.sec <= 0) {
      Q.splice(j, 1);
      f.sale = 0.35;
      f.st = 'erre';
      f.t = 0;
    }
    return true;
  }
  if (j === 0) {
    const d = rcNage(f, st.x + 0.02, st.y, st.r + 0.32, 0.16, dt);
    if (d < 0.09) {
      if (!f.sv) {
        f.sv = 0.01;
        if (f.k !== 'mer' || Math.random() < 0.5) {
          contemplation.evenement('soin', S.p);
          Sons.bruit('soin', S.p);
        }
        Carnet.remarquer('soin', S.p);
      }
      f.sv += dt;
      f.po += (1 - f.po) * Math.min(1, dt * 2);
      f.sale -= dt * 0.1;
      if (f.sale <= 0) {
        Q.splice(j, 1);
        f.sale = 0;
        f.st = 'erre';
        f.t = 0;
        recif.st.soin++;
      }
    }
  } else {
    const a = S.ent + j * 0.9;
    rcNage(
      f,
      st.x + Math.cos(a) * (0.22 + 0.16 * j),
      st.y + Math.sin(a) * (0.22 + 0.16 * j),
      st.r + 0.26 + 0.04 * Math.sin(T * 0.7 + f.ph),
      0.13,
      dt
    );
    f.po = 0;
  }
  if (f.at > 60 || S.nd < -0.05) {
    Q.splice(Q.indexOf(f), 1);
    f.sale = 0.5;
    f.st = 'erre';
    f.t = 0;
  }
  if (!Q.includes(f)) f.po = 0;
  return true;
}
function rcLabre(S, dt) {
  const M = recif.M,
    h = S.Q[0] && S.Q[0].sv > 0 ? S.Q[0] : M.S === S && M.st === 'soin' ? M : S.to || null;
  S.hote = h;
  S.tri = (S.tri || 0) - dt;
  for (const w of S.W) {
    if (S.nd < -0.05) {
      rcNage(w, S.st.x + 0.1, S.st.y + 0.06 * w.i, S.st.r + 0.04, 0.08, dt, { ras: 1 });
      w.st = 'dort';
      continue;
    }
    if (w.fu > 0) {
      w.fu -= dt;
      const a = T * 1.7 + w.i * 3;
      rcNage(w, S.st.x + Math.cos(a) * 0.45, S.st.y + Math.sin(a) * 0.45, S.st.r + 0.3, 0.42, dt, { tn: 9 });
      continue;
    }
    if (h) {
      w.st = 'soigne';
      const g = h.k === 'mer' ? 0.16 : h.k === 'per' ? 0.09 : h.k === 'pap' ? 0.05 : h === M ? 0.3 : 0.16;
      if ((w.t -= dt) <= 0) {
        w.t = rnd(0.6, 1.8);
        w.of = h.k === 'mer' && Math.random() < 0.4 ? 0 : rnd(-1, 1);
        w.sd = Math.random() < 0.5 ? 1 : -1;
      }
      const o = w.of || 0,
        b = h.k === 'mer' && o === 0,
        c = Math.cos(h.a),
        s = Math.sin(h.a),
        l = b ? g * 1.25 : o * g,
        q = b ? 0 : (w.sd || 1) * g * 0.34;
      const d = rcNage(w, h.x + c * l - s * q, h.y + s * l + c * q, h.r + (b ? -0.02 : w.i ? 0.03 : -0.03), 0.3, dt, { ras: 1, tn: 8 });
      w.bec = d < 0.04 ? 1 : 0;
      if (d < 0.04) w.a += rcAng(Math.atan2(h.y - w.y, h.x - w.x) - w.a) * Math.min(1, dt * 6);
    } else {
      w.st = 'danse';
      w.bec = 0;
      rcNage(
        w,
        S.st.x + 0.06 * Math.cos(T * 0.8 + w.i * 3),
        S.st.y + 0.06 * Math.sin(T * 0.8 + w.i * 3),
        S.st.r + 0.26 + 0.06 * Math.sin(T * 5 + w.i),
        0.16,
        dt,
        { tn: 6 }
      );
    }
  }
  /* la petite tricherie : une bouchée de mucus. Plus il y a de témoins, moins elle arrive */
  if (h && h.S && h !== M && !h.to && h.sv > 2 && S.tri <= 0) {
    S.tri = 4;
    if (Math.random() < (S.Q.length > 1 ? 0.04 : 0.2)) {
      h.sec = 2.4;
      h.sw = (Math.random() * 2) | 0;
      h.po = 0;
      S.W[h.sw].fu = 2.6;
      S.tri = 30;
      recif.st.triche++;
      contemplation.evenement('triche', S.p);
      Carnet.remarquer('triche', S.p);
    }
  }
}

/* --- l'anémone et ses clowns --- */
function rcClowns(S, A, dt) {
  A.fed = Math.max(0, A.fed - dt * 0.25);
  const men = S.m.some(m => rcD2(m, A) < 0.34),
    [F, Ma] = A.F,
    nuit = S.nd < -0.05;
  if (ecosysteme.si < 2 && !A.oe && A.oy !== ecosysteme.year && !nuit && A.F.length < 5 && Math.random() < dt * 0.02) {
    A.oe = 0.01;
    A.oy = ecosysteme.year;
  }
  if (A.oe) {
    A.oe += dt;
    if ((A.oe > 60 && nuit) || A.oe > 200) {
      A.oe = 0;
      recif.st.eclos++;
      for (let i = 0; i < 14; i++)
        rcGrain(S, A.x + 0.09, A.y, A.r + 0.02, '#ffb070', 0.008, rnd(3, 5), rnd(-0.04, 0.04), rnd(-0.04, 0.04), rnd(0.04, 0.09));
      if (A.F.length < 4) A.F.push(rcPois(S, 'clown', A.x + 0.08, A.y, { r: A.r + 0.05, A, i: 3, z: 0.35, st: 'nid' }));
    }
  }
  for (const f of A.F) {
    f.t -= dt;
    if (f.i > 1 && f.z < 0.8) f.z += dt * 0.0012;
    const nid = (sp, h = 0.15, e = 0.06) =>
      rcNage(
        f,
        A.x + e * Math.cos(T * (0.9 + f.i * 0.13) + f.ph),
        A.y + e * Math.sin(T * (1.13 - f.i * 0.1) + f.ph * 2),
        A.r + h + 0.02 * Math.sin(T * 1.7 + f.ph),
        sp,
        dt,
        { ras: 1, tn: 5 }
      );
    if (men) {
      nid(0.2, 0.055, 0.02);
      f.st = 'nid';
      f.cac = 1;
      f.m = 0;
      continue;
    }
    f.cac = 0;
    if (nuit) {
      nid(0.05, 0.06, 0.03);
      f.st = 'dort';
      continue;
    }
    if (f.st === 'dort') f.st = 'nid';
    if (f.st === 'charge') {
      const p = f.but;
      if (!p || f.t <= 0) {
        f.st = 'nid';
        f.t = 5;
        continue;
      }
      if (rcNage(f, p.x, p.y, p.r, 0.42, dt, { tn: 9, ras: 1 }) < 0.07 && p.st !== 'fuit') {
        p.st = 'fuit';
        p.t = 4.5;
        p.de = A;
        p.coup = 1;
        recif.st.charge++;
        contemplation.evenement('clown', S.p);
        Carnet.remarquer('clown', S.p);
        f.t = 1.4;
      }
      if (rcD2(f, A) > 0.5) f.t = 0;
      continue;
    }
    if (f.st === 'plancton') {
      if (!f.m) {
        if (rcNage(f, A.x + f.ox, A.y + f.oy, R - 0.08, 0.15, dt) < 0.05 || f.t <= 0) {
          f.m = 1;
          f.t = 9;
        }
      } else if ((nid(0.17) < 0.05 && f.r < A.r + 0.15) || f.t <= 0) {
        f.m = 0;
        f.st = 'nid';
        f.t = rnd(8, 20);
        A.fed = 1;
      }
      continue;
    }
    if (f.i === 1 && A.oe) {
      rcNage(f, A.x + 0.1, A.y + 0.012, A.r + 0.035, 0.1, dt, { ras: 1 });
      f.ev = 1;
      f.w += dt * 14;
      continue;
    }
    f.ev = 0;
    nid(f.i ? 0.09 : 0.075);
    if (f.t <= 0) {
      f.t = rnd(6, 16);
      if (f.i < 3 && Math.random() < 0.6) {
        f.st = 'plancton';
        [f.ox, f.oy] = rcRi(S, 0.05, 0.16);
        f.t = 9;
      }
    }
  }
}

/* --- papillons, perroquets, mérou --- */
function rcLibres(S, dt) {
  for (const f of S.F) {
    f.t -= dt;
    f.je = Math.max(0, (f.je || 0) - dt);
    const men = f.k !== 'mer' && f.k !== 'per' && S.m.find(m => rcD2(m, f) < 0.3);
    if (men && f.st !== 'fuit') {
      f.st = 'fuit';
      f.t = 3;
      f.de = men;
      const i = S.Q.indexOf(f);
      if (i >= 0) S.Q.splice(i, 1);
    }
    if (f.st === 'fuit') {
      const a = Math.atan2(f.y - f.de.y, f.x - f.de.x);
      rcNage(f, clamp(f.x + Math.cos(a) * 0.5, -1, 1), clamp(f.y + Math.sin(a) * 0.5, -1, 1), R - 0.2, 0.36, dt, { tn: 7 });
      f.po = 0;
      if (f.t <= 0) {
        f.st = 'erre';
        f.t = 0;
      }
      continue;
    }
    if (f.k === 'mer' && vieDuRecif.merou(S, f, dt)) continue;
    if (S.nd < -0.07) {
      if (!f.lit) {
        const c = pick(S.C);
        f.lit = [c.x + rnd(-0.12, 0.12), c.y + rnd(-0.12, 0.12)];
      }
      const d = rcNage(f, f.lit[0], f.lit[1], rcSol(S, ...f.lit) + 0.06 * (f.k === 'mer' ? 1.6 : 1), 0.1, dt, { e: 0.045 });
      f.st = 'dort';
      f.po = 0;
      f.coc = f.k === 'per' && d < 0.06 ? Math.min(1, (f.coc || 0) + dt * 0.25) : 0;
      continue;
    }
    if (f.st === 'dort') {
      f.st = 'erre';
      f.t = rnd(0, 4);
      f.lit = null;
      f.coc = 0;
    }
    if (rcSoin(f, dt)) continue;
    if (f.st === 'broute') {
      const c = f.c,
        g = c.A ? 0.1 : rcKR[c.k] * c.z * c.s + (f.k === 'per' ? 0.055 : 0.035),
        top = c.A ? c.r + 0.12 : c.r + rcKH[c.k] * c.z * c.s * 0.6,
        d = rcNage(f, c.x + Math.cos(f.ang) * g, c.y + Math.sin(f.ang) * g, top, 0.15, dt, { ras: 1 });
      if (d < 0.05) {
        f.a += rcAng(Math.atan2(c.y - f.y, c.x - f.x) - f.a) * Math.min(1, dt * 5);
        if ((f.bt = (f.bt || 0) - dt) <= 0) {
          f.bt = f.k === 'per' ? 1.1 : 0.7;
          f.je = 0.35;
          if (f.k === 'per') {
            c.al = Math.max(0, c.al - 0.13);
            f.ven++;
            if (Math.random() < 0.5)
              rcGrain(
                S,
                f.x + Math.cos(f.a) * 0.09,
                f.y + Math.sin(f.a) * 0.09,
                f.r,
                '#dfe8a0',
                0.009,
                1,
                rnd(-0.05, 0.05),
                rnd(-0.05, 0.05),
                -0.03
              );
          }
        }
      } else f.t += dt * 0.5;
      if (c.A) {
        const cl = c.A.F[0];
        if (d < 0.3 && cl && !['charge'].includes(cl.st) && !cl.cac) {
          cl.st = 'charge';
          cl.but = f;
          cl.t = 5;
          cl.m = 0;
        }
      }
      if (f.t <= 0) {
        f.st = 'erre';
        f.t = rnd(2, 6);
        f.c = null;
      }
      continue;
    }
    if (!f.tg || f.t <= 0) {
      f.t = rnd(4, 9);
      f.tg = rcRi(S, 0.15, 0.95);
      f.hr = f.k === 'mer' ? R - 0.32 : R - rnd(0.12, 0.3);
      const x = Math.random();
      if (f.k === 'per' && x < 0.75) {
        f.c = S.C.reduce((a, b) => (b.al - rcD2(b, f) * 0.25 > a.al - rcD2(a, f) * 0.25 ? b : a));
        f.st = 'broute';
        f.ang = rnd(0, TAU);
        f.t = rnd(6, 11);
      } else if (f.k === 'pap' && x < 0.6) {
        const A = x < 0.33 && pick(S.A);
        f.c = A ? { A, x: A.x, y: A.y, r: A.r } : pick(S.C);
        f.st = 'broute';
        f.ang = rnd(0, TAU);
        f.t = rnd(4, 8);
      }
      if (f.st === 'broute') continue;
    }
    rcNage(f, f.tg[0], f.tg[1], f.hr, f.k === 'mer' ? 0.085 : 0.12, dt, { tn: 2 });
    if (f.k === 'per' && f.ven > 7) {
      f.ven = 0;
      f.nu = 1.6;
    }
    if (f.nu > 0) {
      f.nu -= dt;
      if (Math.random() < dt * 16)
        rcGrain(
          S,
          f.x - Math.cos(f.a) * 0.09,
          f.y - Math.sin(f.a) * 0.09,
          f.r - 0.02,
          '#fff6d8',
          rnd(0.007, 0.013),
          3.4,
          rnd(-0.02, 0.02),
          rnd(-0.02, 0.02),
          -0.09
        );
    }
  }
}

function rcMurene(S, dt) {
  const u = S.U,
    h = S.dh,
    o = S.mu;
  u.t -= dt;
  u.gob = Math.max(0, (u.gob || 0) - dt);
  S.G.gob = Math.max(0, (S.G.gob || 0) - dt);
  if (u.st === 'trou') {
    u.x = o.x + Math.cos(S.ent) * 0.1;
    u.y = o.y + Math.sin(S.ent) * 0.1;
    u.a = S.ent;
    u.r = o.r + 0.04;
    u.k2 = Math.max(0, (u.k2 || 0) - dt);
    u.w += dt * 1.2;
    u.sp = 0;
    u.pit = 0;
    return;
  }
  u.k2 = Math.min(1, (u.k2 || 0) + dt);
  if (u.st === 'sort') {
    if (rcNage(u, h.x, h.y, h.r + 0.1, 0.19, dt, { ras: 1, tn: 2.6 }) < 0.1 || u.t <= 0) {
      u.st = 'fouille';
      u.t = 6;
      u.ess = 0;
      rcSable(S, h.x, h.y, h.r + 0.04, 6);
    }
  } else if (u.st === 'fouille') {
    rcNage(u, h.x + 0.09 * Math.cos(T * 1.6), h.y + 0.09 * Math.sin(T * 1.6), h.r + 0.08, 0.16, dt, { ras: 1, tn: 4 });
    if (u.t <= 0) {
      u.st = 'retour';
      u.t = 14;
    }
  } else {
    const x = o.x + Math.cos(S.ent) * 0.16,
      y = o.y + Math.sin(S.ent) * 0.16;
    if (rcNage(u, x, y, o.r + 0.07, 0.19, dt, { ras: 1, tn: 2.6 }) < 0.06 || u.t <= 0) u.st = 'trou';
  }
}

/* --- le gobie voit, la crevette creuse : une antenne posée sur la queue --- */
function rcGobie(S, t, dt) {
  const M = recif.M,
    dan = S.m.some(m => rcD2(m, t) < 0.34) || rcD2(S.G, t) < 0.22 || (M.S === S && M.st !== 'loin' && rcD2(M, t) < 0.3);
  if (dan) {
    if (!(t.al > 0)) {
      t.fl = 0.5;
      recif.st.alerte++;
      if (S.G.st !== 'dort') {
        Carnet.remarquer('gobie', S.p);
        Sons.bruit('clac', S.p);
        if (Math.random() < 0.3) contemplation.evenement('gobie', S.p);
      }
    }
    t.al = rnd(3, 5);
  }
  t.al -= dt;
  t.fl = Math.max(0, t.fl - dt);
  const nuit = S.nd < -0.03,
    ren = (t.al > 0 && t.fl <= 0.25) || nuit;
  t.g += ((ren ? 0 : 1) - t.g) * Math.min(1, dt * (ren ? 9 : 1.2));
  if (ren) t.k = Math.max(0, t.k - dt * 5);
  else if (t.g > 0.8) {
    t.t += dt;
    const q = t.t % 7;
    t.k = q < 2.6 ? q / 2.6 : q < 3.3 ? 1 : q < 5.4 ? 1 - (q - 3.3) / 2.1 : 0;
    t.po = q < 2.9;
    if (q >= 2.9 && q - dt < 2.9) rcSable(S, t.x + Math.cos(t.a + 0.8) * 0.085, t.y + Math.sin(t.a + 0.8) * 0.085, t.r + 0.012, 4);
  }
}

/* --- le pagure : il grandit, il déménage, et l'anémone suit --- */
function rcPagure(S, h, dt) {
  h.t -= dt;
  h.gr += dt / 280;
  h.vit = 0;
  const go = (x, y, v) => {
    const d = Math.hypot(x - h.x, y - h.y),
      da = rcAng(Math.atan2(y - h.y, x - h.x) - h.a);
    h.a += clamp(da, -1.6 * dt, 1.6 * dt);
    const q = v * Math.max(0, Math.cos(da)) * Math.min(1, d / 0.02);
    h.x += Math.cos(h.a) * q * dt;
    h.y += Math.sin(h.a) * q * dt;
    h.vit = q;
    h.w += q * dt * 260;
    return d;
  };
  const peur = S.m.some(m => rcD2(m, h) < 0.25) || S.nd < -0.1;
  h.rk += ((peur && h.st !== 'nu' ? 1 : 0) - h.rk) * Math.min(1, dt * 4);
  if (h.rk > 0.5) return;
  if (h.st === 'marche') {
    if (!h.tg || h.t <= 0 || go(h.tg[0], h.tg[1], 0.032) < 0.01) {
      if (h.gr > 1) {
        const z = S.Z.filter(z => !z.h).sort((a, b) => rcD2(a, h) - rcD2(b, h))[0];
        if (z) {
          h.st = 'visite';
          h.nz = z;
          h.t = 60;
          return;
        }
      }
      if (h.tg && Math.random() < 0.5) {
        h.st = 'mange';
        h.t = rnd(3, 7);
      }
      h.tg = null;
      const q = rcPlace(S, 0.15, 1, 0.02, 20);
      if (q) {
        h.tg = q;
        if (h.st === 'marche') h.t = rnd(8, 20);
      }
    }
  } else if (h.st === 'mange') {
    if (h.t <= 0) {
      h.st = 'marche';
      h.t = rnd(8, 20);
    }
  } else if (h.st === 'visite') {
    const z = h.nz,
      a = z.a;
    if (go(z.x + Math.cos(a) * 0.07, z.y + Math.sin(a) * 0.07, 0.034) < 0.012) {
      h.st = 'tate';
      h.t = 4;
    } else if (h.t <= 0) h.st = 'marche';
  } else if (h.st === 'tate') {
    const z = h.nz;
    h.a += rcAng(Math.atan2(z.y - h.y, z.x - h.x) - h.a) * Math.min(1, dt * 4);
    if (h.t <= 0) {
      const o = h.z;
      o.h = null;
      o.x = h.x;
      o.y = h.y;
      o.a = h.a;
      h.st = 'nu';
      h.t = 1.4;
      h.oz = o;
      h.z = null;
      h.an = 0;
      recif.st.pagure++;
      contemplation.evenement('pagure', S.p);
      Carnet.remarquer('pagure', S.p);
    }
  } else if (h.st === 'nu') {
    const z = h.nz;
    go(z.x, z.y, 0.07);
    if (h.t <= 0) {
      h.x = z.x;
      h.y = z.y;
      h.a = z.a;
      z.h = h;
      h.z = z;
      h.st = 'porte';
      h.t = 5;
    }
  } else if (h.st === 'porte') {
    h.an = clamp(1 - h.t / 5, 0, 1);
    if (h.t <= 0) {
      h.an = 1;
      h.gr = 0;
      h.st = 'marche';
      h.t = 0;
      const o = h.oz;
      if (o) o.z = clamp(o.z, 0.8, 1.4);
    }
  }
}

/* --- la raie manta --- */
function rcManta(dt) {
  const m = recif.M;
  if (!m) return;
  m.t -= dt;
  m.w += dt * (1.5 + m.sp * 5);
  const S = m.S,
    nag = (x, y, r, sp, tn = 0.9) => {
      const dx = x - m.x,
        dy = y - m.y,
        d = Math.hypot(dx, dy),
        da = rcAng(Math.atan2(dy, dx) - m.a),
        q = clamp(da, -tn, tn);
      m.a += q * dt;
      m.bk += (clamp(-q * 0.55, -0.6, 0.6) - m.bk) * Math.min(1, dt * 1.4);
      m.sp += (sp - m.sp) * Math.min(1, dt);
      m.x += Math.cos(m.a) * m.sp * dt;
      m.y += Math.sin(m.a) * m.sp * dt;
      m.r += clamp(r - m.r, -0.12 * dt, 0.12 * dt);
      return d;
    };
  for (const e of m.E) {
    e.t -= dt;
    if (e.t <= 0) {
      e.t = e.k > 0 ? rnd(9, 22) : rnd(3, 5);
      e.on = !e.on && m.st !== 'part';
    }
    e.k += ((e.on ? 1 : 0) - e.k) * Math.min(1, dt * 1.3);
  }
  if (m.st === 'loin') {
    if (m.t <= 0 && recif.S.length) {
      m.S = pick(recif.S);
      if (m.S.prof > -0.03) {
        m.t = 20;
        m.S = recif.S.find(s => s.prof < -0.03);
        if (!m.S) return;
      }
      const a = m.S.ent;
      m.x = Math.cos(a) * 2.5;
      m.y = Math.sin(a) * 2.5;
      m.a = a + Math.PI;
      m.r = R - 0.4;
      m.st = 'vient';
      m.sp = 0.2;
      m.sale += 0.5;
      m.vu = 0;
    }
    return;
  }
  m.x = clamp(m.x, -3.2, 3.2);
  m.y = clamp(m.y, -3.2, 3.2);
  if (m.st === 'vient') {
    if (nag(Math.cos(S.ent) * 0.5, Math.sin(S.ent) * 0.5, R - 0.2, 0.22) < 0.25) {
      m.st = 'tourne';
      m.t = rnd(26, 40);
      m.gi = Math.random() < 0.5 ? 1 : -1;
      contemplation.evenement('manta', S.p);
    }
  } else if (m.st === 'tourne') {
    const a = Math.atan2(m.y, m.x) + m.gi * 0.55;
    nag(Math.cos(a) * 0.66, Math.sin(a) * 0.66, R - 0.19, 0.21, 1.1);
    if (m.sale > 1 && S.nd > 0 && !S.Q.length && m.t < 24) {
      m.st = 'soin';
      m.t = 20;
    } else if (S.nd < 0.1 && m.lp < 0 && Math.random() < dt * 0.09) {
      m.lp = 0;
      recif.st.boucle++;
      contemplation.evenement('boucle', S.p);
      Carnet.remarquer('boucle', S.p);
    }
    if (m.lp >= 0 && (m.lp += dt / 3.6) >= 1) m.lp = -1;
    if (m.t <= 0 && m.lp < 0) {
      m.st = 'part';
      m.t = 30;
    }
  } else if (m.st === 'soin') {
    const a = Math.atan2(m.y - S.st.y, m.x - S.st.x) + m.gi * 0.8;
    nag(S.st.x + Math.cos(a) * 0.17, S.st.y + Math.sin(a) * 0.17, Math.max(R - 0.2, S.st.r + 0.3), 0.075, 0.7);
    m.sale -= dt * 0.07;
    if (m.t < 19 && !m.vu) {
      m.vu = 1;
      Carnet.remarquer('mantasoin', S.p);
      contemplation.evenement('mantasoin', S.p);
    }
    if (m.sale <= 0 || m.t <= 0) {
      m.st = 'tourne';
      m.t = rnd(8, 16);
      recif.st.soin++;
    }
  } else if (m.st === 'part') {
    if (nag(Math.cos(S.ent) * 2.5, Math.sin(S.ent) * 2.5, R - 0.3, 0.3) < 0.4 || m.t <= 0) {
      if (Math.random() < 0.65 && m.t > 0) {
        m.st = 'saut';
        m.t = 0;
        m.s0 = 1;
        m.a = S.ent;
      } else {
        m.st = 'loin';
        m.t = rnd(40, 80);
        m.S = null;
      }
    }
  } else if (m.st === 'saut') {
    m.t += dt * 0;
    m.sj = (m.sj || 0) + dt / 2;
    const k = m.sj;
    m.x += Math.cos(m.a) * 0.42 * dt;
    m.y += Math.sin(m.a) * 0.42 * dt;
    m.r = R - 0.3 + Math.sin(Math.PI * clamp(k, 0, 1)) * 0.95;
    const q = rcV(S, m.x, m.y, _xc);
    if (k > 0.12 && m.s0 === 1) {
      m.s0 = 2;
      lancerGerbe(0, q, ['#ffffff', '#cfeeff'], 14, 0.6, 2, 0.9, 0.06, 3);
      Sons.bruit('splash', q);
      recif.st.saut++;
      contemplation.evenement('mantasaut', q);
      Carnet.remarquer('mantasaut', q);
    }
    if (k > 0.88 && m.s0 === 2) {
      m.s0 = 3;
      lancerGerbe(0, q, ['#ffffff', '#cfeeff', '#a8dcf5'], 26, 1, 2.4, 1.1, 0.08, 3);
      Sons.bruit('splash', q);
    }
    if (k >= 1) {
      m.sj = 0;
      m.st = 'loin';
      m.t = rnd(40, 80);
      m.S = null;
    }
  }
}

function rcSim(dt) {
  if (!recif.on || relief.play) return;
  if (recif.cy !== ecosysteme.year) {
    recif.cy = ecosysteme.year;
    const x = Math.random();
    recif.ch = x < 0.4 ? 0 : rnd(0.55, 1);
  }
  rcManta(dt);
  for (const S of recif.S) {
    S.nd = S.p.dot(directionDuSoleil);
    S.m = [];
    if (S.G.st === 'chasse') S.m.push(S.G);
    if (S.U.st !== 'trou') S.m.push(S.U);
    if (S.fy !== ecosysteme.year && ((ecosysteme.si === 0 && ecosysteme.f > 0.35) || ecosysteme.si === 1) && S.nd < -0.12) {
      S.fy = ecosysteme.year;
      S.fr = 22;
      recif.st.ponte++;
      contemplation.evenement('recifponte', S.p);
      Carnet.remarquer('recifponte', S.p);
    }
    if (S.fr > 2 && Math.random() < dt * 9) {
      const c = pick(S.C);
      if (c.bl < 0.6 && c.k !== 4)
        for (let i = 0; i < 2; i++)
          rcGrain(
            S,
            c.x + rnd(-0.05, 0.05),
            c.y + rnd(-0.05, 0.05),
            c.r + rcKH[c.k] * c.z * c.s,
            pick(['#ff9fc6', '#ffc2dc', '#ff8a9e']),
            rnd(0.012, 0.02),
            rnd(4, 7),
            rnd(-0.02, 0.02),
            rnd(-0.02, 0.02),
            rnd(0.06, 0.1)
          );
    }
    rcLibres(S, dt);
    rcMurene(S, dt);
    rcLabre(S, dt);
    for (const A of S.A) rcClowns(S, A, dt);
    vieDuRecif.demandes(S, dt);
    for (const t of S.T) rcGobie(S, t, dt);
    for (const h of S.H) rcPagure(S, h, dt);
    let x = 0;
    for (const g of S.P) {
      g.t += dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.r = Math.min(R - 0.01, g.r + g.vr * dt);
      if (g.t > g.l) x = 1;
    }
    if (x) S.P = S.P.filter(g => g.t <= g.l);
  }
  if ((recif.tk += dt) > 1) {
    for (const S of recif.S) {
      vieDuRecif.vie(S, recif.tk);
    }
    recif.tk = 0;
    if ((recif.gt = (recif.gt || 0) + 1) > 45) {
      recif.gt = 0;
      for (const S of recif.S) {
        rcFond(S);
        for (const L of [S.C, S.A, S.T]) for (const c of L) c.r = rcSol(S, c.x, c.y);
      }
    }
  }
}

function rcFrame(rdt, now) {
  for (const m of rcTous) m.count = 0;
  if (!recif.on || relief.play) return;
  teintesDuRecif.value = now;
  const vc = contemplation.vc,
    cv = Math.cos(0.85),
    pl = plongee.k > 0.8;
  let S = null;
  const met = (m, x, y, r, a, sc, p = 0, ro = 0, yw = 0, sy = 1) => {
    const i = m.count;
    if (i >= m.instanceMatrix.count) return -1;
    rcV(S, x, y, _xa);
    if (pl) {
      const d = _xc.copy(_xa).multiplyScalar(r).distanceTo(camera.position),
        q = m === rcAnM || rcK.includes(m) ? 0.3 : 0.12;
      sc *= Math.max(0.001, clamp((d - q) / 0.2, 0, 1));
    }
    _xb.set(0, 0, 0).addScaledVector(S.u, Math.cos(a)).addScaledVector(S.v, Math.sin(a));
    Dessin.repereEn(_xa, _xb, r, sc, p, ro, yw, sy);
    m.setMatrixAt(i, _zM);
    m.count++;
    return i;
  };
  const fi = (m, f, sc, am, o = {}) => {
    if (f.S) {
      const i = met(
        m,
        f.x,
        f.y,
        f.r + 0.006 * Math.sin(now * 1.6 + f.ph),
        f.a,
        sc,
        (f.pit || 0) + (o.p || 0),
        clamp((f.vir || 0) * -0.3, -0.5, 0.5) + (o.ro || 0),
        o.y || 0
      );
      if (i >= 0) {
        rgSet(m, i, -f.w * 2.2, am * (0.5 + Math.min(1, f.sp * 5)), 0, 0, 0, 0, 0, o.j || 0);
        if (o.c) {
          m.setColorAt(i, o.c);
          m.ic = 1;
        }
      }
      return i;
    }
  };
  for (S of recif.S) {
    if (S.p.dot(vc) < cv) continue;
    const st = S.st;
    for (const c of S.C) {
      const i = met(rcK[c.k], c.x, c.y, c.r - 0.005, c.a, c.z * c.s);
      if (i < 0) continue;
      rcC
        .set(c.c)
        .lerp(rcAl, c.al * 0.62)
        .lerp(rcBl, c.bl * 0.92);
      rcK[c.k].setColorAt(i, rcC);
    }
    for (const A of S.A) {
      const nk = clamp(-S.nd * 6, 0, 1),
        i = met(
          rcAnM,
          A.x,
          A.y,
          A.r - 0.004,
          A.ph,
          A.z * (1 + 0.08 * A.fed * Math.sin(now * 5)),
          0,
          0,
          0,
          1 - 0.3 * nk + 0.05 * Math.sin(now * 0.8 + A.ph)
        );
      if (i >= 0) rcAnM.setColorAt(i, rcC.set('#ffffff'));
      if (A.oe) met(rcOeM, A.x + 0.1, A.y, A.r, 0, 1.2);
      for (const f of A.F)
        fi(rcClM, f, 1.3 * f.z, 0.007, {
          ro: f.st === 'nid' ? 0.22 * Math.sin(now * 3 + f.ph) : f.st === 'dort' ? 0.5 : 0,
          p: f.ev ? 0.35 : 0,
          y: f.ev ? 0.3 * Math.sin(now * 9) : 0
        });
    }
    for (const w of S.W)
      fi(rcLaM, w, 1.2, 0.009, {
        p: w.st === 'danse' ? 0.55 * Math.sin(now * 5 + w.i) : w.bec ? 0.35 * Math.max(0, Math.sin(now * 13)) : 0
      });
    for (const f of S.D) fi(rcDeM, f, 1.2 * f.z, 0.006);
    for (const f of S.F) {
      const je = f.je > 0 ? Math.sin((f.je / 0.35) * Math.PI) : 0;
      if (f.k === 'pap') fi(rcPaM, f, 1.2, 0.008, { p: 0.25 * je + f.po * 0.5, ro: f.po * 0.35 });
      else if (f.k === 'per') {
        fi(rcPeM, f, 1.2 * f.z, 0.013, {
          p: 0.3 * je - f.po * 0.75,
          ro: f.st === 'dort' ? 0.3 : 0,
          j: f.po * 0.5 + (f.st === 'broute' ? 0.4 * (1 - je) * (f.je > 0) : 0),
          c: rcC.set('#ffffff').lerp(rcD.set('#ffd9e6'), f.po * 0.8)
        });
        if (f.coc > 0.02) {
          met(rcCoM, f.x, f.y, f.r, f.a, 0.32 * f.coc * f.z * (1 + 0.02 * Math.sin(now * 1.1)), 0, 0, 0, 0.7);
        }
      } else
        fi(rcMeM, f, 0.85, 0.02, {
          p: f.st === 'invite' ? 0.35 : -f.po * 0.12,
          y: f.st === 'invite' ? 0.5 * Math.sin(now * 13) * Math.max(0, Math.sin(now * 1.6)) : 0,
          j: Math.max(f.po * 0.75, f.gob > 0 ? 0.8 * Math.sin(f.gob * 9) ** 2 : 0.08 + 0.06 * Math.sin(now * 1.7))
        });
    }
    {
      const u = S.U,
        k = u.k2 || 0,
        tr = u.st === 'trou';
      const i = met(
        rcMuM,
        u.x - (1 - k) * Math.cos(u.a) * 0.16,
        u.y - (1 - k) * Math.sin(u.a) * 0.16,
        u.r + (1 - k) * 0.02,
        u.a,
        0.92,
        (u.pit || 0) - (1 - k) * (0.42 + 0.06 * Math.sin(now * 0.7)),
        0,
        (1 - k) * 0.35 * Math.sin(now * 0.45 + u.ph)
      );
      if (i >= 0)
        rgSet(
          rcMuM,
          i,
          -u.w * 1.3,
          tr ? 0.008 : 0.036,
          0,
          0,
          0,
          0,
          0,
          u.gob > 0 ? 0.7 * Math.sin(u.gob * 9) ** 2 : 0.16 + 0.16 * Math.sin(now * 1.5)
        );
    }
    for (const t of S.T) {
      met(rcTrM, t.x, t.y, t.r, t.a, 1.25);
      if (t.g > 0.06) {
        const o = 0.035 * t.g + 0.01,
          q = t.a + 0.15 * Math.sin(now * 0.5 + t.a),
          i = met(
            rcGoM,
            t.x + Math.cos(q) * o,
            t.y + Math.sin(q) * o,
            t.r + 0.022 * t.g + 0.003 * Math.sin(now * 2),
            q,
            1.15 * Math.min(1, t.g * 1.5),
            -0.12
          );
        if (i >= 0) rgSet(rcGoM, i, now * (t.fl > 0 ? 40 : 3), t.fl > 0 ? 0.016 : 0.002, 0, 0);
      }
      if (t.k > 0.03) {
        const q = t.a + 0.8,
          o = 0.02 + 0.055 * t.k;
        met(
          rcCrM,
          t.x + Math.cos(q) * o,
          t.y + Math.sin(q) * o,
          t.r + 0.003 + 0.002 * Math.abs(Math.sin(now * 14)),
          t.po ? q : q + Math.PI,
          1.2,
          t.po ? 0.1 : 0,
          0.05 * Math.sin(now * 18)
        );
        if (t.po) {
          rcV(S, t.x + Math.cos(q) * (o + 0.035), t.y + Math.sin(q) * (o + 0.035), _xa);
          const i = rcGrM.count;
          if (i < rcGrM.instanceMatrix.count) {
            Dessin.repereEn(_xa, S.u, t.r + 0.012, 0.018);
            rcGrM.setMatrixAt(i, _zM);
            rcGrM.setColorAt(i, rcC.set('#ecdba2'));
            rcGrM.count++;
          }
        }
      }
    }
    for (const z of S.Z)
      if (!z.h) {
        const i = met(rcCqM, z.x, z.y, rcSol(S, z.x, z.y) - 0.004, z.a, z.z, 0, 0.25);
        if (i >= 0) rcCqM.setColorAt(i, rcC.set(z.c));
      }
    for (const h of S.H) {
      const s = rcSol(S, h.x, h.y),
        v = h.z ? h.z.z : 1,
        bo = h.vit > 0.004 ? 0.004 * Math.abs(Math.sin(h.w)) : 0,
        i = met(
          rcPgM,
          h.x - Math.cos(h.a) * 0.02 * h.rk,
          h.y - Math.sin(h.a) * 0.02 * h.rk,
          s + bo - 0.012 * h.rk,
          h.a,
          v * 1.15 * (1 - 0.35 * h.rk),
          h.st === 'mange' ? 0.2 + 0.15 * Math.sin(now * 5) : h.st === 'tate' ? 0.15 * Math.sin(now * 7) : 0
        );
      if (i >= 0) rgSet(rcPgM, i, h.w, h.vit > 0.004 ? 0.6 : 0, 0, 0);
      if (h.z) {
        const j = met(
          rcCqM,
          h.x - Math.cos(h.a) * 0.008,
          h.y - Math.sin(h.a) * 0.008,
          s + bo,
          h.a,
          v * 1.15,
          -0.1,
          0.06 * Math.sin(h.w * 0.5)
        );
        if (j >= 0) rcCqM.setColorAt(j, rcC.set(h.z.c));
        const e = h.st === 'porte' ? h.an : 1;
        if (h.an > 0.02)
          met(
            rcAnM,
            h.x - Math.cos(h.a) * 0.02 + (1 - e) * Math.cos(h.a + 1.6) * 0.06,
            h.y - Math.sin(h.a) * 0.02 + (1 - e) * Math.sin(h.a + 1.6) * 0.06,
            s + bo + 0.056 * v * 1.1 * e,
            h.a,
            0.42 * v
          );
        const n = rcAnM.count - 1;
        if (h.an > 0.02 && n >= 0) rcAnM.setColorAt(n, rcC.set('#ffe0f0'));
      }
    }
    for (const g of S.P) {
      const i = rcGrM.count;
      if (i >= rcGrM.instanceMatrix.count) break;
      Dessin.repereEn(rcV(S, g.x, g.y, _xa), S.u, g.r, g.s * Math.min(1, g.t * 6, (g.l - g.t) * 2));
      rcGrM.setMatrixAt(i, _zM);
      rcGrM.setColorAt(i, rcC.set(g.c));
      rcGrM.count++;
    }
  }
  const m = recif.M;
  if (m && m.S && m.st !== 'loin' && m.S.p.dot(vc) > cv) {
    S = m.S;
    let p = 0,
      r = m.r;
    const lp = m.lp >= 0 ? m.lp : -1;
    if (lp >= 0) {
      p = -lp * TAU;
      r = m.r - 0.06 + 0.05 * Math.sin(lp * TAU);
    }
    if (m.st === 'saut') p = -0.75 * Math.cos(Math.PI * clamp(m.sj || 0, 0, 1));
    const i = met(rcMaM, m.x, m.y, r, m.a, 0.82, p + 0.05 * Math.sin(m.w), m.bk + (m.st === 'saut' ? 0.3 : 0));
    if (i >= 0) {
      rgSet(rcMaM, i, 0, 0, 0, (m.st === 'soin' ? 0.14 : 0.42) * Math.sin(m.w * 1.5) + 0.06);
      _xN.copy(_zM);
      for (const e of m.E) {
        const j = rcReM.count,
          q = e.k,
          a = now * 1.1 + e.ph;
        _xM.makeTranslation(
          [0.05, -0.07, 0.01][e.i] + q * 0.2 * Math.cos(a),
          -0.042 - q * 0.05,
          [0.06, -0.02, -0.14][e.i] + q * 0.22 * Math.sin(a)
        );
        _xM.premultiply(_xN);
        rcReM.setMatrixAt(j, _xM);
        rgSet(rcReM, j, -now * (6 + q * 5), 0.003 + q * 0.009, 0, 0);
        rcReM.count++;
      }
    }
  }
  for (const m of rcTous) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

function rcPOI(L) {
  if (!recif.on || relief.play) return;
  for (const S of recif.S) {
    L.push({ k: 'recif', p: S.p, d: 12.1, w: S.fr > 0 ? 16 : S.G.st === 'invite' || S.G.st === 'chasse' ? 12 : S.hote ? 9 : 6 });
  }
  const m = recif.M;
  if (m && m.S && m.st !== 'loin')
    L.push({ k: 'manta', p: rcV(m.S, m.x, m.y, new V3()), d: 12.5, w: m.st === 'saut' ? 14 : m.st === 'soin' || m.lp >= 0 ? 12 : 8 });
}
function rcLook(L) {
  if (relief.play) return;
  const at = (S, o, k, t) => L.push({ k, p: rcV(S, o.x, o.y, new V3()), t, r: o.r });
  for (const S of recif.S) {
    if (S.p.dot(contemplation.vc) < Math.cos(0.5)) continue;
    for (const c of S.C)
      at(
        S,
        c,
        'corail',
        S.fr > 0
          ? 'Le corail pond : une neige rose qui monte'
          : c.bl > 0.5
            ? 'L’eau est trop chaude : le corail a perdu ses algues et sa couleur'
            : c.al > 0.6
              ? 'Les algues gagnent. Vivement le poisson-perroquet'
              : c === S.dh
                ? 'Le corail abrite les demoiselles ; elles le nourrissent'
                : 'Un corail, coloré par les algues qu’il héberge'
      );
    for (const A of S.A) {
      at(S, A, 'clown', A.oe ? 'Le père évente ses œufs, à l’abri des tentacules' : 'L’anémone pique tout le monde, sauf ses clowns');
      for (const f of A.F)
        at(
          S,
          f,
          'clown',
          f.st === 'charge'
            ? 'Le clown défend sa maison !'
            : f.m
              ? 'Il rapporte à manger à son anémone'
              : f.st === 'dort'
                ? 'Un clown dort dans les tentacules'
                : 'Un poisson-clown, dans son anémone'
        );
    }
    for (const w of S.W)
      at(
        S,
        w,
        'labre',
        w.fu > 0
          ? 'Il a mordu son client. Il s’en va, vite'
          : w.st === 'soigne'
            ? 'Le labre retire les parasites, un par un'
            : w.st === 'danse'
              ? 'Le labre danse : la station est ouverte'
              : 'Le labre nettoyeur dort'
      );
    for (const f of S.F) {
      const i = S.Q.indexOf(f);
      at(
        S,
        f,
        f.k === 'mer' ? 'merou' : f.k === 'per' ? 'perroquet' : 'papillonp',
        f.sec > 0
          ? 'Mordu ! Il poursuit le tricheur'
          : i === 0 && f.sv
            ? 'Immobile, il se laisse nettoyer'
            : i > 0
              ? 'Il attend son tour'
              : f.st === 'invite'
                ? 'Le mérou secoue la tête : « on chasse ensemble ? »'
                : f.st === 'chasse'
                  ? 'Le mérou attend ce que la murène fera sortir'
                  : f.coc > 0.5
                    ? 'Le perroquet dort dans une bulle qu’il a filée'
                    : f.nu > 0
                      ? 'Il a croqué du corail mort : il en fait du sable'
                      : f.st === 'broute'
                        ? f.k === 'per'
                          ? 'Le perroquet gratte les algues du corail'
                          : 'Le papillon picore les polypes'
                        : f.k === 'mer'
                          ? 'Un mérou, patient'
                          : f.k === 'per'
                            ? 'Un poisson-perroquet'
                            : 'Un poisson-papillon'
      );
    }
    at(
      S,
      S.U,
      'murene',
      S.U.st === 'trou' ? 'La murène respire, la gueule entrouverte' : 'La murène fouille le corail, le mérou guette dehors'
    );
    for (const t of S.T)
      at(S, t, 'gobie', t.al > 0 ? 'Un coup de queue : tout le monde au terrier' : 'La crevette creuse, le gobie monte la garde');
    for (const h of S.H)
      at(
        S,
        h,
        'pagure',
        h.st === 'nu'
          ? 'Tout nu ! Vite, l’autre coquille'
          : h.st === 'tate'
            ? 'Le pagure visite une coquille plus grande'
            : h.st === 'porte'
              ? 'Il fait déménager son anémone avec lui'
              : 'Un pagure, et l’anémone qui le protège'
      );
    for (const f of S.D.slice(0, 4)) at(S, f, 'demoiselle', 'Des demoiselles, au-dessus de leur corail');
  }
  const m = recif.M;
  if (m && m.S && m.st !== 'loin')
    at(
      m.S,
      m,
      'manta',
      m.st === 'saut'
        ? 'La raie manta s’envole !'
        : m.st === 'soin'
          ? 'La raie ralentit au-dessus de la station'
          : m.lp >= 0
            ? 'Elle danse des boucles dans le plancton'
            : 'Une raie manta et ses rémoras'
    );
}
function rcCtx(C, vc) {
  if (!recif.on) return;
  const S = recif.S.find(S => S.p.dot(vc) > Math.cos(0.17));
  if (S)
    Object.assign(C, {
      corail: true,
      clown: S.A.length > 0,
      labre: true,
      perroquet: S.F.some(f => f.k === 'per'),
      merou: true,
      gobie: S.T.length > 0,
      pagure: S.H.length > 0
    });
  const m = recif.M;
  C.manta = !!m && !!m.S && m.st !== 'loin' && Math.hypot(m.x, m.y) < 1.4 && m.S.p.dot(vc) > Math.cos(0.25);
}
