/* ================= v199 : le marais et la tourbière =================
   Un creux où l'eau ne part jamais. Des coussins de sphaigne, des mares noires, des linaigrettes ; la brume y dort le matin, les grues y dansent au printemps.
   Les plantes y sont si mal nourries qu'elles ont appris à attraper les mouches. Dessous, rien ne pourrit : la tourbe garde tout. */
class Grue extends Animal {
  /* debout, elle marche à longs pas ; elle danse en saluant, puis saute ailes ouvertes */
  danserEtSePoser(rdt, now) {
    const vole = this.y > 0.02 || this.st === 'part' || this.st === 'vient',
      da = this.st === 'danse',
      T = da ? (now * 0.62 + this.t0) % 3 : 0,
      dort = this.st === 'dort';
    let pi = 0,
      ai = 0,
      sa = 0,
      co = 0,
      ro = 0;
    if (vole) {
      pi = 0.1;
      ai = 1;
      co = 1.25;
    } else if (da) {
      if (T < 1) {
        pi = 0.55 * Math.sin(Math.PI * T);
        co = 0.9 * Math.sin(Math.PI * T);
        ai = 0.35 * Math.sin(Math.PI * T);
      } else if (T < 2) {
        const u = T - 1;
        sa = 0.085 * Math.abs(Math.sin(TAU * u));
        ai = 1;
        pi = -0.3 * Math.sin(Math.PI * u);
        co = -0.25;
      } else {
        ro = 1;
        ai = 0.6 * Math.sin(Math.PI * (T - 2));
        co = -0.55 * Math.sin(Math.PI * (T - 2));
      }
    } else if (this.st === 'fouille') {
      const u = Math.sin(now * 0.9 + this.ph);
      pi = 0.42;
      co = 1.5 + 0.28 * clamp(u * 3, -1, 1);
    } else if (dort) {
      co = -0.3;
      pi = -0.05;
    } else co = 0.06 * Math.sin(now * 3.5);
    const L = (k, v, r) => (this[k] = (this[k] || 0) + (v - (this[k] || 0)) * Math.min(1, rdt * r));
    L('pi', pi, 6);
    L('ai', ai, 7);
    L('co', co, 5);
    L('wl', vole ? 1 : 0, 3);
    const S = 2.5 * this.sc,
      mare = tourbiere.orientation(this.vp),
      y0 = (mare ? mare.y - 0.022 : Planete.rayonDuSol(this.vp) + 0.004) + 0.081 * S * (1 - 0.06 * (dort ? 1 : 0)) + sa * S;
    this.vy = vole ? Planete.rayonDuSol(this.vp) + 0.08 + this.y : y0;
    if (ro) this.tr = (this.tr || 0) + rdt * 2.4;
    else this.tr = 0;
    Dessin.repereEn(this.vp, Dessin.tourDeFace(this.vp, rvCap(this, rdt * 5)), this.vy, S, 0, 0, this.tr || 0);
    _tbA.copy(_zM);
    Dessin.attacher(_tbB, _tbA, 0, 0, 0, this.pi, 0, 0.03 * Math.sin(now * 1.3 + this.ph));
    const c = this.pe ? _tbK.set('#f0c89a') : _tbK.set('#ffffff');
    Dessin.ajouter(tbCor, _tbB, c);
    Dessin.attacher(
      _tbC,
      _tbB,
      0,
      0.012,
      0.036,
      this.co - this.pi * 0.55,
      dort ? 2.7 : this.st === 'marche' || this.st === 'fouille' ? 0.35 * Math.sin(now * 0.5 + this.ph) : 0,
      0
    );
    Dessin.ajouter(tbCou, _tbC, c);
    for (const k of [0, 1]) {
      const x = k ? 0.011 : -0.011,
        f = this.pas + k * Math.PI,
        a = this.moving && !vole ? 0.5 * Math.sin(f) : 0,
        pl = this.moving && !vole ? 0.8 * Math.max(0, Math.cos(f)) : dort && k ? 1.9 : 0,
        cu = lerp(a - pl * 0.55, 1.5, this.wl);
      Dessin.attacher(_tbB, _tbA, x, -0.004, -0.004, cu, 0, 0);
      Dessin.ajouter(tbCui, _tbB);
      Dessin.attacher(_tbC, _tbB, 0, -0.04, 0, lerp(pl, 0, this.wl), 0, 0);
      Dessin.ajouter(tbTib, _tbC);
    }
    if (this.ai > 0.03)
      for (const k of [1, -1]) {
        const f = vole ? 0.5 * Math.sin(now * 5.4 + this.ph) : da && T > 1 && T < 2 ? 0.35 + 0.5 * Math.sin(now * 9) : 0.5;
        Dessin.attacher(_tbB, _tbA, k * 0.014, 0.016, 0.004, this.pi * 0.4, k > 0 ? 0 : Math.PI, f);
        _tbB.scale(_tb1.set(0.42 + 0.28 * this.ai, 1, 1).multiplyScalar(this.ai));
        Dessin.ajouter(tbAil, _tbB, c);
      }
  }
}
class LibelluleDeTourbiere extends Animal {}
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

  vivre(dt) {
    if (!this.on || relief.play || !enContemplation()) return;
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
          this.noterVu('tbdanse', L[0].p);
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
        if (!g.id && pres) this.noterVu('tbpart', g.p);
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
          if (!g.id && pres) this.noterVu('tbrevient', this.c);
        }
      } else if (g.st === 'vient') {
        const d = Sphere.distance(g.p, g.to);
        g.y = Math.max(0, Math.min(g.y, d * 13));
        z2Turn(g, g.to, dt * 3);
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
        if (v) z2Turn(g, v.p, dt * 3);
      } else if (nuit) {
        if (g.st !== 'dort') {
          if (!g.lit) {
            const o = this.O[0];
            g.lit = Sphere.decaler(o.p, o.r * 0.62, g.id * 1.25 + 1, new V3());
            g.st = 'marche';
          }
          if (Animal.allerA(g, g.lit, 0.014, dt, 3, tbOk) || Sphere.distance(g.p, g.lit) < 0.004) {
            g.st = 'dort';
            if (!g.id && pres) this.noterVu('tbdort', g.p);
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
        if (!g.tg) g.tg = g.pe ? Sphere.decaler(G[0].p, 0.012, rnd(0, TAU), new V3()) : this.lieu();
        if (Animal.allerA(g, g.tg, g.pe ? 0.013 : 0.0095, dt, 3, tbOk) || g.t <= 0) {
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
        z2Turn(b, b.tg, dt * 14);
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
          if (Regard.estAutour(f.p, 0.1) && positionDeVue.d < 14.5) this.noterVu('tbdrosera', f.D.p);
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
      vu = this.on && enContemplation() && Regard.estAutour(this.c, 0.95) && !(plongee.on && plongee.k > 0.95);
    tbSol.visible = tbEau.visible = !!vu;
    if (!vu) {
      for (const s of [...tbBru, ...tbFf]) s.visible = false;
      return;
    }
    this.teinter();
    const s = this.c.dot(directionDuSoleil),
      jour = clamp((s + 0.12) / 0.3, 0, 1),
      sn = clamp(ecosysteme.snow * (1 - climats.aleatoire(this.c)), 0, 1),
      gel = Planete.estGelee(this.c) || sn > 0.55,
      pr = positionDeVue.d < 17 && Regard.estAutour(this.c, 0.45);
    tbEau.material.color.setScalar(0.4 + 0.75 * jour).lerp(_tbK.set('#dcecf4'), gel ? 0.75 : 0);
    for (const o of this.M) {
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.008, 1.15 * o.s);
      Dessin.ajouter(tbMou, _zM, _tbK.set(o.c).lerp(_am0.set('#f2f7fb'), sn * 0.75));
    }
    if (positionDeVue.d < 21)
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
    if (lk > 0.02 && positionDeVue.d < 21)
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
    for (const g of this.G) {
      if (g.st === 'loin' || g.p.dot(vc) < 0.3) continue;
      if (!g.vp) g.vp = g.p.clone();
      else Dessin.suivreLeSol(g.vp, g.p, Math.min(1, rdt * 9));
      g.danserEtSePoser(rdt, now);
    }
    if (this.bon && positionDeVue.d < 19 && !g0Pluie(this.c))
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
      clamp((23 - positionDeVue.d) / 5, 0, 1) *
      (sousLaTerre.on ? 0 : 1);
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
          t: d.fe ? 'La feuille se referme, sans se presser' : 'Une droséra : ce n’est pas de la rosée, c’est de la colle'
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

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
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
    const sn = clamp(ecosysteme.snow * (1 - climats.aleatoire(this.c)), 0, 1),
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
      this.noterVu('tbbrume', this.c);
    }
    if (this.kb < 0.1) this.vb = 0;
    if (this.kf > 0.5 && !this.vf) {
      this.vf = 1;
      this.noterVu('tbfollet', this.c);
    }
    if (this.kf < 0.1) this.vf = 0;
  }
}
const tourbiere = new Tourbiere();
const TBN = SUR_TELEPHONE ? { m: 90, s: 70, l: 46, d: 20, p: 9, b: 5, w: 4 } : { m: 150, s: 120, l: 80, d: 34, p: 13, b: 7, w: 5 },
  _tbA = new THREE.Matrix4(),
  _tbB = new THREE.Matrix4(),
  _tbC = new THREE.Matrix4(),
  _tb1 = new V3(),
  _tb2 = new V3(),
  _tbK = new THREE.Color();

