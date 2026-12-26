/* ================= v82 : la grande nuit d'hiver =================
   L'aurore du nord et son reflet sur la glace, les terriers ouverts en coupe, les bêtes qui se serrent, le renard qui plonge dans la neige, puis le dégel. */
class GrandeNuitDHiver {
  on = 0;
  st = {};
  D = [];
  o = null;
  k = 0;
  au = 0;
  T = null;
  F = [];
  tas = [];
  gt = 0;
  ch = -1;
  coeur = 0;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  auroreIci(p) {
    return (
      this.au *
      clamp(1 - Math.abs(cielDeGrandeNuit.couleur(p, lumiereAurore.value.y)) * 1.5, 0, 1) *
      clamp((-0.05 - p.dot(directionDuSoleil)) * 5, 0, 1)
    );
  }

  aurore(rdt, now) {
    const w = ecosysteme.si === 3 ? clamp(ecosysteme.f * 9, 0, 1) * clamp((1 - ecosysteme.f) * 9, 0, 1) : 0,
      c = w * (0.62 + 0.38 * Math.sin(now * 0.11));
    this.au += (c - this.au) * Math.min(1, rdt * 0.4);
    lumiereAurore.value.set(this.au, now);
    czBor.visible = this.au > 0.01;
  }

  site(c, r0, r1, rad) {
    let b = null,
      bs = 1e9;
    const a = rad / R,
      near = L => L.filter(t => !t.dead && t.p.dot(c) > Math.cos(r1 + 0.24)),
      T = near(arbres),
      K = near(rochers),
      S = near(relief.S),
      B = near(relief.B);
    for (let i = 0; i < 160; i++) {
      const q = Sphere.decaler(c, rnd(r0, r1), rnd(0, TAU), new V3()),
        h = Planete.altitude(q);
      if (h < 0.018 || h > 0.32 || Planete.estPolaire(q) || Planete.estDesert(q) || Planete.estMouille(q, a + 0.012)) continue;
      let lo = 9,
        hi = -9,
        k = 0;
      for (let j = 0; j < 8; j++) {
        const g = Planete.altitude(Sphere.decaler(q, a, (j * TAU) / 8, _na));
        lo = Math.min(lo, g);
        hi = Math.max(hi, g);
      }
      k = (hi - lo) * 30;
      for (const L of [T, K, S, B])
        for (const t of L) {
          const d = t.p.dot(q);
          if (d > Math.cos(a + 0.02)) k += 3;
          else if (L !== B && d > 0.9755) {
            /* rien devant, vu du sud */ _na
              .copy(t.p)
              .sub(q)
              .addScaledVector(q, 1 - d);
            _nb.set(0, -1, 0).addScaledVector(q, q.y).normalize();
            if (_na.normalize().dot(_nb) > 0.72) k += 2.2;
            else if (d > Math.cos(a + 0.06)) k += 0.3;
          }
        }
      for (const D of this.D) if (D.p.dot(q) > Math.cos(a + D.r / R + 0.02)) k += 9;
      if (k < bs) {
        bs = k;
        b = q;
      }
    }
    return b;
  }

  creuser(k, c, r0, r1, o) {
    const g = GND[k],
      p = this.site(c, r0, r1, g.r);
    if (!p) return null;
    const D = { k, p, h: Sphere.capAuHasard(p), r: g.r, d: g.d, ph: rnd(0, 9), o, vu: 0 };
    if (r0 > 0.01) Animal.orienter((D.ent = { p, head: D.h }), c, 1);
    this.D.push(D);
    return D;
  }

