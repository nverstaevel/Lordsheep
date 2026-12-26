/* ================= v88 : la savane =================
   Au bord du désert : des acacias, les girafes et leurs piquebœufs, le fennec et la gerboise, l'oiseau qui guide le ratel jusqu'au miel. */
class Girafe extends Animal {}
class Fennec extends Animal {
  tendreLesOreilles() {
    return (
      {
        dort: 'Deux grandes oreilles dépassent du terrier',
        guet: 'Le fennec écoute le sable',
        va: 'Le fennec trotte sur ses pattes fourrées',
        gratte: 'Le fennec creuse',
        ecoute: 'Le fennec a entendu une gerboise',
        chasse: 'Le fennec court après une gerboise',
        souffle: 'Elle lui a échappé. Il fait celui qui s’en moque',
        rentre: 'Le fennec rentre au terrier'
      }[this.st] || 'Un fennec'
    );
  }
}
class Gerboise extends Animal {}
class Ratel extends Animal {}
const KNM = SUR_TELEPHONE ? { gi: 3, pi: 4, ge: 3, ab: 10 } : { gi: 4, pi: 6, ge: 5, ab: 16 };
class Savane {
  on = 0;
  st = {};
  c = null;
  A = [];
  G = null;
  P = [];
  F = null;
  J = [];
  M = null;
  vt = 0;

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  vivreGirafes(dt) {
    const G = this.G;
    if (!G) return;
    const L = G.M[0],
      nuit = Horloge.faitNuit(L.p);
    G.t -= dt;
    G.cd -= dt;
    G.soif += dt * (ecosysteme.si === 1 ? 0.012 : 0.008);
    for (const A of this.A) A.am = Math.max(0, A.am - dt / 90);
    if ((G.vt = (G.vt || 0) - dt) <= 0) {
      G.vt = 0.5;
      const pr =
        Sphere.plusProcheParmi(svPred(), L.p, 0.26) ||
        (betes.eagle && betes.eagle.alt < 1.4 && Sphere.distance(betes.eagle.p, L.p) < 0.14 ? betes.eagle : null);
      if (pr && G.cd <= 0 && G.st !== 'duel') {
        G.al = 6;
        G.pr = pr;
        G.cd = 40;
        this.noter('tourguet', L.p);
        Sons.bruit('crrr', L.p);
        for (const p of this.P) if (p.st === 'pose' && Math.random() < 0.6) ((p.t = rnd(0, 0.5)), (p.fuit = 1));
        if (vieDesSuricates.C && Sphere.distance(vieDesSuricates.C.p, L.p) < 0.5)
          for (const e of contemplation.walkers) if (e.kind === 'camel' && !e.moving) e.lk = 0;
      }
    }
    G.al = Math.max(0, (G.al || 0) - dt);
    const va = (A, st) => {
        G.A = A;
        G.st = st;
        knPlaces(G);
      },
      suivante = () => {
        const V = this.A.filter(a => a !== G.A),
          S = V.filter(a => knLigne(L.p, a.p)),
          C = (S.length ? S : V).sort((a, b) => a.am - b.am || Sphere.distance(a.p, L.p) - Sphere.distance(b.p, L.p));
        va(C[0], 'marche');
        G.t = 90;
      };
    if (G.al > 0) {
      for (const m of G.M) {
        m.moving = 0;
        m.but = 'guet';
      }
      return;
    }
    if (G.st === 'broute') {
      let sur = 0;
      for (const m of G.M) {
        m.but = 'va';
        if (m.la || Animal.allerA(m, m.tg, 0.011 * (m.petit ? 1.2 : 1), dt)) {
          m.la = 1;
          m.moving = 0;
          Animal.tournerVers(m, G.A.p, dt * 2);
          m.but = nuit ? 'dort' : m.petit ? 'joue' : 'mange';
          sur++;
        } else if (m.bl > 5) {
          m.la = 1;
          m.bl = 0;
        }
      }
      if (sur && !nuit) G.A.am = Math.min(1, G.A.am + (dt * sur) / 130);
      if (nuit) {
        if (!G.dn && sur === G.M.length) {
          G.dn = 1;
          this.noter('dodogirafe', L.p);
          Sons.bruit('hum', L.p);
        }
        G.t = Math.max(G.t, 4);
        return;
      }
      G.dn = 0;
      if (G.t <= 0) {
        const W = savaneEtLagune.W.find(w => w.k >= 1 && w.t > 40 && Sphere.distance(w.p, L.p) < 0.6);
        if (G.soif > 0.5 && W) {
          G.st = 'soif';
          G.W = W;
          G.t = 70;
          const n = G.M.length;
          G.M.forEach((m, i) => {
            m.la = 0;
            m.tg = Sphere.decaler(W.p, 0.05 + (m.petit ? 0.012 : 0), (i * TAU) / n + 0.4, new V3());
          });
        } else if (G.ch % 3 === 1 && G.A.am < 0.85) {
          G.ch++;
          G.st = 'duel';
          G.t = 34;
          G.du = 0;
          const [a, b] = G.M.filter(m => !m.petit).slice(-2);
          G.D = [a, b];
          const m = _k1.copy(a.p).add(b.p).normalize().clone(),
            q = Sphere.autourDe(G.A.p, 0.13, q => knLibre(q) && Sphere.distance(q, G.A.p) > 0.09, 40) || m;
          a.tg = q.clone();
          b.tg = Sphere.decaler(q, 0.03, rnd(0, TAU), new V3());
          a.la = b.la = 0;
        } else {
          G.ch++;
          if (G.A.am > 0.45) this.noter('acaciaamer', G.A.p);
          suivante();
        }
      }
    } else if (G.st === 'marche') {
      let l = 0;
      G.M.forEach((m, i) => {
        m.but = 'va';
        if (G.t > 90 - i * 1.6) {
          m.moving = 0;
          return;
        }
        if (m.la || Animal.allerA(m, m.tg, 0.0125 * (m.petit ? 1.25 : 1), dt)) {
          m.la = 1;
          m.moving = 0;
          l++;
        } else if (m.bl > 5) {
          m.bl = 0;
          m.la = 1;
          m.p.copy(m.p);
        }
      });
      if (l === G.M.length || G.t <= 0) {
        G.st = 'broute';
        G.t = rnd(20, 32);
      }
    } else if (G.st === 'soif') {
      const W = G.W;
      let l = 0;
      for (const m of G.M) {
        m.but = 'va';
        if (m.la || Animal.allerA(m, m.tg, 0.0125, dt)) {
          if (!m.la) m.bu = -rnd(0.5, 2.5);
          m.la = 1;
          m.moving = 0;
          Animal.tournerVers(m, W.p, dt * 2);
          m.bu += dt;
          m.but = m.bu > 0 && m.bu < 9 ? 'boit' : 'veille';
          if (m.bu > 1.8 && !m.bv) {
            m.bv = 1;
            if (!m.petit) this.noter('girafboit', m.p);
          }
          if (m.bu > 11) l++;
        } else if (m.bl > 5) {
          m.bl = 0;
          m.la = 1;
          m.bu = 20;
        }
      }
      if (l === G.M.length || G.t <= 0 || !savaneEtLagune.W.includes(W)) {
        G.soif = 0;
        for (const m of G.M) m.bv = 0;
        suivante();
      }
    } else if (G.st === 'duel') {
      const [a, b] = G.D;
      for (const m of G.M)
        if (m !== a && m !== b) {
          m.but = m.la ? 'mange' : 'va';
          if (!m.la && Animal.allerA(m, m.tg, 0.011, dt)) m.la = 1;
          if (m.la) m.moving = 0;
        }
      let ok = 1;
      if (!G.du) {
        ok = 0;
        a.but = b.but = 'va';
        if (!a.la) {
          if (Animal.allerA(a, a.tg, 0.012, dt) || a.bl > 4) a.la = 1;
        } else a.moving = 0;
        b.tg.copy(a.p).addScaledVector(_k2.crossVectors(a.p, a.h).normalize(), 0.021).normalize();
        const d = Sphere.distance(b.p, b.tg);
        if (a.la || d > 0.05) {
          if (d < 0.004) {
            b.moving = 0;
            ok = a.la;
          } else {
            Animal.allerA(b, b.tg, 0.0125, dt);
            b.bl = 0;
          }
        } else b.moving = 0;
      }
      if (ok) {
        if (!G.du) {
          G.du = 1;
          G.t = 13;
          this.noter('coudecou', a.p);
        }
        a.but = b.but = 'duel';
        a.moving = b.moving = 0;
        Animal.prendreLeCap(b, a.h, dt * 2.5);
      }
      if (G.t <= 0) {
        G.du = 0;
        for (const m of G.M) m.la = 0;
        G.st = 'broute';
        knPlaces(G);
        G.t = rnd(14, 22);
      }
    }
  }

