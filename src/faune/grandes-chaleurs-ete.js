/* ================= v84 : les grandes chaleurs d'été =================
   La mare rétrécit, on s'y serre sans se battre ; les cigales chantent et se taisent ensemble ; on se baigne dans la poussière ; et puis l'orage. */
class Moineau extends Animal {}
class Huppe extends Animal {}
class GrandEte {
  on = 0;
  st = {};
  c = null;
  v = 1;
  J = [];
  A = [];
  N = null;
  X = [];
  Q = null;
  H = null;
  S = null;
  M = null;
  ch = -1;
  vt = 0;
  tp = 0;
  ta = 0;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  estSec() {
    return this.on && !!this.c && ecosysteme.si === 1 && ecosysteme.f < 0.62;
  }

  reveiller() {
    return ETR * Math.sqrt(Math.max(0, this.v));
  }

  point(r, a, h, out) {
    Sphere.decaler(this.c, Math.max(r, 1e-5), a, out);
    return out.multiplyScalar(Planete.rayonDuSol(out) + h);
  }

  dessin() {
    const rw = this.reveiller(),
      gel = ecosysteme.si === 3 ? clamp(ecosysteme.snow * 1.6, 0, 1) : 0,
      sec = clamp(1 - this.v, 0, 1);
    this.rd = rw;
    this.gd = gel;
    const bord = (i, a) =>
      ETR *
      etRay[i] *
      (1 +
        (i === 6
          ? 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7)
          : 0.09 * Math.sin(a * (2 + (i % 3)) + i * 2.1) + 0.05 * Math.sin(a * 9 + i * 4)));
    const [p, q, r, s, m] = etQ;
    etMaille(etBoue.geometry, T => {
      _tK.set('#4b3727').lerp(_tL.set('#dfe8ee'), gel * 0.7);
      for (let k = 0; k < 30; k++) {
        const a = (k / 30) * TAU,
          b = ((k + 1) / 30) * TAU;
        const F = [0, 0.3, 0.55, 0.8, 1.03];
        for (let f = 0; f < 4; f++) {
          const y0 = 0.022,
            y1 = f === 3 ? 0.004 : 0.022;
          this.point(bord(6, a) * F[f], a, y0, p);
          this.point(bord(6, b) * F[f], b, y0, q);
          this.point(bord(6, a) * F[f + 1], a, y1, r);
          this.point(bord(6, b) * F[f + 1], b, y1, s);
          T(f ? [p, r, q, q, r, s] : [p, r, s], _tK);
        }
      }
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < etSect[i]; j++) {
          const n = etSect[i],
            ca = ((j + 0.5) / n) * TAU,
            cr = (ETR * (etRay[i] + etRay[i + 1])) / 2,
            hu = clamp((cr - rw) / (ETR * 0.42), 0, 1),
            g = 0.06 + 0.2 * hu * sec,
            x0 = ((j + g * 0.5 + 0.62 * (etHaz(i, j) - 0.5)) / n) * TAU + i,
            x1 = ((j + 1 - g * 0.5 + 0.62 * (etHaz(i, j + 1 === n ? 0 : j + 1) - 0.5)) / n) * TAU + i,
            dr = (etRay[i + 1] - etRay[i]) * ETR;
          if (cr < rw * 0.7) continue;
          const h = cr < rw * 1.08 ? 0.027 : 0.032 + 0.012 * hu * sec * etHaz(j, i);
          const lo = a => bord(i, a) + dr * (g * 0.5 + 0.22 * (etHaz(j, i + 9) - 0.3)),
            hi = a => bord(i + 1, a) - dr * (g * 0.5 + 0.22 * (etHaz(j, i + 5) - 0.3));
          this.point(lo(x0), x0, h, p);
          this.point(lo(x1), x1, h, q);
          this.point(hi(x0), x0, h, r);
          this.point(hi(x1), x1, h, s);
          _tK
            .set('#6a4e38')
            .lerp(_tL.set(etHaz(j, i + 3) > 0.5 ? '#c9ab80' : '#bb9a6e'), hu * (0.35 + 0.65 * sec))
            .lerp(_tL.set('#eef4f8'), gel * 0.8);
          T([p, r, q, q, r, s], _tK);
        }
    });
    etMaille(etEau.geometry, T => {
      if (rw < 0.004) return;
      for (let k = 0; k < 32; k++) {
        const a = (k / 32) * TAU,
          b = ((k + 1) / 32) * TAU,
          w = x => rw * (1 + 0.07 * Math.sin(x * 3 + 2) + 0.04 * Math.sin(x * 5));
        for (let i = 0; i < 4; i++) {
          const f0 = i / 4,
            f1 = (i + 1) / 4;
          this.point(w(a) * f0, a, 0.046, p);
          this.point(w(b) * f0, b, 0.046, q);
          this.point(w(a) * f1, a, i === 3 ? 0.034 : 0.046, r);
          this.point(w(b) * f1, b, i === 3 ? 0.034 : 0.046, s);
          _tK
            .set(['#2f86c4', '#3b97d2', '#52aede', '#8fd2ec'][i])
            .lerp(_tL.set('#8a7350'), clamp(0.75 - this.v * 1.6, 0, 0.55))
            .lerp(_tL.set('#e6f3fa'), gel);
          T(i ? [p, r, q, q, r, s] : [p, r, s], _tK);
        }
      }
    });
  }

  lieu() {
    const ok = q => Planete.convientAuxFleurs(q) && Planete.altitude(q) > 0.014 && Planete.pente(q) < 0.5 && !Planete.estMouille(q, 0.07);
    const B = [
      contemplation.walkers.filter(e => e.kind === 'deer'),
      betes.flock,
      betesDesPays.boars,
      betes.foxes,
      lapins,
      contemplation.walkers.filter(e => e.kind === 'camel')
    ];
    let c = null,
      bs = -99;
    for (let i = 0; i < 460; i++) {
      const o = i < 400 && pick(B[i % 5]),
        o2 = o && i % 2 && pick(B[(i + 1 + ((i >> 2) % 3)) % 5]),
        q = o
          ? Sphere.autourDe(o2 && Sphere.distance(o.p, o2.p) < 0.7 ? _t4.copy(o.p).add(o2.p).normalize() : o.p, 0.2, ok, 5)
          : Sphere.chercherLieu(ok, 30);
      if (!q) continue;
      let s = etJour(q) * 10,
        lo = 9,
        hi = -9;
      for (let j = 0; j < 16; j++) {
        const x = Sphere.decaler(q, j % 2 ? ETR : ETR * 1.75, (j * TAU) / 16, _t1),
          h = Planete.altitude(x);
        if (h < 0.008 || Planete.estMouille(x, 0.01) || Planete.estDesert(x) || Planete.pente(x) > 0.8) s -= 0.6;
        if (j % 2) {
          lo = Math.min(lo, h);
          hi = Math.max(hi, h);
        }
      }
      s -= (hi - lo) * 60;
      for (const t of arbres) if (!t.dead && t.p.dot(q) > Math.cos(0.105)) s -= t.p.dot(q) > Math.cos(0.08) ? 3 : 0.3;
      for (const t of rochers) if (!t.dead && t.p.dot(q) > Math.cos(0.105)) s -= 2;
      for (const g of herbes) if (g.p.dot(q) > Math.cos(ETR * 1.1)) s -= 0.25;
      if (
        (grandPrintemps.L && grandPrintemps.L.c.dot(q) > Math.cos(0.12)) ||
        grandPrintemps.P.some(P => P.p.dot(q) > Math.cos(0.1)) ||
        grandeNuitDHiver.D.some(D => D.p.dot(q) > Math.cos(0.14)) ||
        (vieDesPlantes.on && vieDesFourmis.nests.some(n => n.p.dot(q) > Math.cos(0.1)))
      )
        s -= 3;
      if (s > bs)
        B.forEach((L, k) => {
          let d = 0.9,
            m = null;
          for (const e of L) {
            const x = Sphere.distance(e.p, q);
            if (x < d) {
              d = x;
              m = e;
            }
          }
          if (m && !etSecPied(m.p, q)) d = 0.9;
          s -= d * (k === 5 ? 1 : 5);
        });
      if (s > bs) {
        bs = s;
        c = q;
      }
    }
    this.c = c && c.clone();
    this.sc = bs;
    if (c) {
      etBoue.visible = etEau.visible = true;
      this.rd = -1;
    }
  }

  mare(dt) {
    if (ecosysteme.si === 3 && ecosysteme.f > 0.5 && this.dm !== ecosysteme.year) {
      this.dm = ecosysteme.year;
      if (!this.c || (this.c.dot(contemplation.vc) < 0.55 && etJour(this.c) < 0.7)) {
        for (const J of this.J) this.finir(J);
        this.lieu();
        this.cigalesAuDepart();
        this.moineauxAuDepart();
        this.huppesAuDepart();
      }
    }
    const c = this.c;
    if (!c) return;
    const pl = Planete.pleut(c),
      v0 = this.v;
    if (pl) this.v = Math.min(1, this.v + dt / 13);
    else if (etEte() && ecosysteme.f < 0.86 && !(this.or === ecosysteme.year && this.dl === ecosysteme.year))
      this.v = Math.max(ecosysteme.f > 0.5 ? 0.03 : 0.06, this.v - (dt * (0.6 + 0.6 * clamp(etEl(c), 0, 1))) / 72);
    else if (ecosysteme.si !== 1) this.v = Math.min(1, this.v + dt / 60);
    if (v0 >= 0.22 && this.v < 0.22) this.noter('derniereflaque', c);
    if (etEte() && v0 >= 0.62 && this.v < 0.62) this.noter('craquele', c);
    if (pl && v0 < 0.8 && this.v >= 0.8 && this.bas) {
      this.bas = 0;
      this.dl = ecosysteme.year;
      this.noter('delivre', c);
    }
    if (this.v < 0.3) this.bas = 1;
    if (pl && !this.pl) {
      if (etEte() && v0 < 0.6) {
        this.pt = 9;
        this.noter('petrichor', c);
      }
    }
    this.pl = pl;
    if (this.pt > 0) {
      this.pt -= dt;
      if (Math.random() < dt * 14) {
        Sphere.decaler(c, rnd(0, 0.13), rnd(0, TAU), _t1);
        lancerParticule(2, _t2.copy(_t1).multiplyScalar(Planete.rayonDuSol(_t1) + 0.02), _t1, 0, 0.02, 1, 0.08, '#e9dcc0');
        lancerParticule(0, _t2, _t1, 0.06, 0.16, 2.4, rnd(0.05, 0.1), '#e8dfd0', -0.05);
      }
    }
    if (pl && Math.random() < dt * 9) {
      Sphere.decaler(c, Math.sqrt(Math.random()) * this.reveiller(), rnd(0, TAU), _t1);
      lancerParticule(2, _t2.copy(_t1).multiplyScalar(Planete.rayonDuSol(_t1) + 0.06), _t1, 0, 0, 0.8, 0.08, '#fff');
    }
    /* une fois l'an, quand l'été a trop duré, l'orage vient pour tout le monde */
    if (
      etEte() &&
      ecosysteme.f > 0.6 &&
      ecosysteme.f < 0.84 &&
      this.or !== ecosysteme.year &&
      !(orages.ev && orages.ev.k === 'orage' && orages.ev.p.dot(c) > Math.cos(0.2))
    ) {
      this.or = ecosysteme.year;
      const st = makeStorm(Sphere.decaler(c, 0.03, rnd(0, TAU), new V3()), { water: 1, life: 120 });
      st.m = 0;
      st.orage = 1;
      if (eauDuMonde.on) eauDuMonde.remplir(st, 1);
      else st.water = 1;
      this.os = st;
      orages.ev = { k: 'orage', st, p: st.p, t: 0, life: rnd(44, 56), r: 0.32, bT: 3 };
      contemplation.evenement('orageStart', c);
      this.noter('nuagenoir', c);
    }
    if (this.os) {
      const st = this.os;
      if (st.dead || !orages.ev || orages.ev.st !== st) this.os = null;
      else {
        st.p.lerp(c, Math.min(1, dt * 0.12)).normalize();
        if (this.v < 0.9 && orages.ev.life - orages.ev.t < 8) orages.ev.life += dt;
      }
    }
    const rw = this.reveiller();
    if (rw > 0.012)
      for (const L of [betes.flock, contemplation.walkers, betesDesPays.boars, lapins, betes.foxes])
        for (const e of L)
          if (e.p.dot(c) > Math.cos(rw * 0.92) && e.kind !== 'peng') {
            _t1.copy(e.p).sub(c).addScaledVector(e.p, -e.p.dot(_t1));
            if (_t1.lengthSq() < 1e-10) _t1.copy(Sphere.capAuHasard(e.p));
            e.p.addScaledVector(_t1.normalize(), dt * 0.02).normalize();
          }
    if (Math.abs(rw - this.rd) > 0.0006 || Math.abs((ecosysteme.si === 3 ? clamp(ecosysteme.snow * 1.6, 0, 1) : 0) - (this.gd || 0)) > 0.05)
      this.dessin();
  }

  inviter(dt) {
    if ((this.tp -= dt) > 0) return;
    this.tp = 1.6;
    const c = this.c,
      jour = etEl(c) > -0.25 && !Planete.pleut(c) && etEte() && ecosysteme.f > 0.03 && ecosysteme.f < 0.86;
    if (!jour || this.J.length >= ETC.max) return;
    const L = {
      deer: contemplation.walkers.filter(e => e.kind === 'deer'),
      sheep: betes.flock,
      boar: betesDesPays.boars,
      fox: betes.foxes,
      rabbit: lapins,
      camel: contemplation.walkers.filter(e => e.kind === 'camel')
    };
    let b = null,
      bs = 9;
    for (const k in L) {
      const n = this.J.filter(j => j.kd === k).length;
      if (n >= { deer: 3, sheep: 3, rabbit: 2, boar: 1, fox: 1, camel: 2 }[k]) continue;
      for (const e of L[k]) {
        if (e.etc > this.t || !etLibre(k, e)) continue;
        const d = Sphere.distance(e.p, c);
        if (d > 0.8) continue;
        const s = d + n * 0.16;
        if (s < bs && etSecPied(e.p, c)) {
          bs = s;
          b = [k, e];
        }
      }
    }
    if (!b) return;
    const a = etAngle(b[0]);
    if (a === null) return;
    const J = { k: 'mare', kd: b[0], e: b[1], a, st: 'va', t: 0, tt: 0 };
    if (b[0] === 'deer' || b[0] === 'sheep' || b[0] === 'camel') b[1].z3 = J;
    else b[1].et = J;
    this.J.push(J);
  }

  finir(J) {
    const e = J.e;
    J.fin = 1;
    if (e.z3 === J) {
      e.z3 = null;
      e.st = e.kind ? 'walk' : 'idle';
      e.t = 1;
    }
    if (e.et === J) {
      e.et = null;
      if (J.kd === 'fox') {
        e.st = 'walk';
        e.tg = null;
        e.cd = Math.max(e.cd || 0, 12);
      }
      if (J.kd === 'boar') {
        e.st = 'forage';
        e.t = 1;
      }
      if (J.kd === 'rabbit') e.rest = 2;
    }
    e.tg = null;
    e.etc = this.t + rnd(16, 30);
  }

  bete(e, J, dt) {
    if (J.fin || !this.on || !this.c) {
      if (e.z3 === J) e.z3 = null;
      if (e.et === J) e.et = null;
      return false;
    }
    J.vu = this.t;
    J.tt += dt;
    const [d0, v] = ETB[J.kd],
      kd = J.kd;
    if (kd === 'rabbit') {
      e.rest = 0;
      e.thT = 0;
    }
    Sphere.decaler(this.c, this.reveiller() + d0, J.a, J.q || (J.q = new V3()));
    const d = Sphere.distance(e.p, J.q);
    if (territoires.tourDeau(e, J, dt)) return true;
    if (J.st === 'va') {
      e.st = 'walk';
      if (kd === 'rabbit') e.job = 0;
      e.moving = 1;
      if (d < 0.016 || Animal.marcherVers(e, J.q, v * (1 + Math.min(1, d * 1.4)), dt, Planete.convientALaMarche) || e.done || J.tt > 60) {
        if (e.done || d > 0.03) {
          e.done = false;
          this.finir(J);
          return true;
        }
        J.st = 'boit';
        J.t = rnd(13, 20);
        J.ph = rnd(0, 9);
      }
      return true;
    }
    e.moving = 0;
    J.t -= dt;
    if (d > 0.004) {
      _t1.copy(J.q).sub(e.p);
      e.p.addScaledVector(_t1.normalize(), Math.min(d, dt * 0.009)).normalize();
      if (d > 0.009) e.moving = 1;
    }
    Animal.orienter(e, this.c, Math.min(1, dt * 4));
    J.lv = Math.sin(this.t * 0.5 + J.ph) > 0.72;
    e.st = J.lv ? (kd === 'fox' ? 'listen' : 'stand') : kd === 'fox' ? 'eat' : kd === 'boar' ? 'root' : 'graze';
    if (kd === 'rabbit') e.job = J.lv ? 0 : 1;
    if (kd === 'deer') {
      e.al = 0;
    }
    if (!J.lv && Math.random() < dt * 0.7) {
      Sphere.decaler(this.c, this.reveiller() * 0.8, J.a, _t1);
      lancerParticule(2, _t2.copy(_t1).multiplyScalar(Planete.rayonDuSol(_t1) + 0.06), _t1, 0, 0, 1.2, 0.1, '#fff');
      if (Math.random() < 0.3) Sons.bruit('lape', e.p);
    }
    const K = new Set(this.J.filter(j => j.st === 'boit').map(j => j.kd));
    if (K.has('fox') && (K.has('rabbit') || K.has('sheep') || K.has('deer')) && this.tv !== ecosysteme.year) {
      this.tv = ecosysteme.year;
      this.noter('treve', this.c);
    }
    if (K.size >= 3 && this.tb !== ecosysteme.year) {
      this.tb = ecosysteme.year;
      this.noter('tousmare', this.c);
    }
    if (J.t <= 0 || Horloge.faitNuit(e.p) || (Planete.pleut(e.p) && (J.t -= dt * 2) < 4)) this.finir(J);
    return true;
  }

  vivreTreve(dt) {
    this.J = this.J.filter(J => {
      if (J.fin) return false;
      const e = J.e;
      if (e.dead || e.alive === false || (e.z3 !== J && e.et !== J) || this.t - (J.vu ?? this.t) > 4) {
        this.finir(J);
        return false;
      }
      if (J.vu === undefined) J.vu = this.t;
      return true;
    });
    this.inviter(dt);
  }

  cigalesAuDepart() {
    this.A = [];
    const T = arbres
      .filter(gnBonA)
      .filter(t => (this.c ? Sphere.distance(t.p, this.c) > 0.06 : 1))
      .sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc));
    const S = [];
    for (const t of T) {
      if (S.length > 3) break;
      if (S.some(o => Sphere.distance(o.p, t.p) < 0.05)) continue;
      S.push(t);
    }
    for (const t of S)
      for (let i = 0; i < ETC.cig; i++)
        this.A.push({
          t,
          a: rnd(0, TAU),
          y: 0.24 + 0.075 * i,
          th: rnd(0, TAU),
          om: TAU / rnd(9.5, 12.5),
          k: 0,
          ch: 0,
          si: 0,
          ph: rnd(0, 9),
          sc: rnd(0.9, 1.15)
        });
    this.X = [];
    this.N = null;
  }

  effrayer(p, r = 0.5) {
    let n = 0;
    for (const c of this.A) {
      const d = Sphere.distance(c.t.p, p);
      if (d < r && c.ch > 0.3) {
        c.al = d * 9 + Math.random() * 0.15;
        n++;
      }
    }
    return n;
  }

  vivreCigales(dt) {
    const on = (etEte() && ecosysteme.f > 0.05) || (ecosysteme.si === 2 && ecosysteme.f < 0.06);
    let z = 0,
      zz = 0;
    const N = this.A.length || 1,
      chaud = c => on && etEl(c.t.p) > 0.08 && !Planete.pleut(c.t.p) && !c.t.dead;
    let sx = 0,
      sy = 0;
    for (const c of this.A) {
      sx += Math.cos(c.th);
      sy += Math.sin(c.th);
    }
    const ro = Math.hypot(sx, sy) / N,
      psi = Math.atan2(sy, sx);
    this.ro = ro;
    for (const c of this.A) {
      c.k = clamp(c.k + ((on ? 1 : -1) * dt) / 6, 0, 1);
      if (c.al > 0 && (c.al -= dt) <= 0) {
        c.si = rnd(5, 7.5);
        c.ch = 0;
      }
      c.si = Math.max(0, c.si - dt);
      c.th += dt * (c.om + 0.9 * ro * Math.sin(psi - c.th));
      if (c.th > TAU) c.th -= TAU;
      if (c.th < 0) c.th += TAU;
      const w = chaud(c) && c.si <= 0 && c.th < TAU * 0.7 ? 1 : 0;
      c.ch += (w - c.ch) * Math.min(1, dt * (w ? 1.6 : 5));
      const p = clamp((c.t.p.dot(contemplation.vc) - 0.9) * 10, 0, 1);
      z += c.ch * p;
      zz += p;
    }
    const s0 = this.son || 0;
    this.son = zz > 0.3 ? z / Math.max(zz, 2) : 0;
    if (on) {
      if (s0 < 0.75 && this.son >= 0.75 && ro > 0.8 && this.c1 !== ecosysteme.year) {
        this.c1 = ecosysteme.year;
        this.noter('choeurcigale', contemplation.vc);
      }
      if (s0 > 0.15 && this.son <= 0.15 && ro > 0.75 && this.c2 !== ecosysteme.year && !this.A.some(c => c.si > 0)) {
        this.c2 = ecosysteme.year;
        this.noter('cigaletait', contemplation.vc);
      }
      if ((this.ap = (this.ap || 0) - dt) <= 0) {
        this.ap = 1;
        const L = [...(betes.birdsG || []), ...(betes.eagle ? [betes.eagle] : []), ...corbeaux.filter(c => c.air)];
        for (const c of this.A)
          if (c.ch > 0.4 && Sphere.plusProcheParmi(L, c.t.p, 0.02)) {
            this.effrayer(c.t.p, 0.3);
            break;
          }
      }
    }
    /* la mue : une nuit pour changer de peau */
    let n = this.N;
    if (!n) {
      if (on && ecosysteme.si === 1 && ecosysteme.f < 0.8 && this.A.length && (this.nt = (this.nt ?? 6) - dt) <= 0) {
        this.nt = 2;
        const L = [...new Set(this.A.map(c => c.t))]
          .filter(t => !t.dead && (etEl(t.p) < 0.25 || ecosysteme.f > 0.45))
          .sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc));
        if (L.length && this.X.length < 6) {
          this.N = { t: L[0], a: rnd(0, TAU), y: 0.01, y1: rnd(0.17, 0.22), st: 'monte', k: 0, w: 0, c: 0, p: L[0].p.clone(), tt: 0 };
        }
      }
    } else {
      n.tt += dt;
      etPose(n.t, n.a, n.y, n.p);
      n.p.normalize();
      if (n.t.dead) this.N = null;
      else if (n.st === 'monte') {
        n.k = Math.min(1, n.k + dt);
        n.y += dt * 0.018;
        if (n.y >= n.y1) {
          n.st = 'fend';
          n.tt = 0;
        }
      } else if (n.st === 'fend') {
        n.w = Math.min(1, n.tt / 9);
        if (n.tt > 9) {
          n.st = 'ailes';
          n.tt = 0;
          this.noter('mue', n.p);
          this.X.push({ t: n.t, a: n.a, y: n.y, k: 1 });
        }
      } else if (n.st === 'ailes') {
        n.y = n.y1 + 0.035 * Math.min(1, n.tt / 3);
        n.g = Math.min(1, n.tt / 9);
        n.c = clamp((n.tt - 9) / 9, 0, 1);
        if (n.tt > 20) {
          const c = this.A.find(c => c.t === n.t);
          if (c) {
            c.a = n.a;
            c.y = n.y;
            c.si = 4;
          }
          this.N = null;
          this.nt = rnd(16, 26);
        }
      }
    }
    for (const x of this.X) if ((ecosysteme.si !== 1 && ecosysteme.si !== 2) || x.t.dead) x.k -= dt / 8;
    if (this.X.length && this.X[0].k <= 0) this.X.shift();
  }

  sonner(now) {
    return !this.on || !this.A.length ? 0.4 : this.son * (0.62 + 0.38 * Math.sin(now * 11)) * 1.25 + 0.02;
  }

  dessinerCigales(now, see) {
    const pose = (mesh, t, a, y, z, dx) => {
      const r = etPose(t, a, y, _t1);
      _t2.copy(t.p).sub(_t1);
      Dessin.repereEn(_t1, _t2.addScaledVector(_t1, -_t1.dot(_t2)).normalize(), r + (dx || 0), z, -Math.PI / 2);
      _tM.copy(_zM);
      return Dessin.ajouter(mesh, _tM);
    };
    const Z = vieNocturne.k > 0.5 ? 1.7 : 2.5;
    for (const c of this.A) {
      if (!(c.k > 0.02) || c.t.dead || !see(c.t.p)) continue;
      const v = c.ch > 0.3 ? c.ch : 0;
      pose(cgC, c.t, c.a, c.y, Z * c.sc * c.k * (1 + v * 0.035 * Math.sin(now * 47 + c.ph)), 0);
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_tA, _tM, k * 0.008, 0.013 + v * 0.001 * Math.sin(now * 60), 0.008, 0, k * -0.1, k * -0.55);
        Dessin.ajouter(cgW[j], _tA);
      }
    }
    for (const x of this.X) if (see(x.t.p) && x.k > 0) pose(cgX, x.t, x.a, x.y, Z * x.k, 0);
    const n = this.N;
    if (n && see(n.t.p)) {
      if (n.st !== 'ailes') {
        pose(cgX, n.t, n.a, n.y, Z * n.k * (1 + 0.02 * Math.sin(now * 9)), 0);
        if (n.st === 'fend') {
          Dessin.attacher(_tA, _tM, 0, 0.006 + 0.012 * n.w, 0.004 + 0.007 * n.w, -0.5 * n.w, 0, 0);
          _tA.scale(_t3.setScalar(0.35 + 0.6 * n.w));
          Dessin.ajouter(cgC, _tA, _tK.setRGB(2.6, 3.6, 2.4));
        }
      } else {
        const i = pose(cgC, n.t, n.a, n.y, Z, 0);
        if (i >= 0) cgC.setColorAt(i, _tK.setRGB(2.6, 3.6, 2.4).lerp(_tL.setRGB(1, 1, 1), n.c));
        for (const [j, k] of [
          [0, 1],
          [1, -1]
        ]) {
          Dessin.attacher(_tA, _tM, k * 0.008, 0.013, 0.008, 0, k * -0.1, k * -0.55);
          _tA.scale(_t3.set(0.4 + 0.6 * n.g, 1, 0.2 + 0.8 * n.g));
          Dessin.ajouter(cgW[j], _tA);
        }
      }
    }
  }

  moineauxAuDepart() {
    this.M = null;
    const o = this.c || contemplation.vc,
      ok = q => Planete.convientAuxFleurs(q) && Planete.estLibrePourPousser(q) && Planete.altitude(q) > 0.014 && Planete.pente(q) < 0.5;
    let c = null;
    for (const r of [0.16, 0.26, 0.5]) {
      for (let i = 0; i < 30 && !c; i++) {
        const q = Sphere.autourDe(o, r, ok, 10);
        if (q && (!this.c || Sphere.distance(q, this.c) > 0.115)) c = q;
      }
      if (c) break;
    }
    const T = c && arbres.filter(gnBonA).sort((a, b) => b.p.dot(c) - a.p.dot(c))[0];
    if (!T) return;
    this.M = {
      c,
      tr: T,
      ou: 'arbre',
      t: 6,
      k: 0,
      B: Array.from({ length: ETC.moi }, (_, i) => {
        const b = new Moineau({
          i,
          p: new V3(),
          h: Sphere.capAuHasard(c),
          y: 0,
          st: 'perche',
          t: rnd(0, 2),
          s: Sphere.decaler(c, i ? 0.0145 + 0.008 * (i % 2) : 0, (i * TAU) / (ETC.moi - 1), new V3()),
          ph: rnd(0, 9),
          a: rnd(0, TAU),
          v: rnd(0.55, 0.92),
          cr: 0
        });
        Sphere.decaler(T.p, (0.2 * Dessin.hauteurDuTronc(T)) / R, b.a, b.p);
        b.y = Planete.rayonDuSol(T.p) + Dessin.cime(T) * b.v;
        return b;
      })
    };
  }

  vivreMoineaux(dt) {
    const G = this.M;
    if (!G) return;
    G.t -= dt;
    const c = G.c,
      jour = !Horloge.faitNuit(c) && !Planete.pleut(c),
      sec = ecosysteme.dry > 0.25 && jour && etEte();
    if (G.tr.dead) {
      this.moineauxAuDepart();
      return;
    }
    const vers = ou => {
      G.ou = ou;
      G.B.forEach((b, i) => {
        b.dl = i * 0.16 + Math.random() * 0.2;
      });
    };
    const dan = Sphere.plusProcheParmi(
      [...(betes.eagle && betes.eagle.alt < 2 ? [betes.eagle] : []), ...betes.foxes.filter(f => f.moving && !f.et)],
      G.B[0].p,
      0.05
    );
    if (dan && G.ou !== 'arbre') {
      vers('arbre');
      G.t = 12;
      Sons.bruit('flap', c);
    } else if (G.t <= 0) {
      if (G.ou === 'arbre') {
        if (sec) {
          vers(this.c && this.v < 0.75 && this.v > 0.04 && Math.random() < 0.4 ? 'mare' : 'bain');
          G.t = rnd(17, 24);
          Sons.bruit('flap', c);
        } else G.t = jour ? rvMoineaux(G, vers) : 4;
      } else {
        vers(G.ou === 'bain' && this.c && sec && Math.random() < 0.5 ? 'mare' : 'arbre');
        G.t = rnd(9, 15);
        Sons.bruit('flap', G.B[0].p);
      }
    }
    if (!jour && G.ou !== 'arbre') {
      vers('arbre');
      G.t = 8;
    }
    let nb = 0;
    for (const b of G.B) {
      b.cr = clamp(b.cr + (b.st === 'bain' ? dt / 5 : -dt / 60), 0, 1);
      b.moving = 0;
      if (b.dl > 0 && (b.dl -= dt) <= 0) {
        if (G.ou === 'arbre') {
          Sphere.decaler(G.tr.p, (0.2 * Dessin.hauteurDuTronc(G.tr)) / R, b.a, _t1);
          b.prendreSonEnvol(_t1, Planete.rayonDuSol(G.tr.p) + Dessin.cime(G.tr) * b.v, 'perche');
        } else if (G.ou === 'bain') b.prendreSonEnvol(b.s, Planete.rayonDuSol(b.s), 'bain');
        else if (G.ou === 'sol') {
          Sphere.decaler(G.c, 0.008 + 0.02 * ((b.i * 0.618) % 1), b.a + G.t, _t1);
          b.prendreSonEnvol(_t1, Planete.rayonDuSol(_t1), 'pique');
        } else {
          Sphere.decaler(this.c, this.reveiller() + 0.006, b.a, _t1);
          b.prendreSonEnvol(_t1, Planete.rayonDuSol(_t1) + 0.02, 'boit');
        }
        b.vf = 1;
        continue;
      }
      if (b.st === 'vole') {
        b.suivreSonEnvol(dt);
        continue;
      }
      b.t -= dt;
      if (b.st === 'bain') {
        nb++;
        b.f = Math.sin(b.t * 1.3 + b.ph) > -0.35 ? 1 : 0;
        if (b.f && Math.random() < dt * 5)
          lancerParticule(
            0,
            _t2.copy(b.p).multiplyScalar(b.y + 0.03),
            b.p,
            0.28,
            0.3,
            1,
            rnd(0.05, 0.1),
            pick(['#dcc39a', '#cbb084', '#ead7b4']),
            0.5
          );
        if (Math.random() < dt * 0.25) Sons.bruit('tchip', b.p);
      } else if (b.st === 'boit') {
        if (Math.random() < dt * 0.4) lancerParticule(2, _t2.copy(b.p).multiplyScalar(b.y + 0.02), b.p, 0, 0, 0.8, 0.05, '#fff');
      } else if (Math.random() < dt * 0.3) b.h.applyAxisAngle(b.p, rnd(-1, 1));
    }
    if (nb >= 4 && G.vu !== ecosysteme.year) {
      G.vu = ecosysteme.year;
      this.noter('bainpoussiere', c);
    }
  }

  dessinerMoineaux(rdt, now, see) {
    const G = this.M;
    if (!G) return;
    if (see(G.c) && ecosysteme.si !== 3)
      for (const b of G.B)
        if (b.cr > 0.02) {
          Dessin.repereEn(b.s, G.B[0].h, Planete.rayonDuSol(b.s) + 0.003, 0.7 + 0.3 * b.cr);
          _zM.scale(_t3.set(b.cr, 1, b.cr));
          Dessin.ajouter(moB, _zM);
        }
    for (const b of G.B) {
      if (!see(b.p)) continue;
      const v = b.st === 'vole',
        ba = b.st === 'bain' ? (b.fk = (b.fk || 0) + ((b.f ? 1 : 0) - (b.fk || 0)) * Math.min(1, rdt * 8)) : (b.fk = 0),
        pic = b.st === 'boit' || b.st === 'pique' ? 0.8 * Math.max(0, Math.sin(now * 2.2 + b.ph)) - 0.25 : 0;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        b.y - ba * 0.012 + (v ? 0 : 0.0),
        1.25,
        v ? -0.15 : pic + ba * 0.12 * Math.sin(now * 13 + b.ph),
        ba * 0.45 * Math.sin(now * 17 + b.ph),
        0,
        1 - ba * 0.12
      );
      _tM.copy(_zM);
      Dessin.ajouter(moC, _tM);
      const a = v
        ? 0.2 + 1 * Math.sin(now * 38 + b.ph)
        : ba > 0.05
          ? -0.35 + 0.55 * Math.sin(now * 27 + b.ph) * ba - 0.7 * (1 - ba)
          : -1.18;
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_tA, _tM, k * 0.026, 0.046, 0, 0, 0, k * a);
        Dessin.ajouter(moW[j], _tA);
      }
    }
  }

  huppesAuDepart() {
    this.H = null;
    const M = this.M,
      ok = q => Planete.convientAuxFleurs(q) && Planete.estLibrePourPousser(q) && Planete.altitude(q) > 0.014;
    const c =
      (M && Sphere.autourDe(M.c, 0.12, q => ok(q) && Sphere.distance(q, M.c) > 0.05, 40)) ||
      Sphere.chercherLieu(ok, 300, contemplation.vc, 0.4);
    if (!c) return;
    this.H = {
      c,
      k: 0,
      B: [0, 1].map(
        i =>
          new Huppe({
            i,
            p: Sphere.decaler(c, 0.02, i * 3, new V3()),
            h: Sphere.capAuHasard(c),
            y: 0,
            st: 'marche',
            t: rnd(1, 4),
            cr: 0,
            cw: 0,
            ph: rnd(0, 9),
            n: 0
          })
      )
    };
    for (const b of this.H.B) b.y = Planete.rayonDuSol(b.p);
  }

  vivreHuppes(dt) {
    const G = this.H;
    if (!G) return;
    const on = ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.5) ? 1 : 0;
    G.k = clamp(G.k + ((on ? 1 : -1) * dt) / 3, 0, 1);
    if (G.k <= 0) return;
    const nuit = Horloge.faitNuit(G.c);
    for (const b of G.B) {
      b.moving = 0;
      b.t -= dt;
      b.cr += (b.cw - b.cr) * Math.min(1, dt * 9);
      if (b.st === 'vole') {
        if (b.suivreSonEnvol(dt)) {
          b.cw = 1;
          b.t = 1.3;
          b.st = 'huppe';
          if (G.vu !== ecosysteme.year) {
            G.vu = ecosysteme.year;
            this.noter('huppeouvre', b.p);
          }
        }
        continue;
      }
      b.y = Planete.rayonDuSol(b.p);
      if (nuit) {
        b.cw = 0;
        continue;
      }
      const dan = Sphere.plusProcheParmi(
        [
          ...betes.foxes.filter(f => f.moving && !f.et),
          ...(betes.eagle && betes.eagle.alt < 2 ? [betes.eagle] : []),
          ...contemplation.walkers.filter(e => e.moving && e.kind === 'deer')
        ],
        b.p,
        0.034
      );
      if (dan) {
        const q = Sphere.autourDe(
          G.c,
          0.1,
          q => Planete.convientAuxFleurs(q) && Planete.estLibrePourPousser(q) && Sphere.distance(q, b.p) > 0.04,
          20
        );
        if (q) {
          b.prendreSonEnvol(q, Planete.rayonDuSol(q), 'huppe');
          continue;
        }
      }
      if (b.st === 'huppe') {
        if (b.t <= 0) {
          b.cw = 0;
          b.st = 'marche';
          b.t = rnd(2, 5);
          b.tg = null;
        }
      } else if (b.st === 'marche') {
        if (!b.tg)
          b.tg =
            Sphere.autourDe(G.c, 0.05, q => Planete.convientAuxFleurs(q) && !(this.c && Sphere.distance(q, this.c) < ETR), 12) ||
            G.c.clone();
        if (epVers(b, b.tg, 0.0075, dt)) b.tg = null;
        if (b.t <= 0) {
          b.st = 'pique';
          b.t = rnd(2.4, 4);
        }
      } else if (b.st === 'pique') {
        if (b.t <= 0) {
          if (Math.random() < 0.55) {
            b.st = 'lance';
            b.t = 1.1;
          } else {
            b.st = 'marche';
            b.t = rnd(2, 4);
          }
        }
      } else if (b.st === 'lance') {
        b.cw = 1;
        if (b.t <= 0) {
          b.n++;
          this.noter('huppelance', b.p);
          const o = G.B[1 - b.i];
          if (Math.random() < 0.5 && Sphere.distance(o.p, b.p) < 0.06 && o.st === 'marche') {
            o.st = 'huppe';
            o.cw = 1;
            o.t = 1.2;
          }
          b.st = 'chante';
          b.t = 3;
          b.cn = 0;
        }
      } else if (b.st === 'chante') {
        b.cw = 0.25;
        if ((b.cn -= dt) <= 0 && b.t > 0.6) {
          b.cn = 1.25;
          Sons.bruit('houp', b.p);
        }
        if (b.t <= 0) {
          b.cw = 0;
          b.st = 'marche';
          b.t = rnd(3, 7);
          if (Math.random() < 0.25) {
            const q = Sphere.autourDe(G.c, 0.1, q => Planete.convientAuxFleurs(q) && Planete.estLibrePourPousser(q), 20);
            if (q) b.prendreSonEnvol(q, Planete.rayonDuSol(q), 'huppe');
          }
        }
      }
    }
  }

  dessinerHuppes(now, see) {
    const G = this.H;
    if (!G || !(G.k > 0.02)) return;
    for (const b of G.B) {
      if (!see(b.p)) continue;
      const v = b.st === 'vole',
        pq =
          b.st === 'pique'
            ? 0.62 + 0.28 * Math.sin(now * 8)
            : b.st === 'lance'
              ? -0.45 * Math.sin(Math.PI * clamp(b.t / 1.1, 0, 1))
              : b.st === 'chante'
                ? 0.1 + 0.16 * Math.abs(Math.sin(now * 7.5))
                : 0;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        b.y + (v ? 0.035 * Math.sin(b.k * b.d * 7) : b.moving ? 0.006 * Math.abs(Math.sin(now * 9 + b.ph)) : 0),
        1.3 * G.k,
        v ? -0.1 : pq,
        0
      );
      _tM.copy(_zM);
      Dessin.ajouter(huC, _tM);
      Dessin.attacher(_tA, _tM, 0, 0.152, 0.062, -0.5 + 0.5 * b.cr - (1 - b.cr) * 0.95, 0, 0);
      _tA.scale(_t3.set(1, 1, 0.28 + 0.72 * b.cr));
      Dessin.ajouter(huH, _tA);
      const a = v ? 0.15 + 0.95 * Math.sin(now * 15 + b.ph) : -1.2;
      for (const [j, k] of [
        [0, 1],
        [1, -1]
      ]) {
        Dessin.attacher(_tA, _tM, k * 0.034, 0.092, 0, 0, 0, k * a);
        if (!v) _tA.scale(_t3.set(0.62, 1, 1));
        Dessin.ajouter(huW[j], _tA);
      }
      if (b.st === 'lance') {
        const u = 1 - clamp(b.t / 1.1, 0, 1),
          y = 0.125 + 0.19 * Math.sin(Math.PI * u);
        Dessin.attacher(_tA, _tM, 0, y, 0.17 - 0.03 * u, now * 9, 0, 0);
        Dessin.ajouter(huV, _tA);
      }
    }
  }

  vivreMirage(dt) {
    if (!biomes.des) return;
    let Q = this.Q;
    const on = etEte() && ecosysteme.f > 0.08;
    if (!Q) {
      if (!on || (this.qt = (this.qt || 0) - dt) > 0) return;
      this.qt = 4;
      const q = Sphere.chercherLieu(
        q =>
          okSu(q) &&
          Planete.altitude(q) > 0.012 &&
          etEl(q) > 0.55 &&
          Planete.pente(q) < 0.5 &&
          !CACTI.some(c => c.p.dot(q) > Math.cos(0.085)),
        80,
        biomes.des.p,
        0.28
      );
      if (q) this.Q = { p: q, h: Sphere.capAuHasard(q), k: 0, t: 0 };
      return;
    }
    Q.t += dt;
    const pres = positionDeVue.d < 13.1 && Q.p.dot(contemplation.vc) > Math.cos(0.16),
      ok = on && etEl(Q.p) > 0.45;
    Q.k += ((pres || !ok ? 0 : 1) - Q.k) * Math.min(1, dt * (pres ? 1.6 : 0.5));
    if (pres && Q.k < 0.2 && Q.v && !Q.dit) {
      Q.dit = 1;
      this.noter('mirage', Q.p);
    }
    if (Q.k > 0.7 && Q.p.dot(contemplation.vc) > Math.cos(0.25)) Q.v = 1;
    if (Q.k < 0.02 && Q.t > 6 && (!ok || Q.dit)) {
      this.Q = null;
      this.qt = 8;
    }
  }

  dessinerMirage(now, see) {
    const Q = this.Q;
    miM.visible = !!Q && Q.k > 0.02 && see(Q.p);
    if (!miM.visible) return;
    Dessin.repereEn(Q.p, Q.h, Planete.rayonDuSol(Q.p) + 0.03 + 0.006 * Math.sin(now * 2), 1.5, 0, 0);
    _zM.scale(_t3.set(1 + 0.05 * Math.sin(now * 3.1), 1, 1 + 0.16 * Math.sin(now * 4.3)));
    miM.matrix.copy(_zM);
    miM.matrixWorldNeedsUpdate = true;
    miM.material.opacity = Q.k * (0.62 + 0.16 * Math.sin(now * 5.7));
  }

  dessiner(rdt, now) {
    for (const m of etAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(0.85),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
      if (this.c) etBoue.visible = etEau.visible = this.c.dot(contemplation.vc) > 0.3;
      this.dessinerCigales(now, see);
      this.dessinerMoineaux(rdt, now, see);
      this.dessinerHuppes(now, see);
      this.dessinerMirage(now, see);
    } else etBoue.visible = etEau.visible = miM.visible = false;
    for (const m of etAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  toucher(p) {
    if (!this.on) return;
    if (this.effrayer(p, 0.22)) this.noter('cigalealarme', p);
    if (this.Q && this.Q.p.dot(p) > Math.cos(0.06) && this.Q.k > 0.4 && !this.Q.dit) {
      this.Q.dit = 1;
      this.Q.k = 0.3;
      this.noter('mirage', p);
    }
  }

  temps() {
    return Planete.pleut(this.c)
      ? 'La pluie, enfin. La mare se remplit'
      : ecosysteme.si === 3
        ? 'La mare dort sous la glace'
        : this.v < 0.25
          ? 'La dernière flaque de l’été'
          : this.v < 0.65
            ? 'La mare rétrécit, la boue se craquelle'
            : 'Une mare, au milieu du pré';
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    if (this.c)
      L.push({ k: 'mare', p: this.c, d: 13.6, w: this.pt > 0 || (this.pl && etEte()) ? 34 : this.J.length > 3 ? 28 : etEte() ? 14 : 1.4 });
    if (!etEte()) return;
    const a = this.A.find(c => c.ch > 0.5);
    if (a) L.push({ k: 'cigale', p: a.t.p, d: 12.9, w: 9 });
    if (this.N) L.push({ k: 'cigale', p: this.N.t.p, d: 12.5, w: 12 });
    if (this.M && this.M.ou !== 'arbre') L.push({ k: 'moineau', p: this.M.B[0].p, d: 12.8, w: 14 });
    if (this.H && this.H.k > 0.8 && !Horloge.faitNuit(this.H.c)) L.push({ k: 'huppe', p: this.H.B[0].p, d: 12.8, w: 9 });
    if (this.Q && this.Q.k > 0.5) L.push({ k: 'desert', p: this.Q.p, d: 14.6, w: 8 });
  }

  compterVies(a) {
    if (!this.on) return;
    const c = this.A.find(c => c.k > 0.9 && c.t.p.dot(contemplation.vc) > 0.8);
    if (c) a('cigale', c.t.p, this.N ? 14 : 4, c);
    if (this.M && this.M.ou === 'bain') a('moineau', this.M.c, 10, this.M);
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    if (this.c) {
      for (const J of this.J) L.push({ k: J.kd, p: J.e.p, o: J.e, t: etTB(J) });
      L.push({ k: 'mare', p: this.c, o: this, t: this.temps() });
    }
    for (const c of this.A)
      if (c.k > 0.5) {
        etPose(c.t, c.a, c.y, _t1);
        L.push({
          k: 'cigale',
          p: _t1.clone(),
          o: c,
          t:
            c.si > 0
              ? 'Elle s’est tue. Elle attend que vous partiez'
              : c.ch > 0.4
                ? 'Une cigale chante, le ventre vibrant'
                : 'Une cigale se repose avant la prochaine vague'
        });
      }
    if (this.N)
      L.push({
        k: 'cigale',
        p: this.N.p,
        o: this.N,
        t: {
          monte: 'Après des années sous terre, elle monte',
          fend: 'Sa vieille peau s’ouvre dans le dos',
          ailes: 'Ses ailes sèchent. Elles étaient pliées'
        }[this.N.st]
      });
    if (this.M)
      for (const b of this.M.B)
        L.push({
          k: 'moineau',
          p: b.p,
          o: b,
          t:
            b.st === 'pique'
              ? 'Un moineau cherche des graines, très occupé'
              : b.st === 'bain'
                ? 'Un moineau se lave dans la poussière'
                : b.st === 'boit'
                  ? 'Un moineau boit au bord de la mare'
                  : 'Des moineaux discutent'
        });
    if (this.H && this.H.k > 0.5)
      for (const b of this.H.B)
        L.push({
          k: 'huppe',
          p: b.p,
          o: b,
          t:
            b.st === 'huppe'
              ? 'La huppe ouvre son éventail'
              : b.st === 'pique'
                ? 'Son long bec fouille la terre sèche'
                : b.st === 'chante'
                  ? '« Houp, houp, houp »'
                  : 'Une huppe fasciée se promène'
        });
    if (this.Q && this.Q.k > 0.3) L.push({ k: 'desert', p: this.Q.p, o: this.Q, t: 'De l’eau ? Approchez…' });
  }
}
const grandEte = new GrandEte();
const ETC = SUR_TELEPHONE ? { max: 7, cig: 4, moi: 5 } : { max: 10, cig: 5, moi: 7 },
  ETR = 0.062;
const _t1 = new V3(),
  _t2 = new V3(),
  _t3 = new V3(),
  _t4 = new V3(),
  _tA = new THREE.Matrix4(),
  _tM = new THREE.Matrix4(),
  _tK = new THREE.Color(),
  _tL = new THREE.Color();
const etEte = () => ecosysteme.si === 1,
  etEl = p => p.dot(directionDuSoleil);

/* ---------- la mare : l'eau, la boue, les craquelures ---------- */
const etGeo = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(3 * 1500), 3));
  g.setDrawRange(0, 0);
  return g;
};
const etBoue = new THREE.Mesh(etGeo(), Forme.matiere(1)),
  etEau = new THREE.Mesh(etGeo(), Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.9 }));
