/* ================= v67 : la vie au fil de l'eau =================
   Le saumon : né dans le gravier, parti en mer, il remonte à l'automne ; ses œufs font les alevins du printemps, qui font les saumons suivants. L'ours l'attend à la cascade,
   et laisse des restes qui nourrissent les arbres. Le castor barre le ruisseau : son étang retient de la vraie eau du cycle, et une grosse crue peut l'emporter.
   La truite tient son poste face au courant, le martin-pêcheur la guette, le bouquetin saute de rebord en rebord. */
class Saumon extends Animal {}
class MartinPecheur extends Animal {}
class Bouquetin extends Animal {}
class VieAuFilDeLEau {
  cap = 7;
  h = 0.0125;
  r = 0.056;
  sal = SUR_TELEPHONE ? 9 : 12;
  v = 0.0145;

  /* --- la prairie du castor : un replat traversé par le ruisseau, entre deux berges --- */
  creuserLit(h, W, L, net, lev, A) {
    const a = new V3(),
      b = new V3();
    let best = -1,
      bs = 0;
    for (const u of net) {
      if (h[u] < 0.016 || h[u] > 0.075) continue;
      ruV(u, a);
      if (Math.abs(a.y) > 0.8 || ruisseaux.L.some(l => l.c.dot(a) > Math.cos(l.r + 0.13))) continue;
      let mn = 9,
        mx = -9;
      for (let k = 0; k < 12; k++)
        for (const d of [0.05, 0.095]) {
          const z = Planete.altitude(Sphere.decaler(a, d, (k * TAU) / 12, b));
          mn = Math.min(mn, z);
          mx = Math.max(mx, z);
        }
      if (mn < 0.006) continue;
      const sc = Math.pow(A[u], 0.3) / (0.035 + mx - mn);
      if (sc > bs) {
        bs = sc;
        best = u;
      }
    }
    if (best < 0) return;
    const c = ruV(best, new V3()),
      r = this.r,
      h0 = h[best];
    Object.assign(ruisseauxVivants, { c, r, h0, ax: Sphere.capAuHasard(c) });
    for (let u = 0; u < NU; u++) {
      ruV(u, a);
      if (a.dot(c) < Math.cos(r * 1.8)) continue;
      const d = a.distanceTo(c) / r;
      if (d < 1) h[u] = net.has(u) ? Math.min(h[u], h0 + 0.001 * d) : h0 + 0.0028 + 0.0042 * d * d;
      else if (d < 1.7 && !net.has(u)) h[u] = Math.max(h[u], h0 + 0.017 - 0.006 * Math.max(0, d - 1.25));
    }
  }

  /* l'étang se remplit avec l'eau du ruisseau, et la rend si le barrage cède : rien ne se crée */
  vivreEau(dt) {
    if (!ruisseauxVivants.o) return;
    const r = ruisseauxVivants.o.r,
      cap = this.cap * (lesBarrages.site ? lesBarrages.prog : 0),
      f = clamp((cap - ruisseauxVivants.v) * 0.03 * dt, -ruisseauxVivants.v * 0.5, r.V * 0.22 * Math.min(1, dt));
    r.V -= f;
    ruisseauxVivants.v += f;
    const e = ruisseauxVivants.v * eauDuMonde.et * 0.25 * dt;
    ruisseauxVivants.v -= e;
    eauDuMonde.vap += e;
    eauDuMonde.fa.trans += e;
    eauDuMonde.fa.lac += Math.abs(f);
    ruisseauxVivants.lv = ruisseauxVivants.h0 + this.h * Math.pow(clamp(ruisseauxVivants.v / this.cap, 0, 1), 0.6);
  }

  saluer(dt) {
    const Q = ruisseauxVivants.Q;
    if (!Q) return;
    if (ecosysteme.si === 2 && ecosysteme.f < 0.55 && ruisseauxVivants.yr !== ecosysteme.year) {
      ruisseauxVivants.yr = ecosysteme.year;
      for (let i = 0; i < Math.min(this.sal, ruisseauxVivants.n0); i++) eaSaumon(0);
      ruisseauxVivants.got = 0;
      contemplation.evenement('remontee', Q[0].p);
    }
    if (ecosysteme.si === 0 && ecosysteme.f > 0.2 && ruisseauxVivants.eggs > 0 && ruisseaux.ice < 0.3) {
      const n = Math.min(14, ruisseauxVivants.eggs * 3);
      ruisseauxVivants.eggs = 0;
      ruisseauxVivants.E = [];
      ruisseauxVivants.n1 = 0;
      for (let i = 0; i < n; i++) eaSaumon(1);
      const z = Q[Q.length - 4].p;
      contemplation.evenement('alevin', z);
      Carnet.remarquer('alevin', z);
    }
    for (const x of ruisseauxVivants.S) {
      x.t += dt;
      if (x.held) continue;
      if (x.fry) {
        const o = Q[clamp(x.s | 0, 0, Q.length - 1)];
        x.s -= ((0.007 + 0.006 * Math.min(1, o.s)) * dt * (1 + 0.4 * Math.sin(x.t + x.ph))) / RUI.pas;
        x.lat += Math.sin(x.t * 1.4 + x.ph) * dt * 0.2;
        x.lat = clamp(x.lat, -0.8, 0.8);
        if (x.s <= 0.5) {
          x.dead = 1;
          ruisseauxVivants.n1 = (ruisseauxVivants.n1 || 0) + 1;
          ruisseauxVivants.n0 = clamp(Math.round(4 + ruisseauxVivants.n1 * 0.65), 5, this.sal);
        } else eaPos(x);
        continue;
      }
      if (x.st === 'mer') {
        x.s = 0;
        eaPos(x);
        Sphere.decaler(Q[0].p, 0.02 + 0.01 * Math.sin(x.ph), x.t * 0.5 + x.ph, x.p);
        _ea.crossVectors(Q[0].p, x.p);
        x.h.copy(_ea.normalize());
        x.y = R + 0.015;
        if (Planete.altitude(x.p) > 0) x.p.copy(Q[0].p);
        if ((x.d -= dt) <= 0) x.st = 'nage';
        continue;
      }
      if (x.st === 'nage') {
        const o = Q[clamp(x.s | 0, 0, Q.length - 1)],
          nx = ruisseauxVivants.ob.find(b => b.a >= x.s - 0.5 && b.a - x.s < 0.6);
        if (nx) {
          x.st = 'pool';
          x.ob = nx;
          x.d = rnd(1.5, 6);
          x.n = 0;
          continue;
        }
        const v =
          this.v *
          (1.25 - 0.25 * Math.min(2, o.r.k ?? 1)) *
          (1 - 0.45 * Math.min(1, o.s)) *
          (1 + 0.3 * Math.sin(x.t * 1.7 + x.ph)) *
          (1 - 0.8 * ruisseaux.ice);
        x.s += (v * dt) / RUI.pas;
        x.lat = clamp(x.lat + Math.sin(x.t * 0.9 + x.ph) * dt * 0.25, -0.8, 0.8);
        eaPos(x);
        {
          const B = betes.bears[0];
          if (B && B.ea && B.st === 'fish' && !B.ea.f && !x.tb && B.p.distanceTo(x.p) < 0.045) {
            x.tb = 1;
            B.swipe = 0.6;
            Sons.bruit('splash', x.p);
            if (Math.random() < 0.3) {
              B.attraperUnSaumon(x);
              continue;
            }
          }
        }
        if (x.s >= Q.length - 2) {
          x.st = 'fraie';
          x.d = rnd(14, 22);
          const v = ruisseauxVivants.F && ruisseauxVivants.V.find(v => v.f === ruisseauxVivants.F),
            z = v ? v.c : x.p;
          if (ruisseauxVivants.E.length < 30)
            for (let i = 0; i < 4; i++)
              ruisseauxVivants.E.push(Sphere.decaler(z, v ? rnd(0.004, 0.016) : rnd(0.002, 0.006), rnd(0, TAU), new V3()));
          ruisseauxVivants.eggs++;
          contemplation.evenement('frai', z);
          Carnet.remarquer('frai', z);
        }
        continue;
      }
      if (x.st === 'pool') {
        const b = x.ob;
        x.s = b.a + 0.25 * Math.sin(x.t * 1.1 + x.ph) - 0.4;
        x.lat = 0.65 * Math.sin(x.t * 0.8 + x.ph * 2);
        eaPos(x);
        if ((x.d -= dt) <= 0) {
          x.st = 'saut';
          x.k = 0;
          x.ok = ++x.n > 5 || Math.random() < (b.k === 'chute' ? 0.34 : 0.6);
          const A = Q[b.a],
            B = Q[b.b];
          x.a = x.p.clone();
          x.b = B.p.clone();
          x.ya = eaY(A.p);
          x.yb = eaY(B.p);
          Sons.bruit('splash', x.p);
          lancerParticule(2, x.p.clone().multiplyScalar(x.ya + 0.02), x.p, 0, 0, 0.9, 0.14, '#fff');
          contemplation.evenement('saut', x.p);
          Carnet.remarquer('saut', x.p);
        }
        continue;
      }
      if (x.st === 'saut') {
        const T1 = 1.05;
        x.k += dt / T1;
        const k = Math.min(1, x.k),
          q = x.ok ? k : 0.62 * Math.sin(Math.PI * Math.min(1, k)) * 0.8,
          d = x.yb - x.ya;
        x.p.copy(x.a).lerp(x.b, q).normalize();
        x.y = x.ok ? x.ya + d * k + (0.42 + d * 0.25) * Math.sin(Math.PI * k) : x.ya + (d * 0.55 + 0.3) * Math.sin(Math.PI * k);
        x.pit = x.ok ? 1.15 * Math.cos(Math.PI * k) : 1.1 * Math.cos(Math.PI * k);
        _ea.copy(x.b).sub(x.a);
        _ea.addScaledVector(x.p, -x.p.dot(_ea));
        if (_ea.lengthSq() > 1e-12) x.h.copy(_ea.normalize());
        const B = betes.bears[0];
        if (B && B.ea && B.st === 'fish' && !B.ea.f && x.ob.k === (ruisseauxVivants.F ? 'chute' : x.ob.k) && k > 0.35 && !x.try) {
          x.try = 1;
          B.swipe = 0.6;
          if (B.p.distanceTo(x.p) < 0.1 && Math.random() < 0.3) {
            B.attraperUnSaumon(x);
            Sons.bruit('splash', x.p);
            continue;
          }
        }
        if (k >= 1) {
          x.try = 0;
          lancerGerbe(0, x.p, ['#ffffff', '#cfeaff'], 5, 0.4, 1.3, 0.6, 0.045, 3);
          if (x.ok) {
            x.s = x.ob.b + 0.8;
            x.st = 'nage';
          } else {
            x.st = 'pool';
            x.d = rnd(2, 7);
          }
        }
        continue;
      }
      if (x.st === 'fraie') {
        const v = ruisseauxVivants.F && ruisseauxVivants.V.find(v => v.f === ruisseauxVivants.F);
        if (v) {
          const a = x.t * 0.5 + x.ph;
          Sphere.decaler(v.c, 0.013 + 0.005 * Math.sin(x.t * 0.4 + x.ph), a, x.p);
          _ea.crossVectors(v.c, x.p);
          if (_ea.lengthSq() > 1e-12) x.h.lerp(_ea.normalize(), Math.min(1, dt * 3)).normalize();
          x.y = R * (1 + v.lv) + 0.02;
        } else {
          x.s = Q.length - 2;
          x.lat = 0.8 * Math.sin(x.t * 1.3 + x.ph);
          eaPos(x);
        }
        x.fade = clamp(x.d / 4, 0, 1);
        if ((x.d -= dt) <= 0) x.dead = 1;
      }
    }
    if (ecosysteme.si === 3 && ecosysteme.f > 0.5) for (const x of ruisseauxVivants.S) if (!x.fry) x.dead = 1;
    if (ruisseauxVivants.S.some(x => x.dead)) ruisseauxVivants.S = ruisseauxVivants.S.filter(x => !x.dead);
  }

