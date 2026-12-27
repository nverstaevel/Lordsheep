/* ================= v399 : les bandes de mangoustes =================
   Dans la savane, deux bandes de mangoustes rayées habitent chacune une vieille termitière. Elles en sortent au matin, fouillent la terre toutes ensemble en se tenant à portée de voix, et rentrent avant la nuit.
   Quand une bande devient trop nombreuse, quelques jeunes s'en vont un jour, sans dispute. Ils marchent longtemps sans terrier, serrés les uns contre les autres.
   Un inconnu venu de l'autre bande les rejoint, ils trouvent une termitière vide : c'est une famille de plus. */
class BandeDeMangoustes {
  constructor(i, den, n, g) {
    this.i = i;
    this.den = den;
    this.c = den ? den.p.clone() : null;
    this.M = [];
    this.st = 'dort';
    this.t = 2 + 3 * i;
    this.tg = null;
    this.cd = 20;
    for (let j = 0; j < n; j++) this.ajouter(den.p, 0.9 + 0.2 * g(), g);
  }

  ajouter(p, sc, g = Math.random) {
    const m = {
      p: Sphere.decaler(p, 0.004 + 0.006 * g(), g() * TAU, new V3()),
      h: Sphere.capTire(p, g),
      vp: null,
      sc,
      ph: g() * 9,
      a: this.M.length * 2.4,
      r: 0.3 + 0.7 * g(),
      t: 3 * g(),
      s: 'marche',
      up: 0,
      dn: 0,
      k: 0,
      v: 0,
      pas: 0,
      but: null
    };
    m.vp = m.p.clone();
    this.M.push(m);
    return m;
  }
}

class BandesDeMangoustes extends Systeme {
  on = 1;
  essai = 3;
  B = null;
  D = [];
  st = { sorties: 0, departs: 0, fondees: 0, rencontres: 0, naissances: 0 };

  constructor() {
    super('BMG');
  }

  recommencer() {
    this.B = null;
    this.D = [];
    this.essai = 3;
    rencontresDeBandes.X = null;
    for (const k in this.st) this.st[k] = 0;
  }

  static ok(q) {
    return Planete.convientAuxElephants(q) && !(relief.on && Planete.estTropRaide(q));
  }

