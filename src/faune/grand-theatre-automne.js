/* ================= v85 : le grand théâtre de l'automne =================
   Les étourneaux dansent puis tombent dans les roseaux ; les champignons naissent en une nuit ; les petites araignées partent sur un fil ;
   le hamster remplit son grenier ; le renard finit le saumon de l'ours ; la brume du matin remplit les creux. */
class Faucon extends Animal {}
class Limace extends Animal {}
class PetiteAraignee extends Animal {
  inclinerSonFil() {
    return {
      monte: 'Une petite araignée grimpe au plus haut brin',
      pointe: 'Sur la pointe des pieds, elle lance son fil',
      vole: 'Elle voyage au bout d’un fil de soie'
    }[this.st];
  }
}
class Hamster extends Animal {}
class Etourneau extends Animal {}
class GrandAutomne {
  on = 0;
  st = {};
  D = null;
  F = null;
  G = [];
  L = [];
  H = null;
  V = null;
  C = [];
  B = null;
  ch = -1;
  vt = 0;
  t = 0;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  dortoirAuDepart() {
    this.D = null;
    this.F = null;
    const N = new Map();
    for (const r of sousBois.R) N.set(r.c, (N.get(r.c) || 0) + 1);
    let best = null,
      bs = -99;
    for (const [c, n] of N) {
      let s = n * 0.4;
      for (let i = 0; i < 24; i++) if (otRive(Sphere.decaler(c, 0.015 + (0.045 * (i % 3)) / 2, (i * TAU) / 24, _o1))) s += 1;
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, c) < 0.09) s -= 0.5;
      if (grandEte.c && Sphere.distance(grandEte.c, c) < 0.16) s -= 4;
      if (s > bs) {
        bs = s;
        best = c;
      }
    }
    if (!best) return;
    const R0 = [];
    for (let i = 0; i < OTM.ros * 14 && R0.length < OTM.ros; i++) {
      const q = Sphere.autourDe(best, 0.062, otRive, 3);
      if (q && !R0.some(o => o.p.dot(q) > Math.cos(0.0062)) && !arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(0.022)))
        R0.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.85, 1.25), ph: rnd(0, 9), n: 0, pl: 0, cp: 0 });
    }
    if (R0.length < 14) return;
    const c = new V3();
    for (const r of R0) c.add(r.p);
    c.normalize();
    R0.sort((a, b) => (a.p.dot(c) < b.p.dot(c) ? 1 : -1));
    this.D = { c, R: R0, E: [], st: 'vide', t: 0, an: -1, cr: 0 };
  }

  bout(b) {
    const r = b.r,
      a = r.pl * 0.16;
    _o4.crossVectors(r.p, r.h);
    Sphere.decaler(r.p, 0.0001, 0, _o3);
    _o3
      .copy(r.p)
      .addScaledVector(r.h, 0.05 * Math.sin(a) + 0.004 * Math.sin(this.t * 1.3 + r.ph))
      .normalize();
    return otPied(r) + otTige(r) * (0.8 - 0.17 * b.e) * Math.cos(a) - 0.02;
  }

  dortoir(dt) {
    const D = this.D;
    if (!D) return;
    const c = D.c,
      el = otEl(c),
      up = otMonte(c),
      sais = ecosysteme.si >= 2;
    D.t += dt;
    for (const r of D.R) {
      r.pl += (Math.min(3, r.n) - r.pl) * Math.min(1, dt * 4);
    }
    let M = contemplation.flocks.find(f => f.murm);
    if (D.st === 'vide') {
      D.E.length = 0;
      if (sais && !up && el < 0.62) {
        if (el < -0.1) {
          D.E = otPlaces(D, OTM.et);
          for (const b of D.E) b.r.n++;
          D.st = 'dort';
        } else {
          D.st = 'soir';
          D.dn = 0;
        }
      }
    } else if (D.st === 'soir') {
      if (M && Sphere.distance(M.p, c) > 1) {
        if (Regard.estAutour(c, 0.7)) {
          contemplation.flocks.splice(contemplation.flocks.indexOf(M), 1);
          M = null;
        }
      }
      if (!M && el > 0.1 && Regard.estAutour(c, 0.7)) M = otNuee(Sphere.decaler(c, 0.22, rnd(0, TAU), new V3()));
      if (M && Sphere.distance(M.p, c) < 1) {
        M.ot = 1;
        M.life = Math.max(M.life, 20);
        if (M.st !== 'fly') {
          M.st = 'fly';
          M.tree = null;
        }
        Sphere.decaler(c, 0.045, D.t * 0.11, _o1);
        M.p.lerp(_o1, Math.min(1, dt * 0.3)).normalize();
        M.h.addScaledVector(M.p, -M.p.dot(M.h)).normalize();
        M.alt += (1.75 - M.alt) * Math.min(1, dt * 0.5);
        if (!D.dn && Sphere.distance(M.p, c) < 0.09) {
          D.dn = 1;
          this.noter('rendezvous', c);
        }
      }
      if (el < 0.035) {
        if (M && M.ot && Sphere.distance(M.p, c) < 0.2) {
          D.E = otPlaces(D, Math.min(OTM.et, M.birds.length));
          _o2.crossVectors(M.p, M.h);
          D.E.forEach((b, i) => {
            const m = M.birds[i];
            b.A = M.p
              .clone()
              .addScaledVector(M.h, (m.x || 0) / R)
              .addScaledVector(_o2, (m.y || 0) / R)
              .normalize();
            b.Ar = czAir(b.A) + M.alt + (m.z || 0);
            b.p.copy(b.A);
            b.y = b.Ar;
            b.h.copy(M.h);
            b.an = i * 2.4;
            b.st = 'vient';
            b.t = 0;
            b.dl = 2.2 + i * 0.13 + rnd(0, 0.3);
          });
          contemplation.flocks.splice(contemplation.flocks.indexOf(M), 1);
          D.st = 'pose';
          D.pn = 0;
        } else if (el < -0.1) {
          D.E = otPlaces(D, OTM.et);
          for (const b of D.E) b.r.n++;
          D.st = 'dort';
        }
      }
      if (!sais) D.st = 'vide';
    } else if (D.st === 'pose') {
      let n = 0;
      for (const b of D.E) {
        if (b.st !== 'vient') {
          n++;
          continue;
        }
        b.t += dt;
        b.an += dt * 1.25;
        const w = Math.min(1, b.t / 6),
          u = otDoux((b.t - b.dl) / 2.1);
        Sphere.decaler(c, 0.08 - 0.035 * w + 0.008 * Math.sin(b.ph), b.an, _o1);
        let y = czAir(c) + 1.75 - 0.55 * w + 0.16 * Math.sin(b.an * 0.7 + b.ph);
        const e = otDoux(b.t / 1.9);
        _o1.lerp(b.A, 1 - e).normalize();
        y = b.Ar + (y - b.Ar) * e;
        const yb = this.bout(b);
        _o1.lerp(_o3, u).normalize();
        y += (yb - y) * Math.pow(u, 1.5);
        b.planer(_o1, y, dt);
        if (u >= 1) {
          b.st = 'dort';
          b.r.n++;
          if (Math.random() < 0.35) Sons.bruit('jase', b.p);
        }
      }
      if (n > 5 && !D.pn) {
        D.pn = 1;
        this.noter('pluieoiseaux', c);
      }
      if (n === D.E.length) {
        D.st = 'dort';
        D.t = 0;
      }
    } else if (D.st === 'dort') {
      if ((D.cr -= dt) <= 0) {
        D.cr = D.t < 25 ? rnd(0.25, 0.7) : rnd(3, 8);
        if (Regard.estAutour(c, 0.14)) Sons.bruit('jase', c);
        if (D.t > 3 && !D.jd && Regard.estAutour(c, 0.2)) {
          D.jd = 1;
          this.noter('dortoir', c);
        }
      }
      if (Math.random() < dt * 0.9) {
        const b = pick(D.E);
        if (!(b.hop > 0)) b.hop = 1;
      }
      for (const b of D.E) {
        b.hop = Math.max(0, b.hop - dt * 1.6);
        const y = this.bout(b);
        b.p.copy(_o3);
        b.y = y;
        b.v = 0;
      }
      if ((up && el > 0.015) || (!sais && el > 0.1)) {
        D.st = 'part';
        D.jd = 0;
        D.vg = 0;
        const n = D.E.length;
        D.E.forEach((b, i) => {
          b.st = 'part';
          b.t = 0;
          b.dl = Math.floor(b.r === D.R[i % D.R.length] ? (i / n) * 4 : 0) * 1.7 + rnd(0, 0.5);
          b.A = b.p.clone();
          b.Ar = b.y;
          b.an = i * 2.4;
        });
      }
    } else if (D.st === 'part') {
      let n = 0;
      for (const b of D.E) {
        b.t += dt;
        const u = (b.t - b.dl) / 5.5;
        if (u < 0) continue;
        if (b.st === 'part') {
          b.st = 'loin';
          b.r.n = Math.max(0, b.r.n - 1);
          if (b.i % 13 === 0) Sons.bruit('flap', b.p);
        }
        Sphere.decaler(c, 0.02 + 0.34 * u, b.an + 0.35 * u, _o1);
        _o2
          .copy(b.A)
          .lerp(_o1, otDoux(u * 3))
          .normalize();
        b.planer(_o2, b.Ar + 2.1 * Math.pow(Math.min(1, u), 0.75), dt);
        b.k = 1 - otDoux((u - 0.72) / 0.28);
        if (u >= 1) n++;
      }
      if (!D.vg && D.E.some(b => b.t - b.dl > 2)) {
        D.vg = 1;
        this.noter('exode', c);
      }
      if (n === D.E.length) {
        D.E = [];
        for (const r of D.R) r.n = 0;
        D.st = 'vide';
      }
    }
    this.vivreFaucon(dt, M);
  }

  vivreFaucon(dt, M) {
    const D = this.D;
    let F = this.F;
    if (!F) {
      if (!M || !M.ot || D.st !== 'soir' || !D.dn || D.fy === ecosysteme.year || otEl(D.c) < 0.2 || !Regard.estAutour(D.c, 0.6)) return;
      D.fy = ecosysteme.year;
      F = this.F = new Faucon({
        p: Sphere.decaler(M.p, 0.2, rnd(0, TAU), new V3()),
        y: czAir(M.p) + 3.1,
        h: Sphere.capAuHasard(M.p),
        st: 'haut',
        t: 2.6,
        a: rnd(0, TAU),
        n: 0,
        k: 0,
        v: 0
      });
      F.p.copy(Sphere.decaler(M.p, 0.13, F.a, _o1));
    }
    F.t -= dt;
    F.k += ((F.st === 'part' ? 0 : 1) - F.k) * Math.min(1, dt * (F.st === 'part' ? 0.5 : 1.5));
    if (!M || !M.ot) {
      if (F.st !== 'part') {
        F.st = 'part';
        F.t = 5;
      }
    }
    if (F.st === 'haut') {
      F.a += dt * 0.9;
      Sphere.decaler(M.p, 0.13, F.a, _o1);
      _o2
        .copy(F.p)
        .lerp(_o1, Math.min(1, dt * 1.4))
        .normalize();
      F.planer(_o2, F.y + (czAir(M.p) + 3 - F.y) * Math.min(1, dt), dt);
      if (F.t <= 0) {
        F.st = 'pique';
        F.t = 1.5;
        F.A = F.p.clone();
        F.Ar = F.y;
        F.b = 0;
        Sons.bruit('fend', F.p);
      }
    } else if (F.st === 'pique') {
      const u = 1 - Math.max(0, F.t) / 1.5;
      _o1.copy(M.p).multiplyScalar(2).sub(F.A).normalize();
      _o2
        .copy(F.A)
        .lerp(_o1, u * u)
        .normalize();
      F.planer(_o2, F.Ar + (czAir(M.p) + M.alt - 0.35 - F.Ar) * otDoux(u * 1.15), dt);
      if (u > 0.6 && !F.b) {
        F.b = 1;
        this.noter('vaguenoire', M.p);
        Sons.bruit('flap', M.p);
      }
      if (F.t <= 0) {
        F.n++;
        F.st = F.n > 2 || otEl(D.c) < 0.1 ? 'part' : 'haut';
        F.t = F.st === 'part' ? 6 : 3.4;
        if (F.st === 'part') this.noter('fauconpart', F.p);
      }
    } else {
      _o1
        .copy(F.p)
        .addScaledVector(F.h, dt * 0.05)
        .normalize();
      F.planer(_o1, F.y + dt * 0.35, dt);
      if (F.t <= 0) {
        this.F = null;
        if (M) M.fc = null;
        return;
      }
    }
    if (M) M.fc = F.st === 'pique' || (F.st === 'haut' && F.t > 2.4 && F.n) ? F : null;
  }

  dorer(now, see) {
    const D = this.D;
    if (!D) return;
    const wk = leVent;
    for (const r of D.R) {
      if (!see(r.p)) continue;
      Dessin.repereEn(
        r.p,
        Dessin.tourDeFace(r.p, r.h),
        otPied(r),
        r.s * 1.15,
        r.pl * 0.16 + 0.05 * wk * Math.sin(now * 1.6 + r.ph),
        0.06 * wk * Math.sin(now * 1.2 + r.p.z * 24)
      );
      _oS.copy(_zM);
      Dessin.ajouter(otRos, _oS, _zc.set(ecosysteme.si === 2 ? '#ffffff' : ecosysteme.si === 3 ? '#efe2cc' : '#d8f0b0'));
    }
    for (const b of D.E) {
      if (!see(b.p) || b.k < 0.02) continue;
      const pose = b.st === 'dort' || b.st === 'part',
        hop = b.hop > 0 ? Math.sin(Math.PI * b.hop) : 0;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        b.y + hop * 0.09,
        1.05 * b.k,
        pose ? 0.06 * Math.sin(now * 2 + b.ph) : clamp(-(b.v || 0) * 0.3, -0.8, 0.9),
        0
      );
      _oS.copy(_zM);
      if (Dessin.ajouter(otEtC, _oS) < 0) continue;
      const fl = pose
        ? hop > 0.05
          ? 0.8 * Math.sin(now * 30 + b.ph)
          : -1.25
        : (b.v || 0) < -1.1
          ? 0.5 + 0.15 * Math.sin(now * 20 + b.ph)
          : 0.85 * Math.sin(now * 17 + b.ph * 3);
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_oT, _oS, k * 0.024, 0.055, 0.006, 0, pose && hop < 0.05 ? k * 0.9 : 0, k * fl);
        if (pose && hop < 0.05) _oT.scale(_o1.set(0.62, 1, 1));
        Dessin.ajouter(otEtW[j], _oT);
      }
    }
    const F = this.F;
    if (F && F.k > 0.02) {
      const pq = F.st === 'pique';
      Dessin.repereEn(F.p, F.h, F.y, 1.5 * F.k, pq ? 0.95 * Math.sin(Math.PI * clamp(1 - F.t / 1.5, 0, 1)) : -0.05, pq ? 0 : 0.3);
      _oS.copy(_zM);
      Dessin.ajouter(otFaC, _oS);
      const fl = pq ? 0.12 : 0.1 + 0.4 * Math.sin(now * 9);
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_oT, _oS, k * 0.04, 0.075, 0.02, 0, pq ? k * 1.05 : 0, k * fl);
        Dessin.ajouter(otFaW[j], _oT);
      }
    }
  }

  champignonsAuDepart() {
    this.G = [];
    this.L = [];
    const ok = q => Planete.convientAuxFleurs(q) && Planete.altitude(q) > 0.012 && Planete.pente(q) < 0.6,
      T = arbres
        .filter(t => !t.dead && !t.sap && t.amt >= 1.2 && !z7Big(t) && Planete.convientAuxFleurs(t.p))
        .sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc)),
      S = [];
    const libre = q => ok(q) && !rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.026));
    for (const t of T) {
      if (S.length > 4) break;
      if (S.some(o => Sphere.distance(o.p, t.p) < 0.16)) continue;
      S.push(t);
    }
    S.forEach((t, g) => {
      const sp = [0, 1, 2, 0, 1][g],
        a0 = rnd(0, TAU),
        G = { c: null, sp, t: 0, on: 0, M: [], tr: t };
      for (let i = 0; i < 40 && G.M.length < OTM.ch; i++) {
        const q = Sphere.decaler(t.p, rnd(0.02, 0.046), a0 + rnd(-0.95, 0.95), new V3());
        if (libre(q) && !G.M.some(m => Sphere.distance(m.p, q) < 0.0085)) G.M.push(otPousse(q, sp, G.M.length));
      }
      if (G.M.length > 3) {
        G.c = G.M[0].p;
        this.G.push(G);
      }
    });
    for (let i = 0; i < 2; i++) {
      const c = Sphere.autourDe(S[i] ? S[i].p : contemplation.vc, 0.16, q => Planete.estLibrePourPousser(q) && libre(q), 30);
      if (!c) continue;
      const G = { c, sp: 3, t: 0, on: 0, M: [otPousse(c, 3, 0)] };
      for (let k = 0; k < 30 && G.M.length < OTM.ch - 2; k++) {
        const q = Sphere.autourDe(c, 0.03, q => Planete.estLibrePourPousser(q) && libre(q), 2);
        if (q && !G.M.some(m => Sphere.distance(m.p, q) < 0.009)) G.M.push(otPousse(q, 3, G.M.length));
      }
      this.G.push(G);
    }
    for (const G of this.G.filter(G => G.sp < 3).slice(0, 2)) {
      const p = Sphere.decaler(G.c, 0.024, rnd(0, TAU), new V3());
      this.L.push(new Limace({ G, p, h: Sphere.capAuHasard(p), m: null, st: 'va', t: 0, ph: rnd(0, 9), k: 0, tx: 0 }));
    }
  }

  vivreChampignons(dt) {
    const fin = !(otAut() || (ecosysteme.si === 3 && ecosysteme.f < 0.07));
    for (const G of this.G) {
      const el = otEl(G.c),
        plu = Planete.pleut(G.c);
      if (!G.on && otAut() && ecosysteme.f < 0.95 && (el < -0.03 || plu || ecosysteme.f > 0.55)) {
        G.on = 1;
        G.t = 0;
        G.nu = el < 0.1;
        G.dit = 0;
        for (const m of G.M) m.eat = 0;
      }
      if (G.on && fin) {
        G.on = 0;
      }
      if (G.on) G.t += dt;
      let n = 0;
      for (const m of G.M) {
        if (G.on) {
          const u = Math.max(0, G.t - m.dl) / 5;
          m.k = u <= 0 ? 0 : u > 3 ? 1 : 1 - Math.exp(-3.2 * u) * Math.cos(5 * u);
        } else m.k = Math.max(0, m.k - dt * 0.12);
        if (m.k > 0.9) n++;
        m.pf = Math.max(0, m.pf - dt);
        m.sq = Math.max(0, m.sq - dt * 1.6);
        if (G.sp === 3 && plu && m.k > 0.9 && Math.random() < dt * 0.12) otPouf(m);
      }
      if (G.on && !G.dit && n > G.M.length * 0.7) {
        G.dit = 1;
        if (G.nu) this.noter('nuitchampi', G.c);
        if (Regard.estAutour(G.c, 0.1)) Sons.bruit('plip', G.c);
      }
      if (G.sp === 3 && G.on && (G.vt = (G.vt || 0) - dt) <= 0) {
        G.vt = 0.5;
        for (const L of [contemplation.walkers, betes.flock, lapins, betesDesPays.boars])
          for (const e of L) if (e.p.dot(G.c) > 0.998) for (const m of G.M) if (Sphere.distance(e.p, m.p) < 0.0085) otPouf(m);
      }
    }
    for (const l of this.L) {
      const vis = l.G.on && l.G.t > 14;
      l.k += ((vis ? 1 : 0) - l.k) * Math.min(1, dt * 0.5);
      if (l.k < 0.05) {
        l.m = null;
        continue;
      }
      l.tx = Math.max(0, l.tx - dt);
      l.moving = 0;
      if (l.tx > 0) continue;
      if (!l.m) {
        const C = l.G.M.filter(m => m.k > 0.9 && m.eat < 0.5);
        l.m = pick(C);
        l.st = 'va';
        if (!l.m) {
          l.st = 'repos';
          continue;
        }
      }
      _o1.copy(l.p).addScaledVector(l.m.p, -l.p.dot(l.m.p));
      if (_o1.lengthSq() < 1e-10) _o1.copy(l.m.h);
      l.q = l.q || new V3();
      l.q.copy(l.m.p).addScaledVector(_o1.normalize(), 0.0062).normalize();
      if (l.st === 'va') {
        if (epVers(l, l.q, 0.0028, dt, 1.2) || Sphere.distance(l.p, l.m.p) < 0.0075) {
          l.st = 'mange';
          l.t = 11;
        }
      } else if (l.st === 'mange') {
        Animal.tournerVers(l, l.m.p, dt * 2);
        l.t -= dt;
        l.m.eat = Math.min(0.55, l.m.eat + dt * 0.05);
        if (l.t <= 0) {
          this.noter('limacemange', l.p);
          l.m = null;
        }
      }
    }
  }

  dessinerChants(now, see) {
    for (const G of this.G) {
      if (!see(G.c)) continue;
      for (const m of G.M) {
        if (m.k < 0.02) continue;
        const sq = m.sq > 0 ? 0.3 * Math.sin(m.sq * 9) * m.sq : 0;
        Dessin.repereEn(
          m.p,
          Dessin.tourDeFace(m.p, m.h),
          Planete.rayonDuSol(m.p) - 0.004,
          1.35 * m.s * (0.25 + 0.75 * m.k),
          0.22 * m.eat,
          0.3 * m.eat,
          0,
          (0.3 + 0.7 * m.k) * (1 - 0.55 * m.eat) * (1 - sq)
        );
        _oS.copy(_zM);
        Dessin.ajouter(OTG[m.sp], _oS);
      }
    }
    for (const l of this.L) {
      if (l.k < 0.05 || !see(l.p)) continue;
      const o = l.moving ? 0.09 * Math.sin(now * 3 + l.ph) : 0,
        tx = l.tx > 0 ? 0.55 : 1;
      Dessin.repereEn(
        l.p,
        Dessin.tourDeFace(l.p, l.h),
        Planete.rayonDuSol(l.p) + 0.002,
        1.45 * l.k,
        l.st === 'mange' ? -0.16 + 0.06 * Math.sin(now * 5) : 0,
        0,
        0,
        1 + (1 - tx) * 0.5
      );
      _zM.scale(_o1.set(1, 1, (1 + o) * tx));
      _oS.copy(_zM);
      Dessin.ajouter(otLim, _oS);
    }
  }

  airsAuDepart() {
    this.V = null;
    const ok = q =>
      Planete.estLibrePourPousser(q) &&
      Planete.altitude(q) > 0.022 &&
      Planete.pente(q) < 0.5 &&
      !(grandEte.c && Sphere.distance(q, grandEte.c) < 0.1) &&
      !this.G.some(G => Sphere.distance(G.c, q) < 0.075);
    let c = null;
    for (const r of [0.14, 0.3, 0.6]) {
      c = Sphere.autourDe(contemplation.vc, r, ok, 40);
      if (c) break;
    }
    if (!c) return;
    const S = [{ p: c, s: 1.1, ph: 0 }];
    for (let i = 0; i < 160 && S.length < 11; i++) {
      const q = Sphere.autourDe(c, i < 60 ? 0.038 : 0.06, q => Planete.estLibrePourPousser(q) && Planete.pente(q) < 0.7, 2);
      if (q && !S.some(s => Sphere.distance(s.p, q) < 0.0085)) S.push({ p: q, s: rnd(0.8, 1.25), ph: rnd(0, 9) });
    }
    for (const s of S) s.h = Sphere.capAuHasard(s.p);
    let w = null,
      ws = -1;
    for (let i = 0; i < 10; i++) {
      const t = Sphere.capAuHasard(c);
      let n = 0;
      for (let k = 1; k < 9; k++)
        if (
          Planete.convientAuxFleurs(
            _o1
              .copy(c)
              .addScaledVector(t, k * 0.03)
              .normalize()
          )
        )
          n++;
      if (n > ws) {
        ws = n;
        w = t;
      }
    }
    this.V = {
      c,
      w,
      S,
      k: 0,
      F: [],
      n: 0,
      A: Array.from(
        { length: OTM.ar },
        (_, i) =>
          new PetiteAraignee({
            i,
            p: c.clone(),
            h: Sphere.capAuHasard(c),
            y: 0,
            s: null,
            st: 'attend',
            t: 1 + i * 1.7 + rnd(0, 1.5),
            u: 0,
            f: 0,
            ph: rnd(0, 9),
            sc: rnd(0.85, 1.15)
          })
      )
    };
  }

  vivreAirs(dt) {
    const V = this.V;
    if (!V) return;
    const c = V.c,
      sais = otAut() && ecosysteme.f > 0.04,
      beau = sais && V.k > 0.85 && otEl(c) > 0.12 && !Planete.pleut(c);
    V.k += ((sais ? 1 : 0) - V.k) * Math.min(1, dt * (sais ? 1.2 : 0.4));
    V.w.addScaledVector(_o1.crossVectors(c, V.w), Math.sin(this.t * 0.07) * dt * 0.04).normalize();
    for (const a of V.A) {
      a.t -= dt;
      if (a.st === 'attend') {
        if (a.t <= 0) {
          if (!beau) {
            a.t = rnd(1, 4);
            continue;
          }
          const L = V.S.filter(s => !V.A.some(b => b !== a && b.s === s && (b.st === 'monte' || b.st === 'pointe')));
          if (!L.length) {
            a.t = 2;
            continue;
          }
          a.s = pick(L);
          a.p.copy(a.s.p);
          a.y = Planete.rayonDuSol(a.s.p);
          a.st = 'monte';
          a.u = 0;
          a.f = 0;
        }
        continue;
      }
      if (a.st === 'monte') {
        a.u = Math.min(1, a.u + dt / 5.5);
        a.p.copy(a.s.p);
        a.y = Planete.rayonDuSol(a.s.p) + 0.29 * 1.3 * a.s.s * a.u;
        a.h.copy(a.s.h);
        if (a.u >= 1) {
          a.st = 'pointe';
          a.t = rnd(3.5, 6.5);
        }
      } else if (a.st === 'pointe') {
        a.f = Math.min(1, a.f + dt / 3.2);
        a.h
          .lerp(V.w, Math.min(1, dt * 2))
          .addScaledVector(a.p, -a.p.dot(a.h))
          .normalize();
        if (!a.d && a.f > 0.5) {
          a.d = 1;
          this.noter('pointepieds', a.p);
        }
        if (!beau) {
          a.st = 'attend';
          a.d = 0;
          a.t = 6;
        } else if (a.t <= 0) {
          a.st = 'vole';
          a.t = rnd(11, 16);
          a.T = a.t;
          a.y0 = a.y;
          a.d = 0;
          a.hm = rnd(0.7, 1.5);
          V.n++;
          this.noter('envolfil', a.p);
        }
      } else if (a.st === 'vole') {
        const u = 1 - Math.max(0, a.t) / a.T;
        a.h.copy(V.w).addScaledVector(a.p, -a.p.dot(V.w)).normalize();
        _o1.crossVectors(a.p, a.h);
        a.p
          .addScaledVector(a.h, dt * (0.008 + 0.011 * Math.sin(Math.PI * u)))
          .addScaledVector(_o1, dt * 0.005 * Math.sin(this.t * 0.8 + a.ph))
          .normalize();
        const g = Math.max(Planete.rayonDuSol(a.p), R) + 0.03;
        a.y = Math.max(g, (a.y0 - Planete.rayonDuSol(a.s.p)) * (1 - u) + g + a.hm * Math.sin(Math.PI * Math.pow(u, 0.8)));
        if (a.t <= 0) {
          if (Planete.convientAuxFleurs(a.p)) {
            V.F.push({ p: a.p.clone(), h: a.h.clone(), l: rnd(0.2, 0.42), y: rnd(0.05, 0.12), y2: rnd(0.03, 0.13), ph: rnd(0, 9), k: 0 });
            if (V.F.length > (SUR_TELEPHONE ? 24 : 44)) V.F.shift();
            if (V.F.length === 6) this.noter('filvierge', a.p);
          }
          a.st = 'attend';
          a.t = rnd(2, 7);
        }
      }
    }
    for (const f of V.F) f.k = clamp(f.k + (sais ? dt * 0.5 : -dt * 0.08), 0, 1);
    if (!sais && V.F.length && V.F[0].k <= 0) V.F = [];
  }

  dessinerAirs(now, see) {
    const V = this.V;
    if (!V) return;
    const ms = 1.3,
      fil = (p, h, r, l, pitch, ep) => {
        Dessin.repereEn(p, h, r, 1, pitch, 0);
        _oS.copy(_zM);
        Dessin.attacher(_oT, _oS, 0, 0, l / 2);
        _oT.scale(_o1.set(ep, ep, l));
        Dessin.ajouter(otFil, _oT);
      };
    if (V.k > 0.03 && see(V.c))
      for (const s of V.S) {
        Dessin.repereEn(
          s.p,
          Dessin.tourDeFace(s.p, s.h),
          Planete.rayonDuSol(s.p) - 0.006,
          ms * s.s * V.k,
          0.07 * leVent * Math.sin(now * 1.8 + s.ph),
          0.05 * Math.sin(now * 1.3 + s.ph)
        );
        _oS.copy(_zM);
        Dessin.ajouter(otHer, _oS);
      }
    for (const a of V.A) {
      if (a.st === 'attend' || !see(a.p)) continue;
      const v = a.st === 'vole',
        pt = a.st === 'pointe';
      let py = a.y;
      Dessin.repereEn(
        a.p,
        a.h,
        py,
        1.5 * a.sc,
        a.st === 'monte' ? -1.4 : pt ? 0.75 * a.f : 0.25 * Math.sin(now * 2 + a.ph),
        v ? 0.3 * Math.sin(now * 1.7 + a.ph) : 0,
        0
      );
      _oS.copy(_zM);
      Dessin.ajouter(otAra, _oS);
      if (a.f > 0.05)
        fil(
          a.p,
          a.h,
          a.y + 0.03,
          0.62 * a.f,
          v ? -1.05 + 0.16 * Math.sin(now * 1.4 + a.ph) : -0.75 + 0.14 * Math.sin(now * 2.2 + a.ph),
          0.0042
        );
    }
    for (const f of V.F)
      if (f.k > 0.03 && see(f.p))
        fil(
          f.p,
          f.h,
          Planete.rayonDuSol(f.p) + f.y,
          f.l * f.k,
          -(f.y2 - f.y) / f.l + 0.05 * Math.sin(now * 1.5 + f.ph),
          0.003 + 0.0016 * Math.max(0, Math.sin(now * 2.3 + f.ph))
        );
  }

  hamstersAuDepart() {
    this.H = null;
    const T = this.G[0] && this.G[0].tr,
      o = T ? T.p : contemplation.vc,
      ok = q =>
        Planete.estLibrePourPousser(q) &&
        Planete.altitude(q) > 0.014 &&
        Planete.pente(q) < 0.5 &&
        !(grandEte.c && Sphere.distance(q, grandEte.c) < 0.09) &&
        !(this.V && Sphere.distance(q, this.V.c) < 0.06) &&
        !this.G.some(G => G.M.some(m => Sphere.distance(m.p, q) < 0.016));
    let c = null;
    for (const r of [0.1, 0.2, 0.5]) {
      c = Sphere.autourDe(o, r, ok, 40);
      if (c) break;
    }
    if (!c) return;
    const c2 = Sphere.autourDe(c, 0.1, q => ok(q) && Sphere.distance(q, c) > 0.055, 40);
    this.H = {
      c,
      N: [],
      B: [c, c2]
        .filter(Boolean)
        .map(
          (t, i) =>
            new Hamster({
              i,
              tr: t,
              p: t.clone(),
              h: Sphere.capAuHasard(t),
              st: 'trou',
              t: 2 + i * 5,
              j: 0,
              k: 0,
              g: 0,
              n: 0,
              y: 0,
              ph: rnd(0, 9),
              moving: 0
            })
        )
    };
  }

  vivreHamsters(dt) {
    const H0 = this.H;
    if (!H0) return;
    const sais = otAut();
    if (sais && H0.N.length < 9 && (H0.nt = (H0.nt || 0) - dt) <= 0) {
      H0.nt = 1.6;
      const q = Sphere.autourDe(H0.c, 0.075, q => Planete.estLibrePourPousser(q) && H0.B.every(b => Sphere.distance(q, b.tr) > 0.012), 6);
      if (q) H0.N.push({ p: q, h: Sphere.capAuHasard(q), k: 0 });
    }
    for (const n of H0.N) n.k = clamp(n.k + (sais ? dt * 1.5 : -dt * 0.3), 0, 1);
    if (!sais) H0.N = H0.N.filter(n => n.k > 0);
    for (const b of H0.B) {
      b.t -= dt;
      b.moving = 0;
      const ac = sais && !Planete.pleut(b.tr) && otEl(b.tr) > -0.5,
        pr =
          b.st !== 'trou' &&
          b.st !== 'rentre' &&
          (b.vt = (b.vt || 0) - dt) <= 0 &&
          ((b.vt = 0.4), Sphere.plusProcheParmi([...betes.foxes, ...betes.wolves, ...(grandEte.H ? [] : [])], b.p, 0.07));
      if (pr || (b.st !== 'trou' && !ac && b.st !== 'rentre')) {
        b.st = 'rentre';
        b.pe = pr ? 1 : 0;
        b.tg = null;
        if (pr) this.noter('hamsterfile', b.p);
      }
      if (b.st === 'trou') {
        b.k = Math.max(0, b.k - dt * 3);
        if (b.j > 0 && b.k <= 0) {
          b.j = Math.max(0, b.j - dt * 0.6);
          if (b.j <= 0) {
            b.g++;
            if (b.g % 3 === 0) this.noter('grenier', b.tr);
          }
        }
        if (b.t <= 0 && ac && b.j <= 0) {
          b.st = 'guet';
          b.t = 2.4;
          b.p.copy(b.tr);
          b.pe = 0;
        }
      } else if (b.st === 'guet') {
        b.k = Math.min(1, b.k + dt * 2);
        if (b.t <= 0) {
          b.st = 'va';
          b.tg = null;
        }
      } else if (b.st === 'va') {
        if (!b.tg || !H0.N.includes(b.tg)) {
          b.tg = H0.N.filter(n => n.k > 0.9 && !H0.B.some(o => o !== b && o.tg === n)).sort(
            (x, y) => Sphere.distance(x.p, b.p) - Sphere.distance(y.p, b.p)
          )[0];
          if (!b.tg) {
            if (b.t < -4) {
              b.st = 'rentre';
            }
            continue;
          }
        }
        Animal.tournerVers(b, b.tg.p, dt * 5);
        if (epVers(b, b.tg.p, 0.021, dt, 6) || Sphere.distance(b.p, b.tg.p) < 0.0062) {
          b.st = 'bourre';
          b.t = 1.7;
          H0.N.splice(H0.N.indexOf(b.tg), 1);
          b.tg = null;
        }
      } else if (b.st === 'bourre') {
        b.j = Math.min(1, b.j + dt * 0.25);
        if (b.t <= 0) {
          if (b.j > 0.95) {
            b.st = 'rentre';
            this.noter('bajoues', b.p);
          } else {
            b.st = Math.random() < 0.25 ? 'guet' : 'va';
            b.t = 1.4;
          }
        }
      } else if (b.st === 'rentre') {
        if (epVers(b, b.tr, b.pe ? 0.042 : 0.018, dt, 6)) {
          b.st = 'trou';
          b.t = b.pe ? rnd(7, 12) : rnd(4, 7);
        }
      }
    }
  }

  dessinerHamsters(now, see) {
    const H0 = this.H;
    if (!H0 || !see(H0.c)) return;
    for (const n of H0.N) {
      Dessin.repereEn(n.p, n.h, Planete.rayonDuSol(n.p), 1.5 * n.k, 0, 0.5);
      _oS.copy(_zM);
      Dessin.ajouter(otGra, _oS);
    }
    for (const b of H0.B) {
      Dessin.repereEn(
        b.tr,
        Dessin.tourDeFace(b.tr, H0.d || (H0.d = Sphere.capAuHasard(b.tr))),
        Planete.rayonDuSol(b.tr) - 0.004,
        1.25,
        0,
        0
      );
      _oS.copy(_zM);
      Dessin.ajouter(otTrou, _oS);
      if (b.k < 0.03) continue;
      const sit = b.st === 'guet' || b.st === 'bourre',
        g = Math.abs(Math.sin(now * (b.pe ? 19 : 13) + b.ph));
      b.as = (b.as || 0) + ((sit ? 1 : 0) - (b.as || 0)) * 0.2;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        Planete.rayonDuSol(b.p) + (b.moving ? 0.012 * g : 0) - 0.05 * (1 - b.k),
        1.3 * (0.6 + 0.4 * b.k),
        -0.95 * b.as + (b.moving ? 0.09 * Math.sin(now * 13 + b.ph) : 0),
        b.moving ? 0.05 * Math.sin(now * 13 + b.ph) : 0,
        sit && b.st === 'guet' ? 0.5 * Math.sin(now * 1.7 + b.ph) : 0
      );
      _oS.copy(_zM);
      Dessin.ajouter(otHam, _oS);
      for (const k of [1, -1]) {
        const j = (0.35 + 0.85 * b.j) * (b.st === 'bourre' ? 1 + 0.1 * Math.sin(now * 16) : 1);
        Dessin.attacher(_oT, _oS, k * (0.022 + 0.015 * b.j), 0.06, 0.06 - 0.012 * b.j);
        _oT.scale(_o1.set(j, j, j * 1.15));
        Dessin.ajouter(otJou, _oT, _zc.set('#e6b078'));
      }
      if (b.st === 'bourre' && b.t > 0.5) {
        Dessin.attacher(_oT, _oS, 0, 0.042, 0.098 + 0.003 * Math.sin(now * 18));
        Dessin.ajouter(otGra, _oT);
      }
    }
  }

  rester(p) {
    if (!this.on) return;
    const q = Sphere.autourDe(p, 0.035, q => Planete.convientALaMarche(q) && Sphere.distance(q, p) > 0.016, 20) || p.clone();
    const cc = { p: q, t: 120, sau: 1 };
    betes.carcass.push(cc);
    this.C.push({ p: q, h: Sphere.capAuHasard(q), t: 0, k: 1, f: null, cc });
    if (this.C.length > 5) this.C.shift();
  }

  vivreRestes(dt) {
    for (const c of this.C) {
      c.t += dt;
      if (c.fini) c.cc.t = Math.min(c.cc.t, 0.1);
      if (!c.cb && !c.f && corbeaux.some(o => o.cz && o.cz.job === 'scav' && o.cz.cc === c.cc && Sphere.distance(o.p, c.p) < 0.02)) {
        c.cb = 1;
        this.noter('corbeauplat', c.p);
      }
      if (c.t > 150 || c.fini) c.k -= dt * 0.3;
      if (!c.f && !c.fini && c.t > 5 && (c.ct = (c.ct || 0) - dt) <= 0) {
        c.ct = 3;
        const f = betes.foxes
          .filter(f => !f.ot && !f.et && etLibre('fox', f) && Sphere.distance(f.p, c.p) < 1.1 && !Horloge.faitNuit(f.p))
          .sort((a, b) => Sphere.distance(a.p, c.p) - Sphere.distance(b.p, c.p))
          .find(f => etSecPied(f.p, c.p));
        if (f) {
          c.f = f;
          f.ot = { c, t: 0, st: 'va' };
        }
      }
    }
    this.C = this.C.filter(c => c.k > 0);
  }

  renard(f, dt) {
    const J = f.ot,
      c = J.c;
    const fin = () => {
      f.ot = null;
      c.f = null;
      f.st = 'walk';
      f.tg = null;
      f.moving = 0;
      f.cd = Math.max(f.cd || 0, 14);
      return false;
    };
    if (!this.on || !this.C.includes(c)) return fin();
    J.t += dt;
    f.sniff = 0;
    if (J.st === 'va') {
      const B = betes.bears.some(b => Sphere.distance(b.p, c.p) < 0.02);
      if (J.t > 80) return fin();
      const d = Sphere.distance(f.p, c.p);
      if (d < (B ? 0.05 : 0.027)) {
        f.moving = 0;
        Animal.orienter(f, c.p, Math.min(1, dt * 3));
        if (!B) {
          J.st = 'mange';
          J.t = 0;
        }
      } else Animal.marcherVers(f, c.p, 0.012 * (1 + Math.min(1, d * 1.5)), dt, Planete.convientALaMarche);
    } else {
      f.moving = 0;
      f.st = 'eat';
      Animal.orienter(f, c.p, Math.min(1, dt * 3));
      if (J.t > 9) {
        c.fini = 1;
        this.noter('partage', f.p);
        return fin();
      }
    }
    return true;
  }

  brumeAuDepart() {
    this.B = null;
    const D = contemplation.walkers.find(e => e.kind === 'deer'),
      o = D ? D.hc : contemplation.vc,
      ok = q => Planete.convientAuxFleurs(q) && Planete.altitude(q) < 0.06;
    let c = null,
      bh = 9;
    for (let i = 0; i < 40; i++) {
      const q = Sphere.autourDe(o, 0.16, ok, 2);
      if (q && Planete.altitude(q) < bh) {
        bh = Planete.altitude(q);
        c = q;
      }
    }
    if (!c) return;
    const B = [];
    for (let i = 0; i < OTM.br; i++) {
      const q = Sphere.autourDe(
        c,
        0.2,
        q => Planete.altitude(q) > -0.004 && Planete.altitude(q) < bh + 0.035 && !Planete.estPolaire(q),
        14
      );
      if (q) B.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.4), y: rnd(0.05, 0.2), ph: rnd(0, 9) });
    }
    this.B = { c, B, k: 0, dit: 0 };
  }

  vivreBrume(dt) {
    const B = this.B;
    if (!B) return;
    const el = otEl(B.c),
      w = otAut() && otMonte(B.c) && el > -0.3 && el < 0.5 && !Planete.pleut(B.c) ? (el < 0.22 ? 1 : (0.5 - el) / 0.28) : 0;
    B.k += (w - B.k) * Math.min(1, dt * 0.35);
    if (B.k > 0.7 && el > -0.02 && !B.dit) {
      B.dit = 1;
      this.noter('merbrume', B.c);
    }
    if (B.k < 0.05) B.dit = 0;
  }

  dessinerBruissement(now, see) {
    const B = this.B;
    if (!B || B.k < 0.02 || !see(B.c)) return;
    otBru.material.opacity = 0.66 * B.k;
    for (const b of B.B)
      for (let j = 0; j < 2; j++) {
        const a = now * 0.05 + b.ph;
        Sphere.decaler(b.p, 0.008 + 0.004 * j, a * (j ? -1 : 1), _o1);
        Dessin.repereEn(
          _o1,
          b.h,
          Planete.rayonDuSol(_o1) + b.y + j * 0.09 + 0.012 * Math.sin(now * 0.4 + b.ph),
          b.s * (1 - 0.25 * j),
          0.1 * Math.sin(b.ph),
          0.1 * Math.cos(b.ph)
        );
        _oS.copy(_zM);
        Dessin.ajouter(otBru, _oS);
      }
  }

  toucher(p) {
    if (!this.on) return;
    const D = this.D;
    if (D && D.st === 'dort' && Sphere.distance(p, D.c) < 0.09) {
      for (const b of D.E) if (Sphere.distance(b.p, p) < 0.05) b.hop = rnd(0.8, 1);
      Sons.bruit('flap', p);
      Sons.bruit('jase', p);
    }
    for (const G of this.G) if (G.sp === 3) for (const m of G.M) if (Sphere.distance(m.p, p) < 0.022) otPouf(m);
    for (const l of this.L) if (Sphere.distance(l.p, p) < 0.016) l.tx = 4;
    if (this.H)
      for (const b of this.H.B)
        if (b.st !== 'trou' && b.st !== 'rentre' && Sphere.distance(b.p, p) < 0.035) {
          b.st = 'rentre';
          b.pe = 1;
          b.tg = null;
          this.noter('hamsterfile', b.p);
        }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const D = this.D;
    if (D && ecosysteme.si >= 2)
      L.push({
        k: 'etourneau',
        p: D.c,
        d: D.st === 'soir' ? 16.5 : 13.6,
        w: D.st === 'soir' || D.st === 'pose' || D.st === 'part' ? 34 : D.st === 'dort' ? (D.t < 25 ? 14 : 4) : 0.8
      });
    if (!otAut()) return;
    const G = this.G.filter(G => G.on);
    if (G.length) {
      const g = G.reduce((a, b) => (a.t < b.t ? a : b));
      L.push({ k: 'cepe', p: g.c, d: 12.5, w: g.t < 16 ? 16 : 5 });
    }
    if (this.H && this.H.B.some(b => b.k > 0.5)) L.push({ k: 'hamster', p: this.H.B.find(b => b.k > 0.5).p, d: 12.5, w: 12 });
    if (this.V && this.V.A.some(a => a.st === 'pointe' || a.st === 'vole')) L.push({ k: 'filvierge', p: this.V.c, d: 12.7, w: 12 });
    if (this.B && this.B.k > 0.4) L.push({ k: 'brume', p: this.B.c, d: 14.4, w: 18 });
    for (const c of this.C) if (c.f && c.f.ot && c.f.ot.st === 'mange') L.push({ k: 'fox', p: c.p, d: 13, w: 14 });
  }

  compterVies(a) {
    if (!this.on) return;
    const b = this.H && this.H.B.find(b => b.k > 0.8);
    if (b) a('hamster', b.p, 9, b);
    const l = this.L.find(l => l.k > 0.8);
    if (l) a('limace', l.p, 4, l);
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const D = this.D;
    if (D && (D.E.length || ecosysteme.si >= 2)) L.push({ k: 'etourneau', p: D.c, o: D, t: otTD(D) });
    if (this.F)
      L.push({
        k: 'faucon',
        p: this.F.p,
        o: this.F,
        t: this.F.st === 'pique' ? 'Le faucon plonge dans la nuée' : 'Un faucon pèlerin tourne au-dessus'
      });
    for (const G of this.G)
      if (G.on && G.t > 3) L.push({ k: 'cepe', p: G.c, o: G, t: G.t < 12 ? 'Ils poussent pendant que vous regardez' : OTN[G.sp] });
    for (const l of this.L)
      if (l.k > 0.5)
        L.push({
          k: 'limace',
          p: l.p,
          o: l,
          t: l.tx > 0 ? 'La limace se fait toute petite' : l.st === 'mange' ? 'Une limace goûte un chapeau' : 'Une limace a tout son temps'
        });
    if (this.H)
      for (const b of this.H.B)
        if (b.k > 0.5 && b.st !== 'trou') L.push({ k: 'hamster', p: b.p, o: b, t: otTH(b) });
        else if (otAut() || ecosysteme.si === 3)
          L.push({
            k: 'hamster',
            p: b.tr,
            o: b,
            t: ecosysteme.si === 3 ? 'Dessous, un hamster dort sur ses provisions' : 'Un terrier, et un grenier au fond'
          });
    if (this.V) for (const a of this.V.A) if (a.st !== 'attend') L.push({ k: 'filvierge', p: a.p, o: a, t: a.inclinerSonFil() });
    for (const c of this.C)
      L.push({
        k: 'ours',
        p: c.p,
        o: c,
        t: c.cb
          ? 'Les corbeaux nettoient l’assiette de l’ours'
          : c.f && c.f.ot && c.f.ot.st === 'mange'
            ? 'Le renard finit l’assiette de l’ours'
            : 'L’ours a laissé les arêtes'
      });
    if (this.B && this.B.k > 0.4) L.push({ k: 'brume', p: this.B.c, o: this.B, t: 'La brume a rempli le creux du pré' });
  }
}
const grandAutomne = new GrandAutomne();
const OTM = SUR_TELEPHONE ? { et: 32, ros: 44, ch: 6, ar: 7, br: 16 } : { et: 52, ros: 74, ch: 8, ar: 11, br: 26 };
const _o1 = new V3(),
  _o2 = new V3(),
  _o3 = new V3(),
  _o4 = new V3(),
  _oS = new THREE.Matrix4(),
  _oT = new THREE.Matrix4();
