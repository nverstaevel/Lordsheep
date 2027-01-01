const _is1 = new V3(),
  _is2 = new V3(),
  _is3 = new V3(),
  _isA = new THREE.Matrix4(),
  _isB = new THREE.Matrix4();

/* le relief : un profil, une côte qui ondule */
const ISP = [
    [0, 0.2],
    [0.18, 0.19],
    [0.32, 0.135],
    [0.43, 0.06],
    [0.52, 0.018],
    [0.6, -0.012],
    [0.72, -0.09]
  ],
  ISK = [
    { n: 'palmes', h: 0.55, c: [1.1, 0.4, 0.12, 0.9], sol: ['#e9d690', '#8fcf5a'] },
    { n: 'armerie', h: 1.15, c: [0.3, 2.2, 0.1, 2], sol: ['#d9cdb0', '#79b862'] },
    { n: 'baobab', h: 0.8, c: [2.4, 1.2, 0.14, 3.1], sol: ['#e8c48c', '#d9a65e'] }
  ],
  ISR = 0.78;
const isCo = (k, a) =>
    1 + ISK[k].c[2] * Math.sin(2 * a + ISK[k].c[0]) + 0.07 * Math.sin(3 * a + ISK[k].c[1]) + 0.035 * Math.sin(5 * a + ISK[k].c[3]),
  isPr = x => {
    for (let i = 1; i < ISP.length; i++)
      if (x < ISP[i][0]) {
        const [a, b] = ISP[i - 1],
          [c, d] = ISP[i];
        return b + ((d - b) * (x - a)) / (c - a);
      }
    return -0.3;
  },
  isHa = (k, r, a) => {
    const y = isPr(r / isCo(k, a) / 1.12);
    return y > 0.02 ? 0.02 + (y - 0.02) * ISK[k].h : y;
  };
{
  const av = ilF;
  ilF = (p, h) => {
    h = av ? av(p, h) : h;
    if (!iles.on) return h;
    const L = iles.L;
    for (let i = 0; i < L.length; i++) {
      const I = L[i],
        d = p.dot(I.c);
      if (d > 0.9957) return Math.max(h, isHa(I.k, Math.acos(Math.min(1, d)) * R, Math.atan2(p.dot(I.x), p.dot(I.h))) / R);
    }
    return h;
  };
}
/* un point de l'île : distance au milieu, direction */
const isQ = (I, r, a, o = new V3()) =>
    o
      .copy(I.c)
      .multiplyScalar(Math.cos(r / R))
      .addScaledVector(I.x, Math.sin(a) * Math.sin(r / R))
      .addScaledVector(I.h, Math.cos(a) * Math.sin(r / R))
      .normalize(),
  isBord = (I, a) => isCo(I.k, a) * 1.12 * 0.57;
