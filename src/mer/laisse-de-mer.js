/* ================= v355 : la laisse de mer =================
   À chaque pleine mer, la vague dépose sa ligne tout en haut de la plage : des algues, du bois blanchi, un os de seiche, une bourse de raie, une méduse.
   La marée suivante remporte ce qu'elle atteint ; ce qui est plus haut sèche et brunit. La nuit, les puces de mer sautent ; le jour, les tournepierres retournent tout. */
const LDM = SUR_TELEPHONE ? { n: 26, p: 26, o: 3 } : { n: 44, p: 46, o: 4 };
class Tournepierre {
  constructor(i, p) {
    Object.assign(this, { i, p: p.clone(), h: Sphere.capAuHasard(p), y: 1.4, w: i, st: 'vole', t: 0, bec: 0, but: null });
  }
}
class LaisseDeMer extends Systeme {
  st = {};
  maree = 1;
  haut = 0.012;
  max = -9;
  O = [];
  t = 0;
  saut = 0;
  static TRESORS = ['bois', 'os', 'bourse', 'meduse', 'coquille', 'plume'];

  constructor() {
    super('LDM');
  }

  recommencer() {
    Object.assign(this, { st: { marees: 0, retournes: 0, visites: 0 }, maree: 1, haut: 0.012, max: -9, O: [], t: 0, saut: 0, lieu: null });
    for (const m of ldmTous) m.count = 0;
  }

  /* ce que la mer a laissé ici, à cette marée-là */
  tirage(l, i) {
    const h = k => (((Math.sin((l.p.x * 91.7 + l.p.y * 47.3 + l.p.z * 13.1 + i * 7.77 + k * 3.3) * 43.7) * 9973.13) % 1) + 1) % 1;
    return { a: h(1), b: h(2), c: h(3), d: h(4) };
  }

  /* remonter la pente jusqu'à la hauteur voulue */
  poser(l, y) {
    const g = _ld1.crossVectors(l.p, l.h),
      q = l.p.clone();
    for (let k = 0; k < 14; k++) {
      const x = hauteurParRapportALaMer(q);
      if (Math.abs(x - y) < 0.002) break;
      q.addScaledVector(g, clamp((y - x) * 0.12, -0.006, 0.006)).normalize();
    }
    return q;
  }

  deposer(l) {
    const r = this.tirage(l, this.maree),
      fort = this.fort || 0,
      y = this.haut + 0.005 + 0.006 * r.d,
      neuf = {
        q: this.poser(l, y),
        y,
        t: this.t,
        a: r.a * TAU,
        s: 0.75 + 0.5 * r.b + 0.35 * fort,
        algue: r.c < 0.72 + 0.2 * fort,
        x: r.d < 0.34 + 0.25 * fort ? LaisseDeMer.TRESORS[(r.a * 6) | 0] : null,
        ret: 0,
        k: 0
      };
    neuf.y = hauteurParRapportALaMer(neuf.q);
    /* une marée plus haute remporte l'ancienne ligne ; une plus basse la laisse sécher */
    l.D = (l.D || []).filter(d => d.y > y + 0.005).slice(-1);
    l.D.push(neuf);
    l.lm = this.maree;
  }

  vivre(dt) {
    if (relief.play || !littoral.pret || marees.i < 4200) return;
    this.t += dt;
    const n = littoral.n;
    if (n > this.max) {
      this.max = n;
      this.monte = 1;
    } else if (this.monte && n < this.max - 0.006) {
      this.monte = 0;
      this.haut = this.max;
      this.fort = clamp((vagues.c.value - 0.25) * 1.6, 0, 1);
      this.maree++;
      this.st.marees++;
    } else if (!this.monte && n > (this.bas ?? n) + 0.004) this.max = n;
    this.bas = this.monte ? n : Math.min(this.bas ?? n, n);
    this.saut = Math.max(0, this.saut - dt);
    if ((this.ct = (this.ct || 0) - dt) < 0) {
      this.ct = 1.1;
      this.visibles = [];
      if (distanceDeLaMer() < 19)
        for (const l of marees.L) {
          if (l.p.dot(contemplation.vc) < 0.94) continue;
          if (l.lm !== this.maree && !Planete.estGelee(l.p)) this.deposer(l);
          this.visibles.push(l);
        }
      const L = this.visibles.filter(l => l.D && l.D.length);
      this.lieu = L.length
        ? Sphere.plusProche(
            L.map(l => ({ p: l.D[l.D.length - 1].q, d: l.D[l.D.length - 1] })),
            contemplation.vc,
            0.12,
            () => true
          )
        : null;
    }
    this.vivreOiseaux(dt);
  }

