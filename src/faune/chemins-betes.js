/* ================= v108 : les chemins des bêtes =================
   Les points d'eau sont reliés par des pistes que les pas entretiennent. Des zèbres et des gnous les parcourent toute l'année, ensemble : les uns mangent le haut de l'herbe, les autres le bas.
   Les cerfs et les dromadaires partent boire, puis rentrent. On se croise en route, et à l'eau personne ne se dispute. */

const RON = SUR_TELEPHONE ? { e: 5, z: 4, g: 3 } : { e: 7, z: 6, g: 5 },
  ROV = () => ({ on: 0, st: {}, E: [], A: [], C: null, T: [], vt: 0, et: 0, cr: 0, tr: 0 });
class CheminsDesBetes extends Systeme {
  constructor() {
    super('RO');
    Object.assign(this, ROV());
  }

  recommencer() {
    Object.assign(this, ROV());
    for (const m of roAll) m.count = 0;
    if (!lisieres.on || relief.play || !vieDesPlantes.on) return;
    const E = [],
      met = (p, w, k) => {
        if (p && Planete.convientAuxElephants(p) && E.length < RON.e && E.every(e => Sphere.distance(e.p, p) > 0.36))
          E.push({ p: p.clone(), w: w && w.clone(), k, r: k === 'mare' ? 0.068 : 0, vu: {} });
      },
      bord = c => {
        for (let i = 0; i < 16; i++) {
          const q = Sphere.decaler(c, 0.072, i * 2.4, new V3());
          if (Planete.convientAuxElephants(q)) return q;
        }
        return null;
      };
    for (const c of [bushAustralien.on && bushAustralien.B, jungle.on && jungle.B, grandEte.c]) if (c) met(bord(c), c, 'mare');
    for (const o of vieDesPlantes.eau) if (!o.isVector3 && o.w) met(pointDeLaRive(o), o.w, 'rive');
    for (let i = 0; i < 26 && E.length < RON.e; i++) {
      const o = betesDesPays.rive(Sphere.lieuAuHasard(), 0.4);
      if (o) met(o.p, o.w, 'rive');
    }
    if (toundra.on && E.length) {
      const q = Sphere.autourDe(toundra.c, 0.2, q => Planete.convientAuxElephants(q) && Sphere.distance(q, toundra.c) > 0.13, 40);
      if (q && E.every(e => Sphere.distance(e.p, q) > 0.3)) E.push({ p: q, w: null, k: 'pre', r: 0, vu: {} });
    }
    /* arbre couvrant, puis quelques boucles */
    const S = [],
      O = roGene();
    for (let i = 0; i < E.length; i++) for (let j = 0; j < i; j++) S.push([Sphere.distance(E[i].p, E[j].p), i, j]);
    S.sort((a, b) => a[0] - b[0]);
    const u = E.map((_, i) => i),
      f = i => (u[i] === i ? i : f(u[i])),
      dg = E.map(() => 0);
    let ex = 0;
    for (const [d, i, j] of S) {
      const nv = f(i) !== f(j);
      if (!nv && (ex > 1 || d > 0.8 || dg[i] > 2 || dg[j] > 2)) continue;
      if (d > 1.9) continue;
      const R0 = vjChemin(E[i].p, E[j].p);
      if (!R0 || R0.length > 24) continue;
      this.A.push({ a: E[i], b: E[j], P: roFin(E[i].p, R0, O) });
      dg[i]++;
      dg[j]++;
      if (nv) u[f(i)] = f(j);
      else ex++;
    }
    const nb = {};
    E.forEach((_, i) => {
      nb[f(i)] = (nb[f(i)] || 0) + 1;
    });
    let g = -1,
      gm = 1;
    for (const k in nb)
      if (nb[k] > gm) {
        gm = nb[k];
        g = +k;
      }
    if (g < 0) {
      this.A = [];
      return;
    }
    this.E = E.filter((_, i) => f(i) === g);
    this.A = this.A.filter(A => this.E.includes(A.a));
    this.on = 1;
    for (const A of this.A)
      for (let i = 0; i < A.P.length - 1; i++)
        for (const t of [0, 0.33, 0.66]) {
          _ro3
            .copy(A.P[i])
            .lerp(A.P[i + 1], t)
            .normalize();
          userLeSol(_ro3, 0.3 + 0.12 * noise(_ro3.x * 14, _ro3.y * 14 + 3, _ro3.z * 14));
        }
    for (const e of this.E)
      for (let i = 0; i < 22; i++) {
        const q = Sphere.decaler(
          e.w && e.r ? e.w : e.p,
          e.r ? e.r + rnd(-0.012, 0.016) : 0.035 * Math.sqrt(Math.random()),
          rnd(0, TAU),
          _ro3
        );
        if (Planete.convientAuxElephants(q)) userLeSol(q, 0.2);
      }
    {
      const pr = o => this.A.some(A => A.P.some(p => p.dot(o.p) > 0.99995));
      const n0 = lisieres.L.length;
      lisieres.L = lisieres.L.filter(o => !pr(o));
      if (lisieres.L.length < n0) {
        const s = new Set(lisieres.L);
        lisieres.V = lisieres.V.filter(o => s.has(o));
        for (const b of lisieres.B)
          if (!s.has(b.v)) {
            const v = lisieres.V.find(v => v.i === 2 || v.i === 3);
            if (v) {
              b.v = v;
              b.p.copy(v.p);
            }
          }
      }
    }
    const e0 = this.E.slice().sort((a, b) => Math.abs(a.p.y) - Math.abs(b.p.y))[0],
      M0 = [],
      pr = [];
    for (let i = 0; i < RON.z + RON.g; i++) {
      const q = Sphere.placeLibre(e0.p, 0.12, q => roOk(q) && O.every(([o, r]) => Sphere.distance(o, q) > r), pr, 0.042) || e0.p.clone();
      pr.push(q);
      const z = i < RON.z,
        petit = i === RON.z - 1 || i === RON.z + RON.g - 1;
      M0.push(Animal.naitre(q, { i, z, petit, sc: petit ? 0.8 : rnd(1.24, 1.36) * (z ? 1 : 1.04), tg: null, bu: 0 }, ZebreOuGnou));
    }
    /* en file : un zèbre, un gnou, un zèbre… les petits derrière leur mère */
    M0.sort((a, b) => (a.petit ? 3.5 : a.i % RON.z) - (b.petit ? 3.5 : b.i % RON.z));
    M0.forEach((m, i) => {
      m.o = i;
    });
    this.C = { M: M0, st: 'broute', t: rnd(8, 14), e: e0, de: null, A: null, i: 0, s: 1, cd: 20 };
    const H = new Map();
    for (const e of contemplation.walkers) if (e.kind === 'deer' || e.kind === 'camel') H.set(e.hc, (H.get(e.hc) || []).concat(e));
    for (const [hc, M] of H)
      if (M.length > 1) this.T.push({ hc, M, k: M[0].kind, home: hc.clone(), st: 'pause', t: rnd(15, 60), P: null, i: 0, ok: M[0].ok });
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.vivreTroupe(dt);
    this.vivreTrajets(dt);
    this.cr -= dt;
    this.tr -= dt;
    if ((this.et -= dt) <= 0) {
      this.et = 1.6;
      for (let i = 0; i < 7; i++) {
        const A = pick(this.A),
          p = pick(A.P);
        if (vgAt(p) < 0.27) {
          const j = A.P.indexOf(p);
          for (let k = Math.max(0, j - 3); k <= Math.min(A.P.length - 2, j + 3); k++)
            for (const t of [0, 0.33, 0.66])
              userLeSol(
                _ro3
                  .copy(A.P[k])
                  .lerp(A.P[k + 1], t)
                  .normalize(),
                0.09
              );
        }
      }
    }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1.2;
      const Q = roQui.map(([k, f]) => [k, f()]),
        C = this.C,
        a = C.M[0];
      if (C.st === 'route' && this.cr <= 0)
        for (const [k, L] of Q) {
          if (k === 'zebre' || k === 'loup') continue;
          const p = L.find(p => Sphere.distance(p, a.p) < 0.085);
          if (p) {
            this.cr = 70;
            C.st = 'salut';
            C.t = 5;
            C.x = { p, k };
            this.noter('croisement', a.p);
            if (k === 'elephant') Sons.bruit('barrit', p);
            Sons.voix('gnou', a.p, '', 0.5);
            break;
          }
        }
      if (this.tr <= 0)
        for (const e of this.E) {
          if (!e.w) continue;
          const n = Q.filter(([, L]) => L.some(p => Sphere.distance(p, e.p) < 0.1));
          if (n.length > 1) {
            this.tr = 90;
            e.q = n.map(x => x[0]);
            this.noter('treve', e.p);
            break;
          }
        }
      if (positionDeVue.d < 17) {
        if (C.M.some(m => m.z && Regard.estAutour(m.p, 0.1))) Carnet.inscrire('zebre');
        if (C.M.some(m => !m.z && Regard.estAutour(m.p, 0.1))) Carnet.inscrire('gnou');
        if (Math.random() < 0.09 && C.st !== 'dort' && Regard.estAutour(a.p, 0.16)) {
          const m = pick(C.M);
          Sons.voix(m.z ? 'zebre' : 'gnou', m.p, '', 0.4);
        }
        const q = this.A.some(A => A.P.some(p => Sphere.distance(p, contemplation.vc) < 0.025));
        if (q) Carnet.inscrire('piste');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of roAll) m.count = 0;
    if (this.on && !relief.play) {
      const C = this.C,
        cv = Regard.cone(0.85),
        k8 = Math.min(1, rdt * 8);
      for (const m of C.M) {
        m.suivreEnDouceur(k8);
        if (m.vp.dot(contemplation.vc) < cv || Regard.estCache(m.vp)) continue;
        const d = C.st === 'dort' && !m.tg,
          b = C.st === 'boit' && m.la && m.bu > 0 && m.bu < 12 && C.e.w,
          g = C.st === 'broute' && !m.moving,
          w = Math.sin(now * 0.23 + m.ph * 2);
        jgQF(m.z ? roQd.zeb : roQd.gnu, m, rdt, now, {
          ga: C.st === 'fuite' && m.moving,
          co: d && m.o % 3 !== 0,
          hd: b
            ? 1.15 + 0.05 * Math.sin(now * 5 + m.ph)
            : g
              ? w > -0.35
                ? (m.z ? 1.02 : 1.16) + 0.06 * Math.sin(now * 6 + m.ph)
                : 0.15
              : d
                ? 0.5
                : C.st === 'salut'
                  ? -0.05
                  : m.moving
                    ? 0.22 + 0.08 * Math.sin(m.pas * 2 || now * 5)
                    : 0.15,
          ny: d || b ? 0 : undefined
        });
      }
    }
    for (const m of roAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const C = this.C;
    for (const m of C.M) {
      const t =
        C.st === 'dort'
          ? m.o % 3
            ? 'Il dort couché, parce qu’un autre reste debout'
            : 'Il dort debout. C’est lui qui veille'
          : C.st === 'fuite'
            ? 'Tout le monde court. On démêlera les rayures plus tard'
            : C.st === 'salut' && C.x
              ? 'Sur la piste, on croise ' + RONO[C.x.k] + '. On s’arrête pour regarder'
              : C.st === 'boit'
                ? 'Il boit longtemps : le prochain point d’eau est loin'
                : C.st === 'route'
                  ? m.petit
                    ? 'Le petit suit les talons de sa mère'
                    : m.o === 0
                      ? 'Il marche devant. Ce n’est pas toujours le même qui connaît le chemin'
                      : m.z
                        ? 'Les zèbres suivent la piste, chacun dans les rayures de l’autre'
                        : 'Le gnou marche. Il a marché hier, il marchera demain'
                  : m.z
                    ? 'Le zèbre mange le haut de l’herbe, et laisse le bas au gnou'
                    : 'Le gnou mange ce que le zèbre a laissé. Ils voyagent ensemble pour ça';
      L.push({ k: m.z ? 'zebre' : 'gnou', p: m.p, o: m, t });
    }
    if (positionDeVue.d < 17)
      for (const e of this.E)
        if (e.w && Sphere.distance(e.p, contemplation.vc) < 0.14)
          L.push({ k: 'piste', p: e.p, o: e, t: 'Un point d’eau partagé. Toutes les pistes y mènent' });
  }

  toucher(p) {
    if (!this.on) return;
    const C = this.C;
    if (C.st === 'broute' && C.M.some(m => Sphere.distance(m.p, p) < 0.02)) C.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const C = this.C;
    L.push({
      k: C.M[0].z ? 'zebre' : 'gnou',
      p: C.M[Math.floor(C.M.length / 3)].p,
      d: C.st === 'route' ? 15 : 13.8,
      w: { route: 20, boit: 16, fuite: 26, salut: 22 }[C.st] || 9
    });
    for (const T of this.T) if (T.st === 'va') L.push({ k: T.k === 'deer' ? 'deer' : 'camel', p: T.M[0].p, d: 14.6, w: 7 });
  }

  compterVies(a) {
    if (!this.on) return;
    const z = this.C.M.find(m => m.z && !m.petit),
      g = this.C.M.find(m => !m.z && !m.petit);
    if (z) a('zebre', z.p, 9, z);
    if (g) a('gnou', g.p, 9, g);
  }

  espacer(add) {
    if (this.on) for (const m of this.C.M) add(m, m.petit ? 0.012 : 0.018, Planete.convientAuxElephants, 0, 'n', m.petit ? 0.012 : 0.03);
  }

  partir(C) {
    const L = this.A.filter(A => A.a === C.e || A.b === C.e);
    if (!L.length) {
      C.t = 30;
      return;
    }
    const V = L.filter(A => A !== C.A),
      A = pick(V.length ? V : L);
    C.A = A;
    C.s = A.a === C.e ? 1 : -1;
    C.de = C.e;
    C.e = C.s > 0 ? A.b : A.a;
    C.i = C.s > 0 ? 0 : A.P.length - 1;
    C.st = 'route';
    C.t = 0;
    for (const m of C.M) {
      m.tg = null;
      m.bl = 0;
    }
    this.noter('granddepart', C.M[0].p);
    Sons.voix('zebre', C.M[0].p, '', 0.5);
    if (positionDeVue.d > 22 && !contemplation.noteQ.length && Math.random() < 0.5)
      contemplation.noteQ.push('🧭 Les zèbres et les gnous prennent la piste');
  }

  vivreTroupe(dt) {
    const C = this.C,
      M = C.M,
      a = M[0];
    if (!a) return;
    C.t -= dt;
    C.cd -= dt;
    for (const m of M) m.moving = 0;
    const nuit = Horloge.soleil(a.p) < -0.12,
      prend = (m, v) => {
        if (m.tg && (Animal.allerA(m, m.tg, v * (m.petit ? 1.25 : 1), dt, 3, Planete.convientAuxElephants) || m.bl > 2.5)) {
          m.tg = null;
          m.bl = 0;
          m.la = 1;
        }
      };
    if (C.cd <= 0 && C.st !== 'fuite') {
      C.vt = (C.vt || 0) - dt;
      if (C.vt <= 0) {
        C.vt = 0.6;
        const c = roCoeur(M),
          w = Sphere.plusProcheParmi(svPred(), c, 0.17);
        if (w) {
          C.st0 = C.st === 'route' ? 'route' : 'broute';
          C.st = 'fuite';
          C.t = 6;
          C.cd = 45;
          const d = _ro1.copy(c).sub(w.p).clone();
          for (const m of M) {
            m.tg = null;
            for (const k of [0.17, 0.1]) {
              const q = Sphere.decalerVers(m.p, d, k);
              if (Planete.convientAuxElephants(q)) {
                m.tg = q;
                break;
              }
            }
            m.bl = 0;
          }
          this.noter('ruade', a.p);
          Sons.voix('zebre', a.p, '', 0.5);
          return;
        }
      }
    }
    if (C.st === 'fuite') {
      for (const m of M) prend(m, 0.05);
      if (C.t <= 0 || M.every(m => !m.tg)) {
        C.st = C.st0;
        C.t = 8;
        if (C.st === 'route') {
          let b = 9;
          C.A.P.forEach((p, i) => {
            const d = Sphere.distance(p, a.p);
            if (d < b) {
              b = d;
              C.i = i;
            }
          });
        }
      }
      return;
    }
    if (nuit) {
      if (C.st !== 'dort') {
        C.stn = C.st === 'route' ? 'route' : 'broute';
        C.st = 'dort';
        const c = roCoeur(M).clone(),
          pr = [];
        for (const m of M) {
          const q = Sphere.placeLibre(c, 0.13, roOk, pr, 0.07);
          if (q) pr.push(q);
          m.tg = q;
          m.bl = 0;
        }
      }
      for (const m of M) prend(m, 0.011);
      return;
    }
    if (C.st === 'dort') {
      C.st = C.stn;
      C.t = rnd(5, 9);
      for (const m of M) m.tg = null;
    }
    if (C.st === 'salut') {
      for (const m of M) if (C.x && C.x.p) Animal.tournerVers(m, C.x.p, dt * 1.6);
      if (C.t <= 0) {
        C.st = 'route';
        C.x = null;
      }
      return;
    }
    if (C.st === 'route') {
      const P = C.A.P;
      let k = 0,
        coince = a.bl > 3;
      if (coince) {
        a.bl = 0;
        /* hors de vue, il saute l'obstacle ; sous nos yeux, il renonce à cette étape et vise la suivante */
        if (a.p.dot(contemplation.vc) < 0.8) {
          coince = false;
          a.p.lerp(P[C.i], 0.3).normalize();
        }
      }
      while ((coince || Sphere.distance(a.p, P[C.i]) < 0.016) && k++ < 4) {
        coince = false;
        if (C.s > 0 ? C.i >= P.length - 1 : C.i <= 0) {
          C.st = 'boit';
          C.t = 46;
          C.a0 = rnd(0, TAU);
          roPlace(C);
          if (C.e.w) this.noter('abreuvoir', a.p);
          return;
        }
        C.i += C.s;
      }
      const tr = M[M.length - 1],
        att = Sphere.distance(tr.p, a.p) > 0.05 * M.length + 0.04 ? 0.35 : 1;
      Animal.allerA(a, P[C.i], 0.0135 * att, dt, 2.4, Planete.convientAuxElephants);
      for (let i = 1; i < M.length; i++) {
        const m = M[i],
          /* deux rangs en quinconce plutôt qu'une queue ; le petit, lui, colle à sa mère */
          o = M[m.petit || i < 2 ? i - 1 : i - 2],
          d = Sphere.distance(m.p, o.p),
          e = m.petit ? 0.06 : i < 2 ? 0.066 : 0.092;
        if (m.garderLaDistance(d, e)) {
          if (m.bl > 2) {
            if (m.p.dot(contemplation.vc) < 0.8) m.p.lerp(o.p, 0.12).normalize();
            m.bl = 0;
          }
          _ro1.crossVectors(o.p, o.h).multiplyScalar(i < 2 ? 0.048 : 0);
          m._k = m._k || new V3();
          m._k.copy(o.p).add(_ro1).normalize();
          Animal.allerA(m, m._k, Math.min(0.034, 0.0125 + (d - e) * 0.7), dt, 3, Planete.convientAuxElephants);
        }
      }
      if (Math.random() < dt * 0.5) {
        const m = pick(M);
        if (m.p.dot(contemplation.vc) > 0.9 && positionDeVue.d < 19) {
          if (Planete.estMouille(m.p, 0.006)) lancerGerbe(0, m.p, ['#ffffff', '#cfe8ff'], 5, 0.2, 0.7, 0.5, 0.03, 3);
          else if (ecosysteme.si === 1 || Planete.estDesert(m.p))
            lancerParticule(
              0,
              Sphere.decaler(m.p, 0.008, rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(m.p) + 0.03),
              m.p,
              0.1,
              0.1,
              1.5,
              0.1,
              '#e8d4a8',
              -0.15
            );
        }
      }
      return;
    }
    if (C.st === 'boit') {
      let n = 0;
      for (const m of M) {
        prend(m, 0.012);
        if (m.la) {
          m.bu += dt;
          if (C.e.w) Animal.tournerVers(m, C.e.w, dt * 2.4);
          if (m.bu > 14) n++;
        }
      }
      if (n === M.length || C.t <= 0) {
        C.st = 'broute';
        C.t = rnd(22, 40);
        const c = C.e.p,
          pr = [];
        for (const m of M) {
          m.tg = Sphere.placeLibre(c, 0.19, roOk, pr, 0.075);
          if (m.tg) pr.push(m.tg);
          m.bl = 0;
        }
      }
      return;
    }
    /* brouter : les zèbres d'abord, les gnous derrière eux */
    for (const m of M) {
      if (m.tg) prend(m, 0.0095);
      else if (Math.random() < dt * 0.06)
        m.tg = Sphere.autourDe(m.p, 0.05, q => roOk(q) && M.every(o => o === m || Sphere.distance(o.p, q) > 0.065), 8);
    }
    if (!C.dit && C.t < 14) {
      C.dit = 1;
      this.noter('hautbas', a.p);
    }
    if (C.t <= 0) {
      C.dit = 0;
      this.partir(C);
    }
  }

  vivreTrajets(dt) {
    for (const T of this.T) {
      T.M = T.M.filter(e => !e.dead && e.hc === T.hc);
      if (T.M.length < 2) continue;
      if (T.M.some(e => e.run > 0) || Horloge.soleil(T.hc) < -0.08) continue;
      T.t -= dt;
      const c = roCoeur(T.M).clone();
      if (T.st === 'pause') {
        if (T.t > 0) continue;
        T.t = 25;
        const E = this.E.filter(e => Sphere.distance(e.p, c) > 0.16 && Sphere.distance(e.p, T.home) < 1).sort(
            (a, b) => Sphere.distance(a.p, c) - Sphere.distance(b.p, c)
          ),
          loin = Sphere.distance(c, T.home) > 0.2,
          e = !loin && E.length ? E[Math.random() < 0.7 ? 0 : Math.min(1, E.length - 1)] : null,
          but = loin ? T.home : e && e.p;
        if (!but) continue;
        const R0 = vjChemin(T.hc, but);
        if (!R0 || R0.length > 13) {
          T.t = 60;
          continue;
        }
        T.P = roFin(T.hc, R0, roGene());
        T.i = 0;
        T.e = e;
        T.st = 'va';
        T.t = 150;
        for (const x of T.M) if (T.k === 'camel') x.ok = Planete.convientAuxElephants;
        this.noter('departboire', c);
      } else if (T.st === 'va') {
        while (T.i < T.P.length - 1 && Sphere.distance(c, T.P[T.i]) < 0.075) T.i++;
        const b = T.P[T.i],
          fin = T.i === T.P.length - 1 && Sphere.distance(c, b) < 0.085;
        T.hc.copy(b);
        if (fin || T.t <= 0) {
          T.st = 'pause';
          T.t = T.e ? rnd(26, 40) : rnd(60, 110);
          if (T.k === 'camel' && !T.e && Planete.estDesert(b)) for (const x of T.M) x.ok = T.ok;
          if (fin && T.e) this.noter('abreuvoir', c);
          continue;
        }
        if ((T.k9 = (T.k9 || 0) - dt) <= 0) {
          T.k9 = 1;
          for (const e of T.M) {
            if (T.k === 'deer') {
              if (!e.goal || Sphere.distance(e.p, e.goal) < 0.04 || Sphere.distance(e.goal, b) > 0.08) {
                e.goal = b;
                e.st = 'walk';
                e.wt = 0;
                e.done = false;
              }
            } else if (e.st !== 'rest') {
              if (e.id === 0) {
                e.tg = b.clone();
                e.st = 'walk';
              } else if (e.st === 'graze') e.t = Math.min(e.t, 0.3);
            }
          }
        }
      }
    }
  }
}
const cheminsDesBetes = new CheminsDesBetes();
const _ro1 = new V3(),
  _ro2 = new V3(),
  _ro3 = new V3(),
  roOk = q =>
    Planete.convientAuxElephants(q) &&
    ![bushAustralien.on && bushAustralien.B, jungle.on && jungle.B, grandEte.c].some(c => c && Sphere.distance(c, q) < 0.05);
const roBande = (n, L, ry, rx, y, z0, c = '#2a2420') =>
  Array.from({ length: n }, (_, i) => {
    const u = ((i + 0.5) / n) * 1.7 - 0.85,
      k = Math.sqrt(1 - u * u) * 1.03;
    return [Forme.cylindre(1, 1, 0.0095, 12), c, Forme.place(0, y, z0 + u * L, rx * k, 1, ry * k, Math.PI / 2 + 0.12 * u)];
  });
const roCr = (z0, z1, y0, y1, n, c, w = 0.009) =>
  Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    return [Forme.boite(w, 0.042, 0.02), c, Forme.place(0, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, 1, 1, 1, -0.5)];
  });