for (const m of [etBoue, etEau]) {
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
}
etEau.renderOrder = 1;
const etHaz = (i, j) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5;
  return x - Math.floor(x);
};

function etMaille(g, F) {
  const P = g.attributes.position,
    N = g.attributes.normal,
    C = g.attributes.color;
  let i = 0;
  F((A, k) => {
    for (const a of A) {
      if (i >= 1500) return;
      P.setXYZ(i, a.x, a.y, a.z);
      const l = 1 / a.length();
      N.setXYZ(i, a.x * l, a.y * l, a.z * l);
      C.setXYZ(i, k.r, k.g, k.b);
      i++;
    }
  });
  P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  g.setDrawRange(0, i);
}
const etRay = [0, 0.22, 0.42, 0.62, 0.8, 1, 1.2],
  etSect = [5, 9, 13, 17, 21, 25],
  etQ = Array.from({ length: 5 }, () => new V3());

/* le soleil qu'il fera ici l'été prochain : une saison est plus courte qu'un jour */
const etJour = q => {
  const an = Math.floor(heureDuMonde / 288) * 288 + (ecosysteme.si > 1 || (ecosysteme.si === 1 && ecosysteme.f > 0.6) ? 288 : 0);
  let m = 0;
  for (let i = 0; i < 8; i++) {
    const a = ((an + 72 * (1.05 + i * 0.08)) / 90) * TAU;
    if ((q.x * Math.cos(a) + q.y * 0.35 + q.z * Math.sin(a)) / 1.0595 > 0.05) m++;
  }
  return m / 8;
};
const etSecPied = (a, b) => {
  const n = Math.ceil(Sphere.distance(a, b) / 0.035);
  for (let i = 1; i < n; i++) {
    _t4
      .copy(a)
      .lerp(b, i / n)
      .normalize();
    if (!Planete.convientALaMarche(_t4)) return false;
  }
  return true;
};

