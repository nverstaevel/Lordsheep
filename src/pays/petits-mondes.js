/* ================= v111 : les petits mondes =================
   Tout en bas, à hauteur d'herbe. Des tapis de mousse qui boivent et sèchent, des champignons d'une nuit, des gouttes qui pendent et tombent.
   Et ceux qui y vivent : cloportes, sauterelles, mantes, ténébrions du désert, et l'ours d'eau, qui sait mourir de soif et revenir. */
class Cloporte extends Animal {}
class Sauterelle extends Animal {}
class Tenebrion extends Animal {}
const MOC = SUR_TELEPHONE ? { t: 9, c: 7, f: 4, l: 3, x: 3, p: 4, s: 3, d: 3 } : { t: 18, c: 10, f: 6, l: 4, x: 5, p: 7, s: 5, d: 5 },
  MOV = () => ({ on: 0, st: {}, T: [], P: [], D: null, B: [], ti: 0, t: 0 });
class PetitsMondes extends Systeme {
  constructor() {
    super('MO');
    Object.assign(this, MOV());
  }

  recommencer() {
    Object.assign(this, MOV());
    for (const m of moAll) m.count = 0;
    if (!petitsMondesDeNuit.on) return;
    this.on = 1;
    const lib = (q, a) => rochers.every(r => r.p.dot(q) < Math.cos(a)) && this.T.every(t => Sphere.distance(t.p, q) > 0.2);
    /* la mousse : au pied des arbres, à l'ombre, et surtout du côté humide */ const C = arbres
      .filter(t => !t.dead && t.amt > 0.8)
      .map(t => ({ t, s: cielDesClimats.eau(t.p) + 0.4 * clamp(Planete.bruitDeForet(t.p), -0.5, 0.8) + Math.random() * 0.35 }))
      .sort((a, b) => b.s - a.s);
    for (const { t } of C) {
      if (this.T.length >= MOC.t) break;
      let q = null;
      for (let i = 0; i < 12 && !q; i++) {
        const x = Sphere.decaler(t.p, 0.042, rnd(0, TAU), new V3());
        if (pmBas(x) && lib(x, 0.035) && arbres.every(o => o.p.dot(x) < Math.cos(0.034))) q = x;
      }
      if (!q) continue;
      const o = {
        p: q,
        h: Sphere.capAuHasard(q),
        w: rnd(0.35, 0.8),
        i: this.T.length,
        C: [],
        F: [],
        L: [],
        V: [],
        X: [],
        ta: null,
        pmy: 0.03,
        fk: 0,
        sec: 0
      };
      for (let i = 0; i < MOC.c; i++) {
        const p = Sphere.decaler(q, 0.0031 * Math.sqrt(i) * rnd(0.85, 1.15), i * 2.4, new V3());
        o.C.push({
          p,
          h: Sphere.capAuHasard(p),
          z: rnd(0.8, 1.25) * (1.15 - i * 0.045),
          s: Math.random() < 0.5 ? rnd(0.7, 1.1) : 0,
          v: rnd(0.85, 1.12)
        });
      }
      const k = o.i % 2,
        co = pick(moChC);
      for (let i = 0; i < MOC.f; i++) {
        const p = moLieu(q, 0.0125);
        if (p) o.F.push({ p, h: Sphere.capAuHasard(p), k: i % 3 ? k : 1 - k, z: rnd(0.6, 1.3), c: co, d: rnd(0, 0.5), pmy: 0.05 });
      }
      for (let i = 0; i < MOC.l; i++) {
        const p = Sphere.decaler(q, rnd(0.009, 0.015), (i * TAU) / MOC.l + rnd(-0.3, 0.3), new V3());
        o.L.push({ p, h: Sphere.capAuHasard(p), g: rnd(0, 0.8), b: 0, vb: 0, f: 0, z: rnd(1, 1.45), r: rnd(0.8, 1.2), pmy: 0.09 });
      }
      if (o.i % 3 === 0)
        for (let i = 0; i < 2; i++) {
          const p = Sphere.decaler(q, rnd(0.012, 0.016), rnd(0, TAU), new V3());
          if (pmBas(p)) o.V.push({ p, h: Sphere.capAuHasard(p), z: rnd(0.9, 1.4), u: 0, c: 0, pmy: 0.03 });
        }
      if (o.i % 2)
        for (let i = 0; i < MOC.x; i++) {
          const p = moLieu(q, 0.012) || q.clone();
          o.X.push(new Cloporte({ p, h: Sphere.capAuHasard(p), st: 'marche', t: rnd(0, 6), k: 0, w: rnd(0, 9), i, pmy: 0.02 }));
        }
      if (!(o.i % 2)) o.ta = { p: o.C[0].p.clone(), h: Sphere.capAuHasard(q), a: rnd(0, TAU), k: 1, w: 0, pmy: 0.035 };
      this.T.push(o);
    }
    /* le pré : sauterelles et mantes */ for (let n = 0; n < MOC.p; n++) {
      const c = Sphere.chercherLieu(
        q =>
          pmBas(q) &&
          Planete.bruitDeForet(q) < 0.1 &&
          !Planete.estDesert(q) &&
          this.P.every(o => Sphere.distance(o.c, q) > 0.3) &&
          this.T.every(t => Sphere.distance(t.p, q) > 0.06),
        500
      );
      if (!c) break;
      const P = { c, p: c, S: [], M: null, L: [], n };
      for (let i = 0; i < MOC.s; i++) {
        const p = moLieu(c, 0.035) || c.clone();
        P.S.push(
          new Sauterelle({
            p,
            h: Sphere.capAuHasard(p),
            y: 0,
            u: 1,
            st: 'pose',
            t: rnd(1, 9),
            k: 1,
            z: rnd(0.85, 1.15),
            ph: rnd(0, 9),
            pmy: 0.03
          })
        );
      }
      P.M = { p: moLieu(c, 0.012) || c.clone(), t: rnd(5, 20), at: 0, k: 1, ph: rnd(0, 9), pmy: 0.13 };
      P.M.h = Sphere.capAuHasard(P.M.p);
      for (let i = 0; i < 3; i++) {
        const p = moLieu(c, 0.02);
        if (p) P.L.push({ p, h: Sphere.capAuHasard(p), g: rnd(0, 0.8), b: 0, vb: 0, f: 0, z: rnd(1.1, 1.6), r: rnd(0.8, 1.2), pmy: 0.09 });
      }
      this.P.push(P);
    }
    /* le désert : ceux qui boivent la brume */ const D = biomes.des;
    if (D) {
      const c = Sphere.chercherLieu(q => Planete.estDesert(q) && Planete.altitude(q) > 0.014 && Sphere.distance(q, D.p) < D.r * 0.85, 700);
      if (c)
        this.D = {
          c,
          p: c,
          L: Array.from({ length: MOC.d }, (_, i) => {
            const p = moLieu(c, 0.05, q => Planete.estDesert(q) && Planete.altitude(q) > 0.012) || c.clone();
            return new Tenebrion({ p, h: Sphere.capAuHasard(p), st: 'marche', t: rnd(2, 9), pi: 0, g: 0, k: 1, i, w: 0, pmy: 0.03 });
          })
        };
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.ti += dt;
    const vc = contemplation.vc,
      ras = vieNocturne.k > 0.3;
    this.t -= dt;
    const lent = this.t <= 0;
    if (lent) this.t = 0.4;
    for (const o of this.T) {
      const pres = o.p.dot(vc) > 0.97,
        w0 = o.w;
      o.w = moEau(o.p, o.w, dt);
      if (o.w < 0.14) o.sec = 1;
      if (o.sec && o.w > 0.55) {
        o.sec = 0;
        this.noter('mousseverte', o.p);
        if (o.ta) this.noter('oursdeau', o.p);
      }
      const fs = (ecosysteme.si === 2 || (ecosysteme.si === 0 && ecosysteme.f < 0.7)) && ecosysteme.snow < 0.3 && o.w > 0.3 ? 1 : 0;
      if (fs && o.fk < 0.05 && o.w > 0.5) {
        if (o.pf !== ecosysteme.year * 4 + ecosysteme.si) {
          o.pf = ecosysteme.year * 4 + ecosysteme.si;
          if (pres) this.noter('champinuit', o.p);
        }
      }
      o.fk = clamp(o.fk + (fs ? 0.03 : -0.012) * dt, 0, 1);
      const pl = Planete.pleut(o.p),
        ro = pmRosee(o.p);
      for (const l of o.L) {
        const r = moGoutte(l, o.p, dt, pl, ro);
        if (r === 2) {
          this.B.length < 40 && this.B.push({ p: Sphere.decalerVers(l.p, l.h, 0.0075), t: 0 });
          if (ras && pres && Sphere.distance(l.p, vc) < 0.03) {
            Sons.bruit('gouttelette', l.p);
            if (!(this.gd > this.ti)) {
              this.gd = this.ti + 60;
              this.noter('gouttetombe', l.p);
            }
          }
          const v = o.V.find(v => v.c <= 0 && Math.random() < 0.5);
          if (v) this.puff(v);
        }
      }
      for (const v of o.V) {
        v.c -= dt;
        v.u = Math.max(0, v.u - dt * 3);
        if (pl && v.c <= 0 && Math.random() < dt * 0.12) this.puff(v);
      }
      for (const x of o.X) {
        const actif = (Horloge.soleil(o.p) < 0.1 || o.w > 0.72) && ecosysteme.si !== 3;
        x.t -= dt;
        if (x.st === 'boule') {
          if (x.t <= 0) {
            x.st = 'marche';
            x.t = rnd(3, 8);
          }
          continue;
        }
        x.k = clamp(x.k + (actif ? 0.5 : -0.4) * dt, 0, 1);
        if (x.k < 0.1) continue;
        if (lent && contemplation.walkers.some(e => e.moving && e.p.dot(x.p) > 0.9997)) {
          this.rouler(x);
          continue;
        }
        x.moving = x.t > 1.2 ? 1 : 0;
        if (x.t <= 0) {
          x.t = rnd(3, 9);
          Sphere.decaler(o.p, rnd(0.002, 0.016), rnd(0, TAU), _mo1);
          x.b = _mo1.clone();
        }
        if (x.moving && x.b) {
          x.w += dt * 14;
          const d = Sphere.distance(x.p, x.b);
          if (d < 0.0008) {
            x.t = Math.min(x.t, 1.2);
          } else moVa(x, x.b, dt * 0.0021, dt * 4);
        }
      }
      for (const x of o.X)
        for (const y of o.X)
          if (x.i < y.i && x.k > 0.1 && y.k > 0.1) {
            const d = Sphere.distance(x.p, y.p);
            if (d < 0.0034) {
              _mo1.copy(y.p).sub(x.p);
              if (_mo1.lengthSq() < 1e-12) _mo1.copy(x.h);
              _mo1.normalize().multiplyScalar((0.0034 - d) * Math.min(1, dt * 3) * 0.5);
              y.p.add(_mo1).normalize();
              x.p.sub(_mo1).normalize();
            }
          }
      const a = o.ta;
      if (a) {
        a.k += ((o.w > 0.16 ? 1 : 0) - a.k) * Math.min(1, dt * 0.25);
        if (a.k > 0.7) {
          a.w += dt;
          a.a += dt * (0.05 + 0.09 * Math.sin(a.w * 0.23));
          Sphere.decaler(o.C[0].p, 0.0011, a.a, _mo1);
          moVa(a, _mo1, dt * 0.00035, dt * 1.2);
        }
      }
    }
    for (const P of this.P) {
      const pl = Planete.pleut(P.c),
        ro = pmRosee(P.c),
        s = Horloge.soleil(P.c),
        ete = ecosysteme.si !== 3 && ecosysteme.snow < 0.2;
      for (const l of P.L) {
        const r = moGoutte(l, P.c, dt, pl, ro);
        if (r === 2) {
          this.B.length < 40 && this.B.push({ p: Sphere.decalerVers(l.p, l.h, 0.0075), t: 0 });
          if (ras && Sphere.distance(l.p, vc) < 0.03) Sons.bruit('gouttelette', l.p);
        }
      }
      for (const o of P.S) {
        o.k = clamp(o.k + (ete && !(o.mort > this.ti) ? 0.3 : -0.3) * dt, 0, 1);
        if (o.st === 'saut') {
          if (ozFil(o, dt, 0.3)) {
            o.st = 'pose';
            o.y = 0;
            o.t = rnd(2, 11);
          }
          continue;
        }
        o.t -= dt;
        const peur = lent && contemplation.walkers.some(e => e.moving && e.p.dot(o.p) > 0.9992);
        if (peur && !(this.ps > this.ti)) {
          this.ps = this.ti + 45;
          this.noter('sautegerbe', o.p);
        }
        if ((o.t <= 0 && s > -0.05 && o.k > 0.5) || peur) moSaut(P, o);
        else if (ras && s > 0.2 && Math.random() < dt * 0.1 && Sphere.distance(o.p, vc) < 0.05) {
          o.ch = 1.4;
          Sons.bruit('sauterelle', o.p);
        }
        o.ch = Math.max(0, (o.ch || 0) - dt);
      }
      const m = P.M;
      m.k = clamp(m.k + (ete && ecosysteme.si !== 0 ? 0.2 : -0.2) * dt, 0, 1);
      m.at = Math.max(0, m.at - dt * 1.6);
      m.t -= dt;
      if (m.k > 0.8 && s > -0.05) {
        let b = null,
          bd = 0.02;
        for (const o of P.S)
          if (o.st === 'pose' && o.k > 0.9) {
            const d = Sphere.distance(o.p, m.p);
            if (d < bd) {
              bd = d;
              b = o;
            }
          }
        if (b) {
          _mo1.copy(b.p).addScaledVector(m.p, -b.p.dot(m.p));
          if (_mo1.lengthSq() > 1e-10)
            m.h
              .lerp(_mo1.normalize(), Math.min(1, dt * 0.8))
              .addScaledVector(m.p, -m.p.dot(m.h))
              .normalize();
          if (m.t <= 0 && bd < 0.0062) {
            m.at = 1;
            m.t = rnd(25, 50);
            if (Math.random() < 0.4) {
              b.mort = this.ti + 40;
              b.k = 0;
              b.p = (moLieu(P.c, 0.035) || b.p).clone();
              this.noter('mantefrappe', m.p);
            } else {
              moSaut(P, b);
              this.noter('manterate', m.p);
            }
          }
        }
      }
    }
    const D = this.D;
    if (D) {
      const s = Horloge.soleil(D.c),
        ro = pmRosee(D.c);
      for (const o of D.L) {
        o.t -= dt;
        const cache = s > 0.45 || (ecosysteme.si === 3 && s > 0.7);
        o.k = clamp(o.k + (cache ? -0.25 : 0.3) * dt, 0, 1);
        const boit = ro > 0.35 && ecosysteme.si !== 3;
        if (boit && o.st === 'marche' && o.t <= 0) {
          o.st = 'poirier';
          o.g = 0;
          _mo1.copy(cielDesClimats.venter(o.p, _mo2)).negate();
          o.b = null;
          o.vh = _mo1.clone();
          o.t = 40;
          if (!o.i) this.noter('boitbrume', o.p);
        }
        if (o.st === 'poirier') {
          o.moving = 0;
          o.h
            .lerp(o.vh, Math.min(1, dt * 0.8))
            .addScaledVector(o.p, -o.p.dot(o.h))
            .normalize();
          o.pi += (0.72 - o.pi) * Math.min(1, dt * 0.7);
          o.g = Math.min(1.6, o.g + dt * 0.085);
          if (o.g >= 1.6) o.g = 0;
          if (o.t <= 0 && !boit) {
            o.st = 'marche';
            o.g = 0;
            o.t = rnd(2, 5);
          }
          continue;
        }
        o.pi += (0 - o.pi) * Math.min(1, dt * 1.5);
        if (o.k < 0.3) continue;
        if (o.t <= 0) {
          o.t = rnd(4, 10);
          o.b = moLieu(D.c, 0.05, q => Planete.estDesert(q) && Planete.altitude(q) > 0.012);
        }
        o.moving = 0;
        if (o.b && o.t > 1) {
          if (Sphere.distance(o.p, o.b) > 0.002) {
            moVa(o, o.b, dt * 0.009, dt * 4);
            o.moving = 1;
            o.w += dt;
          }
        }
      }
    }
    for (const b of this.B) b.t += dt;
    if (this.B.length) this.B = this.B.filter(b => b.t < 0.5);
    if (lent && positionDeVue.d < 14.4) {
      for (const o of this.T)
        if (o.p.dot(vc) > 0.9985) {
          Carnet.inscrire('tapismousse');
          if (o.X.some(x => x.k > 0.6)) Carnet.inscrire('cloporte');
          if (o.V.length) Carnet.inscrire('vessedeloup');
          if (ras && o.ta && vieNocturne.d < 0.5 && o.p.dot(vc) > 0.9997) Carnet.inscrire('tardigrade');
        }
      for (const P of this.P)
        if (P.c.dot(vc) > 0.9985) {
          if (P.S.some(o => o.k > 0.6)) Carnet.inscrire('sauterelle');
          if (P.M.k > 0.6) Carnet.inscrire('mante');
        }
      if (D && D.c.dot(vc) > 0.9975 && D.L.some(o => o.k > 0.6)) Carnet.inscrire('tenebrion');
    }
  }

  dessiner(rdt, now) {
    for (const m of moAll) m.count = 0;
    if (!this.on || relief.play || positionDeVue.d > 17.5) return;
    const vc = contemplation.vc,
      pres = positionDeVue.d < 14.6 || vieNocturne.k > 0,
      cv = Math.cos(pres ? 0.3 : 0.22),
      see = p => p.dot(vc) > cv,
      ng = 1 - 0.55 * clamp(ecosysteme.snow * 1.4, 0, 1),
      z = clamp((17.5 - positionDeVue.d) / 1.5, 0, 1);
    for (const o of this.T) {
      if (!see(o.p)) continue;
      for (const c of o.C) {
        const k = o.w;
        Dessin.repereEn(c.p, c.h, moG(c.p) - 0.002, 1.35 * c.z * z);
        _moM.copy(_zM);
        _moK
          .copy(_moS)
          .lerp(_moV, clamp(k * 1.7, 0, 1))
          .multiplyScalar(c.v)
          .lerp(_moW, 0.75 * clamp(ecosysteme.snow * 1.3 - 0.2, 0, 1));
        pmSc(_moM, 0.82 + 0.18 * k, 0.55 + 0.5 * k, 0.82 + 0.18 * k);
        Dessin.ajouter(moCou, _moM, _moK);
        if (c.s && pres && ecosysteme.si < 2) {
          Dessin.attacher(_moN, _moM, 0, 0.01, 0, 0.05 * leVent * Math.sin(now * 2 + c.v * 30));
          pmSc(_moN, c.s);
          Dessin.ajouter(moSpo, _moN);
        }
      }
      if (o.fk > 0.02)
        for (const f of o.F) {
          const k = clamp((o.fk - f.d * 0.6) / 0.4, 0, 1);
          if (k <= 0.02) continue;
          Dessin.repereEn(f.p, f.h, moG(f.p) + 0.008, 1.25 * f.z * z, 0.06, 0.06);
          _moM.copy(_zM);
          pmSc(_moM, 0.35 + 0.65 * k, k, 0.35 + 0.65 * k);
          Dessin.ajouter(moCha[f.k], _moM, f.c);
          Dessin.ajouter(moPie[f.k], _moM);
        }
      for (const v of o.V) {
        Dessin.repereEn(v.p, v.h, moG(v.p) - 0.002, 1.0 * v.z * z);
        _moM.copy(_zM);
        pmSc(_moM, 1 + 0.12 * v.u, 1 - 0.25 * v.u, 1 + 0.12 * v.u);
        Dessin.ajouter(moVes, _moM);
      }
      if (!pres) continue;
      for (const l of o.L) moBrin(l, now, ng);
      for (const x of o.X) {
        if (x.k < 0.05) continue;
        const b = x.st === 'boule';
        Dessin.repereEn(
          x.p,
          x.h,
          moG(x.p) + 0.002 + (b ? 0 : 0.0006 * Math.sin(x.w)),
          1.5 * x.k,
          b ? 0.3 * Math.sin(now * 2 + x.i) * Math.max(0, x.t - 3) * 0.2 : 0,
          b ? 0 : 0.04 * Math.sin(x.w)
        );
        Dessin.ajouter(b ? moBou : moClo, _zM);
      }
      const a = o.ta;
      if (a) {
        const vie = a.k > 0.5,
          c = o.C[0],
          y = moG(c.p) + 0.0235 * c.z * (0.55 + 0.5 * o.w);
        Dessin.repereEn(
          a.p,
          a.h,
          y,
          1.25 * (vie ? 0.5 + 0.5 * a.k : 1),
          vie ? 0.05 * Math.sin(a.w * 3) : 0,
          vie ? 0.08 * Math.sin(a.w * 2.2) : 0
        );
        Dessin.ajouter(vie ? moTar : moTun, _zM);
      }
    }
    if (pres) {
      for (const P of this.P) {
        if (!see(P.c)) continue;
        for (const l of P.L) moBrin(l, now, ng);
        for (const o of P.S) {
          if (o.k < 0.05) continue;
          const v = o.st === 'saut',
            pi = v ? -0.55 * Math.cos(Math.PI * o.u) : 0;
          Dessin.repereEn(o.p, o.h, moG(o.p) + o.y + 0.001, 1.45 * o.z * o.k, pi, o.ch > 0 ? 0.03 * Math.sin(now * 60) : 0);
          Dessin.ajouter(moSau, _zM);
        }
        const m = P.M;
        if (m.k > 0.05) {
          const v = 0.05 * leVent * Math.sin(now * 1.4 + m.ph) + 0.035 * Math.sin(now * 2.3 + m.ph);
          Dessin.repereEn(m.p, m.h, moG(m.p) - 0.004, 1.45, v, v * 0.6);
          _moM.copy(_zM);
          Dessin.ajouter(moTig, _moM);
          Dessin.attacher(_moN, _moM, 0, 0.1 * m.k, 0.004, -0.35 + 0.25 * m.at, 0, 0);
          pmSc(_moN, m.k);
          Dessin.ajouter(moMan, _moN);
          _moM.copy(_moN);
          const e = Math.sin(Math.PI * Math.min(1, m.at));
          for (const i of [0, 1]) {
            Dessin.attacher(
              _moN,
              _moM,
              (i ? -1 : 1) * 0.0036,
              0.029 + 0.004 * e,
              0.0145 + 0.012 * e,
              0.15 - 1.1 * e + 0.06 * Math.sin(now * 1.1 + m.ph),
              (i ? 1 : -1) * 0.12
            );
            Dessin.ajouter(moBra[i], _moN);
          }
        }
      }
      const D = this.D;
      if (D && see(D.c))
        for (const o of D.L) {
          if (o.k < 0.05) continue;
          Dessin.repereEn(
            o.p,
            o.h,
            moG(o.p) + 0.001 + (o.moving ? 0.0012 * Math.abs(Math.sin(o.w * 13)) : 0) + 0.012 * o.pi,
            1.6 * o.k,
            o.pi,
            o.moving ? 0.06 * Math.sin(o.w * 13) : 0
          );
          _moM.copy(_zM);
          Dessin.ajouter(moTen, _moM);
          if (o.g > 0.05) {
            const g = o.g,
              t = clamp(g - 1, 0, 0.6) / 0.6;
            moPerle(_moM, 0, 0.027 - 0.009 * t * t, -0.012 + 0.034 * t, 0.4 + 0.5 * Math.min(1, g) - 0.3 * t);
          }
        }
      for (const b of this.B) {
        const k = b.t / 0.5;
        for (let i = 0; i < 3; i++) {
          Sphere.decaler(b.p, 0.0004 + 0.0022 * k, i * 2.1 + b.p.x * 90, _mo1);
          const r = moG(_mo1) + 0.035 * k * (1 - k) * 2;
          _moM.makeScale(1, 1, 1).setPosition(_mo1.x * r, _mo1.y * r, _mo1.z * r);
          pmSc(_moM, 0.35 * (1 - k));
          Dessin.ajouter(moGou, _moM);
        }
      }
    }
    for (const m of moAll)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    if (!this.on || relief.play || positionDeVue.d > 15) return;
    const n = p => p.dot(contemplation.vc) > 0.985,
      at = (k, o, t, p = o.p) => L.push({ k, p, o, t });
    for (const o of this.T) {
      if (!n(o.p)) continue;
      at(
        'tapismousse',
        o,
        o.w > 0.6
          ? 'La mousse a bu. Chaque coussin est une forêt en petit'
          : o.w < 0.2
            ? 'La mousse est sèche. Elle n’est pas morte, elle attend'
            : 'Un tapis de mousse, à l’ombre de l’arbre'
      );
      if (o.ta && vieNocturne.k > 0.5)
        at(
          'tardigrade',
          o.ta,
          o.ta.k > 0.5
            ? 'Un ours d’eau. Il a huit pattes et tout son temps'
            : 'L’ours d’eau s’est roulé en tonneau. Il peut attendre la pluie dix ans'
        );
      for (const x of o.X)
        if (x.k > 0.4)
          at(
            'cloporte',
            x,
            x.st === 'boule'
              ? 'Le cloporte s’est roulé en boule. Il compte jusqu’à dix'
              : 'Un cloporte. Sur la terre, c’est un cousin des crabes'
          );
      for (const v of o.V) at('vessedeloup', v, 'Une vesse-de-loup. Touchez-la : elle soupire');
      if (o.fk > 0.5) for (const f of o.F) at('champinuit', f, 'Hier, il n’y avait rien ici');
      for (const l of o.L) if (l.g > 0.5) at('gouttetombe', l, 'La goutte pèse, la feuille plie. Encore un peu');
    }
    for (const P of this.P) {
      if (!n(P.c)) continue;
      for (const o of P.S)
        if (o.k > 0.5) at('sauterelle', o, o.ch > 0 ? 'La sauterelle chante avec ses ailes' : 'Une sauterelle, toute en ressorts');
      if (P.M.k > 0.5)
        at(
          'mante',
          P.M,
          P.M.at > 0 ? 'Trop rapide pour l’œil' : 'La mante se balance comme une herbe. Les herbes, elles, ne regardent pas'
        );
    }
    if (this.D && n(this.D.c))
      for (const o of this.D.L)
        if (o.k > 0.4)
          at(
            'tenebrion',
            o,
            o.st === 'poirier'
              ? 'Tête en bas, dos au vent : la brume se pose sur lui et coule jusqu’à sa bouche'
              : 'Un ténébrion court sur le sable, haut sur pattes'
          );
  }

  toucher(p) {
    for (const o of this.T) {
      if (Sphere.distance(o.p, p) > 0.03) continue;
      for (const l of o.L)
        if (l.g > 0.15) {
          l.g = 0;
          l.f = 0.3;
        }
      for (const x of o.X) if (x.k > 0.4 && Sphere.distance(x.p, p) < 0.012) this.rouler(x);
      for (const v of o.V) if (Sphere.distance(v.p, p) < 0.008 && v.c < 11) this.puff(v);
    }
    for (const P of this.P)
      if (Sphere.distance(P.c, p) < 0.06) for (const o of P.S) if (o.st === 'pose' && Sphere.distance(o.p, p) < 0.03) moSaut(P, o);
  }

  compterVies(a) {
    if (!this.on) return;
    const T = this.T.filter(o => o.p.dot(contemplation.vc) > 0.3);
    for (const o of T.slice(0, 5)) {
      if (o.ta) a('tardigrade', o.ta.p, o.ta.k > 0.5 ? 3 : 1, o.ta);
      a('tapismousse', o.p, o.fk > 0.5 ? 5 : 2.5, o);
      const l = o.L.find(l => l.g > 0.4);
      if (l) a('gouttetombe', l.p, 4, l);
      const x = o.X.find(x => x.k > 0.6);
      if (x) a('cloporte', x.p, 3, x);
    }
    for (const P of this.P)
      if (P.c.dot(contemplation.vc) > 0.3) {
        if (P.M.k > 0.6) a('mante', P.M.p, 4, P.M);
        if (P.S[0] && P.S[0].k > 0.6) a('sauterelle', P.S[0].p, 3, P.S[0]);
      }
    if (this.D) {
      const o = this.D.L[0];
      if (o.k > 0.5) a('tenebrion', o.p, o.st === 'poirier' ? 14 : 3, o);
    }
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  rouler(x) {
    x.st = 'boule';
    x.moving = 0;
    x.t = rnd(4, 8);
    if (!(this.cb > this.ti)) {
      this.cb = this.ti + 50;
      this.noter('cloporteboule', x.p);
    }
  }

  puff(v) {
    v.c = 14;
    v.u = 1;
    if (positionDeVue.d < 14.5 && v.p.dot(contemplation.vc) > 0.995) {
      const r = moG(v.p) + 0.045;
      for (let i = 0; i < 9; i++)
        lancerParticule(
          0,
          _mo1.copy(v.p).multiplyScalar(r).clone(),
          v.p,
          rnd(-0.03, 0.03),
          rnd(0.05, 0.13),
          rnd(1.6, 3),
          rnd(0.012, 0.026),
          i % 2 ? '#a8915f' : '#c4ae7c',
          -0.004
        );
      Sons.bruit('pouf', v.p);
    }
    if (!(this.pf > this.ti)) {
      this.pf = this.ti + 70;
      this.noter('vessepouf', v.p);
    }
  }
}
var petitsMondes = new PetitsMondes();
const _mo1 = new V3(),
  _mo2 = new V3(),
  _moM = new THREE.Matrix4(),
  _moN = new THREE.Matrix4(),
  _moK = new THREE.Color();
const moG = q => Planete.rayonDuSol(q),
  moEau = (p, w, dt) =>
    clamp(
      w +
        dt *
          (Planete.pleut(p)
            ? 0.09
            : pmRosee(p) > 0.4 && w < 0.55
              ? 0.02
              : -0.0045 * (0.6 + clamp(Horloge.soleil(p), 0, 1) + (ecosysteme.si === 1 ? 0.7 : 0))),
      0,
      1
    );

/* ---------- les formes ---------- */
const moCou = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.03, 9, 6), '#ffffff', Forme.place(0, 0, 0, 1, 0.55, 1)],
    [Forme.sphere(0.019, 8, 5), '#eef4e0', Forme.place(0.021, 0.002, 0.01, 1, 0.6, 1)],
    [Forme.sphere(0.017, 8, 5), '#e2ecd0', Forme.place(-0.017, 0.001, 0.017, 1, 0.6, 1)],
    ...Array.from({ length: 16 }, (_, i) => {
      const a = i * 2.4,
        r = 0.026 * Math.sqrt((i + 0.5) / 16);
      return [
        Forme.cone(0.0034, 0.012, 4),
        i % 2 ? '#ffffff' : '#d5e4bc',
        Forme.place(Math.cos(a) * r, 0.0165 - r * r * 9, Math.sin(a) * r, 1, 1, 1, Math.sin(a) * r * 12, 0, -Math.cos(a) * r * 12)
      ];
    })
  ]),
  MOC.t * MOC.c
);
const moSpo = Forme.enNombre(
  Forme.assembler(
    [0, 1, 2, 3, 4].flatMap(i => {
      const a = i * 2.5,
        r = 0.004 + 0.004 * i,
        h = 0.034 + 0.006 * (i % 3);
      return [
        [Forme.cylindre(0.0006, 0.0007, h, 4), '#b5562f', Forme.place(Math.cos(a) * r, h / 2, Math.sin(a) * r)],
        [Forme.sphere(0.0022, 6, 5), '#d98a3a', Forme.place(Math.cos(a) * r + 0.0016, h, Math.sin(a) * r, 1, 1.7, 1, 0, 0, -0.7)]
      ];
    })
  ),
  MOC.t * MOC.c
);
const moCha = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.SphereGeometry(0.021, 12, 7, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.place(0, 0.031, 0, 1, 0.85, 1)],
      [Forme.cylindre(0.0205, 0.009, 0.005, 12), '#eddcc0', Forme.place(0, 0.0295, 0)]
    ]),
    MOC.t * MOC.f,
    0.0018
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.0095, 0.013, 9), '#ffffff', Forme.place(0, 0.054, 0)],
      [Forme.cylindre(0.0095, 0.0085, 0.002, 9), '#efe2cc', Forme.place(0, 0.048, 0)]
    ]),
    MOC.t * MOC.f,
    0.0012
  )
];
const moPie = [
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0045, 0.0066, 0.034, 8), '#efe4cf', Forme.place(0, 0.016, 0)],
      [Forme.cylindre(0.0078, 0.0062, 0.003, 8), '#f6eddc', Forme.place(0, 0.022, 0)]
    ]),
    MOC.t * MOC.f,
    0.0018
  ),
  Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.0012, 0.0017, 0.05, 5), '#d8c6aa', Forme.place(0, 0.024, 0)]]),
    MOC.t * MOC.f,
    0.001
  )
];
const moVes = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 13, 9), '#cdb891', Forme.place(0, 0.015, 0, 1, 0.95, 1)],
    [Forme.cylindre(0.0075, 0.006, 0.008, 7), '#b9a37c', Forme.place(0, 0.003, 0)],
    [Forme.cylindre(0.0028, 0.002, 0.003, 7), '#6d5a40', Forme.place(0, 0.0312, 0)],
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 2.4,
        y = 1 - (i + 1) / 13,
        o = Math.sqrt(1 - y * y);
      return [Forme.sphere(0.0014, 4, 3), '#a78f66', Forme.place(Math.cos(a) * o * 0.0165, 0.015 + y * 0.016, Math.sin(a) * o * 0.0165)];
    })
  ]),
  MOC.t * 2,
  0.0015
);
/* une feuille d'herbe qui penche, le bout vers l'avant */
const moArc = (() => {
    const A = [];
    let y = 0,
      z = 0;
    for (let i = 0; i < 9; i++) {
      const a = 0.08 + i * 0.235,
        l = 0.0128;
      A.push([y + (Math.cos(a) * l) / 2, z + (Math.sin(a) * l) / 2, a]);
      y += Math.cos(a) * l;
      z += Math.sin(a) * l;
    }
    A.y = y;
    A.z = z;
    return A;
  })(),
  moFeu = Forme.enNombreAvecContour(
    Forme.assembler(
      moArc.map(([y, z, a], i) => [
        Forme.boite(0.0086 * Math.pow(1 - i / 9.6, 0.7), 0.0148, 0.0011),
        i % 2 ? '#7fc24a' : '#79bc45',
        Forme.place(0, y, z, 1, 1, 1, a)
      ])
    ),
    MOC.t * MOC.l + MOC.p * 3,
    0.0011
  );
