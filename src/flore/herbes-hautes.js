/* ================= v349 : les herbes hautes =================
   Quelques prés qu'on ne broute pas. Le vent y fait des vagues ; une bête y entre, l'herbe s'ouvre devant elle et se referme derrière, moins vite.
   On lit le passage longtemps après. L'été le pré blondit, l'hiver le couche. Et un rat des moissons grimpe voir au-dessus. */
class HerbesHautes extends Systeme {
  L = [];
  ok = 0;
  t = 3;
  st = { pres: 0, passages: 0 };

  constructor() {
    super('HHT');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.t = 3;
    for (const k in this.st) this.st[k] = 0;
  }

  static terre(q) {
    return (
      convientAuPaturage(q) &&
      !Planete.estMouille(q, 0.006) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.022) &&
      !rochers.some(r => Sphere.distance(r.p, q) < 0.022)
    );
  }

  poser() {
    const m = memoireDePlanete.m,
      S = m.HHT || (m.HHT = []);
    for (let i = S.length; i < HHN; i++) {
      const q = Sphere.chercherLieu(
        q =>
          convientAuPaturage(q) &&
          humeurDuClimat({ p: q }) < 0.5 &&
          Planete.bruitDeForet(q) < 0.4 &&
          S.every(o => Sphere.distance(depuisTroisNombres(o), q) > 0.45) &&
          [0, 1, 2, 3, 4, 5].filter(j => HerbesHautes.terre(Sphere.decaler(q, 0.05, j * 1.05, _hhA))).length > 4,
        200
      );
      if (!q) break;
      S.push(enTroisNombres(q));
      memoireDePlanete.sale = 1;
    }
    for (const s of S) this.L.push(this.planter(depuisTroisNombres(s)));
    this.st.pres = this.L.length;
    this.ok = 1;
  }

  /* les touffes, serrées au milieu, plus rares au bord */
  planter(p) {
    const o = { p, T: [], n: 0, dedans: new Map(), souris: null, vu: 0 };
    for (let i = 0; i < HHT; i++) {
      const r = 0.066 * Math.sqrt((i + 0.5) / HHT) * rnd(0.88, 1.12),
        q = Sphere.decaler(p, r, i * 2.4 + rnd(-0.2, 0.2), new V3());
      if (!HerbesHautes.terre(q)) continue;
      const h = Sphere.capAuHasard(q),
        s = rnd(0.8, 1.25) * (1 - 0.35 * (r / 0.072) ** 3);
      Dessin.repereEn(q, h, Planete.rayonDuSol(q) - 0.01, 1);
      o.T.push({ p: q, M: _zM.clone(), b: 0, x: 0, z: 0, s, c: Math.random(), ph: rnd(0, 0.6) });
    }
    return o;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !foretsEnMarche.pose) return;
    if (!this.ok && (this.t -= dt) <= 0) this.poser();
  }

  /* [hauteur, blondeur, couché] selon la saison */
  static saison() {
    const s = ecosysteme.si + ecosysteme.f;
    return [
      s < 1 ? 0.3 + 0.6 * Sphere.adoucir(0.15, 1, s) : s < 2.4 ? 1 : 1 - 0.45 * Sphere.adoucir(2.4, 3.1, s),
      s < 1.2 ? (s < 0.3 ? 1 - Sphere.adoucir(0.05, 0.3, s) : 0) : Sphere.adoucir(1.25, 1.85, s),
      s < 0.3 ? 0.5 * (1 - Sphere.adoucir(0.05, 0.3, s)) : s > 2.5 ? 0.5 * Sphere.adoucir(2.5, 3.1, s) : 0
    ];
  }

  dessiner(rdt, now) {
    for (const m of hhAll) m.count = 0;
    if (!this.ok || relief.play || positionDeVue.d > 22) return;
    const [H, or, couche] = HerbesHautes.saison(),
      loin = positionDeVue.d > 17.5;
    for (const o of this.L) {
      const c = o.p.dot(contemplation.vc);
      if (c < 0.8 || (c < 0.97 && Regard.estCache(o.p))) continue;
      const B = loin ? [] : this.passants(o),
        pl = Planete.pleut(o.p) ? 1 : 0,
        nei = Planete.estEnneige(o.p) ? 1 : 0;
      o.mou = clamp((o.mou || 0) + (pl ? rdt / 20 : -rdt / 60), 0, 1);
      const seche = clamp(climats.surfaceUn ? climats.surfaceUn({ p: o.p }) || 0 : 0, 0, 1);
      for (const t of o.T) {
        this.plier(t, B, rdt);
        /* la vague : elle passe d'un bout à l'autre du pré */
        const v = leVent * (0.1 + 0.16 * Math.max(0, Math.sin(now * 1.5 - t.p.dot(WVD) * 58 + t.ph)) + 0.02 * Math.sin(now * 5 + t.ph * 9)),
          a = 1.3 * t.b + couche * (0.7 + 0.5 * t.c) + 0.22 * o.mou * t.c,
          k = t.b > 0.02 ? 1 : 0,
          x = (k ? t.x * a : a * Math.sin(t.ph * 20)) + v,
          z = k ? t.z * a : a * Math.cos(t.ph * 20),
          l = Math.min(1.5, Math.hypot(x, z));
        _hhM.copy(t.M);
        if (l > 0.01) _hhM.multiply(_hhR.makeRotationAxis(_hhA.set(z, 0, -x).normalize(), l));
        const s = t.s * H;
        _hhM.scale(_zS.set(0.7 + 0.3 * s, s, 0.7 + 0.3 * s));
        _hhC
          .copy(HHC[0])
          .lerp(HHC[1], t.c * 0.6)
          .lerp(t.c < 0.5 ? HHC[2] : HHC[3], Math.max(or, seche * 0.8))
          .lerp(_snowC, nei * 0.45);
        Dessin.ajouter(hhT, _hhM, _hhC);
      }
      if (!loin && !nei && H > 0.7) this.rat(o, H, now);
    }
    for (const m of hhAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  /* qui traverse, en ce moment */
  passants(o) {
    const B = [];
    for (const L of [betes.toutesLesBetes(), betes.foxes, betes.rabbits || []])
      for (const e of L) {
        if (!e || !e.p || e.dead) continue;
        const d = Sphere.distance(e.p, o.p);
        if (d > 0.1) continue;
        B.push(e);
        if (d < 0.058 && !o.dedans.has(e)) {
          o.dedans.set(e, 1);
          this.st.passages++;
        } else if (d > 0.09) o.dedans.delete(e);
      }
    return B;
  }

  plier(t, B, dt) {
    let but = 0;
    for (const e of B) {
      const r = 0.015 * Math.max(0.6, e.sc || 1) + 0.004,
        d = Sphere.distance(e.p, t.p);
      if (d > r) continue;
      const k = 1 - 0.55 * (d / r) ** 2;
      if (k < but) continue;
      but = k;
      /* de côté, et un peu dans le sens de la marche */
      _hhA
        .copy(t.p)
        .sub(e.p)
        .multiplyScalar(1 / Math.max(d, 1e-4));
      if (e.head) _hhA.addScaledVector(e.head, 0.8);
      const E = t.M.elements,
        x = _hhA.x * E[0] + _hhA.y * E[1] + _hhA.z * E[2],
        z = _hhA.x * E[8] + _hhA.y * E[9] + _hhA.z * E[10],
        l = Math.hypot(x, z) || 1;
      t.x += (x / l - t.x) * Math.min(1, dt * 8);
      t.z += (z / l - t.z) * Math.min(1, dt * 8);
    }
    /* elle s'ouvre vite ; elle met longtemps à oublier */
    if (but > t.b) t.b += (but - t.b) * Math.min(1, dt * 7);
    else t.b = Math.max(0, t.b - dt * (t.b > 0.55 ? 0.03 : 0.05));
  }

  /* le rat des moissons, pas plus lourd qu'une pièce, au bout d'une tige qui plie */
  rat(o, H, now) {
    if (o.T.length < 20 || Horloge.faitNuit(o.p)) return;
    const n = Math.floor(now / 46),
      u = (now / 46) % 1,
      t = o.T[(n * 7 + 3) % Math.min(40, o.T.length)];
    if (t.b > 0.2) return;
    const y = Sphere.adoucir(0, 0.3, u) - Sphere.adoucir(0.72, 0.95, u),
      s = t.s * H;
    if (y < 0.04) return;
    const l = 0.2 * y + leVent * 0.08 * Math.sin(now * 1.4);
    _hhM.copy(t.M).multiply(_hhR.makeRotationAxis(_hhA.set(1, 0, 0), l));
    const gr = u < 0.3 || u > 0.72;
    Dessin.attacher(
      _hhR,
      _hhM,
      0,
      (0.03 + 0.2 * y) * s,
      0.008,
      gr ? (u < 0.3 ? -1.35 : 1.35) : -0.5 + 0.2 * Math.sin(now * 0.8),
      gr ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.4) * 2.3),
      gr ? 0.06 * Math.sin(now * 14) : 0
    );
    Dessin.ajouter(hhRat, _hhR);
  }

  raconter(L) {
    if (!this.ok || positionDeVue.d > 18) return;
    const [H, or] = HerbesHautes.saison();
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.95) continue;
      const trace = o.T.some(t => t.b > 0.35);
      L.push({
        k: 'fleur',
        p: o.p,
        o,
        t:
          o.dedans.size && trace
            ? 'Quelqu’un traverse. On ne voit que l’herbe qui s’écarte'
            : trace
              ? 'L’herbe est encore couchée. Quelqu’un est passé par là'
              : H < 0.6
                ? 'Le pré se repose, couché'
                : or > 0.6
                  ? 'Un pré tout blond. Le vent y passe la main'
                  : 'Des herbes hautes. Personne n’y broute, tout le monde s’y cache'
      });
    }
  }
}
const herbesHautes = new HerbesHautes();
const HHN = SUR_TELEPHONE ? 4 : 5,
  HHT = SUR_TELEPHONE ? 170 : 280,
  _hhA = new V3(),
  _hhM = new THREE.Matrix4(),
  _hhR = new THREE.Matrix4(),
  _hhC = new THREE.Color(),
  HHC = ['#7fc04a', '#9ad05c', '#e3c36a', '#cfa650'].map(c => new THREE.Color(c));