/* ---------- la trêve : le renard boit à côté du lapin ---------- */
const ETB = {
  deer: [0.034, 0.03],
  sheep: [0.03, 0.025],
  boar: [0.034, 0.025],
  fox: [0.026, 0.03],
  rabbit: [0.018, 0.036],
  camel: [0.05, 0.026]
};
const etLibre = (k, e) =>
  !e.et &&
  !(e.al > 0) &&
  !(e.run > 0) &&
  !e.adieu &&
  (!e.z3 || ['shade', 'drink'].includes(e.z3.k)) &&
  !(e.st === 'flee') &&
  (k === 'deer'
    ? !e.fa && !e.duel && !e.def
    : k === 'sheep'
      ? !e.lamb
      : k === 'boar'
        ? ['forage', 'root', 'sleep'].includes(e.st)
        : k === 'fox'
          ? ['walk', 'sit', 'sleep'].includes(e.st) && !e.tan
          : k === 'rabbit'
            ? e.alive && !e.held && e.age > 25
            : !e.pt && e.st !== 'rest');
function etAngle(k) {
  const rw = grandEte.reveiller(),
    d = ETB[k][0],
    l = (d * 0.62) / Math.max(0.02, rw + d * 0.5);
  let a = null,
    bs = 0;
  for (let i = 0; i < 26; i++) {
    const x = rnd(0, TAU);
    let m = 9;
    for (const J of grandEte.J) {
      const w =
        Math.abs(Math.atan2(Math.sin(x - J.a), Math.cos(x - J.a))) - l - (ETB[J.kd][0] * 0.62) / Math.max(0.02, rw + ETB[J.kd][0] * 0.5);
      m = Math.min(m, w);
    }
    if (m > bs) {
      bs = m;
      a = x;
    }
  }
  return a;
}

