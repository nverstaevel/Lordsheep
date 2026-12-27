/* ================= v150 : les ciels =================
   Chaque jour a le sien. Des cirrus très haut, étirés par le vent ; un ciel moutonné ; l'été, une tour qui monte tout l'après-midi, s'étale en enclume et clignote la nuit sans un bruit ;
   au-dessus des sommets, les jours de vent, une pile d'assiettes. Et après la pluie, un quart d'heure où tout est neuf. */
class CielsDeNuages extends Systeme {
  t = 0;
  j = -1;
  ty = '';
  C = [];
  M = [];
  T = null;
  L = null;
  ap = 0;
  pl = 0;
  st = {};
  on = 1;

  constructor() {
    super('NUE');
  }

  recommencer() {
    this.C = [];
    this.M = [];
    this.T = null;
    this.L = null;
    this.ap = this.pl = 0;
    this.j = -1;
    this.st = {};
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const vc = contemplation.vc;
    if (Math.floor(heureDuMonde / 90) !== this.j) this.type();
    const d = dt * 0.0024;
    if ((this.t -= dt) <= 0) {
      this.t = 2;
      const ty = this.ty;
      for (const [k, L] of [
        ['cirrus', this.C],
        ['moutons', this.M]
      ]) {
        const loin = !L.length || L.every(c => c.k < 0.02 && (c.p.dot(vc) < 0.45 || this.ty !== k));
        if (ty === k && loin) this.poser(k);
      }
      if (ty === 'tour' && !this.T && vc.dot(directionDuSoleil) > 0.15 && !Planete.pleut(vc)) this.poser('tour');
      if (this.C.length && ty === 'cirrus' && this.C[0].k > 0.5 && positionDeVue.d < 17) this.noterVu('nucirrus', vc);
      if (this.M.length && ty === 'moutons' && this.M[0].k > 0.5 && positionDeVue.d < 17) this.noterVu('numoutons', vc);
      /* la pile d'assiettes : grand vent et sommet */
      const top = relief.on && cielDesClimats.C && cielDesClimats.C.find(c => c.p.dot(vc) > 0.75),
        w = top && leVent > 1.25 && !Planete.pleut(top.p) ? 1 : 0;
      if (w && !this.L) this.L = { p: top.p, k: 0 };
      if (this.L) this.L.w = w && this.L.p === top.p ? 1 : 0;
    }
    for (const [k, L] of [
      ['cirrus', this.C],
      ['moutons', this.M]
    ])
      for (const c of L) {
        const a = Sphere.distance(c.p, vc),
          b = this.ty === k ? clamp((a - 0.17) / 0.12, 0, 1) * clamp((1.25 - a) / 0.2, 0, 1) : 0;
        c.k += (b - c.k) * Math.min(1, dt * 0.5);
        c.p.addScaledVector(_nuA.copy(cielDesClimats.ax || _nuA.set(0, 1, 0)).cross(c.p), d * (k === 'cirrus' ? 2.2 : 1)).normalize();
      }
    if (this.L) {
      const L = this.L;
      L.k = clamp(L.k + (L.w ? dt / 12 : -dt / 9), 0, 1);
      if (L.k > 0.8) this.noterVu('nulentille', L.p);
      if (!L.w && L.k <= 0) this.L = null;
    }
    const T = this.T;
    if (T) {
      T.vie -= dt;
      const e = T.p.dot(directionDuSoleil),
        a = Sphere.distance(T.p, vc),
        fin = T.vie < 0 || a > 1.2 || a < 0.14;
      T.g = clamp(T.g + (e > 0 || T.g > 0.7 ? dt / 48 : dt / 200), 0, 1);
      T.k = clamp(T.k + (fin ? -dt / 7 : dt / 4), 0, 1);
      if (T.g > 0.85) this.noterVu('nutour', T.p);
      T.ec = Math.max(0, T.ec - dt * 3.2);
      /* éclairs de chaleur : la tour s'allume de l'intérieur, sans un bruit */ if (T.g > 0.6 && e < 0.12 && (T.et -= dt) <= 0) {
        T.et = Math.random() < 0.4 ? 0.16 : rnd(1.6, 5);
        T.ec = rnd(0.6, 1);
        T.ei = Math.floor(rnd(0, T.P.length));
        if (e < 0) this.noterVu('nueclair', T.p);
      }
      if (T.k <= 0) this.T = null;
    }
    /* après la pluie */
    const pl = Planete.pleut(vc) && ecosysteme.si !== 3 ? 1 : 0;
    if (pl) this.pl = Math.min(20, this.pl + dt);
    else if (this.pl > 0) {
      if (this.pl > 6 && vc.dot(directionDuSoleil) > 0.05) {
        this.ap = 1;
        this.noterVu('nuapres', vc);
      }
      this.pl = 0;
    }
    if (pl) this.ap = Math.max(0, this.ap - dt);
    else this.ap = Math.max(0, this.ap - dt / 42);
    if (this.ap > 0.05 && positionDeVue.d < 19) {
      const k = this.ap;
      /* la terre fume au soleil, les arbres s'égouttent */ if (Math.random() < dt * 7 * k) {
        const q = Sphere.autourDe(vc, 0.1, Planete.convientALaCourse, 3);
        if (q && q.dot(directionDuSoleil) > 0.1)
          lancerParticule(0, q.clone().multiplyScalar(Planete.rayonDuSol(q) + 0.03), q, 0.03, 0.11, 2.6, 0.16, '#ffffff');
      }
      if (Math.random() < dt * 9 * k) {
        const t = pick(arbres);
        for (let i = 0; i < 6; i++) {
          const u = arbres[Math.floor(Math.random() * arbres.length)];
          if (u && !u.dead && u.amt >= 1 && u.p.dot(vc) > Math.cos(0.12)) {
            const q = Sphere.decaler(u.p, rnd(0.008, 0.03), rnd(0, TAU), _nuB);
            contemplation.drift.push({
              n: q.clone(),
              r: Planete.rayonDuSol(q) + Dessin.cime(u) * 0.55,
              t: 0,
              wind: _nuA.set(0, 0, 0).clone(),
              ph: 0,
              spin: 0,
              fall: 1.7,
              size: 0.021,
              col: '#dff4ff',
              life: 0.5
            });
            break;
          }
        }
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of nuAll) m.count = 0;
    if (!this.on || relief.play) return;
    const cp = camera.position,
      prox = (p, r) => clamp((_nuQ.copy(p).multiplyScalar(r).distanceTo(cp) - 1.5) / 1.6, 0, 1),
      loin = clamp((30 - positionDeVue.d) / 8, 0, 1),
      gris = Planete.pleut(contemplation.vc) ? 0.55 : 0;
    sun.intensity = 1 + 0.16 * this.ap;
    for (const c of this.C) {
      const r = R + c.h,
        k = c.k * prox(c.p, r) * loin * (1 - gris) * nuCiel(c.p, r);
      if (k < 0.03) continue;
      _nuB
        .crossVectors(_nuA.copy(cielDesClimats.ax || _nuA.set(0, 1, 0)), c.p)
        .normalize()
        .applyAxisAngle(c.p, c.y + Math.PI / 2);
      Dessin.repereEn(c.p, _nuB, r, c.l * 1.6);
      _nuM.copy(_zM);
      _nuM.scale(_zS.set(k, 1, 1.7 * (0.4 + 0.6 * k)));
      Dessin.ajouter(nuCir, _nuM, nuTon(c.p, 0.1, _nuK));
    }
    for (const c of this.M) {
      const r = R + c.h,
        k = c.k * prox(c.p, r) * loin * nuCiel(c.p, r);
      if (k < 0.03) continue;
      Dessin.repereEn(c.p, offsetDirT(c.p, c.a), r, c.s * 1.2 * k);
      Dessin.ajouter(nuMou, _zM, nuTon(c.p, 0.05, _nuK).lerp(nuG, gris * 0.6));
    }
    const T = this.T;
    if (T && loin > 0.02) {
      const rb = R + 1.35,
        px = Math.min(prox(T.p, rb), prox(T.p, rb + 2));
      if (px > 0.02 && T.k > 0.02) {
        Dessin.repereEn(T.p, T.h, rb, 0.62);
        _nuM.copy(_zM);
        T.P.forEach((o, i) => {
          const g = clamp((T.g - o.n) / 0.16, 0, 1);
          if (g <= 0.02) return;
          const s = o.s * (g * (2 - g)) * T.k * px * (0.97 + 0.03 * Math.sin(now * 0.5 + i));
          Dessin.attacher(_riD, _nuM, o.x * (0.6 + 0.4 * T.g), o.y * (0.55 + 0.45 * T.g), o.z * (0.6 + 0.4 * T.g), 0, i, 0);
          _riD.scale(_zS.set(s * 1.1, s * o.f, s));
          nuTon(T.p, 0.04 + 0.06 * o.y, _nuK);
          if (o.y < 0.2) _nuK.lerp(nuG, 0.4 * T.g);
          if (T.ec > 0) {
            const q = T.P[T.ei],
              dd = Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z);
            _nuK.lerp(_nuL, T.ec * clamp(1.25 - dd, 0, 1));
          }
          Dessin.ajouter(nuPuf, _riD, _nuK);
        });
      }
    }
    const L = this.L;
    if (L && L.k > 0.02) {
      const r0 = Planete.rayonDuSol(L.p) + 0.75,
        px = prox(L.p, r0);
      if (px > 0.02)
        for (let i = 0; i < 2; i++) {
          const g = clamp(L.k * 1.7 - i * 0.3, 0, 1) * px;
          if (g < 0.02) continue;
          const w = cielDesClimats.ax ? _nuA.copy(cielDesClimats.ax).cross(L.p).normalize() : Sphere.capAuHasard(L.p);
          Dessin.repereEn(Sphere.decalerVers(L.p, w, 0.085 + 0.05 * i), w, r0 + 0.3 + 0.34 * i, 1);
          _riD.copy(_zM);
          _riD.scale(_zS.set((1.9 - 0.7 * i) * g, 0.3 * g, (1.1 - 0.3 * i) * g));
          Dessin.ajouter(nuDis, _riD, nuTon(L.p, 0.06, _nuK));
        }
    }
    for (const m of nuAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (this.ap > 0.3) L.push({ k: 'apres', p: contemplation.vc.clone(), t: 'La pluie vient de partir. Tout sent bon' });
    const T = this.T;
    if (T && T.g > 0.5)
      L.push({
        k: 'tour',
        p: T.p,
        t: T.p.dot(directionDuSoleil) < 0 ? 'Le nuage clignote sans un bruit : des éclairs de chaleur' : 'Un nuage monte depuis midi'
      });
    if (this.L && this.L.k > 0.5) L.push({ k: 'lentille', p: this.L.p, t: 'Le vent plie les nuages en assiettes, au-dessus du sommet' });
  }

  noterVu(s, p) {
    this.st[s] = (this.st[s] || 0) + 1;
    if (caracteres.vus['nu' + s] > caracteres.t - 120) return;
    caracteres.vus['nu' + s] = caracteres.t;
    contemplation.evenement(s, p);
    Carnet.remarquer(s, p);
  }

  /* le ciel du jour : toujours le même pour un jour donné */
  type() {
    const j = Math.floor(heureDuMonde / 90),
      r = Math.abs(Math.sin(j * 12.9898 + (memoireDePlanete.m ? memoireDePlanete.m.seed % 97 : 3)) * 43758.5453) % 1,
      s = ecosysteme.si;
    this.j = j;
    this.ty =
      s === 1
        ? r < 0.42
          ? 'tour'
          : r < 0.65
            ? 'cirrus'
            : r < 0.85
              ? 'moutons'
              : 'clair'
        : s === 3
          ? r < 0.5
            ? 'cirrus'
            : r < 0.75
              ? 'clair'
              : 'moutons'
          : r < 0.32
            ? 'cirrus'
            : r < 0.66
              ? 'moutons'
              : r < 0.8 && s === 0
                ? 'tour'
                : 'clair';
    this.r = r;
  }

  /* une nappe se pose à l'horizon de ce qu'on regarde, puis dérive avec le vent */
  poser(ty) {
    const vc = contemplation.vc,
      n = 3;
    if (ty === 'cirrus') {
      this.C = [];
      for (let k = 0; k < n; k++) {
        const c = Sphere.decaler(vc, rnd(0.38, 0.62), this.r * 6 + k * 2.1, new V3());
        for (let i = 0; i < NUC.c / n; i++)
          this.C.push({
            p: Sphere.decaler(c, rnd(0, 0.2), rnd(0, TAU), new V3()),
            l: rnd(1.6, 3.4),
            h: rnd(3.1, 3.9),
            y: rnd(-0.16, 0.16),
            k: 0
          });
      }
    } else if (ty === 'moutons') {
      this.M = [];
      const T = _nuA.copy(Sphere.capAuHasard(vc)).clone();
      for (let k = 0; k < 2; k++) {
        const c = Sphere.decaler(vc, rnd(0.36, 0.52), this.r * 5 + k * 2.6, new V3()),
          t = T.clone().addScaledVector(c, -c.dot(T)).normalize(),
          b = new V3().crossVectors(c, t);
        const m = NUC.m / 2,
          w = Math.ceil(Math.sqrt(m * 1.7));
        for (let i = 0; i < m; i++) {
          const x = (i % w) / w - 0.5,
            y = Math.floor(i / w) / (m / w) - 0.5;
          if (Math.abs(x) + Math.abs(y) > 0.78) continue;
          this.M.push({
            p: c
              .clone()
              .addScaledVector(t, x * 0.44 + 0.012 * Math.sin(i * 7.1))
              .addScaledVector(b, y * 0.3 + 0.01 * Math.sin(i * 3.7))
              .normalize(),
            s: rnd(0.6, 1.15) * (1.15 - Math.abs(x) - Math.abs(y) * 0.6),
            a: rnd(0, 6),
            h: 2.5 + 0.05 * Math.sin(i),
            k: 0
          });
        }
      }
    } else if (ty === 'tour') {
      let q = null;
      for (let i = 0; i < 50 && !q; i++) {
        const x = Sphere.decaler(vc, rnd(0.5, 0.72), rnd(0, TAU), new V3());
        if (Planete.altitude(x) > NIVEAU_DES_TERRES && !Planete.estPolaire(x) && !this.C.some(c => c.p.dot(x) > 0.99)) q = x;
      }
      if (!q) return;
      const P = [];
      for (let i = 0; i < NUC.p; i++) {
        const u = i / NUC.p,
          base = u < 0.3,
          en = u > 0.78,
          v = (i * 0.618) % 1,
          a = i * 2.39996;
        P.push(
          base
            ? {
                x: Math.cos(a) * 0.85 * Math.sqrt(v),
                z: Math.sin(a) * 0.85 * Math.sqrt(v),
                y: 0.1 * v,
                s: rnd(0.6, 0.9),
                n: 0.04 + 0.22 * v,
                f: 0.7
              }
            : en
              ? {
                  x: Math.cos(a) * 1.75 * Math.sqrt(v) + 0.35,
                  z: Math.sin(a) * 1.15 * Math.sqrt(v),
                  y: 2.75 + 0.1 * Math.sin(i),
                  s: rnd(0.7, 1.05),
                  n: 0.74 + 0.2 * v,
                  f: 0.36
                }
              : {
                  x: Math.cos(a) * (0.7 - 0.2 * (u - 0.3) * 2) * (0.35 + 0.75 * v) + 0.22 * Math.sin(u * 9),
                  z: Math.sin(a) * (0.7 - 0.2 * (u - 0.3) * 2) * (0.35 + 0.75 * v) + 0.16 * Math.cos(u * 7),
                  y: 0.25 + ((u - 0.3) / 0.48) * 2.3 + 0.12 * Math.sin(i * 3.3),
                  s: 0.42 + 0.62 * ((i * 0.371) % 1),
                  n: 0.2 + ((u - 0.3) / 0.48) * 0.52,
                  f: 0.92
                }
        );
      }
      this.T = { p: q, h: Sphere.capAuHasard(q), g: 0, k: 1, P, ec: 0, et: 3, vie: rnd(75, 110) };
    }
  }
}
const cielsDeNuages = new CielsDeNuages();
const NUC = SUR_TELEPHONE ? { c: 34, m: 60, p: 60 } : { c: 54, m: 100, p: 90 },
  _nuA = new V3(),
  _nuB = new V3(),
  _nuK = new THREE.Color(),
  _nuQ = new V3(),
  _nuM = new THREE.Matrix4();
/* un filament : de la glace peignée par le vent */
const nuTex = (() => {
  const T = new TexturePeinte(256, 64);
  for (let i = 0; i < 46; i++) {
    const y = 32 + 24 * Math.sin(i * 2.4) * ((i * 0.37) % 1),
      a = 14 + 60 * ((i * 0.61) % 1),
      b = 150 + 92 * ((i * 0.43) % 1),
      fin = y - 3 + 13 * ((i * 0.29) % 1) - 10;
    for (let px = Math.floor(a) - 4; px < Math.min(256, b + 4); px++) {
      const u = clamp((px + 0.5 - a) / (b - a), 0, 1),
        milieu = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - 9) + u * u * fin,
        bout = Math.abs(px + 0.5 - a - (b - a) * u);
      for (let py = Math.max(0, Math.floor(milieu) - 5); py < Math.min(64, milieu + 5); py++) {
        const d = Math.hypot(bout, py + 0.5 - milieu);
        for (let k = 0; k < 3; k++) T.poser(px, py, [255, 255, 255, (0.035 + 0.03 * k) * clamp((7 - k * 2.6) / 2 - d + 0.5, 0, 1)]);
      }
    }
  }
  return new TexturePeinte(256, 64)
    .remplir((i, j) => [
      255,
      255,
      255,
      T.points[(j * 256 + i) * 4 + 3] * Math.sin((Math.PI * (i + 0.5)) / 256) ** 0.7 * Math.sin((Math.PI * (j + 0.5)) / 64) ** 0.5
    ])
    .texture();
})();
const nuCir = Forme.enNombre(
  (() => {
    const g = new THREE.PlaneGeometry(1, 0.3, 6, 1);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, -0.09 * Math.pow(p.getX(i) * 2, 2) * 0.5);
    return g;
  })(),
  NUC.c,
  new THREE.MeshBasicMaterial({ map: nuTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.92 })
);
nuCir.renderOrder = 2;
const nuMou = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.17, 9, 6), '#ffffff', Forme.place(0, 0, 0, 1.25, 0.42, 0.95)],
      [Forme.sphere(0.11, 8, 5), '#ffffff', Forme.place(0.15, 0.02, 0.06, 1.1, 0.5, 1)],
      [Forme.sphere(0.1, 8, 5), '#eef3ff', Forme.place(-0.13, 0.015, -0.05, 1.1, 0.5, 1)]
    ]),
    NUC.m,
    new THREE.MeshBasicMaterial({ vertexColors: true })
  ),
  nuPuf = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(0.5, 12, 9), '#ffffff', Forme.place(0, 0, 0)]]), NUC.p, 0.035),
  nuDis = Forme.enNombreAvecContour(klCg.clone().scale(0.5, 0.5, 0.5), 4, 0.02);
const nuAll = [nuCir, nuMou, nuPuf, nuDis];

/* la couleur d'un nuage : blanc le jour, rose quand le soleil le prend par-dessous, bleu la nuit */
const nuJ = new THREE.Color('#ffffff'),
  nuS1 = new THREE.Color('#ffd0a0'),
  nuS2 = new THREE.Color('#ff9d95'),
  nuN = new THREE.Color('#6a7090'),
  nuG = new THREE.Color('#aab4cc');
function nuTon(p, haut, out) {
  const e = p.dot(directionDuSoleil) + haut;
  if (e > 0.28) return out.copy(nuJ);
  if (e > 0.08) return out.copy(nuS1).lerp(nuJ, (e - 0.08) / 0.2);
  if (e > -0.06) return out.copy(nuS2).lerp(nuS1, (e + 0.06) / 0.14);
  return out.copy(nuN).lerp(nuS2, clamp((e + 0.22) / 0.16, 0, 1));
}

const _nuL = new THREE.Color(4.2, 3.9, 2.9);
cielsDeNuages.brancher();
