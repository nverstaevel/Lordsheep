/* ================= v93 : la mangrove =================
   Une vasière en pente, et la marée qui la couvre et la découvre. Tout le monde vit à son heure : crabes violonistes et ibis à marée basse, lamantins, poissons-archers et petits requins à marée haute, périophthalmes toujours au bord. */
class CrabeVioloniste extends Animal {}
class Periophtalme extends Animal {}
class Lamantin extends Animal {}
class RequinCitron extends Animal {}
class RatonLaveur extends Animal {}
const MGN = SUR_TELEPHONE ? { cr: 8, pe: 4, ib: 4, lu: 26 } : { cr: 14, pe: 6, ib: 6, lu: 46 },
  MGR = 0.135,
  MGV = () => ({
    on: 0,
    st: {},
    c: null,
    e: null,
    f: null,
    T: 0,
    E: [],
    C: [],
    P: [],
    I: null,
    L: null,
    A: null,
    S: [],
    R: null,
    G: [],
    Y: [],
    F: null,
    gt: 14,
    vt: 0,
    du: null,
    dt: 20
  });
class Mangrove extends Systeme {
  constructor() {
    super('MG');
    Object.assign(this, MGV());
  }

  recommencer() {
    Object.assign(this, MGV());
    for (const m of mgAll) m.count = 0;
    mgBoue.visible = mgEau.visible = false;
    if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
    const dur = q => !Planete.estPolaire(q) && !Planete.estDesert(q) && !Planete.estMouille(q, 0.02),
      H0 = [savane.c, bushAustralien.c, grandEte.c, biomes.des && biomes.des.p].filter(Boolean);
    let bs = -40,
      c = null,
      e = null;
    for (let i = 0; i < 320; i++) {
      const q = Sphere.chercherLieu(q => {
        const h = Planete.altitude(q);
        return h > -0.012 && h < 0.009 && Math.abs(q.y) < 0.78 && dur(q);
      }, 24);
      if (!q) continue;
      const g = new V3();
      let n = 0,
        m = 0,
        hi = 0;
      for (let k = 0; k < 24; k++) {
        const a = (k * TAU) / 24,
          x = Sphere.decaler(q, MGR * (k % 2 ? 0.95 : 0.55), a, _m1),
          h = Planete.altitude(x);
        g.addScaledVector(_m2.copy(x).sub(q), -clamp(h, -0.03, 0.03));
        if (h < -0.004) n++;
        if (h > 0.03) hi += h - 0.03;
        if (!dur(x)) m++;
      }
      g.addScaledVector(q, -g.dot(q));
      if (g.lengthSq() < 1e-12) continue;
      g.normalize();
      let l = 0;
      for (let k = -3; k <= 3; k++) {
        _m1
          .copy(q)
          .addScaledVector(g, MGR * 1.15)
          .addScaledVector(_m2.crossVectors(q, g), k * 0.03)
          .normalize();
        if (Planete.altitude(_m1) < -0.01) l++;
        _m1
          .copy(q)
          .addScaledVector(g, MGR * 2)
          .normalize();
        if (Planete.altitude(_m1) < -0.02) l++;
      }
      let s = l * 1.3 - Math.abs(n - 12) * 0.7 - m * 3 - hi * 260;
      for (const o of H0) s -= 24 * Math.max(0, 1 - Sphere.distance(q, o) / 0.36);
      if (jungle.c) {
        const a = Sphere.distance(q, jungle.c);
        s += a < 0.38 ? (-40 * (0.38 - a)) / 0.1 : Math.max(0, 6 - 10 * (a - 0.38));
      }
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, q) < MGR) s -= 1.1;
      for (const L of contemplation.walkers) if (L.kind === 'peng' && Sphere.distance(L.p, q) < 0.3) s -= 3;
      if (s > bs) {
        bs = s;
        c = q;
        e = g.clone();
      }
    }
    if (!c) return;
    Object.assign(this, { c: c.clone(), e, f: new V3().crossVectors(c, e).normalize(), on: 1 });
    this.T = mgMaree();
    mareeDeMangrove.maillageDuSol();
    for (const [s, l] of [
      [-0.32, 0.1],
      [-0.05, -0.48],
      [-0.12, 0.56],
      [0.3, 0.22],
      [0.34, -0.3],
      [-0.55, -0.4],
      [-0.5, 0.5]
    ]) {
      const p = this.pointEn(s + rnd(-0.05, 0.05), l + rnd(-0.05, 0.05));
      if (mgOk(p)) this.E.push({ p, h: Sphere.capAuHasard(p), s: rnd(0.92, 1.18), ph: rnd(0, 9) });
    }
    const lib = (q, a) => mgOk(q) && !this.E.some(E => Sphere.distance(E.p, q) < 0.02) && !this.C.some(o => Sphere.distance(o.b, q) < a),
      pr = (s0, s1, a = 0.013, n = 60) => {
        for (let i = 0; i < n; i++) {
          const q = this.pointEn(rnd(s0, s1), rnd(-0.6, 0.6));
          if (lib(q, a)) return q;
        }
        return this.pointEn((s0 + s1) / 2, rnd(-0.2, 0.2));
      };
    for (let i = 0; i < MGN.cr; i++) {
      const b = pr(-0.1, 0.5);
      this.C.push(
        Animal.naitre(
          b,
          { b, i, ma: i % 3 !== 2, c: MGCO[i % 6], sc: i % 3 === 2 ? 1.25 : 1.55, st: 'terrier', k: 0, bo: 1, pi: 0, tg: null, gl: 0 },
          CrabeVioloniste
        )
      );
    }
    for (let i = 0; i < MGN.pe; i++) this.P.push(Animal.naitre(pr(-0.2, 0.5), { i, sc: 1.5, st: 'bord', u: 1, na: 0, y: 0 }, Periophtalme));
    const E0 = this.E[0];
    this.I = {
      st: 'perche',
      t: 5,
      M: Array.from({ length: MGN.ib }, (_, i) => ({ i, ...ozOis(c), pk: rnd(0, 6), hd: 0, pas: 0, vp: null }))
    };
    for (const o of this.I.M) {
      const [q, y] = this.cible(o.i);
      o.p.copy(q);
      o.y = y;
    }
    const la = this.pointEn(1.7, 0.1);
    this.L = {
      M: [0, 1].map(i => Animal.naitre(i ? this.pointEn(1.72, 0.2) : la, { i, sc: i ? 0.62 : 1.3, y: 0, so: 0 }, Lamantin)),
      st: 'large',
      t: 2
    };
    this.A = {
      E: this.E[3] || E0,
      st: 'nage',
      t: 6,
      n: 0,
      M: [0, 1, 2].map(i => ({ i, a: i * 2.1, ph: rnd(0, 9), p: E0.p.clone(), h: Sphere.capAuHasard(E0.p) })),
      mo: null,
      ti: 0
    };
    this.S = [0, 1, 2].map(i => Animal.naitre(this.pointEn(0.9, -0.2 + 0.2 * i), { i, sc: 1.4, k: 0 }, RequinCitron));
    this.R = Animal.naitre(this.pointEn(-0.8, 0.1), { sc: 1.35, st: 'dort', t: 4, nid: this.pointEn(-0.72, 0.15), n: 0 }, RatonLaveur);
    this.F = {
      E: E0,
      o: 0,
      P: Array.from({ length: MGN.lu }, (_, i) => {
        const [x, z, y, r] = [
            [0, 0, 0.93, 0.21],
            [0.17, 0.06, 0.86, 0.15],
            [-0.17, 0.03, 0.87, 0.16],
            [0.03, -0.17, 0.85, 0.145],
            [-0.03, 0.17, 0.84, 0.14]
          ][i % 5],
          a = rnd(0, TAU),
          b = rnd(-0.35, 0.8),
          k = Math.sqrt(1 - b * b) * r * 1.13;
        return { th: rnd(0, TAU), w: rnd(3.1, 3.7), x: x + Math.cos(a) * k, z: z + Math.sin(a) * k, y: y + b * r * 0.7 };
      })
    };
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const T0 = this.T;
    this.T = mgMaree();
    if (this.T < 0.02 && T0 >= 0.02) this.noter('mgbasse', this.c);
    if (this.T > 0.98 && T0 <= 0.98) this.noter('mghaute', this.c);
    this.vivreCrabes(dt);
    this.vivrePeriophtalmes(dt);
    this.vivreIbis(dt);
    this.vivreLames(dt);
    this.vivrePoissons(dt);
    this.vivreRatons(dt);
    this.vivreGraines(dt);
    this.vivreLucioles(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 16) {
        const v = (k, p, a) => Regard.estAutour(p, a) && Carnet.inscrire(k);
        v('paletuvier', this.E[0].p, 0.1);
        if (this.C.some(m => m.k > 0.9)) v('violoniste', this.c, 0.1);
        v('periophtalme', this.P[0].p, 0.07);
        v('ibisrouge', this.I.M[0].p, 0.09);
        if (this.L.st !== 'large') v('lamantin', this.L.M[0].p, 0.09);
        if (this.A.k > 0.9) v('archerp', this.A.E.p, 0.06);
        if (this.S[0].k > 0.9 && this.T > 0.7) v('requincitron', this.S[0].p, 0.08);
        if (this.R.st !== 'dort') v('raton', this.R.p, 0.08);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of mgAll) m.count = 0;
    const vis = this.on && !relief.play && this.c.dot(contemplation.vc) > 0.3;
    mgBoue.visible = mgEau.visible = vis;
    if (vis) {
      this.dessinerNappe(now);
      const cv = Math.cos(0.85),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p),
        k8 = Math.min(1, rdt * 8),
        pro = positionDeVue.d < 17.5;
      for (const E of this.E)
        if (see(E.p)) {
          Dessin.repereEn(E.p, E.h, mgY(E.p), E.s);
          _mA.copy(_zM);
          Dessin.ajouter(mgTr, _mA);
          const w = 0.012 * leVent * Math.sin(now * 1.3 + E.ph);
          Dessin.attacher(_mC, _mA, 0, 0, 0, w, 0, w);
          Dessin.ajouter(mgTc, _mC);
        }
      for (const g of this.G)
        if (see(g.p)) {
          const f = g.st === 'flotte';
          Dessin.repereEn(
            g.p,
            g.h,
            f ? this.nombre(mgRo(g.p)) + 0.004 : mgY(g.p) + g.y - (g.st === 'plante' ? 0.012 : 0),
            1.25,
            f ? 1.35 + 0.1 * Math.sin(now * 2) : 0
          );
          Dessin.ajouter(mgPr, _zM);
        }
      for (const y of this.Y)
        if (see(y.p)) {
          const w = 0.05 * leVent * Math.sin(now * 2 + y.k * 9);
          Dessin.repereEn(y.p, y.h, mgY(y.p) - 0.003, 0.5 + 1.5 * y.k, w, w);
          Dessin.ajouter(mgPo, _zM);
        }
      if (pro)
        for (const m of this.C) {
          if (!see(m.b)) continue;
          Dessin.repereEn(m.b, m.h0 || (m.h0 = Sphere.capAuHasard(m.b)), mgY(m.b), 1.35);
          Dessin.ajouter(mgTrou, _zM);
          Dessin.ajouter(mgPel, _zM);
          if (m.bo > 0.05) {
            _zM.scale(_m1.setScalar(m.bo));
            Dessin.ajouter(mgBouc, _zM, _mK.set('#8f7a60'));
          }
          if (m.k < 0.05) continue;
          const fr = m.ma && m.st === 'dehors' && !m.moving,
            on = fr ? Math.max(0, Math.sin(now * 3.1 + m.i * 0.22)) : 0;
          m.pi += ((m.st === 'duel' && !m.moving ? 0.75 + 0.25 * Math.sin(now * 5 + m.i) : on) - m.pi) * Math.min(1, rdt * 12);
          Dessin.repereEn(
            m.p,
            m.h,
            mgY(m.p) + 0.002 * Math.abs(Math.sin(m.pas)) - 0.02 * (1 - m.k),
            m.sc * m.k,
            -0.25 * m.pi,
            0.06 * Math.sin(m.pas) * m.moving
          );
          _mA.copy(_zM);
          Dessin.ajouter(mgCr, _mA, _mK.set(m.c));
          for (const j of [1, -1]) {
            const gr = j === 1 && m.ma,
              s = gr ? 1.25 : 0.42;
            Dessin.attacher(
              _mC,
              _mA,
              j * 0.014,
              0.015,
              0.01,
              gr ? -1.25 * m.pi : -0.5 * Math.max(0, Math.sin(now * 5 + m.ph)) * (m.moving ? 0 : 1),
              j * (gr ? -0.75 + 0.5 * m.pi : -0.4),
              0
            );
            _mC.scale(_m1.set(j * s, s, s));
            Dessin.ajouter(mgPi, _mC, _mK.set(gr ? '#ffffff' : m.c));
          }
        }
      if (pro)
        for (const m of this.P) {
          m.vp.copy(m.p);
          if (!see(m.p)) continue;
          const v = m.u < 1;
          Dessin.repereEn(
            m.p,
            rvCap(m, rdt * 11),
            mgY(m.p) + m.y,
            m.sc,
            v ? -0.5 * Math.cos(Math.PI * m.u) : -0.12,
            0,
            v ? 0.3 * Math.sin(now * 20) : 0.12 * Math.sin(now * 1.4 + m.ph)
          );
          _mA.copy(_zM);
          Dessin.ajouter(mgPeC, _mA);
          const d = clamp(Math.min(m.na * 3, (2.2 - m.na) * 4), 0, 1);
          Dessin.attacher(_mC, _mA, 0, 0.02 + 0.012 * d, -0.006, 0, 0, 0);
          _mC.scale(_m1.set(1, 0.25 + 1.1 * d, 1));
          Dessin.ajouter(mgPeN, _mC);
        }
      for (const o of this.I.M)
        if (see(o.p)) {
          const v = o.u < 1,
            so = !v && this.I.st === 'vase' && !o.nx,
            pi = so && !o.tg,
            n = !v && !so && Horloge.soleil(o.p) < -0.05;
          o.hd +=
            ((pi ? 1.75 + 0.28 * Math.sin(now * 5.5 + o.ph) : v ? 1.05 : n ? 1.2 : so ? 0.5 + 0.2 * Math.sin(o.pas) : 0.05) - o.hd) *
            Math.min(1, rdt * 6);
          const y0 =
            so || (v && o.yb === 0 && o.u > 0.9) ? mgY(o.p) : Planete.rayonDuSol(o.p) + Math.max(o.y, mgY(o.p) - Planete.rayonDuSol(o.p));
          Dessin.repereEn(o.p, o.h, y0, 1.35, v ? 0.12 : pi ? 0.22 : 0, 0, 0);
          _mA.copy(_zM);
          Dessin.ajouter(mgIbC, _mA);
          Dessin.attacher(_mB, _mA, 0, 0.15, 0.042, o.hd, pi ? 0.35 * Math.sin(now * 0.9 + o.ph) : n ? 1.4 : 0, 0);
          Dessin.ajouter(mgIbH, _mB);
          Dessin.attacher(_mB, _mA, 0, 0.085, 0, 0, 0, 0);
          jgVole(_mB, 0.85 * Math.sin(now * 11 + o.ph), !v, '#ff3b2a', 1.35);
        }
      {
        const m = this.R;
        m.suivreEnDouceur(k8);
        if (see(m.vp))
          jgQF(jgQd.rat, m, rdt, now, {
            dy: mgY(m.vp) - Planete.rayonDuSol(m.vp),
            co: m.st === 'dort',
            up: m.st === 'mange' ? 0.8 : 0,
            gr: m.st === 'lave' || m.st === 'mange',
            hd: m.st === 'lave' ? 0.35 : m.st === 'mange' ? 0.3 : 0.1,
            ny: m.st === 'lave' ? 0.6 * Math.sin(now * 0.8) : undefined
          });
      }
      for (const m of this.L.M) {
        m.suivreEnDouceur(Math.min(1, rdt * 4));
        if (!see(m.vp)) continue;
        const r = mgRo(m.vp),
          w = r < 1.1 ? Math.max(this.nombre(r), R + 0.012) : R + 0.012;
        m.pas += rdt * (m.moving ? 3.4 : 1.4);
        m.sy = (m.sy || 0) + ((m.so > 0 ? 0.028 : 0.002) - (m.sy || 0)) * Math.min(1, rdt * 2.4);
        Dessin.repereEn(m.vp, m.h, w - 0.05 * m.sc + m.sy, m.sc, (m.so > 0 ? -0.2 : 0.04) + 0.05 * Math.sin(m.pas), 0);
        _mA.copy(_zM);
        Dessin.ajouter(mgLaC, _mA);
        Dessin.attacher(_mC, _mA, 0, 0, -0.145, 0.32 * Math.sin(m.pas - 0.8), 0, 0);
        Dessin.ajouter(mgLaQ, _mC);
      }
      const A = this.A;
      if (A.k > 0.05) {
        for (const m of A.M)
          if (see(m.p)) {
            Dessin.repereEn(
              m.p,
              m.h,
              this.nombre() - 0.012 - 0.05 * (1 - A.k),
              1.5 * A.k,
              A.mo && m.i === 0 ? -0.75 : 0,
              0,
              0.12 * Math.sin(now * 7 + m.ph)
            );
            Dessin.ajouter(mgArP, _zM);
          }
        if (A.mo && see(A.E.p)) {
          Sphere.decaler(A.E.p, 0.0165, A.mo.a, _m1);
          Dessin.repereEn(_m1, A.E.h, this.nombre() + A.mo.y, 1.5, A.mo.v ? now * 9 : 0);
          Dessin.ajouter(mgMo, _zM);
        }
      }
      for (const m of this.S) {
        m.suivreEnDouceur(k8);
        if (m.k < 0.05 || !see(m.vp)) continue;
        const r = mgRo(m.vp),
          w = r < 1.1 ? Math.max(this.nombre(r), R + 0.01) : R + 0.01;
        Dessin.repereEn(m.vp, m.h, w - 0.02, m.sc * m.k, 0, 0, 0.2 * Math.sin(now * 5 + m.ph));
        Dessin.ajouter(mgRq, _zM);
      }
      const F = this.F;
      if (F.k > 0.02 && see(F.E.p)) {
        Dessin.repereEn(F.E.p, F.E.h, mgY(F.E.p), F.E.s);
        _mA.copy(_zM);
        for (const p of F.P) {
          const b = Math.max(0, Math.cos(p.th)) ** 4 * F.k;
          if (b < 0.04) continue;
          Dessin.attacher(_mC, _mA, p.x, p.y, p.z, 0, 0, 0);
          _mC.scale(_m1.setScalar(0.35 + 1.5 * b));
          Dessin.ajouter(mgLu, _mC);
        }
      }
    }
    for (const m of mgAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  toucher(p) {
    if (!this.on || Sphere.distance(p, this.c) > MGR * 1.3) return;
    for (const m of this.C) if (Sphere.distance(m.p, p) < 0.03) m.al = 3;
    for (const m of this.P) if (Sphere.distance(m.p, p) < 0.02) m.t = 0;
    if (this.I.st === 'vase' && this.I.M.some(o => Sphere.distance(o.p, p) < 0.02))
      for (const o of this.I.M)
        if (!o.nx && o.u >= 1) {
          o.dl = rnd(0, 0.4);
          o.nx = [Sphere.autourDe(o.p, 0.04, mgOk, 9) || o.p.clone(), 0];
          o.tg = null;
        }
    if (this.E.some(E => Sphere.distance(E.p, p) < 0.02)) this.gt = 0;
    for (const m of this.L.M) if (Sphere.distance(m.p, p) < 0.03) m.nt = 0;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      bas = this.T < 0.3;
    for (const m of this.C)
      if (m.k > 0.5)
        at(
          'violoniste',
          m,
          { duel: 'Deux crabes se serrent la pince. Très fort', rentre: 'Le crabe rentre chez lui, de travers mais vite' }[m.st] ||
            (m.ma
              ? 'Le crabe violoniste salue, de sa pince trop grande : venez voir mon terrier'
              : 'La crabe violoniste choisit : elle regarde qui salue le mieux')
        );
      else
        at(
          'violoniste',
          m,
          this.T > 0.4
            ? 'Le crabe a fermé sa porte avec une boule de boue, en attendant que la mer passe'
            : 'Un terrier de crabe. Quelqu’un attend, juste en dessous',
          m.b
        );
    for (const m of this.P)
      at(
        'periophtalme',
        m,
        m.st === 'perche'
          ? 'Un poisson perché dans un arbre. Tout va bien'
          : m.na > 0
            ? 'Le périophthalme dresse sa nageoire : c’est ma flaque'
            : 'Le périophthalme, un poisson qui préfère marcher'
      );
    for (const o of this.I.M)
      at(
        'ibisrouge',
        o,
        this.I.st === 'vase'
          ? 'L’ibis rouge sonde la vase. Les crabes qu’il mange le rendent rouge'
          : Horloge.soleil(o.p) < 0
            ? 'Les ibis rouges dorment : l’arbre a l’air en fleurs'
            : 'Les ibis attendent que l’eau redescende'
      );
    for (const m of this.L.M)
      at(
        'lamantin',
        m,
        this.L.st === 'large'
          ? 'Les lamantins attendent la marée'
          : m.i
            ? 'Le petit lamantin nage contre sa mère, sous la nageoire'
            : 'Le lamantin broute. On l’appelle la vache de mer, et il ne s’en vexe pas'
      );
    if (this.A.k > 0.5)
      at(
        'archerp',
        this.A,
        this.A.mo
          ? 'Le poisson-archer vise. Il corrige même la déformation de l’eau'
          : 'Des poissons-archers patrouillent entre les racines',
        this.A.E.p
      );
    for (const m of this.S)
      if (m.k > 0.5)
        at(
          'requincitron',
          m,
          this.T > 0.7
            ? 'Un bébé requin-citron. Les grands ne passent pas entre les racines'
            : 'Les petits requins attendent la marée au large'
        );
    at(
      'raton',
      this.R,
      {
        dort: 'Le raton crabier dort jusqu’à la prochaine marée basse',
        lave: 'Le raton crabier fouille l’eau du bout des doigts, en regardant ailleurs',
        mange: 'Le raton crabier mange, assis, à deux mains'
      }[this.R.st] || 'Le raton crabier fait le tour des flaques'
    );
    for (const E of this.E)
      at('paletuvier', E, 'Un palétuvier, debout sur ses échasses. ' + (bas ? 'La mer reviendra' : 'La mer est venue'));
    for (const y of this.Y) at('paletuvier', y, 'Un jeune palétuvier. Sa graine avait déjà germé sur l’arbre');
    for (const g of this.G)
      if (g.st !== 'tombe')
        at(
          'paletuvier',
          g,
          g.st === 'flotte' ? 'Une graine de palétuvier voyage. Elle peut flotter un an' : 'Une graine plantée comme un crayon'
        );
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => L.push({ k, p, d, w });
    if (this.sal > 2) a('violoniste', this.C[1].b, 12.3, this.du ? 22 : 15);
    a('periophtalme', this.P[0].p, 12.4, 7);
    a('ibisrouge', this.I.M[0].p, 13.2, this.I.st === 'vase' ? 13 : 6);
    if (this.L.st !== 'large') a('lamantin', this.L.M[0].p, 13, 19);
    if (this.A.k > 0.9) a('archerp', this.A.E.p, 12.5, 14);
    if (this.R.st !== 'dort') a('raton', this.R.p, 12.8, 12);
    if (this.F.k > 0.9) a('lucioles', this.F.E.p, 13.2, 20);
  }

  compterVies(a) {
    if (!this.on) return;
    a('periophtalme', this.P[0].p, 5, this.P[0]);
    if (this.R.st !== 'dort') a('raton', this.R.p, 7, this.R);
    a('lamantin', this.L.M[0].p, 7, this.L.M[0]);
  }

  encombrer(O, vc, cv) {
    if (this.on && this.c.dot(vc) > cv - 0.2) {
      for (const E of this.E) O.push({ p: E.p, r: 0.012, k: 'c', o: E });
      O.push({ p: this.pointEn(0.05, 0), r: MGR * 0.8, k: 'n', o: this });
    }
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  pointEn(s, l, o = new V3()) {
    return o
      .copy(this.c)
      .addScaledVector(this.e, s * MGR)
      .addScaledVector(this.f, l * MGR)
      .normalize();
  }

  surfaceEn(q) {
    return q.dot(this.e) / MGR;
  }

  nombre(r = 0) {
    return R + 0.018 + 0.115 * this.T - Math.max(0, r - 0.72) ** 2 * 2.1;
  }

  dessinerNappe(now) {
    if (Math.abs((mgEau.T ?? -1) - this.T) < 0.0015 && (mgEau.k = (mgEau.k || 0) + 1) % 3) return;
    mgEau.T = this.T;
    const W = mgEau.geometry.attributes;
    for (let i = 0; i < mgDirs.length; i++) {
      const q = mgDirs[i],
        h = this.nombre(mgRay[i]) + 0.003 * Math.sin(now * 1.3 + q.x * 60 + q.z * 45),
        d = h - Math.max(mgFond[i], R);
      W.position.setXYZ(i, q.x * h, q.y * h, q.z * h);
      const k = clamp(d / 0.05, 0, 1);
      _mK
        .copy(_mE[0])
        .lerp(_mE[1], Math.min(1, k * 2))
        .lerp(_mE[2], Math.max(0, k * 2 - 1));
      W.color.setXYZ(i, _mK.r, _mK.g, _mK.b);
    }
    W.position.needsUpdate = W.color.needsUpdate = true;
  }

  cible(i) {
    const E = this.E[i % this.E.length],
      a = i * 2.3;
    return [Sphere.decaler(E.p, 0.0085 * (i % 3), a, new V3()), mgY(E.p) - Planete.rayonDuSol(E.p) + 1.02 * E.s - 0.035 * (i % 3)];
  }

  vivreCrabes(dt) {
    const jour = Horloge.soleil(this.c) > -0.02,
      peur = [...this.I.M.filter(o => this.I.st === 'vase' && o.u >= 1 && o.tg), ...(this.R.st !== 'dort' ? [this.R] : [])];
    let sal = 0;
    this.dt -= dt;
    if (this.du) {
      const [a, b] = this.du,
        o = (this.duT -= dt);
      if (o <= 0 || a.st !== 'duel' || b.st !== 'duel') {
        for (const m of [a, b]) if (m.st === 'duel') m.st = 'dehors';
        b.tg = b.b;
        this.du = null;
        this.dt = rnd(18, 30);
      }
    } else if (this.dt <= 0) {
      this.dt = 6;
      const L = this.C.filter(m => m.ma && m.st === 'dehors' && m.k >= 1);
      for (const a of L)
        for (const b of L)
          if (!this.du && a !== b && Sphere.distance(a.b, b.b) < 0.045) {
            this.du = [a, b];
            this.duT = 9;
            a.st = b.st = 'duel';
          }
    }
    for (const m of this.C) {
      m.t -= dt;
      m.moving = 0;
      m.al = Math.max(0, (m.al || 0) - dt);
      const d = mgD(m.b),
        dan = Sphere.plusProcheParmi(peur, m.p, 0.017);
      if (dan) m.al = 4;
      const rentre = m.al > 0 || d > -0.006 || !jour;
      m.gl = Math.max(0, m.gl - dt);
      if (rentre && m.st !== 'terrier') {
        m.st = 'rentre';
      }
      if (m.st === 'terrier') {
        m.k = Math.max(0, m.k - dt * 3);
        m.bo = clamp(m.bo + (d > -0.012 || !jour ? 1 : -1) * dt * 0.7, 0, 1);
        if (!rentre && m.t <= 0 && m.bo <= 0) {
          m.st = 'dehors';
          m.p.copy(m.b);
          m.t = rnd(2, 5);
          m.tg = null;
        } else if (rentre) m.t = rnd(0.5, 5);
        continue;
      }
      m.k = Math.min(1, m.k + dt * 2.5);
      const va = (q, v) => {
        const d = Sphere.distance(m.p, q);
        if (d < 0.0016) return true;
        _m1.copy(q).sub(m.p).normalize();
        m.p.addScaledVector(_m1, Math.min(d, v * dt)).normalize();
        m.h
          .lerp(_m2.crossVectors(m.p, _m1), Math.min(1, dt * 7))
          .addScaledVector(m.p, -m.p.dot(m.h))
          .normalize();
        m.moving = 1;
        m.pas += dt * v * 900;
        return false;
      };
      if (m.st === 'rentre') {
        if (va(m.b, 0.06)) {
          m.st = 'terrier';
          m.t = rnd(2, 6);
          if (!this.bd && d > -0.006) {
            this.bd = 1;
            this.noter('mgbouchon', m.b);
          }
        }
      } else if (m.st === 'duel') {
        const o = this.du && (this.du[0] === m ? this.du[1] : this.du[0]);
        if (!o) {
          m.st = 'dehors';
          continue;
        }
        const mi = _m1.copy(this.du[0].b).add(this.du[1].b).normalize().clone(),
          q = Sphere.decalerVers(mi, _m2.copy(m.b).sub(mi), 0.0052);
        if (va(q, 0.02) || Sphere.distance(m.p, q) < 0.002) {
          Animal.tournerVers(m, o.p, dt * 7);
          m.moving = 0;
          if (!this.dd && o.moving === 0 && this.duT < 6) {
            this.dd = 1;
            this.noter('mgduel', m.p);
          }
        }
      } else {
        if (m.tg) {
          if (va(m.tg, 0.011)) {
            m.tg = null;
            m.t = rnd(3, 7);
          }
        } else if (m.t <= 0) m.tg = Sphere.decaler(m.b, rnd(0.002, 0.013), rnd(0, 6), new V3());
        if (m.ma && !m.moving) sal++;
      }
    }
    this.sal = sal;
    if (!this.sd && sal > 2) {
      this.sd = 1;
      this.noter('mgsalut', this.C[0].p);
    }
    if (this.T > 0.9) this.bd = this.sd = this.dd = 0;
  }

  vivrePeriophtalmes(dt) {
    for (const m of this.P) {
      m.t -= dt;
      m.na = Math.max(0, m.na - dt);
      if (m.u < 1) {
        m.u = Math.min(1, m.u + dt / m.T);
        m.p.copy(m.a0).lerp(m.a1, m.u).normalize();
        m.y = m.ya + (m.yb - m.ya) * m.u + m.H * Math.sin(Math.PI * m.u);
        continue;
      }
      const saut = (q, y, H, T) => {
        m.a0 = m.p.clone();
        m.a1 = q;
        m.ya = m.y;
        m.yb = y;
        m.H = H;
        m.T = T;
        m.u = 0;
        Animal.tournerVers(m, q, 1);
      };
      if (m.st === 'perche') {
        if (this.T < 0.5 && m.t <= 0) {
          m.st = 'bord';
          saut(Sphere.decaler(m.p, 0.008, rnd(0, 6), new V3()), 0, 0.05, 0.5);
        }
        continue;
      }
      if (m.t > 0) continue;
      const d = mgD(m.p);
      m.t = rnd(0.5, 1.8);
      if (this.T > 0.82 && m.i % 2 === 0) {
        const E = this.E.slice().sort((a, b) => Sphere.distance(a.p, m.p) - Sphere.distance(b.p, m.p))[0];
        if (Sphere.distance(E.p, m.p) < 0.03) {
          m.st = 'perche';
          m.t = 6;
          saut(Sphere.decalerVers(E.p, _m1.copy(m.p).sub(E.p), 0.012), this.nombre() - mgY(E.p) + 0.075, 0.06, 0.55);
          this.noter('mgperche', E.p);
          continue;
        }
        m.tg = E.p;
      } else m.tg = null;
      if (Math.random() < 0.2) {
        m.na = 2.2;
        m.t = 2.4;
        if (Math.random() < 0.15) this.noter('mgnageoire', m.p);
        continue;
      }
      const di = m.tg
          ? _m1.copy(m.tg).sub(m.p)
          : _m1
              .copy(this.e)
              .multiplyScalar(d > 0.012 ? -1 : d < -0.012 ? 1 : 0)
              .addScaledVector(this.f, rnd(-1, 1) - clamp(m.p.dot(this.f) / MGR, -1, 1)),
        q = Sphere.decalerVers(m.p, di, rnd(0.004, 0.011));
      if (!mgOk(q) || this.P.some(o => o !== m && Sphere.distance(o.p, q) < 0.007)) {
        m.t = 0.3;
        continue;
      }
      saut(q, 0, rnd(0.02, 0.05), 0.34);
      if (++m.n % 14 === 0 || m.n !== m.n) {
        m.n = 1;
        this.noter('mgsaute', m.p);
      }
    }
  }

  vivreIbis(dt) {
    const G = this.I,
      jour = Horloge.soleil(this.c) > 0.02,
      bas = this.T < 0.42 && !ozPl(this.c);
    G.t -= dt;
    const po = G.M.every(o => o.u >= 1 && !o.nx);
    for (const o of G.M) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          ozVol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
        continue;
      }
      if (!ozFil(o, dt, 0.5) || G.st !== 'vase') continue;
      o.y = 0;
      o.pk -= dt;
      if (o.tg) {
        Animal.tournerVers(o, o.tg, dt * 4);
        if (Sphere.distance(o.p, o.tg) < 0.002 || !mgOk(o.tg)) {
          o.tg = null;
          o.pk = rnd(2, 5);
        } else {
          o.p.copy(Sphere.decalerVers(o.p, _m1.copy(o.tg).sub(o.p), Math.min(Sphere.distance(o.p, o.tg), 0.011 * dt)));
          o.pas += dt * 8;
        }
      } else if (o.pk <= 0) {
        const q = Sphere.autourDe(
          o.p,
          0.03,
          q =>
            mgOk(q) &&
            mgD(q) < 0.02 &&
            !this.E.some(E => Sphere.distance(E.p, q) < 0.021) &&
            !G.M.some(x => x !== o && Sphere.distance(x.p, q) < 0.016),
          12
        );
        o.tg = q || null;
        o.pk = 1;
      }
    }
    if (G.st === 'perche' && jour && bas && po && G.t <= 0) {
      G.st = 'vase';
      G.t = 14;
      const P = [];
      G.M.forEach((o, i) => {
        let q = null;
        for (let k = 0; k < 30 && !q; k++) {
          const x = this.pointEn(rnd(-0.15, 0.5), rnd(-0.55, 0.55));
          if (mgSec(x) && !this.E.some(E => Sphere.distance(E.p, x) < 0.022) && P.every(y => Sphere.distance(x, y) > 0.02)) q = x;
        }
        q = q || this.pointEn(0.1, i * 0.1 - 0.2);
        P.push(q);
        o.dl = i * 0.5;
        o.nx = [q, 0];
        o.tg = null;
      });
      this.noter('mgibis', this.c);
    } else if (G.st === 'vase' && (!jour || this.T > 0.55 || ozPl(this.c)) && po) {
      G.st = 'perche';
      G.t = 5;
      G.M.forEach((o, i) => {
        o.dl = i * 0.35;
        o.nx = this.cible(i);
      });
      this.noter(jour ? 'mgmonte' : 'mgdortoir', this.c);
    }
  }

  vivreLames(dt) {
    const L = this.L,
      m = L.M[0],
      b = L.M[1],
      ok = q => Planete.altitude(q) < -0.006 || (mgRo(q) < 1.2 && mgD(q) > 0.035);
    L.t -= dt;
    for (const x of L.M) {
      x.moving = 0;
      x.so = Math.max(0, x.so - dt);
      x.nt = (x.nt ?? rnd(5, 9)) - dt;
      if (x.nt <= 0) {
        x.nt = rnd(8, 14);
        x.so = 1.8;
        lancerParticule(0, _m1.copy(x.p).multiplyScalar(R + 0.1), x.p, 0.12, 0.5, 0.8, 0.05, '#f2fbff', 0.8);
        if (x.i === 0 && L.st === 'broute') this.noter('lamantinsouffle', x.p);
      }
    }
    const haut = this.T > 0.72;
    if (L.st === 'large') {
      if (haut && mgMonte()) {
        L.st = 'entre';
        m.tg = this.pointEn(0.7, rnd(-0.3, 0.3));
        this.noter('lamantinentre', m.tg);
      } else if (!m.tg || L.t <= 0) {
        m.tg = this.pointEn(rnd(1.5, 1.9), rnd(-0.5, 0.5));
        L.t = 9;
      }
    } else if (L.st === 'entre') {
      if (Sphere.distance(m.p, m.tg) < 0.008 || m.bl > 2) {
        m.bl = 0;
        L.st = 'broute';
        L.t = rnd(5, 9);
      }
    } else if (L.st === 'broute') {
      if (this.T < 0.7 && !mgMonte()) {
        L.st = 'large';
        m.tg = this.pointEn(1.6, rnd(-0.4, 0.4));
        L.t = 30;
      } else if (L.t <= 0) {
        L.t = rnd(5, 9);
        m.tg = this.pointEn(rnd(0.62, 0.85), rnd(-0.5, 0.5));
      }
    }
    if (m.tg) Animal.allerA(m, m.tg, L.st === 'broute' ? 0.008 : 0.02, dt, 1.6, ok);
    const q = _m1.copy(m.p).addScaledVector(_m2.crossVectors(m.p, m.h), 0.019).addScaledVector(m.h, -0.004).normalize().clone(),
      d = Sphere.distance(q, b.p);
    if (d > 0.003) Animal.allerA(b, q, Math.min(0.05, 0.01 + d), dt, 3, () => true);
    else Animal.prendreLeCap(b, m.h, dt * 2);
    if (L.st === 'broute' && !L.pd && Regard.estAutour(b.p, 0.1)) {
      L.pd = 1;
      this.noter('lamantinpetit', b.p);
    }
  }

  vivrePoissons(dt) {
    const A = this.A,
      E = A.E,
      d = mgD(E.p),
      act = this.T > 0.7 && d > 0.03;
    A.k = clamp((A.k || 0) + (act ? 1 : -1) * dt * 0.6, 0, 1);
    A.t -= dt;
    A.ti = Math.max(0, A.ti - dt);
    if (A.k >= 1) {
      if (!A.mo && A.t <= 0) {
        A.mo = { a: rnd(0, 6), y: 0.17, v: 0 };
        A.t = 4.5;
      } else if (A.mo && !A.mo.v && A.t <= 0) {
        A.ti = 0.5;
        A.n++;
        const p = A.M[0].p,
          q = Sphere.decaler(E.p, 0.017, A.mo.a, _m1),
          h = this.nombre() + 0.02;
        for (let i = 0; i < 7; i++)
          lancerParticule(0, _m2.copy(p).multiplyScalar(h), p, 0.05, 1.15 + 0.06 * i, 0.32, 0.022, '#dff6ff', 1.6);
        if (A.n % 4 === 3) {
          A.t = 3;
          this.noter('archerrate', E.p);
        } else {
          A.mo.v = 0.01;
          A.t = rnd(6, 10);
          this.noter('archer', E.p);
        }
        Sons.bruit('orplouf', E.p);
      }
      if (A.mo && A.mo.v) {
        A.mo.v += dt * 1.6;
        A.mo.y -= A.mo.v * dt;
        if (A.mo.y < 0.01) {
          A.mo = null;
          lancerGerbe(2, E.p, ['#dff6e8'], 1, 0, 0, 0.8, 0.08, 0);
        }
      }
    } else A.mo = null;
    for (const m of A.M) {
      const mo = A.mo && m.i === 0,
        a = mo ? A.mo.a : m.a;
      if (!mo) m.a += dt * (0.35 + 0.1 * m.i);
      Sphere.decaler(E.p, mo ? 0.026 : 0.031 + 0.004 * m.i, a, _m1);
      m.p.lerp(_m1, Math.min(1, dt * 2)).normalize();
      if (mo) Animal.tournerVers(m, E.p, dt * 5);
      else {
        _m2.crossVectors(m.p, _m1.copy(E.p)).multiplyScalar(-1).normalize();
        Animal.prendreLeCap(m, _m2, dt * 4);
      }
    }
    for (const m of this.S) {
      const dedans = this.T > 0.75;
      m.k = clamp(m.k + (mgD(m.p) > 0.035 || mgRo(m.p) > 0.9 ? 1 : -1) * dt, 0, 1);
      if (
        !m.tg ||
        (m.t -= dt) <= 0 ||
        Animal.allerA(m, m.tg, 0.021, dt, 2.6, q => Planete.altitude(q) < -0.006 || (mgRo(q) < 1.2 && mgD(q) > 0.036))
      ) {
        m.t = 7;
        m.tg = dedans ? this.pointEn(rnd(0.3, 0.8), rnd(-0.55, 0.55)) : this.pointEn(rnd(1.3, 1.8), rnd(-0.6, 0.6));
      }
      if (dedans && !this.pq && this.surfaceEn(m.p) < 0.75) {
        this.pq = 1;
        this.noter('mgcreche', m.p);
      }
    }
    if (this.T < 0.4) this.pq = 0;
  }

  vivreRatons(dt) {
    const m = this.R,
      s = Horloge.soleil(m.p),
      sort = s < 0.2 && this.T < 0.6;
    m.t -= dt;
    m.moving = 0;
    if (m.st === 'dort') {
      if (sort && m.t <= 0) {
        m.st = 'va';
        m.tg = null;
      }
    } else if (!sort && m.st !== 'rentre') {
      m.st = 'rentre';
      m.tg = m.nid;
    } else if (m.st === 'rentre') {
      if (Animal.allerA(m, m.nid, 0.02, dt, 3, q => mgRo(q) < 1.05) || m.bl > 3) {
        m.st = 'dort';
        m.t = 6;
        m.bl = 0;
      }
    } else if (m.st === 'va') {
      if (!m.tg) {
        for (let i = 0; i < 30 && !m.tg; i++) {
          const q = this.pointEn(rnd(-0.4, 0.5), rnd(-0.55, 0.55)),
            d = mgD(q);
          if (Math.abs(d) < 0.01 && !this.E.some(E => Sphere.distance(E.p, q) < 0.02)) m.tg = q;
        }
        if (!m.tg) m.tg = this.pointEn(-0.3, rnd(-0.4, 0.4));
      }
      if (Animal.allerA(m, m.tg, 0.014, dt, 3, mgOk) || m.bl > 2.5) {
        m.bl = 0;
        m.st = 'lave';
        m.t = 6;
        this.noter('ratonlave', m.p);
      }
    } else if (m.st === 'lave') {
      if (Math.random() < dt * 1.6) lancerGerbe(2, Sphere.decalerVers(m.p, m.h, 0.014), ['#dff6e8'], 1, 0, 0, 0.7, 0.05, 0);
      if (m.t <= 0) {
        m.st = 'mange';
        m.t = 3.5;
      }
    } else if (m.t <= 0) {
      m.st = 'va';
      m.tg = null;
    }
  }

  /* les graines-crayons : plantées dans la vase nue, ou parties avec l'eau */
  vivreGraines(dt) {
    if ((this.gt -= dt) <= 0) {
      this.gt = rnd(20, 32);
      if (this.G.length < 5) {
        const E = pick(this.E),
          p = Sphere.decaler(E.p, 0.017, rnd(0, 6), new V3());
        if (mgOk(p)) this.G.push({ p, h: Sphere.capAuHasard(p), y: 0.7 * E.s, v: 0, st: 'tombe', t: 40 });
      }
    }
    for (const g of this.G) {
      if (g.st === 'tombe') {
        g.v += dt * 2.4;
        g.y -= g.v * dt;
        const d = mgD(g.p);
        if (g.y <= Math.max(0, d)) {
          g.st = d > 0.02 ? 'flotte' : 'plante';
          g.y = 0;
          g.t = g.st === 'plante' ? rnd(16, 26) : 60;
          this.noter(g.st === 'plante' ? 'mgplante' : 'mgflotte', g.p);
          if (g.st === 'flotte') Sons.bruit('jgpof', g.p);
        }
      } else if (g.st === 'flotte') {
        g.t -= dt;
        g.p
          .addScaledVector(this.e, dt * 0.0032 * (mgMonte() ? -1 : 1))
          .addScaledVector(this.f, dt * 0.002 * Math.sin(g.t))
          .normalize();
        if (mgD(g.p) < 0.012 && mgRo(g.p) < 0.8) {
          g.st = 'plante';
          g.t = rnd(12, 22);
          this.noter('mgechoue', g.p);
        } else if (g.t <= 0 || mgRo(g.p) > 1.05) g.fin = 1;
      } else if ((g.t -= dt) <= 0) {
        g.fin = 1;
        if (this.Y.length >= 6) this.Y.shift();
        this.Y.push({ p: g.p, h: g.h, k: 0.05 });
      }
    }
    this.G = this.G.filter(g => !g.fin);
    for (const y of this.Y) y.k = Math.min(1, y.k + dt * 0.011);
  }

  /* mille lampes, un seul battement : chacune écoute la moyenne des autres (Kuramoto) */
  vivreLucioles(dt) {
    const F = this.F,
      nuit = Horloge.soleil(this.c) < -0.12 && !ozPl(this.c);
    F.k = clamp((F.k || 0) + (nuit ? 1 : -1) * dt * 0.4, 0, 1);
    if (F.k <= 0) {
      if (F.di) {
        F.di = 0;
        for (const p of F.P) p.th = rnd(0, TAU);
      }
      return;
    }
    let x = 0,
      y = 0;
    for (const p of F.P) {
      x += Math.cos(p.th);
      y += Math.sin(p.th);
    }
    x /= F.P.length;
    y /= F.P.length;
    F.o = Math.hypot(x, y);
    const a = Math.atan2(y, x),
      n = Math.max(1, Math.ceil(dt / 0.05));
    for (let i = 0; i < n; i++) for (const p of F.P) p.th += ((p.w + 0.75 * F.o * Math.sin(a - p.th)) * dt) / n;
    if (F.o > 0.88 && !F.di) {
      F.di = 1;
      this.noter('mgluciole', F.E.p);
    }
  }
}
const mangrove = new Mangrove();
const _mA = new THREE.Matrix4(),
  _mB = new THREE.Matrix4(),
  _mC = new THREE.Matrix4(),
  _m1 = new V3(),
  _m2 = new V3(),
  _mK = new THREE.Color();

