/* ================= v407 : la vie d'une flaque =================
   Il pleut, et un creux du chemin devient un monde. Des araignées d'eau arrivent les premières, puis les larves de moustiques se pendent sous la surface, et des puces d'eau font un nuage rose.
   Une bergeronnette vient s'y laver. Puis le soleil boit tout : la boue se fend en écailles, et le creux attend. L'hiver, une vitre se pose dessus, et la bergeronnette glisse. */
class Flaque extends Systeme {
  on = 1;
  essai = 9;
  c = null;
  st = { pleine: 0, seche: 0, bains: 0, glissades: 0, envols: 0 };

  constructor() {
    super('FLQ');
  }

  recommencer() {
    this.c = null;
    this.essai = 9;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const H = roncesEtHaies.L;
    if (!H || !H.length) return;
    const g = hasardSeme(Math.abs(Math.floor(H[0].p.y * 99991)) + 407),
      ok = q =>
        Planete.convientAuxCerfs(q) && !Planete.estMouille(q, 0.004) && !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.03);
    this.c = NappeDeSaison.creux(H[H.length - 1].p, 0.5, 0.024, ok, g, 320);
    if (!this.c) return;
    this.h = Sphere.capTire(this.c, g);
    this.y = Planete.rayonDuSol(this.c);
    for (let j = 0; j < 8; j++) this.y = Math.max(this.y, Planete.rayonDuSol(Sphere.decaler(this.c, 0.014, j * 0.785, _flA)) - 0.001);
    this.e = 0.7;
    this.age = 30;
    this.gel = 0;
    const un = i => ({ i, a: i * 2.4, r: 0.2 + 0.75 * g(), ph: 9 * g(), v: 0.6 + 0.8 * g() });
    this.D = Array.from({ length: FLN2.puces }, (_, i) => un(i));
    this.M = Array.from({ length: FLN2.larves }, (_, i) => un(i));
    this.G = [0, 1, 2].map(i => Object.assign(un(i), { x: 0, z: 0, tx: 0, tz: 0, t: g() * 2, h: 0 }));
    this.O = Array.from({ length: 6 }, () => ({ t: -9 * g(), x: 0, z: 0 }));
    this.B = Object.assign(PetitesAiles.naitre(this.c, 1, g), { st: 'loin', t: 6, b: 0, g: 0, k: 0 });
    this.oi = 0;
    reveries.fl = reveries.fl.filter(f => Sphere.distance(f.p, this.c) > 0.02);
  }

  /* un point de la flaque (en rayons de flaque) */
  sur(x, z, out) {
    return out
      .copy(this.c)
      .addScaledVector(this.h, (z * FLR) / R)
      .addScaledVector(_flH.crossVectors(this.c, this.h), (-x * FLR) / R)
      .normalize();
  }

  bord() {
    return Math.sqrt(this.e) * 0.93;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.c) {
      if (!this.monTour(dt)) return;
      this.essai = 11;
      return this.peupler();
    }
    const el = Horloge.soleil(this.c),
      pl = Planete.pleut(this.c),
      s = ArbreParArbre.saison(),
      froid = s > 2.9 || Planete.estEnneige(this.c),
      e0 = this.e;
    this.pl = pl && !froid;
    this.gel = clamp(this.gel + (froid ? dt * 0.08 : -dt * 0.06), 0, 1);
    this.e = clamp(
      this.e + (pl ? dt * 0.05 : froid ? (this.e < 0.6 ? dt * 0.01 : 0) : -dt * 0.0075 * Math.max(0.1, el) * (s > 0.9 && s < 2 ? 1.5 : 1)),
      0,
      1
    );
    if (e0 < 0.5 && this.e >= 0.5) this.st.pleine++;
    if (e0 > 0.05 && this.e <= 0.05) this.st.seche++;
    this.age = this.e < 0.06 || this.gel > 0.5 ? 0 : this.age + dt;
    if (!Regard.estAutour(this.c, 0.45)) return;
    /* après deux ou trois jours, les larves sont des moustiques */
    this.oi = Math.max(0, this.oi - dt / 9);
    if (this.age > 150) {
      this.age = 40;
      this.oi = 1;
      this.st.envols++;
    }
    const r = this.bord();
    for (const o of this.G) {
      if ((o.t -= dt) <= 0) {
        o.t = rnd(0.7, 2.6);
        const a = rnd(0, TAU),
          q = r * 0.85 * Math.sqrt(Math.random());
        o.tx = Math.sin(a) * q;
        o.tz = Math.cos(a) * q;
        this.rond(o.x, o.z, 0.5);
      }
      const dx = o.tx - o.x,
        dz = o.tz - o.z;
      if (dx * dx + dz * dz > 1e-3) o.h = Math.atan2(dx, dz);
      const k = Math.min(1, dt * 7);
      o.x += dx * k;
      o.z += dz * k;
    }
    for (const x of this.O) x.t += dt;
    if (this.pl && Math.random() < dt * 5) {
      const a = rnd(0, TAU),
        q = r * Math.sqrt(Math.random());
      this.rond(Math.sin(a) * q, Math.cos(a) * q, 1);
    }
    this.oiseau(this.B, dt, el, pl);
  }

  rond(x, z, f) {
    const o = this.O.reduce((a, b) => (b.t > a.t ? b : a));
    if (o.t < 1.3) return;
    Object.assign(o, { x, z, f, t: 0 });
  }

  oiseau(b, dt, el, pl) {
    const now = (this.n = (this.n || 0) + dt);
    b.t -= dt;
    b.v = 0;
    if (b.st === 'loin') {
      b.k = 0;
      if (b.t > 0 || el < 0.12 || pl || this.e < 0.35) return;
      this.sur(1.35, 0.4, b.q);
      Sphere.decaler(b.q, 0.12, rnd(0, TAU), b.p);
      b.y = Planete.rayonDuSol(b.p) + 0.5;
      b.yq = Planete.rayonDuSol(b.q);
      b.st = 'vole';
      b.puis = 'marche';
      b.k = 0.01;
    } else if (b.st === 'vole') {
      b.k = Math.min(1, b.k + dt * 2);
      if (PetitesAiles.voler(b, dt, now, 0.09, 0.2, 0.12)) {
        b.st = b.puis;
        b.t = rnd(3, 5);
        b.n = 0;
        b.d = null;
      }
    } else if (b.st === 'marche') {
      /* quelques pas pressés autour de l'eau, la queue qui bat la mesure */
      if (b.t <= 0) {
        b.t = rnd(1.2, 2.6);
        if (++b.n > 4) {
          b.st = this.gel > 0.7 ? 'glisse' : 'bain';
          b.t = 7;
          b.d = null;
          return;
        }
        b.a = (b.a ?? 1) + rnd(0.4, 1);
        b.d = this.sur(1.3 * Math.sin(b.a), 1.3 * Math.cos(b.a), new V3());
      }
      if (b.d) this.pas(b, b.d, dt, 0.011);
      b.y = Planete.rayonDuSol(b.p);
    } else if (b.st === 'bain') {
      if (!b.d) b.d = this.sur(0.25, 0.1, new V3());
      const la = this.pas(b, b.d, dt, 0.008);
      b.y = this.y + 0.002;
      if (!la) b.t = 7;
      else {
        if (!b.eau) {
          b.eau = 1;
          this.st.bains++;
        }
        if (Math.random() < dt * 9 && Math.sin(now * 2.1) > -0.2) {
          lancerParticule(1, _flA.copy(b.p).multiplyScalar(b.y + 0.03), b.p, 0.12, 0.35, 0.5, 0.05, '#e8f8ff');
          this.rond(0.25 + rnd(-0.1, 0.1), 0.1, 1.4);
        }
      }
      if (b.t <= 0) this.partir(b);
    } else if (b.st === 'glisse') {
      /* elle court, elle pose le pied sur la vitre… */
      if (!b.d) {
        b.d = this.sur(-1.3 * Math.sin(b.a || 0), -1.3 * Math.cos(b.a || 0), new V3());
        this.st.glissades++;
      }
      b.y = Math.max(Planete.rayonDuSol(b.p), Sphere.distance(b.p, this.c) * R < FLR ? this.y + 0.007 : 0);
      b.gl = Sphere.distance(b.p, this.c) * R < FLR * 0.85 ? 1 : 0;
      if (this.pas(b, b.d, dt, 0.014)) this.partir(b);
    }
  }

  partir(b) {
    b.eau = b.gl = 0;
    b.d = null;
    if (Math.random() < 0.5) {
      b.st = 'marche';
      b.n = 1;
      b.t = 2;
      return;
    }
    Sphere.decaler(this.c, 0.2, rnd(0, TAU), b.q);
    b.yq = Planete.rayonDuSol(b.q) + 0.6;
    b.st = 'vole';
    b.puis = 'loin';
  }

  pas(b, q, dt, v) {
    const d = Sphere.distance(b.p, q);
    if (d < 0.0012) return true;
    _flA.copy(q).addScaledVector(b.p, -b.p.dot(q)).normalize();
    b.h
      .lerp(_flA, Math.min(1, dt * 8))
      .addScaledVector(b.p, -b.h.dot(b.p))
      .normalize();
    b.p.addScaledVector(_flA, Math.min(d, v * dt)).normalize();
    b.v = 1;
    return false;
  }

  dessiner(rdt, now) {
    for (const m of flqTous) m.count = 0;
    if (!this.c || relief.play || positionDeVue.d > 18 || !Regard.estAutour(this.c, 0.5)) return;
    const y = this.y,
      r = this.bord(),
      nei = Planete.estEnneige(this.c),
      sec = adoucirEntre(0.3, 0.04, this.e) * (1 - this.gel);
    Dessin.repereEn(this.c, this.h, y, 1);
    _flM.copy(_zM);
    Dessin.ajouter(
      flqBoue,
      _flM,
      _flK
        .set('#ffffff')
        .lerp(_flS, sec * 0.8)
        .lerp(_flB, nei ? 0.9 : 0)
    );
    if (sec > 0.05) {
      _flN.copy(_flM).scale(_flA.set(1, sec, 1));
      Dessin.ajouter(flqEcailles, _flN);
    }
    if (this.e > 0.03) {
      /* l'eau prend la couleur du ciel qu'elle a au-dessus d'elle */
      const j = adoucirEntre(-0.15, 0.3, Horloge.soleil(this.c));
      _flN.copy(_flM).scale(_flA.set(r, 1, r));
      Dessin.ajouter(
        flqEau,
        _flN,
        _flK
          .set('#31466e')
          .lerp(_flC, j)
          .lerp(_flG, this.gel * 0.8)
      );
      if (this.gel < 0.4) {
        /* un nuage traverse la flaque */
        const u = ((now * 0.03) % 1.8) - 0.9;
        this.pose(u * r, 0.3 * r * Math.sin(now * 0.05), 0.0078, _flN);
        _flN.scale(_flA.setScalar(r * (1 - Math.abs(u)) * 0.9));
        Dessin.ajouter(flqNuage, _flN);
      } else {
        _flN.copy(_flM).scale(_flA.set(r, this.gel, r));
        Dessin.ajouter(flqGlace, _flN);
      }
    }
    if (positionDeVue.d < 15.5 && this.e > 0.06 && this.gel < 0.4) this.habitants(now, r);
    if (this.oi > 0)
      for (const o of this.M) {
        const u = 1 - this.oi;
        this.pose(
          o.r * Math.sin(o.a) + 0.5 * Math.sin(now * 3 + o.ph) * u,
          o.r * Math.cos(o.a) + 0.5 * Math.cos(now * 2.3 + o.ph) * u,
          0.01 + 0.5 * u * (0.6 + 0.4 * o.r),
          _flN,
          now * 2 + o.ph
        );
        _flN.scale(_flA.setScalar(1 - u * u));
        Dessin.ajouter(flqMoustique, _flN);
      }
    this.dessinerOiseau(this.B, now);
  }

  pose(x, z, y, out, a = 0) {
    return Dessin.attacher(out, _flM, x * FLR, y, z * FLR, 0, a, 0);
  }

  habitants(now, r) {
    const pl = adoucirEntre(15, 40, this.age);
    for (const o of this.O) {
      if (o.t > 1.2 || o.t < 0 || Math.hypot(o.x, o.z) > r) continue;
      this.pose(o.x, o.z, 0.0082, _flN);
      const k = (0.012 + 0.05 * o.t * (o.f || 1)) * (1 - o.t / 1.25 + 0.25);
      _flN.scale(_flA.set(k, 1, k));
      Dessin.ajouter(flqRond, _flN);
    }
    for (const o of this.G) {
      this.pose(o.x, o.z, 0.0085, _flN, o.h);
      Dessin.ajouter(flqGerris, _flN);
    }
    if (pl > 0.03)
      for (const o of this.M) {
        /* pendue la tête en bas ; de temps en temps elle descend en se tortillant */
        const q = o.r * r * 0.9,
          f = adoucirEntre(0.55, 0.9, Math.sin(now * 0.4 * o.v + o.ph));
        this.pose(q * Math.sin(o.a) + 0.02 * f * Math.sin(now * 11), q * Math.cos(o.a), 0.0078, _flN, o.ph + f * Math.sin(now * 9));
        _flN.scale(_flA.setScalar(pl * (1 - 0.6 * f)));
        Dessin.ajouter(flqLarve, _flN);
      }
    const pu = adoucirEntre(35, 70, this.age);
    if (pu > 0.03)
      for (const o of this.D) {
        const q = 0.28 * r,
          sa = Math.abs(Math.sin(now * 3.2 * o.v + o.ph)),
          a = o.a + now * 0.25 * o.v;
        this.pose(
          0.3 * r * Math.sin(now * 0.11) + q * o.r * Math.sin(a),
          0.3 * r * Math.cos(now * 0.13) + q * o.r * Math.cos(a) + 0.03 * sa,
          0.0078,
          _flN
        );
        _flN.scale(_flA.setScalar(pu * (0.7 + 0.4 * sa)));
        Dessin.ajouter(flqPuce, _flN);
      }
  }

  dessinerOiseau(b, now) {
    if (!(b.k > 0.02)) return;
    const vol = b.st === 'vole',
      bain = b.st === 'bain' && b.eau,
      sc = 1.25 * b.k,
      sec = bain ? Math.max(0, Math.sin(now * 2.1)) : 0,
      hoche = !vol && !bain && Math.sin(now * 0.9 + 2) > 0.1 ? 0.35 * Math.sin(now * 13) : 0;
    Dessin.repereEn(
      b.p,
      b.h,
      b.y + (vol ? 0.02 : b.v && !b.gl ? 0.0025 * Math.abs(Math.sin(now * 17)) : 0) - (bain ? 0.012 : 0),
      sc,
      vol ? -0.1 : bain ? 0.25 * Math.sin(now * 5) : b.gl ? -0.3 : 0,
      bain ? 0.16 * Math.sin(now * 21) * sec : 0,
      b.gl ? Math.sin(now * 7) * 0.7 : 0
    );
    _flO.copy(_zM);
    Dessin.ajouter(flqOiseau, _flO);
    Dessin.ajouter(flqQueue, Dessin.attacher(_flN, _flO, 0, 0.028, -0.017, hoche, 0, 0));
    if (!vol)
      for (const k of [1, -1])
        Dessin.ajouter(
          flqPatte,
          Dessin.attacher(_flN, _flO, k * 0.006, 0.018, 0.001, b.v && !b.gl ? k * 0.7 * Math.sin(now * 17) : 0, 0, 0)
        );
    const a = vol
      ? 0.2 + 0.9 * Math.sin(now * 24)
      : bain
        ? 0.2 + 0.5 * sec * Math.abs(Math.sin(now * 25))
        : b.gl
          ? 0.7 + 0.4 * Math.sin(now * 20)
          : -1.25;
    for (const k of [1, -1]) Dessin.ajouter(k > 0 ? flqAileD : flqAileG, Dessin.attacher(_flN, _flO, k * 0.0095, 0.03, 0.004, 0, 0, k * a));
  }

  raconter(L) {
    if (!this.c || positionDeVue.d > 17 || !Regard.estAutour(this.c, 0.15)) return;
    const b = this.B;
    L.push({
      k: 'lieu',
      p: this.c,
      o: this,
      t:
        this.gel > 0.6
          ? 'Une vitre sur la flaque. On voit encore les feuilles dessous'
          : this.e < 0.05
            ? 'Une flaque était là. Elle reviendra'
            : this.age > 60
              ? 'Trois jours de pluie dans un creux, et déjà tout un monde'
              : 'Une flaque. Un nuage la traverse'
    });
    if (b.k > 0.5 && b.st !== 'vole')
      L.push({
        k: 'lieu',
        p: b.p,
        o: b,
        t:
          b.st === 'bain'
            ? 'La bergeronnette prend son bain, et en met partout'
            : b.gl
              ? 'Elle glisse. Personne n’a rien vu'
              : 'Une bergeronnette. Sa queue bat la mesure'
      });
  }
}
const flaque = new Flaque();
const FLR = 0.17;
const FLN2 = SUR_TELEPHONE ? { puces: 14, larves: 7 } : { puces: 26, larves: 11 };
const _flA = new V3(),
  _flH = new V3(),
  _flM = new THREE.Matrix4(),
  _flN = new THREE.Matrix4(),
  _flO = new THREE.Matrix4(),
  _flK = new THREE.Color(),
  _flS = new THREE.Color('#ffe2b4'),
  _flC = new THREE.Color('#8fcdee'),
  _flB = new THREE.Color(2.1, 2.6, 3.8),
  _flG = new THREE.Color('#eef8fc');
