/* ================= v343 : la vie d'une souche =================
   Un arbre coupé par le vent laisse une souche, et la souche devient une maison. Au printemps elle repousse un peu ; l'été un lézard s'y chauffe et les fourmis y font leur route ;
   l'automne un mulot y casse ses noisettes, les coccinelles se serrent sous l'écorce ; l'hiver quelqu'un dort au pied, sous un tas de feuilles qui respire. */
class VieDeSouche extends Systeme {
  L = [];
  ok = 0;
  t = 3;
  st = { lezard: 0, mulot: 0, fuites: 0, coccinelles: 0 };

  constructor() {
    super('VSO');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.t = 3;
    for (const k in this.st) this.st[k] = 0;
  }

  /* les mêmes souches d'une visite à l'autre */
  poser() {
    const m = memoireDePlanete.m,
      S = m.SCH || (m.SCH = []);
    for (let i = S.length; i < SCHN; i++) {
      const q = Sphere.chercherLieu(
        q =>
          souBon(q) &&
          Planete.bruitDeForet(q) > 0.05 &&
          !Planete.estTropRaide(q) &&
          S.every(o => Sphere.distance(depuisTroisNombres(o.q), q) > 0.35) &&
          !arbres.some(t => Sphere.distance(t.p, q) < 0.03) &&
          !rochers.some(r => Sphere.distance(r.p, q) < 0.035),
        120
      );
      if (!q) break;
      S.push({ q: enTroisNombres(q), h: enTroisNombres(Sphere.capAuHasard(q)), a: +(souAn() - rnd(0.2, 8)).toFixed(2) });
      memoireDePlanete.sale = 1;
    }
    this.L = S.map((s, i) => ({ s, i, p: depuisTroisNombres(s.q), h: depuisTroisNombres(s.h), lz: 0, mu: 0, co: 0, pe: 0, te: rnd(0, 9) }));
    this.ok = 1;
  }