/* ---------- les cigales : un chœur qui s'accorde, et qui se tait d'un coup ----------
   Chacune chante puis se repose. Entendre les autres avance ou retarde son tour (Kuramoto), et l'alarme court de tronc en tronc. */
const cgC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.013, 8, 6), '#4a4438', Forme.placeSimple(0, 0.009, 0, 0.95, 0.8, 1.5)],
    [Forme.sphere(0.0125, 8, 6), '#6b6048', Forme.placeSimple(0, 0.0105, 0.015, 1.15, 0.8, 0.8)],
    [Forme.sphere(0.0045, 5, 4), '#b8402a', Forme.placeSimple(0.0125, 0.012, 0.021)],
    [Forme.sphere(0.0045, 5, 4), '#b8402a', Forme.placeSimple(-0.0125, 0.012, 0.021)],
    [Forme.cone(0.008, 0.02, 6), '#8a7a58', Forme.placeSimple(0, 0.007, -0.022, 1, 1, 0.8, -Math.PI / 2)],
    ...[1, -1].flatMap(k =>
      [0, 1, 2].map(i => [Forme.boite(0.014, 0.002, 0.002), '#3a3428', MR(k * 0.014, 0.003, 0.012 - i * 0.009, 1, 1, 1, 0, k * 0.4)])
    )
  ]),
  24,
  0.0022
);
const cgW = [1, -1].map(k => {
  const m = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 5), '#e8efe2', pmM(k * 0.006, 0.002, -0.02, 0.72, 0.1, 2.3, 0, k * -0.12)],
      [Forme.boite(0.0014, 0.0016, 0.05), '#6d7a58', pmM(k * 0.011, 0.0036, -0.02, 1, 1, 1, 0, k * -0.14)],
      [Forme.boite(0.0014, 0.0016, 0.036), '#6d7a58', pmM(k * 0.004, 0.0036, -0.02, 1, 1, 1, 0, k * -0.3)]
    ]),
    24
  );
  return m;
});
const cgX = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 7, 5), '#c08a4a', Forme.placeSimple(0, 0.009, 0, 0.95, 0.85, 1.45)],
    [Forme.sphere(0.012, 7, 5), '#b07a3c', Forme.placeSimple(0, 0.01, 0.015, 1.05, 0.9, 0.85)],
    [Forme.boite(0.004, 0.004, 0.03), '#5a3a1c', Forme.placeSimple(0, 0.0195, 0.006)],
    [Forme.sphere(0.004, 5, 4), '#e0b070', Forme.placeSimple(0.011, 0.012, 0.021)],
    [Forme.sphere(0.004, 5, 4), '#e0b070', Forme.placeSimple(-0.011, 0.012, 0.021)],
    ...[1, -1].flatMap(k => [
      [Forme.boite(0.016, 0.005, 0.005), '#a87038', MR(k * 0.015, 0.004, 0.018, 1, 1, 1, 0, k * -0.6)],
      [Forme.boite(0.013, 0.003, 0.003), '#a87038', MR(k * 0.014, 0.003, 0.002, 1, 1, 1, 0, k * 0.4)]
    ])
  ]),
  8,
  0.002
);