const isSol = ISK.map((K, k) => {
  const P = [],
    C = [],
    nr = 13,
    na = 30,
    V = (i, j) => {
      const r = ((ISR * i) / nr) * isCo(k, (j / na) * TAU),
        a = (j / na) * TAU,
        y = isHa(k, r, a),
        w = R + y;
      return [Math.sin(a) * Math.sin(r / R) * w, Math.cos(r / R) * w - R, Math.cos(a) * Math.sin(r / R) * w, y, r];
    },
    c1 = new THREE.Color(K.sol[0]),
    c2 = new THREE.Color(K.sol[1]),
    c3 = new THREE.Color('#8d8a8c'),
    cc = new THREE.Color();
  const tri = (a, b, c) => {
    const y = (a[3] + b[3] + c[3]) / 3,
      ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      st = Math.abs(ny) / Math.hypot(nx, ny, nz);
    cc.copy(c1).lerp(c2, clamp((y - 0.03) / 0.035, 0, 1));
    if (k === 1 && st < 0.955 && y > 0.02) cc.lerp(c3, 0.75);
    cc.multiplyScalar(0.96 + 0.07 * Math.sin(a[0] * 37 + a[2] * 23));
    for (const v of [a, b, c]) {
      P.push(v[0], v[1], v[2]);
      C.push(cc.r, cc.g, cc.b);
    }
  };
  for (let i = 0; i < nr; i++)
    for (let j = 0; j < na; j++) {
      const a = V(i, j),
        b = V(i + 1, j),
        c = V(i + 1, j + 1),
        d = V(i, j + 1);
      tri(a, b, c);
      if (i) tri(a, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = Forme.enNombreAvecContour(g, 1, 0.013);
  m.frustumCulled = false;
  return m;
});
/* ---------- les plantes ---------- */
const isPal = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i =>
        Forme.branche(
          Forme.point((0.055 * i * i) / 3, 0.135 * i, 0),
          Forme.point((0.055 * (i + 1) * (i + 1)) / 3, 0.135 * (i + 1), 0),
          0.026 - 0.003 * i,
          0.024 - 0.003 * i,
          i % 2 ? '#a88560' : '#b8956e'
        )
      ),
      ...Array.from({ length: 8 }, (_, i) => {
        const a = i * 0.785,
          b = Forme.point(0.293, 0.54, 0),
          m = Forme.point(0.293 + Math.cos(a) * 0.13, 0.575 + 0.02 * (i % 2), Math.sin(a) * 0.13),
          e = Forme.point(0.293 + Math.cos(a) * 0.25, 0.47 + 0.03 * (i % 2), Math.sin(a) * 0.25);
        return [
          Forme.branche(b, m, 0.012, 0.024, i % 2 ? '#5fae4a' : '#4e9c42'),
          Forme.branche(m, e, 0.024, 0.003, i % 2 ? '#6fbd54' : '#5aa848')
        ];
      }).flat(),
      [Forme.sphere(0.019, 7, 5), '#7a5232', Forme.place(0.315, 0.515, 0.018)],
      [Forme.sphere(0.018, 7, 5), '#8a5f38', Forme.place(0.272, 0.515, -0.012)]
    ]),
    6,
    0.0065
  ),
  isPim = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.03, 8, 5), '#6fa35a', Forme.place(0, 0.012, 0, 1, 0.5, 1)],
      ...Array.from({ length: 6 }, (_, i) => {
        const a = i * 2.4,
          r = 0.008 + 0.003 * i;
        return [
          [Forme.cylindre(0.0012, 0.0012, 0.034, 4), '#8fae6a', Forme.place(Math.cos(a) * r, 0.036, Math.sin(a) * r)],
          [
            Forme.sphere(0.0088, 7, 5),
            i % 2 ? '#ff9fc4' : '#ffb9d4',
            Forme.place(Math.cos(a) * r, 0.055 + 0.003 * (i % 3), Math.sin(a) * r, 1, 0.8, 1)
          ]
        ];
      }).flat()
    ]),
    ISN.a
  ),
  isBao = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.085, 0.125, 0.34, 10), '#b89a86', Forme.place(0, 0.16, 0)],
      [Forme.sphere(0.087, 10, 6), '#b89a86', Forme.place(0, 0.33, 0, 1, 0.45, 1)],
      ...Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.898,
          e = Forme.point(Math.cos(a) * 0.19, 0.45 + 0.03 * (i % 2), Math.sin(a) * 0.19);
        return [
          Forme.branche(Forme.point(Math.cos(a) * 0.04, 0.33, Math.sin(a) * 0.04), e, 0.02, 0.008, '#a88a78'),
          [Forme.sphere(0.062, 8, 5), i % 2 ? '#7fae4e' : '#8fbc58', Forme.place(e.x, e.y + 0.012, e.z, 1.15, 0.5, 1.15)]
        ];
      }).flat()
    ]),
    2,
    0.008
  ),
  isHer = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => {
        const a = i * 1.05;
        return Forme.branche(
          Forme.point(0, 0, 0),
          Forme.point(Math.cos(a) * 0.022, 0.05 + 0.012 * (i % 3), Math.sin(a) * 0.022),
          0.0035,
          0.0008,
          i % 2 ? '#c9b45a' : '#a8b052'
        );
      })
    ),
    ISN.p
  );
