/* ================= v401 : le vieux rendez-vous des cigognes =================
   Sur un grand tronc mort, il y a un nid que personne n'a vu commencer. Chaque printemps il arrive le premier, remet quelques branches, et regarde le sud. Elle arrive quelques jours plus tard.
   Ils renversent la tête et claquent du bec : c'est ainsi qu'ils se reconnaissent. Les petits se lèvent dans le nid, battent des ailes sans partir, puis partent. À la fin de l'été le tronc est vide, et le nid un peu plus haut. */
class Cigognes extends Systeme {
  on = 1;
  essai = 4;
  N = null;
  st = { retours: 0, claquements: 0, branches: 0, repas: 0, envols: 0 };

  constructor() {
    super('CIG');
  }

  recommencer() {
    this.N = null;
    this.essai = 4;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const L = [];
    for (const r of ruisseaux.R || [])
      for (let i = 4; i < r.P.length - 3; i += 3) {
        const o = r.P[i];
        if (o.lac) continue;
        for (const s of [1, -1]) {
          const p = o.p
              .clone()
              .addScaledVector(o.n, s * 0.07)
              .normalize(),
            v = Planete.altitude(p);
          if (!Planete.convientAuxCerfs(p) || Planete.estMouille(p, 0.02) || v < 0.02) continue;
          /* au pays des chênes et des hêtres */
          const T = Sphere.plusProche(arbres, p, 0.2, t => !t.dead && !t.sap && t.amt > 1.2);
          if (!T || ArbreParArbre.caduc(T) < 0.7) continue;
          let e = Planete.pente(p);
          for (const t of arbres) if (!t.dead && Sphere.distance(t.p, p) < 0.045) e += 1;
          for (const t of rochers) if (!t.dead && Sphere.distance(t.p, p) < 0.02) e += 3;
          L.push({ p, e, eau: o.p });
        }
      }
    if (!L.length) return;
    L.sort((a, b) => a.e - b.e);
    const { p, eau } = L[0],
      g = hasardSeme(Math.abs(Math.floor(p.x * 99991)) + 401);
    this.N = { p, h: Sphere.capTire(p, g), H: 0.3 * CIGN, eau: Sphere.decalerVers(eau, p, 0.012) };
    this.C = [0, 1].map(i => ({ i, st: 'loin', p: p.clone(), y: 0, h: this.N.h.clone(), t: 0, k: 0, ny: 0, cl: 0, u: 0, d: 0, br: 0 }));
    this.s0 = null;
  }

  /* le nid est au-dessus du sol, et gagne un doigt par an */
  haut() {
    return Planete.rayonDuSol(this.N.p) + this.N.H + 0.027 * CIGN * this.epais();
  }
  epais() {
    return Math.min(2, 0.9 + 0.08 * ((memoireDePlanete.m && memoireDePlanete.m.CG) || 0));
  }

