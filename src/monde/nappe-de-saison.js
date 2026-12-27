/* ================= v391 : une eau qui va et vient avec la saison =================
   Une nappe posée sur le sol : elle monte dans les creux, s'étale, puis se retire en laissant sa vase. Elle sert aux pays qui ont une saison des pluies ou un dégel. */
class NappeDeSaison {
  static ANNEAUX = 11;
  static PARTS = 40;

  /* c : centre ; r : rayon le plus grand ; teintes : { bord, clair, fond, vase, sec } */
  constructor(c, r, teintes) {
    const { ANNEAUX: na, PARTS: np } = NappeDeSaison,
      n = na * np + 1,
      I = [];
    this.c = c.clone();
    this.r = r;
    this.T = Object.fromEntries(Object.entries(teintes).map(([k, v]) => [k, new THREE.Color(v)]));
    this.niveau = -1;
    this.gel = 0;
    this.prof = 0.07;
    this.D = [c.clone()];
    this.F = [0];
    const g = (this.f0 = Sphere.distance(c, new V3(0, 1, 0)) * 7);
    for (let i = 1; i <= na; i++)
      for (let j = 0; j < np; j++) {
        const a = (j / np) * TAU,
          f = i / na;
        this.D.push(Sphere.decaler(c, r * f * (0.86 + 0.1 * Math.sin(a * 2 + g) + 0.06 * Math.sin(a * 5 + g * 2)), a, new V3()));
        this.F.push(f);
      }
    this.H = this.D.map(p => Planete.rayonDuSol(p));
    this.bas = this.H.slice(0, 1 + 4 * np).reduce((a, b) => Math.min(a, b), 99);
    for (let j = 0; j < np; j++) {
      const k = (j + 1) % np;
      I.push(0, 1 + k, 1 + j);
      for (let i = 0; i < na - 1; i++) {
        const a = 1 + i * np + j,
          b = 1 + i * np + k;
        I.push(a, b, b + np, a, b + np, a + np);
      }
    }
    this.I = I;
    this.V = new Float32Array(n);
    this.Y = new Float32Array(n);
    /* on taille chaque triangle le long des lignes de niveau : les bords restent nets, comme découpés */
    const G = new THREE.BufferGeometry(),
      max = I.length * 5;
    G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(max * 3), 3));
    G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(max * 3), 3));
    G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(max * 3), 3));
    this.m = new THREE.Mesh(G, Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.93, side: THREE.DoubleSide }));
    this.m.frustumCulled = false;
    this.m.renderOrder = 1;
    this.m.visible = false;
    scene.add(this.m);
    reveries.fl = reveries.fl.filter(f => f.p.dot(c) < Math.cos(r * 0.9));
  }

  retirer() {
    scene.remove(this.m);
    this.m.geometry.dispose();
    this.m.material.dispose();
  }

  /* ce qu'il y a d'eau au-dessus du sol, à cet endroit */
  profondeur(p) {
    const f = Sphere.distance(p, this.c) / this.r,
      s = Planete.rayonDuSol(p);
    return f > 0.95 ? 0 : Math.max(0, this.surfaceA(s, f) - s);
  }

  /* l'eau est plate ; au bord, elle suit le sol pour ne jamais tenir debout */
  surfaceA(sol, f) {
    const t = adoucirEntre(0.55, 0.97, f);
    return sol + Math.min(this.bas + this.niveau - sol, this.prof * (1 - t)) - 0.013 * t;
  }

  rayonEn(p) {
    return Math.max(this.surfaceA(Planete.rayonDuSol(p), Sphere.distance(p, this.c) / this.r), Planete.rayonDuSol(p));
  }

  /* n : la hauteur d'eau au-dessus du point le plus bas ; gel : 0 à 1 ; vase : ce qui se voit du fond */
  regler(n, gel = 0, vase = 1) {
    this.m.visible = (n > 0 || vase > 0.03) && this.c.dot(contemplation.vc) > 0.55;
    if (!this.m.visible) return;
    if (Math.abs(n - this.niveau) < 0.0006 && Math.abs(gel - this.gel) < 0.03 && Math.abs(vase - this.va) < 0.04) return;
    this.niveau = n;
    this.gel = gel;
    this.va = vase;
    const L = this.bas + n,
      T = this.T;
    for (let i = 0; i < this.D.length; i++) {
      const s = this.H[i],
        t = adoucirEntre(0.55, 0.97, this.F[i]),
        v = Math.min(L - s, this.prof * (1 - t)) - 0.013 * t;
      this.V[i] = v;
      this.Y[i] =
        v > 0 ? s + v + 0.004 : vase > 0.03 ? s + 0.0045 * Math.min(1, vase * 3) - 0.016 * adoucirEntre(0.82, 0.97, this.F[i]) : s - 0.03;
    }
    /* du plus profond au plus sec */
    this.B = [
      [0.022, T.fond],
      [0.006, T.clair],
      [0, T.bord],
      [-0.0035, T.vase],
      [-0.0075, _ndA.copy(T.vase).lerp(T.sec, 0.4).clone()],
      [-0.0115, _ndA.copy(T.vase).lerp(T.sec, 0.72).clone()],
      [-9, T.sec]
    ];
    if (gel > 0) for (let i = 0; i < 3; i++) this.B[i][1] = this.B[i][1].clone().lerp(_ndG, gel * [0.8, 0.9, 1][i]);
    this.o = 0;
    for (let i = 0; i < this.I.length; i += 3) {
      const S = [0, 1, 2].map(k => {
        const u = this.I[i + k],
          p = this.D[u],
          y = this.Y[u];
        return [p.x * y, p.y * y, p.z * y, this.V[u]];
      });
      this.tailler(S);
    }
    const A = this.m.geometry.attributes;
    A.position.needsUpdate = A.color.needsUpdate = A.normal.needsUpdate = true;
    this.m.geometry.setDrawRange(0, this.o);
  }

  tailler(S) {
    let reste = S;
    for (const [seuil, c] of this.B) {
      const haut = [],
        bas = [];
      for (let i = 0; i < reste.length; i++) {
        const a = reste[i],
          b = reste[(i + 1) % reste.length],
          x = a[3] >= seuil,
          y = b[3] >= seuil;
        (x ? haut : bas).push(a);
        if (x !== y) {
          const t = (seuil - a[3]) / (b[3] - a[3]),
            m = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
          m.push(seuil);
          haut.push(m);
          bas.push(m);
        }
      }
      if (haut.length > 2) this.poserMorceau(haut, c);
      if (bas.length < 3) return;
      reste = bas;
    }
  }

  poserMorceau(M, c) {
    const A = this.m.geometry.attributes;
    for (let i = 1; i < M.length - 1; i++)
      for (const m of [M[0], M[i], M[i + 1]]) {
        if (this.o >= A.position.count) return;
        A.position.setXYZ(this.o, m[0], m[1], m[2]);
        A.normal.setXYZ(this.o, this.c.x, this.c.y, this.c.z);
        A.color.setXYZ(this.o++, c.r, c.g, c.b);
      }
  }

  /* un creux, pas trop en pente, où l'eau aurait envie de rester */
  static creux(c, dist, r, ok, g, n = 90) {
    let b = null,
      bs = 9;
    for (let i = 0; i < n; i++) {
      const q = Sphere.decaler(c, dist * Math.sqrt(g()), g() * TAU, _ndV);
      if (!ok(q)) continue;
      const h = Planete.altitude(q);
      let s = 0,
        bon = 1;
      for (let j = 0; j < 15 && bon; j++) {
        const p = Sphere.decaler(q, (r * (1 + (j % 3))) / 3, j * 0.419, _ndW),
          e = Planete.altitude(p) - h;
        if (!ok(p) || rochers.some(o => !o.dead && Sphere.distance(o.p, p) < 0.012)) bon = 0;
        /* plat, c'est bien ; en cuvette, c'est mieux ; en bosse, l'eau n'y tient pas */
        s += e > 0 ? e : -2 * e;
      }
      if (bon && s < bs) {
        bs = s;
        b = q.clone();
      }
    }
    return b;
  }
}
const _ndA = new THREE.Color(),
  _ndG = new THREE.Color('#e9f5fb'),
  _ndV = new V3(),
  _ndW = new V3();