  vivreTruites(dt) {
    for (const t of ruisseauxVivants.T) {
      t.t += dt;
      t.hid = (t.e && ruisseauxVivants.v < this.cap * 0.45) || ruisseaux.ice > 0.7;
      if (t.hid) {
        t.k = -1;
        continue;
      }
      if (t.k >= 0) {
        t.k += dt / 0.7;
        if (t.k >= 1) {
          t.k = -1;
          lancerParticule(2, t.p.clone().multiplyScalar(eaY(t.p) + 0.02), t.p, 0, 0, 1.2, 0.14, '#fff');
          Sons.bruit('plip', t.p);
        }
        continue;
      }
      if (t.o) {
        const A = -0.0016 * Math.sin(t.t * 0.7 + t.ph);
        if (t.to) {
          t.f = Math.min(1, t.f + dt * 1.6);
          t.p
            .copy(t.o.p)
            .lerp(t.to.p, t.f * t.f * (3 - 2 * t.f))
            .normalize();
          if (t.f >= 1) {
            t.o = t.to;
            t.to = null;
          }
        } else {
          t.p
            .copy(t.o.p)
            .addScaledVector(t.o.d, A)
            .addScaledVector(t.o.n, ((t.lat + 0.12 * Math.sin(t.t * 0.9 + t.ph)) * t.o.w0) / R)
            .normalize();
          if (Math.random() < dt * 0.05) {
            const P2 = t.o.r.P,
              j = clamp(t.o.i + pick([-4, -3, 3, 4]), 6, P2.length - 10);
            if (P2[j] && !P2[j].lac && P2[j].s < 0.35) {
              t.to = P2[j];
              t.f = 0;
            }
          }
        }
        _ea.copy(t.o.d).negate();
        _ea.addScaledVector(t.p, -t.p.dot(_ea)).normalize();
        t.h.lerp(_ea, Math.min(1, dt * 3)).normalize();
      } else {
        const out = t.l ? ruLd(t.l, t.p) > 0.72 : eaD(t.p) > -0.012,
          c = t.l ? t.l.c : ruisseauxVivants.c;
        if (out) {
          _ea.copy(c).addScaledVector(t.p, -t.p.dot(c)).normalize();
          t.h.lerp(_ea, Math.min(1, dt * 1.6)).normalize();
        } else Animal.faireTourner(t, Math.sin(t.t * 0.5 + t.ph) * dt * 0.8);
        Animal.faireAvancer(t, 0.0035 * (1.3 + Math.sin(t.t * 0.4 + t.ph)), dt);
      }
      /* gober un insecte, surtout au crépuscule */
      const nd = t.p.dot(directionDuSoleil);
      if ((t.g -= dt * (nd > -0.05 && nd < 0.3 ? 2 : nd > 0 ? 1 : 0.2)) <= 0 && ecosysteme.si !== 3) {
        t.g = rnd(16, 45);
        lancerParticule(2, t.p.clone().multiplyScalar(eaY(t.p) + 0.02), t.p, 0, 0, 1.3, 0.12, '#fff');
        if (Math.random() < 0.45) t.k = 0;
        if (t.k === 0) contemplation.evenement('gober', t.p);
      }
    }
  }
}
const vieAuFilDeLEau = new VieAuFilDeLEau();
const eaA = 40,
  _ea = new V3(),
  _eb = new V3(),
  _ec = new V3();
function eaReset() {
  Object.assign(ruisseauxVivants, {
    v: 0,
    lv: 0,
    c: null,
    o: null,
    S: [],
    T: [],
    K: [],
    X: [],
    E: [],
    perch: [],
    Q: null,
    eggs: 0,
    n0: 8,
    yr: -1,
    ob: [],
    foot: null,
    spot: null,
    rt: 0,
    jt: 0,
    got: 0,
    wash: 0,
    poly: null,
    dir: null,
    was: 0,
    V: []
  });
  if (typeof eaPd !== 'undefined') {
    eaPd.visible = false;
    for (const m of eaVm) m.visible = false;
  }
}

/* en haut de chaque chute, une petite vasque de gravier : c'est là que les saumons fraient */
function eaVasque(h, top, dn, net) {
  const a = new V3(),
    b = ruV(top, new V3()),
    z = ruV(dn, new V3()),
    q = new V3(),
    r = 0.038;
  q.copy(b).addScaledVector(z.sub(b).normalize(), -0.012).normalize();
  for (let u = 0; u < NU; u++) {
    ruV(u, a);
    const d = a.distanceTo(q) / r;
    if (d > 1 || u === dn || (net.has(u) && h[u] < h[top])) continue;
    const w = d < 0.7 ? 1 : (1 - d) / 0.3;
    h[u] += (h[top] + (u === top ? 0 : 0.0008 + 0.003 * d * d) - h[u]) * w;
  }
}
/* contour de l'étang : on avance depuis le centre jusqu'à la berge */
function eaBord(o) {
  const P = o.poly || (o.poly = new Float32Array(eaA)),
    y = _eb.crossVectors(o.c, o.ax).clone(),
    st = o.r / 14;
  for (let i = 0; i < eaA; i++) {
    const an = (i * TAU) / eaA,
      cx = Math.cos(an),
      cy = Math.sin(an);
    let d = 0;
    for (let k = 1; k <= 16; k++) {
      _ea
        .copy(o.c)
        .addScaledVector(o.ax, cx * k * st)
        .addScaledVector(y, cy * k * st);
      if (o.dir && _ea.sub(o.c).dot(o.dir) > o.dm) break;
      if (o.dir) _ea.add(o.c);
      _ea.normalize();
      const z = Planete.altitude(_ea);
      if (z > o.lv || z < o.lv - (o.f ? 0.011 : 0.035)) break;
      d = k * st;
    }
    P[i] = d + st * 0.5;
  }
  for (let i = 0; i < eaA; i++) P[i] = Math.min(P[i], (P[(i + 1) % eaA] + P[(i + eaA - 1) % eaA]) / 2 + o.r * 0.12);
}
const eaPoly = () => eaBord(ruisseauxVivants);
/* distance à la berge de l'étang, négative dans l'eau */
function eaD(q) {
  if (!ruisseauxVivants.poly || q.dot(ruisseauxVivants.c) < 0.99) return 9;
  const x = q.dot(ruisseauxVivants.ax),
    y = _ec.crossVectors(ruisseauxVivants.c, ruisseauxVivants.ax).dot(q),
    a = ((Math.atan2(y, x) / TAU + 1) % 1) * eaA,
    i = Math.floor(a) % eaA,
    k = a - Math.floor(a);
  return Math.hypot(x, y) - (ruisseauxVivants.poly[i] * (1 - k) + ruisseauxVivants.poly[(i + 1) % eaA] * k);
}
const eaIn = (q, m = 0) => !!ruisseauxVivants.c && eaD(q) < m;
const eaVa2 = q => ruisseauxVivants.V.find(v => v.c.dot(q) > 0.9996),
  eaY = q =>
    eaVa2(q)
      ? R * (1 + eaVa2(q).lv) + 0.01
      : ruisseauxVivants.v > 0.05 && eaIn(q)
        ? R * (1 + ruisseauxVivants.lv) + 0.02
        : Planete.lacEn(q)
          ? ruisseauxVivants.rayon(q)
          : Math.max(R + 0.02, Planete.rayonDuSol(q) + 0.085);

