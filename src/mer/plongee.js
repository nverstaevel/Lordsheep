class Plongee {
  S = null;
  on = 0;
  k = 0;
  d = 0.95;
  D = 0.95;

  convient(q) {
    return Planete.altitude(q) < -0.02 && !Planete.estPolaire(q);
  }

  eau(p, r = 0.06) {
    if (this.convient(p)) return p.clone();
    for (let o = 0.012; o <= r; o += 0.012) {
      let b = null,
        bh = -0.02;
      for (let i = 0; i < 12; i++) {
        const q = Sphere.decaler(p, o, (i * TAU) / 12, _oa);
        if (this.convient(q) && Planete.altitude(q) < bh) {
          bh = Planete.altitude(q);
          b = q.clone();
        }
      }
      if (b) return b;
    }
    return null;
  }

  vise() {
    if (confortDeVue.fol) return this.convient(faceAuCiel) ? faceAuCiel.clone() : null;
    const p = this.mx !== undefined ? pickDir(this.mx, this.my) : null;
    return p && this.convient(p) && Sphere.distance(p, faceAuCiel) < 0.3 ? p.clone() : this.eau(faceAuCiel);
  }

  entrer(auto, p) {
    if (this.on || this.k > 0 || relief.play || !(p = p || this.eau(faceAuCiel))) return false;
    const S = recif.on && recif.S.find(S => S.p.dot(p) > Math.cos(0.11));
    Object.assign(this, {
      S: S || null,
      on: 1,
      auto: auto || 0,
      D: 1.25,
      d: 1.1,
      lk: R - 0.2,
      r: R - 0.12,
      lock: 0.7,
      tp: p.clone(),
      ft: 6,
      but: null,
      ac: 0
    });
    confortDeVue.vx = confortDeVue.vy = 0;
    Sons.bruit('splash', p);
    this.vu = 1;
    store.set('czEau', 1);
    return true;
  }

  sortir() {
    if (!this.on) return;
    this.on = 0;
    this.ac = 0;
    this.tp = null;
    confortDeVue.zd = 13.6;
    Sons.bruit('splash', faceAuCiel);
  }

  peindre(sous, nd, pr = 0) {
    vagues.s.value = sous ? 1 : 0;
    vagues.ph.visible = !sous;
    const n = clamp(-nd * 5 + 0.3, 0, 1);
    if (sous) {
      vagues.hm.color.copy(dvC[2]).lerp(dvC[3], n);
    } else vagues.hm.color.set(ENCRE);
    for (const m of dvBr) {
      m.visible = !!sous;
      if (sous) {
        m.position.copy(camera.position);
        colonneDEau.teinter(m.material.color.copy(dvC[0]).lerp(dvC[4], pr), R - camera.position.length()).lerp(dvC[1], n);
      }
    }
    const nr = sous ? 0.03 : dvNear;
    if (camera.near !== nr) {
      camera.near = nr;
      camera.updateProjectionMatrix();
    }
  }

  /* un pas sous l'eau, le long du bord s'il le faut */
  avancer(h, d) {
    for (const a of [0, 0.5, -0.5, 1, -1, 1.4, -1.4]) {
      offsetTo(faceAuCiel, h, a, d * Math.cos(a * 0.8), _oc);
      if (this.convient(_oc)) {
        faceAuCiel.copy(_oc);
        nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
        Regard.relireLesAngles();
        return a;
      }
    }
    return null;
  }

  tournerDe(sx, sy) {
    if (sx) {
      nordDeLaVue
        .applyAxisAngle(faceAuCiel, sx * 2.3)
        .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
        .normalize();
    }
    if (sy) {
      dvA.copy(nordDeLaVue).multiplyScalar(Math.sign(sy));
      this.avancer(dvA, Math.abs(sy) * (0.07 + 0.22 * this.d));
    }
    Regard.relireLesAngles();
  }

  /* quand on ne touche à rien : elle flâne au fond, d'une vie à l'autre */
  flaner(rdt) {
    if (contemplation.idle < 4 || confortDeVue.fol) return;
    if (!contemplation.balade || contemplation.idle < 9) {
      nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.035);
      return;
    }
    if ((this.ft -= rdt) <= 0 || (this.but && Sphere.distance(faceAuCiel, this.but.p) < 0.012 && this.ft > 9)) {
      this.ft = this.but && this.ft > 9 ? 8.9 : rnd(16, 26);
      if (this.ft > 9) {
        const L = [];
        ocean.signaler(L);
        if (recif.on)
          for (const S of recif.S) for (const o of [S.st, S.dh, ...S.A, ...S.T]) L.push({ p: recif.vitesse(S, o.x, o.y, new V3()), w: 2 });
        for (const f of ocean.fl) if (f.k !== 1 && f.p.dot(faceAuCiel) > Math.cos(0.12) && Math.random() < 0.06) L.push({ p: f.p, w: 0.4 });
        const N = L.filter(o => {
          const d = Sphere.distance(o.p, faceAuCiel);
          return d > 0.012 && d < 0.3 && this.convient(o.p);
        });
        let x = Math.random() * N.reduce((a, o) => a + o.w, 0);
        this.but = N.find(o => (x -= o.w) <= 0) || null;
      }
    }
    const b = this.but;
    if (b) {
      dvA.copy(b.p).addScaledVector(faceAuCiel, -faceAuCiel.dot(b.p));
      const d = dvA.length();
      if (d > 0.004) {
        dvA.normalize();
        dvU.copy(dvA);
        nordDeLaVue
          .lerp(dvU, Math.min(1, rdt * 0.5))
          .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
          .normalize();
        this.avancer(dvA, Math.min(0.014, d * 0.7) * rdt);
      } else nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.06);
    } else nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.05);
    if (this.auto && (this.auto -= rdt) <= 0) {
      this.auto = 0;
      contemplation.camT = 0;
      this.sortir();
    }
  }

  /* jusqu'où l'on peut reculer dans cette direction sans qu'une butte cache la bête */
  recul(angle, voulu) {
    dvA.crossVectors(faceAuCiel, nordDeLaVue);
    dvU.copy(nordDeLaVue).multiplyScalar(-Math.cos(angle)).addScaledVector(dvA, -Math.sin(angle));
    let libre = 0.4;
    for (let q = 0.8; q <= voulu + 0.01; q += 0.38) {
      dvP
        .copy(faceAuCiel)
        .multiplyScalar(Math.cos(q / R))
        .addScaledVector(dvU, Math.sin(q / R));
      if (!this.convient(dvP)) break;
      dvP.multiplyScalar(R - 0.1);
      let vue = true;
      for (const u of [0.35, 0.55, 0.75, 0.92]) {
        dvL.copy(faceAuCiel).multiplyScalar(this.lk).lerp(dvP, u);
        const r = dvL.length();
        if (ocean.sol(dvL.divideScalar(r)) > r - 0.12) vue = false;
      }
      if (vue) libre = q;
    }
    return libre;
  }

  /* la côte est trop près : on tourne, par le plus court, vers l'eau libre */
  chercherDuRecul(rdt, voulu, ici) {
    if (ici > voulu * 0.85) {
      this.virage = 0;
      return;
    }
    if ((this.repense = (this.repense || 0) - rdt) <= 0 || !this.virage) {
      let large = ici + 0.3;
      this.repense = 1.5;
      this.virage = 0;
      for (let i = 1; i <= 8; i++)
        for (const s of [1, -1]) {
          const q = this.recul(s * i * 0.39, voulu);
          if (q > large + 0.3) {
            large = q;
            this.virage = s;
          }
        }
    }
    nordDeLaVue.applyAxisAngle(faceAuCiel, this.virage * rdt * 0.6);
    Regard.relireLesAngles();
  }

  cadrer(rdt) {
    if (!this.on && this.k <= 0) {
      if (
        !this.vu &&
        commence &&
        !chargement.on &&
        positionDeVue.d < 12.9 &&
        this.eau(faceAuCiel, 0.03) &&
        !confortDeVue.fol &&
        (this.ht = (this.ht || 0) + rdt) > 1.6
      ) {
        this.vu = 1;
        announce('Zoomez encore : on passe sous l’eau');
      }
      return;
    }
    if (relief.play) {
      Object.assign(this, { S: null, on: 0, k: 0 });
      this.peindre(0, 0);
      return;
    }
    this.lock = Math.max(0, (this.lock || 0) - rdt);
    this.k = clamp(this.k + ((this.on ? 1 : -1) * rdt) / 1.6, 0, 1);
    if (!this.on && this.k <= 0) {
      this.S = null;
      this.peindre(0, 0);
      return;
    }
    if (this.on) {
      if (this.tp) {
        faceAuCiel.lerp(this.tp, Math.min(1, rdt * 3.5)).normalize();
        nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
        if (Sphere.distance(faceAuCiel, this.tp) < 0.003) this.tp = null;
      } else if (Planete.altitude(faceAuCiel) > -0.012) this.sortir();
      else this.flaner(rdt);
      Regard.relireLesAngles();
      positionDeVue.tth = null;
      if (this.k > 0.97) {
        positionDeVue.d = 12.8;
        confortDeVue.zd = null;
      }
      if (recif.on) this.S = recif.S.find(S => S.p.dot(faceAuCiel) > Math.cos(0.15)) || null;
    }
    colonneDEau.couler(rdt);
    const f = confortDeVue.fol,
      grande = f && f.o instanceof Baleine ? 2 + 1.5 * (f.o.sc || 1) : 0,
      sol = ocean.sol(faceAuCiel),
      fr = f && f.o && (f.o.vr ?? f.o.r),
      lk = fr ? clamp(fr, sol + 0.03, R - 0.04) : Math.min(colonneDEau.viser(sol, this.d), R - 0.1);
    /* une baleine se regarde avec du recul */
    this.d += (this.D + grande - this.d) * Math.min(1, rdt * (grande ? 2 : 5));
    this.lk += (lk - this.lk) * Math.min(1, rdt * 2.2);
    let d = this.d;
    for (let i = 0; i < 7; i++) {
      dvP
        .copy(faceAuCiel)
        .multiplyScalar(Math.cos(d / R))
        .addScaledVector(nordDeLaVue, -Math.sin(d / R))
        .normalize();
      if (Planete.altitude(dvP) < -0.017 && !Planete.estPolaire(dvP)) break;
      d *= 0.7;
    }
    if (grande) {
      d = this.recul(0, this.d);
      this.chercherDuRecul(rdt, this.d, d);
    }
    this.dd = (this.dd ?? d) + (d - (this.dd ?? d)) * Math.min(1, rdt * (d < (this.dd ?? d) ? 7 : 2));
    dvP
      .copy(faceAuCiel)
      .multiplyScalar(Math.cos(this.dd / R))
      .addScaledVector(nordDeLaVue, -Math.sin(this.dd / R))
      .normalize();
    let mi = ocean.sol(dvP) + 0.07;
    for (const o of [0.06, 0.13]) {
      dvA
        .copy(dvP)
        .addScaledVector(nordDeLaVue, o / R)
        .normalize();
      mi = Math.max(mi, ocean.sol(dvA) + 0.055);
    }
    if (this.S) {
      const S = this.S,
        q = dvP.dot(S.p),
        x = (dvP.dot(S.u) / q) * R,
        y = (dvP.dot(S.v) / q) * R;
      if (Math.hypot(x, y) < 1.6) mi = Math.max(mi, recif.hauteur(S, x, y) + 0.07);
    }
    const rr = Math.min(R - 0.07, Math.max(this.lk + this.d * 0.24, mi));
    this.r += (rr - this.r) * Math.min(1, rdt * 2.4);
    const k = this.k * this.k * (3 - 2 * this.k);
    dvP.multiplyScalar(this.r + 0.008 * Math.sin(T * 0.7));
    for (const w of contemplation.whales) w.contourner(dvP);
    dvL.copy(faceAuCiel).multiplyScalar(this.lk);
    dvU.copy(dvP).normalize();
    dvA.copy(faceAuCiel).multiplyScalar(R);
    dvL.lerp(dvA, 1 - k);
    dvU.lerp(camera.up, 1 - k).normalize();
    camera.position.lerp(dvP, k);
    camera.up.copy(dvU);
    camera.lookAt(dvL);
    const cl = camera.position.length();
    this.peindre(cl < R - 0.005, faceAuCiel.dot(directionDuSoleil), clamp((R - cl - 0.25) / 0.5, 0, 1));
    contemplation.vc.copy(faceAuCiel);
  }

  /* viser une bête sous l'eau : la plus proche du rayon */
  choisir() {
    let b = null,
      bd = 0.1;
    for (const o of contemplation.lookAll()) {
      if (o.p.dot(faceAuCiel) < Math.cos(0.4)) continue;
      const r = o.o && o.o.r ? o.o.r : o.r || ocean.sol(o.p) + 0.02;
      dvA.copy(o.p).multiplyScalar(r + (o.o && o.o.M ? 0.05 : 0));
      const t = dvA.distanceTo(camera.position),
        d = Math.sqrt(ray.ray.distanceSqToPoint(dvA)) + t * 0.02 + (o.o && o.o.M ? 0.04 : 0);
      if (d < bd * (0.6 + t * 0.5) && d < bd) {
        bd = d;
        b = o;
      }
    }
    this.pk = b ||= ceQuiSeTait.auBoutDuRayon(ray.ray);
    return b ? b.p.clone() : null;
  }
}
var plongee = new Plongee();
