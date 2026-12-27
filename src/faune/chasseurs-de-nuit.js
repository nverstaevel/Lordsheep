/* ================= v417 : les chasseurs de nuit =================
   Le jour, l'engoulevent est une feuille morte : on peut passer à côté sans le voir. Au crépuscule il ronronne comme un rouet, puis s'envole, la bouche grande ouverte, et danse dans les papillons.
   Dans la savane, l'oryctérope sort de terre quand tout le monde dort. Il va d'une termitière à l'autre, les oreilles en éventail, gratte, écoute, gratte encore, et rentre avant le jour. */
class ChasseursDeNuit extends Systeme {
  on = 1;
  essai = 9;
  E = null;
  O = null;
  st = { chants: 0, vols: 0, prises: 0, repas: 0 };

  constructor() {
    super('CDN');
  }

  recommencer() {
    this.E = this.O = null;
    this.essai = 9;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const g = meGraine(417);
    if (!this.E && roncesEtHaies.L && roncesEtHaies.L.length) {
      /* une lande sèche, au bord des haies, avec de la place pour danser */
      let c = null;
      for (const b of roncesEtHaies.L) {
        const q = Sphere.decaler(b.p, 0.05, 2, new V3());
        if ([0, 1, 2, 3, 4, 5].every(j => Planete.convientALHerbe(Sphere.decaler(q, 0.03, j, _cnA)))) {
          c = q;
          break;
        }
      }
      if (!c) c = Sphere.decaler(roncesEtHaies.L[0].p, 0.03, 2, new V3());
      this.E = Array.from({ length: 2 }, (_, i) => {
        const p = Sphere.decaler(c, 0.03 * i, 1 + i, new V3());
        return {
          i,
          c: p.clone(),
          p,
          h: Sphere.capTire(p, g),
          y: Planete.rayonDuSol(p),
          st: 'dort',
          t: 2 + 4 * i,
          ph: g() * 9,
          u: 0,
          ro: 0,
          g: 0
        };
      });
    }
    if (!this.O && bandesDeMangoustes.D && bandesDeMangoustes.D.length) {
      const T = bandesDeMangoustes.D.map(d => d.p),
        p = Sphere.decaler(T[0], 0.07, 4, new V3());
      this.O = {
        T,
        n: 0,
        gite: p.clone(),
        p: p.clone(),
        vp: p.clone(),
        h: Sphere.capTire(p, g),
        st: 'gite',
        t: 0,
        k: 0,
        m: 0,
        w: 0,
        q: null,
        gr: 0
      };
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if ((!this.E || !this.O) && (this.essai -= dt) <= 0) {
      this.essai = 14;
      this.peupler();
    }
    const now = (this.now = (this.now || 0) + dt);
    if (this.E) for (const e of this.E) if (Regard.estAutour(e.c, 0.45)) this.engoulevent(e, dt, now);
    if (this.O && Regard.estAutour(this.O.gite, 0.5)) this.orycterope(this.O, dt);
  }

  engoulevent(e, dt, now) {
    const el = Horloge.soleil(e.c),
      s = ArbreParArbre.saison(),
      actif = el < 0.04 && s > 0.3 && s < 2.5 && !Planete.pleut(e.c);
    e.la = s > 0.15 && s < 2.7;
    e.t -= dt;
    e.v = 0;
    if (e.st === 'dort') {
      if (!actif || e.t > 0) return;
      e.st = 'chante';
      e.t = 7;
      e.dit = 0;
      this.st.chants++;
      if (Regard.estAutour(e.c, 0.3)) nuitDesLieux.dire('engoulevent', e.p, 0.8);
    } else if (e.st === 'chante') {
      if (e.t > 0) return;
      e.st = 'vole';
      e.t = rnd(14, 24);
      e.u = 0;
      e.x = 0;
      this.st.vols++;
    } else if (e.st === 'vole') {
      /* une boucle large, des crochets soudains : un papillon de moins */
      e.u += dt;
      e.x += dt * (0.75 + 0.3 * Math.sin(e.u * 0.9));
      if ((e.cr = (e.cr ?? 2) - dt) <= 0) {
        e.cr = rnd(1.6, 4);
        e.ro = pick([-1, 1]);
        e.g = 1;
        this.st.prises++;
      }
      e.ro *= 1 - Math.min(1, dt * 1.6);
      e.g = Math.max(0, e.g - dt * 1.4);
      const a = e.x + e.ph,
        k = Math.min(1, e.u * 0.5) * Math.min(1, Math.max(0, e.t) * 0.5);
      Sphere.decaler(e.c, k * (0.034 + 0.016 * Math.sin(a * 1.7) + 0.006 * e.ro), a + 0.3 * e.ro, _cnA);
      _cnB
        .copy(_cnA)
        .sub(e.p)
        .addScaledVector(_cnA, -_cnA.dot(_cnB.copy(_cnA).sub(e.p)));
      _cnB.copy(_cnA).sub(e.p);
      _cnB.addScaledVector(_cnA, -_cnA.dot(_cnB));
      if (_cnB.lengthSq() > 1e-12)
        e.h
          .lerp(_cnB.normalize(), Math.min(1, dt * 6))
          .addScaledVector(_cnA, -e.h.dot(_cnA))
          .normalize();
      e.p.copy(_cnA);
      const y = Planete.rayonDuSol(e.p) + k * (0.34 + 0.13 * Math.sin(e.u * 1.1 + e.ph) + 0.05 * e.ro) + 0.002;
      e.y += (y - e.y) * Math.min(1, dt * 3);
      e.v = 1;
      if (e.t <= 0) {
        e.p.copy(e.c);
        e.y = Planete.rayonDuSol(e.p);
        e.st = 'dort';
        e.t = rnd(8, 18);
      }
    }
  }

  orycterope(o, dt) {
    const nuit = Horloge.soleil(o.gite) < -0.1 && !Planete.pleut(o.gite);
    o.t -= dt;
    o.v = 0;
    if (o.st === 'gite') {
      o.k = Math.max(0, o.k - dt * 0.5);
      if (nuit && o.t <= 0) {
        o.st = 'va';
        o.n = 0;
        o.q = this.devant(o.T[0], o.gite);
      }
      return;
    }
    o.k = Math.min(1, o.k + dt * 0.5);
    if (o.st === 'mange') {
      o.gr = Math.sin(o.t * 0.8) > -0.2 ? 1 : 0;
      if (o.gr && Math.random() < dt * 7 && Regard.estPres(o.p))
        lancerParticule(
          1,
          _cnA
            .copy(o.p)
            .addScaledVector(o.h, 0.012)
            .normalize()
            .multiplyScalar(Planete.rayonDuSol(o.p) + 0.02),
          o.p,
          0.1,
          0.25,
          0.6,
          0.05,
          '#b07a4a'
        );
      if (o.t > 0) return;
      this.st.repas++;
      o.n++;
      if (nuit) {
        o.q = this.devant(o.T[o.n % o.T.length], o.p);
        o.st = 'va';
      } else {
        o.q = o.gite.clone();
        o.st = 'rentre';
      }
      return;
    }
    if (o.st === 'va' && !nuit) {
      o.q = o.gite.clone();
      o.st = 'rentre';
    }
    /* il marche le nez au sol, en zigzag */
    const d = Sphere.distance(o.p, o.q);
    if (d < 0.004) {
      if (o.st === 'rentre') {
        o.st = 'gite';
        o.t = 20;
      } else {
        o.st = 'mange';
        o.t = rnd(9, 14);
      }
      return;
    }
    _cnA.copy(o.q).addScaledVector(o.p, -o.p.dot(o.q)).normalize();
    _cnB.crossVectors(o.p, _cnA);
    _cnA.addScaledVector(_cnB, 0.7 * Math.min(1, d * 20) * Math.sin(this.now * 0.6)).normalize();
    for (const t of arbres)
      if (!t.dead && Sphere.distance(t.p, o.p) < 0.022) {
        _cnB
          .copy(o.p)
          .sub(t.p)
          .addScaledVector(o.p, -o.p.dot(_cnB.copy(o.p).sub(t.p)))
          .normalize();
        _cnA.addScaledVector(_cnB, 0.9).normalize();
      }
    o.h
      .lerp(_cnA, Math.min(1, dt * 1.8))
      .addScaledVector(o.p, -o.h.dot(o.p))
      .normalize();
    _cnB
      .copy(o.p)
      .addScaledVector(o.h, dt * 0.0085)
      .normalize();
    if (Planete.altitude(_cnB) > NIVEAU_DES_TERRES && !Planete.estMouille(_cnB, 0.004)) o.p.copy(_cnB);
    else o.h.negate();
    o.w += dt * 6.4;
    o.v = 1;
  }

  /* au pied de la termitière, du côté d'où l'on vient */
  devant(t, d) {
    _cnA.copy(d).addScaledVector(t, -t.dot(d)).normalize();
    return t.clone().addScaledVector(_cnA, 0.021).normalize();
  }

  dessiner(rdt, now) {
    for (const m of cnTous) m.count = 0;
    if (relief.play || positionDeVue.d > 18) return;
    if (this.E)
      for (const e of this.E) {
        if (!e.la || !Regard.estAutour(e.p, 0.4) || Regard.estCache(e.p)) continue;
        const vol = e.st === 'vole',
          ch = e.st === 'chante' ? 1 : 0;
        Dessin.repereEn(
          e.p,
          e.h,
          e.y + 0.001,
          1.75,
          vol ? -0.08 - 0.3 * e.ro : ch ? -0.12 + 0.015 * Math.sin(now * 40) : 0,
          vol ? 0.75 * e.ro : 0
        );
        _cnM.copy(_zM);
        Dessin.ajouter(cnEngou, _cnM);
        /* la bouche s'ouvre d'une oreille à l'autre */
        Dessin.ajouter(cnBec, Dessin.attacher(_cnN, _cnM, 0, 0.012, 0.027, -0.22 + 0.95 * Math.max(e.g, 0.25 * ch), 0, 0));
        const b = vol ? (Math.sin(now * 0.8 + e.ph) > 0.35 ? 0.55 : 0.15 + 0.85 * Math.sin(now * 9 + e.ph)) : -0.1;
        for (const k of [1, -1])
          Dessin.ajouter(
            k > 0 ? cnAileD : cnAileG,
            Dessin.attacher(_cnN, _cnM, k * 0.012, 0.016, 0.014, 0, k * (vol ? 0.15 : 1.32), k * b)
          );
      }
    const o = this.O;
    if (o && o.k > 0.02 && Regard.estAutour(o.p, 0.4)) {
      Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 8));
      const mange = o.st === 'mange',
        g = Planete.rayonDuSol(o.vp),
        w = o.w;
      Dessin.repereEn(o.vp, o.h, g + 0.004 * Math.abs(Math.sin(w)) * o.v, 1.9 * o.k, mange ? 0.14 : 0, 0.03 * Math.sin(w) * o.v);
      _cnM.copy(_zM);
      Dessin.ajouter(cnOrycte, _cnM);
      const fl = mange ? 0.55 + 0.12 * Math.sin(now * (o.gr ? 11 : 3)) : 0.32 + 0.1 * Math.sin(now * 1.7);
      Dessin.attacher(_cnN, _cnM, 0, 0.062, 0.05, fl, 0.16 * Math.sin(now * 0.9), 0);
      _cnO.copy(_cnN);
      Dessin.ajouter(cnTete, _cnO);
      /* une oreille devant, une oreille derrière */
      for (const k of [1, -1])
        Dessin.ajouter(
          cnOreille,
          Dessin.attacher(
            _cnN,
            _cnO,
            k * 0.0085,
            0.014,
            0.004,
            -0.5 - fl + 0.35 * Math.sin(now * 1.3 + k * 1.4),
            k * 0.5 + 0.4 * Math.sin(now * 0.8 + k),
            -k * 0.3
          )
        );
      for (const [k, z, ph] of [
        [1, 0.034, 0],
        [-1, 0.034, Math.PI],
        [1, -0.032, Math.PI],
        [-1, -0.032, 0]
      ]) {
        const gratte = mange && z > 0 && o.gr;
        Dessin.ajouter(
          cnPatte,
          Dessin.attacher(
            _cnN,
            _cnM,
            k * 0.019,
            0.044,
            z,
            gratte ? -0.5 + 0.75 * Math.sin(now * 13 + (k > 0 ? 0 : Math.PI)) : 0.55 * Math.sin(w + ph) * o.v,
            0,
            0
          )
        );
      }
      Dessin.ajouter(cnQueue, Dessin.attacher(_cnN, _cnM, 0, 0.056, -0.054, 0.25, 0.14 * Math.sin(w * 0.5 + now * 0.4), 0));
    }
  }

  raconter(L) {
    if (positionDeVue.d > 16) return;
    if (this.E)
      for (const e of this.E)
        if (e.la && Regard.estAutour(e.p, 0.12))
          L.push({
            k: 'lieu',
            p: e.p,
            o: e,
            t:
              e.st === 'vole'
                ? 'L’engoulevent chasse la bouche ouverte'
                : e.st === 'chante'
                  ? 'L’engoulevent ronronne. On dirait un rouet, très loin'
                  : 'Une feuille morte. Non : elle a fermé les yeux'
          });
    const o = this.O;
    if (o && o.k > 0.5 && Regard.estAutour(o.p, 0.14))
      L.push({
        k: 'lieu',
        p: o.p,
        o,
        t: o.st === 'mange' ? 'L’oryctérope écoute les termites, puis il gratte' : 'Un oryctérope. Presque personne ne l’a jamais vu'
      });
  }
}
const chasseursDeNuit = new ChasseursDeNuit();
const _cnA = new V3(),
  _cnB = new V3(),
  _cnM = new THREE.Matrix4(),
  _cnN = new THREE.Matrix4(),
  _cnO = new THREE.Matrix4();