const etPose = (t, a, y, out) => {
  Sphere.decaler(t.p, Dessin.rayonDuTronc(t, y * Dessin.hauteurDuTronc(t)) - 0.0012, a, out);
  return Planete.rayonDuSol(t.p) + y * Dessin.hauteurDuTronc(t);
};

/* ---------- les moineaux : le bain de poussière, puis la mare ---------- */
const moC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 9, 7), '#b08a62', Forme.placeSimple(0, 0.034, 0, 0.92, 0.85, 1.3)],
    [Forme.sphere(0.026, 8, 6), '#e2d3bd', Forme.placeSimple(0, 0.026, 0.01, 0.95, 0.8, 1.3)],
    [Forme.sphere(0.023, 9, 7), '#e9dfd0', Forme.placeSimple(0, 0.064, 0.03)],
    [Forme.sphere(0.0215, 8, 6), '#7d4a2c', Forme.placeSimple(0, 0.073, 0.027, 1, 0.7, 1.05)],
    [Forme.sphere(0.008, 5, 4), '#2a201c', Forme.placeSimple(0, 0.053, 0.047, 1.1, 0.9, 0.6)],
    [Forme.cone(0.006, 0.016, 5), '#3a3230', Forme.placeSimple(0, 0.063, 0.056, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.0038, 5, 4), '#111111', Forme.placeSimple(0.018, 0.068, 0.042)],
    [Forme.sphere(0.0038, 5, 4), '#111111', Forme.placeSimple(-0.018, 0.068, 0.042)],
    [Forme.boite(0.02, 0.006, 0.045), '#6f5236', Forme.placeSimple(0, 0.04, -0.055, 1, 1, 1, 0.15)]
  ]),
  7,
  0.006
);
const moW = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.boite(0.055, 0.005, 0.036), '#8a5f3c', Forme.placeSimple(k * 0.027, 0, -0.004)],
        [Forme.boite(0.05, 0.006, 0.007), '#f0e4d2', Forme.placeSimple(k * 0.025, 0.001, 0.008)]
      ]),
      7,
      0.004
    )
  ),
  moB = Forme.enNombre(
    Forme.assembler([
      [new THREE.TorusGeometry(0.058, 0.016, 6, 14), '#cdb084', Forme.placeSimple(0, 0.002, 0, 1, 1, 0.7, Math.PI / 2)],
      [Forme.cylindre(0.055, 0.055, 0.006, 14), '#a98a60', Forme.placeSimple(0, 0.002, 0)]
    ]),
    7
  );