/* s : de la terre (-1) vers le large (1) ; l : le long du rivage */
const mgRo = q => Sphere.distance(q, mangrove.c) / MGR;
const mgVase = q => {
    const u = (mangrove.surfaceEn(q) + 1) / 2,
      r = mgRo(q);
    return R + 0.125 - 0.1 * u - Math.max(0, u - 0.8) * 1.3 - Math.max(0, r - 0.84) * 0.75 + 0.004 * Math.sin(q.x * 90 + q.z * 70);
  },
  mgY = q => (mgRo(q) < 1.25 ? Math.max(Planete.rayonDuSol(q), mgVase(q)) : Planete.rayonDuSol(q)),
  mgD = q => mangrove.nombre(mgRo(q)) - mgY(q),
  mgOk = q => mgRo(q) < 0.86 && mangrove.surfaceEn(q) < 0.62,
  mgSec = q => mgOk(q) && mgD(q) < 0.006;

/* ---------- la forêt sur échasses ---------- */

const mgTr = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(new V3(0, 0.27, 0), new V3(0.02, 0.62, 0.01), 0.036, 0.026, '#8c6a4e'),
    Forme.branche(new V3(0.02, 0.6, 0.01), new V3(-0.13, 0.82, 0.04), 0.022, 0.014, '#8c6a4e'),
    Forme.branche(new V3(0.02, 0.6, 0.01), new V3(0.14, 0.84, -0.05), 0.022, 0.014, '#8c6a4e'),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 0.698 + 0.2,
        R1 = 0.17 + 0.05 * (i % 3),
        h = 0.2 + 0.055 * (i % 3),
        C = Math.cos(a),
        S = Math.sin(a),
        c = i % 2 ? '#9a7656' : '#7d5c42';
      return [
        Forme.branche(new V3(C * 0.012, h + 0.06, S * 0.012), new V3(C * R1 * 0.62, h * 0.86, S * R1 * 0.62), 0.0125, 0.0115, c),
        Forme.branche(new V3(C * R1 * 0.62, h * 0.86, S * R1 * 0.62), new V3(C * R1, -0.03, S * R1), 0.0115, 0.009, c)
      ];
    }).flat()
  ]),
  7,
  0.009
);
const mgTc = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [0, 0, 0.93, 0.21],
      [0.17, 0.06, 0.86, 0.15],
      [-0.17, 0.03, 0.87, 0.16],
      [0.03, -0.17, 0.85, 0.145],
      [-0.03, 0.17, 0.84, 0.14]
    ]
      .map(([x, z, y, r], i) => [
        Forme.sphere(r, 9, 7),
        ['#5f9a3e', '#4c8636', '#6fae48', '#548f3a', '#457d33'][i],
        Forme.place(x, y, z, 1.1, 0.62, 1.1)
      ])
      .concat(
        Array.from({ length: 11 }, (_, i) => {
          const a = i * 2.4,
            r = 0.1 + (0.13 * (i % 3)) / 2;
          return [
            Forme.cone(0.0085, 0.085, 5),
            i % 2 ? '#a8c04a' : '#8a6a34',
            Forme.place(Math.cos(a) * r, 0.735 + 0.015 * (i % 3), Math.sin(a) * r, 1, 1, 1, Math.PI)
          ];
        })
      )
  ),
  7,
  0.011
);
const mgPr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.0095, 0.09, 5), '#93a83e', Forme.place(0, 0.045, 0, 1, 1, 1, Math.PI)],
      [Forme.sphere(0.0115, 6, 4), '#7a4a2a', Forme.place(0, 0.092, 0)]
    ]),
    5,
    0.003
  ),
  mgPo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.008, 0.1, 5), '#8a7a3e', Forme.place(0, 0.05, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.03, 6, 4),
        i % 2 ? '#8fcf52' : '#6db646',
        Forme.place(Math.cos(i * 1.57) * 0.024, 0.1 + 0.012 * (i % 2), Math.sin(i * 1.57) * 0.024, 1.25, 0.28, 0.6, 0, -i * 1.57, 0.35)
      ])
    ]),
    6,
    0.004
  );