  dessinerGirafes(rdt, now, see) {
    const G = this.G;
    if (!G) return;
    for (const m of G.M) {
      m.suivreEnDouceur(Math.min(1, rdt * 6));
      m.fr = 0;
      if (!see(m.vp)) continue;
      m.fr = 1;
      const s = m.sc,
        b = m.but,
        ph = m.ph;
      let nk = 0.42,
        hd = 1.02,
        ny = 0,
        nr = 0,
        ec = 0,
        pt = 0;
      if (b === 'mange') {
        nk = 0.16 + 0.05 * Math.sin(now * 0.5 + ph);
        hd = 0.55 + 0.08 * Math.sin(now * 5 + ph);
        ny = 0.35 * Math.sin(Dessin.parPaliers(now * 0.22 + ph) * 2.1);
        if (Math.random() < rdt * 0.5)
          lancerGerbe(0, _k1.copy(m.p).lerp(G.A.p, 0.45).normalize(), ['#7aa544', '#a5c860'], 1, 0.3, 1.1 * s, 0.9, 0.022, 1.4);
      } else if (b === 'boit') {
        ec = 1;
        nk = 2.12;
        hd = 0.1 + 0.06 * Math.sin(now * 4 + ph);
        pt = 0.1;
      } else if (b === 'dort') {
        nk = 0.62 + 0.03 * Math.sin(now * 0.8 + ph);
        hd = 1.35;
        ny = 0.3 * Math.sin(ph * 3);
      } else if (b === 'guet') {
        const q = G.pr && G.pr.p;
        nk = 0.1;
        hd = 1.3;
        if (q) {
          _k1.copy(q).addScaledVector(m.vp, -q.dot(m.vp));
          _k2.crossVectors(m.vp, m.h);
          ny = clamp(Math.atan2(_k1.dot(_k2), _k1.dot(m.h)), -1.7, 1.7);
        }
      } else if (b === 'duel') {
        const k = m === G.D[0] ? 1 : -1,
          u = Math.sin(now * 1.35 + (k > 0 ? 0 : 1.9));
        nk = 0.5 + 0.3 * u;
        nr = k * (0.35 - 0.75 * Math.pow(Math.max(0, u), 2));
        hd = 0.9;
      } else if (b === 'joue') {
        nk = 0.4;
        hd = 1;
        ny = 0.7 * Math.sin(Dessin.parPaliers(now * 0.4 + ph) * 2.3);
      } else if (m.moving) {
        nk = 0.5 + 0.07 * Math.sin(m.pas * 2);
        hd = 1.05;
      } else {
        const vo = regards.voit(m, m.rv || (m.rv = { ph }), m.vp, m.h);
        ny = vo ?? 0.5 * Math.sin(Dessin.parPaliers(now * 0.25 + ph) * 2.3);
      }
      if (m.cax) {
        const q = m.cax.q;
        ec = 0;
        nr = 0;
        nk = 0.3 + (q.hd || 0) * 0.9 + (m.cax.o && m.cax.ph ? 0.25 : 0) + (m.moving ? 0.15 : 0);
        hd = 1.05 + (q.hd || 0) * 0.4;
        ny = q.ny || 0;
        if (q.rl) _roul += q.rl;
        if (q.pi) _tilt += q.pi;
      }
      if (m.se > 0) {
        m.se -= rdt;
        ny += 0.3 * Math.sin(m.se * 26);
        nr += 0.16 * Math.sin(m.se * 22);
      }
      const k3 = Math.min(1, rdt * (b === 'duel' ? 6 : 2.2));
      m.nk += (nk - m.nk) * k3;
      m.hd += (hd - m.hd) * k3;
      m.ny += (ny - m.ny) * k3;
      m.nr += (nr - m.nr) * k3;
      m.ec += (ec - m.ec) * Math.min(1, rdt * 1.6);
      m.g += ((m.moving ? 1 : 0) - m.g) * Math.min(1, rdt * 4);
      m.pas = (m.pas || 0) + m.poserLesPattes(0.62 * s, rdt, 0.2, 0.6);
      const saut = b === 'joue' && Math.sin(now * 0.3 + ph) > 0.75 ? Math.abs(Math.sin(now * 5)) * 0.06 : 0,
        ba = 0.115 * m.ec;
      Dessin.repereEn(
        m.vp,
        Dessin.tourDeFace(m.vp, m.h),
        Planete.rayonDuSol(m.vp) + saut * s - ba * s,
        s,
        0.12 * m.ec + pt * 0,
        0.02 * Math.sin(m.pas) * m.g,
        0,
        1 + 0.008 * Math.sin(now * 1.1 + ph)
      );
      _kB.copy(_zM);
      Dessin.ajouter(knGiC, _kB);
      for (const [x, z] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ]) {
        const a = m.am * m.g * pasW(m.pas + (x > 0 ? 0 : Math.PI) + (z < 0 ? 0.7 : 0)),
          e = z > 0 ? m.ec : m.ec * 0.1;
        Dessin.attacher(_kC, _kB, x * 0.066, 0.625, z * 0.155 - 0.005, a - 0.12 * m.ec, 0, x * 0.62 * e);
        Dessin.ajouter(knGiP, _kC);
      }
      Dessin.attacher(_kC, _kB, 0, 0.74, -0.205, 0.2 + 0.1 * Math.sin(now * 0.9 + ph), 0, 0.35 * Math.sin(now * 1.7 + ph));
      Dessin.ajouter(knGiQ, _kC);
      Dessin.attacher(_kN, _kB, 0, 0.79, 0.16, m.nk, m.ny * 0.45, m.nr);
      Dessin.ajouter(knGiN, _kN);
      (m.MN = m.MN || new THREE.Matrix4()).copy(_kN);
      Dessin.attacher(_kH, _kN, 0, 0.5, 0, m.hd - m.nk * (b === 'boit' ? 0.2 : 1), m.ny * 0.8, 0);
      Dessin.ajouter(knGiH, _kH);
      (m.MH = m.MH || new THREE.Matrix4()).copy(_kH);
    }
  }

  dessinerPiques(rdt, now) {
    const G = this.G;
    if (!G) return;
    const nuit = Horloge.faitNuit(G.M[0].p);
    for (const P of this.P) {
      if (!P.ho.fr || !P.ho.MN) {
        P.w = null;
        if (P.st === 'vole') P.st = 'pose';
        continue;
      }
      if (!enPause) P.t -= rdt;
      if (P.st === 'vole') {
        P.k += (enPause ? 0 : rdt) / P.T;
        knSlot(P, _kO);
        _k1.setFromMatrixPosition(_kO);
        if (P.k >= 1) {
          P.st = 'pose';
          P.t = rnd(3, 8);
          P.w = _k1.clone();
          continue;
        }
        const k = knD(P.k);
        _k2.copy(P.w).lerp(_k1, k);
        const l = _k2.length() + (P.haut || 0.22) * Math.sin(Math.PI * k);
        _k2.normalize();
        _k3.copy(_k1).sub(P.w);
        Dessin.repereEn(_k2, _k3.lengthSq() > 1e-6 ? _k3 : P.ho.h, l, 1.35, -0.2, 0, 0);
        _kO.copy(_zM);
        knPose(knPiC, _kO, '#8a6a4c', 0.9 * Math.sin(now * 24 + P.ph));
        continue;
      }
      knSlot(P, _kO);
      (P.w = P.w || new V3()).setFromMatrixPosition(_kO);
      const E = _kO.elements,
        s = 1.35 / Math.hypot(E[0], E[1], E[2]),
        pq = !nuit && Math.sin(now * 0.8 + P.ph) > 0.1 ? Math.max(0, Math.sin(now * 9 + P.ph)) : 0;
      _kO.multiply(_kC.makeRotationX(0.55 * pq)).scale(_k3.set(s, s * (nuit ? 0.9 : 1), s));
      knPose(knPiC, _kO, '#8a6a4c', 0, 1);
      if (!nuit && !enPause && !P.ore) {
        P.sl = clamp(P.sl + rdt * 0.03 * Math.sin(now * 0.5 + P.ph), 0.08, 0.95);
      }
      if (P.t <= 0 && !enPause) {
        if (nuit) {
          P.t = 9;
          continue;
        }
        const x = Math.random();
        P.t = rnd(4, 9);
        if (P.ore) {
          P.ore = 0;
          P.ho.se = 1.1;
          P.fuit = 1;
          this.noter('oreilles', P.ho.p);
        } else if (x < 0.3) this.noter('tique', P.ho.p);
        if (P.fuit || x > 0.62) {
          P.haut = P.fuit ? 0.5 : 0.22;
          P.fuit = 0;
          const H1 = G.M.filter(m => m.fr && !m.petit);
          if (H1.length) P.ho = pick(H1);
          P.sl = rnd(0.15, 0.92);
          P.sd = Math.random() < 0.5 ? 1 : -1;
          P.ore = Math.random() < 0.22 && !this.P.some(o => o !== P && o.ore && o.ho === P.ho) ? 1 : 0;
          P.st = 'vole';
          P.k = 0;
          P.w = P.w.clone();
          knSlot(P, _kO);
          P.T = clamp(P.w.distanceTo(_k1.setFromMatrixPosition(_kO)) / 1.1, 0.7, 2.2);
          if (Math.random() < 0.4) Sons.bruit('crrr', P.ho.p);
        }
      }
    }
  }

  vivreGerbs(dt) {
    const F = this.F;
    for (const j of this.J) {
      j.t -= dt;
      j.moving = 0;
      const ac = knNuit(j.nid) && !knSab(j.nid);
      j.k = clamp(j.k + ((j.st === 'trou' ? 0 : 1) - j.k) * Math.min(1, dt * 5), 0, 1);
      if (j.u < 1) {
        j.u = Math.min(1, j.u + dt / j.T);
        j.p.copy(j.a).lerp(j.b, j.u).normalize();
        j.moving = 1;
        if (j.u >= 1 && Math.random() < 0.3) lancerGerbe(0, j.p, ['#e8c98e'], 2, 0.3, 0.5, 0.4, 0.02, 2);
        continue;
      }
      if (j.st === 'trou') {
        if (ac && j.t <= 0 && !(F && F.st === 'chasse')) {
          j.st = 'broute';
          j.t = rnd(1, 3);
          j.p.copy(j.nid);
        }
        continue;
      }
      const d = F && F.k > 0.7 && F.st !== 'dort' ? Sphere.distance(F.p, j.p) : 9;
      if (F && F.cb === j && d < 0.075) {
        /* le zigzag */ j.z = -(j.z || 1);
        _k1.copy(j.p).sub(F.p).addScaledVector(j.p, -j.p.dot(_k1)).normalize();
        _k2.crossVectors(j.p, _k1);
        let q = null;
        for (const s of [j.z, -j.z, 0]) {
          const c = _k3
            .copy(_k1)
            .addScaledVector(_k2, s * 1.35)
            .normalize()
            .multiplyScalar(0.036)
            .add(j.p)
            .normalize();
          if (knLibre(c)) {
            q = c.clone();
            break;
          }
        }
        if (q) {
          knSaute(j, q, 0.36, 0.26);
          j.zz = (j.zz || 0) + 1;
          if (j.zz === 4) this.noter('crochetgerb', j.p);
          continue;
        }
      }
      if (!ac) {
        if (Sphere.distance(j.p, j.nid) < 0.008) {
          j.st = 'trou';
          j.t = rnd(2, 9);
          j.p.copy(j.nid);
        } else
          knSaute(
            j,
            Sphere.distance(j.p, j.nid) < 0.017
              ? j.nid.clone()
              : _k1.copy(j.nid).sub(j.p).normalize().multiplyScalar(0.015).add(j.p).normalize().clone(),
            0.3,
            0.08
          );
        continue;
      }
      if (j.t <= 0) {
        if (j.st === 'sable') {
          j.st = 'broute';
          j.t = 1;
          continue;
        }
        const x = Math.random();
        if (x < 0.16) {
          j.st = 'sable';
          j.t = 4;
          this.noter('sablegerb', j.p);
          continue;
        }
        if (x < 0.5) {
          j.t = rnd(1.5, 4);
          continue;
        }
        const q = Sphere.autourDe(j.p, 0.02, q => knLibre(q) && Sphere.distance(q, j.nid) < 0.09, 12);
        if (q) knSaute(j, q, 0.3, 0.09);
        j.t = Math.random() < 0.6 ? 0.12 : rnd(1, 3);
      } else if (j.st === 'sable' && Math.random() < dt * 6) lancerGerbe(0, j.p, ['#e8c98e', '#d9b070'], 2, 0.5, 0.7, 0.5, 0.022, 1.5);
    }
  }

  vivreFennec(dt) {
    const f = this.F;
    if (!f) return;
    f.t -= dt;
    f.cd -= dt;
    f.moving = 0;
    const ac = knNuit(f.nid) && !knSab(f.p),
      k = f.st === 'dort' ? 0.32 : 1;
    f.k += (k - f.k) * Math.min(1, dt * 3);
    const v = st => {
      f.st = st;
    };
    if (!ac && f.st !== 'dort' && f.st !== 'rentre') {
      v('rentre');
      f.cb = null;
    }
    if (f.st === 'dort') {
      f.p.copy(f.nid);
      if (ac && f.t <= 0) {
        v('guet');
        f.t = 3.5;
      }
    } else if (f.st === 'rentre') {
      if (Animal.allerA(f, f.nid, 0.03, dt, 5) || f.bl > 4) {
        f.p.copy(f.nid);
        f.bl = 0;
        v('dort');
        f.t = 3;
      }
    } else if (f.st === 'guet') {
      if (f.t <= 0) {
        const J = this.J.filter(j => j.st !== 'trou' && Sphere.distance(j.p, f.p) < 0.16);
        if (f.cd <= 0 && J.length) {
          f.cb = J.sort((a, b) => Sphere.distance(a.p, f.p) - Sphere.distance(b.p, f.p))[0];
          v('ecoute');
          f.t = 2.4;
        } else {
          v('va');
          f.tg = Sphere.autourDe(f.nid, 0.1, knLibre, 20);
          f.t = 9;
        }
      }
    } else if (f.st === 'va') {
      if (!f.tg || Animal.allerA(f, f.tg, 0.014, dt, 4) || f.t <= 0 || f.bl > 1) {
        f.bl = 0;
        if (Math.random() < 0.35) {
          v('gratte');
          f.t = 3;
        } else {
          v('guet');
          f.t = rnd(2, 5);
        }
      }
    } else if (f.st === 'gratte') {
      if (Math.random() < dt * 14)
        lancerGerbe(0, _k1.copy(f.p).addScaledVector(f.h, -0.006).normalize(), ['#e8c98e'], 2, 0.7, 1, 0.5, 0.025, 2.5);
      if (f.t <= 0) {
        v('guet');
        f.t = 3;
      }
    } else if (f.st === 'ecoute') {
      if (f.cb) Animal.tournerVers(f, f.cb.p, dt * 4);
      if (f.t <= 0) {
        if (f.cb && f.cb.st !== 'trou') {
          v('chasse');
          f.t = 7;
          f.cb.zz = 0;
        } else {
          v('guet');
          f.t = 2;
        }
      }
    } else if (f.st === 'chasse') {
      const j = f.cb;
      if (!j || j.st === 'trou' || f.t <= 0 || f.bl > 1.2) {
        f.bl = 0;
        f.cd = rnd(16, 28);
        f.cb = null;
        v('souffle');
        f.t = 3.6;
        if (j) {
          j.st = 'broute';
          j.t = 2;
        }
      } else Animal.allerA(f, j.p, 0.052, dt, 8);
    } else if (f.st === 'souffle') {
      if (f.t <= 0) {
        v('guet');
        f.t = 2;
      }
    }
  }

  dessinerFennecs(rdt, now, see) {
    const f = this.F;
    if (!f) return;
    if (see(f.nid)) {
      Dessin.repereEn(f.nid, f.hn, Planete.rayonDuSol(f.nid), 1.5);
      Dessin.ajouter(knTer, _zM);
    }
    for (const j of this.J)
      if (see(j.nid)) {
        Dessin.repereEn(j.nid, j.hn, Planete.rayonDuSol(j.nid), 0.62);
        Dessin.ajouter(knTer, _zM);
      }
    f.suivreEnDouceur(Math.min(1, rdt * 9));
    if (see(f.vp)) {
      const dort = f.st === 'dort',
        run = f.st === 'chasse',
        ec = f.st === 'ecoute' || f.st === 'guet';
      f.pas = (f.pas || 0) + f.poserLesPattes(0.1 * f.sc, rdt, 0.25, 0.85);
      f.g2 = (f.g2 || 0) + ((f.moving ? 1 : 0) - (f.g2 || 0)) * Math.min(1, rdt * 8);
      const s = f.sc,
        gr = f.st === 'gratte',
        hd = gr ? 0.5 : f.st === 'ecoute' ? 0.22 : f.st === 'souffle' ? 0.1 + 0.05 * Math.sin(now * 14) : 0,
        ny =
          ec && f.st === 'guet'
            ? 0.9 * Math.sin(Dessin.parPaliers(now * 0.6 + f.ph) * 2.3)
            : f.st === 'souffle'
              ? 0.5 * Math.sin(now * 1.2)
              : 0;
      f.hd = gjVers(f.hd, hd, 6);
      f.ny = gjVers(f.ny, ny, 6);
      Dessin.repereEn(
        f.vp,
        Dessin.tourDeFace(f.vp, f.h),
        Planete.rayonDuSol(f.vp) - 0.115 * s * (1 - f.k) + (run ? 0.03 * Math.abs(Math.sin(f.pas * 0.5)) : 0),
        s,
        (gr ? 0.22 : 0) + (dort ? -0.25 : 0) + (run ? 0.12 * Math.sin(f.pas * 0.5) : 0),
        0
      );
      _kB.copy(_zM);
      Dessin.ajouter(knFeC, _kB);
      Dessin.attacher(_kH, _kB, 0, 0.118, 0.052, f.hd, f.ny, 0);
      Dessin.ajouter(knFeH, _kH);
      for (const x of [1, -1]) {
        const t = ec || dort ? 0.5 * Math.sin(Dessin.parPaliers(now * (dort ? 0.3 : 0.9) + x * 1.7 + f.ph) * 2.6) : 0;
        Dessin.attacher(_kC, _kH, x * 0.027, 0.036, 0.0, run ? -0.7 : -0.08, x * 0.3 + t, -x * (run ? 0.25 : 0.42));
        Dessin.ajouter(knFeO, _kC);
      }
      for (const [x, z] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ]) {
        const a = run
          ? f.am * f.g2 * pasW(f.pas + (z < 0 ? Math.PI : 0) + x * 0.25)
          : f.am * f.g2 * Math.sin(f.pas + (x * z > 0 ? 0 : Math.PI)) + (gr && z > 0 ? 0.7 * Math.sin(now * 24 + x * 1.5) : 0);
        Dessin.attacher(_kC, _kB, x * 0.024, 0.058, z * 0.038 - 0.006, a, 0, 0);
        Dessin.ajouter(knFeP, _kC);
      }
      Dessin.attacher(_kC, _kB, 0, 0.092, -0.066, run ? 0.1 : 0.55, 0.35 * Math.sin(now * (f.st === 'ecoute' ? 7 : 1.6)), 0);
      Dessin.ajouter(knFeQ, _kC);
    }
    for (const j of this.J) {
      j.vp.copy(j.p);
      if (j.k < 0.04 || !see(j.p)) continue;
      const air = j.u < 1 ? Math.sin(Math.PI * j.u) : 0,
        sb = j.st === 'sable',
        g = Planete.rayonDuSol(j.p) + air * j.ha - 0.1 * (1 - j.k) + 0.046 * j.sc;
      Dessin.repereEn(
        j.p,
        Dessin.tourDeFace(j.p, j.h),
        g - 0.046 * j.sc + (sb ? 0.012 : 0),
        j.sc,
        j.u < 1 ? -0.45 + 0.8 * j.u : 0,
        sb ? 1.5 * Math.sin(now * 7 + j.ph) : 0,
        0,
        j.u < 1 ? 1.08 : 1 + 0.04 * Math.sin(now * 6 + j.ph)
      );
      _kB.copy(_zM);
      Dessin.ajouter(knGeC, _kB);
      Dessin.attacher(_kC, _kB, 0, 0.046, 0, j.u < 1 ? 0.9 - 1.5 * j.u : 0, 0, 0);
      Dessin.ajouter(knGeP, _kC);
      Dessin.attacher(
        _kC,
        _kB,
        0,
        0.042,
        -0.026,
        j.u < 1 ? 0.55 - 0.5 * j.u : -0.12 + 0.1 * Math.sin(now * 2 + j.ph),
        0.25 * Math.sin(now * 3 + j.ph),
        0
      );
      Dessin.ajouter(knGeQ, _kC);
    }
  }

  vivreMiel(dt) {
    const Q = this.M;
    if (!Q) return;
    const R = Q.R,
      O = Q.O,
      A = Q.A;
    Q.t -= dt;
    R.moving = 0;
    if (O.u < 1) {
      O.u = Math.min(1, O.u + dt / O.T);
      const k = knD(O.u);
      _k1.copy(O.b).addScaledVector(O.a, -O.b.dot(O.a));
      if (_k1.lengthSq() > 1e-10) O.h.copy(_k1.normalize());
      O.p.copy(O.a).lerp(O.b, k).normalize();
      O.y = O.ya + (O.yb - O.ya) * k + 0.3 * Math.sin(Math.PI * k);
    }
    O.ev = Math.max(0, O.ev - dt * 0.8);
    const jour = R.p.dot(directionDuSoleil) > 0.12 && !knSab(R.p),
      va = (s, t) => {
        Q.st = s;
        Q.t = t;
      },
      fin = t => {
        va('repos', t);
        Q.ray = null;
        Q.pt = null;
      };
    if (!Q.rk && (Q.rp = (Q.rp || 0) + dt) > 110 && Q.st === 'repos') {
      Q.rk = 1;
      Q.rp = 0;
    }
    if (!jour && !['repos', 'rentre'].includes(Q.st)) {
      va('rentre', 40);
      Q.ray = null;
    }
    if (Q.st === 'repos') {
      R.but = 'dort';
      if (Q.t <= 0) {
        if (jour && Q.rk) {
          va('appel', 5.5);
          knVole(O, Sphere.decaler(R.p, 0.026, rnd(0, TAU), _k2), 0.0, 1.6);
        } else Q.t = 5;
      } else if (O.u >= 1 && O.y < 0.5 && Q.rk) {
        knVole(O, A.p, 0.78 * A.s, 2.4);
      }
    } else if (Q.st === 'appel') {
      R.but = Q.t < 3.4 ? 'ecoute' : 'dort';
      Animal.tournerVers(R, O.p, dt * 3);
      if (O.u >= 1 && O.ev < 0.15) {
        O.ev = 1;
        Sons.bruit('tchak', O.p);
        Animal.tournerVers(O, R.p, 1);
      }
      if (Q.t <= 0) {
        va('guide', 70);
        Q.n = 0;
        Q.dg = 0;
      }
    } else if (Q.st === 'guide') {
      R.but = 'va';
      const d = Sphere.distance(R.p, A.p);
      if (O.u >= 1 && O.ev < 0.15) {
        O.ev = 1;
        if (Sphere.distance(O.p, contemplation.vc) < 0.3) Sons.bruit('tchak', O.p);
      }
      if (O.u >= 1 && Sphere.distance(R.p, O.p) < 0.03) {
        if (d < 0.05) {
          va('ruche', 6);
          knVole(O, A.p, 0.84 * A.s, 1.6);
          R.bl = 0;
          return;
        }
        _k1.copy(A.p).sub(R.p).normalize();
        let q = null;
        for (const e of [0, 0.5, -0.5, 1, -1]) {
          _k2.crossVectors(R.p, _k1).normalize();
          const c = _k3
            .copy(_k1)
            .addScaledVector(_k2, e)
            .normalize()
            .multiplyScalar(Math.min(0.06, Math.max(0.02, d - 0.02)))
            .add(R.p)
            .normalize();
          if (knOk(c) && !CACTI.some(k => Sphere.distance(k.p, c) < 0.014)) {
            q = c.clone();
            break;
          }
        }
        if (q) {
          knVole(O, q, 0, 1.1);
          Q.pt = q;
          Q.n++;
          if (Q.n === 2) this.noter('suismoi', R.p);
        }
      }
      if (Q.pt) {
        if (O.u > 0.3) Animal.allerA(R, Q.pt, 0.021, dt, 4);
      }
      if (R.bl > 5 || Q.t <= 0) {
        R.bl = 0;
        va('rentre', 40);
      }
    } else if (Q.st === 'ruche') {
      const q = _k2.copy(R.p).sub(A.p).normalize();
      const pied = Sphere.decalerVers(A.p, q, 0.0105);
      if (Q.g !== 1) {
        R.but = 'va';
        if (Animal.allerA(R, pied, 0.017, dt, 5, () => true) || Q.t < -3) {
          Q.g = 1;
          Q.t = 5;
        }
      } else {
        R.but = 'dresse';
        Animal.tournerVers(R, A.p, dt * 6);
        Q.ab = Math.min(1, Q.ab + dt * 0.5);
        if (Q.t < 1.2 && Q.rk) {
          Q.rk = 0;
          Q.rp = 0;
          Q.ray = { p: Sphere.decalerVers(A.p, q, 0.037), h: Sphere.capAuHasard(A.p), y: 0.8, v: 0, m: 1 };
          this.noter('ruchesauvage', R.p);
          Sons.bruit('gratte', R.p);
        }
        if (Q.t <= 0) {
          Q.g = 0;
          va('festin', 11);
        }
      }
    } else if (Q.st === 'festin') {
      const q = Q.ray;
      if (!q) {
        va('rentre', 30);
        return;
      }
      if (Sphere.distance(R.p, q.p) > 0.0235) {
        R.but = 'va';
        Animal.allerA(R, q.p, 0.012, dt, 6);
      } else {
        R.but = 'mange';
        Animal.tournerVers(R, q.p, dt * 6);
        q.m = Math.max(0.42, q.m - dt * 0.06);
        if (Math.random() < dt * 5) lancerGerbe(0, q.p, ['#ffd46a', '#e8a93c'], 1, 0.4, 0.6, 0.5, 0.018, 2);
      }
      Q.ab = clamp(Q.ab + dt * 0.1, 0, 1);
      if (Q.t <= 0) va('merci', 16);
    } else if (Q.st === 'merci') {
      const q = Q.ray;
      if (!q) return fin(50);
      R.but = 'va';
      if (Q.t < 15.8) {
        if (Animal.allerA(R, R.nid, 0.017, dt, 4) || R.bl > 5) {
          R.but = 'dort';
          R.bl = 0;
        }
      }
      Q.ab = Math.max(0, Q.ab - dt * 0.12);
      if (Q.t < 13 && !q.vis) {
        q.vis = 1;
        knVole(O, Sphere.decaler(q.p, 0.0055, 1, _k2), 0.012, 1.5);
      }
      if (q.vis && O.u >= 1) {
        Animal.tournerVers(O, q.p, dt * 6);
        O.mange = 1;
        q.m = Math.max(0, q.m - dt * 0.06);
        if (!q.dit) {
          q.dit = 1;
          this.noter('cireamie', q.p);
        }
      }
      if (Q.t <= 0) {
        O.mange = 0;
        knVole(O, A.p, 0.8 * A.s, 2);
        va('rentre', 40);
        Q.ray = null;
      }
    } else if (Q.st === 'rentre') {
      R.but = 'va';
      O.mange = 0;
      Q.ab = Math.max(0, Q.ab - dt * 0.3);
      if (Q.g) Q.g = 0;
      if (Animal.allerA(R, R.nid, 0.017, dt, 4) || Q.t <= 0 || R.bl > 6) {
        R.bl = 0;
        fin(rnd(45, 75));
      }
    }
    if (Q.ray) {
      const q = Q.ray;
      if (q.y > 0) {
        q.v += dt * 3;
        q.y = Math.max(0, q.y - q.v * dt);
        if (q.y === 0) lancerGerbe(0, q.p, ['#ffd46a', '#e8c98e'], 5, 0.5, 0.8, 0.5, 0.025, 2.5);
      }
    }
  }

  dessinerMiel(rdt, now, see) {
    const Q = this.M;
    if (!Q) return;
    const R = Q.R,
      O = Q.O,
      A = Q.A;
    R.suivreEnDouceur(Math.min(1, rdt * 8));
    if (see(R.vp)) {
      const b = R.but,
        dort = b === 'dort';
      R.pas = (R.pas || 0) + R.poserLesPattes(0.06 * R.sc, rdt, 0.25, 0.7);
      R.g = (R.g || 0) + ((R.moving ? 1 : 0) - (R.g || 0)) * Math.min(1, rdt * 7);
      R.up += ((b === 'dresse' ? 1 : 0) - R.up) * Math.min(1, rdt * 3.5);
      R.do = (R.do || 0) + ((dort ? 1 : 0) - (R.do || 0)) * Math.min(1, rdt * 2.5);
      R.hd = gjVers(
        R.hd,
        b === 'mange' ? 0.55 + 0.16 * Math.sin(now * 8) : dort ? 0.35 : b === 'ecoute' ? -0.5 : b === 'dresse' ? -0.3 : 0.12,
        5
      );
      R.ny = gjVers(R.ny, b === 'ecoute' ? 0.3 * Math.sin(now * 2) : R.moving ? 0.22 * Math.sin(R.pas * 0.5) : 0, 5);
      const s = R.sc;
      Dessin.repereEn(
        R.vp,
        Dessin.tourDeFace(R.vp, R.h),
        Planete.rayonDuSol(R.vp) - 0.042 * s * R.do + 0.085 * s * R.up,
        s,
        -1.25 * R.up,
        0.07 * Math.sin(R.pas) * R.g + (b === 'dresse' ? 0.07 * Math.sin(now * 13) : 0),
        0,
        dort ? 1 + 0.03 * Math.sin(now * 1.4) : 1
      );
      _kB.copy(_zM);
      Dessin.ajouter(knRaC, _kB);
      Dessin.attacher(_kC, _kB, 0, 0.1, 0.112, R.hd, R.ny, 0);
      Dessin.ajouter(knRaH, _kC);
      for (const [x, z] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1]
      ]) {
        const a =
          R.am * R.g * pasW(R.pas + (x * z > 0 ? 0 : Math.PI)) + (z > 0 ? -R.up * (0.8 + 0.3 * Math.sin(now * 12 + x)) : R.up * 0.95);
        Dessin.attacher(_kC, _kB, x * 0.043, 0.062, z * 0.066, a, 0, 0);
        Dessin.ajouter(knRaP, _kC);
      }
    }
    if (see(O.p)) {
      const vol = O.u < 1,
        y = vol || O.y > 0.1 ? O.y : O.y;
      Dessin.repereEn(
        O.p,
        Dessin.tourDeFace(O.p, O.h),
        Planete.rayonDuSol(O.p) + y,
        1.5,
        vol ? -0.15 : O.mange ? 0.55 * Math.max(0, Math.sin(now * 7)) : -0.05,
        0
      );
      O.W.setFromMatrixPosition(_kO.copy(_zM));
      knPose(knInC, _kO, '#8f8f78', 0.95 * Math.sin(now * 22), !vol);
      const e = Math.sin(Math.PI * O.ev);
      Dessin.attacher(_kC, _kO, 0, 0.022, -0.028, vol ? 0.1 : -0.25 - 0.35 * e, 0.22 * e * Math.sin(now * 30), 0);
      _kC.scale(_k3.set(1 + 1.3 * e, 1, 1));
      Dessin.ajouter(knInQ, _kC);
    }
    if (Q.ray && see(Q.ray.p) && Q.ray.m > 0.03) {
      const q = Q.ray;
      Dessin.repereEn(q.p, q.h, gfHaut(q, q.y), 1.5 * Math.cbrt(q.m), q.y * 4, q.y * 3);
      Dessin.ajouter(knRay, _zM);
    }
    if (see(A.p)) {
      const n = Math.round(KNM.ab * (0.3 + 0.7 * Q.ab)),
        nu = Horloge.faitNuit(A.p);
      if (!nu && (Q.rk || Q.ab > 0.05))
        for (let i = 0; i < n; i++) {
          const a = now * (1.6 + (i % 5) * 0.35) * (i % 2 ? 1 : -1) + i * 1.9,
            r = 0.0075 + 0.013 * Q.ab * (1 + 0.5 * Math.sin(now * 1.3 + i));
          const B = Q.ab > 0.25 && R.up + (R.but === 'mange' ? 1 : 0) > 0.3 && i % 2 ? R.vp : A.p;
          Sphere.decaler(B, r, a, _k1);
          _k2.crossVectors(B, _k1);
          Dessin.repereEn(_k1, _k2, Planete.rayonDuSol(B) + (B === A.p ? 0.74 * A.s : 0.2) + 0.09 * Math.sin(now * 2.7 + i * 2), 1.25);
          Dessin.ajouter(knAb, _zM);
        }
    }
  }

  toucher(p) {
    if (!this.on) return;
    const f = this.F;
    if (f && f.st === 'dort' && Sphere.distance(f.nid, p) < 0.03) f.ph += 2;
    for (const j of this.J)
      if (j.st !== 'trou' && j.u >= 1 && Sphere.distance(j.p, p) < 0.04) {
        const q = Sphere.autourDe(j.p, 0.045, q => knLibre(q) && Sphere.distance(q, p) > 0.03, 20);
        if (q) knSaute(j, q, 0.4, 0.3);
      }
    for (const P of this.P)
      if (P.ho.fr && P.st === 'pose' && Sphere.distance(P.ho.p, p) < 0.03) {
        P.fuit = 1;
        P.t = rnd(0, 0.4);
      }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t) => L.push({ k, p: o.p, o, t });
    for (const m of this.G.M)
      at('girafe', m, this.P.some(p => p.ho === m && p.ore) ? 'Un piquebœuf lui nettoie l’oreille' : knTG(this.G, m));
    if (this.F) at('fennec', this.F, this.F.tendreLesOreilles());
    for (const j of this.J)
      if (j.k > 0.6)
        at(
          'gerboise',
          j,
          j.st === 'sable'
            ? 'La gerboise prend un bain de sable'
            : this.F && this.F.cb === j
              ? 'La gerboise change d’avis à chaque bond'
              : 'Une gerboise, tout en pattes'
        );
    if (this.M) {
      at('ratel', this.M.R, knTR(this.M));
      at('indicateur', this.M.O, knTO(this.M));
    }
    for (const A of this.A)
      L.push({
        k: 'acacia',
        p: A.p,
        o: A,
        t:
          A.am > 0.5
            ? 'L’acacia rend ses feuilles amères. Il en a assez donné'
            : this.M && this.M.A === A && this.M.rk
              ? 'Un acacia, et une ruche sauvage'
              : 'Un acacia parasol'
      });
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const G = this.G,
      F = this.F,
      Q = this.M;
    L.push({
      k: 'girafe',
      p: G.M[0].p,
      d: G.st === 'marche' ? 15.4 : 14.4,
      w: G.al > 0 ? 18 : { duel: 20, soif: 18, broute: 8, marche: 9 }[G.st] || 6
    });
    if (F && F.st !== 'dort') L.push({ k: 'fennec', p: F.p, d: 12.9, w: F.st === 'chasse' || F.st === 'ecoute' ? 22 : 9 });
    if (Q && Q.st !== 'repos' && Q.st !== 'rentre') L.push({ k: 'ratel', p: Q.R.p, d: 13, w: 22 });
  }

  compterVies(a) {
    if (!this.on) return;
    if (this.F && this.F.st !== 'dort') a('fennec', this.F.p, 8, this.F);
    if (this.M && this.M.st !== 'repos') a('ratel', this.M.R.p, 8, this.M.R);
  }
}
const savane = new Savane();
const _kB = new THREE.Matrix4(),
  _kC = new THREE.Matrix4(),
  _kN = new THREE.Matrix4(),
  _kH = new THREE.Matrix4(),
  _kO = new THREE.Matrix4(),
  _k1 = new V3(),
  _k2 = new V3(),
  _k3 = new V3();
