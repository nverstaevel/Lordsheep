/* ================= v76 : la nuit et les petits mondes =================
   On s'approche encore, et l'herbe devient une forêt. La caméra descend au ras du sol comme elle descend sous l'eau : en zoomant, sans bouton.
   En bas : toiles, escargots, chenilles, lucanes. La nuit : papillons, fleurs qui s'ouvrent, lanternes, crapauds en route. */
class Sphinx extends Animal {}
class Crapaud extends Animal {}
class Epeire extends Animal {}
class Escargot extends Animal {}
class Chenille extends Animal {}
class VieNocturne {
  on = 0;
  k = 0;
  d = 1;
  D = 1;

  entrer(auto, p) {
    if (this.on || this.k > 0 || plongee.on || plongee.k > 0 || relief.play || !enContemplation() || !p) return false;
    Object.assign(this, {
      on: 1,
      auto: auto || 0,
      D: 0.8,
      d: 1.3,
      lk: Planete.rayonDuSol(p) + 0.1,
      r: Planete.rayonDuSol(p) + 0.8,
      lock: 0.7,
      tp: p.clone(),
      but: null,
      ft: 6,
      key: null
    });
    plongee.ac = 0;
    confortDeVue.vx = confortDeVue.vy = 0;
    contemplation.idle = 0;
    this.vu = 1;
    store.set('czSol', 1);
    petitsMondesDeNuit.noter('rasdusol', p);
    return true;
  }

  sortir() {
    if (sousLaTerre.on) sousLaTerre.sortir();
    if (!this.on) return;
    this.on = 0;
    this.tp = null;
    plongee.ac = 0;
    confortDeVue.zd = 13.6;
  }

  tournerDe(sx, sy) {
    if (sx)
      nordDeLaVue
        .applyAxisAngle(faceAuCiel, sx * 2.3)
        .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
        .normalize();
    if (sy && !leCiel.pente(sy)) {
      rsA.copy(nordDeLaVue).multiplyScalar(Math.sign(sy));
      rsPas(rsA, Math.abs(sy) * (0.05 + 0.16 * this.d));
    }
    this.tp = null;
    Regard.relireLesAngles();
  }

  /* rien à faire : elle va d'une petite vie à l'autre */
  flaner(rdt) {
    if (contemplation.idle < 4 || confortDeVue.fol) return;
    if (!contemplation.balade || contemplation.idle < 9) {
      nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.03);
      return;
    }
    if ((this.ft -= rdt) <= 0) {
      this.ft = rnd(16, 26);
      const L = petitsMondesDeNuit
        .compterVies()
        .filter(o => {
          const d = Sphere.distance(o.p, faceAuCiel);
          return d > 0.01 && d < 0.3 && rsOk(o.p);
        })
        .sort((a, b) => Sphere.distance(a.p, faceAuCiel) - Sphere.distance(b.p, faceAuCiel))
        .slice(0, 5);
      this.but = L.length ? pick(L) : null;
    }
    const b = this.but;
    if (b) {
      rsA.copy(b.p).addScaledVector(faceAuCiel, -faceAuCiel.dot(b.p));
      const d = rsA.length();
      if (d > 0.004) {
        rsA.normalize();
        nordDeLaVue
          .lerp(rsA, Math.min(1, rdt * 0.5))
          .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
          .normalize();
        rsPas(rsA, Math.min(0.014, d * 0.7) * rdt);
        this.D += (0.8 - this.D) * Math.min(1, rdt);
      } else {
        nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.05);
        this.D += (rsPres(b.k) - this.D) * Math.min(1, rdt * 0.5);
      }
    } else nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.05);
    if (this.auto && (this.auto -= rdt) <= 0) {
      this.auto = 0;
      contemplation.camT = 0;
      this.sortir();
    }
  }

  cadrer(rdt) {
    if (!this.on && this.k <= 0) {
      if (
        enContemplation() &&
        !this.vu &&
        commence &&
        !chargement.on &&
        !plongee.on &&
        positionDeVue.d < 12.9 &&
        rsOk(faceAuCiel) &&
        !confortDeVue.fol &&
        (this.ht = (this.ht || 0) + rdt) > 1.6
      ) {
        this.vu = 1;
        announce('Zoomez encore : on descend dans l’herbe');
      }
      return;
    }
    if (!enContemplation() || relief.play) {
      this.on = 0;
      this.k = 0;
      rsK.value = 0;
      rsNear(dvNear);
      return;
    }
    this.lock = Math.max(0, (this.lock || 0) - rdt);
    this.k = clamp(this.k + ((this.on ? 1 : -1) * rdt) / 1.5, 0, 1);
    rsK.value = this.k;
    if (!this.on && this.k <= 0) {
      rsNear(dvNear);
      return;
    }
    if (this.on) {
      if (this.tp) {
        faceAuCiel.lerp(this.tp, Math.min(1, rdt * 3.5)).normalize();
        nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
        if (Sphere.distance(faceAuCiel, this.tp) < 0.002) this.tp = null;
      } else if (!sousLaTerre.on && !rsOk(faceAuCiel)) this.sortir();
      else if (!sousLaTerre.on) this.flaner(rdt);
      Regard.relireLesAngles();
      positionDeVue.tth = null;
      if (this.k > 0.97) {
        positionDeVue.d = 12.8;
        confortDeVue.zd = null;
      }
    }
    this.d += (this.D - this.d) * Math.min(1, rdt * 5);
    const d = this.d,
      g = Planete.rayonDuSol(faceAuCiel),
      f = confortDeVue.fol,
      fv =
        (this.fT = (this.fT || 0) - rdt) > 0
          ? this.fv
          : ((this.fT = 0.4),
            (this.fv = petitsMondesDeNuit
              .compterVies()
              .map(o => [Sphere.distance(o.p, faceAuCiel), o])
              .filter(a => a[0] < 0.014)
              .sort((a, b) => a[0] - b[0])
              .map(a => a[1].o)[0])),
      fy = f && f.o && f.o.pmy ? f.o.pmy : fv && fv.pmy ? Math.max(fv.pmy * 0.8, 0.045 + 0.07 * d) : 0.045 + 0.07 * d;
    this.lk += (g + fy - this.lk) * Math.min(1, rdt * 3);
    rsP
      .copy(faceAuCiel)
      .multiplyScalar(Math.cos(d / R))
      .addScaledVector(nordDeLaVue, -Math.sin(d / R))
      .normalize();
    rsBord(rsP);
    let mi = Math.max(Planete.rayonDuSol(rsP), R) + 0.07;
    for (const o of [0.05, 0.12]) {
      rsA
        .copy(rsP)
        .addScaledVector(nordDeLaVue, o / R)
        .normalize();
      mi = Math.max(mi, Planete.rayonDuSol(rsA) + 0.06);
    }
    const rr = Math.max(g + 0.05 + 0.3 * d, mi);
    this.r += (rr - this.r) * Math.min(1, rdt * 4);
    const k = this.k * this.k * (3 - 2 * this.k);
    rsP.multiplyScalar(this.r);
    rsL.copy(faceAuCiel).multiplyScalar(this.lk);
    rsU.copy(rsP).normalize();
    rsA.copy(faceAuCiel).multiplyScalar(R);
    rsL.lerp(rsA, 1 - k);
    rsU.lerp(camera.up, 1 - k).normalize();
    camera.position.lerp(rsP, k);
    camera.up.copy(rsU);
    camera.lookAt(rsL);
    leCiel.lever();
    rsNear(k > 0.4 ? 0.03 : dvNear);
    contemplation.vc.copy(faceAuCiel);
  }

  recommencer() {
    Object.assign(petitsMondesDeNuit, {
      on: 0,
      W: [],
      S: [],
      P: [],
      L: [],
      V: [],
      B: [],
      G: null,
      C: null,
      R: [],
      tr: [],
      st: {},
      c: 0,
      gt: 0
    });
    if (this.on || this.k) {
      this.on = 0;
      this.k = 0;
      rsK.value = 0;
      rsNear(dvNear);
    }
    this.T = null;
    for (const m of pmAll) m.count = 0;
  }

  dessinerHerbe(rdt, now) {
    const k = this.k;
    if (k <= 0) {
      this.T = null;
      return;
    }
    const n = PMC.herbe,
      nt = pmTre.instanceMatrix.count,
      nc = pmCai.instanceMatrix.count,
      tot = n + nt + nc;
    if (!this.T) this.T = Array.from({ length: tot }, () => ({ p: null }));
    const cr = Math.cos(RSR),
      T0 = this.T;
    let ih = 0,
      it = 0,
      ic = 0,
      ig = pmGou.count;
    const ros = pluieVueDePres.aleatoire(),
      cw9 = 1 - climats.aleatoire(faceAuCiel),
      aut = ecosysteme.si === 2 ? ecosysteme.f * cw9 : 0,
      neige = ecosysteme.snow * cw9;
    for (let i = 0; i < tot; i++) {
      const o = T0[i],
        ty = i < n ? 0 : i < n + nt ? 1 : 2;
      if (!o.p || o.p.dot(faceAuCiel) < cr) {
        /* ce qui sort d'un côté rentre de l'autre */ const neuf = !o.p || o.p.dot(faceAuCiel) < Math.cos(RSR * 1.25);
        if (!o.p) o.p = new V3();
        Sphere.decaler(faceAuCiel, neuf ? RSR * Math.sqrt(Math.random()) : RSR * rnd(0.93, 0.999), rnd(0, TAU), o.p);
        const h = Planete.altitude(o.p),
          sab = Planete.estDesert(o.p) || h < 0.012,
          sol = h > NIVEAU_DES_TERRES && !Planete.estGelee(o.p) && !Planete.estMouille(o.p, 0.004);
        o.a = !sol
          ? 0
          : ty === 2
            ? sab || h > 0.09
              ? 1
              : Math.random() < 0.3
                ? 1
                : 0
            : sab
              ? Math.random() < 0.05
                ? 0.7
                : 0
              : h > 0.13 || Planete.estPolaire(o.p)
                ? 0
                : 1;
        if (!o.h) o.h = Sphere.capAuHasard(o.p);
        o.g = R * (1 + h);
        o.s = rnd(0.6, 1.35);
        o.ph = rnd(0, 9);
        o.c = Math.random();
        o.sa = sab;
      }
      if (!o.a) continue;
      const e = Math.acos(clamp(o.p.dot(faceAuCiel), -1, 1)) / RSR,
        s = o.s * k * clamp((1 - e) * 5, 0, 1);
      if (s < 0.03) continue;
      if (ty === 2) {
        Dessin.repereEn(o.p, o.h, o.g, s, 0, 0, 0, 1);
        Dessin.ajouter(pmCai, _zM, _g7K.setHSL(0.09 + 0.04 * o.c, 0.12 + 0.15 * (o.sa ? 1 : 0), 0.5 + 0.35 * o.c));
        ic++;
        continue;
      }
      _g7c.copy(o.p).multiplyScalar(o.g + 0.05);
      const dc = _g7c.distanceTo(camera.position),
        pr = clamp((dc - 0.1) / 0.22, 0, 1);
      if (pr <= 0.02) continue;
      const cl = lerp(0.42, 1, clamp((e * RSR - 0.012) / 0.02, 0, 1)),
        ve = leVent * (0.1 * Math.sin(now * 1.9 + o.p.x * 40 + o.ph * 0.3) + 0.05 * Math.sin(now * 4.3 + o.ph));
      Dessin.repereEn(o.p, o.h, o.g - 0.004, s * (ty ? 1 : 0.95) * (neige > 0.3 ? 0.55 : 1), ve, ve * 0.6, 0, pr * cl);
      if (ty) {
        Dessin.ajouter(pmTre, _zM, _g7K.setHSL(0.29 - 0.12 * aut, 0.5, 0.42 + 0.12 * o.c));
        it++;
      } else {
        Dessin.ajouter(
          pmHer,
          _zM,
          _g7K.setHSL(lerp(0.24 + 0.07 * o.c, 0.13, aut * 0.8), 0.62 - 0.45 * neige, 0.4 + 0.16 * o.c + 0.28 * neige)
        );
        ih++;
        if (ros > 0.1 && i % 4 === 0 && ig < pmGou.instanceMatrix.count) {
          _g7b.set(0.013, 0.098, 0).applyMatrix4(_zM);
          _g7M.makeScale(ros * 1.1, ros * 1.1, ros * 1.1).setPosition(_g7b);
          Dessin.ajouter(pmGou, _g7M, _g7K.set('#ffffff'));
          ig++;
        }
      }
    }
  }
}
var vieNocturne = new VieNocturne();
class PetitsMondesDeNuit {
  on = 0;
  W = [];
  S = [];
  P = [];
  L = [];
  V = [];
  B = [];
  G = null;
  C = null;
  R = [];
  tr = [];
  st = {};
  c = 0;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  vivreToiles(dt) {
    for (const W of this.W) {
      if (!pmPres(0.8)(W.p)) continue;
      const hiv = ecosysteme.si === 3,
        el = pmEl(W.p),
        pl = Planete.pleut(W.p);
      W.sec = Math.max(0, (W.sec || 0) - dt);
      if (hiv) {
        W.u = Math.max(0, W.u - dt * 0.02);
        W.st = 'nid';
        continue;
      }
      if (W.st === 'nid') {
        W.st = 'tisse';
        W.u = 0;
      }
      if (W.st === 'guet' && W.u > 0.9 && el < -0.12 && !pmLeve(W.p) && W.nu !== ecosysteme.year * 4 + ecosysteme.si) {
        /* chaque soir elle mange sa vieille toile et la refait */ W.nu = ecosysteme.year * 4 + ecosysteme.si;
        W.st = 'mange';
      }
      if (W.st === 'mange') {
        W.u -= dt * 0.12;
        if (W.u <= 0) {
          W.u = 0;
          W.st = 'tisse';
        }
        W.x += -W.x * dt;
        W.y += -W.y * dt;
        continue;
      }
      if (W.st === 'tisse' || (W.u < 1 && W.st === 'guet')) {
        if (pl) continue;
        W.st = 'tisse';
        W.u = Math.min(1, W.u + dt / 44);
        const s = PMT[Math.min(PMT.length - 1, Math.floor(W.u * PMT.length))],
          k = Math.min(1, dt * 6);
        W.a = Math.atan2(s.ey - W.y, s.ex - W.x);
        W.x += (s.ex - W.x) * k;
        W.y += (s.ey - W.y) * k;
        if (W.u >= 1) {
          W.st = 'guet';
          W.pt = rnd(20, 50);
          this.noter('toile', W.p);
        }
        continue;
      }
      if (W.st === 'guet') {
        const k = Math.min(1, dt * 2);
        W.x += -W.x * k;
        W.y += -W.y * k;
        W.a += (-1.57 - W.a) * k;
        if (pmRosee(W.p) > 0.6 && !W.vr) {
          W.vr = 1;
          this.noter('rosee', W.p);
        }
        if (el > 0.4) W.vr = 0;
        if ((W.pt -= dt) <= 0 && !W.m) {
          const a = rnd(0, TAU),
            r = rnd(0.04, 0.1);
          W.m = { x: Math.cos(a) * r, y: Math.sin(a) * r, k: 0 };
          W.sec = 3;
          W.st = 'sent';
          W.t = 1.4;
        }
      } else if (W.st === 'sent') {
        W.sec = 1;
        if ((W.t -= dt) <= 0) W.st = 'court';
      } else if (W.st === 'court') {
        const m = W.m,
          dx = m.x - W.x,
          dy = m.y - W.y,
          d = Math.hypot(dx, dy);
        W.a = Math.atan2(dy, dx);
        if (d > 0.014) {
          const v = Math.min(d, 0.09 * dt);
          W.x += (dx / d) * v;
          W.y += (dy / d) * v;
        } else {
          W.st = 'emballe';
          W.t = 5;
          this.noter('prise', W.p);
        }
      } else if (W.st === 'emballe') {
        W.m.k = Math.min(1, W.m.k + dt / 4);
        W.sec = 0.4;
        if ((W.t -= dt) <= 0) {
          W.st = 'porte';
          W.t = 14;
        }
      } else if (W.st === 'porte') {
        const k = Math.min(1, dt * 1.4);
        W.x += -W.x * k;
        W.y += -W.y * k;
        W.m.x += (W.x + 0.004 - W.m.x) * k * 2;
        W.m.y += (W.y - 0.016 - W.m.y) * k * 2;
        W.a += (-1.57 - W.a) * k;
        if ((W.t -= dt) <= 0) {
          W.m = null;
          W.st = 'guet';
          W.pt = rnd(45, 90);
        }
      }
    }
  }

