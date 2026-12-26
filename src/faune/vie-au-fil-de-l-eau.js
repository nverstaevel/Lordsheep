/* ================= v67 : la vie au fil de l'eau =================
   Le saumon : né dans le gravier, parti en mer, il remonte à l'automne ; ses œufs font les alevins du printemps, qui font les saumons suivants. L'ours l'attend à la cascade,
   et laisse des restes qui nourrissent les arbres. Le castor barre le ruisseau : son étang retient de la vraie eau du cycle, et une grosse crue peut l'emporter.
   La truite tient son poste face au courant, le martin-pêcheur la guette, le bouquetin saute de rebord en rebord. */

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
      Planete.directionDuPoint(u, a);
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
    const c = Planete.directionDuPoint(best, new V3()),
      r = this.r,
      h0 = h[best];
    Object.assign(ruisseauxVivants, { c, r, h0, ax: Sphere.capAuHasard(c) });
    for (let u = 0; u < NU; u++) {
      Planete.directionDuPoint(u, a);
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
        const out = t.l ? ruisseaux.distanceAuLac(t.l, t.p) > 0.72 : eaD(t.p) > -0.012,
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