const tbMou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 6), '#ffffff', Forme.place(0, 0, 0, 0.07, 0.044, 0.06)],
    [Forme.sphere(0.5, 8, 5), '#e8e8e0', Forme.place(0.03, -0.002, 0.014, 0.044, 0.036, 0.042)],
    [Forme.sphere(0.5, 8, 5), '#f4f4ec', Forme.place(-0.026, -0.002, -0.014, 0.042, 0.034, 0.046)]
  ]),
  TBN.m,
  0.004
);
const tbCar = Forme.enNombre(
  Forme.assembler(
    [-0.5, -0.25, 0, 0.22, 0.45].map((a, i) => [
      Forme.cone(0.0042, 0.085 - 0.008 * Math.abs(i - 2), 4),
      i % 2 ? '#8aa04a' : '#a4b058',
      Forme.place(a * 0.03, 0.038, 0.008 * (i % 2), 1, 1, 1, 0.1 * (i % 2 ? 1 : -1), 0, -a * 0.75)
    ])
  ),
  TBN.s
);
const tbLin = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.0016, 0.002, 0.07, 4), '#8a9a5a', Forme.place(0, 0.035, 0)],
    [Forme.sphere(0.5, 8, 6), '#fffef6', Forme.place(0, 0.077, 0, 0.021, 0.024, 0.021)],
    [Forme.cylindre(0.0016, 0.002, 0.056, 4), '#8a9a5a', Forme.place(0.016, 0.028, 0.006, 1, 1, 1, 0, 0, -0.2)],
    [Forme.sphere(0.5, 8, 6), '#fffdf0', Forme.place(0.022, 0.06, 0.006, 0.018, 0.02, 0.018)]
  ]),
  TBN.l
);
/* la droséra : une rosette, et des feuilles qui se referment */
const tbRos = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 7, 4), '#7a9a3a', Forme.place(0, 0.003, 0, 0.016, 0.008, 0.016)],
      [Forme.cylindre(0.0012, 0.0014, 0.05, 4), '#b8503a', Forme.place(0, 0.026, 0, 1, 1, 1, 0.08)],
      [Forme.sphere(0.5, 6, 4), '#fff4f4', Forme.place(0.001, 0.053, 0.004, 0.008, 0.008, 0.008)]
    ]),
    TBN.d
  ),
  tbFeu = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.024, 4), '#a8703a', Forme.place(0, 0.002, 0.013, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 4), '#d8483a', Forme.place(0, 0.003, 0.029, 0.014, 0.005, 0.015)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.5, 4, 3),
        '#ffd8e0',
        Forme.place(Math.cos(i * 1.05) * 0.0068, 0.0085, 0.029 + Math.sin(i * 1.05) * 0.007, 0.0036, 0.0036, 0.0036)
      ])
    ]),
    TBN.d * 5
  );