/* --- départ --- */
function eaStart() {
  if (!ruisseaux.on || !relief.on) return;
  const keep = { c: ruisseauxVivants.c, r: ruisseauxVivants.r, h0: ruisseauxVivants.h0, ax: ruisseauxVivants.ax };
  eaReset();
  Object.assign(ruisseauxVivants, keep);
  for (const f of ruisseaux.F.slice(0, 4)) {
    const c = f.top.p.clone().addScaledVector(_ea.copy(f.foot.p).sub(f.top.p).normalize(), -0.012).normalize(),
      v = {
        c,
        r: 0.03,
        ax: Sphere.capAuHasard(c),
        lv: Planete.altitude(f.top.p) + 0.0062,
        f,
        dir: f.foot.p.clone().sub(f.top.p).normalize(),
        dm: 0.016
      };
    eaBord(v);
    eaPond(v, eaVm[ruisseauxVivants.V.length]);
    ruisseauxVivants.V.push(v);
  }
  if (ruisseauxVivants.c) {
    let b = null;
    for (const o of ruisseaux.P) {
      const d = o.p.distanceTo(ruisseauxVivants.c) / ruisseauxVivants.r;
      if (d < 0.86 || d > 1.12 || o.d.dot(_ea.copy(o.p).sub(ruisseauxVivants.c)) < 0 || o.lac) continue;
      if (
        !b ||
        o.r.area > b.r.area * 1.2 ||
        (o.r === b.r && Math.abs(d - 0.98) < Math.abs(b.p.distanceTo(ruisseauxVivants.c) / ruisseauxVivants.r - 0.98))
      )
        b = o;
    }
    ruisseauxVivants.o = b;
    if (b) {
      ruisseauxVivants.dir = b.p.clone().sub(ruisseauxVivants.c).normalize();
      ruisseauxVivants.dm = b.p.distanceTo(ruisseauxVivants.c) - 0.002;
    }
  }
  for (const g of [lesBarrages.lodgeG, lesBarrages.damG]) if (g) scene.remove(g);
  Object.assign(lesBarrages, {
    site: null,
    w: null,
    pc: null,
    prog: 0,
    done: false,
    boost: 0,
    repT: 90,
    flee: 0,
    lodgeG: null,
    damG: null,
    tip: 1,
    noTreeT: 1
  });
  castors.length = 0;
  if (ruisseauxVivants.o) {
    const up = ruisseauxVivants.c
      .clone()
      .addScaledVector(_ea.crossVectors(ruisseauxVivants.c, ruisseauxVivants.dir).normalize(), ruisseauxVivants.r * 0.72)
      .addScaledVector(ruisseauxVivants.dir, -ruisseauxVivants.r * 0.1)
      .normalize();
    lesBarrages.castors({ p: ruisseauxVivants.o.p.clone(), w: ruisseauxVivants.c.clone(), pc: ruisseauxVivants.c.clone() }, 0.12, 3);
    lesBarrages.lodge = up;
    place(lesBarrages.lodgeG, up, -0.03);
    lesBarrages.lodgeG.scale.setScalar(0.85);
    {
      const g = lesBarrages.damG,
        m = Forme.contour(new THREE.Mesh(eaDam, Forme.matiere(1)), 1.04);
      g.clear();
      g.add(m);
      g.position.copy(ruisseauxVivants.o.p).multiplyScalar(R * (1 + ruisseauxVivants.h0) - 0.1);
    }
    lesBarrages.w = Sphere.decaler(up, 0.014, 1, new V3());
    for (const b of castors) b.p.copy(Sphere.decaler(up, 0.02, b.id * 2, new V3()));
    eaPoly();
  }
  eaRoute();
  eaTruites();
  eaPerches();
  eaBouc();
}
/* le chemin des saumons : de la mer jusqu'au-dessus de la cascade la plus proche de l'ours */
function eaRoute() {
  const b = betes.bears[0],
    F = ruisseaux.F.slice().sort((x, y) => (b ? x.p.distanceTo(b.hc) - y.p.distanceTo(b.hc) : 0))[0],
    r0 = F ? F.r : ruisseaux.R.filter(r => !r.dn).sort((x, y) => y.P.length - x.P.length)[0];
  if (!r0) return;
  const C = [];
  for (let r = r0; r && C.length < 40; r = r.dn) C.unshift(r);
  const Q = [];
  for (const r of C) {
    const e = r === r0 ? (F ? Math.max(0, F.top.i - 12) : 0) : 0;
    for (let i = r.P.length - 1; i >= e; i--) Q.push(r.P[i]);
  }
  ruisseauxVivants.Q = Q;
  ruisseauxVivants.F = F || null;
  ruisseauxVivants.ob = [];
  if (F) {
    const i0 = Q.indexOf(F.foot),
      i1 = Q.indexOf(F.top);
    if (i0 >= 0 && i1 > i0) ruisseauxVivants.ob.push({ a: i0, b: i1, k: 'chute' });
  }
  if (ruisseauxVivants.o) {
    const i = Q.indexOf(ruisseauxVivants.o);
    if (i > 3) ruisseauxVivants.ob.push({ a: i - 2, b: i + 2, k: 'barrage' });
  }
  ruisseauxVivants.ob.sort((x, y) => x.a - y.a);
  ruisseauxVivants.foot = F ? F.foot : Q[Q.length >> 1];
  /* un poste de pêche que l'ours peut atteindre à pied */
  if (b) {
    const S = eaBfs(Q[Math.max(4, Q.indexOf(ruisseauxVivants.foot)) >> 1].p),
      q = new V3(),
      V = [],
      big = S.reduce((n, x) => n + (x >= 0), 0) > 400;
    const f0 = Math.max(4, Q.indexOf(ruisseauxVivants.foot));
    for (let i = f0; i > Math.max(3, f0 - 60) && !ruisseauxVivants.spot; i--) {
      const o = Q[i];
      if (o.lac) continue;
      for (let k = 0; k < 14; k++) {
        randQ(o, k, q);
        if (
          (S[ruN(q)] >= 0 || !big) &&
          !Planete.estTropRaide(q) &&
          Planete.altitude(q) > 0.006 &&
          !Sphere.plusProche(rochers, q, 0.04, t => !t.dead) &&
          !relief.S.some(t => t.p.dot(q) > Math.cos(0.018))
        ) {
          ruisseauxVivants.spot = { p: q.clone(), i, o };
          ruisseauxVivants.nx = eaBfs(q);
          break;
        }
      }
    }
    /* l'ours habite près de sa rivière */
    if (ruisseauxVivants.spot) {
      for (let u = 0; u < NU; u += 3)
        if (ruisseauxVivants.nx[u] >= 0) {
          ruV(u, q);
          const d = q.distanceTo(ruisseauxVivants.spot.p);
          if (d < 0.5 && Planete.convientAuxCerfs(q)) V.push([Math.abs(d - 0.3) + rnd(0, 0.05), u]);
        }
      V.sort((x, y) => x[0] - y[0]);
      if (V.length) {
        ruV(V[0][1], b.p);
        b.hc = b.p.clone();
        b.vp = null;
        b.tg = null;
        b.st = 'walk';
      }
      ruisseauxVivants.hx = eaBfs(b.hc);
    }
  }
}
/* tous les chemins à pied vers un point : chaque case connaît la suivante */
function eaBfs(p) {
  const S = new Int32Array(NU).fill(-1),
    q = _eb,
    u0 = ruN(p),
    F = [u0];
  S[u0] = u0;
  for (let k = 0; k < F.length; k++) {
    const u = F[k];
    for (let n = 0; n < 6; n++) {
      const j = mtNb[u * 6 + n];
      if (j < 0 || S[j] >= 0) continue;
      ruV(j, q);
      const h = relief.h[j];
      if (h < -0.01 || (h > 0.03 && (h > 0.23 || relief.sl[j] > 0.8)) || Planete.lacEn(q) || Planete.estPolaire(q) || Planete.estDesert(q))
        continue;
      S[j] = u;
      F.push(j);
    }
  }
  return S;
}

const randQ = (o, k, q) =>
  q
    .copy(o.p)
    .addScaledVector(o.n, (k % 2 ? 1 : -1) * (o.w0 / R + 0.015 + 0.003 * (k >> 1)))
    .normalize();
const eaMonte = () =>
  !!ruisseauxVivants.spot && ruisseauxVivants.S.some(x => !x.fry && x.st !== 'fraie' && x.s < ruisseauxVivants.spot.i + 14);
