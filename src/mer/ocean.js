class Ocean {
  on = 0;
  fl = [];
  Q = [];
  K = null;
  T = null;
  B = null;
  P = [];
  A = [];
  L = null;
  G = [];
  sm = [];
  ck = 0;
  key = '';
  st = {};

  finir(x, y, z, dx, dy, dz, l, w, c, ax = 'x', th = 0.2) {
    const d = new V3(dx, dy, dz).normalize(),
      m = new THREE.Matrix4().makeTranslation(x, y, z);
    m.multiply(new THREE.Matrix4().makeScale(ax === 'x' ? th : 1, ax === 'y' ? th : 1, 1));
    m.multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d)));
    m.multiply(new THREE.Matrix4().makeTranslation(0, l * 0.42, 0));
    return [Forme.cone(w, l, 6), c, m];
  }

  nombre(q) {
    return Math.sin(q.x * 11 + 1.3) * Math.sin(q.y * 9 - 0.7) + Math.sin(q.z * 12 + q.x * 5) * 0.6;
  }

  sol(p) {
    return R * (1 + Planete.altitude(p));
  }

  recommencer() {
    Object.assign(this, {
      on: 0,
      fl: [],
      Q: [],
      K: null,
      T: null,
      B: null,
      P: [],
      A: [],
      L: null,
      G: [],
      ck: 0,
      key: '',
      st: { requin: 0, carrousel: 0, vague: 0, parabole: 0, encre: 0, rosace: 0, filet: 0, fuite: 0, houspille: 0 }
    });
    for (const m of ocTous) m.count = 0;
    vagues.r.value[2].set(0, 1, 0, 0);
  }

  estLoin(q) {
    return recif.S.every(S => S.p.dot(q) < Math.cos(0.135));
  }

  poser(k, p, z, a = rnd(0, TAU)) {
    const h = Planete.altitude(p);
    if (h > -0.011 || recif.S.some(S => S.p.dot(p) > Math.cos(0.116))) return;
    const it = {
      k,
      p,
      z: Math.min(z, Math.max(0.25, (-h * R - 0.04) / ocFH[k])),
      a,
      r: 0,
      c: pick(ocCF[k]),
      v: rnd(0.8, 1.12),
      M: new Float32Array(16)
    };
    this.matiere(it);
    this.fl.push(it);
    return it;
  }

  matiere(it) {
    it.r = this.sol(it.p);
    Sphere.repere(it.p);
    _oa.copy(_b1).multiplyScalar(Math.cos(it.a)).addScaledVector(_b2, Math.sin(it.a));
    Dessin.repereEn(it.p, _oa, it.r - 0.008, it.z);
    it.M.set(_zM.elements);
  }

  caseDuRelief(p) {
    let b = 0,
      bd = -9;
    for (let u = 0, i = 0; u < NU; u++, i += 3) {
      const d = mtDir[i] * p.x + mtDir[i + 1] * p.y + mtDir[i + 2] * p.z;
      if (d > bd) {
        bd = d;
        b = u;
      }
    }
    return b;
  }

  ligne(a, b, hm) {
    for (let i = 1; i < 9; i++)
      if (
        !estEnPleineMer(
          _oc
            .copy(a)
            .lerp(b, i / 9)
            .normalize(),
          hm
        )
      )
        return false;
    return true;
  }

  eviterLaCote(e, to, hm) {
    mtGraph();
    if (!this.pa) {
      this.pa = new Int32Array(NU);
      this.fi = new Int32Array(NU);
    }
    const pa = this.pa.fill(-1),
      Q = this.fi,
      a = this.caseDuRelief(e.p),
      z = this.caseDuRelief(to);
    let h = 0,
      n = 0;
    pa[z] = z;
    Q[n++] = z;
    while (h < n) {
      const u = Q[h++];
      if (u === a) break;
      for (let k = 0; k < 6; k++) {
        const j = mtNb[u * 6 + k];
        if (j < 0 || pa[j] >= 0) continue;
        if (j !== a && !estEnPleineMer(Planete.directionDuPoint(j, _oc), hm)) continue;
        pa[j] = u;
        Q[n++] = j;
      }
    }
    if (pa[a] < 0) return null;
    const P = [];
    for (let u = a; u !== z; u = pa[u]) P.push(u);
    P.push(z);
    return P;
  }

  /* le bassin d'eau qui contient p */
  bassin(p, hm) {
    mtGraph();
    const vu = new Uint8Array(NU),
      Q = [this.caseDuRelief(p)];
    vu[Q[0]] = 1;
    for (let h = 0; h < Q.length; h++)
      for (let k = 0; k < 6; k++) {
        const j = mtNb[Q[h] * 6 + k];
        if (j < 0 || vu[j] || !estEnPleineMer(Planete.directionDuPoint(j, _oc), hm)) continue;
        vu[j] = 1;
        Q.push(j);
      }
    return Q;
  }

  versLe(e, to, hm, dt) {
    if (Sphere.distance(e.p, to) < 0.07) return to;
    if (!((e.lt = (e.lt || 0) - dt) > 0)) {
      e.lt = 0.5;
      e.li = this.ligne(e.p, to, hm);
    }
    if (e.li) {
      e.rt = null;
      return to;
    }
    if (!e.rt || Sphere.distance(e.rt.to, to) > 0.12) {
      let P = this.eviterLaCote(e, to, hm * 0.8),
        sh = 0;
      if (!P) {
        P = this.eviterLaCote(e, to, -0.014);
        sh = 1;
      }
      if (!P) {
        e.nr = 1;
        return to;
      }
      e.rt = { P, i: 0, to: to.clone(), sh };
    }
    const R0 = e.rt;
    let i = R0.i;
    for (let j = i; j < Math.min(R0.P.length, i + 7); j++)
      if (Sphere.distance(Planete.directionDuPoint(R0.P[j], _ob), e.p) < Sphere.distance(Planete.directionDuPoint(R0.P[i], _oa), e.p))
        i = j;
    R0.i = i;
    return Planete.directionDuPoint(R0.P[Math.min(R0.P.length - 1, i + 2)], e.rv || (e.rv = new V3()));
  }

  /* nager : cap vers tx, en regardant devant ; la côte se contourne d'un seul côté */
  nager(e, tx, sp, tn, dt, hm = -0.03) {
    /* échoué : droit vers le plus creux */
    if (e.sec > 0) {
      e.sec -= dt;
      _oa.copy(e.lar).addScaledVector(e.p, -e.p.dot(e.lar));
      if (Planete.altitude(e.p) < -0.03 || _oa.lengthSq() < 1e-5) e.sec = 0;
      else {
        e.h
          .lerp(_oa.normalize(), Math.min(1, dt * 3))
          .addScaledVector(e.p, -e.p.dot(e.h))
          .normalize();
        _oc
          .copy(e.p)
          .addScaledVector(e.h, Math.max(sp, 0.012) * dt)
          .normalize();
        if (Planete.altitude(_oc) < -0.002 && !Planete.estPolaire(_oc)) e.p.copy(_oc);
        e.sp = Math.max(sp, 0.012);
        e.w = (e.w || 0) + dt * 3;
        return 0;
      }
    }
    if ((Planete.altitude(e.p) > -0.013 && !e.la) || e.nb > 4) {
      if ((e.ec = (e.ec || 0) + dt) > 1.5) {
        e.ec = e.nb = 0;
        let bh = Planete.altitude(e.p);
        for (const o of [0.03, 0.06, 0.1, 0.15]) {
          for (let i = 0; i < 12; i++) {
            const q = Sphere.decaler(e.p, o, (i * TAU) / 12, _oa);
            if (Planete.altitude(q) < bh - 0.008 && !Planete.estPolaire(q) && this.ligne(e.p, q, -0.002)) {
              bh = Planete.altitude(q);
              (e.lar || (e.lar = new V3())).copy(q);
              e.sec = o / 0.012 + 1;
            }
          }
          if (e.sec > 0) break;
        }
        e.rt = null;
      }
    } else e.ec = 0;
    const la = e.la || Math.max(0.035, sp * 1.6),
      lib = a => {
        offsetTo(e.p, e.h, a, la, _oc);
        return estEnPleineMer(_oc, hm);
      };
    let a = 0;
    if (tx && !e.la && !e.loc) {
      tx = this.versLe(e, tx, hm, dt);
      if (e.rt && e.rt.sh) hm = -0.011;
    }
    if (tx) {
      _oa.copy(tx).addScaledVector(e.p, -e.p.dot(tx));
      if (_oa.lengthSq() > 1e-10) {
        _oa.normalize();
        a = Math.atan2(_ob.crossVectors(e.p, e.h).dot(_oa), e.h.dot(_oa));
      }
    }
    if (!lib(clamp(a, -0.5, 0.5))) {
      if (!(e.svT > 0)) {
        e.sv = lib(0.9) ? 1 : lib(-0.9) ? -1 : Math.random() < 0.5 ? 1 : -1;
      }
      e.svT = 1.1;
    }
    if (e.svT > 0) {
      e.svT -= dt;
      a = lib(0) ? clamp(a, -0.15, 0.15) + e.sv * 0.12 : e.sv * 1.5;
    }
    if (e.nb > 2) a = clamp(a, -0.6, 0.6);
    const w = clamp(a, -tn * dt, tn * dt);
    offsetTo(e.p, e.h, w, 1, _oc);
    _oc.copy(_zt);
    e.h.copy(_oc);
    e.vir = (e.vir || 0) + (clamp(a, -1, 1) - (e.vir || 0)) * Math.min(1, dt * 3);
    _oc
      .copy(e.p)
      .addScaledVector(e.h, sp * dt)
      .normalize();
    if (
      Planete.altitude(_oc) < Math.max(hm * 0.7, -0.02) ||
      Planete.altitude(_oc) < Planete.altitude(e.p) ||
      (e.nb > 2 && Planete.altitude(_oc) < -0.008)
    ) {
      e.p.copy(_oc);
      e.nb = Math.max(0, (e.nb || 0) - dt * 0.7);
    } else e.nb = (e.nb || 0) + dt;
    e.h.addScaledVector(e.p, -e.p.dot(e.h)).normalize();
    e.sp = sp;
    e.w = (e.w || 0) + dt * (2 + sp * 90);
    return a;
  }

  /* la profondeur visée, jamais dans le fond ni hors de l'eau */
  profondeurVisee(e, r, dt, k = 1, m = 0.1) {
    const o = e.r,
      t = clamp(r, Math.min(this.sol(e.p) + m, R - 0.06), R - 0.045);
    e.r += clamp((t - e.r) * k * dt * 1.4, -0.3 * dt * k, 0.3 * dt * k);
    const v = dt > 0 ? (e.r - o) / dt : 0;
    e.pit = (e.pit || 0) + (clamp((-v / Math.max(0.12, e.sp * R)) * 0.9, -0.8, 0.8) - (e.pit || 0)) * Math.min(1, dt * 3);
  }

  cap(e, r = 0.5) {
    for (let i = 0; i < 14; i++) {
      const q = Sphere.decaler(e.p, rnd(r * 0.4, r), rnd(0, TAU), new V3());
      if (estEnPleineMer(q, -0.038) && estEnPleineMer(_oa.copy(q).add(e.p).normalize(), -0.02)) return q;
    }
    return Sphere.chercherLieu(q => estEnPleineMer(q, -0.04), 200, e.p, 1) || e.p.clone();
  }

  bulles(p, r, s, c, l, vr, h, v = 0) {
    if (this.G.length < FOND_MARIN.gr) this.G.push({ p: p.clone(), r, s, c, l, t: 0, vr, h: h ? h.clone() : null, v });
  }

  bouleDeSardines(S) {
    return S.F.length > bancsDePoissons.n * 0.6;
  }

  vivreRequins(dt) {
    const K = this.K,
      pod = betes.dolph[0];
    for (const s of this.Q) {
      s.f = Math.max(0, s.f - dt);
      s.t -= dt;
      let sp = 0.012,
        tn = 0.7,
        r = s.sf > 0 ? R - 0.07 : R - 0.38,
        tx = s.tg;
      s.sf -= dt;
      if (s.sf < -22) s.sf = rnd(6, 14);
      if (s.st !== 'fuit') {
        const o = K && K.M.find(m => Sphere.distance(m.p, s.p) < 0.16);
        if (o) {
          s.st = 'fuit';
          s.t = 9;
          s.de = o;
          this.st.fuite++;
          contemplation.evenement('requinfuit', s.p);
          Carnet.remarquer('requinfuit', s.p);
        } else if (pod && pod.p.dot(s.p) > Math.cos(0.05)) {
          s.st = 'fuit';
          s.t = 5;
          s.de = pod;
          this.st.houspille++;
          contemplation.evenement('houspille', s.p);
          Carnet.remarquer('houspille', s.p);
        }
      }
      if (s.st === 'fuit') {
        tx = _ob.copy(s.p).multiplyScalar(2).sub(s.de.p).normalize().clone();
        sp = 0.042;
        tn = 2.4;
        r = R - 0.5;
        if (s.t <= 0) {
          s.st = 'rode';
          s.tg = null;
          s.f = Math.max(s.f, 25);
        }
      } else if (s.st === 'rode') {
        if (!s.tg || s.nr || Sphere.distance(s.p, s.tg) < 0.05 || s.t < -60) {
          s.tg = this.cap(s, 0.7);
          s.t = 0;
          s.nr = 0;
        }
        tx = s.tg;
        if (s.f <= 0) {
          const S = vieDesBancs.plusProche(s.p, 0.55);
          if (S && this.bouleDeSardines(S)) {
            s.st = 'approche';
            s.S = S;
            s.t = 40;
            s.ps = 0;
          } else s.f = 12;
        }
      } else {
        const S = s.S,
          d = Sphere.distance(s.p, S.p);
        tx = S.p;
        if (s.t <= 0 || s.nr) {
          s.nr = 0;
          s.st = 'rode';
          s.f = 40;
          s.tg = null;
        }
        if (s.st === 'approche') {
          sp = 0.02;
          r = R - 0.42;
          if (d < 0.13) {
            s.st = 'charge';
            if (!s.ps) {
              this.st.requin++;
              contemplation.evenement('requin', S.p);
              Carnet.remarquer('requin', S.p);
            }
          }
        } else if (s.st === 'charge') {
          sp = 0.055;
          tn = 3;
          r = R - 0.13;
          if (d < 0.045 && !s.mg) {
            s.mg = 1;
            s.gob = 0.5;
            bancsDePoissons.manger(s.p, 0.05);
            for (let i = 0; i < 8; i++)
              this.bulles(s.p, s.r + rnd(-0.04, 0.04), rnd(0.01, 0.022), '#f2fbff', rnd(0.7, 1.3), 0.25, Sphere.capAuHasard(s.p), 0.01);
          }
          if ((s.mg && d > 0.035) || d < 0.02) {
            s.st = 'passe';
            s.pt = rnd(2.2, 3.2);
            s.ps++;
          }
        } else if (s.st === 'passe') {
          sp = 0.034;
          tn = 0.3;
          tx = null;
          if ((s.pt -= dt) <= 0) {
            s.mg = 0;
            if (s.ps >= 3) {
              s.st = 'rode';
              s.f = rnd(80, 140);
              s.tg = null;
            } else s.st = 'charge';
          }
        }
      }
      s.v = (s.v || 0.012) + (sp - (s.v || 0.012)) * Math.min(1, dt * 2.5);
      s.gob = Math.max(0, (s.gob || 0) - dt);
      this.nager(s, tx, s.v, tn, dt, s.st === 'charge' || s.st === 'approche' ? -0.02 : -0.034);
      this.profondeurVisee(s, r, dt, s.st === 'charge' ? 3 : 1, 0.1);
      if (s.r > R - 0.09 && Math.random() < dt * 1.5 && s.p.dot(contemplation.vc) > Math.cos(0.5))
        lancerParticule(2, s.p.clone().multiplyScalar(R + 0.012), s.p, 0, 0, 1.4, 0.09, '#fff');
    }
  }

  placer(p, h, dx, dy, out) {
    _oa.crossVectors(p, h);
    return out.copy(p).addScaledVector(_oa, dx).addScaledVector(h, dy).normalize();
  }

  vivreOrques(dt) {
    const K = this.K;
    if (!K) return;
    const C = vieDesManchots.C,
      pod = betes.dolph[0];
    K.cd -= dt;
    K.t -= dt;
    let sp = 0.017,
      form = 0,
      tx = K.tg;
    if (pod && pod.p.dot(K.p) > Math.cos(0.22)) {
      Animal.orienter(pod, z9Away(pod.p, K.p), Math.min(1, dt * 1.2));
      pod.hunt = null;
    }
    if (K.st === 'voyage') {
      if (!K.tg || K.nr || Sphere.distance(K.p, K.tg) < 0.06 || K.t < -70) {
        K.tg = this.cap(K, 0.9);
        K.t = 0;
        K.nr = 0;
      }
      tx = K.tg;
      if (naissances.on && K.M[3] && (K.eco = (K.eco ?? 45) - dt) <= 0 && !Horloge.faitNuit(K.p)) {
        K.st = 'ecole';
        K.t = 38;
        K.eco = rnd(150, 230);
        K.ne = 0;
        return;
      }
      if (K.cd <= 0) {
        K.cd = 8;
        const sl = C && vieDesManchots.seals.find(s => s.st === 'ice' && s.t > 25 && pgDay(s.p) && Sphere.distance(s.p, K.p) < 1.9),
          S = vieDesBancs.plusProche(K.p, 0.85);
        if (S && this.bouleDeSardines(S) && !(sl && this.st.vague <= this.st.carrousel)) {
          K.st = 'va';
          K.S = S;
          K.t = 75;
          K.nr = 0;
        } else if (sl) {
          K.st = 'versglace';
          K.sl = sl;
          sl.t = Math.max(sl.t, 95);
          K.t = 100;
          K.nr = 0;
          K.q = null;
          for (const o of [0.15, 0.13, 0.11, 0.09, 0.075]) {
            const q = _oa.copy(sl.p).addScaledVector(C.out, o).normalize();
            if (
              estEnPleineMer(q, -0.02) &&
              estEnPleineMer(this.placer(q, C.out, 0.045, 0, _ob), -0.016) &&
              estEnPleineMer(this.placer(q, C.out, -0.045, 0, _ob), -0.016)
            ) {
              K.q = q.clone();
              break;
            }
          }
          if (!K.q) {
            K.q = C.sea.clone();
          }
        }
      }
    } else if (K.st === 'ecole') {
      sp = 0.0075;
      if (!tx || K.nr || Sphere.distance(K.p, tx) < 0.06) {
        K.tg = tx = this.cap(K, 0.9);
        K.nr = 0;
      }
      if (K.t <= 0) {
        K.st = 'voyage';
        K.cd = Math.max(K.cd, 10);
        K.t = 0;
      }
    } else if (K.st === 'va') {
      tx = K.S.p;
      sp = 0.026;
      if (Sphere.distance(K.p, K.S.p) < 0.12) {
        K.st = 'ronde';
        K.t = 34;
        K.a = 0;
        K.cl = 5;
        K.ci = 0;
        K.S.home = K.S.p.clone();
        this.st.carrousel++;
        contemplation.evenement('carrousel', K.S.p);
        Carnet.remarquer('carrousel', K.S.p);
        Sons.bruit('orque', K.p);
      } else if (K.t <= 0 || K.nr) {
        K.st = 'voyage';
        K.cd = 30;
        K.nr = 0;
      }
    } else if (K.st === 'ronde') {
      form = 1;
      sp = 0;
      K.p.lerp(K.S.p, Math.min(1, dt)).normalize();
      K.h.addScaledVector(K.p, -K.p.dot(K.h)).normalize();
      K.a += dt * 0.62;
      K.S.fear = Math.max(K.S.fear, 1.5);
      if ((K.cl -= dt) <= 0) {
        K.cl = 4.6;
        const m = K.M[K.ci++ % Math.min(3, K.M.length)];
        m.sl = 2.6;
      }
      if (K.t <= 0) {
        K.st = 'voyage';
        K.cd = rnd(70, 110);
        K.tg = null;
      }
    } else if (K.st === 'versglace') {
      const s = K.sl;
      tx = K.q;
      sp = 0.027;
      if (s.st !== 'ice' || K.t <= 0 || K.nr) {
        K.nr = 0;
        K.st = 'voyage';
        K.cd = 20;
        K.tg = null;
      } else if (Sphere.distance(K.p, K.q) < 0.02) {
        K.st = 'ligne';
        K.t = 6;
        Sons.bruit('orque', K.p);
      }
    } else if (K.st === 'ligne') {
      form = 2;
      sp = 0.001;
      tx = K.sl.p;
      if ((K.t <= 0 && K.M.every(m => m._t && Sphere.distance(m.p, m._t) < 0.02)) || K.t < -9) {
        K.st = 'vague';
        K.t = 3.4;
      }
    } else if (K.st === 'vague') {
      form = 2;
      sp = 0.05;
      tx = K.sl.p;
      const d = Sphere.distance(K.p, K.sl.p);
      if (Math.random() < dt * 14)
        lancerParticule(2, this.placer(K.p, K.h, rnd(-0.05, 0.05), 0.02, new V3()).multiplyScalar(R + 0.012), K.p, 0, 0, 0.9, 0.16, '#fff');
      if (d < 0.062 || K.t <= 0) {
        const s = K.sl;
        this.st.vague++;
        contemplation.evenement('vague', s.p);
        Carnet.remarquer('vague', s.p);
        Sons.bruit('surf', s.p);
        for (let i = 0; i < 4; i++) {
          const q = this.placer(K.p, K.h, (i - 1.5) * 0.025, 0.02, new V3());
          lancerGerbe(0, q, ['#ffffff', '#dff4ff', '#a9d8ff'], 12, 0.7, 2.2, 1.1, 0.075, 2.8);
          lancerParticule(2, q.clone().multiplyScalar(R + 0.015), q, 0, 0, 1.8, 0.5, '#fff');
        }
        if (s.st === 'ice') {
          s.st = 'saut';
          s.k = 0;
          s.from = s.p.clone();
          s.to = s.p.clone().addScaledVector(C.out, 0.05).normalize();
          s.court = 1;
        }
        K.st = 'poursuit';
        K.t = 7;
      }
    } else if (K.st === 'poursuit') {
      tx = K.sl.p;
      sp = 0.031;
      if (K.sl.court && K.sl.st === 'nage') {
        K.sl.court = 0;
        K.sl.t = 5;
      }
      if (K.t <= 0) {
        K.st = 'voyage';
        K.cd = rnd(80, 130);
        K.tg = null;
      }
    }
    {
      const pres = K.st === 'ligne' || K.st === 'vague' || K.st === 'poursuit' ? 0.012 : 0;
      K.la = pres;
      for (const m of K.M) m.la = pres;
    }
    if (sp) {
      K.v = (K.v || sp) + (sp - (K.v || sp)) * Math.min(1, dt * 1.5);
      this.nager(
        K,
        tx,
        K.v,
        K.st === 'vague' || K.st === 'ligne' ? 2.5 : 0.8,
        dt,
        K.st === 'vague' || K.st === 'poursuit' ? -0.012 : -0.028
      );
    }
    /* toutes respirent l'une après l'autre */
    if ((K.br -= dt) <= 0 && K.st !== 'vague') {
      K.br = rnd(13, 19);
      K.M.forEach((m, i) => (m.b = -1 - i * 0.45));
      K.bg = 1;
    } else if (!K.bg) for (const m of K.M) m.b = -9;
    for (const m of K.M) {
      if (K.st === 'ecole' && m.i === 3) {
        K.apprendreAChasser(m, dt);
        continue;
      }
      m.sl = Math.max(0, (m.sl || 0) - dt);
      let s2 = K.v || 0.017,
        r = R - 0.3 - (m.i % 2) * 0.1;
      if (form === 1) {
        const a = K.a + (m.i * TAU) / K.M.length,
          o = (0.062 + 0.035 * clamp((K.t - 12) / 20, 0, 1)) * (m.sl > 0 ? 0.38 : 1);
        offsetTo(K.p, K.h, a + 0.35, o, _ob);
        r = m.sl > 0 ? R - 0.1 : R - 0.2 - 0.12 * (m.i % 2);
        s2 = clamp(Sphere.distance(m.p, _ob) * 1.4, 0.02, 0.06);
        if (m.sl > 0 && m.sl < 1.3 && !m.cq) {
          m.cq = 1;
          m.claq = 1;
          let n = 0;
          while (n < 3 && bancsDePoissons.manger(K.S.p, 0.07)) n++;
          Sons.bruit('splash', m.p);
          lancerGerbe(0, m.p, ['#ffffff', '#dff4ff'], 12, 0.6, 1.6, 0.9, 0.06, 3);
        }
        if (m.sl <= 0) m.cq = 0;
      } else if (form === 2) {
        this.placer(K.p, K.h, (m.i - (K.M.length - 1) / 2) * 0.03, 0, _ob);
        r = R - 0.09;
        s2 = K.st === 'vague' ? K.v + clamp(Sphere.distance(m.p, _ob), 0, 0.05) * 0.9 : Math.min(0.035, Sphere.distance(m.p, _ob) * 1.2);
      } else {
        this.placer(K.p, K.h, m.dx, m.dy, _ob);
        const er = Sphere.distance(m.p, _ob);
        s2 = (K.v || 0.017) + clamp(er - 0.008, 0, 0.1) * 0.35;
      }
      const vis = m._t || (m._t = new V3());
      vis.copy(!form && Sphere.distance(m.p, K.p) > 0.16 ? K.p : _ob);
      if (form === 2 && K.st === 'ligne' && Sphere.distance(m.p, vis) < 0.008) {
        this.nager(m, K.sl.p, 0.0008, 2.5, dt, -0.012);
      } else {
        if (form !== 1 && Sphere.distance(m.p, vis) < (K.st === 'vague' ? 0.03 : 0.012)) vis.addScaledVector(K.h, 0.06).normalize();
        m.vv = (m.vv || s2) + (s2 - (m.vv || s2)) * Math.min(1, dt * (form === 2 ? 8 : 2));
        this.nager(m, vis, m.vv, form ? 2.6 : 1.3, dt, form === 2 || K.st === 'poursuit' ? -0.012 : -0.02);
        if (!form && Sphere.distance(m.p, K.p) > 0.3 && m.p.dot(contemplation.vc) < 0.6 && K.p.dot(contemplation.vc) < 0.6) {
          m.p.copy(K.p);
          m.h.copy(K.h);
          m.vp = null;
        }
      }
      m.claq = Math.max(0, (m.claq || 0) - dt * 0.9);
      if (m.b > -8) {
        m.b += dt * (m.b < 0 ? 1 : 0.55);
        const k = clamp(m.b, 0, 1);
        if (m.b >= 0) {
          m.r += (R - 0.3 + Math.sin(Math.PI * k) * 0.36 - m.r) * Math.min(1, dt * 7);
          m.pit = -0.55 * Math.cos(Math.PI * k);
          if (k > 0.42 && !m.sou) {
            m.sou = 1;
            const q = m.p.clone().addScaledVector(m.h, 0.03).normalize();
            lancerGerbe(0, q, ['#ffffff', '#e6f6ff'], 9, 0.12, 1.7, 1.1, 0.05, 1.1);
            if (m.i < 2) Sons.bruit('spout', q);
          }
          if (m.b >= 1) {
            m.b = -9;
            m.sou = 0;
          }
          continue;
        }
      }
      this.profondeurVisee(m, r, dt, form ? 2 : 1, 0.16);
    }
    K.bg = K.M.some(m => m.b > -8) ? 1 : 0;
  }

  vivreThons(dt) {
    const E = this.T;
    if (!E) return;
    E.cd -= dt;
    E.t -= dt;
    let sp = 0.021,
      tx = E.tg,
      f = 0;
    if (E.st === 'croise') {
      if (!E.tg || E.nr || Sphere.distance(E.p, E.tg) < 0.06 || E.t < -50) {
        E.tg = this.cap(E, 0.8);
        E.t = 0;
        E.nr = 0;
      }
      tx = E.tg;
      if (E.cd <= 0) {
        E.cd = 10;
        const S = vieDesBancs.plusProche(E.p, 0.7);
        if (S && this.bouleDeSardines(S)) {
          E.st = 'chasse';
          E.S = S;
          E.t = 60;
          E.ps = 0;
          E.out = 0;
        }
      }
    } else {
      const S = E.S,
        d = Sphere.distance(E.p, S.p);
      f = 1;
      tx = S.p;
      sp = d < 0.16 ? 0.046 : 0.03;
      if (E.out > 0) {
        E.out -= dt;
        tx = null;
        sp = 0.036;
      } else if (d < 0.025) {
        if (!E.ps) {
          this.st.parabole++;
          contemplation.evenement('parabole', S.p);
          Carnet.remarquer('parabole', S.p);
        }
        E.ps++;
        E.out = rnd(2.2, 3);
        for (const m of E.F) {
          if (Math.random() < 0.25 && bancsDePoissons.manger(m.p, 0.04)) {
            m.je = 0.5;
            if (Math.random() < 0.5) lancerGerbe(0, m.p, ['#ffffff', '#cfe8ff'], 4, 0.3, 1.2, 0.5, 0.04, 3);
          }
        }
      }
      if (E.ps >= 4 || E.t <= 0 || E.nr) {
        E.st = 'croise';
        E.cd = rnd(70, 120);
        E.tg = null;
      }
    }
    E.v = (E.v || sp) + (sp - (E.v || sp)) * Math.min(1, dt * 2);
    this.nager(E, tx, E.v, f ? 1.8 : 0.7, dt, f ? -0.018 : -0.03);
    E.f = (E.f || 0) + (f - (E.f || 0)) * Math.min(1, dt * 0.8);
    const n = E.F.length;
    for (const m of E.F) {
      const i = m.i - (n - 1) / 2,
        g = Math.floor(m.i / 4),
        x1 = i * 0.0125,
        y1 = Math.abs(i) ** 1.5 * 0.0042 - 0.01,
        x0 = ((m.i % 4) - 1.5) * 0.018 + (g % 2) * 0.009,
        y0 = -g * 0.02 + 0.02,
        k = E.f;
      this.placer(E.p, E.h, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, _ob);
      const vis = m._t || (m._t = new V3());
      vis.copy(_ob);
      const er = Sphere.distance(m.p, vis),
        s2 = E.v + clamp(er - 0.004, 0, 0.08) * 0.5;
      if (er < 0.014) vis.addScaledVector(E.h, 0.05).normalize();
      this.nager(m, vis, s2, 3, dt, -0.016);
      m.je = Math.max(0, (m.je || 0) - dt);
      this.profondeurVisee(m, R - (f ? 0.14 : 0.26) - 0.035 * ((m.i * 7) % 5) + 0.02 * Math.sin(m.w * 0.2), dt, 1.6, 0.08);
    }
  }

  /* le tourbillon : chacun garde son étage et sa distance au centre, tourne avec ses voisins. Un chasseur approche ? la colonne s'ouvre devant lui */
  vivreBarracudas(dt) {
    const B = this.B;
    if (!B) return;
    const nuit = Horloge.faitNuit(B.p);
    B.t -= dt;
    const jo = [...this.Q, ...(this.K ? this.K.M : [])]
      .filter(o => o.p.dot(B.p) > Math.cos(0.09))
      .map(o => {
        const d = o.p.dot(B.p);
        return [(o.p.dot(B.u) / d) * R, (o.p.dot(B.v) / d) * R];
      });
    if (B.t <= 0) {
      B.st = B.st === 'spire' ? 'banc' : 'spire';
      B.t = B.st === 'spire' ? rnd(70, 110) : rnd(14, 22);
      if (B.st === 'banc') B.tg = this.cap(B, 0.28);
      else B.sens *= Math.random() < 0.5 ? -1 : 1;
    }
    const mill = B.st === 'spire' && !nuit,
      sol = -Planete.altitude(B.p) * R;
    let cx = 0,
      cy = 0,
      L = 0,
      vx = 0,
      vy = 0;
    if (B.st === 'banc' && B.tg) {
      this.nager(B, B.tg, 0.012, 0.8, dt, -0.045);
      B.u.addScaledVector(B.p, -B.u.dot(B.p)).normalize();
      B.v.crossVectors(B.p, B.u).normalize();
    }
    const hx = B.h.dot(B.u),
      hy = B.h.dot(B.v);
    for (const f of B.F) {
      const o = Math.hypot(f.x, f.y) + 1e-6,
        et = 0.1 + f.g * Math.max(0.1, sol - 0.22),
        ro = 0.24 + 0.26 * f.g * f.g + f.d + 0.02 * Math.sin(f.w * 0.15 + f.g * 9);
      let X, Y;
      if (mill) {
        const e = clamp((ro - o) * 5, -1.2, 1.2);
        X = (-f.y / o) * B.sens + (f.x / o) * e;
        Y = (f.x / o) * B.sens + (f.y / o) * e;
      } else if (nuit) {
        X = Math.cos(f.w * 0.05 + f.g * 20) - f.x * 1.2;
        Y = Math.sin(f.w * 0.06 + f.g * 31) - f.y * 1.2;
      } else {
        X = hx * 1.5 - f.x * 2.2 + f.d * 6;
        Y = hy * 1.5 - f.y * 2.2 - f.d * 6;
      }
      for (const [jx, jy] of jo) {
        const dx = f.x - jx,
          dy = f.y - jy,
          d = Math.hypot(dx, dy) + 1e-6;
        if (d < 0.42) {
          const k = 4 * (1 - d / 0.42);
          X += (dx / d) * k;
          Y += (dy / d) * k;
          f.fu = 0.6;
        }
      }
      f.fu = Math.max(0, (f.fu || 0) - dt);
      const da = recif.angle(Math.atan2(Y, X) - f.a),
        tn = (f.fu > 0 ? 7 : 3.2) * dt;
      f.a += clamp(da, -tn, tn);
      f.vir += (clamp(da, -1, 1) - f.vir) * Math.min(1, dt * 4);
      const v = f.fu > 0 ? 0.5 : nuit ? 0.05 : mill ? 0.19 : 0.18;
      f.sp += (v - f.sp) * Math.min(1, dt * 3);
      f.x += Math.cos(f.a) * f.sp * dt;
      f.y += Math.sin(f.a) * f.sp * dt;
      f.z += ((mill || nuit ? et : 0.2 + f.g * 0.16) - f.z) * Math.min(1, dt * 0.5);
      f.w += dt * (3 + f.sp * 30);
      L += (f.x * Math.sin(f.a) - f.y * Math.cos(f.a)) / o;
      vx += Math.cos(f.a);
      vy += Math.sin(f.a);
    }
    const n = B.F.length;
    B.rot = L / n;
    B.pol = Math.hypot(vx, vy) / n;
    if (Math.abs(B.rot) > 0.8 && B.p.dot(contemplation.vc) > Math.cos(0.12)) {
      if ((B.seen += dt) > 3 && B.seen < 900) {
        B.seen = 1000;
        contemplation.evenement('tornade', B.p);
        Carnet.remarquer('tornade', B.p);
      }
    } else if (B.seen < 900) B.seen = 0;
  }

  menace(p, a) {
    const c = Math.cos(a);
    for (const s of this.Q) if (s.p.dot(p) > c) return s;
    if (this.K) for (const m of this.K.M) if (m.p.dot(p) > c) return m;
    return null;
  }

  vivrePoulpes(dt) {
    for (const o of this.P) {
      o.t -= dt;
      o.moving = 0;
      const men =
        o.st !== 'jet' &&
        (this.menace(o.p, 0.05) ||
          (plongee.k > 0.9 &&
            o.st === 'marche' &&
            _oa
              .copy(o.p)
              .multiplyScalar(o.r + 0.06)
              .distanceToSquared(camera.position) < 0.07 && { p: _ob.copy(camera.position).normalize() }) ||
          vieDesBancs.taps.find(t => t.t > 0.6 && t.p.dot(o.p) > Math.cos(0.03)));
      if (men) {
        o.st = 'jet';
        o.t = 1.5;
        betes.tournerDoucementVers(o, men.p, 1);
        this.st.encre++;
        contemplation.evenement('encre', o.p);
        Carnet.remarquer('encre', o.p);
        Sons.bruit('plip', o.p);
        for (let i = 0; i < 16; i++)
          this.bulles(
            Sphere.decaler(o.p, rnd(0, 0.004), rnd(0, TAU), _oa),
            o.r + rnd(0.03, 0.1),
            rnd(0.05, 0.12),
            '#1d1826',
            rnd(3, 5.5),
            0.01,
            Sphere.capAuHasard(o.p),
            rnd(0.0005, 0.002)
          );
      }
      if (o.st === 'jet') {
        o.up += (1 - o.up) * Math.min(1, dt * 6);
        _oa
          .copy(o.p)
          .addScaledVector(o.h, -0.05 * dt * clamp(o.t, 0.2, 1.2))
          .normalize();
        if (estEnPleineMer(_oa, -0.018)) {
          o.p.copy(_oa);
          o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
        }
        o.c += (0 - o.c) * Math.min(1, dt * 5);
        o.bl = 1;
        if (Math.random() < dt * 14)
          this.bulles(
            o.p,
            o.r + rnd(0.02, 0.08),
            rnd(0.04, 0.1),
            '#1d1826',
            rnd(2.5, 4.5),
            0.012,
            Sphere.capAuHasard(o.p),
            rnd(0.0004, 0.0015)
          );
        if (o.t <= 0) {
          o.st = 'cache';
          o.t = rnd(14, 26);
        }
      } else {
        o.up += (0 - o.up) * Math.min(1, dt * 1.5);
        o.bl = Math.max(0, (o.bl || 0) - dt * 0.4);
        if (o.st === 'cache') {
          o.c = Math.min(1, o.c + dt * 0.5);
          if (o.t <= 0) {
            o.st = 'marche';
            o.t = rnd(8, 18);
            let b = null,
              bd = 9;
            for (const f of this.fl) {
              if (f.k !== 2 && f.k !== 3) continue;
              const d = Sphere.distance(f.p, o.p);
              if (d > 0.025 && d < 0.09 && d < bd * (1 + Math.random())) {
                bd = d;
                b = f;
              }
            }
            o.tg = b ? Sphere.decaler(b.p, 0.011, rnd(0, TAU), new V3()) : this.cap(o, 0.06);
          }
        } else {
          o.c = Math.max(0, o.c - dt * 0.7);
          if (Sphere.distance(o.p, o.tg) < 0.005 || o.t <= 0) {
            o.st = 'cache';
            o.t = rnd(12, 26);
          } else {
            o.moving = 1;
            betes.tournerDoucementVers(o, o.tg, dt * 2);
            _oa
              .copy(o.p)
              .addScaledVector(o.h, 0.0032 * dt * (1 + 0.5 * Math.sin(o.w)))
              .normalize();
            if (estEnPleineMer(_oa, -0.018)) o.p.copy(_oa);
            else o.t = 0;
            o.w += dt * 4;
          }
        }
      }
      o.r = this.sol(o.p) + o.up * 0.13;
    }
  }

  /* les anguilles de sable : l'une se cache, ses voisines la suivent. Une vague de peur traverse le jardin */
  vivreAnguilles(dt) {
    for (const A of this.A) {
      if (A.p.dot(contemplation.vc) < Math.cos(0.7)) continue;
      const men = this.menace(A.p, 0.12),
        tap = vieDesBancs.taps.find(t => t.p.dot(A.p) > Math.cos(0.06)),
        cam0 = plongee.k > 0.7;
      let ca = 0;
      for (const f of A.F) {
        f.t -= dt;
        let peur = (men && men.p.dot(f.p) > Math.cos(0.045)) || (tap && tap.p.dot(f.p) > Math.cos(0.012));
        if (
          !peur &&
          cam0 &&
          _oa
            .copy(f.p)
            .multiplyScalar(f.r + 0.08)
            .distanceToSquared(camera.position) < 0.1
        )
          peur = 1;
        if (peur) {
          f.t = rnd(3, 6);
          f.on = 0.25;
        } else if (!(f.t > 0) && Math.random() < dt * 6) {
          for (const o of A.F)
            if (o.on > 0 && o !== f && o.p.dot(f.p) > Math.cos(0.0085) && (o.gen || 0) < 4) {
              f.t = rnd(2, 5);
              f.on = 0.25;
              f.gen = (o.gen || 0) + 1;
              break;
            }
        }
        if (peur) f.gen = 0;
        f.on = Math.max(0, (f.on || 0) - dt);
        const c = f.t > 0 ? 0 : Horloge.faitNuit(f.p) ? 0.12 : 1;
        f.e += (c - f.e) * Math.min(1, dt * (f.t > 0 ? 9 : 0.7));
        if (f.t > 0) ca++;
      }
      if (ca > A.F.length * 0.6 && !(A.v > 0)) {
        A.v = 30;
        contemplation.evenement('jardin', A.p);
        Carnet.remarquer('jardin', A.p);
      }
      A.v = Math.max(0, (A.v || 0) - dt);
    }
  }

  vivreLangoustes(dt) {
    const L = this.L;
    if (!L) return;
    const F = L.F,
      men =
        this.menace(L.p, 0.06) ||
        this.P.find(o => o.p.dot(L.p) > Math.cos(0.014)) ||
        vieDesBancs.taps.find(t => t.t > 0.6 && t.p.dot(L.p) > Math.cos(0.03));
    L.t -= dt;
    const route = ecosysteme.si === 2 || Horloge.faitNuit(L.p) || (orages.ev && orages.ev.k === 'orage');
    if (men && L.st !== 'rosace') {
      L.st = 'rosace';
      L.t = rnd(9, 13);
      let m = _oa.set(0, 0, 0);
      for (const f of F) m.add(f.p);
      L.c = m.normalize().clone();
      this.st.rosace++;
      contemplation.evenement('rosace', L.p);
      Carnet.remarquer('rosace', L.p);
      F.map((f, i) => [f, i])
        .sort((a, b) => 0)
        .forEach(([f], i) => (f.i = i));
    }
    if (L.st === 'rosace') {
      const n = F.length;
      for (const f of F) {
        Sphere.decaler(L.c, 0.0085 + n * 0.0003, (f.i * TAU) / n, _ob);
        const d = Sphere.distance(f.p, _ob);
        if (d > 0.0012) {
          betes.tournerDoucementVers(f, _ob, dt * 6);
          f.p.addScaledVector(f.h, Math.min(d, 0.014 * dt)).normalize();
          f.v = 1;
        } else {
          f.v = 0;
          betes.tournerDoucementVers(f, _ob.copy(f.p).multiplyScalar(2).sub(L.c).normalize(), dt * 4);
        }
      }
      if (L.t <= 0 && !men) {
        L.st = 'repos';
        L.t = rnd(6, 14);
      }
    } else if (L.st === 'repos') {
      for (const f of F) {
        f.v = 0;
        if (Math.random() < dt * 0.1) betes.tournerDoucementVers(f, Sphere.decaler(f.p, 0.02, rnd(0, TAU), _ob), 0.5);
      }
      if (L.t <= 0) {
        if (route) {
          L.st = 'file';
          L.t = rnd(40, 70);
          L.tg = null;
          const a = F.slice().sort((a, b) => b.p.dot(L.p) - a.p.dot(L.p));
          L.F = [a.pop(), ...a.reverse()];
          L.n = 0;
        } else L.t = 6;
      }
    } else {
      const a = F[0];
      if (!L.tg || Sphere.distance(a.p, L.tg) < 0.012)
        L.tg =
          Sphere.chercherLieu(
            q => Planete.altitude(q) < -0.024 && Planete.altitude(q) > -0.08 && !Planete.estPolaire(q) && this.estLoin(q),
            60,
            a.p,
            0.12
          ) || this.cap(a, 0.1);
      this.nager(a, L.tg, 0.0042, 1.4, dt, -0.022);
      a.v = 1;
      for (let i = 1; i < F.length; i++) {
        const f = F[i],
          g = F[i - 1],
          d = Sphere.distance(f.p, g.p);
        if (d > 0.0125) {
          betes.tournerDoucementVers(f, _ob.copy(g.p).addScaledVector(g.h, -0.006).normalize(), dt * 5);
          f.p.addScaledVector(f.h, Math.min(d - 0.0125, 0.0068 * dt)).normalize();
          f.v = 1;
        } else f.v = 0;
      }
      if (F.every((f, i) => !i || Sphere.distance(f.p, F[i - 1].p) < 0.016) && (L.n += dt) > 4 && L.n < 900) {
        L.n = 1000;
        contemplation.evenement('langfile', a.p);
        Carnet.remarquer('langfile', a.p);
      }
      if (L.t <= 0) {
        L.st = 'repos';
        L.t = rnd(20, 40);
      }
    }
    L.p.copy(F[F.length >> 1].p);
    for (const f of F) f.w += dt * (f.v ? 13 : 0);
  }

  vivreBaleines(dt) {
    for (const w of contemplation.whales) {
      w.fcd = (w.fcd ?? rnd(30, 70)) - dt;
      if (w.fi || w.mere || w.mg || w.fcd > 0 || w.st !== 'swim' || Horloge.faitNuit(w.p)) continue;
      w.fcd = 10;
      const S = vieDesBancs.plusProche(w.p, 0.6);
      if (
        !S ||
        !this.bouleDeSardines(S) ||
        Planete.altitude(S.p) > -0.042 ||
        Planete.estPolaire(S.p) ||
        (this.K && this.K.S === S && this.K.st === 'ronde') ||
        recif.S.some(r => r.p.dot(S.p) > Math.cos(0.25))
      )
        continue;
      let ok = 1;
      for (let i = 0; i < 8; i++) if (Planete.altitude(Sphere.decaler(S.p, 0.09, i * 0.785, _oa)) > -0.03) ok = 0;
      if (ok) {
        w.st = 'filet';
        w.fi = { S, k: 'va', t: 0 };
      }
    }
  }

  /* ce que craignent les sardines */
  tenirLaMenace(add) {
    for (const s of this.Q) if (s.st !== 'rode') add(s.p, s.st === 'charge' ? 0.062 : 0.04, s.h, 'r');
    if (this.K && this.K.st !== 'voyage') for (const m of this.K.M) add(m.p, m.sl > 0 ? 0.045 : 0.026, m.h, 'k');
    if (this.T && this.T.st === 'chasse') for (const m of this.T.F) if (m.i % 3 === 0) add(m.p, 0.032, m.h, 't2');
  }

  peuplerLaFlore() {
    const z = plongee.k > 0 ? 1 : clamp((15.6 - distanceDeLaMer()) / 1.2, 0, 1),
      vc = contemplation.vc;
    if (z <= 0) {
      if (this.key !== '') {
        this.key = '';
        for (const m of ocFM) m.count = 0;
      }
      return;
    }
    const pl = plongee.k > 0.5,
      key = pl ? 'p' : [Math.round(vc.x * 60), Math.round(vc.y * 60), Math.round(vc.z * 60), Math.round(z * 24)].join();
    if (key === this.key && !pl) return;
    this.key = key;
    for (const m of ocFM) m.count = 0;
    const c0 = Math.cos(pl ? 0.4 : 0.36);
    for (const f of this.fl) {
      const d = f.p.dot(vc);
      if (d < c0) continue;
      const m = ocFM[f.k],
        i = m.count;
      if (i >= m.instanceMatrix.count) continue;
      let s = z * clamp((d - c0) * 60, 0, 1);
      if (pl) {
        const e = f.M,
          dx = e[12] - camera.position.x,
          dy = e[13] - camera.position.y,
          dz = e[14] - camera.position.z,
          up = dx * f.p.x + dy * f.p.y + dz * f.p.z,
          D = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - up * up));
        if (ocFH[f.k] * f.z > -up - 0.04) s *= clamp((D - 0.13) / 0.22, 0, 1);
      }
      if (s < 0.02) continue;
      const A = m.instanceMatrix.array,
        o = i * 16;
      A.set(f.M, o);
      if (s < 1) for (let j = 0; j < 11; j++) A[o + j] *= s;
      m.setColorAt(i, ocCo.copy(f.c).multiplyScalar(f.v));
      m.count++;
    }
    for (const m of ocFM) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const K = this.K,
      E = this.T,
      B = this.B;
    for (const s of this.Q)
      L.push({ k: 'requin', p: s.p, d: 12.9, w: s.st === 'charge' || s.st === 'passe' ? 13 : 3, dv: s.st === 'rode' });
    if (K) L.push({ k: 'orque', p: K.p, d: 13.4, w: K.st === 'voyage' ? 5 : K.st === 'va' ? 8 : 17 });
    if (E) L.push({ k: 'thon', p: E.p, d: 13, w: E.st === 'chasse' ? 12 : 2.5 });
    if (B) L.push({ k: 'barracuda', p: B.p, d: 12.5, w: B.st === 'spire' && !Horloge.faitNuit(B.p) ? 11 : 2, dv: 1 });
    for (const A of this.A) if (!Horloge.faitNuit(A.p)) L.push({ k: 'anguille', p: A.p, d: 12.5, w: 4, dv: 1 });
    if (this.L) L.push({ k: 'langouste', p: this.L.p, d: 12.5, w: this.L.st === 'file' ? 10 : 3, dv: 1 });
    for (const o of this.P) L.push({ k: 'poulpe', p: o.p, d: 12.5, w: o.st === 'cache' ? 2.5 : 6, dv: 1 });
    if (this.sm[0]) L.push({ k: 'fumeur', p: this.sm[0].p, d: 12.5, w: 1.6, dv: 1 });
    for (const w of contemplation.whales) if (w.fi && w.fi.k !== 'va') L.push({ k: 'whale', p: w.fi.S.p, d: 13.8, w: 20 });
    if (vieDesManchots.C && vieDesManchots.C.spi) L.push({ k: 'peng', p: vieDesManchots.C.home, d: 12.9, w: 16 });
    {
      const f = this.fl.length && pick(this.fl);
      if (f && f.k < 2) L.push({ k: 'laminaire', p: f.p, d: 12.5, w: 7, dv: 1 });
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t) => L.push({ k, p: o.p, o, t }),
      K = this.K,
      T3 = this.T,
      B = this.B;
    for (const s of this.Q)
      at(
        'requin',
        s,
        s.st === 'charge'
          ? 'Le requin fonce dans le banc !'
          : s.st === 'approche'
            ? 'Le requin a senti les sardines'
            : s.st === 'fuit'
              ? 'Même le requin s’enfuit'
              : s.st === 'passe'
                ? 'Il ressort du banc et fait demi-tour'
                : 'Un requin, en ronde lente'
      );
    if (K)
      for (const m of K.M)
        at(
          'orque',
          m,
          K.st === 'ecole'
            ? m.i === 3
              ? (K.app || 0) < 0.6
                ? 'Le petit essaie de faire une vague. Raté'
                : 'Le petit a réussi sa vague'
              : 'Les grandes attendent, le petit s’entraîne'
            : K.st === 'ronde'
              ? m.sl > 0
                ? 'Un coup de queue pour assommer les sardines'
                : 'Les orques tournent, le banc se serre'
              : K.st === 'ligne'
                ? 'Côte à côte. Elles préparent une vague'
                : K.st === 'vague'
                  ? 'Elles nagent ensemble : la vague part'
                  : K.st === 'poursuit'
                    ? 'L’orque suit le phoque'
                    : m.i === 3
                      ? 'Le petit reste contre sa famille'
                      : 'Une orque, avec les siennes'
        );
    if (T3) for (const m of T3.F) at('thon', m, T3.st === 'chasse' ? 'Les thons chassent en arc de cercle' : 'Des thons, en rang serré');
    if (B)
      at('barracuda', B, B.st === 'spire' ? 'Les barracudas tournent, et personne ne mène' : 'Les barracudas changent de place, ensemble');
    for (const o of this.P)
      at(
        'poulpe',
        o,
        o.st === 'jet' ? 'Un nuage d’encre, et plus de poulpe' : o.c > 0.7 ? 'Une pierre ? Non, un poulpe' : 'Le poulpe marche sur ses bras'
      );
    for (const A of this.A) for (const f of A.F) if (f.e > 0.3) at('anguille', f, 'Les anguilles de sable, face au courant');
    if (this.L)
      for (const f of this.L.F)
        at(
          'langouste',
          f,
          this.L.st === 'file'
            ? 'Les langoustes marchent en file, antenne contre queue'
            : this.L.st === 'rosace'
              ? 'En rond, antennes dehors : personne n’entre'
              : 'Une langouste, à l’abri'
        );
    for (const f of this.sm) at('fumeur', f, 'Une source chaude. Ici, on vit sans soleil');
    if (plongee.k > 0.5)
      for (const f of this.fl)
        if (f.k !== 8 && f.p.dot(contemplation.vc) > Math.cos(0.09))
          at(
            f.k < 2 ? 'laminaire' : '',
            f,
            [
              'Une forêt de laminaires, de la roche au soleil',
              'Un herbier : la prairie de la mer',
              'Un rocher, et ceux qui s’y cachent',
              'Une gorgone, l’éventail du courant',
              'Des éponges, elles filtrent la mer',
              'Une étoile de mer',
              'Un oursin, tout en piquants',
              'Des algues rouges'
            ][f.k]
          );
  }

  contexte(C, vc) {
    if (!this.on) return;
    const n = (p, a) => p.dot(vc) > Math.cos(a);
    Object.assign(C, {
      requin: this.Q.some(s => n(s.p, 0.22)),
      orque: !!this.K && n(this.K.p, 0.3),
      thon: !!this.T && n(this.T.p, 0.25),
      barracuda: !!this.B && n(this.B.p, 0.13) && (plongee.k > 0.5 || distanceDeLaMer() < 14),
      poulpe: plongee.k > 0.5 && this.P.some(o => n(o.p, 0.07)),
      anguille: plongee.k > 0.5 && this.A.some(o => n(o.p, 0.08)),
      langouste: plongee.k > 0.5 && !!this.L && n(this.L.p, 0.07),
      laminaire: plongee.k > 0.5 && this.fl.some(f => f.k === 0 && n(f.p, 0.05)),
      fumeur: plongee.k > 0.5 && this.sm.some(f => n(f.p, 0.08))
    });
  }
}
var ocean = new Ocean();