  static age(o) {
    return Math.max(0, souAn() - o.s.a);
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !foretsEnMarche.pose) return;
    if (!this.ok) {
      if ((this.t -= dt) <= 0) this.poser();
      return;
    }
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.96) continue;
      const si = ecosysteme.si,
        el = o.p.dot(directionDuSoleil),
        pl = Planete.pleut(o.p),
        nei = Planete.estEnneige(o.p);
      o.te += dt;
      o.pe = Math.max(0, o.pe - dt);
      /* une grande bête passe : plus personne */
      if (!o.pe && (o.vt = (o.vt || 0) - dt) <= 0) {
        o.vt = 0.5;
        if ((o.lz > 0.5 || o.mu > 0.5) && this.passe(o)) this.effrayer(o);
      }
      const v = o.pe > 0 ? 3 : 0.45,
        lz = (si === 1 || (si === 0 && ecosysteme.f > 0.4)) && el > 0.35 && !pl && !o.pe,
        mu = si === 2 && el < 0.25 && el > -0.45 && !pl && !o.pe,
        co = si === 2 ? Sphere.adoucir(0.35, 0.9, ecosysteme.f) : si === 3 ? 1 : si === 0 ? 1 - Sphere.adoucir(0.1, 0.4, ecosysteme.f) : 0;
      if (lz && o.lz < 0.02) this.st.lezard++;
      if (mu && o.mu < 0.02) this.st.mulot++;
      o.lz = clamp(o.lz + (lz ? 1 : -1) * dt * v, 0, 1);
      o.mu = clamp(o.mu + (mu ? 1 : -1) * dt * v, 0, 1);
      if (co > 0.5 && o.co <= 0.5) this.st.coccinelles++;
      o.co += (co - o.co) * Math.min(1, dt * 0.3);
      o.nei = nei;
    }
  }

  passe(o) {
    for (const e of betes.toutesLesBetes()) if (e && e.p && e.moving && Sphere.distance(e.p, o.p) < 0.04) return true;
    return false;
  }

  effrayer(o) {
    o.pe = rnd(12, 25);
    this.st.fuites++;
  }

  toucher(p) {
    for (const o of this.L) if (Sphere.distance(o.p, p) < 0.02 && (o.lz > 0.3 || o.mu > 0.3)) this.effrayer(o);
  }

  /* un point de la souche, en morceaux de souche */
  static sur(o, x, z, out) {
    return souPt(o, x, z, out);
  }

  dessiner(rdt, now) {
    for (const m of schAll) m.count = 0;
    if (!this.ok || relief.play || Dessin.auLoin(23)) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.75 || Regard.estCache(o.p)) continue;
      const a = VieDeSouche.age(o),
        si = ecosysteme.si,
        nei = Planete.estEnneige(o.p) ? 1 : 0,
        vert = Sphere.adoucir(0.8, 4, a),
        creux = Sphere.adoucir(5, 11, a),
        g = Planete.rayonDuSol(o.p) - 0.01,
        ht = 1 - 0.45 * creux,
        haut = g + 0.092 * ht;
      Dessin.repereEn(o.p, o.h, g, 1, 0, 0, 0, ht);
      Dessin.ajouter(
        schB,
        _zM,
        _souK
          .set('#ffffff')
          .lerp(_soV, vert * 0.4)
          .lerp(_snowC, nei * 0.55)
      );
      if (vert > 0.05 && !nei) {
        Dessin.repereEn(o.p, o.h, g, 0.8 + 0.2 * vert, 0, 0, 0, ht * vert);
        Dessin.ajouter(schM, _zM);
      }
      /* les rejets du printemps, qui jaunissent puis tombent */
      const rj = nei
        ? 0
        : (1 - creux) *
          (si === 0 ? Sphere.adoucir(0.2, 0.8, ecosysteme.f) : si === 1 ? 1 : si === 2 ? 1 - Sphere.adoucir(0.4, 0.9, ecosysteme.f) : 0);
      if (rj > 0.05)
        for (const [x, z, y] of SCHR) {
          VieDeSouche.sur(o, x, z, _so2);
          Dessin.repereEn(_so2, o.h, g + 0.02, 0.9 * rj, 0.06 * leVent * Math.sin(now * 2 + y), 0, y);
          Dessin.ajouter(schR, _zM, _souK.set(si === 2 ? '#e8b050' : '#ffffff'));
        }
      Dessin.fondu = Dessin.presence(17);
      if (Dessin.fondu > 0) this.habitants(o, g, haut, now, si, nei);
      Dessin.fondu = Dessin.presence(23);
    }
    for (const m of schAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  habitants(o, g, haut, now, si, nei) {
    if (o.lz > 0.02) {
      /* il monte par le bord, et se pose au soleil ; de temps en temps il tourne la tête, il fait deux pompes */
      const k = Sphere.adoucir(0, 1, o.lz),
        po = Math.max(0, Math.sin(o.te * 0.45) - 0.86) * 7;
      VieDeSouche.sur(o, 0.07 * (1 - k) + 0.008, 0.012, _so2);
      Dessin.repereEn(
        _so2,
        o.h,
        haut - 0.07 * (1 - k) + 0.004 * po * Math.abs(Math.sin(now * 9)),
        0.95,
        -0.9 * (1 - k) * (k < 0.98 ? 1 : 0),
        0,
        0.5 + 0.35 * Math.round(Math.sin(o.te * 0.13) * 2)
      );
      Dessin.ajouter(schL, _zM, _souK.set('#ffffff'));
    }
    if (o.mu > 0.02) {
      const k = Sphere.adoucir(0, 1, o.mu),
        gr = Math.sin(o.te * 0.7) > -0.3;
      VieDeSouche.sur(o, -0.01 - 0.09 * (1 - k), 0, _so2);
      Dessin.repereEn(
        _so2,
        o.h,
        haut - 0.09 * (1 - k),
        1,
        gr ? -0.42 + 0.05 * Math.sin(now * 22) : 0,
        0,
        0.8 * Math.sin(Math.floor(o.te / 5) * 2.4)
      );
      Dessin.ajouter(schU, _zM);
    }
    if (si === 1 && o.p.dot(directionDuSoleil) > 0 && !Planete.pleut(o.p))
      for (let i = 0; i < 9; i++) {
        /* deux files sur la même route : celles qui montent, celles qui redescendent */
        const s = i % 2 ? 1 : -1,
          u = (((now * 0.05 * s + i / 9) % 1) + 1) % 1,
          y = Math.min(1, u * 1.8),
          r = u < 0.55 ? 0.069 - 0.007 * y : 0.062 - (u - 0.55) * 0.1;
        VieDeSouche.sur(o, Math.sin(2.3 + 0.05 * s) * r, Math.cos(2.3 + 0.05 * s) * r, _so2);
        Dessin.repereEn(_so2, o.h, g + 0.012 + (haut - g - 0.01) * y, 1, 0, 0, 2.3);
        Dessin.ajouter(schF, _zM);
      }
    if (o.co > 0.04)
      for (let i = 0; i < 11; i++) {
        const w = 0.5 + ((i * 0.618) % 1) * 0.75,
          y = 0.02 + ((i * 0.753) % 1) * 0.055,
          k = clamp(o.co * 1.4 - i * 0.04, 0, 1);
        if (k <= 0) continue;
        VieDeSouche.sur(o, Math.sin(w) * 0.068, Math.cos(w) * 0.068, _so2);
        Dessin.repereEn(_so2, o.h, g + y * (haut - g) * 11, 0.9 * k, 0, 0, w);
        Dessin.ajouter(schC, _zM);
      }
    if (si === 3) {
      const b = 1 + 0.035 * Math.sin(now * 0.9 + o.i);
      VieDeSouche.sur(o, -0.075, -0.035, _so2);
      Dessin.repereEn(_so2, o.h, Planete.rayonDuSol(_so2) - 0.004, 1, 0, 0, 0, b);
      Dessin.ajouter(schT, _zM, _souK.set('#ffffff').lerp(_snowC, nei * 0.7));
    }
  }

  raconter(L) {
    if (!this.ok) return;
    for (const o of this.L) {
      const a = VieDeSouche.age(o),
        si = ecosysteme.si;
      L.push({
        k: 'souche',
        p: o.p,
        o,
        t:
          o.lz > 0.5
            ? 'Sur la souche tiède, un lézard ne fait rien, avec application'
            : o.mu > 0.5
              ? 'Un mulot a choisi cette table pour ses noisettes'
              : si === 3
                ? 'Au pied de la souche, un tas de feuilles respire'
                : o.co > 0.5
                  ? 'Des coccinelles se serrent sous l’écorce, avant le froid'
                  : si === 0 && a < 8
                    ? 'La souche a encore de la sève : elle essaie de redevenir un arbre'
                    : a > 7
                      ? 'Une très vieille souche. Le milieu est déjà de la terre'
                      : 'Une souche. Quelqu’un y habite, toujours'
      });
    }
  }

  encombrer(O, vc, cv) {
    for (const o of this.L) if (o.p.dot(vc) >= cv) O.push({ p: o.p, r: 0.013, k: 'c', o });
  }
}
const vieDeSouche = new VieDeSouche();
const SCHN = SUR_TELEPHONE ? 6 : 8,
  SCHR = [
    [0.05, 0.05, 0.4],
    [-0.045, 0.055, 2],
    [0.068, -0.02, 4]
  ];