/* --- saumons et alevins --- */
function eaSaumon(fry) {
  const x = new Saumon({
    s: 0,
    fry,
    st: 'mer',
    d: fry ? 0 : rnd(4, 85),
    lat: rnd(-0.5, 0.5),
    ph: rnd(0, 9),
    p: new V3(),
    h: new V3(1, 0, 0),
    n: 0,
    t: 0,
    k: 0,
    y: R
  });
  if (fry) {
    x.s = ruisseauxVivants.Q.length - 1 - rnd(0, 8);
    x.st = 'nage';
    x.t0 = rnd(0, 1);
  }
  ruisseauxVivants.S.push(x);
  eaPos(x);
  return x;
}
function eaPos(x) {
  const Q = ruisseauxVivants.Q,
    i = clamp(Math.floor(x.s), 0, Q.length - 2),
    k = clamp(x.s - i, 0, 1),
    a = Q[i],
    b = Q[i + 1];
  x.p
    .copy(a.p)
    .lerp(b.p, k)
    .addScaledVector(a.n, x.lat * (a.lac ? 0.012 : ((a.w || a.w0) / R) * 0.6))
    .normalize();
  _ea.copy(b.p).sub(a.p);
  if (x.fry) _ea.negate();
  _ea.addScaledVector(x.p, -x.p.dot(_ea));
  if (_ea.lengthSq() > 1e-12) x.h.lerp(_ea.normalize(), 0.25).normalize();
  x.y = i < 3 && Planete.altitude(x.p) < 0 ? R + 0.02 : eaY(x.p);
}

/* --- l'ours à la cascade --- */

/* --- truites --- */
function eaTruites() {
  for (const l of ruisseaux.L) for (let i = 0; i < 3; i++) ruisseauxVivants.T.push(eaT({ l }));
  const C = ruisseaux.P.filter(o => !o.lac && o.s < 0.2 && o.i > 8 && o.i < o.r.P.length - 14 && o.w0 > 0.1);
  for (let i = 0; i < (SUR_TELEPHONE ? 4 : 7) && C.length; i++) ruisseauxVivants.T.push(eaT({ o: pick(C) }));
  for (let i = 0; i < 3 && ruisseauxVivants.o; i++) ruisseauxVivants.T.push(eaT({ e: 1 }));
}
function eaT(t) {
  return Object.assign(
    {
      p: (t.l ? t.l.c : t.o ? t.o.p : ruisseauxVivants.c).clone(),
      h: Sphere.capAuHasard(t.l ? t.l.c : t.o ? t.o.p : ruisseauxVivants.c),
      t: rnd(0, 9),
      ph: rnd(0, 9),
      k: -1,
      g: rnd(6, 30),
      sc: rnd(0.75, 1.05),
      lat: rnd(-0.4, 0.4),
      v: 0.004,
      y: R
    },
    t
  );
}

/* --- martins-pêcheurs --- */
function eaPerches() {
  const ok = q =>
    Planete.altitude(q) > 0.004 &&
    Planete.distanceAuRuisseau(q) > 0.002 &&
    Planete.distanceAuRuisseau(q) < 0.02 &&
    !Planete.lacEn(q, 0.002) &&
    !Sphere.plusProche(arbres, q, 0.018, t => !t.dead) &&
    !Sphere.plusProche(rochers, q, 0.03, t => !t.dead);
  const add = (c, r, w) => {
    const q =
      Sphere.autourDe(c, r, ok, 60) ||
      Sphere.autourDe(
        c,
        r,
        q => Planete.altitude(q) > 0.004 && !Planete.estMouille(q, 0.002) && !Sphere.plusProche(arbres, q, 0.018, t => !t.dead),
        60
      );
    if (q && !ruisseauxVivants.perch.some(o => o.p.dot(q) > Math.cos(0.05))) {
      const h = _ea
        .copy(w || c)
        .addScaledVector(q, -q.dot(w || c))
        .normalize()
        .clone();
      ruisseauxVivants.perch.push({ p: q, w: (w || c).clone(), h });
    }
  };
  if (ruisseauxVivants.c && ruisseauxVivants.o) {
    add(ruisseauxVivants.c, ruisseauxVivants.r * 1.35, ruisseauxVivants.c);
    ruisseauxVivants.perch.forEach(o => {
      o.e = 1;
    });
  }
  for (const l of ruisseaux.L)
    for (let i = 0; i < 2; i++) {
      const w = Sphere.decaler(l.c, l.r * 0.5, rnd(0, TAU), new V3());
      add(Sphere.decaler(l.c, l.r * 1.05, rnd(0, TAU), new V3()), 0.02, w);
    }
  const C = ruisseaux.P.filter(o => !o.lac && o.s < 0.25 && o.i > 6 && o.i < o.r.P.length - 8 && o.w0 > 0.1);
  for (let i = 0; i < 6 && C.length; i++) {
    const o = pick(C);
    add(o.p, 0.03, o.p);
  }
  const n = Math.min(2, ruisseauxVivants.perch.length >> 1);
  for (let i = 0; i < n; i++) {
    const o = ruisseauxVivants.perch[i * 2];
    ruisseauxVivants.K.push(
      new MartinPecheur({ o, p: o.p.clone(), h: o.h.clone(), y: 0, st: 'perch', t: rnd(4, 9), ph: rnd(0, 9), f: 0, id: i })
    );
  }
}
const EAP = 0.62,
  eaTop = o => Planete.rayonDuSol(o.p) + EAP;