  vivreEscargots(dt) {
    for (const s of this.S) {
      if (!pmPres(0.8)(s.p)) continue;
      const hum = Planete.pleut(s.p) || pmRosee(s.p) > 0.3 || pmEl(s.p) < -0.1,
        peur = s.pe > 0 || [...betes.hogs, ...betesDesPays.boars, ...betes.foxes].some(e => e.moving && e.p.dot(s.p) > Math.cos(0.022));
      s.pe = Math.max(0, (s.pe || 0) - dt);
      const w = ecosysteme.si !== 3 && hum && !peur ? 1 : 0;
      s.k += (w - s.k) * Math.min(1, dt * (peur ? 4 : 0.5));
      s.moving = 0;
      if (!pmBas(s.p)) {
        /* l'eau monte : il s'en va, sans attendre la pluie */ if (!s.fu || Sphere.distance(s.p, s.fu) < 0.002)
          s.fu = Sphere.autourDe(s.p, 0.06, pmBas, 20);
        if (s.fu) {
          Animal.orienter(s, s.fu, Math.min(1, dt * 2));
          s.k += (1 - s.k) * Math.min(1, dt);
          s.p.addScaledVector(_g7a.copy(s.fu).sub(s.p).normalize(), 0.0022 * dt).normalize();
          s.moving = 1;
        }
        continue;
      }
      s.fu = null;
      if (s.k < 0.8) continue;
      if (Planete.pleut(s.p) && !s.vu) {
        s.vu = 1;
        this.noter('escpluie', s.p);
      }
      const o = this.S.find(o => o !== s && o.k > 0.8 && o.p.dot(s.p) > Math.cos(0.03));
      if (o && !(s.am > this.c)) {
        const d = Sphere.distance(s.p, o.p);
        if (d > 0.0088) {
          s.tg = o.p;
        } else {
          s.am = o.am = this.c + 110;
          s.bi = o.bi = 12;
          s.oo = o;
          o.oo = s;
          this.noter('escdeux', s.p);
        }
      }
      if (s.bi > 0) {
        s.bi -= dt;
        Animal.orienter(s, s.oo.p, Math.min(1, dt * 2));
        if (s.bi <= 0) s.tg = null;
        continue;
      }
      if (!s.tg || (s.t -= dt) <= 0 || Sphere.distance(s.p, s.tg) < 0.002) {
        s.t = rnd(15, 35);
        s.tg = Sphere.autourDe(s.p, 0.03, pmBas, 10) || s.p.clone();
      }
      Animal.orienter(s, s.tg, Math.min(1, dt * 0.8));
      const v = 0.00085 * (0.7 + 0.3 * Math.sin(this.c * 2 + s.i));
      _g7a
        .copy(s.p)
        .addScaledVector(s.h, v * dt)
        .normalize();
      if (pmBas(_g7a)) {
        s.p.copy(_g7a);
        s.moving = 1;
        s.d += v * dt;
        if (s.d > 0.0011) {
          s.d = 0;
          this.tr.push({ p: s.p.clone(), t: 0 });
          if (this.tr.length > 170) this.tr.shift();
        }
      } else s.tg = null;
    }
    for (const t of this.tr) t.t += dt;
    if (this.tr.length && this.tr[0].t > 90) this.tr.shift();
  }

  vivreChenilles(dt) {
    const si = ecosysteme.si,
      beau = si < 2;
    for (const P of this.P) {
      if (!pmPres(0.9)(P.p)) continue;
      const jour = pmEl(P.p) > 0.05;
      P.t += dt;
      if (P.st === 'oeuf') {
        P.f = P.f.map(f => Math.min(1, f + dt * 0.02));
        if (beau && P.t > 25 && (si || ecosysteme.f > 0.2)) {
          P.st = 'mange';
          P.t = 0;
          P.g = 0.3;
          P.y = 0.08;
          P.nf = 0;
        }
      } else if (P.st === 'mange') {
        if (si === 3) {
          P.st = 'oeuf';
          P.t = 0;
          continue;
        }
        const nf = P.nf || 0,
          by = 0.07 + nf * 0.055;
        P.moving = Math.abs(P.y - by) > 0.003;
        if (P.moving) P.y += Math.sign(by - P.y) * 0.007 * dt;
        else {
          P.f[nf] = Math.max(0.12, P.f[nf] - dt / 17);
          P.g = Math.min(1, P.g + dt / 62);
          if (P.f[nf] <= 0.13) {
            if (nf < 3) P.nf = nf + 1;
            else {
              P.st = 'pend';
              P.t = 0;
            }
          }
        }
      } else if (P.st === 'pend') {
        if (P.t > 9) {
          P.st = 'chrys';
          P.t = 0;
          this.noter('chrysalide', P.p);
        }
      } else if (P.st === 'chrys') {
        P.mur = clamp((P.t - 34) / 16, 0, 1);
        if (P.t > 55 && beau && jour && !Planete.pleut(P.p)) {
          P.st = 'eclot';
          P.t = 0;
          this.noter('eclopap', P.p);
        }
      } else if (P.st === 'eclot') {
        if (P.t > 24) {
          P.st = 'oeuf';
          P.t = si ? -40 : 0;
          if (contemplation.bf.length < MAXBF)
            contemplation.bf.push({ p: P.p.clone(), h: Sphere.capAuHasard(P.p), t: 0, life: 45, ph: rnd(0, 9), c: '#ff9a3c', k: 1 });
          this.noter('envolpap', P.p);
        }
      }
    }
  }

