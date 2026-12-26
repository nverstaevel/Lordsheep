/* ================= v76 : la nuit et les petits mondes =================
   On s'approche encore, et l'herbe devient une forêt. La caméra descend au ras du sol comme elle descend sous l'eau : en zoomant, sans bouton.
   En bas : toiles, escargots, chenilles, lucanes. La nuit : papillons, fleurs qui s'ouvrent, lanternes, crapauds en route. */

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