function eaMar(dt) {
  for (const k of ruisseauxVivants.K) {
    k.t -= dt;
    const nt = Horloge.faitNuit(k.p);
    if (k.st === 'perch') {
      k.p.copy(k.o.p).addScaledVector(k.o.h, 0.012).normalize();
      k.y = eaTop(k.o) + 0.045;
      k.h.lerp(k.o.h, Math.min(1, dt * 4)).normalize();
      if (k.eat > 0) {
        k.eat -= dt;
        if (k.eat <= 0) k.f = 0;
        continue;
      }
      if (nt) continue;
      const th = Sphere.plusProcheParmi([...betes.bears, ...betes.wolves, ...betes.foxes, ...contemplation.walkers], k.p, 0.035);
      if (k.t <= 0 || th) {
        const dry = (k.o.e && ruisseauxVivants.v < 1.5) || ruisseaux.ice > 0.6;
        if (!th && !dry && Math.random() < 0.62) {
          const f = Sphere.plusProche(ruisseauxVivants.T, k.o.p, 0.07, t => !t.hid && t.k < 0);
          k.st = 'dive';
          k.d = 0;
          k.c = f ? f.p.clone() : k.o.w.clone();
          if (k.c.distanceTo(k.p) > 0.075)
            k.c
              .copy(k.p)
              .lerp(k.c, 0.06 / k.c.distanceTo(k.p))
              .normalize();
          k.a = k.p.clone();
          k.ya = k.y;
          k.ok = Math.random() < 0.55;
        } else {
          const L = ruisseauxVivants.perch.filter(
            o => o !== k.o && !ruisseauxVivants.K.some(x => x !== k && x.o === o) && !(o.e && ruisseauxVivants.v < 1.5)
          );
          if (L.length) {
            L.sort((a, b) => a.p.distanceTo(k.p) - b.p.distanceTo(k.p));
            k.o = L[Math.min(L.length - 1, (Math.random() * 3) | 0)];
            k.st = 'fly';
            k.a = k.p.clone();
            k.ya = k.y;
            k.d = 0;
            k.L = Math.max(0.02, Sphere.distance(k.a, k.o.p));
            Sons.bruit('martin', k.p);
          } else k.t = 5;
        }
      }
    } else if (k.st === 'fly') {
      k.d = Math.min(1, k.d + (dt * 0.085) / k.L);
      const e = k.d * k.d * (3 - 2 * k.d);
      _ea.copy(k.p);
      k.p.copy(k.a).lerp(k.o.p, e).normalize();
      _eb.copy(k.p).sub(_ea);
      _eb.addScaledVector(k.p, -k.p.dot(_eb));
      if (_eb.lengthSq() > 1e-14) k.h.lerp(_eb.normalize(), Math.min(1, dt * 8)).normalize();
      const y = lerp(k.ya, eaTop(k.o) + 0.045, e);
      k.y = Math.max(y - 0.25 * Math.sin(Math.PI * e), Math.max(R, Planete.rayonDuSol(k.p)) + 0.28);
      if (k.d >= 1) {
        k.st = 'perch';
        k.t = rnd(6, 15);
        if (k.f) k.eat = 4;
      }
    } else if (k.st === 'dive') {
      k.d += dt / 1.7;
      const d = Math.min(1, k.d),
        yw = Math.max(R, eaY(k.c));
      if (d < 0.32) {
        const e = (d / 0.32) ** 1.6;
        k.p.copy(k.a).lerp(k.c, e).normalize();
        k.y = lerp(k.ya, yw, e);
        k.pit = 1.1;
      } else if (d < 0.45) {
        k.pit = 0;
        k.y = yw - 0.1;
        if (!k.spl) {
          k.spl = 1;
          lancerGerbe(0, k.c, ['#ffffff', '#bfe8ff'], 7, 0.45, 1.5, 0.6, 0.04, 3);
          lancerParticule(2, k.c.clone().multiplyScalar(yw + 0.02), k.c, 0, 0, 1.2, 0.16, '#fff');
          Sons.bruit('splash', k.c);
          if (k.ok) {
            k.f = 1;
            ruisseauxVivants.kf = (ruisseauxVivants.kf || 0) + 1;
          }
          contemplation.evenement('plongeon', k.c);
          Carnet.remarquer('plongeon', k.c);
        }
      } else {
        const e = (d - 0.45) / 0.55,
          q = e * e * (3 - 2 * e);
        k.p.copy(k.c).lerp(k.a, q).normalize();
        k.y = lerp(yw, k.ya, q) + 0.12 * Math.sin(Math.PI * q);
        k.pit = -0.5 * (1 - q);
      }
      _ea.copy(d < 0.45 ? k.c : k.a).sub(d < 0.45 ? k.a : k.c);
      _ea.addScaledVector(k.p, -k.p.dot(_ea));
      if (_ea.lengthSq() > 1e-12) k.h.lerp(_ea.normalize(), Math.min(1, dt * 10)).normalize();
      if (d >= 1) {
        k.st = 'perch';
        k.spl = 0;
        k.t = rnd(9, 20);
        k.pit = 0;
        if (k.f) k.eat = 4.5;
      }
    }
  }
}
/* --- bouquetins --- */
const eaRoc = q => {
  const h = Planete.altitude(q);
  return h > 0.085 && h < 0.37 && Planete.pente(q) < 2.3 && !Planete.estMouille(q, 0.008);
};
function eaBouc() {
  const m = relief.L.filter(m => m.top).sort((a, b) => b.h - a.h)[0];
  if (!m) return;
  ruisseauxVivants.m = m;
  for (let i = 0; i < 6; i++) {
    const mom = i > 3 ? ruisseauxVivants.X[i - 2] : null;
    let q = null;
    for (let k = 0; k < 400 && !q; k++) {
      const c = Sphere.decaler(m.top, rnd(0.02, 0.16), rnd(0, TAU), new V3());
      if (
        eaRoc(c) &&
        Planete.altitude(c) > 0.13 &&
        !ruisseauxVivants.X.some(x => x.p.dot(c) > Math.cos(0.035)) &&
        !relief.S.some(t => t.p.dot(c) > Math.cos(0.016))
      )
        q = c;
    }
    if (q)
      ruisseauxVivants.X.push(
        new Bouquetin({
          p: q,
          vp: q.clone(),
          head: Sphere.capAuHasard(q),
          st: 'look',
          t: rnd(1, 6),
          sc: mom ? 0.5 : i < 2 ? 1 : 0.84,
          m: i < 2,
          mom,
          id: i,
          ph: rnd(0, 9),
          k: -1,
          y: Planete.rayonDuSol(q),
          up: 0,
          pit: 0
        })
      );
  }
  ruisseauxVivants.cT = rnd(25, 60);
}
function eaHop(x, g, far) {
  let b = null,
    bs = 9;
  const d0 = x.p.distanceTo(g);
  for (let i = 0; i < 16; i++) {
    const c = Sphere.decaler(x.p, rnd(0.011, far ? 0.034 : 0.022), rnd(0, TAU), new V3());
    if (!eaRoc(c)) continue;
    if (ruisseauxVivants.X.some(o => o !== x && (o.q || o.p).dot(c) > Math.cos(0.026 * (0.5 + (0.5 * Math.min(o.sc, x.sc)) / 0.84))))
      continue;
    if (relief.S.some(t => t.p.dot(c) > Math.cos(0.013)) || relief.B.some(t => t.p.dot(c) > Math.cos(0.017))) continue;
    const s = c.distanceTo(g) + 0.1 * Math.max(0, Planete.pente(c) - 1.2) * 0.1;
    if (s < bs) {
      bs = s;
      b = c;
    }
  }
  if (!b || bs > d0 + 0.012) return false;
  x.q = b;
  x.a = x.p.clone();
  x.k = 0;
  x.ya = Planete.rayonDuSol(x.p);
  x.yb = Planete.rayonDuSol(b);
  x.T = 0.3 + 6 * x.a.distanceTo(b) + 0.12 * Math.abs(x.yb - x.ya);
  return true;
}
function eaIbx(dt) {
  const L = ruisseauxVivants.X;
  if (!L.length) return;
  const m = ruisseauxVivants.m,
    D = ruisseauxVivants.duel;
  if (!D && (ruisseauxVivants.cT -= dt) <= 0) {
    ruisseauxVivants.cT = rnd(50, 110);
    const [a, b] = L;
    if (
      (ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.5)) &&
      a &&
      b &&
      b.m &&
      !Horloge.faitNuit(a.p) &&
      a.p.distanceTo(b.p) < 0.3
    ) {
      ruisseauxVivants.duel = { a, b, n: 0, st: 'go', t: 0, c: a.p.clone() };
    }
  }
  if (D) {
    D.t += dt;
    const { a, b } = D;
    if (D.st === 'go') {
      if (a.k < 0 && b.k < 0 && a.p.distanceTo(b.p) < 0.052) {
        D.st = 'face';
        D.t = 0;
      } else if (D.t > 45) ruisseauxVivants.duel = null;
    } else {
      for (const [x, y] of [
        [a, b],
        [b, a]
      ]) {
        _ea.copy(y.p).addScaledVector(x.p, -x.p.dot(y.p)).normalize();
        x.head.lerp(_ea, Math.min(1, dt * 5)).normalize();
        const w = D.t < 1.1 ? 0 : D.t < 2 ? (D.t - 1.1) / 0.9 : D.t < 2.25 ? 1 - (D.t - 2) / 0.25 : 0;
        x.up = w;
        x.ram = D.t > 1.9 && D.t < 2.5 ? Math.sin(((D.t - 1.9) / 0.6) * Math.PI) : 0;
      }
      if (D.t > 2.2 && !D.c1) {
        D.c1 = 1;
        Sons.bruit('corne', a.p);
        contemplation.evenement('cornes', a.p);
        Carnet.remarquer('cornes', a.p);
        ruisseauxVivants.nc = (ruisseauxVivants.nc || 0) + 1;
        _ea.copy(a.p).add(b.p).normalize();
        lancerGerbe(0, _ea, ['#d8cfc4', '#ffffff'], 4, 0.3, 1, 0.6, 0.035, 2);
      }
      if (D.t > 3.2) {
        D.t = 0;
        D.c1 = 0;
        if (++D.n >= 4) {
          a.up = b.up = a.ram = b.ram = 0;
          b.st = 'go';
          b.g = null;
          a.st = 'look';
          a.t = 6;
          ruisseauxVivants.duel = null;
        }
      }
    }
  }
  for (const x of L) {
    if (x.gl && x.k < 0 && glissadeDuMatin.avancer(x, dt)) continue;
    x.moving = x.k >= 0;
    if (x.k >= 0) {
      x.k += dt / x.T;
      const k = Math.min(1, x.k);
      x.p.copy(x.a).lerp(x.q, k).normalize();
      x.y = lerp(x.ya, x.yb, k) + (0.1 + 3.2 * x.a.distanceTo(x.q)) * Math.sin(Math.PI * k);
      x.pit = clamp(-Math.atan2(x.yb - x.ya, Math.max(0.02, x.a.distanceTo(x.q) * R)), -0.8, 0.8) * 0.7 - 0.3 * Math.cos(Math.PI * k);
      _ea.copy(x.q).sub(x.a);
      _ea.addScaledVector(x.p, -x.p.dot(_ea));
      if (_ea.lengthSq() > 1e-12) x.head.lerp(_ea.normalize(), Math.min(1, dt * 14)).normalize();
      if (k >= 1) {
        x.k = -1;
        x.p.copy(x.q);
        x.q = null;
        x.w = Math.random() < 0.3 ? rnd(0.25, 0.9) : 0.04;
        x.pit = 0;
        if (x.yb - x.ya > 0.12 && Math.random() < 0.25) lancerGerbe(0, x.p, ['#b8aca2'], 2, 0.2, 0.7, 0.5, 0.03, 3);
      }
      continue;
    }
    x.y = Planete.rayonDuSol(x.p);
    x.pit *= 0.9;
    if (D && D.st !== 'go' && (x === D.a || x === D.b)) continue;
    if (!(D && (x === D.a || x === D.b))) x.up = Math.max(0, x.up - dt * 2);
    if ((x.w = (x.w || 0) - dt) > 0) continue;
    const nd = x.p.dot(directionDuSoleil),
      th = Sphere.plusProcheParmi([...betes.wolves, ...betes.bears.filter(b => b.st !== 'sleep')], x.p, 0.09);
    if (D && D.st === 'go' && (x === D.a || x === D.b)) {
      const o = x === D.a ? D.b : D.a;
      if (x.p.distanceTo(o.p) > 0.05 && !eaHop(x, o.p, 1)) x.w = 0.4;
      continue;
    }
    if (Horloge.faitNuit(x.p)) {
      x.st = 'rest';
      continue;
    }
    if (x.st === 'rest') {
      x.st = 'look';
      x.t = rnd(1, 4);
    }
    if (th && x.st !== 'fuite') {
      x.st = 'fuite';
      x.g = m.top;
      x.gn = 0;
    }
    if (x.mom && x.st !== 'fuite') {
      if (x.p.distanceTo(x.mom.p) > 0.06) {
        if (!eaHop(x, x.mom.p, 1)) x.w = 0.4;
      } else if ((x.t -= dt) <= 0) {
        x.t = rnd(1.5, 5);
        x.st = pick(['graze', 'look', 'look']);
        if (Math.random() < 0.55) eaHop(x, Sphere.decaler(x.mom.p, 0.035, rnd(0, TAU), _ec), 0);
      }
      continue;
    }
    if (x.st === 'go' || x.st === 'fuite') {
      if (!x.g) {
        const lo = nd < 0.35 || ecosysteme.si === 3;
        x.lo = lo;
        for (let i = 0; i < 40 && !x.g; i++) {
          const c = Sphere.decaler(m.top, lo ? rnd(0.1, 0.24) : rnd(0.01, 0.12), rnd(0, TAU), new V3()),
            h = Planete.altitude(c);
          if (eaRoc(c) && (lo ? h > 0.09 && h < 0.19 && Planete.pente(c) < 1 : h > m.h * 0.6)) x.g = c;
        }
        x.gn = 0;
        if (!x.g) x.g = m.top.clone();
      }
      if (x.p.distanceTo(x.g) < 0.03 || (!eaHop(x, x.g, 1) && ++x.gn > 6)) {
        if (Planete.altitude(x.p) > m.h * 0.82 && !x.lo)
          (ruisseauxVivants.cg || 0) < T && ((ruisseauxVivants.cg = T + 60), contemplation.evenement('cimes', x.p));
        x.g = null;
        x.st = x.lo && x.st !== 'fuite' ? 'graze' : 'look';
        x.t = rnd(9, 22);
      }
      continue;
    }
    if ((x.t -= dt) <= 0) {
      if (Math.random() < 0.35) {
        x.st = 'go';
        x.g = null;
      } else {
        x.st = x.st === 'graze' || Planete.pente(x.p) > 1.1 ? 'look' : 'graze';
        x.t = rnd(5, 13);
        if (Math.random() < 0.5) eaHop(x, Sphere.decaler(x.p, 0.02, rnd(0, TAU), _ec), 0);
      }
    }
  }
}
/* --- castors --- */

