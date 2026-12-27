/* ================= v400 : les gestes qui se transmettent =================
   Un jour, une jeune macaque a trempé une racine pleine de terre dans la source, et l'a trouvée meilleure. Ses voisines l'ont regardée faire. L'une a essayé, puis son petit, puis presque tous.
   L'hiver, quelqu'un a roulé une boule de neige, sans raison. Ce geste-là aussi a plu. La planète se souvient de qui sait quoi, d'une année à l'autre. */
class GestesAppris extends Systeme {
  on = 1;
  t = 18;
  st = { laves: 0, regards: 0, appris: 0, boules: 0 };

  constructor() {
    super('GAP');
  }

  recommencer() {
    this.t = 18;
    for (const k in this.st) this.st[k] = 0;
  }

  /* ce que chacun sait déjà, entre 0 et 1 : {lave:[…], boule:[…]} */
  static savoir(g) {
    const m = memoireDePlanete.m;
    if (!m) return null;
    m.GA = m.GA || { lave: [1], boule: [0, 1] };
    return m.GA[g];
  }

  static sait(g, m) {
    const S = GestesAppris.savoir(g);
    return S ? S[m.i] || 0 : 0;
  }

  static combien(g) {
    return (GestesAppris.savoir(g) || []).filter(x => x >= 1).length;
  }

  vivre(dt) {
    const K = natureDesPays.K,
      S = natureDesPays.S;
    if (relief.play || !S || !K || !K.length || (this.t -= dt) > 0) return;
    this.t = 5;
    if (Horloge.faitNuit(S.c) || !memoireDePlanete.m || S.c.dot(contemplation.vc) < 0.8 || K.some(m => m.gap && m.gap.g)) return;
    const neige = ecosysteme.snow > 0.35 || Planete.estEnneige(S.c),
      g = neige ? 'boule' : 'lave',
      L = K.filter(m => m.st === 'terre' && !m.gap && GestesAppris.sait(g, m) >= 1);
    if (!L.length) return;
    const m = pick(L);
    let a = m.a;
    /* une place libre au bord de l'eau */
    for (let i = 0; i < 6 && K.some(o => o !== m && Sphere.distance(o.p, Sphere.decaler(S.c, 0.0415, a, _gaA)) < 0.017); i++) a += 0.7;
    const q =
      g === 'lave'
        ? Sphere.decaler(S.c, 0.0415, a, new V3())
        : Sphere.placeLibre(
            S.c,
            0.095,
            S.ok,
            K.map(o => o.p),
            0.02
          );
    if (!q) return;
    const r =
      g === 'lave'
        ? Sphere.placeLibre(
            S.c,
            0.1,
            S.ok,
            K.map(o => o.p),
            0.014
          ) || q
        : q;
    m.gap = { g, et: 'va', q: r, bord: q, t: 0, r: 0 };
    m.tg = null;
    /* deux voisines viennent voir */
    K.filter(o => o !== m && o.st === 'terre' && !o.gap)
      .sort((x, y) => GestesAppris.sait(g, x) - GestesAppris.sait(g, y) || Sphere.distance(x.p, q) - Sphere.distance(y.p, q))
      .slice(0, 2)
      .forEach((o, i) => {
        const v =
          g === 'lave'
            ? Sphere.decaler(S.c, 0.056 + 0.004 * i, a + (i ? 0.42 : -0.42), new V3())
            : Sphere.decaler(q, 0.023, 1.2 + i * 2, new V3());
        if (S.ok(v)) o.gap = { voir: m, geste: g, et: 'va', q: v, t: 0 };
      });
  }

  /* un instant de ce geste ; faux quand c'est fini */
  tenir(m, dt) {
    const c = m.gap,
      S = natureDesPays.S;
    c.t += dt;
    m.t = Math.max(m.t, 1);
    m.e = 0;
    const fin = () => {
      m.gap = null;
      m.t = rnd(3, 8);
      return false;
    };
    if (Horloge.faitNuit(m.p) || c.t > 45) return fin();
    const va = q => Animal.allerA(m, q, 0.017, dt, 4, c.et === 'porte' ? undefined : S.ok) || Sphere.distance(m.p, q) < 0.007 || c.t > 14,
      face = p => {
        _gaB.copy(p).addScaledVector(m.p, -m.p.dot(p)).normalize();
        m.h
          .lerp(_gaB, Math.min(1, dt * 4))
          .addScaledVector(m.p, -m.h.dot(m.p))
          .normalize();
      },
      passe = e => {
        c.et = e;
        c.t = 0;
        m.moving = 0;
      };
    if (c.voir) {
      const o = c.voir;
      if (c.et === 'va') {
        if (va(c.q)) passe('regarde');
        return true;
      }
      face(o.p);
      if (o.gap) return true;
      if (c.t > 3) this.apprendre(c.geste, m);
      return fin();
    }
    if (c.et === 'va') {
      if (va(c.q)) passe(c.g === 'lave' ? 'prend' : 'roule');
      return true;
    }
    m.e = 1;
    if (c.et === 'prend') {
      c.r = Math.min(1, c.t / 1.5);
      if (c.t > 2) passe('porte');
    } else if (c.et === 'porte') {
      m.e = 0;
      if (va(c.bord)) passe('lave');
    } else if (c.et === 'lave') {
      face(S.c);
      if (c.t > 8) {
        this.st.laves++;
        passe('mange');
      }
    } else if (c.et === 'mange') {
      c.r = 1 - 0.75 * Math.min(1, c.t / 7);
      if (c.t > 7) return fin();
    } else if (c.et === 'roule') {
      /* la boule grossit, puis on la garde contre soi, sans savoir pourquoi */
      c.r = Math.min(1, c.t / 9);
      m.e = c.t < 9 ? 1 : 0;
      if (c.t > 20) {
        this.st.boules++;
        return fin();
      }
    }
    return true;
  }