/* ---------- le fou à pieds bleus ---------- */
const isFoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 10, 7), '#fbf7ef', Forme.place(0, 0.045, 0, 0.9, 1.25, 0.95, 0.35)],
      [Forme.sphere(0.02, 8, 6), '#7a5f4c', Forme.place(0, 0.047, -0.012, 1, 1.25, 0.8, 0.35)],
      [Forme.cone(0.011, 0.034, 5), '#6a5140', Forme.place(0, 0.023, -0.027, 1, 1, 0.5, -2.4)]
    ]),
    ISN.f,
    0.0024
  ),
  isFoT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.0115, 0.03, 7), '#f1e6d6', Forme.place(0, 0.008, 0)],
      [Forme.sphere(0.0145, 9, 7), '#e3d2bc', Forme.place(0, 0.026, 0.002, 1, 1, 1.1)],
      [Forme.cone(0.0062, 0.034, 6), '#7f95a8', Forme.place(0, 0.0245, 0.029, 1, 1, 0.8, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0038, 6, 5), '#ffe98a', Forme.place(k * 0.0098, 0.03, 0.0105)],
        [Forme.sphere(0.002, 5, 4), '#17151a', Forme.place(k * 0.0118, 0.0302, 0.0125)]
      ])
    ]),
    ISN.f,
    0.0022
  ),
  isFoP = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0024, 0.0024, 0.022, 5), '#2f9ad8', Forme.place(0, -0.01, 0)],
      [new THREE.CylinderGeometry(0.014, 0.014, 0.0035, 3), '#35b4f0', Forme.place(0, -0.021, 0.008, 0.85, 1, 1.2)]
    ]),
    ISN.f * 2
  ),
  isFoA = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.036, 0.0032, 0.02), '#7a5f4c', Forme.place(0.018, 0, 0)],
      [Forme.boite(0.034, 0.003, 0.013), '#5f4838', Forme.place(0.05, 0, -0.003)]
    ]),
    ISN.f * 2,
    0.0018
  );
/* ---------- l'otarie ---------- */
const isOtC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 11, 8), '#7a5640', Forme.place(0, 0.036, 0.012, 1, 0.86, 1.35)],
      [Forme.sphere(0.031, 9, 7), '#7a5640', Forme.place(0, 0.027, -0.045, 0.95, 0.78, 1.5)],
      [Forme.cone(0.02, 0.05, 7), '#6a4a36', Forme.place(0, 0.017, -0.098, 1, 1, 0.6, -Math.PI / 2)],
      [Forme.boite(0.022, 0.004, 0.03), '#4f3628', Forme.place(0.014, 0.012, -0.125, 1, 1, 1, 0, -0.4)],
      [Forme.boite(0.022, 0.004, 0.03), '#4f3628', Forme.place(-0.014, 0.012, -0.125, 1, 1, 1, 0, 0.4)]
    ]),
    ISN.o,
    0.0032
  ),
  isOtT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.029, 0.056, 8), '#7f5a43', Forme.place(0, 0.02, 0.004, 1, 1, 1, 0.18)],
      [Forme.sphere(0.0215, 10, 7), '#8a634a', Forme.place(0, 0.055, 0.014, 1, 0.95, 1.12)],
      [Forme.sphere(0.0125, 8, 6), '#a37c60', Forme.place(0, 0.05, 0.034, 1.05, 0.8, 1)],
      [Forme.sphere(0.0044, 6, 4), '#17151a', Forme.place(0, 0.0545, 0.0455)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0045, 6, 5), '#17151a', Forme.place(k * 0.0135, 0.061, 0.028)],
        [Forme.cone(0.003, 0.011, 4), '#6a4a36', Forme.place(k * 0.0205, 0.058, 0.009, 1, 1, 1, 0, 0, -k * 2.2)],
        [Forme.boite(0.018, 0.0009, 0.0009), '#f2e6d4', Forme.place(k * 0.017, 0.0475, 0.038, 1, 1, 1, 0, k * -0.4, 0)]
      ])
    ]),
    ISN.o,
    0.003
  ),
  isOtN = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.052, 0.0055, 0.026), '#4f3628', Forme.place(0.026, 0, 0, 1, 1, 1, 0, 0.25)]]),
    ISN.o * 2,
    0.0024
  );