function eaCast(dt) {
  if (!ruisseauxVivants.o || !lesBarrages.site) return;
  const S = lesBarrages,
    r = ruisseauxVivants.o.r;
  if (S.done && !ruisseauxVivants.was) {
    ruisseauxVivants.was = 1;
    ruisseauxVivants.dN = (ruisseauxVivants.dN || 0) + 1;
    contemplation.evenement('barrage', ruisseauxVivants.c);
    Carnet.remarquer('barrage', ruisseauxVivants.c);
  }
  if (!S.done) ruisseauxVivants.was = 0;
  for (const a of castors)
    for (const b of castors)
      if (b !== a && !b.cz && a.p.distanceTo(b.p) < 0.026) {
        _ea.copy(a.p).sub(b.p);
        if (_ea.lengthSq() < 1e-10) _ea.copy(Sphere.capAuHasard(a.p));
        _eb
          .copy(a.p)
          .addScaledVector(_ea.normalize(), 0.012 * dt)
          .normalize();
        if (Planete.altitude(_eb) < 0.1) a.p.copy(_eb);
      }
  /* une très grosse crue l'emporte */
  if (r.k > 2.3 && S.prog > 0.5) {
    if ((ruisseauxVivants.wash += dt * (r.k - 2.2)) > 7) {
      ruisseauxVivants.wash = 0;
      const w = ruisseauxVivants.v;
      S.prog = 0.22;
      S.done = false;
      ruisseauxVivants.v = w * 0.25;
      r.V += w * 0.75;
      ruisseauxVivants.bN = (ruisseauxVivants.bN || 0) + 1;
      for (let i = 0; i < 7; i++)
        ruBoat(r, Math.min(ruisseauxVivants.o.i + 1, r.P.length - 3), { c: pick(['#8b5a2b', '#a06a35', '#7a4e25']), sz: rnd(1.6, 2.6) });
      for (let i = 0; i < 3; i++) lancerGerbe(0, ruisseauxVivants.o.p, ['#6cc8ff', '#ffffff', '#8b5a2b'], 10, 1.1, 1.8, 1.2, 0.06, 2.5);
      Sons.bruit('debacle', ruisseauxVivants.o.p);
      contemplation.evenement('rupture', ruisseauxVivants.o.p);
      Carnet.remarquer('rupture', ruisseauxVivants.o.p);
    }
  } else ruisseauxVivants.wash = Math.max(0, ruisseauxVivants.wash - dt * 0.3);
}
function eaSim(dt) {
  if (!ruisseaux.on || !relief.on || !eauDuMonde.on) return;
  if (ruisseauxVivants.o && (ruisseauxVivants.ft = (ruisseauxVivants.ft || 0) - dt) <= 0) {
    ruisseauxVivants.ft = 0.5;
    eaPoly();
    ruisseauxVivants.nd = 1;
  }
  vieAuFilDeLEau.saluer(dt);
  vieAuFilDeLEau.vivreTruites(dt);
  eaMar(dt);
  eaIbx(dt);
  eaCast(dt);
}
/* --- rendu --- */
const eaFish = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 0.55, 0.85, 2.1)],
    [Forme.sphere(0.036, 8, 6), '#a9b59a', Forme.placeSimple(0, 0, 0.085, 0.62, 0.85, 1.3)],
    [Forme.boite(0.01, 0.085, 0.05), '#e6e6e6', Forme.placeSimple(0, 0.002, -0.125)],
    [Forme.boite(0.008, 0.04, 0.05), '#dddddd', Forme.placeSimple(0, 0.05, -0.005, 1, 1, 1, -0.4)],
    [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(0.022, 0.012, 0.105)],
    [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(-0.022, 0.012, 0.105)]
  ]),
  48,
  0.009
);
const eaAl = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.05, 7, 5), '#dbe6ee', Forme.placeSimple(0, 0, 0, 0.5, 0.7, 2.1)],
    [Forme.boite(0.01, 0.07, 0.05), '#9fb4c2', Forme.placeSimple(0, 0, -0.12)],
    [Forme.sphere(0.014, 5, 4), '#1b2430', Forme.placeSimple(0.018, 0.012, 0.07)],
    [Forme.sphere(0.014, 5, 4), '#1b2430', Forme.placeSimple(-0.018, 0.012, 0.07)]
  ]),
  16
);
const eaEgg = Forme.enNombre(Forme.assembler([[Forme.sphere(0.022, 6, 5), '#ff9a3c', Forme.placeSimple(0, 0, 0)]]), 32);
const eaStk = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.016, 0.026, 0.66, 6), '#7a5836', Forme.placeSimple(0, 0.3, 0, 1, 1, 1, 0.06)],
    [Forme.cylindre(0.01, 0.015, 0.26, 5), '#8a6642', Forme.placeSimple(0, 0.6, 0.1, 1, 1, 1, 1.35)],
    [Forme.cylindre(0.007, 0.01, 0.16, 5), '#8a6642', Forme.placeSimple(0, 0.45, -0.06, 1, 1, 1, -0.9)]
  ]),
  16,
  0.01
);
const eaKB = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.042, 9, 7), '#ef8a35', Forme.placeSimple(0, 0, 0, 0.85, 1, 1.15)],
    [Forme.sphere(0.043, 9, 7), '#1f86d8', Forme.placeSimple(0, 0.013, -0.01, 0.84, 0.95, 1.15)],
    [Forme.sphere(0.036, 9, 7), '#1b78c8', Forme.placeSimple(0, 0.05, 0.035)],
    [Forme.sphere(0.014, 6, 5), '#ffffff', Forme.placeSimple(0.026, 0.042, 0.04)],
    [Forme.sphere(0.014, 6, 5), '#ffffff', Forme.placeSimple(-0.026, 0.042, 0.04)],
    [Forme.cone(0.011, 0.085, 6), '#2a2a33', Forme.placeSimple(0, 0.046, 0.105, 1, 1, 1, Math.PI / 2)],
    [Forme.boite(0.022, 0.008, 0.05), '#1664ad', Forme.placeSimple(0, -0.005, -0.065)],
    [Forme.sphere(0.007, 5, 4), '#111111', Forme.placeSimple(0.024, 0.06, 0.058)],
    [Forme.sphere(0.007, 5, 4), '#111111', Forme.placeSimple(-0.024, 0.06, 0.058)]
  ]),
  3,
  0.008
);
const eaKL = Forme.enNombre(Forme.assembler([[Forme.boite(0.11, 0.008, 0.055), '#22a0e6', Forme.placeSimple(0.06, 0, 0)]]), 3),
  eaKR = Forme.enNombre(Forme.assembler([[Forme.boite(0.11, 0.008, 0.055), '#22a0e6', Forme.placeSimple(-0.06, 0, 0)]]), 3);
