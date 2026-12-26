/* ================= v89 : le bush australien =================
   De la terre rouge, un billabong, des eucalyptus : kangourous, koalas, émeus, ornithorynque, wombat, échidnés, martins-chasseurs, cacatoès, et le jardinier satiné avec ses trésors bleus. */
class Koala extends Animal {
  poserSurLArbre() {
    this.p = Sphere.decaler(this.E.p, 0.0078 * this.E.s, this.a, this.p || new V3());
    this.h
      .copy(this.E.p)
      .sub(this.p)
      .addScaledVector(this.p, -this.p.dot(this.E.p) + 1)
      .normalize();
  }
}
class Ornithorynque extends Animal {}
class Kookaburra extends Animal {}
class Kangourou extends Animal {
  /* dessine un kangourou : up = redressé (0 à quatre pattes, 1 debout) */
  dresserLeCorps(rdt, now, tete) {
    const b = this.but,
      s = this.sc,
      k5 = Math.min(1, rdt * 5),
      bo = b === 'bond',
      up = { mange: -0.32, boit: -0.5, guet: 0.95, guet2: 0.8, couche: 0.05, boxe: 1.12, bond: 0.18 }[b] ?? 0.3,
      al = b === 'couche' ? 1 : 0;
    this.up += (up - this.up) * k5;
    this.al += (al - this.al) * Math.min(1, rdt * 3);
    this.g += ((this.saut ? 1 : 0) - this.g) * Math.min(1, rdt * 9);
    this.pas += rdt * (this.saut ? 8.4 : 0);
    this.kk = Math.max(0, (this.kk || 0) - rdt * 1.6);
    const u = Math.sin(this.pas),
      air = Math.max(0, u) * this.g,
      kk = Math.sin(Math.PI * Math.min(1, this.kk)),
      y = 0.165 * (1 - 0.56 * this.al) + (kk > 0 ? 0.03 * kk : 0);
    Dessin.repereEn(
      this.vp,
      Dessin.tourDeFace(this.vp, this.h),
      Planete.rayonDuSol(this.vp) + air * 0.2 * Math.sqrt(s) + 0.004,
      s,
      0,
      0,
      0
    );
    _wB.copy(_zM);
    if (this.al > 0.02) {
      Dessin.attacher(_wC, _wB, 0, 0, 0, 0, 0, 0.95 * this.al);
      _wB.copy(_wC);
    }
    const ba = -this.up + 0.2 * this.g * Math.cos(this.pas) + (b === 'boxe' ? 0.06 * Math.sin(now * 5 + this.ph) : 0),
      M1 = (this.MB = this.MB || new THREE.Matrix4());
    Dessin.attacher(M1, _wB, 0, y, 0, ba, 0, 0);
    Dessin.ajouter(ozKaC, M1);
    const ny = this.cax
      ? this.cax.q.ny || 0
      : b === 'guet' || b === 'guet2'
        ? 0.6 * Math.sin(Dessin.parPaliers(now * 0.45 + this.ph) * 2.3)
        : 0;
    this.yw += (ny - this.yw) * k5;
    Dessin.attacher(
      _wH,
      M1,
      0,
      0.042,
      0.245,
      -ba + (b === 'mange' || b === 'boit' ? 0.75 + 0.08 * Math.sin(now * 7 + this.ph) : b === 'couche' ? 0.25 : 0.06),
      this.yw,
      0
    );
    Dessin.ajouter(ozKaH, _wH);
    for (const x of [1, -1]) {
      Dessin.attacher(
        _wC,
        _wB,
        x * 0.062,
        y - 0.012,
        0.0,
        this.g * (0.2 - 1.05 * Math.cos(this.pas)) * (u > -0.3 ? 1 : 0.3) - 1.35 * kk + (this.al ? -0.9 * this.al : 0),
        0,
        0
      );
      Dessin.ajouter(ozKaL, _wC);
      Dessin.attacher(
        _wC,
        M1,
        x * 0.046,
        -0.022,
        0.155,
        -ba * 0.55 +
          (b === 'boxe'
            ? -1.15 + 0.6 * Math.sin(now * 9 + x * 1.4 + this.ph)
            : b === 'couche'
              ? -0.8 + (this.i === 1 ? 0.35 * Math.sin(now * 5) : 0)
              : this.g
                ? 0.5
                : -0.1),
        0,
        0
      );
      Dessin.ajouter(ozKaB, _wC);
    }
    Dessin.attacher(
      _wC,
      _wB,
      0,
      y - 0.012,
      -0.07,
      -0.42 * (1 - this.al) * (1 - this.g) + this.g * (0.12 + 0.32 * Math.cos(this.pas + 0.7)) - (kk > 0 ? 0.15 * kk : 0),
      0.12 * Math.sin(now * 0.7 + this.ph) * (1 - this.g),
      0
    );
    Dessin.ajouter(ozKaQ, _wC);
  }
}
class Emeu extends Animal {}
class Wombat extends Animal {}
class Echidne extends Animal {}
var OZT;
const OZM = SUR_TELEPHONE ? { ka: 3, em: 3, ca: 5, sp: 14, fl: 14 } : { ka: 4, em: 5, ca: 8, sp: 26, fl: 26 };
const OZV = () => ({
  on: 0,
  st: {},
  c: null,
  B: null,
  E: [],
  T: [],
  S: [],
  F: [],
  N: [],
  R: null,
  K: null,
  M: null,
  C: null,
  O: null,
  W: null,
  H: [],
  G: null,
  L: null,
  Q: [],
  vt: 0,
  bt: 0
});
class BushAustralien {
  constructor() {
    Object.assign(this, OZV());
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* le billabong : une boue rousse, une eau de thé, un reflet */
  mare() {
    const pt = (r, a, h, o) => {
        Sphere.decaler(this.B, Math.max(r, 1e-5), a, o);
        return o.multiplyScalar(Planete.rayonDuSol(o) + h);
      },
      [p, q, r, s] = etQ,
      w = a => 1 + 0.1 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 5),
      T0 = (g, F, col, h) =>
        etMaille(g, T => {
          for (let k = 0; k < 30; k++) {
            const a = (k / 30) * TAU,
              b = ((k + 1) / 30) * TAU;
            for (let f = 0; f < F.length - 1; f++) {
              pt(F[f] * OZE * w(a), a, h[f], p);
              pt(F[f] * OZE * w(b), b, h[f], q);
              pt(F[f + 1] * OZE * w(a), a, h[f + 1], r);
              pt(F[f + 1] * OZE * w(b), b, h[f + 1], s);
              T(f ? [p, r, q, q, r, s] : [p, r, s], _wK.set(col[f]));
            }
          }
        });
    T0(ozBou.geometry, [0, 0.8, 1, 1.22], ['#8f4526', '#a24f2b', '#b65d34'], [0.02, 0.02, 0.03, 0.002]);
    T0(ozEau.geometry, [0, 0.35, 0.65, 0.86, 0.98], ['#2f7f86', '#3d959a', '#58adac', '#a4d8cf'], [0.034, 0.034, 0.034, 0.034, 0.03]);
  }

  vivreCasoar(dt) {
    const K = this.K;
    if (!K) return;
    const L = K.M[0],
      s = Horloge.soleil(L.p),
      nuit = s < -0.12;
    K.t -= dt;
    K.cd -= dt;
    if ((K.pt = (K.pt || 0) - dt) <= 0) {
      K.pt = 0.6;
      const w = K.cd <= 0 && ozPeur(L.p);
      if (w) {
        K.cd = 30;
        this.fuite(K, w.p, 1);
      }
    }
    const zone = r => Sphere.autourDe(this.c, r, q => ozOk(q) && !(this.R && Sphere.distance(this.R.p, q) < 0.062), 60) || L.p.clone(),
      va = (st, t, q, e = 0.045) => {
        K.st = st;
        K.t = t;
        const P = [];
        for (const m of K.M) {
          const x = Sphere.placeLibre(q, e, q => ozOk(q) && !this.E.some(E => Sphere.distance(E.p, q) < 0.012), P, 0.042) || q.clone();
          P.push(x);
          m.tg = x;
          m.la = 0;
        }
      };
    for (const m of K.M) {
      m.saut = 0;
      m.moving = 0;
      if (K.st === 'bond') {
        if (m.la || Animal.allerA(m, m.tg, 0.062, dt, 6, ozOk) || m.bl > 1.5) {
          m.la = 1;
          m.bl = 0;
          m.but = 'guet';
        } else {
          m.saut = 1;
          m.but = 'bond';
        }
      } else if (K.st === 'broute') {
        if ((m.t -= dt) <= 0) {
          m.but = Math.random() < 0.3 ? 'guet' : 'mange';
          m.t = rnd(2.5, 6);
          if (m.but === 'mange' && Math.random() < 0.6) {
            const q = Sphere.autourDe(m.p, 0.016, ozOk, 8);
            if (q) {
              m.tg = q;
              m.la = 0;
            }
          }
        }
        if (!m.la && m.tg && m.but === 'mange') {
          m.moving = 1;
          if (Animal.allerA(m, m.tg, 0.007, dt, 2, ozOk) || m.bl > 1) {
            m.la = 1;
            m.bl = 0;
            m.moving = 0;
          }
        }
      }
    }
    if (K.st === 'bond') {
      if (K.M.every(m => m.la) || K.t <= 0) {
        const n = K.nx;
        K.nx = 0;
        if (n === 'sieste') {
          K.st = 'sieste';
          K.t = rnd(20, 28);
          this.noter('kangsieste', L.p);
        } else if (n === 'boit') {
          K.st = 'boit';
          K.t = 9;
        } else if (n === 'dort') {
          K.st = 'dort';
        } else {
          K.st = 'broute';
          K.t = rnd(12, 20);
          for (const m of K.M) m.t = 0;
        }
      }
    } else if (K.st === 'broute') {
      if (nuit && K.t < 6) {
        K.nx = 'dort';
        va('bond', 14, L.p, 0.035);
      } else if (K.t <= 0) {
        K.n++;
        if (s > 0.72 && K.n % 2) {
          K.nx = 'sieste';
          va('bond', 16, Sphere.decaler(pick(this.E).p, 0.02, rnd(0, 6), new V3()), 0.034);
        } else if (K.n % 4 === 1) {
          const [a, b] = [K.M[1], K.M[2]];
          K.st = 'boxe';
          K.t = 24;
          K.du = 0;
          const q = zone(0.15);
          a.tg = q;
          b.tg = q;
          a.la = b.la = 0;
        } else if (K.n % 4 === 3) {
          K.nx = 'boit';
          va('bond', 16, this.B, 0.05);
          K.M.forEach((m, i) => {
            m.tg = Sphere.decaler(this.B, OZE + 0.012, i * 1.4 + K.n, new V3());
          });
        } else {
          va('bond', 18, zone(0.19));
          Sons.bruit('kbond', L.p);
        }
      }
    } else if (K.st === 'boit') {
      for (const m of K.M) {
        m.but = 'boit';
        Animal.tournerVers(m, this.B, dt * 4);
      }
      if (K.t <= 0) {
        K.st = 'broute';
        K.t = 6;
      }
    } else if (K.st === 'sieste') {
      for (const m of K.M) m.but = m === K.M[0] && K.M.length > 3 ? 'guet2' : 'couche';
      if (K.t <= 0 || s < 0.45) {
        K.st = 'broute';
        K.t = 10;
      }
    } else if (K.st === 'dort') {
      for (const m of K.M) m.but = 'couche';
      if (s > 0.02) {
        K.st = 'broute';
        K.t = 8;
      }
    } else if (K.st === 'guet') {
      for (const m of K.M) {
        m.but = 'guet';
      }
      if (K.t <= 0) {
        va('bond', 16, K.fu, 0.05);
        Sons.bruit('kbond', L.p);
      }
    } else if (K.st === 'boxe') {
      const [a, b] = [K.M[1], K.M[2]];
      for (const m of K.M)
        if (m !== a && m !== b) {
          m.but = 'mange';
          if (m === L && K.du) {
            m.but = 'guet';
            Animal.tournerVers(m, a.p, dt * 3);
          }
        }
      if (!K.du) {
        a.but = b.but = 'bond';
        if (!a.la) {
          a.saut = 1;
          if (Animal.allerA(a, a.tg, 0.05, dt, 6, ozOk) || a.bl > 1.5) a.la = 1;
        } else a.but = 'guet';
        if (a.la) {
          b.tg = a.p;
          const d = Sphere.distance(a.p, b.p);
          if (d > 0.031) {
            b.saut = 1;
            Animal.allerA(b, b.tg, 0.045, dt, 7, ozOk);
            b.bl = 0;
          } else {
            K.du = 1;
            K.t = 13;
            this.noter('kangboxe', a.p);
          }
        } else b.but = 'guet';
        if (K.t <= 0) {
          K.st = 'broute';
          K.t = 10;
        }
      } else {
        a.but = b.but = 'boxe';
        Animal.tournerVers(a, b.p, dt * 6);
        Animal.tournerVers(b, a.p, dt * 6);
        if ((K.kt = (K.kt || 0) - dt) <= 0) {
          K.kt = rnd(1.4, 2.4);
          K.kq = K.kq === a ? b : a;
          K.kq.kk = 1;
          Sons.bruit('ktape', a.p);
        }
        if (K.t <= 0) {
          K.st = 'broute';
          K.t = 10;
        }
      }
    }
    /* le petit : dans la poche, dehors, et le plongeon */
    const j = K.j;
    j.t -= dt;
    j.saut = 0;
    j.moving = 0;
    if (j.st === 'poche') {
      j.k = Math.max(0, j.k - dt * 2.5);
      j.p.copy(L.p);
      if (j.t <= 0 && K.st === 'broute' && !nuit && !ozPl(L.p)) {
        j.st = 'dehors';
        j.t = rnd(16, 26);
        j.p.copy(Sphere.decalerVers(L.p, L.h, 0.016));
        j.vp.copy(j.p);
        j.h.copy(L.h);
      }
    } else {
      j.k = Math.min(1, j.k + dt * 2.5);
      if (j.st === 'dehors') {
        if (j.t <= 0 || K.st === 'guet' || (K.st === 'bond' && K.nx !== 'sieste') || nuit || ozPl(L.p)) j.st = 'rentre';
        else if (!j.tg || Animal.allerA(j, j.tg, 0.06, dt, 9, ozOk) || j.bl > 1) {
          j.bl = 0;
          j.but = 'guet';
          if (Math.random() < dt * 0.8) j.tg = Sphere.autourDe(L.p, 0.05, q => ozOk(q) && Sphere.distance(q, L.p) > 0.012, 12);
        } else {
          j.saut = 1;
          j.but = 'bond';
        }
      } else {
        const q = Sphere.decalerVers(L.p, L.h, 0.014);
        j.tg = null;
        j.saut = 1;
        j.but = 'bond';
        if (Animal.allerA(j, q, 0.12, dt, 12, ozOk) || Sphere.distance(j.p, q) < 0.006 || j.bl > 2) {
          j.bl = 0;
          j.st = 'poche';
          j.t = rnd(12, 20);
          this.noter('kangpoche', L.p);
        }
      }
    }
  }

