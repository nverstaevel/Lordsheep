/* ================= v416 : la lune et la vie des bêtes =================
   Les nuits de pleine lune, au printemps et l'été, la mer monte plus haut que d'habitude. Des milliers de petits poissons d'argent le savent.
   Une vague les pose sur la plage ; elles se plantent debout dans le sable pour y laisser leurs œufs, eux s'enroulent autour, et la vague suivante les reprend. Les œufs attendront la grande marée d'après. */
class NuitsDePleineLune extends Systeme {
  on = 1;
  essai = 14;
  c = null;
  k = 0;
  st = { nuits: 0, vagues: 0, pontes: 0 };

  constructor() {
    super('NPL');
  }

  recommencer() {
    this.c = null;
    this.essai = 14;
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* une plage douce : la mer d'un côté, du sable qui monte lentement de l'autre */
  peupler() {
    const g = hasardSeme(416);
    let b = null,
      bs = 0;
    for (let i = 0; i < 1500; i++) {
      const z = 1 - (2 * (i + g())) / 1500,
        q = _npA.set(Math.sqrt(1 - z * z) * Math.cos(i * 2.39996), z, Math.sqrt(1 - z * z) * Math.sin(i * 2.39996)),
        h = Planete.altitude(q);
      if (h < -0.012 || h > 0.014 || Planete.estPolaire(q) || Math.abs(z) > 0.8) continue;
      let mx = -9,
        a = 0;
      for (let j = 0; j < 12; j++) {
        const y = Planete.altitude(Sphere.decaler(q, 0.05, j * 0.5236, _npB));
        if (y > mx) {
          mx = y;
          a = j * 0.5236;
        }
      }
      const bas = Planete.altitude(Sphere.decaler(q, 0.05, a + Math.PI, _npB));
      if (mx > 0.05 || mx < 0.008 || bas > -0.012 || Planete.distanceAuRuisseau(q) < 0.06) continue;
      const s = 1 / (0.01 + Math.abs(mx - 0.02) + Math.abs(bas + 0.02));
      if (s > bs) {
        bs = s;
        b = { c: q.clone(), a };
      }
    }
    if (!b) return;
    /* le trait de côte, à l'endroit où le sol passe juste au-dessus de l'eau */
    const h = Sphere.decaler(b.c, 0.05, b.a, new V3());
    this.c = b.c;
    this.h = h.sub(b.c).addScaledVector(b.c, -h.dot(b.c)).normalize();
    this.x = new V3().crossVectors(b.c, this.h).normalize();
    this.P = Array.from({ length: NPN }, (_, i) => {
      const x = (((i + 0.5) / NPN) * 2 - 1) * 0.055 + 0.002 * Math.sin(i * 5),
        o = { i, x, ph: g() * 9, st: 'mer', t: 0, z: 0, u: 0, h: this.h.clone(), male: i % 3 === 1 };
      o.z0 = this.bord(x);
      return o;
    });
    this.v = 0;
    this.B = Array.from({ length: NPC + 1 }, (_, i) => this.bord((i / NPC - 0.5) * 0.15));
    /* une vague a le bord plus doux que la côte */
    for (let k = 0; k < 3; k++) this.B = this.B.map((b, i, B) => (b * 2 + (B[i - 1] ?? b) + (B[i + 1] ?? b)) / 4);
  }

  /* où commence le sable sec, à cet endroit de la plage */
  bord(x) {
    let z = -0.04;
    while (z < 0.05 && Planete.altitude(this.sur(x, z, _npA)) < 0.0022) z += 0.002;
    return z;
  }

  sur(x, z, out) {
    return out.copy(this.c).addScaledVector(this.h, z).addScaledVector(this.x, x).normalize();
  }

  static nuit(p) {
    const s = ArbreParArbre.saison();
    return s > 0.35 && s < 1.9 && Horloge.lune() > 0.8 && p.dot(directionDuSoleil) < -0.08;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.c) {
      if (this.monTour(dt)) {
        this.essai = 18;
        this.peupler();
      }
      return;
    }
    const la = NuitsDePleineLune.nuit(this.c);
    if (la && !this.la) this.st.nuits++;
    this.la = la;
    this.k = clamp(this.k + (la ? dt : -dt) * 0.25, 0, 1);
    if (!this.k || !Regard.estAutour(this.c, 0.45)) return;
    const v0 = this.v;
    this.v = (this.v + dt / 9) % 1;
    if (this.v < v0) this.st.vagues++;
    /* la vague : elle monte vite, hésite, se retire */
    const m = NuitsDePleineLune.montee(this.v);
    for (const o of this.P) {
      if (o.st === 'mer') {
        o.k = 0;
        if (la && this.v < 0.06 && !(o.saute > 0)) {
          o.st = 'porte';
          o.but = 0.007 + 0.007 * ((o.ph * 7.3) % 1);
          o.u = -0.02;
        } else if (this.v < v0 && o.saute > 0) o.saute--;
        continue;
      }
      if (o.st === 'porte') {
        o.u = Math.max(o.u, Math.min(o.but, m * 0.026 - 0.012));
        o.k = 1;
        if (o.u >= o.but - 0.0005 || this.v > 0.3) {
          o.st = 'sable';
          o.t = rnd(4.4, 5);
        }
      } else if (o.st === 'sable') {
        o.t -= dt;
        if (o.t <= 0) {
          o.st = 'repart';
          if (!o.male) this.st.pontes++;
        }
      } else {
        /* quelques sauts vers l'eau, et la vague fait le reste */
        o.u -= dt * 0.011;
        if (o.u < -0.018) {
          o.st = 'mer';
          o.saute = Math.floor(rnd(0, 3));
        }
      }
    }
  }

