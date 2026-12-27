const TBN = SUR_TELEPHONE ? { m: 90, s: 70, l: 46, d: 20, p: 9, b: 5, w: 4 } : { m: 150, s: 120, l: 80, d: 34, p: 13, b: 7, w: 5 },
  _tbA = new THREE.Matrix4(),
  _tbB = new THREE.Matrix4(),
  _tbC = new THREE.Matrix4(),
  _tb1 = new V3(),
  _tb2 = new V3(),
  _tbK = new THREE.Color();

const tbMou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 6), '#ffffff', Forme.place(0, 0, 0, 0.07, 0.044, 0.06)],
    [Forme.sphere(0.5, 8, 5), '#e8e8e0', Forme.place(0.03, -0.002, 0.014, 0.044, 0.036, 0.042)],
    [Forme.sphere(0.5, 8, 5), '#f4f4ec', Forme.place(-0.026, -0.002, -0.014, 0.042, 0.034, 0.046)]
  ]),
  TBN.m,
  0.004
);
const tbCar = Forme.enNombre(
  Forme.assembler(
    [-0.5, -0.25, 0, 0.22, 0.45].map((a, i) => [
      Forme.cone(0.0042, 0.085 - 0.008 * Math.abs(i - 2), 4),
      i % 2 ? '#8aa04a' : '#a4b058',
      Forme.place(a * 0.03, 0.038, 0.008 * (i % 2), 1, 1, 1, 0.1 * (i % 2 ? 1 : -1), 0, -a * 0.75)
    ])
  ),
  TBN.s
);
const tbLin = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.0016, 0.002, 0.07, 4), '#8a9a5a', Forme.place(0, 0.035, 0)],
    [Forme.sphere(0.5, 8, 6), '#fffef6', Forme.place(0, 0.077, 0, 0.021, 0.024, 0.021)],
    [Forme.cylindre(0.0016, 0.002, 0.056, 4), '#8a9a5a', Forme.place(0.016, 0.028, 0.006, 1, 1, 1, 0, 0, -0.2)],
    [Forme.sphere(0.5, 8, 6), '#fffdf0', Forme.place(0.022, 0.06, 0.006, 0.018, 0.02, 0.018)]
  ]),
  TBN.l
);
/* la droséra : une rosette, et des feuilles qui se referment */
const tbRos = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 7, 4), '#7a9a3a', Forme.place(0, 0.003, 0, 0.016, 0.008, 0.016)],
      [Forme.cylindre(0.0012, 0.0014, 0.05, 4), '#b8503a', Forme.place(0, 0.026, 0, 1, 1, 1, 0.08)],
      [Forme.sphere(0.5, 6, 4), '#fff4f4', Forme.place(0.001, 0.053, 0.004, 0.008, 0.008, 0.008)]
    ]),
    TBN.d
  ),
  tbFeu = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.024, 4), '#a8703a', Forme.place(0, 0.002, 0.013, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 4), '#d8483a', Forme.place(0, 0.003, 0.029, 0.014, 0.005, 0.015)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.5, 4, 3),
        '#ffd8e0',
        Forme.place(Math.cos(i * 1.05) * 0.0068, 0.0085, 0.029 + Math.sin(i * 1.05) * 0.007, 0.0036, 0.0036, 0.0036)
      ])
    ]),
    TBN.d * 5
  );
