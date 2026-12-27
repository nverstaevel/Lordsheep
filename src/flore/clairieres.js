/* ================= v350 : les clairières =================
   Un grand arbre tombe et la lumière arrive jusqu'au sol, pour la première fois depuis longtemps. La première année ce sont les épilobes et les papillons ;
   puis les ronces et les fougères ; puis de jeunes bouleaux, qui se dépêchent. Six ou sept ans, et la forêt a refermé la porte. */
class Clairieres extends Systeme {
  L = [];
  ok = 0;
  t = 3;
  tp = 0;
  st = { ouvertes: 0, refermees: 0, papillons: 0 };

  constructor() {
    super('CLR');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.t = 3;
    for (const k in this.st) this.st[k] = 0;
  }

  static dansLesBois(q) {
    return arbres.filter(t => !t.dead && t.amt >= 1 && Sphere.distance(t.p, q) < 0.09).length;
  }

  static libre(q, d = 0.03) {
    return (
      Planete.convientAuxFleurs(q) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < d) &&
      !rochers.some(r => Sphere.distance(r.p, q) < d)
    );
  }

  poser() {
    const m = memoireDePlanete.m;
    if (!m.CLR) {
      /* la forêt avait déjà ses histoires */
      m.CLR = [];
      for (const age of [0, 3, 5]) {
        const q = Sphere.chercherLieu(
          q =>
            humeurDuClimat({ p: q }) < 0.5 &&
            Clairieres.libre(q) &&
            Clairieres.dansLesBois(q) >= 3 &&
            m.CLR.every(o => Sphere.distance(depuisTroisNombres(o.q), q) > 0.25),
          300
        );
        if (q) m.CLR.push({ q: enTroisNombres(q), a: souAn() - age });
      }
      memoireDePlanete.sale = 1;
    }
    this.L = m.CLR.map(s => this.planter(s));
    this.ok = 1;
  }

  /* un arbre vient de tomber ici */
  ouvrir(p) {
    const m = memoireDePlanete.m;
    if (!this.ok || !m || !m.CLR || m.CLR.length >= CLN || humeurDuClimat({ p }) > 0.5) return;
    if (Clairieres.dansLesBois(p) < 3 || m.CLR.some(o => Sphere.distance(depuisTroisNombres(o.q), p) < 0.12)) return;
    const s = { q: enTroisNombres(p), a: souAn() };
    m.CLR.push(s);
    this.L.push(this.planter(s));
    this.st.ouvertes++;
    memoireDePlanete.sale = 1;
  }

  planter(s) {
    const p = depuisTroisNombres(s.q),
      al = hasardSeme((s.q[0] * 7919 + s.q[1] * 104729 + s.q[2] * 31) | 0),
      o = { s, p, h: Sphere.capAuHasard(p), F: [], R: [], B: [] },
      mettre = (T, n, r, d) => {
        for (let i = 0; i < n; i++) {
          const q = Sphere.decaler(p, r * Math.sqrt((i + 0.4) / n), i * 2.4 + al() * 0.6, new V3());
          if (Clairieres.libre(q, d)) T.push({ p: q, h: Sphere.capAuHasard(q), s: 0.75 + 0.5 * al(), ph: al() * 9, d: al() });
        }
      };
    mettre(o.F, 26, 0.034, 0.012);
    mettre(o.R, 11, 0.032, 0.013);
    mettre(o.B, 5, 0.026, 0.02);
    return o;
  }

  static age(o) {
    return souAn() - o.s.a;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !foretsEnMarche.pose) return;
    if (!this.ok) {
      if ((this.t -= dt) <= 0) this.poser();
      return;
    }
    if ((this.tp -= dt) > 0) return;
    this.tp = 3;
    for (const o of this.L) {
      const a = Clairieres.age(o);
      if (a >= 7) this.refermer(o);
      else if (
        a < 2.6 &&
        ecosysteme.si === 1 &&
        o.p.dot(contemplation.vc) > 0.95 &&
        !Planete.pleut(o.p) &&
        o.p.dot(directionDuSoleil) > 0.2
      ) {
        if (contemplation.bf.length < MAXBF - 2 && contemplation.bf.filter(b => Sphere.distance(b.p, o.p) < 0.05).length < 3) {
          const p = Sphere.decaler(o.p, rnd(0.005, 0.025), rnd(0, TAU), new V3());
          contemplation.bf.push({
            p,
            h: Sphere.capAuHasard(p),
            t: 0,
            life: 40,
            ph: rnd(0, 9),
            c: pick(['#ffb3d6', '#ff9a3c', '#fff1a8', '#9fd0ff']),
            k: 1
          });
          this.st.papillons++;
        }
      }
    }
    if (this.L.some(o => o.fini)) {
      this.L = this.L.filter(o => !o.fini);
      memoireDePlanete.m.CLR = this.L.map(o => o.s);
      memoireDePlanete.sale = 1;
    }
  }

  /* les plus grands des jeunes arbres prennent la place */
  refermer(o) {
    o.fini = 1;
    this.st.refermees++;
    for (const b of o.B.slice(0, 2)) {
      if (arbres.length >= MAXT || !Clairieres.libre(b.p, 0.024)) continue;
      ajouterRessource(arbres, MAXT, b.p.clone(), 0.7);
      const t = arbres[arbres.length - 1];
      t.sap = true;
      t.age = 0;
    }
  }

  dessiner(rdt, now) {
    for (const m of clAll) m.count = 0;
    if (!this.ok || relief.play || positionDeVue.d > 20) return;
    const s = ecosysteme.si + ecosysteme.f,
      vert = Sphere.adoucir(0.15, 0.7, s) * (1 - Sphere.adoucir(2.5, 2.95, s)),
      fl = Sphere.adoucir(0.75, 1.15, s) * (1 - Sphere.adoucir(2.05, 2.4, s)),
      gr = Sphere.adoucir(1.8, 2.3, s) * (1 - Sphere.adoucir(2.7, 2.95, s)),
      au = Sphere.adoucir(2.1, 2.5, s);
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.88 || Regard.estCache(o.p)) continue;
      const a = Clairieres.age(o),
        nei = Planete.estEnneige(o.p) ? 1 : 0,
        kF = Sphere.adoucir(-0.1, 0.4, a) * (1 - Sphere.adoucir(2.4, 4.4, a)) * vert,
        kR = Sphere.adoucir(1.4, 3, a) * (1 - 0.6 * Sphere.adoucir(5, 7, a)),
        kB = Sphere.adoucir(1.8, 7, a);
      if (kF > 0.04)
        for (const f of o.F) {
          Dessin.repereEn(
            f.p,
            f.h,
            Planete.rayonDuSol(f.p) - 0.004,
            f.s * kF,
            0.09 * leVent * Math.sin(now * 1.6 + f.ph),
            0.05 * leVent * Math.sin(now * 1.1 + f.ph)
          );
          Dessin.ajouter(clE, _zM, _souK.set('#ffffff').lerp(_clC.set('#c9905a'), au));
          const k = clamp(fl * 1.4 - 0.4 * f.d, 0, 1);
          if (k > 0.04) {
            _clM.copy(_zM).scale(_zS.set(k, 0.6 + 0.4 * k, k));
            Dessin.ajouter(clF, _clM);
          } else if (gr > 0.1) {
            /* après la fleur, le duvet */
            _clM.copy(_zM).scale(_zS.setScalar(gr));
            Dessin.ajouter(clD, _clM);
            if (positionDeVue.d < 15 && Math.random() < rdt * 0.05 * (0.3 + leVent))
              lancerParticule(
                0,
                _clP.copy(f.p).multiplyScalar(Planete.rayonDuSol(f.p) + 0.2),
                f.p,
                0.12 * leVent,
                0.03,
                4,
                0.01,
                '#ffffff',
                0
              );
          }
        }
      if (kR > 0.04)
        for (const f of o.R) {
          Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.004, f.s * kR, 0.03 * leVent * Math.sin(now * 1.2 + f.ph));
          Dessin.ajouter(
            f.d < 0.5 ? clR : clG,
            _zM,
            _souK
              .set('#ffffff')
              .lerp(_clC.set(f.d < 0.5 ? '#c2603a' : '#d09a50'), Math.max(au, 1 - Math.max(vert, s > 2 ? 1 : 0)) * 0.8)
              .lerp(_snowC, nei * 0.5)
          );
        }
      for (const f of o.B) {
        const k = kB * f.s;
        if (k < 0.05) continue;
        Dessin.repereEn(
          f.p,
          f.h,
          Planete.rayonDuSol(f.p) - 0.006,
          0.25 + 1.0 * k,
          0.05 * leVent * Math.sin(now * 1.1 + f.ph),
          0.03 * Math.sin(f.ph * 7)
        );
        Dessin.ajouter(clT, _zM);
        if (vert > 0.05) {
          _clM.copy(_zM).scale(_zS.set(0.6 + 0.4 * vert, 0.8 + 0.2 * vert, 0.6 + 0.4 * vert));
          Dessin.ajouter(clH, _clM, _souK.set('#8fce52').lerp(_clC.set('#f0c93a'), au));
        }
      }
    }
    for (const m of clAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.ok || positionDeVue.d > 18) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.955) continue;
      const a = Clairieres.age(o);
      L.push({
        k: 'clairiere',
        p: o.p,
        o,
        t:
          a < 1
            ? 'Un arbre manque. La lumière descend jusqu’en bas'
            : a < 2.6
              ? 'Une clairière. Les épilobes sont arrivés les premiers'
              : a < 4.5
                ? 'Les ronces ont pris la clairière. Dessous, de jeunes bouleaux attendent'
                : 'La clairière se referme. Dans deux ans on ne saura plus'
      });
    }
  }
}
const clairieres = new Clairieres();
const CLN = 6,
  _clM = new THREE.Matrix4(),
  _clP = new V3(),
  _clC = new THREE.Color();