const otAut = () => ecosysteme.si === 2,
  otEl = p => p.dot(directionDuSoleil),
  otDoux = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
/* le soleil monte-t-il, vu d'ici ? */
const otMonte = p => {
  const a = (heureDuMonde / 90) * TAU;
  return p.z * Math.cos(a) - p.x * Math.sin(a) > 0;
};

/* ---------- le dortoir des étourneaux ---------- */
const otRos = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0045, 0.007, 0.5, 5), '#b9a25a', Forme.placeSimple(0, 0.25, 0)],
    [Forme.cylindre(0.014, 0.014, 0.085, 7), '#6b3f22', Forme.placeSimple(0, 0.47, 0)],
    [Forme.cylindre(0.002, 0.003, 0.05, 4), '#d8c27a', Forme.placeSimple(0, 0.53, 0)],
    [Forme.boite(0.011, 0.34, 0.003), '#a9b04e', Forme.placeSimple(0.022, 0.17, 0.004, 1, 1, 1, 0, 0.3, -0.13)],
    [Forme.boite(0.01, 0.3, 0.003), '#c9ac50', Forme.placeSimple(-0.02, 0.15, -0.006, 1, 1, 1, 0, -0.5, 0.15)]
  ]),
  OTM.ros,
  0.005
);
const otEtC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.04, 9, 7), '#2b2733', Forme.placeSimple(0, 0.04, 0, 0.85, 0.82, 1.45)],
    [Forme.sphere(0.028, 8, 6), '#2f3d4a', Forme.placeSimple(0, 0.062, 0.046)],
    [Forme.cone(0.0075, 0.034, 5), '#e2b84a', Forme.placeSimple(0, 0.06, 0.082, 1, 1, 1, Math.PI / 2)],
    [Forme.boite(0.026, 0.007, 0.042), '#1f1b26', Forme.placeSimple(0, 0.038, -0.068)],
    ...[
      [0.02, 0.062, 0.01],
      [-0.018, 0.064, -0.012],
      [0.012, 0.066, -0.03],
      [-0.026, 0.05, 0.018],
      [0.03, 0.048, -0.014],
      [-0.01, 0.07, 0.012]
    ].map(([x, y, z]) => [Forme.sphere(0.0042, 4, 3), '#efe3c8', Forme.placeSimple(x, y, z)]),
    [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(0.02, 0.068, 0.058)],
    [Forme.sphere(0.0045, 5, 4), '#ffffff', Forme.placeSimple(-0.02, 0.068, 0.058)]
  ]),
  OTM.et,
  0.006
);
const otEtW = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.075, 0.005, 0.042), '#25212d', Forme.placeSimple(k * 0.037, 0, 0)],
      [Forme.boite(0.045, 0.005, 0.026), '#383243', Forme.placeSimple(k * 0.09, 0, -0.006)]
    ]),
    OTM.et
  )
);
const otRive = q => {
  const h = Planete.altitude(q);
  return h > -0.013 && h < 0.007 && !Planete.estPolaire(q);
};