const knD = x => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};
const knOk = q => Planete.convientAuxElephants(q) && !Planete.estMouille(q, 0.004),
  knLibre = q => knOk(q) && okSu(q) && Planete.pente(q) < 0.45;
/* des taches posées sur un ellipsoïde ou autour d'un cylindre */
const knTa = (n, cx, cy, cz, a, b, c, r, col) =>
  Array.from({ length: n }, (_, i) => {
    const y = 0.82 - (1.5 * (i + 0.5)) / n,
      q = Math.sqrt(1 - y * y),
      t = i * 2.39996;
    return [
      Forme.sphere(r * (0.75 + (0.5 * ((i * 7) % 5)) / 4), 6, 4),
      col,
      Forme.place(
        cx + a * q * Math.cos(t),
        cy + b * y,
        cz + c * q * Math.sin(t),
        Math.abs(q * Math.cos(t)) > 0.6 ? 0.3 : 1,
        Math.abs(y) > 0.7 ? 0.3 : 1,
        Math.abs(q * Math.sin(t)) > 0.8 ? 0.3 : 1.1
      )
    ];
  });
const KNC = { p: '#eec273', t: '#a9642c', v: '#fbe6b8', n: '#4a3020' };

/* ---------- l'acacia parasol ---------- */
const knTro = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.028, 0.046, 0.62, 7), '#8a6440', Forme.place(0.015, 0.3, 0, 1, 1, 1, 0, 0, -0.06)],
      ...[
        [0.2, 0.3, 0.5],
        [-0.22, 0.22, -0.55],
        [0.04, -0.26, 0.1],
        [-0.05, 0.27, -0.15]
      ].map(([x, z, r]) => {
        const d = new V3(x, 0.52, z),
          l = d.length(),
          m = new THREE.Matrix4().makeRotationFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())
          );
        m.setPosition(0.03 + x / 2, 0.58 + 0.26, z / 2);
        return [Forme.cylindre(0.011, 0.023, l, 5), '#8a6440', m];
      })
    ]),
    5
  ),
  knCim = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.42, 11, 6), '#6f9a3e', Forme.place(0, 1.17, 0, 1.25, 0.2, 1.2)],
      [Forme.sphere(0.26, 9, 5), '#82ad4a', Forme.place(0.22, 1.235, 0.12, 1.2, 0.24, 1.1)],
      [Forme.sphere(0.24, 9, 5), '#7aa544', Forme.place(-0.24, 1.225, -0.1, 1.2, 0.24, 1.15)],
      [Forme.sphere(0.2, 8, 5), '#8fb955', Forme.place(-0.02, 1.265, 0.05, 1.2, 0.22, 1.1)]
    ]),
    5
  ),
  knRuc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 8, 7), '#c98a35', Forme.place(0, -0.055, 0, 0.9, 1.45, 0.6)],
      [Forme.sphere(0.035, 8, 6), '#eab04c', Forme.place(0, -0.05, 0.016, 0.9, 1.4, 0.6)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.007, 5, 4),
        '#8a5a1c',
        Forme.place(i % 2 ? 0.012 : -0.012, -0.02 - i * 0.013, 0.038 - i * 0.002)
      ])
    ]),
    2,
    0.005
  );