/* la sarracénie : des cornets rayés, un couvercle, et la pluie au fond */
const tbSar = Forme.enNombreAvecContour(
  Forme.assembler(
    [
      [0, 0.055, 0],
      [2.1, 0.044, 0.02],
      [4.2, 0.049, 0.019]
    ]
      .flatMap(([a, h, d], i) => {
        const x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        return [
          [Forme.cylindre(0.0125, 0.005, h, 8), i ? '#b85a4a' : '#a8483e', Forme.place(x, h / 2, z)],
          [Forme.cylindre(0.0145, 0.012, 0.004, 9), '#e0a070', Forme.place(x, h, z)],
          [Forme.cylindre(0.0105, 0.0105, 0.0022, 8), '#4a1c1c', Forme.place(x, h + 0.0016, z)],
          [Forme.sphere(0.5, 8, 5), '#cf6a50', Forme.place(x, h + 0.016, z - 0.0125, 0.029, 0.029, 0.007, -0.35)]
        ];
      })
      .concat([
        [Forme.cylindre(0.0014, 0.0018, 0.075, 4), '#7a8a4a', Forme.place(-0.016, 0.037, -0.012)],
        [Forme.sphere(0.5, 8, 5), '#d84a5a', Forme.place(-0.016, 0.074, -0.012, 0.022, 0.016, 0.022)]
      ])
  ),
  TBN.p,
  0.003
);
/* la grue : posée, elle a des jambes */
const tbCor = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.5, 10, 7), '#b8bec8', Forme.place(0, 0, 0, 0.046, 0.048, 0.088, 0.12)],
    [Forme.sphere(0.5, 8, 5), '#8a909c', Forme.place(0, 0.012, -0.018, 0.05, 0.036, 0.07, 0.1)],
    ...[
      [0, 0.001, -0.052, -0.55],
      [0.01, -0.004, -0.05, -0.75],
      [-0.01, -0.004, -0.05, -0.75],
      [0, -0.012, -0.05, -0.95]
    ].map(([x, y, z, a]) => [Forme.sphere(0.5, 6, 4), '#4a4e5a', Forme.place(x, y, z, 0.016, 0.014, 0.056, a)])
  ]),
  7,
  0.004
);
const tbCou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0085, 0.013, 0.05, 7), '#8a909c', Forme.place(0, 0.02, 0.006, 1, 1, 1, 0.28)],
    [Forme.cylindre(0.0068, 0.0085, 0.044, 7), '#4a4e5a', Forme.place(0, 0.062, 0.013, 1, 1, 1, 0.08)],
    [Forme.sphere(0.5, 8, 6), '#4a4e5a', Forme.place(0, 0.09, 0.018, 0.021, 0.021, 0.027)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#f6f6f2', Forme.place(-0.0085, 0.088, 0.012, 0.006, 0.012, 0.022)],
    [Forme.sphere(0.5, 6, 4), '#d8433a', Forme.place(0, 0.1, 0.017, 0.014, 0.006, 0.015)],
    [Forme.cone(0.0042, 0.036, 6), '#8a7a5a', Forme.place(0, 0.087, 0.046, 1, 1, 1, Math.PI / 2 + 0.05)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)],
    [Forme.sphere(0.5, 5, 4), '#14141a', Forme.place(-0.0096, 0.092, 0.021, 0.004, 0.005, 0.005)]
  ]),
  7,
  0.0035
);
const tbCui = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0044, 0.0034, 0.04, 5), '#4a4a50', Forme.place(0, -0.02, 0)],
      [Forme.sphere(0.5, 5, 4), '#3a3a40', Forme.place(0, -0.04, 0, 0.009, 0.009, 0.009)]
    ]),
    14
  ),
  tbTib = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.003, 0.0026, 0.042, 5), '#3a3a40', Forme.place(0, -0.021, 0)],
      [Forme.boite(0.0036, 0.003, 0.02), '#3a3a40', Forme.place(0, -0.041, 0.006)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(0.005, -0.041, 0.005, 1, 1, 1, 0, 0.5)],
      [Forme.boite(0.0032, 0.003, 0.017), '#3a3a40', Forme.place(-0.005, -0.041, 0.005, 1, 1, 1, 0, -0.5)]
    ]),
    14
  ),
  tbAil = Forme.enNombre(amAil.geometry, 14);