const otTige = r => 0.56 * 1.15 * r.s;
const otPied = r => Math.max(Planete.rayonDuSol(r.p) - 0.01, R - 0.03);
function otNuee(p) {
  const F = czFlock(p);
  F.murm = 1;
  F.k = { n: 'étourneaux', c: '#2c2833', w: '#201c26' };
  F.sp = 0.012;
  F.alt = 1.9;
  F.life = 120;
  F.n = OTM.et;
  F.birds = Array.from({ length: F.n }, (_, i) => ({ dx: rnd(-0.09, 0.09), dy: rnd(-0.09, 0.09), ph: rnd(0, 9), i }));
  contemplation.flocks.push(F);
  return F;
}
function otPlaces(D, n) {
  return Array.from({ length: n }, (_, i) => {
    const r = D.R[i % D.R.length];
    return new Etourneau({
      i,
      r,
      e: (i / D.R.length) | 0,
      p: r.p.clone(),
      y: otPied(r) + otTige(r),
      h: Sphere.capAuHasard(r.p),
      st: 'dort',
      t: 0,
      dl: 0,
      k: 1,
      ph: rnd(0, 9),
      hop: 0
    });
  });
}

/* le faucon : il plonge dans la nuée, elle s'ouvre, il recommence */
const otFaC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.06, 10, 8), '#56657a', Forme.placeSimple(0, 0.06, 0, 0.85, 0.8, 1.55)],
    [Forme.sphere(0.052, 9, 7), '#f0e8da', Forme.placeSimple(0, 0.048, 0.012, 0.86, 0.74, 1.4)],
    [Forme.sphere(0.036, 9, 7), '#3a4656', Forme.placeSimple(0, 0.082, 0.085)],
    [Forme.sphere(0.022, 7, 5), '#f4ede0', Forme.placeSimple(0, 0.066, 0.098)],
    [Forme.cone(0.009, 0.026, 5), '#e8b93c', Forme.placeSimple(0, 0.074, 0.123, 1, 1, 1, Math.PI / 2 + 0.4)],
    [Forme.sphere(0.0065, 5, 4), '#111111', Forme.placeSimple(0.026, 0.088, 0.104)],
    [Forme.sphere(0.0065, 5, 4), '#111111', Forme.placeSimple(-0.026, 0.088, 0.104)],
    [Forme.boite(0.05, 0.009, 0.1), '#4c5a6c', Forme.placeSimple(0, 0.058, -0.12)],
    [Forme.boite(0.052, 0.01, 0.012), '#e8e0d0', Forme.placeSimple(0, 0.058, -0.165)]
  ]),
  1,
  0.008
);
const otFaW = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.1, 0.008, 0.075), '#56657a', Forme.placeSimple(k * 0.05, 0, 0)],
      [Forme.boite(0.1, 0.007, 0.05), '#435062', Forme.placeSimple(k * 0.14, 0, -0.016, 1, 1, 1, 0, k * 0.25)],
      [Forme.cone(0.024, 0.1, 4), '#333e4d', Forme.placeSimple(k * 0.22, 0, -0.045, 1, 1, 0.3, 0, 0, (k * -Math.PI) / 2)]
    ]),
    1,
    0.006
  )
);