/* ---------- la girafe ---------- */
const knGiC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.14, 10, 8), KNC.p, Forme.place(0, 0.69, 0, 0.82, 0.88, 1.5, -0.16)],
      [Forme.sphere(0.1, 8, 6), KNC.p, Forme.place(0, 0.75, 0.15, 0.8, 1.05, 0.85)],
      [Forme.sphere(0.09, 8, 6), KNC.v, Forme.place(0, 0.635, 0.01, 0.85, 0.7, 1.6)],
      ...knTa(20, 0, 0.695, 0, 0.108, 0.118, 0.2, 0.032, KNC.t)
    ]),
    4
  ),
  knGiN = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.032, 0.064, 0.5, 8), KNC.p, Forme.place(0, 0.25, 0)],
      [Forme.sphere(0.064, 8, 6), KNC.p, Forme.place(0, 0.01, 0)],
      [Forme.boite(0.012, 0.45, 0.022), '#8a4c22', Forme.place(0, 0.27, -0.05, 1, 1, 1, 0.066)],
      ...Array.from({ length: 14 }, (_, i) => {
        const y = 0.05 + i * 0.032,
          a = i * 2.4,
          r = 0.062 - 0.062 * y;
        return [Forme.sphere(0.018, 5, 4), KNC.t, Forme.place(Math.cos(a) * r * 0.9, y, Math.sin(a) * r * 0.9, 0.75, 1.1, 0.75)];
      })
    ]),
    4
  ),
  knGiH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 9, 7), KNC.p, Forme.place(0, 0.012, 0.022, 0.9, 0.95, 1.25)],
      [Forme.sphere(0.03, 8, 6), KNC.v, Forme.place(0, -0.006, 0.082, 0.95, 0.8, 1.35)],
      [Forme.sphere(0.006, 5, 4), KNC.n, Forme.place(0.013, 0.006, 0.117)],
      [Forme.sphere(0.006, 5, 4), KNC.n, Forme.place(-0.013, 0.006, 0.117)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.007, 0.009, 0.045, 5), KNC.p, Forme.place(k * 0.018, 0.07, 0.004)],
        [Forme.sphere(0.012, 6, 5), KNC.n, Forme.place(k * 0.018, 0.094, 0.004)],
        [Forme.sphere(0.016, 6, 5), KNC.p, Forme.place(k * 0.062, 0.036, -0.008, 1.7, 0.65, 0.4, 0, 0, k * 0.35)],
        [Forme.sphere(0.0115, 7, 6), '#ffffff', Forme.place(k * 0.036, 0.024, 0.034)],
        [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(k * 0.042, 0.024, 0.04)]
      ])
    ]),
    4
  ),
  knGiP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.021, 0.027, 0.33, 6), KNC.p, Forme.place(0, -0.155, 0)],
      [Forme.sphere(0.024, 6, 5), KNC.p, Forme.place(0, -0.32, 0)],
      [Forme.cylindre(0.019, 0.017, 0.29, 6), KNC.v, Forme.place(0, -0.46, 0)],
      [Forme.cylindre(0.022, 0.025, 0.035, 6), KNC.n, Forme.place(0, -0.612, 0.003)],
      [Forme.sphere(0.017, 5, 4), KNC.t, Forme.place(0.017, -0.1, 0.008, 0.4, 1.2, 1)],
      [Forme.sphere(0.015, 5, 4), KNC.t, Forme.place(-0.018, -0.2, 0, 0.4, 1.2, 1)],
      [Forme.sphere(0.014, 5, 4), KNC.t, Forme.place(0.012, -0.24, -0.014, 0.8, 1.1, 0.5)]
    ]),
    16
  ),
  knGiQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.006, 0.009, 0.22, 5), KNC.p, Forme.place(0, -0.11, 0)],
      [Forme.sphere(0.02, 6, 5), KNC.n, Forme.place(0, -0.245, 0, 0.8, 1.7, 0.8)]
    ]),
    4
  );

