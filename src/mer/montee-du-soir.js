/* ================= v360 : la montée du soir =================
   Chaque soir, la plus grande migration du monde : tout ce qui vit dans le noir monte manger sous la surface. Des nuages de krill, des poissons-lanternes et leurs points bleus,
   des chaînes de salpes qui s'enroulent, des calmars qui passent en flèche. À l'aube, tout redescend. Et depuis la rive, on voit la mer respirer de lumière. */
const MDS = SUR_TELEPHONE ? { k: 48, l: 12, s: 9, c: 3, g: 40 } : { k: 105, l: 22, s: 12, c: 4, g: 80 };
class MonteeDuSoir extends Systeme {
  st = { montees: 0, fleches: 0 };
  c = null;
  k = 0;

  constructor() {
    super('MDS');
  }

  recommencer() {
    Object.assign(this, { st: { montees: 0, fleches: 0 }, c: null, k: 0, n: 0 });
    for (const m of mdsTous) m.count = 0;
    mdsG.visible = false;
  }

  /* la troupe vit autour d'un point ; si l'on s'en va, on en retrouve une autre plus loin */
  ancrer() {
    const vc = contemplation.vc;
    if (Planete.altitude(vc) > -0.034 || Planete.estPolaire(vc)) return;
    this.c = vc.clone();
    Sphere.repere(this.c);
    this.u = _b1.clone();
    this.v = _b2.clone();
    this.N = [0, 1, 2].map(i => ({ x: rnd(-0.5, 0.5), z: rnd(-0.5, 0.5), y: 0, vx: 0, vz: 0, ph: i * 2.1, peur: 0 }));
    this.K = Array.from({ length: MDS.k }, (_, i) => {
      const q = Math.cbrt(((i * 0.618) % 1) * 0.95 + 0.05),
        a = i * 2.4,
        b = Math.acos(1 - 2 * ((i * 0.7549) % 1));
      return {
        n: i % 3,
        x: 0.16 * q * Math.sin(b) * Math.cos(a),
        y: 0.08 * q * Math.cos(b),
        z: 0.16 * q * Math.sin(b) * Math.sin(a),
        a,
        ph: i * 1.7
      };
    });
    this.L = Array.from({ length: MDS.l }, (_, i) => ({
      x: rnd(-0.6, 0.6),
      z: rnd(-0.6, 0.6),
      y: rnd(-0.05, 0.05),
      a: rnd(0, TAU),
      w: i,
      n: i % 3,
      ph: i * 2.4,
      sp: 0
    }));
    this.C = Array.from({ length: MDS.c }, (_, i) => ({ x: 9, z: 9, y: 0, a: 0, i, u: 1 }));
    this.t = rnd(5, 10);
  }

  hauteur(p, f) {
    const s = ocean.sol(p);
    return clamp(s + (R - 0.1 - s) * f, s + 0.05, R - 0.055);
  }

  vivre(dt) {
    if (relief.play || !ocean.on) return;
    const vc = contemplation.vc,
      nuit = Sphere.adoucir(0.12, -0.14, vc.dot(directionDuSoleil));
    if (this.n < 0.5 && nuit >= 0.5) this.st.montees++;
    this.n = nuit;
    const vu = plongee.k > 0.2 || (distanceDeLaMer() < 16 && nuit > 0.1);
    if (!this.c || Sphere.distance(this.c, vc) > 0.14) {
      this.k = Math.max(0, this.k - dt * 1.4);
      if (this.k <= 0) {
        this.c = null;
        if (vu) this.ancrer();
      }
    } else this.k = clamp(this.k + (vu ? dt : -dt) * 0.8, 0, 1);
    if (!this.c || this.k <= 0) return;
    for (const n of this.N) {
      n.peur = Math.max(0, n.peur - dt * 0.6);
      n.vx += (0.05 * Math.cos(T * 0.13 + n.ph) - n.x * 0.05 - n.vx) * Math.min(1, dt);
      n.vz += (0.05 * Math.sin(T * 0.11 + n.ph * 1.7) - n.z * 0.05 - n.vz) * Math.min(1, dt);
      n.x += n.vx * dt;
      n.z += n.vz * dt;
      n.y = 0.05 * Math.sin(T * 0.2 + n.ph);
    }
    for (const f of this.L) {
      const n = this.N[f.n],
        a = f.ph + T * 0.32 * (f.n === 1 ? -1 : 1),
        bx = n.x + (0.24 + 0.05 * Math.sin(f.ph)) * Math.cos(a),
        bz = n.z + (0.24 + 0.05 * Math.sin(f.ph)) * Math.sin(a),
        d = Math.hypot(bx - f.x, bz - f.z);
      f.a += clamp(recif.angle(Math.atan2(bz - f.z, bx - f.x) - f.a), -2.6 * dt, 2.6 * dt);
      f.sp += (Math.min(0.16, d * 1.6) - f.sp) * Math.min(1, dt * 3);
      f.x += Math.cos(f.a) * f.sp * dt;
      f.z += Math.sin(f.a) * f.sp * dt;
      f.w += dt * (3 + f.sp * 60);
      f.y += (n.y + 0.05 * Math.sin(T * 0.5 + f.ph) - f.y) * Math.min(1, dt);
    }
    this.vivreCalmars(dt);
  }