  /* --- entrer dans la tanière, en sortir --- */
  ours(b, dt) {
    const D = this.D.find(D => D.k === 'ours');
    if (!D) return false;
    const W = gnDodo() && !(b.ea && ecosysteme.si !== 3);
    if (b.tan) {
      b.moving = 0;
      b.p.copy(D.p);
      if (W) {
        b.st = 'sleep';
        b.ea = null;
        return true;
      }
      b.tan = 0;
      b.st = 'stand';
      b.t = 5;
      b.p.copy(Sphere.decaler(D.p, 0.001, 0, _na));
      if (b.mere) b.p.copy(Sphere.decaler(D.p, 0.03, 2, _na));
      b.vp && b.vp.copy(b.p);
      lancerGerbe(0, D.p, ['#ffffff', '#8a6442'], 10, 0.8, 1.2, 0.9, 0.06, 3);
      this.noter('reveil', D.p);
      return true;
    }
    if (!W) {
      b.rt = 0;
      return false;
    }
    b.ea = null;
    b.rt = (b.rt || 0) + dt;
    b.st = 'walk';
    const q = q => Planete.altitude(q) > -0.012 && !Planete.estPolaire(q);
    if (Sphere.distance(b.p, D.p) < 0.014 || (b.rt > 45 && b.p.dot(contemplation.vc) < 0.8) || b.rt > 110) {
      b.tan = 1;
      b.rt = 0;
      b.p.copy(D.p);
      b.moving = 0;
      b.st = 'sleep';
      this.noter('taniere', D.p);
      return true;
    }
    if (Animal.marcherVers(b, D.p, 0.014, dt, q)) b.moving = 0;
    b.done = false;
    return true;
  }

  herisson(g, dt) {
    const D = this.D.find(D => D.o === g);
    if (!D) return false;
    const W = gnDodo();
    if (g.tan) {
      g.moving = 0;
      g.p.copy(D.p);
      g.st = 'sleep';
      if (W) return true;
      g.tan = 0;
      g.st = 'walk';
      g.tg = null;
      g.home.copy(D.p);
      this.noter('reveil', D.p);
      return true;
    }
    if (!W) {
      g.rt = 0;
      return false;
    }
    g.rt = (g.rt || 0) + dt;
    g.st = 'walk';
    g.ant = null;
    if (Sphere.distance(g.p, D.p) < 0.008 || (g.rt > 40 && g.p.dot(contemplation.vc) < 0.8) || g.rt > 90) {
      g.tan = 1;
      g.p.copy(D.p);
      g.moving = 0;
      g.st = 'sleep';
      this.noter('feuilles', D.p);
      return true;
    }
    Animal.marcherVers(g, D.p, 0.0065, dt, Planete.convientAuxCerfs);
    g.done = false;
    return true;
  }