/* ---------- les oiseaux ---------- */
const knPiC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 8, 6), '#8a6a4c', Forme.place(0, 0.026, 0, 0.85, 0.85, 1.35)],
      [Forme.sphere(0.018, 7, 5), '#ecd9ae', Forme.place(0, 0.018, 0.006, 0.8, 0.7, 1.15)],
      [Forme.sphere(0.0165, 8, 6), '#8a6a4c', Forme.place(0, 0.049, 0.023)],
      [Forme.cone(0.0072, 0.022, 5), '#e8362c', Forme.place(0, 0.047, 0.046, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0062, 5, 4), '#ffcf2e', Forme.place(0, 0.047, 0.037)],
      [Forme.sphere(0.0052, 5, 4), '#ffd84a', Forme.place(0.0125, 0.053, 0.029)],
      [Forme.sphere(0.0052, 5, 4), '#ffd84a', Forme.place(-0.0125, 0.053, 0.029)],
      [Forme.sphere(0.003, 4, 3), '#17110d', Forme.place(0.016, 0.053, 0.031)],
      [Forme.sphere(0.003, 4, 3), '#17110d', Forme.place(-0.016, 0.053, 0.031)],
      [Forme.boite(0.018, 0.004, 0.04), '#6e5138', Forme.place(0, 0.018, -0.044, 1, 1, 1, 0.35)]
    ]),
    7,
    0.004
  ),
  knInC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 8, 6), '#8f8f78', Forme.place(0, 0.028, 0, 0.85, 0.85, 1.35)],
      [Forme.sphere(0.02, 7, 5), '#f2eedd', Forme.place(0, 0.019, 0.006, 0.85, 0.7, 1.15)],
      [Forme.sphere(0.0175, 8, 6), '#8f8f78', Forme.place(0, 0.053, 0.023)],
      [Forme.sphere(0.008, 6, 5), '#ffffff', Forme.place(0.012, 0.047, 0.024)],
      [Forme.sphere(0.008, 6, 5), '#ffffff', Forme.place(-0.012, 0.047, 0.024)],
      [Forme.cone(0.0062, 0.017, 5), '#ff9fae', Forme.place(0, 0.051, 0.045, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0042, 5, 4), '#17110d', Forme.place(0.0145, 0.058, 0.032)],
      [Forme.sphere(0.0042, 5, 4), '#17110d', Forme.place(-0.0145, 0.058, 0.032)]
    ]),
    1,
    0.004
  ),
  knInQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.013, 0.003, 0.05), '#6d6a58', Forme.place(0, 0, -0.025)],
      [Forme.boite(0.009, 0.0032, 0.046), '#ffffff', Forme.place(0.011, 0, -0.023, 1, 1, 1, 0, -0.22)],
      [Forme.boite(0.009, 0.0032, 0.046), '#ffffff', Forme.place(-0.011, 0, -0.023, 1, 1, 1, 0, 0.22)]
    ]),
    1,
    0.003
  );