/* la sarracénie : des cornets rayés, un couvercle, et la pluie au fond */
const tbSar = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [0, 0.055, 0],
      [2.1, 0.044, 0.02],
      [4.2, 0.049, 0.019]
    ]
      .flatMap(([a, h, d], i) => {
        const x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        return [
          [Forme.cylindre(0.0125, 0.005, h, 8), i ? '#b85a4a' : '#a8483e', Forme.place(x, h / 2, z)],
          [Forme.cylindre(0.0145, 0.012, 0.004, 9), '#e0a070', Forme.place(x, h, z)],
          [Forme.cylindre(0.0105, 0.0105, 0.0022, 8), '#4a1c1c', Forme.place(x, h + 0.0016, z)],
          [Forme.sphere(0.5, 8, 5), '#cf6a50', Forme.place(x, h + 0.016, z - 0.0125, 0.029, 0.029, 0.007, -0.35)]
        ];
      })
      .concat([
        [Forme.cylindre(0.0014, 0.0018, 0.075, 4), '#7a8a4a', Forme.place(-0.016, 0.037, -0.012)],
        [Forme.sphere(0.5, 8, 5), '#d84a5a', Forme.place(-0.016, 0.074, -0.012, 0.022, 0.016, 0.022)]
      ])
  ),
  TBN.p,
  0.003
);
/* la grue : posée, elle a des jambes */
const tbCor = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 7), '#b8bec8', Forme.place(0, 0, 0, 0.046, 0.048, 0.088, 0.12)],
    [Forme.sphere(0.5, 8, 5), '#8a909c', Forme.place(0, 0.012, -0.018, 0.05, 0.036, 0.07, 0.1)],
    ...[
      [0, 0.001, -0.052, -0.55],
      [0.01, -0.004, -0.05, -0.75],
      [-0.01, -0.004, -0.05, -0.75],
      [0, -0.012, -0.05, -0.95]
    ].map(([x, y, z, a]) => [Forme.sphere(0.5, 6, 4), '#4a4e5a', Forme.place(x, y, z, 0.016, 0.014, 0.056, a)])
  ]),
  7,
  0.004
);
const tbCou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0085, 0.013, 0.05, 7), '#8a909c', Forme.place(0, 0.02, 0.006, 1, 1, 1, 0.28)],
    [Forme.cylindre(0.0068, 0.0085, 0.044, 7), '#4a4e5a', Forme.place(0, 0.062, 0.013, 1, 1, 1, 0.08)],
    [Forme.sphere(0.5, 8, 6), '#4a4e5a', Forme.place(0, 0.09, 0.018, 0.021, 0.021, 0.027)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(-0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#d8433a', Forme.place(0, 0.1, 0.017, 0.014, 0.006, 0.015)],
    [Forme.cone(0.0042, 0.036, 6), '#8a7a5a', Forme.place(0, 0.087, 0.046, 1, 1, 1, Math.PI / 2 + 0.05)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(-0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)]
  ]),
  7,
  0.0035
);
const tbCui = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0044, 0.0034, 0.04, 5), '#4a4a50', Forme.place(0, -0.02, 0)],
      [Forme.sphere(0.5, 5, 4), '#3a3a40', Forme.place(0, -0.04, 0, 0.009, 0.009, 0.009)]
    ]),
    14
  ),
  tbTib = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.003, 0.0026, 0.042, 5), '#3a3a40', Forme.place(0, -0.021, 0)],
      [Forme.boite(0.0036, 0.003, 0.02), '#3a3a40', Forme.place(0, -0.041, 0.006)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(0.005, -0.041, 0.005, 1, 1, 1, 0, 0.5)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(-0.005, -0.041, 0.005, 1, 1, 1, 0, -0.5)]
    ]),
    14
  ),
  tbAil = Forme.enNombre(amAil.geometry, 14);
const tbLib = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.005, 0.0032, 0.088, 6), '#c8402a', Forme.place(0, 0, -0.04, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 5), '#8a3022', Forme.place(0, 0.001, 0.01, 0.022, 0.022, 0.03)],
      [Forme.sphere(0.5, 7, 5), '#5a241c', Forme.place(0, 0.003, 0.029, 0.02, 0.017, 0.016)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(0.008, 0.008, 0.031, 0.012, 0.012, 0.012)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(-0.008, 0.008, 0.031, 0.012, 0.012, 0.012)]
    ]),
    TBN.b,
    0.0025
  ),
  tbLia = Forme.enNombre(rvWing.geometry, TBN.b, rvWing.material);