  vivreOiseaux(dt) {
    const l = this.lieu,
      jour = l && l.p.dot(directionDuSoleil) > 0.05;
    if (!this.O.length) {
      if (jour && distanceDeLaMer() < 17 && littoral.n < this.haut - 0.012 && (this.att = (this.att || 0) + dt) > 9) {
        this.att = 0;
        const de = Sphere.decaler(l.p, 0.3, rnd(0, TAU), new V3());
        this.O = Array.from({ length: LDM.o }, (_, i) => new Tournepierre(i, Sphere.decaler(de, 0.01 * i, i * 2.1, new V3())));
        this.st.visites++;
      }
      return;
    }
    const pose = this.visibles && this.visibles.flatMap(v => v.D || []);
    if (!l || !jour || distanceDeLaMer() > 20) for (const o of this.O) if (o.st !== 'part') this.envoler(o);
    for (const o of this.O) {
      o.t += dt;
      if (o.st === 'part') {
        o.y += dt * 0.45;
        o.p.addScaledVector(o.h, dt * 0.07).normalize();
        o.h.addScaledVector(o.p, -o.h.dot(o.p)).normalize();
        continue;
      }
      if (!o.but || (o.fini && o.t > 0)) {
        o.fini = 0;
        const L = pose.filter(d => d !== o.but && Sphere.distance(d.q, o.p) < 0.4 && !this.O.some(z => z !== o && z.but === d));
        L.sort((a, b) => Sphere.distance(a.q, o.p) - Sphere.distance(b.q, o.p));
        o.but = L[Math.min(L.length - 1, (Math.random() * 2) | 0)] || l.d;
      }
      const c = _ld1.copy(o.but.q).addScaledVector(o.p, -o.but.q.dot(o.p)),
        d = c.length();
      if (d > 0.0001)
        o.h
          .lerp(c.normalize(), Math.min(1, dt * 6))
          .addScaledVector(o.p, -o.h.dot(o.p))
          .normalize();
      if (o.st === 'vole') {
        o.p.addScaledVector(o.h, Math.min(d, dt * 0.09)).normalize();
        o.y += (Math.min(1.4, d * 5) - o.y) * Math.min(1, dt * 2);
        if (d < 0.006 && o.y < 0.05) {
          o.st = 'marche';
          o.y = 0;
        }
      } else if (d > 0.0062) {
        o.p.addScaledVector(o.h, dt * 0.011).normalize();
        o.w += dt * 19;
        o.bec = 0;
        o.t = 0;
      } else {
        /* un coup de bec dessous, et hop : retourné */
        const u = o.t;
        o.bec = u < 0.5 ? u * 2 : u < 0.8 ? 1 - (u - 0.5) * 4 : u < 3 ? 0.55 + 0.45 * Math.sin(u * 13) : 0;
        if (u > 0.55 && !o.but.lev) {
          o.but.lev = 1;
          this.retourner(o.but);
        }
        if (u > 3.4) {
          o.but.lev = 0;
          o.fini = 1;
          o.t = 0.01;
        }
      }
    }
    if (this.O.every(o => o.st === 'part' && o.y > 1.8)) this.O = [];
  }

  envoler(o) {
    o.st = 'part';
    o.t = 0;
    o.h.copy(Sphere.capAuHasard(o.p));
  }