  static montee(v) {
    return v < 0.22 ? adoucirEntre(0, 0.22, v) : 1 - adoucirEntre(0.3, 0.85, v);
  }

  dessiner(rdt, now) {
    npPoisson.count = 0;
    npNappe.visible = false;
    if (
      !this.c ||
      !this.k ||
      relief.play ||
      Dessin.auLoin(17, distanceDeLaMer()) ||
      !Regard.estAutour(this.c, 0.45) ||
      Regard.estCache(this.c)
    )
      return;
    const m = NuitsDePleineLune.montee(this.v);
    this.napper(m);
    for (const o of this.P) {
      if (o.st === 'mer') continue;
      this.sur(o.x, o.z0 + o.u, _npA);
      const y = Math.max(R + 0.014, Planete.rayonDuSol(_npA) + 0.004),
        debout = o.st === 'sable' ? adoucirEntre(5, 4.2, o.t) * adoucirEntre(0, 0.5, o.t) : 0,
        fr = Math.sin(now * 17 + o.ph);
      if (o.st === 'sable' && !o.male) {
        /* debout, la queue dans le sable, elle vrille */
        Dessin.repereEn(_npA, this.h, y + 0.002 + 0.012 * debout, 1.7 * this.k, -1.25 * debout, 0, o.ph + fr * 0.25 * debout);
        Dessin.ajouter(npPoisson, _zM);
      } else if (o.male) {
        const v = this.P[o.i - 1],
          s = o.st === 'sable' && v && v.st === 'sable' ? 1 : 0;
        o.s = (o.s || 0) + (s - (o.s || 0)) * Math.min(1, rdt * 3);
        if (o.s > 0.05 && v) {
          this.sur(o.x + (v.x - o.x) * 0.8 * o.s, v.z0 + v.u + 0.0011 * o.s, _npA);
        }
        Dessin.repereEn(
          _npA,
          this.h,
          Math.max(R + 0.014, Planete.rayonDuSol(_npA) + 0.005),
          1.45 * this.k,
          0,
          0.5 * Math.sin(now * 9 + o.ph) * (1 - o.s),
          o.ph + o.s * 1.4 + 0.2 * fr
        );
        Dessin.ajouter(npPoisson, _zM);
      } else {
        const saut = o.st === 'repart' ? Math.abs(Math.sin(now * 7 + o.ph)) : 0;
        Dessin.repereEn(
          _npA,
          this.h,
          y + 0.02 * saut,
          1.7 * this.k,
          -0.5 * saut,
          0.9 * Math.sin(now * 8 + o.ph) * (o.st === 'repart' ? 1 : 0.3),
          (o.st === 'repart' ? Math.PI : 0) + fr * 0.4
        );
        Dessin.ajouter(npPoisson, _zM);
      }
    }
  }

