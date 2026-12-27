/* ================= v412 : ce que laisse une baleine =================
   Des années après, elle est encore là. D'abord les côtes, blanches, plantées dans la vase comme les couples d'un bateau. Puis des anémones dessus, des galathées dedans, des étoiles aux longs bras.
   Puis on ne distingue plus l'os du corail. Quand un jardin finit, son squelette rejoint les autres, et la planète s'en souvient d'une visite à l'autre. */
class AnciennesBaleines extends Systeme {
  on = 1;
  essai = 13;
  L = null;
  st = { nouvelles: 0 };

  constructor() {
    super('BAL');
  }

  recommencer() {
    this.L = null;
    this.essai = 13;
    this.st.nouvelles = 0;
  }

  static an() {
    return ecosysteme.year + ArbreParArbre.saison() / 4;
  }

  peupler() {
    const m = memoireDePlanete.m,
      S = m.OSB || (m.OSB = []);
    if (!S.length) {
      /* la première est tombée bien avant nous */
      const p = SousLesVagues.meilleur(600, 412, (q, h) => {
        if (h > -0.05 || h < -0.08) return 0;
        for (const x of [remonteesDEauFroide.c, montsSousMarins.c, grandsFonds.F && grandsFonds.F.p, ...ocean.sm.map(f => f.p)])
          if (x && Sphere.distance(x, q) < 0.16) return 0;
        let s = 1;
        for (let j = 0; j < 6; j++) s -= Math.abs(Planete.altitude(Sphere.decaler(q, 0.04, j * 1.047, _obA)) - h) * 8;
        return Math.max(0, s);
      });
      if (!p) return;
      S.push({ q: enTroisNombres(p), h: enTroisNombres(Sphere.capTire(p, () => 0.42)), a: +(AnciennesBaleines.an() - 4.2).toFixed(2) });
      memoireDePlanete.sale = 1;
    }
    this.L = S.map((s, i) => this.reveiller(s, i));
  }