  apprendre(g, m) {
    const S = GestesAppris.savoir(g);
    if (!S) return;
    this.st.regards++;
    const a = S[m.i] || 0;
    if (a >= 1) return;
    /* les jeunes apprennent plus vite que les vieux */
    S[m.i] = Math.min(1, +(a + (m.i < 2 ? 0.7 : 0.4)).toFixed(2));
    for (let i = 0; i < S.length; i++) S[i] = S[i] || 0;
    if (S[m.i] >= 1) this.st.appris++;
    memoireDePlanete.sale = 1;
  }

  dessiner(rdt, now) {
    for (const m of gapTous) m.count = 0;
    const K = natureDesPays.K,
      S = natureDesPays.S;
    if (!S || !K || relief.play || positionDeVue.d > 18 || !Regard.estAutour(S.c, 0.4)) return;
    for (const m of K) {
      const c = m.gap;
      if (!c || c.voir || c.et === 'va' || c.r < 0.05) continue;
      const y = Planete.rayonDuSol(m.vp),
        s = m.sc * 1.15;
      Dessin.repereEn(m.vp, m.h, y, s);
      _gaM.copy(_zM);
      if (c.g === 'lave') {
        const lave = c.et === 'lave',
          mange = c.et === 'mange';
        Dessin.attacher(
          _gaN,
          _gaM,
          0,
          mange ? 0.107 : lave ? 0.034 + 0.012 * Math.sin(now * 8) : 0.05,
          mange ? 0.062 : lave ? 0.105 : 0.085,
          lave ? 0.5 * Math.sin(now * 8) : 0,
          0,
          1.3
        );
        _gaN.scale(_gaA.setScalar(1.45 * c.r));
        Dessin.ajouter(c.et === 'prend' || c.et === 'porte' ? gapTerre : gapRacine, _gaN);
        if (lave) {
          const u = (now * 0.9) % 1;
          Dessin.attacher(_gaN, _gaM, 0, 0.05, 0.11);
          _gaN.scale(_gaA.set(0.4 + u, 1 - u, 0.4 + u));
          Dessin.ajouter(gapRond, _gaN);
        }
      } else {
        Dessin.attacher(_gaN, _gaM, 0, 0.014 + 0.026 * c.r, 0.075 + 0.02 * c.r, c.t < 9 ? now * 2.4 : 0);
        _gaN.scale(_gaA.setScalar(0.35 + 0.65 * c.r));
        Dessin.ajouter(gapBoule, _gaN);
      }
    }
  }

  raconter(L) {
    const K = natureDesPays.K;
    if (!K || !natureDesPays.S || !Regard.estAutour(natureDesPays.S.c, 0.3)) return;
    for (const m of K) {
      const c = m.gap;
      if (!c || c.et === 'va') continue;
      const n = GestesAppris.combien(c.g || c.geste);
      L.push({
        k: 'lieu',
        p: m.p,
        o: m,
        t: c.voir
          ? 'Regarde comment elle fait'
          : c.g === 'boule'
            ? 'Un macaque roule une boule de neige. Personne n’a jamais su pourquoi'
            : c.et === 'mange'
              ? 'La racine lavée a meilleur goût'
              : n > 3
                ? 'Ils lavent leurs racines, maintenant. Une seule avait commencé'
                : 'Une macaque lave sa racine avant de la manger. Les autres regardent'
      });
    }
  }
}
const gestesAppris = new GestesAppris();
const _gaA = new V3(),
  _gaB = new V3(),
  _gaM = new THREE.Matrix4(),
  _gaN = new THREE.Matrix4();
const gapLaRacine = (a, b) =>
  Forme.assembler([
    Carrures.tube(
      [
        [new V3(0, -0.026, 0), 0.0015, b],
        [new V3(0.001, -0.017, 0), 0.0085, a],
        [new V3(0, -0.003, 0.001), 0.0135, a],
        [new V3(-0.001, 0.011, 0), 0.0105, a],
        [new V3(0, 0.022, 0), 0.002, b]
      ],
      8,
      4
    ),
    ...[0, 1, 2].map(i => [
      Forme.sphere(0.0026, 5, 4),
      b,
      Forme.place(Math.cos(i * 2.2) * 0.0115, -0.008 + i * 0.007, Math.sin(i * 2.2) * 0.0115)
    ])
  ]);
const gapTerre = Forme.enNombreAvecContour(gapLaRacine('#6d4a34', '#49301f'), 3, 0.002),
  gapRacine = Forme.enNombreAvecContour(gapLaRacine('#d8607c', '#f0b070'), 3, 0.002),
  gapBoule = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 11, 8), '#ffffff', Forme.place(0, 0, 0)],
      [Forme.sphere(0.018, 8, 6), '#eef6ff', Forme.place(0.018, 0.008, 0.006)],
      [Forme.sphere(0.016, 8, 6), '#f6fbff', Forme.place(-0.016, -0.008, 0.012)]
    ]),
    2,
    0.0025
  ),
  gapRond = Forme.enNombre(
    Forme.assembler([[new THREE.TorusGeometry(0.03, 0.0022, 4, 18), '#ffffff', Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2)]]),
    2
  );
const gapTous = [gapTerre, gapRacine, gapBoule, gapRond];
Z2M.push(gapRond);
gestesAppris.brancher();