/* ---------- les champignons d'une nuit, la limace et la vesse-de-loup ---------- */
const otDem = (r, w, h) => new THREE.SphereGeometry(r, w, h, 0, TAU, 0, Math.PI / 2);
const OTG = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 7), '#efe2c6', Forme.placeSimple(0, 0.024, 0, 1, 1.15, 1)],
      [Forme.cylindre(0.017, 0.023, 0.05, 8), '#eadcbd', Forme.placeSimple(0, 0.045, 0)],
      [Forme.cylindre(0.045, 0.04, 0.014, 12), '#d9cf96', Forme.placeSimple(0, 0.068, 0)],
      [otDem(0.052, 12, 6), '#8a4f28', Forme.placeSimple(0, 0.072, 0, 1, 0.74, 1)],
      [otDem(0.028, 9, 4), '#a5683a', Forme.placeSimple(0.008, 0.092, 0.008, 1, 0.66, 1)]
    ]),
    24,
    0.006
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.034, 0.07, 10), '#f2b030', Forme.placeSimple(0, 0.038, 0, 1, 1, 1, Math.PI)],
      [new THREE.TorusGeometry(0.03, 0.0085, 6, 12), '#ffc848', Forme.placeSimple(0, 0.073, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.cone(0.02, 0.044, 8), '#f0a828', Forme.placeSimple(0.04, 0.023, 0.014, 1, 1, 1, Math.PI, 0, 0.2)],
      [new THREE.TorusGeometry(0.017, 0.0055, 5, 10), '#ffcf5a', Forme.placeSimple(0.044, 0.045, 0.014, 1, 1, 1, Math.PI / 2)]
    ]),
    24,
    0.005
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.011, 0.1, 7), '#f7f2e8', Forme.placeSimple(0, 0.05, 0)],
      [Forme.sphere(0.026, 9, 8), '#f4eee2', Forme.placeSimple(0, 0.092, 0, 0.85, 1.6, 0.85)],
      [Forme.cylindre(0.0235, 0.025, 0.012, 10), '#7a6a64', Forme.placeSimple(0, 0.06, 0)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.cone(0.0055, 0.013, 4),
        '#c9ab86',
        MR(0.0215 * Math.cos(i * 2.4), 0.075 + i * 0.0052, 0.0215 * Math.sin(i * 2.4), 1, 1, 1, 0, 0, -0.9 * Math.cos(i * 2.4))
      ])
    ]),
    24,
    0.005
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 10, 8), '#efe6d4', Forme.placeSimple(0, 0.034, 0, 1, 0.95, 1)],
      [Forme.cylindre(0.014, 0.019, 0.02, 8), '#e2d6c0', Forme.placeSimple(0, 0.008, 0)],
      [Forme.sphere(0.0075, 6, 4), '#8a7350', Forme.placeSimple(0, 0.064, 0, 1, 0.5, 1)]
    ]),
    24,
    0.006
  )
];
const otLim = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.016, 9, 7), '#c8602c', Forme.placeSimple(0, 0.012, 0, 0.85, 0.75, 2.5)],
    [Forme.sphere(0.0135, 8, 6), '#dd7a3c', Forme.placeSimple(0, 0.0185, 0.012, 0.85, 0.7, 1.5)],
    [Forme.boite(0.026, 0.003, 0.084), '#e6a05a', Forme.placeSimple(0, 0.0025, 0)],
    ...[1, -1].flatMap(k => [
      [Forme.cylindre(0.0016, 0.002, 0.02, 4), '#b05020', MR(k * 0.006, 0.027, 0.036, 1, 1, 1, 0.35, 0, k * -0.25)],
      [Forme.sphere(0.003, 5, 4), '#2a1810', Forme.placeSimple(k * 0.0085, 0.037, 0.0395)]
    ])
  ]),
  3,
  0.004
);