  vivreLucanes(dt) {
    for (const L of this.L) {
      if (!pmPres(0.8)(L.c)) continue;
      const [A, B, F] = L.M,
        soir = (ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.5)) && pmEl(L.c) < 0.12 && !Planete.pleut(L.c);
      L.t -= dt;
      for (const m of L.M) {
        m.moving = 0;
        m.k = clamp((m.k || 0) + (soir ? 1 : -1) * dt * 0.5, 0, 1);
      }
      if (!soir) {
        if (L.st !== 'lutte' && L.st !== 'jete') L.st = 'jour';
        if (L.st === 'jour') continue;
      }
      const va = (m, to, v, tol) => {
        const d = Sphere.distance(m.p, to);
        Animal.orienter(m, to, Math.min(1, dt * 4));
        if (d < tol) return 1;
        m.p.addScaledVector(_g7a.copy(to).sub(m.p).normalize(), Math.min(d, v * dt)).normalize();
        m.moving = 1;
        return 0;
      };
      if (L.st === 'jour') {
        L.st = 'rode';
        L.t = rnd(5, 12);
      }
      if (L.st === 'rode') {
        for (const m of L.M)
          if (!m.tg || va(m, m.tg, 0.0035, 0.002)) {
            if (Math.random() < dt * 0.3 || !m.tg) m.tg = Sphere.autourDe(L.c, 0.035, pmBas, 10) || L.c.clone();
          }
        if (L.t <= 0) {
          L.st = 'vient';
          L.t = 25;
        }
      } else if (L.st === 'vient') {
        _g7b.copy(A.p).add(B.p).normalize();
        const a = va(A, _g7b, 0.006, 0.0056),
          b = va(B, _g7b, 0.006, 0.0056);
        if (F.tg) va(F, F.tg, 0.003, 0.002);
        if ((a && b) || L.t <= 0) {
          L.st = 'lutte';
          L.t = 16;
          L.o = 0;
          L.v = 0;
          L.ax = _g7c.copy(B.p).sub(A.p).normalize().clone();
          L.m = _g7b.clone();
          L.fo = rnd(-0.6, 0.6);
          this.noter('lucanes', L.m);
        }
      } else if (L.st === 'lutte') {
        /* une poussée, une reprise : le plus fort finit par passer dessous */ L.v +=
          (rnd(-1, 1) * 9 + L.fo * (16 - L.t) * 0.12 - L.v * 1.6 - L.o * 2) * dt;
        L.o += L.v * dt;
        const o = clamp(L.o, -1, 1) * 0.004;
        L.ax.addScaledVector(L.m, -L.ax.dot(L.m)).normalize();
        L.ax.applyAxisAngle(L.m, dt * 0.22 * Math.sin(this.c * 0.6));
        A.p
          .copy(L.m)
          .addScaledVector(L.ax, o - 0.0056)
          .normalize();
        B.p
          .copy(L.m)
          .addScaledVector(L.ax, o + 0.0056)
          .normalize();
        Animal.orienter(A, B.p, 1);
        Animal.orienter(B, A.p, 1);
        A.pt = -0.12 + 0.1 * Math.sin(this.c * 7);
        B.pt = -0.12 + 0.1 * Math.sin(this.c * 7 + 2);
        A.moving = B.moving = 1;
        if (L.t <= 0) {
          const g = L.o + L.fo > 0 ? A : B,
            p = g === A ? B : A;
          L.g = g;
          L.pe = p;
          L.st = 'jete';
          L.t = 6;
          p.vol = 0;
          p.f0 = p.p.clone();
          p.to = _g7d.copy(p.p).addScaledVector(g.h, 0.0075).normalize().clone();
          this.noter('lucanejet', L.m);
        }
      } else if (L.st === 'jete') {
        const p = L.pe,
          g = L.g;
        p.vol = Math.min(1, p.vol + dt / 0.55);
        g.pt = -0.6 * Math.max(0, 1 - p.vol);
        p.p.copy(p.f0).lerp(p.to, p.vol).normalize();
        p.y = 0.045 * Math.sin(Math.PI * p.vol);
        p.rl = L.t > 1.2 ? Math.PI * Math.min(1, p.vol * 1.1) : Math.PI * Math.max(0, L.t / 1.2);
        p.pt = 0;
        if (L.t < 4 && F) va(g, F.p, 0.006, 0.006);
        if (L.t <= 0) {
          p.rl = 0;
          L.st = 'part';
          L.t = 14;
          p.tg = Sphere.decaler(L.c, 0.04, rnd(0, TAU), new V3());
          A.pt = B.pt = 0;
        }
      } else if (L.st === 'part') {
        va(L.pe, L.pe.tg, 0.006, 0.002);
        va(L.g, F.p, 0.005, 0.0062);
        if (L.t <= 0) {
          L.st = 'rode';
          L.t = rnd(40, 80);
        }
      }
    }
  }

  vivreLanternes(dt) {
    for (const V of this.V) {
      const on = (ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.55)) && pmEl(V.c) < -0.1 && !Planete.pleut(V.c);
      if (!pmPres(0.7)(V.c)) continue;
      for (const f of V.F) {
        f.off = Math.max(0, f.off - dt);
        f.k += ((on && !(f.off > 0) ? 1 : 0) - f.k) * Math.min(1, dt * 0.8);
      }
      if (!on) {
        V.m = null;
        continue;
      }
      if (!V.vu && V.F[0].k > 0.8) {
        V.vu = 1;
        this.noter('verluisants', V.c);
      }
      if (!V.m) {
        if ((V.t -= dt) <= 0) {
          const f = pick(V.F.filter(f => f.k > 0.7));
          if (f) {
            const p = Sphere.decaler(f.p, 0.12, rnd(0, TAU), new V3());
            V.m = { p, h: Sphere.capAuHasard(p), y: 0.5, f, t: 0 };
          }
          V.t = 5;
        }
      } else {
        const m = V.m,
          f = m.f,
          d = Sphere.distance(m.p, f.p);
        m.t += dt;
        if (m.t < 40 && d > 0.0015) {
          _g7a.copy(f.p).sub(m.p).normalize();
          _g7b.crossVectors(m.p, _g7a);
          _g7a.addScaledVector(_g7b, 0.8 * Math.sin(m.t * 2.2) * Math.min(1, d * 20));
          m.p.addScaledVector(_g7a, Math.min(d, 0.011 * dt)).normalize();
          m.y += (f.y + Math.min(0.4, d * 6) - m.y) * Math.min(1, dt * 1.5);
        } else {
          if (!m.la) {
            m.la = 1;
            f.off = 45;
            this.noter('lanterne', f.p);
          }
          if ((m.at = (m.at || 0) + dt) > 14 || m.t > 60) {
            V.m = null;
            V.t = rnd(15, 30);
          }
        }
      }
    }
  }

  vivreNuit(dt) {
    for (const B of this.B) {
      if (!pmPres(0.7)(B.c)) {
        B.S = [];
        continue;
      }
      const ok = ecosysteme.si < 2 || (ecosysteme.si === 2 && ecosysteme.f < 0.4),
        on = ok && pmEl(B.c) < -0.02;
      B.ok = ok;
      for (const f of B.F) f.o += ((on ? 1 : 0) - f.o) * Math.min(1, dt * 0.22);
      if (on && B.F[0].o > 0.8 && !B.vu) {
        B.vu = 1;
        this.noter('belledenuit', B.c);
      }
      if (!on) B.vu = 0;
      const nuit = ok && pmEl(B.c) < -0.12;
      if (nuit && B.S.length < 3 && Math.random() < dt * 0.15) {
        const p = Sphere.decaler(B.c, 0.13, rnd(0, TAU), new V3());
        B.S.push(new Sphinx({ p, h: Sphere.capAuHasard(p), y: 0.4, st: 'va', f: pick(B.F), t: 0, ph: rnd(0, 9), pmy: 0.2 }));
      }
      for (const m of B.S) {
        m.t += dt;
        if (m.st === 'tombe') {
          m.vy = (m.vy || 0) - 1.2 * dt;
          m.y = Math.max(0.01, m.y + m.vy * dt);
          if (m.y <= 0.011 && m.t > 5) {
            m.st = 'va';
            m.f = pick(B.F);
            m.t = 0;
            m.vy = 0;
            m.im = 8;
          }
          continue;
        }
        m.im = Math.max(0, (m.im || 0) - dt);
        if (!nuit) {
          m.y += dt * 0.25;
          Animal.faireAvancer(m, 0.03, dt);
          if (m.y > 1.5) m.x = 1;
          continue;
        }
        const f = m.f,
          d = Sphere.distance(m.p, f.p);
        if (d > 0.5) {
          m.x = 1;
          continue;
        }
        if (m.st === 'va') {
          _g7a.copy(f.p).sub(m.p).normalize();
          _g7b.crossVectors(m.p, _g7a);
          _g7a.addScaledVector(_g7b, 0.9 * Math.sin(m.t * 3 + m.ph) * Math.min(1, d * 14));
          m.p.addScaledVector(_g7a, Math.min(d, 0.024 * dt)).normalize();
          Animal.orienter(m, f.p, Math.min(1, dt * 6));
          m.y += (0.175 * f.s + 0.022 + Math.min(0.25, d * 5) - m.y) * Math.min(1, dt * 3);
          if (d < 0.0058) {
            m.st = 'boit';
            m.t = 0;
            m.d = rnd(5, 10);
            if (!B.vs) {
              B.vs = 1;
              this.noter('sphinx', m.p);
            }
          }
        } else if (m.t > m.d) {
          m.st = 'va';
          m.t = 0;
          m.f = pick(B.F);
        }
        /* la chauve-souris crie, le papillon entend, et se laisse tomber */
        const c = m.im > 0 ? null : betes.bats.find(b => b.p.dot(m.p) > Math.cos(0.16) && !(b.pmc > this.c));
        if (c) {
          Animal.orienter(c, m.p, Math.min(1, dt * 3));
          c.turn = 0;
          c.alt += (m.y - c.alt) * Math.min(1, dt);
          if (c.p.dot(m.p) > Math.cos(0.02)) {
            c.pmc = this.c + 26;
            Sons.bruit('plip', m.p);
            if (Math.random() < 0.68) {
              m.st = 'tombe';
              m.t = 0;
              m.vy = 0.1;
              this.noter('chutenoct', m.p);
            } else {
              m.x = 1;
              c.alt = 0.7;
              this.noter('chassenoct', m.p);
            }
          }
        }
      }
      if (B.S.some(m => m.x)) B.S = B.S.filter(m => !m.x);
    }
  }

  vivrePaon(dt) {
    const N = ecosysteme.year * 4 + ecosysteme.si;
    let G = this.G;
    if (!G) {
      if ((ecosysteme.si !== 0 && !(ecosysteme.si === 1 && ecosysteme.f < 0.5)) || this.gn === N || (this.gt -= dt) > 0) return;
      this.gt = 4;
      const t = arbres.filter(t => t.amt > 1.3 && !t.dead && pmEl(t.p) < -0.18 && pmLeve(t.p) === false && t.p.dot(contemplation.vc) > 0.3);
      if (!t.length) return;
      const o = t.sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc))[0],
        v = Sphere.capAuHasard(o.p);
      this.gn = N;
      G = this.G = { tr: o, p: Sphere.decaler(o.p, 0.0055, 1, new V3()), v, t: 0, M: [], Q: [], pmy: 0.2 };
      for (let i = 0; i < 5; i++) {
        const q = _g7a
          .copy(o.p)
          .addScaledVector(v, rnd(0.24, 0.36))
          .addScaledVector(_g7b.crossVectors(o.p, v), rnd(-0.12, 0.12))
          .normalize()
          .clone();
        G.M.push({ p: q, h: Sphere.capAuHasard(q), y: rnd(0.25, 0.5), i, su: 0, ct: 0, s: i % 2 ? 1 : -1, amp: 0.8, pmy: 0.3 });
      }
      this.noter('paon', G.p);
    }
    G.t += dt;
    if (pmEl(G.p) > 0 || G.tr.dead || G.t > 170) {
      G.fin = (G.fin || 0) + dt;
      if (G.fin > 4) this.G = null;
    }
    _g7d.crossVectors(G.p, G.v).normalize();
    /* le vent porte l'odeur par bouffées */ if (Math.random() < dt * 7 && G.Q.length < 60 && !G.la)
      G.Q.push({ d: 0.004, y: 0, w: rnd(-1, 1), t: 0 });
    for (const q of G.Q) {
      q.t += dt;
      q.d += 0.021 * dt;
      q.y = q.w * (0.004 + 0.13 * q.d) * 1.1;
    }
    if (G.Q.length && G.Q[0].d > 0.34) G.Q.shift();
    for (const m of G.M) {
      if (m.st === 'pose') continue;
      const x = _g7a.copy(m.p).sub(G.p).dot(G.v),
        y = _g7a.dot(_g7d);
      if (G.la && !m.fui) {
        m.fui = 1;
      }
      if (m.fui) {
        Animal.faireAvancer(m, 0.02, dt);
        m.y += dt * 0.05;
        continue;
      }
      if (x * x + y * y < 0.0085 * 0.0085) {
        m.st = 'pose';
        m.y = 0.2;
        m.p.copy(Sphere.decaler(G.tr.p, 0.0055, 1.7, _g7a));
        G.la = 1;
        this.noter('paondeux', G.p);
        continue;
      }
      if (G.Q.some(q => (q.d - x) ** 2 + (q.y - y) ** 2 < 0.012 * 0.012)) {
        m.su = 1;
        m.amp = 0.7;
        m.ct = 0;
      }
      m.su = Math.max(0, m.su - dt);
      if (m.su > 0)
        _g7b
          .copy(G.v)
          .multiplyScalar(-1)
          .addScaledVector(_g7d, -0.5 * clamp(y * 30, -1, 1));
      else {
        m.ct += dt;
        if (m.ct > m.amp) {
          m.ct = 0;
          m.amp = Math.min(3.2, m.amp + 0.35);
          m.s *= -1;
        }
        _g7b
          .copy(_g7d)
          .multiplyScalar(m.s)
          .addScaledVector(G.v, x < 0.02 ? 0.5 : -0.12);
        if (Math.abs(y) > 0.16) m.s = -Math.sign(y);
        if (x > 0.4) _g7b.addScaledVector(G.v, -1);
      }
      _g7b.addScaledVector(m.p, -m.p.dot(_g7b)).normalize();
      m.h
        .lerp(_g7b, Math.min(1, dt * 5))
        .addScaledVector(m.p, -m.p.dot(m.h))
        .normalize();
      Animal.faireAvancer(m, 0.021, dt);
      m.y += (0.2 + 0.12 * Math.sin(this.c * 1.3 + m.i) + Math.min(0.2, x * 0.6) - m.y) * Math.min(1, dt * 2);
    }
  }

  vivreCrapauds(dt) {
    let C = this.C;
    const N = ecosysteme.year;
    if (!C) {
      if (ecosysteme.si !== 0 || this.cn === N || (this.ct = (this.ct || 0) - dt) > 0) return;
      this.ct = 3;
      const M = betes.frogs.map(f => f.home).filter(h => pmEl(h) < -0.08);
      if (!M.length) return;
      const m = M.sort((a, b) => b.dot(contemplation.vc) - a.dot(contemplation.vc))[0],
        T = [],
        ok = q => Planete.convientAuxFleurs(q) && q.dot(m) < Math.cos(0.11);
      let c = null,
        bs = -9;
      for (let i = 0; i < 40; i++) {
        const q = Sphere.autourDe(m, 0.24, ok, 4);
        if (q) {
          const s = Planete.bruitDeForet(q) - Math.abs(Sphere.distance(q, m) - 0.17) * 4;
          if (s > bs) {
            bs = s;
            c = q;
          }
        }
      }
      if (!c) return;
      this.cn = N;
      for (let i = 0; i < PMC.crap; i++) {
        const p = Sphere.placeLibre(c, 0.05, Planete.convientAuxFleurs, T, 0.01) || c.clone();
        T.push(p);
      }
      C = this.C = {
        m: m.clone(),
        c,
        t: 0,
        K: T.map(
          (p, i) =>
            new Crapaud({
              p,
              h: Sphere.capAuHasard(p),
              head: null,
              i,
              k: 0,
              w: rnd(0, 2),
              sa: 0,
              y: 0,
              st: 'va',
              z: rnd(0.85, 1.2),
              pmy: 0.04
            })
        )
      };
      for (const k of C.K) k.head = k.h;
      this.noter('crapauds', c);
    }
    C.t += dt;
    const jour = pmEl(C.m) > 0.1;
    let ar = 0;
    for (const k of C.K) {
      k.moving = 0;
      k.k = clamp(k.k + (C.fin ? -1 : 1) * dt * 0.5, 0, 1);
      if (k.st === 'mare') {
        ar++;
        k.w -= dt;
        if (k.w <= 0) {
          k.w = rnd(3, 8);
          k.co = 1.2;
          if (Math.random() < 0.5) Sons.voix('frog', k.p, '', 1);
        }
        k.co = Math.max(0, (k.co || 0) - dt);
        continue;
      }
      if (k.sa > 0) {
        k.sa -= dt;
        const o = offsetTo(C.m, _g7a.set(1, 0, 0).addScaledVector(C.m, -C.m.x).normalize(), k.i * 2.4, 0.006 + 0.0062 * (k.i % 4), _g7b);
        Animal.marcherVers(k, k.but || (k.but = o.clone()), 0.03, dt, q => Planete.altitude(q) > -0.012);
        k.done = false;
        k.moving = 1;
        k.y = 0.035 * Math.sin(Math.PI * clamp(k.sa / 0.42, 0, 1));
        const h = Planete.altitude(k.p);
        if (h < -0.002 || k.p.dot(k.but) > Math.cos(0.013)) {
          k.st = 'mare';
          k.y = 0;
          k.w = rnd(1, 5);
          if (!C.vu) {
            C.vu = 1;
            this.noter('crapmare', k.p);
          }
        }
      } else {
        k.y = 0;
        if ((k.w -= dt) <= 0) {
          k.w = rnd(0.5, 1.5);
          k.sa = 0.42;
        }
      }
    }
    if (jour || C.t > 200) C.fin = (C.fin || 0) + dt;
    if (C.fin > 4) this.C = null;
  }

  vivreRonds(dt) {
    for (const r of this.R) {
      const w = (ecosysteme.si === 2 && ecosysteme.f > 0.12) || (ecosysteme.si === 3 && ecosysteme.f < 0.06) ? 1 : 0;
      r.k = clamp(r.k + ((w ? 1 : -1) * dt) / 26, 0, 1);
      if (r.k > 0.95 && !r.vu) {
        r.vu = 1;
        this.noter('rond', r.p);
      }
      if (r.k <= 0) r.vu = 0;
      if (r.k > 0.9 && pmEl(r.p) < -0.15) Carnet.remarquer('champluit', r.p);
    }
  }

  toucher(p) {
    if (!this.on) return;
    for (const s of this.S) if (s.p.dot(p) > Math.cos(0.02)) s.pe = 5;
    for (const W of this.W) if (W.st === 'guet' && W.u >= 1 && W.p.dot(p) > Math.cos(0.016)) W.pt = 0;
    for (const V of this.V) for (const f of V.F) if (f.p.dot(p) > Math.cos(0.02)) f.off = 6;
  }

  compterVies() {
    const L = [],
      a = (k, p, w, o) => L.push({ k, p, w, d: 12.7, gr: 1, o });
    if (!this.on || relief.play) return L;
    grandPrintemps.compterVies(a);
    grandEte.compterVies(a);
    grandAutomne.compterVies(a);
    savane.compterVies(a);
    bushAustralien.compterVies(a);
    jungle.compterVies(a);
    for (const g of REGISTRE) if (g.vies) g.vies(a);
    for (const W of this.W) if (W.st !== 'nid') a('araignee', W.p, W.st === 'guet' ? (pmRosee(W.p) > 0.5 ? 6 : 1.2) : 4, W);
    const s = this.S.filter(s => s.k > 0.8);
    for (const e of s.slice(0, 3)) a('escargot', e.p, e.bi > 0 ? 4 : 1.2, e);
    for (const P of this.P) if (P.st !== 'oeuf' && ecosysteme.si < 3) a('chenille', P.p, P.st === 'eclot' ? 14 : 1.6, P);
    for (const l of this.L)
      if (l.st !== 'jour' && l.M[0].k > 0.5) a('lucane', l.M[0].p, l.st === 'lutte' || l.st === 'jete' ? 12 : 3, l.M[0]);
    for (const V of this.V) if (V.F[0].k > 0.5) a('verluisant', V.c, 5, V.F[0]);
    for (const B of this.B) if (B.S.length) a('sphinx', B.c, 5, B.S[0]);
    if (this.G) a('grandpaon', this.G.p, 11, this.G);
    if (this.C && !this.C.fin) a('crapaud', this.C.K[0].p, 10, this.C.K[0]);
    for (const r of this.R) if (r.k > 0.8) a('rondsorciere', r.p, 3, r);
    return L;
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t) => L.push({ k, p: o.p, o, t });
    for (const W of this.W)
      if (W.st !== 'nid')
        at(
          'araignee',
          W,
          W.st === 'tisse'
            ? 'Une épeire tisse, un fil après l’autre'
            : W.st === 'mange'
              ? 'Elle mange sa vieille toile. Rien ne se perd'
              : W.st === 'sent'
                ? 'Un fil a bougé. Elle écoute avec ses pattes'
                : W.st === 'court'
                  ? 'Elle court vers ce qui tremble'
                  : W.st === 'emballe'
                    ? 'Elle emballe sa prise dans la soie'
                    : W.st === 'porte'
                      ? 'Le repas, au milieu de la toile'
                      : pmRosee(W.p) > 0.5
                        ? 'La rosée a compté tous les fils'
                        : 'Une épeire attend au centre de sa toile'
        );
    for (const s of this.S)
      at(
        'escargot',
        s,
        s.bi > 0
          ? 'Deux escargots se saluent, du bout des cornes'
          : s.k < 0.4
            ? ecosysteme.si === 3
              ? 'Un escargot, porte fermée jusqu’au printemps'
              : 'Un escargot attend la pluie, bien fermé'
            : 'Un escargot. Il laisse son chemin derrière lui'
      );
    for (const P of this.P)
      if (P.st !== 'oeuf')
        at(
          'chenille',
          P,
          P.st === 'mange'
            ? 'Une chenille mange, mange, et mange encore'
            : P.st === 'pend'
              ? 'La chenille s’est accrochée, la tête en bas'
              : P.st === 'chrys'
                ? P.mur > 0.7
                  ? 'On voit déjà les ailes à travers'
                  : 'Une chrysalide. Dedans, tout recommence'
                : 'Il attend que ses ailes sèchent'
        );
    for (const l of this.L)
      for (const m of l.M)
        if (m.k > 0.4)
          at(
            'lucane',
            m,
            l.st === 'lutte'
              ? m.j === 2
                ? 'Elle regarde, ou fait semblant de ne pas regarder'
                : 'Deux lucanes, mandibules mêlées'
              : l.st === 'jete' && m === l.pe
                ? 'Sur le dos ! Il pédale dans le vide'
                : m.j === 2
                  ? 'Une femelle lucane'
                  : 'Un lucane, le cerf-volant du soir'
          );
    for (const V of this.V) for (const f of V.F) if (f.k > 0.4) at('verluisant', f, 'Un ver luisant : elle allume sa lampe et attend');
    for (const B of this.B) {
      if (B.ok)
        for (const f of B.F)
          at('belledenuit', f, f.o > 0.6 ? 'Une belle-de-nuit, ouverte pour les papillons' : 'Une belle-de-nuit, fermée jusqu’au soir');
      for (const m of B.S)
        at(
          'sphinx',
          m,
          m.st === 'tombe'
            ? 'Il a entendu la chauve-souris, et s’est laissé tomber'
            : m.st === 'boit'
              ? 'Un sphinx boit sans se poser'
              : 'Un sphinx cherche les fleurs blanches'
        );
    }
    const G = this.G;
    if (G) {
      at('grandpaon', G, G.la ? 'Ils se sont trouvés' : 'Une femelle grand paon appelle, sans un son');
      for (const m of G.M)
        at(
          'grandpaon',
          m,
          m.st === 'pose'
            ? 'Le premier arrivé'
            : m.su > 0
              ? 'Il tient l’odeur, et remonte le vent'
              : 'Il a perdu l’odeur : il zigzague pour la retrouver'
        );
    }
    if (this.C)
      for (const k of this.C.K)
        at('crapaud', k, k.st === 'mare' ? 'Un crapaud chante dans la mare où il est né' : 'Un crapaud en route vers sa mare');
    for (const r of this.R)
      if (r.k > 0.5) at('rondsorciere', r, Horloge.faitNuit(r.p) ? 'Le rond de sorcière luit doucement' : 'Un rond de sorcière');
  }

  contexte(C, vc) {
    if (!this.on) return;
    const pr = positionDeVue.d < 14.5 || vieNocturne.k > 0,
      n = (p, a = 0.09) => pr && p.dot(vc) > Math.cos(a);
    Object.assign(C, {
      araignee: this.W.some(W => W.st !== 'nid' && n(W.p)),
      escargot: this.S.some(s => s.k > 0.7 && n(s.p)),
      chenille: this.P.some(P => P.st !== 'oeuf' && n(P.p)),
      lucane: this.L.some(l => l.M[0].k > 0.6 && n(l.c)),
      verluisant: this.V.some(V => V.F[0].k > 0.6 && n(V.c, 0.16)),
      belledenuit: this.B.some(B => B.F[0].o > 0.7 && n(B.c)),
      sphinx: this.B.some(B => B.S.some(m => n(m.p))),
      grandpaon: !!this.G && n(this.G.p, 0.2),
      crapaud: !!this.C && this.C.K.some(k => n(k.p, 0.14)),
      rondsorciere: this.R.some(r => r.k > 0.8 && n(r.p))
    });
  }
}
var petitsMondesDeNuit = new PetitsMondesDeNuit();
const PMC = SUR_TELEPHONE
  ? { web: 4, esc: 7, che: 4, luc: 2, ver: 3, bel: 3, crap: 8, herbe: 420, sil: 2 }
  : { web: 6, esc: 11, che: 6, luc: 3, ver: 4, bel: 4, crap: 13, herbe: 950, sil: 3 };
