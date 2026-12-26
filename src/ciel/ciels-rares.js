/* ================= v366 : les ciels rares =================
   L'arc-en-ciel a maintenant sa physique : un second arc plus pâle aux couleurs renversées, entre les deux une bande plus sombre, et sous le premier un ciel plus clair, avec parfois de fins liserés mauves et verts.
   La nuit, la pleine lune fait le sien, presque blanc. Au matin, le soleil bas dans la brume dessine un arc sans couleurs. Autour de la lune, un anneau quand l'air est plein de glace ; et l'hiver, près des pôles, des nuages de nacre. */
class CielsRares extends Systeme {
  st = { nacres: 0, anneaux: 0, blancs: 0 };
  arc = null;
  an = 0;
  na = 0;
  ct = 0;

  constructor() {
    super('CRA');
  }

  recommencer() {
    this.N = null;
    this.st = { nacres: 0, anneaux: 0, blancs: 0 };
    this.arc = null;
    this.an = this.na = this.ct = 0;
    czRain.userData.blanc = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    const vc = contemplation.vc;
    if (contemplation.rb && contemplation.rb.blanc && contemplation.rb.t > contemplation.rb.life - 1) this.arc = null;
    if ((this.ct -= dt) > 0) return;
    this.ct = 3;
    if (contemplation.rb || this.arc > heureDuMonde) return;
    const so = vc.dot(directionDuSoleil),
      v = cielDesClimats.on && so > 0.1 && so < 0.34 ? cielDesClimats.V.find(V => V.k > 0.3 && V.p.dot(vc) > 0.985) : null,
      a = !v && so < -0.25 && Horloge.lune() > 0.72 ? averses.find(s => s.raining && s.p.dot(vc) > Math.cos(0.4)) : null,
      o = v || a;
    if (!o || Math.random() > 0.25) return;
    this.arc = heureDuMonde + 160;
    this.st.blancs++;
    contemplation.rb = { p: Sphere.decaler(o.p, 0.1, rnd(0, TAU), new V3()), t: 0, life: 26, blanc: v ? 1 : 0.8 };
  }

  dessiner(rdt, now) {
    const rb = contemplation.rb;
    czRain.children.forEach((m, i) => (m.visible = !!rb && !!rb.blanc === (i === 1)));
    this.anneau(rdt);
    this.nacre(rdt, now);
  }

  /* l'anneau de la lune : l'air est froid et haut, les étoiles tiennent dedans */
  anneau(rdt) {
    const vc = contemplation.vc,
      j = Math.floor(heureDuMonde / 90),
      t =
        !relief.play &&
        lune.visible &&
        vieNocturne.k > 0.5 &&
        Horloge.lune() > 0.45 &&
        !Planete.pleut(vc) &&
        (ecosysteme.si > 1 || j % 3 === 0) &&
        (j * 7) % 5 < 3
          ? 1
          : 0;
    this.an += clamp(t - this.an, -rdt * 0.15, rdt * 0.08);
    craA.visible = this.an > 0.02;
    if (!craA.visible) return;
    if (this.an > 0.6 && this.aj !== j) {
      this.aj = j;
      this.st.anneaux++;
    }
    craA.position.copy(lune.position);
    craA.scale.setScalar(lune.position.distanceTo(camera.position) * 0.62);
    craA.material.opacity = 0.42 * this.an * (0.5 + 0.5 * Horloge.lune());
  }

  /* les nuages de nacre : quelques voiles très hauts, quand le soleil est juste passé sous l'horizon */
  nacre(rdt, now) {
    const vc = contemplation.vc,
      so = vc.dot(directionDuSoleil),
      t =
        !relief.play &&
        Math.abs(vc.y) > 0.62 &&
        (ecosysteme.si === 3 || ecosysteme.snow > 0.6 || Planete.estPolaire(vc)) &&
        positionDeVue.d > 11.5
          ? Sphere.adoucir(-0.3, -0.14, so) * Sphere.adoucir(0.12, 0, so) * (1 - 0.8 * Math.min(1, orages.s))
          : 0;
    this.na += (t - this.na) * Math.min(1, rdt * 0.35);
    craN.visible = this.na > 0.02;
    if (!craN.visible) {
      this.N = null;
      return;
    }
    if (this.na > 0.6 && !this.nv) {
      this.nv = 1;
      this.st.nacres++;
    } else if (this.na < 0.1) this.nv = 0;
    /* ils naissent là où l'on regarde, puis ne bougent plus : c'est nous qui tournons */
    if (!this.N) {
      camera.getWorldDirection(_cr1);
      _cr1.addScaledVector(vc, -_cr1.dot(vc)).normalize();
      this.N = { p: Sphere.decalerVers(vc, _cr1, 0.62), h: _cr1.clone() };
    }
    const o0 = this.N.p,
      ha = _cr1.copy(this.N.h).addScaledVector(o0, -this.N.h.dot(o0)).normalize(),
      co = _cr2.crossVectors(o0, ha).normalize();
    craN.material.opacity = 0.62 * this.na;
    const A = craP.array,
      K = craK.array,
      N = CRA.n,
      M = CRA.m;
    let o = 0;
    for (let v = 0; v < CRA.v; v++)
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= M; j++, o++) {
          const u = i / N,
            w = j / M,
            x = ((v % 2 ? 1 : -1) * 0.13 * v + (u - 0.5) * (0.95 + 0.15 * v)) * 0.95,
            y = -0.16 + 0.1 * v + 0.15 * (w - 0.5) * Math.sin(Math.PI * u) + 0.035 * Math.sin(u * 9 + v * 2 + now * 0.06),
            h = R * (1.2 + 0.035 * v + 0.15 * w + 0.008 * Math.sin(u * 14 + w * 5 + now * 0.1)),
            /* l'irisation : la couleur suit l'épaisseur du voile, comme une bulle */
            f = 2.6 * w + 1.3 * Math.sin(u * 5 + v) + 0.7 * Math.sin(u * 13 + w * 4) + now * 0.05;
          _cr3.copy(o0).addScaledVector(co, x).addScaledVector(ha, y).normalize().multiplyScalar(h);
          A[o * 3] = _cr3.x;
          A[o * 3 + 1] = _cr3.y;
          A[o * 3 + 2] = _cr3.z;
          K[o * 4] = 0.68 + 0.32 * Math.cos(f);
          K[o * 4 + 1] = 0.68 + 0.32 * Math.cos(f + 2.1);
          K[o * 4 + 2] = 0.74 + 0.26 * Math.cos(f + 4.2);
          K[o * 4 + 3] = Math.sin(Math.PI * u) * Math.sin(Math.PI * w) * (0.55 + 0.45 * Math.sin(u * 31 + w * 9 + v));
        }
    craP.needsUpdate = craK.needsUpdate = true;
  }
}
const cielsRares = new CielsRares();
const _cr1 = new V3(),
  _cr2 = new V3(),
  _cr3 = new V3();