const otPousse = (p, sp, i) => ({
  p,
  sp,
  h: Sphere.capAuHasard(p),
  s: rnd(0.75, 1.3),
  dl: i * 1.1 + rnd(0, 0.8),
  k: 0,
  eat: 0,
  pf: 0,
  sq: 0
});
function otPouf(m) {
  if (m.pf > 0 || m.k < 0.8) return;
  m.pf = 7;
  m.sq = 1;
  for (let i = 0; i < 12; i++)
    lancerParticule(
      0,
      _o1
        .copy(m.p)
        .multiplyScalar(Planete.rayonDuSol(m.p) + 0.085 * m.s)
        .clone(),
      m.p,
      rnd(-0.12, 0.12),
      rnd(0.25, 0.6),
      rnd(1.4, 2.6),
      rnd(0.02, 0.045),
      pick(['#c4b28a', '#b09a70', '#d2c49e']),
      -0.06
    );
  Sons.bruit('pouf', m.p);
  grandAutomne.noter('spores', m.p);
}

/* ---------- les petites araignées prennent l'air ---------- */
const otHer = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0025, 0.005, 0.3, 5), '#c9b060', Forme.placeSimple(0, 0.15, 0)],
    [Forme.boite(0.007, 0.2, 0.002), '#a8b050', Forme.placeSimple(0.012, 0.1, 0, 1, 1, 1, 0, 0, -0.14)],
    [Forme.boite(0.007, 0.17, 0.002), '#d0b868', Forme.placeSimple(-0.012, 0.085, 0.004, 1, 1, 1, 0, 0, 0.17)],
    ...[0, 1, 2, 3].map(i => [
      Forme.sphere(0.0062, 5, 4),
      '#e2c987',
      Forme.placeSimple(i % 2 ? 0.004 : -0.004, 0.27 + i * 0.011, 0, 0.8, 1.5, 0.8)
    ])
  ]),
  14,
  0.0035
);
const otAra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 8, 6), '#6b4a2c', Forme.placeSimple(0, 0.012, -0.012, 0.95, 0.9, 1.15)],
    [Forme.sphere(0.0085, 7, 5), '#8a6238', Forme.placeSimple(0, 0.01, 0.006)],
    [Forme.sphere(0.0045, 5, 4), '#e8d2a0', Forme.placeSimple(0, 0.0215, -0.014, 1.4, 0.5, 0.5)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2, 3].map(i => [
        Forme.boite(0.02, 0.0022, 0.0022),
        '#4a321c',
        MR(k * 0.014, 0.0095, 0.014 - i * 0.0072, 1, 1, 1, 0, k * (-0.55 + i * 0.36), k * -0.35)
      ])
    )
  ]),
  OTM.ar,
  0.0022
);
const otFil = Forme.enNombre(
  Forme.boite(1, 1, 1),
  OTM.ar + 46,
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.72, depthWrite: false })
);