  /* où elles en sont dans l'année : [là, petits 0..1] */
  static annee(i) {
    const s = ArbreParArbre.saison();
    return { la: s > (i ? 0.3 : 0.12) && s < 1.93 - 0.05 * i, petits: s > 0.75 && s < 1.82 ? adoucirEntre(0.75, 1.6, s) : 0, s };
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.N) {
      if (!this.monTour(dt)) return;
      this.essai = 9;
      return this.peupler();
    }
    const vu = Regard.estAutour(this.N.p, 0.6),
      nuit = Horloge.faitNuit(this.N.p);
    for (const c of this.C) this.mener(c, dt, vu, nuit);
    const [a, b] = this.C;
    if (vu && !nuit && a.st === 'nid' && b.st === 'nid') {
      this.tc = (this.tc ?? 6) - dt;
      if (this.tc <= 0) {
        this.tc = rnd(26, 60);
        a.cl = 5;
        b.cl = 4.6;
        this.st.claquements++;
      }
    }
    for (const c of this.C) c.cl = Math.max(0, c.cl - dt);
    const e = Cigognes.annee(0);
    if (this.s0 && e.s < 0.1 && this.s0 > 3) {
      const m = memoireDePlanete.m;
      if (m) m.CG = (m.CG || 0) + 1;
      memoireDePlanete.sale = 1;
    }
    if (this.s0 !== null && this.s0 < 1.82 && e.s >= 1.82) this.st.envols++;
    this.s0 = e.s;
  }

  voler(c, q, y, dur, nx) {
    c.st = 'vole';
    c.p0 = c.p.clone();
    c.y0 = c.y;
    c.q = q.clone();
    c.y1 = y;
    c.u = 0;
    c.dur = dur;
    c.nx = nx;
  }

  mener(c, dt, vu, nuit) {
    const e = Cigognes.annee(c.i),
      N = this.N;
    c.t -= dt;
    if (c.st === 'loin') {
      if (!e.la) return;
      /* du sud, très haut, en planant */
      c.p.copy(Sphere.decaler(N.p, 0.55, 2 + c.i * 0.4, _cigA));
      c.y = R + 1.5;
      this.voler(c, N.p, this.haut(), 15, 'nid');
      this.st.retours++;
      return;
    }
    if (c.st === 'vole') {
      c.u = Math.min(1, c.u + dt / c.dur);
      const u = c.u * c.u * (3 - 2 * c.u);
      _cigA.copy(c.p);
      const w = c.nx === 'nid' && c.dur > 9 ? 0.055 * Math.sin(u * Math.PI) : 0.012 * Math.sin(u * Math.PI);
      c.p.copy(c.p0).lerp(c.q, u).normalize();
      /* elle ne vient jamais tout droit : elle tourne dans l'air chaud */
      Sphere.decaler(c.p, w, u * 11, c.p);
      c.y = c.y0 + (c.y1 - c.y0) * u + (c.dur > 9 ? 0.25 : 0.12) * Math.sin(u * Math.PI);
      _cigA.sub(c.p).negate().addScaledVector(c.p, -_cigA.dot(c.p));
      if (_cigA.lengthSq() > 1e-12)
        c.h
          .lerp(_cigA.normalize(), Math.min(1, dt * 5))
          .addScaledVector(c.p, -c.h.dot(c.p))
          .normalize();
      if (c.u < 1) return;
      c.st = c.nx;
      c.p.copy(c.q);
      c.t = c.st === 'nid' ? rnd(12, 24) : rnd(14, 26);
      if (c.st === 'nid') {
        if (c.br) this.st.branches++;
        if (c.po) this.st.repas++;
        c.nour = c.po && e.petits > 0 ? 4 : 0;
        c.br = c.po = 0;
      }
      if (c.st === 'loin') c.k = 0;
      return;
    }
    if (!e.la) {
      if (c.st !== 'nid') return this.voler(c, N.p, this.haut(), 4, 'nid');
      return this.voler(c, Sphere.decaler(N.p, 0.6, 2 + c.i * 0.3, _cigA), R + 1.6, 16, 'loin');
    }
    c.nour = Math.max(0, (c.nour || 0) - dt);
    if (c.st === 'nid') {
      Sphere.decaler(N.p, this.C[1 - c.i].st === 'nid' ? 0.0065 : 0.0006, c.i * Math.PI + 0.7, c.p);
      c.y = this.haut();
      const o = this.C[1 - c.i];
      /* l'une garde, l'autre va aux champs */
      if (c.t > 0 || nuit || Planete.pleut(N.p) || c.cl > 0 || (o.st !== 'nid' && Cigognes.annee(o.i).la && o.st !== 'loin')) return;
      const q = Sphere.autourDe(N.eau, 0.035, q => Planete.convientALaCourse(q) && !Planete.estMouille(q, 0.008), 16);
      c.t = 5;
      if (q) this.voler(c, q, Planete.rayonDuSol(q), 3.6, 'pre');
      return;
    }
    /* au pré : trois pas, un coup de bec */
    c.y = Planete.rayonDuSol(c.p);
    c.v = 0;
    if (vu && c.t % 4 > 2.2) {
      if (!c.tg || Sphere.distance(c.p, c.tg) < 0.004) c.tg = Sphere.autourDe(c.p, 0.03, Planete.convientALaCourse, 8);
      if (c.tg) {
        _cigA.copy(c.tg).addScaledVector(c.p, -c.p.dot(c.tg)).normalize();
        c.h
          .lerp(_cigA, Math.min(1, dt * 3))
          .addScaledVector(c.p, -c.h.dot(c.p))
          .normalize();
        c.p.addScaledVector(c.h, dt * 0.007).normalize();
        c.v = 1;
      }
    }
    if (c.t <= 0 || nuit) {
      if (e.petits > 0) c.po = 1;
      else c.br = 1;
      this.voler(c, N.p, this.haut(), 3.8, 'nid');
    }
  }

  dessiner(rdt, now) {
    for (const m of cigTous) m.count = 0;
    if (!this.N || relief.play || Dessin.auLoin(21)) return;
    const N = this.N,
      y0 = Planete.rayonDuSol(N.p);
    if (!Regard.estAutour(N.p, 0.75)) return;
    Dessin.repereEn(N.p, N.h, y0 - 0.006, CIGN);
    _cigM.copy(_zM);
    Dessin.ajouter(cigTronc, _cigM);
    const ep = this.epais();
    Dessin.attacher(_cigN, _cigM, 0, 0.304, 0);
    _cigN.scale(_cigA.set(CIGL, ep * 1.5, CIGL));
    Dessin.ajouter(cigNid, _cigN);
    const pt = Cigognes.annee(0).petits,
      nour = this.C.some(c => c.nour > 0);
    if (pt > 0)
      for (let i = 0; i < 3; i++) {
        const s = (0.42 + 0.5 * pt) * (CIGS / CIGN),
          a = i * 2.1 + 0.5,
          saut = pt > 0.8 && Math.sin(now * 0.6 + i * 2) > 0.7 ? 1 : 0;
        Dessin.attacher(
          _cigN,
          _cigM,
          Math.cos(a) * 0.028,
          0.3 + 0.027 * ep + 0.002 + saut * 0.008 * Math.abs(Math.sin(now * 5)),
          Math.sin(a) * 0.028,
          0,
          a + 2 + 0.4 * Math.sin(now * 0.5 + i)
        );
        _cigN.scale(_cigA.setScalar(s));
        _cigO.copy(_cigN);
        this.corps(_cigO, {
          cou: nour ? -0.5 + 0.25 * Math.sin(now * 9 + i) : 0.1 * Math.sin(now + i),
          ny: 0.4 * Math.sin(now * 0.8 + i * 2),
          aile: saut ? 1 : 0,
          now,
          assis: pt < 0.75,
          petit: 1
        });
      }
    for (const c of this.C) {
      if (c.st === 'loin') continue;
      const vol = c.st === 'vole',
        cl = c.cl > 0 ? adoucirEntre(0, 0.5, c.cl) * adoucirEntre(0, 0.5, 5 - c.cl) : 0,
        pique = c.st === 'pre' && !c.v && c.t % 4 < 1.1 ? Math.sin(((c.t % 4) / 1.1) * Math.PI) : 0;
      c.k += ((vol ? 1 : 0) - c.k) * Math.min(1, rdt * 5);
      Dessin.repereEn(c.p, c.h, c.y + (vol ? 0 : 0.0468 * CIGS), CIGS, 0, vol ? 0.12 * Math.sin(now * 0.7 + c.i) : 0);
      _cigO.copy(_zM);
      const couve = c.st === 'nid' && pt === 0 && Cigognes.annee(0).s > 0.5 && c.i === 1 && !cl;
      if (couve) Dessin.attacher(_cigO, _zM, 0, -0.036, 0);
      const plane = vol && c.dur > 9 && c.u < 0.9;
      this.corps(_cigO, {
        cou: vol ? 0.95 : cl ? -1.9 * cl : c.nour > 0 ? 1 + 0.2 * Math.sin(now * 7) : 1.25 * pique,
        ny: vol || cl || pique ? 0 : 0.6 * Math.sin(Dessin.parPaliers(now * 0.35 + c.i * 3) * 2),
        bec: cl ? Math.abs(Math.sin(now * 34 + c.i)) : 0,
        aile: c.k,
        plane,
        now: now + c.i,
        assis: couve,
        v: c.v && c.st === 'pre',
        vol: c.k,
        br: c.br && vol
      });
    }
  }

  /* une cigogne entière, à partir du milieu du corps */
  corps(M, o) {
    Dessin.ajouter(cigCorps, M);
    const pl = o.vol || 0;
    if (!o.assis)
      for (const s of [1, -1])
        Dessin.ajouter(
          cigPatte,
          Dessin.attacher(_cigN, M, s * 0.0055, -0.006, -0.002, 1.45 * pl + (o.v ? s * 0.45 * Math.sin(o.now * 6) : 0))
        );
    const a = o.aile || 0;
    if (a > 0.08) {
      const b = o.plane ? 0.1 + 0.05 * Math.sin(o.now * 1.3) : 0.75 * Math.sin(o.now * 8);
      for (const s of [1, -1]) {
        Dessin.attacher(_cigN, M, s * 0.009, 0.008, 0.003, 0, 0, s * (b * a + 0.05));
        _cigN.scale(_cigA.set(a, 1, 1));
        Dessin.ajouter(s > 0 ? cigAileD : cigAileG, _cigN);
      }
    }
    Dessin.attacher(_cigN, M, 0, 0.008, 0.017, o.cou || 0, o.ny || 0);
    Dessin.ajouter(cigCou, _cigN);
    /* le bec du bas : il claque */
    _cigP.copy(_cigN);
    Dessin.ajouter(cigBec, Dessin.attacher(_cigN, _cigP, 0, 0.0355, 0.0125, 0.24 * (o.bec || 0)));
    if (o.br) Dessin.ajouter(cigBranche, Dessin.attacher(_cigN, _cigP, 0, 0.034, 0.036));
  }

  encombrer(O, vc, cv) {
    if (this.N && this.N.p.dot(vc) > cv) O.push({ p: this.N.p, r: 0.012, k: 'c', o: this.N });
  }

  raconter(L) {
    if (!this.N || !Regard.estAutour(this.N.p, 0.35)) return;
    const [a, b] = this.C,
      n = (memoireDePlanete.m && memoireDePlanete.m.CG) || 0,
      e = Cigognes.annee(0);
    L.push({
      k: 'lieu',
      p: this.N.p,
      o: this.N,
      t:
        a.cl > 0
          ? 'La tête renversée, elles claquent du bec. C’est bien toi ? C’est bien moi'
          : a.st === 'loin' && b.st === 'loin'
            ? e.s > 1.9
              ? 'Le nid est vide. Elles reviendront au printemps, sur ce tronc et pas un autre'
              : 'Le vieux nid attend'
            : b.st === 'loin'
              ? 'Il est arrivé le premier. Il arrange les branches, et regarde le sud'
              : e.petits > 0.8
                ? 'Les petits battent des ailes au bord du nid. Pas encore'
                : e.petits
                  ? 'Trois petites cigognes dans le grand nid'
                  : n > 1
                    ? `Le nid des cigognes. Elles y reviennent depuis ${n} ans au moins`
                    : 'Le nid des cigognes, plus vieux qu’elles'
    });
  }
}
/* la taille du vieux tronc, et celle des oiseaux */
const CIGN = 2.7,
  CIGS = TAILLES.cigogne,
  CIGL = 2.1; /* le nid, large comme deux oiseaux */