const roQd = {
  zeb: {
    ech: 1.45,
    y: 0.188,
    hy: 0.098,
    hz: 0.148,
    lx: 0.034,
    ly: 0.035,
    lf: 0.088,
    lb: -0.092,
    qy: 0.035,
    qz: -0.135,
    f: 10,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.078, 12, 9), '#f7f3ea', Forme.place(0, 0, -0.01, 0.84, 0.96, 1.66)],
        ...roBande(8, 0.127, 0.0755, 0.0665, 0, -0.01),
        Forme.branche(Forme.point(0, 0.02, 0.085), Forme.point(0, 0.105, 0.15), 0.047, 0.03, '#f7f3ea'),
        ...[0.25, 0.5, 0.75].map(u =>
          Forme.branche(
            Forme.point(0, 0.02 + 0.085 * u - 0.004, 0.085 + 0.065 * u - 0.003),
            Forme.point(0, 0.02 + 0.085 * u + 0.004, 0.085 + 0.065 * u + 0.003),
            0.0485 - 0.017 * u,
            0.0475 - 0.017 * u,
            '#2a2420'
          )
        ),
        ...roCr(0.075, 0.128, 0.075, 0.132, 5, '#2a2420')
      ]),
      RON.z,
      0.008
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.033, 9, 7), '#f7f3ea', Forme.place(0, 0.012, 0.008, 0.86, 1, 1.1)],
        [Forme.sphere(0.024, 8, 6), '#f7f3ea', Forme.place(0, -0.004, 0.046, 0.82, 0.85, 1.35)],
        [Forme.sphere(0.0165, 8, 6), '#2f2824', Forme.place(0, -0.008, 0.072, 1, 0.9, 0.8)],
        ...[-0.004, 0.012, 0.03].map((z, i) => [
          Forme.cylindre(1, 1, 0.0055, 10),
          '#2a2420',
          Forme.place(0, 0.012 - 0.005 * i, z, 0.029 - 0.0025 * i, 1, 0.0335 - 0.0045 * i, Math.PI / 2 + 0.25)
        ]),
        ...jgOr(0.019, 0.046, -0.01, 0.0125, '#f7f3ea', '#2f2824'),
        ...Forme.oeil(0.0235, 0.018, 0.03, 0.0056)
      ]),
      RON.z,
      0.006
    ),
    P: Forme.enNombreAvecContour(
      Genoux.articuler(
        Forme.assembler([
          ...Carrures.patteSeule(0.0145, 0.152, '#f7f3ea', '#2a2420'),
          ...[0.03, 0.058, 0.086, 0.112].map((y, i) => [
            Forme.cylindre(0.0155 - 0.0015 * i, 0.015 - 0.0015 * i, 0.0075, 7),
            '#2a2420',
            Forme.place(0, -y, 0)
          ])
        ]),
        -0.066,
        { r: 0.0145, l: 0.152 }
      ),
      RON.z * 4,
      0.005
    ),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0, -0.06, -0.02), 0.0065, 0.005, '#f7f3ea'),
        [Forme.sphere(0.0125, 6, 5), '#2a2420', Forme.place(0, -0.076, -0.025, 0.8, 1.7, 0.8)]
      ]),
      RON.z,
      0.004
    )
  },
  gnu: {
    ech: 1.4,
    y: 0.19,
    hy: 0.05,
    hz: 0.158,
    lx: 0.035,
    ly: 0.04,
    lf: 0.092,
    lb: -0.088,
    qy: 0.03,
    qz: -0.13,
    f: 9.5,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.074, 11, 8), '#7a6a5a', Forme.place(0, -0.004, -0.03, 0.82, 0.9, 1.55)],
        [Forme.sphere(0.077, 11, 8), '#665749', Forme.place(0, 0.018, 0.055, 0.82, 1.06, 0.95)],
        ...[0.012, 0.034, 0.056, 0.078, 0.1].map(z => {
          const k = 1.012 * Math.sqrt(1 - Math.pow((z - 0.055) / 0.073, 2));
          return [Forme.cylindre(1, 1, 0.0055, 11), '#453a33', Forme.place(0, 0.018, z, 0.0632 * k, 1, 0.0817 * k, Math.PI / 2)];
        }),
        Forme.branche(Forme.point(0, 0.035, 0.085), Forme.point(0, 0.058, 0.155), 0.044, 0.031, '#665749'),
        ...roCr(0.06, 0.135, 0.1, 0.098, 6, '#231d1a'),
        ...[0.1, 0.118, 0.136].map(z => [Forme.cone(0.014, 0.055, 5), '#e4ddd0', Forme.place(0, 0.0, z, 0.7, 1, 1, Math.PI)])
      ]),
      RON.g,
      0.008
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.033, 9, 7), '#4c4038', Forme.place(0, 0.01, 0.004, 0.88, 1, 1)],
        [Forme.sphere(0.023, 8, 6), '#2f2723', Forme.place(0, -0.016, 0.036, 0.82, 1.45, 0.95, -0.5)],
        [Forme.sphere(0.0185, 7, 5), '#231d1a', Forme.place(0, -0.038, 0.052, 1.05, 0.8, 0.8)],
        ...[1, -1].flatMap(k => [
          Forme.branche(Forme.point(k * 0.012, 0.034, 0.002), Forme.point(k * 0.05, 0.03, 0.008), 0.009, 0.0065, '#3a322c'),
          Forme.branche(Forme.point(k * 0.049, 0.029, 0.008), Forme.point(k * 0.058, 0.062, 0.004), 0.0065, 0.002, '#c9b48c')
        ]),
        ...jgOr(0.018, 0.036, -0.012, 0.012, '#665749', '#453a33'),
        ...Forme.oeil(0.0245, 0.012, 0.022, 0.0054)
      ]),
      RON.g,
      0.006
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0138, 0.154, '#665749', '#231d1a'), RON.g * 4, 0.005),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0, -0.05, -0.018), 0.006, 0.005, '#665749'),
        [Forme.sphere(0.0135, 6, 5), '#231d1a', Forme.place(0, -0.078, -0.024, 0.8, 2.4, 0.8)]
      ]),
      RON.g,
      0.004
    )
  }
};
const roAll = Object.values(roQd).flatMap(S => [S.C, S.H, S.P, S.Q]);