const knAi = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.028, 7, 4), '#ffffff', Forme.place(k * 0.028, 0, -0.004, 1.15, 0.13, 0.62)],
      [Forme.sphere(0.02, 6, 4), '#e8e0d0', Forme.place(k * 0.046, -0.001, -0.013, 1.1, 0.12, 0.6)]
    ]),
    8,
    0.003
  )
);

/* ---------- le fennec et la gerboise ---------- */
const knFeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 7), '#f0d09a', Forme.place(0, 0.085, -0.012, 0.8, 0.82, 1.4)],
      [Forme.sphere(0.036, 8, 6), '#fff4de', Forme.place(0, 0.076, 0.032, 0.85, 0.9, 0.9)]
    ]),
    2,
    0.007
  ),
  knFeH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 9, 7), '#f3d6a4', Forme.place(0, 0.012, 0.012, 1, 0.88, 1)],
      [Forme.sphere(0.022, 8, 6), '#fff4de', Forme.place(0, -0.002, 0.046, 0.85, 0.7, 1.2)],
      [Forme.sphere(0.0085, 6, 5), '#17110d', Forme.place(0, 0.004, 0.073)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0105, 7, 6), '#17110d', Forme.place(k * 0.021, 0.02, 0.044, 0.8, 1.1, 0.8)],
        [Forme.sphere(0.0036, 4, 3), '#ffffff', Forme.place(k * 0.023, 0.025, 0.052)]
      ])
    ]),
    2,
    0.006
  ),
  knFeO = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.027, 0.1, 6), '#f0d09a', Forme.place(0, 0.05, 0, 1, 1, 0.42)],
      [Forme.cone(0.017, 0.076, 5), '#f7b9a4', Forme.place(0, 0.043, 0.0085, 1, 1, 0.25)]
    ]),
    4,
    0.005
  ),
  knFeP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.009, 0.055, 5), '#f7e2ba', Forme.place(0, -0.026, 0)],
      [Forme.sphere(0.0115, 6, 4), '#fff4de', Forme.place(0, -0.05, 0.004, 1, 0.7, 1.2)]
    ]),
    8,
    0.004
  ),
  knFeQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#f0d09a', Forme.place(0, 0, -0.052, 0.75, 0.75, 2)],
      [Forme.sphere(0.019, 7, 5), '#5a3e2a', Forme.place(0, 0, -0.106, 0.8, 0.8, 1)]
    ]),
    2,
    0.005
  );
const knGeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#e2b878', Forme.place(0, 0.052, -0.004, 0.88, 0.95, 1.1)],
      [Forme.sphere(0.023, 8, 6), '#fff4e0', Forme.place(0, 0.042, 0.008, 0.85, 0.85, 0.95)],
      [Forme.sphere(0.024, 8, 6), '#e2b878', Forme.place(0, 0.078, 0.026)],
      [Forme.sphere(0.0055, 5, 4), '#f29aa0', Forme.place(0, 0.074, 0.049)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0088, 7, 6), '#120d0a', Forme.place(k * 0.0165, 0.083, 0.036)],
        [Forme.sphere(0.003, 4, 3), '#ffffff', Forme.place(k * 0.019, 0.087, 0.043)],
        [Forme.sphere(0.012, 6, 5), '#e8c08a', Forme.place(k * 0.015, 0.112, 0.012, 0.62, 1.9, 0.35, 0, 0, -k * 0.25)],
        [Forme.cylindre(0.003, 0.003, 0.018, 4), '#fff4e0', Forme.place(k * 0.01, 0.047, 0.034, 1, 1, 1, 0.9)]
      ])
    ]),
    6,
    0.004
  ),
  knGeP = Forme.enNombreAvecContour(
    Forme.assembler(
      [1, -1].flatMap(k => [
        [Forme.sphere(0.014, 6, 5), '#d8ac6c', Forme.place(k * 0.02, 0.002, -0.002, 0.7, 1.25, 1.2)],
        [Forme.cylindre(0.0042, 0.0042, 0.046, 4), '#f1d3a0', Forme.place(k * 0.02, -0.022, -0.008, 1, 1, 1, 0.5)],
        [Forme.boite(0.01, 0.005, 0.044), '#fff4e0', Forme.place(k * 0.02, -0.043, 0.008)]
      ])
    ),
    6,
    0.003
  ),
  knGeQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0026, 0.0034, 0.11, 4), '#d8ac6c', Forme.place(0, 0.0, -0.055, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.011, 6, 5), '#2a1c14', Forme.place(0, 0, -0.108, 0.8, 0.8, 1.3)],
      [Forme.sphere(0.0095, 6, 5), '#ffffff', Forme.place(0, 0, -0.128, 0.9, 0.9, 1.3)]
    ]),
    6,
    0.003
  ),
  knTer = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.06, 10, 6), '#d9a862', Forme.place(0, -0.018, -0.012, 1.35, 0.75, 1.15)],
      [Forme.cylindre(0.03, 0.03, 0.012, 12), '#3a2414', Forme.place(0, 0.016, 0.032, 1, 1, 0.8, 0.75)]
    ]),
    8
  );

/* ---------- le ratel ---------- */
const knRaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.07, 10, 7), '#1f1a1a', Forme.place(0, 0.085, 0, 0.95, 0.72, 1.7)],
      [Forme.sphere(0.07, 10, 7), '#d9d9d2', Forme.place(0, 0.104, -0.004, 0.98, 0.62, 1.68)],
      [Forme.sphere(0.02, 6, 5), '#1f1a1a', Forme.place(0, 0.1, -0.13, 0.7, 0.7, 1.7, 0.4)]
    ]),
    1,
    0.008
  ),
  knRaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.043, 9, 7), '#1f1a1a', Forme.place(0, 0, 0.024, 0.95, 0.8, 1.25)],
      [Forme.sphere(0.042, 9, 7), '#e4e4dd', Forme.place(0, 0.013, 0.012, 0.95, 0.72, 1.15)],
      [Forme.sphere(0.02, 7, 5), '#1f1a1a', Forme.place(0, -0.006, 0.066, 1, 0.8, 1.1)],
      [Forme.sphere(0.008, 5, 4), '#5a4a4a', Forme.place(0, 0, 0.088)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0062, 5, 4), '#ffffff', Forme.place(k * 0.026, 0.008, 0.055)],
        [Forme.sphere(0.004, 4, 3), '#000000', Forme.place(k * 0.029, 0.008, 0.06)]
      ])
    ]),
    1,
    0.006
  ),
  knRaP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.019, 0.062, 6), '#1f1a1a', Forme.place(0, -0.03, 0)],
      [Forme.sphere(0.021, 6, 4), '#1f1a1a', Forme.place(0, -0.055, 0.008, 1, 0.6, 1.3)],
      [Forme.boite(0.024, 0.004, 0.016), '#e8dcc8', Forme.place(0, -0.06, 0.034)]
    ]),
    4,
    0.005
  ),
  knRay = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.045, 8, 5), '#e8a93c', Forme.place(0, 0.012, 0, 1.2, 0.32, 0.8)],
      [Forme.sphere(0.03, 7, 5), '#ffd46a', Forme.place(0.012, 0.022, 0.004, 1.1, 0.3, 0.8)],
      [Forme.sphere(0.014, 6, 4), '#c97f24', Forme.place(-0.036, 0.012, 0.024, 1, 0.5, 1)]
    ]),
    2,
    0.004
  ),
  knAb = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0068, 5, 4), '#ffc928', Forme.place(0, 0, 0, 0.8, 0.8, 1.3)],
      [Forme.sphere(0.0052, 5, 4), '#2a1c10', Forme.place(0, 0, -0.006, 0.85, 0.85, 0.8)],
      [Forme.sphere(0.0062, 5, 3), '#ffffff', Forme.place(0, 0.006, 0, 1.7, 0.2, 0.7)]
    ]),
    KNM.ab
  );
const knAll = [
  knTro,
  knCim,
  knRuc,
  knGiC,
  knGiN,
  knGiH,
  knGiP,
  knGiQ,
  knPiC,
  knInC,
  knInQ,
  ...knAi,
  knFeC,
  knFeH,
  knFeO,
  knFeP,
  knFeQ,
  knGeC,
  knGeP,
  knGeQ,
  knTer,
  knRaC,
  knRaH,
  knRaP,
  knRay,
  knAb
];

/* ---------- la place de chacun ---------- */

function knReset() {
  Object.assign(savane, { on: 0, st: {}, c: null, A: [], G: null, P: [], F: null, J: [], M: null, vt: 0 });
  for (const m of knAll) m.count = 0;
  const D = biomes.des;
  if (!D || !savaneEtLagune.on) return;
  let c = null,
    bs = 4;
  for (let i = 0; i < 90; i++) {
    const q = Sphere.autourDe(D.p, D.r * 1.05, knLibre, 6);
    if (!q) continue;
    let n = 0;
    for (let k = 0; k < 18; k++) if (knLibre(Sphere.decaler(q, [0.06, 0.11, 0.16][k % 3], (k * TAU) / 18, _k1))) n++;
    if (vieDesSuricates.C) n -= (14 * Math.max(0, 0.24 - Sphere.distance(q, vieDesSuricates.C.p))) / 0.24;
    if (savaneEtLagune.G) n -= (9 * Math.max(0, 0.26 - Sphere.distance(q, savaneEtLagune.G.c0))) / 0.26;
    for (const k of CACTI) if (Sphere.distance(k.p, q) < 0.1) n -= 0.35;
    if (n > bs) {
      bs = n;
      c = q;
    }
  }
  if (!c) return;
  savane.c = c;
  const loin = (q, a) =>
    savane.A.every(A => Sphere.distance(A.p, q) > a) &&
    !CACTI.some(k => Sphere.distance(k.p, q) < 0.034) &&
    !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.036) &&
    !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.075) &&
    !(vieDesSuricates.C && Sphere.distance(vieDesSuricates.C.p, q) < 0.12) &&
    !(relief.S || []).some(s => Sphere.distance(s.p, q) < 0.03);
  for (let i = 0; i < 4; i++) {
    const q = Sphere.autourDe(c, i ? 0.21 : 0.05, q => knLibre(q) && loin(q, 0.105), 160);
    if (q) savane.A.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.94, 1.1), am: 0, ph: rnd(0, 9) });
  }
  if (savane.A.length < 2) {
    savane.A = [];
    return;
  }
  savane.on = 1;
  const A0 = savane.A[0],
    T = [],
    M0 = [];
  for (let i = 0; i < KNM.gi; i++) {
    const petit = i === KNM.gi - 1,
      q =
        Sphere.placeLibre(A0.p, 0.1, q => knLibre(q) && Sphere.distance(q, A0.p) > 0.045, T, 0.055) ||
        Sphere.autourDe(A0.p, 0.09, knOk, 30) ||
        A0.p.clone();
    T.push(q);
    M0.push(
      Animal.naitre(
        q,
        { i, petit, sc: petit ? 0.56 : i === 1 ? 1.08 : rnd(0.95, 1.02), nk: 0.3, hd: 1.1, ny: 0, nr: 0, ec: 0, g: 0, W: [] },
        Girafe
      )
    );
  }
  savane.G = { M: M0, st: 'broute', t: rnd(22, 30), A: A0, soif: rnd(0, 0.3), cd: 20, ch: 0 };
  knPlaces(savane.G);
  for (let i = 0; i < KNM.pi; i++)
    savane.P.push({
      i,
      ho: M0[i % (M0.length - 1)],
      sl: rnd(0.2, 0.9),
      sd: i % 2 ? 1 : -1,
      st: 'pose',
      t: rnd(2, 6),
      k: 0,
      w: null,
      a: null,
      ph: rnd(0, 9)
    });
  const den = Sphere.autourDe(c, 0.2, q => knLibre(q) && loin(q, 0.05), 80);
  if (den) {
    savane.F = Animal.naitre(
      den,
      { nid: den, hn: Sphere.capAuHasard(den), st: 'dort', k: 0.3, t: 5, hd: 0, ny: 0, sc: 1.25, o1: 0, o2: 0, cd: 9, n: 0 },
      Fennec
    );
    for (let i = 0; i < KNM.ge; i++) {
      const q = Sphere.autourDe(
        den,
        0.14,
        q => knLibre(q) && loin(q, 0.04) && Sphere.distance(q, den) > 0.05 && savane.J.every(j => Sphere.distance(j.nid, q) > 0.035),
        60
      );
      if (q)
        savane.J.push(
          Animal.naitre(
            q,
            { nid: q, hn: Sphere.capAuHasard(q), st: 'trou', k: 0, a: null, b: null, u: 1, T: 0.4, ha: 0, sc: 1.15, t: rnd(1, 9) },
            Gerboise
          )
        );
    }
  }
  const R0 = savane.A[savane.A.length - 1],
    ra = Sphere.autourDe(c, 0.24, q => knLibre(q) && loin(q, 0.04) && Sphere.distance(q, R0.p) > 0.1 && knLigne(q, R0.p), 160);
  if (ra)
    savane.M = {
      A: R0,
      rk: 1,
      st: 'repos',
      t: rnd(14, 26),
      R: Animal.naitre(ra, { nid: ra.clone(), sc: 1.2, hd: 0, ny: 0, up: 0 }, Ratel),
      O: { p: ra.clone(), y: 0, a: null, b: null, u: 1, T: 1, ph: rnd(0, 9), h: Sphere.capAuHasard(ra), ev: 0, W: new V3() },
      ab: 0,
      ray: null,
      n: 0
    };
}
/* le chemin direct est-il sec ? */
function knLigne(a, b) {
  for (let i = 1; i < 14; i++)
    if (
      !knOk(
        _k3
          .copy(a)
          .lerp(b, i / 14)
          .normalize()
      )
    )
      return false;
  return true;
}