const moEauM = new THREE.MeshPhongMaterial({
    color: '#dff6ff',
    transparent: true,
    opacity: 0.62,
    shininess: 160,
    specular: '#ffffff',
    depthWrite: false
  }),
  moGou = Forme.enNombre(Forme.sphere(0.0062, 12, 9), MOC.t * MOC.l + MOC.p * 3 + MOC.d + 40, moEauM),
  moEcl = Forme.enNombre(
    Forme.sphere(0.0014, 6, 5),
    MOC.t * MOC.l + MOC.p * 3 + MOC.d + 40,
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
const moClo = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[0, 1, 2, 3, 4, 5, 6].map(i => [
      Forme.sphere(0.0088, 9, 6),
      i % 2 ? '#5f6673' : '#737b8a',
      Forme.place(0, 0.0055, 0.0108 - i * 0.0036, 1 - Math.abs(i - 3) * 0.075, 0.74 - Math.abs(i - 3) * 0.05, 0.42)
    ]),
    ...[1, -1].flatMap(k => [
      [Forme.boite(0.0008, 0.0008, 0.011), '#434955', Forme.place(k * 0.0045, 0.006, 0.0185, 1, 1, 1, -0.2, k * 0.5)],
      [Forme.sphere(0.0011, 5, 4), '#15161a', Forme.place(k * 0.0042, 0.0072, 0.0125)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.boite(0.006, 0.0008, 0.0008),
        '#8d95a4',
        Forme.place(k * 0.0095, 0.002, 0.008 - i * 0.004, 1, 1, 1, 0, 0, -k * 0.5)
      ])
    ])
  ]),
  MOC.t * MOC.x,
  0.0011
);
const moBou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0082, 11, 8), '#6c7483', Forme.place(0, 0.008, 0)],
    ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(0.0081, 0.0006, 4, 14), '#474d59', Forme.place(0, 0.008, 0, 1, 1, 1, i * 0.62)])
  ]),
  MOC.t * MOC.x,
  0.0011
);
const moSau = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0065, 9, 7), '#7cb83e', Forme.place(0, 0.014, 0, 0.78, 0.95, 2.6)],
    [Forme.sphere(0.0058, 9, 7), '#8cc94a', Forme.place(0, 0.0165, 0.0165, 0.85, 1.15, 0.8)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0019, 6, 5), '#3b2a18', Forme.place(k * 0.0042, 0.0188, 0.0185)],
      [Forme.boite(0.0004, 0.0004, 0.034), '#5d7f2c', Forme.place(k * 0.0035, 0.026, 0.034, 1, 1, 1, -0.42, k * 0.25)],
      [Forme.sphere(0.004, 7, 4), '#6aa835', Forme.place(k * 0.0034, 0.0175, -0.012, 0.3, 0.9, 5)],
      [Forme.boite(0.0012, 0.0135, 0.0012), '#7cb83e', Forme.place(k * 0.0068, 0.008, 0.01, 1, 1, 1, 0, 0, k * 0.5)],
      [Forme.boite(0.0012, 0.0135, 0.0012), '#7cb83e', Forme.place(k * 0.0068, 0.008, 0.001, 1, 1, 1, 0.2, 0, k * 0.5)],
      [Forme.cone(0.0026, 0.027, 6), '#92cf50', Forme.place(k * 0.0068, 0.0195, -0.0055, 1, 1, 1, 0.85)],
      [Forme.boite(0.001, 0.028, 0.001), '#5d9030', Forme.place(k * 0.0072, 0.014, -0.0195, 1, 1, 1, -0.35)]
    ])
  ]),
  MOC.p * MOC.s,
  0.0013
);
const moMan = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0062, 9, 7), '#9ccf5a', Forme.place(0, 0.012, -0.014, 0.8, 0.72, 2.9, 0.12)],
    [Forme.cylindre(0.0021, 0.0032, 0.03, 7), '#a9d968', Forme.place(0, 0.0235, 0.0085, 1, 1, 1, 0.5)],
    [Forme.cone(0.0068, 0.0095, 3), '#b6e276', Forme.place(0, 0.038, 0.0185, 1, 1, 0.6, Math.PI + 0.25, 0, 0)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0025, 7, 6), '#e9f4b8', Forme.place(k * 0.0056, 0.0415, 0.018)],
      [Forme.sphere(0.0009, 5, 4), '#1c2410', Forme.place(k * 0.0062, 0.042, 0.0202)],
      [Forme.boite(0.0003, 0.0003, 0.02), '#7ea645', Forme.place(k * 0.003, 0.049, 0.025, 1, 1, 1, -0.75, k * 0.35)],
      ...[
        [-0.004, 0.55],
        [-0.018, 0.75]
      ].flatMap(([z, r]) => [
        [Forme.boite(0.018, 0.0009, 0.0009), '#8dbd4e', Forme.place(k * 0.0095, 0.011, z, 1, 1, 1, 0, 0, k * r)],
        [Forme.boite(0.0009, 0.017, 0.0009), '#7eab44', Forme.place(k * 0.017, 0.0075, z, 1, 1, 1, 0, 0, k * 0.18)]
      ])
    ])
  ]),
  MOC.p,
  0.0013
);
const moBra = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.0018, 0.0165, 0.0022), '#a9d968', Forme.place(0, -0.0055, 0.0045, 1, 1, 1, -0.75)],
        [Forme.boite(0.002, 0.0165, 0.0028), '#97c955', Forme.place(0, -0.0045, 0.0135, 1, 1, 1, 0.55)],
        [Forme.cone(0.0011, 0.009, 4), '#6f9c3a', Forme.place(0, 0.0045, 0.0135, 1, 1, 1, Math.PI - 0.5)]
      ]),
      MOC.p,
      0.0011
    )
  ),
  moTig = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.0024, 0.125, 5), '#a8a05a', Forme.place(0, 0.0625, 0)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.0042, 6, 4),
        i % 2 ? '#d8c273' : '#c9b05c',
        Forme.place(0.003 * (i % 2 ? 1 : -1), 0.12 + i * 0.0055, 0, 0.7, 1.4, 0.7)
      ])
    ]),
    MOC.p
  );