const _g7a = new V3(),
  _g7b = new V3(),
  _g7c = new V3(),
  _g7d = new V3(),
  _g7K = new THREE.Color(),
  _g7M = new THREE.Matrix4(),
  _g7N = new THREE.Matrix4();
const pmLeve = p => p.z * directionDuSoleil.x - p.x * directionDuSoleil.z > 0,
  pmEl = p => p.dot(directionDuSoleil);
/* la rosée : elle se pose en fin de nuit et s'en va avec le premier soleil */
const pmRosee = p => (ecosysteme.si === 3 ? 0 : pmLeve(p) ? clamp((pmEl(p) + 0.5) * 4, 0, 1) * clamp((0.42 - pmEl(p)) * 5, 0, 1) : 0);
const pmBas = q => Planete.convientAuxFleurs(q) && Planete.altitude(q) > 0.016 && !Planete.estMouille(q, 0.012),
  pmPres = a => p => p.dot(contemplation.vc) > Math.cos(a);

/* ---------- la caméra au ras du sol ---------- */
const rsP = new V3(),
  rsL = new V3(),
  rsU = new V3(),
  rsA = new V3();
const rsOk = q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.0015 || Planete.estGelee(q);
function rsVise() {
  if (confortDeVue.fol) return rsOk(faceAuCiel) ? faceAuCiel.clone() : null;
  const p = plongee.mx !== undefined ? pickDir(plongee.mx, plongee.my) : null;
  return p && Sphere.distance(p, faceAuCiel) < 0.3 ? (rsOk(p) ? p.clone() : null) : rsOk(faceAuCiel) ? faceAuCiel.clone() : null;
}