const mgTrou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 7, 4), '#7a6650', Forme.place(0, 0.001, 0, 1, 0.38, 1)],
      [Forme.sphere(0.0105, 7, 4), '#241a14', Forme.place(0, 0.0055, 0, 1, 0.3, 1)]
    ]),
    14,
    0.002
  ),
  mgBouc = Forme.enNombre(Forme.sphere(0.0105, 6, 4).translate(0, 0.006, 0), 14, Forme.matiere(1)),
  mgPel = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.003, 4, 3),
        '#8f7a60',
        Forme.place(Math.cos(i * 2.4) * (0.021 + 0.0025 * i), 0.002, Math.sin(i * 2.4) * (0.021 + 0.0025 * i))
      ])
    ),
    14
  );
/* la vase, l'eau */
class MareeDeMangrove {
  a = 40;
  r = [0, 0.14, 0.28, 0.42, 0.55, 0.67, 0.78, 0.87, 0.94, 1.02, 1.1];

  geo() {
    const n = this.a * (this.r.length - 1) * 6,
      g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }

  maillageDuSol() {
    const L = [],
      pt = (i, j) => Sphere.decaler(mangrove.c, Math.max(1e-5, this.r[i] * MGR), (j / this.a) * TAU, new V3());
    mgDirs = [];
    for (let i = 0; i < this.r.length - 1; i++)
      for (let j = 0; j < this.a; j++) {
        const a = pt(i, j),
          b = pt(i, j + 1),
          c = pt(i + 1, j),
          d = pt(i + 1, j + 1);
        L.push(a, c, b, b, c, d);
      }
    mgDirs = L;
    mgFond = L.map(mgVase);
    mgRay = L.map(mgRo);
    const P = mgBoue.geometry.attributes,
      W = mgEau.geometry.attributes,
      A = new THREE.Color('#8d7458'),
      B = new THREE.Color('#6a5a4a'),
      D = new THREE.Color('#a08a5e');
    L.forEach((q, i) => {
      const h = mgFond[i],
        u = (mangrove.surfaceEn(q) + 1) / 2;
      P.position.setXYZ(i, q.x * h, q.y * h, q.z * h);
      P.normal.setXYZ(i, q.x, q.y, q.z);
      W.normal.setXYZ(i, q.x, q.y, q.z);
      _mK
        .copy(D)
        .lerp(A, clamp(u * 2.4, 0, 1))
        .lerp(B, clamp(u * 1.5 - 0.5, 0, 1) * 0.8 + 0.15 * Math.sin(q.x * 60 + q.y * 80));
      P.color.setXYZ(i, _mK.r, _mK.g, _mK.b);
    });
    for (const k in P) P[k].needsUpdate = true;
    W.normal.needsUpdate = true;
    mgEau.T = -1;
  }
}
const mareeDeMangrove = new MareeDeMangrove();
const mgBoue = new THREE.Mesh(mareeDeMangrove.geo(), Forme.matiere(1)),
  mgEau = new THREE.Mesh(mareeDeMangrove.geo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.8 }));