  /* la nappe d'eau : elle glisse sur le sable, mince, avec un ourlet d'écume, et laisse le sable mouillé derrière elle */
  napper(m) {
    const P = npNappe.geometry.attributes.position;
    for (let i = 0; i <= NPC; i++) {
      const x = (i / NPC - 0.5) * 0.15,
        bord = Math.pow(Math.abs(i / NPC - 0.5) * 2, 3),
        zb = this.B[i] - 0.014 + 0.028 * m * (0.88 + 0.12 * Math.sin(x * 130 + this.st.vagues * 2)) - 0.012 * bord;
      for (let j = 0; j < NPR.length; j++) {
        this.sur(x, zb - NPR[j], _npA);
        const y = Math.max(R + 0.012, Planete.rayonDuSol(_npA) + (j ? 0.005 : 0.002));
        P.setXYZ(i * NPR.length + j, _npA.x * y, _npA.y * y, _npA.z * y);
      }
    }
    P.needsUpdate = true;
    npNappe.material.opacity = this.k;
    npNappe.visible = true;
  }

  raconter(L) {
    if (!this.c || this.k < 0.5 || distanceDeLaMer() > 17 || !Regard.estAutour(this.c, 0.2)) return;
    L.push({
      k: 'lieu',
      p: this.sur(0, this.P[0].z0, new V3()),
      o: this,
      t: 'La mer est montée très haut. Les petits poissons d’argent pondent sur la plage, debout, sous la lune'
    });
  }
}
const nuitsDePleineLune = new NuitsDePleineLune();
const NPN = SUR_TELEPHONE ? 21 : 39;
const _npA = new V3(),
  _npB = new V3();
const npPoisson = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0052, 8, 6), '#e6eef4', Forme.place(0, 0, 0, 0.62, 0.95, 3.1)],
    [Forme.sphere(0.0048, 8, 5), '#7f9fc0', Forme.place(0, 0.0017, 0.0002, 0.58, 0.72, 3.1)],
    [Forme.cone(0.0055, 0.0085, 4), '#b8cad8', Forme.place(0, 0, -0.0195, 0.3, 1, 1, Math.PI / 2)],
    [Forme.cone(0.003, 0.006, 4), '#b8cad8', Forme.place(0, 0.0055, -0.002, 0.3, 1, 1, -0.6)],
    ...Forme.yeux(0.0027, 0.0012, 0.0115, 0.0011)
  ]),
  NPN,
  0.0009
);
/* cinq rangs d'eau, du bord vers le large */
const NPC = 32,
  NPR = [0, 0.0018, 0.0045, 0.016, 0.05];
const npNappe = (() => {
  const g = new THREE.BufferGeometry(),
    n = NPR.length,
    C = [],
    I = [];
  for (let i = 0; i <= NPC; i++)
    for (let j = 0; j < n; j++) {
      const b = 1 - Math.pow(Math.abs(i / NPC - 0.5) * 2, 4);
      C.push(
        ...[
          [0.86, 0.92, 1, 0.55],
          [0.86, 0.92, 1, 0.9],
          [0.3, 0.45, 0.8, 0.6],
          [0.2, 0.33, 0.7, 0.55],
          [0.15, 0.27, 0.62, 0]
        ][j].map((v, k) => (k === 3 ? v * b : v))
      );
      if (i < NPC && j < n - 1) {
        const a = i * n + j;
        I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NPC + 1) * n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
  g.setIndex(I);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = 1;
  scene.add(m);
  return m;
})();
nuitsDePleineLune.brancher();
