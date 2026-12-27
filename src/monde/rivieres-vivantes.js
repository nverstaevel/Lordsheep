/* ================= v148 : les rivières vivantes =================
   Une rivière n'est pas un trait. Quand il pleut là-haut, elle sort de son lit et couvre les prés ; en se retirant, elle laisse du limon, et l'herbe repart.
   Dans les virages elle dépose du gravier, que l'eau basse découvre. Un ancien virage, coupé du courant, devient un bras mort : nénuphars, roseaux, silence. */
class RivieresVivantes extends Systeme {
  on = 0;
  src = null;
  G = [];
  M = [];
  N = [];
  O = [];
  t = 0;
  ft = 0;
  nap = 0;
  st = {};
  k = 1;
  sec = 0;

  constructor() {
    super('RIV');
  }

  recommencer() {
    this.on = 0;
    this.src = null;
    this.st = {};
    this.nap = 0;
    for (const r of ruisseaux.R || []) r.ov = 0;
  }

  vivre(dt) {
    if (!ruisseaux.on || !relief.on || relief.play) {
      this.on = 0;
      this.src = null;
      return;
    }
    if (this.src !== ruisseaux.P) this.batir();
    if (!this.on || (this.t -= dt) > 0) return;
    const d = 0.25 - this.t;
    this.t = 0.25;
    let mx = 0;
    for (const r of ruisseaux.R) {
      const but = clamp(((r.k ?? 1) - 1.45) / 0.9, 0, 1) * (1 - ruisseaux.ice);
      const a = r.ov || 0;
      r.ov = a + (but - a) * Math.min(1, d * (but > a ? 0.22 : 0.055));
      if (r.ov > 0.02) mx = Math.max(mx, r.ov);
      if (r.ov > 0.45 && !r.li) {
        r.li = 1;
        const L = this.L.find(L => L[0].r === r);
        if (L) this.noterVu('rideborde', L[L.length >> 1].p);
      }
      if (r.li && r.ov < 0.12) {
        /* ce que la rivière laisse derrière elle : du limon, et l'herbe repart */ r.li = 0;
        r.lm = 70;
        const L = this.L.filter(L => L[0].r === r);
        let n = 0;
        for (const g of herbes)
          if (L.some(l => l.some(o => o.p.dot(g.p) > Math.cos((o.w0 * 3.6 + 0.1) / R)))) {
            g.amount = Math.min(1, g.amount + 0.55);
            g.bloom = g.bloom > 0 ? g.bloom : Math.random() < 0.35 ? 1 : 0;
            if (n++ < 12) lancerGerbe(0, g.p, ['#8ccf5a', '#c9e88a'], 2, 0.3, 0.8, 1.1, 0.02, -0.2);
          }
        if (L[0]) {
          const q = L[0][L[0].length >> 1];
          this.noterVu('rilimon', q.p);
          apresLaVie.marquer('crue', Sphere.decalerVers(q.p, q.n, 0.035));
        }
      }
      if (r.lm > 0) r.lm -= d;
    }
    this.nap = mx;
    this.bt = (this.bt || 0) - d;
    if (this.bt <= 0) {
      this.bt = 4;
      this.bras();
    }
    for (const m of this.M) if ((m.ag ?? 0) < 4 && m.c.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15) this.noterVu('ribras', m.c);
    for (const g of this.G) {
      const v = 1 - clamp(((g.o.r.k ?? 1) - 0.8) / 0.7, 0, 1) - (g.o.r.ov || 0);
      g.v = (g.v ?? v) + (v - (g.v ?? v)) * Math.min(1, d * 0.4);
      if (g.v > 0.7 && g.p.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15) this.noterVu('rigravier', g.p);
    }
    for (const b of this.O) this.oiseaux(b, d);
  }