/* ---------- le hamster et son grenier ---------- */
const otHam = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 8), '#c98a4a', Forme.placeSimple(0, 0.048, -0.008, 0.95, 0.9, 1.2)],
    [Forme.sphere(0.043, 9, 7), '#2f2622', Forme.placeSimple(0, 0.032, 0.002, 0.9, 0.72, 1.15)],
    [Forme.sphere(0.036, 9, 7), '#d59a58', Forme.placeSimple(0, 0.068, 0.052, 1, 0.95, 1)],
    [Forme.sphere(0.017, 7, 5), '#fff4e4', Forme.placeSimple(0, 0.058, 0.082, 1.1, 0.8, 0.8)],
    [Forme.sphere(0.005, 5, 4), '#e88a8a', Forme.placeSimple(0, 0.064, 0.096)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0115, 6, 5), '#b87a40', Forme.placeSimple(k * 0.024, 0.102, 0.042, 1, 1, 0.5)],
      [Forme.sphere(0.0062, 6, 5), '#111111', Forme.placeSimple(k * 0.021, 0.077, 0.078)],
      [Forme.sphere(0.01, 6, 4), '#f7d9c0', Forme.placeSimple(k * 0.024, 0.007, 0.03, 0.8, 0.6, 1.5)],
      [Forme.sphere(0.011, 6, 4), '#f7d9c0', Forme.placeSimple(k * 0.027, 0.007, -0.034, 0.8, 0.6, 1.5)],
      [Forme.sphere(0.017, 6, 5), '#fff0dc', Forme.placeSimple(k * 0.038, 0.05, 0.022, 0.5, 0.8, 0.9)]
    ])
  ]),
  2,
  0.006
);
const otJou = Forme.enNombre(Forme.assembler([[Forme.sphere(0.021, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0)]]), 4),
  otGra = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0095, 7, 5), '#b87830', Forme.placeSimple(0, 0.011, 0, 0.85, 1.25, 0.85)],
      [otDem(0.0105, 7, 4), '#6f4a24', Forme.placeSimple(0, 0.0155, 0, 1, 0.8, 1)],
      [Forme.cylindre(0.0016, 0.0016, 0.007, 4), '#5a3a1c', Forme.placeSimple(0, 0.026, 0)]
    ]),
    18,
    0.003
  );