const tbMch = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.5, 6, 4), '#23252c', Forme.place(0, 0, 0, 0.008, 0.007, 0.012)],
    [Forme.sphere(0.5, 5, 3), '#dff0ff', Forme.place(0.006, 0.004, -0.003, 0.011, 0.0014, 0.007)],
    [Forme.sphere(0.5, 5, 3), '#dff0ff', Forme.place(-0.006, 0.004, -0.003, 0.011, 0.0014, 0.007)]
  ]),
  3
);
const tbAll = [tbMou, tbCar, tbLin, tbRos, tbFeu, tbSar, tbCor, tbCou, tbCui, tbTib, tbAil, tbLib, tbLia, tbMch];
for (const m of tbAll) if (!Z2M.includes(m)) Z2M.push(m);
/* le sol : un tapis de mousses, et des mares sombres */
class SolDeTourbiere {
  a = 44;
  r = [0, 0.16, 0.32, 0.48, 0.62, 0.75, 0.86, 0.95, 1.03];

  maillageDuSol() {
    const pt = (i, j) => {
      const a = ((j % this.a) / this.a) * TAU;
      return Sphere.decaler(tourbiere.c, Math.max(1e-5, this.r[i] * tourbiere.r * tbBord(a)), a, new V3());
    };
    tbQ = [];
    const A = tbSol.geometry.attributes;
    let n = 0;
    const pose = (i, j) => {
      const q = pt(i, j),
        b = this.r[i] > 1 ? -0.02 : this.r[i] > 0.9 ? 0.003 : 0.008,
        r = Math.max(Planete.rayonDuSol(q), R + 0.004) + b;
      A.position.setXYZ(n, q.x * r, q.y * r, q.z * r);
      A.normal.setXYZ(n, q.x, q.y, q.z);
      tbQ.push([q, this.r[i]]);
      n++;
    };
    for (let i = 0; i < this.r.length - 1; i++)
      for (let j = 0; j < this.a; j++) {
        if (i) {
          pose(i, j);
          pose(i + 1, j);
          pose(i, j + 1);
        }
        pose(i, j + 1);
        pose(i + 1, j);
        pose(i + 1, j + 1);
      }
    tbSol.geometry.setDrawRange(0, n);
    for (const k in A) A[k].needsUpdate = true;
    const W = tbEau.geometry.attributes;
    n = 0;
    for (const o of tourbiere.O) {
      let r = 0;
      for (let j = 0; j < 9; j++) r = Math.max(r, Planete.rayonDuSol(Sphere.decaler(o.p, j ? o.r : 0, j * 0.8, _tb1)));
      o.y = r + 0.009;
      const v = j => {
        const a = (j / 18) * TAU;
        return Sphere.decaler(o.p, o.r * (1 + 0.12 * Math.sin(a * 2 + o.f) + 0.08 * Math.sin(a * 3 + o.f * 2)), a, new V3());
      };
      for (let j = 0; j < 18; j++)
        for (const [q, c] of [
          [o.p, 1],
          [v(j), 0],
          [v(j + 1), 0]
        ]) {
          W.position.setXYZ(n, q.x * o.y, q.y * o.y, q.z * o.y);
          W.normal.setXYZ(n, q.x, q.y, q.z);
          _tbK.set(c ? '#3c5058' : '#6a7c74');
          W.color.setXYZ(n++, _tbK.r, _tbK.g, _tbK.b);
        }
    }
    tbEau.geometry.setDrawRange(0, n);
    for (const k in W) W[k].needsUpdate = true;
    tourbiere.sn = -1;
  }
}
const solDeTourbiere = new SolDeTourbiere();
const tbGeo = n => {
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  },
  tbSol = new THREE.Mesh(tbGeo(solDeTourbiere.a * 48), Forme.matiere(1)),
  TBO = 8,
  tbEau = new THREE.Mesh(tbGeo(TBO * 18 * 3), new THREE.MeshBasicMaterial({ vertexColors: true }));
for (const m of [tbSol, tbEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
let tbQ = [];
const tbBruT = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const x = c.getContext('2d');
  x.scale(1, 0.5);
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,.85)');
  g.addColorStop(0.5, 'rgba(255,255,255,.36)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
/** n nappes de brume, encore invisibles. */
const nappesDeBrume = n =>
  Array.from({ length: n }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tbBruT, transparent: true, opacity: 0, depthWrite: false }));
    s.visible = false;
    scene.add(s);
    return s;
  });