  dessiner(rdt, now) {
    for (const m of riAll) m.count = 0;
    if (!this.on || relief.play || !ruisseaux.on) {
      riC.visible = riB.visible = false;
      return;
    }
    riB.visible = this.M.length > 0;
    const vc = contemplation.vc,
      see = (p, c = 0.55) => p.dot(vc) > c && !Regard.estCache(p),
      pres = positionDeVue.d < 24;
    if ((this.ft -= rdt) <= 0) {
      this.ft = 0.25;
      if (this.nap > 0.02) this.crue();
      else riC.visible = false;
    }
    if (pres) {
      for (const g of this.G)
        if (see(g.p))
          for (const c of g.C) {
            Dessin.repereEn(c.p, c.h, Planete.rayonDuSol(c.p) + 0.008 - 0.03 * (1 - clamp(g.v ?? 0.5, 0, 1)), c.s * 1.35);
            Dessin.ajouter(riGal, _zM, _riK.set(c.c).multiplyScalar(0.78 + 0.22 * clamp(g.v ?? 0.5, 0, 1)));
          }
      for (const g of this.N)
        if (see(g.o.p))
          for (const s of g.S) {
            Dessin.repereEn(s.p, s.h, Planete.rayonDuSol(s.p) + 0.022, s.s * 1.25);
            Dessin.ajouter(riGue, _zM, _riK.set(s.c));
          }
      const hv = ecosysteme.si === 3 ? 1 : 0,
        pl = this.pl || 1;
      for (const m of this.M)
        if (see(m.c)) {
          const jo = brJonc(m) * 1.5,
            ea = eauDuBras(m);
          for (const r of m.R) {
            const u = leVent * Math.sin(now * 1.5 + r.f);
            Dessin.repereEn(r.p, r.h, Planete.rayonDuSol(r.p), r.s * 1.5 * jo, 0.07 * u, 0.05 * u);
            Dessin.ajouter(riRo, _zM, _riK.set(hv ? '#e2cf9c' : ecosysteme.si === 2 ? '#efdc9a' : '#ffffff'));
          }
          for (const f of m.F) {
            if (hv || ea < 0.4) continue;
            Dessin.repereEn(
              f.p,
              f.h,
              Planete.rayonDuSol(f.p) + 0.036,
              f.s * 1.35,
              0.03 * Math.sin(now * 0.9 + f.f),
              0.03 * Math.cos(now * 0.7 + f.f)
            );
            _riM.copy(_zM);
            Dessin.ajouter(riNe, _riM, _riK.set(ecosysteme.si === 2 ? '#e8d08a' : '#ffffff'));
            if (f.fl && ecosysteme.si === 1) {
              const o = clamp((f.p.dot(directionDuSoleil) + 0.1) * 4, 0.25, 1);
              _riM.multiply(_vjT(0.002, 0.004, 0));
              _riM.scale(_zS.set(o, 0.6 + 0.4 * o, o));
              Dessin.ajouter(riFl, _riM);
            }
          }
        }
    }
    if (positionDeVue.d < 19)
      for (const b of this.O) {
        if (!see(b.p, 0.7)) continue;
        Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 14));
        const vol = b.al,
          nu = Horloge.faitNuit(b.vp),
          pic = b.pi > 0 ? 0.85 : 0;
        Dessin.repereEn(
          b.vp,
          b.h,
          Planete.rayonDuSol(b.vp) + 0.012 + vol * 0.55 - (nu ? 0.012 : 0),
          1.7,
          pic - 0.1 * vol + (vol || nu ? 0 : 0.13 * Math.max(0, Math.sin(now * 9 + b.i))),
          vol ? 0.25 * Math.sin(now * 1.3 + b.i) : 0
        );
        _riM.copy(_zM);
        Dessin.ajouter(riOi, _riM);
        if (vol > 0.03)
          for (const s of [1, -1]) {
            Dessin.attacher(_riD, _riM, s * 0.008, 0.042, 0, 0, s > 0 ? 0 : Math.PI, 0.75 * Math.sin(now * 24 + b.i));
            Dessin.ajouter(riAi, _riD);
          }
        else if (!nu)
          for (const s of [1, -1]) {
            Dessin.attacher(_riD, _riM, s * 0.007, 0.024, 0, b.v ? 0.8 * Math.sin(now * 26 + (s > 0 ? 0 : Math.PI)) : -pic, 0, 0);
            Dessin.ajouter(riPa, _riD);
          }
      }
    for (const m of riAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  encombrer(O, vc, cv) {
    if (this.on)
      for (const m of this.M)
        if (m.c.dot(vc) > cv) for (let i = 1; i < m.Q.length; i += 2) O.push({ p: m.Q[i], r: m.W[i] * 0.95, k: 'n', o: m });
  }

  raconter(L) {
    if (!this.on) return;
    for (const m of this.M) L.push({ k: 'bras', p: m.c, t: brDit(m) });
    for (const g of this.G) if (g.v > 0.4) L.push({ k: 'gravier', p: g.p, t: 'Un banc de gravier, à eau basse' });
    for (const g of this.N)
      L.push({ k: 'gue', p: g.o.p, t: g.o.r.ov > 0.3 ? 'Le gué a disparu sous la crue' : 'Un gué : on traverse de pierre en pierre' });
    for (const b of this.O)
      L.push({
        k: 'guignette',
        p: b.p,
        o: b,
        t: b.vol > 0 ? 'La guignette change de banc, au ras de l’eau' : 'Le chevalier guignette hoche la queue, sans arrêt'
      });
  }

  signaler(L) {
    if (!this.on) return;
    for (const m of this.M) L.push({ k: 'bras', p: m.c, d: 13, w: 2.4 });
    for (const g of this.G) if (g.v > 0.5) L.push({ k: 'gravier', p: g.p, d: 12.6, w: 1.6 });
    if (this.nap > 0.4)
      for (const l of this.L)
        if (l[0].r.ov > 0.4) {
          L.push({ k: 'crue', p: l[l.length >> 1].p, d: 14, w: 5 });
          break;
        }
  }

  noterVu(s, p) {
    this.st[s] = (this.st[s] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.95 || caracteres.vus['ri' + s] > caracteres.t - 90) return;
    caracteres.vus['ri' + s] = caracteres.t;
    contemplation.evenement(s, p);
    Carnet.remarquer(s, p);
  }

  /* où poser tout cela : le hasard de la planète, mais dans un chapeau à part */
  batir() {
    this.src = ruisseaux.P;
    this.on = 0;
    this.G = [];
    this.M = [];
    this.N = [];
    this.O = [];
    this.L = [];
    if (!ruisseaux.on || !ruisseaux.P.length) return;
    const rn = hasardSeme((memoireDePlanete.m ? memoireDePlanete.m.seed : 7) + 148),
      entre = (a, b) => a + (b - a) * rn(),
      libre = (q, m) =>
        Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 &&
        !Planete.estPolaire(q) &&
        !Planete.estTropRaide(q) &&
        Planete.distanceAuRuisseau(q) > m &&
        !Planete.lacEn(q, m) &&
        !arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(0.016)) &&
        !rochers.some(t => !t.dead && t.p.dot(q) > Math.cos(0.022));
    /* le lit de crue : les tronçons doux et bas */
    this.L = [];
    for (const r of ruisseaux.R) {
      let cur = null;
      r.P.forEach((o, i) => {
        const ok = !o.lac && o.s < 0.42 && Planete.altitude(o.p) < 0.1 && Planete.altitude(o.p) > 0.001;
        if (ok) {
          (cur || (cur = [])).push(o);
        }
        if (cur && (!ok || i === r.P.length - 1)) {
          if (cur.length > 5) this.L.push(cur);
          cur = null;
        }
      });
    }
    let n = 0;
    const I = [];
    for (const L of this.L)
      L.forEach((o, i) => {
        o.ri = n;
        if (i)
          for (let j = 0; j < 4; j++) {
            const a = n - 5 + j,
              b = n + j;
            I.push(a, b, a + 1, b, b + 1, a + 1);
          }
        n += 5;
      });
    if (n) riGeo(riC, n, I);
    /* les virages : le courant creuse dehors, dépose dedans */
    const V = [];
    for (const L of this.L)
      for (let i = 3; i < L.length - 3; i++) {
        const o = L[i],
          c = _riA
            .copy(L[i + 3].d)
            .sub(L[i - 3].d)
            .dot(o.n);
        if (!V.some(v => v.o.p.dot(o.p) > Math.cos(0.05) && Math.abs(v.c) >= Math.abs(c))) {
          for (let k = V.length - 1; k >= 0; k--) if (V[k].o.p.dot(o.p) > Math.cos(0.05)) V.splice(k, 1);
          V.push({ o, c });
        }
      }
    V.sort((a, b) => Math.abs(b.c) - Math.abs(a.c));
    for (const v of V.slice(0, 7)) {
      const o = v.o,
        s = Math.sign(v.c) || 1,
        w = o.w0 / R,
        B = {
          o,
          s,
          p: o.p
            .clone()
            .addScaledVector(o.n, s * w * 0.95)
            .normalize(),
          h: o.d.clone(),
          l: w * 2.1 + 0.012,
          C: []
        };
      for (let k = 0; k < Math.floor(RIL.ga / 7); k++) {
        const a = rn() * TAU,
          d = Math.sqrt(rn()),
          x = Math.cos(a) * d * B.l,
          z = Math.sin(a) * d * (w * 0.62 + 0.004);
        const q = B.p.clone().addScaledVector(o.d, x).addScaledVector(o.n, z).normalize();
        B.C.push({
          p: q,
          h: _riB
            .set(rn() - 0.5, rn() - 0.5, rn() - 0.5)
            .normalize()
            .clone(),
          s: entre(0.45, 1.25) * (1.2 - 0.5 * d),
          c: ['#d9cfbd', '#c2b7a6', '#a9a197', '#e6dccb', '#b59f88'][Math.floor(rn() * 5)]
        });
      }
      this.G.push(B);
    }
    /* les gués : le plus large et le plus doux, de grosses pierres plates */
    const W = this.L.flat()
        .filter(o => o.s < 0.25 && o.i > 6 && o.i < o.r.P.length - 6)
        .sort((a, b) => b.w0 - a.w0),
      nG = 4;
    for (const o of W) {
      if (this.N.length >= nG) break;
      if (this.N.some(g => g.o.p.dot(o.p) > Math.cos(0.16)) || this.G.some(g => g.o.p.dot(o.p) > Math.cos(0.045))) continue;
      const m = Math.max(3, Math.min(8, Math.round((o.w0 * 2) / 0.125))),
        S = [];
      for (let k = 0; k < m; k++)
        S.push({
          p: o.p
            .clone()
            .addScaledVector(o.n, ((((k + 0.5) / m) * 2 - 1) * o.w0 * 1.02) / R)
            .addScaledVector(o.d, entre(-0.0032, 0.0032))
            .normalize(),
          s: entre(0.75, 1.15),
          h: Sphere.capTire(o.p, rn),
          c: ['#a7a199', '#b8afa2', '#98938d'][k % 3]
        });
      this.N.push({ o, S });
    }
    /* le bras mort : un croissant, à côté du plus beau virage, sur du plat */
    let k = 0;
    for (const v of V) {
      if (this.M.length >= 2 || k++ > 26) break;
      const o = v.o;
      let bon = null;
      for (const s of [-Math.sign(v.c) || 1, Math.sign(v.c) || 1])
        for (const d of [0.05, 0.062, 0.076]) {
          if (bon) continue;
          const c = o.p
              .clone()
              .addScaledVector(o.n, s * (d + o.w0 / R))
              .normalize(),
            ra = 0.033,
            Q = [];
          let mn = 9,
            mx = -9,
            ok = 1;
          for (let i = 0; i <= 22; i++) {
            const a = (i / 22 - 0.5) * 3.9,
              q = c
                .clone()
                .addScaledVector(o.n, s * ra * Math.cos(a))
                .addScaledVector(o.d, ra * 1.25 * Math.sin(a))
                .normalize(),
              h = Planete.altitude(q);
            mn = Math.min(mn, h);
            mx = Math.max(mx, h);
            if (!libre(q, 0.008) || this.M.some(m => m.c.dot(q) > Math.cos(0.14))) {
              ok = 0;
              break;
            }
            Q.push(q);
          }
          if (ok && mx - mn < 0.02) bon = { c, Q, o, s, ph: rn() * 9 };
        }
      if (bon) this.M.push(bon);
    }
    n = 0;
    const J = [];
    for (const m of this.M) {
      m.v = n;
      const L = m.Q.length;
      for (let i = 0; i < L; i++)
        for (let j = 0; j < 5; j++, n++)
          if (i && j < 4) {
            const a = n - 5;
            J.push(a, n, a + 1, n, n + 1, a + 1);
          }
      m.D = m.Q.map((q, i) =>
        _riA
          .copy(m.Q[Math.min(L - 1, i + 1)])
          .sub(m.Q[Math.max(0, i - 1)])
          .normalize()
          .clone()
      );
      m.T = m.Q.map((q, i) => new V3().crossVectors(q, m.D[i]).normalize());
      m.W = m.Q.map(
        (q, i) => 0.0118 * Math.pow(Math.sin(Math.PI * clamp((i + 0.35) / (L - 0.3), 0, 1)), 0.55) * (1 + 0.16 * Math.sin(i * 0.9 + m.ph))
      );
      m.R = [];
      for (let i = 0; i < RIL.ro / 2; i++) {
        const u = Math.floor(rn() * L),
          s = rn() < 0.5 ? 1 : -1;
        m.R.push({
          p: m.Q[u]
            .clone()
            .addScaledVector(m.T[u], s * (m.W[u] * 0.92 + rn() * 0.004))
            .normalize(),
          h: Sphere.capTire(m.c, rn),
          s: entre(0.7, 1.25),
          f: rn() * 9
        });
      }
      m.F = [];
      for (let i = 0; i < RIL.ne / 2; i++) {
        const u = 3 + Math.floor(rn() * (L - 6));
        m.F.push({
          p: m.Q[u]
            .clone()
            .addScaledVector(m.T[u], (rn() * 2 - 1) * m.W[u] * 0.62)
            .normalize(),
          h: Sphere.capTire(m.c, rn),
          s: entre(0.7, 1.2),
          f: rn() * 9,
          fl: rn() < 0.6
        });
      }
    }
    if (n) riGeo(riB, n, J);
    for (let i = 0; i < Math.min(5, this.G.length * 2); i++) {
      const B = this.G[i % this.G.length];
      this.O.push({ i, B, p: B.C[i].p.clone(), vp: B.C[i].p.clone(), h: B.h.clone(), t: rn() * 3, al: 0, v: 0, pi: 0, vol: 0, tg: null });
    }
    for (const m of this.M)
      for (const L of [herbes])
        for (let i = L.length - 1; i >= 0; i--) if (m.Q.some((q, j) => L[i].p.dot(q) > Math.cos(m.W[j]))) L[i].amount = 0;
    this.on = 1;
    this.bras();
  }

  /* le bras mort garde son eau ; l'été le resserre, la crue le rejoint */
  bras() {
    if (!this.M.length) {
      riB.visible = false;
      return;
    }
    const plein = clamp(1 - 0.35 * (ecosysteme.dry || 0) - 0.18 * (ecosysteme.si === 1 ? ecosysteme.f : 0) + 0.3 * this.nap, 0.55, 1.25);
    this.pl = plein;
    for (const m of this.M)
      m.Q.forEach((q, i) => {
        let h0 = Planete.altitude(q);
        for (let j = 0; j < 5; j++) {
          const v = (j - 2) / 2;
          _riA
            .copy(q)
            .addScaledVector(m.T[i], v * m.W[i] * plein * eauDuBras(m) * 1.12)
            .normalize();
          const h = Planete.altitude(_riA),
            b = 1 - Math.abs(v);
          riPut(
            riB,
            m.v + i * 5 + j,
            _riA,
            R * (1 + Math.max(0, h, j === 2 ? h0 : 0)) + 0.03,
            [i * 0.6, v, 0, i === 0 || i === m.Q.length - 1 ? 0.0 : 1],
            [0.6, 0.16, 1 + clamp(b * 1.1, 0, 0.9)]
          );
        }
      });
    riFini(riB);
    riB.visible = true;
  }

  /* la crue : elle monte vite, redescend lentement */
  crue() {
    let any = 0;
    for (const L of this.L) {
      const r = L[0].r,
        ov = r.ov || 0;
      if (ov > 0.02) any = 1;
      L.forEach((o, i) => {
        const e = Math.min(1, Math.min(i, L.length - 1 - i) / 4),
          lv = Planete.altitude(o.p) + 0.003 + 0.0075 * ov * e,
          w = ((o.w || o.w0) / R) * (1 + 2.3 * ov * e) + 0.004 * ov;
        for (let j = 0; j < 5; j++) {
          const v = (j - 2) / 2;
          _riA
            .copy(o.p)
            .addScaledVector(o.n, v * w)
            .normalize();
          const h = Planete.altitude(_riA),
            y = Math.min(lv, h + 0.0045),
            on = ov > 0.02 ? clamp(ov * 3, 0, 1) * (e > 0 ? 1 : 0) : 0;
          riPut(
            riC,
            o.ri + j,
            _riA,
            R * (1 + Math.max(0, y)) + 0.008,
            [o.u, v * 0.92, 0, on * 0.93],
            [r.k || 1, Math.max(r.mud || 0, 0.5 * ov), 0]
          );
        }
      });
    }
    riC.visible = !!any;
    if (any) riFini(riC);
  }

  /* courir, s'arrêter net, piquer ; quand l'eau monte, on s'envole vers un autre banc */
  oiseaux(b, dt) {
    const B = b.B;
    b.t -= dt;
    b.pi = Math.max(0, b.pi - dt);
    if (b.vol > 0) {
      b.vol -= dt / (b.vd || 3.2);
      const k = 1 - Math.max(0, b.vol);
      _riA
        .copy(b.a)
        .lerp(b.b, k * k * (3 - 2 * k))
        .addScaledVector(b.c, 0.05 * Math.sin(Math.PI * k))
        .normalize();
      _riB.copy(_riA).sub(b.p);
      if (_riB.lengthSq() > 1e-9) b.h.copy(_riB).addScaledVector(b.p, -b.p.dot(_riB)).normalize();
      b.p.copy(_riA);
      b.al = Math.sin(Math.PI * Math.min(1, k * 1.02));
      if (b.vol <= 0) {
        b.al = 0;
        b.t = 1;
      }
      return;
    }
    const peur = B.v < 0.12 || Sphere.plusProcheParmi([...betes.foxes, ...betes.flock, ...contemplation.walkers], b.p, 0.02);
    if (peur && (b.pc = (b.pc || 0) - dt) <= 0) {
      b.pc = 7;
      const L = this.G.filter(g => g !== B).sort((x, y) => (y.v || 0) - (x.v || 0));
      const n = L.length ? L[Math.min(L.length - 1, Math.floor(Math.random() * 2))] : B;
      b.B = n;
      b.a = b.p.clone();
      b.b = pick(n.C).p.clone();
      if (Sphere.distance(b.a, b.b) < 0.9) {
        b.c = new V3().crossVectors(b.a, b.b).normalize();
        if (!isFinite(b.c.x)) b.c.set(0, 0, 0);
        b.vol = 1;
        b.vd = Math.max(2.4, Sphere.distance(b.a, b.b) / 0.15);
        this.noterVu('riguign', b.p);
        Sons.voix('becasseau', b.p, '', 0.7);
        return;
      }
    }
    if (Horloge.faitNuit(b.p)) {
      b.v = 0;
      return;
    }
    if (b.t <= 0) {
      if (b.tg) {
        b.tg = null;
        b.t = rnd(0.7, 2.4);
        if (Math.random() < 0.6) b.pi = 0.35;
      } else {
        b.tg = pick(B.C).p;
        b.t = 2.5;
      }
    }
    if (b.tg && Sphere.distance(b.p, b.tg) > 0.0015) {
      const a = Sphere.distance(b.p, b.tg);
      _riA.copy(b.tg).addScaledVector(b.p, -b.tg.dot(b.p)).normalize();
      b.h
        .lerp(_riA, Math.min(1, dt * 9))
        .addScaledVector(b.p, -b.h.dot(b.p))
        .normalize();
      b.p.lerp(b.tg, Math.min(1, (0.03 * dt) / a)).normalize();
      b.v = 1;
    } else {
      b.v = 0;
      if (b.tg) {
        b.tg = null;
        b.t = rnd(0.7, 2.2);
        b.pi = 0.4;
      }
    }
  }
}
const rivieresVivantes = new RivieresVivantes();
const _riA = new V3(),
  _riB = new V3(),
  _riM = new THREE.Matrix4(),
  _riK = new THREE.Color(),
  RIL = SUR_TELEPHONE ? { ga: 260, ro: 46, ne: 20, gu: 24 } : { ga: 420, ro: 80, ne: 34, gu: 36 };