/* ---------- la huppe : un éventail sur la tête, un long bec dans la terre ---------- */
const HUA = '#e3a06c',
  huC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 10, 8), HUA, Forme.placeSimple(0, 0.072, 0, 0.82, 0.82, 1.35)],
      [Forme.sphere(0.034, 8, 6), HUA, Forme.placeSimple(0, 0.105, 0.05, 0.85, 1.1, 0.9)],
      [Forme.sphere(0.028, 9, 7), HUA, Forme.placeSimple(0, 0.14, 0.072, 0.9, 0.95, 1.1)],
      [Forme.cone(0.0062, 0.085, 5), '#3a302a', Forme.placeSimple(0, 0.13, 0.135, 1, 1, 1, Math.PI / 2 + 0.16)],
      [Forme.sphere(0.0048, 5, 4), '#1a1412', Forme.placeSimple(0.0225, 0.145, 0.085)],
      [Forme.sphere(0.0048, 5, 4), '#1a1412', Forme.placeSimple(-0.0225, 0.145, 0.085)],
      [Forme.boite(0.046, 0.007, 0.08), '#241f1e', Forme.placeSimple(0, 0.07, -0.095, 1, 1, 1, 0.1)],
      [Forme.boite(0.048, 0.0085, 0.015), '#ffffff', Forme.placeSimple(0, 0.07, -0.098, 1, 1, 1, 0.1)],
      [Forme.cylindre(0.005, 0.005, 0.04, 5), '#7a6a5e', Forme.placeSimple(0.018, 0.02, 0.006)],
      [Forme.cylindre(0.005, 0.005, 0.04, 5), '#7a6a5e', Forme.placeSimple(-0.018, 0.02, 0.006)]
    ]),
    2,
    0.008
  );