  retourner(d) {
    d.tour = 1;
    this.saut = 3.5;
    this.sautLa = d;
    this.st.retournes++;
  }

  toucher(p) {
    if (distanceDeLaMer() > 17) return;
    let b = null,
      bd = 0.014;
    for (const l of this.visibles || [])
      for (const d of l.D || []) {
        const x = Sphere.distance(d.q, p);
        if (x < bd) {
          bd = x;
          b = d;
        }
      }
    if (b) this.retourner(b);
    for (const o of this.O) if (o.st === 'marche' && Sphere.distance(o.p, p) < 0.03) this.envoler(o);
  }

  dessiner(rdt, now) {
    for (const m of ldmTous) m.count = 0;
    mrLai.count = 0;
    if (relief.play || Dessin.auLoin(19, distanceDeLaMer()) || !this.visibles || vieNocturne.k > 0.5) return;
    const n = littoral.n;
    for (const l of this.visibles) {
      if (Planete.estEnneige(l.p)) continue;
      for (const d of l.D || []) {
        const la = n < d.y - 0.001 ? 1 : 0;
        d.k += (la - d.k) * Math.min(1, rdt * 1.5);
        if (d.k < 0.03) continue;
        if (d.tour) {
          d.ret += rdt * 3.2;
          if (d.ret >= Math.PI) {
            d.ret = 0;
            d.tour = 0;
            d.a += 1.3;
          }
        }
        const sec = clamp((this.t - d.t) / 90, 0, 1),
          y = Planete.rayonDuSol(d.q) + 0.001 + 0.03 * Math.sin(d.ret);
        if (d.algue) {
          Dessin.repereEn(d.q, l.h, y, d.s * 1.25 * d.k, 0, 1.1 * Math.sin(d.ret), 0.5 * Math.sin(d.a));
          Dessin.ajouter(mrLai, _zM, _ldK.set('#e6f0b4').lerp(_ldC.set('#b08a68'), sec));
        }
        if (d.x) {
          const m = ldmM[d.x],
            q = d.algue ? Sphere.decaler(d.q, 0.0034, d.a, _ld2) : d.q,
            f = d.x === 'meduse' ? 1 - 0.75 * sec : 1;
          Dessin.repereEn(
            q,
            l.h,
            Planete.rayonDuSol(q) + 0.001 + 0.03 * Math.sin(d.ret),
            1.25 * d.s * d.k,
            0,
            d.algue ? 0 : 2 * Math.sin(d.ret),
            d.a + (d.x === 'plume' ? 0.3 * Math.sin(now * 2 + d.a) : 0),
            f
          );
          Dessin.ajouter(m, _zM);
        }
      }
    }
    /* les puces de mer : la nuit, ou quand on soulève l'algue */
    const la = this.saut > 0 && this.sautLa ? this.sautLa : this.lieu && this.lieu.p.dot(directionDuSoleil) < -0.03 ? this.lieu.d : null;
    if (la && distanceDeLaMer() < 15.5 && la.k > 0.5) {
      const vif = this.saut > 0 ? 1 : 0.55;
      for (let i = 0; i < LDM.p; i++) {
        const T0 = 0.5 + 0.35 * ((i * 0.618) % 1),
          u = now / T0 / (2 - vif) + i * 0.37,
          s = Math.floor(u),
          f = u - s,
          va = Math.sin((s * 12.9 + i * 78.2) * 3.7) > 1 - 1.7 * vif,
          x0 = Math.sin(s * 1.7 + i * 5.1),
          x1 = Math.sin((s + 1) * 1.7 + i * 5.1),
          z0 = Math.sin(s * 2.3 + i * 3.3),
          z1 = Math.sin((s + 1) * 2.3 + i * 3.3);
        Sphere.repere(la.q);
        _ld2
          .copy(la.q)
          .addScaledVector(_b1, 0.0085 * lerp(x0, x1, f))
          .addScaledVector(_b2, 0.0085 * lerp(z0, z1, f))
          .normalize();
        Dessin.repereEn(
          _ld2,
          ldmCap(_ld2),
          Planete.rayonDuSol(_ld2) + 0.004 + (va ? 0.05 * (0.4 + 0.6 * ((i * 0.37) % 1)) * 4 * f * (1 - f) : 0),
          1,
          va ? 3 * (f - 0.5) : 0,
          0,
          i
        );
        Dessin.ajouter(ldmPuce, _zM);
      }
    }
    for (const o of this.O) {
      const v = o.st !== 'marche';
      Dessin.repereEn(
        o.p,
        o.h,
        Planete.rayonDuSol(o.p) + o.y + (v ? 0 : 0.003 * Math.abs(Math.sin(o.w))),
        1.5,
        v ? -0.05 : 0.12 + 0.75 * o.bec,
        v ? 0 : 0.06 * Math.sin(o.w)
      );
      _ldA.copy(_zM);
      Dessin.ajouter(ldmOis, _ldA);
      const a = v ? 0.2 + 0.85 * Math.sin(now * 19 + o.i) : -0.15;
      for (const k of [1, -1]) {
        Dessin.attacher(_ldB, _ldA, k * 0.014, 0.05, 0.002, 0, (k > 0 ? 0 : Math.PI) + (v ? 0 : k * 1.45), a);
        Dessin.ajouter(ldmAile, _ldB);
      }
    }
    for (const m of [...ldmTous, mrLai])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    if (distanceDeLaMer() > 17) return;
    const o = this.O.find(o => o.st === 'marche');
    if (o) L.push({ k: 'lieu', p: o.p, o, t: 'Un tournepierre. Il soulève tout, il n’oublie rien' });
    const NOMS = {
        bois: 'Un bois flotté, blanchi par le voyage',
        os: 'Un os de seiche, léger comme rien',
        bourse: 'Une bourse de raie. La petite est déjà partie',
        meduse: 'Une méduse que la mer a oubliée',
        coquille: 'Un grand coquillage vide',
        plume: 'Une plume de goéland'
      },
      l = this.lieu;
    if (l && l.d.k > 0.6 && Sphere.distance(l.p, contemplation.vc) < 0.05)
      L.push({ k: 'lieu', p: l.p, o: l.d, t: l.d.x ? NOMS[l.d.x] : 'La ligne de la dernière marée' });
  }
}
const laisseDeMer = new LaisseDeMer();
const _ld1 = new V3(),
  _ld2 = new V3(),
  _ld3 = new V3(),
  _ldK = new THREE.Color(),
  _ldC = new THREE.Color(),
  _ldA = new THREE.Matrix4(),
  _ldB = new THREE.Matrix4(),
  ldmCap = p => _ld3.copy(nordDeLaVue).addScaledVector(p, -nordDeLaVue.dot(p)).normalize();