const otTrou = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 6), '#9a7348', Forme.placeSimple(0, -0.012, 0, 1.25, 0.62, 1.15)],
    [Forme.cylindre(0.026, 0.026, 0.012, 12), '#231811', Forme.placeSimple(0, 0.0165, 0.016, 1, 1, 1, 0.42)],
    [Forme.sphere(0.014, 6, 4), '#ab8354', Forme.placeSimple(0.055, 0.002, 0.02, 1, 0.6, 1)],
    [Forme.sphere(0.011, 6, 4), '#8d6840', Forme.placeSimple(-0.05, 0.002, 0.035, 1, 0.6, 1)]
  ]),
  2
);

/* ---------- les restes du saumon ---------- */
const otArr = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 8, 6), '#c86a5a', Forme.placeSimple(0, 0.014, 0.075, 0.7, 0.6, 1.2)],
    [Forme.sphere(0.005, 5, 4), '#1a1412', Forme.placeSimple(0.015, 0.021, 0.085)],
    [Forme.boite(0.006, 0.006, 0.13), '#f3ead8', Forme.placeSimple(0, 0.012, 0)],
    ...[0, 1, 2, 3, 4].map(i => [Forme.boite(0.048 - i * 0.006, 0.004, 0.004), '#f3ead8', Forme.placeSimple(0, 0.013, 0.04 - i * 0.021)]),
    [Forme.cone(0.024, 0.034, 3), '#b85a50', Forme.placeSimple(0, 0.011, -0.075, 1, 0.25, 1, Math.PI / 2)]
  ]),
  6,
  0.004
);