const riGal = Forme.enNombreAvecContour(
    Forme.assembler([[new THREE.DodecahedronGeometry(0.02, 0), '#ffffff', Forme.place(0, 0.004, 0, 1.2, 0.62, 0.95)]]),
    RIL.ga,
    0.0035
  ),
  riGue = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.052, 0.06, 0.045, 7), '#ffffff', Forme.place(0, 0, 0)],
      [Forme.cylindre(0.044, 0.05, 0.006, 7), '#ffffff', Forme.place(0, 0.024, 0)]
    ]),
    RIL.gu,
    0.008
  ),
  riRo = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].flatMap(i => {
        const a = i * 2.4,
          r = 0.014 + 0.008 * (i % 3),
          x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          h = 0.15 + 0.03 * (i % 3);
        return [
          [
            Forme.cylindre(0.0022, 0.0036, h, 4),
            i % 2 ? '#7ba04a' : '#94b45a',
            Forme.place(x, h / 2, z, 1, 1, 1, 0.06 * Math.cos(a), 0, 0.08 * Math.sin(a))
          ],
          ...(i % 2 ? [[Forme.cylindre(0.0062, 0.0062, 0.034, 6), '#7a4a2a', Forme.place(x * 1.2, h + 0.004, z * 1.2)]] : [])
        ];
      })
    ),
    RIL.ro
  ),
  riNe = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.034, 0.03, 0.004, 9), '#4f9a52', Forme.place(0, 0, 0)],
      [Forme.cylindre(0.022, 0.02, 0.004, 8), '#68b060', Forme.place(0.046, 0.001, 0.02)],
      [Forme.boite(0.03, 0.006, 0.005), '#2f6f3a', Forme.place(-0.018, 0.001, 0)]
    ]),
    RIL.ne
  ),
  riFl = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5]
        .map(i => [
          Forme.sphere(0.009, 6, 4),
          i % 2 ? '#ffffff' : '#ffd9e8',
          Forme.place(Math.cos(i * 1.047) * 0.011, 0.009, Math.sin(i * 1.047) * 0.011, 0.8, 1, 0.8)
        ])
        .concat([[Forme.sphere(0.0062, 6, 4), '#ffd45a', Forme.place(0, 0.013, 0)]])
    ),
    RIL.ne
  );