const tbLib = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.005, 0.0032, 0.088, 6), '#c8402a', Forme.place(0, 0, -0.04, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.5, 7, 5), '#8a3022', Forme.place(0, 0.001, 0.01, 0.022, 0.022, 0.03)],
      [Forme.sphere(0.5, 7, 5), '#5a241c', Forme.place(0, 0.003, 0.029, 0.02, 0.017, 0.016)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(0.008, 0.008, 0.031, 0.012, 0.012, 0.012)],
      [Forme.sphere(0.5, 5, 4), '#f0c070', Forme.place(-0.008, 0.008, 0.031, 0.012, 0.012, 0.012)]
    ]),
    TBN.b,
    0.0025
  ),
  tbLia = Forme.enNombre(rvWing.geometry, TBN.b, rvWing.material);
const tbMch = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.5, 6, 4), '#23252c', Forme.place(0, 0, 0, 0.008, 0.007, 0.012)],
    [Forme.sphere(0.5, 5, 3), '#dff0ff', Forme.place(0.006, 0.004, -0.003, 0.011, 0.0014, 0.007)],
    [Forme.sphere(0.5, 5, 3), '#dff0ff', Forme.place(-0.006, 0.004, -0.003, 0.011, 0.0014, 0.007)]
  ]),
  3
);
const tbAll = [tbMou, tbCar, tbLin, tbRos, tbFeu, tbSar, tbCor, tbCou, tbCui, tbTib, tbAil, tbLib, tbLia, tbMch];
for (const m of tbAll) if (!Z2M.includes(m)) Z2M.push(m);
/* le sol : un tapis de mousses, et des mares sombres */
class SolDeTourbiere {
  a = 44;
  r = [0, 0.16, 0.32, 0.48, 0.62, 0.75, 0.86, 0.95, 1.03];