/* ---------- le réseau ---------- */
function roGene() {
  const O = [];
  for (const t of arbres) if (!t.dead) O.push([t.p, 0.021]);
  for (const r of rochers) if (!r.dead) O.push([r.p, 0.016 + 0.031 * r.s]);
  for (const c of CACTI) O.push([c.p, c.r + 0.009]);
  for (const E of [...bushAustralien.E, ...bushAustralien.T, ...bushAustralien.N, ...jungle.E, ...savane.A]) O.push([E.p, 0.02]);
  for (const c of [bushAustralien.on && bushAustralien.B, jungle.on && jungle.B, grandEte.c]) if (c) O.push([c, 0.058]);
  if (bushAustralien.R) O.push([bushAustralien.R.p, 0.064]);
  return O;
}
/* du trajet grossier à la vraie piste : elle serpente, contourne les troncs, reste au sec */
function roFin(a, P0, O) {
  const P = [];
  let l = a;
  for (const q of P0) {
    const d = Sphere.distance(l, q),
      n = Math.max(1, Math.ceil(d / 0.022));
    for (let i = 0; i < n; i++) {
      const p = new V3()
        .copy(l)
        .lerp(q, i / n)
        .normalize();
      _ro1.crossVectors(p, _ro2.copy(q).sub(l));
      if (_ro1.lengthSq() > 1e-10) p.addScaledVector(_ro1.normalize(), 0.03 * noise(p.x * 9 + 4, p.y * 9, p.z * 9 + 2)).normalize();
      P.push(p);
    }
    l = q;
  }
  P.push(l.clone());
  for (let k = 0; k < 7; k++) {
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i],
        s = p.clone();
      s.addScaledVector(P[i - 1], 0.5)
        .addScaledVector(P[i + 1], 0.5)
        .normalize();
      for (const [o, r] of O) {
        const d = Sphere.distance(o, s);
        if (d < r) {
          _ro1.copy(s).sub(o);
          if (_ro1.lengthSq() < 1e-9) _ro1.copy(Sphere.capAuHasard(o));
          s.addScaledVector(_ro1.normalize(), r - d).normalize();
        }
      }
      if (Planete.convientAuxElephants(s)) p.copy(s);
    }
  }
  return P;
}