  fuite(K, w, dit) {
    const L = K.M[0],
      v = _w1.copy(L.p).sub(w);
    K.fu = null;
    for (const a of [0.1, 0.15, 0.07]) {
      const q = Sphere.decalerVers(L.p, v, a);
      if (ozOk(q) && Sphere.distance(q, this.c) < 0.27) {
        K.fu = q;
        break;
      }
    }
    if (!K.fu) K.fu = Sphere.autourDe(this.c, 0.16, ozOk, 40) || L.p.clone();
    K.st = 'guet';
    K.t = 1.8;
    K.nx = 0;
    for (const m of K.M) Animal.tournerVers(m, w, 1);
    Sons.bruit('ktamb', L.p);
    if (dit) this.noter('kangtambour', L.p);
  }

  dessinerKangourous(rdt, now, see) {
    const K = this.K;
    if (!K) return;
    for (const m of K.M) {
      m.suivreEnDouceur(Math.min(1, rdt * 10));
      if (see(m.vp)) {
        m.dresserLeCorps(rdt, now);
        if (m === K.M[0] && K.j.k < 0.5) {
          Dessin.attacher(_wC, m.MB, 0, -0.082, 0.035, 0.35 + m.up * 0.4, 0.4 * Math.sin(Dessin.parPaliers(now * 0.5) * 2.1), 0);
          _wC.scale(_w3.setScalar(0.6));
          Dessin.ajouter(ozKaH, _wC);
        }
      }
    }
    const j = K.j;
    if (j.k >= 0.5) {
      j.suivreEnDouceur(Math.min(1, rdt * 12));
      if (see(j.vp)) j.dresserLeCorps(rdt, now);
    }
  }

  vivreEmeus(dt) {
    const m = this.M;
    if (!m) return;
    const s = Horloge.soleil(m.p),
      nuit = s < -0.08;
    m.t -= dt;
    m.moving = 0;
    m.soif += dt * 0.006;
    const tir = () =>
      Sphere.autourDe(
        this.c,
        0.22,
        q => ozOk(q) && Sphere.distance(q, m.p) > 0.05 && !(this.R && Sphere.distance(this.R.p, q) < 0.065),
        40
      );
    let v = 0.016;
    if (nuit && m.st !== 'couve') {
      m.st = 'couve';
      m.t = 5;
      m.dn = 0;
    }
    if (m.st === 'couve') {
      m.as = Math.min(1, m.as + dt * 0.5);
      if (m.as > 0.9 && !m.dn && m.P.every(p => Sphere.distance(p.p, m.p) < 0.016)) {
        m.dn = 1;
        this.noter('emeupapa', m.p);
      }
      if (!nuit) {
        m.st = 'picore';
        m.t = 4;
      }
    } else {
      m.as = Math.max(0, m.as - dt * 0.6);
      if (m.st === 'marche' || m.st === 'course' || m.st === 'vaboire') {
        v = m.st === 'course' ? 0.068 : 0.016;
        if (!m.tg) m.tg = tir();
        if (!m.tg || Animal.allerA(m, m.tg, v, dt, m.st === 'course' ? 6 : 3, ozOk) || m.bl > 1.5) {
          m.bl = 0;
          m.tg = null;
          if (m.st === 'course' && (m.nc = (m.nc || 0) + 1) < 3) {
            m.tg = tir();
          } else {
            const bo = m.st === 'vaboire';
            m.nc = 0;
            m.st = bo ? 'boit' : 'picore';
            m.t = bo ? 8 : rnd(5, 10);
            if (bo) m.soif = 0;
          }
        }
      } else if (m.st === 'boit') {
        Animal.tournerVers(m, this.B, dt * 4);
        if (m.t <= 0) {
          m.st = 'picore';
          m.t = 3;
        }
      } else if (m.st === 'curieux') {
        const k = this.K && this.K.M[0];
        if (!k || m.t <= 0) {
          m.st = 'marche';
          m.tg = null;
        } else if (Sphere.distance(k.p, m.p) > 0.034) Animal.allerA(m, k.p, 0.02, dt, 3, ozOk);
        else {
          Animal.tournerVers(m, k.p, dt * 5);
          if (!m.cu) {
            m.cu = 1;
            this.noter('emeucurieux', m.p);
          }
        }
      } else if (m.t <= 0) {
        const x = Math.random();
        if (m.soif > 0.7) {
          m.st = 'vaboire';
          m.tg = Sphere.decaler(this.B, OZE + 0.011, rnd(0, 6), new V3());
        } else if (x < 0.24) {
          m.st = 'course';
          m.tg = null;
          this.noter('emeucourse', m.p);
          Sons.bruit('ktamb', m.p);
        } else if (x < 0.5) {
          m.st = 'curieux';
          m.t = 16;
          m.cu = 0;
        } else {
          m.st = 'marche';
          m.tg = null;
        }
      }
    }
    m.P.forEach((p, i) => {
      const a = m.st === 'couve' ? i * 1.3 : 0;
      const q =
          m.st === 'couve'
            ? Sphere.decaler(m.p, 0.006, a, _w1)
            : _w1
                .copy(m.p)
                .addScaledVector(m.h, -0.017 - 0.0085 * i)
                .addScaledVector(_w2.crossVectors(m.p, m.h), (i % 2 ? 1 : -1) * 0.005)
                .normalize(),
        d = Sphere.distance(p.p, q);
      p.moving = 0;
      if (d > 0.007 || (p.ok && d > 0.002)) {
        p.ok = 1;
        const o = q.clone();
        if (Animal.allerA(p, o, Math.min(0.085, 0.015 + d * 1.2), dt, 8, Planete.convientALaCourse) || d < 0.003) p.ok = 0;
      }
    });
  }