const eaDam = Forme.assembler([
  [Forme.sphere(0.1, 10, 6), '#6a4a30', Forme.placeSimple(0, 0.02, 0, 4.6, 1.5, 1.1)],
  ...Array.from({ length: 16 }, (_, i) => {
    const x = -0.38 + 0.0507 * i;
    return [
      Forme.cylindre(0.013, 0.019, 0.22 + 0.06 * Math.sin(i * 2.4), 5),
      ['#a06a35', '#8b5a2b', '#7a4e25', '#b98048'][i % 4],
      Forme.placeSimple(
        x,
        0.07 + 0.025 * Math.sin(i * 1.7),
        0.035 * Math.sin(i * 4.1),
        1,
        1,
        1,
        (i % 2 ? 1 : -1) * (0.75 + 0.3 * Math.sin(i * 3))
      )
    ];
  }),
  [Forme.boite(0.86, 0.045, 0.05), '#8b5a2b', Forme.placeSimple(0, 0.15, -0.03)],
  [Forme.boite(0.74, 0.045, 0.05), '#a06a35', Forme.placeSimple(0.03, 0.16, 0.04)],
  [Forme.boite(0.6, 0.04, 0.045), '#7a4e25', Forme.placeSimple(-0.04, 0.2, 0)],
  [Forme.sphere(0.035, 6, 5), '#56b546', Forme.placeSimple(0.2, 0.19, 0.04)],
  [Forme.sphere(0.03, 6, 5), '#56b546', Forme.placeSimple(-0.28, 0.18, -0.03)]
]);
const EAR = '#9a7a5c',
  EAH = '#6b5a48',
  eaCorne = sx =>
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => {
      const i = j / 2;
      const a = 0.35 + i * 0.42;
      return [
        Forme.sphere(0.021 - i * 0.0028, 6, 5),
        j % 2 ? '#544636' : EAH,
        Forme.placeSimple(
          sx * (0.026 + i * 0.009),
          0.5 + 0.075 * Math.sin(a) + 0.012 * i,
          0.155 - 0.085 * (1 - Math.cos(a)) - i * 0.012,
          1,
          1.45,
          1.45
        )
      ];
    });