  reveiller(s, i) {
    const p = depuisTroisNombres(s.q),
      h = depuisTroisNombres(s.h),
      o = { s, i, p, h, r: dpSol(p) };
    SousLesVagues.degager(p, 0.058);
    o.G = Array.from({ length: OBN.galathees }, (_, j) => ({ j, c: j % 2 ? 1 : -1, z: -0.2 + 0.09 * j, u: j, t: 2 + j, sort: 0 }));
    return o;
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on || !memoireDePlanete.on || !memoireDePlanete.m) return;
    if (!this.L) {
      if (this.monTour(dt)) {
        this.essai = 13;
        this.peupler();
      }
      return;
    }
    /* un jardin s'achève : ses os restent */
    const F = grandsFonds.F;
    if (F && F.st === 'jardin' && F.t > 300 && !F.garde && F.p) {
      F.garde = 1;
      const S = memoireDePlanete.m.OSB;
      if (!this.L.some(o => Sphere.distance(o.p, F.p) < 0.08)) {
        const p = Sphere.decaler(F.p, 0.075, 2, new V3());
        if (estEnEauProfonde(p)) {
          S.push({ q: enTroisNombres(p), h: enTroisNombres(Sphere.capTire(p, () => 0.8)), a: +AnciennesBaleines.an().toFixed(2) });
          /* trois au plus : la plus vieille est devenue le fond lui-même */
          if (S.length > 3) S.shift();
          this.L = S.map((s, i) => this.reveiller(s, i));
          memoireDePlanete.sale = 1;
          this.st.nouvelles++;
        }
      }
    }
    for (const o of this.L) {
      if (!Regard.estAutour(o.p, 0.3)) continue;
      for (const g of o.G) {
        g.t -= dt;
        if (g.t <= 0) {
          g.sort = g.sort ? 0 : 1;
          g.t = g.sort ? rnd(4, 9) : rnd(3, 7);
        }
        g.u += (g.sort - g.u) * Math.min(1, dt * (g.sort ? 0.8 : 5));
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of obTous) m.count = 0;
    if (!this.L) return;
    for (const o of this.L) {
      if (!SousLesVagues.vu(o.p, 0.4) || (plongee.k < 0.2 && Dessin.auLoin(15.5, distanceDeLaMer()))) continue;
      const a = AnciennesBaleines.an() - o.s.a,
        /* les os blanchissent, puis disparaissent sous la vie */
        vie = adoucirEntre(0.4, 3.5, a),
        foule = adoucirEntre(2.5, 7, a),
        enfonce = 0.05 * adoucirEntre(1, 9, a);
      Dessin.repereEn(o.p, o.h, o.r - enfonce, SousLesVagues.recul(o.p, o.r, 0.1), 0, 0.05);
      _obM.copy(_zM);
      Dessin.ajouter(obOs, _obM, _obK.set('#ffffff').lerp(_obV, foule * 0.85));
      for (let j = 0; j < OBN.fleurs; j++) {
        /* une anémone sur chaque côte, puis sur chaque vertèbre */
        const k = clamp(vie * OBN.fleurs * 1.1 - j, 0, 1);
        if (k <= 0) continue;
        const c = j % 3 ? (j % 2 ? 1 : -1) : 0,
          z = -0.32 + 0.6 * ((j * 0.618) % 1),
          w = 0.12 * Math.cos(z * 2.4),
          y = c ? 0.05 + 0.1 * ((j * 0.7549) % 1) : 0.02;
        Dessin.attacher(
          _obN,
          _obM,
          c * w * 1.05 * Math.sin((y / 0.19) * 2.5 + 0.15),
          c ? y : 0.026,
          z,
          0.1 * Math.sin(now * 0.6 + j),
          j,
          -c * 1.1
        );
        _obN.scale(_obA.setScalar(k * (0.75 + 0.5 * ((j * 0.37) % 1)) * (1 + 0.05 * Math.sin(now * 0.9 + j * 2))));
        Dessin.ajouter(j % 4 === 1 ? obEponge : obAnemone, _obN, _obK.set(['#f4b0c0', '#ffd8a0', '#f2f2ea', '#d89ae0'][j % 4]));
      }
      if (vie > 0.3)
        for (const g of o.G) {
          const x = g.c * (0.03 + 0.045 * g.u);
          Dessin.attacher(
            _obN,
            _obM,
            x,
            enfonce + 0.006 + 0.002 * Math.abs(Math.sin(now * 8 * g.u + g.j)),
            g.z,
            0,
            g.c * (Math.PI / 2 - 0.3 * Math.sin(now * 0.5 + g.j)),
            0
          );
          Dessin.ajouter(obGalathee, _obN);
        }
      if (foule > 0.1)
        for (let j = 0; j < 4; j++) {
          Dessin.attacher(
            _obN,
            _obM,
            0.1 * (j % 2 ? 1 : -1) * (0.6 + 0.2 * j),
            0.004 + enfonce,
            -0.28 + 0.18 * j,
            0,
            j + 0.1 * Math.sin(now * 0.2 + j),
            0
          );
          _obN.scale(_obA.setScalar(foule * (0.8 + 0.12 * j)));
          Dessin.ajouter(obOphiure, _obN);
        }
    }
  }

  raconter(L) {
    if (!this.L || plongee.k < 0.4) return;
    for (const o of this.L)
      if (Regard.estAutour(o.p, 0.12)) {
        const n = Math.max(0, Math.floor(AnciennesBaleines.an() - o.s.a));
        L.push({
          k: 'lieu',
          p: o.p,
          o,
          t:
            n < 1
              ? 'Les os d’une baleine. La fête est finie, la maison reste'
              : `Une baleine s’est couchée ici il y a ${n} an${n > 1 ? 's' : ''}. ${n > 5 ? 'On ne sait plus où finit l’os, où commence le jardin' : 'Elle nourrit encore'}`
        });
      }
  }
}
const anciennesBaleines = new AnciennesBaleines();
const OBN = SUR_TELEPHONE ? { fleurs: 16, galathees: 4 } : { fleurs: 28, galathees: 6 };
const _obA = new V3(),
  _obM = new THREE.Matrix4(),
  _obN = new THREE.Matrix4(),
  _obK = new THREE.Color(),
  _obV = new THREE.Color('#9fb0a0');