const schB = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.06, 0.072, 0.09, 11), '#7a5a40', Forme.place(0, 0.045, 0)],
    [Forme.cylindre(0.056, 0.056, 0.006, 11), '#d9b98a', Forme.place(0, 0.09, 0)],
    [Forme.cylindre(0.042, 0.042, 0.006, 11), '#b98f5e', Forme.place(0.002, 0.0912, 0.001)],
    [Forme.cylindre(0.037, 0.037, 0.006, 11), '#d6b483', Forme.place(0.002, 0.0922, 0.001)],
    [Forme.cylindre(0.022, 0.022, 0.006, 9), '#b98f5e', Forme.place(0.004, 0.0932, 0.002)],
    [Forme.cylindre(0.017, 0.017, 0.006, 9), '#cfa977', Forme.place(0.004, 0.0942, 0.002)],
    [Forme.cone(0.016, 0.05, 5), '#8a6748', Forme.place(-0.045, 0.1, -0.025, 1, 1, 0.5, 0.1, 0.6, 0.1)],
    ...[0.3, 1.5, 2.6, 3.9, 5.1].map((a, i) =>
      Forme.branche(
        Forme.point(Math.sin(a) * 0.045, 0.034, Math.cos(a) * 0.045),
        Forme.point(Math.sin(a) * (0.115 + 0.012 * (i % 3)), 0.002, Math.cos(a) * (0.115 + 0.012 * (i % 3))),
        0.024,
        0.007,
        '#6e5038'
      )
    )
  ]),
  SCHN,
  0.007
);
const schM = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [2.6, 0.03, 0.03],
      [3.2, 0.055, 0.034],
      [3.8, 0.025, 0.028],
      [4.3, 0.05, 0.022],
      [3.4, 0.09, 0.026]
    ].map(([a, y, r], i) => [
      Forme.sphere(r, 8, 6),
      i % 2 ? '#79a84a' : '#648f3c',
      Forme.place(Math.sin(a) * (y > 0.08 ? 0.035 : 0.052), y, Math.cos(a) * (y > 0.08 ? 0.035 : 0.052), 1, y > 0.08 ? 0.35 : 0.8, 1)
    ])
  ),
  SCHN,
  0
);
const schR = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.002, 0.003, 0.078, 4), '#8a9a4a', Forme.place(0, 0.039, 0)],
    ...[0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.013, 6, 4),
      i % 2 ? '#8ac45a' : '#74b04a',
      Forme.place(0.012 * Math.cos(i * 2.2), 0.028 + i * 0.012, -0.012 * Math.sin(i * 2.2), 1, 0.25, 0.65, 0.4, i * 2.2, 0)
    ])
  ]),
  SCHN * 3,
  0.002
);
const schL = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.008, 8, 6), '#7f8f4c', Forme.place(0, 0.006, 0, 0.8, 0.6, 2)],
    [Forme.sphere(0.0062, 8, 6), '#8c9c56', Forme.place(0, 0.0085, 0.019, 0.85, 0.7, 1.3)],
    [Forme.cone(0.005, 0.045, 6), '#75844a', Forme.place(0.004, 0.0045, -0.034, 1, 1, 0.8, -Math.PI / 2, 0.2, 0)],
    ...[
      [1, 0.011],
      [-1, 0.011],
      [1, -0.01],
      [-1, -0.01]
    ].map(([s, z]) => [Forme.boite(0.012, 0.0025, 0.0035), '#6f7d42', Forme.place(s * 0.01, 0.003, z, 1, 1, 1, 0, s * 0.4, 0)]),
    ...Forme.yeux(0.0045, 0.0105, 0.022, 0.0014)
  ]),
  SCHN,
  0.0015
);
const schU = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.014, 9, 7), '#a8764a', Forme.place(0, 0.013, -0.003, 0.9, 0.95, 1.2)],
    [Forme.sphere(0.0095, 8, 6), '#b5835a', Forme.place(0, 0.021, 0.014, 0.9, 0.9, 1.15)],
    [Forme.sphere(0.0055, 7, 5), '#d9a88a', Forme.place(0.0075, 0.03, 0.01, 1, 1, 0.35)],
    [Forme.sphere(0.0055, 7, 5), '#d9a88a', Forme.place(-0.0075, 0.03, 0.01, 1, 1, 0.35)],
    [Forme.sphere(0.0042, 6, 5), '#7a4a26', Forme.place(0, 0.0135, 0.0225)],
    [Forme.sphere(0.002, 5, 4), '#e6b8a0', Forme.place(0.0035, 0.013, 0.02)],
    [Forme.sphere(0.002, 5, 4), '#e6b8a0', Forme.place(-0.0035, 0.013, 0.02)],
    [Forme.cylindre(0.0008, 0.0016, 0.045, 4), '#c99a86', Forme.place(0.006, 0.005, -0.036, 1, 1, 1, -Math.PI / 2, 0.35, 0)],
    ...Forme.yeux(0.0068, 0.0235, 0.0195, 0.0018)
  ]),
  SCHN,
  0.002
);
const schF = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0014, 5, 4), '#2a1a14', Forme.place(0, 0.0015, 0.0025)],
    [Forme.sphere(0.0009, 5, 3), '#3a241c', Forme.place(0, 0.0014, 0.0004, 0.85, 0.9, 1.4)],
    [Forme.sphere(0.0019, 5, 4), '#2a1a14', Forme.place(0, 0.0016, -0.0023, 0.9, 0.85, 1.2)],
    ...Modelage.pattes(3, { z0: 0.001, dz: 0.0006, x: 0.0005, y: 0.0013, X: 0.0031, h: 0.002, e: 0.55, r: 0.0002, c: '#2a1a14' })
  ]),
  SCHN * 9,
  0
);
const schC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0042, 9, 6), '#d8392b', Forme.place(0, 0, 0, 1, 1.05, 0.72)],
    [Forme.sphere(0.0021, 6, 4), '#1c1412', Forme.place(0, 0.004, 0.0002, 1.1, 0.8, 0.9)],
    [Forme.sphere(0.00065, 4, 3), '#f6f0e6', Forme.place(0.0015, 0.0045, 0.0013)],
    [Forme.sphere(0.00065, 4, 3), '#f6f0e6', Forme.place(-0.0015, 0.0045, 0.0013)],
    ...[
      [0.0019, 0.0013],
      [-0.0019, 0.0013],
      [0.0017, -0.0018],
      [-0.0017, -0.0018]
    ].map(([x, y]) => [Forme.sphere(0.0008, 5, 3), '#1c1412', Forme.place(x, y, 0.0025, 1, 1, 0.4)])
  ]),
  SCHN * 11,
  0
);
const schT = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.042, 9, 6), '#8a5a30', Forme.place(0, 0.006, 0, 1.15, 0.6, 1)],
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [
      Forme.sphere(0.013, 6, 4),
      ['#b8742e', '#9a5a2a', '#c98a3c'][i % 3],
      Forme.place(
        Math.sin(i * 2.4) * 0.032,
        0.012 + 0.004 * (i % 4),
        Math.cos(i * 2.4) * 0.028,
        1,
        0.22,
        0.7,
        0.5 * Math.sin(i),
        i * 1.3,
        0.3
      )
    ])
  ]),
  SCHN,
  0.003
);
const schAll = [schB, schM, schR, schL, schU, schF, schC, schT];
vieDeSouche.brancher();