  peupler() {
    const c0 = savaneEtLagune.on && savaneEtLagune.G && savaneEtLagune.G.c0;
    if (!c0) return;
    const g = hasardSeme(Math.abs(Math.floor(c0.y * 99991)) + 399),
      D = [];
    for (let i = 0; i < 240 && D.length < 3; i++) {
      const p = Sphere.decaler(c0, 0.06 + 0.24 * g(), g() * TAU, new V3());
      if (
        BandesDeMangoustes.ok(p) &&
        !Planete.estMouille(p, 0.02) &&
        !D.some(d => Sphere.distance(d.p, p) < 0.19) &&
        !arbres.some(t => !t.dead && Sphere.distance(t.p, p) < 0.024) &&
        !rochers.some(r => !r.dead && Sphere.distance(r.p, p) < 0.024)
      )
        D.push({ p, h: Sphere.capTire(p, g), s: 0.9 + 0.25 * g(), i: D.length });
    }
    if (D.length < 2) return;
    this.D = D;
    this.B = [0, 1].map(i => new BandeDeMangoustes(i, D[i], MGRN.bande, g));
    this.an = null;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.B) {
      if (!this.monTour(dt)) return;
      this.essai = 6;
      return this.peupler();
    }
    this.vieillir();
    for (const b of this.B.slice()) this.conduire(b, dt);
    rencontresDeBandes.vivre2(this.B, dt);
    const vu = Regard.estAutour(this.B[0].c, 0.9);
    for (const b of this.B) for (const m of b.M) this.mener(b, m, dt, vu);
  }

  /* à chaque printemps des petits ; à chaque automne une bande trop nombreuse laisse partir ses jeunes */
  vieillir() {
    const an = memoireDePlanete.m ? memoireDePlanete.m.an : 0,
      s = Math.floor(ArbreParArbre.saison()),
      cle = an * 4 + s;
    if (this.an === null || this.an === undefined) this.an = cle;
    if (this.an === cle) return;
    this.an = cle;
    const n = () => this.B.reduce((a, b) => a + b.M.length, 0);
    if (s === 0)
      for (const b of this.B)
        for (let j = 0; j < 3 && b.den && n() < MGRN.max; j++) {
          b.ajouter(b.den.p, 0.5);
          this.st.naissances++;
        }
    if (s === 2) {
      const b = this.B.filter(b => b.den && b.M.length > MGRN.bande).sort((x, y) => y.M.length - x.M.length)[0];
      if (b && this.B.length < 3) b.part = 1;
    }
    /* l'hiver emporte les plus vieux, loin des regards */
    if (s === 3 && !modeEnfants.on)
      for (const b of this.B) if (b.M.length > MGRN.bande && !Regard.estAutour(b.c, 0.4)) b.M.splice(0, b.M.length - MGRN.bande);
  }

  /* les jeunes s'en vont */
  separer(b) {
    const J = b.M.slice()
      .sort((x, y) => x.sc - y.sc)
      .filter(m => m.sc > 0.68)
      .slice(0, 3);
    b.part = 0;
    if (J.length < 3) return;
    const n = new BandeDeMangoustes(2, b.den, 0, Math.random);
    n.den = null;
    n.de = b;
    n.c = J[0].p.clone();
    n.M = J;
    n.st = 'erre';
    n.t = rnd(40, 60);
    b.M = b.M.filter(m => !J.includes(m));
    this.B.push(n);
    this.st.departs++;
  }

  conduire(b, dt) {
    b.t -= dt;
    b.cd -= dt;
    const nuit = Horloge.soleil(b.c) < 0.04 || orages.entrer(b.c, 'orage');
    if (b.st === 'face') return;
    if (b.st === 'erre') return this.errer(b, dt);
    if (b.st === 'dort') {
      if (nuit || b.t > 0) return;
      b.st = 'sort';
      b.t = 9;
      this.st.sorties++;
      return;
    }
    if (b.st === 'sort') {
      if (b.t > 0) return;
      if (b.part) this.separer(b);
      b.st = 'fouille';
      b.t = 4;
      return;
    }
    if (nuit && b.st !== 'rentre') {
      b.st = 'rentre';
      b.tg = b.den.p;
    }
    if (b.st === 'fouille') {
      if (b.t > 0) return;
      b.tg = Sphere.autourDe(b.c, 0.12, q => BandesDeMangoustes.ok(q) && Sphere.distance(q, b.den.p) < 0.22, 20) || b.den.p;
      b.st = 'va';
      b.t = 30;
      return;
    }
    /* en route */
    const fini = this.avancer(b, b.tg, b.st === 'va' ? 0.0062 : 0.0125, dt);
    if (b.st === 'rentre') {
      if (fini) {
        b.st = 'dort';
        b.t = rnd(3, 10);
      }
    } else if (fini || b.t <= 0) {
      b.st = 'fouille';
      b.t = rnd(9, 20);
    }
  }

  /* le centre de la bande glisse, les bêtes suivent */
  avancer(b, q, v, dt) {
    const d = Sphere.distance(b.c, q);
    if (d < 0.008) return true;
    _mgrA.copy(q).addScaledVector(b.c, -b.c.dot(q)).normalize();
    b.dir = b.dir || new V3();
    b.dir.copy(_mgrA);
    b.c.addScaledVector(_mgrA, Math.min(d, v * dt)).normalize();
    return false;
  }

  /* sans terrier : on marche serrés, on s'arrête, on se dresse, on repart */
  errer(b, dt) {
    if (!b.tg || this.avancer(b, b.tg, 0.0078, dt)) {
      b.pose = (b.pose ?? 4) - dt;
      if (b.pose > 0) return;
      b.pose = rnd(3, 7);
      b.tg = Sphere.autourDe(b.c, 0.2, BandesDeMangoustes.ok, 20) || this.D[0].p;
    }
    if (b.t > 0) return;
    const den = b.nv || this.D.find(d => !this.B.some(x => x.den === d));
    if (!den) return;
    if (!b.nv) {
      /* quelqu'un de l'autre bande les rejoint */
      const o = this.B.find(x => x !== b && x !== b.de && x.M.length > 5);
      if (o) {
        const m = o.M.pop();
        m.seul = 1;
        b.M.push(m);
      }
      b.nv = den;
    }
    b.tg = den.p;
    if (Sphere.distance(b.c, den.p) < 0.02) {
      b.den = den;
      b.st = 'fouille';
      b.t = 14;
      b.nv = null;
      this.st.fondees++;
    }
  }

  /* où chacune se tient par rapport aux autres */
  mener(b, m, dt, vu) {
    m.v = 0;
    if (m.sc < 0.95) m.sc = Math.min(0.95, m.sc + dt * 0.0016);
    if (b.st === 'dort') {
      m.k = Math.max(0, m.k - dt * 1.5);
      if (m.k <= 0) m.p.copy(b.den.p);
      return;
    }
    if (!vu) {
      /* personne ne regarde : on garde le compte, sans les pas */
      m.p.copy(Sphere.decaler(b.c, 0.02 * m.r, m.a, _mgrB));
      m.vp.copy(m.p);
      m.k = b.st === 'rentre' ? m.k : 1;
      return;
    }
    m.t -= dt;
    const serre = b.st === 'rentre' ? 0.024 : b.st === 'erre' ? 0.036 : b.st === 'sort' ? 0.055 : 0.085,
      cible = b.st === 'face' ? m.but : Sphere.decaler(b.c, serre * m.r, m.a + 0.25 * Math.sin(m.ph + b.t * 0.05), _mgrB);
    if (m.k < 1 && (b.st !== 'sort' || b.t < 8.5 - 0.7 * b.M.indexOf(m))) m.k = Math.min(1, m.k + dt * 1.6);
    if (m.k < 0.3) return;
    const d = cible ? Sphere.distance(m.p, cible) : 0,
      loin = d > (b.st === 'face' ? 0.004 : 0.018);
    if (b.st === 'rentre' && Sphere.distance(m.p, b.den.p) < 0.011) {
      m.k = Math.max(0.3, m.k - dt * 1.4);
      if (m.k <= 0.31 && Sphere.distance(b.c, b.den.p) < 0.01) m.k = 0;
      return;
    }
    if (loin && (m.s === 'marche' || d > 0.03 || b.st === 'face' || m.seul)) {
      m.s = 'marche';
      const v = b.st === 'face' ? 0.017 : Math.min(0.024, 0.0065 + d * 0.32);
      _mgrA.copy(cible).addScaledVector(m.p, -m.p.dot(cible)).normalize();
      m.h
        .lerp(_mgrA, Math.min(1, dt * 6))
        .addScaledVector(m.p, -m.h.dot(m.p))
        .normalize();
      m.p.addScaledVector(m.h, Math.min(d, v * dt)).normalize();
      m.v = v;
      m.seul = m.seul && d > 0.02 ? 1 : 0;
      this.ecarter(b, m, dt);
      return;
    }
    if (b.st === 'face') return;
    if (m.t <= 0) {
      const x = Math.random();
      m.s = x < 0.55 ? 'gratte' : x < 0.75 ? 'guette' : 'marche';
      m.t = m.s === 'gratte' ? rnd(2.5, 6) : m.s === 'guette' ? rnd(2, 5) : rnd(0.5, 2);
      if (m.s === 'marche') m.a += rnd(-0.9, 0.9);
    }
    if (m.s === 'gratte' && Regard.estPres(m.p) && Math.random() < dt * 1.4)
      lancerParticule(
        0,
        m.p.clone().multiplyScalar(Planete.rayonDuSol(m.p) + 0.004),
        m.p,
        rnd(-0.05, 0.05),
        0.12,
        0.5,
        0.018,
        '#c79a5c',
        1
      );
  }

  ecarter(b, m, dt) {
    for (const o of b.M) {
      if (o === m) continue;
      const d = m.p.distanceTo(o.p),
        r = 0.03 * (m.sc + o.sc) * 0.5;
      if (d > r || d < 1e-6) continue;
      m.p.addScaledVector(_mgrA.copy(m.p).sub(o.p).normalize(), Math.min(r - d, dt * 0.02)).normalize();
    }
  }

  dessiner(rdt, now) {
    for (const m of bmgTous) m.count = 0;
    if (!this.B || relief.play || Dessin.auLoin(19)) return;
    for (const d of this.D) {
      if (!Regard.estAutour(d.p, 0.45)) continue;
      Dessin.repereEn(d.p, d.h, Planete.rayonDuSol(d.p) - 0.01, d.s * 2.8);
      Dessin.ajouter(bmgTertre, _zM);
    }
    const k7 = Math.min(1, rdt * 7);
    for (const b of this.B)
      for (const m of b.M) {
        if (m.k < 0.05 || !Regard.estAutour(m.p, 0.4) || Regard.estCache(m.p)) continue;
        Dessin.suivreLeSol(m.vp, m.p, k7);
        const face = b.st === 'face',
          debout = !m.v && (m.s === 'guette' || (face && m.dr)) ? 1 : 0,
          bas = !m.v && !debout && m.s === 'gratte' && !face ? 1 : 0;
        m.up += (debout - m.up) * k7;
        m.dn += (bas - m.dn) * k7;
        m.pas += m.v * rdt * 250;
        const s = m.sc * TAILLES.mangouste * Math.min(1, m.k),
          u = Math.sin(m.pas),
          rue = face ? 0.0035 * Math.abs(Math.sin(now * 7 + m.ph)) * (b.elan || 0) : 0;
        Dessin.repereEn(m.vp, Dessin.tourDeFace(m.vp, m.h), Planete.rayonDuSol(m.vp) + rue, s, 0, 0.05 * u * (m.v ? 1 : 0));
        _mgrM.copy(_zM);
        /* debout, tout le corps pivote sur les hanches */
        Dessin.attacher(_mgrN, _mgrM, 0, 0.0088 + 0.0012 * Math.abs(u) * (m.v ? 1 : 0), -0.006, -1.22 * m.up + 0.2 * m.dn, 0, 0);
        const q = face ? 1 : 0;
        Dessin.ajouter(q ? bmgCorpsH : bmgCorps, _mgrN);
        _mgrO.copy(_mgrN);
        Dessin.ajouter(
          bmgTete,
          Dessin.attacher(
            _mgrN,
            _mgrO,
            0,
            0.0028,
            0.0185,
            1.15 * m.up + 0.6 * m.dn + (bas ? 0.16 * Math.sin(now * 13 + m.ph) : 0),
            m.up > 0.4 ? 0.75 * Math.sin(Dessin.parPaliers(now * 0.7 + m.ph) * 2) : 0,
            0
          )
        );
        for (let j = 0; j < 4; j++) {
          const av = j < 2 ? 1 : -1,
            c = j % 2 ? 1 : -1,
            pas = m.v ? 0.75 * Math.sin(m.pas + (av * c > 0 ? 0 : Math.PI)) : 0;
          if (av > 0)
            Dessin.attacher(
              _mgrN,
              _mgrO,
              c * 0.0036,
              -0.0012,
              0.0135,
              pas + 0.9 * m.up + (bas ? -0.4 + 0.75 * Math.sin(now * 17 + m.ph + (c > 0 ? 0 : Math.PI)) : 0)
            );
          else Dessin.attacher(_mgrN, _mgrM, c * 0.0038, 0.0088, -0.0068, pas);
          Dessin.ajouter(bmgPatte, _mgrN);
        }
      }
  }

  encombrer(O, vc, cv) {
    for (const d of this.D) if (d.p.dot(vc) > cv) O.push({ p: d.p, r: 0.026, k: 'c', o: d });
  }

  raconter(L) {
    if (!this.B) return;
    for (const b of this.B) {
      const m = b.M[0];
      if (!m || m.k < 0.3 || !Regard.estAutour(b.c, 0.3)) continue;
      L.push({
        k: 'lieu',
        p: b.st === 'dort' ? b.den.p : b.c,
        o: b,
        t:
          b.st === 'face'
            ? b.elan
              ? 'Elles avancent toutes ensemble, pour avoir l’air d’une seule grande bête'
              : 'Deux bandes de mangoustes se sont trouvées. Personne ne bouge'
            : b.st === 'erre'
              ? 'De jeunes mangoustes sans terrier. Elles cherchent où commencer'
              : b.st === 'sort'
                ? 'Les mangoustes sortent une à une, et se réchauffent'
                : b.st === 'rentre'
                  ? 'Les mangoustes rentrent avant la nuit'
                  : 'Une bande de mangoustes rayées. Elles se parlent sans arrêt, tout bas'
      });
    }
    for (const d of this.D)
      if (Regard.estAutour(d.p, 0.2) && !this.B.some(b => b.den === d))
        L.push({ k: 'lieu', p: d.p, o: d, t: 'Une vieille termitière. Personne n’y habite encore' });
  }
}
const bandesDeMangoustes = new BandesDeMangoustes();
const MGRN = SUR_TELEPHONE ? { bande: 6, max: 18 } : { bande: 8, max: 26 };
const _mgrA = new V3(),
  _mgrB = new V3(),
  _mgrM = new THREE.Matrix4(),
  _mgrN = new THREE.Matrix4(),
  _mgrO = new THREE.Matrix4();
