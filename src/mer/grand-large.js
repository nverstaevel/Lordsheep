/* ================= v179 : le grand large =================
   La mer a ses routes. Deux grands courants tournent sans se presser ; ils portent des radeaux d'algues, et tout un petit monde dessous.
   Au printemps, quand le soleil revient sur l'eau froide, le plancton fleurit : une prairie verte en pleine mer. Le poisson arrive, puis les oiseaux, puis les baleines. */
class OiseauDuLarge extends Animal {}
class GrandLarge extends Systeme {
  on = 1;
  G = [];
  F = null;
  A = [];
  B = [];
  st = {};
  u = 0;
  gt = 0;

  constructor() {
    super('LRG');
  }

  recommencer() {
    this.pose = 0;
    this.G = [];
    this.A = [];
    this.B = [];
    this.F = null;
    this.an = -1;
    this.st = {};
  }

  vivre(dt) {
    if (!this.on || !enContemplation()) return;
    if (!this.pose) this.poser();
    if (!this.G.length) return;
    for (const a of this.A) {
      this.vitesse(a.p, lrA);
      lrB
        .copy(a.p)
        .addScaledVector(lrA, dt * 0.0042)
        .normalize();
      if (lrMer(lrB, 0.012)) a.p.copy(lrB);
      else a.p.addScaledVector(lrB.copy(a.g.c).sub(a.p), dt * 0.004).normalize();
      a.h
        .addScaledVector(a.p, -a.h.dot(a.p))
        .normalize()
        .applyAxisAngle(a.p, dt * 0.02 * a.g.s);
    }
    let F = this.F;
    const y = clY();
    if (!F) {
      if (y > 0.1 && y < 0.3 && this.an !== ecosysteme.year) {
        this.an = ecosysteme.year;
        const g = this.G[ecosysteme.year % this.G.length],
          q = Sphere.autourDe(g.c, g.r * 0.45, q => lrMer(q), 30) || g.c.clone();
        F = this.F = { p: q.clone(), h: Sphere.capAuHasard(q), k: 0, t: 0, g, r: 0 };
      } else return;
    }
    F.t += dt;
    const fin = y > 0.46 || y < 0.06;
    F.k = clamp(F.k + (fin ? -dt / 40 : dt / 55), 0, 1);
    this.vitesse(F.p, lrA);
    lrB
      .copy(F.p)
      .addScaledVector(lrA, dt * 0.0022)
      .normalize();
    if (lrMer(lrB)) F.p.copy(lrB);
    if (fin && F.k <= 0) {
      this.F = null;
      this.B = [];
      return;
    }
    if (F.k > 0.5 && !F.v1) {
      F.v1 = 1;
      this.noterVu('lrfleur', F.p);
    }
    if (F.k > 0.7) {
      if (!this.B.length)
        for (let i = 0; i < 16; i++)
          this.B.push(
            new OiseauDuLarge({
              a: rnd(0, TAU),
              r: rnd(0.05, 0.17),
              y: rnd(1.1, 2.3),
              v: rnd(0.12, 0.22),
              st: 'plane',
              t: rnd(2, 20),
              k: 0,
              y0: 0,
              b: rnd(0, 9),
              p: F.p.clone(),
              h: Sphere.capAuHasard(F.p)
            })
          );
      if (this.B.length && !F.v2 && F.t > 60) {
        F.v2 = 1;
        this.noterVu('lrfete', F.p);
      }
    }
    if ((this.gt -= dt) <= 0 && F.k > 0.6) {
      this.gt = rnd(0.8, 3);
      if (contemplation.fish.length < 9) {
        const q = Sphere.autourDe(F.p, 0.17, q => lrMer(q, 0.03), 8);
        if (q)
          contemplation.fish.push({
            p: q,
            h: Sphere.capAuHasard(q),
            t: 0,
            dur: rnd(0.8, 1.1),
            hi: rnd(0.25, 0.5),
            c: pick(['#c9d6e3', '#9fc4d8'])
          });
      }
    }
    for (const w of contemplation.whales) {
      if (F.k < 0.4 || w.mere || w.fi || !w.h) continue;
      const d = Sphere.distance(w.p, F.p);
      if (d < 1.1 && d > 0.13) {
        lrA.copy(F.p).addScaledVector(w.p, -F.p.dot(w.p)).normalize();
        w.h
          .lerp(lrA, Math.min(1, dt * 0.12))
          .addScaledVector(w.p, -w.h.dot(w.p))
          .normalize();
      } else if (d < 0.14 && !F.v3 && w.st === 'surface') {
        F.v3 = 1;
        this.noterVu('lrbaleine', w.p);
      }
    }
    for (const b of this.B) {
      b.k = clamp(b.k + (F.k > 0.4 ? dt / 4 : -dt / 6), 0, 1);
      b.t -= dt;
      if (b.st === 'plane') {
        b.a += b.v * dt;
        if (b.t <= 0) {
          b.st = 'pique';
          b.t = 1.1;
          b.y1 = b.y;
        }
      } else if (b.st === 'pique') {
        b.a += b.v * dt * 0.3;
        b.y = Math.max(-0.06, b.y1 * (1 - Math.pow(1 - Math.max(0, b.t) / 1.1, 2)));
        if (b.t <= 0) {
          b.st = 'eau';
          b.t = rnd(1.2, 2.2);
          b.y = -0.08;
          if (b.p.dot(contemplation.vc) > 0.94) {
            lancerParticule(2, b.p.clone().multiplyScalar(R + 0.02), b.p, 0, 0, 1.4, 0.2, '#fff');
            lancerGerbe(2, b.p, ['#ffffff', '#cfeefc'], 5, 0.4, 1, 0.5, 0.03, 3);
          }
        }
      } else if (b.st === 'eau') {
        b.y = b.t < 0.6 ? 0.02 : -0.08;
        if (b.t <= 0) {
          b.st = 'monte';
          b.t = 5;
        }
      } else {
        b.a += b.v * dt * 0.8;
        b.y += (1.6 - b.y) * Math.min(1, dt * 0.45);
        if (b.t <= 0) {
          b.st = 'plane';
          b.t = rnd(9, 26);
        }
      }
    }
  }