for (const m of [mgBoue, mgEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
mgEau.renderOrder = 1;
let mgDirs = [],
  mgFond = [],
  mgRay = [];

const _mE = [new THREE.Color('#d2f3ee'), new THREE.Color('#86d6dc'), new THREE.Color('#46aede')];

/* ---------- ceux de la vase ---------- */
const mgCr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.034, 0.015, 0.022), '#ffffff', Forme.place(0, 0.015, 0)],
      [Forme.sphere(0.017, 8, 5), '#ffffff', Forme.place(0, 0.0215, 0, 1.05, 0.5, 0.72)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.0014, 0.0014, 0.017, 4), '#e8c28a', Forme.place(k * 0.007, 0.032, 0.007)],
        [Forme.sphere(0.0034, 6, 4), '#1a1412', Forme.place(k * 0.007, 0.0415, 0.007)],
        ...[0, 1, 2].map(i =>
          Forme.branche(
            new V3(k * 0.015, 0.013, -0.007 + 0.007 * i),
            new V3(k * 0.034, 0.001, -0.012 + 0.011 * i),
            0.0025,
            0.0014,
            '#c98a5a'
          )
        )
      ])
    ]),
    14,
    0.0025
  ),
  mgPi = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(new V3(0, 0, 0), new V3(0.008, 0.004, 0.012), 0.004, 0.004, '#ffd9a0'),
      [Forme.sphere(0.012, 7, 5), '#fff0d0', Forme.place(0.004, 0.008, 0.024, 0.72, 0.8, 1.5, 0, -0.3)],
      [Forme.cone(0.0042, 0.02, 5), '#ffffff', Forme.place(-0.002, 0.013, 0.044, 1, 1, 0.7, Math.PI / 2, 0, 0.2)],
      [Forme.cone(0.0036, 0.018, 5), '#ffd9a0', Forme.place(0.0, 0.003, 0.042, 1, 1, 0.7, Math.PI / 2, 0, 0.1)]
    ]),
    14,
    0.0025
  );
const mgPeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 9, 7), '#8d8458', Forme.place(0, 0.017, 0.012, 0.95, 0.85, 1.25)],
      [Forme.sphere(0.017, 8, 6), '#7f774e', Forme.place(0, 0.0145, -0.016, 0.75, 0.8, 1.7)],
      [Forme.cone(0.012, 0.036, 5), '#8d8458', Forme.place(0, 0.0135, -0.053, 0.35, 1, 1, -Math.PI / 2)],
      [Forme.sphere(0.014, 7, 5), '#d8cfa2', Forme.place(0, 0.009, 0.012, 0.95, 0.55, 1.4)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0078, 7, 5), '#a59a68', Forme.place(k * 0.008, 0.033, 0.019)],
        [Forme.sphere(0.0045, 6, 4), '#17130f', Forme.place(k * 0.0105, 0.0345, 0.022)],
        [Forme.sphere(0.0017, 4, 3), '#ffffff', Forme.place(k * 0.0125, 0.037, 0.024)],
        [Forme.sphere(0.011, 6, 4), '#b0a56c', Forme.place(k * 0.021, 0.007, 0.004, 1, 0.3, 0.7, 0, k * 0.4, -k * 0.5)]
      ]),
      ...[0, 1, 2, 3].map(i => [Forme.sphere(0.0032, 5, 3), '#4fc3e8', Forme.place((i % 2 ? 1 : -1) * 0.0145, 0.018, 0.004 - 0.012 * i)])
    ]),
    6,
    0.003
  ),
  mgPeN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.019, 7, 5), '#4fb3e0', Forme.place(0, 0.012, -0.002, 0.12, 1, 1.1)],
      [Forme.sphere(0.012, 6, 4), '#ffb84a', Forme.place(0, 0.02, -0.002, 0.14, 0.8, 1.2)]
    ]),
    6,
    0.002
  );
const mgIbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.042, 10, 8), '#ff3b2a', Forme.place(0, 0.135, -0.006, 0.8, 0.85, 1.4)],
      [Forme.cone(0.02, 0.055, 5), '#e82c1e', Forme.place(0, 0.128, -0.07, 1, 1, 0.4, -Math.PI / 2)],
      [Forme.sphere(0.014, 6, 4), '#2a1a1e', Forme.place(0, 0.13, -0.052, 1, 0.5, 1.4)],
      ...[1, -1].map(k => [Forme.cylindre(0.0028, 0.0032, 0.1, 4), '#ff8a7a', Forme.place(k * 0.013, 0.05, 0.002)]),
      ...[1, -1].map(k => [Forme.boite(0.016, 0.003, 0.024), '#ff8a7a', Forme.place(k * 0.013, 0.002, 0.008)])
    ]),
    6,
    0.004
  ),
  mgIbH = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(new V3(0, 0, 0), new V3(0, 0.035, 0.018), 0.0125, 0.0095, '#ff3b2a'),
      Forme.branche(new V3(0, 0.033, 0.017), new V3(0, 0.07, 0.016), 0.0095, 0.0085, '#ff3b2a'),
      [Forme.sphere(0.0155, 8, 6), '#ff3b2a', Forme.place(0, 0.078, 0.021)],
      Forme.branche(new V3(0, 0.077, 0.032), new V3(0, 0.069, 0.058), 0.0052, 0.004, '#3a2a2a'),
      Forme.branche(new V3(0, 0.069, 0.057), new V3(0, 0.05, 0.076), 0.004, 0.0024, '#3a2a2a'),
      ...Forme.oeil(0.0135, 0.082, 0.027, 0.0032)
    ]),
    6,
    0.003
  );