const ldmM = {
  bois: Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(-0.07, 0.008, 0), Forme.point(0.01, 0.012, 0.008), 0.0095, 0.0085, '#cdbb9f'),
      Forme.branche(Forme.point(0.01, 0.012, 0.008), Forme.point(0.075, 0.009, -0.006), 0.0085, 0.0045, '#d8c8ae'),
      Forme.branche(Forme.point(0.012, 0.012, 0.008), Forme.point(0.035, 0.034, 0.026), 0.0055, 0.0022, '#c2ae90'),
      Forme.branche(Forme.point(-0.035, 0.01, 0.003), Forme.point(-0.05, 0.022, -0.024), 0.0045, 0.0018, '#c2ae90')
    ]),
    LDM.n,
    0.0022
  ),
  os: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 10, 6), '#fbf7ee', Forme.place(0, 0.005, 0, 1, 0.24, 0.42)],
      [Forme.sphere(0.022, 8, 5), '#e6ddcb', Forme.place(0.003, 0.0085, 0, 1, 0.2, 0.36)]
    ]),
    LDM.n,
    0.0018
  ),
  bourse: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 9, 6), '#3a2c24', Forme.place(0, 0.006, 0, 1, 0.38, 0.72)],
      ...[
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ].map(([a, b]) =>
        Forme.branche(Forme.point(a * 0.012, 0.005, b * 0.009), Forme.point(a * 0.033, 0.009, b * 0.013), 0.0032, 0.0008, '#4a382c')
      )
    ]),
    LDM.n,
    0.0016
  ),
  meduse: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 12, 7), '#d9ecf4', Forme.place(0, 0.002, 0, 1, 0.36, 1)],
      ...[0, 1, 2, 3].map(i => [
        new THREE.TorusGeometry(0.0085, 0.0022, 5, 10),
        '#b48ad0',
        Forme.place(0.0115 * Math.cos(i * 1.571), 0.0125, 0.0115 * Math.sin(i * 1.571), 1, 1, 1, Math.PI / 2)
      ])
    ]),
    LDM.n,
    0.0016
  ),
  coquille: Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.0165 * 0.76 ** i, 8, 6),
        i % 2 ? '#f0cdb4' : '#fff1e2',
        Forme.place(-0.004 + 0.0125 * i * 0.92 ** i, 0.0105 * 0.8 ** i, 0.003 * Math.sin(i * 1.6), 0.85, 1, 1)
      ])
    ),
    LDM.n,
    0.0018
  ),
  plume: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 8, 5), '#ffffff', Forme.place(0.006, 0.006, 0, 1, 0.07, 0.24, 0, 0, 0.12)],
      [Forme.sphere(0.012, 7, 4), '#8c96a4', Forme.place(0.026, 0.0088, 0, 1, 0.12, 0.42)],
      Forme.branche(Forme.point(-0.036, 0.002, 0), Forme.point(0.02, 0.009, 0), 0.0012, 0.0008, '#e8dcc4')
    ]),
    LDM.n,
    0.0013
  )
};
const ldmPuce = Forme.enNombre(
  Forme.assembler([[Forme.sphere(0.0036, 6, 4), '#c89a72', Forme.place(0, 0, 0, 0.6, 0.8, 1.2)]]),
  LDM.p,
  Forme.matiereBD({ vertexColors: true })
);
Z2M.push(ldmPuce);
const ldmOis = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 11, 8), '#a8582c', Forme.place(0, 0.043, -0.003, 0.84, 0.82, 1.4)],
      [Forme.sphere(0.0195, 10, 7), '#ffffff', Forme.place(0, 0.036, 0.001, 0.84, 0.74, 1.26)],
      [Forme.sphere(0.0125, 8, 6), '#26222a', Forme.place(0, 0.045, 0.022, 1.08, 0.9, 0.7)],
      [Forme.sphere(0.0125, 9, 7), '#fbf6ee', Forme.place(0, 0.061, 0.026)],
      [Forme.sphere(0.0085, 7, 5), '#26222a', Forme.place(0, 0.066, 0.02, 1, 0.5, 1)],
      [Forme.cone(0.0105, 0.026, 5), '#26222a', Forme.place(0, 0.046, -0.037, 1, 1, 0.4, -1.75)],
      Forme.branche(Forme.point(0, 0.06, 0.036), Forme.point(0, 0.0605, 0.056), 0.0032, 0.0012, '#2c2830'),
      ...Forme.yeux(0.0098, 0.063, 0.032, 0.003),
      ...[1, -1].map(k => Forme.branche(Forme.point(k * 0.007, 0.026, 0), Forme.point(k * 0.007, 0.001, 0.002), 0.0022, 0.0018, '#ff8a3a'))
    ]),
    LDM.o,
    0.0022
  ),
  ldmAile = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.05, 0.0036, 0.024), '#8c4a28', Forme.place(0.026, 0, 0)],
      [Forme.boite(0.036, 0.0042, 0.006), '#ffffff', Forme.place(0.024, 0, -0.008)]
    ]),
    LDM.o * 2,
    0.0016
  );
const ldmTous = [...Object.values(ldmM), ldmPuce, ldmOis, ldmAile];
laisseDeMer.brancher();