  dessiner(rdt, now) {
    lrRa.count = lrTo.count = 0;
    for (const m of lrOi) m.count = 0;
    lrM.visible = false;
    if (!this.on || !enContemplation() || relief.play || !this.pose) return;
    const vc = contemplation.vc;
    let n = 0,
      t = 0;
    for (const a of this.A) {
      if (a.p.dot(vc) < 0.3 || n >= 12) continue;
      const y = R + 0.036 + 0.006 * Math.sin(now * 1.1 + a.ph);
      Dessin.repereEn(a.p, a.h, y, a.s * 1.3, 0.05 * Math.sin(now * 0.9 + a.ph), 0.05 * Math.cos(now * 0.8 + a.ph));
      lrRa.setMatrixAt(n++, _zM);
      if (a.hab === 1 && t < 6) {
        Dessin.repereEn(a.p, a.h, y + 0.008, 1.7, 0.04 * Math.sin(now * 0.9 + a.ph));
        lrTo.setMatrixAt(t++, _zM);
      }
      if (a.p.dot(vc) > 0.985 && positionDeVue.d < 17 && !a.v) {
        a.v = 1;
        this.noterVu('lrradeau', a.p);
      }
    }
    lrRa.count = n;
    lrTo.count = t;
    if (n) lrRa.instanceMatrix.needsUpdate = true;
    if (t) lrTo.instanceMatrix.needsUpdate = true;
    const F = this.F;
    if (!F || F.p.dot(vc) < 0.15) return;
    if (F.k > 0.02 && plongee.k < 0.5) {
      F.h.addScaledVector(F.p, -F.h.dot(F.p)).normalize();
      lrU.uK.value = F.k * (1 - plongee.k);
      lrU.uT.value = now;
      lrU.uC.value.copy(F.p);
      lrU.uX.value.copy(F.h);
      lrU.uZ.value.crossVectors(F.p, F.h);
      lrU.uJ.value = clamp(0.42 + F.p.dot(directionDuSoleil) * 2.2, 0.22, 1);
      lrM.visible = true;
    }
    let k = 0;
    for (const b of this.B) {
      if (b.k < 0.02 || k >= 18) continue;
      Sphere.decaler(F.p, b.r * (1 + 0.15 * Math.sin(b.a * 2 + b.b)), b.a, lrA);
      Sphere.decaler(F.p, b.r, b.a + 0.05, lrB);
      b.h
        .copy(lrB)
        .sub(lrA)
        .addScaledVector(lrA, -lrB.dot(lrA) + 1)
        .normalize();
      b.p.copy(lrA);
      const pi = b.st === 'pique',
        bat =
          b.st === 'monte'
            ? Math.sin(now * 13 + b.b) * 0.6
            : pi
              ? 0
              : b.st === 'eau'
                ? 0
                : Math.sin(now * 1.1 + b.b) > 0.6
                  ? Math.sin(now * 9 + b.b) * 0.35
                  : 0.06;
      if (b.st === 'eau' && b.y < 0) continue;
      Dessin.repereEn(lrA, b.h, R + 0.05 + b.y, 1.5 * b.k, pi ? 1.35 : b.st === 'monte' ? -0.3 : 0, b.st === 'plane' ? -0.28 : 0);
      lrOi[0].setMatrixAt(k, _zM);
      for (const s of [1, -1]) {
        _clm.makeRotationZ(s * (pi ? -0.25 : bat));
        if (pi) _clm.multiply(Forme.place(0, 0, -0.02, 0.55, 1, 1.2));
        if (b.st === 'eau') _clm.multiply(Forme.place(0, 0, -0.01, 0.3, 1, 1.3));
        _clm.premultiply(_zM);
        lrOi[s > 0 ? 1 : 2].setMatrixAt(k, _clm);
      }
      k++;
    }
    for (const m of lrOi) {
      m.count = k;
      if (k) m.instanceMatrix.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on) return;
    for (const a of this.A)
      L.push({
        k: 'radeau',
        p: a.p,
        o: a,
        t:
          a.hab === 1
            ? 'Une petite tortue voyage sur son radeau d’algues'
            : 'Un radeau d’algues. Il fait le tour de la mer en quelques années'
      });
    if (this.F && this.F.k > 0.3) L.push({ k: 'floraison', p: this.F.p, o: this.F, t: 'La mer a fleuri. Tout le monde est invité' });
  }