const tbBru = nappesDeBrume(SUR_TELEPHONE ? 7 : 11),
  tbFf = Array.from({ length: TBN.w }, () => {
    const s = glowSprite('#a8dcff');
    if (!s.parent) scene.add(s);
    s.visible = false;
    return s;
  });
const tbBord = a => 1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2.2);
const tbOk = q => tourbiere.entrer(q, 0.95) && Planete.altitude(q) > NIVEAU_DES_TERRES;

/* ---------- la vie ---------- */

const g0Pluie = c => Planete.pleut(c),
  now0 = () => souffleVivant.value,
  Y0 = new V3(0, 1, 0);

/* ---------- l'image ---------- */

tourbiere.brancher();
/* ---------- la tourbe, en coupe ---------- */
SSX.tourbe = { c: ['#7a6a3a', '#54422a', '#3a2c1e', '#8e8a7c'], y: [0.3, 0.95, 1.6], tr: ['#1c1612', '#2a201a'] };
SSE.tourbe = 'uttourbe';
const tbVase = x => {
  const u = Math.abs(x + 0.1) / 0.62;
  return u < 1 ? 0.42 * Math.sqrt(1 - u * u) + 0.03 * Math.sin(x * 14) : 0;
};
function tbPeint(P, g, n) {
  /* les couches de mousse, année après année */ for (let i = 0; i < 34; i++) {
    const y = 0.3 + i * 0.037;
    g.strokeStyle = i % 3 ? '#2a1e1440' : '#a08a5040';
    g.lineWidth = 0.005;
    g.beginPath();
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.08)
      g.lineTo(x, y + 0.02 * Math.sin(x * 2.4 + i * 0.5) + tbVase(x) * 0.2 * Math.exp(-i * 0.12));
    g.stroke();
  }
  g.strokeStyle = '#c0a86070';
  for (let i = 0; i < 150; i++) {
    const x = n(-largeurDuDessous, largeurDuDessous),
      y = n(0.1, 1.5),
      a = n(-0.4, 0.4),
      l = n(0.015, 0.05);
    g.lineWidth = n(0.002, 0.005);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  /* un chêne tombé il y a cinq mille ans, encore entier */ {
    const y = P.ty,
      br = (x, y, X, Y, w) => {
        for (const [q, c] of [
          [w + 0.02, ENCRE],
          [w, '#2e2622'],
          [w * 0.4, '#463a32']
        ]) {
          g.strokeStyle = c;
          g.lineWidth = q;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + 0.03, X, Y);
          g.stroke();
        }
      };
    br(-0.2, y, -0.42, y - 0.19, 0.035);
    br(0.25, y + 0.03, 0.5, y - 0.13, 0.03);
    br(0.5, y + 0.03, 0.72, y + 0.15, 0.025);
    br(-1.02, y + 0.02, 0.98, y + 0.06, 0.13);
    br(-1.02, y + 0.02, -1.22, y - 0.12, 0.04);
    br(-1.02, y + 0.02, -1.24, y + 0.13, 0.04);
  }
  /* la mare */ g.beginPath();
  g.moveTo(-0.74, -0.1);
  for (let x = -0.74; x <= 0.54; x += 0.03) g.lineTo(x, Math.max(sousLaTerre.sol(x) - 0.01, tbVase(x)));
  g.lineTo(0.54, -0.1);
  g.closePath();
  remplirALEncre(g, '#5a4a34', 0.012);
  g.save();
  g.clip();
  const G = g.createLinearGradient(0, 0, 0, 0.45);
  G.addColorStop(0, '#8a9a70');
  G.addColorStop(1, '#4a3a26');
  g.fillStyle = G;
  g.fillRect(-0.8, 0.02, 1.4, 0.5);
  g.restore();
}
function tbHaut(P, g, n) {
  for (let i = 0; i < 40; i++) {
    const x = n(-largeurDuDessous, largeurDuDessous);
    if (x > -0.76 && x < 0.56) continue;
    const s = n(0.03, 0.06);
    g.beginPath();
    g.ellipse(x, sousLaTerre.sol(x) - s * 0.3, s, s * 0.62, 0, 0, TAU);
    remplirALEncre(g, ['#a8c058', '#c8b44c', '#d0684a', '#b84a48'][i % 4], 0.006);
  }
  for (let i = 0; i < 16; i++) {
    const x = i < 8 ? n(-1.6, -0.8) : n(0.6, 1.6),
      b = sousLaTerre.sol(x),
      h = n(0.12, 0.24),
      l = n(-0.03, 0.03);
    g.strokeStyle = '#7a8a4a';
    g.lineWidth = 0.006;
    g.beginPath();
    g.moveTo(x, b);
    g.quadraticCurveTo(x, b - h * 0.6, x + l, b - h);
    g.stroke();
    if (i % 2 && ecosysteme.si < 2) {
      g.beginPath();
      g.ellipse(x + l, b - h - 0.012, 0.017, 0.021, 0, 0, TAU);
      remplirALEncre(g, '#fffef6', 0.004);
    }
  }
}
function tbPlan(P, B, n, mets) {
  P.ty = n(1.05, 1.22);
  P.pi = P.pi.filter(q => q[1] > 1.65);
  B.push(
    { k: 'xlarve', ph: 0 },
    { k: 'xtriton', ph: 1 },
    { k: 'xdyt', ph: 2 },
    { k: 'xgaz', ph: 0 },
    { k: 'xbramure', x: n(-0.9, 0.9), y: P.ty + 0.32 },
    { k: 'xchene', x: 0, y: P.ty }
  );
  mets('xpollen', 3, 0.6, 0.9, 0.1);
}
Object.assign(UTTX, {
  xlarve: 'Une larve de libellule. Deux ans ici, un été là-haut',
  xtriton: 'Un triton remonte prendre une gorgée d’air',
  xdyt: 'Un dytique, sa bulle d’air sous les ailes',
  xgaz: 'Des bulles : la tourbe respire',
  xbramure: 'Les bois d’un très grand cerf. Il n’en existe plus',
  xchene: 'Un chêne tombé il y a cinq mille ans. Le bois est encore bon',
  xpollen: 'Du pollen de tilleul. Ici, tout se garde'
});
SSH.xlarve = (b, P, g, dt, now, h) => {
  const u = now * 0.05,
    x = -0.35 + 0.16 * Math.sin(u),
    y = tbVase(x) - 0.03,
    d = Math.cos(u) > 0 ? 1 : -1,
    k = Math.max(0, Math.sin(now * 0.7) - 0.93) * 14;
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.005;
  for (const i of [-1, 0, 1]) {
    g.beginPath();
    g.moveTo(0.012 * i, 0);
    g.lineTo(0.03 * i + 0.008, -0.026);
    g.lineTo(0.044 * i + 0.006 * Math.sin(now * 3 + i), 0.024);
    g.stroke();
  }
  ovaleALEncre(g, -0.03, 0, 0.042, 0.017, 0, '#8a7a4a', 0.006);
  ovaleALEncre(g, 0.018, -0.002, 0.018, 0.016, 0, '#9a8a54', 0.006);
  ovaleALEncre(g, 0.025, -0.009, 0.007, 0.008, 0, '#e8d8a0', 0.003);
  g.lineWidth = 0.008;
  g.strokeStyle = '#c8a860';
  g.beginPath();
  g.moveTo(0.03, 0.008);
  g.lineTo(0.034 + 0.06 * Math.min(1, k), 0.004);
  g.stroke();
  g.restore();
  h('xlarve', x, y, 0.06);
};
SSH.xtriton = (b, P, g, dt, now, h) => {
  const u = (now * 0.07) % 1,
    m = Math.sin(TAU * u),
    x = 0.1 + 0.16 * Math.sin(now * 0.11),
    y = 0.05 + (0.5 + 0.5 * m) * (tbVase(x) - 0.1),
    a = -0.7 * Math.cos(TAU * u),
    w = Math.sin(now * 6) * 0.012;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [q, c] of [
    [0.022, ENCRE],
    [0.012, '#5a5a3a']
  ]) {
    g.strokeStyle = c;
    g.lineWidth = q;
    g.beginPath();
    g.moveTo(-0.02, 0);
    g.quadraticCurveTo(-0.06, w, -0.1, -w);
    g.stroke();
  }
  ovaleALEncre(g, 0, 0, 0.04, 0.015, 0, '#5a5a3a', 0.006);
  ovaleALEncre(g, 0, 0.006, 0.03, 0.007, 0, '#f0903a', 0);
  ovaleALEncre(g, 0.044, -0.002, 0.017, 0.014, 0, '#6a6a44', 0.006);
  ovaleALEncre(g, 0.049, -0.006, 0.003, 0.003, 0, '#14141a', 0);
  g.beginPath();
  for (let i = 0; i < 6; i++) g.lineTo(-0.03 + i * 0.011, -0.014 - (i & 1 ? 0.018 : 0.006));
  g.strokeStyle = '#c86a3a';
  g.lineWidth = 0.005;
  g.stroke();
  g.restore();
  h('xtriton', x, y, 0.06);
};
SSH.xdyt = (b, P, g, dt, now, h) => {
  const x = -0.1 + 0.3 * Math.sin(now * 0.23),
    y = 0.15 + 0.06 * Math.sin(now * 0.5),
    d = Math.cos(now * 0.23) > 0 ? 1 : -1;
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.005;
  for (const i of [0, 1]) {
    g.beginPath();
    g.moveTo(-0.004 - i * 0.012, 0.01);
    g.lineTo(-0.03 - 0.014 * Math.sin(now * 8 + i), 0.034);
    g.stroke();
  }
  ovaleALEncre(g, 0, 0, 0.032, 0.016, 0, '#3a4a2a', 0.006);
  ovaleALEncre(g, 0.004, -0.005, 0.02, 0.005, 0, '#c8a040', 0);
  ovaleALEncre(g, -0.032, 0.002, 0.007, 0.007, 0, '#d8f0ff', 0.002);
  g.restore();
  h('xdyt', x, y, 0.045);
};
SSH.xgaz = (b, P, g, dt, now, h) => {
  for (let i = 0; i < 5; i++) {
    const u = (now * 0.09 + i * 0.2) % 1,
      x = -0.25 + i * 0.09 + 0.012 * Math.sin(u * 20 + i),
      y0 = 0.95,
      y = lerp(y0, 0.03, u),
      s = 0.006 + 0.009 * u;
    if (u > 0.96) continue;
    g.strokeStyle = '#e8f4d8b0';
    g.lineWidth = 0.003;
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.stroke();
    if (i === 2) h('xgaz', x, y, 0.05);
  }
};
SSH.xbramure = (b, P, g, dt, now, h) => {
  for (const s of [1, -1])
    for (const [w, c] of [
      [0.032, ENCRE],
      [0.018, '#b89a70']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(b.x, b.y + 0.05);
      g.quadraticCurveTo(b.x + s * 0.1, b.y + 0.06, b.x + s * 0.17, b.y - 0.03);
      for (let i = 0; i < 4; i++) {
        const u = 0.35 + i * 0.2,
          x = b.x + s * 0.17 * u,
          y = b.y + 0.055 - 0.08 * u * u;
        g.moveTo(x, y);
        g.lineTo(x + s * (0.01 + 0.01 * i), y - 0.075 - 0.01 * i);
      }
      g.stroke();
    }
  ovaleALEncre(g, b.x, b.y + 0.06, 0.03, 0.04, 0, '#a88a64', 0.008);
  h('xbramure', b.x, b.y, 0.16);
};
SSH.xchene = (b, P, g, dt, now, h) => {
  h('xchene', -0.6, P.ty + 0.02, 0.12);
  h('xchene', 0.1, P.ty + 0.04, 0.12);
  h('xchene', 0.75, P.ty + 0.05, 0.12);
};
SSH.xpollen = (b, P, g, dt, now, h) => {
  for (let i = 0; i < 6; i++) {
    const x = b.x + 0.05 * Math.cos(i * 1.9 + b.ph),
      y = b.y + 0.035 * Math.sin(i * 2.6 + b.ph);
    ovaleALEncre(g, x, y, 0.009, 0.009, 0, '#f0cc5a', 0.003);
    ovaleALEncre(g, x, y, 0.003, 0.003, 0, '#b8903a', 0);
  }
  h('xpollen', b.x, b.y, 0.07);
};