const moTen = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 11, 8), '#23242b', Forme.place(0, 0.0165, -0.006, 0.86, 0.78, 1.25)],
    [Forme.sphere(0.0085, 9, 7), '#2d2e37', Forme.place(0, 0.0155, 0.0105, 1, 0.75, 0.75)],
    [Forme.sphere(0.005, 8, 6), '#23242b', Forme.place(0, 0.013, 0.0185)],
    [Forme.boite(0.0006, 0.0012, 0.026), '#4b4d5a', Forme.place(0, 0.0262, -0.006)],
    ...[1, -1].flatMap(k => [
      [Forme.boite(0.0006, 0.0006, 0.012), '#23242b', Forme.place(k * 0.003, 0.015, 0.025, 1, 1, 1, -0.3, k * 0.4)],
      [Forme.boite(0.0006, 0.0012, 0.024), '#4b4d5a', Forme.place(k * 0.0062, 0.024, -0.006, 1, 1, 1, 0, 0, -k * 0.5)],
      ...[0.011, -0.002, -0.014].flatMap((z, i) => [
        [Forme.boite(0.017, 0.0012, 0.0012), '#23242b', Forme.place(k * 0.0145, 0.017, z, 1, 1, 1, 0, k * (i - 1) * 0.4, k * 0.45)],
        [Forme.boite(0.001, 0.021, 0.001), '#23242b', Forme.place(k * 0.0225, 0.0105, z + (1 - i) * 0.004, 1, 1, 1, 0, 0, k * 0.12)]
      ])
    ])
  ]),
  MOC.d,
  0.0015
);
const moTar = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0042, 9, 7),
        i % 2 ? '#cfe0d8' : '#dceae2',
        Forme.place(0, 0.0046, 0.0062 - i * 0.0042, 1.05 - Math.abs(i - 1.4) * 0.06, 1, 0.82)
      ]),
      [Forme.sphere(0.0033, 9, 7), '#e6f1ea', Forme.place(0, 0.0046, 0.0104, 1, 0.95, 0.9)],
      [Forme.cylindre(0.0013, 0.0015, 0.002, 8), '#b9a79a', Forme.place(0, 0.0042, 0.0138, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0005, 5, 4), '#2a2a30', Forme.place(k * 0.0018, 0.0062, 0.0123)],
        ...[0, 1, 2, 3].flatMap(i => [
          [Forme.sphere(0.0016, 6, 5), '#c3d6cc', Forme.place(k * 0.0036, 0.0016, 0.0062 - i * 0.0042, 1, 1.4, 1)],
          [Forme.cone(0.0005, 0.0016, 4), '#8d7a5c', Forme.place(k * 0.0039, 0.0002, 0.0072 - i * 0.0042, 1, 1, 1, 1.8)]
        ])
      ])
    ]),
    Math.ceil(MOC.t / 2),
    0.0006
  ),
  moTun = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0042, 9, 7), '#c9b48a', Forme.place(0, 0.0036, 0, 0.8, 0.8, 1.15)],
      ...[0, 1, 2].map(i => [new THREE.TorusGeometry(0.0034, 0.0003, 4, 12), '#a48e64', Forme.place(0, 0.0036, 0.0022 - i * 0.0022)])
    ]),
    Math.ceil(MOC.t / 2),
    0.0006
  );
