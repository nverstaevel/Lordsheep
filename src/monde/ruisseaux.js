class Ruisseaux {
  on = 0;
  P = [];
  R = [];
  L = [];
  F = [];
  S = [];
  J = [];
  B = [];
  net = null;
  nb = null;
  t = 0;
  crue = 0;
  ice = 0;
  vis = 1;
  n = 0;
  ev = {};

  recommencer() {
    remiseAZeroDesGensDeLEtang();
    cercleDeVie.recommencer();
    alliances.recommencer();
    recif.recommencer();
    ocean.recommencer();
    savaneEtLagune.recommencer();
    naissances.recommencer();
    vieNocturne.recommencer();
    this.on = 0;
    eauDuMonde.on = 0;
    eauDuMonde.G = null;
    for (const k of ['P', 'R', 'L', 'F', 'S', 'J', 'B']) this[k] = [];
    this.net = this.nb = null;
    this.ev = {};
    this.ice = 0;
    if (this.m) this.m.visible = false;
  }

  /* --- le tracé : on choisit les sources, on creuse un lac et une chute par massif --- */
  creuserLit(h, rec, A, W, L) {
    this.recommencer();
    const net = new Set(),
      heads = [],
      a = new V3(),
      b = new V3(),
      lev = new Float32Array(NU).fill(-9),
      path = i => {
        const p = [i];
        let n = 0;
        for (;;) {
          while (rec[i] !== i && n++ < 400) {
            i = rec[i];
            p.push(i);
          }
          if (h[i] < -0.012 || n > 400 || !mer(i)) return p;
        }
      };
    /* une cuvette de plaine n'est pas la mer : on prolonge le lit jusqu'au vrai large, par le chemin le plus bas */
    function mer(i) {
      const from = new Map([[i, -1]]),
        D = new Map([[i, 0]]),
        Q = [i];
      let e = -1;
      while (Q.length && from.size < 1500) {
        let b = 0;
        for (let k = 1; k < Q.length; k++) if (D.get(Q[k]) < D.get(Q[b])) b = k;
        const u = Q.splice(b, 1)[0];
        if (h[u] < -0.012 || (net.has(u) && rec[u] !== u)) {
          e = u;
          break;
        }
        for (let k = 0; k < 6; k++) {
          const j = mtNb[u * 6 + k];
          if (j < 0) continue;
          const d = D.get(u) + 1 + Math.max(0, h[j]) * 160;
          if (!from.has(j) || (Q.includes(j) && d < D.get(j))) {
            if (!from.has(j)) Q.push(j);
            from.set(j, u);
            D.set(j, d);
          }
        }
      }
      if (e < 0) return false;
      let c = e,
        k = 0;
      while (from.get(c) >= 0) {
        const f = from.get(c);
        rec[f] = c;
        A[c] = Math.max(A[c], A[i]);
        c = f;
        k++;
      }
      return k > 0;
    }
    for (const m of L) {
      const C = [];
      for (let u = 0; u < NU; u++)
        if (W[u] > 0.6 && h[u] > 0.09 && h[u] < 0.27 && Planete.directionDuPoint(u, a).dot(m.c) > Math.cos(0.42))
          C.push([A[u] * rnd(0.5, 1.5) * (h[u] > 0.15 ? 1 : 0.4), u]);
      C.sort((x, y) => y[0] - x[0]);
      let n = 0;
      for (const pass of [0, 1, 2])
        for (const [, u] of C) {
          if (n >= [2, RUI.tetes, RUI.tetes - 1][pass]) break;
          Planete.directionDuPoint(u, a);
          if (heads.some(o => Planete.directionDuPoint(o, b).dot(a) > Math.cos(0.06)) || net.has(u)) continue;
          const p = path(u);
          if (p.length < 10 || Math.abs(a.y) > 0.85) continue;
          if (pass === 1) {
            const j = p.findIndex(i => net.has(i));
            if (j < 3 || h[p[j]] < 0.014) continue;
          }
          heads.push(u);
          n++;
          p.forEach(i => net.add(i));
        }
    }
    if (!heads.length) return;
    const down = [...net].sort((x, y) => A[x] - A[y]);
    for (const m of L) {
      /* un petit lac, là où la vallée s'adoucit */
      let best = -1,
        bs = 0;
      for (const u of net) {
        if (h[u] < 0.035 || h[u] > 0.13 || Planete.directionDuPoint(u, a).dot(m.c) < Math.cos(0.5) || Math.abs(a.y) > 0.8) continue;
        let mn = 9,
          mx = -9,
          wet = 0;
        for (let k = 0; k < 10; k++) {
          const z = Planete.altitude(Sphere.decaler(a, 0.062, (k * TAU) / 10, b));
          mn = Math.min(mn, z);
          mx = Math.max(mx, z);
          if (z < 0.012) wet = 1;
        }
        if (wet) continue;
        const sc = Math.sqrt(A[u]) / (0.03 + mx - mn);
        if (sc > bs && this.L.every(l => l.c.dot(a) < Math.cos(0.3))) {
          bs = sc;
          best = u;
        }
      }
      if (best >= 0) {
        const c = Planete.directionDuPoint(best, new V3()),
          r = rnd(...RUI.lacR),
          lv = h[best] + 0.002;
        this.L.push({ c, r, lv, k: 1, m, ph: rnd(0, 9), el: rnd(0.1, 0.3), ax: Sphere.capAuHasard(c) });
        const l = this.L[this.L.length - 1];
        for (let u = 0; u < NU; u++) {
          Planete.directionDuPoint(u, a);
          const d = this.distanceAuLac(l, a);
          if (d > 1.9) continue;
          if (d < 1) {
            h[u] = lv - 0.004 - 0.015 * (1 - d * d);
            lev[u] = lv;
          } else if (d < 1.55) {
            if (!net.has(u)) h[u] = Math.max(h[u], lv + 0.0045);
            if (h[u] > lv + 0.03) h[u] += (((lv + 0.03 - h[u]) * (1.55 - d)) / 0.55) * 0.7;
          }
        }
      }
    }
    vieAuFilDeLEau.creuserLit(h, W, L, net, lev, A);
    for (const m of L) {
      /* une chute : en aval, la gorge se creuse, et la marche recule vers l'amont */
      let bp = null,
        bk = 0,
        bs = 0;
      for (const u of heads) {
        if (Planete.directionDuPoint(u, a).dot(m.c) < Math.cos(0.45)) continue;
        const p = path(u);
        for (let k = 1; k < p.length - 5; k++) {
          const v = p[k];
          if (h[v] < 0.085 || h[v] > 0.22 || p.slice(k - 1, k + 5).some(i => lev[i] > 0)) continue;
          const s = (h[v] - h[p[k + 4]]) * (0.5 + Math.min(1, Math.sqrt(A[v]) * 4));
          if (s > bs) {
            bs = s;
            bp = p;
            bk = k;
          }
        }
      }
      if (bp) {
        const top = bp[bk],
          z = Math.max(NIVEAU_DES_TERRES + 0.02, h[top] - RUI.chute, Math.min(h[bp[bk + 4]], h[top] - 0.065));
        for (let j = 1; j < 4; j++) {
          const v = bp[bk + j];
          h[v] = Math.min(h[v], z + (4 - j) * 0.0015);
          for (let n = 0; n < 6; n++) {
            const w = mtNb[v * 6 + n];
            if (w < 0 || net.has(w)) continue;
            let near = 0;
            for (let q = 0; q < 6; q++) if (mtNb[w * 6 + q] === top) near = 1;
            if (!near && h[w] > h[v]) h[w] += (h[v] - h[w]) * 0.45;
          }
        }
        this.F.push({ a: top, b: bp[bk + 1], m });
        eaVasque(h, top, bp[bk + 1], net);
      }
    }
    /* le lit : jamais de contre-pente, un peu plus bas que les berges */
    const lv = i => (lev[i] > 0 ? lev[i] : h[i]);
    for (const u of down) if (lev[u] < 0 && h[u] > NIVEAU_DES_TERRES + 0.006) h[u] -= 0.0035;
    for (const u of down) {
      let i = u,
        n = 0;
      while (rec[i] !== i && n++ < 3) {
        const r = rec[i];
        if (lev[r] < 0 && h[r] > lv(i) - 2e-4 && h[r] > 0.002) h[r] = Math.max(0.002, lv(i) - 2e-4);
        i = r;
      }
    }
    for (const u of heads) {
      const p = path(u);
      for (let k = 1; k < p.length; k++)
        if (lev[p[k]] < 0 && h[p[k]] > 0.002) h[p[k]] = Math.max(0.002, Math.min(h[p[k]], lv(p[k - 1]) - 2e-4));
    }
    this.net = net;
    this.heads = heads;
    this.rec0 = Int32Array.from(rec);
    this.A0 = Float32Array.from(A);
  }

  distanceAuLac(l, q) {
    const d = l.c.dot(q);
    if (d < 0.985) return 9;
    const x = q.dot(l.ax),
      y = _rul.crossVectors(l.c, l.ax).dot(q),
      a = Math.atan2(y, x);
    return (Math.hypot(x * (1 - l.el), y * (1 + l.el * 0.6)) / (l.r * lcK(l))) * (1 + 0.09 * Math.sin(a * 3 + l.ph));
  }

  /* --- la géométrie : tronçons entre confluences, courbes adoucies, méandres en plaine --- */
  construire() {
    if (!this.net) return;
    const net = this.net,
      rec = this.rec0,
      A = this.A0,
      inn = new Map(),
      a = new V3(),
      b = new V3();
    for (const u of net) if (rec[u] !== u && net.has(rec[u])) inn.set(rec[u], (inn.get(rec[u]) || 0) + 1);
    const cut = u => !inn.get(u) || inn.get(u) > 1,
      by = new Map(),
      sm = 4;
    for (const u of net)
      if (cut(u) && rec[u] !== u) {
        const V = [u];
        let i = u;
        do {
          i = rec[i];
          V.push(i);
        } while (!cut(i) && rec[i] !== i);
        const r = { V, from: u, to: i, sea: rec[i] === i, area: A[V[Math.max(0, V.length - 2)]], up: [], dn: null, g: 0, rain: 0 };
        this.R.push(r);
        by.set(u, r);
      }
    for (const r of this.R) {
      r.dn = by.get(r.to) || null;
      if (r.dn) r.dn.up.push(r);
    }
    for (const r of this.R) {
      r.loc = Math.max(1e-4, r.area - r.up.reduce((x, o) => x + o.area, 0));
      r.q = r.area;
    }
    this.R.sort((x, y) => x.area - y.area);
    let ri = 0;
    for (const r of this.R) {
      let Q = r.V.map(i => Planete.directionDuPoint(i, new V3()));
      for (let k = 0; k < sm; k++) {
        const N = Q.map(q => q.clone());
        for (let i = 1; i < Q.length - 1; i++)
          N[i]
            .addScaledVector(Q[i - 1], 0.5)
            .addScaledVector(Q[i + 1], 0.5)
            .normalize();
        if (k < 2 || Q.length < 5) Q = N;
        else {
          const T = [N[0]];
          for (let i = 1; i < N.length; i++) T.push(N[i - 1].clone().add(N[i]).normalize(), N[i]);
          Q = T;
        }
      }
      const c = new THREE.CatmullRomCurve3(Q),
        len = c.getLength(),
        n = Math.max(4, Math.ceil(len / RUI.pas)),
        pt = c.getSpacedPoints(n).map(p => p.normalize());
      r.len = len;
      r.P = [];
      const ph = rnd(0, 9);
      let acc = 0;
      for (let i = 0; i <= n; i++) {
        const p = pt[i],
          t = a
            .copy(pt[Math.min(n, i + 1)])
            .sub(pt[Math.max(0, i - 1)])
            .normalize(),
          sd = b.crossVectors(p, t).normalize().clone(),
          e = Math.min(1, Math.min(i, n - i) / 9),
          fl = clamp((0.09 - Planete.altitude(p)) / 0.06, 0, 1);
        acc += i ? pt[i].distanceTo(pt[i - 1]) : 0;
        const o = {
          p: p
            .clone()
            .addScaledVector(sd, e * fl * (0.0075 * Math.sin(acc * 62 + ph) + 0.004 * Math.sin(acc * 131 + ph * 2)))
            .normalize(),
          d: t.clone(),
          n: sd,
          r,
          i,
          u: acc * R,
          s: 0,
          y: 0,
          w: 0
        };
        o.w0 =
          (0.045 + 0.27 * Math.sqrt(r.up.length || r.area > 0.004 ? lerp(r.area - r.loc * 0.8, r.area, i / n) : r.area)) *
          (r.up.length ? 1 : 0.45 + 0.55 * Math.min(1, i / 14)) *
          (1 + 0.13 * Math.sin(acc * 47 + ph)) *
          (r.sea ? 1 + 0.9 * clamp((i / n - 0.82) / 0.18, 0, 1) : 1);
        r.P.push(o);
      }
      for (let i = 0; i <= n; i++) {
        const o = r.P[i],
          q = r.P[Math.max(0, i - 1)],
          z = r.P[Math.min(n, i + 1)];
        o.d.copy(z.p).sub(q.p).normalize();
        o.n.crossVectors(o.p, o.d).normalize();
        o.lac = Planete.lacEn(o.p, -0.004);
        o.s = o.lac ? 0 : Math.max(0, (Planete.altitude(q.p) - Planete.altitude(z.p)) / Math.max(1e-4, q.p.distanceTo(z.p)));
        o.y = ri * 0.0004;
        this.P.push(o);
      }
      ri++;
    }
    this.nb = new Array(NU);
    for (const o of this.P) {
      const st = [this.caseDe(o.p)],
        seen = new Set(st);
      for (let k = 0; k < 3; k++)
        for (const u of [...seen])
          for (let n = 0; n < 6; n++) {
            const j = mtNb[u * 6 + n];
            if (j >= 0) seen.add(j);
          }
      for (const u of seen) (this.nb[u] || (this.nb[u] = [])).push(o);
    }
    for (const f of this.F) {
      const A0 = Planete.directionDuPoint(f.a, new V3()),
        B0 = Planete.directionDuPoint(f.b, a),
        m = A0.add(B0).normalize(),
        c = this.P.filter(o => o.p.dot(m) > Math.cos(0.035)).sort((x, y) => y.s - x.s)[0];
      if (!c) {
        f.off = 1;
        continue;
      }
      let i = c.i;
      const Pp = c.r.P;
      while (i < Pp.length - 1 && Pp[i].s > 0.75) i++;
      let j = c.i;
      while (j > 0 && Pp[j].s > 0.75) j--;
      Object.assign(f, { r: c.r, p: c.p, foot: Pp[i], top: Pp[j], hd: (Planete.altitude(Pp[j].p) - Planete.altitude(Pp[i].p)) * R });
    }
    this.F0 = this.F;
    this.F = this.F.filter(f => !f.off && f.hd > 0.25);
    for (const u of this.heads) {
      const r = by.get(u);
      if (r && !r.up.length) this.S.push({ p: r.P[0].p, r });
    }
    for (const r of this.R) if (r.up.length > 1) this.J.push({ p: r.P[0].p, r });
    for (const l of this.L) l.r0 = this.R.find(r => r.P.some(o => o.lac === l));
    this.poserPierres();
    this.formeDuLit();
    this.on = 1;
    this.remplir();
  }

  caseDe(q) {
    if (mtW(mtF, q.x, q.y, q.z) < 0) {
      mtAt(relief.h, q.x, q.y, q.z);
    }
    const s = mtN / (_mw[0] + _mw[1] + _mw[2]);
    let i = clamp(Math.round(_mw[1] * s), 0, mtN),
      j = clamp(Math.round(_mw[2] * s), 0, mtN);
    if (i + j > mtN) i > j ? (i = mtN - j) : (j = mtN - i);
    return mtG[(mtF * (mtN + 1) + i) * (mtN + 1) + j];
  }

  fermer(q) {
    return Planete.distanceAuRuisseau(q) < 9 && _ruO ? _ruO.p.clone() : null;
  }

  /* un pré au bord de l'eau, pour qu'un troupeau y vive */
  chercherUnPre(ok, far) {
    const L = this.P.filter(o => !o.lac && o.s < 0.3 && Planete.altitude(o.p) < 0.09 && Planete.altitude(o.p) > 0.012);
    for (let k = 0; k < 400 && L.length; k++) {
      const q = Sphere.autourDe(pick(L).p, 0.13, ok, 1);
      if (q && !Planete.estMouille(q, 0.035) && !(far && far.some(x => x.dot(q) > Math.cos(0.4)))) return q;
    }
    return undefined;
  }

  /* où boire : la berge douce la plus proche */
  gue(p) {
    if (!this.on || this.ice > 0.6) return null;
    let b = null,
      bd = 0.3;
    for (const o of this.P) {
      if (o.i % 4 || o.lac || o.s > 0.35) continue;
      const d = p.distanceTo(o.p);
      if (d < bd) {
        bd = d;
        b = o;
      }
    }
    if (!b) return null;
    for (const s of [1, -1]) {
      const q = b.p
        .clone()
        .addScaledVector(b.n, s * ((b.w || b.w0) / R + 0.006))
        .normalize();
      if (
        !Planete.estTropRaide(q) &&
        Planete.altitude(q) > NIVEAU_DES_TERRES &&
        !Planete.estPolaire(q) &&
        (s < 0 || q.distanceTo(p) < b.p.distanceTo(p))
      )
        return { p: q, w: b.p.clone(), ru: 1 };
    }
    return null;
  }

  /* --- le débit --- */
  vivreUnPas(dt) {
    this.base = 1;
    this.ice += (clamp((ecosysteme.freeze - 0.35) / 0.4, 0, 1) - this.ice) * Math.min(1, dt * 0.25);
    if (!eauDuMonde.on) return;
    const F = eauDuMonde.fa,
      te = eauDuMonde.te,
      et = eauDuMonde.et;
    const nap = Math.min(eauDuMonde.S0 * cycleDeLEau.nappe * dt, eauDuMonde.S0 * 0.5);
    eauDuMonde.S0 -= nap;
    for (const r of this.R) {
      r.g += (nap * r.loc) / eauDuMonde.At;
      const m = Math.min(r.sn, r.sn * cycleDeLEau.fonte * Math.max(0, te - 1.3 * r.hm + 0.12) * dt);
      r.sn -= m;
      r.g += m * 0.4;
      r.V += m * 0.6;
      F.fonte += m;
      const ev = r.g * et * dt;
      r.g -= ev;
      eauDuMonde.vap += ev;
      F.trans += ev;
      const b = Math.min(r.g, (r.g / cycleDeLEau.sol) * dt);
      r.g -= b;
      r.V += b;
      F.sourd += b;
      r.in = 0;
    }
    for (const r of this.R) {
      const tau = Math.max(3, r.len / RUI.vit / (0.7 + 0.5 * Math.min(2, r.k ?? 1))) * (1 + 0.8 * this.ice),
        o = Math.min(r.V, (r.V / tau) * dt);
      r.V -= o;
      if (r.dn) r.dn.in += o;
      else {
        eauDuMonde.mer += o;
        F.riv += o;
      }
      r.q = o / dt;
    }
    for (const r of this.R) {
      r.V += r.in;
      r.mo = r.mo === undefined ? (cycleDeLEau.ref * r.area) / eauDuMonde.At : r.mo + ((r.q - r.mo) * dt) / (eauDuMonde.sp ? 260 : 1100);
      r.k = (r.q / Math.max(r.mo, 0.0005)) * tracesDesSaisons.haute;
      r.mud = (r.mud || 0) + (clamp((r.k - 1.5) / 1.1, 0, 1) - (r.mud || 0)) * Math.min(1, dt * 0.2);
      if (!r.dn && r.k > 1.9 && !r.cr && !eauDuMonde.sp) {
        r.cr = 1;
        this.n++;
        const z = r.P[r.P.length - 5].p;
        contemplation.evenement('crue', z);
        Carnet.remarquer('crue', z);
      } else if (r.k < 1.4) r.cr = 0;
    }
    vieAuFilDeLEau.vivreEau(dt);
    for (const l of this.L) {
      const e = l.v * et * 0.25 * dt;
      l.v -= e;
      eauDuMonde.vap += e;
      F.trans += e;
      if (l.r0) {
        const f = clamp((l.r0.k - l.k) * 0.05 * cycleDeLEau.lac * dt, -l.v * 0.4, l.r0.V * 0.4);
        l.r0.V -= f;
        l.v += f;
        F.lac += Math.abs(f);
      }
      l.k = l.v / cycleDeLEau.lac;
    }
  }

  /* --- maillage : trois points par section, posés sur le terrain --- */
  formeDuLit() {
    const nS = this.P.length,
      nL = this.L.length,
      LR = 6,
      LA = 40,
      n = nS * 3 + nL * (LR * LA + 1),
      I = [];
    this.o = nS * 3;
    this.LR = LR;
    this.LA = LA;
    let k = 0;
    for (const r of this.R)
      for (let i = 0; i < r.P.length; i++, k++) {
        r.P[i].k = k;
        if (i) {
          const a = (k - 1) * 3,
            b = k * 3;
          for (const j of [0, 1]) I.push(a + j, b + j, a + j + 1, b + j, b + j + 1, a + j + 1);
        }
      }
    for (let l = 0; l < nL; l++) {
      const o = this.o + l * (LR * LA + 1);
      for (let a = 0; a < LA; a++) {
        const b = (a + 1) % LA;
        I.push(o, o + 1 + a, o + 1 + b);
        for (let q = 0; q < LR - 1; q++) {
          const x = o + 1 + q * LA;
          I.push(x + a, x + LA + a, x + LA + b, x + a, x + LA + b, x + b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    for (const [m, d] of [
      ['position', 3],
      ['normal', 3],
      ['aF', 4],
      ['aK', 3]
    ])
      g.setAttribute(m, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(I);
    this.m.geometry.dispose();
    this.m.geometry = g;
    this.m.visible = true;
  }

  remplir() {
    const g = this.m.geometry,
      P = g.attributes.position.array,
      N = g.attributes.normal.array,
      F = g.attributes.aF.array,
      K = g.attributes.aK.array,
      put = (v, p, r, a, b, c, d, x, y, z) => {
        P[v * 3] = p.x * r;
        P[v * 3 + 1] = p.y * r;
        P[v * 3 + 2] = p.z * r;
        N[v * 3] = p.x;
        N[v * 3 + 1] = p.y;
        N[v * 3 + 2] = p.z;
        F[v * 4] = a;
        F[v * 4 + 1] = b;
        F[v * 4 + 2] = c;
        F[v * 4 + 3] = d;
        K[v * 3] = x;
        K[v * 3 + 1] = y;
        K[v * 3 + 2] = z;
      };
    for (const o of this.P) {
      const r = o.r,
        n = r.P.length - 1,
        k = r.k ?? 1;
      o.w = o.w0 * clamp(0.42 + 0.58 * Math.sqrt(k), 0.5, 1.75) * this.vis;
      const lac = o.lac,
        w = lac ? 0 : o.w / R,
        end = r.sea ? clamp((Planete.altitude(o.p) + 0.017) / 0.014, 0, 1) * clamp((n - o.i) / 3, 0, 1) : 1,
        fo = clamp((o.s - 0.55) / 0.7, 0, 1);
      let hm = 0;
      const hh = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        _rup
          .copy(o.p)
          .addScaledVector(o.n, (j - 1) * w)
          .normalize();
        hh[j] = Planete.altitude(_rup);
        hm = Math.max(hm, hh[j]);
      }
      for (let j = 0; j < 3; j++) {
        _rup
          .copy(o.p)
          .addScaledVector(o.n, (j - 1) * w)
          .normalize();
        const y = lac
          ? lac.lv
          : j === 1
            ? Math.max(hh[1] + (0.006 + 0.003 * Math.min(2, k)), Math.min((hh[0] + hh[2]) / 2, hh[1] + 0.012))
            : hh[j] + 0.0022;
        put(o.k * 3 + j, _rup, R * (1 + Math.max(0, y)) + 0.012 + o.y * 3, o.u, j - 1, fo, end * (lac ? 0 : 1), k, r.mud || 0, 0);
      }
    }
    const { LR, LA } = this;
    this.L.forEach((l, li) => {
      const o = this.o + li * (LR * LA + 1),
        lv = l.lv + lcY(l) + clamp((l.k - 1) * 0.0016, -0.0022, 0.0035),
        lk9 = lcK(l),
        rr = R * (1 + lv) + 0.008,
        y = _ruq.crossVectors(l.c, l.ax).clone();
      put(o, l.c, rr, 0, 0, 0, this.vis > 0.9 ? 1 : 0, l.k, 0, 1 + clamp((lv - Planete.altitude(l.c)) * 60, 0, 1));
      for (let q = 0; q < LR; q++)
        for (let a = 0; a < LA; a++) {
          const an = (a * TAU) / LA,
            x = Math.cos(an),
            z = Math.sin(an),
            d =
              ((l.lc_e > 0.1 ? [0.3, 0.58, 0.8, 0.92, 0.98, 1.02] : [0.3, 0.58, 0.8, 0.95, 1.1, 1.3])[q] * l.r * lk9) /
              (1 + 0.09 * Math.sin(Math.atan2(z / (1 + l.el * 0.6), x / (1 - l.el)) * 3 + l.ph));
          _rup
            .copy(l.c)
            .addScaledVector(l.ax, (x * d) / (1 - l.el))
            .addScaledVector(y, (z * d) / (1 + l.el * 0.6))
            .normalize();
          put(
            o + 1 + q * LA + a,
            _rup,
            rr,
            x * d * R * 2,
            0,
            d / (l.r * lk9),
            this.vis > 0.9 ? 1 : 0,
            l.k,
            0,
            1 + clamp((lv - Planete.altitude(_rup)) * 60, 0, 1)
          );
        }
    });
    for (const k of ['position', 'normal', 'aF', 'aK']) g.attributes[k].needsUpdate = true;
  }

  poserPierres() {
    this.G = [];
    const n = ruGal.instanceMatrix.count,
      add = (o, a, s) => {
        const q = o.p
          .clone()
          .addScaledVector(o.n, a / R)
          .addScaledVector(o.d, rnd(-0.004, 0.004))
          .normalize();
        if (Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.lacEn(q))
          this.G.push({ p: q, h: Sphere.capAuHasard(q), s, c: pick(['#a8a39c', '#8f8b88', '#c2b8a8', '#9a9486']) });
      };
    for (const S of this.S) {
      const Q = S.r.P;
      for (let k = 0; k < 6; k++) add(Q[k % 3], (k % 2 ? 1 : -1) * (0.09 + 0.03 * (k >> 1)), rnd(1.2, 2.3));
    }
    for (const f of this.F) for (let k = 0; k < 7; k++) add(f.foot, (k % 2 ? 1 : -1) * rnd(0.6, 1.5) * f.foot.w0, rnd(1.2, 2.4));
    for (let k = 0; k < 2000 && this.G.length < n; k++) {
      const o = pick(this.P);
      if (!o.lac) add(o, (Math.random() < 0.5 ? 1 : -1) * o.w0 * rnd(0.8, 1.5), rnd(0.5, 1.5));
    }
    this.G.length = Math.min(this.G.length, n);
  }

  bateau(r, s, o = {}) {
    const b = Object.assign(
      {
        r,
        s,
        lat: rnd(-0.4, 0.4),
        p: r.P[s | 0].p.clone(),
        h: r.P[s | 0].d.clone(),
        sp: rnd(0, 9),
        v: 0,
        t: 0,
        sz: rnd(0.7, 1.1),
        c: '#d98a2b',
        tap: 0
      },
      o
    );
    this.B.push(b);
    return b;
  }

  taper(p) {
    const l = Planete.lacEn(p);
    if (Planete.distanceAuRuisseau(p) > 0.03 && !l) return;
    let o = _ruO;
    if (!o || l) {
      const L = this.P.filter(x => x.lac === l && (x.i || 1));
      o = L.sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0] || o;
    }
    if (!o) return;
    const r = o.r;
    if (this.ice > 0.6) {
      Sons.bruit('chime', p);
      direSousLeDoigt('La glace dort sur le ruisseau', innerWidth / 2, innerHeight * 0.4);
      return;
    }
    this.B = this.B.filter(b => !b.tap);
    const b = this.bateau(r, Math.min(o.i, r.P.length - 2), {
      lat: 0,
      sz: 1.7,
      tap: 1,
      c: ecosysteme.si === 2 ? '#e0662e' : ecosysteme.si === 0 ? '#ff9fc4' : '#7fce4a'
    });
    for (let i = 0; i < 2; i++)
      setTimeout(
        () => lancerParticule(2, p.clone().multiplyScalar(ruisseauxVivants.rayon(p)), p, 0, 0, 1.2, 0.1 + i * 0.06, '#fff'),
        i * 220
      );
    Sons.bruit('drop', p);
    Regard.suivre({ p: b.p, k: 'feuille', t: this.dire(b) });
    confortDeVue.zd = 13;
    contemplation.evenement('feuille', p);
    Carnet.inscrire('s_feuille');
  }

  dire(b) {
    return b.sea
      ? 'La feuille a trouvé la mer'
      : b.o && b.o.lac
        ? 'La feuille flâne sur le lac'
        : b.v > 0.03
          ? 'La feuille file dans les rapides'
          : b.r.up.length
            ? 'La feuille descend la rivière'
            : 'La feuille descend le ruisseau';
  }

  dessiner(rdt, now) {
    const B = sortieAudio && sortieAudio.beds;
    if (!this.on || !relief.on) {
      this.m.visible = false;
      ruGal.count = ruFeu.count = ruBru.count = 0;
      ruArc.visible = false;
      return;
    }
    const vc = contemplation.vc,
      P = relief.play,
      vis = P ? clamp((P.t - 8) / 4, 0.02, 1) : 1;
    RUU.t.value += rdt * (1 - 0.96 * this.ice) * Math.min(1.4, 0.6 + 0.4 * (this.base || 1));
    RUU.i.value = this.ice;
    this.vis += (vis - this.vis) * Math.min(1, rdt * 6);
    if ((this.ft = (this.ft || 0) - rdt) <= 0) {
      this.ft = P ? 0.06 : 0.3;
      if (P)
        for (const o of this.P) {
          const a = o.r.P[Math.max(0, o.i - 1)].p,
            b = o.r.P[Math.min(o.r.P.length - 1, o.i + 1)].p;
          o.s = o.lac ? 0 : Math.max(0, (Planete.altitude(a) - Planete.altitude(b)) / Math.max(1e-4, a.distanceTo(b)));
        }
      this.remplir();
    }
    let i = 0;
    for (const g of this.G) {
      if (Regard.estCache(g.p) || P) continue;
      Dessin.repereEn(g.p, Dessin.tourDeFace(g.p, g.h), Planete.rayonDuSol(g.p) + 0.01 * g.s, g.s);
      ruGal.setMatrixAt(i, _zM);
      ruGal.setColorAt(i++, _zc.set(g.c));
    }
    ruGal.count = i;
    i = 0;
    for (const b of this.B) {
      if (i >= 40) break;
      const l = !b.sea && b.o && b.o.lac,
        y = b.sea
          ? R + 0.02
          : l
            ? R * (1 + l.lv) + 0.03
            : ruisseauxVivants.v > 0.05 && eaIn(b.p)
              ? R * (1 + ruisseauxVivants.lv) + 0.03
              : Math.max(R + 0.02, Planete.rayonDuSol(b.p) + 0.1);
      b.y = b.y === undefined ? y : b.y + (y - b.y) * Math.min(1, rdt * 9);
      const k = b.sea ? clamp((9 - b.sea) / 2, 0, 1) : Math.min(1, b.t * 2);
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        b.y + 0.008 * Math.sin(now * 3 + b.sp),
        b.sz * k,
        b.o && !b.sea ? Math.atan(b.o.s) * 0.8 : 0,
        0.12 * Math.sin(now * 2.3 + b.sp),
        b.sp + Math.sin(b.t * 0.8 + b.sp) * 0.9
      );
      ruFeu.setMatrixAt(i, _zM);
      ruFeu.setColorAt(i++, _zc.set(b.c));
    }
    ruFeu.count = i;
    i = 0;
    /* la brume au pied des chutes, et l'arc-en-ciel quand le soleil s'y mêle */
    let bf = null,
      bd = 0.5;
    for (const f of this.F) {
      const d = Sphere.distance(f.p, vc),
        k = clamp(f.r.k ?? 1, 0.3, 2) * (1 - this.ice);
      if (d < bd) {
        bd = d;
        bf = f;
      }
      if (P || d > 0.9) continue;
      const g = Planete.rayonDuSol(f.foot.p);
      for (let j = 0; j < 14 && i < 48; j++) {
        const x = (now * 0.32 + j * 0.618) % 1,
          a = j * 2.4 + Math.floor(now * 0.32 + j * 0.618) * 1.7;
        Sphere.decaler(f.foot.p, ((0.05 + 0.24 * x) / R) * (1 + 0.4 * (j % 3)), a, _ruq);
        const sc = Math.sin(Math.PI * x) * (0.7 + 0.5 * (j % 3)) * k;
        if (sc < 0.05) continue;
        _zR.makeScale(sc, sc * 0.8, sc).setPosition(_zp.copy(_ruq).multiplyScalar(g + 0.06 + 0.42 * x * f.hd));
        ruBru.setMatrixAt(i, _zR);
        ruBru.setColorAt(i++, _zc.set('#ffffff').multiplyScalar(1 - 0.55 * Horloge.partDeNuit(f.p)));
      }
      if (Math.random() < rdt * 5 * k)
        lancerParticule(
          2,
          Sphere.decaler(f.foot.p, rnd(0, 0.012), rnd(0, TAU), _ruq).clone().multiplyScalar(ruisseauxVivants.rayon(_ruq)),
          _ruq,
          0,
          0,
          0.8,
          0.1,
          '#fff'
        );
    }
    ruBru.count = i;
    const sun = bf ? bf.p.dot(directionDuSoleil) : 0,
      ak =
        bf && !P
          ? clamp((0.42 - bd) / 0.1, 0, 1) *
            clamp((sun - 0.2) / 0.2, 0, 1) *
            clamp((0.96 - sun) / 0.1, 0, 1) *
            clamp(((bf.r.k ?? 1) - 0.5) * 1.6, 0, 1) *
            (1 - this.ice)
          : 0;
    ruArc.visible = ak > 0.02;
    if (ruArc.visible) {
      const up = bf.foot.p,
        fw = _rup.copy(camera.position).normalize().addScaledVector(up, -up.dot(_rup)).normalize(),
        sd = _ruq.crossVectors(up, fw).normalize();
      ruArc.matrixAutoUpdate = false;
      ruArc.matrix.makeBasis(sd, up, fw);
      const sc = clamp(bf.hd * 1.1, 0.7, 1.5);
      ruArc.matrix.scale(_zS.set(sc, sc, sc));
      ruArc.matrix.setPosition(
        _zp
          .copy(up)
          .multiplyScalar(Planete.rayonDuSol(up) - 0.02)
          .addScaledVector(fw, 0.12)
      );
      ruArc.matrixWorldNeedsUpdate = true;
      for (const m of ruArc.children) m.material.opacity = 0.5 * ak;
    }
    /* le murmure : plus on est près, plus on l'entend ; la chute couvre le reste */
    if (B && B.ruis && (this.st = (this.st || 0) - rdt) <= 0) {
      this.st = 0.3;
      let d = 9,
        k = 1;
      for (let j = 0; j < this.P.length; j += 5) {
        const x = this.P[j].p.distanceTo(vc);
        if (x < d) {
          d = x;
          k = this.P[j].r.k ?? 1;
        }
      }
      const z = clamp((27 - positionDeVue.d) / 13, 0, 1),
        on = sndMode < 2 && !P ? confortDeVue.vn * (1 - this.ice) * z : 0,
        t = sortieAudio.ctx.currentTime;
      B.ruis.g.gain.setTargetAtTime(on * 0.05 * clamp(1 - d / 0.3, 0, 1) * Math.min(1.8, 0.5 + 0.5 * k), t, 0.5);
      B.casc.g.gain.setTargetAtTime(on * 0.13 * clamp(1 - bd / 0.32, 0, 1) ** 2 * (bf ? Math.min(1.6, bf.r.k ?? 1) : 0), t, 0.5);
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    for (const f of this.F) L.push({ k: 'cascade', p: f.p, d: 13, w: f.r.k > 1.5 ? 6 : 3.2 });
    for (const l of this.L) L.push({ k: 'lac', p: l.c, d: 14, w: 2.6 });
    for (const j of this.J) L.push({ k: 'joint', p: j.p, d: 14, w: 1.6 });
    for (const s of this.S.slice(0, 3)) L.push({ k: 'source', p: s.p, d: 13, w: 1.2 });
    for (const r of this.R) if (!r.dn && r.k > 1.7) L.push({ k: 'crue', p: r.P[r.P.length >> 1].p, d: 14, w: 5 });
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const g = this.ice > 0.6;
    for (const b of this.B) if (b.tap) L.push({ k: 'feuille', p: b.p, t: this.dire(b) });
    for (const f of this.F)
      L.push({
        k: 'cascade',
        p: f.p,
        t: g
          ? 'La cascade, figée dans son élan'
          : f.r.k > 1.8
            ? 'La cascade gronde, gonflée par la pluie'
            : f.r.k < 0.6
              ? 'La cascade n’est plus qu’un fil'
              : 'La cascade chante sans jamais reprendre son souffle'
      });
    for (const l of this.L) L.push({ k: 'lac', p: l.c, t: g ? 'Le lac dort sous la glace' : 'Un petit lac, où le ciel vient se voir' });
    for (const s of this.S) L.push({ k: 'source', p: s.p, t: g ? 'La source attend le printemps' : 'Une source. Tout commence là' });
  }
}
var ruisseaux = new Ruisseaux();