const cnEcorce = ['#8a7358', '#6d5a44', '#a48c6c', '#574634', '#bca888'];
const cnEngou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0145, 10, 7), '#8a7358', Forme.place(0, 0.012, 0, 0.95, 0.72, 1.9)],
      [Forme.sphere(0.0125, 9, 7), '#7c664c', Forme.place(0, 0.0165, 0.024, 1.05, 0.72, 0.95)],
      [Forme.boite(0.016, 0.0025, 0.036), '#6d5a44', Forme.place(0, 0.011, -0.038)],
      /* les taches d'écorce */
      ...Array.from({ length: 15 }, (_, i) => [
        Forme.sphere(0.0034, 6, 4),
        cnEcorce[(i % 4) + 1],
        Forme.place(0.0085 * Math.sin(i * 2.4), 0.0212 - 0.003 * Math.abs(Math.sin(i * 2.4)), 0.022 - i * 0.0034, 0.7, 0.3, 1.6)
      ]),
      ...[0, 1, 2].map(i => [Forme.boite(0.0162, 0.0012, 0.0022), '#4c3d2e', Forme.place(0, 0.0127, -0.03 - 0.009 * i)]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0038, 7, 5), '#17110d', Forme.place(k * 0.0104, 0.0195, 0.0265, 0.6, 1, 1)],
        [Forme.sphere(0.0036, 6, 4), '#7c664c', Forme.place(k * 0.0106, 0.0215, 0.0262, 0.75, 0.55, 1.1)]
      ])
    ]),
    2,
    0.0014
  ),
  cnBec = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0098, 9, 5), '#a48c6c', Forme.place(0, -0.001, 0.0015, 1.05, 0.24, 0.75)],
      [Forme.sphere(0.0078, 8, 4), '#e08a90', Forme.place(0, 0.0005, 0.0012, 1, 0.16, 0.7)],
      [Forme.cone(0.0016, 0.004, 4), '#2e241c', Forme.place(0, 0, 0.0092, 1, 1, 1, Math.PI / 2)]
    ]),
    2,
    0.001
  ),
  cnLAile = k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.019, 9, 4), '#83694c', Forme.place(k * 0.016, 0, -0.004, 1.05, 0.1, 0.62)],
        [Forme.sphere(0.019, 9, 4), '#5d4a37', Forme.place(k * 0.043, 0, -0.011, 1.15, 0.08, 0.42, 0, k * 0.35)],
        [Forme.sphere(0.0048, 7, 4), '#f6f0e2', Forme.place(k * 0.049, 0.0009, -0.013, 1, 0.3, 1.3)],
        ...[0, 1, 2, 3].map(i => [
          Forme.boite(0.0022, 0.0009, 0.014),
          cnEcorce[(i % 2) + 2],
          Forme.place(k * (0.008 + 0.008 * i), 0.0018, -0.005)
        ])
      ]),
      2,
      0.0012
    ),
  cnAileD = cnLAile(1),
  cnAileG = cnLAile(-1),
  cnOrycte = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 12, 9), '#b59a86', Forme.place(0, 0.066, -0.014, 0.82, 0.86, 1.25)],
      [Forme.sphere(0.029, 11, 8), '#bda390', Forme.place(0, 0.059, 0.026, 0.82, 0.86, 1.15)],
      [Forme.sphere(0.028, 10, 7), '#a58a78', Forme.place(0, 0.05, -0.034, 0.92, 0.8, 0.95)]
    ]),
    1,
    0.0028
  ),
  cnTete = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0165, 10, 7), '#bda390', Forme.place(0, 0, 0.004, 0.85, 0.95, 1.35)],
      [Forme.cylindre(0.0062, 0.0125, 0.046, 9), '#c9ae9a', Forme.place(0, -0.004, 0.036, 1, 1, 1, Math.PI / 2 + 0.1)],
      [Forme.sphere(0.0072, 8, 6), '#d8b4a4', Forme.place(0, -0.0065, 0.0595, 1, 0.85, 0.7)],
      ...[1, -1].map(k => [Forme.sphere(0.0016, 5, 4), '#6a4c44', Forme.place(k * 0.003, -0.006, 0.0645)]),
      ...Forme.yeux(0.0112, 0.0045, 0.0165, 0.0021)
    ]),
    1,
    0.0024
  ),
  cnOreille = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.012, 9, 6), '#b59a86', Forme.place(0, 0.021, 0, 0.55, 1.9, 0.28)],
      [Forme.sphere(0.0098, 8, 5), '#dcb8a8', Forme.place(0, 0.021, 0.0016, 0.5, 1.75, 0.24)]
    ]),
    2,
    0.0019
  ),
  cnPatte = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0105, 0.0072, 0.036, 8), '#8d7464', Forme.place(0, -0.018, 0)],
      [Forme.sphere(0.0092, 8, 5), '#7a6354', Forme.place(0, -0.039, 0.0035, 0.95, 0.6, 1.3)],
      ...[-1, 0, 1].map(i => [Forme.cone(0.002, 0.0075, 4), '#e6dcc8', Forme.place(i * 0.0042, -0.041, 0.0155, 1, 1, 1, Math.PI / 2 + 0.2)])
    ]),
    4,
    0.0021
  ),
  cnQueue = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cone(0.0155, 0.085, 9), '#b59a86', Forme.place(0, -0.006, -0.038, 1, 1, 1, -Math.PI / 2 - 0.15)]]),
    1,
    0.0024
  );
const cnTous = [cnEngou, cnBec, cnAileD, cnAileG, cnOrycte, cnTete, cnOreille, cnPatte, cnQueue];
chasseursDeNuit.brancher();