  /* le sens de l'eau à un endroit : on tourne autour des deux centres, chacun dans son sens */
  vitesse(p, v) {
    v.set(0, 0, 0);
    for (const g of this.G) {
      const d = Sphere.distance(p, g.c);
      if (d > g.r) continue;
      const k = Math.sin(Math.PI * Math.min(1, d / g.r));
      v.addScaledVector(lrC.crossVectors(g.c, p).normalize(), g.s * k);
    }
    return v;
  }

  poser() {
    this.G = [];
    this.A = [];
    this.F = null;
    this.pose = 1;
    const T = [];
    for (let i = 0; i < 260; i++) {
      const y = 1 - (2 * (i + 0.5)) / 260,
        a = i * 2.39996,
        r = Math.sqrt(1 - y * y),
        q = new V3(r * Math.cos(a), y, r * Math.sin(a));
      if (!lrMer(q, 0.045)) continue;
      let d = 0.06;
      for (; d < 0.5; d += 0.04) {
        let ok = 1;
        for (let k = 0; k < 10 && ok; k++) if (Planete.altitude(Sphere.decaler(q, d, k * 0.628, lrA)) > -0.012) ok = 0;
        if (!ok) break;
      }
      T.push([d, q]);
    }
    T.sort((a, b) => b[0] - a[0]);
    for (const [d, q] of T) {
      if (this.G.length > 1) break;
      if (d > 0.1 && this.G.every(g => Sphere.distance(g.c, q) > g.r + d))
        this.G.push({ c: q, r: Math.max(0.16, d * 1.05), s: q.y > 0 ? -1 : 1, w: Math.abs(q.y) < 0.5 });
    }
    for (const g of this.G)
      for (let i = 0; i < 6; i++) {
        const q = Sphere.autourDe(g.c, g.r * 0.8, q => lrMer(q, 0.02), 20);
        if (q) this.A.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.35), ph: rnd(0, 9), g, hab: i % 3 });
      }
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const grandLarge = new GrandLarge();
const lrA = new V3(),
  lrB = new V3(),
  lrC = new V3();
const lrMer = (q, m = 0.04) => Planete.altitude(q) < -m && !Planete.estPolaire(q) && !Planete.estGelee(q);