  dessinerEmeus(rdt, now, see) {
    const m = this.M;
    if (!m) return;
    m.suivreEnDouceur(Math.min(1, rdt * 8));
    if (see(m.vp)) {
      const co = m.st === 'course' && m.moving;
      m.g += ((m.moving ? 1 : 0) - m.g) * Math.min(1, rdt * 6);
      m.pas += m.poserLesPattes(0.32 * m.sc, rdt, 0.22, 0.95);
      const pi = m.st === 'picore' && Math.sin(now * 0.9 + m.ph) > -0.3,
        k = Math.min(1, rdt * 5),
        nk =
          m.st === 'boit'
            ? 2.15
            : pi
              ? 2.2 + 0.12 * Math.sin(now * 8)
              : m.as > 0.5
                ? 0.5
                : co
                  ? 0.75
                  : 0.18 + 0.07 * Math.sin(m.pas * 2) * m.g;
      m.nk += (nk - m.nk) * k;
      m.ny += ((m.moving || pi ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.6 + m.ph) * 2.2)) - m.ny) * k;
      const s = m.sc,
        y = 0.36 - 0.25 * m.as;
      Dessin.repereEn(
        m.vp,
        Dessin.tourDeFace(m.vp, m.h),
        Planete.rayonDuSol(m.vp) + (co ? 0.035 * Math.abs(Math.sin(m.pas)) : 0.008 * Math.abs(Math.sin(m.pas)) * m.g),
        s,
        0,
        0.03 * Math.sin(m.pas) * m.g,
        0
      );
      _wB.copy(_zM);
      Dessin.attacher(_wC, _wB, 0, y, 0, pi || m.st === 'boit' ? 0.22 : 0, 0, 0);
      Dessin.ajouter(ozEmC, _wC);
      Dessin.attacher(_wH, _wC, 0, 0.035, 0.14, m.nk, m.ny, 0);
      Dessin.ajouter(ozEmN, _wH);
      if (m.as < 0.85)
        for (const x of [1, -1]) {
          Dessin.attacher(_wC, _wB, x * 0.045, y - 0.04, -0.012, m.am * m.g * pasW(m.pas + (x > 0 ? 0 : Math.PI)) - 0.9 * m.as, 0, 0);
          Dessin.ajouter(ozEmP, _wC);
        }
    }
    for (const p of m.P) {
      p.suivreEnDouceur(Math.min(1, rdt * 10));
      if (!see(p.vp)) continue;
      p.g = (p.g || 0) + ((p.moving ? 1 : 0) - (p.g || 0)) * Math.min(1, rdt * 8);
      p.pas += p.poserLesPattes(0.048 * p.sc, rdt, 0.3, 0.85);
      const as = m.as > 0.6 ? 1 : 0,
        pc = !p.moving && !as ? 0.7 * Math.max(0, Math.sin(now * 6 + p.ph)) * (Math.sin(now * 0.8 + p.ph) > 0 ? 1 : 0) : 0;
      Dessin.repereEn(
        p.vp,
        Dessin.tourDeFace(p.vp, p.h),
        Planete.rayonDuSol(p.vp) - 0.03 * as + 0.012 * Math.abs(Math.sin(p.pas)) * p.g,
        1.15 * p.sc,
        pc * 0.6,
        0,
        0
      );
      _wB.copy(_zM);
      Dessin.ajouter(ozPou, _wB);
      if (!as)
        for (const x of [1, -1]) {
          Dessin.attacher(_wC, _wB, x * 0.013, 0.042, 0, p.am * p.g * pasW(p.pas + (x > 0 ? 0 : Math.PI)) - pc * 0.6, 0, 0);
          Dessin.ajouter(ozPoP, _wC);
        }
    }
  }

  vivreKoala(dt) {
    const C = this.C;
    if (!C) return;
    C.t -= dt;
    if (C.st === 'sol') {
      const m = C.m;
      if (C.t <= 0 || Animal.allerA(m, C.pied, 0.011, dt, 3, () => true) || m.bl > 6) {
        C.E = C.nE;
        C.a = C.na;
        C.st = 'grimpe';
        C.y = 0.06;
        C.yt = rnd(0.6, 0.92);
        C.m = null;
        C.poserSurLArbre();
      } else {
        C.p.copy(m.p);
        C.h.copy(m.h);
      }
      return;
    }
    if (C.st === 'grimpe' || C.st === 'descend') {
      const d = C.yt - C.y,
        v = 0.075 * dt;
      if (Math.abs(d) <= v) {
        C.y = C.yt;
        if (C.st === 'descend') {
          C.st = 'sol';
          C.t = 40;
          C.m = Animal.naitre(C.p, { h: C.h.clone().multiplyScalar(-1) }, Koala);
          C.m.head = C.m.h;
          C.na = 0;
          C.pied = Sphere.decalerVers(C.nE.p, _w1.copy(C.p).sub(C.nE.p), 0.0085 * C.nE.s);
          let b = 9;
          for (let i = 0; i < 24; i++) {
            const d2 = Sphere.distance(Sphere.decaler(C.nE.p, 0.0078, (i * TAU) / 24, _w2), C.pied);
            if (d2 < b) {
              b = d2;
              C.na = (i * TAU) / 24;
            }
          }
          this.noter('koalaterre', C.p);
        } else {
          C.st = 'mange';
          C.t = rnd(9, 14);
          C.n++;
        }
      } else C.y += Math.sign(d) * v;
      return;
    }
    if (C.st === 'dort' && C.t <= 0) {
      if (C.n % 3 === 2 && Horloge.soleil(C.p) < 0.5 && !ozPl(C.p)) {
        const V = this.E.filter(e => e !== C.E && e !== this.L.E).sort((a, b) => Sphere.distance(a.p, C.p) - Sphere.distance(b.p, C.p));
        if (V[0] && knLigne(C.E.p, V[0].p)) {
          C.nE = V[0];
          C.st = 'descend';
          C.yt = 0.02;
          C.n++;
          return;
        }
      }
      C.st = 'grimpe';
      C.yt = clamp(C.y + (C.y > 0.75 ? -1 : 1) * rnd(0.12, 0.25), 0.5, 0.95);
    } else if (C.st === 'mange' && C.t <= 0) {
      this.noter('koalafeuille', C.p);
      C.st = 'dort';
      C.t = rnd(24, 40);
    }
  }

  dessinerKoalas(rdt, now, see) {
    const C = this.C;
    if (!C || !see(C.p)) return;
    const so = C.st === 'sol',
      gr = C.st === 'grimpe' || C.st === 'descend' || so,
      u = gr ? Math.sin(now * (so ? 6 : 5)) : 0;
    C.hd = gjVers(C.hd, C.st === 'dort' ? 0.55 : C.st === 'mange' ? 0.1 + 0.06 * Math.sin(now * 8) : -0.1, 3);
    C.ny = gjVers(C.ny, C.st === 'dort' ? 0.5 : gr ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.35 + C.ph) * 2), 3);
    Dessin.repereEn(
      C.p,
      C.h,
      Planete.rayonDuSol(C.p) + (so ? 0.01 * Math.abs(u) : C.y * C.E.s + 0.02 * u),
      1.35,
      so ? 0.95 : 0,
      0.08 * u,
      0,
      C.st === 'dort' ? 1 + 0.02 * Math.sin(now * 1.3) : 1
    );
    _wB.copy(_zM);
    Dessin.ajouter(ozKoC, _wB);
    Dessin.attacher(_wH, _wB, 0, 0.14, 0.012, C.hd - (so ? 0.95 : 0), C.ny + (so ? 0 : 0), C.st === 'dort' ? 0.18 : 0);
    Dessin.ajouter(ozKoH, _wH);
    if (C.st !== 'dort') Dessin.ajouter(ozKoY, _wH);
    Dessin.attacher(_wC, _wB, 0, 0.045, -0.062, 0, 0.2 * Math.sin(Dessin.parPaliers(now * 0.3) * 2), 0);
    Dessin.ajouter(ozKoB, _wC);
  }

  vivreWombat(dt) {
    const W = this.W;
    if (!W) return;
    const nuit = Horloge.soleil(W.p) < 0.16,
      pl = ozPl(W.p);
    W.t -= dt;
    W.moving = 0;
    W.k = clamp(W.k + (W.st === 'dort' ? -1 : 1) * dt * 1.4, 0, 1);
    for (const c of W.cu) c.t -= dt;
    W.cu = W.cu.filter(c => c.t > 0);
    if (W.st === 'dort') {
      W.p.copy(W.nid);
      W.h.copy(W.hn);
      if (nuit && !pl && W.t <= 0) {
        W.st = 'broute';
        W.t = 3;
      }
    } else if (!nuit || pl) {
      if (W.st !== 'rentre') {
        W.st = 'rentre';
        W.tg = Sphere.decalerVers(W.nid, W.hn, 0.012);
      }
      if (Animal.allerA(W, W.tg, pl ? 0.034 : 0.016, dt, 4, ozOk) || W.bl > 5) {
        W.bl = 0;
        W.st = 'dort';
        W.t = 6;
      }
    } else if (W.st === 'va') {
      if (!W.tg || Animal.allerA(W, W.tg, 0.013, dt, 3, ozOk) || W.bl > 2) {
        W.bl = 0;
        if (++W.n % 3 === 2) {
          W.st = 'cubes';
          W.t = 4;
        } else {
          W.st = 'broute';
          W.t = rnd(4, 9);
        }
      }
    } else if (W.st === 'cubes') {
      if (W.t < 2 && !W.po) {
        W.po = 1;
        const b = Sphere.decalerVers(W.p, _w1.copy(W.h).multiplyScalar(-1), 0.013).clone();
        for (let i = 0; i < 4; i++)
          W.cu.push({
            p: Sphere.decaler(b, 0.0024 * (i ? 1 : 0), i * 2.1, new V3()),
            y: i === 3 ? 0.024 : 0,
            h: Sphere.capAuHasard(b),
            t: 90
          });
        if (W.cu.length > 10) W.cu.splice(0, W.cu.length - 10);
        this.noter('wombatcube', W.p);
      }
      if (W.t <= 0) {
        W.po = 0;
        W.st = 'broute';
        W.t = 5;
      }
    } else if (W.t <= 0) {
      W.st = 'va';
      W.tg = Sphere.autourDe(W.nid, 0.09, ozOk, 30);
    }
  }

  vivreEchidnes(dt) {
    const [H0, ...V] = this.H;
    if (!H0) return;
    H0.t -= dt;
    H0.moving = 0;
    const W = this.W,
      pl = ozPl(H0.p),
      pr =
        (H0.pt = (H0.pt || 0) - dt) <= 0
          ? ((H0.pt = 0.7), ozPeur(H0.p) || (this.M && this.M.st === 'course' && Sphere.distance(this.M.p, H0.p) < 0.03 ? 1 : 0))
          : 0;
    if (pr && H0.st !== 'boule' && H0.st !== 'abri') {
      H0.st = 'boule';
      H0.t = 7;
      this.noter('ozboule', H0.p);
    }
    H0.bo = clamp(H0.bo + (H0.st === 'boule' ? 1 : -1) * dt * 2.2, 0, 1);
    const tr = ecosysteme.si === 3 && !pl;
    if (H0.st === 'boule') {
      if (H0.t <= 0) {
        H0.st = 'marche';
        H0.tg = null;
      }
    } else if (pl && W && H0.st !== 'abri') {
      H0.tg = H0.ab = H0.ab || Sphere.decalerVers(W.nid, W.hn, 0.011);
      if (Animal.allerA(H0, H0.ab, 0.026, dt, 4, ozOk) || H0.bl > 4) {
        H0.bl = 0;
        H0.st = 'abri';
        if (W.st === 'dort' || W.st === 'rentre') this.noter('wombatabri', H0.p);
      }
    } else if (H0.st === 'abri') {
      Animal.prendreLeCap(H0, W.hn, dt * 3);
      if (!pl) {
        H0.st = 'marche';
        H0.tg = null;
        H0.ab = null;
      }
    } else if (H0.st === 'marche') {
      if (!H0.tg) {
        const T = this.T.length && Math.random() < 0.6 ? pick(this.T) : null;
        H0.te = T;
        H0.tg = T ? Sphere.decaler(T.p, 0.0125 * T.s, rnd(0, 6), new V3()) : Sphere.autourDe(this.c, 0.18, ozOk, 30);
      }
      if (!H0.tg || Animal.allerA(H0, H0.tg, 0.011, dt, 2.5, ozOk) || H0.bl > 2) {
        H0.bl = 0;
        H0.st = H0.te && Sphere.distance(H0.te.p, H0.p) < 0.02 ? 'lape' : 'fouille';
        H0.t = H0.st === 'lape' ? 11 : rnd(3, 6);
        H0.tg = null;
        if (H0.st === 'lape') this.noter('echidlape', H0.p);
      }
    } else {
      if (H0.te && H0.st === 'lape') Animal.tournerVers(H0, H0.te.p, dt * 4);
      if (H0.t <= 0) H0.st = 'marche';
    }
    let P = H0;
    for (const m of V) {
      m.k = clamp(m.k + (tr ? 1 : -1) * dt * 0.5, 0, 1);
      m.bo = H0.bo;
      m.moving = 0;
      if (m.k > 0) {
        const q = _w1.copy(P.p).addScaledVector(P.h, -0.0145).normalize().clone(),
          d = Sphere.distance(q, m.p);
        if (d > 0.05 && m.k < 0.1) m.p.copy(q);
        else if (d > 0.0025) Animal.allerA(m, q, Math.min(0.03, 0.012 + d * 0.6), dt, 5, ozOk);
      }
      P = m;
    }
    if (tr && V.every(m => m.k > 0.9 && Sphere.distance(m.p, H0.p) < 0.045) && H0.moving && (this.tt = (this.tt || 0) - dt) <= 0) {
      this.tt = 40;
      this.noter('echidtrain', H0.p);
    }
  }

  dessinerSols(rdt, now, see) {
    const W = this.W;
    if (W && see(W.nid)) {
      Dessin.repereEn(W.nid, W.hn, Planete.rayonDuSol(W.nid), 1.7);
      Dessin.ajouter(ozTro, _zM);
    }
    if (W) {
      for (const c of W.cu)
        if (see(c.p)) {
          Dessin.repereEn(c.p, c.h, Planete.rayonDuSol(c.p) + 0.002 + c.y, 1.25);
          Dessin.ajouter(ozCub, _zM);
        }
      if (W.k > 0.03) {
        W.suivreEnDouceur(Math.min(1, rdt * 8));
        if (see(W.vp)) {
          W.g += ((W.moving ? 1 : 0) - W.g) * Math.min(1, rdt * 6);
          W.pas += W.poserLesPattes(0.046 * W.sc, rdt, 0.3, 0.75);
          Dessin.repereEn(
            W.vp,
            Dessin.tourDeFace(W.vp, W.h),
            Planete.rayonDuSol(W.vp) - 0.16 * (1 - W.k),
            W.sc,
            W.st === 'broute' ? 0.1 + 0.03 * Math.sin(now * 7) : W.st === 'cubes' ? -0.12 : 0,
            0.06 * Math.sin(W.pas) * W.g + (W.st === 'cubes' ? 0.05 * Math.sin(now * 12) : 0),
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozWoC, _wB);
          for (const [x, z] of [
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1]
          ]) {
            Dessin.attacher(_wC, _wB, x * 0.042, 0.046, z * 0.062, W.am * W.g * pasW(W.pas + (x * z > 0 ? 0 : Math.PI)), 0, 0);
            Dessin.ajouter(ozWoP, _wC);
          }
        }
      }
    }
    for (const m of this.H)
      if (m.k > 0.03) {
        m.suivreEnDouceur(Math.min(1, rdt * 8));
        if (!see(m.vp)) continue;
        m.pas += m.poserLesPattes(0.045 * m.sc, rdt, 0.3, 0.6);
        Dessin.repereEn(
          m.vp,
          Dessin.tourDeFace(m.vp, m.h),
          Planete.rayonDuSol(m.vp) - 0.016 * m.bo + 0.003,
          m.sc * (0.3 + 0.7 * m.k),
          0,
          m.moving ? 0.14 * Math.sin(m.pas) : 0,
          0,
          1 + 0.2 * m.bo + (m.st === 'boule' ? 0.02 * Math.sin(now * 9) : 0)
        );
        _wB.copy(_zM);
        Dessin.ajouter(ozEcC, _wB);
        if (m.bo < 0.85) {
          const l = m.st === 'lape' ? 0.25 * Math.sin(now * 11) : m.st === 'fouille' ? 0.3 + 0.2 * Math.sin(now * 6) : 0.1;
          Dessin.attacher(_wC, _wB, 0, 0.036, 0.068 * (1 - m.bo * 0.8), l, 0.25 * Math.sin(now * 1.7 + m.ph), 0);
          Dessin.ajouter(ozEcN, _wC);
        }
      }
  }

  vivreOrnithorynque(dt) {
    const O = this.O;
    if (!O) return;
    const ac = Horloge.soleil(this.B) < 0.3;
    O.t -= dt;
    O.k = clamp(O.k + (O.st === 'cache' || O.st === 'fond' ? -1 : 1) * dt * 1.6, 0, 1);
    if (O.st === 'nage' || O.st === 'fond') {
      O.a += dt * (O.st === 'fond' ? 0.5 : 0.75);
      O.r += (0.0165 + 0.006 * Math.sin(O.a * 1.7) - O.r) * Math.min(1, dt);
    }
    const p1 = Sphere.decaler(this.B, O.r, O.a + 0.15, _w1);
    Sphere.decaler(this.B, O.r, O.a, O.p);
    O.h
      .copy(p1)
      .sub(O.p)
      .addScaledVector(O.p, -O.p.dot(_w2.copy(p1).sub(O.p)))
      .normalize();
    if (O.st === 'cache') {
      if (ac && O.t <= 0) {
        O.st = 'nage';
        O.t = rnd(6, 10);
      }
    } else if (O.st === 'nage') {
      if (O.t <= 0) {
        if (!ac) {
          O.st = 'cache';
          O.t = 8;
        } else {
          O.st = 'fond';
          O.t = 6;
          lancerGerbe(2, O.p, ['#dff6ff'], 1, 0, 0, 0.9, 0.1, 0);
          Sons.bruit('orplouf', O.p);
        }
      }
    } else if (O.st === 'fond') {
      if (Math.random() < dt * 3)
        lancerParticule(
          2,
          _w3
            .copy(O.p)
            .multiplyScalar(Planete.rayonDuSol(O.p) + 0.045)
            .clone(),
          O.p,
          0,
          0,
          0.8,
          0.05,
          '#e8fbff',
          0
        );
      if (O.t <= 0) {
        O.st = 'mache';
        O.t = 4;
        this.noter('ornibulle', O.p);
      }
    } else if (O.t <= 0) {
      O.st = 'nage';
      O.t = rnd(6, 10);
    }
  }

  dessinerOrages(now, see) {
    const O = this.O;
    if (!O || O.k < 0.03 || !see(O.p)) return;
    Dessin.repereEn(
      O.p,
      O.h,
      Planete.rayonDuSol(O.p) + 0.036 - 0.07 * (1 - O.k) + 0.004 * Math.sin(now * 2.2),
      1.2,
      O.st === 'fond' ? 0.5 * (1 - O.k) : O.st === 'mache' ? -0.1 : 0,
      0.06 * Math.sin(now * 4),
      0
    );
    _wB.copy(_zM);
    Dessin.ajouter(ozOrC, _wB);
    Dessin.attacher(_wC, _wB, 0, 0.006, -0.062, 0.22 * Math.sin(now * 4), 0.18 * Math.sin(now * 2.6), 0);
    Dessin.ajouter(ozOrQ, _wC);
  }

  /* le martin-chasseur : il rit à l'aube et au couchant */
  vivreRieurs(dt) {
    const L = this.L;
    if (!L) return;
    const s = Horloge.soleil(L.E.p),
      jour = s > 0.03;
    L.cd -= dt;
    L.ri = Math.max(0, (L.ri || 0) - dt);
    if (L.cd <= 0 && s > -0.04 && s < 0.17 && L.B.every(b => b.st === 'perche')) {
      L.cd = 55;
      L.ri = 6.4;
      Sons.bruit('kooka', L.E.p);
      this.noter('kookarire', L.E.p);
    }
    if (L.ri > 0 && L.ri < 3.4 && !L.r2) {
      L.r2 = 1;
      Sons.bruit('kooka', L.E.p);
    }
    if (!L.ri) L.r2 = 0;
    for (const b of L.B) {
      const l = ozFil(b, dt, 0.12),
        x = 0.19 + 0.1 * b.i;
      b.t -= dt;
      if (b.st === 'perche') {
        if (b.t <= 0 && jour && !L.ri && !ozPl(b.p)) {
          const q = Sphere.autourDe(
            L.E.p,
            0.07,
            q => ozOk(q) && Sphere.distance(q, L.E.p) > 0.025 && !this.S.some(z => Sphere.distance(z.p, q) < 0.008),
            20
          );
          if (q && L.B[1 - b.i].st === 'perche') {
            b.st = 'plonge';
            ozVol(b, q, 0, 1.1);
          } else b.t = 5;
        }
      } else if (b.st === 'plonge') {
        if (l) {
          b.st = 'prise';
          b.t = 1.6;
          lancerGerbe(0, b.p, ['#c9774a'], 4, 0.5, 0.6, 0.5, 0.03, 2);
          this.noter('kookaplonge', b.p);
        }
      } else if (b.st === 'prise') {
        if (b.t <= 0) {
          b.st = 'remonte';
          ozVol(b, ozPerche(L.E, x), ozPy(L.E, x), 1.7);
        }
      } else if (l) {
        b.st = 'perche';
        b.t = rnd(14, 26);
        b.y = ozPy(L.E, x);
      }
    }
  }

  /* les cacatoès rosalbins : une bande bruyante */
  vivreCrottes(dt) {
    const G = this.G;
    if (!G) return;
    G.t -= dt;
    const s = Horloge.soleil(G.E.p),
      nuit = s < -0.05,
      pl = ozPl(G.E.p),
      va = (st, t, F) => {
        G.st = st;
        G.t = t;
        G.O.forEach((o, i) => {
          const [q, y] = F(o, i);
          o.dl = rnd(0, 1.1);
          o.nx = [q, y];
        });
        if (!nuit) Sons.bruit('galah', G.O[0].p);
      };
    for (const o of G.O) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          ozVol(o, o.nx[0], o.nx[1]);
          o.nx = null;
        }
      } else ozFil(o, dt, 0.4);
      o.pl += ((pl && G.st === 'perche' && o.i % 2 === 0 && !nuit ? 1 : 0) - o.pl) * Math.min(1, dt * 2);
    }
    if (pl && !nuit && G.st === 'perche' && G.O[0].pl > 0.8 && !G.bd) {
      G.bd = 1;
      this.noter('cacabain', G.E.p);
    }
    if (!pl) G.bd = 0;
    const pe =
      (G.pt = (G.pt || 0) - dt) <= 0 && G.st !== 'perche'
        ? ((G.pt = 0.5),
          Sphere.plusProcheParmi(
            [
              ...(betes.eagle && betes.eagle.alt < 2 ? [betes.eagle] : []),
              ...svPred(),
              ...(this.M && this.M.st === 'course' ? [this.M] : [])
            ],
            G.O[0].p,
            0.05
          ))
        : 0;
    if (pe || (nuit && G.st !== 'perche') || (pl && G.st !== 'perche')) {
      G.E = pick(this.E.filter(e => e !== this.L.E)) || G.E;
      va('perche', rnd(14, 22), (o, i) => ozCime(G.E, i));
      if (pe) this.noter('cacaenvol', G.E.p);
      return;
    }
    if (G.t <= 0) {
      if (nuit || pl) {
        G.t = 5;
        return;
      }
      G.n = (G.n || 0) + 1;
      if (G.st !== 'perche') {
        G.E = pick(this.E.filter(e => e !== this.L.E)) || G.E;
        va('perche', rnd(12, 20), (o, i) => ozCime(G.E, i));
      } else if (G.n % 2) {
        const a0 = rnd(0, 6);
        va('boit', 12, (o, i) => [Sphere.decaler(this.B, OZE * 1.1 + 0.004, a0 + i * 0.28, new V3()), 0.02]);
      } else {
        const c = Sphere.autourDe(this.c, 0.17, q => ozOk(q) && !this.E.some(e => Sphere.distance(e.p, q) < 0.03), 40) || this.c;
        va('sol', rnd(12, 18), () => [Sphere.autourDe(c, 0.03, ozOk, 8) || c.clone(), 0]);
      }
    }
  }

  vivreJardin(dt) {
    const J = this.J;
    if (!J) return;
    const s = Horloge.soleil(J.nid),
      jour = s > 0.06 && !ozPl(J.nid),
      O = J.O,
      F = J.F,
      V = J.V,
      dev = Sphere.decalerVers(J.nid, J.h, 0.0145);
    J.t -= dt;
    const l = ozFil(O, dt, 0.25),
      lf = ozFil(F, dt, 0.3),
      lv = ozFil(V, dt, 0.3),
      va = (st, t) => {
        J.st = st;
        J.t = t;
      };
    if (!jour) {
      if (J.st !== 'nuit') {
        va('nuit', 0);
        J.it = null;
        ozVol(O, ozCime(this.E[0], 5)[0], ozCime(this.E[0], 5)[1]);
        if (F.y < 0.4) ozVol(F, ozCime(this.E[0], 3)[0], ozCime(this.E[0], 3)[1]);
        V.st = 0;
      }
      return;
    }
    if (J.st === 'nuit') {
      va('retour', 0);
      ozVol(O, dev, 0);
    } else if (J.st === 'range') {
      if (l) {
        Animal.tournerVers(O, Sphere.decalerVers(J.nid, J.h, 0.0135), dt * 5);
        if (J.t <= 0) {
          if (J.n >= 6 && J.cy >= 2) {
            J.cy = 0;
            va('visite', 5);
            ozVol(F, Sphere.decalerVers(J.nid, J.h, -0.004), 0.006, 2.4);
          } else {
            va('cherche', 0);
            const X = this.F.length && Math.random() < 0.6 ? pick(this.F).p : null,
              q = Sphere.autourDe(X || J.nid, X ? 0.006 : 0.15, q => ozOk(q) && Sphere.distance(q, J.nid) > 0.04, 30) || dev;
            ozVol(O, q, 0);
          }
        }
      }
    } else if (J.st === 'cherche') {
      if (l) va('ramasse', 2);
    } else if (J.st === 'ramasse') {
      if (J.t <= 0) {
        J.it = pick(OZB);
        va('retour', 0);
        ozVol(O, dev, 0);
        Sons.bruit('jardin', O.p);
      }
    } else if (J.st === 'retour') {
      if (l) {
        if (J.it) {
          J.n = Math.min(9, J.n + 1);
          J.it = null;
          J.cy++;
          this.noter('jardinbleu', O.p);
        }
        va('range', rnd(5, 9));
      }
    } else if (J.st === 'visite') {
      Animal.tournerVers(O, J.nid, dt * 5);
      if (lf) {
        Animal.prendreLeCap(F, J.h, dt * 5);
        if (J.t <= 0) {
          va('danse', 11);
          J.it = '#2f6fe0';
          this.noter('jardindanse', O.p);
          Sons.bruit('jardin', O.p);
        }
      }
    } else if (J.st === 'danse') {
      Animal.tournerVers(O, F.p, dt * 6);
      if (Math.random() < dt * 0.5) Sons.bruit('jardin', O.p);
      if (J.t <= 0) {
        J.it = null;
        ozVol(F, ozCime(this.E[0], 3)[0], ozCime(this.E[0], 3)[1]);
        va('range', 6);
      }
    }
    J.vt -= dt;
    if (!V.st && J.vt <= 0 && J.n > 3 && J.st === 'cherche') {
      V.st = 1;
      ozVol(V, dev, 0);
    } else if (V.st === 1 && lv) {
      V.st = 2;
      V.w = 1.6;
    } else if (V.st === 2 && (V.w -= dt) <= 0) {
      V.st = 3;
      J.n--;
      V.it = pick(OZB);
      this.noter('jardinvol', V.p);
      ozVol(V, ozCime(this.E[this.E.length - 1], 4)[0], ozCime(this.E[this.E.length - 1], 4)[1]);
    } else if (V.st === 3 && lv) {
      V.st = 0;
      V.it = null;
      J.vt = rnd(70, 110);
    }
  }

  dessinerOiseaux(rdt, now, see) {
    const L = this.L;
    if (L)
      for (const b of L.B)
        if (see(b.p)) {
          const v = b.u < 1,
            ri = L.ri > 0 && b.st === 'perche';
          Dessin.repereEn(
            b.p,
            b.st === 'perche' ? L.E.h : b.h,
            gfHaut(b, b.y),
            1.75,
            v ? (b.st === 'plonge' ? 0.7 : -0.2) : b.st === 'prise' ? 0.35 : ri ? -0.35 : -0.12,
            0,
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozKoo, _wB);
          const re = ri ? Math.abs(Math.sin(now * 11 + b.i)) : 0;
          b.hd = gjVers(b.hd, ri ? -0.75 : b.st === 'prise' ? 0.5 * Math.sin(now * 16) : v ? 0.2 : 0.1, 7);
          Dessin.attacher(_wH, _wB, 0, 0.073, 0.02, b.hd, ri || v ? 0 : 0.8 * Math.sin(Dessin.parPaliers(now * 0.5 + b.ph) * 2.4), 0);
          Dessin.ajouter(ozKoT, _wH);
          Dessin.attacher(_wC, _wH, 0, -0.006, 0.028, 0.12 + 0.4 * re, 0, 0);
          Dessin.ajouter(ozKoM, _wC);
          ozVole(_wB, 0.9 * Math.sin(now * 17 + b.ph), !v, '#7a5a42', 0, 1.1);
        }
    const G = this.G;
    if (G)
      for (const o of G.O)
        if (see(o.p)) {
          const v = o.u < 1,
            pi = !v && (G.st === 'sol' || G.st === 'boit') ? 0.75 * Math.max(0, Math.sin(now * 5 + o.ph)) : 0;
          Dessin.repereEn(
            o.p,
            G.st === 'boit' && !v
              ? _w2
                  .copy(this.B)
                  .sub(o.p)
                  .addScaledVector(o.p, 1 - o.p.dot(this.B))
                  .normalize()
              : o.h,
            gfHaut(o, o.y) + (o.pl > 0.02 ? -0.03 * o.pl : 0),
            1.45,
            v ? -0.15 : pi,
            v ? 0.2 * Math.sin(now * 2 + o.ph) : Math.PI * o.pl,
            0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozCaC, _wB);
          ozVole(_wB, o.pl > 0.3 ? 0.5 * Math.sin(now * 9 + o.ph) : 0.95 * Math.sin(now * 15 + o.ph), !v && o.pl < 0.3, '#b8bcc6');
        }
    const J = this.J;
    if (J && see(J.nid)) {
      Dessin.repereEn(J.nid, J.h, Planete.rayonDuSol(J.nid), 1.35);
      Dessin.ajouter(ozTon, _zM);
      for (let i = 0; i < J.n; i++) {
        const q = ozTre(J, i);
        Dessin.repereEn(q, J.h, Planete.rayonDuSol(q) + 0.008, 1.35);
        Dessin.ajouter(ozBle, _zM, _wK.set(OZB[i % 6]));
      }
    }
    if (J)
      for (const [o, c, it] of [
        [J.O, '#2b3f8c', J.it],
        [J.F, '#8a9a4e', null],
        [J.V, '#2b3f8c', J.V.it]
      ])
        if (see(o.p)) {
          const v = o.u < 1,
            da = J.st === 'danse' && o === J.O,
            ra = (o === J.O && J.st === 'range') || (o === J.V && J.V.st === 2) || (o === J.O && J.st === 'ramasse'),
            sa = da ? Math.abs(Math.sin(now * 7)) : 0;
          Dessin.repereEn(
            o.p,
            o.h,
            gfHaut(o, o.y) + 0.05 * sa,
            1.45,
            v ? -0.12 : ra ? 0.55 * Math.max(0, Math.sin(now * 5)) : da ? -0.25 : 0,
            da ? 0.22 * Math.sin(now * 14) : 0,
            da ? 0.5 * Math.sin(now * 3) : 0
          );
          _wB.copy(_zM);
          Dessin.ajouter(ozJaC, _wB, _wK.set(c));
          Dessin.ajouter(ozJaY, _wB);
          ozVole(_wB, da ? 0.35 + 0.5 * Math.sin(now * 20) : 0.95 * Math.sin(now * 19), !v && !da, c);
          if (it) {
            Dessin.attacher(_wC, _wB, 0, 0.048, 0.058, 0, 0, 0);
            Dessin.ajouter(ozBle, _wC, _wK.set(it));
          }
        }
  }

  dessiner(rdt, now) {
    for (const m of ozAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(0.85),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
      ozEau.visible = ozBou.visible = this.B.dot(contemplation.vc) > 0.3;
      if (this.c.dot(contemplation.vc) > 0.3) {
        for (const E of this.E)
          if (see(E.p)) {
            Dessin.repereEn(E.p, E.h, Planete.rayonDuSol(E.p) - 0.012, E.s);
            _wB.copy(_zM);
            Dessin.ajouter(ozEuT, _wB);
            const w = 0.016 * leVent * Math.sin(now * 1.2 + E.ph);
            Dessin.attacher(_wC, _wB, 0, 0, 0, w, 0, w * 0.8);
            Dessin.ajouter(ozEuC, _wC);
          }
        for (const T of this.T)
          if (see(T.p)) {
            Dessin.repereEn(T.p, T.h, Planete.rayonDuSol(T.p) - 0.01, T.s);
            Dessin.ajouter(ozTer, _zM);
          }
        for (const N of this.N)
          if (see(N.p)) {
            Dessin.repereEn(N.p, N.h, Planete.rayonDuSol(N.p) - 0.008, N.s);
            Dessin.ajouter(ozBaT, _zM);
            if (N.k > 0.1) {
              _wC
                .copy(_zM)
                .multiply(_wH.makeTranslation(0, 0.29 * (1 - N.k), 0))
                .scale(_w3.setScalar(Math.max(0.05, N.k)));
              Dessin.ajouter(ozBaF, _wC);
            }
          }
        for (const S of this.S)
          if (see(S.p)) {
            Dessin.repereEn(S.p, S.h, Planete.rayonDuSol(S.p) - 0.006, S.s);
            Dessin.ajouter(ozSpi, _zM);
          }
        for (const f of this.F)
          if (see(f.p)) {
            const w = 0.12 * leVent * Math.sin(now * 2 + f.ph);
            Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.004, f.s, w, w * 0.6);
            Dessin.ajouter(ozPaF, _zM);
          }
        if (this.R && see(this.R.p)) {
          Dessin.repereEn(this.R.p, this.R.h, Planete.rayonDuSol(this.R.p) - 0.05, this.R.s);
          Dessin.ajouter(ozRoc, _zM);
        }
        this.dessinerKangourous(rdt, now, see);
        this.dessinerEmeus(rdt, now, see);
        this.dessinerKoalas(rdt, now, see);
        this.dessinerSols(rdt, now, see);
        this.dessinerOrages(now, see);
        this.dessinerOiseaux(rdt, now, see);
      }
    } else ozEau.visible = ozBou.visible = false;
    for (const m of ozAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  toucher(p) {
    if (!this.on) return;
    const H0 = this.H[0];
    if (H0 && Sphere.distance(H0.p, p) < 0.025 && H0.st !== 'abri') {
      H0.st = 'boule';
      H0.t = 6;
      this.noter('ozboule', H0.p);
    }
    const K = this.K;
    if (K && !['guet', 'bond'].includes(K.st) && Sphere.distance(K.M[0].p, p) < 0.06) this.fuite(K, p);
    if (this.L && Sphere.distance(this.L.E.p, p) < 0.03 && !this.L.ri) {
      this.L.ri = 6.4;
      Sons.bruit('kooka', this.L.E.p);
    }
    const O = this.O;
    if (O && O.st === 'nage' && Sphere.distance(O.p, p) < 0.03) O.t = 0;
    if (this.G && this.G.st !== 'perche' && Sphere.distance(this.G.O[0].p, p) < 0.05) this.G.t = 0;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => L.push({ k, p: p || o.p, o, t }),
      M0 = this.M,
      C = this.C,
      W = this.W,
      H0 = this.H[0],
      O = this.O,
      G = this.G,
      J = this.J;
    for (const m of this.K.M) at('kangourou', m, ozTK(this.K, m));
    if (this.K.j.k > 0.5) at('kangourou', this.K.j, 'Le petit s’entraîne à bondir. Il tombe parfois');
    at(
      'emeu',
      M0,
      {
        marche: 'Le père promène ses petits rayés',
        picore: 'L’émeu picore, les petits l’imitent',
        course: 'L’émeu court. Personne ne sait pourquoi, lui non plus',
        couve: 'Les petits dorment sous le père',
        boit: 'L’émeu boit au billabong',
        vaboire: 'L’émeu a soif',
        curieux: 'L’émeu veut voir ça de plus près'
      }[M0.st]
    );
    at(
      'koala',
      C,
      {
        dort: 'Le koala dort. Il dort vingt heures par jour',
        mange: 'Le koala choisit sa feuille, longuement',
        grimpe: 'Le koala change d’étage',
        descend: 'Le koala descend à reculons',
        sol: 'Le koala change d’arbre. C’est toute une expédition'
      }[C.st]
    );
    if (W && W.k > 0.5)
      at(
        'wombat',
        W,
        {
          broute: 'Le wombat tond l’herbe, la nuit',
          va: 'Un wombat, pressé lentement',
          cubes: 'Le wombat marque son domaine. Avec des cubes',
          rentre: 'Le wombat rentre au terrier'
        }[W.st] || 'Le wombat'
      );
    if (W) at('wombat', W, H0.st === 'abri' ? 'Le terrier du wombat est ouvert à tous, les jours de pluie' : 'Le terrier du wombat', W.nid);
    at(
      'echidne',
      H0,
      {
        boule: 'L’échidné s’est mis en boule. Revenez plus tard',
        lape: 'L’échidné lape des termites, cent coups de langue par minute',
        abri: 'L’échidné attend la fin de l’averse, chez le wombat',
        fouille: 'L’échidné fouille la terre'
      }[H0.st] || (this.H[1].k > 0.5 ? 'Le petit train des échidnés : les mâles suivent la femelle' : 'L’échidné se dandine')
    );
    if (O.k > 0.4)
      at('ornitho', O, O.st === 'mache' ? 'L’ornithorynque mâche ce qu’il a trouvé au fond' : 'L’ornithorynque nage, sans faire de bruit');
    for (const b of this.L.B)
      at(
        'kooka',
        b,
        this.L.ri
          ? 'Les martins-chasseurs éclatent de rire'
          : b.st === 'prise'
            ? 'Le martin-chasseur a attrapé quelque chose'
            : 'Le martin-chasseur surveille le sol'
      );
    at(
      'cacatoes',
      G.O[0],
      G.O[0].pl > 0.5
        ? 'Sous la pluie, les cacatoès se pendent la tête en bas'
        : {
            perche: 'Les cacatoès rosalbins bavardent tout en haut',
            boit: 'La bande rose boit au billabong',
            sol: 'Les cacatoès cherchent des graines'
          }[G.st]
    );
    if (J) {
      at(
        'jardinier',
        J.O,
        {
          cherche: 'Le jardinier cherche du bleu',
          ramasse: 'Quelque chose de bleu !',
          retour: J.it ? 'Le jardinier rapporte un trésor bleu' : 'Le jardinier rentre à son allée',
          range: 'Le jardinier arrange sa collection',
          visite: 'Une femelle vient voir l’allée',
          danse: 'Le jardinier danse, son plus beau bleu au bec'
        }[J.st] || 'Le jardinier satiné'
      );
      at('jardinier', J, J.V.st === 2 ? 'Un rival vole un trésor bleu' : 'L’allée du jardinier : ' + J.n + ' trésors bleus', J.nid);
    }
    for (const E of this.E)
      at('eucalyptus', E, ecosysteme.si === 1 ? 'L’eucalyptus perd son écorce, pas ses feuilles' : 'Un eucalyptus au tronc blanc');
    for (const N of this.N) at('banksia', N, N.k > 0.6 ? 'Le banksia allume ses bougies' : 'Un banksia');
    for (const f of this.F.slice(0, 6)) at('pattekang', f, 'Des pattes-de-kangourou, rouges et vertes');
    for (const T of this.T) at('termitiere', T, 'Une termitière, plus dure que la brique');
    if (this.R)
      at(
        'rocrouge',
        this.R,
        Horloge.soleil(this.R.p) < 0.3 && Horloge.soleil(this.R.p) > -0.05 ? 'Le grand rocher s’embrase' : 'Le grand rocher rouge'
      );
    at('billabong', this, 'Le billabong : une eau qui reste quand la rivière s’en va', this.B);
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const K = this.K,
      J = this.J,
      a = (k, p, d, w) => L.push({ k, p, d, w });
    a('kangourou', K.M[K.st === 'boxe' ? 1 : 0].p, 13.6, { boxe: 22, sieste: 11, bond: 12 }[K.st] || 8);
    a('emeu', this.M.p, 13.6, this.M.st === 'course' ? 16 : 8);
    a('koala', this.C.p, 13.4, this.C.st === 'sol' ? 20 : 6);
    if (this.W && this.W.k > 0.8) a('wombat', this.W.p, 12.9, 9);
    a('echidne', this.H[0].p, 12.8, this.H[1].k > 0.8 ? 15 : 6);
    if (this.O.k > 0.8) a('ornitho', this.O.p, 12.9, 12);
    if (this.L.ri) a('kooka', this.L.E.p, 13.6, 22);
    a('cacatoes', this.G.O[0].p, 13.7, 6);
    if (J) a('jardinier', J.nid, 12.8, J.st === 'danse' || J.st === 'visite' ? 24 : 8);
  }

  compterVies(a) {
    if (!this.on) return;
    a('kangourou', this.K.M[0].p, 8, this.K.M[0]);
    a('emeu', this.M.p, 7, this.M);
    if (this.W && this.W.k > 0.8) a('wombat', this.W.p, 7, this.W);
    a('echidne', this.H[0].p, 6, this.H[0]);
    if (this.J) a('jardinier', this.J.O.p, 7, this.J.O);
  }
}
const bushAustralien = new BushAustralien();
const OZE = 0.034;
const _wB = new THREE.Matrix4(),
  _wC = new THREE.Matrix4(),
  _wH = new THREE.Matrix4(),
  _w1 = new V3(),
  _w2 = new V3(),
  _w3 = new V3(),
  _wK = new THREE.Color();