/* le chevalier guignette : brun dessus, blanc dessous, et la queue qui ne tient pas en place */
const riOi = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0175, 9, 7), '#8d7a60', Forme.place(0, 0.036, -0.004, 0.9, 0.82, 1.5)],
      [Forme.sphere(0.0166, 8, 6), '#ffffff', Forme.place(0, 0.031, 0.001, 0.9, 0.84, 1.35)],
      [Forme.sphere(0.0125, 8, 6), '#8d7a60', Forme.place(0, 0.054, 0.017)],
      [Forme.sphere(0.0108, 7, 5), '#ffffff', Forme.place(0, 0.049, 0.0195)],
      [Forme.sphere(0.0062, 6, 5), '#ffffff', Forme.place(0, 0.04, 0.0195, 2.3, 1, 0.7)],
      [Forme.boite(0.021, 0.0028, 0.006), '#5e503f', Forme.place(0, 0.0565, 0.0235)],
      [Forme.cone(0.0024, 0.024, 4), '#5a4a3a', Forme.place(0, 0.051, 0.041, 1, 1, 1, 1.6)],
      [Forme.cone(0.0085, 0.036, 5), '#7a6850', Forme.place(0, 0.036, -0.038, 1, 1, 0.4, -1.7)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0026, 5, 4), '#1d1a20', Forme.place(k * 0.0102, 0.0555, 0.0225)],
        [Forme.sphere(0.0135, 7, 5), '#7d6b53', Forme.place(k * 0.0125, 0.038, -0.008, 0.34, 0.6, 1.5)]
      ])
    ]),
    5,
    0.0022
  ),
  riPa = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0016, 0.024, 4), '#e0862e', Forme.place(0, -0.012, 0)],
      [Forme.boite(0.006, 0.0014, 0.009), '#e0862e', Forme.place(0, -0.024, 0.003)]
    ]),
    10
  ),
  riAi = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.016, 7, 4), '#a58b68', Forme.place(0.017, 0, -0.002, 1.15, 0.14, 0.62)],
      [Forme.sphere(0.012, 6, 4), '#f4efe6', Forme.place(0.024, 0.0006, -0.006, 1.1, 0.1, 0.3)]
    ]),
    10
  );