/* huit brins, trois épis */
const hhGeo = (() => {
  const P = [],
    C = [],
    tri = (a, b, c, k) => {
      P.push(...a, ...b, ...c);
      for (const q of [a, b, c]) {
        const l = k * (0.7 + 1.5 * Math.max(0, q[1]));
        C.push(l, l, l);
      }
    };
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      r = 0.012 + 0.024 * ((i * 0.618) % 1),
      h = 0.17 + 0.09 * ((i * 0.377) % 1),
      w = 0.0062,
      c = Math.cos(a),
      s = Math.sin(a),
      pt = (d, y, k) => [c * d - s * w * k, y, s * d + c * w * k],
      A = [pt(r, 0, 1), pt(r, 0, -1)],
      B = [pt(r * 1.35, h * 0.55, 0.8), pt(r * 1.35, h * 0.55, -0.8)],
      D = pt(r * 2, h, 0);
    tri(A[0], A[1], B[0], 1);
    tri(A[1], B[1], B[0], 1);
    tri(B[0], B[1], D, 1.05);
    if (i % 3 === 0) {
      const e = [c * r * 2, h, s * r * 2],
        o = 0.0075;
      tri([e[0] - o, e[1], e[2]], [e[0] + o, e[1], e[2]], [e[0] + c * 0.006, e[1] + 0.045, e[2] + s * 0.006], 1.15);
      tri([e[0], e[1], e[2] - o], [e[0], e[1], e[2] + o], [e[0] + c * 0.006, e[1] + 0.045, e[2] + s * 0.006], 1.05);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  /* la lumière du ciel, toute la même : un pré n'a pas de facettes */
  g.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      P.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3
    )
  );
  g.setAttribute('aO', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3));
  return g;
})();
const hhT = Forme.enNombre(hhGeo, HHN * HHT, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide })),
  hhRat = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0105, 8, 6), '#c98a4a', Forme.place(0, 0.006, 0, 0.8, 0.8, 1.3)],
      [Forme.sphere(0.0075, 8, 6), '#d1945a', Forme.place(0, 0.009, 0.014, 0.9, 0.9, 1.15)],
      [Forme.sphere(0.0036, 6, 5), '#e8b088', Forme.place(0.0055, 0.0155, 0.011, 1, 1, 0.5)],
      [Forme.sphere(0.0036, 6, 5), '#e8b088', Forme.place(-0.0055, 0.0155, 0.011, 1, 1, 0.5)],
      ...Forme.yeux(0.0044, 0.0112, 0.0185, 0.0014),
      [Forme.sphere(0.006, 6, 5), '#f6e8d4', Forme.place(0, 0.0025, 0.004, 0.8, 0.6, 1.4)],
      Forme.branche(Forme.point(0, 0.004, -0.012), Forme.point(0.006, -0.002, -0.036), 0.0012, 0.0006, '#b87a50')
    ]),
    HHN
  ),
  hhAll = [hhT, hhRat];
Z2M.push(...hhAll);
herbesHautes.brancher();