for (const [m, k] of [[moFeu, 3]]) m.renderOrder = 0;
moGou.renderOrder = 2;
const moAll = [
    moCou,
    moSpo,
    ...moCha,
    ...moPie,
    moVes,
    moFeu,
    moGou,
    moEcl,
    moClo,
    moBou,
    moSau,
    moMan,
    ...moBra,
    moTig,
    moTen,
    moTar,
    moTun
  ],
  moChC = ['#d9542f', '#e8a13c', '#a9683e', '#f0dfc0', '#8f5f8e', '#c94a4a'].map(c => new THREE.Color(c)),
  _moV = new THREE.Color('#4fa53a'),
  _moS = new THREE.Color('#a59a55'),
  _moW = new THREE.Color('#ffffff');

/* ---------- où ils sont ---------- */
function moLieu(c, r, ok = pmBas) {
  for (let i = 0; i < 14; i++) {
    const q = Sphere.decaler(c, r * Math.sqrt(Math.random()), rnd(0, TAU), new V3());
    if (ok(q)) return q;
  }
  return null;
}

/* ---------- la vie ---------- */
function moGoutte(o, p, dt, pluie, ros) {
  /* la goutte grossit au bout de la feuille, la feuille plie, la goutte part, la feuille remonte */ const F =
    -46 * (o.b - 0.42 * o.g) - 2.6 * o.vb;
  o.vb += F * dt;
  o.b += o.vb * dt;
  if (o.b > 1 || o.b < -1) {
    o.b = 0;
    o.vb = 0;
  }
  o.g += dt * (pluie ? 0.16 : ros > 0.3 ? 0.05 : -0.012) * o.r;
  o.g = Math.max(0, o.g);
  if (o.f > 0) {
    o.f -= dt;
    if (o.f <= 0) {
      o.f = 0;
      return 2;
    }
  }
  if (o.g > 1) {
    o.g = 0;
    o.f = 0.3;
    return 1;
  }
  return 0;
}