  /* les calmars : une escadrille en flèche, à reculons, à travers un nuage qui s'ouvre */
  vivreCalmars(dt) {
    if ((this.t -= dt) <= 0) {
      this.t = rnd(15, 28);
      const n = pick(this.N),
        a = rnd(0, TAU);
      this.F = { n, a, u: 0 };
      this.st.fleches++;
      for (const c of this.C)
        Object.assign(c, {
          u: 0,
          x0: n.x - 1.5 * Math.cos(a) - 0.09 * (c.i % 2 ? 1 : -1) * ((c.i + 1) >> 1) * Math.sin(a),
          z0: n.z - 1.5 * Math.sin(a) + 0.09 * (c.i % 2 ? 1 : -1) * ((c.i + 1) >> 1) * Math.cos(a),
          y: n.y + 0.01 * c.i,
          a
        });
    }
    const F = this.F;
    if (!F || F.u >= 1) return;
    F.u = Math.min(1, F.u + dt / 7);
    for (const c of this.C) {
      /* ils avancent par jets : une poussée, un glissé */
      const u = clamp(F.u - 0.015 * c.i, 0, 1),
        s = 3 * (u + 0.022 * Math.sin(u * 44));
      c.u = u;
      c.x = c.x0 + Math.cos(c.a) * s;
      c.z = c.z0 + Math.sin(c.a) * s;
      c.j = 0.5 + 0.5 * Math.cos(u * 44);
      if (Math.hypot(c.x - F.n.x, c.z - F.n.z) < 0.3) F.n.peur = 1;
    }
  }