function rsPas(h, d) {
  for (const a of [0, 0.5, -0.5, 1, -1, 1.4, -1.4]) {
    offsetTo(faceAuCiel, h, a, d * Math.cos(a * 0.8), _oc);
    if (rsOk(_oc)) {
      faceAuCiel.copy(_oc);
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
      Regard.relireLesAngles();
      return;
    }
  }
}

const rsPres = k =>
  ['sheep', 'deer', 'stag', 'camel', 'wolf', 'bear', 'boar', 'lynx', 'bouquetin', 'heron', 'flamant', 'elephant'].includes(k)
    ? 1.5
    : {
        escargot: 0.34,
        lucane: 0.32,
        chenille: 0.45,
        araignee: 0.45,
        crapaud: 0.42,
        pisaure: 0.4,
        cigale: 0.42,
        moineau: 0.5,
        etourneau: 0.55,
        hamster: 0.45,
        limace: 0.32,
        cepe: 0.42,
        gerboise: 0.42,
        piqueboeuf: 0.42,
        indicateur: 0.45,
        girafe: 1.9,
        kangourou: 1.15,
        emeu: 1.15,
        koala: 0.6,
        ornitho: 0.5,
        echidne: 0.45,
        wombat: 0.6,
        kooka: 0.5,
        cacatoes: 0.5,
        jardinier: 0.45,
        jaguar: 1.2,
        capybara: 0.95,
        caiman: 1,
        paresseux: 0.7,
        sapajou: 0.6,
        agouti: 0.5,
        toucan: 0.55,
        aras: 0.6,
        colibri: 0.34,
        tapir: 1.3,
        tamanoir: 1.15,
        dendrobate: 0.3,
        coupefeuille: 0.35,
        morpho: 0.42,
        jacana: 0.45,
        violoniste: 0.3,
        periophtalme: 0.3,
        ibisrouge: 0.6,
        lamantin: 1,
        archerp: 0.35,
        requincitron: 0.4,
        raton: 0.6,
        paletuvier: 1,
        tapismousse: 0.3,
        tardigrade: 0.16,
        cloporte: 0.22,
        vessedeloup: 0.26,
        sauterelle: 0.26,
        mante: 0.3,
        tenebrion: 0.3,
        gouttetombe: 0.24,
        champinuit: 0.28,
        loutremer: 0.4,
        oursin: 0.8,
        hippocampe: 1,
        gorette: 0.7,
        choucas: 0.8,
        brumevallee: 0.3,
        nuagechapeau: 0.3,
        arbredrapeau: 0.5,
        zebre: 1.35,
        gnou: 1.35,
        piste: 0.4,
        arbrisseau: 0.5,
        fauvettelisiere: 0.3,
        volcan: 2.6,
        iguanemarin: 0.3,
        fregate: 0.7,
        tortuegeante: 0.55,
        ohia: 0.8,
        fougereile: 0.25,
        bassin: 0.5,
        etoilemer: 0.24,
        anemone: 0.2,
        ermite: 0.2,
        huitrier: 0.4,
        gravelot: 0.24,
        oyat: 0.3,
        macareux: 0.38,
        mouette: 0.42,
        goeland: 0.75,
        falaise: 1.6,
        milan: 0.75,
        picnoir: 0.32,
        perdrix: 0.36,
        pinlande: 1.2,
        bruyere: 0.3,
        epilobe: 0.3,
        morille: 0.2,
        remiz: 0.3,
        sourismoisson: 0.2,
        crecerelle: 0.5,
        belledame: 0.22,
        macaque: 0.5,
        saule: 1.3,
        bouleau: 1.3,
        cerisier: 1.1,
        geyser: 1.2,
        sourcechaude: 1,
        iceberg: 1.3,
        coquelicot: 0.3,
        lavande: 0.3,
        fleurdesert: 0.25,
        virevoltant: 0.3,
        lanterne: 0.4,
        baudroie: 0.42,
        cachalot: 1.6,
        calmar: 0.8,
        dumbo: 0.34,
        cteno: 0.3,
        siphono: 0.7,
        requinbaleine: 1.5,
        osedax: 1,
        myxine: 1,
        boeufmusque: 1,
        loupblanc: 0.85,
        renardpolaire: 0.6,
        harfang: 0.6,
        lemming: 0.24,
        lagopede: 0.42,
        renne: 0.95,
        sterne: 0.5,
        linaigrette: 0.3,
        pavotarctique: 0.28,
        guepier: 0.42,
        cocotier: 1,
        orchidee: 0.32
      }[k] || 0.62;
function rsNear(n) {
  if (camera.near !== n) {
    camera.near = n;
    camera.updateProjectionMatrix();
  }
}
/* pas d'œil dans un tronc ni dans un rocher : on glisse à côté */
function rsBord(q) {
  const f = (p, r) => {
    const d = Sphere.distance(p, q);
    if (d >= r || d < 1e-5) return;
    rsA.copy(q).sub(p).normalize();
    q.copy(p).addScaledVector(rsA, r).normalize();
  };
  for (const t of arbres) if (!t.dead && t.p.dot(q) > 0.994) f(t.p, Dessin.rayonDuTronc(t, 0) + 0.013);
  for (const r of rochers) if (r.p.dot(q) > 0.994) f(r.p, 0.012 + 0.02 * r.s * Math.min(1.4, 0.42 + r.amt * 0.3));
  for (const n of vieDesFourmis.nests) f(n.p, 0.034);
  for (const c of CACTI) if (c.p.dot(q) > 0.994) f(c.p, c.r + 0.024);
  for (const e of contemplation.walkers) if (e.p.dot(q) > 0.994) f(e.p, 0.03);
}

/* au ras du sol, on désigne ce que touche vraiment le doigt */
function rsPick() {
  let b = null,
    bd = 0.09;
  for (const o of contemplation.lookAll()) {
    if (o.p.dot(faceAuCiel) < Math.cos(0.35)) continue;
    const y = o.o && o.o.pmy ? o.o.pmy : 0.05;
    rsA.copy(o.p).multiplyScalar(Planete.rayonDuSol(o.p) + y);
    const t = rsA.distanceTo(camera.position),
      d = Math.sqrt(ray.ray.distanceSqToPoint(rsA)) - t * 0.02;
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  plongee.pk = b;
  if (b) return b.p.clone();
  const h = ray.ray.intersectSphere(rsS.set(rsA.set(0, 0, 0), Planete.rayonDuSol(faceAuCiel)), rsA);
  return h ? h.clone().normalize() : null;
}
const rsS = new THREE.Sphere();

/* ---------- les formes ---------- */
const pmM = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
const pmFil = Forme.enNombre(
    new THREE.BoxGeometry(1, 1, 1),
    PMC.web * 112,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false })
  ),
  pmGou = Forme.enNombre(Forme.sphere(0.0036, 6, 5), PMC.web * 80 + 260, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
const pmTige = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.004, 0.0065, 0.34, 5), '#8a6a42', pmM(0, 0.17, 0)],
    [Forme.cylindre(0.002, 0.003, 0.07, 4), '#8a6a42', pmM(0.016, 0.25, 0, 1, 1, 1, 0, 0, -0.7)]
  ]),
  PMC.web * 2,
  0.0025
);
const pmAra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 9, 7), '#a5622c', pmM(0, 0, -0.012, 0.9, 0.8, 1.15)],
    [Forme.sphere(0.0035, 5, 4), '#f7e8c8', pmM(0, 0.0085, -0.012)],
    [Forme.sphere(0.003, 5, 4), '#f7e8c8', pmM(0, 0.0075, -0.02)],
    [Forme.sphere(0.0068, 7, 6), '#6b3d1c', pmM(0, 0, 0.004)],
    ...[1, -1].flatMap(k =>
      [1.25, 0.45, -0.4, -1.2].flatMap(a => [
        [
          Forme.boite(0.02, 0.0019, 0.0019),
          '#4b2a14',
          pmM(k * Math.cos(a) * 0.013, 0.006, 0.003 + Math.sin(a) * 0.013, 1, 1, 1, 0, -k * a, k * 0.5)
        ],
        [
          Forme.boite(0.022, 0.0015, 0.0015),
          '#7a4a26',
          pmM(k * Math.cos(a) * 0.03, 0.003, 0.003 + Math.sin(a) * 0.03, 1, 1, 1, 0, -k * a, -k * 0.65)
        ]
      ])
    )
  ]),
  PMC.web,
  0.0015
);
const pmMou = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.006, 6, 5), '#3a4048', pmM(0, 0, 0, 0.9, 0.9, 1.4)],
      [Forme.boite(0.012, 0.001, 0.006), '#dfe9f2', pmM(0.007, 0.004, -0.002)],
      [Forme.boite(0.012, 0.001, 0.006), '#dfe9f2', pmM(-0.007, 0.004, -0.002)]
    ]),
    PMC.web
  ),
  pmCoc = Forme.enNombre(Forme.sphere(0.009, 8, 6), PMC.web);
const pmEscC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 6), '#cdb48f', pmM(0, 0.009, 0, 0.62, 0.5, 2.1)],
      [Forme.cone(0.008, 0.03, 6), '#cdb48f', pmM(0, 0.006, -0.042, 1, 1, 0.5, -Math.PI / 2)],
      [Forme.cylindre(0.0016, 0.002, 0.022, 5), '#cdb48f', pmM(0.006, 0.024, 0.034, 1, 1, 1, 0.5, 0, -0.25)],
      [Forme.cylindre(0.0016, 0.002, 0.022, 5), '#cdb48f', pmM(-0.006, 0.024, 0.034, 1, 1, 1, 0.5, 0, 0.25)],
      [Forme.sphere(0.0027, 5, 4), '#3a2c20', pmM(0.009, 0.034, 0.04)],
      [Forme.sphere(0.0027, 5, 4), '#3a2c20', pmM(-0.009, 0.034, 0.04)]
    ]),
    PMC.esc,
    0.002
  ),
  pmEscS = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 11, 8), '#ffffff', pmM(0, 0.024, -0.008, 0.72, 1, 1.05)],
      ...[1, -1].flatMap(k =>
        [
          [0.0172, 0.0095],
          [0.0105, 0.0135],
          [0.004, 0.0155]
        ].map(([r, x]) => [new THREE.TorusGeometry(r, 0.0021, 5, 16), '#7a4e2c', pmM(k * x, 0.024, -0.008, 1, 1, 1, 0, Math.PI / 2)])
      )
    ]),
    PMC.esc,
    0.002
  );