const eaIbM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.105, 10, 8), EAR, Forme.placeSimple(0, 0.27, 0, 0.8, 0.9, 1.5)],
    [Forme.sphere(0.085, 8, 6), '#e9dcc8', Forme.placeSimple(0, 0.235, 0, 0.78, 0.7, 1.4)],
    [Forme.cylindre(0.045, 0.062, 0.17, 7), EAR, Forme.placeSimple(0, 0.37, 0.13, 1, 1, 1, 0.5)],
    [Forme.sphere(0.05, 8, 6), EAR, Forme.placeSimple(0, 0.455, 0.185, 0.85, 0.9, 1.3)],
    [Forme.sphere(0.03, 7, 5), '#c9b294', Forme.placeSimple(0, 0.435, 0.24, 0.9, 0.85, 1)],
    [Forme.cone(0.018, 0.065, 5), '#5d4a38', Forme.placeSimple(0, 0.39, 0.222, 1, 1, 1, Math.PI)],
    [
      Forme.cone(0.0165, 0.07, 5),
      EAR,
      Forme.placeSimple(0.068, 0.462, 0.165)
        .multiply(new THREE.Matrix4().makeRotationZ(-1.45))
        .multiply(new THREE.Matrix4().makeScale(1, 1.05, 0.6))
    ],
    [
      Forme.cone(0.0165, 0.07, 5),
      EAR,
      Forme.placeSimple(-0.068, 0.462, 0.165)
        .multiply(new THREE.Matrix4().makeRotationZ(1.45))
        .multiply(new THREE.Matrix4().makeScale(1, 1.05, 0.6))
    ],
    [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(0.036, 0.468, 0.212)],
    [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(-0.036, 0.468, 0.212)],
    ...eaCorne(1),
    ...eaCorne(-1),
    ...legs4(0.019, 0.2, 0.05, 0.11, '#6e563f'),
    [Forme.cone(0.016, 0.05, 5), '#4a3a2c', Forme.placeSimple(0, 0.33, -0.16, 1, 1, 1, -0.7)]
  ]),
  7,
  0.012
);
rigUp(eaIbM, 'BBNHHHPPHH' + 'H'.repeat(18) + 'LLLLT', {
  n: [0.32, 0.11],
  h: [0.44, 0.17],
  hip: 0.2,
  t: [0.33, -0.15],
  tl: 0.05,
  k: 0.42,
  l: 0.1
});
const [eaPd, ...eaVm] = [0, 1, 2, 3, 4].map(() => {
  const g = new THREE.BufferGeometry(),
    n = 1 + eaA * 3,
    I = [];
  for (const [k, d] of [
    ['position', 3],
    ['normal', 3],
    ['aF', 4],
    ['aK', 3]
  ])
    g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage));
  for (let a = 0; a < eaA; a++) {
    const b = (a + 1) % eaA;
    I.push(0, 1 + a, 1 + b);
    for (let q = 0; q < 2; q++) {
      const x = 1 + q * eaA;
      I.push(x + a, x + eaA + a, x + eaA + b, x + a, x + eaA + b, x + b);
    }
  }
  g.setIndex(I);
  const m = new THREE.Mesh(g, ruisseaux.m.material);
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = ruisseaux.m.renderOrder;
  scene.add(m);
  return m;
});
function eaPond(o, m) {
  const g = m.geometry,
    P2 = g.attributes.position.array,
    N = g.attributes.normal.array,
    F = g.attributes.aF.array,
    K = g.attributes.aK.array,
    y = _eb.crossVectors(o.c, o.ax).clone(),
    rr = R * (1 + o.lv) + 0.012,
    put = (v, p, a, b, dp) => {
      P2[v * 3] = p.x * rr;
      P2[v * 3 + 1] = p.y * rr;
      P2[v * 3 + 2] = p.z * rr;
      N[v * 3] = p.x;
      N[v * 3 + 1] = p.y;
      N[v * 3 + 2] = p.z;
      F[v * 4] = a;
      F[v * 4 + 1] = b;
      F[v * 4 + 2] = 0;
      F[v * 4 + 3] = 1;
      K[v * 3] = 1;
      K[v * 3 + 1] = 0;
      K[v * 3 + 2] = 1 + dp;
    };
  put(0, o.c, 0, 0, 0.9);
  for (let q = 0; q < 3; q++)
    for (let a = 0; a < eaA; a++) {
      const an = (a * TAU) / eaA,
        d = o.poly[a] * [0.45, 0.8, 1.02][q],
        cx = Math.cos(an) * d,
        cy = Math.sin(an) * d;
      _ea.copy(o.c).addScaledVector(o.ax, cx).addScaledVector(y, cy).normalize();
      put(1 + q * eaA + a, _ea, cx * R * 2, cy * R * 2, [0.8, 0.4, 0][q]);
    }
  for (const k of ['position', 'normal', 'aF', 'aK']) g.attributes[k].needsUpdate = true;
}
const eaCS = [
  new THREE.Color('#aebfcb'),
  new THREE.Color('#e2442f'),
  new THREE.Color('#b99355'),
  new THREE.Color('#dfe9f0'),
  new THREE.Color('#6b8a4a')
];
function eaFrame(rdt, now) {
  const on = ruisseaux.on && relief.on && eauDuMonde.on && !relief.play;
  let na = 0;
  const all = [eaFish, eaAl, eaEgg, eaStk, eaKB, eaKL, eaKR, eaIbM];
  if (!on) {
    for (const m of all) m.count = 0;
    eaPd.visible = false;
    return;
  }
  let i = 0;
  eaPd.visible = ruisseauxVivants.v > 0.05;
  if (ruisseauxVivants.nd && eaPd.visible) {
    ruisseauxVivants.nd = 0;
    eaPond(ruisseauxVivants, eaPd);
  }
  eaVm.forEach((m, i) => {
    m.visible = i < ruisseauxVivants.V.length;
  });
  const put = (p, h, y, sc, pit, yaw, col, roll = 0) => {
    if (i >= 48 || Regard.estCache(p)) return;
    Dessin.repereEn(p, h, y, sc, pit, roll, yaw);
    eaFish.setMatrixAt(i, _zM);
    eaFish.setColorAt(i++, col);
  };
  for (const x of ruisseauxVivants.S) {
    if (x.held) {
      const b = x.held;
      _ea
        .copy(b.vp || b.p)
        .addScaledVector(b.head, 0.058)
        .normalize();
      _eb.crossVectors(b.p, b.head).normalize();
      put(_ea, _eb, Planete.rayonDuSol(b.vp || b.p) + 0.44, 1.15, 0, 0.25 * Math.sin(now * 9), eaCS[1]);
      continue;
    }
    if (x.fry) {
      if (na < 16 && !Regard.estCache(x.p)) {
        Dessin.repereEn(x.p, Dessin.tourDeFace(x.p, x.h), x.y + 0.012, 0.62, 0, 0, 0.3 * Math.sin(now * 12 + x.ph));
        eaAl.setMatrixAt(na++, _zM);
      }
      continue;
    }
    const k = clamp(x.s / (ruisseauxVivants.Q.length * 0.5), 0, 1),
      w = x.fry ? 0.42 : 1.3 * (x.fade ?? 1);
    if (!x.fry && x.st !== 'saut' && Math.random() < rdt * 1.1)
      lancerParticule(2, x.p.clone().multiplyScalar(x.y + 0.02), x.p, 0, 0, 0.8, 0.06, '#fff');
    put(
      x.p,
      x.h,
      x.y + (x.st === 'saut' ? 0.04 : 0),
      w,
      x.st === 'saut' ? -(x.pit || 0) : 0,
      (x.fry ? 0.3 : 0.2) * Math.sin(now * (x.st === 'saut' ? 22 : 11) + x.ph),
      x.fry ? eaCS[3] : _zc.copy(eaCS[0]).lerp(eaCS[1], k),
      x.st === 'fraie' ? 0.5 * Math.sin(now * 3 + x.ph) : 0
    );
  }
  for (const t of ruisseauxVivants.T) {
    if (t.hid) continue;
    const j = t.k >= 0,
      y = eaY(t.p) - 0.012 + (j ? 0.34 * Math.sin(Math.PI * t.k) : 0);
    put(t.p, t.h, y, t.sc, j ? -1.1 * Math.cos(Math.PI * t.k) : 0, 0.16 * Math.sin(now * (t.o ? 7 : 5) + t.ph), eaCS[2]);
  }
  for (const k of ruisseauxVivants.K)
    if (k.f && (k.st !== 'dive' || k.d > 0.45)) {
      _ea.copy(k.p).addScaledVector(k.h, 0.0125).normalize();
      _eb.crossVectors(k.p, k.h).normalize();
      put(_ea, _eb, k.y + 0.055 + (k.eat > 0 ? 0.02 * Math.abs(Math.sin(now * 8)) : 0), 0.42, 0, 0.3 * Math.sin(now * 14), eaCS[3]);
    }
  eaFish.count = i;
  eaAl.count = na;
  i = 0;
  for (const e of ruisseauxVivants.E) {
    if (i >= 32 || Regard.estCache(e)) continue;
    Dessin.repereEn(e, _ea.set(1, 0, 0), eaY(e) - 0.012, 0.62);
    eaEgg.setMatrixAt(i++, _zM);
  }
  eaEgg.count = i;
  i = 0;
  for (const o of ruisseauxVivants.perch) {
    if (i >= 16 || Regard.estCache(o.p)) continue;
    const b = ruisseauxVivants.K.some(k => k.o === o && k.st === 'perch' && k.t > -9);
    Dessin.repereEn(
      o.p,
      Dessin.tourDeFace(o.p, o.h),
      Planete.rayonDuSol(o.p) - 0.02,
      1,
      0.08 + 0.012 * Math.sin(now * 1.7 + i) * leVent + (b ? 0.02 : 0)
    );
    eaStk.setMatrixAt(i++, _zM);
  }
  eaStk.count = i;
  i = 0;
  for (const k of ruisseauxVivants.K) {
    if (Regard.estCache(k.p)) continue;
    const fl = k.st !== 'perch',
      a = fl ? (k.st === 'dive' && k.pit > 0.5 ? 1.2 : Math.sin(now * 30 + k.id) * 0.9) : 1.35;
    Dessin.repereEn(
      k.p,
      Dessin.tourDeFace(k.p, k.h),
      k.y,
      1.55,
      fl
        ? k.st === 'dive'
          ? k.pit
          : 0.1
        : -0.12 + 0.1 * Math.max(0, Math.sin(now * 0.9 + k.ph)) - (k.eat > 0 ? 0.25 * Math.abs(Math.sin(now * 8)) : 0),
      0,
      fl ? 0 : 0.35 * Math.sin(Dessin.parPaliers(now * 0.6 + k.ph) * 2.1)
    );
    eaKB.setMatrixAt(i, _zM);
    Dessin.aile(eaKL, i, 1, fl ? a : -a, 0.018, !fl);
    Dessin.aile(eaKR, i, -1, fl ? a : -a, 0.018, !fl);
    i++;
  }
  eaKB.count = eaKL.count = eaKR.count = i;
  i = 0;
  for (const x of ruisseauxVivants.X) {
    Dessin.suivreLeSol(x.vp, x.p, Math.min(1, rdt * 14));
    if (Regard.estCache(x.vp)) continue;
    const rs = x.st === 'rest',
      q = gestes.etape(x, rdt, 0.2 * x.sc, {
        f: rs && x.k < 0 ? 1 : 0,
        h: rs ? 0.3 : x.ram > 0 ? 0.8 : x.st === 'graze' && x.k < 0 ? 1 + 0.08 * Math.sin(now * 5 + x.ph) : -0.05,
        y: x.k < 0 && x.st === 'look' ? Dessin.regardVague(now, x.ph, 0.6) : 0
      });
    _tilt = x.k >= 0 || x.up > 0.05 ? 0 : clamp(_tilt, -0.4, 0.4);
    if (x.k >= 0) q.a = Math.max(q.a, 0.5);
    x.yy = x.yy === undefined || Math.abs(x.yy - x.y) > 1 ? x.y : x.yy + (x.y - x.yy) * Math.min(1, rdt * 18);
    Dessin.repereEn(
      x.vp,
      Dessin.tourDeFace(x.vp, x.head),
      x.yy - q.f * 0.13 * x.sc + x.up * 0.02,
      x.sc,
      x.pit - 0.95 * x.up + 0.25 * (x.ram || 0),
      0,
      0
    );
    gestesJustes.poserEn(eaIbM, i, q);
    eaIbM.setMatrixAt(i, _zM);
    eaIbM.setColorAt(i++, x.m ? WHITE : _zc.set('#fff0dc'));
  }
  eaIbM.count = i;
  for (const m of all) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
/* --- balade, étiquettes, carnet --- */
function eaPOI(L) {
  if (relief.play || !eauDuMonde.on) return;
  const run = ruisseauxVivants.S.filter(x => !x.fry && x.st !== 'mer');
  const j = run.find(x => x.st === 'pool' || x.st === 'saut');
  if (j) L.push({ k: 'saumon', p: ruisseauxVivants.foot.p, d: 12.6, w: 9 });
  else if (run[0]) L.push({ k: 'saumon', p: run[0].p, d: 12.8, w: 4 });
  const f = ruisseauxVivants.S.find(x => x.fry);
  if (f) L.push({ k: 'saumon', p: f.p, d: 12.6, w: 4 });
  for (const k of ruisseauxVivants.K) if (!Horloge.faitNuit(k.p)) L.push({ k: 'martin', p: k.p, d: 12.6, w: 2.2 });
  if (ruisseauxVivants.X[0]) L.push({ k: 'ibex', p: ruisseauxVivants.X[0].p, d: 14, w: ruisseauxVivants.duel ? 8 : 2.6 });
  if (ruisseauxVivants.o && ruisseaux.ice < 0.5) L.push({ k: 'beaver', p: ruisseauxVivants.o.p, d: 13.6, w: 2.8 });
}
function eaLook(L) {
  if (relief.play || !eauDuMonde.on) return;
  for (const x of ruisseauxVivants.S)
    L.push({
      k: 'saumon',
      p: x.p,
      t: x.held
        ? 'Le voyage s’arrête ici'
        : x.fry
          ? 'Un alevin, en route vers la mer'
          : x.st === 'mer'
            ? 'Un saumon reconnaît l’odeur de son ruisseau'
            : x.st === 'pool'
              ? 'Un saumon reprend des forces avant de sauter'
              : x.st === 'saut'
                ? 'Le saumon saute !'
                : x.st === 'fraie'
                  ? 'Le saumon est revenu là où il est né'
                  : 'Un saumon remonte le courant'
    });
  for (const t of ruisseauxVivants.T)
    if (!t.hid)
      L.push({
        k: 'truite',
        p: t.p,
        t: t.o
          ? 'Une truite, immobile face au courant'
          : t.e
            ? 'Une truite a trouvé l’étang des castors'
            : 'Une truite rôde entre deux eaux'
      });
  for (const k of ruisseauxVivants.K)
    L.push({
      k: 'martin',
      p: k.p,
      t:
        k.eat > 0
          ? 'Le martin-pêcheur assomme sa prise contre la branche'
          : k.st === 'dive'
            ? 'Le martin-pêcheur plonge'
            : k.st === 'fly'
              ? 'Une flèche bleue passe'
              : Horloge.faitNuit(k.p)
                ? 'Le martin-pêcheur dort sur sa branche'
                : 'Un martin-pêcheur surveille l’eau'
    });
  const D = ruisseauxVivants.duel;
  for (const x of ruisseauxVivants.X)
    L.push({
      k: 'ibex',
      p: x.p,
      t:
        D && D.st !== 'go' && (x === D.a || x === D.b)
          ? 'Deux bouquetins se mesurent, corne contre corne'
          : x.st === 'rest'
            ? 'Un bouquetin dort sur son rebord'
            : x.mom
              ? 'Un cabri suit sa mère de rocher en rocher'
              : x.k >= 0
                ? 'Un bouquetin saute de rebord en rebord'
                : x.st === 'graze'
                  ? 'Un bouquetin broute au bord du vide'
                  : 'Un bouquetin contemple la vallée'
    });
  if (ruisseauxVivants.o && ruisseauxVivants.v > 0.3)
    L.push({
      k: 'etang',
      p: ruisseauxVivants.c,
      t:
        ruisseaux.ice > 0.6
          ? 'L’étang dort. Sous la glace, la hutte est au chaud'
          : lesBarrages.done
            ? 'L’étang des castors'
            : 'L’étang monte, branche après branche'
    });
  if (ruisseauxVivants.o)
    L.push({
      k: 'barrage',
      p: ruisseauxVivants.o.p,
      t: lesBarrages.done ? 'Le barrage des castors retient le ruisseau' : 'Un barrage en chantier'
    });
}
function eaCtx(C, vc) {
  const n = (L, a) => L.some(x => x.p.dot(vc) > Math.cos(a));
  Object.assign(C, {
    saumon: n(
      ruisseauxVivants.S.filter(x => !x.fry && x.st !== 'mer'),
      0.3
    ),
    truite: n(
      ruisseauxVivants.T.filter(t => !t.hid),
      0.25
    ),
    martin: n(ruisseauxVivants.K, 0.25),
    ibex: n(ruisseauxVivants.X, 0.3)
  });
}