const riAll = [riGal, riGue, riRo, riNe, riFl, riOi, riPa, riAi];
/* deux nappes : la crue (ruban large et plat, le terrain la découpe) et les bras morts */
const riNap = () => {
    const g = new THREE.BufferGeometry(),
      m = new THREE.Mesh(g, ruisseaux.m.material);
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 1;
    scene.add(m);
    return m;
  },
  riC = riNap(),
  riB = riNap();
const riGeo = (m, n, I) => {
  const g = new THREE.BufferGeometry();
  for (const [k, d] of [
    ['position', 3],
    ['normal', 3],
    ['aF', 4],
    ['aK', 3]
  ])
    g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage));
  g.setIndex(I);
  m.geometry.dispose();
  m.geometry = g;
};
const riPut = (m, v, p, r, F, K) => {
  const A = m.geometry.attributes,
    P = A.position.array,
    N = A.normal.array;
  P[v * 3] = p.x * r;
  P[v * 3 + 1] = p.y * r;
  P[v * 3 + 2] = p.z * r;
  N[v * 3] = p.x;
  N[v * 3 + 1] = p.y;
  N[v * 3 + 2] = p.z;
  A.aF.array.set(F, v * 4);
  A.aK.array.set(K, v * 3);
};
const riFini = m => {
  for (const k of ['position', 'normal', 'aF', 'aK']) m.geometry.attributes[k].needsUpdate = true;
};

const _riD = new THREE.Matrix4();
rivieresVivantes.brancher();