  dessiner(rdt, now) {
    for (const m of mdsTous) m.count = 0;
    mdsG.visible = false;
    if (relief.play || !this.c || this.k < 0.02) return;
    const pl = plongee.k > 0.5,
      n = this.n,
      f0 = lerp(0.16, 0.84, n),
      ici = (x, z) =>
        _md1
          .copy(this.c)
          .addScaledVector(this.u, x / R)
          .addScaledVector(this.v, z / R)
          .normalize(),
      cap = a => _md2.set(0, 0, 0).addScaledVector(this.u, Math.cos(a)).addScaledVector(this.v, Math.sin(a)),
      pres = (r, q) => clamp((_md3.copy(_md1).multiplyScalar(r).distanceTo(camera.position) - q) / 0.16, 0.001, 1) * this.k;
    if (!pl) return this.lueurs(now, n, ici);
    const Y = this.N.map(o => this.hauteur(ici(o.x, o.z), f0) + o.y);
    for (const g of this.K) {
      const o = this.N[g.n],
        e = 1 + 1.5 * o.peur * o.peur,
        t = now * 0.5 + g.ph,
        saut = Math.max(0, Math.sin(now * 5 + g.ph)) ** 4;
      ici(o.x + g.x * e + 0.012 * Math.sin(t), o.z + g.z * e + 0.012 * Math.cos(t * 1.1));
      const r = Math.min(R - 0.045, Y[g.n] + g.y * e + 0.008 * Math.sin(t * 1.3) + 0.004 * saut);
      Dessin.repereEn(_md1, cap(now * 0.06 + (g.a % 0.9) + g.n * 2), r, 1.05 * pres(r, 0.1), -0.45 + 0.3 * saut);
      Dessin.ajouter(mdsK, _zM);
    }
    const al = 0.55 + 0.45 * n;
    for (const f of this.L) {
      ici(f.x, f.z);
      const r = Math.min(R - 0.05, this.hauteur(_md1, f0) + f.y),
        i = mdsL.count++;
      Dessin.repereEn(_md1, cap(f.a), r, pres(r, 0.12), 0, 0);
      mdsL.setMatrixAt(i, _zM);
      poserLeSquelette(mdsL, i, -f.w, 0.006 + f.sp * 0.06, 0, 0);
      /* leurs points de lumière battent doucement, chacun à son heure */
      Dessin.ajouter(mdsP, _zM, _mdK.set('#7fe9ff').multiplyScalar(al * (0.65 + 0.35 * Math.sin(now * 2.2 + f.ph))));
    }
    /* les salpes : une chaîne de tonnelets de verre qui pulse d'un bout à l'autre */
    {
      const a0 = now * 0.05,
        cx = 0.55 * Math.cos(a0),
        cz = 0.55 * Math.sin(a0);
      for (let i = 0; i < MDS.s; i++) {
        const b = a0 * 3 + i * 0.36,
          q = 0.1 + 0.011 * i;
        ici(cx + q * Math.cos(b), cz + q * Math.sin(b));
        if (i === MDS.s >> 1) (this.S = this.S || { p: new V3() }).p.copy(_md1);
        const r = Math.min(R - 0.06, this.hauteur(_md1, f0) + 0.05 + 0.008 * i + 0.01 * Math.sin(now * 0.7 + i * 0.5)),
          p = 1 + 0.12 * Math.sin(now * 3 - i * 0.7);
        Dessin.repereEn(_md1, cap(b + Math.PI / 2), r, 1.1 * pres(r, 0.12), 0, 0, 0, p);
        Dessin.ajouter(mdsS, _zM, _mdK.set('#e8f6ff').lerp(_mdC.set('#9ad8ff'), 0.5 + 0.5 * Math.sin(now * 3 - i * 0.7)));
        Dessin.ajouter(mdsN, _zM);
      }
    }
    if (this.F && this.F.u < 1)
      for (const c of this.C) {
        if (c.u <= 0 || c.u >= 1) continue;
        ici(c.x, c.z);
        const r = Math.min(R - 0.06, this.hauteur(_md1, f0) + c.y),
          i = mdsC.count;
        Dessin.repereEn(_md1, cap(c.a), r, pres(r, 0.18) * Math.min(1, c.u * 9, (1 - c.u) * 9), 0, 0, 0, 1 - 0.14 * c.j);
        Dessin.ajouter(mdsC, _zM, _mdK.set('#f2d6cc').lerp(_mdC.set('#c4483c'), 0.5 + 0.5 * Math.sin(now * 8 + i)));
      }
    for (const m of mdsTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  /* depuis la surface : de grandes taches pâles qui s'ouvrent et se referment sous l'eau noire */
  lueurs(now, n, ici) {
    if (n < 0.15 || distanceDeLaMer() > 16) return;
    mdsG.visible = true;
    mdsG.material.opacity = 0.5 * n * this.k * clamp(16 - distanceDeLaMer(), 0, 1);
    const a = mdsG.geometry.attributes.position;
    for (let i = 0; i < MDS.g; i++) {
      const o = this.N[i % 3],
        g = this.K[i % this.K.length],
        e = 1.6 + 1.6 * o.peur;
      ici(o.x + g.x * e + 0.03 * Math.sin(now * 0.4 + i), o.z + g.z * e + 0.03 * Math.cos(now * 0.35 + i * 1.3)).multiplyScalar(R + 0.02);
      a.setXYZ(i, _md1.x, _md1.y, _md1.z);
    }
    a.needsUpdate = true;
  }

  raconter(L) {
    if (!this.c || this.k < 0.6 || plongee.k < 0.5) return;
    const at = o =>
      new V3()
        .copy(this.c)
        .addScaledVector(this.u, o.x / R)
        .addScaledVector(this.v, o.z / R)
        .normalize();
    const haut = this.n > 0.5;
    L.push({
      k: 'lieu',
      p: at(this.N[0]),
      o: this.N[0],
      t: haut ? 'Un nuage de krill. Il a monté tout le soir pour manger ici' : 'Le krill attend la nuit, tout en bas'
    });
    L.push({
      k: 'lieu',
      p: at(this.L[0]),
      o: this.L[0],
      t: haut ? 'Un poisson-lanterne. Chacun allume ses points à sa façon' : 'Un poisson-lanterne se cache du jour'
    });
    if (this.S)
      L.push({
        k: 'lieu',
        p: this.S.p,
        o: this.S,
        t: haut
          ? 'Des salpes, montées pour la nuit. Elles se poussent en avalant l’eau'
          : 'Des salpes, transparentes comme l’eau. Elles voyagent en se tenant'
      });
  }
}
const monteeDuSoir = new MonteeDuSoir();
const _md1 = new V3(),
  _md2 = new V3(),
  _md3 = new V3(),
  _mdK = new THREE.Color(),
  _mdC = new THREE.Color();
const mdsK = Forme.enNombre(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0042 - 0.0006 * i, 6, 4),
        i ? '#ffb8a4' : '#ff9a88',
        Forme.place(0, -0.0007 * i * i, 0.007 - 0.0055 * i, 0.8, 0.9, 1.1)
      ]),
      Forme.branche(Forme.point(0, 0.001, 0.01), Forme.point(0, 0.004, 0.021), 0.0008, 0.0003, '#ffd8c8'),
      ...[1, -1].map(k => [Forme.sphere(0.0012, 5, 4), '#1c1824', Forme.place(k * 0.0028, 0.0015, 0.0095)]),
      [Forme.sphere(0.0034, 5, 3), '#ff8a78', Forme.place(0, -0.0035, 0.002, 0.5, 0.8, 1.6)]
    ]),
    MDS.k
  ),
  mdsL = recif.formeDePoisson(0.06, 0.019, 0.011, '#33435f', '#4b6284', [], 0.0018, MDS.l),
  mdsP = Forme.enNombre(
    Forme.assembler([
      ...[1, -1].flatMap(k =>
        [0, 1, 2, 3, 4].map(i => [
          Forme.sphere(0.0019, 5, 4),
          '#ffffff',
          Forme.place(k * 0.0052 * (1 - 0.1 * i), -0.0045 + 0.0004 * i, 0.016 - 0.008 * i)
        ])
      ),
      [Forme.sphere(0.0025, 5, 4), '#ffffff', Forme.place(0, 0.001, 0.0295)]
    ]),
    MDS.l,
    new THREE.MeshBasicMaterial({ vertexColors: true })
  ),
  mdsS = Forme.enNombre(
    Forme.assembler([
      /* un corps en fuseau, ouvert aux deux bouts : l'eau entre devant, ressort derrière */
      [
        new THREE.LatheGeometry(
          [
            [0.0046, -0.02],
            [0.0082, -0.0165],
            [0.0112, -0.009],
            [0.0121, 0],
            [0.0113, 0.0085],
            [0.0088, 0.0155],
            [0.006, 0.0185]
          ].map(([x, y]) => new THREE.Vector2(x, y)),
          14
        ),
        '#ffffff',
        Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2)
      ],
      /* ses muscles, en fines ceintures */
      ...[
        [0.0111, -0.01],
        [0.0121, -0.003],
        [0.012, 0.004],
        [0.0104, 0.0112]
      ].map(([q, z]) => [new THREE.TorusGeometry(q, 0.0005, 4, 14), '#ffffff', Forme.place(0, 0, z)]),
      /* la branchie, en écharpe d'un bout à l'autre */
      Forme.branche(Forme.point(0, 0.0075, 0.013), Forme.point(0, -0.0055, -0.011), 0.0009, 0.0006, '#ffffff')
    ]),
    MDS.s,
    Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
  ),
  mdsN = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0028, 8, 6), '#e8875a', Forme.place(0, -0.0058, -0.0125, 0.9, 0.85, 1.35, -0.35)],
      [Forme.sphere(0.0015, 6, 5), '#ffc08a', Forme.place(0, -0.0044, -0.0088, 1, 0.9, 1.3, -0.35)]
    ]),
    MDS.s
  ),
  mdsC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 11, 8), '#ffffff', Forme.place(0, 0, 0.012, 0.03, 0.03, 0.1)],
      [Forme.sphere(0.5, 6, 4), '#fff2ec', Forme.place(0, 0.002, 0.044, 0.075, 0.005, 0.034)],
      [Forme.sphere(0.5, 9, 6), '#ffffff', Forme.place(0, 0, -0.044, 0.027, 0.025, 0.03)],
      ...[0, 1, 2, 3, 4, 5].map(i => {
        const a = i * 1.047;
        return Forme.branche(
          Forme.point(0.007 * Math.cos(a), 0.006 * Math.sin(a), -0.054),
          Forme.point(0.009 * Math.cos(a), 0.007 * Math.sin(a), -0.1),
          0.0034,
          0.0008,
          '#ffe4da'
        );
      }),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0062, 8, 6), '#fff8e8', Forme.place(k * 0.0125, 0.001, -0.044, 0.55, 1, 1)],
        [Forme.sphere(0.0038, 7, 5), '#16141c', Forme.place(k * 0.0152, 0.001, -0.044, 0.4, 1, 1)]
      ])
    ]),
    MDS.c,
    0.0024
  );
Z2M.push(mdsK, mdsP, mdsS, mdsN);
const mdsG = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(MDS.g * 3), 3)),
  new THREE.PointsMaterial({
    size: 0.05,
    color: '#6fe6d8',
    transparent: true,
    depthWrite: false,
    opacity: 0,
    blending: THREE.AdditiveBlending
  })
);
mdsG.material.onBeforeCompile = coePl.material.onBeforeCompile;
mdsG.material.customProgramCacheKey = () => 'mdsG';
mdsG.frustumCulled = false;
mdsG.visible = false;
scene.add(mdsG);
const mdsTous = [mdsK, mdsL, mdsP, mdsS, mdsN, mdsC];
monteeDuSoir.brancher();