const obOs = Forme.enNombreAvecContour(
    Forme.assembler([
      ...Array.from({ length: 12 }, (_, i) => [
        Forme.sphere(0.02, 8, 6),
        i % 2 ? '#f2ead6' : '#e6dcc4',
        Forme.place(0, 0.012, 0.24 - i * 0.055, 1 - 0.05 * Math.max(0, i - 6), 0.9 - 0.05 * Math.max(0, i - 6), 1)
      ]),
      ...Array.from({ length: 7 }, (_, i) =>
        [1, -1].flatMap(k => {
          const z = 0.2 - i * 0.062,
            w = 0.125 * Math.cos(z * 2.4),
            h = 0.19 * (1 - 0.06 * Math.abs(i - 2)) * (i === 3 && k > 0 ? 0.45 : 1),
            p = u => Forme.point(k * w * Math.sin(u * 2.5 + 0.15), 0.008 + h * u, z - 0.03 * u);
          return [0, 1, 2, 3].map(j => Forme.branche(p(j / 4), p((j + 1) / 4), 0.0075 - 0.0011 * j, 0.0064 - 0.0011 * j, '#f2ead6'));
        })
      ).flat(),
      /* le crâne, long comme une barque renversée */
      [Forme.sphere(0.07, 11, 8), '#efe6d0', Forme.place(0, 0.035, 0.34, 1, 0.65, 0.95)],
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.05, 0.03, 0.36), Forme.point(k * 0.062, 0.02, 0.5), 0.016, 0.012, '#f2ead6'),
        Forme.branche(Forme.point(k * 0.062, 0.02, 0.5), Forme.point(k * 0.008, 0.014, 0.62), 0.012, 0.007, '#e6dcc4'),
        [Forme.sphere(0.02, 8, 6), '#4c4a5c', Forme.place(k * 0.052, 0.045, 0.345, 0.5, 0.8, 1)]
      ]),
      Forme.branche(Forme.point(0, 0.055, 0.38), Forme.point(0, 0.026, 0.6), 0.018, 0.007, '#efe6d0')
    ]),
    3,
    0.0035
  ),
  obAnemone = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.0065, 0.014, 8), '#ffffff', Forme.place(0, 0.007, 0)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = (i * TAU) / 9;
        return Forme.branche(
          Forme.point(0.006 * Math.sin(a), 0.013, 0.006 * Math.cos(a)),
          Forme.point(0.016 * Math.sin(a), 0.026 - 0.004 * (i % 2), 0.016 * Math.cos(a)),
          0.0019,
          0.0008,
          i % 2 ? '#ffffff' : '#fff0e0'
        );
      })
    ]),
    OBN.fleurs * 3
  ),
  obEponge = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.012, 0.006, 0.028, 8), '#ffffff', Forme.place(0, 0.014, 0)],
      [Forme.cylindre(0.0085, 0.0085, 0.002, 8), '#7a6a72', Forme.place(0, 0.0275, 0)]
    ]),
    OBN.fleurs * 3
  ),
  obGalathee = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.008, 8, 6), '#f0ece4', Forme.place(0, 0.004, 0, 0.8, 0.55, 1.25)],
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.004, 0.004, 0.008), Forme.point(k * 0.011, 0.007, 0.022), 0.0016, 0.0014, '#f6f2ea'),
        Forme.branche(Forme.point(k * 0.011, 0.007, 0.022), Forme.point(k * 0.006, 0.008, 0.034), 0.0022, 0.0008, '#ffffff'),
        ...[0, 1, 2].map(i =>
          Forme.branche(
            Forme.point(k * 0.005, 0.004, 0.003 - 0.005 * i),
            Forme.point(k * 0.015, -0.002, 0.004 - 0.008 * i),
            0.0011,
            0.0006,
            '#e6e0d4'
          )
        ),
        [Forme.sphere(0.0013, 5, 4), '#d86a5a', Forme.place(k * 0.0026, 0.0072, 0.0088)]
      ])
    ]),
    3 * OBN.galathees
  ),
  obOphiure = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0085, 8, 5), '#e0784a', Forme.place(0, 0.003, 0, 1, 0.45, 1)],
      ...Array.from({ length: 5 }, (_, i) => {
        const p = u => {
          const a = (i * TAU) / 5 + 0.55 * Math.sin(u * 3 + i);
          return Forme.point((0.006 + 0.046 * u) * Math.sin(a), 0.0025 + 0.004 * Math.sin(u * 3), (0.006 + 0.046 * u) * Math.cos(a));
        };
        return [0, 1, 2, 3].map(j =>
          Forme.branche(p(j / 4), p((j + 1) / 4), 0.0026 - 0.0005 * j, 0.0022 - 0.0005 * j, j % 2 ? '#f0a070' : '#e0784a')
        );
      }).flat()
    ]),
    12
  );
const obTous = [obOs, obAnemone, obEponge, obGalathee, obOphiure];
Z2M.push(obAnemone, obEponge, obGalathee, obOphiure);
anciennesBaleines.brancher();