/* ---------- les girafes ---------- */
function knPlaces(G) {
  const n = G.M.length,
    a0 = rnd(0, TAU);
  G.M.forEach((m, i) => {
    let q = null;
    for (let k = 0; k < 14 && !q; k++) {
      const p = Sphere.decaler(G.A.p, m.petit ? 0.05 : 0.06 * G.A.s + 0.002 * k, a0 + (i * TAU) / n + k * 0.35, new V3());
      if (knOk(p) && !CACTI.some(c => Sphere.distance(c.p, p) < 0.012)) q = p;
    }
    m.tg = q || m.p.clone();
    m.la = 0;
  });
}

/* la pose : le cou, la tête, les pattes */
function rvCap(m, k) {
  const h = m.h || m.head;
  if (!m.vh) m.vh = h.clone();
  if (m.vh.dot(h) < -0.9) m.vh.addScaledVector(_rvC.crossVectors(m.p, h), 0.35);
  m.vh.lerp(h, Math.min(1, k)).addScaledVector(m.p, -m.vh.dot(m.p));
  return m.vh.lengthSq() < 1e-8 ? m.vh.copy(h) : m.vh.normalize();
}

/* le balancier d'une patte : appui régulier vers l'arrière, retour souple par l'air */
const pasW = f => {
  const s = Math.sin(f);
  return Math.cos(f) > 0 ? Math.asin(s) / 1.5707963 : s;
};
const _rvC = new V3();

/* ---------- les piquebœufs : sur le cou, sur le dos, dans l'oreille ---------- */
function knSlot(P, out) {
  const m = P.ho;
  if (P.ore) Dessin.attacher(out, m.MH, P.sd * 0.05, 0.055, -0.012, 0, P.sd * -1.2, 0);
  else Dessin.attacher(out, m.MN, P.sd * (0.052 - 0.03 * P.sl), 0.06 + 0.4 * P.sl, 0.0, -0.35, P.sd * 0.75, P.sd * -0.95);
  return out;
}
function knPose(mesh, M4, col, bat, rep) {
  Dessin.ajouter(mesh, M4);
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    rep
      ? Dessin.attacher(_kC, M4, k * 0.013, 0.032, 0.002, 0, k * 1.25, k * -0.5)
      : Dessin.attacher(_kC, M4, k * 0.012, 0.036, 0, 0, 0, k * bat);
    Dessin.ajouter(knAi[j], _kC, _zc.set(col));
  }
}

/* ---------- le fennec et les gerboises : la nuit ---------- */
const knNuit = p => p.dot(directionDuSoleil) < 0.06,
  knSab = p => orages.entrer(p, 'sable') || Planete.pleut(p);
function knSaute(j, q, T, ha) {
  j.a = j.p.clone();
  j.b = q;
  j.u = 0;
  j.T = T;
  j.ha = ha;
  _k1.copy(q).addScaledVector(j.p, -q.dot(j.p));
  if (_k1.lengthSq() > 1e-10) j.h.copy(_k1.normalize());
}

/* ---------- l'indicateur et le ratel ---------- */
function knVole(O, q, y, T) {
  O.a = O.p.clone();
  O.ya = O.y;
  O.b = q.clone();
  O.yb = y;
  O.u = 0;
  O.T = T || clamp(Sphere.distance(O.p, q) * 7, 0.7, 3);
}

/* ---------- la boucle et le dessin ---------- */
function knSim(dt) {
  if (!savane.on || relief.play) return;
  savane.vivreGirafes(dt);
  savane.vivreGerbs(dt);
  savane.vivreFennec(dt);
  savane.vivreMiel(dt);
  if ((savane.vt -= dt) <= 0) {
    savane.vt = 1;
    if (positionDeVue.d < 16) {
      const v = (k, p, a) => Regard.estAutour(p, a) && Carnet.inscrire(k);
      v('girafe', savane.G.M[0].p, 0.2);
      v('acacia', savane.G.A.p, 0.1);
      if (positionDeVue.d < 14.2) v('piqueboeuf', savane.G.M[0].p, 0.09);
      if (savane.F && savane.F.k > 0.6) v('fennec', savane.F.p, 0.08);
      const j = savane.J.find(j => j.k > 0.8);
      if (j) v('gerboise', j.p, 0.08);
      if (savane.M) {
        v('ratel', savane.M.R.p, 0.08);
        if (savane.M.O.u < 1 || savane.M.O.y < 0.3) v('indicateur', savane.M.O.p, 0.06);
      }
    }
  }
}
function knFrame(rdt, now) {
  for (const m of knAll) m.count = 0;
  if (savane.on && !relief.play) {
    const cv = Math.cos(0.85),
      see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
    for (const A of savane.A)
      if (see(A.p)) {
        Dessin.repereEn(
          A.p,
          A.h,
          Planete.rayonDuSol(A.p) - 0.012,
          A.s,
          0.012 * leVent * Math.sin(now * 1.3 + A.ph),
          0.012 * leVent * Math.sin(now * 1.1 + A.ph)
        );
        _kB.copy(_zM);
        Dessin.ajouter(knTro, _kB);
        const w = 0.02 * leVent * Math.sin(now * 1.5 + A.ph);
        Dessin.attacher(_kC, _kB, 0, 0, 0, w, 0, w * 0.7);
        Dessin.ajouter(knCim, _kC, _zc.set(ecosysteme.si === 1 ? '#f4ecb0' : ecosysteme.si === 2 ? '#fff0b8' : '#ffffff'));
        if (savane.M && savane.M.A === A && savane.M.rk) {
          Dessin.attacher(_kC, _kB, 0.085, 0.87, 0.115, 0, 0, 0.06 * Math.sin(now * 1.7) * leVent);
          Dessin.ajouter(knRuc, _kC);
        }
      }
    savane.dessinerGirafes(rdt, now, see);
    savane.dessinerPiques(rdt, now);
    savane.dessinerFennecs(rdt, now, see);
    savane.dessinerMiel(rdt, now, see);
  }
  for (const m of knAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

/* ---------- la légende ---------- */
const knTG = (G, m) =>
    ({
      mange: 'La girafe trie les feuilles entre les épines, avec la langue',
      boit: 'Pour boire, la girafe doit faire le grand écart',
      dort: 'La girafe dort debout. Quelques minutes suffisent',
      guet: 'La girafe a vu quelque chose. Tout le monde regarde',
      duel: 'Deux mâles se mesurent, cou contre cou',
      joue: 'Le girafon, déjà plus grand qu’un loup',
      veille: 'La girafe attend son tour',
      va: 'La girafe marche l’amble : les deux pattes du même côté'
    })[m.but] || 'Une girafe',
  knTR = Q =>
    ({
      repos: 'Le ratel fait la sieste',
      appel: 'Un oiseau appelle le ratel',
      guide: 'Le ratel suit l’oiseau, sans discuter',
      ruche: 'Le ratel a trouvé la ruche',
      festin: 'Du miel. Les abeilles protestent',
      merci: 'Le ratel s’en va, le ventre plein',
      rentre: 'Le ratel rentre chez lui'
    })[Q.st],
  knTO = Q =>
    ({
      repos: 'Le grand indicateur surveille sa ruche',
      appel: '« Suis-moi », dit l’indicateur',
      guide: 'L’indicateur vole un peu, attend, recommence',
      ruche: 'L’indicateur attend. Lui ne sait pas ouvrir',
      festin: 'L’indicateur patiente',
      merci: 'La cire pour lui : c’était le contrat',
      rentre: 'Le grand indicateur'
    })[Q.st];