const cigognes = new Cigognes();
const _cigA = new V3(),
  _cigM = new THREE.Matrix4(),
  _cigN = new THREE.Matrix4(),
  _cigO = new THREE.Matrix4(),
  _cigP = new THREE.Matrix4();
const cigBrins = (n, r, y, e, g) =>
  Array.from({ length: n }, (_, i) => {
    const a = i * 2.4,
      t = a + 1.35 + 0.5 * Math.sin(i * 5),
      h = y + e * ((i * 0.7549) % 1),
      q = r * (0.82 + 0.25 * ((i * 0.57) % 1));
    return Forme.branche(
      Forme.point(Math.cos(a) * q - Math.cos(t) * g, h - 0.002, Math.sin(a) * q - Math.sin(t) * g),
      Forme.point(Math.cos(a) * q + Math.cos(t) * g, h + 0.003 * Math.sin(i * 3), Math.sin(a) * q + Math.sin(t) * g),
      0.0013,
      0.0007,
      ['#7a5c40', '#947252', '#63492f'][i % 3]
    );
  });
const cigTronc = Forme.enNombreAvecContour(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, -0.01, 0), 0.026, '#7d6a5a'],
          [new V3(0.001, 0.02, 0), 0.0165, '#8c7868'],
          [new V3(-0.003, 0.09, 0.002), 0.0128, '#a08d7c'],
          [new V3(0.003, 0.18, -0.002), 0.0108, '#ab9987'],
          [new V3(0, 0.26, 0), 0.0098, '#b5a392'],
          [new V3(0, 0.302, 0), 0.0112, '#a08d7c']
        ],
        9,
        4
      ),
      ...[
        [0.13, 0.4, 0.045, 0.03],
        [0.19, 2.6, 0.035, 0.026],
        [0.235, 4.5, 0.03, 0.02],
        [0.29, 1.2, 0.026, 0.012],
        [0.29, 3.3, 0.026, 0.012],
        [0.29, 5.4, 0.026, 0.012]
      ].map(([y, a, l, m]) =>
        Forme.branche(Forme.point(0, y, 0), Forme.point(Math.cos(a) * l, y + m, Math.sin(a) * l), 0.0055, 0.0026, '#a39080')
      )
    ]),
    1,
    0.003
  ),
  cigNid = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.CylinderGeometry(0.031, 0.02, 0.016, 13), '#6f543a', Forme.place(0, 0.008, 0)],
      [new THREE.CylinderGeometry(0.024, 0.024, 0.002, 12), '#c9ad74', Forme.place(0, 0.0165, 0)],
      ...cigBrins(SUR_TELEPHONE ? 34 : 54, 0.0305, 0.002, 0.016, 0.013)
    ]),
    1,
    0.002
  ),
  cigCorps = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0135, 11, 8), '#fbf8f1', Forme.place(0, 0.002, 0.003, 0.88, 0.92, 1.45, -0.18)],
      [Forme.sphere(0.008, 8, 6), '#ffffff', Forme.place(0, 0.0075, 0.0145, 0.85, 1.05, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.011, 9, 6), '#f3efe6', Forme.place(k * 0.009, 0.0045, -0.001, 0.38, 0.75, 1.45, -0.2)],
        [Forme.sphere(0.0095, 8, 5), '#23212a', Forme.place(k * 0.0072, 0.002, -0.0165, 0.42, 0.48, 1.6, -0.3)]
      ]),
      [Forme.boite(0.009, 0.002, 0.012), '#ffffff', Forme.place(0, -0.0005, -0.0215, 1, 1, 1, -0.2)]
    ]),
    5,
    0.0015
  ),
  cigCou = Forme.enNombreAvecContour(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, -0.003, -0.003), 0.0055, '#ffffff'],
          [new V3(0, 0.009, 0.003), 0.0036, '#ffffff'],
          [new V3(0, 0.021, 0.0015), 0.0028, '#fbf8f1'],
          [new V3(0, 0.032, 0.0035), 0.0029, '#ffffff']
        ],
        8,
        4
      ),
      [Forme.sphere(0.0049, 9, 7), '#ffffff', Forme.place(0, 0.0355, 0.0055, 0.88, 0.9, 1.15)],
      [Forme.cone(0.0021, 0.027, 6), '#e2502e', Forme.place(0, 0.0362, 0.0235, 0.85, 1, 0.75, Math.PI / 2 + 0.04)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0013, 6, 5), '#2a2320', Forme.place(k * 0.0036, 0.0365, 0.0085, 0.6, 0.9, 1.5)],
        [Forme.sphere(0.0005, 4, 3), '#ffffff', Forme.place(k * 0.0044, 0.037, 0.0092)]
      ])
    ]),
    5,
    0.0012
  ),
  cigBec = Forme.enNombre(
    Forme.assembler([[Forme.cone(0.0016, 0.0235, 6), '#c8401f', Forme.place(0, -0.0011, 0.0105, 0.85, 1, 0.6, Math.PI / 2 + 0.02)]]),
    5
  ),
  cigPatte = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.002, 0), Forme.point(0, -0.022, -0.002), 0.0019, 0.0011, '#e0603c'),
      Forme.branche(Forme.point(0, -0.022, -0.002), Forme.point(0, -0.046, 0), 0.0011, 0.0009, '#d8522e'),
      ...[-0.5, 0, 0.5].map(a =>
        Forme.branche(
          Forme.point(0, -0.0455, 0),
          Forme.point(Math.sin(a) * 0.0085, -0.0465, Math.cos(a) * 0.0085),
          0.0009,
          0.0005,
          '#d8522e'
        )
      )
    ]),
    10
  ),
  cigBranche = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(-0.018, 0, 0), Forme.point(0.02, 0.002, 0.002), 0.0012, 0.0006, '#7a5c40'),
      Forme.branche(Forme.point(0.006, 0.001, 0), Forme.point(0.014, 0.008, 0.002), 0.0007, 0.0004, '#7a5c40')
    ]),
    2
  );
/* l'aile : large, blanche devant, et de longs doigts noirs */
const cigLAile = k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.01, 8, 5), '#fbf8f1', Forme.place(k * 0.0115, 0, 0.0015, 1.35, 0.16, 0.85)],
      [Forme.sphere(0.01, 8, 5), '#2a2832', Forme.place(k * 0.0135, -0.0004, -0.008, 1.45, 0.13, 0.75)],
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.0075, 6, 4),
        '#23212a',
        Forme.place(k * (0.0265 + 0.0025 * Math.cos(i * 0.5)), 0, 0.0035 - i * 0.0031, 1.55, 0.1, 0.24, 0, k * (-0.12 + i * 0.17))
      ])
    ]),
    5,
    0.0011
  );
const cigAileD = cigLAile(1),
  cigAileG = cigLAile(-1);
const cigTous = [cigTronc, cigNid, cigCorps, cigCou, cigBec, cigPatte, cigBranche, cigAileD, cigAileG];
Z2M.push(cigBec, cigPatte, cigBranche);
cigognes.brancher();