const CRA = { v: SUR_TELEPHONE ? 3 : 5, n: 26, m: 6 };
/* l'arc : un seul ruban, peint selon le rayon. Angles vrais : 42° pour le premier, 51° pour le second */
{
  const N = 72,
    P = [],
    K = [],
    B = [],
    I = [],
    S = 64,
    r0 = 1.75,
    r1 = 3.32,
    pic = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI;
    for (let j = 0; j <= S; j++) {
      const r = r0 + (r1 - r0) * (j / S),
        /* 0 = violet, 1 = rouge */
        p = (r - 2.24) / 0.36,
        q = 1 - (r - 2.92) / 0.34,
        arc = x => (x < -0.12 || x > 1.12 ? 0 : Sphere.adoucir(-0.12, 0.12, x) * Sphere.adoucir(1.12, 0.9, x)),
        sur = r < 2.24 ? 0.5 * Math.max(0, Math.sin((2.24 - r) * 46)) * Sphere.adoucir(1.98, 2.2, r) : 0,
        e = x => [
          pic(x, 1, 0.34) + 0.45 * pic(x, 0, 0.16) + 0.5 * pic(x, 0.7, 0.16),
          pic(x, 0.52, 0.24) + 0.22 * pic(x, 0.8, 0.12),
          pic(x, 0.16, 0.26) + 0.25 * pic(x, 0, 0.2)
        ],
        k1 = arc(p) * 0.92,
        k2 = arc(q) * 0.42,
        dans = r < 2.3 ? 0.13 * Sphere.adoucir(r0, 2.2, r) : 0,
        sombre = 0.16 * Sphere.adoucir(2.58, 2.66, r) * Sphere.adoucir(2.96, 2.86, r),
        c = k1 > k2 ? e(p) : e(q),
        T = k1 + k2 + dans + sombre + sur * 0.3 + 1e-6,
        m = [0, 1, 2].map(
          z =>
            (c[z] * (k1 + k2) +
              dans +
              sur * 0.3 * [0.95, z === 1 && Math.sin(r * 23) > 0 ? 1 : 0.55, 0.9][z] +
              sombre * [0.24, 0.3, 0.42][z]) /
            T
        );
      P.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      const pied = Sphere.adoucir(0, 0.12, Math.sin(a));
      K.push(Math.min(1, m[0]), Math.min(1, m[1]), Math.min(1, m[2]), Math.min(1, T) * pied);
      B.push(1, 1, 1, pic(r, 2.42, 0.13) * 0.75 * pied);
      if (i < N && j < S) {
        const o = i * (S + 1) + j;
        I.push(o, o + 1, o + S + 1, o + 1, o + S + 2, o + S + 1);
      }
    }
  }
  czRain.clear();
  for (const C of [K, B]) {
    const g = new THREE.BufferGeometry();
    g.setIndex(I);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
    czRain.add(
      new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
      )
    );
  }
}
const craA = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d'),
        g = x.createRadialGradient(128, 128, 90, 128, 128, 126);
      g.addColorStop(0, 'rgba(210,225,255,0)');
      g.addColorStop(0.28, 'rgba(255,226,205,.75)');
      g.addColorStop(0.45, 'rgba(235,240,255,.7)');
      g.addColorStop(1, 'rgba(170,200,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    })(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
    ...LUEUR
  })
);
craA.visible = false;
scene.add(craA);
const craP = new THREE.BufferAttribute(new Float32Array(CRA.v * (CRA.n + 1) * (CRA.m + 1) * 3), 3),
  craK = new THREE.BufferAttribute(new Float32Array(CRA.v * (CRA.n + 1) * (CRA.m + 1) * 4), 4),
  craN = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...LUEUR })
  );
{
  const I = [];
  for (let v = 0; v < CRA.v; v++)
    for (let i = 0; i < CRA.n; i++)
      for (let j = 0; j < CRA.m; j++) {
        const o = (v * (CRA.n + 1) + i) * (CRA.m + 1) + j;
        I.push(o, o + 1, o + CRA.m + 1, o + 1, o + CRA.m + 2, o + CRA.m + 1);
      }
  craN.geometry.setIndex(I);
  craN.geometry.setAttribute('position', craP).setAttribute('color', craK);
}
craN.frustumCulled = false;
craN.visible = false;
scene.add(craN);
cielsRares.brancher();
