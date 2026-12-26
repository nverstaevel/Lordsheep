/* ================= v176 : le climat qui change =================
   Les années ne se ressemblent plus, et elles se suivent : deux ou trois années sèches, puis l'eau revient. Les lacs le racontent les premiers.
   Quand il manque de l'eau, la rive recule et laisse une vase craquelée ; quand il y en a trop, le lac monte dans l'herbe. */
class ClimatQuiChange extends Systeme {
  on = 1;
  st = {};
  u = 0;
  t = 0;
  dit = -1;

  constructor() {
    super('LAC');
  }

  recommencer() {
    this.st = {};
    this.n = -1;
    for (const m of lacM) {
      scene.remove(m);
      m.geometry.dispose();
    }
    lacM.length = 0;
  }

  vivre(dt) {
    if (!enContemplation() || !ruisseaux.on) return;
    if (this.n !== ruisseaux.L.length || lacM.some((m, i) => m.lac !== ruisseaux.L[i])) this.poser();
    if ((this.u -= dt) > 0) return;
    this.u = 1;
    const b = lcBut();
    for (const l of ruisseaux.L) l.lc_e += (b - l.lc_e) * 0.035;
    if (this.dit !== ecosysteme.year) {
      const l = ruisseaux.L.find(l => l.c.dot(contemplation.vc) > 0.97);
      if (l && Math.abs(l.lc_e) > 0.38) {
        this.dit = ecosysteme.year;
        const k = l.lc_e > 0 ? 'lacbas' : 'lachaut';
        this.st[k] = (this.st[k] || 0) + 1;
        contemplation.evenement(k, l.c);
        Carnet.remarquer(k, l.c);
      }
    }
  }

  dessiner() {
    for (const m of lacM) {
      const l = m.lac,
        k = clamp((l.lc_e - 0.06) * 4, 0, 1) * (1 - 0.8 * ecosysteme.freeze * (l.lc_e < 0.3 ? 1 : 0.6));
      m.visible = k > 0.02 && enContemplation() && !relief.play && l.c.dot(contemplation.vc) > 0.3;
      m.material.opacity = k;
    }
  }

  poser() {
    for (const m of lacM) {
      scene.remove(m);
      m.geometry.dispose();
    }
    lacM.length = 0;
    for (const l of ruisseaux.L) {
      l.lc_e = lcBut();
      const m = new THREE.Mesh(lacGeo(l), lacMat.clone());
      m.material.onBeforeCompile = nightPatch;
      m.visible = false;
      m.lac = l;
      scene.add(m);
      lacM.push(m);
    }
    this.n = ruisseaux.L.length;
  }
}
const climatQuiChange = new ClimatQuiChange();
/* la mémoire du ciel : l'an prochain ressemble un peu à celui-ci, et tous les sept ans environ le vent tourne */
function lcAnnee(c, u, an) {
  const ph = (((memoireDePlanete.m.seed || 1) % 97) / 97) * TAU;
  return clamp(c * 0.42 + u * 0.85 + 0.34 * Math.sin((an * TAU) / 7.3 + ph), -1, 1);
}
/* ce qu'un lac a perdu (0 à 1) ou gagné (négatif) */
function lcBut() {
  const c = liensDuMonde.centre(),
    s = [-0.12, 0.3, 0.16, 0][ecosysteme.si] * (ecosysteme.si === 1 ? ecosysteme.f : 1);
  return clamp(-c * 0.85 + s - 0.12, -0.5, 1);
}
const lacTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d'),
    r = meGraine(77);
  x.fillStyle = '#a98a62';
  x.fillRect(0, 0, 256, 256);
  const P = Array.from({ length: 46 }, () => [r() * 256, r() * 256]);
  const D = x.getImageData(0, 0, 256, 256),
    d = D.data;
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      let a = 1e9,
        b = 1e9,
        k = 0;
      for (let n = 0; n < P.length; n++) {
        const u = P[n][0] - i,
          v = P[n][1] - j,
          q = u * u + v * v;
        if (q < a) {
          b = a;
          a = q;
          k = n;
        } else if (q < b) b = q;
      }
      const e = Math.sqrt(b) - Math.sqrt(a),
        s = e < 2.2 ? 0.62 : 0.94 + 0.1 * (((k * 37) % 10) / 10),
        o = (j * 256 + i) * 4;
      d[o] *= s;
      d[o + 1] *= s;
      d[o + 2] *= s;
    }
  x.putImageData(D, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
})();
const lacM = [];
const lacMat = Forme.matiereBD({
  color: '#d9c8ae',
  map: lacTex,
  transparent: true,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -2
});
lacMat.onBeforeCompile = nightPatch;
/* la vase suit le fond : une couronne posée sur le sol, du bord ancien jusqu'au milieu */
function lacGeo(l) {
  const A = 40,
    Q = 4,
    P = [],
    N = [],
    U = [],
    I = [],
    y = new V3().crossVectors(l.c, l.ax),
    v = new V3();
  for (let q = 0; q < Q; q++)
    for (let a = 0; a < A; a++) {
      const an = (a * TAU) / A,
        x = Math.cos(an),
        z = Math.sin(an),
        d = ([0.2, 0.6, 0.85, 1.02][q] * l.r) / (1 + 0.09 * Math.sin(Math.atan2(z / (1 + l.el * 0.6), x / (1 - l.el)) * 3 + l.ph));
      v.copy(l.c)
        .addScaledVector(l.ax, (x * d) / (1 - l.el))
        .addScaledVector(y, (z * d) / (1 + l.el * 0.6))
        .normalize();
      const r = R * (1 + Math.max(Planete.altitude(v), l.lv - 0.004)) + 0.007;
      P.push(v.x * r, v.y * r, v.z * r);
      N.push(v.x, v.y, v.z);
      U.push(0.5 + x * d * 11, 0.5 + z * d * 11);
    }
  for (let q = 0; q < Q - 1; q++)
    for (let a = 0; a < A; a++) {
      const b = (a + 1) % A,
        i = q * A;
      I.push(i + a, i + A + a, i + A + b, i + a, i + A + b, i + b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  return g;
}

const lcK = l => (l.lc_e === undefined ? 1 : 1 - 0.34 * Math.max(0, l.lc_e) + 0.1 * Math.max(0, -l.lc_e)),
  lcY = l => (l.lc_e === undefined ? 0 : -0.0022 * Math.max(0, l.lc_e) + 0.0024 * Math.max(0, -l.lc_e));

climatQuiChange.brancher();
