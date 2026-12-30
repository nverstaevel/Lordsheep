/* ================= v199 : le marais et la tourbière =================
   Un creux où l'eau ne part jamais. Des coussins de sphaigne, des mares noires, des linaigrettes ; la brume y dort le matin, les grues y dansent au printemps.
   Les plantes y sont si mal nourries qu'elles ont appris à attraper les mouches. Dessous, rien ne pourrit : la tourbe garde tout. */

class Tourbiere extends Systeme {
  on = 0;
  c = null;
  r = 0.15;
  M = [];
  S = [];
  L = [];
  D = [];
  P = [];
  G = [];
  B = [];
  F = [];
  st = {};
  sn = -1;
  vt = 0;

  constructor() {
    super('TBR');
  }

  centreDuPays() {
    return this.c;
  }

  recommencer() {
    for (const m of tbAll) m.count = 0;
    tbSol.visible = tbEau.visible = false;
    for (const s of [...tbBru, ...tbFf]) s.visible = false;
    Object.assign(this, {
      on: 0,
      c: null,
      O: [],
      M: [],
      S: [],
      L: [],
      D: [],
      P: [],
      G: [],
      B: [],
      F: [],
      W: [],
      st: {},
      sn: -1,
      vt: 0,
      dt: 60,
      da: 0,
      lx: null
    });
    if (!ruisseaux.on) return;
    const R0 = [
      toundra.on && toundra.c,
      grandPrintemps.T && grandPrintemps.T.c,
      savane.c,
      bushAustralien.c,
      grandEte.c,
      mangrove.c,
      bordDeMer.c,
      jungle.c,
      feuEtRepousse.c,
      natureDesPays.cl,
      natureDesPays.cb,
      natureDesPays.ce,
      natureDesPays.S && natureDesPays.S.c,
      savaneEtLagune.G && savaneEtLagune.G.c,
      biomes.des && biomes.des.p,
      ileVolcan.c
    ].filter(Boolean);
    let bs = -60,
      c = null;
    for (let i = 0; i < 260; i++) {
      const q = Sphere.chercherLieu(q => {
        const h = Planete.altitude(q);
        return h > 0.012 && h < 0.075 && Math.abs(q.y) < 0.64 && !Planete.estDesert(q);
      }, 30);
      if (!q) continue;
      let s = 0,
        lo = 9,
        hi = -9;
      for (let k = 0; k < 18; k++) {
        const x = Sphere.decaler(q, this.r * (k % 2 ? 1 : 0.55), (k * TAU) / 18, _tb1),
          h = Planete.altitude(x);
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
        if (h < NIVEAU_DES_TERRES + 0.002) s -= 2.5;
        if (Planete.estMouille(x, 0.012)) s -= k % 2 ? 0.6 : 2.4;
      }
      s -= (hi - lo) * 130;
      for (const o of R0) {
        const a = Sphere.distance(o, q);
        if (a < 0.42) s -= 60 * (0.42 - a);
      }
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, q) < this.r) s -= 0.5;
      for (const b of [...(rochers || [])]) if (!b.dead && Sphere.distance(b.p, q) < this.r) s -= 0.4;
      s += 3 * Math.exp(-Math.pow((Planete.distanceAuRuisseau(q) - 0.2) / 0.1, 2));
      if (s > bs) {
        bs = s;
        c = q;
      }
    }
    if (!c) return;
    this.c = c.clone();
    this.on = 1;
    this.note = bs;
    const lib = (q, m) =>
        q &&
        !Planete.estMouille(q, 0.006) &&
        Planete.altitude(q) > NIVEAU_DES_TERRES + 0.002 &&
        !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.02 + m) &&
        !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03 + m),
      dans = (k, m, f) => {
        for (let i = 0; i < 40; i++) {
          const a = rnd(0, TAU),
            q = Sphere.decaler(c, this.r * k * tbBord(a) * Math.sqrt(Math.random()), a, new V3());
          if (lib(q, m) && (!f || f(q))) return q;
        }
        return null;
      };
    for (let i = 0; i < TBO; i++) {
      const r = i ? rnd(0.013, 0.024) : 0.034,
        q = i ? dans(0.8, r, q => this.estLibre(q, r + 0.012)) : dans(0.35, r);
      if (q) this.O.push({ p: q, r, f: rnd(0, 6) });
    }
    const mo = ['#a8c058', '#c8b44c', '#d0684a', '#b84a48', '#88b050'];
    for (let i = 0; i < TBN.m; i++) {
      let q;
      if (i < TBN.m * 0.55 && this.O.length) {
        const o = pick(this.O);
        q = Sphere.decaler(o.p, o.r * rnd(1.02, 1.3), rnd(0, TAU), new V3());
        if (!this.estLibre(q, -0.001) || !lib(q, -0.012)) continue;
      } else q = dans(0.98, 0, q => this.estLibre(q, 0.004));
      if (q) this.M.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.55, 1.25), c: pick(mo) });
    }
    for (let i = 0; i < TBN.s; i++) {
      const q = dans(1.06, -0.01, q => this.estLibre(q));
      if (q) this.S.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.4), f: rnd(0, 9) });
    }
    for (let i = 0; i < TBN.l;) {
      const g = dans(0.85, 0, q => this.estLibre(q, 0.01));
      i += 9;
      if (g)
        for (let k = 0; k < 9; k++) {
          const q = Sphere.decaler(g, rnd(0.002, 0.022), rnd(0, TAU), new V3());
          if (this.estLibre(q, 0.002)) this.L.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.25), f: rnd(0, 9) });
        }
    }
    for (let i = 0; i < TBN.d; i++) {
      const o = pick(this.O);
      if (!o) break;
      const q = Sphere.decaler(o.p, o.r + rnd(0.004, 0.018), rnd(0, TAU), new V3());
      if (this.estLibre(q, 0.002) && lib(q, -0.012) && !this.D.some(d => Sphere.distance(d.p, q) < 0.0055))
        this.D.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.85, 1.25), k: 0, fe: 0, m: 0 });
    }
    for (let i = 0; i < TBN.p; i++) {
      const q = dans(0.75, 0.004, q => this.estLibre(q, 0.006) && !this.P.some(d => Sphere.distance(d.p, q) < 0.012));
      if (q) this.P.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.9, 1.3) });
    }
    for (let i = 0; i < 5; i++) {
      const q = dans(0.8, 0.004, q => this.estLibre(q, 0.004)) || c.clone();
      this.G.push(
        new Grue({
          id: i,
          p: q,
          head: Sphere.capAuHasard(q),
          h: null,
          st: 'marche',
          t: rnd(1, 8),
          y: 0,
          k: 1,
          pas: 0,
          m: 0,
          pi: 0,
          ai: 0,
          ph: rnd(0, 9),
          sc: i === 4 ? 0.62 : rnd(0.96, 1.06),
          pe: i === 4
        })
      );
      this.G[i].h = this.G[i].head;
    }
    for (let i = 0; i < TBN.b && this.O.length; i++) {
      const o = this.O[i % this.O.length];
      this.B.push(
        new LibelluleDeTourbiere({
          o,
          p: Sphere.decaler(o.p, 0.01, i, new V3()),
          head: Sphere.capAuHasard(o.p),
          a: 0.12,
          st: 'plane',
          t: rnd(0, 2),
          tg: null,
          ph: rnd(0, 9)
        })
      );
    }
    for (let i = 0; i < 3; i++) this.F.push({ st: 'vole', p: c.clone(), t: 2 + i * 9, D: null, a: 0.05, ph: i * 3 });
    for (let i = 0; i < tbBru.length; i++) this.W.push({ p: dans(0.9, -0.01) || c.clone(), f: rnd(0, 9), s: rnd(0.8, 1.3) });
    solDeTourbiere.maillageDuSol();
    this.lisiere();
  }

  /* les grues à terre gardent un corps d'écart */
  espacer(add) {
    if (!this.on) return;
    for (const g of this.G)
      if (['marche', 'fouille', 'danse', 'dort'].includes(g.st)) add(g, g.pe ? 0.0105 : 0.0145, tbOk, 0, 'trcn', g.pe ? 0.008 : 0.016);
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const c = this.c,
      s = c.dot(directionDuSoleil),
      nuit = s < -0.06,
      pres = Regard.estAutour(c, 0.5),
      froid = ecosysteme.si === 3;
    if (!pres && Math.random() < 0.75) {
      this.lag = (this.lag || 0) + dt;
      return;
    }
    dt = Math.min(0.4, dt + (this.lag || 0));
    this.lag = 0;
    const G = this.G;
    this.dt -= dt;
    if (this.da > 0) {
      if ((this.da -= dt) <= 0)
        for (const g of G)
          if (g.st === 'danse') {
            g.st = 'marche';
            g.t = rnd(2, 6);
            g.tg = null;
          }
    } else if (this.dt <= 0 && !nuit && s > 0.1) {
      this.dt = ecosysteme.si === 0 ? rnd(45, 80) : rnd(110, 180);
      const L = G.filter(g => g.st === 'marche' || g.st === 'fouille');
      if (L.length > 2 && !Planete.pleut(c)) {
        this.da = 15;
        for (const g of L) {
          g.st = 'danse';
          g.t0 = rnd(0, 6);
        }
        if (pres) {
          this.noter('tbdanse', L[0].p);
          Sons.voix('grue', L[0].p, '', 0.7);
        }
      }
    }
    for (const g of G) {
      g.t -= dt;
      g.moving = 0;
      if (froid && g.st !== 'loin' && g.st !== 'part') {
        g.st = 'part';
        g.h1 = Sphere.decalerVers(g.p, _tb1.copy(directionDuSoleil).cross(Y0), 0.3);
        if (!g.id && pres) this.noter('tbpart', g.p);
      } else if (g.st === 'part') {
        g.y += dt * 0.5;
        _tb1.copy(g.h1).addScaledVector(g.p, -g.p.dot(g.h1)).normalize();
        g.head.lerp(_tb1, dt).normalize();
        g.p.addScaledVector(g.head, dt * 0.035).normalize();
        if (g.y > 3.4) g.st = 'loin';
      } else if (g.st === 'loin') {
        if (!froid) {
          g.st = 'vient';
          g.y = 3.4;
          g.to = this.lieu();
          g.p.copy(Sphere.decaler(g.to, 0.26, 2 + g.id * 0.12, new V3()));
          if (!g.id && pres) this.noter('tbrevient', this.c);
        }
      } else if (g.st === 'vient') {
        const d = Sphere.distance(g.p, g.to);
        g.y = Math.max(0, Math.min(g.y, d * 13));
        betes.tournerVers(g, g.to, dt * 3);
        if (d < 0.003) {
          g.st = 'marche';
          g.y = 0;
          g.t = 2;
          g.tg = null;
        } else {
          _tb1.copy(g.to).addScaledVector(g.p, -g.p.dot(g.to)).normalize();
          g.p.addScaledVector(_tb1, Math.min(d, dt * 0.035)).normalize();
        }
      } else if (g.st === 'danse') {
        const v = G.find(o => o !== g && o.st === 'danse');
        if (v) betes.tournerVers(g, v.p, dt * 3);
      } else if (nuit) {
        if (g.st !== 'dort') {
          if (!g.lit) {
            const o = this.O[0];
            g.lit = Sphere.decaler(o.p, Math.max(o.r * 0.62, 0.032), g.id * 1.25 + 1, new V3());
            g.st = 'marche';
          }
          if (Animal.allerA(g, g.lit, 0.014, dt, 3, tbOk) || Sphere.distance(g.p, g.lit) < 0.004) {
            g.st = 'dort';
            if (!g.id && pres) this.noter('tbdort', g.p);
          }
        }
      } else if (g.st === 'dort') {
        g.st = 'marche';
        g.lit = null;
        g.t = 3;
        g.tg = null;
      } else if (g.st === 'fouille') {
        if (g.t <= 0) {
          g.st = 'marche';
          g.tg = null;
          g.t = rnd(6, 14);
        }
      } else {
        if (!g.tg) g.tg = g.pe ? Sphere.decaler(G[0].p, 0.036, rnd(0, TAU), new V3()) : this.lieu();
        if (Animal.allerA(g, g.tg, g.pe ? 0.013 : 0.0095, dt, 3, tbOk) || g.t <= 0 || g.bl > 2) {
          g.bl = 0;
          g.st = 'fouille';
          g.t = rnd(3, 8);
        }
      }
      if (g.moving) g.pas += dt * 7;
    }
    if (g0Pluie(c)) return this.vivreVoit(dt, pres); /* les libellules : du sur-place, puis un trait */
    const bon = (!nuit && !froid && ecosysteme.si !== 0) || (ecosysteme.si === 0 && ecosysteme.f > 0.4 && !nuit);
    this.bon = bon;
    for (const b of this.B) {
      b.t -= dt;
      if (!bon) continue;
      if (b.st === 'plane') {
        if (b.t <= 0) {
          const r = Math.random();
          b.o = r < 0.2 ? pick(this.O) : b.o;
          if (r > 0.65 && this.S.length) {
            const s = Sphere.plusProche(this.S, b.p, 0.04, () => 1);
            b.tg = s ? s.p : null;
            b.ta = 0.1;
            b.st = 'pose?';
          } else {
            b.st = 'file';
            b.ta = rnd(0.05, 0.17);
          }
          b.tg = b.tg && b.st === 'pose?' ? b.tg : Sphere.decaler(b.o.p, b.o.r * rnd(0.2, 1.3), rnd(0, TAU), new V3());
          b.t = 3;
        }
      } else if (b.st === 'pose') {
        if (b.t <= 0) {
          b.st = 'plane';
          b.t = 0.2;
        }
      } else {
        const d = Sphere.distance(b.p, b.tg);
        betes.tournerVers(b, b.tg, dt * 14);
        _tb1.copy(b.tg).addScaledVector(b.p, -b.p.dot(b.tg)).normalize();
        b.p.addScaledVector(_tb1, Math.min(d, dt * (0.012 + d * 5))).normalize();
        b.a += (b.ta - b.a) * Math.min(1, dt * 5);
        if (d < 0.0012 || b.t <= 0) {
          b.st = b.st === 'pose?' ? 'pose' : 'plane';
          b.t = b.st === 'pose' ? rnd(4, 9) : rnd(0.4, 1.8);
        }
      }
    }
    /* la mouche et la droséra */
    for (const f of this.F) {
      f.t -= dt;
      if (f.st === 'vole') {
        if (!bon) continue;
        if (!f.D && f.t <= 0) {
          f.D = pick(this.D.filter(d => !d.fe));
          f.i = Math.floor(rnd(0, 5));
          f.t = 9;
        }
        const o = f.D || this;
        const g = o.p || o.c;
        _tb2.copy(Sphere.decaler(g, f.D ? 0.0022 * clamp(f.t, 0, 4) : 0.03, now0() * 1.7 + f.ph, _tb1));
        f.p.lerp(_tb2, Math.min(1, dt * 1.6)).normalize();
        f.a += ((f.D ? 0.012 + 0.012 * clamp(f.t, 0, 5) : 0.07) - f.a) * Math.min(1, dt * 2);
        if (f.D && f.t <= 0) {
          f.st = 'colle';
          f.t = 26;
          f.D.fe = 1;
          f.D.i = f.i;
          if (Regard.estAutour(f.p, 0.1) && positionDeVue.d < 14.5) this.noter('tbdrosera', f.D.p);
        }
      } else if (f.st === 'colle') {
        f.D.k = Math.min(1, f.D.k + dt / 11);
        if (f.t <= 0) {
          f.st = 'fini';
          f.t = 40;
        }
      } else {
        f.D.k = Math.max(0, f.D.k - dt / 24);
        if (f.t <= 0) {
          f.D.fe = 0;
          f.D = null;
          f.st = 'vole';
          f.t = rnd(6, 20);
          f.p.copy(Sphere.decaler(c, 0.05, f.ph, _tb1));
        }
      }
    }
    this.vivreVoit(dt, pres);
  }

  dessiner(rdt, now) {
    for (const m of tbAll) m.count = 0;
    const vc = contemplation.vc,
      vu = this.on && Regard.estAutour(this.c, 0.95) && !(plongee.on && plongee.k > 0.95);
    tbSol.visible = tbEau.visible = !!vu;
    if (!vu) {
      for (const s of [...tbBru, ...tbFf]) s.visible = false;
      return;
    }
    this.teinter();
    const s = this.c.dot(directionDuSoleil),
      jour = clamp((s + 0.12) / 0.3, 0, 1),
      sn = clamp(ecosysteme.snow * (1 - climats.emprise(this.c)), 0, 1),
      gel = Planete.estGelee(this.c) || sn > 0.55,
      pr = Regard.estAutour(this.c, 0.45) && Dessin.presence(17);
    tbEau.material.color.setScalar(0.4 + 0.75 * jour).lerp(_tbK.set('#dcecf4'), gel ? 0.75 : 0);
    for (const o of this.M) {
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.008, 1.15 * o.s);
      Dessin.ajouter(tbMou, _zM, _tbK.set(o.c).lerp(_am0.set('#f2f7fb'), sn * 0.75));
    }
    if (!Dessin.auLoin(21))
      for (const o of this.S) {
        Dessin.repereEn(
          o.p,
          Dessin.tourDeFace(o.p, o.h),
          Planete.rayonDuSol(o.p) + 0.004,
          o.s,
          0.07 * leVent * Math.sin(now * 1.6 + o.f),
          0.08 * leVent * Math.sin(now * 1.2 + o.f)
        );
        Dessin.ajouter(tbCar, _zM, _tbK.set(ecosysteme.si === 2 ? '#ffd090' : ecosysteme.si === 3 ? '#e8d8c0' : '#ffffff'));
      }
    const lk = ecosysteme.si === 0 ? clamp((ecosysteme.f - 0.35) * 4, 0, 1) : ecosysteme.si === 1 ? clamp((1 - ecosysteme.f) * 4, 0, 1) : 0;
    if (lk > 0.02 && !Dessin.auLoin(21))
      for (const o of this.L) {
        Dessin.repereEn(
          o.p,
          Dessin.tourDeFace(o.p, o.h),
          Planete.rayonDuSol(o.p) + 0.004,
          1.15 * o.s * lk,
          0.12 * leVent * Math.sin(now * 1.9 + o.f),
          0.12 * leVent * Math.sin(now * 1.5 + o.f)
        );
        Dessin.ajouter(tbLin, _zM);
      }
    Dessin.fondu = pr || 1;
    if (pr && ecosysteme.si < 3) {
      for (const o of this.D) {
        Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.009, 1.35 * o.s);
        _tbA.copy(_zM);
        Dessin.ajouter(tbRos, _tbA);
        for (let i = 0; i < 5; i++) {
          const k = i === o.i ? o.k : 0;
          Dessin.attacher(_tbB, _tbA, 0, 0.002, 0, -0.32 - 1.25 * k, i * 1.257 + 0.3, 0);
          Dessin.ajouter(tbFeu, _tbB);
        }
      }
      for (const o of this.P) {
        Dessin.repereEn(
          o.p,
          Dessin.tourDeFace(o.p, o.h),
          Planete.rayonDuSol(o.p) + 0.006,
          1.2 * o.s,
          0.03 * leVent * Math.sin(now * 1.3 + o.p.x * 40)
        );
        Dessin.ajouter(tbSar, _zM);
      }
      if (this.bon || this.F.some(f => f.st === 'colle'))
        for (const f of this.F) {
          if (f.st === 'fini' || (f.st === 'vole' && !this.bon)) continue;
          if (f.st === 'colle') {
            const o = f.D;
            Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.009, 1.35 * o.s);
            _tbA.copy(_zM);
            Dessin.attacher(_tbB, _tbA, 0, 0.002, 0, -0.32 - 1.25 * o.k, f.i * 1.257 + 0.3, 0);
            Dessin.attacher(_tbC, _tbB, 0, 0.009, 0.029, 0, 0.6 * Math.sin(now * 21) * clamp((f.t - 14) / 8, 0, 1), 0);
            Dessin.ajouter(tbMch, _tbC);
          } else {
            _tb1.copy(nordDeLaVue);
            Dessin.repereEn(
              f.p,
              Dessin.tourDeFace(f.p, randT0(f.p)),
              Planete.rayonDuSol(f.p) + f.a + 0.01 * Math.sin(now * 5 + f.ph),
              1.2,
              0,
              0,
              now * 2 + f.ph
            );
            Dessin.ajouter(tbMch, _zM);
          }
        }
    }
    Dessin.fondu = 1;
    for (const g of this.G) {
      if (g.st === 'loin' || g.p.dot(vc) < 0.3) continue;
      if (!g.vp) g.vp = g.p.clone();
      else Dessin.suivreLeSol(g.vp, g.p, Math.min(1, rdt * 9));
      g.danserEtSePoser(rdt, now);
    }
    if (this.bon && !g0Pluie(this.c) && !Dessin.auLoin(19))
      for (const b of this.B) {
        if (!b.vp || b.vp.dot(b.p) < 0.999) b.vp = b.p.clone();
        else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 14));
        const ps = b.st === 'pose',
          y = Math.max(Planete.rayonDuSol(b.vp), R) + b.a + (ps ? 0.012 * leVent * Math.sin(now * 1.6) : 0.008 * Math.sin(now * 4 + b.ph));
        Dessin.repereEn(b.vp, Dessin.tourDeFace(b.vp, b.head), y, 1.15, ps ? 0.1 : -0.05);
        _tbA.copy(_zM);
        Dessin.ajouter(tbLib, _tbA, _tbK.set(b.ph > 5 ? '#ffffff' : '#ffc890'));
        Dessin.attacher(_tbB, _tbA, 0, 0, 0, 0, 0, ps ? 0 : 0.4 * Math.sin(now * 74 + b.ph));
        Dessin.ajouter(tbLia, _tbB);
      }
    /* la brume du matin, et les nuits d'automne */
    const kb =
      (g0Pluie(this.c) ? 0.2 : 1) *
      clamp(1 - Math.abs(s - 0.04) / 0.3, 0, 1) *
      (ecosysteme.si === 2 ? 1.1 : ecosysteme.si === 1 ? 0.7 : 0.9) *
      clamp((23 - positionDeVue.d) / 5, 0, 1);
    this.kb = (this.kb || 0) + (kb - (this.kb || 0)) * Math.min(1, rdt * 0.8);
    tbBru.forEach((b, i) => {
      const w = this.W[i];
      b.visible = !!w && this.kb > 0.02 && w.p.dot(vc) > 0.5;
      if (!b.visible) return;
      Sphere.decaler(w.p, 0.02 * Math.sin(now * 0.07 + w.f), now * 0.05 + w.f, _tb1);
      b.position.copy(_tb1).multiplyScalar(Planete.rayonDuSol(_tb1) + 0.07 + 0.02 * Math.sin(now * 0.2 + w.f));
      b.scale.set(1.15 * w.s, 0.3 * w.s, 1);
      b.material.opacity =
        0.5 * Math.min(1, this.kb) * (0.7 + 0.3 * Math.sin(now * 0.23 + w.f)) * clamp((positionDeVue.d - R - 1) / 1.4, 0.25, 1);
      b.material.color.setHex(0xffffff).lerp(_tbK.set('#8a9ac8'), 1 - jour);
    });
    /* les feux follets : le marais qui respire */
    const kf = clamp((-0.12 - s) / 0.15, 0, 1) * (ecosysteme.si === 3 ? 0 : ecosysteme.si === 0 ? 0.5 : 1) * (g0Pluie(this.c) ? 0 : 1);
    this.kf = (this.kf || 0) + (kf - (this.kf || 0)) * Math.min(1, rdt * 0.5);
    tbFf.forEach((f, i) => {
      const o = this.O[i % Math.max(1, this.O.length)],
        u = (now * 0.045 + i * 0.37) % 1,
        v = Math.sin(Math.PI * u);
      f.visible = !!o && this.kf * v > 0.03 && o.p.dot(vc) > 0.5;
      if (!f.visible) return;
      Sphere.decaler(o.p, o.r * (0.5 + 0.7 * u), i * 2 + Math.floor(now * 0.045 + i * 0.37) * 1.9 + 0.6 * Math.sin(now * 0.4 + i), _tb1);
      f.position.copy(_tb1).multiplyScalar(Planete.rayonDuSol(_tb1) + 0.04 + 0.12 * u);
      f.scale.setScalar(0.2 + 0.07 * Math.sin(now * 3.1 + i) * v);
      f.material.opacity = 0.75 * this.kf * v * (0.75 + 0.25 * Math.sin(now * 5.3 + i * 2));
    });
    for (const m of tbAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play || positionDeVue.d > 20) return;
    for (const g of this.G)
      if (g.st !== 'loin')
        L.push({
          k: 'grue',
          p: g.p,
          o: g,
          t: g.pe
            ? 'Le jeune gruon suit de près'
            : {
                danse: 'Les grues dansent. Une salue, l’autre saute',
                dort: 'Elle dort debout, un pied dans l’eau',
                fouille: 'La grue fouille la mousse',
                part: 'Les grues partent vers le sud',
                vient: 'Les grues reviennent'
              }[g.st] || 'Une grue, à longs pas'
        });
    if (positionDeVue.d < 14.5) {
      for (const d of this.D)
        L.push({
          k: 'drosera',
          p: d.p,
          t: d.fe ? 'La feuille se referme, sans se presser' : 'Un droséra : ce n’est pas de la rosée, c’est de la colle'
        });
      for (const d of this.P) L.push({ k: 'sarracenie', p: d.p, t: 'Une sarracénie. Le couvercle ne ferme jamais, c’est inutile' });
      if (this.bon) for (const b of this.B) L.push({ k: 'libellule', p: b.p, t: 'Une libellule rouge, immobile à toute vitesse' });
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const g = this.G[0];
    L.push({ k: 'tourbiere', p: this.c, d: 13.6, w: this.kb > 0.4 ? 22 : 7 });
    if (this.da > 4) L.push({ k: 'grue', p: g.p, d: 12.4, w: 45 });
  }

  entrer(q, k = 1) {
    return this.on && Sphere.distance(q, this.c) < this.r * k;
  }

  orientation(q) {
    return this.O.find(o => Sphere.distance(o.p, q) < o.r * 1.02);
  }

  estLibre(q, m = 0) {
    return !this.O.some(o => Sphere.distance(o.p, q) < o.r + m);
  }

  /* la tourbière arrive après les lisières : elle y prend sa place, et le pré s'éclaircit autour */
  lisiere() {
    if (!lisieres.on) return;
    const lo = q => Sphere.distance(q, this.c) > this.r * 0.98;
    lisieres.M = liLieux();
    lisieres.L = lisieres.L.filter(o => lo(o.p));
    lisieres.V = lisieres.V.filter(o => lo(o.p));
    lisieres.B = lisieres.B.filter(b => lo(b.v.p));
    lisieres.sz = -1;
    refresh();
  }

  teinter() {
    const sn = clamp(ecosysteme.snow * (1 - climats.emprise(this.c)), 0, 1),
      cl = ecosysteme.si * 10 + Math.round(sn * 6);
    if (cl === this.sn) return;
    this.sn = cl;
    const C = tbSol.geometry.attributes.color,
      a = [
        ['#86a848', '#a8b850', '#b8784a'],
        ['#7a9e48', '#a4a84a', '#b86048'],
        ['#a89a48', '#c08a48', '#a8483e'],
        ['#8a8a58', '#a08a5a', '#8a5a4a']
      ][ecosysteme.si].map(c => new THREE.Color(c)),
      b = new THREE.Color('#f2f7fb');
    tbQ.forEach(([q, r], i) => {
      const u = 0.5 + 0.5 * Math.sin(q.x * 71 + q.y * 53) * Math.sin(q.z * 67 + 1),
        w = clamp(Math.sin(q.x * 39 - q.z * 47 + 2) * 1.6 - 0.5, 0, 1);
      _tbK
        .copy(a[0])
        .lerp(a[1], u)
        .lerp(a[2], w * 0.75)
        .lerp(b, sn * (0.7 + 0.2 * u));
      C.setXYZ(i, _tbK.r, _tbK.g, _tbK.b);
    });
    C.needsUpdate = true;
  }

  lieu() {
    for (let i = 0; i < 30; i++) {
      const q = Sphere.decaler(this.c, this.r * 0.8 * Math.sqrt(Math.random()), rnd(0, TAU), new V3());
      if (tbOk(q) && !this.G.some(g => Sphere.distance(g.p, q) < 0.014) && !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.02))
        return q;
    }
    return this.c.clone();
  }

  vivreVoit(dt, pres) {
    if ((this.vt -= dt) > 0 || !pres || positionDeVue.d > 16) return;
    this.vt = 1.2;
    const p = Regard.estAutour(this.c, 0.13);
    if (!p) return;
    Carnet.inscrire('tourbiere');
    if (this.G.some(g => g.st !== 'loin')) Carnet.inscrire('grue');
    if (positionDeVue.d < 14) {
      Carnet.inscrire('drosera');
      Carnet.inscrire('sarracenie');
      if (this.L.length && ecosysteme.si < 2) Carnet.inscrire('linaigrette');
    }
    if (this.kb > 0.5 && !this.vb) {
      this.vb = 1;
      this.noter('tbbrume', this.c);
    }
    if (this.kb < 0.1) this.vb = 0;
    if (this.kf > 0.5 && !this.vf) {
      this.vf = 1;
      this.noter('tbfollet', this.c);
    }
    if (this.kf < 0.1) this.vf = 0;
  }
}
const tourbiere = new Tourbiere();