const ozPl = p => Planete.pleut(p) || orages.entrer(p, 'orage') || orages.entrer(p, 'blizzard');
const ozSec = q => Planete.convientALaCourse(q) && !Planete.estMouille(q, 0.006) && !(grandEte.c && Sphere.distance(grandEte.c, q) < 0.07),
  ozOk = q => ozSec(q) && !(bushAustralien.B && Sphere.distance(bushAustralien.B, q) < OZE + 0.001);

/* ---------- les plantes et le décor ---------- */
const ozEuT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.028, 0.05, 1.02, 8), '#efe6d6', Forme.place(0, 0.5, 0)],
      [Forme.cylindre(0.0295, 0.034, 0.16, 8), '#cfae90', Forme.place(0, 0.72, 0)],
      [Forme.sphere(0.03, 6, 5), '#c9a383', Forme.place(0.026, 0.3, 0.02, 0.5, 2.2, 0.8)],
      [Forme.sphere(0.026, 6, 5), '#b7c0b4', Forme.place(-0.03, 0.46, -0.012, 0.45, 2, 0.8)],
      ...[
        [0.26, 1.42, 0.1],
        [-0.25, 1.36, -0.08],
        [0.03, 1.5, -0.24],
        [-0.06, 1.4, 0.25]
      ].map(([x, y, z]) => {
        const d = new V3(x, y - 0.97, z),
          m = new THREE.Matrix4().makeRotationFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())
          );
        m.setPosition(x / 2, 0.97 + d.y / 2, z / 2);
        return [Forme.cylindre(0.011, 0.025, d.length(), 6), '#efe6d6', m];
      }),
      [Forme.cylindre(0.009, 0.017, 0.34, 6), '#d8c9b4', Forme.place(0.17, 0.815, 0, 1, 1, 1, 0, 0, -1.35)]
    ]),
    6
  ),
  ozEuC = Forme.enNombreAvecContour(
    Forme.assembler(
      [
        [0.28, 1.44, 0.1, 0.2],
        [-0.27, 1.38, -0.1, 0.19],
        [0.03, 1.55, -0.24, 0.19],
        [-0.07, 1.43, 0.27, 0.18],
        [0.02, 1.62, 0.03, 0.2]
      ].map(([x, y, z, r], i) => [
        Forme.sphere(r, 9, 6),
        ['#7fa088', '#8aac8e', '#769880', '#93b494', '#9dbb98'][i],
        Forme.place(x, y, z, 1.12, 0.58, 1.12)
      ])
    ),
    6
  );