  recommencerMesures() {
    const T = arbres.filter(gnBonA).sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc)),
      t = T[Math.min(3, T.length - 1)];
    this.T = null;
    if (!t) return;
    const G = (this.T = { tr: t, t: 8, nuit: 0, sh: 5, ax: Sphere.capAuHasard(t.p), B: [] });
    for (let i = 0; i < cielDeGrandeNuit.mes; i++) {
      const b = { i, a: rnd(0, TAU), v: rnd(0.55, 0.92), p: new V3(), h: Sphere.capAuHasard(t.p), y: 0, t: rnd(1, 5), k: 1, ph: rnd(0, 9) };
      b.y = gnPlace(G, b, b.p);
      b.p0 = b.p.clone();
      b.p1 = b.p.clone();
      b.y0 = b.y1 = b.y;
      G.B.push(b);
    }
  }

  mesurer(dt) {
    const G = this.T;
    if (!G) return;
    if (!gnBonA(G.tr)) {
      this.recommencerMesures();
      return;
    }
    const nuit = Horloge.faitNuit(G.tr.p) ? 1 : 0;
    G.t -= dt;
    if (nuit !== G.nuit) {
      G.nuit = nuit;
      G.ax = plAxeLibre(G.tr);
      G.B.forEach((b, i) => gnVole(G, b, i * 0.5));
      G.t = 9;
      G.vu = 0;
    }
    if (!nuit && G.t <= 0) {
      G.t = rnd(11, 20);
      const c = arbres.filter(t => t !== G.tr && gnBonA(t) && t.p.dot(G.tr.p) > Math.cos(0.24)),
        t = c.length ? pick(c) : null;
      if (t) {
        G.tr = t;
        G.B.forEach((b, i) => {
          b.a = rnd(0, TAU);
          b.v = rnd(0.55, 0.92);
          gnVole(G, b, i * 0.38 + rnd(0, 0.15));
        });
        this.noter('ficelle', t.p);
        Sons.bruit('mesange', t.p);
      }
    }
    if (nuit && G.B.every(b => b.k >= 1)) {
      if (!G.vu) {
        G.vu = 1;
        this.noter('boule', G.tr.p);
      }
      if ((G.sh -= dt) <= 0) {
        G.sh = rnd(7, 12);
        const b = G.B.pop();
        G.B.splice(3, 0, b);
        for (const x of G.B)
          if (x === b) gnVole(G, x);
          else {
            x.gl = 1;
          }
        this.noter('milieu', G.tr.p);
        Sons.bruit('mesange', G.tr.p);
      }
    }
    for (const b of G.B) {
      if (b.k < 1) {
        if (b.w > 0) {
          b.w -= dt;
          continue;
        }
        b.k = Math.min(1, b.k + dt / b.d);
        const u = b.k;
        b.p.copy(b.p0).lerp(b.p1, u).normalize();
        b.y =
          b.y0 +
          (b.y1 - b.y0) * u +
          Math.sin(Math.PI * u) * Math.min(0.3, 0.1 + b.d * 0.08) +
          0.03 * Math.sin(u * b.d * 9) * Math.sin(Math.PI * u);
        if (Sphere.distance(b.p0, b.p1) > 0.002) {
          _na
            .copy(b.p1)
            .sub(b.p0)
            .addScaledVector(b.p, -b.p.dot(_na.copy(b.p1).sub(b.p0)));
          if (_na.lengthSq() > 1e-10) b.h.lerp(_na.normalize(), Math.min(1, dt * 9)).normalize();
        }
        continue;
      }
      if (G.nuit) {
        const y = gnPlace(G, b, _na);
        b.p.lerp(_na, Math.min(1, dt * 2.5)).normalize();
        b.y = y;
        _nb.crossVectors(G.tr.p, G.ax);
        b.h
          .lerp(_nb, Math.min(1, dt * 4))
          .addScaledVector(b.p, -b.p.dot(b.h))
          .normalize();
      } else if ((b.t -= dt) <= 0) {
        b.t = rnd(1.2, 4.5);
        b.a += rnd(-1.4, 1.4);
        b.v = clamp(b.v + rnd(-0.2, 0.2), 0.5, 0.95);
        gnVole(G, b);
      }
    }
  }

  fleurs() {
    this.F = [];
    for (let i = 0; i < cielDeGrandeNuit.fleurs; i++) {
      const c = i % 6 && this.F[this.F.length - 1],
        q = c
          ? Sphere.autourDe(c.p, 0.035, Planete.estLibrePourPousser, 12)
          : Sphere.chercherLieu(
              q => Planete.convientAuxCerfs(q) && Planete.estLibrePourPousser(q) && Planete.bruitDeForet(q) > -0.05,
              60,
              contemplation.vc,
              i < 18 ? 0.4 : 2.5
            );
      if (q) this.F.push({ p: q, h: Sphere.capAuHasard(q), z: rnd(1.1, 1.7), k: 0, d: rnd(0, 0.16), ph: rnd(0, 9) });
    }
  }

  degeler(dt) {
    const vc = contemplation.vc,
      de = ecosysteme.si === 0 && ecosysteme.f < 0.2,
      fr = ecosysteme.si === 3 && ecosysteme.snow > 0.7;
    for (const F of this.F) {
      const w = (ecosysteme.si === 3 && ecosysteme.f > 0.8 + F.d) || (ecosysteme.si === 0 && ecosysteme.f < 0.4 + F.d) ? 1 : 0;
      const k0 = F.k;
      F.k = clamp(F.k + ((w ? 1 : -1) * dt) / 9, 0, 1);
      if (k0 < 0.5 && F.k >= 0.5) this.noter('perceneige', F.p);
    }
    if ((this.gt -= dt) <= 0) {
      this.gt = 0.25;
      if (de || fr) {
        const L = arbres.filter(t => !t.dead && t.amt > 0.8 && t.p.dot(vc) > Math.cos(0.22));
        if (L.length) {
          const t = pick(L),
            q = Sphere.decaler(t.p, (0.22 * Dessin.hauteurDuTronc(t)) / R, rnd(0, TAU), new V3()),
            y = Planete.rayonDuSol(t.p) + Dessin.cime(t) * 0.55;
          if (de && Math.random() < 0.85) {
            gnGout(q, y);
            if (Math.random() < 0.12) {
              Sons.bruit('plip', q);
              this.noter('goutte', q);
            }
          }
          if (Math.random() < (de ? 0.03 : 0.007)) {
            const w = _na.copy(q).multiplyScalar(y);
            for (let i = 0; i < 9; i++) lancerParticule(0, w, q, 0.35, 0.1, 1.1, rnd(0.05, 0.09), i % 2 ? '#ffffff' : '#eaf4ff', 3);
            Sons.bruit('pouf', q);
            this.noter('paquet', q);
            t.shk = 1;
          }
        }
      }
    }
  }

  dessiner(rdt, now) {
    this.aurore(rdt, now);
    const vc = contemplation.vc,
      on = this.on && !relief.play;
    let D = this.o;
    const pres = vieNocturne.on || positionDeVue.d < 15.6;
    let but = null;
    if (on && pres) {
      let bd = 0.075;
      for (const x of this.D) {
        const d = Sphere.distance(x.p, vc);
        if (d < bd && gnQui(x)) {
          bd = d;
          but = x;
        }
      }
    }
    if (but !== D) {
      this.k = Math.max(0, this.k - rdt * 1.8);
      if (this.k <= 0) {
        this.o = D = but;
        if (D) gnBatir(D);
      }
    } else if (D) this.k = Math.min(1, this.k + rdt * 0.9);
    const k = D ? this.k * this.k * (3 - 2 * this.k) : 0,
      vis = k > 0.02;
    gnBol.visible = gnBord.visible = vis;
    if (vis) {
      TRU.value.set(D.p.x, D.p.y, D.p.z, D.r * k);
      for (const m of [gnBol, gnBord]) {
        m.position.copy(D.p).multiplyScalar(Planete.rayonDuSol(D.p) * (1 - k));
        m.scale.setScalar(k);
      }
    } else TRU.value.w = 0;
    for (const c in gnDM) gnDM[c].count = 0;
    gnPai.count = 0;
    this.ct0 = Math.max(0, (this.ct0 || 0) - rdt * 1.6);
    if (vis) {
      const n = Math.min(8, gnQui(D)),
        m = gnDM[D.k],
        s = gnTaille[D.k],
        so = D.sol + (1 - k) * D.d;
      for (let i = 0; i < n; i++) {
        const seul = n === 1,
          c = D.k === 'marmotte',
          a = i * 2.4 + D.ph,
          rr = seul ? 0 : c ? 0.055 + 0.115 * Math.sqrt(i / 1.2) : i ? 0.4 : 0.08,
          z = s * (c ? 0.85 + 0.3 * ((i * 0.37) % 1) : i ? 0.5 : 1) * k;
        Sphere.decaler(D.p, (rr * k) / R, a, _na);
        _nb.copy(D.h).applyAxisAngle(D.p, a * 1.7);
        const res = Math.sin(now * (D.k === 'blaireau' ? 1.1 : 0.62) + i * 0.5 + D.ph);
        Dessin.repereEn(
          _na,
          _nb,
          so + (c && i > 4 ? 0.06 : 0),
          z,
          0,
          0,
          0.05 * Math.sin(now * 0.13 + i),
          1 + 0.035 * res + 0.02 * this.ct0
        );
        m.setMatrixAt(i, _zM);
        _nC.setScalar(1 + 0.06 * res);
        m.setColorAt(i, _nC);
      }
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
      for (let i = 0; i < 64; i++) {
        const a = i * 2.4,
          r = D.r * 0.72 * Math.sqrt((i + 1) / 64) * k;
        Sphere.decaler(D.p, r / R, a, _na);
        _nb.copy(D.h).applyAxisAngle(D.p, i * 1.93);
        Dessin.repereEn(_na, _nb, so + 0.008 + 0.012 * ((i * 0.37) % 1), (D.k === 'herisson' ? 0.7 : 1.15) * k, 0, 0.12 * Math.sin(i));
        gnPai.setMatrixAt(i, _zM);
        if (D.pt !== 1) {
          _nC.set(D.k === 'herisson' ? ['#c9762e', '#a8552a', '#d9a04a'][i % 3] : ['#e8c878', '#d3ac58', '#f2dc9a'][i % 3]);
          gnPai.setColorAt(i, _nC);
        }
      }
      gnPai.count = 64;
      gnPai.instanceMatrix.needsUpdate = true;
      gnPai.instanceColor.needsUpdate = true;
    }
    let t = 0,
      h = 0,
      s = 0,
      f = 0,
      cv = Math.cos(0.8);
    const see = p => p.dot(vc) > cv && !Regard.estCache(p);
    if (on)
      for (const x of this.D) {
        if (!see(x.p) || !gnQui(x)) continue;
        const kk = x === D ? k : 0;
        if (x.k === 'ours') {
          Sphere.decaler(x.p, 0, 0, _na)
            .addScaledVector(x.h, (x.r * 1.45) / R)
            .normalize();
          Dessin.repereEn(_na, _nb.copy(x.h), Planete.rayonDuSol(_na), 1.15);
          gnTan.setMatrixAt(t++, _zM);
          if (Math.random() < rdt * 0.5)
            lancerParticule(0, _nc.copy(_na).multiplyScalar(Planete.rayonDuSol(_na) + 0.12), _na, 0.05, 0.22, 2.2, 0.06, '#ffffff', -0.05);
        } else if (x.k === 'herisson' && kk < 0.5) {
          Dessin.repereEn(x.p, x.h, Planete.rayonDuSol(x.p), 1.1 * (1 - kk * 2));
          gnFeu.setMatrixAt(h++, _zM);
        }
      }
    if (on)
      for (const x of this.tas)
        if (s < 5 && see(x.p)) {
          Dessin.repereEn(
            x.p,
            x.h,
            Planete.rayonDuSol(x.p),
            0.95 * Math.min(1, x.t * 6) * clamp((40 - x.t) / 8, 0, 1) * clamp(ecosysteme.snow * 2, 0.01, 1)
          );
          gnTasM.setMatrixAt(s++, _zM);
        }
    if (on)
      for (const x of this.F)
        if (x.k > 0.02 && see(x.p))
          for (let j = 0; j < 3; j++) {
            Sphere.decaler(x.p, 0.0035 * j, x.ph + j * 2.2, _na);
            const w = 0.12 * leVent * Math.sin(now * 2 + x.ph + j);
            Dessin.repereEn(
              _na,
              _nb.copy(x.h).applyAxisAngle(x.p, j * 2),
              Planete.rayonDuSol(_na) - 0.004,
              x.z * x.k * (1 - 0.15 * j),
              w,
              w * 0.6
            );
            gnPnM.setMatrixAt(f++, _zM);
          }
    gnTan.count = t;
    gnFeu.count = h;
    gnTasM.count = s;
    gnPnM.count = f;
    for (const m of [gnTan, gnFeu, gnTasM, gnPnM, gnCapM]) m.instanceMatrix.needsUpdate = true;
    let i = 0;
    const G = this.T;
    gnBrM.count = 0;
    if (on && G && see(G.tr.p)) {
      if (G.nuit) {
        Dessin.repereEn(G.tr.p, G.ax, Planete.rayonDuSol(G.tr.p) + 0.5 * Dessin.hauteurDuTronc(G.tr), 1);
        _zM.scale(_nc.set(1, 1, 0.34 * Dessin.hauteurDuTronc(G.tr) + 0.09 + cielDeGrandeNuit.mes * 0.056));
        gnBrM.setMatrixAt(0, _zM);
        gnBrM.count = 1;
        gnBrM.instanceMatrix.needsUpdate = true;
      }
      for (const b of G.B) {
        const v = b.k < 1 && !(b.w > 0),
          z = G.nuit && !v ? 1.42 + 0.03 * Math.sin(now * 2.2 + b.ph) : 1.2;
        b.fv = (b.fv || 0) + ((v ? 1 : 0) - (b.fv || 0)) * Math.min(1, rdt * 12);
        Dessin.repereEn(
          b.p,
          Dessin.tourDeFace(b.p, b.h),
          b.y,
          z,
          v ? -0.15 + 0.2 * Math.cos(b.k * b.d * 9) : G.nuit ? 0 : 0.12 * Math.sin(now * 3 + b.ph),
          0,
          G.nuit || v ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.9 + b.ph) * 2.1)
        );
        gnMeM.setMatrixAt(i, _zM);
        const a = b.fv * (0.2 + 1.05 * Math.sin(now * 34 + b.ph)) - (1 - b.fv) * 1.3;
        Dessin.aile(gnMeL, i, 1, a, 0.042, false);
        Dessin.aile(gnMeR, i, -1, a, 0.042, false);
        i++;
      }
    }
    for (const m of [gnMeM, gnMeL, gnMeR]) {
      m.count = i;
      m.instanceMatrix.needsUpdate = true;
    }
  }

  ouvrables() {
    return this.D.filter(gnQui);
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const D of this.ouvrables()) L.push({ k: 'terrier', p: D.p, d: 13.4, w: D.dit ? 6 : 15 });
    if (this.au > 0.4) {
      const m = Math.atan2(-directionDuSoleil.z, -directionDuSoleil.x) + rnd(-0.7, 0.7);
      L.push({ k: 'aurora', p: new V3(Math.sin(1.12) * Math.cos(m), Math.cos(1.12), Math.sin(1.12) * Math.sin(m)), d: 24, w: 9 });
    }
    if (this.T) L.push({ k: 'mesange', p: this.T.tr.p, d: 13, w: this.T.nuit ? 9 : 3 });
    for (const f of betes.foxes) if (f.st === 'oreille' || f.st === 'plonge') L.push({ k: 'fox', p: f.p, d: 13, w: 26 });
    const s = contemplation.walkers.find(e => e.gnP === 2 && e.st === 'rest');
    if (s && gnFroid()) L.push({ k: 'deer', p: s.p, d: 13.6, w: 8 });
    for (const F of this.F)
      if (F.k > 0.8) {
        L.push({ k: 'fleur', p: F.p, d: 12.8, w: 6 });
        break;
      }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    for (const D of this.ouvrables()) L.push({ k: 'terrier', p: D.p, o: D, t: GND[D.k].t });
    if (this.T)
      L.push({
        k: 'mesange',
        p: this.T.tr.p,
        o: this.T,
        t: this.T.nuit
          ? 'Huit mésanges serrées sur une branche. Chacune son tour au milieu'
          : 'Des mésanges à longue queue, jamais l’une sans l’autre'
      });
    for (const f of betes.foxes)
      if (f.st === 'oreille')
        L.push({
          k: 'fox',
          p: f.p,
          o: f,
          t: f.nne ? 'Le renard écoute sous la neige, tourné vers le nord' : 'Le renard écoute sous la neige'
        });
      else if (f.st === 'plonge') L.push({ k: 'fox', p: f.p, o: f, t: 'Le renard a plongé, la tête sous la neige' });
    if (gnFroid())
      for (const e of contemplation.walkers)
        if (e.gnP === 2 && e.st === 'rest' && !e.fa)
          L.push({ k: 'deer', p: e.p, o: e, t: 'Les biches se serrent en cercle pour garder leur chaleur' });
    for (const F of this.F) if (F.k > 0.6) L.push({ k: 'perceneige', p: F.p, t: 'Un perce-neige. L’hiver touche à sa fin' });
  }
}
const grandeNuitDHiver = new GrandeNuitDHiver();
