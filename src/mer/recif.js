class Recif {
  on = 0;
  S = [];
  M = null;

  angle(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  vitesse(S, x, y, o) {
    return o
      .copy(S.p)
      .addScaledVector(S.u, x / R)
      .addScaledVector(S.v, y / R)
      .normalize();
  }

  branche(x, y, z, dx, dy, dz, l, r0, r1, c, n = 5) {
    const d = new V3(dx, dy, dz).normalize();
    return [
      Forme.cylindre(r1, r0, l, n),
      c,
      new THREE.Matrix4().compose(
        new V3(x, y, z).addScaledVector(d, l / 2),
        new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d),
        new V3(1, 1, 1)
      )
    ];
  }

  formeDePoisson(l, h, w, c, cq, plus = [], th = 0.006, n = 8, tags = '') {
    const P = [
      [Forme.sphere(0.5, 10, 8), c, Forme.placeSimple(0, 0, 0, w, h, l)],
      [Forme.cone(0.5, 1, 5), cq, Forme.placeSimple(0, 0, -l * 0.6, w * 0.3, l * 0.36, h * 0.95, Math.PI / 2)],
      [Forme.sphere(0.5, 8, 5), cq, Forme.placeSimple(0, h * 0.42, -l * 0.06, w * 0.22, h * 0.5, l * 0.6)],
      [Forme.sphere(0.5, 6, 5), cq, Forme.placeSimple(0, -h * 0.38, -l * 0.12, w * 0.2, h * 0.42, l * 0.34)],
      [Forme.sphere(0.5, 6, 4), cq, Forme.placeSimple(w * 0.5, -h * 0.08, l * 0.1, w * 0.5, h * 0.1, l * 0.16)],
      [Forme.sphere(0.5, 6, 4), cq, Forme.placeSimple(-w * 0.5, -h * 0.08, l * 0.1, w * 0.5, h * 0.1, l * 0.16)],
      ...Forme.yeux(w * 0.4, h * 0.12, l * 0.33, l * 0.045 + 0.0015),
      ...plus
    ];
    return monterLeSquelette(Forme.enNombreAvecContour(Forme.assembler(P), n, th), 'Q'.repeat(P.length - tags.length) + tags, {
      hip: l * 0.7,
      t: [-h * 0.06, l * 0.2],
      tl: l * 0.22
    });
  }

  bancEn(l, h, w, z, c, e = 0.1, k = 1.05) {
    const q = Math.sqrt(1 - ((2 * z) / l) ** 2) * k;
    return [Forme.sphere(0.5, 10, 6), c, Forme.placeSimple(0, 0, z, w * q, h * q, l * e)];
  }

  modeleAnemone() {
    return Forme.assembler([
      [Forme.cylindre(0.05, 0.036, 0.05, 10), '#b9527a', Forme.placeSimple(0, 0.02, 0)],
      [Forme.sphere(0.05, 10, 6), '#e6a0b8', Forme.placeSimple(0, 0.045, 0, 1, 0.4, 1)],
      ...Array.from({ length: 30 }, (_, i) => {
        const a = i * 2.4,
          q = Math.sqrt((i + 1) / 30),
          o = q * 1.15;
        return this.branche(
          Math.cos(a) * 0.044 * q,
          0.045,
          Math.sin(a) * 0.044 * q,
          Math.cos(a) * o,
          1,
          Math.sin(a) * o,
          0.085 + 0.02 * (1 - q),
          0.0085,
          0.0065,
          '#e8c79a',
          5
        );
      }),
      ...Array.from({ length: 30 }, (_, i) => {
        const a = i * 2.4,
          q = Math.sqrt((i + 1) / 30),
          o = q * 1.15,
          n = new V3(Math.cos(a) * o, 1, Math.sin(a) * o).normalize(),
          l = 0.088 + 0.02 * (1 - q);
        return [
          Forme.sphere(0.0095, 6, 5),
          '#ff8fc0',
          Forme.placeSimple(Math.cos(a) * 0.044 * q + n.x * l, 0.045 + n.y * l, Math.sin(a) * 0.044 * q + n.z * l)
        ];
      })
    ]);
  }

  recommencer() {
    Object.assign(this, {
      on: 0,
      S: [],
      M: null,
      cy: -1,
      ch: 0,
      py: -1,
      fr: 0,
      tk: 0,
      st: {
        soin: 0,
        triche: 0,
        charge: 0,
        duo: 0,
        prise: 0,
        ponte: 0,
        pagure: 0,
        alerte: 0,
        blanc: 0,
        boucle: 0,
        saut: 0,
        tortue: 0,
        eclos: 0
      }
    });
    for (const v of vagues.r.value) v.set(0, 1, 0, 0);
  }

  fond(S) {
    S.g = S.g || new Float32Array(RCG * RCG);
    for (let j = 0; j < RCG; j++)
      for (let i = 0; i < RCG; i++)
        S.g[j * RCG + i] =
          R * (1 + Planete.altitude(this.vitesse(S, ((i / (RCG - 1)) * 2 - 1) * RCE, ((j / (RCG - 1)) * 2 - 1) * RCE, _xa)));
  }

  sol(S, x, y) {
    const u = clamp(((x / RCE + 1) / 2) * (RCG - 1), 0, RCG - 1.001),
      v = clamp(((y / RCE + 1) / 2) * (RCG - 1), 0, RCG - 1.001),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      g = S.g,
      k = j * RCG + i;
    return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + RCG] * (1 - a) + g[k + RCG + 1] * a) * b;
  }

  hauteur(S, x, y) {
    let h = this.sol(S, x, y);
    for (const c of S.C) {
      const d = (c.x - x) ** 2 + (c.y - y) ** 2,
        q = rcKR[c.k] * c.z * c.s;
      if (d < q * q) h = Math.max(h, c.r + rcKH[c.k] * c.z * c.s * 0.85);
    }
    return h;
  }

  chercherUnSite() {
    let best = null,
      bs = -9;
    for (let k = 0; k < 2600; k++) {
      const q = Sphere.lieuAuHasard(),
        h = Planete.altitude(q);
      if (h > -0.042 || h < -0.08 || Math.abs(q.y) > 0.7 || this.S.some(s => s.p.dot(q) > Math.cos(0.6))) continue;
      let mi = 9,
        ma = -9,
        sd = 0;
      for (let i = 0; i < 8; i++) {
        const a = Planete.altitude(Sphere.decaler(q, 0.08, i * 0.785, _xa)),
          b = Planete.altitude(Sphere.decaler(q, 0.13, i * 0.785, _xa));
        ma = Math.max(ma, a);
        mi = Math.min(mi, a, b);
        sd += b > -0.012 ? 1 : 0;
      }
      if (ma > -0.034) continue;
      const s = -Sphere.distance(q, contemplation.vc) * 0.8 - Math.abs(h + 0.056) * 14 - sd * 0.3 + (ruisseaux.L || []).length * 0;
      if (s > bs) {
        bs = s;
        best = q;
      }
    }
    return best;
  }

  placer(S, r0, r1, m, n = 60) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        d = Math.sqrt(rnd(r0 * r0, r1 * r1)),
        x = d * Math.cos(a),
        y = d * Math.sin(a),
        s = this.sol(S, x, y);
      if (
        s > R - 0.24 ||
        S.C.some(c => Math.hypot(c.x - x, c.y - y) < m + rcKR[c.k] * c.z) ||
        S.T.some(t => Math.hypot(t.x - x, t.y - y) < m + 0.05) ||
        S.A.some(t => Math.hypot(t.x - x, t.y - y) < m + 0.07)
      )
        continue;
      return [x, y, s];
    }
    return null;
  }

  corail(S, k, x, y, r, z, s = 1) {
    const c = {
      k,
      x,
      y,
      r,
      z: Math.min(z, (R - 0.1 - r) / rcKH[k]),
      s,
      a: rnd(0, TAU),
      c: pick(rcKC[k]),
      al: rnd(0, 0.35),
      bl: 0,
      sen: rnd(0.5, 1.1),
      ph: rnd(0, 9)
    };
    S.C.push(c);
    return c;
  }

  poissons(S, k, x, y, o) {
    return Object.assign(
      {
        S,
        k,
        x,
        y,
        r: R - 0.25,
        a: rnd(0, TAU),
        sp: 0,
        w: rnd(0, 9),
        st: 'erre',
        t: rnd(1, 6),
        ph: rnd(0, 9),
        sale: rnd(0, 1),
        po: 0,
        z: 1
      },
      o
    );
  }

  /* nager vers un point : on tourne d'abord, on accélère ensuite, on passe au-dessus du corail */
  nager(f, x, y, r, sp, dt, o = {}) {
    const dx = x - f.x,
      dy = y - f.y,
      d = Math.hypot(dx, dy),
      da = d > 0.004 ? this.angle(Math.atan2(dy, dx) - f.a) : 0,
      tn = (o.tn || 3.2) * dt;
    f.a += clamp(da, -tn, tn);
    f.vir = (f.vir || 0) + (clamp(da, -1, 1) - (f.vir || 0)) * Math.min(1, dt * 4);
    const v = sp * Math.min(1, d / 0.1) * Math.max(0.12, Math.cos(da));
    f.sp += (v - f.sp) * Math.min(1, dt * 4);
    f.x += Math.cos(f.a) * f.sp * dt;
    f.y += Math.sin(f.a) * f.sp * dt;
    f.w += (3 + f.sp * 70) * dt;
    if (!o.ras) r = Math.max(r, this.hauteur(f.S, f.x + Math.cos(f.a) * 0.05, f.y + Math.sin(f.a) * 0.05) + (o.e || 0.05));
    r = Math.min(r, R - 0.06);
    const vr = clamp((r - f.r) * 2.5, -0.24, 0.24);
    f.r += vr * dt;
    f.pit = (f.pit || 0) + (clamp(-vr * 2.4, -0.6, 0.6) - (f.pit || 0)) * Math.min(1, dt * 4);
    return d;
  }

  distanceCarree(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  rides(S, r0, r1) {
    const a = rnd(0, TAU),
      d = rnd(r0, r1);
    return [d * Math.cos(a), d * Math.sin(a)];
  }

  grain(S, x, y, r, c, s, l, vx, vy, vr) {
    if (S.P.length < 88) S.P.push({ x, y, r, c, s, l, t: 0, vx, vy, vr });
  }

  sable(S, x, y, r, n) {
    for (let i = 0; i < n; i++)
      this.grain(
        S,
        x,
        y,
        r,
        i % 2 ? '#fff4d0' : '#ecdba2',
        rnd(0.01, 0.02),
        rnd(1.2, 2.4),
        rnd(-0.05, 0.05),
        rnd(-0.05, 0.05),
        rnd(-0.03, 0.05)
      );
  }

  /* --- la station de nettoyage : on attend son tour, on se tient tranquille --- */
  soigner(f, dt) {
    const S = f.S,
      Q = S.Q,
      i = Q.indexOf(f);
    f.sale += dt / (f.k === 'mer' ? 60 : 85);
    if (i < 0) {
      if (f.sale > 1 && S.nd > 0.05 && f.st === 'erre' && Q.length < 3) {
        Q.push(f);
        f.at = 0;
        f.sv = 0;
      } else return false;
    }
    const j = Q.indexOf(f),
      st = S.st;
    f.at += dt;
    if (f.sec > 0) {
      f.sec -= dt;
      const w = S.W[f.sw || 0];
      this.nager(f, w.x, w.y, w.r, 0.3, dt, { tn: 6 });
      f.po = 0;
      if (f.sec <= 0) {
        Q.splice(j, 1);
        f.sale = 0.35;
        f.st = 'erre';
        f.t = 0;
      }
      return true;
    }
    if (j === 0) {
      const d = this.nager(f, st.x + 0.02, st.y, st.r + 0.32, 0.16, dt);
      if (d < 0.09) {
        if (!f.sv) {
          f.sv = 0.01;
          if (f.k !== 'mer' || Math.random() < 0.5) {
            contemplation.evenement('soin', S.p);
            Sons.bruit('soin', S.p);
          }
          Carnet.remarquer('soin', S.p);
        }
        f.sv += dt;
        f.po += (1 - f.po) * Math.min(1, dt * 2);
        f.sale -= dt * 0.1;
        if (f.sale <= 0) {
          Q.splice(j, 1);
          f.sale = 0;
          f.st = 'erre';
          f.t = 0;
          this.st.soin++;
        }
      }
    } else {
      const a = S.ent + j * 0.9;
      this.nager(
        f,
        st.x + Math.cos(a) * (0.22 + 0.16 * j),
        st.y + Math.sin(a) * (0.22 + 0.16 * j),
        st.r + 0.26 + 0.04 * Math.sin(T * 0.7 + f.ph),
        0.13,
        dt
      );
      f.po = 0;
    }
    if (f.at > 60 || S.nd < -0.05) {
      Q.splice(Q.indexOf(f), 1);
      f.sale = 0.5;
      f.st = 'erre';
      f.t = 0;
    }
    if (!Q.includes(f)) f.po = 0;
    return true;
  }

  vivreLabre(S, dt) {
    const M = this.M,
      h = S.Q[0] && S.Q[0].sv > 0 ? S.Q[0] : M.S === S && M.st === 'soin' ? M : S.to || null;
    S.hote = h;
    S.tri = (S.tri || 0) - dt;
    for (const w of S.W) {
      if (S.nd < -0.05) {
        this.nager(w, S.st.x + 0.1, S.st.y + 0.06 * w.i, S.st.r + 0.04, 0.08, dt, { ras: 1 });
        w.st = 'dort';
        continue;
      }
      if (w.fu > 0) {
        w.fu -= dt;
        const a = T * 1.7 + w.i * 3;
        this.nager(w, S.st.x + Math.cos(a) * 0.45, S.st.y + Math.sin(a) * 0.45, S.st.r + 0.3, 0.42, dt, { tn: 9 });
        continue;
      }
      if (h) {
        w.st = 'soigne';
        const g = h.k === 'mer' ? 0.16 : h.k === 'per' ? 0.09 : h.k === 'pap' ? 0.05 : h === M ? 0.3 : 0.16;
        if ((w.t -= dt) <= 0) {
          w.t = rnd(0.6, 1.8);
          w.of = h.k === 'mer' && Math.random() < 0.4 ? 0 : rnd(-1, 1);
          w.sd = Math.random() < 0.5 ? 1 : -1;
        }
        const o = w.of || 0,
          b = h.k === 'mer' && o === 0,
          c = Math.cos(h.a),
          s = Math.sin(h.a),
          l = b ? g * 1.25 : o * g,
          q = b ? 0 : (w.sd || 1) * g * 0.34;
        const d = this.nager(w, h.x + c * l - s * q, h.y + s * l + c * q, h.r + (b ? -0.02 : w.i ? 0.03 : -0.03), 0.3, dt, {
          ras: 1,
          tn: 8
        });
        w.bec = d < 0.04 ? 1 : 0;
        if (d < 0.04) w.a += this.angle(Math.atan2(h.y - w.y, h.x - w.x) - w.a) * Math.min(1, dt * 6);
      } else {
        w.st = 'danse';
        w.bec = 0;
        this.nager(
          w,
          S.st.x + 0.06 * Math.cos(T * 0.8 + w.i * 3),
          S.st.y + 0.06 * Math.sin(T * 0.8 + w.i * 3),
          S.st.r + 0.26 + 0.06 * Math.sin(T * 5 + w.i),
          0.16,
          dt,
          { tn: 6 }
        );
      }
    }
    /* la petite tricherie : une bouchée de mucus. Plus il y a de témoins, moins elle arrive */
    if (h && h.S && h !== M && !h.to && h.sv > 2 && S.tri <= 0) {
      S.tri = 4;
      if (Math.random() < (S.Q.length > 1 ? 0.04 : 0.2)) {
        h.sec = 2.4;
        h.sw = (Math.random() * 2) | 0;
        h.po = 0;
        S.W[h.sw].fu = 2.6;
        S.tri = 30;
        this.st.triche++;
        contemplation.evenement('triche', S.p);
        Carnet.remarquer('triche', S.p);
      }
    }
  }

  /* --- l'anémone et ses clowns --- */
  vivreClowns(S, A, dt) {
    A.fed = Math.max(0, A.fed - dt * 0.25);
    const men = S.m.some(m => this.distanceCarree(m, A) < 0.34),
      [F, Ma] = A.F,
      nuit = S.nd < -0.05;
    if (ecosysteme.si < 2 && !A.oe && A.oy !== ecosysteme.year && !nuit && A.F.length < 5 && Math.random() < dt * 0.02) {
      A.oe = 0.01;
      A.oy = ecosysteme.year;
    }
    if (A.oe) {
      A.oe += dt;
      if ((A.oe > 60 && nuit) || A.oe > 200) {
        A.oe = 0;
        this.st.eclos++;
        for (let i = 0; i < 14; i++)
          this.grain(S, A.x + 0.09, A.y, A.r + 0.02, '#ffb070', 0.008, rnd(3, 5), rnd(-0.04, 0.04), rnd(-0.04, 0.04), rnd(0.04, 0.09));
        if (A.F.length < 4) A.F.push(this.poissons(S, 'clown', A.x + 0.08, A.y, { r: A.r + 0.05, A, i: 3, z: 0.35, st: 'nid' }));
      }
    }
    for (const f of A.F) {
      f.t -= dt;
      if (f.i > 1 && f.z < 0.8) f.z += dt * 0.0012;
      const nid = (sp, h = 0.15, e = 0.06) =>
        this.nager(
          f,
          A.x + e * Math.cos(T * (0.9 + f.i * 0.13) + f.ph),
          A.y + e * Math.sin(T * (1.13 - f.i * 0.1) + f.ph * 2),
          A.r + h + 0.02 * Math.sin(T * 1.7 + f.ph),
          sp,
          dt,
          { ras: 1, tn: 5 }
        );
      if (men) {
        nid(0.2, 0.055, 0.02);
        f.st = 'nid';
        f.cac = 1;
        f.m = 0;
        continue;
      }
      f.cac = 0;
      if (nuit) {
        nid(0.05, 0.06, 0.03);
        f.st = 'dort';
        continue;
      }
      if (f.st === 'dort') f.st = 'nid';
      if (f.st === 'charge') {
        const p = f.but;
        if (!p || f.t <= 0) {
          f.st = 'nid';
          f.t = 5;
          continue;
        }
        if (this.nager(f, p.x, p.y, p.r, 0.42, dt, { tn: 9, ras: 1 }) < 0.07 && p.st !== 'fuit') {
          p.st = 'fuit';
          p.t = 4.5;
          p.de = A;
          p.coup = 1;
          this.st.charge++;
          contemplation.evenement('clown', S.p);
          Carnet.remarquer('clown', S.p);
          f.t = 1.4;
        }
        if (this.distanceCarree(f, A) > 0.5) f.t = 0;
        continue;
      }
      if (f.st === 'plancton') {
        if (!f.m) {
          if (this.nager(f, A.x + f.ox, A.y + f.oy, R - 0.08, 0.15, dt) < 0.05 || f.t <= 0) {
            f.m = 1;
            f.t = 9;
          }
        } else if ((nid(0.17) < 0.05 && f.r < A.r + 0.15) || f.t <= 0) {
          f.m = 0;
          f.st = 'nid';
          f.t = rnd(8, 20);
          A.fed = 1;
        }
        continue;
      }
      if (f.i === 1 && A.oe) {
        this.nager(f, A.x + 0.1, A.y + 0.012, A.r + 0.035, 0.1, dt, { ras: 1 });
        f.ev = 1;
        f.w += dt * 14;
        continue;
      }
      f.ev = 0;
      nid(f.i ? 0.09 : 0.075);
      if (f.t <= 0) {
        f.t = rnd(6, 16);
        if (f.i < 3 && Math.random() < 0.6) {
          f.st = 'plancton';
          [f.ox, f.oy] = this.rides(S, 0.05, 0.16);
          f.t = 9;
        }
      }
    }
  }

  /* --- papillons, perroquets, mérou --- */
  vivreLibres(S, dt) {
    for (const f of S.F) {
      f.t -= dt;
      f.je = Math.max(0, (f.je || 0) - dt);
      const men = f.k !== 'mer' && f.k !== 'per' && S.m.find(m => this.distanceCarree(m, f) < 0.3);
      if (men && f.st !== 'fuit') {
        f.st = 'fuit';
        f.t = 3;
        f.de = men;
        const i = S.Q.indexOf(f);
        if (i >= 0) S.Q.splice(i, 1);
      }
      if (f.st === 'fuit') {
        const a = Math.atan2(f.y - f.de.y, f.x - f.de.x);
        this.nager(f, clamp(f.x + Math.cos(a) * 0.5, -1, 1), clamp(f.y + Math.sin(a) * 0.5, -1, 1), R - 0.2, 0.36, dt, { tn: 7 });
        f.po = 0;
        if (f.t <= 0) {
          f.st = 'erre';
          f.t = 0;
        }
        continue;
      }
      if (f.k === 'mer' && vieDuRecif.merou(S, f, dt)) continue;
      if (S.nd < -0.07) {
        if (!f.lit) {
          const c = pick(S.C);
          f.lit = [c.x + rnd(-0.12, 0.12), c.y + rnd(-0.12, 0.12)];
        }
        const d = this.nager(f, f.lit[0], f.lit[1], this.sol(S, ...f.lit) + 0.06 * (f.k === 'mer' ? 1.6 : 1), 0.1, dt, { e: 0.045 });
        f.st = 'dort';
        f.po = 0;
        f.coc = f.k === 'per' && d < 0.06 ? Math.min(1, (f.coc || 0) + dt * 0.25) : 0;
        continue;
      }
      if (f.st === 'dort') {
        f.st = 'erre';
        f.t = rnd(0, 4);
        f.lit = null;
        f.coc = 0;
      }
      if (this.soigner(f, dt)) continue;
      if (f.st === 'broute') {
        const c = f.c,
          g = c.A ? 0.1 : rcKR[c.k] * c.z * c.s + (f.k === 'per' ? 0.055 : 0.035),
          top = c.A ? c.r + 0.12 : c.r + rcKH[c.k] * c.z * c.s * 0.6,
          d = this.nager(f, c.x + Math.cos(f.ang) * g, c.y + Math.sin(f.ang) * g, top, 0.15, dt, { ras: 1 });
        if (d < 0.05) {
          f.a += this.angle(Math.atan2(c.y - f.y, c.x - f.x) - f.a) * Math.min(1, dt * 5);
          if ((f.bt = (f.bt || 0) - dt) <= 0) {
            f.bt = f.k === 'per' ? 1.1 : 0.7;
            f.je = 0.35;
            if (f.k === 'per') {
              c.al = Math.max(0, c.al - 0.13);
              f.ven++;
              if (Math.random() < 0.5)
                this.grain(
                  S,
                  f.x + Math.cos(f.a) * 0.09,
                  f.y + Math.sin(f.a) * 0.09,
                  f.r,
                  '#dfe8a0',
                  0.009,
                  1,
                  rnd(-0.05, 0.05),
                  rnd(-0.05, 0.05),
                  -0.03
                );
            }
          }
        } else f.t += dt * 0.5;
        if (c.A) {
          const cl = c.A.F[0];
          if (d < 0.3 && cl && !['charge'].includes(cl.st) && !cl.cac) {
            cl.st = 'charge';
            cl.but = f;
            cl.t = 5;
            cl.m = 0;
          }
        }
        if (f.t <= 0) {
          f.st = 'erre';
          f.t = rnd(2, 6);
          f.c = null;
        }
        continue;
      }
      if (!f.tg || f.t <= 0) {
        f.t = rnd(4, 9);
        f.tg = this.rides(S, 0.15, 0.95);
        f.hr = f.k === 'mer' ? R - 0.32 : R - rnd(0.12, 0.3);
        const x = Math.random();
        if (f.k === 'per' && x < 0.75) {
          f.c = S.C.reduce((a, b) => (b.al - this.distanceCarree(b, f) * 0.25 > a.al - this.distanceCarree(a, f) * 0.25 ? b : a));
          f.st = 'broute';
          f.ang = rnd(0, TAU);
          f.t = rnd(6, 11);
        } else if (f.k === 'pap' && x < 0.6) {
          const A = x < 0.33 && pick(S.A);
          f.c = A ? { A, x: A.x, y: A.y, r: A.r } : pick(S.C);
          f.st = 'broute';
          f.ang = rnd(0, TAU);
          f.t = rnd(4, 8);
        }
        if (f.st === 'broute') continue;
      }
      this.nager(f, f.tg[0], f.tg[1], f.hr, f.k === 'mer' ? 0.085 : 0.12, dt, { tn: 2 });
      if (f.k === 'per' && f.ven > 7) {
        f.ven = 0;
        f.nu = 1.6;
      }
      if (f.nu > 0) {
        f.nu -= dt;
        if (Math.random() < dt * 16)
          this.grain(
            S,
            f.x - Math.cos(f.a) * 0.09,
            f.y - Math.sin(f.a) * 0.09,
            f.r - 0.02,
            '#fff6d8',
            rnd(0.007, 0.013),
            3.4,
            rnd(-0.02, 0.02),
            rnd(-0.02, 0.02),
            -0.09
          );
      }
    }
  }

  vivreMurene(S, dt) {
    const u = S.U,
      h = S.dh,
      o = S.mu;
    u.t -= dt;
    u.gob = Math.max(0, (u.gob || 0) - dt);
    S.G.gob = Math.max(0, (S.G.gob || 0) - dt);
    if (u.st === 'trou') {
      u.x = o.x + Math.cos(S.ent) * 0.1;
      u.y = o.y + Math.sin(S.ent) * 0.1;
      u.a = S.ent;
      u.r = o.r + 0.04;
      u.k2 = Math.max(0, (u.k2 || 0) - dt);
      u.w += dt * 1.2;
      u.sp = 0;
      u.pit = 0;
      return;
    }
    u.k2 = Math.min(1, (u.k2 || 0) + dt);
    if (u.st === 'sort') {
      if (this.nager(u, h.x, h.y, h.r + 0.1, 0.19, dt, { ras: 1, tn: 2.6 }) < 0.1 || u.t <= 0) {
        u.st = 'fouille';
        u.t = 6;
        u.ess = 0;
        this.sable(S, h.x, h.y, h.r + 0.04, 6);
      }
    } else if (u.st === 'fouille') {
      this.nager(u, h.x + 0.09 * Math.cos(T * 1.6), h.y + 0.09 * Math.sin(T * 1.6), h.r + 0.08, 0.16, dt, { ras: 1, tn: 4 });
      if (u.t <= 0) {
        u.st = 'retour';
        u.t = 14;
      }
    } else {
      const x = o.x + Math.cos(S.ent) * 0.16,
        y = o.y + Math.sin(S.ent) * 0.16;
      if (this.nager(u, x, y, o.r + 0.07, 0.19, dt, { ras: 1, tn: 2.6 }) < 0.06 || u.t <= 0) u.st = 'trou';
    }
  }

  /* --- le gobie voit, la crevette creuse : une antenne posée sur la queue --- */
  vivreGobie(S, t, dt) {
    const M = this.M,
      dan =
        S.m.some(m => this.distanceCarree(m, t) < 0.34) ||
        this.distanceCarree(S.G, t) < 0.22 ||
        (M.S === S && M.st !== 'loin' && this.distanceCarree(M, t) < 0.3);
    if (dan) {
      if (!(t.al > 0)) {
        t.fl = 0.5;
        this.st.alerte++;
        if (S.G.st !== 'dort') {
          Carnet.remarquer('gobie', S.p);
          Sons.bruit('clac', S.p);
          if (Math.random() < 0.3) contemplation.evenement('gobie', S.p);
        }
      }
      t.al = rnd(3, 5);
    }
    t.al -= dt;
    t.fl = Math.max(0, t.fl - dt);
    const nuit = S.nd < -0.03,
      ren = (t.al > 0 && t.fl <= 0.25) || nuit;
    t.g += ((ren ? 0 : 1) - t.g) * Math.min(1, dt * (ren ? 9 : 1.2));
    if (ren) t.k = Math.max(0, t.k - dt * 5);
    else if (t.g > 0.8) {
      t.t += dt;
      const q = t.t % 7;
      t.k = q < 2.6 ? q / 2.6 : q < 3.3 ? 1 : q < 5.4 ? 1 - (q - 3.3) / 2.1 : 0;
      t.po = q < 2.9;
      if (q >= 2.9 && q - dt < 2.9) this.sable(S, t.x + Math.cos(t.a + 0.8) * 0.085, t.y + Math.sin(t.a + 0.8) * 0.085, t.r + 0.012, 4);
    }
  }

  /* --- le pagure : il grandit, il déménage, et l'anémone suit --- */
  vivrePagure(S, h, dt) {
    h.t -= dt;
    h.gr += dt / 280;
    h.vit = 0;
    const go = (x, y, v) => {
      const d = Math.hypot(x - h.x, y - h.y),
        da = this.angle(Math.atan2(y - h.y, x - h.x) - h.a);
      h.a += clamp(da, -1.6 * dt, 1.6 * dt);
      const q = v * Math.max(0, Math.cos(da)) * Math.min(1, d / 0.02);
      h.x += Math.cos(h.a) * q * dt;
      h.y += Math.sin(h.a) * q * dt;
      h.vit = q;
      h.w += q * dt * 260;
      return d;
    };
    const peur = S.m.some(m => this.distanceCarree(m, h) < 0.25) || S.nd < -0.1;
    h.rk += ((peur && h.st !== 'nu' ? 1 : 0) - h.rk) * Math.min(1, dt * 4);
    if (h.rk > 0.5) return;
    if (h.st === 'marche') {
      if (!h.tg || h.t <= 0 || go(h.tg[0], h.tg[1], 0.032) < 0.01) {
        if (h.gr > 1) {
          const z = S.Z.filter(z => !z.h).sort((a, b) => this.distanceCarree(a, h) - this.distanceCarree(b, h))[0];
          if (z) {
            h.st = 'visite';
            h.nz = z;
            h.t = 60;
            return;
          }
        }
        if (h.tg && Math.random() < 0.5) {
          h.st = 'mange';
          h.t = rnd(3, 7);
        }
        h.tg = null;
        const q = this.placer(S, 0.15, 1, 0.02, 20);
        if (q) {
          h.tg = q;
          if (h.st === 'marche') h.t = rnd(8, 20);
        }
      }
    } else if (h.st === 'mange') {
      if (h.t <= 0) {
        h.st = 'marche';
        h.t = rnd(8, 20);
      }
    } else if (h.st === 'visite') {
      const z = h.nz,
        a = z.a;
      if (go(z.x + Math.cos(a) * 0.07, z.y + Math.sin(a) * 0.07, 0.034) < 0.012) {
        h.st = 'tate';
        h.t = 4;
      } else if (h.t <= 0) h.st = 'marche';
    } else if (h.st === 'tate') {
      const z = h.nz;
      h.a += this.angle(Math.atan2(z.y - h.y, z.x - h.x) - h.a) * Math.min(1, dt * 4);
      if (h.t <= 0) {
        const o = h.z;
        o.h = null;
        o.x = h.x;
        o.y = h.y;
        o.a = h.a;
        h.st = 'nu';
        h.t = 1.4;
        h.oz = o;
        h.z = null;
        h.an = 0;
        this.st.pagure++;
        contemplation.evenement('pagure', S.p);
        Carnet.remarquer('pagure', S.p);
      }
    } else if (h.st === 'nu') {
      const z = h.nz;
      go(z.x, z.y, 0.07);
      if (h.t <= 0) {
        h.x = z.x;
        h.y = z.y;
        h.a = z.a;
        z.h = h;
        h.z = z;
        h.st = 'porte';
        h.t = 5;
      }
    } else if (h.st === 'porte') {
      h.an = clamp(1 - h.t / 5, 0, 1);
      if (h.t <= 0) {
        h.an = 1;
        h.gr = 0;
        h.st = 'marche';
        h.t = 0;
        const o = h.oz;
        if (o) o.z = clamp(o.z, 0.8, 1.4);
      }
    }
  }

  /* --- la raie manta --- */
  vivreManta(dt) {
    const m = this.M;
    if (!m) return;
    m.t -= dt;
    m.w += dt * (1.5 + m.sp * 5);
    const S = m.S,
      nag = (x, y, r, sp, tn = 0.9) => {
        const dx = x - m.x,
          dy = y - m.y,
          d = Math.hypot(dx, dy),
          da = this.angle(Math.atan2(dy, dx) - m.a),
          q = clamp(da, -tn, tn);
        m.a += q * dt;
        m.bk += (clamp(-q * 0.55, -0.6, 0.6) - m.bk) * Math.min(1, dt * 1.4);
        m.sp += (sp - m.sp) * Math.min(1, dt);
        m.x += Math.cos(m.a) * m.sp * dt;
        m.y += Math.sin(m.a) * m.sp * dt;
        m.r += clamp(r - m.r, -0.12 * dt, 0.12 * dt);
        return d;
      };
    for (const e of m.E) {
      e.t -= dt;
      if (e.t <= 0) {
        e.t = e.k > 0 ? rnd(9, 22) : rnd(3, 5);
        e.on = !e.on && m.st !== 'part';
      }
      e.k += ((e.on ? 1 : 0) - e.k) * Math.min(1, dt * 1.3);
    }
    if (m.st === 'loin') {
      if (m.t <= 0 && this.S.length) {
        m.S = pick(this.S);
        if (m.S.prof > -0.03) {
          m.t = 20;
          m.S = this.S.find(s => s.prof < -0.03);
          if (!m.S) return;
        }
        const a = m.S.ent;
        m.x = Math.cos(a) * 2.5;
        m.y = Math.sin(a) * 2.5;
        m.a = a + Math.PI;
        m.r = R - 0.4;
        m.st = 'vient';
        m.sp = 0.2;
        m.sale += 0.5;
        m.vu = 0;
      }
      return;
    }
    m.x = clamp(m.x, -3.2, 3.2);
    m.y = clamp(m.y, -3.2, 3.2);
    if (m.st === 'vient') {
      if (nag(Math.cos(S.ent) * 0.5, Math.sin(S.ent) * 0.5, R - 0.2, 0.22) < 0.25) {
        m.st = 'tourne';
        m.t = rnd(26, 40);
        m.gi = Math.random() < 0.5 ? 1 : -1;
        contemplation.evenement('manta', S.p);
      }
    } else if (m.st === 'tourne') {
      const a = Math.atan2(m.y, m.x) + m.gi * 0.55;
      nag(Math.cos(a) * 0.66, Math.sin(a) * 0.66, R - 0.19, 0.21, 1.1);
      if (m.sale > 1 && S.nd > 0 && !S.Q.length && m.t < 24) {
        m.st = 'soin';
        m.t = 20;
      } else if (S.nd < 0.1 && m.lp < 0 && Math.random() < dt * 0.09) {
        m.lp = 0;
        this.st.boucle++;
        contemplation.evenement('boucle', S.p);
        Carnet.remarquer('boucle', S.p);
      }
      if (m.lp >= 0 && (m.lp += dt / 3.6) >= 1) m.lp = -1;
      if (m.t <= 0 && m.lp < 0) {
        m.st = 'part';
        m.t = 30;
      }
    } else if (m.st === 'soin') {
      const a = Math.atan2(m.y - S.st.y, m.x - S.st.x) + m.gi * 0.8;
      nag(S.st.x + Math.cos(a) * 0.17, S.st.y + Math.sin(a) * 0.17, Math.max(R - 0.2, S.st.r + 0.3), 0.075, 0.7);
      m.sale -= dt * 0.07;
      if (m.t < 19 && !m.vu) {
        m.vu = 1;
        Carnet.remarquer('mantasoin', S.p);
        contemplation.evenement('mantasoin', S.p);
      }
      if (m.sale <= 0 || m.t <= 0) {
        m.st = 'tourne';
        m.t = rnd(8, 16);
        this.st.soin++;
      }
    } else if (m.st === 'part') {
      if (nag(Math.cos(S.ent) * 2.5, Math.sin(S.ent) * 2.5, R - 0.3, 0.3) < 0.4 || m.t <= 0) {
        if (Math.random() < 0.65 && m.t > 0) {
          m.st = 'saut';
          m.t = 0;
          m.s0 = 1;
          m.a = S.ent;
        } else {
          m.st = 'loin';
          m.t = rnd(40, 80);
          m.S = null;
        }
      }
    } else if (m.st === 'saut') {
      m.t += dt * 0;
      m.sj = (m.sj || 0) + dt / 2;
      const k = m.sj;
      m.x += Math.cos(m.a) * 0.42 * dt;
      m.y += Math.sin(m.a) * 0.42 * dt;
      m.r = R - 0.3 + Math.sin(Math.PI * clamp(k, 0, 1)) * 0.95;
      const q = this.vitesse(S, m.x, m.y, _xc);
      if (k > 0.12 && m.s0 === 1) {
        m.s0 = 2;
        lancerGerbe(0, q, ['#ffffff', '#cfeeff'], 14, 0.6, 2, 0.9, 0.06, 3);
        Sons.bruit('splash', q);
        this.st.saut++;
        contemplation.evenement('mantasaut', q);
        Carnet.remarquer('mantasaut', q);
      }
      if (k > 0.88 && m.s0 === 2) {
        m.s0 = 3;
        lancerGerbe(0, q, ['#ffffff', '#cfeeff', '#a8dcf5'], 26, 1, 2.4, 1.1, 0.08, 3);
        Sons.bruit('splash', q);
      }
      if (k >= 1) {
        m.sj = 0;
        m.st = 'loin';
        m.t = rnd(40, 80);
        m.S = null;
      }
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const S of this.S) {
      L.push({ k: 'recif', p: S.p, d: 12.1, w: S.fr > 0 ? 16 : S.G.st === 'invite' || S.G.st === 'chasse' ? 12 : S.hote ? 9 : 6 });
    }
    const m = this.M;
    if (m && m.S && m.st !== 'loin')
      L.push({
        k: 'manta',
        p: this.vitesse(m.S, m.x, m.y, new V3()),
        d: 12.5,
        w: m.st === 'saut' ? 14 : m.st === 'soin' || m.lp >= 0 ? 12 : 8
      });
  }

  raconter(L) {
    if (relief.play) return;
    const at = (S, o, k, t) => L.push({ k, p: this.vitesse(S, o.x, o.y, new V3()), t, r: o.r });
    for (const S of this.S) {
      if (S.p.dot(contemplation.vc) < Math.cos(0.5)) continue;
      for (const c of S.C)
        at(
          S,
          c,
          'corail',
          S.fr > 0
            ? 'Le corail pond : une neige rose qui monte'
            : c.bl > 0.5
              ? 'L’eau est trop chaude : le corail a perdu ses algues et sa couleur'
              : c.al > 0.6
                ? 'Les algues gagnent. Vivement le poisson-perroquet'
                : c === S.dh
                  ? 'Le corail abrite les demoiselles ; elles le nourrissent'
                  : 'Un corail, coloré par les algues qu’il héberge'
        );
      for (const A of S.A) {
        at(S, A, 'clown', A.oe ? 'Le père évente ses œufs, à l’abri des tentacules' : 'L’anémone pique tout le monde, sauf ses clowns');
        for (const f of A.F)
          at(
            S,
            f,
            'clown',
            f.st === 'charge'
              ? 'Le clown défend sa maison !'
              : f.m
                ? 'Il rapporte à manger à son anémone'
                : f.st === 'dort'
                  ? 'Un clown dort dans les tentacules'
                  : 'Un poisson-clown, dans son anémone'
          );
      }
      for (const w of S.W)
        at(
          S,
          w,
          'labre',
          w.fu > 0
            ? 'Il a mordu son client. Il s’en va, vite'
            : w.st === 'soigne'
              ? 'Le labre retire les parasites, un par un'
              : w.st === 'danse'
                ? 'Le labre danse : la station est ouverte'
                : 'Le labre nettoyeur dort'
        );
      for (const f of S.F) {
        const i = S.Q.indexOf(f);
        at(
          S,
          f,
          f.k === 'mer' ? 'merou' : f.k === 'per' ? 'perroquet' : 'papillonp',
          f.sec > 0
            ? 'Mordu ! Il poursuit le tricheur'
            : i === 0 && f.sv
              ? 'Immobile, il se laisse nettoyer'
              : i > 0
                ? 'Il attend son tour'
                : f.st === 'invite'
                  ? 'Le mérou secoue la tête : « on chasse ensemble ? »'
                  : f.st === 'chasse'
                    ? 'Le mérou attend ce que la murène fera sortir'
                    : f.coc > 0.5
                      ? 'Le perroquet dort dans une bulle qu’il a filée'
                      : f.nu > 0
                        ? 'Il a croqué du corail mort : il en fait du sable'
                        : f.st === 'broute'
                          ? f.k === 'per'
                            ? 'Le perroquet gratte les algues du corail'
                            : 'Le papillon picore les polypes'
                          : f.k === 'mer'
                            ? 'Un mérou, patient'
                            : f.k === 'per'
                              ? 'Un poisson-perroquet'
                              : 'Un poisson-papillon'
        );
      }
      at(
        S,
        S.U,
        'murene',
        S.U.st === 'trou' ? 'La murène respire, la gueule entrouverte' : 'La murène fouille le corail, le mérou guette dehors'
      );
      for (const t of S.T)
        at(S, t, 'gobie', t.al > 0 ? 'Un coup de queue : tout le monde au terrier' : 'La crevette creuse, le gobie monte la garde');
      for (const h of S.H)
        at(
          S,
          h,
          'pagure',
          h.st === 'nu'
            ? 'Tout nu ! Vite, l’autre coquille'
            : h.st === 'tate'
              ? 'Le pagure visite une coquille plus grande'
              : h.st === 'porte'
                ? 'Il fait déménager son anémone avec lui'
                : 'Un pagure, et l’anémone qui le protège'
        );
      for (const f of S.D.slice(0, 4)) at(S, f, 'demoiselle', 'Des demoiselles, au-dessus de leur corail');
    }
    const m = this.M;
    if (m && m.S && m.st !== 'loin')
      at(
        m.S,
        m,
        'manta',
        m.st === 'saut'
          ? 'La raie manta s’envole !'
          : m.st === 'soin'
            ? 'La raie ralentit au-dessus de la station'
            : m.lp >= 0
              ? 'Elle danse des boucles dans le plancton'
              : 'Une raie manta et ses rémoras'
      );
  }

  contexte(C, vc) {
    if (!this.on) return;
    const S = this.S.find(S => S.p.dot(vc) > Math.cos(0.17));
    if (S)
      Object.assign(C, {
        corail: true,
        clown: S.A.length > 0,
        labre: true,
        perroquet: S.F.some(f => f.k === 'per'),
        merou: true,
        gobie: S.T.length > 0,
        pagure: S.H.length > 0
      });
    const m = this.M;
    C.manta = !!m && !!m.S && m.st !== 'loin' && Math.hypot(m.x, m.y) < 1.4 && m.S.p.dot(vc) > Math.cos(0.25);
  }
}
var recif = new Recif();