const ozBaT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.016, 0.026, 0.2, 6), '#7a5a44', Forme.place(0, 0.1, 0)],
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 1.257;
        return [
          Forme.sphere(0.075, 8, 5),
          i % 2 ? '#4f7a4a' : '#5c8a52',
          Forme.place(Math.cos(a) * 0.08, 0.2 + 0.02 * (i % 3), Math.sin(a) * 0.08, 1, 0.72, 1)
        ];
      }),
      [Forme.sphere(0.085, 8, 6), '#679458', Forme.place(0, 0.27, 0, 1, 0.8, 1)]
    ]),
    4
  ),
  ozBaF = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3].flatMap(i => {
        const a = i * 1.7 + 0.4,
          x = Math.cos(a) * (i ? 0.09 : 0),
          z = Math.sin(a) * (i ? 0.09 : 0),
          y = i ? 0.29 : 0.37;
        return [
          [Forme.cylindre(0.017, 0.02, 0.072, 8), '#ff9d2e', Forme.place(x, y, z)],
          [Forme.sphere(0.017, 7, 5), '#ffd05c', Forme.place(x, y + 0.038, z)]
        ];
      })
    ),
    4,
    0.004
  ),
  ozPaF = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0035, 0.005, 0.17, 4), '#a8342e', Forme.place(0, 0.085, 0, 1, 1, 1, 0.08)],
      ...[0, 1, 2, 3, 4].flatMap(i => [
        [
          Forme.cylindre(0.009, 0.0055, 0.036, 5),
          '#c93a34',
          Forme.place((i - 2) * 0.013, 0.172 + (2 - Math.abs(i - 2)) * 0.006, 0.012, 1, 1, 1, 0.5, 0, -(i - 2) * 0.32)
        ],
        [Forme.sphere(0.0085, 5, 4), '#7fc04a', Forme.place((i - 2) * 0.018, 0.19 + (2 - Math.abs(i - 2)) * 0.007, 0.022)]
      ]),
      ...[0, 1, 2].map(i => [
        Forme.cone(0.011, 0.11, 4),
        '#7da658',
        Forme.place(
          Math.cos(i * 2.1) * 0.018,
          0.05,
          Math.sin(i * 2.1) * 0.018,
          1,
          1,
          0.35,
          Math.sin(i * 2.1) * 0.4,
          0,
          -Math.cos(i * 2.1) * 0.4
        )
      ])
    ]),
    OZM.fl,
    0.004
  ),
  ozSpi = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 13 }, (_, i) => {
        const a = i * 2.4,
          k = Math.sqrt(i / 13);
        return [
          Forme.cone(0.011, 0.13 - 0.035 * k, 4),
          i % 3 ? '#d6c478' : '#b9b262',
          Forme.place(Math.cos(a) * 0.05 * k, 0.05, Math.sin(a) * 0.05 * k, 1, 1, 1, Math.sin(a) * 0.75 * k, 0, -Math.cos(a) * 0.75 * k)
        ];
      })
    ),
    OZM.sp
  ),
  ozTer = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.055, 0.28, 7), '#c26a3a', Forme.place(0, 0.13, 0)],
      [Forme.cone(0.034, 0.19, 6), '#cf7846', Forme.place(0.036, 0.085, 0.012)],
      [Forme.cone(0.032, 0.15, 6), '#b55f34', Forme.place(-0.032, 0.07, -0.016)],
      [Forme.cone(0.026, 0.11, 6), '#cf7846', Forme.place(0.0, 0.05, 0.042)]
    ]),
    3
  );