/* ---------- le grand troupeau ---------- */
const roCoeur = L => {
  _ro3.set(0, 0, 0);
  for (const m of L) _ro3.add(m.p);
  return _ro3.normalize();
};
function roPlace(C) {
  const e = C.e,
    pr = [];
  C.M.forEach((m, i) => {
    let q = null;
    if (e.r)
      for (let k = 0; k < 12 && !q; k++) {
        const p = Sphere.decaler(e.w, e.r + 0.004 * (k % 3), C.a0 + ((i + k * 0.5) * TAU) / C.M.length, new V3());
        if (Planete.convientAuxElephants(p) && pr.every(x => Sphere.distance(x, p) > 0.03)) q = p;
      }
    else if (e.w)
      q = Sphere.placeLibre(
        e.p,
        0.075,
        q => Planete.convientAuxElephants(q) && Planete.altitude(q) < 0.02 && Sphere.distance(q, e.w) > 0.008,
        pr,
        0.034
      );
    q = q || Sphere.placeLibre(e.p, 0.1, roOk, pr, 0.036) || m.p.clone();
    pr.push(q);
    m.tg = q;
    m.la = 0;
    m.bu = -rnd(0, 3);
  });
}

/* ---------- les départs des autres ---------- */

/* qui est là ? pour les rencontres et la trêve de l'eau */
const roQui = [
  ['zebre', () => cheminsDesBetes.C.M.map(m => m.p)],
  ['cerf', () => contemplation.walkers.filter(e => e.kind === 'deer').map(e => e.p)],
  ['dromadaire', () => contemplation.walkers.filter(e => e.kind === 'camel').map(e => e.p)],
  ['elephant', () => (savaneEtLagune.G ? savaneEtLagune.G.M.map(e => e.p) : [])],
  ['girafe', () => (savane.on && savane.G ? savane.G.M.map(e => e.p) : [])],
  ['kangourou', () => (bushAustralien.on && bushAustralien.K ? bushAustralien.K.M.map(e => e.p) : [])],
  ['mouton', () => betes.flock.map(e => e.p)],
  ['loup', () => betes.wolves.map(e => e.p)],
  ['boeufmusque', () => (toundra.on && toundra.M ? toundra.M.L.map(e => e.p) : [])]
];

const RONO = {
  zebre: 'les zèbres',
  cerf: 'les cerfs',
  dromadaire: 'les dromadaires',
  elephant: 'les éléphants',
  girafe: 'les girafes',
  kangourou: 'les kangourous',
  mouton: 'les moutons',
  loup: 'les loups',
  boeufmusque: 'les bœufs musqués'
};

cheminsDesBetes.brancher();