/* un rond un peu de travers, bombé ou non */
const flqDisque = (r, y, c, tr = 1, ep = 0) => {
  const G = new THREE.BufferGeometry(),
    P = [0, y, 0],
    I = [],
    n = 36;
  for (const f of [0.75, 1])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        q = r * f * (0.9 + tr * (0.07 * Math.sin(a * 2 + 1) + 0.04 * Math.sin(a * 5 + 2)));
      P.push(q * Math.sin(a), y - (f === 1 ? ep : 0), q * Math.cos(a));
    }
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    I.push(0, 1 + i, 1 + k, 1 + i, 1 + n + i, 1 + n + k, 1 + i, 1 + n + k, 1 + k);
  }
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  G.setIndex(I);
  G.computeVertexNormals();
  return [G, c, Forme.place(0, 0, 0)];
};
const flqBoue = Forme.enNombre(
    Forme.assembler([flqDisque(FLR * 1.18, 0.0035, '#a08458', 1, 0.035), flqDisque(FLR * 1.06, 0.0045, '#7d6242')]),
    1
  ),
  /* la boue sèche : des écailles aux bords relevés */
  flqEcailles = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 34 }, (_, i) => {
        const a = i * 2.4,
          q = FLR * 0.93 * Math.sqrt((i + 0.4) / 34);
        return [
          Forme.cylindre(0.0165, 0.0125, 0.004, 6),
          i % 3 ? '#c9a878' : '#b8956a',
          Forme.place(q * Math.sin(a), 0.0075, q * Math.cos(a), 1, 1, 0.86, 0.12 * Math.sin(i * 3), i, 0.12 * Math.cos(i * 5))
        ];
      })
    ),
    1
  ),
  flqEau = Forme.enNombre(Forme.assembler([flqDisque(FLR * 1.02, 0.0062, '#ffffff'), flqDisque(FLR * 0.95, 0.0069, '#b9cdd6')]), 1),
  flqNuage = Forme.enNombre(
    Forme.assembler(
      [
        [0, 0, 0.05],
        [0.045, 0.012, 0.036],
        [-0.042, 0.004, 0.032]
      ].map(([x, z, r]) => [Forme.sphere(r, 12, 4), '#ffffff', Forme.place(x, 0, z, 1, 0.004, 0.62)])
    ),
    1,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false })
  ),
  flqGlace = Forme.enNombre(
    Forme.assembler([
      ...[0.4, 1.5, 2.5, 3.7, 4.6, 5.6].flatMap(a => {
        const p = q => Forme.point(q * FLR * Math.sin(a + q * 0.5), 0.0085, q * FLR * Math.cos(a + q * 0.5));
        return [Forme.branche(p(0.06), p(0.5), 0.0011, 0.0009, '#ffffff'), Forme.branche(p(0.5), p(0.93), 0.0009, 0.0004, '#ffffff')];
      }),
      ...Array.from({ length: 12 }, (_, i) => [
        Forme.sphere(0.003 + 0.002 * (i % 3), 7, 4),
        '#ffffff',
        Forme.place(
          0.7 * FLR * Math.sqrt((i + 1) / 12) * Math.sin(i * 2.4 + 1),
          0.0078,
          0.7 * FLR * Math.sqrt((i + 1) / 12) * Math.cos(i * 2.4 + 1),
          1,
          0.2,
          1
        )
      ])
    ]),
    1
  ),
  flqRond = Forme.enNombre(
    new THREE.RingGeometry(0.86, 1, 22).rotateX(-Math.PI / 2),
    6,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
  ),
  flqGerris = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0012, 7, 5), '#3a3028', Forme.place(0, 0.003, 0, 1, 0.8, 4)],
      ...[1, -1].flatMap(k =>
        [
          [0.004, 0.011, 0.009],
          [0, 0.0135, -0.006],
          [-0.002, 0.011, -0.012]
        ].flatMap(([z, x, z2]) => [
          Forme.branche(Forme.point(0, 0.003, z), Forme.point(k * x * 0.55, 0.0055, (z + z2) / 2), 0.0004, 0.0003, '#4a3e34'),
          Forme.branche(Forme.point(k * x * 0.55, 0.0055, (z + z2) / 2), Forme.point(k * x, 0, z2), 0.0003, 0.0002, '#4a3e34'),
          [Forme.sphere(0.0019, 7, 3), '#ffffff', Forme.place(k * x, 0, z2, 1, 0.08, 1)]
        ])
      )
    ]),
    3
  ),
  flqLarve = Forme.enNombre(
    Forme.assembler([
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.0011, 6, 4),
        i % 2 ? '#6a5238' : '#8a6e4c',
        Forme.place(0.0012 * Math.sin(i * 0.9), 0, 0.0016 * i, 1, 0.4, 1)
      ]),
      [Forme.sphere(0.0019, 7, 4), '#54402c', Forme.place(0, 0, 0.0108, 1, 0.4, 1)]
    ]),
    FLN2.larves
  ),
  flqPuce = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0017, 6, 4), '#e8705a', Forme.place(0, 0, 0, 0.8, 0.4, 1.1)]]), FLN2.puces),
  flqMoustique = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0009, 6, 4), '#5a4a3e', Forme.place(0, 0, -0.001, 1, 1, 2.6)],
      ...[1, -1].map(k => [Forme.sphere(0.001, 6, 3), '#e6eaea', Forme.place(k * 0.0028, 0.001, 0, 2.8, 0.1, 0.9)]),
      ...[1, -1].map(k => Forme.branche(Forme.point(0, 0, 0), Forme.point(k * 0.002, -0.005, -0.004), 0.0002, 0.0001, '#5a4a3e'))
    ]),
    FLN2.larves
  ),
  flqOiseau = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0125, 10, 8), '#8f9aa2', Forme.place(0, 0.03, 0, 0.92, 0.9, 1.5)],
      [Forme.sphere(0.0112, 10, 7), '#f7e25a', Forme.place(0, 0.0275, 0.0025, 0.92, 0.9, 1.35)],
      [Forme.sphere(0.0088, 9, 7), '#76828c', Forme.place(0, 0.042, 0.0155)],
      [Forme.sphere(0.0062, 8, 6), '#2a2624', Forme.place(0, 0.0372, 0.0195, 1, 0.8, 0.9)],
      ...[1, -1].map(k => [Forme.sphere(0.003, 6, 4), '#ffffff', Forme.place(k * 0.0066, 0.0455, 0.0175, 0.5, 0.45, 1.7)]),
      [Forme.cone(0.0017, 0.0095, 5), '#2a2624', Forme.place(0, 0.0412, 0.027, 1, 1, 1, Math.PI / 2, 0, 0)],
      ...Forme.yeux(0.0072, 0.043, 0.0195, 0.0015)
    ]),
    1,
    0.0013
  ),
  flqQueue = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.0055, 0.0014, 0.034), '#33302e', Forme.place(0, 0, -0.016)],
      ...[1, -1].map(k => [Forme.boite(0.0016, 0.0013, 0.032), '#ffffff', Forme.place(k * 0.0033, 0, -0.015)])
    ]),
    1,
    0.001
  ),
  flqPatte = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, -0.0175, 0), 0.0009, 0.0007, '#5a4a40'),
      Forme.branche(Forme.point(0, -0.0172, -0.003), Forme.point(0, -0.0174, 0.005), 0.0007, 0.0005, '#5a4a40')
    ]),
    2
  ),
  flqLAile = k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.01, 8, 5), '#76828c', Forme.place(k * 0.009, 0, -0.002, 1, 0.12, 0.85)],
        [Forme.sphere(0.01, 8, 5), '#3a3836', Forme.place(k * 0.017, -0.0004, -0.006, 0.95, 0.1, 0.75, 0, k * 0.4)],
        [Forme.boite(0.013, 0.0012, 0.0017), '#ffffff', Forme.place(k * 0.012, 0.0009, -0.004, 1, 1, 1, 0, k * 0.3)]
      ]),
      1
    ),
  flqAileD = flqLAile(1),
  flqAileG = flqLAile(-1);
const flqTous = [
  flqBoue,
  flqEcailles,
  flqEau,
  flqNuage,
  flqGlace,
  flqRond,
  flqGerris,
  flqLarve,
  flqPuce,
  flqMoustique,
  flqOiseau,
  flqQueue,
  flqPatte,
  flqAileD,
  flqAileG
];
Z2M.push(
  flqBoue,
  flqEcailles,
  flqEau,
  flqNuage,
  flqGlace,
  flqRond,
  flqGerris,
  flqLarve,
  flqPuce,
  flqMoustique,
  flqPatte,
  flqAileD,
  flqAileG
);
flaque.brancher();