const pmTra = Forme.enNombre(
  new THREE.CircleGeometry(0.0085, 7).rotateX(-Math.PI / 2),
  170,
  new THREE.MeshBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0.32, depthWrite: false })
);
const pmPla = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.006, 0.3, 6), '#5d9a3c', pmM(0, 0.15, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.012, 7, 5),
        i % 2 ? '#e79ac0' : '#f3bcd6',
        pmM(0.014 * Math.cos(i * 1.26), 0.305, 0.014 * Math.sin(i * 1.26))
      ]),
      [Forme.sphere(0.012, 7, 5), '#f6cfe2', pmM(0, 0.316, 0)]
    ]),
    PMC.che,
    0.0025
  ),
  pmFeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 5), '#6fb548', pmM(0.036, 0, 0, 1.25, 0.1, 0.6)],
      [Forme.boite(0.07, 0.0025, 0.003), '#4c8a30', pmM(0.036, 0.003, 0)]
    ]),
    PMC.che * 4,
    0.002
  );
const pmChe = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0088, 7, 6), '#f4f0d6', pmM(0, 0, 0)],
      [Forme.cylindre(0.0092, 0.0092, 0.003, 8), '#1f1f1f', pmM(0, 0, 0.0022, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0091, 0.0091, 0.002, 8), '#e9b52c', pmM(0, 0, -0.003, 1, 1, 1, Math.PI / 2)]
    ]),
    PMC.che * 8,
    0.0012
  ),
  pmChr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.013, 9, 8), '#ffffff', pmM(0, -0.018, 0, 0.85, 1.35, 0.85)],
      [Forme.cone(0.008, 0.018, 7), '#ffffff', pmM(0, -0.036, 0, 1, 1, 1, Math.PI)],
      [Forme.cylindre(0.0012, 0.0012, 0.01, 4), '#2a2a2a', pmM(0, 0.003, 0)]
    ]),
    PMC.che,
    0.0018
  );
const pmPap = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.03, 0.03, 0.002, 9), '#1d1512', pmM(k * 0.032, 0, 0.012, 1.15, 1, 0.75, 0, k * 0.35)],
      [Forme.cylindre(0.0235, 0.0235, 0.003, 9), '#ea741c', pmM(k * 0.031, 0, 0.0115, 1.15, 1, 0.7, 0, k * 0.35)],
      [Forme.cylindre(0.023, 0.023, 0.002, 9), '#1d1512', pmM(k * 0.022, 0, -0.02)],
      [Forme.cylindre(0.0185, 0.0185, 0.003, 9), '#f39a38', pmM(k * 0.021, 0, -0.0195)]
    ]),
    PMC.che
  )
);
const pmLuc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 9, 7), '#5a2c18', pmM(0, 0.014, -0.014, 0.85, 0.62, 1.35)],
      [Forme.boite(0.001, 0.003, 0.044), '#2c140a', pmM(0, 0.0245, -0.015)],
      [Forme.sphere(0.0135, 8, 6), '#3a1c10', pmM(0, 0.014, 0.013, 1.05, 0.7, 0.8)],
      [Forme.sphere(0.0095, 7, 6), '#2a140c', pmM(0, 0.014, 0.025, 1.2, 0.7, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.boite(0.004, 0.004, 0.024), '#7a3a1c', pmM(k * 0.009, 0.015, 0.04, 1, 1, 1, 0, k * 0.3)],
        [Forme.boite(0.0035, 0.0035, 0.014), '#7a3a1c', pmM(k * 0.0075, 0.015, 0.055, 1, 1, 1, 0, -k * 0.7)]
      ])
    ]),
    PMC.luc * 3,
    0.002
  ),
  pmPat = Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.022, 0.0022, 0.0022), '#241008', pmM(0.011, 0, 0)],
      [Forme.boite(0.014, 0.002, 0.002), '#241008', pmM(0.025, -0.005, 0, 1, 1, 1, 0, 0, -0.9)]
    ]),
    PMC.luc * 18
  );
const pmVer = Forme.enNombre(Forme.assembler([[Forme.sphere(0.007, 7, 5), '#6a5236', pmM(0, 0, 0.004, 0.8, 0.5, 1.9)]]), PMC.ver * 5),
  pmLan = Forme.enNombre(Forme.sphere(0.0065, 7, 5), PMC.ver * 5 + 24, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  pmHal = Forme.enNombre(
    new THREE.PlaneGeometry(2, 2),
    PMC.ver * 5 + 70,
    new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0.75, ...LUEUR, depthWrite: false })
  );
const pmBel = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0035, 0.005, 0.17, 5), '#4f8a4a', pmM(0, 0.085, 0)],
      [Forme.sphere(0.02, 7, 4), '#4f8a4a', pmM(0.022, 0.05, 0, 1.2, 0.15, 0.6)],
      [Forme.sphere(0.02, 7, 4), '#4f8a4a', pmM(-0.022, 0.075, 0.004, 1.2, 0.15, 0.6)]
    ]),
    PMC.bel * 6,
    0.0025
  ),
  pmBel2 = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.017, 7, 5),
        '#fffbe6',
        pmM(0.017 * Math.cos((i * TAU) / 5), 0.006, 0.017 * Math.sin((i * TAU) / 5), 1, 0.3, 0.85, 0, (-i * TAU) / 5)
      ]),
      [Forme.sphere(0.0065, 6, 5), '#ffe27a', pmM(0, 0.01, 0)]
    ]),
    PMC.bel * 6,
    0.002
  );
const pmSph = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.011, 8, 6), '#9a7f73', pmM(0, 0, 0, 0.85, 0.85, 2)],
    [Forme.sphere(0.0085, 7, 5), '#b89c8c', pmM(0, 0.002, 0.021)],
    [Forme.boite(0.0012, 0.0012, 0.034), '#4a3a34', pmM(0, -0.004, 0.044, 1, 1, 1, 0.35)],
    [Forme.boite(0.0012, 0.0012, 0.016), '#d8c4b4', pmM(0.005, 0.008, 0.032, 1, 1, 1, -0.4, 0.4)],
    [Forme.boite(0.0012, 0.0012, 0.016), '#d8c4b4', pmM(-0.005, 0.008, 0.032, 1, 1, 1, -0.4, -0.4)]
  ]),
  26,
  0.002
);
const pmSpA = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 4), '#a58a76', pmM(k * 0.03, 0, 0.005, 1.2, 0.06, 0.55, 0, k * 0.3)],
      [Forme.sphere(0.016, 7, 4), '#e09a8e', pmM(k * 0.018, -0.0005, -0.014, 1, 0.07, 0.8)],
      [Forme.sphere(0.005, 6, 4), '#3d2c3c', pmM(k * 0.034, 0.0014, 0.003, 1, 0.2, 1)],
      [Forme.sphere(0.0022, 5, 4), '#f7ead2', pmM(k * 0.034, 0.0022, 0.003, 1, 0.3, 1)]
    ]),
    26
  )
);
const pmCra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 10, 8), '#8d6b43', pmM(0, 0.021, 0, 0.95, 0.72, 1.15)],
    [Forme.sphere(0.017, 8, 6), '#94744a', pmM(0, 0.029, 0.024, 1.1, 0.75, 0.9)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.006, 7, 6), '#e0a92c', pmM(k * 0.012, 0.04, 0.027)],
      [Forme.sphere(0.003, 5, 4), '#17120c', pmM(k * 0.0155, 0.041, 0.029, 0.7, 1, 1)],
      [Forme.sphere(0.011, 7, 5), '#7d5e3a', pmM(k * 0.024, 0.011, -0.015, 0.8, 0.7, 1.4)],
      [Forme.boite(0.007, 0.02, 0.007), '#7d5e3a', pmM(k * 0.02, 0.01, 0.02, 1, 1, 1, 0, 0, k * 0.3)]
    ]),
    ...[
      [0, 0.041, -0.006],
      [0.011, 0.038, -0.012],
      [-0.012, 0.038, -0.004],
      [0.008, 0.039, 0.008],
      [-0.006, 0.038, -0.02]
    ].map(q => [Forme.sphere(0.0035, 5, 4), '#6c4f2e', pmM(...q)]),
    [Forme.sphere(0.017, 8, 6), '#d8c39a', pmM(0, 0.014, 0.02, 1, 0.6, 0.9)]
  ]),
  PMC.crap,
  0.0025
);
const pmRon = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0055, 0.0075, 0.034, 6), '#efe8dc', pmM(0, 0.017, 0)],
    [new THREE.SphereGeometry(0.021, 9, 6, 0, TAU, 0, Math.PI / 2), '#e9dcc4', pmM(0, 0.03, 0, 1, 0.8, 1)],
    [Forme.cylindre(0.019, 0.012, 0.004, 9), '#cbb89c', pmM(0, 0.029, 0)]
  ]),
  26,
  0.002
);
const pmHer = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.0062, 0.1 + 0.025 * (i % 3), 4),
        i % 2 ? '#ffffff' : '#dfeccf',
        pmM(0.013 * Math.cos(i * 1.3), 0.05, 0.013 * Math.sin(i * 1.3), 1, 1, 0.45, 0.28 * Math.sin(i * 1.3), 0, -0.28 * Math.cos(i * 1.3))
      ])
    ),
    PMC.herbe
  ),
  pmTre = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0018, 0.002, 0.034, 4), '#7dbb55', pmM(0, 0.017, 0)],
      ...[0, 1, 2].map(i => [
        Forme.sphere(0.0105, 6, 4),
        '#ffffff',
        pmM(0.01 * Math.cos((i * TAU) / 3), 0.035, 0.01 * Math.sin((i * TAU) / 3), 1, 0.18, 0.85, 0, (-i * TAU) / 3)
      ])
    ]),
    Math.round(PMC.herbe / 4)
  ),
  pmCai = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.013, 6, 5), '#ffffff', pmM(0, 0.004, 0, 1.2, 0.6, 0.9)],
      [Forme.sphere(0.007, 5, 4), '#e8e2d6', pmM(0.02, 0.002, 0.009, 1, 0.6, 1.2)]
    ]),
    Math.round(PMC.herbe / 5)
  );
const pmAll = [
  pmFil,
  pmGou,
  pmTige,
  pmAra,
  pmMou,
  pmCoc,
  pmEscC,
  pmEscS,
  pmTra,
  pmPla,
  pmFeu,
  pmChe,
  pmChr,
  ...pmPap,
  pmLuc,
  pmPat,
  pmVer,
  pmLan,
  pmHal,
  pmBel,
  pmBel2,
  pmSph,
  ...pmSpA,
  pmCra,
  pmRon,
  pmHer,
  pmTre,
  pmCai
];
/* une toile d'épeire : le cadre et les rayons d'abord, puis la spirale, du bord vers le milieu */
const PMT = (() => {
  const S = [],
    N = 11,
    r0 = 0.112,
    w = i => 0.012 * Math.sin(i * 2.7);
  const pt = (i, r) => {
      const a = (i * TAU) / N + 0.2 * w(i) * 10;
      return [Math.cos(a) * r * (1.12 + w(i)), Math.sin(a) * r];
    },
    seg = (a, b, t) =>
      S.push({
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        l: Math.hypot(a[0] - b[0], a[1] - b[1]),
        a: Math.atan2(b[1] - a[1], b[0] - a[0]),
        ex: b[0],
        ey: b[1],
        t
      });
  for (const [i, x, y] of [
    [1, 0.145, 0.15],
    [4, -0.145, 0.14],
    [7, -0.145, -0.12],
    [10, 0.145, -0.12]
  ])
    seg([x, y], pt(i, r0), 1);
  for (let i = 0; i < N; i++) seg([0, 0], pt(i, r0 * 1.02), 1);
  const T = 7;
  for (let t = 0; t < T; t++)
    for (let i = 0; i < N; i++) {
      const f = u => r0 * (1 - (0.87 * u) / (T * N));
      seg(pt(i, f(t * N + i)), pt(i + 1, f(t * N + i + 1)), 0);
    }
  return S;
})();