const ozRoc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.42, 14, 8), '#c9552e', Forme.place(0, 0.06, 0, 1.25, 0.78, 0.8)],
      [Forme.sphere(0.3, 12, 7), '#d4633a', Forme.place(0.26, 0.05, 0.05, 1.1, 0.82, 0.85)],
      [Forme.sphere(0.28, 12, 7), '#bf4c28', Forme.place(-0.3, 0.03, -0.02, 1.05, 0.8, 0.9)],
      ...[-0.38, -0.2, -0.02, 0.16, 0.34].map((x, i) => [
        Forme.sphere(0.035, 6, 5),
        '#a53f22',
        Forme.place(x, 0.17 + 0.03 * (i % 2), 0.29 - Math.abs(x) * 0.2, 0.5, 3.4, 0.5)
      ])
    ]),
    1,
    0.014
  ),
  ozTro = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 6), '#b5623a', Forme.place(0, -0.02, -0.03, 1.4, 0.8, 1.1)],
      [Forme.sphere(0.055, 9, 7), '#2c1810', Forme.place(0, 0.022, 0.047, 1.05, 0.85, 0.6)]
    ]),
    1
  );
const ozTon = Forme.enNombreAvecContour(
    Forme.assembler(
      [1, -1]
        .flatMap(k =>
          Array.from({ length: 11 }, (_, i) => [
            Forme.cylindre(0.0028, 0.0038, 0.15 + 0.02 * (i % 3), 4),
            i % 2 ? '#a98456' : '#8c6a42',
            Forme.place(
              k * (0.036 + 0.006 * (i % 2)),
              0.072,
              (i - 5) * 0.011,
              1,
              1,
              1,
              ((i % 3) - 1) * 0.09,
              0,
              k * (0.13 + 0.03 * (i % 3))
            )
          ])
        )
        .concat([[Forme.cylindre(0.075, 0.08, 0.008, 12), '#c2a06a', Forme.place(0, 0.002, 0, 1, 1, 1.15)]])
    ),
    1,
    0.003
  ),
  ozBle = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.012, 6, 5), '#ffffff', Forme.place(0, 0.008, 0, 1.2, 0.7, 0.9)]]),
    12,
    0.003
  ),
  ozCub = Forme.enNombreAvecContour(Forme.assembler([[Forme.boite(0.018, 0.018, 0.018), '#5a4028', Forme.place(0, 0.009, 0)]]), 10, 0.003);
const ozEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.92 })),
  ozBou = new THREE.Mesh(etGeo(), Forme.matiere(1));
for (const m of [ozEau, ozBou]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
ozEau.renderOrder = 1;

/* ---------- le kangourou ---------- */
const OKC = { p: '#b8764a', v: '#f0d8b8', n: '#4a2e22' };
const ozKaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 8), OKC.p, Forme.place(0, 0, 0, 0.85, 0.95, 1.12)],
      [Forme.sphere(0.076, 9, 7), OKC.p, Forme.place(0, 0.006, 0.115, 0.82, 0.86, 1.35)],
      [Forme.sphere(0.074, 9, 7), OKC.v, Forme.place(0, -0.03, 0.06, 0.78, 0.78, 1.55)],
      [Forme.sphere(0.043, 8, 6), OKC.p, Forme.place(0, 0.034, 0.215, 0.82, 0.95, 1.35)]
    ]),
    5
  ),
  ozKaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.043, 9, 7), OKC.p, Forme.place(0, 0.012, 0.018, 0.86, 0.9, 1.2)],
      [Forme.sphere(0.027, 8, 6), OKC.v, Forme.place(0, -0.007, 0.066, 0.86, 0.8, 1.35)],
      [Forme.sphere(0.011, 6, 5), '#2a1a16', Forme.place(0, 0.002, 0.1)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.022, 7, 5), OKC.p, Forme.place(k * 0.024, 0.078, -0.008, 0.55, 2.1, 0.4, 0, 0, -k * 0.22)],
        [Forme.sphere(0.014, 6, 4), '#e8a898', Forme.place(k * 0.0245, 0.078, -0.001, 0.5, 2.1, 0.3, 0, 0, -k * 0.22)],
        [Forme.sphere(0.0105, 7, 6), '#17110d', Forme.place(k * 0.032, 0.022, 0.034)],
        [Forme.sphere(0.0036, 4, 3), '#ffffff', Forme.place(k * 0.038, 0.027, 0.04)]
      ])
    ]),
    6
  ),
  ozKaL = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.056, 8, 6), OKC.p, Forme.place(0, -0.03, 0.012, 0.6, 1.3, 1.05, -0.25)],
      [Forme.cylindre(0.013, 0.021, 0.1, 6), OKC.p, Forme.place(0, -0.102, -0.012, 1, 1, 1, 0.3)],
      [Forme.sphere(0.019, 7, 5), OKC.n, Forme.place(0, -0.15, 0.032, 0.8, 0.62, 4)]
    ]),
    10
  ),
  ozKaB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.012, 0.015, 0.075, 6), OKC.p, Forme.place(0, -0.034, 0)],
      [Forme.sphere(0.015, 6, 5), OKC.n, Forme.place(0, -0.078, 0.004, 0.9, 1.2, 0.9)]
    ]),
    10,
    0.007
  ),
  ozKaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.013, 0.038, 0.2, 7), OKC.p, Forme.place(0, 0, -0.095, 1, 1, 1, -Math.PI / 2)],
      [Forme.cylindre(0.006, 0.014, 0.15, 6), OKC.p, Forme.place(0, 0.014, -0.262, 1, 1, 1, -Math.PI / 2 + 0.2)]
    ]),
    5
  );

/* ---------- l'émeu ---------- */
const ozEmC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.115, 10, 8), '#5b4736', Forme.place(0, 0, 0, 0.88, 0.82, 1.32)],
      [Forme.sphere(0.09, 9, 7), '#6a5442', Forme.place(0, -0.012, -0.105, 0.92, 0.85, 1.15, 0.35)],
      [Forme.sphere(0.05, 8, 6), '#4c3a2c', Forme.place(0, 0.03, 0.13, 0.9, 1.1, 0.9)]
    ]),
    1
  ),
  ozEmN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.034, 0.15, 7), '#54412f', Forme.place(0, 0.07, 0)],
      [Forme.cylindre(0.0145, 0.017, 0.1, 7), '#6fb1cf', Forme.place(0, 0.19, 0)],
      [Forme.sphere(0.028, 8, 6), '#3a2d26', Forme.place(0, 0.25, 0.008, 0.9, 0.95, 1.2)],
      [Forme.sphere(0.016, 6, 4), '#2a201a', Forme.place(0, 0.275, -0.004, 0.8, 0.8, 1.2)],
      [Forme.cone(0.0105, 0.042, 5), '#4a4038', Forme.place(0, 0.244, 0.052, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0078, 6, 5), '#ff9d2e', Forme.place(k * 0.021, 0.257, 0.022)],
        [Forme.sphere(0.0045, 5, 4), '#17110d', Forme.place(k * 0.0265, 0.258, 0.024)]
      ])
    ]),
    1,
    0.009
  ),
  ozEmP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.02, 0.014, 0.15, 6), '#5b4736', Forme.place(0, -0.05, 0)],
      [Forme.cylindre(0.0095, 0.009, 0.19, 5), '#8d8272', Forme.place(0, -0.205, 0)],
      ...[-0.5, 0, 0.5].map(a => [
        Forme.cylindre(0.004, 0.0062, 0.046, 4),
        '#8d8272',
        Forme.place(Math.sin(a) * 0.02, -0.3, Math.cos(a) * 0.02, 1, 1, 1, Math.PI / 2, 0, -a)
      ])
    ]),
    2,
    0.008
  ),
  ozPou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 8, 6), '#f3e4c0', Forme.place(0, 0.062, 0, 0.85, 0.9, 1.25)],
      ...[-1, 0, 1].map(k => [Forme.sphere(0.0305, 8, 6), '#5b4030', Forme.place(k * 0.0125, 0.0635, -0.001, 0.16, 0.93, 1.24)]),
      [Forme.cylindre(0.008, 0.011, 0.04, 5), '#f3e4c0', Forme.place(0, 0.092, 0.026, 1, 1, 1, 0.2)],
      [Forme.sphere(0.0165, 7, 5), '#c9a070', Forme.place(0, 0.118, 0.032)],
      [Forme.cone(0.0058, 0.017, 4), '#5b4030', Forme.place(0, 0.115, 0.052, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.004, 4, 3), '#17110d', Forme.place(0.013, 0.121, 0.04)],
      [Forme.sphere(0.004, 4, 3), '#17110d', Forme.place(-0.013, 0.121, 0.04)]
    ]),
    5,
    0.004
  ),
  ozPoP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0042, 0.0038, 0.045, 4), '#a08c70', Forme.place(0, -0.021, 0)],
      [Forme.sphere(0.007, 5, 3), '#a08c70', Forme.place(0, -0.042, 0.005, 0.9, 0.4, 1.5)]
    ]),
    10,
    0.003
  );

/* ---------- le koala, le wombat, l'échidné, l'ornithorynque ---------- */
const ozKoG = (g, v) => [
    [Forme.sphere(0.06, 9, 7), g, Forme.place(0, 0.062, 0, 0.92, 1.16, 0.88)],
    [Forme.sphere(0.043, 8, 6), v, Forme.place(0, 0.07, 0.024, 0.8, 1.05, 0.75)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.022, 7, 5), g, Forme.place(k * 0.043, 0.1, 0.046, 0.8, 0.8, 2, 0, -k * 0.35)],
      [Forme.sphere(0.026, 7, 5), g, Forme.place(k * 0.046, 0.022, 0.038, 0.85, 0.85, 1.5, 0, -k * 0.2)],
      [Forme.sphere(0.012, 5, 4), '#3a3438', Forme.place(k * 0.03, 0.102, 0.088)],
      [Forme.sphere(0.013, 5, 4), '#3a3438', Forme.place(k * 0.04, 0.016, 0.074)]
    ])
  ],
  ozKoH0 = (g, v) => [
    [Forme.sphere(0.05, 9, 7), g, Forme.place(0, 0.012, 0.006, 1, 0.9, 0.92)],
    [Forme.sphere(0.017, 7, 5), '#2a2428', Forme.place(0, 0.006, 0.052, 0.8, 1.35, 0.7)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.029, 8, 6), g, Forme.place(k * 0.05, 0.04, 0, 1, 1, 0.55)],
      [Forme.sphere(0.02, 7, 5), v, Forme.place(k * 0.052, 0.036, 0.009, 1, 1, 0.5)]
    ])
  ],
  ozYeux = [1, -1].map(k => [Forme.sphere(0.0072, 6, 5), '#17110d', Forme.place(k * 0.021, 0.022, 0.046)]);
