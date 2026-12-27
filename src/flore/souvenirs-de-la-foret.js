/* ================= v213 : la forêt se souvient =================
   Un grand arbre tombe, et ce n'est pas la fin : la mousse le couvre, les champignons, les fougères, puis de jeunes arbres poussent en ligne sur son dos. Quand il a disparu, eux sont restés, et la ligne aussi. */
class SouvenirsDeLaForet extends Systeme {
  L = [];
  ok = 0;
  t = 0;
  st = {};
  vt = 0;

  constructor() {
    super('SOU');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.st = {};
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !foretsEnMarche.pose || (this.t -= dt) > 0) return;
    this.t = 2;
    if (!this.ok) this.lier();
    const fin = this.L.find(o => souAge(o) > 13.5);
    if (fin) {
      /* l'un des jeunes devient un arbre de la forêt, les autres lui laissent la lumière */ const b = fin.J[1],
        q = souPt(fin, 0, b.z, new V3());
      if (arbres.length < MAXT && Planete.convientAuxCerfs(q)) {
        ajouterRessource(arbres, MAXT, q, 1.4);
        const t = arbres[arbres.length - 1];
        t.fr_m = 1;
        (memoireDePlanete.m.FR = memoireDePlanete.m.FR || { P: [], R: [], a: 0, r: 0 }).P.push(fr3(q));
      }
      memoireDePlanete.m.SO.splice(memoireDePlanete.m.SO.indexOf(fin.s), 1);
      this.ok = 0;
      memoireDePlanete.sale = 1;
      if (fin.p.dot(contemplation.vc) > 0.95) this.noter('souarbre', q);
    }
    if (positionDeVue.d < 15)
      for (const o of this.L)
        if (o.p.dot(contemplation.vc) > 0.997) {
          const a = souAge(o);
          if (a > 0.5) souDitU(a < 3 ? 'soutronc' : a < 9 ? 'sounourrice' : 'souligne', o);
        }
  }

  dessiner(rdt, now) {
    for (const m of souAll) m.count = 0;
    if (!memoireDePlanete.on || relief.play || positionDeVue.d > 24 || !this.L.length) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.66 || Regard.estCache(o.p)) continue;
      const a = souAge(o);
      if (a < 0.3 || (cercleDeVie.on && cercleDeVie.L.some(l => l.on && Sphere.distance(l.p, o.p) < 0.05))) continue;
      const nei = Planete.estEnneige(o.p) ? 1 : 0,
        use = 1 - Sphere.adoucir(5.5, 11, a),
        g = Planete.rayonDuSol(o.p) - 0.012,
        vert = Sphere.adoucir(0.8, 3.5, a);
      if (use > 0.03) {
        Dessin.repereEn(o.p, o.h, g - 0.07 * (1 - use), 1, 0, 0, 0, 0.25 + 0.75 * use);
        Dessin.ajouter(
          souT,
          _zM,
          _souK
            .copy(_souB)
            .lerp(_soV, vert * 0.75)
            .lerp(_snowC, nei * 0.7)
        );
        BoisQuiSeDefait.peler(o, a, use, g, nei);
        if (a < 7) {
          Dessin.repereEn(o.p, o.h, g - 0.1 * Sphere.adoucir(2, 7, a), 1 - 0.35 * Sphere.adoucir(2, 7, a));
          Dessin.ajouter(souR, _zM, _souK.set('#ffffff').lerp(_soV, vert * 0.5));
        }
        if (vert > 0.05 && !nei) {
          Dessin.repereEn(o.p, o.h, g - 0.07 * (1 - use), 0.75 + 0.25 * vert, 0, 0, 0, vert * (0.4 + 0.6 * use));
          Dessin.ajouter(souM, _zM);
        }
        const ch =
          !nei && (ecosysteme.si === 2 || (ecosysteme.si === 0 && ecosysteme.f > 0.4))
            ? Sphere.adoucir(0.4, 1.2, a) * (1 - Sphere.adoucir(7, 9, a))
            : 0;
        if (ch > 0.05 && positionDeVue.d < 17)
          for (const c of o.C) {
            souPt(o, c.x, c.z, _so2);
            Dessin.repereEn(_so2, o.h, g + 0.045 * use, c.s * ch);
            Dessin.ajouter(souC, _zM, _souK.set(c.c < 0.4 ? '#e8a04a' : c.c < 0.75 ? '#f2e2c4' : '#c8553a'));
          }
      }
      BoisQuiSeDefait.nourrir(o, a, nei, now);
      const fo = Sphere.adoucir(1.5, 4, a) * (nei ? 0.5 : 1);
      if (fo > 0.05)
        for (const f of o.F) {
          souPt(o, f.x, f.z, _so2);
          Dessin.repereEn(_so2, o.h, Planete.rayonDuSol(_so2) - 0.004, f.s * fo * 1.25, 0.05 * leVent * Math.sin(now * 1.6 + f.a), 0, f.a);
          Dessin.ajouter(souF, _zM, _souK.set(ecosysteme.si === 2 ? '#d8b060' : '#ffffff').lerp(_snowC, nei * 0.6));
        }
      for (const j of o.J) {
        const u = clamp((a - j.n) / (12 - j.n), 0, 1);
        if (u <= 0) continue;
        souPt(o, 0, j.z, _so2);
        Dessin.repereEn(
          _so2,
          o.h,
          Planete.rayonDuSol(_so2) - 0.01 + 0.085 * use,
          j.s * (0.16 + 1.15 * Math.pow(u, 1.2)),
          0.03 * leVent * Math.sin(now * 1.3 + j.a),
          0,
          j.a
        );
        Dessin.ajouter(souJ, _zM, _souK.set('#ffffff').lerp(_snowC, nei * 0.55));
      }
    }
    for (const m of souAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    for (const o of this.L) if (souAge(o) > 0.3) L.push({ k: 'souche', p: o.p, o, t: souMot(o) });
  }

  encombrer(O, vc, cv) {
    for (const o of this.L) {
      const a = souAge(o);
      if (a < 0.3 || o.p.dot(vc) < cv) continue;
      for (const z of [-0.28, 0, 0.28]) O.push({ p: (o['q' + z] = o['q' + z] || souPt(o, 0, z, new V3())), r: 0.011, k: 'c', o });
    }
  }

  plus(p) {
    clairieres.ouvrir(p);
    const S = memoireDePlanete.m.SO || (memoireDePlanete.m.SO = []),
      h = Sphere.capAuHasard(p);
    S.push({ q: enTroisNombres(p), h: enTroisNombres(h), a: +souAn().toFixed(2) });
    while (S.length > SOUN) S.shift();
    this.ok = 0;
    memoireDePlanete.sale = 1;
  }

  lier() {
    const m = memoireDePlanete.m,
      S = m.SO || (m.SO = []);
    if (!m.SOi) {
      m.SOi = 1;
      const g = hasardSeme(((m.seed || 11) * 17) | 0),
        T = arbres.filter(t => !t.dead && t.amt >= 1.5 && !t.doy),
        A = [1.3, 4.6, 8.2, 11.5, 2.4];
      for (const a of A)
        for (let k = 0; k < 60; k++) {
          const t = T[Math.floor(g() * T.length)];
          if (!t) break;
          const q = Sphere.decaler(t.p, 0.05 + g() * 0.03, g() * TAU, new V3());
          if (!souBon(q) || S.some(s => Sphere.distance(depuisTroisNombres(s.q), q) < 0.25)) continue;
          S.push({ q: enTroisNombres(q), h: enTroisNombres(Sphere.capAuHasard(q)), a: +(souAn() - a).toFixed(2) });
          break;
        }
      memoireDePlanete.sale = 1;
    }
    this.L = S.map(s => {
      const p = depuisTroisNombres(s.q),
        h = depuisTroisNombres(s.h);
      h.addScaledVector(p, -h.dot(p)).normalize();
      const r = hasardSeme(Math.abs(s.q[0] * 7 + s.q[1] * 13 + s.q[2]) | 0 || 5),
        c = 3 + Math.floor(r() * 2);
      return {
        s,
        p,
        h,
        J: Array.from({ length: c }, (_, i) => ({
          z: -0.24 + (i * 0.52) / (c - 1) + (r() - 0.5) * 0.05,
          s: 0.8 + r() * 0.5,
          n: 3.2 + r() * 1.8,
          a: r() * TAU
        })),
        C: Array.from({ length: 6 }, () => ({
          z: -0.3 + r() * 0.6,
          x: (r() < 0.5 ? -1 : 1) * (0.05 + r() * 0.02),
          s: 0.7 + r() * 0.7,
          c: r()
        })),
        F: Array.from({ length: 4 }, () => ({
          z: -0.3 + r() * 0.7,
          x: (r() < 0.5 ? -1 : 1) * (0.12 + r() * 0.06),
          s: 0.8 + r() * 0.5,
          a: r() * TAU
        }))
      };
    });
    this.ok = 1;
  }
}
const souvenirsDeLaForet = new SouvenirsDeLaForet();
const SOUN = SUR_TELEPHONE ? 8 : 12,
  _so1 = new V3(),
  _so2 = new V3(),
  _souK = new THREE.Color(),
  _souB = new THREE.Color('#8a6242'),
  _soV = new THREE.Color('#5f8f3c');