/* le corps : gris chaud, des rayures sombres en travers du dos, la queue qui s'affine ; h, le poil hérissé */
const bmgLeCorps = h => {
  const e = 1 + 0.32 * h,
    N = 13;
  return Forme.assembler([
    Carrures.tube(
      Array.from({ length: N }, (_, i) => {
        const u = i / (N - 1),
          z = -0.006 + 0.026 * u,
          r = 0.0052 * Math.sin(0.5 + 2.1 * u) * e;
        return [new V3(0, 0.0012 * Math.sin(u * 3), z), r, u > 0.86 ? '#9a8468' : i % 2 ? '#3d2e24' : '#a08a6c'];
      }),
      9,
      4
    ),
    [Forme.sphere(0.0044 * e, 8, 6), '#6b5642', Forme.place(0, 0.0004, -0.0066, 1, 1, 1.1)],
    Carrures.tube(
      [
        [new V3(0, 0.0006, -0.009), 0.0022 * (1 + 1.3 * h), '#8c7558'],
        [new V3(0, -0.0006, -0.018), 0.0019 * (1 + 1.5 * h), '#7d674c'],
        [new V3(0, 0.0004 + 0.005 * h, -0.027), 0.0009 * (1 + 1.2 * h), '#3a2c22']
      ],
      7,
      3
    )
  ]);
};
const bmgCorps = Forme.enNombreAvecContour(bmgLeCorps(0), MGRN.max + 2, 0.0011),
  bmgCorpsH = Forme.enNombreAvecContour(bmgLeCorps(1), MGRN.max + 2, 0.0011),
  bmgTete = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0043, 9, 7), '#a18a6c', Forme.place(0, 0.0004, 0.0022, 0.9, 0.88, 1.15)],
      [Forme.cone(0.0026, 0.0062, 7), '#8b6f52', Forme.place(0, -0.0006, 0.0076, 1, 1, 0.85, Math.PI / 2 + 0.08)],
      [Forme.sphere(0.0009, 5, 4), '#d98a78', Forme.place(0, -0.0006, 0.0106)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0017, 6, 5), '#5c4836', Forme.place(k * 0.0036, 0.0022, 0.0004, 0.6, 1, 1)],
        [Forme.sphere(0.0008, 5, 4), '#17110e', Forme.place(k * 0.0026, 0.0013, 0.0059)]
      ])
    ]),
    MGRN.max * 2,
    0.0009
  ),
  bmgPatte = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.001, 0), Forme.point(0, -0.0078, 0.0004), 0.0016, 0.0009, '#5a4534'),
      [Forme.sphere(0.0013, 5, 4), '#2e231b', Forme.place(0, -0.0083, 0.0012, 0.9, 0.55, 1.5)]
    ]),
    MGRN.max * 4
  ),
  /* une termitière de guingois, percée de trous */
  bmgTertre = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.02, 0.062, 9), '#b5764a', Forme.place(0.002, 0.03, 0, 1, 1, 0.9, 0.06, 0, -0.08)],
      [Forme.cone(0.013, 0.042, 8), '#a96b42', Forme.place(-0.013, 0.02, 0.005, 1, 1, 1, 0, 0, 0.16)],
      [Forme.cone(0.011, 0.03, 8), '#bf8154', Forme.place(0.014, 0.014, -0.006, 1, 1, 1, -0.1, 0, -0.2)],
      [Forme.sphere(0.026, 11, 6), '#b87c50', Forme.place(0, 0.002, 0, 1.15, 0.36, 1.05)],
      [Forme.sphere(0.0052, 8, 6), '#3a2219', Forme.place(0.002, 0.0085, 0.0205, 1, 0.95, 0.6)],
      [Forme.sphere(0.0042, 8, 6), '#3a2219', Forme.place(-0.0165, 0.0085, 0.0145, 0.9, 0.9, 0.6, 0, -0.8)],
      [Forme.sphere(0.003, 7, 5), '#3a2219', Forme.place(0.006, 0.029, 0.0098, 1, 1, 0.6)]
    ]),
    3,
    0.003
  );
const bmgTous = [bmgCorps, bmgCorpsH, bmgTete, bmgPatte, bmgTertre];
Z2M.push(bmgPatte);
bandesDeMangoustes.brancher();