const ozKoC = Forme.enNombreAvecContour(Forme.assembler(ozKoG('#9aa1aa', '#eef0f0')), 1, 0.007),
  ozKoH = Forme.enNombreAvecContour(Forme.assembler(ozKoH0('#9aa1aa', '#f6f6f4')), 1, 0.007),
  ozKoY = Forme.enNombre(Forme.assembler(ozYeux), 1),
  ozKoB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 8, 6), '#a9b0b8', Forme.place(0, 0.03, 0, 0.9, 1.1, 0.85)],
      [Forme.sphere(0.03, 8, 6), '#a9b0b8', Forme.place(0, 0.072, 0.01)],
      [Forme.sphere(0.01, 6, 4), '#2a2428', Forme.place(0, 0.068, 0.038, 0.8, 1.3, 0.7)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.017, 6, 5), '#c6ccd0', Forme.place(k * 0.03, 0.089, 0.004, 1, 1, 0.5)],
        [Forme.sphere(0.0045, 4, 3), '#17110d', Forme.place(k * 0.013, 0.078, 0.034)],
        [Forme.sphere(0.012, 5, 4), '#a9b0b8', Forme.place(k * 0.026, 0.042, 0.026, 0.8, 0.8, 1.7)]
      ])
    ]),
    1,
    0.005
  );
const ozWoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 7), '#8a6e58', Forme.place(0, 0.086, 0, 0.95, 0.85, 1.45)],
      [Forme.sphere(0.052, 9, 7), '#8a6e58', Forme.place(0, 0.094, 0.098, 1.05, 0.9, 1)],
      [Forme.sphere(0.024, 7, 5), '#a08470', Forme.place(0, 0.082, 0.142, 1.15, 0.8, 0.8)],
      [Forme.sphere(0.013, 6, 4), '#3a2a24', Forme.place(0, 0.09, 0.16, 1.2, 0.8, 0.7)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.016, 6, 5), '#75594a', Forme.place(k * 0.036, 0.136, 0.085, 0.9, 1.05, 0.5)],
        [Forme.sphere(0.0068, 6, 5), '#17110d', Forme.place(k * 0.03, 0.108, 0.138)]
      ])
    ]),
    1,
    0.008
  ),
  ozWoP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.021, 0.023, 0.05, 6), '#75594a', Forme.place(0, -0.02, 0)],
      [Forme.sphere(0.023, 6, 4), '#5f4638', Forme.place(0, -0.043, 0.008, 1, 0.5, 1.2)]
    ]),
    4,
    0.006
  );
const ozEcC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 6), '#4a3628', Forme.place(0, 0.044, 0, 1, 0.78, 1.3)],
      ...Array.from({ length: 44 }, (_, i) => {
        const y = 0.12 + (0.86 * (i + 0.5)) / 44,
          q = Math.sqrt(1 - y * y),
          a = i * 2.39996,
          x = q * Math.cos(a),
          z = q * Math.sin(a);
        return [
          Forme.cone(0.0052, 0.046, 4),
          i % 3 ? '#f2dfa6' : '#3a2a20',
          Forme.place(x * 0.052, 0.044 + y * 0.042, z * 0.067, 1, 1, 1, z * 1.1 - 0.35, 0, -x * 1.2)
        ];
      })
    ]),
    3,
    0.004
  ),
  ozEcN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 7, 5), '#5a4434', Forme.place(0, 0, 0)],
      [Forme.cone(0.0085, 0.062, 6), '#2f2622', Forme.place(0, -0.008, 0.044, 1, 1, 1, Math.PI / 2 + 0.15)],
      [Forme.sphere(0.0045, 4, 3), '#000000', Forme.place(0.016, 0.008, 0.013)],
      [Forme.sphere(0.0045, 4, 3), '#000000', Forme.place(-0.016, 0.008, 0.013)]
    ]),
    3,
    0.003
  );
const ozOrC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 6), '#6b4a34', Forme.place(0, 0.008, 0, 0.95, 0.55, 1.6)],
      [Forme.sphere(0.03, 8, 6), '#6b4a34', Forme.place(0, 0.012, 0.068, 1, 0.7, 1)],
      [Forme.sphere(0.026, 8, 5), '#5c6472', Forme.place(0, 0.008, 0.112, 1.05, 0.26, 1.35)],
      [Forme.sphere(0.0052, 5, 4), '#000000', Forme.place(0.017, 0.029, 0.078)],
      [Forme.sphere(0.0052, 5, 4), '#000000', Forme.place(-0.017, 0.029, 0.078)],
      ...[1, -1].map(k => [Forme.sphere(0.02, 6, 4), '#4a4f5a', Forme.place(k * 0.05, 0.002, 0.035, 1.35, 0.2, 0.8, 0, k * 0.4)])
    ]),
    1,
    0.005
  ),
  ozOrQ = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.03, 7, 5), '#5a3c2a', Forme.place(0, 0, -0.036, 0.95, 0.3, 1.35)]]),
    1,
    0.005
  );

/* ---------- les oiseaux ---------- */
const ozKoo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 9, 7), '#f4ecdc', Forme.place(0, 0.038, 0, 0.85, 0.95, 1.25)],
      [Forme.sphere(0.028, 8, 6), '#7a5a42', Forme.place(0, 0.046, -0.014, 0.92, 0.85, 1.25)],
      [Forme.sphere(0.008, 5, 4), '#6fc4e8', Forme.place(0.022, 0.048, -0.005, 0.5, 1, 1.5)],
      [Forme.sphere(0.008, 5, 4), '#6fc4e8', Forme.place(-0.022, 0.048, -0.005, 0.5, 1, 1.5)],
      [Forme.boite(0.022, 0.005, 0.058), '#a5633a', Forme.place(0, 0.026, -0.062, 1, 1, 1, 0.4)]
    ]),
    2,
    0.005
  ),
  ozKoT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.031, 9, 7), '#f4ecdc', Forme.place(0, 0.006, 0.006, 1, 0.85, 1.1)],
      [Forme.sphere(0.024, 7, 5), '#7a5a42', Forme.place(0, 0.02, 0.002, 0.95, 0.5, 1.15)],
      [Forme.cone(0.0115, 0.058, 5), '#3a322e', Forme.place(0, 0.003, 0.056, 1.2, 1, 0.6, Math.PI / 2)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.011, 6, 4), '#6a4a34', Forme.place(k * 0.023, 0.008, 0.012, 0.5, 0.6, 1.5)],
        [Forme.sphere(0.0052, 5, 4), '#17110d', Forme.place(k * 0.027, 0.011, 0.022)]
      ])
    ]),
    2,
    0.005
  ),
  ozKoM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cone(0.0095, 0.052, 5), '#e8d0b0', Forme.place(0, 0, 0.026, 1.2, 1, 0.5, Math.PI / 2)]]),
    2,
    0.003
  );
const ozCaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#f08aa4', Forme.place(0, 0.032, 0, 0.9, 1, 1.2)],
      [Forme.sphere(0.022, 7, 5), '#b8bcc6', Forme.place(0, 0.04, -0.012, 0.95, 0.85, 1.25)],
      [Forme.sphere(0.02, 8, 6), '#f08aa4', Forme.place(0, 0.062, 0.018)],
      [Forme.sphere(0.017, 7, 5), '#ffe2e6', Forme.place(0, 0.074, 0.014, 0.95, 0.7, 1.05)],
      [Forme.cone(0.0075, 0.018, 5), '#f4ead8', Forme.place(0, 0.057, 0.038, 1, 1, 1, Math.PI / 2 + 0.6)],
      [Forme.sphere(0.0038, 4, 3), '#17110d', Forme.place(0.0165, 0.065, 0.026)],
      [Forme.sphere(0.0038, 4, 3), '#17110d', Forme.place(-0.0165, 0.065, 0.026)],
      [Forme.boite(0.018, 0.004, 0.04), '#9aa0ac', Forme.place(0, 0.022, -0.042, 1, 1, 1, 0.3)]
    ]),
    OZM.ca,
    0.004
  ),
  ozJaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#ffffff', Forme.place(0, 0.03, 0, 0.88, 0.92, 1.3)],
      [Forme.sphere(0.02, 8, 6), '#ffffff', Forme.place(0, 0.057, 0.022)],
      [Forme.cone(0.0072, 0.021, 5), '#d8e0a0', Forme.place(0, 0.055, 0.045, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.016, 0.004, 0.036), '#ffffff', Forme.place(0, 0.024, -0.045, 1, 1, 1, 0.3)]
    ]),
    3,
    0.004
  ),
  ozJaY = Forme.enNombre(
    Forme.assembler([1, -1].map(k => [Forme.sphere(0.0058, 6, 5), '#8a5cff', Forme.place(k * 0.0165, 0.061, 0.031)])),
    3
  ),
  ozAi = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.032, 7, 4), '#ffffff', Forme.place(k * 0.031, 0, -0.004, 1.15, 0.13, 0.62)],
        [Forme.sphere(0.023, 6, 4), '#e8e0d0', Forme.place(k * 0.052, -0.001, -0.014, 1.1, 0.12, 0.6)]
      ]),
      OZM.ca + 5,
      0.003
    )
  );
const ozAll = [
  ozEuT,
  ozEuC,
  ozBaT,
  ozBaF,
  ozPaF,
  ozSpi,
  ozTer,
  ozRoc,
  ozTro,
  ozTon,
  ozBle,
  ozCub,
  ozKaC,
  ozKaH,
  ozKaL,
  ozKaB,
  ozKaQ,
  ozEmC,
  ozEmN,
  ozEmP,
  ozPou,
  ozPoP,
  ozKoC,
  ozKoH,
  ozKoY,
  ozKoB,
  ozWoC,
  ozWoP,
  ozEcC,
  ozEcN,
  ozOrC,
  ozOrQ,
  ozKoo,
  ozKoT,
  ozKoM,
  ozCaC,
  ozJaC,
  ozJaY,
  ...ozAi
];