const souT = Forme.enNombreAvecContour(
  Forme.assembler([
    [BoisQuiSeDefait.fut(), '#ffffff', new THREE.Matrix4()],
    [Forme.cylindre(0.012, 0.02, 0.12, 5), '#e8e0d4', Forme.place(0.06, 0.09, 0.16, 1, 1, 1, 0.4, 0, -0.9)],
    [Forme.cylindre(0.01, 0.016, 0.1, 5), '#e8e0d4', Forme.place(-0.05, 0.1, -0.05, 1, 1, 1, -0.3, 0, 0.8)],
    [Forme.cylindre(0.03, 0.03, 0.01, 10), '#3a2618', Forme.place(0, 0.05, 0.33, 1, 1, 1, Math.PI / 2)]
  ]),
  SOUN,
  0.008
);
/* la motte arrachée : de la terre, et des racines qui se tordent */
const souR = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.12, 10, 7), '#6b4a30', Forme.place(0, 0.085, -0.375, 1, 0.95, 0.32)],
    [Forme.sphere(0.07, 8, 6), '#5c3f29', Forme.place(0.05, 0.13, -0.39, 1, 0.9, 0.45)],
    [Forme.sphere(0.065, 8, 6), '#77543a', Forme.place(-0.055, 0.05, -0.392, 1, 0.9, 0.42)],
    ...[0.1, 0.95, 1.6, 2.35, 3.2, 3.9, 5.6].flatMap((a, i) => {
      const l = 0.075 + 0.035 * ((i * 0.618) % 1),
        b = a + (i % 2 ? 0.45 : -0.4),
        P = (r, t, z) => Forme.point(Math.cos(t) * r, 0.09 + Math.sin(t) * r * 0.95, z),
        m = P(0.09 + l * 0.55, (a + b) / 2, -0.4 - 0.012 * (i % 3));
      return [
        Forme.branche(P(0.04, a, -0.375), P(0.09, a, -0.385), 0.022, 0.015, '#7d5a3c'),
        Forme.branche(P(0.088, a, -0.385), m, 0.015, 0.0085, '#7d5a3c'),
        Forme.branche(m, P(0.09 + l, b, -0.42 + 0.03 * (i % 2)), 0.0085, 0.002, '#8a6648')
      ];
    })
  ]),
  SOUN,
  0.005
);
const souM = Forme.enNombreAvecContour(
  Forme.assembler(
    [0, 1, 2, 3, 4, 5, 6].map(i => [
      Forme.sphere(0.04, 8, 5),
      i % 2 ? '#6fa044' : '#5d8f3a',
      Forme.place(0.018 * Math.sin(i * 2), 0.092, -0.27 + i * 0.092, 1.15, 0.42, 1.25)
    ])
  ),
  SOUN,
  0.004
);
const souC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.006, 0.008, 0.035, 6), '#f3ead6', Forme.place(0, 0.017, 0)],
    [Forme.sphere(0.02, 8, 6), '#ffffff', Forme.place(0, 0.037, 0, 1, 0.62, 1)]
  ]),
  SOUN * 6,
  0.003
);
const souF = Forme.enNombreAvecContour(
  Forme.assembler(
    [0, 1, 2, 3, 4, 5].map(i => [
      Forme.cone(0.018, 0.15, 4),
      i % 2 ? '#4f8f3a' : '#64a548',
      Forme.place(Math.cos(i * 1.05) * 0.045, 0.05, Math.sin(i * 1.05) * 0.045, 1, 1, 0.35, 0, -i * 1.05, -1.05)
    ])
  ),
  SOUN * 4,
  0.003
);
const souJ = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.012, 0.017, 0.2, 6), '#7a5638', Forme.place(0, 0.1, 0)],
    [Forme.cone(0.11, 0.2, 7), '#3f8a4c', Forme.place(0, 0.24, 0)],
    [Forme.cone(0.085, 0.17, 7), '#4c9a58', Forme.place(0, 0.34, 0)],
    [Forme.cone(0.055, 0.13, 7), '#5aa866', Forme.place(0, 0.43, 0)]
  ]),
  SOUN * 4,
  0.008
);
const souAll = [souT, souR, souM, souC, souF, souJ, ...BoisQuiSeDefait.formes(SOUN)];
for (const m of souAll) Z2M.push(m);
const souAn = () => memoireDePlanete.m.an + (ecosysteme.si + ecosysteme.f) / 4,
  souBon = q => frBon(q) && !(foretQuiSeSouvient.on && Sphere.distance(foretQuiSeSouvient.c, q) < 0.1);

const souAge = o => souAn() - o.s.a,
  souPt = (o, x, z, out) =>
    out
      .copy(o.p)
      .addScaledVector(o.h, z / R)
      .addScaledVector(_so1.crossVectors(o.p, o.h), -x / R)
      .normalize();

const souDitU = (k, o) => {
  if (o['v' + k]) return;
  o['v' + k] = 1;
  souvenirsDeLaForet.noter(k, o.p);
};

const souMot = o => {
  const a = souAge(o),
    n = Math.floor(a);
  return a < 1
    ? 'Un arbre est tombé ici, il n’y a pas un an. Les premiers champignons l’ont trouvé'
    : a < 3
      ? `Tombé il y a ${meAns(n)}. La mousse a commencé par le nord`
      : a < 6
        ? `Tombé il y a ${meAns(n)}. Sur son dos, de jeunes sapins, à l’abri de l’herbe`
        : a < 9.5
          ? `Tombé il y a ${meAns(n)}. Il s’enfonce, et porte encore une petite forêt`
          : 'Le vieux tronc a disparu. Ces arbres poussent en ligne, et l’on devine où il était';
};
souvenirsDeLaForet.brancher();