/* un radeau d'algues : des frondes et des flotteurs, un crabe ou une petite tortue dessus */
const lrRa = Forme.enNombreAvecContour(
  Forme.assembler([
    ...Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.39996,
        r = 0.07 * Math.sqrt((i + 0.5) / 34) * (1 + 0.25 * Math.sin(a * 2));
      return [
        Forme.sphere(0.013, 6, 4),
        ['#6f6a2c', '#8a7c34', '#a38f3e'][i % 3],
        Forme.place(
          Math.cos(a) * r,
          0.002 + 0.003 * (i % 3),
          Math.sin(a) * r * 1.25,
          0.42,
          0.16,
          1.7 + 0.5 * (i % 2),
          ((i % 5) - 2) * 0.06,
          a * 1.7 + i
        )
      ];
    }),
    ...Array.from({ length: 16 }, (_, i) => [
      Forme.sphere(0.0032, 5, 4),
      '#d8bc58',
      Forme.place(
        Math.cos(i * 1.7 + 0.4) * 0.062 * Math.sqrt((i + 1) / 16),
        0.008,
        Math.sin(i * 1.7 + 0.4) * 0.075 * Math.sqrt((i + 1) / 16)
      )
    ])
  ]),
  12,
  0
);
const lrTo = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 8, 6), '#5d7a4a', Forme.place(0, 0.016, 0, 1, 0.55, 1.2)],
    [Forme.sphere(0.0075, 6, 5), '#8fa86a', Forme.place(0, 0.016, 0.022)],
    [Forme.sphere(0.007, 5, 4), '#8fa86a', Forme.place(0.015, 0.01, 0.009, 1.4, 0.3, 0.7)],
    [Forme.sphere(0.007, 5, 4), '#8fa86a', Forme.place(-0.015, 0.01, 0.009, 1.4, 0.3, 0.7)]
  ]),
  6,
  0.003
);
/* l'oiseau du large : blanc, long, le bout des ailes noir */
const lrOi = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 8, 6), '#ffffff', Forme.place(0, 0, 0, 0.8, 0.75, 2.2)],
      [Forme.cone(0.0055, 0.022, 5), '#c9d2da', Forme.place(0, 0, 0.046, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.01, 0.028, 4), '#ffffff', Forme.place(0, 0, -0.045, 0.9, 1, 0.4, -Math.PI / 2)]
    ]),
    18,
    0
  ),
  ...[1, -1].map(s =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.062, 0.0032, 0.021), '#ffffff', Forme.place(s * 0.033, 0, 0.002)],
        [Forme.boite(0.034, 0.003, 0.013), '#2f3440', Forme.place(s * 0.078, 0, -0.003)]
      ]),
      18,
      0
    )
  )
];
/* la floraison : une tache posée sur la mer, avec ses volutes ; elle suit le courant */
const lrU = {
  uK: { value: 0 },
  uT: { value: 0 },
  uC: { value: new V3(0, 1, 0) },
  uX: { value: new V3(1, 0, 0) },
  uZ: { value: new V3(0, 0, 1) },
  uJ: { value: 1 }
};
const lrM = (() => {
  const g = new THREE.CircleGeometry(1, 40, 0, TAU),
    n = 7,
    P = [0, 0],
    I = [];
  for (let q = 1; q <= n; q++) for (let a = 0; a < 40; a++) P.push((Math.cos((a * TAU) / 40) * q) / n, (Math.sin((a * TAU) / 40) * q) / n);
  for (let a = 0; a < 40; a++) {
    const b = (a + 1) % 40;
    I.push(0, 1 + a, 1 + b);
    for (let q = 0; q < n - 1; q++) {
      const i = 1 + q * 40;
      I.push(i + a, i + 40 + a, i + 40 + b, i + a, i + 40 + b, i + b);
    }
  }
  const p = [];
  for (let i = 0; i < P.length; i += 2) p.push(P[i], P[i + 1], 0);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(I);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const m = new THREE.ShaderMaterial({
    uniforms: lrU,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uC, uX, uZ; varying vec2 vU; void main() { vU = position.xy; vec3 p = normalize(uC + (uX * position.x + uZ * position.y) * .24) * ${(R + 0.036).toFixed(3)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float uK, uT, uJ; varying vec2 vU; float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); } float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
    void main() { float d = length(vU), a = (1. - d) * 3.4 + uT * .02; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * vU; float n = n2(q * 4. + 3.) * .6 + n2(q * 9.) * .3 + n2(q * 21.) * .15; float k = smoothstep(.36, .72, n + .25 * (1. - d)) * smoothstep(1., .62, d + .3 * (n - .5)); vec3 c = mix(vec3(.10, .62, .50), vec3(.55, .90, .52), smoothstep(.55, .85, n)); gl_FragColor = vec4(c * uJ, k * .62 * uK); if (gl_FragColor.a < .01) discard; }`
  });
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  o.visible = false;
  o.renderOrder = 2;
  scene.add(o);
  return o;
})();

grandLarge.brancher();