/* ---------- la mer de brume ---------- */
const otBru = Forme.enNombre(
  new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
  OTM.br * 2,
  new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })
);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const otAll = [otRos, otEtC, ...otEtW, otFaC, ...otFaW, ...OTG, otLim, otHer, otAra, otFil, otHam, otJou, otGra, otTrou, otArr, otBru];
function otReset() {
  for (const f of betes.foxes) f.ot = null;
  Object.assign(grandAutomne, { on: 0, st: {}, D: null, F: null, G: [], L: [], H: null, V: null, C: [], B: null, ch: -1, vt: 0, t: 0 });
  for (const m of otAll) m.count = 0;
  grandAutomne.dortoirAuDepart();
  grandAutomne.champignonsAuDepart();
  grandAutomne.airsAuDepart();
  grandAutomne.hamstersAuDepart();
  grandAutomne.brumeAuDepart();
  grandAutomne.on = 1;
}
function otSim(dt) {
  if (!grandAutomne.on || relief.play) return;
  grandAutomne.t += dt;
  grandAutomne.dortoir(dt);
  grandAutomne.vivreChampignons(dt);
  grandAutomne.vivreAirs(dt);
  grandAutomne.vivreHamsters(dt);
  grandAutomne.vivreRestes(dt);
  grandAutomne.vivreBrume(dt);
  if ((grandAutomne.vt -= dt) <= 0) {
    grandAutomne.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      if (grandAutomne.D && grandAutomne.D.E.length && Regard.estAutour(grandAutomne.D.c, 0.12)) Carnet.inscrire('etourneau');
      if (grandAutomne.F && Regard.estAutour(grandAutomne.F.p, 0.25)) Carnet.inscrire('faucon');
      if (grandAutomne.H && grandAutomne.H.B.some(b => b.k > 0.8 && Regard.estAutour(b.p, 0.08))) Carnet.inscrire('hamster');
      if (grandAutomne.G.some(G => G.sp === 0 && G.on && G.t > 14 && Regard.estAutour(G.c, 0.08))) Carnet.inscrire('cepe');
      if (grandAutomne.L.some(l => l.k > 0.8 && Regard.estAutour(l.p, 0.07))) Carnet.inscrire('limace');
    }
  }
}
function otFrame(rdt, now) {
  for (const m of otAll) m.count = 0;
  if (grandAutomne.on && !relief.play) {
    const cv = Math.cos(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    grandAutomne.dorer(now, see);
    grandAutomne.dessinerChants(now, see);
    grandAutomne.dessinerAirs(now, see);
    grandAutomne.dessinerHamsters(now, see);
    for (const c of grandAutomne.C)
      if (see(c.p)) {
        Dessin.repereEn(c.p, c.h, Planete.rayonDuSol(c.p) + 0.002, 2.1 * clamp(c.k, 0, 1), 0, 0);
        _oS.copy(_zM);
        Dessin.ajouter(otArr, _oS);
      }
    grandAutomne.dessinerBruissement(now, see);
  }
  for (const m of otAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

const OTN = [
  'Des cèpes, sortis pendant la nuit',
  'Des girolles, comme des petites trompettes',
  'Des coprins chevelus, bien coiffés',
  'Des vesses-de-loup. Touchez-les, pour voir'
];
const otTD = D =>
    D.st === 'soir'
      ? 'Les étourneaux se donnent rendez-vous'
      : D.st === 'pose'
        ? 'La nuée tombe dans les roseaux'
        : D.st === 'part'
          ? 'Ils partent par vagues, comme des ronds dans l’eau'
          : D.st === 'dort'
            ? 'Les étourneaux bavardent avant de dormir'
            : 'Une roselière, encore vide',
  otTH = b =>
    ({
      guet: 'Le hamster regarde à droite, à gauche',
      va: 'Le hamster court vers une graine',
      bourre: 'Et une de plus dans la joue',
      rentre: b.pe ? 'Vite, au terrier !' : 'Les joues pleines, il rentre'
    })[b.st];

function otVoir(l) {
  const C = [],
    D = grandAutomne.D;
  if (D && ecosysteme.si >= 2 && D.st !== 'vide') C.push({ k: 'etourneau', p: D.c, o: D, z: D.st === 'soir' ? 16.5 : 13.6, t: otTD(D) });
  if (otAut()) {
    if (grandAutomne.B && grandAutomne.B.k > 0.4)
      C.push({ k: 'brume', p: grandAutomne.B.c, o: grandAutomne.B, z: 14.4, t: 'La brume a rempli le creux du pré' });
    if (grandAutomne.H) {
      const b = grandAutomne.H.B.find(b => b.k > 0.5) || grandAutomne.H.B[0];
      C.push({ k: 'hamster', p: b.p, o: b, z: 12.4, t: otTH(b) || 'Un terrier, et un grenier au fond' });
    }
    const G = grandAutomne.G.filter(G => G.on).sort((a, b) => (b.p === a.p ? a.sp - b.sp : 0));
    for (const g of [G.find(g => g.sp < 3), G.find(g => g.sp === 3)]) if (g) C.push({ k: 'cepe', p: g.c, o: g, z: 12.4, t: OTN[g.sp] });
    if (grandAutomne.V && otEl(grandAutomne.V.c) > 0.12)
      C.push({ k: 'filvierge', p: grandAutomne.V.c, o: grandAutomne.V, z: 12.6, t: 'De petites araignées attendent le vent' });
    const S = ruisseauxVivants.S && ruisseauxVivants.S.find(x => !x.fry && x.st !== 'mer');
    if (S) C.push({ k: 'saumon', p: S.p, o: S, z: 13.2, t: 'Un saumon remonte la rivière' });
  }
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift('Les feuilles tiennent encore. Un peu de patience');
    return;
  }
  grandAutomne.ch = (grandAutomne.ch + 1) % C.length;
  const c = C[grandAutomne.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