  maillageDuSol() {
    const pt = (i, j) => {
      const a = ((j % this.a) / this.a) * TAU;
      return Sphere.decaler(tourbiere.c, Math.max(1e-5, this.r[i] * tourbiere.r * tbBord(a)), a, new V3());
    };
    tbQ = [];
    const A = tbSol.geometry.attributes;
    let n = 0;
    const pose = (i, j) => {
      const q = pt(i, j),
        b = this.r[i] > 1 ? -0.02 : this.r[i] > 0.9 ? 0.003 : 0.008,
        r = Math.max(Planete.rayonDuSol(q), R + 0.004) + b;
      A.position.setXYZ(n, q.x * r, q.y * r, q.z * r);
      A.normal.setXYZ(n, q.x, q.y, q.z);
      tbQ.push([q, this.r[i]]);
      n++;
    };
    for (let i = 0; i < this.r.length - 1; i++)
      for (let j = 0; j < this.a; j++) {
        if (i) {
          pose(i, j);
          pose(i + 1, j);
          pose(i, j + 1);
        }
        pose(i, j + 1);
        pose(i + 1, j);
        pose(i + 1, j + 1);
      }
    tbSol.geometry.setDrawRange(0, n);
    for (const k in A) A[k].needsUpdate = true;
    const W = tbEau.geometry.attributes;
    n = 0;
    for (const o of tourbiere.O) {
      let r = 0;
      for (let j = 0; j < 9; j++) r = Math.max(r, Planete.rayonDuSol(Sphere.decaler(o.p, j ? o.r : 0, j * 0.8, _tb1)));
      o.y = r + 0.009;
      const v = j => {
        const a = (j / 18) * TAU;
        return Sphere.decaler(o.p, o.r * (1 + 0.12 * Math.sin(a * 2 + o.f) + 0.08 * Math.sin(a * 3 + o.f * 2)), a, new V3());
      };
      for (let j = 0; j < 18; j++)
        for (const [q, c] of [
          [o.p, 1],
          [v(j), 0],
          [v(j + 1), 0]
        ]) {
          W.position.setXYZ(n, q.x * o.y, q.y * o.y, q.z * o.y);
          W.normal.setXYZ(n, q.x, q.y, q.z);
          _tbK.set(c ? '#3c5058' : '#6a7c74');
          W.color.setXYZ(n++, _tbK.r, _tbK.g, _tbK.b);
        }
    }
    tbEau.geometry.setDrawRange(0, n);
    for (const k in W) W[k].needsUpdate = true;
    tourbiere.sn = -1;
  }
}
const solDeTourbiere = new SolDeTourbiere();
const tbGeo = n => {
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  },
  tbSol = new THREE.Mesh(tbGeo(solDeTourbiere.a * 48), Forme.matiere(1)),
  TBO = 8,
  tbEau = new THREE.Mesh(tbGeo(TBO * 18 * 3), new THREE.MeshBasicMaterial({ vertexColors: true }));