Object.assign(JGO, { r: '#8c8078' });
jgQd.rat = {
  y: 0.105,
  hy: 0.03,
  hz: 0.09,
  lx: 0.03,
  ly: 0.035,
  lf: 0.05,
  lb: -0.05,
  qy: 0.015,
  qz: -0.08,
  f: 12,
  C: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.058, 9, 7), JGO.r, Forme.place(0, 0, -0.008, 0.85, 0.88, 1.5)],
      [Forme.sphere(0.045, 8, 6), '#b8ab9c', Forme.place(0, -0.02, 0.0, 0.85, 0.7, 1.6)]
    ]),
    1,
    0.007
  ),
  H: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), JGO.r, Forme.place(0, 0.008, 0.008, 1, 0.88, 1)],
      [Forme.sphere(0.034, 9, 6), '#f0e8dc', Forme.place(0, 0.002, 0.02, 1.05, 0.8, 0.8)],
      [Forme.sphere(0.036, 9, 5), '#2c2422', Forme.place(0, 0.009, 0.0185, 1.02, 0.34, 0.82)],
      [Forme.sphere(0.017, 7, 5), '#f0e8dc', Forme.place(0, -0.006, 0.046, 0.95, 0.8, 1.1)],
      [Forme.sphere(0.006, 5, 4), '#1a1412', Forme.place(0, -0.001, 0.064)],
      ...jgOr(0.026, 0.04, -0.002, 0.013, JGO.r, '#f0e8dc'),
      ...Forme.oeil(0.0165, 0.012, 0.042, 0.0056)
    ]),
    1,
    0.006
  ),
  P: Forme.enNombreAvecContour(jgPa(0.0125, 0.07, '#4a3e38', '#2c2422', 1.4), 4, 0.005),
  Q: Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.021 - 0.0012 * i, 7, 5),
        i % 2 ? '#2c2422' : '#a09288',
        Forme.place(0, 0.004 * i, -0.016 - 0.026 * i, 1, 1, 1.05)
      ])
    ),
    1,
    0.006
  )
};
/* ---------- ceux de la marée haute ---------- */
const mgLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.095, 11, 8), '#8d9298', Forme.place(0, 0, 0, 0.95, 0.74, 1.75)],
      [Forme.sphere(0.068, 9, 7), '#9aa0a6', Forme.place(0, -0.008, 0.15, 0.9, 0.82, 1)],
      [Forme.sphere(0.045, 8, 6), '#b0aaa6', Forme.place(0, -0.026, 0.205, 1.05, 0.8, 0.8)],
      [Forme.sphere(0.05, 7, 5), '#7f9a6a', Forme.place(0.01, 0.05, -0.05, 1, 0.35, 1.4)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.005, 5, 4), '#3a3230', Forme.place(k * 0.012, -0.008, 0.232)],
        [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(k * 0.05, 0.012, 0.178)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.055, 0.016, 0.183)],
        [Forme.sphere(0.036, 7, 5), '#80868c', Forme.place(k * 0.088, -0.035, 0.085, 0.9, 0.28, 0.55, 0, k * 0.5, -k * 0.5)]
      ])
    ]),
    2,
    0.009
  ),
  mgLaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 8, 6), '#8d9298', Forme.place(0, 0, -0.05, 0.85, 0.5, 1.5)],
      [Forme.sphere(0.07, 9, 6), '#80868c', Forme.place(0, 0, -0.135, 1.1, 0.2, 0.9)]
    ]),
    2,
    0.008
  );