const clE = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0022, 0.0034, 0.17, 4), '#7d8a3c', Forme.place(0, 0.085, 0)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          y = 0.025 + i * 0.0115;
        return [
          Forme.sphere(0.016, 5, 3),
          i % 2 ? '#5f9a3e' : '#6fae48',
          Forme.place(0.014 * Math.cos(a), y, 0.014 * Math.sin(a), 1.25, 0.12, 0.34, 0, -a, 0.45)
        ];
      })
    ]),
    CLN * 26
  ),
  clF = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 13 }, (_, i) => {
        const a = i * 2.4,
          y = 0.115 + i * 0.0075,
          r = 0.0125 * (1 - i / 17);
        return [
          Forme.sphere(0.0088 * (1 - i / 22), 6, 4),
          i > 9 ? '#b0397c' : i % 2 ? '#e25fa6' : '#ee7ab6',
          Forme.place(r * Math.cos(a), y, r * Math.sin(a), 1, 0.7, 1)
        ];
      })
    ),
    CLN * 26
  ),
  clD = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => [
        Forme.sphere(0.0085, 5, 4),
        '#fbf6ee',
        Forme.place(0.009 * Math.cos(i * 2.4), 0.12 + i * 0.012, 0.009 * Math.sin(i * 2.4), 1, 0.9, 1)
      ])
    ),
    CLN * 26
  ),
  /* la ronce : des arceaux ; la fougère : une couronne */
  clR = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1.3, 2.7, 3.9, 5.2].flatMap(a => {
        const c = Math.cos(a),
          s = Math.sin(a),
          A = Forme.point(0, 0, 0),
          B = Forme.point(0.03 * c, 0.055, 0.03 * s),
          D = Forme.point(0.075 * c, 0.045, 0.075 * s),
          E = Forme.point(0.105 * c, 0.004, 0.105 * s);
        return [
          Forme.branche(A, B, 0.0032, 0.0028, '#8a4a50'),
          Forme.branche(B, D, 0.0028, 0.0022, '#8a4a50'),
          Forme.branche(D, E, 0.0022, 0.0012, '#8a4a50'),
          ...[B, D, Forme.point(0.052 * c, 0.056, 0.052 * s), Forme.point(0.092 * c, 0.03, 0.092 * s)].map((p, i) => [
            Forme.sphere(0.0155, 6, 4),
            i % 2 ? '#4f8a3a' : '#5d9a44',
            Forme.place(p.x + 0.006 * s, p.y + 0.006, p.z - 0.006 * c, 1, 0.38, 0.8, 0.2 * i, a, 0.2)
          ]),
          [Forme.sphere(0.0055, 5, 4), '#3a2348', Forme.place(D.x, D.y - 0.006, D.z)]
        ];
      })
    ),
    CLN * 11,
    0.004
  ),
  clG = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 8 }, (_, i) => {
        const a = i * 0.785 + 0.2 * (i % 2),
          c = Math.cos(a),
          s = Math.sin(a);
        return [0, 1, 2].map(j => [
          Forme.sphere(0.026 - 0.005 * j, 5, 3),
          j % 2 ? '#6fb04a' : '#5f9f40',
          Forme.place(
            c * (0.024 + j * 0.027),
            0.034 + 0.022 * j - 0.011 * j * j,
            s * (0.024 + j * 0.027),
            0.95,
            0.1,
            0.5,
            0,
            -a,
            [0.75, 0.25, -0.4][j]
          )
        ]);
      }).flat()
    ),
    CLN * 11
  ),
  clT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.006, 0.0105, 0.34, 7), '#ece6da', Forme.place(0, 0.17, 0)],
      ...[0.05, 0.11, 0.16, 0.23].map((y, i) => [
        Forme.boite(0.009, 0.0035, 0.004),
        '#3d3833',
        Forme.place(0.0075 * Math.cos(i * 2.4), y, 0.0075 * Math.sin(i * 2.4), 1, 1, 1, 0, -i * 2.4 + 1.57, 0)
      ]),
      ...[0, 1, 2, 3, 4].map(i =>
        Forme.branche(
          Forme.point(0, 0.16 + 0.035 * i, 0),
          Forme.point(0.06 * Math.cos(i * 2.4), 0.225 + 0.035 * i, 0.06 * Math.sin(i * 2.4)),
          0.0034,
          0.0014,
          '#8d7f74'
        )
      )
    ]),
    CLN * 5,
    0.005
  ),
  clH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.056, 8, 6), '#ffffff', Forme.place(0, 0.3, 0, 1, 1.35, 1)],
      [Forme.sphere(0.04, 7, 5), '#e9f0dc', Forme.place(0.034, 0.25, 0.014, 1, 1.05, 1)],
      [Forme.sphere(0.038, 7, 5), '#f3f7e8', Forme.place(-0.032, 0.265, -0.016, 1, 1.05, 1)]
    ]),
    CLN * 5,
    0.006
  ),
  clAll = [clE, clF, clD, clR, clG, clT, clH];
Z2M.push(clE, clF, clD, clG);
clairieres.brancher();