for (const m of [tbSol, tbEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
let tbQ = [];
const tbBruT = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const x = c.getContext('2d');
  x.scale(1, 0.5);
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,.85)');
  g.addColorStop(0.5, 'rgba(255,255,255,.36)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
const tbBru = Array.from({ length: SUR_TELEPHONE ? 7 : 11 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tbBruT, transparent: true, opacity: 0, depthWrite: false }));
    s.visible = false;
    scene.add(s);
    return s;
  }),
  tbFf = Array.from({ length: TBN.w }, () => {
    const s = glowSprite('#a8dcff');
    if (!s.parent) scene.add(s);
    s.visible = false;
    return s;
  });
const tbBord = a => 1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2.2);
const tbOk = q => tourbiere.entrer(q, 0.95) && Planete.altitude(q) > NIVEAU_DES_TERRES;

/* ---------- la vie ---------- */

const g0Pluie = c => Planete.pleut(c),
  now0 = () => souffleVivant.value,
  Y0 = new V3(0, 1, 0);

/* ---------- l'image ---------- */

tourbiere.brancher();
/* ---------- la tourbe, en coupe ---------- */
SSX.tourbe = { c: ['#7a6a3a', '#54422a', '#3a2c1e', '#8e8a7c'], y: [0.3, 0.95, 1.6], tr: ['#1c1612', '#2a201a'] };
SSE.tourbe = 'uttourbe';
const tbVase = x => {
  const u = Math.abs(x + 0.1) / 0.62;
  return u < 1 ? 0.42 * Math.sqrt(1 - u * u) + 0.03 * Math.sin(x * 14) : 0;
};
function tbPeint(P, g, n) {
  /* les couches de mousse, année après année */ for (let i = 0; i < 34; i++) {
    const y = 0.3 + i * 0.037;
    g.strokeStyle = i % 3 ? '#2a1e1440' : '#a08a5040';
    g.lineWidth = 0.005;
    g.beginPath();
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.08)
      g.lineTo(x, y + 0.02 * Math.sin(x * 2.4 + i * 0.5) + tbVase(x) * 0.2 * Math.exp(-i * 0.12));
    g.stroke();
  }
  g.strokeStyle = '#c0a86070';
  for (let i = 0; i < 150; i++) {
    const x = n(-largeurDuDessous, largeurDuDessous),
      y = n(0.1, 1.5),
      a = n(-0.4, 0.4),
      l = n(0.015, 0.05);
    g.lineWidth = n(0.002, 0.005);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  /* un chêne tombé il y a cinq mille ans, encore entier */ {
    const y = P.ty,
      br = (x, y, X, Y, w) => {
        for (const [q, c] of [
          [w + 0.02, ENCRE],
          [w, '#2e2622'],
          [w * 0.4, '#463a32']
        ]) {
          g.strokeStyle = c;
          g.lineWidth = q;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + 0.03, X, Y);
          g.stroke();
        }
      };
    br(-0.2, y, -0.42, y - 0.19, 0.035);
    br(0.25, y + 0.03, 0.5, y - 0.13, 0.03);
    br(0.5, y + 0.03, 0.72, y + 0.15, 0.025);
    br(-1.02, y + 0.02, 0.98, y + 0.06, 0.13);
    br(-1.02, y + 0.02, -1.22, y - 0.12, 0.04);
    br(-1.02, y + 0.02, -1.24, y + 0.13, 0.04);
  }
  /* la mare */ g.beginPath();
  g.moveTo(-0.74, -0.1);
  for (let x = -0.74; x <= 0.54; x += 0.03) g.lineTo(x, Math.max(sousLaTerre.sol(x) - 0.01, tbVase(x)));
  g.lineTo(0.54, -0.1);
  g.closePath();
  ssEnc(g, '#5a4a34', 0.012);
  g.save();
  g.clip();
  const G = g.createLinearGradient(0, 0, 0, 0.45);
  G.addColorStop(0, '#8a9a70');
  G.addColorStop(1, '#4a3a26');
  g.fillStyle = G;
  g.fillRect(-0.8, 0.02, 1.4, 0.5);
  g.restore();
}
function tbHaut(P, g, n) {
  for (let i = 0; i < 40; i++) {
    const x = n(-largeurDuDessous, largeurDuDessous);
    if (x > -0.76 && x < 0.56) continue;
    const s = n(0.03, 0.06);
    g.beginPath();
    g.ellipse(x, sousLaTerre.sol(x) - s * 0.3, s, s * 0.62, 0, 0, TAU);
    ssEnc(g, ['#a8c058', '#c8b44c', '#d0684a', '#b84a48'][i % 4], 0.006);
  }
  for (let i = 0; i < 16; i++) {
    const x = i < 8 ? n(-1.6, -0.8) : n(0.6, 1.6),
      b = sousLaTerre.sol(x),
      h = n(0.12, 0.24),
      l = n(-0.03, 0.03);
    g.strokeStyle = '#7a8a4a';
    g.lineWidth = 0.006;
    g.beginPath();
    g.moveTo(x, b);
    g.quadraticCurveTo(x, b - h * 0.6, x + l, b - h);
    g.stroke();
    if (i % 2 && ecosysteme.si < 2) {
      g.beginPath();
      g.ellipse(x + l, b - h - 0.012, 0.017, 0.021, 0, 0, TAU);
      ssEnc(g, '#fffef6', 0.004);
    }
  }
}
function tbPlan(P, B, n, mets) {
  P.ty = n(1.05, 1.22);
  P.pi = P.pi.filter(q => q[1] > 1.65);
  B.push(
    { k: 'xlarve', ph: 0 },
    { k: 'xtriton', ph: 1 },
    { k: 'xdyt', ph: 2 },
    { k: 'xgaz', ph: 0 },
    { k: 'xbramure', x: n(-0.9, 0.9), y: P.ty + 0.32 },
    { k: 'xchene', x: 0, y: P.ty }
  );
  mets('xpollen', 3, 0.6, 0.9, 0.1);
}
Object.assign(UTTX, {
  xlarve: 'Une larve de libellule. Deux ans ici, un été là-haut',
  xtriton: 'Un triton remonte prendre une gorgée d’air',
  xdyt: 'Un dytique, sa bulle d’air sous les ailes',
  xgaz: 'Des bulles : la tourbe respire',
  xbramure: 'Les bois d’un très grand cerf. Il n’en existe plus',
  xchene: 'Un chêne tombé il y a cinq mille ans. Le bois est encore bon',
  xpollen: 'Du pollen de tilleul. Ici, tout se garde'
});
SSH.xlarve = (b, P, g, dt, now, h) => {
  const u = now * 0.05,
    x = -0.35 + 0.16 * Math.sin(u),
    y = tbVase(x) - 0.03,
    d = Math.cos(u) > 0 ? 1 : -1,
    k = Math.max(0, Math.sin(now * 0.7) - 0.93) * 14;
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.005;
  for (const i of [-1, 0, 1]) {
    g.beginPath();
    g.moveTo(0.012 * i, 0);
    g.lineTo(0.03 * i + 0.008, -0.026);
    g.lineTo(0.044 * i + 0.006 * Math.sin(now * 3 + i), 0.024);
    g.stroke();
  }
  utO(g, -0.03, 0, 0.042, 0.017, 0, '#8a7a4a', 0.006);
  utO(g, 0.018, -0.002, 0.018, 0.016, 0, '#9a8a54', 0.006);
  utO(g, 0.025, -0.009, 0.007, 0.008, 0, '#e8d8a0', 0.003);
  g.lineWidth = 0.008;
  g.strokeStyle = '#c8a860';
  g.beginPath();
  g.moveTo(0.03, 0.008);
  g.lineTo(0.034 + 0.06 * Math.min(1, k), 0.004);
  g.stroke();
  g.restore();
  h('xlarve', x, y, 0.06);
};
SSH.xtriton = (b, P, g, dt, now, h) => {
  const u = (now * 0.07) % 1,
    m = Math.sin(TAU * u),
    x = 0.1 + 0.16 * Math.sin(now * 0.11),
    y = 0.05 + (0.5 + 0.5 * m) * (tbVase(x) - 0.1),
    a = -0.7 * Math.cos(TAU * u),
    w = Math.sin(now * 6) * 0.012;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [q, c] of [
    [0.022, ENCRE],
    [0.012, '#5a5a3a']
  ]) {
    g.strokeStyle = c;
    g.lineWidth = q;
    g.beginPath();
    g.moveTo(-0.02, 0);
    g.quadraticCurveTo(-0.06, w, -0.1, -w);
    g.stroke();
  }
  utO(g, 0, 0, 0.04, 0.015, 0, '#5a5a3a', 0.006);
  utO(g, 0, 0.006, 0.03, 0.007, 0, '#f0903a', 0);
  utO(g, 0.044, -0.002, 0.017, 0.014, 0, '#6a6a44', 0.006);
  utO(g, 0.049, -0.006, 0.003, 0.003, 0, '#14141a', 0);
  g.beginPath();
  for (let i = 0; i < 6; i++) g.lineTo(-0.03 + i * 0.011, -0.014 - (i & 1 ? 0.018 : 0.006));
  g.strokeStyle = '#c86a3a';
  g.lineWidth = 0.005;
  g.stroke();
  g.restore();
  h('xtriton', x, y, 0.06);
};
SSH.xdyt = (b, P, g, dt, now, h) => {
  const x = -0.1 + 0.3 * Math.sin(now * 0.23),
    y = 0.15 + 0.06 * Math.sin(now * 0.5),
    d = Math.cos(now * 0.23) > 0 ? 1 : -1;
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.005;
  for (const i of [0, 1]) {
    g.beginPath();
    g.moveTo(-0.004 - i * 0.012, 0.01);
    g.lineTo(-0.03 - 0.014 * Math.sin(now * 8 + i), 0.034);
    g.stroke();
  }
  utO(g, 0, 0, 0.032, 0.016, 0, '#3a4a2a', 0.006);
  utO(g, 0.004, -0.005, 0.02, 0.005, 0, '#c8a040', 0);
  utO(g, -0.032, 0.002, 0.007, 0.007, 0, '#d8f0ff', 0.002);
  g.restore();
  h('xdyt', x, y, 0.045);
};
SSH.xgaz = (b, P, g, dt, now, h) => {
  for (let i = 0; i < 5; i++) {
    const u = (now * 0.09 + i * 0.2) % 1,
      x = -0.25 + i * 0.09 + 0.012 * Math.sin(u * 20 + i),
      y0 = 0.95,
      y = lerp(y0, 0.03, u),
      s = 0.006 + 0.009 * u;
    if (u > 0.96) continue;
    g.strokeStyle = '#e8f4d8b0';
    g.lineWidth = 0.003;
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.stroke();
    if (i === 2) h('xgaz', x, y, 0.05);
  }
};
SSH.xbramure = (b, P, g, dt, now, h) => {
  for (const s of [1, -1])
    for (const [w, c] of [
      [0.032, ENCRE],
      [0.018, '#b89a70']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(b.x, b.y + 0.05);
      g.quadraticCurveTo(b.x + s * 0.1, b.y + 0.06, b.x + s * 0.17, b.y - 0.03);
      for (let i = 0; i < 4; i++) {
        const u = 0.35 + i * 0.2,
          x = b.x + s * 0.17 * u,
          y = b.y + 0.055 - 0.08 * u * u;
        g.moveTo(x, y);
        g.lineTo(x + s * (0.01 + 0.01 * i), y - 0.075 - 0.01 * i);
      }
      g.stroke();
    }
  utO(g, b.x, b.y + 0.06, 0.03, 0.04, 0, '#a88a64', 0.008);
  h('xbramure', b.x, b.y, 0.16);
};
SSH.xchene = (b, P, g, dt, now, h) => {
  h('xchene', -0.6, P.ty + 0.02, 0.12);
  h('xchene', 0.1, P.ty + 0.04, 0.12);
  h('xchene', 0.75, P.ty + 0.05, 0.12);
};
SSH.xpollen = (b, P, g, dt, now, h) => {
  for (let i = 0; i < 6; i++) {
    const x = b.x + 0.05 * Math.cos(i * 1.9 + b.ph),
      y = b.y + 0.035 * Math.sin(i * 2.6 + b.ph);
    utO(g, x, y, 0.009, 0.009, 0, '#f0cc5a', 0.003);
    utO(g, x, y, 0.003, 0.003, 0, '#b8903a', 0);
  }
  h('xpollen', b.x, b.y, 0.07);
};