const huH = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const x = new THREE.Matrix4().makeRotationX(-1.05 + i * 0.33);
        return [
          [Forme.boite(0.006, 0.052, 0.012), HUA, x.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.026, 0))],
          [Forme.boite(0.0075, 0.013, 0.0135), '#1d1817', x.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.056, 0))]
        ];
      }).flat()
    ),
    2,
    0.005
  ),
  huW = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler(
        [0, 1, 2, 3]
          .flatMap(i => [
            [
              Forme.boite(0.026, 0.007, 0.075 - i * 0.006),
              i % 2 ? '#ffffff' : '#221d1c',
              Forme.placeSimple(k * (0.014 + i * 0.026), 0, -0.004)
            ]
          ])
          .concat([[Forme.boite(0.03, 0.0075, 0.06), '#221d1c', Forme.placeSimple(k * 0.118, 0, -0.004)]])
      ),
      2,
      0.006
    )
  );

const huV = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.0075, 6, 5), '#f0dcc0', pmM(0, 0, 0, 0.8, 0.8, 2)],
    [Forme.sphere(0.005, 5, 4), '#a8622a', pmM(0, 0, 0.014)]
  ]),
  2
);

/* ---------- le mirage : de l'eau, si l'on n'approche pas ---------- */
const miM = new THREE.Mesh(
  Forme.assembler([
    [Forme.cylindre(0.5, 0.5, 0.002, 26), '#bfe6ff', Forme.placeSimple(0, 0, 0, 1, 1, 0.34)],
    [Forme.cylindre(0.34, 0.34, 0.003, 22), '#8fd0f8', Forme.placeSimple(0.1, 0.001, 0.02, 1, 1, 0.3)],
    [Forme.cylindre(0.2, 0.2, 0.004, 18), '#e9f8ff', Forme.placeSimple(-0.12, 0.002, -0.02, 1, 1, 0.24)]
  ]),
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false })
);
miM.visible = false;
miM.frustumCulled = false;
miM.matrixAutoUpdate = false;
scene.add(miM);