/* ---------- naissance de ce petit monde ---------- */

function pmStart() {
  meVierge();
  [
    pmStart0,
    jdStart,
    plReset,
    pfReset,
    gnReset,
    epReset,
    etReset,
    otReset,
    knReset,
    ozReset,
    jgReset,
    ...REGISTRE.map(g => g.reset),
    rnReset
  ].forEach((f, i) => {
    memoireDePlanete.tirer(i + 1);
    f();
  });
}
function pmStart0() {
  vieNocturne.recommencer();
  if (!cercleDeVie.on && !alliances.on) return;
  petitsMondesDeNuit.on = 1;
  store.get('czSol').then(v => {
    if (v) vieNocturne.vu = 1;
  });
  const far = (L, q, a) => L.every(o => (o.p || o.c).dot(q) < Math.cos(a)),
    lieu = (L, a, ok = pmBas) =>
      Sphere.chercherLieu(
        q =>
          ok(q) &&
          far(L, q, a) &&
          !arbres.some(t => t.p.dot(q) > Math.cos(0.03)) &&
          !rochers.some(r => r.p.dot(q) > Math.cos(0.032)) &&
          !vieDesFourmis.nests.some(n => n.p.dot(q) > Math.cos(0.05)),
        900
      );
  for (let i = 0; i < PMC.web; i++) {
    const p = lieu(petitsMondesDeNuit.W, 0.3);
    if (p)
      petitsMondesDeNuit.W.push(
        new Epeire({ p, h: Sphere.capAuHasard(p), u: rnd(0.2, 1), st: 'guet', t: 0, pt: rnd(15, 50), x: 0, y: 0, a: 0, pmy: 0.17 })
      );
  }
  for (let i = 0; i < PMC.esc; i++) {
    const o = i % 2 && petitsMondesDeNuit.S[i - 1],
      p = o ? Sphere.autourDe(o.p, 0.03, pmBas, 10) || o.p.clone() : lieu(petitsMondesDeNuit.S, 0.25);
    if (p)
      petitsMondesDeNuit.S.push(
        new Escargot({
          p,
          h: Sphere.capAuHasard(p),
          head: null,
          k: 0,
          t: rnd(0, 9),
          i,
          z: rnd(0.85, 1.25),
          c: new THREE.Color(pick(['#e8c48c', '#d99a5c', '#f0dcae', '#c98a6a'])),
          d: 0,
          pmy: 0.03
        })
      );
  }
  for (const s of petitsMondesDeNuit.S) s.head = s.h;
  for (let i = 0; i < PMC.che; i++) {
    const p = lieu(petitsMondesDeNuit.P, 0.3);
    if (p)
      petitsMondesDeNuit.P.push(
        new Chenille({
          p,
          h: Sphere.capAuHasard(p),
          st: i % 3 ? 'oeuf' : 'mange',
          t: rnd(0, 20),
          g: 0.3,
          y: 0.06,
          f: [1, 1, 1, 1],
          ph: rnd(0, 9),
          pmy: 0.17
        })
      );
  }
  for (let i = 0; i < PMC.luc; i++) {
    const t = pick(arbres.filter(t => t.amt >= 1.5 && !t.dead && far(petitsMondesDeNuit.L, t.p, 0.4))),
      c = t && Sphere.autourDe(t.p, 0.05, q => pmBas(q) && q.dot(t.p) < Math.cos(0.03), 20);
    if (c)
      petitsMondesDeNuit.L.push({
        c,
        p: c,
        M: [0, 1, 2].map(j => {
          const p = Sphere.autourDe(c, 0.03, pmBas, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), j, w: 0, y: 0, rl: 0, pt: 0, pmy: 0.03 };
        }),
        st: 'jour',
        t: 0
      });
  }
  for (let i = 0; i < PMC.ver; i++) {
    const c = lieu(petitsMondesDeNuit.V, 0.35, q => pmBas(q) && Planete.bruitDeForet(q) > -0.1) || lieu(petitsMondesDeNuit.V, 0.3);
    if (c)
      petitsMondesDeNuit.V.push({
        c,
        p: c,
        F: Array.from({ length: 5 }, () => {
          const p = Sphere.autourDe(c, 0.045, pmBas, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), k: 0, y: rnd(0.015, 0.07), off: 0, pmy: 0.06 };
        }),
        m: null,
        t: rnd(5, 20)
      });
  }
  for (let i = 0; i < PMC.bel; i++) {
    const c = lieu(petitsMondesDeNuit.B, 0.35);
    if (c)
      petitsMondesDeNuit.B.push({
        c,
        p: c,
        F: Array.from({ length: 6 }, (_, j) => {
          const p = Sphere.autourDe(c, 0.028, pmBas, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), o: 0, s: rnd(0.85, 1.25), pmy: 0.17 };
        }),
        S: [],
        t: 0
      });
  }
  for (let i = 0; i < PMC.sil / 2 + 0.5; i++) {
    const c = lieu(petitsMondesDeNuit.R, 0.5, q => pmBas(q) && Planete.bruitDeForet(q) > 0.05) || lieu(petitsMondesDeNuit.R, 0.4);
    if (c)
      petitsMondesDeNuit.R.push({
        p: c,
        k: 0,
        M: Array.from({ length: 13 }, (_, j) => ({
          p: Sphere.decaler(c, 0.021 + rnd(-0.001, 0.001), (j * TAU) / 13, new V3()),
          z: rnd(0.75, 1.3),
          h: Sphere.capAuHasard(c)
        }))
      });
  }
}

/* ---------- l'épeire : elle tisse, elle attend, elle sent ---------- */

/* ---------- les escargots : la pluie est leur soleil ---------- */

/* ---------- la chenille, la chrysalide, le papillon ---------- */

/* ---------- les lucanes : deux armures, une seule place ---------- */

/* ---------- les vers luisants : elle allume, il descend, elle éteint ---------- */

/* ---------- les fleurs de nuit, les sphinx, et l'oreille contre le sonar ---------- */

/* ---------- le grand paon : remonter une odeur dans le noir (surge et zigzag, Baker) ---------- */

/* ---------- la nuit des crapauds : une seule fois, au printemps, vers la mare où ils sont nés ---------- */

function pmSim(dt) {
  if (!petitsMondesDeNuit.on || relief.play) return;
  petitsMondesDeNuit.c += dt;
  petitsMondesDeNuit.vivreToiles(dt);
  petitsMondesDeNuit.vivreEscargots(dt);
  petitsMondesDeNuit.vivreChenilles(dt);
  petitsMondesDeNuit.vivreLucanes(dt);
  petitsMondesDeNuit.vivreLanternes(dt);
  petitsMondesDeNuit.vivreNuit(dt);
  petitsMondesDeNuit.vivrePaon(dt);
  petitsMondesDeNuit.vivreCrapauds(dt);
  petitsMondesDeNuit.vivreRonds(dt);
}

/* ---------- l'herbe, vue d'en bas ---------- */
const RSR = 0.105;