/* ---------- le maki catta ---------- */
const isLeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.021, 10, 7), '#a9a4a6', Forme.place(0, 0.03, 0, 0.92, 1.3, 0.9)],
      [Forme.sphere(0.0165, 8, 6), '#f4f1ea', Forme.place(0, 0.03, 0.0085, 0.9, 1.2, 0.72)],
      [Forme.sphere(0.012, 7, 5), '#9c979a', Forme.place(0.013, 0.012, 0.009, 0.8, 0.85, 1.35)],
      [Forme.sphere(0.012, 7, 5), '#9c979a', Forme.place(-0.013, 0.012, 0.009, 0.8, 0.85, 1.35)]
    ]),
    ISN.l,
    0.0022
  ),
  isLeT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0165, 10, 7), '#f7f4ee', Forme.place(0, 0.012, 0, 1, 0.92, 0.96)],
      [Forme.sphere(0.0128, 8, 6), '#a9a4a6', Forme.place(0, 0.02, -0.005, 1.1, 0.7, 1)],
      [Forme.cone(0.0072, 0.017, 6), '#f0ece4', Forme.place(0, 0.008, 0.0185, 1, 1, 0.9, Math.PI / 2)],
      [Forme.sphere(0.0036, 6, 4), '#17151a', Forme.place(0, 0.009, 0.0272)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0066, 7, 5), '#201d22', Forme.place(k * 0.0077, 0.014, 0.0112, 1, 1.05, 0.7)],
        [Forme.sphere(0.0036, 6, 5), '#ffa42e', Forme.place(k * 0.0082, 0.0145, 0.0152)],
        [Forme.sphere(0.0017, 5, 4), '#17151a', Forme.place(k * 0.0084, 0.0146, 0.0182)],
        [Forme.cone(0.0062, 0.015, 5), '#ffffff', Forme.place(k * 0.0135, 0.0265, -0.002, 1, 1, 0.6, 0, 0, -k * 0.5)]
      ])
    ]),
    ISN.l,
    0.002
  ),
  isLeB = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0042, 0.005, 0.028, 6), '#a9a4a6', Forme.place(0.014, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2)],
      [Forme.sphere(0.0052, 6, 5), '#2a262c', Forme.place(0.029, 0, 0)]
    ]),
    ISN.l * 2
  ),
  isLeQ = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => [
        Forme.cylindre(0.0068 - 0.0002 * i, 0.0068, 0.0095, 6),
        i % 2 ? '#ffffff' : '#201d22',
        Forme.place(0, 0.0045 + 0.009 * i, -0.0006 * i * i)
      ])
    ),
    ISN.l,
    0.0018
  );
const isAll = [...isSol, isPal, isPim, isBao, isHer, isFoC, isFoT, isFoP, isFoA, isOtC, isOtT, isOtN, isLeC, isLeT, isLeB, isLeQ];

const isPlouf = (p, n = 9) => {
  for (let i = 0; i < n; i++)
    lancerParticule(0, _is2.copy(p).multiplyScalar(R + 0.02), p, 0.5, 1.3, 0.8, 0.032, pick(['#ffffff', '#cfefff']), 3);
  if (p.dot(contemplation.vc) > 0.97) Sons.bruit('splash', p);
};

iles.brancher();
/* les voix des nouveaux venus */
Object.assign(VX, {
  foubleu: [
    8,
    18,
    0.45,
    () =>
      vr(2, i => {
        vh(0.2, 0.022, 'bandpass', 2100, { q: 5, a: 0.03 }, i * 0.5);
        vo('triangle', 1900, 1550, 0.22, 0.01, { a: 0.04 }, i * 0.5);
      }),
    'j'
  ],
  otarie: [
    8,
    17,
    0.55,
    () => vr(4, i => vo('sawtooth', rnd(300, 340), 250, 0.16, 0.026, { lp: 1200, bp: 1, q: 1.7, vib: 24, vd: 22, a: 0.015 }, i * 0.3))
  ],
  maki: [
    8,
    18,
    0.55,
    () => {
      vr(3, i => vo('triangle', 520, 470, 0.09, 0.022, { lp: 1500 }, i * 0.16));
      vo('sine', 620, 880, 0.6, 0.024, { a: 0.12, vib: 6, vd: 18 }, 0.55);
    },
    'j'
  ],
  bruant: [
    5,
    12,
    0.35,
    () => vr(5, i => vo('sine', 3100 + 420 * Math.sin(i * 2.1), 2800, 0.075, 0.011, { a: 0.01, glide: 0.04 }, i * 0.1)),
    'j'
  ],
  guignette: [6, 14, 0.4, () => vr(4, i => vo('sine', 3500 - i * 120, 3050, 0.085, 0.013, { a: 0.008 }, i * 0.15)), 'j'],
  salamandre: [12, 26, 0.1, () => vh(0.05, 0.008, 'lowpass', 900, { a: 0.02 })]
});
Object.assign(VXG, { foubleu: 5, otarie: 4, maki: 5, bruant: 7, guignette: 6, salamandre: 8 });