/* ---------- la boucle, la balade, ce qu'on lit ---------- */
const etAll = [cgC, ...cgW, cgX, moC, ...moW, moB, huC, huH, ...huW, huV];
function etReset() {
  for (const J of grandEte.J) grandEte.finir(J);
  Object.assign(grandEte, {
    on: 0,
    os: null,
    dl: -1,
    t: 0,
    st: {},
    c: null,
    v: ecosysteme.si === 1 ? clamp(1 - ecosysteme.f * 1.4, 0.15, 1) : 1,
    J: [],
    N: null,
    X: [],
    Q: null,
    bas: 0,
    or: -1,
    tv: -1,
    tb: -1,
    c1: -1,
    c2: -1,
    ch: -1,
    nt: 6,
    son: 0,
    pl: 0,
    pt: 0
  });
  for (const m of etAll) m.count = 0;
  etBoue.visible = etEau.visible = miM.visible = false;
  grandEte.lieu();
  grandEte.cigalesAuDepart();
  grandEte.moineauxAuDepart();
  grandEte.huppesAuDepart();
  grandEte.on = 1;
}
function etSim(dt) {
  if (!grandEte.on || relief.play) return;
  grandEte.t += dt;
  grandEte.mare(dt);
  if (grandEte.c) grandEte.vivreTreve(dt);
  grandEte.vivreCigales(dt);
  grandEte.vivreMoineaux(dt);
  grandEte.vivreHuppes(dt);
  grandEte.vivreMirage(dt);
  if ((grandEte.vt -= dt) <= 0) {
    grandEte.vt = 1;
    if (positionDeVue.d < 15.6 || vieNocturne.on) {
      const n = (p, a) => p.dot(contemplation.vc) > Math.cos(a);
      if (grandEte.A.some(c => c.k > 0.8 && n(c.t.p, 0.07))) Carnet.inscrire('cigale');
      if (grandEte.M && n(grandEte.M.B[0].p, 0.09)) Carnet.inscrire('moineau');
      if (grandEte.H && grandEte.H.k > 0.8 && n(grandEte.H.B[0].p, 0.1)) Carnet.inscrire('huppe');
      if (grandEte.c && n(grandEte.c, 0.12)) Carnet.inscrire('mare');
    }
  }
}

const etTB = J =>
  J.st === 'va'
    ? 'Il marche vers la mare'
    : {
        fox: 'Le renard boit. Personne ne court',
        rabbit: 'Le lapin boit, une oreille vers le renard',
        deer: 'Le cerf boit, puis relève la tête',
        sheep: 'Le mouton boit, serré contre les autres',
        boar: 'Le sanglier boit, les pieds dans la boue',
        camel: 'Le dromadaire boit longtemps'
      }[J.kd];

function etVoir(l) {
  const C = [];
  if (etEte()) {
    if (grandEte.c) C.push({ k: 'mare', p: grandEte.c, o: grandEte, z: 13.7, t: grandEte.temps() });
    if (grandEte.M && grandEte.M.ou !== 'arbre' && !Horloge.faitNuit(grandEte.M.c))
      C.push({ k: 'moineau', p: grandEte.M.B[0].p, o: grandEte.M.B[0], z: 12.7, t: 'Un moineau se lave dans la poussière' });
    const c = grandEte.A.filter(c => c.k > 0.5).sort((a, b) => b.ch - a.ch)[0];
    if (grandEte.N) C.push({ k: 'cigale', p: grandEte.N.p, o: grandEte.N, z: 12.3, t: 'Une cigale change de peau' });
    else if (c) C.push({ k: 'cigale', p: c.t.p, o: c, z: 12.5, t: 'Une cigale chante, le ventre vibrant' });
    if (grandEte.H && grandEte.H.k > 0.5 && !Horloge.faitNuit(grandEte.H.c))
      C.push({ k: 'huppe', p: grandEte.H.B[0].p, o: grandEte.H.B[0], z: 12.7, t: 'Une huppe fasciée se promène' });
    if (grandEte.Q && grandEte.Q.k > 0.5) C.push({ k: 'desert', p: grandEte.Q.p, o: grandEte.Q, z: 14.6, t: 'De l’eau ? Approchez…' });
  }
  if (l) return C;
  if (!C.length) {
    contemplation.noteQ.unshift('Il ne fait pas encore assez chaud. Un peu de patience');
    return;
  }
  grandEte.ch = (grandEte.ch + 1) % C.length;
  const c = C[grandEte.ch];
  Regard.suivre(c);
  confortDeVue.zd = c.z;
}