/* ---------- le dessin ---------- */
const pmSc = (m, x, y = x, z = x) => m.multiply(_g7N.makeScale(x, y, z));
function pmHalo(p, r, s, c, i) {
  s *= 1.7;
  _g7M
    .makeRotationFromQuaternion(camera.quaternion)
    .scale(_zS.set(s, s, s))
    .setPosition(_g7a.copy(p).multiplyScalar(r));
  Dessin.ajouter(pmHal, _g7M, _g7K.set(c).multiplyScalar(i));
}
function pmFrame(rdt, now) {
  for (const m of pmAll) m.count = 0;
  if (!petitsMondesDeNuit.on || relief.play) return;
  const vc = contemplation.vc,
    pre = positionDeVue.d < 17 || vieNocturne.k > 0,
    cv = Math.cos(vieNocturne.k > 0.5 ? 0.3 : 0.55),
    see = p => p.dot(vc) > cv,
    lisse = (e, k) => {
      if (!e.vp || e.vp.dot(e.p) < 0.9997) e.vp = e.p.clone();
      else Dessin.suivreLeSol(e.vp, e.p, Math.min(1, rdt * k));
      return e.vp;
    };
  if (pre) {
    for (const W of petitsMondesDeNuit.W) {
      if (!see(W.p)) continue;
      const g = Planete.rayonDuSol(W.p),
        tr = W.sec > 0 ? 0.02 * Math.sin(now * 34) * Math.min(1, W.sec) : 0,
        br = 0.05 * leVent * Math.sin(now * 1.3 + W.pt);
      _g7b.crossVectors(W.p, W.h);
      for (const k of [1, -1]) {
        Dessin.repereEn(
          _g7a
            .copy(W.p)
            .addScaledVector(_g7b, k * 0.0145)
            .normalize(),
          W.h,
          Planete.rayonDuSol(_g7a) - 0.01,
          1
        );
        Dessin.ajouter(pmTige, _zM);
      }
      Dessin.repereEn(W.p, W.h, g + 0.17, 1, br + tr);
      _g7M.copy(_zM);
      const n = Math.floor(W.u * PMT.length),
        ros = pmRosee(W.p),
        ep = vieNocturne.k > 0.5 ? 0.0011 : 0.0022;
      for (let i = 0; i < n; i++) {
        const s = PMT[i];
        _sE.set(0, 0, s.a);
        _sC.makeRotationFromEuler(_sE).setPosition(s.x, s.y, 0);
        _sA.multiplyMatrices(_g7M, _sC);
        pmSc(_sA, s.l, ep * (s.t ? 1.3 : 1), ep);
        Dessin.ajouter(pmFil, _sA, _g7K.setScalar(s.t ? 0.95 : 0.8));
        if (ros > 0.15 && !s.t) {
          _sA.copy(_g7M).multiply(_g7N.makeTranslation(s.x, s.y - 0.001, 0.001));
          const z = ros * (0.55 + 0.45 * Math.sin(i * 7.3));
          pmSc(_sA, z);
          Dessin.ajouter(pmGou, _sA, _g7K.setHSL(0.55 + 0.1 * Math.sin(i), 0.7, 0.86 + 0.14 * Math.sin(now * 3 + i)));
        }
      }
      if (W.st !== 'nid') {
        _sE.set(-Math.PI / 2, 0, 0);
        _sC.makeRotationZ(W.a - Math.PI / 2).setPosition(W.x, W.y, 0.006);
        _sA.multiplyMatrices(_g7M, _sC);
        _sA.multiply(_g7N.makeRotationFromEuler(_sE.set(-Math.PI / 2, Math.PI, 0)));
        const mv = ['tisse', 'court', 'emballe'].includes(W.st);
        pmSc(_sA, 1 + (mv ? 0.06 * Math.sin(now * 22) : 0), 1, 1);
        Dessin.ajouter(pmAra, _sA);
      }
      if (W.m) {
        _sA.copy(_g7M).multiply(_g7N.makeTranslation(W.m.x, W.m.y, 0.006));
        if (W.m.k < 0.6) {
          _sB.makeRotationZ(W.st === 'sent' || W.st === 'court' ? 0.5 * Math.sin(now * 30) : 0);
          Dessin.ajouter(pmMou, _sL.multiplyMatrices(_sA, _sB));
        }
        if (W.m.k > 0.05) Dessin.ajouter(pmCoc, pmSc(_sA, W.m.k, W.m.k * 1.3, W.m.k), _g7K.set('#f4f1ea'));
      }
    }
    for (const s of petitsMondesDeNuit.S) {
      if (!see(s.p) || !(s.z > 0)) continue;
      lisse(s, 6);
      const u = Math.sin(now * 2.4 + s.i);
      Dessin.repereEn(
        s.vp,
        Dessin.tourDeFace(s.vp, s.h),
        Planete.rayonDuSol(s.vp),
        1.25 * s.z,
        0,
        0,
        s.bi > 0 ? 0.25 * Math.sin(now * 1.1 + s.i) : 0
      );
      _g7M.copy(_zM);
      _sA.copy(_g7M);
      if (s.k > 0.06) Dessin.ajouter(pmEscC, pmSc(_sA, 0.5 + 0.5 * s.k, 0.4 + 0.6 * s.k, s.k * (1 + (s.moving ? 0.05 * u : 0))));
      Dessin.attacher(_sB, _g7M, 0, -0.004 * (1 - s.k), 0, 0.05 * u * s.k, 0, 0);
      Dessin.ajouter(pmEscS, _sB, s.c);
    }
    for (const t of petitsMondesDeNuit.tr)
      if (see(t.p)) {
        Dessin.repereEn(t.p, _g7a.set(t.p.y, -t.p.x, 0.01), Planete.rayonDuSol(t.p) + 0.004, 1.2 * (1 - t.t / 95));
        Dessin.ajouter(pmTra, _zM);
      }
    for (const P of petitsMondesDeNuit.P) {
      if (!see(P.p)) continue;
      const v = 0.05 * leVent * Math.sin(now * 1.5 + P.ph),
        hiv = ecosysteme.si === 3;
      Dessin.repereEn(P.p, P.h, Planete.rayonDuSol(P.p) - 0.006, 1, v, v);
      _g7M.copy(_zM);
      if (!hiv || P.st === 'chrys') Dessin.ajouter(pmPla, _g7M);
      if (!hiv)
        for (let i = 0; i < 4; i++) {
          Dessin.attacher(_sA, _g7M, 0, 0.075 + i * 0.055, 0, 0, i * 2.2, 0.3);
          Dessin.ajouter(pmFeu, pmSc(_sA, 0.15 + 0.85 * P.f[i], 1, 0.4 + 0.6 * P.f[i]));
        }
      if (P.st === 'mange') {
        const z = 0.45 + 0.75 * P.g;
        for (let i = 0; i < 8; i++) {
          const on = P.moving ? 0.006 * Math.max(0, Math.sin(now * 6 - i * 0.9)) : i === 0 ? 0.003 * Math.sin(now * 13) : 0;
          Dessin.attacher(_sA, _g7M, 0, P.y + (3.5 - i) * 0.0125 * z, 0.0085 * z + on, -Math.PI / 2, 0, 0);
          Dessin.ajouter(pmChe, pmSc(_sA, z));
        }
      }
      if (P.st === 'pend')
        for (let i = 0; i < 8; i++) {
          const a = (i / 7) * 2.4;
          Dessin.attacher(
            _sA,
            _g7M,
            0.034 + 0.02 * Math.sin(a) * 0.7,
            0.232 - 0.0095 * i + 0.012 * (i > 5 ? i - 5 : 0),
            0.0,
            Math.PI / 2 + a * 0.3,
            0,
            0
          );
          Dessin.ajouter(pmChe, pmSc(_sA, 1.1));
        }
      if (P.st === 'chrys' || P.st === 'eclot') {
        const m = P.st === 'eclot' ? 1 : P.mur || 0;
        Dessin.attacher(_sA, _g7M, 0.034, 0.232, 0, 0.06 * Math.sin(now * 1.4 + P.ph) + (m > 0.8 ? 0.05 * Math.sin(now * 9) : 0));
        if (P.st === 'eclot') pmSc(_sA, 0.75, 1, 0.75);
        Dessin.ajouter(pmChr, _sA, _g7K.set('#9fdc8a').lerp(_g7d2.set(P.st === 'eclot' ? '#e8e4d6' : '#8a4a1c'), m));
      }
      if (P.st === 'eclot') {
        const o = clamp(P.t / 12, 0.12, 1),
          b = P.t > 15 ? 0.9 + 0.55 * Math.sin((P.t - 15) * 2.4) : 1.45;
        Dessin.attacher(_sB, _g7M, 0.034, 0.19 - 0.02 * o, 0.012, -Math.PI / 2, 0, 0);
        for (const i of [0, 1]) {
          Dessin.attacher(_sA, _sB, 0, 0, 0, 0, 0, (i ? -1 : 1) * b);
          Dessin.ajouter(pmPap[i], pmSc(_sA, 0.9 * o, 1, 0.35 + 0.6 * o));
        }
      }
    }
    for (const L of petitsMondesDeNuit.L)
      for (const m of L.M) {
        if (!(m.k > 0.02) || !see(m.p)) continue;
        lisse(m, 12);
        m.w += m.moving ? rdt * 13 : 0;
        Dessin.repereEn(
          m.vp,
          Dessin.tourDeFace(m.vp, m.h),
          Planete.rayonDuSol(m.vp) + m.y + (m.rl ? 0.024 * Math.sin(Math.min(Math.PI, m.rl) / 2) : 0),
          1.3 * m.k * (m.j === 2 ? 0.78 : 1),
          m.pt || 0,
          m.rl || 0
        );
        Dessin.ajouter(pmLuc, _zM);
        _g7M.copy(_zM);
        const fl = m.rl > 2;
        for (let i = 0; i < 6; i++) {
          const g = i % 2 ? -1 : 1,
            j = i >> 1,
            a = Math.sin((fl ? now * 17 : m.w) + j * 2.1 + (g > 0 ? 0 : Math.PI));
          Dessin.attacher(
            _sA,
            _g7M,
            g * 0.011,
            0.011,
            0.012 - j * 0.014,
            0,
            (g > 0 ? 0 : Math.PI) + g * (j - 1) * 0.5 + 0.35 * a,
            fl ? 0.5 * a : 0
          );
          Dessin.ajouter(pmPat, _sA);
        }
      }
    for (const B of petitsMondesDeNuit.B)
      for (const f of B.F) {
        if (!B.ok || !see(f.p)) continue;
        const v = 0.05 * leVent * Math.sin(now * 1.6 + f.s * 9);
        Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.004, f.s, v, v);
        _g7M.copy(_zM);
        Dessin.ajouter(pmBel, _g7M);
        Dessin.attacher(_sA, _g7M, 0, 0.168, 0, 0.35);
        Dessin.ajouter(pmBel2, pmSc(_sA, 0.3 + 0.85 * f.o, 1.5 - 0.5 * f.o, 0.3 + 0.85 * f.o));
        if (f.o > 0.6 && pmEl(f.p) < -0.1) pmHalo(f.p, Planete.rayonDuSol(f.p) + 0.17 * f.s, 0.045, '#fff3c0', 0.5 * f.o);
      }
    const C = petitsMondesDeNuit.C;
    if (C)
      for (const k of C.K) {
        if (!see(k.p) || k.k <= 0) continue;
        lisse(k, 14);
        const eau = k.st === 'mare';
        Dessin.repereEn(
          k.vp,
          Dessin.tourDeFace(k.vp, k.h),
          Math.max(Planete.rayonDuSol(k.vp), eau ? R - 0.012 : 0) + k.y,
          1.35 * k.z * k.k * (1 + (k.co > 0 ? 0.06 * Math.sin(now * 26) : 0)),
          k.sa > 0 ? -0.35 * Math.cos((Math.PI * k.sa) / 0.42) : 0
        );
        Dessin.ajouter(pmCra, _zM);
      }
    for (const r of petitsMondesDeNuit.R) {
      if (r.k <= 0 || !see(r.p)) continue;
      const nu = clamp(-pmEl(r.p) * 6, 0, 1);
      for (const m of r.M) {
        Dessin.repereEn(m.p, m.h, Planete.rayonDuSol(m.p) - 0.003, 1.5 * m.z * ss3(r.k));
        Dessin.ajouter(pmRon, _zM, _g7K.set('#ffffff').lerp(_g7d2.set('#9affc0'), 0.7 * nu));
      }
      if (nu > 0.05)
        for (let i = 0; i < 13; i += 3)
          pmHalo(r.M[i].p, Planete.rayonDuSol(r.M[i].p) + 0.05, 0.06, '#58ffa0', 0.55 * nu * r.k * (0.8 + 0.2 * Math.sin(now * 1.3 + i)));
      if (vieNocturne.k > 0.5 && Math.random() < rdt * 5)
        lancerGerbe(0, pick(r.M).p, ['#e8dcc4', '#c8ffd8'], 1, 0.06, 0.16, 2.6, 0.012, -0.04);
    }
  }
  for (const V of petitsMondesDeNuit.V) {
    if (!see(V.c)) continue;
    for (const f of V.F) {
      if (f.k < 0.03) continue;
      const r = Planete.rayonDuSol(f.p) + f.y;
      Dessin.repereEn(f.p, f.h, r, 1.5);
      Dessin.ajouter(pmVer, _zM);
      _g7M.makeScale(1, 1, 1).setPosition(
        _g7a
          .copy(f.p)
          .addScaledVector(f.h, -0.0011)
          .normalize()
          .multiplyScalar(r + 0.001)
      );
      Dessin.ajouter(pmLan, _g7M, _g7K.set('#c8ff6a').multiplyScalar(f.k));
      pmHalo(f.p, r, 0.05 + 0.008 * Math.sin(now * 1.7 + f.y * 90), '#a8ff4a', 0.8 * f.k);
    }
    const m = V.m;
    if (m && !m.la) {
      _g7M.makeScale(0.5, 0.5, 0.5).setPosition(_g7a.copy(m.p).multiplyScalar(Planete.rayonDuSol(m.p) + m.y));
      Dessin.ajouter(pmLan, _g7M, _g7K.set('#6b5a3a'));
    }
  }
  const vole = (m, s, y, bat) => {
    if (!see(m.p)) return;
    lisse(m, 14);
    Dessin.repereEn(m.vp, Dessin.tourDeFace(m.vp, m.h), Planete.rayonDuSol(m.vp) + y, s, bat === null ? 0.9 : 0);
    if (Dessin.ajouter(pmSph, _zM) < 0) return;
    _g7M.copy(_zM);
    for (const i of [0, 1]) {
      Dessin.attacher(_sA, _g7M, 0, 0.004, 0.004, 0, 0, (i ? -1 : 1) * (bat ?? 0.15));
      Dessin.ajouter(pmSpA[i], _sA);
    }
  };
  for (const B of petitsMondesDeNuit.B)
    for (const m of B.S) vole(m, 1.15, m.y, m.st === 'tombe' ? null : 0.15 + 0.85 * Math.sin(now * (m.st === 'boit' ? 34 : 24) + m.ph));
  const G = petitsMondesDeNuit.G;
  if (G && see(G.p)) {
    const z = 1 - clamp((G.fin || 0) / 4, 0, 1),
      b = 0.3 + 0.12 * Math.sin(now * 1.2);
    G.h = G.h || Sphere.capAuHasard(G.p);
    Dessin.repereEn(G.p, Dessin.tourDeFace(G.p, _g7a.copy(G.p).sub(G.tr.p)), Planete.rayonDuSol(G.p) + 0.2, 1.9 * z, -Math.PI / 2);
    Dessin.ajouter(pmSph, _zM);
    _g7M.copy(_zM);
    for (const i of [0, 1]) {
      Dessin.attacher(_sA, _g7M, 0, 0.004, 0.004, 0, 0, (i ? -1 : 1) * b);
      Dessin.ajouter(pmSpA[i], _sA);
    }
    for (const m of G.M) vole(m, 1.7 * z, m.st === 'pose' ? 0.2 : m.y, m.st === 'pose' ? 0.2 : 0.1 + 0.95 * Math.sin(now * 13 + m.i));
    _g7d.crossVectors(G.p, G.v).normalize();
    for (const q of G.Q) {
      if (pmHal.count >= pmHal.instanceMatrix.count) break;
      _g7b.copy(G.p).addScaledVector(G.v, q.d).addScaledVector(_g7d, q.y).normalize();
      const f = clamp(1 - q.d / 0.34, 0, 1) * Math.min(1, q.t);
      pmHalo(_g7b, Planete.rayonDuSol(_g7b) + 0.2 + 0.02 * Math.sin(now + q.w * 9), 0.04 + 0.1 * q.d, '#ff9ad8', 0.5 * f);
    }
  }
  vieNocturne.dessinerHerbe(rdt, now);
  for (const m of pmAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
}
const _g7d2 = new THREE.Color();

/* ---------- la balade, les mots ---------- */

function pmPOI(L) {
  for (const o of petitsMondesDeNuit.compterVies()) L.push({ ...o, w: o.w * 0.55 });
}