const mgArP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 7), '#e6ecee', Forme.place(0, 0, 0, 0.42, 0.85, 1.35)],
      [Forme.cone(0.013, 0.024, 5), '#e6ecee', Forme.place(0, 0.004, 0.036, 0.5, 1, 1, Math.PI / 2)],
      [Forme.cone(0.015, 0.022, 4), '#c8c04a', Forme.place(0, 0, -0.04, 0.3, 1, 1, Math.PI / 2)],
      ...[-0.012, 0.004, 0.018].map(z => [Forme.boite(0.0215, 0.018, 0.006), '#22262a', Forme.place(0, 0.013, z)]),
      ...Forme.oeil(0.0095, 0.006, 0.026, 0.0036)
    ]),
    3,
    0.003
  ),
  mgRq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 6), '#c2ad72', Forme.place(0, 0, 0, 0.8, 0.7, 2.3)],
      [Forme.sphere(0.02, 8, 5), '#efe6cc', Forme.place(0, -0.007, 0.006, 0.9, 0.6, 2.3)],
      [Forme.cone(0.014, 0.028, 4), '#b09b62', Forme.place(0, 0.024, 0.002, 0.3, 1, 1, -0.35)],
      [Forme.cone(0.01, 0.018, 4), '#b09b62', Forme.place(0, 0.016, -0.034, 0.3, 1, 1, -0.35)],
      [Forme.cone(0.014, 0.042, 4), '#b09b62', Forme.place(0, 0.013, -0.07, 0.25, 1, 1, -0.9)],
      ...[1, -1].map(k => [Forme.cone(0.012, 0.036, 4), '#b09b62', Forme.place(k * 0.026, -0.005, 0.012, 1, 1, 0.3, 0, 0, -k * 1.75)]),
      ...Forme.oeil(0.0145, 0.003, 0.042, 0.0032)
    ]),
    3,
    0.004
  );
const mgMo = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.006, 5, 4), '#26323a', Forme.place(0, 0.005, 0, 0.8, 0.8, 1.2)],
      [Forme.sphere(0.0065, 5, 3), '#cfe8f4', Forme.place(0, 0.009, -0.003, 1.4, 0.15, 1)]
    ]),
    2
  ),
  mgLu = Forme.enNombre(
    Forme.sphere(0.011, 6, 4),
    MGN.lu,
    new THREE.MeshBasicMaterial({ color: '#e6ff7a', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
const mgAll = [
    mgTr,
    mgTc,
    mgPr,
    mgPo,
    mgTrou,
    mgBouc,
    mgPel,
    mgCr,
    mgPi,
    mgPeC,
    mgPeN,
    mgIbC,
    mgIbH,
    jgQd.rat.C,
    jgQd.rat.H,
    jgQd.rat.P,
    jgQd.rat.Q,
    mgLaC,
    mgLaQ,
    mgArP,
    mgRq,
    mgMo,
    mgLu
  ],
  MGCO = ['#ff7a3c', '#3f7ae0', '#e8543a', '#7a4ad0', '#ffb03c', '#3fa8c8'];

/* ---------- le lieu ---------- */

const mgMaree = () => clamp(0.5 - 0.74 * Math.cos((heureDuMonde * TAU) / 60), 0, 1),
  mgMonte = () => Math.sin((heureDuMonde * TAU) / 60) > 0;

/* ---------- la vie, au rythme de l'eau ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

mangrove.brancher();