const moVa = (o, q, pas, tour) => {
  const d = Sphere.distance(o.p, q);
  if (d < 1e-5) return;
  _mo2.copy(q).addScaledVector(o.p, -q.dot(o.p)).normalize();
  o.h.lerp(_mo2, Math.min(1, tour)).addScaledVector(o.p, -o.p.dot(o.h)).normalize();
  o.p.addScaledVector(o.h, Math.min(pas, d)).normalize();
  o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
};
function moSaut(P, o) {
  const q = moLieu(P.c, 0.04) || P.c;
  ozVol(o, q, 0, clamp(Sphere.distance(o.p, q) * 16 + 0.25, 0.35, 0.8));
  o.st = 'saut';
}

/* ---------- le dessin ---------- */
function moPerle(M, x, y, z, s) {
  Dessin.attacher(_moN, M, x, y, z);
  pmSc(_moN, s);
  Dessin.ajouter(moGou, _moN);
  Dessin.attacher(_moN, M, x + 0.0022 * s, y + 0.0028 * s, z + 0.0026 * s);
  pmSc(_moN, s);
  Dessin.ajouter(moEcl, _moN);
}
function moBrin(l, now, neige) {
  const v = 0.06 * leVent * Math.sin(now * 1.7 + l.r * 40);
  Dessin.repereEn(l.p, l.h, moG(l.p) - 0.004, l.z * neige, v + l.b * 0.6, v * 0.5);
  _moM.copy(_zM);
  Dessin.ajouter(moFeu, _moM);
  if (l.g > 0.06) moPerle(_moM, 0, moArc.y - 0.001 - 0.005 * l.g, moArc.z, 0.35 + 0.85 * Math.cbrt(l.g));
  if (l.f > 0) {
    const t = 1 - l.f / 0.3;
    moPerle(_moM, 0, (moArc.y - 0.006) * (1 - t * t), moArc.z, 1.05);
  }
}

/* ---------- les mots ---------- */

petitsMondes.brancher();