/* ---------- la place de chacun ---------- */
const ozPerche = (E, x = 0.27) => {
  return Sphere.decalerVers(E.p, _w3.copy(E.h).cross(E.p).multiplyScalar(-1), (x * E.s) / R);
};
function ozReset() {
  const t0 = !!OZT;
  Object.assign(bushAustralien, OZV());
  OZT = null;
  for (const m of ozAll) m.count = 0;
  ozEau.visible = ozBou.visible = false;
  if (!petitsMondesDeNuit.on && !cercleDeVie.on) {
    if (t0) refresh();
    return;
  }
  const loin = q =>
      (savane.c ? Math.min(1, Sphere.distance(q, savane.c) / 0.55) : 1) *
      (biomes.des ? clamp((Sphere.distance(q, biomes.des.p) - biomes.des.r) / 0.16, 0, 1) : 1) *
      (grandEte.c ? Math.min(1, Sphere.distance(q, grandEte.c) / 0.3) : 1),
    base = q => ozSec(q) && !Planete.estDesert(q) && !Planete.estPolaire(q) && Planete.altitude(q) > 0.012 && Planete.altitude(q) < 0.11;
  let c = null,
    bs = 6;
  for (let i = 0; i < 220; i++) {
    const q = Sphere.chercherLieu(base, 20);
    if (!q) continue;
    let n = 0,
      lo = 9,
      hi = -9;
    for (let k = 0; k < 30; k++) {
      const x = Sphere.decaler(q, [0.05, 0.1, 0.15, 0.2, 0.035][k % 5], ((k * TAU) / 30) * 1.1, _w1),
        h = Planete.altitude(x);
      if (base(x)) n += 1;
      if (k % 5 === 4 || k % 5 === 0) {
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
      }
    }
    n -= (hi - lo) * 260;
    for (const t of arbres)
      if (!t.dead) {
        const a = Sphere.distance(t.p, q);
        if (a < 0.055) n -= 8;
        else if (a < 0.2) n -= 0.45;
      }
    for (const r of rochers) if (!r.dead && Sphere.distance(r.p, q) < 0.06) n -= 5;
    n -= 22 * (1 - loin(q));
    if (Math.abs(q.y) > 0.72) n -= 6;
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) {
    if (t0) refresh();
    return;
  }
  bushAustralien.c = bushAustralien.B = c.clone();
  const pris = [[c, 0.062]],
    lib = (q, a) =>
      ozOk(q) &&
      !Planete.estDesert(q) &&
      pris.every(([p, r]) => Sphere.distance(p, q) > r + a) &&
      !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.034 + a * 0.4) &&
      !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03 + a * 0.4),
    met = (r, a, n = 120) => {
      const q = Sphere.autourDe(c, r, q => lib(q, a), n);
      if (q) pris.push([q, a]);
      return q;
    };
  const ro = Sphere.autourDe(
    c,
    0.23,
    q =>
      lib(q, 0.062) && Sphere.distance(q, c) > 0.12 && ozSec(Sphere.decaler(q, 0.045, 1, _w2)) && ozSec(Sphere.decaler(q, 0.045, 4, _w2)),
    260
  );
  if (ro) {
    bushAustralien.R = { p: ro, h: Sphere.capAuHasard(ro), s: rnd(0.95, 1.15) };
    pris.push([ro, 0.056]);
  }
  for (let i = 0; i < 6; i++) {
    const q = met(i < 2 ? 0.1 : 0.21, 0.036);
    if (q) bushAustralien.E.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.92, 1.12), ph: rnd(0, 9), i });
  }
  if (bushAustralien.E.length < 2) {
    Object.assign(bushAustralien, OZV());
    if (t0) refresh();
    return;
  }
  for (let i = 0; i < 3; i++) {
    const q = met(0.2, 0.018);
    if (q) bushAustralien.T.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.85, 1.25) });
  }
  for (let i = 0; i < 4; i++) {
    const q = met(0.19, 0.02);
    if (q) bushAustralien.N.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.95, 1.25), k: 1 });
  }
  const wo = met(0.19, 0.026),
    bo = met(0.17, 0.024);
  for (let i = 0; i < OZM.sp; i++) {
    const q = Sphere.autourDe(c, 0.25, q => lib(q, 0.004), 20);
    if (q) bushAustralien.S.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.7, 1.3) });
  }
  for (let i = 0; i < OZM.fl; i++) {
    const o = i % 5 && bushAustralien.F.length ? bushAustralien.F[bushAustralien.F.length - 1].p : c,
      q = Sphere.autourDe(o, o === c ? 0.16 : 0.014, q => lib(q, 0.001), 20);
    if (q) bushAustralien.F.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.15), ph: rnd(0, 9) });
  }
  OZT = { p: c, r: 0.24 };
  refresh();
  bushAustralien.mare();
  bushAustralien.on = 1;
  const pl = (r, m = 0.05) =>
    Sphere.autourDe(
      c,
      r,
      q => ozOk(q) && Sphere.distance(q, c) > m && !(bushAustralien.R && Sphere.distance(bushAustralien.R.p, q) < 0.06),
      60
    ) || Sphere.decaler(c, 0.06, rnd(0, 6), new V3());
  const k0 = pl(0.14),
    M0 = [];
  for (let i = 0; i < OZM.ka; i++)
    M0.push(
      Animal.naitre(
        i ? Sphere.autourDe(k0, 0.06, ozOk, 40) || k0 : k0,
        { i, sc: [1, 1.18, 1.1, 0.96][i], up: 0.3, yw: 0, al: 0, g: 0, st: 'broute' },
        Kangourou
      )
    );
  bushAustralien.K = {
    M: M0,
    st: 'broute',
    t: rnd(8, 14),
    n: 0,
    cd: 12,
    j: Animal.naitre(k0, { i: 9, sc: 0.44, up: 0.3, yw: 0, al: 0, g: 0, st: 'poche', k: 0, t: rnd(8, 14) }, Kangourou)
  };
  const e0 = pl(0.19);
  bushAustralien.M = Animal.naitre(
    e0,
    {
      sc: 1.12,
      st: 'marche',
      t: 3,
      nk: 0.2,
      ny: 0,
      g: 0,
      as: 0,
      tg: null,
      soif: 0.3,
      P: Array.from({ length: OZM.em }, (_, i) =>
        Animal.naitre(Sphere.autourDe(e0, 0.03, ozOk, 20) || e0, { i, sc: rnd(0.95, 1.1), ok: 0 }, Emeu)
      )
    },
    Emeu
  );
  bushAustralien.C = new Koala({
    E: bushAustralien.E[Math.min(1, bushAustralien.E.length - 1)],
    y: 0.78,
    yt: 0.78,
    st: 'dort',
    t: rnd(8, 16),
    ph: rnd(0, 9),
    a: rnd(0, TAU),
    p: null,
    h: new V3(),
    hd: 0,
    ny: 0,
    m: null,
    n: 0
  });
  bushAustralien.C.poserSurLArbre();
  if (wo)
    bushAustralien.W = Animal.naitre(
      wo,
      { nid: wo, hn: Sphere.capAuHasard(wo), sc: 1.25, st: 'dort', t: 6, k: 0, g: 0, cu: [], n: 0 },
      Wombat
    );
  const h0 = pl(0.18);
  for (let i = 0; i < 3; i++)
    bushAustralien.H.push(
      Animal.naitre(
        i ? Sphere.autourDe(h0, 0.04, ozOk, 20) || h0 : h0,
        { i, sc: 1.1, st: 'marche', t: rnd(3, 8), k: i ? 0 : 1, bo: 0, g: 0 },
        Echidne
      )
    );
  bushAustralien.O = new Ornithorynque({
    a: rnd(0, 6),
    r: 0.016,
    k: 0,
    st: 'cache',
    t: 4,
    p: c.clone(),
    h: Sphere.capAuHasard(c),
    ph: 0,
    y: 0
  });
  const Ek = bushAustralien.E[0];
  bushAustralien.L = {
    E: Ek,
    s: 0,
    cd: 0,
    B: [0, 1].map(
      i =>
        new Kookaburra({
          i,
          p: ozPerche(Ek, 0.19 + 0.1 * i),
          y: ozPy(Ek, 0.19 + 0.1 * i),
          h: Sphere.capAuHasard(Ek.p),
          u: 1,
          T: 1,
          st: 'perche',
          t: rnd(5, 14),
          ph: rnd(0, 9),
          hd: 0
        })
    )
  };
  bushAustralien.G = {
    st: 'perche',
    t: rnd(10, 18),
    E: bushAustralien.E[bushAustralien.E.length - 1],
    O: Array.from({ length: OZM.ca }, (_, i) => ({
      i,
      p: c.clone(),
      y: 1,
      h: Sphere.capAuHasard(c),
      u: 1,
      T: 1,
      ph: rnd(0, 9),
      W: new V3(),
      pl: 0
    }))
  };
  for (const o of bushAustralien.G.O) {
    const [q, y] = ozCime(bushAustralien.G.E, o.i);
    o.p.copy(q);
    o.y = y;
  }
  if (bo) {
    const h = Sphere.capAuHasard(bo);
    bushAustralien.J = {
      nid: bo,
      h,
      n: 3,
      st: 'range',
      t: 4,
      it: null,
      cy: 0,
      sp: 0,
      O: ozOis(Sphere.decalerVers(bo, h, 0.012)),
      F: ozOis(bushAustralien.E[0].p, 1.2 * bushAustralien.E[0].s),
      V: ozOis(bushAustralien.E[0].p, 1.3 * bushAustralien.E[0].s),
      vt: rnd(60, 90)
    };
  }
}
const ozOis = (p, y = 0) => ({ p: p.clone(), y, h: Sphere.capAuHasard(p), u: 1, T: 1, ph: rnd(0, 9) }),
  ozPy = (E, x) => (0.79 + x * 0.22) * E.s,
  ozCime = (E, i) => {
    const a = i * 2.4 + E.ph,
      r = i ? 0.14 + (0.1 * (i % 3)) / 2 : 0.02;
    return [Sphere.decaler(E.p, (r * E.s) / R, a, new V3()), (1.735 - 1.35 * r * r - (r > 0.2 ? 0.06 : 0) - 0.1 * r) * E.s];
  };

/* ---------- les kangourous : le bond, la sieste, la boxe, la poche ---------- */
const ozPeur = p => {
  const w =
    Sphere.plusProcheParmi(svPred(), p, 0.2) ||
    Sphere.plusProcheParmi(
      betes.foxes.filter(f => f.moving && !f.et),
      p,
      0.035
    );
  return w && !w.tan ? w : null;
};

/* ---------- l'émeu, père modèle ---------- */

/* ---------- le koala : vingt heures de sieste ---------- */

/* ---------- le wombat et l'échidné ---------- */

/* ---------- l'ornithorynque ---------- */

/* ---------- les oiseaux : un vol d'un point à un autre ---------- */
function ozVol(o, q, y, T) {
  o.a = o.p.clone();
  o.ya = o.y;
  o.b = q.clone();
  o.yb = y;
  o.u = 0;
  o.T = T || clamp(Sphere.distance(o.p, q) * 9 + 0.5, 0.7, 3.4);
}
function ozFil(o, dt, h = 0.3) {
  if (o.u >= 1) return true;
  o.u = Math.min(1, o.u + dt / o.T);
  const k = knD(o.u);
  _w1.copy(o.b).addScaledVector(o.a, -o.b.dot(o.a));
  if (_w1.lengthSq() > 1e-10)
    o.h
      .lerp(_w1.normalize(), Math.min(1, dt * 6))
      .addScaledVector(o.p, -o.p.dot(o.h))
      .normalize();
  o.p.copy(o.a).lerp(o.b, k).normalize();
  o.y = o.ya + (o.yb - o.ya) * k + h * Math.sin(Math.PI * k);
  osTag(o);
  return o.u >= 1;
}
const ozVole = (M4, bat, plie, cA, cB, sz = 1) => {
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    plie
      ? Dessin.attacher(_wC, M4, k * 0.016, 0.04, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_wC, M4, k * 0.014, 0.044, 0, 0, 0, k * bat);
    if (sz !== 1) _wC.scale(_w3.setScalar(sz));
    Dessin.ajouter(ozAi[j], _wC, _wK.set(cA));
  }
};

/* le jardinier satiné : une allée de brindilles, et tout ce qui est bleu */
const OZB = ['#2f6fe0', '#4b8cf0', '#1f55c4', '#6aa6ff', '#3a5fe0', '#2a86d8'],
  ozTre = (J, i) => Sphere.decaler(Sphere.decalerVers(J.nid, J.h, 0.0135), 0.0022 + 0.0055 * Math.sqrt(i / 9), i * 2.4 + 1, new V3());

/* ---------- la boucle et le dessin ---------- */
function ozSim(dt) {
  if (!bushAustralien.on || relief.play) return;
  bushAustralien.vivreCasoar(dt);
  bushAustralien.vivreEmeus(dt);
  bushAustralien.vivreKoala(dt);
  bushAustralien.vivreWombat(dt);
  bushAustralien.vivreEchidnes(dt);
  bushAustralien.vivreOrnithorynque(dt);
  bushAustralien.vivreRieurs(dt);
  bushAustralien.vivreCrottes(dt);
  bushAustralien.vivreJardin(dt);
  for (const N of bushAustralien.N)
    N.k = clamp(
      N.k + (ecosysteme.si >= 2 || ecosysteme.dry > 0.3 ? 1 : ecosysteme.si === 0 ? 0.55 : 0.3) * dt * 0.1 - N.k * dt * 0.1,
      0,
      1
    );
  if ((bushAustralien.vt -= dt) <= 0) {
    bushAustralien.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('kangourou', bushAustralien.K.M[0].p, 0.15);
      v('emeu', bushAustralien.M.p, 0.13);
      v('koala', bushAustralien.C.p, 0.08);
      if (bushAustralien.W && bushAustralien.W.k > 0.6) v('wombat', bushAustralien.W.p, 0.09);
      v('echidne', bushAustralien.H[0].p, 0.08);
      if (bushAustralien.O.k > 0.6) v('ornitho', bushAustralien.O.p, 0.08);
      v('kooka', bushAustralien.L.B[0].p, 0.08);
      v('cacatoes', bushAustralien.G.O[0].p, 0.1);
      if (bushAustralien.J) v('jardinier', bushAustralien.J.nid, 0.07);
      v('eucalyptus', bushAustralien.E[0].p, 0.12);
      if (bushAustralien.N[0]) v('banksia', bushAustralien.N[0].p, 0.08);
      if (bushAustralien.F[0]) v('pattekang', bushAustralien.F[0].p, 0.08);
      if (bushAustralien.T[0]) v('termitiere', bushAustralien.T[0].p, 0.08);
    }
  }
  /* la brume bleue des eucalyptus, aux heures chaudes */
  if (Regard.estAutour(bushAustralien.c, 0.3) && Horloge.soleil(bushAustralien.c) > 0.55 && ecosysteme.si < 3 && !ozPl(bushAustralien.c)) {
    if (Math.random() < dt * 1.6) {
      const E = pick(bushAustralien.E);
      lancerParticule(
        0,
        Sphere.decaler(E.p, rnd(0, 0.03), rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(1.2, 1.7) * E.s),
        E.p,
        0.1,
        0.05,
        3.5,
        0.15,
        '#a9c9ea',
        0
      );
    }
    if ((bushAustralien.bt += dt) > 26) {
      bushAustralien.bt = -120;
      bushAustralien.noter('brumebleue', bushAustralien.E[0].p);
    }
  }
  if (ecosysteme.si === 1 && Regard.estAutour(bushAustralien.c, 0.3) && Math.random() < dt * 0.25) {
    const E = pick(bushAustralien.E);
    lancerParticule(
      0,
      Sphere.decaler(E.p, 0.006, rnd(0, 6), new V3()).multiplyScalar(Planete.rayonDuSol(E.p) + rnd(0.4, 0.9)),
      E.p,
      0.15,
      0,
      2,
      0.035,
      '#c9a383',
      0.5
    );
    if (!bushAustralien.ec && Math.random() < 0.1) {
      bushAustralien.ec = 1;
      bushAustralien.noter('ecorceuc', E.p);
    }
  }
}

/* ---------- la légende ---------- */
const ozTK = (K, m) =>
  K.j.st === 'rentre' && m === K.M[0]
    ? 'Vite, dans la poche !'
    : {
        mange: m === K.M[0] && K.j.k < 0.5 ? 'La mère broute. Dans la poche, le petit aussi' : 'Le kangourou broute, appuyé sur sa queue',
        boit: 'Les kangourous boivent au billabong',
        guet: 'Oreilles droites, debout sur la queue',
        guet2: 'Une veille, les autres dorment',
        couche:
          Horloge.soleil(m.p) > 0 ? 'Il fait trop chaud. Le kangourou se lèche les bras pour se rafraîchir' : 'Les kangourous dorment',
        boxe: 'Deux mâles boxent. La queue sert de troisième jambe',
        bond: 'Bond, bond, bond : plus il va vite, moins il se fatigue'
      }[m.but] || 'Un kangourou';
